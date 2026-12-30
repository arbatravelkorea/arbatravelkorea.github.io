// 단위 cm. 가방 크기: [폭, 두께, 높이]
// sl 큰 유모차, sm 접이식 유모차 = 캐리어 1개, sc 기내용 유모차 = 기내용, w 접은 휠체어 = 캐리어 2개 (12/28, 12/30 MOON). 작은 가방(s)은 짐칸에 싣지 않고 손님이 가지고 탄다 (12/30 MOON)
export const BAG={l:[50,30,75],m:[45,27,65],c:[38,22,55],s:[32,18,42],sl:[50,30,75],sm:[45,27,65],sc:[38,22,55],w:[80,32,90]};
export const ORDER=['w','l','sl','m','sm','c','sc','s'];
const G=2;
const col=(xs,x,zs)=>zs.map(z=>[x,z]);
const van=[-60,0,60], sol=[-66,-22,22,66], cty=[-73,-25,25,73], bus=[-92,-47,0,47,92];
const CALL={sh:'call',L:525,W:200,wheels:[98,424],base:46,deck:0,driver:[165,-60],wall:296,
  seats:[[258,60],[258,-60],[258,0],[165,60]],squeeze:[-69,-23,23,69].map(z=>[258,z]),cargo:{x:304,d:198,w:160,h:128}};
export const CAR={
  staria9:{sh:'staria',L:525,W:200,wheels:[98,424],base:46,deck:0,
    driver:[165,-60],seats:[[165,60],[250,-60],[250,60],[335,-60],[335,60]],
    rear:{x:[-60,0,60],up:445,fold:402},cargo:{x:432,d:66,w:160,h:128}},
  staria11:{sh:'staria',L:525,W:200,wheels:[98,424],base:46,deck:0,driver:[165,-60],
    seats:[[165,60],...col(0,255,van),[340,-60],[340,60]],off:[[165,0]],
    rear:{x:[-60,0,60],up:430,fold:402},foldTo:6,cargo:{x:432,d:66,w:160,h:128}},   // 앞 3열에 6명이 앉으므로 6명까지 4열을 접는다 (12/28 MOON)
  // 콜밴(편도, 짐차): 앞 2석 · 뒤 3석 · 그 뒤 화물칸. 손님 5명까지. 운전석 옆 가운데에는 못 앉으므로 5명이면 뒷줄 3석에 4명이 붙어 앉는다 (12/30 15:27 MOON). 짐차로 부를 때는 자리를 비워 둔다
  call:{...CALL}, stariaL:{...CALL},
  solati:{sh:'solati',L:620,W:204,wheels:[100,467],base:62,deck:0,driver:[155,-66],
    seats:[[232,-66],[232,-22],[309,-66],[309,-22],[309,66],[386,-66],[386,-22],[386,66],...col(0,463,sol),[155,66]],off:[[232,22]],
    rearUnits:10,frontBags:2,cargo:{x:512,d:88,w:176,h:140}},
  county:{sh:'county',L:708,W:204,wheels:[118,526],base:72,deck:0,driver:[90,-73],
    seats:[...[0,1,2,3,4].flatMap(r=>[[200+r*95,-73],[200+r*95,-25],...(r===1?[]:[[200+r*95,73]])]),...col(0,672,cty),[90,73]],off:[0,1,2,3,4].map(r=>[200+r*95,25]),
    backCargo:{row:672,rearUnits:12.5,frontBags:2,cargo:{x:640,d:64,w:192,h:188,flat:true}}},
  bus:{sh:'bus',L:1200,W:250,wheels:[255,868],base:40,deck:100,driver:[85,-92],
    seats:[...Array.from({length:10},(_,r)=>[-92,-47,47,92].map(z=>[190+r*95,z])).flat(),...[-92,-47,47,92].map(z=>[1145,z])],
    rearUnits:36,frontFirst:true,cargo:{x:305,d:510,w:236,h:88,bays:3,per:12}}
};
// 차 겉모양: 옆선(앞→뒤), 창, 문. x 앞에서부터, y 땅에서부터 (cm). 로고는 그리지 않는다
export const SHELL={
  staria:{top:[[4,48],[0,72],[8,92],[34,108],[96,146],[150,180],[190,194],[260,199],[440,198],[496,192],[512,150],[524,100],[522,48]],glassTo:6,glassFrom:3,
    win:[[[112,112],[168,170],[196,176],[196,106]],[[206,105],[206,177],[344,178],[344,103]],[[354,103],[354,178],[484,176],[500,120],[500,103]]],
    door:[[204,348,50,184]],doors:[1,-1],rear:[[497,190],[511,152]],grille:[3,52,30],light:[[0,84,7]],tail:[96,170]},
  solati:{top:[[4,50],[0,88],[14,112],[88,134],[158,226],[196,258],[250,267],[596,266],[614,214],[620,120],[618,50]],glassTo:4,glassFrom:3,
    win:[[[112,138],[160,212],[196,220],[196,138]],[[210,138],[210,222],[326,222],[326,138]],[[338,138],[338,222],[462,222],[462,138]],[[474,138],[474,222],[592,222],[598,138]]],
    door:[[204,332,58,236]],doors:[1],rear:[[597,262],[613,216]],grille:[2,56,30],light:[[2,90,18]],tail:[90,180]},
  county:{top:[[4,44],[0,104],[8,140],[40,244],[70,270],[120,276],[690,276],[704,250],[708,130],[706,44]],glassTo:3,glassFrom:2,
    win:[[[42,142],[66,232],[130,232],[130,142]],[[142,142],[142,232],[232,232],[232,142]],[[334,142],[334,232],[450,232],[450,142]],[[462,142],[462,232],[578,232],[578,142]],[[590,142],[590,232],[686,232],[692,142]]],
    glassDoor:[[248,142],[248,232],[320,232],[320,142]],door:[[244,324,52,240]],doors:[1],rear:[[705,238],[707,150]],grille:[2,56,22],light:[[2,80,20]],tail:[90,170]},
  bus:{top:[[4,38],[0,96],[10,170],[36,322],[70,348],[140,353],[1176,353],[1196,330],[1200,170],[1198,38]],glassTo:3,glassFrom:1,
    win:[[[44,196],[62,308],[150,308],[150,196]],...[0,1,2,3,4,5].map(i=>[[162+i*170,196],[162+i*170,308],[322+i*170,308],[322+i*170,196]])],
    door:[[48,140,44,316]],doors:[1],rear:[[1199,304],[1200,196]],grille:[2,46,22],light:[[2,74,24]],tail:[90,170],hatch:[300,820,44,134]}
};
// 넣을 가방 고르기: 페이지 기준(단위)만큼
export function split(lug,cap,units,all){
  const inn=[],out=[]; let used=0;
  for(const k of ORDER) for(let i=0;i<(lug[k]||0);i++){ if(all||used+units[k]<=cap+1e-9){ inn.push(k); used+=units[k]; } else out.push(k); }
  return {inn,out,used};
}
// 45인승 짐칸: 3칸에 12개씩, 앞 칸부터. 한 칸은 가로 4 × 깊이 3 자리. 휠체어는 2자리, 작은 가방은 한 자리에 4개 (12/28 MOON)
export function packBays(list,c){
  const put=[],left=[], n=c.bays*c.per, cd=c.d/c.bays, cw=c.w/4, rd=cd/3; let cell=0, small=4;
  const at=(i,span)=>({x:Math.floor(i/c.per)*cd+Math.floor(i%c.per/4)*rd, z:(i%4)*cw, sw:cw*span});
  for(const k of list){
    const [w,d,h]=BAG[k];
    if(k==='s'){
      if(small===4){ if(cell>=n){ left.push(k); continue; } small=0; cell++; }
      const p=at(cell-1,1), j=small++; put.push({k,x:p.x+4+(j%2)*(d+4),z:p.z+(p.sw-w)/2,y:j>1?h:0,w,d,h}); continue;
    }
    const span=k==='w'?2:1; if(cell+span>n){ left.push(k); continue; }
    const p=at(cell,span); cell+=span; put.push({k,x:p.x+(rd-d)/2,z:p.z+(p.sw-w)/2,y:0,w,d,h:Math.min(h,c.h)});
  }
  return {put,left};
}
export function pack(list,c){
  if(c.bays) return packBays(list,c);
  const put=[],left=[]; let layer=0,z=0,x=0,rowD=0; const floor=[];
  const under=(x,z,w,d)=>put.reduce((m,b)=>b.x<x+d&&b.x+b.d>x&&b.z<z+w&&b.z+b.w>z?Math.max(m,b.y+b.h):m,0);
  for(const k of list){
    let [w,d,h]=BAG[k]; if(h>c.h){ [d,h]=[h,d]; }
    let done=false;
    for(let t=0;t<400&&!done;t++){
      if(z+w>c.w){ z=0; x+=rowD+G; rowD=0; }
      if(x+d>c.d){ x=0; z=0; rowD=0; layer++; if(layer>3) break; }
      if(z+w>c.w) break;
      const y=under(x,z,w,d);
      if(y+h<=c.h){ put.push({k,x,z,y,w,d,h}); z+=w+G; rowD=Math.max(rowD,d); done=true; }
      else z+=10;
    }
    // 카운티 뒷줄: 세울 자리가 없으면 위에 눕혀 쌓는다
    if(!done&&c.flat){ const fw=h,fd=w,fh=d; for(let zz=0;zz+fw<=c.w&&!done;zz+=2){ const y=under(0,zz,fw,fd); if(y+fh<=c.h){ put.push({k,x:0,z:zz,y,w:fw,d:fd,h:fh,flat:1}); done=true; } } }
    // 세울 높이가 없으면 옆으로 뉘어 위에 얹는다 (쏠라티 28인치 10개 = 세워서 6 + 뉘어서 4)
    if(!done&&h>w){ const [fw,fh]=[h,w]; for(let xx=0;xx+d<=c.d&&!done;xx+=2) for(let zz=0;zz+fw<=c.w&&!done;zz+=2){ const y=under(xx,zz,fw,d); if(y+fh<=c.h){ put.push({k,x:xx,z:zz,y,w:fw,d,h:fh,flat:1}); done=true; } } }
    if(!done) left.push(k);
  }
  return {put,left};
}
// 콜밴은 화물칸 옆에 창이 없다
SHELL.call={...SHELL.staria,win:SHELL.staria.win.slice(0,2)};
