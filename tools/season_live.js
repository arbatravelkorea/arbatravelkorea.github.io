// 스키장 운영과 화천 산천어축제 날짜를 공식 페이지에서 읽어 season/live.js 를 고친다.
// 2026-12-29 MOON: 클로드 예약 작업이 아니라 코드로. .github/workflows/season-live.yml 이 겨울에 날마다 돌린다.
// 원칙: 페이지를 못 읽었거나 글이 예상과 다르면 그 값은 그대로 둔다. 추측해서 바꾸지 않는다.
const fs = require('fs'), path = require('path'), vm = require('vm');
const DAY = 864e5, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const add = (iso, n) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const range = t => { const m = /(20\d\d)\s*[.\-]\s*(\d{1,2})\s*[.\-]\s*(\d{1,2})\.?\s*(?:\([^)]*\))?\s*[~∼～]\s*(20\d\d)\s*[.\-]\s*(\d{1,2})\s*[.\-]\s*(\d{1,2})/.exec(t || ''); return m && {from: iso(m[1], m[2], m[3]), to: iso(m[4], m[5], m[6])}; };

const URLS = {
  vivaldi: 'https://www.sonohotelsresorts.com/skiboard/info',
  vivaldiDay: 'https://www.sonohotelsresorts.com/skiboard/status',
  yongpyong: 'https://www.yongpyong.co.kr/kor/skiNboard/slope/openStatusBoard.do',
  hwacheon2: 'https://www.narafestival.com/01_icenara/',
  hwacheon3: 'https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=96732',
  hwacheon: 'https://korean.visitkorea.or.kr/kfes/detail/fstvlDetail.do?fstvlCntntsId=02a1c2ab-bce7-404a-9c8f-4eb4ac69acb3&cntntsNm='+encodeURIComponent('얼음나라화천산천어축제')
};

// 비발디 이용안내: "운영기간 - 2026.11.27 ~ 2027.3.1"
function vivaldiSeason(text) {
  const at = text.indexOf('운영기간'); if (at < 0) throw Error('운영기간 글이 없음');
  const r = range(text.slice(at, at + 80)); if (!r) throw Error('운영기간 날짜를 못 읽음');
  const n = days(r.from, r.to); if (n < 40 || n > 150) throw Error('운영기간 길이가 이상함 ' + r.from + '~' + r.to);
  return r;
}
// 비발디 운영상황: 오늘 줄에 시간이 있으면 true, 휴장이라고 적혀 있으면 false, 그 밖은 null(판단 안 함)
function vivaldiDay(text, today) {
  const [, m, d] = today.split('-').map(Number), seen = [];
  const re = /(\d{1,2})월\s*(\d{1,2})일([\s\S]*?)(?=\d{1,2}월\s*\d{1,2}일|$)/g; let x;
  while ((x = re.exec(text))) if (+x[1] === m && +x[2] === d) seen.push(x[3].slice(0, 200));
  if (seen.some(s => /주간\s*\d{1,2}:\d{2}/.test(s))) return true;
  if (seen.some(s => /휴장|운영\s*중단|미운영/.test(s))) return false;
  return null;
}
// 용평 슬로프 현황표: 표 날짜가 오늘이고 한 면이라도 OPEN 이면 true, 모두 CLOSE 면 false
function yongpyongOpen(text, today) {
  const h = /슬로프\s*오픈\s*현황\s*\((\d{4}-\d{2}-\d{2})\)/.exec(text); if (!h) throw Error('슬로프 현황표가 없음');
  if (Math.abs(days(h[1], today)) > 1) throw Error('현황표 날짜가 오늘이 아님 ' + h[1]);
  let t = text.slice(h.index + h[0].length); const end = t.search(/리프트\s*(오픈|운행)\s*현황|매표소/); if (end > 0) t = t.slice(0, end);
  const o = (t.match(/\bOPEN\b/g) || []).length, c = (t.match(/\bCLOSED?\b/g) || []).length;
  if (o + c < 5) throw Error('현황표 줄이 모자람');
  return o > 0;
}
function festDates(text) {
  if (!/산천어|Sancheoneo/i.test(text)) throw Error('산천어축제 페이지가 아님: ' + text.replace(/\s+/g, ' ').slice(0, 70));
  const at = text.search(/날짜\s*20\d\d/); const r = range(at >= 0 ? text.slice(at, at + 60) : text); if (!r) throw Error('축제 기간을 못 읽음');
  const n = days(r.from, r.to); if (n < 5 || n > 60 || !/-(12|01|02)-/.test(r.from)) throw Error('축제 기간이 이상함 ' + r.from + '~' + r.to);
  return r;
}
// 읽은 값 → 새 LIVE. got 의 값이 Error 면 그 항목은 손대지 않는다.
function apply(live, got, today) {
  const L = JSON.parse(JSON.stringify(live)), ok = v => v !== undefined && !(v instanceof Error);
  const newer = (r, o) => !o || r.from >= add(o.from, -45);        // 지난 시즌 글이 남아 있으면 받지 않는다
  const V = L.ski.vivaldi, Y = L.ski.yongpyong;
  if (ok(got.vivaldi) && newer(got.vivaldi, V)) { if (got.vivaldi.from > V.to) V.open = true; V.from = got.vivaldi.from; V.to = got.vivaldi.to; V.sure = true; }
  if (ok(got.vivaldiDay) && got.vivaldiDay !== null && today >= V.from && today <= V.to) V.open = got.vivaldiDay;
  if (ok(got.yongpyong)) {
    if (got.yongpyong && today > add(Y.to, 60)) { Y.from = today; Y.to = (+today.slice(0, 4) + 1) + '-03-01'; Y.sure = false; Y.open = true; }   // 새 시즌 첫 개장
    else if (today >= Y.from && today <= Y.to) Y.open = got.yongpyong;
  }
  const H = L.fest.hwacheon;
  if (ok(got.hwacheon) && newer(got.hwacheon, H)) L.fest.hwacheon = Object.assign({name: 'Hwacheon Sancheoneo Ice Festival'}, H, got.hwacheon);
  return L;
}
const HEAD = `// 스키장·축제 날짜. 겨울에는 tools/season_live.js 가 날마다 공식 페이지를 읽어 고친다 (GitHub Actions, 2026-12-29 MOON).
// ski: from~to 는 운영 기간, sure:false 는 폐장일이 아직 발표 전, open:false 는 임시 휴장. fest: 발표된 기간. 읽은 기록은 season/live_status.json.
`;
const write = L => HEAD + 'window.LIVE = ' + JSON.stringify(L, null, 2) + ';\n';
function read(file) { const w = {window: {}}; vm.runInNewContext(fs.readFileSync(file, 'utf8'), w); return JSON.parse(JSON.stringify(w.window.LIVE)); }

async function main() {
  const root = path.join(__dirname, '..'), F = path.join(root, 'season/live.js'), SF = path.join(root, 'season/live_status.json');
  const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), live = read(F);
  const old = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : {checked: '2000-01-01', read: {}};
  const b = await require('playwright').chromium.launch(), got = {}, st = {checked: today, read: {}};
  const PARSE = {vivaldi: vivaldiSeason, vivaldiDay: t => vivaldiDay(t, today), yongpyong: t => yongpyongOpen(t, today), hwacheon: festDates, hwacheon2: festDates, hwacheon3: festDates};
  for (const k of Object.keys(URLS)) {
    for (let i = 0; i < 3; i++) {
      const p = await b.newPage({locale: 'ko-KR', timezoneId: 'Asia/Seoul'});
      try { const r = await p.goto(URLS[k], {waitUntil: 'domcontentloaded', timeout: 45000}); if (!r || !r.ok()) throw Error('HTTP ' + (r && r.status()));
        await p.waitForTimeout(8000); got[k] = PARSE[k](await p.evaluate(() => document.body.innerText)); }
      catch (e) { got[k] = Error(String(e.message).split('\n')[0].slice(0, 120)); }
      await p.close(); if (!(got[k] instanceof Error)) break; await new Promise(r => setTimeout(r, 15000));
    }
    const bad = got[k] instanceof Error, was = old.read[k] || {};
    st.read[k] = bad ? {ok: was.ok || null, failingSince: was.failingSince || today, why: got[k].message} : {ok: today, value: got[k]};
    console.log(k, bad ? '못 읽음: ' + got[k].message : JSON.stringify(got[k]));
  }
  for (const k of ['hwacheon2', 'hwacheon3']) { if (got.hwacheon instanceof Error && !(got[k] instanceof Error)) { got.hwacheon = got[k]; st.read.hwacheon = {ok: today, value: got[k], from: k}; } delete got[k]; delete st.read[k]; }
  await b.close();
  const next = apply(live, got, today), core = x => JSON.stringify([x.ski, x.fest]), changed = core(next) !== core(live);
  const flip = Object.keys(st.read).some(k => !!st.read[k].failingSince !== !!(old.read[k] || {}).failingSince || !old.read[k] || st.read[k].why !== old.read[k].why);
  if (changed) console.log('바뀜', core(live), '→', core(next));
  if (changed || flip || days(old.checked, today) >= 7) {
    if (Object.values(st.read).some(v => !v.failingSince)) next.checked = today;
    fs.writeFileSync(F, write(next)); fs.writeFileSync(SF, JSON.stringify(st, null, 2) + '\n');
  } else console.log('바뀐 것 없음');
  const late = Object.keys(st.read).filter(k => st.read[k].failingSince && days(st.read[k].failingSince, today) % 7 === 3);
  fs.writeFileSync(process.env.LATE_FILE || '/dev/null', late.join(' '));   // 사흘째 못 읽으면 실행을 실패로 표시한다
}
module.exports = {range, vivaldiSeason, vivaldiDay, yongpyongOpen, festDates, apply, write, read};
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
