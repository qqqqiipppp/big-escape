// 문제 글의 '3과 4분의 1' 같은 읽는 말을 교과서처럼 세로 분수로 보여 줌 (문제 자료는 읽는 말 그대로 둠)
const X = '(?:\\d+|[□○△㉠㉡㉢])', FRAC = new RegExp(`(?<![\\d.])(?:(${X})[과와] )?(${X})분의 (${X})`, 'g');
export function parts(text) { // → ['글', { whole, top, bottom, read }, ...]
  const out = []; let at = 0;
  for (const m of String(text).matchAll(FRAC)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    out.push({ whole: m[1] || '', top: m[3], bottom: m[2], read: m[0] }); at = m.index + m[0].length;
  }
  if (at < String(text).length || !out.length) out.push(String(text).slice(at));
  return out;
}
export function setMath(e, text) {
  const ps = parts(text);
  if (ps.length === 1 && typeof ps[0] === 'string') { e.textContent = text; return e; }
  const tag = (cls, t) => { const s = document.createElement('span'); s.className = cls; if (t != null) s.textContent = t; return s; };
  e.replaceChildren(...ps.map(p => {
    if (typeof p === 'string') return document.createTextNode(p);
    const f = tag('frac'), v = tag('fv'); f.setAttribute('role', 'img'); f.setAttribute('aria-label', p.read);
    v.append(tag('ft', p.top), tag('fb2', p.bottom)); if (p.whole) f.append(tag('fw', p.whole)); f.append(v); return f;
  }));
  return e;
}
