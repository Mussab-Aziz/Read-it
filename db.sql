-- ============================================
-- **MIGRATION REQUIRED**: If users table already exists, run this to add profile_image_url column:
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image_url TEXT;
-- ============================================

CREATE TABLE users (
    user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

    -- Basic account info
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),

    -- Only authors:
    pen_name VARCHAR(100),
    profile_image_url TEXT,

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

-- ============================================
-- BOOKS TABLE (Dec 2025)
-- ============================================
-- **ACTION REQUIRED**: Run the following in pgAdmin to create books table
-- This table stores all book uploads from authors
-- ============================================

CREATE TABLE IF NOT EXISTS books (
    book_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Author reference
    author_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    
    -- Book information
    title VARCHAR(255) NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    description TEXT,
    pages INTEGER,
    publisher VARCHAR(150),
    language VARCHAR(50),
    
    -- File uploads
    cover_image_url TEXT,
    manuscript_url TEXT,
    
    -- Pricing
    pricing_type VARCHAR(10) NOT NULL CHECK (pricing_type IN ('free', 'paid')),
    selling_price DECIMAL(10, 2) DEFAULT 0.00,
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    is_published BOOLEAN DEFAULT FALSE
);

-- ============================================
-- BOOK CATEGORIES TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create book-category junction table
-- Allows books to have multiple categories
-- ============================================

CREATE TABLE IF NOT EXISTS book_categories (
    id SERIAL PRIMARY KEY,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    category_name VARCHAR(100) NOT NULL,
    
    UNIQUE(book_id, category_name)
);

-- ============================================
-- BOOK TAGS TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create book-tags junction table
-- Allows books to have multiple tags for better searchability
-- ============================================

CREATE TABLE IF NOT EXISTS book_tags (
    id SERIAL PRIMARY KEY,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    tag_name VARCHAR(100) NOT NULL,
    
    UNIQUE(book_id, tag_name)
);

-- ============================================
-- INDEXES FOR BOOKS
-- ============================================
-- **ACTION REQUIRED**: Run these to improve query performance
-- ============================================

CREATE INDEX IF NOT EXISTS idx_books_author_id ON books(author_id);
CREATE INDEX IF NOT EXISTS idx_books_pricing_type ON books(pricing_type);
CREATE INDEX IF NOT EXISTS idx_books_is_published ON books(is_published);
CREATE INDEX IF NOT EXISTS idx_book_categories_book_id ON book_categories(book_id);
CREATE INDEX IF NOT EXISTS idx_book_tags_book_id ON book_tags(book_id);

-- ============================================
-- VERIFY BOOKS TABLE SETUP
-- ============================================
-- **OPTIONAL**: Run this to verify tables were created successfully
-- ============================================

-- SELECT table_name 
-- FROM information_schema.tables 
-- WHERE table_schema = 'public' 
-- AND table_name IN ('books', 'book_categories', 'book_tags');

-- ============================================
-- SAMPLE QUERY: View all books with author info
-- ============================================
-- SELECT 
--     b.book_id,
--     b.title,
--     b.author_name,
--     u.email as author_email,
--     b.pricing_type,
--     b.selling_price,
--     b.is_published,
--     b.created_at
-- FROM books b
-- JOIN users u ON b.author_id = u.user_id
-- ORDER BY b.created_at DESC;

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create notifications table
-- Stores notifications for users (book uploads, purchases, etc.)
-- ============================================

CREATE TABLE IF NOT EXISTS notifications (
    notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'book_uploaded', 'book_purchased', 'book_approved', etc.
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    related_book_id UUID REFERENCES books(book_id) ON DELETE CASCADE,
    related_user_id UUID REFERENCES users(user_id) ON DELETE SET NULL, -- User who triggered the notification (e.g., buyer)
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================
-- CART TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create cart table
-- Stores cart items for users before checkout
-- ============================================

CREATE TABLE IF NOT EXISTS cart_items (
    cart_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    added_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(user_id, book_id)
);

CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_book_id ON cart_items(book_id);

-- ============================================
-- ORDERS TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create orders table
-- Stores completed orders
-- ============================================

CREATE TABLE IF NOT EXISTS orders (
    order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create order_items table
-- Stores individual items in each order
-- ============================================

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_book_id ON order_items(book_id);

-- ============================================
-- USER LIBRARY TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create user_library table
-- Stores books owned/purchased by users
-- ============================================

CREATE TABLE IF NOT EXISTS user_library (
    library_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    acquired_at TIMESTAMP DEFAULT NOW(),
    acquisition_type VARCHAR(20) DEFAULT 'purchase' CHECK (acquisition_type IN ('purchase', 'free', 'gift')),
    
    UNIQUE(user_id, book_id)
);

CREATE INDEX IF NOT EXISTS idx_user_library_user_id ON user_library(user_id);
CREATE INDEX IF NOT EXISTS idx_user_library_book_id ON user_library(book_id);

-- ============================================
-- PAYMENT METHODS TABLE
-- ============================================
-- **ACTION REQUIRED**: Run the following to create payment_methods table
-- Stores saved payment methods for users with Stripe integration
-- ============================================

CREATE TABLE IF NOT EXISTS payment_methods (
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

CREATE INDEX IF NOT EXISTS idx_payment_methods_user_id ON payment_methods(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_methods_stripe_customer ON payment_methods(stripe_customer_id);

-- Run this SQL in pgAdmin to add Stripe columns to payment_methods table

ALTER TABLE payment_methods 
ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS stripe_payment_method_id VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_payment_methods_stripe_customer 
ON payment_methods(stripe_customer_id);

-- Verify the changes
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'payment_methods';
