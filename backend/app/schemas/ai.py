from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class AISummaryRequest(BaseModel):
    session_id: Optional[int] = None
    exercises: List[Dict[str, Any]]
    total_reps: int
    total_sets: int
    duration_seconds: int
    form_score: float
    feedback_messages: List[str]
    user_goal: Optional[str] = "Strength"

class AISummaryResponse(BaseModel):
    summary: str
    highlights: List[str]
    form_critique: str
    next_session_focus: str
    is_ai_generated: bool
