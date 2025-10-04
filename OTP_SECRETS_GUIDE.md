# OTP Secrets Management Guide

## Overview

This guide explains the OTP (One-Time Password) secrets management system that works for both normal users and guest users. The system supports TOTP (Time-based) and HOTP (Counter-based) OTP generation with full CRUD operations.

## Features

### 🔐 **For Normal Users**
- Full OTP secret management (Create, Read, Update, Delete)
- TOTP and HOTP support
- QR code generation for easy setup
- Real-time OTP generation with countdown timers
- Secret key masking and copying
- Email-based QR code generation

### 👤 **For Guest Users**
- Same OTP functionality as normal users
- Username-based QR code generation (fallback when no email)
- Temporary secrets (lost on logout)
- Guest mode indicators in UI
- Option to upgrade to permanent account

## Backend Implementation

### Database Schema
```sql
-- OTP Secrets Table
CREATE TABLE otp_secrets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    secret_key TEXT NOT NULL,
    otp_type ENUM('TOTP', 'HOTP') NOT NULL,
    algorithm ENUM('SHA1', 'SHA256', 'SHA512') NOT NULL,
    digits INTEGER NOT NULL DEFAULT 6,
    period INTEGER DEFAULT 30,  -- For TOTP
    counter INTEGER DEFAULT 0,  -- For HOTP
    issuer VARCHAR(255),
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### API Endpoints

#### OTP Secrets Management
```http
# Create OTP Secret
POST /api/otp/secrets
Authorization: Bearer <token>
Content-Type: application/json

{
    "name": "My Bank Account",
    "otp_type": "TOTP",
    "algorithm": "SHA1",
    "digits": 6,
    "period": 30,
    "issuer": "My Bank"
}
```

```http
# Get User's OTP Secrets
GET /api/otp/secrets
Authorization: Bearer <token>
```

```http
# Update OTP Secret
PUT /api/otp/secrets/{secret_id}
Authorization: Bearer <token>
Content-Type: application/json

{
    "name": "Updated Name",
    "is_active": true
}
```

```http
# Delete OTP Secret
DELETE /api/otp/secrets/{secret_id}
Authorization: Bearer <token>
```

#### OTP Generation and Validation
```http
# Generate OTP
POST /api/otp/generate
Authorization: Bearer <token>
Content-Type: application/json

{
    "secret_id": 1
}
```

```http
# Validate OTP
POST /api/otp/validate
Authorization: Bearer <token>
Content-Type: application/json

{
    "secret_id": 1,
    "otp_code": "123456"
}
```

### Guest User Enhancements

#### QR Code Generation Fix
```python
# Before (would fail for guest users)
qr_code_data = OTPService.generate_qr_code(db_secret, current_user.email)

# After (works for both user types)
user_identifier = current_user.email if current_user.email else current_user.username
qr_code_data = OTPService.generate_qr_code(db_secret, user_identifier)
```

## Frontend Implementation

### Components Created

#### 1. OTP Secrets Page (`/dashboard/secrets`)
- **Features:**
  - List all user's OTP secrets
  - Create new secrets with form
  - Edit existing secrets
  - Delete secrets with confirmation
  - Generate OTP codes
  - Show/hide secret keys
  - Copy to clipboard functionality
  - QR code display
  - Guest user notifications

#### 2. OTP Secret Form Component
- **Features:**
  - Create and edit OTP secrets
  - Support for TOTP and HOTP
  - Advanced settings (algorithm, digits, period, counter)
  - Form validation
  - Modal interface

#### 3. OTP Generator Component
- **Features:**
  - Real-time OTP generation
  - Countdown timer for TOTP
  - Copy to clipboard
  - Secret information display
  - Auto-refresh for TOTP

### User Interface Features

#### Dashboard Integration
```typescript
// Navigation includes OTP Secrets
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Shield },
  { name: 'OTP Secrets', href: '/dashboard/secrets', icon: Key },
  { name: 'Profile', href: '/dashboard/profile', icon: User },
];
```

#### Guest User Indicators
```typescript
// Guest mode indicator
{user?.is_guest && (
  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
    Guest Mode
  </span>
)}
```

#### Secret Management UI
```typescript
// Secret actions
<button onClick={() => setGeneratingSecret(secret)} title="Generate OTP">
  <Play className="h-4 w-4" />
</button>
<button onClick={() => setShowQR(showQR === secret.id ? null : secret.id)} title="Show QR Code">
  <QrCode className="h-4 w-4" />
</button>
<button onClick={() => setEditingSecret(secret)} title="Edit">
  <Edit className="h-4 w-4" />
</button>
<button onClick={() => handleDeleteSecret(secret.id)} title="Delete">
  <Trash2 className="h-4 w-4" />
</button>
```

## Usage Examples

### Creating an OTP Secret

#### 1. Via Frontend
1. Navigate to `/dashboard/secrets`
2. Click "Add Secret"
3. Fill in the form:
   - **Name**: "My Bank Account"
   - **Type**: TOTP or HOTP
   - **Issuer**: "My Bank" (optional)
   - **Advanced**: Algorithm, digits, period/counter
4. Click "Create"

#### 2. Via API
```bash
curl -X POST http://localhost:8000/api/otp/secrets \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Bank Account",
    "otp_type": "TOTP",
    "algorithm": "SHA1",
    "digits": 6,
    "period": 30,
    "issuer": "My Bank"
  }'
```

### Generating OTP Codes

#### 1. Via Frontend
1. Go to OTP Secrets page
2. Click the "Play" button next to any secret
3. View the generated OTP code
4. Copy to clipboard if needed

#### 2. Via API
```bash
curl -X POST http://localhost:8000/api/otp/generate \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{"secret_id": 1}'
```

### Guest User Workflow

#### 1. Guest Login
```bash
curl -X POST http://localhost:8000/api/auth/guest-login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "guest_user",
    "full_name": "Guest User"
  }'
```

#### 2. Create OTP Secret as Guest
```bash
curl -X POST http://localhost:8000/api/otp/secrets \
  -H "Authorization: Bearer <guest-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Guest Test Secret",
    "otp_type": "TOTP",
    "algorithm": "SHA1",
    "digits": 6
  }'
```

## Testing

### Automated Testing
Run the test script to verify functionality:

```bash
cd backend
python test_otp_functionality.py
```

This tests:
- ✅ Guest user OTP secret creation
- ✅ Normal user OTP secret creation  
- ✅ TOTP generation and validation
- ✅ HOTP generation
- ✅ Secret management for both user types
- ✅ QR code generation (with fallback for guest users)

### Manual Testing

#### 1. Test Guest User Flow
1. Go to login page
2. Click "Quick Guest Login" or "Choose Guest Username"
3. Navigate to OTP Secrets
4. Create a new secret
5. Generate OTP codes
6. Verify guest mode indicators

#### 2. Test Normal User Flow
1. Register a new account
2. Login with credentials
3. Navigate to OTP Secrets
4. Create multiple secrets (TOTP and HOTP)
5. Test all CRUD operations
6. Generate and validate OTP codes

## Security Considerations

### For Guest Users
- **Temporary Data**: Secrets are lost on logout
- **No Persistence**: No permanent storage
- **Session-based**: Tied to current session only
- **Upgrade Path**: Easy migration to permanent account

### For Normal Users
- **Persistent Storage**: Secrets saved permanently
- **User Association**: Tied to user account
- **Backup Options**: Can be exported/imported
- **Account Recovery**: Survives logout/login

### General Security
- **Secret Masking**: Keys hidden by default
- **Copy Protection**: Secure clipboard operations
- **Session Management**: Proper token handling
- **Input Validation**: All inputs validated

## Troubleshooting

### Common Issues

#### 1. QR Code Generation Fails
- **Cause**: Guest user without email
- **Fix**: System automatically uses username as fallback

#### 2. OTP Generation Fails
- **Cause**: Invalid secret or expired token
- **Fix**: Check secret exists and user is authenticated

#### 3. Guest User Can't Create Secrets
- **Cause**: Authentication issues
- **Fix**: Ensure guest login was successful

### Debug Commands
```bash
# Check database for OTP secrets
sqlite3 otp_microservice.db "SELECT * FROM otp_secrets;"

# Check user types
sqlite3 otp_microservice.db "SELECT id, username, email, is_guest FROM users;"

# Check validation attempts
sqlite3 otp_microservice.db "SELECT * FROM otp_validation_attempts;"
```

## Future Enhancements

### Planned Features
- **Bulk Operations**: Import/export multiple secrets
- **Secret Sharing**: Share secrets between users
- **Advanced Analytics**: Usage statistics and reports
- **Mobile App**: Native mobile application
- **Offline Support**: Work without internet connection
- **Backup/Restore**: Cloud backup integration

### API Improvements
- **Rate Limiting**: Prevent abuse
- **Audit Logging**: Track all operations
- **Webhooks**: Real-time notifications
- **Batch Operations**: Multiple operations in one request

## Conclusion

The OTP secrets management system provides a comprehensive solution for both normal users and guest users. It supports all standard OTP types (TOTP/HOTP) with full CRUD operations, real-time generation, and secure management. The system is designed to be user-friendly while maintaining security best practices.

Key benefits:
- ✅ **Universal Access**: Works for both user types
- ✅ **Full Functionality**: Complete OTP management
- ✅ **User-Friendly**: Intuitive interface
- ✅ **Secure**: Proper security measures
- ✅ **Extensible**: Easy to add new features
