export type ScriptureId = 'bg' | 'sb' | 'cc';

export interface Scripture {
  id: ScriptureId;
  name: string;
  shortName: string;
  description: string;
}

export interface Shloka {
  id: string;            // e.g. "bg.2.13"
  scripture: ScriptureId;
  ref: string;           // human readable reference, e.g. "BG 2.13"
  chapter: number;
  verse: number;
  /** Devanagari Sanskrit (or Bengali for CC) */
  sanskrit: string;
  /** IAST / roman transliteration */
  transliteration: string;
  /** English translation */
  translation: string;
  /** Optional word-for-word or notes */
  notes?: string;
}

/** SM-2 lite review card state, per shloka, persisted in localStorage. */
export interface CardState {
  id: string;
  ease: number;          // ease factor, default 2.5
  intervalDays: number;  // current interval
  reps: number;          // successful reps in a row
  due: number;           // unix ms
  lastReviewed?: number;
  lapses: number;
}

export type Grade = 0 | 1 | 2 | 3; // Again, Hard, Good, Easy
