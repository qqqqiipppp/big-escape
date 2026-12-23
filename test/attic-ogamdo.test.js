import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import * as T from '../vendor/three/three.module.js';
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier === 'three') return nextResolve(new URL('../vendor/three/three.module.js', import.meta.url).href, context);
  if (specifier.startsWith('three/addons/')) return nextResolve(new URL('../vendor/three/' + specifier.slice(13), import.meta.url).href, context);
  return nextResolve(specifier, context);
} });
const { pickOgamdoWall, addOgamdoWall } = await import('../src/attic-ogamdo.js');
const { generateLevel, isWall, makeRng } = await import('../src/maze.js');
const { walkable, createMonster } = await import('../src/monster.js');
const { placeCreatures } = await import('../src/creatures.js');
const { armorPosition } = await import('../src/armor-challenge.js');
const { pickCorridorSpawns } = await import('../src/corridor-stroll.js');
const { pickExhibitWalls, pickBalloonSpot, pickSculptureSpot } = await import('../src/attic-exhibits.js');
const { pickPietaSpot } = await import('../src/pieta-exhibit.js');

const cell = 3;
const roofY = z => 3+1.2*(1-Math.abs((z%12)/12*2-1));
function options(seed){
  const lv = generateLevel(seed);
  const ok = walkable(lv), cr = placeCreatures(lv, ok, seed), cells = cr.cells;
  const roomWall = (x,z) => lv.rooms.some(r=>x>=r.x-1&&x<=r.x+r.w&&z>=r.y-1&&z<=r.y+r.h);
  const point = i => ({x:(i%lv.size+.5)*cell,z:(Math.floor(i/lv.size)+.5)*cell});
  const armor = armorPosition(lv,ok,cr), first = createMonster(lv,ok,makeRng(seed+1));
  const second = createMonster(lv,ok,makeRng(seed+2),first);
  const [a,b] = pickCorridorSpawns(lv,ok,makeRng(seed));
  const avoid = [...cr.webs,...cr.dusts,...cr.quiz, ...[armor,first,second].filter(Boolean),point(a),point(b),point(cells[0]), point(cells[1]),point(cells[2]),point(cells[3]),{x:(lv.start.x+.5)*cell,z:(lv.start.y+.5)*cell}];
  const displays=pickExhibitWalls(lv,cells,cell,roomWall,avoid,seed);
  const busy=[...avoid,...displays];
  const spot=pickBalloonSpot(lv,cells,cell,busy,seed), ps=(seed^0x97a25b)>>>0;
  const pumpkin=pickSculptureSpot(lv,cells,cell,busy,ps,spot)||pickSculptureSpot(lv,cells,cell,busy,ps,spot,cell*2);
  const pieta=pickPietaSpot(lv,cells,cell,roomWall,busy,[spot,pumpkin].filter(Boolean),seed);
  return {lv,cell,cells,roomWall,avoid:[...busy,...[spot,pumpkin,pieta].filter(Boolean)],roofY,seed};
}
test('original layout stays on a large, reachable, unobstructed concrete wall',()=>{
  let tested=0,two=0;
  for(let seed=1;seed<=50;seed++){
    let opts; try{opts=options(seed)}catch(e){if(String(e).includes('seed='))continue;throw e;}
    const spot=pickOgamdoWall(opts); assert.ok(spot,'seed '+seed);
    assert.deepEqual(spot,pickOgamdoWall(opts));
    const {lv,roomWall,avoid}=opts,[dx,dz]=spot.wall;
    for(const f of spot.faces){
      const gx=f.index%lv.size,gz=Math.floor(f.index/lv.size);
      assert.ok(opts.cells.includes(f.index));
      assert.ok(isWall(lv,gx+dx,gz+dz)&&!roomWall(gx+dx,gz+dz));
      assert.ok(avoid.every(p=>Math.hypot(f.x-p.x,f.z-p.z)>=cell*.79));
    }
    if(spot.faces.length===2)two++;
    assert.ok(spot.y-spot.height/2>=.339);
    for(let i=0;i<=20;i++){
      const z=spot.z+Math.abs(dx)*(i/20-.5)*spot.width;
      assert.ok(spot.y+spot.height/2<=roofY(z)-.20+1e-8);
    }
    assert.ok(spot.width <= spot.faces.length*cell-.32+1e-8);
    tested++;
  }
  assert.ok(tested>=35);
  assert.equal(two,tested,'every tested map should provide two adjoining faces');
});
test('texture is transparent and 2048 by 1200',()=>{
  const b=readFileSync(new URL('../assets/exhibits/ogamdo-1934.png',import.meta.url));
  assert.equal(b.readUInt32BE(16),2048); assert.equal(b.readUInt32BE(20),1200); assert.equal(b[25],6);
});
test('single-face fallback and no collision or quiz when texture loads',async()=>{
  const n=5,lv={size:n,grid:new Uint8Array(n*n).fill(1),start:{x:1,y:1},solids:[]};
  lv.grid[12]=0;
  const opts={lv,cell,cells:[12],roomWall:()=>false,avoid:[],roofY:()=>3,seed:42};
  const spot=pickOgamdoWall(opts);
  assert.equal(spot.faces.length,1);
  assert.equal(pickOgamdoWall({...opts,avoid:[{x:7.5,z:7.5}]}),null);
  const old=T.TextureLoader.prototype.loadAsync;
  T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
  try {
    const scene=new T.Scene(), result=addOgamdoWall({scene,...opts});
    assert.ok(await result.ready);
    const m=result.group.children[0];
    assert.ok(m.visible&&m.material.transparent&&!m.material.depthWrite);
    assert.equal(lv.solids.length,0);
    assert.equal(result.targets,undefined);
    const normal=new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),result.yaw);
    assert.ok(normal.distanceTo(new T.Vector3(-result.wall[0],0,-result.wall[1]))<1e-7);
  }finally{T.TextureLoader.prototype.loadAsync=old;}
});
