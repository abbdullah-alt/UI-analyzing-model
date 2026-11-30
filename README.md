# AI UI/UX "Roast & Live Redesign" Studio 🎨🔥

> An interactive full-stack AI studio that roasts flawed web layouts and generates clean, production-grade Bootstrap 5 redesigns with a 60fps draggable Before/After slider.

---

## 🚀 Overview

The **AI UI/UX Roast & Live Redesign Studio** is an educational and developer-focused tool designed to identify visual, structural, and accessibility flaws in user interfaces. Users can paste raw HTML/CSS or upload UI screenshots to receive:

1. **A Comprehensive UX Scorecard (0–100):** Graded across Contrast, Visual Hierarchy, Spacing & Padding, and Responsiveness.
2. **Actionable Roasts & Critiques:** Categorized by severity (*Critical*, *Moderate*, *Polish*) with dual tones:
   - 👨‍🏫 **Constructive Mentor:** Professional, guidance-oriented critiques.
   - 😈 **Brutal Senior Designer:** Unfiltered, comedic, and sharp design reality checks.
3. **Live "Before & After" Split-Screen Comparator:** An interactive, draggable split slider comparing original flawed designs side-by-side with AI-redesigned layouts.
4. **Export Clean HTML/CSS:** One-click modal to copy clean, semantic Bootstrap 5 markup.
5. **Local Audit History:** Automatic client-side caching of past audits in an Offcanvas drawer.

---

## 🛠️ Architecture & Tech Stack

```text
ai-ui-roast-studio/
├── frontend/
│   ├── index.html              # Bootstrap 5 dark glassmorphism workspace
│   ├── css/
│   │   └── style.css           # Custom glassmorphism & split-slider CSS
│   ├── js/
│   │   ├── app.js              # State, fetch API calls, DOM & history management
│   │   └── slider.js           # Draggable pointer-event comparison logic
│   └── assets/
│       └── presets/            # Demo presets (Cluttered Form, Low Contrast, etc.)
├── backend/
│   ├── main.py                 # FastAPI application & REST endpoints
│   ├── schemas.py              # Pydantic v2 data models for guaranteed JSON
│   ├── ai_service.py           # Gemini 2.5 Flash / Multimodal logic & offline mock mode
│   └── requirements.txt        # Python backend dependencies
├── .env.example                # Configuration template
├── .gitignore                  # Git ignore rules
└── README.md                   # Project documentation
```

### **Frontend:**
- **HTML5 & CSS3:** Semantic markup with modern dark glassmorphism styling and CSS clip-path masks.
- **Bootstrap 5 & Icons:** Responsive grid, offcanvas history drawer, modal dialogs, and progress bars.
- **JavaScript (ES6+) & jQuery:** Asynchronous API handling, DOM manipulation, pointer drag math, and `localStorage` caching.

### **Backend:**
- **FastAPI:** High-performance asynchronous REST API.
- **Pydantic v2:** Strict JSON schema enforcement ensuring predictable structured output.
- **Google GenAI SDK:** Multimodal analysis of code and visual screenshots using Gemini.
- **Offline Mock Engine:** Full functionality without API key consumption via `MOCK_AI=true`.

---

## ⚡ Quick Start

### 1. Prerequisites
- Python 3.10+
- Modern Web Browser (Chrome, Edge, Firefox, Safari)

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create & activate virtual environment
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Configuration
Copy `.env.example` to `.env` in the root folder:
```env
GEMINI_API_KEY=your_gemini_api_key_here
MOCK_AI=true
```
> **Tip:** Keep `MOCK_AI=true` for instant zero-quota testing and demoing!

### 4. Running the Server
```bash
cd backend
uvicorn main:app --reload --port 8000
```
API Documentation will be live at `http://localhost:8000/docs`.

### 5. Launch the Frontend
Open `frontend/index.html` directly in your browser or run a simple local web server:
```bash
# From the project root
python -m http.server 5500
```
Then visit `http://127.0.0.1:5500/frontend/`.

---

## 📸 Core Features in Action
- **1-Click Presets:** Instantly test with "Cluttered 2008 Form", "Low-Contrast Landing Page", or "Broken Mobile Navbar".
- **Responsive Slider:** Smooth pointer tracking with clamped percentage bounds (5%–95%).
- **Code Export:** Preview and copy clean, semantic HTML with a single click.

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
