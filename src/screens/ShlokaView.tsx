import { Link, useParams } from 'react-router-dom';
import { getShloka } from '../data';
import { useState } from 'react';
import AudioPlayer from '../components/AudioPlayer';
import { formatTranslitFourLines } from '../format';
import { PRACTICE_DAYS, listOf, progressFor, removeCard, setList } from '../srs';
import { useCards } from '../useCards';

export default function ShlokaView() {
  const { shlokaId = '' } = useParams();
  const sh = getShloka(shlokaId);
  const { cards, commit } = useCards();
  const [showTrans, setShowTrans] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);

  if (!sh) return <p className="screen">Not found.</p>;

  const card = cards[sh.id];
  const list = listOf(card);
  const progress = progressFor(card);
  const translit4 = formatTranslitFourLines(sh.transliteration);

  return (
    <div className="screen">
      <Link to={`/s/${sh.scripture}`} className="back">← Back</Link>
      <h1 className="screen-title">{sh.ref}</h1>
      {sh.title && <p className="screen-sub"><span className="row-tag">{sh.title}</span></p>}
      {sh.addedBy && <p className="screen-sub">added by {sh.addedBy}</p>}

      <section className="verse-block sanskrit">
        {sh.sanskrit.split('\n').map((line, i) => <div key={i}>{line}</div>)}
      </section>

      <AudioPlayer shlokaId={sh.id} sanskrit={sh.sanskrit} transliteration={sh.transliteration} />

      <div className="toggle-row">
        {sh.transliteration && (
          <button onClick={() => setShowTrans((v) => !v)}>
            {showTrans ? 'Hide' : 'Show'} transliteration
          </button>
        )}
        {sh.translation && (
          <button onClick={() => setShowTranslation((v) => !v)}>
            {showTranslation ? 'Hide' : 'Show'} translation
          </button>
        )}
      </div>

      {showTrans && sh.transliteration && (
        <section className="verse-block translit">
          {translit4.split('\n').map((line, i) => <div key={i}>{line}</div>)}
        </section>
      )}

      {showTranslation && sh.translation && (
        <section className="verse-block translation">{sh.translation}</section>
      )}

      {sh.meanings && (
        <section className="verse-extra">
          <div className="verse-extra-label">Meanings</div>
          <div className="verse-extra-body">
            {sh.meanings.split('\n').map((line, i) => <p key={i}>{line}</p>)}
          </div>
        </section>
      )}

      {sh.purport && (
        <section className="verse-extra">
          <div className="verse-extra-label">Purport</div>
          <div className="verse-extra-body">
            {sh.purport.split('\n').map((line, i) => <p key={i}>{line}</p>)}
          </div>
        </section>
      )}

      {card && (
        <p className="hint" style={{ textAlign: 'center', marginTop: '0.6em' }}>
          {list === 'learn' ? 'In To learn' : 'In To revise'} · {Math.round(progress * PRACTICE_DAYS)}/{PRACTICE_DAYS} days practised
        </p>
      )}

      <div className="list-actions" style={{ marginTop: '1em' }}>
        {!list && (
          <button className="mini-btn primary" onClick={() => commit(setList(cards, sh.id, 'learn'))}>
            Add to To learn
          </button>
        )}
        {list === 'learn' && (
          <button className="mini-btn primary" onClick={() => commit(setList(cards, sh.id, 'revise'))}>
            Move to To revise →
          </button>
        )}
        {list === 'revise' && (
          <button className="mini-btn" onClick={() => commit(setList(cards, sh.id, 'learn'))}>
            Move to To learn
          </button>
        )}
        {card && (
          <button className="mini-btn danger" onClick={() => commit(removeCard(cards, sh.id))}>
            Remove
          </button>
        )}
      </div>

      {card && (
        <Link to={`/memorise/${sh.id}`} className="primary-btn" style={{ marginTop: '1em' }}>
          Practice this shloka →
        </Link>
      )}
    </div>
  );
}
