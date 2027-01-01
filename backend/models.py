"""
ROAST//LAB — Relational ORM Models
Tables: users, audits, premium_usage_logs
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="normal")  # "normal" | "premium"
    premium_uses_total = Column(Integer, nullable=False, default=0)
    premium_uses_left = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    audits = relationship("Audit", back_populates="user", cascade="all, delete-orphan")
    usage_logs = relationship("PremiumUsageLog", back_populates="user", cascade="all, delete-orphan")


class Audit(Base):
    __tablename__ = "audits"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(180), nullable=False, default="UI Audit")
    input_html = Column(Text, nullable=False, default="")
    redesigned_html = Column(Text, nullable=False, default="")
    tone = Column(String(20), nullable=False, default="constructive")
    theme = Column(String(60), nullable=False, default="midnight_slate")
    improvement_level = Column(String(20), nullable=False, default="polish")
    overall_score = Column(Integer, nullable=False, default=0)
    scores_json = Column(Text, nullable=False, default="{}")
    critiques_json = Column(Text, nullable=False, default="[]")
    notes = Column(Text, nullable=False, default="")
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    user = relationship("User", back_populates="audits")
    usage_log = relationship("PremiumUsageLog", back_populates="audit", uselist=False, cascade="all, delete-orphan")


class PremiumUsageLog(Base):
    __tablename__ = "premium_usage_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    audit_id = Column(Integer, ForeignKey("audits.id", ondelete="CASCADE"), nullable=True)
    remaining_after = Column(Integer, nullable=False)
    used_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    user = relationship("User", back_populates="usage_logs")
    audit = relationship("Audit", back_populates="usage_log")
