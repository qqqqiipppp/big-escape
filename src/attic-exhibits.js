import * as T from 'three';
import { makeRng } from './maze.js';
import { makeBalloonDog, makeRecordPlayer } from './exhibit-models.js';
import { EXHIBIT_QUESTIONS } from './attic-exhibit-quiz.js';
import { makeTriviaQuiz } from './trivia-session.js';
import { makePumpkin, PUMPKIN_RADIUS } from './pumpkin-model.js';
import { CHAGALL_POEM } from './attic-poems.js';
import { makeMonaSafe } from './mona-safe.js';

const PANELS = [
  { id: 'friend', title: '친구의 초상', credit: '구본웅 · 《친구의 초상》 · 1935년', ratio: 621 / 756 },
  { id: 'seogwipo', file: 'seogwipo.png', title: '서귀포의 환상', credit: '이중섭 · 《서귀포의 환상》 · 1951년', ratio: 1276 / 763 },
  { id: 'record', file: 'dangerous.webp', title: '전축', ratio: 1 },
  { id: 'crime', mural: true, ratio: 288 / 321 },
  { id: 'flower', mural: true, ratio: 495 / 421 },
  { id: 'girl', mural: true, ratio: 397 / 371 },
  { id: 'sweep', mural: true, ratio: 629 / 530 },
  { id: 'chagall', title: '나와 마을', credit: '마르크 샤갈 · 《나와 마을》 · 1911년', ratio: 580 / 744, poem: CHAGALL_POEM },
  { id: 'mona-lisa', file: 'mona-lisa.png', title: '모나리자', credit: '레오나르도 다빈치 · 《모나리자》 · 1503~1519년', ratio: 366 / 546, safe: true },
  { id: 'here', title: 'Here', artist: '길버트와 조지', year: '1987년', ratio: 1320 / 1123 },
  { id: 'children-with-fish', file: 'children-with-fish.png', title: '물고기와 노는 세 어린이', artist: '이중섭', year: '1953년', ratio: 600 / 436 },
  { id: 'orchard-family', title: '과수원의 가족과 아이들', artist: '이중섭', year: '1950년대', ratio: 800 / 496 },
  { id: 'family-on-the-road', file: 'family-on-the-road.png', title: '길 떠나는 가족', artist: '이중섭', year: '1954년', ratio: 546 / 255 },
  { id: 'two-acrobats-with-a-dog', title: '개와 함께 있는 두 곡예사', artist: '파블로 피카소', year: '1905년', ratio: 1055 / 1536 },
  { id: 'mask-series-no-26', title: '가면 시리즈 1998 No. 26', artist: '쩡판즈', year: '1998년', ratio: 1320 / 1140 },
  { id: 'the-snail', title: '달팽이', artist: '앙리 마티스', year: '1953년', ratio: 1188 / 1200,
    description: '색칠한 종이를 오려 붙였어요. 네모난 색 조각을 따라가면 달팽이 껍데기처럼 빙 도는 모양이 보여요.' },
  { id: 'inwangjesaekdo', file: 'inwangjesaekdo.png', title: '인왕제색도', artist: '정선', year: '1751년', ratio: 1000 / 571,
    description: '비가 갠 뒤의 인왕산이에요. 짙은 먹으로 그린 바위와 산허리를 감싸는 옅은 안개를 비교해 보세요.' },
  { id: 'pajeokdo', title: '파적도', artist: '김득신', year: '18세기 말~19세기 초', ratio: 769 / 631,
    description: '고양이가 병아리를 물고 달아나자 어미 닭과 사람들이 한꺼번에 움직여요. 마루 아래로 떨어진 물건을 보면 얼마나 급했는지 알 수 있어요.' },
  { id: 'dowon', title: '도원', artist: '이중섭', year: '1953~1954년경', ratio: 800 / 685,
    description: '붉은 복숭아가 열린 나무에 아이들이 매달려 놀고 있어요. 굵은 선으로 굽이굽이 그린 산과 푸른 물도 찾아보세요. 아이들이 자연 속에서 마음껏 노는 곳을 그린 그림이에요.' },
];
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const framedSize = .92 * 1.1; // 기존 복도 명화 액자의 긴 변 0.92m
const loader = new T.TextureLoader();

export function pickExhibitWalls(lv, cells, cell, roomWall, avoid, seed) {
  const random = makeRng((seed ^ 0x41a70) >>> 0);
  const candidates = [];
  for (const index of cells) {
    const cx = index % lv.size, cz = Math.floor(index / lv.size);
    const x = (cx + .5) * cell, z = (cz + .5) * cell;
    const walls = directions.filter(([dx, dz]) => lv.grid[index + dx + dz * lv.size] === 1 &&
      lv.roomOf[index + dx + dz * lv.size] < 0 && !roomWall(cx + dx, cz + dz));
    if (!walls.length || avoid.some(p => Math.hypot(x - p.x, z - p.z) < cell * .75)) continue;
    candidates.push({ index, x, z, wall: walls[Math.floor(random() * walls.length)], rank: random() });
  }
  candidates.sort((a, b) => a.rank - b.rank);
  const chosen = [];
  for (const panel of PANELS) {
    const spot = candidates.find(candidate => !chosen.some(other => Math.hypot(other.x - candidate.x, other.z - candidate.z) < cell * 2)) ||
      candidates.find(candidate => !chosen.some(other => other.index === candidate.index));
    if (spot) chosen.push({ ...spot, panel });
  }
  return chosen;
}

function artPanel(panel, assetRoot) {
  const group = new T.Group();
  group.name = panel.title || panel.id;
  const widthLimit = panel.mural ? 2.86 : framedSize - .1;
  const heightLimit = panel.mural ? 2.66 : framedSize - .1;
  const width = Math.min(widthLimit, heightLimit * panel.ratio);
  const height = width / panel.ratio;
  if (!panel.mural) {
    const wood = new T.MeshLambertMaterial({ color: 0x4a2c21 });
    const brass = new T.MeshLambertMaterial({ color: 0x9b7541 });
    group.add(new T.Mesh(new T.BoxGeometry(width + .10, height + .10, .051), wood));
    const liner = new T.Mesh(new T.BoxGeometry(width + .024, height + .024, .007), brass);
    liner.position.z = .030;
    group.add(liner);
  }
  const map = loader.load(new URL(panel.file || panel.id + '.webp', assetRoot).href);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const painting = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }));
  painting.position.z = panel.mural ? 0 : .035;
  group.add(painting);
  return { group, width, height };
}

// Centre the sculpture between four open corridor tiles. Their centre lines
// remain free for roaming NPCs, even where the corridors cross.
export function pickSculptureSpot(lv, cells, cell, avoid, seed, other, separation = cell * 3) {
  const available = new Set(cells);
  const random = makeRng((seed ^ 0x1ed09) >>> 0);
  const n = lv.size;
  let best;
  for (const i of cells) {
    if (![i+1, i+n, i+n+1].every(j => available.has(j))) continue;
    const x = (i % n + 1) * cell, z = (Math.floor(i/n) + 1) * cell;
    if (other && Math.hypot(x - other.x, z - other.z) < separation) continue;
    const clearance = Math.min(...avoid.map(p => Math.hypot(p.x-x, p.z-z)));
    if (clearance < cell) continue;
    const approaches = [i-1,i+2,i+n-1,i+n+2,i-n,i-n+1,i+2*n,i+2*n+1]
      .filter(j => available.has(j)).length;
    const score = approaches + Math.min(2,clearance/cell) + random();
    if (!best || score > best.score) best = { x,z,score };
  }
  if (!best) return null;
  return { ...best, yaw: (Math.floor(random()*4)+.5)*Math.PI/2 };
}

// 기존 벌룬독의 시드별 위치를 유지한다.
export const pickBalloonSpot = (lv, cells, cell, avoid, seed) =>
  pickSculptureSpot(lv, cells, cell, avoid, seed);

export function addAtticExhibits({ scene, lv, cell, cells, roomWall, avoid, seed }) {
  const assetRoot = new URL('../assets/exhibits/', import.meta.url);
  const displays = pickExhibitWalls(lv, cells, cell, roomWall, avoid, seed);
  const targets = [];
  let record, mona;
  const busy = [...avoid, ...displays];
  const spot = pickBalloonSpot(lv, cells, cell, busy, seed);
  const pumpkinSeed = (seed ^ 0x97a25b) >>> 0;
  const pumpkinSpot = pickSculptureSpot(lv, cells, cell, busy, pumpkinSeed, spot) ||
    pickSculptureSpot(lv, cells, cell, busy, pumpkinSeed, spot, cell * 2);
  for (const { x, z, wall: [dx, dz], panel } of displays) {
    const wallDistance = cell / 2 - .014;
    const { group, width, height } = artPanel(panel, assetRoot);
    const yaw = Math.atan2(-dx, -dz);
    if (panel.safe) {
      const model = makeMonaSafe(group, width + .10, height + .10, seed);
      const cx = Math.floor(x / cell) + dx, cz = Math.floor(z / cell) + dz;
      model.group.position.set(x + dx * cell / 2, 1.55, z + dz * cell / 2);
      model.group.rotation.y = yaw;
      scene.add(model.group);
      const front = { x: x + dx * (cell / 2 - .19), z: z + dz * (cell / 2 - .19) };
      mona = { ...panel, kind: 'monaSafe', model, front, wall: { cx, cz, yaw, height: 1.55 } };
      targets.push(mona);
      continue;
    }
    group.position.set(x + dx * wallDistance, panel.id === 'record' ? 1.48 : 1.55, z + dz * wallDistance);
    group.rotation.y = yaw;
    scene.add(group);
    if (panel.mural) continue;
    let front = { x: x + dx * (wallDistance - .12), z: z + dz * (wallDistance - .12) };
    if (panel.artist) {
      targets.push({ ...panel, kind: panel.description ? 'artStudy' : 'artInfo', front });
      continue;
    }
    if (panel.id === 'record') {
      record = makeRecordPlayer();
      const stereo = record.group;
      stereo.position.set(x + dx * (wallDistance - .31), 0, z + dz * (wallDistance - .31));
      stereo.rotation.y = group.rotation.y;
      scene.add(stereo);
      front = { x: stereo.position.x, z: stereo.position.z };
      for (const offset of [-.25,0,.25]) {
        lv.solids.push({x:front.x+dz*offset,z:front.z-dx*offset,r:.32});
      }
    }
    targets.push({ ...panel, kind: 'exhibit', front, quiz: makeTriviaQuiz(EXHIBIT_QUESTIONS[panel.id]) });
  }
  if (spot) {
    const { x, z, yaw } = spot;
    const dog = makeBalloonDog();
    dog.position.set(x,0,z);
    dog.rotation.y = yaw;
    scene.add(dog);
    for (const s of [-.54,-.27,0,.27,.54,.78]) {
      lv.solids.push({x:x+s*Math.cos(yaw), z:z-s*Math.sin(yaw), r:s===.78?.28:.422});
    }
    targets.push({ id:'balloon', kind:'exhibit', title:'벌룬독',
      credit:'제프 쿤스 · 《벌룬독》 · 1994–2000년', front:{x,z},
      quiz:makeTriviaQuiz(EXHIBIT_QUESTIONS.balloon) });
  }
  if (pumpkinSpot) {
    const { x, z, yaw } = pumpkinSpot;
    const pumpkin = makePumpkin(assetRoot);
    pumpkin.position.set(x, 0, z);
    pumpkin.rotation.y = yaw;
    scene.add(pumpkin);
    lv.solids.push({ x, z, r: PUMPKIN_RADIUS });
    targets.push({ id: 'pumpkin', kind: 'exhibit', title: '호박',
      credit: '쿠사마 야요이 · 《호박》 · 1994년', front: { x, z },
      quiz: makeTriviaQuiz(EXHIBIT_QUESTIONS.pumpkin) });
  }
  return { targets, displays, spot, pumpkinSpot, record, mona, track: new URL('black-or-white.mp3', assetRoot).href };
}
