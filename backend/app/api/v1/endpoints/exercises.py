from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.schemas.exercise import ExerciseResponse
from app.services.exercise_service import get_exercises, get_exercise_by_slug, get_exercise_by_id

router = APIRouter()

@router.get("", response_model=List[ExerciseResponse])
def list_exercises(
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    db: Session = Depends(get_db)
):
    return get_exercises(db, category=category, difficulty=difficulty)

@router.get("/{slug}", response_model=ExerciseResponse)
def get_exercise(slug: str, db: Session = Depends(get_db)):
    exercise = get_exercise_by_slug(db, slug)
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercise not found")
    return exercise
