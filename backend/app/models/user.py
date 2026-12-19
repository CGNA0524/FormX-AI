import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True, default="")
    is_active = Column(Boolean, default=True)
    is_guest = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc), onupdate=lambda: datetime.datetime.now(datetime.timezone.utc))

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    notifications = relationship("NotificationPreferences", back_populates="user", uselist=False, cascade="all, delete-orphan")
    sessions = relationship("WorkoutSession", back_populates="user", cascade="all, delete-orphan")
    achievements = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    fitness_goal = Column(String, default="General Fitness")  # Weight Loss, Strength, Muscle Building, General Fitness, Mobility
    experience_level = Column(String, default="Beginner")     # Beginner, Intermediate, Advanced
    workout_duration_pref = Column(Integer, default=20)       # minutes (e.g. 15, 20, 30, 45)
    preferred_days = Column(JSON, default=lambda: ["Mon", "Wed", "Fri"])
    height_cm = Column(Float, nullable=True, default=175.0)
    weight_kg = Column(Float, nullable=True, default=70.0)
    avatar_url = Column(String, nullable=True, default="")
    updated_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc), onupdate=lambda: datetime.datetime.now(datetime.timezone.utc))

    user = relationship("User", back_populates="profile")

class NotificationPreferences(Base):
    __tablename__ = "notification_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    workout_reminders = Column(Boolean, default=True)
    scheduled_reminders = Column(Boolean, default=True)
    activity_reminders = Column(Boolean, default=True)
    streak_reminders = Column(Boolean, default=True)
    reminder_time = Column(String, default="08:00")

    user = relationship("User", back_populates="notifications")
