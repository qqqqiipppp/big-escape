// 달고나 뽑기 규칙 (화면과 무관, node 테스트로 검증): 닫힌 모양을 손을 떼지 않고 한 바퀴 따라 그리기
// 좌표는 모양 반지름 1 기준, y는 아래쪽이 +
export const N = 240; // 모양 둘레를 같은 간격으로 나눈 점 수
const WINDOW = 9; // 지금 자리에서 앞뒤로 살피는 점 수 (건너뛰기·맞은편 선으로 옮겨 타기 방지)
export const SHAPES = { star: '별', heart: '하트', umbrella: '우산', moon: '초승달' };

const arc = (cx, cy, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const curve = (a, c, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]); });
const START = { star: .05, heart: .15, umbrella: 0, moon: .3 }; // 시작 자리(둘레 비율): 뾰족한 끝이 아니라 완만한 곳
const outlines = {
  star: () => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1; return [r * Math.cos(a), r * Math.sin(a) + .06]; }),
  heart: () => Array.from({ length: 90 }, (_, i) => { const t = i / 90 * Math.PI * 2; return [16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 - .1]; }),
  umbrella: () => [
    ...arc(0, 0, .95, -Math.PI / 2, 0), ...curve([.95, 0], [.75, -.2], [.53, 0]), ...curve([.53, 0], [.32, -.2], [.11, 0]),
    ...arc(-.21, .6, .32, 0, Math.PI), ...arc(-.42, .6, .11, Math.PI, Math.PI * 2, 8), ...arc(-.21, .6, .1, Math.PI, 0, 12),
    ...curve([-.11, 0], [-.32, -.2], [-.53, 0]), ...curve([-.53, 0], [-.75, -.2], [-.95, 0]), ...arc(0, 0, .95, -Math.PI, -Math.PI / 2),
  ],
  moon: () => { const o = arc(-.05, 0, .95, -.95, -2 * Math.PI + .95, 60), [x0, y0] = o.at(-1), [x1, y1] = o[0]; // 바깥 호 → 안쪽 호
    const cx = .52, r = Math.hypot(x0 - cx, y0), a = Math.atan2(y0, x0 - cx), b = Math.atan2(y1, x1 - cx) + 2 * Math.PI; return [...o, ...arc(cx, 0, r, a, b, 40)]; },
};
export function outline(name) {
  const p = outlines[name](), seg = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); });
  const step = seg.reduce((s, v) => s + v, 0) / N, out = [];
  for (let i = 0, k = 0, at = 0; i < N; i++) {
    const want = i * step;
    while (at + seg[k] < want - 1e-9) at += seg[k++];
    const a = p[k], b = p[(k + 1) % p.length], t = seg[k] ? (want - at) / seg[k] : 0;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  const k = Math.round(START[name] * N);
  return [...out.slice(k), ...out.slice(0, k)];
}
export const nearStart = (pts, x, y, r) => Math.hypot(pts[0][0] - x, pts[0][1] - y) <= r;

// tol: 홈에서 벗어나도 되는 거리. s: 시작점에서 나아간 점 수, dir: 처음 움직인 방향(어느 쪽이든 됨)
export const makeTrace = (pts, tol) => ({ pts, tol, s: 0, best: 0, dir: 0, at: pts[0], done: null });
function put(t, x, y) {
  let near = Infinity, s = t.s;
  const lo = t.dir ? Math.max(-4, t.s - WINDOW) : -WINDOW, hi = t.s + WINDOW;
  for (let i = lo; i <= hi; i++) {
    const p = t.pts[(((t.dir || 1) * i) % N + N) % N], d = Math.hypot(p[0] - x, p[1] - y);
    if (d < near) { near = d; s = i; }
  }
  if (near > t.tol) return void (t.done = 'crack');
  if (!t.dir && Math.abs(s) >= 5) { t.dir = Math.sign(s); s = Math.abs(s); }
  if (t.dir) { t.s = s; t.best = Math.max(t.best, s); if (s >= N - 2) t.done = 'win'; }
}
export function feed(t, x, y) { // 빠르게 그어도 사이를 잘게 나눠 검사
  const [ax, ay] = t.at, n = Math.max(1, Math.ceil(Math.hypot(x - ax, y - ay) / (t.tol / 4)));
  for (let i = 1; i <= n && !t.done; i++) put(t, ax + (x - ax) * i / n, ay + (y - ay) * i / n);
  t.at = [x, y];
  return t.done;
}
export const lift = t => (t.done ||= 'lift'); // 다 그리기 전에 손을 뗌
