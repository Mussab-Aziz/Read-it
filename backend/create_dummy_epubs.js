/**
 * Dummy EPUB Generator
 * Creates valid EPUB files for testing purposes
 * Run: node create_dummy_epubs.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const books = [
  { filename: 'atomic-habits.epub', title: 'Atomic Habits', author: 'James Clear' },
  { filename: 'rich-dad-poor-dad.epub', title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki' },
  { filename: 'psychology-of-money.epub', title: 'The Psychology of Money', author: 'Morgan Housel' },
  { filename: 'think-and-grow-rich.epub', title: 'Think and Grow Rich', author: 'Napoleon Hill' },
  { filename: 'subtle-art.epub', title: 'The Subtle Art of Not Giving a F*ck', author: 'Mark Manson' },
  { filename: '7-habits.epub', title: 'The 7 Habits of Highly Effective People', author: 'Stephen Covey' },
  { filename: 'win-friends.epub', title: 'How to Win Friends and Influence People', author: 'Dale Carnegie' },
  { filename: 'die-with-zero.epub', title: 'Die with Zero', author: 'Bill Perkins' },
  { filename: 'lean-startup.epub', title: 'The Lean Startup', author: 'Eric Ries' },
  { filename: 'zero-to-one.epub', title: 'Zero to One', author: 'Peter Thiel' },
  { filename: 'deep-work.epub', title: 'Deep Work', author: 'Cal Newport' },
  { filename: '4-hour-workweek.epub', title: 'The 4-Hour Workweek', author: 'Timothy Ferriss' }
];

const manuscriptsDir = path.join(__dirname, 'uploads', 'manuscripts');

// Ensure manuscripts directory exists
if (!fs.existsSync(manuscriptsDir)) {
  fs.mkdirSync(manuscriptsDir, { recursive: true });
}

function createEpub(book) {
  const tempDir = path.join(manuscriptsDir, `temp_${Date.now()}`);
  fs.mkdirSync(tempDir);
  
  try {
    // Create EPUB directory structure
    const metaInfDir = path.join(tempDir, 'META-INF');
    const oebpsDir = path.join(tempDir, 'OEBPS');
    fs.mkdirSync(metaInfDir);
    fs.mkdirSync(oebpsDir);
    
    // mimetype file (must be first, uncompressed)
    fs.writeFileSync(path.join(tempDir, 'mimetype'), 'application/epub+zip');
    
    // META-INF/container.xml
    const containerXml = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;
    fs.writeFileSync(path.join(metaInfDir, 'container.xml'), containerXml);
    
    // OEBPS/content.opf
    const contentOpf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${book.title}</dc:title>
    <dc:creator>${book.author}</dc:creator>
    <dc:language>en</dc:language>
    <dc:identifier id="bookid">urn:uuid:${Date.now()}</dc:identifier>
  </metadata>
  <manifest>
    <item id="chapter1" href="chapter1.xhtml" media-type="application/xhtml+xml"/>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
  </manifest>
  <spine toc="ncx">
    <itemref idref="chapter1"/>
  </spine>
</package>`;
    fs.writeFileSync(path.join(oebpsDir, 'content.opf'), contentOpf);
    
    // OEBPS/toc.ncx
    const tocNcx = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:uuid:${Date.now()}"/>
  </head>
  <docTitle>
    <text>${book.title}</text>
  </docTitle>
  <navMap>
    <navPoint id="chapter1">
      <navLabel><text>Chapter 1</text></navLabel>
      <content src="chapter1.xhtml"/>
    </navPoint>
  </navMap>
</ncx>`;
    fs.writeFileSync(path.join(oebpsDir, 'toc.ncx'), tocNcx);
    
    // OEBPS/chapter1.xhtml
    const chapter1 = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${book.title}</title>
</head>
<body>
  <h1>${book.title}</h1>
  <h2>by ${book.author}</h2>
  <p>This is a dummy EPUB file created for testing purposes.</p>
  <p>The actual book content would appear here in a real EPUB file.</p>
  <p>This file demonstrates the proper EPUB structure and can be opened by any EPUB reader application.</p>
  <p>To replace with real content, purchase or obtain the legitimate EPUB version of this book.</p>
</body>
</html>`;
    fs.writeFileSync(path.join(oebpsDir, 'chapter1.xhtml'), chapter1);
    
    // Create ZIP file (EPUB is a ZIP with .epub extension)
    const outputPath = path.join(manuscriptsDir, book.filename);
    const archiver = require('archiver');
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { store: true });
    
    return new Promise((resolve, reject) => {
      output.on('close', () => {
        // Clean up temp directory
        fs.rmSync(tempDir, { recursive: true, force: true });
        resolve();
      });
      
      archive.on('error', reject);
      archive.pipe(output);
      
      // Add mimetype first, uncompressed
      archive.file(path.join(tempDir, 'mimetype'), { name: 'mimetype', store: true });
      archive.directory(metaInfDir, 'META-INF');
      archive.directory(oebpsDir, 'OEBPS');
      
      archive.finalize();
    });
  } catch (error) {
    // Clean up on error
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    throw error;
  }
}

async function createAllEpubs() {
  console.log('📚 Creating dummy EPUB files...\n');
  
  // Check if archiver is installed
  try {
    require.resolve('archiver');
  } catch (e) {
    console.log('📦 Installing archiver package...');
    execSync('npm install archiver', { stdio: 'inherit' });
    console.log();
  }
  
  for (const book of books) {
    try {
      console.log(`📖 Creating: ${book.title}`);
      await createEpub(book);
      console.log(`✅ Saved: ${book.filename}\n`);
    } catch (error) {
      console.log(`❌ Failed to create ${book.filename}: ${error.message}\n`);
    }
  }
  
  console.log('🎉 All dummy EPUB files created!');
  console.log(`📁 Location: ${manuscriptsDir}`);
  console.log('\n⚠️  Note: These are test files with minimal content.');
  console.log('   Replace with real EPUBs for actual reading functionality.');
}

createAllEpubs().catch(console.error);
