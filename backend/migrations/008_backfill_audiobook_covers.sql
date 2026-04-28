-- Migration: Backfill audiobook covers from linked books
-- Description: Updates existing audiobooks with cover_image_url from their associated books
-- Run: psql -d read_it -f migrations/008_backfill_audiobook_covers.sql

-- Backfill audiobook covers from their linked books
UPDATE audiobooks
SET cover_image_url = books.cover_image_url
FROM books
WHERE audiobooks.book_id = books.book_id
AND audiobooks.cover_image_url IS NULL
AND books.cover_image_url IS NOT NULL;

-- Log the result
SELECT COUNT(*) as updated_count FROM audiobooks WHERE cover_image_url IS NOT NULL;
