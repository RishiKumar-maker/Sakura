import * as THREE from 'three';
import {M} from './materials.js';
export function greatBridge(b){
  const g=new THREE.Group(), {width:w,span,rise}=b;g.position.set(b.x,0,b.z);
  const Y=z=>rise*Math.cos(Math.PI*z/span); // same curve the walk controls use
  const add=(geo,mat,x,y,z)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  const box=(bw,h,d,mat,x,y,z)=>add(new THREE.BoxGeometry(bw,h,d),mat,x,y,z);
  const cyl=(rt,rb,h,mat,x,y,z,n=10)=>add(new THREE.CylinderGeometry(rt,rb,h,n),mat,x,y,z);
  // a beam following the arch, `lift` above the deck; round when h is 0
  const arch=(x,lift,bw,h,mat,n=28)=>{for(let i=0;i<n;i++){const a=-span/2+span*i/n,c=a+span/n,dy=Y(c)-Y(a),len=Math.hypot(dy,c-a)+.05;
    const geo=h?new THREE.BoxGeometry(bw,h,len):new THREE.CylinderGeometry(bw,bw,len,8).rotateX(Math.PI/2);
    add(geo,mat,x,(Y(a)+Y(c))/2+lift,(a+c)/2).rotation.x=-Math.atan2(dy,c-a)}};
  // deck planks over a dark underboard
  const n=52,step=span/n;
  for(let i=0;i<n;i++){const z=-span/2+(i+.5)*step;
    box(w+.3,.16,step*.93,i%3?M.wood:M.wood2,0,Y(z)-.08,z).rotation.x=Math.atan(rise*Math.PI/span*Math.sin(Math.PI*z/span))}
  arch(0,-.24,w,.1,M.wood);
  for(const x of[-w/2,0,w/2])arch(x,-.65,.45,.75,M.vermilion);
  // railings
  const r=w/2+.2, cap=new THREE.LatheGeometry([[.33,0],[.33,.16],[.2,.23],[.35,.48],[.31,.65],[.11,.8],[0,.98]].map(p=>new THREE.Vector2(...p)),12);
  for(const k of[-1,1]){const x=k*r;
    arch(x,.1,.34,.22,M.vermilion);arch(x,.75,.12,.14,M.vermilion);arch(x,1.3,.16,0,M.vermilion);
    for(let i=1;i<16;i++){const z=-span/2+span*i/16;box(.17,1.2,.17,M.vermilion,x,Y(z)+.65,z);box(.21,.1,.21,M.bronze,x,Y(z)+1.16,z)}
    for(const z of[-span/2,-span/6,span/6,span/2]){const y=Y(z);
      cyl(.27,.29,1.9,M.vermilion,x,y+.95,z);cyl(.31,.31,.18,M.bronze,x,y+.2,z);add(cap.clone(),M.bronze,x,y+1.9,z);
      // paper lantern on a bracket
      const lx=x+k*.75;box(.8,.08,.08,M.bronze,x+k*.4,y+1.85,z);
      add(new THREE.SphereGeometry(.3,12,10).scale(1,1.35,1),M.window_glow,lx,y+1.38,z);
      for(const dy of[1.8,.97])cyl(.17,.17,.09,M.bronze,lx,y+dy,z)}
  }
  // timber piers on stone footings
  for(const z of[-3.8,0,3.8]){const top=Y(z)-.9;
    for(const x of[-3.6,0,3.6]){cyl(.34,.38,top+2.2,M.vermilion,x,(top-2.2)/2,z);cyl(.55,.65,.8,M.rock,x,-.95,z,8)}
    for(const y of[1,top-.35])box(w+.8,.32,.26,M.vermilion,0,y,z)}
  for(const x of[-3.6,3.6])box(.22,.28,7.6,M.vermilion,x,1.7,0);
  // stone abutments on both banks
  for(const z of[-6.4,6.4]){const top=Y(z)-1;box(w+1.2,top+2.2,1.6,M.stone,0,(top-2.2)/2,z)}
  // stone lanterns at the four corners
  for(const x of[-w/2-1.5,w/2+1.5])for(const z of[-span/2-1,span/2+1]){
    cyl(.6,.72,.35,M.rock,x,.17,z,6);cyl(.22,.27,1.4,M.rock,x,1.05,z,8);cyl(.6,.42,.25,M.rock,x,1.87,z,6);
    box(.5,.55,.5,M.window_glow,x,2.27,z);
    for(const i of[-.28,.28])for(const j of[-.28,.28])box(.12,.58,.12,M.rock,x+i,2.28,z+j);
    cyl(.12,.95,.55,M.rock,x,2.84,z,6);add(new THREE.SphereGeometry(.15,8,6),M.rock,x,3.2,z)}
  return g;
}
