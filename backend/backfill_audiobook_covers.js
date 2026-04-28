/**
 * Backfill Audiobook Covers
 * Updates existing audiobooks with cover_image_url from their associated books
 * Run: node backfill_audiobook_covers.js
 */

const pool = require('./src/shared/database/config');

async function backfillAudiobookCovers() {
  try {
    console.log('🔄 Starting audiobook cover backfill...');

    const query = `
      UPDATE audiobooks
      SET cover_image_url = books.cover_image_url
      FROM books
      WHERE audiobooks.book_id = books.book_id
      AND audiobooks.cover_image_url IS NULL
      AND books.cover_image_url IS NOT NULL
      RETURNING audiobooks.audiobook_id, audiobooks.title, audiobooks.cover_image_url;
    `;

    const result = await pool.query(query);
    
    console.log(`✅ Updated ${result.rows.length} audiobooks with covers`);
    
    if (result.rows.length > 0) {
      console.log('\nUpdated audiobooks:');
      result.rows.forEach((row) => {
        console.log(`  - ${row.title} (${row.audiobook_id})`);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error backfilling covers:', error);
    process.exit(1);
  }
}

backfillAudiobookCovers();
