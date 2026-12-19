from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List
import datetime

class UserProfileBase(BaseModel):
    fitness_goal: Optional[str] = "General Fitness"
    experience_level: Optional[str] = "Beginner"
    workout_duration_pref: Optional[int] = 20
    preferred_days: Optional[List[str]] = ["Mon", "Wed", "Fri"]
    height_cm: Optional[float] = 175.0
    weight_kg: Optional[float] = 70.0
    avatar_url: Optional[str] = ""

class UserProfileUpdate(UserProfileBase):
    pass

class UserProfileResponse(UserProfileBase):
    id: int
    user_id: int
    updated_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

class NotificationPreferencesBase(BaseModel):
    workout_reminders: Optional[bool] = True
    scheduled_reminders: Optional[bool] = True
    activity_reminders: Optional[bool] = True
    streak_reminders: Optional[bool] = True
    reminder_time: Optional[str] = "08:00"

class NotificationPreferencesResponse(NotificationPreferencesBase):
    id: int
    user_id: int
    model_config = ConfigDict(from_attributes=True)

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    is_active: bool
    is_guest: bool
    created_at: datetime.datetime
    profile: Optional[UserProfileResponse] = None
    notifications: Optional[NotificationPreferencesResponse] = None
    model_config = ConfigDict(from_attributes=True)
