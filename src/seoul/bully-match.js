// 오락실 봉구 형의 교과 대결 (규칙만): 다가가면 한 판에 한 번 시비. 세 문제를 다 맞히면 그냥 보내 주고, 하나라도 틀리면 그 자리에서 짐
export const BULLY = { x: 4.3, z: 3.2, need: 3, near: 2.2, away: 3 };
export function makeMatch(study) {
  let held = false; // 창을 닫고 물러남: 조금 떨어졌다 다시 다가오면 또 막아섬 (푼 문제 수와 지금 문제는 그대로)
  const dist = p => Math.hypot(p.x - BULLY.x, p.z - BULLY.z);
  return {
    study, result: null, // 'win' | 'lose'
    get step() { return `맞힌 문제 ${study.correct}/${BULLY.need}`; },
    blocks(p) { // 지금 막아서야 하는지
      if (this.result || p.place !== 'arcade') { if (p.place !== 'arcade') held = false; return false; }
      if (held && dist(p) > BULLY.away) held = false;
      return !held && dist(p) < BULLY.near;
    },
    leave() { held = true; },
    answer(input) {
      const r = study.answer(input);
      if (!r.right) this.result = 'lose'; else if (r.passed) this.result = 'win';
      return this.result || 'next';
    },
  };
}
