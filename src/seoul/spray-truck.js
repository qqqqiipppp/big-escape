// 소독차: 가끔 큰길을 지나가고, 지나친 아이는 몇 초 동안 저절로 연기를 따라 달림. 규칙만 (모형은 spray-truck-model.js)
import { move2, WALK } from './move.js';

export const TRUCK = { first: 40, gap: [130, 190], x0: 14.5, x1: 54.5, lanes: [39.7, 42.3], speed: 5, slow: 3.4, warm: 1.3, grab: 5, tail: 2.6, half: [2.3, 1.15] };
export function makeTruck(rnd) {
  return { mode: 'wait', t: TRUCK.first, rnd, x: 0, z: 0, dir: 1, v: 0, grabT: 0, grabbed: false, get dragging() { return this.grabT > 0; } };
}
const onRoad = p => p.place === 'out' && p.z > 36.5 && p.z < 45.5;
const farLane = p => TRUCK.lanes[p.z < 41 ? 1 : 0];
// 뒤에서 다가올 거리와 따라 달릴 거리가 모두 넉넉한 방향
function pickDir(p, rnd) {
  const ok = [1, -1].filter(d => { const a = d > 0 ? TRUCK.x0 : TRUCK.x1, b = d > 0 ? TRUCK.x1 : TRUCK.x0; return (p.x - a) * d >= 8 && (b - p.x) * d >= 20; });
  return ok.length ? ok[Math.floor(rnd() * ok.length)] : 0;
}
// p = { place, x, z, riding }. 반환: 'start' | 'grab' | 'release' | 'gone' | null
export function stepTruck(k, p, dt) {
  if (k.mode === 'wait') {
    if (p.place === 'out') k.t = Math.max(0, k.t - dt);
    if (k.t > 0 || !onRoad(p)) return null;
    const dir = pickDir(p, k.rnd); if (!dir) return null;
    Object.assign(k, { mode: 'run', t: 0, dir, x: dir > 0 ? TRUCK.x0 : TRUCK.x1, z: farLane(p), v: 0, grabbed: false, grabT: 0 });
    return 'start';
  }
  k.t += dt;
  if (k.mode === 'fade') {
    if (k.t < 6) return null;
    k.mode = 'wait'; k.t = TRUCK.gap[0] + k.rnd() * (TRUCK.gap[1] - TRUCK.gap[0]);
    return 'gone';
  }
  if (k.t < TRUCK.warm) return null; // 연기 속에서 준비
  const want = k.dragging ? TRUCK.slow : TRUCK.speed;
  k.v += Math.sign(want - k.v) * Math.min(Math.abs(want - k.v), 3 * dt);
  k.x += k.dir * k.v * dt;
  const ahead = (k.x - p.x) * k.dir, left = (k.dir > 0 ? TRUCK.x1 - k.x : k.x - TRUCK.x0);
  if (onRoad(p) && ahead < -3 && ahead > -15) { const dz = farLane(p) - k.z; k.z += Math.sign(dz) * Math.min(Math.abs(dz), 1.6 * dt); } // 앞에 있는 아이를 비켜 감
  let ev = null;
  if (k.dragging) {
    k.grabT -= dt;
    if (k.grabT <= 0 || left < 3) { k.grabT = 0; ev = 'release'; }
  } else if (!k.grabbed && onRoad(p) && !p.riding && ahead > 1.5 && ahead < 7) { k.grabbed = true; k.grabT = TRUCK.grab; ev = 'grab'; }
  if (left <= 0) { k.mode = 'fade'; k.t = 0; k.v = 0; }
  return ev;
}
// 끌려가는 동안의 이동 (벽·나무는 그대로 막힘)
export function dragStep(k, P, boxes, dt) {
  const dx = k.x - k.dir * (TRUCK.half[0] + TRUCK.tail) - P.x, dz = k.z - P.z, d = Math.hypot(dx, dz), s = Math.min(4.4, d * 1.8) * dt;
  P.vx = P.vz = 0;
  if (d < .02) return 0;
  const r = move2(boxes, P.x, P.z, dx / d * s, dz / d * s, WALK.r), moved = Math.hypot(r.x - P.x, r.z - P.z);
  P.x = r.x; P.z = r.z;
  return moved;
}
// 차체와 겹치지 않게 옆으로 밀어냄
export function pushOut(k, o) {
  if (k.mode !== 'run' || Math.abs(o.x - k.x) > TRUCK.half[0] + .3 || Math.abs(o.z - k.z) > TRUCK.half[1]) return;
  o.z = k.z + (o.z < k.z ? -1 : 1) * TRUCK.half[1];
}
