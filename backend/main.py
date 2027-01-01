import os
import re
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from ai_service import analyze_ui, get_ai_runtime_info, refine_html, restyle_html
from auth_service import (
    PREMIUM_DEFAULT_QUOTA,
    create_access_token,
    get_current_user,
    get_optional_user,
    verify_password,
)
from database import Base, SessionLocal, engine, get_db
from models import User
from repository import (
    atomic_decrement_premium_credit,
    create_audit,
    create_user,
    delete_audit_record,
    get_audit_owned,
    get_user_by_email,
    list_audits_for_user,
    list_usage_logs_for_user,
    reset_user_premium_quota,
    seed_demo_users,
    serialize_audit,
    serialize_usage_log,
    serialize_user,
    update_audit_record,
    upgrade_user_to_premium,
)
from schemas import (
    AuditUpdateRequest,
    LoginRequest,
    RegisterRequest,
    RestyleResponse,
    UIAuditResponse,
    UpgradeRequest,
)

MAX_IMAGE_BYTES = 8 * 1024 * 1024
MAX_HTML_CHARS = 200_000
MAX_INSTRUCTION_CHARS = 2_000
ALLOWED_TONES = {"constructive", "brutal"}
ALLOWED_LEVELS = {"polish", "balanced", "complete", "premium"}
PREMIUM_ACCESS_KEY = os.getenv("PREMIUM_KEY", "CS2414")
PREMIUM_ACCESS_KEYS = {
    k.strip().lower()
    for k in (os.getenv("PREMIUM_KEYS", f"{PREMIUM_ACCESS_KEY},cs1234")).split(",")
    if k.strip()
}


def _is_valid_premium_key(key: Optional[str]) -> bool:
    return bool(key and key.strip().lower() in PREMIUM_ACCESS_KEYS)
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

_BACKEND_DIR = Path(__file__).resolve().parent
_FRONTEND_DIST_DIR = _BACKEND_DIR.parent / "frontend" / "dist"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_demo_users(db)
    yield


app = FastAPI(
    title="AI UI/UX Review Studio Pro API",
    description="Backend API for automated UX audits, design roasting, live redesigns, auth, RBAC & 50-use premium quota",
    version="2.1.0",
    lifespan=lifespan,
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
    runtime = get_ai_runtime_info()
    return {
        "status": "online",
        "service": "AI UI/UX Review Studio Pro",
        "version": "2.1.0",
        "mock_ai": runtime["mock_ai"],
        "has_api_key": runtime["has_api_key"],
        "configured_models": runtime["configured_models"],
        "premium_models": runtime["premium_models"],
        "fast_models": runtime["fast_models"],
        "endpoints": [
            "/api/auth/register",
            "/api/auth/login",
            "/api/auth/me",
            "/api/auth/upgrade",
            "/api/analyze-ui",
            "/api/audits",
            "/api/premium/usage",
            "/api/restyle",
            "/api/refine",
            "/api/health",
            "/docs",
        ],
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


# =============================================================================
# AUTHENTICATION & ROLE UPGRADE (normal | premium)
# =============================================================================
@app.post("/api/auth/register", status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if not _EMAIL_RE.match(email):
        raise HTTPException(status_code=422, detail="Please enter a valid email address.")
    if get_user_by_email(db, email):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    if payload.account_type == "premium":
        supplied_key = (payload.premium_key or "").strip()
        if not _is_valid_premium_key(supplied_key):
            raise HTTPException(status_code=403, detail="Invalid Premium Key.")

    user = create_user(
        db,
        full_name=payload.full_name,
        email=email,
        password=payload.password,
        role=payload.account_type,
    )
    token = create_access_token(user)
    return {"token": token, "user": serialize_user(user)}


@app.post("/api/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = get_user_by_email(db, email)
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token(user)
    return {"token": token, "user": serialize_user(user)}


@app.get("/api/auth/me")
def get_me(user: User = Depends(get_current_user)):
    return {"user": serialize_user(user)}


@app.post("/api/auth/upgrade")
def upgrade_account(
    payload: UpgradeRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not _is_valid_premium_key(payload.premium_key):
        raise HTTPException(status_code=403, detail="Invalid Premium Key.")
    if user.role == "premium" and user.premium_uses_left > 0:
        return {"user": serialize_user(user), "token": create_access_token(user), "message": "Account is already Premium."}
    updated = upgrade_user_to_premium(db, user, quota=PREMIUM_DEFAULT_QUOTA)
    return {
        "user": serialize_user(updated),
        "token": create_access_token(updated),
        "message": f"Upgraded to Premium with {PREMIUM_DEFAULT_QUOTA} uses.",
    }


@app.get("/api/premium/usage")
def get_premium_usage(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    logs = list_usage_logs_for_user(db, user.id)
    return {
        "role": user.role,
        "premium_uses_total": user.premium_uses_total,
        "premium_uses_left": user.premium_uses_left,
        "logs": [serialize_usage_log(log) for log in logs],
    }


@app.post("/api/premium/reset")
def reset_quota(
    payload: UpgradeRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not _is_valid_premium_key(payload.premium_key):
        raise HTTPException(status_code=403, detail="Invalid Premium Key.")
    updated = reset_user_premium_quota(db, user, quota=PREMIUM_DEFAULT_QUOTA)
    return {
        "user": serialize_user(updated),
        "token": create_access_token(updated),
        "message": f"Premium quota reset to {PREMIUM_DEFAULT_QUOTA} uses.",
    }


# =============================================================================
# ANALYZE & REDESIGN (RBAC: Guest=L1 only, Normal=L1-L3, Premium=L1-L4 w/ 50 uses)
# =============================================================================
@app.post("/api/analyze-ui", response_model=UIAuditResponse)
async def analyze_ui_endpoint(
    tone: str = Form("constructive"),
    theme: str = Form("midnight_slate"),
    improvement_level: str = Form("polish"),
    title: Optional[str] = Form(None),
    html_code: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    normalized_tone = (tone or "constructive").strip().lower()
    if normalized_tone not in ALLOWED_TONES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid tone '{tone}'. Allowed values: constructive, brutal.",
        )

    normalized_level = (improvement_level or "polish").strip().lower()
    if normalized_level not in ALLOWED_LEVELS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid improvement_level '{improvement_level}'. Allowed values: polish, balanced, complete, premium.",
        )

    # RBAC Gate: Guests may ONLY use Level 1 (polish)
    if user is None and normalized_level != "polish":
        raise HTTPException(
            status_code=401,
            detail="Please sign in to use Levels 2, 3, and 4. Guests can use Level 1 only.",
        )

    # RBAC + Quota Gate for Level 4 (premium)
    if normalized_level == "premium":
        if user is None:
            raise HTTPException(status_code=401, detail="Please sign in with a Premium account for Level 4.")
        if user.role != "premium":
            raise HTTPException(
                status_code=403,
                detail="Level 4 requires a Premium account. Upgrade your account to unlock 50 Premium uses.",
            )
        if user.premium_uses_left <= 0:
            raise HTTPException(
                status_code=403,
                detail="Premium quota exhausted (0 / 50 uses remaining).",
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

    result = await run_in_threadpool(
        analyze_ui,
        html_code=clean_html,
        image_bytes=image_bytes,
        mime_type=mime_type,
        tone=normalized_tone,
        theme=theme,
        improvement_level=normalized_level,
    )

    # Save audit to DB for authenticated users + atomically decrement L4 quota
    if user is not None:
        audit_row = create_audit(
            db,
            user_id=user.id,
            title=(title or "UI Audit").strip(),
            input_html=clean_html or "",
            redesigned_html=result.redesigned_html,
            tone=normalized_tone,
            theme=theme,
            improvement_level=normalized_level,
            overall_score=result.overall_score,
            scores=result.scores.model_dump(),
            critiques=[c.model_dump() for c in result.critiques],
        )
        result.audit_id = audit_row.id

        if normalized_level == "premium":
            remaining = atomic_decrement_premium_credit(db, user.id, audit_id=audit_row.id)
            result.premium_uses_left = remaining
            result.premium_uses_total = user.premium_uses_total
        else:
            result.premium_uses_left = user.premium_uses_left
            result.premium_uses_total = user.premium_uses_total

    return result


# =============================================================================
# SAVED AUDITS CRUD (Create happens in /api/analyze-ui; Read/Update/Delete here)
# =============================================================================
@app.get("/api/audits")
def list_saved_audits(
    q: Optional[str] = Query(default=None),
    level: Optional[str] = Query(default=None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = list_audits_for_user(db, user.id, search=q, level=level)
    return {
        "audits": [serialize_audit(r) for r in rows],
        "premium_uses_left": user.premium_uses_left,
        "premium_uses_total": user.premium_uses_total,
    }


@app.put("/api/audits/{audit_id}")
def update_saved_audit(
    audit_id: int,
    payload: AuditUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    audit = get_audit_owned(db, audit_id, user.id)
    updated = update_audit_record(
        db,
        audit,
        title=payload.title,
        notes=payload.notes,
        redesigned_html=payload.redesigned_html,
        theme=payload.theme,
    )
    return {"audit": serialize_audit(updated)}


@app.delete("/api/audits/{audit_id}")
def delete_saved_audit(
    audit_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    audit = get_audit_owned(db, audit_id, user.id)
    delete_audit_record(db, audit)
    return {"deleted": True, "id": audit_id}


# =============================================================================
# RESTYLE & REFINE
# =============================================================================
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
