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
 * vedabase.io through a CORS proxy. Best-effort; returns null on failure.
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
  const proxied = `https://corsproxy.io/?${encodeURIComponent(url)}`;
  try {
    const r = await fetch(proxied);
    if (!r.ok) return null;
    const html = await r.text();
    return parseVedabaseHtml(html);
  } catch {
    return null;
  }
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
  // vedabase.io classes used at time of writing:
  //   r-devanagari, r-verse-text, r-verse (transliteration), r-synonyms, r-translation
  const sanskrit = stripTags(pickBlock(html, 'r-devanagari') || pickBlock(html, 'av-devanagari'));
  const transliteration = stripTags(pickBlock(html, 'r-verse') || pickBlock(html, 'av-verse_text'));
  const translation = stripTags(pickBlock(html, 'r-translation') || pickBlock(html, 'av-translation'));
  if (!sanskrit && !transliteration && !translation) return null;
  return { sanskrit, transliteration, translation };
}
