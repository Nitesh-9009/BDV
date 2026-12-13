import { Link } from 'react-router-dom';
import { getShloka } from '../data';
import { idsInList, progressFor, removeCard, setList } from '../srs';
import { useCards } from '../useCards';
import { PRACTICE_DAYS } from '../srs';

export default function ToLearn() {
  const { cards, commit } = useCards();
  const list = idsInList(cards, 'learn')
    .map((id) => getShloka(id))
    .filter((sh): sh is NonNullable<typeof sh> => Boolean(sh));

  return (
    <div className="screen">
      <Link to="/" className="back">← Home</Link>
      <h1 className="screen-title">To <span className="accent">learn</span></h1>
      <p className="screen-sub">Verses you want to learn. Move a verse to To revise when you know it.</p>

      {list.length === 0 ? (
        <p className="empty-state">
          This list is empty.<br />Open any shloka and tap <em>Add to To learn</em>.
        </p>
      ) : (
        <ul className="shloka-list">
          {list.map((sh) => {
            const days = Math.min(cards[sh.id]?.successDays.length ?? 0, PRACTICE_DAYS);
            const prog = progressFor(cards[sh.id]);
            return (
              <li key={sh.id}>
                <div className="shloka-row static">
                  <Link to={`/v/${sh.id}`} className="row-main">
                    <span className="ref">{sh.ref}</span>
                    <span className="preview">{sh.transliteration.split('\n')[0]}</span>
                  </Link>
                  <span className="row-progress" title={`${days}/${PRACTICE_DAYS} days practised`}>
                    <span style={{ width: `${prog * 100}%` }} />
                  </span>
                </div>
                <div className="list-actions">
                  <button
                    className="mini-btn primary"
                    onClick={() => commit(setList(cards, sh.id, 'revise'))}
                  >
                    Move to To revise →
                  </button>
                  <button
                    className="mini-btn danger"
                    onClick={() => commit(removeCard(cards, sh.id))}
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Link to="/revise" className="primary-btn" style={{ marginTop: '1.2em' }}>
        Go to To revise →
      </Link>
    </div>
  );
}
