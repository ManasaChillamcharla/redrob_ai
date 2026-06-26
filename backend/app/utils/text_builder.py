from app.models.schemas import CandidateProfile, JobDescription


def build_candidate_text(c: CandidateProfile) -> str:
    """Build a rich semantic text representation of a candidate."""
    parts = []

    if c.headline:
        parts.append(c.headline)
    if c.summary:
        parts.append(c.summary)
    if c.current_title:
        parts.append(f"Current role: {c.current_title}")
    if c.current_company:
        parts.append(f"at {c.current_company}")
    if c.years_of_experience:
        parts.append(f"{c.years_of_experience} years of experience")

    if c.skills:
        parts.append("Skills: " + ", ".join(c.skills))

    for job in (c.career_history or []):
        entry = f"{job.title} at {job.company}"
        if job.description:
            entry += f": {job.description}"
        parts.append(entry)

    for edu in (c.education or []):
        parts.append(f"{edu.degree} in {edu.field} from {edu.institution}")

    for cert in (c.certifications or []):
        parts.append(f"Certified: {cert.name} by {cert.issuer}")

    if c.languages:
        parts.append("Languages: " + ", ".join(c.languages))

    return " | ".join(filter(None, parts))


def build_jd_text(jd: JobDescription) -> str:
    """Build a rich semantic text representation of a job description."""
    parts = []

    if jd.title:
        parts.append(f"Job Title: {jd.title}")
    if jd.company:
        parts.append(f"Company: {jd.company}")
    if jd.industry:
        parts.append(f"Industry: {jd.industry}")
    if jd.domain:
        parts.append(f"Domain: {jd.domain}")

    parts.append(jd.description)

    if jd.required_skills:
        parts.append("Required skills: " + ", ".join(jd.required_skills))
    if jd.preferred_skills:
        parts.append("Preferred skills: " + ", ".join(jd.preferred_skills))
    if jd.experience_required:
        parts.append(f"Experience required: {jd.experience_required} years")
    if jd.education_required:
        parts.append(f"Education: {jd.education_required}")

    return " | ".join(filter(None, parts))
