from __future__ import annotations
from typing import Any, Optional
from pydantic import BaseModel, Field


class RedrobSignals(BaseModel):
    profile_completeness: Optional[float] = 0.0
    recent_activity_days: Optional[int] = 999
    github_activity_score: Optional[float] = 0.0
    recruiter_response_rate: Optional[float] = 0.0
    interview_completion_rate: Optional[float] = 0.0
    offer_acceptance_rate: Optional[float] = 0.0
    endorsements_count: Optional[int] = 0
    saved_by_recruiters: Optional[int] = 0
    search_appearances: Optional[int] = 0
    open_to_work: Optional[bool] = False
    verified_profile: Optional[bool] = False
    notice_period_days: Optional[int] = 90
    avg_response_time_hours: Optional[float] = 48.0
    connections_count: Optional[int] = 0
    skill_assessment_score: Optional[float] = 0.0


class CareerEntry(BaseModel):
    title: Optional[str] = ""
    company: Optional[str] = ""
    start_date: Optional[str] = ""
    end_date: Optional[str] = ""
    description: Optional[str] = ""
    is_current: Optional[bool] = False


class Education(BaseModel):
    degree: Optional[str] = ""
    field: Optional[str] = ""
    institution: Optional[str] = ""
    graduation_year: Optional[int] = None


class Certification(BaseModel):
    name: Optional[str] = ""
    issuer: Optional[str] = ""
    year: Optional[int] = None


class CandidateProfile(BaseModel):
    candidate_id: str
    name: Optional[str] = ""
    email: Optional[str] = ""
    location: Optional[str] = ""
    headline: Optional[str] = ""
    summary: Optional[str] = ""
    years_of_experience: Optional[float] = 0.0
    current_company: Optional[str] = ""
    current_title: Optional[str] = ""
    skills: Optional[list[str]] = []
    career_history: Optional[list[CareerEntry]] = []
    education: Optional[list[Education]] = []
    certifications: Optional[list[Certification]] = []
    languages: Optional[list[str]] = []
    redrob_signals: Optional[RedrobSignals] = Field(default_factory=RedrobSignals)


class JobDescription(BaseModel):
    title: Optional[str] = ""
    company: Optional[str] = ""
    description: str
    required_skills: Optional[list[str]] = []
    preferred_skills: Optional[list[str]] = []
    experience_required: Optional[float] = 0.0
    education_required: Optional[str] = ""
    industry: Optional[str] = ""
    domain: Optional[str] = ""


class ScoreBreakdown(BaseModel):
    semantic: float
    technical: float
    career: float
    experience: float
    behavior: float
    education: float
    certifications: float
    final: float


class RankedCandidate(BaseModel):
    rank: int
    candidate_id: str
    name: str
    current_title: str
    current_company: str
    years_of_experience: float
    final_score: float
    score_breakdown: ScoreBreakdown
    reason: str
    skills: list[str]
    location: str


class RankingResponse(BaseModel):
    job_title: str
    total_candidates_processed: int
    ranked_candidates: list[RankedCandidate]


class AnalyticsResponse(BaseModel):
    top_skills: dict[str, int]
    industry_distribution: dict[str, int]
    avg_experience: float
    behavior_score_distribution: dict[str, int]
    top_technologies: dict[str, int]
    top_companies: dict[str, int]
    hiring_insights: dict[str, Any]
