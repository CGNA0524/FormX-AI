from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.ai import AISummaryRequest, AISummaryResponse
from app.services.ai_service import generate_ai_summary

router = APIRouter()

@router.post("/summary", response_model=AISummaryResponse)
async def create_workout_summary(
    data: AISummaryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    summary = await generate_ai_summary(data)
    return summary
