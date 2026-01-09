-- Migration: Add Social Authentication Support
-- Date: 2026-01-04

-- Add columns for social authentication to users table
ALTER TABLE users
ADD COLUMN auth_provider VARCHAR(20) DEFAULT 'local' CHECK (auth_provider IN ('local', 'google', 'facebook')),
ADD COLUMN provider_user_id VARCHAR(255),
ADD COLUMN profile_image_url_provider TEXT;

-- Make password_hash nullable (not required for social auth users)
ALTER TABLE users
ALTER COLUMN password_hash DROP NOT NULL;

-- Make phone nullable if not already (for social auth users who don't provide phone)
-- Already nullable in the original schema

-- Create unique constraint on provider + provider_user_id combination
CREATE UNIQUE INDEX idx_provider_user_id ON users(auth_provider, provider_user_id) 
WHERE provider_user_id IS NOT NULL;

-- Add index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Add index on auth_provider for filtering
CREATE INDEX idx_users_auth_provider ON users(auth_provider);

-- Update the existing users to have 'local' as their auth_provider
UPDATE users SET auth_provider = 'local' WHERE auth_provider IS NULL;

-- Comments for documentation
COMMENT ON COLUMN users.auth_provider IS 'Authentication provider: local, google, or facebook';
COMMENT ON COLUMN users.provider_user_id IS 'Unique user ID from the OAuth provider';
COMMENT ON COLUMN users.profile_image_url_provider IS 'Profile image URL from the OAuth provider';
