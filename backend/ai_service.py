import os
import time
from typing import Optional
from dotenv import load_dotenv
from schemas import UIAuditResponse, CritiqueItem

load_dotenv()

# Pre-crafted high quality theme palettes
THEMES = {
    "neon_cyberpunk": {
        "name": "Neon Cyberpunk",
        "bg": "linear-gradient(135deg, #090a0f 0%, #150d2a 100%)",
        "card_bg": "rgba(22, 16, 45, 0.85)",
        "card_border": "rgba(236, 72, 153, 0.3)",
        "text_color": "#f8fafc",
        "primary_color": "#ec4899",
        "accent_gradient": "linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)",
        "btn_shadow": "0 8px 25px rgba(236, 72, 153, 0.5)"
    },
    "midnight_slate": {
        "name": "Midnight Slate",
        "bg": "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        "card_bg": "rgba(30, 41, 59, 0.85)",
        "card_border": "rgba(255, 255, 255, 0.12)",
        "text_color": "#f8fafc",
        "primary_color": "#6366f1",
        "accent_gradient": "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
        "btn_shadow": "0 8px 25px rgba(99, 102, 241, 0.5)"
    },
    "emerald_terminal": {
        "name": "Emerald Terminal",
        "bg": "linear-gradient(135deg, #051e15 0%, #064e3b 100%)",
        "card_bg": "rgba(6, 44, 34, 0.85)",
        "card_border": "rgba(52, 211, 153, 0.3)",
        "text_color": "#ecfdf5",
        "primary_color": "#10b981",
        "accent_gradient": "linear-gradient(135deg, #10b981 0%, #059669 100%)",
        "btn_shadow": "0 8px 25px rgba(16, 185, 129, 0.5)"
    },
    "sunset_crimson": {
        "name": "Sunset Crimson",
        "bg": "linear-gradient(135deg, #1a0808 0%, #450a0a 100%)",
        "card_bg": "rgba(45, 12, 12, 0.85)",
        "card_border": "rgba(248, 113, 113, 0.3)",
        "text_color": "#fff1f2",
        "primary_color": "#f43f5e",
        "accent_gradient": "linear-gradient(135deg, #f43f5e 0%, #ea580c 100%)",
        "btn_shadow": "0 8px 25px rgba(244, 63, 94, 0.5)"
    },
    "royal_amethyst": {
        "name": "Royal Amethyst",
        "bg": "linear-gradient(135deg, #180926 0%, #3b0764 100%)",
        "card_bg": "rgba(49, 10, 82, 0.85)",
        "card_border": "rgba(192, 132, 252, 0.3)",
        "text_color": "#faf5ff",
        "primary_color": "#a855f7",
        "accent_gradient": "linear-gradient(135deg, #a855f7 0%, #6366f1 100%)",
        "btn_shadow": "0 8px 25px rgba(168, 85, 247, 0.5)"
    },
    "ocean_abyss": {
        "name": "Ocean Abyss",
        "bg": "linear-gradient(135deg, #031326 0%, #082f49 100%)",
        "card_bg": "rgba(8, 40, 68, 0.85)",
        "card_border": "rgba(56, 189, 248, 0.3)",
        "text_color": "#f0f9ff",
        "primary_color": "#0ea5e9",
        "accent_gradient": "linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)",
        "btn_shadow": "0 8px 25px rgba(14, 165, 233, 0.5)"
    },
    "golden_luxury": {
        "name": "Golden Luxury",
        "bg": "linear-gradient(135deg, #191407 0%, #3a2e0b 100%)",
        "card_bg": "rgba(38, 30, 10, 0.85)",
        "card_border": "rgba(250, 204, 21, 0.35)",
        "text_color": "#fefce8",
        "primary_color": "#eab308",
        "accent_gradient": "linear-gradient(135deg, #eab308 0%, #ca8a04 100%)",
        "btn_shadow": "0 8px 25px rgba(234, 179, 8, 0.5)"
    },
    "clean_light_minimal": {
        "name": "Clean Light Minimal",
        "bg": "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        "card_bg": "rgba(255, 255, 255, 0.95)",
        "card_border": "rgba(0, 0, 0, 0.1)",
        "text_color": "#0f172a",
        "primary_color": "#2563eb",
        "accent_gradient": "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
        "btn_shadow": "0 8px 25px rgba(37, 99, 235, 0.35)"
    },
    "rose_gold": {
        "name": "Rose Gold",
        "bg": "linear-gradient(135deg, #1f1118 0%, #4a1d30 100%)",
        "card_bg": "rgba(50, 18, 32, 0.85)",
        "card_border": "rgba(251, 113, 133, 0.3)",
        "text_color": "#fff1f2",
        "primary_color": "#fb7185",
        "accent_gradient": "linear-gradient(135deg, #fb7185 0%, #fda4af 100%)",
        "btn_shadow": "0 8px 25px rgba(251, 113, 133, 0.5)"
    },
    "matrix_monochrome": {
        "name": "Matrix Monochrome",
        "bg": "linear-gradient(135deg, #000000 0%, #111111 100%)",
        "card_bg": "rgba(18, 18, 18, 0.9)",
        "card_border": "rgba(255, 255, 255, 0.2)",
        "text_color": "#ffffff",
        "primary_color": "#ffffff",
        "accent_gradient": "linear-gradient(135deg, #ffffff 0%, #9ca3af 100%)",
        "btn_shadow": "0 8px 25px rgba(255, 255, 255, 0.3)"
    }
}

def get_theme_palette(theme_key: Optional[str] = "midnight_slate") -> dict:
    if not theme_key or theme_key not in THEMES:
        return THEMES["midnight_slate"]
    return THEMES[theme_key]

def generate_form_redesign(t: dict) -> str:
    is_light = "light" in t.get("name", "").lower()
    input_bg = "rgba(0,0,0,0.06)" if is_light else "rgba(15, 23, 42, 0.6)"
    input_border = "rgba(0,0,0,0.15)" if is_light else "rgba(255, 255, 255, 0.15)"
    input_text = "#0f172a" if is_light else "#f8fafc"

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modernized Registration</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <style>
    body {{
      background: {t['bg']};
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, sans-serif;
      padding: 2rem 1rem;
      color: {t['text_color']};
    }}
    .card-redesign {{
      background: {t['card_bg']};
      border: 1px solid {t['card_border']};
      backdrop-filter: blur(16px);
      border-radius: 1.25rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }}
    .form-control {{
      background: {input_bg};
      border: 1px solid {input_border};
      color: {input_text};
      padding: 0.75rem 1rem;
    }}
    .form-control:focus {{
      background: {input_bg};
      border-color: {t['primary_color']};
      color: {input_text};
      box-shadow: 0 0 0 0.25rem rgba(99, 102, 241, 0.25);
    }}
    .btn-gradient {{
      background: {t['accent_gradient']};
      color: #ffffff;
      border: none;
      padding: 0.75rem 1.5rem;
      font-weight: 600;
      border-radius: 0.5rem;
      transition: all 0.2s ease;
    }}
    .btn-gradient:hover {{
      opacity: 0.95;
      transform: translateY(-2px);
      box-shadow: {t['btn_shadow']};
      color: #ffffff;
    }}
  </style>
</head>
<body>
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card card-redesign p-4 p-md-5">
          <div class="text-center mb-4">
            <div class="d-inline-flex p-3 rounded-circle mb-3" style="background: rgba(99,102,241,0.15); color: {t['primary_color']};">
              <i class="bi bi-shield-check fs-2"></i>
            </div>
            <h2 class="fw-bold mb-1">Create Account</h2>
            <p class="small opacity-75">Theme: {t['name']}</p>
          </div>
          <form>
            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small fw-semibold">First Name</label>
                <input type="text" class="form-control" placeholder="Alex" required>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold">Last Name</label>
                <input type="text" class="form-control" placeholder="Taylor" required>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Email Address</label>
              <input type="email" class="form-control" placeholder="alex@company.com" required>
            </div>
            <div class="mb-4">
              <label class="form-label small fw-semibold">Password</label>
              <input type="password" class="form-control" placeholder="••••••••" required>
            </div>
            <div class="d-grid">
              <button type="button" class="btn btn-gradient">
                Complete Sign Up <i class="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</body>
</html>"""

def generate_landing_redesign(t: dict) -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>High Contrast SaaS Landing</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <style>
    body {{
      background: {t['bg']};
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, sans-serif;
      padding: 3rem 1rem;
      color: {t['text_color']};
    }}
    .badge-theme {{
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid {t['card_border']};
      color: {t['primary_color']};
      padding: 0.4rem 1rem;
      border-radius: 50px;
      font-size: 0.85rem;
      font-weight: 600;
    }}
    .btn-gradient {{
      background: {t['accent_gradient']};
      color: #ffffff;
      border: none;
      padding: 0.85rem 2rem;
      font-weight: 600;
      border-radius: 50px;
      transition: all 0.25s ease;
      box-shadow: {t['btn_shadow']};
    }}
    .btn-gradient:hover {{
      transform: translateY(-2px);
      opacity: 0.95;
      color: #ffffff;
    }}
    .feature-card {{
      background: {t['card_bg']};
      border: 1px solid {t['card_border']};
      border-radius: 1rem;
      padding: 1.5rem;
    }}
  </style>
</head>
<body>
  <div class="container text-center py-5">
    <div class="d-inline-block mb-3">
      <span class="badge-theme"><i class="bi bi-stars me-1"></i> WCAG AAA Accessible • {t['name']}</span>
    </div>
    <h1 class="display-4 fw-bold mb-3">Enterprise Cloud Orchestration</h1>
    <p class="lead mb-4 mx-auto opacity-75" style="max-width: 680px;">Ultra high contrast visual hierarchy with bold typography and instant responsive readability.</p>
    <div class="d-flex justify-content-center gap-3 mb-5">
      <button class="btn btn-gradient">Deploy Production Cluster</button>
      <button class="btn btn-outline-secondary rounded-pill px-4 text-light border-opacity-50">View Live Metrics</button>
    </div>
    <div class="row g-4 justify-content-center text-start">
      <div class="col-12 col-md-4">
        <div class="feature-card">
          <i class="bi bi-shield-check fs-3" style="color: {t['primary_color']};"></i>
          <h5 class="fw-bold mt-2">Zero Trust Security</h5>
          <p class="small opacity-75 mb-0">Automated policy checks and compliance auditing.</p>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="feature-card">
          <i class="bi bi-lightning-charge fs-3" style="color: {t['primary_color']};"></i>
          <h5 class="fw-bold mt-2">Edge Routing</h5>
          <p class="small opacity-75 mb-0">Sub-millisecond latency across 40 worldwide zones.</p>
        </div>
      </div>
    </div>
  </div>
</body>
</html>"""

def generate_navbar_redesign(t: dict) -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modern Responsive Navbar & Grid</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <style>
    body {{
      background: {t['bg']};
      min-height: 100vh;
      color: {t['text_color']};
      font-family: system-ui, -apple-system, sans-serif;
    }}
    .navbar-glass {{
      background: {t['card_bg']};
      backdrop-filter: blur(16px);
      border-bottom: 1px solid {t['card_border']};
    }}
    .btn-gradient {{
      background: {t['accent_gradient']};
      color: #ffffff;
      border: none;
      font-weight: 600;
      border-radius: 50px;
      padding: 0.4rem 1.25rem;
      box-shadow: {t['btn_shadow']};
    }}
    .content-box {{
      background: {t['card_bg']};
      border: 1px solid {t['card_border']};
      border-radius: 1rem;
      padding: 2rem;
    }}
  </style>
</head>
<body>
  <nav class="navbar navbar-expand-lg navbar-glass px-lg-5 sticky-top">
    <div class="container-fluid">
      <a class="navbar-brand fw-bold text-white d-flex align-items-center gap-2" href="#">
        <i class="bi bi-grid-fill" style="color: {t['primary_color']};"></i> FluidSaaS
      </a>
      <button class="navbar-toggler border-0 text-white" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
        <i class="bi bi-list fs-2"></i>
      </button>
      <div class="collapse navbar-collapse" id="navMenu">
        <ul class="navbar-nav ms-auto mb-2 mb-lg-0 gap-lg-3">
          <li class="nav-item"><a class="nav-link text-white fw-semibold" href="#">Solutions</a></li>
          <li class="nav-item"><a class="nav-link text-light opacity-75" href="#">Architecture</a></li>
          <li class="nav-item"><a class="nav-link text-light opacity-75" href="#">Pricing</a></li>
          <li class="nav-item"><a class="nav-link text-light opacity-75" href="#">Documentation</a></li>
        </ul>
        <div class="ms-lg-3">
          <button class="btn btn-gradient btn-sm">Sign In</button>
        </div>
      </div>
    </div>
  </nav>

  <div class="container py-5">
    <div class="row g-4">
      <div class="col-12 col-md-6">
        <div class="content-box h-100">
          <h4 class="fw-bold mb-3"><i class="bi bi-phone me-2" style="color: {t['primary_color']};"></i>Fully Fluid Mobile View</h4>
          <p class="opacity-75">Replaced hardcoded 1400px width with automatic Bootstrap grid classes (col-12 col-md-6). No horizontal overflow.</p>
        </div>
      </div>
      <div class="col-12 col-md-6">
        <div class="content-box h-100">
          <h4 class="fw-bold mb-3"><i class="bi bi-palette me-2" style="color: {t['primary_color']};"></i>Active Palette: {t['name']}</h4>
          <p class="opacity-75">Theme colors update smoothly on the fly without having to re-scan the original layout.</p>
        </div>
      </div>
    </div>
  </div>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>"""

def get_mock_audit(tone: str = "constructive", html_code: Optional[str] = None, theme_key: str = "midnight_slate") -> UIAuditResponse:
    is_brutal = tone.lower() == "brutal"
    code = html_code or ""
    palette = get_theme_palette(theme_key)

    # Detect preset context from code content
    if "cluttered" in code.lower() or "marquee" in code.lower() or "User Registration" in code:
        critiques = [
            CritiqueItem(
                category="Contrast",
                severity="Critical",
                line_number=4,
                code_snippet="body { background-color: #ff00ea; ... }",
                roast=(
                    "Your clashing neon magenta background burns the retina. Are you trying to blind your users or just giving them a free eye exam?"
                    if is_brutal else
                    "Text contrast ratio is far below WCAG AA accessibility standards, making text difficult or painful to read."
                ),
                fix="Set a high-contrast theme background with at least 4.5:1 text contrast."
            ),
            CritiqueItem(
                category="Hierarchy",
                severity="Critical",
                line_number=14,
                code_snippet="<marquee>*** SIGN UP NOW FOR FREE PRIZES 2008 ***</marquee>",
                roast=(
                    "A moving <marquee> tag and unstyled fonts screaming for attention? This feels like a 2005 MySpace page. Visual hierarchy is completely absent."
                    if is_brutal else
                    "Unstructured headings and obsolete animated tags obscure the primary call-to-action."
                ),
                fix="Remove deprecated inline tags; use Bootstrap typography classes like display-5 and text-secondary."
            ),
            CritiqueItem(
                category="Spacing",
                severity="Moderate",
                line_number=5,
                code_snippet=".box { width: 380px; padding: 10px; }",
                roast=(
                    "Elements are suffocating each other inside tiny 10px padding. Give your inputs some breathing room before they file a claustrophobia complaint."
                    if is_brutal else
                    "Form inputs and container borders are too cramped, lacking adequate whitespace."
                ),
                fix="Apply consistent Bootstrap spacing utilities like p-4, mb-3, and py-2 to give elements breathing room."
            ),
            CritiqueItem(
                category="Responsiveness",
                severity="Moderate",
                line_number=8,
                code_snippet="input { width: 90px; margin: 2px; }",
                roast=(
                    "Hardcoded 90px inputs and fixed containers? On mobile devices, this layout completely shatters into an unclickable mess."
                    if is_brutal else
                    "Fixed pixel widths hinder fluidity on mobile viewports."
                ),
                fix="Use container or container-fluid with form-control w-100 and responsive row/col grid classes."
            )
        ]
        redesigned_html = generate_form_redesign(palette)
        overall_score = 38
        scores = {"contrast": 25, "hierarchy": 35, "spacing": 40, "responsiveness": 45}

    elif "low" in code.lower() or "minimalist cloud" in code.lower() or "#d0d0d0" in code.lower():
        critiques = [
            CritiqueItem(
                category="Contrast",
                severity="Critical",
                line_number=4,
                code_snippet="body { background-color: #ffffff; color: #d0d0d0; }",
                roast=(
                    "Light gray text (#d0d0d0) on pure white? Who designed this, an invisible man? Even high-end monitors struggle to display this text."
                    if is_brutal else
                    "Contrast ratio is 1.4:1, completely failing accessibility standards and rendering the page unreadable."
                ),
                fix="Use high-contrast text shades like #0f172a or white text on dark background (#0b0f19)."
            ),
            CritiqueItem(
                category="Hierarchy",
                severity="Critical",
                line_number=6,
                code_snippet="h1 { color: #e0e0e0; font-weight: 200; }",
                roast=(
                    "A featherweight headline in near-white color? Your title has no presence or authority on the page."
                    if is_brutal else
                    "Primary headline lacks visual prominence due to ultra-light font weight and washed-out color."
                ),
                fix="Apply fw-bold and display-4 with vibrant primary contrast."
            ),
            CritiqueItem(
                category="Spacing",
                severity="Polish",
                line_number=8,
                code_snippet=".btn { padding: 10px 20px; }",
                roast=(
                    "A washed-out button that looks like an unclickable gray rectangle."
                    if is_brutal else
                    "CTA button blends into background whitespace."
                ),
                fix="Use strong button styling with distinct background colors and hover feedback."
            )
        ]
        redesigned_html = generate_landing_redesign(palette)
        overall_score = 44
        scores = {"contrast": 20, "hierarchy": 42, "spacing": 60, "responsiveness": 55}

    elif "broken" in code.lower() or "1400px" in code.lower() or "nav" in code.lower():
        critiques = [
            CritiqueItem(
                category="Responsiveness",
                severity="Critical",
                line_number=5,
                code_snippet=".nav { width: 1400px; white-space: nowrap; }",
                roast=(
                    "1400px fixed width navigation? Are you expecting all your users to view this on a 49-inch curved monitor? Mobile screens are completely destroyed."
                    if is_brutal else
                    "Fixed width navigation causes extreme horizontal scrolling on standard and mobile viewports."
                ),
                fix="Replace fixed pixel widths with Bootstrap's navbar-expand-lg and container-fluid."
            ),
            CritiqueItem(
                category="Hierarchy",
                severity="Moderate",
                line_number=6,
                code_snippet=".nav a { margin-right: 30px; font-size: 16px; }",
                roast=(
                    "Eight unprioritized horizontal links stretching endlessly across the horizon with no call-to-action."
                    if is_brutal else
                    "Navbar items compete equally without clear hierarchy or mobile hamburger collapse."
                ),
                fix="Collapse links into a hamburger drawer and emphasize the primary sign-in action."
            ),
            CritiqueItem(
                category="Spacing",
                severity="Moderate",
                line_number=8,
                code_snippet=".col { float: left; width: 500px; margin-right: 40px; }",
                roast=(
                    "CSS floats in 2026? Floats were deprecated for layouts over a decade ago. It collapses the parent container."
                    if is_brutal else
                    "Float-based grid columns cause layout breakage without clearfix."
                ),
                fix="Migrate from floats to modern Flexbox / CSS Grid or Bootstrap row/col classes."
            )
        ]
        redesigned_html = generate_navbar_redesign(palette)
        overall_score = 48
        scores = {"contrast": 50, "hierarchy": 45, "spacing": 52, "responsiveness": 28}

    else:
        critiques = [
            CritiqueItem(
                category="Contrast",
                severity="Critical",
                line_number=1,
                code_snippet=None,
                roast=(
                    "Your color balance and contrast ratios fail to guide user attention properly."
                    if is_brutal else
                    "Color contrast and accessibility can be significantly improved."
                ),
                fix="Adopt a modern curated palette with high contrast ratios."
            ),
            CritiqueItem(
                category="Hierarchy",
                severity="Moderate",
                line_number=None,
                code_snippet=None,
                roast=(
                    "The elements lack strong visual weighting and clear call-to-action focus."
                    if is_brutal else
                    "Strengthen headline visual weight to establish clearer information hierarchy."
                ),
                fix="Use display typography and primary accent buttons."
            )
        ]
        redesigned_html = generate_form_redesign(palette)
        overall_score = 52
        scores = {"contrast": 48, "hierarchy": 50, "spacing": 55, "responsiveness": 55}

    return UIAuditResponse(
        overall_score=overall_score,
        scores=scores,
        critiques=critiques,
        redesigned_html=redesigned_html
    )

def analyze_ui(
    html_code: Optional[str] = None,
    image_bytes: Optional[bytes] = None,
    mime_type: Optional[str] = None,
    tone: str = "constructive",
    theme: str = "midnight_slate"
) -> UIAuditResponse:
    use_mock = os.getenv("MOCK_AI", "true").lower() == "true"
    api_key = os.getenv("GEMINI_API_KEY", "")

    if use_mock or not api_key or api_key == "your_api_key_here":
        time.sleep(0.6)
        return get_mock_audit(tone, html_code, theme)

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        palette = get_theme_palette(theme)

        tone_instruction = (
            "Roast the UI harshly and with witty sarcasm like a brutally honest Principal Design Architect tearing down amateur work, but still provide concrete, professional fixes."
            if tone.lower() == "brutal" else
            "Critique the UI constructively, professionally, and educationally like a senior design mentor highlighting high-impact improvements."
        )

        code_context = ""
        if html_code:
            numbered_lines = "\n".join(f"{i+1}: {line}" for i, line in enumerate(html_code.splitlines()))
            code_context = f"""
When HTML/CSS source code is provided below, analyze each line carefully.
For each critique where applicable:
1. Specify 'line_number': The exact line number in the source code where the offending element, CSS property, or HTML tag resides.
2. Specify 'code_snippet': A concise snippet of the offending tag or CSS rule (e.g., '<font color="red">', 'width: 1400px;', etc.).
If an image is analyzed without code, line_number and code_snippet may be null.

Source code with line numbers:
{numbered_lines}
"""

        system_instruction = f"""
You are a Principal UI/UX Architect and Web Technologies Expert.
Evaluate the provided user interface (which may be provided as raw HTML/CSS code or as a visual UI screenshot).

Perform a thorough design audit:
1. Provide an overall score (0 to 100).
2. Provide individual scores (0 to 100) for Contrast, Visual Hierarchy, Spacing, and Responsiveness.
3. List 3 to 5 critical and high-impact design critiques. Each critique must specify:
   - category: One of 'Contrast', 'Hierarchy', 'Spacing', or 'Responsiveness'
   - severity: 'Critical', 'Moderate', or 'Polish'
   - line_number: The line number in the source code where the flaw appears (if source code provided), otherwise null.
   - code_snippet: The exact offending HTML or CSS code snippet, otherwise null.
   - roast: {tone_instruction}
   - fix: Practical, concrete Bootstrap 5 classes or CSS rules to fix it.
4. Produce a redesigned_html: A complete, fully standalone, beautiful, responsive HTML5 document styled with Bootstrap 5 CDN.
   IMPORTANT: Style the redesigned page using the requested Color Theme: '{palette['name']}'.
   Background: {palette['bg']}, Card: {palette['card_bg']}, Accent: {palette['accent_gradient']}.

{code_context}

Strictly adhere to the output JSON schema.
"""

        contents = []
        if html_code:
            contents.append(f"Here is the raw HTML/CSS to audit:\n```html\n{html_code}\n```")
        
        if image_bytes and mime_type:
            contents.append(
                types.Part.from_bytes(
                    data=image_bytes,
                    mime_type=mime_type
                )
            )

        # Build clean JSON schema compatible with Gemini Developer API
        raw_schema = UIAuditResponse.model_json_schema()
        def clean_schema_dict(d):
            if isinstance(d, dict):
                d.pop("additionalProperties", None)
                for v in list(d.values()):
                    clean_schema_dict(v)
            elif isinstance(d, list):
                for item in d:
                    clean_schema_dict(item)

        clean_schema_dict(raw_schema)

        # Attempt primary fast model with automatic fallback
        model_candidates = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"]
        response = None

        for model_name in model_candidates:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=system_instruction,
                        response_mime_type="application/json",
                        response_schema=raw_schema,
                        temperature=0.7
                    )
                )
                if response and response.text:
                    print(f"Successfully generated audit with live AI model: {model_name}")
                    break
            except Exception as err:
                print(f"Model {model_name} failed: {err}. Trying fallback...")

        if not response or not response.text:
            raise RuntimeError("All Gemini models failed to generate content.")

        return UIAuditResponse.model_validate_json(response.text)

    except Exception as e:
        print(f"Live Gemini API call failed: {e}. Falling back to mock audit.")
        return get_mock_audit(tone, html_code, theme)
