import { Link, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import {
  GROUPS, getFirebase, getMyGroup, getNickname, loadLocalGroup, saveLocalGroup, setMyGroup
} from '../groups';
import type { GroupId, ScriptureId, Shloka } from '../types';
import { fetchGitaVerse } from '../customStore';
import { formatTranslitFourLines } from '../format';
import { BowIcon, CrownIcon, HorseIcon, MaceIcon, PlusIcon } from '../icons';

const ICONS: Record<string, any> = {
  yudhisthira: CrownIcon, bhima: MaceIcon, arjuna: BowIcon, nakula: HorseIcon
};
const COLORS: Record<string, string> = {
  yudhisthira: 'var(--yellow)', bhima: 'var(--peach)',
  arjuna: 'var(--lilac)',       nakula: 'var(--teal)'
};

export default function GroupView() {
  const { groupId = '' } = useParams();
  const group = GROUPS.find((g) => g.id === groupId);

  const [list, setList] = useState<Shloka[]>(() => loadLocalGroup(groupId as GroupId));
  const [synced, setSynced] = useState(false);

  // Form state
  const [scripture, setScripture] = useState<ScriptureId>('bg');
  const [chapter, setChapter] = useState('');
  const [verse, setVerse] = useState('');
  const [sanskrit, setSanskrit] = useState('');
  const [translit, setTranslit] = useState('');
  const [translation, setTranslation] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let unsub: (() => void) | null = null;
    (async () => {
      const fb = await getFirebase();
      if (!fb || !group) return;
      setSynced(true);
      unsub = fb.subscribe(group.id, (l) => setList(l));
    })();
    return () => { if (unsub) unsub(); };
  }, [group]);

  const Ico = group ? ICONS[group.id] : null;

  const handleAdd = async () => {
    if (!group) return;
    if (!chapter.trim() || !verse.trim() || !sanskrit.trim() || !translation.trim()) {
      setMsg('Please fill chapter, verse, sanskrit and translation.');
      return;
    }
    const id = `${scripture}-${chapter}-${verse}-${Date.now().toString(36)}`;
    const sh: Shloka = {
      id,
      scripture,
      ref: `${scripture.toUpperCase()} ${chapter}.${verse}`,
      chapter: Number(chapter) || 0,
      verse: Number(verse) || 0,
      sanskrit,
      transliteration: formatTranslitFourLines(translit || translation),
      translation,
      groupId: group.id,
      addedBy: getNickname() || 'anon'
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
    setSanskrit(''); setTranslit(''); setTranslation('');
    setChapter(''); setVerse('');
    setMsg('Added!');
    setTimeout(() => setMsg(null), 1500);
  };

  const handleFetch = async () => {
    if (scripture !== 'bg') { setMsg('Web fetch is only for Bhagavad Gītā right now.'); return; }
    if (!chapter.trim() || !verse.trim()) { setMsg('Enter chapter and verse first.'); return; }
    setBusy(true); setMsg('Fetching...');
    try {
      const v = await fetchGitaVerse(Number(chapter), Number(verse));
      if (!v) throw new Error('No data returned');
      setSanskrit(v.sanskrit ?? '');
      setTranslit(v.transliteration ?? '');
      setTranslation(v.translation ?? '');
      setMsg('Fetched! Review then tap "Add to group".');
    } catch (e: any) {
      setMsg('Could not fetch: ' + (e?.message || 'unknown error'));
    } finally { setBusy(false); }
  };

  const sorted = useMemo(
    () => [...list].sort((a, b) => (a.chapter - b.chapter) || (a.verse - b.verse)),
    [list]
  );

  if (!group) return <p className="screen">Unknown group.</p>;
  const myGroup = getMyGroup();

  return (
    <div className="screen">
      <Link to="/groups" className="back">← Groups</Link>

      <div className="group-hero" style={{ ['--group-bg' as any]: COLORS[group.id] }}>
        <div className="gh-icon"><Ico size={44} /></div>
        <div>
          <h1>{group.name}</h1>
          <div className="members">{group.tagline}</div>
          <div style={{ marginTop: '0.4em' }}>
            {myGroup === group.id
              ? <span className="chip active">You are a member</span>
              : <button className="chip" onClick={() => setMyGroup(group.id)}>Join this group</button>}
            <span className="chip">{synced ? 'Live sync' : 'On this phone'}</span>
          </div>
        </div>
      </div>

      <div className="section-eyebrow">Add a shloka</div>
      <div className="seg">
        {(['bg', 'sb', 'cc'] as ScriptureId[]).map((s) => (
          <button key={s} className={`seg-btn ${scripture === s ? 'active' : ''}`} onClick={() => setScripture(s)}>
            {s === 'bg' ? 'Gītā' : s === 'sb' ? 'Bhāgavatam' : 'Caitanya C.'}
          </button>
        ))}
      </div>
      <div className="field-row">
        <label className="field"><span>Chapter</span><input value={chapter} onChange={(e) => setChapter(e.target.value)} placeholder="e.g. 2" /></label>
        <label className="field"><span>Verse</span><input value={verse} onChange={(e) => setVerse(e.target.value)} placeholder="e.g. 47" /></label>
      </div>

      {scripture === 'bg' && (
        <button className="ghost-btn" disabled={busy} onClick={handleFetch}>🌐 Fetch from web</button>
      )}

      <label className="field"><span>Sanskrit</span><textarea rows={3} value={sanskrit} onChange={(e) => setSanskrit(e.target.value)} /></label>
      <label className="field"><span>Transliteration</span><textarea rows={3} value={translit} onChange={(e) => setTranslit(e.target.value)} /></label>
      <label className="field"><span>Translation</span><textarea rows={3} value={translation} onChange={(e) => setTranslation(e.target.value)} /></label>

      <button className="primary-btn" disabled={busy} onClick={handleAdd}>
        <PlusIcon size={20} /> Add to {group.name}
      </button>
      {msg && <p className="hint" style={{ textAlign: 'center', marginTop: '0.6em' }}>{msg}</p>}

      <div className="section-eyebrow">Group shlokas ({sorted.length})</div>
      {sorted.length === 0 ? (
        <p className="empty-state">No shlokas yet. Be the first to add one.</p>
      ) : (
        <ul className="shloka-list">
          {sorted.map((sh) => (
            <li key={sh.id}>
              <Link to={`/v/${sh.id}`} className="shloka-row">
                <span className="ref">{sh.ref}</span>
                <span className="preview">{sh.transliteration.split('\n')[0]}</span>
                {sh.addedBy && <span className="added-by">— {sh.addedBy}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
