import { RedesignThemeOption, StudioThemeConfig } from '../types';

export const STUDIO_THEMES: StudioThemeConfig[] = [
  {
    id: 'cyber',
    name: 'Tokyo Cyber',
    shortName: 'Cyber',
    meta: 'Neon glass · Grid · Rounded',
    polarity: 'Dark',
    bgSwatch: '#070914',
    accentSwatch: '#f472b6',
    shaderColors: ['#070914', '#2e1065', '#831843', '#0891b2'],
    orbColors: ['#f472b6', '#22d3ee', '#c084fc'],
  },
  {
    id: 'kyoto',
    name: 'Neo Kyoto',
    shortName: 'Kyoto',
    meta: 'Editorial serif · Sharp 2px · Dots',
    polarity: 'Dark',
    bgSwatch: '#0d0610',
    accentSwatch: '#fb7185',
    shaderColors: ['#0d0610', '#4c0519', '#1e1b4b', '#881337'],
    orbColors: ['#fb7185', '#fde047', '#f472b6'],
  },
  {
    id: 'mint',
    name: 'Brutalist Terminal',
    shortName: 'Brutalist',
    meta: 'Mono · 0px edges · Hard shadows',
    polarity: 'Dark',
    bgSwatch: '#020a07',
    accentSwatch: '#34d399',
    shaderColors: ['#020a07', '#064e3b', '#022c22', '#065f46'],
    orbColors: ['#34d399', '#facc15', '#10b981'],
  },
  {
    id: 'solar',
    name: 'Solar Editorial',
    shortName: 'Solar',
    meta: 'Warm light · Pill curves · Soft',
    polarity: 'Light',
    bgSwatch: '#fdf6ec',
    accentSwatch: '#d97706',
    shaderColors: ['#fdf6ec', '#fde68a', '#fed7aa', '#fecdd3'],
    orbColors: ['#d97706', '#e11d48', '#f59e0b'],
  },
];

export const REDESIGN_THEMES: RedesignThemeOption[] = [
  { id: 'midnight_slate', name: 'Midnight Slate', bg: '#0f172a', dot: '#38bdf8', polarity: 'Dark' },
  { id: 'neon_cyberpunk', name: 'Cyberpunk', bg: '#150d2a', dot: '#f472b6', polarity: 'Dark' },
  { id: 'emerald_terminal', name: 'Emerald', bg: '#041a13', dot: '#34d399', polarity: 'Dark' },
  { id: 'ocean_abyss', name: 'Ocean Abyss', bg: '#021324', dot: '#7dd3fc', polarity: 'Dark' },
  { id: 'royal_amethyst', name: 'Royal Amethyst', bg: '#2e0854', dot: '#c084fc', polarity: 'Dark' },
  { id: 'sunset_crimson', name: 'Sunset Crimson', bg: '#3d0909', dot: '#fb7185', polarity: 'Dark' },
  { id: 'golden_luxury', name: 'Golden Luxury', bg: '#2d2307', dot: '#fde047', polarity: 'Dark' },
  { id: 'rose_gold', name: 'Rose Gold', bg: '#3d1425', dot: '#fda4af', polarity: 'Dark' },
  { id: 'clean_light_minimal', name: 'Light Minimal', bg: '#f8fafc', dot: '#1d4ed8', polarity: 'Light' },
  { id: 'matrix_monochrome', name: 'Monochrome', bg: '#09090b', dot: '#f1f5f9', polarity: 'Dark' },
  { id: 'nordic_frost', name: 'Nordic Frost', bg: '#0b1526', dot: '#22d3ee', polarity: 'Dark' },
  { id: 'solar_flare', name: 'Solar Flare', bg: '#3d1604', dot: '#fb923c', polarity: 'Dark' },
  { id: 'synthwave_violet', name: 'Synthwave', bg: '#2f0f4e', dot: '#e879f9', polarity: 'Dark' },
  { id: 'tokyo_night', name: 'Tokyo Night', bg: '#1a1b2e', dot: '#2dd4bf', polarity: 'Dark' },
  { id: 'bio_lime', name: 'Bio Lime', bg: '#071505', dot: '#a3e635', polarity: 'Dark' },
  { id: 'pastel_lilac', name: 'Pastel Lilac', bg: '#faf5ff', dot: '#7c3aed', polarity: 'Light' },
];

export interface UIPreset {
  id: 'cluttered_form' | 'low_contrast' | 'broken_navbar';
  label: string;
  tag: string;
  before: string;
  after: string;
}

export const UI_PRESETS: UIPreset[] = [
  {
    id: 'cluttered_form',
    label: 'Legacy Campus Portal',
    tag: 'Visual Chaos',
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
    <marquee>*** FALL SEMESTER REGISTRATION — DEADLINE FRIDAY ***</marquee>
    <h1>Student Course Signup</h1>
    <font color="red">Fill every single field carefully!</font><br><br>
    <label>Full Name:</label> <input type="text"><br>
    <label>Roll No:</label> <input type="text"><br>
    <label>Univ Email:</label> <input type="text"><br>
    <label>Portal PIN:</label> <input type="password"><br><br>
    <input type="checkbox"> <label>Agree to email alerts</label><br><br>
    <button class="btn">CLICK HERE TO ENROLL</button>
  </div>
</body>
</html>`,
    after: `<!DOCTYPE html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modernized Registration</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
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
    .btn-gradient {
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      color: #fff;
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
</html>`,
  },
  {
    id: 'low_contrast',
    label: 'Faded Fintech Landing',
    tag: 'WCAG Fail',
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
    <h1>ClearPay Instant Settlements</h1>
    <p>Send cross-border team payouts in seconds with transparent fees and real-time audit logs built for growing startups.</p>
    <button class="btn">Open Account</button>
    <div class="footer">&copy; 2026 ClearPay Financial. All rights reserved.</div>
  </div>
</body>
</html>`,
    after: `<!DOCTYPE html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>High Contrast SaaS Landing</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .hero-badge { background: rgba(99, 102, 241, 0.2); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.4); padding: 0.35rem 0.85rem; border-radius: 50px; font-size: 0.85rem; font-weight: 600; }
    .btn-glow { background: #6366f1; color: white; font-weight: 600; padding: 0.75rem 2rem; border-radius: 50px; border: none; box-shadow: 0 0 25px rgba(99, 102, 241, 0.5); }
  </style>
</head>
<body>
  <div class="container text-center py-5">
    <div class="d-inline-block mb-3">
      <span class="hero-badge">WCAG AAA Accessible</span>
    </div>
    <h1 class="display-4 fw-bold text-white mb-3">High-Performance Cloud Infrastructure</h1>
    <p class="lead text-light mb-4 mx-auto" style="max-width: 650px;">Crisp typography, bold visual hierarchy, and 7:1 contrast ratios engineered for effortless readability on every screen.</p>
    <div class="d-flex justify-content-center gap-3">
      <button class="btn btn-glow">Deploy Clusters</button>
      <button class="btn btn-outline-light rounded-pill px-4">Documentation</button>
    </div>
  </div>
</body>
</html>`,
  },
  {
    id: 'broken_navbar',
    label: 'Overflowing Health App Nav',
    tag: 'Overflow Bug',
    before: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; font-family: sans-serif; background: #222; color: #fff; }
    .nav { width: 1400px; background: #333; padding: 15px; white-space: nowrap; overflow-x: visible; }
    .nav a { color: #aaa; text-decoration: none; margin-right: 30px; font-size: 16px; }
    .content { padding: 30px; width: 1200px; }
    .col { float: left; width: 500px; margin-right: 40px; background: #444; padding: 20px; }
  </style>
</head>
<body>
  <div class="nav">
    <a href="#" style="font-weight:bold; color:#fff;">CarePulse</a>
    <a href="#">Patient Appointments & Telehealth</a>
    <a href="#">Lab Reports & History</a>
    <a href="#">Prescriptions & Refills</a>
    <a href="#">Clinic Directory</a>
    <a href="#">Emergency Support</a>
    <a href="#">Insurance Billing</a>
  </div>
  <div class="content">
    <h2>Clinic Dashboard (Fixed 1400px Layout)</h2>
    <div class="col">
      <h3>Upcoming Visits</h3>
      <p>Hardcoded pixel widths (1400px) force horizontal scrolling on phones and tablets.</p>
    </div>
    <div class="col">
      <h3>Recent Results</h3>
      <p>Float columns collapse on smaller viewports without a responsive CSS grid.</p>
    </div>
  </div>
</body>
</html>`,
    after: `<!DOCTYPE html>
<html lang="en" data-bs-theme="dark">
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
</html>`,
  },
];
