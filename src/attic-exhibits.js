import * as T from 'three';
import { makeRng } from './maze.js';
import { makeBalloonDog } from './exhibit-models.js';
import { EXHIBIT_QUESTIONS } from './attic-exhibit-quiz.js';
import { makeTriviaQuiz } from './trivia-session.js';
import { makePumpkin, PUMPKIN_RADIUS } from './pumpkin-model.js';
import { CHAGALL_POEM } from './attic-poems.js';
import { makeMonaSafe } from './mona-safe.js';
import { displayPieta, pickPietaSpot } from './pieta-exhibit.js';
import { loadArtworkTexture, waitForArtworkTextures } from './artwork-textures.js';

const PANELS = [
  { id: 'friend', title: '친구의 초상', artist: '구본웅', year: '1935년', ratio: 621 / 756,
    description: '구본웅의 친구인 시인 이상을 그린 것으로 알려져 있어요. 어두운 모자와 배경 사이에서 얼굴과 붉은 입술, 파이프가 어떻게 눈에 띄는지 살펴보세요.' },
  { id: 'seogwipo', file: 'seogwipo.png', title: '서귀포의 환상', artist: '이중섭', year: '1951년', ratio: 1276 / 763,
    description: '황금빛 땅과 푸른 바다 사이에서 아이들과 하얀 새가 어울려 놀아요. 새 등에 탄 아이와 화면 곳곳에 놓인 귤을 찾아보세요.' },
  { id: 'dangerous', title: 'Dangerous 앨범 커버', artist: '마크 라이든', year: '1991년', ratio: 1,
    description: '화면 위쪽에 마이클 잭슨의 두 눈이 보이고, 그 주변에는 동물과 장식이 가득해요. 좌우의 장식에서 닮은 점과 다른 점을 찾아보세요.' },
  { id: 'crime', mural: true, ratio: 288 / 321 },
  { id: 'flower', mural: true, ratio: 495 / 421 },
  { id: 'girl', mural: true, ratio: 397 / 371 },
  { id: 'sweep', mural: true, ratio: 613 / 510 },
  { id: 'chagall', title: '나와 마을', artist: '마르크 샤갈', year: '1911년', ratio: 580 / 744, poem: CHAGALL_POEM,
    description: '초록 얼굴의 사람과 하얀 소가 마주 보고 있어요. 거꾸로 그려진 사람과 소의 얼굴 안에 담긴 작은 장면을 찾아보세요. 샤갈은 고향의 풍경을 기억과 상상으로 그렸어요.' },
  { id: 'mona-lisa', file: 'mona-lisa.png', title: '모나리자', artist: '레오나르도 다빈치', year: '1503~1519년', ratio: 366 / 546, safe: true,
    description: '모나리자의 입가와 눈가를 자세히 보면 밝은 곳과 어두운 곳이 부드럽게 이어져요. 다빈치는 경계를 흐리게 그려 표정에 은은한 느낌을 주었어요.' },
  { id: 'here', title: 'Here', artist: '길버트와 조지', year: '1987년', ratio: 1320 / 1123,
    description: '파란 정장을 입은 두 사람이 도시 풍경 양쪽에 서 있어요. 검은 선으로 나뉜 칸을 따라가 보면 여러 사진이 하나의 큰 장면을 이루고 있어요.' },
  { id: 'children-with-fish', file: 'children-with-fish.png', title: '물고기와 노는 세 어린이', artist: '이중섭', year: '1953년', ratio: 600 / 436,
    description: '세 아이가 커다란 물고기와 어울려 놀고 있어요. 굵은 검은 선으로 그린 아이들의 팔다리와 푸른 물고기의 몸이 어떻게 얽혀 있는지 살펴보세요.' },
  { id: 'orchard-family', title: '과수원의 가족과 아이들', artist: '이중섭', year: '1950년대', ratio: 800 / 496,
    description: '사다리에 오른 사람도 있고, 떨어지는 열매를 받으려고 천을 펼친 사람도 있어요. 나뭇가지에서 땅에 흩어진 열매까지 따라가며 과일을 따는 모습을 살펴보세요.' },
  { id: 'family-on-the-road', file: 'family-on-the-road.png', title: '길 떠나는 가족', artist: '이중섭', year: '1954년', ratio: 546 / 255,
    description: '소가 끄는 수레에 가족이 타고 있어요. 수레의 큰 바퀴와 사람들의 팔을 따라가 보면, 가로로 긴 화면에서 어느 쪽으로 가는지 짐작할 수 있어요.' },
  { id: 'two-acrobats-with-a-dog', title: '개와 함께 있는 두 곡예사', artist: '파블로 피카소', year: '1905년', ratio: 1055 / 1536,
    description: '마름모 무늬 옷을 입은 곡예사 곁에 아이와 개가 서 있어요. 아이가 개의 머리에 얹은 손과 조용한 푸른색 배경을 살펴보세요.' },
  { id: 'mask-series-no-26', title: '가면 시리즈 1998 No. 26', artist: '쩡판즈', year: '1998년', ratio: 1320 / 1140,
    description: '노란 양복을 입은 사람이 분홍색 틀을 바라봐요. 틀 안에는 가면을 쓴 인물과 바닷가의 개가 함께 보여요. 그 틀이 거울인지 그림인지 상상해 보세요.' },
  { id: 'the-snail', file: 'the-snail.png', fallbackFile: 'the-snail.webp', title: '달팽이', artist: '앙리 마티스', year: '1953년', ratio: 1188 / 1200, curriculum: true,
    description: '색칠한 종이를 오려 붙였어요. 네모난 색 조각을 따라가면 달팽이 껍데기처럼 빙 도는 모양이 보여요.' },
  { id: 'inwangjesaekdo', file: 'inwangjesaekdo.png', title: '인왕제색도', artist: '정선', year: '1751년', ratio: 1000 / 571, curriculum: true,
    description: '비가 갠 뒤의 인왕산이에요. 짙은 먹으로 그린 바위와 산허리를 감싸는 옅은 안개를 비교해 보세요.' },
  { id: 'pajeokdo', title: '파적도', artist: '김득신', year: '18세기 말~19세기 초', ratio: 769 / 631, curriculum: true,
    description: '고양이가 병아리를 물고 달아나자 어미 닭과 사람들이 한꺼번에 움직여요. 마루 아래로 떨어진 물건을 보면 얼마나 급했는지 알 수 있어요.' },
  { id: 'dowon', title: '도원', artist: '이중섭', year: '1953~1954년경', ratio: 800 / 685, curriculum: true,
    description: '붉은 복숭아가 열린 나무에 아이들이 매달려 놀고 있어요. 굵은 선으로 굽이굽이 그린 산과 푸른 물도 찾아보세요. 아이들이 자연 속에서 마음껏 노는 곳을 그린 그림이에요.' },
];
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const framedSize = .92 * 1.1; // 기존 복도 명화 액자의 긴 변 0.92m
const loader = new T.TextureLoader();
let loadingTexture, failedTexture;
function artworkStatusTexture(failed=false) {
  if (failed ? failedTexture : loadingTexture) return failed ? failedTexture : loadingTexture;
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
  const context = canvas.getContext('2d');
  context.fillStyle = '#d5cdb8'; context.fillRect(0, 0, 512, 512);
  context.font = 'bold 24px sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillStyle = '#554b3c';
  context.fillText(failed ? '그림을 불러오지 못했어요' : '그림 불러오는 중…', 256, 256);
  const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
  if (failed) failedTexture = texture; else loadingTexture = texture;
  return texture;
}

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
  const file = panel.file || panel.id + '.webp';
  const originalUrl = new URL(file, assetRoot);
  const fallbackUrl = new URL(panel.fallbackFile || file, assetRoot);
  fallbackUrl.searchParams.set('v', 'artwork-retry-2');
  const material = new T.MeshBasicMaterial({ map: artworkStatusTexture() });
  const painting = new T.Mesh(new T.PlaneGeometry(width, height), material);
  // Keep the image well above the liner, even on low-precision mobile depth
  // buffers; the actual image is never hidden by the brass/wood backing.
  painting.position.z = panel.mural ? 0 : .043;
  group.add(painting);
  const loaded = loadArtworkTexture([originalUrl.href, fallbackUrl.href], url => loader.loadAsync(url)).then(map => {
    if (!map) {
      material.map = artworkStatusTexture(true);
      console.warn('Artwork image could not be loaded:', panel.id);
    } else {
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      material.map = map;
    }
    material.needsUpdate = true;
  });
  return { group, width, height, loaded };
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

export async function addAtticExhibits({ scene, lv, cell, cells, roomWall, avoid, seed, pietaModel }) {
  const assetRoot = new URL('../assets/exhibits/', import.meta.url);
  const displays = pickExhibitWalls(lv, cells, cell, roomWall, avoid, seed);
  const targets = [], artworkLoads = [];
  let mona;
  const busy = [...avoid, ...displays];
  const spot = pickBalloonSpot(lv, cells, cell, busy, seed);
  const pumpkinSeed = (seed ^ 0x97a25b) >>> 0;
  const pumpkinSpot = pickSculptureSpot(lv, cells, cell, busy, pumpkinSeed, spot) ||
    pickSculptureSpot(lv, cells, cell, busy, pumpkinSeed, spot, cell * 2);
  for (const { x, z, wall: [dx, dz], panel } of displays) {
    const wallDistance = cell / 2 - .014;
    const { group, width, height, loaded } = artPanel(panel, assetRoot);
    artworkLoads.push(loaded);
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
    group.position.set(x + dx * wallDistance, panel.id === 'dangerous' ? 1.48 : 1.55, z + dz * wallDistance);
    group.rotation.y = yaw;
    scene.add(group);
    if (panel.mural) continue;
    const front = { x: x + dx * (wallDistance - .12), z: z + dz * (wallDistance - .12) };
    const trivia = EXHIBIT_QUESTIONS[panel.id];
    if (trivia) targets.push({ ...panel, kind: 'exhibit', front, quiz: makeTriviaQuiz(trivia) });
    else targets.push({ ...panel, kind: panel.curriculum ? 'artStudy' : 'artInfo', front });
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
    targets.push({ id:'balloon', kind:'exhibit', title:'벌룬독', artist:'제프 쿤스', year:'1994–2000년', front:{x,z},
      description:'풍선을 꼬아 만든 강아지처럼 보이는 조각이에요. 실제 작품은 색을 입힌 스테인리스강으로 만들었어요. 반짝이는 표면에 주변 풍경이 어떻게 비치는지 살펴보세요.',
      quiz:makeTriviaQuiz(EXHIBIT_QUESTIONS.balloon) });
  }
  if (pumpkinSpot) {
    const { x, z, yaw } = pumpkinSpot;
    const pumpkin = makePumpkin(assetRoot);
    pumpkin.position.set(x, 0, z);
    pumpkin.rotation.y = yaw;
    scene.add(pumpkin);
    lv.solids.push({ x, z, r: PUMPKIN_RADIUS });
    targets.push({ id: 'pumpkin', kind: 'exhibit', title: '호박', artist: '쿠사마 야요이', year: '1994년', front: { x, z },
      description: '노란 호박의 굴곡을 따라 크고 작은 검은 점이 줄지어 있어요. 점의 크기와 간격이 달라지는 곳을 따라가 보면 호박의 둥근 모양이 더 또렷해 보여요.',
      quiz: makeTriviaQuiz(EXHIBIT_QUESTIONS.pumpkin) });
  }
  const pietaSpot = pietaModel && pickPietaSpot(lv, cells, cell, roomWall, busy, [spot, pumpkinSpot].filter(Boolean), seed);
  if (pietaSpot) targets.push(displayPieta(scene, pietaModel, lv.solids, pietaSpot));
  await waitForArtworkTextures(artworkLoads);
  return { targets, displays, spot, pumpkinSpot, pietaSpot, mona };
}
