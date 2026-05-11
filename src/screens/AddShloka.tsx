import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SCRIPTURES } from '../data';
import { addCustom, fetchGitaVerse, makeId } from '../customStore';
import { getOrCreate, loadCards, newCard, saveCards } from '../srs';
import type { ScriptureId, Shloka } from '../types';

type Mode = 'fetch' | 'manual';

export default function AddShloka() {
  const nav = useNavigate();
  const [mode, setMode] = useState<Mode>('fetch');
  const [scripture, setScripture] = useState<ScriptureId>('bg');
  const [chapter, setChapter] = useState<string>('');
  const [verse, setVerse] = useState<string>('');
  const [sanskrit, setSanskrit] = useState('');
  const [transliteration, setTransliteration] = useState('');
  const [translation, setTranslation] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function doFetch() {
    setMsg(null);
    const ch = parseInt(chapter, 10);
    const vs = parseInt(verse, 10);
    if (!ch || !vs) { setMsg('Enter chapter and verse numbers.'); return; }
    if (scripture !== 'bg') {
      setMsg('Auto-fetch only supports Bhagavad Gītā. Switch to "Manual" for other scriptures.');
      return;
    }
    setBusy(true);
    const data = await fetchGitaVerse(ch, vs);
    setBusy(false);
    if (!data) { setMsg('Could not fetch this verse. Check chapter/verse and your connection.'); return; }
    setSanskrit(data.sanskrit ?? '');
    setTransliteration(data.transliteration ?? '');
    setTranslation(data.translation ?? '');
    setMode('manual'); // let user review before saving
    setMsg('Fetched. Review and tap Save.');
  }

  function save() {
    setMsg(null);
    const ch = parseInt(chapter, 10);
    const vs = parseInt(verse, 10);
    if (!ch || !vs) { setMsg('Enter chapter and verse numbers.'); return; }
    if (!sanskrit.trim()) { setMsg('Sanskrit text is required.'); return; }

    const refPrefix = scripture === 'bg' ? 'BG' : scripture === 'sb' ? 'SB' : 'CC';
    const id = makeId(scripture, ch, vs);
    const sh: Shloka = {
      id,
      scripture,
      ref: `${refPrefix} ${ch}.${vs}`,
      chapter: ch,
      verse: vs,
      sanskrit: sanskrit.trim(),
      transliteration: transliteration.trim(),
      translation: translation.trim()
    };
    addCustom(sh);

    // Auto-add to revision queue (due now).
    const cards = loadCards();
    if (!cards[id]) cards[id] = newCard(id);
    else cards[id] = getOrCreate(cards, id);
    saveCards(cards);

    nav(`/v/${id}`);
  }

  return (
    <div className="screen">
      <Link to="/" className="back">← Library</Link>
      <h1 className="screen-title">Add a shloka</h1>
      <p className="screen-sub">Add any verse for revision. It will appear in the library and the daily revision queue alongside the built-in shlokas.</p>

      <div className="seg">
        <button className={'seg-btn' + (mode === 'fetch' ? ' active' : '')} onClick={() => setMode('fetch')}>
          🌐 Fetch from web
        </button>
        <button className={'seg-btn' + (mode === 'manual' ? ' active' : '')} onClick={() => setMode('manual')}>
          ✍️ Manual
        </button>
      </div>

      <label className="field">
        <span>Scripture</span>
        <select value={scripture} onChange={(e) => setScripture(e.target.value as ScriptureId)}>
          {SCRIPTURES.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>

      <div className="field-row">
        <label className="field">
          <span>Chapter</span>
          <input type="number" inputMode="numeric" min={1} value={chapter} onChange={(e) => setChapter(e.target.value)} />
        </label>
        <label className="field">
          <span>Verse</span>
          <input type="number" inputMode="numeric" min={1} value={verse} onChange={(e) => setVerse(e.target.value)} />
        </label>
      </div>

      {mode === 'fetch' && (
        <>
          <p className="hint">
            Fetches Bhagavad Gītā verses from the public-domain{' '}
            <a href="https://vedicscriptures.github.io/" target="_blank" rel="noreferrer">vedicscriptures.github.io</a> API.
            For Bhāgavatam / Caitanya Caritāmṛta, switch to Manual.
          </p>
          <button className="primary-btn" onClick={doFetch} disabled={busy}>
            {busy ? 'Fetching…' : 'Fetch verse →'}
          </button>
        </>
      )}

      {mode === 'manual' && (
        <>
          <label className="field">
            <span>Sanskrit (Devanagari)</span>
            <textarea
              rows={4}
              value={sanskrit}
              onChange={(e) => setSanskrit(e.target.value)}
              placeholder="कर्मण्येवाधिकारस्ते..."
            />
          </label>
          <label className="field">
            <span>Transliteration (IAST)</span>
            <textarea
              rows={4}
              value={transliteration}
              onChange={(e) => setTransliteration(e.target.value)}
              placeholder="karmaṇy evādhikāras te..."
            />
          </label>
          <label className="field">
            <span>Translation</span>
            <textarea
              rows={3}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              placeholder="You have a right to perform your prescribed duty..."
            />
          </label>
          <button className="primary-btn" onClick={save}>Save shloka</button>
        </>
      )}

      {msg && <p className="hint" style={{ marginTop: '0.8em' }}>{msg}</p>}
    </div>
  );
}
