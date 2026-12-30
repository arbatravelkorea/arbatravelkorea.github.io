/* ARBA 투어지침서 렌더러 v2 (A안, 2026-11-06) — 내용 JSON은 Apps Script(ATK_FlightApi ?v=<슬러그>)가 Google Drive ATK_Vouchers/<슬러그>.json에서 내려줌.
   이 파일에는 손님·예약 정보가 없음. 사용: ATK.render('<슬러그>') */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbysvuoEsBZzKvuVvfSqg3P7rqQcaaLyUz1U-gwm11YwkIaC86-v5vQRE9Kb2WPoGvzfRA/exec';
  var WA_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.78h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.84 9.84 0 0 1 7 2.9 9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.88-9.9 9.88m8.42-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.95L0 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41"/></svg>';
  var KA_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.86 5.31 4.66 6.73l-.98 3.67c-.09.33.29.6.57.4l4.2-2.86c.5.06 1.02.09 1.55.09 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/></svg>';
  var L_KO = { voucher: 'TOUR VOUCHER · 가이드용', guide: ' 가이드님', in: '입국', out: '출국', city: '도시', tl: '인솔자', none: '없음', links: '🔗 링크', flights: '✈️ 항공 · 실시간', hotel: '🏨 호텔', days: '📅 일정', memo: '📌 전체 메모 (투어 내내)', contacts: '☎️ 비상 연락처',
    sched: '예정', est: '변경', term: '터미널', exit: '출구', counter: '카운터', checking: '조회 중…', fsOnly: ' 공항은 FlightStats로 확인', track: '실시간 추적 (FlightStats)', notYet: '아직 공항 조회 전 (3일 전부터 조회됨)', liveFail: '실시간 조회 실패 — FlightStats로 확인', belt: '벨트 ', sign: '공항 피켓 보기/인쇄',
    status: { ontime: '정시', delay: '지연', landed: '도착함', departed: '출발함', cancel: '결항', divert: '회항' }, tba: '미정', meals: '식사 포함', noMeals: '식사 불포함 (자유 식사)', paxSum: '합류 합계', waTwo: '단톡방이 팀별로 2개입니다 — 두 방 모두 들어가 같은 인사·공지를 보내주세요.', settleTwo: '정산은 팀별 링크로 나눠서 — 일비는 두 링크에 반반, 입장료·차량비는 팀 인원대로 나눠 결제, 한 팀만 간 일정은 그 팀 링크에만.',
    booking: '예약번호', checkin: '체크인', checkout: '체크아웃', bf: '조식', rooms: '객실', pay: '결제', addr: '주소', tel: '전화', map: '📍 지도', call: '📞 전화', reserve: '예약', sms: '💬 문자', copy: '복사', copied: '복사됨', namelist: '📋 명단 보기 — 여권번호 포함 (호텔 체크인 제출용)', nonamelist: '📋 명단 아직 없음 — 예약된 객실·룸타입은 위 「객실」 칸 (시트 호텔 메모 기준)',
    today: '오늘', meal: ['아침', '점심', '저녁'], free: '손님 자유', pray: '오늘 기도', after: ' 이후', before: ' 전에', left: '해 지기까지 ', h: '시간 ', m: '분', sunset: '해 졌음 → Maghrib+Isha', draft: '초안 · 확정 전', waBtn: '단톡방 입장하기', halal: '할랄&무슬림 프렌들리 식당 리스트', season: '시즌 추천 · 지금 가볼 만한 곳', settle: '정산하기 · 정산하는 법', kakao: '아르바트래블 비즈카톡', greet: '인사말 복사하기', greetHo: '교대 인사말 복사', copiedGreet: '복사됨 — 왓츠앱 단톡방에 붙여넣기', greetHint: '① 단톡방 입장하기 → ② 인사말 보내기 → 왓츠앱에서 단톡방 고르기. 공항에서 만나기 전날까지 보내주세요. 보내기 전에 고칠 수 있어요.', greetHintHo: '① 단톡방 입장하기 → ② 교대 인사말 복사 → 단톡방 입력창을 길게 눌러 붙여넣기 후 보내기. 맡는 날 전날 보내주세요 (만나는 시간·장소는 직접 적어 주세요).',
    foot: 'ARBA Travel Korea · 지침서 내용은 바뀔 수 있으니 투어 전날 다시 열어 확인해주세요.' };
  var L_EN = { voucher: 'TOUR VOUCHER · FOR GUIDE', guide: '', in: 'Arrival', out: 'Departure', city: 'City', tl: 'Tour leader', none: 'None', links: '🔗 LINKS', flights: '✈️ FLIGHTS · LIVE', hotel: '🏨 HOTEL', days: '📅 ITINERARY', memo: '📌 NOTES FOR THE WHOLE TOUR', contacts: '☎️ EMERGENCY CONTACT',
    sched: 'Sched.', est: 'Est.', term: 'Terminal', exit: 'Exit', counter: 'Counter', checking: 'Checking…', fsOnly: ' airport: check on FlightStats', track: 'Live tracking (FlightStats)', notYet: 'Not in the airport system yet (opens 3 days before)', liveFail: 'Live lookup unavailable — use FlightStats', belt: 'belt ', sign: 'Airport sign — view / print',
    status: { ontime: 'On time', delay: 'Delayed', landed: 'Landed', departed: 'Departed', cancel: 'Cancelled', divert: 'Diverted' }, tba: 'TBA', meals: 'meals included', noMeals: 'meals not included (own arrangement)', paxSum: 'Combined total', waTwo: 'There are 2 WhatsApp groups (one per team) — please join both and send the same greeting and notices.', settleTwo: 'Settle per team link — split the guide fee half/half, split entrance and vehicle costs by each team\'s headcount, and put a one-team-only activity on that team\'s link only.',
    booking: 'Booking no.', checkin: 'Check-in', checkout: 'Check-out', bf: 'Breakfast', rooms: 'Rooms', pay: 'Payment', addr: 'Address', tel: 'Phone', map: '📍 Map', call: '📞 Call', reserve: 'Book', sms: '💬 SMS', copy: 'Copy', copied: 'Copied', namelist: '📋 Name list — passport no. included (for hotel check-in)', nonamelist: '📋 Name list not yet — booked rooms/room types are in “Rooms” above (from our hotel booking notes)',
    today: 'TODAY', meal: ['Breakfast', 'Lunch', 'Dinner'], free: 'own arrangement', pray: 'Prayer today', after: ' onwards', before: ' before', left: 'Sunset in ', h: 'h ', m: 'min', sunset: 'Sun has set → Maghrib+Isha', draft: 'DRAFT · not final', waBtn: 'Join the group', halal: 'Halal & Muslim-friendly restaurants', season: 'Seasonal picks on our route', settle: 'Settle expenses · how to', kakao: 'ARBA Travel on KakaoTalk', greet: 'Copy greeting', greetHo: 'Copy handover greeting', copiedGreet: 'Copied — paste it in the WhatsApp group', greetHint: '① Join the group → ② Copy greeting → long-press the message box in the group, paste and send. Please send it by the day before you meet at the airport. Feel free to edit it.', greetHintHo: '① Join the group → ② Copy handover greeting → long-press the message box, paste and send. Send it the day before your first day (add the meeting time and place yourself).',
    foot: 'ARBA Travel Korea · Details can change — please reopen this page the day before the tour.' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }
  function num(p) { return esc(String(p || '').replace(/[^\d+]/g, '')); }
  function cpBtn(v) { return '<button type="button" class="cp" data-copy="' + esc(v) + '">' + L.copy + '</button>'; }
  function tel(p) { return p ? '<a href="tel:' + num(p) + '">' + esc(p) + '</a> ' + cpBtn(p) : ''; }
  // 담당자·전화·문자 묶음: {contact:'박현성', phone:'010-…', sms:true, note:'문자 예약'}
  // 식당 등: 전화·문자 옆에 네이버 지도 아이콘(place 또는 "점심/저녁 — 식당명"에서 자동) — 지도가 없으면 [복사]
  function placeOf(c) { if (c.place) return c.place; var t = String(c.text || ''); if (/불포함|할랄 식당|자유|가이드 선택|가이드님 식당 결정|Guide's choice|Not included|own expense|free time|halal restaurant/i.test(t)) return ''; var m = t.match(/^(?:점심|저녁|아침|Lunch|Dinner|Breakfast)\s*[—–-]?\s*([^(—–\-·]+)/); return m ? m[1].trim() : ''; }
  // 할랄 리스트에 있는 식당이면 리스트의 정확한 네이버지도 링크 (이름 앞부분 일치: "고삼이 신촌점", "EID (이태원)…" → "EID 할랄 코리안푸드")
  function halalLink(pl) { var H = window.HALAL_LINKS || {}; if (!pl) return ''; var k = pl.replace(/\s*\(.*$/, '').replace(/\s+/g, ' ').trim().toLowerCase(); var best = ''; Object.keys(H).forEach(function (n) { var nn = n.toLowerCase(); if (nn === k || nn.indexOf(k) === 0 || k.indexOf(nn) === 0) { if (!best || n.length > best.length) best = n; } }); if (!best) Object.keys(H).forEach(function (n) { var w = n.toLowerCase().split(' ')[0]; if (w.length >= 2 && k.indexOf(w) === 0 && !best) best = n; }); return best ? H[best] : ''; }
  // 문자 버튼 기본 양식 (2026-11-09 대표 지시): 인사 + 날짜·끼니 + 인원 + 도착 시간. 식당은 항상 한국어
  function smsBody(c, d) {
    if (c.jmsg) return c.jmsg;
    var D = CUR || {}, g = D.guide || {}, px = mealPx(D), nm = EN ? (g.name || '') : (g.ko || g.name || '');
    var dt = d && d.d ? new Date(d.d + 'T00:00:00') : null;
    var t = String(c.text || ''), mm = t.match(/^(점심|저녁|아침|Lunch|Dinner|Breakfast)/), gim = !mm && /김밥|gimbap/i.test(t);
    if (gim) mm = [0, EN ? 'Breakfast' : '아침'];
    if (c.sb) { var sg = (+px.total || 0) - (+px.inf || 0), sd = dt ? (EN ? dt.toDateString().slice(0, 10) : (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일(' + '일월화수목금토'.charAt(dt.getDay()) + ')') : '', st0 = /^\d\d:\d\d$/.test(c.tm || '') ? c.tm : '';
      return '안녕하세요 사장님\n아르바트래블코리아 ' + (g.ko || g.name || '') + ' 가이드입니다.\n딸기체험 예약 부탁드립니다.\n\n· 날짜: ' + sd + '\n· 도착 예정: ' + st0 + '\n· 인원: ' + (sg > 0 ? sg + '명' : '') + ' (150g 체험)\n· 결제: ' + (c.cash ? '현금 (현금영수증 239-88-01134 부탁드립니다)' : '법인카드') + '\n\n감사합니다.'; }
    if (!mm) return EN ? 'Hello,\nThis is ' + nm + ', tour guide from ARBA Travel' + (D.tripId ? ' (' + D.tripId + ')' : '') + '.' : '안녕하세요\n아르바트래블 ' + nm + ' 가이드입니다.' + (D.tripId ? '\n' + D.tripId + ' 팀 관련 연락드립니다.' : '');
    var meal = { 점심: 'L', Lunch: 'L', 저녁: 'D', Dinner: 'D', 아침: 'B', Breakfast: 'B' }[mm[1]];
    var dl = /배달|delivery/i.test(t), tl = +px.tl || 0, inf = +px.inf || 0, H = null, tm = /^\d\d:\d\d$/.test(c.tm || '') ? c.tm : '';
    if (gim && /공항|airport/i.test(t)) { var df = (D.flights || []).filter(function (f) { return f.dir === 'D'; })[0]; H = { name: EN ? 'Incheon Airport ' + ((df && df.term) || 'T1') : '인천공항 ' + ((df && df.term) || 'T1') + (df ? ' (' + df.no + ' ' + df.time + ' 출발)' : ''), address: '' }; dl = true; }
    if (dl && !H) {
      var hs = D.hotels || [], st = String((d && d.stay) || ''); hs.forEach(function (h) { if (!H && h.name && st.indexOf(h.name) >= 0) H = h; }); H = H || hs[0] || {};
      var xm = String(c.x || '').match(/(\d{1,2}:\d{2})\s*까지|until\s*(\d{1,2}:\d{2})/i); if (!tm && xm) tm = xm[1] || xm[2];
    }
    var J = d && d.joint, ex = null; if (dl && !gim && J && J.hotel && c.jt) H = { name: J.hotel, address: J.addr || '' }; if (J && c.jt && J.pax) ex = { label: J.label || J.team, guests: +J.pax, tl: +J.tl || 0 };
    return window.ATK_SMS({ en: EN, name: nm, date: dt, meal: meal, guests: (+px.total || 0) - tl - inf, tl: tl, inf: inf, dl: dl, hotel: H ? H.name : '', addr: H ? H.address : '', time: tm, extra: ex });
  }
  // 할랄 리스트에 가이드·인원·호텔을 넘겨 문자하기 양식을 채움
  function halalUrl(u, D) {
    var g = D.guide || {}, px = mealPx(D), tl = +px.tl || 0, inf = +px.inf || 0, h = (D.hotels || [])[0] || {};
    var q = { g: EN ? (g.name || '') : (g.ko || g.name || ''), n: (+px.total || 0) - tl - inf, tl: tl, inf: inf, h: h.name || '', ha: h.address || '' };
    if (EN) q.en = 1;
    return u + (u.indexOf('?') >= 0 ? '&' : '?') + Object.keys(q).filter(function (k) { return q[k] !== '' && q[k] !== 0 || k === 'n'; }).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  }
  // 🤝 같은 날 같은 곳에 가는 다른 팀과 합동 (예약 한 건으로·뷔페 최소 인원·합동 발권). joint = {team, guide, phone, pax, tl, lead, items:[], meals:['l','d']}
  // 🤝 합동 — 해당 항목 바로 아래 (에버랜드·비발디 발권 / 김밥 / 신촌버거 / 캄풍쿠 15명 뷔페만). d.joint = 상대 팀 정보, item.jt = 그 항목의 합동 내용
  // 🤝 합동 가이드 문자 양식 — 항목별(에버랜드·신촌버거·김밥·캄풍쿠), 주도(인원 많은 팀)/상대 구분 (대표 11/9 22:18)
  function jointMsg(j, it, d) {
    var D = CUR || {}, g = D.guide || {}, nm = EN ? (g.name || '') : (g.ko || g.name || ''), px = mealPx(D), tl = +px.tl || 0, inf = +px.inf || 0, my = (+px.total || 0) - tl - inf;
    // 입장·식사 인원: 단체(JT)는 가이드도 입장 → 포함 / 프라이빗(PT) 드라이빙 가이드는 입장 안 함 → 제외 (대표 11/9 22:35)
    var isJT = /\/JT\//.test(String(D.tripId || '')), oJT = /\/JT\//.test(String(j.team || '')), myG = isJT ? 1 : 0, oG = oJT ? 1 : 0;
    var ot = +j.pax || 0, otl = +j.tl || 0, myT = my + tl + myG, oT = ot + otl + oG, lead = (my + tl + 1) >= (ot + otl + 1), t = String(it.text || ''), dd = fmtD(d.d), tm = it.tm || '';
    function L_(gu, t2, gd, tot) { return EN ? gu + ' guests' + (t2 ? ' + ' + t2 + ' TL' : '') + (gd ? ' + 1 guide' : '') + ' = ' + tot : '손님 ' + gu + '명' + (t2 ? ' + 인솔자 ' + t2 + '명' : '') + (gd ? ' + 가이드 1' : '') + ' = ' + tot + '명'; }
    var myL = L_(my, tl, myG, myT), otL = L_(ot, otl, oG, oT), oName = j.guide + (EN ? "'s team" : ' 팀');
    var gNote = EN ? (isJT ? ' (group tour — guide enters too, unless a free guide ticket is issued)' : ' (private tour — driving guide does not enter)') : (isJT ? ' (단체라 가이드도 입장 — 가이드 무료 티켓 안 나오면 발권)' : ' (프라이빗 — 드라이빙 가이드는 입장 안 함)');
    var oNote = EN ? (oJT ? ' (group — guide enters)' : ' (private — guide does not enter)') : (oJT ? ' (단체 — 가이드 입장)' : ' (프라이빗 — 가이드 입장 안 함)');
    var hi = EN ? 'Hello ' + j.guide + ',\nThis is ' + nm + ', the guide joining you at ' : '안녕하세요 ' + j.guide + ' 가이드님\n' + dd + ' ';
    var body;
    if (/신촌버거|sinchon burger/i.test(t)) {
      body = EN ? hi + 'Everland on ' + dd + '.\n\n' + (lead ? 'I will order Sinchon Burger for both teams.\n· Yours: ' + oT + ' sets (' + otL + ')' + oNote + ' — correct?\n· Delivered to our hotel by 08:00.\n· Shall I hand yours over at Everland (packed), or will your team eat separately inside? Please let me know.' : 'You are ordering Sinchon Burger for both teams.\n· Ours: ' + myT + ' sets (' + myL + ')' + gNote + '\n· Please hand ours over at Everland (packed) / we will eat separately inside — I will confirm which.') + '\nThank you!'
        : hi + '에버랜드 같이 가는 ' + nm + ' 가이드입니다.\n\n' + (lead ? '신촌버거는 저희가 두 팀 것 함께 주문할게요.\n· ' + oName + ': ' + oT + '개 (' + otL + ')' + oNote + ' 맞으실까요?\n· 저희 호텔로 08:00까지 받아요.\n· 에버랜드에서 포장 전달드릴지, 안에서 따로 드실지 알려주세요.' : '신촌버거 함께 주문 부탁드려요.\n· 저희 팀: ' + myT + '개 (' + myL + ')' + gNote + '\n· 에버랜드에서 포장 전달 / 안에서 따로 식사 — 어느 쪽인지 확정해서 알려드릴게요.') + '\n감사합니다!';
    } else if (/에버랜드|everland|비발디|vivaldi|스키|ski/i.test(t)) {
      var pl = /비발디|vivaldi|스키|ski/i.test(t) ? (EN ? 'Vivaldi Park' : '비발디파크') : (EN ? 'Everland' : '에버랜드');
      body = EN ? hi + pl + ' on ' + dd + '.\n\n' + (lead ? 'I will buy the group tickets for both teams, so please confirm your headcount.\n· Ours: ' + myL + gNote + '\n· Yours: ' + otL + oNote + ' — correct?\n· Our arrival: ' + (tm || '__:__') + ' — what time will you arrive?\n· Meet at the ticket office.' : 'You are buying the group tickets for both teams — please check our headcount.\n· Ours: ' + myL + gNote + '\n· Our arrival: ' + (tm || '__:__') + '\n· Where shall we meet?') + '\nThank you!'
        : hi + pl + ' 같이 가는 ' + nm + ' 가이드입니다.\n\n' + (lead ? '저희가 두 팀 합쳐 발권하니 인원 확인 부탁드려요.\n· 저희: ' + myL + gNote + '\n· ' + oName + ': ' + otL + oNote + ' 맞으실까요?\n· 저희 도착 예정 ' + (tm || '__:__') + ' — 도착 시간 알려주세요.\n· 매표소 앞에서 만나요.' : '가이드님이 두 팀 합쳐 발권해 주시니 저희 인원 확인 부탁드려요.\n· 저희: ' + myL + gNote + '\n· 도착 예정 ' + (tm || '__:__') + '\n· 만나는 장소 알려주세요.') + '\n감사합니다!';
    } else if (/김밥|gimbap/i.test(t)) {
      var mK = my + tl + 1, oK = ot + otl + 1, myK = L_(my, tl, 1, mK), otK = L_(ot, otl, 1, oK);
      body = EN ? hi + 'the airport on ' + dd + '.\n\n' + (lead ? 'I will order the gimbap for both teams (one airport delivery).\n· Yours: ' + oK + ' rolls (' + otK + ') — tuna without ham / spicy squid, please tell me the split by the day before.' : 'You are ordering the gimbap for both teams.\n· Ours: ' + mK + ' rolls (' + myK + ') — I will send the tuna / spicy squid split by the day before.\n· I will collect them at the airport.') + '\nThank you!'
        : hi + '같은 편으로 출국하는 ' + nm + ' 가이드입니다.\n\n' + (lead ? '김밥은 저희가 두 팀 것 함께 주문할게요 (공항 배달 1회).\n· ' + oName + ': ' + oK + '줄 (' + otK + ') — 햄 뺀 참치 / 매콤오징어 몇 줄씩인지 전날까지 알려주세요.' : '김밥 함께 주문 부탁드려요.\n· 저희 팀: ' + mK + '줄 (' + myK + ') — 참치 / 매콤오징어 구분은 전날까지 보내드릴게요.\n· 공항에서 받을게요.') + '\n감사합니다!';
    } else if (/캄풍쿠|kampungku/i.test(t)) {
      var mB = my + tl + 1, oB = ot + otl + 1;
      body = EN ? hi + 'Kampungku on ' + dd + '.\n\n' + (lead ? 'I will book the buffet for both teams (15+ pax).\n· Yours: ' + oB + ' (' + L_(ot, otl, 1, oB) + ') — correct?\n· Our arrival: ' + (tm || '__:__') + ' — please match the time.' : 'You are booking the Kampungku buffet for both teams.\n· Ours: ' + mB + ' (' + L_(my, tl, 1, mB) + ')\n· What time shall we arrive?') + '\nThank you!'
        : hi + '캄풍쿠 같이 가는 ' + nm + ' 가이드입니다.\n\n' + (lead ? '뷔페는 저희가 두 팀 합쳐 예약할게요 (15명 이상).\n· ' + oName + ': ' + oB + '명 (' + L_(ot, otl, 1, oB) + ') 맞으실까요?\n· 저희 도착 예정 ' + (tm || '__:__') + ' — 시간 맞춰 주세요.' : '캄풍쿠 뷔페 합쳐서 예약 부탁드려요.\n· 저희 팀: ' + mB + '명 (' + L_(my, tl, 1, mB) + ')\n· 몇 시 도착으로 할까요?') + '\n감사합니다!';
    } else {
      var mX = my + tl + 1;
      body = EN ? hi + mealName(t) + ' on ' + dd + '.\n· Ours: ' + L_(my, tl, 1, mX) + '\n· Our arrival: ' + (tm || '__:__') + '\nThank you!' : hi + (mealName(t) || t) + ' 같이 하는 ' + nm + ' 가이드입니다.\n· 저희: ' + L_(my, tl, 1, mX) + '\n· 도착 예정 ' + (tm || '__:__') + '\n감사합니다!';
    }
    return body;
  }
  function jointHtml(j, d, txt, it) {
    var c = j.phone ? who({ contact: j.guide, phone: j.phone, sms: true, nomap: true, jmsg: jointMsg(j, it || {}, d) }, d) : '';
    return '<span class="joint"><b>🤝 ' + (EN ? 'Joint · ' : '합동 · ') + esc(j.team) + '</b>' + c + '<span class="jt">' + esc(txt).replace(/\*\*(.+?)\*\*/g, '<b class="imp">$1</b>') + '</span>' +
      '<span class="x">' + (EN ? '💳 Whoever pays with the corporate card settles the receipt' : '💳 법인카드로 결제한 가이드가 영수증 정산') + '</span></span>';
  }
  // 시간 입력 정리: "1100"→"11:00", "930"→"09:30" (대표 11/9 21:57)
  function normTm(v) { v = String(v || '').trim(); var m = v.match(/^(\d{1,2})[:.]?(\d{2})$/); if (!m) return ''; var h = +m[1], mi = +m[2]; if (h > 23 || mi > 59) return ''; return (h < 10 ? '0' : '') + h + ':' + (mi < 10 ? '0' : '') + mi; }
  var WK2 = ['일', '월', '화', '수', '목', '금', '토'], WE2 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ME2 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtD(dd) { var t = new Date(dd + 'T00:00:00'); if (isNaN(t)) return dd; return EN ? WE2[t.getDay()] + ', ' + t.getDate() + ' ' + ME2[t.getMonth()] : (t.getMonth() + 1) + '월 ' + t.getDate() + '일(' + WK2[t.getDay()] + ')'; }
  function LS(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  // 예약 시간 변경 문자 (이미 시간이 있는데 다른 시간을 넣으면 신규 예약이 아니라 변경, 대표 11/9 22:35)
  function chgTimeMsg(it, d, prev, next) {
    var D = CUR || {}, g = D.guide || {}, nm = EN ? (g.name || '') : (g.ko || g.name || ''), px = mealPx(D), tl = +px.tl || 0, inf = +px.inf || 0, gu = (+px.total || 0) - tl - inf, tot = gu + tl + 1;
    if (it.sb) { var sg = (+px.total || 0) - inf; return '안녕하세요 사장님\n아르바트래블코리아 ' + (g.ko || g.name || '') + ' 가이드입니다.\n딸기체험 도착 시간 변경 부탁드립니다.\n\n기존: ' + fmtD(d.d) + ' ' + prev + '\n변경: ' + fmtD(d.d) + ' ' + next + '\n인원: ' + (sg > 0 ? sg + '명' : '') + '\n\n감사합니다.'; }
    var mk = mealKey(it.text), mealW = EN ? ({ b: 'breakfast', l: 'lunch', d: 'dinner' })[mk] || '' : ({ b: '아침', l: '점심', d: '저녁' })[mk] || '', dd = fmtD(d.d);
    return EN ? 'Hello,\nThis is ' + nm + ', tour guide from ARBA Travel.\nPlease change our booking time.\n\nFrom: ' + dd + ' ' + mealW + ' ' + prev + '\nTo: ' + dd + ' ' + mealW + ' ' + next + '\nPax: ' + tot + ' (' + gu + ' guests' + (tl ? ' + ' + tl + ' tour leader' : '') + ' + 1 guide)\n\nPlease confirm. Thank you!'
      : '안녕하세요\n아르바트래블 ' + nm + ' 가이드입니다.\n예약 시간 변경 부탁드립니다.\n\n기존: ' + dd + ' ' + mealW + ' ' + prev + '\n변경: ' + dd + ' ' + mealW + ' ' + next + '\n인원: 총 ' + tot + '명 (손님 ' + gu + '명' + (tl ? ' + 인솔자 ' + tl + '명' : '') + ' + 가이드 1명)\n\n확인 부탁드립니다. 감사합니다!';
  }
  var RT = {}; // 식당 예약 시간 (가이드가 문자 버튼 누를 때 입력, 이 휴대폰 + 서버 rt:<슬러그>)
  var GEXP = null; // 서버가 센 가이드 경력 {n, exp}
  var SRT = {}; // 서버에 저장된 예약 시간 (회사·누가 열어도 보임, 11/10)
  function rtPost(r, t) { try { fetch(API, { method: 'POST', body: JSON.stringify({ act: 'rt', slug: SLUG, r: r, tm: t || '' }) }).then(function (x) { return x.json(); }).then(function (j) { if (j && j.ok) { if (t) SRT[r] = t; else delete SRT[r]; } }).catch(function () { }); } catch (e) { } }
  // 🔒 이름 워터마크: 본인 기기 0.8% (거의 안 보임) / 다른 기기 진하게 / 인쇄·PDF 진하게 (대표 11/9 23:08)
  // 대표 확인 전: 예시 지침서(demo)와 secure:true 인 지침서만. 확정되면 기본 켜기로 바꿈
  function SECURE(D) { return D.secure !== false; } // 11/9 대표 확정: 모든 지침서 (끄려면 "secure":false)
  function watermark(D) {
    var g = D.guide || {}, nm = (g.ko || g.name || ''), ph = String(g.phone || '').replace(/\D/g, ''), sub = (D.tripId || '') + (ph ? ' · 010-****-' + ph.slice(-4) : '');
    function svg(a, big) { var w = big ? 280 : 260, h = big ? 190 : 170; return 'url("data:image/svg+xml;utf8,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h + "'><g transform='rotate(-24 " + w / 2 + " " + h / 2 + ")' font-family='sans-serif' font-weight='800' fill='rgba(176,38,75," + a + ")'><text x='8' y='" + (h / 2 - 4) + "' font-size='" + (big ? 20 : 17) + "'>" + nm + " 가이드님 전용</text><text x='12' y='" + (h / 2 + 18) + "' font-size='11'>" + sub + "</text></g></svg>") + '")'; }
    var old = document.getElementById('atkwm'); if (old) old.remove();
    var wm = document.createElement('div'); wm.id = 'atkwm'; wm.className = OWN ? 'wm own' : 'wm other'; wm.style.backgroundImage = svg(OWN ? 0.008 : 0.24, !OWN); document.body.appendChild(wm);
    var st = document.getElementById('atkwmp'); if (!st) { st = document.createElement('style'); st.id = 'atkwmp'; document.head.appendChild(st); }
    st.textContent = '@media print{#atkwm{background-image:' + svg(0.22, true) + ' !important;position:fixed;-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
  }
  // 🍓 딸기체험 = 윤기네 유기농 딸기농장 (대표 2026-11-29: 올해는 윤기네만, 1인 12,000원 법인카드, 가이드가 미리 예약 — claude/tour_voucher/지침서규칙_딸기체험_윤기네.md)
  var SB_RE = /딸기|strawberr/i, SB = { phone: '010-9918-8270', addr: '경기 남양주시 조안면 송촌리 356-1', photo: 'https://vvd.bz/cErR' };
  function sbFix(it) {
    if (!it || !SB_RE.test(String(it.text || ''))) return it;
    var o = {}; for (var k in it) o[k] = it[k];
    o.cash = !!(it.cash || /현금영수증|cash receipt/i.test(String(it.x || ''))); o.phone = SB.phone; o.sms = true; o.sb = 1; o.contact = ''; o.callLabel = EN ? 'Book' : '예약';
    o.map = 'https://map.naver.com/p/search/' + encodeURIComponent(SB.addr);
    o.note = (/윤기네|yungi/i.test(o.text) ? '' : (EN ? "Yungi's Organic Strawberry Farm · " : '윤기네 유기농 딸기농장 · ')) + (o.cash ? (EN ? '150g cup · KRW 12,000 per person, cash + cash receipt · **book in advance**' : '체험 150g · 1인 12,000원 현금 + 현금영수증 · **미리 예약**') : (EN ? '150g cup · KRW 12,000 per person (adult/child same), company card · **book in advance**' : '체험 150g · 1인 12,000원 (성인·아동 같음) 법인카드 · **미리 예약**'));
    return o;
  }
  // 12/25 대표 승인: 글을 줄인 딸기체험 안내 — 같은 내용을 세 묶음으로 (체험비는 위 줄에 이미 있어 뺌, 성인·아동 같음은 위 줄로 옮김)
  function sbHtml() {
    var r = EN
      ? [['Tell the guests', 'Coats off before entering · pick what you touch · no eating in the field · nothing in pockets'],
         ['On-site sales (guests pay)', 'Jam 2 jars · strawberries 1 pack (400g), KRW 20,000 each — cash, card +10%'],
         ['Your commission', 'KRW 5,000 per jam set or pack — not from the farm; paid with your daily fee after we confirm the numbers with you']]
      : [['손님께', '외투는 벗고 입장 · 만진 딸기는 꼭 따기 · 밭에서 먹지 않기 · 주머니에 넣지 않기'],
         ['현장 판매 (손님 결제)', '딸기잼 2병 · 딸기 1팩(400g) 각 20,000원 — 현금, 카드는 +10%'],
         ['가이드님 커미션', '잼·딸기 각 5,000원 — 농장에서 받지 않고, 회사가 수량을 확인한 뒤 일비와 함께 입금']];
    return '<details class="sbx sbx2"><summary>🍓 ' + (EN ? 'Strawberry farm guide' : '딸기체험 안내') + '</summary>' + r.map(function (g) { return '<p><b>' + esc(g[0]) + '</b>' + esc(g[1]) + '</p>'; }).join('') +
      '<div>' + esc(SB.addr) + ' · <a target="_blank" rel="noopener" href="' + SB.photo + '">' + (EN ? '📷 Cup photo' : '📷 체험컵 사진') + '</a></div></details>';
  }
  // 🛍 아리랑 잡화(동대문) 커미션 — 매장이 회사로 전액 입금, 회사가 확인 후 일비와 함께 지급 (대표 2026-12-25 20:55, claude/규칙_아리랑잡화_커미션입력페이지_20261225.md). 비율·금액은 적지 않음
  var AR_RE = /아리랑|arirang/i;
  function arHtml(it) { if (!AR_RE.test(String(it.text || ''))) return ''; return '<span class="x ari">🛍 <b class="imp">' + (EN ? 'Do not take the commission at the shop' : '커미션은 매장에서 받지 않아요') + '</b> — ' + (EN ? 'the shop pays it all to the company, and we pay you with your daily fee once we have confirmed it' : '매장이 회사로 전액 입금하고, 회사가 확인한 뒤 일비와 함께 입금해요') + '</span>'; }
  // ⛷ 비발디 스키투어 — 일정 줄에서 진행 방법·여행사 확인증 페이지로 (대표 2026-11-29, claude/tour_voucher/지침서규칙_비발디스키투어_2627.md)
  var VV_RE = /비발디|vivaldi|스노위랜드|snowyland/i;
  function vvHtml(it, d) { if (!VV_RE.test(String(it.text || ''))) return ''; return '<a class="vvbtn" href="/vivaldi/?v=' + encodeURIComponent(SLUG || '') + '&d=' + esc((d && d.d) || '') + '">⛷ ' + (EN ? 'Vivaldi ski tour — how to run it · agency confirmation (MUST be printed on paper)' : '비발디 진행 방법 · 여행사 확인증 (🖨 꼭 종이로 출력)') + ' ›</a>'; }
  // 🕌 비발디 기도실 = 올해는 세이지 Ⅰ만 (대표 2026-12-23) — 옛 자료의 세이지Ⅱ·라벤더 문구도 여기서 바꿔 보여줌
  var VP_WA = 'https://wa.me/?text=%F0%9F%95%8C%20Prayer%20room%20at%20Vivaldi%20Park%3A%20SAGE%20I%20%28Sonobelle%20Tower%20A%29%0AVideo%20and%20step-by-step%20photos%20to%20find%20it%3A%0Ahttps%3A//arbatravelkorea.github.io/vivaldi/pray/';
  function vvPray(d) { return /세이지|라벤더|\bsage\b|lavender/i.test(String(d.prayPlace || '')) || (d.items || []).some(function (it) { return VV_RE.test(String(it.text || '')); }); }
  function prayHtml(d) {
    if (!vvPray(d)) return d.prayPlace ? '<div class="pp">' + esc(d.prayPlace) + '</div>' : '';
    return '<div class="pp">' + (EN ? 'Prayer place (Vivaldi): Sonobelle Tower A, SAGE I only, the door left of SAGE II' : '기도 장소 (비발디): 소노벨타워 A 세이지 Ⅰ (SAGE Ⅰ) — 올해는 이곳만, 세이지 Ⅱ 왼쪽 문') + '</div>' +
      '<a class="vvbtn" target="_blank" rel="noopener" href="' + VP_WA + '">💬 ' + (EN ? 'Send the route to the guest WhatsApp group' : '손님 왓츠앱방에 길 안내 보내기') + '</a>' +
      '<a class="vvbtn" target="_blank" rel="noopener" href="/vivaldi/pray/">👀 ' + (EN ? 'Preview the route (video, photos)' : '길 안내 미리 보기 (영상·사진)') + '</a>';
  }

  function smsHref(c, d) { return 'sms:' + num(c.phone) + '?&body=' + encodeURIComponent(smsBody(c, d)); }
  function who(c, d) {
    if (!c) return '';
    var pl = c.nomap ? '' : placeOf(c), mp = c.map || halalLink(pl);
    if (!c.phone) { if (c.nomap || !(c.map || (pl && /^(점심|저녁|아침|Lunch|Dinner|Breakfast)\s*[—–-]/.test(c.text || '')))) return ''; return '<span class="who"><a class="mini nm" target="_blank" rel="noopener" href="' + esc(mp || ('https://map.naver.com/p/search/' + encodeURIComponent(pl))) + '"><img src="' + (window.ATK_IMG || '/img/') + 'naver_map.png" alt="' + L.map + '"></a>' + (c.note ? ' <span class="x">' + esc(c.note).replace(/\*\*(.+?)\*\*/g, '<b class="imp">$1</b>') + '</span>' : '') + '</span>'; }
    return '<span class="who">' + (c.contact ? esc(c.contact) + ' ' : '') + '<a class="mini" href="tel:' + num(c.phone) + '">' + ((c.callLabel || (/^(점심|저녁|아침|Lunch|Dinner|Breakfast)\s*[—–-]/.test(c.text || '') ? L.reserve : '')) ? '📞 ' + esc(c.callLabel || L.reserve) : L.call) + '</a>' + (c.sms ? '<a class="mini" href="' + esc(smsHref(c, d)) + '">' + L.sms + '</a>' : '') +
      ((pl || mp) ? '<a class="mini nm" target="_blank" rel="noopener" href="' + esc(mp || ('https://map.naver.com/p/search/' + encodeURIComponent(pl))) + '"><img src="' + (window.ATK_IMG || '/img/') + 'naver_map.png" alt="' + L.map + '"></a>' : (c.nomap ? '' : cpBtn(c.phone))) + (c.note ? ' <span class="x">' + esc(c.note).replace(/\*\*(.+?)\*\*/g, '<b class="imp">$1</b>') + '</span>' : '') + '</span>';
  }

  // 손님 첫 인사 (영어) — 대표 확정 템플릿 (claude/tour_voucher/가이드_왓츠앱_자기소개_템플릿.md 2026-11-06). WhatsApp wa.me/?text= 로 자동 입력
  var WX_LO = { SEL: [-6, -4, 1, 7, 12, 18, 23, 24, 18, 10, 3, -3], JJU: [2, 2, 6, 10, 15, 19, 24, 25, 21, 15, 9, 4], BUS: [-1, 1, 5, 10, 15, 19, 23, 25, 20, 14, 8, 2] };
  var WX_HI = { SEL: [2, 5, 11, 18, 23, 27, 30, 31, 27, 20, 12, 5], JJU: [9, 10, 13, 18, 22, 25, 29, 31, 27, 22, 16, 11], BUS: [8, 10, 13, 18, 22, 24, 28, 30, 26, 22, 15, 10] };
  var FRUIT = ['🍓🍊 strawberries & Jeju tangerines (gyul)', '🍓🍊 strawberries & Hallabong oranges', '🍓🍊 strawberries & Cheonhyehyang oranges', '🍓🍈 strawberries & Korean melon (chamoe, early)', '🍈🍅 Korean melon (chamoe) & cherry tomatoes', '🍈🍉 Korean melon & watermelon', '🍉🍑 watermelon & peaches', '🍑🍇 peaches & grapes', '🍇🍐 Shine Muscat grapes & Korean pears', '🍎🍐 apples & Korean pears', '🍎🟠 apples & persimmons', '🍊🍓 Jeju tangerines & strawberries'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WXR = null; // 투어 기간 실제 예보 {lo,hi} (Open-Meteo 받으면 채움)
  function greet(D) {
    if (D.greeting) return D.greeting;
    var GH = D.greet || {};
    if (GH.handover) {
      var gg = D.guide || {}, nm = gg.eng || gg.name || '', hd = GH.handover, hm = +hd.slice(5, 7), hdd = +hd.slice(8, 10);
      var dl = (D.days || []).map(function (d) { return d.d; }).filter(Boolean), last = GH.until || dl[dl.length - 1] || hd;
      var lm = +last.slice(5, 7), ldd = +last.slice(8, 10);
      var span = GH.span ? GH.span : last === hd ? hdd + ' ' + MON[hm - 1] : (hm === lm ? hdd + '–' + ldd + ' ' + MON[hm - 1] : hdd + ' ' + MON[hm - 1] + '–' + ldd + ' ' + MON[lm - 1]);
      return 'Hi everyone! 😊\nI\'m ' + nm + ', and I\'ll be your tour guide on ' + span + (GH.prev ? ', taking over from ' + GH.prev : '') + '. Thank you for traveling with ARBA Travel!\n\n' +
        (GH.prev ? GH.prev + ' has shared your preferences with me, so please feel free to tell me anything else you\'d like.\n' : '') +
        '🕌 I\'ll arrange suitable places for prayer, and all meals will be Halal.\n\n' +
        '⏰ Tomorrow I\'ll pick you up at: (time) / (place)\n\nFeel free to message me here anytime. See you tomorrow! 🇰🇷\n— ' + nm;
    }
    var g = D.guide || {}, name = g.eng || g.name || '', G = D.greet || {}, loc = D.loc || 'SEL';
    var ds = (D.days || []).map(function (d) { return d.d; }).filter(Boolean), d0 = ds[0] || '', d1 = ds[ds.length - 1] || d0;
    var m0 = +d0.slice(5, 7) || 11, m1 = +d1.slice(5, 7) || m0, y = d0.slice(0, 4);
    var per = m0 === m1 ? (+d0.slice(8)) + '–' + (+d1.slice(8)) + ' ' + MON[m0 - 1] + ' ' + y : (+d0.slice(8)) + ' ' + MON[m0 - 1] + '–' + (+d1.slice(8)) + ' ' + MON[m1 - 1] + ' ' + y;
    var lo = WXR ? WXR.lo : (WX_LO[loc] || WX_LO.SEL)[m0 - 1], hi = WXR ? WXR.hi : (WX_HI[loc] || WX_HI.SEL)[m0 - 1];
    var wl = lo < 0 ? 'very cold, below 0°C at night. Please bring a thick winter coat, gloves and a scarf.' : lo <= 5 ? 'cold in the morning and evening. A warm jacket and layers are recommended.' : hi >= 28 ? 'hot and humid. Light clothes, a hat and sunscreen are recommended.' : lo >= 15 ? 'pleasant but cooler at night. A light jacket is enough.' : 'cool, especially in the morning and evening. A jacket and layers are recommended.';
    if (m0 >= 7 && m0 <= 9) wl += ' Rain is likely — please bring a small umbrella.';
    // 경력 = 서버 자동(GEXP: 지난 ARBA 투어 수) 우선, 없으면 JSON greet.exp (11/14 대표) · "looking forward" 줄은 모두에게
    var ex = (GEXP && GEXP.exp) || G.exp || 'new', fwd = "I'm really looking forward to meeting you all and making this a comfortable, memorable trip.";
    var exp = ex === 'new' ? fwd : (ex === 'before' ? "I've guided Muslim groups with ARBA before, so you're in good hands. " : "I've guided many Muslim groups with ARBA, so you're in good hands. ") + fwd;
    var taxi = G.taxi != null ? G.taxi : /\/JT\//.test(D.tripId || '');
    var ap = loc === 'JJU' ? 'Jeju Airport' : loc === 'BUS' ? 'Gimhae Airport' : 'Incheon Airport';
    var tips = ["🗺️ Use Naver Map instead of Google Maps — it's much more accurate in Korea."];
    if (lo < 0) tips.push('🔥 Hand warmers (hot packs) are sold at convenience stores — very useful on freezing days!');
    if (taxi) tips.push('🚕 For taxis, please use the Kakao T app.');
    tips.push("🛂 With K-ETA, you don't need the Arrival Card. Keep your passport handy.");
    return 'Hi everyone! 😊\nI\'m ' + name + ', your tour guide in Korea for ' + per + '. Thank you for choosing ARBA Travel!\n\n' + exp + '\n\n' +
      '🍽️ All meals are Halal — please tell me about any allergies in advance.\n🕌 I\'ll arrange suitable places for prayer during the trip.\n' +
      '🧥 Weather: ' + lo + '–' + hi + '°C, ' + wl + '\n' + FRUIT[m0 - 1].split(' ')[0] + ' Seasonal fruit now: ' + FRUIT[m0 - 1].split(' ').slice(1).join(' ') + " — I'll stop by a fruit shop if you're interested!\n\n" +
      'Useful tips:\n' + tips.join('\n') + '\n\n' +
      "✈️ I'll meet you at the " + ap + ' arrival exit with an ARBA Travel sign.\n\n' +
      'Feel free to message me here anytime. See you soon in Korea! 🇰🇷\n— ' + name;
  }
  // 날씨 (Open-Meteo, 키 없음, 16일 예보) — WMO 코드 → 이모지
  function wxIcon(c) { c = +c; if (c === 0) return '☀️'; if (c <= 2) return '🌤'; if (c === 3) return '☁️'; if (c <= 49) return '🌫'; if (c <= 57) return '🌦'; if (c <= 67) return '🌧'; if (c <= 77) return '🌨'; if (c <= 82) return '🌧'; if (c <= 86) return '🌨'; return '⛈'; }
  function weather(loc) {
    var ll = (window.PRAYER_LOC || {})[loc] || (window.PRAYER_LOC || {}).SEL || [37.57, 126.98];
    var u = 'https://api.open-meteo.com/v1/forecast?latitude=' + ll[0] + '&longitude=' + ll[1] + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=16';
    return fetch(u).then(function (r) { return r.json(); }).then(function (j) {
      var d = j.daily || {}, out = {}; (d.time || []).forEach(function (t, i) { out[t] = { c: d.weather_code[i], hi: Math.round(d.temperature_2m_max[i]), lo: Math.round(d.temperature_2m_min[i]), mm: Math.round((d.precipitation_sum[i] || 0) * 10) / 10, pp: d.precipitation_probability_max[i] }; });
      return out;
    }).catch(function () { return {}; });
  }
  var OFF = 0, L = L_KO, EN = false, SLUG = '', CUR = {}, ORIG = null, CHG = null, OWN = true;

  // ===== v3 테스트 (2026-12-19): 지금 할 일 · 예약 현황 · 위쪽 메뉴 · 앱 안 입력창 (prompt/alert/confirm 대신) =====
  function TODAY() { var P = new URLSearchParams(location.search), q = P.get('today') || window.ATK_TODAY; if (q) return q; var n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }
  function addD(ymd, k) { var p = ymd.split('-'), t = new Date(+p[0], +p[1] - 1, +p[2] + k); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  function md(ymd) { var p = String(ymd).split('-'); return (+p[1]) + '/' + (+p[2]); }
  // 호텔 체크인·체크아웃 글에서 날짜 읽기 (base = 투어 첫날, 해가 바뀌는 팀은 가장 가까운 해로). 못 읽으면 ''
  var HT_MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function htDate(txt, base) {
    var t = String(txt || ''), m = t.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/) || t.match(/(\d{1,2})\/(\d{1,2})/), mo = 0, dd = 0, e;
    if (m) { mo = +m[1]; dd = +m[2]; }
    else if ((e = t.match(/(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i))) { dd = +e[1]; mo = HT_MON[e[2].toLowerCase()]; }
    else if ((e = t.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})/i))) { mo = HT_MON[e[1].toLowerCase()]; dd = +e[2]; }
    if (!(mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31) || !/^\d{4}-\d\d-\d\d$/.test(base || '')) return '';
    var y = +base.slice(0, 4), b = new Date(base + 'T00:00:00'), best = '', gap = 1e18;
    [y - 1, y, y + 1].forEach(function (yy) { var c = yy + '-' + String(mo).padStart(2, '0') + '-' + String(dd).padStart(2, '0'), g = Math.abs(new Date(c + 'T00:00:00') - b); if (g < gap) { gap = g; best = c; } });
    return best;
  }
  function nowHM() { var n = new Date(); return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); }
  // 앱 안 입력창 — 휴대폰 기본 팝업(prompt) 대신. o = {title, body, fields:[{id,type,label,value,ph}], ok, cancel, extra:[{label,val}]} → cb(values|null, extraVal)
  function sheet(o, cb) {
    var old = document.getElementById('atksheet'); if (old) old.remove();
    var s = document.createElement('div'); s.id = 'atksheet'; s.className = 'sheet';
    s.innerHTML = '<div class="sh-bg" data-sh="x"></div><div class="sh-box" role="dialog" aria-modal="true"><b class="sh-t">' + esc(o.title || '') + '</b>' + (o.body ? '<p class="sh-b">' + nl(o.body) + '</p>' : '') +
      (o.fields || []).map(function (f) { return '<label class="sh-f"><span>' + esc(f.label || '') + '</span><input id="' + esc(f.id) + '" type="' + (f.type || 'text') + '" value="' + esc(f.value || '') + '" placeholder="' + esc(f.ph || '') + '"' + (f.type === 'tel' ? ' inputmode="tel"' : '') + '></label>'; }).join('') +
      '<div class="sh-btns">' + (o.extra || []).map(function (x, i) { return '<button type="button" class="btn" data-sh="e' + i + '">' + esc(x.label) + '</button>'; }).join('') +
      (o.cancel === false ? '' : '<button type="button" class="btn" data-sh="x">' + esc(o.cancel || (EN ? 'Cancel' : '취소')) + '</button>') +
      '<button type="button" class="btn red" data-sh="ok">' + esc(o.ok || (EN ? 'OK' : '확인')) + '</button></div></div>';
    document.body.appendChild(s); var f0 = s.querySelector('input'); if (f0) setTimeout(function () { try { f0.focus(); } catch (e) { } }, 50);
    function vals() { var v = {}; (o.fields || []).forEach(function (f) { v[f.id] = (document.getElementById(f.id) || {}).value || ''; }); return v; }
    s.addEventListener('click', function (ev) { var b = ev.target.closest('[data-sh]'); if (!b) return; var k = b.dataset.sh; if (k === 'x') { s.remove(); cb(null); } else if (k === 'ok') { var v = vals(); s.remove(); cb(v); } else { s.remove(); cb(vals(), (o.extra[+k.slice(1)] || {}).val); } });
    s.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { s.remove(); cb(null); } if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') { var v = vals(); s.remove(); cb(v); } });
  }
  function toast(m) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  // 예약할 곳 = 전화가 있는 식사·딸기·김밥·배달 항목 (가이드가 바꾼 순서 그대로)
  function bookings(D) {
    var out = [];
    (D.days || []).forEach(function (d) { (d.items || []).forEach(function (it0, ii) { var it = sbFix(it0), t = String(it.text || ''); if (!it.phone) return; if (!(mealKey(t) || it.sb || /김밥|gimbap|배달|delivery|버거|burger/i.test(t))) return;
      var r = it._r || (d.d + ':' + ii), rt = LS('atk:rt:' + SLUG + ':' + r) || SRT[r] || '', due = addD(d.d, -1);
      out.push({ d: d.d, r: r, it: it, name: (placeOf(it) || t).replace(/^(점심|저녁|아침)\s*[—–-]\s*/, '').replace(/\s+[—–]\s.*$/, ''), meal: ({ l: L.meal[1], d: L.meal[2], b: L.meal[0] })[mealKey(t)] || (it.sb ? (EN ? 'Strawberry farm' : '딸기체험') : /김밥|gimbap/i.test(t) ? (EN ? 'Gimbap' : '김밥') : ''), rt: rt, due: due, callOnly: it.sms === false, tm: it.tm || '' }); }); });
    return out;
  }
  // 12/20 대표(2차): 「예약했어요」 대신 「예약하기」 — 누르면 그 식당 방식대로 바로 연결 (문자 되는 곳 = 시간 넣고 채워진 예약 문자 / 전화만 = 전화 걸기).
  // 지침서로 돌아오면 「예약됐어요?」를 묻고 시간을 받으면 예약 완료 (이 휴대폰 + 서버 rt 기록 = 회사도 보임). 문자·전화 없이 이미 한 곳은 「이미 했어요」.
  function bkDoneBtn(b) { return '<button type="button" class="bk-done" data-bkgo="' + esc(b.r) + '">' + (b.callOnly ? '📞 ' : '💬 ') + (EN ? 'Book' : '예약하기') + '</button>'; }
  function bkFind(r) { var b = bookings(CUR).filter(function (x) { return x.r === r; })[0]; if (!b) return null; b.day = (CUR.days || []).filter(function (d) { return d.d === b.d; })[0] || { d: b.d }; return b; }
  function bkSave(r, t) { LS('atk:rt:' + SLUG + ':' + r, t); RT[r] = t; if (t !== (SRT[r] || '')) { rtPost(r, t); SRT[r] = t; } }
  function bkAsk(r, t0) { var b = bkFind(r); if (!b) return;
    sheet({ title: (EN ? 'Booked? — ' : '예약됐어요? — ') + b.name, body: EN ? 'If the restaurant confirmed, enter the booked time. It shows as booked here and for the office.' : '식당에서 확인을 받았으면 예약 시간을 넣어 주세요. 여기와 회사에 「예약 완료」로 보여요.', fields: [{ id: 'shTm', type: 'time', label: EN ? 'Booked time' : '예약 시간', value: t0 || RT[r] || b.tm || '' }], cancel: EN ? 'Not yet' : '아직이에요', ok: EN ? 'Booked' : '예약됐어요' }, function (vv) {
      LS('atk:bkp:' + SLUG, null); if (!vv) return; var t = normTm(vv.shTm); if (!t) { toast(EN ? 'Enter the time, e.g. 12:00' : '시간을 넣어주세요 (예: 12:00)'); bkAsk(r, t0); return; }
      bkSave(r, t); toast((EN ? 'Booked ' : '예약 완료 ') + t); redraw(); }); }
  function bkPending() { var p = null; try { p = JSON.parse(LS('atk:bkp:' + SLUG) || 'null'); } catch (e) { } if (!p || !p.r || Date.now() - (p.at || 0) > 6 * 3600e3) return; if (document.getElementById('atksheet')) return; bkAsk(p.r, p.t); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(bkPending, 400); });
  document.addEventListener('click', function (ev) {
    var al = ev.target.closest('[data-bkalready]'); if (al) { ev.preventDefault(); ev.stopPropagation(); bkAsk(al.dataset.bkalready); return; }
    var g = ev.target.closest('[data-bkgo]'); if (!g) return; ev.preventDefault(); ev.stopPropagation(); var r = g.dataset.bkgo, b = bkFind(r); if (!b) return; var it = b.it;
    if (b.callOnly || !it.phone) { LS('atk:bkp:' + SLUG, JSON.stringify({ r: r, at: Date.now() })); location.href = 'tel:' + num(it.phone || ''); return; }
    sheet({ title: (EN ? 'Book by text — ' : '예약 문자 — ') + b.name, body: EN ? 'Enter the arrival time. The text opens with date, time and head count filled in.' : '도착 시간을 넣으면 날짜·시간·인원이 채워진 예약 문자가 열려요.', fields: [{ id: 'shTm', type: 'time', label: EN ? 'Arrival time' : '도착 시간', value: RT[r] || it.tm || '' }], ok: EN ? 'Open text' : '문자 열기', extra: [{ label: EN ? 'Call instead' : '전화로 할게요', val: 'tel' }] }, function (vv, ex) {
      if (!vv) return; if (ex === 'tel') { LS('atk:bkp:' + SLUG, JSON.stringify({ r: r, at: Date.now() })); location.href = 'tel:' + num(it.phone); return; }
      var t = normTm(vv.shTm), c2 = JSON.parse(JSON.stringify(it)); if (t) c2.tm = t; LS('atk:bkp:' + SLUG, JSON.stringify({ r: r, t: t, at: Date.now() })); location.href = smsHref(c2, b.day); }); }, true);
  function bkState(b, today) { if (b.rt) return 'ok'; if (today > b.d) return 'past'; if (today >= b.due) return 'late'; return 'todo'; }
  function bkRow(b, today) {
    var st = bkState(b, today), lab = st === 'ok' ? (EN ? 'Booked ' : '예약 ') + b.rt : st === 'past' ? (EN ? 'Done' : '지남') : st === 'late' ? (today > b.due ? (EN ? 'Was due yesterday — check now' : '어제까지였어요 — 바로 확인') : (EN ? 'Book today' : '오늘까지 예약')) : (EN ? 'By ' : '') + md(b.due) + (EN ? '' : '까지 예약');
    return '<li class="bk ' + st + '"><button type="button" class="bk-go" data-go="' + esc(b.r) + '" data-gd="' + esc(b.d) + '"><span class="bk-d">' + md(b.d) + ' ' + esc(b.meal) + '</span><b>' + esc(b.name) + '</b><span class="bk-how">' + (b.callOnly ? (EN ? 'phone only' : '전화 예약만') : (EN ? 'text or call' : '문자·전화')) + '</span></button><span class="bk-r"><span class="bk-s">' + esc(lab) + '</span>' + (st === 'todo' || st === 'late' ? bkDoneBtn(b) + '<button type="button" class="lnk bk-al" data-bkalready="' + esc(b.r) + '">' + (EN ? 'Already booked' : '이미 했어요') + '</button>' : '') + '</span></li>';
  }
  function depInfo(D) { var f = (D.flights || []).filter(function (x) { return x.dir === 'D'; })[0]; if (!f || !/^\d\d:\d\d$/.test(f.time || '')) return null; var h = +f.time.slice(0, 2), m = +f.time.slice(3), pre = f.ap === 'ICN' ? 180 : 110;
    function hm(x) { x = (x + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); } var t = h * 60 + m; return { f: f, ap: hm(t - pre), dep: hm(t - pre - 65), lobby: hm(t - pre - 80), dawn: h < 9 }; }
  function nowCard(D) {
    var today = TODAY(), days = D.days || [], first = (days[0] || {}).d, last = (days[days.length - 1] || {}).d, BK = bookings(D), K = D.links || {}, C = D.company || {}, h = ''; NOWBK = {};
    var nlB = K.namelists && K.namelists.length ? '<button type="button" class="btn nlbtn">📋 ' + (EN ? 'Name list' : '명단·여권번호') + '</button>' : '', sgB = K.sign ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(K.sign) + '">🪧 ' + (EN ? 'Airport sign' : '공항 피켓') + '</a>' : '';
    if (!first) return '';
    if (today < first) {
      var left = Math.round((new Date(first + 'T00:00:00') - new Date(today + 'T00:00:00')) / 864e5), todo = BK.filter(function (b) { return bkState(b, today) !== 'ok'; }), ok = BK.length - todo.length;
      var wa = (K.hint || '').match(/(\d{1,2}\/\d{1,2})까지/);
      h = '<b class="nw-t">' + (EN ? 'Tour starts in ' + left + ' day' + (left > 1 ? 's' : '') : '투어 시작까지 ' + left + '일') + '</b><p class="nw-s">' + (EN ? 'Bookings ' + ok + ' of ' + BK.length + ' done' : '예약 ' + BK.length + '곳 중 ' + ok + '곳 완료') + '</p>' + (wa || K.wa ? (function () { var a1 = !!LS('atk:wa1:' + SLUG), a2 = !!LS('atk:wa2:' + SLUG); return '<button type="button" class="nw-wa' + (a2 ? ' done' : '') + '"><span class="nw-ck">' + (a2 ? '✅' : a1 ? '◐' : '⬜') + '</span>' + (EN ? 'Join WhatsApp group → send greeting' : '단톡방 입장 → 인사말 보내기') + (wa ? (EN ? ' (by ' + wa[1] + ')' : ' (' + wa[1] + '까지)') : '') + '</button>'; })() : '') +
        (todo.length ? '<ul class="bkl">' + todo.slice(0, 3).map(function (b) { NOWBK[b.r] = 1; return bkRow(b, today); }).join('') + '</ul>' + (todo.length > 3 ? '<a class="nw-more" href="#s-book">' + (EN ? 'All bookings' : '예약 현황 전체') + ' (' + todo.length + ') ↓</a>' : '') : '<p class="nw-s">' + (EN ? 'All bookings recorded.' : '예약이 모두 기록돼 있어요.') + '</p>');
    } else if (today <= last) {
      var di = days.map(function (d) { return d.d; }).indexOf(today), d = days[di];
      if (!d) return '';
      var nh = nowHM(), nx = (d.items || []).filter(function (it) { return it.tm && it.tm >= nh; })[0], tmr = BK.filter(function (b) { return b.d === addD(today, 1) && bkState(b, today) !== 'ok'; });
      h = '<b class="nw-t">' + (EN ? 'Today · day ' : '오늘 · ' ) + (di + 1) + (EN ? '' : '일차') + ' (' + esc(d.label) + ')</b>' +
        (nx ? '<p class="nw-next"><span>' + (EN ? 'Next' : '다음') + ' ' + esc(nx.tm) + '</span> ' + esc(nx.text) + '</p>' : '') +
        (tmr.length ? '<p class="nw-s">' + (EN ? 'Book for tomorrow:' : '내일 예약 확인:') + '</p><ul class="bkl">' + tmr.map(function (b) { NOWBK[b.r] = 1; return bkRow(b, today); }).join('') + '</ul>' : '') +
        rcToday(today, nh); // 12/25 대표: 「오늘 일정 보기」 버튼 없음 — 오늘 일정 카드가 바로 아래에 붙어 있음 (todayFirst)
      if (di !== 0 || (D.flights || []).some(function (f) { return f.dir === 'A' && f.date === today; })) sgB = ''; // 도착일에는 위 입국편 카드에 피켓 링크가 있음
    } else {
      var set = (K.settle || ((D.trips || [])[0] || {}).settle || '');
      h = '<b class="nw-t">' + (EN ? 'Tour finished — thank you!' : '투어가 끝났어요. 수고하셨습니다') + '</b><p class="nw-s">' + (EN ? 'Upload receipts by item in Settle expenses, and send any cash collected on site to the office account.' : '정산하기에 항목별로 영수증을 올리고, 현장에서 받은 현금은 회사로 입금해주세요.') + '</p>' + (D.expect && D.expect.length ? '<a class="btn red stlbtn" id="stlbtn" href="#s-settle" data-gosettle="1">' + stlLabel(D) + '</a>' : set ? '<a class="btn red" target="_blank" rel="noopener" href="' + esc(set) + '">🧾 ' + L.settle + '</a>' : '');
      nlB = ''; sgB = '';
    }
    return '<section class="now">' + h + '<div class="nw-btns">' + nlB + sgB + '' + '</div></section>';
  }
  // 12/20 대표: 매일 저녁 알림은 없어도 됨 → 시간·노란색 안내 없이 올리기 버튼만 (오늘 올린 장수는 표시)
  function rcToday(today, nh) { if (!(CUR.expect && CUR.expect.length)) return ''; var n = 0; try { var R = JSON.parse(LS('atk:rc:' + SLUG) || '{}') || {}; Object.keys(R).forEach(function (k) { if (R[k] && R[k].date === today) n++; }); } catch (e) { }
    return '<div class="nw-rc"><span>🧾 ' + (n ? (EN ? n + ' receipt(s) from today uploaded' : '오늘 영수증 ' + n + '장 올렸어요') : (EN ? 'Receipts' : '영수증')) + '</span><button type="button" class="btn" data-stlopen="1">' + (n ? (EN ? 'Add more' : '더 올리기') : (EN ? 'Upload' : '올리기')) + '</button></div>'; }
  function bookBoard(D) {
    var today = TODAY(), BK = bookings(D); if (!BK.length) return '';
    var ok = BK.filter(function (b) { return b.rt; }).length;
    return '<h2 id="s-book">📞 ' + (EN ? 'Bookings' : '예약 현황') + ' <span class="cnt">' + ok + '/' + BK.length + '</span></h2><div class="card bkcard"><p class="hint" style="margin:0 0 8px">' + (EN ? 'Tap Book to text or call the place directly. When you come back, enter the booked time and it shows as booked here and for the office. Already booked another way? Tap Already booked.' : '「예약하기」를 누르면 그 식당에 맞게 문자나 전화로 바로 연결돼요. 돌아와서 예약 시간을 넣으면 「예약 완료」로 바뀌고 회사에도 보여요. 다른 방법으로 이미 예약했으면 「이미 했어요」를 누르세요.') + '</p>' + (function () { var todo = BK.filter(function (b) { var x = bkState(b, today); return x === 'todo' || x === 'late'; }), rest = BK.filter(function (b) { return todo.indexOf(b) < 0; }); return (todo.length ? '<b class="bk-h">' + (EN ? 'Not booked yet: ' : '아직 예약 안 된 곳 ') + todo.length + (EN ? '' : '곳') + '</b><ul class="bkl">' + todo.map(function (b) { return bkRow(b, today); }).join('') + '</ul>' : '<b class="bk-h">✅ ' + (EN ? 'Everything is booked' : '모두 예약했어요') + '</b>') + (rest.length ? '<details class="bk-rest"><summary>' + (EN ? 'Booked / done ' : '예약 완료·지난 곳 ') + rest.length + (EN ? '' : '곳') + '</summary><ul class="bkl">' + rest.map(function (b) { return bkRow(b, today); }).join('') + '</ul></details>' : ''); })() + '</div>';
  }
  function depBox(D, d) { var x = depInfo(D); if (!x || !x.dawn || x.f.date !== d.d) return '';
    return '<div class="dep"><b>' + (EN ? 'Dawn departure — suggested times' : '새벽 출국 — 시간 제안') + '</b><div class="dep-g"><div><small>' + (EN ? 'Lobby' : '로비 집합') + '</small><span>' + x.lobby + '</span></div><div><small>' + (EN ? 'Bus leaves' : '버스 출발') + '</small><span>' + x.dep + '</span></div><div><small>' + (EN ? 'Airport' : '공항 도착') + '</small><span>' + x.ap + '</span></div><div><small>' + esc(x.f.no) + '</small><span>' + esc(x.f.time) + '</span></div></div><p class="hint" style="margin:6px 0 0">' + (EN ? 'Airport ' + (x.f.ap === 'ICN' ? '3 h' : '1 h 50 min') + ' before departure, about 1 h by bus plus 5 min spare. Confirm with the driver the day before and post it in the WhatsApp group. No hotel breakfast — gimbap.' : '공항은 출발 ' + (x.f.ap === 'ICN' ? '3시간' : '1시간 50분') + ' 전, 버스 약 1시간 + 여유 5분으로 계산했어요. 전날 기사님과 확정하고 단톡방에 공지해주세요. 호텔 조식 없음 — 김밥.') + '</p></div>'; }
  // 바뀐 일정 한눈에 (대표 12/19: 위아래로 옮기니 무엇이 바뀌었는지 안 보임) — 회사 원래 일정과 비교
  function chgList() {
    if (!CHG || !CHG.days) return []; var out = [], O = ORIG.days || [];
    function oi(r) { var p = r.split(':'), d = O.filter(function (x) { return x.d === p[0]; })[0]; return d ? sbFix((d.items || [])[+p[1]] || {}) : {}; }
    Object.keys(CHG.days).sort().forEach(function (dd) {
      var L2 = CHG.days[dd] || [], movedHere = false;
      L2.forEach(function (x) { var od = x.r.split(':')[0], it = oi(x.r), nm = shortName(it), parts = [];
        if (od !== dd) { parts.push(md(od) + ' → ' + md(dd)); movedHere = true; }
        if (x.tm !== undefined && x.tm !== (it.tm || '')) parts.push((EN ? 'time ' : '시간 ') + (it.tm ? it.tm + ' → ' : '') + (x.tm || (EN ? 'none' : '없음')));
        if (x.rest) parts.push((EN ? 'restaurant → ' : '식당 → ') + (mealName(x.rest.text) || x.rest.text));
        if (x.note) parts.push('📝 ' + x.note);
        if (parts.length) out.push({ r: x.r, d: dd, t: nm, c: parts.join(' · ') }); });
      var od0 = (O.filter(function (x) { return x.d === dd; })[0] || {}).items || [], orig = od0.map(function (it, i) { return dd + ':' + i; }).join(','), now = L2.map(function (x) { return x.r; }).join(',');
      if (!movedHere && orig !== now && L2.every(function (x) { return x.r.split(':')[0] === dd; })) out.push({ r: '', d: dd, t: md(dd) + (EN ? ' order' : ' 순서'), c: L2.map(function (x) { return shortName(oi(x.r)); }).filter(Boolean).slice(0, 6).join(' → ') });
    });
    return out;
  }
  function chgBox(D) { var L2 = chgList(); if (!L2.length) return '';
    return '<details class="chgbox" open><summary>📝 ' + (EN ? 'Changed from the office plan: ' : '회사 원래 일정에서 바뀐 것 ') + L2.length + (EN ? '' : '건') + '</summary><ul>' + L2.map(function (c) { return '<li><button type="button" data-go="' + esc(c.r) + '" data-gd="' + esc(c.d) + '"><b>' + esc(c.t) + '</b><span>' + esc(c.c) + '</span></button></li>'; }).join('') + '</ul><p class="hint">' + (EN ? 'Changed items are marked ✎ in yellow below. To change more, tap 📅 Change schedule.' : '아래 일정에서 바뀐 항목은 노란색 ✎ 로 보여요. 더 바꾸려면 「📅 일정 변경하기」를 눌러주세요.') + '</p></details>'; }
  function navBar(D) {
    var it = [['s-links', EN ? 'Links' : '링크'], ['s-fl', EN ? 'Flights' : '항공'], ['s-ht', EN ? 'Hotel' : '호텔'], ['s-book', EN ? 'Bookings' : '예약'], ['s-days', EN ? 'Itinerary' : '일정'], ['s-settle', EN ? 'Settle' : '정산'], ['s-memo', EN ? 'Notes' : '메모'], ['s-call', EN ? 'Contact' : '연락처']];
    var C = D.company || {}; // 12/20 대표: 회사 전화는 맨 위 고정 줄에 (어느 화면에서든 한 번에)
    return '<nav class="jump">' + (C.phone ? '<a class="jcall" href="tel:' + num(C.phone) + '" aria-label="' + (EN ? 'Call the office ' : '회사에 전화 ') + esc(C.phone) + '">📞 ' + (EN ? 'Office' : '회사') + '</a>' : '') + it.map(function (x) { return '<a href="#' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</nav>';
  }
  function goTo(r, dd) { var det = document.querySelector('.day[data-d="' + dd + '"]'); if (!det) return; det.open = true; var li = r ? det.querySelector('li[data-r="' + r + '"]') : null, tg = li || det; setTimeout(function () { tg.scrollIntoView({ behavior: 'smooth', block: li ? 'center' : 'start' }); if (li) { li.classList.add('flash'); setTimeout(function () { li.classList.remove('flash'); }, 2200); } }, 60); }
  document.addEventListener('click', function (ev) { var g = ev.target.closest('[data-go]'), o = ev.target.closest('[data-open]'); if (g) { ev.preventDefault(); goTo(g.dataset.go, g.dataset.gd); } else if (o) { ev.preventDefault(); goTo('', o.dataset.open); } });

  // ===== v3 (2026-12-19 대표 선택 6가지) =====
  var PEND = null; // 일정 카드에서 바로 바꾼 내용 (회사에 보내기 전)
  function curOv() { if (PEND) return PEND; if (CHG && CHG.days) return JSON.parse(JSON.stringify(CHG)); var o = { v: 1, days: {} }; (ORIG.days || []).forEach(function (d) { o.days[d.d] = (d.items || []).map(function (it, i) { return { r: d.d + ':' + i }; }); }); return o; }
  function redraw() { var D2 = JSON.parse(JSON.stringify(ORIG)); applyChg(D2, PEND || CHG); draw(D2); }
  function itemByR(r) { var p = r.split(':'), d = (ORIG.days || []).filter(function (x) { return x.d === p[0]; })[0]; return d ? sbFix((d.items || [])[+p[1]] || {}) : {}; }
  function isBook(it) { var t = String(it.text || ''); return !!it.phone && (mealKey(t) || it.sb || /김밥|gimbap|배달|delivery|버거|burger/i.test(t)); }
  function shortName(it) { return (placeOf(it) || String(it.text || '')).replace(/^(점심|저녁|아침)\s*[—–-]\s*/, '').replace(/\s+[—–]\s.*$/, ''); }
  // 1) 항목 메뉴 ⋯ : 위로·아래로·다른 날로·시간
  function itemMenu(r, dd) {
    var ov = curOv(), list = ov.days[dd] || [], i = list.map(function (x) { return x.r; }).indexOf(r); if (i < 0) return;
    var it = itemByR(r), days = Object.keys(ov.days).sort(), x = list[i], tmNow = x.tm !== undefined ? x.tm : (it.tm || '');
    var s = document.createElement('div'); s.id = 'atksheet'; s.className = 'sheet';
    s.innerHTML = '<div class="sh-bg" data-q="x"></div><div class="sh-box" role="dialog" aria-modal="true"><b class="sh-t">' + esc(shortName(it)) + '</b><p class="sh-b">' + esc(fmtD(dd)) + (tmNow ? ' · ' + esc(tmNow) : '') + '</p>' +
      '<div class="sh-grid"><button type="button" class="btn" data-q="up"' + (i === 0 ? ' disabled' : '') + '>↑ ' + (EN ? 'Up' : '위로') + '</button><button type="button" class="btn" data-q="down"' + (i === list.length - 1 ? ' disabled' : '') + '>↓ ' + (EN ? 'Down' : '아래로') + '</button></div>' +
      '<label class="sh-f"><span>' + (EN ? 'Move to another day' : '다른 날로 옮기기') + '</span><select id="qDay">' + days.map(function (d) { return '<option value="' + d + '"' + (d === dd ? ' selected' : '') + '>' + esc(fmtD(d)) + '</option>'; }).join('') + '</select></label>' +
      '<label class="sh-f"><span>' + (EN ? 'Time (empty = no time)' : '시간 (비우면 시간 없음)') + '</span><input id="qTm" type="time" value="' + esc(tmNow) + '"></label>' +
      '<div class="sh-btns"><button type="button" class="btn" data-q="x">' + (EN ? 'Cancel' : '취소') + '</button><button type="button" class="btn red" data-q="ok">' + (EN ? 'Apply' : '바꾸기') + '</button></div></div>';
    document.body.appendChild(s);
    s.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-q]'); if (!b || b.disabled) return; var q = b.dataset.q;
      if (q === 'x') { s.remove(); return; }
      var nd = document.getElementById('qDay').value, nt = normTm(document.getElementById('qTm').value);
      if (q === 'up' || q === 'down') { var j = q === 'up' ? i - 1 : i + 1; var tmp = list[i]; list[i] = list[j]; list[j] = tmp; nd = dd; nt = tmNow; }
      else { if (nt !== (it.tm || '')) x.tm = nt; else delete x.tm; if (nd !== dd) { list.splice(i, 1); var tl = ov.days[nd]; var pos = tl.length; if (nt) { pos = 0; while (pos < tl.length) { var o2 = itemByR(tl[pos].r), t2 = tl[pos].tm !== undefined ? tl[pos].tm : (o2.tm || ''); if (t2 && t2 > nt) break; pos++; } } tl.splice(pos, 0, x); } }
      s.remove(); PEND = ov; redraw();
      if (isBook(it) && (nd !== dd || nt !== tmNow)) impact(it, nd, nt);
      else toast(EN ? 'Changed — send it to the office below' : '바꿨어요 — 아래 「회사에 보내기」로 보고해주세요');
    });
  }
  function impact(it, nd, nt) {
    var due = addD(nd, -1), callOnly = it.sms === false;
    sheet({ title: EN ? 'Booking needs updating' : '예약을 다시 해야 해요', body: (EN ? shortName(it) + ' is now ' + fmtD(nd) + (nt ? ' ' + nt : '') + '.\nPlease ' + (callOnly ? 'call' : 'text or call') + ' by ' + md(due) + '.' : shortName(it) + ' → ' + fmtD(nd) + (nt ? ' ' + nt : '') + '\n' + md(due) + '까지 ' + (callOnly ? '전화로' : '문자나 전화로') + ' 예약을 바꿔주세요.' + (/고려삼계탕/.test(it.text) ? '\n(하루 전에 예약해야 할랄로 준비돼요)' : '')), cancel: EN ? 'Later' : '나중에', ok: EN ? 'Go to its buttons' : '예약 버튼으로 가기' }, function (v) { if (v) { var li = document.querySelector('.tl li[data-r="' + (it._r || '') + '"]'); goTo(it._r || '', nd); } });
  }
  function pendDiff() { if (!PEND) return []; var base = CHG && CHG.days ? CHG : null, out = []; Object.keys(PEND.days).sort().forEach(function (d) { PEND.days[d].forEach(function (x, i) { var was = null; if (base) Object.keys(base.days).forEach(function (bd) { base.days[bd].forEach(function (y, k) { if (y.r === x.r) was = { d: bd, i: k, tm: y.tm }; }); }); else { var p = x.r.split(':'); was = { d: p[0], i: +p[1] }; } var it = itemByR(x.r), tm = x.tm !== undefined ? x.tm : (it.tm || ''), wtm = was && was.tm !== undefined ? was.tm : (it.tm || ''); if (!was || was.d !== d) out.push(md(d) + ' ' + shortName(it) + (EN ? ' (moved from ' : ' (') + (was ? md(was.d) : '?') + (EN ? ')' : '에서 옮김)')); else if (tm !== wtm) out.push(md(d) + ' ' + shortName(it) + ' ' + (wtm || '—') + ' → ' + (tm || '—')); }); }); return out; }
  function clashes() { var out = []; if (!PEND) return out; Object.keys(PEND.days).sort().forEach(function (d) { var c = {}; PEND.days[d].forEach(function (x) { var it = itemByR(x.r), k = mealKey(it.text); if (k && k !== 'b') { (c[k] = c[k] || []).push(shortName(it)); } }); Object.keys(c).forEach(function (k) { if (c[k].length > 1) out.push(md(d) + ' ' + (k === 'l' ? L.meal[1] : L.meal[2]) + ': ' + c[k].join(', ')); }); }); return out; }
  function pendBar() { var df = pendDiff(), cl = clashes(); if (!PEND) return ''; if (cl.length) return '<div class="pbar bad"><div><b>' + (EN ? 'Two restaurants for one meal' : '한 끼에 식당이 두 곳이에요') + '</b><span>' + esc(cl.join(' · ')) + (EN ? ' — move one to another day' : ' — 하나를 다른 날로 옮겨주세요') + '</span></div><button type="button" class="btn" data-pb="undo">' + (EN ? 'Undo' : '취소') + '</button></div>'; return '<div class="pbar"><div><b>' + (EN ? 'Unsent changes ' : '보내지 않은 변경 ') + df.length + (EN ? '' : '건') + '</b><span>' + esc(df.slice(0, 2).join(' · ')) + (df.length > 2 ? ' …' : '') + '</span></div><button type="button" class="btn" data-pb="undo">' + (EN ? 'Undo' : '취소') + '</button><button type="button" class="btn red" data-pb="send">' + (EN ? 'Send to office' : '회사에 보내기') + '</button></div>'; }
  function sendPend() {
    var pin = LS('atk:pin:' + SLUG) || '';
    function go(p) { var body = { act: 'chg', slug: SLUG, pin: p, ov: PEND, diff: pendDiff(), warn: [], imp: false }; toast(EN ? 'Sending…' : '보내는 중…');
      fetch(API, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) { LS('atk:pin:' + SLUG, null); toast(j.error === 'pin' ? (EN ? 'Last 4 digits do not match' : '전화번호 뒤 4자리가 맞지 않아요') : (EN ? 'Could not send — try again' : '보내지 못했어요. 다시 눌러주세요')); return; } LS('atk:pin:' + SLUG, p); CHG = PEND; CHG.at = new Date().toISOString().slice(0, 16).replace('T', ' '); CHG.by = (CUR.guide || {}).name || ''; PEND = null; redraw(); toast(j.preview ? (EN ? 'Preview — not actually sent' : '미리보기라 실제로는 보내지 않았어요') : (EN ? 'Reported to the office' : '회사에 보고됐어요')); }).catch(function () { toast(EN ? 'Could not send — try again' : '보내지 못했어요. 다시 눌러주세요'); }); }
    if (/^\d{4}$/.test(pin)) return go(pin);
    sheet({ title: EN ? 'Last 4 digits of your phone' : '전화번호 뒤 4자리', body: EN ? 'Only the first time on this phone.' : '이 휴대폰에서 처음 한 번만 넣으면 돼요.', fields: [{ id: 'pPin', type: 'tel', label: EN ? 'Last 4 digits' : '뒤 4자리' }], ok: EN ? 'Send' : '보내기' }, function (v) { if (!v) return; var p = String(v.pPin || '').replace(/\D/g, ''); if (p.length !== 4) { toast(EN ? 'Enter 4 digits' : '4자리를 넣어주세요'); return; } go(p); });
  }
  document.addEventListener('click', function (ev) {
    var m = ev.target.closest('[data-im]'); if (m) { ev.preventDefault(); itemMenu(m.dataset.im, m.dataset.d); return; }
    var pb = ev.target.closest('[data-pb]'); if (pb) { if (pb.dataset.pb === 'undo') { PEND = null; redraw(); } else sendPend(); }
  });
  // 12/20 점검: 인사말·공지 창의 복사·보내기가 안쪽 copyText를 못 찾아 아무 반응이 없던 문제 — 바깥에도 같은 함수
  function copyText(v) { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(v).catch(function () { return copyOld(v); }); return copyOld(v); }
  function copyOld(v) { return new Promise(function (res, rej) { var t = document.createElement('textarea'); t.value = v; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } document.body.removeChild(t); }); }
  // 2) 인사말·공지 바로 보내기 (휴대폰 공유창 → 왓츠앱 → 단톡방)
  function shareText(title, text, note, onDone) {
    var s = document.createElement('div'); s.id = 'atksheet'; s.className = 'sheet';
    s.innerHTML = '<div class="sh-bg" data-w="x"></div><div class="sh-box" role="dialog" aria-modal="true"><b class="sh-t">' + esc(title) + '</b>' + (note ? '<p class="sh-b">' + nl(note) + '</p>' : '') + '<textarea id="wTxt" class="sh-ta" rows="9">' + esc(text) + '</textarea>' +
      '<div class="sh-btns"><button type="button" class="btn" data-w="cp">' + (EN ? 'Copy' : '복사') + '</button><button type="button" class="btn wa" data-w="sh">' + WA_SVG + (EN ? 'Send on WhatsApp' : '왓츠앱으로 보내기') + '</button></div><button type="button" class="sh-close" data-w="x">' + (EN ? 'Close' : '닫기') + '</button></div>';
    document.body.appendChild(s);
    s.addEventListener('click', function (ev) { var b = ev.target.closest('[data-w]'); if (!b) return; var t = document.getElementById('wTxt').value, k = b.dataset.w;
      if (k === 'x') { s.remove(); return; }
      if (k === 'cp') { copyText(t).then(function () { toast(EN ? 'Copied — paste it in the group' : '복사됐어요 — 단톡방에 붙여넣기'); }, noCopy); return; }
      if (navigator.share) { navigator.share({ text: t }).then(function () { s.remove(); if (onDone) onDone(); }).catch(function (e) { if (!e || e.name !== 'AbortError') copyText(t).then(function () { toast(EN ? 'Share not available here — copied instead' : '여기서는 공유창이 안 열려서 복사해 두었어요'); }, noCopy); }); }
      else copyText(t).then(function () { toast(EN ? 'Share not available here — copied instead' : '여기서는 공유창이 안 열려서 복사해 두었어요'); }, noCopy);
    });
    function noCopy() { var ta = document.getElementById('wTxt'); if (ta) { ta.focus(); ta.select(); } toast(EN ? 'Could not copy — the text is selected, press and hold to copy' : '자동 복사가 안 됐어요 — 글이 선택돼 있으니 길게 눌러 복사해 주세요'); }
  }
  // 왓츠앱 ①입장 → ②인사말 (12/19 대표 선택): 누른 기록은 이 휴대폰에 저장
  function wsMark(k) { LS('atk:' + k + ':' + SLUG, new Date().toISOString()); if (k === 'wa2' && !LS('atk:wa1:' + SLUG)) LS('atk:wa1:' + SLUG, new Date().toISOString()); wsSync(); if (k === 'wa2') toast(EN ? 'Greeting sent ✓' : '인사말 보냄 ✓'); }
  function wsSync() { var w1 = !!LS('atk:wa1:' + SLUG), w2 = !!LS('atk:wa2:' + SLUG);
    document.querySelectorAll('.ws1').forEach(function (a) { a.classList.toggle('done', w1); });
    var b = document.querySelector('.ws2'); if (b) { b.classList.toggle('done', w2); b.classList.toggle('hot', w1 && !w2); }
    var n = document.querySelector('.ws-n'); if (n) n.innerHTML = w2 ? '✅ ' + (EN ? 'Joined and greeting sent.' : '입장하고 인사말까지 보냈어요.') : w1 ? (EN ? 'Now tap ② — the group you just joined is at the top of the share list.' : '이제 ②를 누르세요 — 공유창 맨 위에 방금 들어간 방이 있어요.') + ' <button type="button" class="lnk" data-ws2done="1">' + (EN ? 'Already sent it' : '이미 보냈어요') + '</button>' : (EN ? 'Join first with ①, then send the greeting with ②.' : '①로 먼저 방에 들어간 뒤 ②로 인사말을 보내요.');
    var c = document.querySelector('.nw-wa'); if (c) { c.classList.toggle('done', w2); var ic = c.querySelector('.nw-ck'); if (ic) ic.textContent = w2 ? '✅' : w1 ? '◐' : '⬜'; } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wsSync(); });
  function noticeText(dd) { return trEN(noticeText0(dd)); }
  function noticeText0(dd) { var D = CUR, ds = D.days || [], k = ds.map(function (d) { return d.d; }).indexOf(dd), nx = ds[k + 1], dep = depInfo(D), g = D.guide || {}; if (!nx) return '';
    var t = new Date(nx.d + 'T00:00:00'), day = WE2[t.getDay()] + ', ' + t.getDate() + ' ' + ME2[t.getMonth()], last = dep && dep.f.date === nx.d && dep.dawn;
    var lobby = last ? dep.lobby : '__:__', busT = last ? dep.dep : '__:__';
    return 'Hi everyone 😊\n\nTomorrow (' + day + ')' + (last ? ' is our departure day.' : '') + '\n⏰ Lobby: ' + lobby + '\n🚌 Bus leaves: ' + busT + '\n' + (last ? '\nPlease check out, keep your passports with you and leave nothing in the room. No hotel breakfast — we will give you gimbap at the airport.\n' : '\nPlan: ' + String(nx.summary || '').replace(/^✎\s*/, '') + '\nPlease dress warmly and be on time.\n') + '\nThank you!\n' + (g.eng || g.name || '') + ' (your guide)'; }
  document.addEventListener('click', function (ev) {
    var w1 = ev.target.closest('[data-ws1]'); if (w1) { wsMark('wa1'); return; }
    var w2d = ev.target.closest('[data-ws2done]'); if (w2d) { wsMark('wa2'); return; }
    var nwa = ev.target.closest('.nw-wa'); if (nwa) { var lk = document.getElementById('s-links'); if (lk) lk.scrollIntoView({ behavior: 'smooth' }); return; }
    var g = ev.target.closest('[data-greet]'); if (g) { ev.preventDefault(); shareText(EN ? 'Greeting for the WhatsApp group' : '단톡방 첫 인사', g.dataset.greet, EN ? 'Edit if you like, then tap Send on WhatsApp and choose the group.' : '고칠 곳이 있으면 고친 뒤 「왓츠앱으로 보내기」 → 단톡방을 고르면 그대로 보내져요.', function () { wsMark('wa2'); }); return; }
    var n = ev.target.closest('[data-notice]'); if (n) { ev.preventDefault(); shareText(EN ? "Tomorrow's departure notice" : '내일 출발 시간 공지', noticeText(n.dataset.notice), EN ? 'Fill in the times, then send.' : '__:__ 칸에 시간을 넣고 보내주세요. 손님용이라 영어로 써 두었어요.'); }
  });
  // 3) 정산 v4 — 영수증 사진 → Claude가 읽기 → 항목 자동 매칭 → 가이드 확인 (테스트: 이 페이지 전용 저장소, 실제 에어테이블 아님)
  var RC = {}, PH = {}, CAP = null, CAPP = null; // RC[id] = {exp, amt, shop, date, pay, cat, sum, st:'read'|'check'|'ok'|'err', asset}
  var PAYS = [['card', '법인카드', 'Corp. card', 'Credit Card'], ['cashrc', '현금영수증', 'Cash receipt', 'Cash'], ['own', '개인 사비', 'Own money', 'Cash'], ['cash', '현금·영수증 없음', 'Cash, no receipt', 'Cash']];
  var CATS = ['호텔', '입장료', '식사', '생수', '교통', '기타'];
  // 에어테이블 정산 양식 Purpose 그대로 (12/19 대표: 영수증을 아무렇게나 올려도 항목별 합계로)
  var PURP = [['Accommodation', '호텔', 'Hotel', '🏨'], ['Transportation', '교통', 'Transportation', '🚌'], ['Meals', '식사', 'Meal', '🍽'], ['Entrance fee', '입장료', 'Entrance fee', '🎟']];
  var C2P = { '호텔': 'Accommodation', '입장료': 'Entrance fee', '식사': 'Meals', '생수': 'Meals', '교통': 'Transportation' };
  function puOf(r) { if (r.pu) return r.pu; var E = CUR.expect || [], e = E[r.exp]; return (e && C2P[e.cat]) || C2P[r.aicat] || C2P[r.cat] || ''; }
  function puL(p) { var x = PURP.filter(function (q) { return q[0] === p; })[0]; return x ? (EN ? x[2] : x[1]) : ''; }
  // 결제 방법 자동 판단 (대표 12/20): 우리 법인카드 뒤 4자리와 맞으면 법인카드, 다르면 개인 사비, 우리 사업자번호 현금영수증이면 실비. 가려져 판단이 안 되면 가이드가 고름. 개인 결제는 쓴 금액 그대로 돌려준다.
  var BIZ = '2398801134';
  function corp4() { return (CUR.corp4 || []).map(function (x) { return String(x).replace(/\D/g, '').slice(-4); }).filter(function (x) { return x.length === 4; }); }
  // 카드 뒷번호 잘못 읽음 (12/23 대표): 회사 카드와 한 자리만 다르면 자동 판단하지 않고 가이드가 확인. 「법인카드」를 고르면 회사 카드 번호로 바뀜
  function c4Near(x) { x = String(x || ''); if (!/^\d{4}$/.test(x)) return ''; var h = corp4().filter(function (c) { return vis(x, c).bad === 1; }); return h.length === 1 && corp4().indexOf(x) < 0 ? h[0] : ''; }
  function c4Bad(r) { return !!(r && r.pay === 'card' && corp4().length && /^\d{4}$/.test(r.c4 || '') && corp4().indexOf(r.c4) < 0); }
  function c4Pick(r) { if (r.pay === 'card' && c4Near(r.c4)) r.c4 = c4Near(r.c4); }
  function c4Box(r, k) { if (r.pay !== 'card' || r.noRc) return ''; var v = /^\d{4}$/.test(r.c4 || '') ? r.c4 : (corp4().length === 1 ? corp4()[0] : ''); return '<label class="rr-c4">💳 ' + (EN ? 'Card last 4 ' : '카드 뒷번호 ') + '<input type="text" inputmode="numeric" maxlength="4" value="' + esc(v) + '" data-rcf="c4" data-id="' + k + '"></label>'; }
  function vis(a, b) { var n = 0, bad = 0; for (var i = 0; i < a.length; i++) { if (/\d/.test(a[i])) { n++; if (a[i] !== b[i]) bad++; } } return { n: n, bad: bad }; }
  // 12/20 대표: 정산 제출 → 에어테이블 TG Expanses Form(표 Details Expenses After Trip)과 같은 칸으로 기록 만들기. 테스트본은 만들기 직전까지만 (실제 기록 안 만듦)
  var AT = { base: 'appLy2Lc20QUttSw2', table: 'tblWJnoxlmzg5CNry', f: { tg: 'fldf3ZgvQrDcBaykG', type: 'fldqsPq5kUh5695sj', jt: 'fldT2PYnNnMjXBqio', pt: 'fldLQ4FMxtKGsUGar', purpose: 'fldIGmIfOIsc0Jpq1', amt: 'fldxywyQvcitOPnzL', pm: 'fldXlc0ZqTr0NKJRV', last4: 'fld3znRaNsfdD7f3Z', upCard: 'fldhxpHFZIDHoXliZ', upCash: 'fld3NDzFqnOd5GY3E' } };
  function atIds() { var K = CUR.links || {}, u = K.settle || '', q = u; try { var m = u.match(/[?&]u=([^&]+)/); if (m) q = decodeURIComponent(m[1]); } catch (e) { }
    function g(k) { var m = q.match(new RegExp('prefill_' + k + '=([^&]+)')); return m ? decodeURIComponent(m[1]).replace(/\+/g, ' ') : ''; }
    var type = g('Trip\\+Type') || 'JT'; return { tg: g('TG\\+Name'), type: type, trip: type === 'JT' ? g('JT\\+TripID') : g('PT\\+TripID') }; }
  function atRecords(okIds) { var ids = atIds(), G = {}, out = [];
    okIds.forEach(function (k) { var r = RC[k], pu = puOf(r) || 'Other', c4 = r.pay === 'card' ? (r.c4 && /^\d{4}$/.test(r.c4) ? r.c4 : (corp4().length === 1 ? corp4()[0] : '')) : '', key = pu + '|' + (r.pay || '') + '|' + c4;
      var g = G[key] || (G[key] = { pu: pu, pay: r.pay, c4: c4, spent: 0, n: 0, files: [], norc: 0, notes: [], keys: [] }); g.n++; g.keys.push(k); g.spent += (+r.amt || 0); if (r.noRc || r.pay === 'cash') { g.norc++; if (r.note) g.notes.push(r.note); } if (r.asset || PH[k]) g.files.push({ id: k, asset: r.asset || '', name: (r.date || '') + ' ' + (r.shop || 'receipt') }); });
    Object.keys(G).sort().forEach(function (key) { var g = G[key], card = g.pay === 'card', own = g.pay === 'own', amt = g.spent, f = {}; // 에어테이블 금액 = 영수증 금액 그대로. 개인 결제도 가이드에게는 쓴 금액 그대로 돌아간다
      f[AT.f.tg] = ids.tg ? [ids.tg] : []; f[AT.f.type] = ids.type === 'JT' ? 'JT' : 'PT/BT'; f[ids.type === 'JT' ? AT.f.jt : AT.f.pt] = ids.trip ? [ids.trip] : []; f[AT.f.purpose] = g.pu; f[AT.f.amt] = amt; f[AT.f.pm] = card ? 'Credit Card' : 'Cash';
      if (card) f[AT.f.last4] = g.c4 || ''; var tag = { cashrc: '현금영수증_3.3%제외_', own: '개인사비_', cash: '영수증없음_' }[g.pay] || ''; // 12/20 대표: 본사 양식이라 칸 추가 없이 — 사무실이 알아보게 사진 파일 이름 앞에 표시
      f[card ? AT.f.upCard : AT.f.upCash] = g.files.map(function (x) { return { filename: tag + x.name.trim().replace(/\s+/g, '_') + '.jpg', asset: x.asset }; });
      out.push({ fields: f, kind: g.pay, spent: g.spent, n: g.n, nfiles: g.files.length, fids: g.files.map(function (x) { return x.id; }), keys: g.keys, norc: g.norc, notes: g.notes, miss: (!ids.tg ? ['TG Name'] : []).concat(!ids.trip ? ['TripID'] : []).concat(card && !g.c4 ? ['Last 4 Digit'] : []).concat(card && !g.files.length ? ['Upload Receipt'] : []) }); });
    (CUR.expect || []).filter(function (e) { return e.auto; }).forEach(function (e) { var f = {}; f[AT.f.tg] = ids.tg ? [ids.tg] : []; f[AT.f.type] = ids.type === 'JT' ? 'JT' : 'PT/BT'; f[ids.type === 'JT' ? AT.f.jt : AT.f.pt] = ids.trip ? [ids.trip] : []; f[AT.f.purpose] = 'Tour Guide'; f[AT.f.amt] = +e.amt || 0; f[AT.f.pm] = 'Cash'; f[AT.f.upCash] = []; out.push({ fields: f, kind: 'fee', spent: +e.amt || 0, n: 0, nfiles: 0, norc: 0, notes: [e.t], miss: [] }); });
    return out; }
  // 12/26: 영수증별 값 (카드는 끝 4자리만, 현금영수증 번호는 종류만 — 번호 자체는 보내지 않음)
  function rcBrief(k) { var r = RC[k] || {}, o = { k: k, pic: picId(k), amt: +r.amt || 0, d: r.date || '', t: r.time || '', shop: String(r.shop || '').slice(0, 40), pay: r.pay || '', src: r.paysrc || '', ai: r.ai ? 1 : 0 };
    if (/^\d{4}$/.test(r.c4 || '')) o.c4 = r.c4; if (r.bz) o.bz = r.bz; if (r.aicat) o.cat = r.aicat; if (r.amt0 != null && +r.amt0 !== +r.amt) o.a0 = +r.amt0; else if (r.chk) o.chk = r.chk; if (r.noRc) o.norc = 1; if (r.noRc || r.pay === 'cash') o.note = String(r.note || '').slice(0, 60);
    if (r.mark) o.mark = r.mark; if (r.ov) { o.ov = 1; o.ovwhy = String(r.ovwhy || '').slice(0, 60); }
    var ok = [].concat(r.okflag || []).length + (r.okdup ? 1 : 0); if (ok) o.ok = ok; if (r.multi > 1) o.multi = r.multi; return o; }
  function atLine(x) { var f = x.fields, a = f[AT.f.amt], kd = { card: EN ? 'corp. card' : '법인카드', cashrc: EN ? 'cash receipt' : '현금영수증', own: EN ? 'own money' : '개인 사비', cash: EN ? 'cash, no receipt' : '현금·영수증 없음', fee: EN ? 'daily fee' : '일비' }[x.kind] || '';
    return f[AT.f.purpose] + ' · ' + f[AT.f.pm] + (f[AT.f.last4] ? ' ' + f[AT.f.last4] : '') + ' · ' + a.toLocaleString() + (EN ? ' KRW' : '원') + ' (' + kd + '' + (x.n - x.norc ? (EN ? ', ' + (x.n - x.norc) + ' receipt(s)' : ', 영수증 ' + (x.n - x.norc) + '장') : '') + (x.norc ? (EN ? ', ' + x.norc + ' without receipt' : ', 영수증 없음 ' + x.norc) : '') + ')' + (x.miss.filter(function (m) { return m !== 'Last 4 Digit'; }).length ? ' ⚠️ ' + (EN ? 'missing: ' : '빠짐: ') + x.miss.filter(function (m) { return m !== 'Last 4 Digit'; }).join(', ') : '') + (x.miss.indexOf('Last 4 Digit') >= 0 ? (EN ? ' — type the card\'s last 4 digits in the form' : ' — 양식에서 카드 뒤 4자리를 넣어 주세요') : ''); }
  // 12/20 대표: 실제 지침서는 자동 전송 없이 — 제출하면 항목별로 채워진 에어테이블 양식이 열려 사진만 붙여 보내요. 읽기는 아래 liveSample (회사 Apps Script → Claude)
  function NOAI() { return !(window.claude && window.claude.use); }
  // 12/20 대표 "자동 읽기까지 하고 보내": 실제 지침서(Claude 없음)에서는 회사 Apps Script(act rcread)가 Claude로 영수증을 읽음. 키가 없거나 안 되면 LIVEOFF → 직접 입력
  var LIVEOFF = false;
  function RDR() { return !NOAI() || !LIVEOFF; }
  // 사진 → 글자 (12/23 고침): 아이폰 차단 모드(Lockdown Mode)는 FileReader를 막음 → 캔버스로 먼저, 안 되면 arrayBuffer, 마지막에 FileReader
  function b64buf(blob) { return Promise.resolve().then(function () { return blob.arrayBuffer ? blob.arrayBuffer() : new Response(blob).arrayBuffer(); }).then(function (ab) { var u = new Uint8Array(ab), out = ''; for (var i = 0; i < u.length; i += 32766) out += btoa(String.fromCharCode.apply(null, u.subarray(i, i + 32766))); if (!out) throw 0; return out; }); }
  function b64fr(blob) { return new Promise(function (res, rej) { try { var fr = new FileReader(); fr.onload = function () { res(String(fr.result || '').replace(/^data:[^,]*,/, '')); }; fr.onerror = function () { rej({ code: 'img' }); }; fr.readAsDataURL(blob); } catch (e) { rej({ code: 'img' }); } }); }
  function b64(blob) { return b64buf(blob).catch(function () { return b64fr(blob); }); }
  function img64(blob, max) { return loadIm(blob).then(function (im) { var d = ''; if (im) { try { d = cvs(im, max).toDataURL('image/jpeg', 0.85); } catch (e) { } } return /^data:image\/jpeg;base64,.{200}/.test(d) ? d.slice(d.indexOf(',') + 1) : b64(blob); }); }
  function liveSample() { return { limits: function () { return Promise.resolve({ images: !LIVEOFF }); },
    json: function (q, o) { if (LIVEOFF) return Promise.reject({ code: 'no_sample' }); var bl = o && o.images && o.images[0]; if (!bl) return Promise.reject({ code: 'img' });
      return img64(bl, 2000).then(function (d) {
        var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 90000) : 0;
        return fetch(API, { method: 'POST', body: JSON.stringify({ act: 'rcread', slug: SLUG, mode: q.indexOf('"boxes"') >= 0 ? 'boxes' : 'read', crop: q.indexOf('cropped around ONE') >= 0 ? 1 : 0, mt: 'image/jpeg', img: d }), signal: ctl ? ctl.signal : undefined })
          .then(function (r) { clearTimeout(t); return r.json(); }); })
        .then(function (j) { if (j && j.ok) return j.v; var er = (j && j.error) || 'api';
          if (er === 'nokey' || er === 'key' || er === 'slug' || er === 'act' || er === 'expired' || er === 'limit') { LIVEOFF = true; try { stlFill(); } catch (e) { } throw { code: 'no_sample' }; }
          throw { code: er === 'rate_limited' ? 'rate_limited' : er }; }); } }; }
  function atBase() { var u = (CUR.links || {}).settle || '', q = u; try { var m = u.match(/[?&]u=([^&]+)/); if (m) q = decodeURIComponent(m[1]); } catch (e) { } return /^https:\/\/airtable\.com\//.test(q) ? q : ''; }
  function atFormUrl(x) { var b = atBase(); if (!b) return ''; var f = x.fields, P = [['Purpose', f[AT.f.purpose]]].concat(+f[AT.f.amt] > 0 ? [['Amount (KRW)', f[AT.f.amt]]] : []).concat([['Payment Method', f[AT.f.pm]]]); if (f[AT.f.last4]) P.push(['Last 4 Digit', f[AT.f.last4]]);
    return b + (b.indexOf('?') < 0 ? '?' : '&') + P.map(function (p) { return 'prefill_' + encodeURIComponent(p[0]).replace(/%20/g, '+') + '=' + encodeURIComponent(String(p[1])).replace(/%20/g, '+'); }).join('&'); }
  function atfLoad() { try { return JSON.parse(LS('atk:atf:' + SLUG) || 'null'); } catch (e) { return null; } }
  function atFormBox() { var L2 = atfLoad(); if (!L2 || !L2.length) return ''; var dn = L2.filter(function (x) { return x.done; }).length, Q = null; try { Q = JSON.parse(LS('atk:atq:' + SLUG) || 'null'); } catch (e) { }
    if (Q && Q.st === 'wait') return '<div class="atf"><b>⏳ ' + (EN ? 'Sending to the company…' : '회사로 보내는 중…') + '</b></div>';
    var man = '<div class="atf"><b>📤 ' + (EN ? 'Upload to Airtable — ' + dn + ' of ' + L2.length + ' done' : '에어테이블에 올리기 — ' + L2.length + '건 중 ' + dn + '건 완료') + '</b><p class="hint">' + (EN ? 'Each button opens the expense form with category, amount and payment filled in. First save the photos to your phone with “Get these photos”, then attach them and submit.' : '버튼을 누르면 항목·금액·결제 방법이 채워진 양식이 열려요. 먼저 「저장된 사진 꺼내기」로 사진을 휴대폰에 저장하고, 양식에 붙여서 제출해 주세요.') + '</p><ol>' +
      L2.map(function (x, i) { return '<li class="' + (x.done ? 'done' : '') + '">' + (x.url ? '<a class="btn' + (x.done ? '' : ' red') + '" target="_blank" rel="noopener" data-atf="' + i + '" href="' + esc(x.url) + '">' + (x.done ? '✓ ' : '') + esc(x.line) + '</a>' : '<span>' + esc(x.line) + '</span>') + (x.files && x.files.length ? '<small>' + (EN ? 'Photos: ' : '사진: ') + esc(x.files.join(', ')) + '</small>' + (x.fids && x.fids.length && picOn() ? '<button type="button" class="btn picget" data-picget="' + i + '">📷 ' + (EN ? 'Get these ' + x.fids.length + ' photo(s)' : '저장된 사진 ' + x.fids.length + '장 꺼내기') + '</button>' : '') : '') + '</li>'; }).join('') + '</ol></div>';
    var np = 0; L2.forEach(function (x) { (x.fids || []).forEach(function (k) { if (!picOk(k)) np++; }); });
    if (Q && Q.st === 'ok' && !np) return '<div class="atf atq"><b>✅ ' + (EN ? 'Sent to the company (' + Q.t + ') — ' + Q.n + ' record(s)' : Q.t + ' 회사로 보냈어요 — ' + Q.n + '건') + '</b><p class="hint">' + (EN ? 'The company uploads these to Airtable with the saved photos. Nothing more to do. If you change a receipt, press Submit again.' : '회사가 저장된 사진과 함께 에어테이블에 올려 드려요. 더 하실 일은 없어요. 영수증을 고치셨으면 「정산 제출」을 한 번 더 눌러 주세요.') + '</p><details><summary>' + (EN ? 'Upload it myself (only if asked)' : '직접 올리기 (회사가 부탁할 때만)') + '</summary>' + man + '</details></div>';
    if ((!Q || Q.st === 'ok') && np && picOn()) man = '<div class="picbar bad"><b>⚠️ ' + (EN ? np + ' receipt photo(s) are not saved at the company, so please upload this settlement yourself below (attach the photos from your album or the paper receipts).' : '사진이 회사에 저장되지 않은 영수증이 ' + np + '장 있어요. 이번 정산은 아래에서 직접 올려 주세요 (사진첩 사진이나 종이 영수증을 찍어 붙이기).') + '</b></div>' + man;
    return (Q && Q.st === 'fail' ? '<div class="picbar bad"><b>⚠️ ' + (EN ? 'Could not send to the company — press Submit again, or upload below yourself.' : '회사로 보내지 못했어요 — 「정산 제출」을 다시 누르거나, 아래에서 직접 올려 주세요.') + '</b></div>' : '') + man; }
  document.addEventListener('click', function (ev) { var a = ev.target.closest('[data-atf]'); if (!a) return; var L2 = atfLoad() || [], x = L2[+a.dataset.atf]; if (x) { x.done = true; LS('atk:atf:' + SLUG, JSON.stringify(L2)); setTimeout(stlFill, 300); } });
  function gross(a) { return Math.round((+a || 0) / 0.967); }
  function autoPay(o, x) { var pm = x.payment, bz = String(x.biz_no || '').replace(/[^0-9*]/g, ''), C = corp4();
    o.paysrc = 'auto'; delete o.payAmb; delete o.c4; delete o.bz; delete o.mark; delete o.markLabel; delete o.ov; delete o.ovwhy;
    if (pm === 'card') {
      // 서버가 붙인 표시가 있으면 그대로 쓴다. 없으면 같은 순서(끝 4자리 → 앞 6자리 → 카드 알림)로 화면이 정한다.
      // 가려지거나 못 읽은 번호는 개인 결제로 넣지 않는다. 확인 안 됨이면 가이드가 고른다.
      var lab = (x.mark && x.label) ? { mark: x.mark, label: x.label, pay: x.payAs || (x.mark === 'corp' ? 'card' : x.mark === 'own' ? 'own' : ''), c4: x.c4 || '' }
        : (window.atkLabelCard ? atkLabelCard(x, C, null) : { mark: 'unknown', label: '확인 안 됨', pay: '', c4: '' });
      o.mark = lab.mark; o.markLabel = lab.label; o.payWhy = lab.label;
      if (lab.mark === 'corp') { o.pay = 'card'; if (lab.c4) o.c4 = lab.c4; else if (C.length === 1) o.c4 = C[0]; return; }
      if (lab.mark === 'own') { o.pay = 'own'; if (lab.c4) o.c4 = lab.c4; return; }
      o.pay = ''; o.payAmb = EN ? 'Could not confirm the card — pick corp. card or own card' : '확인 안 됨 — 법인카드인지 개인카드인지 골라주세요'; return; }
    // 12/26 대표: 회사 사업자번호(10자리)가 찍힌 현금영수증만 「현금영수증」. 휴대폰 번호(01x, 11자리)·주민번호 자리(13자리)·다른 사업자번호는 개인 결제 → 개인 사비
    // 번호가 4자리 넘게 보이는데 회사 번호가 아니면 개인 사비. 덜 보이거나 회사 번호처럼 보이는데(239…, …1134) 자릿수가 안 맞으면 가이드가 고름
    if (pm === 'cash_receipt') { var shown = bz.replace(/\*/g, '').length, ten = bz.length === 10 && !/^01/.test(bz), v = ten ? vis(bz, BIZ) : { n: 0, bad: 0 };
      o.bz = ten && v.n >= 4 ? (v.bad ? 'other' : 'corp') : (shown < 4 || ten || /^239|1134$/.test(bz)) ? 'hidden' : (/^01/.test(bz) || bz.length === 11) ? 'phone' : 'other';
      if (o.bz === 'hidden') { o.pay = ''; o.payAmb = EN ? 'Cash receipt number unreadable — pick how it was paid' : '현금영수증 번호가 안 보여요 — 결제 방법을 골라주세요'; return; }
      o.pay = o.bz === 'corp' ? 'cashrc' : 'own'; o.payWhy = o.bz === 'corp' ? (EN ? 'cash receipt to our business no.' : '현금영수증에 우리 사업자번호') : o.bz === 'phone' ? (EN ? 'cash receipt to a phone number, not our business no.' : '휴대폰 번호로 받은 현금영수증 (회사 번호 아님)') : (EN ? 'cash receipt not to our business no.' : '우리 사업자번호가 아닌 현금영수증'); return; }
    if (pm === 'cash') { o.pay = 'own'; o.payWhy = EN ? 'cash, no cash receipt to our business no.' : '현금 결제인데 우리 사업자번호 현금영수증이 없어요'; return; }
    o.pay = ''; o.payAmb = EN ? 'Could not tell how it was paid — pick it' : '결제 방법을 못 읽었어요 — 골라주세요'; }
  function payL(k) { var p = PAYS.filter(function (x) { return x[0] === k; })[0]; return p ? (EN ? p[2] : p[1]) : (EN ? 'Pick' : '고르기'); }
  function tmo(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(function () { r(null); }, ms); })]); }
  function caps() { if (CAPP) return CAPP; CAPP = (window.claude && window.claude.use ? Promise.all(['sample', 'db', 'assets'].map(function (n) { var u; try { u = window.claude.use(n); } catch (e) { u = Promise.resolve(null); } return tmo(Promise.resolve(u).catch(function () { return null; }), n === 'sample' ? 20000 : 8000); })) : Promise.resolve([window.ATK_PREVIEW ? null : liveSample(), null, null])).then(function (a) { CAP = { sample: a[0], db: a[1], assets: a[2] }; return CAP; }); return CAPP; }
  function rcLoad() { try { var o = JSON.parse(LS('atk:rc:' + SLUG) || '{}') || {}; Object.keys(o).forEach(function (k) { if (!RC[k]) RC[k] = o[k]; }); } catch (e) { } Object.keys(RC).forEach(function (k) { if (RC[k] && RC[k].st === 'read' && !RJOB[k]) rcStale(k); }); var E = CUR.expect || []; Object.keys(RC).forEach(function (k) { var x = E[RC[k].exp]; if (x && x.into != null) RC[k].exp = x.into; }); }
  function inLine(e) { return !e.auto && e.into == null; }
  function rcSave(id) { LS('atk:rc:' + SLUG, JSON.stringify(RC)); if (id && CAP && CAP.db && RC[id]) { var r = RC[id]; CAP.db.doc('rcpt/' + id).set({ trip: SLUG, exp: r.exp, amt: r.amt || null, shop: r.shop || '', date: r.date || '', pay: r.pay || '', cat: r.cat || '', sum: r.sum || '', st: r.st, asset: r.asset || '', at: r.at || '', noRc: !!r.noRc, note: r.note || '', aicat: r.aicat || '', multi: r.multi || 0, pu: r.pu || '', okflag: r.okflag || '', okdup: r.okdup || '', c4: r.c4 || '', paysrc: r.paysrc || '', payWhy: r.payWhy || '', payAmb: r.payAmb || '' }).catch(function () { }); } }
  function rcPull() { caps().then(function (c) { if (!c.db) return; c.db.collection('rcpt').where('trip', '==', SLUG).get().then(function (q) { var ch = false; q.docs.forEach(function (s) { var v = s.data(); if (!RC[s.id]) { RC[s.id] = JSON.parse(JSON.stringify(v)); ch = true; } if (v.asset && !PH[s.id]) { PH[s.id] = '/_blob/' + v.asset; ch = true; } }); if (ch) { LS('atk:rc:' + SLUG, JSON.stringify(RC)); rcRefresh(); } }).catch(function () { }); }); }
  // 사진 풀기 (12/23 고침): 주소 방식(objectURL)으로 가볍게, 한 번에 한 장씩, 30초까지 기다림 — 아이폰 2,400만 화소 사진이 8초 안에 안 풀려 원본이 그대로 올라가던 문제
  var IMQ = Promise.resolve();
  function loadIm1(file) { return new Promise(function (res) { var done = false, t = setTimeout(function () { fin(null); }, 30000); function fin(v) { if (done) return; done = true; clearTimeout(t); res(v); }
    function viaBmp() { try { if (!window.createImageBitmap) return viaFr(); window.createImageBitmap(file).then(function (bm) { if (bm && bm.width) fin(bm); else viaFr(); }, function () { viaFr(); }); } catch (e) { viaFr(); } }
    function viaFr() { try { var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { fin(im); }; im.onerror = function () { fin(null); }; im.src = fr.result; }; fr.onerror = function () { fin(null); }; fr.readAsDataURL(file); } catch (e) { fin(null); } }
    try { var U = window.URL || window.webkitURL; if (!U || !U.createObjectURL) return viaFr(); var url = U.createObjectURL(file), im = new Image(); im.onload = function () { fin(im); }; im.onerror = function () { try { U.revokeObjectURL(url); } catch (e) { } viaBmp(); }; im.src = url; } catch (e) { viaBmp(); } }); }
  function loadIm(file) { var p = IMQ.then(function () { return loadIm1(file); }); IMQ = p.then(function () { }, function () { }); return p; }
  function cvs(im, max) { var k = Math.min(1, max / Math.max(im.width || 1, im.height || 1)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.width * k)); cv.height = Math.max(1, Math.round(im.height * k)); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return cv; }
  // 큰 사진은 여기서 한 번만 3200px 작업용으로 줄이고, 그 뒤 단계(위치 찾기·잘라 읽기)는 모두 작업용 사진으로 (12/23). 못 줄이면 원본 그대로 — 서버가 줄여서 읽음
  function prep(file) { return loadIm(file).then(function (im) { if (!im) return { thumb: '', blob: file }; var th = ''; try { th = cvs(im, 360).toDataURL('image/jpeg', 0.7); } catch (e) { }
    var okOrig = file && file.size && file.size <= 1.5e6 && (im.width || 0) * (im.height || 0) <= 8e6 && /image\/(jpeg|png|webp)/.test(file.type || ''); if (okOrig) return { thumb: th, blob: file };
    return new Promise(function (res) { var big; try { big = cvs(im, 3200); } catch (e) { return res({ thumb: th, blob: file }); } var t = setTimeout(function () { res({ thumb: th, blob: file }); }, 15000); try { big.toBlob(function (b) { clearTimeout(t); res({ thumb: th, blob: b || file }); }, 'image/jpeg', 0.9); } catch (e) { clearTimeout(t); res({ thumb: th, blob: file }); } }); }); }
  function phSave() { try { LS('atk:ph:' + SLUG, JSON.stringify(PH)); } catch (e) { } }
  function phLoad() { try { var o = JSON.parse(LS('atk:ph:' + SLUG) || '{}') || {}; Object.keys(o).forEach(function (k) { if (!PH[k] && o[k]) PH[k] = o[k]; }); } catch (e) { } }
  // 영수증 읽기 v2 (12/19): 한 장씩 차례로, 실패하면 한 번 더, 사진 한 장에 영수증 여러 장이면 나눠서
  var RQ = [], RBUSY = false;
  // 12/26: 이 화면에서 읽기를 시작한 영수증. 여기 없는데 「읽는 중」이면 화면이 다시 열리며 끊긴 것 → 회사에 저장된 사진이 있으면 다시 읽고, 없으면 직접 넣게 풀어 줌
  var RJOB = {};
  function rcLost(k) { var r = RC[k]; if (!r || r.st !== 'read') return; r.st = 'check'; r.ai = 0; r.lost = 1; delete r.retry; try { LS('atk:rc:' + SLUG, JSON.stringify(RC)); } catch (e) { } }
  function rcStale(k) { var r = RC[k]; RJOB[k] = 1; if (!(r.dr === 1 && picOn())) { rcLost(k); return; }
    picPost({ op: 'get', id: k }).then(function (v) { if (!v || !v.ok || !RC[k] || RC[k].st !== 'read') throw 0; var b = atob(v.img), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); RQ.push({ id: k, blob: new Blob([u], { type: 'image/jpeg' }), keep: false, n: 0, crop: (RC[k].multi > 1 || RC[k].src) ? 1 : 0 }); pump(); })
      .catch(function () { rcLost(k); rcRefresh(); }); }
  var FULL = {}; // 원본 사진 (이 화면에 있는 동안만) — 여러 장 사진을 영수증별로 잘라 읽기 (12/19)
  function qRead(id, blob, keep) { RQ.push({ id: id, blob: blob, keep: keep, n: 0, split: !keep && !!FULL[id] }); pump(); }
  function small(file, max) { return loadIm(file).then(function (im) { if (!im) return null; return new Promise(function (res) { var t = setTimeout(function () { res(null); }, 10000); try { cvs(im, max).toBlob(function (b) { clearTimeout(t); res(b); }, 'image/jpeg', 0.85); } catch (e) { clearTimeout(t); res(null); } }); }); }
  // 1단계: 사진 속 영수증 위치 찾기 → 2장 이상이면 원본에서 한 장씩 잘라 따로 읽기
  function splitRc(j) { var id = j.id, file = FULL[id], r = RC[id]; if (!r) return Promise.resolve();
    var q = 'This photo may show several separate paper receipts laid out together. Find each separate receipt (paper slip). Return JSON only: {"boxes": [[x0, y0, x1, y1], ...]} with one box per receipt, coordinates as integers 0-1000 relative to the image width (x) and height (y), covering the whole slip. Max 12 boxes. If there is only one receipt, return one box.';
    return Promise.all([caps(), small(file, 1600)]).then(function (a) { var c = a[0], sb = a[1]; if (!c || !c.sample || !sb) throw 0; return c.sample.json(q, { images: [sb], modelTier: 'default' }); })
      .then(function (v) { var bx = (v && Array.isArray(v.boxes) ? v.boxes : []).filter(function (b) { return Array.isArray(b) && b.length === 4 && b.every(function (n) { return isFinite(+n); }) && +b[2] > +b[0] && +b[3] > +b[1]; });
        if (bx.length < 2) { RQ.unshift({ id: id, blob: j.blob, keep: false, n: 0 }); return; }
        return loadIm(file).then(function (im) { if (!im) { RQ.unshift({ id: id, blob: j.blob, keep: false, n: 0 }); return; }
          var W = im.width, H = im.height, jobs = []; picSave(id + '_full', file);
          bx.sort(function (p, q2) { return (p[1] - q2[1]) || (p[0] - q2[0]); });
          return Promise.all(bx.map(function (b, k) { var px = 0.04, x0 = Math.max(0, (+b[0] / 1000 - px)) * W, y0 = Math.max(0, (+b[1] / 1000 - px)) * H, x1 = Math.min(1, (+b[2] / 1000 + px)) * W, y1 = Math.min(1, (+b[3] / 1000 + px)) * H, cw = Math.round(x1 - x0), ch = Math.round(y1 - y0), sc = Math.min(1, 2000 / Math.max(cw, ch));
            var cv = document.createElement('canvas'); cv.width = Math.round(cw * sc); cv.height = Math.round(ch * sc); cv.getContext('2d').drawImage(im, x0, y0, cw, ch, 0, 0, cv.width, cv.height);
            var nid = k ? id + 'c' + k : id; RJOB[nid] = 1; if (k) RC[nid] = { exp: -1, st: 'read', at: r.at, multi: bx.length, src: id, asset: r.asset || '' }; else { r.multi = bx.length; }
            try { PH[nid] = cvs(cv, 360).toDataURL('image/jpeg', 0.7); } catch (e) { }
            return new Promise(function (res) { cv.toBlob(function (cb) { jobs[k] = { id: nid, blob: cb || j.blob, keep: false, n: 0, crop: 1 }; res(); }, 'image/jpeg', 0.9); }); }))
            .then(function () { phSave(); LS('atk:rc:' + SLUG, JSON.stringify(RC)); toast(EN ? bx.length + ' receipts found — reading one by one' : '영수증 ' + bx.length + '장을 찾았어요 — 한 장씩 읽는 중'); for (var k = jobs.length - 1; k >= 0; k--) RQ.unshift(jobs[k]); rcRefresh(); }); }); })
      .catch(function () { RQ.unshift({ id: id, blob: j.blob, keep: false, n: 0 }); }); }
  function pump() { if (RBUSY || !RQ.length) return; RBUSY = true; var j = RQ.shift();
    if (j.split) { splitRc(j).then(function () { delete FULL[j.id]; RBUSY = false; pump(); }); return; }
    readRc(j.id, j.blob, j.keep, j.n, j.crop).then(function (st) { RBUSY = false; if (st === 'retry') { j.n++; var r = RC[j.id]; if (r) { r.st = j.keep ? r.st : 'read'; r.retry = 1; rcRefresh(); } setTimeout(function () { RQ.unshift(j); pump(); }, 4000); } else pump(); }); }
  function readRc(id, blob, keep, n, crop) {
    if (!n) picSave(id, blob);
    var E = CUR.expect || [], list = E.map(function (e, i) { return !inLine(e) ? null : i + ': ' + (e.d || '') + ' ' + e.t + ' (' + (e.cat || '') + ')'; }).filter(Boolean).join('\n');
    var q = 'You read a picture of Korean receipt(s) for a tour guide\'s expense report. Tour ' + (CUR.tripId || '') + ', ' + (CUR.period || '') + '.\n' +
      (crop ? 'The picture is cropped around ONE receipt; edges of neighbouring receipts may show — ignore them and return exactly one receipt.\n' : 'The picture may be a camera photo or a phone screenshot, may be rotated, tilted or partly cut off, and may show more than one receipt.\n') +
      'Expected expenses (index: date name (category)):\n' + list + '\n\n' +
      'Return JSON only, no other text: {"receipts": [ one object per separate receipt visible, max 6: {"readable": true|false, "shop": "shop name as printed", "date": "YYYY-MM-DD" or null, "time": "HH:MM" or null, "total": integer total paid in KRW or null, "payment": "card" | "cash_receipt" | "cash" | "unknown" (cash_receipt when it says 현금영수증 or 지출증빙; card when it shows a card approval), "card_no": for card payments, the card number exactly as printed with hidden digits written as * (e.g. "5531-47**-****-4260"), or null, "biz_no": for cash receipts, the identification number printed on it (사업자번호 / 식별번호 / 휴대폰) exactly as printed with hidden digits as *, or null, "summary": "what was bought, Korean, max 20 chars", "category": one of "호텔" (hotel), "입장료" (tickets, activities, ski, hanbok, farm experience), "식사" (restaurants, delivery food, water or snacks for guests), "교통" (bus, taxi, transit card, EV bus, parking, tolls), "기타", "match": index of the expected expense it belongs to, or -1} ]}. ' +
      'Set readable true whenever the final total is legible, even if other parts are blurry. Use the final amount actually paid (합계, 결제금액, 승인금액, 받을금액), not a subtotal or tax line. For T-money / transit card slips use the charged or paid amount. Never include approval numbers. Copy card_no and biz_no character by character; never guess a hidden digit.';
    var fixed = function (msg) { var r = RC[id]; if (!r) return 'gone'; if (keep) { if (!(+r.amt > 0)) { r.st = 'check'; r.why = msg || (EN ? 'Photo attached — enter the amount and tap Confirm' : '사진은 붙었어요 — 금액만 넣고 확인 눌러주세요'); } } else { r.st = 'check'; r.ai = 0; r.why = msg; } delete r.retry; rcSave(id); rcRefresh(); return 'done'; };
    return caps().then(function (c) {
      if (!c || !c.sample) throw { code: 'no_sample' };
      return c.sample.limits().then(function (lm) { if (!lm || !lm.images) throw { code: 'no_images' }; return c.sample.json(q, { images: [blob], modelTier: 'default' }); });
    }).then(function (v) {
      var r = RC[id]; if (!r) return 'gone'; v = v || {}; var arr = Array.isArray(v.receipts) ? v.receipts : [v], good = arr.filter(function (x) { return x && x.readable !== false && +x.total > 0; });
      var side = !!crop && good.length > 1; if (side) good = good.slice(0, 1); // 12/26: 조각에는 영수증이 한 장 — 옆 영수증은 제 조각에서 따로 읽음
      if (!good.length) { if (!n) return 'retry'; return fixed(EN ? 'Hard to read — enter it yourself or retake (one receipt, fill the screen)' : '잘 안 보여요 — 직접 넣거나 다시 찍어주세요 (영수증 한 장, 화면 꽉 차게)'); }
      function fill(o, x) { o.shop = String(x.shop || '').slice(0, 60); o.date = /^\d{4}-\d\d-\d\d$/.test(x.date || '') ? x.date : ''; o.amt = Math.round(+x.total); o.amt0 = o.amt; o.time = /^\d\d:\d\d$/.test(x.time || '') ? x.time : ''; autoPay(o, x); o.sum = String(x.summary || '').slice(0, 40); o.aicat = CATS.indexOf(x.category) >= 0 ? x.category : ''; if (!o.pu && C2P[o.aicat]) o.pu = C2P[o.aicat]; o.ai = 1; if (x.chk === 'ok' || x.chk === 'bad') o.chk = x.chk; else delete o.chk; delete o.why; delete o.retry; }
      if (keep) { var x0 = good[0]; if (!(+r.amt > 0)) { var ex = r.exp, st = r.st, py = r.pay, ps = r.paysrc; fill(r, x0); r.exp = ex; r.st = st; if (py && ps === 'man') { r.pay = py; r.paysrc = 'man'; delete r.payAmb; } } rcSave(id); rcRefresh(); return 'done'; }
      good.forEach(function (x, k) { var o = k === 0 ? r : (RC[id + 'x' + k] = { at: r.at, asset: r.asset, multi: good.length, dsrc: id }); if (k) PH[id + 'x' + k] = PH[id]; fill(o, x); var m = parseInt(x.match, 10); o.exp = (m >= 0 && E[m] && !E[m].auto) ? (E[m].into != null ? E[m].into : m) : -1; o.st = 'check'; if (good.length > 1) o.multi = good.length; if (side) o.side = 1; else delete o.side; rcSave(k ? id + 'x' + k : id); });
      if (good.length > 1) { phSave(); toast(EN ? good.length + ' receipts found in one photo' : '사진 한 장에서 영수증 ' + good.length + '장을 찾았어요'); }
      rcRefresh(); return 'done';
    }).catch(function (e) { var code = e && e.code;
      if (!n && code !== 'not_granted' && code !== 'no_sample' && code !== 'no_images') return 'retry';
      return fixed(code === 'not_granted' ? (EN ? 'Reading not allowed — pick the item yourself' : '읽기 허용이 안 돼서 직접 골라주세요') : code === 'rate_limited' ? (EN ? 'Busy — tried twice. Enter it yourself or retake later' : '두 번 시도했지만 못 읽었어요 — 직접 넣거나 잠시 뒤 다시 찍어주세요') : (code === 'img' || code === 'img_big') ? (EN ? 'Photo too large to read — retake it once, or send it to the company chat' : '사진이 커서 읽지 못했어요 — 한 번 더 찍거나 회사 카톡으로 보내주세요') : (EN ? 'Could not read — pick the item yourself' : '읽지 못했어요 — 직접 골라주세요')); });
  }
  function dupOf(k) { var r = RC[k]; if (!r || !(+r.amt > 0)) return ''; var o = Object.keys(RC).filter(function (j) { var x = RC[j]; return j !== k && cnt(x) && +x.amt === +r.amt && (!r.date || !x.date || x.date === r.date) && !(r.okdup && x.okdup && r.okdup === x.okdup); })[0]; return o || ''; }
  var LASTUP = null; // 방금 올린 사진 표시 (대표 12/19: 첨부됐는지 모르겠음)
  // ☁️ 영수증 사진을 회사 드라이브에 저장 (12/23 대표): 영수증 한 장씩 (여러 장 사진이면 전체 사진도). 저장되면 RC[id].dr = 1. 제출할 때 다시 꺼내 에어테이블에 붙임
  var PQ = [], PBUSY = 0, PBL = {};
  function picOn() { return !window.ATK_PREVIEW && NOAI(); }
  function picId(k) { return (RC[k] && RC[k].dsrc) || k; }
  // 12/24 원본 사진 다시 올리기: 저장 기능(12/23) 전에 올린 영수증은 회사에 사진이 없음 → 사진첩 원본을 한꺼번에 다시 올리면(atk:bulk) 그 영수증들도 '저장됨'으로 보고 제출 가능. 제출 때 원본 사진을 그 항목에 붙임.
  var BKN = 0;
  function bkLoad() { try { var B = JSON.parse(LS('atk:bulk:' + SLUG) || 'null'); return B && B.ids ? B : { ids: [] }; } catch (e) { return { ids: [] }; } }
  function bkCov(r) { return !!(r && r.dr !== 1 && r.bk === 1 && bkLoad().ids.length); }
  function picOk(k) { var r = RC[picId(k)] || RC[k]; return !!(r && r.dr === 1) || bkCov(r) || bkLoad().ids.indexOf(k) >= 0; }
  function picPost(b) { b.act = 'rcread'; b.slug = SLUG; var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 60000) : 0; return fetch(API, { method: 'POST', body: JSON.stringify(b), signal: ctl ? ctl.signal : undefined }).then(function (r) { clearTimeout(t); return r.json(); }); }
  function picSave(id, blob, n) { if (!picOn() || !blob) return; var r = RC[id]; if (r) { if (r.dr === 1) return; delete r.drx; } PBL[id] = blob; PQ.push({ id: id, blob: blob, n: n || 0 }); picPump(); }
  function picPump() { if (PBUSY >= 2 || !PQ.length) return; PBUSY++; var j = PQ.shift();
    function end(ok) { PBUSY--; var r = RC[j.id]; if (ok) { delete PBL[j.id]; if (r) { r.dr = 1; delete r.drx; rcSave(j.id); } } else if (j.n < 2) { j.n++; setTimeout(function () { PQ.push(j); picPump(); }, 5000); } else if (r) { r.drx = 1; rcSave(j.id); } rcRefresh(); picPump(); }
    img64(j.blob, /_full$/.test(j.id) ? 3200 : 2000).then(function (d) { return picPost({ op: 'save', id: j.id, mt: 'image/jpeg', img: d }); }).then(function (v) { end(!!(v && v.ok)); }, function () { end(false); }); }
  function picBar() { if (!picOn()) return ''; var ks = Object.keys(RC).filter(function (k) { return cnt(RC[k]) && !RC[k].noRc && RC[k].st !== 'read'; }); if (!ks.length) return ''; var ok = ks.filter(picOk).length, wait = ks.filter(function (k) { return !picOk(k) && PBL[picId(k)] && !(RC[picId(k)] || {}).drx; }).length, bad = ks.length - ok - wait, can = Object.keys(PBL).some(function (k) { return (RC[k] || {}).drx; });
    return '<div class="picbar' + (bad ? ' bad' : '') + '">' + (wait ? '⏳ ' + (EN ? 'Saving photos to the company… ' + wait + ' left' : '사진을 회사에 저장하는 중… ' + wait + '장 남음') : ok ? '☁️ ' + (EN ? ok + ' receipt photo(s) saved to the company' : '영수증 사진 ' + ok + '장 회사에 저장됨') : '') + (bad ? '<b>⚠️ ' + (EN ? bad + ' photo(s) not saved — keep the paper receipt' : '사진 저장 안 된 영수증 ' + bad + '장 — 종이 영수증을 보관해 주세요') + '</b>' + (can ? '<button type="button" class="btn" data-picretry="1">' + (EN ? 'Save again' : '다시 저장') + '</button>' : '') + bkBox(bad) : '') + '</div>'; }
  function bkBox(bad) { var n = bkLoad().ids.length; return '<small class="bkh">' + (EN ? 'These were uploaded before photos were saved. Pick the original photos from your album (or re-take the paper receipts, several per photo is fine) and the company will upload the settlement for you.' : '사진 저장 기능이 생기기 전에 올린 영수증이에요. 사진첩의 원본 사진을 다시 골라 주시면(없으면 종이 영수증을 다시 찍어도 돼요, 여러 장을 한 번에 찍어도 됨) 회사가 대신 올려 드려요. 금액은 다시 읽지 않아요.') + '</small><label class="btn red bkb">' + (BKN ? '⏳ ' + (EN ? 'Saving… ' + BKN + ' left' : '저장 중… ' + BKN + '장 남음') : '🖼 ' + (EN ? 'Pick the original photos' : '원본 사진 다시 올리기')) + '<input type="file" accept="image/*" multiple data-bulk="1" hidden' + (BKN ? ' disabled' : '') + '></label>' + (n ? '<small class="bkh">☁️ ' + (EN ? n + ' original photo(s) saved' : '원본 사진 ' + n + '장 저장됨') + '</small><button type="button" class="btn" data-bulkok="1"' + (BKN ? ' disabled' : '') + '>' + (EN ? 'All ' + bad + ' missing receipts are in these photos' : '빠진 영수증 ' + bad + '장이 이 사진들에 다 있어요 ✓') + '</button>' : ''); }
  document.addEventListener('change', function (ev) { var t = ev.target; if (!t || !t.dataset || !t.dataset.bulk || !t.files || !t.files.length) return; var fs = [].slice.call(t.files, 0, 40), seq = Promise.resolve(); BKN = fs.length; rcRefresh();
    fs.forEach(function (file, i) { seq = seq.then(function () { var id = 'rb' + Date.now().toString(36) + i; return prep(file).then(function (o) { return img64(o.blob, 3200); }).then(function (d) { return picPost({ op: 'save', id: id, mt: 'image/jpeg', img: d }); }).then(function (v) { if (v && v.ok) { var B = bkLoad(); B.ids.push(id); LS('atk:bulk:' + SLUG, JSON.stringify(B)); } else toast(EN ? 'One photo could not be saved' : '사진 한 장을 저장하지 못했어요'); }, function () { toast(EN ? 'One photo could not be saved' : '사진 한 장을 저장하지 못했어요'); }).then(function () { BKN--; rcRefresh(); }); }); }); });
  document.addEventListener('click', function (ev) { if (!ev.target.closest('[data-bulkok]') || !bkLoad().ids.length) return; Object.keys(RC).forEach(function (k) { var r = RC[k]; if (cnt(r) && !r.noRc && r.dr !== 1 && !PBL[picId(k)]) { r.bk = 1; } }); rcSave(); rcRefresh(); toast(EN ? 'Done — you can submit now' : '됐어요 — 이제 정산 제출을 눌러 주세요'); });
  function picSheet(i) { var L2 = atfLoad() || [], x = L2[i]; if (!x) return; var ids = (x.fids || []).map(picId).filter(function (k, n, a) { return a.indexOf(k) === n; }), files = [];
    var s = document.createElement('div'); s.id = 'atksheet'; s.className = 'sheet'; s.innerHTML = '<div class="sh-bg" data-u="x"></div><div class="sh-box picbox" role="dialog" aria-modal="true"><b class="sh-t">' + esc(x.line) + '</b><p class="sh-b" id="picmsg">⏳ ' + (EN ? 'Loading photos…' : '사진 불러오는 중…') + '</p><div class="piclist"></div><div class="sh-btns"><button type="button" class="btn red" id="picshare" hidden></button><button type="button" class="btn" data-u="x">' + (EN ? 'Close' : '닫기') + '</button></div></div>';
    document.body.appendChild(s); s.addEventListener('click', function (ev) { if (ev.target.closest('[data-u="x"]')) s.remove(); if (ev.target.closest('#picshare')) { try { navigator.share({ files: files }).catch(function () { }); } catch (e) { } } });
    var list = s.querySelector('.piclist'), miss = 0, seq = Promise.resolve();
    ids.forEach(function (k, n) { seq = seq.then(function () { return picPost({ op: 'get', id: k }).then(function (v) { if (!v || !v.ok) { miss++; return; } var im = document.createElement('img'); im.src = 'data:' + v.mt + ';base64,' + v.img; im.alt = ''; list.appendChild(im); try { var b = atob(v.img), u = new Uint8Array(b.length); for (var q = 0; q < b.length; q++) u[q] = b.charCodeAt(q); files.push(new File([u], ((x.files || [])[n] || 'receipt_' + (n + 1)).replace(/[\/\\:*?"<>|]/g, '_') + '.jpg', { type: v.mt })); } catch (e) { } }, function () { miss++; }); }); });
    seq.then(function () { var m = s.querySelector('#picmsg'), sh = s.querySelector('#picshare'), can = false; try { can = files.length > 0 && !!navigator.canShare && navigator.canShare({ files: files }); } catch (e) { } if (can) { sh.hidden = false; sh.textContent = EN ? 'Save all ' + files.length + ' to phone' : files.length + '장 모두 휴대폰에 저장'; }
      m.textContent = (ids.length - miss ? (can ? (EN ? 'Tap the red button, choose Save Image, then attach them in the form.' : '빨간 버튼 → 「이미지 저장」을 누른 뒤, 양식에서 앨범 사진을 붙여 주세요.') : (EN ? 'Press and hold each photo to save it, then attach it in the form.' : '사진을 길게 눌러 저장한 뒤, 양식에서 붙여 주세요.')) : '') + (miss ? (EN ? ' ⚠️ ' + miss + ' photo(s) not found — use the paper receipt.' : ' ⚠️ 저장된 사진이 없는 영수증 ' + miss + '장 — 종이 영수증을 찍어 붙여 주세요.') : ''); }); }
  document.addEventListener('click', function (ev) { var a = ev.target.closest('[data-picget]'); if (a) { picSheet(+a.dataset.picget); return; } if (ev.target.closest('[data-picretry]')) { Object.keys(PBL).forEach(function (k) { if ((RC[k] || {}).drx) picSave(k, PBL[k]); }); rcRefresh(); } });
  function upAsset(id, b) { return caps().then(function (c) { return c && c.assets ? c.assets.upload(b).then(function (a) { if (RC[id]) RC[id].asset = a.id; }).catch(function () { }) : null; }); }
  function addPhoto(id, file) { prep(file).then(function (o) { if (o.thumb) { PH[id] = o.thumb; phSave(); } if (RC[id]) { delete RC[id].dr; } picSave(id, o.blob); rcRefresh(); upAsset(id, o.blob).then(function () { rcSave(id); }); }); }
  function addFiles(files, tgt) {
    var fs = [].slice.call(files || []); if (!fs.length) return; var E = CUR.expect || [];
    var ids = fs.map(function (file, n) { var id = 'r' + Date.now().toString(36) + n; RJOB[id] = 1; RC[id] = { exp: tgt, st: tgt >= 0 ? 'ok' : 'read', at: new Date().toISOString(), cat: tgt >= 0 && E[tgt] ? (E[tgt].cat || '') : '', pu: tgt >= 0 && E[tgt] ? (C2P[E[tgt].cat] || '') : '', pay: tgt >= 0 && E[tgt] && /법인|corp/i.test(E[tgt].how || '') ? 'card' : '' }; return id; });
    LASTUP = { n: fs.length, tgt: tgt, at: Date.now(), ids: ids }; LS('atk:rc:' + SLUG, JSON.stringify(RC)); rcRefresh(); upFocus();
    fs.forEach(function (file, n) { var id = ids[n]; if (tgt < 0) FULL[id] = file;
      prep(file).then(function (o) { if (tgt < 0) FULL[id] = o.blob; if (o.thumb) { PH[id] = o.thumb; phSave(); } rcRefresh();
        upAsset(id, o.blob).then(function () { rcSave(id); qRead(id, o.blob, tgt >= 0); }); });
    });
  }
  function upFocus() { setTimeout(function () { var t = document.querySelector(LASTUP && LASTUP.tgt >= 0 ? '.exl li[data-ex="' + LASTUP.tgt + '"]' : '.upst'); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); t.classList.add('flash'); setTimeout(function () { t.classList.remove('flash'); }, 2200); } }, 80); }
  function upSheet(i) { var E = CUR.expect || [], e = E[i] || {}; var s = document.createElement('div'); s.id = 'atksheet'; s.className = 'sheet';
    s.innerHTML = '<div class="sh-bg" data-u="x"></div><div class="sh-box" role="dialog" aria-modal="true"><b class="sh-t">' + esc((e.d ? md(e.d) + ' ' : '') + (e.t || '')) + '</b><p class="sh-b">' + (EN ? 'Receipt for this line' : '이 줄의 영수증을 붙여요') + '</p><div class="upr">' + upBtns(i) + '</div><div class="sh-btns"><button type="button" class="btn" data-u="x">' + (EN ? 'Cancel' : '취소') + '</button></div></div>';
    document.body.appendChild(s); s.addEventListener('click', function (ev) { if (ev.target.closest('[data-u="x"]')) s.remove(); }); s.addEventListener('change', function () { setTimeout(function () { s.remove(); }, 0); }); }
  function upBtns(t) { return '<label class="upb cam">📷 ' + (EN ? 'Take photo' : '사진 찍기') + '<input type="file" accept="image/*" capture="environment" data-rc="' + t + '" hidden></label><label class="upb alb">🖼 ' + (EN ? 'From album' : '앨범에서 고르기') + '<input type="file" accept="image/*"' + (t === 'all' ? ' multiple' : '') + ' data-rc="' + t + '" hidden></label>'; }
  function stCount(D) { var E = D.expect || [], ids = Object.keys(RC); return { need: E.filter(inLine).length, done: E.filter(function (e, i) { return inLine(e) && ids.some(function (k) { return RC[k].exp === i && RC[k].st === 'ok'; }); }).length, q: ids.filter(function (k) { return RC[k].st !== 'ok'; }).length }; }
  // 정산은 지침서 안 전체 화면 (12/19 대표: 아래로 스크롤하면 길어짐) — 뒤로 가기 한 번이면 지침서로
  function settleBox(D) {
    var E = D.expect || []; if (!E.length) return ''; rcLoad(); phLoad(); var c = stCount(D), sent = null; try { sent = JSON.parse(LS('atk:rcsent:' + SLUG) || 'null'); } catch (e) { }
    return '<h2 id="s-settle">🧾 ' + (EN ? 'Settlement · receipts' : '정산 · 영수증') + ' <span class="cnt">' + c.done + '/' + c.need + '</span></h2><div class="card stl stlmini">' +
      '<p class="stl-s">' + (c.q ? '⚠️ ' + (EN ? c.q + ' receipt(s) to check' : '확인할 영수증 ' + c.q + '장') + ' · ' : '') + (sent ? '✅ ' + esc(sent.t) : (EN ? 'Snap each receipt when you pay. It is read automatically.' : '결제할 때마다 영수증을 찍어두면 자동으로 읽어서 정리해요.')) + '</p>' +
      '<div class="upr"><label class="upb cam">📷 ' + (EN ? 'Take photo' : '사진 찍기') + '<input type="file" accept="image/*" capture="environment" data-rc="all" data-thenopen="1" hidden></label><button type="button" class="upb alb" data-stlopen="1">🧾 ' + (EN ? 'Open settlement' : '정산 화면 열기') + '</button></div></div>';
  }
  function stlLabel(D) { rcLoad(); var ks = Object.keys(RC).filter(function (k) { return cnt(RC[k]); }), t = ks.reduce(function (a, k) { return a + (+RC[k].amt || 0); }, 0), nf = ks.filter(function (k) { return flagOf(k); }).length; return '🧾 ' + (EN ? 'Settle expenses · upload receipts' : '정산하기 · 영수증 올리기') + (ks.length ? ' <span class="stl-c">' + ks.length + (EN ? ' · ' : '장 · ') + t.toLocaleString() + (EN ? '' : '원') + '</span>' : '') + (nf ? '<span class="stl-q">' + (EN ? nf + ' to look at' : '볼 것 ' + nf + '장') + '</span>' : ''); }
  function openSettle() { var old = document.querySelector('.stlov'); if (old) { old.scrollTop = 0; return; }
    var ov = document.createElement('div'); ov.className = 'stlov'; ov.innerHTML = '<div class="stlbar"><button type="button" class="btn stlx" data-stlx="1">← ' + (EN ? 'Back to voucher' : '지침서로') + '</button><b>🧾 ' + (EN ? 'Settlement' : '정산') + ' <span class="cnt" id="stlcnt"></span></b></div><div id="stlbody"></div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden'; pushOv(ov); stlFill(); }
  // 12/20 대표: 정산 칸 맨 위 「항목별로 나눌 필요 없어요」 한 줄 (자동 읽기 될 때만)
  function stlFill() { var b = document.getElementById('stlbody'); if (!b) return; var c = stCount(CUR), ov = b.parentNode, y = ov.scrollTop; b.innerHTML = ((!NOAI() || RDR()) ? '<p class="stl-tip" style="margin:0 0 8px;font-weight:700">🗂 ' + (EN ? 'No need to sort receipts by category. Just take photos and upload — they are sorted for you.' : '항목별로 나눌 필요 없어요. 찍어서 올리기만 하면 알아서 나눠요.') + '</p>' : '') + (NOAI() ? '<p class="noai">' + (RDR() ? '📷 ' + (EN ? 'Just upload receipt photos — amount, category and payment fill in by themselves. Check only the yellow ones. When you submit, the company uploads it to Airtable with the saved photos.' : '영수증 사진만 올리면 금액·항목·결제 방법이 저절로 채워져요. 노란 표시만 확인해 주세요. 제출하면 회사가 저장된 사진과 함께 에어테이블에 올려 드려요.') : '✍️ ' + (EN ? 'Automatic reading is not available right now — enter amount, category and payment for each receipt. When you submit, the Airtable form opens filled in for each category — attach the photos there.' : '지금은 자동 읽기가 안 돼요 — 영수증마다 금액·항목·결제 방법을 넣어 주세요. 제출하면 항목별로 채워진 에어테이블 양식이 열려요 — 거기에 사진만 붙여서 보내면 돼요.')) + '</p>' : '') + settleFull(CUR); var okk = Object.keys(RC).filter(function (k) { return cnt(RC[k]); }); document.getElementById('stlcnt').textContent = okk.length + (EN ? '' : '장'); ov.scrollTop = y; }
  // 정산 v6 (12/20 대표): 영수증별 확인 없음 — 올리면 바로 항목 합계에, 가이드는 항목마다 한 번만 확인 (일비 포함 최대 5번)
  function cnt(r) { return r && r.st !== 'read'; }
  function flagsOf(k) { var r = RC[k]; if (!r || r.st === 'read') return []; var F = [], ds = (CUR.days || []).map(function (x) { return x.d; });
    if (r.lost && !(+r.amt > 0 && puOf(r) && r.pay)) F.push(EN ? 'Reading stopped when the page reopened — fill in category, amount and payment, or delete this and upload the photo again' : '읽다가 화면이 다시 열렸어요 — 항목·금액·결제 방법을 넣거나, 지우고 사진을 다시 올려주세요');
    if (!puOf(r)) F.push(EN ? 'Pick the category' : '항목을 골라주세요');
    if (!(+r.amt > 0)) F.push(!RDR() ? (EN ? 'Enter the amount' : '금액을 넣어주세요') : (EN ? 'Amount not read — enter it' : '금액을 못 읽었어요 — 금액을 넣어주세요'));
    if (!r.pay) F.push(r.payAmb || (EN ? 'Pick how it was paid' : '결제 방법을 골라주세요'));
    if (r.mark === 'corp' && r.pay && r.pay !== 'card' && !String(r.ovwhy || '').trim()) F.push(EN ? 'This receipt was confirmed as the corp. card — write why you changed it' : '법인카드로 확인된 영수증이에요 — 다른 결제로 바꾼 이유를 적어주세요');
    if (r.pay === 'cashrc' && (r.bz === 'other' || r.bz === 'phone')) F.push(EN ? 'This cash receipt does not show our business no. (239-88-01134) — switch to Own money unless it was issued to the company' : '이 현금영수증에는 회사 사업자번호(239-88-01134)가 안 보여요 — 회사 번호로 받은 게 아니면 「개인 사비」로 바꿔주세요');
    if (r.pay && (r.noRc || r.pay === 'cash') && !String(r.note || '').trim()) F.push(EN ? 'Write why there is no receipt' : '영수증이 없는 이유를 적어주세요');
    if (+r.amt > 0 && (r.why || r.st === 'err')) F.push(EN ? 'Blurry — check the amount' : '흐리게 읽혔어요 — 금액이 맞는지 봐주세요');
    if (r.side) F.push(EN ? 'A neighbouring receipt was in the shot — check the amount' : '옆 영수증이 같이 찍혔어요 — 금액이 맞는지 봐주세요');
    if (c4Bad(r)) F.push(EN ? 'Card ' + r.c4 + ' is not on your corp. card list (' + corp4().join(', ') + ') — check the number' : '카드 뒷번호 ' + r.c4 + ' — 회사 카드(' + corp4().join(', ') + ')와 달라요. 번호를 확인해 주세요');
    if (dupOf(k)) F.push(EN ? 'Same day and amount as another receipt — if paid separately, tap It is fine' : '같은 날·같은 금액 영수증이 또 있어요 — 따로 낸 거면 「괜찮아요」');
    if (r.date && ds.length && (r.date < ds[0] || r.date > ds[ds.length - 1])) F.push(EN ? 'Dated ' + md(r.date) + ', outside this tour' : md(r.date) + ' — 투어 기간 밖 날짜예요 (다른 단체?)');
    var ok = [].concat(r.okflag || []); return F.filter(function (f) { return ok.indexOf(f) < 0; }); }
  function flagOf(k) { return flagsOf(k)[0] || ''; }
  function isDupF(f) { return /같은 날·같은 금액|Same day and amount/.test(f); }
  function okFlag(k, f) { var r = RC[k]; if (!r || !f) return; if (isDupF(f)) { var o = dupOf(k), tag = r.okdup || RC[o] && RC[o].okdup || ('d' + Date.now().toString(36)); r.okdup = tag; if (RC[o]) { RC[o].okdup = tag; rcSave(o); } } else { var ok = [].concat(r.okflag || []); ok.push(f); r.okflag = ok; } rcSave(k); }
  function cfLoad() { try { return JSON.parse(LS('atk:pucf:' + SLUG) || '{}') || {}; } catch (e) { return {}; } }
  function puKeys(p) { return Object.keys(RC).filter(function (k) { return cnt(RC[k]) && puOf(RC[k]) === p; }).sort(function (a, b) { return String(RC[a].date || '').localeCompare(String(RC[b].date || '')); }); }
  function puSig(p) { if (p === 'Tour Guide') return 'g' + (CUR.expect || []).filter(function (e) { return e.auto; }).reduce(function (a, e) { return a + (+e.amt || 0); }, 0); return puKeys(p).map(function (k) { var r = RC[k]; return k + ':' + (+r.amt || 0) + ':' + (r.pay || ''); }).join('|') || 'none'; }
  function puDone(p) { var c = cfLoad(); return !!c[p] && c[p] === puSig(p); }
  function rcWhen(r) { if (!r || !r.date) return r && r.time ? r.time : ''; var p = String(r.date).split('-'); return (+p[1]) + '/' + (+p[2]) + (r.time ? ' ' + r.time : ''); }
  function rcPayBits(r) {
    var lab = r.markLabel || '', kind = r.mark || 'unknown', changed = r.mark === 'corp' && r.pay && r.pay !== 'card';
    if (changed) { lab = (r.markLabel || (EN ? 'Corp. card confirmed' : '법인카드로 확인됨')) + (EN ? ' → guide changed to own payment' : ' → 가이드가 개인 결제로 바꿈'); kind = 'changed'; }
    var bits = '';
    if (/^\d{4}$/.test(r.c4 || '')) bits += '<small class="rr-meta">' + (EN ? 'Card ' : '카드 ') + esc(r.c4) + '</small>';
    if (lab) bits += '<small class="rr-o ' + kind + '">' + esc(lab) + (r.pay === 'own' && r.mark !== 'corp' ? (EN ? ' · paid back in full' : ' · 쓴 금액 그대로 돌려드려요') : '') + '</small>';
    else if (r.pay === 'own') bits += '<small class="rr-o own">' + (EN ? 'Own payment · paid back in full' : '개인 결제 · 쓴 금액 그대로 돌려드려요') + '</small>';
    return bits;
  }
  function rcRow(k) { var r = RC[k], f = flagOf(k), busy = r.st === 'read';
    if (busy) return '<li class="rr busy">' + (PH[k] ? '<img src="' + esc(PH[k]) + '" alt="">' : '<i>⏳</i>') + '<span class="rr-b">⏳ ' + (r.retry ? (EN ? 'Reading again…' : '한 번 더 읽는 중…') : (EN ? 'Reading…' : '읽는 중…')) + '</span></li>';
    return '<li class="rr' + (f ? ' flag' : '') + '">' + (PH[k] ? '<img src="' + esc(PH[k]) + '" alt="" data-rcv="' + k + '">' : '<i>' + (r.noRc ? '✍️' : '🧾') + '</i>') +
      '<div class="rr-b"><div class="rr-1"><input type="text" placeholder="' + (EN ? 'Shop' : '가게') + '" value="' + esc(r.shop || r.sum || '') + '" data-rcf="shop" data-id="' + k + '"><input type="number" inputmode="numeric" class="rr-a" placeholder="' + (EN ? 'Amount' : '금액') + '" value="' + esc(r.amt || '') + '" data-rcf="amt" data-id="' + k + '"></div>' +
      '<div class="rr-2"><span>' + rcWhen(r) + '</span><select data-rcf="pay" data-id="' + k + '"><option value="">' + (EN ? 'Paid by?' : '결제 방법') + '</option>' + PAYS.map(function (p) { return '<option value="' + p[0] + '"' + (r.pay === p[0] ? ' selected' : '') + '>' + (EN ? p[2] : ({ cash: '현금·영수증 없음' })[p[0]] || p[1]) + '</option>'; }).join('') + '</select><select data-rcf="pu" data-id="' + k + '"><option value="">' + (EN ? 'Category' : '항목') + '</option>' + PURP.map(function (P) { return '<option value="' + P[0] + '"' + (puOf(r) === P[0] ? ' selected' : '') + '>' + P[3] + ' ' + (EN ? P[2] : P[1]) + '</option>'; }).join('') + '</select><button type="button" class="rr-x" data-rcdel="' + k + '" aria-label="' + (EN ? 'Delete' : '삭제') + '">🗑</button></div>' + c4Box(r, k) +
      ((r.noRc || r.pay === 'cash') ? '<input type="text" class="rr-n" placeholder="' + (EN ? 'Why no receipt? (e.g. EV bus, transit card)' : '영수증이 없는 이유 (예: 남산 EV버스 교통카드)') + '" value="' + esc(r.note || '') + '" data-rcf="note" data-id="' + k + '">' : '') +
      rcPayBits(r) +
      (r.mark === 'corp' && r.pay && r.pay !== 'card' ? '<input type="text" class="rr-n" placeholder="' + (EN ? 'Why not the corp. card?' : '법인카드가 아닌 이유') + '" value="' + esc(r.ovwhy || '') + '" data-rcf="ovwhy" data-id="' + k + '">' : '') +
      (f ? '<div class="rr-f">⚠️ ' + esc(f) + (/금액을|Amount|결제 방법|paid|이유|Why|항목을|category|골라주세요|Pick/.test(f) ? '' : ' <button type="button" class="lnk" data-okflag="' + k + '">' + (EN ? 'It is fine' : '괜찮아요') + '</button>') + '</div>' : '') + '</div></li>'; }
  function settleFull(D) {
    var E = D.expect || []; if (!E.length) return ''; rcLoad(); phLoad();
    var ids = Object.keys(RC), has = function (i) { return ids.filter(function (k) { return RC[k].exp === i && cnt(RC[k]); }); }, need = E.filter(inLine).length, done = E.filter(function (e, i) { return inLine(e) && has(i).length; }).length;
    var sent = null; try { sent = JSON.parse(LS('atk:rcsent:' + SLUG) || 'null'); } catch (e) { }
    var reading = ids.filter(function (k) { return RC[k].st === 'read'; }), nopu = ids.filter(function (k) { return cnt(RC[k]) && !puOf(RC[k]); });
    var gf = E.filter(function (e) { return e.auto; }), gt = gf.reduce(function (a, e) { return a + (+e.amt || 0); }, 0), tot = gt;
    var FL = ids.filter(function (k) { return cnt(RC[k]) && flagOf(k); }), dateF = ids.filter(function (k) { return cnt(RC[k]) && flagsOf(k).some(function (f) { return /투어 기간 밖|outside this tour/.test(f); }); });
    var cats = PURP.map(function (P) { var ks = puKeys(P[0]), t = ks.reduce(function (a, k) { return a + (+RC[k].amt || 0); }, 0), nf = ks.filter(function (k) { return flagOf(k); }).length, clean = ks.filter(function (k) { return !flagOf(k); }), dn = puDone(P[0]), c = cfLoad(), was = !!c[P[0]] && !dn; tot += t;
      var btn = dn ? '<button type="button" class="pu-b ok" data-cfx="' + P[0] + '" aria-label="' + (EN ? 'Undo check' : '확인 취소') + '">✅</button>' : nf ? '<span class="pu-b wait">⚠️ ' + nf + '</span>' : '<button type="button" class="pu-b" data-cf="' + P[0] + '">' + (ks.length ? (EN ? 'Right' : '맞아요') : (EN ? 'None' : '없어요')) + '</button>';
      return '<details class="pu' + (ks.length ? ' has' : '') + (dn ? ' done' : '') + (nf ? ' warn' : '') + '"><summary><span class="pu-i">' + P[3] + '</span><span class="pu-n"><b>' + (EN ? P[2] : P[1]) + '</b><small>' + (ks.length ? ks.length + (EN ? ' receipts' : '장') : (EN ? 'none yet' : '없음')) + (was ? (EN ? ' · changed, check again' : ' · 바뀌어서 다시 확인') : '') + '</small></span><span class="pu-t">' + t.toLocaleString() + (EN ? '' : '원') + '</span>' + btn + '</summary>' +
        (clean.length ? '<ul class="rrl">' + clean.map(rcRow).join('') + '</ul>' : '') + (nf ? '<p class="hint pu-h">' + (EN ? nf + ' receipt(s) in this category need a look — see the yellow box at the top.' : '이 항목의 노란 영수증 ' + nf + '장은 맨 위 「확인이 필요한 영수증」에 있어요.') + '</p>' : !ks.length ? '<p class="hint pu-h">' + (EN ? 'No receipts in this category.' : '이 항목 영수증이 없어요.') + '</p>' : '') + '</details>'; }).join('');
    var gdn = puDone('Tour Guide');
    var guide = gf.length ? '<div class="pu auto' + (gdn ? ' done' : '') + '"><div class="pu-s"><span class="pu-i">🧑‍🏫</span><span class="pu-n"><b>' + (EN ? 'Tour guide' : '가이드 일비') + '</b><small>Tour Guide · ' + esc(gf.map(function (e) { return e.t; }).join(', ')) + '</small></span><span class="pu-t">' + gt.toLocaleString() + (EN ? '' : '원') + '</span>' + (gdn ? '<button type="button" class="pu-b ok" data-cfx="Tour Guide">✅</button>' : '<button type="button" class="pu-b" data-cf="Tour Guide">' + (EN ? 'Right' : '맞아요') + '</button>') + '</div></div>' : '';
    var nCf = PURP.filter(function (P) { return puDone(P[0]); }).length + (gf.length && gdn ? 1 : 0), nAll = PURP.length + (gf.length ? 1 : 0), ready = nCf === nAll && !reading.length && !nopu.length && !FL.length;
    var up = LASTUP && Date.now() - LASTUP.at < 10 * 60e3 ? '<div class="upst"><span class="upth">' + LASTUP.ids.map(function (k) { return PH[k] ? '<img src="' + esc(PH[k]) + '" alt="">' : '<i>🧾</i>'; }).join('') + '</span><div><b>✅ ' + (EN ? LASTUP.n + ' photo(s) received' : '사진 ' + LASTUP.n + '장 받았어요') + '</b><span>' + (reading.length ? (EN ? 'Reading — amounts go into the totals below' : '자동으로 읽는 중 — 읽은 금액은 아래 항목 합계에 바로 들어가요') : (EN ? 'Added to the totals below' : '아래 항목 합계에 들어갔어요')) + '</span></div></div>' : '';
    return '<div class="card stl">' +
      '<div class="upr">' + upBtns('all') + '</div><p class="uptip">📸 ' + (EN ? 'Several receipts in one photo are fine. Use the camera, not a screenshot.' : '여러 장을 한 번에 찍어도 돼요. 스크린샷 말고 카메라로 찍어주세요.') + '</p><p class="uptip">🗑 ' + (EN ? 'When the amount is right and “☁️ saved to the company” shows below, you can throw the paper receipt away. Keep the yellow or unsaved ones.' : '금액이 맞고 아래에 「☁️ 회사에 저장됨」이 보이면 종이 영수증은 버려도 돼요. 노란색이거나 저장 안 된 영수증은 갖고 있어주세요.') + '</p>' +
      '<button type="button" class="btn wide norc" data-norc="1">✍️ ' + (EN ? 'Add without a receipt (transit card, cash, etc.)' : '영수증 없이 추가 (교통카드·현금 등)') + '</button>' + up + picBar() +
      (reading.length ? '<ul class="rrl reading">' + reading.map(rcRow).join('') + '</ul>' : '') +
      (FL.length ? '<div class="nopu" id="needfix"><b>⚠️ ' + (EN ? 'Receipts to look at: ' + FL.length : '확인이 필요한 영수증 ' + FL.length + '장') + '</b><p class="hint">' + (EN ? 'Fix it here, or tap “It is fine”. Once fixed it moves into its category below.' : '여기서 고치거나 「괜찮아요」를 누르면 아래 항목으로 들어가요.') + '</p>' + (dateF.length > 1 ? '<button type="button" class="btn okdates" data-okdates="1">✓ ' + (EN ? 'These ' + dateF.length + ' dates are all fine' : '날짜 경고 ' + dateF.length + '장 모두 괜찮아요') + '</button>' : '') + '<ul class="rrl">' + FL.map(rcRow).join('') + '</ul></div>' : '') +
      '<div class="sumbox"><div class="sb-h">' + (EN ? 'Check each category once (' + nCf + '/' + nAll + ')' : '항목마다 한 번씩 확인해주세요 (' + nCf + '/' + nAll + ')') + '</div>' + cats + guide +
      '<div class="sb-t"><span>' + (EN ? 'Total (incl. guide fee)' : '총합계 (일비 포함)') + '</span><b>' + tot.toLocaleString() + (EN ? ' KRW' : '원') + '</b></div></div>' +
      '<button type="button" class="btn red wide sendst"' + (ready ? '' : ' disabled') + ' data-rcsend="1">📨 ' + (EN ? 'Submit settlement' : '정산 제출') + (ready ? '' : ' (' + (EN ? 'checked ' : '확인 ') + nCf + '/' + nAll + ')') + '</button>' +
      (ready ? '' : '<p class="hint" style="text-align:center">' + (reading.length ? (EN ? 'Wait until reading finishes.' : '다 읽을 때까지 기다려주세요.') : nopu.length ? (EN ? 'Pick a category for every receipt.' : '항목 없는 영수증에 항목을 골라주세요.') : (EN ? 'The button turns on when every category is checked.' : '모든 항목을 확인하면 버튼이 켜져요.')) + '</p>') +
      '<div id="rcsendst" class="sendmsg' + (sent ? ' ok' : '') + '">' + (sent ? '✅ ' + esc(sent.t) : '') + '</div>' + atFormBox() +
      (need ? '<details class="excheck"><summary>📋 ' + (EN ? 'Missing receipts check (' + done + ' of ' + need + ' expected)' : '빠진 영수증 확인 (예상 지출 ' + need + '개 중 ' + done + '개)') + '</summary><p class="hint">' + (EN ? 'Nothing to do here. Lines without ✓ may still need a receipt.' : '따로 할 일은 없어요. ✓ 없는 줄은 영수증이 빠졌을 수 있어요.') + '</p>' +
      '<ul class="exl">' + E.map(function (e, i) { return i; }).filter(function (i) { return E[i].into == null && !E[i].auto; }).sort(function (a2, b2) { return String(E[a2].d || '9').localeCompare(String(E[b2].d || '9')) || a2 - b2; }).map(function (i) { var e = E[i], h = has(i), amt = h.reduce(function (a, k) { return a + (+RC[k].amt || 0); }, 0); return '<li data-ex="' + i + '" class="' + (h.length ? 'ok' : '') + '"><div class="ex-m"><span class="ex-d">' + (e.d ? md(e.d) : '') + '</span><b>' + esc(e.t) + '</b><span class="ex-s">' + (h.length && amt ? (h.length > 1 ? (EN ? h.length + ' payments, total ' : '결제 ' + h.length + '건 · 합계 ') : '') + amt.toLocaleString() + (EN ? ' KRW' : '원') : esc(e.how || '')) + '</span></div><button type="button" class="ex-add" data-rowup="' + i + '" aria-label="' + (EN ? 'Attach receipt' : '영수증 붙이기') + '">' + (h.length ? '✓' + (h.length > 1 ? ' ' + h.length : '') : '📷') + '</button></li>'; }).join('') + '</ul></details>' : '') +
      '<details class="sthelp"><summary>❓ ' + (EN ? 'How settlement works' : '정산하는 법') + '</summary><ol>' + (EN ? '<li>Snap receipts whenever you pay — several at once is fine. They are read automatically and added to Hotel, Transportation, Meal and Entrance fee.</li><li>Only yellow ones need a look (blurry amount, duplicate, another date).</li><li>At the end, check each category once and tap <b>Submit settlement</b>. The guide fee is filled in.</li>' : '<li>결제할 때마다 영수증을 찍어요. 여러 장 한 번에 찍어도 돼요. 자동으로 읽어서 호텔·교통·식사·입장료 합계에 바로 넣어요.</li><li>노란색(금액이 흐림·중복·다른 날짜)만 봐주시면 돼요.</li><li>마지막에 항목마다 한 번씩 「맞아요」를 누르고 <b>정산 제출</b>. 일비는 자동으로 들어가요.</li>') + '</ol>' + (window.ATK_PREVIEW ? '<p class="imp">' + (EN ? 'Test: saved only in this test page, not in Airtable.' : '테스트: 이 테스트 페이지에만 저장되고, 실제 에어테이블에는 들어가지 않아요.') + '</p>' : '') + '</details>' +
      (D.links && D.links.settle && !window.ATK_PREVIEW && NOAI() && LIVEOFF ? '<a class="lnk" target="_blank" rel="noopener" href="' + esc(D.links.settle) + '">' + (EN ? 'Old way: Airtable form' : '예전 방식: 에어테이블 양식으로 직접') + '</a>' : '') + '</div>';
  }
  function rcCard(k, E) { var r = RC[k], busy = r.st === 'read';
    return '<div class="rcc' + (busy ? ' busy' : '') + '">' + (PH[k] ? '<img src="' + esc(PH[k]) + '" alt="" data-rcv="' + k + '">' : '<span class="rcn">🧾</span>') + '<div>' +
      (busy ? '<span class="rcb">⏳ ' + (r.retry ? (EN ? 'Reading again…' : '한 번 더 읽는 중…') : (EN ? 'Reading this receipt…' : '영수증을 읽는 중…')) + '</span>' :
      (r.noRc ? '<span class="rcai">✍️ ' + (EN ? 'No receipt — enter the amount and reason' : '영수증 없음 — 금액과 이유를 적어주세요') + '</span>' : r.st === 'err' ? '<span class="rcw">' + (EN ? 'Hard to read — please check or retake' : '잘 안 보여요 — 확인하거나 다시 찍어주세요') + '</span>' : r.why ? '<span class="rcw">' + esc(r.why) + '</span>' : r.ai ? '<span class="rcai">✓ ' + (EN ? 'Read automatically — check and confirm' : '자동으로 읽었어요 — 맞으면 확인') + (r.sum ? ' · ' + esc(r.sum) : '') + '</span>' : '') +
      (function () { var dp = dupOf(k), D2 = dp ? RC[dp] : null; return (r.multi > 1 ? '<span class="rcai">📑 ' + (EN ? 'One of ' + r.multi + ' receipts in this photo' : '이 사진 속 영수증 ' + r.multi + '장 중 하나') + '</span>' : '') + (function () { var ds = (CUR.days || []).map(function (x) { return x.d; }); return r.date && ds.length && (r.date < ds[0] || r.date > ds[ds.length - 1]) ? '<span class="rcerr">⚠️ ' + (EN ? 'Dated ' + md(r.date) + ', outside this tour (' + md(ds[0]) + '–' + md(ds[ds.length - 1]) + ') — another group\'s receipt?' : md(r.date) + ' 영수증이에요. 이 투어(' + md(ds[0]) + '~' + md(ds[ds.length - 1]) + ') 기간이 아니라서 다른 단체 영수증인지 확인해주세요') + '</span>' : ''; })() + (D2 ? '<span class="rcerr">⚠️ ' + (EN ? 'Looks like a duplicate: ' : '같은 영수증이 또 있어요: ') + esc((D2.date ? md(D2.date) + ' · ' : '') + (D2.shop || '') + ' · ' + (+D2.amt).toLocaleString()) + (EN ? ' KRW — delete one if it is the same' : '원 — 같은 거면 하나를 삭제해주세요') + '</span>' : ''); })() + '<div class="paylbl">' + (EN ? 'Category' : '항목') + '</div><div class="pays pus">' + PURP.map(function (P) { var on = puOf(r) === P[0]; return '<button type="button" class="pay' + (on ? ' on' : '') + '" data-pu="' + P[0] + '" data-id="' + k + '" aria-pressed="' + on + '">' + P[3] + ' ' + (EN ? P[2] : P[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="rc2"><input type="text" placeholder="' + (EN ? 'Shop' : '가게') + '" value="' + esc(r.shop || '') + '" data-rcf="shop" data-id="' + k + '"><input type="number" inputmode="numeric" placeholder="' + (EN ? 'Amount' : '금액') + '" value="' + esc(r.amt || '') + '" data-rcf="amt" data-id="' + k + '"></div>' +
      '<div class="rc2"><input type="date" value="' + esc(r.date || '') + '" data-rcf="date" data-id="' + k + '"></div>' +'<div class="paylbl">' + (EN ? 'How was it paid?' : '어떻게 냈나요?') + '</div><div class="pays">' + PAYS.map(function (p) { return '<button type="button" class="pay' + (r.pay === p[0] ? ' on' : '') + '" data-pay="' + p[0] + '" data-id="' + k + '" aria-pressed="' + (r.pay === p[0]) + '">' + (EN ? p[2] : ({ cash: '영수증 없음' })[p[0]] || p[1]) + '</button>'; }).join('') + '</div>' + c4Box(r, k) + (r.pay === 'own' ? '<span class="rcw">' + (EN ? 'Paid back in full' : '쓴 금액 그대로 돌려드려요') + '</span>' : '') +((r.noRc || r.pay === 'cash') ? '<input type="text" placeholder="' + (EN ? 'Why no receipt? (e.g. EV bus, transit card)' : '영수증이 없는 이유 (예: 남산 EV버스 교통카드)') + '" value="' + esc(r.note || '') + '" data-rcf="note" data-id="' + k + '">' + (PH[k] ? '' : '<label class="btn ex-shot">📱 ' + (EN ? 'Attach a screenshot (optional)' : '충전·이용 내역 화면 붙이기 (선택)') + '<input type="file" accept="image/*" data-shot="' + k + '" hidden></label>') : '') +
      (r.err ? '<span class="rcerr">⚠️ ' + esc(r.err) + '</span>' : '') + '<div class="rc2"><button type="button" class="btn" data-rcdel="' + k + '">' + (EN ? 'Delete' : '삭제') + '</button><button type="button" class="btn red" data-rcok="' + k + '">' + (EN ? 'Confirm' : '확인') + '</button></div>') + '</div></div>'; }
  function rcRefresh() { var b = document.getElementById('stlbtn'); if (b && CUR.expect) b.innerHTML = stlLabel(CUR); stlFill(); }
  document.addEventListener('change', function (ev) {
    var f = ev.target.closest('input[data-rc]'); if (f) { var tgt = f.dataset.rc === 'all' ? -1 : +f.dataset.rc, n = (f.files || []).length; if (!n) return; if (f.dataset.thenopen) openSettle(); addFiles(f.files, tgt); try { f.value = ''; } catch (e) { } toast(tgt === -1 ? (EN ? n + ' photo(s) received ✓' : '사진 ' + n + '장 받았어요 ✓') : (EN ? 'Receipt attached ✓' : '영수증을 붙였어요 ✓')); return; }
    var sh = ev.target.closest('input[data-shot]'); if (sh) { if (sh.files && sh.files[0]) addPhoto(sh.dataset.shot, sh.files[0]); return; }
    var x = ev.target.closest('[data-rcx]'); if (x) { RC[x.dataset.rcx].exp = +x.value; var E2 = CUR.expect || []; if (E2[+x.value] && !RC[x.dataset.rcx].cat) RC[x.dataset.rcx].cat = E2[+x.value].cat || ''; LS('atk:rc:' + SLUG, JSON.stringify(RC)); return; }
    var a = ev.target.closest('[data-rcf]'); if (a) { var r = RC[a.dataset.id]; if (r) { var fk = a.dataset.rcf; r[fk] = fk === 'amt' ? (+a.value || '') : fk === 'c4' ? a.value.replace(/\D/g, '').slice(0, 4) : a.value; if (fk === 'pay') { r.paysrc = 'man'; delete r.payAmb; delete r.payWhy; c4Pick(r); if (r.mark === 'corp' && r.pay && r.pay !== 'card') r.ov = 1; else { delete r.ov; delete r.ovwhy; } } if (fk === 'ovwhy') r.ov = 1; if (fk === 'amt') { delete r.why; if (r.st === 'err') r.st = 'check'; } rcSave(a.dataset.id); if (fk !== 'shop' && fk !== 'note' && fk !== 'ovwhy') rcRefresh(); else if (fk === 'note' || fk === 'ovwhy') rcRefresh(); } }
  });
  document.addEventListener('click', function (ev) {
    var ru = ev.target.closest('[data-rowup]'); if (ru) { upSheet(+ru.dataset.rowup); return; }
    var mm = ev.target.closest('[data-minmore]'); if (mm) { var mc2 = mm.closest('.card'); if (mc2) mm.setAttribute('aria-expanded', mc2.classList.toggle('min') ? 'false' : 'true'); return; } // 자세히 ↔ 접기 (같은 자리)
    var gs = ev.target.closest('[data-gosettle],[data-stlopen],a[href="#s-settle"]'); if (gs && CUR.expect && CUR.expect.length) { ev.preventDefault(); openSettle(); return; }
    var sx = ev.target.closest('[data-stlx]'); if (sx) { var ovx = sx.closest('.stlov'); if (ovx) backOv(ovx); return; }
    var pu = ev.target.closest('[data-pu]'); if (pu) { var rp = RC[pu.dataset.id]; rp.pu = pu.dataset.pu; delete rp.err; rcSave(pu.dataset.id); rcRefresh(); return; }
    if (ev.target.closest('[data-okdates]')) { Object.keys(RC).forEach(function (k) { flagsOf(k).forEach(function (f) { if (/투어 기간 밖|outside this tour/.test(f)) okFlag(k, f); }); }); rcRefresh(); toast(EN ? 'Dates accepted' : '날짜 경고를 넘겼어요'); return; }
    var cf = ev.target.closest('[data-cf]'); if (cf) { ev.preventDefault(); var c0 = cfLoad(); c0[cf.dataset.cf] = puSig(cf.dataset.cf); LS('atk:pucf:' + SLUG, JSON.stringify(c0)); rcRefresh(); toast(EN ? 'Checked ✓' : '확인했어요 ✓'); return; }
    var cfx = ev.target.closest('[data-cfx]'); if (cfx) { ev.preventDefault(); var c1 = cfLoad(); delete c1[cfx.dataset.cfx]; LS('atk:pucf:' + SLUG, JSON.stringify(c1)); rcRefresh(); return; }
    var okf = ev.target.closest('[data-okflag]'); if (okf) { okFlag(okf.dataset.okflag, flagOf(okf.dataset.okflag)); rcRefresh(); return; }
    if (ev.target.closest('[data-okall]')) { var nOk = 0, nBad = 0; Object.keys(RC).forEach(function (k) { var r = RC[k]; if (r.st === 'ok' || r.st === 'read') return; var bad = !puOf(r) || !(+r.amt > 0) || !r.pay || ((r.noRc || r.pay === 'cash') && !String(r.note || '').trim()); if (bad) { nBad++; r.err = !puOf(r) ? (EN ? 'Pick the category' : '항목을 골라주세요') : !(+r.amt > 0) ? (EN ? 'Enter the amount' : '금액을 넣어주세요') : !r.pay ? (EN ? 'Pick how it was paid' : '결제 방법을 골라주세요') : (EN ? 'Write why there is no receipt' : '영수증이 없는 이유를 적어주세요'); return; } delete r.err; r.pu = puOf(r); r.st = 'ok'; nOk++; rcSave(k); }); LASTUP = null; rcRefresh(); toast((EN ? nOk + ' confirmed' : nOk + '장 확인했어요') + (nBad ? (EN ? ' · ' + nBad + ' need a fix' : ' · ' + nBad + '장은 고칠 게 있어요') : '')); return; }
    var ed = ev.target.closest('[data-rcedit]'); if (ed) { var re = RC[ed.dataset.rcedit]; if (re) { re.st = 'check'; rcSave(ed.dataset.rcedit); rcRefresh(); setTimeout(function () { var c = document.querySelector('[data-rcok="' + ed.dataset.rcedit + '"]'); if (c) c.closest('.rcc').scrollIntoView({ block: 'center' }); }, 50); } return; }
    var py = ev.target.closest('[data-pay]'); if (py) { var rr = RC[py.dataset.id]; rr.pay = py.dataset.pay; c4Pick(rr); rcSave(py.dataset.id); rcRefresh(); return; }
    if (ev.target.closest('[data-norc]')) { var nid = 'n' + Date.now().toString(36); var dsN = (CUR.days || []).map(function (x) { return x.d; }), dN = TODAY(); if (dsN.length) { if (dN > dsN[dsN.length - 1]) dN = dsN[dsN.length - 1]; if (dN < dsN[0]) dN = dsN[0]; } // 12/20 점검: 투어 끝난 뒤 추가하면 오늘 날짜라 「투어 기간 밖」 경고가 뜨던 것 → 투어 기간 안으로
      RC[nid] = { exp: -1, st: 'check', noRc: true, pay: 'cash', pu: 'Transportation', date: dN, at: new Date().toISOString() }; rcSave(nid); rcRefresh(); setTimeout(function () { var c = document.querySelector('[data-rcf="amt"][data-id="' + nid + '"]'); if (c) { var dt = c.closest('details'); if (dt) dt.open = true; c.scrollIntoView({ block: 'center' }); try { c.focus(); } catch (e) { } } }, 50); return; }
    var ok = ev.target.closest('[data-rcok]'); if (ok) { var r = RC[ok.dataset.rcok], er = !puOf(r) ? (EN ? 'Pick the category' : '항목(호텔·교통·식사·입장료)을 골라주세요') : !(+r.amt > 0) ? (EN ? 'Enter the amount' : '금액을 넣어주세요') : !r.pay ? (EN ? 'Pick how it was paid' : '결제 방법을 골라주세요') : ((r.noRc || r.pay === 'cash') && !String(r.note || '').trim()) ? (EN ? 'Write why there is no receipt' : '영수증이 없는 이유를 적어주세요') : ''; if (er) { r.err = er; rcRefresh(); toast(er); var cc = document.querySelector('[data-rcok="' + ok.dataset.rcok + '"]'); if (cc) cc.closest('.rcc').scrollIntoView({ block: 'center' }); return; } delete r.err; r.pu = puOf(r); r.st = 'ok'; LASTUP = null; rcSave(ok.dataset.rcok); rcRefresh(); toast(EN ? 'Confirmed — added to ' + puL(r.pu) : puL(r.pu) + '에 넣었어요 ✓'); var row = document.querySelector('.pu.has'); if (row) { row.classList.add('flash'); setTimeout(function () { row.classList.remove('flash'); }, 2200); } return; }
    var dl = ev.target.closest('[data-rcdel]'); if (dl) { var k = dl.dataset.rcdel; sheet({ title: EN ? 'Delete this receipt?' : '이 영수증을 지울까요?', ok: EN ? 'Delete' : '지우기' }, function (v) { if (!v) return; var as = RC[k] && RC[k].asset; delete RC[k]; delete PH[k]; phSave(); LS('atk:rc:' + SLUG, JSON.stringify(RC)); if (CAP && CAP.db) CAP.db.doc('rcpt/' + k).delete().catch(function () { }); if (as && CAP && CAP.assets) CAP.assets.delete(as).catch(function () { }); rcRefresh(); }); return; }
    var im = ev.target.closest('[data-rcv]'); if (im) { var s = document.createElement('div'); s.className = 'nlov'; s.innerHTML = '<div class="nlbar"><b>' + (EN ? 'Receipt' : '영수증') + '</b><button type="button" class="nlx inx">✕</button></div><img class="rcbig" src="' + esc(im.getAttribute('src')) + '" alt="">'; document.body.appendChild(s); s.querySelector('.inx').addEventListener('click', function () { s.remove(); }); return; }
    if (ev.target.closest('[data-rcsend]')) { if (ev.target.closest('[data-rcsend]').disabled) return; var stEl = document.getElementById('rcsendst'); function say(m, cls) { var e2 = document.getElementById('rcsendst'); if (e2) { e2.className = 'sendmsg ' + (cls || ''); e2.textContent = m; } }
      try { var E = CUR.expect || [], ids = Object.keys(RC), okIds = ids.filter(function (k) { return cnt(RC[k]); }), miss = E.filter(function (e, i) { return inLine(e) && !okIds.some(function (k) { return RC[k].exp === i; }); }), pend = ids.length - okIds.length;
      var ATR = atRecords(okIds), rows = ATR.map(atLine), gfee = [];
      say(EN ? 'Check the lines in the box that opened ↑' : '열린 창에서 보낼 내용을 확인해주세요', 'wait');
      sheet({ title: EN ? 'Send settlement?' : '정산을 보낼까요?', body: (okIds.length ? '' : (EN ? 'No receipt confirmed yet.\n' : '아직 확인한 영수증이 없어요.\n')) + (EN ? 'Airtable (TG Expenses Form) — ' + ATR.length + ' record(s), one per category · payment:\n' : '에어테이블(TG Expanses Form)에 기록 ' + ATR.length + '건 — 항목·결제 방법별로 한 건씩:\n') + rows.concat(gfee).join('\n') + (pend ? (EN ? '\n\n' + pend + ' receipt(s) still to check.' : '\n\n아직 확인 안 한 영수증 ' + pend + '장') : '') + (miss.length ? (EN ? '\nMaybe missing: ' : '\n영수증이 빠졌을 수 있는 곳: ') + miss.map(function (e) { return e.t; }).join(', ') : ''), ok: EN ? 'Send' : '보내기' }, function (v) {
        if (!v) { say(EN ? 'Not sent.' : '보내지 않았어요.', ''); return; }
        var t = new Date(), hm = String(t.getMonth() + 1) + '/' + t.getDate() + ' ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
        if (window.ATK_PREVIEW) { say(EN ? '⏳ Saving…' : '⏳ 저장하는 중…', 'wait');
          var rec = { t: (EN ? 'Test saved ' + hm + ' — ' + (rows.length + gfee.length) + ' lines. Not sent to Airtable.' : hm + ' 테스트로 저장했어요 — ' + (rows.length + gfee.length) + '줄. 에어테이블에는 안 보냈어요.') };
          var fin = function () { LS('atk:rcsent:' + SLUG, JSON.stringify(rec)); say('✅ ' + rec.t, 'ok'); toast(EN ? 'Saved (test)' : '저장했어요 (테스트)'); };
          caps().then(function (c) { if (c && c.db) return tmo(c.db.doc('settle/' + SLUG).set({ at: t.toISOString(), lines: rows, airtable: { base: AT.base, table: AT.table, records: ATR.map(function (x) { return { fields: x.fields }; }) }, pending: pend }).then(function () { return 1; }).catch(function () { return 0; }), 8000); return 0; }).then(fin, fin);
        } else { var L2 = ATR.map(function (x) { var f = x.fields[AT.f.upCard] || x.fields[AT.f.upCash] || []; var fd = [], fn = [], need = false; (x.fids || []).forEach(function (k, i) { if (bkCov(RC[picId(k)] || RC[k])) need = true; else { fd.push(k); fn.push(String((f[i] || {}).filename || '').replace(/\.jpg$/, '')); } }); if (need) bkLoad().ids.forEach(function (b, i) { fd.push(b); fn.push((EN ? 'original_' : '원본사진_') + (i + 1)); }); return { line: atLine(x), url: atFormUrl(x), files: fn, fids: fd, rc: (x.keys || []).map(rcBrief), done: false }; }); if (picOn()) { var nm = {}; Object.keys(RC).forEach(function (k) { var r = RC[k]; if (!r.noRc && !r.dsrc) nm[k] = [r.date || '', puOf(r) || '', r.shop || '', r.amt || ''].join('_'); }); picPost({ op: 'names', m: nm }).catch(function () { }); } var QOK = picOn() && L2.every(function (x) { return (x.fids || []).every(picOk); }); if (QOK) { LS('atk:atq:' + SLUG, JSON.stringify({ st: 'wait' })); picPost({ op: 'submit', trip: CUR.tripId || '', guide: (CUR.guide && CUR.guide.name) || '', items: L2.map(function (x) { return { line: x.line, url: x.url, files: x.files, fids: (x.fids || []).map(picId).filter(function (k, n, a) { return a.indexOf(k) === n; }), rc: x.rc || [] }; }) }).then(function (v) { LS('atk:atq:' + SLUG, JSON.stringify(v && v.ok ? { st: 'ok', t: hm, n: L2.length } : { st: 'fail' })); rcRefresh(); }, function () { LS('atk:atq:' + SLUG, JSON.stringify({ st: 'fail' })); rcRefresh(); }); } else { try { localStorage.removeItem('atk:atq:' + SLUG); } catch (e) { } } LS('atk:atf:' + SLUG, JSON.stringify(L2)); LS('atk:rcsent:' + SLUG, JSON.stringify({ t: QOK ? (EN ? 'Submitted ' + hm : hm + ' 제출했어요') : (EN ? 'Ready ' + hm + ' — upload the ' + L2.length + ' forms below' : hm + ' 준비 완료 — 아래 ' + L2.length + '건을 에어테이블에 올려 주세요') })); rcRefresh(); toast(QOK ? (EN ? 'Submitted' : '제출했어요') : (EN ? 'Now upload each form below' : '아래 양식을 하나씩 올려 주세요')); } });
      } catch (err) { say((EN ? '❌ Something went wrong — tap again or tell the office. ' : '❌ 문제가 생겼어요 — 다시 누르거나 회사에 알려주세요. ') + String(err && err.message || err).slice(0, 80), 'bad'); }
      return; }
  });
  // 5) 지침서 안에서 열기 — 피켓은 화면에서 바로, 할랄·시즌은 위에 덮어서
  // 피켓 이름 — tools/guest_title.py 의 sign_name 과 같은 규칙 (칭호는 앞에 그대로 · Bin/Binti 뒤 생략 · 대문자). 한쪽을 고치면 다른 쪽도 같이 고칠 것
  var SG_T = [["dato'?\\s*seri", "Dato' Seri"], ["datuk\\s*seri", "Datuk Seri"], ["datin\\s*seri", "Datin Seri"], ["datin\\s*paduka", "Datin Paduka"], ["tan\\s*sri", "Tan Sri"], ["puan\\s*sri", "Puan Sri"], ["toh\\s*puan", "Toh Puan"], ["tun", "Tun"], ["datuk", "Datuk"], ["dato'?", "Dato'"], ["datin", "Datin"], ["prof(?:essor)?\\.?", "Prof."], ["dr\\.?", "Dr."], ["haji", "Haji"], ["hajah", "Hajah"], ["puan|pn\\.?", "Puan"], ["encik|en\\.?", "Encik"], ["cik", "Cik"], ["mrs\\.?", "Mrs."], ["mr\\.?", "Mr."], ["ms\\.?|miss", "Ms."]];
  function signName(raw) {
    var s = String(raw || '').trim().replace(/^\s*(?:PT\s*)?\d+[_\s]*/, '').split(' · ')[0].replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim(), t = [], hit = true;
    while (hit) { hit = false; for (var i = 0; i < SG_T.length; i++) { var m = s.match(new RegExp('^(?:' + SG_T[i][0] + ')(?=\\s|$)\\s*', 'i')); if (m && s.slice(m[0].length).trim()) { t.push(SG_T[i][1]); s = s.slice(m[0].length).trim(); hit = true; break; } } }
    return t.concat([s.split(/\s+(?:bin|binti|bte|bt|b\.|bt\.)\s+/i)[0].trim()]).join(' ').toUpperCase();
  }
  // 12/25 대표: 단체는 로고 + GUIDE 이름만 (상품명 STD·FXP·BSC 는 넣지 않음 — 인쇄용 피켓과 같게) · 프라이빗은 손님 이름 (인쇄용 피켓과 같게)
  function openSign() { var K = (CUR.links || {}), p = String(K.picket || ''), g = CUR.guide || {}, tid = String(CUR.tripId || ''), own = p && p.indexOf('JT|') !== 0 ? p : '';
    var pt = !/\/JT\//.test(tid) && (own || /^\s*(?:PT\s*)?\d{6,}[_\s]+\S/.test(tid)), who = pt ? signName(own || tid) : '';
    var s = document.createElement('div'); s.className = 'signov'; s.innerHTML = '<button type="button" class="btn sg-x">✕ ' + (EN ? 'Close' : '닫기') + '</button><div class="sg"><img class="sg-l" src="' + (window.ATK_LOGO || '/img/arba_logo.png') + '" alt="ARBA TRAVEL">' + '<div class="sg-g">' + esc(who || 'GUIDE ' + String(g.eng || g.name || '').toUpperCase()) + '</div></div><p class="sg-h">' + (EN ? 'Turn the phone sideways and raise the brightness.' : '휴대폰을 가로로 돌리고 화면 밝기를 올려주세요.') + (K.sign ? '<br><a class="sg-pr" target="_blank" rel="noopener" href="' + esc(K.sign) + '">🖨 ' + (EN ? 'Open the printable version' : '인쇄용 열기') + '</a>' : '') + '</p>';
    document.body.appendChild(s); document.body.style.overflow = 'hidden'; try { s.requestFullscreen && s.requestFullscreen().catch(function () { }); } catch (e) { }
    s.querySelector('.sg-x').addEventListener('click', function () { try { document.fullscreenElement && document.exitFullscreen(); } catch (e) { } s.remove(); document.body.style.overflow = ''; }); }
  function openIn(u, title) { var s = document.createElement('div'); s.className = 'nlov'; s.innerHTML = '<div class="nlbar"><b>' + esc(title) + '</b><button type="button" class="nlx inx">✕</button></div>' + (window.ATK_PREVIEW ? '<p class="inpv">' + (EN ? 'Preview cannot show other pages inside. On the real voucher this page opens right here.' : '미리보기에서는 다른 페이지를 안에 띄울 수 없어요. 실제 지침서에서는 이 자리에 바로 열려요.') + '</p>' : '<iframe class="nlf inf" src="' + esc(u) + '"></iframe>') + '<a class="nlo" target="_blank" rel="noopener" href="' + esc(u) + '">' + (EN ? 'Open in new tab' : '새 창으로 열기') + ' ↗</a>'; document.body.appendChild(s); document.body.style.overflow = 'hidden'; s.querySelector('.inx').addEventListener('click', function () { s.remove(); document.body.style.overflow = ''; }); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href]'); if (!a || ev.target.closest('.nlov,.signov,.sheet')) return; var h = a.getAttribute('href') || '';
    if (/\/sign\/?$/.test(h)) { ev.preventDefault(); openSign(); return; }
    if (/arbatravelkorea\.github\.io\/settle\//.test(h) && document.getElementById('s-settle') && !a.classList.contains('lnk')) { ev.preventDefault(); openSettle(); return; }
    if (/arbatravelkorea\.github\.io\/(halal|season)\//.test(h)) { ev.preventDefault(); openIn(h, a.textContent.trim()); }
  });
  // 6) 예약 안 된 곳 알림 (지침서 안 표시만)
  var NOWBK = {}; // 오늘 카드에 이미 나온 예약 (알림 상자에서 다시 보여주지 않음)
  function alertBar(D) { var today = TODAY(), late = bookings(D).filter(function (b) { return bkState(b, today) === 'late' && !NOWBK[b.r]; }); if (!late.length) return '';
    var over = late.filter(function (b) { return today > b.due; }).length;
    return '<div class="alertbar"><b>⚠️ ' + (over ? (EN ? 'Booking not recorded: ' : '예약 기록이 없는 곳 ') : (EN ? 'Book today: ' : '오늘까지 예약할 곳 ')) + late.length + (EN ? '' : '곳') + '</b>' + late.map(function (b) { return '<span class="ab-i">' + '<button type="button" data-go="' + esc(b.r) + '" data-gd="' + esc(b.d) + '">' + md(b.d) + ' ' + esc(b.name) + (b.callOnly ? (EN ? ' (call)' : ' (전화)') : '') + (today > b.due ? (EN ? ' · was due ' + md(b.due) : ' · ' + md(b.due) + '까지였어요') : '') + '</button>' + bkDoneBtn(b) + '</span>'; }).join('') + '</div>'; }
  // 1) 오늘 중심 — 투어 중엔 오늘 일정 카드를 맨 위로, 마지막 내용 저장(신호 약한 곳)
  function todayFirst() { var today = TODAY(), d = document.querySelector('.day[data-d="' + today + '"]'), now = document.querySelector('.now'); if (!d || !now) return; var h = document.createElement('h2'); h.className = 'todayh'; h.textContent = '📅 ' + (EN ? "Today's plan" : '오늘 일정'); now.after(h); h.after(d); d.open = true; }
  // 인사말 v3 테스트 (2026-12-19): 순서 = 만나는 곳 → 출발 전 준비 → 날씨·옷 → 식사·기도, 시즌·날씨·일정 따라 줄이 자동으로 붙음
  function greet3(D) {
    if (D.greeting || (D.greet || {}).handover) return greet(D);
    var g = D.guide || {}, name = g.eng || g.name || '', G = D.greet || {}, loc = D.loc || 'SEL';
    var ds = (D.days || []).map(function (d) { return d.d; }).filter(Boolean), d0 = ds[0] || '', d1 = ds[ds.length - 1] || d0;
    var m0 = +d0.slice(5, 7) || 11, m1 = +d1.slice(5, 7) || m0, y = d0.slice(0, 4);
    var per = m0 === m1 ? (+d0.slice(8)) + '–' + (+d1.slice(8)) + ' ' + MON[m0 - 1] + ' ' + y : (+d0.slice(8)) + ' ' + MON[m0 - 1] + '–' + (+d1.slice(8)) + ' ' + MON[m1 - 1] + ' ' + y;
    var lo = WXR ? WXR.lo : (WX_LO[loc] || WX_LO.SEL)[m0 - 1], hi = WXR ? WXR.hi : (WX_HI[loc] || WX_HI.SEL)[m0 - 1];
    var cold = lo <= 5, freeze = lo < 0, hot = hi >= 28, wet = m0 >= 7 && m0 <= 9;
    var wl = freeze ? 'very cold, below 0°C in the morning and at night. A thick winter coat, gloves, scarf and beanie are a must.' : cold ? 'cold in the morning and evening. A warm jacket and layers are recommended.' : hot ? 'hot and humid. Light clothes, a hat and sunscreen are recommended.' : lo >= 15 ? 'pleasant, a little cooler at night. A light jacket is enough.' : 'cool, especially in the morning and evening. A jacket and layers are recommended.';
    var ex = (GEXP && GEXP.exp) || G.exp || 'new', fwd = "I'm really looking forward to meeting you all and making this a comfortable, memorable trip.";
    var exp = ex === 'new' ? fwd : (ex === 'before' ? "I've guided Muslim groups with ARBA before, so you're in good hands. " : "I've guided many Muslim groups with ARBA, so you're in good hands. ") + fwd;
    var taxi = G.taxi != null ? G.taxi : /\/JT\//.test(D.tripId || ''), ap = loc === 'JJU' ? 'Jeju Airport' : loc === 'BUS' ? 'Gimhae Airport' : 'Incheon Airport';
    var fa = (D.flights || []).filter(function (f) { return f.dir === 'A'; })[0], early = fa && /^\d\d:\d\d$/.test(fa.time || '') && +fa.time.slice(0, 2) < 9;
    var ski = D.viv && Object.keys(D.viv).length, rain = WXR && WXR.rain;
    var L1 = ['Salam sejahtera & hi everyone! 😊', "I'm " + name + ', your tour guide in Korea for ' + per + '. Thank you for choosing ARBA Travel!', '', exp, '',
      '✈️ I\'ll meet you at the ' + ap + ' arrival exit with an ARBA Travel sign.'];
    if (early && cold) L1.push('Our flight lands early in the morning and it is ' + (freeze ? 'freezing' : 'cold') + ' outside — please keep your winter jacket in your hand-carry, not in the checked bag.');
    var B = ['', '📋 Before you fly', '• Please make sure your K-ETA is approved. With K-ETA you don\'t need to fill in the Arrival Card.', '• Korea uses 220V round two-pin plugs — please bring an adapter.', '• Download Naver Map (much more accurate than Google Maps in Korea)' + (taxi ? ' and Kakao T for taxis.' : '.')];
    var W = ['', '🧥 Weather: ' + lo + '°C to ' + hi + '°C — ' + wl];
    if (freeze) W.push('Thermal innerwear, warm socks and lip balm help a lot (the air is very dry). Hand warmers (hot packs) are sold at convenience stores.');
    if (wet || rain) W.push('Rain is likely — please bring a small umbrella.');
    if (ski) W.push('⛷️ For the ski / snow day: waterproof gloves and an extra pair of socks are useful.');
    W.push(FRUIT[m0 - 1].split(' ')[0] + ' Seasonal fruit now: ' + FRUIT[m0 - 1].split(' ').slice(1).join(' ') + " — I'll stop by a fruit shop if you're interested!");
    var M = ['', "🍽️ All meals are Halal. Please tell me in advance about any allergies or food you don't eat (for example beef or seafood).", "🕌 I'll arrange places and time for prayer every day.", '🛍️ Many Korean snacks contain pork or gelatine — feel free to ask me to check before you buy.',
      '', 'Please reply 👍 once you\'ve read this, and message me here anytime. See you soon in Korea! 🇰🇷', '— ' + name];
    return L1.concat(B, W, M).join('\n');
  }

  // 12/20 대표: English 버튼 = 인솔자가 볼 수 있게 화면 전체 영어 (일정·식당·장소·할 일까지). 지침서 데이터의 i18n {full, terms} 사전으로 화면 글자만 바꿈 — 예약 문자·지도 검색·주소 복사는 한글 그대로
  var WDEN = { 일: 'Sun', 월: 'Mon', 화: 'Tue', 수: 'Wed', 목: 'Thu', 금: 'Fri', 토: 'Sat' }, I18 = null, I18SRC = null;
  function i18n() { var src = CUR && CUR.i18n; if (!src) return null; if (I18SRC === src) return I18; I18SRC = src; var t = src.terms || {}; I18 = { full: src.full || {}, keys: Object.keys(t).filter(function (k) { return k && /[가-힣]/.test(k); }).sort(function (a, b) { return b.length - a.length; }), terms: t }; return I18; }
  function trEN(s) { if (!s || !/[가-힣]/.test(s)) return s; var M = i18n(), lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], t = s.trim(); if (!t) return s;
    if (M && M.full[t]) return lead + M.full[t] + trail;
    if (WDEN[t]) return lead + WDEN[t] + trail;
    if (M) M.keys.forEach(function (k) { if (t.indexOf(k) >= 0) t = t.split(k).join(M.terms[k]); });
    t = t.replace(/(\d{1,2}\/\d{1,2})\s*\(?([일월화수목금토])\)?(?![가-힣])/g, function (m, a, b) { return a + ' ' + WDEN[b]; }).replace(/\(([일월화수목금토])\)/g, function (m, b) { return '(' + WDEN[b] + ')'; })
      .replace(/(\d)\s*명/g, '$1 pax').replace(/(\d)\s*원/g, '$1 KRW').replace(/(\d)\s*줄/g, '$1 rolls').replace(/(\d)\s*박/g, '$1 nights').replace(/(\d)\s*실/g, '$1 rooms').replace(/(\d)\s*일(?![가-힣])/g, '$1 days').replace(/(\d)\s*장(?![가-힣])/g, '$1 pcs').replace(/[ \t]{2,}/g, ' ');
    return lead + t + trail; }
  function trTree(root) { if (!EN || !root) return; if (root.nodeType === 3) { var p = root.parentElement; if (p && !p.closest('textarea,script,style,.pv,[data-ko]')) { var v = trEN(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; } return; }
    if (root.nodeType !== 1 || root.closest('textarea,script,style,.pv,[data-ko]')) return;
    var w = document.createTreeWalker(root, 4), n, list = []; while ((n = w.nextNode())) list.push(n); list.forEach(trTree);
    [root].concat([].slice.call(root.querySelectorAll('[placeholder],[title],[aria-label]'))).forEach(function (e) { ['placeholder', 'title', 'aria-label'].forEach(function (a) { var v = e.getAttribute && e.getAttribute(a); if (v && /[가-힣]/.test(v)) e.setAttribute(a, trEN(v)); }); }); }
  // 실제 지침서: 공통 이름 사전(장소·식당 영어 이름, 개인정보 없음)은 /tv2/i18n.json. 데이터에 i18n이 있으면 그걸 씀
  var I18F = {};
  function i18nLoad(D) { if (D.i18n || window.ATK_PREVIEW || I18F[SLUG]) return; I18F[SLUG] = 1; try { fetch(window.ATK_I18N_URL || '/tv2/i18n.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (!j || CUR !== D) return; D.i18n = j; if (EN) trTree(document.getElementById('app')); var gb = document.querySelector('.btn.greet'); if (gb) gb.dataset.greet = trEN((D.greet || {}).handover ? greet(D) : greet3(D)); }).catch(function () { }); } catch (e) { } }
  // 12/20 대표(정산도 넣고 보내기): 실제 지침서 데이터엔 예상 지출 목록이 없음 → 에어테이블 정산 링크가 있으면 일비 한 줄만 만들어 새 정산 화면을 띄움 (일비는 메모의 「합계 N원」에서)
  // 12/20 대표(오늘 두 팀 바꿔): 아이러브신당동 매장 유선 → 회사 식당 연락처 표의 담당자 휴대폰(문자 예약). 이 두 지침서만.
  function ilsdFix(D) { if (['SEL-JT-FXP-181226-umnh25', 'SEL-JT-STD-191226-aqrywn'].indexOf(D.slug) < 0) return; (D.days || []).forEach(function (d) { (d.items || []).forEach(function (it) { if (/아이러브신당/.test(it.text || '') && it.phone === '02-2232-7872') { it.contact = '담당자'; it.phone = '010-2110-7872'; it.sms = true; it.note = '전화·문자 예약'; } }); }); }
  function synthExpect(D) { if ((D.expect && D.expect.length) || !/airtable\.com/.test(decodeURIComponent((D.links || {}).settle || ''))) return; var memo = [].concat(D.memo || []).join('\n'), m = memo.match(/일비[^\n]*?([\d,]{3,})\s*×\s*(\d+)\s*일\s*=\s*합계\s*([\d,]+)\s*원/), m2 = m ? null : memo.match(/일비[^\n]*?합계\s*([\d,]+)\s*원/), amt = m ? +m[3].replace(/,/g, '') : m2 ? +m2[1].replace(/,/g, '') : 0;
    D.expect = [{ t: m ? '가이드 일비 ' + m[1] + ' × ' + m[2] + '일' : m2 ? '가이드 일비 (메모의 날짜별 합계)' : '가이드 일비', how: '영수증 필요 없음', amt: amt, cat: '일비', auto: true, synth: true }]; }
  var TROBS = null;
  function trWatch() { if (!EN || TROBS || !window.MutationObserver) return; TROBS = new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, trTree); }); }); TROBS.observe(document.body, { childList: true, subtree: true }); }
  function render(slug) {
    SLUG = slug;
    var P = new URLSearchParams(location.search); EN = P.get('lang') === 'en'; L = EN ? L_EN : L_KO;
    document.documentElement.lang = EN ? 'en' : 'ko';
    trWatch();
    var app = document.getElementById('app'); app.innerHTML = '<p class="loading">' + (EN ? 'Loading…' : '지침서를 여는 중…') + '</p>';
    fetch(API + '?v=' + encodeURIComponent(slug) + '&c4=1' + (EN ? '&lang=en' : '')).then(function (r) { return r.json(); }).then(function (j) {
      if (j.error === 'expired') { app.innerHTML = '<p class="loading">🔒 ' + (EN ? 'This tour voucher is closed (7 days after the tour ended). Please contact ARBA Travel Korea if you need it.' : '이 투어지침서는 열람 기간이 끝났습니다 (투어 종료 7일 뒤).<br>필요하면 회사로 연락해주세요.') + '</p>'; return; }
      OWN = true; // 기기 등록·다른 기기 판별은 쓰지 않음 (11/9 대표 결정)
      if (!j.ok || !j.data) { app.innerHTML = '<p class="loading">' + (EN ? 'Voucher not found.' : '지침서를 찾을 수 없습니다. 회사로 연락해주세요.') + '</p>'; return; }
      LS('atk:cache:' + slug, JSON.stringify({ at: Date.now(), j: j })); OFF = 0; ORIG = JSON.parse(JSON.stringify(j.data)); CHG = j.chg || null; SRT = j.rt || {}; GEXP = j.gexp || null; if (CHG) applyChg(j.data, CHG); draw(j.data);
    }).catch(function () { var c = null; try { c = JSON.parse(LS('atk:cache:' + slug) || 'null'); } catch (e) { } if (c && c.j && c.j.data) { OFF = c.at; var j = c.j; ORIG = JSON.parse(JSON.stringify(j.data)); CHG = j.chg || null; SRT = j.rt || {}; GEXP = j.gexp || null; if (CHG) applyChg(j.data, CHG); draw(j.data); return; } app.innerHTML = '<p class="loading">' + (EN ? 'Could not load. Please try again.' : '불러오지 못했습니다. 다시 열어주세요.') + '</p>'; });
  }

  function paxGrid(px) { return '<div class="pax"><div><small>TL</small><b>' + (px.tl || 0) + '</b></div><div><small>Adult</small><b>' + (px.adult || 0) + '</b></div><div><small>Child<br>w bed</small><b>' + (px.cwb || 0) + '</b></div><div><small>Child<br>w/o bed</small><b>' + (px.cnb || 0) + '</b></div><div><small>Infant</small><b>' + (px.inf || 0) + '</b></div><div class="tot"><small>Total</small><b>' + (px.total || 0) + '</b></div></div>'; }
  // 식당 예약 인원 = 식사 포함 팀(합류 투어면 meals:true 팀)만
  function mealPx(D) { var t = (D.trips || []).filter(function (x) { return x.meals; })[0]; return (t && t.pax) || D.pax || {}; }
  function draw(D) {
    CUR = D; var h = ''; i18nLoad(D); synthExpect(D); ilsdFix(D);
    // 합류 투어(STD+BSC, 가이드 1명): D.trips = [{tripId,short,title,pax,tlName,wa,settle,meals}] — 2026-11-09 대표
    var TR = (D.trips && D.trips.length > 1) ? D.trips : null;
    var alt = EN ? '?lang=ko' : '?lang=en', EDIT = editOn(D);
    h += '<header>' + (D.draft ? '<span class="draft">' + L.draft + '</span>' : '') + '<a class="lang" href="' + alt + '">' + (EN ? '한국어' : 'English') + '</a><div class="t">ARBA TRAVEL KOREA · ' + L.voucher + '</div>' + (TR ? TR.map(function (t) { return '<h1>' + esc(t.tripId) + '</h1><div class="m">' + esc(t.title || '') + '</div>'; }).join('') : '<h1>' + esc(D.tripId) + '</h1><div class="m">' + esc(D.title) + '</div>') + '</header>';
    // 가이드 카드
    var g = D.guide || {}, px = D.pax || {};
    h += '<div class="card gd"><b class="gn">' + esc(g.name) + L.guide + (g.eng ? ' <span style="font-size:14px;color:var(--mut)">(' + esc(g.eng) + ')</span>' : '') + '</b>' +
      '<div class="kv2"><div><small>' + L.in + '</small>' + esc(D.arrival) + '</div><div><small>' + L.out + '</small>' + esc(D.departure) + '</div><div><small>' + L.city + '</small>' + esc(D.dest) + '</div><div><small>' + L.tl + '</small><b>' + (TR ? TR.map(function (t) { return esc((t.short || t.tripId) + ': ' + (t.tlName || L.none)); }).join('<br>') : esc(D.tlName || L.none)) + '</b></div></div>' +
      (TR ? TR.map(function (t) { return '<div class="paxl">' + esc(t.short || t.tripId) + (t.meals === false ? ' · ' + L.noMeals : t.meals ? ' · ' + L.meals : '') + '</div>' + paxGrid(t.pax || {}); }).join('') + '<div class="paxl">' + L.paxSum + '</div>' + paxGrid(px) : paxGrid(px)) +
      (D.chips && D.chips.length ? '<div style="margin-top:12px">' + D.chips.map(function (c) { return '<span class="hon' + (c.amber ? ' amber' : '') + '">' + esc(c.text || c) + '</span>'; }).join('') + '</div>' : '') + '</div>';
    h += navBar(D) + (OFF ? '<div class="offbar">📶 ' + (EN ? 'Weak signal — showing the copy saved at ' : '인터넷이 약해서 마지막으로 저장된 지침서를 보여드려요 · ') + new Date(OFF).toLocaleString(EN ? 'en-GB' : 'ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</div>' : '');
    var TOPNOW = (function () { var nc = nowCard(D); return alertBar(D) + nc; })(); // 12/25 대표: 링크·항공을 「예약 기록이 없는 곳」 바로 위에 → 알림·오늘 카드는 항공 칸 다음에 붙임
    // 링크: 왓츠앱(왼쪽 위) 할랄(오른쪽 위) 시즌(왼쪽 아래) 정산(오른쪽 아래)
    var K = D.links || {}; var HO = !!((D.greet || {}).handover);
    // 왓츠앱: 팀별 단톡방이 다르면 버튼 2개, 한 방에 다 모여 있으면(같은 주소·links.wa만) 1개
    var ENDED = TODAY() > (((D.days || []).slice(-1)[0] || {}).d || '9999'), STARTED = TODAY() > (((D.days || [])[0] || {}).d || '9999'); // STARTED = 2일차부터
    var WAS = []; if (TR) TR.forEach(function (t) { var u = t.wa || ''; if (u && !WAS.some(function (w) { return w.u === u; })) WAS.push({ u: u, n: t.short || t.tripId }); }); if (!WAS.length && K.wa) WAS.push({ u: K.wa, n: '' });
    var SET = TR ? TR.filter(function (t) { return t.settle; }).map(function (t) { return { u: t.settle, n: t.short || t.tripId }; }) : (K.settle ? [{ u: K.settle, n: '' }] : []);
    // 2026-11-06 대표: 버튼 5개를 한 격자(투어 전 → 투어 중 → 투어 후 순)로, 설명은 격자 아래 한 번만
    h += '<h2 id="s-links">' + L.links + '</h2><div class="linkgrid">' +
      (function () { if (ENDED) return ''; // 12/20 대표: 투어가 끝나면 왓츠앱 입장·인사말 칸은 숨김
        if (STARTED && !HO) return WAS.map(function (w) { return '<a class="btn wa wide2" target="_blank" rel="noopener" href="' + esc(w.u) + '">' + WA_SVG + (EN ? 'Open the WhatsApp group' : '단톡방 열기') + (WAS.length > 1 ? ' — ' + esc(w.n) : '') + '</a>'; }).join('');
        var w1 = !!LS('atk:wa1:' + SLUG), w2 = !!LS('atk:wa2:' + SLUG), by = ((K.hint || '').match(/(\d{1,2}\/\d{1,2})까지/) || [])[1];
        return '<div class="wasteps"><div class="ws-h">💬 ' + (EN ? 'WhatsApp group — in this order' : '왓츠앱 단톡방 — 순서대로') + (by ? (EN ? ' (by ' + by + ')' : ' (' + by + '까지)') : '') + '</div><div class="ws-row">' +
          (WAS.length ? WAS.map(function (w) { return '<a class="btn wa ws1' + (w1 ? ' done' : '') + '" data-ws1="1" target="_blank" rel="noopener" href="' + esc(w.u) + '">' + WA_SVG + '① ' + L.waBtn + (WAS.length > 1 ? ' — ' + esc(w.n) : '') + '<i class="ws-ck">✓</i></a>'; }).join('') : '<span class="btn wa dis">' + WA_SVG + '① ' + L.waBtn + ' (' + L.tba + ')</span>') +
          '<button type="button" class="btn wa greet ws2' + (w2 ? ' done' : w1 ? ' hot' : '') + '" data-greet="' + esc(trEN(HO ? greet(D) : greet3(D))) + '">💬 ② ' + (EN ? (HO ? 'Send handover greeting' : 'Send greeting') : (HO ? '교대 인사 보내기' : '인사말 보내기')) + '<i class="ws-ck">✓</i></button></div>' +
          '<p class="ws-n">' + (w2 ? '✅ ' + (EN ? 'Joined and greeting sent.' : '입장하고 인사말까지 보냈어요.') : w1 ? (EN ? 'Now tap ② — the group you just joined is at the top of the share list.' : '이제 ②를 누르세요 — 공유창 맨 위에 방금 들어간 방이 있어요.') + ' <button type="button" class="lnk" data-ws2done="1">' + (EN ? 'Already sent it' : '이미 보냈어요') + '</button>' : (EN ? 'Join first with ①, then send the greeting with ②.' : '①로 먼저 방에 들어간 뒤 ②로 인사말을 보내요.')) + '</p></div>'; })() +
      (K.season ? '<a class="btn season" target="_blank" rel="noopener" href="' + esc(K.season) + '">🌸 ' + L.season + '</a>' : '') +
      (K.halal ? '<a class="btn halal' + (K.season ? '' : ' wide2') + '" target="_blank" rel="noopener" href="' + esc(halalUrl(K.halal, D)) + '">🕌 ' + L.halal + '</a>' : '') +
      (D.expect && D.expect.length ? (ENDED ? '' : '<a class="btn red wide2 stlbtn" id="stlbtn" href="#s-settle" data-gosettle="1">' + stlLabel(D) + '</a>') : ENDED && SET.length < 2 ? '' : SET.map(function (x) { return '<a class="btn red wide2" target="_blank" rel="noopener" href="' + esc(x.u) + '">🧾 ' + L.settle + (x.n ? ' — ' + esc(x.n) : '') + '</a>'; }).join('')) + '</div>' +
      '<p class="hint linkhint">' + (K.hint && !ENDED && !(STARTED && !HO) ? esc(K.hint) + '<br>' : '') + (ENDED || (STARTED && !HO) ? '' : HO ? L.greetHintHo : L.greetHint) + (WAS.length > 1 ? '<br>' + L.waTwo : '') + (SET.length > 1 ? '<br>' + L.settleTwo : '') + '</p>';
    // 2026-12-16 대표: FlightStats는 앞뒤 3일만 조회됨 → 그 전에는 링크 대신 'M/D부터 추적 가능' 안내 (눌러서 DATE IS OUT OF RANGE 뜨지 않게)
    function fsLink(u, dstr) {
      var p = String(dstr || '').split('-'), dt = p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null;
      var days = dt ? Math.round((dt - new Date(new Date().toDateString())) / 86400000) : 0;
      if (dt && days > 3) { var o = new Date(dt.getTime() - 3 * 86400000); return '<span class="lnk" style="color:#8a8a8a;text-decoration:none">' + L.track + (EN ? ' — available from ' : ' — ') + (o.getMonth() + 1) + '/' + o.getDate() + (EN ? '' : '부터 가능') + '</span>'; }
      return '<a class="lnk" target="_blank" rel="noopener" href="' + esc(u) + '">' + L.track + '</a>';
    }
    // 항공
    h += '<h2 id="s-fl">' + L.flights + '</h2><div class="flbox">';
    var FT = TODAY(), FT1 = addD(FT, 1), FD = (D.flights || []).map(function (f) { return f.date || ''; }), FNX = TODAY() < (((D.days || [])[0] || {}).d || '') ? (FD.filter(function (x) { return x >= FT; }).sort()[0] || '') : ''; // 투어 전에는 첫 편
    // 12/25 13:36 대표: 「접기」는 「자세히」와 같은 자리 — 같은 곳을 두 번 누르면 펼쳤다 다시 접힘. 그래서 버튼은 카드 머리줄(오른쪽 위) 안에 한 번만 넣고, 두 글자를 겹쳐서 폭도 같게 함
    var MORE = function (min) { return '<button type="button" class="lnk minmore" data-minmore="1" aria-expanded="' + (min ? 'false' : 'true') + '"><span class="mm-o">' + (EN ? 'Details ▾' : '자세히 ▾') + '</span><span class="mm-c">' + (EN ? 'Less ▴' : '접기 ▴') + '</span></button>'; };
    (D.flights || []).forEach(function (f) {
      var icn = f.ap === 'ICN', m = (f.no || '').match(/^([A-Z0-9]{2})(\d+)/i), ymd = (f.date || '').split('-');
      var fs = m ? 'https://www.flightstats.com/v2/flight-tracker/' + m[1] + '/' + m[2] + '?year=' + ymd[0] + '&month=' + (+ymd[1]) + '&date=' + (+ymd[2]) : '';
      var fmin = !!f.date && !(f.date === FT || f.date === FT1 || f.date === FNX); // 오늘·내일 편, 투어 전에는 첫 편만 펼침 (날짜 없는 자료는 접지 않음)
      h += '<div class="card flc' + (fmin ? ' min' : '') + '" data-fd="' + esc(f.date || '') + '"><div class="fl"><div class="flt"><b>' + esc(f.no) + '</b><span class="dir">' + (f.dir === 'A' ? L.in : L.out) + ' · ' + esc(f.ap) + '</span></div>' + MORE(fmin) + '<div class="when">' + esc(f.when) + '</div>' + (f.sub ? '<div class="sub">' + esc(f.sub) + '</div>' : '') + (icn && (f.date || '') >= FT ? '<span class="flx" hidden></span>' : '') + '</div>' +
        (f.pnr ? '<p class="pnr">PNR <b>' + esc(f.pnr) + '</b>' + cpBtn(f.pnr) + (f.airline ? ' · ' + esc(f.airline) : '') + '</p>' : '') +
        (icn ? '<div class="live" data-f="' + esc(f.no + '|' + (f.date || '').replace(/-/g, '') + '|' + f.dir + '|' + (f.time || '').replace(':', '')) + '"><div><small>' + L.sched + '</small><span>' + esc(f.time) + '</span></div><div><small>' + L.est + '</small><span class="est">—</span></div><div><small>' + L.term + '</small><span class="term">' + esc(f.term || '—') + '</span></div><div><small>' + (f.dir === 'A' ? L.exit : L.counter) + '</small><span class="exit">—</span></div></div><span class="st na">' + L.checking + '</span>' : '<span class="st na">' + esc(f.ap) + L.fsOnly + '</span>') +
        (f.note ? '<p class="hint" style="margin-top:8px">' + esc(f.note) + '</p>' : '') +
        (fs ? fsLink(fs, f.date) : '') + (f.dir === 'A' && K.sign ? '<a class="lnk" target="_blank" rel="noopener" href="' + esc(K.sign) + '">🪧 ' + L.sign + '</a>' : '') + '</div>';
    });
    h += '</div>';
    // 호텔 (체크인 순서대로 카드 여러 장) — 12/25 13:08 대표: 항공 바로 아래로. 예약 알림·오늘 카드는 그 다음
    if (D.hotels && D.hotels.length) {
      h += '<h2 id="s-ht">' + L.hotel + '</h2>';
      var HT0 = ((D.days || [])[0] || {}).d || '';
      D.hotels.forEach(function (ht, hi) {
        // 펼침: 체크인 날 · 투어 전에는 첫 호텔. 그 밖에는 이름 + 체크인/체크아웃 한 줄만 (날짜를 못 읽는 자료는 접지 않음)
        var ci = htDate(ht.checkin, HT0), hmin = ENDED || (!!ci && (FT < HT0 ? hi !== 0 : FT !== ci));
        var hline = ci && FT < ci ? (ht.checkin ? L.checkin + ' ' + ht.checkin : '') : (ht.checkout ? L.checkout + ' ' + ht.checkout : '');
        h += '<div class="card ht' + (hmin ? ' min' : '') + '"><div class="hth"><div class="htt"><b class="n">' + esc(ht.name) + '</b>' + (ht.en ? '<span class="en">' + esc(ht.en) + '</span>' : '') + (hline && !ENDED ? '<span class="htl">' + esc(hline) + '</span>' : '') + '</div>' + MORE(hmin) + '</div><dl class="kv">' +
          (ht.booking ? '<dt>' + L.booking + '</dt><dd><b>' + esc(ht.booking) + '</b> ' + cpBtn(ht.booking) + '</dd>' : '') +
          (ht.checkin ? '<dt>' + L.checkin + '</dt><dd>' + esc(ht.checkin) + '</dd>' : '') + (ht.checkout ? '<dt>' + L.checkout + '</dt><dd>' + esc(ht.checkout) + '</dd>' : '') +
          (ht.breakfast ? '<dt>' + L.bf + '</dt><dd>' + esc(ht.breakfast) + '</dd>' : '') + (ht.rooms ? '<dt>' + L.rooms + '</dt><dd>' + nl(ht.rooms) + '</dd>' : '') + (ht.pay ? '<dt>' + L.pay + '</dt><dd>' + esc(ht.pay) + '</dd>' : '') +
          (ht.address ? '<dt>' + L.addr + '</dt><dd>' + esc(ht.address) + ' ' + cpBtn(ht.address) + '</dd>' : '') + (ht.phone ? '<dt>' + L.tel + '</dt><dd>' + tel(ht.phone) + '</dd>' : '') +
          (ht.notes || []).map(function (n) { return '<dt>·</dt><dd>' + esc(n) + '</dd>'; }).join('') + '</dl>' +
          (K.namelists && K.namelists.length ? '<button type="button" class="btn wide nlbtn">' + L.namelist + (K.namelists.length > 1 ? ' (' + K.namelists.map(function (x) { return esc(x.n); }).join(' + ') + ')' : '') + '</button>' : K.namelist ? '<a class="btn wide" target="_blank" rel="noopener" href="' + esc(K.namelist) + '">' + L.namelist + '</a>' : '<span class="btn wide dis">' + L.nonamelist + '</span>') +
          (D.honorific && !/없음|none|해당 없|N\/A/i.test(D.honorific) ? '<p class="hint" style="margin:6px 2px 4px">👑 ' + esc(D.honorific) + '</p>' : '') +
          ((ht.map || ht.phone) ? '<div class="btnrow" style="margin-top:8px">' + (ht.map ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(ht.map) + '"><img class="nmap" src="' + (window.ATK_IMG || '/img/') + 'naver_map.png" alt="' + L.map + '"></a>' : '') + (ht.phone ? '<a class="btn" href="tel:' + num(ht.phone) + '">' + L.call + '</a>' : '') + '</div>' : '') + '</div>';
      });
    }
    h += TOPNOW; // 예약 알림 + 오늘 카드 (링크 · 항공 · 호텔 다음)
    // 날짜 카드
    h += bookBoard(D);
    h += '<h2 id="s-days">' + L.days + '</h2>';
    if (editOn(D)) h += '<div class="editbar">' + (CHG ? '<span class="chgnote">📅 ' + esc(CHG.at || '') + ' ' + esc(CHG.by || '') + (EN ? ' changed the schedule (reported to the office)' : ' 가이드님이 일정 변경 (회사 보고됨)') + '</span>' : '') + '<button type="button" class="btn editbtn" id="openEdit">📅 ' + (EN ? 'Change schedule' : '일정 변경하기') + '</button>' + (pendingActs().length ? '<button type="button" class="btn editbtn acts" id="openActs">📨 ' + (EN ? 'Contacts to make' : '연락할 곳') + ' ' + pendingActs().length + '</button>' : '') + '</div>' + chgBox(D);
    (D.days || []).forEach(function (d, di) {
      var meals = d.meals || {};
      function mealSpan(i, key) { var mm = meals[key]; if (!mm) return '<span class="no">' + L.meal[i] + '</span>'; if (mm.ok === false) return '<span class="no">' + L.meal[i] + (mm.txt ? ' — ' + esc(mm.txt) : ' — ' + L.free) + '</span>'; return '<span class="' + (mm.alt ? 'alt' : '') + '">' + L.meal[i] + (mm.txt ? ' ' + esc(mm.txt) : '') + '</span>'; }
      h += '<details class="day" id="d-' + esc(d.d) + '" data-d="' + esc(d.d) + '" data-loc="' + esc(d.loc || D.loc || 'SEL') + '"><summary><span class="d" data-today="' + L.today + '">' + esc(d.label) + '</span><span class="s">' + esc(d.summary) + '</span><span class="ar">▶</span></summary><div class="body">' + depBox(D, d) +
        '<ul class="tl" data-d="' + esc(d.d) + '">' + (d.items || []).map(function (it, ii) { it = sbFix(it); return '<li data-i="' + ii + '" data-r="' + esc(it._r || (d.d + ':' + ii)) + '"' + (it.chg ? ' class="chg"' : '') + ((mealKey(it.text) && it.phone) || it.sb || (it.phone && /김밥|gimbap/i.test(it.text || '')) ? ' data-meal="1"' : '') + '>' + '' + '<span class="tm">' + esc(it.tm || '') + '</span><span>' + esc(it.text) + (it.chg ? ' <span class="chgb" title="' + (EN ? 'changed by guide' : '가이드가 변경') + '">✎</span>' : '') + (it.cnote ? '<span class="x cnote">📝 ' + esc(it.cnote) + '</span>' : '') + who(it, d) + (it.x ? '<span class="x">' + nl(it.x).replace(/\*\*(.+?)\*\*/g, '<b class="imp">$1</b>') + '</span>' : '') + (it.sb ? sbHtml() : '') + arHtml(it) + vvHtml(it, d) + (it.jt && d.joint ? jointHtml(d.joint, d, it.jt, it) : '') + '</span></li>'; }).join('') + '</ul>' +
        (D.reorder ? '<div class="reo"><button type="button" class="rbtn" data-reo="' + esc(d.d) + '">✏️ ' + (EN ? 'Change order' : '순서 바꾸기') + '</button><span class="rst" data-rst="' + esc(d.d) + '"></span></div>' : '') +
        (d.pray !== false ? '<div class="pray" data-pray="' + esc(d.d) + '" data-loc="' + esc(d.loc || D.loc || 'SEL') + '"><span class="i">☪️</span><div><b>' + L.pray + '</b> <span class="cd" data-cd></span>' + prayHtml(d) + '<div class="tm" data-tm></div></div></div>' : '') +
        '<div class="row"><span class="i">🍽</span><div class="meal">' + mealSpan(0, 'b') + mealSpan(1, 'l') + mealSpan(2, 'd') + '</div></div>' +
        (d.move ? '<div class="row"><span class="i">🚐</span><div>' + esc(d.move) + who(d.moveWho, d) + (d.moveSub ? '<br><span class="x">' + esc(d.moveSub) + '</span>' : '') + '</div></div>' : '') +
        (d.stay ? '<div class="row"><span class="i">🏨</span><div>' + esc(d.stay) + '</div></div>' : '') +
        (d.todo && d.todo.length ? '<div class="row"><span class="i">✅</span><ul class="todo">' + d.todo.map(function (t, ti) { return '<li data-k="' + esc(d.d + ':' + ti) + '"><label><input type="checkbox"> <span>' + esc(t) + '</span></label>' + (/출발 시간 공지|departure time/i.test(t) ? '<button type="button" class="btn ntc" data-notice="' + esc(d.d) + '">📣 ' + (EN ? 'Send notice' : '공지 보내기') + '</button>' : '') + '</li>'; }).join('') + '</ul></div>' : '') +
        (d.notes && d.notes.length ? '<div class="row"><span class="i">📝</span><div>' + d.notes.map(function (n) { return '<div style="margin-bottom:4px">' + esc(n) + '</div>'; }).join('') + '</div></div>' : '') +
        (d.warn ? '<div class="warn">' + esc(d.warn) + '</div>' : '') +
        (d.chips && d.chips.length ? '<div class="chips">' + d.chips.map(function (c) { return '<span' + (c.s ? ' class="s"' : '') + '>' + esc(c.text || c) + '</span>'; }).join('') + '</div>' : '') +
                '</div></details>';
    });
    // 전체 메모
    // 정산 칸은 일정 아래에 따로 두지 않음 — 맨 위 「정산하기」 버튼 하나로 (12/19 대표)
    if (D.memo && D.memo.length) h += '<h2 id="s-memo">' + L.memo + '</h2><div class="card"><ul class="memo">' + D.memo.map(function (m) { return '<li>' + esc(m).replace(/\*\*(.+?)\*\*/g, '<b class="imp">$1</b>') + '</li>'; }).join('') + '</ul></div>';
    // 비상 연락처: 회사 전화 + 비즈카톡
    var C = D.company || {};
    h += '<h2 id="s-call">' + L.contacts + '</h2><div class="card tel"><b>' + esc(C.name || 'ARBA Travel Korea') + '</b>' + (C.phone ? '<br>' + tel(C.phone) : '') +
      (C.kakao ? '<a class="btn kakao" target="_blank" rel="noopener" href="' + esc(C.kakao) + '">' + KA_SVG + L.kakao + '</a>' : '') + '</div>';
    h += '<p class="foot">' + L.foot + (D.issued ? ' · ' + esc(D.issued) : '') + '</p>';
    var gw = (D.guide || {}), gnm = EN ? (gw.name || '') : (gw.ko || gw.name || '');
    if (SECURE(D)) h += '<div class="secure">🔒 <b>' + (EN ? 'ARBA Travel Korea property — do not share or copy' : 'ARBA Travel Korea 자산 — 외부 공유·복제 금지') + '</b><br>' + (EN ? 'This tour voucher link was issued only to guide <b>' + esc(gnm) + '</b>. Opening it on another device is recorded. It contains guest information, restaurants and supplier contacts, so it must not be passed to anyone else or to another travel agency.' : '이 지침서는 <b>' + esc(gnm) + ' 가이드님</b>께만 발급된 링크입니다. 타인 열람시 열람 기록이 남으며 손님 정보·식당·거래처 연락처가 포함되어 있어 다른 사람이나 다른 여행사에 전달할 수 없습니다.') + '<br><span>© 2026 ARBA Travel Korea · ' + (EN ? 'Viewing closes 7 days after the tour ends.' : '투어 종료 7일 뒤 열람이 닫힙니다.') + '</span></div>';
    h += pendBar();
    document.getElementById('app').innerHTML = h;
    if (SECURE(D)) watermark(D);
    document.title = esc(D.tripId) + ' — ' + (EN ? 'Tour Voucher' : '투어지침서');
    afterDraw();
  }

  function afterDraw() {
    // 12/25 최종 점검: 가리키는 칸이 없는 바로가기는 뺌 (식당 예약이 없는 프라이빗 팀의 「예약」이 눌러도 아무 일 없던 것). 「정산」은 칸이 아니라 정산 화면을 여는 버튼
    [].forEach.call(document.querySelectorAll('nav.jump a[href^="#"]'), function (a) { var id = a.getAttribute('href').slice(1); if (id === 's-settle' ? !(CUR.expect && CUR.expect.length) : !document.getElementById(id)) a.remove(); });
    var ymd = TODAY(); todayFirst(); if (CUR.expect) rcPull();
    var days = [].slice.call(document.querySelectorAll('.day')), hit = null;
    days.forEach(function (d) { if (d.dataset.d === ymd) { d.open = true; d.classList.add('today'); hit = d; } });
    if (!hit && days.length) { var up = days.filter(function (d) { return d.dataset.d >= ymd; })[0]; if (up) up.open = true; } // 투어가 끝난 뒤에는 펼치지 않음
    else if (hit) setTimeout(function () { (document.getElementById('s-links') || hit).scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300);
    // 투어 전에는 「전체 메모」를 오늘 카드 바로 밑으로 (읽고 시작하도록)
    (function () { var mh = document.getElementById('s-memo'), nw = document.querySelector('.now'), d0 = days[0] && days[0].dataset.d; if (mh && nw && d0 && ymd < d0) { var mc = mh.nextElementSibling; nw.after(mh); if (mc) mh.after(mc); } })();
    // 날씨 (지역별 1회 조회) — 날짜 옆에 아이콘·기온·강수
    var locs = {}; days.forEach(function (d) { var p = d.querySelector('.pray'); locs[(p && p.dataset.loc) || d.dataset.loc || 'SEL'] = 1; });
    Object.keys(locs).forEach(function (loc) { weather(loc).then(function (W) { if (loc === (CUR.loc || 'SEL')) { var los = [], his = []; days.forEach(function (d) { var w = W[d.dataset.d]; if (w) { los.push(w.lo); his.push(w.hi); } }); if (los.length) { WXR = { lo: Math.min.apply(null, los), hi: Math.max.apply(null, his) }; var gb = document.querySelector('.btn.greet'); if (gb) gb.dataset.greet = (CUR.greet || {}).handover ? greet(CUR) : greet3(CUR); } } days.forEach(function (d) { var p = d.querySelector('.pray'); var l = (p && p.dataset.loc) || d.dataset.loc || 'SEL'; if (l !== loc) return; var w = W[d.dataset.d]; if (!w) return; var el = d.querySelector('summary .d'); if (!el || el.querySelector('.wx')) return; var sp = document.createElement('span'); sp.className = 'wx'; sp.textContent = wxIcon(w.c) + ' ' + w.lo + '°/' + w.hi + '°' + (w.mm > 0 ? ' · ' + w.mm + 'mm' : (w.pp >= 40 ? ' · ' + (EN ? 'rain ' : '비 ') + w.pp + '%' : '')); el.appendChild(sp); }); }); });
    // 식당 문자 버튼 → 예약 시간 입력(이 휴대폰 저장) → 문자에 도착 시간 자동, 일정 변경 화면에도 자동 반영 (대표 11/9 21:57)
    var IT = {}; (CUR.days || []).forEach(function (d) { (d.items || []).forEach(function (it, i) { IT[it._r || (d.d + ':' + i)] = { it: sbFix(it), d: d }; }); });   // 딸기농장도 문자 버튼 → 도착 시간 입력·저장 (12/6)
    document.querySelectorAll('.tl li[data-meal]').forEach(function (li) {
      var r = li.dataset.r, loc = LS('atk:rt:' + SLUG + ':' + r), saved = loc || SRT[r] || '', saved0 = saved; if (saved) RT[r] = saved; if (loc && loc !== SRT[r]) rtPost(r, loc); // 예전에 이 휴대폰에만 저장된 시간 → 서버로
      function badge() { var b = li.querySelector('.rt'); if (saved) { if (!b) { b = document.createElement('span'); b.className = 'rt'; li.querySelector('span:nth-child(2)').appendChild(b); } b.textContent = (EN ? '📞 booked ' : '📞 예약 ') + saved; } else if (b) b.remove(); }
      badge();
      var a = li.querySelector('a[href^="sms:"]'); if (!a) return;
      a.addEventListener('click', function (ev) {
        ev.preventDefault(); var x = IT[r]; if (!x) { location.href = a.getAttribute('href'); return; }
        sheet({ title: (EN ? 'Booking time — ' : '예약 시간 — ') + (placeOf(x.it) || x.it.text), body: EN ? 'Enter the arrival time you are booking. It is saved here and goes into the text message. Leave empty if not decided yet.' : '예약할 도착 시간을 넣어주세요. 이 지침서에 「예약 완료」로 기록되고 문자에 자동으로 들어갑니다. 아직 모르면 비워두세요.', fields: [{ id: 'shTm', type: 'time', label: EN ? 'Arrival time' : '도착 시간', value: saved || x.it.tm || '' }], ok: EN ? 'Save & open text' : '저장하고 문자 열기' }, function (vv) {
        if (!vv) return; var t = normTm(vv.shTm);
        saved = t || ''; LS('atk:rt:' + SLUG + ':' + r, saved || null); if (saved) RT[r] = saved; else delete RT[r]; badge(); if (saved !== (SRT[r] || '')) rtPost(r, saved);
        var prev = saved0 || x.it.tm || '';
        if (prev && saved && saved !== prev) { location.href = 'sms:' + num(x.it.phone) + '?&body=' + encodeURIComponent(chgTimeMsg(x.it, x.d, prev, saved)); saved0 = saved; return; }
        saved0 = saved; var c2 = JSON.parse(JSON.stringify(x.it)); if (saved) c2.tm = saved; location.href = smsHref(c2, x.d);
        });
      });
    });
    document.addEventListener('click', function (ev) { if (ev.target.closest('#openActs')) { ev.preventDefault(); showActs(loadActs(), null); } });
    // 할 일 체크 — 이 휴대폰에 저장 (다시 열어도 유지)
    document.querySelectorAll('.todo li[data-k]').forEach(function (li) {
      var key = 'atk:' + SLUG + ':' + li.dataset.k, cb = li.querySelector('input');
      try { if (localStorage.getItem(key) === '1') { cb.checked = true; li.classList.add('done'); } } catch (e) { }
      cb.addEventListener('change', function () { li.classList.toggle('done', cb.checked); try { localStorage.setItem(key, cb.checked ? '1' : '0'); } catch (e) { } });
    });
    // ✏️ 순서 바꾸기 (D.reorder) — ▲▼로 이동, 이 휴대폰에 저장, 회사에 문자로 알리기 (2026-11-09 대표 요청, 예시 지침서부터)
    if (CUR.reorder) (function () {
      var T = EN ? { chg: 'Changed', reset: 'Reset', done: 'Done', tell: '📨 Tell the office', mv: 'Meal moved — re-confirm the restaurant booking', msg: '[Schedule change] ' } : { chg: '변경됨', reset: '원래대로', done: '완료', tell: '📨 회사에 알리기', mv: '식사 순서가 바뀜 — 식당 예약 시간 다시 확인', msg: '[일정 변경] ' };
      function key(dd) { return 'atk:order:' + SLUG + ':' + dd; }
      function apply(ul, ord) { var lis = [].slice.call(ul.children); ord.forEach(function (i) { var li = lis.filter(function (l) { return +l.dataset.i === i; })[0]; if (li) ul.appendChild(li); }); }
      function cur(ul) { return [].slice.call(ul.children).map(function (l) { return +l.dataset.i; }); }
      function changed(ul) { return cur(ul).some(function (v, i) { return v !== i; }); }
      function status(dd) { var ul = document.querySelector('.tl[data-d="' + dd + '"]'), st = document.querySelector('.rst[data-rst="' + dd + '"]'); if (!ul || !st) return; if (!changed(ul)) { st.innerHTML = ''; return; }
        var mealMoved = cur(ul).some(function (v, i) { var li = ul.children[i]; return v !== i && /^(점심|저녁|아침|Lunch|Dinner|Breakfast)/.test(li.textContent.trim()); });
        st.innerHTML = '<span class="chg">' + T.chg + '</span> <button type="button" class="rbtn" data-reset="' + dd + '">' + T.reset + '</button> <button type="button" class="rbtn tell" data-tell="' + dd + '">' + T.tell + '</button>' + (mealMoved ? '<div class="x" style="color:var(--red);font-weight:700">⚠️ ' + T.mv + '</div>' : ''); }
      document.querySelectorAll('.tl[data-d]').forEach(function (ul) { try { var o = JSON.parse(localStorage.getItem(key(ul.dataset.d)) || 'null'); if (o) apply(ul, o); } catch (e) { } status(ul.dataset.d); });
      document.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-reo],[data-reset],[data-tell],[data-up],[data-dn]'); if (!b) return; ev.preventDefault();
        var dd = b.dataset.reo || b.dataset.reset || b.dataset.tell || b.dataset.up || b.dataset.dn, ul = document.querySelector('.tl[data-d="' + dd + '"]'); if (!ul) return;
        if (b.dataset.reo) { var on = ul.classList.toggle('edit'); b.textContent = on ? '✅ ' + T.done : '✏️ ' + (EN ? 'Change order' : '순서 바꾸기');
          [].slice.call(ul.children).forEach(function (li) { var h = li.querySelector('.ud'); if (on && !h) { h = document.createElement('span'); h.className = 'ud'; h.innerHTML = '<button type="button" data-up="' + dd + '">▲</button><button type="button" data-dn="' + dd + '">▼</button>'; li.appendChild(h); } else if (!on && h) h.remove(); }); return; }
        if (b.dataset.reset) { try { localStorage.removeItem(key(dd)); } catch (e) { } apply(ul, cur(ul).slice().sort(function (a, c) { return a - c; })); status(dd); return; }
        if (b.dataset.tell) { var lines = [].slice.call(ul.children).map(function (li, i) { return (i + 1) + '. ' + (li.querySelector('.tm').textContent ? li.querySelector('.tm').textContent + ' ' : '') + li.querySelector('.tm').nextSibling.firstChild.textContent.trim(); });
          var dl = (document.querySelector('.day[data-d="' + dd + '"] summary .d') || {}).textContent || dd;
          location.href = 'sms:' + num((CUR.company || {}).phone || '') + '?&body=' + encodeURIComponent(T.msg + (CUR.tripId || '') + ' ' + dl + '\n' + ((CUR.guide || {}).name || '') + '\n' + lines.join('\n')); return; }
        var li = b.closest('li'); if (b.dataset.up && li.previousElementSibling) ul.insertBefore(li, li.previousElementSibling); if (b.dataset.dn && li.nextElementSibling) ul.insertBefore(li.nextElementSibling, li);
        try { changed(ul) ? localStorage.setItem(key(dd), JSON.stringify(cur(ul))) : localStorage.removeItem(key(dd)); } catch (e) { } status(dd);
      });
    })();
    // 기도 시간
    if (window.prayerTimes) document.querySelectorAll('.pray[data-pray]').forEach(function (p) {
      var loc = PRAYER_LOC[p.dataset.loc] || PRAYER_LOC.SEL, t = prayerTimes(loc[0], loc[1], p.dataset.pray);
      p.querySelector('[data-tm]').innerHTML = '<span class="ok">✅ Dhuhr ' + t.dhuhr + L.after + '</span><span class="dl">⛔ Maghrib ' + t.maghrib + L.before + '</span>';
      if (p.dataset.pray === ymd) { var cd = p.querySelector('[data-cd]'); var tick = function () { var now = new Date(); var left = (+t.maghrib.slice(0, 2)) * 60 + (+t.maghrib.slice(3)) - (now.getHours() * 60 + now.getMinutes()); cd.textContent = left > 0 ? '· ' + L.left + Math.floor(left / 60) + L.h + (left % 60) + L.m : '· ' + L.sunset; }; tick(); setInterval(tick, 30000); }
    });
    // 복사
    function copyText(v) { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(v); return new Promise(function (res, rej) { var t = document.createElement('textarea'); t.value = v; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } document.body.removeChild(t); }); }
    // 명단 여러 장(합류 투어): 버튼 한 번에 Drive 미리보기를 위아래로 (2026-11-09 대표 — 파일 내용은 Drive에만, 이 페이지엔 파일 id만)
    document.addEventListener('click', function (ev) {
      var nb = ev.target.closest('.nlbtn'), cl = ev.target.closest('.nlx');
      if (cl) { var o = document.getElementById('nlov'); if (o) o.remove(); document.body.style.overflow = ''; return; }
      if (!nb) return; var K = (CUR.links || {}).namelists || [];
      var ov = document.createElement('div'); ov.id = 'nlov'; ov.className = 'nlov';
      ov.innerHTML = '<div class="nlbar"><b>' + L.namelist + '</b><button type="button" class="nlx">✕</button></div>' + K.map(function (x) { var id = String(x.id || '').replace(/[^\w-]/g, ''); return '<div class="nlh">' + esc(x.n || '') + '</div><iframe class="nlf" src="https://drive.google.com/file/d/' + id + '/preview" allow="autoplay"></iframe><a class="nlo" target="_blank" rel="noopener" href="https://drive.google.com/file/d/' + id + '/view">' + (EN ? 'Open in new tab' : '새 창으로 열기') + ' ↗</a>'; }).join('');
      document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    });
    document.addEventListener('click', function (ev) { var b = ev.target.closest('.cp'); if (!b) return; ev.preventDefault(); var lab = b.dataset.label || L.copy; copyText(b.dataset.copy).then(function () { b.textContent = b.dataset.label ? '✅ ' + L.copiedGreet : L.copied; setTimeout(function () { b.textContent = lab; }, 2500); }).catch(function () { }); });
    // 항공 실시간
    var LV = [].slice.call(document.querySelectorAll('.live[data-f]')); if (!LV.length) return;
    // 연착 시간은 빨간 글씨 (대표 11/29). 조회가 잠깐 실패해도 마지막으로 확인된 값은 지우지 않음
    function lvKey(el) { return 'atkfl:' + el.dataset.f; }
    function lvShow(el, d, stale) {
      var st = el.parentNode.querySelector('.st'), est = el.querySelector('.est');
      var late = d.estimated && d.estimated !== d.scheduled, bad = d.status === 'cancel' || d.status === 'divert' || (d.status === 'delay' && d.delayMin > 0) || (late && d.delayMin >= 15);
      est.textContent = late ? d.estimated : (d.estimated ? (EN ? 'No change' : '변경 없음') : '—');
      est.className = 'est' + (bad && late ? ' late' : ''); est.parentNode.className = bad && late ? 'latebox' : '';
      if (d.terminal) el.querySelector('.term').textContent = d.terminal === '탑승동' ? (EN ? 'T1 (Concourse)' : 'T1 (탑승동)') : d.terminal;
      el.querySelector('.exit').textContent = (d.dir === 'A' ? d.exit : d.counter) || L.tba;
      var txt = L.status[d.status] || d.status;
      if (d.status === 'delay' && d.delayMin > 0) txt += ' ' + (d.delayMin >= 60 ? Math.floor(d.delayMin / 60) + L.h : '') + (d.delayMin % 60) + L.m;
      if (d.belt) txt += ' · ' + L.belt + d.belt;
      // 2026-12-05: 공항 조회가 안 될 때(지연·호출 한도)도 봇·다른 기기가 마지막으로 확인한 값을 서버가 돌려줌(d.stale) → 그 시각과 함께 표시
      var lim = /429|한도/.test(String(d.err || ''));
      txt += ' · ' + d.fetchedAt + (EN ? ' checked' : ' 확인') + (stale ? (lim ? (EN ? ' (last check — airport lookup limit reached)' : ' (공항 조회 한도 초과 — 마지막 확인 값)') : (EN ? ' (last check — retrying)' : ' (마지막 확인 — 다시 조회 중)')) : '');
      st.className = 'st ' + d.status; st.textContent = txt;
      // 접힌 카드(모레 이후 편)에도 문제가 있으면 한 줄로: 결항 · 회항 · 지연 N분 → 바뀐 시간
      var fx = el.parentNode.querySelector('.flx');
      if (fx) { var sh = !bad ? '' : (d.status === 'cancel' || d.status === 'divert') ? L.status[d.status] : ((d.status === 'delay' && d.delayMin > 0 ? L.status.delay + ' ' + (d.delayMin >= 60 ? Math.floor(d.delayMin / 60) + L.h : '') + (d.delayMin % 60) + L.m : (EN ? 'Time changed' : '시간 변경')) + (late ? ' → ' + d.estimated : '')); fx.textContent = sh ? '⚠️ ' + sh : ''; fx.hidden = !sh; }
    }
    function lvMiss(el, fail) {
      var saved = null; try { saved = JSON.parse(localStorage.getItem(lvKey(el)) || 'null'); } catch (e) { }
      if (saved && saved.found) { lvShow(el, saved, true); return; }
      var st = el.parentNode.querySelector('.st'), p = el.dataset.f.split('|'), dt = new Date(+p[1].slice(0, 4), +p[1].slice(4, 6) - 1, +p[1].slice(6, 8)), days = Math.round((dt - new Date(new Date().toDateString())) / 86400000);
      st.className = 'st na'; st.textContent = fail ? L.liveFail : (days > 3 ? L.notYet : (EN ? 'Airport lookup failed for now — retrying' : '공항 조회가 잠깐 안 됨 — 다시 조회 중'));
      var fx = el.parentNode.querySelector('.flx'); if (fx) { fx.textContent = ''; fx.hidden = true; }
    }
    var lvTimer = null;
    // 2026-12-05: 열자마자 이 기기에 저장된 마지막 값을 먼저 보여 주고(조회가 늦어도 빈칸 아님), 화면이 꺼져 있으면 조회하지 않음, 25초 넘으면 끊고 다시
    LV.forEach(function (el) { try { var sv = JSON.parse(localStorage.getItem(lvKey(el)) || 'null'); if (sv && sv.found) lvShow(el, sv, true); } catch (e) { } });
    function go() {
      clearTimeout(lvTimer);
      if (document.hidden) { lvTimer = setTimeout(go, 60000); return; }
      var ac = window.AbortController ? new AbortController() : null, kill = setTimeout(function () { if (ac) ac.abort(); }, 25000);
      fetch(API + '?flights=' + encodeURIComponent(LV.map(function (x) { return x.dataset.f; }).join('~')), ac ? { signal: ac.signal } : {}).then(function (r) { return r.json(); }).then(function (j) {
        clearTimeout(kill);
        LV.forEach(function (el, i) {
          var d = (j.list || [])[i];
          if (!d || !d.ok || !d.found) { lvMiss(el, false); return; }
          try { localStorage.setItem(lvKey(el), JSON.stringify(d)); } catch (e) { }
          lvShow(el, d, !!d.stale);
        });
        clearTimeout(lvTimer); lvTimer = setTimeout(go, 60000);
      }).catch(function () { clearTimeout(kill); LV.forEach(function (el) { lvMiss(el, true); }); clearTimeout(lvTimer); lvTimer = setTimeout(go, 60000); });
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
    go();
  }
  /* ───────── 📅 일정 변경 (2026-11-09 대표 지시) ─────────
     원본 JSON은 그대로, 변경분(ov)만 Apps Script 스크립트 속성에 저장 → 열 때 applyChg로 덮어씀.
     ov = {days: {'2026-11-16': [{r:'2026-11-16:0', tm:'18:00', note:'…', rest:{text,contact,phone,sms,place}}, …]}} (r = 원래 날짜:순번) */
  function mealKey(t) { var m = String(t || '').match(/^(점심|저녁|아침|Lunch|Dinner|Breakfast)/); return m ? ({ 점심: 'l', Lunch: 'l', 저녁: 'd', Dinner: 'd', 아침: 'b', Breakfast: 'b' })[m[1]] : ''; }
  // 2026-12-16 대표·김민정: 점심 식당을 저녁 시간으로(또는 반대로) 옮기면 시간 기준으로 끼니를 다시 정함
  function mealSlot(t, tm) { var k = mealKey(t), m = String(tm || '').match(/^(\d{1,2}):\d{2}$/); if (!k || !m) return k; var h = +m[1]; return h < 10 ? 'b' : h < 16 ? 'l' : 'd'; }
  function mealRelabel(t, k) { var en = /^(Lunch|Dinner|Breakfast)/.test(String(t)), w = en ? { b: 'Breakfast', l: 'Lunch', d: 'Dinner' }[k] : { b: '아침', l: '점심', d: '저녁' }[k]; return String(t).replace(/^(점심|저녁|아침|Lunch|Dinner|Breakfast)/, w); }
  function mealName(t) { return String(t || '').replace(/^(점심|저녁|아침|Lunch|Dinner|Breakfast)\s*[—–-]\s*/, '').replace(/\s*\(.*$/, '').trim(); }
  function applyChg(D, ov) {
    if (!ov || !ov.days) return;
    var M = {}; (D.days || []).forEach(function (d) { (d.items || []).forEach(function (it, i) { M[d.d + ':' + i] = it; }); });
    (D.days || []).forEach(function (d) {
      var list = ov.days[d.d]; if (!list) return;
      var before = (d.items || []).map(function (it) { return mealKey(it.text); }).join(','), items = [];
      list.forEach(function (x, i) {
        var o = M[x.r]; if (!o) return; var it = JSON.parse(JSON.stringify(o)), ch = false;
        if (x.r.split(':')[0] !== d.d || +x.r.split(':')[1] !== i) ch = true;
        if (x.tm !== undefined && x.tm !== (o.tm || '')) { it.tm = x.tm; ch = true; }
        if (x.tm && mealKey(it.text) && !x.rest) { var sk = mealSlot(it.text, x.tm); if (sk !== mealKey(it.text)) it.text = mealRelabel(it.text, sk); }
        if (x.rest) { ['text', 'contact', 'phone', 'sms', 'place', 'map', 'pick', 'nomap'].forEach(function (k) { if (x.rest[k] !== undefined) it[k] = x.rest[k]; else if (k !== 'text') delete it[k]; }); delete it.note; delete it.jt; ch = true; }
        if (x.note) { it.cnote = x.note; ch = true; }
        if (ch) it.chg = true; it._r = x.r; items.push(it);
      });
      d.items = items;
      // 한 줄 요약도 바뀐 일정으로 (대표 11/10: 회사가 열면 안 바뀐 것처럼 보였음)
      if (items.some(function (it) { return it.chg; })) {
        var suf = String(d.summary || '').match(/\s[—–-]\s([^—–-]*(가이드|guide|Guide)[^—–-]*)$/), nm = items.filter(function (it) { return !mealKey(it.text) && !/가이드님 진행|runs (this|to)day/.test(it.text) && !/체크인|check-in|호텔 출발|hotel departure/i.test(it.text); }).map(function (it) { return String(it.text).replace(/\s[—–-]\s.*$/, '').replace(/\s*\(.*?\)/g, '').trim(); });
        d.summary = '✎ ' + nm.join(' · ') + (suf ? ' — ' + suf[1].trim() : '');
      }
      // 식사 칸: 그날 점심·저녁 항목에서 다시
      if (items.map(function (it) { return mealKey(it.text); }).join(',') !== before || items.some(function (it) { return it.chg && mealKey(it.text); })) {
        d.meals = d.meals || {};
        ['l', 'd'].forEach(function (k) { var f = items.filter(function (it) { return mealKey(it.text) === k; })[0]; if (f) d.meals[k] = { txt: mealName(f.text) }; else if (d.meals[k] && d.meals[k].ok !== false) d.meals[k] = { txt: EN ? 'see schedule' : '일정 확인', alt: true }; });
      }
    });
  }
  // ☔ 비 예보면 합동 야외 일정(에버랜드·비발디)과 그날 합동 배달(신촌버거) 잠금 해제 (대표 11/9 21:38)
  var RAINY = {};
  function rainy(w) { if (!w) return false; var c = +w.c; return (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 || w.mm >= 5 || w.pp >= 70; }
  function rainOpen(it, dd) { return !!(dd && RAINY[dd] && it.jt && /에버랜드|everland|비발디|vivaldi|스키|ski|신촌버거|sinchon burger/i.test(String(it.text || ''))); }
  function lockOf(it, dd) {
    if (rainOpen(it, dd)) return '';
    var t = String(it.text || '');
    if (it.lock) return EN ? 'Fixed by the office' : '회사 고정 일정';
    if (it.jt && !/^(점심|저녁|Lunch|Dinner)/.test(t)) return EN ? 'Joint with another team (tickets/order)' : '다른 팀과 합동 (발권·주문)';
    if (it.jt && /배달|delivery|김밥|gimbap/i.test(t)) return EN ? 'Joint delivery with another team' : '다른 팀과 합동 배달';
    if (/공항|airport|인천|incheon|T1 |T2 |미팅|meeting|체크인|check-in|체크아웃|check-out|콜밴|call-van|호텔 출발|hotel departure|OD\d|MH\d|AK\d|D7\d|TR\d|7C\d/i.test(t)) return EN ? 'Flight / hotel / vehicle' : '항공·호텔·차량 일정';
    return '';
  }
  function dlabel(dd) { var d = (ORIG.days || []).filter(function (x) { return x.d === dd; })[0]; return d ? d.label : dd; }
  function openEdit() {
    var O = ORIG, st = {}; // st[day] = [{r, tm, note, rest}]
    var M = {}; O.days.forEach(function (d) { d.items.forEach(function (it, i) { M[d.d + ':' + i] = it; }); });
    O.days.forEach(function (d) { st[d.d] = (CHG && CHG.days && CHG.days[d.d]) ? JSON.parse(JSON.stringify(CHG.days[d.d])) : d.items.map(function (it, i) { return { r: d.d + ':' + i }; }); });
    days_prefill: { var dk = Object.keys(st); dk.forEach(function (dd) { st[dd].forEach(function (x) { var rt = RT[x.r]; if (rt && x.tm === undefined && !(M[x.r] || {}).tm) { x.tm = rt; x.rt = true; } }); }); }
    var T = EN ? { t: '📅 Change schedule', hint: 'Drag items to reorder or move to another day. Tap an item to change time, restaurant or add a note. 🔒 = cannot change (joint tickets/orders, flights, hotel, vehicles, another guide\'s day) — call the office. ☔ = joint item unlocked by rain forecast.', pin: 'Last 4 digits of your phone', apply: 'Apply', reset: 'Back to the original schedule', close: 'Close', rest: '🍽 Change restaurant', memo: 'Note (e.g. Tom yum set 7+1)', own: 'Type a name…', done: 'Applied — the office has been notified', send: 'Please send these messages', bad: 'Wrong PIN', fail: 'Could not save. Please try again or call the office.', tm: 'Time', other: ' — guide ', otherE: '\'s day (cannot change)', ok: 'OK' }
      : { t: '📅 일정 변경', hint: '항목을 끌어서 순서·날짜를 옮기세요. 항목을 누르면 시간·식당·메모를 바꿀 수 있어요. 🔒 = 변경 불가 (합동 발권·주문, 항공, 호텔, 차량, 다른 가이드 담당일) — 회사에 전화해주세요. ☔ = 비 예보로 잠금 해제된 합동 일정.', pin: '전화번호 뒤 4자리', apply: '적용하기', reset: '원래 일정으로 되돌리기', close: '닫기', rest: '🍽 식당 바꾸기', memo: '메모 (예: 똠얌 세트 7+1)', own: '직접 입력…', done: '적용 완료 — 회사에 보고되었습니다', send: '아래 연락을 꼭 해주세요', bad: '전화번호 뒤 4자리가 맞지 않습니다', fail: '저장하지 못했습니다. 다시 시도하거나 회사로 전화해주세요.', tm: '시간', other: ' · ', otherE: ' 가이드님 담당 (변경 불가)', ok: '확인' };
    var ov = document.createElement('div'); ov.className = 'edit'; document.body.appendChild(ov); document.body.style.overflow = 'hidden'; pushOv(ov);
    var days = O.days.map(function (d) { return d.d; });
    // 다른 가이드 담당일 (day.other 또는 첫 항목 "○○ 가이드님 진행")
    var OTH = {}; O.days.forEach(function (d) { var o = d.other; if (!o) { var m = String(((d.items || [])[0] || {}).text || '').match(/^(\S+?)(\(.*?\))?\s*가이드님 진행|^Guide (.+?) runs this day/); if (m) o = m[1] || m[3]; } if (o && !d.unlock) OTH[d.d] = o; }) // day.unlock:true → 다른 가이드 날도 수정 가능 (대표 지시);
    function item(x) { var o = M[x.r] || {}, it = JSON.parse(JSON.stringify(o)); if (x.tm !== undefined) it.tm = x.tm; if (x.rest) { it.text = x.rest.text; it.phone = x.rest.phone; it.pick = !!x.rest.pick; } return it; }
    function short(t) { var s = mealName(t) || String(t || ''); s = s.replace(/\s*[—–(].*$/, '').trim() || s; return s.length > 14 ? s.slice(0, 13) + '…' : s; }
    var SEL = null; // {d, i}
    function draw2() {
      var h = '<div class="eh"><b>' + T.t + '</b><button type="button" class="x2" data-a="close">✕</button></div><p class="hint">' + esc(T.hint) + '</p><div class="eg">';
      days.forEach(function (dd) {
        var oth = OTH[dd];
        h += '<div class="erow' + (oth ? ' oth' : '') + '"><div class="edl">' + esc(dlabel(dd)).replace(' ', '<br>') + (WX[dd] ? '<span class="ewx">' + wxIcon(WX[dd].c) + '</span>' : '') + '</div><div class="eli" data-d="' + dd + '">';
        st[dd].forEach(function (x, i) {
          var it = item(x), lk = oth ? 'oth' : lockOf(M[x.r] || {}, x.r.split(':')[0]), rn = !lk && rainOpen(M[x.r] || {}, x.r.split(':')[0]), moved = x.r.split(':')[0] !== dd, mk = mealKey(it.text), ch = moved || x.tm !== undefined || x.rest || x.note;
          h += '<div class="ec2' + (lk ? ' lk' : '') + (mk ? ' ml' : '') + (it.pick ? ' pk' : '') + (ch ? ' ch' : '') + (SEL && SEL.d === dd && SEL.i === i ? ' sel' : '') + '" data-r="' + esc(x.r) + '" data-d="' + dd + '" data-i="' + i + '">' + (it.tm ? '<small>' + esc(it.tm) + '</small>' : '') + (lk && !oth ? '🔒' : rn ? '☔' : '') + esc(short(it.text)) + (x.note ? ' 📝' : '') + '</div>';
        });
        h += '</div></div>';
        if (oth) h += '<div class="eoth">' + esc(dlabel(dd)) + T.other + esc(oth) + T.otherE + '</div>';
      });
      h += '</div>' + (function () { var W0; try { W0 = diffWarn(); } catch (e) { W0 = { diff: [] }; } return '<div class="echg"><b>' + (EN ? 'Different from the office plan: ' : '회사 원래 일정과 다른 것 ') + W0.diff.length + (EN ? '' : '건') + '</b>' + (W0.diff.length ? '<ul>' + W0.diff.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<span>' + (EN ? 'Nothing yet — drag an item or tap it.' : '아직 없어요 — 항목을 끌거나 눌러서 바꿔보세요.') + '</span>') + '</div>'; })() + '<div id="edet"></div>';
      h += '<div class="ef"><input id="epin" inputmode="numeric" maxlength="4" placeholder="' + esc(T.pin) + '"><div id="emsg"></div><button type="button" class="btn apply" data-a="apply">' + T.apply + '</button>' +
        '<div class="erst"><button type="button" class="lnk" data-a="undo">' + (EN ? '↩ Undo changes on this screen' : '↩ 이 화면에서 바꾼 것 되돌리기') + '</button>' + (CHG ? '<button type="button" class="lnk" data-a="reset">' + (EN ? '🏢 Back to the office schedule (cancel saved changes)' : '🏢 회사 원래 일정으로 (저장된 변경 모두 취소)') + '</button>' : '') + '</div></div>';
      var pin = (document.getElementById('epin') || {}).value || '';
      ov.innerHTML = h; document.getElementById('epin').value = pin;
      if (window.Sortable) [].slice.call(ov.querySelectorAll('.eli')).forEach(function (el) {
        var oth = !!OTH[el.dataset.d];
        Sortable.create(el, { group: { name: 'days', pull: !oth, put: !oth }, disabled: oth, animation: 150, delay: 120, delayOnTouchOnly: true, filter: '.lk', preventOnFilter: false, ghostClass: 'ghost', onMove: function (ev) { return !ev.related.classList.contains('lk'); },
          onEnd: function () { var old = {}; days.forEach(function (d) { st[d].forEach(function (x) { old[x.r] = x; }); }); days.forEach(function (d) { var e = ov.querySelector('.eli[data-d="' + d + '"]'); st[d] = [].slice.call(e.children).map(function (c) { return old[c.dataset.r]; }); }); SEL = null; draw2(); } });
      });
      if (SEL) det();
    }
    function det() {
      var x = st[SEL.d][SEL.i], it = item(x), o = M[x.r] || {}, lk = OTH[SEL.d] ? T.other + OTH[SEL.d] + T.otherE : lockOf(o, x.r.split(':')[0]), mk = mealKey(it.text), box = document.getElementById('edet');
      var h = '<div class="edt"><b>' + esc(dlabel(SEL.d)) + ' · ' + esc(it.text) + '</b>';
      if (lk) h += '<div class="lkr">🔒 ' + esc(lk) + '</div>';
      else if (rainOpen(o, x.r.split(':')[0])) h += '<div class="pkh">☔ ' + (EN ? 'Rain forecast — unlocked. If you move it, you must tell the joint guide (button after applying).' : '비 예보로 잠금 해제 — 옮기면 합동 가이드님께 꼭 알려 일정을 같이 조율해주세요 (적용 후 문자 버튼).') + '</div>';
      else {
        h += '<label>' + T.tm + ' <input class="tmi" data-a="tm" inputmode="numeric" value="' + esc(it.tm || '') + '" placeholder="1100"></label>';
        if (mk) { var dl0 = (O.days.filter(function (d) { return d.d === SEL.d; })[0] || {}).loc || O.loc || 'SEL', RG = { SEL: ['seoul', 'outer'], JJU: ['jeju'], BUS: ['busan'] }[dl0] || ['seoul', 'outer'];
          if (it.pick && !x.rest) h += '<div class="pkh">' + (EN ? '👉 Once you decide, pick the restaurant below — it is reported to the office.' : '👉 식당을 정하면 아래에서 골라주세요 — 회사에 보고됩니다.') + '</div>';
          h += '<select data-a="rest"><option value="">' + T.rest + '</option>' + (window.HALAL_CONTACTS || []).map(function (r, ri) { return RG.indexOf(r.g) >= 0 ? '<option value="' + ri + '">' + esc(r.n) + '</option>' : ''; }).join('') + '<option value="pick">' + (EN ? '🧭 Guide\'s choice (decide on site)' : '🧭 가이드 선택 (현장에서 결정)') + '</option><option value="own">' + T.own + '</option></select>'; }
        h += '<input class="memo" data-a="note" value="' + esc(x.note || '') + '" placeholder="' + esc(T.memo) + '">';
      }
      h += '<button type="button" class="btn ok" data-a="desel">' + T.ok + '</button></div>';
      box.innerHTML = h; box.scrollIntoView({ block: 'nearest' });
    }
    var SNAP = JSON.stringify(st), WX = {};
    weather(O.loc || 'SEL').then(function (W) { days.forEach(function (dd) { if (W[dd]) { WX[dd] = W[dd]; if (rainy(W[dd])) RAINY[dd] = 1; } }); draw2(); });
    function loadSortable(cb) { if (window.Sortable) return cb(); var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Sortable/1.15.2/Sortable.min.js'; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
    loadSortable(draw2); draw2();
    ov.addEventListener('change', function (ev) {
      var e = ev.target, a = e.dataset.a; if (!a || !SEL) return; var x = st[SEL.d][SEL.i];
      if (a === 'tm') { var tv = normTm(e.value); if (e.value.trim() && !tv) { toast(EN ? 'Time format: 1100 or 11:00' : '시간은 1100 또는 11:00 형식으로 넣어주세요'); draw2(); return; } x.tm = tv; if (x.rt && tv !== RT[x.r]) delete x.rt; draw2(); }
      if (a === 'note') { x.note = e.value.trim(); if (!x.note) delete x.note; draw2(); }
      if (a === 'rest') { var o = M[x.r], pre = (String(o.text).match(/^(점심|저녁|아침|Lunch|Dinner|Breakfast)\s*[—–-]\s*/) || [''])[0], r;
        if (e.value === 'own') { sheet({ title: EN ? 'Other restaurant' : '다른 식당', fields: [{ id: 'shN', label: EN ? 'Restaurant name' : '식당 이름' }, { id: 'shP', type: 'tel', label: EN ? 'Phone (optional)' : '전화번호 (없으면 비워두기)' }] }, function (vv) { if (!vv || !vv.shN.trim()) { draw2(); return; } var ph = vv.shP.trim(); x.rest = { text: pre + vv.shN.trim(), contact: '', phone: ph, sms: /^01/.test(ph.replace(/\D/g, '')), place: vv.shN.trim() }; draw2(); }); return; }
        else if (e.value === 'pick') { x.rest = { text: pre + (EN ? "Guide's choice (halal street)" : '가이드 선택 (할랄거리)'), pick: true, nomap: true }; draw2(); return; }
        else if (e.value !== '') r = window.HALAL_CONTACTS[+e.value];
        if (r) x.rest = { text: pre + r.n, contact: r.c || '', phone: r.p || '', sms: !!r.s, place: r.n }; draw2(); }
    });
    ov.addEventListener('click', function (ev) {
      var c = ev.target.closest('.ec2'); if (c) { SEL = { d: c.dataset.d, i: +c.dataset.i }; draw2(); return; }
      var b = ev.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return; var a = b.dataset.a;
      if (a === 'desel') { SEL = null; draw2(); return; }
      if (a === 'undo') { st = JSON.parse(SNAP); SEL = null; draw2(); var m0 = document.getElementById('emsg'); if (m0) m0.textContent = EN ? 'Restored to the schedule before this screen.' : '이 화면을 열기 전 일정으로 되돌렸습니다.'; return; }
      if (a === 'close') { backOv(ov); return; }
      if (a === 'apply' || a === 'reset') send(a === 'reset');
    });
    function diffWarn() {
      var diff = [], warn = [], acts = [], imp = false, px = mealPx(CUR), tl = +px.tl || 0, inf = +px.inf || 0, gn = (CUR.guide || {}).name || '';
      var JG = {}; // 합동 가이드별 묶음 {guide, phone, title, lines[], rain}
      days.forEach(function (dd) {
        var origOrder = O.days.filter(function (d) { return d.d === dd; })[0].items.map(function (it, i) { return dd + ':' + i; }).join(','), now = st[dd].map(function (x) { return x.r; }).join(',');
        st[dd].forEach(function (x) {
          var o = M[x.r] || {}, od = x.r.split(':')[0], it = item(x), ch = [], moved = od !== dd, prevTm = RT[x.r] || o.tm || '', tmCh = x.tm !== undefined && x.tm !== (o.tm || ''), tmReal = x.tm !== undefined && !x.rt && x.tm !== prevTm, mk = mealKey(o.text);
          if (moved) ch.push(dlabel(od) + ' → ' + dlabel(dd));
          if (tmCh) ch.push((EN ? 'time ' : '시간 ') + (x.tm || '-') + (x.rt ? (EN ? ' (booked)' : ' (예약)') : ''));
          if (x.rest) ch.push(mealName(o.text) + ' → ' + mealName(x.rest.text));
          if (x.note) ch.push((EN ? 'note: ' : '메모: ') + x.note);
          if (!ch.length) return;
          diff.push(dlabel(od) + ' ' + o.text + ' — ' + ch.join(' · '));
          var J = (O.days.filter(function (d) { return d.d === od; })[0] || {}).joint;
          if (o.jt && J && J.phone && (moved || x.rest || (tmCh && !x.rt))) {
            imp = true; var key = num(J.phone), g = JG[key] || (JG[key] = { guide: J.guide, phone: J.phone, title: short(o.text), date: od, lines: [], rain: false });
            if (RAINY[od]) g.rain = true;
            g.lines.push('· ' + short(o.text) + ': ' + fmtD(od) + (moved ? ' → ' + fmtD(dd) : '') + (tmCh ? ' ' + (x.tm || '') : '') + (x.rest ? ' → ' + mealName(x.rest.text) : ''));
          }
          // 식당 연락: 날짜·식당·시간이 바뀐 경우 (예약 시간 기록만 한 것은 제외)
          if (mk && o.phone && !o.pick && !moved && !x.rest && tmReal && !prevTm && x.tm) { acts.push({ k: 'b:' + x.r, t: (EN ? 'Book: ' : '예약 문자: ') + mealName(o.text), sub: (o.contact || '') + ' ' + (o.phone || ''), phone: o.phone, body: window.ATK_SMS({ en: EN, name: gn, date: new Date(dd + 'T00:00:00'), meal: mk.toUpperCase(), guests: (+px.total || 0) - tl - inf, tl: tl, inf: inf, time: x.tm }) }); }
          else if (mk && o.phone && !o.pick && (moved || x.rest || (tmReal && prevTm))) {
            var who = EN ? 'Hello,\nThis is ' + gn + ', tour guide from ARBA Travel.\n' : '안녕하세요\n아르바트래블 ' + gn + ' 가이드입니다.\n';
            var mealW = EN ? ({ b: 'breakfast', l: 'lunch', d: 'dinner' })[mk] : ({ b: '아침', l: '점심', d: '저녁' })[mk];
            var pxL = EN ? 'Pax: ' + ((+px.total || 0) - tl - inf + tl + 1) + ' (' + ((+px.total || 0) - tl - inf) + ' guests' + (tl ? ' + ' + tl + ' tour leader' : '') + ' + 1 guide)' : '인원: 총 ' + ((+px.total || 0) - tl - inf + tl + 1) + '명 (손님 ' + ((+px.total || 0) - tl - inf) + '명' + (tl ? ' + 인솔자 ' + tl + '명' : '') + ' + 가이드 1명)';
            var body = x.rest
              ? who + (EN ? 'Please cancel our booking for ' + fmtD(od) + ' ' + mealW + '. (schedule change)\nSorry for the trouble, thank you!' : fmtD(od) + ' ' + mealW + ' 예약을 취소 부탁드립니다. (일정 변경)\n죄송합니다. 감사합니다!')
              : who + (EN ? 'Please change our booking.\n\nFrom: ' + fmtD(od) + ' ' + mealW + (prevTm ? ' ' + prevTm : '') + '\nTo: ' + fmtD(dd) + ' ' + mealW + (x.tm || it.tm ? ' ' + (x.tm || it.tm) : '') + '\n' + pxL + '\n\nPlease confirm. Thank you!'
                : '예약 변경 부탁드립니다.\n\n기존: ' + fmtD(od) + ' ' + mealW + (prevTm ? ' ' + prevTm : '') + '\n변경: ' + fmtD(dd) + ' ' + mealW + (x.tm || it.tm ? ' ' + (x.tm || it.tm) : '') + '\n' + pxL + '\n\n확인 부탁드립니다. 감사합니다!');
            acts.push({ k: 'r:' + x.r, t: (x.rest ? (EN ? 'Cancel: ' : '예약 취소: ') : (EN ? 'Change booking: ' : '예약 변경: ')) + mealName(o.text), sub: (o.contact || '') + ' ' + (o.phone || ''), phone: o.phone, body: body });
          }
          if (x.rest && x.rest.phone) acts.push({ k: 'n:' + x.r, t: (EN ? 'New booking: ' : '새 식당 예약: ') + mealName(x.rest.text), sub: (x.rest.contact || '') + ' ' + x.rest.phone, phone: x.rest.phone, body: window.ATK_SMS({ en: EN, name: gn, date: new Date(dd + 'T00:00:00'), meal: mk.toUpperCase(), guests: (+px.total || 0) - tl - inf, tl: tl, inf: inf, time: x.tm || it.tm || '' }) });
          if (/하루 전|1 day ahead|halal preparation/i.test((o.note || '') + (o.jt || '')) && (moved || x.rest)) { var days2 = (new Date(dd + 'T00:00:00') - new Date(new Date().toDateString())) / 864e5; if (days2 < 2) warn.push((EN ? 'Halal needs a booking 1 day ahead — ' : '할랄은 하루 전 예약 필수 — ') + mealName(o.text) + (EN ? ': too late?' : ': 시간이 부족할 수 있어요')); }
        });
        var movedIO = st[dd].some(function (x) { return x.r.split(':')[0] !== dd; }) || O.days.filter(function (d) { return d.d === dd; })[0].items.some(function (it, i) { return !st[dd].some(function (x) { return x.r === dd + ':' + i; }); });
        if (origOrder !== now && !movedIO) diff.push(dlabel(dd) + (EN ? ' order: ' : ' 순서: ') + st[dd].map(function (x) { return mealName(item(x).text) || item(x).text; }).join(' → '));
      });
      // 합동 가이드 문자 — 가이드 한 명당 한 통 (맨 앞)
      Object.keys(JG).forEach(function (k) {
        var g = JG[k], body = EN
          ? 'Hello ' + g.guide + ',\nThis is ' + gn + ', the guide joining you at ' + g.title + ' on ' + fmtD(g.date) + '.\n\n' + (g.rain ? '☔ Rain is forecast, so I would like to move:' : 'Our schedule has changed:') + '\n' + g.lines.join('\n') + '\n\nThe joint tickets / order need to move too — could we arrange it together? Thank you!'
          : '안녕하세요 ' + g.guide + ' 가이드님\n' + fmtD(g.date) + ' ' + g.title + ' 같이 가는 ' + gn + ' 가이드입니다.\n\n' + (g.rain ? '☔ 비 예보로 아래 일정을 옮기려고 합니다.' : '아래 일정이 바뀌었습니다.') + '\n' + g.lines.join('\n') + '\n\n합동 발권·주문도 같이 옮겨야 해서 일정 조율 부탁드립니다. 감사합니다!';
        acts.unshift({ k: 'j:' + k, t: '🤝 ' + g.guide + (EN ? ' (joint guide)' : ' 가이드님 (합동)'), sub: g.phone, phone: g.phone, body: body, joint: true });
        warn.push((g.rain ? '☔ ' : '') + (EN ? 'Joint schedule changed — tell ' + g.guide : '합동 일정 변경 — ' + g.guide + ' 가이드님께 꼭 알려주세요'));
      });
      return { diff: diff, warn: warn, acts: acts, imp: imp };
    }
    function send(reset) {
      var pin = (document.getElementById('epin').value || '').replace(/\D/g, ''), msg = document.getElementById('emsg');
      if (pin.length !== 4) { msg.textContent = (EN ? '⬆ Enter the last 4 digits of your phone first' : '⬆ 먼저 전화번호 뒤 4자리를 넣어주세요'); var pe = document.getElementById('epin'); if (pe) pe.focus(); return; }
      if (reset && !send.ok) { sheet({ title: EN ? 'Go back to the office schedule?' : '원래 일정으로 되돌릴까요?', body: EN ? 'All your saved changes will be cancelled.' : '저장된 변경이 모두 취소되고 회사가 정한 원래 일정으로 돌아갑니다.', ok: EN ? 'Go back' : '되돌리기' }, function (vv) { if (vv) { send.ok = 1; send(true); send.ok = 0; } }); return; }
      if (!reset) { var bad = []; days.forEach(function (dd) { var c = {}; st[dd].forEach(function (x) { var k = mealSlot(item(x).text, x.tm); if (k) c[k] = (c[k] || 0) + 1; }); Object.keys(c).forEach(function (k) { if (c[k] > 1) bad.push(dlabel(dd) + ' ' + (EN ? { b: 'breakfast', l: 'lunch', d: 'dinner' }[k] : { b: '아침', l: '점심', d: '저녁' }[k]) + ' ' + c[k] + (EN ? '' : '곳')); }); });
        if (bad.length) { msg.textContent = (EN ? '❌ Only one restaurant per meal: ' : '❌ 한 끼에 식당은 한 곳만 — ') + bad.join(', ') + (EN ? '. Move one to another day.' : '. 하나를 다른 날로 옮겨주세요.'); return; } }
      var W = reset ? { diff: [], warn: [], acts: [], imp: !!(CHG && CHG.imp) } : diffWarn();
      if (!reset && !W.diff.length) { backOv(ov); return; }
      var body = { act: 'chg', slug: SLUG, pin: pin, ov: reset ? null : { v: 1, days: st, imp: W.imp }, diff: W.diff, warn: W.warn, imp: W.imp };
      if (send.busy) return; send.busy = true; // 저장에 5~10초 — 연달아 누르면 회사에 같은 요청이 여러 통 감 (11/30)
      msg.textContent = EN ? '⏳ Saving… (5–10 sec, please tap only once)' : '⏳ 저장 중… 5~10초 걸립니다. 한 번만 눌러주세요';
      fetch(API, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (j) {
        send.busy = false;
        if (!j.ok) { msg.textContent = j.error === 'pin' ? T.bad : T.fail; return; }
        saveActs(reset ? [] : W.acts);
        closeOv(ov);
        if (W.acts.length || W.warn.length) { try { history.replaceState({}, ''); } catch (e) { } OVS.length = 0; showActs(W.acts, W.warn, true); } else { try { history.back(); } catch (e) { } render(SLUG); }
      }).catch(function () { send.busy = false; msg.textContent = T.fail; });
    }
  }
  // 📅 일정 변경하기 기본 켜짐: 11/13 이후 입국 팀(A안 지침서) + 투어 안 끝남. edit:false 로 끄기, edit:true 로 강제 (대표 11/9 22:35)
  function editOn(D) { if (D.edit === false) return false; if (D.edit === true) return true; var ds = D.days || []; if (!ds.length) return false; var tdy = new Date(); var today = tdy.getFullYear() + '-' + ('0' + (tdy.getMonth() + 1)).slice(-2) + '-' + ('0' + tdy.getDate()).slice(-2); return ds[0].d >= '2026-11-13' && ds[ds.length - 1].d >= today && !D.draft; }
  // 뒤로가기 = 화면 닫기 (지침서 밖으로 나가지 않게, 대표 11/9 22:18)
  var OVS = [];
  function pushOv(ov) { OVS.push(ov); try { history.pushState({ atkov: OVS.length }, ''); } catch (e) { } }
  function closeOv(ov) { var i = OVS.indexOf(ov); if (i >= 0) OVS.splice(i, 1); ov.remove(); document.body.style.overflow = ''; }
  window.addEventListener('popstate', function () { var ov = OVS.pop(); if (ov) { ov.remove(); document.body.style.overflow = ''; if (ov.className.indexOf('acts') >= 0) render(SLUG); } });
  function backOv(ov) { if (OVS.indexOf(ov) >= 0) history.back(); else closeOv(ov); }
  // ───── 적용 후 연락 목록 (체크하면 취소선, 이 휴대폰에 저장) ─────
  function loadActs() { try { return JSON.parse(LS('atk:acts:' + SLUG) || '[]'); } catch (e) { return []; } }
  function saveActs(a) { LS('atk:acts:' + SLUG, a.length ? JSON.stringify(a) : null); }
  function pendingActs() { return loadActs().filter(function (a) { return !a.done; }); }
  function showActs(acts, warn, fresh) {
    var ov = document.createElement('div'); ov.className = 'edit acts'; document.body.appendChild(ov); document.body.style.overflow = 'hidden'; pushOv(ov);
    function draw3() {
      var h = '<div class="eh"><b>' + (fresh ? '✅ ' + (EN ? 'Applied — ' : '적용 완료 — ') : '📨 ') + (EN ? 'Contacts to make' : '연락할 곳') + '</b><button type="button" class="x2" data-a="close3">✕</button></div>';
      if (fresh && (!acts || !acts.length)) h += '<p class="hint">' + (EN ? 'Reported to the office.' : '회사에 보고되었습니다.') + '</p>';
      if (warn && warn.length) h += '<div class="ew">' + warn.map(function (w) { return '⚠️ ' + esc(w); }).join('<br>') + '</div>';
      if (acts && acts.length) h += '<p class="hint">' + (EN ? 'Tap 💬 to send. Tick the box when done.' : '💬 눌러서 보내고, 연락이 끝나면 체크해주세요.') + '</p>';
      (acts || []).forEach(function (a, i) {
        h += '<div class="act' + (a.done ? ' done' : '') + (a.joint ? ' joint' : '') + '"><label class="act-h"><input type="checkbox" data-i="' + i + '"' + (a.done ? ' checked' : '') + '><span><b>' + esc(a.t) + '</b><small>' + esc(a.sub || '') + '</small></span></label>' +
          '<pre class="act-b">' + esc(a.body) + '</pre><a class="btn act-s" href="sms:' + num(a.phone) + '?&body=' + encodeURIComponent(a.body) + '">💬 ' + (EN ? 'Send SMS' : '문자 보내기') + '</a></div>';
      });
      h += '<div class="ef"><button type="button" class="btn apply" data-a="close3">' + (EN ? 'Close' : '닫기') + '</button></div>';
      ov.innerHTML = h;
    }
    draw3();
    ov.addEventListener('change', function (ev) { var cb = ev.target; if (cb.type !== 'checkbox') return; acts[+cb.dataset.i].done = cb.checked; saveActs(acts); draw3(); });
    ov.addEventListener('click', function (ev) { if (ev.target.closest('[data-a="close3"]')) { if (OVS.indexOf(ov) >= 0) history.back(); else { closeOv(ov); render(SLUG); } } });
  }
  document.addEventListener('click', function (ev) { if (ev.target.closest('#openEdit')) { ev.preventDefault(); openEdit(); } });
  // 피켓에 쓸 글자 (화면용 피켓 openSign 과 같은 규칙) — 주소 틀이 없을 때 404.html 이 인쇄용 피켓을 그릴 때 씀
  function signText(D) { var K = (D.links || {}), p = String(K.picket || ''), g = D.guide || {}, tid = String(D.tripId || ''), own = p && p.indexOf('JT|') !== 0 ? p : ''; var pt = !/\/JT\//.test(tid) && (own || /^\s*(?:PT\s*)?\d{6,}[_\s]+\S/.test(tid)); return pt ? { pt: true, name: signName(own || tid) } : { pt: false, name: String(g.eng || g.name || '').toUpperCase() }; }
  window.ATK = { render: render, signText: signText, api: API };
})();
