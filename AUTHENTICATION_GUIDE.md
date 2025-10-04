# Authentication System Guide

## Overview

This document explains the new authentication system that removes password restrictions, eliminates password hashing, and adds guest login functionality. The system uses SQLite as the database.

## Key Changes

### 1. No Password Restrictions
- **Before**: Passwords were hashed using bcrypt with length restrictions
- **After**: Passwords are stored as plain text with no length or complexity requirements

### 2. Guest Login Support
- Users can now login as guests without providing email or password
- Guest users have limited functionality but can still use the OTP system
- Guest sessions are temporary and can be converted to regular accounts

### 3. Simplified User Model
- Email is now optional (for guest users)
- Password is optional (for guest users)
- Added `is_guest` boolean field to distinguish user types

## Database Schema

### Users Table Structure
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email VARCHAR(255),                    -- Optional for guest users
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255),                 -- Optional for guest users
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT 1,
    is_admin BOOLEAN DEFAULT 0,
    is_guest BOOLEAN DEFAULT 0,           -- New field for guest users
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);
```

## SQLite Database Usage

### 1. Database Configuration
The application is configured to use SQLite by default:
```python
DATABASE_URL: str = "sqlite:///./otp_microservice.db"
```

### 2. Database File Location
- **Development**: `./otp_microservice.db` (in the backend directory)
- **Production**: Can be configured via environment variables

### 3. SQLite Advantages
- **Zero Configuration**: No need to set up a separate database server
- **File-based**: Database is stored in a single file
- **Portable**: Easy to backup and move between environments
- **Fast**: Excellent performance for small to medium applications
- **ACID Compliant**: Supports transactions and data integrity

### 4. Database Operations

#### Creating Tables
```python
from app.core.database import create_tables
create_tables()  # Creates all tables defined in models
```

#### Running Migrations
```bash
cd backend
python migrate_auth_changes.py
```

#### Manual Database Queries
```python
import sqlite3

# Connect to database
conn = sqlite3.connect('otp_microservice.db')
cursor = conn.cursor()

# Query users
cursor.execute("SELECT * FROM users WHERE is_guest = 1")
guest_users = cursor.fetchall()

# Insert new user
cursor.execute("""
    INSERT INTO users (username, is_guest, is_active) 
    VALUES (?, 1, 1)
""", ('guest_user',))

conn.commit()
conn.close()
```

## API Endpoints

### Authentication Endpoints

#### 1. Regular Login
```http
POST /auth/login
Content-Type: application/json

{
    "username": "user123",
    "password": "any_password"
}
```

#### 2. Guest Login
```http
POST /auth/guest-login
Content-Type: application/json

{
    "username": "guest_user",
    "full_name": "Guest User"
}
```

#### 3. User Registration
```http
POST /auth/register
Content-Type: application/json

{
    "username": "new_user",
    "email": "user@example.com",  // Optional
    "password": "simple_password",   // Optional
    "is_guest": false
}
```

### Response Format
All authentication endpoints return JWT tokens:
```json
{
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "token_type": "bearer",
    "expires_in": 1800
}
```

## Frontend Integration

### Guest Login Implementation
```typescript
// Login as guest
const { loginAsGuest } = useAuth();

const handleGuestLogin = async () => {
    try {
        await loginAsGuest('guest_username', 'Guest User');
        // User is now logged in as guest
    } catch (error) {
        console.error('Guest login failed:', error);
    }
};
```

### Checking User Type
```typescript
const { user } = useAuth();

if (user?.is_guest) {
    // Show guest-specific UI
    console.log('User is a guest');
} else {
    // Show regular user UI
    console.log('User is a registered user');
}
```

## Security Considerations

### 1. Password Storage
- **Risk**: Passwords are stored in plain text
- **Mitigation**: This is intentional for simplified authentication
- **Recommendation**: Use only in development or trusted environments

### 2. Guest User Limitations
- Guest users have limited access to features
- Guest sessions can be time-limited
- Consider implementing session timeouts for guests

### 3. Database Security
- SQLite file should be protected with proper file permissions
- Consider encrypting the database file for production use
- Regular backups are recommended

## Migration Guide

### From Previous Version
1. **Backup your database**:
   ```bash
   cp otp_microservice.db otp_microservice.db.backup
   ```

2. **Run the migration script**:
   ```bash
   cd backend
   python migrate_auth_changes.py
   ```

3. **Verify the migration**:
   - Check that all users are preserved
   - Verify guest login functionality
   - Test regular login with existing credentials

### Database Schema Changes
- `hashed_password` → `password` (plain text)
- Added `is_guest` column
- Made `email` column nullable
- Made `password` column nullable

## Development Workflow

### 1. Starting the Application
```bash
# Backend
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Frontend
cd frontend
npm run dev
```

### 2. Database Management
```bash
# Create tables
python -c "from app.core.database import create_tables; create_tables()"

# Run migrations
python migrate_auth_changes.py

# View database
sqlite3 otp_microservice.db
```

### 3. Testing Authentication
```bash
# Test guest login
curl -X POST http://localhost:8000/auth/guest-login \
  -H "Content-Type: application/json" \
  -d '{"username": "test_guest", "full_name": "Test Guest"}'

# Test regular login
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "test_user", "password": "simple_password"}'
```

## Production Considerations

### 1. Database Backup
```bash
# Create backup
sqlite3 otp_microservice.db ".backup backup.db"

# Restore from backup
sqlite3 otp_microservice.db ".restore backup.db"
```

### 2. Performance Optimization
```sql
-- Create indexes for better performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_guest ON users(is_guest);
```

### 3. Monitoring
- Monitor database file size
- Track guest user creation rates
- Monitor authentication success/failure rates

## Troubleshooting

### Common Issues

1. **Migration Fails**
   - Check database file permissions
   - Ensure no other processes are using the database
   - Verify SQLite installation

2. **Guest Login Not Working**
   - Check if `is_guest` column exists
   - Verify API endpoint is accessible
   - Check frontend API client configuration

3. **Database Locked**
   - Close all database connections
   - Check for running processes
   - Restart the application

### Debug Commands
```bash
# Check database schema
sqlite3 otp_microservice.db ".schema users"

# Check user data
sqlite3 otp_microservice.db "SELECT * FROM users LIMIT 5;"

# Check guest users
sqlite3 otp_microservice.db "SELECT * FROM users WHERE is_guest = 1;"
```

## Conclusion

This new authentication system provides:
- Simplified password management
- Guest user support
- SQLite database integration
- Easy migration from previous versions

The system is designed for development and testing environments where security is not the primary concern, focusing instead on ease of use and rapid prototyping.
