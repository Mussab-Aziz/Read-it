# Migration verification and application script for Windows
# Run with: .\check_migrations.ps1

Write-Host "🔍 Read-it Duplicate Detection Migration Checker" -ForegroundColor Cyan
Write-Host "=================================================="

$db = "read_it"
$user = "postgres"

Write-Host ""
Write-Host "📋 Checking if content_hash column exists..." -ForegroundColor Yellow
$result = psql -U $user -d $db -c "SELECT column_name FROM information_schema.columns WHERE table_name='books' AND column_name='content_hash';" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host $result
} else {
    Write-Host "❌ Could not query database. Make sure PostgreSQL is running." -ForegroundColor Red
}

Write-Host ""
Write-Host "📋 Checking current books table structure..." -ForegroundColor Yellow
psql -U $user -d $db -c "\d books" 2>$null | Select-Object -First 20

Write-Host ""
Write-Host "📋 Checking if pg_trgm extension is enabled..." -ForegroundColor Yellow
$pgTrgm = psql -U $user -d $db -c "SELECT extname FROM pg_extension WHERE extname='pg_trgm';" 2>$null
if ($pgTrgm -like "*pg_trgm*") {
    Write-Host "✅ pg_trgm extension is installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  pg_trgm extension not found - running migration 002..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📋 Checking indexes on books table..." -ForegroundColor Yellow
psql -U $user -d $db -c "SELECT indexname FROM pg_indexes WHERE tablename='books';" 2>$null

Write-Host ""
Write-Host "=================================================="
Write-Host ""

# Check if content_hash column exists
$hasContentHash = psql -U $user -d $db -c "SELECT 1 FROM information_schema.columns WHERE table_name='books' AND column_name='content_hash';" 2>$null | Select-String -Pattern "1"

if (-not $hasContentHash) {
    Write-Host "❌ content_hash column is MISSING!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Run this to add the column:" -ForegroundColor Yellow
    Write-Host "   psql -U postgres -d read_it -f migrations/001_add_content_hash_to_books.sql"
    Write-Host ""
} else {
    Write-Host "✅ content_hash column EXISTS" -ForegroundColor Green
}

Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Make sure PostgreSQL is running"
Write-Host "2. Run the migration checks above"
Write-Host "3. Apply any missing migrations using the psql commands shown"
Write-Host "4. Rebuild backend: npm run build"
Write-Host "5. Restart backend: npm run dev"
Write-Host ""
