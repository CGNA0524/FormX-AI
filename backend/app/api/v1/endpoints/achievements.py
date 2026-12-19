from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.achievement import Achievement, UserAchievement
from app.schemas.analytics import AchievementResponse

router = APIRouter()

@router.get("", response_model=List[AchievementResponse])
def get_achievements(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    all_ach = db.query(Achievement).all()
    user_unlocked = {
        ua.achievement_id: ua.unlocked_at.strftime("%b %d, %Y")
        for ua in db.query(UserAchievement).filter(UserAchievement.user_id == current_user.id).all()
    }

    result = []
    for ach in all_ach:
        is_unlocked = ach.id in user_unlocked
        unlocked_at = user_unlocked.get(ach.id)
        result.append(AchievementResponse(
            id=ach.id,
            code=ach.code,
            title=ach.title,
            description=ach.description,
            icon_name=ach.icon_name,
            category=ach.category,
            threshold=ach.threshold,
            badge_color=ach.badge_color,
            unlocked=is_unlocked,
            unlocked_at=unlocked_at
        ))
    return result
