-- Migration: Add content_hash column to books table for duplicate detection
-- Date: 2026-04-28
-- Purpose: Enable perfect duplicate detection using SHA-256 hash of book manuscripts

ALTER TABLE books ADD COLUMN IF NOT EXISTS content_hash VARCHAR(255) UNIQUE;

-- Index for faster duplicate lookups
CREATE INDEX IF NOT EXISTS idx_books_content_hash ON books(content_hash) WHERE content_hash IS NOT NULL;

-- Update the migration history if you have one (optional)
-- INSERT INTO migrations (name, executed_at) VALUES ('add_content_hash_to_books', NOW());
