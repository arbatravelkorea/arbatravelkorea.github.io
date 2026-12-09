/* 비발디 스키투어 — 공용 (가이드 안내 페이지 + 여행사 확인증). 손님·예약 정보는 저장소에 없음: 가이드가 입력한 숫자는 그 휴대폰(localStorage)에만 저장 */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbysvuoEsBZzKvuVvfSqg3P7rqQcaaLyUz1U-gwm11YwkIaC86-v5vQRE9Kb2WPoGvzfRA/exec';
  var Q = new URLSearchParams(location.search), SLUG = Q.get('v') || '', QD = Q.get('d') || '';
  var KEY = 'atk:viv:' + (SLUG || 'x') + ':' + (QD || 'x');
  // 26/27 시즌 (소노 인바운드 요금안 2026.08, 12/1~3/1) — 대/소인 구분 없음
  var P = { ski: { wd: 37000, we: 42000 }, snow: { wd: 35000, we: 38000 }, shop: 44000, onSki: 120000, onSnow: 50000 };
  var HOL = ['2026-12-25', '2027-01-01', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-03-01'];
  var SPECIAL = []; // 별도 요금 기간(12/24~26·12/31~1/2·2/5~8)은 객실에만 적용 — 스키·스노위랜드는 해당 없음 (대표 2026-11-29)
  function isWe(d) { if (!d) return false; var t = new Date(d + 'T00:00:00'), w = t.getDay(); return w === 0 || w === 6 || HOL.indexOf(d) >= 0; }
  function isSpecial(d) { return SPECIAL.some(function (r) { return d >= r[0] && d <= r[1]; }); }
  var CNT = ['skiPre', 'skiOn', 'snowPre', 'snowOn', 'skiComp', 'snowComp'];
  // 카카오톡 안 브라우저 → 휴대폰 기본 브라우저로 넘어갈 때 입력한 인원을 주소(?s=10.2.20.0.0.0)로 넘김 (저장 공간이 브라우저마다 달라서). 인원 숫자만 들어감
  function load() { var s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { } if (!s.date && QD) s.date = QD; s.slug = SLUG;
    var qs = Q.get('s'); if (qs && !s._qs) { var a = qs.split('.'); CNT.forEach(function (k, i) { var v = n(a[i]); s[k] = v ? String(v) : ''; }); s._sv = { skiPre: s.skiPre, snowPre: s.snowPre }; s._svq = 1; s._qs = 1; save(s); }
    // 예시 링크용: ?g=가이드이름&p=전화 (지침서 없이 확인증 보여줄 때)
    if (!SLUG && Q.get('g')) { s.guide = Q.get('g'); s.gphone = Q.get('p') || ''; }
    return s; }
  function pack(s) { return CNT.map(function (k) { return n(s[k]); }).join('.'); }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function n(v) { v = parseInt(v, 10); return v > 0 ? v : 0; }
  function won(v) { return (v || 0).toLocaleString('ko-KR') + '원'; }
  function calc(s) {
    var we = isWe(s.date), sp = n(s.skiPre), so = n(s.skiOn), np = n(s.snowPre), no = n(s.snowOn);
    var ski = sp + so, snow = np + no, cs = Math.min(n(s.skiComp), ski), cn = Math.min(n(s.snowComp), snow), pSki = we ? P.ski.we : P.ski.wd, pSnow = we ? P.snow.we : P.snow.wd;
    return { we: we, special: isSpecial(s.date || ''), ski: ski, snow: snow, pSki: pSki, pSnow: pSnow,
      cash: so * P.onSki + no * P.onSnow, ticket: (ski - cs) * pSki + (snow - cn) * pSnow, cs: cs, cn: cn, shop: ski * P.shop, total: ski + snow };
  }
  // 지침서에서 넘어왔으면(?v=슬러그) 가이드 이름·전화·Trip + 사전 신청 인원(D.viv)을 지침서 자료에서 채움
  // D.viv = { ski: 10, snow: 20 } 또는 날짜별 { "2026-12-08": { ski: 10, snow: 20 } } — 단체는 FINAL 명단, 프라이빗은 견적 포함 인원 (회사가 지침서 자료에 넣음)
  // 가이드가 직접 고친 숫자는 덮어쓰지 않음. 회사 숫자가 바뀌면(명단 변경) 손대지 않은 칸만 따라 바뀜
  function prefill(s, cb) {
    if (!SLUG) return cb(s);
    fetch(API + '?v=' + encodeURIComponent(SLUG) + '&_=' + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
      var D = (j && j.data) || {}, g = D.guide || {};
      if (!s._pf) { if (!s.guide) s.guide = g.name || ''; if (!s.gphone) s.gphone = g.phone || ''; }
      s.trip = D.tripId || ''; s._pf = 1;
      // 단체/프라이빗 구분 (안내문이 달라짐): 자료에 tourType 이 있으면 그대로, 없으면 /JT/ · 인솔자 있음 · 15명 이상 = 단체
      var px = D.pax || {};
      s.kind = D.tourType === 'group' || D.tourType === 'private' ? D.tourType : ((/\/JT\//.test(D.tripId || '') || n(px.tl) > 0 || n(px.total) >= 15) ? 'group' : 'private');
      // 그날 점심 포함 여부 (프라이빗 안내용)
      var dy = (D.days || []).filter(function (x) { return x.d === s.date; })[0], lt = dy ? String(((dy.meals || {}).l || {}).txt || '') : '';
      if (!lt && dy) (dy.items || []).forEach(function (it) { if (/^(점심|Lunch)\s*[—–-]/.test(it.text || '')) lt = it.text; });
      s.lunch = !dy || !lt ? '' : (/불포함|손님 결제|not included|own expense|excluded/i.test(lt) ? 'exc' : 'inc');
      var V = D.viv || null; if (V && s.date && V[s.date]) V = V[s.date]; else if (V && V.ski == null && V.snow == null) V = null;
      if (V) {
        var sv = s._svq ? {} : (s._sv || {}); if (s._svq) { sv = {}; ['skiPre','snowPre'].forEach(function (k) { var v = n(k === 'skiPre' ? V.ski : V.snow); sv[k] = v ? String(v) : ''; }); s._svq = 0; s._sv = sv; save(s); return cb(s); }
        [['skiPre', V.ski], ['snowPre', V.snow]].forEach(function (a) {
          var k = a[0], v = n(a[1]) ? String(n(a[1])) : '';
          if (sv[k] === undefined ? !s[k] : (s[k] || '') === sv[k]) s[k] = v;
          sv[k] = v;
        });
        s._sv = sv;
      }
      save(s); cb(s);
    }).catch(function () { cb(s); });
  }
  function link(path) { return path + (SLUG ? '?v=' + encodeURIComponent(SLUG) + (QD ? '&d=' + QD : '') : (QD ? '?d=' + QD : '')); }
  window.VIV = { API: API, P: P, load: load, save: save, calc: calc, n: n, won: won, isWe: isWe, prefill: prefill, link: link, slug: SLUG, pack: pack, date: QD };
})();
