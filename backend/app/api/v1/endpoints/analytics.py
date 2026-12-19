from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.analytics import AnalyticsOverview
from app.services.analytics_service import get_analytics_overview

router = APIRouter()

@router.get("/overview", response_model=AnalyticsOverview)
def get_user_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_analytics_overview(db, current_user.id)
