import os
import time
from typing import Optional
from dotenv import load_dotenv
from schemas import UIAuditResponse, CritiqueItem

load_dotenv()

def get_mock_audit(tone: str = "constructive") -> UIAuditResponse:
    is_brutal = tone.lower() == "brutal"
    
    critiques = [
        CritiqueItem(
            category="Contrast",
            severity="Critical",
            roast=(
                "Your light gray text on a white background is practically invisible. Are you trying to hide your content from users, or just giving them a free eye exam?"
                if is_brutal else
                "Text contrast ratio is currently below 2.5:1, failing WCAG AA accessibility standards and making content difficult to read."
            ),
            fix="Increase contrast to at least 4.5:1 using text-dark (#212529) or high-contrast slate (#0f172a) against light backgrounds."
        ),
        CritiqueItem(
            category="Hierarchy",
            severity="Critical",
            roast=(
                "Every element is screaming for attention with identical font sizes and competing neon colors. There's zero visual order here—it feels like a 2005 MySpace page."
                if is_brutal else
                "Headings, labels, and helper text share similar font weights and sizes, obscuring the primary call-to-action."
            ),
            fix="Establish clear typography hierarchy using display-5 or h2 for primary headings, text-muted for subtitles, and prominent btn-primary for CTAs."
        ),
        CritiqueItem(
            category="Spacing",
            severity="Moderate",
            roast=(
                "Elements are suffocating each other. Give your inputs some breathing room before they file a claustrophobia complaint."
                if is_brutal else
                "Padding and margins are inconsistent, causing form inputs and borders to feel cramped."
            ),
            fix="Apply Bootstrap spacing utilities consistently, such as mb-3, py-4, and p-4 within cards."
        ),
        CritiqueItem(
            category="Responsiveness",
            severity="Moderate",
            roast=(
                "A fixed 800px width container with horizontal scrollbars on mobile? In 2026? Even flip phones deserve better."
                if is_brutal else
                "Fixed pixel widths cause horizontal scrolling on smaller viewports."
            ),
            fix="Use container or container-fluid combined with row and col-12 col-md-8 col-lg-6 responsive grid classes."
        )
    ]

    redesigned_html = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Redesigned UI Experience</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <style>
    body {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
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
      <div class="col-12 col-md-8 col-lg-6">
        <div class="card card-redesign p-4 p-md-5">
          <div class="text-center mb-4">
            <div class="d-inline-flex p-3 rounded-circle bg-primary bg-opacity-10 text-primary mb-3">
              <i class="bi bi-shield-check fs-2 text-info"></i>
            </div>
            <h2 class="fw-bold mb-1">Welcome Back</h2>
            <p class="text-secondary small">Access your modernized dashboard securely</p>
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
                <a href="#" class="small text-info text-decoration-none">Forgot password?</a>
              </div>
              <div class="input-group">
                <span class="input-group-text bg-dark border-secondary text-secondary"><i class="bi bi-lock"></i></span>
                <input type="password" class="form-control" placeholder="••••••••" required>
              </div>
            </div>
            <div class="d-grid gap-2">
              <button type="button" class="btn btn-gradient">
                Sign In to Studio <i class="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </form>
          <div class="mt-4 pt-3 border-top border-secondary border-opacity-25 text-center">
            <span class="text-secondary small">Don't have an account? <a href="#" class="text-info text-decoration-none fw-semibold">Get Started</a></span>
          </div>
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
        time.sleep(1.0)
        return get_mock_audit(tone)

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)

        tone_instruction = (
            "Roast the UI harshly and with witty sarcasm like a brutally honest Principal Design Architect tearing down amateur work, but still give concrete, professional fixes."
            if tone.lower() == "brutal" else
            "Critique the UI constructively, professionally, and educationally like a senior design mentor highlighting high-impact improvements."
        )

        system_instruction = f"""
You are a Principal UI/UX Architect and Web Technologies Expert.
Evaluate the provided user interface (which may be provided as raw HTML/CSS code or as a visual UI screenshot).

Perform a thorough design audit:
1. Provide an overall score (0 to 100).
2. Provide individual scores (0 to 100) for Contrast, Visual Hierarchy, Spacing, and Responsiveness.
3. List 3 to 5 critical and high-impact design critiques. Each critique must specify:
   - category: One of 'Contrast', 'Hierarchy', 'Spacing', or 'Responsiveness'
   - severity: 'Critical', 'Moderate', or 'Polish'
   - roast: {tone_instruction}
   - fix: Practical, concrete Bootstrap 5 classes or CSS rules to fix it.
4. Produce a redesigned_html: A complete, fully standalone, beautiful, responsive HTML5 document styled with Bootstrap 5 CDN (and optional Bootstrap Icons CDN). It should completely solve the design flaws and look like a premium modern web application.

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
        return get_mock_audit(tone)
