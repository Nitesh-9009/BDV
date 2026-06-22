import type { GroupId } from './types';
import {
  GROUPS, setMyGroup, setNickname, grantGroupAccess, clearAllGroupAccess
} from './groups';

export type Role = 'member' | 'admin';

export interface Session {
  name: string;
  role: Role;
  /** Groups this device may open. Members have one; admins have all. */
  groups: GroupId[];
}

const AUTH_KEY = 'shloka-app:auth:v1';

// ---------------------------------------------------------------------------
// Credentials. Passcodes are stored only as SHA-256 hashes so the plaintext is
// not shipped. Share the plaintext access codes with users privately.
//
//   MEMBER ACCESS CODES
//     dharma-2026   -> Dharma Group
//     bhakti-2026   -> Bhakti Group
//     seva-2026     -> Seva Group
//     gyaan-2026    -> Gyaan Group
//     sadhana-2026  -> Sadhana Group
//
//   ADMIN ACCESS CODES (can open every group; share with as many admins as needed)
//     admin-shloka-2026
//     admin-master-9009
// ---------------------------------------------------------------------------
const MEMBER_PASSCODES: Record<string, GroupId> = {
  'fee1aae26dd12728543cc373492fdc2fe4b2505c89334fac162df1758dace37c': 'yudhisthira',
  'c0e1bad4fc4f20a3240b4c34fe3225d1c03c36639929607e459c8de3695367f7': 'arjuna',
  '56e4c44889c145e73919baa275c56a408020e3ed0c88bb6269ac6a2080797245': 'nakula',
  'd9d9a796a67ea5fc936496b1e67ef5a4f96e1fb9614191c004cfba05a2bdba65': 'bhima',
  '73812a404d73c51da154405347ea6093082dad6d373cb1069c096608e1b02924': 'sahadeva',
};

const ADMIN_PASSCODES: string[] = [
  '0755d92dc6907dd1e73f78e9a97863168630a66843857e57fe827d5dc8506973',
  '17c5b49e39df1bfe50119a440e1d30b4a9ee0a479edd1ebe06c129f28ce940a5',
];

async function sha256Hex(s: string): Promise<string> {
  const enc = new TextEncoder().encode(s);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (!s || !Array.isArray(s.groups)) return null;
    return s;
  } catch {
    return null;
  }
}

export function isLoggedIn(): boolean {
  return getSession() != null;
}

/**
 * Verify the access code, establish a session, and grant the matching group
 * access. Returns the session on success, or null if the code is invalid.
 */
export async function login(name: string, passcode: string): Promise<Session | null> {
  const code = passcode.trim();
  if (!code) return null;
  const hash = await sha256Hex(code);

  let session: Session | null = null;
  if (ADMIN_PASSCODES.includes(hash)) {
    session = { name: name.trim(), role: 'admin', groups: GROUPS.map((g) => g.id) };
  } else if (MEMBER_PASSCODES[hash]) {
    session = { name: name.trim(), role: 'member', groups: [MEMBER_PASSCODES[hash]] };
  }
  if (!session) return null;

  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  if (name.trim()) setNickname(name.trim());
  grantGroupAccess(session.groups);
  // Members default to their single group; admins keep their last active one.
  if (session.role === 'member') setMyGroup(session.groups[0]);

  return session;
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
  clearAllGroupAccess();
  setMyGroup(null);
}
