/* 스티커: 카테고리마다 그림 하나 → 첫 화면 · 메뉴에 붙여 두고, 누르면 그 카테고리로
   자료 = board(하위도).stk { on, i 그림, w, h, o 원본 그대로, p 붙일 곳 'home' | 'menu' | 'both', at: { hm · hw · mm · mw: { x, y, s, r } } }  (h 첫 화면 · m 메뉴 / m 휴대폰 · w 컴퓨터)
   at 값 0 = 그 기기에서는 안 보임 · 없으면 처음 자리 · x = 칸 너비의 % · y = 화면 높이의 % · s = 너비(휴대폰은 화면 너비의 %, 컴퓨터는 px) · r = 기울기
   방문자에게 안 보이는 카테고리는 목록째 안 나가서 스티커도 안 나감 (data.js derive) */
import { esc, $, ib, rng, fillR, phone, strip } from './kit.js?v=86';
export function stickers(H) {
const D = H.X.D, main = H.main, menu = $('#menu'), P = strip('stb'), lay = document.createElement('div'); lay.className = 'stks'; lay.dataset.w = 'menu'; menu.append(lay);
let ed = null;   // 자리 잡는 중 { id, w 'home' | 'menu', v { x, y, s, r } | 0, was, key }
const all = () => H.db().boards.filter(b => !b.off).flatMap(b => [{ id: b.id, n: b.name, k: b.stk }, ...(b.sub || []).filter(s => !s.off).map(s => ({ id: b.id + '/' + s.id, n: s.name, k: s.stk }))]).filter(x => x.k && x.k.on && x.k.i);
const on = w => all().filter(x => (x.k.p || 'home') === w || x.k.p === 'both'), box = w => w === 'menu' ? lay : $('.stks', main);
const first = (w, d, i) => w === 'home' ? d === 'm' ? { x: 74 - i % 3 * 24, y: 64 + i % 2 * 9, s: 30, r: i % 2 ? 5 : -5 } : { x: 78 - i % 3 * 12, y: 50 + i % 2 * 14, s: 190, r: i % 2 ? 5 : -5 } : d === 'm' ? { x: 76, y: 52 + i % 4 * 13, s: 26, r: i % 2 ? 5 : -5 } : { x: 74, y: 78 - i % 4 * 12, s: 100, r: i % 2 ? 5 : -5 };
const at = (x, w, d, i) => { const v = (x.k.at || {})[w[0] + d]; return v == null ? first(w, d, i) : v; };
const css = (v, d) => { const t = d === 'm' ? 'm' : ''; return v ? `--x${t}:${+v.x};--y${t}:${+v.y};--s${t}:${+v.s};--r${t}:${+v.r};` : ''; };
const one = (x, w, i) => { const e = ed && ed.id === x.id && ed.w === w ? ed : null, m = e && e.key[1] === 'm' ? e.v || e.was : at(x, w, 'm', i), c = e && e.key[1] === 'w' ? e.v || e.was : at(x, w, 'w', i); return `<a class="stk${m ? '' : ' no-m'}${c ? '' : ' no-w'}${e ? ' ed' + (e.v ? '' : ' hid') : ''}" href="#${esc(x.id)}" data-id="${esc(x.id)}" aria-label="${esc(x.n)}" draggable="false" style="${css(c, 'w')}${css(m, 'm')}"><img alt="" draggable="false" data-pic="${esc(x.k.i)}" ${x.k.o || c && c.s > 340 || m && m.s > 55 ? 'data-full' : 'data-small'} style="aspect-ratio:${+x.k.w || 1}/${+x.k.h || 1}">${e ? '<i class="hd"></i>' : ''}</a>`; };
const list = w => on(w).map((x, i) => one(x, w, i)).join(''), home = () => `<div class="stks" data-w="home">${list('home')}</div>`; let had = '';
const draw = () => { const h = list('menu'); if (h === had) return; had = h; lay.innerHTML = h; H.X.paint(lay); };
const again = w => { if (w === 'menu') return draw(); const e = box(w); if (e) { e.innerHTML = list(w); H.X.paint(e); } };

/* ── 자리 잡기: 끌기 · 아래 막대로 크기 · 모서리 점이나 두 손가락으로 크기와 기울기 · 스티커에는 그림 말고 아무것도 안 그림 (테두리 · 그림자 · 움직임 없음 · 사용자 뜻) ── */
const num = v => Math.round(v) + (ed.key[1] === 'm' ? '%' : 'px'), lim = () => ed.key[1] === 'm' ? [8, 110] : [36, 900], tell = () => { const r = $('input', P); if (!r || !ed.v) return; r.value = ed.v.s; fillR(r); r.nextElementSibling.textContent = num(ed.v.s); };
const bar = () => { const [a, b] = lim(); P.innerHTML = `${rng('s', '크기', (ed.v || ed.was).s, a, b, 1, num((ed.v || ed.was).s))}<div class="ibs">${ib('hide', ed.v ? 'eye' : 'eyex', phone() ? '휴대폰에서 숨기기' : '컴퓨터에서 숨기기', ` aria-pressed="${!ed.v}"`)}${ib('zero', 'undo', '처음 자리로')}${ib('x', 'x', '취소')}${ib('ok', 'ok', '다 됐어요')}</div>`; };
const open = y => { document.body.classList.toggle('sticking', y); P.classList.toggle('on', y); P.inert = !y; };
const find = async f => { for (let i = 0; i < 60; i++) { const e = f(); if (e) return e; await new Promise(k => setTimeout(k, 80)); } return null; };
async function place(id, w) {
    if (w === 'home') { if (!$('.hero', main)) location.hash = ''; if (!await find(() => $('.hero', main) && !main.classList.contains('out') && box('home'))) return; } else if (phone()) H.openMenu(true);
    const l = on(w), i = l.findIndex(x => x.id === id), d = phone() ? 'm' : 'w'; if (i < 0) return; const v = at(l[i], w, d, i);
    ed = { id, w, key: w[0] + d, v: v && { ...v }, was: v ? { ...v } : first(w, d, i), zero: first(w, d, i) }; again(w); bar(); open(true); H.say(phone() ? '끌어서 옮기고, 아래 막대로 크기를 바꿔요' : '끌어서 옮기고, 아래 막대로 크기를 바꿔요');
    const e = $('.stk.ed', box(w)), b = e && e.getBoundingClientRect(); if (b && w === 'home' && (b.bottom > innerHeight - 90 || b.top < 60)) scrollTo({ top: scrollY + b.top - innerHeight / 2 + b.height / 2, behavior: 'smooth' });
}
const stop = back => { const e = ed; ed = null; fingers.clear(); open(false); if (!e) return; again(e.w); if (back) location.hash = 'manage/menu'; if (e.w === 'menu' && phone()) H.openMenu(false); };
const save = () => { const e = ed, v = e.v && Object.fromEntries(Object.entries(e.v).map(([k, n]) => [k, Math.round(n * 10) / 10])); ed = null; try { edit(e.id, k => { k.at = { ...k.at, [e.key]: v || 0 }; }); } catch (er) { ed = e; return H.oops(er); } ed = e; stop(1); H.say(v ? '스티커를 붙였어요' : (e.key[1] === 'm' ? '휴대폰' : '컴퓨터') + '에서는 안 보여요', 0, 1); };
const edit = (id, fn) => { D.quick((A, B) => { const [b, s] = id.split('/'), y = B.boards.find(z => z.id === b), x = s && y ? (y.sub || []).find(z => z.id === s) : y; if (!x) return; const k = JSON.parse(JSON.stringify(x.stk || {})); fn(k); x.stk = k; }); H.sync(); };
const show = () => { const e = $('.stk.ed'); if (!e) return; const v = ed.v || ed.was, t = ed.key[1] === 'm' ? 'm' : ''; for (const k of 'xysr') e.style.setProperty('--' + k + t, v[k]); tell(); };
const fingers = new Map(); let g = null;
const start = () => { const p = [...fingers.values()], e = $('.stk.ed'), b = e.getBoundingClientRect(), c = { x: b.left + b.width / 2, y: b.top + b.height / 2 }, hd = p.length === 1 && p[0].hd, a = hd ? c : p[0], z = hd ? p[0] : p[1]; g = { v: { ...ed.v }, m: p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : { ...p[0] }, hd, c, sy: scrollY, d: z && Math.hypot(z.x - a.x, z.y - a.y), r: z && Math.atan2(z.y - a.y, z.x - a.x) }; };
const size = s => { const [a, b] = lim(); return Math.min(b, Math.max(a, s)); };
const move = () => {
    const p = [...fingers.values()], b = box(ed.w).getBoundingClientRect(), m = p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : p[0], a = g.hd ? g.c : p[0], z = g.hd ? p[0] : p[1], v = { ...g.v };
    if (!g.hd) { v.x = Math.min(102, Math.max(-2, g.v.x + (m.x - g.m.x) / b.width * 100)); v.y = Math.min((ed.w === 'home' ? Math.max(b.height, innerHeight) : innerHeight) / innerHeight * 100, Math.max(2, g.v.y + (m.y - g.m.y) / innerHeight * 100)); }
    if (z && g.d > 4) { v.s = size(g.v.s * Math.hypot(z.x - a.x, z.y - a.y) / g.d); let r = g.v.r + (Math.atan2(z.y - a.y, z.x - a.x) - g.r) * 180 / Math.PI; r = ((r + 180) % 360 + 360) % 360 - 180; v.r = Math.abs(r) < 3 ? 0 : r; }
    ed.v = v; show();
};
addEventListener('pointerdown', e => { if (!ed || P.contains(e.target)) return; const s = e.target.closest('.stk.ed'); if (!s || !ed.v) return; e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch (er) {} fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, hd: e.target.matches('.hd') }); start(); }, true);
addEventListener('pointermove', e => { const f = ed && fingers.get(e.pointerId); if (!f) return; f.x = e.clientX; f.y = e.clientY; move(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (fingers.delete(e.pointerId) && fingers.size && ed) start(); });
document.addEventListener('click', e => { if (ed && !P.contains(e.target) && !e.target.closest('#say,.cv-ask')) { e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('hashchange', () => { if (ed) stop(); }); addEventListener('keydown', e => { if (ed && e.key === 'Escape') stop(1); });
addEventListener('resize', () => { if (ed && (ed.key[1] === 'm') !== phone()) stop(); });
P.addEventListener('input', e => { if (ed && ed.v && e.target.dataset.r === 's') { ed.v.s = +e.target.value; show(); } });   // 밀면 그 자리에서 바로 그 크기로
P.addEventListener('click', e => { const b = e.target.closest('button'), a = b && b.dataset.a; if (!a || !ed) return; if (a === 'ok') return save(); if (a === 'x') return stop(1); if (a === 'zero') ed.v = { ...ed.zero }; if (a === 'hide') { if (ed.v) { ed.was = ed.v; ed.v = 0; } else ed.v = { ...ed.was }; } again(ed.w); bar(); });
return { home, draw, place, edit, busy: () => !!ed };
}
