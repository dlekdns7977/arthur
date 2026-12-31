/* 화면 넘기기 · 글 보기 (모양은 skin/skin.js) */
import * as D from './data.js?v=1';
import * as K from '../skin/skin.js?v=1';
const app = document.getElementById('app'), $ = (s, r) => (r || document).querySelector(s), esc = K.esc;
const RES = ['login', 'manage', 'write', 'edit', 'tag', 'search', 'guest', 'all'];   // 카테고리 주소로 못 쓰는 이름
let more = 30, seq = 0, noteM;
export const toast = async (t, o) => (await (noteM = noteM || import('./toast.js?v=1'))).toast(t, o);
export const view = () => Object.assign(D.db(), { owner: D.owner(), write: D.canWrite() });
const own = () => import('./owner.js?v=1');

/* ---------- 사진 · 본문 ---------- */
export function paint(box) {
    const see = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { see.unobserve(e.target); fill(e.target); } }), { rootMargin: '600px' });
    box.querySelectorAll('[data-pic],[data-src],[data-bg]').forEach(x => see.observe(x));
}
const fill = x => D.pic(x.dataset.pic || x.dataset.src || x.dataset.bg, 'small' in x.dataset || 'bg' in x.dataset).then(u => { if (!u) return; if (x.nodeName === 'IMG') x.src = u; else x.style.backgroundImage = `url("${u}")`; }, () => { x.classList.add('no'); });
function html(src) {   // HTML 글은 따로 된 틀 안에서 (스크립트는 안 돎 · 바깥 사진은 안 불러옴)
    const f = document.createElement('iframe'), cs = getComputedStyle(document.body); f.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox'); f.scrolling = 'no';
    f.srcdoc = `<meta charset="utf-8"><style>body{margin:0;font:${cs.fontSize}/1.8 ${cs.fontFamily.replace(/["<]/g, "'")};color:${cs.color};word-break:keep-all;overflow-wrap:anywhere}img{max-width:100%;height:auto}</style>${src}`;
    f.onload = () => {
        const d = f.contentDocument, fit = () => { f.style.height = '0'; f.style.height = Math.max(24, d.documentElement.scrollHeight) + 'px'; }; fit();
        d.querySelectorAll('a[href]').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; }); d.querySelectorAll('form').forEach(x => x.remove());
        d.querySelectorAll('img').forEach(i => { const r = i.getAttribute('src') || ''; if (r.startsWith('pic:')) D.pic(r).then(u => { i.src = u; }, () => {}); }); d.addEventListener('load', fit, true); d.addEventListener('toggle', fit, true); new ResizeObserver(() => { if (f.clientWidth !== f._w) { f._w = f.clientWidth; fit(); } }).observe(f);
    };
    return f;
}
export function mount(box, text, o) {
    box.innerHTML = ''; if (o.html) return box.append(html(text));
    const r = Txt.render(text, { chars: o.chars }); box.innerHTML = r.html; box.querySelectorAll('.tx-html').forEach(x => x.append(html(r.blocks[+x.dataset.b]))); paint(box);
}

/* ---------- 화면 ---------- */
const parts = () => location.hash.slice(1).split('/').map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } });
const has = (p, q) => (p.title + ' ' + (p.summary || '') + ' ' + (p.tags || []).join(' ')).toLowerCase().includes(q.toLowerCase());
export async function show(keep) {
    const me = ++seq, [a, b] = parts(), d = view(); if (window.Editor && Editor.isOpen() && !/^(write|edit)$/.test(a)) Editor.shut();
    if (a === 'login' || a === 'manage') { const O = await own(); if (me !== seq) return; return a === 'login' && !d.owner ? O.login() : O.manage(d); }
    if ((a === 'write' || a === 'edit') && d.write) return write(a === 'edit' ? b : '');
    const n = /^\d+$/.test(b || '') && +b, p = n && d.posts.find(x => x.n === n);
    app.innerHTML = K.frame(d, p ? p.board : a); const page = $('#page'); let q = a === 'search' ? b || '' : '', T = d.site.title || 'blog';
    if (p) {
        if (a !== p.board) history.replaceState(null, '', K.href(p));   // 카테고리를 옮긴 글
        const l = d.posts.filter(x => x.board === p.board).sort((x, y) => x.date < y.date ? 1 : x.date > y.date ? -1 : y.n - x.n), i = l.indexOf(p);
        document.title = p.title + ' · ' + T; page.innerHTML = K.post(d, p, l[i + 1], l[i - 1]); const box = $('#body'); if (!keep) scrollTo(0, 0);
        try { const o = await D.body(p); if (me === seq) mount(box, o.b, o); } catch (e) { if (me === seq) box.innerHTML = K.note(e.message, 1); }
        page.onclick = async e => {
            const t = e.target.closest('[data-act]'); if (!t) return; if (t.dataset.act === 'edit') { location.hash = 'edit/' + p.id; return; }
            if (!await UI.yes('이 글을 지울까요?\n휴지통에서 30일 동안 되살릴 수 있어요', { danger: 1, ok: '지우기' })) return; t.disabled = true;
            try { await D.remove(p.id); toast('휴지통으로 옮겼어요', { description: p.title }); location.hash = p.board; } catch (er) { t.disabled = false; UI.say('지우지 못했어요.\n' + er.message); }
        };
        return;
    }
    document.title = T; const bd = d.boards.find(x => x.id === a);
    if (!a) page.innerHTML = K.home(d);
    else if (bd && n) page.innerHTML = K.note('글을 찾지 못했어요');
    else if (bd || a === 'tag' || a === 'search' || a === 'all') {
        const base = bd ? d.posts.filter(x => x.board === a) : a === 'tag' ? d.posts.filter(x => (x.tags || []).includes(b)) : d.posts, name = bd ? bd.name : a === 'tag' ? '#' + b : a === 'search' ? '찾기' : '전체'; if (bd) document.title = name + ' · ' + T;
        const draw = () => { page.innerHTML = K.list(d, name, q ? base.filter(x => has(x, q)) : base, q, more); paint(page); };
        draw(); page.onclick = e => { if (e.target.closest('[data-more]')) { more += 30; draw(); } };
        page.addEventListener('submit', e => { e.preventDefault(); q = e.target.elements.q.value.trim(); more = 30; draw(); });
    } else page.innerHTML = K.note('없는 주소예요');
    paint(page); if (!keep) scrollTo(0, 0);
}

/* ---------- 글쓰기 ---------- */
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL(src, import.meta.url).href; s.onload = ok; s.onerror = () => no(new Error('글쓰기를 불러오지 못했어요')); document.head.append(s); });
async function write(id) {
    if (window.Editor && Editor.isOpen()) return; const me = seq, d = view(), p = id && d.posts.find(x => x.id === id); let o = null;
    try {
        if (!window.Editor) { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = new URL('write.css?v=1', import.meta.url).href; await Promise.all([load('write.js?v=1'), new Promise(ok => { c.onload = c.onerror = ok; document.head.append(c); })]); }
        if (id && !p) throw new Error('글을 찾지 못했어요'); if (p) o = await D.body(p);
    } catch (e) { await UI.say(e.message); location.hash = p ? K.href(p).slice(1) : ''; return; }
    if (me !== seq || Editor.isOpen()) return;
    if (!app.firstChild) app.innerHTML = K.frame(d, '');
    if (!d.boards.length && !p) d.boards = [{ id: 'note', name: '글' }];   // 첫 글
    const first = !D.db().boards.length ? d.boards[0] : null, z = x => ('0' + x).slice(-2);
    Editor.open(id, {
        db: () => p ? Object.assign({}, d, { posts: d.posts.map(x => x === p ? Object.assign({}, p, { chars: o.chars, html: o.html }) : x) }) : d,
        today: () => { const t = new Date(); return t.getFullYear() + '-' + z(t.getMonth() + 1) + '-' + z(t.getDate()); }, board: () => d.boards.some(b => b.id === last) ? last : d.boards[0].id,
        imgUrl: r => D.pic(r, 1), mount, loadText: async () => o.b, upload: D.upload, pics: D.pics, draft: D.draft, fail: t => UI.say(t),
        okBoard, publish: (e, text, nb, busy) => D.publish(e, text, nb || first, busy),
        back: i => { const t = i && D.db().posts.find(x => x.id === i); location.hash = t ? K.href(t).slice(1) : last; if (parts()[0] === last || !location.hash) show(); }
    });
}
let last = '';
export const okBoard = s => /^[a-z][a-z0-9_-]{0,20}$/.test(s) && !RES.includes(s);

/* ---------- 시작 ---------- */
let busy = 0;
export async function boot() {
    if (busy) return; busy = 1;   // 여는 중에 주소가 바뀌어도 한 번만
    try {
        const st = await D.start();
        if (st === 'new') { if (parts()[0] === 'login') return (await own()).setup(); app.innerHTML = K.note('준비 중이에요'); return; }
        if (st === 'gate') {
            if (parts()[0] === 'login') return (await own()).login(); app.innerHTML = K.gate();
            $('#gate').onsubmit = async e => { e.preventDefault(); const f = e.target, b = $('button', f), er = $('.err', f); b.disabled = true; er.textContent = ''; try { await D.visitor(f.elements.pw.value); go(); } catch (x) { b.disabled = false; er.textContent = x.name === 'OperationError' ? '비밀번호가 맞지 않아요' : x.message; } }; return;
        }
        go();
    } catch (e) { console.error(e); app.innerHTML = K.note(e.message || '열지 못했어요', 1); } finally { busy = 0; }
}
let on = false;
export function go() { on = true; show(); D.due().then(x => { if (x) show(1); }).catch(e => console.warn(e)); }
addEventListener('hashchange', () => { const a = parts()[0]; more = 30; if (!on) return boot(); if (!RES.includes(a)) last = a || ''; show(); });
document.addEventListener('click', e => { if (e.target.closest('[data-again]')) location.reload(); });
if (top !== self) document.documentElement.textContent = ''; else { last = RES.includes(parts()[0]) ? '' : parts()[0] || ''; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot(); }   // 다른 사이트가 틀 안에 넣어 띄우면 안 열림
