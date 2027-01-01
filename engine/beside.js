/* 고른 글 옆에 뜨는 줄의 자리 (글 화면 · 글쓰기 같이) → 고른 글을 가리지 않는 곳
   beside(range, w, h, { lo 위 끝, hi 아래 끝, up 위 틈, dn 아래 틈, low 1 = 아래 먼저, frame, col 글칸 }) → { x, y } · 위아래 다 없으면 글칸 오른쪽에 세로로 { side: 1, x, y } */
export function area(range, frame) {   // 고른 글자가 차지한 곳 (빈 조각은 뺌 · 세 번 눌러 고르면 다음 문단 첫머리까지 잡힘)
    const l = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!l.length) return null; const o = frame ? frame.getBoundingClientRect() : { left: 0, top: 0 };
    const f = (k, m) => m(...l.map(r => r[k])); return { l: f('left', Math.min) + o.left, r: f('right', Math.max) + o.left, t: f('top', Math.min) + o.top, b: f('bottom', Math.max) + o.top };
}
export function beside(q, w, h, o) {
    const fits = y => y >= o.lo && y + h <= o.hi, near = [q.t - o.up - h, q.b + o.dn]; if (o.low) near.reverse();
    const x = Math.max(8, Math.min(innerWidth - w - 8, (q.l + q.r) / 2 - w / 2)); let y = near.find(fits);
    if (y == null) y = [o.hi - h, o.lo].find(v => v >= q.b + 4 || v + h <= q.t - 4);   // 붙여 놓을 틈이 없으면 화면 위아래 끝
    if (y != null) return { x, y };
    const c = o.col && o.col.getBoundingClientRect(), sx = c && Math.min(c.right + 16, innerWidth - h - 10); if (c && sx >= c.right + 4 && sx + h <= (o.end || innerWidth)) return { side: 1, x: sx, y: Math.max(o.lo, Math.min(o.hi - w, (Math.max(q.t, o.lo) + Math.min(q.b, o.hi)) / 2 - w / 2)) };
    return { x, y: o.hi - h, over: 1 };   // 고른 글이 화면보다 길고 옆도 없을 때
}
/* 보이는 화면 아래 끝 (휴대폰 글자판이 올라와 있으면 그 위) */
export const floor = () => { const v = window.visualViewport; return v ? Math.min(innerHeight, v.offsetTop + v.height) : innerHeight; };
