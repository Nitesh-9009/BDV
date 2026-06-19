import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { getShloka } from '../data';
import { memorisedIds } from '../srs';
import { useLiveCards } from '../useCards';

export default function Memorised() {
  const cards = useLiveCards();
  const ids = useMemo(() => memorisedIds(cards), [cards]);
  const list = ids.map(getShloka).filter(Boolean);

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">Memorised</h1>
      <p className="screen-sub">Verses you've revised on at least 3 different days.</p>

      {list.length === 0 ? (
        <p className="empty-state">Your memorised list will appear here.<br/>Revise a verse 3 different days to add it.</p>
      ) : (
        <ul className="shloka-list">
          {list.map((sh) => (
            <li key={sh!.id}>
              <Link to={`/v/${sh!.id}`} className="shloka-row">
                <span className="ref">{sh!.ref}</span>
                <span className="preview">{sh!.transliteration.split('\n')[0]}</span>
                <span className="badge memo">✓</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
