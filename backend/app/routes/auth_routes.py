from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from app.database import get_db
from app.models import User
from app.schemas import RegisterRequest, LoginRequest
from app.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

# Swagger OAuth2 login ke liye token endpoint
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/token"
)


# --------------------------------------------------
# AUTHENTICATION: CURRENT USER
# --------------------------------------------------

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    user_id = decode_access_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = db.query(User).filter(
        User.id == user_id,
        User.is_active == True
    ).first()

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive"
        )

    return user

def get_active_subscription_user(
    user=Depends(get_current_user)
):
    now = datetime.now(timezone.utc)

    # Paid subscription check
    if user.subscription_status == "active":
        if user.subscription_end_date is not None:
            end_date = user.subscription_end_date

            if end_date.tzinfo is None:
                end_date = end_date.replace(tzinfo=timezone.utc)

            if end_date > now:
                return user

        raise HTTPException(
            status_code=403,
            detail={
                "code": "SUBSCRIPTION_EXPIRED",
                "message": "Your subscription has expired. Please renew your plan."
            }
        )

    # Free trial check
    if user.subscription_status == "trial":
        if user.trial_end_date is not None:
            trial_end = user.trial_end_date

            if trial_end.tzinfo is None:
                trial_end = trial_end.replace(tzinfo=timezone.utc)

            if trial_end > now:
                return user

        raise HTTPException(
            status_code=403,
            detail={
                "code": "TRIAL_EXPIRED",
                "message": "Your 15-day free trial has expired. Please subscribe to continue."
            }
        )

    raise HTTPException(
        status_code=403,
        detail={
            "code": "SUBSCRIPTION_REQUIRED",
            "message": "Please subscribe to access this feature."
        }
    )


# --------------------------------------------------
# REGISTER
# --------------------------------------------------

@router.post("/register")
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = data.email.strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    trial_start = datetime.now(timezone.utc)
    trial_end = trial_start + timedelta(days=15)

    user = User(
        full_name=data.full_name.strip(),
        email=email,
        phone=data.phone,
        password_hash=hash_password(data.password),

        trial_start_date=trial_start,
        trial_end_date=trial_end,
        subscription_status="trial",
        subscription_plan=None
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)

    return {
        "message": "Registration successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "subscription_status": user.subscription_status,
            "trial_start_date": user.trial_start_date.isoformat(),
            "trial_end_date": user.trial_end_date.isoformat()
        }
    }


# --------------------------------------------------
# JSON LOGIN (Frontend ke liye)
# --------------------------------------------------

@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive"
        )

    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone
        }
    }


# --------------------------------------------------
# OAUTH2 LOGIN (Swagger Authorize ke liye)
# --------------------------------------------------

@router.post("/token")
def oauth2_login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    # OAuth2 mein username field aati hai.
    # Hum username field mein email use karenge.
    email = form_data.username.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        form_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive"
        )

    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# --------------------------------------------------
# GET CURRENT PROFILE
# --------------------------------------------------

@router.get("/me")
def get_profile(
    user=Depends(get_current_user)
):
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone
    }

# --------------------------------------------------
# GET SUBSCRIPTION STATUS
# --------------------------------------------------

@router.get("/subscription")
def get_subscription_status(
    user=Depends(get_current_user)
):
    now = datetime.now(timezone.utc)

    trial_end = user.trial_end_date
    subscription_end = user.subscription_end_date

    # SQLite se aane wali naive datetime ko UTC-aware banana
    if trial_end is not None and trial_end.tzinfo is None:
        trial_end = trial_end.replace(tzinfo=timezone.utc)

    if subscription_end is not None and subscription_end.tzinfo is None:
        subscription_end = subscription_end.replace(tzinfo=timezone.utc)

    days_remaining = 0
    expiry_date = None

    if user.subscription_status == "trial" and trial_end:
        expiry_date = trial_end
        days_remaining = max(0, (trial_end - now).days)

    elif user.subscription_status == "active" and subscription_end:
        expiry_date = subscription_end
        days_remaining = max(0, (subscription_end - now).days)

    is_access_active = (
        user.subscription_status == "trial" and trial_end is not None and trial_end > now
    ) or (
        user.subscription_status == "active"
        and subscription_end is not None
        and subscription_end > now
    )

    return {
        "subscription_status": user.subscription_status,
        "subscription_plan": user.subscription_plan,
        "trial_start_date": (
            user.trial_start_date.isoformat()
            if user.trial_start_date else None
        ),
        "trial_end_date": (
            user.trial_end_date.isoformat()
            if user.trial_end_date else None
        ),
        "subscription_start_date": (
            user.subscription_start_date.isoformat()
            if user.subscription_start_date else None
        ),
        "subscription_end_date": (
            user.subscription_end_date.isoformat()
            if user.subscription_end_date else None
        ),
        "days_remaining": days_remaining,
        "is_access_active": is_access_active,
        "expiry_date": expiry_date.isoformat() if expiry_date else None
    }