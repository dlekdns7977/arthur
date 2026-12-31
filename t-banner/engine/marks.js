/* 글에 꾸민 곳 (형광 · 글자색 · 굵게 · 기울임 · 밑줄 · 취소선)
   본문은 안 고치고 자리만 기억: { id, k, t 글, a 앞 24자, z 뒤 24자, n 자리 } → 그릴 때 그 글을 찾아 감쌈 (본문이 조금 바뀌어도 찾음)
   k: b i u s · hl:#색 · fg:#색 */
const CTX = 24;
const nodes = root => {
    const a = [], w = root.ownerDocument.createTreeWalker(root, 4, { acceptNode: n => /^(STYLE|SCRIPT|TITLE)$/.test(n.parentNode.nodeName) || !n.data ? 2 : 1 });
    let n, p = 0; while ((n = w.nextNode())) { a.push([n, p]); p += n.data.length; } return a;
};
const full = a => a.map(x => x[0].data).join('');

// 고른 글 → 자리 (없으면 null)
export function grab(root, r) {
    const a = nodes(root); let s = -1, e = -1;
    a.forEach(([n, p]) => {
        if (!r.intersectsNode(n)) return;
        const x = n === r.startContainer ? r.startOffset : 0, y = n === r.endContainer ? r.endOffset : n.data.length;
        if (y <= x) return; if (s < 0) s = p + x; e = p + y;
    });
    if (s < 0) return null;
    const T = full(a); while (s < e && /\s/.test(T[s])) s++; while (e > s && /\s/.test(T[e - 1])) e--;
    return e > s ? { t: T.slice(s, e), a: T.slice(Math.max(0, s - CTX), s), z: T.slice(e, e + CTX), n: s } : null;
}
// 자리 찾기: 그대로면 바로 · 아니면 앞뒤 글이 가장 많이 맞는 곳
function seek(T, m) {
    if (T.substr(m.n, m.t.length) === m.t) return m.n;
    let best = -1, bs = -1;
    for (let i = T.indexOf(m.t); i >= 0; i = T.indexOf(m.t, i + 1)) {
        let k = 0; const a = T.slice(Math.max(0, i - CTX), i), z = T.substr(i + m.t.length, CTX);
        while (k < CTX && a[a.length - 1 - k] && a[a.length - 1 - k] === (m.a || '')[(m.a || '').length - 1 - k]) k++;
        let j = 0; while (j < CTX && z[j] && z[j] === (m.z || '')[j]) j++;
        const sc = (k + j) * 1e6 - Math.abs(i - m.n); if (sc > bs || best < 0) { bs = sc; best = i; }
    }
    return best;
}
const CSS = k => { const m = /^(hl|fg):(#[0-9a-f]{6})$/i.exec(k); return m ? m[1] === 'fg' ? 'color:' + m[2] : `background:linear-gradient(transparent 52%,color-mix(in srgb,${m[2]} 52%,transparent) 52% 94%,transparent 94%)` : { b: 'font-weight:700', i: 'font-style:italic', u: 'text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px', s: 'text-decoration:line-through' }[k] || ''; };
// 같은 걸 또 누르면 풀림 · 같은 종류(형광끼리 · 글자색끼리)는 새 것만 남음
const kin = k => k.split(':')[0], hit = (x, s) => x.n < s.n + s.t.length && x.n + x.t.length > s.n;
export const isHl = k => /^hl:/.test(k);
export function put(list, s, k) { const same = list.some(x => x.k === k && x.n === s.n && x.t === s.t), l = list.filter(x => !(x.n === s.n && x.t === s.t && kin(x.k) === kin(k))); return same ? l : [...l, { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), k, ...s }]; }
export const wipe = (list, s) => list.filter(x => !hit(x, s)), over = (list, s) => list.some(x => hit(x, s));
export function clear(root) { root.querySelectorAll('span[data-mk]').forEach(e => { const p = e.parentNode; e.replaceWith(...e.childNodes); p.normalize(); }); }
// 자리 → 고른 범위
export function range(root, m) {
    const a = nodes(root), s = seek(full(a), m); if (s < 0) return null; const e = s + m.t.length, r = root.ownerDocument.createRange(); let ok = 0;
    a.forEach(([n, p]) => { if (!ok && s < p + n.data.length) { r.setStart(n, s - p); ok = 1; } if (e > p && e <= p + n.data.length) r.setEnd(n, e - p); }); return r;
}
export function paint(root, list) {
    clear(root);
    (list || []).forEach(m => {
        const a = nodes(root), s = seek(full(a), m); if (s < 0) return; const e = s + m.t.length;
        a.forEach(([n, p]) => {
            const x = Math.max(s, p) - p, y = Math.min(e, p + n.data.length) - p; if (y <= x || !n.data.slice(x, y).trim() && /\n/.test(n.data.slice(x, y))) return;   // 문단 사이 빈 줄은 안 감쌈
            const c = x ? n.splitText(x) : n; if (y - x < c.data.length) c.splitText(y - x);
            const w = root.ownerDocument.createElement('span'); w.dataset.mk = m.id; w.style.cssText = CSS(m.k); c.replaceWith(w); w.append(c);
        });
    });
}
