import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildBoxes, deviceBoxes, arrange, START, roomAt } from '../src/house/layout.js';
import { makeWorld, makeBody, blocked, groundAt } from '../src/house/physics.js';
import { makeChasers, stepChasers } from '../src/house/chaser.js';
import { makeRng } from '../src/maze.js';
import { makeExhibitStudy } from '../src/attic-safe-study.js';
import { setupGameFrom, progress } from '../src/game.js';
import { sameKey } from '../src/learning.js';
import { SOLDIERS, makeSoldierSet, unlockSoldiers, canDropSoldiers, nearSoldiers, pickSoldiers, soldierDropSpot, dropSoldiers, tickSoldiers } from '../src/house/toy-soldiers.js';

const pack = id => JSON.parse(readFileSync(new URL('../data/packs/' + id + '.json', import.meta.url)));
const build = seed => makeWorld([...buildBoxes(), ...deviceBoxes(arrange(seed).spec)]);
const right = q => q.type === 'multi' ? q.answer.map(String) : q.type === 'choice' || q.type === 'order' ? q.answer : String([].concat(q.answer)[0]);
const wrong = q => q.type === 'choice' ? (q.answer + 1) % q.options.length : q.type === 'order' || q.type === 'multi' ? [] : '__wrong__';

test('the whole toy set starts on the floor in the safe bedroom, visible and within pickup range', () => {
  const s = makeSoldierSet(), body = makeBody(START.x, START.y, START.z);
  assert.equal(roomAt(s.at.x, s.at.y, s.at.z).id, 'myroom');
  assert.ok(nearSoldiers(s, body));
  assert.equal(blocked(build(1), s.at.x, s.at.z, s.at.y, SOLDIERS.height, SOLDIERS.radius), false);
  assert.equal(groundAt(build(1), s.at.x, s.at.z, s.at.y), START.y);
  assert.equal(pickSoldiers(s, body), false);
  assert.equal(canDropSoldiers(s), false);
  assert.equal(unlockSoldiers(s), true);
  assert.equal(unlockSoldiers(s), false);
  assert.equal(s.at, null);
  assert.equal(canDropSoldiers(s), true);
});

test('drop freezes Vicky alone for five active seconds, and the set is reusable after pickup and cooldown', () => {
  const seed = 3, world = build(seed), arr = arrange(seed);
  const p = makeBody(START.x, START.y, START.z), s = makeSoldierSet();
  unlockSoldiers(s);
  const spot = soldierDropSpot(world, p, -Math.sin(START.yaw), -Math.cos(START.yaw));
  assert.ok(spot);
  const cs = makeChasers(world, arr.chasers, makeRng(seed), 'mid');
  const big = cs.find(c => c.type === 'large'), small = cs.find(c => c.type === 'small');
  const from = [big.x, big.y, big.z];
  assert.equal(dropSoldiers(s, spot, cs), true);
  assert.equal(big.stunT, 5);
  assert.equal(small.stunT, 0);
  assert.equal(dropSoldiers(s, spot, cs), false);
  assert.equal(pickSoldiers(s, { ...p, y: p.y - 2.8 }), false);
  assert.equal(pickSoldiers(s, p), true);
  assert.equal(canDropSoldiers(s), false);
  for (let i = 0; i < 25; i++) {
    stepChasers(cs, { ...p, hidden: true }, .2);
    tickSoldiers(s, .2);
    assert.deepEqual([big.x, big.y, big.z], from);
  }
  assert.ok(big.stunT < 1e-6);
  assert.equal(canDropSoldiers(s), false);
  tickSoldiers(s, 2.01);
  assert.equal(canDropSoldiers(s), true);
  assert.equal(dropSoldiers(s, spot, cs), true);
  assert.equal(big.stunT, 5);
});

test('a failed or unsafe placement does not consume the item or activate cooldown', () => {
  const s = makeSoldierSet(), p = makeBody(START.x, START.y, START.z);
  unlockSoldiers(s);
  assert.equal(soldierDropSpot(build(1), { ...p, ground: false }, 1, 0), null);
  assert.equal(soldierDropSpot(makeWorld([]), p, 1, 0), null);
  assert.equal(dropSoldiers(s, null), false);
  assert.equal(s.at, null);
  assert.equal(s.cooldownT, 0);
});

test('optional study uses the selected pack, replaces a wrong question and requires two distinct correct answers', () => {
  const idx = pack('index');
  for (const unit of idx.units.filter(u => u.ready && !u.parts)) {
    const p = pack(unit.id);
    for (const diff of ['easy', 'mid', 'hard']) {
      const game = setupGameFrom(arrange(17).spec, p, 17, diff, { gameTheme: 'house', scope: 'unit' });
      const assigned = game.objects.flatMap(o => [o.question, o.review?.question]).filter(Boolean);
      const study = makeExhibitStudy(p, diff, 17 ^ 0x1bd85a2a, assigned);
      const set = makeSoldierSet(), q0 = study.question;
      const before = progress(game);
      assert.equal(study.answer(wrong(q0)).right, false, unit.id);
      assert.equal(study.correct, 0);
      assert.notEqual(sameKey(study.question), sameKey(q0), unit.id);
      const q1 = study.question;
      assert.equal(study.answer(right(q1)).correct, 1);
      assert.equal(study.passed, false);
      assert.equal(set.owned, false);
      assert.notEqual(sameKey(study.question), sameKey(q1));
      assert.equal(study.answer(right(study.question)).passed, true);
      assert.equal(unlockSoldiers(set), true);
      assert.equal(set.owned, true);
      assert.deepEqual(progress(game), before, 'optional reward must not alter required progress');
    }
  }
});

test('the static GLB is a single set, twenty centimetres tall and no more than four mesh draws', () => {
  const b = readFileSync(new URL('../assets/house/toy-soldiers.glb', import.meta.url));
  assert.equal(b.toString('ascii', 0, 4), 'glTF');
  assert.equal(b.readUInt32LE(8), b.length);
  const j = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)));
  assert.equal(j.nodes.length, 1);
  assert.equal(j.meshes[0].primitives.length, 4);
  assert.equal(j.animations, undefined);
  const bounds = j.accessors.filter(a => a.type === 'VEC3' && a.min);
  const highest = Math.max(...bounds.map(a => a.max[1]));
  assert.ok(highest > .19 && highest < .21);
});
