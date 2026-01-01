const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.query(`
  SELECT book_id, title, author_name 
  FROM books 
  WHERE title IN ('Deep Work', 'The 4-Hour Workweek') 
  ORDER BY title
`)
.then(res => {
  console.log('Found', res.rows.length, 'books:');
  res.rows.forEach(b => console.log('-', b.title, '(ID:', b.book_id, ')'));
  
  // Also check all books
  return pool.query('SELECT COUNT(*) as total, title FROM books GROUP BY title HAVING COUNT(*) > 1');
})
.then(res => {
  if (res.rows.length > 0) {
    console.log('\nDuplicate titles found:');
    res.rows.forEach(r => console.log('-', r.title, ':', r.total, 'copies'));
  } else {
    console.log('\nNo duplicate titles found in database');
  }
  pool.end();
})
.catch(err => {
  console.error('Error:', err.message);
  pool.end();
});
