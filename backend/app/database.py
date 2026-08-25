"""
Database connection, session management, and startup schema migration helper.
Supports SQLite for local development (default) and PostgreSQL in production
via the DATABASE_URL environment variable.
"""

import os
import logging
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

logger = logging.getLogger(__name__)

# Workspace root paths (used by the local SQLite fallback)
WORKSPACE_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA_DIR = os.path.join(WORKSPACE_ROOT, "data")
os.makedirs(DATA_DIR, exist_ok=True)

# Production deployments set DATABASE_URL (e.g. Render PostgreSQL).
# When unset or empty, fall back to the existing local SQLite file so
# local development keeps working exactly as before.
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

if SQLALCHEMY_DATABASE_URL:
    # Render/heroku style URLs may omit the driver scheme segment
    if SQLALCHEMY_DATABASE_URL.startswith("postgres://"):
        SQLALCHEMY_DATABASE_URL = SQLALCHEMY_DATABASE_URL.replace(
            "postgres://", "postgresql://", 1
        )
    logger.info("Using external database from DATABASE_URL environment variable.")
else:
    DB_PATH = os.path.join(DATA_DIR, "smart_agriculture.db")
    SQLALCHEMY_DATABASE_URL = f"sqlite:///{DB_PATH}"
    logger.info("DATABASE_URL not set - using local SQLite database.")

IS_SQLITE = SQLALCHEMY_DATABASE_URL.startswith("sqlite")

# SQLite needs check_same_thread=False for FastAPI multithreading;
# PostgreSQL engines must not receive SQLite-specific connect args.
# SQLite needs check_same_thread=False for FastAPI multithreading;
# PostgreSQL engines must not receive SQLite-specific connect args.
if IS_SQLITE:
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL,
        connect_args={"check_same_thread": False},
        pool_pre_ping=True,
    )
else:
    engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    """FastAPI Dependency yielding a SQLAlchemy database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def sync_database_schema():
    """
    Safely inspects and migrates existing SQLite tables to add missing email verification columns
    without destroying existing database data or records.

    Only applies to SQLite. Production PostgreSQL databases are provisioned fresh
    via Base.metadata.create_all(), so no legacy-column migration is needed there.
    """
    if not IS_SQLITE:
        return

    try:
        with engine.begin() as conn:
            # Check existing columns in 'users' table if present
            result = conn.execute(text("PRAGMA table_info(users)"))
            columns = [row[1] for row in result.fetchall()]

            if columns:
                if "verification_token_hash" not in columns:
                    conn.execute(text("ALTER TABLE users ADD COLUMN verification_token_hash VARCHAR(255)"))
                    logger.info("Migrated SQLite table 'users': Added 'verification_token_hash'.")
                if "verification_token_expires_at" not in columns:
                    conn.execute(text("ALTER TABLE users ADD COLUMN verification_token_expires_at DATETIME"))
                    logger.info("Migrated SQLite table 'users': Added 'verification_token_expires_at'.")
                if "verification_sent_at" not in columns:
                    conn.execute(text("ALTER TABLE users ADD COLUMN verification_sent_at DATETIME"))
                    logger.info("Migrated SQLite table 'users': Added 'verification_sent_at'.")
                if "reset_token_hash" not in columns:
                    conn.execute(text("ALTER TABLE users ADD COLUMN reset_token_hash VARCHAR(255)"))
                    logger.info("Migrated SQLite table 'users': Added 'reset_token_hash'.")
                if "reset_token_expires_at" not in columns:
                    conn.execute(text("ALTER TABLE users ADD COLUMN reset_token_expires_at DATETIME"))
                    logger.info("Migrated SQLite table 'users': Added 'reset_token_expires_at'.")
                if "reset_sent_at" not in columns:
                    conn.execute(text("ALTER TABLE users ADD COLUMN reset_sent_at DATETIME"))
                    logger.info("Migrated SQLite table 'users': Added 'reset_sent_at'.")
    except Exception as e:
        logger.error(f"Error executing database schema migration: {e}")
