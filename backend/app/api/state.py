from __future__ import annotations
from app.models.schemas import JobDescription, RankingResponse
from app.services.ranking_service import RankingService


class AppState:
    def __init__(self):
        self.ranking_service = RankingService()
        self.job_description: JobDescription | None = None
        self.candidates_loaded: bool = False
        self.last_ranking: RankingResponse | None = None


app_state = AppState()
