// 달고나 좌판 · 공중전화 부스 · 주판 (앞면이 +z)
import * as T from 'three';
import { mat, part, cyl, paint, woodTex, contact, bakeStatic } from '../art/kit.js';
import { outline } from './dalgona.js';

const lam = (c, map) => mat('lam', c, map), wood = c => lam(0xffffff, woodTex(c));
const DARK = 0x2b2624, STEEL = 0xb9bbb6;
function sign(id, w, h, draw) { // 글씨판 한 장 (512 정사각 그림을 비율에 맞춰 늘려 씀)
  const map = paint(id, (c, r, S) => { c.save(); c.scale(1, w / h); draw(c, S, S * h / w); c.restore(); }, { grain: 7 });
  return new T.Mesh(new T.PlaneGeometry(w, h), lam(0xffffff, map));
}
const type = (c, text, x, y, px, fill, max) => { c.font = `900 ${px}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(text, x, y, max); };

// ---------- 달고나 좌판 ----------
const candyTex = name => paint('candy-' + name, (c, r, S) => {
  c.fillStyle = '#dd9331'; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 240; i++) { c.fillStyle = i % 2 ? '#a9611e66' : '#ffd98a66'; c.beginPath(); c.arc(r() * S, r() * S, 1 + r() * 5, 0, 7); c.fill(); }
  c.beginPath(); outline(name).forEach(([x, y]) => c.lineTo(S / 2 + x * S * .29, S / 2 + y * S * .29)); c.closePath();
  c.lineJoin = 'round'; c.lineWidth = 34; c.strokeStyle = '#ffe2a0'; c.stroke(); c.lineWidth = 22; c.strokeStyle = '#8a4a0e'; c.stroke();
}, { size: 256 });
function candy(g, name, x, y, z, tilt = 0, yaw = 0) {
  const a = new T.Group(); a.position.set(x, y, z); a.rotation.set(tilt, yaw, 0, 'YXZ'); g.add(a);
  cyl(a, lam(0xc5761f), .066, .068, .009, 0, 0, 0, 28);
  const f = new T.Mesh(new T.CircleGeometry(.064, 28), lam(0xffffff, candyTex(name))); f.rotation.x = -Math.PI / 2; f.position.y = .0052; a.add(f);
}
export function makeDalgonaStand() {
  const g = new T.Group(), top = wood(0xb67a43), leg = wood(0x8a5730);
  contact(g, 1.5, 1, 0, 0, 0, .7);
  for (const x of [-.56, .56]) for (const z of [-.2, .2]) part(g, leg, .06, .6, .06, x, .3, z);
  for (let i = 0; i < 4; i++) part(g, top, 1.28, .035, .13, 0, .615, -.2 + i * .134);
  part(g, leg, 1.12, .05, .04, 0, .16, -.2); part(g, leg, 1.12, .05, .04, 0, .16, .2);
  // 앞 천: 빨강·크림 줄무늬 + 글씨판
  const cloth = paint('dalgona-cloth', (c, r, S) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff0cf' : '#cf3f2e'; c.fillRect(i * S / 16, 0, S / 16, S); } c.fillStyle = '#0001'; for (let y = 0; y < S; y += 4) c.fillRect(0, y, S, 1); });
  const drape = new T.PlaneGeometry(1.3, .36, 48, 4), v = drape.attributes.position;
  for (let i = 0; i < v.count; i++) { const k = (.18 - v.getY(i)) / .36; v.setZ(i, .02 * k * Math.sin(v.getX(i) * 29)); if (k > .99) v.setY(i, -.18 - .025 * Math.abs(Math.sin(v.getX(i) * 14.5))); }
  drape.computeVertexNormals();
  const skirt = new T.Mesh(drape, lam(0xffffff, cloth)); skirt.position.set(0, .455, .275); g.add(skirt);
  const s = sign('dalgona-sign', .78, .235, (c, w, h) => { c.fillStyle = '#ffd257'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a2417'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); type(c, '달고나 뽑기', w / 2, h * .54, 82, '#7a2417', 440); });
  part(g, lam(0x7a2417), .81, .265, .016, 0, .45, .305); s.position.set(0, .45, .3145); g.add(s);
  // 연탄 화덕 + 국자에 끓는 설탕
  const st = new T.Group(); st.position.set(-.4, .635, -.02); g.add(st);
  cyl(st, lam(0x6d6a66), .115, .125, .19, 0, .095, 0, 24); cyl(st, lam(DARK), .122, .122, .02, 0, .19, 0, 24); cyl(st, mat('glow', 0xff6a2a), .08, .08, .006, 0, .202, 0, 20);
  part(st, lam(DARK), .07, .05, .01, 0, .05, .122);
  for (let i = 0; i < 3; i++) { const a = i * 2.09; part(st, lam(DARK), .05, .025, .014, Math.cos(a) * .09, .215, Math.sin(a) * .09); }
  const bowl = new T.Mesh(new T.SphereGeometry(.075, 20, 10, 0, 7, Math.PI / 2, Math.PI / 2), mat('metal', STEEL)); bowl.scale.y = .7; bowl.position.set(0, .275, 0); st.add(bowl);
  const syrup = new T.Mesh(new T.SphereGeometry(.069, 20, 8, 0, 7, 0, Math.PI / 2), mat('plastic', 0xd07d1d)); syrup.scale.y = .3; syrup.position.set(0, .272, 0); st.add(syrup);
  cyl(st, mat('metal', STEEL), .008, .008, .24, .17, .32, .06, 8, [.35, 0, -1.1]);
  // 양은 쟁반에 완성된 달고나, 설탕 통, 누름판, 모양 틀
  const tray = new T.Group(); tray.position.set(.13, .637, .05); g.add(tray);
  part(tray, mat('metal', 0xd0d0c8), .56, .012, .3, 0, .006, 0); for (const q of [-1, 1]) { part(tray, mat('metal', STEEL), .56, .022, .012, 0, .011, q * .15); part(tray, mat('metal', STEEL), .012, .022, .3, q * .28, .011, 0); }
  [['star', -.19, .07], ['heart', -.04, .075], ['umbrella', .11, .07], ['moon', -.115, -.07], ['star', .035, -.068], ['heart', .185, -.06]].forEach(([n, x, z], i) => candy(tray, n, x, .018, z, 0, i * .4 - .8));
  const jar = new T.Group(); jar.position.set(.53, .632, -.1); g.add(jar);
  cyl(jar, lam(0xfffaf0), .06, .06, .12, 0, .06, 0, 20); cyl(jar, mat('glass', 0xd8f0f0), .068, .068, .17, 0, .085, 0, 20); cyl(jar, mat('plastic', 0xd2392c), .07, .07, .025, 0, .18, 0, 20);
  const press = new T.Group(); press.position.set(-.17, .634, -.13); g.add(press);
  cyl(press, mat('metal', STEEL), .075, .075, .01, 0, .005, 0, 24); cyl(press, wood(0x7a4a28), .018, .022, .06, 0, .04, 0, 12);
  // 뒤쪽 진열대: 세워 둔 큰 달고나
  part(g, leg, 1.1, .03, .05, .04, .7, -.24); ['umbrella', 'star', 'heart', 'moon', 'umbrella', 'star'].forEach((n, i) => candy(g, n, -.2 + i * .15, .785, -.215, 1.35));
  // 파라솔
  const pole = [.6, -.33]; cyl(g, mat('metal', 0xe7e4da), .02, .02, 2.25, pole[0], 1.125, pole[1], 12); cyl(g, lam(0x8b8a84), .17, .2, .08, pole[0], .04, pole[1], 20);
  const n = 16, R = 1.12, pos = [[], []];
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
    const at = (k, a) => { const q = k / 4, b = a / n * Math.PI * 2; return [Math.cos(b) * R * q, .42 * (1 - q ** 1.7), Math.sin(b) * R * q]; };
    const A = at(j, i), B = at(j + 1, i), C = at(j + 1, i + 1), D = at(j, i + 1); pos[i % 2].push(...A, ...C, ...B, ...A, ...D, ...C);
    if (j === 3) { const E = [B[0], B[1] - .1, B[2]], F = [C[0], C[1] - .1, C[2]], M = [(E[0] + F[0]) / 2, E[1] - .05, (E[2] + F[2]) / 2]; pos[i % 2].push(...B, ...C, ...E, ...C, ...F, ...E, ...E, ...F, ...M); }
  }
  const shade = new T.Group(); shade.position.set(pole[0] - .28, 1.86, pole[1] + .3); shade.rotation.set(.1, 0, .1); g.add(shade);
  pos.forEach((p, i) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); shade.add(new T.Mesh(q, new T.MeshLambertMaterial({ color: [0xd8402f, 0xfff1d4][i], side: T.DoubleSide, emissive: [0x3a0d08, 0x3a3226][i] }))); });
  const knob = new T.Mesh(new T.SphereGeometry(.035, 12, 8), lam(0xd8402f)); knob.position.y = .44; shade.add(knob);
  // 낮은 의자 둘
  for (const [x, z, c] of [[-.34, .62, 0x2f8f86], [.3, .66, 0xe0a030]]) { cyl(g, mat('plastic', c), .13, .13, .03, x, .24, z, 20); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78; cyl(g, mat('plastic', c), .014, .018, .24, x + Math.cos(a) * .09, .12, z + Math.sin(a) * .09, 8); } }
  bakeStatic(g, o => o.material?.transparent && !o.material.map);
  return g;
}

// ---------- 공중전화 ----------
export function makePhoneBooth() {
  const g = new T.Group(), jade = lam(0x2e9c87), deep = lam(0x1f6f63), W = 1.0, H = 2.3, glass = mat('glass', 0xcfeee8), q = W / 2 - .035;
  contact(g, 1.2, 1.2, 0, 0, 0, .8);
  part(g, lam(0x9b9a92), W + .1, .07, W + .1, 0, .035, 0, .02);
  for (const x of [-q, q]) for (const z of [-q, q]) part(g, jade, .07, H, .07, x, H / 2, z, .015);
  for (const s of [-1, 1]) for (const [y, h] of [[.12, .1], [.78, .05], [H - .12, .16]]) part(g, jade, .045, h, W - .1, s * q, y, 0);
  for (const [y, h] of [[.12, .1], [.78, .05], [H - .12, .16]]) part(g, jade, W - .1, h, .045, 0, y, -q);
  for (const s of [-1, 1]) { part(g, deep, .02, .56, W - .13, s * q, .46, 0); part(g, glass, .012, 1.32, W - .13, s * q, 1.47, 0); }
  part(g, deep, W - .13, .56, .02, 0, .46, -q); part(g, glass, W - .13, 1.32, .012, 0, 1.47, -q);
  part(g, jade, W - .1, .16, .045, 0, H - .12, q);
  // 둥근 지붕과 표지
  part(g, deep, W + .14, .05, W + .14, 0, H + .01, 0, .02); part(g, lam(0xf5efdc), W + .06, .2, W + .06, 0, H + .13, 0, .05); part(g, jade, W + .12, .05, W + .12, 0, H + .25, 0, .02);
  for (let i = 0; i < 4; i++) {
    const s = sign('phone-sign', .98, .17, (c, w, h) => { c.fillStyle = '#f5efdc'; c.fillRect(0, 0, w, h); type(c, '공중전화', w / 2, h * .54, 72, '#1b5f55', 330);
      for (const x of [58, w - 58]) { c.fillStyle = '#e0702c'; c.beginPath(); c.arc(x, h / 2, 34, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(x, h / 2 + 12, 19, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); } });
    const a = new T.Group(); a.rotation.y = i * Math.PI / 2; s.position.set(0, H + .13, W / 2 + .035); a.add(s); g.add(a);
  }
  // 선반과 주황색 전화기
  part(g, lam(0xd9d4c4), W - .14, .04, .34, 0, .98, -.28, .015);
  const p = new T.Group(); p.position.set(0, 1.0, -.29); g.add(p);
  const orange = new T.MeshPhongMaterial({ color: 0xec7a2c, emissive: 0x4a1f06, shininess: 40 }), shade = new T.MeshPhongMaterial({ color: 0xc05a1c, emissive: 0x2e1204 }); // 부스 안이 그늘져서 조금 밝게
  part(p, orange, .34, .42, .2, -.02, .21, 0, .035); part(p, shade, .36, .035, .22, -.02, .018, 0, .012);
  part(p, orange, .3, .05, .16, -.02, .44, -.01, .02); cyl(p, mat('metal', STEEL), .016, .016, .03, .06, .47, .02, 10);
  part(p, mat('metal', 0x595651), .05, .008, .02, .06, .487, .02); // 동전 구멍
  const face = sign('phone-face', .27, .3, (c, w, h) => {
    c.fillStyle = '#ec7a2c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f7f0dd'; c.beginPath(); c.arc(w / 2, h * .47, 178, 0, 7); c.fill();
    c.fillStyle = '#e9e2cf'; c.beginPath(); c.arc(w / 2, h * .47, 172, 0, 7); c.fill();
    for (let i = 0; i < 10; i++) { const a = -.95 - i * .52, x = w / 2 + Math.cos(a) * 124, y = h * .47 + Math.sin(a) * 124; c.fillStyle = '#7b7568'; c.beginPath(); c.arc(x, y, 31, 0, 7); c.fill(); c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(x + 2, y + 3, 26, 0, 7); c.fill(); type(c, String((i + 1) % 10), x + 2, y + 5, 34, '#2b2624'); }
    c.fillStyle = '#c9c1aa'; c.beginPath(); c.arc(w / 2, h * .47, 66, 0, 7); c.fill(); type(c, '119', w / 2, h * .45, 44, '#b32b1e'); type(c, '화재·구급', w / 2, h * .53, 22, '#4a4238');
    c.fillStyle = '#8f8a7c'; c.fillRect(w / 2 + 120, h * .47 + 92, 46, 12); type(c, '10원  두 개', w / 2, h * .93, 44, '#fff6df');
  }); face.material = new T.MeshLambertMaterial({ map: face.material.map, emissive: 0xffffff, emissiveMap: face.material.map, emissiveIntensity: .28 }); face.position.set(-.02, .23, .1015); p.add(face);
  const hook = new T.Group(); hook.position.set(-.235, .22, .03); p.add(hook); // 수화기는 왼쪽에 걸림
  part(hook, shade, .05, .3, .06, 0, 0, 0, .02); for (const s of [-1, 1]) part(hook, shade, .075, .075, .095, .005, s * .145, .015, .025);
  const cord = Array.from({ length: 90 }, (_, i) => { const t = i / 89; return new T.Vector3(-.235 + t * .1 + Math.cos(i * .95) * .011, .062 - Math.sin(t * Math.PI) * .035, .06 + Math.sin(t * Math.PI) * .07 + Math.sin(i * .95) * .011); });
  p.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cord), 180, .0045, 5), lam(DARK)));
  part(p, mat('metal', STEEL), .12, .05, .03, .06, .055, .105, .01);
  // 전화번호부
  const book = new T.Group(); book.position.set(.34, 1.0, -.27); book.rotation.y = -.2; g.add(book);
  part(book, lam(0xf6d24a), .17, .075, .24, 0, .038, 0); part(book, lam(0xf4efdf), .162, .06, .242, .006, .038, 0);
  const cover = sign('phone-book', .15, .2, (c, w, h) => { c.fillStyle = '#f6d24a'; c.fillRect(0, 0, w, h); type(c, '전화', w / 2, h * .26, 150, '#23406a'); type(c, '번호부', w / 2, h * .5, 140, '#23406a', 440); type(c, '1988', w / 2, h * .8, 120, '#a7331f'); });
  cover.rotation.x = -Math.PI / 2; cover.position.y = .0765; book.add(cover);
  bakeStatic(g, o => o.material?.transparent);
  return g;
}

// ---------- 주판 (책상 위, 폭 0.46m) ----------
export function makeAbacus() {
  const g = new T.Group(), frame = wood(0x5d3419), bead = lam(0xb5733a), dot = lam(0xf6ead0), W = .46, D = .17, n = 13;
  contact(g, W, D, 0, 0, 0, .8);
  for (const s of [-1, 1]) { part(g, frame, W, .032, .016, 0, .016, s * (D / 2 - .008)); part(g, frame, .016, .032, D, s * (W / 2 - .008), .016, 0); }
  part(g, frame, W - .03, .024, .009, 0, .016, -.031); part(g, lam(0x3b2212), W - .02, .004, D - .02, 0, .003, 0);
  const shape = new T.LatheGeometry([[.003, -.008], [.0145, -.0012], [.0145, .0012], [.003, .008]].map(p => new T.Vector2(...p)), 14);
  const num = [0, 1, 9, 8, 8, 0, 0, 5, 2, 7, 0, 0, 0]; // 1988이 놓여 있음
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * .033; cyl(g, lam(0xd9b27c), .0022, .0022, D - .02, x, .017, 0, 6, [Math.PI / 2, 0, 0]);
    if (i % 3 === 1) cyl(g, dot, .0028, .0028, .003, x, .0285, -.031, 8);
    const put = z => { const b = new T.Mesh(shape, bead); b.rotation.x = Math.PI / 2; b.position.set(x, .018, z); g.add(b); };
    put(num[i] >= 5 ? -.045 : -.066); for (let k = 0; k < 4; k++) put(k < num[i] % 5 ? -.018 + k * .0165 : .068 - (3 - k) * .0165);
  }
  g.scale.setScalar(1.2);
  bakeStatic(g, o => o.material?.transparent);
  return g;
}
