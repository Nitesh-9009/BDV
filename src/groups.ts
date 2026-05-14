import type { GroupId, NoteEntry, Shloka } from './types';

export const GROUPS: { id: GroupId; name: string; emoji: string; color: string; tagline: string }[] = [
  { id: 'yudhisthira', name: 'Yudhiṣṭhira', emoji: '☸',  color: '#fbbf24', tagline: 'Dharma & truth' },
  { id: 'bhima',       name: 'Bhīma',        emoji: '⚔',  color: '#f97316', tagline: 'Strength & devotion' },
  { id: 'arjuna',      name: 'Arjuna',       emoji: '🏹', color: '#a78bfa', tagline: 'Focus & surrender' },
  { id: 'nakula',      name: 'Nakula',       emoji: '🐎', color: '#22d3ee', tagline: 'Beauty & service' }
];

const LOCAL_KEY = (g: GroupId) => `shloka-app:group:${g}:v1`;
const MEMBER_KEY = 'shloka-app:groupMember:v1';

export function getMyGroup(): GroupId | null {
  return (localStorage.getItem(MEMBER_KEY) as GroupId | null) ?? null;
}
export function setMyGroup(g: GroupId | null) {
  if (g) localStorage.setItem(MEMBER_KEY, g);
  else localStorage.removeItem(MEMBER_KEY);
}

const NICK_KEY = 'shloka-app:nickname:v1';
export function getNickname(): string {
  return localStorage.getItem(NICK_KEY) ?? '';
}
export function setNickname(n: string) {
  localStorage.setItem(NICK_KEY, n);
}

/** Local cache of group shlokas (also the only storage if Firebase is not configured) */
export function loadLocalGroup(g: GroupId): Shloka[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY(g));
    return raw ? (JSON.parse(raw) as Shloka[]) : [];
  } catch { return []; }
}
export function saveLocalGroup(g: GroupId, list: Shloka[]) {
  localStorage.setItem(LOCAL_KEY(g), JSON.stringify(list));
}

export function loadAllLocalGroups(): Shloka[] {
  return GROUPS.flatMap((g) => loadLocalGroup(g.id));
}

/** Add a collaborative note to an existing group shloka. */
export async function addNoteToGroupShloka(
  g: GroupId,
  shlokaId: string,
  text: string,
  by: string
): Promise<NoteEntry | null> {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const entry: NoteEntry = {
    id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    by: by || 'anon',
    at: Date.now(),
    text: trimmed,
  };
  const list = loadLocalGroup(g);
  const idx = list.findIndex((s) => s.id === shlokaId);
  if (idx === -1) return null;
  const updated: Shloka = {
    ...list[idx],
    studentNotes: [...(list[idx].studentNotes || []), entry],
  };
  const next = [...list];
  next[idx] = updated;
  saveLocalGroup(g, next);

  const fb = await getFirebase();
  if (fb) {
    try { await fb.add(g, updated); } catch { /* offline ok */ }
  }
  return entry;
}

/** Delete a note (only by its author or for cleanup). */
export async function deleteNoteFromGroupShloka(
  g: GroupId,
  shlokaId: string,
  noteId: string
): Promise<void> {
  const list = loadLocalGroup(g);
  const idx = list.findIndex((s) => s.id === shlokaId);
  if (idx === -1) return;
  const updated: Shloka = {
    ...list[idx],
    studentNotes: (list[idx].studentNotes || []).filter((n) => n.id !== noteId),
  };
  const next = [...list];
  next[idx] = updated;
  saveLocalGroup(g, next);
  const fb = await getFirebase();
  if (fb) { try { await fb.add(g, updated); } catch { /* noop */ } }
}

// ---------- Firebase (lazy) ----------

interface FirestoreLike {
  isReady: boolean;
  subscribe: (g: GroupId, cb: (list: Shloka[]) => void) => () => void;
  add: (g: GroupId, sh: Shloka) => Promise<void>;
  remove: (g: GroupId, id: string) => Promise<void>;
}

let _fb: FirestoreLike | null = null;

// Public Firebase web config — safe to commit. Security comes from Firestore rules.
const DEFAULT_FIREBASE_CONFIG: Record<string, string> = {
  apiKey: "AIzaSyDquIjhbPgGeuOe5urtPABTAXYgXmZE7kM",
  authDomain: "shloka-bdv.firebaseapp.com",
  projectId: "shloka-bdv",
  storageBucket: "shloka-bdv.firebasestorage.app",
  messagingSenderId: "133144906445",
  appId: "1:133144906445:web:222dc3961d6b4c08d63784",
  measurementId: "G-NX2NGF1JCD"
};

export async function getFirebase(): Promise<FirestoreLike | null> {
  if (_fb) return _fb;

  const cfgRaw = import.meta.env.VITE_FIREBASE_CONFIG as string | undefined;
  let cfg: Record<string, string> = DEFAULT_FIREBASE_CONFIG;
  if (cfgRaw) {
    try { cfg = JSON.parse(cfgRaw); }
    catch { console.warn('VITE_FIREBASE_CONFIG is not valid JSON; using default.'); }
  }

  try {
    const { initializeApp } = await import('firebase/app');
    const fs = await import('firebase/firestore');
    const app = initializeApp(cfg);
    const db = fs.getFirestore(app);

    _fb = {
      isReady: true,
      subscribe(g, cb) {
        const col = fs.collection(db, 'groups', g, 'shlokas');
        // No orderBy: avoids dropping docs with missing fields and removes
        // the need for a composite index. We sort client-side.
        const unsub = fs.onSnapshot(col, (snap) => {
          const list = snap.docs
            .map((d) => d.data() as Shloka)
            .sort((a, b) =>
              ((a.chapter ?? 0) - (b.chapter ?? 0)) ||
              ((a.verse ?? 0) - (b.verse ?? 0)) ||
              ((a.addedAt ?? 0) - (b.addedAt ?? 0))
            );
          saveLocalGroup(g, list); // mirror locally for offline
          cb(list);
        }, (err) => {
          console.error('[shloka] Firestore subscribe error for group', g, err);
        });
        return unsub;
      },
      async add(g, sh) {
        try {
          await fs.setDoc(fs.doc(db, 'groups', g, 'shlokas', sh.id), sh);
        } catch (err) {
          console.error('[shloka] Firestore write failed:', err);
          throw err;
        }
      },
      async remove(g, id) {
        await fs.deleteDoc(fs.doc(db, 'groups', g, 'shlokas', id));
      }
    };
    return _fb;
  } catch (err) {
    console.warn('Firebase init failed; falling back to local-only:', err);
    return null;
  }
}
