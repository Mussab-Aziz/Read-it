﻿-- PostgreSQL Database

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Users Table
CREATE TABLE users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    pen_name VARCHAR(100),
    profile_image_url TEXT,
    password_hash TEXT,
    role VARCHAR(20) NOT NULL CHECK (role IN ('reader', 'author')),
    auth_provider VARCHAR(20) DEFAULT 'local' CHECK (auth_provider IN ('local')),
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Genres Table
CREATE TABLE genres (
    genre_id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- User Genres (many-to-many)
CREATE TABLE user_genres (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    genre_id INT NOT NULL REFERENCES genres(genre_id) ON DELETE CASCADE,
    UNIQUE(user_id, genre_id)
);

-- Books Table
CREATE TABLE books (
    book_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    author_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    description TEXT,
    pages INTEGER,
    publisher VARCHAR(150),
    language VARCHAR(50),
    cover_image_url TEXT,
    manuscript_url TEXT,
    content_hash VARCHAR(255) UNIQUE,
    pricing_type VARCHAR(10) NOT NULL CHECK (pricing_type IN ('free', 'paid')),
    selling_price DECIMAL(10, 2) DEFAULT 0.00,
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    is_reader_upload BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    is_published BOOLEAN DEFAULT FALSE
);

-- Book Categories (many-to-many)
CREATE TABLE book_categories (
    id SERIAL PRIMARY KEY,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    category_name VARCHAR(100) NOT NULL,
    UNIQUE(book_id, category_name)
);

-- Book Tags (many-to-many)
CREATE TABLE book_tags (
    id SERIAL PRIMARY KEY,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    tag_name VARCHAR(100) NOT NULL,
    UNIQUE(book_id, tag_name)
);

-- Notifications Table
CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_book_id UUID REFERENCES books(book_id) ON DELETE CASCADE,
    related_user_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Cart Items Table
CREATE TABLE cart_items (
    cart_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    added_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, book_id)
);

-- Orders Table
CREATE TABLE orders (
    order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Order Items Table
CREATE TABLE order_items (
    order_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- User Library Table
CREATE TABLE user_library (
    library_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    acquired_at TIMESTAMP DEFAULT NOW(),
    acquisition_type VARCHAR(20) DEFAULT 'purchase' CHECK (acquisition_type IN ('purchase', 'free', 'gift')),
    UNIQUE(user_id, book_id)
);

-- Payment Methods Table
CREATE TABLE payment_methods (
    payment_method_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    stripe_customer_id VARCHAR(255),
    stripe_payment_method_id VARCHAR(255),
    card_type VARCHAR(20),
    last_four_digits VARCHAR(4),
    card_holder_name VARCHAR(100),
    expiry_month INTEGER,
    expiry_year INTEGER,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Saved Books Table
CREATE TABLE saved_books (
    saved_book_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    saved_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, book_id)
);

-- Shorts Table
CREATE TABLE shorts (
    short_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id UUID REFERENCES books(book_id) ON DELETE CASCADE,
    custom_book_title VARCHAR(255),
    quote_text TEXT NOT NULL CHECK (char_length(quote_text) <= 500),
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    ranking_score DOUBLE PRECISION DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT chk_short_book CHECK (book_id IS NOT NULL OR custom_book_title IS NOT NULL)
);

-- Short Tags (max 5 per short, enforced at app level)
CREATE TABLE short_tags (
    id SERIAL PRIMARY KEY,
    short_id UUID NOT NULL REFERENCES shorts(short_id) ON DELETE CASCADE,
    tag_name VARCHAR(50) NOT NULL,
    UNIQUE(short_id, tag_name)
);

-- Short Likes
CREATE TABLE short_likes (
    like_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    short_id UUID NOT NULL REFERENCES shorts(short_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(short_id, user_id)
);

-- Short Comments
CREATE TABLE short_comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    short_id UUID NOT NULL REFERENCES shorts(short_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    comment_text TEXT NOT NULL CHECK (char_length(comment_text) <= 500),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Short Shares
CREATE TABLE short_shares (
    share_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    short_id UUID NOT NULL REFERENCES shorts(short_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Summaries Table
CREATE TABLE summaries (
    summary_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id UUID REFERENCES books(book_id) ON DELETE CASCADE,
    custom_book_title VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT chk_summary_book CHECK (book_id IS NOT NULL OR custom_book_title IS NOT NULL)
);

-- Summary Pages Table
CREATE TABLE summary_pages (
    page_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    summary_id UUID NOT NULL REFERENCES summaries(summary_id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(summary_id, page_number)
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_user_genres_user_id ON user_genres(user_id);
CREATE INDEX idx_books_author_id ON books(author_id);
CREATE INDEX idx_books_pricing_type ON books(pricing_type);
CREATE INDEX idx_books_is_published ON books(is_published);
CREATE INDEX idx_books_content_hash ON books(content_hash);
CREATE INDEX idx_books_author_name_trgm ON books USING GIST (author_name gist_trgm_ops);
CREATE INDEX idx_books_title_trgm ON books USING GIST (title gist_trgm_ops);
CREATE INDEX idx_book_categories_book_id ON book_categories(book_id);
CREATE INDEX idx_book_tags_book_id ON book_tags(book_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX idx_cart_items_book_id ON cart_items(book_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_book_id ON order_items(book_id);
CREATE INDEX idx_user_library_user_id ON user_library(user_id);
CREATE INDEX idx_user_library_book_id ON user_library(book_id);
CREATE INDEX idx_payment_methods_user_id ON payment_methods(user_id);
CREATE INDEX idx_payment_methods_stripe_customer ON payment_methods(stripe_customer_id);
CREATE INDEX idx_saved_books_user_id ON saved_books(user_id);
CREATE INDEX idx_saved_books_book_id ON saved_books(book_id);
CREATE INDEX idx_saved_books_saved_at ON saved_books(saved_at DESC);
CREATE INDEX idx_shorts_user_id ON shorts(user_id);
CREATE INDEX idx_shorts_book_id ON shorts(book_id);
CREATE INDEX idx_shorts_ranking_score ON shorts(ranking_score DESC);
CREATE INDEX idx_shorts_created_at ON shorts(created_at DESC);
CREATE INDEX idx_shorts_is_active ON shorts(is_active);
CREATE INDEX idx_short_tags_short_id ON short_tags(short_id);
CREATE INDEX idx_short_tags_tag_name ON short_tags(tag_name);
CREATE INDEX idx_short_likes_short_id ON short_likes(short_id);
CREATE INDEX idx_short_likes_user_id ON short_likes(user_id);
CREATE INDEX idx_short_comments_short_id ON short_comments(short_id);
CREATE INDEX idx_short_comments_user_id ON short_comments(user_id);
CREATE INDEX idx_short_shares_short_id ON short_shares(short_id);
CREATE INDEX idx_short_shares_user_id ON short_shares(user_id);

CREATE INDEX idx_summaries_user_id ON summaries(user_id);
CREATE INDEX idx_summaries_book_id ON summaries(book_id);
CREATE INDEX idx_summaries_is_active ON summaries(is_active);
CREATE INDEX idx_summaries_created_at ON summaries(created_at DESC);
CREATE INDEX idx_summary_pages_summary_id ON summary_pages(summary_id);
CREATE INDEX idx_summary_pages_page_number ON summary_pages(page_number);

-- ============================================================================
-- COMMUNITY TABLES
-- ============================================================================

-- Communities Table (each community is linked to a book)
CREATE TABLE communities (
    community_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_private BOOLEAN DEFAULT FALSE,
    approval_required BOOLEAN DEFAULT FALSE,
    member_count INTEGER DEFAULT 0,
    posts_today_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Community Members Table
CREATE TABLE community_members (
    member_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID NOT NULL REFERENCES communities(community_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'moderator', 'member')),
    is_starred BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(community_id, user_id)
);

-- Community Posts Table
CREATE TABLE community_posts (
    post_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID NOT NULL REFERENCES communities(community_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL CHECK (char_length(body) <= 5000),
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Community Post Likes Table
CREATE TABLE community_post_likes (
    like_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES community_posts(post_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Community Post Comments Table
CREATE TABLE community_post_comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES community_posts(post_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES community_post_comments(comment_id) ON DELETE CASCADE,
    comment_text TEXT NOT NULL CHECK (char_length(comment_text) <= 2000),
    likes_count INTEGER DEFAULT 0,
    replies_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Community Comment Likes Table
CREATE TABLE community_comment_likes (
    comment_id UUID NOT NULL REFERENCES community_post_comments(comment_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(comment_id, user_id)
);

-- Community Discussion Threads (chapter-based and custom)
CREATE TABLE community_threads (
    thread_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID NOT NULL REFERENCES communities(community_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    chapter_number INTEGER,
    is_chapter_thread BOOLEAN DEFAULT FALSE,
    created_by UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    post_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Add thread_id to community_posts (nullable for backward compat)
ALTER TABLE community_posts ADD COLUMN thread_id UUID REFERENCES community_threads(thread_id) ON DELETE CASCADE;

-- Community Indexes
CREATE UNIQUE INDEX idx_communities_unique_book ON communities(book_id) WHERE is_active = true;
CREATE INDEX idx_communities_book_id ON communities(book_id);
CREATE INDEX idx_communities_owner_id ON communities(owner_id);
CREATE INDEX idx_communities_is_active ON communities(is_active);
CREATE INDEX idx_community_members_community_id ON community_members(community_id);
CREATE INDEX idx_community_members_user_id ON community_members(user_id);
CREATE INDEX idx_community_members_role ON community_members(role);
CREATE INDEX idx_community_threads_community_id ON community_threads(community_id);
CREATE INDEX idx_community_threads_is_chapter ON community_threads(is_chapter_thread);
CREATE INDEX idx_community_threads_created_by ON community_threads(created_by);
CREATE INDEX idx_community_posts_community_id ON community_posts(community_id);
CREATE INDEX idx_community_posts_thread_id ON community_posts(thread_id);
CREATE INDEX idx_community_posts_user_id ON community_posts(user_id);
CREATE INDEX idx_community_posts_created_at ON community_posts(created_at DESC);
CREATE INDEX idx_community_posts_is_active ON community_posts(is_active);
CREATE INDEX idx_community_post_likes_post_id ON community_post_likes(post_id);
CREATE INDEX idx_community_post_likes_user_id ON community_post_likes(user_id);
CREATE INDEX idx_community_post_comments_post_id ON community_post_comments(post_id);
CREATE INDEX idx_community_post_comments_user_id ON community_post_comments(user_id);
CREATE INDEX idx_community_post_comments_parent ON community_post_comments(parent_comment_id);
CREATE INDEX idx_community_comment_likes_comment_id ON community_comment_likes(comment_id);
CREATE INDEX idx_community_comment_likes_user_id ON community_comment_likes(user_id);

-- community_post_reports (users report posts to moderators)
CREATE TABLE community_post_reports (
    report_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES community_posts(post_id) ON DELETE CASCADE,
    community_id UUID NOT NULL REFERENCES communities(community_id) ON DELETE CASCADE,
    reported_by UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    reason VARCHAR(50) NOT NULL CHECK (reason IN ('spam', 'harassment', 'inappropriate', 'misinformation', 'other')),
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed')),
    reviewed_by UUID REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(post_id, reported_by)
);

CREATE INDEX idx_community_post_reports_community ON community_post_reports(community_id, status);
CREATE INDEX idx_community_post_reports_post ON community_post_reports(post_id);

-- Genre Data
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

-- ============================================================================
-- SEED BOOKS DATA
-- This section adds sample books to the platform
-- ============================================================================

DO $$
DECLARE
    library_author_id UUID;
BEGIN
    -- Create or get the Read-it Library account (generic account for platform books)
    SELECT user_id INTO library_author_id 
    FROM users 
    WHERE email = 'library@readit.com' 
    LIMIT 1;
    
    -- If library account doesn't exist, create it
    IF library_author_id IS NULL THEN
        INSERT INTO users (name, email, pen_name, password_hash, role, is_active)
        VALUES ('Read-it Library', 'library@readit.com', 'Read-it Library',
                '$2b$10$YourHashedPasswordHere', 'author', true)
        RETURNING user_id INTO library_author_id;
        
        RAISE NOTICE 'Created Read-it Library account';
    END IF;
    
    -- Insert FREE books with full paths
    
    -- Book 1: Atomic Habits by James Clear
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'Atomic Habits',
        'James Clear',
        'An Easy & Proven Way to Build Good Habits & Break Bad Ones. Tiny Changes, Remarkable Results.',
        320, 'Avery Publishing', 'English',
        '/uploads/covers/atomic-habits.jpg', '/uploads/manuscripts/atomic-habits.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 2: Rich Dad Poor Dad by Robert Kiyosaki
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'Rich Dad Poor Dad',
        'Robert T. Kiyosaki',
        'What the Rich Teach Their Kids About Money That the Poor and Middle Class Do Not!',
        336, 'Plata Publishing', 'English',
        '/uploads/covers/rich-dad-poor-dad.jpg', '/uploads/manuscripts/rich-dad-poor-dad.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 3: The Psychology of Money by Morgan Housel
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'The Psychology of Money',
        'Morgan Housel',
        'Timeless lessons on wealth, greed, and happiness. Doing well with money is about behavior.',
        256, 'Harriman House', 'English',
        '/uploads/covers/psychology-of-money.jpg', '/uploads/manuscripts/psychology-of-money.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 4: Think and Grow Rich by Napoleon Hill
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'Think and Grow Rich',
        'Napoleon Hill',
        'The 13 proven steps to riches. The Granddaddy of All Motivational Literature.',
        238, 'The Ralston Society', 'English',
        '/uploads/covers/think-and-grow-rich.jpg', '/uploads/manuscripts/think-and-grow-rich.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 5: The Subtle Art by Mark Manson
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'The Subtle Art of Not Giving a F*ck',
        'Mark Manson',
        'A Counterintuitive Approach to Living a Good Life. Stop being positive all the time.',
        224, 'HarperOne', 'English',
        '/uploads/covers/subtle-art.jpg', '/uploads/manuscripts/subtle-art.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 6: 7 Habits by Stephen Covey
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'The 7 Habits of Highly Effective People',
        'Stephen R. Covey',
        'Powerful Lessons in Personal Change. One of the most inspiring and impactful books ever written.',
        464, 'Free Press', 'English',
        '/uploads/covers/7-habits.jpg', '/uploads/manuscripts/7-habits.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 7: Win Friends by Dale Carnegie
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'How to Win Friends and Influence People',
        'Dale Carnegie',
        'You can go after the job you want and get it! Make any situation work for you!',
        291, 'Simon & Schuster', 'English',
        '/uploads/covers/win-friends.jpg', '/uploads/manuscripts/win-friends.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 8: Die with Zero by Bill Perkins
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'Die with Zero',
        'Bill Perkins',
        'Getting All You Can from Your Money and Your Life. Live rich instead of dying rich.',
        256, 'Houghton Mifflin', 'English',
        '/uploads/covers/die-with-zero.jpg', '/uploads/manuscripts/die-with-zero.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 9: The Lean Startup by Eric Ries
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'The Lean Startup',
        'Eric Ries',
        'How Todays Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses.',
        336, 'Crown Business', 'English',
        '/uploads/covers/lean-startup.jpg', '/uploads/manuscripts/lean-startup.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Book 10: Zero to One by Peter Thiel
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'Zero to One',
        'Peter Thiel',
        'Notes on Startups, or How to Build the Future. Build a better future by believing in secrets.',
        224, 'Crown Business', 'English',
        '/uploads/covers/zero-to-one.jpg', '/uploads/manuscripts/zero-to-one.epub',
        'free', 0.00, 0.00, true
    );
    
    -- Insert PAID books with full paths
    
    -- Paid Book 1: Deep Work by Cal Newport
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'Deep Work',
        'Cal Newport',
        'Rules for Focused Success in a Distracted World. Professional activities performed in a state of distraction-free concentration.',
        304, 'Grand Central Publishing', 'English',
        '/uploads/covers/deep-work.jpg', '/uploads/manuscripts/deep-work.epub',
        'paid', 12.99, 1.95, true
    );
    
    -- Paid Book 2: The 4-Hour Workweek by Tim Ferriss
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'The 4-Hour Workweek',
        'Timothy Ferriss',
        'Escape 9-5, Live Anywhere, and Join the New Rich. Forget the old concept of retirement and create luxury lifestyles.',
        416, 'Crown Publishing', 'English',
        '/uploads/covers/4-hour-workweek.jpg', '/uploads/manuscripts/4-hour-workweek.epub',
        'paid', 15.99, 2.40, true
    );
    
    RAISE NOTICE 'Successfully seeded database with 12 books (10 free, 2 paid)!';
END $$;

-- ============================================================================
-- AUDIOBOOKS MODULE TABLES (UPDATED - Using SERIAL INTEGER instead of UUID)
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

-- Messaging Module Tables

CREATE TABLE conversations (
    conversation_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    message_request_status VARCHAR(20) DEFAULT 'normal' CHECK (message_request_status IN ('normal', 'pending', 'accepted', 'rejected')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE conversation_participants (
    conversation_id UUID REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    joined_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE messages (
    message_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_id UUID REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Message Requests Table (for Instagram-style message requests)
CREATE TABLE message_requests (
    request_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    conversation_id UUID REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(conversation_id, recipient_id)
);

-- Indexes for optimal querying
CREATE INDEX idx_conversation_participants_user_id ON conversation_participants(user_id);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_message_requests_recipient_id ON message_requests(recipient_id);
CREATE INDEX idx_message_requests_status ON message_requests(status);

-- ============================================================================
-- CO-READING MODULE TABLES
-- ============================================================================

-- Co-Reading Sessions Table
CREATE TABLE co_reading_sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_name VARCHAR(255) NOT NULL,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    creator_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
    current_chapter INTEGER DEFAULT 1,
    total_participants INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP
);

-- Session Participants Table
CREATE TABLE co_reading_participants (
    participant_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES co_reading_sessions(session_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    current_chapter INTEGER DEFAULT 1,
    current_page INTEGER DEFAULT 1,
    is_online BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMP DEFAULT NOW(),
    last_active_at TIMESTAMP DEFAULT NOW(),
    left_at TIMESTAMP,
    UNIQUE(session_id, user_id)
);

-- Session Progress History Table
CREATE TABLE co_reading_progress (
    progress_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES co_reading_sessions(session_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    chapter_number INTEGER NOT NULL,
    page_number INTEGER NOT NULL,
    reading_time_seconds INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Session Notes Table (shared notes and highlights)
CREATE TABLE co_reading_notes (
    note_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES co_reading_sessions(session_id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    chapter_number INTEGER NOT NULL,
    page_number INTEGER NOT NULL,
    note_text TEXT NOT NULL,
    note_type VARCHAR(20) DEFAULT 'note' CHECK (note_type IN ('note', 'highlight', 'question')),
    is_shared BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Co-Reading Indexes
CREATE INDEX idx_co_reading_sessions_creator ON co_reading_sessions(creator_id);
CREATE INDEX idx_co_reading_sessions_book ON co_reading_sessions(book_id);
CREATE INDEX idx_co_reading_sessions_status ON co_reading_sessions(status);
CREATE INDEX idx_co_reading_sessions_created ON co_reading_sessions(created_at DESC);

CREATE INDEX idx_co_reading_participants_session ON co_reading_participants(session_id);
CREATE INDEX idx_co_reading_participants_user ON co_reading_participants(user_id);
CREATE INDEX idx_co_reading_participants_online ON co_reading_participants(is_online);

CREATE INDEX idx_co_reading_progress_session ON co_reading_progress(session_id);
CREATE INDEX idx_co_reading_progress_user ON co_reading_progress(user_id);
CREATE INDEX idx_co_reading_progress_created ON co_reading_progress(created_at DESC);

CREATE INDEX idx_co_reading_notes_session ON co_reading_notes(session_id);
CREATE INDEX idx_co_reading_notes_user ON co_reading_notes(user_id);
CREATE INDEX idx_co_reading_notes_chapter ON co_reading_notes(chapter_number);
CREATE INDEX idx_co_reading_notes_shared ON co_reading_notes(is_shared);

-- Co-Reading Invitations Table
CREATE TABLE IF NOT EXISTS co_reading_invitations (
    invitation_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES co_reading_sessions(session_id) ON DELETE CASCADE,
    inviter_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    invitee_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(session_id, invitee_id)
);
CREATE INDEX IF NOT EXISTS idx_co_reading_invitations_invitee ON co_reading_invitations(invitee_id);
CREATE INDEX IF NOT EXISTS idx_co_reading_invitations_session ON co_reading_invitations(session_id);
CREATE INDEX IF NOT EXISTS idx_co_reading_invitations_status ON co_reading_invitations(status);

-- Friendships Table
CREATE TABLE friendships (
    friendship_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    requester_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    addressee_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'blocked')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(requester_id, addressee_id)
);

CREATE INDEX idx_friendships_requester ON friendships(requester_id);
CREATE INDEX idx_friendships_addressee ON friendships(addressee_id);
CREATE INDEX idx_friendships_status ON friendships(status);

-- =============================================
-- Gamification Module Migration
-- =============================================

-- Badges definition table (platform-defined)
CREATE TABLE IF NOT EXISTS badges (
  badge_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(100) NOT NULL UNIQUE,
  description     TEXT NOT NULL,
  icon_url        VARCHAR(500),
  required_books  INTEGER NOT NULL,  -- books completed threshold
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed the 5 badge levels
INSERT INTO badges (name, description, required_books) VALUES
  ('Page Turner',        'Completed 3 books',    3),
  ('Avid Reader',        'Completed 10 books',   10),
  ('Story Seeker',       'Completed 25 books',   25),
  ('Resident Scholar',   'Completed 50 books',   50),
  ('The Oracle',         'Completed 100+ books', 100)
ON CONFLICT (name) DO NOTHING;

-- User earned badges (each badge earned once per user)
CREATE TABLE IF NOT EXISTS user_badges (
  user_badge_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  badge_id       UUID NOT NULL REFERENCES badges(badge_id) ON DELETE CASCADE,
  earned_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id, badge_id)
);

-- Reading streaks
CREATE TABLE IF NOT EXISTS reading_streaks (
  streak_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE UNIQUE,
  current_streak      INTEGER NOT NULL DEFAULT 0,
  longest_streak      INTEGER NOT NULL DEFAULT 0,
  last_reading_date   DATE,
  updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reading challenges created by users
CREATE TABLE IF NOT EXISTS reading_challenges (
  challenge_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title           VARCHAR(200) NOT NULL,
  description     TEXT,
  type            VARCHAR(20) NOT NULL CHECK (type IN ('daily', 'weekly', 'monthly')),
  goal_books      INTEGER,            -- target number of books to complete
  goal_pages      INTEGER,            -- target number of pages to read
  goal_minutes    INTEGER,            -- target reading minutes
  current_books   INTEGER NOT NULL DEFAULT 0,
  current_pages   INTEGER NOT NULL DEFAULT 0,
  current_minutes INTEGER NOT NULL DEFAULT 0,
  status          VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed')),
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Motivational quotes
CREATE TABLE IF NOT EXISTS motivational_quotes (
  quote_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text        TEXT NOT NULL,
  author      VARCHAR(200),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Track each user's first interaction of the day (for quote display)
CREATE TABLE IF NOT EXISTS user_daily_interactions (
  interaction_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  interaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  quote_shown_id  UUID REFERENCES motivational_quotes(quote_id),
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id, interaction_date)
);

-- Seed motivational quotes
INSERT INTO motivational_quotes (text, author) VALUES
  ('A reader lives a thousand lives before he dies. The man who never reads lives only one.', 'George R.R. Martin'),
  ('Not all those who wander are lost.', 'J.R.R. Tolkien'),
  ('It is our choices that show what we truly are, far more than our abilities.', 'J.K. Rowling'),
  ('The more that you read, the more things you will know. The more that you learn, the more places you will go.', 'Dr. Seuss'),
  ('One must always be careful of books, and what is inside them, for words have the power to change us.', 'Cassandra Clare'),
  ('That is part of the beauty of all literature. You discover that your longings are universal longings.', 'F. Scott Fitzgerald'),
  ('If you only read the books that everyone else is reading, you can only think what everyone else is thinking.', 'Haruki Murakami'),
  ('A book is a dream that you hold in your hand.', 'Neil Gaiman'),
  ('There is no friend as loyal as a book.', 'Ernest Hemingway'),
  ('Reading is to the mind what exercise is to the body.', 'Joseph Addison'),
  ('Today a reader, tomorrow a leader.', 'Margaret Fuller'),
  ('The reading of all good books is like a conversation with the finest minds of past centuries.', 'Ren? Descartes'),
  ('Books are a uniquely portable magic.', 'Stephen King'),
  ('I am a part of everything that I have read.', 'Theodore Roosevelt'),
  ('A book is a gift you can open again and again.', 'Garrison Keillor')
ON CONFLICT DO NOTHING;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_streaks_user_id ON reading_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_challenges_user_id ON reading_challenges(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_challenges_status ON reading_challenges(status);
CREATE INDEX IF NOT EXISTS idx_user_daily_interactions_user_date ON user_daily_interactions(user_id, interaction_date);

-- ============================================================================
-- ADMIN PANEL
-- ============================================================================

-- Tracks every moderation action taken from the admin panel
CREATE TABLE IF NOT EXISTS admin_activity_logs (
    log_id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    action        VARCHAR(60) NOT NULL,
    target_type   VARCHAR(30) NOT NULL,
    target_id     TEXT        NOT NULL,
    details       TEXT,
    created_at    TIMESTAMP   DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_logs_action      ON admin_activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_admin_logs_target_type ON admin_activity_logs(target_type);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at  ON admin_activity_logs(created_at DESC);

-- ============================================================================
-- BOOK DISPUTE REPORTS & MESSAGES
-- ============================================================================

-- Table: book_dispute_reports
-- Stores a claim that a published book infringes on rights (e.g. copyright).
CREATE TABLE IF NOT EXISTS book_dispute_reports (
  dispute_id   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id      UUID        NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
  reporter_id  UUID        NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  reason       VARCHAR(50) NOT NULL
                  CHECK (reason IN (
                    'copyright_infringement',
                    'unauthorized_upload',
                    'impersonation',
                    'counterfeit_content',
                    'other'
                  )),
  description  TEXT        NOT NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'open'
                  CHECK (status IN ('open', 'in_progress', 'resolved', 'dismissed')),
  admin_note   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_book_dispute_reports_book_id     ON book_dispute_reports(book_id);
CREATE INDEX IF NOT EXISTS idx_book_dispute_reports_reporter_id ON book_dispute_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_book_dispute_reports_status      ON book_dispute_reports(status);

-- Table: book_dispute_messages
-- Chat thread between the reporter and admin for a given dispute.
CREATE TABLE IF NOT EXISTS book_dispute_messages (
  message_id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id      UUID        NOT NULL REFERENCES book_dispute_reports(dispute_id) ON DELETE CASCADE,
  sender_type     VARCHAR(10) NOT NULL CHECK (sender_type IN ('user', 'admin')),
  sender_id       UUID        REFERENCES users(user_id) ON DELETE SET NULL,
  message         TEXT        NOT NULL,
  attachment_url  TEXT,
  attachment_name TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_book_dispute_messages_dispute_id ON book_dispute_messages(dispute_id);

-- ============================================================================
-- DATA BACKFILL OPERATIONS
-- ============================================================================

-- Migration: Backfill audiobook covers from linked books
-- Description: Updates existing audiobooks with cover_image_url from their associated books
-- Backfill audiobook covers from their linked books
UPDATE audiobooks
SET cover_image_url = books.cover_image_url
FROM books
WHERE audiobooks.book_id = books.book_id
AND audiobooks.cover_image_url IS NULL
AND books.cover_image_url IS NOT NULL;
