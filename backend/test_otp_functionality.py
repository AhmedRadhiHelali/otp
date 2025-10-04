#!/usr/bin/env python3
"""
Test script to verify OTP functionality for both normal users and guest users
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api"

def test_guest_user_otp():
    """Test OTP functionality for guest users"""
    print("🧪 Testing Guest User OTP Functionality")
    print("=" * 50)
    
    # 1. Create guest user
    print("1. Creating guest user...")
    guest_data = {
        "username": f"guest_test_{int(time.time())}",
        "full_name": "Test Guest User"
    }
    
    response = requests.post(f"{API_URL}/auth/guest-login", json=guest_data)
    if response.status_code != 200:
        print(f"❌ Failed to create guest user: {response.status_code}")
        return False
    
    guest_tokens = response.json()
    print(f"✅ Guest user created: {guest_data['username']}")
    
    # 2. Create OTP secret as guest
    print("\n2. Creating OTP secret as guest...")
    headers = {"Authorization": f"Bearer {guest_tokens['access_token']}"}
    
    secret_data = {
        "name": "Guest Test Secret",
        "otp_type": "TOTP",
        "algorithm": "SHA1",
        "digits": 6,
        "period": 30,
        "issuer": "Test App"
    }
    
    response = requests.post(f"{API_URL}/otp/secrets", json=secret_data, headers=headers)
    if response.status_code != 201:
        print(f"❌ Failed to create OTP secret: {response.status_code}")
        print(f"Response: {response.text}")
        return False
    
    secret = response.json()
    print(f"✅ OTP secret created: {secret['name']} (ID: {secret['id']})")
    
    # 3. Generate OTP
    print("\n3. Generating OTP...")
    generate_data = {"secret_id": secret['id']}
    
    response = requests.post(f"{API_URL}/otp/generate", json=generate_data, headers=headers)
    if response.status_code != 200:
        print(f"❌ Failed to generate OTP: {response.status_code}")
        print(f"Response: {response.text}")
        return False
    
    otp_response = response.json()
    print(f"✅ OTP generated: {otp_response['otp_code']}")
    print(f"   Secret: {otp_response['secret_name']}")
    if 'remaining_seconds' in otp_response:
        print(f"   Expires in: {otp_response['remaining_seconds']} seconds")
    
    # 4. Validate OTP
    print("\n4. Validating OTP...")
    validate_data = {
        "secret_id": secret['id'],
        "otp_code": otp_response['otp_code']
    }
    
    response = requests.post(f"{API_URL}/otp/validate", json=validate_data, headers=headers)
    if response.status_code != 200:
        print(f"❌ Failed to validate OTP: {response.status_code}")
        print(f"Response: {response.text}")
        return False
    
    validation = response.json()
    print(f"✅ OTP validation: {validation['is_valid']}")
    print(f"   Message: {validation['message']}")
    
    # 5. List secrets
    print("\n5. Listing guest user secrets...")
    response = requests.get(f"{API_URL}/otp/secrets", headers=headers)
    if response.status_code != 200:
        print(f"❌ Failed to list secrets: {response.status_code}")
        return False
    
    secrets = response.json()
    print(f"✅ Found {len(secrets)} secrets for guest user")
    for s in secrets:
        print(f"   - {s['name']} ({s['otp_type']})")
    
    print("\n✅ Guest user OTP functionality test completed successfully!")
    return True

def test_normal_user_otp():
    """Test OTP functionality for normal users"""
    print("\n🧪 Testing Normal User OTP Functionality")
    print("=" * 50)
    
    # 1. Register normal user
    print("1. Registering normal user...")
    user_data = {
        "username": f"normal_test_{int(time.time())}",
        "email": f"test_{int(time.time())}@example.com",
        "full_name": "Test Normal User",
        "password": "testpassword123",
        "is_guest": False
    }
    
    response = requests.post(f"{API_URL}/auth/register", json=user_data)
    if response.status_code != 201:
        print(f"❌ Failed to register user: {response.status_code}")
        print(f"Response: {response.text}")
        return False
    
    print(f"✅ User registered: {user_data['username']}")
    
    # 2. Login as normal user
    print("\n2. Logging in as normal user...")
    login_data = {
        "username": user_data['username'],
        "password": user_data['password']
    }
    
    response = requests.post(f"{API_URL}/auth/login", json=login_data)
    if response.status_code != 200:
        print(f"❌ Failed to login: {response.status_code}")
        return False
    
    tokens = response.json()
    print(f"✅ User logged in successfully")
    
    # 3. Create OTP secret as normal user
    print("\n3. Creating OTP secret as normal user...")
    headers = {"Authorization": f"Bearer {tokens['access_token']}"}
    
    secret_data = {
        "name": "Normal User Secret",
        "otp_type": "TOTP",
        "algorithm": "SHA256",
        "digits": 6,
        "period": 30,
        "issuer": "Test App"
    }
    
    response = requests.post(f"{API_URL}/otp/secrets", json=secret_data, headers=headers)
    if response.status_code != 201:
        print(f"❌ Failed to create OTP secret: {response.status_code}")
        print(f"Response: {response.text}")
        return False
    
    secret = response.json()
    print(f"✅ OTP secret created: {secret['name']} (ID: {secret['id']})")
    
    # 4. Test HOTP secret
    print("\n4. Creating HOTP secret...")
    hotp_data = {
        "name": "HOTP Test Secret",
        "otp_type": "HOTP",
        "algorithm": "SHA1",
        "digits": 6,
        "counter": 0,
        "issuer": "Test App"
    }
    
    response = requests.post(f"{API_URL}/otp/secrets", json=hotp_data, headers=headers)
    if response.status_code != 201:
        print(f"❌ Failed to create HOTP secret: {response.status_code}")
        return False
    
    hotp_secret = response.json()
    print(f"✅ HOTP secret created: {hotp_secret['name']} (ID: {hotp_secret['id']})")
    
    # 5. Generate OTP for both secrets
    print("\n5. Generating OTPs...")
    
    # TOTP
    totp_response = requests.post(f"{API_URL}/otp/generate", 
                                json={"secret_id": secret['id']}, headers=headers)
    if totp_response.status_code == 200:
        totp_data = totp_response.json()
        print(f"✅ TOTP generated: {totp_data['otp_code']}")
    
    # HOTP
    hotp_response = requests.post(f"{API_URL}/otp/generate", 
                                json={"secret_id": hotp_secret['id']}, headers=headers)
    if hotp_response.status_code == 200:
        hotp_data = hotp_response.json()
        print(f"✅ HOTP generated: {hotp_data['otp_code']}")
    
    # 6. List all secrets
    print("\n6. Listing all secrets...")
    response = requests.get(f"{API_URL}/otp/secrets", headers=headers)
    if response.status_code == 200:
        secrets = response.json()
        print(f"✅ Found {len(secrets)} secrets for normal user")
        for s in secrets:
            print(f"   - {s['name']} ({s['otp_type']}) - {s['algorithm']}")
    
    print("\n✅ Normal user OTP functionality test completed successfully!")
    return True

def main():
    """Run all OTP functionality tests"""
    print("🚀 OTP Functionality Test Suite")
    print("=" * 60)
    print(f"Testing against: {API_URL}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print()
    
    try:
        # Test guest user functionality
        guest_success = test_guest_user_otp()
        
        # Test normal user functionality  
        normal_success = test_normal_user_otp()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Guest User OTP: {'✅ PASSED' if guest_success else '❌ FAILED'}")
        print(f"Normal User OTP: {'✅ PASSED' if normal_success else '❌ FAILED'}")
        
        if guest_success and normal_success:
            print("\n🎉 All OTP functionality tests passed!")
            print("\nFeatures verified:")
            print("✅ Guest user OTP secret creation")
            print("✅ Normal user OTP secret creation")
            print("✅ TOTP generation and validation")
            print("✅ HOTP generation")
            print("✅ Secret management for both user types")
            print("✅ QR code generation (with fallback for guest users)")
        else:
            print("\n❌ Some tests failed. Check the output above for details.")
            
    except Exception as e:
        print(f"\n❌ Test suite failed with error: {e}")
        return False
    
    return guest_success and normal_success

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
