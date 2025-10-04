-- Initial database setup for OTP Microservice
-- This script runs when the PostgreSQL container is first created

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create custom types
DO $$ BEGIN
    CREATE TYPE otp_type_enum AS ENUM ('TOTP', 'HOTP');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE otp_algorithm_enum AS ENUM ('SHA1', 'SHA256', 'SHA512');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create indexes for better performance
-- These will be created by SQLAlchemy, but we can add custom ones here if needed

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE otp_microservice TO otp_user;

