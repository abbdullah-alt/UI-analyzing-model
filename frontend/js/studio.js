/**
 * studio.js - Dedicated Before/After Studio controller
 * Syncs with audit state, provides 1-click preset switching and clean code export
 */

const PRESETS = {
  cluttered_form: {
    before: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { background-color: #ff00ea; font-family: 'Comic Sans MS', cursive; padding: 20px; }
    .box { background: yellow; border: 5px dashed red; padding: 10px; width: 380px; }
    h1 { color: blue; font-size: 18px; text-decoration: underline; }
    label { font-size: 11px; color: green; font-weight: bold; }
    input { width: 90px; margin: 2px; border: 2px solid brown; background: lightpink; }
    .btn { background: lime; color: red; font-size: 10px; border: 3px outset orange; cursor: pointer; }
    marquee { font-size: 14px; color: black; font-weight: bold; }
  </style>
</head>
<body>
  <div class="box">
    <marquee>*** SIGN UP NOW FOR FREE PRIZES 2008 ***</marquee>
    <h1>User Registration</h1>
    <font color="red">All fields required!</font><br><br>
    <label>First Name:</label> <input type="text"><br>
    <label>Last Name:</label> <input type="text"><br>
    <label>Email Addr:</label> <input type="text"><br>
    <label>Passwrd:</label> <input type="password"><br><br>
    <input type="checkbox"> <label>Send spam emails</label><br><br>
    <button class="btn">CLICK HERE TO SUBMIT</button>
  </div>
</body>
</html>`,
    after: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modernized Registration</title>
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
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card card-redesign p-4 p-md-5">
          <div class="text-center mb-4">
            <h2 class="fw-bold mb-1">Create Account</h2>
            <p class="text-secondary small">Join our developer network today</p>
          </div>
          <form>
            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small text-light">First Name</label>
                <input type="text" class="form-control" placeholder="Jane" required>
              </div>
              <div class="col-6">
                <label class="form-label small text-light">Last Name</label>
                <input type="text" class="form-control" placeholder="Doe" required>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label small text-light">Email Address</label>
              <input type="email" class="form-control" placeholder="jane@example.com" required>
            </div>
            <div class="mb-4">
              <label class="form-label small text-light">Password</label>
              <input type="password" class="form-control" placeholder="••••••••" required>
            </div>
            <div class="d-grid">
              <button type="button" class="btn btn-gradient">Register Securely</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`
  },

  low_contrast: {
    before: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { background-color: #ffffff; color: #d0d0d0; font-family: Arial, sans-serif; padding: 40px; }
    .hero { text-align: center; max-width: 600px; margin: auto; }
    h1 { color: #e0e0e0; font-size: 32px; font-weight: 200; }
    p { color: #cccccc; font-size: 14px; line-height: 1.6; }
    .btn { background-color: #f5f5f5; color: #d5d5d5; border: 1px solid #e8e8e8; padding: 10px 20px; border-radius: 4px; }
    .footer { font-size: 10px; color: #f0f0f0; margin-top: 50px; }
  </style>
</head>
<body>
  <div class="hero">
    <h1>Subtle Modern Cloud Services</h1>
    <p>We provide ultra minimalist cloud infrastructure for forward-thinking enterprises. Readability is secondary to our aesthetic vision.</p>
    <button class="btn">Learn More</button>
    <div class="footer">&copy; 2026 Minimal Corp. All rights reserved.</div>
  </div>
</body>
</html>`,
    after: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>High Contrast SaaS Landing</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <style>
    body { background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .hero-badge { background: rgba(99, 102, 241, 0.2); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.4); padding: 0.35rem 0.85rem; border-radius: 50px; font-size: 0.85rem; font-weight: 600; }
    .btn-glow { background: #6366f1; color: white; font-weight: 600; padding: 0.75rem 2rem; border-radius: 50px; border: none; box-shadow: 0 0 25px rgba(99, 102, 241, 0.5); }
  </style>
</head>
<body>
  <div class="container text-center py-5">
    <div class="d-inline-block mb-3">
      <span class="hero-badge"><i class="bi bi-shield-check me-1"></i> WCAG AAA Accessible</span>
    </div>
    <h1 class="display-4 fw-bold text-white mb-3">High-Performance Cloud Infrastructure</h1>
    <p class="lead text-light mb-4 mx-auto" style="max-width: 650px;">Crisp typography, bold visual hierarchy, and 7:1 contrast ratios engineered for effortless readability on every screen.</p>
    <div class="d-flex justify-content-center gap-3">
      <button class="btn btn-glow">Deploy Clusters</button>
      <button class="btn btn-outline-light rounded-pill px-4">Documentation</button>
    </div>
  </div>
</body>
</html>`
  },

  broken_navbar: {
    before: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; font-family: sans-serif; background: #222; color: #fff; }
    .nav { width: 1400px; background: #333; padding: 15px; white-space: nowrap; overflow-x: visible; }
    .nav a { color: #aaa; text-decoration: none; margin-right: 30px; font-size: 16px; }
    .content { padding: 30px; width: 1200px; }
  </style>
</head>
<body>
  <div class="nav">
    <a href="#" style="font-weight:bold; color:#fff;">CompanyLogo</a>
    <a href="#">Products</a>
    <a href="#">Pricing</a>
    <a href="#">Documentation</a>
    <a href="#">Community</a>
    <a href="#">Career Opportunities</a>
    <a href="#">Contact</a>
  </div>
  <div class="content">
    <h2>Fixed Width Desktop Nightmare</h2>
    <p>1400px fixed width layout creates severe horizontal scrollbar issues on mobile screens.</p>
  </div>
</body>
</html>`,
    after: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modern Responsive Navbar</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: #0b0f19; color: #f8fafc; font-family: system-ui, sans-serif; }
    .navbar { background: rgba(17, 24, 39, 0.9); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(255,255,255,0.1); }
  </style>
</head>
<body>
  <nav class="navbar navbar-expand-lg navbar-dark px-lg-5">
    <div class="container-fluid">
      <a class="navbar-brand fw-bold text-white" href="#">FluidSaaS</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navMenu">
        <ul class="navbar-nav ms-auto mb-2 mb-lg-0 gap-lg-3">
          <li class="nav-item"><a class="nav-link active" href="#">Products</a></li>
          <li class="nav-item"><a class="nav-link" href="#">Pricing</a></li>
          <li class="nav-item"><a class="nav-link" href="#">Docs</a></li>
          <li class="nav-item"><a class="nav-link" href="#">Careers</a></li>
        </ul>
        <div class="ms-lg-3">
          <button class="btn btn-primary btn-sm rounded-pill px-3">Get Started</button>
        </div>
      </div>
    </div>
  </nav>
  <div class="container py-5 text-center">
    <h2 class="fw-bold mt-4">Fully Responsive Mobile Grid</h2>
    <p class="text-secondary">Collapses into a fluid mobile burger drawer automatically.</p>
  </div>
</body>
</html>`
  }
};

let activeStudioHtml = "";

$(document).ready(function () {
  // Check if we have a recent audit saved in localStorage
  loadInitialStudioContent();

  // Preset buttons
  $(".preset-chip").on("click", function () {
    const key = $(this).data("preset");
    $(".preset-chip").removeClass("active");
    $(this).addClass("active");
    loadPreset(key);
  });

  // Copy Clean HTML button
  $("#copy-code-btn").on("click", function () {
    if (!activeStudioHtml) return;
    navigator.clipboard.writeText(activeStudioHtml).then(() => {
      const toastEl = document.getElementById("copyToast");
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    });
  });
});

function loadInitialStudioContent() {
  try {
    const rawHistory = localStorage.getItem("ui_roast_history");
    if (rawHistory) {
      const history = JSON.parse(rawHistory);
      if (history.length > 0 && history[0].data && history[0].data.redesigned_html) {
        setStudioLayers(
          history[0].data.critiques ? PRESETS.cluttered_form.before : PRESETS.cluttered_form.before,
          history[0].data.redesigned_html
        );
        return;
      }
    }
  } catch (e) {}

  loadPreset("cluttered_form");
}

function loadPreset(key) {
  const item = PRESETS[key];
  if (!item) return;
  setStudioLayers(item.before, item.after);
}

function setStudioLayers(beforeHtml, afterHtml) {
  const beforeIframe = document.getElementById("before-iframe");
  const afterIframe = document.getElementById("after-iframe");

  if (beforeIframe) beforeIframe.srcdoc = beforeHtml;
  if (afterIframe) afterIframe.srcdoc = afterHtml;

  activeStudioHtml = afterHtml;
  $("#clean-code-display").text(afterHtml);
}
