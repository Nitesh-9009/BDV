import type { CardState, Grade } from './types';

const STORAGE_KEY = 'shloka-app:cards:v2';
const DAY_MS = 24 * 60 * 60 * 1000;
export const MEMORISED_THRESHOLD = 3;

export function todayKey(now = Date.now()): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function newCard(id: string): CardState {
  return {
    id,
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    due: Date.now(),
    lapses: 0,
    successDays: [],
    memorised: false
  };
}

export function loadCards(): Record<string, CardState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return migrateFromV1();
    return JSON.parse(raw) as Record<string, CardState>;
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
      out[id] = { ...newCard(id), ...parsed[id], successDays: [], memorised: false };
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

export function review(card: CardState, grade: Grade, now = Date.now()): CardState {
  let { ease, intervalDays, reps, lapses, successDays, memorised } = card;

  if (grade === 0) {
    reps = 0;
    lapses += 1;
    intervalDays = 0;
    ease = Math.max(1.3, ease - 0.2);
    // A verse you just blanked on shouldn't stay in the "Memorised" pile —
    // resurface it for review. successDays is kept, so a single good recall
    // re-confirms it rather than forcing the whole 3-day streak again.
    memorised = false;
  } else {
    if (reps === 0) intervalDays = grade === 1 ? 1 : grade === 2 ? 2 : 4;
    else if (reps === 1) intervalDays = grade === 1 ? 3 : grade === 2 ? 6 : 9;
    else intervalDays = Math.round(intervalDays * ease * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1));
    reps += 1;
    ease = Math.max(1.3, ease + (grade === 3 ? 0.15 : grade === 2 ? 0 : -0.15));

    // Track consecutive-day successes for memorisation
    if (grade >= 2) {
      const tk = todayKey(now);
      if (!successDays.includes(tk)) successDays = [...successDays, tk];
      if (successDays.length >= MEMORISED_THRESHOLD) memorised = true;
    }
  }

  const due = now + intervalDays * DAY_MS;
  return { ...card, ease, intervalDays, reps, lapses, due, lastReviewed: now, successDays, memorised };
}

export function isDue(card: CardState, now = Date.now()): boolean {
  return card.due <= now;
}

export function dueCount(cards: Record<string, CardState>, ids: string[], now = Date.now()): number {
  return ids.filter((id) => {
    const c = cards[id];
    return c && !c.memorised && isDue(c, now);
  }).length;
}

export function memorisedIds(cards: Record<string, CardState>): string[] {
  return Object.values(cards).filter((c) => c.memorised).map((c) => c.id);
}

export function progressFor(card: CardState | undefined): number {
  if (!card) return 0;
  if (card.memorised) return 1;
  return Math.min(card.successDays.length / MEMORISED_THRESHOLD, 1);
}
