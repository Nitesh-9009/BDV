import type { GroupId, NoteEntry, Shloka } from './types';

export const GROUPS: { id: GroupId; name: string; emoji: string; color: string; tagline: string }[] = [
  { id: 'yudhisthira', name: 'Dharma Group',  emoji: '☸',  color: '#fbbf24', tagline: 'Memorise together' },
  { id: 'arjuna',      name: 'Bhakti Group',  emoji: '🏹', color: '#a78bfa', tagline: 'Memorise together' },
  { id: 'nakula',      name: 'Seva Group',    emoji: '🐎', color: '#22d3ee', tagline: 'Memorise together' },
  { id: 'bhima',       name: 'Gyaan Group',   emoji: '⚔',  color: '#f97316', tagline: 'Memorise together' },
  { id: 'sahadeva',    name: 'Sadhana Group', emoji: '🪕', color: '#34d399', tagline: 'Memorise together' }
];

const LOCAL_KEY = (g: GroupId) => `shloka-app:group:${g}:v1`;
const MEMBER_KEY = 'shloka-app:groupMember:v1';
const ACCESS_KEY = 'shloka-app:groupAccess:v1';

// SHA-256 hashes of the per-group join passwords.
// Plaintext (share these with students out-of-band; do NOT commit them):
//   Year '24 (yudhisthira) -> dharma-24-gita
//   Year '25 (arjuna)      -> focus-25-gita
//   Shloka group (nakula)  -> shloka-group-2026
// Rotating a password = compute new SHA-256 hex and replace the value below.
const GROUP_PASSWORD_HASHES: Partial<Record<GroupId, string>> = {
  yudhisthira: 'de016839a41b44c8b734bbed9e28598445929e216871748b870cf3482a87767d',
  arjuna:      '8bd1aca144fd641ce7214986c57e48471477fb9f6cb90e5a08c4ff5151c680d9',
  nakula:      '4f0ea346ebb8851cd01d5ba86fc36458442f9f2261b37c67f6e8dcac61d40036'
};

function loadAccess(): GroupId[] {
  try {
    const raw = localStorage.getItem(ACCESS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}
function saveAccess(list: GroupId[]) {
  localStorage.setItem(ACCESS_KEY, JSON.stringify(Array.from(new Set(list))));
}

export function hasGroupAccess(g: GroupId): boolean {
  // Groups without a password are open to everyone.
  if (!GROUP_PASSWORD_HASHES[g]) return true;
  return loadAccess().includes(g);
}

export function groupRequiresPassword(g: GroupId): boolean {
  return !!GROUP_PASSWORD_HASHES[g];
}

async function sha256Hex(s: string): Promise<string> {
  const enc = new TextEncoder().encode(s);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Returns true on success and persists access for this device. */
export async function verifyGroupPassword(g: GroupId, password: string): Promise<boolean> {
  const expected = GROUP_PASSWORD_HASHES[g];
  if (!expected) return true; // no password required
  const got = await sha256Hex(password.trim());
  if (got === expected) {
    saveAccess([...loadAccess(), g]);
    return true;
  }
  return false;
}

export function revokeGroupAccess(g: GroupId) {
  saveAccess(loadAccess().filter((x) => x !== g));
}

/** Grant this device access to a set of groups (used by the login flow). */
export function grantGroupAccess(ids: GroupId[]) {
  saveAccess([...loadAccess(), ...ids]);
}

/** Remove all stored group access (used on logout). */
export function clearAllGroupAccess() {
  localStorage.removeItem(ACCESS_KEY);
}

/**
 * Find which group a password unlocks, without revealing any group names in
 * the UI. Returns the matching GroupId (and persists access for this device)
 * or null if no group matches.
 */
export async function findGroupByPassword(password: string): Promise<GroupId | null> {
  const got = await sha256Hex(password.trim());
  for (const [id, hash] of Object.entries(GROUP_PASSWORD_HASHES)) {
    if (hash === got) {
      saveAccess([...loadAccess(), id as GroupId]);
      return id as GroupId;
    }
  }
  return null;
}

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
          // Firestore rejects `undefined` field values — drop any before write.
          const clean = Object.fromEntries(
            Object.entries(sh).filter(([, v]) => v !== undefined)
          );
          await fs.setDoc(fs.doc(db, 'groups', g, 'shlokas', sh.id), clean);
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
