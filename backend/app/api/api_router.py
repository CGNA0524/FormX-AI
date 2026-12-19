from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, exercises, workouts, analytics, achievements, ai, pose

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users & Profiles"])
api_router.include_router(exercises.router, prefix="/exercises", tags=["Exercises"])
api_router.include_router(workouts.router, prefix="/workouts", tags=["Workouts & Sessions"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics & Streaks"])
api_router.include_router(achievements.router, prefix="/achievements", tags=["Achievements"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI Biomechanics Summaries"])
api_router.include_router(pose.router, prefix="/pose", tags=["Pose Detection"])
