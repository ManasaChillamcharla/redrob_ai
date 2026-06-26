import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from app.models.schemas import CandidateProfile, JobDescription, RedrobSignals, CareerEntry, Education, Certification
from app.services.scoring_service import score_technical, score_experience, score_career, score_education, score_certifications
from app.services.behavior_service import score_behavior
from app.utils.text_builder import build_candidate_text, build_jd_text


@pytest.fixture
def ml_candidate():
    return CandidateProfile(
        candidate_id="c001",
        name="Alice Smith",
        headline="Senior ML Engineer",
        summary="Expert in LLMs, RAG pipelines, and production ML systems.",
        years_of_experience=7.0,
        current_title="Senior ML Engineer",
        current_company="TechCorp",
        skills=["Python", "PyTorch", "FastAPI", "FAISS", "RAG", "LLM", "AWS"],
        career_history=[
            CareerEntry(title="Senior ML Engineer", company="TechCorp", description="Built RAG systems with FAISS and embedding models."),
            CareerEntry(title="ML Engineer", company="StartupX", description="Trained transformer models for NLP tasks."),
        ],
        education=[Education(degree="MSc", field="Computer Science", institution="MIT", graduation_year=2017)],
        certifications=[Certification(name="AWS Certified ML Specialist", issuer="AWS", year=2022)],
        redrob_signals=RedrobSignals(
            profile_completeness=0.95,
            recent_activity_days=5,
            github_activity_score=0.85,
            recruiter_response_rate=0.9,
            interview_completion_rate=0.8,
            offer_acceptance_rate=0.7,
            endorsements_count=30,
            saved_by_recruiters=8,
            open_to_work=True,
            verified_profile=True,
            notice_period_days=30,
            skill_assessment_score=0.88,
        ),
    )


@pytest.fixture
def ml_jd():
    return JobDescription(
        title="Senior ML Engineer",
        description="We are looking for a Senior ML Engineer to build RAG systems, LLM applications, and semantic search pipelines.",
        required_skills=["Python", "PyTorch", "FastAPI", "FAISS", "RAG"],
        preferred_skills=["AWS", "LLM", "Embeddings"],
        experience_required=5.0,
        education_required="Bachelor's or Master's in CS",
    )


def test_technical_score_high(ml_candidate, ml_jd):
    score = score_technical(ml_candidate, ml_jd)
    assert score >= 0.6, f"Expected high technical score, got {score}"


def test_experience_score_meets_requirement(ml_candidate, ml_jd):
    score = score_experience(ml_candidate, ml_jd)
    assert score >= 0.85, f"Expected high experience score, got {score}"


def test_career_score(ml_candidate, ml_jd):
    score = score_career(ml_candidate, ml_jd)
    assert score >= 0.4, f"Expected decent career score, got {score}"


def test_education_score(ml_candidate, ml_jd):
    score = score_education(ml_candidate, ml_jd)
    assert score >= 0.75, f"Expected high education score for MSc CS, got {score}"


def test_certification_score(ml_candidate, ml_jd):
    score = score_certifications(ml_candidate, ml_jd)
    assert score > 0.0, f"Expected non-zero cert score, got {score}"


def test_behavior_score_high(ml_candidate):
    score = score_behavior(ml_candidate.redrob_signals)
    assert score >= 0.60, f"Expected high behavior score, got {score}"


def test_behavior_score_none():
    score = score_behavior(None)
    assert score == 0.3


def test_build_candidate_text(ml_candidate):
    text = build_candidate_text(ml_candidate)
    assert "RAG" in text
    assert "FastAPI" in text
    assert "ML Engineer" in text


def test_build_jd_text(ml_jd):
    text = build_jd_text(ml_jd)
    assert "RAG" in text
    assert "Python" in text


def test_experience_below_requirement():
    jd = JobDescription(title="Senior Engineer", description="Senior role", experience_required=8.0)
    cand = CandidateProfile(candidate_id="c002", name="Bob", years_of_experience=3.0)
    score = score_experience(cand, jd)
    assert score < 0.5


def test_scores_bounded():
    jd = JobDescription(title="Engineer", description="Python backend developer")
    cand = CandidateProfile(candidate_id="c003", name="Test", skills=["Python"])
    for fn in [score_technical, score_experience, score_career, score_education, score_certifications]:
        s = fn(cand, jd)
        assert 0.0 <= s <= 1.0, f"{fn.__name__} returned {s} out of bounds"
