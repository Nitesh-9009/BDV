import { Link } from 'react-router-dom';
import { useState } from 'react';
import { GROUPS, getNickname, setMyGroup, setNickname } from '../groups';
import { BowIcon, CrownIcon, HorseIcon, MaceIcon } from '../icons';

const ICONS: Record<string, any> = {
  yudhisthira: CrownIcon,
  bhima:       MaceIcon,
  arjuna:      BowIcon,
  nakula:      HorseIcon
};

const COLORS: Record<string, { bg: string; ink: string }> = {
  yudhisthira: { bg: 'var(--yellow)', ink: 'var(--yellow-ink)' },
  bhima:       { bg: 'var(--peach)',  ink: 'var(--peach-ink)' },
  arjuna:      { bg: 'var(--lilac)',  ink: 'var(--lilac-ink)' },
  nakula:      { bg: 'var(--teal)',   ink: 'var(--teal-ink)' }
};

export default function GroupsHome() {
  const [nick, setNick] = useState(getNickname());

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">Pāṇḍava <span className="accent">groups</span></h1>
      <p className="screen-sub">Share verses with your circle.</p>

      <label className="field">
        <span>Your nickname</span>
        <input
          value={nick}
          onChange={(e) => { setNick(e.target.value); setNickname(e.target.value); }}
          placeholder="e.g. Madhav"
        />
      </label>

      <div className="section-eyebrow">Choose a group</div>
      <div className="card-list">
        {GROUPS.map((g) => {
          const Ico = ICONS[g.id];
          const c = COLORS[g.id];
          return (
            <div key={g.id} className="big-card">
              <div className="bc-icon" style={{ background: c.bg, color: c.ink }}>
                <Ico size={36} />
              </div>
              <div className="bc-text">
                <div className="big-card-title">{g.name}</div>
                <div className="big-card-sub">{g.tagline}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <Link to={`/groups/${g.id}`} className="chip">Open</Link>
                <button className="chip active" onClick={() => setMyGroup(g.id)}>Join</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
