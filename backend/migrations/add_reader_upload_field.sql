-- Migration to add is_reader_upload field to books table
-- Run this migration after the initial database setup

ALTER TABLE books 
ADD COLUMN IF NOT EXISTS is_reader_upload BOOLEAN DEFAULT FALSE;

-- Update existing books to have is_reader_upload as false if not set
UPDATE books 
SET is_reader_upload = FALSE 
WHERE is_reader_upload IS NULL;
