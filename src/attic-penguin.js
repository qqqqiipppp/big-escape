import * as T from 'three';
const {sin,cos,PI,abs}=Math;
function group(p,x=0,y=0,z=0){let g=new T.Group();p?.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);return o}
function mat(color,props={}){return new T.MeshStandardMaterial({color,roughness:.71,...props})}
function box(p,m,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function canvas(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
let seed=233;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function clayBird(){
 const root=group(),torso=group(root,0,.088),head=group(torso,0,.465,.013),wings=[],feet=[];
 const black=mat(0x202127,{roughness:.61}),white=mat(0xfff4d9),lip=mat(0xd81729,{roughness:.44}),orange=mat(0xff8717),ink=mat(0x090912),yellow=mat(0xf8cc2c);
 let bumps=canvas(256,256,(c)=>{for(let i=0;i<256;i++)for(let j=0;j<256;j++){let k=118+rand()*23+8*sin(.88*Math.hypot(i-51,(j-50)*1.26)+sin(j/24));c.fillStyle='rgb('+k+','+k+','+k+')';c.fillRect(i,j,1,1)}});bumps.colorSpace=T.NoColorSpace;
 for(let a of [black,white,lip,orange,yellow]){a.bumpMap=bumps;a.bumpScale=.0026}
 function oval(p,m,x,y,z,a,b,d,fn){
 let g=new T.SphereGeometry(1,a<.03?16:36,a<.03?12:26),v=g.attributes.position;
 for(let i=0;i<v.count;i++){let X=v.getX(i),Y=v.getY(i),Z=v.getZ(i),k=1+.004*sin(X*12+Y*6)*cos(Z*11)+.003*sin(17*Y+Z*3);let [u,f,l]=fn?fn(X,Y,Z):[X,Y,Z];v.setXYZ(i,u*a*k,f*b*k,l*d*k)}
 g.computeVertexNormals();return mesh(p,g,m,x,y,z)}
 oval(torso,black,0,.198,0,.164,.224,.143,(x,y,z)=>[x*(1-.21*y),y,z*(1-.19*y)]);
 function patch(m,width,height,z){let geo=new T.BufferGeometry(),pv=[],uv=[],idx=[];for(let i=0;i<=36;i++)for(let j=0;j<=48;j++){let t=i/36,a=2*PI*j/48,y=-.028+height*t*sin(a),x=width*t*cos(a)*(1-.18*y),r=Math.sqrt(Math.max(.001,1-y*y-(x/(1-.21*y))**2));pv.push(.164*x,.198+.224*y,.143*r*(1-.19*y)+z);uv.push(j/48,t);let k=i*49+j;if(i*j)idx.push(k-50,k-1,k,k-50,k,k-49)}
 geo.setAttribute('position',new T.Float32BufferAttribute(pv,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(torso,geo,m)}
 patch(yellow,.861,.913,.0035);patch(white,.827,.887,.0055);
 oval(head,black,0,0,0,.116,.096,.101,(x,y,z)=>[x*(1-.055*y),y,z]);
 for(let s of [-1,1]){let eye=group(head,s*.051,.009,.091);eye.rotation.y=s*.4;oval(eye,white,0,0,0,.0184,.020,.005);oval(eye,ink,-s*.001,0,.004,.0116,.0136,.004);
 let arm=group(torso,s*.117,.316,-.002);wings.push(arm);
 oval(arm,black,s*.048,-.126,0,.04,.155,.048,(x,y,z)=>[x*(.8+.25*y)-s*(1.3*y+.28*(1-y*y)),y,z*(.89+.12*y)+.38*y*y]);
 let foot=group(root,s*.077,.025,0);feet.push(foot);
 oval(foot,orange,0,0,.039,.061,.025,.112,(x,y,z)=>[x*(1+.2*z),y+.27*z*z,z]);oval(foot,orange,0,.041,0,.017,.047,.018)}
 oval(head,lip,0,-.024,.103,.050,.029,.041,(x,y,z)=>[x*(1-.09*y),y,z]);
 function pose(frame){let ph=frame*PI/6,a=sin(ph),b=cos(ph);torso.position.x=-.034*a;torso.position.y=.088+.012*a*a;torso.rotation.z=.132*a;torso.scale.y=1-.028*b*b;head.rotation.y=.14*b;head.rotation.z=-.075*a;
 for(let i=0;i<2;i++){let s=i?1:-1,h=Math.max(0,s*a),f=feet[i];f.position.z=-s*.076*b;f.position.y=.025+h*.057;f.rotation.x=-.53*h;f.rotation.y=s*.13;wings[i].rotation.x=s*.49*b;wings[i].rotation.z=s*(.19+.16*h)}}
 pose(4);return {root,pose,head}
}

import { createStroll, stepStroll, corridorSight } from './corridor-stroll.js';
import { doorOutside, flowField } from './monster.js';
import { makeRng } from './maze.js';

export function makePenguin(lv, ok, levelSeed, occupied, playStep) {
  const entrance = doorOutside(lv.rooms[0]);
  const dist = flowField(lv,ok,entrance.x,entrance.y);
  const cells = Array.from(dist.keys()).filter(i=>Number.isFinite(dist[i]) && !occupied.includes(i));
  const nearby = cells.filter(i=>dist[i]>=3 && dist[i]<=6);
  const pool = nearby.length ? nearby : cells;
  const rnd = makeRng(levelSeed ^ 0x743ac);
  const cell = pool[Math.floor(rnd()*pool.length)] ?? occupied[0];
  const path = createStroll(cell,levelSeed ^ 0x713b);
  const {root,pose,head} = clayBird();
  root.name='attic-penguin';
  stepStroll(path,lv,ok,0);
  root.position.set(path.x,0,path.z);
  root.rotation.y=path.yaw;
  let elapsed=0, frame=0, pause=0, steps=10+Math.floor(rnd()*9);
  pose(0);
  function update(dt,camera){
    elapsed+=Math.min(dt,.25);
    while(elapsed>=1/12){
      elapsed-=1/12;
      if(pause){
        const nod=sin(PI*pause/15);
        head.rotation.z=.23*nod;
        head.rotation.y=.14-.55*nod;
        pause--;
        continue;
      }
      const before=path.travelled;
      stepStroll(path,lv,ok,1/12,.30);
      const turn=path.yaw-root.rotation.y;
      root.rotation.y+=T.MathUtils.clamp(Math.atan2(sin(turn),cos(turn)),-.55,.55);
      root.position.set(path.x,0,path.z);
      if(before===path.travelled) continue;
      frame=(frame+1)%12;
      pose(frame);
      if(frame%6===0){
        const {x,z}=camera.position;
        const d=Math.hypot(path.x-x,path.z-z);
        if(d<4 && corridorSight(ok,lv.size,path.x,path.z,x,z)) playStep(d);
        if(--steps===0){pause=15;steps=10+Math.floor(rnd()*9)}
      }
    }
  }
  return {group:root,cell,update};
}
