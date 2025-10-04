"""
OTP-related Pydantic schemas.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, validator
from ..models.otp import OTPType, OTPAlgorithm


class OTPSecretBase(BaseModel):
    """Base OTP secret schema."""
    name: str
    otp_type: OTPType = OTPType.TOTP
    algorithm: OTPAlgorithm = OTPAlgorithm.SHA1
    digits: int = 6
    period: Optional[int] = 30  # For TOTP
    counter: Optional[int] = 0  # For HOTP
    issuer: Optional[str] = None
    
    @validator('digits')
    def validate_digits(cls, v):
        if v not in [6, 7, 8]:
            raise ValueError('Digits must be 6, 7, or 8')
        return v
    
    @validator('period')
    def validate_period(cls, v, values):
        if v is not None and v < 15:
            raise ValueError('Period must be at least 15 seconds')
        return v


class OTPSecretCreate(OTPSecretBase):
    """Schema for OTP secret creation."""
    secret_key: Optional[str] = None  # If not provided, will be generated


class OTPSecretUpdate(BaseModel):
    """Schema for OTP secret updates."""
    name: Optional[str] = None
    algorithm: Optional[OTPAlgorithm] = None
    digits: Optional[int] = None
    period: Optional[int] = None
    issuer: Optional[str] = None
    is_active: Optional[bool] = None
    
    @validator('digits')
    def validate_digits(cls, v):
        if v is not None and v not in [6, 7, 8]:
            raise ValueError('Digits must be 6, 7, or 8')
        return v
    
    @validator('period')
    def validate_period(cls, v):
        if v is not None and v < 15:
            raise ValueError('Period must be at least 15 seconds')
        return v


class OTPSecretResponse(OTPSecretBase):
    """Schema for OTP secret response."""
    id: int
    user_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class OTPSecretWithQR(OTPSecretResponse):
    """Schema for OTP secret with QR code data."""
    qr_code_data: str


class OTPGenerateRequest(BaseModel):
    """Schema for OTP generation request."""
    secret_id: int


class OTPGenerateResponse(BaseModel):
    """Schema for OTP generation response."""
    otp_code: str
    secret_name: str
    expires_at: Optional[datetime] = None
    remaining_seconds: Optional[int] = None


class OTPValidateRequest(BaseModel):
    """Schema for OTP validation request."""
    secret_id: int
    otp_code: str
    
    @validator('otp_code')
    def validate_otp_code(cls, v):
        if not v.isdigit():
            raise ValueError('OTP code must contain only digits')
        if len(v) < 6 or len(v) > 8:
            raise ValueError('OTP code must be 6-8 digits long')
        return v


class OTPValidateResponse(BaseModel):
    """Schema for OTP validation response."""
    is_valid: bool
    secret_name: str
    message: str
    timestamp: datetime


class OTPValidationAttemptResponse(BaseModel):
    """Schema for OTP validation attempt response."""
    id: int
    secret_id: int
    otp_code: str
    is_valid: bool
    ip_address: Optional[str] = None
    timestamp: datetime
    failure_reason: Optional[str] = None
    
    class Config:
        from_attributes = True

