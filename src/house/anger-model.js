import * as T from "three"
import {RoundedBoxGeometry as R} from '../../vendor/three/geometries/RoundedBoxGeometry.js'

export function angerModel(){
const root=new T.Group(); root.scale.setScalar(.01);
function texture(draw,n=512){let a=document.createElement('canvas');a.width=a.height=n;draw(a.getContext('2d'),n);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
let grain=texture((c,n)=>{const im=c.createImageData(n,n);for(let i=0;i<n*n;i++){let k=Math.random()*128+127;im.data.set([k,k,k,255],i*4)}c.putImageData(im,0,0)})
let mat=(color,props={})=>new T.MeshStandardMaterial({color,...props}),red=mat(0xe32022,{bumpMap:grain,bumpScale:.17}),dark=mat(0x88121a),shirt=mat(0xfff6e9,{bumpMap:grain,bumpScale:.10}),pants=mat(0x543637,{bumpMap:grain,bumpScale:.37}),black=mat(0x21191d,{roughness:.4}),tie=mat(0xa13125),gold=mat(0xd89a60)
let models=[]
for(let rage of [0,1]){
let g=new T.Group; root.add(g);models.push(g);g.visible=!rage;g.arms=[];g.feet=[];g.flames=[];g.sparks=[]
function mesh(geo,m,x,y,z,parent=g){let o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);return o}
const box=(x,y,z,w,h,d,r,m,p)=>mesh(new R(w,h,d,3,r),m,x,y,z,p)
function ball(x,y,z,w,h,d,m,p){let o=mesh(new T.SphereGeometry(1,18,12),m,x,y,z,p);o.scale.set(w,h,d);return o}
function shape(points,z,depth,m,bevel=.25){let s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));s.closePath();return mesh(new T.ExtrudeGeometry(s,{depth,bevelSegments:4,bevelSize:bevel,bevelThickness:bevel}),m,0,0,z)}
let shadow=texture((c,n)=>{let q=c.createRadialGradient(256,256,0,256,256,256);q.addColorStop(0,'#090517db');q.addColorStop(.55,'#11102166');q.addColorStop(1,'#11102100');c.fillStyle=q;c.fillRect(0,0,n,n)})
for(let x of [0,-8,8])mesh(new T.PlaneGeometry(x?27:68,x?32:50),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),x,0,2).rotation.x=-Math.PI/2
box(0,12,0,31,11,20,4,pants)
box(0,21,0,34,12,22,5,shirt)
box(0,16,0,32.5,3.1,21,1.45,black)
box(0,41,0,35,30,24,5.3,red)
for(let s of [-1,1]){
const foot=box(s*8.4,2.7,2,14.9,5.4,21,2.65,black);foot.rotation.y=s*.12;g.feet.push(foot)
box(s*8.4,8.8,0,15.4,10,20.4,2.6,pants).rotation.z=s*.05
box(s*9,16,10.5,1.7,3.8,.7,.25,pants)
shape([[s*.5,23],[s*6,17.7],[s*15.7,24.8],[s*15.5,27.7],[s*10,25.5]],10,1.6,shirt)
let arm=new T.Group;g.add(arm);g.arms.push(arm);arm.position.set(s*15,23,0);arm.rotation.z=s*(rage?2.18:.48);arm.rotation.x=rage?-.36:-.24
box(0,-7,0,7.3,13,8,3.5,red,arm)
box(0,-2.2,0,9.6,9,12,2.2,shirt,arm)
box(0,-6,0,9.9,1.7,12.2,.75,shirt,arm)
box(0,-14,0,8.5,8.8,9,3,red,arm)
for(let j=-1;j<=1;j++)ball(j*2.45,-15.2,3.15,1.63,2.55,1.7,red,arm)
ball(-s*3.4,-12,3,2,2.6,2,red,arm)
}
shape([[-1.2,19],[-3.7,8.8],[0,6.4],[3.7,8.8],[1.2,19]],11.5,.75,tie)
for(let y of [9,11.8,14.6,17.4]){let w=3.45-(y-9)*.23;box(0,y,12.52,w*2,.48,.18,.08,gold).rotation.z=.23}
box(0,21,12,4.7,3.9,3,1.4,tie)
for(let s of [-1,1]){
let cy=rage?46.5:46
ball(s*7.1,cy,11.8,6.94,rage?5.6:4.15,1.55,dark).rotation.z=s*.29
ball(s*7.1,cy,12.18,6.62,rage?5.2:3.48,1.55,shirt).rotation.z=s*.29
let px=s*4.85,py=cy+.12
for(let [r,z,c] of [[2.33,13.55,0x46190f],[1.98,13.76,0xa34518],[1.43,13.95,0x1b0d0b]])ball(px,py,z,r,r,.31,mat(c))
ball(px-.54,py+.64,14.32,.39,.39,.2,shirt)
let b=box(s*7.3,rage?51.4:49.8,12,17.8,4.9,5.4,2.42,red);b.rotation.z=s*(rage?.49:.30)
}
let h=rage?11.8:3.75,top=rage?40.5:39,base=top-h
function lip(t){return top-1.65*t*t}
function bottom(t){return base+(rage?.28:-.98)*t*t}
let xs=Array.from({length:41},(_,i)=>i/20-1),w=rage?10.5:11.3
shape([...xs.map(t=>[t*w,lip(t)]),...xs.slice().reverse().map(t=>[t*w*(rage?1.03:1.05),bottom(t)])],11.74,.48,mat(0x350e18),.39)
for(let j=-2;j<=2;j++){let t=j*.35;box(t*w,lip(t)-1.21,12.49,w*.348,rage?2.35:2.05,.83,.38,shirt).rotation.z=-.27*t
box(t*w,bottom(t)+.8,12.46,w*.348,1.59,.79,.33,shirt).rotation.z=rage?0:-.12*t}
if(rage){
ball(0,base+2.65,12.47,5.2,1.48,.5,mat(0xe56a73))
let lamp=new T.PointLight(0xff841b,.42,.43);lamp.position.set(0,58,12);g.add(lamp);g.lamp=lamp

let fire=texture((c,n)=>{
let seed=78,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),a=Float32Array.from({length:65536},r)
let smooth=x=>x*x*(3-2*x),mix=(x,y,f)=>x+(y-x)*f
function noise(x,y){x+=100;y+=100;let i=(x|0)+256*(y|0),u=smooth(x%1),v=smooth(y%1);return mix(mix(a[i],a[i+1],u),mix(a[i+256],a[i+257],u),v)}
let im=c.createImageData(n,n)
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
let u=x/n,h=1-y/n,k=4*(y*n+x),f=u+.14*(noise(u*4,h*5)-.5)+.059*(noise(u*10,h*10)-.5)+.013*Math.sin(h*34+u*19)
let v=.58+.23*Math.sin(f*34)+.17*Math.sin(f*58+1)+.1*(noise(f*25,7*h)-.5)+.11*(noise(u*56,h*35)-.5)-.29*Math.pow(Math.abs(2*u-1),3)-h
v=Math.min(v,5*(.37-Math.abs(f-.5))-.28*h)
let alpha=Math.min(1,Math.max(0,(v+.15)*5))*Math.min(1,x/35,(511-x)/35,y/24)
im.data.set([255,Math.max(25,Math.min(255,110+530*v)),Math.max(0,Math.min(245,690*(v-.17))),Math.round(255*alpha)],k)}
c.putImageData(im,0,0)
})
let glow=texture(c=>{let q=c.createRadialGradient(256,256,0,256,256,255);q.addColorStop(0,'#ffb530d0');q.addColorStop(.5,'#ff6a0044');q.addColorStop(1,'#ff390000');c.fillStyle=q;c.fillRect(0,0,512,512)})
let halo=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false}));halo.scale.set(78,68,1);halo.position.set(0,69,0);g.add(halo)
for(let j=0;j<4;j++){
let flame=mesh(new T.PlaneGeometry(j?35:44,j?33:42),new T.MeshBasicMaterial({map:fire,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:j?.64:1}),0,j?70:75,0)
g.flames.push(flame);flame.rotation.y=j*Math.PI/4}
for(let j=0;j<12;j++){let spark=ball(Math.sin(j*16)*20,59+((j*13.36)%36),1,.07+j%4*.029,.18+j%5*.06,.09,new T.MeshBasicMaterial({color:j%2?0xffb32b:0xffdf81}));g.sparks.push(spark);spark.rotation.z=Math.sin(j)*.58}

}
}

function coat(g,arm=false){
g.updateMatrixWorld(true)
let inv=g.matrixWorld.clone().invert(),v=[],colors=[],seed=34,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let col=new T.Color(0xe32022)
g.traverse(o=>{
if(o.parent!==g||o.material!==red)return
let a=o.geometry.attributes,p=a.position,n=a.normal,idx=o.geometry.index,m=inv.clone().multiply(o.matrixWorld)
let face=o.parent===g&&o.position.y===41
let vec=(attr,i)=>new T.Vector3().fromBufferAttribute(attr,idx?idx.getX(i):i)
for(let i=0;i<(idx?idx.count:p.count);i+=3){
let A=vec(p,i).applyMatrix4(m),B=vec(p,i+1).applyMatrix4(m).sub(A),C=vec(p,i+2).applyMatrix4(m).sub(A)
let na=vec(n,i).transformDirection(m),nb=vec(n,i+1).transformDirection(m),nc=vec(n,i+2).transformDirection(m)
let count=Math.floor(B.clone().cross(C).length()*4.2+r())
for(let k=0;k<count;k++){
let u=r(),w=r();if(u+w>1){u=1-u;w=1-w}
let P=A.clone().addScaledVector(B,u).addScaledVector(C,w),N=na.clone().multiplyScalar(1-u-w).addScaledVector(nb,u).addScaledVector(nc,w).normalize()
if(arm&&o.position.y===-7&&P.clone().applyMatrix4(m.clone().invert()).y>.2)continue;let brow=!arm&&!face;let front=brow||face&&P.z>10&&Math.abs(P.x)<14.5&&P.y<52, len=(brow?.22:front?.33:.91)*(.38+r()*.83)
let tip=P.clone().addScaledVector(N,len).add(new T.Vector3((r()-.5)*.75+.24*Math.sin(P.y*1.2+P.z),-.64+r()*.7,(r()-.5)*.75).multiplyScalar(brow?.2:front?.44:1))
let lum=(.65+.32*N.y-.18*N.x+.18*N.z)*(.6+r()*.83)
let rim=Math.max(0,N.y*.65+N.x*.45-N.z*.5)
let c=col.clone().multiplyScalar(lum)
v.push(P.x,P.y,P.z,tip.x,tip.y,tip.z)
let light=r()**6*.064+rim*.06
colors.push(c.r*.74,c.g*.7,c.b*.7,c.r*1.38+.14,c.g+light,c.b+light*.79)
}}})
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
g.fur=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.78,depthWrite:false}));g.add(g.fur)
}

for(const model of models){
  coat(model);
  for(const arm of model.arms) coat(arm,true);
}
let time=0,phase=0,angle=-Math.PI/2;
function pose(c,dt,distance){
  root.position.set(c.x,c.y+.009,c.z);
  root.visible=distance<11;
  if(!root.visible)return;
  time+=dt;
  const hot=c.mode==='chase',g=models[+hot];
  models[0].visible=!hot;models[1].visible=hot;
  angle+=Math.atan2(Math.sin(c.yaw-angle),Math.cos(c.yaw-angle))*Math.min(1,dt*12);
  root.rotation.y=angle;
  if(c.moving)phase+=dt*(hot?21:10);
  let stride=c.stomp>0?Math.sin((.54-c.stomp)*Math.PI*2/.54):c.moving?Math.sin(phase):0;
  g.fur.visible=distance<3.8;
  g.position.y=c.moving?Math.abs(stride)*.72:Math.sin(time*4)*.18;
  g.rotation.z=stride*.036;
  g.rotation.x=hot?(c.noticeT>0?-.05:.105):.01;
  for(let i=0;i<2;i++){
    const side=i?1:-1,arm=g.arms[i],foot=g.feet[i],s=side*stride;
    arm.fur.visible=g.fur.visible;
    arm.rotation.x=(hot?-.36:-.24)+s*.52;
    arm.rotation.z=side*(hot?2.18+.1*Math.sin(time*17):.48+.04*Math.sin(time*4));
    foot.position.z=c.stomp>0?2:2+s*(hot?6:3);
    foot.position.y=2.7+Math.max(0,s)*(c.stomp>0?5:hot?3.8:2);
    foot.rotation.x=-s*.22;
  }
  if(hot){
    g.lamp.intensity=.42+.08*Math.sin(time*24);
    g.flames.forEach((f,i)=>{
      f.scale.y=.97+.06*Math.sin(time*14+i*2);
      f.position.y=54+(i?16:21)*f.scale.y;
      f.rotation.z=.055*Math.sin(time*8+i);
      f.scale.x=1+.07*Math.cos(time*16+i);
    });
    g.sparks.forEach((s,i)=>s.position.y=58+(time*26+i*13.36)%37);
  }
}
return {root,pose};
}
