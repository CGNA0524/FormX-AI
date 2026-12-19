from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.user import User, UserProfile
from app.models.workout import WorkoutPlan, WorkoutSession
from app.models.exercise import Exercise

def get_personalized_recommendations(db: Session, user_id: int) -> Dict[str, Any]:
    """
    Transparent, deterministic rule-based workout and exercise recommendation engine.
    Matches user profile (goals, fitness level, preferred duration) and recent performance.
    """
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    recent_sessions = db.query(WorkoutSession).filter(
        WorkoutSession.user_id == user_id,
        WorkoutSession.status == "completed"
    ).order_by(WorkoutSession.started_at.desc()).limit(5).all()

    goal = profile.fitness_goal if profile and profile.fitness_goal else "General Fitness"
    level = profile.experience_level if profile and profile.experience_level else "Beginner"
    pref_duration = profile.workout_duration_pref if profile and profile.workout_duration_pref else 20

    # Recommended plans matching experience level and target goal
    all_plans = db.query(WorkoutPlan).all()
    recommended_plans = []
    for plan in all_plans:
        # Match level or full body
        score = 0
        if plan.difficulty.lower() == level.lower():
            score += 3
        if abs(plan.estimated_duration_mins - pref_duration) <= 10:
            score += 2
        if goal.lower() in [t.lower() for t in plan.tags] or "full body" in [t.lower() for t in plan.tags]:
            score += 2
        recommended_plans.append((score, plan))

    recommended_plans.sort(key=lambda x: x[0], reverse=True)
    top_plans = [p[1] for p in recommended_plans[:3]]

    # Recommended exercises to improve form or advance
    # If recent form score < 75 in any exercise, recommend focusing on that
    exercise_focus = None
    if recent_sessions:
        avg_score = sum(s.average_form_score for s in recent_sessions) / len(recent_sessions)
        if avg_score < 75:
            exercise_focus = "Focus on movement depth and stability with Squats or Plank."
        else:
            exercise_focus = "Form consistency is strong. Consider progressing to Lunges and Shoulder Press."
    else:
        exercise_focus = "Start with fundamental movement patterns: Squats and Push-ups."

    return {
        "engine_type": "rule_based_transparent",
        "user_goal": goal,
        "experience_level": level,
        "coaching_cue": exercise_focus,
        "recommended_plans": [
            {
                "id": p.id,
                "slug": p.slug,
                "title": p.title,
                "difficulty": p.difficulty,
                "duration_mins": p.estimated_duration_mins,
                "card_color": p.card_color
            }
            for p in top_plans
        ],
        "rationale": f"Selected for {level} athletes targeting {goal} within {pref_duration} min sessions."
    }
