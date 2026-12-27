import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {M} from './materials.js';
const phone=matchMedia('(pointer:coarse)').matches;
// ───────── TWEAK HERE ─────────
const FULLNESS=3.0;                  // canopy density: 0.7 airy, 1.4 very full
const WIND_SPEED=1.0, WIND_STRENGTH=1.1; // gust rate, and metres of sway at outer twigs
const PETALS=phone?1600:3200;        // drifting petals
const FALLEN=phone?3000:5000;        // petals lying on the ground
const GLOW=1.0;                      // light through the petals
const NEAR=phone?24:45, MID=phone?60:110;            // detail distances in metres
const KEEP=phone?[.85,.6,.4]:[1,.8,.55];             // share of clusters drawn: near, mid, far
const PALETTE=['#ffbfd2','#ffdce7','#fff6f0','#ff9fbd']; // blush, soft pink, warm white, rose
// ──────────────────────────────
const CELL=36, V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), UP=V(0,1,0), X=V(1,0,0);
let seed=7;const rnd=(a=1,b=0)=>b+(seed=seed*16807%2147483647)/2147483647*(a-b);
const clamp=v=>Math.max(0,Math.min(1,v));
// how far a point of the tree bends: trunk anchored, high and outer twigs most
const flexAt=p=>clamp(Math.pow(clamp((p.y-1.5)/7),1.5)+clamp((Math.hypot(p.x,p.z)-2)/5)*.6);
const FLEX_GLSL='clamp(pow(clamp((position.y-1.5)/7.,0.,1.),1.5)+clamp((length(position.xz)-2.)/5.,0.,1.)*.6,0.,1.)';

/* ---------- branches ---------- */
function tube(pts,r0,r1,sides){
  const pos=[],nor=[],uv=[],idx=[],n=pts.length;let u=null;
  pts.forEach((p,i)=>{
    const t=pts[Math.min(i+1,n-1)].clone().sub(pts[Math.max(i-1,0)]).normalize();
    u=u?u.addScaledVector(t,-u.dot(t)).normalize():V().crossVectors(t,Math.abs(t.y)<.9?UP:X).normalize();
    const v=t.clone().cross(u), r=r0+(r1-r0)*i/(n-1);
    for(let j=0;j<=sides;j++){const a=j/sides*6.2832, N=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      pos.push(p.x+N.x*r,p.y+N.y*r,p.z+N.z*r);nor.push(N.x,N.y,N.z);uv.push(j/sides,i);
      if(i<n-1&&j<sides){const k=i*(sides+1)+j;idx.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)}}});
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;
}
// trunk -> primary limbs -> secondary forks -> fine twigs; returns wood and blossom anchor points
function grow(weep){
  const wood=[],spots=[];
  const spot=p=>{for(let i=Math.floor(FULLNESS+rnd());i>0;i--)spots.push(p.clone().add(V(rnd(.7,-.7),rnd(.55,-.55),rnd(.7,-.7))))};
  const limb=(p,dir,len,r,segs,sides,bend,gnarl)=>{
    const pts=[p.clone()],d=dir.clone().normalize();
    for(let i=0;i<segs;i++){d.add(V(rnd(gnarl,-gnarl),rnd(gnarl,-gnarl),rnd(gnarl,-gnarl)));d.y+=bend;d.normalize();pts.push(pts[i].clone().addScaledVector(d,len/segs))}
    wood.push(tube(pts,r,r*.45,sides));
    return t=>{const f=t*segs,i=Math.min(Math.floor(f),segs-1);return{p:pts[i].clone().lerp(pts[i+1],f-i),d:pts[i+1].clone().sub(pts[i]).normalize()}}};
  const fork=(d,k,lift)=>d.clone().multiplyScalar(.7).addScaledVector(d.clone().cross(UP).normalize(),(k%2?1:-1)*rnd(1,.5)).add(V(0,rnd(lift,-.1),0));
  const trunk=limb(V(0,-.4,0),V(rnd(.15,-.15),1,rnd(.15,-.15)),weep?5.5:2.8,weep?1.1:.55,5,8,0,.1);
  const N=weep?8:6, spin=rnd(6.3);
  for(let i=0;i<N;i++){
    const a=spin+i*2.4, high=i%2;
    const dir=V(Math.cos(a),weep?rnd(1.3,.8):high?rnd(1.1,.8):rnd(.45,.2),Math.sin(a));
    const main=limb(trunk(weep?rnd(1,.75):.65+i*.07).p,dir,rnd(4.4,3.4)*(weep?1.15:1),weep?.4:.23,5,6,weep?-.1:high?-.05:.07,.16);
    for(let j=0;j<4;j++){
      const s=main(.3+j*.233), second=limb(s.p,fork(s.d,j,.6),rnd(2.3,1.6),weep?.14:.1,4,4,.05,.22);
      spot(second(.55).p);spot(second(1).p);
      for(let k=0;k<3;k++){
        const q=second(.35+k*.32);
        if(weep){const strand=limb(q.p,V(q.d.x,.1,q.d.z),Math.min(rnd(5.5,2.5),q.p.y-1.2),.03,7,3,-.32,.07);
          for(let m=2;m<=6;m++)spot(strand(m/6).p)}
        else{const twig=limb(q.p,fork(q.d,k,.8),rnd(1.5,.9),.045,phone?1:2,3,.03,.3);spot(twig(.4).p);spot(twig(.75).p);spot(twig(1).p)}
      }
    }
  }
  return{wood:mergeGeometries(wood),spots,centre:V(0,weep?8:4.5,0)};
}

/* ---------- curved five-petal flowers ---------- */
const [ROSE,PINK,TIP,STAMEN,LEAF]=['#b8325e','#ffd3e0','#ffffff','#d8664a','#9fc04a'].map(c=>new THREE.Color(c));
function builder(size){
  const pos=[],col=[],idx=[];
  const put=(v,c)=>{pos.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);return pos.length/3-1};
  return{
    flower(m4,detail,petals=5){
      const at=(u,y,w,a,c)=>put(V(u*Math.cos(a)-w*Math.sin(a),y,u*Math.sin(a)+w*Math.cos(a)).multiplyScalar(size).applyMatrix4(m4),c);
      for(let p=0;p<petals;p++){const a=p*1.2566, P=(u,y,w,c)=>at(u,y,w,a,c);
        if(detail===2){const C=P(0,0,0,ROSE),L=P(.55,.18,.4,PINK),Mid=P(.55,.05,0,PINK),R=P(.55,.18,-.4,PINK),T=P(1,.28,.18,TIP),Notch=P(.85,.2,0,TIP),U=P(1,.28,-.18,TIP);
          idx.push(C,Mid,L, C,R,Mid, L,Mid,Notch, L,Notch,T, Mid,R,Notch, R,U,Notch)}
        else if(detail===1){const C=P(0,0,0,ROSE),L=P(.62,.16,.42,PINK),T=P(1,.26,0,TIP),R=P(.62,.16,-.42,PINK);idx.push(C,T,L, C,R,T)}
        else idx.push(P(0,0,0,ROSE),P(.9,.2,.5,TIP),P(.9,.2,-.5,TIP))}
      if(detail===2&&petals>1){const c=at(0,.16,0,0,STAMEN);for(let s=0;s<5;s++)idx.push(c,at(.18,.09,0,s*1.2566+.6,ROSE),at(.18,.09,0,s*1.2566+1.85,ROSE))}
    },
    leaf(dir){const side=V().crossVectors(dir,UP).normalize().multiplyScalar(.045);
      const a=put(dir.clone().multiplyScalar(.2),LEAF),b=put(dir.clone().multiplyScalar(.33).add(side),LEAF),
        c=put(dir.clone().multiplyScalar(.33).sub(side),LEAF),d=put(dir.clone().multiplyScalar(.48).add(V(0,.05,0)),LEAF);
      idx.push(a,b,c,b,d,c)},
    done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
  };
}
// one cluster = several flowers on a small dome, plus new leaves
function cluster(flowers,detail,size,radius){
  const b=builder(size), one=V(1,1,1);
  for(let j=0;j<flowers;j++){const y=1-(j+.5)/flowers*.9, r=Math.sqrt(1-y*y), d=V(Math.cos(j*2.4)*r,y,Math.sin(j*2.4)*r);
    const q=new THREE.Quaternion().setFromUnitVectors(UP,d).multiply(new THREE.Quaternion().setFromAxisAngle(UP,j*1.7));
    b.flower(new THREE.Matrix4().compose(d.multiplyScalar(radius),q,one),detail)}
  if(detail){b.leaf(V(.9,.45,.2).normalize());b.leaf(V(-.5,.6,-.7).normalize())}
  return b.done();
}

/* ---------- shading: wind in the vertex shader, light through petals ---------- */
function shade(mat,key,time,offset,pre=''){
  mat.onBeforeCompile=sh=>{
    sh.uniforms.time=time;
    sh.vertexShader=`uniform float time;
    ${key==='flower'?'attribute float aFlex;':''}${key==='falling'?'attribute vec2 aSeed;':''}
    vec3 sway(vec3 w,float f){float t=time*${WIND_SPEED.toFixed(3)};
      return vec3(sin(t*1.3+w.x*.12+w.z*.09),sin(t*2.1+w.x*.2)*.25,cos(t+w.z*.15))*f*${WIND_STRENGTH.toFixed(3)}*(1.+.7*sin(t*.45)*sin(t*.17+1.));}
    `+sh.vertexShader.replace('#include <project_vertex>',`${pre}
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    wp=instanceMatrix*wp;
    #endif
    wp=modelMatrix*wp; wp.xyz+=${offset};
    vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`);
    if(key!=='wood')sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0
    vec3 toEye=normalize(vViewPosition);
    float back=pow(max(dot(-toEye,directionalLights[0].direction),0.),3.), rim=pow(1.-abs(dot(normal,toEye)),2.);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*(.06+back*.22+rim*.07)*${GLOW.toFixed(3)};
    #endif`);
  };
  mat.customProgramCacheKey=()=>'sakura-'+key;
  return mat;
}
const petalMaterial=name=>new THREE.MeshStandardMaterial({name,vertexColors:true,side:THREE.DoubleSide,emissive:'#2a0d16'});

export function createSakura(L,terrain){
  const time={value:0}, view=V(), color=new THREE.Color(), o=new THREE.Object3D();let range=1;
  const named=name=>{const g=new THREE.Group();g.name=name;return g};
  const group=named('sakura'), woods=named('sakura-wood'), canopy=named('sakura-canopy');
  const flowerMat=shade(petalMaterial('sakura_petal'),'flower',time,'sway(wp.xyz,aFlex)',
    'transformed+=normal*sin(time*6.+instanceMatrix[3].x*7.+position.x*20.)*.012;');
  const bark=shade(M.bark.clone(),'wood',time,`sway(wp.xyz,${FLEX_GLSL})`);bark.color.set('#3d2822');
  const clusters=[cluster(phone?5:6,2,.2,.3),cluster(5,1,.25,.34),cluster(4,0,.36,.44)]; // near, mid, far

  const [hx,hz]=L.hero_weeping_sakura, spots=L.sakura.filter(([x,z])=>Math.hypot(x-hx,z-hz)>10);
  const cells=new Map();
  const plant=(tree,list,size)=>{
    const wood=new THREE.InstancedMesh(tree.wood,bark,list.length);wood.castShadow=true;woods.add(wood);
    list.forEach(([x,z],i)=>{
      o.position.set(x,terrain.height(x,z),z);o.rotation.set(0,rnd(6.3),0);o.scale.setScalar(size());o.updateMatrix();
      wood.setMatrixAt(i,o.matrix);
      const key=Math.floor(x/CELL)+','+Math.floor(z/CELL);
      if(!cells.has(key))cells.set(key,[]);
      for(const p of tree.spots){
        const n=p.clone().sub(tree.centre).normalize().add(V(rnd(.5,-.5),.5+rnd(.4,-.4),rnd(.5,-.5))).normalize();
        const q=new THREE.Quaternion().setFromUnitVectors(UP,n).multiply(new THREE.Quaternion().setFromAxisAngle(UP,rnd(6.3)));
        const m=new THREE.Matrix4().compose(p,q,V(1,1,1).multiplyScalar(rnd(1.25,.8))).premultiply(o.matrix);
        cells.get(key).push({m,f:flexAt(p),c:Math.floor(rnd(PALETTE.length))});
      }
    });
  };
  for(let v=0;v<3;v++)plant(grow(false),spots.filter((_,i)=>i%3===v),()=>rnd(1.5,1.2));
  plant(grow(true),[[hx,hz]],()=>1.4);

  // one instanced mesh per ground cell, so off-screen cells are culled and distant ones simplified
  const lods=[];
  for(const [key,items] of cells){
    for(let i=items.length-1;i>0;i--){const j=Math.floor(rnd(i+1));[items[i],items[j]]=[items[j],items[i]]} // thin evenly
    const flex=new THREE.InstancedBufferAttribute(new Float32Array(items.map(it=>it.f)),1);
    const geos=clusters.map(c=>{const g=new THREE.BufferGeometry();for(const k in c.attributes)g.setAttribute(k,c.attributes[k]);g.setIndex(c.index);g.setAttribute('aFlex',flex);return g});
    const mesh=new THREE.InstancedMesh(geos[1],flowerMat,items.length);
    items.forEach((it,i)=>{mesh.setMatrixAt(i,it.m);mesh.setColorAt(i,color.set(PALETTE[it.c]).offsetHSL(0,0,rnd(.03,-.03)))});
    mesh.computeBoundingSphere();mesh.castShadow=true;mesh.userData.full=items.length;canopy.add(mesh);
    const [cx,cz]=key.split(',').map(n=>(+n+.5)*CELL);
    lods.push({mesh,geos,cx,cz,lod:1});
  }

  // loose petals: on the ground, then drifting
  const pb=builder(.17);pb.flower(new THREE.Matrix4(),2,1);const petal=pb.done();
  const trees=[...spots,[hx,hz]], pick=hero=>hero?[hx,hz]:trees[Math.floor(rnd(trees.length))];
  const fallen=new THREE.InstancedMesh(petal,petalMaterial('sakura_fallen'),FALLEN);
  for(let i=0;i<FALLEN;i++){const hero=i<FALLEN*.15,[tx,tz]=pick(hero), r=Math.sqrt(rnd())*(hero?12:7), a=rnd(6.3), x=tx+Math.cos(a)*r, z=tz+Math.sin(a)*r;
    o.position.set(x,terrain.height(x,z)+.04,z);o.rotation.set(0,rnd(6.3),0);o.scale.setScalar(rnd(1.2,.7));o.updateMatrix();
    fallen.setMatrixAt(i,o.matrix);fallen.setColorAt(i,color.set(PALETTE[i%PALETTE.length]))}
  fallen.receiveShadow=true;fallen.frustumCulled=false;fallen.name='sakura-fallen-petals';
  fallen.onBeforeRender=(r,s,camera)=>{view.copy(camera.position);view.seen=true};
  const drift=petal.clone(), seeds=new Float32Array(PETALS*2);
  drift.setAttribute('aSeed',new THREE.InstancedBufferAttribute(seeds,2));
  const falling=new THREE.InstancedMesh(drift,shade(petalMaterial('sakura_falling'),'falling',time,
    'vec3(f*3.5+sin(time*.8+aSeed.y*30.)*.7,aSeed.x*(1.-f),cos(time*.6+aSeed.y*20.)*.7)',
    `float f=fract(aSeed.y*7.+time*${(.07*WIND_SPEED).toFixed(4)}*(.6+aSeed.y)), a=time*(1.+aSeed.y*2.)+aSeed.y*40.;
    transformed.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*transformed.xy;
    transformed.yz=mat2(cos(a*.7),sin(a*.7),-sin(a*.7),cos(a*.7))*transformed.yz;`),PETALS);
  for(let i=0;i<PETALS;i++){const hero=i<PETALS*.15,[tx,tz]=pick(hero);
    o.position.set(tx+rnd(6,-6),terrain.height(tx,tz),tz+rnd(6,-6));o.rotation.set(rnd(6.3),rnd(6.3),0);o.scale.setScalar(rnd(1.1,.7));o.updateMatrix();
    falling.setMatrixAt(i,o.matrix);falling.setColorAt(i,color.set(PALETTE[i%PALETTE.length]));
    seeds.set([hero?rnd(15,8):rnd(11,5),rnd()],i*2)}
  falling.frustumCulled=false;falling.name='sakura-falling-petals';falling.userData.noExport=true;

  fallen.userData.noReflect=falling.userData.noReflect=true;
  group.add(woods,canopy,fallen,falling); // keep falling petals last: the quality button hides it
  // one tree with three levels of detail, named the way game engines expect
  const lodAsset=()=>{
    const tree=grow(false), asset=new THREE.Group();asset.name='SakuraTree';
    clusters.forEach((geo,l)=>{
      const level=new THREE.Group();level.name='SakuraTree_LOD'+l;
      const crown=new THREE.InstancedMesh(geo,flowerMat,Math.ceil(tree.spots.length*KEEP[l]));
      for(let i=0;i<crown.count;i++){const p=tree.spots[Math.floor(i*tree.spots.length/crown.count)];
        const n=p.clone().sub(tree.centre).normalize().add(V(0,.5,0)).normalize();
        o.position.copy(p);o.quaternion.setFromUnitVectors(UP,n);o.scale.setScalar(1);o.updateMatrix();
        crown.setMatrixAt(i,o.matrix);crown.setColorAt(i,color.set(PALETTE[i%PALETTE.length]))}
      level.add(new THREE.Mesh(tree.wood,bark),crown);asset.add(level)});
    return asset};
  return{group,lodAsset,quality(r,p){range=r;falling.count=Math.ceil(PETALS*p)},reflection(on){ // lighter blossom while the water mirror renders
    for(const c of lods){
      if(on){c.kept=c.mesh.count;c.geo=c.mesh.geometry;c.mesh.geometry=c.geos[2];c.mesh.count=Math.ceil(c.mesh.userData.full*KEEP[2])}
      else{c.mesh.geometry=c.geo;c.mesh.count=c.kept}}
  },update(dt,camera){if(camera){view.copy(camera.position);view.seen=true}
    time.value+=dt;
    if(!view.seen)return;
    for(const c of lods){
      const d=Math.hypot(c.cx-view.x,c.cz-view.z)-CELL*.7, l=d<NEAR*range?0:d<MID*range?1:2;
      c.mesh.geometry=c.geos[l];c.mesh.count=Math.ceil(c.mesh.userData.full*KEEP[l]);
    }
  }};
}
