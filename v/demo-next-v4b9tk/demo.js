/* ARBA Travel Korea — 데이터 배치 변경 시안용 예시 지침서 · 비발디 일정 (2026-12-25)
   새 배치는 /tv2/app.next.js (실제 지침서가 쓰는 /tv2/app.js 는 그대로). 주소에 ?old=1 을 붙이면 지금 배치로 보임
   가짜 자료만 들어 있습니다: 실제 가이드·손님·전화번호·금액·예약 없음.
   v/demo-hq-6khrt1/demo.js 와 같은 방식 — 실제 지침서 화면(/tv2/app.js)과 회사 서버 사이에 서서
   지침서 자료·항공 현황·예약 시간·일정 변경을 이 파일이 대신 답합니다 (이 휴대폰에만 저장).
   화면을 새 디자인(/tv2/arba.css)으로 볼지, 지금 디자인으로 볼지는 주소의 ?skin=old 로 고릅니다. */
(function () {
  var SLUG = 'demo-next-v4b9tk', KEY = 'atkdemo:' + SLUG + ':';
  var realFetch = window.fetch.bind(window);
  function pad(n) { return String(n).padStart(2, '0'); }
  function kstToday() { var t = new Date(Date.now() + 9 * 3600e3); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); }
  function addD(ymd, k) { var p = ymd.split('-'), t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + k)); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); }
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function wd(ymd) { var p = ymd.split('-'); return WD[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]; }
  function md(ymd) { var p = ymd.split('-'); return (+p[1]) + '/' + (+p[2]); }
  function lab(ymd) { return md(ymd) + ' ' + wd(ymd); }
  function dmy(ymd) { var p = ymd.split('-'); return (+p[2]) + ' ' + MO[+p[1] - 1] + ' ' + p[0].slice(2); }
  // The demo tour always runs from yesterday to 3 days from now (Korea time), so "today" is day 2.
  var D0 = addD(kstToday(), -1), DD = [0, 1, 2, 3, 4].map(function (i) { return addD(D0, i); });
  window.ATK_DEMO_DAYS = DD;
  function LSg(k) { try { return JSON.parse(localStorage.getItem(KEY + k) || 'null'); } catch (e) { return null; } }
  function LSs(k, v) { try { if (v == null) localStorage.removeItem(KEY + k); else localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { } }
  function resp(o, ms) { return new Promise(function (r) { setTimeout(function () { r(new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } })); }, ms || 250); }); }

  var WK = ['일', '월', '화', '수', '목', '금', '토'];
  function wk(ymd) { var p = ymd.split('-'); return WK[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]; }
  function labK(ymd) { return md(ymd) + ' ' + wk(ymd); }
  function full(ymd) { return md(ymd) + ' (' + wk(ymd) + ')'; }
  function dataKO() {
    var d = DD;
    return {
      slug: SLUG, tripId: 'SEL/JT/FXP/DEMO', title: 'JT 서울 FXP 5D4N — 비발디 일정 예시', period: dmy(d[0]) + ' – ' + dmy(d[4]), dest: 'Seoul', loc: 'SEL', draft: false, edit: true,
      issued: addD(d[0], -7), pax: { tl: 1, adult: 20, cwb: 2, cnb: 0, inf: 1, total: 24 }, tlName: 'Encik Ahmad (예시 인솔자)', honorific: '',
      greet: { exp: 'many', taxi: true }, viv: { ski: 10, snow: 12 },
      arrival: full(d[0]), departure: full(d[4]),
      guide: { name: '김예시', ko: '김예시', eng: 'KIM YESI', phone: '010-0000-0000' },
      chips: [{ text: '예시 지침서 — 이름·전화번호·예약·금액은 모두 가짜입니다', amber: true }, { text: '손님 7~9번: 소고기 안 드심 — 식당 예약할 때 꼭 전달' }],
      links: {
        wa: 'https://chat.whatsapp.com/DEMO-sample-group-link',
        halal: 'https://arbatravelkorea.github.io/halal/seoul/',
        season: 'https://arbatravelkorea.github.io/season/?r=SEL&d=' + d[0] + '&t=DEMO',
        settle: 'https://arbatravelkorea.github.io/settle/?u=' + encodeURIComponent('https://airtable.com/appDEMO000000000/pagDEMO000000000/form?prefill_TG+Name=recDEMOguide00000&prefill_Trip+Type=JT&prefill_JT+TripID=recDEMOtrip000000') + '&t=DEMO',
        sign: '/v/' + SLUG + '/sign/',
        hint: '왓츠앱 단톡방에는 투어 시작 최소 이틀 전(' + md(addD(d[0], -2)) + '까지) 들어가 인사와 필요한 안내를 해주세요.'
      },
      flights: [
        { no: 'OD820', dir: 'A', ap: 'ICN', date: d[0], time: '05:50', term: 'T1', when: full(d[0]) + ' 05:50 인천 도착', sub: '쿠알라룸푸르 출발 ' + md(addD(d[0], -1)) + ' 22:00 · 바틱에어', pnr: 'DEMO01', airline: 'Batik Air Malaysia (예시)', note: '출구는 도착일에 자동으로 채워집니다.' },
        { no: 'OD821', dir: 'D', ap: 'ICN', date: d[4], time: '06:50', term: 'T1', when: full(d[4]) + ' 06:50 인천 출발', sub: '쿠알라룸푸르 도착 12:30 · 바틱에어 · 공항 도착 03:50까지', pnr: 'DEMO01', airline: 'Batik Air Malaysia (예시)', note: '단체는 출발 3시간 전(03:50)까지 공항 도착. 체크인 카운터는 당일 자동으로 채워집니다.' }
      ],
      hotels: [{ name: '해밀톤 호텔 (이태원)', en: 'Hamilton Hotel Itaewon', booking: 'DEMO-1234', checkin: full(d[0]) + ' 저녁 (19:00쯤)', checkout: full(d[4]) + ' · 4박 (새벽 출발)', breakfast: md(d[1]) + ' · ' + md(d[2]) + ' · ' + md(d[3]) + ' 호텔 조식 (마지막 날은 김밥)', rooms: '트윈 9 · 더블 1 · 트리플 1 = 11실\n인솔자: 싱글 1실', pay: '예시: 체크인 때 가이드님이 법인카드로 결제', address: '서울 용산구 이태원로 179', phone: '02-0000-0000', map: 'https://map.naver.com/p/search/%ED%95%B4%EB%B0%80%ED%86%A4%ED%98%B8%ED%85%94', notes: ['버스는 호텔 앞에 정차만 가능 — 손님만 태우고 내립니다.'] }],
      days: [
        { d: d[0], label: labK(d[0]), summary: '공항 미팅 05:50 → 남이섬 → 딸기체험 → 저녁 → 호텔 체크인',
          items: [
            { tm: '05:50', text: '인천공항 1터미널 미팅 — OD820', x: '피켓 들고 출구 앞 대기 · 인솔자와 인원 확인 (손님 23명 + 인솔자 1명) · 45인승 버스' },
            { tm: '', text: '남이섬', x: '메타세쿼이아길 · 점심 식당에서 생수 인원수대로 구매' },
            { tm: '11:30', text: '점심 — 통나무집 닭갈비', contact: '식당 담당 (예시)', phone: '010-0000-0001', sms: true, note: '문자 예약 · 도착 30분 전에 인원 문자' },
            { tm: '14:30', text: '딸기체험 — 윤기네 유기농 딸기농장' },
            { tm: '18:00', text: '저녁 — 캄풍쿠 (말레이 뷔페)', contact: '식당 담당 (예시)', phone: '010-0000-0002', sms: true, note: '문자 예약' },
            { tm: '', text: '해밀톤 호텔 체크인 (11실)' }],
          meals: { b: { ok: false, txt: '기내식' }, l: { txt: '통나무집' }, d: { txt: '캄풍쿠' } },
          move: '45인승 버스 · 차량번호 예시-0000 (전 일정)', moveSub: '차량비·기사 일비·식대·톨비·주차비는 회사가 직접 결제', stay: '해밀톤 호텔 이태원 (4박)',
          todo: ['체크인 전에 인솔자에게 예약된 방 타입 설명', '내일(비발디) 스키·스노위랜드 현장 신청 받기', '내일 출발 시간 왓츠앱방에 공지'], chips: [{ text: '입장료: 법인카드' }, { text: '생수 1인 1병' }],
          prayPlace: '기도: 남이섬 기도실', moveWho: { contact: '버스 기사님 (예시)', phone: '010-0000-0003', sms: true, nomap: true } },
        { d: d[1], label: labK(d[1]), summary: '비발디파크 (스키 · 스노위랜드) → 서울 저녁',
          items: [
            { tm: '07:15', text: '점심 — 신촌버거 배달 (호텔에서 받아 버스에 싣기)', contact: '신촌버거 (예시)', phone: '010-0000-0010', sms: true, note: '문자 예약 · **08:00 전에 호텔에서 수령**' },
            { tm: '07:30', text: '호텔 출발', x: '로비 집합 07:15 · 출발 전에 날씨 확인' },
            { tm: '', text: '강산스키 — 스키복·헬멧 대여', contact: '강산스키 (예시)', phone: '010-0000-0011', sms: true, nomap: true, callLabel: '전화', note: '스키 손님만 · 법인카드' },
            { tm: '', text: '비발디파크 — 스키 · 스노위랜드', x: '매표소에 **여행사 확인증(종이)** 을 내고 법인카드로 발권 · 15명당 1명 무료 확인' },
            { tm: '15:00', text: '서울로 출발', x: '15:00 이후 출발 · 약 1시간 30분' },
            { tm: '18:30', text: '저녁 — 고려삼계탕', contact: '식당 담당 (예시)', phone: '010-0000-0005', sms: false, note: '전화 예약만 (문자 안 됨) · **최소 하루 전에 예약해야 할랄로 준비 가능**' }],
          meals: { b: { txt: '호텔' }, l: { txt: '신촌버거' }, d: { txt: '고려삼계탕' } },
          move: '45인승 버스 (비발디 왕복)', stay: '해밀톤 호텔 이태원',
          todo: ['현장 신청으로 받은 현금은 투어 뒤 회사로 입금', '내일 출발 시간 왓츠앱방에 공지'], chips: [{ text: '매표소·강산스키: 법인카드 → 입장료로 정산' }, { text: '⛷ 스키 10명 · ☃️ 스노위랜드 12명 (사전 신청)', s: true }] },
        { d: d[2], label: labK(d[2]), summary: '경복궁 · 세종이야기 · 이태원 · 남산타워 · 동대문',
          items: [
            { tm: '09:00', text: '호텔 출발', x: '로비 집합 08:45' },
            { tm: '', text: '경복궁', x: '**Free 한복 체험 2명** (예시) — 경복궁 버스 주차장 옆 한복타운' },
            { tm: '', text: '세종이야기 (광화문)', x: '광화문광장 지하 전시관' },
            { tm: '12:30', text: '점심 — EID 할랄 코리안푸드 (이태원)', contact: '식당 담당 (예시)', phone: '010-0000-0004', sms: true, note: '문자 예약 · **손님 7~9번 소고기 제외**' },
            { tm: '', text: '이태원 · 서울중앙성원', x: '기도·화장실·짧은 쇼핑 (30~40분)' },
            { tm: '', text: '남산타워 — EV버스', x: '단체는 EV버스, 전망대 불포함' },
            { tm: '', text: '동대문 — 두타', x: '건너편 DDP 사진 시간 꼭 주기' },
            { tm: '18:00', text: '저녁 — 채움 한정식', contact: '식당 담당 (예시)', phone: '010-0000-0007', sms: true, note: '문자 예약' }],
          meals: { b: { txt: '호텔' }, l: { txt: 'EID' }, d: { txt: '채움' } },
          move: '45인승 버스', stay: '해밀톤 호텔 이태원',
          todo: ['내일 출발 시간 왓츠앱방에 공지'], chips: [{ text: '입장료: 법인카드' }, { text: '👘 Free 한복 2명', s: true }],
          prayPlace: '기도: 이태원 서울중앙성원' },
        { d: d[3], label: labK(d[3]), summary: '남대문시장 · 성수동 · 명동 → 저녁',
          items: [
            { tm: '', text: '남대문시장', x: '기념품 쇼핑 — 버스는 시장 뒤 단체버스 주차장 하차' },
            { tm: '12:00', text: '점심 — 고삼이 신촌점', contact: '식당 담당 (예시)', phone: '010-0000-0008', sms: true, note: '문자 예약' },
            { tm: '', text: '성수동', x: '자유 시간 1시간 30분, 모이는 장소·시간 먼저 공지' },
            { tm: '', text: '명동', x: '자유 쇼핑 시간' },
            { tm: '18:00', text: '저녁 — 캄풍쿠 (말레이 뷔페)', contact: '식당 담당 (예시)', phone: '010-0000-0002', sms: true, note: '문자 예약' }],
          meals: { b: { txt: '호텔' }, l: { txt: '고삼이' }, d: { txt: '캄풍쿠' } },
          move: '45인승 버스', stay: '해밀톤 호텔 이태원',
          todo: ['내일 새벽 출발 시간 왓츠앱방에 공지 + 버스 기사님께 전달 (공항 03:50까지)', '내일 김밥 배달 문자로 확인'], chips: [{ text: '쇼핑 날 — 쇼핑은 손님 개별 결제' }],
          prayPlace: '기도: 명동 근처 (이동 전에)' },
        { d: d[4], label: labK(d[4]), summary: '새벽 체크아웃 → 인천공항 1터미널 → OD821 06:50',
          items: [
            { tm: '02:45', text: '호텔 체크아웃·출발 (조식 없음)', x: '이태원 → 인천 약 1시간 · 객실에 두고 온 물건 없는지 안내' },
            { tm: '03:50', text: '김밥 나눠드리기 (호텔 조식 대신) — 공항으로 배달', contact: '김밥집 (예시)', phone: '010-0000-0009', sms: true, note: '문자 예약', callLabel: '예약' },
            { tm: '03:50', text: '인천공항 1터미널 도착' },
            { tm: '06:50', text: 'OD821 출발 — 손님이 모두 출국장에 들어가면 종료' }],
          meals: { b: { txt: '김밥', alt: true }, l: { ok: false }, d: { ok: false } },
          move: '45인승 버스 — 호텔 → 공항', todo: ['투어가 끝나면 정산하기에 영수증 올리기'], pray: false }
      ],
      memo: [
        '데이터 배치를 바꾼 모습을 보여드리기 위한 예시 지침서입니다. 내용은 모두 가짜입니다.',
        '식당 변경은 먼저 보고해주시고, 우천·교통 상황에 따른 일정 순서 변경은 현장 판단으로 진행하셔도 됩니다.',
        '식당 예약은 담당자 (예약)(문자) 버튼으로 — 날짜와 인원이 채워진 문자가 열립니다.',
        '법인카드가 안 되는 대중교통은 교통카드로 결제하고, 화면 캡처와 함께 현금(Cash)으로 정산해주세요.'
      ],
      expect: [
        { d: d[0], t: '점심 — 통나무집 (24명)', how: '법인카드', amt: 360000, cat: '식사' },
        { d: d[0], t: '남이섬 입장권', how: '법인카드', amt: 380000, cat: '입장료' },
        { d: d[0], t: '딸기체험 (23명)', how: '법인카드', amt: 276000, cat: '입장료' },
        { d: d[0], t: '호텔 — 해밀톤 (체크인 때 보증금)', how: '법인카드', amt: 3000000, cat: '호텔' },
        { d: d[1], t: '비발디 매표소 — 스키·스노위랜드', how: '법인카드', amt: 790000, cat: '입장료' },
        { d: d[1], t: '강산스키 — 스키복·헬멧', how: '법인카드', amt: 440000, cat: '입장료' },
        { d: d[1], t: '점심 — 신촌버거', how: '법인카드', amt: 240000, cat: '식사' },
        { d: d[2], t: '남산 EV버스', how: '교통카드', amt: 28800, cat: '교통' },
        { d: d[4], t: '김밥 배달', how: '법인카드', amt: 116000, cat: '식사' }
      ],
      company: { name: '아르바트래블코리아 (예시 연락처)', phone: '010-0000-0000' },
      corp4: ['0000']
    };
  }
  function isEN() { return /[?&]lang=en(&|$)/.test(location.search); }
  // ?pt=1 → 프라이빗 팀처럼 보이게 (공항 피켓에 손님 이름이 나오는지 확인용, 이름은 가짜)
  function data() { var d = isEN() ? dataEN() : dataKO(); if (/[?&]pt=1(&|$)/.test(location.search)) { d.tripId = '20260101000000000_Puan Contoh binti Ali'; d.title = (isEN() ? 'Private tour sample' : '프라이빗 예시') + ' — 비발디 일정'; } return d; }

  function dataEN() {
    var d = DD;
    return {
      slug: SLUG, tripId: 'DEMO/JT/STD/HQ', title: 'JT Seoul Standard 5D4N — DEMO', period: dmy(d[0]) + ' – ' + dmy(d[4]), dest: 'Seoul', loc: 'SEL', draft: false, edit: true,
      issued: addD(d[0], -7), pax: { tl: 1, adult: 20, cwb: 2, cnb: 0, inf: 1, total: 24 }, tlName: 'Encik Ahmad Demo (sample tour leader)', honorific: '',
      greet: { exp: 'many', taxi: true },
      arrival: dmy(d[0]) + ' (' + wd(d[0]) + ')', departure: dmy(d[4]) + ' (' + wd(d[4]) + ')',
      guide: { name: 'Demo Guide', ko: 'Demo Guide', eng: 'DEMO', phone: '010-0000-0000' },
      chips: [{ text: 'DEMO — every name, phone number, booking and amount on this page is made up', amber: true }, { text: 'Guests #7~9: no beef — tell each restaurant when booking' }],
      links: {
        wa: 'https://chat.whatsapp.com/DEMO-sample-group-link',
        halal: 'https://arbatravelkorea.github.io/halal/seoul/',
        season: 'https://arbatravelkorea.github.io/season/?r=SEL&d=' + d[0] + '&t=DEMO',
        settle: 'https://arbatravelkorea.github.io/settle/?u=' + encodeURIComponent('https://airtable.com/appDEMO000000000/pagDEMO000000000/form?prefill_TG+Name=recDEMOguide00000&prefill_Trip+Type=JT&prefill_JT+TripID=recDEMOtrip000000') + '&t=DEMO',
        sign: '/v/' + SLUG + '/sign/',
        hint: 'Please join the WhatsApp group at least two days before the tour (by ' + md(addD(d[0], -2)) + ') to greet the guests and share key information.'
      },
      flights: [
        { no: 'OD820', dir: 'A', ap: 'ICN', date: d[0], time: '05:50', term: 'T1', when: md(d[0]) + ' (' + wd(d[0]) + ') 05:50 arrive Incheon', sub: 'Depart KUL ' + md(addD(d[0], -1)) + ' 22:00 · Batik Air', pnr: 'DEMO01', airline: 'Batik Air Malaysia (sample)', note: 'The exit gate is filled in automatically on arrival day.' },
        { no: 'OD821', dir: 'D', ap: 'ICN', date: d[4], time: '06:50', term: 'T1', when: md(d[4]) + ' (' + wd(d[4]) + ') 06:50 depart Incheon', sub: 'Arrive KUL 12:30 · Batik Air · at airport by 03:50', pnr: 'DEMO01', airline: 'Batik Air Malaysia (sample)', note: 'Groups must be at the airport 3 hours before departure (03:50). The check-in counter is filled in on the day.' }
      ],
      hotels: [{ name: 'Hamilton Hotel (Itaewon)', en: 'Hamilton Hotel Itaewon', booking: 'DEMO-1234', checkin: dmy(d[0]) + ' (' + wd(d[0]) + ') evening (around 19:00)', checkout: dmy(d[4]) + ' (' + wd(d[4]) + ') · 4 nights (early departure)', breakfast: md(d[1]) + ' · ' + md(d[2]) + ' · ' + md(d[3]) + ' hotel breakfast (last day: gimbap)', rooms: '9 twin · 1 double · 1 triple = 11 rooms\nTL: 1 single room', pay: 'Sample: guide pays with the company card at check-in', address: '179 Itaewon-ro, Yongsan-gu, Seoul', phone: '02-0000-0000', map: 'https://map.naver.com/p/search/%ED%95%B4%EB%B0%80%ED%86%A4%ED%98%B8%ED%85%94', notes: ['Bus stops in front of the hotel — pick-up and drop-off only.'] }],
      days: [
        { d: d[0], label: lab(d[0]), summary: 'Airport meeting 05:50 → Nami Island → Starfield Library (COEX) → Dinner → Hotel check-in',
          items: [
            { tm: '05:50', text: 'Incheon Airport T1 meeting — OD820 (check the exit in the flight box above)', x: 'Wait at the exit with the meeting board · count heads with the tour leader (23 guests + 1 TL) · 45-seat bus' },
            { tm: '', text: 'Nami Island', x: 'Metasequoia Lane · buy water for everyone at the lunch restaurant' },
            { tm: '11:30', text: 'Lunch — Tongnamujip Dakgalbi', contact: 'Restaurant (sample)', phone: '010-0000-0001', sms: true, note: 'Book by SMS · text the headcount 30 min before arrival' },
            { tm: '', text: 'Starfield Library · COEX', x: 'COEX Mall basement' },
            { tm: '18:00', text: 'Dinner — Kampungku (Malay buffet)', contact: 'Restaurant (sample)', phone: '010-0000-0002', sms: true, note: 'Book by SMS' },
            { tm: '', text: 'Hamilton Hotel check-in (11 rooms)' }],
          meals: { b: { ok: false, txt: 'In-flight' }, l: { txt: 'Tongnamujip' }, d: { txt: 'Kampungku' } },
          move: '45-seat bus · plate DEMO-0000 (whole tour)', moveSub: 'Bus, driver, tolls and parking are paid by the company', stay: 'Hamilton Hotel Itaewon (4 nights)',
          todo: ['Explain the room types before check-in', 'Post tomorrow\'s departure time in the WhatsApp group'], chips: [{ text: 'Entrance fees: company card' }, { text: 'Water 1 bottle each' }],
          prayPlace: 'Prayer: Nami Island prayer room', moveWho: { contact: 'Bus driver (sample)', phone: '010-0000-0003', sms: true, nomap: true } },
        { d: d[1], label: lab(d[1]), summary: 'Gyeongbokgung · Story of King Sejong · Itaewon · N Seoul Tower · Dongdaemun',
          items: [
            { tm: '09:00', text: 'Depart hotel', x: 'Lobby 08:45' },
            { tm: '', text: 'Gyeongbokgung Palace', x: '**Free hanbok experience 2 pax** (sample) — hanbok shop next to the palace bus parking' },
            { tm: '', text: 'Story of King Sejong (Gwanghwamun)', x: 'Underground exhibition at Gwanghwamun Square' },
            { tm: '12:30', text: 'Lunch — EID Halal Korean Food (Itaewon)', contact: 'Restaurant (sample)', phone: '010-0000-0004', sms: true, note: 'Book by SMS · **guests #7~9 no beef**' },
            { tm: '', text: 'Itaewon · Seoul Central Mosque', x: 'Prayer, toilet, short shopping (30–40 min)' },
            { tm: '', text: 'N Seoul Tower — EV bus', x: 'EV bus, observatory not included' },
            { tm: '', text: 'Dongdaemun — Doota', x: 'Photos at DDP across the road' },
            { tm: '18:00', text: 'Dinner — Korea Samgyetang', contact: 'Restaurant (sample)', phone: '010-0000-0005', sms: false, note: 'Phone booking only · **book at least one day ahead**' }],
          meals: { b: { txt: 'Hotel' }, l: { txt: 'EID' }, d: { txt: 'Korea Samgyetang' } },
          move: '45-seat bus', stay: 'Hamilton Hotel Itaewon',
          todo: ['Tomorrow is Everland: check the weather forecast', 'Post tomorrow\'s departure time in WhatsApp'], chips: [{ text: 'Entrance fees: company card' }, { text: '👘 Free hanbok 2 pax', s: true }],
          prayPlace: 'Prayer: Seoul Central Mosque, Itaewon' },
        { d: d[2], label: lab(d[2]), summary: 'Everland theme park → dinner Chaeum',
          items: [
            { tm: '08:30', text: 'Depart hotel for Everland', x: 'Check the weather first' },
            { tm: '', text: 'Everland (Yongin)', x: 'Free time in the park · meeting point and time announced at the gate' },
            { tm: '12:30', text: 'Lunch — Everland halal-friendly restaurant', contact: 'Restaurant (sample)', phone: '010-0000-0006', sms: true, note: 'Book by SMS' },
            { tm: '18:00', text: 'Dinner — Chaeum Korean set menu', contact: 'Restaurant (sample)', phone: '010-0000-0007', sms: true, note: 'Book by SMS · tell them #7~9 no beef' }],
          meals: { b: { txt: 'Hotel' }, l: { txt: 'Everland' }, d: { txt: 'Chaeum' } },
          move: '45-seat bus (Everland round trip)', stay: 'Hamilton Hotel Itaewon',
          todo: ['Post tomorrow\'s departure time in WhatsApp'], chips: [{ text: 'Tickets: company card → settle as entrance fee' }],
          prayPlace: 'Prayer: Everland prayer room (check at the information desk)' },
        { d: d[3], label: lab(d[3]), summary: 'Namdaemun Market · Seongsu-dong · Myeongdong → dinner',
          items: [
            { tm: '', text: 'Namdaemun Market', x: 'Souvenirs — bus parking behind the market' },
            { tm: '12:00', text: 'Lunch — Gosami Sinchon', contact: 'Restaurant (sample)', phone: '010-0000-0008', sms: true, note: 'Book by SMS' },
            { tm: '', text: 'Seongsu-dong', x: 'Pop-up and café street — about 1h30 free time' },
            { tm: '', text: 'Myeongdong', x: 'Free shopping time' },
            { tm: '18:00', text: 'Dinner — Kampungku (Malay buffet)', contact: 'Restaurant (sample)', phone: '010-0000-0002', sms: true, note: 'Book by SMS' }],
          meals: { b: { txt: 'Hotel' }, l: { txt: 'Gosami' }, d: { txt: 'Kampungku' } },
          move: '45-seat bus', stay: 'Hamilton Hotel Itaewon',
          todo: ['Post tomorrow\'s early departure in WhatsApp + tell the bus driver (airport by 03:50)', 'Confirm tomorrow\'s gimbap delivery by SMS'], chips: [{ text: 'Shopping day — guests pay their own shopping' }],
          prayPlace: 'Prayer: near Myeongdong (before moving)' },
        { d: d[4], label: lab(d[4]), summary: 'Early check-out → Incheon Airport T1 → OD821 06:50',
          items: [
            { tm: '02:45', text: 'Hotel check-out & departure (no breakfast)', x: 'Itaewon → Incheon about 1 hour · remind guests to check their rooms' },
            { tm: '03:50', text: 'Hand out gimbap (instead of hotel breakfast) — delivered to the airport', contact: 'Gimbap shop (sample)', phone: '010-0000-0009', sms: true, note: 'Book by SMS', callLabel: 'Book' },
            { tm: '03:50', text: 'Arrive Incheon Airport T1 — check-in counter in the flight box above' },
            { tm: '06:50', text: 'OD821 departs — finish after all guests have entered departures' }],
          meals: { b: { txt: 'Gimbap', alt: true }, l: { ok: false }, d: { ok: false } },
          move: '45-seat bus — hotel → airport', todo: ['After the tour, upload receipts in Settle expenses'], pray: false }
      ],
      memo: [
        'This is a DEMO voucher made for ARBA HQ. Guides receive the same screen with their real team data.',
        'Please report restaurant changes first; changing the order because of rain or traffic is your call on site.',
        'Book restaurants with the (Book) (SMS) buttons — the text opens with the date and headcount filled in.',
        'Pay public transport that does not take the company card with your transit card and settle it as Cash with a screenshot.'
      ],
      expect: [
        { d: d[0], t: 'Lunch — Tongnamujip (24 pax)', how: 'company card', amt: 360000, cat: '식사' },
        { d: d[0], t: 'Water 1 bottle each', how: 'company card', amt: 24000, cat: '식사' },
        { d: d[0], t: 'Nami Island tickets', how: 'company card', amt: 380000, cat: '입장료' },
        { d: d[0], t: 'Hotel — Hamilton (deposit at check-in)', how: 'company card', amt: 3000000, cat: '호텔' },
        { d: d[1], t: 'Hanbok 2 pax', how: 'company card', amt: 26000, cat: '입장료' },
        { d: d[1], t: 'N Seoul Tower EV bus', how: 'transit card', amt: 28800, cat: '교통' },
        { d: d[2], t: 'Everland tickets', how: 'company card', amt: 1200000, cat: '입장료' },
        { d: d[4], t: 'Gimbap delivery', how: 'company card', amt: 116000, cat: '식사' }
      ],
      company: { name: 'ARBA Travel Korea (demo contact)', phone: '010-0000-0000' },
      corp4: ['0000']
    };
  }

  function flightFake(key) { // key = NO|YYYYMMDD|A/D|HHMM
    var p = key.split('|'), arr = p[2] === 'A', hm = new Date(Date.now() + 9 * 3600e3), now = pad(hm.getUTCHours()) + ':' + pad(hm.getUTCMinutes());
    if (arr) return { ok: true, found: true, dir: 'A', flight: p[0], scheduled: '05:50', estimated: '06:25', delayMin: 35, status: 'delay', remark: 'DEMO', terminal: 'T1', exit: 'B', belt: '12', fetchedAt: now };
    return { ok: true, found: true, dir: 'D', flight: p[0], scheduled: '06:50', estimated: '06:50', delayMin: 0, status: 'sched', remark: 'DEMO', terminal: 'T1', counter: 'H 1-12', fetchedAt: now };
  }

  window.fetch = function (u, o) {
    var url = String((u && u.url) || u);
    if (url.indexOf('script.google.com') < 0) return realFetch(u, o);
    if (o && /post/i.test(o.method || '')) {
      var b = {}; try { b = JSON.parse(o.body); } catch (e) { }
      if (b.act === 'rcread') { b.slug = 'demo-k7p2qx'; return realFetch(u, { method: 'POST', body: JSON.stringify(b), signal: o.signal }); }
      if (b.act === 'rt') { var rt = LSg('rt') || {}; if (b.tm) rt[b.r] = b.tm; else delete rt[b.r]; LSs('rt', rt); return resp({ ok: true }); }
      if (b.act === 'chg') {
        var ov = b.ov || null; if (ov) { ov.at = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' '); ov.by = 'Demo Guide'; }
        LSs('chg', ov);
        setTimeout(function () { if (isEN()) demoNote('Schedule change saved — demo only', 'On a real voucher this change now goes to the ATK office as a one-tap approval message (Telegram). After approval, the company schedule sheet updates by itself. In this demo nothing was sent; the change is kept only on this phone.\n\nTo undo: open Change schedule again and reset.'); else demoNote('일정 변경 저장 — 예시라서 보내지 않았어요', '실제 지침서에서는 이 변경이 회사로 가서 승인 버튼으로 확인됩니다. 예시에서는 아무것도 보내지 않았고, 변경 내용은 이 휴대폰에만 남습니다.\n\n되돌리려면 일정 변경하기를 다시 열어 처음으로 돌리세요.'); }, 900);
        return resp({ ok: true, preview: true }, 1200);
      }
      return resp({ ok: false, error: 'act' });
    }
    var q = url.split('?')[1] || '', P = new URLSearchParams(q);
    if (P.get('flights')) return resp({ ok: true, list: P.get('flights').split('~').map(flightFake) }, 600);
    if (P.get('v')) return resp({ ok: true, data: data(), chg: LSg('chg'), rt: LSg('rt') || {}, gexp: { n: 12, exp: 'many' }, own: true });
    return resp({ ok: false, error: 'demo' });
  };

  // ---------- demo notes instead of leaving the page ----------
  function demoNote(title, body, extra) {
    var o = document.createElement('div'); o.className = 'demo-ov';
    o.innerHTML = '<div class="demo-box"><b class="demo-t"></b><p class="demo-b"></p>' + (extra || '') + '<button type="button" class="demo-x">' + (isEN() ? 'OK' : '확인') + '</button></div>';
    o.querySelector('.demo-t').textContent = title; o.querySelector('.demo-b').textContent = body;
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('.demo-x')) o.remove(); });
    document.body.appendChild(o);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^(tel|sms):/.test(h) && !/^(tel|sms):0(100000|200000)/.test(h)) { ev.preventDefault(); ev.stopImmediatePropagation(); demoNote(isEN() ? 'Not dialled — demo only' : '연결하지 않았어요 — 예시', isEN() ? 'On a real voucher this opens a call or a text to the real place.' : '실제 지침서에서는 이 버튼이 실제 업체(딸기농장 등)로 전화·문자를 엽니다. 예시에서는 연결하지 않습니다.'); return; }
    if (/chat\.whatsapp\.com\//.test(h)) { ev.preventDefault(); ev.stopImmediatePropagation(); if (isEN()) demoNote('WhatsApp group — demo only', 'On a real voucher this opens the invite link to the guests\' WhatsApp group, so the guide can join before the tour. Next, the guide taps "Send greeting" and the phone\'s share screen opens with a ready-made greeting.'); else demoNote('왓츠앱 단톡방 — 예시', '실제 지침서에서는 손님 왓츠앱 단톡방 초대 링크가 열립니다. 그다음 「인사 보내기」를 누르면 준비된 인사말이 열립니다.'); return; }
    if (/airtable\.com\//.test(h)) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      var f = ''; try { var qs = new URL(h).searchParams, rows = []; qs.forEach(function (v, k) { if (/^prefill_/.test(k)) rows.push('<li><b>' + esc(k.replace(/^prefill_/, '').replace(/\+/g, ' ')) + ':</b> ' + esc(v) + '</li>'); }); if (rows.length) f = '<ul class="demo-l">' + rows.join('') + '</ul>'; } catch (e) { }
      if (isEN()) demoNote('HQ expense form — demo only', 'On a real voucher this opens HQ\'s TG Expenses form in Airtable with these fields already filled in. The guide only attaches the receipt photos and presses Submit. In this demo nothing was opened or sent.', f); else demoNote('본사 정산 양식 — 예시', '실제 지침서에서는 본사 에어테이블 정산 양식이 아래 내용이 채워진 채로 열립니다. 예시에서는 아무것도 열리거나 보내지지 않았습니다.', f); return;
    }
    // 「지금 배치」의 비발디 버튼: 실제 안내 페이지를 예시 슬러그 없이 엶 (예시 숫자가 회사 서버로 가지 않게). 새 배치는 /vivaldi/next/ 로 감
    if (/^\/vivaldi\/\?/.test(h)) { ev.preventDefault(); ev.stopImmediatePropagation(); location.href = '/vivaldi/?d=' + encodeURIComponent(new URLSearchParams(h.split('?')[1] || '').get('d') || ''); return; }
    if (/pf\.kakao\.com/.test(h)) { ev.preventDefault(); ev.stopImmediatePropagation(); demoNote(isEN() ? 'Company chat — demo only' : '회사 채팅 — 예시', isEN() ? 'On a real voucher this opens the ATK office chat.' : '실제 지침서에서는 회사 비즈카톡 채팅이 열립니다.'); return; }
  }, true);

  // ---------- demo banner ----------
  function banner() {
    if (document.getElementById('demoBar')) return;
    var P = new URLSearchParams(location.search), cur = P.get('today') || '', en = isEN(), old = P.get('old') === '1';
    function href(set) { var q = new URLSearchParams(location.search); Object.keys(set).forEach(function (k) { if (set[k]) q.set(k, set[k]); else q.delete(k); }); var x = q.toString(); return location.pathname + (x ? '?' + x : ''); }
    function lk(set, lbl, on) { return '<a href="' + href(set) + '"' + (on ? ' class="on"' : '') + '>' + lbl + '</a>'; }
    var b = document.createElement('div'); b.id = 'demoBar';
    b.innerHTML = '<b>' + (en ? 'DRAFT' : '시안') + '</b>' + (en ? 'Layout test voucher. Sample data only.' : '데이터 배치 테스트 지침서 — 자료는 가짜입니다. 「비발디 진행 방법」을 누르면 글을 줄인 시안이 열립니다.') +
      '<div class="demo-days"><span>' + (en ? 'Layout' : '배치') + '</span>' + lk({ old: '' }, en ? 'New' : '새 배치', !old) + lk({ old: '1' }, en ? 'Current' : '지금 배치', old) + '</div>' +
      '<div class="demo-days"><span>' + (en ? 'View as' : '시점') + '</span>' + lk({ today: addD(D0, -3) }, en ? 'Before' : '투어 전', cur === addD(D0, -3)) + lk({ today: D0 }, en ? 'Arrival day' : '도착일', cur === D0) + lk({ today: '' }, en ? 'Vivaldi day' : '비발디 날', !cur) + lk({ today: addD(D0, 4) }, en ? 'Departure day' : '출국일', cur === addD(D0, 4)) + lk({ today: addD(D0, 6) }, en ? 'After' : '투어 후', cur === addD(D0, 6)) + '</div>';
    document.body.insertBefore(b, document.body.firstChild);
  }
  var st = document.createElement('style');
  st.textContent = '#demoBar{background:#1B1B1B;color:#fff;font:600 13px/1.5 Pretendard,system-ui,sans-serif;padding:12px 16px;text-align:center}#demoBar b{background:#F7C518;color:#1B1B1B;border-radius:999px;padding:2px 10px;margin-right:8px}' +
    '.demo-days{margin-top:8px;display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap}.demo-days span{opacity:.7;font-weight:500;margin-right:2px}.demo-days a{color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:5px 12px;text-decoration:none;font-weight:600}.demo-days a.on{background:#fff;color:#1C1716}' +
    '.demo-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:18px}.demo-box{background:#fff;color:#1C1716;border-radius:14px;max-width:420px;width:100%;padding:18px;font:15px/1.5 Pretendard,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.3)}' +
    '.demo-t{display:block;font-size:17px;margin-bottom:6px}.demo-b{white-space:pre-line;margin:0 0 10px}.demo-l{margin:0 0 12px;padding-left:18px;font-size:13.5px;word-break:break-all}.demo-x{width:100%;min-height:48px;border:0;border-radius:999px;background:#F7C518;color:#1B1B1B;font:700 16px Pretendard,system-ui,sans-serif}';
  document.head.appendChild(st);
  if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
})();
