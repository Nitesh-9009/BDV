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
 * Fetch a Śrīmad-Bhāgavatam or Caitanya-caritāmṛta verse from vedabase.io.
 *
 * Strategy:
 *   1. Direct fetch (works in native Capacitor WebView when vedabase ships
 *      CORS headers, otherwise the browser will refuse and we fall through).
 *   2. Jina Reader (https://r.jina.ai) with `X-Return-Format: html` — this
 *      returns the full server-rendered vedabase HTML through a free,
 *      CORS-enabled relay. This is the reliable path for the PWA.
 *   3. Other public CORS proxies as last-resort fallbacks.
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
  const parsed = parseVedabaseHtml(html);
  if (!parsed) return null;
  // Require at least one of the three fields to be non-empty.
  if (!parsed.sanskrit && !parsed.transliteration && !parsed.translation) return null;
  return parsed;
}

/**
 * Convenience wrapper that mirrors `fetchGitaVerse` for Śrīmad-Bhāgavatam.
 * Takes three inputs — canto (1-12), chapter, verse — and returns the same
 * shape as `fetchGitaVerse` so callers can use them interchangeably.
 */
export async function fetchSbVerse(
  canto: number,
  chapter: number,
  verse: number
): Promise<Partial<Shloka> | null> {
  if (!canto || canto < 1 || canto > 12) return null;
  if (!chapter || !verse) return null;
  return fetchVedabaseVerse('sb', String(canto), chapter, verse);
}

/**
 * Convenience wrapper for Caitanya-caritāmṛta. `lila` is 'adi' | 'madhya' | 'antya'.
 */
export async function fetchCcVerse(
  lila: 'adi' | 'madhya' | 'antya',
  chapter: number,
  verse: number
): Promise<Partial<Shloka> | null> {
  if (!lila || !chapter || !verse) return null;
  return fetchVedabaseVerse('cc', lila, chapter, verse);
}

/** Returns true only if the response looks like an actual vedabase verse page. */
function looksLikeVedabaseHtml(s: string): boolean {
  if (!s || s.length < 500) return false;
  return s.includes('av-verse_text')
      || s.includes('av-translation')
      || s.includes('av-devanagari')
      || s.includes('av-bengali');
}

/**
 * Try fetching a URL as HTML using, in order:
 *   1. Direct fetch (works on native WebView when CORS allows).
 *   2. r.jina.ai with X-Return-Format: html (free, CORS-enabled relay).
 *   3. corsproxy.io
 *   4. allorigins.win (JSON-wrapped)
 *   5. cors.eu.org
 * Returns the HTML body string on first valid response, or null.
 */
async function fetchHtmlWithFallbacks(url: string): Promise<string | null> {
  // 1. Direct
  try {
    const r = await fetch(url, { headers: { Accept: 'text/html' } });
    if (r.ok) {
      const t = await r.text();
      if (looksLikeVedabaseHtml(t)) return t;
    }
  } catch { /* CORS / network: try proxies */ }

  // 2. Jina Reader in HTML mode — strip the leading scheme so the path is
  //    "https://r.jina.ai/https://vedabase.io/...".
  try {
    const r = await fetch(`https://r.jina.ai/${url}`, {
      headers: {
        'X-Return-Format': 'html',
        'Accept': 'text/html'
      }
    });
    if (r.ok) {
      const t = await r.text();
      if (looksLikeVedabaseHtml(t)) return t;
    }
  } catch { /* ignore */ }

  // 3. corsproxy.io
  try {
    const r = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`);
    if (r.ok) {
      const t = await r.text();
      if (looksLikeVedabaseHtml(t)) return t;
    }
  } catch { /* ignore */ }

  // 4. allorigins (returns JSON-wrapped body)
  try {
    const r = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
    if (r.ok) {
      const j = await r.json();
      const t = typeof j?.contents === 'string' ? j.contents : '';
      if (looksLikeVedabaseHtml(t)) return t;
    }
  } catch { /* ignore */ }

  // 5. cors.eu.org
  try {
    const r = await fetch(`https://cors.eu.org/${url}`);
    if (r.ok) {
      const t = await r.text();
      if (looksLikeVedabaseHtml(t)) return t;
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
  // Find the opening <div class="...classFragment..."> ... then capture
  // everything up to the next vedabase section (av-...) or end of document.
  // This is robust to arbitrary nesting depth inside the section.
  const openRe = new RegExp(`<div[^>]*class="[^"]*\\b${classFragment}\\b[^"]*"[^>]*>`, 'i');
  const m = openRe.exec(html);
  if (!m) return '';
  const start = m.index + m[0].length;
  const tail = html.slice(start);
  // Stop at the next av-* section, the pager / prev-next nav (`mt-10`),
  // any <nav>/<aside>/<footer>, or the end of <main>. Without these last
  // boundaries, the final av-* section (e.g. CC translation when there is
  // no purport) would swallow page-chrome links like "Previous chapter".
  const stopRe = /<div[^>]*class="[^"]*\bav-[a-z_-]+\b[^"]*"[^>]*>|<div[^>]*class="[^"]*\bmt-10\b|<\/main\b|<footer\b|<nav\b|<aside\b|<div[^>]*class="[^"]*\bfooter\b/i;
  const stop = stopRe.exec(tail);
  return stop ? tail.slice(0, stop.index) : tail;
}

function stripTags(s: string): string {
  return decodeEntities(
    s
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>\s*<p[^>]*>/gi, '\n')
      .replace(/<\/div>/gi, '\n')
      .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, '') // drop section labels
      .replace(/<[^>]+>/g, '')
  )
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => {
      // Drop stray section labels and pager link text that sometimes leaks
      // through when an av-* section is followed by navigation chrome.
      if (!l) return false;
      const lc = l.toLowerCase();
      if (/^(translation|devanagari|bengali|verse text|synonyms|purport)$/i.test(lc)) return false;
      if (/^(previous|next)\s+(verse|chapter|canto|l[īi]l[āa]|book)\b/i.test(lc)) return false;
      if (/^(chapter|canto)\s+\d+\b/i.test(lc)) return false;
      return true;
    })
    .join('\n')
    .trim();
}

function parseVedabaseHtml(html: string): Partial<Shloka> | null {
  // vedabase.io is a Next.js app that server-renders verse content into
  // <div class="av-..."> sections. SB uses av-devanagari; CC uses av-bengali
  // for the original script. We try several historical class names for
  // resilience against future markup tweaks.
  const sanskritCandidates    = ['av-devanagari', 'av-bengali', 'r-devanagari', 'wrapper-devanagari'];
  const translitCandidates    = ['av-verse_text', 'r-verse-text', 'wrapper-verse-text', 'r-verse'];
  const translationCandidates = ['av-translation', 'r-translation', 'wrapper-translation'];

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
