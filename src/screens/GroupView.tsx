import { Link, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import {
  GROUPS, addNoteToGroupShloka, deleteNoteFromGroupShloka,
  getFirebase, getMyGroup, getNickname, loadLocalGroup, saveLocalGroup, setMyGroup,
  groupRequiresPassword, hasGroupAccess, verifyGroupPassword
} from '../groups';
import type { GroupId, ScriptureId, Shloka } from '../types';
import { getSession } from '../auth';
import { fetchGitaVerse, fetchVedabaseVerse } from '../customStore';
import { formatTranslitFourLines } from '../format';
import { BowIcon, CrownIcon, HorseIcon, MaceIcon, PlusIcon, LotusLine } from '../icons';

const ICONS: Record<string, any> = {
  yudhisthira: CrownIcon, bhima: MaceIcon, arjuna: BowIcon, nakula: HorseIcon, sahadeva: LotusLine
};
const COLORS: Record<string, string> = {
  yudhisthira: 'var(--yellow)', bhima: 'var(--peach)',
  arjuna: 'var(--lilac)',       nakula: 'var(--teal)', sahadeva: 'var(--mint, #DEEDDC)'
};

export default function GroupView() {
  const { groupId = '' } = useParams();
  const group = GROUPS.find((g) => g.id === groupId);

  // Access gate: a password-protected group is fully hidden (content not even
  // fetched) until this device has verified the password.
  const [access, setAccess] = useState<boolean>(() =>
    group ? hasGroupAccess(group.id) : false
  );
  const [gatePw, setGatePw] = useState('');
  const [gateBusy, setGateBusy] = useState(false);
  const [gateErr, setGateErr] = useState('');

  const [list, setList] = useState<Shloka[]>(() => loadLocalGroup(groupId as GroupId));
  const [synced, setSynced] = useState(false);

  // Form state
  const [scripture, setScripture] = useState<ScriptureId>('bg');
  const [book, setBook] = useState('');
  const [chapter, setChapter] = useState('');
  const [verse, setVerse] = useState('');
  const [title, setTitle] = useState('');
  const [sanskrit, setSanskrit] = useState('');
  const [translit, setTranslit] = useState('');
  const [translation, setTranslation] = useState('');
  const [meanings, setMeanings] = useState('');
  const [purport, setPurport] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const isOthers = scripture === 'others';

  useEffect(() => {
    if (!access) return; // don't fetch protected content without access
    let unsub: (() => void) | null = null;
    (async () => {
      const fb = await getFirebase();
      if (!fb || !group) return;
      setSynced(true);
      unsub = fb.subscribe(group.id, (l) => setList(l));
    })();
    return () => { if (unsub) unsub(); };
  }, [group, access]);

  const Ico = group ? ICONS[group.id] : null;

  const handleAdd = async () => {
    if (!group) return;
    if (isOthers) {
      if (!sanskrit.trim()) { setMsg('Please enter the shloka text.'); return; }
    } else if (!chapter.trim() || !verse.trim() || !sanskrit.trim() || !translation.trim()) {
      setMsg('Please fill chapter, verse, sanskrit and translation.');
      return;
    }
    const bookSeg = book.trim();
    const refBook = bookSeg ? `${bookSeg}.` : '';
    const id = isOthers
      ? `others-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
      : `${scripture}-${bookSeg ? bookSeg + '-' : ''}${chapter}-${verse}-${Date.now().toString(36)}`;
    const sh: Shloka = {
      id,
      scripture,
      ref: isOthers
        ? (title.trim() || 'Saved verse')
        : `${scripture.toUpperCase()} ${refBook}${chapter}.${verse}`,
      chapter: Number(chapter) || 0,
      verse: Number(verse) || 0,
      sanskrit,
      transliteration: translit ? formatTranslitFourLines(translit) : (isOthers ? '' : formatTranslitFourLines(translation)),
      translation,
      title: title.trim() || undefined,
      meanings: meanings.trim() || undefined,
      purport: purport.trim() || undefined,
      groupId: group.id,
      addedBy: getNickname() || 'anon',
      addedAt: Date.now(),
      studentNotes: [],
    };
    setBusy(true);
    const fb = await getFirebase();
    if (fb) {
      await fb.add(group.id, sh);
    } else {
      const next = [...list, sh];
      setList(next);
      saveLocalGroup(group.id, next);
    }
    setBusy(false);
    setSanskrit(''); setTranslit(''); setTranslation(''); setMeanings(''); setPurport('');
    setChapter(''); setVerse(''); setBook(''); setTitle('');
    setMsg('Added!');
    setAddOpen(false);
    setTimeout(() => setMsg(null), 1500);
  };

  const handleFetch = async () => {
    if (!chapter.trim() || !verse.trim()) {
      setMsg('Enter chapter and verse first.');
      return;
    }
    setBusy(true);
    setMsg('Fetching…');
    try {
      let v: Partial<Shloka> | null = null;
      if (scripture === 'bg') {
        v = await fetchGitaVerse(Number(chapter), Number(verse));
      } else if (scripture === 'sb' || scripture === 'cc') {
        if (!book.trim()) {
          setMsg(scripture === 'sb'
            ? 'Enter the Canto (e.g. 1–12) first.'
            : 'Enter the Līlā (adi, madhya, or antya) first.');
          setBusy(false);
          return;
        }
        v = await fetchVedabaseVerse(scripture, book.trim(), Number(chapter), Number(verse));
      }
      if (!v) throw new Error('No data returned');
      if (v.sanskrit) setSanskrit(v.sanskrit);
      if (v.transliteration) setTranslit(v.transliteration);
      if (v.translation) setTranslation(v.translation);
      setMsg('Fetched! Review then tap "Add to group".');
    } catch (e: any) {
      setMsg('Could not fetch: ' + (e?.message || 'unknown error'));
    } finally { setBusy(false); }
  };

  const sorted = useMemo(
    () => [...list].sort((a, b) => (a.chapter - b.chapter) || (a.verse - b.verse)),
    [list]
  );

  // Group verses by their optional title. Titled categories come first
  // (alphabetically); untitled verses fall under "Uncategorised" last.
  const categories = useMemo(() => {
    const map = new Map<string, Shloka[]>();
    for (const sh of sorted) {
      const key = (sh.title || '').trim() || '\u00ffUncategorised';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(sh);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, items]) => ({
        title: key === '\u00ffUncategorised' ? 'Uncategorised' : key,
        items,
      }));
  }, [sorted]);
  const hasTitles = useMemo(() => sorted.some((s) => (s.title || '').trim()), [sorted]);

  if (!group) return <p className="screen">Unknown group.</p>;

  // Hide the very existence of groups this device may not see. A logged-in
  // member only knows about their own group; everything else looks unknown.
  const session = getSession();
  if (session && !session.groups.includes(group.id)) {
    return <p className="screen">Unknown group.</p>;
  }

  const myGroup = getMyGroup();

  // Locked groups stay fully hidden until the password is verified on this
  // device. No verses, members, or add-form are rendered before then.
  if (!access) {
    const unlock = async () => {
      setGateErr('');
      if (!gatePw.trim()) { setGateErr('Enter the group password.'); return; }
      setGateBusy(true);
      const ok = await verifyGroupPassword(group.id, gatePw);
      setGateBusy(false);
      if (!ok) { setGateErr('Wrong password. Ask your teacher for the group password.'); return; }
      setGatePw('');
      setAccess(true);
    };
    return (
      <div className="screen">
        <Link to="/students" className="back">← Groups</Link>
        <div className="group-hero" style={{ ['--group-bg' as any]: COLORS[group.id] }}>
          <div className="gh-icon"><Ico size={44} /></div>
          <div>
            <h1>{group.name} 🔒</h1>
            <div className="members">{group.tagline}</div>
          </div>
        </div>
        <p className="screen-sub" style={{ marginTop: '1.2em' }}>
          This is a private group. Enter the password to view and join it.
        </p>
        <label className="field">
          <span>Group password</span>
          <input
            type="password"
            value={gatePw}
            autoFocus
            onChange={(e) => { setGatePw(e.target.value); setGateErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') unlock(); }}
            placeholder="Ask your teacher"
          />
        </label>
        {gateErr && <p className="hint" style={{ color: 'var(--danger, #c0392b)' }}>{gateErr}</p>}
        <button className="primary-btn" disabled={gateBusy} onClick={unlock} style={{ marginTop: '0.6em' }}>
          {gateBusy ? 'Checking…' : 'Unlock group →'}
        </button>
      </div>
    );
  }

  return (
    <div className="screen">
      <Link to="/students" className="back">← Groups</Link>

      <div className="group-hero" style={{ ['--group-bg' as any]: COLORS[group.id] }}>
        <div className="gh-icon"><Ico size={44} /></div>
        <div>
          <h1>{group.name}</h1>
          <div className="members">{group.tagline}</div>
          <div style={{ marginTop: '0.4em', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {myGroup === group.id ? (
              <>
                <span className="chip active">You are a member</span>
                <button
                  className="chip"
                  onClick={() => {
                    if (confirm(`Leave ${group.name}?`)) {
                      setMyGroup(null);
                      // Force re-render so chip state updates.
                      setList((l) => [...l]);
                    }
                  }}
                >
                  Leave group
                </button>
              </>
            ) : (
              <button
                className="chip"
                onClick={async () => {
                  if (groupRequiresPassword(group.id) && !hasGroupAccess(group.id)) {
                    const pw = window.prompt(`Enter the password for ${group.name}:`);
                    if (pw == null) return;
                    const ok = await verifyGroupPassword(group.id, pw);
                    if (!ok) { alert(`Wrong password for ${group.name}.`); return; }
                  }
                  setMyGroup(group.id);
                  setList((l) => [...l]);
                }}
              >
                Join this group
              </button>
            )}
            <span className="chip">{synced ? 'Live sync' : 'On this phone'}</span>
          </div>
        </div>
      </div>

      <div className="section-eyebrow">Group shlokas ({sorted.length})</div>
      {sorted.length === 0 ? (
        <p className="empty-state">No shlokas yet. Be the first to add one below.</p>
      ) : !hasTitles ? (
        <div className="group-shloka-list">
          {sorted.map((sh, idx) => (
            <GroupShlokaCard
              key={sh.id}
              index={idx + 1}
              shloka={sh}
              groupId={group.id}
              onChange={(updated) => {
                const next = list.map((s) => (s.id === updated.id ? updated : s));
                setList(next);
                saveLocalGroup(group.id, next);
              }}
            />
          ))}
        </div>
      ) : (
        categories.map((cat) => (
          <div key={cat.title} className="group-category">
            <div className="group-cat-title">{cat.title} <span className="group-cat-count">{cat.items.length}</span></div>
            <div className="group-shloka-list">
              {cat.items.map((sh, idx) => (
                <GroupShlokaCard
                  key={sh.id}
                  index={idx + 1}
                  shloka={sh}
                  groupId={group.id}
                  onChange={(updated) => {
                    const next = list.map((s) => (s.id === updated.id ? updated : s));
                    setList(next);
                    saveLocalGroup(group.id, next);
                  }}
                />
              ))}
            </div>
          </div>
        ))
      )}

      <div className="section-eyebrow" style={{ marginTop: '1.5em' }}>Add a shloka</div>
      {!addOpen ? (
        <button className="primary-btn" onClick={() => setAddOpen(true)} style={{ width: '100%' }}>
          <PlusIcon size={20} /> Add a new shloka to {group.name}
        </button>
      ) : (
        <div className="add-shloka-form">
          <div className="seg">
            {(['bg', 'sb', 'cc', 'others'] as ScriptureId[]).map((s) => (
              <button key={s} className={`seg-btn ${scripture === s ? 'active' : ''}`} onClick={() => setScripture(s)}>
                {s === 'bg' ? 'Gītā' : s === 'sb' ? 'Bhāgavatam' : s === 'cc' ? 'Caitanya C.' : 'Others'}
              </button>
            ))}
          </div>
          {isOthers && (
            <p className="hint">Add any verse from any source. Only the shloka text is required.</p>
          )}
          {scripture === 'sb' && (
            <label className="field">
              <span>Canto</span>
              <input value={book} onChange={(e) => setBook(e.target.value)} placeholder="e.g. 1" />
            </label>
          )}
          {scripture === 'cc' && (
            <label className="field">
              <span>Līlā</span>
              <input value={book} onChange={(e) => setBook(e.target.value)} placeholder="adi, madhya, or antya" />
            </label>
          )}
          {!isOthers && (
            <div className="field-row">
              <label className="field"><span>Chapter</span><input value={chapter} onChange={(e) => setChapter(e.target.value)} placeholder="e.g. 2" /></label>
              <label className="field"><span>Verse</span><input value={verse} onChange={(e) => setVerse(e.target.value)} placeholder="e.g. 47" /></label>
            </div>
          )}

          <label className="field">
            <span>Category / title <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Exam favourites, Week 1, Karma yoga" />
          </label>

          {!isOthers && (
            <button className="ghost-btn" disabled={busy} onClick={handleFetch}>🌐 Fetch from web</button>
          )}

          <label className="field"><span>Sanskrit</span><textarea rows={3} value={sanskrit} onChange={(e) => setSanskrit(e.target.value)} /></label>
          <label className="field"><span>Transliteration <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span><textarea rows={3} value={translit} onChange={(e) => setTranslit(e.target.value)} /></label>
          <label className="field"><span>Translation {isOthers && <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em>}</span><textarea rows={3} value={translation} onChange={(e) => setTranslation(e.target.value)} /></label>
          <label className="field"><span>Meanings / word-by-word <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span><textarea rows={3} value={meanings} onChange={(e) => setMeanings(e.target.value)} /></label>
          <label className="field"><span>Purport / commentary <em style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional)</em></span><textarea rows={4} value={purport} onChange={(e) => setPurport(e.target.value)} /></label>

          <div className="btn-row">
            <button className="primary-btn" disabled={busy} onClick={handleAdd}>
              <PlusIcon size={20} /> Add to {group.name}
            </button>
            <button
              className="ghost-btn"
              onClick={() => {
                setSanskrit(''); setTranslit(''); setTranslation(''); setMeanings(''); setPurport('');
                setChapter(''); setVerse(''); setBook(''); setScripture('bg'); setTitle('');
                setMsg(null);
                setAddOpen(false);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {msg && <p className="hint" style={{ textAlign: 'center', marginTop: '0.6em' }}>{msg}</p>}
    </div>
  );
}

function fmtDate(ms?: number): string {
  if (!ms) return '';
  const d = new Date(ms);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function startingWords(sanskrit: string, transliteration: string, n = 6): string {
  const src = (sanskrit || transliteration || '').replace(/\s+/g, ' ').trim();
  if (!src) return '';
  const words = src.split(' ').slice(0, n).join(' ');
  return words + (src.split(' ').length > n ? ' …' : '');
}

function shortDesc(text: string, max = 110): string {
  const t = (text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

interface CardProps {
  index: number;
  shloka: Shloka;
  groupId: GroupId;
  onChange: (s: Shloka) => void;
}

function GroupShlokaCard({ index, shloka, groupId, onChange }: CardProps) {
  const [open, setOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [busy, setBusy] = useState(false);
  const notes = shloka.studentNotes || [];
  const me = getNickname() || 'anon';

  const addNote = async () => {
    const text = noteText.trim();
    if (!text) return;
    setBusy(true);
    await addNoteToGroupShloka(groupId, shloka.id, text, me);
    setBusy(false);
    setNoteText('');
    // Reflect local change.
    onChange({
      ...shloka,
      studentNotes: [
        ...notes,
        { id: `n-${Date.now().toString(36)}`, by: me, at: Date.now(), text },
      ],
    });
  };

  const removeNote = async (noteId: string) => {
    await deleteNoteFromGroupShloka(groupId, shloka.id, noteId);
    onChange({ ...shloka, studentNotes: notes.filter((n) => n.id !== noteId) });
  };

  return (
    <article className="gs-card">
      <header className="gs-head">
        <span className="gs-num">#{index}</span>
        <div className="gs-head-text">
          <Link to={`/v/${shloka.id}`} className="gs-ref">{shloka.ref}</Link>
          <div className="gs-meta">
            {shloka.addedBy && <span>by <strong>{shloka.addedBy}</strong></span>}
            {shloka.addedAt && <span>· {fmtDate(shloka.addedAt)}</span>}
          </div>
        </div>
      </header>

      <div className="gs-start">{startingWords(shloka.sanskrit, shloka.transliteration)}</div>
      {shloka.translation && (
        <p className="gs-desc">{shortDesc(shloka.translation)}</p>
      )}

      <div className="gs-actions">
        <Link to={`/v/${shloka.id}`} className="chip">Open</Link>
        <button className="chip" onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide notes' : `Notes${notes.length ? ` · ${notes.length}` : ''}`}
        </button>
      </div>

      {open && (
        <div className="gs-notes">
          {notes.length === 0 ? (
            <p className="hint" style={{ margin: '0.4em 0' }}>No notes yet — add the first one!</p>
          ) : (
            <ul className="gs-note-list">
              {notes.map((n) => (
                <li key={n.id} className="gs-note">
                  <div className="gs-note-text">{n.text}</div>
                  <div className="gs-note-meta">
                    <span>— {n.by} · {fmtDate(n.at)}</span>
                    {n.by === me && (
                      <button className="gs-note-del" onClick={() => removeNote(n.id)} aria-label="Delete note">×</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="gs-note-add">
            <textarea
              rows={2}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add a note for your group…"
            />
            <button className="primary-btn" disabled={busy || !noteText.trim()} onClick={addNote}>
              <PlusIcon size={16} /> Add note
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
