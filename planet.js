import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {M} from './materials.js';
import {kit} from './kit.js';
import {createModel} from './models.js';
import {mergeStatic} from './merge.js';
import {createSakura} from './vegetation.js';
import {lantern} from './temple-complex.js';
import {exportGLB} from './export.js';
const L=await (await fetch('./layout.json')).json();
const R=40, CANAL=105, {PI,sin,cos,abs,random:rnd}=Math, D=PI/180, V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Y=V(0,1,0);
const phone=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(60,1,.3,900), world=new THREE.Group();world.name='sakura-planet';scene.add(world);
const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};addEventListener('resize',resize);resize();
const dirAt=(t,l)=>V().setFromSphericalCoords(1,t*D,l*D), south=(t,l)=>V(cos(t*D)*sin(l*D),-sin(t*D),cos(t*D)*cos(l*D));
const polar=u=>Math.acos(THREE.MathUtils.clamp(u.y,-1,1))/D, wet=u=>abs(polar(u)-CANAL)*D*R<2.4;

// ground with a carved canal; the water is simply a smaller sphere
const geo=new THREE.IcosahedronGeometry(R,48), p=geo.attributes.position, col=[], u0=V(), c=new THREE.Color();
for(let i=0;i<p.count;i++){const u=u0.fromBufferAttribute(p,i).normalize(), t=polar(u);
  c.set(wet(u)?'#5d5344':t>CANAL?'#3d3a66':abs(t-83)<2?'#c4a878':t<42?'#c98f9c':'#83a05c').offsetHSL(0,0,sin(u.x*23)*sin(u.z*19)*.03);col.push(c.r,c.g,c.b);
  if(wet(u))p.setXYZ(i,...u.multiplyScalar(R-1.4).toArray())}
geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
const ground=new THREE.Mesh(geo,M.ground);ground.receiveShadow=true;
world.add(ground,new THREE.Mesh(new THREE.SphereGeometry(R-.5,96,64),M.water));

const place=(obj,t,l,s=1)=>{const h=new THREE.Group(), up=dirAt(t,l), z=south(t,l);
  h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(z),up,z));h.position.copy(up).multiplyScalar(R);h.scale.setScalar(s);h.add(obj);world.add(h);return h};
// your buildings, at 30% size on stone plinths
const blocks=[];
for(const [id,t,l] of [['SANMON',70,0],['HALL',52,0],['R1',68,70],['TEA',70,92],['R2',68,114],['PAGODA',65,180],['R3',68,212],['BELL',62,286],['PHOENIX',148,0]]){
  const b=L.buildings.find(b=>b.id===id);if(!b)continue;
  const h=place(mergeStatic(createModel({...b,x:0,y:0,z:0})),t,l,.3);
  if(id!=='PHOENIX'){const base=new THREE.Mesh(new THREE.BoxGeometry(b.w+4,8,b.d+4),M.stone);base.position.y=-4.1;h.add(base)}
  if(id!=='SANMON')blocks.push({u:dirAt(t,l),r:Math.min(b.w,b.d)*.17})}
const bridges=[0,90,180,270].map(l=>{const id=l===0?'GREAT':l===180?'BR3':'BR2', b=L.bridges.find(b=>b.id===id), s=9/b.span;
  place(mergeStatic(createModel({...b,x:0,z:0})),CANAL,l,s);return{l,rise:b.rise*s}});
// torii tunnel and lantern ring
for(let t=98;t>=78;t-=2.5){const g=new THREE.Group(), K=kit(g);
  for(const x of[-1.7,1.7])K.add(new THREE.CylinderGeometry(.18,.22,4,8),M.vermilion,x,2,0);
  K.box(4.8,.35,.45,M.ridge,0,4.15,0);K.box(4.5,.25,.4,M.vermilion,0,3.85,0);K.box(3.9,.22,.25,M.vermilion,0,3.2,0);place(g,t,0,.85)}
for(let l=15;l<360;l+=20){const g=new THREE.Group(), K=kit(g);K.box(.18,2,.18,M.wood,0,1,0);lantern(K,0,2.3,0,.35);place(g,80,l)}
// bamboo grove
const stalk=mergeGeometries([new THREE.CylinderGeometry(.09,.13,8,6).translate(0,4,0),new THREE.ConeGeometry(.7,1.6,5).translate(0,7.6,0),new THREE.ConeGeometry(.5,1.2,5).translate(0,6.2,0)]);
const bamboo=new THREE.InstancedMesh(stalk,M.bush,600), o=new THREE.Object3D();bamboo.castShadow=true;
for(let i=0;i<600;i++){let l;do l=248+rnd()*46;while(abs(l-270)<3);const u=dirAt(52+rnd()*44,l);
  o.position.copy(u).multiplyScalar(R);o.quaternion.setFromUnitVectors(Y,u);o.scale.setScalar(.7+rnd()*.5);o.updateMatrix();bamboo.setMatrixAt(i,o.matrix)}
world.add(bamboo);

// the giant sakura, and its blue crystal twin underneath
const tree=()=>{const s=createSakura({sakura:[],hero_weeping_sakura:[0,0]},{height:()=>0});s.group.children[2].visible=s.group.children[3].visible=false;world.add(s.group);return s};
const main=tree(), twin=tree();
main.group.position.y=R-.5;main.group.scale.setScalar(2.6);
twin.group.position.y=-R+.5;twin.group.rotation.x=PI;twin.group.scale.setScalar(1.3);
twin.group.children[1].children.forEach(m=>{m.material.color.set('#7f9cff');m.material.emissive.set('#1c2c88')});

// petals carried around the planet by the wind, plus a carpet on the ground
const petal=new THREE.CircleGeometry(.24,5).scale(1,.65,1), time={value:0};
const N=phone?3000:6000, air=petal.clone();
air.setAttribute('aS',new THREE.InstancedBufferAttribute(new Float32Array(N*4).map(rnd),4));
const airMat=new THREE.MeshBasicMaterial({color:'#ffc2d8',side:THREE.DoubleSide});
airMat.onBeforeCompile=sh=>{sh.uniforms.time=time;sh.vertexShader='uniform float time;attribute vec4 aS;\n'+sh.vertexShader.replace('#include <project_vertex>',`
  float f=fract(aS.x+time*(.035+aS.w*.035)), gust=sin(time*.45)*sin(time*.17+1.);
  float th=aS.y*.8+f*f*.9, lo=aS.z*6.2832+time*.1+f*1.6+gust*.25;
  float r=${R}.+.2+(1.-f)*(8.+aS.w*20.)+sin(time*2.+aS.x*40.)*.6*(1.-f);
  float a=time*(2.+aS.w*3.)+aS.x*40.; vec3 q=transformed;
  q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy; q.yz=mat2(cos(a*.7),sin(a*.7),-sin(a*.7),cos(a*.7))*q.yz;
  vec4 mvPosition=viewMatrix*vec4(r*vec3(sin(th)*sin(lo),cos(th),sin(th)*cos(lo))+q,1.);
  gl_Position=projectionMatrix*mvPosition;`)};
const falling=new THREE.InstancedMesh(air,airMat,N);falling.frustumCulled=false;scene.add(falling);
const fallen=new THREE.InstancedMesh(petal.clone().rotateX(-PI/2),new THREE.MeshStandardMaterial({color:'#ffd0df'}),N);
for(let i=0;i<N;i++){const u=dirAt(Math.sqrt(rnd())*62,rnd()*360);o.position.copy(u).multiplyScalar(R+.07);o.quaternion.setFromUnitVectors(Y,u);o.rotateY(rnd()*6);o.scale.setScalar(.6+rnd()*.6);o.updateMatrix();fallen.setMatrixAt(i,o.matrix)}
fallen.receiveShadow=true;world.add(fallen);

const hero=new THREE.Group(), K=kit(hero);
K.add(new THREE.ConeGeometry(.5,1.3,10),M.vermilion,0,.65,0);K.add(new THREE.SphereGeometry(.27,12,10),M.plaster,0,1.45,0);scene.add(hero);
const hemi=new THREE.HemisphereLight(), sun=new THREE.DirectionalLight();sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1024:2048);
Object.assign(sun.shadow.camera,{left:-50,right:50,top:50,bottom:-50,near:1,far:300});sun.shadow.bias=-.0005;sun.shadow.normalBias=.3;scene.add(hemi,sun,sun.target);
let dusk=false, orbit=false;
function light(){scene.background=new THREE.Color(dusk?'#1b2048':'#f3cdb4');hemi.color.set(dusk?'#7189cc':'#dfe8ff');hemi.groundColor.set(dusk?'#2a2433':'#8a6a50');hemi.intensity=dusk?.9:1.5;
  sun.color.set(dusk?'#8fa6e8':'#ffd3a0');sun.intensity=dusk?.9:2.4;M.window_glow.emissiveIntensity=dusk?1.6:.25}
light();
const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn(b);b.blur()};document.getElementById('ui').append(b)};
button('Planet view',b=>{orbit=!orbit;b.textContent=orbit?'Walk':'Planet view'});
button('Day / Dusk',()=>{dusk=!dusk;light()});
button('Export GLB',()=>exportGLB([world],'sakura-planet').catch(e=>alert(e.message)));

// walking: "u" is the player's up direction, "f" the heading
const u=dirAt(100,0), f=south(100,0).negate(), keys={}, touches=new Map();let pitch=.35, ay=0, ap=1.1, high=0;
addEventListener('keydown',e=>keys[e.code]=1);addEventListener('keyup',e=>keys[e.code]=0);
const el=renderer.domElement;
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,stick:!orbit&&e.pointerType==='touch'&&e.clientX<innerWidth/2})};
el.onpointermove=e=>{const t=touches.get(e.pointerId);if(!t)return;const dx=e.clientX-t.x,dy=e.clientY-t.y;t.x=e.clientX;t.y=e.clientY;
  if(orbit){ay-=dx*.006;ap=THREE.MathUtils.clamp(ap-dy*.006,.1,3)}else if(!t.stick){f.applyAxisAngle(u,-dx*.005);pitch=THREE.MathUtils.clamp(pitch+dy*.005,-.3,1.8)}};
el.onpointerup=el.onpointercancel=e=>touches.delete(e.pointerId);
const bridgeAt=v=>abs(polar(v)-CANAL)*D*R<4.5&&bridges.find(b=>abs(((Math.atan2(v.x,v.z)/D-b.l+540)%360)-180)*D*R<1.7);
function walk(dt){let go=(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0), turn=(keys.KeyA||keys.ArrowLeft||0)-(keys.KeyD||keys.ArrowRight||0);
  for(const t of touches.values())if(t.stick){go-=THREE.MathUtils.clamp((t.y-t.sy)/50,-1,1);turn-=THREE.MathUtils.clamp((t.x-t.sx)/60,-1,1)}
  f.applyAxisAngle(u,turn*1.8*dt);
  if(go){const axis=u.clone().cross(f).normalize(), a=go*(keys.ShiftLeft?14:7)*dt/R, n=u.clone().applyAxisAngle(axis,a);
    if((!wet(n)||bridgeAt(n))&&polar(n)*D*R>6&&!blocks.some(b=>b.u.angleTo(n)*R<b.r)){u.copy(n);f.applyAxisAngle(axis,a)}}
  const b=bridgeAt(u);high=b?b.rise*Math.max(0,cos(PI*(polar(u)-CANAL)*D*R/9)):0}
let last=performance.now();
renderer.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;time.value+=dt;main.update(dt);twin.update(dt);
  if(!orbit)walk(dt);
  const feet=u.clone().multiplyScalar(R+high);hero.position.copy(feet);hero.quaternion.setFromUnitVectors(Y,u);
  if(orbit){ay+=dt*.04;camera.up.copy(Y);camera.position.setFromSphericalCoords(innerWidth<innerHeight?230:165,ap,ay);camera.lookAt(0,8,0)}
  else{camera.up.copy(u);camera.position.copy(feet).addScaledVector(u,4).addScaledVector(f,-9);camera.lookAt(feet.clone().addScaledVector(u,2+pitch*12).addScaledVector(f,6))}
  // the sun travels with the view, so no side of the planet stays dark
  const at=orbit?V():feet, up=orbit?camera.position.clone().normalize():u;
  sun.position.copy(at).addScaledVector(up,110).add(V(50,30,40));sun.target.position.copy(at);
  const k=orbit?75:50;if(sun.shadow.camera.right!==k){Object.assign(sun.shadow.camera,{left:-k,right:k,top:k,bottom:-k});sun.shadow.camera.updateProjectionMatrix()}
  renderer.render(scene,camera)});
