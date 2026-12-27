import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// size class of a part: 0 always drawn, 1 up to mid range, 2 close up only
const size=new THREE.Vector3();
function detail(o){
  if(o.userData.detail!==undefined)return o.userData.detail;
  if(o.material.name==='window_glow')return 0; // glows read from far away
  o.geometry.computeBoundingBox();
  const s=o.geometry.boundingBox.getSize(size).toArray().sort((a,b)=>b-a), area=s[0]*s[1];
  return area<.7?2:area<3?1:0;
}
// One draw call per material and size class, keeping each model as its own named group.
export function mergeStatic(root){
  root.updateMatrixWorld(true);
  const inv=root.matrixWorld.clone().invert(), sets=new Map(), old=[];
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;
    const d=detail(o), key=o.material.uuid+o.castShadow+d;
    if(!sets.has(key))sets.set(key,{mat:o.material,cast:o.castShadow,d,geos:[]});
    sets.get(key).geos.push(o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)));old.push(o)});
  old.forEach(o=>o.removeFromParent());
  for(const {mat,cast,d,geos} of sets.values()){const m=new THREE.Mesh(mergeGeometries(geos),mat);m.castShadow=cast;m.receiveShadow=true;m.userData.detail=d;root.add(m)}
  return root;
}
