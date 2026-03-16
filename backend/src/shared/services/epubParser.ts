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
 * Extract chapter list from an epub file.
 * Returns an array of chapter titles in order.
 */
export function extractChapters(manuscriptPath: string): Promise<ChapterInfo[]> {
  return new Promise((resolve, reject) => {
    // The manuscript_url from DB is typically "/uploads/manuscripts/filename.epub"
    // Strip leading slash and resolve relative to the backend project root
    const cleaned = manuscriptPath.replace(/^\/+/, '');
    const fullPath = path.resolve(process.cwd(), cleaned);

    const epub = new EPub(fullPath);

    epub.on('end', () => {
      const chapters: ChapterInfo[] = epub.toc.map((item: any, index: number) => ({
        chapter_number: index + 1,
        title: item.title || `Chapter ${index + 1}`,
        id: item.id || `chapter-${index + 1}`,
      }));
      resolve(chapters);
    });

    epub.on('error', (err: Error) => {
      reject(err);
    });

    epub.parse();
  });
}

/**
 * Extract content of a specific chapter from an EPUB file
 * @param manuscriptPath - Path to the EPUB file
 * @param chapterNumber - 1-based chapter number
 */
export function getChapterContent(manuscriptPath: string, chapterNumber: number): Promise<ChapterContent> {
  return new Promise((resolve, reject) => {
    const cleaned = manuscriptPath.replace(/^\/+/, '');
    const fullPath = path.resolve(process.cwd(), cleaned);

    const epub = new EPub(fullPath);

    epub.on('end', () => {
      const chapterIndex = Math.max(0, chapterNumber - 1);
      const chapter = epub.toc[chapterIndex];

      if (!chapter) {
        reject(new Error(`Chapter ${chapterNumber} not found`));
        return;
      }

      // Get the chapter content
      epub.getChapter(chapter.id || `chapter-${chapterIndex}`, (err: Error | null, text: string | null) => {
        if (err) {
          reject(err);
        } else {
          resolve({
            chapter_number: chapterNumber,
            title: chapter.title || `Chapter ${chapterNumber}`,
            content: text || '',
          });
        }
      });
    });

    epub.on('error', (err: Error) => {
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

    epub.on('end', () => {
      resolve({
        title: epub.metadata?.title || 'Untitled',
        author: epub.metadata?.creator || 'Unknown',
        description: epub.metadata?.description || '',
        totalChapters: epub.toc?.length || 0,
        language: epub.metadata?.language || 'en',
      });
    });

    epub.on('error', (err: Error) => {
      reject(err);
    });

    epub.parse();
  });
}
