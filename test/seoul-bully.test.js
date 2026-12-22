import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BULLY, makeMatch } from '../src/seoul/bully-match.js';
import { makeExhibitStudy } from '../src/attic-safe-study.js';
import { INTERIORS, interiorBoxes, interiorSpawn } from '../src/seoul/layout.js';
import { blocked } from '../src/seoul/move.js';

const pack = JSON.parse(readFileSync(new URL('../data/packs/m5-1-1.json', import.meta.url)));
const right = q => q.type === 'multi' ? q.answer.map(String) : ['choice', 'order'].includes(q.type) ? q.answer : String([q.answer].flat()[0]);
const boxes = interiorBoxes('arcade'), I = INTERIORS.arcade, spawn = interiorSpawn('arcade');
const make = () => makeMatch(makeExhibitStudy(pack, 'mid', 9, [], BULLY.need), { boxes, w: I.w, d: I.d });
const run = (m, p, until, max = 20) => { let t = 0; while (!until() && t < max) { const x = m.x, z = m.z; m.move(1 / 30, p); t += 1 / 30; assert.ok(Math.hypot(m.x - x, m.z - z) <= BULLY.speed / 30 + 1e-6); if (!['out', 'gone'].includes(m.phase)) assert.ok(!blocked(boxes, m.x, m.z, .15), `기물에 파고듦 ${m.x},${m.z}`); } return t; };
const inCorner = m => m.dist(BULLY.corner) < .1;

test('구석에서 시작해, 들어온 플레이어에게 걸어와 말을 건다', () => {
  const m = make(); assert.ok(inCorner(m)); assert.ok(!m.challenges(spawn));
  const t = run(m, spawn, () => m.challenges(spawn)); assert.ok(t > 2 && t < 8, `${t}초`);
});
test('플레이어가 오락실 어디에 있어도 찾아온다', () => {
  const seen = new Set(), q = [[Math.round(spawn.x * 10), Math.round(spawn.z * 10)]]; // 입구에서 걸어서 갈 수 있는 곳 전부
  while (q.length) { const [i, j] = q.pop(), k = `${i},${j}`; if (seen.has(k) || blocked(boxes, i / 10, j / 10, .3)) continue; seen.add(k); q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  for (const k of seen) { const [i, j] = k.split(','); if (i % 3 || j % 3) continue; const m = make(), p = { x: i / 10, z: j / 10 }; assert.ok(run(m, p, () => m.challenges(p)) < 20, k); }
});
test('세 문제를 다 맞히면 문밖으로 나가고, 다시 들어와도 없다', () => {
  const m = make(); run(m, spawn, () => m.challenges(spawn));
  for (const r of ['next', 'next', 'win']) assert.equal(m.answer(right(m.study.question)), r);
  assert.ok(!m.challenges(spawn)); m.leave();
  assert.ok(run(m, { x: 3, z: 4 }, () => m.phase === 'gone') < 15); assert.ok(Math.abs(m.x - BULLY.door.x) < .2 && m.z > BULLY.door.z);
  m.reset(); assert.equal(m.phase, 'gone');
});
test('몇 번째든 하나라도 틀리면 지고, 봉구 형은 구석으로 돌아가 다시 오지 않는다', () => {
  for (let k = 0; k < 3; k++) {
    const m = make(); run(m, spawn, () => m.challenges(spawn));
    for (let i = 0; i < k; i++) assert.equal(m.answer(right(m.study.question)), 'next');
    assert.equal(m.answer('틀린 답'), 'lose'); m.leave(); assert.ok(run(m, spawn, () => m.phase === 'wait') < 12); assert.ok(inCorner(m));
    run(m, spawn, () => false, 30); assert.ok(inCorner(m)); m.reset(); run(m, spawn, () => false, 10); assert.ok(inCorner(m));
  }
});
test('승부 전에 닫으면 구석에 갔다가 같은 문제로 다시 온다', () => {
  const m = make(); run(m, spawn, () => m.challenges(spawn)); m.answer(right(m.study.question)); const q = m.study.question;
  m.leave(); assert.ok(!m.challenges(spawn)); run(m, spawn, () => inCorner(m)); assert.ok(run(m, spawn, () => m.challenges(spawn)) > BULLY.again);
  assert.equal(m.study.question, q); assert.equal(m.study.correct, 1);
});
