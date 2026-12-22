import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vectorSet,BOX} from '../src/seoul/vector.js';
import {makeChaser,stepChaser,makeTown} from '../src/seoul/town.js';
import {buildGrid,blocked} from '../src/seoul/move.js';
import {interiorBoxes} from '../src/seoul/layout.js';
const pack=JSON.parse(readFileSync(new URL('../data/packs/m5-1-1.json',import.meta.url)));
const grid=buildGrid([],12,12,.5,.4);
const p={place:'out',x:6.25,z:4.25};
const ctx={player:p,grid:()=>grid,rnd:()=>.7};
const answer=q=>q.type==='multi'?q.answer.map(String):['choice','order'].includes(q.type)?q.answer:String([q.answer].flat()[0]);
test('타이거와 포우 한 세트 · 교과 2문제, 회수와 재사용',()=>{
  const game={objects:[],items:new Set()}, v=vectorSet({seed:82,pack,diff:'mid'},game);
  const town=makeTown();town.place='out';
  const c=makeChaser(grid,[2,4]);
  const summon=()=>v.summon(town,p,[],0,1,[c]);
  assert.ok(!v.unlock()&&!summon());
  const q=v.study.question;
  assert.ok(!v.study.answer('wrong').right);
  assert.notEqual(v.study.question,q);
  assert.ok(v.study.answer(answer(v.study.question)).right);
  assert.ok(!v.unlock());
  assert.ok(v.study.answer(answer(v.study.question)).passed);
  assert.ok(v.unlock()&&!v.unlock());
  town.bike.riding=true;assert.ok(!summon());town.bike.riding=false;
  assert.ok(summon()&&!summon());
  const at=v.at, x=c.x;
  for(let i=0;i<40;i++){
    assert.ok(!v.pick('out',p));
    assert.ok(!stepChaser(c,ctx,.25)); v.tick(.25);
  }
  assert.equal(c.x,x);assert.equal(c.stunT,0);
  assert.equal(v.at,at);assert.equal(v.seconds,0);
  assert.ok(!v.pick('home',p)&&!v.pick('out',{x:0,z:0}));
  assert.ok(v.pick('out',p)&&!summon());
  v.tick(20);assert.ok(summon());
});
test('문방구 상자에 가까이 설 수 있다',()=>{
  assert.ok(!blocked(interiorBoxes('stationery'),BOX.x,BOX.z+.8,.3));
});
for(const [level,k] of [['easy',.75],['mid',.9],['hard',1]]){
  test(level+' 추격만 증가, 순찰 유지',()=>{
    const c=makeChaser(grid,[2,4],false,level);
    const speed=()=>{const {x,z}=c;stepChaser(c,ctx,.05);return Math.hypot(c.x-x,c.z-z)/.05};
    assert.ok(Math.abs(speed()-2.5*k)<1e-6);
    c.mode='patrol';c.retargetT=1;
    assert.ok(Math.abs(speed()-1.15*k)<1e-6);
  });
}

test('새 타이거 모델은 실제 압축 GLB이며 모바일 용량 예산을 지킨다',()=>{
  const bin=readFileSync(new URL('../assets/seoul/tiger-suit-v6.glb',import.meta.url));
  assert.equal(bin.toString('ascii',0,4),'glTF');
  assert.equal(bin.readUInt32LE(4),2);
  assert.equal(bin.readUInt32LE(8),bin.length);
  assert.ok(bin.length<800000);
  const gltf=JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)));
  assert.ok(gltf.extensionsRequired.includes('EXT_meshopt_compression'));
  assert.ok(gltf.materials.some(m=>m.pbrMetallicRoughness.metallicFactor>.8));
  const count=gltf.meshes.flatMap(m=>m.primitives).reduce((sum,p)=>sum+gltf.accessors[p.indices].count/3,0);
  assert.ok(count>30000 && count<=75000);
  assert.ok(gltf.meshes.length<=16);
});
test('소환된 타이거는 같은 곳의 가장 가까운 망태할배 쪽을 본다',async()=>{
  const {faceChaser}=await import('../src/seoul/vector.js');
  const game={objects:[],items:new Set()}, v=vectorSet({seed:82,pack,diff:'mid'},game);
  v.owned=true; game.items.add('vector');
  const town=makeTown();town.place='out';
  const far={place:'out',x:6.25,z:12,stunT:0,mode:'patrol'}, near={place:'out',x:9,z:p.z,stunT:0,mode:'patrol'}, inside={place:'home',x:p.x,z:p.z-1,stunT:0,mode:'patrol'};
  assert.ok(v.summon(town,p,[],0,1,[far,near,inside]));
  const a=v.at, want=Math.atan2(near.x-a.x,near.z-a.z);
  assert.ok(Math.abs(a.yaw-want)<1e-9);
  near.place='home';
  assert.ok(Math.abs(faceChaser(a,[far,near,inside])-Math.atan2(far.x-a.x,far.z-a.z))<1e-9);
  assert.equal(faceChaser(a,[inside]),null);
});
