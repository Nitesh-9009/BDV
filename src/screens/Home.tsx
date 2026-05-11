import { Link } from 'react-router-dom';
import { SCRIPTURES, getShlokasByScripture } from '../data';
import { dueCount, loadCards } from '../srs';
import { useMemo } from 'react';

export default function Home() {
  const cards = useMemo(loadCards, []);
  const totalDue = useMemo(() => {
    const allIds = SCRIPTURES.flatMap((s) => getShlokasByScripture(s.id).map((sh) => sh.id));
    return dueCount(cards, allIds);
  }, [cards]);

  return (
    <div className="screen">
      <h1 className="screen-title">Library</h1>

      {totalDue > 0 && (
        <Link to="/revise" className="due-banner">
          🪷 {totalDue} shloka{totalDue === 1 ? '' : 's'} due for revision →
        </Link>
      )}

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

      <Link to="/add" className="primary-btn add-btn-home">
        + Add a shloka
      </Link>
    </div>
  );
}
