import { Link } from 'react-router-dom';
import { useState } from 'react';
import {
  GROUPS, getNickname, setMyGroup, setNickname, getMyGroup, loadLocalGroup,
  groupRequiresPassword, verifyGroupPassword, hasGroupAccess
} from '../groups';
import { BowIcon, HorseIcon, CrownIcon, ChevronRight } from '../icons';
import type { GroupId } from '../types';

const STUDENT_IDS = ['yudhisthira', 'arjuna', 'nakula'] as const;
const ICONS: Record<string, any> = {
  yudhisthira: CrownIcon,
  arjuna: BowIcon,
  nakula: HorseIcon
};
const COLORS: Record<string, { bg: string; ink: string }> = {
  yudhisthira: { bg: 'var(--yellow)', ink: 'var(--yellow-ink)' },
  arjuna:      { bg: 'var(--lilac)',  ink: 'var(--lilac-ink)' },
  nakula:      { bg: 'var(--teal)',   ink: 'var(--teal-ink)' },
};

export default function StudentGroups() {
  const [nick, setNick] = useState(getNickname());
  const [busy, setBusy] = useState<GroupId | null>(null);
  const [err, setErr] = useState<string>('');
  const myGroup = getMyGroup();
  const studentGroups = GROUPS.filter((g) => STUDENT_IDS.includes(g.id as any));

  async function handleJoin(id: GroupId, name: string) {
    setErr('');
    if (groupRequiresPassword(id) && !hasGroupAccess(id)) {
      const pw = window.prompt(`Enter the password for ${name}:`);
      if (pw == null) return;
      setBusy(id);
      const ok = await verifyGroupPassword(id, pw);
      setBusy(null);
      if (!ok) {
        setErr(`Wrong password for ${name}.`);
        return;
      }
    }
    setMyGroup(id);
    window.location.reload();
  }

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">Student <span className="accent">groups</span></h1>
      <p className="screen-sub">Join your class group to share shlokas and notes with classmates. A password is required to join — ask your teacher.</p>

      <label className="field">
        <span>Your nickname</span>
        <input
          value={nick}
          onChange={(e) => { setNick(e.target.value); setNickname(e.target.value); }}
          placeholder="e.g. Madhav"
        />
      </label>

      {err && <div className="hint" style={{ color: 'var(--danger, #c0392b)', marginTop: '0.5rem' }}>{err}</div>}

      <div className="section-eyebrow">Choose your group</div>
      <div className="card-list">
        {studentGroups.map((g) => {
          const Ico = ICONS[g.id];
          const c = COLORS[g.id];
          const count = loadLocalGroup(g.id).length;
          const isMember = myGroup === g.id;
          const locked = groupRequiresPassword(g.id) && !hasGroupAccess(g.id);
          return (
            <div key={g.id} className="big-card">
              <div className="bc-icon" style={{ background: c.bg, color: c.ink }}>
                <Ico size={36} />
              </div>
              <div className="bc-text">
                <div className="big-card-title">
                  {g.name} {locked && <span aria-label="password protected" title="Password required">🔒</span>}
                </div>
                <div className="big-card-sub">{g.tagline}</div>
                <div className="big-card-meta">{count} shloka{count === 1 ? '' : 's'} shared</div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                {isMember ? (
                  <>
                    <span className="chip active">Joined</span>
                    <button
                      className="chip"
                      onClick={() => {
                        if (confirm(`Leave ${g.name}?`)) {
                          setMyGroup(null);
                          window.location.reload();
                        }
                      }}
                    >
                      Leave
                    </button>
                  </>
                ) : (
                  <button
                    className="chip"
                    disabled={busy === g.id}
                    onClick={() => handleJoin(g.id, g.name)}
                  >
                    {busy === g.id ? 'Checking…' : (locked ? 'Join (password)' : 'Join')}
                  </button>
                )}
                <Link to={`/groups/${g.id}`} className="chip">
                  Open <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
