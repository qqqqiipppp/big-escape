import { DIFF } from './game.js';
import { drawQuestions, sameKey, uniqueQuestions } from './learning.js';
import { makeRng } from './maze.js';
import { isCorrect } from './questions.js';

const diaryLines = [
  '오늘은 책상을 옆으로 밀고 아이들과 가가볼을 했다. 공을 피하려고 폴짝 뛰었는데 착지하자마자 발목에 톡. “선생님도 아웃!” 하는 소리에 교실이 웃음바다가 됐다.',
  '마지막 두 아이가 남았을 때, 한 아이가 아무도 못 본 줄 알았는데 먼저 손을 들었다. “제 발에 닿았어요.”',
  '먼저 탈락한 아이들이 그 친구에게도 우승한 친구에게도 똑같이 큰 박수를 쳐 줬다. 오늘 내가 제일 칭찬해 주고 싶은 장면이다.',
  '책상을 제자리로 돌려놓는데 아이들이 “선생님, 내일도 해요!” 했다. 나도 속으로 ‘내일은 첫판에 아웃되지 말아야지’ 했다.',
];

export function makeTeacherDiary(grade, seed) {
  const random = makeRng((seed ^ 0x731b524f) >>> 0);
  return { title: `${grade}학년 ${1 + Math.floor(random() * 4)}반 교단일지`, lines: diaryLines };
}

// need: 맞혀야 하는 문제 수 (Infinity = 끝없이 나옴, 다 맞히면 처음부터 다시)
export function makeExhibitStudy(pack, diff, seed, assigned = [], need = 2) {
  const random = makeRng((seed ^ 0x5a804de3) >>> 0);
  const ratio = (DIFF[diff] || DIFF.mid).ratio;
  const all = uniqueQuestions(pack);
  const assignedKeys = new Set(assigned.map(sameKey));
  const used = new Set();
  const solved = new Set();
  let queue = [], last = null;
  const shuffle = array => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  // 본편에 이미 배정된 문항은 여유가 있을 때 뒤로 미룬다.
  function refill() {
    let available = all.filter(q => !solved.has(sameKey(q)));
    if (!available.length && need === Infinity) { solved.clear(); used.clear(); available = all; }
    const fresh = available.filter(q => !used.has(sameKey(q)));
    const reserve = fresh.filter(q => !assignedKeys.has(sameKey(q)));
    const alternatives = available.filter(q => sameKey(q) !== last);
    const pool = reserve.length >= 2 ? reserve : fresh.length ? fresh : alternatives.length ? alternatives : available;
    queue = shuffle(drawQuestions({ questions: pool }, Math.min(6, pool.length), ratio, shuffle));
  }

  return {
    get correct() { return solved.size; },
    get passed() { return solved.size >= need; },
    get question() {
      if (this.passed) return null;
      if (!queue.length) refill();
      return queue[0] || null;
    },
    answer(input) {
      const question = this.question;
      if (!question) return null;
      const key = sameKey(question), right = isCorrect(question, input);
      last = key;
      used.add(key);
      if (right) solved.add(key);
      queue.shift();
      return { right, correct: this.correct, passed: this.passed };
    },
  };
}
