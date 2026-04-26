import { EPub } from 'epub2';
import path from 'path';

export interface ChapterInfo {
  chapter_number: number;
  title: string;
  id?: string;
}

export interface ChapterContent {
  chapter_number: number;
  title: string;
  content: string;
}

/**
 * Extract the first meaningful text from chapter content to use as title
 */
function extractTitleFromContent(content: string): string {
  if (!content) return '';
  
  // Split into lines and find first non-empty line
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    // Skip very short lines (likely artifacts) and very long lines (entire paragraphs)
    if (trimmed.length > 2 && trimmed.length < 100) {
      return trimmed;
    }
  }
  
  return '';
}

/**
 * Strip HTML tags and decode HTML entities from text
 */
function stripHtmlAndDecode(html: string): string {
  if (!html) return '';
  
  // Decode HTML entities
  let text = html
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&#34;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/');

  // Remove CSS and script tags
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  
  // Remove HTML comments
  text = text.replace(/<!--[\s\S]*?-->/g, '');
  
  // Add newlines before block elements
  text = text.replace(/<\/(p|div|h[1-6]|blockquote|section|article)>/gi, '\n');
  text = text.replace(/<(p|div|h[1-6]|blockquote|section|article|li|dd|dt)[^>]*>/gi, '\n');
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<hr\s*\/?>/gi, '\n---\n');
  
  // Remove all other HTML tags
  text = text.replace(/<[^>]+>/g, '');
  
  // Decode remaining entities
  text = text.replace(/&#(\d+);/g, (match, dec) => String.fromCharCode(parseInt(dec, 10)));
  text = text.replace(/&#x([0-9a-f]+);/gi, (match, hex) => String.fromCharCode(parseInt(hex, 16)));
  
  // Clean up whitespace
  text = text.replace(/\n\s*\n(\s*\n)+/g, '\n\n'); // Collapse 3+ blank lines to 2
  text = text.replace(/[ \t]+/g, ' '); // Remove excess spaces in lines
  text = text.split('\n').map(line => line.trim()).join('\n'); // Trim each line
  text = text.replace(/\n\s*\n\s*\n/g, '\n\n'); // Final pass: ensure max 2 consecutive newlines
  text = text.trim();

  return text;
}

export function extractChapters(manuscriptPath: string): Promise<ChapterInfo[]> {
  return new Promise((resolve, reject) => {
    // The manuscript_url from DB is typically "/uploads/manuscripts/filename.epub"
    // Strip leading slash and resolve relative to the backend project root
    const cleaned = manuscriptPath.replace(/^\/+/, '');
    const fullPath = path.resolve(process.cwd(), cleaned);

    const epub = new EPub(fullPath);    
    // Define cleanup function to remove listeners
    const cleanup = () => {
      epub.removeAllListeners('end');
      epub.removeAllListeners('error');
    };
    epub.on('end', () => {
      // IMPORTANT: Use spine instead of TOC for complete book content
      // TOC = Navigation points (often incomplete)
      // Spine = Actual reading order (contains ALL readable files)
      let processedCount = 0;
      const chaptersWithContent: ChapterInfo[] = [];
      
      // Build a lookup map from TOC by id/href for title retrieval
      const tocLookup: { [key: string]: string } = {};
      if (epub.toc && Array.isArray(epub.toc)) {
        epub.toc.forEach((tocItem: any) => {
          const key = tocItem.id || tocItem.href;
          if (key) {
            tocLookup[key] = tocItem.title || tocItem.label || '';
          }
        });
      }
      
      // Try to use spine first (more complete), fall back to toc if spine is empty
      const itemsToProcess = (epub.spine && epub.spine.contents && epub.spine.contents.length > 0) 
        ? epub.spine.contents 
        : epub.toc;
      
      const totalChapters = itemsToProcess.length;
      
      console.log(`📚 [epubParser] Book: ${fullPath}`);
      console.log(`📖 [epubParser] TOC items: ${epub.toc?.length || 0}, Spine items: ${epub.spine?.contents?.length || 0}`);
      console.log(`🔢 [epubParser] Processing ${totalChapters} items from ${epub.spine?.contents ? 'SPINE' : 'TOC'}`);

      if (totalChapters === 0) {
        console.warn('⚠️ [epubParser] No chapters found in EPUB');
        cleanup();
        resolve([]);
        return;
      }

      itemsToProcess.forEach((item: any, index: number) => {
        const chapterId = item.id || item.href || `chapter-${index}`;
        
        epub.getChapter(chapterId, (err: Error | null, text: string | null) => {
          processedCount++;
          
          if (!err && text) {
            const cleanContent = stripHtmlAndDecode(text);
            
            // Only include chapters with meaningful content (more than 20 characters)
            // This filters out truly blank pages and navigation elements
            if (cleanContent.length > 20) {
              const chapterNum = chaptersWithContent.length + 1;
              // Extract title from the actual content (first line)
              const contentTitle = extractTitleFromContent(cleanContent);
              const title = contentTitle || item.title || item.label || `Chapter ${chapterNum}`;
              
              chaptersWithContent.push({
                chapter_number: chapterNum,
                title: title,
                id: chapterId,
              });
              
              console.log(`✅ [epubParser] Chapter ${chapterNum}: "${title}" (${cleanContent.length} chars)`);
            } else {
              console.log(`⏭️  [epubParser] Skipping blank chapter (${cleanContent.length} chars)`);
            }
          } else {
            console.log(`⏭️  [epubParser] Skipping item ${index + 1}: ${item.title || item.label || 'untitled'} (empty)`);
          }
          
          // When all chapters are processed, resolve
          if (processedCount === totalChapters) {
            console.log(`✨ [epubParser] Extracted ${chaptersWithContent.length} chapters from ${totalChapters} items`);
            cleanup();
            resolve(chaptersWithContent);
          }
        });
      });
    });

    epub.on('error', (err: Error) => {
      console.error('❌ [epubParser] Error parsing EPUB:', err);
      cleanup();
      reject(err);
    });

    epub.parse();
  });
}

/**
 * Extract content of a specific chapter from an EPUB file
 * @param manuscriptPath - Path to the EPUB file
 * @param chapterNumber - 1-based chapter number (from filtered list)
 */
export function getChapterContent(manuscriptPath: string, chapterNumber: number): Promise<ChapterContent> {
  return new Promise((resolve, reject) => {
    const cleaned = manuscriptPath.replace(/^\/+/, '');
    const fullPath = path.resolve(process.cwd(), cleaned);

    const epub = new EPub(fullPath);    
    // Define cleanup function to remove listeners
    const cleanup = () => {
      epub.removeAllListeners('end');
      epub.removeAllListeners('error');
    };
    epub.on('end', () => {
      // Build a lookup map from TOC by id/href for title retrieval
      const tocLookup: { [key: string]: string } = {};
      if (epub.toc && Array.isArray(epub.toc)) {
        epub.toc.forEach((tocItem: any) => {
          const key = tocItem.id || tocItem.href;
          if (key) {
            tocLookup[key] = tocItem.title || tocItem.label || '';
          }
        });
      }

      // Use spine for complete book content (same as extractChapters)
      const itemsToProcess = (epub.spine && epub.spine.contents && epub.spine.contents.length > 0) 
        ? epub.spine.contents 
        : epub.toc;

      // Store chapters in an array indexed by their position
      const chaptersArray: Array<{ content: string; title: string } | null> = [];
      let processedCount = 0;

      itemsToProcess.forEach((item: any, index: number) => {
        const chapterId = item.id || item.href || `chapter-${index}`;
        
        epub.getChapter(chapterId, (err: Error | null, text: string | null) => {
          processedCount++;
          
          if (!err && text) {
            const cleanContent = stripHtmlAndDecode(text);
            
            // Only include chapters with meaningful content (more than 20 characters)
            // This filters out blank pages and matches extractChapters logic
            if (cleanContent.length > 20) {
              // Extract title from the actual content (first line)
              const contentTitle = extractTitleFromContent(cleanContent);
              const title = contentTitle || item.title || item.label || tocLookup[chapterId] || `Chapter ${index + 1}`;
              
              // Store at the exact index from the spine/toc - preserves order
              chaptersArray[index] = {
                content: cleanContent,
                title: title,
              };
            } else {
              // Mark blank chapters as null
              chaptersArray[index] = null;
            }
          } else {
            // Mark as null but still track that we processed this index
            chaptersArray[index] = null;
          }
          
          // When all chapters are processed
          if (processedCount === itemsToProcess.length) {
            // Count only valid (non-null) chapters to find the Nth one
            let validChapterCount = 0;
            for (let i = 0; i < chaptersArray.length; i++) {
              if (chaptersArray[i] !== null) {
                validChapterCount++;
                if (validChapterCount === chapterNumber) {
                  const chapter = chaptersArray[i]!;
                  console.log(`📖 [epubParser] Retrieved chapter ${chapterNumber}: "${chapter.title}"`);
                  cleanup();  // ✅ CRITICAL FIX: Clean up event listeners before resolving
                  return resolve({
                    chapter_number: chapterNumber,
                    title: chapter.title,
                    content: chapter.content,
                  });
                }
              }
            }
            // If we get here, chapter wasn't found
            console.error(`❌ [epubParser] Chapter ${chapterNumber} not found (found ${validChapterCount} valid chapters)`);
            cleanup();
            reject(new Error(`Chapter ${chapterNumber} not found (found ${validChapterCount} valid chapters)`));
          }
        });
      });
    });

    epub.on('error', (err: Error) => {
      console.error('❌ [epubParser] Error parsing EPUB:', err);
      cleanup();
      reject(err);
    });

    epub.parse();
  });
}

/**
 * Get basic book info from EPUB (title, author, description, total chapters)
 */
export function getEpubMetadata(manuscriptPath: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const cleaned = manuscriptPath.replace(/^\/+/, '');
    const fullPath = path.resolve(process.cwd(), cleaned);

    const epub = new EPub(fullPath);
    
    // Define cleanup function to remove listeners
    const cleanup = () => {
      epub.removeAllListeners('end');
      epub.removeAllListeners('error');
    };

    epub.on('end', () => {
      cleanup();
      resolve({
        title: epub.metadata?.title || 'Untitled',
        author: epub.metadata?.creator || 'Unknown',
        description: epub.metadata?.description || '',
        totalChapters: epub.toc?.length || 0,
        language: epub.metadata?.language || 'en',
      });
    });

    epub.on('error', (err: Error) => {
      cleanup();
      reject(err);
    });

    epub.parse();
  });
}
