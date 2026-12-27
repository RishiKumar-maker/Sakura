import * as THREE from 'three';
import {M} from './materials.js';
import {kit,temple} from './kit.js';
import {lantern} from './temple-complex.js';
const PI=Math.PI;
const cyl=(K,rt,rb,h,mat,x,y,z,n=10)=>K.add(new THREE.CylinderGeometry(rt,rb,h,n),mat,x,y,z);
function pine(K,x,z,s){
  cyl(K,.18*s,.32*s,4.5*s,M.bark,x,2.2*s,z,7).rotation.z=.1;
  for(const [dx,y,dz,r] of[[-.3,4.7,0,1.7],[1.2,3.6,.4,1.3],[-1.4,2.9,-.3,1.2],[.2,5.5,.2,1]])
    K.add(new THREE.IcosahedronGeometry(r*s,1).scale(1,.38,1),M.pine,x+dx*s,y*s,z+dz*s);
}
// flowering shrubs, instanced to stay light
export function bushes(g,spots){
  const n=16, o=new THREE.Object3D(), c=new THREE.Color();
  const leaf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.7,1),M.bush,spots.length);
  const bloom=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.13,0),M.flower,spots.length*n);
  spots.forEach(([x,z],i)=>{o.position.set(x,.35,z);o.scale.set(1.2,.75,1.2);o.updateMatrix();leaf.setMatrixAt(i,o.matrix);
    c.set(['#9b6fd0','#f08ab0','#fff2f6'][i%3]);
    for(let j=0;j<n;j++){const a=j*2.4,r=Math.sqrt((j+.5)/n)*.8;
      o.position.set(x+Math.cos(a)*r,.35+Math.sqrt(1-r*r)*.55,z+Math.sin(a)*r);o.scale.setScalar(1);o.updateMatrix();
      bloom.setMatrixAt(i*n+j,o.matrix);bloom.setColorAt(i*n+j,c)}});
  leaf.userData.noReflect=bloom.userData.noReflect=true;g.add(leaf,bloom);
}
function wall(K,x0,z0,x1,z1){
  const len=Math.hypot(x1-x0,z1-z0), turn=Math.atan2(x1-x0,z1-z0), x=(x0+x1)/2, z=(z0+z1)/2;
  for(const [w,h,y,mat] of[[.6,.5,.25,M.stone],[.4,1.8,1.4,M.plaster],[1.1,.18,2.38,M.ridge],[.55,.22,2.56,M.ridge]])K.box(w,h,len+.1,mat,x,y,z,turn);
}
function stoneLamp(K,x,z){
  cyl(K,.2,.3,1.1,M.rock,x,.55,z);K.box(.45,.45,.45,M.window_glow,x,1.32,z);cyl(K,.1,.7,.45,M.rock,x,1.77,z,6);
}
export function residence(b){
  const g=temple(b), K=kit(g), hx=b.w/2+5, hz=b.d/2+6; // local +z is the front
  K.box(hx*2-1,.06,hz*2-1,M.gravel,0,.03,0);
  for(const s of[[-hx,-hz,hx,-hz],[-hx,-hz,-hx,hz],[hx,-hz,hx,hz],[-hx,hz,-2.3,hz],[2.3,hz,hx,hz]])wall(K,...s);
  for(const x of[-2.3,2.3])cyl(K,.25,.28,3.3,M.vermilion,x,1.65,hz);
  const cap=new THREE.Group();kit(cap).roof(3.4,3.5,1.7,1.8,0,1.1,2.3,.3);cap.position.z=hz;g.add(cap);
  for(const x of[-1.5,1.5])lantern(K,x,2.7,hz+.3,.28);
  for(let z=b.d/2+2.4;z<hz+2;z+=1.3)cyl(K,.55,.55,.14,M.paving,Math.sin(z*3)*.25,.08,z);
  pine(K,-hx+3,hz-4,1);pine(K,hx-3,-hz+3.5,1.25);stoneLamp(K,3.4,hz-3);stoneLamp(K,-3.4,b.d/2+2.5);
  const spots=[];
  for(let x=3.8;x<hx-1;x+=1.5)spots.push([x,hz-1.3],[-x,hz-1.3]);
  for(let z=-hz+6;z<hz-6;z+=2)spots.push([hx-1.3,z],[-hx+1.3,z]);
  bushes(g,spots);
  return g;
}
export function entrance(b){
  const g=temple(b), K=kit(g), f=b.d*.38;
  lantern(K,0,3.4,f,.8);
  K.box(3.6,1.2,.15,M.gold,0,4.75,f+1);K.box(3.2,.85,.2,M.ridge,0,4.75,f+1.07);
  const spots=[];
  for(const s of[-1,1]){wall(K,s*8,0,s*30,0);pine(K,s*12,5,1.3);stoneLamp(K,s*5,7);
    for(let z=8.5;z<22;z+=1.5)spots.push([s*5,z],[s*6.3,z+.7])}
  bushes(g,spots);
  return g;
}
export function teahouse(b){
  const g=temple(b), K=kit(g), f=b.w/2; // turned to face the pond
  K.box(9,.35,3.4,M.wood2,0,.5,f+1.7);
  for(const x of[-2.4,2.4]){K.box(2.2,.45,.9,M.wood,x,.9,f+2);K.box(2.25,.07,.95,M.vermilion,x,1.16,f+2)}
  for(const x of[-4.4,4.4]){cyl(K,.07,.07,3.1,M.wood,x,1.55,f+4);cyl(K,.05,2.2,.7,M.vermilion,x,3.3,f+4,16)}
  const spots=[];for(let x=-6;x<=6;x+=1.5)spots.push([x,f+6.5]);
  bushes(g,spots);pine(K,-7,f-1,1.1);stoneLamp(K,6,f+3);
  return g;
}
export function smallBridge(b){
  const g=new THREE.Group(), K=kit(g), {width:w,span,rise}=b, stone=b.id==='BR3', n=22, step=span/n;
  const Y=z=>rise*Math.cos(PI*z/span), rail=stone?M.rock:M.vermilion;
  g.position.set(b.x,0,b.z);
  for(let i=0;i<n;i++){const z=-span/2+(i+.5)*step, tilt=Math.atan(rise*PI/span*Math.sin(PI*z/span));
    K.box(w+.4,stone?.7:.18,step*(stone?1.06:.92),stone?M.paving:M.wood,0,Y(z)-(stone?.35:.09),z).rotation.x=tilt;
    for(const x of[-w/2-.2,w/2+.2]){
      if(!stone)K.box(.3,.45,step+.1,M.vermilion,x,Y(z)-.3,z).rotation.x=tilt;
      K.box(stone?.4:.14,stone?.35:.14,step+.08,rail,x,Y(z)+(stone?.55:1.05),z).rotation.x=tilt}}
  for(const x of[-w/2-.2,w/2+.2])for(let i=0;i<=6;i++){const z=-span/2+span*i/6, y=Y(z);
    K.box(.28,1.3,.28,rail,x,y+.65,z);K.add(new THREE.SphereGeometry(.2,10,8),stone?M.rock:M.bronze,x,y+1.45,z);
    if(!stone&&(i===0||i===6))lantern(K,x,y+1.95,z,.26)}
  for(const z of[-5.8,5.8])K.box(w+.6,Y(z)+1.6,1.4,M.stone,0,(Y(z)-2.2)/2,z);
  return g;
}
