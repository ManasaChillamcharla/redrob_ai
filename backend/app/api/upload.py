from __future__ import annotations
import json
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import JobDescription
from app.services.data_parser import parse_candidates_from_json
from app.utils.logger import get_logger
from app.api.state import app_state

router = APIRouter(prefix="/upload", tags=["upload"])
logger = get_logger(__name__)


@router.post("/job")
async def upload_job(file: UploadFile = File(None), body: JobDescription = None):
    """Accept JD as JSON file upload or direct JSON body."""
    if file:
        content = await file.read()
        try:
            data = json.loads(content)
            jd = JobDescription(**data)
        except Exception as e:
            raise HTTPException(400, f"Invalid JD file: {e}")
    elif body:
        jd = body
    else:
        raise HTTPException(400, "Provide a JD file or JSON body.")

    app_state.job_description = jd
    logger.info(f"Job description loaded: {jd.title}")
    return {"message": "Job description uploaded.", "title": jd.title}


@router.post("/job/text")
async def upload_job_text(body: JobDescription):
    app_state.job_description = body
    logger.info(f"Job description loaded: {body.title}")
    return {"message": "Job description uploaded.", "title": body.title}


@router.post("/candidates")
async def upload_candidates(file: UploadFile = File(...)):
    """Accept candidate dataset as JSON or JSONL file."""
    content = await file.read()
    try:
        text = content.decode("utf-8")
        if file.filename and file.filename.endswith(".jsonl"):
            data = [json.loads(line) for line in text.splitlines() if line.strip()]
        else:
            data = json.loads(text)
            if isinstance(data, dict):
                data = [data]
    except Exception as e:
        raise HTTPException(400, f"Invalid candidate file: {e}")

    candidates = parse_candidates_from_json(data)
    if not candidates:
        raise HTTPException(400, "No valid candidates found in the uploaded file.")

    app_state.ranking_service.load_candidates(candidates)
    app_state.candidates_loaded = True
    logger.info(f"Loaded {len(candidates)} candidates.")
    return {"message": f"Loaded {len(candidates)} candidates.", "count": len(candidates)}
