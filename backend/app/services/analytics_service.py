from __future__ import annotations
from collections import Counter
from app.models.schemas import RankedCandidate, CandidateProfile, AnalyticsResponse
from app.services.behavior_service import score_behavior


def compute_analytics(
    ranked: list[RankedCandidate],
    candidate_map: dict[str, CandidateProfile],
) -> AnalyticsResponse:
    all_skills: list[str] = []
    all_companies: list[str] = []
    experiences: list[float] = []
    behavior_buckets = {"0-0.3": 0, "0.3-0.6": 0, "0.6-0.8": 0, "0.8-1.0": 0}
    all_tech: list[str] = []

    tech_keywords = [
        "python", "pytorch", "tensorflow", "fastapi", "react", "kubernetes", "docker",
        "aws", "gcp", "azure", "spark", "kafka", "faiss", "langchain", "openai",
        "transformers", "bert", "llm", "rag", "vector", "embedding", "mlflow",
    ]

    for rc in ranked:
        cand = candidate_map.get(rc.candidate_id)
        if not cand:
            continue

        all_skills.extend(cand.skills or [])
        if cand.current_company:
            all_companies.append(cand.current_company)
        if cand.years_of_experience:
            experiences.append(cand.years_of_experience)

        bscore = score_behavior(cand.redrob_signals)
        if bscore < 0.3:
            behavior_buckets["0-0.3"] += 1
        elif bscore < 0.6:
            behavior_buckets["0.3-0.6"] += 1
        elif bscore < 0.8:
            behavior_buckets["0.6-0.8"] += 1
        else:
            behavior_buckets["0.8-1.0"] += 1

        # Extract tech from skills + career
        cand_text = " ".join([
            " ".join(cand.skills or []),
            " ".join(j.description or "" for j in (cand.career_history or [])),
        ]).lower()
        for tech in tech_keywords:
            if tech in cand_text:
                all_tech.append(tech)

    top_skills = dict(Counter(all_skills).most_common(15))
    top_companies = dict(Counter(all_companies).most_common(10))
    top_tech = dict(Counter(all_tech).most_common(15))
    avg_exp = round(sum(experiences) / len(experiences), 1) if experiences else 0.0

    open_to_work = sum(
        1 for rc in ranked
        if (cand := candidate_map.get(rc.candidate_id)) and cand.redrob_signals and cand.redrob_signals.open_to_work
    )
    verified = sum(
        1 for rc in ranked
        if (cand := candidate_map.get(rc.candidate_id)) and cand.redrob_signals and cand.redrob_signals.verified_profile
    )

    hiring_insights = {
        "total_ranked": len(ranked),
        "open_to_work_count": open_to_work,
        "verified_profiles": verified,
        "avg_experience_years": avg_exp,
        "high_behavior_score_count": behavior_buckets["0.8-1.0"] + behavior_buckets["0.6-0.8"],
    }

    return AnalyticsResponse(
        top_skills=top_skills,
        industry_distribution={},
        avg_experience=avg_exp,
        behavior_score_distribution=behavior_buckets,
        top_technologies=top_tech,
        top_companies=top_companies,
        hiring_insights=hiring_insights,
    )
