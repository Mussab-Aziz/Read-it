/**
 * HTML Sanitizer Utility
 * Removes HTML tags and sanitizes content for display
 */

/**
 * Strip HTML tags and decode HTML entities
 */
export function stripHtmlTags(html: string): string {
  if (!html) return '';

  let text = html;

  // Decode HTML entities
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&apos;/g, "'");
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&#34;/g, '"');
  text = text.replace(/&#x27;/g, "'");
  text = text.replace(/&#x2F;/g, '/');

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

/**
 * Check if content contains HTML tags
 */
export function containsHtml(text: string): boolean {
  return /<[^>]+>/g.test(text);
}

/**
 * Sanitize content for display
 */
export function sanitizeContent(content: string): string {
  if (containsHtml(content)) {
    console.warn('⚠️ Content contains HTML tags, stripping...');
    return stripHtmlTags(content);
  }
  return content;
}
