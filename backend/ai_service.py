import os
import re
import time
from html import escape
from pathlib import Path
from typing import Dict, Optional
from dotenv import load_dotenv
from schemas import UIAuditResponse, CritiqueItem, RestyleResponse
from static_analyzer import analyze_html_static

_BACKEND_DIR = Path(__file__).resolve().parent
_ROOT_DIR = _BACKEND_DIR.parent
load_dotenv(dotenv_path=_ROOT_DIR / ".env", override=False)
load_dotenv(dotenv_path=_BACKEND_DIR / ".env", override=False)

_CLIENT_CACHE: Dict[str, object] = {}

# Pre-crafted high quality theme palettes
THEMES = {
    "neon_cyberpunk": {
        "name": "Neon Cyberpunk",
        "bg": "linear-gradient(135deg, #090a0f 0%, #150d2a 100%)",
        "card_bg": "rgba(22, 16, 45, 0.9)",
        "card_border": "rgba(244, 114, 182, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#f472b6",
        "accent_gradient": "linear-gradient(135deg, #f472b6 0%, #a855f7 100%)",
        "btn_shadow": "0 8px 25px rgba(244, 114, 182, 0.45)",
        "is_light": False
    },
    "midnight_slate": {
        "name": "Midnight Slate",
        "bg": "linear-gradient(135deg, #0b1120 0%, #172554 100%)",
        "card_bg": "rgba(30, 41, 59, 0.9)",
        "card_border": "rgba(148, 163, 184, 0.3)",
        "text_color": "#ffffff",
        "primary_color": "#38bdf8",
        "accent_gradient": "linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)",
        "btn_shadow": "0 8px 25px rgba(56, 189, 248, 0.45)",
        "is_light": False
    },
    "emerald_terminal": {
        "name": "Emerald Terminal",
        "bg": "linear-gradient(135deg, #041a13 0%, #064e3b 100%)",
        "card_bg": "rgba(6, 44, 34, 0.9)",
        "card_border": "rgba(52, 211, 153, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#34d399",
        "accent_gradient": "linear-gradient(135deg, #34d399 0%, #059669 100%)",
        "btn_shadow": "0 8px 25px rgba(52, 211, 153, 0.45)",
        "is_light": False
    },
    "sunset_crimson": {
        "name": "Sunset Crimson",
        "bg": "linear-gradient(135deg, #180505 0%, #3d0909 100%)",
        "card_bg": "rgba(45, 12, 12, 0.9)",
        "card_border": "rgba(251, 113, 133, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#fb7185",
        "accent_gradient": "linear-gradient(135deg, #fb7185 0%, #ea580c 100%)",
        "btn_shadow": "0 8px 25px rgba(251, 113, 133, 0.45)",
        "is_light": False
    },
    "royal_amethyst": {
        "name": "Royal Amethyst",
        "bg": "linear-gradient(135deg, #130620 0%, #2e0854 100%)",
        "card_bg": "rgba(45, 10, 75, 0.9)",
        "card_border": "rgba(216, 180, 254, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#c084fc",
        "accent_gradient": "linear-gradient(135deg, #c084fc 0%, #a855f7 100%)",
        "btn_shadow": "0 8px 25px rgba(192, 132, 252, 0.45)",
        "is_light": False
    },
    "ocean_abyss": {
        "name": "Ocean Abyss",
        "bg": "linear-gradient(135deg, #021324 0%, #082f49 100%)",
        "card_bg": "rgba(8, 40, 68, 0.9)",
        "card_border": "rgba(56, 189, 248, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#7dd3fc",
        "accent_gradient": "linear-gradient(135deg, #7dd3fc 0%, #0284c7 100%)",
        "btn_shadow": "0 8px 25px rgba(125, 211, 252, 0.45)",
        "is_light": False
    },
    "golden_luxury": {
        "name": "Golden Luxury",
        "bg": "linear-gradient(135deg, #151105 0%, #2d2307 100%)",
        "card_bg": "rgba(38, 30, 10, 0.9)",
        "card_border": "rgba(253, 224, 71, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#fde047",
        "accent_gradient": "linear-gradient(135deg, #fde047 0%, #ca8a04 100%)",
        "btn_shadow": "0 8px 25px rgba(253, 224, 71, 0.45)",
        "btn_text_color": "#0f172a",
        "is_light": False
    },
    "clean_light_minimal": {
        "name": "Clean Light Minimal",
        "bg": "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        "card_bg": "rgba(255, 255, 255, 0.98)",
        "card_border": "rgba(15, 23, 42, 0.15)",
        "text_color": "#0f172a",
        "primary_color": "#1d4ed8",
        "accent_gradient": "linear-gradient(135deg, #1d4ed8 0%, #4338ca 100%)",
        "btn_shadow": "0 8px 25px rgba(29, 78, 216, 0.35)",
        "is_light": True
    },
    "rose_gold": {
        "name": "Rose Gold",
        "bg": "linear-gradient(135deg, #1c0d15 0%, #3d1425 100%)",
        "card_bg": "rgba(48, 16, 30, 0.9)",
        "card_border": "rgba(253, 164, 175, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#fda4af",
        "accent_gradient": "linear-gradient(135deg, #fda4af 0%, #f43f5e 100%)",
        "btn_shadow": "0 8px 25px rgba(253, 164, 175, 0.45)",
        "is_light": False
    },
    "matrix_monochrome": {
        "name": "Matrix Monochrome",
        "bg": "linear-gradient(135deg, #050505 0%, #111111 100%)",
        "card_bg": "rgba(20, 20, 20, 0.92)",
        "card_border": "rgba(255, 255, 255, 0.3)",
        "text_color": "#ffffff",
        "primary_color": "#f1f5f9",
        "accent_gradient": "linear-gradient(135deg, #ffffff 0%, #94a3b8 100%)",
        "btn_shadow": "0 8px 25px rgba(255, 255, 255, 0.35)",
        "btn_text_color": "#0f172a",
        "is_light": False
    },
    "nordic_frost": {
        "name": "Nordic Frost",
        "bg": "linear-gradient(135deg, #0b1526 0%, #102a45 100%)",
        "card_bg": "rgba(16, 42, 69, 0.9)",
        "card_border": "rgba(34, 211, 238, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#22d3ee",
        "accent_gradient": "linear-gradient(135deg, #22d3ee 0%, #0ea5e9 100%)",
        "btn_shadow": "0 8px 25px rgba(34, 211, 238, 0.45)",
        "btn_text_color": "#0f172a",
        "is_light": False
    },
    "solar_flare": {
        "name": "Solar Flare",
        "bg": "linear-gradient(135deg, #1f0b02 0%, #3d1604 100%)",
        "card_bg": "rgba(48, 19, 6, 0.9)",
        "card_border": "rgba(251, 146, 60, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#fb923c",
        "accent_gradient": "linear-gradient(135deg, #fb923c 0%, #facc15 100%)",
        "btn_shadow": "0 8px 25px rgba(251, 146, 60, 0.45)",
        "is_light": False
    },
    "synthwave_violet": {
        "name": "Synthwave Violet",
        "bg": "linear-gradient(135deg, #180828 0%, #2f0f4e 100%)",
        "card_bg": "rgba(45, 15, 75, 0.9)",
        "card_border": "rgba(232, 121, 249, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#e879f9",
        "accent_gradient": "linear-gradient(135deg, #e879f9 0%, #818cf8 100%)",
        "btn_shadow": "0 8px 25px rgba(232, 121, 249, 0.45)",
        "is_light": False
    },
    "tokyo_night": {
        "name": "Tokyo Night",
        "bg": "linear-gradient(135deg, #13141f 0%, #1a1b2e 100%)",
        "card_bg": "rgba(26, 27, 46, 0.92)",
        "card_border": "rgba(45, 212, 191, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#2dd4bf",
        "accent_gradient": "linear-gradient(135deg, #2dd4bf 0%, #818cf8 100%)",
        "btn_shadow": "0 8px 25px rgba(45, 212, 191, 0.45)",
        "is_light": False
    },
    "bio_lime": {
        "name": "Bio Lime",
        "bg": "linear-gradient(135deg, #071505 0%, #122b0c 100%)",
        "card_bg": "rgba(18, 43, 12, 0.9)",
        "card_border": "rgba(163, 230, 53, 0.4)",
        "text_color": "#ffffff",
        "primary_color": "#a3e635",
        "accent_gradient": "linear-gradient(135deg, #a3e635 0%, #22c55e 100%)",
        "btn_shadow": "0 8px 25px rgba(163, 230, 53, 0.45)",
        "btn_text_color": "#0f172a",
        "is_light": False
    },
    "pastel_lilac": {
        "name": "Pastel Lilac",
        "bg": "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)",
        "card_bg": "rgba(255, 255, 255, 0.98)",
        "card_border": "rgba(139, 92, 246, 0.25)",
        "text_color": "#1e1b4b",
        "primary_color": "#7c3aed",
        "accent_gradient": "linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)",
        "btn_shadow": "0 8px 25px rgba(124, 58, 237, 0.35)",
        "is_light": True
    }
}

def get_theme_palette(theme_key: Optional[str] = "midnight_slate") -> dict:
    if not theme_key or theme_key not in THEMES:
        return THEMES["midnight_slate"]
    return THEMES[theme_key]


_CONTRAST_GUARD_RE = re.compile(
    r'<style\s+id=["\']theme-contrast-guard["\'][^>]*>.*?</style>\s*',
    flags=re.IGNORECASE | re.DOTALL,
)


def enforce_theme_contrast(html: str, palette: dict) -> str:
    """Ensure redesigned HTML has readable text contrast matching the selected improvement theme."""
    if not html or not isinstance(html, str):
        return html

    is_light = bool(palette.get("is_light", False))
    bs_theme = "light" if is_light else "dark"
    text_color = palette.get("text_color", "#0f172a" if is_light else "#ffffff")
    primary_color = palette.get("primary_color", "#1d4ed8" if is_light else "#38bdf8")
    card_border = palette.get("card_border", "rgba(15, 23, 42, 0.15)" if is_light else "rgba(255, 255, 255, 0.16)")
    btn_text = palette.get("btn_text_color", "#ffffff")

    # Remove any previous guard block so restyle/refine stays idempotent
    cleaned = _CONTRAST_GUARD_RE.sub("", html)

    # Set or normalize data-bs-theme on <html>
    if re.search(r"<html\b[^>]*>", cleaned, flags=re.IGNORECASE):
        def _update_html_tag(match: re.Match) -> str:
            tag = match.group(0)
            if re.search(r'\bdata-bs-theme\s*=\s*["\'][^"\']*["\']', tag, flags=re.IGNORECASE):
                return re.sub(
                    r'\bdata-bs-theme\s*=\s*["\'][^"\']*["\']',
                    f'data-bs-theme="{bs_theme}"',
                    tag,
                    count=1,
                    flags=re.IGNORECASE,
                )
            return tag[:-1] + f' data-bs-theme="{bs_theme}">'

        cleaned = re.sub(r"<html\b[^>]*>", _update_html_tag, cleaned, count=1, flags=re.IGNORECASE)

    if is_light:
        guard_css = f"""<style id="theme-contrast-guard">
    :root, [data-bs-theme="light"] {{
      --bs-body-color: {text_color};
      --bs-secondary-color: #334155;
      --bs-tertiary-color: #475569;
      --bs-heading-color: {text_color};
      --bs-emphasis-color: {text_color};
      --bs-link-color: {primary_color};
      --bs-border-color: {card_border};
    }}
    body {{
      color: {text_color};
    }}
    h1, h2, h3, h4, h5, h6 {{
      color: {text_color};
    }}
    :not(.btn):not(.badge):not(.bg-dark):not(.bg-black):not(.bg-primary):not(.bg-secondary):not(.bg-success):not(.bg-danger):not(.bg-info):not(.navbar-dark) > .text-white,
    :not(.btn):not(.badge):not(.bg-dark):not(.bg-black):not(.bg-primary):not(.bg-secondary):not(.bg-success):not(.bg-danger):not(.bg-info):not(.navbar-dark) > .text-light,
    body > .text-white,
    body > .text-light,
    .card:not(.bg-dark):not(.bg-black):not(.bg-primary) .text-white:not(.btn):not(.badge),
    .card:not(.bg-dark):not(.bg-black):not(.bg-primary) .text-light:not(.btn):not(.badge) {{
      color: {text_color} !important;
    }}
    .text-muted, .text-secondary, .text-body-secondary, .form-text {{
      color: #475569 !important;
    }}
    .form-control, .form-select, input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea {{
      color: #0f172a;
    }}
    .form-control::placeholder, input::placeholder, textarea::placeholder {{
      color: rgba(15, 23, 42, 0.52);
    }}
    .btn-primary, .btn-accent, .btn-gradient {{
      color: {btn_text} !important;
    }}
  </style>"""
    else:
        guard_css = f"""<style id="theme-contrast-guard">
    :root, [data-bs-theme="dark"] {{
      --bs-body-color: #f8fafc;
      --bs-body-color-rgb: 248, 250, 252;
      --bs-secondary-color: #cbd5e1;
      --bs-secondary-color-rgb: 203, 213, 225;
      --bs-tertiary-color: #94a3b8;
      --bs-heading-color: #ffffff;
      --bs-emphasis-color: #ffffff;
      --bs-link-color: {primary_color};
      --bs-border-color: {card_border};
    }}
    body {{
      color: #f8fafc;
    }}
    h1, h2, h3, h4, h5, h6 {{
      color: #ffffff;
    }}
    p, li, label, small, td, th, dd, dt, blockquote,
    .card, .card-body, .card-title, .card-text,
    .list-group-item, .form-label, .form-check-label,
    .nav-link, .navbar-brand, .accordion-button {{
      color: #f1f5f9;
    }}
    .bg-white, .bg-white *, .bg-light, .bg-light * {{
      color: #0f172a;
    }}
    .text-muted, .text-secondary, .text-body-secondary, .form-text {{
      color: #cbd5e1 !important;
    }}
    .bg-white .text-muted, .bg-white .text-secondary,
    .bg-light .text-muted, .bg-light .text-secondary {{
      color: #475569 !important;
    }}
    .text-dark:not(.btn):not(.badge),
    .text-black:not(.btn):not(.badge),
    .text-black-50:not(.btn):not(.badge),
    .text-body:not(.btn):not(.badge) {{
      color: #f8fafc !important;
    }}
    .bg-white .text-dark, .bg-white .text-black,
    .bg-light .text-dark, .bg-light .text-black,
    .btn-light, .btn-warning, .btn-info {{
      color: #0f172a !important;
    }}
    .form-control, .form-select, input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea {{
      color: #f8fafc;
    }}
    .form-control::placeholder, input::placeholder, textarea::placeholder {{
      color: rgba(226, 232, 240, 0.65);
    }}
    .bg-white .form-control, .bg-light .form-control {{
      color: #0f172a;
    }}
    .btn-primary, .btn-accent, .btn-gradient {{
      color: {btn_text} !important;
    }}
  </style>"""

    if re.search(r"</head>", cleaned, flags=re.IGNORECASE):
        return re.sub(r"</head>", guard_css + "\n</head>", cleaned, count=1, flags=re.IGNORECASE)
    return guard_css + "\n" + cleaned

def generate_form_redesign(t: dict) -> str:
    is_light = t.get("is_light", False)
    btn_text = t.get("btn_text_color", "#ffffff")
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
      overflow-x: hidden;
    }}
    h1, h2, h3, h4, h5, h6 {{
      color: {t['text_color']} !important;
    }}
    .card-redesign {{
      background: {t['card_bg']};
      border: 1px solid {t['card_border']};
      backdrop-filter: blur(16px);
      border-radius: 1.25rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
      color: {t['text_color']};
    }}
    .form-label {{
      color: {t['text_color']} !important;
      font-weight: 600;
      opacity: 0.95;
    }}
    .form-control {{
      background: {input_bg};
      border: 1px solid {input_border};
      color: {input_text};
      padding: 0.75rem 1rem;
      font-size: 16px;
    }}
    .form-control::placeholder {{
      color: {'rgba(15, 23, 42, 0.45)' if is_light else 'rgba(226, 232, 240, 0.5)'};
    }}
    .form-control:focus {{
      background: {input_bg};
      border-color: {t['primary_color']};
      color: {input_text};
      box-shadow: 0 0 0 0.25rem rgba(56, 189, 248, 0.25);
    }}
    .btn-gradient {{
      background: {t['accent_gradient']};
      color: {btn_text} !important;
      border: none;
      padding: 0.8rem 1.5rem;
      font-weight: 600;
      border-radius: 0.65rem;
      transition: transform 0.16s ease, opacity 0.2s ease;
      box-shadow: {t['btn_shadow']};
    }}
    .btn-gradient:hover {{
      opacity: 0.95;
      transform: translateY(-2px);
      box-shadow: {t['btn_shadow']};
      color: {btn_text} !important;
    }}
    .theme-highlight-text {{
      color: {t['primary_color']} !important;
      font-weight: 700;
    }}
    .trust-pills {{
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.5rem;
    }}
    .trust-pill {{
      font-size: 0.75rem;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      border: 1px solid {t['card_border']};
      background: {input_bg};
      color: {t['text_color']};
    }}
    @media (max-width: 768px) {{
      body {{
        padding: 1.25rem 0.75rem;
      }}
      .card-redesign {{
        border-radius: 1rem;
      }}
    }}
    @media (max-width: 480px) {{
      body {{
        align-items: flex-start;
        padding: 1rem 0.5rem;
      }}
      .card-redesign {{
        padding: 1.25rem !important;
      }}
      .form-title {{
        font-size: 1.45rem !important;
      }}
    }}
  </style>
</head>
<body>
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-12 col-sm-10 col-md-8 col-lg-5">
        <div class="card card-redesign p-3 p-sm-4 p-md-5">
          <div class="text-center mb-3 mb-sm-4">
            <div class="d-inline-flex p-2 p-sm-3 rounded-circle mb-2 mb-sm-3" style="background: rgba(255,255,255,0.1); color: {t['primary_color']}; border: 1.5px solid {t['primary_color']};">
              <i class="bi bi-shield-check fs-3 fs-sm-2"></i>
            </div>
            <h2 class="fw-bold mb-1 form-title">Create Account</h2>
            <p class="small theme-highlight-text mb-2">Active Theme: {t['name']}</p>
            <div class="trust-pills">
              <span class="trust-pill"><i class="bi bi-lock-fill me-1"></i>256-bit SSL</span>
              <span class="trust-pill"><i class="bi bi-phone me-1"></i>Mobile Ready</span>
            </div>
          </div>
          <form>
            <div class="row g-2 g-sm-3 mb-3">
              <div class="col-12 col-sm-6">
                <label class="form-label small fw-semibold">First Name</label>
                <input type="text" class="form-control" placeholder="Alex" required>
              </div>
              <div class="col-12 col-sm-6">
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
    is_light = t.get("is_light", False)
    btn_text = t.get("btn_text_color", "#ffffff")
    badge_bg = "rgba(15, 23, 42, 0.06)" if is_light else "rgba(255, 255, 255, 0.12)"
    outline_btn_cls = "btn-outline-dark" if is_light else "btn-outline-light"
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
      padding: 2.5rem 1rem;
      color: {t['text_color']};
      overflow-x: hidden;
    }}
    h1, h2, h3, h4, h5, h6 {{
      color: {t['text_color']} !important;
    }}
    .hero-title {{
      font-size: clamp(1.85rem, 4.5vw, 3.25rem);
      line-height: 1.15;
    }}
    .badge-theme {{
      background: {badge_bg} !important;
      border: 1.5px solid {t['primary_color']} !important;
      color: {t['primary_color']} !important;
      padding: 0.4rem 1rem;
      border-radius: 50px;
      font-size: clamp(0.74rem, 2vw, 0.88rem);
      font-weight: 700;
      letter-spacing: 0.3px;
      display: inline-block;
    }}
    .btn-gradient {{
      background: {t['accent_gradient']};
      color: {btn_text} !important;
      border: none;
      padding: 0.8rem 1.75rem;
      font-weight: 600;
      border-radius: 50px;
      transition: transform 0.16s ease, opacity 0.2s ease;
      box-shadow: {t['btn_shadow']};
    }}
    .btn-gradient:hover {{
      transform: translateY(-2px);
      opacity: 0.95;
      color: {btn_text} !important;
    }}
    .feature-card {{
      background: {t['card_bg']};
      border: 1px solid {t['card_border']};
      border-radius: 1rem;
      padding: 1.35rem;
      color: {t['text_color']};
      height: 100%;
    }}
    .text-primary, a {{
      color: {t['primary_color']} !important;
      font-weight: 600;
    }}
    @media (max-width: 576px) {{
      body {{
        align-items: flex-start;
        padding: 1.25rem 0.5rem;
      }}
    }}
  </style>
</head>
<body>
  <div class="container text-center py-3 py-md-5">
    <div class="d-inline-block mb-3">
      <span class="badge-theme"><i class="bi bi-stars me-1"></i> WCAG AAA Accessible • {t['name']}</span>
    </div>
    <h1 class="hero-title fw-bold mb-3">Enterprise Cloud Orchestration</h1>
    <p class="lead mb-4 mx-auto opacity-90" style="max-width: 680px; color: {t['text_color']}; font-size: clamp(0.95rem, 2.2vw, 1.2rem);">Ultra high contrast visual hierarchy with bold typography and responsive readability across desktop, tablet, and mobile.</p>
    <div class="d-grid d-sm-flex justify-content-sm-center gap-2 gap-sm-3 mb-4 mb-md-5">
      <button class="btn btn-gradient">Deploy Production Cluster</button>
      <button class="btn {outline_btn_cls} rounded-pill px-4 py-2">View Live Metrics</button>
    </div>
    <div class="row g-3 g-md-4 justify-content-center text-start">
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="feature-card">
          <i class="bi bi-shield-check fs-3" style="color: {t['primary_color']};"></i>
          <h5 class="fw-bold mt-2">Zero Trust Security</h5>
          <p class="small mb-0 opacity-85" style="color: {t['text_color']};">Automated policy checks and compliance auditing.</p>
        </div>
      </div>
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="feature-card">
          <i class="bi bi-lightning-charge fs-3" style="color: {t['primary_color']};"></i>
          <h5 class="fw-bold mt-2">Edge Routing</h5>
          <p class="small mb-0 opacity-85" style="color: {t['text_color']};">Sub-millisecond latency across 40 worldwide zones.</p>
        </div>
      </div>
      <div class="col-12 col-sm-12 col-lg-4">
        <div class="feature-card">
          <i class="bi bi-phone fs-3" style="color: {t['primary_color']};"></i>
          <h5 class="fw-bold mt-2">Adaptive Layouts</h5>
          <p class="small mb-0 opacity-85" style="color: {t['text_color']};">Reflows cleanly from 3-column desktop to 2-column tablet and 1-column mobile.</p>
        </div>
      </div>
    </div>
  </div>
</body>
</html>"""

def generate_navbar_redesign(t: dict) -> str:
    is_light = t.get("is_light", False)
    btn_text = t.get("btn_text_color", "#ffffff")
    nav_text_cls = "text-dark" if is_light else "text-white"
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
    h1, h2, h3, h4, h5, h6 {{
      color: {t['text_color']} !important;
    }}
    .navbar-glass {{
      background: {t['card_bg']};
      backdrop-filter: blur(16px);
      border-bottom: 1px solid {t['card_border']};
    }}
    .btn-gradient {{
      background: {t['accent_gradient']};
      color: {btn_text} !important;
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
      color: {t['text_color']};
    }}
    .text-primary, a {{
      color: {t['primary_color']} !important;
      font-weight: 600;
    }}
  </style>
</head>
<body>
  <nav class="navbar navbar-expand-lg navbar-glass px-lg-5 sticky-top">
    <div class="container-fluid">
      <a class="navbar-brand fw-bold {nav_text_cls} d-flex align-items-center gap-2" href="#">
        <i class="bi bi-grid-fill" style="color: {t['primary_color']};"></i> FluidSaaS
      </a>
      <button class="navbar-toggler border-0 {nav_text_cls}" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
        <i class="bi bi-list fs-2"></i>
      </button>
      <div class="collapse navbar-collapse" id="navMenu">
        <ul class="navbar-nav ms-auto mb-2 mb-lg-0 gap-lg-3">
          <li class="nav-item"><a class="nav-link {nav_text_cls} fw-semibold" href="#">Solutions</a></li>
          <li class="nav-item"><a class="nav-link {nav_text_cls} opacity-85" href="#">Architecture</a></li>
          <li class="nav-item"><a class="nav-link {nav_text_cls} opacity-85" href="#">Pricing</a></li>
          <li class="nav-item"><a class="nav-link {nav_text_cls} opacity-85" href="#">Documentation</a></li>
        </ul>
        <div class="ms-lg-3">
          <button class="btn btn-gradient btn-sm">Sign In</button>
        </div>
      </div>
    </div>
  </nav>

  <div class="container py-3 py-md-5">
    <div class="row g-3 g-md-4">
      <div class="col-12 col-md-6 col-lg-4">
        <div class="content-box h-100 p-3 p-md-4">
          <h5 class="fw-bold mb-2"><i class="bi bi-phone me-2" style="color: {t['primary_color']};"></i>Fully Fluid Mobile View</h5>
          <p class="small opacity-90 mb-0" style="color: {t['text_color']};">Replaced hardcoded 1400px width with responsive Bootstrap grid classes (col-12 col-md-6 col-lg-4). Zero horizontal overflow.</p>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="content-box h-100 p-3 p-md-4">
          <h5 class="fw-bold mb-2"><i class="bi bi-tablet me-2" style="color: {t['primary_color']};"></i>Tablet Breakpoint Ready</h5>
          <p class="small opacity-90 mb-0" style="color: {t['text_color']};">Adapts smoothly into a balanced 2-column tablet grid at 768px and collapses navigation into an accessible menu drawer.</p>
        </div>
      </div>
      <div class="col-12 col-lg-4">
        <div class="content-box h-100 p-3 p-md-4">
          <h5 class="fw-bold mb-2"><i class="bi bi-palette me-2" style="color: {t['primary_color']};"></i>Active Palette: <span style="color: {t['primary_color']}; font-weight: 700;">{t['name']}</span></h5>
          <p class="small opacity-90 mb-0" style="color: {t['text_color']};">Theme colors update smoothly on the fly without having to re-scan the original layout.</p>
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
                    "Brother ewww, what is that #ff00ea background? Who let you cook with MS Paint neon? Emotional damage to every eyeball on Earth."
                    if is_brutal else
                    "Background #ff00ea fails WCAG AA/AAA text contrast requirements and causes severe visual strain."
                ),
                fix="Set a high-contrast theme background with at least 4.5:1 text contrast."
            ),
            CritiqueItem(
                category="Hierarchy",
                severity="Critical",
                line_number=14,
                code_snippet="<marquee>*** SIGN UP NOW FOR FREE PRIZES 2008 ***</marquee>",
                roast=(
                    "Ain't no way you unironically shipped a <marquee> tag. Caught in 4K writing HTML like it's 2008—absolute cinema of pain."
                    if is_brutal else
                    "Deprecated <marquee> element and unstyled headings obscure the primary call-to-action and break visual hierarchy."
                ),
                fix="Remove deprecated inline tags; use Bootstrap typography classes like display-5 and text-secondary."
            ),
            CritiqueItem(
                category="Spacing",
                severity="Moderate",
                line_number=5,
                code_snippet=".box { width: 380px; padding: 10px; }",
                roast=(
                    "You packed everything inside 10px padding like a crowded subway. This is a pure spacing skill issue—let your inputs breathe."
                    if is_brutal else
                    "Container padding (10px) and input margins are insufficient, creating visual crowding between form controls."
                ),
                fix="Apply consistent Bootstrap spacing utilities like p-4, mb-3, and py-2 to give elements breathing room."
            ),
            CritiqueItem(
                category="Responsiveness",
                severity="Moderate",
                line_number=8,
                code_snippet="input { width: 90px; margin: 2px; }",
                roast=(
                    "Hardcoding 90px inputs? Bro really said 'mobile users don't deserve rights.' Ratio'd by every phone screen since 2018."
                    if is_brutal else
                    "Fixed 90px input widths prevent responsive scaling and reduce touch-target usability on mobile viewports."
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
                    "Light gray #d0d0d0 on pure white? Bro really hit 'invisible ink' and called it minimalism. Zero contrast, pure emotional damage."
                    if is_brutal else
                    "Foreground #d0d0d0 on #ffffff yields a 1.5:1 contrast ratio, failing WCAG AA (4.5:1) and rendering body text illegible."
                ),
                fix="Use high-contrast text shades like #0f172a or white text on dark background (#0b0f19)."
            ),
            CritiqueItem(
                category="Hierarchy",
                severity="Critical",
                line_number=6,
                code_snippet="h1 { color: #e0e0e0; font-weight: 200; }",
                roast=(
                    "Weight 200 in #e0e0e0? Your H1 is ghosting the user harder than a bad match. Nobody can see what you're selling."
                    if is_brutal else
                    "Primary headline lacks visual prominence due to thin 200 font weight and insufficient color contrast (#e0e0e0)."
                ),
                fix="Apply fw-bold and display-4 with vibrant primary contrast."
            ),
            CritiqueItem(
                category="Spacing",
                severity="Polish",
                line_number=8,
                code_snippet=".btn { padding: 10px 20px; }",
                roast=(
                    "That button has NPC energy—blending straight into the wall like Homer Simpson backing into the bushes."
                    if is_brutal else
                    "Primary CTA button lacks distinct surface contrast against the surrounding whitespace."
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
                    "A 1400px fixed navbar? Bro forgot phones exist and got ratio'd by a 390px viewport. Caught in 4K causing horizontal scroll."
                    if is_brutal else
                    "Fixed 1400px navigation width causes horizontal overflow on standard laptops and mobile viewports."
                ),
                fix="Replace fixed pixel widths with Bootstrap's navbar-expand-lg and container-fluid."
            ),
            CritiqueItem(
                category="Hierarchy",
                severity="Moderate",
                line_number=6,
                code_snippet=".nav a { margin-right: 30px; font-size: 16px; }",
                roast=(
                    "Eight equal-weight links lined up like an NPC lobby with zero CTA priority. Who let you cook this header?"
                    if is_brutal else
                    "Eight ungrouped navigation links compete equally without visual hierarchy or a collapsible mobile menu."
                ),
                fix="Collapse links into a hamburger drawer and emphasize the primary sign-in action."
            ),
            CritiqueItem(
                category="Spacing",
                severity="Moderate",
                line_number=8,
                code_snippet=".col { float: left; width: 500px; margin-right: 40px; }",
                roast=(
                    "Using CSS floats in 2026? Brother ewww. Modern Flexbox and Grid exist—stop living in the Stone Age."
                    if is_brutal else
                    "Float-based 500px columns collapse parent containers and break responsive wrapping."
                ),
                fix="Migrate from floats to modern Flexbox / CSS Grid or Bootstrap row/col classes."
            )
        ]
        redesigned_html = generate_navbar_redesign(palette)
        overall_score = 48
        scores = {"contrast": 50, "hierarchy": 45, "spacing": 52, "responsiveness": 28}

    else:
        static_res = analyze_html_static(code)
        static_findings = static_res.get("findings", [])
        if static_findings:
            critiques = [
                CritiqueItem(
                    category=f["category"],
                    severity=f["severity"],
                    line_number=f.get("line_number"),
                    code_snippet=f.get("code_snippet"),
                    roast=(
                        f"{f['roast']} Caught in 4K—fix this skill issue before anyone sees it in prod."
                        if is_brutal else f["roast"]
                    ),
                    fix=f["fix"],
                )
                for f in static_findings
            ]
            penalty = sum(18 if c.severity == "Critical" else 10 for c in critiques)
            overall_score = max(25, 88 - penalty)
            scores = {
                "contrast": 35 if any(c.category == "Contrast" for c in critiques) else 78,
                "hierarchy": 45 if any(c.category == "Hierarchy" for c in critiques) else 76,
                "spacing": 50 if any(c.category == "Spacing" for c in critiques) else 75,
                "responsiveness": 35 if any(c.category == "Responsiveness" for c in critiques) else 78,
            }
        else:
            critiques = [
                CritiqueItem(
                    category="Contrast",
                    severity="Critical",
                    line_number=1,
                    code_snippet=None,
                    roast=(
                        "Brother ewww, this color contrast is an instant WCAG fail. Emotional damage to every user who opens this tab."
                        if is_brutal else
                        "Color contrast ratios fall below WCAG AA accessibility thresholds and require adjustment."
                    ),
                    fix="Adopt a modern curated palette with high contrast ratios."
                ),
                CritiqueItem(
                    category="Hierarchy",
                    severity="Moderate",
                    line_number=None,
                    code_snippet=None,
                    roast=(
                        "Your layout has zero main-character energy—just flat NPC blocks competing for attention. Who let bro cook?"
                        if is_brutal else
                        "Strengthen headline visual weight and primary call-to-action contrast to establish clear hierarchy."
                    ),
                    fix="Use display typography and primary accent buttons."
                )
            ]
            overall_score = 52
            scores = {"contrast": 48, "hierarchy": 50, "spacing": 55, "responsiveness": 55}
        redesigned_html = generate_form_redesign(palette)

    return UIAuditResponse(
        overall_score=overall_score,
        scores=scores,
        critiques=critiques,
        redesigned_html=enforce_theme_contrast(redesigned_html, palette),
        is_mock=True,
        model_used="mock",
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
        from google.genai import types

        palette = get_theme_palette(theme)

        tone_instruction = (
            "Directly roast the person who built this UI with savage, funny 2018-to-present internet memes "
            "(such as 'emotional damage', 'brother ewww', 'who let bro cook', 'caught in 4K', 'skill issue', "
            "'ain't no way', 'ratio'd by WCAG', 'NPC layout', 'absolute cinema of pain'), while still giving accurate, concrete fixes in the 'fix' field."
            if tone.lower() == "brutal" else
            "Provide a strictly professional, straight-upfront, no-joke Principal UX & WCAG Engineering critique. "
            "Do NOT use humor, sarcasm, memes, or casual slang—state the exact technical flaw and measurable UX impact directly."
        )

        code_context = ""
        if html_code:
            numbered_lines = "\n".join(f"{i+1}: {line}" for i, line in enumerate(html_code.splitlines()))
            static_res = analyze_html_static(html_code)
            static_summary = static_res.get("prompt_summary", "")
            code_context = f"""
When HTML/CSS source code is provided below, analyze each line carefully.
For each critique where applicable:
1. Specify 'line_number': The exact line number in the source code where the offending element, CSS property, or HTML tag resides.
2. Specify 'code_snippet': A concise snippet of the offending tag or CSS rule (e.g., '<font color="red">', 'width: 1400px;', etc.).
If an image is analyzed without code, line_number and code_snippet may be null.

{static_summary}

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
   CRITICAL CONTRAST & ACCESSIBILITY REQUIREMENTS:
   - Requested Color Theme: '{palette['name']}'.
   - Theme Background: {palette['bg']}, Card: {palette['card_bg']}, Accent Gradient: {palette['accent_gradient']}.
   - Primary Accent & Highlight Color: {palette['primary_color']}.
   - HTML ROOT ATTRIBUTE: Always set `<html lang="en" data-bs-theme="{'light' if palette.get('is_light') else 'dark'}">`.
   - MAXIMUM READABILITY RULE: All text must pass WCAG AAA (contrast ratio >= 7:1 against its background).
   - {"LIGHT THEME TEXT RULE: This is a LIGHT theme. Headings MUST be dark (" + palette['text_color'] + " / #0f172a) and body text MUST be dark slate (#334155). NEVER use white text on light cards or light backgrounds." if palette.get("is_light") else "DARK THEME TEXT RULE: Headings must be crisp white (#ffffff), body text must be clean light (#f1f5f9 or #e2e8f0), and muted captions must be #cbd5e1. NEVER use text-dark, text-black, #000, #212529, or dark blue/purple text on dark backgrounds."}
   - Button text on primary gradient buttons must use {palette.get('btn_text_color', '#ffffff')} for crisp contrast.
   - Any badges, icons, highlights, or links MUST use high-contrast {palette['primary_color']}.
   CRITICAL RESPONSIVE DESIGN REQUIREMENTS (DESKTOP / TABLET / MOBILE):
   - Always include `<meta name="viewport" content="width=device-width, initial-scale=1.0">` and `overflow-x: hidden`.
   - Use true mobile-first Bootstrap 5 breakpoints so the layout visibly reflows across Desktop (1200px+), Tablet (768px), and Mobile (390px): e.g. `col-12 col-sm-6` for form pairs, `col-12 col-md-6 col-lg-4` for cards, `d-grid d-sm-flex` for CTA button groups, and `navbar-expand-lg` with a working Bootstrap toggler for navbars.
   - Use fluid `clamp()` typography, touch-friendly `16px` inputs on mobile, and `@media (max-width: 768px)` / `@media (max-width: 480px)` rules so there is zero horizontal clipping or overflow at 768px or 390px.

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

        result, model_name = _call_gemini_json(api_key, contents, system_instruction, UIAuditResponse)
        result.redesigned_html = enforce_theme_contrast(result.redesigned_html, palette)
        result.is_mock = False
        result.model_used = model_name
        return result

    except Exception as e:
        print(f"Live Gemini API call failed: {e}. Falling back to mock audit.")
        return get_mock_audit(tone, html_code, theme)


def _clean_schema_dict(d):
    if isinstance(d, dict):
        d.pop("additionalProperties", None)
        for v in list(d.values()):
            _clean_schema_dict(v)
    elif isinstance(d, list):
        for item in d:
            _clean_schema_dict(item)


def _get_genai_client(api_key: str):
    from google import genai
    if api_key not in _CLIENT_CACHE:
        _CLIENT_CACHE[api_key] = genai.Client(api_key=api_key)
    return _CLIENT_CACHE[api_key]


def _get_model_candidates() -> list[str]:
    env_models = os.getenv("GEMINI_MODELS", "").strip()
    if env_models:
        models = [m.strip() for m in env_models.split(",") if m.strip()]
        if models:
            return models
    return ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"]


def _call_gemini_json(api_key: str, contents, system_instruction: str, schema_cls, temperature: float = 0.7):
    from google.genai import types

    client = _get_genai_client(api_key)
    raw_schema = schema_cls.model_json_schema()
    _clean_schema_dict(raw_schema)
    if isinstance(raw_schema.get("properties"), dict):
        raw_schema["properties"].pop("is_mock", None)
        raw_schema["properties"].pop("model_used", None)
    if isinstance(raw_schema.get("required"), list):
        raw_schema["required"] = [r for r in raw_schema["required"] if r not in ("is_mock", "model_used")]

    model_candidates = _get_model_candidates()
    response = None
    used_model = None

    for model_name in model_candidates:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type="application/json",
                    response_schema=raw_schema,
                    temperature=temperature,
                ),
            )
            if response and response.text:
                used_model = model_name
                print(f"Successfully generated output with live AI model: {model_name}")
                break
        except Exception as err:
            print(f"Model {model_name} failed: {err}. Trying fallback...")

    if not response or not response.text:
        raise RuntimeError("All Gemini models failed to generate content.")

    return schema_cls.model_validate_json(response.text), used_model


def _mock_restyle_html(current_html: str, palette: dict) -> RestyleResponse:
    lower_html = current_html.lower()
    if "nexusai" in lower_html or "saas landing" in lower_html or "enterprise cloud" in lower_html:
        html = generate_landing_redesign(palette)
    elif "navbar" in lower_html:
        html = generate_navbar_redesign(palette)
    else:
        html = generate_form_redesign(palette)
    return RestyleResponse(redesigned_html=enforce_theme_contrast(html, palette), is_mock=True, model_used="mock")


def restyle_html(current_html: str, theme: str = "midnight_slate") -> RestyleResponse:
    palette = get_theme_palette(theme)
    use_mock = os.getenv("MOCK_AI", "true").lower() == "true"
    api_key = os.getenv("GEMINI_API_KEY", "")

    if use_mock or not api_key or api_key == "your_api_key_here":
        return _mock_restyle_html(current_html, palette)

    try:
        system_instruction = f"""
You are a Principal UI/UX Architect.
Restyle the provided HTML5 + Bootstrap 5 page to strictly match the '{palette['name']}' color theme while keeping its layout, sections, text content, and interactive elements intact.

Theme palette requirements:
- Page Background: {palette['bg']}
- Card Background: {palette['card_bg']}
- Card Border: {palette['card_border']}
- Primary Text Color: {palette['text_color']}
- Primary Accent & Highlight Color: {palette['primary_color']}
- Accent Button Gradient: {palette['accent_gradient']}
- Button Shadow: {palette['btn_shadow']}
- HTML Root Attribute: Always set `<html lang="en" data-bs-theme="{'light' if palette.get('is_light') else 'dark'}">`.
- All text and badges MUST have high contrast (>= 7:1) against their background. {"This is a LIGHT theme: use dark readable text (" + palette['text_color'] + ") on light backgrounds and never white text on light cards." if palette.get("is_light") else "This is a DARK theme: use crisp white/light text (#ffffff / #f1f5f9 / #cbd5e1) on dark surfaces and NEVER use text-dark, text-black, or dark text on dark backgrounds."}

Return a complete, self-contained HTML5 document matching the JSON schema.
"""
        contents = [f"Restyle this HTML document with the '{palette['name']}' theme:\n```html\n{current_html}\n```"]
        result, model_name = _call_gemini_json(api_key, contents, system_instruction, RestyleResponse, temperature=0.4)
        result.redesigned_html = enforce_theme_contrast(result.redesigned_html, palette)
        result.is_mock = False
        result.model_used = model_name
        return result
    except Exception as e:
        print(f"Live Gemini restyle failed: {e}. Falling back to mock restyle.")
        return _mock_restyle_html(current_html, palette)


def refine_html(current_html: str, instruction: str, theme: str = "midnight_slate") -> RestyleResponse:
    palette = get_theme_palette(theme)
    use_mock = os.getenv("MOCK_AI", "true").lower() == "true"
    api_key = os.getenv("GEMINI_API_KEY", "")

    def _mock_refine() -> RestyleResponse:
        safe_note = escape(instruction.strip())
        banner = (
            f'\n  <div class="container mt-3 mb-2" style="max-width: 720px;">'
            f'<div class="alert border-0 shadow-sm small mb-0" '
            f'style="background: {palette["card_bg"]}; color: {palette["text_color"]}; '
            f'border-left: 4px solid {palette["primary_color"]} !important;">'
            f'<strong style="color: {palette["primary_color"]};">Refinement Applied (Mock):</strong> {safe_note}'
            f'</div></div>\n'
        )
        if re.search(r"</body>", current_html, flags=re.IGNORECASE):
            updated = re.sub(r"</body>", banner + "</body>", current_html, count=1, flags=re.IGNORECASE)
        else:
            updated = current_html + banner
        return RestyleResponse(redesigned_html=enforce_theme_contrast(updated, palette), is_mock=True, model_used="mock")

    if use_mock or not api_key or api_key == "your_api_key_here":
        time.sleep(0.3)
        return _mock_refine()

    try:
        system_instruction = f"""
You are a Principal UI/UX Architect.
Apply the user's requested refinement to the provided HTML5 + Bootstrap 5 document while preserving the '{palette['name']}' color theme, responsiveness, and WCAG AAA contrast (>= 7:1).

Theme palette:
- Page Background: {palette['bg']}
- Card Background: {palette['card_bg']}
- Card Border: {palette['card_border']}
- Primary Text Color: {palette['text_color']}
- Primary Accent: {palette['primary_color']}
- Accent Gradient: {palette['accent_gradient']}

Return the updated complete, self-contained HTML5 document matching the JSON schema.
"""
        contents = [
            f"Refinement instruction: {instruction.strip()}\n\nCurrent HTML:\n```html\n{current_html}\n```"
        ]
        result, model_name = _call_gemini_json(api_key, contents, system_instruction, RestyleResponse, temperature=0.5)
        result.redesigned_html = enforce_theme_contrast(result.redesigned_html, palette)
        result.is_mock = False
        result.model_used = model_name
        return result
    except Exception as e:
        print(f"Live Gemini refine failed: {e}. Falling back to mock refine.")
        return _mock_refine()
