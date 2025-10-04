#!/usr/bin/env python3
"""
Migration script to update the database schema for the new authentication system.
This script handles the transition from hashed passwords to plain text passwords
and adds guest user functionality.
"""

import sqlite3
import os
from pathlib import Path

def migrate_database():
    """Migrate the database to support the new authentication system."""
    
    # Database file path
    db_path = "otp_microservice.db"
    
    if not os.path.exists(db_path):
        print("Database file not found. Creating new database...")
        return
    
    print("Starting database migration...")
    
    # Connect to the database
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check if the old hashed_password column exists
        cursor.execute("PRAGMA table_info(users)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'hashed_password' in columns:
            print("Found hashed_password column. Migrating to new schema...")
            
            # Create a backup of the users table
            cursor.execute("CREATE TABLE users_backup AS SELECT * FROM users")
            print("Created backup table: users_backup")
            
            # Drop the old users table
            cursor.execute("DROP TABLE users")
            print("Dropped old users table")
            
            # Create the new users table with updated schema
            cursor.execute("""
                CREATE TABLE users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email VARCHAR(255),
                    username VARCHAR(100) NOT NULL UNIQUE,
                    password VARCHAR(255),
                    full_name VARCHAR(255),
                    is_active BOOLEAN DEFAULT 1,
                    is_admin BOOLEAN DEFAULT 0,
                    is_guest BOOLEAN DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    last_login DATETIME
                )
            """)
            print("Created new users table with updated schema")
            
            # Migrate data from backup
            cursor.execute("""
                INSERT INTO users (
                    id, email, username, password, full_name, is_active, is_admin, 
                    created_at, updated_at, last_login
                )
                SELECT 
                    id, email, username, hashed_password, full_name, is_active, is_admin,
                    created_at, updated_at, last_login
                FROM users_backup
            """)
            print("Migrated data from backup table")
            
            # Drop the backup table
            cursor.execute("DROP TABLE users_backup")
            print("Dropped backup table")
            
        else:
            print("No hashed_password column found. Checking if migration is needed...")
            
            # Check if is_guest column exists
            if 'is_guest' not in columns:
                print("Adding is_guest column...")
                cursor.execute("ALTER TABLE users ADD COLUMN is_guest BOOLEAN DEFAULT 0")
                print("Added is_guest column")
            
            # Check if email is nullable
            cursor.execute("PRAGMA table_info(users)")
            columns_info = cursor.fetchall()
            email_column = next((col for col in columns_info if col[1] == 'email'), None)
            
            if email_column and email_column[3] == 1:  # 1 means NOT NULL
                print("Making email column nullable...")
                # SQLite doesn't support ALTER COLUMN, so we need to recreate the table
                cursor.execute("CREATE TABLE users_new AS SELECT * FROM users")
                cursor.execute("DROP TABLE users")
                cursor.execute("""
                    CREATE TABLE users (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        email VARCHAR(255),
                        username VARCHAR(100) NOT NULL UNIQUE,
                        password VARCHAR(255),
                        full_name VARCHAR(255),
                        is_active BOOLEAN DEFAULT 1,
                        is_admin BOOLEAN DEFAULT 0,
                        is_guest BOOLEAN DEFAULT 0,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        last_login DATETIME
                    )
                """)
                cursor.execute("""
                    INSERT INTO users SELECT * FROM users_new
                """)
                cursor.execute("DROP TABLE users_new")
                print("Made email column nullable")
        
        # Create indexes
        cursor.execute("CREATE INDEX IF NOT EXISTS ix_users_id ON users (id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS ix_users_email ON users (email)")
        cursor.execute("CREATE INDEX IF NOT EXISTS ix_users_username ON users (username)")
        print("Created indexes")
        
        # Commit changes
        conn.commit()
        print("✅ Database migration completed successfully!")
        
    except Exception as e:
        print(f"❌ Migration failed: {e}")
        conn.rollback()
        raise
    finally:
        conn.close()

def verify_migration():
    """Verify that the migration was successful."""
    db_path = "otp_microservice.db"
    
    if not os.path.exists(db_path):
        print("Database file not found.")
        return False
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check table structure
        cursor.execute("PRAGMA table_info(users)")
        columns = [column[1] for column in cursor.fetchall()]
        
        required_columns = ['id', 'email', 'username', 'password', 'full_name', 
                           'is_active', 'is_admin', 'is_guest', 'created_at', 
                           'updated_at', 'last_login']
        
        missing_columns = [col for col in required_columns if col not in columns]
        
        if missing_columns:
            print(f"❌ Missing columns: {missing_columns}")
            return False
        
        # Check if we have any users
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        print(f"✅ Found {user_count} users in the database")
        
        # Check if we have any guest users
        cursor.execute("SELECT COUNT(*) FROM users WHERE is_guest = 1")
        guest_count = cursor.fetchone()[0]
        print(f"✅ Found {guest_count} guest users")
        
        return True
        
    except Exception as e:
        print(f"❌ Verification failed: {e}")
        return False
    finally:
        conn.close()

if __name__ == "__main__":
    print("🔄 OTP Microservice Database Migration")
    print("=" * 50)
    
    # Run migration
    migrate_database()
    
    print("\n🔍 Verifying migration...")
    if verify_migration():
        print("\n✅ Migration completed and verified successfully!")
        print("\nNew authentication features:")
        print("- No password restrictions")
        print("- Plain text password storage (no hashing)")
        print("- Guest user support")
        print("- Optional email for guest users")
    else:
        print("\n❌ Migration verification failed!")
