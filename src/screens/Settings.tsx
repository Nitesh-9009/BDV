import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNickname, setNickname } from '../groups';
import { requestReminderPermission } from '../notify';
import ProgressIO from '../components/ProgressIO';
import { BellLine, ChevronRight, DownloadLine, GlobeLine, InfoLine, MoonLine, UserLine } from '../icons';

const THEME_KEY = 'shloka:theme';   // 'auto' | 'light' | 'dark'
const NOTIF_KEY = 'shloka:notif';

export default function Settings() {
  const [nick, setNick] = useState(getNickname());
  const [theme, setTheme] = useState<'auto' | 'light' | 'dark'>(
    (localStorage.getItem(THEME_KEY) as any) || 'auto'
  );
  const [notif, setNotif] = useState(localStorage.getItem(NOTIF_KEY) === '1');
  const [notifMsg, setNotifMsg] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    if (theme === 'dark') root.classList.add('dark');
    if (theme === 'light') root.classList.add('light');
  }, [theme]);

  async function toggleNotif() {
    if (notif) {
      setNotif(false);
      localStorage.setItem(NOTIF_KEY, '0');
      setNotifMsg(null);
      return;
    }
    const perm = await requestReminderPermission();
    if (perm === 'granted') {
      setNotif(true);
      localStorage.setItem(NOTIF_KEY, '1');
      setNotifMsg('Reminders on. We’ll nudge you when verses are due.');
    } else if (perm === 'unsupported') {
      setNotifMsg('This device doesn’t support notifications.');
    } else {
      setNotifMsg('Notifications are blocked. Enable them in your browser settings to turn this on.');
    }
  }

  return (
    <div className="screen">
      <Link to="/profile" className="back">← Profile</Link>
      <h1 className="screen-title">Settings</h1>
      <p className="screen-sub">Tune your practice space.</p>

      <div className="section-eyebrow">Account</div>
      <div className="settings-list">
        <div className="settings-row" style={{ cursor: 'default' }}>
          <div className="sr-ico"><UserLine size={20} /></div>
          <div className="sr-text" style={{ display: 'flex', flexDirection: 'column', gap: '0.4em' }}>
            <div className="sr-title">Your name</div>
            <input
              value={nick}
              onChange={(e) => { setNick(e.target.value); setNickname(e.target.value); }}
              placeholder="e.g. Madhav"
              style={{ padding: '0.6em 0.9em', fontSize: '0.95rem' }}
            />
          </div>
        </div>
      </div>

      <div className="section-eyebrow">Appearance</div>
      <div className="settings-list">
        <div className="settings-row" style={{ cursor: 'default' }}>
          <div className="sr-ico alt"><MoonLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">Theme</div>
            <div className="sr-sub">Auto follows your phone</div>
          </div>
        </div>
        <div className="seg" style={{ ['--seg-cols' as any]: 3, margin: '0 1rem 1rem' }}>
          {(['auto','light','dark'] as const).map((t) => (
            <button key={t} className={'seg-btn' + (theme === t ? ' active' : '')} onClick={() => setTheme(t)}>
              {t === 'auto' ? 'Auto' : t === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>

      <div className="section-eyebrow">Practice</div>
      <div className="settings-list">
        <button
          className="settings-row"
          onClick={toggleNotif}
        >
          <div className="sr-ico"><BellLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">Daily reminder</div>
            <div className="sr-sub">A nudge when verses are due</div>
          </div>
          <span className={'switch' + (notif ? ' on' : '')} />
        </button>
        <Link to="/add" className="settings-row">
          <div className="sr-ico alt"><GlobeLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">Add a shloka</div>
            <div className="sr-sub">Fetch from web or type</div>
          </div>
          <ChevronRight size={18} />
        </Link>
      </div>
      {notifMsg && <p className="hint" style={{ margin: '-0.4em 0.2em 0' }}>{notifMsg}</p>}

      <div className="section-eyebrow">Data</div>
      <div style={{
        background: 'var(--surface-solid)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--r-lg)',
        padding: '1rem 1.1rem',
        boxShadow: 'var(--shadow-1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem', marginBottom: '0.7em' }}>
          <div className="sr-ico"><DownloadLine size={20} /></div>
          <div>
            <div className="sr-title" style={{ fontWeight: 600 }}>Backup & restore</div>
            <div className="sr-sub" style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>Saved locally on your device</div>
          </div>
        </div>
        <ProgressIO />
      </div>

      <div className="section-eyebrow">App</div>
      <div className="settings-list">
        <Link to="/about" className="settings-row">
          <div className="sr-ico"><InfoLine size={20} /></div>
          <div className="sr-text">
            <div className="sr-title">About</div>
            <div className="sr-sub">How memorisation works</div>
          </div>
          <ChevronRight size={18} />
        </Link>
      </div>

      <p className="hint" style={{ textAlign: 'center', marginTop: '1.5em' }}>
        Made with devotion · v1.0
      </p>
    </div>
  );
}
