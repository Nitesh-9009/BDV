import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getShloka } from '../data';
import {
  PRACTICE_DAYS, getOrCreate, idsInList, isDue, progressFor,
  removeCard, review, setList
} from '../srs';
import { useCards } from '../useCards';
import { formatTranslitFourLines } from '../format';
import type { Grade, Shloka } from '../types';
import AudioPlayer from '../components/AudioPlayer';

export default function Revise() {
  const { cards, commit } = useCards();
  const [queue, setQueue] = useState<Shloka[] | null>(null);
  const [reveal, setReveal] = useState(false);
  const [done, setDone] = useState(0);

  const ids = idsInList(cards, 'revise');
  const list = ids.map((id) => getShloka(id)).filter(Boolean) as Shloka[];

  function start() {
    const now = Date.now();
    const due = idsInList(cards, 'revise')
      .map(getShloka)
      .filter((sh): sh is Shloka => Boolean(sh) && isDue(cards[sh!.id], now));
    setDone(0);
    setReveal(false);
    setQueue(due);
  }

  // ---------- Practice mode ----------
  if (queue) {
    if (queue.length === 0) {
      return (
        <div className="screen">
          <h1 className="screen-title">To revise</h1>
          <p className="empty-state">
            🎉 All caught up! You revised <strong>{done}</strong> {done === 1 ? 'verse' : 'verses'} today.
            <br />Come back tomorrow, or open a verse and add it to revision.
          </p>
          <button className="primary-btn" onClick={() => setQueue(null)}>Back to list →</button>
        </div>
      );
    }

    const sh = queue[0];
    const card = getOrCreate(cards, sh.id);
    const prog = progressFor(card);
    const translit4 = formatTranslitFourLines(sh.transliteration);

    function grade(g: Grade) {
      const updated = review(getOrCreate(cards, sh.id), g);
      commit({ ...cards, [sh.id]: updated });
      setReveal(false);
      setDone((n) => n + 1);
      setQueue((q) => (q ? q.slice(1) : q));
    }

    return (
      <div className="screen">
        <h1 className="screen-title">Revise · <span className="accent">{queue.length}</span></h1>
        <p className="screen-sub">
          {sh.ref} · {Math.round(prog * PRACTICE_DAYS)}/{PRACTICE_DAYS} days practised
        </p>

        <section className="verse-block translation">{sh.translation}</section>

        {!reveal ? (
          <button className="primary-btn" onClick={() => setReveal(true)}>Reveal verse</button>
        ) : (
          <>
            <section className="verse-block sanskrit">
              {sh.sanskrit.split('\n').map((l, i) => <div key={i}>{l}</div>)}
            </section>
            <AudioPlayer shlokaId={sh.id} sanskrit={sh.sanskrit} transliteration={sh.transliteration} />
            <section className="verse-block translit">
              {translit4.split('\n').map((l, i) => <div key={i}>{l}</div>)}
            </section>
            <div className="grade-row">
              <button className="grade again" onClick={() => grade(0)}>Again</button>
              <button className="grade hard"  onClick={() => grade(1)}>Hard</button>
              <button className="grade good"  onClick={() => grade(2)}>Good</button>
              <button className="grade easy"  onClick={() => grade(3)}>Easy</button>
            </div>
          </>
        )}

        <div className="list-actions">
          <button
            className="mini-btn primary"
            onClick={() => { commit(setList(cards, sh.id, 'learn')); setQueue((q) => (q ? q.slice(1) : q)); }}
          >
            Move back to To learn
          </button>
          <button
            className="mini-btn danger"
            onClick={() => { commit(removeCard(cards, sh.id)); setQueue((q) => (q ? q.slice(1) : q)); }}
          >
            Remove
          </button>
        </div>
        <button className="link-btn" onClick={() => setQueue(null)}>Exit practice</button>
      </div>
    );
  }

  // ---------- List mode ----------
  const due = ids.filter((id) => isDue(cards[id])).length;

  return (
    <div className="screen">
      <h1 className="screen-title">To <span className="accent">revise</span></h1>
      <p className="screen-sub">Verses you have moved to revision.</p>

      {list.length === 0 ? (
        <p className="empty-state">
          This list is empty.<br />Move a verse here from <Link to="/learn">To learn</Link>.
        </p>
      ) : (
        <>
          {due > 0 && (
            <button className="primary-btn" onClick={start}>
              Start revising · {due} due →
            </button>
          )}
          <ul className="shloka-list" style={{ marginTop: '1em' }}>
            {list.map((sh) => {
              const card = cards[sh.id];
              const days = Math.min(card?.successDays.length ?? 0, PRACTICE_DAYS);
              const prog = progressFor(card);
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
                      className="mini-btn"
                      onClick={() => commit(setList(cards, sh.id, 'learn'))}
                    >
                      Move to To learn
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
        </>
      )}
    </div>
  );
}
