/* 시작 · 본문과 사진 그리기 · 글쓰기 열기 (화면은 전부 skin/skin.js) */
import { chat } from './bub.js?v=105';
import * as D from './data.js?v=105';
import { card, intake } from './card.js?v=105';
import * as K from '../skin/skin.js?v=105';
import { paint as marks } from './marks.js?v=105';
import { $, press, fade, ymd } from '../skin/kit.js?v=105';
const app = document.getElementById('app');
const RES = ['home', 'login', 'lock', 'manage', 'write', 'edit', 'tag', 'search', 'guest', 'banner', 'all'];   // 카테고리 주소로 못 쓰는 이름
let ui = null;
export const view = () => Object.assign(D.db(), { owner: D.owner(), write: D.canWrite() });
const own = () => import('./owner.js?v=105');
export const parts = () => location.hash.slice(1).split('/').map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } });
export const okBoard = s => /^[a-z][a-z0-9_-]{0,20}$/.test(s) && !RES.includes(s);

/* ---------- 사진 · 본문 ---------- */
export function paint(box) {   // data-pic(+ data-small · data-full = 작은 것 먼저 큰 것으로) · 배경 칸은 data-src · data-bg
    const see = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { see.unobserve(e.target); fill(e.target); } }), { rootMargin: '600px' });
    box.querySelectorAll('[data-pic],[data-src],[data-bg]').forEach(x => see.observe(x));
    const l = box.querySelectorAll('[data-body]'); if (!l.length) return; const all = D.db().posts, near = new IntersectionObserver(q => q.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); whole(e.target, all.find(p => p.id === e.target.dataset.body)); } }), { rootMargin: '1200px' }); l.forEach(x => { x.style.minHeight = (TALL.get(x.dataset.body) || 0) + 'px'; near.observe(x); });   // 본문까지 보이는 목록 (Days)
}
const TALL = new Map();   // 본문 높이 (돌아왔을 때 보던 자리로 바로 가게)
async function whole(x, p) {
    try { const o = await D.body(p); if (o.lk) x.append(Object.assign(document.createElement('p'), { className: 'd', textContent: D.lkText() })); else { mount(x, o.b, o); if (p.mk && !o.html) marks(x, p.mk); } } catch (e) { x.innerHTML = '<p class="d">본문을 불러오지 못했어요</p>'; }
    x.style.minHeight = ''; x.dataset.ok = ''; TALL.set(p.id, x.offsetHeight); if (!x.closest('.out')) fade(x, 500);
}
async function fill(x) {
    const r = x.dataset.pic || x.dataset.src || x.dataset.bg, img = x.nodeName === 'IMG';
    const put = u => { if (!u) return; if (!img) { x.style.backgroundImage = `url("${u}")`; return; } const was = x.getAttribute('src'); x.src = u; if (!was) { x.style.opacity = 0; x.decode().catch(() => {}).then(() => { x.style.opacity = ''; if (!x.closest('.out')) fade(x, 450); }); } };
    try { put(await D.pic(r, 'small' in x.dataset || 'bg' in x.dataset || 'full' in x.dataset)); if ('full' in x.dataset) put(await D.pic(r)); } catch (e) { x.classList.add('no'); }
}
function html(src, box) {   // HTML 글은 따로 된 틀 안에서 (스크립트는 안 돎 · 바깥 사진은 안 불러옴)
    const f = document.createElement('iframe'), cs = getComputedStyle(box); f.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox'); f.scrolling = 'no';
    f.srcdoc = `<meta charset="utf-8"><link rel="stylesheet" href="${new URL('../skin/font.css?v=105', import.meta.url).href}"><style>body{margin:0;font:${cs.fontSize}/${parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || 1.8} ${cs.fontFamily.replace(/["<]/g, "'")};color:${cs.color};word-break:keep-all;overflow-wrap:anywhere}img{max-width:100%;height:auto}${'bare' in box.dataset ? '*,*::before,*::after{box-sizing:border-box}' : ''}</style>${src.replace(/\ssrc=(["']?)(?=pic:)/g, ' data-pic=$1')}`;   // 올린 사진은 푼 다음에 (그대로 두면 브라우저가 그 주소를 먼저 열어 보려다 막힘)
    f.onload = () => {
        const d = f.contentDocument, fit = () => { f.style.height = '0'; f.style.height = Math.max(24, d.documentElement.scrollHeight) + 'px'; }; fit(); f.fit = fit;
        d.querySelectorAll('a[href]').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; }); d.querySelectorAll('form').forEach(x => x.remove());
        d.querySelectorAll('img[data-pic]').forEach(i => { D.pic(i.dataset.pic).then(u => { i.src = u; }, () => {}); }); d.addEventListener('load', fit, true); d.addEventListener('toggle', fit, true); d.fonts.ready.then(fit); if (box.id === 'body') box.dispatchEvent(new Event('framed')); new ResizeObserver(() => { if (f.clientWidth !== f._w) { f._w = f.clientWidth; fit(); } }).observe(f);
    };
    return f;
}
/* 번역 크기 = 보기 설정 '모든 글' 것 (이 글만 정한 것은 post.js fit 이 #body 에) */
export const trSize = () => { const t = ((D.db().site || {}).view || {}).t, s = document.documentElement.style; if (t) s.setProperty('--trz', +t + 'px'); else s.removeProperty('--trz'); };
export function mount(box, text, o) {
    box.innerHTML = ''; if (o.html) return box.append(html(text, box));
    if (o.im) { box.innerHTML = chat(o.im); return paint(box); }
    trSize(); const r = Txt.render(text, { chars: o.chars, talk: o.talk, up: o.up }); box.innerHTML = r.html; box.querySelectorAll('.tx-html').forEach(x => { const b = r.blocks[+x.dataset.b]; if (!x.classList.contains('tx-st')) return x.append(html(b, box)); Txt.st.put(x, b).querySelectorAll('img[src^="pic:"]').forEach(i => { const u = i.getAttribute('src'); i.removeAttribute('src'); D.pic(u).then(v => { i.src = v; }, () => {}); }); }); paint(box);
}

/* 인물 · 상태창 = 설정에서 고친 것 (site.cast) 먼저, 없으면 처음 것 · 상태창은 고친 틀이 없으면 처음 틀 */
const mine = (y, x) => !!y && !!y.was && y.was.includes(String(x.c).toLowerCase());   // 저장해 둔 색이 예전 기본색 그대로면 지금 기본색으로
const oldCast = (l, d) => l.map(x => { const y = d.find(z => z.n === x.n); return y && y.b ? { ...x, b: 1, ...(mine(y, x) ? { c: y.c } : {}) } : x; }).concat(d.filter(y => y.b && !l.some(x => x.n === y.n)));   // v 없음 = 예전에 저장한 인물: 늘 보이는 사람 표시 · 새로 생긴 사람을 더함
/* 기본 인물의 이름이 바뀌면(pn = 예전 기본 이름) 저장해 둔 것도, 글 속 대사에 적힌 것도 새 이름으로 보임 (원문은 그대로 · text.js say) */
const renamed = (l, d) => l && l.map(x => { const y = d.find(z => z.pn && z.pn === x.n); return !y || l.some(z => z.n === y.n) ? x : { ...x, n: y.n, al: (x.al || []).filter(a => a !== y.n && a !== y.pn) }; });
export const cast = (c, d) => { d = d || { who: [], st: [] }; c = c || {}; c = { ...c, who: renamed(c.who, d.who) }; return { who: (!c.who ? d.who : c.v ? c.who.map(x => { const y = d.who.find(z => z.n === x.n); return mine(y, x) ? { ...x, c: y.c } : x; }) : oldCast(c.who, d.who)).map(x => { const y = d.who.find(z => z.pn && z.n === x.n); return y ? { ...x, pn: y.pn } : x; }).map(x => 'i' in x ? x : { ...x, i: (d.who.find(y => y.i && y.n === x.n) || {}).i }), st: (c.st || d.st).map(x => x.code ? x : { ...x, code: (d.st.find(y => y.tag === x.tag) || {}).code }) }; };

/* ---------- 글쓰기 ---------- */
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('글쓰기를 불러오지 못했어요')); document.head.append(s); });
const flat = (bs, gal) => bs.filter(b => gal ? b.k === 'gal' : !/^(gal|th|im)$/.test(b.k)).flatMap(b => [{ id: b.id, name: b.name, k: b.k }, ...(b.sub || []).map(s => ({ id: b.id + '/' + s.id, name: b.name + ' › ' + s.name, k: b.k }))]);   // 글쓰기 창에서는 하위도 한 줄로
const words = (text, o) => { const x = document.createElement('div'); x.innerHTML = o.html ? new DOMParser().parseFromString(text, 'text/html').body.textContent.replace(/[&<]/g, '') : Txt.render(text, { chars: o.chars, talk: o.talk }).html; x.querySelectorAll('.tx-html, style').forEach(y => y.remove()); x.querySelectorAll('p, div').forEach(y => y.append(' ')); return x.textContent.trim().replace(/\s+/g, ' ').slice(0, 110); };
/* 새 글이 들어갈 곳: 그 메뉴의 연필로 열었으면(to) 거기 · 아니면 설정에서 정한 곳 ('*' = 보던 메뉴) · 처음 = log */
const landing = (bs, to, last, w) => [to && last.startsWith(to + '/') ? last : to, w.b === '*' ? last : w.b || 'log', 'log'].find(i => i && bs.some(b => b.id === i)) || (bs.find(b => b.id !== 'notice') || bs[0]).id;
/* 열어 둔 사이에 새 코드가 올라왔으면 새로고침하고 이어서 연다 (옛 화면이 새 글쓰기 파일을 받으면 서로 안 맞음) */
const MINE = new URL(import.meta.url).search;
async function stale() {
    try {
        const m = /engine\/app\.js(\?v=\d+)/.exec(await (await fetch('./?' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(4000) })).text()); if (!m || m[1] === MINE || sessionStorage.getItem('fresh') === m[1]) return false;
        await D.flush(); sessionStorage.setItem('fresh', m[1]); location.reload(); return true;
    } catch (e) { return false; }   // 끊겨 있으면 있는 것으로
}
export async function write(id, to) {
    if (window.Editor && Editor.isOpen()) return; if (await stale()) return; const d = view(), p = id && d.posts.find(x => x.id === id); let o = null; const at = location.hash;
    try {
        if (!window.Editor) { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = new URL('write.css?v=105', import.meta.url).href; await Promise.all([load(new URL('write.js?v=105', import.meta.url).href), new Promise(ok => { c.onload = c.onerror = ok; document.head.insertBefore(c, $('#skin')); })]); }
        if (id && !p) throw new Error('글을 찾지 못했어요'); if (p) o = await D.body(p);
    } catch (e) { await UI.say(e.message); location.hash = p ? K.href(p).slice(1) : ''; return; }
    if (location.hash !== at || Editor.isOpen()) return; trSize();
    let bs = flat(d.boards), first = null; if (!bs.length && !p) { first = { id: 'log', name: 'Log' }; bs = [first]; }   // 첫 글
    const path = x => x.board + (x.sub ? '/' + x.sub : ''), last = ui.last(), posts = d.posts.map(x => Object.assign({}, x, { board: path(x) }, x === p ? { chars: o.chars, html: o.html, talk: o.talk, up: o.up, img: x.ai ? '' : x.img, lock: x.lk, pw: D.lockOf(x.id).pw } : {}));
    if (p && !bs.some(b => b.id === path(p))) bs.push({ id: path(p), name: path(p) });
    Editor.open(id, {
        db: () => ({ boards: bs, posts }), today: () => ymd(new Date()),
        board: () => landing(bs, to, last, d.site.wr || {}), first: () => d.site.wr || {},
        imgUrl: r => D.pic(r, 1), mount, loadText: async () => o.b, upload: D.upload, pics: D.pics, draft: D.draft, fail: t => UI.say(t),
        basePw: () => D.lockOf('').base, intake, okBoard: s => okBoard(s) && !d.boards.some(b => b.id === s),
        publish: (e, text, nb, busy) => {
            const [b, s] = e.board.split('/'), im = !e.img && /pic:\d+\/[0-9a-f]{20}\/[\w-]{43}/.exec(text);
            return D.publish(Object.assign({}, e, { board: b, sub: s || '', x: e.summary ? '' : words(text, e) }, im ? { img: im[0], ai: 1 } : {}, { cd: e.html && (bs.find(x => x.id === e.board) || {}).k === 'htm' ? card(text) : '' }), text, nb || first, busy);
        },
        press, places: () => { const l = flat(d.boards, 1); return l.length ? l.map(b => [b.id, b.name]) : [['gallery', 'Gallery (새로 만들기)']]; },
        gallery: async (files, o, step) => {
            const [b, s] = o.at.split('/'), has = d.boards.find(x => x.id === b && x.k === 'gal'), id = has ? b : d.boards.some(x => x.id === b) ? 'photos' : b;
            await D.photos(files, { ...o, board: id, sub: s || '', nb: has ? null : { id, name: 'Gallery', k: 'gal' } }, step); return '#' + id + (s ? '/' + s : '');
        },
        where: async r => (await D.where(r)).map(x => { const b = d.boards.find(y => y.id === x.board); return [K.href(x), (x.title || (x.ph ? '제목 없는 사진' : '제목 없음')) + (b ? ' · ' + b.name : '')]; }),
        leave: (h, t) => { ui.sync(); if (location.hash === h) ui.go(); else location.hash = h.slice(1); if (t) ui.say(t); },
        back: i => { const t = i && D.db().posts.find(x => x.id === i), h = t ? K.href(t).slice(1) : ui.last(); ui.sync(); if (location.hash.slice(1) === h) ui.go(); else location.hash = h; }
    });
}

/* ---------- 시작 ---------- */
let busy = 0, on = false;
/* 브라우저가 예전 첫 화면을 10분쯤 기억함 → 새 판이 나왔으면 한 번만 새로 엶 */
const VER = +new URL(import.meta.url).searchParams.get('v') || 0;
async function newer() {
    const u = location.pathname, ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
    try {
        const r = await fetch(u + '?t=' + Date.now(), { cache: 'no-store', signal: ac.signal }), m = r.ok && /app\.js\?v=(\d+)/.exec(await r.text());
        if (!m || +m[1] <= VER || sessionStorage.getItem('ar_new') === m[1] || window.Editor && Editor.isOpen()) return false;
        await fetch(u, { cache: 'reload', signal: ac.signal }); if (on) return false; sessionStorage.setItem('ar_new', m[1]); location.reload(); return true;   // 이미 화면이 나왔으면 다음에 열 때 (보다가 깜빡이지 않게)
    } catch (e) { return false; } finally { clearTimeout(tm); }
}
const fresh = newer();
const unwait = () => document.body.classList.remove('wt');   // 작은 창이 나왔으면 기다림 표시 끄기
export async function boot() {
    if (busy) return; busy = 1;   // 여는 중에 주소가 바뀌어도 한 번만
    try {
        const st = await D.start();
        if (st === 'new') { if (parts()[0] === 'login') return unwait(), (await own()).setup(); app.innerHTML = K.note('준비 중이에요'); return unwait(); }
        if (st === 'gate') {
            if (parts()[0] === 'login') return unwait(), (await own()).login(); app.innerHTML = K.gate(); unwait();
            $('#gate').onsubmit = async e => { e.preventDefault(); const f = e.target, b = $('button', f), er = $('.err', f); b.disabled = true; er.textContent = ''; try { await D.visitor(f.elements.pw.value); await go(); } catch (x) { b.disabled = false; er.textContent = x.name === 'OperationError' ? '비밀번호가 맞지 않아요' : x.message; } }; return;
        }
        await go();
    } catch (e) { console.error(e); if (await fresh) return; app.innerHTML = K.note(e.message || '열지 못했어요', 1, VER); unwait(); } finally { busy = 0; }
}
export async function go() {
    if (!ui) { const pack = await D.skin().catch(e => { console.error(e); return null; });   // 모양을 못 받아도 블로그는 열림
        if (await Promise.race([fresh, new Promise(k => setTimeout(k, 1200))])) return; if (app.firstElementChild) await app.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease' }).finished.catch(() => {});
        Txt.cast = () => cast(D.db().site.cast, pack && pack.cast);
        app.innerHTML = ''; ui = K.start({ D, pack, view, parts, paint, mount, write, own, okBoard, words, cast, flat }); }
    on = true; ui.sync(); await ui.go();
    D.due().then(x => { if (x) { ui.sync(); ui.go(); } }).catch(e => console.warn(e));
}
addEventListener('hashchange', () => { if (!on) return boot(); if (window.Editor && Editor.isOpen() && !/^(write|edit)$/.test(parts()[0])) Editor.shut(); ui.go(); });
document.addEventListener('click', e => { if (e.target.closest('[data-again]')) location.replace(location.pathname + '?t=' + Date.now() + location.hash); });   // 기억해 둔 예전 화면을 안 쓰게 주소를 바꿔서
if (/^\?t=\d+$/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
if (top !== self) document.documentElement.textContent = ''; else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();   // 다른 사이트가 틀 안에 넣어 띄우면 안 열림
