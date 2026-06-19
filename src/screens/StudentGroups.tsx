import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  GROUPS, getNickname, setMyGroup, setNickname, getMyGroup,
  findGroupByPassword, hasGroupAccess
} from '../groups';
import { ChevronRight, GroupsIcon } from '../icons';

export default function StudentGroups() {
  const nav = useNavigate();
  const [nick, setNick] = useState(getNickname());
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const myGroup = getMyGroup();

  // If this device has already joined a group, show only that group — never
  // the names of any others.
  const joined = myGroup && hasGroupAccess(myGroup)
    ? GROUPS.find((g) => g.id === myGroup)
    : null;

  async function handleJoin() {
    setErr('');
    if (!pw.trim()) { setErr('Enter your group password.'); return; }
    setBusy(true);
    const id = await findGroupByPassword(pw);
    setBusy(false);
    if (!id) {
      setErr('No group matches that password. Check with your teacher.');
      return;
    }
    setMyGroup(id);
    setPw('');
    nav(`/groups/${id}`);
  }

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">Join a <span className="accent">group</span></h1>
      <p className="screen-sub">
        Groups are private. Enter your nickname and the password your teacher gave
        you to join and share shlokas &amp; notes with your group.
      </p>

      <label className="field">
        <span>Your nickname</span>
        <input
          value={nick}
          onChange={(e) => { setNick(e.target.value); setNickname(e.target.value); }}
          placeholder="e.g. Madhav"
        />
      </label>

      <label className="field">
        <span>Group password</span>
        <input
          type="password"
          value={pw}
          onChange={(e) => { setPw(e.target.value); setErr(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleJoin(); }}
          placeholder="Ask your teacher"
        />
      </label>

      {err && (
        <div className="hint" style={{ color: 'var(--danger, #c0392b)', marginTop: '0.4rem' }}>
          {err}
        </div>
      )}

      <button className="primary-btn" disabled={busy} onClick={handleJoin} style={{ marginTop: '0.6em', width: '100%' }}>
        {busy ? 'Checking…' : 'Join group →'}
      </button>

      {joined && (
        <>
          <div className="section-eyebrow" style={{ marginTop: '1.8em' }}>Your group</div>
          <div className="big-card">
            <div className="bc-icon" style={{ background: 'var(--teal)', color: 'var(--teal-ink)' }}>
              <GroupsIcon size={32} />
            </div>
            <div className="bc-text">
              <div className="big-card-title">{joined.name}</div>
              <div className="big-card-sub">You are a member</div>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className="chip"
                onClick={() => {
                  if (confirm(`Leave ${joined.name}?`)) {
                    setMyGroup(null);
                    window.location.reload();
                  }
                }}
              >
                Leave
              </button>
              <Link to={`/groups/${joined.id}`} className="chip">
                Open <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
