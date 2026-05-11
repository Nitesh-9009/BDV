import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllShlokas } from '../data';
import { getOrCreate, isDue, loadCards, review, saveCards } from '../srs';
import type { Grade, Shloka } from '../types';

function buildQueue(): Shloka[] {
  const cards = loadCards();
  const now = Date.now();
  return getAllShlokas().filter((sh) => {
    const c = cards[sh.id];
    return c ? isDue(c, now) : false; // only previously-studied shlokas
  });
}

export default function Revise() {
  const initial = useMemo(buildQueue, []);
  const [queue, setQueue] = useState<Shloka[]>(initial);
  const [reveal, setReveal] = useState(false);

  if (queue.length === 0) {
    return (
      <div className="screen">
        <h1 className="screen-title">Revise</h1>
        <p className="hint">
          Nothing due right now. Open a shloka from the library and tap{' '}
          <em>Memorise</em> to add it to your revision queue.
        </p>
        <Link to="/" className="primary-btn">Go to library →</Link>
      </div>
    );
  }

  const sh = queue[0];

  function grade(g: Grade) {
    const cards = loadCards();
    cards[sh.id] = review(getOrCreate(cards, sh.id), g);
    saveCards(cards);
    setReveal(false);
    setQueue((q) => q.slice(1));
  }

  return (
    <div className="screen">
      <h1 className="screen-title">Revise · {queue.length} left</h1>
      <div className="screen-sub">{sh.ref}</div>

      <section className="verse-block translation">{sh.translation}</section>
      <p className="hint">Try to recall the Sanskrit, then reveal.</p>

      {!reveal ? (
        <button className="primary-btn" onClick={() => setReveal(true)}>Reveal verse</button>
      ) : (
        <>
          <section className="verse-block sanskrit">
            {sh.sanskrit.split('\n').map((l, i) => <div key={i}>{l}</div>)}
          </section>
          <section className="verse-block translit">
            {sh.transliteration.split('\n').map((l, i) => <div key={i}>{l}</div>)}
          </section>
          <div className="grade-row">
            <button className="grade again" onClick={() => grade(0)}>Again</button>
            <button className="grade hard"  onClick={() => grade(1)}>Hard</button>
            <button className="grade good"  onClick={() => grade(2)}>Good</button>
            <button className="grade easy"  onClick={() => grade(3)}>Easy</button>
          </div>
        </>
      )}
    </div>
  );
}
