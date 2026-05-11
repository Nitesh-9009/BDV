import { useEffect, useRef, useState } from 'react';

interface Props {
  /** Shloka id, e.g. "bg.2.13" — looks for /audio/bg.2.13.mp3 */
  shlokaId: string;
}

/**
 * Plays /audio/<id>.mp3 if it exists. Silently hides itself otherwise.
 * Drop mp3 files into public/audio/ to enable.
 */
export default function AudioPlayer({ shlokaId }: Props) {
  const url = `${import.meta.env.BASE_URL}audio/${shlokaId}.mp3`;
  const [available, setAvailable] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const ref = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(url, { method: 'HEAD' })
      .then((r) => { if (!cancelled) setAvailable(r.ok); })
      .catch(() => { if (!cancelled) setAvailable(false); });
    return () => { cancelled = true; };
  }, [url]);

  if (available !== true) return null;

  function toggle() {
    const a = ref.current;
    if (!a) return;
    if (a.paused) { a.playbackRate = rate; a.play(); setPlaying(true); }
    else { a.pause(); setPlaying(false); }
  }

  function changeRate(r: number) {
    setRate(r);
    if (ref.current) ref.current.playbackRate = r;
  }

  return (
    <div className="audio-player">
      <button onClick={toggle} className="audio-btn">
        {playing ? '⏸ Pause' : '▶ Play recitation'}
      </button>
      <div className="audio-rates">
        {[0.5, 0.75, 1, 1.25].map((r) => (
          <button
            key={r}
            className={'rate' + (rate === r ? ' active' : '')}
            onClick={() => changeRate(r)}
          >
            {r}×
          </button>
        ))}
      </div>
      <audio
        ref={ref}
        src={url}
        preload="none"
        onEnded={() => setPlaying(false)}
      />
    </div>
  );
}
