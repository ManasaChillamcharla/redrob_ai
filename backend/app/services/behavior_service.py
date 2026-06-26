from app.models.schemas import RedrobSignals


def score_behavior(signals: RedrobSignals | None) -> float:
    """
    Compute a behavioral intelligence score from all Redrob signals.
    Each signal contributes a weighted sub-score, normalized to [0, 1].
    """
    if signals is None:
        return 0.3  # neutral default

    score = 0.0

    # Profile completeness (0-1) → weight 0.15
    score += (signals.profile_completeness or 0.0) * 0.15

    # Recent activity: lower days = more active → weight 0.12
    days = signals.recent_activity_days or 999
    activity = max(0.0, 1.0 - days / 90.0)  # fully active within 90 days
    score += min(1.0, activity) * 0.12

    # GitHub activity (0-1) → weight 0.10
    score += (signals.github_activity_score or 0.0) * 0.10

    # Recruiter response rate (0-1) → weight 0.12
    score += (signals.recruiter_response_rate or 0.0) * 0.12

    # Interview completion rate (0-1) → weight 0.10
    score += (signals.interview_completion_rate or 0.0) * 0.10

    # Offer acceptance rate (0-1) → weight 0.08
    score += (signals.offer_acceptance_rate or 0.0) * 0.08

    # Open to work → weight 0.08
    score += 0.08 if signals.open_to_work else 0.0

    # Verified profile → weight 0.05
    score += 0.05 if signals.verified_profile else 0.0

    # Endorsements (cap at 50) → weight 0.05
    score += min(1.0, (signals.endorsements_count or 0) / 50.0) * 0.05

    # Saved by recruiters (cap at 20) → weight 0.05
    score += min(1.0, (signals.saved_by_recruiters or 0) / 20.0) * 0.05

    # Skill assessment score (0-1) → weight 0.06
    score += (signals.skill_assessment_score or 0.0) * 0.06

    # Short notice period bonus: ≤30 days = full, >90 = zero → weight 0.04
    notice = signals.notice_period_days or 90
    notice_score = max(0.0, 1.0 - (notice - 15) / 75.0)
    score += min(1.0, notice_score) * 0.04

    return min(1.0, score)
