import os
from typing import Optional
from fastapi import FastAPI, Form, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schemas import UIAuditResponse, RestyleResponse
from ai_service import analyze_ui, restyle_html

app = FastAPI(
    title="AI UI/UX Roast & Live Redesign Studio API",
    description="Backend API for automated UX audits, design roasting, and instant Bootstrap 5 redesigns",
    version="1.0.0"
)

# Enable CORS for local development frontends
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "AI UI/UX Roast Studio",
        "version": "1.0.0",
        "endpoints": ["/api/analyze-ui", "/docs"]
    }

@app.post("/api/analyze-ui", response_model=UIAuditResponse)
async def analyze_ui_endpoint(
    tone: str = Form("constructive"),
    theme: str = Form("midnight_slate"),
    html_code: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None)
):
    clean_html = html_code.strip() if html_code else None
    
    if not clean_html and not image:
        raise HTTPException(
            status_code=400,
            detail="Provide either raw HTML/CSS code or upload a UI screenshot to analyze."
        )

    image_bytes = None
    mime_type = None

    if image:
        if not image.content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail="Uploaded file must be a valid image (PNG, JPEG, WebP, etc.)."
            )
        image_bytes = await image.read()
        mime_type = image.content_type

    audit_result = analyze_ui(
        html_code=clean_html,
        image_bytes=image_bytes,
        mime_type=mime_type,
        tone=tone,
        theme=theme
    )

    return audit_result


@app.post("/api/restyle", response_model=RestyleResponse)
async def restyle_endpoint(
    theme: str = Form("midnight_slate"),
    html_code: str = Form(...)
):
    clean_html = html_code.strip()
    if not clean_html:
        raise HTTPException(status_code=400, detail="No redesigned HTML provided to restyle.")
    return restyle_html(current_html=clean_html, theme=theme)
