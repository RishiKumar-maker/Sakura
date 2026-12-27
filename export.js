import * as THREE from 'three';
export async function exportGLB(objects,name){
  const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
  const root=new THREE.Group();root.name=name;
  for(const o of objects)root.add(o.clone(true));
  if(objects.length===1)root.children[0].position.set(0,0,0); // single model: pivot at its base
  const drop=[];root.traverse(o=>{o.visible=true;if(o.isPoints||o.material?.isShaderMaterial)drop.push(o)});drop.forEach(o=>o.removeFromParent());
  const extra=[];root.traverse(o=>{if(o.userData.noExport)extra.push(o);if(o.isLOD)extra.push(...o.levels.slice(1).map(l=>l.object));
    if(o.userData.full)o.count=o.userData.full; // export every blossom cluster
    if(o.geometry&&Object.values(o.geometry.attributes).some(a=>a.isInstancedBufferAttribute)){const g=o.geometry.clone();
      for(const k in g.attributes)if(g.attributes[k].isInstancedBufferAttribute)g.deleteAttribute(k);o.geometry=g}});
  extra.forEach(o=>o.removeFromParent());
  const data=await new GLTFExporter().parseAsync(root,{binary:true});
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));a.download=name+'.glb';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
