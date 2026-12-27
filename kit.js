import * as THREE from 'three';
import {M} from './materials.js';
const {lerp}=THREE.MathUtils, PI=Math.PI;
export function kit(g){
  const add=(geo,mat,x=0,y=0,z=0,turn=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=turn;o.castShadow=o.receiveShadow=true;g.add(o);return o};
  const box=(w,h,d,mat,x,y,z,turn)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,turn);
  const surface=(nu,nv,point,mat)=>{const pos=[],uv=[],idx=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [x,y,z,u,v]=point(i/nu*2-1,j/nv);pos.push(x,y,z);uv.push(u,v);
      if(i<nu&&j<nv){const k=j*(nu+1)+i;idx.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1)}}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();add(geo,mat)};
  // curved roof: eave half-size a,c; top half-size ta,tc; wall half-size wa,wc
  const roof=(y,a,c,ta,tc,h,wa,wc)=>{
    const up=Math.min(a,c)*.17;
    const at=(side,s,v)=>{const k=s**4*(1-v)**2, ax=lerp(a,ta,v)+k*.6, az=lerp(c,tc,v)+k*.6, yy=y+h*v**1.45+up*k, n=side%2?-1:1;
      return side<2?[s*ax,yy,n*az,s*ax/1.2,0]:[n*ax,yy,s*az,s*az/1.2,0]};
    for(let side=0;side<4;side++){const run=Math.hypot(side<2?c-tc:a-ta,h)/1.2, n=side%2?-1:1;
      surface(16,8,(s,v)=>{const p=at(side,s,v);p[4]=v*run;return p},M.roof);
      surface(16,1,(s,v)=>{const p=at(side,s,0);p[1]-=v*.35;p[4]=v;return p},M.trim);
      surface(16,1,(s,v)=>{const [x,yy,z]=at(side,s,0);return[lerp(x,side<2?s*wa:n*wa,v),lerp(yy-.35,y+.1,v),lerp(z,side<2?n*wc:s*wc,v),s*4,v]},M.soffit)}
    for(const sx of[-1,1])for(const side of[0,1]){const [ex,ey,ez]=at(side,sx,0);add(new THREE.CylinderGeometry(.14,.25,.5,8),M.gold,ex,ey-.75,ez);for(let i=0;i<6;i++){
      const p=v=>{const q=at(side,sx,v);return new THREE.Vector3(q[0],q[1]+.15,q[2])}, A=p(i/6), B=p((i+1)/6);
      box(.36,.36,A.distanceTo(B)+.1,M.ridge,...A.clone().lerp(B,.5).toArray()).lookAt(B)}}
    if(!tc&&ta){box(ta*2+.5,.7,.6,M.ridge,0,y+h+.2,0);for(const k of[-ta,ta])box(.4,1.2,.75,M.gold,k,y+h+.8,0)}
  };
  // one storey: columns, bracket sets, beams and lattice windows around w x d
  const storey=(y,w,d,h,gate)=>{
    for(const [len,dist,turn] of[[w,d/2,0],[w,d/2,PI],[d,w/2,PI/2],[d,w/2,-PI/2]]){
      const open=gate&&(turn===0||turn===PI), n=Math.max(2,Math.round(len/3.5));
      const xs=open?[-len/2,-3.4,3.4,len/2]:Array.from({length:n+1},(_,i)=>-len/2+len*i/n);
      const at=(x,o=0)=>[x*Math.cos(turn)+(dist+o)*Math.sin(turn),-x*Math.sin(turn)+(dist+o)*Math.cos(turn)];
      const put=(bw,bh,bd,mat,x,yy,o=0)=>{const [px,pz]=at(x,o);return box(bw,bh,bd,mat,px,yy,pz,turn)};
      xs.forEach((x,i)=>{
        const [px,pz]=at(x);add(new THREE.CylinderGeometry(.26,.3,h,10),M.vermilion,px,y+h/2,pz);
        put(.75,.24,.75,M.wood2,x,y+h+.1);put(1.8,.22,.3,M.vermilion,x,y+h+.32);put(.32,.22,1.9,M.wood2,x,y+h+.52);
        if(i===xs.length-1)return;
        const mid=(x+xs[i+1])/2, bw=xs[i+1]-x;
        if(open&&Math.abs(mid)<1)return;
        const pane=new THREE.PlaneGeometry(bw-.4,h*.66), uv=pane.attributes.uv, reps=Math.max(1,Math.round(bw/1.7));
        for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*reps);
        const [wx,wz]=at(mid,-.1);add(pane,M.window_glow,wx,y+h*.57,wz,turn);
        put(bw-.3,h*.24,.22,M.vermilion,mid,y+h*.12);put(bw-.3,h*.1,.16,M.plaster,mid,y+h*.95,-.08)});
      put(len+.5,.3,.36,M.vermilion,0,y+h-.1);put(len+1.4,.22,.3,M.wood2,0,y+h+.72,.55)}
  };
  const balcony=(y,w,d)=>{
    box(w+2.4,.3,d+2.4,M.wood2,0,y,0);
    for(const [len,dist,turn] of[[w,d/2,0],[w,d/2,PI],[d,w/2,PI/2],[d,w/2,-PI/2]]){
      const put=(bw,bh,x,yy)=>box(bw,bh,.13,M.vermilion,x*Math.cos(turn)+(dist+1.1)*Math.sin(turn),yy,-x*Math.sin(turn)+(dist+1.1)*Math.cos(turn),turn);
      for(const yy of[.6,1.1])put(len+2.4,.12,0,y+yy);
      const n=Math.round((len+2.2)/1.5);for(let i=0;i<=n;i++)put(.14,1.1,-len/2-1.1+(len+2.2)*i/n,y+.65)}
  };
  const platform=(w,p,d)=>{box(w,p,d,M.stone,0,p/2,0);box(w+.3,.2,d+.3,M.paving,0,p,0);
    for(let i=0;i<4;i++)box(Math.min(7,w*.4),p*(4-i)/4,.5,M.paving,0,p*(4-i)/8,d/2+.25+i*.5)};
  return{add,box,roof,storey,balcony,platform};
}
export function temple(b){
  const g=new THREE.Group(), K=kit(g), H=b.h, gate=b.id==='GATE'||b.id==='SANMON';
  const rot={PHOENIX:PI/2,TEA:-PI/2}[b.id]??(/^R\d/.test(b.id)?PI:0);
  let {w,d}=b;if(Math.abs(rot)===PI/2)[w,d]=[d,w];
  if(b.id==='PAGODA'){
    K.platform(w+2,1.2,w+2);
    const size=i=>w*(.62-i*.055);
    for(let i=0;i<5;i++){const s=size(i), y=1.2+i*H*.15, e=s/2+3.4-i*.25, t=i<4?size(i+1)/2:0;
      if(i)K.balcony(y+.1,s,s);K.storey(y,s,s,H*.075);K.roof(y+H*.09,e,e,t,t,i<4?H*.06:H*.1,s/2,s/2)}
    const top=1.2+H*.79;K.add(new THREE.CylinderGeometry(.14,.22,H*.19,8),M.gold,0,top+H*.095,0);
    for(let i=0;i<7;i++)K.add(new THREE.CylinderGeometry(.85-i*.07,.85-i*.07,.22,12),M.gold,0,top+1.5+i*H*.02,0);
  }else{
    const two=['HALL','SANMON','PHOENIX','R1','R2','R3','R4'].includes(b.id);
    const p=gate?0:H*.06, W=w*.8, D=d*.76, e=Math.min(3.2,Math.min(w,d)*.2+.6), h1=H*(two?.28:.48), y1=p+h1+.7;
    if(!gate)K.platform(w,p,d);
    K.storey(p,W,D,h1,gate);
    const top=(y,W,D,rise)=>{const a=W/2+e,c=D/2+e;K.roof(y,a,c,Math.max(a-c,a*.25),0,rise,W/2,D/2)};
    if(!two)top(y1,W,D,H*.38);
    else{const W2=W*(b.id==='PHOENIX'?.35:.72), D2=D*.72, y2=y1+H*.12-.2;
      K.roof(y1,W/2+e,D/2+e,W2/2,D2/2,H*.12,W/2,D/2);
      K.balcony(y2+.2,W2,D2);K.storey(y2,W2,D2,H*.2);top(y2+H*.2+.7,W2,D2,H*.3)}
  }
  g.position.set(b.x,b.y,b.z);g.rotation.y=rot;
  return g;
}
