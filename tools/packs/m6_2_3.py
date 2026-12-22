# 6-2 공간과 입체 — 모두 그림을 보고 푸는 문제. 모양은 새로 만들고(정해진 씨앗), 답은 코드로 계산
import random
from qlib import *
from cubes import *

R = random.Random(623)
KO = '가나다라'
used = set()
key = lambda H: tuple(sorted(H.items()))
L = lambda xs: ', '.join(map(str, xs))
def made(lo, hi, d=2, top=3, ok=lambda H: True):  # 쌓기나무 lo~hi개로 새 모양 (모든 자리가 그림에서 보이고, 한 덩어리)
    while True:
        C = [c for c in itertools.product(range(3), range(d)) if R.random() < .8]
        if len(C) < 4 or cols(C) != [0, 1, 2] or rows(C) != list(range(d)): continue
        got, q = set(), [C[0]]
        while q:
            c = q.pop()
            if c in C and c not in got: got.add(c); q += [(c[0] + 1, c[1]), (c[0] - 1, c[1]), (c[0], c[1] + 1), (c[0], c[1] - 1)]
        H = {c: R.randint(1, top) for c in C}
        if len(got) == len(C) and lo <= total(H) <= hi and max(H.values()) >= 2 and key(H) not in used and clear(H) and ok(H): used.add(key(H)); return H
def by_row(H):  # 해설: 앞줄 2, 1, 1 · 뒷줄 3, 2
    n = len(rows(H)); names = ['앞줄', '뒷줄'] if n == 2 else ['앞줄', '가운데 줄', '뒷줄']
    return ' · '.join(f'{names[i]} {L(h for (x, y), h in sorted(H.items()) if y == r)}' for i, r in enumerate(rows(H)))
no = itertools.count(1)
name = lambda: f'm623-{next(no):02d}'
nums = lambda H: {c: str(h) for c, h in H.items()}

def pick(q, given, right, wrongs, draw, ex, lv):  # 그림 보기 가~라에서 고르기
    wrongs = [w for w in dict.fromkeys(wrongs) if w != right]; assert len(wrongs) >= 3, q
    o = [right] + R.sample(wrongs, 3); R.shuffle(o); a = o.index(right)
    f = sheet(name(), [given] + [(KO[i], draw(v)) for i, v in enumerate(o)], 1100, 330, gap=True)
    return img({'type': 'choice', 'q': q, 'options': list(KO), 'answer': a, 'explain': f'{ex} 그래서 {KO[a]}예요.', 'lv': lv}, f)
def near(v):  # 앞·옆 모양의 헷갈리는 오답: 뒤집은 것, 한 줄만 한 층 다른 것
    out = [v[::-1]] + [v[:i] + (v[i] + d,) + v[i + 1:] for i in range(len(v)) for d in (-1, 1) if 1 <= v[i] + d <= 3]
    return out + [v[1:] + v[:1]]
def near_cells(H, C):  # 위에서 본 모양·층 모양의 오답 (그림으로 분명히 틀린 것만)
    box = set(itertools.product(range(3), range(len(rows(H))))); C = frozenset(C)
    out = [frozenset((2 - x, y) for x, y in C)] + [C - {c} for c in C if len(C) > 1]
    for c in box - C:
        if c in H or seen({**H, c: 1}, c) >= .3: out.append(C | {c})
    return [c for c in out if len(c) and c != C]
ST = lambda H: ('쌓은 모양', stack(H))
TN = lambda H: ('위에서 본 모양', cells(H, nums(H), True))

def count(lo, hi, lv, d=2):
    H = made(lo, hi, d); f = sheet(name(), [ST(H), ('위에서 본 모양', cells(H, None, True))], 560, 330)
    return img(N('쌓은 모양과 위에서 본 모양이에요. 쌓기나무는 모두 몇 개일까요?', total(H), f'자리마다 쌓인 개수를 세요. {by_row(H)} → 모두 {total(H)}개예요.', lv, unit='개'), f)
def ask_top(lv, d=2):
    H = made(5, 10, d, ok=lambda H: len(H) < 3 * d)
    return pick('쌓기나무로 쌓은 모양이에요. 위에서 본 모양은 어느 것일까요?', ST(H), frozenset(H), near_cells(H, H), cells, '위에서 보면 1층에 놓인 자리가 그대로 보여요.', lv)
def ask_view(where, lv, d=2, given=ST, lo=6, hi=12):
    fn = front if where == '앞' else side; H = made(lo, hi, d, ok=lambda H: len(set(fn(H))) > 1)
    v = fn(H); lines = '왼쪽부터' if where == '앞' else '앞줄부터'
    q = '쌓기나무로 쌓은 모양이에요.' if given is ST else '위에서 본 모양에 쌓은 개수를 썼어요.'
    wr = near(v) if len(v) > 2 else [w for w in itertools.product((1, 2, 3), repeat=2)]
    return pick(f'{q} {"앞" if where == "앞" else "오른쪽 옆"}에서 본 모양은 어느 것일까요?', given(H), v, wr, view, f'줄마다 가장 높은 층까지 보여요. {lines} {L(v)}층이에요.', lv)
def ask_stack(lv):
    H = made(7, 12); hk = key(H); W = [{**H, c: h + d} for c, h in H.items() for d in (-1, 1) if 1 <= h + d <= 3] + [{(2 - x, y): h for (x, y), h in H.items()}]
    W = [key(w) for w in W if clear(w)]
    if len(set(W) - {hk}) < 3: return ask_stack(lv)
    return pick('위에서 본 모양에 쌓은 개수를 썼어요. 쌓은 모양은 어느 것일까요?', TN(H), hk, W, lambda k: stack(dict(k)), f'자리마다 개수를 견주어 보아요. {by_row(H)}개씩 쌓은 것을 찾아요.', lv)
def ask_layer(lv):
    while True:
        H = made(7, 12); C = layer(H, 2); wr = [frozenset(H)] + near_cells(H, C) + [C ^ {c} for c in H]
        wr = [w for w in wr if w and w != C]
        if 2 <= len(C) < len(H) and len(set(wr)) >= 3: break
    box = lambda C: grid(C, H)
    return pick('쌓기나무로 쌓은 모양이에요. 2층에 놓인 자리를 색칠한 것은 어느 것일까요?', ST(H), C, [w for w in wr if w <= set(H)], box, f'2개 이상 쌓인 자리에만 2층이 있어요. {by_row(H)}개씩 쌓았어요.', lv)
def grid(C, H):  # 1층 자리 전체에서 C만 색칠
    w, h, draw = cells(H)
    def d(x0, y0, u): return [p.replace(CELL, FRONT) if c in C else p for c, p in zip(sorted(H), draw(x0, y0, u))]
    return w, h, d
def ask_layers(lv):
    H = made(6, 12, ok=lambda H: max(H.values()) == 3); n = [len(layer(H, k)) for k in (1, 2, 3)]
    f = sheet(name(), [(f'{k}층', grid(layer(H, k), H)) for k in (1, 2, 3)], 620, 260)
    return img(N('층마다 쌓기나무를 놓은 자리를 색칠했어요. 쌓기나무는 모두 몇 개일까요?', sum(n), f'층마다 색칠한 칸을 세어 더해요. {n[0]} + {n[1]} + {n[2]} = {sum(n)}개예요.', lv, unit='개'), f)
def ask_layers_num(lv):
    H = made(6, 12, ok=lambda H: max(H.values()) == 3); hk = key(H)
    W = [key({**H, c: h + d}) for c, h in H.items() for d in (-1, 1) if 1 <= h + d <= 3]
    o = [hk] + R.sample(sorted(set(W)), 3); R.shuffle(o); a = o.index(hk)
    f = sheet(name(), [(f'{k}층', grid(layer(H, k), H)) for k in (1, 2, 3)] + [('', (1, 1, lambda *a: []))] + [(KO[i], cells(dict(v), nums(dict(v)))) for i, v in enumerate(o)], 1000, 400, per=4)
    return img({'type': 'choice', 'q': '층마다 쌓기나무를 놓은 자리를 색칠했어요. 자리마다 쌓은 개수를 바르게 쓴 것은 어느 것일까요?', 'options': list(KO), 'answer': a, 'explain': f'자리마다 몇 층까지 색칠했는지 세요. {by_row(H)}이에요. 그래서 {KO[a]}예요.', 'lv': lv}, f)
def floor_n(k, lv):
    H = made(6, 13, ok=lambda H: sum(h >= k for h in H.values()) >= 2); n = len(layer(H, k))
    f = sheet(name(), [ST(H), ('위에서 본 모양', cells(H, None, True))], 560, 330)
    ex = f'{k}개 이상 쌓인 자리를 세요. {by_row(H)}이라 {n}개예요.' if k > 1 else f'1층의 개수는 위에서 본 모양의 칸 수와 같아서 {n}개예요.'
    return img(N(f'쌓은 모양과 위에서 본 모양이에요. {k}층에 놓인 쌓기나무는 몇 개일까요?', n, ex, lv, unit='개'), f)

def three(H, label=None): return [('위', cells(H, label, True)), ('앞', view(front(H))), ('오른쪽 옆', view(side(H)))]
SAY = '쌓기나무로 쌓은 모양을 위, 앞, 오른쪽 옆에서 본 그림이에요.'
def solve(lv):
    H = made(7, 13, R.choice((2, 3)), ok=lambda H: len(fits(H, front(H), side(H))) == 1)
    return img(N(f'{SAY} 쌓기나무는 모두 몇 개일까요?', total(H), f'앞과 옆의 층수에 맞게 자리마다 개수를 써요. {by_row(H)} → 모두 {total(H)}개예요.', lv, unit='개'), sheet(name(), three(H), 660, 300))
def solve_at(lv, n):
    H = made(7, 14, R.choice((2, 3)), ok=lambda H: len(fits(H, front(H), side(H))) == 1 and n in H.values()); c = R.choice([c for c, h in H.items() if h == n])
    return img(N(f'{SAY} ㉠ 자리에 쌓은 쌓기나무는 몇 개일까요?', H[c], f'앞과 옆의 층수에 모두 맞게 써요. {by_row(H)}이니까 ㉠은 {H[c]}개예요.', lv, unit='개'), sheet(name(), three(H, {c: '㉠'}), 660, 300))
def extreme(big, lv):
    while True:
        H = made(7, 14); S = sorted(fits(H, front(H), side(H)), key=total)
        if total(S[-1]) - total(S[0]) >= 2: break
    B = S[-1] if big else S[0]
    ex = '자리마다 앞과 옆의 층수 중 작은 수만큼 쌓을 때 가장 많아요.' if big else '앞과 옆의 층수에 꼭 필요한 자리만 높이고, 나머지는 1개씩 놓아요.'
    return img(N(f'{SAY} 쌓기나무를 가장 {"많이" if big else "적게"} 쓰면 몇 개일까요?', total(B), f'{ex} {"" if big else "예: "}{by_row(B)} → {total(B)}개예요.', lv, unit='개'), sheet(name(), three(H), 660, 300))
def to_cube(lv):
    H = made(8, 15, 3, ok=lambda H: max(H.values()) == 3)
    f = sheet(name(), [ST(H), ('위에서 본 모양', cells(H, None, True))], 560, 330)
    return img(N('쌓기나무를 더 쌓아서 가로, 세로, 높이가 모두 3칸인 정육면체를 만들려고 해요. 몇 개가 더 필요할까요?', 27 - total(H), f'정육면체는 3 × 3 × 3 = 27개예요. 지금은 {by_row(H)} → {total(H)}개라 27 − {total(H)} = {27 - total(H)}개가 더 필요해요.', lv, unit='개'), f)

SUB = ([count(5, 8, 0) for _ in range(5)] + [ask_top(0) for _ in range(4)] + [ask_view('앞', 0, lo=5, hi=9) for _ in range(4)] + [ask_layers(0) for _ in range(4)] + [floor_n(1, 0) for _ in range(3)]
     + [count(9, 12, 1) for _ in range(4)] + [ask_view('앞', 1, given=TN) for _ in range(2)] + [ask_view('옆', 1, 3, TN, 8, 14) for _ in range(2)] + [ask_view('옆', 1, 3, lo=7, hi=14) for _ in range(2)]
     + [ask_stack(1) for _ in range(3)] + [ask_layer(1) for _ in range(3)] + [floor_n(2, 1) for _ in range(2)] + [ask_layers_num(1) for _ in range(2)])
MAIN = ([solve(2) for _ in range(4)] + [solve_at(2, n) for n in (2, 3, 1, 2)] + [extreme(True, 2) for _ in range(2)] + [extreme(False, 2) for _ in range(2)] + [to_cube(2) for _ in range(3)]
      + [count(10, 14, 1, 3) for _ in range(2)] + [ask_stack(1), ask_view('앞', 1, given=TN), ask_view('옆', 1, 3, lo=8, hi=14)])
