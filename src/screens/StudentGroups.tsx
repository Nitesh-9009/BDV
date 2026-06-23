import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  getGroups, getMyGroup, setMyGroup, loadLocalGroup,
  createGroup, deleteGroup, subscribeGroups, type GroupMeta
} from '../groups';
import { getSession } from '../auth';
import { ChevronRight } from '../icons';

export default function StudentGroups() {
  const session = getSession();
  const isAdmin = session?.role === 'admin';
  const myGroup = getMyGroup();

  const [groups, setGroups] = useState<GroupMeta[]>(() => getGroups());

  // Keep the admin list in sync with Firestore so newly created groups appear.
  useEffect(() => {
    if (!isAdmin) return;
    const unsub = subscribeGroups((g) => setGroups(g));
    return unsub;
  }, [isAdmin]);

  // New-group form (admin only).
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [leaderPass, setLeaderPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const visible = session
    ? groups.filter((g) => session.role === 'admin' || session.groups.includes(g.id))
    : [];

  async function handleCreate() {
    setMsg('');
    if (!name.trim()) { setMsg('Enter a group name.'); return; }
    if (!pass.trim()) { setMsg('Enter the member passcode.'); return; }
    if (!leaderPass.trim()) { setMsg('Enter the leader passcode.'); return; }
    if (pass.trim() === leaderPass.trim()) { setMsg('Member and leader passcodes must be different.'); return; }
    setBusy(true);
    await createGroup(name, pass, leaderPass);
    setBusy(false);
    setGroups(getGroups());
    setName(''); setPass(''); setLeaderPass('');
    setMsg('Group created. Share each passcode with the right people.');
    setTimeout(() => setMsg(''), 4000);
  }

  async function handleDelete(g: GroupMeta) {
    if (!confirm(`Delete "${g.name}"? Members will no longer be able to log in to it.`)) return;
    await deleteGroup(g.id);
    setGroups(getGroups());
  }

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">
        {isAdmin ? <>Manage <span className="accent">groups</span></> : <>Your <span className="accent">group</span></>}
      </h1>
      <p className="screen-sub">
        {isAdmin
          ? 'Create groups and share each passcode with its members. Open any group to read or post shared shlokas.'
          : 'Shared shlokas and notes for your group.'}
      </p>

      {isAdmin && (
        <div className="add-card" style={{ marginBottom: '1.4em' }}>
          <div className="section-eyebrow">New group</div>
          <label className="field">
            <span>Group name</span>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); setMsg(''); }}
              placeholder="e.g. Morning batch"
            />
          </label>
          <label className="field">
            <span>Member passcode</span>
            <input
              value={pass}
              onChange={(e) => { setPass(e.target.value); setMsg(''); }}
              placeholder="read & comment — e.g. morning-2026"
            />
          </label>
          <label className="field">
            <span>Leader passcode</span>
            <input
              value={leaderPass}
              onChange={(e) => { setLeaderPass(e.target.value); setMsg(''); }}
              placeholder="add & remove verses — e.g. morning-leader-2026"
            />
          </label>
          {msg && <p className="hint" style={{ marginTop: '0.3em' }}>{msg}</p>}
          <button className="primary-btn" disabled={busy} onClick={handleCreate} style={{ marginTop: '0.6em', width: '100%' }}>
            {busy ? 'Creating…' : 'Create group +'}
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="empty-state">No group available.</p>
      ) : (
        <div className="card-list">
          {visible.map((g) => {
            const count = loadLocalGroup(g.id).length;
            const active = myGroup === g.id;
            const isDefault = g.id === 'shloka' || g.id === 'arjuna';
            return (
              <div key={g.id} className="big-card">
                <div className="bc-icon" style={{ background: g.color, color: 'var(--ink)' }}>
                  <span style={{ fontSize: '1.6rem' }}>{g.emoji}</span>
                </div>
                <div className="bc-text">
                  <div className="big-card-title">{g.name}</div>
                  <div className="big-card-sub">{count} shloka{count === 1 ? '' : 's'} shared</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {isAdmin && (
                    <button
                      className={'chip' + (active ? ' active' : '')}
                      onClick={() => { setMyGroup(g.id); setGroups(getGroups()); }}
                    >
                      {active ? 'Active' : 'Set active'}
                    </button>
                  )}
                  {isAdmin && !isDefault && (
                    <button className="chip" onClick={() => handleDelete(g)}>Delete</button>
                  )}
                  <Link to={`/groups/${g.id}`} className="chip">
                    Open <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
