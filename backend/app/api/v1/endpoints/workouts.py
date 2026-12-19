from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.workout import (
    WorkoutPlanResponse,
    WorkoutSessionCreate,
    WorkoutSessionResponse
)
from app.services.exercise_service import get_workout_plans, get_workout_plan_by_slug
from app.services.workout_service import (
    create_workout_session,
    get_user_sessions,
    get_session_by_id
)
from app.services.recommendation_service import get_personalized_recommendations

router = APIRouter()

@router.get("/plans", response_model=List[WorkoutPlanResponse])
def list_plans(difficulty: Optional[str] = None, db: Session = Depends(get_db)):
    return get_workout_plans(db, difficulty=difficulty)

@router.get("/plans/{slug}", response_model=WorkoutPlanResponse)
def get_plan(slug: str, db: Session = Depends(get_db)):
    plan = get_workout_plan_by_slug(db, slug)
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workout plan not found")
    return plan

@router.get("/recommendations")
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_personalized_recommendations(db, current_user.id)

@router.post("/sessions", response_model=WorkoutSessionResponse, status_code=status.HTTP_201_CREATED)
def record_session(
    session_data: WorkoutSessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = create_workout_session(db, current_user.id, session_data)
    return session

@router.get("/sessions", response_model=List[WorkoutSessionResponse])
def get_history(
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_user_sessions(db, current_user.id, limit=limit)

@router.get("/sessions/{session_id}", response_model=WorkoutSessionResponse)
def get_session_detail(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = get_session_by_id(db, session_id, current_user.id)
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Workout session not found")
    return session
