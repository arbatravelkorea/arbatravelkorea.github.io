import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Mesh,BoxGeometry,MeshStandardMaterial,MeshPhysicalMaterial,MeshBasicMaterial,Group,Vector2,Vector3,LineSegments,LineLoop,EdgesGeometry,LineBasicMaterial,CylinderGeometry,SphereGeometry,Color,Shape,Path,ExtrudeGeometry,ShapeGeometry,BufferGeometry,Float32BufferAttribute,DoubleSide,PMREMGenerator,CanvasTexture,PlaneGeometry,ShapeUtils,Sprite,SpriteMaterial} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {CAR,SHELL,split,pack,BAG} from './pack.js';
const C={l:'#F2B90F',m:'#BE1E2D',c:'#2F6F9F',s:'#E07A2F',sl:'#5B3F8C',sm:'#7A5BB0',sc:'#9C84C9',w:'#1F8A70'};
const MC=new Map(), GC=new Map();
const mat=(c,o=1,r=.75,m=0)=>{ const k=c+o+r+m; if(!MC.has(k)) MC.set(k,new MeshStandardMaterial({color:new Color(c),transparent:o<1,opacity:o,depthWrite:o>=1,roughness:r,metalness:m})); return MC.get(k); };
const geo=(k,f)=>{ if(!GC.has(k)) GC.set(k,f()); return GC.get(k); };
let R,S,cam,G,el,th=.95,ph=.55,view={t:new Vector3()},last='',outside=false,bodyMat,glassMat,edgeMat,doorMat,shadowTex;
const box=(P,x,y,z,w,h,d,m,r=0)=>{ // x 길이, y 높이, z 폭 (작은 모서리 기준)
  const g=geo('b'+[w,h,d,r].map(n=>Math.round(n*4)),()=>r?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2,h/2,d/2)):new BoxGeometry(w,h,d)); const o=new Mesh(g,m); o.position.set(x+w/2,y+h/2,z+d/2); P.add(o); return o; };
const cyl=(P,x,y,z,r,len,m,axis='z',seg=32)=>{ const o=new Mesh(geo('c'+[r,len,seg],()=>new CylinderGeometry(r,r,len,seg)),m); if(axis==='z') o.rotation.x=Math.PI/2; if(axis==='x') o.rotation.z=Math.PI/2; o.position.set(x,y,z); P.add(o); return o; };
const ball=(P,x,y,z,r,m)=>{ const o=new Mesh(geo('s'+r,()=>new SphereGeometry(r,20,14)),m); o.position.set(x,y,z); P.add(o); return o; };

// ---------- 좌석 · 사람 ----------
function seat(P,x,z,y,w){
  const m=mat('#757A82',1,.9);
  box(P,x-24,y+18,z-w/2,46,14,w,m,5); const b=box(P,x+15,y+24,z-w/2,13,60,w,m,5); b.rotation.z=-.1;
  box(P,x+20,y+84,z-w*.3,9,15,w*.6,m,4); box(P,x-14,y,z-11,28,18,22,mat('#3B3E43',1,.6));
}
const TOP=['#40627A','#7A8F6B','#96705C','#5A5F96','#B08D62','#3C6E6B','#8E5A6C','#59636E'], LEG=['#2F3A4A','#4A4F57','#3B4A3F','#51443B'];
function figure(q,i,dark){
  const top=mat(dark?'#1B1B1B':TOP[i%TOP.length],1,.9), leg=mat(dark?'#26272A':LEG[i%LEG.length],1,.9), skin=mat('#D8A785',1,.8);
  box(q,-21,0,-15,31,13,30,leg,5); box(q,-26,-30,-14,11,35,28,leg,4);
  const t=box(q,0,8,-17,17,46,34,top,7); t.rotation.z=-.1;
  [-1,1].forEach(s=>box(q,-4,14,s*19-4,13,32,8,top,4));
  ball(q,8,68,0,11.5,skin); ball(q,11,70.5,0,12,mat('#2E2622',1,.95));
}
// 기사 표시: 노란 모자 + 머리 위 이름표 (손님과 헷갈리지 않게). 이름표는 글자 길이에 맞춘다.
// 말풍선: 한국어 기사는 "안녕하세요!", 영어 드라이빙 가이드와 동승 가이드는 "Hello!" (12/29 20:40 MOON)
const tags={}, FONT='700 52px system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
function tag(g,text,bg,fg,say){
  const key=text+'|'+bg+'|'+(say?1:0);
  if(!tags[key]){ const c=document.createElement('canvas'); let x=c.getContext('2d'); x.font=FONT;
    const w=Math.max(say?150:200,Math.ceil(x.measureText(text).width)+(say?56:76)), h=say?124:96; c.width=w; c.height=h; x=c.getContext('2d');
    const body=()=>{ x.beginPath(); x.roundRect?x.roundRect(5,5,w-10,86,say?30:43):x.rect(5,5,w-10,86); };
    if(say){ x.lineJoin='round'; x.lineWidth=6; x.strokeStyle='#1B1B1B'; x.fillStyle=bg; body(); x.stroke();
      x.beginPath(); x.moveTo(44,86); x.lineTo(36,118); x.lineTo(80,86); x.closePath(); x.stroke(); x.fill(); body(); x.fill(); }
    else { x.fillStyle=bg; body(); x.fill(); }
    x.fillStyle=fg; x.font=FONT; x.textAlign='center'; x.textBaseline='middle'; x.fillText(text,w/2,50);
    const t=new CanvasTexture(c); if('colorSpace' in t) t.colorSpace='srgb'; tags[key]={t,w,h}; }
  const T=tags[key], sp=new Sprite(new SpriteMaterial({map:T.t,depthTest:false,transparent:true})); const k=say?3.1:4; sp.scale.set(T.w/k,T.h/k,1);
  if(say){ sp.center.set(36/T.w,6/T.h); sp.position.set(10,128,0); sp.renderOrder=21; } else { sp.position.set(6,112,0); sp.renderOrder=20; }
  g.add(sp);
}
let drvEn=false;
function driverMark(g){
  const y=mat('#F5C518',1,.6);
  box(g,-3,78,-12,26,7,24,y,3); box(g,-13,78,-10,12,3,20,y,1);
  tag(g,drvEn?'English driver':'Driver','#F5C518','#111'); tag(g,drvEn?'Hello!':'안녕하세요!','#FFFFFF','#1B1B1B',true);
}
function person(P,x,z,y,kind,i){
  const g=new Group(); g.position.set(x,y+32,z); P.add(g);
  if(kind==='i'){ const q=new Group(); q.position.set(0,2,0); q.scale.setScalar(.5);   // no baby seat: we do not provide one (12/29 MOON)
    g.add(q); figure(q,i); }
  else { g.scale.setScalar(kind==='c'?.74:1); figure(g,i,kind==='d'); if(kind==='d') driverMark(g); if(kind==='g'){ tag(g,'Guide','#BE1E2D','#FFFFFF'); tag(g,'Hello!','#FFFFFF','#1B1B1B',true); } }
}

// ---------- 가방 ----------
function bag(P,b,x,y,z){
  const k=b.k, m=mat(C[k],1,.55), dk=mat('#30343A',1,.6);
  if(k==='w'){ // 접은 휠체어
    if(b.h>=60){ box(P,x+b.d*.25,y+26,z+10,b.d*.5,b.h-30,b.w-34,dk,3); box(P,x+b.d*.2,y+34,z+14,b.d*.6,34,b.w-42,m,4);
      [x+2,x+b.d-2].forEach(X=>{ cyl(P,X,y+28,z+b.w-30,28,3,dk,'x'); cyl(P,X,y+28,z+b.w-30,21,3.4,mat('#C9CCD1',1,.4,.6),'x'); cyl(P,X,y+8,z+10,8,3,dk,'x',16); });
      box(P,x+b.d*.3,y+b.h-8,z+6,b.d*.4,6,16,dk,2); }
    else { box(P,x+6,y+4,z+6,b.d-12,b.h-10,b.w-12,m,4); [z+2,z+b.w-2].forEach(Z=>cyl(P,x+b.d-30,y+b.h/2,Z,Math.min(28,b.h/2),3,dk,'z')); }
    return; }
  if(k[0]==='s'&&k.length>1){ // 접은 유모차
    box(P,x,y+9,z,b.d,b.h-12,b.w,m,Math.min(6,b.d/4)); box(P,x+b.d*.2,y+b.h-5,z+b.w*.15,b.d*.6,5,b.w*.7,dk,2);
    [z+5,z+b.w-5].forEach(Z=>[x+4,x+b.d-4].forEach(X=>cyl(P,X,y+7,Z,7,5,dk,'z',16))); return; }
  box(P,x,y+3,z,b.d,b.h-3,b.w,m,Math.min(5,b.d/4));
  if(k!=='s'&&b.h>40){ [.25,.75].forEach(f=>box(P,x+b.d*.3,y,z+b.w*f-3,b.d*.4,4,6,dk)); box(P,x+b.d*.35,y+b.h-1,z+b.w/2-9,b.d*.3,4,18,dk);
    [.33,.66].forEach(f=>box(P,x-.6,y+8,z+b.w*f-.8,b.d+1.2,b.h-16,1.6,mat(C[k],1,.75))); }
}

// ---------- 차체 ----------
function fillet(P,r){ const out=[P[0]];
  for(let i=1;i<P.length-1;i++){ const a=P[i-1],b=P[i],c=P[i+1], v1=[a[0]-b[0],a[1]-b[1]], v2=[c[0]-b[0],c[1]-b[1]], l1=Math.hypot(...v1), l2=Math.hypot(...v2), d=Math.min(r,l1*.45,l2*.45);
    const p1=[b[0]+v1[0]/l1*d,b[1]+v1[1]/l1*d], p2=[b[0]+v2[0]/l2*d,b[1]+v2[1]/l2*d];
    for(let t=0;t<=1.001;t+=.25){ const u=1-t; out.push([u*u*p1[0]+2*u*t*b[0]+t*t*p2[0],u*u*p1[1]+2*u*t*b[1]+t*t*p2[1]]); } }
  out.push(P[P.length-1]); return out; }
const quad=(a,b,k,off)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*off,ny=dx/l*off, g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute([a[0]+nx,a[1]+ny,-k,b[0]+nx,b[1]+ny,-k,b[0]+nx,b[1]+ny,k,a[0]+nx,a[1]+ny,-k,b[0]+nx,b[1]+ny,k,a[0]+nx,a[1]+ny,k],3)); g.computeVertexNormals(); return g; };
function shell(P,v,W){
  const s=SHELL[v.sh], T=s.top, bs=9, K=v.sh;
  const g=geo('body'+K,()=>{
    const sh=new Shape(), F=fillet(T,v.L>700?18:13); sh.moveTo(...F[0]); F.slice(1).forEach(p=>sh.lineTo(...p));
    const yb=T[0][1]; v.wheels.slice().reverse().forEach(x=>{ const r=43,dx=Math.sqrt(r*r-(yb-35)**2),a=Math.asin((yb-35)/r); sh.lineTo(x+dx,yb); sh.absarc(x,35,r,a,Math.PI-a,false); }); sh.closePath();
    // 창은 뚫지 않고 겉에 짙은 유리를 붙인다 (모서리를 둥글리면 구멍이 깨짐)
    const e=new ExtrudeGeometry(sh,{depth:W-2*bs,bevelEnabled:true,bevelThickness:bs,bevelSize:bs,bevelOffset:-bs,bevelSegments:3,curveSegments:10}); e.translate(0,0,-(W-2*bs)/2);
    return toCreasedNormals(e,.7); });
  const body=new Mesh(g,bodyMat); body.renderOrder=5; P.add(body);
  const ed=new LineSegments(geo('edge'+K,()=>new EdgesGeometry(g,50)),edgeMat); ed.renderOrder=7; P.add(ed);
  const glass=(gm)=>{ const m=new Mesh(gm,glassMat); m.renderOrder=6; P.add(m); return m; };
  [1,-1].forEach(q=>{
    s.win.concat(s.glassDoor?[s.glassDoor]:[]).forEach((w,i)=>{ glass(geo('win'+K+i,()=>new ShapeGeometry(new Shape(w.map(p=>new Vector2(p[0],p[1])))))).position.z=q*(W/2+.6); });
    if(s.doors.includes(-q)) s.door.forEach(([a,b,c,d],i)=>{ const l=new LineLoop(geo('door'+K+i,()=>new BufferGeometry().setFromPoints([[a,c],[a,d],[b,d],[b,c]].map(p=>new Vector3(p[0],p[1],0)))),doorMat); l.position.z=q*(W/2+.7); l.renderOrder=8; P.add(l);
      box(P,a+8,(c+d)/2-12,q*(W/2+1.5)-1.5,13,3.5,3,mat('#2A2D31',1,.4,.5),1); });
    if(s.hatch){ const [a,b,c,d]=s.hatch; for(let i=0;i<3;i++){ const w=(b-a)/3, l=new LineLoop(new BufferGeometry().setFromPoints([[a+i*w+3,c],[a+i*w+3,d],[a+(i+1)*w-3,d],[a+(i+1)*w-3,c]].map(p=>new Vector3(p[0],p[1],q*(W/2+.7)))),doorMat); l.renderOrder=8; P.add(l); } }
    const mx=s.win[0][0]; box(P,mx[0]-10,mx[1]+2,q>0?W/2+2:-W/2-20,12,v.L>700?36:20,18,mat('#1B1D20',1,.4),5);
    s.light.forEach(([x,y,h])=>box(P,x-2,y,q>0?W/2-56:-W/2+10,8,h,46,mat('#FFF6D8',1,.2),3));
    box(P,v.L-6,s.tail[0],q>0?W/2-20:-W/2+6,8,s.tail[1]-s.tail[0],14,mat('#C8202F',1,.3),3);
  });
  const [gx,gy,gh]=s.grille; box(P,gx-3,gy,-W/2+16,8,gh,W-32,mat('#1E2125',1,.5),3);
  for(let i=s.glassFrom;i<s.glassTo;i++) glass(quad(T[i],T[i+1],W/2-15,1.2));
  glass(quad(s.rear[0],s.rear[1],W/2-17,1.4));
  // 바퀴
  v.wheels.forEach(x=>{ [-1,1].forEach(q=>{ cyl(P,x,36,q*(W/2-30),40,26,mat('#15161A',1,.9),'z'); cyl(P,x,35,q*(W/2-12),36,24,mat('#1D1E21',1,.95),'z',40); cyl(P,x,35,q*(W/2-1.5),23,4,mat('#C9CCD1',1,.3,.8),'z'); cyl(P,x,35,q*(W/2),7,5,mat('#55595F',1,.4,.6),'z',16); }); });
}
function paint(){
  bodyMat.opacity=outside?1:.13; bodyMat.depthWrite=outside; glassMat.opacity=outside?.94:.05; edgeMat.opacity=outside?0:.42; edgeMat.visible=!outside; doorMat.opacity=outside?.55:.7;
}
let stat={};
export const stats=()=>stat;
export function setOutside(v){ outside=v; draw(); }

function build(o){
  if(G) S.remove(G); G=new Group(); S.add(G); drvEn=o.drv==='en';
  // 한국 차는 운전석이 왼쪽(+z), 타는 문이 오른쪽(-z). pack.js 좌표는 반대로 적혀 있어 여기서 뒤집는다
  const fz=([x,z])=>[x,-z], v={...CAR[o.v]}; v.seats=v.seats.map(fz); v.driver=fz(v.driver); if(v.off) v.off=v.off.map(fz);
  const W=v.W, z0=-W/2, fl=v.deck||0, base=v.base, f=base+fl, sp=split({...o.lug,s:0},o.cap,o.units,o.all), small=o.lug.s||0;
  // 그림자, 바닥, 차체
  const sh=new Mesh(geo('shadow'+o.v,()=>new PlaneGeometry(v.L+200,W+200)),new MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.55})); sh.rotation.x=-Math.PI/2; sh.position.set(v.L/2,.4,0); G.add(sh);
  box(G,10,base-8,z0+10,v.L-20,8,W-20,mat('#CFCBC4',1,.9));
  if(v.deck){ box(G,40,f-6,z0+10,v.L-50,6,W-20,mat('#DAD6CF',.7,.9)); [v.cargo.x-12,v.cargo.x+v.cargo.d+8].forEach(x=>box(G,x,base,z0+10,4,fl-8,W-20,mat('#BDB8B0',.8,.9))); }
  shell(G,v,W);
  if(v.wall){ box(G,v.wall,f,z0+14,3,78,W-28,mat('#8E8A84',.8,.9)); [0,1,2].forEach(i=>box(G,v.wall,f+90+i*16,z0+14,2,2.5,W-28,mat('#8E8A84',1,.6))); }   // 콜밴: 좌석과 화물칸 사이 칸막이
  // 좌석과 사람
  // 카운티: 짐이 있으면 맨 뒷줄 4석을 짐 자리로 쓴다 (12/28)
  const back=v.backCargo&&o.cap>0&&sp.inn.length>0; if(back) Object.assign(v,v.backCargo,{rearUnits:o.cap-(o.guide?0:2)});   // 뒷줄에 싣는 몫. 나머지 2개는 빈 조수석 (12/29 07:42 MOON)
  // 짐칸에 먼저, 넘치면 조수석(2개), 그다음 빈자리. 45인승은 앞자리부터, 나머지는 뒷자리부터 (12/28 MOON)
  const fold=v.rear&&o.pax<=(v.foldTo||5), rearU=v.rearUnits||(fold&&!o.all?5:0);   // 스타리아 뒷줄을 접은 짐칸: 24인치 4개 + 기내용 2개 = 5단위, 넘는 가방은 빈자리로 (12/28 22:37 MOON)
  let inn0=sp.inn, more0=[]; if(rearU){ let u=0; inn0=[]; sp.inn.forEach(k=>{ if(u+o.units[k]<=rearU+1e-9){ inn0.push(k); u+=o.units[k]; } else more0.push(k); }); }
  const sw=v.deck||W>=204?40:46, seats=back?v.seats.filter(s=>s[0]!==v.backCargo.row):v.seats.slice();
  if(v.rear&&!fold) v.rear.x.forEach(z=>seats.push([v.rear.up,z]));
  if(fold) v.rear.x.forEach(z=>{ box(G,v.rear.fold,f+10,z-23,14,46,46,mat('#757A82',1,.9),4); box(G,v.rear.fold+15,f+22,z-23,12,62,46,mat('#757A82',1,.9),5); });
  seat(G,...v.driver,f,sw); person(G,...v.driver,f,'d',0);
  // 가이드는 조수석에 (45인승은 맨 앞자리). 카운티는 뒷줄에 짐을 실으면 통로 접이식 의자를 필요한 만큼 편다 (12/29 01:34 MOON)
  if(o.guide){ const gi=v.deck?0:Math.max(0,seats.findIndex(s=>s[0]<200)), gs=seats.splice(gi,1)[0]; seat(G,...gs,f,sw); person(G,...gs,f,'g',3); }
  if(back){ const fi=o.guide?-1:seats.findIndex(s=>s[0]<200), fs0=fi<0?[]:seats.splice(fi,1), n=Math.max(0,Math.min(v.off.length,o.pax-seats.length)); seats.push(...v.off.slice(0,n),...fs0); v.off=v.off.slice(n); }   // 조수석보다 보조의자를 먼저 편다 (12/29 07:02 MOON)
  const P=o.party||{a:o.pax,c:0,i:0}; let occ=[...'a'.repeat(P.a),...'c'.repeat(P.c),...'i'.repeat(P.i)].slice(0,seats.length);
  if(v.frontFirst&&more0.length) occ=[...Array(Math.min(more0.length,seats.length-occ.length)).fill(null),...occ];
  seats.forEach((s,i)=>{ if(s[0]<200&&occ[i]&&occ[i]!=='a'&&occ[0]==='a'){ const j=occ.indexOf('a'); occ[j]=occ[i]; occ[i]='a'; } });
  const empty=[], who=[], tight=v.squeeze&&o.pax>seats.length;
  if(tight){ const all=[...'a'.repeat(P.a),...'c'.repeat(P.c),...'i'.repeat(P.i)], fr=seats.find(s=>s[0]<200); seats.forEach(s=>seat(G,...s,f,sw)); [fr,...v.squeeze].forEach(([x,z],i)=>{ if(all[i]){ person(G,x,z,f,all[i],i+1); who.push([x,z,all[i]]); } }); }   // 콜밴 5명: 앞에 1명, 뒷줄 3석에 4명
  else seats.forEach(([x,z],i)=>{ seat(G,x,z,f,sw); occ[i]?(person(G,x,z,f,occ[i],i+1),who.push([x,z,occ[i]])):empty.push([x,z]); });
  // 작은 가방: 손님이 안고 타거나 발 앞에 둔다. 짐칸 자리를 쓰지 않는다 (12/30 14:36 MOON). 안은 가방은 얼굴을 가리지 않게 조금 작게 그린다
  { const [w,d,h]=[28,14,34], laps=who.filter(p=>p[2]==='a').concat(who.filter(p=>p[2]==='c')).map(([x,z,k])=>[x-(k==='c'?16:20),f+32+(k==='c'?10:14),z-w/2]), feet=who.map(([x,z])=>[x-44,f+1,z-w/2]), at=laps.concat(feet), n=at.length;
    for(let i=0;n&&i<small;i++){ const p=at[i%n]; bag(G,{k:'s',w,d,h},p[0],p[1]+Math.floor(i/n)*(h+1),p[2]); } }
  // 안 쓰는 자리. 카운티 접이식 의자는 옆 의자에 붙여 접힌 모양으로
  (v.off||[]).forEach(([x,z])=>v.sh==='county'?box(G,x-14,f+16,z-Math.sign(z)*21-4,36,46,8,mat('#A9ADB3',1,.9),3):box(G,x+14,f,z-18,12,62,36,mat('#A9ADB3',1,.9),4));
  // 가방
  const c=v.cargo, y=v.deck?base:f, out=sp.out.slice();
  if(c&&o.cap>0&&sp.inn.length){
    const seatsOnly=v.rear&&!fold;   // 스타리아 6~7명: 뒷줄을 세워서 짐칸이 없고 빈자리에만 싣는다
    if(!seatsOnly) for(let i=0,n=c.bays||1,d=c.d/n;i<n;i++){ box(G,c.x+i*d+(n>1?3:0),y,-c.w/2,d-(n>1?6:0),1.5,c.w,mat('#F7C518',.4)); if(i) box(G,c.x+i*d-1.5,y,-c.w/2,3,c.h,c.w,mat('#8E8A84',.35,.9)); }
    let inn=inn0, more=more0.slice(); if(seatsOnly){ more=inn; inn=[]; }
    const r=pack(inn,c); r.put.forEach(b=>bag(G,b,c.x+b.x,y+b.y+1.5,-c.w/2+b.z+(c.w%47)/4));
    more=more.concat(r.left); const slot=[], fs=empty.length&&empty[empty.length-1];
    if(v.rearUnits&&fs&&fs[0]<200){ empty.pop(); [[-26,32],[4,32],[-26,100],[4,100]].slice(0,v.frontBags||4).forEach(([dx,yy])=>slot.push([fs[0]+dx,f+yy,fs[1]])); }
    if(!v.frontFirst) empty.sort((a,b)=>b[0]-a[0]);
    empty.forEach(e=>slot.push([e[0]-14,f+32,e[1]]));
    // 한 자리 = 24인치 1개분(1단위): 캐리어 1개, 기내용 2개. 빈 자리에는 1단위보다 큰 가방도 1개 놓는다
    const S2=slot.map(p=>({p,left:1,top:0}));
    more.forEach(k=>{ const [w,d,h]=BAG[k], u=o.units[k], s=S2.find(q=>q.left+1e-9>=u)||S2.find(q=>q.left===1)||S2.slice().sort((a,b)=>a.top-b.top)[0];   // 자리가 다 차면 가장 낮게 쌓인 자리 위에: 그림 속 개수를 페이지 계산과 맞춘다
      if(!s){ out.push(k); return; } s.left=Math.max(0,s.left-u);
      bag(G,{k,w,d,h},s.p[0],s.p[1]+s.top,s.p[2]-w/2); s.top+=h+1; });
  }
  // 못 싣는 가방: 차 뒤 바닥
  let z=-150,x=v.L+70,row=0; out.slice(0,40).forEach(k=>{ const [w,d,h]=BAG[k]; if(z+w>150){z=-150;x+=row+16;row=0;} bag(G,{k,w,d,h},x,0,z); z+=w+10; row=Math.max(row,d); });
  if(out.length) box(G,v.L+50,-1.5,-165,Math.max(x+row-v.L,60),2,330,mat('#F6D5D9',1,.9));
  stat={inside:sp.inn.length+sp.out.length-out.length+small,outside:out.length};
  const endX=out.length?x+row+30:v.L;
  view.t.set(endX/2,v.deck?120:90,0);
  const zz=out.length?165:W/2+14, top=Math.max(...SHELL[v.sh].top.map(p=>p[1])); view.pts=[0,endX].flatMap(X=>[0,X===endX&&out.length?80:top].flatMap(Y=>[-zz,zz].map(Z=>new Vector3(X,Y,Z))));
  const say=f+32+128+42; [v.driver,...(o.guide?[[v.driver[0],-v.driver[1]]]:[])].forEach(([x,z])=>[-70,70].forEach(a=>[-70,70].forEach(b=>view.pts.push(new Vector3(x+a,say,z+b)))));   // 말풍선까지 화면에 들어오게
}
function draw(){
  if(!R||!view.pts) return; paint(); const w=el.clientWidth,h=el.clientHeight; if(!w||!h) return; R.setSize(w,h,false); cam.aspect=w/h;
  const q=new Vector3(); let r=300,x0,x1,y0,y1;
  for(let i=0;i<60;i++){
    cam.updateProjectionMatrix();
    cam.position.set(view.t.x+r*Math.sin(th)*Math.cos(ph),view.t.y+r*Math.sin(ph),view.t.z+r*Math.cos(th)*Math.cos(ph)); cam.lookAt(view.t); cam.updateMatrixWorld();
    x0=y0=9;x1=y1=-9; let behind=false;
    view.pts.forEach(p=>{ q.copy(p).applyMatrix4(cam.matrixWorldInverse); if(q.z>-20) behind=true; q.applyMatrix4(cam.projectionMatrix); x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y); });
    if(!behind&&x1-x0<1.9&&y1-y0<1.86) break; r*=1.06;
  }
  cam.projectionMatrix.elements[8]+=(x0+x1)/2; cam.projectionMatrix.elements[9]+=(y0+y1)/2;
  R.render(S,cam);
}
export function mount(e){
  el=e; const cv=document.createElement('canvas'); R=new WebGLRenderer({canvas:cv,antialias:true,alpha:true}); R.setPixelRatio(Math.min(devicePixelRatio||1,2));
  cv.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab'; el.append(cv);
  S=new Scene(); cam=new PerspectiveCamera(30,1,10,9000);
  const pm=new PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=.45; pm.dispose();
  S.add(new HemisphereLight('#FFFFFF','#9C978F',.75)); const d=new DirectionalLight('#FFFFFF',1.5); d.position.set(-200,900,600); S.add(d);
  bodyMat=new MeshPhysicalMaterial({color:new Color('#E6E8EB'),roughness:.4,metalness:.12,clearcoat:.8,clearcoatRoughness:.18,side:DoubleSide,transparent:true});
  glassMat=new MeshPhysicalMaterial({color:new Color('#0E151B'),roughness:.06,metalness:.85,side:DoubleSide,transparent:true,depthWrite:false});
  edgeMat=new LineBasicMaterial({color:'#1B1B1B',transparent:true}); doorMat=new LineBasicMaterial({color:'#3A3D42',transparent:true});
  const c2=document.createElement('canvas'); c2.width=256; c2.height=128; const x=c2.getContext('2d'); x.shadowColor='rgba(0,0,0,.6)'; x.shadowBlur=22; x.shadowOffsetX=600; x.fillStyle='#000'; x.beginPath(); x.roundRect?x.roundRect(-562,38,180,52,20):x.rect(-562,38,180,52); x.fill(); shadowTex=new CanvasTexture(c2);
  let px=null,py; cv.onpointerdown=q=>{px=q.clientX;py=q.clientY;cv.setPointerCapture(q.pointerId);}; cv.onpointerup=cv.onpointercancel=()=>px=null;
  cv.onpointermove=q=>{ if(px===null) return; th-=(q.clientX-px)*.009; if(q.pointerType==='mouse') ph=Math.min(1.35,Math.max(.12,ph+(q.clientY-py)*.007)); px=q.clientX;py=q.clientY; draw(); };
  new ResizeObserver(draw).observe(el);
}
export function update(o){ const k=JSON.stringify(o); if(k===last) return; if(!last||JSON.parse(last).v!==o.v){ th=o.v==='bus'?.5:.95; ph=o.v==='bus'?.3:.55; } last=k; build(o); draw(); }
