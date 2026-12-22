// 오락실 봉구 형의 교과 대결 (규칙·움직임만): 구석에 있다가 플레이어가 들어오면 걸어와 시비. 세 문제를 다 맞히면 문밖으로 나가고, 하나라도 틀리면 그 자리에서 지고 봉구 형은 구석으로 돌아감
import { blocked, buildGrid, cellPos, gridFlow, nearestCell, nextCell } from './move.js';
export const BULLY = { need: 3, corner: { x: .42, z: 1.9 }, door: { x: 5.68, z: 6 }, speed: 1.5, turn: 5, stop: 1.35, wait: .8, again: 10, gap: .6, r: .22 };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function makeMatch(study, room) { // room = { boxes, w, d }
  const grid = buildGrid(room.boxes, room.w, room.d, .1, BULLY.r), out = { x: BULLY.door.x, z: BULLY.door.z - .4 };
  const clear = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .08); for (let i = 1; i <= n; i++) if (blocked(room.boxes, ax + (bx - ax) * i / n, az + (bz - az) * i / n, BULLY.r - .02)) return false; return true; };
  const m = {
    study, result: null, // 'win' | 'lose'
    x: BULLY.corner.x, z: BULLY.corner.z, yaw: .9, v: 0, phase: 'wait', t: BULLY.wait, // wait(구석) → come(다가옴) → home(구석으로) | out(문으로) → gone
    get step() { return `맞힌 문제 ${study.correct}/${BULLY.need}`; },
    answer(input) {
      const r = study.answer(input);
      if (!r.right) m.result = 'lose'; else if (r.passed) m.result = 'win';
      return m.result || 'next';
    },
    leave() { m.phase = m.result === 'win' ? 'out' : 'home'; }, // 대결 창이 닫힘. 승부 전이면 구석에 갔다가 잠시 뒤 다시 옴 (푼 문제 수와 지금 문제는 그대로)
    reset() { // 플레이어가 오락실 밖에 있음: 들어올 때마다 구석에서 시작
      m.x = BULLY.corner.x; m.z = BULLY.corner.z; m.yaw = .9; m.v = 0; m.t = BULLY.wait; m.phase = m.result === 'win' ? 'gone' : 'wait';
    },
    dist: p => Math.hypot(p.x - m.x, p.z - m.z),
    challenges: p => m.phase === 'come' && !m.result && m.dist(p) < BULLY.stop + .1,
    move(dt, p) {
      m.v = 0;
      if (m.phase === 'gone') return;
      if (m.phase === 'wait' && !m.result && (m.t -= dt) <= 0) m.phase = 'come';
      if (m.phase === 'come' && m.dist(p) > BULLY.stop) return walk(dt, p.x, p.z);
      if (m.phase === 'home') { if (m.dist(BULLY.corner) > .06) return walk(dt, BULLY.corner.x, BULLY.corner.z); m.phase = 'wait'; m.t = BULLY.again; }
      if (m.phase === 'out') {
        if (m.z > out.z - .1 && Math.abs(m.x - out.x) < .12) { if (m.z > BULLY.door.z + .6) m.phase = 'gone'; else head(dt, out.x, BULLY.door.z + 1); return; }
        return walk(dt, out.x, out.z);
      }
      turn(dt, p.x, p.z);
    },
  };
  function turn(dt, x, z) { const d = wrap(Math.atan2(x - m.x, z - m.z) - m.yaw); m.yaw += Math.sign(d) * Math.min(Math.abs(d), BULLY.turn * dt); return Math.abs(d); }
  function head(dt, x, z) { // 먼저 돌아서고, 거의 돌았으면 걸음
    if (turn(dt, x, z) > .7) return;
    const d = Math.hypot(x - m.x, z - m.z), s = Math.min(d, BULLY.speed * dt); m.v = BULLY.speed;
    if (d) { m.x += (x - m.x) / d * s; m.z += (z - m.z) / d * s; }
  }
  function walk(dt, x, z) {
    if (clear(m.x, m.z, x, z)) return head(dt, x, z);
    const flow = gridFlow(grid, nearestCell(grid, x, z)); let c = nearestCell(grid, m.x, m.z), to = cellPos(grid, c);
    for (let i = 0; i < 60 && (c = nextCell(grid, flow, c)) >= 0; i++) { const q = cellPos(grid, c); if (!clear(m.x, m.z, ...q)) break; to = q; } // 길에서 곧장 보이는 가장 먼 곳
    head(dt, ...to);
  }
  return m;
}
