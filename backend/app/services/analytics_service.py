from sqlalchemy.orm import Session
from typing import List, Dict, Any
import datetime
from app.models.workout import WorkoutSession, SessionExercise
from app.models.exercise import Exercise
from app.schemas.analytics import (
    AnalyticsOverview,
    DailyActivityItem,
    ExercisePerformanceItem,
    PersonalBestItem,
    FormScoreTrendItem
)

def calculate_current_streak(sessions: List[WorkoutSession]) -> int:
    if not sessions:
        return 0
    
    unique_dates = sorted(
        list(set(s.started_at.date() for s in sessions)),
        reverse=True
    )
    if not unique_dates:
        return 0

    today = datetime.date.today()
    yesterday = today - datetime.timedelta(days=1)

    # If user hasn't worked out today or yesterday, streak is 0
    if unique_dates[0] < yesterday:
        return 0

    streak = 0
    expected_date = unique_dates[0]
    for d in unique_dates:
        if d == expected_date:
            streak += 1
            expected_date = expected_date - datetime.timedelta(days=1)
        else:
            break
    return streak

def get_analytics_overview(db: Session, user_id: int) -> AnalyticsOverview:
    sessions = db.query(WorkoutSession).filter(
        WorkoutSession.user_id == user_id,
        WorkoutSession.status == "completed"
    ).order_by(WorkoutSession.started_at.asc()).all()

    total_workouts = len(sessions)
    total_minutes = sum(s.duration_seconds for s in sessions) // 60
    total_reps = sum(s.total_reps for s in sessions)
    estimated_calories_total = sum(s.estimated_calories for s in sessions)
    
    avg_form_score = (
        round(sum(s.average_form_score for s in sessions) / total_workouts, 1)
        if total_workouts > 0 else 0.0
    )

    current_streak = calculate_current_streak(sessions)

    # Weekly breakdown (last 7 days)
    today = datetime.date.today()
    weekly_breakdown: List[DailyActivityItem] = []
    weekly_minutes = 0
    
    for i in range(6, -1, -1):
        target_day = today - datetime.timedelta(days=i)
        day_sessions = [s for s in sessions if s.started_at.date() == target_day]
        day_minutes = sum(s.duration_seconds for s in day_sessions) // 60
        day_reps = sum(s.total_reps for s in day_sessions)
        day_avg_score = (
            round(sum(s.average_form_score for s in day_sessions) / len(day_sessions), 1)
            if day_sessions else 0.0
        )
        weekly_minutes += day_minutes
        weekly_breakdown.append(DailyActivityItem(
            day=target_day.strftime("%a"),
            date_str=target_day.isoformat(),
            minutes=day_minutes,
            workouts_count=len(day_sessions),
            reps_count=day_reps,
            avg_form_score=day_avg_score
        ))

    # Monthly minutes (last 30 days)
    thirty_days_ago = today - datetime.timedelta(days=30)
    monthly_minutes = sum(
        s.duration_seconds for s in sessions if s.started_at.date() >= thirty_days_ago
    ) // 60

    # Exercise performance
    exercises = db.query(Exercise).all()
    exercise_performance: List[ExercisePerformanceItem] = []
    
    for ex in exercises:
        ses_list = db.query(SessionExercise).join(WorkoutSession).filter(
            WorkoutSession.user_id == user_id,
            SessionExercise.exercise_id == ex.id
        ).all()
        if ses_list:
            ex_reps = sum(se.completed_reps for se in ses_list)
            ex_sets = sum(se.completed_sets for se in ses_list)
            ex_avg_form = round(sum(se.average_form_score for se in ses_list) / len(ses_list), 1)
            best_set = max((se.completed_reps for se in ses_list), default=0)
            exercise_performance.append(ExercisePerformanceItem(
                exercise_name=ex.name,
                slug=ex.slug,
                total_reps=ex_reps,
                total_sets=ex_sets,
                avg_form_score=ex_avg_form,
                best_reps_single_set=best_set
            ))

    # Form score trends (last 10 sessions)
    form_score_trends: List[FormScoreTrendItem] = []
    for s in sessions[-10:]:
        title = s.session_title or "Workout"
        form_score_trends.append(FormScoreTrendItem(
            session_id=s.id,
            date_str=s.started_at.strftime("%b %d"),
            form_score=s.average_form_score,
            exercise_name=title
        ))

    # Personal bests calculated strictly from user's database records
    personal_bests: List[PersonalBestItem] = []
    if sessions:
        max_reps_session = max(sessions, key=lambda s: s.total_reps)
        longest_session = max(sessions, key=lambda s: s.duration_seconds)
        best_form_session = max(sessions, key=lambda s: s.average_form_score)

        personal_bests.append(PersonalBestItem(
            category="Most Reps in Workout",
            value=f"{max_reps_session.total_reps} reps",
            subtitle=f"{max_reps_session.session_title}",
            date_achieved=max_reps_session.started_at.strftime("%b %d, %Y")
        ))
        personal_bests.append(PersonalBestItem(
            category="Longest Workout",
            value=f"{longest_session.duration_seconds // 60}m {longest_session.duration_seconds % 60}s",
            subtitle=f"{longest_session.session_title}",
            date_achieved=longest_session.started_at.strftime("%b %d, %Y")
        ))
        personal_bests.append(PersonalBestItem(
            category="Highest Form Score",
            value=f"{best_form_session.average_form_score:.0f}%",
            subtitle=f"{best_form_session.session_title}",
            date_achieved=best_form_session.started_at.strftime("%b %d, %Y")
        ))
        personal_bests.append(PersonalBestItem(
            category="Active Streak",
            value=f"{current_streak} days",
            subtitle="Current continuous streak",
            date_achieved=today.strftime("%b %d, %Y")
        ))

    return AnalyticsOverview(
        total_workouts=total_workouts,
        total_minutes=total_minutes,
        total_reps=total_reps,
        estimated_calories_total=estimated_calories_total,
        current_streak_days=current_streak,
        weekly_minutes=weekly_minutes,
        monthly_minutes=monthly_minutes,
        average_form_score=avg_form_score,
        weekly_breakdown=weekly_breakdown,
        exercise_performance=exercise_performance,
        form_score_trends=form_score_trends,
        personal_bests=personal_bests
    )
