/* 화면 (모양 원본은 잠긴 묶음 · 여기는 움직이는 것만)
   start(X) → { go 주소대로 그리기, sync 자료 새로 읽기, say 알림, last 보던 목록 } · X = app.js 가 주는 것 { D 자료, pack 묶음, view, parts, paint, mount, write, own, okBoard }
   글에서 온 것은 꼭 esc() · 사진 = data-pic (app.js paint 가 채움) · onclick 같은 속성은 막혀 있음 */
import { esc, $, $$, mix, mk, ic, ib, phone, wide, EASE, FLICK, ymd, tagsOf, sending, pict, fade, rise, pushed, pickFile, pan, pans, head, sw, rng, hue, fillR } from './kit.js?v=109';
import { tools } from './post.js?v=109';
import { setting, SEED } from './set.js?v=109';
import { music } from './bgm.js?v=109';
import { picker } from './pick.js?v=109';
import { prof2, putBub } from './sample.js?v=109';
import { rim } from '../engine/bub.js?v=109';
import { duo, ID } from './duo.js?v=109';
import { prm, PID } from './prm.js?v=109';
import { banner } from './bnr.js?v=109';
import { stickers } from './stk.js?v=109';
import { popup } from './pop.js?v=109';
import { threads } from './thr.js?v=109';
import { talks } from './talk.js?v=109';
import { face } from '../engine/card.js?v=109';
export const href = p => '#' + p.board + '/' + p.n;
/* 화면이 열리기 전 (묶음 없이) */
export const gate = () => `<form class="card" id="gate"><h1>비밀번호</h1><input type="password" name="pw" autocomplete="current-password" placeholder="비밀번호" required><p class="err" role="alert"></p><button>들어가기</button></form>`;
export const note = (t, again, v) => `<div class="card"><p>${esc(t)}</p>${again ? '<button type="button" data-again>다시 시도</button>' : ''}${v ? `<p class="d">v${+v}</p>` : ''}</div>`;

const year = () => new Date().getFullYear();
const dayS = d => { const [y, m, z] = String(d || '').split('-'); return z ? (+y === year() ? '' : y + '.') + m + '.' + z : ''; }, dayL = d => String(d || '').replace(/-/g, '.');
const pic = (p, extra) => `<img alt="" data-pic="${esc(p.img)}" ${extra || 'data-small'}>`;
const flag = (k, n) => ` <span class="hh s">${ic(k)}<span class="vh">${n}</span></span>`, pv = p => p.hidden ? flag('eyex', '비공개') : p.at ? flag('time', '예약') : p.lk ? flag('lock', '잠긴 글') : '', sum = p => p.summary || (Txt.cast() && Txt.cast().who || []).reduce((t, w) => w.pn ? t.split(w.pn + ' |').join(w.n + ' |') : t, p.x || '');
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function start(X) {
const ink = e => { X.paint(e); two.forEach(t => t.fill(e)); }, noir = h => two.find(t => t.id === h);   // noir = Notice 안의 검은 탭
let bgm, post, set, pick, bnr, stk, thr, tk, POP, two = [];   // 다른 파일의 화면 조각 (맨 아래에서 연결)
const PK = X.pack || { css: '', sym: {}, img: {} }, B = document.body, SY = Object.keys(PK.sym);
const css = document.createElement('style'); css.id = 'skin'; css.textContent = PK.css; document.head.append(css);
B.classList.add('opening', 'boot', 'wt');
B.insertAdjacentHTML('beforeend', `<div id="view" aria-hidden="true"><i class="win"></i><i class="pale"></i><i class="stg"></i><i class="ash"></i></div><canvas id="fall" aria-hidden="true"></canvas>
<header id="top"><a class="name" href="#"></a><button id="bb" type="button" aria-label="음악" aria-expanded="false" hidden>${ic('note')}<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button><button id="mbtn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></header>
<nav id="menu" aria-label="메뉴"><div class="in"></div></nav><main id="main" tabindex="-1"></main><div id="dock" hidden></div><div id="say" role="status"><span></span><button type="button">되돌리기</button><i></i></div><dialog id="big"></dialog>`);
const main = $('#main'), menu = $('#menu'), view = $('#view'), dlg = $('#big');
const sym = k => PK.sym[k] ? `<svg class="s" viewBox="0 0 48 48" aria-hidden="true">${PK.sym[k]}</svg>` : '', symOf = p => sym(SY[p.n % (SY.length || 1)]);
let sayT; const say = (t, stay, un, bar) => { const s = $('#say'), y = bar >= 0; s.classList.toggle('bar', y); if (y) s.style.setProperty('--p', bar);   // bar = 0~1 얼마나 했는지
    s.firstChild.textContent = t; s.classList.toggle('un', !!(un && X.D.canUndo())); s.classList.add('on'); clearTimeout(sayT); if (!stay) sayT = setTimeout(hush, un ? 4200 : 2600); }, hush = () => $('#say').classList.remove('on');
$('#say button').onclick = () => undo(false, 1);
const oops = e => { hush(); console.warn(e); UI.say('하지 못했어요.\n' + e.message); };

/* ── 자료 ── */
const D0 = { bg: 'win', fog: .95, glass: 1, pt: 0, scene: 1, recent: 1, gallery: 1 };
let db, cats = [], D = { ...D0 }, ST = {}, my = null;   // ST = 저장 전에 고른 목록 모양
const site = () => db.site, title = () => site().named && site().title || PK.name || site().title || 'Blog';
const line = () => site().sub || PK.line || '';
const fresh = () => { db = X.view(); if (cur) cur = db.posts.find(p => p.id === cur.id) || cur; for (const k of ['th', 'im']) rim(k, (db.site.face || {})[k]); if (post) post.thFit(); };
const sync = () => {
    fresh(); if (!DP.on()) { D = { ...D0, ...db.site.look }; ST = {}; }
    cats = [{ id: 'home', n: 'Home' }].concat(db.boards.map(b => ({ id: b.id, n: b.name, k: b.k === 'gal' ? 'wall' : b.k || 'list', st: ST[b.id] || b.st || (b.k === 'gal' ? 'wall' : 'web'), off: b.off, v: b.off ? 'off' : b.lc ? 'shut' : b.v || (X.D.inRoom(b.id) ? 'lock' : ''), b, sub: (l => l.length ? l : null)((b.sub || []).filter(s => !s.off).map(s => ({ id: b.id + '/' + s.id, n: s.name, v: s.lc ? 'shut' : s.v || (X.D.inRoom(b.id + '/' + s.id) ? 'lock' : ''), st: ST[b.id + '/' + s.id] || s.st }))) })));
    if (two.length) { let n = cat('notice'); if (!n) cats.splice(1, 0, n = { id: 'notice', n: 'Notice', k: 'list', st: 'list' }); n.sub = [...(PK.duo ? [{ id: ID, n: 'Profile' }] : []), ...(PK.prm ? [{ id: PID, n: 'Prompt' }] : []), ...(n.sub || [])]; }   // 메뉴나 글을 지워도 이 탭들은 남음
    $('.name').innerHTML = mix(title()); drawMenu(); if (cats.some(c => c.k === 'htm')) stgPic(); if (bgm) bgm.draw(); useDesign(); appIcon();
};
const appIcon = () => { const v = '?v=' + (+site().icon || 0); $$('link[rel="apple-touch-icon"],link[rel="icon"]').forEach(l => { if (!l.href.endsWith(v)) l.href = 'icon.png' + v; }); const m = $('meta[name="apple-mobile-web-app-title"]'); if (m) m.content = title(); };
const cat = id => cats.find(c => c.id === id), cid = p => p.board + (p.sub ? '/' + p.sub : ''), cname = p => { const c = cat(p.board); return c && c.sub && (c.sub.find(s => s.id === cid(p)) || {}).n || (c ? c.n : p.board); };
const isH = p => !!p && (cat(p.board) || {}).k === 'htm';
const shown = l => l.filter(p => !p.th);   // 스레드는 Home · All · 앞뒤 글에 안 섞음 (찾기 · 태그 · 하트에는 나옴)
const words = () => db.posts.filter(p => !p.ph && !gone(p)), gals = () => cats.filter(c => c.k === 'wall' && !c.v);
/* 카테고리마다 누가 보는지 (v): '' 모두 · lock 비밀번호 · shut 아직 안 연 잠금 (방문자) · own 나만 · off 숨김 = 주인 화면에서도 Setting 에만 */
const vis = p => { const c = cat(p.board), s = c && c.b && p.sub && (c.b.sub || []).find(x => x.id === p.sub); return !c ? '' : c.v || s && (s.off ? 'off' : s.v) || (p.sub && X.D.inRoom(cid(p)) ? 'lock' : ''); }, gone = p => vis(p) === 'off';
const shutC = (c, h) => c && (c.v === 'shut' ? c.id : ((c.sub || []).find(s => s.id === h && s.v === 'shut') || {}).id || ''), vm = c => c.v ? `<i class="vm">${ic(c.v === 'own' ? 'me' : 'lock')}</i>` : '';

/* ── 메뉴 (하위는 접힌 게 기본 · 이름을 누르면 펴짐) ── */
const opened = new Set();
const drawMenu = () => {
    let i = 0; const st = () => `style="--i:${i++}"`, q = $('#q'), qv = q ? q.value : '', nt = cat('notice'), on = k => !(site().qoff || []).includes(k) && !(k === 'notice' && nt && nt.off);   // on = Setting 에서 안 끈 것 · 공지 · 검색 · 배너 · 방명록 = 오른쪽 위 작은 글자 (.qk)
    const out = c => stk && stk.takes(c.id);   // 스티커로 가는 것은 이름을 뺌 (안 보이는 기기에서는 그대로)
    $('.in', menu).innerHTML = cats.filter(c => !c.off && c.id !== 'notice' && !out(c)).map(c0 => {
        const sub = (c0.sub || []).filter(s => !out(s)), c = { ...c0, sub: sub.length ? sub : null };
        const a = `<a class="row st" ${st()} href="#${c.id === 'home' ? '' : esc(c.id)}" data-id="${esc(c.id)}"${c.sub ? ` aria-expanded="${opened.has(c.id)}"` : ''}><span>${mix(c.n)}${vm(c)}</span></a>`;
        return c.sub ? `<div class="pair ${opened.has(c.id) ? 'open' : 'shut'}">${a}<div class="fold"><div>${[{ id: c.id, n: 'All' }, ...c.sub].map((s, j) => `<a class="row sub" style="--j:${j}" href="#${esc(s.id)}" data-id="${esc(s.id)}"><span>${mix(s.n)}${c.v ? '' : vm(s)}</span></a>`).join('')}</div></div></div>` : a;
    }).join('') + `<div class="ft"><div class="own st" ${st()}><button type="button" data-key aria-label="${db.owner ? '로그아웃' : '로그인'}">${ic(db.owner ? 'out' : 'key')}</button>${db.owner ? '<span class="ol">' + (db.write ? '<a href="#write">Write</a><button type="button" data-design>Design</button>' : '') + (db.posts.some(p => (p.mk || []).some(m => /^hl:/.test(m.k))) ? '<a href="#marks">Marks</a>' : '') + '<a href="#manage">Setting</a><button type="button" data-lock>Lock</button></span>' : ''}</div></div>
<div class="qk">${on('notice') && (nt || db.write) ? `<a href="#${PK.duo ? ID : 'notice'}" data-id="notice"><span>${mix(nt ? nt.n : 'Notice')}</span></a>` : ''}${on('search') ? '<form class="find"><input id="q" type="text" enterkeyhint="search" aria-label="글 찾기" placeholder="Search" autocomplete="off"></form>' : ''}${on('tag') && db.posts.some(p => p.tags && p.tags.length && !isH(p) && !gone(p)) ? '<a href="#tag" data-id="tag">Tags</a>' : ''}${on('banner') ? '<a href="#banner" data-id="banner">Banner</a>' : ''}${on('guest') ? '<a href="#guest" data-id="guest">Guestbook</a>' : ''}</div>`;
    if (on('search')) $('#q').value = qv; mark(now.menu); if (stk) stk.draw();
};
const mark = id => $$('.row,.qk a', menu).forEach(r => { if (noir(id)) id = 'notice'; const y = r.dataset.id === id; r.classList.toggle('on', y); y ? r.setAttribute('aria-current', 'page') : r.removeAttribute('aria-current'); });
const openMenu = y => { B.classList.toggle('menu', y); const b = $('#mbtn'); b.setAttribute('aria-expanded', y); b.setAttribute('aria-label', y ? '메뉴 닫기' : '메뉴 열기'); document.documentElement.style.overflow = y ? 'hidden' : ''; if (phone()) menu.inert = !y; if (y) mark(now.menu); };
$('#mbtn').onclick = () => openMenu(!B.classList.contains('menu'));
menu.addEventListener('submit', e => { e.preventDefault(); const q = $('#q').value.trim(); if (q) { const h = '#search/' + encodeURIComponent(q); location.hash === h ? go() : location.hash = h; $('#q').blur(); } });
menu.addEventListener('click', e => {
    const r = e.target.closest('.pair>.row');
    if (r) { const k = r.dataset.id, away = !phone() && now.id !== k, y = away || !opened.has(k); y ? opened.add(k) : opened.delete(k); fold(r, y); if (!away) e.preventDefault(); return; }
    const b = e.target.closest('button');
    if (b && 'key' in b.dataset) return db.owner ? logout() : login();
    if (b && 'design' in b.dataset) { openMenu(false); return openDesign(); }
    if (b && 'lock' in b.dataset) return X.D.flush().then(X.D.lockNow).then(() => { location.hash = 'lock'; location.reload(); });
    const a = e.target.closest('a'); if (a && decodeURI(a.hash || '#') === decodeURI(location.hash || '#')) openMenu(false);
});

/* ── 화면들 ── */
const did = p => ` data-id="${esc(p.id)}"`, shutP = p => p.lk && p.ph && !p.img, cov = p => p.lk && (!p.ph || !p.img) ? site().lki || '' : p.img, np = p => !cov(p) || ((cat(p.board) || {}).b || {}).np, hrt = p => p.hr ? `<span class="hh" aria-label="하트">${ic('heart')}</span>` : '', pin = p => p.pin ? `<span class="hh p" aria-label="고정">${ic('pin')}</span>` : '';
const thumb = (p, x) => pic({ img: cov(p) }, x), go1 = (p, c) => `<a class="${c}"${did(p)} href="${esc(href(p))}"`;   // 글로 가는 줄
const item = (p, at) => `${go1(p, np(p) ? 'item no' : 'item')}><div><b>${esc(p.title)}${pv(p)}${pin(p)}${hrt(p)}</b><div class="mt"><span class="d">${dayS(p.date)}</span>${at === cid(p) ? '' : `<span class="d">${esc(cname(p))}</span>`}</div>${sum(p) ? `<p>${esc(sum(p))}</p>` : ''}</div>${np(p) ? '' : `<div class="im">${thumb(p)}</div>`}</a>`;
const lineHtml = () => line().split('\n').map((l, i) => `<b style="--i:${i}">${esc(l) || '&nbsp;'}</b>`).join('');
const tile = (p, t) => !np(p) ? thumb(p) : p.lk ? `<span class="no">${ic('lock')}</span>` : t === 'side' ? `<span class="no">${symOf(p)}</span>` : `<span class="no">${esc(sum(p).slice(0, 60))}</span>`;
const L = {
    web: (l, at) => `<div class="sheet g">${l.map(p => item(p, at)).join('')}</div>`,
    list: l => `<div class="sheet g">${l.map(p => `${go1(p, 'nt')}><b>${esc(p.title)}${pv(p)}${pin(p)}${hrt(p)}</b><span class="d">${dayS(p.date)}</span></a>`).join('')}</div>`,
    thumb: l => `<div class="tg">${l.map(p => `${go1(p, 'tb')}><div class="im">${tile(p)}</div><b>${esc(p.title)}${pv(p)}</b><span class="d">${dayS(p.date)}</span></a>`).join('')}</div>`,
    side: l => `<div class="sg">${l.map(p => `${go1(p, 'sd')}><div class="im">${tile(p, 'side')}</div><div><b>${esc(p.title)}${pv(p)}</b><span class="d">${dayS(p.date)}</span><p>${esc(sum(p))}</p></div></a>`).join('')}</div>`,
    days: (l, at) => [...new Set(l.map(p => p.date.slice(0, 7)))].map(m => `<div class="mo"><h2>${MON[+m.slice(5) - 1]}${+m.slice(0, 4) === year() ? '' : ' ' + m.slice(0, 4)}</h2>${l.filter(p => p.date.startsWith(m)).map(p => `<div class="dy"${did(p)}><i>${p.date.slice(8)}</i><div><a href="${esc(href(p))}"><b>${esc(p.title)}${pv(p)}${pin(p)}${hrt(p)}</b></a>${at === cid(p) ? '' : `<span class="d">${esc(cname(p))}</span>`}<div class="tx" data-body="${esc(p.id)}"></div></div></div>`).join('')}</div>`).join('')
};
/* HTML 메뉴: 빗금 띠 하나 + 한 사람에 한 칸 (칸 = 글의 맨 윗부분 · 못 만든 글은 사진 + 이름) */
const prof = l => `<div class="hp0"><i class="tape"></i><div class="two">${l.map(p => `${go1(p, p.cd ? 'who' : 'who pl0')} aria-label="${esc(p.title)}">${p.cd ? face(p.cd, p.ai ? '' : p.img) : `<span class="im">${cov(p) ? thumb(p, 'data-full') : p.lk ? `<span class="no">${ic('lock')}</span>` : ''}</span><b>${esc(p.title)}</b>${p.summary ? `<span class="s">${esc(p.summary)}</span>` : ''}`}${p.hidden || p.at || p.lk || p.pin || p.hr ? `<span class="fl">${pv(p)}${pin(p)}${hrt(p)}</span>` : ''}</a>`).join('')}</div></div>`;
const bdg = p => { const f = p.hidden ? 'eyex' : p.lk && !shutP(p) ? 'lock' : ''; return f || p._c > 1 ? `<span class="cn">${f ? ic(f) : ''}${p._c > 1 ? ic('pile') + p._c : ''}</span>` : ''; }, hb = p => bdg(p) + (p.hr ? `<span class="hh">${ic('heart')}</span>` : '');
const phb = (p, x) => `<button class="ph"${did(p)} type="button" data-n="${p.n}" aria-label="${esc(p.title || '사진')} ${shutP(p) ? '비밀번호로 열기' : '크게 보기'}">${x}</button>`;
const side = (p, t) => p ? `<a href="${esc(href(p))}">${np(p) ? '' : thumb(p)}<span><em>${t}</em><b>${esc(p.title)}</b></span></a>` : '<i></i>';   // 글 끝 이전 · 다음 (사진은 있는 쪽만)
const key0 = p => shutP(p) ? `<span class="kl${cov(p) ? '' : ' no'}">${ic('lock')}</span>` : '', face0 = p => cov(p) ? thumb(p) : '';   // 잠긴 사진 = 대표 사진 + 자물쇠
const ph = p => phb(p, shutP(p) ? face0(p) + key0(p) + hb(p) : `<img alt="${esc(p.title)}" data-pic="${esc(p.img)}" data-small${p.w ? ` style="aspect-ratio:${+p.w}/${+p.h}"` : ''}>${hb(p)}`);
const cph = p => phb(p, `<span class="im">${face0(p)}${key0(p)}${hb(p)}</span><span class="pc"><b>${esc(p.title)}</b><span class="d">${dayS(p.date)}</span></span>`);
const G = {
    wall: l => `<div class="wall">${l.map(ph).join('')}</div>`, title: l => `<div class="pg pt">${l.map(cph).join('')}</div>`, grid: l => `<div class="pg pq">${l.map(ph).join('')}</div>`, frame: l => `<div class="pg pf">${l.map(cph).join('')}</div>`, large: l => `<div class="pg pl">${l.map(cph).join('')}</div>`,
    slide: l => `<div class="pr" tabindex="0" aria-label="옆으로 넘기는 사진">${l.map(cph).join('')}</div><div class="pn">${l.slice(0, 40).map((p, i) => `<button type="button" data-to="${i}" aria-label="${esc(p.title || '사진 ' + (i + 1))}"${i ? '' : ' class="on"'}>${face0(p)}${key0(p)}</button>`).join('')}</div>`
};
/* 목록에 나올 것: 카테고리마다 정한 순서 · 고른 태그(tagOn) · 묶은 사진은 표지 한 장으로 */
let tagOn = '';
const raw = (c, h) => { const b = c.b || {}, l = db.posts.filter(p => p.board === c.id && (!h || h === c.id || cid(p) === h) && (c.k !== 'wall' || p.img || p.ph)); if (b.old) l.reverse(); if (b.ord) { const o = new Map(b.ord.map((x, i) => [x, i + 1])); l.sort((x, y) => (o.get(x.id) || 0) - (o.get(y.id) || 0)); } return b.old || b.ord ? l.filter(p => p.pin).concat(l.filter(p => !p.pin)) : l; };
const album = p => { const l = db.posts.filter(x => x.al && x.al === p.al), i = l.findIndex(x => x.al1); if (i > 0) l.unshift(l.splice(i, 1)[0]); return l; };
const inList = (c, h) => { let l = raw(c, h); if (tagOn) l = l.filter(p => tagOn === '♥' ? p.hr : (p.tags || []).includes(tagOn)); if (c.k !== 'wall') return l; const seen = new Set(), out = []; for (const p of l) { if (!p.al) { out.push(p); continue; } if (seen.has(p.al)) continue; seen.add(p.al); const a = album(p); out.push(Object.assign(Object.create(a[0]), { _c: a.length })); } return out; };
let more = 0; const per = () => { const c = here(); return c && c.b && +c.b.per || 30; }, cut = l => { const n = per() + more; return l.length > n ? [l.slice(0, n), '<button type="button" class="more" data-more>More</button>'] : [l, '']; };
const chips = (c, h) => { const l = raw(c, h), t = c.b && c.b.tg ? [...new Set(l.flatMap(p => p.tags || []))] : [], a = [...(l.some(p => p.hr) ? ['♥'] : []), ...t]; if (tagOn && !a.includes(tagOn)) a.push(tagOn); return a.length ? `<div class="chips">${a.map(x => `<button type="button" data-tag="${esc(x)}" aria-pressed="${tagOn === x}">${x === '♥' ? ic('heart') : esc(x)}</button>`).join('')}</div>` : ''; };
const empty = t => `<div class="empty">${sym('cup')}<p>${t}</p></div>`;
const own1 = (c, h) => c && c.sub && c.sub.find(s => s.id === h && s.st), stOf = (c, h) => (own1(c, h) || c || {}).st;   // 하위가 따로 고른 모양이 있으면 그것
const inK = (c, h) => c.k === 'th' ? thr.roots(inList(c, h)) : inList(c, h);   // 스레드 = 이어 쓴 글은 맨 윗글에 붙어서 나옴
const cnt = (c, h) => noir(h) || shutC(c, h) ? '' : inK(c, h).length;
const bodyOf = (c, h) => { const t = noir(h); if (t) return t.html(); if (shutC(c, h)) return '<div class="lkr"></div>'; const l = inK(c, h), top = c.k === 'th' ? thr.box() : ''; if (!l.length) return top + chips(c, h) + empty(c.k === 'wall' ? '아직 사진이 없어요.' : c.id === 'notice' ? '아직 공지가 없어요.' : '아직 글이 없어요.') + (c.b || !db.write ? '' : ntcBtn); const [s, m] = cut(l); return top + chips(c, h) + (c.k === 'th' ? thr.list : c.k === 'htm' ? prof : c.k === 'wall' ? G[stOf(c, h)] || G.wall : L[stOf(c, h)] || L.web)(s, h) + m; };
const tabsOf = c => [...c.sub.filter(s => noir(s.id)), { id: c.id, n: 'All' }, ...c.sub.filter(s => !noir(s.id))];   // Notice 는 Profile · Prompt 가 All 앞
const listOf = (c, h) => `<div class="h${c.k === 'htm' ? ' hh0' + (db.write ? '' : ' no') : ''}"><h1>${mix(c.n)}</h1><span class="ibs"><i class="cnt">${cnt(c, h)}</i>${c.k === 'th' ? ib('vw', 'view', '보기 설정', ' data-vw') : ''}${db.write && c.b ? (c.k === 'th' ? '' : c.k === 'wall' ? ib('upl', 'plus', '사진 올리기', ' data-upl') : `<a class="ib" href="#write/${esc(c.id)}" aria-label="글쓰기">${ic('pen')}</a>`) + `<a class="ib" href="#manage/menu/${esc(c.id)}" aria-label="${esc(c.n)} 설정">${ic('dots')}</a>` : ''}</span></div>${c.b && c.b.nt ? `<div class="ntc">${esc(c.b.nt)}</div>` : ''}${c.sub ? `<div class="tabs">${tabsOf(c).map(s => `<a href="#${esc(s.id)}" class="${s.id === h ? 'on' : ''}">${mix(s.n)}</a>`).join('')}<i class="dot"></i></div>` : ''}<div class="pgr"${c.sub ? ` data-i="${idsOf(c).indexOf(h)}"` : ''}><div class="pnl">${bodyOf(c, h)}</div></div>${stk.page(c.id)}`;
const both = (name, l, extra, none) => { const a = l.filter(p => !p.ph), g = l.filter(p => p.ph), [s, m] = cut(a); return `<div class="h"><h1>${name}</h1><span>${extra}${l.length}</span></div><div class="fnd">${a.length ? L.web(s) + m : ''}${g.length ? `<div class="hg">${G.wall(g)}</div>` : ''}${l.length ? '' : empty(none)}</div>`; };
const NONE = '찾는 글이 없어요.', hearts = () => both('Hearts', db.posts.filter(p => p.hr && !gone(p)), '', db.write ? '아직 하트가 없어요.<br>글이나 사진을 꾹 눌러 하트를 달아 보세요.' : '아직 하트가 없어요.');
const tagged = t => db.posts.filter(p => !isH(p) && !gone(p) && (p.tags || []).includes(t));
const tags = () => { const n = new Map(); for (const p of db.posts) if (!isH(p) && !gone(p)) for (const t of p.tags || []) n.set(t, (n.get(t) || 0) + 1); return `<div class="h"><h1>Tags</h1><span>${n.size}</span></div>${n.size ? `<div class="tgs">${[...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko')).map(([t, c]) => `<a href="#tag/${encodeURIComponent(t)}">${esc(t)}<i>${c}</i></a>`).join('')}</div>` : empty('아직 태그가 없어요.')}`; };
const ntcBtn = '<p class="seed"><button type="button" class="btn" data-ntc>공지 메뉴 만들기</button></p>', noNotice = () => `<div class="h"><h1>Notice</h1></div>${empty('아직 공지가 없어요.')}${ntcBtn}`;
const seedBtn = () => db.write && !db.boards.length ? `<p class="seed">메뉴가 아직 비어 있어요. <button type="button" class="btn" data-seed>Notice · Profile · Log · Story · Gallery 만들기</button></p>` : '';
const profBtn = () => db.write && db.boards.length && PK.prof && !db.boards.some(b => b.k === 'htm') ? '<p class="seed">소개 두 개를 Profile 메뉴로 넣어요. <button type="button" class="btn" data-prof>Profile 넣기</button></p>' : '', bubBtn = () => db.write && db.boards.length && PK.bub && !db.boards.some(b => b.k === 'th' || b.k === 'im') ? '<p class="seed">Thread 와 Chat 을 예시 글로 둘러봐요. <button type="button" class="btn" data-bub>예시 넣기</button></p>' : '';
const backTo = p => `<a class="back" href="#${esc(cid(p))}" aria-label="${esc(cname(p))} 목록으로">${ic('l')}<span class="e">${mix(cname(p))}</span></a>`;
const inks = p => (p.mk || []).filter(m => post.isHl(m.k));   // 형광펜만
const V = {
    home: () => {
        const rec = site().rec || {}, pub = shown(words()).filter(p => p.board !== 'notice' && !isH(p) && !p.hidden && !p.at && !vis(p)), mine = rec.on ? (rec.l || []).map(i => pub.find(p => p.id === i)).filter(Boolean) : [], six = mine.length ? mine : pub.slice(0, 6), gl = gals().map(c => [c, inList(c, c.id).slice(0, 8)]).find(x => x[1].length);
        return `<div class="hero"><p class="line">${lineHtml()}</p></div>${seedBtn()}${profBtn()}${bubBtn()}
${D.recent && six.length ? `<section data-s="recent"><div class="h"><h2>${mine.length ? 'Picks' : 'Recent'}</h2><a href="#all">전체 보기</a></div><div class="panes g">${six.map(p => `<a class="pane" href="${esc(href(p))}"><div class="sash">${cov(p) ? thumb(p) : `<div class="none">${p.lk ? ic('lock') : esc(sum(p))}</div>`}<div class="cap"><span class="d">${dayS(p.date)}</span><b>${esc(p.title)}${pv(p)}</b></div></div></a>`).join('')}</div></section>` : ''}
${D.gallery && gl ? `<section data-s="gallery"><div class="h"><h2>${mix(gl[0].n)}</h2><a href="#${esc(gl[0].id)}">전체 보기</a></div><div class="strip">${gl[1].map(ph).join('')}</div></section>` : ''}${stk.home()}`;
    },
    post: p => {
        if (isH(p)) return `<article class="post hp"><header>${backTo(p)}<h1 class="vh">${esc(p.title)}</h1><div class="pb0">${p.hidden || p.at ? `<span class="d">${pv(p)}</span>` : ''}${post.bar(p)}</div></header><div id="body" data-bare></div></article>`;
        const l = shown(words()).filter(q => q.board === p.board).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.n - a.n), i = l.indexOf(p), n = l[i - 1], o = l[i + 1];
        return `<article class="post"><header>${backTo(p)}<h1>${esc(p.title)}</h1><div class="pb0"><span class="d">${pv(p)} ${dayL(p.date)}</span>${post.bar(p)}</div></header>
${p.img && !p.ai ? `<div class="lead">${pic(p, 'data-full')}</div>` : ''}<div class="tx" id="body"></div>
${p.tags && p.tags.length ? `<div class="tags">${p.tags.map(t => `<a href="#tag/${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</div>` : ''}
${o || n ? `<div class="near">${side(o, 'Previous')}${side(n, 'Next')}</div>` : ''}</article>`;
    },
    marks: () => {   // 형광펜 모아 보기
        const l = words().filter(p => inks(p).length); return `<div class="h"><h1>Marks</h1><span>${l.reduce((n, p) => n + inks(p).length, 0)}</span></div>${l.length ? `<div class="sheet g">${l.map(p => `<div class="mk0"><a href="${esc(href(p))}"><b>${esc(p.title)}</b> <span class="d">${dayS(p.date)}</span></a>${inks(p).sort((a, b) => a.n - b.n).map(m => `<a class="mk1" href="${esc(href(p))}" data-jump="${esc(m.id)}"><span style="--c:${/#[0-9a-f]{6}$/i.test(m.k) ? m.k.slice(3) : '#f0cd62'}">${esc(m.t)}</span></a>`).join('')}</div>`).join('')}</div>` : empty('아직 형광펜으로 칠한 글이 없어요.')}`;
    },
    lock: () => `<div class="lock"><p class="line">${lineHtml()}</p><form id="lf"><input id="lp" type="password" aria-label="비밀번호" placeholder="비밀번호" autocomplete="current-password"><button type="submit" aria-label="들어가기">${ic('go')}</button></form><p style="display:flex;gap:22px;margin-top:-16px;padding-left:22px;font-size:12.5px"><button type="button" data-see="lp" style="min-height:40px">글자 보기</button><button type="button" data-lost style="min-height:40px">비밀번호를 잊었어요</button></p></div>`
};
/* ── 부드럽게: 자리는 한 번에 바꾸고, 보이는 것만 transform 으로 미끄러짐 (높이는 안 움직임 = 안 끊김) ── */
const fold = (r, y) => {
    const pair = r.parentElement, div = $('.fold>div', pair), els = [...$$('.in>.row,.pair>.row,.pair.open .fold>div', menu), $(phone() ? '[data-key]' : '.own', menu)].filter(e => e !== div), was = els.map(e => e.getBoundingClientRect().top), r0 = r.getBoundingClientRect().top;
    els.concat(div).forEach(e => { if (e._f) e._f.cancel(); e._f = null; }); clearTimeout(pair._t);
    const move = (e, d) => { if (Math.abs(d) >= .5) e._f = e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 560, easing: EASE }); };
    if (y) { pair.classList.remove('shut'); pair.offsetHeight; }
    pair.classList.toggle('open', y); if (!y) pair._t = setTimeout(() => pair.classList.add('shut'), 260); r.setAttribute('aria-expanded', y);
    const to = els.map(e => e.getBoundingClientRect().top), d0 = r0 - r.getBoundingClientRect().top; els.forEach((e, i) => move(e, was[i] - to[i])); move(div, d0);
};
/* 하위 카테고리 옆으로 넘기기 (탭 · 손가락) */
const idsOf = c => tabsOf(c).map(s => s.id);
const setDot = first => { const t = $('.tabs', main), d = $('.dot', main), a = t && $('.on', t); if (!a || !d) return; if (first) d.style.transition = 'none'; d.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2 - 2}px)`; if (first) { d.offsetHeight; d.style.transition = ''; } if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2, behavior: first ? 'auto' : 'smooth' }); };
document.fonts.addEventListener('loadingdone', () => setDot(true));
const topOf = g => Math.min(scrollY, Math.max(0, g.getBoundingClientRect().top + scrollY - 150)), CUR = '.pnl:not(.gone):not(.next)';
let drag = null;
const slide = (c, h) => {
    const g = $('.pgr', main), cur = $(CUR, g), i1 = idsOf(c).indexOf(h), dir = Math.sign(i1 - +g.dataset.i), W = phone() ? wide() : 56;
    now = { id: h, menu: h }; mark(h); const y0 = scrollY, y1 = topOf(g), flick = !!drag, x0 = new DOMMatrixReadOnly(getComputedStyle(cur).transform).m41;
    $$('.gone', g).forEach(e => e.remove()); cur.getAnimations().forEach(a => a.cancel()); cur.style.transform = '';
    const nx = drag ? drag.el : mk('div'); drag = null; $$('.next', g).forEach(e => e !== nx && e.remove());
    if (!nx.innerHTML) { nx.innerHTML = bodyOf(c, h); ink(nx); } nx.className = 'pnl'; nx.style.cssText = ''; cur.classList.add('gone'); cur.style.top = y1 - y0 + 'px'; if (!nx.parentNode) g.append(nx);
    g.dataset.i = i1; g.classList.add('go'); scrollTo(0, y1); last = y1; B.classList.remove('off'); $$('.tabs a', main).forEach((a, i) => a.classList.toggle('on', i === i1)); setDot(); $('.cnt', main).textContent = cnt(c, h); g.classList.toggle('qk', !!noir(h) && document.documentElement.classList.contains('noir')); stage(mood(c, h));
    const k = { duration: !dir ? 300 : flick ? 320 : phone() ? 380 : 340, easing: flick ? FLICK : EASE, fill: 'both' }, solid = dir && phone(), kf = (a, b, o1, o2) => [{ transform: `translateX(${a}px)`, opacity: o1 }, { transform: `translateX(${b}px)`, opacity: o2 }];
    cur.animate(kf(x0, -dir * W, 1, solid ? 1 : 0), k); const an = nx.animate(kf(x0 + dir * W, 0, solid ? 1 : 0, 1), k);
    an.finished.then(() => { cur.remove(); an.cancel(); if (!$('.gone', g)) g.classList.remove('go'); }).catch(() => {});
    wire(); if (DP.on()) drawDesign();
};
{
    let t = null; const end = ok => {
        const s = t; t = null; if (!s || !s.ok) return; const cur = $(CUR, s.g), far = Math.abs(s.x) > wide() * .26 || s.v * -s.dir > .32;
        if (ok && s.nx && far) { drag = { el: s.nx }; location.hash = s.id; return; }
        const k = { duration: 360, easing: FLICK }; cur.style.transform = ''; cur.animate([{ transform: `translateX(${s.x}px)` }, { transform: 'none' }], k);
        if (s.nx) { const n = s.nx; n.animate([{ transform: n.style.transform }, { transform: `translateX(${s.dir * wide()}px)` }], { ...k, fill: 'both' }).finished.then(() => { n.remove(); s.g.classList.remove('go'); }).catch(() => {}); }
    };
    main.addEventListener('touchstart', e => { const g = e.target.closest('.pgr'); t = null; if (!g || !g.dataset.i || !phone() || pick.on() || e.touches.length > 1 || e.target.closest('.pr,.pn,.ed0') || $('.gone,.next', g)) return; const p = e.touches[0]; if (p.clientX < 20) return; t = { g, sx: p.clientX, sy: p.clientY, lx: p.clientX, lt: e.timeStamp, v: 0, x: 0, dir: 0, c: here() }; }, { passive: true });
    main.addEventListener('touchmove', e => {
        if (!t) return; const p = e.touches[0]; let dx = p.clientX - t.sx; const dy = p.clientY - t.sy;
        if (!t.ok) { if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * 1.1) { t = null; return; } if (Math.abs(dx) < 9) return; t.ok = 1; t.sx += dx; dx = 0; t.g.classList.add('go'); }
        if (e.cancelable) e.preventDefault(); const dir = dx < 0 ? 1 : -1, W = wide();
        if (dx && dir !== t.dir) { if (t.nx) t.nx.remove(); t.nx = null; t.dir = dir; t.id = idsOf(t.c)[+t.g.dataset.i + dir]; if (t.id) { const n = t.nx = mk('div', 'pnl next'); n.innerHTML = bodyOf(t.c, t.id); n.style.top = scrollY - topOf(t.g) + 'px'; t.g.append(n); ink(n); } }
        t.x = t.id ? dx : dx * .2; $(CUR, t.g).style.transform = `translateX(${t.x}px)`; if (t.nx) t.nx.style.transform = `translateX(${t.x + t.dir * W}px)`;
        const dt = e.timeStamp - t.lt; if (dt > 0) t.v = .6 * (p.clientX - t.lx) / dt + .4 * t.v; t.lx = p.clientX; t.lt = e.timeStamp;
    }, { passive: false });
    main.addEventListener('touchend', () => end(true)); main.addEventListener('touchcancel', () => end(false));
}

/* ── 넘어가기 ── */
let now = { id: '', menu: 'home' }, from = null, seen = ['', 0, ''], back = false, last = 0, turn = 0, cur = null;   // seen = 보던 목록 · 보던 자리 (글 위 ‹ 로 돌아갈 때) · cur = 보고 있는 글
const here = () => cats.find(c => c.k && (c.id === now.id || c.sub && c.sub.some(s => s.id === now.id)));
const pale = v => view.style.setProperty('--pale', v);
const scrollPale = () => { const y = scrollY; B.classList.toggle('scrolled', y > 12); if (now.id === 'home') pale(Math.min(D.fog - .02, Math.max(D.bg === 'win' ? 0 : .56, (y - innerHeight * .12) / (innerHeight * .62)))); };
addEventListener('scroll', () => { scrollPale(); const y = scrollY; if (Math.abs(y - last) > 6) { B.classList.toggle('off', y > last && y > 120 && innerHeight + y < B.scrollHeight - 60); last = y; } B.classList.toggle('deep', y > 260); }, { passive: true });
const route = () => {
    const [a, b] = X.parts(), n = /^\d+$/.test(b || '') && +b, p = n && db.posts.find(x => x.n === n), c = a !== 'home' && cat(a);
    if (p && p.th) { const shut = p.lk && p.tx == null && !p.ps; return { id: p.board + '/' + p.n, menu: cid(p), t: p.title, html: () => shut ? `<div class="h">${backTo(p)}</div><div id="thl"></div>` : thr.page(p), wire: () => { const x = $('#thl'); if (x) lockBox(x, p, () => x.isConnected); }, w: D.fog }; }
    if (p && !p.ph) { if (a !== p.board) history.replaceState(null, '', href(p)); return { id: p.board + '/' + p.n, menu: cid(p), p, t: p.title, html: () => V.post(p), w: 1 }; }   // 카테고리를 옮긴 글도 번호로 찾음
    if (p) return { id: p.board, menu: cid(p), html: () => listOf(cat(p.board), p.board), w: D.fog, big: p };
    if (c && (!n || c.v === 'shut' || c.sub && c.sub.some(s => s.v === 'shut'))) { const h = c.sub && c.sub.some(s => s.id === a + '/' + b) ? a + '/' + b : a; return { id: h, menu: h, c, t: c.n, html: () => listOf(c, h), w: D.fog }; }
    if (a === 'manage' && db.owner) { const t = b || 'menu'; if (X.parts()[2]) { set.open(X.parts()[2]); history.replaceState(null, '', '#manage/menu'); } return { id: 'manage/' + t, t: 'Setting', html: () => set.html(t), w: D.fog, set: 1 }; }
    if (a === 'marks' && db.owner) return { id: 'marks', t: 'Marks', html: V.marks, w: D.fog };
    if (a === 'lock') return { id: 'lock', html: V.lock, w: 0 };
    if (a === 'all') return { id: 'all', t: 'All', html: () => both('All', shown(words()).filter(x => x.board !== 'notice'), '', NONE), w: D.fog };
    if (a === 'notice' && !n && db.write) return { id: 'notice', menu: 'notice', t: 'Notice', html: noNotice, w: D.fog };
    if (a === 'guest') return { id: 'guest', menu: 'guest', t: 'Guestbook', html: () => `<div class="h"><h1>Guestbook</h1></div>${empty('방명록은 준비하고 있어요.')}`, w: D.fog };
    if (a === 'banner') return { id: 'banner', menu: 'banner', t: 'Banner', html: bnr.html, wire: bnr.wire, w: D.fog };
    if (a === 'tag' && b === '♥') return { id: 'tag/♥', t: 'Hearts', html: hearts, w: D.fog };
    if (a === 'tag') return b ? { id: 'tag/' + b, menu: 'tag', t: '#' + b, html: () => both('Tag', tagged(b), '#' + esc(b) + ' · ', '이 태그가 달린 글이 없어요.'), w: D.fog } : { id: 'tag', menu: 'tag', t: 'Tags', html: tags, w: D.fog };
    if (a === 'search') { const q = (b || '').toLowerCase(); return { id: 'search/' + b, t: 'Search', html: () => both('Search', words().filter(x => (x.title + ' ' + sum(x) + ' ' + (x.tags || []).join(' ')).toLowerCase().includes(q)), b ? esc(b) + ' · ' : '', NONE), w: D.fog }; }
    if (a && a !== 'home' && !/^(login|write|edit|manage)$/.test(a)) return { id: a, html: () => empty(n ? '글을 찾지 못했어요.' : '없는 주소예요.'), w: D.fog };
    return { id: 'home', menu: 'home', html: V.home, w: 0, ask: /^(login|write|edit|manage)$/.test(a) && !(db.owner && (a === 'login' || !db.write)) };
};
async function go() {
    const [a, b] = X.parts(); if ((a === 'write' || a === 'edit') && db.write) { openMenu(false); if (!now.id) { await draw({ id: 'home', menu: 'home', html: V.home, w: 0 }); }
        const c = a === 'write' && cat(b), e = a === 'edit' && db.posts.find(x => x.id === b); if (c && c.k === 'th') return location.replace('#' + X.parts().slice(1).join('/')); if (e && e.im || c && c.k === 'im') { history.replaceState(null, '', now.id === 'home' ? location.pathname : '#' + now.id); return tk.open(e || null, b, X.parts()[2]); } return X.write(a === 'edit' ? b : '', a === 'write' ? X.parts().slice(1).join('/') : ''); }
    const r = route(); if (r.ask || !r.p && /^(login|write|edit|manage)$/.test(a) && r.id === 'home') history.replaceState(null, '', location.pathname);
    document.title = (r.t ? r.t + ' · ' : '') + title();
    if (r.c && r.c.sub && now.id !== r.id && here() === r.c && $('.pgr', main) && !main.classList.contains('out')) { more = 0; tagOn = ''; pick.off(); openMenu(false); return slide(r.c, r.id); }
    await draw(r); if (r.ask) setTimeout(login, 350); if (r.big) big(inList(cat(r.big.board), r.big.board), r.big);
}
/* 다 준비된 다음에 스르르: 글꼴 · 보이는 사진 · 본문이 올 때까지 가려 두고 기다림 (오래 걸리면 가는 선이 숨 쉼 · 끝까지 안 오면 그냥 보여 줌) */
const nap = ms => new Promise(k => setTimeout(k, ms)), waitOn = y => B.classList.toggle('wt', y);
const inked = (box = main) => document.fonts.status !== 'loading' && $$('[data-pic],[data-src],[data-bg]', box).every(x => { const b = x.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight || x.classList.contains('no')) return true; return x.nodeName === 'IMG' ? x.getAttribute('src') && x.complete && x.style.opacity !== '0' : x.style.backgroundImage; }) && $$(':is(#body,#popb) iframe', box).every(f => f.fit) && $$('[data-body]:not([data-ok])', box).every(x => { const b = x.getBoundingClientRect(); return b.bottom < 0 || b.top > innerHeight; });
const settled = async (box, ms, live) => { const t = performance.now(); let n = 0; while (live() && n < 2 && performance.now() - t < ms) { await nap(30); n = inked(box) ? n + 1 : 0; } }, ready = (me, ms) => settled(main, ms, () => me === turn);
const near = () => { const c = here(), g = $('.pgr', main); if (!c || !c.sub || !g) return; const l = idsOf(c), i = +g.dataset.i, d = document.createElement('template'); [i + 1, i - 1].forEach(k => { if (!l[k] || noir(l[k])) return; d.innerHTML = bodyOf(c, l[k]); [...d.content.querySelectorAll('img[data-pic]')].slice(0, 6).forEach(x => X.D.pic(x.dataset.pic, 'small' in x.dataset || 'full' in x.dataset).catch(() => {})); }); };   // 옆 탭 사진은 미리
async function draw(r) {
    const me = ++turn, leave = scrollY, same = now.id === r.id; if (!same) { more = 0; tagOn = ''; } openMenu(false); pick.off(); if (!same) post.leave();
    const p = r.p, fly = from && p && p.img && !p.lk && !p.ai && !isH(p) ? from : null; if (from && !fly) from.el.remove(); from = null;
    const text = p && X.D.body(p); if (text) text.catch(() => {}); clearTimeout(draw.t); if (!same) draw.t = setTimeout(() => waitOn(true), now.id ? 450 : 0);
    if (!same) { main.classList.add('out'); if (now.id) { await nap(phone() && !fly ? 190 : 270); if (me !== turn) return; } }
    const old = here(); if (p && old) seen = [now.id, leave, old.id];
    now = { id: r.id, menu: r.menu || r.id }; cur = p || null; B.classList.add('swap'); B.classList.toggle('locked', r.id === 'lock'); B.classList.toggle('airy', r.id === 'home' || r.id === 'lock'); const lit = stage(isH(p) ? 1 : r.c ? mood(r.c, r.id) : 0);
    main.innerHTML = r.html(); main.classList.toggle('still', same); ink(main); setDot(true);
    const spot = back && seen[0] === r.id && seen[1]; scrollTo(0, same ? leave : spot || 0); back = false; last = scrollY; if (!same) B.classList.remove('off'); pale(r.w); scrollPale(); setTimeout(() => B.classList.remove('swap'), 650);
    mark(now.menu); post.drawDock(p); if (r.set) set.wire(); if (r.wire) r.wire(); wire(); if (DP.on()) drawDesign();
    if (r.id === 'lock') { ashes(true); $('#lf').onsubmit = enterLock; } else if (!B.classList.contains('opening')) ashes(false);
    if (p) { const box = $('#body'); try { const o = await text; if (me === turn) { if (o.lk) lockBox(box, p); else { X.mount(box, o.b, o); post.dress(cur); } } } catch (e) { if (me === turn) box.innerHTML = note(e.message, 1); } }
    if (me !== turn) { if (fly) fly.el.remove(); return; } if (!same) { await Promise.all([ready(me, 2600), lit, B.classList.contains('boot') && Promise.race([bgOk, nap(3000)])]); if (me !== turn) { if (fly) fly.el.remove(); return; } }
    clearTimeout(draw.t); waitOn(false); B.classList.remove('boot'); if (spot && !same) scrollTo(0, last = spot); main.classList.remove('out'); if (fly) land(fly); setTimeout(() => { if (me === turn) near(); }, 700);
}
/* 잠긴 글: 비밀번호를 넣으면 그 자리에서 열림 */
function lockBox(box, p, still = () => cur && cur.id === p.id, done = undefined, open = pw => X.D.unlock(p, pw)) {
    done = done || (async () => { main.classList.add('out'); await nap(260); fresh(); await draw(route()); });
    box.innerHTML = `<form class="lkb">${ic('lock')}<p id="pm" role="status">${esc(X.D.lkText())}</p><div><input id="pp" type="password" aria-label="비밀번호" autocomplete="off"><button type="submit" aria-label="열기">${ic('go')}</button></div></form>`;
    $('form', box).onsubmit = async e => { e.preventDefault(); const f = e.target, i = $('#pp', f), m = $('#pm', f); if (!i.value || f._w) return; f._w = 1; m.textContent = '여는 중이에요'; try { await open(i.value); if (!still()) return; i.blur(); await done(); } catch (er) { m.textContent = er.name === 'OperationError' ? '비밀번호가 맞지 않아요' : er.message; shake(i); } f._w = 0; };
}
/* 목록 사진이 글 머리 사진 자리로 */
const land = f => {
    const t = $('.lead img'); if (!t) { f.el.remove(); return; } const b = t.getBoundingClientRect(); t.parentElement.style.opacity = 0;
    f.el.animate([{ left: f.r.left + 'px', top: f.r.top + 'px', width: f.r.width + 'px', height: f.r.height + 'px' }, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' }], { duration: 600, easing: EASE, fill: 'forwards' }).finished.then(async () => { for (let i = 0; i < 15 && !t.naturalWidth; i++) await nap(100); t.parentElement.style.opacity = ''; f.el.remove(); });
};
main.addEventListener('click', async e => {
    const q = s => e.target.closest(s), bk = q('.back'), a = q('a'); let x;
    if (bk && cur) { if (seen[0] && cur.board === seen[2]) { e.preventDefault(); back = true; location.hash = seen[0]; return; } back = true; }
    if (a && a.target !== '_blank') {
        const im = $('img[data-pic]', a), pane = a.classList.contains('pane');
        if (im && im.src && !pane) { const r = im.getBoundingClientRect(), el = new Image(); el.src = im.src; el.className = 'fly'; el.alt = ''; Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); B.append(el); if (from) from.el.remove(); from = { el, r }; }
        if (pane) { e.preventDefault(); a.classList.add('open'); setTimeout(() => { location.hash = a.hash; }, 340); }
    }
    if (x = q('.ph')) { const p = db.posts.find(y => y.n === +x.dataset.n); if (p) return big(p.al ? album(p) : inList(cat(p.board), now.id === cid(p) ? now.id : p.board), p); }
    if (x = q('[data-tag]')) { tagOn = tagOn === x.dataset.tag ? '' : x.dataset.tag; more = 0; return body2(); }
    if (x = q('[data-jump]')) post.to(x.dataset.jump);
    if (q('[data-more]')) { more += per(); return body2(); }
    if (q('[data-upl]')) return upload();
    if (q('[data-ntc]')) return fix((A, B) => { if (!B.boards.some(b => b.id === 'notice')) B.boards.unshift(structuredClone(SEED[0])); });
    if (q('[data-vw]')) return post.view();
    if (x = q('[data-bub]')) { x.disabled = true; try { const id = await putBub(X, PK, (t, f) => say(t, 1, 0, f)); sync(); say('Thread · Chat 메뉴를 넣었어요'); location.hash = id; } catch (er) { x.disabled = false; oops(er); } return; }
    if (x = q('[data-prof]')) { x.disabled = true; try { await prof2(X, PK, (t, f) => say(t, 1, 0, f)); sync(); say('Profile 을 넣었어요'); location.hash = 'profile'; } catch (er) { x.disabled = false; oops(er); } return; }
    if (q('[data-seed]')) return fix((A, B) => { if (!B.boards.length) B.boards = structuredClone(SEED); });
    if (x = q('[data-undo]')) return undo(x.dataset.undo === '1');
});
const fix = fn => { try { X.D.quick(fn); sync(); draw(route()); } catch (e) { oops(e); } };
const body2 = () => { const c = here(), g = $('.pgr', main); if (!c || !g) return draw(route()); const pn = $(CUR, g); pn.innerHTML = bodyOf(c, now.id); ink(pn); wire(); $('.cnt', main).textContent = cnt(c, now.id); };

/* ── 되돌리기 · 저장 알림 ── */
const undoBtns = () => db.write ? ib('u', 'undo', '되돌리기', ' data-undo="0"' + (X.D.canUndo() ? '' : ' disabled')) + ib('r', 'redo', '다시', ' data-undo="1"' + (X.D.canRedo() ? '' : ' disabled')) : '';
let undone = 0;   // 되돌린 것을 저장하는 중 (그 저장 알림에는 되돌리기 단추를 안 붙임 = 잘못 눌러 줄줄이 되돌아가지 않게)
async function undo(re, any) {   // 글 안에서는 그 글에서 한 것만 · any = 방금 알림에 뜬 것
    const id = any || !cur ? '' : cur.id;
    try {
        if (X.D.isPost(re, id) && !await UI.yes(re ? '글 고친 것을 다시 할까요?' : '글을 고치기 전으로 되돌릴까요?', { ok: re ? '다시' : '되돌리기' })) return;
        say(re ? '다시 하는 중이에요' : '되돌리는 중이에요', 1); undone = 1; const f = cur && cur.f, w = await X.D.undo(re, null, id); if (!w) { undone = 0; return say(re ? '다시 할 게 없어요' : '되돌릴 게 없어요'); }
        sync(); const p = cur && db.posts.find(x => x.id === cur.id); if (cur && !p) location.hash = cid(cur); else if (cur && p.f === f && p.title === $('.post h1').textContent) post.again(p); else await draw(route()); say((re ? '다시 했어요 · ' : '되돌렸어요 · ') + w);
    } catch (e) { undone = 0; sync(); draw(route()); oops(e); }
}
addEventListener('save', e => { const { t, e: er } = e.detail; if (!db) return; if (t === 'wait') hush(); if (t === 'run' && !$('#say').classList.contains('on')) say('저장하는 중이에요', 1); fresh(); if (t === 'ok') { if (/중이에요$/.test($('#say').firstChild.textContent) || !$('#say').classList.contains('on')) say('저장했어요', 0, !undone); if (now.id.startsWith('manage')) $$('.set [data-undo]').forEach(b => { b.disabled = !(b.dataset.undo === '1' ? X.D.canRedo() : X.D.canUndo()); }); } if (t === 'ok' || t === 'fail') undone = 0; if (t === 'fail') { sync(); draw(route()); oops(er); } });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && db && db.write && !e.target.closest('input,textarea,[contenteditable]') && !$('.wr')) { e.preventDefault(); undo(e.shiftKey); } });
/* ── 글 여러 개: 지우기 · 옮기기 · 공개 바꾸기 ── */
const kill = async (ids, then) => { if (!await UI.yes((ids.length > 1 ? ids.length + '개를' : '이것을') + ' 지울까요?\n휴지통에서 30일 동안 되살릴 수 있어요', { danger: 1, ok: '지우기' })) return; say('지우는 중이에요', 1); try { await X.D.remove(ids); sync(); then(); say('휴지통으로 옮겼어요', 0, 1); } catch (e) { oops(e); } };
const askPw = async (v = '') => { const b = X.D.lockOf('').base, r = await UI.ask({ title: '비밀번호', msg: b ? '비워 두면 기본 비밀번호로 잠겨요.' : '', fields: [{ value: v, raw: 1 }], ok: '잠그기' }); if (!r) return null; if (r[0].trim() || b) return r[0].trim(); await UI.say('잠글 비밀번호를 넣어 주세요.'); return null; };
const who = async ids => {
    const l = db.posts.filter(p => ids.includes(p.id)), of = p => p.hidden || p.at ? 'own' : p.lk ? 'lock' : 'pub', c = of(l[0]), one = l.every(p => of(p) === c), k = await UI.ask({ title: '누가 볼 수 있게 할까요?', msg: one ? '지금은 ' + { pub: '공개', lock: '잠금', own: '비공개' }[c] + '예요.' + (c === 'pub' ? ' 공개했던 것은 그동안 본 사람이 있을 수 있어요.' : '') : '', choices: [['pub', '공개'], ['lock', '잠금 (비밀번호를 넣으면 보여요)'], ['own', '비공개 (나만 보여요)']] }); if (!k) return;
    const pw = k === 'lock' ? await askPw(X.D.lockOf(ids[0]).pw) : ''; if (pw == null) return; say('바꾸는 중이에요', 1); try { await X.D.who(ids, k, pw); sync(); await draw(route()); say({ pub: '공개했어요', lock: '잠갔어요', own: '나만 볼 수 있게 했어요' }[k], 0, 1); } catch (e) { oops(e); } };
const move = async ids => { const p = db.posts.find(x => x.id === ids[0]), l = set.places(p.th ? 'th' : p.im ? 'im' : (cat(p.board) || {}).k === 'wall', cid(p)); if (!l.length) return UI.say('옮길 다른 메뉴가 없어요.\nSetting 에서 먼저 만들어 주세요.'); const to = await UI.ask({ title: '어디로 옮길까요?', choices: l }); if (!to) return false; const [b, s] = to.split('/'); if (X.D.guarded(p.board, p.sub) && !X.D.guarded(b, s) && !await UI.yes('모두가 보는 카테고리예요. 옮길까요?', { ok: '옮기기' })) return false; try { X.D.patch(ids, { board: b, sub: s || '' }); sync(); say('옮겼어요', 0, 1); if (cur && ids.includes(cur.id)) { history.replaceState(null, '', href(cur)); now.id = b + '/' + cur.n; const k = $('.back', main); k.href = '#' + cid(cur); $('.e', k).innerHTML = mix(cname(cur)); mark(now.menu = cid(cur)); } else draw(route()); return true; } catch (e) { oops(e); } };

/* ── 사진 올리기 · 크게 보기 ── */
async function upload() {
    const h = now.id, c = here(), fs = await pickFile('image/*', 1); if (!fs.length || !c) return; const o = await UI.photo(fs.length, 1); if (!o) return; if (o.lock && !X.D.lockOf('').base && !(o.pw = await askPw())) return;
    try {
        await X.D.photos(fs, { ...o, board: c.id, sub: h.split('/')[1] || '', date: ymd(new Date()) }, (i, n, f) => say(sending(i, n), 1, 0, f)); sync(); say(`사진 ${fs.length}장을 올렸어요`, 0, 1); if (now.id === h) draw(route());
    } catch (e) { oops(e); }
}
let bigL = [], bigI = 0;
const big = async (l, p) => {
    bigL = l; bigI = Math.max(0, l.indexOf(p)); p = l[bigI]; if (!p) return; const at = p.n;
    const no = shutP(p); dlg.innerHTML = `${no ? '' : `<img alt="${esc(p.title)}"${p.w ? ` style="aspect-ratio:${+p.w}/${+p.h}" width="${+p.w}"` : ''}>`}<button class="x" type="button" data-b="x" aria-label="닫기">${ic('x')}</button>${no ? '<div class="lkd"></div>' : ''}<div class="cap"><div class="ct">${p.title ? `<b>${esc(p.title)}</b>` : ''}${p.summary ? `<p>${esc(p.summary)}</p>` : ''}<span class="d">${dayS(p.date)}${(p.tags || []).map(t => ' #' + esc(t)).join('')}${l.length > 1 ? ` · ${bigI + 1}/${l.length}` : ''}</span></div>${db.write && !p.src || l.length > 1 ? `<span class="ibs">${l.length > 1 ? `<button type="button" class="ib" data-b="l" aria-label="앞 사진">${ic('l')}</button>` : ''}${db.write && !p.src ? `<button type="button" class="ib" data-b="heart" aria-label="하트" aria-pressed="${!!p.hr}">${ic('heart')}</button><button type="button" class="ib" data-b="pen" aria-label="이름 · 글 · 태그 고치기">${ic('pen')}</button><button type="button" class="ib" data-b="save" aria-label="기기에 저장">${ic('save')}</button><button type="button" class="ib" data-b="bin" aria-label="사진 지우기">${ic('bin')}</button>` : ''}${l.length > 1 ? `<button type="button" class="ib" data-b="r" aria-label="다음 사진">${ic('r')}</button>` : ''}</span>` : ''}</div>`;
    if (!dlg.open) dlg.showModal(); if (no) return lockBox($('.lkd', dlg), p, () => bigL[bigI] && bigL[bigI].n === at, () => unveil(at)); const im = $('img', dlg); for (const s of [1, 0]) try { const u = await (p.src ? p.src(s) : X.D.pic(p.img, s)); if (bigL[bigI] && bigL[bigI].n === at && im.isConnected) im.src = u; } catch (e) {}
};
// 잠긴 사진이 열리면: 그 사진부터 보이고, 같은 비밀번호로 잠근 다른 사진도 뒤에서 같이 열림
const reL = () => { sync(); bigL = bigL.map(x => db.posts.find(y => y.id === x.id) || x); here() && $('.pgr', main) ? body2() : draw(route()); };
async function unveil(at) { const shown = () => dlg.open && bigL[bigI] && bigL[bigI].n === at; if (!shown()) return reL(); reL(); big(bigL, bigL[bigI]); if (!await X.D.reopen()) return; const w = bigL[bigI], was = w && shutP(w); reL(); if (was && dlg.open && $('.lkd', dlg)) big(bigL, bigL[bigI]); }
const step = k => big(bigL, bigL[(bigI + k + bigL.length) % bigL.length]);
dlg.onclick = async e => {
    const t = e.target.closest('[data-b]'), b = t && t.dataset.b, p = bigL[bigI] && db.posts.find(x => x.id === bigL[bigI].id); if (b === 'l') return step(-1); if (b === 'r') return step(1); if (!b && (e.target !== dlg || Date.now() - swT < 400)) return;
    if (b === 'heart') { try { X.D.patch([p.id], { hr: p.hr ? 0 : 1 }); sync(); t.setAttribute('aria-pressed', !p.hr); bigL[bigI] = db.posts.find(x => x.id === p.id); body2(); } catch (er) { oops(er); } return; }
    if (b === 'save') return keepPic(p.img, p.title || 'photo');
    dlg.close();
    if (b === 'pen') { const v = await UI.ask({ title: '사진', fields: [{ label: '이름', value: p.title || '' }, { label: '글', value: p.summary || '', area: 1 }, { label: '태그', value: (p.tags || []).join(', '), ph: '쉼표로 나눠요' }, { label: '날짜', value: p.date, raw: 1 }], ok: '저장' }); if (v) try { X.D.patch([p.id], { title: v[0].trim(), summary: v[1].trim(), tags: tagsOf(v[2]), date: /^\d{4}-\d\d-\d\d$/.test(v[3].trim()) ? v[3].trim() : p.date }); sync(); body2(); } catch (er) { oops(er); } }
    if (b === 'bin') kill([p.id], () => draw(route()));
};
const keepPic = async (ref, name) => { const u = await X.D.pic(ref), f = imgFile(u, name); if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); const a = document.createElement('a'); a.href = u; a.download = f.name; return a.click(); };   // 기기에 저장 (아이폰 = 공유 창의 '이미지 저장')
const imgFile = (u, n) => { const b = X.D.blobOf(u), t = b.type.slice(6); return new File([b], n.replace(/[\\/:*?"<>|]/g, '') + '.' + (t === 'jpeg' ? 'jpg' : t), { type: b.type }); };
/* 손가락으로 넘기기 · 내려서 닫기 */
let sw0 = null, swT = 0;
dlg.addEventListener('touchstart', e => { const im = $('img', dlg); sw0 = $('.cap', dlg) && im && e.touches.length === 1 && !(window.visualViewport && visualViewport.scale > 1.05) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, im } : null; }, { passive: true });
dlg.addEventListener('touchmove', e => { if (!sw0 || e.touches.length > 1) return; const dx = e.touches[0].clientX - sw0.x, dy = e.touches[0].clientY - sw0.y; if (!sw0.d) { if (Math.hypot(dx, dy) < 8) return; sw0.d = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; } if (e.cancelable) e.preventDefault(); sw0.v = sw0.d === 'x' ? dx : Math.max(0, dy); sw0.im.style.transform = sw0.d === 'x' ? `translateX(${bigL.length > 1 ? dx : dx * .2}px)` : `translateY(${sw0.v}px)`; }, { passive: false });
dlg.addEventListener('touchend', () => { const s = sw0; sw0 = null; if (!s || !s.d) return; swT = Date.now(); if (s.d === 'x' && Math.abs(s.v) > 60 && bigL.length > 1) return step(s.v < 0 ? 1 : -1); if (s.d === 'y' && s.v > 90) return dlg.close(); s.im.animate([{ transform: s.im.style.transform }, { transform: 'none' }], { duration: 300, easing: FLICK }); s.im.style.transform = ''; });
dlg.onkeydown = e => { if (!bigL.length || !$('.cap', dlg) || e.target.nodeName === 'INPUT') return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };

/* ── 로그인 · 로그아웃 · 잠깐 잠그기 ── */
const shake = i => { i.select(); i.parentElement.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: 'ease-out' }); };
const wrong = e => /^(OperationError|InvalidCharacterError|DataError)$/.test(e.name) ? '비밀번호가 맞지 않아요. 글자 보기로 확인해 보세요' : e.message;
const entered = t => { if (dlg.open) dlg.close(); sync(); if (location.hash === '#lock') { location.hash = 'home'; return say(t); } draw(route()); say(t); };
// 넣은 글자 보기 (자동 채우기가 다른 비밀번호를 넣는 일이 있어서)
document.addEventListener('click', e => { const b = e.target.closest('[data-see]'), i = b && document.getElementById(b.dataset.see); if (i) { const y = i.type === 'password'; i.type = y ? 'text' : 'password'; b.textContent = y ? '글자 숨기기' : '글자 보기'; i.focus(); } if (e.target.closest('[data-lost]')) login(1); });
function login(lost) {
    let rec = false; bigL = []; dlg.innerHTML = `<button class="x" type="button" data-b="x" aria-label="닫기">${ic('x')}</button><form class="login g"><h2>Login</h2><div><input id="kp" type="password" aria-label="비밀번호" placeholder="비밀번호" autocomplete="current-password" aria-describedby="km"><button type="submit" aria-label="로그인">${ic('go')}</button></div><p id="km" role="status"></p><button type="button" class="rk" data-see="kp" style="margin-right:18px">글자 보기</button><button type="button" class="rk" id="rk">비밀번호를 잊었어요</button></form>`;
    if (!dlg.open) dlg.showModal(); const i = $('#kp'), f = $('.login', dlg); i.focus();
    const rk = $('#rk', f); rk.onclick = () => { rec = !rec; i.value = ''; i.placeholder = rec ? '복구 키' : '비밀번호'; rk.textContent = rec ? '비밀번호로 열기' : '비밀번호를 잊었어요'; i.focus(); }; if (lost === 1) rk.click();
    f.onsubmit = async e => { e.preventDefault(); if (f._w || !i.value) return; f._w = 1; $('#km').textContent = '여는 중이에요'; try { await X.D.login(i.value, rec); if (X.D.canWrite()) return entered('로그인했어요'); tokenStep(f); } catch (er) { $('#km').textContent = rec && er.name ? '복구 키가 맞지 않아요' : wrong(er); shake(i); } f._w = 0; };
}
function tokenStep(f) {   // 새 기기에서만
    f.innerHTML = `<h2>Login</h2><p>처음 쓰는 기기예요. 글도 쓰려면 글쓰기 토큰을 넣어 주세요. 한 번만 넣으면 돼요.</p><div><input id="tk" type="password" aria-label="글쓰기 토큰" placeholder="github_pat_…" autocomplete="off"></div><p id="km" role="status"></p><div class="bt"><button type="button" id="skip">보기만 할게요</button><button type="submit">켜기</button></div>`;
    $('#skip').onclick = () => entered('보기만 켰어요'); $('#tk').focus();
    f.onsubmit = async e => { e.preventDefault(); $('#km').textContent = '확인하는 중이에요'; try { await X.D.useToken($('#tk').value); entered('로그인했어요'); } catch (er) { $('#km').textContent = er.message; } };
}
async function logout() { if (!await UI.yes('로그아웃할까요?\n다시 글을 쓰려면 비밀번호와 글쓰기 토큰이 필요해요. 잠깐만 잠글 때는 Lock 을 쓰면 돼요.', { ok: '로그아웃' })) return; await X.D.lockDevice(); location.hash = ''; location.reload(); }
async function enterLock(e) { e.preventDefault(); const i = $('#lp'); if (!i.value || i._w) return; i._w = 1; say('여는 중이에요', 1); try { await X.D.login(i.value); i.blur(); settle(); sync(); location.hash = 'home'; say('열었어요'); } catch (er) { say(wrong(er)); shake(i); } i._w = 0; }

/* 넘기는 사진 (Slide) */
const wire = () => {
    thr.fit(); for (const e of $$('.lkr', main)) { const c = here(), id = shutC(c, now.id); if (!id || e.firstChild) continue; lockBox(e, null, () => e.isConnected, undefined, async pw => { await X.D.enterRoom(id, pw); sync(); }); }   // 잠긴 카테고리
    const g = $(CUR, main), pr = g && $('.pr', g); if (!pr) return; const bs = $$('.pn button', g), kids = $$('.ph', pr);
    pr.onscroll = () => { const x = pr.scrollLeft, e = x + pr.clientWidth >= pr.scrollWidth - 4; let n = 0; kids.forEach((k, i) => { if (k.offsetLeft - kids[0].offsetLeft - 60 <= x) n = i; }); if (e) n = kids.length - 1; bs.forEach((b, i) => b.classList.toggle('on', i === n)); };
    $('.pn', g).onclick = e => { const b = e.target.closest('button'); if (b) pr.scrollTo({ left: kids[+b.dataset.to].offsetLeft - kids[0].offsetLeft, behavior: 'smooth' }); };
};

/* ── 디자인 (지금 보는 화면이 바로 바뀜 · 저장하면 방문자에게도) ── */
const BG = [['win', '창'], ['daisy', '들판'], ['curtain', '커튼'], ['bench', '벽']], PT = [['#e3b73c', '유자'], ['#7fa9c9', '하늘'], ['#93ad7e', '잎'], ['#ab9ac6', '라일락'], ['#d99ba4', '장미']], GL = [['.40', '맑게'], ['.56', '보통'], ['.80', '하얗게']], SK = PK.kinds || {};
const URLS = {}, img = k => URLS[k] = URLS[k] || (PK.img[k] ? X.D.artUrl(PK.img[k]) : Promise.resolve(''));
const setBg = (q, u) => { const e = $(q, view), v = u ? `url("${u}")` : ''; if (e.style.backgroundImage === v) return; if (e.style.backgroundImage) { const o = e.cloneNode(), op = +getComputedStyle(e).opacity; e.after(o); o.style.opacity = op; o.animate([{ opacity: op }, { opacity: 0 }], { duration: 800, easing: 'ease-in-out', fill: 'both' }).finished.then(() => o.remove()); } e.style.backgroundImage = v; };
let bgK = '', bgN = 0, bgDone; const bgOk = new Promise(k => { bgDone = k; }), seenU = u => u && pict(u).catch(() => {});
async function useBg() {
    const s = phone() ? 'm' : 'w', k = D.bg === 'win' ? 'win-' + s : D.bg; if (k === bgK) return; bgK = k; const me = ++bgN;
    try {
        const ash = img('ash-' + s); let a, b;
        if (D.bg === 'my' || /^pic:/.test(D.bg)) { const m = my && D.bg === 'my' ? my : await blur(await X.D.pic(D.bg), 0); a = m[0]; b = m[1]; } else [b, a] = [await img('pale-' + (D.bg === 'win' ? s : D.bg)), await img(D.bg === 'win' ? 'win-' + s : D.bg)];
        await Promise.all([seenU(a), seenU(b)]); if (me !== bgN) return; setBg('.pale', b); setBg('.win', a); setBg('.ash', await ash);
    } catch (e) { console.warn(e); }
    view.classList.add('ok'); bgDone();
}
/* HTML 메뉴에 들어가면 뒤 배경이 천천히 바뀜: 그림이 다 온 다음에 스르르 */
let stgOn = 0; const stgPic = () => stgOn || (stgOn = img('stage').then(async u => { if (u) { await seenU(u); $('.stg', view).style.backgroundImage = `linear-gradient(rgba(8,4,4,.3),rgba(8,4,4,.62)),url("${u}")`; } }).catch(e => { console.warn(e); stgOn = 0; }));
const mood = (c, h) => noir(h) ? 2 : c.k === 'htm' ? 1 : 0;   // 1 = 붉은 무대 · 2 = 온통 검정
let stgK = 0, stgN = 0, stgP; const stage = y => { if (y === stgK) return stgP; stgK = y; const me = ++stgN, c = document.documentElement.classList; if (!y) { if (c.contains('noir')) { const s = $('.stg', view); s.style.transition = 'none'; c.remove('stage'); s.offsetWidth; s.style.transition = ''; } c.remove('stage', 'noir'); return stgP = null; } return stgP = Promise.race([(y === 2 ? noir(now.id).img() : Promise.resolve(stgPic())).catch(() => {}), nap(1200)]).then(() => { if (me === stgN) { c.add('stage'); c.toggle('noir', y === 2); if (y === 2) setTimeout(() => two.forEach(t => t.img().catch(() => {})), 900); } }); };   // 옆 탭 그림은 미리 받아 둠
const ptOf = () => /^#[0-9a-f]{6}$/i.test(D.pt) ? D.pt : (PT[D.pt] || PT[0])[0];   // 번호 = 정해 둔 색 · #…… = 직접 고른 색
const useDesign = () => { const r = document.documentElement.style; r.setProperty('--glass', `rgba(255,255,255,${GL[D.glass][0]})`); r.setProperty('--yolk', ptOf()); useBg(); };
/* 내 사진 → [배경, 아주 흐린 것] */
async function blur(src, file) {
    const m = await pict(src).catch(() => { throw new Error('이 사진은 못 열어요'); }), s = document.createElement('canvas'); s.width = s.height = 24; const z = s.getContext('2d'); z.drawImage(m, 0, 0, 24, 24); z.fillStyle = 'rgba(253,252,249,.77)'; z.fillRect(0, 0, 24, 24);
    const u = document.createElement('canvas'); u.width = u.height = 320; const w = u.getContext('2d'); w.imageSmoothingQuality = 'high'; w.drawImage(s, 0, 0, 320, 320); return [src, u.toDataURL('image/jpeg', .8), file];
}
const isMy = () => D.bg === 'my' || /^pic:/.test(D.bg); let dt = 'page';
const DP = pan('ds', '디자인', ok => { if (!ok && snap() !== saved) { [D, ST] = JSON.parse(saved); restyle(); again(); say('저장하지 않아서 전으로 되돌렸어요'); } }), ds = DP.el;
const drawDesign = () => {
    const c = (x => x && (/^(htm|th)$/.test(x.k) || noir(now.id)) ? null : x)(here()), home = now.id === 'home', F = c && (c.k === 'wall' ? G : L), pg = c || home, t = dt === 'page' && !pg ? 'bg' : dt;
    const B0 = {
        page: () => c ? `<div class="ks">${Object.keys(F).map(k => `<button type="button" data-st="${k}" aria-pressed="${stOf(c, now.id) === k}"><svg viewBox="0 0 38 31" aria-hidden="true">${(SK[k] || [])[1] || ''}</svg>${(SK[k] || [k])[0]}</button>`).join('')}</div>` : sw('scene', '재가 꽃잎이 되는 첫 장면', D.scene) + sw('recent', '최근 글', D.recent) + sw('gallery', '사진', D.gallery),
        bg: () => `<div class="bk">${BG.map(([k, n]) => `<button type="button" data-g="${k}" aria-pressed="${D.bg === k}"><i data-art="${k === 'win' ? 'win-m' : k}"></i>${n}</button>`).join('')}<label class="${isMy() ? 'on' : ''}"><input type="file" accept="image/*"><i${my ? ` style="background-image:url(${my[0]})"` : ''}>${my ? '' : ic('plus')}</i>내 사진</label></div>${rng('fog', '흐리기', Math.round(D.fog * 100), 60, 100, 1, Math.round(D.fog * 100))}`,
        col: () => `<div class="ln"><span>유리</span><span class="sgm">${GL.map(([, n], i) => `<button type="button" data-l="${i}" aria-pressed="${D.glass === i}">${n}</button>`).join('')}</span></div><div class="ln"><span>포인트 색</span><span class="cs">${PT.map(([v, n], i) => `<button type="button" data-p="${i}" aria-pressed="${D.pt === i}" aria-label="${n}" style="--c:${v}"></button>`).join('')}${hue('pt', ptOf(), !PT[D.pt])}</span></div>`
    };
    if (t === 'stk') B0.stk = stkTab;
    const k = [t, t === 'stk' ? sk1 + (pq == null) + JSON.stringify(stk.free()) : '', c ? c.id + (own1(c, now.id) ? now.id : '') : now.id, my ? 1 : 0].join(), same = ds._k === k; ds._k = k;
    if (same) {
        const on = (q, f) => pushed($$(q, ds), b => f(b.dataset));
        on('[data-st]', d => d.st === stOf(c, now.id)); on('[data-g]', d => d.g === D.bg); on('[data-l]', d => +d.l === D.glass); on('[data-p]', d => +d.p === D.pt); { const o = $('.own', ds); if (o) { o.classList.toggle('on', !PT[D.pt]); o.style.setProperty('--c', ptOf()); } } $$('[data-t]', ds).forEach(b => b.setAttribute('aria-checked', !!D[b.dataset.t]));
        const l = $('.bk label', ds); if (l) l.classList.toggle('on', isMy()); const r = $('[data-r]', ds); if (r && !r.matches(':active')) { r.value = Math.round(D.fog * 100); fillR(r); r.nextElementSibling.textContent = r.value; } return;
    }
    ds.innerHTML = head('Design', `<span class="sgm tb0">${[...(pg ? [['page', c ? '목록 모양' : '첫 화면']] : []), ['bg', '배경'], ['col', '색'], ['stk', '스티커']].map(([a, n]) => `<button type="button" data-tab="${a}" aria-pressed="${a === t}">${n}</button>`).join('')}</span>`) + `<div class="pb1"><div class="chips">${cats.filter(q => !q.off).map(q => `<a href="#${q.id === 'home' ? '' : esc(q.id)}" class="${q.id === now.id || q === c ? 'on' : ''}">${mix(q.n)}</a>`).join('')}</div>${B0[t]()}</div><footer><button type="button" data-d="r">처음 모양으로</button><button type="button" data-d="s" class="btn">저장</button></footer>`;
    X.paint(ds); $$('[data-art]', ds).forEach(i => img(i.dataset.art).then(u => { if (u) i.style.backgroundImage = `url("${u}")`; }).catch(() => {}));
    const o = $('.chips .on', ds); if (o) o.parentElement.scrollLeft = o.offsetLeft - 60;
};
/* 스티커 칸: 넣은 그림들 · 고르면 아래에 붙일 곳 · 누르면 갈 곳 · 자리 · 지우기 (디자인의 다른 것과 달리 바로 저장) */
let pq = null;   // 글 고르는 중이면 찾는 말
const goal = k => { const p = db.posts.find(x => '@' + x.id === k.to && !gone(x)); return p ? [pname(p), p.hidden || p.at || p.bo || vis(p) ? '방문자는 못 보는 글이라, 방문자가 누르면 아무 일도 없어요.' : ''] : ['지워진 글', '다른 글을 골라 주세요.']; }, pname = p => p.title || sum(p).slice(0, 30) || (p.ph ? '사진' : '글');
const pkl = () => { const q = pq.trim().toLowerCase(), l = db.posts.filter(p => !gone(p) && (!q || (p.title + ' ' + sum(p) + ' ' + (p.tags || []).join(' ') + ' ' + cname(p)).toLowerCase().includes(q))); return l.slice(0, 40).map(p => `<button type="button" data-sk="@${esc(p.id)}">${p.img ? pic(p) : ''}<span><b>${esc(pname(p))}${pv(p)}</b><span class="d">${esc(cname(p))} · ${dayS(p.date)}</span></span></button>`).join('') + (l.length > 40 ? '<p class="lb">더 있어요. 위에서 찾아보세요.</p>' : l.length ? '' : '<p class="lb">찾는 글이 없어요.</p>'); };
let sk1 = ''; const spotsOf = () => cats.filter(c => c.id !== 'home' && !c.off).flatMap(c => [[c.id, c.n], ...(c.sub || []).filter(s => !noir(s.id)).map(s => [s.id, c.n + ' › ' + s.n])]), nameOf = id => (spotsOf().find(x => x[0] === id) || [0, '없어진 메뉴'])[1];
const stkTab = () => {
    const l = stk.free(), k = l.find(x => '*' + x.id === sk1) || null, pl = p => p === 'home' ? '첫 화면' : p === 'menu' ? '메뉴' : nameOf(p), kd = !k || !k.to ? 'kn' : k.to[0] === '@' ? 'kp' : 'kc';
    if (k && pq != null) return `<div class="ln pkq"><input id="pq" type="search" placeholder="카드로 띄울 글 찾기" aria-label="글 찾기" value="${esc(pq)}"><button type="button" class="pk1" data-sk="kx">그만</button></div><div class="pkl">${pkl()}</div>`;
    return `<div class="skl">${l.map(x => `<button type="button" data-sk="*${esc(x.id)}" aria-pressed="${x === k}" aria-label="스티커"><img alt="" data-pic="${esc(x.i)}" data-small></button>`).join('')}<button type="button" data-sk="+" aria-label="스티커 넣기">${ic('plus')}</button></div>${k ? `<div class="ln"><span>붙일 곳</span><button type="button" class="pk1" data-sk="p">${esc(pl(k.p))}</button></div><div class="ln"><span>누르면</span><span class="sgm">${[['kn', '그냥 그림'], ['kc', '카테고리'], ['kp', '글 1개']].map(([a, n]) => `<button type="button" data-sk="${a}" aria-pressed="${a === kd}">${n}</button>`).join('')}</span></div>${kd === 'kn' ? '' : `<div class="ln"><span>${kd === 'kp' ? '카드로 띄울 글' : '갈 곳'}</span><button type="button" class="pk1 cut" data-sk="${kd}">${esc(kd === 'kp' ? goal(k)[0] : nameOf(k.to))}</button></div>${kd === 'kp' && goal(k)[1] ? `<p class="lb" style="white-space:normal;margin:0 0 8px">${goal(k)[1]}</p>` : ''}`}<div class="sta"><button type="button" data-sk="at">자리 · 크기</button><button type="button" data-sk="i">그림 바꾸기</button><button type="button" data-sk="x">지우기</button></div>` : `<p class="lb" style="white-space:normal;margin:6px 0 0">${l.length ? '그림을 누르면 자리와 크기를 바꿀 수 있어요.' : '배경이 투명한 그림을 넣어 보세요. 첫 화면 · 메뉴 · 카테고리 어디든 붙일 수 있어요.'}</p>`}`;
};
const spotAt = (id, w) => { DP.close(1); stk.place(id, w, () => { openDesign(); dt = 'stk'; drawDesign(); }); };
const calm = async () => { if (snap() === saved) return true; if (!await UI.yes('저장하지 않은 디자인은 전으로 돌아가요. 자리를 먼저 잡을까요?', { ok: '자리 잡기' })) return false; [D, ST] = JSON.parse(saved); restyle(); again(); return true; };
const held = (id, w) => DP.on() && (calm().then(y => { if (!y) return; if (id[0] === '*') sk1 = id; spotAt(id, w); }, oops), true);   // 디자인을 연 채로 스티커를 꾹 눌렀을 때
async function stkAct(a) {
    const spot = () => spotAt(sk1, stk.free().find(x => '*' + x.id === sk1).p), redo = () => { stk.again('home'); const c = here(); if (c) stk.again(c.id); drawDesign(); };
    try {
        if (a === 'kp' || a === 'kx') { pq = a === 'kp' ? '' : null; return drawDesign(); }
        if (a[0] === '@') { pq = null; stk.edit(sk1, k => { k.to = a; }); redo(); return say('글을 연결했어요', 0, 1); }
        if (a === 'kn') { stk.edit(sk1, k => { delete k.to; }); return redo(); }
        if (a[0] === '*') { sk1 = sk1 === a ? '' : a; return drawDesign(); }
        if (a === '+' || a === 'i') { const o = await stk.pick(); if (!o) return; if (a === 'i') { stk.edit(sk1, k => { delete k.o; Object.assign(k, o); }); return redo(); } const c = here(); sk1 = stk.add({ ...o, p: c ? c.id : 'home' }); if (snap() !== saved) { redo(); return say('넣었어요. 자리 · 크기를 눌러 옮겨 보세요'); } return spot(); }
        if (a === 'at') return await calm() && spot();
        if (a === 'x') { if (!await UI.yes('이 스티커를 지울까요?', { danger: 1, ok: '지우기' })) return; stk.drop(sk1); sk1 = ''; redo(); return say('스티커를 지웠어요', 0, 1); }
        const v = await UI.ask({ title: a === 'p' ? '어디에 붙일까요?' : '누르면 어디로 갈까요?', choices: [...(a === 'p' ? [['home', '첫 화면'], ['menu', '메뉴']] : []), ...(a === 'p' ? spotsOf().filter(x => !x[0].includes('/')) : spotsOf())] }); if (!v) return;
        stk.edit(sk1, k => { if (a === 'p') k.p = v; else k.to = v; }); redo();
    } catch (e) { oops(e); }
}
const again = (w, s) => {
    const y = scrollY, c = here(); useDesign(); main.classList.add('still');
    if (now.id === 'home' && w !== 'look') { main.innerHTML = V.home(); ink(main); const e = s && D[s] && $(`[data-s="${s}"]`, main); if (e) rise(e, 560); }
    else if (c && w !== 'look') { if (c.sub) slide(c, now.id); else { const g = $('.pgr', main); g.innerHTML = `<div class="pnl">${bodyOf(c, now.id)}</div>`; ink(g); fade(g); wire(); } }
    if (w !== 'kind') scrollTo(0, y); if (now.id !== 'home') pale(cur ? 1 : D.fog); scrollPale(); drawDesign();
};
let saved = ''; const snap = () => JSON.stringify([D, ST]), restyle = () => cats.forEach(c => { const b = db.boards.find(x => x.id === c.id); if (b) c.st = ST[c.id] || b.st || (c.k === 'wall' ? 'wall' : 'web'); for (const s of b && c.sub || []) s.st = ST[s.id] || ((b.sub || []).find(y => c.id + '/' + y.id === s.id) || {}).st; });
const openDesign = () => { saved = snap(); dt = 'page'; pq = null; ds._k = ''; drawDesign(); DP.open(); };
ds.addEventListener('input', e => { if (e.target.id === 'pq') { pq = e.target.value; const l = $('.pkl', ds); l.innerHTML = pkl(); return X.paint(l); } if (e.target.dataset.h !== 'pt') return; D.pt = e.target.value; useDesign(); drawDesign(); });
ds.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.sk) return stkAct(b.dataset.sk); const { st: k, g, l, p, t, d, tab: tb } = b.dataset, c = here(); if (tb) { dt = tb; pq = null; return drawDesign(); } if (!k && !g && !l && !p && !t && !d) return;
    if (k) { const x = own1(c, now.id) || c; ST[x.id] = k; x.st = k; } if (g) D.bg = g; if (l) D.glass = +l; if (p) D.pt = +p; if (t) D[t] = D[t] ? 0 : 1;
    if (d === 's') {
        b.disabled = true;
        try { if (D.bg === 'my') { const [r] = await X.D.upload([my[2]], (i, n, f) => say('사진 올리는 중', 1, 0, f)); D.bg = r; bgK = r; } const look = { ...D }, st = { ...ST }; X.D.quick((A, B) => { B.site.look = look; for (const x of B.boards) { if (st[x.id]) x.st = st[x.id]; for (const s of x.sub || []) if (st[x.id + '/' + s.id]) s.st = st[x.id + '/' + s.id]; } }); DP.close(1); sync(); } catch (er) { oops(er); } b.disabled = false; return;
    }
    if (d === 'r') { D = { ...D0 }; ST = Object.fromEntries(cats.filter(x => x.k).map(x => [x.id, (SEED.find(y => y.id === x.id) || {}).st || (x.k === 'wall' ? 'wall' : 'web')])); restyle(); }
    again(k ? 'kind' : t || d === 'r' ? '' : 'look', t);
});
ds.addEventListener('input', e => { if (e.target.type !== 'range') return; D.fog = e.target.value / 100; fillR(e.target); e.target.nextElementSibling.textContent = e.target.value; if (now.id !== 'home' && !cur) pale(D.fog); else scrollPale(); });
ds.addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; if (!f) return; try { my = await blur(URL.createObjectURL(f), f); D.bg = 'my'; bgK = ''; ds._k = ''; again('look'); } catch (er) { say(er.message); } });

/* ── 닫기 ── */
addEventListener('pointerdown', e => { const p = pans(); if (p && p !== DP && !e.target.closest('.pan,.pb0,#dock,#bgm,#bb,.cv-ask,[data-m]')) p.close(); });
addEventListener('keydown', e => { if (e.key !== 'Escape' || $('.cv-ask') || dlg.open) return; if (POP.on()) return POP.close(); const p = pans(); if (p) return p.close(); if (pick.on()) return pick.off(); if (B.classList.contains('menu')) { openMenu(false); $('#mbtn').focus(); } });

/* ── 재 → 꽃잎 ── */
const cv = $('#fall'), cx = cv.getContext('2d'); let bits = [], raf = 0, mode = 'ash', white = 0;
const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); };
let wk = ''; addEventListener('resize', () => { const k = [innerWidth < 600, phone()].join(); if (db && wk && k !== wk) drawMenu(); wk = k; size(); useBg(); setDot(true); menu.inert = phone() && !B.classList.contains('menu'); });
const mote = top => ({ x: Math.random() * innerWidth, y: top ? -20 - Math.random() * 200 : Math.random() * innerHeight, r: 1.2 + Math.random() * 2.6, v: .22 + Math.random() * .5, a: Math.random() * 6.3, w: .004 + Math.random() * .012, s: Math.random() * 6.3, p: Math.random() < .34 });
const tick = () => {
    raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); if (mode === 'petal') white = Math.min(1, white + .02);
    bits = bits.filter(b => {
        b.s += b.w; b.a += b.w * 1.3; b.y += b.v * (mode === 'petal' ? 2.3 : 1); b.x += Math.sin(b.s) * .45;
        if (b.y > innerHeight + 20) { if (mode === 'petal') return false; Object.assign(b, mote(true)); }
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a);
        if (b.p) { const k = b.r * (.7 + white * 2.1), q = .35 + .65 * Math.abs(Math.cos(b.s * 1.7)); cx.scale(1, q); cx.fillStyle = `rgba(${196 + white * 59 | 0},${190 + white * 65 | 0},${182 + white * 70 | 0},${.62 + white * .33})`; cx.shadowColor = 'rgba(120,100,60,' + white * .28 + ')'; cx.shadowBlur = white * 7; cx.beginPath(); cx.moveTo(-k * 1.5, 0); cx.bezierCurveTo(-k * .7, -k * 1.15, k * 1.1, -k * 1.1, k * 1.5, 0); cx.bezierCurveTo(k * 1.1, k * 1.1, -k * .7, k * 1.15, -k * 1.5, 0); cx.fill(); }
        else { b.o = mode === 'petal' ? Math.max(0, (b.o || .5) - .012) : .5; cx.fillStyle = `rgba(214,208,200,${b.o})`; cx.beginPath(); cx.ellipse(0, 0, b.r * .8, b.r * .45, 0, 0, 6.3); cx.fill(); }
        cx.restore(); return true;
    });
    if (bits.length) raf = requestAnimationFrame(tick);
};
const settle = () => { mode = 'petal'; };
const ashes = y => { if (y) { mode = 'ash'; white = 0; bits = Array.from({ length: phone() ? 46 : 80 }, () => mote()); raf = raf || requestAnimationFrame(tick); } else if (mode === 'ash') settle(); };

/* ── 시작 ── */
const H = { held, gone, lockBox, settled, wait: waitOn, lay: (p, b) => post.lay(p, b), thread: p => thr.card(p), pop: (p, from) => { if (!p.ph) return POP.open(p, from); openMenu(false); big(p.al ? album(p) : [p], p); }, X, PK, main, empty, isH, href, cname, big, flags: pv, back: backTo, where: () => { const c = here(); return c && [c.id, now.id.split('/')[1] || '']; }, seedBtn: () => seedBtn() + profBtn() + bubBtn(), say, hush, oops, sync, keepPic, fresh, undo, undoBtns, kill, who, move, askPw, openMenu, cid, dayS, title, pans, db: () => db, cur: () => cur, draw: () => draw(route()), listed: id => raw(cat(id)), kinds: g => Object.keys(g ? G : L).map(k => [k, ...(SK[k] || [k, ''])]), design: openDesign, bgm: () => bgm.open() };
bgm = music(H); post = tools(H); set = setting(H); pick = picker(H); bnr = banner(H); POP = popup(H); H.stk = stk = stickers(H); thr = threads(H); tk = talks(H); { const K = { db: () => db, PK, img, say, hush, oops, sync, big: l => big(l, l[0]) }; two = [PK.duo && duo(X, K), PK.prm && prm(X, K)].filter(Boolean); }
size(); if (phone()) menu.inert = true; let first = true;
const playScene = () => { ashes(true); let done = 0; const evs = ['pointerdown', 'wheel', 'keydown'], open = () => { if (done++) return; B.classList.remove('opening'); settle(); evs.forEach(e => removeEventListener(e, open)); }; setTimeout(open, 2900); evs.forEach(e => addEventListener(e, open, { passive: true })); };
return {
    sync, say, last: () => { const c = here(); return c ? now.id : cur ? cid(cur) : ''; },
    go: async () => { if (!first) return go(); first = false; const s = D.scene && /^#?(home)?$/.test(location.hash) && PK.css; if (!s) B.classList.remove('opening'); await go(); if (s) playScene(); }
};
}
