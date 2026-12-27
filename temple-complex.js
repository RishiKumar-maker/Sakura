import * as THREE from 'three';
import {M} from './materials.js';
import {kit,temple} from './kit.js';
const PI=Math.PI;
export function lantern(K,x,y,z,r){
  K.add(new THREE.SphereGeometry(r,14,10).scale(1,1.35,1),M.window_glow,x,y,z);
  for(const s of[-1,1])K.add(new THREE.CylinderGeometry(r*.55,r*.55,r*.25,10),M.ridge,x,y+s*r*1.33,z);
}
export function greatHall(b){
  const g=temple(b), K=kit(g), p=b.h*.06, f=b.d/2;
  for(let i=0;i<7;i++){const h=p*(7-i)/7;K.box(18,h,.62,M.paving,0,h/2,f+.3+i*.6)}
  for(const x of[-9.3,9.3]){K.box(.25,.2,Math.hypot(4.2,p),M.vermilion,x,p/2+1.1,f+2.1).rotation.x=Math.atan2(p,4.2);
    for(const [dz,y] of[[0,p],[4.2,0]]){K.box(.45,1.5,.45,M.vermilion,x,y+.75,f+dz);K.add(new THREE.SphereGeometry(.3,10,8),M.bronze,x,y+1.75,f+dz)}}
  // porch roof over the stair, built at the origin and then moved into place
  const porch=new THREE.Group(), P=kit(porch), h=b.h*.26;
  P.roof(h,11.5,4.4,9,0,2.2,10,2);
  for(const x of[-10,-4,4,10]){P.add(new THREE.CylinderGeometry(.36,.4,h,12),M.vermilion,x,h/2,1.8);P.box(1,.35,1,M.wood2,x,h-.1,1.8)}
  P.box(21,.5,.45,M.vermilion,0,h-.35,1.8);
  for(const x of[-7,0,7])lantern(P,x,h-1.7,1.8,.6);
  porch.position.z=f+1.4;g.add(porch);
  return g;
}
export function sanmon(b){
  const g=temple(b), K=kit(g), front=b.d*.38, y=b.h*.28+.3;
  lantern(K,0,3.8,front-.6,1.1);
  K.box(4.6,1.7,.15,M.gold,0,y,front+1.1);K.box(4.1,1.3,.2,M.ridge,0,y,front+1.18);
  return g;
}
function corridor(x,y,z,len,turn,wall){
  const g=new THREE.Group(), K=kit(g), n=Math.max(2,Math.round(len/3.6)), bay=len/n;
  K.box(len+.6,.25,4.6,M.paving,0,.12,0);
  for(let i=0;i<=n;i++){const px=-len/2+bay*i;
    for(const s of[-2,2]){K.add(new THREE.CylinderGeometry(.2,.22,3.4,8),M.vermilion,px,1.7,s);K.box(.55,.2,.55,M.wood2,px,3.5,s)}
    K.box(.2,.25,4.4,M.vermilion,px,3.45,0)}
  for(const s of[-2,2])K.box(len+.4,.28,.28,M.vermilion,0,3.7,s);
  K.box(len,1.1,.18,M.plaster,0,.8,2*wall);
  for(let i=0;i<n;i++)for(const f of[0,PI])K.add(new THREE.PlaneGeometry(bay-.6,1.7),M.window_glow,-len/2+bay*(i+.5),2.25,2*wall+(f?-.06:.06),f);
  K.roof(3.85,len/2+.9,3.1,len/2+.1,0,1.7,len/2,2);
  g.position.set(x,y,z);g.rotation.y=turn;
  return g;
}
export function createComplex(L,terrain){
  const group=new THREE.Group(), K=kit(group);
  for(const s of[-1,1])group.add(corridor(s*29,14,-58,40,0,1));
  group.add(corridor(51,14,-74,36,PI/2,1),corridor(-51,14,-85.5,13,PI/2,-1),corridor(-51,14,-63.5,15,PI/2,-1));
  const toro=(x,z)=>{const y=terrain.height(x,z), c=(rt,rb,h,dy,n=6)=>K.add(new THREE.CylinderGeometry(rt,rb,h,n),M.rock,x,y+dy,z);
    c(.6,.72,.35,.17);c(.22,.27,1.4,1.05,8);c(.6,.42,.25,1.87);c(.12,.95,.55,2.84);
    K.box(.5,.55,.5,M.window_glow,x,y+2.27,z);
    for(const i of[-.28,.28])for(const j of[-.28,.28])K.box(.12,.58,.12,M.rock,x+i,y+2.28,z+j)};
  for(const s of[-1,1]){for(const z of[8,14,20,-19,-25,-63,-69,-76,-82,-88])toro(s*7.5,z);for(const z of[-98,-104])toro(s*13,z)}
  // incense burner and its smoke
  const bx=0,by=14,bz=-70, at=(geo,x,y,z)=>K.add(geo,M.bronze,bx+x,by+y,bz+z);
  for(let i=0;i<3;i++){const a=i*2.094;at(new THREE.CylinderGeometry(.18,.26,.8,8),Math.cos(a)*.9,.4,Math.sin(a)*.9)}
  at(new THREE.LatheGeometry([[0,0],[1.1,.1],[1.5,.7],[1.2,1.25],[1.4,1.35],[1.3,1.48]].map(p=>new THREE.Vector2(...p)),18),0,.65,0);
  for(const x of[-.8,.8])for(const z of[-.8,.8])at(new THREE.CylinderGeometry(.08,.08,1,6),x,2.5,z);
  at(new THREE.ConeGeometry(1.5,.8,6),0,3.4,0);at(new THREE.SphereGeometry(.2,8,6),0,3.9,0);
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),r=ctx.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'#fff');r.addColorStop(1,'#fff0');ctx.fillStyle=r;ctx.fillRect(0,0,64,64);
  const N=60, pos=new Float32Array(N*3), geo=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pos,3));
  const smoke=new THREE.Points(geo,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),color:'#cfc8c0',size:1.5,transparent:true,opacity:.16,depthWrite:false}));
  smoke.frustumCulled=false;group.add(smoke);
  let t=0;
  const update=dt=>{t+=dt;for(let i=0;i<N;i++){const k=(t*.11+i/N)%1;pos[i*3]=bx+Math.sin(k*6+i)*k*1.2;pos[i*3+1]=by+2.2+k*6;pos[i*3+2]=bz+Math.cos(k*5+i)*k*1.2}geo.attributes.position.needsUpdate=true};
  return{group,update};
}
