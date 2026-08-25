"""
FastAPI Router for Farmer Authentication, Email Verification & Profile Management.
"""

import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import User
from backend.app.services.auth_service import AuthService, get_current_user
from backend.app.services.email_service import EmailService

router = APIRouter(prefix="/api/auth", tags=["Farmer Authentication"])

TOKEN_EXPIRY_MINUTES = 30
RESET_TOKEN_EXPIRY_MINUTES = 30
RESEND_COOLDOWN_SECONDS = 60
RESET_REQUEST_COOLDOWN_SECONDS = 60
FORGOT_PASSWORD_GENERIC_MESSAGE = (
    "If an account exists for this email, a password reset link has been sent."
)

# --- Request / Response Models ---

class SignupRequest(BaseModel):
    email: EmailStr = Field(..., description="Valid farmer email address")
    full_name: str = Field(..., min_length=2, description="Farmer full name")

class LoginRequest(BaseModel):
    email: EmailStr = Field(..., description="Farmer email address")
    password: str = Field(..., description="Account password")

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    is_verified: bool
    created_at: str

class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class SignupResponse(BaseModel):
    message: str
    email: str
    is_verified: bool = False

class ResendVerificationRequest(BaseModel):
    email: EmailStr = Field(..., description="Registered farmer email address")

class VerifyAndSetPasswordRequest(BaseModel):
    token: str = Field(..., description="Cryptographic verification token")
    password: str = Field(..., min_length=6, description="New account password (minimum 6 characters)")

class ForgotPasswordRequest(BaseModel):
    email: EmailStr = Field(..., description="Registered farmer email address")

class ResetPasswordRequest(BaseModel):
    token: str = Field(..., description="Password reset token from the email link")
    new_password: str = Field(..., min_length=6, description="New account password (minimum 6 characters)")


@router.post(
    "/signup",
    response_model=SignupResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register New Farmer Account"
)
def signup(request_data: SignupRequest, db: Session = Depends(get_db)):
    email_clean = request_data.email.strip().lower()
    
    existing_user = db.query(User).filter(User.email == email_clean).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    # Temporary random password until the user verifies their email and sets a real one
    temp_random_pw = secrets.token_urlsafe(16)
    hashed_pw = AuthService.hash_password(temp_random_pw)
    
    # Generate cryptographic verification token and hash
    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
    expires_at = datetime.utcnow() + timedelta(minutes=TOKEN_EXPIRY_MINUTES)
    now = datetime.utcnow()

    new_user = User(
        email=email_clean,
        full_name=request_data.full_name.strip(),
        hashed_password=hashed_pw,
        is_verified=False,
        verification_token_hash=token_hash,
        verification_token_expires_at=expires_at,
        verification_sent_at=now,
        created_at=now
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Trigger HTML verification email
    EmailService.send_verification_email(new_user.email, new_user.full_name, raw_token)

    return {
        "message": "Account registered successfully. Please check your email inbox for the verification link.",
        "email": new_user.email,
        "is_verified": False
    }


@router.post(
    "/login",
    response_model=AuthTokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate Farmer Account"
)
def login(request_data: LoginRequest, db: Session = Depends(get_db)):
    email_clean = request_data.email.strip().lower()
    
    user = db.query(User).filter(User.email == email_clean).first()
    if not user or not AuthService.verify_password(request_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    # Restrict unverified users from gaining access tokens
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email address is not verified. Please check your email inbox for the verification link or request a new one."
        )

    token = AuthService.create_access_token(user.id, user.email)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "is_verified": user.is_verified,
            "created_at": user.created_at.isoformat() if isinstance(user.created_at, datetime) else str(user.created_at)
        }
    }


@router.post(
    "/verify-email",
    status_code=status.HTTP_200_OK,
    summary="Verify Email Token and Set Password"
)
def verify_email(
    request_data: VerifyAndSetPasswordRequest,
    db: Session = Depends(get_db)
):
    token = request_data.token
    if not token or not token.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification token is required."
        )

    token_hash = hashlib.sha256(token.strip().encode('utf-8')).hexdigest()

    user = db.query(User).filter(User.verification_token_hash == token_hash).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or unrecognized verification token."
        )

    if user.is_verified:
        return {
            "status": "already_verified",
            "message": "Your email address is already verified. You can proceed to log in."
        }

    # Check token expiration
    if user.verification_token_expires_at and datetime.utcnow() > user.verification_token_expires_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification link has expired. Please request a new verification email."
        )

    # Hash and save the new password
    user.hashed_password = AuthService.hash_password(request_data.password)
    
    # Mark user verified and invalidate token
    user.is_verified = True
    user.verification_token_hash = None
    user.verification_token_expires_at = None
    db.commit()

    return {
        "status": "success",
        "message": "Password set and email verified successfully! You can now log in to access your farmer dashboard."
    }


@router.post(
    "/resend-verification",
    status_code=status.HTTP_200_OK,
    summary="Resend Email Verification Link"
)
def resend_verification(request_data: ResendVerificationRequest, db: Session = Depends(get_db)):
    email_clean = request_data.email.strip().lower()

    user = db.query(User).filter(User.email == email_clean).first()
    if not user:
        # Prevent account enumeration
        return {
            "status": "success",
            "message": "If an account with this email exists, a verification link has been sent."
        }

    if user.is_verified:
        return {
            "status": "already_verified",
            "message": "This account is already verified. You can proceed to log in."
        }

    # Apply 60-second cooldown rate limiting
    if user.verification_sent_at:
        elapsed = (datetime.utcnow() - user.verification_sent_at).total_seconds()
        if elapsed < RESEND_COOLDOWN_SECONDS:
            remaining = int(RESEND_COOLDOWN_SECONDS - elapsed)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Please wait {remaining} seconds before requesting another verification email."
            )

    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
    expires_at = datetime.utcnow() + timedelta(minutes=TOKEN_EXPIRY_MINUTES)
    now = datetime.utcnow()

    user.verification_token_hash = token_hash
    user.verification_token_expires_at = expires_at
    user.verification_sent_at = now
    db.commit()

    EmailService.send_verification_email(user.email, user.full_name, raw_token)

    return {
        "status": "success",
        "message": "Verification email sent. Please check your inbox."
    }


@router.post(
    "/forgot-password",
    status_code=status.HTTP_200_OK,
    summary="Request Password Reset Link"
)
def forgot_password(request_data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Initiates a password reset. Always returns a generic response to prevent
    account enumeration. Only SHA-256 token hashes are persisted, never raw tokens.
    """
    email_clean = request_data.email.strip().lower()

    user = db.query(User).filter(User.email == email_clean).first()
    if not user or not user.is_verified:
        # Do not reveal whether the account exists (unverified users use the verification flow instead)
        return {
            "status": "success",
            "message": FORGOT_PASSWORD_GENERIC_MESSAGE
        }

    # Apply 60-second cooldown rate limiting to prevent mail abuse
    if user.reset_sent_at:
        elapsed = (datetime.utcnow() - user.reset_sent_at).total_seconds()
        if elapsed < RESET_REQUEST_COOLDOWN_SECONDS:
            remaining = int(RESET_REQUEST_COOLDOWN_SECONDS - elapsed)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Please wait {remaining} seconds before requesting another password reset email."
            )

    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
    expires_at = datetime.utcnow() + timedelta(minutes=RESET_TOKEN_EXPIRY_MINUTES)

    # Persist only the hash; a new request supersedes any previous reset token
    user.reset_token_hash = token_hash
    user.reset_token_expires_at = expires_at
    user.reset_sent_at = datetime.utcnow()
    db.commit()

    EmailService.send_password_reset_email(user.email, user.full_name, raw_token)

    return {
        "status": "success",
        "message": FORGOT_PASSWORD_GENERIC_MESSAGE
    }


@router.post(
    "/reset-password",
    status_code=status.HTTP_200_OK,
    summary="Reset Account Password with Token"
)
def reset_password(request_data: ResetPasswordRequest, db: Session = Depends(get_db)):
    """
    Completes a password reset using a time-limited, single-use token.
    The token is consumed on success so it cannot be reused.
    """
    token = request_data.token
    if not token or not token.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password reset token is required."
        )

    token_hash = hashlib.sha256(token.strip().encode('utf-8')).hexdigest()

    user = db.query(User).filter(User.reset_token_hash == token_hash).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or unrecognized password reset token."
        )

    if user.reset_token_expires_at and datetime.utcnow() > user.reset_token_expires_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password reset link has expired. Please request a new one."
        )

    # Hash and save the new password using the existing password hashing implementation
    user.hashed_password = AuthService.hash_password(request_data.new_password)

    # Consume the token so it cannot be reused
    user.reset_token_hash = None
    user.reset_token_expires_at = None
    db.commit()

    return {
        "status": "success",
        "message": "Your password has been updated successfully. You can now log in with your new password."
    }


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Current Authenticated User Profile"
)
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at.isoformat() if isinstance(current_user.created_at, datetime) else str(current_user.created_at)
    }
