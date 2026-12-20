// Small helpers shared by the blog list, article cards and the article page.
// Strapi 5 returns flat objects, but older responses nested fields under
// `attributes`, so every helper accepts either shape.

const STRAPI_URL = process.env.REACT_APP_STRAPI_URL;

export const unwrap = (entry) => entry?.attributes ?? entry ?? {};

export function getCoverUrl(entry) {
  const a = unwrap(entry);
  const url = a.cover?.url ?? a.cover?.data?.attributes?.url ?? a.cover?.data?.url;
  if (!url) return null;
  return url.startsWith('http') ? url : `${STRAPI_URL}${url}`;
}

export function getAuthorName(entry) {
  const a = unwrap(entry);
  return a.author?.name ?? a.author?.data?.attributes?.name ?? null;
}

// Average adult reading speed is roughly 200–250 words per minute.
export function getReadingTime(entry) {
  const blocks = unwrap(entry).blocks;
  if (!Array.isArray(blocks) || blocks.length === 0) return null;
  const words = blocks
    .map((block) => block.body || '')
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 225));
}

export function formatArticleDate(entry, options = { month: 'long', day: 'numeric', year: 'numeric' }) {
  const a = unwrap(entry);
  const value = a.publishedAt || a.createdAt;
  return value ? new Date(value).toLocaleDateString('en-US', options) : '';
}

// Some older articles begin their body with "# <title>", which repeats the
// page heading. Drop that first line only when it matches the title.
export function stripDuplicateTitle(markdown, title) {
  if (!markdown || !title) return markdown || '';
  const match = markdown.match(/^\s*#\s+(.+)\n+/);
  if (!match) return markdown;
  const normalize = (s) => s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return normalize(match[1]) === normalize(title) ? markdown.slice(match[0].length) : markdown;
}

// Wide tables would push the page sideways on phones, so each table gets a
// horizontally scrollable wrapper.
export function wrapTables(html) {
  return html
    .replace(/<table>/g, '<div class="table-scroll"><table>')
    .replace(/<\/table>/g, '</table></div>');
}
