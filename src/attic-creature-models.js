import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const rng=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
function mat(color,roughness=.8){return new T.MeshStandardMaterial({color,roughness});}
function ell(parent,p,scale,material,n=16){const m=new T.Mesh(new T.SphereGeometry(1,n,Math.max(5,Math.min(16,Math.round(n*.6)))),material);m.position.set(...p);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function tube(parent,pts,r1,r2,material,segments=20,rings=9){
  const curve=new T.CatmullRomCurve3(pts.map(p=>Array.isArray(p)?V(...p):p));
  const g=new T.TubeGeometry(curve,segments,1,rings,false), a=g.attributes.position;
  for(let i=0;i<=segments;i++){const t=i/segments,c=curve.getPointAt(t);const radius=r1+(r2-r1)*t;for(let j=0;j<=rings;j++){const k=i*(rings+1)+j;a.setXYZ(k,c.x+(a.getX(k)-c.x)*radius,c.y+(a.getY(k)-c.y)*radius,c.z+(a.getZ(k)-c.z)*radius);}}
  g.computeVertexNormals();const m=new T.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function lineSegments(parent,positions,colors,opacity){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));const obj=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity,depthWrite:false}));parent.add(obj);return obj;}

// A single continuous body: compact rump, pronounced shoulders, tapered muzzle.
const mouseSections=[[-.132,.054,.009,.012],[-.116,.068,.041,.045],[-.086,.075,.058,.061],[-.044,.076,.066,.066],[.005,.075,.061,.061],[.046,.081,.052,.055],[.071,.087,.041,.044],[.092,.092,.046,.048],[.117,.085,.043,.039],[.145,.068,.032,.026],[.171,.059,.021,.018],[.184,.058,.009,.009],[.188,.058,.003,.003]];
function profile(sections,t){const p=t*(sections.length-1), i=Math.min(sections.length-2,Math.floor(p)),q=p-i;const s=sections;
  return s[i].map((v,k)=>{const a=s[Math.max(0,i-1)][k],b=v,c=s[i+1][k],d=s[Math.min(s.length-1,i+2)][k];return .5*((2*b)+(-a+c)*q+(2*a-5*b+4*c-d)*q*q+(-a+3*b-3*c+d)*q*q*q)});
}
function mouseSurface(t,theta){const [z,y,rx,ry]=profile(mouseSections,t);return V(rx*Math.cos(theta),y+ry*Math.sin(theta),z);}
function mouseColor(t,theta,grain){const belly=Math.pow(Math.max(0,-Math.sin(theta)),1.5);const base=mix(0x5c5147,0xb6a78e,belly*.9+.10);const side=.04*Math.sin(t*37+theta*6)+.06*(grain-.5);return base.multiplyScalar(1+side);}
function sculptMouse(lightweight){
  const g=new T.Group(), random=rng(72113), p=[], c=[], indices=[], N=lightweight?44:72,M=lightweight?30:48;
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
    const t=i/N,theta=j/M*Math.PI*2,v=mouseSurface(t,theta),wr=(random()-.5)*.0012;v.x+=Math.cos(theta)*wr;v.y+=Math.sin(theta)*wr;p.push(...v.toArray());c.push(...mouseColor(t,theta,random()).toArray());
    if(i<N&&j<M){let k=i*(M+1)+j;indices.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1);}
  }
  const bodyG=new T.BufferGeometry();bodyG.setAttribute('position',new T.Float32BufferAttribute(p,3));bodyG.setAttribute('color',new T.Float32BufferAttribute(c,3));bodyG.setIndex(indices);bodyG.computeVertexNormals();const body=new T.Mesh(bodyG,new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide}));body.castShadow=true;g.add(body);
  // Short, laid-back strands. Their color varies naturally by the coat zone.
  const hp=[],hc=[];
  for(let n=0;n<(lightweight?4200:9500);n++){
    let t=.02+.955*random(),a=random()*Math.PI*2,base=mouseSurface(t,a),end=base.clone();const head=t>.72,len=(head?.0012:.002)+(.0032*random());
    end.x+=Math.cos(a)*len*.30;end.y+=Math.sin(a)*len*.32;end.z+=len*(head?.30:-.94);
    hp.push(...base.toArray(),...end.toArray());const color=mouseColor(t,a,random()).multiplyScalar(.84+.25*random());hc.push(...color.toArray(),...color.clone().multiplyScalar(1.03).toArray());
  }
  lineSegments(g,hp,hc,.38);
  const skin=mat(0xa18077,.83),skinDark=mat(0x8d7167,.84),nail=mat(0xb3ada2,.68),fur=mat(0x6d6052),eye=mat(0x100e0d,.08),nose=mat(0x392d2d,.37);
  for(const s of [-1,1]){
    const ear=new T.Group();ear.position.set(s*.034,.122,.078);ear.rotation.set(.24,s*.50,s*-.25);ear.scale.set(.84,.78,.67);g.add(ear);
    // Thin cupped cartilage: rim and recessed inner surface share the same outline.
    const ep=[],ec=[],ei=[],earN=lightweight?24:40,earR=lightweight?8:12;
    for(let j=0;j<=earR;j++)for(let k=0;k<=earN;k++){
      const f=j/earR,a=k/earN*Math.PI*2,x=Math.cos(a)*.030*f,y=.021+Math.sin(a)*.040*f,z=.003+.014*f*f;
      ep.push(x,y,z);const edge=Math.pow(f,8);ec.push(...mix(0xad8a7e,0x65564a,edge).multiplyScalar(.85+.15*Math.cos(a+.9)**2).toArray());
      if(j<earR&&k<earN){const n=j*(earN+1)+k;ei.push(n,n+earN+1,n+1,n+1,n+earN+1,n+earN+2);}
    }
    const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(ep,3));eg.setAttribute('color',new T.Float32BufferAttribute(ec,3));eg.setIndex(ei);eg.computeVertexNormals();const bowl=new T.Mesh(eg,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9}));bowl.castShadow=true;ear.add(bowl);
    ell(ear,[0,-.008,.001],[.016,.014,.009],fur);
    const eyelid=ell(g,[s*.031,.096,.132],[.010,.010,.012],mat(0x46382e,.85));eyelid.rotation.y=s*.40;
    ell(g,[s*.035,.0966,.1328],[.0078,.0088,.0095],eye);
    for(const rear of [false,true]){
      let z=rear?-.075:.074;ell(g,[s*(rear?.035:.027),.028,z],[rear?.019:.012,.025,rear?.034:.021],fur);
      const foot=ell(g,[s*(rear?.038:.029),.009,z+.023],[.012,.008,.026],skinDark);foot.rotation.y=s*.14;
      for(let k=0;k<4;k++){
        const x=s*(rear?.038:.029)+(k-1.5)*.0046;let ztip=z+.047-(Math.abs(k-1.5)*.004);
        ell(g,[x,.005,ztip-.006],[.003,.0036,.008],skin,10);ell(g,[x,.004,ztip+.001],[.0015,.002,.0035],nail,8);
      }
    }
  }
  ell(g,[0,.058,.186],[.011,.009,.009],nose);
  for(const s of [-1,1])ell(g,[s*.005,.060,.192],[.0025,.0014,.001],mat(0x251c1c,.7),9);
  const wh=mat(0xc1b9a4,.7);
  for(const s of [-1,1])for(let i=0;i<11;i++){
    const b=[s*(.013+(i%3)*.004),.053+(i%4)*.004,.164+(i%2)*.008];const length=.045+.025*random(), out=.02+(i/10)*.04, dy=(i-5)*.0028;
    tube(g,[b,[s*.035,b[1]+dy*.7,.178+out*.22],[s*(.024+length),b[1]+dy,.163+out]],.00038,.00009,wh,9,4);
  }
  const tailPoints=[[0,.047,-.122],[.007,.033,-.151],[.022,.017,-.181],[.057,.012,-.207],[.084,.008,-.24],[.079,.006,-.274],[.053,.005,-.299],[.009,.005,-.311]];
  const tailRings=lightweight?10:14,tail=tube(g,tailPoints,.009,.0018,skinDark,lightweight?36:54,tailRings);
  // Subtle ringed scales on the tapered tail skin.
  const tg=tail.geometry,ta=tg.attributes.position,tc=[];
  for(let i=0;i<ta.count;i++){const v=Math.floor(i/(tailRings+1));const col=new T.Color(0x9c8277).multiplyScalar(.89+.13*Math.sin(v*2.85)+.035*random());tc.push(...col.toArray());}
  tg.setAttribute('color',new T.Float32BufferAttribute(tc,3));tail.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
  // The story mouse still carries the little encouragement note. It sits under
  // the muzzle, instead of covering the face or changing the trap interaction.
  const note=new T.Group();note.name='쪽지';note.position.set(0,.048,.205);note.rotation.set(.09,0,-.14);g.add(note);
  const paper=new T.Mesh(new T.BoxGeometry(.061,.0035,.048),mat(0xd9cfb0,.95));note.add(paper);
  for(let i=0;i<3;i++){
    const mark=new T.Mesh(new T.BoxGeometry(.020+(i%2)*.009,.0005,.0014),mat(0x91846e,.95));mark.position.set(-.006,.0021,-.009+i*.007);note.add(mark);
  }
  return g;
}

function sculptSpider(lightweight){
  const g=new T.Group(),rand=rng(8837),dark=mat(0x362a23,.91),legmat=mat(0x4c392c,.85),jointmat=mat(0x352820,.89),eye=mat(0x100c0a,.12),hairP=[],hairC=[];
  const abdomen=ell(g,[0,.034,-.030],[.032,.028,.050],new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),36);
  const a=abdomen.geometry.attributes.position,cols=[];
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i);const stripes=Math.sin(8.4*z+4.5*Math.abs(x)),m=Math.pow(Math.max(0,y),.5)*Math.pow(Math.max(0,stripes),1.7);const col=mix(0x362720,0x8a6d4d,m*.72+.08*rand());cols.push(...col.toArray());
  }
  abdomen.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  ell(g,[0,.029,.025],[.022,.018,.028],dark);
  ell(g,[0,.021,.048],[.012,.010,.012],legmat);
  for(const s of [-1,1]){
    for(let k=0;k<4;k++){
      const z=.043-k*.011,spread=[.070,.094,.101,.083][k],tipZ=[.110,.051,-.030,-.102][k];
      const pts=[[s*.017,.025,z],[s*(spread*.40),.054,z+(tipZ-z)*.18],[s*(spread*.65),.049,z+(tipZ-z)*.5],[s*(spread*.91),.012,tipZ*.94],[s*spread,.003,tipZ]];
      for(let j=0;j<4;j++){
        const r=[.0068,.0056,.0041,.0027,.0009];tube(g,[pts[j],pts[j+1]],r[j],r[j+1],j%2?jointmat:legmat,5,8);
        if(j>0)ell(g,pts[j],[r[j],r[j],r[j]],jointmat,10);
        const pa=V(...pts[j]),pb=V(...pts[j+1]);
        for(let n=0;n<(lightweight?18:42);n++){
          const v=pa.clone().lerp(pb,rand()),theta=rand()*Math.PI*2,l=.002+rand()*.003,off=V(Math.cos(theta),Math.sin(theta),0);
          const st=v.clone().addScaledVector(off,r[j]*.78),en=st.clone().addScaledVector(off,l);en.z-=.001;hairP.push(...st.toArray(),...en.toArray());const col=mix(0x36271f,0x83684b,rand());hairC.push(...col.toArray(),...col.toArray());
        }
      }
    }
    tube(g,[[s*.009,.022,.047],[s*.018,.029,.061],[s*.016,.009,.075]],.0035,.0016,legmat,9,8);
    for(let k=0;k<4;k++){
      const xx=s*(.0045+k*.0034),yy=.036-k*.0018,zz=.048-k*.0018;ell(g,[xx,yy,zz],[.0024,.0025,.0025],eye,12);
    }
    ell(g,[s*.006,.011,.056],[.004,.005,.007],jointmat,10);
  }
  for(let n=0;n<(lightweight?1100:2500);n++){
    const u=rand()*2-1,theta=rand()*Math.PI*2,x=Math.sqrt(1-u*u)*Math.cos(theta),y=Math.sqrt(1-u*u)*Math.sin(theta),z=u,v=V(.032*x,.034+.028*y,-.030+.05*z),end=v.clone().add(V(x*.003,y*.003,z*.004));hairP.push(...v.toArray(),...end.toArray());const col=mix(0x423223,0x9d8665,rand());hairC.push(...col.toArray(),...col.toArray());
  }
  lineSegments(g,hairP,hairC,.73);return g;
}

function sculptWeb(seed){
  const g=new T.Group(),random=rng(seed>>>0),p=[],c=[];
  const n=19,hub=V(.12,.026,.065),rays=[];
  for(let j=0;j<n;j++){
    const angle=j/n*Math.PI*2+(random()-.5)*.13;const dx=Math.cos(angle),dz=Math.sin(angle);let r=Math.min((dx>0?.55:.53)/Math.max(.001,Math.abs(dx)),(dz>0?.44:.43)/Math.max(.001,Math.abs(dz)))*(.87+random()*.15);
    rays.push({angle,r});
  }
  function pt(j,f){const {angle,r}=rays[(j+n)%n],x=hub.x+Math.cos(angle)*r*f,z=hub.z+Math.sin(angle)*r*f;const y=.027+.017*(1-f)+Math.sin(j*2.1+f*8)*.006;return V(x,y,z);}
  function strand(a,b,quality=1){let last=a;const steps=5;for(let k=1;k<=steps;k++){const t=k/steps,q=a.clone().lerp(b,t);q.y-=Math.sin(t*Math.PI)*.008*(1+random());q.z+=Math.sin(t*Math.PI)*.004; p.push(...last.toArray(),...q.toArray());const col=mix(0x777469,0xe5e0d1,Math.min(1,quality*(.71+.25*random())));c.push(...col.toArray(),...col.toArray());last=q;}}
  for(let j=0;j<n;j++){strand(hub,pt(j,1),.9);strand(pt(j,1),pt(j+1,1),.65);}
  for(let k=1;k<=11;k++)for(let j=0;j<n;j++){
    if(random()<.105&&k>5)continue;const f=k/12+(random()-.5)*.035;strand(pt(j,f),pt(j+1,f+(random()-.5)*.015),.75);
  }
  for(let k=0;k<40;k++){const j=Math.floor(random()*n),f=.26+random()*.72;strand(pt(j,f),pt(j+1,Math.min(1,f+.07*random())),.44);}
  lineSegments(g,p,c,.96);
  return g;
}

// The sculpted prototypes include many separate tapered parts. Bake their
// transforms/colours into a few shared geometries, so four mice and five spiders
// don't turn into hundreds of extra draw calls on a tablet. Eyes keep their
// glossy finish, the remaining surfaces keep their matte relief and colours.
function batchParts(source){
  source.updateMatrixWorld(true);
  const grouped=new Map(),result=new T.Group();
  source.traverse(obj=>{
    if(obj.isLineSegments){
      const copy=obj.clone();copy.geometry=obj.geometry.clone().applyMatrix4(obj.matrixWorld);copy.position.set(0,0,0);copy.rotation.set(0,0,0);copy.scale.setScalar(1);result.add(copy);return;
    }
    if(!obj.isMesh)return;
    const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld);
    if(!geo.index){const count=geo.attributes.position.count;geo.setIndex(Array.from({length:count},(_,i)=>i));}
    for(const name of Object.keys(geo.attributes))if(!['position','normal','color'].includes(name))geo.deleteAttribute(name);
    const colour=obj.material.color,positions=geo.attributes.position;
    const existing=geo.attributes.color;
    if(!existing){const array=new Float32Array(positions.count*3);for(let i=0;i<positions.count;i++)colour.toArray(array,i*3);geo.setAttribute('color',new T.BufferAttribute(array,3));}
    else if(colour.r!==1||colour.g!==1||colour.b!==1){for(let i=0;i<existing.count;i++)existing.setXYZ(i,existing.getX(i)*colour.r,existing.getY(i)*colour.g,existing.getZ(i)*colour.b);}
    const roughness=obj.material.roughness??.9,key=roughness<=.16?'eye':roughness<.5?'nose':'matte';
    if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(geo);
  });
  for(const [key,geometries] of grouped){
    const merged=mergeGeometries(geometries,false);for(const geo of geometries)geo.dispose();
    if(!merged)throw new Error('creature geometry batch failed');
    const mesh=new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,roughness:key==='eye'?.10:key==='nose'?.37:.87,side:T.DoubleSide}));mesh.castShadow=true;mesh.receiveShadow=true;result.add(mesh);
  }
  source.traverse(obj=>{if(obj.isMesh||obj.isLineSegments)obj.geometry.dispose();if(obj.isMesh)obj.material.dispose();});
  return result;
}

const prototypes=new Map();
function sharedPrototype(key,build){
  if(!prototypes.has(key))prototypes.set(key,batchParts(build()));
  return prototypes.get(key).clone(true);
}
export function makeAtticMouse(lightweight=false){
  const model=sharedPrototype(`mouse:${lightweight}`,()=>sculptMouse(lightweight));
  model.name='생쥐';
  // Match the prior mouse's body size and preserve its +Z forward direction.
  model.scale.setScalar(.87);
  return model;
}
export function makeAtticSpider(lightweight=false){
  const model=sharedPrototype(`spider:${lightweight}`,()=>sculptSpider(lightweight));
  // Sculpted on XZ plane; attach its feet to XY wall, head facing upwards.
  const pivot=new T.Group();pivot.name='거미';model.rotation.set(Math.PI/2,Math.PI,0);pivot.add(model);
  return pivot;
}
export function makeAtticWeb(width,height,seed,opacity=1){
  const group=sculptWeb(seed),web=group.children[0];
  // The original sculpt's proportions are normalized before fitting the old
  // wall/floor rectangle. Each web has its own fade material for broom use.
  web.geometry.computeBoundingBox();const bounds=web.geometry.boundingBox,center=bounds.getCenter(new T.Vector3());
  const size=bounds.getSize(new T.Vector3());web.geometry.translate(-center.x,0,-center.z);web.geometry.scale(width/size.x,1,height/size.z);
  web.material.opacity=opacity;
  return {group,material:web.material};
}
