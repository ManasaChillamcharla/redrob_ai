from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as ranking_router
from app.api.upload import router as upload_router
from app.utils.logger import get_logger

logger = get_logger("hiresense")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("HireSense AI backend starting up...")
    yield


app = FastAPI(
    title="HireSense AI",
    description="AI Recruitment Copilot — Intelligent Candidate Discovery & Ranking",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(ranking_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "HireSense AI"}



