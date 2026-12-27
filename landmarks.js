import * as THREE from 'three';
import {M} from './materials.js';
import {kit,temple} from './kit.js';
import {lantern} from './temple-complex.js';
const PI=Math.PI, V=(x,y,z)=>new THREE.Vector3(x,y,z);
const cyl=(K,rt,rb,h,mat,x,y,z)=>K.add(new THREE.CylinderGeometry(rt,rb,h,10),mat,x,y,z);
function rail(K,x0,z0,x1,z1,y){const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),turn=Math.atan2(dx,dz),n=Math.ceil(len/2);
  for(const h of[.65,1.15])K.box(.14,.14,len,M.vermilion,x0+dx/2,y+h,z0+dz/2,turn);
  for(let i=0;i<=n;i++)K.box(.18,1.3,.18,M.vermilion,x0+dx*i/n,y+.65,z0+dz*i/n)}
export function pagoda(b){
  const g=temple(b), K=kit(g), H=b.h, w=b.w;
  for(let i=0;i<5;i++){const e=w*(.62-i*.055)/2+3.4-i*.25, y=1.2+i*H*.15+H*.09;
    for(const [x,z] of[[0,1],[0,-1],[1,0],[-1,0]])lantern(K,x*(e-.6),y-.85,z*(e-.6),.32)}
  for(let i=0;i<4;i++)K.box(.08,2.4,1.3,M.gold,0,H-1.4,0,i*PI/4);
  K.add(new THREE.SphereGeometry(.5,12,8),M.gold,0,H+.4,0);
  const top=V(0,H-2.6,0);
  for(const x of[-6,6])for(const z of[-6,6]){const end=V(x,36.6,z), d=end.clone().sub(top);
    cyl(K,.04,.04,d.length(),M.gold,...top.clone().lerp(end,.5).toArray()).quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
  const h=w/2+.9;
  for(const s of[-1,1])for(const [a,c] of[[-h,-2.6],[2.6,h]]){rail(K,a,s*h,c,s*h,1.2);rail(K,s*h,a,s*h,c,1.2)}
  return g;
}
export function phoenixHall(b){
  const g=new THREE.Group(), K=kit(g);
  // roofs and storeys are built at the origin, then moved into place
  const roofAt=(x,z,turn,...args)=>{const r=new THREE.Group();kit(r).roof(...args);r.position.set(x,0,z);r.rotation.y=turn;g.add(r)};
  const storeyAt=(x,y,w,d,h)=>{const s=new THREE.Group();kit(s).storey(y,w,d,h);s.position.x=x;g.add(s)};
  K.box(44,1,14,M.stone,0,.5,0);K.box(44.3,.2,14.3,M.paving,0,1,0);
  storeyAt(0,1,13,9,5);roofAt(0,0,0,6.7,9,7,4.7,3.3,2,6.5,4.5);
  K.balcony(8.7,9,6.4);storeyAt(0,8.5,9,6.4,3);roofAt(0,0,0,12.2,7.2,5.6,2.8,0,3.6,4.5,3.2);
  for(const x of[-4,4])lantern(K,x,5.3,5.1,.45);
  for(const s of[-1,1]){
    // golden phoenix on each end of the ridge
    const x=s*2.8, y=16.9;
    K.add(new THREE.ConeGeometry(.32,1.2,8),M.gold,x,y,0);K.add(new THREE.SphereGeometry(.22,8,6),M.gold,x+s*.2,y+.75,0);
    for(const k of[-1,1])K.box(.1,.5,1,M.gold,x,y+.3,k*.6).rotation.x=-k*.6;
    K.box(.1,1.2,.3,M.gold,x-s*.4,y+.4,0).rotation.z=s*.6;
    // raised wing corridor
    K.box(10.4,.3,4,M.wood2,s*11.7,4,0);
    for(let i=0;i<4;i++)for(const z of[-1.7,1.7])cyl(K,.22,.25,6,M.vermilion,s*(7.4+i*3),4,z);
    for(const z of[-2,2])rail(K,s*6.6,z,s*16.4,z,4);
    roofAt(s*11.7,0,0,7,6,3.2,5,0,1.6,5,1.8);
    // corner tower and the arm reaching toward the pond
    const tx=s*18.3;
    for(const i of[-1.9,1.9]){for(const z of[-1.9,1.9])cyl(K,.25,.28,3,M.vermilion,tx+i,2.5,z);for(const z of[4.4,6.8])cyl(K,.22,.25,6,M.vermilion,tx+i*.9,4,z)}
    K.box(5,.3,5,M.wood2,tx,4,0);K.box(4,.3,5,M.wood2,tx,4,4.8);
    storeyAt(tx,4,3.8,3.8,3);roofAt(tx,0,0,7.7,4.2,4.2,0,0,2.2,1.9,1.9);
    storeyAt(tx,9.4,2.4,2.4,1.6);roofAt(tx,0,0,11.7,3,3,0,0,2,1.2,1.2);
    roofAt(tx,4.8,PI/2,7,3.4,2.8,2.6,0,1.4,2.4,1.8);
  }
  // lanterns floating on the mirror pond
  for(let i=0;i<16;i++){const r=4+i*.85,a=i*2.4,x=Math.cos(a)*r,z=32+Math.sin(a)*r;
    K.box(1,.12,1,M.wood,x,-.62,z);K.box(.65,.6,.65,M.window_glow,x,-.26,z)}
  g.position.set(b.x,b.y,b.z);g.rotation.y=PI/2;
  return g;
}
export function stiltHall(b){
  const g=temple(b), K=kit(g), X=18.8, Z=14.8, drop=b.y;
  for(let i=0;i<20;i++)K.box(X*2,.5,Z/10,i%2?M.wood:M.wood2,0,-.25,-Z+(i+.5)*Z/10);
  const xs=[-17.5,-11.7,-5.85,0,5.85,11.7,17.5], zs=[-13.5,-6.75,0,6.75,13.5];
  for(const x of xs)for(const z of zs){cyl(K,.5,.62,drop,M.wood,x,-drop/2-.4,z);K.box(1.6,.6,1.6,M.rock,x,-drop+.25,z)}
  for(const y of[-.9,-drop*.36,-drop*.68]){for(const z of zs)K.box(36.4,.42,.3,M.wood2,0,y,z);for(const x of xs)K.box(.3,.42,28.4,M.wood2,x,y-.45,0)}
  rail(K,-X,Z,X,Z,0);rail(K,-X,-Z,X,-Z,0);rail(K,-X,-Z,-X,Z,0);rail(K,X,-Z,X,2.5,0);rail(K,X,7.5,X,Z,0); // gap for the walkway
  for(let i=-15;i<=15;i+=6){lantern(K,i,-1.2,Z+.2,.42);lantern(K,X+.2,-1.2,i*.8,.42)}
  return g;
}
