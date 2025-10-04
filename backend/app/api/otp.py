"""
OTP API routes for generation, validation, and management.
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Request, Query
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..models.user import User
from ..models.otp import OTPSecret, OTPValidationAttempt
from ..schemas.otp import (
    OTPSecretCreate, OTPSecretUpdate, OTPSecretResponse, OTPSecretWithQR,
    OTPGenerateRequest, OTPGenerateResponse, OTPValidateRequest, OTPValidateResponse,
    OTPValidationAttemptResponse
)
from ..services.otp_service import OTPService
from .dependencies import get_current_active_user, get_current_admin_user

router = APIRouter(prefix="/otp", tags=["otp"])


@router.post("/secrets", response_model=OTPSecretWithQR, status_code=status.HTTP_201_CREATED)
def create_otp_secret(
    secret_create: OTPSecretCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a new OTP secret for the current user."""
    # Generate secret key if not provided
    if not secret_create.secret_key:
        secret_create.secret_key = OTPService.generate_secret_key()
    
    # Create OTP secret
    db_secret = OTPSecret(
        user_id=current_user.id,
        name=secret_create.name,
        secret_key=secret_create.secret_key,
        otp_type=secret_create.otp_type,
        algorithm=secret_create.algorithm,
        digits=secret_create.digits,
        period=secret_create.period,
        counter=secret_create.counter,
        issuer=secret_create.issuer
    )
    db.add(db_secret)
    db.commit()
    db.refresh(db_secret)
    
    # Generate QR code - use email if available, otherwise use username
    user_identifier = current_user.email if current_user.email else current_user.username
    qr_code_data = OTPService.generate_qr_code(db_secret, user_identifier)
    
    return OTPSecretWithQR(
        **db_secret.__dict__,
        qr_code_data=qr_code_data
    )


@router.get("/secrets", response_model=List[OTPSecretResponse])
def get_user_otp_secrets(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all OTP secrets for the current user."""
    secrets = db.query(OTPSecret).filter(
        OTPSecret.user_id == current_user.id,
        OTPSecret.is_active == True
    ).all()
    return secrets


@router.get("/secrets/{secret_id}", response_model=OTPSecretResponse)
def get_otp_secret(
    secret_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get a specific OTP secret."""
    secret = db.query(OTPSecret).filter(
        OTPSecret.id == secret_id,
        OTPSecret.user_id == current_user.id
    ).first()
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP secret not found"
        )
    
    return secret


@router.put("/secrets/{secret_id}", response_model=OTPSecretResponse)
def update_otp_secret(
    secret_id: int,
    secret_update: OTPSecretUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update an OTP secret."""
    secret = db.query(OTPSecret).filter(
        OTPSecret.id == secret_id,
        OTPSecret.user_id == current_user.id
    ).first()
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP secret not found"
        )
    
    update_data = secret_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(secret, field, value)
    
    db.commit()
    db.refresh(secret)
    return secret


@router.delete("/secrets/{secret_id}")
def delete_otp_secret(
    secret_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete an OTP secret."""
    secret = db.query(OTPSecret).filter(
        OTPSecret.id == secret_id,
        OTPSecret.user_id == current_user.id
    ).first()
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP secret not found"
        )
    
    db.delete(secret)
    db.commit()
    return {"message": "OTP secret deleted successfully"}


@router.post("/generate", response_model=OTPGenerateResponse)
def generate_otp(
    generate_request: OTPGenerateRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Generate an OTP for a specific secret."""
    secret = db.query(OTPSecret).filter(
        OTPSecret.id == generate_request.secret_id,
        OTPSecret.user_id == current_user.id,
        OTPSecret.is_active == True
    ).first()
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP secret not found"
        )
    
    otp_code, expires_at, remaining_seconds = OTPService.generate_otp(secret)
    
    return OTPGenerateResponse(
        otp_code=otp_code,
        secret_name=secret.name,
        expires_at=expires_at,
        remaining_seconds=remaining_seconds
    )


@router.post("/validate", response_model=OTPValidateResponse)
def validate_otp(
    validate_request: OTPValidateRequest,
    request: Request,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Validate an OTP code."""
    secret = db.query(OTPSecret).filter(
        OTPSecret.id == validate_request.secret_id,
        OTPSecret.user_id == current_user.id,
        OTPSecret.is_active == True
    ).first()
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP secret not found"
        )
    
    # Get client information
    ip_address = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    
    # Validate OTP
    is_valid, message = OTPService.validate_otp(
        db, secret, validate_request.otp_code, ip_address, user_agent
    )
    
    return OTPValidateResponse(
        is_valid=is_valid,
        secret_name=secret.name,
        message=message,
        timestamp=secret.updated_at
    )


@router.get("/secrets/{secret_id}/attempts", response_model=List[OTPValidationAttemptResponse])
def get_validation_attempts(
    secret_id: int,
    limit: int = Query(50, ge=1, le=1000, description="Number of attempts to return"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get validation attempts for a specific secret."""
    # Verify secret belongs to user
    secret = db.query(OTPSecret).filter(
        OTPSecret.id == secret_id,
        OTPSecret.user_id == current_user.id
    ).first()
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP secret not found"
        )
    
    attempts = OTPService.get_validation_attempts(db, secret_id, limit)
    return attempts


@router.get("/secrets/{secret_id}/qr", response_model=OTPSecretWithQR)
def get_otp_secret_qr(
    secret_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get QR code for an OTP secret."""
    secret = db.query(OTPSecret).filter(
        OTPSecret.id == secret_id,
        OTPSecret.user_id == current_user.id
    ).first()
    
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="OTP secret not found"
        )
    
    # Generate QR code
    qr_code_data = OTPService.generate_qr_code(secret, current_user.email)
    
    return OTPSecretWithQR(
        **secret.__dict__,
        qr_code_data=qr_code_data
    )


# Admin endpoints
@router.get("/admin/secrets", response_model=List[OTPSecretResponse])
def get_all_otp_secrets(
    skip: int = Query(0, ge=0, description="Number of secrets to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Number of secrets to return"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get all OTP secrets (admin only)."""
    secrets = db.query(OTPSecret).offset(skip).limit(limit).all()
    return secrets


@router.get("/admin/attempts", response_model=List[OTPValidationAttemptResponse])
def get_all_validation_attempts(
    skip: int = Query(0, ge=0, description="Number of attempts to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Number of attempts to return"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Get all validation attempts (admin only)."""
    attempts = db.query(OTPValidationAttempt).offset(skip).limit(limit).all()
    return attempts

