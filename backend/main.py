import os
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, Form, File, UploadFile, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from schemas import UIAuditResponse, RestyleResponse
from ai_service import analyze_ui, restyle_html, refine_html

MAX_IMAGE_BYTES = 8 * 1024 * 1024
MAX_HTML_CHARS = 200_000
MAX_INSTRUCTION_CHARS = 2_000
ALLOWED_TONES = {"constructive", "brutal"}

_BACKEND_DIR = Path(__file__).resolve().parent
_FRONTEND_DIST_DIR = _BACKEND_DIR.parent / "frontend" / "dist"

app = FastAPI(
    title="AI UI/UX Review Studio Pro API",
    description="Backend API for automated UX audits, design roasting, and live redesigns",
    version="2.0.0",
)

_default_origins = "http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:8000,http://localhost:8000"
_raw_origins = os.getenv("ALLOWED_ORIGINS", _default_origins)
_allowed_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=("*" not in _allowed_origins),
    allow_methods=["*"],
    allow_headers=["*"],
)

if (_FRONTEND_DIST_DIR / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=str(_FRONTEND_DIST_DIR / "assets")), name="assets")


def _health_payload() -> dict:
    return {
        "status": "online",
        "service": "AI UI/UX Review Studio Pro",
        "version": "2.0.0",
        "endpoints": ["/api/analyze-ui", "/api/restyle", "/api/refine", "/api/health", "/docs"],
    }


@app.get("/")
def read_root(request: Request):
    index_file = _FRONTEND_DIST_DIR / "index.html"
    accept = request.headers.get("accept", "")
    if "text/html" in accept and index_file.is_file():
        return FileResponse(str(index_file))
    return _health_payload()


@app.get("/api/health")
def health_check():
    return _health_payload()


@app.post("/api/analyze-ui", response_model=UIAuditResponse)
async def analyze_ui_endpoint(
    tone: str = Form("constructive"),
    theme: str = Form("midnight_slate"),
    html_code: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
):
    normalized_tone = (tone or "constructive").strip().lower()
    if normalized_tone not in ALLOWED_TONES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid tone '{tone}'. Allowed values: constructive, brutal.",
        )

    clean_html = html_code.strip() if html_code else None
    if clean_html and len(clean_html) > MAX_HTML_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"HTML input exceeds maximum allowed size ({MAX_HTML_CHARS} characters).",
        )

    if not clean_html and not image:
        raise HTTPException(
            status_code=400,
            detail="Provide either raw HTML/CSS code or upload a UI screenshot to analyze.",
        )

    image_bytes = None
    mime_type = None

    if image:
        if not image.content_type or not image.content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail="Uploaded file must be a valid image (PNG, JPEG, WebP, etc.).",
            )
        image_bytes = await image.read(MAX_IMAGE_BYTES + 1)
        if len(image_bytes) > MAX_IMAGE_BYTES:
            raise HTTPException(
                status_code=413,
                detail=f"Image exceeds maximum allowed size ({MAX_IMAGE_BYTES // (1024 * 1024)} MB).",
            )
        mime_type = image.content_type

    return await run_in_threadpool(
        analyze_ui,
        html_code=clean_html,
        image_bytes=image_bytes,
        mime_type=mime_type,
        tone=normalized_tone,
        theme=theme,
    )


@app.post("/api/restyle", response_model=RestyleResponse)
async def restyle_endpoint(
    theme: str = Form("midnight_slate"),
    html_code: str = Form(...),
):
    clean_html = html_code.strip()
    if not clean_html:
        raise HTTPException(status_code=400, detail="No redesigned HTML provided to restyle.")
    if len(clean_html) > MAX_HTML_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"HTML input exceeds maximum allowed size ({MAX_HTML_CHARS} characters).",
        )
    return await run_in_threadpool(restyle_html, current_html=clean_html, theme=theme)


@app.post("/api/refine", response_model=RestyleResponse)
async def refine_endpoint(
    html_code: str = Form(...),
    instruction: str = Form(...),
    theme: str = Form("midnight_slate"),
):
    clean_html = html_code.strip()
    clean_instruction = instruction.strip()
    if not clean_html:
        raise HTTPException(status_code=400, detail="No redesigned HTML provided to refine.")
    if not clean_instruction:
        raise HTTPException(status_code=400, detail="Provide a refinement instruction.")
    if len(clean_html) > MAX_HTML_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"HTML input exceeds maximum allowed size ({MAX_HTML_CHARS} characters).",
        )
    if len(clean_instruction) > MAX_INSTRUCTION_CHARS:
        raise HTTPException(
            status_code=413,
            detail=f"Instruction exceeds maximum allowed length ({MAX_INSTRUCTION_CHARS} characters).",
        )
    return await run_in_threadpool(
        refine_html,
        current_html=clean_html,
        instruction=clean_instruction,
        theme=theme,
    )
