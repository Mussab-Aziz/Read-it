-- Seed Books Data for Read-it Platform
-- This adds 10 popular FREE books to your library
-- Books are linked to a generic "Read-it Library" account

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
    END IF;
    
    -- Insert 10 popular FREE books (author_name shows real author, but linked to library account)
    
    -- Book 1: Atomic Habits by James Clear
    INSERT INTO books (author_id, title, author_name, description, pages, publisher, language, cover_image_url, manuscript_url, pricing_type, selling_price, platform_fee, is_published)
    VALUES (
        library_author_id,
        'Atomic Habits',
        'James Clear',
        'An Easy & Proven Way to Build Good Habits & Break Bad Ones. Tiny Changes, Remarkable Results.',
        320, 'Avery Publishing', 'English',
        'atomic-habits.jpg', 'atomic-habits.epub',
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
        'rich-dad-poor-dad.jpg', 'rich-dad-poor-dad.epub',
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
        'psychology-of-money.jpg', 'psychology-of-money.epub',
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
        'think-and-grow-rich.jpg', 'think-and-grow-rich.epub',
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
        'subtle-art.jpg', 'subtle-art.epub',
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
        '7-habits.jpg', '7-habits.epub',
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
        'win-friends.jpg', 'win-friends.epub',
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
        'die-with-zero.jpg', 'die-with-zero.epub',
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
        'lean-startup.jpg', 'lean-startup.epub',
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
        'zero-to-one.jpg', 'zero-to-one.epub',
        'free', 0.00, 0.00, true
    );
    
    RAISE NOTICE 'Successfully added 10 FREE books to Read-it Library!';
END $$;
