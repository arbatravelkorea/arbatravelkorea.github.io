#!/usr/bin/env python3
"""car/k/index.html 만들기: Klook 상품 페이지와 같은 순서로 배치한 시험판.

가격·계산·왓츠앱 문장은 car/index.html 의 <script> 를 그대로 가져다 쓴다 (따로 적지 않는다).
car/index.html 을 고친 뒤에는 이 파일을 다시 돌린다:  python3 tools/gen_car_k.py
"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
src = (ROOT / 'car/index.html').read_text()
head, rest = src.split('</style>\n<div class="ribbon">', 1); rest = '<div class="ribbon">' + rest   # 마지막 <style> 끝에서 나눈다
body, script = rest.split('<script>', 1)
script = script.rsplit('</script>', 1)[0]
nav = re.search(r'<div class="nav">.*?</div>\n', body, re.S).group(0)
credits = re.search(r'<p class="credits">.*?</p>', body, re.S).group(0)
head = head.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">', 1)
head = head.replace('<title>Korea private car with driver · ARBA Travel</title>', '<title>Korea private car charter with driver · ARBA Travel</title>', 1)
assert '<base href="../">' in head and 'charter with driver' in head

CSS = r"""
/* ---- Klook-style order: title, tags, rating, photos, highlight, package options, details, ideas, questions ---- */
.crumb{font-size:13px;color:var(--muted);margin:14px 0 8px;display:flex;flex-wrap:wrap;gap:6px}.crumb b{color:var(--ink);font-weight:500}
.ktitle{font-size:26px;font-weight:800;line-height:1.2;letter-spacing:-.02em;margin:0}
.ktags{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0;padding:0}.ktags li{background:var(--soft);border-radius:6px;padding:5px 9px;font-size:13px;color:var(--muted)}
.kmeta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:12px 0 0;font-size:14px}
.kmeta .score{background:var(--red-soft);color:var(--red);font-weight:800;border-radius:6px;padding:3px 7px}.kmeta .score small{font-weight:500}
.kmeta a{color:inherit}.kmeta span.dot::before{content:"•";margin-right:10px;color:var(--muted)}
.kgal{margin-top:16px}.kgal .main{position:relative;border-radius:16px;overflow:hidden;background:var(--soft);aspect-ratio:4/3}
.kgal .main img{width:100%;height:100%;object-fit:cover;display:block}
.kgal .main span{position:absolute;left:10px;bottom:10px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;border-radius:99px;padding:4px 10px}
.kgal .thumbs{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:6px}
.kgal .thumbs button{border:0;padding:0;border-radius:10px;overflow:hidden;aspect-ratio:1;background:var(--soft);cursor:pointer;outline-offset:2px}
.kgal .thumbs button[aria-pressed=true]{outline:2.5px solid var(--red)}.kgal .thumbs img{width:100%;height:100%;object-fit:cover;display:block}
.kfrom{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px}
.kfrom p{margin:0;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}.kfrom p small{display:block;font-size:12px;font-weight:500;color:var(--muted)}
.kbtn{white-space:nowrap;border:0;border-radius:99px;background:var(--yellow);color:var(--yellow-ink);font-weight:700;padding:14px 22px;cursor:pointer;text-decoration:none;text-align:center;display:inline-block}
.kbtn.line{background:none;border:1.5px solid var(--ink);color:var(--ink)}.kbtn[disabled]{opacity:.4;cursor:default}
.khl{margin-top:20px;background:#FBF6EE;border-radius:16px;padding:18px;display:grid;grid-template-columns:1fr auto;gap:12px;align-items:start}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .khl{background:var(--soft)}}
.khl h3{margin:0 0 6px;font-size:17px;font-weight:700;grid-column:1}.khl p{margin:0;font-size:14px;line-height:1.6;grid-column:1}
.khl a{grid-column:2;grid-row:1/3;text-align:center;font-size:12px;color:var(--muted);text-decoration:none}.khl a img{display:block;border-radius:50%;border:3px solid var(--yellow)}
.ksec{margin-top:34px;scroll-margin-top:12px}.ksec>h2{font-size:22px;font-weight:800;margin:0 0 12px}
.kpkg{border:1.5px solid var(--line);border-radius:16px;padding:16px}
.kpkg .top{display:flex;justify-content:space-between;align-items:center;font-weight:700}.kpkg .top button{border:0;background:none;color:var(--muted);text-decoration:underline;cursor:pointer;font-size:13px;padding:6px}
.klab{font-size:14px;color:var(--muted);margin:18px 0 8px}
.kgroup{font-size:12px;color:var(--muted);margin:14px 0 6px}
.kopts{display:grid;gap:8px}
.kopt{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--surface);cursor:pointer;font-weight:600;font-size:15px}
.kopt small{flex:none;font-weight:500;color:var(--muted);font-size:13px;font-variant-numeric:tabular-nums}
.kopt[aria-pressed=true]{border-color:var(--red);background:var(--red-soft)}.kopt[aria-pressed=true] small{color:var(--red)}
.kpick{margin-top:10px;background:var(--soft);border-radius:12px;padding:12px 14px;font-size:14px}.kpick p{margin:0 0 6px}.kpick button{border:0;background:none;padding:0;color:var(--red);font-weight:600;text-decoration:underline;cursor:pointer}
.kmix{font-size:13px;color:var(--muted);margin:10px 0 0}
#plan .day .two,#plan .day select[data-f=ref]{display:none}
.kday{margin:-4px 0 0;font-weight:600}
.ktotal{margin-top:20px;border-top:1px solid var(--line);padding-top:16px}
.ktotal>p{margin:0;font-size:24px;font-weight:800;font-variant-numeric:tabular-nums}.ktotal>p small{font-size:13px;font-weight:500;color:var(--muted)}
.ktotal>small{display:block;color:var(--muted);font-size:13px;margin-top:2px}
.kbtns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.kbtns .kbtn{padding:14px 10px}
.kdet{margin-top:18px;background:var(--soft);border-radius:14px;padding:4px 16px 8px}
.kdet .badges{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 4px;padding:0}.kdet .badges li{border:1px solid var(--good);color:var(--good);border-radius:6px;font-size:12px;font-weight:600;padding:3px 8px}
.kdet details{border-top:1px solid var(--line)}.kdet details:first-of-type{border-top:0}
.kdet summary{cursor:pointer;padding:14px 0;font-weight:700;font-size:16px}
.kdet h4{margin:10px 0 4px;font-size:14px;font-weight:700}.kdet ul,.kdet ol{margin:0 0 12px;padding-left:18px;font-size:14px;line-height:1.6}
.kdet p{font-size:14px;margin:0 0 12px}
.kdet ul.yes,.kdet ul.no{list-style:none;padding:0}.kdet ul.yes li::before{content:"✓";color:var(--good);font-weight:800;margin-right:8px}.kdet ul.no li::before{content:"✕";color:var(--muted);font-weight:800;margin-right:8px}
.ktime{list-style:none;padding:0!important}.ktime li{display:flex;gap:12px;padding:6px 0}.ktime b{flex:none;width:56px;font-variant-numeric:tabular-nums}
.kidea{display:grid;gap:8px}.kidea button{display:block;width:100%;text-align:left;border:0;border-radius:12px;background:var(--soft);padding:12px 14px;cursor:pointer;font-size:14px;line-height:1.5}
.kidea b{display:block;font-size:15px}.kidea small{color:var(--red);font-weight:600}
.kphotos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.kphotos figure{margin:0;border-radius:12px;overflow:hidden;background:var(--soft);position:relative;aspect-ratio:4/3}
.kphotos img{width:100%;height:100%;object-fit:cover;display:block}.kphotos figcaption{position:absolute;left:0;right:0;bottom:0;padding:18px 10px 8px;color:#fff;font-size:13px;font-weight:600;background:linear-gradient(transparent,rgba(0,0,0,.7))}
.kqa p{margin:0 0 14px;font-size:14px;line-height:1.6}.kqa b{display:block;font-size:15px}
.sheet .go{display:none}.sheet .in{padding-bottom:28px}
.bar button{flex:none}
[hidden]{display:none!important}
"""

BODY = r"""
<div class="ribbon">Head office preview · Klook-style layout, trial · cost prices, margin not added yet</div>
<div class="wrap">
""" + nav + r"""
<nav class="crumb" aria-label="Where you are"><span>ARBA Travel</span><span>›</span><span>South Korea</span><span>›</span><b>Private car charter</b></nav>
<h1 class="ktitle">Korea private car charter with driver: Seoul, Busan, Jeju</h1>
<ul class="ktags" aria-label="At a glance"><li>Chat in English or Bahasa Melayu</li><li>Private group</li><li>Hotel pick-up</li><li>About 10 hours</li></ul>
<div class="kmeta"><span class="score">4.8<small>/5</small></span><a href="https://www.arbatravel.com" target="_blank" rel="noopener">1,843 Google reviews</a><span class="dot">118,000+ travellers with ARBA</span><span class="dot">Departs from Seoul, Busan or Jeju</span></div>

<div class="kgal" id="kgal"></div>
<div class="kfrom"><p id="kFrom"></p><button type="button" class="kbtn" data-kgo>Select options</button></div>

<div class="khl">
  <h3>Your own car, your own driver, and nothing extra to pay him</h3>
  <p>Hi, apa khabar? Saya Jordan. I run ARBA Travel Korea in Seoul. <b>Fuel, tolls, parking and tax</b> are in the price. We send a <b>halal restaurant list</b> for your route and plan your <b>prayer stops</b>. You chat with us on WhatsApp in <b>Bahasa Melayu or English</b>.</p>
  <a href="https://www.instagram.com/oppa_jordan/" target="_blank" rel="noopener" aria-label="Jordan on Instagram, oppa_jordan"><img src="jordan.webp" width="64" height="64" alt="Jordan of ARBA Travel Korea">Jordan</a>
</div>

<section class="ksec" id="kpkg" aria-labelledby="kpkgH">
  <h2 id="kpkgH">Package options</h2>
  <div class="kpkg" id="stepTrip">
    <div class="top"><span>Select date and options</span><button type="button" data-kreset>Reset</button></div>
    <p class="klab">Pick your first day (you can skip this)</p>
    <input class="field" type="date" id="startDate" aria-label="First day">
    <p class="klab" id="kOptLab">Choose your area</p>
    <div id="kopts"></div>
    <div class="kpick" id="kpick" hidden></div>
    <p class="kmix"><b>Two areas in one day?</b> Yes, if time allows. Pick the farther one. Nami Island and Dongdaemun is the Nami Island price. Yongpyong and Starfield is the Yongpyong price.</p>

    <div id="plan" hidden>
      <p class="klab">Your days</p>
      <div id="days"></div>
      <p class="klab">How many people?</p>
      <div class="rows" id="party"></div>
      <p class="klab">Driver</p>
      <div class="seg" id="driver"></div>
      <p class="klab">Vehicle</p>
      <p class="hint" id="vehHint"></p>
      <div class="veh" id="vehicles"></div>
      <details class="bagbox" id="bagbox"><summary id="bagSum">Will my bags fit? Check if you like</summary>
        <div id="luggage">
        <div class="sim" id="sim" hidden>
          <h3 id="simTitle"></h3><div class="who" id="simWho"></div><div class="type" id="simType" hidden></div>
          <div class="view" id="simView" role="img"></div>
          <div class="verdict" id="simVerdict" aria-live="polite"></div>
          <div id="simOpts"></div>
          <div class="rows" id="simBags"></div>
          <p id="simFoot"></p>
        </div></div>
      </details>
      <details class="seatmap" id="seatmap" hidden><summary id="seatTitle"></summary><div id="seatBody"></div></details>
      <table id="lines" style="margin-top:18px"></table>
      <div class="paid" id="paid"></div>
    </div>

    <div class="ktotal"><p id="kTot">RM –</p><small id="kTotNote">Choose an area to see your price.</small></div>
    <div class="kbtns"><button type="button" class="kbtn line" id="addDay">Add another day</button><a class="kbtn" id="wa" target="_blank" rel="noopener" href="#">Book on WhatsApp</a></div>

    <div class="kdet">
      <ul class="badges"><li>Nothing to pay the driver</li><li>Late flight, no fee</li><li>Same price at night for airport rides</li></ul>
      <details open><summary>Itinerary</summary>
        <ol class="ktime"><li><b>08:00</b><span>Earliest pick-up at your hotel. You choose a time from 08:00 to 10:00.</span></li><li><b>10 hours</b><span>Your vehicle and driver stay with you. You choose the places and the order.</span></li><li><b>20:00</b><span>Latest drop-off at your hotel.</span></li></ol>
        <p>On an arrival day the car can meet your flight instead. The day still ends by 20:00.</p>
      </details>
      <details open><summary>Package details</summary>
        <h4>Included</h4>
        <ul class="yes"><li>Private vehicle and driver</li><li>Hotel pick-up and drop-off</li><li>Fuel</li><li>Tolls</li><li>Parking</li><li>10% tax</li><li>Driver's lunch</li><li>Halal and Muslim-friendly restaurant list for your route</li><li>Prayer time and prayer place stops</li><li>WhatsApp support in Bahasa Melayu and English</li><li>Name sign at the airport or station on arrival rides</li></ul>
        <h4>Not included</h4>
        <ul class="no"><li>Entrance tickets</li><li>Your meals and drinks</li><li>Hours after the tenth hour (cash to the driver)</li><li>Driver's hotel on overnight trips outside Seoul (₩100,000 a night)</li></ul>
      </details>
      <details><summary>Pick-up information</summary>
        <h4>Start</h4><ul><li>08:00 to 10:00, at your hotel in the city you chose.</li><li>Send us the hotel name in English. We confirm the time and the driver on WhatsApp.</li><li>Airport and station arrivals: the driver waits at the arrival gate with your name sign.</li></ul>
        <h4>Return</h4><ul><li>By 20:00, at your hotel or the address you gave.</li></ul>
      </details>
      <details><summary>Before you book</summary>
        <h4>Extra hours</h4><ul><li>After 10 hours you pay the driver in cash: ₩20,000 an hour for a Staria with a Korean-speaking driver, ₩30,000 an hour for other vehicles and for the English guide.</li><li>Every day ends by 20:00 at the latest.</li></ul>
        <h4>Drivers</h4><ul><li>Korean-speaking driver: drives and waits. We translate for you on WhatsApp.</li><li>English driving guide (Staria only): drives and walks with you. At Myeongdong, Hongdae, Seongsu, Bukchon, Ikseon-dong Hanok Village and N Seoul Tower the guide drops you off and picks you up.</li><li>English-speaking guide on board (Solati, County, coach): a second person next to the driver who walks with you at every sight.</li></ul>
        <h4>Vehicle and luggage</h4><ul><li>Staria: up to 6 people with bags, 9 without. Solati: up to 13. County: up to 18. 45-seat coach: up to 42.</li><li>Days without an airport or station pick-up are priced with no luggage on board.</li><li>Strollers and wheelchairs are welcome. Add them with your bags so we can check the space.</li></ul>
        <h4>Good to know</h4><ul id="terms"></ul>
      </details>
      <details><summary>Terms</summary>
        <h4>Confirmation</h4><ul><li>We answer on WhatsApp and confirm your vehicle within 24 hours of payment.</li></ul>
        <h4>Cancellation and changes</h4><ul><li>Head office preview: cancellation and change terms are not set yet. They go here before this page is shown to customers.</li></ul>
      </details>
      <details><summary>How to use</summary>
        <ul><li>After payment you get a trip page on WhatsApp with your driver, vehicle, meeting time and place, and the halal restaurant list.</li><li>Show the page to your driver, or just say your name.</li></ul>
      </details>
    </div>
  </div>
</section>

<section class="ksec" aria-labelledby="kideaH">
  <h2 id="kideaH">Not sure where to go?</h2>
  <p class="hint">Tap a day to choose it. You can change the places later on WhatsApp.</p>
  <div class="kidea" id="kidea"></div>
  <div class="kphotos" id="kphotos"></div>
</section>

<section class="ksec kqa" aria-labelledby="kqaH">
  <h2 id="kqaH">Questions</h2>
  <p><b>When do you contact me?</b>We answer your WhatsApp message in Bahasa Melayu or English, and confirm the vehicle within 24 hours of payment.</p>
  <p><b>Can I start in Busan or Jeju?</b>Yes. Busan and Jeju have their own prices. Choose them under Package options.</p>
  <p><b>Can I visit a place that is not listed?</b>Yes. Tell us on WhatsApp and we check the route and the time.</p>
  <p><b>How many places can we visit in a day?</b>In Seoul, three or four places that are close together. Outside Seoul, two or three, depending on traffic.</p>
  <p><b>How early can we start?</b>Pick-up is from 08:00 to 10:00. The day ends by 20:00.</p>
  <p><b>What do we pay for two areas in one day?</b>The price of the farther area. Nami Island and Dongdaemun is the Nami Island price.</p>
  <p><b>Is this a guided tour?</b>With a Korean-speaking driver it is a car and driver, not a guided tour. Choose the English driving guide if you want someone to walk with you and explain.</p>
  <p><b>Are there hidden costs?</b>No. Fuel, tolls, parking, tax and the driver's lunch are in the price. You pay for tickets, your meals, and extra hours after the tenth hour.</p>
  <p><b>My flight lands after lunch. Do I pay a full day?</b>In Seoul you can take the half day: 5 hours in a Staria with a Korean-speaking driver, starting any time from 08:00 to 15:00.</p>
  <p><b>What if my flight is late?</b>No extra charge. Give us your flight number and we tell your driver the new landing time.</p>
</section>

<dialog class="sheet" id="sheet" aria-labelledby="shT"><div id="sheetBody"></div></dialog>
<div id="trips" hidden></div><div id="zones" hidden></div>
<p class="fine" id="fine"></p>
""" + credits + r"""
</div>
<div class="bar"><div><p><strong id="barTotal"></strong><span id="barInfo"></span></p><button type="button" class="kbtn" id="kSel" data-kgo>Select options</button><a id="wa2" target="_blank" rel="noopener" href="#">WhatsApp</a></div></div>
"""

EXTRA = r"""
// ---------- Klook-style layout: option chips, gallery, ideas. Prices and the WhatsApp message come from the script above. ----------
const K_IDEAS = [
  ['Seoul classic','Gyeongbokgung Palace → Bukchon Hanok Village → N Seoul Tower → Myeongdong',['seoul','charter','seoul']],
  ['Nature day','Nami Island → Petite France → Garden of Morning Calm',['seoul','charter','nami']],
  ['Family day','Everland, or Korean Folk Village → Suwon Hwaseong Fortress',['seoul','charter','gg']],
  ['Animals and lake','Alpaca World → Chuncheon',['seoul','charter','alp']],
  ['Snow day','Yongpyong ski resort → Daegwallyeong sheep farm',['seoul','charter','yp']],
  ['East coast','Gangneung beaches → Jumunjin → Sokcho',['seoul','charter','gn']],
  ['Jeju east','Seongsan Ilchulbong → Seopjikoji → Seongeup Folk Village',['jeju','charter','jejue']],
  ['Busan in a day','Gamcheon Culture Village → Jagalchi Market → Haeundae → Haedong Yonggungsa Temple',['busan','charter','busan']]];
const kSrc = i => WM+TRIPS[i].img+'/960px-'+TRIPS[i].img.split('/').pop();
let kShot = 0;
function kGallery(){
  $('kgal').innerHTML = `<div class="main"><img src="${kSrc(kShot)}" alt="${TRIPS[kShot].t}" onerror="this.style.visibility='hidden'"><span>${kShot+1} / ${TRIPS.length}</span></div><div class="thumbs">${TRIPS.map((x,i)=>`<button type="button" data-kshot="${i}" aria-pressed="${i===kShot}" aria-label="Photo ${i+1}: ${x.t}"><img loading="lazy" src="${kSrc(i)}" alt="" onerror="this.style.visibility='hidden'"></button>`).join('')}</div>`;
}
function kRender(){
  const last=S.days[S.days.length-1], on=k=>!!last&&last.region===k[0]&&last.svc===k[1]&&last.ref===k[2];
  const chip=(g,svc,x)=>{ const k=[g,svc,x.id], a=fromAmt(k); return `<button type="button" class="kopt" data-kopt="${k.join(',')}" aria-pressed="${on(k)}"><span>${x.label}</span><small>${rm(a)}</small></button>`; };
  const day=g=>DEST[g].filter(x=>!x.half||S.driver==='kr').map(x=>chip(g,'charter',x)).join('');
  $('kOptLab').textContent = S.days.length>1 ? 'Choose the area for day '+S.days.length : 'Choose your area';
  $('kopts').innerHTML = '<p class="kgroup">Day trips from Seoul, 10 hours</p><div class="kopts">'+day('seoul')+'</div><p class="kgroup">Busan and Jeju, 10 hours</p><div class="kopts">'+day('busan')+day('jeju')+'</div><p class="kgroup">Airport and station rides, one way</p><div class="kopts">'+['seoul','busan','jeju'].map(g=>ROUTES[g].map(x=>chip(g,'transfer',x)).join('')).join('')+'</div>';
  const P=$('kpick'); P.hidden=!last;
  if(last){ const I=INFO[last.ref]||{}, k=[last.region,last.svc,last.ref].join(',');
    P.innerHTML = `<p>${last.svc==='charter'?(I.lead||'')+(I.places?' Places at this price: '+I.places.slice(0,6).join(', ')+'.':''):'A private van, one way. Fuel, tolls and parking are paid, and the price is the same at night.'}</p><button type="button" data-open="${k}">See prices by vehicle and an example day</button>`; }
  document.querySelectorAll('#days .day').forEach((el,i)=>{ const d=S.days[i], p=document.createElement('p'); p.className='kday'; p.textContent=REGION[d.region]+' · '+listOf(d).find(x=>x.id===d.ref).label; el.querySelector('.dhead').after(p); });
  const a=fromAmt(TRIPS[0].day); $('kFrom').innerHTML = 'From '+rm(a)+'<small>'+won(a)+' for one vehicle, up to 6 people</small>';
  const has=S.days.length>0;
  $('kTot').innerHTML = has ? $('barTotal').innerHTML : 'RM –';
  $('kTotNote').textContent = has ? $('barInfo').textContent+' · whole vehicle, not per person' : 'Choose an area to see your price.';
  $('addDay').disabled=!has; $('kSel').hidden=has; $('wa2').hidden=!has;
  if(!has){ $('barTotal').textContent='From '+rm(a); $('barInfo').textContent='One vehicle, up to 6 people'; }
  $('kidea').innerHTML = K_IDEAS.map(([t,s,k])=>`<button type="button" data-kopt="${k.join(',')}" data-kscroll><b>${t}</b>${s}<br><small>${item(k).label} · ${rm(fromAmt(k))}</small></button>`).join('');
  $('kphotos').innerHTML = TRIPS.slice(0,4).map((x,i)=>`<figure><img loading="lazy" src="${kSrc(i)}" alt="" onerror="this.style.visibility='hidden'"><figcaption>${x.t}</figcaption></figure>`).join('');
}
const kBase = render;
render = function(){ kBase(); kRender(); };
const kTo = el => el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.kshot){ kShot=+b.dataset.kshot; return kGallery(); }
  if(b.hasAttribute('data-kgo')) return kTo($('kpkg'));
  if(b.hasAttribute('data-kreset')){ $('bagbox').open=false; return start(null); }
  if(b.dataset.kopt){ const [g,svc,ref]=b.dataset.kopt.split(',');
    if(!S.days.length) S.days.push({region:g,svc,ref,air:false,van:false,place:'',flight:''});
    else { const d=S.days[S.days.length-1]; d.region=g; d.svc=svc; d.ref=ref; d.stn=''; if(svc!=='charter') d.air=false; if(!d.air||!vanOK(d)) d.van=false; }
    norm(); render(); if(b.hasAttribute('data-kscroll')) kTo($('kpkg')); }
});
kGallery(); kRender();
"""

out = head + CSS + '</style>' + BODY + '<script>' + script + EXTRA + '</script>\n</body>\n</html>\n'
(ROOT / 'car/k').mkdir(exist_ok=True)
(ROOT / 'car/k/index.html').write_text(out)
print('car/k/index.html', len(out))
