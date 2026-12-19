from sqlalchemy.orm import Session
from typing import List, Optional
import datetime
from app.models.workout import WorkoutSession, SessionExercise, SetRecord, FeedbackEvent
from app.models.achievement import Achievement, UserAchievement
from app.schemas.workout import WorkoutSessionCreate

def check_and_unlock_achievements(db: Session, user_id: int):
    # Total workouts
    total_sessions = db.query(WorkoutSession).filter(WorkoutSession.user_id == user_id, WorkoutSession.status == "completed").count()
    
    # Total reps
    sessions = db.query(WorkoutSession).filter(WorkoutSession.user_id == user_id, WorkoutSession.status == "completed").all()
    total_reps = sum(s.total_reps for s in sessions)
    
    # Check unlocked IDs
    unlocked_achievement_ids = set(
        ua.achievement_id for ua in db.query(UserAchievement).filter(UserAchievement.user_id == user_id).all()
    )

    all_achievements = db.query(Achievement).all()
    for ach in all_achievements:
        if ach.id in unlocked_achievement_ids:
            continue
        unlocked = False
        if ach.code == "first_workout" and total_sessions >= 1:
            unlocked = True
        elif ach.code == "five_workouts" and total_sessions >= 5:
            unlocked = True
        elif ach.code == "ten_workouts" and total_sessions >= 10:
            unlocked = True
        elif ach.code == "reps_50" and total_reps >= 50:
            unlocked = True
        elif ach.code == "reps_100" and total_reps >= 100:
            unlocked = True
        elif ach.code == "reps_500" and total_reps >= 500:
            unlocked = True
        elif ach.code == "form_master_90":
            if any(s.average_form_score >= 90.0 for s in sessions):
                unlocked = True

        if unlocked:
            user_ach = UserAchievement(
                user_id=user_id,
                achievement_id=ach.id,
                unlocked_at=datetime.datetime.now(datetime.timezone.utc)
            )
            db.add(user_ach)
    db.commit()

def create_workout_session(db: Session, user_id: int, session_data: WorkoutSessionCreate) -> WorkoutSession:
    db_session = WorkoutSession(
        user_id=user_id,
        plan_id=session_data.plan_id,
        exercise_id=session_data.exercise_id,
        session_title=session_data.session_title or "Form Workout",
        session_type=session_data.session_type or "plan",
        status=session_data.status or "completed",
        started_at=session_data.started_at,
        ended_at=session_data.ended_at,
        duration_seconds=session_data.duration_seconds,
        total_reps=session_data.total_reps,
        total_sets=session_data.total_sets,
        estimated_calories=session_data.estimated_calories,
        average_form_score=session_data.average_form_score,
        form_breakdown_json=session_data.form_breakdown or {}
    )
    db.add(db_session)
    db.commit()
    db.refresh(db_session)

    # Session exercises
    for se in session_data.session_exercises:
        db_se = SessionExercise(
            session_id=db_session.id,
            exercise_id=se.exercise_id,
            order_index=se.order_index,
            completed_sets=se.completed_sets,
            completed_reps=se.completed_reps,
            target_sets=se.target_sets,
            target_reps=se.target_reps,
            average_form_score=se.average_form_score
        )
        db.add(db_se)
        db.commit()
        db.refresh(db_se)

        for sr in se.sets:
            db_sr = SetRecord(
                session_exercise_id=db_se.id,
                set_number=sr.set_number,
                reps=sr.reps,
                duration_seconds=sr.duration_seconds,
                form_score=sr.form_score,
                feedback_log_json=sr.feedback_log or []
            )
            db.add(db_sr)

    # Feedback events
    if session_data.feedback_events:
        for fe in session_data.feedback_events:
            db_fe = FeedbackEvent(
                session_id=db_session.id,
                exercise_id=fe.exercise_id,
                timestamp_offset_seconds=fe.timestamp_offset_seconds,
                category=fe.category,
                message=fe.message,
                joint_measured=fe.joint_measured,
                measured_value=fe.measured_value
            )
            db.add(db_fe)

    db.commit()
    db.refresh(db_session)

    # Check and award achievements based on real database records
    check_and_unlock_achievements(db, user_id)

    return db_session

def get_user_sessions(db: Session, user_id: int, limit: int = 50) -> List[WorkoutSession]:
    return db.query(WorkoutSession).filter(
        WorkoutSession.user_id == user_id
    ).order_by(WorkoutSession.started_at.desc()).limit(limit).all()

def get_session_by_id(db: Session, session_id: int, user_id: int) -> Optional[WorkoutSession]:
    return db.query(WorkoutSession).filter(
        WorkoutSession.id == session_id,
        WorkoutSession.user_id == user_id
    ).first()
