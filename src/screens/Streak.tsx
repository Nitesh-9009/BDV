import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { todayKey } from '../srs';
import { useLiveCards } from '../useCards';

function buildWeek(cards: Record<string, { successDays: string[] }>) {
  const days = new Set<string>();
  Object.values(cards).forEach((c) => c.successDays?.forEach((d) => days.add(d)));
  const today = new Date();
  const out: { key: string; label: string; on: boolean; today: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const k = todayKey(d.getTime());
    out.push({
      key: k,
      label: ['S','M','T','W','T','F','S'][d.getDay()],
      on: days.has(k),
      today: k === todayKey(today.getTime())
    });
  }
  return out;
}

function streakFor(cards: Record<string, { successDays: string[] }>) {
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

const QUOTES = [
  'Small steps every day become a lifetime of practice.',
  'The mind that meditates becomes the mind that knows.',
  'A verse a day keeps the wandering mind at bay.',
  'Devotion is built one quiet moment at a time.',
  'Every recitation is a candle lit in your heart.'
];

export default function Streak() {
  const cards = useLiveCards();
  const streak = streakFor(cards);
  const week = buildWeek(cards);
  const totalDays = useMemo(() => {
    const d = new Set<string>();
    Object.values(cards).forEach((c) => c.successDays?.forEach((x) => d.add(x)));
    return d.size;
  }, [cards]);
  const quote = QUOTES[streak % QUOTES.length];

  return (
    <div className="screen">
      <Link to="/profile" className="back">← Profile</Link>
      <h1 className="screen-title">Your <span className="accent">streak</span></h1>
      <p className="screen-sub">Consistency builds devotion.</p>

      <div className="streak-card">
        <div className="sc-num">{streak}</div>
        <div className="sc-unit">{streak === 1 ? 'day in a row' : 'days in a row'}</div>
        <div className="sc-msg">"{quote}"</div>
        <div className="week-dots">
          {week.map((d) => (
            <div key={d.key} className={'dot' + (d.on ? ' on' : '') + (d.today ? ' today' : '')}>
              <span className="d" />
              {d.label}
            </div>
          ))}
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-num">{streak}</div>
          <div className="stat-label">Current</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{totalDays}</div>
          <div className="stat-label">Active days</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{week.filter((d) => d.on).length}/7</div>
          <div className="stat-label">This week</div>
        </div>
      </div>

      <div className="section-eyebrow">Milestones</div>
      <div className="achievement-row">
        {[1, 3, 7, 14, 30, 60].map((n) => (
          <div key={n} className={'achievement' + (streak >= n ? '' : ' locked')}>
            <span className="ach-emoji">{n <= 3 ? '🌱' : n <= 14 ? '🪔' : n <= 30 ? '✨' : '🪷'}</span>
            <div className="ach-name">{n} day{n > 1 ? 's' : ''}</div>
            <div className="ach-sub">{streak >= n ? 'Unlocked' : 'Locked'}</div>
          </div>
        ))}
      </div>

      <Link to="/revise" className="primary-btn" style={{ marginTop: '1.4em' }}>
        Revise now to keep the flame →
      </Link>
    </div>
  );
}
