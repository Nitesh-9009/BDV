import type { Shloka, ScriptureId } from './types';

const KEY = 'shloka-app:custom:v1';

export function loadCustom(): Shloka[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Shloka[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveCustom(list: Shloka[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function addCustom(sh: Shloka): void {
  const list = loadCustom().filter((x) => x.id !== sh.id);
  list.push(sh);
  saveCustom(list);
}

export function removeCustom(id: string): void {
  saveCustom(loadCustom().filter((x) => x.id !== id));
}

export function makeId(scripture: ScriptureId, chapter: number, verse: number): string {
  return `${scripture}.${chapter}.${verse}.user`;
}

/**
 * Fetch a Bhagavad Gita verse from the public-domain
 * https://vedicscriptures.github.io API. Returns null on failure.
 */
export async function fetchGitaVerse(chapter: number, verse: number): Promise<Partial<Shloka> | null> {
  try {
    const r = await fetch(`https://vedicscriptures.github.io/slok/${chapter}/${verse}`);
    if (!r.ok) return null;
    const j = await r.json();
    // Schema (subset): { slok, transliteration, tej:{ht:..,et:..}, siva:{et}, purohit:{et}, ... }
    const sanskrit: string = (j.slok ?? '').trim();
    const transliteration: string = (j.transliteration ?? '').trim();
    const translation: string =
      j.purohit?.et?.trim() ||
      j.siva?.et?.trim() ||
      j.tej?.et?.trim() ||
      j.gambir?.et?.trim() ||
      '';
    if (!sanskrit) return null;
    return { sanskrit, transliteration, translation };
  } catch {
    return null;
  }
}

/**
 * Fetch a Śrīmad-Bhāgavatam or Caitanya-caritāmṛta verse by scraping
 * vedabase.io. Tries a direct fetch first (works in native Capacitor /
 * Android WebView where there is no CORS), then falls back to multiple
 * public CORS proxies before giving up. Returns null on failure.
 *
 *   scripture  - 'sb' | 'cc'
 *   book       - canto (1-12) for SB, or 'adi' | 'madhya' | 'antya' for CC
 *   chapter    - chapter number
 *   verse      - verse number
 */
export async function fetchVedabaseVerse(
  scripture: 'sb' | 'cc',
  book: string,
  chapter: number,
  verse: number
): Promise<Partial<Shloka> | null> {
  const bookSeg = String(book).trim().toLowerCase();
  if (!bookSeg) return null;
  const url = `https://vedabase.io/en/library/${scripture}/${bookSeg}/${chapter}/${verse}/`;
  const html = await fetchHtmlWithFallbacks(url);
  if (!html) return null;
  return parseVedabaseHtml(html);
}

/**
 * Convenience wrapper that mirrors `fetchGitaVerse` for SB. Pass the canto
 * (1-12), chapter and verse numbers. Returns the same shape so the caller
 * can use it identically.
 */
export async function fetchSbVerse(
  canto: number,
  chapter: number,
  verse: number
): Promise<Partial<Shloka> | null> {
  if (!canto || !chapter || !verse) return null;
  return fetchVedabaseVerse('sb', String(canto), chapter, verse);
}

/**
 * Try fetching a URL as HTML using, in order:
 *   1. Direct fetch (works on Capacitor / native WebView, no CORS).
 *   2. corsproxy.io   (returns body as-is)
 *   3. allorigins.win (wraps in JSON { contents })
 *   4. cors.eu.org    (returns body as-is)
 * Returns the HTML body string on first success, or null.
 */
async function fetchHtmlWithFallbacks(url: string): Promise<string | null> {
  // 1. Direct
  try {
    const r = await fetch(url, { headers: { Accept: 'text/html' } });
    if (r.ok) {
      const t = await r.text();
      if (t && t.length > 200) return t;
    }
  } catch { /* CORS / network: try proxies */ }

  // 2. corsproxy.io
  try {
    const r = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`);
    if (r.ok) {
      const t = await r.text();
      if (t && t.length > 200) return t;
    }
  } catch { /* ignore */ }

  // 3. allorigins (returns JSON-wrapped body)
  try {
    const r = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
    if (r.ok) {
      const j = await r.json();
      const t = typeof j?.contents === 'string' ? j.contents : '';
      if (t && t.length > 200) return t;
    }
  } catch { /* ignore */ }

  // 4. cors.eu.org
  try {
    const r = await fetch(`https://cors.eu.org/${url}`);
    if (r.ok) {
      const t = await r.text();
      if (t && t.length > 200) return t;
    }
  } catch { /* ignore */ }

  return null;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)));
}

function pickBlock(html: string, classFragment: string): string {
  // Find <div class="...classFragment..."> ... </div> (greedy, balanced enough for vedabase).
  const re = new RegExp(`<div[^>]*class="[^"]*${classFragment}[^"]*"[^>]*>([\\s\\S]*?)<\\/div>\\s*<\\/div>`, 'i');
  const m = re.exec(html);
  if (m) return m[1];
  // Fallback: simpler match.
  const re2 = new RegExp(`<div[^>]*class="[^"]*${classFragment}[^"]*"[^>]*>([\\s\\S]*?)<\\/div>`, 'i');
  const m2 = re2.exec(html);
  return m2 ? m2[1] : '';
}

function stripTags(s: string): string {
  return decodeEntities(
    s
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>\s*<p[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n')
    .trim();
}

function parseVedabaseHtml(html: string): Partial<Shloka> | null {
  // vedabase.io has rotated through several class naming schemes over the
  // years. Try each in turn for every field so the scraper stays useful.
  const sanskritCandidates    = ['r-devanagari', 'av-devanagari', 'wrapper-devanagari', 'devanagari'];
  const translitCandidates    = ['r-verse-text', 'r-verse', 'av-verse_text', 'wrapper-verse-text', 'verse-text'];
  const translationCandidates = ['r-translation', 'av-translation', 'wrapper-translation', 'translation'];

  const pickAny = (classes: string[]): string => {
    for (const c of classes) {
      const v = stripTags(pickBlock(html, c));
      if (v) return v;
    }
    return '';
  };

  const sanskrit       = pickAny(sanskritCandidates);
  const transliteration = pickAny(translitCandidates);
  const translation    = pickAny(translationCandidates);

  if (!sanskrit && !transliteration && !translation) return null;
  return { sanskrit, transliteration, translation };
}
