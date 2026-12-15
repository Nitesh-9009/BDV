import type { GroupId, NoteEntry, Shloka } from './types';

export interface GroupMeta {
  id: string;
  name: string;
  emoji: string;
  color: string;
  passcodeHash: string; // SHA-256 hex of the member (read + comment) passcode
  leaderHash?: string;  // SHA-256 hex of the leader (add + remove verses) passcode
  createdAt: number;
}

// Visual palette assigned to groups in order of creation.
const PALETTE: { emoji: string; color: string }[] = [
  { emoji: '📿', color: 'var(--teal)' },
  { emoji: '🏹', color: 'var(--lilac)' },
  { emoji: '🪔', color: 'var(--yellow)' },
  { emoji: '🌸', color: 'var(--peach)' },
  { emoji: '🪕', color: 'var(--mint, #DEEDDC)' },
  { emoji: '☸', color: 'var(--sky)' },
];

// Built-in groups that ship with the app. Their passcode hashes are compiled
// in, so they work on every device without any Firestore round-trip.
//   Shloka group -> member: shloka-2026  · leader: shloka-leader-2026
//   Arjuna group -> member: arjuna-verse-2027  · leader: arjuna-verse-leader-2027
const DEFAULT_GROUPS: GroupMeta[] = [
  { id: 'shloka', name: 'Shloka group', emoji: '📿', color: 'var(--teal)',  passcodeHash: '00fbf4fc88eb62a3af1404dae7e3bc49e6a8b244b43e5285dc50dfb72287a048', leaderHash: 'b0d34c865d43baf4e7d2e4fa9d55f9e5b707ef92d1c3990ef0413265f0688e1d', createdAt: 0 },
  { id: 'arjuna', name: 'Arjuna group', emoji: '🏹', color: 'var(--lilac)', passcodeHash: '9932dae1e8b4e2721bdd7df481b78466e6be081b105347c24191ddea90b47cd3', leaderHash: '27aab9c71149f6debd8ed830dee183c5e0a055ab9745848802255a56352309c0', createdAt: 0 },
];

const GROUPS_KEY = 'shloka-app:groupsMeta:v1';
const MEMBER_KEY = 'shloka-app:groupMember:v1';
const ACCESS_KEY = 'shloka-app:groupAccess:v1';
const LOCAL_KEY = (g: GroupId) => `shloka-app:group:${g}:v1`;

// Admin-created groups cached locally (mirrors Firestore `appGroups`).
function loadGroupsCache(): GroupMeta[] {
  try {
    const raw = localStorage.getItem(GROUPS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}
function saveGroupsCache(list: GroupMeta[]) {
  // Never persist the built-in defaults; they live in code.
  const extras = list.filter((g) => !DEFAULT_GROUPS.some((d) => d.id === g.id));
  localStorage.setItem(GROUPS_KEY, JSON.stringify(extras));
}

/** All groups known to this device (built-ins + admin-created). */
export function getGroups(): GroupMeta[] {
  const byId = new Map<string, GroupMeta>();
  for (const g of DEFAULT_GROUPS) byId.set(g.id, g);
  for (const g of loadGroupsCache()) byId.set(g.id, g);
  return [...byId.values()].sort((a, b) => a.createdAt - b.createdAt);
}

export function getGroup(id: GroupId): GroupMeta | undefined {
  return getGroups().find((g) => g.id === id);
}

function slug(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'group';
}

async function sha256Hex(s: string): Promise<string> {
  const enc = new TextEncoder().encode(s);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Admin action: create a new group with a member passcode + leader passcode. */
export async function createGroup(name: string, memberPasscode: string, leaderPasscode: string): Promise<GroupMeta> {
  const id = `${slug(name)}-${Math.random().toString(36).slice(2, 6)}`;
  const passcodeHash = await sha256Hex(memberPasscode.trim());
  const leaderHash = await sha256Hex(leaderPasscode.trim());
  const pick = PALETTE[getGroups().length % PALETTE.length];
  const meta: GroupMeta = {
    id, name: name.trim(), emoji: pick.emoji, color: pick.color, passcodeHash, leaderHash, createdAt: Date.now(),
  };
  saveGroupsCache([...loadGroupsCache(), meta]);
  const fb = await getFirebase();
  if (fb) { try { await fb.addGroup(meta); } catch { /* offline ok */ } }
  return meta;
}

/** Admin action: remove a group definition (its shlokas are left untouched). */
export async function deleteGroup(id: GroupId): Promise<void> {
  if (DEFAULT_GROUPS.some((d) => d.id === id)) return; // can't delete built-ins
  saveGroupsCache(loadGroupsCache().filter((g) => g.id !== id));
  const fb = await getFirebase();
  if (fb) { try { await fb.removeGroup(id); } catch { /* noop */ } }
}

/** Pull the latest admin-created groups from Firestore into the local cache. */
export async function refreshGroups(): Promise<GroupMeta[]> {
  const fb = await getFirebase();
  if (fb) {
    try {
      const remote = await fb.fetchGroups();
      saveGroupsCache(remote);
    } catch { /* offline ok */ }
  }
  return getGroups();
}

/** Live updates of the group registry (admin screens). */
export function subscribeGroups(cb: (groups: GroupMeta[]) => void): () => void {
  let unsub: (() => void) | null = null;
  (async () => {
    const fb = await getFirebase();
    if (!fb) { cb(getGroups()); return; }
    unsub = fb.subscribeGroups((remote) => {
      saveGroupsCache(remote);
      cb(getGroups());
    });
  })();
  return () => { if (unsub) unsub(); };
}

/**
 * Match a passcode against every group. A passcode can unlock a group either as
 * a normal member (read + comment) or as a leader (add + remove verses). Checks
 * built-in groups first, then refreshes admin-created groups from Firestore so
 * newly made groups work straight away on every device.
 */
export interface PasscodeMatch { group: GroupMeta; asLeader: boolean; }

function matchPasscode(hash: string): PasscodeMatch | null {
  for (const g of getGroups()) {
    if (g.leaderHash && g.leaderHash === hash) return { group: g, asLeader: true };
    if (g.passcodeHash === hash) return { group: g, asLeader: false };
  }
  return null;
}

export async function findGroupByPasscode(passcode: string): Promise<PasscodeMatch | null> {
  const hash = await sha256Hex(passcode.trim());
  const direct = matchPasscode(hash);
  if (direct) return direct;
  await refreshGroups();
  return matchPasscode(hash);
}

// ---------- Per-device access / membership ----------

function loadAccess(): GroupId[] {
  try {
    const raw = localStorage.getItem(ACCESS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}
function saveAccess(list: GroupId[]) {
  localStorage.setItem(ACCESS_KEY, JSON.stringify(Array.from(new Set(list))));
}

/** Grant this device access to a set of groups (used by the login flow). */
export function grantGroupAccess(ids: GroupId[]) {
  saveAccess([...loadAccess(), ...ids]);
}

/** Remove all stored group access (used on logout). */
export function clearAllGroupAccess() {
  localStorage.removeItem(ACCESS_KEY);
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
  return getGroups().flatMap((g) => loadLocalGroup(g.id));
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
  // Group registry (admin-created groups shared across devices).
  fetchGroups: () => Promise<GroupMeta[]>;
  subscribeGroups: (cb: (groups: GroupMeta[]) => void) => () => void;
  addGroup: (meta: GroupMeta) => Promise<void>;
  removeGroup: (id: string) => Promise<void>;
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
      },
      async fetchGroups() {
        const snap = await fs.getDocs(fs.collection(db, 'appGroups'));
        return snap.docs.map((d) => d.data() as GroupMeta);
      },
      subscribeGroups(cb) {
        const col = fs.collection(db, 'appGroups');
        return fs.onSnapshot(col, (snap) => {
          cb(snap.docs.map((d) => d.data() as GroupMeta));
        }, (err) => {
          console.error('[shloka] Firestore appGroups subscribe error', err);
        });
      },
      async addGroup(meta) {
        await fs.setDoc(fs.doc(db, 'appGroups', meta.id), meta);
      },
      async removeGroup(id) {
        await fs.deleteDoc(fs.doc(db, 'appGroups', id));
      }
    };
    return _fb;
  } catch (err) {
    console.warn('Firebase init failed; falling back to local-only:', err);
    return null;
  }
}
