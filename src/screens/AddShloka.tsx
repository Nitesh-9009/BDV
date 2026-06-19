import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SCRIPTURES } from '../data';
import { addCustom, fetchGitaVerse, fetchSbVerse, fetchCcVerse, makeId } from '../customStore';
import { getOrCreate, loadCards, newCard, saveCards } from '../srs';
import { formatTranslitFourLines } from '../format';
import type { ScriptureId, Shloka } from '../types';

type Mode = 'fetch' | 'manual';

export default function AddShloka() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const initialScripture = (['bg', 'sb', 'cc'].includes(params.get('scripture') || '')
    ? (params.get('scripture') as ScriptureId)
    : 'bg');
  const [mode, setMode] = useState<Mode>('fetch');
  const [scripture, setScripture] = useState<ScriptureId>(initialScripture);
  const [book, setBook] = useState('');   // SB canto (1-12) or CC līlā (adi/madhya/antya)
  const [chapter, setChapter] = useState<string>('');
  const [verse, setVerse] = useState<string>('');
  const [title, setTitle] = useState('');
  const [sanskrit, setSanskrit] = useState('');
  const [transliteration, setTransliteration] = useState('');
  const [translation, setTranslation] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [fetched, setFetched] = useState(false); // true once a successful fetch is shown

  // Whenever any "what to fetch" input changes, invalidate the previous
  // preview so the Fetch button reappears and the user isn't looking at
  // stale text from a different verse.
  function clearPreview() {
    if (fetched || sanskrit || transliteration || translation) {
      setSanskrit('');
      setTransliteration('');
      setTranslation('');
      setFetched(false);
      setMsg(null);
    }
  }

  async function doFetch() {
    setMsg(null);
    const ch = parseInt(chapter, 10);
    const vs = parseInt(verse, 10);
    if (!ch || !vs) { setMsg('Enter chapter and verse numbers.'); return; }

    setBusy(true);
    try {
      let data: Partial<Shloka> | null = null;

      if (scripture === 'bg') {
        data = await fetchGitaVerse(ch, vs);
      } else if (scripture === 'sb') {
        const canto = parseInt(book, 10);
        if (!canto || canto < 1 || canto > 12) {
          setMsg('For Śrīmad-Bhāgavatam enter a Canto between 1 and 12.');
          return;
        }
        data = await fetchSbVerse(canto, ch, vs);
      } else if (scripture === 'cc') {
        const lila = book.trim().toLowerCase();
        if (lila !== 'adi' && lila !== 'madhya' && lila !== 'antya') {
          setMsg('For Caitanya-caritāmṛta enter Līlā as "adi", "madhya", or "antya".');
          return;
        }
        data = await fetchCcVerse(lila as 'adi' | 'madhya' | 'antya', ch, vs);
      }

      if (!data) { setMsg('Could not fetch this verse. Check the inputs and your connection.'); return; }
      setSanskrit(data.sanskrit ?? '');
      setTransliteration(data.transliteration ?? '');
      setTranslation(data.translation ?? '');
      setFetched(true);
      setMsg('Fetched. Review and tap Save.');
    } finally {
      setBusy(false);
    }
  }

  function save() {
    setMsg(null);
    const ch = parseInt(chapter, 10);
    const vs = parseInt(verse, 10);
    if (!ch || !vs) { setMsg('Enter chapter and verse numbers.'); return; }
    if (!sanskrit.trim()) { setMsg('Sanskrit text is required.'); return; }

    const refPrefix = scripture === 'bg' ? 'BG' : scripture === 'sb' ? 'SB' : 'CC';
    const bookSeg = book.trim();
    const refBook = bookSeg ? `${bookSeg}.` : '';
    const id = makeId(scripture, ch, vs);
    const sh: Shloka = {
      id,
      scripture,
      ref: `${refPrefix} ${refBook}${ch}.${vs}`,
      chapter: ch,
      verse: vs,
      sanskrit: sanskrit.trim(),
      transliteration: formatTranslitFourLines(transliteration.trim() || translation.trim()),
      translation: translation.trim(),
      title: title.trim() || undefined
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
        <select value={scripture} onChange={(e) => { setScripture(e.target.value as ScriptureId); setBook(''); clearPreview(); }}>
          {SCRIPTURES.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>

      {scripture === 'sb' && (
        <label className="field">
          <span>Canto (1–12)</span>
          <input type="number" inputMode="numeric" min={1} max={12} value={book} onChange={(e) => { setBook(e.target.value); clearPreview(); }} placeholder="e.g. 1" />
        </label>
      )}
      {scripture === 'cc' && (
        <label className="field">
          <span>Līlā</span>
          <select value={book} onChange={(e) => { setBook(e.target.value); clearPreview(); }}>
            <option value="">Select…</option>
            <option value="adi">Ādi-līlā</option>
            <option value="madhya">Madhya-līlā</option>
            <option value="antya">Antya-līlā</option>
          </select>
        </label>
      )}

      <div className="field-row">
        <label className="field">
          <span>Chapter</span>
          <input type="number" inputMode="numeric" min={1} value={chapter} onChange={(e) => { setChapter(e.target.value); clearPreview(); }} />
        </label>
        <label className="field">
          <span>Verse</span>
          <input type="number" inputMode="numeric" min={1} value={verse} onChange={(e) => { setVerse(e.target.value); clearPreview(); }} />
        </label>
      </div>

      <label className="field">
        <span>Title / tag <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Karma yoga, Favourites — search by this later"
        />
      </label>

      {mode === 'fetch' && (
        <>
          <p className="hint">
            Fetches from <a href="https://vedabase.io" target="_blank" rel="noreferrer">vedabase.io</a> via a CORS relay.
          </p>
          {!fetched ? (
            <div className="btn-row">
              <button className="primary-btn" onClick={doFetch} disabled={busy}>
                {busy ? 'Fetching…' : 'Fetch verse →'}
              </button>
              <button className="ghost-btn" onClick={() => setMode('manual')} type="button">
                Enter manually
              </button>
            </div>
          ) : (
            <>
              <div className="preview-card">
                {sanskrit && (
                  <section className="verse-block sanskrit">
                    {sanskrit.split('\n').map((line, i) => <div key={i}>{line}</div>)}
                  </section>
                )}
                {transliteration && (
                  <section className="verse-block translit">
                    {formatTranslitFourLines(transliteration).split('\n').map((line, i) => <div key={i}>{line}</div>)}
                  </section>
                )}
                {translation && (
                  <section className="verse-block translation">{translation}</section>
                )}
              </div>
              <div className="btn-row">
                <button className="primary-btn" onClick={save} disabled={busy}>Save shloka</button>
                <button className="ghost-btn" onClick={clearPreview} type="button">Fetch another</button>
                <button className="ghost-btn" onClick={() => setMode('manual')} type="button">Edit</button>
              </div>
            </>
          )}
        </>
      )}

      {mode === 'manual' && (
        <>
          <label className="field">
            <span>Sanskrit / Original</span>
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
          <div className="btn-row">
            <button className="primary-btn" onClick={save} disabled={busy}>Save shloka</button>
            <button className="ghost-btn" onClick={() => setMode('fetch')} type="button">Back to fetch</button>
          </div>
        </>
      )}

      {msg && <p className="hint" style={{ marginTop: '0.8em' }}>{msg}</p>}
    </div>
  );
}
