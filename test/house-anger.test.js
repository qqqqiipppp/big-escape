import test from 'node:test';
import assert from 'node:assert/strict';
import { makeAnger } from '../src/house/anger.js';
import { makeWorld } from '../src/house/physics.js';
import { buildBoxes, deviceBoxes, arrange, roomAt } from '../src/house/layout.js';
import { makeChasers, stepChasers } from '../src/house/chaser.js';
import { makeRng } from '../src/maze.js';
const dt=1/30;
const world=seed=>makeWorld([...buildBoxes(),...deviceBoxes(arrange(seed).spec)]);
const bath={x:7.01,y:2.8,z:7.35};
test('20 layouts: patrol stays in parents and hall, and leaves the bathroom door',()=>{
  for(let seed=1;seed<=20;seed++){
    const c=makeAnger(world(seed),['easy','mid','hard'][seed%3]);
    const rooms=new Set();
    for(let i=0;i<1800;i++){
      assert.equal(c.step({x:1.5,y:2.8,z:3},dt),false);
      rooms.add(roomAt(c.x,c.y,c.z)?.id);
      assert.ok(c.z<7.7 && c.x>5.3);
    }
    assert.deepEqual([...rooms].sort(),['hall2','parents']);
    for(let i=0;i<1800 && c.z<5.8;i++) c.step({x:0,y:0,z:0},dt);
    assert.ok(c.z>=5.8);
    c.step({x:6.4,y:2.8,z:7.2},dt);
    assert.equal(c.mode,'chase');
    for(let i=0;i<1200;i++){
      assert.equal(c.step(bath,dt),false);
      assert.equal(c.mode,'patrol');
      if(i>100) assert.ok(c.z<5);
    }
  }
});
test('short burst, contact, recovery and safe areas',()=>{
  const c=makeAnger(world(1),'mid');
  const player={x:c.x-.4,y:2.8,z:c.z};
  assert.equal(c.step(player,dt),false);
  assert.equal(c.mode,'chase');
  let hit=false;
  for(let i=0;i<110;i++) if(c.step(player,dt)) hit=true;
  assert.ok(hit); assert.equal(c.mode,'patrol');
  for(const p of [bath,{x:5.5,y:2.8,z:8.5},{x:4.99,y:2.8,z:3.5},{x:6,y:0,z:3}]){
    for(let i=0;i<600;i++) assert.equal(c.step(p,dt),false);
  }
});
test('original two pursuers keep their routes when anger runs',()=>{
  const w=world(9), a=arrange(9), c=makeAnger(w,'mid');
  const old=()=>makeChasers(w,a.chasers,makeRng(21),'mid');
  const group=old(), control=old();
  for(let i=0;i<600;i++){
    stepChasers(group,bath,dt); c.step(bath,dt); stepChasers(control,bath,dt);
  }
  const read=cs=>cs.map(v=>[v.type,v.x,v.y,v.z,v.mode]);
  assert.deepEqual(read(group),read(control));
});
