/**
 * ATK_FlightApi — 인천공항공사 여객기 운항 현황(StatusOfPassengerFlightsDeOdp) 조회 전용 (2026-11-05)
 * 이 프로젝트는 조회 위주 (시트 없음) → 웹앱을 '모든 사용자'로 배포해 지침서 항공 칸이 호출
 * 2026-11-09: 가이드 일정 변경(doPost act=chg) — 스크립트 속성 'chg:<슬러그>'에 변경분 저장(원본 JSON은 그대로), PIN = 지침서 가이드 전화 뒤 4자리.
 *   텔레그램 알림은 스크립트 속성 TG_TOKEN·TG_CHAT이 있을 때만 (대표가 직접 넣음 — 코드·대화에 쓰지 않음). 기록 'chglog'(최근 200건)
 * 인증키: 스크립트 속성 DATA_GO_KR_KEY (공공데이터포털 일반 인증키 Decoding 값). 코드·대화·문서에 쓰지 않음.
 * 사용: ?flight=MH38&date=20261104&dir=A&t=2055   /   ?flights=편명|YYYYMMDD|A|HHMM~편명|YYYYMMDD|D|HHMM
 * dir: A=도착(입국) D=출발(출국). date=YYYYMMDD (인천 기준 예정일, D-3~D+6만 조회됨). t=예정 HHMM(선택, 도착편 조회 범위 ±3시간). 결과 5분 캐시
 * 주의(11/5 확인): API 편명은 숫자 3자리로 0을 채움(MH38 → MH038). 도착편은 flight_id 필터가 안 먹어 시간 범위로 받아서 편명으로 직접 고름. 도착편 키는 terminalid/masterflightid 소문자
 */
var FS_BASE_ = 'https://apis.data.go.kr/B551177/StatusOfPassengerFlightsDeOdp/';
var FS_TERM_ = { P01: 'T1', P02: '탑승동', P03: 'T2' };
var FS_MEMO_ = {};  // 2026-12-05: 한 요청 안에서 같은 도착편 시간 구간은 공항 API를 한 번만 부름 (호출 한도 429 사고)
var FS_T0_ = 0, FS_BUDGET_MS_ = 20000;  // 2026-12-05: 요청 1번에 공항 조회는 20초까지만 — 넘으면 재조회를 멈추고 마지막 정상 값(stale) 반환 (12/5 새벽 봇 Timeout·지침서 '조회 중' 사고)

function doGet(e) {
  var p = (e && e.parameter) || {};
  var r;
  if (p.farm) return ContentService.createTextOutput(JSON.stringify(farmWeb_(p))).setMimeType(ContentService.MimeType.JSON);
  if (p.ski) return ContentService.createTextOutput(JSON.stringify(skiWeb_(p))).setMimeType(ContentService.MimeType.JSON);
  if (p.ari) return ContentService.createTextOutput(JSON.stringify(ariWeb_(p))).setMimeType(ContentService.MimeType.JSON);
  if (p.v) {
    var vj = voucherJson_(p.v, p.lang), key = PropertiesService.getScriptProperties().getProperty('CHGLOG_KEY'), staff = !!(key && p.st === key);
    var sec = vj.ok && (vj.data.secure === true || p.v === 'demo-k7p2qx' || PropertiesService.getScriptProperties().getProperty('SECURE_ALL') === '1'); // 대표 확정 전엔 예시만 → 확정 후 속성 SECURE_ALL=1
    if (sec && !staff && vExpired_(p.v, vj.data)) vj = { ok: false, error: 'expired' };
    if (vj.ok) { vj.chg = chgGet_(p.v); vj.rt = rtGet_(p.v); if (p.c4 === '1') { try { c4Add_(vj.data); } catch (c4e) { } } try { vj.gexp = gexp_(p.v, vj.data); } catch (ge) { vj.gexp = null; } vj.own = (staff || !sec) ? true : devCheck_(p.v, p.dv, vj.data); }
    return ContentService.createTextOutput(JSON.stringify(vj)).setMimeType(ContentService.MimeType.JSON);
  }
  if (p.shok) return shApprove_(p.shok, p.t);
  if (p.chglog) return ContentService.createTextOutput(JSON.stringify(chgLog_(p.since, p.k))).setMimeType(ContentService.MimeType.JSON);
  if (p.ck) { var C = CacheService.getScriptCache(), k0 = 'fs:' + (p.dir || 'A') + ':' + p.ck + ':' + p.date; var hv = C.get(k0); C.remove(k0); return ContentService.createTextOutput(JSON.stringify({ key: k0, had: hv })).setMimeType(ContentService.MimeType.JSON); }
  if (p.dbg) return ContentService.createTextOutput(JSON.stringify(fsDbg_(p.dbg, p.q || 'KUL', p.dir, p.ft, p.tt))).setMimeType(ContentService.MimeType.JSON);
  FS_T0_ = Date.now();
  try { r = p.flights ? { ok: true, list: flightStatusMany(p.flights) } : flightStatus(p.flight, p.date, p.dir, p.t); } catch (err) { r = { ok: false, error: String(err) }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

function fsKey_() {
  var k = PropertiesService.getScriptProperties().getProperty('DATA_GO_KR_KEY');
  if (!k) throw new Error('DATA_GO_KR_KEY 스크립트 속성 없음');
  return k;
}
function fsTime_(s) { s = String(s || ''); return s.length >= 12 ? s.slice(8, 10) + ':' + s.slice(10, 12) : ''; }
function fsDate_(s) { s = String(s || ''); return s.length >= 8 ? s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8) : ''; }

/** 편명 1개 조회 → {ok, dir, flight, date, scheduled, estimated, delayMin, status, terminal, exit, belt, gate, counter, airport, airline, codeshare, fetchedAt} */
function flightStatus(flight, date, dir, t) {
  flight = String(flight || '').toUpperCase().replace(/\s+/g, '');
  date = String(date || '').replace(/-/g, '');
  dir = String(dir || 'A').toUpperCase() === 'D' ? 'D' : 'A';
  if (!/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(flight)) return { ok: false, error: '편명 형식' };
  if (!/^\d{8}$/.test(date)) return { ok: false, error: '날짜 형식 YYYYMMDD' };
  var cache = CacheService.getScriptCache(), ck = 'fs:' + dir + ':' + flight + ':' + date;
  var hit = cache.get(ck); if (hit) return JSON.parse(hit);
  var fn = dir === 'D' ? 'getPassengerDeparturesDeOdp' : 'getPassengerArrivalsDeOdp';
  t = String(t || '').replace(/:/g, '');
  var base = FS_BASE_ + fn + '?serviceKey=' + encodeURIComponent(fsKey_()) + '&type=json&pageNo=1&lang=K&searchday=' + date;
  // 2026-11-29 대표 지시: 조회 안 되면 다른 방법으로 다시 조회 (OD820 11/29 05:50→11:15 +325분 지연이 예정 ±3시간 범위 밖이라 못 찾은 사고)
  //   출국: 0 채운 편명(OD0820) → 그대로(OD820) → 하루 전체 / 입국: 예정 ±3시간 → 하루 전체. 편명 비교(fsSame_)는 0 유무 무시
  var tries = [];
  if (dir === 'D') {
    tries.push(base + '&numOfRows=50&flight_id=' + encodeURIComponent(fsPad_(flight)));
    if (fsPad_(flight) !== flight) tries.push(base + '&numOfRows=50&flight_id=' + encodeURIComponent(flight));
    tries.push(base + '&numOfRows=2000');
  } else {
    // 시간 범위 없이 조회하면 0건 (11/29 확인) → 예정 ±3시간 먼저, 없으면 6시간 구간으로 하루 전체를 차례로
    var h0 = /^\d{4}$/.test(t) ? +t.slice(0, 2) : -99;
    if (h0 >= 0) tries.push(base + '&numOfRows=600&from_time=' + fsHm_(h0 - 3) + '&to_time=' + fsHm_(h0 + 3));
    [[0, 5], [6, 11], [12, 17], [18, 23]].forEach(function (w) { if (h0 < 0 || w[1] > h0 + 3 || w[0] < h0 - 3) tries.push(base + '&numOfRows=600&from_time=' + fsHm_(w[0]) + '&to_time=' + (w[1] < 10 ? '0' : '') + w[1] + '59'); });
  }
  var it = null, res, body, j, lastErr = null, tried = 0;
  for (var q = 0; q < tries.length && !it; q++) {
    if (FS_T0_ && Date.now() - FS_T0_ > FS_BUDGET_MS_) { lastErr = '시간 제한 ' + q + '/' + tries.length + '회 조회' + (lastErr ? ' · ' + lastErr : q ? ' · 결과 없음' : ' · 조회 안 함'); break; }
    tried = q + 1;
    if (FS_MEMO_[tries[q]]) j = FS_MEMO_[tries[q]];
    else {
      // 2026-12-05: 공항 API가 429(호출 한도)를 주면 재조회로 호출을 더 쓰지 않고 5분 쉼 — 그동안은 마지막 정상 값(stale)
      if (cache.get('fs:limit:' + dir)) { lastErr = '공항 API 호출 한도(429) — 5분 쉬는 중'; break; }
      try { res = UrlFetchApp.fetch(tries[q], { muteHttpExceptions: true, followRedirects: true }); body = res.getContentText(); }
      catch (err) { lastErr = 'fetch ' + err; continue; }
      if (res.getResponseCode() === 429) { cache.put('fs:limit:' + dir, '1', 300); lastErr = '공항 API 호출 한도(429)'; break; }
      if (res.getResponseCode() !== 200) { lastErr = 'API HTTP ' + res.getResponseCode() + ' ' + body.slice(0, 120); continue; }
      try { j = JSON.parse(body); } catch (e2) { lastErr = 'API 응답 ' + res.getResponseCode() + ' ' + body.slice(0, 160); continue; }
      if (!/flight_id=/.test(tries[q])) FS_MEMO_[tries[q]] = j;
    }
    var hdr = (j.response && j.response.header) || {};
    if (hdr.resultCode && hdr.resultCode !== '00') { lastErr = 'API ' + hdr.resultCode + ' ' + (hdr.resultMsg || ''); continue; }
    lastErr = null;
    var items = (j.response && j.response.body && j.response.body.items) || [];
    if (items.item) items = items.item;
    if (!Array.isArray(items)) items = items ? [items] : [];
    // 편명 정확히 일치 (0 유무 무시, 코드셰어 제외) 우선. 출국 flight_id 조회는 일치가 없으면 첫 항목
    for (var i = 0; i < items.length; i++) { if (fsSame_(items[i].flightId, flight)) { it = items[i]; break; } }
    if (!it && dir === 'D' && /flight_id=/.test(tries[q]) && items.length) it = items[0];
  }
  if (!it && lastErr) return fsLast_(ck, { ok: false, error: lastErr });
  var out;
  if (!it) out = { ok: true, found: false, dir: dir, flight: flight, date: fsDate_(date), note: '조회 결과 없음 (D-3~D+6 밖이거나 편명·날짜 확인)' };
  else {
    var sch = String(it.scheduleDateTime || ''), est = String(it.estimatedDateTime || '');
    var delayMin = (sch.length >= 12 && est.length >= 12) ? Math.round((fsMs_(est) - fsMs_(sch)) / 60000) : null;
    var remark = String(it.remark || '').trim();
    out = { ok: true, found: true, dir: dir, flight: flight, date: fsDate_(sch || date),
      scheduled: fsTime_(sch), estimated: fsTime_(est), estimatedDate: fsDate_(est), delayMin: delayMin, remark: remark,
      status: fsStatus_(remark, delayMin), terminal: FS_TERM_[it.terminalId || it.terminalid] || String(it.terminalId || it.terminalid || ''),
      exit: String(it.exitnumber || '').trim(), belt: String(it.carousel || '').trim(), gate: String(it.gatenumber || '').trim(),
      counter: String(it.chkinrange || '').trim(), airport: String(it.airport || ''), airportCode: String(it.airportCode || ''),
      airline: String(it.airline || ''), codeshare: String(it.codeshare || ''), master: String(it.masterflight || it.masterflightid || '').replace(/\s+/g, ''),
      fetchedAt: Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH:mm') };
  }
  if (!out.found) return fsLast_(ck, out);  // 못 찾으면 캐시하지 않고 마지막 정상 값(stale) (11/29)
  // 2026-12-05: 캐시 3분 (예정 6시간 밖이거나 도착·출발·결항이 끝난 편은 30분) — 지침서 여러 대가 열려 있어도 공항 API 호출이 늘지 않게
  var schRaw = it ? String(it.scheduleDateTime || '') : '', far = schRaw.length >= 12 && Math.abs(new Date(schRaw.slice(0, 4) + '-' + schRaw.slice(4, 6) + '-' + schRaw.slice(6, 8) + 'T' + schRaw.slice(8, 10) + ':' + schRaw.slice(10, 12) + ':00+09:00').getTime() - Date.now()) > 6 * 3600000;
  cache.put(ck, JSON.stringify(out), (far || out.status === 'landed' || out.status === 'departed' || out.status === 'cancel') ? 1800 : 180);
  try { PropertiesService.getScriptProperties().setProperty('last:' + ck, JSON.stringify(out)); } catch (e) { }
  return out;
}
/** 조회 실패·결과 없음 → 마지막 정상 값에 stale:true, 없으면 그대로 (11/29) */
function fsLast_(ck, fail) {
  try { var s = PropertiesService.getScriptProperties().getProperty('last:' + ck); if (!s) return fail; var o = JSON.parse(s); o.stale = true; o.err = String((fail && (fail.error || fail.note)) || '').slice(0, 200); return o; } catch (e) { return fail; }
}
/** MH38 → MH038 (API 표기) */
function fsPad_(f) { var m = String(f).match(/^([A-Z0-9]{2})(\d+)([A-Z]?)$/); if (!m) return f; var n = m[2]; while (n.length < 3) n = '0' + n; return m[1] + n + m[3]; }
function fsSame_(a, b) { a = String(a || '').replace(/\s+/g, '').toUpperCase(); b = String(b || '').replace(/\s+/g, '').toUpperCase(); var ma = a.match(/^([A-Z0-9]{2})0*(\d+)([A-Z]?)$/), mb = b.match(/^([A-Z0-9]{2})0*(\d+)([A-Z]?)$/); return !!(ma && mb && ma[1] === mb[1] && ma[2] === mb[2] && ma[3] === mb[3]); }
function fsHm_(h) { h = Math.max(0, Math.min(23, h)); return (h < 10 ? '0' : '') + h + '00'; }
function fsMs_(s) { return new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12)).getTime(); }
/** 상태 분류: cancel / divert / delay(지연 분) / landed / departed / ontime */
function fsStatus_(remark, delayMin) {
  if (/결항|취소/.test(remark)) return 'cancel';
  if (/회항/.test(remark)) return 'divert';
  if (/도착/.test(remark)) return 'landed';
  if (/출발/.test(remark)) return 'departed';
  if (/지연/.test(remark) || (delayMin != null && delayMin >= 15)) return 'delay';
  return 'ontime';
}

/** 여러 편 한 번에: ?flights=MH38|20261104|A|2055~D7504|20261105|A|0620 (최대 6편) */
function flightStatusMany(spec) {
  return String(spec || '').split('~').filter(Boolean).slice(0, 6).map(function (x) { var a = x.split('|'); return flightStatus(a[0], a[1], a[2], a[3]); });
}
/** 편집기에서 직접 시험 */
function fsTest() { Logger.log(JSON.stringify(flightStatus('AK1624', Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd'), 'D'))); }

/** 지침서 JSON (A안, 2026-11-06): Google Drive 폴더 ATK_Vouchers 안의 <슬러그>.json (영문은 <슬러그>-EN.json, 없으면 한국어) → {ok, data}. 60초 캐시 */
function voucherJson_(slug, lang) {
  slug = String(slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (!slug) return { ok: false, error: 'slug' };
  var name = slug + (String(lang || '') === 'en' ? '-EN' : '') + '.json';
  var cache = CacheService.getScriptCache(), ck = 'v:' + name, hit = cache.get(ck);
  if (hit) return { ok: true, data: JSON.parse(hit), cached: true };
  var fo = DriveApp.getFoldersByName('ATK_Vouchers'); if (!fo.hasNext()) return { ok: false, error: 'folder' };
  var folder = fo.next(), fs = folder.getFilesByName(name);
  if (!fs.hasNext() && name.indexOf('-EN.json') > 0) fs = folder.getFilesByName(slug + '.json');
  if (!fs.hasNext()) return { ok: false, error: 'not found' };
  var txt = fs.next().getBlob().getDataAsString('UTF-8');
  var data; try { data = JSON.parse(txt); } catch (err) { return { ok: false, error: 'json ' + err }; }
  if (txt.length < 90000) cache.put(ck, txt, 60);
  return { ok: true, data: data };
}
/** 디버그: ?dbg=YYYYMMDD&q=KUL&dir=A|D → 그날 편 중 공항코드/편명에 q 포함 (최대 40) */
function fsDbg_(date, q, dir, ft, tt) {
  var fn = String(dir || 'A').toUpperCase() === 'D' ? 'getPassengerDeparturesDeOdp' : 'getPassengerArrivalsDeOdp';
  ft = String(ft || '').replace(/\D/g, ''); tt = String(tt || '').replace(/\D/g, '');
  var url = FS_BASE_ + fn + '?serviceKey=' + encodeURIComponent(fsKey_()) + '&type=json&pageNo=1&lang=K&numOfRows=' + (ft ? 600 : 2000) + '&searchday=' + date + (ft ? '&from_time=' + ft + '&to_time=' + (tt || '2359') : '');
  var t0 = Date.now(), res = UrlFetchApp.fetch(url, { muteHttpExceptions: true }), body = res.getContentText(), ms = Date.now() - t0, j;
  try { j = JSON.parse(body); } catch (e) { return { http: res.getResponseCode(), ms: ms, raw: body.slice(0, 300) }; }
  if (res.getResponseCode() !== 200) return { http: res.getResponseCode(), ms: ms, raw: body.slice(0, 300) };
  var items = (j.response && j.response.body && j.response.body.items) || []; if (items.item) items = items.item; if (!Array.isArray(items)) items = items ? [items] : [];
  var out = []; for (var i = 0; i < items.length; i++) { var it = items[i]; var s = (it.flightId || '') + ' ' + (it.airportCode || '') + ' ' + (it.airport || ''); if (s.indexOf(q) >= 0) out.push([it.flightId, it.airportCode, it.scheduleDateTime, it.estimatedDateTime, it.terminalid || it.terminalId, it.exitnumber || it.chkinrange, it.carousel || it.gatenumber, it.remark, it.codeshare].join('|')); }
  return { http: res.getResponseCode(), ms: ms, header: (j.response && j.response.header) || null, totalCount: j.response && j.response.body ? j.response.body.totalCount : null, total: items.length, hits: out.slice(0, 40) };
}

/* ───────── 가이드 일정 변경 (2026-11-09) ───────── */
function chgGet_(slug) {
  slug = String(slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  var t = PropertiesService.getScriptProperties().getProperty('chg:' + slug);
  if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; }
}
function doPost(e) {
  var r;
  try {
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (b.act === 'chg') r = chgSave_(b); else if (b.act === 'rt') r = rtSave_(b); else if (b.act === 'rcread') r = rcRead_(b); else if (b.act === 'vivmail') r = vivMail_(b); else if (b.act === 'skiphoto') r = skiPhoto_(b); else if (b.act === 'skisend') r = (skiAuth_(b.k) === 'ok' ? skiSend_(typeof b.p === 'string' ? b.p : JSON.stringify(b.p || {})) : { ok: false, error: 'bad' }); else if (b.act === 'skig') r = skiGuide_(b); else if (b.act === 'arisend') r = (ariAuth_(b.k) === 'ok' ? ariSend_(b.p) : { ok: false, error: 'bad' }); else r = { ok: false, error: 'act' };
  } catch (err) { r = { ok: false, error: String(err) }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
function chgSave_(b) {
  var slug = String(b.slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  var vj = voucherJson_(slug, 'ko'); if (!vj.ok) return { ok: false, error: 'voucher' };
  var ph = String(((vj.data || {}).guide || {}).phone || '').replace(/\D/g, '');
  if (!ph || String(b.pin || '').replace(/\D/g, '') !== ph.slice(-4)) return { ok: false, error: 'pin' };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var P = PropertiesService.getScriptProperties(), now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
    var ov = b.ov || null;
    if (ov) { ov.at = now; ov.by = String(((vj.data || {}).guide || {}).name || ''); var t = JSON.stringify(ov); if (t.length > 8500) return { ok: false, error: 'too big' }; P.setProperty('chg:' + slug, t); }
    else P.deleteProperty('chg:' + slug);
    var lines = (b.diff || []).map(String).slice(0, 30);
    var log = []; try { log = JSON.parse(P.getProperty('chglog') || '[]'); } catch (x) { }
    log.push({ at: now, slug: slug, trip: (vj.data || {}).tripId || '', by: ov ? ov.by : String(((vj.data || {}).guide || {}).name || ''), reset: !ov, diff: lines, warn: (b.warn || []).map(String).slice(0, 10), imp: !!b.imp });
    while (JSON.stringify(log).length > 8500 && log.length > 1) log.shift();
    P.setProperty('chglog', JSON.stringify(log));
    // 11/29 대표: 가이드가 일정 변경 → 텔레그램 "기존 > 변경" + 승인 버튼 → 승인하면 그때 시트 반영 (자동 반영·알림 끔 규칙 대체)
    var sync = null; try { sync = chgAsk_(slug, vj.data, ov, now); } catch (err) { sync = { ok: false, error: String(err) }; }
    log[log.length - 1].sheet = sync && sync.ok ? ('승인 대기 ' + (sync.cells || 0) + '칸') : ('ERR ' + (sync && sync.error)); P.setProperty('chglog', JSON.stringify(log));
    return { ok: true, at: now, sheet: sync };
  } finally { lock.releaseLock(); }
}
function chgTg_(x) {
  var P = PropertiesService.getScriptProperties(), tok = P.getProperty('TG_TOKEN'), chat = P.getProperty('TG_CHAT');
  if (!tok || !chat) return;
  var txt = '📅 지침서 일정 변경 ' + x.trip + ' — ' + x.by + ' (' + x.at + ')\n' + (x.reset ? '원래 일정으로 되돌림' : x.diff.join('\n')) + (x.warn.length ? '\n⚠️ ' + x.warn.join('\n⚠️ ') : '') + '\nhttps://arbatravelkorea.github.io/v/' + x.slug + '/';
  try { UrlFetchApp.fetch('https://api.telegram.org/bot' + tok + '/sendMessage', { method: 'post', payload: { chat_id: chat, text: txt.slice(0, 3900), disable_web_page_preview: 'true' }, muteHttpExceptions: true }); } catch (e) { }
}
/** 회사만: ?chglog=1&k=<스크립트 속성 CHGLOG_KEY>&since=yyyy-MM-dd HH:mm  (키는 chgInitKey 한 번 실행으로 만듦) */
function chgLog_(since, k) {
  var key = PropertiesService.getScriptProperties().getProperty('CHGLOG_KEY');
  if (!key || String(k || '') !== key) return { ok: false, error: 'auth' };
  var log = []; try { log = JSON.parse(PropertiesService.getScriptProperties().getProperty('chglog') || '[]'); } catch (x) { }
  if (since) log = log.filter(function (x) { return x.at > since; });
  return { ok: true, list: log };
}
function chgInitKey() { var P = PropertiesService.getScriptProperties(); if (!P.getProperty('CHGLOG_KEY')) P.setProperty('CHGLOG_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 16)); Logger.log('CHGLOG_KEY set'); }

/* ───────── 열람 기한 · 본인 기기 (2026-11-09 대표) ─────────
   열람 기한: 마지막 날 + 7일 지나면 내용 안 줌 (속성 'ext:<슬러그>' = yyyy-MM-dd 이면 그날까지 연장). 회사(st=CHGLOG_KEY)는 항상 열람
   본인 기기: 처음 연 기기(dv)를 본인으로 기억(속성 'dev:<슬러그>'). 다른 기기는 own:false → 진한 워터마크 + 처음 열릴 때 텔레그램 */
function vExpired_(slug, D) {
  var days = (D && D.days) || []; if (!days.length) return false;
  var P = PropertiesService.getScriptProperties(), ext = P.getProperty('ext:' + String(slug).replace(/[^A-Za-z0-9_-]/g, ''));
  var last = String(days[days.length - 1].d || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(last)) return false;
  var lim = new Date(last + 'T00:00:00+09:00'); lim.setDate(lim.getDate() + 8); // 마지막 날 + 7일 끝까지
  if (ext && /^\d{4}-\d{2}-\d{2}$/.test(ext)) { var e2 = new Date(ext + 'T00:00:00+09:00'); e2.setDate(e2.getDate() + 1); if (e2 > lim) lim = e2; }
  return new Date() >= lim;
}
function devCheck_(slug, dv, D) {
  slug = String(slug || '').replace(/[^A-Za-z0-9_-]/g, ''); dv = String(dv || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
  if (!dv) return true;
  var lock = LockService.getScriptLock(); try { lock.waitLock(5000); } catch (e) { return true; }
  try {
    var P = PropertiesService.getScriptProperties(), list = []; try { list = JSON.parse(P.getProperty('dev:' + slug) || '[]'); } catch (x) { }
    if (!list.length) { P.setProperty('dev:' + slug, JSON.stringify([dv])); return true; }
    if (list[0] === dv) return true;
    if (list.indexOf(dv) < 0) {
      list.push(dv); if (list.length > 12) list = [list[0]].concat(list.slice(-11)); P.setProperty('dev:' + slug, JSON.stringify(list));
      var g = ((D || {}).guide || {}), now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'MM/dd HH:mm');
      chgTg_({ at: now, slug: slug, trip: (D || {}).tripId || '', by: (g.ko || g.name || ''), reset: false, diff: ['🔓 등록 안 된 기기에서 지침서가 열렸습니다 (' + (list.length - 1) + '번째 다른 기기) — 링크가 공유됐을 수 있어요'], warn: [] });
    }
    return false;
  } finally { lock.releaseLock(); }
}

/* ── 예약 시간(식당 💬 문자 버튼) 서버 저장 + Schedule-Tour 시트 자동 반영 (대표 11/10 19:00 "A로 진행") ──
   rt:<슬러그> = {"2026-11-15:3":"11:30", …}  (원래 항목 번호 r 기준). 회사·누가 열어도 "📞 예약 11:30" 보임
   시트: 지침서 JSON 항목의 sh(시트 표기, 예 ["SeoulTower","ByEV Bus"])가 있고 최상위 "sheet":true 인 지침서만.
   블록 원래 값은 처음 반영할 때 shorig:<TripID> 에 보관 → 매번 원래 값 + 변경으로 다시 계산 (되돌리면 원래대로)
   다른 가이드 담당일(other, unlock 아님)은 그 가이드 지침서가 반영 */
var OPS_SS_ = '1_b0DjqbMWdZtw7zRaGLPOgB9K5K5-8tdg_2hFr7GVM0', OPS_GID_ = 1089706084;
function rtGet_(slug) {
  slug = String(slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('rt:' + slug) || 'null'); } catch (e) { return null; }
}
function normTm_(v) { var m = String(v || '').trim().match(/^(\d{1,2})[:.]?(\d{2})$/); if (!m) return ''; var h = +m[1], mi = +m[2]; if (h > 23 || mi > 59) return ''; return (h < 10 ? '0' : '') + h + ':' + (mi < 10 ? '0' : '') + mi; }
function mealKey_(t) { var m = String(t || '').match(/^(점심|저녁|Lunch|Dinner)/); return m ? ({ 점심: 'l', Lunch: 'l', 저녁: 'd', Dinner: 'd' })[m[1]] : ''; }
function mealName_(t) { return String(t || '').replace(/^(점심|저녁|아침|Lunch|Dinner|Breakfast)\s*[—–-]\s*/, '').replace(/\s*\(.*$/, '').trim(); }
function rtSave_(b) {
  var slug = String(b.slug || '').replace(/[^A-Za-z0-9_-]/g, ''), r = String(b.r || '');
  if (!/^\d{4}-\d\d-\d\d:\d{1,2}$/.test(r)) return { ok: false, error: 'r' };
  var vj = voucherJson_(slug, 'ko'); if (!vj.ok) return { ok: false, error: 'voucher' };
  var dd = r.split(':')[0], ii = +r.split(':')[1], day = (vj.data.days || []).filter(function (d) { return d.d === dd; })[0], it = day && (day.items || [])[ii];
  if (!it || !(mealKey_(it.text) || /딸기|strawberr/i.test(String(it.text)))) return { ok: false, error: 'item' };   // 딸기농장 도착 시간도 저장 (12/6)
  var tm = b.tm ? normTm_(b.tm) : ''; if (b.tm && !tm) return { ok: false, error: 'tm' };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var P = PropertiesService.getScriptProperties(), o = rtGet_(slug) || {};
    if (tm) o[r] = tm; else delete o[r];
    if (Object.keys(o).length) P.setProperty('rt:' + slug, JSON.stringify(o)); else P.deleteProperty('rt:' + slug);
    var now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'), log = []; try { log = JSON.parse(P.getProperty('chglog') || '[]'); } catch (x) { }
    var sync = null; // 예약 시간은 지침서에만 바로 보임 — 시트는 다음 일정 변경 승인 때 같이 (11/29)
    log.push({ at: now, slug: slug, trip: vj.data.tripId || '', by: String((vj.data.guide || {}).name || ''), reset: false, diff: ['📞 예약 시간 ' + dd.slice(5).replace('-', '/') + ' ' + mealName_(it.text) + ' ' + (tm || '삭제')], warn: [], imp: false, sheet: sync && sync.ok ? (sync.cells || 0) : ('ERR ' + (sync && sync.error)) });
    while (JSON.stringify(log).length > 8500 && log.length > 1) log.shift();
    P.setProperty('chglog', JSON.stringify(log));
    return { ok: true, rt: o, sheet: sync };
  } finally { lock.releaseLock(); }
}
/* ── 시트 반영 (11/29 다시 씀: 원래 값 보관 없이, 지침서의 "지금 일정"과 시트를 맞춤 → 몇 번 돌려도 같은 결과) ──
   · 일정 칸(s1~s7): 지침서 항목 → 시트 표기는 ① 항목 sh 태그 ② 블록 안에 이미 있는 값 중 별칭이 맞는 것(Namdaemun, SeoulTower·ByEV Bus …) ③ 다른 날에서 옮겨온 항목만 기본 표기/한글
     항공·시간·Sending·콜밴처럼 지침서 항목과 안 맞는 칸은 제자리. 바뀐 날(또는 다른 날 값이 섞인 날)만 다시 씀
   · L/D 칸: 블록 안 기존 표기와 맞는 식당이면 그 표기, 옮겨왔거나 가이드가 바꾼 식당은 기본 표기/한글. 시간 칸은 시간 형식일 때만
   · 다른 가이드 담당일(other, unlock 아님)은 건너뜀. dry=true 면 바꿀 칸 목록만 */
var EXEC_URL_ = 'https://script.google.com/macros/s/AKfycbysvuoEsBZzKvuVvfSqg3P7rqQcaaLyUz1U-gwm11YwkIaC86-v5vQRE9Kb2WPoGvzfRA/exec';
var SH_SKIP_ = /체크인|체크아웃|호텔|공항|미팅|콜밴|출발|김밥|발권 시간|check-?in|check-?out|hotel|airport/i;
var SH_PLACE_ = [[/남이섬/, /nami/i, 'Nami'], [/별마당|스타필드/, /starfield|library/i, 'Starfield'], [/코엑스/, /coex/i, 'Coex'], [/경복궁/, /gyeongbok/i, 'Gyeongbok'], [/한복/, /hanbok/i, 'Hanbok'],
  [/광화문/, /gwanghwa/i, 'Gwanghwa'], [/세종이야기/, /sejong/i, 'Sejong M'], [/청계천/, /cheonggye/i, 'Cheonggye'], [/HiKR|하이커/i, /hi ?(kr|rk)/i, 'HiKR'], [/인사동/, /insa/i, 'Insadong'],
  [/남대문/, /namdaemun/i, 'Namdaemun'], [/성수/, /seongsu/i, 'Seongsu'], [/명동/, /myeong/i, 'Myeongdong'], [/남산타워|남산 케이블|서울타워|케이블카|N타워/, /seoul ?tower|namsan|cable|byev|n ?tower/i, 'SeoulTower'],
  [/이태원|모스크|중앙성원/, /itaewon|mosque/i, 'Itaewon'], [/홍대/, /hongdae/i, 'Hongdae'], [/동대문|DDP|두타/, /dongdaemun|ddp|doota|아리랑/i, 'Dongdaemun'], [/에버랜드/, /everland/i, 'Everland'],
  [/비발디|스노위|스키/, /vivaldi|snowy|ski/i, 'Snowyland'], [/롯데월드/, /lotte/i, 'LotteWorld'], [/딸기/, /strawberry|딸기/i, 'Strawberry'], [/북촌/, /bukchon/i, 'Bukchon'], [/한강|반포/, /hangang|han ?river|banpo/i, 'Hangang'],
  [/민속촌/, /folk/i, 'FolkVillage'], [/수원|화성행궁/, /suwon|hwaseong/i, 'Suwon'], [/쁘띠/, /petite/i, 'PetiteFrance'], [/아침고요/, /morning/i, 'MorningCalm'], [/레일바이크/, /rail/i, 'RailBike'],
  [/강남/, /gangnam/i, 'Gangnam'], [/여의도/, /yeouido/i, 'Yeouido'], [/성산/, /seongsan/i, 'Seongsan'], [/우도/, /udo/i, 'Udo'], [/오설록/, /osulloc/i, 'Osulloc'], [/용머리/, /yongmeori/i, 'Yongmeori'],
  [/천제연/, /cheonjeyeon/i, 'Cheonjeyeon'], [/섭지/, /seopji/i, 'Seopjikoji'], [/성읍/, /seongeup/i, 'Seongeup'], [/김녕/, /gimnyeong/i, 'Gimnyeong']];
var SH_MEAL_ = [[/통나무/, /tongnamu|통나무/i, 'Tongnamu'], [/신당동/, /sindang|신당/i, 'Ilovesindang'], [/EID|이드/, /^eid/i, 'EID'], [/고려삼계탕/, /goryeo|고려/i, 'Goryeo'], [/고삼이/, /gosam|고삼/i, 'Gosami'],
  [/캄풍쿠|깜풍/, /kampung|캄풍/i, 'Kampungku'], [/채움/, /chaeum|채움/i, 'Chaeum'], [/무진장/, /mujin|무진장/i, 'Mujinjang'], [/리틀인디아/, /little|리틀/i, 'LittleIndia'], [/부산집/, /busanjib|부산집/i, 'Busanjib'],
  [/양국/, /yang ?good|양국/i, 'YangGood'], [/동문/, /dongmun|동문/i, 'Dongmun'], [/영희네/, /younghee|영희/i, 'Younghee'], [/체리가든/, /cherry|체리/i, 'CherryGarden']];
function shTerms_(text, pool, list, poolOnly) {
  var out = []; text = String(text || '');
  list.forEach(function (a) { if (!a[0].test(text)) return; var m = pool.filter(function (v) { return a[1].test(v); }); if (!m.length && !poolOnly) m = [a[2]]; m.forEach(function (v) { if (out.indexOf(v) < 0) out.push(v); }); });
  return out;
}
function shShort_(t) { return String(t || '').replace(/\s[—–-]\s.*$/, '').replace(/\s*\(.*?\)/g, '').trim(); }
function shSync_(slug, D, dry) {
  if (!D || !D.tripId) return { ok: false, error: 'no trip' };
  var trip = String(D.tripId);
  var sh = SpreadsheetApp.openById(OPS_SS_).getSheets().filter(function (x) { return x.getSheetId() === OPS_GID_; })[0];
  if (!sh) return { ok: false, error: 'sheet' };
  var cell = null, hits = sh.createTextFinder(trip).matchCase(true).findAll();
  hits.forEach(function (c) { var v = String(c.getValue()); if (!cell && (v === trip || v.indexOf(trip + ' ·') === 0)) cell = c; });
  if (!cell) return { ok: false, error: '시트에서 이 팀 블록을 못 찾음' };
  var r0 = cell.getRow(), c0 = cell.getColumn(), days = D.days || [], n = days.length;
  var mr = cell.getMergedRanges(), wid = mr.length ? mr[0].getNumColumns() : 1;
  // 지침서 날짜 → 블록 열: 1행 날짜(12/7)로 맞춤 → 일부 날짜만 맡는 교대 가이드 지침서도 반영 (11/29)
  var hdr = sh.getRange(1, c0, 1, wid).getDisplayValues()[0].map(function (h) { var m = String(h).match(/(\d{1,2})\s*\/\s*(\d{1,2})/); return m ? (+m[1]) + '/' + (+m[2]) : ''; });
  var cols = days.map(function (d) { return hdr.indexOf((+String(d.d).slice(5, 7)) + '/' + (+String(d.d).slice(8, 10))); });
  if (cols.some(function (x) { return x < 0; })) { if (wid === n) cols = days.map(function (d, i) { return i; }); else return { ok: false, error: '블록 날짜와 지침서 날짜가 안 맞음 (블록 ' + wid + '칸 · 지침서 ' + n + '일)' }; }
  n = wid;
  var rng = sh.getRange(r0 + 2, c0, 18, n), dv = rng.getDisplayValues(), nt = rng.getNotes(); // 행: 0~6 일정 · 14 L · 15 L시간 · 16 D · 17 D시간
  var ov = chgGet_(slug), rt = rtGet_(slug) || {}, M = {}, pool = [], mpool = [];
  for (var c = 0; c < n; c++) { for (var r = 0; r < 7; r++) { var v0 = dv[r][c]; if (v0 && pool.indexOf(v0) < 0) pool.push(v0); } [14, 16].forEach(function (r2) { var v1 = dv[r2][c]; if (v1 && mpool.indexOf(v1) < 0) mpool.push(v1); }); }
  var claimed = {};
  days.forEach(function (d) { (d.items || []).forEach(function (it, i) { M[d.d + ':' + i] = it; if (mealKey_(it.text) || SH_SKIP_.test(it.text)) return; (it.sh || shTerms_(it.text, pool, SH_PLACE_, true)).forEach(function (v) { claimed[v] = 1; }); }); });
  var who = String((D.guide || {}).name || '가이드'), stamp = Utilities.formatDate(new Date(), 'Asia/Seoul', 'MM/dd HH:mm'), out = [], writes = [];
  function put(row, ci, w) { var cur = dv[row][ci]; if (cur === w) return; writes.push({ row: row, ci: ci, w: w, cur: cur }); }
  days.forEach(function (d, di) {
    var ci = cols[di];
    if (d.other && !d.unlock) return;
    var list = (ov && ov.days && ov.days[d.d]) || (d.items || []).map(function (it, i) { return { r: d.d + ':' + i }; });
    var changed = list.length !== (d.items || []).length || list.some(function (x, i) { return x.r !== d.d + ':' + i; });
    // 일정 칸
    var cur = []; for (var r = 0; r < 7; r++) cur.push(dv[r][ci]);
    var T = [];
    list.forEach(function (x) {
      var it = M[x.r]; if (!it || mealKey_(it.text) || x.rest) return; var moved = x.r.split(':')[0] !== d.d;
      if (SH_SKIP_.test(it.text)) return;
      var t = it.sh || shTerms_(it.text, pool, SH_PLACE_, !moved); if (!t.length && moved) t = [shShort_(it.text)];
      t.forEach(function (v) { if (T.indexOf(v) < 0) T.push(v); });
    });
    var curP = cur.filter(function (v) { return v && claimed[v]; });
    var need = changed ? curP.join('|') !== T.join('|') : curP.slice().sort().join('|') !== T.slice().sort().join('|');
    if (need) {
      // 12/17 대표: 콜밴·항공·시간·Sending 등 지침서 항목이 아닌 칸(섭외 칸)은 자리를 절대 옮기지 않음
      //  (예전: 관광지 수가 줄면 뒤 칸 '서울콜밴'이 앞으로 당겨져 값만 옮겨가고 노랑·예약 메모는 빈칸에 남음 — SEL/JT/FXP/181226 CC71·CC72)
      //  → 고정 칸은 제자리, 관광지는 나머지 칸(원래 관광지 칸·빈칸)에만 순서대로 채움
      var fi = -1; cur.forEach(function (v, k) { if (fi < 0 && v && claimed[v]) fi = k; });
      var fixed = {}; cur.forEach(function (v, k) { if (v && !claimed[v]) fixed[k] = 1; });
      var free = []; for (var k1 = 0; k1 < 7; k1++) if (!fixed[k1]) free.push(k1);
      var lastFix = -1; for (var k2 = 0; k2 < 7; k2++) if (fixed[k2] && (fi < 0 || k2 < fi)) lastFix = k2;
      var start = fi >= 0 ? fi : lastFix + 1;
      var slots = free.filter(function (k) { return k >= start; }).concat(free.filter(function (k) { return k < start; }));
      var ns = cur.slice();
      slots.forEach(function (k) { ns[k] = ''; });
      // 빈 칸이 하나도 없으면(7칸 모두 고정 칸) 일정 칸은 건드리지 않음 — 직접 고쳐야 함
      T.forEach(function (v, j) { if (!slots.length) return; if (j < slots.length) ns[slots[j]] = v; else { var ls = slots[slots.length - 1]; ns[ls] = ns[ls] + ' / ' + v; } });
      for (var k = 0; k < 7; k++) put(k, ci, ns[k]);
    }
    // 식사 칸
    [['l', 14, 15], ['d', 16, 17]].forEach(function (q) {
      var its = list.filter(function (x) { var it = M[x.r]; return it && mealKey_((x.rest && x.rest.text) || it.text) === q[0]; }); if (!its.length) return;
      var x = its[0], it = M[x.r], text = (x.rest && x.rest.text) || it.text, moved = !!x.rest || x.r.split(':')[0] !== d.d;
      var t = (!x.rest && it.sh) ? [it.sh[0]] : shTerms_(text, mpool, SH_MEAL_, !moved), want = t[0] || (moved ? mealName_(text) : null);
      if (want !== null) put(q[1], ci, want);
      var curT = dv[q[2]][ci], isT = curT === '' || /^\d{1,2}:\d\d$/.test(curT), eff = (x.tm !== undefined ? x.tm : '') || rt[x.r] || (moved && !x.rest ? (it.tm || '') : '');
      if (isT && eff && normTm_(eff) !== normTm_(curT)) put(q[2], ci, normTm_(eff) || eff);
      else if (isT && !eff && moved && curT) put(q[2], ci, '');
    });
  });
  writes.forEach(function (w) {
    var c = sh.getRange(r0 + 2 + w.row, c0 + w.ci), a1 = c.getA1Notation();
    out.push(a1 + ' ' + (w.cur || '∅') + ' → ' + (w.w || '∅'));
    if (dry) return;
    c.setValue(w.w); c.setFontFamily('Arial').setFontSize(6).setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    var note0 = String(nt[w.row][w.ci] || ''); c.setNote('[' + stamp + ' ' + who + ' 가이드 지침서 변경 · 대표 승인] 이전: ' + (w.cur || '(빈칸)') + (note0 ? '\n' + note0 : ''));
  });
  return { ok: true, cells: out.length, changes: out.slice(0, 40), dry: !!dry };
}
/* ── 일정 변경 승인 (11/29 대표): 가이드 적용 → 텔레그램 "기존 › 변경" + [✅ 승인 — 시트 반영] 버튼(이 웹앱 주소 ?shok=<슬러그>&t=<1회용>) → 누르면 shSync_ ── */
function tgEsc_(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function chgNames_(D, ov, d) {
  var M = {}; (D.days || []).forEach(function (x) { (x.items || []).forEach(function (it, i) { M[x.d + ':' + i] = it; }); });
  function nm(it, x) { x = x || {}; var text = (x.rest && x.rest.text) || it.text, k = mealKey_(text), tm = (x.tm !== undefined ? x.tm : it.tm) || ''; return k ? ((k === 'l' ? '점심 ' : '저녁 ') + mealName_(text) + (tm ? ' ' + tm : '')) : shShort_(text).slice(0, 16); }
  var base = (d.items || []).filter(function (it) { return !SH_SKIP_.test(it.text) || mealKey_(it.text); }).map(function (it) { return nm(it); });
  var list = (ov && ov.days && ov.days[d.d]) || null;
  var eff = list ? list.filter(function (x) { var it = M[x.r]; return it && (!SH_SKIP_.test(it.text) || mealKey_(it.text)); }).map(function (x) { return nm(M[x.r], x) + (x.note ? ' 📝' + String(x.note).slice(0, 30) : ''); }) : base;
  return { base: base, eff: eff };
}
function tgApi_(method, payload) {
  var P = PropertiesService.getScriptProperties(), tok = P.getProperty('TG_TOKEN'); if (!tok) return null;
  try { var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + tok + '/' + method, { method: 'post', payload: payload, muteHttpExceptions: true }); return JSON.parse(r.getContentText() || 'null'); } catch (e) { return null; }
}
/* 11/30 대표: 같은 변경이 3통씩 오고(가이드가 '적용'을 연달아 누름 — 저장에 5~9초), 마지막 메시지의 승인만 먹음 →
   ① 같은 내용(같은 변경 묶음)이 다시 오면 메시지를 새로 보내지 않음  ② 새 요청이 가면 앞 요청 메시지는 버튼을 떼고 "대체됨"으로 고침
   ③ 어느 요청의 승인 버튼을 눌러도(지난 것 포함, 최근 12개) 항상 "지금 지침서" 기준으로 반영  ④ 승인되면 그 메시지를 "✅ 승인됨"으로 고침 */
function chgAsk_(slug, D, ov, now) {
  var P = PropertiesService.getScriptProperties(), chat = P.getProperty('TG_CHAT');
  var g = (D.guide || {}), blocks = [];
  (D.days || []).forEach(function (d) { var x = chgNames_(D, ov, d); if (x.base.join('›') !== x.eff.join('›')) blocks.push('<b>' + tgEsc_(d.label || d.d) + '</b>\n기존: ' + tgEsc_(x.base.join(' › ')) + '\n변경: ' + tgEsc_(x.eff.join(' › '))); });
  var dry = null; try { dry = shSync_(slug, D, true); } catch (e) { dry = { ok: false, error: String(e) }; }
  var cells = dry && dry.ok ? dry.cells : 0, t = Utilities.getUuid().replace(/-/g, '').slice(0, 16), kb = [];
  var prev = null; try { prev = JSON.parse(P.getProperty('shpend:' + slug) || 'null'); } catch (e0) { }
  var sig = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify([ov ? ov.days : null, cells, dry && dry.ok ? dry.changes : (dry && dry.error)]), Utilities.Charset.UTF_8));
  // ① 같은 내용이 또 옴 (연달아 누름·다시 저장) → 새 메시지 없음, 기존 승인 버튼 그대로
  if (prev && prev.sig === sig && prev.mid) return { ok: !!(dry && dry.ok), cells: cells, error: dry && dry.error, pending: !!cells, dup: true };
  var head = '<b>' + tgEsc_(D.tripId) + '</b> · ' + tgEsc_(g.name || '') + ' 가이드';
  // ② 앞 요청 메시지는 버튼을 떼고 대체 표시
  if (prev && prev.mid && chat) tgApi_('editMessageText', { chat_id: chat, message_id: String(prev.mid), parse_mode: 'HTML', disable_web_page_preview: 'true', text: '⏭ <b>일정 변경 요청 (' + String(prev.at || '').slice(11) + ') — 아래 새 요청으로 대체됨</b>\n' + head });
  var ts = ((prev && prev.ts) || (prev && prev.t ? [prev.t] : [])).concat([t]).slice(-12);
  if (cells) kb.push([{ text: '✅ 승인 — 시트 반영 (' + cells + '칸)', url: EXEC_URL_ + '?shok=' + slug + '&t=' + t }]);
  kb.push([{ text: '📄 지침서 보기', url: 'https://arbatravelkorea.github.io/v/' + slug + '/?r=' + String(now).replace(/\D/g, '').slice(4) }]);
  var txt = '📅 <b>일정 변경 — 승인 요청</b> (' + String(now).slice(11) + ')\n' + head + '\n\n' +
    (!ov ? '↩ 원래 일정으로 되돌림\n' : blocks.length ? blocks.join('\n\n') + '\n' : '순서·시간 외 바뀐 일정 없음\n') +
    '\n' + (dry && dry.ok ? (cells ? '📋 시트에서 바뀔 칸 ' + cells + '개\n' + tgEsc_(dry.changes.slice(0, 16).join('\n')) + (cells > 16 ? '\n…' : '') + '\n\n지침서에는 이미 반영됐습니다. 승인하면 Schedule-Tour가 바뀝니다.' : '📋 시트는 바꿀 칸 없음 (이미 같음)') : '⚠️ 시트 자동 반영 불가: ' + tgEsc_(dry && dry.error) + ' — 직접 고쳐야 합니다');
  var mid = null;
  if (chat) { var r = tgApi_('sendMessage', { chat_id: chat, text: txt.slice(0, 3900), parse_mode: 'HTML', disable_web_page_preview: 'true', reply_markup: JSON.stringify({ inline_keyboard: kb }) }); mid = r && r.ok && r.result ? r.result.message_id : null; }
  P.setProperty('shpend:' + slug, JSON.stringify({ t: t, ts: ts, at: now, sig: sig, mid: mid, open: !!cells, head: head }));
  return { ok: !!(dry && dry.ok), cells: cells, error: dry && dry.error, pending: !!cells };
}
function shApprove_(slug, t) {
  slug = String(slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  function page(h) { return HtmlService.createHtmlOutput('<meta name="viewport" content="width=device-width,initial-scale=1"><div style="font:16px/1.6 -apple-system,sans-serif;padding:28px 20px;max-width:560px;margin:auto">' + h + '</div>').setTitle('ARBA 일정 변경 승인'); }
  var P = PropertiesService.getScriptProperties(), pend = null; try { pend = JSON.parse(P.getProperty('shpend:' + slug) || 'null'); } catch (e) { }
  var ts = pend ? (pend.ts || (pend.t ? [pend.t] : [])) : [];
  if (!pend || !t || ts.indexOf(String(t)) < 0) return page('<h3>지난 승인 링크입니다</h3><p>가이드가 다시 변경하면 새 승인 요청이 텔레그램으로 옵니다.</p>');
  var vj = voucherJson_(slug, 'ko'); if (!vj.ok) return page('<h3>지침서를 찾을 수 없습니다</h3>');
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    // ③ 어느 요청의 버튼이든 "지금 지침서" 기준으로 반영 (시트와 이미 같으면 0칸)
    var r; try { r = shSync_(slug, vj.data, false); } catch (err) { r = { ok: false, error: String(err) }; }
    if (!r.ok) return page('<h3>⚠️ 시트 반영 실패</h3><p>' + tgEsc_(r.error) + '</p><p>링크는 그대로 다시 누를 수 있습니다.</p>');
    var now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'), late = String(t) !== pend.t;
    if (!r.cells) return page('<h3>✅ 이미 시트에 반영되어 있습니다</h3><p><b>' + tgEsc_(vj.data.tripId) + '</b></p><p style="font-size:14px;color:#444">Schedule-Tour가 지금 지침서와 같습니다. 더 누르실 것이 없습니다.</p>');
    pend.open = false; pend.done = now; P.setProperty('shpend:' + slug, JSON.stringify(pend));
    var chat = P.getProperty('TG_CHAT');
    // ④ 마지막 요청 메시지를 "승인됨"으로 고침 (버튼 제거)
    if (pend.mid && chat) tgApi_('editMessageText', { chat_id: chat, message_id: String(pend.mid), parse_mode: 'HTML', disable_web_page_preview: 'true', text: '✅ <b>승인됨 — 시트 반영 ' + r.cells + '칸</b> (' + now.slice(11) + ')\n' + (pend.head || tgEsc_(vj.data.tripId)) + '\n\n' + tgEsc_(r.changes.slice(0, 16).join('\n')) });
    var log = []; try { log = JSON.parse(P.getProperty('chglog') || '[]'); } catch (x) { }
    log.push({ at: now, slug: slug, trip: vj.data.tripId || '', by: '대표 승인', reset: false, diff: ['✅ 시트 반영 ' + r.cells + '칸'].concat(r.changes.slice(0, 12)), warn: [], imp: false, sheet: r.cells });
    while (JSON.stringify(log).length > 8500 && log.length > 1) log.shift();
    P.setProperty('chglog', JSON.stringify(log));
    return page('<h3>✅ Schedule-Tour 반영 완료 — ' + r.cells + '칸</h3><p><b>' + tgEsc_(vj.data.tripId) + '</b></p>' + (late ? '<p style="font-size:14px;color:#B45309">이 버튼은 앞선 요청의 것이지만, <b>가이드의 가장 최근 변경 기준</b>으로 반영했습니다.</p>' : '') + '<p style="font-size:14px;color:#444">' + r.changes.map(tgEsc_).join('<br>') + '</p><p style="font-size:13px;color:#888">바뀐 칸마다 메모에 이전 값을 남겼습니다. 이 창은 닫으셔도 됩니다.</p>');
  } finally { lock.releaseLock(); }
}
/** 편집기에서 한 번 실행 → 시트 접근 권한 허용 (11/10) */
function shAuth() { Logger.log(SpreadsheetApp.openById(OPS_SS_).getName()); }

/* ── 첫 인사 경력 문구 자동 (대표 11/14: 변영미는 첫 투어인데 "before"로 나감 → 자동으로) ──
   지난 ARBA 투어 수 = max( Payment Tracking WHT 탭에서 가이드 이름이 있는 줄 수(이 Trip 제외),
                           Schedule-Tour에서 이 블록보다 왼쪽(앞 날짜) 블록 중 TG 칸에 이름이 있는 Trip 수 )
   0 → new · 1~4 → before · 5+ → many. 6시간 캐시. 실패하면 null → 렌더러는 JSON greet.exp 사용 */
var PAY_SS_ = '1U1EwIKML2u1nsmCHCKhs08ONSErgbWCBVLZ4gVEH_-M';
function gexp_(slug, D) {
  var g = (D && D.guide) || {}, name = String(g.name || '').trim(), trip = String((D && D.tripId) || '').trim();
  if (!/[가-힣]/.test(name)) { var k = voucherJson_(slug, 'ko'); if (k.ok) name = String(((k.data || {}).guide || {}).name || '').trim(); }
  if (!name || !trip) return null;
  var cache = CacheService.getScriptCache(), ck = 'gx:' + Utilities.base64EncodeWebSafe(name + '|' + trip).slice(0, 200), hit = cache.get(ck);
  if (hit) return JSON.parse(hit);
  var nW = 0, nS = 0;
  try {
    var w = SpreadsheetApp.openById(PAY_SS_).getSheetByName('WHT');
    if (w) { var wv = w.getDataRange().getDisplayValues(), trips = {};
      wv.forEach(function (row) { if (row.some(function (x) { return String(x).trim() === name; }) && !row.some(function (x) { return String(x).indexOf(trip) >= 0; })) { var key = row.filter(function (x) { return /\d{6}|\/JT\/|_/.test(String(x)); })[0] || row.join('|'); trips[key] = 1; } });
      nW = Object.keys(trips).length; }
  } catch (e1) { }
  try {
    var sh = SpreadsheetApp.openById(OPS_SS_).getSheets().filter(function (x) { return x.getSheetId() === OPS_GID_; })[0];
    var v = sh.getDataRange().getDisplayValues(), cur = -1, seen = {};
    for (var r0 = 3; r0 < v.length && cur < 0; r0 += 20) for (var c = 0; c < v[r0].length; c++) { var t0 = String(v[r0][c]); if (t0 === trip || t0.indexOf(trip + ' ·') === 0) { cur = c; break; } }
    for (var r = 3; r + 11 < v.length; r += 20) {
      var tg = v[r + 11], tt = v[r];
      for (var cc = 0; cc < tg.length && (cur < 0 || cc < cur); cc++) {
        if (String(tg[cc]).trim() !== name) continue;
        for (var k2 = cc; k2 >= 0; k2--) { var t = String(tt[k2]).trim(); if (t) { t = t.split(' · ')[0]; if (t !== trip) seen[t] = 1; break; } }
      }
    }
    nS = Object.keys(seen).length;
  } catch (e2) { }
  var n = Math.max(nW, nS), r2 = { n: n, w: nW, s: nS, exp: n === 0 ? 'new' : n < 5 ? 'before' : 'many' };
  cache.put(ck, JSON.stringify(r2), 21600);
  return r2;
}

// ✉️ 비발디 여행사 확인증 — 회사 메일로 바로 발송 (대표 2026-11-29: 매표소가 종이를 요구할 때 가이드가 버튼 한 번으로)
// 가이드 본인 확인 = 지침서 가이드 휴대폰 뒤 4자리(일정 변경과 같음) · 비발디 일정이 있는 지침서만 · 지침서당 하루 5통 · 회사로 숨은 사본
var VIV_BCC_ = 'korea@arbatravel.com';
function vivMail_(b) {
  var slug = String(b.slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  var vj = voucherJson_(slug, 'ko'); if (!vj.ok) return { ok: false, error: 'voucher' };
  var D = vj.data || {}, g = D.guide || {}, ph = String(g.phone || '').replace(/\D/g, '');
  if (!ph || String(b.pin || '').replace(/\D/g, '') !== ph.slice(-4)) return { ok: false, error: 'pin' };
  var to = String(b.to || '').trim();
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(to) || to.length > 120) return { ok: false, error: 'to' };
  var date = String(b.date || ''), day = (D.days || []).filter(function (x) { return x.d === date; })[0];
  var has = day && (day.items || []).some(function (it) { return /비발디|vivaldi|스노위|snowy|스키/i.test(String(it.text || '')); });
  if (!has) return { ok: false, error: 'date' };
  var m = String(b.png || '').match(/^data:image\/png;base64,([A-Za-z0-9+\/=]+)$/);
  if (!m || m[1].length > 2000000) return { ok: false, error: 'png' };
  var ski = parseInt(b.ski, 10) || 0, snow = parseInt(b.snow, 10) || 0; if (ski < 0 || snow < 0 || ski + snow < 1 || ski + snow > 400) return { ok: false, error: 'pax' };
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var P = PropertiesService.getScriptProperties(), k = 'vm:' + slug + ':' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd'), cnt = parseInt(P.getProperty(k), 10) || 0;
    if (cnt >= 5) return { ok: false, error: 'limit' };
    var dl = date.replace(/-/g, '.'), blob = Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/png', 'ARBA_Vivaldi_' + date + '.png');
    var esc = function (t) { return String(t || '').replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    var rows = [['Booking No.', '57071300'], ['여행사', '아르바트래블 (ARBA Travel Korea) · 대표 문병준 010-9744-4574'], ['방문일', dl], ['가이드', esc(g.name) + ' ' + esc(g.phone)], ['인원', '스키(렌탈+무빙워크) ' + ski + '명 · 스노위랜드 ' + snow + '명']];
    var html = '<p>안녕하세요, 아르바트래블입니다.<br>비발디파크 인바운드 여행사 확인증을 보내드립니다. (첨부 파일)</p><table cellpadding="6" style="border-collapse:collapse;font-size:14px">' +
      rows.map(function (r) { return '<tr><td style="border:1px solid #ccc;background:#f6f6f6"><b>' + r[0] + '</b></td><td style="border:1px solid #ccc">' + r[1] + '</td></tr>'; }).join('') +
      '</table><p>확인이 필요하시면 대표 문병준 010-9744-4574 로 연락 부탁드립니다.<br>감사합니다.</p><p style="color:#888;font-size:12px">ARBA Travel Korea · korea@arbatravel.com</p>';
    MailApp.sendEmail({ to: to, bcc: VIV_BCC_, replyTo: VIV_BCC_, name: 'ARBA Travel Korea', subject: '[아르바트래블] 비발디파크 인바운드 여행사 확인증 · ' + dl + ' · Booking No. 57071300', htmlBody: html, attachments: [blob] });
    P.setProperty(k, String(cnt + 1));
    return { ok: true, left: 4 - cnt };
  } finally { lock.releaseLock(); }
}
// 편집기에서 한 번 실행 → 메일 발송 권한 승인 (대표가 직접). 실제 메일은 보내지 않음
function vivMailAuth() { return MailApp.getRemainingDailyQuota(); }

// ── 농장(윤기네) 정산 입력 페이지 /p/<slug>/ (2026-12-06) — ?farm=day|send&k=<번호>. 단가·가이드 전화는 번호가 맞을 때만 내려줌 ──
var FARM_OB_SS_ = '';   // 봇 OUTBOX(비즈카톡 대기열)가 있는 시트
var FARM_ROOMS_ = {};   // 값은 Apps Script 편집기에만 (공개 저장소에 올리지 않음)
var FARM_RATES_ = [], FARM_SALE_ = 0;   // 값은 Apps Script 편집기에만 (공개 저장소에 올리지 않음)
function farmAuth_(k) {
  var C = CacheService.getScriptCache(), n = Number(C.get('farm:fail') || 0);
  if (n >= 8) return 'locked';
  var pin = PropertiesService.getScriptProperties().getProperty('FARM_PIN');
  if (pin && String(k) === pin) return 'ok';
  C.put('farm:fail', String(n + 1), 600); return 'bad';
}
function farmDay_(d, re) {
  var noTm = !!re; re = re || /strawberry|딸기/i;
  var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return [];
  var ss = SpreadsheetApp.openById(OPS_SS_), sh = ss.getSheets().filter(function (x) { return x.getSheetId() === OPS_GID_; })[0];
  var want = (+m[2]) + '/' + (+m[3]), hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0], c = -1;
  for (var i = 0; i < hdr.length; i++) { var h = String(hdr[i]).match(/(\d{1,2})\s*\/\s*(\d{1,2})/); if (h && (+h[1]) + '/' + (+h[2]) === want) { c = i + 1; break; } }
  if (c < 0) return [];
  var last = sh.getLastRow(), col = sh.getRange(1, c, last, 1).getDisplayValues(), out = [], tg = null;
  for (var r0 = 4; r0 + 11 <= last; r0 += 20) {
    var hit = false; for (var r = r0 + 2; r <= r0 + 8; r++) if (re.test(col[r - 1][0])) hit = true;
    if (!hit) continue;
    var c1 = Math.max(1, c - 9), row = sh.getRange(r0, c1, 1, c - c1 + 1).getDisplayValues()[0], tc = -1;
    for (var j = row.length - 1; j >= 0; j--) if (row[j]) { tc = c1 + j; break; }
    if (tc < 0) continue;
    var mr = sh.getRange(r0, tc).getMergedRanges(), wid = mr.length ? mr[0].getNumColumns() : 1;
    if (tc + wid - 1 < c) continue;
    var title = String(sh.getRange(r0, tc).getDisplayValue()), pm = title.match(/(\d+)\s*Pax(?:\s*\+\s*(\d+)\s*TL)?/i);
    var guide = String(col[r0 + 10][0]).trim(), s1 = String(col[r0 + 1][0]).trim(), s2 = String(col[r0 + 2][0]).trim();
    var arr = /^[A-Z0-9]{2}\d{2,4}$/.test(s1) && /^\d{1,2}:\d{2}$/.test(s2) ? s1 + ' ' + (s2.length < 5 ? '0' + s2 : s2) + ' 공항 도착' : '';
    var phone = '';
    if (guide) {
      if (!tg) { var ts = ss.getSheetByName('List-TG'), top = ts.getRange(1, 1, 6, ts.getLastColumn()).getDisplayValues(), hi = 0; for (var q = 0; q < top.length; q++) if (top[q].indexOf('Name') >= 0 && top[q].indexOf('Contact') >= 0) { hi = q; break; }
        var iN = top[hi].indexOf('Name') + 1, iC = top[hi].indexOf('Contact') + 1, n = ts.getLastRow();
        tg = { names: iN ? ts.getRange(1, iN, n, 1).getDisplayValues() : [], tels: iC ? ts.getRange(1, iC, n, 1).getDisplayValues() : [] }; }
      for (var k = 0; k < tg.names.length; k++) if (String(tg.names[k][0]).trim() === guide) { phone = String(tg.tels[k][0]).replace(/[^0-9+]/g, ''); break; }
    }
    var tid = title.split(' · ')[0].trim();
    var o = { trip: tid, tm: noTm ? '' : farmTm_(tid, d), guide: guide, phone: phone, pax: pm ? +pm[1] : 0, tl: pm && pm[2] ? +pm[2] : 0, arr: arr };
    if (noTm) o.pre = skiPre_(sh.getRange(r0 + 2, c, 7, 1).getNotes());
    out.push(o);
  }
  return out;
}
function farmSend_(raw) {
  var b = JSON.parse(raw), d = String(b.d || ''), day = farmDay_(d), res = [], dm = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dm) return { ok: false, error: 'date' };
  var dd = new Date(+dm[1], +dm[2] - 1, +dm[3]), ds = (+dm[2]) + '/' + (+dm[3]) + '(' + '일월화수목금토'.charAt(dd.getDay()) + ')', ymd = dm[1] + dm[2] + dm[3];
  var ss = SpreadsheetApp.openById(FARM_OB_SS_), ob = ss.getSheetByName('OUTBOX'), lg = ss.getSheetByName('FARM_LOG');
  if (!lg) { lg = ss.insertSheet('FARM_LOG'); lg.getRange(1, 1, 1, 11).setValues([['등록', '날짜', '가이드', 'Trip', '체험 인원', '체험비', '체험 수수료', '딸기', '잼', '판매 수수료', '가이드 확인 대기열']]).setFontWeight('bold'); lg.setFrozenRows(1); }
  var keys = ob && ob.getLastRow() > 1 ? ob.getRange(2, 8, ob.getLastRow() - 1, 3).getValues() : [];
  var num = function (x) { x = parseInt(x, 10); return x > 0 && x < 1000 ? x : 0; }, won = function (x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  (b.teams || []).slice(0, 12).forEach(function (t) {
    var name = String(t.guide || '').trim().slice(0, 20), known = day.filter(function (x) { return x.guide === name; })[0];
    var rate = FARM_RATES_[t.r === 1 ? 1 : 0], pax = num(t.pax), sb = num(t.sb), jam = num(t.jam), n = sb + jam, q = '';
    if (!name) return;
    if (known && ob) {
      var room = FARM_ROOMS_[name] || '', key = [room || name, known.trip, '딸기판매확인', ymd].join('|');
      var dup = keys.some(function (r) { return r[0] === key && ['queued', 'sending', 'sent', 'blocked'].indexOf(String(r[2])) >= 0; });
      if (dup) q = '이미 등록됨';
      else {
        var line = n ? '■ ' + [sb ? '딸기 ' + sb + '개' : '', jam ? '딸기잼 ' + jam + '개' : ''].filter(String).join(' + ') + (sb && jam ? ' = ' + n + '개' : '') + ' × ' + won(FARM_SALE_) + '원 = 판매 수수료 ' + won(n * FARM_SALE_) + '원' : '■ 딸기·딸기잼 판매 없음 (판매 수수료 없음)';
        var text = '안녕하세요 ' + name + ' 가이드님 😊\n' + ds + ' 윤기네 딸기농장 판매 내역을 농장에서 받아 확인차 연락드립니다.\n' + line + '\n가이드님이 알고 계신 내용과 같은지, 다른 점이 있으면 알려주세요 🙏';
        var id = Utilities.formatDate(new Date(), 'Asia/Seoul', 'MMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
        ob.appendRow([id, new Date(), 'kakao', room, name, known.trip, '딸기판매확인', key, text, 'queued', '농장페이지', '', room ? '' : '방 번호 없음 — 방 찾아서 발송']);
        q = id;
      }
    } else q = known ? 'OUTBOX 없음' : '시트에 없는 가이드 — 확인 필요';
    lg.appendRow([new Date(), d, name, known ? known.trip : '', pax, rate.p, pax * rate.c, sb, jam, n * FARM_SALE_, q]);
    res.push({ guide: name, q: q });
  });
  return { ok: true, res: res };
}
function farmWeb_(p) {
  var P = PropertiesService.getScriptProperties();
  if (p.farm === 'setpin') { if (P.getProperty('FARM_PIN') || !/^\d{4}$/.test(String(p.v))) return { ok: false, error: 'no' }; P.setProperty('FARM_PIN', String(p.v)); return { ok: true }; }
  var a = farmAuth_(p.k); if (a !== 'ok') return { ok: false, error: a };
  try {
    if (p.farm === 'day') return { ok: true, rates: FARM_RATES_, sale: FARM_SALE_, teams: farmDay_(p.d) };
    if (p.farm === 'send') return farmSend_(p.p);
    if (p.farm === 'cal') return { ok: true, days: farmCal_(p.from, p.n) };
  } catch (err) { return { ok: false, error: String(err) }; }
  return { ok: false, error: 'unknown' };
}

// 딸기농장 도착 예정 시간 = 가이드가 지침서 문자 버튼에서 넣은 시간 (rt:<슬러그>)
function farmTm_(trip, d) {
  try {
    var pre = (/^\d{17}/.test(trip) ? 'PT-' + trip.slice(0, 17) : trip.replace(/\//g, '-')) + '-', keys = PropertiesService.getScriptProperties().getKeys(), best = '';
    keys.forEach(function (k) { if (k.indexOf('rt:' + pre) !== 0) return; var slug = k.slice(3), o = rtGet_(slug) || {}, vj = null;
      Object.keys(o).forEach(function (r) { if (r.indexOf(d + ':') !== 0) return; vj = vj || voucherJson_(slug, 'ko'); if (!vj.ok) return;
        var day = (vj.data.days || []).filter(function (x) { return x.d === d; })[0], it = day && (day.items || [])[+r.split(':')[1]];
        if (it && /딸기|strawberr/i.test(String(it.text))) best = o[r]; }); });
    return best;
  } catch (e) { return ''; }
}

// 방문 예정 한눈에: ?farm=cal&k=&from=YYYY-MM-DD&n=35 → 딸기농장 일정이 있는 날짜별 팀 (전화번호 없음). 5분 캐시
function farmCal_(from, n, re, tag) {
  re = re || /strawberry|딸기/i;
  var m = String(from || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return [];
  n = Math.min(Math.max(parseInt(n, 10) || 35, 1), 62);
  var C = CacheService.getScriptCache(), ck = (tag || 'farm') + ':cal:' + from + ':' + n, hit = C.get(ck); if (hit) return JSON.parse(hit);
  var ss = SpreadsheetApp.openById(OPS_SS_), sh = ss.getSheets().filter(function (x) { return x.getSheetId() === OPS_GID_; })[0];
  var want = (+m[2]) + '/' + (+m[3]), lc = sh.getLastColumn(), hdr = sh.getRange(1, 1, 1, lc).getDisplayValues()[0], c = -1;
  for (var i = 0; i < hdr.length; i++) { var h = String(hdr[i]).match(/(\d{1,2})\s*\/\s*(\d{1,2})/); if (h && (+h[1]) + '/' + (+h[2]) === want) { c = i + 1; break; } }
  if (c < 0) return [];
  var L = 12, c1 = Math.max(1, c - L), off = c - c1, w = Math.min(n, lc - c + 1), last = sh.getLastRow(), g = sh.getRange(1, c1, last, off + w).getDisplayValues(), out = [];
  var keys = PropertiesService.getScriptProperties().getKeys().filter(function (k) { return k.indexOf('rt:') === 0; });
  for (var j = 0; j < w; j++) {
    var x = off + j, dt = new Date(+m[1], +m[2] - 1, +m[3] + j), d = Utilities.formatDate(dt, 'Asia/Seoul', 'yyyy-MM-dd'), teams = [], by = {};
    for (var r0 = 4; r0 + 11 <= last; r0 += 20) {
      var hitS = false; for (var r = r0 + 2; r <= r0 + 8; r++) if (re.test(g[r - 1][x])) hitS = true;
      if (!hitS) continue;
      var title = ''; for (var q = x; q >= 0; q--) if (g[r0 - 1][q]) { title = g[r0 - 1][q]; break; }
      if (!title) continue;
      var pm = title.match(/(\d+)\s*Pax(?:\s*\+\s*(\d+)\s*TL)?/i), tid = title.split(' · ')[0].trim(), guide = String(g[r0 + 10][x]).trim(), book = (pm ? +pm[1] : 0) + (pm && pm[2] ? +pm[2] : 0);
      var dc = (tid.match(/(\d{6})(?:\/[A-Z0-9]+)?$/) || [])[1] || tid;
      if (!guide && by[dc]) { by[dc].book += book; if (tag) { var NT; if (!NT) NT = sh.getRange(1, c1, last, off + w).getNotes(); var pm2 = []; for (var r2 = r0 + 2; r2 <= r0 + 8; r2++) pm2.push([NT[r2 - 1][x]]); var p2 = skiPre_(pm2); if (p2 != null) by[dc].pre = (by[dc].pre || 0) + p2; } continue; }
      var pre = (/^\d{17}/.test(tid) ? 'PT-' + tid.slice(0, 17) : tid.replace(/\//g, '-')) + '-', tm = '';
      if (!tag && keys.some(function (k) { return k.indexOf('rt:' + pre) === 0; })) tm = farmTm_(tid, d);
      var o = { guide: guide, book: book, tm: tm };
      if (tag) { var NT; if (!NT) NT = sh.getRange(1, c1, last, off + w).getNotes(); var pn = []; for (var rr = r0 + 2; rr <= r0 + 8; rr++) pn.push([NT[rr - 1][x]]); o.pre = skiPre_(pn); }
      if (guide && !by[dc]) by[dc] = o; teams.push(o);
    }
    if (teams.length) out.push({ d: d, teams: teams });
  }
  C.put(ck, JSON.stringify(out), 300);
  return out;
}

// ── 강산스키 정산 입력 페이지 /p/<slug>/ (2026-12-15) — ?ski=day|send|cal&k=<번호>. 수수료 단가·가이드 전화는 번호가 맞을 때만 내려줌 ──
var SKI_RE_ = /vivaldi|비발디|스키|snowy|스노위|(^|[^a-z])ski/i;
// grp: card = 가이드 법인카드 결제(스키 패키지 손님) · direct = 손님이 카운터에서 직접 렌탈 · sale = 판매 물품. c = 회사로 입금되는 수수료(1개). g = 그중 가이드 몫
var SKI_ITEMS_ = [];   // 값은 Apps Script 편집기에만 (공개 저장소에 올리지 않음)
var SKI_SHOP_ROOM_ = '';   // 강산스키 비즈카톡 방 번호 — 편집기에만
function skiAuth_(k) {
  var C = CacheService.getScriptCache(), n = Number(C.get('ski:fail') || 0);
  if (n >= 8) return 'locked';
  var pin = PropertiesService.getScriptProperties().getProperty('SKI_PIN');
  if (pin && String(k) === pin) return 'ok';
  C.put('ski:fail', String(n + 1), 600); return 'bad';
}
function skiPre_(notes) {
  for (var i = 0; i < notes.length; i++) { var m = String(notes[i][0] || '').match(/스키\s*사전\s*(?:신청\s*)?(\d+)\s*명/); if (m) return +m[1]; }
  return null;
}
function skiSend_(raw) {
  var b = JSON.parse(raw), d = String(b.d || ''), dm = d.match(/^(\d{4})-(\d{2})-(\d{2})$/), res = [];
  if (!dm) return { ok: false, error: 'date' };
  var day = farmDay_(d, SKI_RE_);
  var dd = new Date(+dm[1], +dm[2] - 1, +dm[3]), ds = (+dm[2]) + '/' + (+dm[3]) + '(' + '일월화수목금토'.charAt(dd.getDay()) + ')', ymd = dm[1] + dm[2] + dm[3];
  var ss = SpreadsheetApp.openById(FARM_OB_SS_), ob = ss.getSheetByName('OUTBOX'), lg = ss.getSheetByName('SKI_LOG');
  var head = ['등록', '날짜', '가이드', 'Trip'].concat(SKI_ITEMS_.map(function (it) { return it.log; })).concat(['그 밖의 품목', '그 밖의 품목 수수료', '렌탈 수수료', '판매 수수료', '입금 합계', '사전 신청', '현장 신청 스키복', '가이드 몫(현장 스키복·바지 + 판매)', '가이드 확인 대기열', '판매 신청서 사진', '가이드 입력 대조']);
  if (!lg) { lg = ss.insertSheet('SKI_LOG'); lg.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); lg.setFrozenRows(1); }
  else {
    // 12/23 품목이 늘면 그 자리에 열을 넣어 옛 줄이 밀리지 않게
    var hd0 = lg.getRange(1, 1, 1, lg.getLastColumn()).getValues()[0];
    head.forEach(function (h, i) { if (hd0.indexOf(h) >= 0) return; if (i < hd0.length) lg.insertColumnBefore(i + 1); hd0.splice(i, 0, h); });
    lg.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  }
  var keys = ob && ob.getLastRow() > 1 ? ob.getRange(2, 8, ob.getLastRow() - 1, 3).getValues() : [];
  var num = function (x) { x = parseInt(x, 10); return x > 0 && x < 1000 ? x : 0; }, won = function (x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var dcOf = function (s) { return (String(s).match(/(\d{6})(?:\/[A-Z0-9]+)?$/) || [])[1] || String(s); };
  var gr = (SKI_ITEMS_.filter(function (it) { return it.k === 'ds'; })[0] || {}).g || 0;
  // 12/20 대표: 스키복 하의(바지)만 직접 렌탈 — 판매가 15,000 · 회사 6,500 + 가이드 6,000 (k 'dp')
  var gpr = (SKI_ITEMS_.filter(function (it) { return it.k === 'dp'; })[0] || {}).g || 0;
  var diffAll = [];
  (b.teams || []).slice(0, 12).forEach(function (t) {
    var name = String(t.guide || '').trim().slice(0, 20); if (!name) return;
    var known = day.filter(function (x) { return x.guide === name; })[0], q = t.q || {}, cnt = {}, rent = 0, sale = 0, gsale = 0, saleTxt = [], cardTxt = [];
    SKI_ITEMS_.forEach(function (it) { var v = num(q[it.k]); cnt[it.k] = v; if (!v) return;
      if (it.grp === 'sale') { sale += v * it.c; gsale += v * (it.g || 0); saleTxt.push(it.n + ' ' + v + '개'); }
      else { rent += v * it.c; if (it.grp === 'card') cardTxt.push(it.n + ' ' + v + '명'); } });
    var xn = String(t.xn || '').replace(/[\r\n]+/g, ' ').slice(0, 80), xa = parseInt(t.xa, 10); xa = xa > 0 && xa < 5000000 ? xa : 0;
    // 사전 신청 인원 = Schedule-Tour 비발디 칸 메모 "스키 사전 N명" (같은 날짜 합류 팀 포함). 메모가 없으면 null → 현장 인원을 가이드에게 물음
    var pre = null;
    if (known) { pre = known.pre; day.forEach(function (x) { if (!x.guide && x.pre != null && dcOf(x.trip) === dcOf(known.trip)) pre = (pre || 0) + x.pre; }); }
    var cs = cnt.cs || 0, dsN = cnt.ds || 0, onCard = pre == null ? null : Math.max(0, cs - pre), onN = pre == null ? dsN : onCard + dsN, gsuit = onN * gr, dpN = cnt.dp || 0, gpants = dpN * gpr, qd = '';
    // 12/22 대표: 고급 장갑 5개 매장 입력 누락 사고 → ① 판매 신청서 사진 ② 가이드가 따로 보낸 수량과 자동 대조 ③ 0개 품목까지 표시
    var photo = /^[A-Za-z0-9_-]{20,}$/.test(String(t.photo || '')) ? 'https://drive.google.com/file/d/' + t.photo + '/view' : '';
    var gEnt = null, gDiff = null; try { gEnt = skiGuideLast_(ss, d, name); if (gEnt) gDiff = skiDiff_(cnt, gEnt.q); } catch (ge) { }
    var cmp = !gEnt ? '가이드 입력 없음' : gDiff.length ? '다름: ' + gDiff.join(' / ') : '같음';
    if (gDiff && gDiff.length) { diffAll.push((known ? known.trip + ' ' : '') + name + ' — ' + gDiff.join(' / ')); t._diff = gDiff; }
    if (known && ob) {
      var room = FARM_ROOMS_[name] || '', key0 = [room || name, known.trip, '스키판매확인', ymd].join('|');
      var prev = keys.filter(function (r) { return String(r[0]).indexOf(key0) === 0 && ['queued', 'sending', 'sent', 'blocked'].indexOf(String(r[2])) >= 0; });
      var key = prev.length ? key0 + '-' + (prev.length + 1) : key0;
      {
        var L = ['안녕하세요 ' + name + ' 가이드님 😊', ds + ' 강산스키 내역을 매장에서 받아 확인차 연락드립니다.' + (prev.length ? ' (매장 수정본)' : '')];
        if (cardTxt.length) L.push('■ 법인카드 결제: ' + cardTxt.join(' · ') + (pre != null ? ' (사전 신청 ' + pre + '명)' : ''));
        if (pre != null) L.push(onN ? '■ 스키복 현장 신청 ' + onN + '명 × ' + won(gr) + '원 = ' + won(gsuit) + '원' + (onCard && dsN ? ' (가이드님께 신청 ' + onCard + '명 + 손님이 매장에서 직접 ' + dsN + '명)' : onCard ? ' (가이드님께 신청)' : ' (손님이 매장에서 직접 렌탈)') : '■ 스키복 현장 신청 없음');
        else L.push(dsN ? '■ 손님이 직접 빌린 스키복 ' + dsN + '명 × ' + won(gr) + '원 = ' + won(gsuit) + '원' : '■ 손님이 직접 빌린 스키복 없음');
        if (dpN) L.push('■ 손님이 직접 빌린 스키 바지(하의만) ' + dpN + '명 × ' + won(gpr) + '원 = ' + won(gpants) + '원');
        L.push('■ 판매 커미션 품목 — 매장 입력 수량 (0개도 표시)');
        SKI_GKEYS_.forEach(function (k) { var it = skiItem_(k); if (it) L.push('   · ' + it.n + ' ' + (cnt[k] || 0) + (it.grp === 'sale' ? '개' : '명')); });
        L.push(saleTxt.length ? '→ 판매 수수료 ' + won(gsale) + '원' : '→ 장갑 등 판매 없음 (판매 수수료 없음)');
        // 12/23 대표: 바이저 헬멧·고글이 확인 글에서 빠지던 것 — 수량만 표시, 회사 수수료는 넣지 않음
        var ext = SKI_ITEMS_.filter(function (it) { return it.grp === 'extra' && cnt[it.k]; });
        if (ext.length) { L.push('■ 추가 렌탈 (판매 커미션 없음)'); ext.forEach(function (it) { L.push('   · ' + it.n + ' ' + cnt[it.k] + '개'); }); }
        if (pre == null) L.push('현장에서 스키 풀세트를 신청하신 손님이 있었다면 인원도 함께 알려주세요.');
        if (gEnt && !gDiff.length) L.push('✅ 가이드님이 보내주신 수량과 같습니다.');
        else if (gEnt) L.push('⚠ 가이드님이 보내주신 수량과 다른 품목: ' + gDiff.join(' / ') + ' — 매장 판매 신청서를 한 번 더 확인해 주세요.');
        else L.push('가이드님이 직접 센 수량은 비발디 페이지의 「강산스키 판매 수량 보내기」로 보내 주세요.');
        L.push('0개로 표시된 품목 중 실제로 판 것이 있거나, 다른 점이 있으면 알려주세요 🙏');
        var body1 = L.join('\n'), same = prev.some(function (r) { return String(r[1]).replace(' (매장 수정본)', '') === body1.replace(' (매장 수정본)', ''); });
        if (same) qd = '이미 등록됨';
        else {
          var id = Utilities.formatDate(new Date(), 'Asia/Seoul', 'MMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
          ob.appendRow([id, new Date(), 'kakao', room, name, known.trip, '스키판매확인', key, body1, 'queued', '스키샵페이지', '', room ? '' : '방 번호 없음 — 방 찾아서 발송']);
          qd = id;
        }
      }
    } else qd = known ? 'OUTBOX 없음' : '시트에 없는 가이드 — 확인 필요';
    lg.appendRow([new Date(), d, name, known ? known.trip : ''].concat(SKI_ITEMS_.map(function (it) { return cnt[it.k]; })).concat([xn, xa, rent, sale, rent + sale + xa, pre == null ? '메모 없음' : pre, pre == null ? '확인 필요 (직접 ' + dsN + ')' : onN, gsuit + gpants + gsale, qd, photo || '사진 없음', cmp]));
    res.push({ guide: name, q: qd, cmp: cmp });
  });
  // 12/22 대표: 매장이 채팅방에 붙여넣지 않아도 정산 내역이 강산스키 방으로 가게 — 서버가 OUTBOX에 넣음 (카톡 받은편지함 작업이 09~21시 발송)
  try { if (ob && SKI_SHOP_ROOM_) {
    var S = ['이사님 안녕하세요, 아르바트래블코리아입니다.', ds + ' 강산스키 정산 내역 잘 받았습니다.'], tA = 0, k2 = 0;
    var tel = function (x) { x = String(x || ''); return x.length === 11 ? x.slice(0, 3) + '-' + x.slice(3, 7) + '-' + x.slice(7) : x; };
    (b.teams || []).slice(0, 12).forEach(function (t) {
      var name = String(t.guide || '').trim().slice(0, 20), q = t.q || {}, lines = [], sub = 0; if (!name) return;
      SKI_ITEMS_.forEach(function (it) { var v = num(q[it.k]); if (!v) return; sub += v * it.c; lines.push('   · ' + it.n + ' ' + v + ' × ' + won(it.c) + ' = ' + won(v * it.c)); });
      var xa = parseInt(t.xa, 10); xa = xa > 0 && xa < 5000000 ? xa : 0;
      if (xa) { sub += xa; lines.push('   · 그 밖의 품목: ' + String(t.xn || '-').replace(/[\r\n]+/g, ' ').slice(0, 80) + ' → ' + won(xa)); }
      if (!sub) return; k2++; tA += sub;
      var kn = day.filter(function (x) { return x.guide === name; })[0];
      S.push(''); S.push(k2 + ') ' + (kn ? kn.trip + ' · ' : '') + '가이드: ' + name + (kn && kn.phone ? ' ' + tel(kn.phone) : ''));
      lines.forEach(function (x) { S.push(x); }); S.push('   소계 ' + won(sub) + '원');
      if (t._diff && t._diff.length) S.push('   ⚠ 가이드가 센 수량과 다른 품목: ' + t._diff.join(' / ') + ' — 판매 신청서 확인 부탁드립니다');
    });
    if (k2) {
      S.push(''); S.push('▶ 오늘 입금액 ' + won(tA) + '원'); S.push('입금은 등록된 계좌로 당일 부탁드립니다. 다른 점이 있으면 알려주세요 🙏');
      var base2 = [SKI_SHOP_ROOM_, ds + ' 비발디', '스키정산확인', ymd].join('|'), n2 = keys.filter(function (r) { return String(r[0]).indexOf(base2) === 0; }).length;
      var id2 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'MMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
      ob.appendRow([id2, new Date(), 'kakao', SKI_SHOP_ROOM_, '한진 이사님 강산스키', ds + ' 비발디', '스키정산확인', base2 + (n2 ? '-' + (n2 + 1) : ''), S.join('\n'), 'queued', '스키샵페이지', '', n2 ? '같은 날 다시 보냄 (수정본)' : '']);
      res.push({ shop: id2 });
    }
  } } catch (e2) { res.push({ shop: 'error ' + e2 }); }
  if (diffAll.length) skiTg_('⚠️ 강산스키 ' + ds + ' 매장 입력 ↔ 가이드 수량 다름\n' + diffAll.join('\n') + '\n→ 커미션 등록 보류, 판매 신청서 사진 확인');
  return { ok: true, res: res };
}
function skiWeb_(p) {
  var P = PropertiesService.getScriptProperties();
  if (p.ski === 'setpin') { if (P.getProperty('SKI_PIN') || !/^\d{4}$/.test(String(p.v))) return { ok: false, error: 'no' }; P.setProperty('SKI_PIN', String(p.v)); return { ok: true }; }
  if (p.ski === 'paid') return skiPaid_(p);
  var a = skiAuth_(p.k); if (a !== 'ok') return { ok: false, error: a };
  try {
    if (p.ski === 'day') return { ok: true, items: SKI_ITEMS_.map(function (it) { return { k: it.k, n: it.n, grp: it.grp, c: it.c, u: it.u || '' }; }), teams: farmDay_(p.d, SKI_RE_) };
    if (p.ski === 'send') return skiSend_(p.p);
    if (p.ski === 'cal') return { ok: true, days: farmCal_(p.from, p.n, SKI_RE_, 'ski') };
  } catch (err) { return { ok: false, error: String(err) }; }
  return { ok: false, error: 'unknown' };
}

// ── 강산스키 누락 방지 (2026-12-22 대표 지시 — SEL/JT/FXP/181226 고급 장갑 5개 매장 입력 누락 사고) ──
// ① 매장: 팀마다 판매 신청서 사진 필수 (act skiphoto → Drive 'ATK_강산스키_판매신청서') · SKI_LOG '판매 신청서 사진' 칸
// ② 가이드: 비발디 페이지에서 직접 센 수량을 따로 보냄 (act skig → SKI_GUIDE 탭) → 매장 입력과 자동 대조, 다르면 대표 텔레그램
// ③ 가이드 확인 메시지에 0개 품목까지 표시 (skiSend_)
// ④ 입금 대조: skiPayCheck (매일 21시 트리거, skiPayInstall 한 번 실행) → 지난 날짜 입금 확인 안 된 금액을 대표 텔레그램 + 확인 링크(?ski=paid)
var SKI_GKEYS_ = ['ds', 'dp', 'g1', 'g2', 'bc', 'et'];   // 가이드도 세는 품목 (가이드 몫이 있는 것만)
function skiItem_(k) { return SKI_ITEMS_.filter(function (it) { return it.k === k; })[0] || null; }
function skiTg_(txt) {
  var chat = PropertiesService.getScriptProperties().getProperty('TG_CHAT'); if (!chat) return null;
  return tgApi_('sendMessage', { chat_id: chat, text: String(txt).slice(0, 3900), disable_web_page_preview: 'true' });
}
function skiYmd_(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd') : String(v || '').slice(0, 10); }
function skiDiff_(shop, guide) {
  var out = [];
  SKI_GKEYS_.forEach(function (k) { var a = +(shop[k] || 0), b = +(guide[k] || 0), it = skiItem_(k); if (a !== b) out.push((it ? it.n : k) + ' 매장 ' + a + ' · 가이드 ' + b); });
  return out;
}
function skiGuideSheet_(ss) {
  var sh = ss.getSheetByName('SKI_GUIDE');
  if (!sh) { sh = ss.insertSheet('SKI_GUIDE'); sh.getRange(1, 1, 1, 9).setValues([['등록', '날짜', '가이드', 'Trip', '슬러그', '수량(JSON)', '현장 풀세트', '사진', '매장 대조']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function skiGuideLast_(ss, d, name) {
  var sh = ss.getSheetByName('SKI_GUIDE'); if (!sh || sh.getLastRow() < 2) return null;
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 7).getValues();
  for (var i = v.length - 1; i >= 0; i--) if (skiYmd_(v[i][1]) === d && String(v[i][2]).trim() === name) { var q = {}; try { q = JSON.parse(v[i][5] || '{}'); } catch (e) { } return { q: q, on: +v[i][6] || 0, row: i + 2 }; }
  return null;
}
function skiShopLast_(ss, d, name) {
  var lg = ss.getSheetByName('SKI_LOG'); if (!lg || lg.getLastRow() < 2) return null;
  var w = lg.getLastColumn(), hd = lg.getRange(1, 1, 1, w).getValues()[0], v = lg.getRange(2, 1, lg.getLastRow() - 1, w).getValues();
  for (var i = v.length - 1; i >= 0; i--) if (skiYmd_(v[i][1]) === d && String(v[i][2]).trim() === name) {
    var q = {}; SKI_ITEMS_.forEach(function (it) { var c = hd.indexOf(it.log); if (c >= 0) q[it.k] = +v[i][c] || 0; }); return { q: q, trip: v[i][3], row: i + 2 };
  }
  return null;
}
function skiDir_() {
  var P = PropertiesService.getScriptProperties(), id = P.getProperty('SKI_PHOTO_DIR');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { } }
  var f = DriveApp.createFolder('ATK_강산스키_판매신청서'); P.setProperty('SKI_PHOTO_DIR', f.getId()); return f;
}
function skiSavePhoto_(img, name) {
  var m = String(img || '').match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+\/=]+)$/);
  if (!m || m[2].length > 4000000) return null;
  var f = skiDir_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], name + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1])));
  return f.getId();
}
// 매장 사진 올리기 {act:'skiphoto', k, d, guide, img}
function skiPhoto_(b) {
  if (skiAuth_(b.k) !== 'ok') return { ok: false, error: 'bad' };
  var d = String(b.d || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return { ok: false, error: 'date' };
  var g = String(b.guide || '').replace(/[^\w가-힣 ]/g, '').trim().slice(0, 20) || '가이드미입력';
  var id = skiSavePhoto_(b.img, d + '_매장_' + g + '_' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'HHmmss'));
  return id ? { ok: true, id: id } : { ok: false, error: 'img' };
}
// 가이드가 직접 센 수량 {act:'skig', slug, pin, d, q:{ds,dp,g1,g2,bc,et}, on, img?}
function skiGuide_(b) {
  var slug = String(b.slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  var vj = voucherJson_(slug, 'ko'); if (!vj.ok) return { ok: false, error: 'voucher' };
  var D = vj.data || {}, g = D.guide || {}, ph = String(g.phone || '').replace(/\D/g, '');
  if (!ph || String(b.pin || '').replace(/\D/g, '') !== ph.slice(-4)) return { ok: false, error: 'pin' };
  var d = String(b.d || ''), day = (D.days || []).filter(function (x) { return x.d === d; })[0];
  if (!day || !(day.items || []).some(function (it) { return /비발디|vivaldi|스노위|snowy|스키/i.test(String(it.text || '')); })) return { ok: false, error: 'date' };
  var q = {}, num = function (x) { x = parseInt(x, 10); return x > 0 && x < 1000 ? x : 0; };
  SKI_GKEYS_.forEach(function (k) { q[k] = num((b.q || {})[k]); });
  var on = num(b.on), name = String(g.name || '').trim();
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.openById(FARM_OB_SS_), sh = skiGuideSheet_(ss);
    var photo = b.img ? skiSavePhoto_(b.img, d + '_가이드_' + name + '_' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'HHmmss')) : null;
    var shop = skiShopLast_(ss, d, name), diff = shop ? skiDiff_(shop.q, q) : null;
    var cmp = !shop ? '매장 입력 전' : diff.length ? '다름: ' + diff.join(' / ') : '같음';
    sh.appendRow([new Date(), d, name, D.tripId || '', slug, JSON.stringify(q), on, photo ? 'https://drive.google.com/file/d/' + photo + '/view' : '', cmp]);
    if (diff && diff.length) skiTg_('⚠️ 강산스키 ' + d + ' ' + (D.tripId || '') + ' ' + name + '\n가이드가 보낸 수량 ↔ 매장 입력 다름\n' + diff.join('\n') + '\n→ 커미션 등록 보류, 매장 확인 필요');
    return { ok: true, shop: !shop ? 'none' : diff.length ? 'diff' : 'same', diff: diff || [] };
  } finally { lock.releaseLock(); }
}
// ④ 입금 대조 — 날짜별 매장 입금 예정액(SKI_LOG, 날짜·가이드별 마지막 줄) vs 대표 확인
function skiDue_() {
  var ss = SpreadsheetApp.openById(FARM_OB_SS_), lg = ss.getSheetByName('SKI_LOG'); if (!lg || lg.getLastRow() < 2) return {};
  var w = lg.getLastColumn(), hd = lg.getRange(1, 1, 1, w).getValues()[0], ci = hd.indexOf('입금 합계'), v = lg.getRange(2, 1, lg.getLastRow() - 1, w).getValues(), last = {}, due = {};
  v.forEach(function (r) { last[skiYmd_(r[1]) + '|' + String(r[2]).trim()] = +r[ci] || 0; });
  Object.keys(last).forEach(function (k) { var d = k.split('|')[0]; due[d] = (due[d] || 0) + last[k]; });
  return due;
}
function skiPaid_(p) {
  var P = PropertiesService.getScriptProperties(), key = P.getProperty('SKI_PAY_KEY');
  if (!key || String(p.t || '') !== key) return { ok: false, error: 'bad' };
  var d = String(p.d || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return { ok: false, error: 'date' };
  var paid = {}; try { paid = JSON.parse(P.getProperty('SKI_PAID') || '{}'); } catch (e) { }
  var due = skiDue_()[d] || 0, amt = p.amt ? parseInt(p.amt, 10) || 0 : due;
  paid[d] = { amt: amt, due: due, at: Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm') };
  P.setProperty('SKI_PAID', JSON.stringify(paid));
  return { ok: true, d: d, due: due, amt: amt, diff: amt - due, msg: amt === due ? '✅ 입금 확인으로 기록했습니다' : '⚠️ 입금액이 예정액과 다릅니다 (' + (amt - due) + '원)' };
}
function skiPayCheck() {
  var P = PropertiesService.getScriptProperties(), key = P.getProperty('SKI_PAY_KEY');
  if (!key) { key = Utilities.getUuid().replace(/-/g, '').slice(0, 16); P.setProperty('SKI_PAY_KEY', key); }
  var paid = {}; try { paid = JSON.parse(P.getProperty('SKI_PAID') || '{}'); } catch (e) { }
  var due = skiDue_(), today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), won = function (x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }, L = [];
  Object.keys(due).sort().forEach(function (d) {
    if (d < '2026-12-22' || !due[d]) return;                       // 이 기능 이전 날짜는 제외
    var pd = paid[d]; if (pd && pd.due === due[d]) return;         // 확인됨 (그 뒤 매장 수정으로 금액이 바뀌면 다시 물음)
    if (d === today && new Date().getHours() < 20) return;           // 당일은 저녁부터
    L.push('· ' + d + ' 예정 ' + won(due[d]) + '원' + (pd ? ' (확인한 금액 ' + won(pd.amt) + '원 → 매장 수정으로 바뀜)' : '') + '\n  확인되면 → ' + EXEC_URL_ + '?ski=paid&d=' + d + '&t=' + key + '\n  금액이 다르면 끝에 &amt=실제입금액');
  });
  if (L.length) skiTg_('💸 강산스키 입금 확인 필요\n' + L.join('\n'));
  return L.length;
}
// 편집기에서 한 번 실행 → 매일 21시(서울) skiPayCheck
function skiPayInstall() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'skiPayCheck') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('skiPayCheck').timeBased().atHour(21).everyDays(1).inTimezone('Asia/Seoul').create();
  return 'ok';
}

// ── 아리랑 잡화(동대문) 커미션 입력 페이지 /p/<slug>/ (2026-12-25) — ?ari=day|cal&k=<번호> · POST act arisend ──
// 커미션은 매장 → 회사 계좌(가이드에게 주지 않음). 가이드 7 : 회사 3 (12/25 대표) — 가이드 몫은 그대로 받게 WHT 역계산. 매장이 보낸 내역은 ARI_LOG 탭 + 대표 텔레그램. 열기 번호 = 스크립트 속성 ARI_PIN (?ari=setpin&v=4자리, 비어 있을 때 한 번만)
var ARI_RE_ = /아리랑|arirang|동대문|두타|dongdaemun|doota|ddp/i;
function ariAuth_(k) {
  var C = CacheService.getScriptCache(), n = Number(C.get('ari:fail') || 0);
  if (n >= 8) return 'locked';
  var pin = PropertiesService.getScriptProperties().getProperty('ARI_PIN');
  if (pin && String(k) === pin) return 'ok';
  C.put('ari:fail', String(n + 1), 600); return 'bad';
}
function ariSend_(raw) {
  var b = typeof raw === 'string' ? JSON.parse(raw) : (raw || {}), d = String(b.d || ''), dm = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dm) return { ok: false, error: 'date' };
  var list = (b.teams || []).slice(0, 20); if (!list.length) return { ok: false, error: 'empty' };
  var num = function (v) { v = parseInt(v, 10); return v > 0 && v < 1e9 ? v : 0; }, won = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var day = []; try { day = farmDay_(d, ARI_RE_); } catch (e) { }
  var ss = SpreadsheetApp.openById(FARM_OB_SS_), lg = ss.getSheetByName('ARI_LOG');
  if (!lg) { lg = ss.insertSheet('ARI_LOG'); lg.getRange(1, 1, 1, 9).setValues([['등록', '날짜', '가이드', 'Trip', '손님 구매 합계', '커미션(입금 예정)', '가이드 몫 70%', '회사 몫 30%', '비고']]).setFontWeight('bold'); lg.setFrozenRows(1); }
  var dt = new Date(+dm[1], +dm[2] - 1, +dm[3]), ds = (+dm[2]) + '/' + (+dm[3]) + '(' + '일월화수목금토'.charAt(dt.getDay()) + ')';
  var prev = 0; try { var last = lg.getLastRow(); if (last > 1) prev = lg.getRange(2, 2, last - 1, 1).getValues().filter(function (r) { return skiYmd_(r[0]) === d; }).length; } catch (e) { }
  var total = 0, gtot = 0, L = [], rows = [], now = new Date();
  list.forEach(function (t) {
    var name = String(t.guide || '').trim().slice(0, 40), com = num(t.com), sales = num(t.sales); if (!name || !com) return;
    var known = day.filter(function (x) { return x.guide === name; })[0], trip = known ? known.trip : '';
    var gs = Math.round(com * 0.7); total += com; gtot += gs; rows.push([now, d, name, trip, sales || '', com, gs, com - gs, [known ? '' : '시트에 없는 가이드 이름 — 확인 필요', prev ? '같은 날 다시 보냄 (수정본)' : ''].filter(String).join(' · ')]);
    L.push('· ' + name + (trip ? ' (' + trip + ')' : '') + ' 커미션 ' + won(com) + '원 → 가이드 ' + won(gs) + '원 · 회사 ' + won(com - gs) + '원' + (sales ? ' (구매 ' + won(sales) + '원)' : ''));
  });
  if (!rows.length) return { ok: false, error: 'empty' };
  lg.getRange(lg.getLastRow() + 1, 1, rows.length, 9).setValues(rows);
  try { skiTg_('🛍 아리랑 잡화 ' + ds + ' 커미션 입력' + (prev ? ' (수정본)' : '') + '\n' + L.join('\n') + '\n▶ 회사 계좌 입금 예정 ' + won(total) + '원 (가이드 몫 7 = ' + won(gtot) + '원 · 회사 몫 3 = ' + won(total - gtot) + '원)\n→ 입금 확인 후 가이드 몫을 Tour Guide · Cash 등록 + WHT 역계산, 일비와 함께 지급'); } catch (e) { }
  return { ok: true, total: total, n: rows.length };
}
function ariWeb_(p) {
  var P = PropertiesService.getScriptProperties();
  if (p.ari === 'setpin') { if (P.getProperty('ARI_PIN') || !/^\d{4}$/.test(String(p.v))) return { ok: false, error: 'no' }; P.setProperty('ARI_PIN', String(p.v)); return { ok: true }; }
  var a = ariAuth_(p.k); if (a !== 'ok') return { ok: false, error: a };
  try {
    if (p.ari === 'day') return { ok: true, teams: farmDay_(p.d, ARI_RE_) };
    if (p.ari === 'cal') return { ok: true, days: farmCal_(p.from, p.n, ARI_RE_, 'ari') };
  } catch (err) { return { ok: false, error: String(err) }; }
  return { ok: false, error: 'unknown' };
}
