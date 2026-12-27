import {WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Mesh,BoxGeometry,MeshLambertMaterial,Group,Vector2,Vector3,LineSegments,EdgesGeometry,LineBasicMaterial,CylinderGeometry,Color,Shape,ShapeGeometry,Path,BufferGeometry,Float32BufferAttribute,DoubleSide,LineLoop} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {CAR,SHELL,split,pack,BAG} from './pack.js';
const C={l:'#F7C518',m:'#BE1E2D',c:'#2F6F9F',s:'#7C8794',x:'#6A4C93'};
const mat=(c,o=1)=>new MeshLambertMaterial({color:new Color(c),transparent:o<1,opacity:o,depthWrite:o>=1});
let skin=[],outside=false;
let R,S,cam,G,el,th=.72,ph=.62,view={r:900,t:new Vector3()},last='';
const box=(x,y,z,w,h,d,m,r=0)=>{ // x 길이, y 높이, z 폭 (작은 모서리 기준)
  const g=r?new RoundedBoxGeometry(w,h,d,2,r):new BoxGeometry(w,h,d); const o=new Mesh(g,m); o.position.set(x+w/2,y+h/2,z+d/2); G.add(o); return o; };
const edges=(x,y,z,w,h,d,c,o)=>{ const l=new LineSegments(new EdgesGeometry(new BoxGeometry(w,h,d)),new LineBasicMaterial({color:c,transparent:true,opacity:o})); l.position.set(x+w/2,y+h/2,z+d/2); G.add(l); };
function seat(x,z,y,kind,w=42){
  const m=mat({d:'#1B1B1B',on:'#8E8A83',off:'#E9E6E1'}[kind]);
  box(x-24,y+18,z-w/2,46,14,w,m,4); box(x+16,y+22,z-w/2,13,62,w,m,5); box(x-16,y,z-12,30,18,24,mat('#C9C5BE'));
}
function bag(b,x,y,z){
  const m=mat(C[b.k]); box(x,y+3,z,b.d,b.h-3,b.w,m,Math.min(5,b.d/4));
  if(b.k!=='s'&&b.h>40){ const dk=mat('#3A3A3A'); [.25,.75].forEach(f=>{const q=b.w*f; box(x+b.d*.3,y,z+q-3,b.d*.4,4,6,dk);}); box(x+b.d*.35,y+b.h-1,z+b.w/2-9,b.d*.3,4,18,dk); }
}
// 차 겉모양: 옆면 두 장(창·바퀴 자리를 뚫음)과 앞·지붕·뒤를 잇는 띠
function skinMat(c,part,side,glass){ const m=new MeshLambertMaterial({color:new Color(c),side:DoubleSide,transparent:true}); skin.push({m,part,side,glass}); return m; }
function shell(v,W){
  skin=[]; const s=SHELL[v.sh], T=s.top, body='#F4F5F7', gl='#28313A';
  [1,-1].forEach(q=>{
    const sh=new Shape(); sh.moveTo(...T[0]); T.slice(1).forEach(p=>sh.lineTo(...p));
    const yb=T[0][1]; v.wheels.slice().reverse().forEach(x=>{ const r=42,dx=Math.sqrt(r*r-(yb-35)**2), a=Math.asin((yb-35)/r); sh.lineTo(x+dx,yb); sh.absarc(x,35,r,a,Math.PI-a,false); }); sh.closePath();
    const wins=s.win.slice(); if(s.glassDoor) wins.push(s.glassDoor);
    wins.forEach(w=>{ const h=new Path(); w.forEach((p,i)=>i?h.lineTo(...p):h.moveTo(...p)); h.closePath(); sh.holes.push(h);
      const gm=new Mesh(new ShapeGeometry(new Shape(w.map(p=>new Vector2(p[0],p[1])))),skinMat(gl,'side',q,true)); gm.position.z=q*(W/2-1); G.add(gm); });
    const m=new Mesh(new ShapeGeometry(sh,16),skinMat(body,'side',q)); m.position.z=q*W/2; G.add(m);
    const line=(pts,c,o)=>{ const l=new LineLoop(new BufferGeometry().setFromPoints(pts.map(p=>new Vector3(p[0],p[1],q*(W/2+.8)))),new LineBasicMaterial({color:c,transparent:true,opacity:o})); G.add(l); };
    line(sh.extractPoints(16).shape.map(p=>[p.x,p.y]),'#1B1B1B',.75);
    if(s.doors.includes(q)) s.door.forEach(([a,b,c,d])=>{ line([[a,c],[a,d],[b,d],[b,c]],'#BE1E2D',1); line([[a+1,c+1],[a+1,d-1],[b-1,d-1],[b-1,c+1]],'#BE1E2D',1); box(a+8,(c+d)/2-14,q*(W/2+1)-1,12,4,3,mat('#1B1B1B')); });
    if(s.hatch&&q===1){ const [a,b,c,d]=s.hatch; for(let i=0;i<3;i++){ const w=(b-a)/3; line([[a+i*w+3,c],[a+i*w+3,d],[a+(i+1)*w-3,d],[a+(i+1)*w-3,c]],'#1B1B1B',.6); } }
    // 사이드미러, 등
    const mx=s.win[0][0]; box(mx[0]-8,mx[1]+4,q>0?W/2+4:-W/2-20,10,v.L>700?34:22,16,mat('#1B1B1B'),3);
    s.light.forEach(([x,y,h])=>box(x-1,y,q>0?W/2-52:-W/2+8,9,h,44,mat('#FFF3C4'),3));
    if(q>0){ const [gx,gy,gh]=s.grille; box(gx-3,gy,-W/2+14,8,gh,W-28,mat('#22262A'),3); }
    box(v.L-7,s.tail[0],q>0?W/2-16:-W/2+4,9,s.tail[1]-s.tail[0],12,mat('#C8202F'),3);
  });
  for(let i=0;i<T.length-1;i++){
    const [x1,y1]=T[i],[x2,y2]=T[i+1], g=new BufferGeometry(); g.setAttribute('position',new Float32BufferAttribute([x1,y1,-W/2,x2,y2,-W/2,x2,y2,W/2,x1,y1,-W/2,x2,y2,W/2,x1,y1,W/2],3)); g.computeVertexNormals();
    const mid=(x1+x2)/2, part=mid<v.L*.33&&i<=s.glassTo?'front':mid>v.L*.93?'rear':'roof', glass=i>=s.glassFrom&&i<s.glassTo;
    G.add(new Mesh(g,skinMat(glass?gl:body,part,0,glass)));
    if(glass&&i===s.glassFrom){ const l=new LineSegments(new BufferGeometry().setFromPoints([new Vector3(x1,y1,-W/2),new Vector3(x1,y1,W/2)]),new LineBasicMaterial({color:'#1B1B1B'})); G.add(l); }
  }
  const [r1,r2]=[T.at(-4),T.at(-3)]; const rg=new BufferGeometry(), o=1.5, k=W/2-16; rg.setAttribute('position',new Float32BufferAttribute([r1[0]+o,r1[1]-6,-k,r2[0]+o,r2[1],-k,r2[0]+o,r2[1],k,r1[0]+o,r1[1]-6,-k,r2[0]+o,r2[1],k,r1[0]+o,r1[1]-6,k],3)); rg.computeVertexNormals(); G.add(new Mesh(rg,skinMat(gl,'rear',0,true)));
}
function paint(){
  const near=Math.cos(th)>=0?1:-1, front=Math.sin(th)<-.25, rear=Math.sin(th)>.25;
  skin.forEach(({m,part,side,glass})=>{
    let o; if(outside) o=glass?.9:1;
    else if(part==='side') o=side===near?(glass?.06:.13):(glass?.3:.95);
    else if(part==='front') o=front?(glass?.1:.35):(glass?.4:.95);
    else if(part==='rear') o=rear?0:.8; else o=.07;
    m.opacity=o; m.depthWrite=o>.9; m.visible=o>0;
  });
}
export function setOutside(v){ outside=v; draw(); }
function build(o){
  if(G){ S.remove(G); G.traverse(q=>{q.geometry&&q.geometry.dispose();q.material&&q.material.dispose();}); }
  G=new Group(); S.add(G);
  const v=CAR[o.v], W=v.W, z0=-W/2, fl=v.deck||0, base=v.base, sp=split(o.lug,o.cap,o.units,o.all);
  // 바닥, 바퀴, 차체
  v.wheels.forEach(x=>[-1,1].forEach(q=>{ const m=new Mesh(new CylinderGeometry(35,35,24,32),mat('#26272A')); m.rotation.x=Math.PI/2; m.position.set(x,35,q*(W/2-13)); G.add(m);
    const r=new Mesh(new CylinderGeometry(20,20,3,24),mat('#C6CAD0')); r.rotation.x=Math.PI/2; r.position.set(x,35,q*(W/2)); G.add(r); }));
  box(8,base-8,z0+4,v.L-16,8,W-8,mat('#D8D4CD'));
  const f=base+fl; shell(v,W);
  if(v.deck){ box(40,f-6,z0+4,v.L-50,6,W-8,mat('#E4E2DE',.6)); [v.cargo.x-12,v.cargo.x+v.cargo.d+8].forEach(x=>box(x,base,z0+4,4,fl-8,W-8,mat('#CFCBC4',.75))); }
  // 좌석
  const sw=v.deck||W>=204?40:46; seat(...v.driver,f,'d',sw);
  let p=o.pax; const empty=[];
  v.seats.forEach(([x,z])=>{ const on=p-->0; seat(x,z,f,on?'on':'off',sw); if(!on) empty.push([x,z]); });
  (v.off||[]).forEach(([x,z])=>box(x+14,f,z-18,12,62,36,mat('#E9E6E1'),4));
  if(v.rear){ const fold=o.pax<=5; v.rear.x.forEach(z=>{ if(fold){ box(v.rear.fold,f+10,z-23,14,46,46,mat('#CFCBC4'),4); box(v.rear.fold+15,f+22,z-23,12,62,46,mat('#CFCBC4'),5); } else seat(v.rear.up,z,f,p-->0?'on':'off',sw); }); }
  // 가방
  const c=v.cargo, y=v.deck?base:f; let out=sp.out.slice();
  if(c&&o.cap>0){
    box(c.x,y,-c.w/2,c.d,1.5,c.w,mat('#F7C518',.35)); edges(c.x,y,-c.w/2,c.d,v.deck?fl-10:c.h,c.w,'#BE1E2D',.55);
    // 쏠라티: 뒷공간은 24인치 8개까지, 나머지는 비워 둔 조수석(4개)과 빈 좌석(1개씩)
    let inn=sp.inn, more=[]; if(v.rearUnits){ let u=0; inn=[]; sp.inn.forEach(k=>{ if(u+o.units[k]<=v.rearUnits+1e-9){ inn.push(k); u+=o.units[k]; } else more.push(k); }); }
    const r=pack(inn,c); r.put.forEach(b=>bag(b,c.x+b.x,y+b.y+1.5,-c.w/2+b.z+(c.w%47)/4));
    more=more.concat(r.left); const slot=[], fs=empty.length&&empty[empty.length-1];
    if(v.rearUnits&&fs&&fs[0]<200){ empty.pop(); [[-26,32],[4,32],[-26,100],[4,100]].forEach(([dx,y])=>slot.push([fs[0]+dx,f+y,fs[1]])); }
    empty.forEach(e=>slot.push([e[0]-14,f+32,e[1]]));
    let half=null; more.forEach(k=>{ const [w,d,h]=BAG[k], sm=o.units[k]<=.5; if(sm&&half){ bag({k,w,d,h},half[0],half[1]+56,half[2]-w/2); half=null; return; } const s=slot.shift(); if(s){ bag({k,w,d,h},s[0],s[1],s[2]-w/2); if(sm) half=s; } });
  }
  // 못 싣는 가방: 차 뒤 바닥
  let z=-150,x=v.L+70; out.slice(0,40).forEach(k=>{ const [w,d,h]=BAG[k]; if(z+w>150){z=-150;x+=48;} bag({k,w,d,h},x,0,z); z+=w+10; });
  if(out.length) box(v.L+50,-2,-165,Math.max(x-v.L+20,60),2,330,mat('#FBECEE'));
  const endX=out.length?x+60:v.L, from=0;
  view.t.set((from+endX)/2,v.deck?120:90,0);
  const zz=out.length?165:W/2+14, top=Math.max(...SHELL[v.sh].top.map(p=>p[1])); view.pts=[from,endX].flatMap(X=>[0,X===endX&&out.length?80:top].flatMap(Y=>[-zz,zz].map(Z=>new Vector3(X,Y,Z))));
}
function draw(){
  paint(); const w=el.clientWidth,h=el.clientHeight; if(!w||!h||!view.pts) return; R.setSize(w,h,false); cam.aspect=w/h;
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
  S=new Scene(); cam=new PerspectiveCamera(32,1,10,8000); S.add(new HemisphereLight('#FFFFFF','#B9B4AC',2.4)); const d=new DirectionalLight('#FFFFFF',1.5); d.position.set(300,900,500); S.add(d);
  let px=null,py; cv.onpointerdown=q=>{px=q.clientX;py=q.clientY;cv.setPointerCapture(q.pointerId);}; cv.onpointerup=cv.onpointercancel=()=>px=null;
  cv.onpointermove=q=>{ if(px===null) return; th-=(q.clientX-px)*.009; if(q.pointerType==='mouse') ph=Math.min(1.35,Math.max(.12,ph+(q.clientY-py)*.007)); px=q.clientX;py=q.clientY; draw(); };
  new ResizeObserver(draw).observe(el);
}
export function update(o){ const k=JSON.stringify(o); if(k===last) return; if(!last||JSON.parse(last).v!==o.v){ th=o.v==='bus'?.5:.95; ph=o.v==='bus'?.3:.55; } last=k; build(o); draw(); }
