from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import os

from backend.app.database import Base, engine, sync_database_schema
from backend.app.routes.ai import router as ai_router
from backend.app.routes.weather import router as weather_router
from backend.app.routes.auth import router as auth_router
from backend.app.routes.history import router as history_router
from backend.app.routes.dashboard import router as dashboard_router
from backend.app.routes.farms import router as farms_router

# Safely migrate SQLite schema for existing database files
sync_database_schema()

# Create database tables automatically on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart Agriculture AI Platform API",
    description="Backend API for Smart Agriculture AI Platform providing weather, IoT, ML crop insights, authentication with email verification, and persistent field analysis history.",
    version="1.0.0"
)

# Configure CORS so the React frontend can communicate with the FastAPI backend.
# Local development origins are always allowed; production origins come from
# environment configuration (FRONTEND_URL + optional comma-separated extras).
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
if frontend_url and frontend_url not in origins:
    origins.append(frontend_url)

extra_origins = os.getenv("CORS_EXTRA_ORIGINS", "")
for extra in extra_origins.split(","):
    cleaned = extra.strip().rstrip("/")
    if cleaned and cleaned not in origins:
        origins.append(cleaned)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(ai_router)
app.include_router(weather_router)
app.include_router(auth_router)
app.include_router(history_router)
app.include_router(dashboard_router)
app.include_router(farms_router)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to Smart Agriculture AI Platform API",
        "docs": "/docs",
        "health": "/api/health"
    }

@app.get("/api/health")
def get_health():
    return {
        "status": "ok",
        "service": "Smart Agriculture AI Platform"
    }
