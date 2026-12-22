import test from 'node:test';
import assert from 'node:assert/strict';
import { Y2K, ROOMS, BUNDLES, FURNITURE, NPCS, RIDES, START, LEVELS, buildBoxes, roomAt } from '../src/house/layout.js';
import { PHYS, makeWorld, blocked } from '../src/house/physics.js';

const world = makeWorld(buildBoxes()), free = (x, z, y) => !blocked(world, x, z, y + .015, PHYS.height ?? .25, PHYS.radius);
test('2000년대 물건 4개는 서로 다른 방에 있고, 앞에 서서 살펴볼 빈 바닥이 있다', () => {
  assert.equal(Y2K.length, 4); assert.equal(new Set(Y2K.map(o => o.room)).size, 4);
  for (const o of Y2K) {
    assert.equal(roomAt(o.x, o.y + .1, o.z)?.id, o.room, o.id);
    let n = 0; for (let a = 0; a < 32; a++) for (const r of [.3, .42, .54]) if (free(o.front[0] + r * Math.cos(a / 5.1), o.front[1] + r * Math.sin(a / 5.1), o.y)) n++;
    assert.ok(n > 15, `${o.id} ${n}`);
  }
});
test('물건 상자가 단서 자리·재료 자리·도우미·지름길을 막지 않는다', () => {
  const lv = id => LEVELS[ROOMS.find(r => r.id === id).level];
  const pts = [...BUNDLES.flatMap(b => b.spots.map(([x, z]) => [x, lv(b.room), z])), ...FURNITURE.filter(f => f.front).map(f => [f.front[0], lv(f.room), f.front[1]]), ...NPCS.map(n => n.at), ...RIDES.flatMap(r => [r.path[0], r.path.at(-1)]), [START.x, START.y, START.z]];
  for (const o of Y2K) for (const [x0, x1, , , z0, z1] of o.blocks) for (const [x, y, z] of pts) if (Math.abs(y - o.y) < .5) assert.ok(Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) > .22, `${o.id} ${x},${z}`);
});
