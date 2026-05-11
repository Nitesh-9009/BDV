import { Link, useNavigate, useParams } from 'react-router-dom';
import { getShloka } from '../data';
import { useState } from 'react';
import { getOrCreate, loadCards, review, saveCards } from '../srs';
import { formatTranslitFourLines } from '../format';
import AudioPlayer from '../components/AudioPlayer';
import type { Grade } from '../types';

type Stage = 'study' | 'recall-translit' | 'recall-sanskrit' | 'grade';

export default function Memorise() {
  const { shlokaId = '' } = useParams();
  const sh = getShloka(shlokaId);
  const nav = useNavigate();
  const [stage, setStage] = useState<Stage>('study');
  const [hintLines, setHintLines] = useState(0);

  if (!sh) return <p className="screen">Not found.</p>;

  const sanskritLines = sh.sanskrit.split('\n');
  const translitLines = formatTranslitFourLines(sh.transliteration).split('\n');

  function grade(g: Grade) {
    const cs = loadCards();
    cs[sh!.id] = review(getOrCreate(cs, sh!.id), g);
    saveCards(cs);
    nav(`/v/${sh!.id}`);
  }

  return (
    <div className="screen">
      <Link to={`/v/${sh.id}`} className="back">← Back</Link>
      <h1 className="screen-title">Memorise · {sh.ref}</h1>

      {stage === 'study' && (
        <>
          <p className="hint">Read the verse a few times. Tap "I'm ready" when you can recall it.</p>
          <section className="verse-block sanskrit">
            {sanskritLines.map((l, i) => <div key={i}>{l}</div>)}
          </section>
          <AudioPlayer shlokaId={sh.id} sanskrit={sh.sanskrit} transliteration={sh.transliteration} />
          <section className="verse-block translit">
            {translitLines.map((l, i) => <div key={i}>{l}</div>)}
          </section>
          <section className="verse-block translation">{sh.translation}</section>
          <button className="primary-btn" onClick={() => { setStage('recall-translit'); setHintLines(0); }}>
            I'm ready →
          </button>
        </>
      )}

      {stage === 'recall-translit' && (
        <>
          <p className="hint">Recite from memory. Reveal a line at a time to check.</p>
          <section className="verse-block translit">
            {translitLines.map((l, i) =>
              i < hintLines ? <div key={i}>{l}</div> : <div key={i} className="blurred">{l}</div>
            )}
          </section>
          <div className="toggle-row">
            <button onClick={() => setHintLines((n) => Math.min(n + 1, translitLines.length))} disabled={hintLines >= translitLines.length}>
              Reveal next line
            </button>
            <button onClick={() => setStage('recall-sanskrit')}>Show Devanagari →</button>
          </div>
        </>
      )}

      {stage === 'recall-sanskrit' && (
        <>
          <p className="hint">How well did you recall it?</p>
          <section className="verse-block sanskrit">
            {sanskritLines.map((l, i) => <div key={i}>{l}</div>)}
          </section>
          <AudioPlayer shlokaId={sh.id} sanskrit={sh.sanskrit} transliteration={sh.transliteration} />
          <section className="verse-block translit">
            {translitLines.map((l, i) => <div key={i}>{l}</div>)}
          </section>
          <section className="verse-block translation">{sh.translation}</section>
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
