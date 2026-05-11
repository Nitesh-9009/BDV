import { Link, useParams } from 'react-router-dom';
import { getScripture, getShlokasByScripture } from '../data';
import { loadCards } from '../srs';
import { useMemo } from 'react';

export default function ScriptureList() {
  const { scriptureId = '' } = useParams();
  const scripture = getScripture(scriptureId);
  const shlokas = useMemo(() => getShlokasByScripture(scriptureId), [scriptureId]);
  const cards = useMemo(loadCards, []);

  if (!scripture) return <p className="screen">Not found.</p>;

  return (
    <div className="screen">
      <Link to="/" className="back">← Library</Link>
      <h1 className="screen-title">{scripture.name}</h1>
      <p className="screen-sub">{scripture.description}</p>

      <ul className="shloka-list">
        {shlokas.map((sh) => {
          const card = cards[sh.id];
          const learned = card && card.reps > 0;
          return (
            <li key={sh.id}>
              <Link to={`/v/${sh.id}`} className="shloka-row">
                <span className="ref">{sh.ref}</span>
                <span className="preview">{sh.transliteration.split('\n')[0]}</span>
                {learned && <span className="badge">✓</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
