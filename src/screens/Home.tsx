import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { SCRIPTURES, getAllShlokas, getShlokasByScripture } from '../data';
import { dueCount, memorisedIds } from '../srs';
import { useLiveCards } from '../useCards';
import { getGroups, getGroup, getNickname } from '../groups';
import { getSession } from '../auth';
import type { Shloka } from '../types';
import {
  BookIcon, BookLine, ChevronRight, FlameLine, HeartLine,
  LotusIcon, PlusIcon, QuillIcon, SearchLine, SparkleIcon
} from '../icons';

const SCRIPTURE_THEME: Record<string, { tint: string; Icon: any }> = {
  bg: { tint: 'tint-saffron', Icon: LotusIcon },
  sb: { tint: 'tint-gold',    Icon: BookIcon },
  cc: { tint: 'tint-rose',    Icon: QuillIcon },
  others: { tint: 'tint-mint', Icon: BookLine }
};

function pickFeatured(): Shloka {
  const all = getAllShlokas();
  const k = new Date().toDateString();
  let h = 0;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return all[h % all.length];
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5)  return 'Hari Bol';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const cards = useLiveCards();
  const allIds = useMemo(() => getAllShlokas().map((s) => s.id), []);
  const totalDue = dueCount(cards, allIds);
  const memCount = memorisedIds(cards).length;
  const featured = useMemo(pickFeatured, []);
  const nick = getNickname() || 'friend';
  const session = getSession();
  // Members and leaders both belong to a single group — show only that one,
  // never hinting that other groups exist. Admins get a management hub.
  const myGroup = session && session.role !== 'admin' && session.groups[0]
    ? getGroup(session.groups[0])
    : null;
  const isAdmin = session?.role === 'admin';

  const shortTranslation = (featured.translation.split('.')[0] || featured.translation).trim();

  return (
    <div className="screen">
      <div className="greeting">
        <div>
          <div className="hello">{greeting()},</div>
          <h1><span className="name">{nick}</span></h1>
        </div>
      </div>

      <p className="screen-sub" style={{ marginTop: '-0.4em', marginBottom: '1.2em' }}>
        A quiet moment with the verses today.
      </p>

      {/* Hero — Daily Shloka */}
      <article className="hero-card">
        <span className="hero-eyebrow"><SparkleIcon size={14} /> Verse of the day</span>
        <div className="hero-ref">{featured.ref}</div>
        <div className="hero-sanskrit">
          {featured.sanskrit.split('\n').slice(0, 2).map((l, i) => <div key={i}>{l}</div>)}
        </div>
        <div className="hero-translation">"{shortTranslation}."</div>
        <div className="hero-cta">
          <Link to={`/v/${featured.id}`} className="primary-btn">
            Open verse →
          </Link>
        </div>
      </article>

      {/* Quick action tiles */}
      <div className="action-row">
        <Link to="/revise" className="action-tile">
          <span className="at-ico"><FlameLine size={20} /></span>
          <span>Revise{totalDue > 0 ? ` · ${totalDue}` : ''}</span>
        </Link>
        <Link to="/memorised" className="action-tile alt">
          <span className="at-ico"><HeartLine size={20} /></span>
          <span>Memorised</span>
        </Link>
        <Link to="/search" className="action-tile alt2">
          <span className="at-ico"><SearchLine size={20} /></span>
          <span>Search</span>
        </Link>
        <Link to="/add" className="action-tile alt3">
          <span className="at-ico"><PlusIcon size={26} /></span>
          <span>Add new</span>
        </Link>
      </div>

      {totalDue > 0 && (
        <Link to="/revise" className="due-banner">
          <span>
            🪔 {totalDue} verse{totalDue === 1 ? '' : 's'} ready for revision
          </span>
          <ChevronRight size={18} />
        </Link>
      )}

      {/* Group section — members & leaders see only their own group; admins get a hub. */}
      {myGroup && (
        <>
          <div className="section-eyebrow">My group</div>
          <Link to={`/groups/${myGroup.id}`} className="scripture-card tint-violet">
            <div className="sc-icon">{myGroup.emoji}</div>
            <div className="sc-text">
              <div className="sc-title">{myGroup.name}</div>
              <div className="sc-sub">Shared shlokas &amp; notes for your group</div>
              <div className="sc-meta">Tap to open</div>
            </div>
            <div className="sc-arrow"><ChevronRight size={16} /></div>
          </Link>
        </>
      )}
      {isAdmin && (
        <>
          <div className="section-eyebrow">Groups</div>
          <Link to="/students" className="scripture-card tint-violet">
            <div className="sc-icon">🛡️</div>
            <div className="sc-text">
              <div className="sc-title">Manage groups</div>
              <div className="sc-sub">Open and post to any group</div>
              <div className="sc-meta">Admin · {getGroups().length} groups</div>
            </div>
            <div className="sc-arrow"><ChevronRight size={16} /></div>
          </Link>
        </>
      )}

      {/* Scriptures */}
      <div className="section-eyebrow">Scriptures</div>
      <div className="card-list">
        {SCRIPTURES.map((s) => {
          const items = getShlokasByScripture(s.id);
          const theme = SCRIPTURE_THEME[s.id] || { tint: 'tint-cream', Icon: BookLine };
          const Ico = theme.Icon;
          const learned = items.filter((sh) => cards[sh.id]?.memorised).length;
          return (
            <Link to={`/s/${s.id}`} key={s.id} className={`scripture-card ${theme.tint}`}>
              <div className="sc-icon"><Ico size={36} /></div>
              <div className="sc-text">
                <div className="sc-title">{s.name}</div>
                <div className="sc-sub">{s.description}</div>
                <div className="sc-meta">{items.length} verses · {learned} learned</div>
              </div>
              <div className="sc-arrow"><ChevronRight size={16} /></div>
            </Link>
          );
        })}
      </div>

      {/* Stats summary */}
      <div className="section-eyebrow">Your progress</div>
      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-num">{memCount}</div>
          <div className="stat-label">Memorised</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{Object.keys(cards).length}</div>
          <div className="stat-label">Learning</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{totalDue}</div>
          <div className="stat-label">Due today</div>
        </div>
      </div>
    </div>
  );
}
