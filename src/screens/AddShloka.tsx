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
  const initialScripture = (['bg', 'sb', 'cc', 'others'].includes(params.get('scripture') || '')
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
  const [meanings, setMeanings] = useState('');
  const [purport, setPurport] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [fetched, setFetched] = useState(false); // true once a successful fetch is shown

  // "Others" is a free-form bucket: only the verse text is required, and
  // it is always entered manually (no web fetch / chapter-verse rules).
  const isOthers = scripture === 'others';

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
    if (!sanskrit.trim()) { setMsg('The shloka text is required.'); return; }

    if (isOthers) {
      const id = `others.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 6)}.user`;
      const sh: Shloka = {
        id,
        scripture: 'others',
        ref: title.trim() || 'Saved verse',
        chapter: 0,
        verse: 0,
        sanskrit: sanskrit.trim(),
        transliteration: transliteration.trim() ? formatTranslitFourLines(transliteration.trim()) : '',
        translation: translation.trim(),
        title: title.trim() || undefined,
        meanings: meanings.trim() || undefined,
        purport: purport.trim() || undefined
      };
      addCustom(sh);
      const cards = loadCards();
      if (!cards[id]) cards[id] = newCard(id);
      else cards[id] = getOrCreate(cards, id);
      saveCards(cards);
      nav(`/v/${id}`);
      return;
    }

    const ch = parseInt(chapter, 10);
    const vs = parseInt(verse, 10);
    if (!ch || !vs) { setMsg('Enter chapter and verse numbers.'); return; }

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
      title: title.trim() || undefined,
      meanings: meanings.trim() || undefined,
      purport: purport.trim() || undefined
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

      {!isOthers && (
        <div className="seg">
          <button className={'seg-btn' + (mode === 'fetch' ? ' active' : '')} onClick={() => setMode('fetch')}>
            🌐 Fetch from web
          </button>
          <button className={'seg-btn' + (mode === 'manual' ? ' active' : '')} onClick={() => setMode('manual')}>
            ✍️ Manual
          </button>
        </div>
      )}

      <label className="field">
        <span>Scripture</span>
        <select value={scripture} onChange={(e) => {
          const next = e.target.value as ScriptureId;
          setScripture(next);
          setBook('');
          if (next === 'others') setMode('manual');
          clearPreview();
        }}>
          {SCRIPTURES.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>

      {isOthers && (
        <p className="hint">
          Add any verse from any source. Only the shloka text is required — translation, meanings, purport and title are optional.
        </p>
      )}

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

      {!isOthers && (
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
      )}

      <label className="field">
        <span>Title / tag <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Karma yoga, Favourites — search by this later"
        />
      </label>

      {!isOthers && mode === 'fetch' && (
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

      {(isOthers || mode === 'manual') && (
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
            <span>Transliteration (IAST) <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span>
            <textarea
              rows={4}
              value={transliteration}
              onChange={(e) => setTransliteration(e.target.value)}
              placeholder="karmaṇy evādhikāras te..."
            />
          </label>
          <label className="field">
            <span>Translation <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span>
            <textarea
              rows={3}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              placeholder="You have a right to perform your prescribed duty..."
            />
          </label>
          <label className="field">
            <span>Meanings / word-by-word <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span>
            <textarea
              rows={3}
              value={meanings}
              onChange={(e) => setMeanings(e.target.value)}
              placeholder="karmaṇi — in duties; eva — certainly; adhikāraḥ — right..."
            />
          </label>
          <label className="field">
            <span>Purport / commentary <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span>
            <textarea
              rows={4}
              value={purport}
              onChange={(e) => setPurport(e.target.value)}
              placeholder="Notes, explanation or purport for this verse…"
            />
          </label>
          <div className="btn-row">
            <button className="primary-btn" onClick={save} disabled={busy}>Save shloka</button>
            {!isOthers && (
              <button className="ghost-btn" onClick={() => setMode('fetch')} type="button">Back to fetch</button>
            )}
          </div>
        </>
      )}

      {msg && <p className="hint" style={{ marginTop: '0.8em' }}>{msg}</p>}
    </div>
  );
}
