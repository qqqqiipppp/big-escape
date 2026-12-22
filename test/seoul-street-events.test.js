import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SHAPES, N, outline, makeTrace, feed, lift } from '../src/seoul/dalgona.js';
import { TOL } from '../src/seoul/dalgona-ui.js';
import { TRUCK, makeTruck, stepTruck, dragStep, pushOut } from '../src/seoul/spray-truck.js';
import { INTERIORS, DALGONA, PHONE, ABACUS, outdoorBoxes, interiorBoxes, interiorSpawn, doorOutside, byId, sameSpace, BUILDINGS } from '../src/seoul/layout.js';
import { blocked } from '../src/seoul/move.js';
import { makeExhibitStudy } from '../src/attic-safe-study.js';
import { makeRng } from '../src/maze.js';

const draw = (pts, order, wobble = 0) => { const t = makeTrace(pts, TOL), r = makeRng(7); for (const i of order) { const p = pts[(i % N + N) % N]; feed(t, p[0] + (r() - .5) * wobble, p[1] + (r() - .5) * wobble); if (t.done) break; } return t; };
const range = (n, k = 1) => Array.from({ length: n }, (_, i) => i * k);
for (const name of Object.keys(SHAPES)) {
  const pts = outline(name);
  test(`달고나 ${SHAPES[name]}: 어느 방향이든 한 바퀴 따라 그리면 성공`, () => {
    assert.equal(pts.length, N);
    assert.equal(draw(pts, range(N + 1), .1).done, 'win');
    assert.equal(draw(pts, range(N + 1, -1), .1).done, 'win');
    assert.equal(draw(pts, range(N / 5 + 1, 5)).done, 'win'); // 빠르게 그어도 됨
  });
  test(`달고나 ${SHAPES[name]}: 벗어나거나 도중에 손을 떼거나 제자리로 되돌아오면 성공이 아님`, () => {
    const t = draw(pts, range(60)); assert.equal(t.done, null); feed(t, t.at[0] + 3 * TOL, t.at[1] + 3 * TOL); assert.equal(t.done, 'crack');
    assert.equal(lift(draw(pts, range(200))), 'lift');
    assert.notEqual(draw(pts, [...range(60), ...range(60).reverse()]).done, 'win');
    assert.notEqual(draw(pts, [0, N / 2, 0]).done, 'win'); // 가로질러 긋기
  });
}
test('달고나용 문제는 끝없이 나온다', () => {
  const pack = JSON.parse(readFileSync(new URL('../data/packs/m5-1-1.json', import.meta.url)));
  const s = makeExhibitStudy(pack, 'mid', 3, [], Infinity), right = q => q.type === 'multi' ? q.answer.map(String) : ['choice', 'order'].includes(q.type) ? q.answer : String([q.answer].flat()[0]);
  for (let i = 0; i < 400; i++) { assert.ok(s.question); assert.ok(s.answer(right(s.question)).right); }
});

const run = (p, sec, each) => { const k = makeTruck(makeRng(1)), ev = []; for (let t = 0; t < sec; t += .05) { const e = stepTruck(k, p, .05); if (e) ev.push(e); each?.(k, e); } return ev; };
test('소독차: 큰길에 있을 때만 오고, 지나친 아이는 5초쯤 끌려간다', () => {
  assert.deepEqual(run({ place: 'home', x: 30, z: 41 }, 200), []);
  assert.deepEqual(run({ place: 'out', x: 30, z: 12 }, 200), []);
  const boxes = outdoorBoxes();
  for (const x of [24, 30, 35, 40, 46]) for (const z of [37.5, 39, 41, 43.5]) {
    if (blocked(boxes, x, z, .3)) continue;
    const p = { place: 'out', x, z }, k = makeTruck(makeRng(x)); let dragged = 0, from = null, ev = [];
    for (let t = 0; t < 60; t += .05) {
      const e = stepTruck(k, p, .05); if (e) ev.push(e); if (e === 'grab') from = { ...p };
      if (k.dragging) { dragged += .05; dragStep(k, p, boxes, .05); }
      if (k.mode === 'run') { pushOut(k, p); assert.ok(Math.abs(p.x - k.x) > TRUCK.half[0] || Math.abs(p.z - k.z) >= TRUCK.half[1] - 1e-6); }
      assert.ok(!blocked(boxes, p.x, p.z, .29), `${x},${z} → ${p.x},${p.z}`);
    }
    assert.deepEqual(ev.slice(0, 4), ['start', 'grab', 'release', 'gone'], `${x},${z}`);
    assert.ok(dragged > 3.5 && dragged < 5.2, `${dragged}`); assert.ok(Math.hypot(p.x - from.x, p.z - from.z) > 8);
  }
});
test('소독차: 자전거를 타면 끌려가지 않는다', () => { assert.ok(!run({ place: 'out', x: 34, z: 41, riding: true }, 60).includes('grab')); });

function walk(boxes, from) { const seen = new Map(), q = [[Math.round(from.x * 5), Math.round(from.z * 5)]]; while (q.length) { const [i, j] = q.pop(), k = `${i},${j}`; if (seen.has(k) || blocked(boxes, i / 5, j / 5, .3)) continue; seen.set(k, { x: i / 5, z: j / 5 }); q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } return [...seen.values()]; }
test('달고나 좌판·공중전화·주판까지 걸어갈 수 있고, 모든 건물 문도 그대로 닿는다', () => {
  const area = walk(outdoorBoxes(), doorOutside(byId('home'))), near = (a, p, r) => a.some(q => Math.hypot(q.x - p.x, q.z - p.z) < r);
  assert.ok(near(area.filter(p => p.z < DALGONA.z), DALGONA, 1.4)); assert.ok(near(area.filter(p => p.z < PHONE.z), PHONE, 1.4));
  for (const b of BUILDINGS) if (b.enter) assert.ok(near(area, doorOutside(b), .5), b.id);
  assert.ok(near(walk(interiorBoxes('school'), interiorSpawn('school')).filter(p => sameSpace(INTERIORS.school, p, ABACUS.x, ABACUS.z)), ABACUS, 1.4));
});
