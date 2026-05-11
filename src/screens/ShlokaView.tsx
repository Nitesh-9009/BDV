import { Link, useParams } from 'react-router-dom';
import { getShloka } from '../data';
import { useState } from 'react';
import AudioPlayer from '../components/AudioPlayer';

export default function ShlokaView() {
  const { shlokaId = '' } = useParams();
  const sh = getShloka(shlokaId);
  const [showTrans, setShowTrans] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);

  if (!sh) return <p className="screen">Not found.</p>;

  return (
    <div className="screen">
      <Link to={`/s/${sh.scripture}`} className="back">← Back</Link>
      <h1 className="screen-title">{sh.ref}</h1>

      <section className="verse-block sanskrit">
        {sh.sanskrit.split('\n').map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </section>

      <AudioPlayer shlokaId={sh.id} />

      <div className="toggle-row">
        <button onClick={() => setShowTrans((v) => !v)}>
          {showTrans ? 'Hide' : 'Show'} transliteration
        </button>
        <button onClick={() => setShowTranslation((v) => !v)}>
          {showTranslation ? 'Hide' : 'Show'} translation
        </button>
      </div>

      {showTrans && (
        <section className="verse-block translit">
          {sh.transliteration.split('\n').map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </section>
      )}

      {showTranslation && (
        <section className="verse-block translation">{sh.translation}</section>
      )}

      <Link to={`/memorise/${sh.id}`} className="primary-btn">
        Memorise this shloka →
      </Link>
    </div>
  );
}
