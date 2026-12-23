# 쌓기나무 그림과 계산 (6-2 공간과 입체). H = {(x, y): 층수}, x는 오른쪽, y는 뒤쪽
import itertools, math
import fig
from fig import INK

DX, DY = .42, .34   # 뒤로 한 칸 갈 때 그림에서 오른쪽·위로 가는 양
TOP, FRONT, RIGHT, CELL = '#fff1c9', '#eebf74', '#c98c46', '#fffdf6'

def cols(C): return sorted({x for x, _ in C})
def rows(C): return sorted({y for _, y in C})
def total(H): return sum(H.values())
def front(H): return tuple(max(h for (x, _), h in H.items() if x == c) for c in cols(H))  # 앞에서: 왼쪽부터
def side(H): return tuple(max(h for (_, y), h in H.items() if y == r) for r in rows(H))   # 오른쪽 옆에서: 왼쪽이 앞줄
def layer(H, k): return frozenset(c for c, h in H.items() if h >= k)

def faces(H):  # 뒤에서 앞으로, 왼쪽에서 오른쪽으로, 아래에서 위로 그리면 앞의 것이 뒤의 것을 가림
    pt = lambda x, y, z: (x + DX * y, z + DY * y)
    for (x, y) in sorted(H, key=lambda c: (-c[1], c[0])):
        for z in range(H[(x, y)]):
            yield (x, y), z, 'right', [pt(x + 1, y, z), pt(x + 1, y + 1, z), pt(x + 1, y + 1, z + 1), pt(x + 1, y, z + 1)]
            yield (x, y), z, 'top', [pt(x, y, z + 1), pt(x + 1, y, z + 1), pt(x + 1, y + 1, z + 1), pt(x, y + 1, z + 1)]
            yield (x, y), z, 'front', [pt(x, y, z), pt(x + 1, y, z), pt(x + 1, y, z + 1), pt(x, y, z + 1)]

def _inside(p, poly):
    s = [(b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) for a, b in zip(poly, poly[1:] + poly[:1])]
    return all(v > 0 for v in s) or all(v < 0 for v in s)

def seen(H, c):  # c 자리 맨 윗면이 그림에서 보이는 비율
    F = list(faces(H)); k = next(i for i, f in enumerate(F) if f[0] == c and f[1] == H[c] - 1 and f[2] == 'top'); q = F[k][3]
    P = [tuple(q[0][i] + (q[1][i] - q[0][i]) * u + (q[3][i] - q[0][i]) * v for i in (0, 1)) for u in (.1, .3, .5, .7, .9) for v in (.1, .3, .5, .7, .9)]
    return sum(not any(_inside(p, f[3]) for f in F[k + 1:]) for p in P) / len(P)
def clear(H): return all(seen(H, c) >= .3 for c in H)

def fits(cells, f, s, hi=3):  # 위·앞·옆 모양에 맞는 쌓기를 모두 찾음
    cells = sorted(cells); X, Y = cols(cells), rows(cells)
    top = [min(f[X.index(x)], s[Y.index(y)]) for x, y in cells]
    return [H for hs in itertools.product(*(range(1, t + 1) for t in top)) for H in [dict(zip(cells, hs))] if front(H) == tuple(f) and side(H) == tuple(s)]

# ---------- 그림 칸: (너비, 높이, 그리는 함수(왼쪽 x, 아래 y, 한 칸 크기))
def _poly(pts, fill): return '<polygon points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) + f'" fill="{fill}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
def stack(H, mark=True):
    n = (max(cols(H)) + 1 + DX * (max(rows(H)) + 1), max(max(h + DY * (y + 1) for (_, y), h in H.items()), 1))
    low = .85 if mark else 0
    def draw(x0, y0, u):
        out = [_poly([(x0 + px * u, y0 - (py + low) * u) for px, py in p], {'top': TOP, 'front': FRONT, 'right': RIGHT}[k]) for _, _, k, p in faces(H)]
        if mark: # 앞·옆이 어느 쪽인지 화살표
            X = [x for x, y in H if y == 0]; cx = x0 + (min(X) + max(X) + 1) / 2 * u if X else x0 + n[0] / 2 * u; y = y0 - low * u
            out += [fig._line((cx - 30, y0 - 4), (cx - 30, y + 14), 4, fig.ARC), _poly([(cx - 38, y + 18), (cx - 22, y + 18), (cx - 30, y + 6)], fig.ARC).replace(INK, fig.ARC), fig._text((cx + 4, y0 - 14), '앞', 26, fig.ARC)]
        return out
    return n[0], n[1] + low, draw
def cells(C, label=None, mark=False):  # 위에서 본 모양. label: {칸: 글자}
    X, Y = cols(C), rows(C); low = .72 if mark else 0
    def draw(x0, y0, u):
        out = []
        for x, y in sorted(C):
            a, b = x0 + (x - X[0]) * u, y0 - (y - Y[0] + low) * u
            out.append(_poly([(a, b), (a + u, b), (a + u, b - u), (a, b - u)], CELL))
            if label and (x, y) in label: out.append(fig._text((a + u / 2, b - u / 2), label[(x, y)], round(u * .5)))
        if mark: out.append(fig._text((x0 + (X[-1] - X[0] + 1) * u / 2, y0 - 12), '앞', 24, fig.ARC))
        return out
    return X[-1] - X[0] + 1, Y[-1] - Y[0] + 1 + low, draw
def view(hs): return cells({(i, z) for i, h in enumerate(hs) for z in range(h)})  # 앞·옆에서 본 모양

def sheet(name, panels, w, h, per=None, gap=False):  # panels: [(제목, 칸)]. 한 그림 안의 칸 크기는 모두 같게
    per = per or len(panels); n = -(-len(panels) // per); cw, ch = w / per, h / n; head = 40
    u = min(min((cw - 36) / p[0], (ch - head - 30) / p[1]) for _, p in panels); u = min(u, 74)
    body = []
    for i, (t, (pw, ph, draw)) in enumerate(panels):
        x, y = i % per * cw, i // per * ch
        if t: body.append(fig._text((x + cw / 2, y + 28), t, 26))
        body += draw(x + (cw - pw * u) / 2, y + head + (ch - head - 8 + ph * u) / 2 - 4, u)
    if gap: body.append(fig._line((cw, 24), (cw, h - 24), 3, '#b9a27c', '8 8'))
    return fig._save(name, body, w, h)

# ---------- 다른 단원에서 같이 쓰는 그림 칸
def spin(part):  # 회전판: 위에서부터 시계 방향으로 part만큼 빨간색
    def draw(x, y, u):
        r = u * .96; cx, cy = x + u, y - u; a = 2 * math.pi * part; px, py = cx + r * math.sin(a), cy - r * math.cos(a)
        out = [f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="#fffdf6" stroke="{INK}" stroke-width="3"/>']
        if part: out.append(f'<path d="M{cx:.1f},{cy:.1f} L{cx:.1f},{cy - r:.1f} A{r:.1f},{r:.1f} 0 {int(part > .5)},1 {px:.1f},{py:.1f} Z" fill="#dd5a49" stroke="{INK}" stroke-width="3"/>')
        return out + [_poly([(cx - 5, cy), (cx + 5, cy), (cx + 5, cy - r * .5), (cx + 11, cy - r * .5), (cx, cy - r * .72), (cx - 11, cy - r * .5), (cx - 5, cy - r * .5)], INK), f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="9" fill="{INK}"/>']
    return 2, 2, draw
def cylnet(circles, w=3.14, h=1.4, r=.5):  # 원기둥 전개도: circles = [(가로 자리, 1 위쪽 | -1 아래쪽)]
    def draw(x, y, u):
        top, bot = y - (2 * r + h) * u, y - 2 * r * u
        return [_poly([(x, bot), (x + w * u, bot), (x + w * u, top), (x, top)], CELL)] + [f'<circle cx="{x + cx * u:.1f}" cy="{(top - r * u) if s > 0 else (bot + r * u):.1f}" r="{r * u:.1f}" fill="{CELL}" stroke="{INK}" stroke-width="3"/>' for cx, s in circles]
    return w, h + 4 * r, draw
