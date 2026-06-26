import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))

import json
import csv
import io
import streamlit as st
import pandas as pd

from app.models.schemas import JobDescription, CandidateProfile
from app.services.data_parser import parse_candidates_from_json
from app.services.ranking_service import RankingService
from app.services.analytics_service import compute_analytics

st.set_page_config(page_title="HireSense AI", page_icon="🧠", layout="wide")

# ── session state ──────────────────────────────────────────────────────────────
if "ranking_service" not in st.session_state:
    st.session_state.ranking_service = RankingService()
if "jd" not in st.session_state:
    st.session_state.jd = None
if "candidates_loaded" not in st.session_state:
    st.session_state.candidates_loaded = False
if "ranking" not in st.session_state:
    st.session_state.ranking = None

# ── sidebar nav ────────────────────────────────────────────────────────────────
page = st.sidebar.radio(
    "Navigation",
    ["🏠 Home", "📤 Upload & Rank", "🏆 Rankings", "📊 Analytics"],
)

# ══════════════════════════════════════════════════════════════════════════════
# HOME
# ══════════════════════════════════════════════════════════════════════════════
if page == "🏠 Home":
    st.title("🧠 HireSense AI")
    st.subheader("AI Recruitment Copilot — Intelligent Candidate Discovery & Ranking")
    st.markdown("""
    **How it works:**
    1. Go to **Upload & Rank** → paste your Job Description
    2. Upload a candidates JSON / JSONL file
    3. Click **Run AI Ranking**
    4. Explore results in **Rankings** and **Analytics**
    5. Download `submission.csv`

    ---
    **Scoring weights:**
    | Signal | Weight |
    |---|---|
    | Semantic Similarity | 40% |
    | Technical Match | 20% |
    | Career History | 10% |
    | Experience | 10% |
    | Behavioral Signals | 10% |
    | Education | 5% |
    | Certifications | 5% |
    """)

# ══════════════════════════════════════════════════════════════════════════════
# UPLOAD & RANK
# ══════════════════════════════════════════════════════════════════════════════
elif page == "📤 Upload & Rank":
    st.title("📤 Upload & Rank")

    # ── Job Description ──────────────────────────────────────────────────────
    st.header("1. Job Description")
    col1, col2 = st.columns(2)
    with col1:
        jd_title = st.text_input("Job Title", "Senior ML Engineer")
        jd_company = st.text_input("Company", "")
        jd_industry = st.text_input("Industry", "")
        jd_exp = st.number_input("Experience Required (years)", 0.0, 30.0, 3.0, 0.5)
    with col2:
        jd_edu = st.text_input("Education Required", "")
        jd_required = st.text_area("Required Skills (comma-separated)", "Python, FastAPI, RAG")
        jd_preferred = st.text_area("Preferred Skills (comma-separated)", "Docker, AWS")

    jd_description = st.text_area(
        "Job Description *",
        "We are hiring a Senior ML Engineer to build RAG pipelines, LLM applications, and "
        "production inference systems using Python, FastAPI, FAISS, and cloud infrastructure.",
        height=150,
    )

    if st.button("💾 Save Job Description"):
        st.session_state.jd = JobDescription(
            title=jd_title,
            company=jd_company,
            description=jd_description,
            required_skills=[s.strip() for s in jd_required.split(",") if s.strip()],
            preferred_skills=[s.strip() for s in jd_preferred.split(",") if s.strip()],
            experience_required=jd_exp,
            education_required=jd_edu,
            industry=jd_industry,
        )
        st.success(f"✅ Job description saved: **{jd_title}**")

    st.divider()

    # ── Candidates ───────────────────────────────────────────────────────────
    st.header("2. Upload Candidates")
    uploaded = st.file_uploader("Upload JSON or JSONL file", type=["json", "jsonl"])

    if uploaded:
        text = uploaded.read().decode("utf-8")
        try:
            if uploaded.name.endswith(".jsonl"):
                data = [json.loads(l) for l in text.splitlines() if l.strip()]
            else:
                data = json.loads(text)
                if isinstance(data, dict):
                    data = [data]
            candidates = parse_candidates_from_json(data)
            st.session_state.ranking_service = RankingService()
            st.session_state.ranking_service.load_candidates(candidates)
            st.session_state.candidates_loaded = True
            st.success(f"✅ Loaded **{len(candidates)}** candidates.")
        except Exception as e:
            st.error(f"Error parsing file: {e}")

    st.divider()

    # ── Run Ranking ──────────────────────────────────────────────────────────
    st.header("3. Run AI Ranking")
    ready = st.session_state.jd and st.session_state.candidates_loaded
    if not ready:
        st.info("Save a Job Description and upload candidates first.")

    if st.button("🚀 Run AI Ranking", disabled=not ready):
        with st.spinner("Running AI ranking pipeline… this may take a moment."):
            result = st.session_state.ranking_service.rank(st.session_state.jd)
            st.session_state.ranking = result
        st.success(
            f"✅ Ranked **{result.total_candidates_processed}** candidates. "
            f"Top **{len(result.ranked_candidates)}** shown."
        )
        st.info("Go to **Rankings** to view results.")

# ══════════════════════════════════════════════════════════════════════════════
# RANKINGS
# ══════════════════════════════════════════════════════════════════════════════
elif page == "🏆 Rankings":
    st.title("🏆 Rankings")

    if not st.session_state.ranking:
        st.info("No rankings yet. Go to **Upload & Rank** and run the pipeline.")
        st.stop()

    ranking = st.session_state.ranking
    st.subheader(f"Role: {ranking.job_title} — {ranking.total_candidates_processed} candidates processed")

    rows = []
    for rc in ranking.ranked_candidates:
        rows.append({
            "Rank": rc.rank,
            "Name": rc.name,
            "Title": rc.current_title,
            "Company": rc.current_company,
            "YoE": rc.years_of_experience,
            "Score": round(rc.final_score, 3),
            "Semantic": round(rc.score_breakdown.semantic, 3),
            "Technical": round(rc.score_breakdown.technical, 3),
            "Career": round(rc.score_breakdown.career, 3),
            "Behavior": round(rc.score_breakdown.behavior, 3),
            "Skills": ", ".join(rc.skills[:5]),
            "Location": rc.location,
        })

    df = pd.DataFrame(rows)
    st.dataframe(df, use_container_width=True, height=500)

    # ── Candidate detail expanders ───────────────────────────────────────────
    st.divider()
    st.subheader("Candidate Details")
    for rc in ranking.ranked_candidates[:20]:
        with st.expander(f"#{rc.rank} — {rc.name} | {rc.current_title} @ {rc.current_company} | Score: {rc.final_score:.3f}"):
            c1, c2 = st.columns(2)
            with c1:
                st.markdown(f"**Location:** {rc.location}")
                st.markdown(f"**Experience:** {rc.years_of_experience} years")
                st.markdown(f"**Skills:** {', '.join(rc.skills)}")
            with c2:
                sb = rc.score_breakdown
                st.markdown("**Score Breakdown:**")
                score_data = {
                    "Semantic": sb.semantic, "Technical": sb.technical,
                    "Career": sb.career, "Experience": sb.experience,
                    "Behavior": sb.behavior, "Education": sb.education,
                    "Certifications": sb.certifications,
                }
                st.bar_chart(score_data)
            st.markdown(f"**AI Reason:** {rc.reason}")

    # ── Download CSV ─────────────────────────────────────────────────────────
    st.divider()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["candidate_id", "rank", "score", "reason"])
    for rc in ranking.ranked_candidates:
        writer.writerow([rc.candidate_id, rc.rank, round(rc.final_score, 4), rc.reason])
    st.download_button(
        "⬇️ Download submission.csv",
        data=output.getvalue(),
        file_name="submission.csv",
        mime="text/csv",
    )

# ══════════════════════════════════════════════════════════════════════════════
# ANALYTICS
# ══════════════════════════════════════════════════════════════════════════════
elif page == "📊 Analytics":
    st.title("📊 Analytics")

    if not st.session_state.ranking:
        st.info("No rankings yet. Go to **Upload & Rank** and run the pipeline.")
        st.stop()

    ranking = st.session_state.ranking
    cand_map = st.session_state.ranking_service.candidate_map
    analytics = compute_analytics(ranking.ranked_candidates, cand_map)

    hi = analytics.hiring_insights
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Total Ranked", hi["total_ranked"])
    c2.metric("Open to Work", hi["open_to_work_count"])
    c3.metric("Verified Profiles", hi["verified_profiles"])
    c4.metric("Avg Experience", f"{hi['avg_experience_years']} yrs")

    st.divider()
    col1, col2 = st.columns(2)

    with col1:
        st.subheader("Top Skills")
        if analytics.top_skills:
            st.bar_chart(pd.Series(analytics.top_skills).sort_values(ascending=False).head(10))

        st.subheader("Behavior Score Distribution")
        if analytics.behavior_score_distribution:
            st.bar_chart(pd.Series(analytics.behavior_score_distribution))

    with col2:
        st.subheader("Top Technologies")
        if analytics.top_technologies:
            st.bar_chart(pd.Series(analytics.top_technologies).sort_values(ascending=False).head(10))

        st.subheader("Top Companies")
        if analytics.top_companies:
            st.bar_chart(pd.Series(analytics.top_companies).sort_values(ascending=False).head(10))
