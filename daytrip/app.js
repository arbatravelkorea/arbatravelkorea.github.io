// Day trips (/daytrip). One trip or one transfer, the date and the number of people, then WhatsApp.
// The price sum and the plan link are the same as on /car (tools/car_base.html: recommended, price, ride; car/index.html: gPack).
// The WhatsApp message carries the same plan link and total line as /car, so the price check reads it the same way.
// Values come from window.DT, written by tools/gen_daytrip.py from tools/car_prices.json and tools/daytrips.json. Do not type prices here.
(() => {
'use strict';
const D = window.DT; if (!D) return;
const T = D.t, $ = id => document.getElementById(id);
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RM = n => 'RM ' + n.toLocaleString('en-US'), won = n => '₩' + Math.round(n).toLocaleString('en-US'), rmN = n => Math.round(n / D.fx);
const KEY = 'arbaDaytrip';
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
const save = o => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(saved(), o))); } catch (e) {} };
const day = s => new Date(s + 'T00:00:00');
const dm = s => { const d = day(s); return d.getDate() + ' ' + T.mon[d.getMonth()]; };
// We need 3 days to find the driver and receive the payment. Korea time, the same as /car
const firstDay = () => new Date(Date.now() + 9 * 36e5 + 3 * 864e5).toISOString().slice(0, 10);
const ask = text => 'https://wa.me/' + D.wa + '?text=' + encodeURIComponent(text);

// Is the ski resort open on that day? The same answers as gSki() on /car: yes, no, or ask (not announced yet). Dates: /season/live.js
function ski(id, date) {
  const L = ((window.LIVE || {}).ski || {})[id]; if (!L) return {st: 'ask', txt: T.skiAsk};
  const win = fmt(T.to, {a: dm(L.from), b: dm(L.to)}); if (!date) return {st: 'ask', txt: fmt(T.skiSeason, {win})};
  const m = date.slice(5), winter = m >= '12-10' || m <= '02-25', on = T.wd[day(date).getDay()] + ' ' + dm(date);
  if (date >= L.from && date <= L.to) return L.open === false ? {st: 'ask', txt: fmt(T.skiShut, {name: L.name})} : {st: 'yes', txt: fmt(T.skiYes, {on}) + ' ' + fmt(L.sure ? T.skiSeason : T.skiSeasonOpen, {win})};
  if (date > L.to && (winter || (!L.sure && m <= '03-20' && date.slice(0, 4) === L.to.slice(0, 4)))) return {st: 'ask', txt: T.skiLater};
  return {st: 'no', txt: fmt(T.skiNo, {on}) + ' ' + fmt(T.skiSeason, {win})};
}

// ---------- the list ----------
if (D.kind === 'list') {
  const tabs = [...document.querySelectorAll('.tabs button')], ids = tabs.map(b => b.dataset.city);
  const show = id => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.city === id)); document.querySelectorAll('.city').forEach(s => { s.hidden = s.id !== id; }); save({c: id}); };
  const want = location.hash.slice(1);
  show(ids.includes(want) ? want : ids.includes(saved().c) ? saved().c : ids[0]);
  tabs.forEach(b => b.addEventListener('click', () => { show(b.dataset.city); try { history.replaceState(null, '', '#' + b.dataset.city); } catch (e) {} }));
  // A ski trip is on the list only while a day of its season can still be booked
  document.querySelectorAll('[data-ski]').forEach(a => { const L = ((window.LIVE || {}).ski || {})[a.dataset.ski], tag = a.querySelector('.season'); if (!L) return;
    if (firstDay() > L.to) { a.closest('li').hidden = true; return; }
    tag.textContent = fmt(firstDay() < L.from ? T.opens : T.until, {d: dm(firstDay() < L.from ? L.from : L.to)}); tag.hidden = false; });
  return;
}

// ---------- one trip or one transfer ----------
const MAX = 42, inD = $('date'), inP = $('ppl');
let P = Math.max(1, Math.min(MAX, Math.round(+saved().p) || 4)), date = saved().d >= firstDay() ? saved().d : '';
inD.min = firstDay(); inD.value = date; inP.value = P;

// Which vehicle for a day trip: 1-6 Staria, 7-13 Solati, 14-18 County, 19-42 coach (recommended() on /car)
function vehicle(p) { let r = null; for (const v of D.veh) { if (p >= v.from && p <= v.max) r = v; } return r || D.veh.find(v => p >= v.min && p <= v.max) || null; }
// A one-way ride: call vans up to 10 people (5 to a van, a second van costs `more`), then the cheapest big vehicle that seats the group (ride() and price() on /car)
function sum(p) {
  if (D.kind === 'trip') { const v = vehicle(p), a = v ? D.p[v.id] : null; return {v, amt: a == null ? null : a}; }
  const m = D.more || D.rate;
  if (p <= 2 * D.seats) { const n = Math.ceil(p / D.seats); return {n, amt: D.rate + m * (n - 1)}; }
  const B = D.big || {}, c = (p <= 13 ? ['solati', 'county'] : p <= 15 ? ['county'] : p <= 18 ? ['county', 'bus'] : ['bus']).map(id => ({id, c: B[id] == null ? 1e12 : B[id]})).sort((a, b) => a.c - b.c)[0];
  return {v: D.veh.find(v => v.id === c.id), amt: B[c.id] == null ? null : B[c.id]};
}
// The plan in the form of /car: version,date,adults,children,infants,vehicle,Staria seats,driver,bags ; one day ; z
function pack() {
  const d = D.kind === 'ride' ? ['a', D.g, D.ref, 0, 0, 0, '', '', '', '', '', ''] : ['t', D.g, D.ref, D.part || 0, 0, 0, '', D.go, '', '', D.places.length ? 'p' + D.places.join('!') : '', ''];
  return ['1', date.replace(/-/g, ''), P, 0, 0, 'auto', '9', 'kr', '0'].join(',') + ';' + d.join(',').replace(/(,0?)+$/, '') + ';z';
}
const link = () => location.origin + '/car/plan/' + (D.lang === 'ms' ? '?l=bm' : '') + '#p=' + pack();
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const people = () => P === 1 ? T.one : fmt(T.many, {n: P});
// A transfer we have no price for has no vehicle yet either
const carOf = R => R.n ? (R.n === 1 ? T.van1 : fmt(T.vans, {n: R.n})) : R.v && (D.kind === 'trip' || R.amt != null) ? R.v.name : '';
function message(R) {
  const when = date ? T.wd[day(date).getDay()] + ' ' + dm(date) + ' ' + date.slice(0, 4) : T.noDate;
  return [D.kind === 'ride' ? T.hiRide : T.hiTrip, '', '*' + D.name + '*', when + ' · ' + people(), cap([carOf(R), D.kind === 'ride' ? T.oneWay : T.driver].filter(Boolean).join(' · ')), '',
    '*' + T.total + ' ' + RM(R.amt == null ? 0 : rmN(R.amt)) + '* (' + won(R.amt || 0) + ')' + (R.amt == null ? ' + 1 on request' : ''), '', T.myPlan, link()].join('\n');
}

function render() {
  const R = sum(P), notes = [], soon = !!date && date < firstDay(), S = D.ski ? ski(D.ski, date) : null, shut = !!S && S.st === 'no';
  if (soon) notes.push(['bad', esc(T.soon) + ' <a target="_blank" rel="noopener" href="' + ask(T.soonAsk) + '">' + esc(T.askUs) + '</a>']);
  if (S && !soon) notes.push([shut ? 'bad' : S.st === 'yes' ? 'good' : '', esc(S.txt)]);
  if (D.wd && date && !soon && day(date).getDay() === D.wd.day) notes.push(['', esc(D.wd.txt)]);
  if (R.amt == null) notes.push(['', esc(fmt(D.kind === 'ride' ? T.bigRide : T.bigTrip, {n: P}))]);
  if (D.buspark && R.v) notes.push(['', esc(D.buspark)]);
  $('say').innerHTML = notes.map(([k, x]) => '<p' + (k ? ' class="' + k + '"' : '') + '>' + x + '</p>').join('');
  $('barTotal').textContent = R.amt == null ? T.onReq : RM(rmN(R.amt));
  $('barInfo').textContent = [people(), carOf(R)].filter(Boolean).join(' · ');
  document.querySelectorAll('.price tr[data-a]').forEach(r => r.classList.toggle('on', P >= +r.dataset.a && P <= +r.dataset.b));
  const each = $('each'); if (each) { each.hidden = R.amt == null || P < 2; each.textContent = R.amt == null ? '' : fmt(T.each, {who: people(), rm: RM(rmN(R.amt)), per: RM(Math.round(rmN(R.amt) / P))}); }
  const over = $('over'); if (over) over.textContent = fmt(T.over, {w: R.v && R.v.id === 'staria' ? D.over[0] : D.over[1]});
  const wa = $('wa'), ok = !soon && !shut;
  wa.setAttribute('aria-disabled', !ok); if (ok) wa.href = ask(message(R)); else wa.removeAttribute('href');
  const own = $('own'); if (own) own.href = own.dataset.base + '#p=' + pack();
  const sign = $('sign'); if (sign) sign.hidden = !!R.v;      // the name sign comes with a call van, not with a Solati, County or coach
  $('less').disabled = P <= 1; $('more').disabled = P >= MAX;
  save({p: P, d: date});
}
const setP = n => { P = Math.max(1, Math.min(MAX, Math.round(n) || 1)); inP.value = P; render(); };
$('less').addEventListener('click', () => setP(P - 1));
$('more').addEventListener('click', () => setP(P + 1));
inP.addEventListener('change', () => setP(+inP.value));
inP.addEventListener('focus', () => inP.select());
['input', 'change'].forEach(e => inD.addEventListener(e, () => { date = /^\d{4}-\d\d-\d\d$/.test(inD.value) ? inD.value : ''; render(); }));
// A date that cannot be sent: show why, next to the date
$('wa').addEventListener('click', e => { if ($('wa').getAttribute('aria-disabled') === 'true') { e.preventDefault(); inD.scrollIntoView({block: 'center'}); inD.focus(); } });
render();
})();
