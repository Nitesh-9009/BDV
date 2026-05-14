import { useEffect, useRef, useState } from 'react';
import { PauseFill, PlayFill } from '../icons';

interface Props {
  shlokaId: string;
  sanskrit: string;
  transliteration: string;
}

/**
 * Premium audio player. Tries /audio/<id>.mp3 first, then falls back to
 * the device's Hindi text-to-speech voice. Floating pill design with
 * a pulsing animated play button while reciting.
 */
export default function AudioPlayer({ shlokaId, sanskrit, transliteration }: Props) {
  const mp3Url = `${import.meta.env.BASE_URL}audio/${shlokaId}.mp3`;
  const [mp3Ok, setMp3Ok] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.85);
  const [supported, setSupported] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(mp3Url, { method: 'HEAD' })
      .then((r) => { if (!cancelled) setMp3Ok(r.ok); })
      .catch(() => { if (!cancelled) setMp3Ok(false); });
    return () => { cancelled = true; };
  }, [mp3Url]);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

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
      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.onvoiceschanged = null;
          speak();
        };
        window.speechSynthesis.getVoices();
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
      stop();
      setTimeout(speak, 80);
    }
  }

  if (mp3Ok === null) return null;
  if (!mp3Ok && !supported) return null;

  return (
    <div className="audio-player">
      <button
        type="button"
        onClick={toggle}
        className={'ap-play' + (playing ? ' playing' : '')}
        aria-label={playing ? 'Pause recitation' : 'Play recitation'}
      >
        {playing ? <PauseFill size={18} /> : <PlayFill size={18} />}
      </button>
      <div className="ap-text">
        <div className="ap-label">{playing ? 'Reciting...' : 'Listen to recitation'}</div>
        <div className="ap-sub">{mp3Ok ? 'High-quality audio' : 'Device voice'}</div>
      </div>
      <div className="audio-rates">
        {[0.7, 0.85, 1.0].map((r) => (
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
    </div>
  );
}
