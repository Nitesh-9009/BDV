import type { CardState, Grade } from './types';

const STORAGE_KEY = 'shloka-app:cards:v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export function newCard(id: string): CardState {
  return {
    id,
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    due: Date.now(),
    lapses: 0
  };
}

export function loadCards(): Record<string, CardState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CardState>;
  } catch {
    return {};
  }
}

export function saveCards(cards: Record<string, CardState>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

export function getOrCreate(
  cards: Record<string, CardState>,
  id: string
): CardState {
  return cards[id] ?? newCard(id);
}

/**
 * SM-2 lite. Grades:
 *   0 = Again (failed)
 *   1 = Hard
 *   2 = Good
 *   3 = Easy
 */
export function review(card: CardState, grade: Grade, now = Date.now()): CardState {
  let { ease, intervalDays, reps, lapses } = card;

  if (grade === 0) {
    reps = 0;
    lapses += 1;
    intervalDays = 0; // see again today
    ease = Math.max(1.3, ease - 0.2);
  } else {
    if (reps === 0) intervalDays = grade === 1 ? 1 : grade === 2 ? 2 : 4;
    else if (reps === 1) intervalDays = grade === 1 ? 3 : grade === 2 ? 6 : 9;
    else intervalDays = Math.round(intervalDays * ease * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1));
    reps += 1;
    ease = Math.max(1.3, ease + (grade === 3 ? 0.15 : grade === 2 ? 0 : -0.15));
  }

  const due = now + intervalDays * DAY_MS;
  return { ...card, ease, intervalDays, reps, lapses, due, lastReviewed: now };
}

export function isDue(card: CardState, now = Date.now()): boolean {
  return card.due <= now;
}

export function dueCount(cards: Record<string, CardState>, ids: string[], now = Date.now()): number {
  return ids.filter((id) => {
    const c = cards[id];
    return !c || isDue(c, now);
  }).length;
}
