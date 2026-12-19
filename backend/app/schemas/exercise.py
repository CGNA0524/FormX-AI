from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any

class CommonMistake(BaseModel):
    mistake: str
    correction: str

class ExerciseBase(BaseModel):
    slug: str
    name: str
    thumbnail_url: Optional[str] = None
    description: str
    target_muscle_groups: List[str]
    difficulty: str
    equipment: str
    instructions: List[str]
    starting_position: str
    movement_phases: List[str]
    common_mistakes: List[Dict[str, str]]
    relevant_landmarks: List[str]
    camera_positioning: str
    angle_criteria: Optional[Dict[str, Any]] = None

class ExerciseResponse(ExerciseBase):
    id: int
    model_config = ConfigDict(from_attributes=True)
