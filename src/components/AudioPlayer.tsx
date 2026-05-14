import { useEffect, useRef, useState } from 'react';
import { PauseFill, PlayFill } from '../icons';

// Capacitor native TTS (used on Android/iOS where Web Speech is unreliable).
let nativeTts: typeof import('@capacitor-community/text-to-speech').TextToSpeech | null = null;
let nativeProbe: Promise<void> | null = null;
function loadNativeTts() {
  if (nativeProbe) return nativeProbe;
  nativeProbe = (async () => {
    try {
      const mod = await import('@capacitor-community/text-to-speech');
      nativeTts = mod.TextToSpeech;
    } catch {
      nativeTts = null;
    }
  })();
  return nativeProbe;
}
function isNative(): boolean {
  // @ts-ignore
  return typeof window !== 'undefined' && !!(window as any).Capacitor?.isNativePlatform?.();
}

interface Props {
  shlokaId: string;
  sanskrit: string;
  transliteration: string;
}

/**
 * Premium audio player.
 *
 * Tries the device's Web Speech API (Hindi voice). If an
 * /audio/<id>.mp3 file is present and serves as audio, it's used
 * instead. Falls back gracefully on errors.
 */
export default function AudioPlayer({ shlokaId, sanskrit, transliteration }: Props) {
  const mp3Url = `${import.meta.env.BASE_URL}audio/${shlokaId}.mp3`;
  const [hasMp3, setHasMp3] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.85);
  const [supported, setSupported] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Detect TTS support and warm up voices (Chrome loads them lazily).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isNative()) {
      loadNativeTts().then(() => setSupported(!!nativeTts));
      return;
    }
    const ok = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    setSupported(ok);
    if (ok) {
      try { window.speechSynthesis.getVoices(); } catch { /* noop */ }
      const onVoices = () => { try { window.speechSynthesis.getVoices(); } catch { /* noop */ } };
      window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
      return () => window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
    }
  }, []);

  // Probe MP3 with a real audio element (avoids PWA HTML fallback false positives).
  useEffect(() => {
    let cancelled = false;
    setHasMp3(false);
    const probe = new Audio();
    probe.preload = 'metadata';
    const onOk = () => { if (!cancelled) setHasMp3(true); cleanup(); };
    const onErr = () => { if (!cancelled) setHasMp3(false); cleanup(); };
    function cleanup() {
      probe.removeEventListener('loadedmetadata', onOk);
      probe.removeEventListener('canplay', onOk);
      probe.removeEventListener('error', onErr);
    }
    probe.addEventListener('loadedmetadata', onOk);
    probe.addEventListener('canplay', onOk);
    probe.addEventListener('error', onErr);
    probe.src = mp3Url;
    return () => { cancelled = true; cleanup(); };
  }, [mp3Url]);

  // Stop any audio when the shloka changes or component unmounts.
  useEffect(() => {
    return () => {
      try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
      try { nativeTts?.stop(); } catch { /* noop */ }
      audioRef.current?.pause();
    };
  }, [shlokaId]);

  function pickVoice(): SpeechSynthesisVoice | null {
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      return (
        voices.find((v) => v.lang === 'hi-IN') ||
        voices.find((v) => v.lang?.toLowerCase().startsWith('hi')) ||
        voices.find((v) => v.lang === 'sa-IN') ||
        voices.find((v) => /india|hindi|sanskrit/i.test(v.name)) ||
        voices.find((v) => v.default) ||
        voices[0] ||
        null
      );
    } catch {
      return null;
    }
  }

  function speak() {
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
    } catch { /* noop */ }

    const voice = pickVoice();
    const isIndic = voice && /^(hi|sa|bn|mr|ne)/i.test(voice.lang || '');
    const text = isIndic ? sanskrit : transliteration;

    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'hi-IN';
    u.rate = rate;
    u.pitch = 1;
    u.volume = 1;
    u.onstart = () => setPlaying(true);
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    utterRef.current = u;

    try {
      window.speechSynthesis.speak(u);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }

  async function speakNative() {
    if (!nativeTts) return;
    try { await nativeTts.stop(); } catch { /* noop */ }
    setPlaying(true);
    try {
      await nativeTts.speak({
        text: sanskrit,
        lang: 'hi-IN',
        rate,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
    } catch {
      // Retry with transliteration in case Hindi is not installed.
      try {
        await nativeTts.speak({
          text: transliteration,
          lang: 'en-IN',
          rate,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient',
        });
      } catch { /* noop */ }
    } finally {
      setPlaying(false);
    }
  }

  function stop() {
    try { window.speechSynthesis.cancel(); } catch { /* noop */ }
    try { nativeTts?.stop(); } catch { /* noop */ }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlaying(false);
  }

  function toggle() {
    if (playing) { stop(); return; }
    if (hasMp3 && audioRef.current) {
      const a = audioRef.current;
      a.playbackRate = rate;
      a.play()
        .then(() => setPlaying(true))
        .catch(() => {
          if (isNative() && nativeTts) speakNative();
          else if (supported) speakWithVoiceReady();
          else setPlaying(false);
        });
    } else if (isNative() && nativeTts) {
      speakNative();
    } else if (supported) {
      speakWithVoiceReady();
    } else {
      alert('Audio recitation is not supported on this device. Please install a Hindi text-to-speech voice in your system settings.');
    }
  }

  function speakWithVoiceReady() {
    const voices = (() => { try { return window.speechSynthesis.getVoices(); } catch { return []; } })();
    if (!voices || voices.length === 0) {
      const handler = () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
        speak();
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', handler);
      setTimeout(() => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
        if (!playing) speak();
      }, 600);
      try { window.speechSynthesis.getVoices(); } catch { /* noop */ }
    } else {
      speak();
    }
  }

  function changeRate(r: number) {
    setRate(r);
    if (audioRef.current) audioRef.current.playbackRate = r;
    if (playing && utterRef.current) {
      stop();
      setTimeout(speak, 80);
    }
  }

  if (!hasMp3 && !supported) {
    return (
      <div className="audio-player" style={{ opacity: 0.6 }}>
        <button type="button" className="ap-play" disabled aria-label="Audio not supported">
          <PlayFill size={18} />
        </button>
        <div className="ap-text">
          <div className="ap-label">Audio unavailable</div>
          <div className="ap-sub">Install a Hindi voice</div>
        </div>
      </div>
    );
  }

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
        <div className="ap-sub">{hasMp3 ? 'High-quality audio' : 'Device voice'}</div>
      </div>
      <div className="audio-rates">
        {[0.7, 0.85, 1.0].map((r) => (
          <button
            key={r}
            className={'rate' + (rate === r ? ' active' : '')}
            onClick={() => changeRate(r)}
            type="button"
          >
            {r}×
          </button>
        ))}
      </div>
      {hasMp3 && (
        <audio
          ref={audioRef}
          src={mp3Url}
          preload="none"
          onEnded={() => setPlaying(false)}
          onError={() => setPlaying(false)}
        />
      )}
    </div>
  );
}
