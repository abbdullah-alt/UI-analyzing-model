"""
ROAST//LAB — SQLAlchemy Database Configuration (Data Access Layer)
Defaults to zero-setup SQLite (./roastlab.db).
Override via DATABASE_URL env var to switch to MySQL/PostgreSQL seamlessly.
"""

import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

_BACKEND_DIR = Path(__file__).resolve().parent
_DEFAULT_SQLITE = f"sqlite:///{(_BACKEND_DIR / 'roastlab.db').as_posix()}"

DATABASE_URL = os.getenv("DATABASE_URL", _DEFAULT_SQLITE)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency yielding a scoped DB session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
