// 오락실 불량배 '봉구 형': 새로 지은 1988년 동네 형 (뽀글 파마, 옥색·보라 바람막이, 청바지, 풍선껌). 앞이 +z, 키 1.72m
import * as T from 'three';
import { group, add, box, oval, drum, line, pack } from './miniatures.js';

const SKIN = 0xf0b98a, BLUSH = 0xe08f6a, HAIR = 0x3a2018, INK = 0x2a1712, WHITE = 0xfff8ea, MINT = 0x35b5a2, PLUM = 0x6d3f97, CREAM = 0xf6ecd2, DENIM = 0x5f86b8, WASH = 0x7f9fcb, RED = 0xd8402f, STEEL = 0xc3c8cc, GOLD = 0xe0b040;
const lathe = (g, c, x, y, z, pts, sx = 1, sz = 1, seg = 32) => { const m = add(g, new T.LatheGeometry((pts[0][1] > pts.at(-1)[1] ? [...pts].reverse() : pts).map(p => new T.Vector2(...p)), seg), c, x, y, z); m.scale.set(sx, 1, sz); return m; };
const turn = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };

function face(h) {
  const skull = new T.SphereGeometry(1, 44, 34), v = skull.attributes.position; // 한 덩어리 얼굴: 아래로 갈수록 턱이 각지게
  for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i), z = v.getZ(i), k = Math.max(0, -y), jaw = Math.sin(Math.min(1, k / .8) * Math.PI) * .13 + k * k * .2; v.setXYZ(i, x * (.178 + jaw * .115), .003 + y * (y < 0 ? .2 : .204), z * (.178 + jaw * .1) + k * .014); }
  skull.computeVertexNormals(); add(h, skull, SKIN);
  oval(h, SKIN, 0, -.17, .085, .058, .034, .05, 20);
  for (const s of [-1, 1]) {
    oval(h, SKIN, s * .178, -.03, .006, .03, .048, .026, 18); oval(h, BLUSH, s * .188, -.03, .024, .012, .027, .008);
    const e = group(h, s * .07, .004, .163); e.rotation.y = s * .33;
    oval(e, INK, 0, 0, 0, .042, .029, .012, 22); oval(e, WHITE, 0, -.003, .004, .038, .024, .012, 22); oval(e, 0x5a3420, -s * .006, -.002, .013, .017, .019, .006, 18); oval(e, INK, -s * .006, -.002, .017, .009, .011, .004, 14); oval(e, WHITE, -s * .012, .006, .02, .004, .004, .002);
    oval(e, SKIN, 0, .019, .009, .046, .016, .015, 22).rotation.z = -s * .16; line(e, INK, .0038, [-.043, .008 + s * .006, .012], [0, .009, .022], [.043, .008 - s * .006, .012]); // 졸린 듯 내려온 눈꺼풀
    line(e, HAIR, .0105, [-s * .046, .034, .012], [-s * .008, .046, .02], [s * .044, .06, .004]); pack(e);
    oval(h, BLUSH, s * .118, -.07, .132, .027, .017, .012).rotation.y = s * .75;
  }
  oval(h, SKIN, 0, -.042, .178, .026, .03, .032, 20); oval(h, SKIN, 0, -.008, .172, .015, .036, .018, 16); for (const s of [-1, 1]) oval(h, SKIN, s * .02, -.052, .176, .014, .014, .016);
  line(h, 0x9c4634, .0055, [-.05, -.112, .156], [-.012, -.12, .172], [.03, -.114, .168], [.062, -.098, .148]); line(h, 0xc9805c, .003, [-.02, -.143, .164], [.004, -.146, .166], [.026, -.142, .163]);
  const band = group(h, .106, -.038, .1545); band.rotation.set(0, .62, .5); box(band, 0xe7c79a, 0, 0, .004, .058, .02, .006); box(band, 0xf6e3bf, 0, 0, .0075, .02, .018, .003); for (let i = 0; i < 6; i++) oval(band, 0xb98f5c, (i < 3 ? -.02 : .02) + (i % 3 - 1) * .004, (i % 3 - 1) * .005, .0074, .0012, .0012, .001, 6); pack(band); // 볼의 반창고
  // 뽀글 파마: 겹겹이 말린 컬
  oval(h, HAIR, 0, .085, -.04, .205, .17, .19, 28);
  let k = 0; const curl = (x, y, z, r) => { const g = new T.TorusGeometry(r * .62, r * .5, 7, 12); turn(add(h, g, k++ % 4 ? HAIR : 0x54301f, x, y, z), Math.sin(k * 1.7) * .9, k * 2.4, Math.cos(k) * .8); };
  for (let j = 0; j < 7; j++) { const a = -.42 + j * .33, n = Math.round(17 * Math.cos(a - .12)) + 3; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + j * .4, x = Math.sin(t) * Math.cos(a), z = Math.cos(t) * Math.cos(a), y = Math.sin(a); if (z > .3 && y < .52) continue; curl(x * .222, .085 + y * .19, -.035 + z * .205, .038 + (k * 7 % 5) * .003); } }
  for (let i = -3; i <= 3; i++) { curl(i * .049, .152 - Math.abs(i) * .006, .163 - i * i * .009, .035); if (i > -3) curl(i * .05 - .025, .19 - Math.abs(i) * .008, .138 - i * i * .008, .04); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) curl(s * .186, -.02 - i * .042, -.04 - i * .02, .03 - i * .002);
  // 머리에 걸친 잠자리 선글라스
  const g = group(h, 0, .232, .142); g.rotation.x = -.72; for (const s of [-1, 1]) { const lens = oval(g, 0x1f1a2e, s * .066, 0, .004, .054, .043, .011, 24); lens.rotation.z = s * .18; oval(g, 0x8a6ab5, s * .054, .014, .0125, .02, .008, .003).rotation.z = s * .3; const f = add(g, new T.TorusGeometry(.052, .006, 8, 30), GOLD, s * .066, 0, .003); f.scale.y = .82; f.rotation.z = s * .18; line(g, GOLD, .005, [s * .118, .012, 0], [s * .168, .01, -.05], [s * .186, .004, -.13]); } line(g, GOLD, .005, [-.018, .012, .006], [0, .02, .01], [.018, .012, .006]); pack(g);
  pack(h);
}
function hand(a, s, pose) { // 손목 끝이 원점, 손가락은 -y
  oval(a, SKIN, 0, -.052, .004, .043, .052, .027, 20);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0195, L = [.034, .042, .04, .03][i]; const f = group(a, x, -.09, .004); f.rotation.x = pose === 'fist' ? -1.5 : pose === 'flat' ? -.12 : -.5; oval(f, SKIN, 0, -L * .5, 0, .0115, L * .62, .0125, 12); const t = group(f, 0, -L, 0); t.rotation.x = pose === 'fist' ? -1.5 : pose === 'flat' ? -.1 : -.6; oval(t, SKIN, 0, -.012, 0, .0105, .02, .0115, 12); pack(t); pack(f); }
  const th = group(a, -s * .038, -.04, .012); th.rotation.set(-.4, 0, -s * (pose === 'flat' ? .9 : .4)); oval(th, SKIN, 0, -.024, 0, .0135, .034, .0145, 12); pack(th); pack(a);
}
function arm(p, s) {
  const up = group(p, s * .218, 1.372, 0), low = group(up, 0, -.268, 0), h = group(low, 0, -.262, .004);
  lathe(up, MINT, 0, 0, 0, [[0, .075], [.05, .068], [.084, .03], [.092, -.03], [.086, -.12], [.082, -.2], [.076, -.27], [.03, -.3], [0, -.305]], 1, 1.02, 26); lathe(up, PLUM, 0, 0, 0, [[0, .0785], [.05, .0715], [.086, .032], [.0945, -.03], [.089, -.095], [.082, -.098]], 1, 1.02, 26); lathe(up, WHITE, 0, 0, 0, [[.082, -.094], [.0905, -.096], [.0895, -.118], [.08, -.12]], 1, 1.02, 26);
  oval(low, MINT, 0, 0, 0, .078, .064, .08, 22); lathe(low, MINT, 0, 0, 0, [[.076, .01], [.082, -.04], [.08, -.09], [.084, -.13], [.077, -.17], [.081, -.2], [.066, -.232], [.05, -.234]], 1, 1, 24); lathe(low, PLUM, 0, 0, 0, [[.05, -.226], [.058, -.228], [.06, -.25], [.056, -.27], [.044, -.272]], 1, 1, 24); for (let i = 0; i < 18; i++) box(low, 0x573178, Math.cos(i * .349) * .0595, -.25, Math.sin(i * .349) * .0595, .004, .038, .004); drum(low, SKIN, 0, -.262, 0, .033, .05, .031);
  if (s > 0) { drum(h, 0x25282d, 0, -.006, 0, .0365, .02, .0365, 22); const w = box(h, 0x25282d, .035, -.006, 0, .014, .034, .04); void w; box(h, 0xb7d6a4, .0425, -.006, 0, .003, .02, .028); } // 전자시계
  pack(up); pack(low); return { up, low, h };
}
function leg(p, s) {
  const up = group(p, s * .096, .845, 0), low = group(up, 0, -.385, 0);
  lathe(up, DENIM, 0, 0, 0, [[0, .06], [.09, .055], [.112, 0], [.118, -.08], [.108, -.2], [.092, -.33], [.084, -.4], [.03, -.425], [0, -.43]], .98, 1.1, 28); // 통 넓은 허벅지 → 좁은 발목
  lathe(low, DENIM, 0, 0, 0, [[.083, .02], [.086, -.04], [.084, -.14], [.07, -.25], [.061, -.315]], .98, 1.08, 26); lathe(low, 0xdfe8ee, 0, 0, 0, [[.056, -.302], [.0675, -.302], [.068, -.336], [.057, -.338]], .98, 1.08, 26); // 접은 밑단
  for (const [g, y, w, h] of [[up, -.17, .05, .12], [low, -.08, .038, .09]]) oval(g, WASH, 0, y, g === up ? .094 : .064, w, h, .027, 24); line(up, 0xd9a24a, .0022, [s * .112, .02, 0], [s * .114, -.12, 0], [s * .09, -.36, 0]);
  // 하얀 농구화
  const f = group(low, 0, -.385, .022); lathe(f, WHITE, 0, 0, -.028, [[.04, .085], [.056, .082], [.06, .03], [.066, 0], [.062, -.04]], 1, 1.12, 24); oval(f, WHITE, 0, -.022, .052, .06, .046, .108, 26); oval(f, CREAM, 0, -.03, .13, .053, .032, .048, 22); box(f, RED, 0, .05, -.092, .05, .07, .012); drum(f, RED, 0, .046, -.028, .0615, .014, .063, 24).scale.z = 1.12; for (const q of [-1, 1]) line(f, RED, .0075, [q * .058, -.03, -.05], [q * .062, .002, .02], [q * .052, -.02, .09]);
  for (let i = 0; i < 5; i++) { box(f, 0xe9e4d6, 0, .052 - i * .014, .036 + i * .017, .05, .0065, .008).rotation.x = -.7; } box(f, WHITE, 0, .075, .032, .046, .05, .012).rotation.x = -.2; for (const [z, L] of [[.03, .19]]) { oval(f, 0xf1eadb, 0, -.062, z, .0665, .018, .147, 28); oval(f, RED, 0, -.064, z, .0675, .005, .149, 28); void L; } pack(f); pack(up); pack(low); return { up, low, f };
}
export function makeBully() {
  const root = group(); root.name = 'Bully'; const p = group(root), hips = group(p), torso = group(p), head = group(torso, 0, 1.585, .012);
  face(head); drum(torso, SKIN, 0, 1.43, 0, .056, .12, .066, 22); oval(torso, SKIN, 0, 1.385, .012, .1, .05, .07, 22);
  lathe(hips, DENIM, 0, 0, 0, [[0, .775], [.09, .78], [.158, .815], [.183, .875], [.177, .95], [.165, 1.0]], 1, .74, 36); lathe(hips, 0x2a1d18, 0, 0, 0, [[.163, .974], [.175, .974], [.175, 1.008], [.163, 1.008]], 1, .75, 36); box(hips, GOLD, 0, .991, .134, .062, .044, .012); box(hips, 0x2a1d18, 0, .991, .1385, .036, .02, .008); for (const s of [-1, 1]) { line(hips, 0xd9a24a, .0022, [s * .05, .968, .127], [s * .09, .93, .125], [s * .15, .915, .092]); box(hips, DENIM, s * .1, .991, .115, .014, .05, .012).rotation.y = s * .5; }
  line(hips, STEEL, .0048, [.148, .985, .085], [.198, .88, .1], [.205, .83, .02], [.175, .95, -.07]); for (let i = 0; i < 7; i++) oval(hips, STEEL, .165 + .042 * Math.sin(i / 6 * 3.1), .965 - .13 * Math.sin(i / 6 * 3.1), .09 - i * .024, .008, .011, .008, 8); // 지갑 사슬
  // 줄무늬 셔츠와 앞을 연 바람막이
  const R = [[.158, .985], [.162, 1.05], [.176, 1.15], [.19, 1.25], [.186, 1.33], [.14, 1.405], [.062, 1.43]]; for (let i = 0; i < 11; i++) { const y0 = .985 + i * .04, y1 = y0 + .041, at = y => { for (let j = 1; j < R.length; j++) if (y <= R[j][1]) { const [a, b] = [R[j - 1], R[j]], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return .062; }; lathe(torso, i % 2 ? RED : CREAM, 0, 0, 0, [[at(y0), y0], [at(y1), y1]], 1, .72, 36); }
  const shell = (c, pts, a0, a1) => { const g = new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 40, a0, a1 - a0), m = add(torso, g, c); m.scale.z = .8; const inner = add(torso, g.clone(), c); inner.scale.set(.985, 1, .79); const ix = inner.geometry.index; for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, t); } const n = inner.geometry.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; };
  const A = .5, B = Math.PI * 2 - .5; shell(PLUM, [[.206, 1.245], [.219, 1.29], [.216, 1.35], [.17, 1.42], [.085, 1.452]], A * .82, B + A * .18); shell(WHITE, [[.2035, 1.215], [.2085, 1.248]], A * .9, B + A * .1); shell(MINT, [[.19, .985], [.203, 1.0], [.198, 1.05], [.197, 1.12], [.204, 1.217]], A, B); shell(PLUM, [[.176, .935], [.187, .94], [.189, .985], [.176, .99]], A, B); // 색을 나눈 등판·허리 고무단
  for (const s of [-1, 1]) { line(torso, 0xe9edf0, .0062, [s * .093, .94, .134], [s * .097, 1.08, .141], [s * .098, 1.22, .147], [s * .082, 1.34, .142], [s * .058, 1.43, .098]); const c = group(torso, s * .062, 1.462, .03); c.rotation.set(-.16, s * .72, s * .2); const f = add(c, new T.BoxGeometry(.092, .088, .016, 4, 4, 1), PLUM); const v = f.geometry.attributes.position; for (let i = 0; i < v.count; i++) { v.setZ(i, v.getZ(i) + (v.getX(i) ** 2) * -5 + Math.max(0, v.getY(i)) * .22); } f.geometry.computeVertexNormals(); box(c, WHITE, 0, .04, .014, .09, .01, .012); pack(c); // 세운 깃
    line(torso, 0x8b57b8, .005, [s * .15, 1.0, .122], [s * .172, 1.06, .1], [s * .184, 1.11, .078]); box(torso, 0xe9edf0, s * .184, 1.106, .083, .006, .02, .006); }
  const col = lathe(torso, PLUM, 0, 0, 0, [[.084, 1.44], [.098, 1.475], [.104, 1.512], [.096, 1.512], [.078, 1.45]], 1, .92, 30); void col; const badge = group(torso, .128, 1.292, .137); badge.rotation.y = .62; oval(badge, GOLD, 0, 0, 0, .024, .024, .006, 20); oval(badge, RED, 0, 0, .003, .0185, .0185, .005, 18); for (const q of [-1, 1]) oval(badge, WHITE, q * .006, .005, .008, .0028, .004, .001, 8); line(badge, WHITE, .0015, [-.009, -.003, .0085], [0, -.009, .0085], [.009, -.003, .0085]); pack(badge);
  const bg = group(torso, 0, 1.31, -.171); bg.rotation.x = .06; for (let i = 0; i < 2; i++) box(bg, i ? WHITE : MINT, 0, -.012 + i * .03, -.006, .19 - i * .05, .014, .006); pack(bg);
  pack(hips); pack(torso);
  const L = arm(torso, -1), Rr = arm(torso, 1), lg = leg(p, -1), rg = leg(p, 1); hand(L.h, -1, 'fist'); hand(Rr.h, 1, 'flat');
  // 손바닥 위로 튕기는 동전 · 풍선껌
  const coin = group(root); drum(coin, STEEL, 0, 0, 0, .02, .005, .02, 24); drum(coin, 0x8f959b, 0, .0028, 0, .013, .001, .013, 20); pack(coin);
  const gum = add(head, new T.SphereGeometry(1, 24, 18), new T.MeshPhongMaterial({ color: 0xff8db4, shininess: 70, specular: 0xffffff, transparent: true, opacity: .9 }), -.004, -.118, .175);
  let t = 0; const at = new T.Vector3();
  function pose(dt) {
    t += dt; const b = Math.sin(t * 2.1), toss = (t * .62) % 1, air = Math.max(0, Math.min(1, toss / .62)), h = 4 * air * (1 - air);
    p.position.set(.022 + .006 * Math.sin(t * .9), -.012 + b * .003, 0); hips.rotation.z = -.055; torso.rotation.set(-.045 + b * .008, -.1, .05); // 짝다리
    lg.up.rotation.set(.03, -.12, -.075); lg.low.rotation.set(.03, 0, .03); lg.f.rotation.set(-.05, -.1, .05); rg.up.rotation.set(-.27, .3, .14); rg.low.rotation.x = .33; rg.f.rotation.set(-.06 + .11 * Math.max(0, Math.sin(t * 6.5)), .12, -.12); // 발끝 까딱
    L.up.rotation.set(.32, 0, -.62); L.low.rotation.set(-1.28, 0, .95); L.h.rotation.set(.2, .5, .1); Rr.up.rotation.set(-.28 - .05 * h, 0, .2); Rr.low.rotation.set(-1.32 + .14 * h, -.25, .12); Rr.h.rotation.set(-.15, Math.PI * .92, 0); // 한 손은 허리, 한 손은 동전
    head.rotation.set(.05 + .1 * h * -.6, -.16 + .12 * Math.sin(t * .7), .07); root.updateMatrixWorld(true); at.set(0, -.062, -.034); Rr.h.localToWorld(at); root.worldToLocal(at); coin.position.set(at.x, at.y + .012 + h * .3, at.z); coin.rotation.x = air < 1 ? air * 19 : 0;
    const g = (t * .21) % 1, r = g < .7 ? .012 + .05 * (g / .7) ** 1.4 : g < .73 ? .066 : .009; gum.scale.setScalar(r); gum.position.z = .166 + r * .85;
  }
  pose(0); root.tick = (dt, target) => { pose(dt); if (target) root.rotation.y = Math.atan2(target.x - root.position.x, target.z - root.position.z); };
  return root;
}
