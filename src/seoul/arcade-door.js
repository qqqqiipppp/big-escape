// 삼보 랜드 출입문: 봉구 형이 나갈 때만 옆으로 드르륵 열림. 닫혀 있을 땐 방 모형의 문이 그대로 보임
import * as THREE from 'three';
const X = 5.675, W = 1.05, H = 2.12;
function alley() { // 문틈으로 보이는 저녁 골목 (그림)
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const k = c.getContext('2d');
  const sky = k.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#d9a27e'); sky.addColorStop(1, '#f6d9a4'); k.fillStyle = sky; k.fillRect(0, 0, 256, 512);
  const shape = (col, ...p) => { k.fillStyle = col; k.beginPath(); p.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.fill(); };
  shape('#8d5a48', [0, 60], [95, 190], [95, 318], [0, 400]); shape('#a8745a', [256, 40], [165, 185], [165, 318], [256, 400]); // 양쪽 벽돌담
  shape('#5d4038', [0, 44], [100, 184], [95, 196], [0, 72]); shape('#6b493d', [256, 24], [160, 178], [165, 192], [256, 54]); // 기와
  shape('#b98f72', [95, 215], [165, 215], [165, 318], [95, 318]); shape('#8f8378', [95, 316], [165, 316], [256, 400], [256, 512], [0, 512], [0, 400]); // 골목 끝집 · 길
  shape('#f7e2a0', [118, 240], [142, 240], [142, 266], [118, 266]);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function slidingDoor(parent) {
  const g = new THREE.Group(), leaf = new THREE.Group(); g.position.set(X, 0, 5.74); g.visible = false; parent.add(g); g.add(leaf);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: alley() })); street.rotation.y = Math.PI; street.position.y = H / 2; g.add(street);
  const box = (col, w, h, x, y, z, d = .03) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: col })); m.position.set(x, y, z); leaf.add(m); };
  box(0x1b2a58, W, H, 0, H / 2, -.02);
  for (const s of [-1, 1]) { box(0x7a4030, .49, 1.02, s * .25, 1.48, -.04, .02); for (const y of [1.235, 1.725]) box(0x9cb8c8, .43, .45, s * .25, y, -.052, .01); }
  box(0xc08a48, .2, .03, -.2, .9, -.05);
  let open = 0;
  return (dt, want) => { // 막 열리기 시작하면 true
    const was = open; open = Math.max(0, Math.min(1, open + (want ? dt : -dt) * 1.6)); g.visible = open > 0; leaf.position.x = W * .97 * open * open * (3 - 2 * open);
    return want && !was;
  };
}
