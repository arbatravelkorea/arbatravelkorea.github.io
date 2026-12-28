#!/usr/bin/env python3
"""car/go/index.html 만들기: 단계별 예약 화면 시험판 (12/28 23:48 MOON).

날짜(하루·기간) → 지역 → 날짜별 서비스 → 차량·영어 기사 → 짐 → 내 정보 → 왓츠앱.
가격·계산·왓츠앱 문장은 car/index.html 의 <script> 를 그대로 가져다 쓴다 (따로 적지 않는다).
car/index.html 을 고친 뒤에는 이 파일을 다시 돌린다:  python3 tools/gen_car_go.py
"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
src = (ROOT / 'car/index.html').read_text()
head, rest = src.split('</style>\n<div class="ribbon">', 1)
body, script = rest.split('<script>', 1)
script = script.rsplit('</script>', 1)[0]
nav = re.search(r'<div class="nav">.*?</div>\n', body, re.S).group(0)
hero = re.search(r'<header class="hero">.*?</header>\n', body, re.S).group(0)
credits = re.search(r'<p class="credits">.*?</p>', body, re.S).group(0)
head = head.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">', 1)
assert '<base href="../">' in head
hero = hero.replace('Pick a trip to see your price.', 'Answer a few questions and see your price.')

CSS = r"""
/* ---- Step-by-step booking. Look follows the quotation form on arbatravel.com: red progress bars, outlined pills, yellow Next. ---- */
.gcard{margin-top:22px;border:1.5px solid var(--line);border-radius:22px;padding:20px 18px 18px;scroll-margin-top:10px}
.gcard>h2{font-size:22px;font-weight:800;margin:0}
.gbar{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin:14px 0 18px}.gbar i{height:6px;border-radius:99px;background:var(--line)}.gbar i.on{background:var(--red)}
.gq{font-weight:700;font-size:16px;margin:20px 0 10px}.gq:first-child{margin-top:0}.gq small{display:block;font-weight:400;color:var(--muted);font-size:13px;margin-top:2px}
.pills{display:flex;flex-wrap:wrap;gap:8px}
.pl{border:1.5px solid var(--line);border-radius:99px;background:var(--surface);color:var(--muted);padding:11px 16px;font-weight:600;font-size:15px;cursor:pointer;text-align:left;line-height:1.3}
.pl small{font-weight:500;margin-left:6px;font-variant-numeric:tabular-nums}
.pl[aria-pressed=true]{border-color:var(--ink);border-width:2px;color:var(--ink);padding:10.5px 15.5px}
.pills.col{display:grid}.pills.col .pl{border-radius:16px;display:flex;justify-content:space-between;gap:10px;align-items:center}
.gnote{font-size:13px;color:var(--muted);margin:10px 0 0;line-height:1.5}.gnote b{color:var(--ink)}
.gin{width:100%;border:0;border-bottom:1.5px solid var(--line);border-radius:0;background:none;padding:12px 0;font-size:16px;color:var(--ink)}.gin:focus{outline:0;border-color:var(--ink)}
.grow{display:flex;align-items:center;justify-content:space-between;gap:12px}
.gday{border:1.5px solid var(--line);border-radius:16px;margin-top:10px;overflow:hidden}
.gday>button{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;border:0;background:none;padding:14px;cursor:pointer;text-align:left}
.gday>button b{display:block;font-size:15px}.gday>button span{font-size:13px;color:var(--muted)}.gday>button em{font-style:normal;font-weight:700;flex:none;font-variant-numeric:tabular-nums}
.gday.open{border-color:var(--ink)}.gday .ed{padding:0 14px 16px;border-top:1px solid var(--line)}.gday .ed .gq{font-size:15px;margin-top:16px}
.sug{position:relative}.sug ul{list-style:none;margin:0;padding:0;border:1.5px solid var(--line);border-radius:12px;margin-top:6px;overflow:hidden}
.sug li button{display:block;width:100%;text-align:left;border:0;background:var(--surface);padding:10px 12px;cursor:pointer;font-size:15px;border-top:1px solid var(--line)}.sug li:first-child button{border-top:0}
.sug li small{display:block;color:var(--muted);font-size:12px}
.plist{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:6px}
.plist li{display:flex;align-items:center;gap:10px;background:var(--soft);border-radius:12px;padding:8px 10px;font-weight:600;font-size:15px}
.plist li.drag{outline:2px solid var(--ink);background:var(--surface)}
.plist li i{font-style:normal;color:var(--muted);font-size:13px;width:18px;text-align:center;font-variant-numeric:tabular-nums}
.plist li span{flex:1}.plist button{border:0;background:none;cursor:pointer;color:var(--muted);font-size:18px;padding:4px 8px}
.plist [data-grip]{touch-action:none;cursor:grab;font-size:20px}
.chipz{display:flex;flex-wrap:wrap;gap:6px}.chipz button{border:1px dashed var(--muted);background:none;border-radius:99px;padding:7px 12px;font-size:14px;cursor:pointer;color:var(--ink)}
.chipz button::before{content:"+ ";color:var(--red);font-weight:700}
.glink{border:0;background:none;padding:0;color:var(--red);font-weight:600;text-decoration:underline;cursor:pointer;font-size:14px}
.genq{margin-top:18px;background:var(--soft);border-radius:16px;padding:16px}.genq .gq{margin-top:0}
.gfoot{display:flex;justify-content:space-between;align-items:center;margin-top:22px}
.gfoot .back{border:0;background:none;color:var(--muted);font-size:16px;cursor:pointer;padding:10px 4px}.gfoot .back[disabled]{visibility:hidden}
.gnext{border:0;border-radius:99px;background:var(--yellow);color:var(--yellow-ink);font-weight:700;font-size:16px;padding:14px 26px;cursor:pointer}.gnext[disabled]{opacity:.4;cursor:default}
.gstepno{text-align:center;color:var(--muted);font-size:13px;margin:14px 0 0}
.gwa{display:flex;align-items:center;justify-content:center;gap:10px;background:#3F8F56;color:#fff;font-weight:700;font-size:17px;text-decoration:none;border-radius:99px;padding:16px;margin-top:18px}
.gwa svg{flex:none}
.bar .gnext,.bar a{white-space:nowrap;flex:none}.zone1 .glink{white-space:nowrap}
.bar a#wa2{background:#3F8F56;color:#fff}
.gtitle{display:grid;grid-template-columns:110px 1fr;gap:14px}
select.gin{appearance:none;-webkit-appearance:none;padding-right:30px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23777' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9.5l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 4px center}
[hidden]{display:none!important}
.sheet .go{display:none}.sheet .in{padding-bottom:28px}
"""

WA_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3z"/></svg>'

CSS += r"""
.gtbtn{display:flex;justify-content:space-between;align-items:center;gap:6px;border:0;border-bottom:1.5px solid var(--line);background:none;color:var(--ink);font-size:16px;padding:12px 2px;cursor:pointer;text-align:left}.gtbtn[aria-expanded=true]{border-color:var(--ink)}.gtbtn svg{color:var(--muted);transition:transform .15s}.gtbtn[aria-expanded=true] svg{transform:rotate(180deg)}
.gtpop{border:1.5px solid var(--line);border-radius:16px;padding:12px 14px 14px;margin-top:10px}.gtpop p{font-size:13px;color:var(--muted);margin:8px 0}.gtpop p:first-child{margin-top:0}.gtpop div{display:flex;flex-wrap:wrap;gap:8px}
.gtpop button{border:1.5px solid var(--line);border-radius:99px;background:var(--surface);color:var(--ink);font-size:15px;font-weight:500;min-height:42px;padding:8px 15px;cursor:pointer}.gtpop button[aria-selected=true]{border:2px solid var(--ink);font-weight:700}
.pcs{display:grid;gap:8px}.pc{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1.5px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);padding:8px;cursor:pointer}.pc[aria-pressed=true]{border:2px solid var(--ink);padding:7.5px}
.pc img{flex:none;width:84px;height:63px;object-fit:cover;border-radius:9px;background:var(--soft)}.pc span{flex:1;min-width:0;padding-left:4px}.pc b{display:block;font-size:15px;line-height:1.3}.pc small{display:block;font-size:13px;color:var(--muted);line-height:1.4;margin-top:2px}.pc em{flex:none;font-style:normal;font-weight:700;font-size:14px;color:var(--red);padding-right:6px}.pc[aria-pressed=true] em{color:var(--good)}
.gown{display:flex;align-items:center;gap:12px;margin-top:8px}.gown .gin{flex:1}.gown .glink{flex:none;padding:10px 4px;text-decoration:none;font-weight:700}
.gopen{font-size:13px;color:var(--good);margin:8px 0 0;font-weight:600}.season>small{font-size:12px;color:var(--muted);line-height:1.45}.pl[disabled]{opacity:.5;cursor:default}
#lines{width:100%;border-collapse:collapse;font-size:15px}#lines td{padding:12px 0;border-top:1px solid var(--line);vertical-align:top;line-height:1.45}#lines td:last-child{text-align:right;white-space:nowrap;padding-left:14px;font-weight:600;font-variant-numeric:tabular-nums}#lines td span{font-size:13px;color:var(--muted);font-weight:400}#lines .total td{border-top:2px solid var(--ink);font-weight:700;font-size:17px}
.pcred{font-size:11px;color:var(--muted);text-align:center;margin:10px 0 0}.pcred summary{cursor:pointer}.pcred a{color:inherit}
.vcs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.vc{position:relative;border:1.5px solid var(--line);border-radius:16px;background:var(--surface);padding:0 0 10px;overflow:hidden;cursor:pointer;text-align:left;display:block}
.vc img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:var(--soft)}
.vc b{display:block;font-size:15px;margin:8px 10px 0}.vc small{display:block;font-size:12px;color:var(--muted);margin:2px 10px 0;line-height:1.35}
.vc em{position:absolute;left:8px;top:8px;background:var(--yellow);color:var(--yellow-ink);font-style:normal;font-weight:700;font-size:11px;border-radius:99px;padding:3px 8px}
.vc[aria-pressed=true]{border-color:var(--ink);border-width:2px}.vc[disabled]{opacity:.45;cursor:default}
.zone1{display:flex;justify-content:space-between;align-items:center;gap:10px;border:2px solid var(--ink);border-radius:16px;padding:10px 14px;font-weight:600}
.zone1 small{display:block;font-weight:500;color:var(--muted);font-size:13px}
.season{background:#FFF6D6;border-radius:14px;padding:12px;margin-top:16px;display:grid;gap:8px}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .season{background:var(--soft)}}
.season>b{font-size:15px}
.season button{display:flex;width:100%;justify-content:space-between;align-items:center;gap:12px;text-align:left;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);padding:12px;cursor:pointer;font-size:15px;font-weight:600;line-height:1.35}
.season button small{display:block;font-weight:400;color:var(--muted);font-size:13px;margin-top:2px}.season button em{flex:none;font-style:normal;color:var(--red);font-weight:700;font-size:14px}
.calf{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;border:1.5px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);padding:14px;font-size:16px;font-weight:600;cursor:pointer;text-align:left}.calf svg{flex:none}
.cal{border:1.5px solid var(--line);border-radius:18px;padding:14px 12px;margin-top:8px}
.calh{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:17px}.calh button{width:44px;height:44px;border:0;border-radius:50%;background:var(--soft);color:var(--ink);font-size:20px;cursor:pointer}.calh button[disabled]{opacity:.3}
.calg{display:grid;grid-template-columns:repeat(7,1fr);row-gap:4px;margin-top:10px;text-align:center}.calg span{font-size:12px;color:var(--muted);padding:4px 0}
.calg button{height:44px;border:0;background:none;color:var(--ink);font-size:16px;font-weight:500;cursor:pointer;padding:0;font-variant-numeric:tabular-nums}.calg button[disabled]{color:var(--line);cursor:default}
.calg .mid{background:var(--red-soft)}.calg .end{background:var(--red);color:#fff;font-weight:700;border-radius:50%;width:44px;justify-self:center}
.calg .cell{display:grid}.calg .cell.l{background:linear-gradient(90deg,transparent 50%,var(--red-soft) 50%)}.calg .cell.r{background:linear-gradient(90deg,var(--red-soft) 50%,transparent 50%)}
.calt{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;font-size:14px;color:var(--muted)}.calt button{flex:none;border:0;border-radius:99px;background:var(--yellow);color:var(--yellow-ink);font-weight:700;padding:11px 18px;cursor:pointer}
.pl small{white-space:nowrap}
.pl.zn span{font-weight:500}.pl.zn b{display:block;font-weight:700}
.svcs{display:grid;gap:10px}
.svc{display:block;width:100%;text-align:left;border:1.5px solid var(--line);border-radius:16px;background:var(--surface);padding:14px;cursor:pointer;font-size:14px;line-height:1.5}
.svc[aria-pressed=true]{border-color:var(--ink);border-width:2px}
.svc>b{display:flex;justify-content:space-between;gap:10px;font-size:16px}.svc>b small{font-weight:600;color:var(--red);font-size:14px;white-space:nowrap}
.svc ul{list-style:none;margin:8px 0 0;padding:0}.svc li{padding-left:22px;position:relative}.svc li::before{position:absolute;left:0;font-weight:800}
.svc li.y::before{content:"✓";color:var(--good)}.svc li.n::before{content:"✕";color:var(--muted)}.svc li.n{color:var(--muted)}.svc li.i::before{content:"•";color:var(--muted)}
.gline{width:100%;border:1.5px solid var(--ink);background:none;color:var(--ink);border-radius:99px;padding:13px;font-weight:700;font-size:15px;cursor:pointer}
.svc[disabled]{opacity:.45;cursor:default}
.gwarn{font-size:13px;color:var(--warn);margin:8px 0 0}
"""

TITLES = [('Everyday', ['Puan', 'Encik', 'Cik', 'Tuan', 'Mr', 'Mrs', 'Ms']), ('Haji and academic', ['Haji', 'Hajah', 'Dr.', 'Prof.']), ('Honours', ["Dato'", 'Datuk', 'Datin', "Dato' Sri", 'Datuk Seri', 'Datin Seri', 'Tan Sri', 'Puan Sri'])]

BODY = r"""<div class="ribbon">Head office preview · step-by-step booking, trial · cost prices, margin not added yet</div>
<div class="wrap">
""" + nav + hero + r"""
<section class="gcard" id="gcard" aria-labelledby="gH">
  <h2 id="gH"></h2>
  <div class="gbar" id="gbar" aria-hidden="true"></div>

  <div data-step="0">
    <p class="gq">When do you need the car? <small>Tap one day, or the first and the last day. Book at least 3 days ahead. Sooner? Ask us on WhatsApp.</small></p>
    <div id="gCal"></div>
    <p class="gq" id="gRegQ"></p>
    <div class="pills" id="gReg"></div>
    <p class="gq">How many people? <small>Count everyone. Infants need a seat too.</small></p>
    <div class="rows" id="party"></div>
    <p class="gq">Your vehicle <small id="gVehHint"></small></p>
    <div class="vcs" id="gVeh"></div>
  </div>

  <div data-step="1" hidden>
    <div id="gDays"></div>
    <p class="gnote" id="gMore"></p>
    <div class="genq" id="gEn" hidden></div>
    <details class="bagbox" id="bagbox" style="margin-top:18px"><summary id="bagSum">Will my bags fit?</summary>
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
  </div>

  <div data-step="2" hidden>
    <p class="gq">Your name</p>
    <div class="gtitle"><button type="button" class="gtbtn" id="gTBtn" aria-haspopup="listbox" aria-expanded="false" aria-label="Title"><span id="gTTxt">Puan</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button><input type="hidden" id="gTitle" value="Puan"><input class="gin" id="gName" placeholder="Alia" autocomplete="name" aria-label="Your name"></div>
    <div class="gtpop" id="gTPop" role="listbox" aria-label="Title" hidden>""" + "".join("<p>%s</p><div>%s</div>" % (g, "".join("<button type=\"button\" role=\"option\" data-wtitle=\"%s\">%s</button>" % (t, t) for t in T)) for g, T in TITLES) + r"""</div>
    <p class="gq">Anything we should know? <small>You can leave this empty.</small></p>
    <textarea class="gin" id="gMsg" rows="2" style="font-family:inherit" placeholder="Allergies, someone who cannot walk far, a place you must see"></textarea>
    <p class="gq">Your plan</p>
    <table id="lines"></table>
    <div class="paid" id="paid"></div>
    <a class="gwa" id="wa" target="_blank" rel="noopener" href="#">""" + WA_ICON + r"""Send to Jordan on WhatsApp</a>
    <p class="gnote">This opens WhatsApp with your plan written out. Nothing is sent until you press send, and you pay nothing yet. We answer in Bahasa Melayu or English.</p>
    <div class="faq"><details><summary>What else should I know?</summary><ul id="terms"></ul></details></div>
  </div>

  <div class="gfoot"><button type="button" class="back" data-wback>Back</button><button type="button" class="gnext" data-wnext>Next</button></div>
  <p class="gstepno" id="gNo"></p>
</section>

<dialog class="sheet" id="sheet" aria-labelledby="shT"><div id="sheetBody"></div></dialog>
<div hidden><input id="startDate"><div id="trips"></div><div id="zones"></div><div id="plan"></div><div id="days"></div><div id="driver"></div><p id="vehHint"></p><div id="vehicles"></div><details id="seatmap"><summary id="seatTitle"></summary><div id="seatBody"></div></details></div>
<p class="fine" id="fine"></p>
""" + credits + r"""
<details class="pcred"><summary>Place photos and authors</summary><p id="gCred"></p></details>
</div>
<div class="bar"><div><p><strong id="barTotal"></strong><span id="barInfo"></span></p><button type="button" class="gnext" id="gBarNext" data-wnext>Next</button><a id="wa2" target="_blank" rel="noopener" href="#" hidden>WhatsApp</a></div></div>
<script src="/season/spots.js"></script>
<script src="/season/live.js?v=1"></script>
<script src="/car/places.js?v=1"></script>
"""

EXTRA = r"""
// ---------- Step-by-step booking, 3 steps. Prices and the WhatsApp message come from the script above. ----------
const G_STEPS = ['Your trip','Your days','Send your plan'];
// Hotel search: our partner hotels first, then free place search (Photon, OpenStreetMap data) inside the chosen region only
const G_BOX = {seoul:'126.60,37.35,127.25,37.75', busan:'128.75,34.95,129.35,35.40', jeju:'126.10,33.15,127.00,33.60'};
const G_AT = {seoul:[37.56,126.98], busan:[35.16,129.06], jeju:[33.50,126.53]};
const G_HOTELS = {seoul:['Travelodge Myeongdong Namsan','Travelodge Myeongdong Euljiro','Migliore Hotel Seoul Myeongdong','Hotel The Designers Cheongnyangni','Hamilton Hotel Itaewon'], busan:[], jeju:['Ramada Jeju City Hotel']};
// Zones in /season/spots.js that lie on each day route (same table as /trip/)
const G_CODE = {seoul:'SEL', busan:'BUS', jeju:'JJU'};
const G_CITY = ['palace','namsan','itaewon','yeouido','dongdaemun','myeongdong','seongsu','coex'];
const G_Z = {seoul:G_CITY, busan:['haeundae','nampo','gijang'], jeju:['jejusi'], jejue:['east'], jejus:['south','west']};
// Zones split into parts that make one real day (12/29 01:34 MOON). z = zones in spots.js, tip = what to choose for a mix.
// s = short names for the zone list. ski / fest = only while open, dates in /season/live.js (12/29 07:42 MOON).
const G_PARTS = {
  gg:[{t:'Everland',s:'Everland',lead:'The biggest theme park in Korea, about an hour from Seoul. It fills the whole day.',places:['Everland'],z:['everland']},
      {t:'Suwon Hwaseong Fortress · Korean Folk Village',s:'Suwon Fortress · Folk Village',lead:'Old Korea in one day: a UNESCO fortress and a folk village, about an hour south of Seoul.',places:['Suwon Hwaseong Fortress','Korean Folk Village']},
      {t:'Paju DMZ · Imjingak',s:'Paju DMZ',lead:'The border with North Korea and the outlets, about an hour north of Seoul.',places:['Paju DMZ','Imjingak Park','Paju outlets']},
      {t:'Incheon Chinatown · Wolmido · Songdo',s:'Incheon Chinatown',lead:'Old port streets, the seaside and a modern canal park, close to the airport.',places:['Incheon Chinatown','Wolmido','Songdo Central Park','Ganghwa Island'],z:['airport']}],
  nami:[{t:'Nami Island · Petite France · Morning Calm',s:'Nami Island · Petite France',lead:'The classic day out of Seoul. Most guests mix two or three of these.',places:['Nami Island','Petite France','Garden of Morning Calm','Rail bike'],z:['nami'],tip:'Alpaca World on the same day? Choose “Alpaca World · Nami Island · rail bike” instead.'},
        {t:'Pocheon Art Valley · Herb Island',s:'Pocheon Art Valley',lead:'A quarry lake between cliffs and a herb garden, north of Seoul.',places:['Pocheon Art Valley','Herb Island']}],
  viv:[{t:'Vivaldi Park ski resort · Snowyland',s:'Vivaldi Park',lead:'A day on the slopes, or just sledding and snow play at Snowyland.',places:['Vivaldi Park ski resort','Snowyland'],ski:'vivaldi'}],
  alp:[{t:'Alpaca World · Nami Island · rail bike',s:'Alpaca World',lead:'Alpacas in the hills, often mixed with Nami Island or the rail bike.',places:['Alpaca World','Nami Island','Rail bike','Petite France','Garden of Morning Calm'],z:['nami']},
       {t:'Chuncheon · Legoland',s:'Chuncheon',lead:'The lake city east of Seoul.',places:['Legoland Korea','Chuncheon','Rail bike']},
       {t:'Hwacheon Ice Festival',s:'Hwacheon Ice Festival',lead:'Ice fishing for trout on a frozen river, once a year in January.',places:['Hwacheon Sancheoneo Ice Festival'],fest:'hwacheon'}],
  yp:[{t:'Daegwallyeong sheep farm · Yongpyong',s:'Daegwallyeong · Yongpyong',lead:'High country: sheep farms and a big mountain resort.',places:['Daegwallyeong sheep farm','Yongpyong ski resort','Alpensia'],skiPlace:{'Yongpyong ski resort':'yongpyong'}}],
  gn:[{t:'Gangneung · Jumunjin',s:'Gangneung',lead:'The east coast beaches.',places:['Gyeongpo Beach','Jumunjin']},{t:'Sokcho · Mt. Seorak',s:'Sokcho · Mt. Seorak',lead:'Mountain and sea in the far north-east.',places:['Mt. Seorak cable car','Sokcho']}]};
// Is it open on that day? 'yes' | 'no' | 'ask' (the closing date is not announced yet, or it is a later winter)
const gFmt = iso => new Date(iso+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function gSki(id,k){ const L=((window.LIVE||{}).ski||{})[id]; if(!L) return {st:'ask',txt:'Ask us if it is open on your date.'};
  const win=gFmt(L.from)+' to '+gFmt(L.to); if(!S.start) return {st:'ask',txt:'The ski season is '+win+'.',win};
  const d=gIso(k), m=d.slice(5), winter=m>='12-10'||m<='02-25';
  if(d>=L.from&&d<=L.to) return L.open===false?{st:'ask',txt:L.name+' is closed for now. We check your date before you pay.',win}:{st:'yes',txt:'Open on '+gDate(k)+'. The season is '+win+(L.sure?'.':', and the closing day can still change.'),win};
  if(d>L.to&&(winter||(!L.sure&&m<='03-20'&&d.slice(0,4)===L.to.slice(0,4)))) return {st:'ask',txt:'The dates for that season are not announced yet. We check before you pay.',win};
  return {st:'no',txt:'The ski slopes are closed on '+gDate(k)+'. The season is '+win+'.',win}; }
function gFest(id,k){ const L=((window.LIVE||{}).fest||{})[id]; if(!L||!S.start) return false; const d=gIso(k); return d>=L.from&&d<=L.to; }
const gShown = (p,k) => !p.fest||gFest(p.fest,k);                      // a festival part is there only while it is on
const gShut = (p,k) => p.ski&&gSki(p.ski,k).st==='no';                 // a ski part stays in the list but cannot be picked
const gPlaces = (I,k) => (I.places||[]).filter(p=>gInMonths(p,k)&&!((I.skiPlace||{})[p]&&gSki(I.skiPlace[p],k).st==='no'));
const gPart = d => { const P=G_PARTS[d.ref]; return P?P[d.part||0]:Object.assign({t:(gItem(d)||{}).label,z:G_Z[d.ref]},INFO[d.ref]||{}); };
const W = {step:0, mode:'one', n:3, regions:['seoul'], days:[], open:0, sug:null, cal:{open:true, picking:false, nodate:false, ym:null}};
const gNewDay = (kind,g,ref) => ({kind, region:g, svc:kind==='air'?'transfer':'charter', ref:ref||(kind==='air'?ROUTES[g][0].id:DEST[g][0].id), air:false, van:false, place:'', flight:'', go:'', stn:'', places:[], mine:[], more:false, custom:false});
function gShape(){
  if(W.mode==='one'&&!W.cal.picking) W.regions=W.regions.slice(0,1);
  const n=W.mode==='one'?1:W.n, R=W.regions.length?W.regions:['seoul'], first=R[0], last=R[R.length-1];
  // Days the guest has not touched are refilled: arrival first, departure last, a day tour in between, regions in order
  const def=k=>{ if(n===1) return Object.assign(gNewDay('tour',first),{kind:''}); if(k===0) return gNewDay('air',first);
    if(k===n-1) return gNewDay('air',last,(ROUTES[last].find(x=>x.tip)||ROUTES[last][ROUTES[last].length-1]).id);
    return gNewDay('tour',R[Math.min(R.length-1,Math.floor(k*R.length/n))]); };
  W.days=W.days.slice(0,n); for(let k=0;k<n;k++){ const o=W.days[k]; if(!o||!o.touched){ W.days[k]=def(k); if(o&&o.place) W.days[k].place=o.place; } }
  W.days.forEach(d=>{ if(!R.includes(d.region)){ const k=d.kind; Object.assign(d,gNewDay(k&&k!=='none'?k:'tour',first),{kind:k}); } });
  if(W.open>=n) W.open=0;
  gSync();
}
function gSync(){ W.days.forEach((d,k)=>{ if(d.kind!=='tour'||!G_PARTS[d.ref]) return; const p=G_PARTS[d.ref][d.part||0]; if(gShown(p,k)&&!gShut(p,k)) { d.places=(d.places||[]).filter(x=>!(p.skiPlace&&p.skiPlace[x]&&gSki(p.skiPlace[x],k).st==='no')); return; } if(p.fest) d.part=0; else d.ref='alp',d.part=0; d.places=(d.places||[]).filter(x=>(d.mine||[]).includes(x)); });
  W.days.forEach((d,k)=>{ d.off=k; d.svc=d.kind==='air'?'transfer':'charter'; if(d.svc==='transfer') d.air=false; if(!d.air||!vanOK(d)) d.van=false; }); S.days=W.days.filter(d=>d.kind==='air'||d.kind==='tour'); }
const gIso = k => { const t=new Date(S.start+'T00:00:00'); t.setDate(t.getDate()+k); return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); };
const gDate = k => S.start ? new Date(gIso(k)+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}) : 'Day '+(k+1);
dayLabel = function(i){ const d=S.days[i], k=d&&d.off!=null?d.off:i; return 'Day '+(i+1)+(S.start?' · '+gDate(k):''); };
const gLines = () => { let i=0; $('lines').querySelectorAll('tr:not(.total)').forEach(tr=>{ const d=S.days[i++]; if(!d||d.svc!=='charter') return; const sp=tr.querySelector('span'); if(sp) sp.innerHTML=esc(G_PARTS[d.ref]?gPart(d).t:gItem(d).label)+(d.air?' · airport or station':'')+(d.van?' · luggage van':'')+(d.places.length?'<br>'+esc(d.places.join(' > ')):''); }); };
const gBase = summary;
summary = function(){
  const L=gBase().split('\n'); let i=0;
  const out=L.map(x=>{ if(!/^Day \d/.test(x)) return x; const d=S.days[i++]; if(!d||d.svc!=='charter') return x; const c=x.lastIndexOf(' - '); return x.slice(0,c)+((G_PARTS[d.ref]||[]).length>1?' | Area: '+gPart(d).t:'')+(d.places.length?' | Places: '+d.places.join(' > '):'')+x.slice(c); });
  const nm=$('gName').value.trim(), msg=$('gMsg').value.trim().replace(/\s+/g,' ');
  if(nm) out.push('Name: '+$('gTitle').value+' '+nm);
  if(msg) out.push('Note: '+msg);
  return out.join('\n');
};
const gItem = d => (d.svc==='transfer'?ROUTES[d.region]:DEST[d.region]).find(x=>x.id===d.ref);
const gAmt = d => { const r=price(d,chosen()); return r.amt==null?'On request':rm(r.amt); };
const gZoneAmt = (g,x) => price({region:g,svc:'charter',ref:x.id,air:false,van:false},chosen()).amt;
// Zones that cost the same for the chosen vehicle are shown as one zone
function gGroups(g){ const out=[]; DEST[g].filter(x=>!x.half).forEach(x=>{ const a=gZoneAmt(g,x), solo=x.half||x.id==='sb'||a==null, m=!solo&&out.find(q=>!q.solo&&q.amt===a); m?m.items.push(x):out.push({amt:a,solo,items:[x]}); }); return out; }
// Seoul stops that fit on the way back from a day trip, at the same price
const gNear = d => d.region!=='seoul'||['seoul','sb','jj'].includes(d.ref)||d.ref==='gg'&&!d.part?[]:['Myeongdong','Dongdaemun','Starfield COEX Library','N Seoul Tower'];
const G_MON = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
// "Tangerine picking (Nov to Feb)": shown only when the day falls in those months
const gInMonths = (p,k) => { const m=/\((\w{3})\w* to (\w{3})\w*\)/.exec(p); if(!m||!S.start) return true; const a=G_MON.indexOf(m[1].toLowerCase()), b=G_MON.indexOf(m[2].toLowerCase()), c=+gIso(k).slice(5,7)-1; return a<0||b<0||(a<=b?c>=a&&c<=b:c>=a||c<=b); };
const gIn = (s,d) => { const m=d.slice(5); return s.dates?s.dates.some(w=>d>=w[0]&&d<=w[1]):(s.win||[]).some(w=>w[0]<=w[1]?(m>=w[0]&&m<=w[1]):(m>=w[0]||m<=w[1])); };
const gSeason = (d,k) => !S.start||!window.SPOTS ? [] : SPOTS.filter(s=>s.r===G_CODE[d.region]&&[].concat(s.zone).some(z=>(gPart(d).z||[]).includes(z))&&s.name_en&&gIn(s,gIso(k))).slice(0,4);
const gPill = (attr,val,on,txt,sub) => `<button type="button" class="pl" ${attr}="${val}" aria-pressed="${on}">${txt}${sub?`<small>${sub}</small>`:''}</button>`;
function gEditor(d,k){
  const many=W.days.length>1, R=W.regions;
  let h='<div class="ed"><p class="gq">What do you need?</p><div class="pills">'+gPill('data-wkind','air',d.kind==='air','Airport or station ride')+gPill('data-wkind','tour',d.kind==='tour','Car and driver for the day')+(many?gPill('data-wkind','none',d.kind==='none','No car this day'):'')+'</div>';
  if(d.kind!=='air'&&d.kind!=='tour') return h+'</div>';
  if(R.length>1) h+='<p class="gq">Where?</p><div class="pills">'+R.map(g=>gPill('data-wreg',g,d.region===g,REGION[g])).join('')+'</div>';
  const hotel=`<p class="gq">Your hotel in ${REGION[d.region]} <small>Type the name and pick it, or just type it. You can add it later.</small></p><div class="sug"><input class="gin" data-whotel="${k}" value="${esc(d.place)}" placeholder="Hotel name or address" autocomplete="off" aria-label="Hotel name or address"><ul id="gSug${k}" hidden></ul></div>`;
  const flight=`<p class="gq">Flight or train <small>Number and time. A late flight costs nothing extra.</small></p><input class="gin" data-wflight="${k}" value="${esc(d.flight)}" placeholder="MH66, lands 06:30" aria-label="Flight or train number and time">`;
  if(d.kind==='air'){
    const it=gItem(d), n=pax(), R=ride(d.ref), bp=meetTxt(d,R), A=x=>{ const r=price({region:d.region,svc:'transfer',ref:x.id},chosen()); return r.amt==null?'On request':rm(r.amt); };
    h+=`<p class="gq">Which ride? <small>One way. ${n<=5&&!R.v?'One van takes up to 5 people and their bags':'For '+n+' people: '+rideTxt(R)}.${n>10?' Add your bags below: if they do not fit, a luggage van is added.':''}</small></p><div class="pills col">`+ROUTES[d.region].map(x=>gPill('data-wref',x.id,d.ref===x.id,x.label,A(x))).join('')+'</div>'+flight+hotel
      +`<p class="gnote">${bp||it.sign||it.tip||'Your driver meets you at the hotel entrance or the arrival gate.'} Fuel, tolls and parking are paid. The price is the same at night.</p>`;
  } else {
    const G=gGroups(d.region), gi=Math.max(0,G.findIndex(q=>q.items.some(x=>x.id===d.ref))), mine=G[gi], it=gItem(d), I=gPart(d), many2=G.length>1;
    const parts=q=>q.items.flatMap(x=>(G_PARTS[x.id]||[{t:x.label,s:x.label}]).map((p,i)=>Object.assign({ref:x.id,i},p))).filter(p=>gShown(p,k)), amt=q=>q.amt==null?'On request':rm(q.amt);
    const name=q=>parts(q).filter(p=>!gShut(p,k)).map(p=>p.s||p.t).join(' · ')||parts(q).map(p=>p.s||p.t).join(' · ');
    if(!d.custom||!many2){
      h+='<p class="gq">Which zone? <small>One price per zone for the whole vehicle'+(it&&it.half?', 5 hours':', 10 hours')+'.</small></p><div class="pills col">'+G.map((q,i)=>{ const P=parts(q), o=P.find(p=>!gShut(p,k)), t=o||P[0];
        return `<button type="button" class="pl zn" data-wpart="${t.ref},${t.i}" aria-pressed="${i===gi}" ${o?'':'disabled'}><span><b>Zone ${String.fromCharCode(65+i)}</b>${name(q)}</span><small>${o?amt(q):'Closed on your date'}</small></button>`; }).join('')+'</div>';
    } else h+=`<p class="gq">Your zone</p><div class="zone1"><span>Zone ${String.fromCharCode(65+gi)} · ${name(mine)}<small>${amt(mine)} for the whole vehicle</small></span><button type="button" class="glink" data-wcustom="0">Change zone</button></div>`;
    const PP=parts(mine); if(PP.length>1) h+='<p class="gq">Where exactly? <small>Same price. Each one is a full day.</small></p><div class="pills">'+PP.map(p=>`<button type="button" class="pl" data-wpart="${p.ref},${p.i}" aria-pressed="${d.ref===p.ref&&(d.part||0)===p.i}" ${gShut(p,k)?'disabled':''}>${p.t}${gShut(p,k)?'<small>Closed on your date</small>':p.fest?'<small>'+gFmt(LIVE.fest[p.fest].from)+' to '+gFmt(LIVE.fest[p.fest].to)+'</small>':''}</button>`).join('')+'</div>';
    const ski=I.ski||Object.values(I.skiPlace||{})[0], sk=ski&&gSki(ski,k);
    h+=`<p class="gnote">${I.lead||''}${I.tip?' '+I.tip:''} <button type="button" class="glink" data-open="${[d.region,'charter',d.ref].join(',')}">Prices by vehicle and an example day</button></p>`
      +(sk?`<p class="${sk.st==='yes'?'gopen':'gwarn'}">${ski==='yongpyong'?'Yongpyong ski resort: ':''}${sk.txt}</p>`:'');
    // Places with a photo and one line. Tap to add (12/29 07:42 MOON)
    const all=gPlaces(I,k), max=d.ref==='seoul'||d.ref==='seoulh'?4:3, list=d.more?all:all.slice(0,6), own=all.filter(p=>!d.places.includes(p)), near=gNear(d).filter(p=>!d.places.includes(p));
    h+='<p class="gq">Places you want to see <small>Tap to add. You can skip this, and we plan the day with you on WhatsApp.</small></p>'
      +(d.places.length?`<ol class="plist" data-k="${k}">`+d.places.map((p,i)=>`<li data-p="${esc(p)}"><button type="button" data-grip aria-label="Move ${esc(p)}">≡</button><i>${i+1}</i><span>${esc(p)}</span><button type="button" data-wdel="${i}" aria-label="Remove ${esc(p)}">×</button></li>`).join('')+'</ol>'+(d.places.length>1?'<p class="gnote" style="margin:0 0 10px">Drag ≡ to change the order.</p>':''):'')
      +'<div class="pcs">'+list.map(p=>{ const q=(window.PLACES||{})[p]||{}, on=d.places.includes(p); return `<button type="button" class="pc" data-wtog="${esc(p)}" aria-pressed="${on}">${q.u?`<img src="${q.u}" alt="" loading="lazy" width="96" height="72" onerror="gRetry(this)">`:''}<span><b>${esc(p.replace(/ \(.*\)$/,''))}</b><small>${esc(q.d||'')}</small></span><em>${on?'Added':'+ Add'}</em></button>`; }).join('')+'</div>'
      +(all.length>6&&!d.more?`<p style="margin:10px 0 0"><button type="button" class="glink" data-wmore>Show all ${all.length} places</button></p>`:'')
      +(all.length>1&&!d.places.length?'<p style="margin:10px 0 0"><button type="button" class="glink" data-wsuggest>Use our suggested day</button></p>':'')
      +`<div class="gown"><input class="gin" id="gOwn${k}" data-wown="${k}" maxlength="60" placeholder="Somewhere else? Type the place" aria-label="Another place you want to see" autocomplete="off"><button type="button" class="glink" data-wownadd="${k}">+ Add</button></div>`;
    const picks=gSeason(d,k).filter(s=>!d.places.includes(s.name_en));
    if(picks.length) h+='<div class="season"><b>In season around '+gDate(k)+'</b>'+picks.map(s=>{ const t=(s.en||'').split(' — '), n=t[0]===s.name_en&&t[1]?t[1][0].toUpperCase()+t[1].slice(1):t[0]; return `<button type="button" data-wadd="${esc(s.name_en)}"><span>${esc(s.name_en)}<small>${esc(n)}</small></span><em>+ Add</em></button>`; }).join('')+'<small>Usual dates. Flowers and events can shift by a week or two, so we check before your trip.</small></div>';
    if(near.length) h+='<p class="gnote"><b>Seoul on the way back?</b> Fine if time allows, at the same price:</p><div class="chipz">'+near.map(p=>`<button type="button" data-wadd="${esc(p)}">${p}</button>`).join('')+'</div>';
    if(d.places.length>max) h+=`<p class="gwarn">That is a lot for one day. About ${max} places fit here. Send it anyway and we tell you what fits.</p>`;
    h+=`<p class="gq">Pick-up time</p><select class="gin" data-wgo="${k}" aria-label="Pick-up time">${d.air?`<option value="" ${startOf(d)==='flight arrival'?'selected':''}>When my flight or train arrives</option>`:''}${startsOf(d).map(x=>`<option ${startOf(d)===x?'selected':''}>${x}</option>`).join('')}</select>`
      +`<label class="chk" style="margin-top:14px"><input type="checkbox" data-wair ${d.air?'checked':''}>I arrive or leave on this day. Pick us up or drop us at the airport or station, with our bags.</label>`
      +(d.air?flight:'')+(d.air&&d.region==='seoul'&&chosen()!=='staria'?'<p class="gnote">Landing at the airport? '+BUSPARK+'</p>':'')+hotel+(it&&it.tip?`<p class="gnote">${it.tip}</p>`:'');
  }
  return h+'</div>';
}
// Korean-speaking driver or English-speaking guide: what each one gives, in full
function gService(){
  const E=$('gEn'), tours=S.days.filter(d=>d.svc==='charter'), cur=chosen(); E.hidden=!tours.length; if(!tours.length) return;
  const days=tours.length+' day'+(tours.length>1?'s':''), V=VEH.find(v=>v.id===(cur||S.vehicle))||VEH[0], big=V.id!=='staria'; let add=0; const no=[];
  if(big) add=GUIDE*tours.length;
  else tours.forEach(d=>{ const z=gItem(d), full=d.ref==='seoulh'?DEST.seoul[0]:z; if(full.en==null){ no.push(z.label); return; } add+=full.en+(d.air?airEn(d):0)-(z.p.staria+(d.air?air(d,'staria'):0)); });
  const li=(c,t)=>`<li class="${c}">${t}</li>`, tooMany=big&&pax()>V.max-1, none=!big&&no.length===tours.length;
  E.innerHTML='<p class="gq">Who do you need with the car? <small>Tap to compare. You can change it any time.</small></p><div class="svcs">'
    +`<button type="button" class="svc" data-wen="kr" aria-pressed="${S.driver==='kr'}"><b>Korean-speaking driver<small>In your price</small></b><ul>`
      +li('y','Drives you door to door and waits at every stop')+li('y','At each sight you agree with the driver on the pick-up place and time')+li('y','We are with you on WhatsApp all day in Bahasa Melayu or English and pass messages to the driver')+li('y','Halal restaurant list and prayer places for your route')
      +li('i','Knows only simple English words. You talk through a translation app or our WhatsApp')+li('n','Does not walk with you or explain the sights')+'</ul></button>'
    +`<button type="button" class="svc" data-wen="en" aria-pressed="${S.driver==='en'}" ${(tooMany||none)&&S.driver!=='en'?'disabled':''}><b>${big?'English-speaking guide on board':'English-speaking driver-guide'}<small>${none?'Not offered here':'+'+rm(add)}</small></b><ul>`
      +(big?li('y','A licensed tour guide joins you, as well as the driver')+li('y','Tells you about Korea and its history in English, on the road and at the sights')+li('y','Walks with you at every sight')+li('y','Interprets between you and the driver on the spot')+li('y','Calls the driver, so you get on and off at the right place with less waiting')
           :li('y','Your driver is a licensed tour guide who speaks English. One person, not an extra one')+li('y','Tells you about Korea and its history in English, on the road and at the sights')+li('y','Walks with you at the sights')+li('i','At Myeongdong, Hongdae, Seongsu, Bukchon, Ikseon-dong and N Seoul Tower parking is hard, so the guide explains in the car, drops you off and picks you up'))
      +li('y','The same WhatsApp help, halal list and prayer places')+'</ul></button></div>'
    +'<p class="gnote">'+(none?'':(S.driver==='en'?'Added to your price: ':'The English-speaking option adds ')+rm(add)+' ('+won(add)+') for '+days+'. ')+'Entrance tickets and meals are not included with either.'
    +(!big&&tours.some(d=>d.ref==='seoulh')?' The English-speaking driver-guide is booked by the full day, so a half day becomes a full day.':'')+(no.length?' The English-speaking driver-guide is not offered for '+no.join(', ')+'. Ask us on WhatsApp.':'')+(tooMany?' Your group fills every seat, so there is no seat for a guide in this vehicle.':'')+'</p>';
}
function gVehicles(){
  const p=pax(), rec=recommended(), cur=chosen(), g=W.regions[0]||'seoul', z=DEST[g][0];
  $('gVehHint').textContent = rec ? 'We suggest the '+VEH.find(v=>v.id===rec).name+' for '+p+' '+(p===1?'person':'people')+'.'+(p>=16&&p<=18?' Moving to another city with all your bags? Pick the 45-seat coach: a luggage van does not follow between cities.':' You can pick a bigger one.') : 'Your group needs more than one vehicle. Send us your plan and we quote it.';
  $('gVeh').innerHTML=VEH.map(v=>{ const bad=p>maxOf(v), a=z.p[v.id];
    return `<button type="button" class="vc" data-wveh="${v.id}" aria-pressed="${cur===v.id}" ${bad?'disabled':''}>${rec===v.id?'<em>Best for your group</em>':''}<img src="seats/photo-${v.id}.webp" width="800" height="500" alt="" onerror="this.style.visibility='hidden'"><b>${v.name}</b><small>${v.id==='staria'?'Up to 6 with bags, 9 without':'Up to '+v.max+' people'}</small><small>${bad?'Not enough seats':a==null?'Price on request':REGION[g]+' day from '+rm(a)}</small></button>`; }).join('');
}
// Calendar: first tap = the day, second tap = the last day
const gToday = () => firstDay();   // first day a guest can pick
const gAdd = (iso,k) => { const t=new Date(iso+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+k); return t.toISOString().slice(0,10); };
function gCalendar(){
  const C=W.cal, today=gToday(), n=W.mode==='one'?1:W.n; C.ym=C.ym||(S.start||today).slice(0,7);
  if(C.nodate){ $('gCal').innerHTML='<div class="pills">'+gPill('data-wmode','one',W.mode==='one','One day')+gPill('data-wmode','range',W.mode==='range','A few days')+'</div><p class="gnote"><button type="button" class="glink" data-wcal="dates">I know my dates</button></p>'; return; }
  const txt=!S.start?'Choose your dates':n===1?gDate(0):gDate(0)+' to '+gDate(n-1)+' · '+n+' days';
  let h=`<button type="button" class="calf" data-wcal="toggle" aria-expanded="${C.open}"><span>${txt}</span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>`;
  if(C.open){ const [y,m]=C.ym.split('-').map(Number), lead=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7, len=new Date(Date.UTC(y,m,0)).getUTCDate(), end=S.start?gAdd(S.start,n-1):'', last=C.picking?gAdd(S.start,13):'';
    h+=`<div class="cal"><div class="calh"><button type="button" data-wcal="prev" aria-label="Month before" ${C.ym<=today.slice(0,7)?'disabled':''}>‹</button><span>${new Date(Date.UTC(y,m-1,1)).toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})}</span><button type="button" data-wcal="next" aria-label="Next month">›</button></div><div class="calg">`+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat(lead);
    for(let d=1;d<=len;d++){ const iso=C.ym+'-'+String(d).padStart(2,'0'), a=iso===S.start, z=iso===end, mid=S.start&&iso>S.start&&iso<end;
      h+=`<div class="cell ${n>1&&a?'l':n>1&&z?'r':''}"><button type="button" data-wday="${iso}" class="${a||z?'end':mid?'mid':''}" aria-pressed="${!!(a||z||mid)}" ${iso<today||(last&&iso>last)?'disabled':''}>${d}</button></div>`; }
    h+='</div>'+(C.picking?`<div class="calt"><span>More than one day? Tap the last day.</span><button type="button" data-wcal="done">Just ${new Date(S.start+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</button></div>`:'')+'</div>'; }
  if(!S.start) h+='<p class="gnote"><button type="button" class="glink" data-wcal="none">I do not know my dates yet</button></p>';
  $('gCal').innerHTML=h;
}
function gOK(){ if(W.step===0) return W.regions.length>0&&!!chosen(); if(W.step===1) return W.days.every(d=>d.kind)&&S.days.length>0; return true; }
function gRender(){
  const last=G_STEPS.length-1;
  $('gH').textContent=G_STEPS[W.step]; $('gbar').innerHTML=G_STEPS.map((_,i)=>`<i class="${i<=W.step?'on':''}"></i>`).join('');
  document.querySelectorAll('[data-step]').forEach(el=>el.hidden=+el.dataset.step!==W.step);
  $('gNo').textContent='Step '+(W.step+1)+' of '+G_STEPS.length;
  gCalendar();
  $('gMore').innerHTML='<button type="button" class="glink" data-wn="1">+ Add a day</button>'+(W.days.length>1?' &nbsp; <button type="button" class="glink" data-wn="-1">Remove the last day</button>':'');
  $('gRegQ').innerHTML='Where in Korea?'+(W.mode==='range'?' <small>Choose every place you will stay.</small>':'');
  $('gReg').innerHTML=Object.keys(REGION).map(g=>gPill('data-wregion',g,W.regions.includes(g),REGION[g])).join('');
  gVehicles();
  if(W.step===1&&!gRender.soft) $('gDays').innerHTML=W.days.map((d,k)=>{ const open=k===W.open||W.days.length===1, it=d.kind==='air'||d.kind==='tour'?gItem(d):null;
      return `<div class="gday ${open?'open':''}" data-day="${k}"><button type="button" data-wopen="${k}" aria-expanded="${open}"><span><b>${gDate(k)}</b>${d.kind==='none'?'No car this day':it?(d.kind==='tour'&&G_PARTS[d.ref]?gPart(d).t:it.label)+(d.svc==='charter'&&d.air?' + airport':''):'Choose what you need'}</span><em>${it?gAmt(d):''}</em></button>${open?gEditor(d,k):''}</div>`; }).join('');
  gRender.soft=false;
  gService();
  document.querySelectorAll('[data-wback]').forEach(b=>b.disabled=W.step===0);
  document.querySelectorAll('[data-wnext]').forEach(b=>{ b.disabled=!gOK(); b.hidden=W.step===last; b.textContent=W.step===last-1?'See my plan':'Next'; });
  $('wa2').hidden=W.step!==last;
  if(!S.days.length){ const v=chosen()||'staria', g=W.regions[0]||'seoul', a=DEST[g][0].p[v]; $('barTotal').textContent=a==null?'Price on request':'From '+rm(a); $('barInfo').textContent=VEH.find(x=>x.id===v).name+' · '+REGION[g]+' day'; }
}
const kBase = render;
render = function(){ kBase(); gLines(); gRender(); };
const gGo = () => { gSync(); norm(); render(); };
const gTop = () => $('gcard').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled) return; const D=b.dataset, box=b.closest('[data-day]'), k=box?+box.dataset.day:W.open, d=W.days[k];
  if(D.wmode){ W.mode=D.wmode; W.n=W.mode==='one'?1:Math.max(3,W.n); gShape(); }
  else if(D.wn){ const n=Math.max(1,Math.min(14,W.days.length+ +D.wn)); W.mode=n>1?'range':'one'; W.n=n; gShape(); if(+D.wn>0) W.open=n-1; }
  else if(D.wday){ const C=W.cal; if(C.picking&&D.wday>=S.start){ const n=Math.round((Date.parse(D.wday)-Date.parse(S.start))/864e5)+1; W.mode=n>1?'range':'one'; W.n=n; C.picking=false; C.open=false; } else { S.start=D.wday; W.mode='one'; W.n=1; C.picking=true; } gShape(); }
  else if(D.wcal){ const C=W.cal, a=D.wcal; if(a==='toggle') C.open=!C.open; else if(a==='done'){ C.picking=false; C.open=false; gShape(); } else if(a==='none') C.nodate=true; else if(a==='dates'){ C.nodate=false; C.open=true; } else { const [y,m]=C.ym.split('-').map(Number); C.ym=new Date(Date.UTC(y,m-1+(a==='next'?1:-1),1)).toISOString().slice(0,7); } }
  else if(D.wregion){ if(W.mode==='one') W.regions=[D.wregion]; else { const i=W.regions.indexOf(D.wregion); i<0?W.regions.push(D.wregion):W.regions.length>1&&W.regions.splice(i,1); W.regions.sort((a,c)=>Object.keys(REGION).indexOf(a)-Object.keys(REGION).indexOf(c)); } gShape(); }
  else if(D.wveh){ S.vehicle=D.wveh===recommended()?'auto':D.wveh; }
  else if(b.hasAttribute('data-wnext')){ if(!gOK()) return; if(W.cal.picking){ W.cal.picking=false; W.cal.open=false; } W.step=Math.min(G_STEPS.length-1,W.step+1); if(W.step===1) gShape(); gGo(); return gTop(); }
  else if(b.hasAttribute('data-wback')){ W.step=Math.max(0,W.step-1); gGo(); return gTop(); }
  else if(D.wopen!=null&&D.wopen!==''){ if(W.days.length>1) W.open=W.open===+D.wopen?-1:+D.wopen; }
  else if(D.wkind){ const g=d.region, keep={place:d.place,flight:D.wkind==='air'?d.flight:''}; Object.assign(d,D.wkind==='none'?{kind:'none'}:gNewDay(D.wkind,g),keep,{touched:true}); }
  else if(D.wreg){ Object.assign(d,gNewDay(d.kind,D.wreg),{touched:true}); }
  else if(D.wref||D.wpart){ const [r,pi]=(D.wpart||D.wref).split(','); if(D.wpart||d.ref!==r) d.part=+(pi||0); d.ref=r; d.touched=true; if(d.kind==='tour'){ d.custom=true; d.more=false; const ok=new Set([...(gPart(d).places||[]),...d.mine,...gNear(d),...gSeason(d,k).map(s=>s.name_en)]); d.places=d.places.filter(p=>ok.has(p)); } }
  else if(D.wcustom){ d.custom=D.wcustom==='1'; }
  else if(D.wtog){ const i=d.places.indexOf(D.wtog); i<0?d.places.push(D.wtog):d.places.splice(i,1); d.custom=true; }
  else if(b.hasAttribute('data-wmore')){ d.more=true; }
  else if(D.wownadd!=null&&D.wownadd!==''){ gOwn(+D.wownadd); }
  else if(b.id==='gTBtn'){ gTitles(b.getAttribute('aria-expanded')!=='true'); return; }
  else if(D.wtitle){ $('gTitle').value=D.wtitle; $('gTTxt').textContent=D.wtitle; gTitles(false); $('gTBtn').focus(); links(); return; }
  else if(D.wadd){ if(!d.places.includes(D.wadd)) d.places.push(D.wadd); d.custom=true; }
  else if(D.wdel!=null&&D.wdel!==''){ d.places.splice(+D.wdel,1); }
  else if(b.hasAttribute('data-wsuggest')){ d.places=gPlaces(gPart(d),k).slice(0,d.ref==='seoul'?4:3); }
  else if(D.wen){ S.driver=D.wen; }
  else if(D.wpick!=null&&D.wpick!==''){ const s=W.sug[+D.wpick]; d.place=s; W.days.forEach(x=>{ if(x!==d&&x.region===d.region&&!x.place) x.place=s; }); }
  else return;
  gGo();
});
document.addEventListener('change',e=>{ const el=e.target, box=el.closest('[data-day]'); if(!box) return; const d=W.days[+box.dataset.day];
  if(el.hasAttribute('data-wair')){ d.air=el.checked; if(!d.air) d.flight=''; gGo(); }
  else if(el.dataset.wgo!=null){ d.go=el.value; gRender.soft=true; gGo(); } });
// A place the guest types. Characters that divide the WhatsApp message are taken out.
function gOwn(k){ const d=W.days[k], v=$('gOwn'+k).value.replace(/[|>₩\n]/g,' ').replace(/\s+/g,' ').trim().slice(0,60); if(!v) return; if(!d.places.includes(v)) d.places.push(v); if(!d.mine.includes(v)) d.mine.push(v); d.custom=true; }
function gTitles(open){ $('gTPop').hidden=!open; $('gTBtn').setAttribute('aria-expanded',open); const v=$('gTitle').value; $('gTPop').querySelectorAll('[data-wtitle]').forEach(x=>x.setAttribute('aria-selected',x.dataset.wtitle===v)); }
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.wown!=null){ e.preventDefault(); gOwn(+e.target.dataset.wown); gGo(); } if(e.key==='Escape'&&!$('gTPop').hidden){ gTitles(false); $('gTBtn').focus(); } });
$('gCred').innerHTML=Object.entries(window.PLACES||{}).filter(([,q])=>q.u).map(([n,q])=>`<a target="_blank" rel="noopener" href="${q.p}">${esc(n)}</a> by ${esc(q.by)} (${q.lic})`).join(', ')+'. Photos are cropped.';
// Commons slows down when many photos load at once: try twice more, then show the words alone.
function gRetry(im){ const n=+(im.dataset.n||0); if(n>=2) return im.remove(); im.dataset.n=n+1; const u=im.src; setTimeout(()=>{ im.removeAttribute('src'); im.src=u; },1500*(n+1)); }
let gTimer=0, gSeq=0;
document.addEventListener('input',e=>{ const el=e.target;
  if(el.id==='gName'||el.id==='gMsg'||el.id==='gTitle') return links();
  if(el.dataset.wflight!=null){ W.days[+el.dataset.wflight].flight=el.value; return links(); }
  if(el.dataset.whotel==null) return;
  const k=+el.dataset.whotel, d=W.days[k], q=el.value.trim(), U=$('gSug'+k), g=d.region; d.place=el.value; links();
  const show=rows=>{ W.sug=rows.map(r=>r[0]); U.hidden=!rows.length; U.innerHTML=rows.map((r,i)=>`<li><button type="button" data-wpick="${i}">${esc(r[0])}<small>${esc(r[1])}</small></button></li>`).join(''); };
  clearTimeout(gTimer); if(q.length<3){ U.hidden=true; return; }
  const ours=G_HOTELS[g].filter(n=>q.toLowerCase().split(/\s+/).every(w=>n.toLowerCase().includes(w))).map(n=>[n,REGION[g]]); show(ours);
  gTimer=setTimeout(()=>{ const my=++gSeq, at=G_AT[g];
    // Only the typed hotel name is sent. Results are limited to places to stay inside the chosen region.
    fetch('https://photon.komoot.io/api/?limit=10&lang=en&bbox='+G_BOX[g]+'&lat='+at[0]+'&lon='+at[1]+['hotel','guest_house','hostel','motel','apartment'].map(t=>'&osm_tag=tourism:'+t).join('')+'&q='+encodeURIComponent(q)).then(r=>r.json()).then(j=>{ if(my!==gSeq||!U.isConnected) return;
      const seen=new Set(ours.map(r=>r[0].toLowerCase())), rows=(j.features||[]).map(f=>f.properties).filter(p=>p.countrycode==='KR'&&p.name).map(p=>[p.name,[p.street,p.district,p.city].filter(Boolean).join(', ')]).filter(r=>!seen.has(r[0].toLowerCase())&&seen.add(r[0].toLowerCase()));
      show(ours.concat(rows).slice(0,6)); }).catch(()=>{}); },350);
});
// Drag a chosen place up or down to change the order
let gDrag=null;
document.addEventListener('pointerdown',e=>{ const h=e.target.closest&&e.target.closest('[data-grip]'); if(!h) return; const li=h.closest('li'); gDrag={li,ul:li.parentNode}; li.classList.add('drag'); h.setPointerCapture(e.pointerId); e.preventDefault(); });
document.addEventListener('pointermove',e=>{ if(!gDrag) return; for(const s of gDrag.ul.children){ if(s===gDrag.li) continue; const r=s.getBoundingClientRect(); if(e.clientY>r.top&&e.clientY<r.bottom){ gDrag.ul.insertBefore(gDrag.li,e.clientY<r.top+r.height/2?s:s.nextSibling); break; } } });
const gDrop=()=>{ if(!gDrag) return; W.days[+gDrag.ul.dataset.k].places=[...gDrag.ul.children].map(x=>x.dataset.p); gDrag=null; gGo(); };
document.addEventListener('pointerup',gDrop); document.addEventListener('pointercancel',gDrop);
S.days=[]; gShape(); norm(); render();
"""

out = head + CSS + '</style>\n' + BODY + '<script>' + script + EXTRA + '</script>\n</body>\n</html>\n'
(ROOT / 'car/go').mkdir(exist_ok=True)
(ROOT / 'car/go/index.html').write_text(out)
print('car/go/index.html', len(out))
