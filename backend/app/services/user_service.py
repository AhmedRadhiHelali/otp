"""
User service for authentication and user management.
"""

from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from ..models.user import User
from ..schemas.user import UserCreate, UserUpdate
from ..core.security import get_password_hash, verify_password


class UserService:
    """Service class for user operations."""
    
    @staticmethod
    def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
        """Get user by ID."""
        return db.query(User).filter(User.id == user_id).first()
    
    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[User]:
        """Get user by email."""
        return db.query(User).filter(User.email == email).first()
    
    @staticmethod
    def get_user_by_username(db: Session, username: str) -> Optional[User]:
        """Get user by username."""
        return db.query(User).filter(User.username == username).first()
    
    @staticmethod
    def create_user(db: Session, user_create: UserCreate) -> User:
        """Create a new user."""
        password = get_password_hash(user_create.password) if user_create.password else None
        db_user = User(
            email=user_create.email,
            username=user_create.username,
            full_name=user_create.full_name,
            password=password,
            is_guest=user_create.is_guest
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user
    
    @staticmethod
    def update_user(db: Session, user_id: int, user_update: UserUpdate) -> Optional[User]:
        """Update user information."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return None
        
        update_data = user_update.model_dump(exclude_unset=True)
        if "password" in update_data:
            update_data["password"] = get_password_hash(update_data["password"])
        
        for field, value in update_data.items():
            setattr(user, field, value)
        
        user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(user)
        return user
    
    @staticmethod
    def authenticate_user(db: Session, username: str, password: str) -> Optional[User]:
        """Authenticate user with username and password."""
        user = UserService.get_user_by_username(db, username)
        if not user:
            return None
        
        # For guest users, no password verification needed
        if user.is_guest:
            user.last_login = datetime.utcnow()
            db.commit()
            return user
        
        # For regular users, verify password
        if not user.password or not verify_password(password, user.password):
            return None
        
        # Update last login
        user.last_login = datetime.utcnow()
        db.commit()
        
        return user
    
    @staticmethod
    def deactivate_user(db: Session, user_id: int) -> bool:
        """Deactivate a user."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return False
        
        user.is_active = False
        user.updated_at = datetime.utcnow()
        db.commit()
        return True
    
    @staticmethod
    def activate_user(db: Session, user_id: int) -> bool:
        """Activate a user."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return False
        
        user.is_active = True
        user.updated_at = datetime.utcnow()
        db.commit()
        return True
    
    @staticmethod
    def make_admin(db: Session, user_id: int) -> bool:
        """Make a user an admin."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return False
        
        user.is_admin = True
        user.updated_at = datetime.utcnow()
        db.commit()
        return True
    
    @staticmethod
    def remove_admin(db: Session, user_id: int) -> bool:
        """Remove admin privileges from a user."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return False
        
        user.is_admin = False
        user.updated_at = datetime.utcnow()
        db.commit()
        return True
    
    @staticmethod
    def get_all_users(db: Session, skip: int = 0, limit: int = 100) -> list:
        """Get all users with pagination."""
        return db.query(User).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_active_users(db: Session, skip: int = 0, limit: int = 100) -> list:
        """Get active users with pagination."""
        return db.query(User).filter(User.is_active == True).offset(skip).limit(limit).all()
    
    @staticmethod
    def create_guest_user(db: Session, username: str, full_name: Optional[str] = None) -> User:
        """Create a guest user."""
        # Check if username already exists
        if UserService.get_user_by_username(db, username):
            # If guest user exists, return it
            return UserService.get_user_by_username(db, username)
        
        db_user = User(
            username=username,
            full_name=full_name,
            is_guest=True,
            is_active=True
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user

