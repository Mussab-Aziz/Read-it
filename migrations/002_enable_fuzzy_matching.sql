-- Migration: Enable pg_trgm extension for fuzzy text matching
-- Date: 2026-04-28
-- Purpose: Support fuzzy metadata matching for author names and book titles
-- Note: This extension provides SIMILARITY function for string similarity calculations

-- Enable the pg_trgm extension (required for SIMILARITY function)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create trigram index for faster similarity searches on author_name
CREATE INDEX IF NOT EXISTS idx_books_author_name_trgm ON books USING GIST (author_name gist_trgm_ops);

-- Optional: Create trigram index on title for future title-based searches
CREATE INDEX IF NOT EXISTS idx_books_title_trgm ON books USING GIST (title gist_trgm_ops);
