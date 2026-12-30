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

// The trip or transfer on the screen: a trip page has one, the first page has all of them and the form picks one
let I = D;

// ---------- one trip or one transfer ----------
let slug = '';
const MAX = 42, inD = $('date'), inP = $('ppl');
let P = Math.max(1, Math.min(MAX, Math.round(+saved().p) || 4)), date = saved().d >= firstDay() ? saved().d : '';
inD.min = firstDay(); inD.value = date; inP.value = P;

// Which vehicle for a day trip: 1-6 Staria, 7-13 Solati, 14-18 County, 19-42 coach (recommended() on /car)
function vehicle(p) { let r = null; for (const v of D.veh) { if (p >= v.from && p <= v.max) r = v; } return r || D.veh.find(v => p >= v.min && p <= v.max) || null; }
// A one-way ride: call vans up to 10 people (5 to a van, a second van costs `more`), then the cheapest big vehicle that seats the group (ride() and price() on /car)
function sum(p) {
  if (I.kind === 'trip') { const v = vehicle(p), a = v ? I.p[v.id] : null; return {v, amt: a == null ? null : a}; }
  const m = I.more || I.rate;
  if (p <= 2 * D.seats) { const n = Math.ceil(p / D.seats); return {n, amt: I.rate + m * (n - 1)}; }
  const B = I.big || {}, c = (p <= 13 ? ['solati', 'county'] : p <= 15 ? ['county'] : p <= 18 ? ['county', 'bus'] : ['bus']).map(id => ({id, c: B[id] == null ? 1e12 : B[id]})).sort((a, b) => a.c - b.c)[0];
  return {v: D.veh.find(v => v.id === c.id), amt: B[c.id] == null ? null : B[c.id]};
}
// The plan in the form of /car: version,date,adults,children,infants,vehicle,Staria seats,driver,bags ; one day ; z
function pack() {
  const d = I.kind === 'ride' ? ['a', I.g, I.ref, 0, 0, 0, '', '', '', '', '', ''] : ['t', I.g, I.ref, I.part || 0, 0, 0, '', I.go, '', '', I.places.length ? 'p' + I.places.join('!') : '', ''];
  return ['1', date.replace(/-/g, ''), P, 0, 0, 'auto', '9', 'kr', '0'].join(',') + ';' + d.join(',').replace(/(,0?)+$/, '') + ';z';
}
const link = () => location.origin + '/car/plan/' + (D.lang === 'ms' ? '?l=bm' : '') + '#p=' + pack();
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const people = () => P === 1 ? T.one : fmt(T.many, {n: P});
// A transfer we have no price for has no vehicle yet either
const carOf = R => R.n ? (R.n === 1 ? T.van1 : fmt(T.vans, {n: R.n})) : R.v && (I.kind === 'trip' || R.amt != null) ? R.v.name : '';
function message(R) {
  const when = date ? T.wd[day(date).getDay()] + ' ' + dm(date) + ' ' + date.slice(0, 4) : T.noDate;
  return [I.kind === 'ride' ? T.hiRide : T.hiTrip, '', '*' + I.name + '*', when + ' · ' + people(), cap([carOf(R), I.kind === 'ride' ? T.oneWay : T.driver].filter(Boolean).join(' · ')), '',
    '*' + T.total + ' ' + RM(R.amt == null ? 0 : rmN(R.amt)) + '* (' + won(R.amt || 0) + ')' + (R.amt == null ? ' + 1 on request' : ''), '', T.myPlan, link()].join('\n');
}

function render() {
  const R = sum(P), notes = [], soon = !!date && date < firstDay(), S = I.ski ? ski(I.ski, date) : null, shut = !!S && S.st === 'no';
  if (soon) notes.push(['bad', esc(T.soon) + ' <a target="_blank" rel="noopener" href="' + ask(T.soonAsk) + '">' + esc(T.askUs) + '</a>']);
  if (S && !soon) notes.push([shut ? 'bad' : S.st === 'yes' ? 'good' : '', esc(S.txt)]);
  if (I.wd && date && !soon && day(date).getDay() === I.wd.day) notes.push(['', esc(I.wd.txt)]);
  if (R.amt == null) notes.push(['', esc(fmt(I.kind === 'ride' ? T.bigRide : T.bigTrip, {n: P}))]);
  if (I.buspark && R.v) notes.push(['', esc(I.buspark)]);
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
  const see = $('see'); if (see) { see.href = D.home + slug + '/'; see.textContent = see.dataset[I.kind]; }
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

// ---------- the first page: the form, and the lists below it ----------
if (D.kind === 'list') {
  const ids = Object.keys(D.items), live = (window.LIVE || {}).ski || {}, hash = location.hash.slice(1), old = saved();
  // A ski trip is offered only while a day of its season can still be booked
  const over = id => { const L = live[D.items[id].ski]; return !!L && firstDay() > L.to; };
  ids.filter(over).forEach(id => { const o = document.querySelector('option[value="' + id + '"]'); if (o) o.remove(); });
  const has = id => ids.includes(id) && !over(id), sel = {ride: $('ride'), trip: $('trip')};
  const kinds = [...document.querySelectorAll('.kinds button')];
  const pickKind = k => { kinds.forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === k)); document.querySelectorAll('[data-for]').forEach(f => { f.hidden = f.dataset.for !== k; });
    slug = sel[k].value; I = D.items[slug]; save({k: k, [k]: slug}); render(); };
  ['ride', 'trip'].forEach(k => { if (has(old[k]) && D.items[old[k]].kind === k) sel[k].value = old[k]; sel[k].addEventListener('change', () => pickKind(k)); });
  kinds.forEach(b => b.addEventListener('click', () => pickKind(b.dataset.kind)));
  const start = () => { const x = location.hash.slice(1); if (has(x)) { const k = D.items[x].kind; sel[k].value = x; return k; } return x === 'airport' ? 'ride' : x === 'daytrip' ? 'trip' : ''; };
  pickKind(start() || (old.k === 'trip' ? 'trip' : 'ride'));
  window.addEventListener('hashchange', () => { const k = start(); if (k) pickKind(k); });

  const tabs = [...document.querySelectorAll('.tabs button')], cs = tabs.map(b => b.dataset.city);
  const show = id => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.city === id)); document.querySelectorAll('.city').forEach(s => { s.hidden = s.id !== id; }); save({c: id}); };
  show(cs.includes(hash) ? hash : cs.includes(old.c) ? old.c : cs[0]);
  tabs.forEach(b => b.addEventListener('click', () => { show(b.dataset.city); try { history.replaceState(null, '', '#' + b.dataset.city); } catch (e) {} }));
  document.querySelectorAll('[data-ski]').forEach(a => { const L = live[a.dataset.ski], tag = a.querySelector('.season'); if (!L) return;
    if (firstDay() > L.to) { a.closest('li').hidden = true; return; }
    tag.textContent = fmt(firstDay() < L.from ? T.opens : T.until, {d: dm(firstDay() < L.from ? L.from : L.to)}); tag.hidden = false; });
} else render();
})();
