from __future__ import annotations
import re
from app.models.schemas import CandidateProfile, JobDescription

# Semantic clusters for inference (not keyword matching — we infer capability)
TECH_CLUSTERS = {
    "ml_ai": [
        "machine learning", "deep learning", "neural network", "nlp", "computer vision",
        "pytorch", "tensorflow", "keras", "huggingface", "transformers", "bert", "gpt",
        "llm", "large language model", "diffusion", "reinforcement learning", "xgboost",
        "sklearn", "scikit-learn", "model training", "fine-tuning", "inference",
    ],
    "retrieval_rag": [
        "rag", "retrieval augmented generation", "semantic search", "vector search",
        "faiss", "pinecone", "weaviate", "qdrant", "chroma", "milvus", "opensearch",
        "elasticsearch", "embedding", "vector database", "vector store", "dense retrieval",
        "bi-encoder", "cross-encoder", "reranking", "bm25", "hybrid search",
    ],
    "backend_python": [
        "fastapi", "flask", "django", "python", "rest api", "microservices", "grpc",
        "celery", "async", "asyncio", "sqlalchemy", "pydantic", "backend", "api development",
    ],
    "cloud_infra": [
        "aws", "gcp", "azure", "kubernetes", "docker", "terraform", "ci/cd",
        "lambda", "s3", "ec2", "sagemaker", "cloud", "devops", "mlops",
    ],
    "data_engineering": [
        "spark", "kafka", "airflow", "dbt", "databricks", "snowflake", "bigquery",
        "etl", "pipeline", "data engineering", "streaming", "batch processing",
    ],
    "production_ml": [
        "production", "deployed", "serving", "model serving", "real-time", "latency",
        "a/b testing", "monitoring", "drift detection", "feature store", "mlflow",
        "kubeflow", "model registry", "inference optimization", "onnx", "tensorrt",
    ],
}

JD_CLUSTER_KEYWORDS = {
    "ml_ai": ["ml", "machine learning", "ai", "deep learning", "neural", "llm"],
    "retrieval_rag": ["rag", "retrieval", "embedding", "vector", "semantic search", "faiss"],
    "backend_python": ["fastapi", "python", "backend", "api", "rest"],
    "cloud_infra": ["aws", "cloud", "kubernetes", "docker", "devops"],
    "data_engineering": ["data engineering", "spark", "kafka", "pipeline"],
    "production_ml": ["production", "mlops", "deployed", "serving"],
}


def _text_lower(c: CandidateProfile) -> str:
    parts = [
        c.headline or "", c.summary or "", c.current_title or "",
        " ".join(c.skills or []),
    ]
    for job in (c.career_history or []):
        parts += [job.title or "", job.description or ""]
    for cert in (c.certifications or []):
        parts.append(cert.name or "")
    return " ".join(parts).lower()


def _jd_text_lower(jd: JobDescription) -> str:
    return " ".join([
        jd.description, jd.title or "",
        " ".join(jd.required_skills or []),
        " ".join(jd.preferred_skills or []),
    ]).lower()


def _detect_clusters(text: str, cluster_map: dict) -> set[str]:
    matched = set()
    for cluster, keywords in cluster_map.items():
        if any(kw in text for kw in keywords):
            matched.add(cluster)
    return matched


def _candidate_cluster_score(cand_text: str, required_clusters: set[str]) -> float:
    """Score how many required clusters the candidate covers."""
    if not required_clusters:
        return 0.5  # neutral when JD has no discernible clusters

    matched = 0
    for cluster in required_clusters:
        keywords = TECH_CLUSTERS.get(cluster, [])
        if any(kw in cand_text for kw in keywords):
            matched += 1

    return matched / len(required_clusters)


def score_technical(candidate: CandidateProfile, jd: JobDescription) -> float:
    cand_text = _text_lower(candidate)
    jd_text = _jd_text_lower(jd)

    # Determine which tech clusters the JD requires
    required_clusters = _detect_clusters(jd_text, JD_CLUSTER_KEYWORDS)

    # Score candidate against those clusters
    cluster_score = _candidate_cluster_score(cand_text, required_clusters)

    # Bonus: direct skill overlap with JD required/preferred skills
    jd_skills = set(s.lower() for s in (jd.required_skills or []) + (jd.preferred_skills or []))
    cand_skills = set(s.lower() for s in (candidate.skills or []))
    if jd_skills:
        skill_overlap = len(jd_skills & cand_skills) / len(jd_skills)
    else:
        skill_overlap = 0.0

    return min(1.0, cluster_score * 0.65 + skill_overlap * 0.35)


def score_experience(candidate: CandidateProfile, jd: JobDescription) -> float:
    required = jd.experience_required or 0.0
    actual = candidate.years_of_experience or 0.0

    if required <= 0:
        # Infer from career history length
        return min(1.0, len(candidate.career_history or []) / 5.0)

    if actual >= required:
        # Slight bonus for significantly exceeding but cap it
        return min(1.0, 0.85 + min(0.15, (actual - required) / (required + 1) * 0.15))
    else:
        return max(0.0, actual / required * 0.85)


def score_career(candidate: CandidateProfile, jd: JobDescription) -> float:
    """Score career trajectory, progression, and relevance."""
    history = candidate.career_history or []
    if not history:
        return 0.2

    jd_text = _jd_text_lower(jd)
    required_clusters = _detect_clusters(jd_text, JD_CLUSTER_KEYWORDS)

    # Check relevance of most recent roles (weighted more heavily)
    relevance_scores = []
    for i, job in enumerate(history):
        job_text = f"{job.title or ''} {job.description or ''}".lower()
        job_clusters = _detect_clusters(job_text, {c: TECH_CLUSTERS[c] for c in required_clusters if c in TECH_CLUSTERS})
        relevance = len(job_clusters) / max(len(required_clusters), 1)
        weight = 1.0 / (i + 1)  # More recent = higher weight
        relevance_scores.append((relevance, weight))

    if not relevance_scores:
        return 0.2

    total_weight = sum(w for _, w in relevance_scores)
    weighted_score = sum(r * w for r, w in relevance_scores) / total_weight

    # Career progression bonus: check if titles have grown
    progression_bonus = 0.0
    titles = [j.title.lower() for j in history if j.title]
    senior_indicators = ["senior", "lead", "principal", "staff", "architect", "head", "director", "vp", "manager"]
    if any(s in t for s in senior_indicators for t in titles[:2]):
        progression_bonus = 0.15

    return min(1.0, weighted_score * 0.85 + progression_bonus)


def score_education(candidate: CandidateProfile, jd: JobDescription) -> float:
    edu_list = candidate.education or []
    if not edu_list:
        return 0.3

    degree_scores = {
        "phd": 1.0, "doctorate": 1.0, "ph.d": 1.0,
        "master": 0.85, "msc": 0.85, "ms ": 0.85, "m.tech": 0.85, "mba": 0.75,
        "bachelor": 0.70, "bsc": 0.70, "b.tech": 0.70, "be ": 0.70, "b.e": 0.70,
        "associate": 0.50, "diploma": 0.45,
    }

    best = 0.3
    for edu in edu_list:
        degree_text = (edu.degree or "").lower()
        for key, val in degree_scores.items():
            if key in degree_text:
                best = max(best, val)

    # Bonus for STEM fields
    stem_fields = ["computer", "software", "data", "machine learning", "ai", "information", "engineering", "mathematics", "statistics"]
    for edu in edu_list:
        field_text = (edu.field or "").lower()
        if any(f in field_text for f in stem_fields):
            best = min(1.0, best + 0.10)
            break

    return best


def score_certifications(candidate: CandidateProfile, jd: JobDescription) -> float:
    certs = candidate.certifications or []
    if not certs:
        return 0.0

    jd_text = _jd_text_lower(jd)
    valuable_certs = [
        "aws", "gcp", "azure", "tensorflow", "pytorch", "kubernetes", "cka",
        "google cloud", "databricks", "snowflake", "deeplearning", "coursera",
        "professional", "associate", "expert", "certified", "oracle",
    ]

    score = min(1.0, len(certs) * 0.15)  # Base score per cert
    # Bonus for relevant certs
    for cert in certs:
        cert_text = (cert.name or "").lower()
        if any(v in cert_text for v in valuable_certs):
            score = min(1.0, score + 0.1)

    return score
