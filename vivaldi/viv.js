/* 비발디 스키투어 — 공용 (가이드 안내 페이지 + 여행사 확인증). 손님·예약 정보는 저장소에 없음: 가이드가 입력한 숫자는 그 휴대폰(localStorage)에만 저장 */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbysvuoEsBZzKvuVvfSqg3P7rqQcaaLyUz1U-gwm11YwkIaC86-v5vQRE9Kb2WPoGvzfRA/exec';
  var Q = new URLSearchParams(location.search), SLUG = Q.get('v') || '', QD = Q.get('d') || '';
  var KEY = 'atk:viv:' + (SLUG || 'x') + ':' + (QD || 'x');
  // 26/27 시즌 (소노 인바운드 요금안 2026.08, 12/1~3/1) — 대/소인 구분 없음
  var P = { ski: { wd: 37000, we: 42000 }, snow: { wd: 35000, we: 38000 }, shop: 44000, onSki: 150000, onSnow: 50000 };
  var HOL = ['2026-12-25', '2027-01-01', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-03-01'];
  var SPECIAL = [['2026-12-24', '2026-12-26'], ['2026-12-31', '2027-01-02'], ['2027-02-05', '2027-02-08']];
  function isWe(d) { if (!d) return false; var t = new Date(d + 'T00:00:00'), w = t.getDay(); return w === 0 || w === 6 || HOL.indexOf(d) >= 0; }
  function isSpecial(d) { return SPECIAL.some(function (r) { return d >= r[0] && d <= r[1]; }); }
  function load() { var s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { } if (!s.date && QD) s.date = QD; s.slug = SLUG; return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function n(v) { v = parseInt(v, 10); return v > 0 ? v : 0; }
  function won(v) { return (v || 0).toLocaleString('ko-KR') + '원'; }
  function calc(s) {
    var we = isWe(s.date), sp = n(s.skiPre), so = n(s.skiOn), np = n(s.snowPre), no = n(s.snowOn);
    var ski = sp + so, snow = np + no, cs = Math.min(n(s.skiComp), ski), cn = Math.min(n(s.snowComp), snow), pSki = we ? P.ski.we : P.ski.wd, pSnow = we ? P.snow.we : P.snow.wd;
    return { we: we, special: isSpecial(s.date || ''), ski: ski, snow: snow, pSki: pSki, pSnow: pSnow,
      cash: so * P.onSki + no * P.onSnow, ticket: (ski - cs) * pSki + (snow - cn) * pSnow, cs: cs, cn: cn, shop: ski * P.shop, total: ski + snow };
  }
  // 지침서에서 넘어왔으면(?v=슬러그) 가이드 이름·전화·Trip을 지침서 자료에서 채움 — 가이드가 고친 값은 덮어쓰지 않음
  function prefill(s, cb) {
    if (!SLUG || s._pf) return cb(s);
    fetch(API + '?v=' + encodeURIComponent(SLUG)).then(function (r) { return r.json(); }).then(function (j) {
      var D = (j && j.data) || {}, g = D.guide || {};
      if (!s.guide) s.guide = g.name || ''; if (!s.gphone) s.gphone = g.phone || ''; s.trip = D.tripId || ''; s._pf = 1; save(s); cb(s);
    }).catch(function () { cb(s); });
  }
  function link(path) { return path + (SLUG ? '?v=' + encodeURIComponent(SLUG) + (QD ? '&d=' + QD : '') : (QD ? '?d=' + QD : '')); }
  window.VIV = { API: API, P: P, load: load, save: save, calc: calc, n: n, won: won, isWe: isWe, prefill: prefill, link: link, slug: SLUG };
})();
