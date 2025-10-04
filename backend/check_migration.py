#!/usr/bin/env python3
"""
Quick script to check if database migration is needed
"""

import sqlite3
import os

def check_migration_needed():
    """Check if database migration is needed"""
    db_path = "otp_microservice.db"
    
    if not os.path.exists(db_path):
        print("❌ Database file not found. Run the migration script first:")
        print("   python migrate_auth_changes.py")
        return True
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check if the new columns exist
        cursor.execute("PRAGMA table_info(users)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'is_guest' not in columns:
            print("❌ Migration needed. Run:")
            print("   python migrate_auth_changes.py")
            return True
        
        if 'hashed_password' in columns:
            print("❌ Old schema detected. Run migration:")
            print("   python migrate_auth_changes.py")
            return True
        
        print("✅ Database is up to date!")
        return False
        
    except Exception as e:
        print(f"❌ Error checking database: {e}")
        return True
    finally:
        conn.close()

if __name__ == "__main__":
    check_migration_needed()
