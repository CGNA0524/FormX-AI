import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from app.database.session import Base

class WorkoutPlan(Base):
    __tablename__ = "workout_plans"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=False)
    subtitle = Column(String, nullable=True)
    description = Column(Text, nullable=False)
    difficulty = Column(String, default="Beginner")
    estimated_duration_mins = Column(Integer, default=20)
    target_muscles = Column(JSON, default=list)
    tags = Column(JSON, default=list)
    is_featured = Column(Boolean, default=False)
    card_color = Column(String, default="#C9E8F4")  # Soft pastel theme color

    # Relationships
    exercises = relationship("WorkoutPlanExercise", back_populates="plan", order_by="WorkoutPlanExercise.order_index", cascade="all, delete-orphan")
    sessions = relationship("WorkoutSession", back_populates="plan")

class WorkoutPlanExercise(Base):
    __tablename__ = "workout_plan_exercises"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("workout_plans.id", ondelete="CASCADE"), nullable=False)
    exercise_id = Column(Integer, ForeignKey("exercises.id", ondelete="CASCADE"), nullable=False)
    order_index = Column(Integer, default=0)
    target_sets = Column(Integer, default=3)
    target_reps = Column(Integer, default=10)
    rest_seconds = Column(Integer, default=45)

    plan = relationship("WorkoutPlan", back_populates="exercises")
    exercise = relationship("Exercise", back_populates="plan_exercises")

class WorkoutSession(Base):
    __tablename__ = "workout_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    plan_id = Column(Integer, ForeignKey("workout_plans.id", ondelete="SET NULL"), nullable=True)
    exercise_id = Column(Integer, ForeignKey("exercises.id", ondelete="SET NULL"), nullable=True)  # For quick single-exercise session
    session_title = Column(String, default="Form Workout")
    session_type = Column(String, default="plan")  # "plan", "single_exercise", "free_form"
    status = Column(String, default="completed")   # "in_progress", "completed", "abandoned"
    started_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc))
    ended_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc))
    duration_seconds = Column(Integer, default=0)
    total_reps = Column(Integer, default=0)
    total_sets = Column(Integer, default=0)
    estimated_calories = Column(Float, default=0.0)
    average_form_score = Column(Float, default=0.0)
    form_breakdown_json = Column(JSON, default=dict)
    ai_summary = Column(Text, nullable=True)

    user = relationship("User", back_populates="sessions")
    plan = relationship("WorkoutPlan", back_populates="sessions")
    session_exercises = relationship("SessionExercise", back_populates="session", cascade="all, delete-orphan")
    feedback_events = relationship("FeedbackEvent", back_populates="session", cascade="all, delete-orphan")

class SessionExercise(Base):
    __tablename__ = "session_exercises"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("workout_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    exercise_id = Column(Integer, ForeignKey("exercises.id", ondelete="CASCADE"), nullable=False)
    order_index = Column(Integer, default=0)
    completed_sets = Column(Integer, default=0)
    completed_reps = Column(Integer, default=0)
    target_sets = Column(Integer, default=3)
    target_reps = Column(Integer, default=10)
    average_form_score = Column(Float, default=0.0)

    session = relationship("WorkoutSession", back_populates="session_exercises")
    exercise = relationship("Exercise", back_populates="session_exercises")
    set_records = relationship("SetRecord", back_populates="session_exercise", cascade="all, delete-orphan")

class SetRecord(Base):
    __tablename__ = "set_records"

    id = Column(Integer, primary_key=True, index=True)
    session_exercise_id = Column(Integer, ForeignKey("session_exercises.id", ondelete="CASCADE"), nullable=False)
    set_number = Column(Integer, default=1)
    reps = Column(Integer, default=0)
    duration_seconds = Column(Integer, default=0)
    form_score = Column(Float, default=0.0)
    feedback_log_json = Column(JSON, default=list)

    session_exercise = relationship("SessionExercise", back_populates="set_records")

class FeedbackEvent(Base):
    __tablename__ = "feedback_events"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("workout_sessions.id", ondelete="CASCADE"), nullable=False)
    exercise_id = Column(Integer, ForeignKey("exercises.id", ondelete="CASCADE"), nullable=True)
    timestamp_offset_seconds = Column(Float, default=0.0)
    category = Column(String, default="correction")  # "positive", "correction", "positioning", "tracking"
    message = Column(String, nullable=False)
    joint_measured = Column(String, nullable=True)
    measured_value = Column(Float, nullable=True)

    session = relationship("WorkoutSession", back_populates="feedback_events")
