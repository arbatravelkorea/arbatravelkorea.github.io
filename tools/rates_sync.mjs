// 요금 파일(ask/rates.bin)을 만든다. rates-sync.yml이 부른다 (2026-12-31 MOON: 요금 원본을 고치면 링크에 자동 반영, 암호화한 파일로만).
// 공개 저장소이므로 요금, 줄 번호, 토큰은 로그에 찍지 않는다. 파일을 여는 열쇠는 이 저장소에 없다.
// Airtable 토큰은 저장소 비밀값 AIRTABLE_TOKEN (읽기 전용, 이 베이스만). 호출 수를 아끼려고 먼저 "바뀐 줄이 있나"만 두 번 묻는다.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const S = crypto.subtle, te = new TextEncoder(), b64 = u => Buffer.from(u).toString('base64');
export const BASE = 'appnksnkzz7TmedFl';
// pub 공개 체크, rn 따로 정한 금액, cost 원가, ok 다시 확인한 금액, name 영어 표시 이름, own 원래 이름
export const TABLES = [
  { id: 'tblwVHhlj5c8Q4fld', pub: 'fldsb7d38WXp9jrA8', rn: 'fldwrgftAbbQrTpa6', cost: 'fldFCiiAzmMd0hsfZ', ok: 'fldH7fabjB6tvWaVo', name: 'fldYjxFDu9l9HHxz7', own: 'fldurjJpy07Yo5mbA' },
  { id: 'tblupLm7tfghlqZ5u', pub: 'fldBzBQAXE4N6gkIS', rn: 'fldrzCBeVqTxLQge8', cost: 'fldC8nleSoVgdl2px', ok: 'fldlwtbRk1uDar4vm', name: 'flds1bWHu4KPk4PUz', own: 'fldCojebpgbUH2YLJ' }];
const num = x => typeof x === 'number' && isFinite(x) && x > 0 ? x : null;

async function get(table, params, token, tries = 3) {
  const u = new URL(`https://api.airtable.com/v0/${BASE}/${table}`); params.forEach(([k, v]) => u.searchParams.append(k, v));
  for (let i = 1; ; i++) {
    let r; try { r = await fetch(u, { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000) }); } catch (e) { if (i >= tries) throw Error('연결 안 됨'); }
    if (r?.ok) return r.json();
    if (r && r.status < 500 && r.status !== 429) throw Object.assign(Error('Airtable 응답 ' + r.status), { status: r.status });
    if (i >= tries) throw Error('Airtable 응답 ' + (r ? r.status : '없음'));
    await new Promise(s => setTimeout(s, (globalThis.SYNC_WAIT ?? 31000) * (r?.status === 429 ? 1 : .2)));
  }
}
// 지난번에 다 읽은 뒤로 바뀐 줄이 있는가
export async function touched(since, token) {
  const t = new Date(Date.parse(since) - 120000).toISOString();
  for (const T of TABLES) { const j = await get(T.id, [['maxRecords', '1'], ['pageSize', '1'], ['returnFieldsByFieldId', 'true'], ['fields[]', T.pub], ['filterByFormula', `IS_AFTER(LAST_MODIFIED_TIME(), DATETIME_PARSE("${t}"))`]], token); if (j.records.length) return true; }
  return false;
}
// 체크된 줄만. {줄: [금액 또는 null, 다시 확인한 금액이 같으면 1, 영어 이름]}
export async function readAll(token) {
  const rows = {};
  for (const T of TABLES) {
    let off = '', all = false, j;
    do {
      const q = [['pageSize', '100'], ['returnFieldsByFieldId', 'true'], ...['pub', 'rn', 'cost', 'ok', 'name', 'own'].map(k => ['fields[]', T[k]])]; if (!all) q.push(['filterByFormula', `{${T.pub}}`]);
      const page = o => get(T.id, o ? [...q, ['offset', o]] : q, token);
      try { j = await page(off); } catch (e) { if (e.status !== 422 || all || off) throw e; all = true; q.pop(); j = await page(''); }
      for (const r of j.records) {
        const f = r.fields || {}; if (f[T.pub] !== true) continue;
        if ([f[T.own], f[T.name]].some(x => /\[\s*default\s*\]/i.test(String(x ?? '')))) continue;   // 회사 계약값 묶음은 체크돼 있어도 내보내지 않는다
        const raw = f[T.rn] == null ? f[T.cost] : f[T.rn], p = raw === 0 && f[T.ok] === 0 ? 0 : num(raw), n =   // 0원은 '다시 확인한 금액'에도 0을 적었을 때만
          String(f[T.name] ?? '').trim();
        rows[r.id] = [p, p != null && f[T.ok] === p ? 1 : 0, ...(/^[\x20-\x7E]{3,80}$/.test(n) ? [n] : [])];
      }
      off = j.offset || '';
    } while (off);
  }
  return Object.fromEntries(Object.entries(rows).sort((a, b) => a[0] < b[0] ? -1 : 1));
}
// 내용이 같은지 보는 지문. 토큰 없이는 요금을 맞혀 볼 수 없다
export async function mark(rows, token) { const k = await S.importKey('raw', te.encode('rates-sync|' + token), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64(await S.sign('HMAC', k, te.encode(JSON.stringify(rows)))).slice(0, 22); }
export async function seal(obj, pub) {
  const to = await S.importKey('jwk', pub, { name: 'ECDH', namedCurve: 'P-256' }, false, []), me = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  const key = await S.deriveKey({ name: 'ECDH', public: to }, me.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12));
  return { k: b64(await S.exportKey('raw', me.publicKey)), iv: b64(iv), c: b64(await S.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj)))) };
}
export async function run({ token, file, pub, manual, force, now = new Date().toISOString(), log = console.log }) {
  if (!token) { log('AIRTABLE_TOKEN이 아직 없음. 아무것도 하지 않음'); return 'none'; }
  let old = null; try { old = JSON.parse(readFileSync(file, 'utf8')); } catch (e) {}
  if (old && !manual && Date.parse(now) - Date.parse(old.full) < 20 * 36e5) { let t = true; try { t = await touched(old.full, token); } catch (e) { if (e.status !== 422) throw e; } if (!t) { log('바뀐 줄 없음'); return 'same'; } }
  const rows = await readAll(token), n = Object.keys(rows).length;
  if (n < 100 || (old && n < old.n * .8 && !force)) throw Error(`공개 체크된 줄이 갑자기 줄었음 (${old ? old.n : '-'} → ${n}). 파일을 그대로 둠`);
  const fp = await mark(rows, token), chg = old && old.fp === fp ? old.chg : now;
  writeFileSync(file, JSON.stringify({ v: 1, full: now, chg, n, fp, ...(await seal({ full: now, chg, force: force ? 1 : 0, rows }, pub)) }) + '\n');
  log(`${n}줄을 읽음. ${chg === now ? '달라진 내용이 있음' : '내용은 그대로'}`); return chg === now ? 'new' : 'beat';
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pub = JSON.parse(readFileSync(new URL('./rates_public_key.json', import.meta.url)));
  run({ token: (process.env.AIRTABLE_TOKEN || '').trim(), file: process.argv[2] || 'ask/rates.bin', pub, manual: process.env.MANUAL === '1', force: process.env.FORCE === 'true' }).catch(e => { console.error('::error::' + e.message); process.exit(1); });
}
