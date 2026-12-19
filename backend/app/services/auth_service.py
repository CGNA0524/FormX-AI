from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user import User, UserProfile, NotificationPreferences
from app.schemas.auth import UserRegister, UserLogin
from app.core.security import verify_password, get_password_hash, create_access_token

def register_user(db: Session, user_in: UserRegister) -> User:
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )
    
    hashed_password = get_password_hash(user_in.password)
    user = User(
        email=user_in.email,
        hashed_password=hashed_password,
        full_name=user_in.full_name or "Fitness Athlete",
        is_guest=user_in.is_guest or False,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Initialize profile and notifications
    profile = UserProfile(user_id=user.id)
    notifications = NotificationPreferences(user_id=user.id)
    db.add(profile)
    db.add(notifications)
    db.commit()
    db.refresh(user)
    return user

def authenticate_user(db: Session, login_in: UserLogin) -> User:
    user = db.query(User).filter(User.email == login_in.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
    if not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User account is inactive."
        )
    return user
