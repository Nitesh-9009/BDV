export type ScriptureId = 'bg' | 'sb' | 'cc' | 'others';
export type GroupId = 'nakula' | 'arjuna' | 'bhima' | 'yudhisthira' | 'sahadeva';

export interface Scripture {
  id: ScriptureId;
  name: string;
  shortName: string;
  description: string;
}

export interface NoteEntry {
  id: string;
  by: string;
  at: number;
  text: string;
}

export interface Shloka {
  id: string;
  scripture: ScriptureId;
  ref: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  translation: string;
  notes?: string;
  groupId?: GroupId;
  addedBy?: string;
  addedAt?: number;
  studentNotes?: NoteEntry[];
  /** Optional category / tag label, searchable and used to group verses. */
  title?: string;
  /** Optional word-by-word meanings or synonyms. */
  meanings?: string;
  /** Optional purport / commentary. */
  purport?: string;
}

export interface CardState {
  id: string;
  ease: number;
  intervalDays: number;
  reps: number;
  due: number;
  lastReviewed?: number;
  lapses: number;
  /** Distinct calendar days (yyyy-mm-dd) on which this card got a Good/Easy review. */
  successDays: string[];
  /** Becomes true once successDays.length >= 3. */
  memorised: boolean;
}

export type Grade = 0 | 1 | 2 | 3;
