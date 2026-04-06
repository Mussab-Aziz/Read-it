-- ============================================================================
-- AUDIOBOOKS MODULE TABLES (UPDATED - Using SERIAL INTEGER instead of UUID)
-- Run this SQL script to create all audiobook-related tables in PostgreSQL
-- ============================================================================

-- Main Audiobooks Table
CREATE TABLE IF NOT EXISTS audiobooks (
    audiobook_id SERIAL PRIMARY KEY,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    uploader_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    narrator_name VARCHAR(100),
    file_url TEXT NOT NULL,
    file_size_mb DECIMAL(10, 2),
    file_format VARCHAR(50) NOT NULL,
    duration_milliseconds INTEGER NOT NULL,
    duration_seconds INTEGER NOT NULL,
    cover_image_url TEXT,
    pricing_type VARCHAR(10) NOT NULL CHECK (pricing_type IN ('free', 'paid')),
    selling_price DECIMAL(10, 2) DEFAULT 0.00,
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    is_published BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    view_count INTEGER DEFAULT 0,
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Audiobook Playback History (tracks listening progress)
CREATE TABLE IF NOT EXISTS audiobook_playback_history (
    history_id SERIAL PRIMARY KEY,
    audiobook_id INTEGER NOT NULL REFERENCES audiobooks(audiobook_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    current_position_milliseconds INTEGER DEFAULT 0,
    total_duration_milliseconds INTEGER NOT NULL,
    playback_percentage DECIMAL(5, 2) DEFAULT 0.00,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    last_played_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(audiobook_id, user_id)
);

-- Audiobook Downloads (track who downloaded what)
CREATE TABLE IF NOT EXISTS audiobook_downloads (
    download_id SERIAL PRIMARY KEY,
    audiobook_id INTEGER NOT NULL REFERENCES audiobooks(audiobook_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    download_url TEXT,
    expires_at TIMESTAMP,
    downloaded_at TIMESTAMP DEFAULT NOW(),
    completed BOOLEAN DEFAULT FALSE,
    UNIQUE(audiobook_id, user_id)
);

-- Audiobook Reviews
CREATE TABLE IF NOT EXISTS audiobook_reviews (
    review_id SERIAL PRIMARY KEY,
    audiobook_id INTEGER NOT NULL REFERENCES audiobooks(audiobook_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT CHECK (char_length(review_text) <= 1000),
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(audiobook_id, user_id)
);

-- ============================================================================
-- INDEXES (for query performance)
-- ============================================================================

-- Audiobooks Indexes
CREATE INDEX IF NOT EXISTS idx_audiobooks_book_id ON audiobooks(book_id);
CREATE INDEX IF NOT EXISTS idx_audiobooks_uploader_id ON audiobooks(uploader_id);
CREATE INDEX IF NOT EXISTS idx_audiobooks_is_published ON audiobooks(is_published);
CREATE INDEX IF NOT EXISTS idx_audiobooks_is_available ON audiobooks(is_available);
CREATE INDEX IF NOT EXISTS idx_audiobooks_pricing_type ON audiobooks(pricing_type);
CREATE INDEX IF NOT EXISTS idx_audiobooks_created_at ON audiobooks(created_at DESC);

-- Playback History Indexes
CREATE INDEX IF NOT EXISTS idx_playback_history_audiobook_id ON audiobook_playback_history(audiobook_id);
CREATE INDEX IF NOT EXISTS idx_playback_history_user_id ON audiobook_playback_history(user_id);
CREATE INDEX IF NOT EXISTS idx_playback_history_is_completed ON audiobook_playback_history(is_completed);
CREATE INDEX IF NOT EXISTS idx_playback_history_last_played ON audiobook_playback_history(last_played_at DESC);

-- Downloads Indexes
CREATE INDEX IF NOT EXISTS idx_audiobook_downloads_audiobook_id ON audiobook_downloads(audiobook_id);
CREATE INDEX IF NOT EXISTS idx_audiobook_downloads_user_id ON audiobook_downloads(user_id);
CREATE INDEX IF NOT EXISTS idx_audiobook_downloads_completed ON audiobook_downloads(completed);

-- Reviews Indexes
CREATE INDEX IF NOT EXISTS idx_audiobook_reviews_audiobook_id ON audiobook_reviews(audiobook_id);
CREATE INDEX IF NOT EXISTS idx_audiobook_reviews_user_id ON audiobook_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_audiobook_reviews_rating ON audiobook_reviews(rating DESC);

-- ============================================================================
