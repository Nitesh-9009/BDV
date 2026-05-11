import { loadCards, saveCards } from '../srs';
import type { CardState } from '../types';
import { useRef, useState } from 'react';

export default function ProgressIO() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  function exportProgress() {
    const data = loadCards();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `shloka-progress-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg('Exported.');
  }

  async function importProgress(file: File) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, CardState>;
      // basic shape check
      for (const k of Object.keys(parsed)) {
        const c = parsed[k];
        if (typeof c.ease !== 'number' || typeof c.due !== 'number') {
          throw new Error('Invalid file format.');
        }
      }
      const merged = { ...loadCards(), ...parsed };
      saveCards(merged);
      setMsg(`Imported ${Object.keys(parsed).length} cards.`);
    } catch (e) {
      setMsg('Import failed: ' + (e as Error).message);
    }
  }

  return (
    <div className="progress-io">
      <button onClick={exportProgress}>⤓ Export progress</button>
      <button onClick={() => fileRef.current?.click()}>⤒ Import progress</button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) importProgress(f);
          e.target.value = '';
        }}
      />
      {msg && <p className="hint">{msg}</p>}
    </div>
  );
}
