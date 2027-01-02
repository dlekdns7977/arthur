/* 스티커: ① 카테고리마다 그림 하나 → 첫 화면 · 메뉴에 붙여 두고, 누르면 그 카테고리로  ② 디자인에서 마음대로 여러 개 (site.stks · 누르면: to 없음 = 아무 일 없음 · 카테고리 id = 그리로 · '@글id' = 그 글을 카드 팝업으로 pop.js)
   자료 = board(하위도).stk { on, i 그림, w, h, o 원본 그대로, p 붙일 곳 'home' | 'menu' | 'both' | ②는 카테고리 id 도, at: { hm · hw · mm · mw · pm · pw: { x, y, s, r, o, u } } }  (h 첫 화면 · m 메뉴 · p 카테고리 / m 휴대폰 · w 컴퓨터와 태블릿)
   at 값 0 = 그 기기에서는 안 보임 · 없으면 처음 자리 · x = 칸 너비의 % · y = 화면 높이의 % · s = 너비(칸 너비의 % · 컴퓨터 메뉴만 px) · r = 기울기 · o = 화면 밖으로 내민 만큼(0~1)
   컴퓨터 · 태블릿의 칸 = 글이 있는 가운데 폭(--side 안쪽) → 화면 폭이 달라져도 글 옆 같은 자리, 같은 비율 (u 2 · u 없는 것 = 처음에 화면 너비로 적은 것이라 읽을 때 바꿈)
   방문자에게 안 보이는 카테고리는 목록째 안 나가서 스티커도 안 나감 (data.js derive) */
import { esc, $, ib, press, rng, fillR, phone, strip, pickFile, sending } from './kit.js?v=113';
export function stickers(H) {
const D = H.X.D, small = () => innerWidth < 600, key = w => w === 'menu' ? phone() ? 'mm' : 'mw' : w === 'home' ? small() ? 'hm' : 'hw' : small() ? 'pm' : 'pw', main = H.main, menu = $('#menu'), P = strip('stb'), lay = document.createElement('div'); lay.className = 'stks'; lay.dataset.w = 'menu'; menu.append(lay);
let ed = null;   // 자리 잡는 중 { id, w 'home' | 'menu', v { x, y, s, r } | 0, was, key }
const all = () => H.db().boards.filter(b => !b.off).flatMap(b => [{ id: b.id, n: b.name, k: b.stk }, ...(b.sub || []).filter(s => !s.off).map(s => ({ id: b.id + '/' + s.id, n: s.name, k: s.stk }))]).filter(x => x.k && x.k.on && x.k.i).concat((H.db().site.stks || []).filter(k => k.on && k.i).map(k => ({ id: '*' + k.id, n: '', k, pop: k.to && k.to[0] === '@' ? H.db().posts.find(p => '@' + p.id === k.to && !H.gone(p)) : null, to: k.to && H.db().boards.some(b => b.id === k.to || (b.sub || []).some(s => b.id + '/' + s.id === k.to)) ? k.to : '' })));
const on = w => all().filter(x => (x.k.p || 'home') === w || x.k.p === 'both'), box = w => w === 'menu' ? lay : $(`.stks[data-w="${w}"]`, main);
const first = (w, d, i) => w !== 'menu' ? d === 'm' ? { x: 74 - i % 3 * 24, y: 64 + i % 2 * 9, s: 30, r: i % 2 ? 5 : -5 } : { x: 84 - i % 3 * 16, y: 50 + i % 2 * 14, s: 17, r: i % 2 ? 5 : -5, u: 2 } : d === 'm' ? { x: 76, y: 52 + i % 4 * 13, s: 26, r: i % 2 ? 5 : -5 } : { x: 74, y: 78 - i % 4 * 12, s: 100, r: i % 2 ? 5 : -5 };
const at = (x, w, d, i) => { const v = (x.k.at || {})[(w === 'home' || w === 'menu' ? w[0] : 'p') + d]; return v == null ? first(w, d, i) : v && w === 'home' && d === 'w' && !v.u ? { ...v, x: (v.x * 15.36 - 208) / 11.2, s: v.s / 11.2, u: 2 } : v; };
const css = (v, d) => { const t = d === 'm' ? 'm' : ''; return v ? `--x${t}:${+v.x};--y${t}:${+v.y};--s${t}:${+v.s};--r${t}:${+v.r};--o${t}:${+v.o || 0};` : ''; };
const one = (x, w, i) => { const e = ed && ed.id === x.id && ed.w === w ? ed : null, m = e && e.key[1] === 'm' ? e.v || e.was : at(x, w, 'm', i), c = e && e.key[1] === 'w' ? e.v || e.was : at(x, w, 'w', i), to = x.pop ? H.href(x.pop).slice(1) : x.id[0] === '*' ? x.to : x.id; return `<a class="stk${H.db().write ? ' mv' : ''}${m ? '' : ' no-m'}${c ? '' : ' no-w'}${e ? ' ed' + (e.v ? '' : ' hid') : ''}" ${to ? `href="#${esc(to)}" aria-label="${esc(x.pop ? x.pop.title || '글 보기' : x.n || to)}"${x.pop ? ` data-pop="${esc(x.pop.id)}"` : ''}` : 'aria-hidden="true"'} data-id="${esc(x.id)}" draggable="false" style="${css(c, 'w')}${css(m, 'm')}"><img alt="" draggable="false" data-pic="${esc(x.k.i)}" ${x.k.o || c && c.s > (w === 'menu' ? 340 : 30) || m && m.s > 55 ? 'data-full' : 'data-small'} style="aspect-ratio:${+x.k.w || 1}/${+x.k.h || 1}">${e ? '<i class="hd"></i>' : ''}</a>`; };
const list = w => on(w).map((x, i) => one(x, w, i)).join(''), home = () => `<div class="stks" data-w="home">${list('home')}</div>`, page = id => `<div class="stks" data-w="${esc(id)}">${list(id)}</div>`; let had = '';
const draw = () => { const h = list('menu'); if (h === had) return; had = h; lay.innerHTML = h; H.X.paint(lay); };
const again = w => { if (w === 'menu') return draw(); const e = box(w); if (e) { e.innerHTML = list(w); H.X.paint(e); } };

/* ── 자리 잡기: 끌기 · 아래 막대로 크기 · 모서리 점이나 두 손가락으로 크기와 기울기 · 자리 잡을 때만 얇은 테두리, 평소에는 그림 말고 아무것도 안 그림 (테두리 · 그림자 · 움직임 없음 · 사용자 뜻) ── */
const px = () => ed.key === 'mw', num = v => Math.round(v) + (px() ? 'px' : '%'), lim = () => px() ? [36, 320] : ed.key[1] === 'm' ? [8, 110] : [3, 90], tell = () => { const r = $('input', P); if (!r || !ed.v) return; r.value = ed.v.s; fillR(r); r.nextElementSibling.textContent = num(ed.v.s); };
const bar = () => { const [a, b] = lim(); P.innerHTML = `${rng('s', '크기', (ed.v || ed.was).s, a, b, 1, num((ed.v || ed.was).s))}<div class="ibs">${ib('hide', ed.v ? 'eye' : 'eyex', ed.key[1] === 'm' ? '휴대폰에서 숨기기' : '컴퓨터에서 숨기기', ` aria-pressed="${!ed.v}"`)}${ib('zero', 'undo', '처음 자리로')}${ib('x', 'x', '취소')}${ib('ok', 'ok', '다 됐어요')}</div>`; };
const open = y => { document.body.classList.toggle('sticking', y); P.classList.toggle('on', y); P.inert = !y; };
const find = async f => { for (let i = 0; i < 60; i++) { const e = f(); if (e) return e; await new Promise(k => setTimeout(k, 80)); } return null; };
/* 꾹 누르기(주인만) = 보던 자리에서 바로 잡기 · 손을 안 떼고 이어서 끌기 · 바깥을 누르면 저장 */
let inn = 0;   // 스티커나 막대에서 시작한 누름
const hold = (e, ev) => {
    const w = e.closest('.stks').dataset.w, id = e.dataset.id; if (H.held(id, w)) return; const l = on(w), i = l.findIndex(x => x.id === id), ky = key(w), v = i >= 0 && at(l[i], w, ky[1], i); if (!v) return;
    ed = { id, w, stay: 1, key: ky, v: { ...v }, was: { ...v }, zero: first(w, ky[1], i) }; e.classList.add('ed'); e.insertAdjacentHTML('beforeend', '<i class="hd"></i>'); bar(); open(true); H.say('바깥을 누르면 저장돼요'); inn = 1;
    try { e.setPointerCapture(ev.pointerId); } catch (er) {} fingers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); start();
};
for (const b of [main, lay]) { press(b, '.stk', hold, () => !ed && H.db().write); b.addEventListener('touchmove', e => { if (ed && fingers.size && e.cancelable) e.preventDefault(); }, { passive: false });
    b.addEventListener('click', e => { const a = e.target.closest('.stk[data-pop]'), p = a && !(e.metaKey || e.ctrlKey || e.shiftKey) && H.db().posts.find(x => x.id === a.dataset.pop); if (p) { e.preventDefault(); e.stopPropagation(); H.pop(p, a); } }, true); }
/* 첫 화면이나 메뉴에서 그 카테고리로 가는 스티커가 지금 기기에 보이면 → 메뉴에서는 그 이름을 뺌 */
const takes = id => ['home', 'menu'].some(w => on(w).some((x, i) => (x.id[0] === '*' ? x.to : x.id) === id && at(x, w, key(w)[1], i)));
async function place(id, w, back) {
    if (w !== 'home' && w !== 'menu') { if (!box(w)) location.hash = w; if (!await find(() => !main.classList.contains('out') && box(w))) return; } else if (w === 'home') { if (!$('.hero', main)) location.hash = ''; if (!await find(() => $('.hero', main) && !main.classList.contains('out') && box('home'))) return; } else if (phone()) H.openMenu(true);
    const l = on(w), i = l.findIndex(x => x.id === id), ky = key(w), d = ky[1]; if (i < 0) return; const v = at(l[i], w, d, i);
    ed = { id, w, back, key: ky, v: v && { ...v }, was: v ? { ...v } : first(w, d, i), zero: first(w, d, i) }; again(w); bar(); open(true); H.say('끌어서 옮기고, 아래 막대로 크기를 바꿔요');
    const e = $('.stk.ed', box(w)), b = e && e.getBoundingClientRect(); if (b && w !== 'menu' && (b.bottom > innerHeight - 90 || b.top < 60)) scrollTo({ top: scrollY + b.top - innerHeight / 2 + b.height / 2, behavior: 'smooth' });
}
const stop = back => { const e = ed; ed = null; fingers.clear(); open(false); if (!e) return; again(e.w); if (e.stay) return; if (e.w === 'menu' && phone()) H.openMenu(false); if (back) e.back ? e.back() : location.hash = 'manage/menu'; };
const save = () => { const e = ed; if (e.stay && JSON.stringify(e.v) === JSON.stringify(e.was)) return stop(); const v = e.v && Object.fromEntries(Object.entries(e.v).map(([k, n]) => [k, Math.round(n * 100) / 100])); ed = null; try { edit(e.id, k => { k.at = { ...k.at, [e.key]: v || 0 }; }); } catch (er) { ed = e; return H.oops(er); } ed = e; stop(1); H.say(v ? e.stay ? '자리를 옮겼어요' : '스티커를 붙였어요' : (e.key[1] === 'm' ? '휴대폰' : '컴퓨터') + '에서는 안 보여요', 0, 1); };
const edit = (id, fn) => { D.quick((A, B) => { if (id[0] === '*') { const k = (B.site.stks || []).find(y => '*' + y.id === id); if (k) fn(k); return; } const [b, s] = id.split('/'), y = B.boards.find(z => z.id === b), x = s && y ? (y.sub || []).find(z => z.id === s) : y; if (!x) return; const k = JSON.parse(JSON.stringify(x.stk || {})); fn(k); x.stk = k; }); H.sync(); };
const show = () => { const e = $('.stk.ed'); if (!e) return; const v = ed.v || ed.was, t = ed.key[1] === 'm' ? 'm' : ''; for (const k of 'xysro') e.style.setProperty('--' + k + t, v[k]); tell(); };
const fingers = new Map(); let g = null;
const start = () => { const p = [...fingers.values()], e = $('.stk.ed'), b = e.getBoundingClientRect(), c = { x: b.left + b.width / 2, y: b.top + b.height / 2 }, hd = p.length === 1 && p[0].hd, a = hd ? c : p[0], z = hd ? p[0] : p[1]; g = { v: { ...ed.v }, m: p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : { ...p[0] }, hd, c, sy: scrollY, d: z && Math.hypot(z.x - a.x, z.y - a.y), r: z && Math.atan2(z.y - a.y, z.x - a.x) }; };
/* 칸: 컴퓨터 · 태블릿의 첫 화면 = 글이 있는 가운데 폭 · 그 밖은 상자 그대로 → x · s 가 이 폭의 % */
const frame = b => { if (ed.w === 'menu' || ed.key[1] === 'm') return { l: 0, w: b.width }; const l = phone() ? 22 : Math.max(40, b.width / 2 - 560); return { l, w: b.width - 2 * l }; };
const hang = (v, b, f) => {   // 가운데는 늘 화면 안 · 화면 밖으로 내민 만큼을 적어 두고 어느 폭에서나 그만큼만 내밀게
    const half = (px() ? v.s : v.s * f.w / 100) / 2, c = Math.min(b.width, Math.max(0, f.l + v.x * f.w / 100)); v.x = (c - f.l) / f.w * 100; v.o = Math.min(1, Math.max(0, 1 - Math.min(c, b.width - c) / half)); };
const size = s => { const [a, b] = lim(); return Math.min(b, Math.max(a, s)); };
const move = () => {
    const p = [...fingers.values()], b = box(ed.w).getBoundingClientRect(), fw = frame(b), m = p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : p[0], a = g.hd ? g.c : p[0], z = g.hd ? p[0] : p[1], v = { ...g.v };
    if (!g.hd) { v.x = g.v.x + (m.x - g.m.x) / fw.w * 100; v.y = Math.min((ed.w !== 'menu' ? Math.max(b.height, innerHeight) : innerHeight) / innerHeight * 100, Math.max(2, g.v.y + (m.y - g.m.y) / innerHeight * 100)); }
    if (z && g.d > 4) { v.s = size(g.v.s * Math.hypot(z.x - a.x, z.y - a.y) / g.d); let r = g.v.r + (Math.atan2(z.y - a.y, z.x - a.x) - g.r) * 180 / Math.PI; r = ((r + 180) % 360 + 360) % 360 - 180; v.r = Math.abs(r) < 3 ? 0 : r; }
    hang(v, b, fw); ed.v = v; show();
};
addEventListener('pointerdown', e => { const s = ed && e.target.closest('.stk.ed'); inn = ed && (s || P.contains(e.target)); if (!ed || P.contains(e.target)) return; if (!s || !ed.v) return; e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch (er) {} fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, hd: e.target.matches('.hd') }); start(); }, true);
addEventListener('pointermove', e => { const f = ed && fingers.get(e.pointerId); if (!f) return; f.x = e.clientX; f.y = e.clientY; move(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (fingers.delete(e.pointerId) && fingers.size && ed) start(); });
document.addEventListener('click', e => { if (ed && !P.contains(e.target) && !e.target.closest('#say,.cv-ask')) { e.preventDefault(); e.stopPropagation(); if (ed.stay && !inn) save(); } }, true);
addEventListener('hashchange', () => { if (ed) stop(); }); addEventListener('keydown', e => { if (ed && e.key === 'Escape') stop(1); });
addEventListener('resize', () => { if (ed && ed.key !== key(ed.w)) stop(); });
P.addEventListener('input', e => { if (ed && ed.v && e.target.dataset.r === 's') { ed.v.s = +e.target.value; const b = box(ed.w).getBoundingClientRect(); hang(ed.v, b, frame(b)); show(); } });   // 밀면 그 자리에서 바로 그 크기로
P.addEventListener('click', e => { const b = e.target.closest('button'), a = b && b.dataset.a; if (!a || !ed) return; if (a === 'ok') return save(); if (a === 'x') return stop(1); if (a === 'zero') ed.v = { ...ed.zero }; if (a === 'hide') { if (ed.v) { ed.was = ed.v; ed.v = 0; } else ed.v = { ...ed.was }; } again(ed.w); bar(); });
/* 디자인에서 넣은 것 */
const free = () => H.db().site.stks || [], add = o => { const id = Date.now().toString(36); D.quick((A, B) => { (B.site.stks = B.site.stks || []).push({ id, on: 1, ...o }); }); H.sync(); return '*' + id; }, drop = id => { D.quick((A, B) => { B.site.stks = (B.site.stks || []).filter(k => '*' + k.id !== id); if (!B.site.stks.length) delete B.site.stks; }); H.sync(); };
const pick = async () => { const [f] = await pickFile('image/*'), o = f && await UI.photo(1); if (!o) return null; const m = await D.bitmap(f), w = m.width, h = m.height; if (m.close) m.close(); const [i] = await D.upload([f], (a, n, v) => H.say(sending(a, n), 1, 0, v), o.keep); H.hush(); return { i, w, h, ...(o.keep ? { o: 1 } : {}) }; };
return { home, page, draw, again, free, add, drop, pick, place, edit, takes, busy: () => !!ed };
}
