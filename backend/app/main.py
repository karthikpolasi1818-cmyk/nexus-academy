from app.api import notes
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.core.database import Base, engine
from app.models import learning
from app.services.seed import seed_departments
from app.api import catalog, ai
from app.api import generator


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.services.cloud_init import initialize
    initialize()
    yield
    engine.dispose()


app = FastAPI(
    title="NEXUS ACADEMY API",
    description="Universal AI-Powered Learning Platform",
    version="0.2.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)

app.include_router(catalog.router)
app.include_router(ai.router)
app.include_router(generator.router)


@app.get("/")
def root():
    return {
        "platform": "NEXUS ACADEMY",
        "tagline": "Learn Anything. From Zero to Expert.",
        "version": "0.2.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/ready")
def readiness():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "ready",
            "database": "connected"
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )


app.include_router(notes.router)


from app.api import exams
app.include_router(exams.router)

from app.api import global_exams
app.include_router(global_exams.router)

from app.api import advanced_exams
app.include_router(advanced_exams.router)

from app.api import ultimate
app.include_router(ultimate.router)

from app.api import learning_v2
app.include_router(learning_v2.router)

from app.api import studio20
app.include_router(studio20.router)

from app.api import studio30
app.include_router(studio30.router)

from app.api import studio35
app.include_router(studio35.router)

from app.api import studio40
app.include_router(studio40.router)
