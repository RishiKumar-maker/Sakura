import * as THREE from 'three';
const m=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
const far=color=>new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide});
function stones(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#4a453d';g.fillRect(0,0,256,256);
  for(let y=0,i=0;y<256;y+=32)for(let x=0;x<256;){const w=Math.min(256-x,32+(++i*37)%29);g.fillStyle=`hsl(36,12%,${46+(i*13)%20}%)`;g.beginPath();g.roundRect(x+2,y+2,w-4,28,8);g.fill();x+=w}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function flowers(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<85;i++){const a=r()*6.28,d=Math.sqrt(r())*108,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,k=7+r()*6;g.fillStyle=['#ffc2d6','#ffd9e6','#fff0f4','#f79ab8'][i%4];
    for(let p=0;p<5;p++){const q=p*1.2566+a;g.beginPath();g.ellipse(x+Math.cos(q)*k*.7,y+Math.sin(q)*k*.7,k*.75,k*.52,q,0,6.29);g.fill()}
    g.fillStyle='#c94a70';g.beginPath();g.arc(x,y,k*.28,0,6.29);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function paint(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'));
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
const tiles=paint(64,g=>{g.fillStyle='#2b343d';g.fillRect(0,0,64,64);for(let x=0;x<64;x+=32){g.fillStyle='#46525e';g.fillRect(x+6,0,18,64);g.fillStyle='#66727e';g.fillRect(x+11,0,6,64);g.fillStyle='#151b21';g.fillRect(x+28,0,4,64)}g.fillStyle='#151b2199';g.fillRect(0,0,64,4)});
const lattice=paint(128,g=>{const r=g.createRadialGradient(64,70,8,64,64,90);r.addColorStop(0,'#fff3d0');r.addColorStop(1,'#e59c48');g.fillStyle=r;g.fillRect(0,0,128,128);g.fillStyle='#3b2014';for(let i=0;i<=4;i++)g.fillRect(i*31,0,5,128);for(let i=0;i<=5;i++)g.fillRect(0,i*24.7,128,4)});
export const M={moss:m('#66744c',{flatShading:true}),koi:m('#ffffff',{emissive:'#2a0c04',roughness:.4}),pine:m('#2f5a3c',{flatShading:true}),bush:m('#4f7a3c',{flatShading:true}),flower:m('#ffffff',{emissive:'#2a1420'}),gravel:m('#cfc6b4'),blossom:m('#ffffff',{map:flowers(),alphaTest:.35,emissive:'#4a1c2a'}),ground:m('#ffffff',{vertexColors:true}),stone:m('#ffffff',{map:stones()}),paving:m('#b9ae9a'),rock:m('#77736a',{flatShading:true}),
vermilion:m('#b8331f',{roughness:.5}),wood2:m('#96603f'),bronze:m('#8a6a34',{metalness:.6,roughness:.4}),window_glow:m('#ffffff',{map:lattice,emissive:'#ffc27a',emissiveMap:lattice,emissiveIntensity:.2}),wood:m('#7a4a32'),roof:m('#ffffff',{map:tiles,roughness:.5,side:THREE.DoubleSide}),ridge:m('#232b33'),trim:m('#b8331f',{side:THREE.DoubleSide}),soffit:m('#6a3a28',{side:THREE.DoubleSide}),plaster:m('#e9dfc9'),gold:m('#d9ab3f',{metalness:.6,roughness:.35}),water:m('#3f7f8c',{roughness:.15,metalness:.2,transparent:true,opacity:.85}),
sakura:m('#f4a9c0'),bark:m('#54382c'),outer:m('#566b45'),far1:far('#6d7f78'),far2:far('#8d98a6')};
for(const k in M)M[k].name=k;
