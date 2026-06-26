from __future__ import annotations
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from app.models.schemas import (
    CandidateProfile, JobDescription, RankedCandidate, RankingResponse, ScoreBreakdown
)
from app.services.embedding_service import EmbeddingService
from app.services.faiss_service import FAISSService
from app.services.scoring_service import (
    score_technical, score_experience, score_career, score_education, score_certifications
)
from app.services.behavior_service import score_behavior
from app.services.explanation_service import generate_explanation
from app.utils.config import settings
from app.utils.text_builder import build_candidate_text, build_jd_text
from app.utils.logger import get_logger

logger = get_logger(__name__)


class RankingService:
    def __init__(self):
        self.embedding_svc = EmbeddingService.get()
        self._candidates: dict[str, CandidateProfile] = {}
        self._faiss: FAISSService | None = None

    def load_candidates(self, candidates: list[CandidateProfile]) -> None:
        logger.info(f"Building embeddings for {len(candidates)} candidates...")
        self._candidates = {c.candidate_id: c for c in candidates}

        texts = [build_candidate_text(c) for c in candidates]
        embeddings = self.embedding_svc.encode(texts)

        dim = embeddings.shape[1]
        self._faiss = FAISSService(dim)
        self._faiss.add([c.candidate_id for c in candidates], embeddings)
        logger.info("Candidate embeddings indexed in FAISS.")

    def rank(self, jd: JobDescription) -> RankingResponse:
        if not self._faiss or not self._candidates:
            raise ValueError("Candidates not loaded. Call load_candidates first.")

        logger.info("Encoding job description...")
        jd_text = build_jd_text(jd)
        jd_embedding = self.embedding_svc.encode_single(jd_text)

        # Step 1: FAISS retrieval
        top_k = min(settings.top_k_faiss, len(self._candidates))
        faiss_results = self._faiss.search(jd_embedding, top_k)
        logger.info(f"FAISS retrieved {len(faiss_results)} candidates for re-ranking.")

        # Step 2: Hybrid scoring for retrieved candidates (parallelized)
        def _score_one(item: tuple[str, float]):
            cand_id, semantic_score = item
            candidate = self._candidates[cand_id]
            tech = score_technical(candidate, jd)
            career = score_career(candidate, jd)
            experience = score_experience(candidate, jd)
            behavior = score_behavior(candidate.redrob_signals)
            education = score_education(candidate, jd)
            certifications = score_certifications(candidate, jd)
            final = (
                semantic_score * settings.weight_semantic +
                tech * settings.weight_technical +
                career * settings.weight_career +
                experience * settings.weight_experience +
                behavior * settings.weight_behavior +
                education * settings.weight_education +
                certifications * settings.weight_certifications
            )
            return (candidate, ScoreBreakdown(
                semantic=round(semantic_score, 4),
                technical=round(tech, 4),
                career=round(career, 4),
                experience=round(experience, 4),
                behavior=round(behavior, 4),
                education=round(education, 4),
                certifications=round(certifications, 4),
                final=round(final, 4),
            ))

        with ThreadPoolExecutor() as executor:
            scored = list(executor.map(_score_one, faiss_results))

        # Step 3: Sort by final score descending
        scored.sort(key=lambda x: x[1].final, reverse=True)
        top_n = scored[:settings.top_n_final]

        logger.info(f"Generating explanations for top {len(top_n)} candidates...")
        def _make_ranked(args):
            rank_idx, (candidate, breakdown) = args
            return RankedCandidate(
                rank=rank_idx,
                candidate_id=candidate.candidate_id,
                name=candidate.name or "Unknown",
                current_title=candidate.current_title or "",
                current_company=candidate.current_company or "",
                years_of_experience=candidate.years_of_experience or 0.0,
                final_score=breakdown.final,
                score_breakdown=breakdown,
                reason=generate_explanation(candidate, jd, breakdown, rank_idx),
                skills=candidate.skills or [],
                location=candidate.location or "",
            )

        with ThreadPoolExecutor() as executor:
            ranked = list(executor.map(_make_ranked, enumerate(top_n, start=1)))

        return RankingResponse(
            job_title=jd.title or "Unknown Role",
            total_candidates_processed=len(self._candidates),
            ranked_candidates=ranked,
        )

    @property
    def candidate_map(self) -> dict[str, CandidateProfile]:
        return self._candidates
