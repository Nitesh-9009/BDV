import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  {
    art: 'ॐ',
    title: 'Begin your inner journey',
    accent: 'inner journey',
    desc: 'Memorise timeless shlokas from the Bhagavad Gītā, Bhāgavatam and Caitanya Caritāmṛta — beautifully.'
  },
  {
    art: '🪔',
    title: 'Learn a verse a day',
    accent: 'a verse a day',
    desc: 'Bite-sized practice. Smart 3-day repetition moves verses into your memorised collection effortlessly.'
  },
  {
    art: '✨',
    title: 'Calm, focused & yours',
    accent: 'yours',
    desc: 'Soft sounds, gentle reminders and a distraction-free space designed for daily devotion.'
  }
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const nav = useNavigate();
  const s = STEPS[step];

  const finish = () => {
    localStorage.setItem('shloka:onboarded', '1');
    nav('/login', { replace: true });
  };
  const next = () => {
    if (step < STEPS.length - 1) setStep(step + 1);
    else finish();
  };

  return (
    <div className="onboarding">
      <button className="onb-skip" onClick={finish} style={{ alignSelf: 'flex-end' }}>Skip</button>
      <div className="onb-art">{s.art}</div>
      <h1 className="onb-title">
        {s.title.split(s.accent)[0]}<span className="accent">{s.accent}</span>{s.title.split(s.accent)[1]}
      </h1>
      <p className="onb-desc">{s.desc}</p>
      <div className="onb-dots">
        {STEPS.map((_, i) => <span key={i} className={'dot' + (i === step ? ' active' : '')} />)}
      </div>
      <div className="onb-actions">
        <button className="primary-btn" onClick={next}>
          {step === STEPS.length - 1 ? 'Begin practice' : 'Continue'} →
        </button>
      </div>
    </div>
  );
}
