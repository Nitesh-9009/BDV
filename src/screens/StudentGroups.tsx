import { Link } from 'react-router-dom';
import { useState } from 'react';
import { GROUPS, getNickname, setMyGroup, setNickname, getMyGroup, loadLocalGroup } from '../groups';
import { BowIcon, HorseIcon, ChevronRight } from '../icons';

const STUDENT_IDS = ['nakula', 'arjuna'] as const;
const ICONS: Record<string, any> = { nakula: HorseIcon, arjuna: BowIcon };
const COLORS: Record<string, { bg: string; ink: string }> = {
  nakula: { bg: 'var(--teal)',  ink: 'var(--teal-ink)' },
  arjuna: { bg: 'var(--lilac)', ink: 'var(--lilac-ink)' },
};

export default function StudentGroups() {
  const [nick, setNick] = useState(getNickname());
  const myGroup = getMyGroup();
  const studentGroups = GROUPS.filter((g) => STUDENT_IDS.includes(g.id as any));

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">Student <span className="accent">groups</span></h1>
      <p className="screen-sub">Join your class group to share shlokas and notes with classmates.</p>

      <label className="field">
        <span>Your nickname</span>
        <input
          value={nick}
          onChange={(e) => { setNick(e.target.value); setNickname(e.target.value); }}
          placeholder="e.g. Madhav"
        />
      </label>

      <div className="section-eyebrow">Choose your group</div>
      <div className="card-list">
        {studentGroups.map((g) => {
          const Ico = ICONS[g.id];
          const c = COLORS[g.id];
          const count = loadLocalGroup(g.id).length;
          const isMember = myGroup === g.id;
          return (
            <div key={g.id} className="big-card">
              <div className="bc-icon" style={{ background: c.bg, color: c.ink }}>
                <Ico size={36} />
              </div>
              <div className="bc-text">
                <div className="big-card-title">{g.name}</div>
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
                  <button className="chip" onClick={() => { setMyGroup(g.id); window.location.reload(); }}>Join</button>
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
