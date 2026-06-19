import { Link, useParams } from 'react-router-dom';
import { getScripture, getShlokasByScripture } from '../data';
import { useLiveCards } from '../useCards';
import { useMemo } from 'react';
import { BookIcon, BookLine, LotusIcon, QuillIcon, PlusIcon } from '../icons';

const THEME: Record<string, { bg: string; ink: string; Icon: any }> = {
  bg: { bg: 'var(--pink)',   ink: 'var(--pink-ink)',   Icon: LotusIcon },
  sb: { bg: 'var(--yellow)', ink: 'var(--yellow-ink)', Icon: BookIcon  },
  cc: { bg: 'var(--sky)',    ink: 'var(--sky-ink)',    Icon: QuillIcon },
  others: { bg: 'var(--mint, #DEEDDC)', ink: 'var(--mint-ink, #3F6F49)', Icon: BookLine }
};

export default function ScriptureList() {
  const { scriptureId = '' } = useParams();
  const scripture = getScripture(scriptureId);
  const shlokas = useMemo(() => getShlokasByScripture(scriptureId), [scriptureId]);
  const cards = useLiveCards();

  if (!scripture) return <p className="screen">Not found.</p>;
  const t = THEME[scriptureId];
  const Ico = t?.Icon ?? LotusIcon;

  return (
    <div className="screen">
      <Link to="/" className="back">← Library</Link>

      <div className="group-hero" style={{ ['--group-bg' as any]: t?.bg ?? 'var(--pink)' }}>
        <div className="gh-icon" style={{ color: t?.ink ?? 'var(--pink-ink)' }}>
          <Ico size={44} />
        </div>
        <div>
          <h1>{scripture.name}</h1>
          <div className="members">{scripture.description}</div>
        </div>
      </div>

      {shlokas.length === 0 ? (
        <p className="empty-state">No shlokas yet.</p>
      ) : (
        <ul className="shloka-list">
          {shlokas.map((sh) => {
            const card = cards[sh.id];
            const memo = card?.memorised;
            const learning = card && !memo;
            const days = card ? Math.min(card.successDays.length, 3) : 0;
            return (
              <li key={sh.id}>
                <Link to={`/v/${sh.id}`} className="shloka-row">
                  <span className="ref">
                    {sh.ref}
                    {sh.title && <span className="row-tag">{sh.title}</span>}
                  </span>
                  <span className="preview">{(sh.transliteration || sh.sanskrit || '').split('\n')[0]}</span>
                  {learning && (
                    <span className="row-progress" title={`${days}/3 days`}>
                      <span style={{ width: `${(days / 3) * 100}%` }} />
                    </span>
                  )}
                  {memo && <span className="badge memo">✓</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <Link to={`/add?scripture=${scriptureId}`} className="primary-btn" style={{ marginTop: '1.2em' }}>
        <PlusIcon size={20} /> Add a new shloka to {scripture.name}
      </Link>
    </div>
  );
}
