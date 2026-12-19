from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any

class DailyActivityItem(BaseModel):
    day: str  # "Mon", "Tue", etc.
    date_str: str  # "2026-11-30"
    minutes: int
    workouts_count: int
    reps_count: int
    avg_form_score: float

class ExercisePerformanceItem(BaseModel):
    exercise_name: str
    slug: str
    total_reps: int
    total_sets: int
    avg_form_score: float
    best_reps_single_set: int

class PersonalBestItem(BaseModel):
    category: str
    value: str
    subtitle: str
    date_achieved: Optional[str] = None

class FormScoreTrendItem(BaseModel):
    session_id: int
    date_str: str
    form_score: float
    exercise_name: str

class AnalyticsOverview(BaseModel):
    total_workouts: int
    total_minutes: int
    total_reps: int
    estimated_calories_total: float
    current_streak_days: int
    weekly_minutes: int
    monthly_minutes: int
    average_form_score: float
    weekly_breakdown: List[DailyActivityItem]
    exercise_performance: List[ExercisePerformanceItem]
    form_score_trends: List[FormScoreTrendItem]
    personal_bests: List[PersonalBestItem]

class AchievementResponse(BaseModel):
    id: int
    code: str
    title: str
    description: str
    icon_name: str
    category: str
    threshold: int
    badge_color: str
    unlocked: bool = False
    unlocked_at: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)
