import ProgressIO from '../components/ProgressIO';

export default function About() {
  return (
    <div className="screen">
      <h1 className="screen-title">More</h1>

      <div className="section-eyebrow">How practice works</div>
      <p>
        There are two lists: <em>To learn</em> and <em>To revise</em>. Add any
        verse to <em>To learn</em> from its page. When you know it, tap
        <em> Move to To revise</em>. A verse counts as practised after a
        <em> Good </em>or<em> Easy </em>grade on <strong>3 different days</strong>.
        You can remove a verse from either list at any time.
      </p>

      <div className="section-eyebrow">Audio recitation</div>
      <p>
        Tap <em>▶ Play</em> on any verse. The app uses your phone's built-in
        Hindi voice (no internet needed). For higher-quality recitation, drop
        your own MP3 files into <code>public/audio/</code> named after the
        shloka id (e.g. <code>bg.2.13.mp3</code>) and they'll be used
        automatically.
      </p>

      <div className="section-eyebrow">Group sync setup (Firebase)</div>
      <p>
        To make a Group's shlokas sync across phones in real time, add a
        free Firebase project (one-time, ~5 minutes):
      </p>
      <ol style={{ paddingLeft: '1.2em', color: 'var(--ink-2)' }}>
        <li>Go to <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer">console.firebase.google.com</a> → Add project (any name).</li>
        <li>In the project, choose <em>Build → Firestore Database → Create database</em> in test mode.</li>
        <li>Project Settings (gear) → Your apps → Add app → <strong>Web</strong>. Copy the <code>firebaseConfig</code> JSON.</li>
        <li>In this project create a <code>.env</code> file containing one line:<br/>
          <code>VITE_FIREBASE_CONFIG=&#123;…paste config as JSON…&#125;</code></li>
        <li>Rebuild (<code>npm run build</code>) — Groups now sync live.</li>
      </ol>
      <p className="hint">Without Firebase, Groups still work but each phone keeps its own list.</p>

      <div className="section-eyebrow">Backup & restore</div>
      <p className="hint">Progress is stored locally on your device. Export to back up or move to another phone.</p>
      <ProgressIO />

      <div className="section-eyebrow">Adding more shlokas</div>
      <p>
        Use the <strong>+ Add</strong> button (in Library) or <strong>Add</strong> from a Group page.
        For Bhagavad Gītā, the app can fetch the verse from the public-domain
        <a href="https://vedicscriptures.github.io/" target="_blank" rel="noreferrer"> vedicscriptures.github.io </a>
        API; for Bhāgavatam and Caitanya Caritāmṛta, type the text manually.
        Please don't paste copyrighted translations from vedabase.io.
      </p>
    </div>
  );
}
