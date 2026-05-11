import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { SCRIPTURES, getAllShlokas, getShlokasByScripture } from '../data';
import { dueCount, loadCards, memorisedIds } from '../srs';
import { GROUPS, getMyGroup, getNickname } from '../groups';
import type { Shloka } from '../types';
import {
  ArrowRightIcon, BookIcon, BowIcon, CrownIcon, HorseIcon, LotusIcon,
  MaceIcon, PlusIcon, QuillIcon, SparkleIcon
} from '../icons';

function pickFeatured(): Shloka {
  const all = getAllShlokas();
  const k = new Date().toDateString();
  let h = 0;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return all[h % all.length];
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Hari Bol,';
  if (h < 12) return 'Good Morning,';
  if (h < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

const SCRIPTURE_THEME: Record<string, { bg: string; ink: string; Icon: any }> = {
  bg: { bg: 'var(--pink)',   ink: 'var(--pink-ink)',   Icon: LotusIcon },
  sb: { bg: 'var(--yellow)', ink: 'var(--yellow-ink)', Icon: BookIcon  },
  cc: { bg: 'var(--sky)',    ink: 'var(--sky-ink)',    Icon: QuillIcon }
};

const GROUP_THEME: Record<string, { bg: string; ink: string; Icon: any }> = {
  yudhisthira: { bg: 'var(--yellow)', ink: 'var(--yellow-ink)', Icon: CrownIcon },
  bhima:       { bg: 'var(--peach)',  ink: 'var(--peach-ink)',  Icon: MaceIcon  },
  arjuna:      { bg: 'var(--lilac)',  ink: 'var(--lilac-ink)',  Icon: BowIcon   },
  nakula:      { bg: 'var(--teal)',   ink: 'var(--teal-ink)',   Icon: HorseIcon }
};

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
  const nick = getNickname();
  const myGroup = getMyGroup();

  return (
    <div className="screen">
      <div className="greeting">
        <h1>
          {greeting()}<br />
          {nick || 'Friend'} <span className="wave">🌸</span>
        </h1>
        <Link to="/revise" className="notif" aria-label="Notifications" />
      </div>

      <p className="screen-sub" style={{ marginTop: '-0.4em' }}>Select what you want to learn today.</p>

      {/* Pair tiles like the reference */}
      <div className="pair-tiles">
        <Link to="/revise" className="pair-tile pt-pink">
          <div className="pt-icon" style={{ color: 'var(--pink-ink)' }}>
            <LotusIcon size={36} />
          </div>
          <div className="pt-title">Revise<br/>{totalDue > 0 ? `${totalDue} due today` : 'all caught up'}</div>
          <span className="pt-arrow"><ArrowRightIcon size={14} /></span>
        </Link>

        <Link to="/memorised" className="pair-tile dark">
          <div className="pt-icon"><SparkleIcon size={28} /></div>
          <div className="pt-title">Memorised<br/>{memCount} verse{memCount === 1 ? '' : 's'}</div>
          <span className="pt-arrow"><ArrowRightIcon size={14} /></span>
        </Link>
      </div>

      {/* Verse of the day */}
      <div className="featured">
        <div className="featured-head">
          <span className="label"><SparkleIcon size={18} /> Verse of the day</span>
          <span className="pill">{featured.ref}</span>
        </div>
        <div className="featured-quote">"{(featured.translation.split('.').slice(0,1)[0] || featured.translation).trim()}."</div>
        <div className="featured-meta">
          {SCRIPTURES.find((s) => s.id === featured.scripture)?.name}
        </div>
        <div style={{ marginTop: '0.8em' }}>
          <Link to={`/v/${featured.id}`} className="primary-btn">Open verse →</Link>
        </div>
      </div>

      {totalDue > 0 && (
        <Link to="/revise" className="due-banner">
          🪷 {totalDue} verse{totalDue === 1 ? '' : 's'} due for revision
          <ArrowRightIcon size={16} />
        </Link>
      )}

      <div className="section-eyebrow">Scriptures</div>
      <div className="card-list">
        {SCRIPTURES.map((s) => {
          const items = getShlokasByScripture(s.id);
          const t = SCRIPTURE_THEME[s.id];
          const Ico = t.Icon;
          return (
            <Link to={`/s/${s.id}`} key={s.id} className="big-card">
              <div className="bc-icon" style={{ background: t.bg, color: t.ink }}>
                <Ico size={34} />
              </div>
              <div className="bc-text">
                <div className="big-card-title">{s.name}</div>
                <div className="big-card-sub">{s.description}</div>
                <div className="big-card-meta">{items.length} shlokas</div>
              </div>
              <span className="bc-arrow"><ArrowRightIcon size={14} /></span>
            </Link>
          );
        })}
      </div>

      <div className="section-eyebrow">Pāṇḍava groups</div>
      <div className="tile-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {GROUPS.map((g) => {
          const t = GROUP_THEME[g.id];
          const Ico = t.Icon;
          return (
            <Link key={g.id} to={`/groups/${g.id}`} className="mini-tile" style={{ background: t.bg, color: t.ink }}>
              <div className="mt-icon" style={{ color: t.ink }}><Ico size={56} /></div>
              <div>
                <div className="mt-title">{g.name}</div>
                <div className="mt-meta">{myGroup === g.id ? 'You are here' : 'Tap to view'}</div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="section-eyebrow">Quick actions</div>
      <div className="card-list">
        <Link to="/add" className="big-card">
          <div className="bc-icon" style={{ background: 'var(--mint)', color: 'var(--mint-ink)' }}>
            <PlusIcon size={32} />
          </div>
          <div className="bc-text">
            <div className="big-card-title">Add a shloka</div>
            <div className="big-card-sub">Fetch from web or type your own.</div>
          </div>
          <span className="bc-arrow"><ArrowRightIcon size={14} /></span>
        </Link>
      </div>
    </div>
  );
}
