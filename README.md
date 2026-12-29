# ROAST//LAB — AI UI/UX Review & Live Redesign Studio (v2.0)

[![Stack](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript%20%2B%20Vite-61dafb?style=flat-square)](frontend/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Gemini-009688?style=flat-square)](backend/)
[![Shaders](https://img.shields.io/badge/Shaders-Paper%20Shaders%20WebGL-f472b6?style=flat-square)](frontend/src/components/PaperShaderBackdrop.tsx)

A spatial AI UI/UX critique and live redesign studio that transforms raw HTML/CSS or UI screenshots into WCAG-compliant, modern responsive interfaces—with a 14,000-particle swirl logo intro, scroll-choreographed 5-layer 3D X-Ray, glowing UX analytics, and a 3-pane Spatial IDE Workbench.

---

## Live Preview

### Opening Hero (Tokyo Cyber + 3D OrbUI SmokeRing)
![ROAST//LAB Hero](docs/screenshots/hero-orb.png)

### 3-Pane Spatial IDE Workbench
![ROAST//LAB Spatial IDE](docs/screenshots/studio-ide.png)

---

## Key Features

- **14,000-Particle Swirl Logo Intro:** Trail-free HiDPI stardust particles converge directly onto the `OrbUI` SmokeRing sphere before revealing the header, headline, and CTA controls (replays on every load/refresh).
- **760vh Scroll-Choreographed Landing (`Play Reel`):**
  - `00` — 3D orbital `OrbUI` centerpiece that glides off-screen left as the browser scan screen slides in from `100vw` right.
  - `01 Scan` — Continuous laser scan beam converting a broken 2008 UI into a modern WCAG AAA interface with live counters.
  - `02 5-Layer X-Ray` — Isometric `preserve-3d` explosion across Tokens, 12-Col Grid, Live UI Surface, Typography Scale, and WCAG HUD.
  - `03 UX Analytics` — High-contrast UX Health Radar, Before/After Lift Area chart, and live auto-patch CSS diffs.
  - `04 Redesign` — Snapped-together modern preview with animated showcase cursor.
  - `05 How It Works` — Dual upgrade pipelines explaining both HTML/CSS code auditing and Screenshot vision reconstruction.
- **4 Tokyo Cyber-Style Studio Surface Themes:** **Tokyo Cyber** *(default)*, **Neo Kyoto**, **Hyper Mint**, and **Solar Drift**.
- **Pro vs. Roast Audit Modes (Inline Beside Detected Flaws & Fixes):**
  - **Pro:** Strictly professional, zero-joke Principal UX & WCAG engineering critiques.
  - **Roast:** Direct, meme-powered critiques (2018–present internet memes) with accurate technical fixes.
- **Clean Before / After Display:** Starts empty until **Analyze & Redesign** is clicked, with Desktop/Tablet/Mobile viewports, Fullscreen mode, 16 redesign color palettes, live prompt refinement, HTML5 code modal, download, and audit history drawer.

---

## Quick Start

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (React 19 + Vite)
```bash
cd frontend
npm install
npm run build   # Builds frontend/dist served by FastAPI on http://127.0.0.1:8000
```

For development with hot reload:
```bash
npm run dev     # Runs on http://localhost:5173 with /api proxy to port 8000
```

---

## Environment Variables (`.env`)

```env
GEMINI_API_KEY=your_api_key_here
MOCK_AI=false
ALLOWED_ORIGINS=http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:8000,http://localhost:8000
```
