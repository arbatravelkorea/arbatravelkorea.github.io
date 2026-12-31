// Link card of a shared quote with its Trip ID: node ask_card.mjs <payload.json with {id}> <repo folder>
// Writes ask/p/<slug>/index.html and card.png. Only the Trip ID is in it; the quote stays behind the # of the link.
// The slug must be the same as oCardSlug() in the page that makes the link.
import fs from 'node:fs'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import path from 'node:path';
const SITE = 'https://arbatravelkorea.github.io';
export const clean = s => [...String(s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, 40).join('').trim();
export const slugOf = id => (id.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '') || 'trip') + '-' + crypto.createHash('sha256').update(id).digest('hex').slice(0, 8);
const chunk = (k, d) => { const b = Buffer.concat([Buffer.from(k), d]), o = Buffer.alloc(8); o.writeUInt32BE(d.length); o.writeUInt32BE(zlib.crc32(b), 4); return Buffer.concat([o.subarray(0, 4), b, o.subarray(4)]); };
export function picture(id, data) {          // data = ask/p/c1.bin: the background and the letters
  const n = data.readUInt32LE(0), m = JSON.parse(data.subarray(4, 4 + n)); let p = 4 + n; const cut = k => data.subarray(p, p += k), head = cut(m.head), tail = cut(m.tail), px = data.subarray(p);
  if (!id || [...id].some(c => !m.g[0][c])) return null;             // letters we cannot draw: the general card
  const R = m.W + 1, H = m.Y1 - m.Y0, s = Buffer.alloc(R * H, m.ink); for (let y = 0; y < H; y++) s[y * R] = 0;
  let t = id, g; const w = x => [...x].reduce((a, c) => a + g[c][0], 0), MAX = m.W - 144;
  for (g of m.g) if (w(t) <= MAX) break; if (w(t) > MAX) { while (t && w(t + '…') > MAX) t = t.slice(0, -1).trimEnd(); t += '…'; }
  let x = 72; for (const c of t) { const [adv, dx, dy, gw, gh, at] = g[c], X = Math.round(x + dx); for (let j = 0, q = 0; j < gh; j++) { const Y = 100 + dy + j; for (let i = 0; i < gw; i++, q++) { const b = px[at + (q >> 1)], v = q & 1 ? b & 15 : b >> 4; if (v && Y >= 0 && Y < H && X + i >= 0 && X + i < m.W) { const o = Y * R + 1 + X + i; if (s[o] < m.ink + v) s[o] = m.ink + v; } } } x += adv; }
  let q = 8, idat = 0; while (head.toString('latin1', q + 4, q + 8) !== 'IDAT') q += 12 + head.readUInt32BE(q); idat = head.subarray(q + 10, q + 8 + head.readUInt32BE(q));
  const top = zlib.inflateRawSync(idat, { finishFlush: zlib.constants.Z_SYNC_FLUSH }), bot = zlib.inflateRawSync(tail);
  return Buffer.concat([head.subarray(0, q), chunk('IDAT', zlib.deflateSync(Buffer.concat([top, s, bot]), { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const esc = s => s.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const page = (id, slug, pic) => { const t = esc('Trip ID ' + id + ' · Korea tour quotation'), img = SITE + '/ask/p/' + (pic ? slug + '/' : '') + 'card.png?v=1';
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${t}</title><meta name="robots" content="noindex"><link rel="icon" href="data:,">
<meta property="og:type" content="website"><meta property="og:site_name" content="ASK DMC"><meta property="og:title" content="${t}"><meta property="og:description" content="Tap to see the price, what is included and the day by day plan.">
<meta property="og:image" content="${img}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script>location.replace('/ask/p/'+location.hash)</script></head><body><p>Opening the quotation</p></body></html>
`; };
export function make(id0, root) { const id = clean(id0); if (!id) throw new Error('no Trip ID'); const slug = slugOf(id), d = path.join(root, 'ask/p', slug); if (fs.existsSync(path.join(d, 'index.html'))) return { slug, same: true };
  const pic = picture(id, fs.readFileSync(path.join(root, 'ask/p/c1.bin'))); fs.mkdirSync(d, { recursive: true }); if (pic) fs.writeFileSync(path.join(d, 'card.png'), pic); fs.writeFileSync(path.join(d, 'index.html'), page(id, slug, pic)); return { slug }; }
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) console.log(make(JSON.parse(fs.readFileSync(process.argv[2])).id, process.argv[3]).same ? 'already there' : 'made');
