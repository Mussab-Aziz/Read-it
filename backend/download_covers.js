/**
 * Automatic Book Cover Downloader
 * Downloads cover images from Google Books API for the seeded books
 * Run: node download_covers.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const books = [
  { filename: 'atomic-habits.jpg', title: 'Atomic Habits', author: 'James Clear' },
  { filename: 'rich-dad-poor-dad.jpg', title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki' },
  { filename: 'psychology-of-money.jpg', title: 'The Psychology of Money', author: 'Morgan Housel' },
  { filename: 'think-and-grow-rich.jpg', title: 'Think and Grow Rich', author: 'Napoleon Hill' },
  { filename: 'subtle-art.jpg', title: 'The Subtle Art of Not Giving a F*ck', author: 'Mark Manson' },
  { filename: '7-habits.jpg', title: 'The 7 Habits of Highly Effective People', author: 'Stephen Covey' },
  { filename: 'win-friends.jpg', title: 'How to Win Friends and Influence People', author: 'Dale Carnegie' },
  { filename: 'die-with-zero.jpg', title: 'Die with Zero', author: 'Bill Perkins' },
  { filename: 'lean-startup.jpg', title: 'The Lean Startup', author: 'Eric Ries' },
  { filename: 'zero-to-one.jpg', title: 'Zero to One', author: 'Peter Thiel' },
  { filename: 'deep-work.jpg', title: 'Deep Work', author: 'Cal Newport' },
  { filename: '4-hour-workweek.jpg', title: 'The 4-Hour Workweek', author: 'Timothy Ferriss' }
];

const coversDir = path.join(__dirname, 'uploads', 'covers');

// Ensure covers directory exists
if (!fs.existsSync(coversDir)) {
  fs.mkdirSync(coversDir, { recursive: true });
}

// Function to search Google Books API
function searchGoogleBooks(title, author) {
  return new Promise((resolve, reject) => {
    const query = encodeURIComponent(`${title} ${author}`);
    const url = `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=1`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.items && json.items[0]?.volumeInfo?.imageLinks) {
            // Get highest quality available
            const imageLinks = json.items[0].volumeInfo.imageLinks;
            const imageUrl = imageLinks.extraLarge || imageLinks.large || 
                           imageLinks.medium || imageLinks.thumbnail;
            resolve(imageUrl.replace('http://', 'https://'));
          } else {
            reject(new Error('No cover found'));
          }
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

// Function to download image
function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
}

// Main function
async function downloadAllCovers() {
  console.log('🔍 Starting automatic cover download...\n');
  
  for (const book of books) {
    try {
      console.log(`📚 Searching for: ${book.title}`);
      const imageUrl = await searchGoogleBooks(book.title, book.author);
      
      const filepath = path.join(coversDir, book.filename);
      console.log(`⬇️  Downloading cover...`);
      await downloadImage(imageUrl, filepath);
      
      console.log(`✅ Saved: ${book.filename}\n`);
      
      // Delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.log(`❌ Failed to download ${book.filename}: ${error.message}`);
      console.log(`   Manual download: Search "${book.title}" on Google Images\n`);
    }
  }
  
  console.log('🎉 Cover download complete!');
  console.log(`📁 Location: ${coversDir}`);
}

downloadAllCovers().catch(console.error);
