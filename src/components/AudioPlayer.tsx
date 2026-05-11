import { useEffect, useRef, useState } from 'react';

interface Props {
  shlokaId: string;
  /** Sanskrit / Devanagari text (preferred for recitation) */
  sanskrit: string;
  /** Fallback transliteration for languages without IN voices */
  transliteration: string;
}

/**
 * Audio playback with two paths:
 *  1. If /audio/<id>.mp3 exists, play that (high quality recitation).
 *  2. Otherwise use the device's built-in Web Speech synthesis with a
 *     Hindi voice (works on every modern phone, no files needed).
 */
export default function AudioPlayer({ shlokaId, sanskrit, transliteration }: Props) {
  const mp3Url = `${import.meta.env.BASE_URL}audio/${shlokaId}.mp3`;
  const [mp3Ok, setMp3Ok] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.85);
  const [supported, setSupported] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Detect MP3 availability
  useEffect(() => {
    let cancelled = false;
    fetch(mp3Url, { method: 'HEAD' })
      .then((r) => { if (!cancelled) setMp3Ok(r.ok); })
      .catch(() => { if (!cancelled) setMp3Ok(false); });
    return () => { cancelled = true; };
  }, [mp3Url]);

  // Detect Web Speech support
  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  // Stop speech if we navigate away
  useEffect(() => {
    return () => {
      try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
      audioRef.current?.pause();
    };
  }, [shlokaId]);

  function pickHindiVoice(): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang === 'hi-IN') ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.lang === 'sa-IN') ||
      voices.find((v) => /india/i.test(v.name)) ||
      null
    );
  }

  function speak() {
    try { window.speechSynthesis.cancel(); } catch { /* noop */ }
    const voice = pickHindiVoice();
    const text = voice && /^(hi|sa)/i.test(voice.lang || '') ? sanskrit : transliteration;
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'hi-IN';
    u.rate = rate;
    u.pitch = 1;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    utterRef.current = u;
    window.speechSynthesis.speak(u);
    setPlaying(true);
  }

  function stop() {
    try { window.speechSynthesis.cancel(); } catch { /* noop */ }
    audioRef.current?.pause();
    setPlaying(false);
  }

  function toggle() {
    if (playing) { stop(); return; }
    if (mp3Ok && audioRef.current) {
      audioRef.current.playbackRate = rate;
      audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else if (supported) {
      // Some Android browsers populate voices async — kick once first.
      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.onvoiceschanged = null;
          speak();
        };
        // Trigger a load
        window.speechSynthesis.getVoices();
        // Fallback timeout
        setTimeout(() => { if (!playing) speak(); }, 350);
      } else {
        speak();
      }
    }
  }

  function changeRate(r: number) {
    setRate(r);
    if (audioRef.current) audioRef.current.playbackRate = r;
    if (utterRef.current && playing) {
      // restart with new rate
      stop();
      setTimeout(speak, 80);
    }
  }

  if (mp3Ok === null) return null;
  if (!mp3Ok && !supported) return null;

  return (
    <div className="audio-player">
      <button onClick={toggle} className="audio-btn">
        {playing ? '⏸  Pause' : '▶  Play recitation'}
      </button>
      <div className="audio-rates">
        {[0.6, 0.85, 1.0, 1.2].map((r) => (
          <button
            key={r}
            className={'rate' + (rate === r ? ' active' : '')}
            onClick={() => changeRate(r)}
          >
            {r}×
          </button>
        ))}
      </div>
      {mp3Ok && (
        <audio ref={audioRef} src={mp3Url} preload="none" onEnded={() => setPlaying(false)} />
      )}
      {!mp3Ok && (
        <div className="audio-note">device voice</div>
      )}
    </div>
  );
}
