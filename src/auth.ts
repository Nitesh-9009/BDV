import type { GroupId } from './types';
import {
  setMyGroup, setNickname, grantGroupAccess, clearAllGroupAccess,
  findGroupByPasscode, getGroups, refreshGroups
} from './groups';

export type Role = 'member' | 'leader' | 'admin';

export interface Session {
  name: string;
  role: Role;
  /** Groups this device may open. Members/leaders have one; admins see all. */
  groups: GroupId[];
}

const AUTH_KEY = 'shloka-app:auth:v1';

// ---------------------------------------------------------------------------
// Admin access codes. Anyone with one of these can create groups and open every
// group. Share with as many admins as you like. Stored as SHA-256 hashes only.
//
//   admin-shloka-2026
//   admin-master-9009
// ---------------------------------------------------------------------------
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

/** True if this device may open the given group (admins can open any group). */
export function canAccessGroup(groupId: GroupId): boolean {
  const s = getSession();
  if (!s) return false;
  return s.role === 'admin' || s.groups.includes(groupId);
}

/**
 * True if this device may add/remove verses in the group. Admins can edit any
 * group; leaders can edit their own group; normal members cannot (they can only
 * read and comment).
 */
export function canEditGroup(groupId: GroupId): boolean {
  const s = getSession();
  if (!s) return false;
  if (s.role === 'admin') return true;
  if (s.role === 'leader') return s.groups.includes(groupId);
  return false;
}

/**
 * Verify the access code and establish a session. Admin codes unlock everything
 * and the ability to create groups; a group's leader code grants edit rights to
 * that group; any other code joins the group as a read + comment member.
 */
export async function login(name: string, passcode: string): Promise<Session | null> {
  const code = passcode.trim();
  if (!code) return null;
  const hash = await sha256Hex(code);

  let session: Session | null = null;
  if (ADMIN_PASSCODES.includes(hash)) {
    await refreshGroups();
    session = { name: name.trim(), role: 'admin', groups: getGroups().map((g) => g.id) };
  } else {
    const match = await findGroupByPasscode(code);
    if (match) {
      session = {
        name: name.trim(),
        role: match.asLeader ? 'leader' : 'member',
        groups: [match.group.id],
      };
    }
  }
  if (!session) return null;

  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  if (name.trim()) setNickname(name.trim());
  grantGroupAccess(session.groups);
  if (session.role !== 'admin') setMyGroup(session.groups[0]);

  return session;
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
  clearAllGroupAccess();
  setMyGroup(null);
}
