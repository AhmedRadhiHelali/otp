"""
OTP service for generating and validating TOTP and HOTP codes.
"""

import pyotp
import qrcode
import base64
import io
from datetime import datetime, timedelta
from typing import Optional, Tuple
from sqlalchemy.orm import Session
from ..models.otp import OTPSecret, OTPValidationAttempt, OTPType, OTPAlgorithm
from ..schemas.otp import OTPGenerateRequest, OTPValidateRequest
from ..core.config import settings


class OTPService:
    """Service class for OTP operations."""
    
    @staticmethod
    def generate_secret_key() -> str:
        """Generate a new random secret key."""
        return pyotp.random_base32()
    
    @staticmethod
    def create_totp(secret_key: str, algorithm: str = "SHA1", digits: int = 6, period: int = 30) -> pyotp.TOTP:
        """Create a TOTP object."""
        return pyotp.TOTP(
            secret_key,
            interval=period,
            digits=digits,
            digest=getattr(pyotp.totp, f"hashlib.{algorithm.lower()}", pyotp.totp.hashlib.sha1)
        )
    
    @staticmethod
    def create_hotp(secret_key: str, algorithm: str = "SHA1", digits: int = 6, counter: int = 0) -> pyotp.HOTP:
        """Create a HOTP object."""
        return pyotp.HOTP(
            secret_key,
            digits=digits,
            digest=getattr(pyotp.hotp, f"hashlib.{algorithm.lower()}", pyotp.hotp.hashlib.sha1)
        )
    
    @staticmethod
    def generate_otp(secret: OTPSecret) -> Tuple[str, Optional[datetime], Optional[int]]:
        """Generate OTP for a given secret."""
        if secret.otp_type == OTPType.TOTP:
            totp = OTPService.create_totp(
                secret.secret_key,
                secret.algorithm.value,
                secret.digits,
                secret.period or 30
            )
            otp_code = totp.now()
            # Calculate expiry time
            current_time = datetime.utcnow()
            period = secret.period or 30
            expires_at = current_time + timedelta(seconds=period - (current_time.timestamp() % period))
            remaining_seconds = int((expires_at - current_time).total_seconds())
            return otp_code, expires_at, remaining_seconds
        
        elif secret.otp_type == OTPType.HOTP:
            hotp = OTPService.create_hotp(
                secret.secret_key,
                secret.algorithm.value,
                secret.digits,
                secret.counter or 0
            )
            otp_code = hotp.at(secret.counter or 0)
            return otp_code, None, None
        
        raise ValueError(f"Unsupported OTP type: {secret.otp_type}")
    
    @staticmethod
    def validate_otp(
        db: Session,
        secret: OTPSecret,
        otp_code: str,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ) -> Tuple[bool, str]:
        """Validate an OTP code."""
        is_valid = False
        failure_reason = None
        
        try:
            if secret.otp_type == OTPType.TOTP:
                totp = OTPService.create_totp(
                    secret.secret_key,
                    secret.algorithm.value,
                    secret.digits,
                    secret.period or 30
                )
                is_valid = totp.verify(otp_code)
                if not is_valid:
                    failure_reason = "Invalid TOTP code"
            
            elif secret.otp_type == OTPType.HOTP:
                hotp = OTPService.create_hotp(
                    secret.secret_key,
                    secret.algorithm.value,
                    secret.digits,
                    secret.counter or 0
                )
                # For HOTP, we need to check a window of counters
                current_counter = secret.counter or 0
                for i in range(current_counter, current_counter + 10):  # Check next 10 counters
                    if hotp.verify(otp_code, i):
                        is_valid = True
                        # Update counter to the successful one + 1
                        secret.counter = i + 1
                        db.commit()
                        break
                
                if not is_valid:
                    failure_reason = "Invalid HOTP code"
            
            # Record validation attempt
            attempt = OTPValidationAttempt(
                secret_id=secret.id,
                otp_code=otp_code,
                is_valid=is_valid,
                ip_address=ip_address,
                user_agent=user_agent,
                failure_reason=failure_reason
            )
            db.add(attempt)
            db.commit()
            
            return is_valid, failure_reason or "Valid OTP code"
            
        except Exception as e:
            failure_reason = f"Validation error: {str(e)}"
            attempt = OTPValidationAttempt(
                secret_id=secret.id,
                otp_code=otp_code,
                is_valid=False,
                ip_address=ip_address,
                user_agent=user_agent,
                failure_reason=failure_reason
            )
            db.add(attempt)
            db.commit()
            return False, failure_reason
    
    @staticmethod
    def generate_qr_code(secret: OTPSecret, user_email: str) -> str:
        """Generate QR code data URI for OTP secret."""
        if secret.otp_type == OTPType.TOTP:
            totp = OTPService.create_totp(
                secret.secret_key,
                secret.algorithm.value,
                secret.digits,
                secret.period or 30
            )
            provisioning_uri = totp.provisioning_uri(
                name=user_email,
                issuer_name=secret.issuer or settings.APP_NAME
            )
        else:
            hotp = OTPService.create_hotp(
                secret.secret_key,
                secret.algorithm.value,
                secret.digits,
                secret.counter or 0
            )
            provisioning_uri = hotp.provisioning_uri(
                name=user_email,
                issuer_name=secret.issuer or settings.APP_NAME,
                initial_count=secret.counter or 0
            )
        
        # Generate QR code
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(provisioning_uri)
        qr.make(fit=True)
        
        # Create image
        img = qr.make_image(fill_color="black", back_color="white")
        
        # Convert to base64 data URI
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return f"data:image/png;base64,{img_str}"
    
    @staticmethod
    def get_validation_attempts(db: Session, secret_id: int, limit: int = 100) -> list:
        """Get recent validation attempts for a secret."""
        return db.query(OTPValidationAttempt)\
            .filter(OTPValidationAttempt.secret_id == secret_id)\
            .order_by(OTPValidationAttempt.timestamp.desc())\
            .limit(limit)\
            .all()

