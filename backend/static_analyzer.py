import re
from html.parser import HTMLParser
from typing import Dict, List, Optional, Tuple


DEPRECATED_TAGS = {"marquee", "font", "center", "blink"}

NAMED_COLORS: Dict[str, Tuple[int, int, int]] = {
    "black": (0, 0, 0),
    "white": (255, 255, 255),
    "red": (255, 0, 0),
    "lime": (0, 255, 0),
    "green": (0, 128, 0),
    "blue": (0, 0, 255),
    "yellow": (255, 255, 0),
    "cyan": (0, 255, 255),
    "aqua": (0, 255, 255),
    "magenta": (255, 0, 255),
    "fuchsia": (255, 0, 255),
    "gray": (128, 128, 128),
    "grey": (128, 128, 128),
    "silver": (192, 192, 192),
    "maroon": (128, 0, 0),
    "olive": (128, 128, 0),
    "purple": (128, 0, 128),
    "teal": (0, 128, 128),
    "navy": (0, 0, 128),
    "orange": (255, 165, 0),
    "pink": (255, 192, 203),
    "lightpink": (255, 182, 193),
    "lightgray": (211, 211, 211),
    "lightgrey": (211, 211, 211),
    "darkgray": (169, 169, 169),
    "darkgrey": (169, 169, 169),
    "brown": (165, 42, 42),
}


def _parse_color(value: str) -> Optional[Tuple[int, int, int]]:
    """Parse hex (#rgb / #rrggbb), rgb(r, g, b), or common CSS named color into an RGB tuple."""
    if not value:
        return None
    cleaned = value.strip().lower().rstrip(";").strip()
    rgb_match = re.match(r"^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)", cleaned)
    if rgb_match:
        return (
            min(255, int(rgb_match.group(1))),
            min(255, int(rgb_match.group(2))),
            min(255, int(rgb_match.group(3))),
        )
    token = cleaned.split()[0].rstrip(";")
    if token in NAMED_COLORS:
        return NAMED_COLORS[token]
    if token.startswith("#"):
        hex_part = token[1:]
        if len(hex_part) == 3 and all(c in "0123456789abcdef" for c in hex_part):
            return tuple(int(c * 2, 16) for c in hex_part)  # type: ignore[return-value]
        if len(hex_part) == 6 and all(c in "0123456789abcdef" for c in hex_part):
            return (
                int(hex_part[0:2], 16),
                int(hex_part[2:4], 16),
                int(hex_part[4:6], 16),
            )
    return None


def _relative_luminance(rgb: Tuple[int, int, int]) -> float:
    """Compute WCAG 2.1 relative luminance for an sRGB color."""
    def channel(c: int) -> float:
        s = c / 255.0
        return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4

    r, g, b = rgb
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)


def compute_contrast_ratio(fg: Tuple[int, int, int], bg: Tuple[int, int, int]) -> float:
    """Return WCAG 2.1 contrast ratio between foreground and background RGB tuples."""
    l1 = _relative_luminance(fg)
    l2 = _relative_luminance(bg)
    lighter, darker = (l1, l2) if l1 >= l2 else (l2, l1)
    return (lighter + 0.05) / (darker + 0.05)


class _StaticHTMLScanner(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.has_html_or_head = False
        self.has_viewport_meta = False
        self.label_fors: set[str] = set()
        self.deprecated: List[Tuple[int, str]] = []
        self.missing_alt_imgs: List[Tuple[int, str]] = []
        self.unlabeled_inputs: List[Tuple[int, str]] = []
        self._candidate_inputs: List[Tuple[int, str, str]] = []
        self._inside_label = False

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        t = tag.lower()
        line = self.getpos()[0]
        attr_map = {k.lower(): (v or "") for k, v in attrs}

        if t in ("html", "head"):
            self.has_html_or_head = True
        if t == "meta" and attr_map.get("name", "").strip().lower() == "viewport":
            self.has_viewport_meta = True
        if t == "label":
            self._inside_label = True
            for_id = attr_map.get("for", "").strip()
            if for_id:
                self.label_fors.add(for_id)

        if t in DEPRECATED_TAGS:
            snippet = f"<{t}>"
            self.deprecated.append((line, snippet))

        if t == "img" and "alt" not in attr_map:
            src = attr_map.get("src", "")
            snippet = f'<img src="{src[:30]}">' if src else "<img>"
            self.missing_alt_imgs.append((line, snippet))

        if t == "input":
            input_type = attr_map.get("type", "text").strip().lower()
            if input_type not in {"hidden", "submit", "button", "reset", "image"}:
                has_aria = bool(attr_map.get("aria-label", "").strip() or attr_map.get("aria-labelledby", "").strip())
                has_placeholder = bool(attr_map.get("placeholder", "").strip())
                input_id = attr_map.get("id", "").strip()
                if not (has_aria or has_placeholder or self._inside_label):
                    self._candidate_inputs.append((line, input_id, f'<input type="{input_type}">'))

    def finalize(self) -> None:
        self.unlabeled_inputs = [
            (line, snippet)
            for line, input_id, snippet in self._candidate_inputs
            if not (input_id and input_id in self.label_fors)
        ]

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "label":
            self._inside_label = False


def _find_line_number(lines: List[str], pattern: re.Pattern) -> Optional[int]:
    for idx, line in enumerate(lines, start=1):
        if pattern.search(line):
            return idx
    return None


def analyze_html_static(html_code: str) -> Dict[str, object]:
    """Run deterministic HTML/CSS checks and return structured findings + prompt summary."""
    if not html_code or not html_code.strip():
        return {"findings": [], "prompt_summary": ""}

    lines = html_code.splitlines()
    findings: List[Dict[str, object]] = []

    scanner = _StaticHTMLScanner()
    try:
        scanner.feed(html_code)
        scanner.close()
        scanner.finalize()
    except Exception:
        pass

    for line, snippet in scanner.deprecated[:3]:
        findings.append({
            "category": "Hierarchy",
            "severity": "Critical",
            "line_number": line,
            "code_snippet": snippet,
            "roast": f"Obsolete HTML tag {snippet} breaks modern semantic structure and accessibility.",
            "fix": "Replace deprecated HTML tags with semantic Bootstrap 5 typography and utility classes.",
        })

    if scanner.has_html_or_head and not scanner.has_viewport_meta:
        findings.append({
            "category": "Responsiveness",
            "severity": "Moderate",
            "line_number": _find_line_number(lines, re.compile(r"<head|<html", re.IGNORECASE)),
            "code_snippet": "<head>",
            "roast": "Missing <meta name=\"viewport\"> causes mobile browsers to zoom out and render tiny desktop text.",
            "fix": "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"> inside <head>.",
        })

    for line, snippet in scanner.missing_alt_imgs[:2]:
        findings.append({
            "category": "Hierarchy",
            "severity": "Moderate",
            "line_number": line,
            "code_snippet": snippet,
            "roast": "Image element lacks an alt attribute, leaving screen reader users with no context.",
            "fix": "Provide a descriptive alt=\"...\" attribute (or alt=\"\" if purely decorative).",
        })

    for line, snippet in scanner.unlabeled_inputs[:2]:
        findings.append({
            "category": "Hierarchy",
            "severity": "Moderate",
            "line_number": line,
            "code_snippet": snippet,
            "roast": "Form input has no associated <label>, aria-label, or placeholder.",
            "fix": "Associate a <label for=\"...\"> element or add aria-label and placeholder attributes.",
        })

    # Fixed wide pixel widths (>= 600px, excluding max-width / min-width) and legacy CSS floats
    width_re = re.compile(r"(?<![a-zA-Z-])width\s*:\s*(\d{3,5})px", re.IGNORECASE)
    float_re = re.compile(r"float\s*:\s*(left|right)\b", re.IGNORECASE)
    for idx, line in enumerate(lines, start=1):
        w_match = width_re.search(line)
        if w_match and int(w_match.group(1)) >= 600:
            findings.append({
                "category": "Responsiveness",
                "severity": "Critical",
                "line_number": idx,
                "code_snippet": line.strip()[:100],
                "roast": f"Hardcoded fixed width ({w_match.group(1)}px) forces horizontal scrolling on mobile viewports.",
                "fix": "Replace fixed pixel widths with max-width: 100% and Bootstrap responsive grid/container classes.",
            })
            break

    for idx, line in enumerate(lines, start=1):
        f_match = float_re.search(line)
        if f_match:
            findings.append({
                "category": "Spacing",
                "severity": "Moderate",
                "line_number": idx,
                "code_snippet": line.strip()[:100],
                "roast": "Legacy CSS float layout can collapse parent containers and break responsive alignment.",
                "fix": "Migrate float-based positioning to CSS Flexbox, CSS Grid, or Bootstrap row/col classes.",
            })
            break

    # Deterministic WCAG 2.1 contrast check inside <style> blocks
    style_re = re.compile(r"<style[^>]*>(.*?)</style>", re.IGNORECASE | re.DOTALL)
    block_re = re.compile(r"([^{}]+)\{([^{}]+)\}", re.DOTALL)
    color_re = re.compile(r"(?<![a-zA-Z-])color\s*:\s*([^;}\n]+)", re.IGNORECASE)
    bg_re = re.compile(r"background(?:-color)?\s*:\s*([^;}\n]+)", re.IGNORECASE)

    contrast_count = 0
    for style_match in style_re.finditer(html_code):
        css_text = style_match.group(1)
        css_start = style_match.start(1)
        for block_match in block_re.finditer(css_text):
            selector = block_match.group(1).strip()
            body = block_match.group(2)
            c_match = color_re.search(body)
            b_match = bg_re.search(body)
            if not (c_match and b_match):
                continue
            fg = _parse_color(c_match.group(1))
            bg = _parse_color(b_match.group(1))
            if not (fg and bg):
                continue
            ratio = compute_contrast_ratio(fg, bg)
            if ratio < 4.5:
                line_num = html_code[: css_start + block_match.start()].count("\n") + 1
                severity = "Critical" if ratio < 3.0 else "Moderate"
                findings.append({
                    "category": "Contrast",
                    "severity": severity,
                    "line_number": line_num,
                    "code_snippet": f"{selector} {{ color: {c_match.group(1).strip()}; background: {b_match.group(1).strip()}; }}",
                    "roast": f"Measured WCAG contrast ratio is {ratio:.2f}:1, failing the 4.5:1 AA minimum for normal text.",
                    "fix": "Increase foreground/background luminance contrast to at least 4.5:1 (7:1 for AAA).",
                })
                contrast_count += 1
                if contrast_count >= 3:
                    break
        if contrast_count >= 3:
            break

    if not findings:
        return {"findings": [], "prompt_summary": ""}

    summary_lines = ["Deterministic static analysis detected these concrete issues (use these exact line numbers where relevant):"]
    for item in findings:
        summary_lines.append(
            f"- [{item['severity']}] ({item['category']}) Line {item['line_number']}: {item['code_snippet']} -> {item['roast']}"
        )

    return {
        "findings": findings,
        "prompt_summary": "\n".join(summary_lines),
    }
