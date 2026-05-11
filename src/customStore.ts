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
