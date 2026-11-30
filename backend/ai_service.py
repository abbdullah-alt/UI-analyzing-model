import os
import time
from typing import Optional
from dotenv import load_dotenv
from schemas import UIAuditResponse, CritiqueItem

load_dotenv()

def get_mock_audit(tone: str = "constructive", html_code: Optional[str] = None) -> UIAuditResponse:
    is_brutal = tone.lower() == "brutal"
    has_code = bool(html_code and html_code.strip())
    
    critiques = [
        CritiqueItem(
            category="Contrast",
            severity="Critical",
            line_number=4 if has_code else None,
            code_snippet="body { background-color: #ff00ea; ... }" if has_code else None,
            roast=(
                "Your clashing neon magenta background burns the retina. Are you trying to blind your users or just giving them a free eye exam?"
                if is_brutal else
                "Text contrast ratio is far below WCAG AA accessibility standards, making text difficult or painful to read."
            ),
            fix="Set a high-contrast dark theme background like #0f172a or neutral light background (#f8fafc) with at least 4.5:1 text contrast."
        ),
        CritiqueItem(
            category="Hierarchy",
            severity="Critical",
            line_number=14 if has_code else None,
            code_snippet="<marquee>*** SIGN UP NOW FOR FREE PRIZES 2008 ***</marquee>" if has_code else None,
            roast=(
                "A moving <marquee> tag and unstyled fonts screaming for attention? This feels like a 2005 MySpace page. Visual hierarchy is completely absent."
                if is_brutal else
                "Unstructured headings and obsolete animated tags obscure the primary call-to-action and reduce legibility."
            ),
            fix="Remove deprecated inline tags; use Bootstrap typography classes like display-5 and text-secondary to establish clear visual hierarchy."
        ),
        CritiqueItem(
            category="Spacing",
            severity="Moderate",
            line_number=5 if has_code else None,
            code_snippet=".box { width: 380px; padding: 10px; }" if has_code else None,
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
            line_number=8 if has_code else None,
            code_snippet="input { width: 90px; margin: 2px; }" if has_code else None,
            roast=(
                "Hardcoded 90px inputs and fixed containers? On mobile devices, this layout completely shatters into an unclickable mess."
                if is_brutal else
                "Fixed pixel widths hinder fluidity on mobile viewports."
            ),
            fix="Use container or container-fluid with form-control w-100 and responsive row/col grid classes."
        )
    ]

    redesigned_html = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modern Redesigned Interface</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <style>
    body {
      background: linear-gradient(135deg, #090d16 0%, #1e293b 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, sans-serif;
      padding: 2rem 1rem;
      color: #f8fafc;
    }
    .card-redesign {
      background: rgba(30, 41, 59, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(16px);
      border-radius: 1rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }
    .form-control {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #f8fafc;
      padding: 0.75rem 1rem;
    }
    .form-control:focus {
      background: rgba(15, 23, 42, 0.85);
      border-color: #6366f1;
      color: #ffffff;
      box-shadow: 0 0 0 0.25rem rgba(99, 102, 241, 0.25);
    }
    .btn-gradient {
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      color: #ffffff;
      border: none;
      padding: 0.75rem 1.5rem;
      font-weight: 600;
      border-radius: 0.5rem;
      transition: all 0.2s ease;
    }
    .btn-gradient:hover {
      opacity: 0.95;
      transform: translateY(-1px);
      box-shadow: 0 10px 20px -5px rgba(99, 102, 241, 0.5);
      color: #ffffff;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card card-redesign p-4 p-md-5">
          <div class="text-center mb-4">
            <div class="d-inline-flex p-3 rounded-circle bg-primary bg-opacity-10 text-primary mb-3">
              <i class="bi bi-shield-check fs-2 text-info"></i>
            </div>
            <h2 class="fw-bold mb-1">Modern Registration</h2>
            <p class="text-secondary small">Clean visual hierarchy & WCAG compliant contrast</p>
          </div>
          <form>
            <div class="mb-3">
              <label class="form-label small fw-semibold text-light">Email Address</label>
              <div class="input-group">
                <span class="input-group-text bg-dark border-secondary text-secondary"><i class="bi bi-envelope"></i></span>
                <input type="email" class="form-control" placeholder="name@company.com" required>
              </div>
            </div>
            <div class="mb-4">
              <div class="d-flex justify-content-between">
                <label class="form-label small fw-semibold text-light">Password</label>
                <a href="#" class="small text-info text-decoration-none">Forgot?</a>
              </div>
              <div class="input-group">
                <span class="input-group-text bg-dark border-secondary text-secondary"><i class="bi bi-lock"></i></span>
                <input type="password" class="form-control" placeholder="••••••••" required>
              </div>
            </div>
            <div class="d-grid gap-2">
              <button type="button" class="btn btn-gradient">
                Complete Sign Up <i class="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>"""

    return UIAuditResponse(
        overall_score=42,
        scores={
            "contrast": 35,
            "hierarchy": 40,
            "spacing": 45,
            "responsiveness": 48
        },
        critiques=critiques,
        redesigned_html=redesigned_html
    )

def analyze_ui(
    html_code: Optional[str] = None,
    image_bytes: Optional[bytes] = None,
    mime_type: Optional[str] = None,
    tone: str = "constructive"
) -> UIAuditResponse:
    use_mock = os.getenv("MOCK_AI", "true").lower() == "true"
    api_key = os.getenv("GEMINI_API_KEY", "")

    if use_mock or not api_key or api_key == "your_api_key_here":
        time.sleep(0.8)
        return get_mock_audit(tone, html_code)

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)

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

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                response_schema=UIAuditResponse,
                temperature=0.7
            )
        )

        return UIAuditResponse.model_validate_json(response.text)

    except Exception as e:
        print(f"Live Gemini API call failed: {e}. Falling back to mock audit.")
        return get_mock_audit(tone, html_code)
