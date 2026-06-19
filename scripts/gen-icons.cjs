// Generates favicon, PWA icons and Android launcher icons from a source PNG.
// Run: node scripts/gen-icons.cjs <source.png>
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SRC = process.argv[2] || 'C:/Users/NITESH/Downloads/logobdv.png';
const ROOT = path.resolve(__dirname, '..');

// Brand
const BG = { r: 251, g: 247, b: 240, alpha: 1 }; // #FBF7F0

async function trimmed() {
  // Trim transparent padding, then return a Buffer of the tight logo.
  return await sharp(SRC).trim({ threshold: 10 }).toBuffer();
}

async function squarePad(buf, size, pad = 0.08, bg = { r: 0, g: 0, b: 0, alpha: 0 }) {
  // Place buf centered on a transparent square of `size` with `pad` border.
  const inner = Math.round(size * (1 - 2 * pad));
  const resized = await sharp(buf)
    .resize({ width: inner, height: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  return await sharp({
    create: { width: size, height: size, channels: 4, background: bg },
  })
    .composite([{ input: resized, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function circleMask(buf, size) {
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white"/></svg>`
  );
  return await sharp(buf)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function write(p, buf) {
  const full = path.join(ROOT, p);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, buf);
  console.log('  ✓', p, '(' + buf.length + ' bytes)');
}

async function main() {
  console.log('Source:', SRC);
  const logo = await trimmed();
  console.log('Trimmed source ready.');

  // ---- PWA / web icons ----
  console.log('\nPWA icons:');
  await write('public/icon-192.png', await squarePad(logo, 192, 0.08, BG));
  await write('public/icon-512.png', await squarePad(logo, 512, 0.08, BG));
  // Maskable: larger safe zone (~20% on each side per W3C spec)
  await write('public/icon-512-maskable.png', await squarePad(logo, 512, 0.18, BG));
  await write('public/apple-touch-icon.png', await squarePad(logo, 180, 0.1, BG));
  await write('public/favicon-32.png', await squarePad(logo, 32, 0.05, BG));
  await write('public/favicon-16.png', await squarePad(logo, 16, 0.05, BG));

  // ---- Android launcher (legacy square + round) ----
  console.log('\nAndroid launcher (legacy):');
  const densities = [
    { name: 'mdpi', size: 48, fg: 108 },
    { name: 'hdpi', size: 72, fg: 162 },
    { name: 'xhdpi', size: 96, fg: 216 },
    { name: 'xxhdpi', size: 144, fg: 324 },
    { name: 'xxxhdpi', size: 192, fg: 432 },
  ];
  for (const d of densities) {
    const sq = await squarePad(logo, d.size, 0.1, BG);
    await write(`android/app/src/main/res/mipmap-${d.name}/ic_launcher.png`, sq);
    await write(`android/app/src/main/res/mipmap-${d.name}/ic_launcher_round.png`, await circleMask(sq, d.size));
    // Foreground for adaptive icon — content occupies ~66% of the canvas
    // (Android applies a system mask that crops the outer 33%).
    const fg = await squarePad(logo, d.fg, 0.27, { r: 0, g: 0, b: 0, alpha: 0 });
    await write(`android/app/src/main/res/mipmap-${d.name}/ic_launcher_foreground.png`, fg);
  }

  console.log('\nAll icons generated.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
