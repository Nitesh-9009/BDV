import ProgressIO from '../components/ProgressIO';

export default function About() {
  return (
    <div className="screen">
      <h1 className="screen-title">About</h1>
      <p>
        <strong>Shloka</strong> is an offline-friendly app to help you memorise
        and revise shlokas from the <em>Bhagavad Gītā</em>,{' '}
        <em>Śrīmad Bhāgavatam</em>, and <em>Caitanya Caritāmṛta</em>.
      </p>
      <h2>How it works</h2>
      <ul>
        <li>Pick a verse from the library and tap <em>Memorise</em>.</li>
        <li>Read it, then practise recall line-by-line.</li>
        <li>Grade yourself: <em>Again / Hard / Good / Easy</em>.</li>
        <li>The app uses spaced repetition (SM-2 lite) to schedule revisions.</li>
        <li>Open the <em>Revise</em> tab daily to review what's due.</li>
      </ul>

      <h2>Adding more shlokas</h2>
      <p>
        The seed dataset is small. To add more, edit{' '}
        <code>src/data.ts</code> and add entries to the <code>SHLOKAS</code>{' '}
        array. You can reference verses on{' '}
        <a href="https://vedabase.io/en/library/" target="_blank" rel="noreferrer">
          vedabase.io
        </a>
        , but please type your own translation or use a public-domain source —
        do not paste BBT-copyrighted text into the app.
      </p>

      <h2>Install on your phone</h2>
      <p>
        On Android (Chrome) or iOS (Safari), use the browser menu →{' '}
        <em>Add to Home screen</em>. The app will then run full-screen and work
        offline.
      </p>

      <h2>Backup & restore</h2>
      <p className="hint">All progress is stored locally on your device. Export it to back up or move to another phone.</p>
      <ProgressIO />
    </div>
  );
}
