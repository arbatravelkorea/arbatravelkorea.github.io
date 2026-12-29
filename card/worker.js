// 손님 플랜 링크의 카드 서버 (Cloudflare Workers 무료 범위). 저장하는 것은 없다.
//   /p?n=이름&d=날짜&w=인원&t=합계#p=플랜  →  이름·날짜·인원·합계가 든 카드, 사람이 열면 /car/go/#p=플랜
//   /i?…                                     →  카드 그림 (PNG)
// '#p=' 뒤는 서버로 오지 않는다. 금액은 카드에 보이는 글일 뿐이고, 봇은 요금표로 다시 계산한다.
import BG from './bg.bin';
import FONT from './font.bin';
const SITE = 'https://arbatravelkorea.github.io', W = 900, H = 472, R = W + 1;      // R = 한 줄 (앞 한 칸은 PNG 필터)
let F;
function fonts() { if (F) return F; const n = new DataView(FONT).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(FONT, 4, n))); return F = { m, a: new Uint8Array(FONT, 4 + n) }; }
const known = c => fonts().m[0].g[c];
// 카드에 쓸 수 있는 글자만, 정한 길이까지
const clean = (s, max) => [...String(s || '').normalize('NFC').replace(/['ʼ`]/g, '’').replace(/[‐‑—]/g, '–')].filter(known).join('').replace(/\s+/g, ' ').trim().slice(0, max);
export function read(url) {
  const q = url.searchParams, d = clean(q.get('d'), 40), w = +q.get('w'), t = +q.get('t');
  return { n: clean(q.get('n'), 40), d: /^[\w ]+$/.test(d) ? d : '', w: Number.isInteger(w) && w > 0 && w < 61 ? w : 0, t: Number.isInteger(t) && t > 0 && t < 1e6 ? t : 0, more: q.get('r') === '1' };
}
const money = c => c.t ? 'RM ' + c.t.toLocaleString('en-US') + (c.more ? ' +' : '') : '';
const people = c => c.w ? c.w + (c.w === 1 ? ' person' : ' people') : '';
function text(px, s, x, y, k, ramp, right) {          // y = 글자 밑선. ramp = 색 번호의 시작
  const { m, a } = fonts(), f = m[k]; if (right) x -= width(s, k);
  for (const c of s) { const [adv, w, at] = f.g[c], x0 = Math.round(x) - 6, y0 = y - f.base;
    for (let i = 0; i < f.h; i++) { const Y = y0 + i; if (Y < 0 || Y >= H) continue; let p = at + i * w, o = Y * R + 1 + x0; for (let j = 0; j < w; j++, p++, o++) { const v = a[p]; if (v && x0 + j < W && px[o] % 64 < v) px[o] = ramp + v; } }
    x += adv; }
}
const width = (s, k) => { let w = 0; const g = fonts().m[k].g; for (const c of s) w += g[c][0]; return w; };
function fit(s, sizes, max) { for (const k of sizes) if (width(s, k) <= max) return [s, k]; const k = sizes[sizes.length - 1]; let t = s; while (t.length > 1 && width(t + '...', k) > max) t = t.slice(0, -1).trimEnd(); return [t + '...', k]; }
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; });
function chunk(type, data) { const b = new Uint8Array(12 + data.length), v = new DataView(b.buffer); v.setUint32(0, data.length); for (let i = 0; i < 4; i++) b[4 + i] = type.charCodeAt(i); b.set(data, 8); let c = ~0; for (let i = 4; i < 8 + data.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ c >>> 8; v.setUint32(8 + data.length, ~c >>> 0); return b; }
export async function picture(c) {
  const px = new Uint8Array(BG.slice(768)), [n, k] = fit(c.n || 'My Korea trip', [0, 1, 2], 780);
  text(px, n, 60, 264, k, 0); if (c.d) { const [d, j] = fit(c.d, [3, 4], 780); text(px, d, 60, 321, j, 64); }
  if (people(c)) text(px, people(c), 60, 412, 4, 0); if (money(c)) text(px, money(c), 840, 417, 1, 0, true);
  const z = new Uint8Array(await new Response(new Blob([px]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const h = new Uint8Array(13), v = new DataView(h.buffer); v.setUint32(0, W); v.setUint32(4, H); h[8] = 8; h[9] = 3;
  return new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('PLTE', new Uint8Array(BG, 0, 768)), chunk('IDAT', z), chunk('IEND', new Uint8Array(0))]);
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function page(c, url) {
  const q = new URLSearchParams(); if (c.n) q.set('n', c.n); if (c.d) q.set('d', c.d); if (c.w) q.set('w', c.w); if (c.t) q.set('t', c.t); if (c.more) q.set('r', '1'); q.set('v', '1');
  const title = esc((c.n ? c.n + ' · ' : 'My ') + 'Korea car plan'), desc = esc([c.d, people(c), money(c)].filter(Boolean).join(' · ') || 'Tap to open the plan'), img = esc(url.origin + '/i?' + q);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:site_name" content="ARBA Travel"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${img}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="${W}"><meta property="og:image:height" content="${H}"><meta name="twitter:card" content="summary_large_image">
<script>location.replace('${SITE}/car/go/'+location.hash)</script></head><body><p><a href="${SITE}/car/go/">Open the plan</a></p></body></html>`;
}
fonts(); text(new Uint8Array(BG.slice(768)), 'My Korea trip', 60, 264, 0, 0);      // 켜질 때 미리 준비해 첫 요청의 CPU를 줄인다
export default {
  async fetch(req) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const url = new URL(req.url);
    if (url.pathname === '/i') return new Response(await picture(read(url)), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=604800' } });
    if (url.pathname === '/p') return new Response(page(read(url), url), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' } });
    return Response.redirect(SITE + '/car/go/', 302);
  }
};
