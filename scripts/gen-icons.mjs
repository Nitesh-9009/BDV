// Generates PNG icons for the PWA without any image library dependency.
// Writes a tiny hand-rolled PNG with a maroon background and an Om glyph
// rendered via an offscreen canvas-like approach using @napi-rs/canvas if
// available, else falls back to a flat colored square.

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const BG = [0x7a, 0x1f, 0x1f, 0xff];     // maroon
const FG = [0xff, 0xf8, 0xee, 0xff];     // cream

/** Build a solid-color PNG of given size, with an inset rounded square in FG. */
function makePng(size, mode) {
  // Manual PNG encoder (RGBA, no compression library needed -> use zlib)
  // Use Node's built-in zlib for the IDAT.
  const zlib = require('node:zlib');
  const width = size, height = size;
  const channels = 4;
  const bytesPerRow = 1 + width * channels; // 1 filter byte
  const raw = Buffer.alloc(bytesPerRow * height);

  const insetMargin = mode === 'maskable' ? Math.floor(size * 0.18) : Math.floor(size * 0.08);
  const omSize = Math.floor(size * 0.55);
  const omX0 = Math.floor((size - omSize) / 2);
  const omY0 = Math.floor((size - omSize) / 2);

  // Pre-compute a simple "Om-like" mark: a thick ring + dot. We don't have
  // a font here, so we draw a stylized symbol using geometry.
  function inOmMark(px, py) {
    const cx = size / 2, cy = size / 2 + size * 0.05;
    const r = omSize / 2;
    const dx = px - cx, dy = py - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    // Outer ring
    if (dist < r && dist > r - omSize * 0.12 && py < cy + r * 0.4) return true;
    // Bottom curl
    if (dy > 0) {
      const r2 = r * 0.55;
      const cx2 = cx - r * 0.05, cy2 = cy + r * 0.35;
      const d2 = Math.sqrt((px - cx2) ** 2 + (py - cy2) ** 2);
      if (d2 < r2 && d2 > r2 - omSize * 0.12) return true;
    }
    // Top dot (bindu)
    const dotR = omSize * 0.07;
    const ddx = px - cx, ddy = py - (cy - r * 0.95);
    if (Math.sqrt(ddx * ddx + ddy * ddy) < dotR) return true;
    // Crescent above bindu
    const crX = cx, crY = cy - r * 0.78;
    const crR = omSize * 0.18;
    const cd = Math.sqrt((px - crX) ** 2 + (py - crY) ** 2);
    if (cd < crR && cd > crR - omSize * 0.05 && py < crY) return true;
    return false;
  }

  for (let y = 0; y < height; y++) {
    raw[y * bytesPerRow] = 0; // filter: None
    for (let x = 0; x < width; x++) {
      const idx = y * bytesPerRow + 1 + x * channels;
      let color = BG;
      // For maskable we keep the entire square the background color (safe area is 80%).
      if (mode !== 'maskable') {
        // Draw a rounded square panel
        const m = insetMargin;
        const inPanel = x >= m && x < width - m && y >= m && y < height - m;
        if (inPanel) color = BG;
      }
      // Draw the Om mark in cream
      if (x >= omX0 && x < omX0 + omSize && y >= omY0 && y < omY0 + omSize) {
        if (inOmMark(x, y)) color = FG;
      }
      raw[idx]     = color[0];
      raw[idx + 1] = color[1];
      raw[idx + 2] = color[2];
      raw[idx + 3] = color[3];
    }
  }

  const idat = zlib.deflateSync(raw);

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcInput = Buffer.concat([typeBuf, data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(crcInput) >>> 0, 0);
    return Buffer.concat([len, typeBuf, data, crc]);
  }

  // CRC32
  const crcTable = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;       // bit depth
  ihdr[9] = 6;       // RGBA
  ihdr[10] = 0;      // compression
  ihdr[11] = 0;      // filter
  ihdr[12] = 0;      // interlace

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

// Node 18+ ESM lacks `require` by default; create a small shim.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const targets = [
  { name: 'icon-192.png', size: 192, mode: 'normal' },
  { name: 'icon-512.png', size: 512, mode: 'normal' },
  { name: 'icon-512-maskable.png', size: 512, mode: 'maskable' },
  { name: 'apple-touch-icon.png', size: 180, mode: 'normal' }
];

for (const t of targets) {
  const buf = makePng(t.size, t.mode);
  writeFileSync(join(outDir, t.name), buf);
  console.log('wrote', t.name, buf.length, 'bytes');
}
