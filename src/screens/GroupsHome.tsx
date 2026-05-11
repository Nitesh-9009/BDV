import { Link } from 'react-router-dom';
import { GROUPS, getMyGroup, getNickname, setMyGroup, setNickname } from '../groups';
import type { GroupId } from '../types';
import { useState } from 'react';

export default function GroupsHome() {
  const [my, setMy] = useState<GroupId | null>(getMyGroup());
  const [nick, setNick] = useState(getNickname());

  function pick(g: GroupId) {
    setMyGroup(g);
    setMy(g);
  }

  function changeNick(v: string) {
    setNick(v);
    setNickname(v);
  }

  return (
    <div className="screen">
      <h1 className="screen-title">Groups</h1>
      <p className="screen-sub">
        The four Pāṇḍava groups. Whatever a member adds becomes visible on
        every phone in their group, in real time.
      </p>

      <div className="field">
        <span>Your name</span>
        <input
          placeholder="e.g. Devotee"
          value={nick}
          onChange={(e) => changeNick(e.target.value)}
        />
      </div>

      <div className="section-eyebrow">Choose your group</div>
      <div className="card-list">
        {GROUPS.map((g) => (
          <div key={g.id} className="big-card" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <div style={{
              fontSize: '2rem', width: 56, height: 56,
              borderRadius: 16, display: 'grid', placeItems: 'center',
              background: `linear-gradient(135deg, ${g.color}55, ${g.color}22)`,
              border: '1px solid rgba(255,255,255,0.15)'
            }}>{g.emoji}</div>
            <div style={{ flex: 1 }}>
              <div className="big-card-title">{g.name}</div>
              <div className="big-card-sub">
                {my === g.id ? 'You are a member' : 'Tap to join, or open to view'}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Link to={`/groups/${g.id}`} className="chip active">Open</Link>
              <button
                className={'chip' + (my === g.id ? ' active' : '')}
                onClick={() => pick(g.id)}
                style={{ cursor: 'pointer' }}
              >
                {my === g.id ? 'Joined' : 'Join'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="hint" style={{ marginTop: '1.5em' }}>
        Real-time sharing across devices needs a free Firebase config (see
        About → Group sync setup). Without it, each phone keeps its own
        group list locally.
      </p>
    </div>
  );
}
