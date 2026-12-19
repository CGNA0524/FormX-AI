from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.exercise import Exercise
from app.models.workout import WorkoutPlan, WorkoutPlanExercise

def get_exercises(db: Session, category: Optional[str] = None, difficulty: Optional[str] = None) -> List[Exercise]:
    query = db.query(Exercise)
    if difficulty:
        query = query.filter(Exercise.difficulty == difficulty)
    return query.all()

def get_exercise_by_slug(db: Session, slug: str) -> Optional[Exercise]:
    return db.query(Exercise).filter(Exercise.slug == slug).first()

def get_exercise_by_id(db: Session, exercise_id: int) -> Optional[Exercise]:
    return db.query(Exercise).filter(Exercise.id == exercise_id).first()

def get_workout_plans(db: Session, difficulty: Optional[str] = None) -> List[WorkoutPlan]:
    query = db.query(WorkoutPlan)
    if difficulty:
        query = query.filter(WorkoutPlan.difficulty == difficulty)
    return query.all()

def get_workout_plan_by_slug(db: Session, slug: str) -> Optional[WorkoutPlan]:
    return db.query(WorkoutPlan).filter(WorkoutPlan.slug == slug).first()
