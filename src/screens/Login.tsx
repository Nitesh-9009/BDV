import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../auth';
import { getNickname } from '../groups';

export default function Login() {
  const nav = useNavigate();
  const [name, setName] = useState(getNickname());
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit() {
    setErr('');
    if (!name.trim()) { setErr('Please enter your name.'); return; }
    if (!code.trim()) { setErr('Please enter your access code.'); return; }
    setBusy(true);
    const session = await login(name, code);
    setBusy(false);
    if (!session) {
      setErr('That access code is not valid. Please check and try again.');
      return;
    }
    nav('/', { replace: true });
  }

  return (
    <div className="onboarding login-screen">
      <div className="onb-art">ॐ</div>
      <h1 className="onb-title">
        Welcome to <span className="accent">Shloka app</span>
      </h1>
      <p className="onb-desc">
        Enter your name and access code to begin. Your code unlocks your personal
        space and shared verses.
      </p>

      <div className="login-form">
        <label className="field">
          <span>Your name</span>
          <input
            value={name}
            autoFocus
            onChange={(e) => { setName(e.target.value); setErr(''); }}
            placeholder="e.g. Madhav"
          />
        </label>
        <label className="field">
          <span>Access code</span>
          <input
            type="password"
            value={code}
            onChange={(e) => { setCode(e.target.value); setErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
            placeholder="Enter your code"
          />
        </label>
        {err && <p className="hint" style={{ color: 'var(--danger, #c0392b)' }}>{err}</p>}
      </div>

      <div className="onb-actions">
        <button className="primary-btn" disabled={busy} onClick={submit}>
          {busy ? 'Checking…' : 'Enter →'}
        </button>
      </div>
    </div>
  );
}
