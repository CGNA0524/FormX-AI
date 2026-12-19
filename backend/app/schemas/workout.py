from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
import datetime
from app.schemas.exercise import ExerciseResponse

class WorkoutPlanExerciseResponse(BaseModel):
    id: int
    plan_id: int
    exercise_id: int
    order_index: int
    target_sets: int
    target_reps: int
    rest_seconds: int
    exercise: Optional[ExerciseResponse] = None
    model_config = ConfigDict(from_attributes=True)

class WorkoutPlanResponse(BaseModel):
    id: int
    slug: str
    title: str
    subtitle: Optional[str] = None
    description: str
    difficulty: str
    estimated_duration_mins: int
    target_muscles: List[str]
    tags: List[str]
    is_featured: bool
    card_color: str
    exercises: List[WorkoutPlanExerciseResponse] = []
    model_config = ConfigDict(from_attributes=True)

class SetRecordCreate(BaseModel):
    set_number: int
    reps: int
    duration_seconds: int
    form_score: float
    feedback_log: Optional[List[Dict[str, Any]]] = []

class SessionExerciseCreate(BaseModel):
    exercise_id: int
    order_index: int
    completed_sets: int
    completed_reps: int
    target_sets: int
    target_reps: int
    average_form_score: float
    sets: List[SetRecordCreate] = []

class FeedbackEventCreate(BaseModel):
    exercise_id: Optional[int] = None
    timestamp_offset_seconds: float
    category: str
    message: str
    joint_measured: Optional[str] = None
    measured_value: Optional[float] = None

class WorkoutSessionCreate(BaseModel):
    plan_id: Optional[int] = None
    exercise_id: Optional[int] = None
    session_title: Optional[str] = "Form Workout"
    session_type: Optional[str] = "plan"
    status: Optional[str] = "completed"
    started_at: datetime.datetime
    ended_at: datetime.datetime
    duration_seconds: int
    total_reps: int
    total_sets: int
    estimated_calories: float
    average_form_score: float
    form_breakdown: Optional[Dict[str, Any]] = {}
    session_exercises: List[SessionExerciseCreate] = []
    feedback_events: Optional[List[FeedbackEventCreate]] = []

class SetRecordResponse(BaseModel):
    id: int
    set_number: int
    reps: int
    duration_seconds: int
    form_score: float
    feedback_log_json: Optional[List[Dict[str, Any]]] = []
    model_config = ConfigDict(from_attributes=True)

class SessionExerciseResponse(BaseModel):
    id: int
    exercise_id: int
    order_index: int
    completed_sets: int
    completed_reps: int
    target_sets: int
    target_reps: int
    average_form_score: float
    exercise: Optional[ExerciseResponse] = None
    set_records: List[SetRecordResponse] = []
    model_config = ConfigDict(from_attributes=True)

class WorkoutSessionResponse(BaseModel):
    id: int
    user_id: int
    plan_id: Optional[int] = None
    exercise_id: Optional[int] = None
    session_title: str
    session_type: str
    status: str
    started_at: datetime.datetime
    ended_at: datetime.datetime
    duration_seconds: int
    total_reps: int
    total_sets: int
    estimated_calories: float
    average_form_score: float
    form_breakdown_json: Optional[Dict[str, Any]] = {}
    ai_summary: Optional[str] = None
    session_exercises: List[SessionExerciseResponse] = []
    model_config = ConfigDict(from_attributes=True)
