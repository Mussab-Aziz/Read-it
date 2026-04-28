#!/bin/bash
# Migration verification and application script

echo "🔍 Read-it Duplicate Detection Migration Checker"
echo "=================================================="
echo ""

# Check if content_hash column exists
echo "📋 Checking if content_hash column exists..."
psql -U postgres -d read_it -c "SELECT column_name FROM information_schema.columns WHERE table_name='books' AND column_name='content_hash';"

echo ""
echo "📋 Checking if pg_trgm extension is enabled..."
psql -U postgres -d read_it -c "SELECT extname FROM pg_extension WHERE extname='pg_trgm';"

echo ""
echo "📋 Checking if indexes exist..."
psql -U postgres -d read_it -c "SELECT indexname FROM pg_indexes WHERE tablename='books' AND indexname LIKE 'idx_books%';"

echo ""
echo "📋 Checking books table structure..."
psql -U postgres -d read_it -c "\d books" | head -30

echo ""
echo "=================================================="
echo "✅ If content_hash column is missing, run:"
echo "   psql -U postgres -d read_it -f migrations/001_add_content_hash_to_books.sql"
echo ""
echo "✅ If pg_trgm extension is missing, run:"
echo "   psql -U postgres -d read_it -f migrations/002_enable_fuzzy_matching.sql"
echo ""
