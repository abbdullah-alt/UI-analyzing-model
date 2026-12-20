import os
import sys
import unittest
from pathlib import Path

os.environ["MOCK_AI"] = "true"
os.environ["GEMINI_API_KEY"] = ""

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
import main  # noqa: E402
from static_analyzer import analyze_html_static, compute_contrast_ratio  # noqa: E402


class TestStaticAnalyzer(unittest.TestCase):
    def test_detects_deprecated_tags_and_missing_viewport(self):
        html = """<!DOCTYPE html>
<html>
<head><title>Bad</title></head>
<body>
  <marquee>Sale!</marquee>
  <img src="banner.png">
  <input type="text">
</body>
</html>"""
        result = analyze_html_static(html)
        categories = {f["category"] for f in result["findings"]}
        self.assertIn("Hierarchy", categories)
        self.assertIn("Responsiveness", categories)
        self.assertTrue(any(f["code_snippet"] == "<marquee>" and f["line_number"] == 5 for f in result["findings"]))

    def test_detects_fixed_width_and_float(self):
        html = """<style>
.nav { width: 1400px; }
.col { float: left; }
</style>"""
        result = analyze_html_static(html)
        categories = {f["category"] for f in result["findings"]}
        self.assertIn("Responsiveness", categories)
        self.assertIn("Spacing", categories)

    def test_wcag_contrast_math(self):
        low_ratio = compute_contrast_ratio((208, 208, 208), (255, 255, 255))
        high_ratio = compute_contrast_ratio((255, 255, 255), (15, 23, 42))
        self.assertLess(low_ratio, 2.0)
        self.assertGreater(high_ratio, 12.0)

        html = "<style>body { background-color: #ffffff; color: #d0d0d0; }</style>"
        result = analyze_html_static(html)
        self.assertTrue(any(f["category"] == "Contrast" and f["severity"] == "Critical" for f in result["findings"]))


class TestAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(main.app)

    def test_health_and_root(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["status"], "online")
        self.assertIn("/api/refine", body["endpoints"])

        json_root = self.client.get("/", headers={"Accept": "application/json"})
        self.assertEqual(json_root.status_code, 200)
        self.assertEqual(json_root.json()["status"], "online")

        html_root = self.client.get("/", headers={"Accept": "text/html"}, follow_redirects=False)
        self.assertIn(html_root.status_code, (302, 307))
        self.assertEqual(html_root.headers["location"], "/frontend/index.html")

    def test_analyze_ui_constructive_and_brutal(self):
        html = "<style>.box{width:1200px;}</style><div><marquee>Hi</marquee></div>"
        for tone in ("constructive", "brutal"):
            res = self.client.post(
                "/api/analyze-ui",
                data={"tone": tone, "theme": "midnight_slate", "html_code": html},
            )
            self.assertEqual(res.status_code, 200)
            payload = res.json()
            self.assertTrue(payload["is_mock"])
            self.assertEqual(payload["model_used"], "mock")
            self.assertIn("redesigned_html", payload)
            self.assertGreater(len(payload["critiques"]), 0)
            for item in payload["critiques"]:
                self.assertIn(item["category"], ("Contrast", "Hierarchy", "Spacing", "Responsiveness"))

    def test_analyze_ui_validation_errors(self):
        empty_res = self.client.post("/api/analyze-ui", data={"tone": "constructive", "theme": "midnight_slate"})
        self.assertEqual(empty_res.status_code, 400)

        bad_tone = self.client.post(
            "/api/analyze-ui",
            data={"tone": "invalid_tone", "theme": "midnight_slate", "html_code": "<div>hi</div>"},
        )
        self.assertEqual(bad_tone.status_code, 400)

        oversized = self.client.post(
            "/api/analyze-ui",
            data={"tone": "constructive", "theme": "midnight_slate", "html_code": "a" * (main.MAX_HTML_CHARS + 1)},
        )
        self.assertEqual(oversized.status_code, 413)

        bad_file = self.client.post(
            "/api/analyze-ui",
            data={"tone": "constructive", "theme": "midnight_slate"},
            files={"image": ("notes.txt", b"hello", "text/plain")},
        )
        self.assertEqual(bad_file.status_code, 400)

    def test_restyle_light_themes_contrast(self):
        navbar_html = "<nav class='navbar'>FluidSaaS</nav>"
        for light_theme in ("clean_light_minimal", "pastel_lilac"):
            res = self.client.post("/api/restyle", data={"theme": light_theme, "html_code": navbar_html})
            self.assertEqual(res.status_code, 200)
            html = res.json()["redesigned_html"]
            self.assertIn("text-dark", html)
            self.assertNotIn("navbar-brand fw-bold text-white", html)

        landing_res = self.client.post(
            "/api/restyle",
            data={"theme": "pastel_lilac", "html_code": "<title>High Contrast SaaS Landing</title>"},
        )
        self.assertEqual(landing_res.status_code, 200)
        self.assertIn("btn-outline-dark", landing_res.json()["redesigned_html"])

    def test_refine_endpoint(self):
        res = self.client.post(
            "/api/refine",
            data={
                "html_code": "<html><body><main>Hello</main></body></html>",
                "instruction": "Add a pricing section",
                "theme": "midnight_slate",
            },
        )
        self.assertEqual(res.status_code, 200)
        payload = res.json()
        self.assertTrue(payload["is_mock"])
        self.assertIn("Add a pricing section", payload["redesigned_html"])

        empty_inst = self.client.post(
            "/api/refine",
            data={"html_code": "<html><body>Hi</body></html>", "instruction": "   ", "theme": "midnight_slate"},
        )
        self.assertEqual(empty_inst.status_code, 400)

    def test_static_analyzer_edge_cases(self):
        from static_analyzer import _parse_color, analyze_html_static

        self.assertEqual(_parse_color("rgb(255, 0, 0)"), (255, 0, 0))
        max_w_res = analyze_html_static("<style>.container { max-width: 1200px; }</style>")
        self.assertEqual(len(max_w_res["findings"]), 0)

        label_after = analyze_html_static('<input id="agree" type="checkbox"><label for="agree">Agree</label>')
        self.assertEqual(len(label_after["findings"]), 0)

    def test_bright_button_theme_uses_dark_text(self):
        res = self.client.post(
            "/api/restyle",
            data={"theme": "matrix_monochrome", "html_code": "<html><body><form>Test</form></body></html>"},
        )
        self.assertEqual(res.status_code, 200)
        self.assertIn("color: #0f172a !important;", res.json()["redesigned_html"])

    def test_enforce_theme_contrast_dark_and_light(self):
        from ai_service import enforce_theme_contrast, get_theme_palette

        sample = '<!DOCTYPE html><html lang="en"><head><title>Test</title></head><body><p class="text-dark">Hello</p></body></html>'

        dark_html = enforce_theme_contrast(sample, get_theme_palette("midnight_slate"))
        self.assertIn('data-bs-theme="dark"', dark_html)
        self.assertIn('id="theme-contrast-guard"', dark_html)
        self.assertIn("--bs-body-color: #f8fafc;", dark_html)

        # Switching to light theme replaces the guard idempotently
        light_html = enforce_theme_contrast(dark_html, get_theme_palette("clean_light_minimal"))
        self.assertIn('data-bs-theme="light"', light_html)
        self.assertNotIn('data-bs-theme="dark"', light_html)
        self.assertEqual(light_html.count('id="theme-contrast-guard"'), 1)
        self.assertIn("--bs-body-color: #0f172a;", light_html)


if __name__ == "__main__":
    unittest.main()
