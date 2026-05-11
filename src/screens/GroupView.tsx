import { Link, useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { GROUPS, getFirebase, getMyGroup, getNickname, loadLocalGroup, saveLocalGroup } from '../groups';
import type { GroupId, ScriptureId, Shloka } from '../types';
import { SCRIPTURES } from '../data';
import { fetchGitaVerse } from '../customStore';
import { formatTranslitFourLines } from '../format';

export default function GroupView() {
  const { groupId = '' } = useParams<{ groupId: GroupId }>();
  const nav = useNavigate();
  const group = GROUPS.find((g) => g.id === groupId);

  const [list, setList] = useState<Shloka[]>(() => groupId ? loadLocalGroup(groupId as GroupId) : []);
  const [syncing, setSyncing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  // form state
  const [scripture, setScripture] = useState<ScriptureId>('bg');
  const [chapter, setChapter] = useState('');
  const [verse, setVerse] = useState('');
  const [sanskrit, setSanskrit] = useState('');
  const [transliteration, setTransliteration] = useState('');
  const [translation, setTranslation] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!group) return;
    let unsub: (() => void) | null = null;
    (async () => {
      const fb = await getFirebase();
      if (!fb) return;
      setSyncing(true);
      unsub = fb.subscribe(group.id, (l) => setList(l));
    })();
    return () => { if (unsub) unsub(); };
  }, [group?.id]);

  if (!group) return <p className="screen">Unknown group.</p>;

  async function fetchVerse() {
    setMsg(null);
    const ch = parseInt(chapter, 10), vs = parseInt(verse, 10);
    if (!ch || !vs) { setMsg('Enter chapter and verse.'); return; }
    if (scripture !== 'bg') { setMsg('Auto-fetch supports Gītā only — fill manually for the others.'); return; }
    setBusy(true);
    const data = await fetchGitaVerse(ch, vs);
    setBusy(false);
    if (!data) { setMsg('Could not fetch.'); return; }
    setSanskrit(data.sanskrit ?? '');
    setTransliteration(formatTranslitFourLines(data.transliteration ?? ''));
    setTranslation(data.translation ?? '');
    setMsg('Fetched. Review and Save.');
  }

  async function save() {
    setMsg(null);
    const ch = parseInt(chapter, 10), vs = parseInt(verse, 10);
    if (!ch || !vs) { setMsg('Enter chapter and verse.'); return; }
    if (!sanskrit.trim()) { setMsg('Sanskrit text is required.'); return; }
    const refPrefix = scripture === 'bg' ? 'BG' : scripture === 'sb' ? 'SB' : 'CC';
    const id = `${scripture}.${ch}.${vs}.${group!.id}`;
    const sh: Shloka = {
      id, scripture, ref: `${refPrefix} ${ch}.${vs}`, chapter: ch, verse: vs,
      sanskrit: sanskrit.trim(),
      transliteration: formatTranslitFourLines(transliteration.trim()),
      translation: translation.trim(),
      groupId: group!.id,
      addedBy: getNickname() || 'Anonymous'
    };

    const fb = await getFirebase();
    if (fb) {
      await fb.add(group!.id, sh);
      // onSnapshot will refresh list
    } else {
      const updated = [...list.filter((x) => x.id !== id), sh];
      saveLocalGroup(group!.id, updated);
      setList(updated);
    }
    // reset
    setShowAdd(false);
    setChapter(''); setVerse(''); setSanskrit(''); setTransliteration(''); setTranslation('');
    nav(`/v/${id}`);
  }

  const myGroup = getMyGroup();
  const groupGrad =
    group.id === 'yudhisthira' ? 'linear-gradient(135deg,#b45309,#f59e0b)' :
    group.id === 'bhima'       ? 'linear-gradient(135deg,#7c2d12,#f97316)' :
    group.id === 'arjuna'      ? 'linear-gradient(135deg,#4c1d95,#a78bfa)' :
                                 'linear-gradient(135deg,#155e75,#22d3ee)';

  return (
    <div className="screen">
      <Link to="/groups" className="back">← Groups</Link>
      <div className="group-hero" style={{ ['--group-grad' as any]: groupGrad }}>
        <div style={{ fontSize: '2.4rem' }}>{group.emoji}</div>
        <h1>{group.name}</h1>
        <div className="members">
          {syncing ? 'Live · synced across phones' : 'Local only on this phone'}
          {myGroup === group.id ? ' · you are a member' : ''}
        </div>
      </div>

      <button className="primary-btn" onClick={() => setShowAdd((v) => !v)}>
        {showAdd ? 'Close' : '＋ Add a shloka to ' + group.name}
      </button>

      {showAdd && (
        <div style={{ marginTop: '0.4em' }}>
          <label className="field">
            <span>Scripture</span>
            <select value={scripture} onChange={(e) => setScripture(e.target.value as ScriptureId)}>
              {SCRIPTURES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <div className="field-row">
            <label className="field"><span>Chapter</span>
              <input type="number" inputMode="numeric" value={chapter} onChange={(e) => setChapter(e.target.value)} />
            </label>
            <label className="field"><span>Verse</span>
              <input type="number" inputMode="numeric" value={verse} onChange={(e) => setVerse(e.target.value)} />
            </label>
          </div>
          {scripture === 'bg' && (
            <button className="ghost-btn" onClick={fetchVerse} disabled={busy}>
              {busy ? 'Fetching…' : '🌐 Fetch Gītā verse from web'}
            </button>
          )}
          <label className="field"><span>Sanskrit</span>
            <textarea rows={4} value={sanskrit} onChange={(e) => setSanskrit(e.target.value)} placeholder="कर्मण्येवाधिकारस्ते..." />
          </label>
          <label className="field"><span>Transliteration (4 lines)</span>
            <textarea rows={4} value={transliteration} onChange={(e) => setTransliteration(e.target.value)} placeholder="karmaṇy evādhikāras te&#10;mā phaleṣu kadācana..." />
          </label>
          <label className="field"><span>Translation</span>
            <textarea rows={3} value={translation} onChange={(e) => setTranslation(e.target.value)} />
          </label>
          <button className="primary-btn" onClick={save}>Share with {group.name}</button>
          {msg && <p className="hint" style={{ marginTop: '0.6em' }}>{msg}</p>}
        </div>
      )}

      <div className="section-eyebrow">Group library</div>
      {list.length === 0 ? (
        <p className="empty-state">No shared shlokas yet. Be the first to add one!</p>
      ) : (
        <ul className="shloka-list">
          {list.map((sh) => (
            <li key={sh.id}>
              <Link to={`/v/${sh.id}`} className="shloka-row">
                <span className="ref">{sh.ref}</span>
                <span className="preview">{sh.transliteration.split('\n')[0]}</span>
                {sh.addedBy && <span className="added-by">· {sh.addedBy}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
