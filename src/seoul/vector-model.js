import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A very small, local reflection environment. Only the Tiger uses it, so the rest
// of the street/interior retains the existing lighting and the cost is paid once.
function tigerReflection(renderer) {
  const w=128,h=64, pixels=new Uint8Array(w*h*4);
  const a=new T.Vector3(-.5,.7,.65).normalize(), b=new T.Vector3(.8,.35,-.4).normalize();
  const d=new T.Vector3();
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const theta=Math.PI*(y+.5)/h, phi=2*Math.PI*(x+.5)/w;
    d.set(Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi));
    const ambient=.19+.24*Math.max(0,d.y);
    const key=.67*Math.pow(Math.max(0,d.dot(a)),11),fill=.47*Math.pow(Math.max(0,d.dot(b)),9);
    const light=ambient+key+fill, i=(y*w+x)*4;
    pixels[i]=Math.round(255*Math.min(1,light+.025*key));
    pixels[i+1]=Math.round(255*Math.min(1,light));
    pixels[i+2]=Math.round(255*Math.min(1,light+.025*fill));
    pixels[i+3]=255;
  }
  const sky=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.UnsignedByteType);
  sky.mapping=T.EquirectangularReflectionMapping; sky.colorSpace=T.LinearSRGBColorSpace;
  sky.minFilter=sky.magFilter=T.LinearFilter; sky.needsUpdate=true;
  const pmrem=new T.PMREMGenerator(renderer);
  try { return pmrem.fromEquirectangular(sky).texture; }
  finally { sky.dispose(); pmrem.dispose(); }
}
function sculptedTiger(scene,reflection){
  const root=new T.Group(), model=scene.clone(true), mats=new Map();
  const bounds=new T.Box3().setFromObject(model), height=bounds.max.y-bounds.min.y;
  if(!Number.isFinite(height)||height<=0) throw new Error('Invalid Tiger model bounds');
  const k=1.82/height;
  model.scale.multiplyScalar(k); model.position.y-=bounds.min.y*k;
  model.traverse(o=>{
    if(!o.isMesh) return;
    const adjust=m=>{
      if(!mats.has(m)){
        const next=m.clone();
        if(next.isMeshStandardMaterial || next.isMeshPhysicalMaterial){
          if(reflection){next.envMap=reflection;next.envMapIntensity=1.2;}
          // Some older GPUs cannot create the reflection target. Keep it legible.
          else next.metalness=Math.min(next.metalness,.48);
          next.needsUpdate=true;
        }
        mats.set(m,next);
      }
      return mats.get(m);
    };
    o.material=Array.isArray(o.material)?o.material.map(adjust):adjust(o.material);
  });
  root.name='tiger-sculpted'; root.add(model); return root;
}
export async function loadVectorModels(renderer,loadModel){
  // Load lazily when entering the stationery shop, retain the old lightweight
  // shapes only if the network/model decoder fails; quiz/recovery still work.
  let scene=null,reflection=null;
  try { scene=(await loadModel('seoul/tiger-suit-v3')).scene; }
  catch(e){ console.warn('Tiger GLB unavailable; using fallback model',e); }
  if(scene) try { reflection=tigerReflection(renderer); }
  catch(e){ console.warn('Tiger reflection unavailable',e); }
  try { return vectorModels(scene,reflection); }
  catch(e){ if(!scene) throw e; console.warn('Tiger GLB invalid; using fallback model',e); return vectorModels(); }
}
// Bake the rigid parts by material. Only the little robot floats independently.
export function vectorModels(sculpt=null,reflection=null){
  const mat=(color,metalness=.12,roughness=.36)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
  const red=mat(0xc71e21,.28,.25), silk=mat(0xa81019,0,.68), steel=mat(0xdce2eb,.54,.29),
    dark=mat(0x191a24,.3), glass=mat(0x080b14,.43,.12), fur=mat(0xfff6de,0,.88),
    gold=mat(0xffaf05,.22), blue=mat(0x17339d,.4,.15), navy=mat(0x123675), white=mat(0xf9f6e8);
  let group;
  function mesh(g,m,x=0,y=0,z=0){
    const o=new T.Mesh(g,m); o.position.set(x,y,z); group.add(o); return o;
  }
  function ball(m,x,y,z,a,b=a,c=a){
    const o=mesh(new T.SphereGeometry(1,16,12),m,x,y,z);
    o.scale.set(a,b,c);return o;
  }
  function block(m,x,y,z,w,h,d){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
  const vec=a=>new T.Vector3(...a);
  function rod(m,a,b,r,s=r){
    const v=vec(b).sub(vec(a)),p=vec(a).addScaledVector(v,.5);
    const o=mesh(new T.CylinderGeometry(s,r,v.length(),12),m,...p.toArray());
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
  }
  function plate(m,points,z,d=.008){
    const path=new T.Shape(points.map(p=>new T.Vector2(...p)));
    return mesh(new T.ExtrudeGeometry(path,{depth:d,bevelThickness:.002,bevelSize:.002,bevelSegments:1}),m,0,0,z);
  }
  function bake(){
    const parts=new Map(),out=new T.Group();
    for(const o of group.children){
      o.updateMatrix();
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
      g.applyMatrix4(o.matrix);g.deleteAttribute('uv');
      if(!parts.has(o.material)) parts.set(o.material,[]);
      parts.get(o.material).push(g);
    }
    for(const [m,gs] of parts)out.add(new T.Mesh(mergeGeometries(gs),m));
    return out;
  }
  function tiger(toy){
    group=new T.Group();
    const cloth=toy?red:silk;
    ball(cloth,0,1.155,0,.222,.378,.15);
    ball(steel,0,.937,0,.215,.148,.165);
    block(steel,0,.987,.139,.224,.082,.048);
    ball(red,0,.986,.172,.026);
    for(let j=0;j<4;j++)ball(dark,0,1.057+j*.061,.119,.104,.044,.057);
    rod(dark,[0,1.46,0],[0,1.61,0],.103);
    for(const s of [-1,1]){
      const mirror=p=>p.map(([x,y])=>[s*x,y]);
      ball(steel,s*.114,1.397,.05,.167,.169,.148);
      plate(steel,mirror([[.004,1.501],[.246,1.46],[.213,1.241],[.108,1.26],[.004,1.326]]),.126,.065);
      for(let j=0;j<3;j++)block(dark,s*.153,1.3+.031*j,.198,.104,.014,.008).rotation.z=-s*.32;
      rod(steel,[0,1.402,.2],[s*.215,1.447,.2],.006);
      const hip=[s*.112,.91,0],knee=[s*(toy?.128:.313),.506,toy?0:s*.136],ankle=[s*(toy?.132:.432),.104,toy?0:s*.073];
      rod(cloth,hip,knee,.114,.082);rod(cloth,knee,ankle,.086,.056);
      const mix=(a,b,t)=>vec(a).lerp(vec(b),t).toArray();
      rod(steel,mix(hip,knee,.14),mix(hip,knee,.83),.117,.098);
      ball(red,...knee,.096);ball(steel,knee[0],knee[1],knee[2]+.054,.088,.091,.061);
      rod(steel,mix(knee,ankle,.17),ankle,.098,.065);
      for(const f of [.35,.68])rod(red,mix(knee,ankle,f),mix(knee,ankle,f+.102),.102-.032*f,.099-.032*f);
      ball(steel,ankle[0]+s*.02,.077,ankle[2]+.055,.095,.077,.164).rotation.y=s*.32;
      ball(dark,ankle[0]+s*.02,.023,ankle[2]+.055,.096,.023,.166).rotation.y=s*.32;
      const shoulder=[s*.271,1.442,0],elbow=toy?[s*.316,1.141,0]:s<0?[-.475,1.35,.216]:[.53,1.48,-.041],
        hand=toy?[s*.339,.874,.06]:s<0?[-.384,1.45,.51]:[.485,1.697,.054];
      rod(cloth,shoulder,elbow,.09,.064);rod(steel,mix(shoulder,elbow,.24),mix(shoulder,elbow,.81),.092,.078);
      ball(steel,...elbow,.077);rod(steel,elbow,hand,.083,.052);
      rod(red,mix(elbow,hand,.61),mix(elbow,hand,.8),.068,.063);
      ball(steel,...shoulder,.117);
      for(let j=0;j<2;j++){
        ball(steel,s*(.273+j*.027),1.484-j*.047,0,.089,.136,.159).rotation.z=s*.42;
        ball(toy?steel:dark,s*(.269+j*.027),1.489-j*.047,0,.096,.139,.167).rotation.z=s*.42;
      }
      const [x,y,z]=hand;
      ball(dark,x,y,z,.062,.067,.046);
      if(!toy){
        for(let i=-2;i<=2;i++){
          const a=[x+i*.021,y+.018,z+.016],b=[x+i*.039,y+.105-.014*i*i,z+.045];
          rod(dark,a,b,.015,.013);rod(dark,b,[b[0],b[1]-.012,b[2]+.039],.013,.009);
        }
      }
    }
    if(!toy){
      ball(silk,0,1.522,0,.168,.062,.16);
      ball(red,0,1.497,.114,.155,.045,.096).rotation.z=.16;
      plate(silk,[[.09,1.55],[.32,1.47],[.488,1.24],[.643,1.18],[.504,1.148],[.37,1.22],[.18,1.4]],-.151);
    }
    ball(red,0,1.703,0,.145,.157,.146);
    for(const s of [-1,1]){
      const mirror=p=>p.map(([x,y])=>[s*x,y]);
      rod(steel,[s*.116,1.755,0],[s*.133,1.842,-.048],.035,.002);
      for(let j=0;j<2;j++){
        const line=[];
        for(let i=0;i<=10;i++){
          const t=i/10,a=.17+t*1.16,u=s*(.09+t*(.38+j*.82));
          line.push(new T.Vector3(.145*Math.sin(u)*Math.cos(a),1.703+.157*Math.sin(a),.146*Math.cos(u)*Math.cos(a)));
        }
        mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line),12,.012,7,false),glass);
      }
      plate(steel,mirror([[0,1.702],[.132,1.764],[.113,1.675],[0,1.628]]),.081,.065);
      plate(glass,mirror([[.009,1.694],[.122,1.748],[.105,1.685],[.009,1.643]]),.147,.004);
      if(!toy) for(let i=0;i<12;i++){
        const x=.023+i*.007,y=1.587+.031*i/12;
        rod(fur,[s*x,y,.115],[s*(x+.008),y-.064-.014*Math.sin(i*2),.167],.011,.0003);
      }
    }
    ball(steel,0,1.707,.15,.014,.021,.014);
    ball(steel,0,1.607,.099,.096,.038,.041);
    ball(glass,0,1.61,.11,.087,.03,.036);
    for(let i=-2;i<=2;i++)rod(steel,[i*.028,1.632,.147],[i*.026,1.6,.146],.005,.002);
    return bake();
  }
  group=new T.Group();
  ball(gold,0,0,0,.146);
  for(const s of [-1,1]){
    ball(white,s*.065,.006,.064,.085,.103,.071);
    ball(steel,s*.058,.018,.123,.05,.052,.024);
    ball(blue,s*.058,.018,.135,.042,.044,.027);
    ball(white,s*.049,.034,.16,.006);
    rod(steel,[s*.05,-.11,0],[s*.05,-.159,0],.018);
    ball(gold,s*.05,-.16,.016,.043,.014,.05);
    for(let i=0;i<9;i++){
      const t=i/8;
      ball(steel,s*(.14+.099*Math.sin(t*1.56)),.008+.113*t*t,0,.021);
    }
    mesh(new T.TorusGeometry(.035,.013,8,18,4.85),gold,s*.234,.147,0).rotation.z=.72;
  }
  for(let i=0;i<3;i++)block(dark,0,.014-i*.008,.146,.022,.004,.003);
  mesh(new T.OctahedronGeometry(.037),red,0,-.052,.141).scale.set(.72,.99,.62);
  ball(steel,0,.128,.067,.028,.018,.023);
  const robot=bake(), hero=sculpt?sculptedTiger(sculpt,reflection):tiger(false);
  robot.name='vector-pow';
  // Same sculpt inside the packaging and after recall; no new animation or state.
  const toy=sculpt?new T.Group():tiger(true);
  if(sculpt) toy.add(hero.clone(true));
  toy.scale.setScalar(sculpt ? .115 : .12);
  const mini=robot.clone();mini.scale.setScalar(1.23);mini.position.set(.743,.32,.006);toy.add(mini);
  const pack=new T.Group();group=pack;
  block(navy,0,.15,-.049,.217,.3,.018);
  for(const s of [-1,1]){
    block(red,s*.104,.15,0,.01,.3,.098);
    block(navy,0,.15+s*.135,0,.215,.03,.098);
    block(red,0,.15+s*.117,.048,.215,.006,.005);
  }
  const windowMat=mat(0xd3faff);windowMat.transparent=true;windowMat.opacity=.09;windowMat.depthWrite=false;
  block(windowMat,0,.15,.05,.202,.23,.002);
  const inside=toy.clone();inside.name='vector-pack-contents';
  // The forward-reaching pose stays inside the transparent display window.
  inside.position.set(-.036,.032,sculpt?-.005:0);pack.add(inside);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=72;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#ffdb64';ctx.font='900 56px sans-serif';ctx.textAlign='center';ctx.fillText('벡터맨 타이거',256,56);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  mesh(new T.PlaneGeometry(.204,.029),new T.MeshBasicMaterial({map,transparent:true}),0,.285,.05);
  const live=new T.Group();live.name='vector-live';live.add(hero,robot);robot.position.set(.935,1.39,.12);
  return {live,robot,pack,toy};
}
