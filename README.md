# Shloka — Memorise & Revise

A mobile-first app to memorise and revise shlokas from the
**Bhagavad Gītā**, **Śrīmad Bhāgavatam**, and **Caitanya Caritāmṛta**.

Ships in **three forms** from the same codebase:

1. **Progressive Web App** — works on any phone (iOS, Android, etc.) via the browser, installable to the home screen, fully offline.
2. **Android APK** — wrapped with [Capacitor](https://capacitorjs.com/), produced automatically by GitHub Actions; sideload on any Android phone.
3. **iOS app project** — Capacitor iOS project ready to open in Xcode on a Mac (Apple does not allow APK / sideloading on iPhone).

Features:

- Library of three scriptures with chapter/verse browsing
- Devanagari + IAST transliteration + English translation
- Optional per-verse audio recitation (drop MP3s in `public/audio/`)
- Guided **memorise** flow (read → blurred line-by-line recall → grade)
- Daily **revise** queue with **SM-2 lite** spaced repetition
- Backup / restore your progress as a JSON file
- All data stored locally on the device

---

## 1) Run the web app locally

```powershell
npm install
npm run dev
```

Open the printed `http://<your-LAN-ip>:5173` URL on your phone (same Wi-Fi).
Then in the browser menu pick **Add to Home screen** to install it as an app.

Build for production:

```powershell
npm run build
npm run preview
```

The `dist/` folder is a static site — deploy to GitHub Pages, Netlify,
Vercel, or Cloudflare Pages.

---

## 2) Build the Android APK

### Easiest: let GitHub Actions build it for you

A workflow is included at [.github/workflows/android.yml](.github/workflows/android.yml).

1. Push this repo to GitHub.
2. Open the **Actions** tab → **Build Android APK** → run it (or just push to `main`).
3. When it finishes, download the **`shloka-debug-apk`** artifact — that's your `app-debug.apk`.
4. Copy the APK to your Android phone and tap it to install. You'll need to allow *Install unknown apps* for your file manager once.

> The APK is a *debug-signed* build, perfect for personal use and sideloading. For Play Store distribution you'd switch to a release build with your own signing key.

### Or build locally (needs Android Studio / SDK installed)

```powershell
npm run android:apk
```

The APK will be at:

```
android\app\build\outputs\apk\debug\app-debug.apk
```

To open the project in Android Studio instead:

```powershell
npm run android:open
```

---

## 3) iPhone / iPad

Apple does **not** allow `.apk` files or sideloading. Two options:

### Option A — Install as a PWA (recommended, free, no Mac needed)

1. Open the deployed site in **Safari** on iPhone/iPad.
2. Tap the **Share** button → **Add to Home Screen**.
3. The app icon appears on the home screen and runs full-screen, offline. This is a fully functional install for this app's purposes.

### Option B — Build a real iOS app (needs a Mac)

You need: macOS, Xcode, an Apple ID (free for sideloading to your own
device for 7 days, $99/year for App Store).

On the Mac:

```bash
npm install
npx cap add ios
npm run ios:open
```

Xcode opens — set your team / bundle id and press Run.

---

## Adding more shlokas

Edit [src/data.ts](src/data.ts) and add entries to the `SHLOKAS` array. Each
entry needs `id`, `scripture`, `ref`, `chapter`, `verse`, `sanskrit`,
`transliteration`, and `translation`.

> **Copyright:** [vedabase.io](https://vedabase.io/) is great for looking up
> references, but its translations and purports are copyrighted by the BBT.
> **Do not paste BBT text into this app.** The Sanskrit verses themselves are
> ancient and public-domain. For translations, write your own or use a
> public-domain edition.

## Adding audio recitations

Drop MP3 files in [public/audio/](public/audio/) named after the shloka id,
e.g. `bg.2.13.mp3`. The player auto-appears only on verses that have audio.
See [public/audio/README.md](public/audio/README.md).

## Regenerating the icons

```powershell
npm run icons
```

Edit [scripts/gen-icons.mjs](scripts/gen-icons.mjs) to customise.

---

## Project layout

```
src/
  App.tsx              App shell, routes, bottom tab bar
  main.tsx             Entry
  data.ts              Scriptures + seed shloka dataset
  srs.ts               SM-2 lite spaced repetition + localStorage
  types.ts             Shared TypeScript types
  styles.css           Mobile-first styles
  components/
    AudioPlayer.tsx    Per-verse MP3 player (auto-detects)
    ProgressIO.tsx     Export / import progress JSON
  screens/
    Home.tsx
    ScriptureList.tsx
    ShlokaView.tsx
    Memorise.tsx
    Revise.tsx
    About.tsx
android/               Capacitor Android project (committed)
ios/                   Capacitor iOS project (created on Mac)
public/
  audio/               Optional MP3 recitations
  icon-*.png           PWA icons (generated)
scripts/
  gen-icons.mjs        Procedural icon generator
.github/workflows/
  android.yml          Cloud APK build
capacitor.config.ts    Native app config
```
