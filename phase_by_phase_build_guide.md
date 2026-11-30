# Phase-by-Phase Master Build Guide: AI UI/UX "Roast & Live Redesign" Studio

This guide breaks down the entire development process of the **AI UI/UX "Roast & Live Redesign" Studio** into **6 structured phases** and **18 actionable steps**. Follow each step in order to go from an empty folder to a polished, classroom-ready, and recruiter-friendly GitHub project.

---

## Phase 1: Environment Setup & Project Architecture

**Goal:** Set up your local development workspace, folder hierarchy, Python backend environment, and configuration files before writing application logic.

### Step 1.1: Create the Project Directory Structure
Create a main root folder named `ai-ui-roast-studio` and organize it cleanly into `frontend` and `backend` directories so your Web Tech professor and GitHub visitors can inspect both layers easily:

```text
ai-ui-roast-studio/
├── frontend/
│   ├── index.html              # Main Bootstrap 5 dark-mode workspace
│   ├── css/
│   │   └── style.css           # Custom glassmorphism & split-slider CSS
│   ├── js/
│   │   ├── app.js              # API calls, DOM rendering, localStorage history
│   │   └── slider.js           # Draggable Before/After comparison logic
│   └── assets/
│       └── presets/            # Sample bad UI files/screenshots for 1-click demos
├── backend/
│   ├── main.py                 # FastAPI server & API routes
│   ├── schemas.py              # Pydantic JSON validation models
│   ├── ai_service.py           # AI prompt logic & MOCK_AI fallback
│   └── requirements.txt        # Python dependencies
├── .env.example                # Safe environment variable template
├── .gitignore                  # Ignore venv, .env, and __pycache__
└── README.md                   # GitHub documentation & demo GIF
```
* **What to do:** Create all folders and empty placeholder files above in VS Code.

### Step 1.2: Initialize the Python Virtual Environment & Dependencies
Isolate your backend packages so your project runs reliably on any machine.
1. Open your terminal inside `ai-ui-roast-studio/backend`.
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Populate `backend/requirements.txt`:
   ```text
   fastapi
   uvicorn[standard]
   pydantic
   python-multipart
   python-dotenv
   google-genai
   ```
4. Install everything:
   ```bash
   pip install -r requirements.txt
   ```

### Step 1.3: Configure `.env` and `.gitignore`
Never commit real API keys to GitHub.
1. Create `.env.example` in the root folder:
   ```env
   GEMINI_API_KEY=your_api_key_here
   MOCK_AI=true
   ```
2. Duplicate `.env.example` as `.env` in the root folder. Keep `MOCK_AI=true` during initial UI development so you can test the frontend instantly without spending API quota.
3. Create `.gitignore` in the root folder and add:
   ```text
   .env
   backend/venv/
   __pycache__/
   *.pyc
   ```

---

## Phase 2: Frontend UI & Responsive Layout (Web Tech Core)

**Goal:** Build a sleek, responsive dark-mode interface using **HTML5, CSS3, and Bootstrap 5** that fulfills your Web Technologies rubric requirements.

### Step 2.1: Build the Base Layout (`frontend/index.html`)
1. Add the HTML5 boilerplate and include CDN links for **Bootstrap 5 CSS**, **Bootstrap Icons**, **jQuery**, and **Bootstrap 5 JS Bundle**.
2. Build four distinct visual zones using Bootstrap's grid system (`container-fluid`, `row`, `col-lg-*`):
   * **Navbar & Control Header:** Include the project title, a **Roast Tone** radio button group (`Constructive Mentor` vs. `Brutal Senior Designer`), and a **History** button that opens a Bootstrap Offcanvas drawer.
   * **Input & Preset Zone (Left Column):**
     * Add **3 Demo Preset Buttons** (*"Cluttered 2008 Form"*, *"Low-Contrast Landing Page"*, *"Broken Mobile Navbar"*).
     * Add Bootstrap **Nav Tabs** switching between **"Paste HTML/CSS"** (`<textarea>`) and **"Upload Screenshot"** (`<input type="file" accept="image/*">`).
     * Add an **"Analyze & Redesign UI"** primary submit button with a loading spinner placeholder.
   * **UX Scorecard & Critiques Zone (Left/Middle Column):**
     * Display a large circular or badge-style **Overall Score** (`0–100`).
     * Create 4 Bootstrap **Progress Bars** labeled `Contrast`, `Hierarchy`, `Spacing`, and `Responsiveness`.
     * Create an empty `<div id="critiques-container">` where JavaScript/jQuery will inject critique cards.
   * **Live Before/After Studio (Right Column):**
     * Build the comparison container holding the "Before" layer, "After" layer, and draggable vertical handle.
     * Add a **"View & Copy Clean HTML"** button that triggers a Bootstrap Modal displaying the generated code.

### Step 2.2: Style with Dark Glassmorphism (`frontend/css/style.css`)
Make the interface look like a modern SaaS design studio:
1. Set the page background to deep slate (`#0f172a`) with light slate typography (`#f8fafc`).
2. Create a reusable `.glass-card` class using semi-transparent backgrounds (`rgba(30, 41, 59, 0.75)`), `backdrop-filter: blur(12px)`, and subtle borders (`1px solid rgba(255, 255, 255, 0.1)`).
3. Add CSS shimmer/pulse keyframe animations for skeleton loading states while waiting for the backend response.
4. Define the split-screen comparison CSS:
   * `.comparison-wrapper`: `position: relative; width: 100%; height: 520px; overflow: hidden; border-radius: 12px;`
   * `.after-layer` and `.before-layer`: `position: absolute; inset: 0; width: 100%; height: 100%;`
   * Apply `clip-path: inset(0 calc(100% - var(--split, 50%)) 0 0);` to `.before-layer` so dragging the slider reveals the redesigned UI underneath without squishing either layout.

---

## Phase 3: Interactive Split-Screen Comparator (`frontend/js/slider.js`)

**Goal:** Build the centerpiece visual interaction—a smooth, 60fps draggable Before/After divider that works with both mouse and touch screens.

### Step 3.1: Implement Pointer-Tracking Drag Logic
In `frontend/js/slider.js`:
1. Select `.comparison-wrapper` and the vertical `#slider-handle` element.
2. Track dragging state with a boolean `isDragging = false`.
3. Listen for `pointerdown` on `#slider-handle` to set `isDragging = true`.
4. Listen for `pointermove` on `window`:
   * If `!isDragging`, exit immediately.
   * Use `wrapper.getBoundingClientRect()` to calculate the pointer's horizontal offset inside the box:
     $$x = \text{clientX} - \text{rect.left}$$
   * Convert $x$ into a percentage and clamp it between `5%` and `95%` so the handle never disappears off-screen.
   * Update `--split` on `.comparison-wrapper` and set `handle.style.left = percentage + '%'`.
5. Listen for `pointerup` and `pointercancel` on `window` to reset `isDragging = false`.
6. Test this immediately in your browser using two placeholder colored divs before connecting the backend.

---

## Phase 4: FastAPI Backend & Structured AI Pipeline

**Goal:** Build a reliable Python backend that enforces strict JSON outputs and supports an offline `MOCK_AI` toggle.

### Step 4.1: Enforce Strict Output Schemas (`backend/schemas.py`)
LLMs can break frontends if they return unpredictable text. Use **Pydantic v2** to guarantee an exact JSON structure:
1. Define `CritiqueItem` with fields:
   * `category: str` (`"Contrast"`, `"Hierarchy"`, `"Spacing"`, `"Responsiveness"`)
   * `severity: Literal["Critical", "Moderate", "Polish"]`
   * `roast: str` (punchy critique)
   * `fix: str` (concrete CSS/Bootstrap recommendation)
2. Define `UIAuditResponse` with fields:
   * `overall_score: int` (constrained `0` to `100`)
   * `scores: dict[str, int]` (keys: `contrast`, `hierarchy`, `spacing`, `responsiveness`)
   * `critiques: list[CritiqueItem]`
   * `redesigned_html: str` (a complete, self-contained HTML5 document linking the Bootstrap 5 CDN)

### Step 4.2: Build the AI Service & Offline Mock Mode (`backend/ai_service.py`)
1. Load `.env` using `python-dotenv`.
2. Create `get_mock_audit(tone: str) -> UIAuditResponse`:
   * Return a realistic hardcoded `UIAuditResponse` containing 3–4 critiques (adjusting wording based on whether `tone == "brutal"` or `"constructive"`) and a clean, modern Bootstrap 5 landing page/form in `redesigned_html`.
3. Create `analyze_ui(html_code: str | None, image_bytes: bytes | None, mime_type: str | None, tone: str) -> UIAuditResponse`:
   * Check `os.getenv("MOCK_AI", "true").lower() == "true"`. If true, return `get_mock_audit(tone)` after a short `1.0s` simulated delay.
   * Otherwise, initialize the `google-genai` client, craft a system prompt instructing the model to act as a Principal UI/UX Engineer, pass the HTML string or image bytes, and configure `response_schema=UIAuditResponse` with `response_mime_type="application/json"`.

### Step 4.3: Create the FastAPI Endpoint (`backend/main.py`)
1. Instantiate `app = FastAPI(title="AI UI/UX Roast Studio")`.
2. Add `CORSMiddleware` allowing requests from your frontend local server (`http://127.0.0.1:5500`, `http://localhost:5500`, etc.).
3. Create `POST /api/analyze-ui`:
   * Accept `tone: str = Form("constructive")`, `html_code: Optional[str] = Form(None)`, and `image: Optional[UploadFile] = File(None)`.
   * Validate that at least `html_code` (non-empty) or `image` is provided; otherwise raise `HTTPException(status_code=400, detail="Provide HTML code or a UI screenshot.")`.
   * Call `analyze_ui(...)` and return the validated `UIAuditResponse`.
4. Start the server and verify interactive docs at `http://localhost:8000/docs`:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

---

## Phase 5: Frontend-to-Backend Integration & Client State (`frontend/js/app.js`)

**Goal:** Connect your Bootstrap UI to FastAPI via `fetch()`, dynamically update the DOM with jQuery/JS, and persist audit history in `localStorage`.

### Step 5.1: Create 1-Click Demo Presets
In `frontend/js/app.js`, define a `PRESETS` dictionary containing 3 deliberately flawed HTML snippets:
1. **`cluttered_form`:** Unaligned inputs, inline `<font>` tags, clashing neon colors, and tiny buttons.
2. **`low_contrast`:** Light gray text (`#cccccc`) on a white background with zero visual hierarchy.
3. **`broken_navbar`:** Overflowing horizontal links that break on mobile screens.
* **What to do:** When a user clicks any preset button, populate the HTML `<textarea>` automatically and trigger the audit function so your live class demo takes 1 click.

### Step 5.2: Connect `fetch()` and Render Results Dynamically
1. Intercept the submit button click:
   * Toggle loading UI: disable the button, show the spinner, and display skeleton placeholders in `#critiques-container`.
   * Construct a `FormData` object appending `tone` and either `html_code` or the selected `image` file.
   * Send `POST http://localhost:8000/api/analyze-ui`.
2. On receiving the JSON response:
   * **Update Scores:** Animate `#overall-score` and update the `width` and `aria-valuenow` of the 4 Bootstrap progress bars (`Contrast`, `Hierarchy`, `Spacing`, `Responsiveness`), coloring them green (`bg-success`), yellow (`bg-warning`), or red (`bg-danger`) based on thresholds.
   * **Render Critique Cards:** Clear `#critiques-container` and loop through `data.critiques`, appending Bootstrap cards with severity badges (`Critical` = red, `Moderate` = yellow, `Polish` = cyan), the roast text, and the recommended fix.
   * **Update Before/After Preview:**
     * If HTML was submitted: load original HTML into `#before-iframe.srcdoc` and hide `#before-image`.
     * If an image was uploaded: create an object URL (`URL.createObjectURL(file)`) for `#before-image` and hide `#before-iframe`.
     * Load `data.redesigned_html` into `#after-iframe.srcdoc` (with `sandbox="allow-scripts"`).
   * **Populate Code Modal:** Inject `data.redesigned_html` into the modal's `<code>` element (escaped safely via `.text()`) and wire up `navigator.clipboard.writeText()` on the **"Copy Clean HTML"** button with a Bootstrap Toast confirmation.

### Step 5.3: Persist Audit History in `localStorage`
1. Save each completed audit result (timestamp, input preview label, tone, and response JSON) into an array under `localStorage.getItem("ui_roast_history")`, capping at the **5 most recent entries**.
2. Render this list inside the Bootstrap Offcanvas History drawer so clicking any past entry immediately restores its scores, critiques, and Before/After preview without making a new API call.

---

## Phase 6: Testing, Live AI Activation & GitHub Packaging

**Goal:** Stress-test edge cases, switch on live AI responses, and package the repository so it stands out to both your professor and internship recruiters.

### Step 6.1: Switch to Live AI & Run End-to-End Tests
1. Add your real API key to `.env` and set `MOCK_AI=false`.
2. Restart `uvicorn` and test:
   * All 3 HTML presets in both *Constructive* and *Brutal* tones.
   * Real UI screenshots (`.png` and `.jpg`).
   * Error handling (submitting empty inputs, stopping the backend server to verify a friendly error alert appears instead of a silent crash).
   * Responsive layout checks at desktop (`1440px`), tablet (`768px`), and mobile (`375px`) widths.

### Step 6.2: Prepare Your GitHub `README.md` & Classroom Demo
1. Record a **15-second screen capture (GIF or MP4)** showing:
   * Clicking a Demo Preset -> Viewing the UX Scores & Roasts -> Dragging the Before/After slider -> Copying the generated Bootstrap code.
2. Write a comprehensive `README.md` containing:
   * Project title, short pitch, and the demo GIF right at the top.
   * System architecture flow diagram (`Browser -> FastAPI -> Pydantic Schema -> Multimodal LLM`).
   * Setup instructions for both `MOCK_AI=true` and live API modes.
3. Push your clean repository to GitHub (double-check that `.env` and `venv/` are excluded by `.gitignore`).