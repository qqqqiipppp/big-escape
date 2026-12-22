// 구포 상회 쌀포대: 새 쌀포대 둘, 입구를 말아 내린 포대, 되에 담은 쌀. 교과 두 문제를 맞히면 보상 한 번
import * as T from 'three';
import { mat, part, paint, woodTex, contact, bakeStatic } from '../art/kit.js';
import { makeRng } from '../maze.js';

const weave = (c, S) => {
  c.fillStyle = '#eee6cf'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 8) {
    c.fillStyle = '#8c784c24'; c.fillRect(i, 0, 2, S); c.fillRect(0, i, S, 2);
    c.fillStyle = '#ffffff50'; c.fillRect(i + 4, 0, 2, S); c.fillRect(0, i + 4, S, 2);
  }
};
// 벼 이삭: 휘어진 줄기에 낟알
function ear(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, .75);
  c.strokeStyle = '#5f7c2c'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 150); c.quadraticCurveTo(2, 10, 74, -52); c.stroke();
  for (let i = 0; i < 9; i++) {
    const t = .3 + i * .085, px = 4 * t * (1 - t) + 74 * t * t, py = 150 * (1 - t) ** 2 + 20 * t * (1 - t) - 52 * t * t;
    for (const side of [-1, 1]) {
      c.fillStyle = side > 0 ? '#d99a22' : '#efb93c'; c.beginPath();
      c.ellipse(px + side * 14, py - 5, 8, 19, side * .62 + t * .6, 0, 7); c.fill();
    }
  }
  c.restore();
}
// 왼쪽 절반이 앞면, 오른쪽 절반이 뒷면
const sackTex = () => paint('rice-sack', (c, r, S) => {
  weave(c, S); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const x of [0, 512]) {
    c.fillStyle = '#2f7048'; c.fillRect(x + 48, 0, 16, S); c.fillRect(x + 448, 0, 16, S);
    c.fillStyle = '#c4402e'; c.fillRect(x + 70, 0, 6, S); c.fillRect(x + 436, 0, 6, S);
  }
  const text = (t, y, px, fill, w) => { c.font = `900 ${px}px sans-serif`; c.fillStyle = fill; c.fillText(t, 256, y, w); };
  c.fillStyle = '#2f7048'; c.fillRect(96, 208, 320, 82); text('구포 상회', 251, 58, '#fff6d8', 290);
  c.fillStyle = '#c4402e'; c.beginPath(); c.arc(256, 475, 145, 0, 7); c.fill();
  c.strokeStyle = '#eee6cf'; c.lineWidth = 7; c.beginPath(); c.arc(256, 475, 129, 0, 7); c.stroke();
  text('쌀', 482, 190, '#fff6d8', 220);
  text('일반미', 690, 84, '#243f63', 250); text('20kg', 780, 66, '#243f63', 200);
  ear(c, 262, 868, 1.1); ear(c, 250, 868, -1.1);
}, { size: 1024, grain: 12 });
const plainTex = () => paint('rice-weave', (c, r, S) => weave(c, S), { grain: 12 });
const riceTex = () => paint('rice-grain', (c, r, S) => {
  c.fillStyle = '#d8cdb0'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = ['#fffdf2', '#f6efda', '#ece2c6'][i % 3]; c.beginPath();
    c.ellipse(r() * S, r() * S, 4.2, 9.5, r() * 3.15, 0, 7); c.fill();
  }
}, { grain: 6 });

// 가로 단면(둥근 네모)을 높이별로 이은 천 자루. rows: [높이, 반너비, 반두께]
function loft(rows, seed, wrinkle = .006) {
  const n = 40, pos = [], uv = [], idx = [], rnd = makeRng(seed), ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  const top = rows.at(-1)[0];
  rows.forEach(([y, a, b], j) => {
    for (let i = 0; i <= n; i++) {
      const t = Math.PI - i / n * Math.PI * 2, C = Math.cos(t), S = Math.sin(t); // 왼쪽에서 앞(+z)을 지나 한 바퀴
      const k = 1 + wrinkle / Math.max(a, .05) * (Math.sin(5 * t + ph[0] + y * 9) + .7 * Math.sin(9 * t + ph[1] - y * 17) + .6 * Math.sin(y * 31 + ph[2]));
      const x = Math.sign(C) * Math.abs(C) ** .72 * a * k, z = Math.sign(S) * Math.abs(S) ** .72 * b * k;
      pos.push(x, y, z);
      uv.push(i <= n / 2 ? .25 + x / a / k * .25 : .75 - x / a / k * .25, y / top);
      if (j && i) { const q = j * (n + 1) + i, p = q - n - 1; idx.push(p - 1, p, q, p - 1, q, q - 1); }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const FULL = [[0, .13, .07], [.012, .165, .105], [.05, .182, .128], [.13, .188, .138], [.23, .186, .137], [.33, .183, .13], [.42, .18, .115], [.49, .178, .09], [.54, .178, .058], [.575, .18, .026], [.6, .182, .009], [.655, .184, .006]];
const OPEN = [[0, .13, .11], [.012, .165, .145], [.05, .183, .165], [.13, .19, .172], [.24, .187, .168], [.33, .18, .16]];
function heap(g, a, b, h, x, y, z) { // 소복한 쌀
  const s = new T.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), p = s.attributes.position, u = s.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * a * 3.2, p.getZ(i) * b * 3.2);
  const m = new T.Mesh(s, mat('lam', 0xffffff, riceTex())); m.scale.set(a, h, b); m.position.set(x, y, z); g.add(m); return m;
}

export function makeRice() {
  const g = new T.Group(), wood = mat('lam', 0xffffff, woodTex(0xb98146)), print = mat('lam', 0xffffff, sackTex());
  contact(g, .8, .8, 0, 0, 0, .8);
  for (const [x, z, yaw, seed] of [[-.19, -.2, -.2, 5], [.19, -.215, -.06, 8]]) {
    const s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = yaw; g.add(s);
    s.add(new T.Mesh(loft(FULL, seed), print));
    for (let i = 0; i < 11; i++) part(s, mat('lam', 0xb23a2c), .02, .005, .018, -.15 + i * .03, .612, 0); // 봉한 실
  }
  // 입구를 말아 내린 포대
  const open = new T.Group(); open.position.set(.18, 0, .17); g.add(open);
  const cloth = mat('lam', 0xffffff, plainTex());
  open.add(new T.Mesh(loft(OPEN, 3), cloth));
  for (const [y, k] of [[.335, 1], [.31, 1.05]]) {
    const ring = new T.Mesh(new T.TorusGeometry(1, .12, 8, 36), cloth);
    ring.rotation.x = Math.PI / 2; ring.scale.set(.172 * k, .152 * k, .19); ring.position.y = y; open.add(ring);
  }
  heap(open, .165, .146, .085, 0, .325, 0);
  // 되: 네모난 나무 그릇에 담은 쌀
  const box = new T.Group(); box.position.set(-.2, 0, .2); box.rotation.y = -.3; g.add(box);
  part(box, mat('lam', 0xffffff, woodTex(0x8a5a34)), .27, .17, .25, 0, .085, 0);
  for (const s of [-1, 1]) {
    part(box, wood, .2, .13, .016, 0, .235, s * .092);
    part(box, wood, .016, .13, .168, s * .092, .235, 0);
  }
  part(box, wood, .17, .012, .17, 0, .18, 0);
  heap(box, .083, .083, .05, 0, .275, 0);
  part(box, mat('lam', 0xffffff, riceTex()), .168, .01, .168, 0, .27, 0);
  bakeStatic(g, o => o.material?.transparent);
  return g;
}
