"""
OTP-related models for secret storage and validation tracking.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
from ..core.database import Base
import enum


class OTPType(str, enum.Enum):
    """OTP type enumeration."""
    TOTP = "TOTP"
    HOTP = "HOTP"


class OTPAlgorithm(str, enum.Enum):
    """OTP algorithm enumeration."""
    SHA1 = "SHA1"
    SHA256 = "SHA256"
    SHA512 = "SHA512"


class OTPSecret(Base):
    """OTP secret model for storing user OTP secrets."""
    
    __tablename__ = "otp_secrets"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(255), nullable=False)  # User-friendly name for the secret
    secret_key = Column(Text, nullable=False)  # Base32 encoded secret
    otp_type = Column(Enum(OTPType), nullable=False, default=OTPType.TOTP)
    algorithm = Column(Enum(OTPAlgorithm), nullable=False, default=OTPAlgorithm.SHA1)
    digits = Column(Integer, nullable=False, default=6)
    period = Column(Integer, nullable=True, default=30)  # For TOTP, in seconds
    counter = Column(Integer, nullable=True, default=0)  # For HOTP
    issuer = Column(String(255), nullable=True)  # Service provider
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="otp_secrets")
    validation_attempts = relationship("OTPValidationAttempt", back_populates="secret", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<OTPSecret(id={self.id}, name='{self.name}', type='{self.otp_type}')>"


class OTPValidationAttempt(Base):
    """Model for tracking OTP validation attempts (for analytics and security)."""
    
    __tablename__ = "otp_validation_attempts"
    
    id = Column(Integer, primary_key=True, index=True)
    secret_id = Column(Integer, ForeignKey("otp_secrets.id"), nullable=False)
    otp_code = Column(String(10), nullable=False)  # The attempted OTP code
    is_valid = Column(Boolean, nullable=False)
    ip_address = Column(String(45), nullable=True)  # IPv4 or IPv6
    user_agent = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    failure_reason = Column(String(255), nullable=True)  # Why validation failed
    
    # Relationships
    secret = relationship("OTPSecret", back_populates="validation_attempts")
    
    def __repr__(self):
        return f"<OTPValidationAttempt(id={self.id}, valid={self.is_valid}, timestamp='{self.timestamp}')>"

