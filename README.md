# UI-analyzing-model 🎨⚡

> **AI UI/UX Analysis, Roast & Live Redesign Studio**  
> An intelligent full-stack AI auditor that diagnoses visual, structural, and accessibility flaws in user interfaces, scores WCAG compliance, provides line-by-line syntax roasts, and renders real-time interactive Before/After redesigns with an edge-to-edge 60fps comparison slider.

![AI UI/UX Review & Live Redesign Studio — Landing Screen](docs/screenshots/ui-review-studio.png)

---

## 📸 Live Application Screenshots

### 1. Workspace & AI Diagnostic Audit (`index.html`)
Paste HTML/CSS or upload a UI screenshot, pick one of 16 color themes, and get an instant 0–100 health score, clickable Bento metric filters, and exact line-by-line fixes:

![Workspace Dashboard & Diagnostic Audit](docs/screenshots/workspace-dashboard.png)

### 2. Live Before & After Redesign Studio (`60fps Split Slider`)
Drag the interactive center divider left and right to compare the original broken UI against the modernized, WCAG-compliant Bootstrap 5 redesign in real time:

![Before & After Live Redesign Studio](docs/screenshots/before-after-studio.png)

---

## ⚙️ How It Works

```mermaid
flowchart LR
  IN["1. Input HTML/CSS or Screenshot + Theme"] --> STATIC["2. Deterministic Static Analyzer (WCAG 2.1 Contrast & HTML Rules)"]
  STATIC --> AI["3. Google Gemini Structured Audit & Redesign (Pydantic v2 Schema)"]
  AI --> SCORE["4. Health Score (0–100), Bento Filters & Line-by-Line Flaws"]
  AI --> STUDIO["5. Live Before/After Split-Slider Studio + Show/Download Code"]
  STUDIO --> REFINE["6. Iterative Refinement (/api/refine)"]
```

1. **Input & Theme Selection:** Paste raw HTML/CSS (or pick a 1-click demo preset like *2008 Cluttered Form*) or upload a UI screenshot, and choose one of 16 redesign palettes.
2. **Deterministic Static Pre-Audit (`backend/static_analyzer.py`):** Before calling the LLM, the backend runs exact HTML/CSS checks (deprecated `<marquee>`/`<font>` tags, missing `<meta name="viewport">`, missing form labels, fixed widths) and deterministic WCAG 2.1 contrast math to ground the audit in real line numbers.
3. **Structured Gemini AI Analysis & Redesign (`backend/ai_service.py`):** FastAPI sends the code + static findings to Google Gemini with a strict Pydantic v2 JSON schema (`backend/schemas.py`), guaranteeing structured scores, exact offending snippets, actionable fixes, and a complete self-contained Bootstrap 5 redesign.
4. **Interactive Inspection & Refinement (`frontend/js/app.js`, `slider.js`):** The frontend renders the 0–100 radial health gauge, clickable metric filter tiles, and mounts both the **Original UI** and **AI Redesign** inside sandboxed iframes behind a 60fps LERP split-slider (switching to Before/After toggle buttons on Tablet/Mobile).

---

## 🧪 Demo: Before vs. After Code

Using the built-in **2008 Cluttered Form** preset (`frontend/js/presets.js`):

### ❌ Before (Original HTML/CSS — Score: 38/100)
*Fails WCAG AA contrast (`#ff00ea` hot-pink background, lime button with red text), uses deprecated `<marquee>` and `<font>` tags, lacks a responsive viewport meta tag, and has cramped fixed widths.*

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { background-color: #ff00ea; font-family: 'Comic Sans MS', cursive; padding: 20px; }
    .box { background: yellow; border: 5px dashed red; padding: 10px; width: 380px; }
    h1 { color: blue; font-size: 18px; text-decoration: underline; }
    .btn { background: lime; color: red; font-size: 10px; border: 3px outset orange; }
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
    <button class="btn">CLICK HERE TO SUBMIT</button>
  </div>
</body>
</html>
```

### ✅ After (AI Redesign — Midnight Slate Theme)
*Replaces deprecated markup with semantic HTML5 + Bootstrap 5 responsive grid, accessible high-contrast dark glassmorphism (`>= 4.5:1`), clear visual hierarchy, proper input types, and focus rings.*

```html
<!DOCTYPE html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modernized Registration</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); min-height: 100vh; color: #f8fafc; }
    .card-redesign { background: rgba(30, 41, 59, 0.85); border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 1rem; }
    .btn-gradient { background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); color: #ffffff; border: none; font-weight: 600; }
  </style>
</head>
<body class="d-flex align-items-center justify-content-center p-4">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card card-redesign p-4 p-md-5 shadow-lg">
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
              <button type="submit" class="btn btn-gradient py-2">Register Securely</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
```

---

## 🌟 Key Highlights

- **🎯 Automated UI/UX Diagnostic & Scoring (0–100):** Comprehensive health score powered by Google Gemini, evaluating Contrast, Visual Hierarchy, Spacing & Layout, and Mobile Responsiveness.
- **🔍 Clickable Metric Filter Tiles:** Step 2 Bento metric cards (Contrast, Hierarchy, Spacing, Responsive) double as interactive filters to instantly isolate specific design issues.
- **↔️ Desktop Split Slider & Tablet/Mobile Before-After Toggle:** Ultra-smooth 60fps LERP divider on Desktop, automatically switching to clean **Before (Original)** / **After (AI Redesign)** toggle buttons on Tablet (`768px`) and Mobile (`390px`) previews.
- **🎨 16 Instant Color Themes with Live Accent Sync:** Hot-swap between 16 palettes (Midnight Slate, Cyberpunk, Emerald, Sunset Crimson, Golden Luxury, Nordic Frost, Light Minimal, Pastel Lilac, etc.) with active chips and UI accents adapting to each theme's signature color.
- **📱 Responsive Redesigns & Iterative Refinement:** Generated layouts adapt across Desktop, Tablet, and Mobile viewports, and support follow-up refinements via `/api/refine`.
- **🧪 Hybrid Static + AI Auditing:** Deterministic HTML/CSS checks (deprecated tags, missing viewport/labels/alt, fixed widths, floats, and WCAG 2.1 contrast math) ground Gemini's scores and exact line numbers.
- **🌓 Adaptive Dark & Light Modes:** Fully tuned glassmorphism design system with high-contrast light mode styling and persistent local state.
- **📋 Show Code, Syntax Highlighting & 1-Click Copy / Download:** Inspect the semantic Bootstrap 5 markup generated by Gemini with syntax highlighting, dedicated copy buttons, and `.html` file export.
- **💾 Local Audit History:** Client-side storage of past audits accessible via a slide-out Offcanvas drawer.

---

## 🛠️ Architecture & Tech Stack

```text
UI-analyzing-model/
├── frontend/
│   ├── index.html              # Responsive Bootstrap 5 glassmorphism workspace
│   ├── css/
│   │   └── style.css           # Custom glassmorphism, slider & dark/light theme CSS
│   ├── js/
│   │   ├── presets.js          # Shared demo presets for Dashboard & Studio
│   │   ├── app.js              # State orchestration, Gemini API client & history management
│   │   ├── studio.js           # Fullscreen Before/After studio controller
│   │   └── slider.js           # 60fps edge-to-edge divider drag physics
│   └── studio.html             # Fullscreen comparison studio page
├── backend/
│   ├── main.py                 # FastAPI application, CORS REST endpoints & static serving
│   ├── schemas.py              # Pydantic v2 data models with strict JSON schema validation
│   ├── ai_service.py           # Google GenAI SDK integration & 16 theme palettes
│   ├── static_analyzer.py      # Deterministic HTML/CSS & WCAG 2.1 contrast analyzer
│   ├── tests/                  # Pytest API & static analyzer test suite
│   ├── requirements.txt        # Python backend dependencies
│   └── requirements-dev.txt    # Test dependencies (pytest, httpx)
├── Dockerfile                  # Single-container production image
├── docker-compose.yml          # One-command container launch
├── index.html                  # Root static redirect to /frontend/index.html
├── phase_by_phase_build_guide.md # Comprehensive step-by-step implementation guide
├── .env.example                # Environment configuration template
├── .gitignore                  # Git ignore rules
└── README.md                   # Project documentation
```

### **Frontend:**
- **HTML5 & CSS3:** Semantic layout, glassmorphism backdrop filters, and custom CSS custom properties.
- **Bootstrap 5 & Bootstrap Icons:** Grid system, responsive components, Offcanvas history drawer, and modals.
- **JavaScript (ES6+) & jQuery:** Asynchronous API orchestration, LERP slider math, SVG radial gauge rendering, and `localStorage` persistence.

### **Backend:**
- **FastAPI:** Asynchronous, high-throughput REST API with automated OpenAPI docs at `/docs`.
- **Google GenAI SDK:** Live integration with Google's latest Gemini multimodal models (`gemini-3.5-flash-lite`) with recursive schema sanitization for guaranteed JSON responses.
- **Pydantic v2:** Rigid output structure ensuring accurate line numbers, offending code snippets, and categories.
- **Mock AI Mode:** Optional offline mode (`MOCK_AI=true`) for zero-quota testing and demonstrations.

---

## ⚡ Quick Start Guide

### 1. Clone the Repository
```bash
git clone https://github.com/abbdullah-alt/UI-analyzing-model.git
cd UI-analyzing-model
```

### 2. Backend Setup
```bash
# Navigate to the backend folder
cd backend

# Create and activate a Python virtual environment
python -m venv venv

# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Create a `.env` file in the `backend/` directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
MOCK_AI=false
```
> **Note:** If you do not have an API key yet, set `MOCK_AI=true` to test the full frontend experience with built-in realistic mock data!

### 4. Run the App (Single-Command Launch)
```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
FastAPI now serves both the REST API and the static frontend:
- App UI: **`http://127.0.0.1:8000`** (or **`http://127.0.0.1:8000/frontend/index.html`**)
- Interactive Swagger docs: **`http://127.0.0.1:8000/docs`**
- Health check: **`http://127.0.0.1:8000/api/health`**

### 5. Optional: Run with Docker
```bash
docker compose up --build
```

---

## 🧭 Branch Strategy

This repository follows a clean branch workflow:
- **`main`**: Production-ready, verified releases.
- **`dev`**: Active staging integration branch.
- **`frontend`**: Dedicated UI/UX layout, slider physics, and CSS styling.
- **`backend`**: FastAPI endpoints, Gemini prompt tuning, and Pydantic schemas.

---
