/* ARBA Travel Korea — DEMO tour voucher for ARBA HQ (2026-12-20)
   Sample data only: no real guide, guest, phone, price or booking.
   This file stands between the real voucher screen (/tv2/app.js) and the company server:
   - voucher data, live flight status, booking times and schedule changes are answered here (saved only on this phone)
   - receipt photos are read for real by the company's receipt reader (nothing is stored there)
   - links that would reach WhatsApp groups or HQ's Airtable form show what would happen instead */
(function () {
  var SLUG = 'demo-hq-6khrt1', KEY = 'atkdemo:' + SLUG + ':';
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

  function data() {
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
      hotels: [{ name: '해밀톤 호텔 (이태원)', en: 'Hamilton Hotel Itaewon', booking: 'DEMO-1234', checkin: dmy(d[0]) + ' (' + wd(d[0]) + ') evening (around 19:00)', checkout: dmy(d[4]) + ' (' + wd(d[4]) + ') · 4 nights (early departure)', breakfast: md(d[1]) + ' · ' + md(d[2]) + ' · ' + md(d[3]) + ' hotel breakfast (last day: gimbap)', rooms: '9 twin · 1 double · 1 triple = 11 rooms\nTL: 1 single room', pay: 'Sample: guide pays with the company card at check-in', address: '179 Itaewon-ro, Yongsan-gu, Seoul', phone: '02-0000-0000', map: 'https://map.naver.com/p/search/%ED%95%B4%EB%B0%80%ED%86%A4%ED%98%B8%ED%85%94', notes: ['Bus stops in front of the hotel — pick-up and drop-off only.'] }],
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
            { tm: '12:30', text: 'Lunch — EID Halal Korean Food (Itaewon)', contact: 'Restaurant (sample)', phone: '010-0000-0004', sms: true, note: 'Book by SMS · **guests #7~9 no beef**', place: 'EID 할랄 코리안푸드 이태원' },
            { tm: '', text: 'Itaewon · Seoul Central Mosque', x: 'Prayer, toilet, short shopping (30–40 min)' },
            { tm: '', text: 'N Seoul Tower — EV bus', x: 'EV bus, observatory not included' },
            { tm: '', text: 'Dongdaemun — Doota', x: 'Photos at DDP across the road' },
            { tm: '18:00', text: 'Dinner — Korea Samgyetang', contact: 'Restaurant (sample)', phone: '010-0000-0005', sms: false, note: 'Phone booking only · **book at least one day ahead**' }],
          meals: { b: { txt: 'Hotel' }, l: { txt: 'EID' }, d: { txt: 'Korea Samgyetang' } },
          move: '45-seat bus', stay: 'Hamilton Hotel Itaewon',
          todo: ['Tomorrow: confirm the lunch booking for Nami-ro restaurant', 'Post tomorrow\'s departure time in WhatsApp'], chips: [{ text: 'Entrance fees: company card' }, { text: '👘 Free hanbok 2 pax', s: true }],
          prayPlace: 'Prayer: Seoul Central Mosque, Itaewon' },
        { d: d[2], label: lab(d[2]), summary: 'Everland theme park → dinner Chaeum',
          items: [
            { tm: '08:30', text: 'Depart hotel for Everland', x: 'Check the weather first' },
            { tm: '', text: 'Everland (Yongin)', x: 'Free time in the park · meeting point and time announced at the gate' },
            { tm: '12:30', text: 'Lunch — Everland halal-friendly restaurant', contact: 'Restaurant (sample)', phone: '010-0000-0006', sms: true, note: 'Book by SMS' },
            { tm: '18:00', text: 'Dinner — Chaeum Korean set menu', contact: 'Restaurant (sample)', phone: '010-0000-0007', sms: true, note: 'Book by SMS · tell them #7~9 no beef', place: '채움 한정식' }],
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
        setTimeout(function () { demoNote('Schedule change saved — demo only', 'On a real voucher this change now goes to the ATK office as a one-tap approval message (Telegram). After approval, the company schedule sheet updates by itself. In this demo nothing was sent; the change is kept only on this phone.\n\nTo undo: open Change schedule again and reset.'); }, 900);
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
    o.innerHTML = '<div class="demo-box"><b class="demo-t"></b><p class="demo-b"></p>' + (extra || '') + '<button type="button" class="demo-x">OK</button></div>';
    o.querySelector('.demo-t').textContent = title; o.querySelector('.demo-b').textContent = body;
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('.demo-x')) o.remove(); });
    document.body.appendChild(o);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/chat\.whatsapp\.com\//.test(h)) { ev.preventDefault(); ev.stopImmediatePropagation(); demoNote('WhatsApp group — demo only', 'On a real voucher this opens the invite link to the guests\' WhatsApp group, so the guide can join before the tour. Next, the guide taps "Send greeting" and the phone\'s share screen opens with a ready-made greeting.'); return; }
    if (/airtable\.com\//.test(h)) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      var f = ''; try { var qs = new URL(h).searchParams, rows = []; qs.forEach(function (v, k) { if (/^prefill_/.test(k)) rows.push('<li><b>' + esc(k.replace(/^prefill_/, '').replace(/\+/g, ' ')) + ':</b> ' + esc(v) + '</li>'); }); if (rows.length) f = '<ul class="demo-l">' + rows.join('') + '</ul>'; } catch (e) { }
      demoNote('HQ expense form — demo only', 'On a real voucher this opens HQ\'s TG Expenses form in Airtable with these fields already filled in. The guide only attaches the receipt photos and presses Submit. In this demo nothing was opened or sent.', f); return;
    }
    if (/pf\.kakao\.com/.test(h)) { ev.preventDefault(); ev.stopImmediatePropagation(); demoNote('Company chat — demo only', 'On a real voucher this opens the ATK office chat.'); return; }
  }, true);

  // ---------- demo banner ----------
  function banner() {
    if (document.getElementById('demoBar')) return;
    var P = new URLSearchParams(location.search), cur = P.get('today') || '', en = P.get('lang') === 'en';
    function lk(t, lbl) { var q = new URLSearchParams(location.search); if (t) q.set('today', t); else q.delete('today'); q.set('lang', 'en'); return '<a href="?' + q.toString() + '"' + ((t || '') === cur ? ' class="on"' : '') + '>' + lbl + '</a>'; }
    var b = document.createElement('div'); b.id = 'demoBar';
    b.innerHTML = '<b>DEMO</b> Sample data only. Nothing you tap here contacts anyone or changes company records.' +
      '<div class="demo-days">View as: ' + lk(addD(D0, -3), 'Before the tour') + lk('', 'Today (day 2)') + lk(addD(D0, 6), 'After the tour') + '</div>' +
      '<div class="demo-days"><a href="/v/' + SLUG + '/tl/" target="_blank" rel="noopener">Tour leader\'s page ›</a>' + (en ? '' : '') + '</div>';
    document.body.insertBefore(b, document.body.firstChild);
  }
  var st = document.createElement('style');
  st.textContent = '#demoBar{background:#1C1716;color:#fff;font:600 13px/1.45 Pretendard,system-ui,sans-serif;padding:10px 14px;text-align:center}#demoBar b{background:#ECAC1B;color:#1C1716;border-radius:6px;padding:1px 7px;margin-right:6px}' +
    '.demo-days{margin-top:6px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.demo-days a{color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:3px 10px;text-decoration:none;font-weight:600}.demo-days a.on{background:#fff;color:#1C1716}' +
    '.demo-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:18px}.demo-box{background:#fff;color:#1C1716;border-radius:14px;max-width:420px;width:100%;padding:18px;font:15px/1.5 Pretendard,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.3)}' +
    '.demo-t{display:block;font-size:17px;margin-bottom:6px}.demo-b{white-space:pre-line;margin:0 0 10px}.demo-l{margin:0 0 12px;padding-left:18px;font-size:13.5px;word-break:break-all}.demo-x{width:100%;min-height:44px;border:0;border-radius:10px;background:#BE1E2D;color:#fff;font:700 16px Pretendard,system-ui,sans-serif}';
  document.head.appendChild(st);
  if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
})();
