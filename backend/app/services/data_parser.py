from __future__ import annotations
import json
from pathlib import Path
from app.models.schemas import (
    CandidateProfile, CareerEntry, Education, Certification, RedrobSignals
)
from app.utils.logger import get_logger

logger = get_logger(__name__)


def _safe_float(val, default=0.0) -> float:
    try:
        return float(val) if val is not None else default
    except (TypeError, ValueError):
        return default


def _safe_int(val, default=0) -> int:
    try:
        return int(val) if val is not None else default
    except (TypeError, ValueError):
        return default


def parse_redrob_signals(raw: dict) -> RedrobSignals:
    return RedrobSignals(
        profile_completeness=_safe_float(raw.get("profile_completeness")),
        recent_activity_days=_safe_int(raw.get("recent_activity_days"), 999),
        github_activity_score=_safe_float(raw.get("github_activity_score")),
        recruiter_response_rate=_safe_float(raw.get("recruiter_response_rate")),
        interview_completion_rate=_safe_float(raw.get("interview_completion_rate")),
        offer_acceptance_rate=_safe_float(raw.get("offer_acceptance_rate")),
        endorsements_count=_safe_int(raw.get("endorsements_count")),
        saved_by_recruiters=_safe_int(raw.get("saved_by_recruiters")),
        search_appearances=_safe_int(raw.get("search_appearances")),
        open_to_work=bool(raw.get("open_to_work", False)),
        verified_profile=bool(raw.get("verified_profile", False)),
        notice_period_days=_safe_int(raw.get("notice_period_days"), 90),
        avg_response_time_hours=_safe_float(raw.get("avg_response_time_hours"), 48.0),
        connections_count=_safe_int(raw.get("connections_count")),
        skill_assessment_score=_safe_float(raw.get("skill_assessment_score")),
    )


def parse_candidate(raw: dict, idx: int) -> CandidateProfile:
    cid = str(raw.get("candidate_id") or raw.get("id") or f"cand_{idx:04d}")

    profile = raw.get("profile", raw)  # support flat or nested schema

    career_raw = raw.get("career_history") or raw.get("work_experience") or []
    career = [
        CareerEntry(
            title=str(j.get("title") or j.get("job_title") or ""),
            company=str(j.get("company") or j.get("company_name") or ""),
            start_date=str(j.get("start_date") or ""),
            end_date=str(j.get("end_date") or ""),
            description=str(j.get("description") or j.get("responsibilities") or ""),
            is_current=bool(j.get("is_current") or j.get("current") or False),
        )
        for j in career_raw
        if isinstance(j, dict)
    ]

    edu_raw = raw.get("education") or []
    education = [
        Education(
            degree=str(e.get("degree") or ""),
            field=str(e.get("field") or e.get("major") or e.get("subject") or ""),
            institution=str(e.get("institution") or e.get("school") or e.get("university") or ""),
            graduation_year=_safe_int(e.get("graduation_year") or e.get("year"), None),
        )
        for e in edu_raw
        if isinstance(e, dict)
    ]

    cert_raw = raw.get("certifications") or []
    certs = [
        Certification(
            name=str(c.get("name") or c.get("certification_name") or ""),
            issuer=str(c.get("issuer") or c.get("issued_by") or ""),
            year=_safe_int(c.get("year"), None),
        )
        for c in cert_raw
        if isinstance(c, dict)
    ]

    skills_raw = raw.get("skills") or []
    if isinstance(skills_raw, list):
        skills = [str(s.get("name") if isinstance(s, dict) else s) for s in skills_raw]
    else:
        skills = []

    signals_raw = raw.get("redrob_signals") or {}
    signals = parse_redrob_signals(signals_raw) if isinstance(signals_raw, dict) else RedrobSignals()

    langs_raw = raw.get("languages") or []
    languages = [str(l.get("name") if isinstance(l, dict) else l) for l in langs_raw]

    return CandidateProfile(
        candidate_id=cid,
        name=str(raw.get("name") or profile.get("name") if isinstance(profile, dict) else raw.get("name") or ""),
        email=str(raw.get("email") or ""),
        location=str(raw.get("location") or raw.get("city") or ""),
        headline=str(raw.get("headline") or raw.get("title") or ""),
        summary=str(raw.get("summary") or raw.get("bio") or raw.get("about") or ""),
        years_of_experience=_safe_float(raw.get("years_of_experience") or raw.get("experience_years")),
        current_company=str(raw.get("current_company") or (career[0].company if career else "")),
        current_title=str(raw.get("current_title") or raw.get("current_position") or (career[0].title if career else "")),
        skills=skills,
        career_history=career,
        education=education,
        certifications=certs,
        languages=languages,
        redrob_signals=signals,
    )


def parse_candidates_from_json(data: list[dict]) -> list[CandidateProfile]:
    candidates = []
    for i, raw in enumerate(data):
        try:
            candidates.append(parse_candidate(raw, i))
        except Exception as e:
            logger.warning(f"Skipping candidate at index {i}: {e}")
    logger.info(f"Parsed {len(candidates)} candidates.")
    return candidates


def parse_candidates_file(path: str | Path) -> list[CandidateProfile]:
    path = Path(path)
    content = path.read_text(encoding="utf-8")
    if path.suffix == ".jsonl":
        data = [json.loads(line) for line in content.splitlines() if line.strip()]
    else:
        data = json.loads(content)
        if isinstance(data, dict):
            data = [data]
    return parse_candidates_from_json(data)
