// 오락실 불량배 '봉구 형': 새로 지은 1988년 동네 형 (뽀글 파마, 청자켓, 부츠컷 청바지, 풍선껌). 앞이 +z, 키 1.8m
import * as T from 'three';
import { group, add, box, oval, drum, line, pack } from './miniatures.js';

const SKIN = 0xf0b98a, BLUSH = 0xe08f6a, HAIR = 0x3a2018, INK = 0x2a1712, WHITE = 0xfff8ea, CREAM = 0xe6dcc4, DENIM = 0x46597a, JACKET = 0x6a84a3, SEAM = 0x587191, STITCH = 0xc09355, WASH = 0x5d7192, RED = 0xa04a3d, STEEL = 0xc3c8cc, GOLD = 0xb8954a;
const lathe = (g, c, x, y, z, pts, sx = 1, sz = 1, seg = 32) => { const m = add(g, new T.LatheGeometry((pts[0][1] > pts.at(-1)[1] ? [...pts].reverse() : pts).map(p => new T.Vector2(...p)), seg), c, x, y, z); m.scale.set(sx, 1, sz); return m; };
const turn = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };

// 얼굴 윤곽: [높이, 반너비, 앞면 z, 뒷면 z] — 정수리 → 이마 → 광대 → 턱 모서리 → 턱 끝
const FORM = [[.212, .012, .0, -.03], [.2, .072, .06, -.098], [.17, .115, .11, -.142], [.12, .142, .146, -.168], [.075, .15, .16, -.176], [.045, .152, .163, -.176], [.012, .152, .15, -.173], [-.025, .156, .153, -.165], [-.06, .153, .157, -.148], [-.09, .144, .16, -.124], [-.114, .135, .166, -.1], [-.148, .119, .154, -.062], [-.175, .1, .16, -.024], [-.2, .076, .165, .022], [-.222, .05, .156, .066], [-.234, .012, .128, .1]];
const form = y => { y = Math.max(-.234, Math.min(.212, y)); let i = 1; while (y < FORM[i][0]) i++; const q = k => FORM[Math.max(0, Math.min(FORM.length - 1, k))], [a, b, c, d] = [q(i - 2), q(i - 1), q(i), q(i + 1)], t = (b[0] - y) / (b[0] - c[0]); return [1, 2, 3].map(k => { const m = (c[k] - a[k]) / 2, n = (d[k] - b[k]) / 2; return (2 * t ** 3 - 3 * t * t + 1) * b[k] + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * c[k] + (t ** 3 - t * t) * n; }); };
const E = 2.35, surf = (x, y) => { const [w, f, b] = form(y), c = (f + b) / 2 + (f - b) * .08; return c + (f - c) * Math.max(0, 1 - Math.abs(x / w) ** E) ** (1 / E); }; // 얼굴 겉면의 z

function face(h) {
  const n = 46, rows = 44, P = [], I = [];
  for (let j = 0; j <= rows; j++) { const y = -.011 + .223 * Math.cos(j / rows * Math.PI), [w, f, b] = form(y), c = (f + b) / 2 + (f - b) * .08; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), k = v => Math.sign(v) * Math.abs(v) ** (2 / E); P.push(w * k(S), y, c + (C > 0 ? f - c : c - b) * k(C)); if (i && j) { const q = j * (n + 1) + i, u = q - n - 1; I.push(u - 1, q - 1, u, u, q - 1, q); } } }
  const skull = new T.BufferGeometry(); skull.setAttribute('position', new T.Float32BufferAttribute(P, 3)); skull.setIndex(I); skull.computeVertexNormals(); { const N = skull.attributes.normal, v = new T.Vector3(), q = new T.Vector3(); for (let j = 0; j <= rows; j++) { const a = j * (n + 1), b = a + n; v.fromBufferAttribute(N, a).add(q.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
  add(h, skull, SKIN);
  for (const s of [-1, 1]) {
    oval(h, SKIN, s * .16, -.022, -.018, .02, .045, .028, 20); oval(h, BLUSH, s * .17, -.022, -.002, .009, .025, .01);
    const e = group(h, s * .064, .012, surf(.064, .012) - .004); e.rotation.y = s * .24; e.scale.setScalar(.9);
    oval(e, INK, 0, 0, 0, .042, .029, .012, 22); oval(e, WHITE, 0, -.003, .004, .038, .024, .012, 22); oval(e, 0x5a3420, -s * .006, -.002, .013, .017, .019, .006, 18); oval(e, INK, -s * .006, -.002, .017, .009, .011, .004, 14); oval(e, WHITE, -s * .012, .006, .02, .004, .004, .002);
    oval(e, SKIN, 0, .019, .009, .046, .016, .015, 22).rotation.z = -s * .16; line(e, INK, .0038, [-.043, .008 + s * .006, .012], [0, .009, .022], [.043, .008 - s * .006, .012]); // 졸린 듯 내려온 눈꺼풀
    line(e, HAIR, .0105, [-s * .046, .034, .012], [-s * .008, .046, .02], [s * .044, .06, .004]); pack(e);
oval(h, 0xe6a67c, s * .098, -.055, surf(.098, -.055) - .004, .026, .014, .007).rotation.y = s * .62;
  }
  const nose = new T.LatheGeometry([[0, .058], [.0085, .046], [.0105, .02], [.013, 0], [.019, -.02], [.0195, -.031], [.012, -.041], [0, -.043]].reverse().map(q => new T.Vector2(...q)), 20), nv = nose.attributes.position; for (let i = 0; i < nv.count; i++) { const y = nv.getY(i); nv.setZ(i, nv.getZ(i) * 1.1 + Math.max(0, .05 - y) * .3); } nose.computeVertexNormals(); add(h, nose, SKIN, 0, -.022, .15); // 콧대에서 콧방울까지 한 덩어리
  for (const s of [-1, 1]) { oval(h, SKIN, s * .0165, -.054, .167, .0105, .0105, .013, 16); oval(h, 0x8a5136, s * .0085, -.0635, .176, .0045, .0025, .005, 10); }
  const lip = (y, pts, c, w) => line(h, c, w, ...pts.map(([x, d]) => [x, y + d, surf(x, y + d) + .0015])); lip(-.112, [[-.044, .002], [-.016, -.002], [.02, 0], [.05, .012]], 0x8f4032, .0042); lip(-.122, [[-.026, .001], [0, -.002], [.028, .002]], 0xc98264, .0045); lip(-.138, [[-.02, 0], [.004, -.002], [.024, .001]], 0xd49a70, .0022);
  const band = group(h, .092, -.035, surf(.092, -.035) + .001); band.rotation.set(0, .5, .5); band.scale.setScalar(.85); box(band, 0xe7c79a, 0, 0, .004, .058, .02, .006); box(band, 0xf6e3bf, 0, 0, .0075, .02, .018, .003); for (let i = 0; i < 6; i++) oval(band, 0xb98f5c, (i < 3 ? -.02 : .02) + (i % 3 - 1) * .004, (i % 3 - 1) * .005, .0074, .0012, .0012, .001, 6); pack(band); // 볼의 반창고
  // 뽀글 파마: 겹겹이 말린 컬
  oval(h, HAIR, 0, .085, -.042, .182, .168, .183, 28);
  let k = 0; const curl = (x, y, z, r) => { const g = new T.TorusGeometry(r * .62, r * .5, 7, 12); turn(add(h, g, k++ % 4 ? HAIR : 0x54301f, x, y, z), Math.sin(k * 1.7) * .9, k * 2.4, Math.cos(k) * .8); };
  for (let j = 0; j < 7; j++) { const a = -.42 + j * .33, n = Math.round(17 * Math.cos(a - .12)) + 3; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + j * .4, x = Math.sin(t) * Math.cos(a), z = Math.cos(t) * Math.cos(a), y = Math.sin(a); if (z > .3 && y < .52) continue; curl(x * .2, .085 + y * .185, -.038 + z * .198, .038 + (k * 7 % 5) * .003); } }
  for (let i = -3; i <= 3; i++) { curl(i * .044, .15 - Math.abs(i) * .005, .143 - i * i * .009, .033); if (i > -3) curl(i * .045 - .0225, .185 - Math.abs(i) * .008, .122 - i * i * .008, .038); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) curl(s * .163, -.02 - i * .038, -.062 - i * .016, .028 - i * .002);
  pack(h);
}
function hand(a, s, pose) { // 손목 끝이 원점, 손가락은 -y
  oval(a, SKIN, 0, -.052, .004, .043, .052, .027, 20);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0195, L = [.034, .042, .04, .03][i]; const f = group(a, x, -.09, .004); f.rotation.x = pose === 'fist' ? -1.5 : pose === 'flat' ? -.12 : -.5; oval(f, SKIN, 0, -L * .5, 0, .0115, L * .62, .0125, 12); const t = group(f, 0, -L, 0); t.rotation.x = pose === 'fist' ? -1.5 : pose === 'flat' ? -.1 : -.6; oval(t, SKIN, 0, -.012, 0, .0105, .02, .0115, 12); pack(t); pack(f); }
  const th = group(a, -s * .038, -.04, .012); th.rotation.set(-.4, 0, -s * (pose === 'flat' ? .9 : .4)); oval(th, SKIN, 0, -.024, 0, .0135, .034, .0145, 12); pack(th); pack(a);
}
function arm(p, s) {
  const up = group(p, s * .218, 1.372, 0), low = group(up, 0, -.268, 0), h = group(low, 0, -.262, .004);
  lathe(up, JACKET, 0, 0, 0, [[0, .0785], [.05, .0715], [.086, .031], [.093, -.03], [.087, -.12], [.082, -.2], [.076, -.27], [.03, -.3], [0, -.305]], 1, 1.02, 28);
  oval(low, JACKET, 0, 0, 0, .078, .064, .08, 22); lathe(low, JACKET, 0, 0, 0, [[.076, .01], [.081, -.04], [.079, -.1], [.075, -.16], [.069, -.215], [.05, -.217]], 1, 1, 26);
  lathe(low, SEAM, 0, 0, 0, [[.05, -.205], [.0705, -.207], [.0695, -.262], [.05, -.264]], 1, 1, 26); for (const y of [-.212, -.257]) { const q = add(low, new T.TorusGeometry(.0702, .0016, 5, 30), STITCH, 0, y, 0); q.rotation.x = Math.PI / 2; } oval(low, GOLD, s * .05, -.235, .049, .0085, .0085, .006, 12); // 소매 단추
  line(up, STITCH, .0018, [0, .0, -.0965], [0, -.12, -.09], [0, -.26, -.079]);
  if (s > 0) { drum(h, 0x25282d, 0, -.006, 0, .0365, .02, .0365, 22); const w = box(h, 0x25282d, .035, -.006, 0, .014, .034, .04); void w; box(h, 0xb7d6a4, .0425, -.006, 0, .003, .02, .028); } // 전자시계
  pack(up); pack(low); return { up, low, h };
}
function leg(p, s) {
  const up = group(p, s * .096, .845, 0), low = group(up, 0, -.385, 0);
  lathe(up, DENIM, 0, 0, 0, [[0, .06], [.09, .055], [.11, 0], [.113, -.08], [.101, -.2], [.086, -.33], [.079, -.4], [.03, -.425], [0, -.43]], .98, 1.08, 30);
  lathe(low, DENIM, 0, 0, 0, [[.05, .055], [.0745, .03], [.0795, -.02], [.0775, -.1], [.08, -.18], [.092, -.27], [.109, -.365], [.113, -.4], [.1, -.402], [.085, -.3]], .97, 1.09, 32); const hem = add(low, new T.TorusGeometry(.1115, .0018, 5, 36), STITCH, 0, -.383, 0); hem.rotation.x = Math.PI / 2; hem.scale.set(.97, 1.09, 1);
  oval(up, WASH, 0, -.17, .088, .046, .13, .027, 24); line(up, STITCH, .002, [s * .109, .02, 0], [s * .1115, -.12, 0], [s * .083, -.36, 0]); line(low, STITCH, .002, [s * .0785, -.02, 0], [s * .0775, -.13, 0], [s * .0905, -.27, 0], [s * .11, -.38, 0]);
  // 하얀 농구화
  const f = group(low, 0, -.385, .022); lathe(f, WHITE, 0, 0, -.028, [[.04, .085], [.056, .082], [.06, .03], [.066, 0], [.062, -.04]], 1, 1.12, 24); oval(f, WHITE, 0, -.022, .052, .06, .046, .108, 26); oval(f, CREAM, 0, -.03, .13, .053, .032, .048, 22); box(f, RED, 0, .05, -.092, .05, .07, .012); drum(f, RED, 0, .046, -.028, .0615, .014, .063, 24).scale.z = 1.12; for (const q of [-1, 1]) line(f, RED, .0075, [q * .058, -.03, -.05], [q * .062, .002, .02], [q * .052, -.02, .09]);
  for (let i = 0; i < 5; i++) { box(f, 0xe9e4d6, 0, .052 - i * .014, .036 + i * .017, .05, .0065, .008).rotation.x = -.7; } box(f, WHITE, 0, .075, .032, .046, .05, .012).rotation.x = -.2; for (const [z, L] of [[.03, .19]]) { oval(f, 0xf1eadb, 0, -.062, z, .0665, .018, .147, 28); oval(f, RED, 0, -.064, z, .0675, .005, .149, 28); void L; } pack(f); pack(up); pack(low); return { up, low, f };
}
export function makeBully() {
  const root = group(); root.name = 'Bully'; const p = group(root), hips = group(p), torso = group(p), head = group(torso, 0, 1.715, .012); head.scale.setScalar(.94);
  face(head); lathe(torso, SKIN, 0, 0, .004, [[.105, 1.395], [.08, 1.425], [.062, 1.455], [.055, 1.5], [.057, 1.6]], 1, .96, 28); for (const s of [-1, 1]) line(torso, 0xe8b080, .0022, [s * .042, 1.53, .037], [s * .03, 1.48, .049], [s * .014, 1.432, .07]); // 목 · 옅은 힘줄
  lathe(hips, DENIM, 0, 0, 0, [[0, .775], [.09, .78], [.158, .815], [.183, .875], [.177, .95], [.165, 1.0]], 1, .74, 36); lathe(hips, 0x2a1d18, 0, 0, 0, [[.163, .974], [.175, .974], [.175, 1.008], [.163, 1.008]], 1, .75, 36); box(hips, GOLD, 0, .991, .134, .062, .044, .012); box(hips, 0x2a1d18, 0, .991, .1385, .036, .02, .008); for (const s of [-1, 1]) { line(hips, 0xd9a24a, .0022, [s * .05, .968, .127], [s * .09, .93, .125], [s * .15, .915, .092]); box(hips, DENIM, s * .1, .991, .115, .014, .05, .012).rotation.y = s * .5; }
  line(hips, STEEL, .0048, [.148, .985, .085], [.198, .88, .1], [.205, .83, .02], [.175, .95, -.07]); for (let i = 0; i < 7; i++) oval(hips, STEEL, .165 + .042 * Math.sin(i / 6 * 3.1), .965 - .13 * Math.sin(i / 6 * 3.1), .09 - i * .024, .008, .011, .008, 8); // 지갑 사슬
  // 줄무늬 셔츠와 앞을 연 바람막이
  const R = [[.158, .985], [.162, 1.05], [.176, 1.15], [.19, 1.25], [.186, 1.33], [.14, 1.405], [.062, 1.43]]; for (let i = 0; i < 11; i++) { const y0 = .985 + i * .04, y1 = y0 + .041, at = y => { for (let j = 1; j < R.length; j++) if (y <= R[j][1]) { const [a, b] = [R[j - 1], R[j]], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return .062; }; lathe(torso, i % 2 ? RED : CREAM, 0, 0, 0, [[at(y0), y0], [at(y1), y1]], 1, .72, 36); }
  const shell = (c, pts, a0, a1) => { const g = new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 40, a0, a1 - a0), m = add(torso, g, c); m.scale.z = .8; const inner = add(torso, g.clone(), c); inner.scale.set(.985, 1, .79); const ix = inner.geometry.index; for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, t); } const n = inner.geometry.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; };
  const J = [[.19, .985], [.203, 1.0], [.199, 1.06], [.199, 1.14], [.207, 1.22], [.217, 1.29], [.214, 1.35], [.17, 1.42], [.085, 1.452]], A = .47, B = Math.PI * 2 - A; shell(JACKET, J, A, B); shell(SEAM, [[.178, .93], [.193, .934], [.194, .99], [.178, .994]], A, B); // 청자켓 몸판 · 허리단
  const on = (a, y, o = .002) => { let q = J[0][0]; for (let i = 1; i < J.length; i++) if (y <= J[i][1]) { const [u, v] = [J[i - 1], J[i]], t = Math.max(0, (y - u[1]) / (v[1] - u[1])); q = u[0] + (v[0] - u[0]) * t; break; } return [(q + o) * Math.sin(a), y, (q + o) * Math.cos(a) * .8]; }, sew = (...p) => line(torso, STITCH, .0017, ...p.map(([a, y]) => on(a, y)));
  sew(...Array.from({ length: 15 }, (_, i) => [1.75 + i * .199, 1.31])); sew(...Array.from({ length: 24 }, (_, i) => [A + .06 + i * .227, 1.0])); // 등판 이음선 · 허리 박음질
  for (const q of [-1, 1]) sew([Math.PI + q * .42, 1.31], [Math.PI + q * .37, 1.16], [Math.PI + q * .3, 1.0]);
  for (const s of [-1, 1]) {
    line(torso, SEAM, .0085, ...[.94, 1.0, 1.1, 1.2, 1.3, 1.36, 1.41].map(y => on(s * (A + .01), Math.max(.985, y), y < .985 ? -.006 : -.003).map((v, k) => k === 1 ? y : v))); sew([s * .6, 1.0], [s * .6, 1.1], [s * .59, 1.2], [s * .57, 1.3], [s * .54, 1.37]);
    for (let i = 0; i < 6; i++) { const [x, y, z] = on(s * .535, 1.35 - i * .068, .003); oval(torso, GOLD, x, y, z, .0085, .0085, .005, 12).rotation.y = s * .535; } // 놋쇠 단추
    sew(...Array.from({ length: 7 }, (_, i) => [s * (.6 + i * .14), 1.3]));
    const f = group(torso, ...on(s * .83, 1.288, .002)); f.rotation.set(.04, s * .72, 0, 'YXZ'); f.scale.set(.86, .9, 1); const sh = new T.Shape(); [[-.036, 0], [.036, 0], [.036, -.03], [0, -.047], [-.036, -.03]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); add(f, new T.ExtrudeGeometry(sh, { depth: .007, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1 }), SEAM, 0, 0, -.003); line(f, STITCH, .0014, [-.031, -.027, .0065], [0, -.041, .0065], [.031, -.027, .0065]); oval(f, GOLD, 0, -.03, .008, .0065, .0065, .004, 12); pack(f); // 가슴 주머니
    sew([s * .72, 1.24], [s * .75, 1.12], [s * .8, 1.0]); sew([s * 1.08, 1.24], [s * 1.02, 1.12], [s * .96, 1.0]);
    const c = group(torso, ...on(s * .7, 1.402, .012)); c.rotation.set(-.62, s * .56, s * .1, 'YXZ'); const k = new T.Shape(); [[-s * .052, .05], [s * .058, .05], [s * .07, -.008], [s * .012, -.05], [-s * .03, -.03]].forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); add(c, new T.ExtrudeGeometry(k, { depth: .009, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }), SEAM, 0, 0, 0); for (const q of [[[.064, -.004], [.014, -.043]], [[.009, -.043], [-.026, -.026]], [[-.031, -.02], [-.048, .04]]]) line(c, STITCH, .0014, ...q.map(([x, y]) => [s * x, y, .0128])); pack(c); // 접은 깃
  }
  shell(SEAM, [[.088, 1.432], [.118, 1.44], [.112, 1.474], [.092, 1.48]], 1.0, Math.PI * 2 - 1.0); // 뒷깃 (앞은 트임)
  const badge = group(torso, ...on(.86, 1.2, .003)); badge.rotation.y = .76; oval(badge, GOLD, 0, 0, 0, .02, .02, .005, 20); oval(badge, RED, 0, 0, .003, .0155, .0155, .004, 18); for (const q of [-1, 1]) oval(badge, WHITE, q * .005, .004, .007, .0024, .0034, .001, 8); line(badge, WHITE, .0013, [-.0075, -.0025, .0072], [0, -.0075, .0072], [.0075, -.0025, .0072]); pack(badge);

  pack(hips); pack(torso);
  const L = arm(torso, -1), Rr = arm(torso, 1), lg = leg(p, -1), rg = leg(p, 1); hand(L.h, -1, 'fist'); hand(Rr.h, 1, 'flat');
  // 손바닥 위로 튕기는 동전 · 풍선껌
  const coin = group(root); drum(coin, STEEL, 0, 0, 0, .02, .005, .02, 24); drum(coin, 0x8f959b, 0, .0028, 0, .013, .001, .013, 20); pack(coin);
  const gum = add(head, new T.SphereGeometry(1, 24, 18), new T.MeshPhongMaterial({ color: 0xe59ab0, shininess: 70, specular: 0xffffff, transparent: true, opacity: .9 }), -.004, -.114, .16);
  let t = 0, walk = 0, step = 0; const WAIST = new T.Vector3(0, .98, 0), at = new T.Vector3();
  const mix = (o, x, y, z) => { const r = o.rotation; r.set(r.x + (x - r.x) * walk, r.y + (y - r.y) * walk, r.z + (z - r.z) * walk); };
  function stride() { // 걷기: 보폭과 속도를 맞춰 발이 미끄러지지 않게, 디딘 발이 바닥에 닿게
    const s = Math.sin(step), c = Math.cos(step); let reach = 0;
    for (const [l, k, S, C] of [[lg, -1, s, c], [rg, 1, -s, -c]]) {
      const u = -.42 * S - .04, n = .08 + .85 * Math.max(0, C); reach = Math.max(reach, .385 * (Math.cos(u) + Math.cos(u + n)));
      mix(l.up, u, k * .06, k * .02); mix(l.low, n, 0, 0); mix(l.f, -(u + n) * .75, k * .06, 0);
    }
    p.position.x += (.02 * c - p.position.x) * walk; p.position.y += (reach - .77 - p.position.y) * walk;
    mix(torso, .05, .1 * s, .02 * c); torso.position.copy(WAIST).applyEuler(torso.rotation).negate().add(WAIST);
    mix(L.up, .5 * s, 0, -.16); mix(L.low, -.5, 0, .05); mix(L.h, 0, .3, 0);
  }
  function pose(dt) {
    t += dt; const b = Math.sin(t * 2.1), toss = (t * .62) % 1, air = Math.max(0, Math.min(1, toss / .62)), h = 4 * air * (1 - air);
    p.position.set(.022 + .006 * Math.sin(t * .9), -.012 + b * .003, 0); torso.rotation.set(-.03 + b * .008, -.1, .025); torso.position.copy(WAIST).applyEuler(torso.rotation).negate().add(WAIST); // 허리를 축으로 기울임
    lg.up.rotation.set(-.02, -.14, -.07); lg.low.rotation.set(.04, 0, .03); lg.f.rotation.set(-.02, -.1, .04); rg.up.rotation.set(-.15, .22, .09); rg.low.rotation.x = .2; rg.f.rotation.set(-.05 + .11 * Math.max(0, Math.sin(t * 6.5)), .12, -.12); // 발끝 까딱
    L.up.rotation.set(.32, 0, -.62); L.low.rotation.set(-1.28, 0, .95); L.h.rotation.set(.2, .5, .1); Rr.up.rotation.set(-.28 - .05 * h, 0, .2); Rr.low.rotation.set(-1.32 + .14 * h, -.25, .12); Rr.h.rotation.set(-.15, Math.PI * .92, 0); // 한 손은 허리, 한 손은 동전
    if (walk > .001) stride();
    head.rotation.set(.05 + .1 * h * -.6, -.16 + .12 * Math.sin(t * .7), .07); root.updateMatrixWorld(true); at.set(0, -.062, -.034); Rr.h.localToWorld(at); root.worldToLocal(at); coin.position.set(at.x, at.y + .012 + h * .3, at.z); coin.rotation.x = air < 1 ? air * 19 : 0;
    const g = .5 - .5 * Math.cos(t * Math.PI * 2 / 2.6), r = .01 + .062 * g; gum.scale.setScalar(r); gum.position.z = .158 + r * .85; gum.material.opacity = .96 - .22 * g; // 2.6초마다 부풀었다 작아짐: 커질수록 얇고 비침
  }
  pose(0); root.tick = (dt, v = 0) => { walk += ((v ? 1 : 0) - walk) * Math.min(1, dt * 9); step += v * dt * 4.6; pose(dt); };
  return root;
}
