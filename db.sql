CREATE TABLE users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

    -- Basic account info
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),

    -- Only authors:
    pen_name VARCHAR(100),

    -- Login + security
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('reader', 'author')),
    
    -- Password reset
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP,
    
    -- Account status
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE genres (
    genre_id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO genres (name) VALUES
('Fiction'),
('Novel'),
('Narrative'),
('Historical Fiction'),
('Non-fiction'),
('Mystery'),
('Horror'),
('Children''s Literature'),
('Thriller'),
('Sci-Fi'),
('Romantic'),
('History'),
('Poetry'),
('Biography'),
('Crime'),
('Autobiography'),
('Cookbook'),
('Philosophy'),
('Self-Help'),
('Art'),
('Travel'),
('Religion'),
('Science');

CREATE TABLE user_genres (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    genre_id INT NOT NULL REFERENCES genres(genre_id) ON DELETE CASCADE,

    UNIQUE(user_id, genre_id)
);

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_user_genres_user_id ON user_genres(user_id);

ALTER TABLE users
ADD CONSTRAINT users_phone_unique UNIQUE (phone);

-- ============================================
-- MIGRATION: Password Reset Feature (Dec 2025)
-- ============================================
-- **ACTION REQUIRED**: Run the following in pgAdmin to add password reset columns
-- (Only needed if table already exists. Skip if creating fresh database)
-- ============================================

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;

-- Verify columns were added (optional check):
-- SELECT column_name, data_type 
-- FROM information_schema.columns 
-- WHERE table_name = 'users' 
-- AND column_name IN ('reset_token', 'reset_token_expiry');

-- ============================================
-- MIGRATION: Clear Old Reset Tokens (Dec 2025)
-- ============================================
-- **ACTION REQUIRED**: Run this in pgAdmin to clear old hex tokens
-- This is needed because we changed from long hex strings to 6-digit codes
-- ============================================

UPDATE users 
SET reset_token = NULL, 
    reset_token_expiry = NULL
WHERE reset_token IS NOT NULL;

-- Verify tokens were cleared:
-- SELECT email, reset_token, reset_token_expiry 
-- FROM users 
-- WHERE reset_token IS NOT NULL;

-- ============================================
-- ACCOUNT CLOSURE FEATURE (Dec 2025)
-- ============================================
-- **NO MIGRATION REQUIRED**
-- The 'is_active' column already exists in the users table.
-- 
-- Account Deactivation:
--   - Sets is_active = FALSE
--   - User can reactivate by logging in within 30 days
--   - After 30 days, data should be permanently deleted (implement cron job separately)
--
-- Account Deletion:
--   - Permanently deletes user record
--   - CASCADE constraints handle related data in user_genres table
--   - This action cannot be undone
-- ============================================
