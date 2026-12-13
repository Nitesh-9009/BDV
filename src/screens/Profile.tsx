import { Link, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { dueCount, idsInList, todayKey } from '../srs';
import { useLiveCards } from '../useCards';
import { getAllShlokas } from '../data';
import { getGroup, getNickname } from '../groups';
import { getSession, logout } from '../auth';
import { ChevronRight, CogLine, FlameLine, HeartLine, InfoLine, ShareLine } from '../icons';

function initials(name: string) {
  const trimmed = (name || 'Friend').trim();
  const parts = trimmed.split(/\s+/);
  return ((parts[0]?.[0] || 'S') + (parts[1]?.[0] || '')).toUpperCase();
}

/** Count consecutive recent days with any successful review. */
function computeStreak(cards: Record<string, { successDays: string[] }>): number {
  const days = new Set<string>();
  Object.values(cards).forEach((c) => c.successDays?.forEach((d) => days.add(d)));
  let streak = 0;
  const now = new Date();
  for (let i = 0; i < 400; i++) {
    const d = new Date(now); d.setDate(now.getDate() - i);
    if (days.has(todayKey(d.getTime()))) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export default function Profile() {
  const nav = useNavigate();
  const nick = getNickname();
  const cards = useLiveCards();
  const allIds = useMemo(() => getAllShlokas().map((s) => s.id), []);
  const due = dueCount(cards, allIds);
  const streak = computeStreak(cards);
  const learnCount = idsInList(cards, 'learn').length;
  const reviseCount = idsInList(cards, 'revise').length;

  const session = getSession();
  const isAdmin = session?.role === 'admin';
  const myGroup = session && session.role !== 'admin'
    ? getGroup(session.groups[0])
    : null;

  const doLogout = () => {
    if (confirm('Log out of this app?')) {
      logout();
      nav('/login', { replace: true });
    }
  };

  return (
    <div className="screen">
      <div className="profile-head">
        <div className="profile-avatar">{initials(nick)}</div>
        <h1 className="profile-name">{nick || 'Sādhaka'}</h1>
        <p className="profile-sub">Walking the path, one verse at a time</p>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-num">{streak}</div>
          <div className="stat-label">Day streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{learnCount}</div>
          <div className="stat-label">To learn</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{reviseCount}</div>
          <div className="stat-label">To revise</div>
        </div>
      </div>

      <Link to="/streak" className="scripture-card tint-saffron">
        <div className="sc-icon"><FlameLine size={28} /></div>
        <div className="sc-text">
          <div className="sc-title">View your streak</div>
          <div className="sc-sub">{due > 0 ? `${due} verses due today` : 'All caught up — keep it alive'}</div>
        </div>
        <div className="sc-arrow"><ChevronRight size={16} /></div>
      </Link>

      <div className="section-eyebrow">Your space</div>
      <div className="settings-list">
        <Link to="/settings" className="settings-row">
          <div className="sr-ico"><CogLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">Settings</div>
            <div className="sr-sub">Theme · notifications · audio</div>
          </div>
          <ChevronRight size={18} />
        </Link>
        <Link to="/learn" className="settings-row">
          <div className="sr-ico alt"><HeartLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">To learn</div>
            <div className="sr-sub">{learnCount} verse{learnCount === 1 ? '' : 's'} in this list</div>
          </div>
          <ChevronRight size={18} />
        </Link>
        <Link to="/revise" className="settings-row">
          <div className="sr-ico alt"><HeartLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">To revise</div>
            <div className="sr-sub">{reviseCount} verse{reviseCount === 1 ? '' : 's'} in this list</div>
          </div>
          <ChevronRight size={18} />
        </Link>
        <Link to={myGroup ? `/groups/${myGroup.id}` : '/students'} className="settings-row">
          <div className="sr-ico"><ShareLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">{isAdmin ? 'Manage groups' : (myGroup ? myGroup.name : 'My group')}</div>
            <div className="sr-sub">{isAdmin ? 'Open and post to any group' : 'Shared shlokas & notes'}</div>
          </div>
          <ChevronRight size={18} />
        </Link>
        <Link to="/about" className="settings-row">
          <div className="sr-ico alt"><InfoLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">About & backup</div>
            <div className="sr-sub">Export, restore, learn more</div>
          </div>
          <ChevronRight size={18} />
        </Link>
        <button type="button" onClick={doLogout} className="settings-row" style={{ width: '100%', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer' }}>
          <div className="sr-ico alt"><InfoLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">Log out</div>
            <div className="sr-sub">Sign out on this device</div>
          </div>
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="section-eyebrow">Achievements</div>
      <div className="achievement-row">
        <div className={'achievement' + (streak >= 1 ? '' : ' locked')}>
          <span className="ach-emoji">🌱</span>
          <div className="ach-name">First step</div>
          <div className="ach-sub">Day 1</div>
        </div>
        <div className={'achievement' + (streak >= 7 ? '' : ' locked')}>
          <span className="ach-emoji">🪔</span>
          <div className="ach-name">Steady flame</div>
          <div className="ach-sub">7 day streak</div>
        </div>
        <div className={'achievement' + (reviseCount >= 5 ? '' : ' locked')}>
          <span className="ach-emoji">📿</span>
          <div className="ach-name">5 verses</div>
          <div className="ach-sub">In revision</div>
        </div>
        <div className={'achievement' + (reviseCount >= 10 ? '' : ' locked')}>
          <span className="ach-emoji">🪷</span>
          <div className="ach-name">Lotus mind</div>
          <div className="ach-sub">10 verses</div>
        </div>
        <div className={'achievement' + (streak >= 30 ? '' : ' locked')}>
          <span className="ach-emoji">✨</span>
          <div className="ach-name">Devoted</div>
          <div className="ach-sub">30 days</div>
        </div>
        <div className={'achievement' + (reviseCount >= 25 ? '' : ' locked')}>
          <span className="ach-emoji">👑</span>
          <div className="ach-name">Sage</div>
          <div className="ach-sub">25 verses</div>
        </div>
      </div>
    </div>
  );
}
