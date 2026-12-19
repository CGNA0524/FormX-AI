from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.auth import UserRegister, UserLogin, Token
from app.schemas.user import UserResponse
from app.services.auth_service import register_user, authenticate_user
from app.core.security import create_access_token
from app.api.deps import get_current_user
from app.models.user import User
import uuid

router = APIRouter()

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    user = register_user(db, user_in)
    access_token = create_access_token(user.id)
    return Token(
        access_token=access_token,
        token_type="bearer",
        user_id=user.id,
        email=user.email,
        full_name=user.full_name or "",
        is_guest=user.is_guest
    )

@router.post("/login", response_model=Token)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = authenticate_user(db, login_in)
    access_token = create_access_token(user.id)
    return Token(
        access_token=access_token,
        token_type="bearer",
        user_id=user.id,
        email=user.email,
        full_name=user.full_name or "",
        is_guest=user.is_guest
    )

@router.post("/guest", response_model=Token)
def guest_login(db: Session = Depends(get_db)):
    """Creates an anonymous guest session so the user can test the app without signing up immediately."""
    guest_email = f"guest_{uuid.uuid4().hex[:8]}@guest.formx.ai"
    user_in = UserRegister(
        email=guest_email,
        password=uuid.uuid4().hex,
        full_name="Guest Athlete",
        is_guest=True
    )
    user = register_user(db, user_in)
    access_token = create_access_token(user.id)
    return Token(
        access_token=access_token,
        token_type="bearer",
        user_id=user.id,
        email=user.email,
        full_name=user.full_name or "Guest Athlete",
        is_guest=True
    )

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return current_user
