import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { SCRIPTURES, getAllShlokas, getShlokasByScripture } from '../data';
import { dueCount, loadCards, memorisedIds } from '../srs';
import { GROUPS, getMyGroup, getNickname } from '../groups';
import type { Shloka } from '../types';

function pickFeatured(): Shloka {
  const all = getAllShlokas();
  const k = new Date().toDateString();
  let h = 0;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return all[h % all.length];
}

export default function Home() {
  const [, force] = useState(0);
  useEffect(() => {
    const onFocus = () => force((x) => x + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const cards = useMemo(loadCards, []);
  const allIds = useMemo(() => getAllShlokas().map((s) => s.id), []);
  const totalDue = useMemo(() => dueCount(cards, allIds), [cards, allIds]);
  const memCount = memorisedIds(cards).length;
  const featured = useMemo(pickFeatured, []);
  const myGroup = getMyGroup();
  const nick = getNickname();

  return (
    <div className="screen">
      <h1 className="screen-title">
        Welcome{nick ? `, ${nick}` : ''} to your <span className="accent">shloka journey</span>
      </h1>
      <p className="screen-sub">A calm space to learn, recite, and remember.</p>

      <div className="hero">
        <div className="hero-eyebrow">Today's verse · {featured.ref}</div>
        <div className="hero-title">{featured.translation.split('.').slice(0,1)[0]}.</div>
        <div className="hero-meta">{SCRIPTURES.find((s) => s.id === featured.scripture)?.name}</div>
        <Link to={`/v/${featured.id}`} className="hero-cta">▶  Open verse</Link>
      </div>

      {totalDue > 0 && (
        <Link to="/revise" className="due-banner">
          🪷 {totalDue} verse{totalDue === 1 ? '' : 's'} due for revision
          <span>→</span>
        </Link>
      )}

      <div className="section-eyebrow">Scriptures</div>
      <div className="card-list">
        {SCRIPTURES.map((s) => {
          const items = getShlokasByScripture(s.id);
          return (
            <Link to={`/s/${s.id}`} key={s.id} className="big-card">
              <div className="big-card-title">{s.name}</div>
              <div className="big-card-sub">{s.description}</div>
              <div className="big-card-meta">{items.length} shlokas</div>
            </Link>
          );
        })}
      </div>

      <div className="section-eyebrow">Your groups</div>
      <div className="h-scroll">
        {GROUPS.map((g) => (
          <Link key={g.id} to={`/groups/${g.id}`} className={`tile g-${g.id}`}>
            <div className="tile-eyebrow">{g.emoji}</div>
            <div>
              <div className="tile-title">{g.name}</div>
              <div className="tile-meta">{myGroup === g.id ? 'You are here' : 'Tap to view'}</div>
            </div>
            <div className="tile-play">→</div>
          </Link>
        ))}
      </div>

      <div className="section-eyebrow">Progress</div>
      <div className="card-list">
        <Link to="/memorised" className="big-card">
          <div className="big-card-title">Memorised</div>
          <div className="big-card-sub">{memCount} verse{memCount === 1 ? '' : 's'} you've fully learned</div>
          <div className="big-card-meta">3-day rule</div>
        </Link>
        <Link to="/add" className="big-card">
          <div className="big-card-title">Add a shloka</div>
          <div className="big-card-sub">Fetch from the web or type your own.</div>
          <div className="big-card-meta">+ New</div>
        </Link>
      </div>
    </div>
  );
}
