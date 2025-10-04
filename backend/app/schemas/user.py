"""
User-related Pydantic schemas.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr
from ..models.user import User


class UserBase(BaseModel):
    """Base user schema."""
    email: Optional[EmailStr] = None  # Made optional for guest users
    username: str
    full_name: Optional[str] = None


class UserCreate(UserBase):
    """Schema for user creation."""
    password: Optional[str] = None  # Made optional for guest users
    is_guest: bool = False  # New field for guest users


class UserUpdate(BaseModel):
    """Schema for user updates."""
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    password: Optional[str] = None


class UserResponse(UserBase):
    """Schema for user response."""
    id: int
    is_active: bool
    is_admin: bool
    is_guest: bool  # New field for guest users
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime] = None
    
    model_config = {"from_attributes": True}


class UserInDB(UserResponse):
    """Schema for user in database (includes password)."""
    password: Optional[str] = None  # Changed from hashed_password


class Token(BaseModel):
    """Token response schema."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class TokenData(BaseModel):
    """Token data schema."""
    user_id: Optional[int] = None
    username: Optional[str] = None


class LoginRequest(BaseModel):
    """Login request schema."""
    username: str
    password: str


class RefreshTokenRequest(BaseModel):
    """Refresh token request schema."""
    refresh_token: str


class GuestLoginRequest(BaseModel):
    """Guest login request schema."""
    username: str
    full_name: Optional[str] = None

