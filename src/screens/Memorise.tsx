import { Link, useNavigate, useParams } from 'react-router-dom';
import { getShloka } from '../data';
import { getOrCreate, loadCards, review, saveCards } from '../srs';
import { formatTranslitFourLines } from '../format';
import AudioPlayer from '../components/AudioPlayer';
import type { Grade } from '../types';

export default function Memorise() {
  const { shlokaId = '' } = useParams();
  const sh = getShloka(shlokaId);
  const nav = useNavigate();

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

      <p className="hint">Read the verse, recite it aloud, then grade how well you recalled it.</p>

      <section className="verse-block sanskrit">
        {sanskritLines.map((l, i) => <div key={i}>{l}</div>)}
      </section>
      <AudioPlayer shlokaId={sh.id} sanskrit={sh.sanskrit} transliteration={sh.transliteration} />
      <section className="verse-block translit">
        {translitLines.map((l, i) => <div key={i}>{l}</div>)}
      </section>
      <section className="verse-block translation">{sh.translation}</section>

      <p className="hint" style={{ marginTop: '1.2em' }}>How well did you recall it?</p>
      <div className="grade-row">
        <button className="grade again" onClick={() => grade(0)}>Again</button>
        <button className="grade hard"  onClick={() => grade(1)}>Hard</button>
        <button className="grade good"  onClick={() => grade(2)}>Good</button>
        <button className="grade easy"  onClick={() => grade(3)}>Easy</button>
      </div>
    </div>
  );
}
