import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllShlokas } from '../data';
import { getOrCreate, isDue, loadCards, review, saveCards, progressFor } from '../srs';
import { formatTranslitFourLines } from '../format';
import type { Grade, Shloka } from '../types';
import AudioPlayer from '../components/AudioPlayer';

function buildQueue(): Shloka[] {
  const cards = loadCards();
  const now = Date.now();
  return getAllShlokas().filter((sh) => {
    const c = cards[sh.id];
    return c && !c.memorised && isDue(c, now);
  });
}

export default function Revise() {
  const initial = useMemo(buildQueue, []);
  const [queue, setQueue] = useState<Shloka[]>(initial);
  const [reveal, setReveal] = useState(false);
  const [done, setDone] = useState(0); // verses reviewed this session

  if (queue.length === 0) {
    return (
      <div className="screen">
        <h1 className="screen-title">Revise</h1>
        {done > 0 ? (
          <p className="empty-state">
            🎉 All caught up! You revised <strong>{done}</strong> {done === 1 ? 'verse' : 'verses'} today.
            <br />Come back tomorrow to keep your streak going.
          </p>
        ) : (
          <p className="empty-state">
            Nothing due right now. Open a shloka and tap <em>Add to revision</em> to start.
          </p>
        )}
        <Link to="/" className="primary-btn">Go to library →</Link>
      </div>
    );
  }

  const sh = queue[0];
  const cards = loadCards();
  const card = getOrCreate(cards, sh.id);
  const prog = progressFor(card);
  const translit4 = formatTranslitFourLines(sh.transliteration);

  function grade(g: Grade) {
    const cs = loadCards();
    const updated = review(getOrCreate(cs, sh.id), g);
    cs[sh.id] = updated;
    saveCards(cs);
    setReveal(false);
    setDone((n) => n + 1);
    setQueue((q) => q.slice(1));
  }

  return (
    <div className="screen">
      <h1 className="screen-title">Revise · <span className="accent">{queue.length}</span></h1>
      <p className="screen-sub">{sh.ref} · {Math.round(prog * 3)}/3 days to memorised</p>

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
    </div>
  );
}
