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
.bar a#wa2{background:#3F8F56;color:#fff}
.gtitle{display:grid;grid-template-columns:110px 1fr;gap:14px}
select.gin{appearance:auto}
[hidden]{display:none!important}
.sheet .go{display:none}.sheet .in{padding-bottom:28px}
"""

WA_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3z"/></svg>'

BODY = r"""<div class="ribbon">Head office preview · step-by-step booking, trial · cost prices, margin not added yet</div>
<div class="wrap">
""" + nav + hero + r"""
<section class="gcard" id="gcard" aria-labelledby="gH">
  <h2 id="gH"></h2>
  <div class="gbar" id="gbar" aria-hidden="true"></div>

  <div data-step="0">
    <p class="gq">One day or a few days?</p>
    <div class="pills" id="gMode"></div>
    <p class="gq" id="gDateQ"></p>
    <input class="gin" type="date" id="startDate" aria-label="Date">
    <div id="gRange"></div>
    <p class="gq">Where in Korea? <small>You can choose more than one.</small></p>
    <div class="pills" id="gReg"></div>
  </div>

  <div data-step="1" hidden>
    <div id="gDays"></div>
    <p class="gnote"><b>Two areas in one day?</b> Fine if time allows. Choose the farther zone. The nearer places are listed under it at the same price.</p>
  </div>

  <div data-step="2" hidden>
    <p class="gq">How many people? <small>Count everyone. Infants need a seat too.</small></p>
    <div class="rows" id="party"></div>
    <p class="gq">Your vehicle</p>
    <p class="hint" id="vehHint"></p>
    <div class="veh" id="vehicles"></div>
    <details class="seatmap" id="seatmap" hidden><summary id="seatTitle"></summary><div id="seatBody"></div></details>
    <div class="genq" id="gEn" hidden></div>
  </div>

  <div data-step="3" hidden>
    <p class="gq">Your bags <small>A rough count is enough, and you can skip this. We check your luggage with you on WhatsApp.</small></p>
    <details class="bagbox" id="bagbox" open><summary id="bagSum">Will my bags fit?</summary>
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

  <div data-step="4" hidden>
    <p class="gq">Your name</p>
    <div class="gtitle"><select class="gin" id="gTitle" aria-label="Title"><option>Puan</option><option>Encik</option><option>Cik</option><option>Ms</option><option>Mr</option></select><input class="gin" id="gName" placeholder="Alia" autocomplete="name" aria-label="Your name"></div>
    <p class="gq">Anything we should know? <small>You can leave this empty.</small></p>
    <textarea class="gin" id="gMsg" rows="2" placeholder="Child seat, wheelchair, a place you must visit"></textarea>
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
<div hidden><div id="trips"></div><div id="zones"></div><div id="plan"></div><div id="days"></div><div id="driver"></div></div>
<p class="fine" id="fine"></p>
""" + credits + r"""
</div>
<div class="bar"><div><p><strong id="barTotal"></strong><span id="barInfo"></span></p><button type="button" class="gnext" id="gBarNext" data-wnext>Next</button><a id="wa2" target="_blank" rel="noopener" href="#" hidden>WhatsApp</a></div></div>
"""

EXTRA = r"""
// ---------- Step-by-step booking. Prices and the WhatsApp message come from the script above. ----------
const G_STEPS = ['When and where','What do you need each day?','People and vehicle','Bags','Send your plan'];
const G_AT = {seoul:[37.56,126.98], busan:[35.16,129.06], jeju:[33.50,126.53]};
const W = {step:0, mode:'one', n:3, regions:['seoul'], days:[], open:0, sug:null};
const gNewDay = (kind,g,ref) => ({kind, region:g, svc:kind==='air'?'transfer':'charter', ref:ref||(kind==='air'?ROUTES[g][0].id:DEST[g][0].id), air:false, van:false, place:'', flight:'', go:'', stn:'', places:[]});
function gShape(){
  const n=W.mode==='one'?1:W.n, R=W.regions.length?W.regions:['seoul'], first=R[0], last=R[R.length-1];
  // 손님이 건드리지 않은 날은 기본값으로 다시 채운다: 첫날 도착, 마지막 날 출국, 가운데는 지역 순서대로 하루 차량
  const def=k=>{ if(n===1) return Object.assign(gNewDay('tour',first),{kind:''}); if(k===0) return gNewDay('air',first);
    if(k===n-1) return gNewDay('air',last,(ROUTES[last].find(x=>x.tip)||ROUTES[last][ROUTES[last].length-1]).id);
    return gNewDay('tour',R[Math.min(R.length-1,Math.floor(k*R.length/n))]); };
  W.days=W.days.slice(0,n); for(let k=0;k<n;k++){ const o=W.days[k]; if(!o||!o.touched){ W.days[k]=def(k); if(o&&o.place) W.days[k].place=o.place; } }
  W.days.forEach(d=>{ if(!R.includes(d.region)){ const k=d.kind; Object.assign(d,gNewDay(k||'tour',first),{kind:k}); } });
  if(W.open>=n) W.open=0;
  gSync();
}
function gSync(){ W.days.forEach((d,k)=>{ d.off=k; d.svc=d.kind==='air'?'transfer':'charter'; if(d.svc==='transfer') d.air=false; if(!d.air||!vanOK(d)) d.van=false; }); S.days=W.days.filter(d=>d.kind==='air'||d.kind==='tour'); }
const gDate = k => { if(!S.start) return 'Day '+(k+1); const t=new Date(S.start+'T00:00:00'); t.setDate(t.getDate()+k); return t.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}); };
dayLabel = function(i){ const d=S.days[i], k=d&&d.off!=null?d.off:i; return 'Day '+(i+1)+(S.start?' · '+gDate(k):''); };
const gBase = summary;
summary = function(){
  const L=gBase().split('\n'); let i=0;
  const out=L.map(x=>{ if(!/^Day \d/.test(x)) return x; const d=S.days[i++]; if(!d||d.svc!=='charter'||!d.places.length) return x; const c=x.lastIndexOf(' - '); return x.slice(0,c)+' | Places: '+d.places.join(' > ')+x.slice(c); });
  const nm=$('gName').value.trim(), msg=$('gMsg').value.trim().replace(/\s+/g,' ');
  if(nm) out.push('Name: '+$('gTitle').value+' '+nm);
  if(msg) out.push('Note: '+msg);
  return out.join('\n');
};
const gItem = d => (d.svc==='transfer'?ROUTES[d.region]:DEST[d.region]).find(x=>x.id===d.ref);
const gAmt = d => { const r=price(d,chosen()); return r.amt==null?'On request':rm(r.amt); };
const gZones = g => DEST[g].filter(x=>!x.half||S.driver==='kr');
const gNear = d => { const z=gItem(d); if(!z||!z.p||d.ref==='sb') return []; const seen=new Set((INFO[d.ref]||{}).places||[]); return DEST[d.region].filter(x=>x.id!==d.ref&&!x.half&&x.id!=='sb'&&x.p.staria<=z.p.staria).flatMap(x=>(INFO[x.id]||{}).places||[]).filter(p=>!seen.has(p)&&seen.add(p)); };
const gPill = (attr,val,on,txt,sub) => `<button type="button" class="pl" ${attr}="${val}" aria-pressed="${on}">${txt}${sub?`<small>${sub}</small>`:''}</button>`;
function gEditor(d,k){
  const many=W.days.length>1, R=W.regions;
  let h='<div class="ed"><p class="gq">What do you need?</p><div class="pills">'+gPill('data-wkind','air',d.kind==='air','Airport or station ride')+gPill('data-wkind','tour',d.kind==='tour','Car and driver for the day')+(many?gPill('data-wkind','none',d.kind==='none','No car this day'):'')+'</div>';
  if(d.kind!=='air'&&d.kind!=='tour') return h+'</div>';
  if(R.length>1) h+='<p class="gq">Where?</p><div class="pills">'+R.map(g=>gPill('data-wreg',g,d.region===g,REGION[g])).join('')+'</div>';
  const hotel=`<p class="gq">Your hotel <small>Type the name. You can add it later.</small></p><div class="sug"><input class="gin" data-whotel="${k}" value="${esc(d.place)}" placeholder="Hotel name or address" autocomplete="off" aria-label="Hotel name or address"><ul id="gSug${k}" hidden></ul></div>`;
  const flight=`<p class="gq">Flight or train <small>Number and time. A late flight costs nothing extra.</small></p><input class="gin" data-wflight="${k}" value="${esc(d.flight)}" placeholder="MH66, lands 06:30" aria-label="Flight or train number and time">`;
  if(d.kind==='air'){
    const it=gItem(d);
    h+='<p class="gq">Which ride? <small>One way, for up to 5 people and their bags in one van.</small></p><div class="pills col">'+ROUTES[d.region].map(x=>gPill('data-wref',x.id,d.ref===x.id,x.label,rm(x.rate))).join('')+'</div>'+flight+hotel
      +`<p class="gnote">${it.sign||it.tip||'Your driver meets you at the hotel entrance or the arrival gate.'} Fuel, tolls and parking are paid. The price is the same at night.</p>`;
  } else {
    const I=INFO[d.ref]||{}, mine=(I.places||[]).filter(p=>!d.places.includes(p)), near=gNear(d).filter(p=>!d.places.includes(p)), it=gItem(d);
    h+='<p class="gq">Which zone? <small>One price per zone for the whole vehicle'+(it&&it.half?', 5 hours':', 10 hours')+'.</small></p><div class="pills col">'+gZones(d.region).map((x,i)=>gPill('data-wref',x.id,d.ref===x.id,'Zone '+String.fromCharCode(65+i)+' · '+x.label,rm(x.p.staria))).join('')+'</div>'
      +`<p class="gnote">${I.lead||''} <button type="button" class="glink" data-open="${[d.region,'charter',d.ref].join(',')}">Prices by vehicle and an example day</button></p>`
      +'<p class="gq">Places you want to see <small>Tap to add. Drag ≡ to change the order. You can also leave this to us.</small></p>'
      +(d.places.length?`<ol class="plist" data-k="${k}">`+d.places.map((p,i)=>`<li data-p="${esc(p)}"><button type="button" data-grip aria-label="Move ${esc(p)}">≡</button><i>${i+1}</i><span>${p}</span><button type="button" data-wdel="${i}" aria-label="Remove ${esc(p)}">×</button></li>`).join('')+'</ol>':'')
      +(I.places&&!d.places.length?'<p style="margin:0 0 10px"><button type="button" class="glink" data-wsuggest>Use our suggested day</button></p>':'')
      +'<div class="chipz">'+mine.map(p=>`<button type="button" data-wadd="${esc(p)}">${p}</button>`).join('')+'</div>'
      +(near.length?'<p class="gnote">Nearer places, same price:</p><div class="chipz">'+near.map(p=>`<button type="button" data-wadd="${esc(p)}">${p}</button>`).join('')+'</div>':'')
      +`<p class="gq">Pick-up time</p><select class="gin" data-wgo="${k}" aria-label="Pick-up time">${d.air?`<option value="" ${startOf(d)==='flight arrival'?'selected':''}>When my flight or train arrives</option>`:''}${startsOf(d).map(x=>`<option ${startOf(d)===x?'selected':''}>${x}</option>`).join('')}</select>`
      +`<label class="chk" style="margin-top:14px"><input type="checkbox" data-wair ${d.air?'checked':''}>I arrive or leave on this day. Pick us up or drop us at the airport or station, with our bags.</label>`
      +(d.air?flight:'')+hotel+(it&&it.tip?`<p class="gnote">${it.tip}</p>`:'');
  }
  return h+'</div>';
}
function gEnglish(){
  const E=$('gEn'), tours=S.days.filter(d=>d.svc==='charter'), cur=chosen(); E.hidden=!tours.length; if(!tours.length) return;
  if(!cur){ E.innerHTML='<p class="gnote" style="margin:0">'+(S.driver==='en'?'With the guide on board there are not enough seats in one vehicle. ':'')+'Send us your plan and we quote a second vehicle.</p>'+(S.driver==='en'?'<div class="pills" style="margin-top:10px">'+gPill('data-wen','kr',false,'Go without the guide')+'</div>':''); return; }
  if(cur!=='staria'){ const add=GUIDE*tours.length, V=VEH.find(v=>v.id===cur);
    E.innerHTML='<p class="gq">Do you need an English-speaking guide? <small>The price above is for a Korean-speaking driver. We translate for you on WhatsApp.</small></p><div class="pills">'
      +gPill('data-wen','kr',S.driver==='kr','No, Korean-speaking is fine')+gPill('data-wen','en',S.driver==='en','Yes, add a guide','+'+rm(add))+'</div>'
      +'<p class="gnote">In this vehicle a <b>licensed tour guide who speaks English</b> rides with you and walks with you at the sights. The guide takes one seat, so the '+V.name+' then carries up to '+(V.max-1)+' people. '+(S.driver==='en'?'Added to your price: ':'It adds ')+rm(add)+' ('+won(add)+') for '+tours.length+' day'+(tours.length>1?'s':'')+'.</p>'; return; }
  let add=0; const no=[];
  tours.forEach(d=>{ const z=gItem(d), full=d.ref==='seoulh'?DEST.seoul[0]:z; if(full.en==null){ no.push(z.label); return; } add+=full.en+(d.air?airEn(d):0)-(z.p.staria+(d.air?air(d,'staria'):0)); });
  E.innerHTML='<p class="gq">Do you need an English-speaking driver? <small>The price above is for a Korean-speaking driver. We translate for you on WhatsApp.</small></p><div class="pills">'
    +gPill('data-wen','kr',S.driver==='kr','No, Korean-speaking is fine')+gPill('data-wen','en',S.driver==='en','Yes, English-speaking','+'+rm(add))+'</div>'
    +'<p class="gnote">This is not an extra person in the car. Your driver is a <b>licensed tour guide who speaks English</b>, drives you, and walks with you at the sights. '+(S.driver==='en'?'Added to your price: '+rm(add)+' ('+won(add)+') for '+tours.length+' day'+(tours.length>1?'s':'')+'.':'It adds '+rm(add)+' ('+won(add)+') for '+tours.length+' day'+(tours.length>1?'s':'')+'.')
    +(tours.some(d=>d.ref==='seoulh')?' The English-speaking driver is booked by the full day, so a half day becomes a full day.':'')+(no.length?' Not offered for: '+no.join(', ')+'.':'')+'</p>';
}
function gOK(){ if(W.step===0) return W.regions.length>0; if(W.step===1) return W.days.every(d=>d.kind)&&S.days.length>0; if(W.step===2) return !!chosen(); return true; }
function gRender(){
  const last=G_STEPS.length-1;
  $('gH').textContent=G_STEPS[W.step]; $('gbar').innerHTML=G_STEPS.map((_,i)=>`<i class="${i<=W.step?'on':''}"></i>`).join('');
  document.querySelectorAll('[data-step]').forEach(el=>el.hidden=+el.dataset.step!==W.step);
  $('gNo').textContent='Step '+(W.step+1)+' of '+G_STEPS.length;
  $('gMode').innerHTML=gPill('data-wmode','one',W.mode==='one','One day')+gPill('data-wmode','range',W.mode==='range','A few days');
  $('gDateQ').innerHTML=(W.mode==='one'?'Which day?':'First day')+' <small>You can skip the date if you do not know it yet.</small>';
  if($('gRange').dataset.m!==W.mode){ $('gRange').dataset.m=W.mode;
    $('gRange').innerHTML=W.mode==='range'?'<div class="grow" style="margin-top:14px"><span class="gq" style="margin:0">How many days in Korea?<small id="gSpan"></small></span><span class="stepper"><button type="button" data-wn="-1" aria-label="Fewer days">−</button><output id="gN" style="min-width:34px;text-align:center;font-weight:700"></output><button type="button" data-wn="1" aria-label="More days">+</button></span></div>':''; }
  $('startDate').value=S.start||'';
  if(W.mode==='range'){ $('gN').textContent=W.n; $('gSpan').textContent=S.start?gDate(0)+' to '+gDate(W.n-1):''; }
  $('gReg').innerHTML=Object.keys(REGION).map(g=>gPill('data-wregion',g,W.regions.includes(g),REGION[g])).join('');
  if(W.step===1){ const keep=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#gDays');
    if(!keep||!gRender.soft) $('gDays').innerHTML=W.days.map((d,k)=>{ const open=k===W.open, it=d.kind==='air'||d.kind==='tour'?gItem(d):null;
      return `<div class="gday ${open?'open':''}" data-day="${k}"><button type="button" data-wopen="${k}" aria-expanded="${open}"><span><b>${gDate(k)}</b>${d.kind==='none'?'No car this day':it?it.label+(d.svc==='charter'&&d.air?' + airport':''):'Choose what you need'}</span><em>${it?gAmt(d):''}</em></button>${open?gEditor(d,k):''}</div>`; }).join(''); }
  gRender.soft=false;
  gEnglish();
  document.querySelectorAll('[data-wback]').forEach(b=>b.disabled=W.step===0);
  document.querySelectorAll('[data-wnext]').forEach(b=>{ b.disabled=!gOK(); b.hidden=W.step===last; b.textContent=W.step===last-1?'See my plan':'Next'; });
  $('wa2').hidden=W.step!==last;
  if(!S.days.length){ const a=fromAmt(TRIPS[0].day); $('barTotal').textContent='From '+rm(a); $('barInfo').textContent='Whole vehicle, up to 6 people'; }
}
const kBase = render;
render = function(){ kBase(); gRender(); };
const gGo = () => { gSync(); norm(); render(); };
const gTop = () => $('gcard').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return; const D=b.dataset, box=b.closest('[data-day]'), k=box?+box.dataset.day:W.open, d=W.days[k];
  if(D.wmode){ W.mode=D.wmode; gShape(); }
  else if(D.wn){ W.n=Math.max(2,Math.min(14,W.n+ +D.wn)); gShape(); }
  else if(D.wregion){ const i=W.regions.indexOf(D.wregion); i<0?W.regions.push(D.wregion):W.regions.splice(i,1); W.regions.sort((a,c)=>Object.keys(REGION).indexOf(a)-Object.keys(REGION).indexOf(c)); gShape(); }
  else if(b.hasAttribute('data-wnext')){ if(!gOK()) return; W.step=Math.min(G_STEPS.length-1,W.step+1); if(W.step===1) gShape(); gGo(); return gTop(); }
  else if(b.hasAttribute('data-wback')){ W.step=Math.max(0,W.step-1); gGo(); return gTop(); }
  else if(D.wopen!=null&&D.wopen!==''){ W.open=W.open===+D.wopen&&W.days.length>1?-1:+D.wopen; }
  else if(D.wkind){ const g=d.region, keep={place:d.place,flight:d.flight}; Object.assign(d,D.wkind==='none'?{kind:'none'}:gNewDay(D.wkind,g),keep,{touched:true}); }
  else if(D.wreg){ Object.assign(d,gNewDay(d.kind,D.wreg),{touched:true}); }
  else if(D.wref){ d.ref=D.wref; d.touched=true; if(d.kind==='tour'){ const ok=new Set([...((INFO[d.ref]||{}).places||[]),...gNear(d)]); d.places=d.places.filter(p=>ok.has(p)); } }
  else if(D.wadd){ d.places.push(D.wadd); }
  else if(D.wdel!=null&&D.wdel!==''){ d.places.splice(+D.wdel,1); }
  else if(b.hasAttribute('data-wsuggest')){ d.places=((INFO[d.ref]||{}).places||[]).slice(0,4); }
  else if(D.wen){ S.driver=D.wen; }
  else if(D.wpick!=null&&D.wpick!==''){ const s=W.sug[+D.wpick]; d.place=s; W.days.forEach(x=>{ if(x!==d&&x.region===d.region&&!x.place) x.place=s; }); }
  else return;
  gGo();
});
document.addEventListener('change',e=>{ const el=e.target, box=el.closest('[data-day]'); if(!box) return; const d=W.days[+box.dataset.day];
  if(el.hasAttribute('data-wair')){ d.air=el.checked; if(!d.air) d.flight=''; gGo(); }
  else if(el.dataset.wgo!=null){ d.go=el.value; gRender.soft=true; gGo(); } });
let gTimer=0, gSeq=0;
document.addEventListener('input',e=>{ const el=e.target;
  if(el.id==='gName'||el.id==='gMsg'||el.id==='gTitle') return links();
  if(el.dataset.wflight!=null){ W.days[+el.dataset.wflight].flight=el.value; return links(); }
  if(el.dataset.whotel==null) return;
  const k=+el.dataset.whotel, d=W.days[k], q=el.value.trim(), U=$('gSug'+k); d.place=el.value; links();
  clearTimeout(gTimer); if(q.length<3){ U.hidden=true; return; }
  gTimer=setTimeout(()=>{ const my=++gSeq, at=G_AT[d.region];
    // Free place search (Photon, OpenStreetMap data). No key. Only the typed hotel name is sent.
    fetch('https://photon.komoot.io/api/?limit=8&lang=en&lat='+at[0]+'&lon='+at[1]+'&q='+encodeURIComponent(q)).then(r=>r.json()).then(j=>{ if(my!==gSeq||!U.isConnected) return;
      const seen=new Set(), rows=(j.features||[]).map(f=>f.properties).filter(p=>p.countrycode==='KR'&&p.name).map(p=>[p.name,[p.street,p.district,p.city].filter(Boolean).join(', ')]).filter(r=>!seen.has(r[0])&&seen.add(r[0])).slice(0,5);
      W.sug=rows.map(r=>r[0]); U.hidden=!rows.length; U.innerHTML=rows.map((r,i)=>`<li><button type="button" data-wpick="${i}">${esc(r[0])}<small>${esc(r[1])}</small></button></li>`).join(''); }).catch(()=>{ U.hidden=true; }); },350);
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
