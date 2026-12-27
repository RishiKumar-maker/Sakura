import * as THREE from 'three';
import {M} from './materials.js';
import {greatHall,sanmon} from './temple-complex.js';
import {pagoda,phoenixHall,stiltHall} from './landmarks.js';
import {residence,entrance,teahouse,smallBridge} from './village.js';
import {temple} from './kit.js';
import {greatBridge} from './great-bridge.js';
function box(g,w,h,d,mat,x=0,y=0,z=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function roof(g,w,d,h,y){const o=new THREE.Mesh(new THREE.CylinderGeometry(.25,.707,1,4).rotateY(Math.PI/4),M.roof);o.scale.set(w*1.3,h,d*1.3);o.position.y=y+h/2;o.castShadow=true;g.add(o)}
export function building(b){
  const g=new THREE.Group(), {w,d,h}=b;g.position.set(b.x,b.y,b.z);
  if(b.id==='PAGODA'){for(let i=0;i<5;i++){const s=w*(1-i*.1),y=i*h*.17;box(g,s*.65,h*.1,s*.65,M.vermilion,0,y);roof(g,s,s,h*.07,y+h*.1)}box(g,.6,h*.15,.6,M.roof,0,h*.85)}
  else if(b.id==='GATE'||b.id==='SANMON'){const side=(w-6)/2;for(const k of[-1,1])box(g,side,h*.55,d*.7,M.vermilion,k*(3+side/2));box(g,w,1,d*.7,M.vermilion,0,h*.55);roof(g,w,d,h*.4,h*.55+1)}
  else{box(g,w,.6,d,M.stone);box(g,w*.85,h*.5,d*.82,M.vermilion,0,.6);roof(g,w,d,h*.5-.6,h*.5+.6)}
  return g;
}
export function bridge(b){
  const g=new THREE.Group(), n=20, step=b.span/n;g.position.set(b.x,0,b.z);
  for(let i=0;i<n;i++){const z=-b.span/2+(i+.5)*step,y=b.rise*Math.cos(Math.PI*z/b.span),tilt=Math.atan(b.rise*Math.PI/b.span*Math.sin(Math.PI*z/b.span));
    box(g,b.width,.5,step+.15,M.vermilion,0,y-.5,z).rotation.x=tilt;
    for(const k of[-1,1]){const x=k*b.width/2;box(g,.25,.2,step+.15,M.vermilion,x,y+1,z).rotation.x=tilt;if(i%2===0)box(g,.3,1.3,.3,M.vermilion,x,y,z)}}
  return g;
}
// Each build step adds its finished model here, e.g. {GREAT: greatBridge}
const finished={GREAT:greatBridge,HALL:greatHall,SANMON:sanmon,PAGODA:pagoda,PHOENIX:phoenixHall,STAGE:stiltHall,R1:residence,R2:residence,R3:residence,R4:residence,GATE:entrance,TEA:teahouse,BR2:smallBridge,BR3:smallBridge};
export function createModel(spec){const g=(finished[spec.id]||(spec.span?bridge:temple))(spec);g.name=spec.id;return g}
