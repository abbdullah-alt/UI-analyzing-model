"""
ROAST//LAB — Repository Layer (Parameterized SQLAlchemy Data Access)
All database queries are parameterized to prevent SQL Injection.
"""

import json
from typing import Optional
from fastapi import HTTPException
from sqlalchemy import update
from sqlalchemy.orm import Session

from auth_service import PREMIUM_DEFAULT_QUOTA, hash_password
from models import Audit, PremiumUsageLog, User


def serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "premium_uses_total": user.premium_uses_total,
        "premium_uses_left": user.premium_uses_left,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


def serialize_audit(audit: Audit) -> dict:
    return {
        "id": audit.id,
        "user_id": audit.user_id,
        "title": audit.title,
        "input_html": audit.input_html,
        "redesigned_html": audit.redesigned_html,
        "tone": audit.tone,
        "theme": audit.theme,
        "improvement_level": audit.improvement_level,
        "overall_score": audit.overall_score,
        "scores": json.loads(audit.scores_json or "{}"),
        "critiques": json.loads(audit.critiques_json or "[]"),
        "notes": audit.notes or "",
        "created_at": audit.created_at.isoformat() if audit.created_at else None,
        "updated_at": audit.updated_at.isoformat() if audit.updated_at else None,
    }


def serialize_usage_log(log: PremiumUsageLog) -> dict:
    return {
        "id": log.id,
        "user_id": log.user_id,
        "audit_id": log.audit_id,
        "remaining_after": log.remaining_after,
        "used_at": log.used_at.isoformat() if log.used_at else None,
    }


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email.strip().lower()).first()


def create_user(
    db: Session,
    full_name: str,
    email: str,
    password: str,
    role: str = "normal",
) -> User:
    normalized_role = "premium" if role == "premium" else "normal"
    quota = PREMIUM_DEFAULT_QUOTA if normalized_role == "premium" else 0
    user = User(
        full_name=full_name.strip(),
        email=email.strip().lower(),
        password_hash=hash_password(password),
        role=normalized_role,
        premium_uses_total=quota,
        premium_uses_left=quota,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def upgrade_user_to_premium(db: Session, user: User, quota: int = PREMIUM_DEFAULT_QUOTA) -> User:
    """Upgrade a logged-in normal user to premium with a fresh 50-use quota."""
    user.role = "premium"
    user.premium_uses_total = quota
    user.premium_uses_left = quota
    db.commit()
    db.refresh(user)
    return user


def reset_user_premium_quota(db: Session, user: User, quota: int = PREMIUM_DEFAULT_QUOTA) -> User:
    user.role = "premium"
    user.premium_uses_total = quota
    user.premium_uses_left = quota
    db.commit()
    db.refresh(user)
    return user


def atomic_decrement_premium_credit(db: Session, user_id: int, audit_id: Optional[int] = None) -> int:
    """Atomically decrement premium_uses_left by 1 if > 0; logs usage."""
    stmt = (
        update(User)
        .where(User.id == user_id, User.role == "premium", User.premium_uses_left > 0)
        .values(premium_uses_left=User.premium_uses_left - 1)
    )
    res = db.execute(stmt)
    if res.rowcount == 0:
        db.rollback()
        raise HTTPException(
            status_code=403,
            detail="Premium quota exhausted (0 / 50 uses remaining).",
        )
    db.flush()
    refreshed = db.query(User).filter(User.id == user_id).first()
    remaining = int(refreshed.premium_uses_left) if refreshed else 0

    log = PremiumUsageLog(user_id=user_id, audit_id=audit_id, remaining_after=remaining)
    db.add(log)
    db.commit()
    return remaining


def create_audit(
    db: Session,
    user_id: int,
    title: str,
    input_html: str,
    redesigned_html: str,
    tone: str,
    theme: str,
    improvement_level: str,
    overall_score: int,
    scores: dict,
    critiques: list,
    notes: str = "",
) -> Audit:
    audit = Audit(
        user_id=user_id,
        title=title.strip()[:180] or "UI Audit",
        input_html=input_html,
        redesigned_html=redesigned_html,
        tone=tone,
        theme=theme,
        improvement_level=improvement_level,
        overall_score=int(overall_score),
        scores_json=json.dumps(scores),
        critiques_json=json.dumps(critiques),
        notes=notes,
    )
    db.add(audit)
    db.commit()
    db.refresh(audit)
    return audit


def list_audits_for_user(
    db: Session,
    user_id: int,
    search: Optional[str] = None,
    level: Optional[str] = None,
) -> list[Audit]:
    q = db.query(Audit).filter(Audit.user_id == user_id)
    if level:
        q = q.filter(Audit.improvement_level == level.strip().lower())
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        q = q.filter(Audit.title.ilike(pattern))
    return q.order_by(Audit.created_at.desc()).limit(50).all()


def get_audit_owned(db: Session, audit_id: int, user_id: int) -> Audit:
    audit = db.query(Audit).filter(Audit.id == audit_id).first()
    if not audit:
        raise HTTPException(status_code=404, detail="Saved audit not found.")
    if audit.user_id != user_id:
        raise HTTPException(status_code=403, detail="Forbidden: you do not own this audit.")
    return audit


def update_audit_record(
    db: Session,
    audit: Audit,
    title: Optional[str] = None,
    notes: Optional[str] = None,
    redesigned_html: Optional[str] = None,
    theme: Optional[str] = None,
) -> Audit:
    if title is not None:
        clean_title = title.strip()[:180]
        if clean_title:
            audit.title = clean_title
    if notes is not None:
        audit.notes = notes.strip()[:2000]
    if redesigned_html is not None and redesigned_html.strip():
        audit.redesigned_html = redesigned_html
    if theme is not None and theme.strip():
        audit.theme = theme.strip()[:60]
    db.commit()
    db.refresh(audit)
    return audit


def delete_audit_record(db: Session, audit: Audit) -> None:
    db.delete(audit)
    db.commit()


def list_usage_logs_for_user(db: Session, user_id: int) -> list[PremiumUsageLog]:
    return (
        db.query(PremiumUsageLog)
        .filter(PremiumUsageLog.user_id == user_id)
        .order_by(PremiumUsageLog.used_at.desc())
        .limit(50)
        .all()
    )


def seed_demo_users(db: Session) -> None:
    """Seed 2 demo accounts (1 normal, 1 premium with 50 uses) on first run."""
    if not get_user_by_email(db, "user@roastlab.dev"):
        create_user(db, "Normal User", "user@roastlab.dev", "User@123", role="normal")
    if not get_user_by_email(db, "pro@roastlab.dev"):
        create_user(db, "Premium User", "pro@roastlab.dev", "Pro@123", role="premium")
