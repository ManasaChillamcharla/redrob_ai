from __future__ import annotations
import csv
import io
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from app.api.state import app_state
from app.services.analytics_service import compute_analytics
from app.models.schemas import RankingResponse, AnalyticsResponse
from app.utils.logger import get_logger

router = APIRouter(tags=["ranking"])
logger = get_logger(__name__)


@router.post("/rank", response_model=RankingResponse)
async def rank_candidates():
    if not app_state.job_description:
        raise HTTPException(400, "No job description uploaded. POST /upload/job first.")
    if not app_state.candidates_loaded:
        raise HTTPException(400, "No candidates loaded. POST /upload/candidates first.")

    logger.info("Starting ranking pipeline...")
    result = app_state.ranking_service.rank(app_state.job_description)
    app_state.last_ranking = result
    logger.info(f"Ranking complete. Top {len(result.ranked_candidates)} candidates.")
    return result


@router.get("/rankings", response_model=RankingResponse)
async def get_rankings():
    if not app_state.last_ranking:
        raise HTTPException(404, "No rankings available. POST /rank first.")
    return app_state.last_ranking


@router.get("/candidate/{candidate_id}")
async def get_candidate(candidate_id: str):
    cand = app_state.ranking_service.candidate_map.get(candidate_id)
    if not cand:
        raise HTTPException(404, f"Candidate {candidate_id} not found.")

    ranked = None
    if app_state.last_ranking:
        for rc in app_state.last_ranking.ranked_candidates:
            if rc.candidate_id == candidate_id:
                ranked = rc
                break

    return {
        "profile": cand.model_dump(),
        "ranking": ranked.model_dump() if ranked else None,
    }


@router.get("/analytics", response_model=AnalyticsResponse)
async def get_analytics():
    if not app_state.last_ranking:
        raise HTTPException(404, "No rankings yet. POST /rank first.")
    return compute_analytics(
        app_state.last_ranking.ranked_candidates,
        app_state.ranking_service.candidate_map,
    )


@router.get("/download/submission")
async def download_submission():
    if not app_state.last_ranking:
        raise HTTPException(404, "No rankings yet. POST /rank first.")

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["candidate_id", "rank", "score", "reason"])
    for rc in app_state.last_ranking.ranked_candidates:
        writer.writerow([rc.candidate_id, rc.rank, round(rc.final_score, 4), rc.reason])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=submission.csv"},
    )
