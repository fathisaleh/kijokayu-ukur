// Jana ikon app (PNG) tanpa library: node tools/make-icons.js
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = b => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(S, px) {
  const raw = Buffer.alloc(S * (S * 4 + 1));
  for (let y = 0; y < S; y++) { raw[y * (S * 4 + 1)] = 0; px.copy(raw, y * (S * 4 + 1) + 1, y * S * 4, (y + 1) * S * 4); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(S, 0); ih.writeUInt32BE(S, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
function icon(S) {
  const px = Buffer.alloc(S * S * 4);
  // garis "K" dalam unit 0..1 (zon selamat tengah untuk ikon maskable)
  const segs = [[.33, .27, .33, .73], [.45, .27, .45, .73], [.45, .5, .70, .27], [.45, .5, .70, .73]];
  const hw = .042, ss = 4;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let cov = 0;
    for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
      const u = (x + (sx + .5) / ss) / S, v = (y + (sy + .5) / ss) / S;
      if (segs.some(s => segD(u, v, ...s) < hw)) cov++;
    }
    const a = cov / (ss * ss), t = y / S;
    // latar hijau gradien (gelap ke hijau jenama)
    const bg = [27 + (75 - 27) * t, 39 + (122 - 39) * t, 18 + (34 - 18) * t];
    const i = (y * S + x) * 4;
    px[i] = Math.round(bg[0] * (1 - a) + 255 * a); px[i + 1] = Math.round(bg[1] * (1 - a) + 255 * a); px[i + 2] = Math.round(bg[2] * (1 - a) + 255 * a); px[i + 3] = 255;
  }
  return png(S, px);
}
const out = path.join(__dirname, '..');
[['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]].forEach(([n, s]) => fs.writeFileSync(path.join(out, n), icon(s)));
console.log('ikon siap');
