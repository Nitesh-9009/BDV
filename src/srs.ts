import type { CardState, Grade, ShlokaList } from './types';

const STORAGE_KEY = 'shloka-app:cards:v2';
const DAY_MS = 24 * 60 * 60 * 1000;
/** Days of successful recall that mark a verse as fully practised. */
export const PRACTICE_DAYS = 3;

export function todayKey(now = Date.now()): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function newCard(id: string, list: ShlokaList = 'learn'): CardState {
  return {
    id,
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    due: Date.now(),
    lapses: 0,
    successDays: [],
    list,
  };
}

/** Fill in missing fields and give every old card a list (default: revise). */
function normalize(raw: Record<string, any>): Record<string, CardState> {
  const out: Record<string, CardState> = {};
  for (const [id, value] of Object.entries(raw || {})) {
    const { memorised: _drop, ...rest } = value || {};
    out[id] = {
      ...newCard(id, rest.list === 'learn' ? 'learn' : 'revise'),
      ...rest,
      id,
      list: rest.list === 'learn' ? 'learn' : 'revise',
    };
  }
  return out;
}

export function loadCards(): Record<string, CardState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return migrateFromV1();
    return normalize(JSON.parse(raw));
  } catch {
    return {};
  }
}

function migrateFromV1(): Record<string, CardState> {
  try {
    const old = localStorage.getItem('shloka-app:cards:v1');
    if (!old) return {};
    const parsed = JSON.parse(old) as Record<string, Partial<CardState>>;
    const out: Record<string, CardState> = {};
    for (const id of Object.keys(parsed)) {
      out[id] = { ...newCard(id, 'revise'), ...parsed[id], id } as CardState;
    }
    saveCards(out);
    localStorage.removeItem('shloka-app:cards:v1');
    return out;
  } catch { return {}; }
}

export function saveCards(cards: Record<string, CardState>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

export function getOrCreate(cards: Record<string, CardState>, id: string): CardState {
  return cards[id] ?? newCard(id);
}

// ---------- To learn / To revise lists ----------

/** The list a card belongs to (old cards count as revision). */
export function listOf(card: CardState | undefined): ShlokaList | null {
  if (!card) return null;
  return card.list ?? 'revise';
}

/** All shloka ids that sit in the given list. */
export function idsInList(cards: Record<string, CardState>, list: ShlokaList): string[] {
  return Object.values(cards).filter((c) => listOf(c) === list).map((c) => c.id);
}

/** Put a shloka in a list (creates the card if it is not there yet). */
export function setList(
  cards: Record<string, CardState>,
  id: string,
  list: ShlokaList
): Record<string, CardState> {
  const card = cards[id] ?? newCard(id, list);
  return { ...cards, [id]: { ...card, list } };
}

/** Take a shloka out of its list and forget its practice data. */
export function removeCard(
  cards: Record<string, CardState>,
  id: string
): Record<string, CardState> {
  const next = { ...cards };
  delete next[id];
  return next;
}

// ---------- Spaced repetition ----------

export function review(card: CardState, grade: Grade, now = Date.now()): CardState {
  let { ease, intervalDays, reps, lapses, successDays } = card;

  if (grade === 0) {
    reps = 0;
    lapses += 1;
    intervalDays = 0;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    if (reps === 0) intervalDays = grade === 1 ? 1 : grade === 2 ? 2 : 4;
    else if (reps === 1) intervalDays = grade === 1 ? 3 : grade === 2 ? 6 : 9;
    else intervalDays = Math.round(intervalDays * ease * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1));
    reps += 1;
    ease = Math.max(1.3, ease + (grade === 3 ? 0.15 : grade === 2 ? 0 : -0.15));

    if (grade >= 2) {
      const tk = todayKey(now);
      if (!successDays.includes(tk)) successDays = [...successDays, tk];
    }
  }

  const due = now + intervalDays * DAY_MS;
  return { ...card, ease, intervalDays, reps, lapses, due, lastReviewed: now, successDays };
}

export function isDue(card: CardState, now = Date.now()): boolean {
  return card.due <= now;
}

/** Verses in the To revise list that are due now. */
export function dueCount(cards: Record<string, CardState>, ids: string[], now = Date.now()): number {
  return ids.filter((id) => {
    const c = cards[id];
    return c && listOf(c) === 'revise' && isDue(c, now);
  }).length;
}

export function progressFor(card: CardState | undefined): number {
  if (!card) return 0;
  return Math.min(card.successDays.length / PRACTICE_DAYS, 1);
}
