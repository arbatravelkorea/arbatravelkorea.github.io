/**
 * ATK_FlightApi — 영수증 자동 읽기 (2026-12-20, 대표: "자동 읽기까지 하고 보내")
 * 지침서(tv2)가 영수증 사진을 doPost {act:'rcread'} 로 보내면 Claude가 읽어서 금액·가게·날짜·결제 방법을 돌려줌.
 * 키: 스크립트 속성 ANTHROPIC_API_KEY (대표가 직접 넣음 — 코드·대화·문서에 쓰지 않음). 없으면 {ok:false,error:'nokey'} → 지침서는 직접 입력 화면.
 * 쓸 수 있는 지침서: RC_ALLOW_ 목록, 또는 스크립트 속성 RC_ALL=1 이면 전체. 하루 한도: 지침서마다 RC_SLUG_MAX_, 전체 RC_DAY_MAX_ (KST 기준).
 * 사진·결과는 저장하지 않음 (횟수만 'rc:yyyyMMdd:<슬러그>' 속성).
 * 법인카드 끝 4자리: ?v=<슬러그>&c4=1 이면 ATK-OPS '법인카드' 탭에서 지금 소지자 = 가이드, 상태 = 사용중 인 카드 끝 4자리를 data.corp4 로 붙임 (전체 번호는 읽지도 보내지도 않음).
 */
var RC_ALLOW_ = ['SEL-JT-FXP-261226-1kwb22', 'SEL-JT-STD-271226-b13u8j', 'demo-k7p2qx', 'SEL-JT-FXP-181226-umnh25', 'SEL-JT-STD-181226-3vjwo5', 'SEL-JT-STD-181226-2-6ew3oe', 'SEL-JT-STD-191226-aqrywn', 'SEL-JT-FXP-151226-bamkdz', 'PT-20261216212058723-4z214i'];
var RC_SLUG_MAX_ = 150, RC_DAY_MAX_ = 600;
var RC_MODEL_ = 'claude-opus-5-5';
var RC_IMG_MAX_ = 4800000, RC_IMG_HARD_ = 28000000;  // base64 글자 수: 이보다 크면 줄여서 읽음 / 이보다 크면 받지 않음 (원본 약 20MB)

function rcRead_(b) {
  var P = PropertiesService.getScriptProperties(), key = P.getProperty('ANTHROPIC_API_KEY');
  if (!key) return { ok: false, error: 'nokey' };
  var slug = String(b.slug || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (!slug || (RC_ALLOW_.indexOf(slug) < 0 && P.getProperty('RC_ALL') !== '1')) return { ok: false, error: 'slug' };
  var vj = voucherJson_(slug); if (!vj.ok) return { ok: false, error: 'slug' };
  if (slug !== 'demo-k7p2qx' && vExpired_(slug, vj.data)) return { ok: false, error: 'expired' };
  if (b.op) return rcPic_(b, slug, P);
  var img = String(b.img || '').replace(/^data:[^,]*,/, '');
  if (!img || img.length > RC_IMG_HARD_ || !/^[A-Za-z0-9+\/=]+$/.test(img)) return { ok: false, error: 'img' };
  var mt = /^image\/(jpeg|png|webp)$/.test(b.mt || '') ? b.mt : 'image/jpeg';
  // 2026-12-23: 휴대폰이 사진을 못 줄여 원본(아이폰 2,400만 화소 등)이 그대로 와도 여기서 줄여서 읽음 (대표: "사진은 줄이지 않아도 인식할 수 있게")
  if (img.length > RC_IMG_MAX_) { var sm = rcShrink_(img, mt); if (!sm) return { ok: false, error: 'img_big', dbg: RC_DBG_ }; img = sm.img; mt = sm.mt; }
  // 하루 한도
  var day = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd'), ks = 'rc:' + day + ':' + slug, kd = 'rc:' + day;
  var lock = LockService.getScriptLock(); try { lock.waitLock(10000); } catch (e) { return { ok: false, error: 'busy' }; }
  try {
    var ns = parseInt(P.getProperty(ks), 10) || 0, nd = parseInt(P.getProperty(kd), 10) || 0;
    if (ns >= RC_SLUG_MAX_ || nd >= RC_DAY_MAX_) { rcWarn_(P, day, slug, ns, nd, true); return { ok: false, error: 'limit' }; }
    P.setProperty(ks, String(ns + 1)); P.setProperty(kd, String(nd + 1));
    if (ns + 1 >= RC_SLUG_MAX_ * 0.8 || nd + 1 >= RC_DAY_MAX_ * 0.8) rcWarn_(P, day, slug, ns + 1, nd + 1, false);
  } finally { lock.releaseLock(); }
  var D = vj.data || {}, q = b.mode === 'boxes' ? rcQBoxes_() : rcQRead_(D, !!b.crop);
  var r = rcCall_(key, q, img, mt);
  if (!r.ok) return r;
  return { ok: true, v: r.v };
}

function rcQBoxes_() {
  return 'This photo may show several separate paper receipts laid out together. Find each separate receipt (paper slip). Return JSON only: {"boxes": [[x0, y0, x1, y1], ...]} with one box per receipt, coordinates as integers 0-1000 relative to the image width (x) and height (y), covering the whole slip. Max 12 boxes. If there is only one receipt, return one box.';
}
function rcQRead_(D, crop) {
  var period = D.period || ((D.days || []).length ? (D.days[0].d + ' ~ ' + D.days[D.days.length - 1].d) : '');
  return 'You read a picture of Korean receipt(s) for a tour guide\'s expense report. Tour ' + (D.tripId || '') + ', ' + period + '.\n' +
    (crop ? 'The picture is cropped around ONE receipt; edges of neighbouring receipts may show — ignore them and return exactly one receipt.\n' : 'The picture may be a camera photo or a phone screenshot, may be rotated, tilted or partly cut off, and may show more than one receipt.\n') +
    'Return JSON only, no other text: {"receipts": [ one object per separate receipt visible, max 12: {"readable": true|false, "shop": "shop name as printed", "date": "YYYY-MM-DD" or null, "time": "HH:MM" or null, "total": integer total paid in KRW or null, "payment": "card" | "cash_receipt" | "cash" | "unknown" (cash_receipt when it says 현금영수증 or 지출증빙; card when it shows a card approval), "card_no": for card payments, the card number exactly as printed with hidden digits written as * (e.g. "5531-47**-****-4260"), or null, "biz_no": for cash receipts, the identification number printed on it (사업자번호 / 식별번호 / 휴대폰) exactly as printed with hidden digits as *, or null, "summary": "what was bought, Korean, max 20 chars", "category": one of "호텔" (hotel), "입장료" (tickets, activities, ski, hanbok, farm experience), "식사" (restaurants, delivery food, water or snacks for guests), "교통" (bus, taxi, transit card, EV bus, parking, tolls), "기타", "match": -1} ]}. ' +
    'Set readable true whenever the final total is legible, even if other parts are blurry. Use the final amount actually paid (합계, 결제금액, 승인금액, 받을금액), not a subtotal or tax line. For T-money / transit card slips use the charged or paid amount. Never include approval numbers. Copy card_no and biz_no character by character; never guess a hidden digit.';
}

// 큰 사진 줄이기 (2026-12-23): Drive에 잠깐 올려 미리보기(긴 쪽 3200px, 크면 2400px)를 받아 쓰고 바로 휴지통으로. 사진을 남기지 않음.
// 2026-12-23 16:46 대표가 rcAuth 실행·Drive 권한 승인 → 원본 4.3MB 사진 읽기 확인 (약 22초).
var RC_DBG_ = '';
function rcShrink_(img, mt) {
  var f = null, dbg = [];
  try {
    f = DriveApp.createFile(Utilities.newBlob(Utilities.base64Decode(img), mt, 'rc_tmp_' + Date.now() + (mt === 'image/png' ? '.png' : mt === 'image/webp' ? '.webp' : '.jpg')));
    var id = f.getId(), H = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
    dbg.push('file');
    for (var i = 0; i < 8; i++) {
      Utilities.sleep(i ? 1500 : 500);
      var link = '';
      try { var m = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '?fields=thumbnailLink', { headers: H, muteHttpExceptions: true }); if (m.getResponseCode() === 200) link = String(JSON.parse(m.getContentText()).thumbnailLink || ''); else dbg.push('m' + m.getResponseCode()); } catch (e1) { dbg.push('me ' + String(e1).slice(0, 80)); }
      var urls = [];
      if (link) { urls.push(link.replace(/=s\d+[^=]*$/, '=s3200')); urls.push(link.replace(/=s\d+[^=]*$/, '=s2400')); } else dbg.push('nolink');
      urls.push('https://drive.google.com/thumbnail?id=' + id + '&sz=w2400');
      for (var k = 0; k < urls.length; k++) {
        try {
          var r = UrlFetchApp.fetch(urls[k], { headers: H, muteHttpExceptions: true }), ct = String((r.getHeaders() || {})['Content-Type'] || '').split(';')[0], n = r.getResponseCode() === 200 && /^image\/(jpeg|png|webp)$/.test(ct) ? r.getBlob().getBytes() : null;
          dbg.push('u' + k + ':' + r.getResponseCode() + ':' + ct + ':' + (n ? n.length : 0));
          if (n && n.length > 30000 && n.length < 3550000) { RC_DBG_ = dbg.join(' '); return { img: Utilities.base64Encode(n), mt: ct }; }
        } catch (e2) { dbg.push('ue ' + String(e2).slice(0, 80)); }
      }
    }
  } catch (e) { dbg.push('ex ' + String(e).slice(0, 120)); } finally { try { if (f) f.setTrashed(true); } catch (e3) { } }
  RC_DBG_ = dbg.join(' ').slice(0, 600);
  return null;
}

// ☁️ 영수증 사진 회사 보관 (2026-12-23 대표): Drive ATK_Receipts/<슬러그>/ (공유 없음). op: save(id,img) · get(id) · names({id:이름}). 같은 지침서 폴더 안에서만.
var RC_PIC_DAY_ = 400;
function rcPicDir_(slug, P) {
  var k = 'rcdir:' + slug, id = P.getProperty(k); if (id) { try { var d0 = DriveApp.getFolderById(id); if (!d0.isTrashed()) return d0; } catch (e) { } }
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { id = P.getProperty(k); if (id) { try { var d1 = DriveApp.getFolderById(id); if (!d1.isTrashed()) return d1; } catch (e) { } }
    var rid = P.getProperty('rcdir'), root = null; if (rid) { try { root = DriveApp.getFolderById(rid); if (root.isTrashed()) root = null; } catch (e) { root = null; } }
    if (!root) { root = DriveApp.createFolder('ATK_Receipts'); P.setProperty('rcdir', root.getId()); }
    var d = root.createFolder(slug); P.setProperty(k, d.getId()); return d;
  } finally { lock.releaseLock(); }
}
function rcPicFind_(dir, id) { var it = dir.getFiles(), tail = id + '.jpg'; while (it.hasNext()) { var f = it.next(), n = f.getName(); if (n === tail || n.slice(-(tail.length + 2)) === '__' + tail) return f; } return null; }
function rcPic_(b, slug, P) {
  var dir = rcPicDir_(slug, P);
  if (b.op === 'names') { var m = b.m || {}, it = dir.getFiles(), c = 0; while (it.hasNext()) { var f0 = it.next(), h = f0.getName().match(/(?:^|__)([A-Za-z0-9]+)\.jpg$/); if (h && m[h[1]]) { f0.setName(String(m[h[1]]).replace(/[\\\/:*?"<>|\n]/g, ' ').slice(0, 90) + '__' + h[1] + '.jpg'); c++; } } return { ok: true, n: c }; }
  // 📮 정산 제출 대기함 (2026-12-23 대표: 에어테이블 첨부를 가이드 대신 회사가). submit → settle_pending_<시각>.json 저장(앞선 대기분은 settle_old_) + 대표 텔레그램. qdone → settle_done_/settle_fail_ 로 이름 바꿈.
  if (b.op === 'submit') { var its = b.items; if (!its || !its.length || its.length > 40) return { ok: false, error: 'items' };
    var js = JSON.stringify({ slug: slug, at: Utilities.formatDate(new Date(), 'Asia/Seoul', "yyyy-MM-dd'T'HH:mm:ss"), trip: String(b.trip || '').slice(0, 80), guide: String(b.guide || '').slice(0, 40), items: its }); if (js.length > 60000) return { ok: false, error: 'size' };
    var ks = 'rq:' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd') + ':' + slug, nq = parseInt(P.getProperty(ks), 10) || 0; if (nq >= 12) return { ok: false, error: 'limit' }; P.setProperty(ks, String(nq + 1));
    var io = dir.getFiles(); while (io.hasNext()) { var fo = io.next(); if (/^settle_pending_/.test(fo.getName())) fo.setName(fo.getName().replace('settle_pending_', 'settle_old_')); }
    var nm = 'settle_pending_' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd_HHmmss') + '.json'; dir.createFile(nm, js, 'application/json');
    try { var tk = P.getProperty('TELEGRAM_TOKEN') || P.getProperty('TG_TOKEN'), ch = P.getProperty('TELEGRAM_CHAT') || P.getProperty('TG_CHAT'); if (tk && ch) UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/sendMessage', { method: 'post', payload: { chat_id: ch, text: '🧾 정산 제출 (' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'HH:mm') + ')\n' + String(b.trip || slug).slice(0, 80) + ' ' + String(b.guide || '').slice(0, 40) + ' — ' + its.length + '건\n에어테이블 등록 대기 (Claude 정산 작업이 사진과 함께 올립니다)', disable_web_page_preview: 'true' }, muteHttpExceptions: true }); } catch (e) { }
    return { ok: true, name: nm }; }
  if (b.op === 'qdone') { var qn = String(b.name || ''); if (!/^settle_pending_\d{8}_\d{6}\.json$/.test(qn)) return { ok: false, error: 'name' }; var iq = dir.getFilesByName(qn); if (!iq.hasNext()) return { ok: false, error: 'not found' }; iq.next().setName(qn.replace('settle_pending_', b.st === 'fail' ? 'settle_fail_' : 'settle_done_')); return { ok: true }; }
  var id = String(b.id || ''); if (!/^r[A-Za-z0-9]{4,40}(_full)?$/.test(id)) return { ok: false, error: 'id' };
  if (b.op === 'get') { var g = rcPicFind_(dir, id); if (!g) return { ok: false, error: 'not found' }; return { ok: true, mt: 'image/jpeg', img: Utilities.base64Encode(g.getBlob().getBytes()) }; }
  if (b.op !== 'save') return { ok: false, error: 'op' };
  var img = String(b.img || ''); if (!img || img.length > 14000000 || !/^[A-Za-z0-9+\/=]+$/.test(img)) return { ok: false, error: 'img' };
  var by = Utilities.base64Decode(img); if ((by[0] & 255) !== 0xFF || (by[1] & 255) !== 0xD8) return { ok: false, error: 'img' };
  var kd = 'rp:' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd') + ':' + slug, n = parseInt(P.getProperty(kd), 10) || 0; if (n >= RC_PIC_DAY_) return { ok: false, error: 'limit' };
  P.setProperty(kd, String(n + 1));
  var old = rcPicFind_(dir, id); dir.createFile(Utilities.newBlob(by, 'image/jpeg', id + '.jpg')); if (old) old.setTrashed(true);
  return { ok: true };
}

// 읽기 횟수 알림 (2026-12-23 대표: "횟수 때문에 안 읽히는 상황이 오면 알려줘"): 한도의 80%에서 한 번, 한도에 닿아 막히면 한 번 (지침서·하루 기준) 텔레그램.
function rcWarn_(P, day, slug, ns, nd, hit) {
  try {
    var k = 'rcw:' + day + ':' + (hit ? 'x' : 'w') + ':' + slug; if (P.getProperty(k)) return; P.setProperty(k, '1');
    var tok = P.getProperty('TG_TOKEN'), chat = P.getProperty('TG_CHAT'); if (!tok || !chat) return;
    var txt = (hit ? '🔴 영수증 자동 읽기 한도 도달 — 이 지침서는 지금부터 오늘 자동으로 안 읽힘 (가이드는 직접 입력 화면)' : '🟡 영수증 자동 읽기 한도 80% — 곧 막힐 수 있음') + '\n' + slug + '\n이 지침서 ' + ns + '/' + RC_SLUG_MAX_ + '회 · 전체 ' + nd + '/' + RC_DAY_MAX_ + '회 (오늘)\nhttps://arbatravelkorea.github.io/v/' + slug + '/';
    UrlFetchApp.fetch('https://api.telegram.org/bot' + tok + '/sendMessage', { method: 'post', payload: { chat_id: chat, text: txt, disable_web_page_preview: 'true' }, muteHttpExceptions: true });
  } catch (e) { }
}
/** 편집기에서 한 번 실행: 큰 사진 줄이기(rcShrink_)에 필요한 Drive 권한 승인 화면을 띄움. 시험 파일은 바로 휴지통으로. */
function rcAuth() { var f = DriveApp.createFile('rc_auth_test.txt', 'ok'); f.setTrashed(true); Logger.log('Drive 권한 OK'); }

// Claude Messages API (raw HTTP — Apps Script has no SDK). 거절이면 서버가 다른 모델로 이어서 처리 (fallbacks default).
// 400이면 한 번 더: fallbacks 없이 기본 요청으로.
function rcCall_(key, q, img, mt) {
  var body = { model: RC_MODEL_, max_tokens: 4000, output_config: { effort: 'low' }, fallbacks: 'default',
    messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: mt, data: img } }, { type: 'text', text: q }] }] };
  var hdr = { 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-beta': 'server-side-fallback-2026-07-01' };
  var res = rcFetch_(body, hdr);
  if (res.code === 400) { delete body.fallbacks; delete hdr['anthropic-beta']; res = rcFetch_(body, hdr); }
  if (res.code === 401 || res.code === 403) return { ok: false, error: 'key' };
  if (res.code === 429 || res.code === 529) return { ok: false, error: 'rate_limited' };
  if (res.code !== 200 || !res.j) return { ok: false, error: 'api', code: res.code, msg: String((res.j && res.j.error && res.j.error.message) || '').slice(0, 160) };
  var j = res.j;
  if (j.stop_reason === 'refusal') return { ok: false, error: 'refusal' };
  var txt = (j.content || []).filter(function (c) { return c.type === 'text'; }).map(function (c) { return c.text; }).join('\n');
  var m = txt.match(/\{[\s\S]*\}/); if (!m) return { ok: false, error: 'parse' };
  try { return { ok: true, v: JSON.parse(m[0]) }; } catch (e) { return { ok: false, error: 'parse' }; }
}
function rcFetch_(body, hdr) {
  try {
    var r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', headers: hdr, payload: JSON.stringify(body), muteHttpExceptions: true });
    var j = null; try { j = JSON.parse(r.getContentText()); } catch (e) { }
    return { code: r.getResponseCode(), j: j };
  } catch (e) { return { code: 0, j: null }; }
}

// 법인카드 끝 4자리 (지금 소지자 기준). 6시간 캐시.
function c4Add_(data) {
  if (!data || (data.corp4 && data.corp4.length)) return;
  var nm = String((data.guide || {}).name || '').trim(); if (!nm) return;
  var C = CacheService.getScriptCache(), ck = 'c4:' + nm, hit = C.get(ck);
  if (hit != null) { data.corp4 = hit ? hit.split(',') : []; return; }
  var sh = SpreadsheetApp.openById(OPS_SS_).getSheetByName('법인카드'); if (!sh) return;
  var v = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 4).getDisplayValues(), out = [];
  v.forEach(function (r) { var m = String(r[0]).match(/(\d{4})(?!\d)/); if (m && String(r[2]).trim() === nm && String(r[3]).trim() === '사용중') out.push(m[1]); });
  C.put(ck, out.join(','), 21600); data.corp4 = out;
}

/** 편집기에서 한 번 실행: 키가 들어갔는지·API가 되는지 확인 (키 값은 찍지 않음). */
function rcTest() {
  var key = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  Logger.log('key set: ' + !!key);
  if (!key) return;
  var r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', headers: { 'x-api-key': key, 'anthropic-version': '2026-10-21' }, payload: JSON.stringify({ model: RC_MODEL_, max_tokens: 50, messages: [{ role: 'user', content: 'Reply with OK' }] }), muteHttpExceptions: true });
  Logger.log('status ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
}
/** 편집기에서 한 번 실행: 김민정·한정민 법인카드 끝 4자리 확인 */
function c4Test() { ['김민정', '한정민'].forEach(function (n) { CacheService.getScriptCache().remove('c4:' + n); var d = { guide: { name: n } }; c4Add_(d); Logger.log(n + ' ' + JSON.stringify(d.corp4)); }); }
