// One booking file (Drive ATK_Vouchers, CAR-<booking>-<random>.json), two pages: /trip/ for the guest (English), /drive/ for the driver (Korean).
// The file must never hold a price, cost, passport number or guest phone number. Both pages can be opened by anyone who has the link.
(function(){
var API='https://script.google.com/macros/s/AKfycbysvuoEsBZzKvuVvfSqg3P7rqQcaaLyUz1U-gwm11YwkIaC86-v5vQRE9Kb2WPoGvzfRA/exec';
var WA='821097444574', KK='https://pf.kakao.com/_xmAlwj/chat';
var KO=document.documentElement.lang==='ko', app=document.getElementById('app'), slug=new URLSearchParams(location.search).get('v')||'';
// Same ids as /car/. z = zones in /season/spots.js that are on that day's route
var R={seoul:['Seoul','서울','SEL','seoul'],busan:['Busan','부산','BUS','busan'],jeju:['Jeju','제주','JJU','jeju']};
var P={
 seoul:['Seoul city','서울 시내',['palace','namsan','itaewon','yeouido','dongdaemun','myeongdong','seongsu','coex']],
 seoulh:['Seoul city, half day (5 hours)','서울 시내 반일 (5시간)',['palace','namsan','itaewon','yeouido','dongdaemun','myeongdong','seongsu','coex']],
 gg:['Everland, Suwon, Paju DMZ or Incheon','에버랜드·수원·파주·인천',['everland']], nami:['Nami Island, Petite France or Pocheon','남이섬·쁘띠프랑스·포천',['nami']],
 viv:['Vivaldi Park','비발디파크',[]], alp:['Alpaca World and Chuncheon','알파카월드·춘천',[]], yp:['Yongpyong and Daegwallyeong','용평·대관령',[]],
 gn:['Gangneung, Sokcho or Mt. Seorak','강릉·속초·설악산',[]], jj:['Jeonju','전주',[]], sb:['Seoul to Busan by road','서울 → 부산 이동',[]],
 busan:['Busan city','부산 시내',['haeundae','nampo','gijang']], jeju:['Jeju city','제주시',['jejusi']], jejue:['East Jeju','제주 동부',['east']], jejus:['South Jeju','제주 남부',['south']],
 icn:['Incheon Airport to your hotel','인천공항 → 호텔'], icnd:['Your hotel to Incheon Airport','호텔 → 인천공항'], gmp:['Gimpo Airport to your hotel','김포공항 → 호텔'], gmpd:['Your hotel to Gimpo Airport','호텔 → 김포공항'],
 ktxs:['Seoul Station (KTX) transfer','서울역(KTX) 이동'], pus:['Gimhae Airport transfer','김해공항 이동'], ktxb:['Busan Station (KTX) transfer','부산역(KTX) 이동'], cju:['Jeju Airport transfer','제주공항 이동']};
var LUG={l:['28-inch','28인치'],m:['24-inch','24인치'],c:['cabin bag','기내용'],s:['small bag','작은 가방'],st:['stroller','유모차'],w:['wheelchair','휠체어']};
function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function L(a){return a[KO?1:0]}
function won(n){return String(n).replace(/\B(?=(\d{3})+$)/g,',')}
function fail(){app.innerHTML='<p class="msg">'+(KO?'열 수 없는 주소입니다. 회사로 연락해 주세요.':'We could not open this trip. Please message us on WhatsApp.')+'</p>'}
function dt(s){return new Date(s+'T00:00:00')}
function day(s,yr){var d=dt(s); return KO?(d.getMonth()+1)+'/'+d.getDate()+'('+'일월화수목금토'[d.getDay()]+')':d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:yr?'numeric':undefined}).replace(',','')}
function kst(){return new Date(Date.now()+9*36e5).toISOString().slice(0,10)}
function inSeason(s,d){var m=d.slice(5); return s.dates?s.dates.some(function(w){return d>=w[0]&&d<=w[1]}):(s.win||[]).some(function(w){return w[0]<=w[1]?(m>=w[0]&&m<=w[1]):(m>=w[0]||m<=w[1])})}
function nmap(q){return 'https://map.naver.com/p/search/'+encodeURIComponent(q)}
function a(href,t,c){return '<a class="btn '+(c||'')+'" target="_blank" rel="noopener" href="'+e(href)+'">'+t+'</a>'}
// Where that day goes. `to` {en,ko} is the exact place (Mona Yongpyong); without it the name of the zone is used
function place(d){var p=P[d.ref]||[d.ref,d.ref], o=d.to||{}; return (KO?o.ko:o.en)||L(p)}
// The guest's first WhatsApp message (12/31 MOON): who, which day, where, how many, booking number. The day is today, or the next one, or the last one after the trip
function hello(D){
  var t=kst(), d=D.days.filter(function(x){return x.d>=t})[0]||D.days[D.days.length-1], px=D.pax||{}, n=(px.a||0)+(px.c||0)+(px.i||0);
  return 'Hi Jordan, this is '+D.guest+'.\n'+[day(d.d,1),place(d).replace(/\byour\b/gi,function(w){return w==='your'?'my':'My'}),n?n+(n>1?' people':' person'):''].filter(Boolean).join(' · ')+'\n'+(D.ref?'Booking '+D.ref+'\n':'')+'\nMy question: ';
}
// The driver line for guests. Korean drivers have no English name (12/31 MOON): once one is set (Korean name or car number) it says only that
function who(D){var r=D.driver||{}, en=D.lang==='en';
  if(!r.en&&!en&&(r.ko||r.plate))return 'Korean-speaking driver';
  return (r.en||'We will tell you soon')+', '+(en?'English-speaking guide':'speaks Korean')}
function rows(x){x=x.filter(function(y){return y[1]});return x.length?'<dl class="kv">'+x.map(function(y){return '<dt>'+e(y[0])+'</dt><dd>'+e(y[1])+'</dd>'}).join('')+'</dl>':''}

function picks(D){ // each place once, at most 3 a day
  var used={}, S=window.SPOTS||[];
  return D.days.map(function(d){var z=(P[d.ref]||[])[2]||[], r=(R[d.region]||[])[2];
    return S.filter(function(s){return s.r===r&&!used[s.id]&&inSeason(s,d.d)&&[].concat(s.zone||[]).some(function(k){return z.indexOf(k)>=0})}).slice(0,3).map(function(s){used[s.id]=1;return s});});
}
// Prayer rooms on each route. Vivaldi: confirmed by MOON 12/23. Restaurants: marked "prayer available" in ARBA's list. The rest from public listings, 12/28.
var Q={seoul:[['서울중앙성원 (이태원 모스크)','서울중앙성원'],['경복궁 근처: 이프타르 (식당 안)','이프타르 경복궁점'],['명동: 캄풍쿠 (식당 안)','캄풍쿠'],['코엑스 3층 E홀 근처, 08:30~18:00','코엑스'],['롯데월드 어드벤처 3층 (입장객만)','롯데월드 어드벤처']],
 gg:[['에버랜드 안 기도실 (위치는 입구 안내소에 문의)','에버랜드'],['서울로 돌아온 뒤: 서울중앙성원 (이태원 모스크)','서울중앙성원']],nami:[['남이섬 안 바플렉스 2층 기도실','남이섬'],['남이섬 안 동문 레스토랑','남이섬 동문']],
 viv:[['소노벨타워 A 세이지 Ⅰ (올해는 이곳만)','소노벨 비발디파크 A동']],busan:[['부산 이슬람성원 (금정구)','부산이슬람성원']],jeju:[['동문시장 자카르타 (식당 안)','자카르타 동문시장 제주']],jejus:[['제주미향 중문본점 (식당 안)','제주미향 중문본점']]};
Q.seoulh=Q.seoul;
// What the booking says about prayer goes in the prayer box, not in the memo (1/2 MOON: the two said different things). The memo is split at " / "
function split(t){var a=String(t||'').split(/\s+\/\s+/);return {pray:a.filter(function(x){return /기도/.test(x)}).join(' '),memo:a.filter(function(x){return !/기도/.test(x)}).join(' / ')}}
function prayer(d){
  if(!window.prayerTimes||d.type==='transfer') return '';
  var l=PRAYER_LOC[(R[d.region]||R.seoul)[2]]||PRAYER_LOC.SEL, t=prayerTimes(l[0],l[1],d.d), q=Q[d.ref]||[], own=split(d.noteKo).pray, room=q.length&&!own;
  return '<div class="pick pray"><strong>기도 시간</strong><div><b class="big">'+t.dhuhr+' ~ '+t.maghrib+'</b><p>'+(room?'이 사이에 한 번 기도할 곳에 들러 주세요. 언제 할지는':'이 사이에 손님이 한 번 기도합니다. 시간만 내어 주시고, 언제 할지는')+' 손님께 먼저 여쭤봐 주세요.</p><p>저녁 기도는 '+t.maghrib+' 이후이고, 보통 호텔에서 합니다.</p>'+(dt(d.d).getDay()===5?'<p><b>금요일:</b> 남자 손님은 점심 무렵 모스크 금요예배를 원하실 수 있습니다. 미리 여쭤봐 주세요.</p>':'')+'</div>'
    +'<div><b>기도할 수 있는 곳</b>'+(own?'<p>'+e(own)+'</p>':q.length?q.map(function(x){return '<p>'+e(x[0])+' <a target="_blank" rel="noopener" href="'+nmap(x[1])+'">네이버지도</a></p>'}).join(''):'<p>이 구간에는 확인된 기도실이 없어 손님이 쉬는 곳에서 각자 기도합니다.</p>')+'</div></div>';
}
function render(D){
  var px=D.pax||{}, car=D.car||{}, today=kst(), pk=picks(D), first=D.days[0].d, last=D.days[D.days.length-1].d, tour=D.days.some(function(d){return d.type!=='transfer'});
  var n=(px.a||0)+(px.c||0)+(px.i||0);
  var people=KO?n+'명 (성인 '+(px.a||0)+(px.c?' · 아동 '+px.c:'')+(px.i?' · 유아 '+px.i:'')+')':[[px.a,'adult'],[px.c,'child'],[px.i,'infant']].filter(function(x){return x[0]}).map(function(x){return x[0]+' '+(x[0]>1?(x[1]==='child'?'children':x[1]+'s'):x[1])}).join(', ');
  var lug=Object.keys(LUG).filter(function(k){return (D.lug||{})[k]}).map(function(k){var c=D.lug[k];return KO?L(LUG[k])+' '+c+'개':c+' × '+L(LUG[k])}).join(', ');
  var regs=['seoul','jeju','busan'].filter(function(r){return D.days.some(function(d){return d.region===r||(r==='busan'&&d.ref==='sb')})}), combo={seoul:1,jeju:1,busan:1,'seoul-busan':1,'seoul-jeju':1,'seoul-jeju-busan':1}[regs.join('-')]?regs.join('-')+'/':'';
  var out=D.days.some(function(d){return ['gg','nami','viv','alp','yp','gn','jj','sb'].indexOf(d.ref)>=0});
  var halal='/halal/'+combo+(KO?'?for=driver&':'en/?')+'r='+regs.concat(out?['outer']:[]).join(','), dr=function(d){return d.driver||D.driver||{}};
  var h=(D.sample?'<div class="sample">'+(KO?'견본입니다. 실제 예약이 아닙니다.':'Sample. Not a real booking.')+'</div>':'')+'<div class="wrap"><div class="nav"><img class="logo" src="/img/arba-logo.png" alt="ARBA Travel"></div>';
  var span=first===last?day(first,1):day(first)+' – '+day(last,1);
  if(KO) h+='<h1>'+e(D.guest)+' 손님 '+(D.lang==='en'?'가이드':'운행')+' 안내</h1><p class="sub">'+(first===last?day(first):day(first)+' ~ '+day(last))+' · '+e(D.ref)+'</p>';
  else h+='<h1>Your trip, '+e(D.guest)+'</h1><p class="sub">'+span+' · <span style="white-space:nowrap">Booking '+e(D.ref)+'</span>'+'</p>';
  h+='<div class="box">'+rows(KO?[['인원',people],['짐',lug],['차량',car.ko],['이름판',D.sign]]:[['People',people],['Luggage',lug],['Vehicle',car.en],['Driver',who(D)],['Car number',(D.driver||{}).plate]])+'</div>';
  h+='<h2>'+(KO?'날짜별 운행':'Day by day')+'</h2>';
  D.days.forEach(function(d,i){
    var p=P[d.ref]||[d.ref,d.ref], x=dr(d), tr=d.type==='transfer', m=d.meet||{};
    var title=(!tr&&d.air)?(KO?'공항·역 픽업 후 ':'Pick-up on arrival, then ')+place(d):place(d);
    h+='<section class="day'+(d.d===today?' today':'')+'"><div class="dh">'+day(d.d)+(d.d===today?'<span>'+(KO?'오늘':'Today')+'</span>':'')+'</div><div class="db"><h3>'+e(title)+'</h3>';
    h+='<div class="meet"><b'+(m.tm?'>'+e(m.tm):' class="tbc">'+(KO?'시간 확인 중':'Time to confirm'))+'</b><p>'+e(KO?(m.ko||m.en):m.en)+'</p>'+(d.sign?'<small>'+(KO?'이름판을 들고 기다려 주세요.':'Look for the sign with your name.')+'</small>':'')+'</div>';
    h+='<div class="rows">'+rows(KO?[['항공·열차',d.flight],['호텔',d.hotelKo||d.hotel],['주소',d.addrKo],['짐차',d.van?d.van+'대 따로 옴':''],['메모',split(d.noteKo).memo]]
      :[['Driver',d.driver&&x.en],['Car number',d.driver&&x.plate],['Flight / train',d.flight],['Hotel',d.hotel],['Luggage van',d.van?(d.van>1?d.van+' vans':'Yes, it carries the rest of your bags'):''],['Note',d.note]])+'</div>';
    if(KO) h+='<div class="btns">'+(d.sign?'<button class="btn main" type="button" data-sign>이름판 크게 띄우기</button>':'')+(d.addrKo||d.hotelKo?a(nmap(d.addrKo||d.hotelKo),'호텔 네이버지도'):'')+'</div>';
    if(KO) h+=prayer(d);
    if(d.walk) h+='<div class="pick walk"><strong>'+(KO?'동행 방식':'How your guide joins you')+'</strong><div><b>'+(KO?'같이 걸으며 설명':'Walks with you')+'</b><p>'+e(d.walk[KO?'ko':'en'])+'</p></div>'+(d.drop?'<div><b>'+(KO?'차에서 설명하고 내려 드린 뒤 다시 태우기':'Explains in the car, drops you off and picks you up')+'</b><p>'+e(d.drop[KO?'ko':'en'])+'</p></div>':'')+'</div>';
    if(pk[i].length) h+='<div class="pick"><strong>'+(KO?'손님이 좋아할 만한 제철 장소':'Good to see this season')+'</strong>'+pk[i].map(function(s){return '<div><b>'+e(KO?s.name:s.name_en)+'</b>'+(KO?'':'<p>'+e(s.en.replace(/^.*? — /,function(t){return t.length<70?'':t}).replace(/^./,function(c){return c.toUpperCase()}))+'</p>')+'<a target="_blank" rel="noopener" href="'+nmap(s.q)+'">'+(KO?'네이버지도':'Map')+'</a></div>'}).join('')+'</div>';
    h+='</div></section>';
  });
  if(!KO&&pk.some(function(x){return x.length})) h+='<p class="sub">Tell your driver which places you like. Season dates move a little every year.</p>';
  h+='<h2>'+(KO?'할랄 식당':'Where to eat and pray')+'</h2><div class="box"><p style="margin:0">'+(KO?'무슬림 손님입니다. 식당은 아래 리스트에서 손님과 골라 주세요. 위쪽 “기도 가능”을 누르면 기도할 수 있는 식당만 나옵니다.':'These are the halal and Muslim-friendly restaurants we use ourselves. Some have a prayer room: tap “Prayer available” in the list.')+'</p><div class="btns">'+a(halal,KO?'할랄 식당 리스트':'Open the restaurant list','main')+'</div></div>';
  if(KO) h+='<h2>꼭 지켜 주세요</h2><div class="box y"><ul class="t"><li><b>유류비, 통행료, 주차비는 요금에 들어 있습니다.</b> 손님께 받지 마세요.</li>'+(tour&&D.over?'<li>'+(D.days.some(function(d){return d.ref==='seoulh'})?'종일은 10시간, 반일은 5시간 기준입니다.':'하루 10시간 기준입니다.')+' 늦어도 20:00에는 끝냅니다. 넘으면 시간당 '+won(D.over)+'원을 손님께 현금으로 받으시면 됩니다. 넘기 전에 먼저 알려 주세요.</li>':'')+(D.days.some(function(d){return d.sign&&d.flight})?'<li>비행기가 연착하면 회사가 새 도착 시각을 알려 드립니다. 손님께 추가 요금은 받지 않습니다.</li>':'')+'<li>일정이나 시간이 바뀌거나 손님과 말이 안 통하면 바로 회사로 연락 주세요.</li></ul></div>';
  else h+='<h2>Good to know</h2><div class="box y"><ul class="t"><li><b>Fuel, tolls and parking are paid.</b> '+(tour?(D.over?'You pay the driver only if a day goes over '+(D.days.some(function(d){return d.ref==='seoulh'})?'your booked hours':'10 hours')+': ₩'+won(D.over)+' an hour in cash. The day ends by 20:00 at the latest.':''):'There is nothing to pay the driver.')+'</li>'+(D.days.some(function(d){return d.sign&&d.flight})?'<li>If your flight is late, we tell your driver. No extra charge.</li>':'')+'<li>Naver Map works better than Google Maps in Korea.</li><li>Emergency in Korea: 119 for an ambulance or fire, 112 for police.</li></ul></div>';
  h+='<p class="foot">ARBA Travel Korea</p></div><div class="bar"><div class="wrap">'+(KO?a(KK,'회사에 카톡하기','main'):a('https://wa.me/'+WA+'?text='+encodeURIComponent(hello(D)),'Message us on WhatsApp','main'))+'</div></div>';
  app.innerHTML=h;
  app.onclick=function(ev){ if(!ev.target.closest('[data-sign]')) return;
    var s=document.createElement('button'); s.className='sign'; s.type='button';
    s.innerHTML='<div><img src="/img/arba-logo.png" alt=""><strong>'+e(D.sign||D.guest)+'</strong><span>누르면 닫힙니다</span></div>';
    var len=String(D.sign||D.guest).length; s.querySelector('strong').style.fontSize='min(34vmin,'+Math.floor(120/Math.max(len,5))+'vmax)';
    s.onclick=function(){s.remove()}; document.body.appendChild(s); s.focus();
  };
}
if(slug==='sample'||slug==='sample-guide'){ render(slug==='sample'?window.SAMPLE:window.SAMPLE_GUIDE); return; }
if(!/^CAR-[\w-]+$/.test(slug)) return fail();
fetch(API+'?v='+encodeURIComponent(slug)).then(function(r){return r.json()}).then(function(j){ if(!j||!j.data||!(j.data.days||[]).length) return fail(); render(j.data); }).catch(fail);
})();
