from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.api.deps import get_current_user
from app.models.user import User, UserProfile, NotificationPreferences
from app.schemas.user import (
    UserResponse,
    UserProfileUpdate,
    UserProfileResponse,
    NotificationPreferencesBase,
    NotificationPreferencesResponse
)

router = APIRouter()

@router.get("/profile", response_model=UserProfileResponse)
def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.put("/profile", response_model=UserProfileResponse)
def update_profile(
    profile_in: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)

    if profile_in.fitness_goal is not None:
        profile.fitness_goal = profile_in.fitness_goal
    if profile_in.experience_level is not None:
        profile.experience_level = profile_in.experience_level
    if profile_in.workout_duration_pref is not None:
        profile.workout_duration_pref = profile_in.workout_duration_pref
    if profile_in.preferred_days is not None:
        profile.preferred_days = profile_in.preferred_days
    if profile_in.height_cm is not None:
        profile.height_cm = profile_in.height_cm
    if profile_in.weight_kg is not None:
        profile.weight_kg = profile_in.weight_kg
    if profile_in.avatar_url is not None:
        profile.avatar_url = profile_in.avatar_url

    db.commit()
    db.refresh(profile)
    return profile

@router.get("/notifications", response_model=NotificationPreferencesResponse)
def get_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    notif = db.query(NotificationPreferences).filter(NotificationPreferences.user_id == current_user.id).first()
    if not notif:
        notif = NotificationPreferences(user_id=current_user.id)
        db.add(notif)
        db.commit()
        db.refresh(notif)
    return notif

@router.put("/notifications", response_model=NotificationPreferencesResponse)
def update_notifications(
    notif_in: NotificationPreferencesBase,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notif = db.query(NotificationPreferences).filter(NotificationPreferences.user_id == current_user.id).first()
    if not notif:
        notif = NotificationPreferences(user_id=current_user.id)
        db.add(notif)

    if notif_in.workout_reminders is not None:
        notif.workout_reminders = notif_in.workout_reminders
    if notif_in.scheduled_reminders is not None:
        notif.scheduled_reminders = notif_in.scheduled_reminders
    if notif_in.activity_reminders is not None:
        notif.activity_reminders = notif_in.activity_reminders
    if notif_in.streak_reminders is not None:
        notif.streak_reminders = notif_in.streak_reminders
    if notif_in.reminder_time is not None:
        notif.reminder_time = notif_in.reminder_time

    db.commit()
    db.refresh(notif)
    return notif
