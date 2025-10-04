"""
Configuration settings for the OTP Microservice application.
"""

import os
from typing import Optional
from pydantic_settings import BaseSettings
from pydantic import validator


class Settings(BaseSettings):
    """Application settings with environment variable support."""
    
    # Application
    APP_NAME: str = "OTP Microservice"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    
    # Security
    SECRET_KEY: str = "development-secret-key-for-local-testing-only-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Database
    DATABASE_URL: str = "sqlite:///./otp_microservice.db"
    
    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:8000"
    
    # OTP Settings
    DEFAULT_OTP_LENGTH: int = 6
    DEFAULT_OTP_ALGORITHM: str = "SHA1"
    DEFAULT_OTP_PERIOD: int = 30  # TOTP period in seconds
    DEFAULT_OTP_COUNTER: int = 0  # HOTP initial counter
    
    # Rate limiting
    RATE_LIMIT_PER_MINUTE: int = 60
    
    # Logging
    LOG_LEVEL: str = "INFO"
    
    @validator("DATABASE_URL", pre=True)
    def assemble_db_connection(cls, v: Optional[str], values: dict) -> str:
        """Assemble database URL from environment variables if not provided."""
        if isinstance(v, str) and v:
            return v
        
        # Try to build from individual components
        db_user = os.getenv("DB_USER", "otp_user")
        db_password = os.getenv("DB_PASSWORD", "otp_password")
        db_host = os.getenv("DB_HOST", "localhost")
        db_port = os.getenv("DB_PORT", "5432")
        db_name = os.getenv("DB_NAME", "otp_microservice")
        
        return f"postgresql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"
    
    @validator("SECRET_KEY", pre=True)
    def validate_secret_key(cls, v: str) -> str:
        """Validate that secret key is set and has minimum length."""
        # Allow development key for local testing
        if not v or v == "your-secret-key-change-in-production":
            import warnings
            warnings.warn("Using default development SECRET_KEY. Change this in production!", UserWarning)
            return "development-secret-key-for-local-testing-only-32-chars"
        
        if len(v) < 32:
            raise ValueError("SECRET_KEY must be at least 32 characters long")
        return v
    
    @validator("ALLOWED_ORIGINS", pre=True)
    def parse_allowed_origins(cls, v) -> str:
        """Parse comma-separated origins string into list."""
        if isinstance(v, list):
            return ",".join(v)
        return v
    
    def get_allowed_origins_list(self) -> list:
        """Get ALLOWED_ORIGINS as a list."""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings instance
settings = Settings()

