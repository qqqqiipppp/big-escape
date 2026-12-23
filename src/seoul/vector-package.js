import * as T from 'three';
const {sin,cos,PI,abs}=Math;
function group(p,x=0,y=0,z=0){let g=new T.Group();p?.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);return o}
function mat(color,props={}){return new T.MeshStandardMaterial({color,roughness:.71,...props})}
function box(p,m,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function canvas(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
let seed=233;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function print(ctx,str,x,y,size,col,outline='#080f3c',stroke=6,max=830){
 ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.13,1,0,0);ctx.textAlign='center';ctx.lineJoin='round';ctx.font='1000 '+size+'px "HY헤드라인M","Malgun Gothic",sans-serif';ctx.lineWidth=stroke;ctx.strokeStyle=outline;ctx.strokeText(str,0,0,max);ctx.fillStyle=col;ctx.fillText(str,0,0,max);ctx.restore()
}
function artwork(ctx,w,h){
 let g=ctx.createLinearGradient(0,0,w*.33,h);['#101943','#215299','#081e65','#003c98','#090f34'].forEach((c,i)=>g.addColorStop(i/4,c));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(let i=0;i<1900;i++){let a=rand()*w,b=rand()*h,r=rand()**5*3+.4;ctx.fillStyle='rgba(244,245,255,'+(.3+rand()*.7)+')';ctx.fillRect(a,b,r,r);if(r>3){ctx.fillRect(a-7,b,16,1);ctx.fillRect(a,b-7,1,16)}}
 for(let side of [0,1]){ctx.save();if(side){ctx.translate(w,0);ctx.scale(-1,1)}ctx.shadowBlur=12;ctx.shadowColor='#95efff';ctx.strokeStyle='#d3ebff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(20,34);for(let j=1;j<38;j++)ctx.lineTo(4+rand()*69,30+28*j);ctx.stroke();ctx.restore()}
 ctx.strokeStyle='#f4bf58';ctx.lineWidth=5;ctx.strokeRect(67,126,766,854);ctx.strokeStyle='#93cefa';ctx.lineWidth=3;ctx.strokeRect(57,116,786,874);
 print(ctx,'지구의 평화는 우리가 지킨다!',447,77,44,'#ffdb65','#080e39',8,564);
 ctx.save();ctx.translate(88,88);ctx.rotate(-.18);ctx.fillStyle='#ffdf31';ctx.beginPath();for(let j=0;j<36;j++){let a=j*PI/18,r=j%2?57:77;ctx.lineTo(r*cos(a),r*sin(a))}ctx.closePath();ctx.fill();print(ctx,'특별판',0,11,30,'#be1c24','#fff2b8',3);ctx.restore();
 print(ctx,'2종 세트',805,76,31,'#fff5c1','#9b101e',9);
 for(let i=0;i<3;i++){ctx.fillStyle=['#eb3621','#f7ce38','#92d8ff'][i];ctx.fillRect(0,1030+i*10,w,6)}
 ctx.save();ctx.translate(450,1025);for(let s of [-1,1]){ctx.save();ctx.scale(s,1);for(let j=0;j<4;j++){ctx.fillStyle=['#28b789','#1ca669','#108862','#08604f'][j];ctx.beginPath();ctx.moveTo(0,15);ctx.lineTo(160-j*19,-80+j*21);ctx.lineTo(138-j*19,-45+j*21);ctx.lineTo(0,44);ctx.fill()}ctx.restore()}
 ctx.rotate(PI/4);for(let [r,c] of [[54,'#ffd15f'],[49,'#c72b20'],[34,'#fff2db'],[26,'#1e377e']]){ctx.fillStyle=c;ctx.fillRect(-r,-r,2*r,2*r)}ctx.restore();print(ctx,'V',450,1044,53,'white');
 let gold=ctx.createLinearGradient(0,-115,0,5);['#fff9b3','#ffeb77','#ee8b19','#ffdc55'].forEach((c,i)=>gold.addColorStop(i/3,c));
 print(ctx,'지구용사 벡터맨',447,1171,121,'#a92f18','#07132b',26,801);print(ctx,'지구용사 벡터맨',447,1159,121,gold,'#611e14',7,801);
 for(let i=0;i<33000;i++){ctx.fillStyle=rand()<.55?'#ffe5af27':'#1e162134';ctx.fillRect(rand()*w,rand()*h,rand()*2,rand()*3)}
 for(let i=0;i<1200;i++){ctx.fillStyle='#f6dba199';ctx.fillRect(rand()<.5?rand()*5:w-rand()*6,rand()*h,rand()*4,rand()*6)}
 ctx.clearRect(72,131,756,844)
}
export function packageSet(hero,pow){
 seed=233;
 const p=group(),navy=mat(0x112964),ivory=mat(0xf2ecdc),edge=mat(0xe7d9ba);
 box(p,navy,0,.15,-.053,.225,.3,.006);
 let back=canvas(900,1200,(ctx,w,h)=>{artwork(ctx,w,h);ctx.fillStyle='#192d60';ctx.fillRect(70,130,760,845);for(let i=0;i<400;i++){ctx.fillStyle='#9cbeeb';ctx.fillRect(74+rand()*750,134+rand()*820,3,3)}print(ctx,'타이거 & 포우',450,298,81,'#ffcc56');ctx.fillStyle='#efead6';ctx.fillRect(119,400,662,473);print(ctx,'놀이 방법',450,494,52,'#192d60','#efead6',1);['교과 퀴즈 두 문제를 맞혀요.','타이거와 포우를 소환해요.','10초 뒤 상자를 다시 주워요.'].forEach((s,i)=>print(ctx,s,450,590+i*87,38,'#222','#efead6',1))});
 mesh(p,new T.PlaneGeometry(.225,.30),mat(0xffffff,{map:back}),0,.15,-.0563).rotation.y=PI;
 for(let s of [-1,1]){box(p,navy,s*.111,.15,0,.003,.30,.11);box(p,navy,0,.15+s*.148,0,.223,.004,.11)}
 let front=mesh(p,new T.PlaneGeometry(.225,.30),mat(0xffffff,{map:canvas(900,1200,artwork),alphaTest:.45}),0,.15,.056);front.castShadow=false;
 let side=canvas(1200,440,(ctx,w,h)=>{ctx.fillStyle='#102c70';ctx.fillRect(0,0,w,h);for(let i=0;i<800;i++){ctx.fillStyle='#c9e5ff';ctx.fillRect(rand()*w,rand()*h,2,2)}for(let y of [30,390]){ctx.fillStyle='#ee2f20';ctx.fillRect(0,y,w,15);ctx.fillStyle='#ffcb43';ctx.fillRect(0,y+16,w,5)}print(ctx,'지구용사 벡터맨',600,257,148,'#ffd455','#a62b1f',15,1080);print(ctx,'타이거  +  포우',600,346,58,'#fff')});
 for(let s of [-1,1]){let a=mesh(p,new T.PlaneGeometry(.30,.11),mat(0xffffff,{map:side}),s*.1127,.15,0);a.rotation.order='YXZ';a.rotation.y=s*PI/2;a.rotation.z=-PI/2}
 box(p,ivory,0,.15,-.045,.217,.286,.006);
 let tray=canvas(900,1200,(c,w,h)=>{c.fillStyle='#ece9dd';c.fillRect(0,0,w,h);for(let i=0;i<900;i+=10)for(let j=0;j<1200;j+=10){c.fillStyle='#bab8ae';c.fillRect(i,j,2,2)}
 for(let [x,y,rx,ry] of [[333,563,235,405],[650,752,159,149]]){c.save();c.translate(x,y);c.scale(rx,ry);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#908d85');g.addColorStop(.78,'#c3c1b7');g.addColorStop(.92,'#d4d2c9');g.addColorStop(.97,'#fffef8');g.addColorStop(1,'#ece9dd00');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,2*PI);c.fill();c.restore()}
 c.save();c.translate(627,377);c.scale(.82,.82);c.rotate(-.13);c.fillStyle='#b21927';c.beginPath();c.arc(0,0,112,0,PI*2);c.fill();c.strokeStyle='#ffcc56';c.lineWidth=6;c.stroke();print(c,'타이거',0,-6,47,'#fff7d0','#441313',4);print(c,'+ 포우',0,52,44,'#ffdf52','#441313',4);c.restore()});
 mesh(p,new T.PlaneGeometry(.22,.293),mat(0xffffff,{map:tray}),0,.15,-.041);
 for(let s of [-1,1]){box(p,ivory,s*.098,.15,0,.009,.28,.087);box(p,edge,0,.156+s*.108,0,.198,.006,.09)}
 let inside=group(p);inside.name='vector-pack-contents';let t=hero.clone(true);t.scale.setScalar(.107);t.position.set(-.035,.060,-.007);inside.add(t);let m=pow.clone(true);m.scale.setScalar(.126);m.position.set(.046,.111,.014);inside.add(m);
 let labels=canvas(900,90,(c)=>{for(let [x,n] of [[300,'타이거'],[666,'포우']]){c.fillStyle='#174786';c.beginPath();c.ellipse(x,44,112,40,0,0,2*PI);c.fill();print(c,n,x,61,45,'white','#0b2455',2)}});
 let label=mesh(p,new T.PlaneGeometry(.185,.0185),new T.MeshBasicMaterial({map:labels,transparent:true}),0,.061,.053);label.castShadow=false;
 let film=canvas(768,960,(c,w,h)=>{let g=c.createLinearGradient(0,0,w,h*.44);for(let [i,v] of [[0,.15],[.12,.02],[.24,.04],[.242,.17],[.30,.05],[.31,.12],[.315,.02],[.64,.01],[.8,.08],[.82,.22],[.83,.04],[1,.08]])g.addColorStop(i,'rgba(215,235,255,'+v+')');c.fillStyle=g;c.fillRect(0,0,w,h)});
 let glass=mesh(p,new T.PlaneGeometry(.19,.213),new T.MeshBasicMaterial({map:film,transparent:true,depthWrite:false}),0,.1617,.055);glass.castShadow=false;glass.renderOrder=5;return p
}
