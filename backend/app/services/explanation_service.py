from __future__ import annotations
from app.models.schemas import CandidateProfile, JobDescription, ScoreBreakdown
from app.services.scoring_service import TECH_CLUSTERS, _text_lower, _jd_text_lower, _detect_clusters, JD_CLUSTER_KEYWORDS

CLUSTER_LABELS = {
    "ml_ai": "Machine Learning / AI",
    "retrieval_rag": "RAG / Semantic Search / Vector Databases",
    "backend_python": "Backend Engineering (Python/FastAPI)",
    "cloud_infra": "Cloud & Infrastructure",
    "data_engineering": "Data Engineering",
    "production_ml": "Production ML / MLOps",
}

SENIOR_INDICATORS = ["senior", "lead", "principal", "staff", "architect", "head", "director", "vp", "manager"]


def generate_explanation(
    candidate: CandidateProfile,
    jd: JobDescription,
    scores: ScoreBreakdown,
    rank: int,
) -> str:
    lines = []
    cand_text = _text_lower(candidate)
    jd_text = _jd_text_lower(jd)
    required_clusters = _detect_clusters(jd_text, JD_CLUSTER_KEYWORDS)

    # --- Technical Strengths ---
    matched_clusters = []
    for cluster in required_clusters:
        keywords = TECH_CLUSTERS.get(cluster, [])
        if any(kw in cand_text for kw in keywords):
            matched_clusters.append(CLUSTER_LABELS.get(cluster, cluster))

    if matched_clusters:
        lines.append(f"Demonstrates strong expertise in: {', '.join(matched_clusters)}.")

    # --- Semantic Match ---
    if scores.semantic >= 0.80:
        lines.append("Exceptionally high semantic alignment with the job description.")
    elif scores.semantic >= 0.65:
        lines.append("Strong semantic alignment with the role requirements.")
    elif scores.semantic >= 0.50:
        lines.append("Good relevance to the job description.")

    # --- Experience ---
    yoe = candidate.years_of_experience or 0
    required_yoe = jd.experience_required or 0
    if yoe >= required_yoe and required_yoe > 0:
        lines.append(f"{int(yoe)} years of experience meets or exceeds the {int(required_yoe)}-year requirement.")
    elif yoe > 0:
        lines.append(f"Brings {int(yoe)} years of professional experience.")

    # --- Career Progression ---
    history = candidate.career_history or []
    titles = [j.title for j in history if j.title]
    if titles:
        senior_titles = [t for t in titles[:3] if any(s in t.lower() for s in SENIOR_INDICATORS)]
        if senior_titles:
            lines.append(f"Career shows leadership progression: {', '.join(senior_titles[:2])}.")
        current_companies = [j.company for j in history[:2] if j.company]
        if current_companies:
            lines.append(f"Recent experience at: {', '.join(current_companies)}.")

    # --- Behavioral Signals ---
    sig = candidate.redrob_signals
    if sig:
        behavior_points = []
        if sig.github_activity_score and sig.github_activity_score >= 0.6:
            behavior_points.append("active GitHub contributions")
        if sig.recruiter_response_rate and sig.recruiter_response_rate >= 0.7:
            behavior_points.append("high recruiter response rate")
        if sig.interview_completion_rate and sig.interview_completion_rate >= 0.7:
            behavior_points.append("strong interview completion history")
        if sig.open_to_work:
            behavior_points.append("actively open to new opportunities")
        if sig.verified_profile:
            behavior_points.append("verified profile")
        if sig.saved_by_recruiters and sig.saved_by_recruiters >= 3:
            behavior_points.append(f"saved by {sig.saved_by_recruiters} recruiters")
        if sig.profile_completeness and sig.profile_completeness >= 0.8:
            behavior_points.append("highly complete profile")
        if behavior_points:
            lines.append("Behavioral signals: " + ", ".join(behavior_points) + ".")

    # --- Education ---
    for edu in (candidate.education or [])[:1]:
        if edu.degree and edu.institution:
            lines.append(f"Holds a {edu.degree} from {edu.institution}.")

    # --- Certifications ---
    certs = candidate.certifications or []
    if certs:
        cert_names = [c.name for c in certs[:2] if c.name]
        if cert_names:
            lines.append(f"Certified: {', '.join(cert_names)}.")

    # --- Skills Highlight ---
    jd_skills = set(s.lower() for s in (jd.required_skills or []))
    matched_skills = [s for s in (candidate.skills or []) if s.lower() in jd_skills]
    if matched_skills:
        lines.append(f"Directly matches required skills: {', '.join(matched_skills[:5])}.")

    if not lines:
        lines.append(f"Candidate profile shows relevance to the {jd.title or 'role'} with a composite score of {scores.final:.2f}.")

    return " ".join(lines)
