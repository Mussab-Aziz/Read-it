import { EPub } from 'epub2';
import path from 'path';

export interface ChapterInfo {
  chapter_number: number;
  title: string;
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
      }));
      resolve(chapters);
    });

    epub.on('error', (err: Error) => {
      reject(err);
    });

    epub.parse();
  });
}
