/* 화면 (모양 원본은 잠긴 묶음 · 여기는 움직이는 것만)
   start(X) → { go 주소대로 그리기, sync 자료 새로 읽기, say 알림, last 보던 목록 } · X = app.js 가 주는 것 { D 자료, pack 묶음, view, parts, paint, mount, write, own, okBoard }
   글에서 온 것은 꼭 esc() · 사진 = data-pic (app.js paint 가 채움) · onclick 같은 속성은 막혀 있음 */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const href = p => '#' + p.board + '/' + p.n;
/* 화면이 열리기 전 (묶음 없이) */
export const gate = () => `<form class="card" id="gate"><h1>비밀번호</h1><input type="password" name="pw" autocomplete="current-password" placeholder="비밀번호" required><p class="err" role="alert"></p><button>들어가기</button></form>`;
export const note = (t, again) => `<div class="card"><p>${esc(t)}</p>${again ? '<button type="button" data-again>다시 시도</button>' : ''}</div>`;

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mix = s => String(s).split(/([ㄱ-ㅎㅏ-ㅣ가-힣]+)/).map((t, i) => i % 2 ? `<span class="ko">${t}</span>` : esc(t)).join('');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = () => innerWidth < 900, wide = () => document.documentElement.clientWidth;
const EASE = 'cubic-bezier(.4,.02,.12,1)', FLICK = 'cubic-bezier(.22,.7,.2,1)', TODAY = new Date(), pad = x => ('0' + x).slice(-2);
const dayS = d => { const [y, m, z] = String(d || '').split('-'); return z ? (+y === TODAY.getFullYear() ? '' : y + '.') + m + '.' + z : ''; }, dayL = d => String(d || '').replace(/-/g, '.');
const keep = (k, v) => { try { v == null ? localStorage.removeItem('ar_' + k) : localStorage.setItem('ar_' + k, JSON.stringify(v)); } catch (e) {} }, kept = k => { try { return JSON.parse(localStorage.getItem('ar_' + k)); } catch (e) { return null; } };
const I = { key: '<circle cx="5.7" cy="12.3" r="3.2"/><path d="M8 10L14.7 3.3M12.3 5.7l2.2 2.2M10.2 7.8l1.5 1.5"/>', out: '<path d="M10.500 3H4.800A1.300 1.300 0 003.500 4.300v9.400A1.300 1.300 0 004.800 15h5.700M8 9h7.500M12.800 6.300L15.500 9l-2.700 2.700"/>', x: '<path d="M4 4l10 10M14 4L4 14"/>', l: '<path d="M11 3.500L5.5 9l5.5 5.5"/>', r: '<path d="M7 3.500L12.5 9 7 14.5"/>', up: '<path d="M9 14.500v-11M4.5 8L9 3.5 13.5 8"/>', pen: '<path d="M3.5 14.500l.8-3.3 7.4-7.400a1.5 1.5 0 012.1 0l.4.4a1.5 1.5 0 010 2.100l-7.4 7.400z"/>', bin: '<path d="M3.500 5h11M7 5V3.500h4V5M5 5l.6 9.500h6.800L13 5M7.600 7.500v4.500M10.400 7.500v4.500"/>', go: '<path d="M3.5 9h11M10 4.500L14.5 9 10 13.5"/>', play: '<path d="M6 3.500v11l8.500-5.500z"/>', stop: '<path d="M6 4v10M12 4v10"/>', prev: '<path d="M13.500 4.500v9L7 9zM4.500 4.500v9"/>', next: '<path d="M4.500 4.500v9L11 9zM13.500 4.500v9"/>', plus: '<path d="M9 4v10M4 9h10"/>', note: '<path d="M7 13.700V4.200l7-1.500v9"/><circle cx="5" cy="13.700" r="2"/><circle cx="12" cy="11.700" r="2"/>' };
const ic = k => `<svg class="i" viewBox="0 0 18 18" aria-hidden="true">${I[k]}</svg>`;
const pic = (p, extra) => `<img alt="" data-pic="${esc(p.img)}" ${extra || 'data-small'}>`;
const pv = p => p.hidden ? ' <span class="d">비공개</span>' : p.at ? ' <span class="d">예약</span>' : '', sum = p => p.summary || p.x || '';
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SEED = [{ id: 'notice', name: 'Notice', st: 'list' }, { id: 'log', name: 'Log', st: 'web' }, { id: 'story', name: 'Story', st: 'web', sub: [{ id: 'long', name: 'Long' }, { id: 'short', name: 'Short' }] }, { id: 'gallery', name: 'Gallery', k: 'gal', st: 'wall' }];

export function start(X) {
const PK = X.pack || { css: '', sym: {}, img: {} }, B = document.body, SY = Object.keys(PK.sym);
const css = document.createElement('style'); css.id = 'skin'; css.textContent = PK.css; document.head.append(css);
B.classList.add('opening');
B.insertAdjacentHTML('beforeend', `<div id="view" aria-hidden="true"><i class="win"></i><i class="pale"></i><i class="ash"></i></div><canvas id="fall" aria-hidden="true"></canvas>
<header id="top"><a class="name" href="#"></a><button id="bb" type="button" aria-label="음악" aria-expanded="false" aria-controls="bp" hidden>${ic('note')}<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="nm"></span></button><button id="mbtn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></header>
<nav id="menu" aria-label="메뉴"><div class="in"></div></nav><main id="main" tabindex="-1"></main><div id="dock" hidden></div><div id="vs" class="g" role="group" aria-label="보기 설정" inert></div><section id="bp" class="g" aria-label="음악" inert></section><section id="ds" class="g" aria-label="디자인 편집" inert></section><div id="say" role="status"></div><dialog id="big"></dialog>`);
const main = $('#main'), menu = $('#menu'), dock = $('#dock'), view = $('#view'), vs = $('#vs'), ds = $('#ds'), dlg = $('#big'), bb = $('#bb'), bp = $('#bp');
const sym = k => PK.sym[k] ? `<svg class="s" viewBox="0 0 48 48" aria-hidden="true">${PK.sym[k]}</svg>` : '', symOf = p => sym(SY[p.n % (SY.length || 1)]);
let sayT; const say = (t, stay) => { const s = $('#say'); s.textContent = t; s.classList.add('on'); clearTimeout(sayT); if (!stay) sayT = setTimeout(() => s.classList.remove('on'), 2400); };
const oops = e => { $('#say').classList.remove('on'); console.warn(e); UI.say('하지 못했어요.\n' + e.message); };

/* ── 자료 ── */
const D0 = { bg: 'win', fog: .95, glass: 1, pt: 0, scene: 1, recent: 1, gallery: 1 };
let db, cats = [], D = { ...D0 }, ST = {}, my = null, dr = null, dirty = 0;   // ST = 저장 전에 고른 목록 모양 · dr = 설정 화면에서 고치는 중인 이름 · 메뉴
const site = () => dirty ? dr : db.site;
const line = () => site().sub || PK.line || '';
const sync = () => {
    db = X.view(); if (!ds.classList.contains('on')) { D = { ...D0, ...db.site.look }; ST = {}; }
    cats = [{ id: 'home', n: 'Home' }].concat((dirty ? dr.boards : db.boards).map(b => ({ id: b.id, n: b.name, k: b.k === 'gal' ? 'wall' : 'list', st: ST[b.id] || b.st || (b.k === 'gal' ? 'wall' : 'web'), off: b.off, sub: b.sub && b.sub.length ? b.sub.map(s => ({ id: b.id + '/' + s.id, n: s.name })) : null })));
    $('.name').innerHTML = mix(site().title || 'Blog'); drawMenu(); drawBgm(); useDesign();
};
const cat = id => cats.find(c => c.id === id), cid = p => p.board + (p.sub ? '/' + p.sub : ''), cname = p => { const c = cat(p.board); return c && c.sub && (c.sub.find(s => s.id === cid(p)) || {}).n || (c ? c.n : p.board); };
const words = () => db.posts.filter(p => !p.ph), gals = () => cats.filter(c => c.k === 'wall' && !c.off);

/* ── 메뉴 (하위는 접힌 게 기본 · 이름을 누르면 펴짐) ── */
const opened = new Set();
const drawMenu = () => {
    let i = 0; const st = () => `style="--i:${i++}"`, q = $('#q'), qv = q ? q.value : '';
    $('.in', menu).innerHTML = cats.filter(c => !c.off).map(c => {
        const a = `<a class="row st" ${st()} href="#${c.id === 'home' ? '' : esc(c.id)}" data-id="${esc(c.id)}"${c.sub ? ` aria-expanded="${opened.has(c.id)}"` : ''}><span>${mix(c.n)}</span></a>`;
        return c.sub ? `<div class="pair ${opened.has(c.id) ? 'open' : 'shut'}">${a}<div class="fold"><div>${[{ id: c.id, n: 'All' }, ...c.sub].map((s, j) => `<a class="row sub" style="--j:${j}" href="#${esc(s.id)}" data-id="${esc(s.id)}"><span>${mix(s.n)}</span></a>`).join('')}</div></div></div>` : a;
    }).join('') + `<div class="ft"><form class="find st" ${st()}><input id="q" type="text" enterkeyhint="search" aria-label="글 찾기" placeholder="Search" autocomplete="off"></form>
<div class="own st" ${st()}><button type="button" data-key aria-label="${db.owner ? '로그아웃' : '로그인'}">${ic(db.owner ? 'out' : 'key')}</button>${db.owner ? '<span class="ol">' + (db.write ? '<a href="#write">Write</a><button type="button" data-design>Design</button>' : '') + '<a href="#manage">Setting</a><button type="button" data-lock>Lock</button></span>' : ''}</div></div>`;
    $('#q').value = qv; mark(now.menu);
};
const mark = id => $$('.row', menu).forEach(r => { const y = r.dataset.id === id; r.classList.toggle('on', y); y ? r.setAttribute('aria-current', 'page') : r.removeAttribute('aria-current'); });
const openMenu = y => { B.classList.toggle('menu', y); const b = $('#mbtn'); b.setAttribute('aria-expanded', y); b.setAttribute('aria-label', y ? '메뉴 닫기' : '메뉴 열기'); document.documentElement.style.overflow = y ? 'hidden' : ''; if (phone()) menu.inert = !y; if (y) mark(now.menu); };
$('#mbtn').onclick = () => openMenu(!B.classList.contains('menu'));
menu.addEventListener('submit', e => { e.preventDefault(); const q = $('#q').value.trim(); if (q) { const h = '#search/' + encodeURIComponent(q); location.hash === h ? go() : location.hash = h; $('#q').blur(); } });
menu.addEventListener('click', e => {
    const r = e.target.closest('.pair>.row');
    if (r) { const k = r.dataset.id, away = !phone() && now.id !== k, y = away || !opened.has(k); y ? opened.add(k) : opened.delete(k); fold(r, y); if (!away) e.preventDefault(); return; }
    const b = e.target.closest('button');
    if (b && 'key' in b.dataset) return db.owner ? logout() : login();
    if (b && 'design' in b.dataset) { openMenu(false); return openDesign(true); }
    if (b && 'lock' in b.dataset) return X.D.lockNow().then(() => { location.hash = 'lock'; location.reload(); });
    const a = e.target.closest('a'); if (a && (a.hash || '#') === (location.hash || '#')) openMenu(false);
});

/* ── 화면들 ── */
const item = (p, at) => `<a class="item${p.img ? '' : ' no'}" href="${esc(href(p))}"><div><div class="tt"><b>${esc(p.title)}</b> <span class="d">${dayS(p.date)}</span>${at === cid(p) ? '' : ` <span class="d">${esc(cname(p))}</span>`}${pv(p)}</div><p>${esc(sum(p))}</p></div>${p.img ? `<div class="im">${pic(p)}</div>` : ''}</a>`;
const lineHtml = () => line().split('\n').map((l, i) => `<b style="--i:${i}">${esc(l) || '&nbsp;'}</b>`).join('');
const tile = (p, t) => p.img ? pic(p) : t === 'side' ? `<span class="no">${symOf(p)}</span>` : `<span class="no">${esc(sum(p).slice(0, 60))}</span>`;
const L = {
    web: (l, at) => `<div class="sheet g">${l.map(p => item(p, at)).join('')}</div>`,
    list: l => `<div class="sheet g">${l.map(p => `<a class="nt" href="${esc(href(p))}"><b>${esc(p.title)}</b><span class="d">${dayS(p.date)}${pv(p)}</span></a>`).join('')}</div>`,
    thumb: l => `<div class="tg">${l.map(p => `<a class="tb" href="${esc(href(p))}"><div class="im">${tile(p)}</div><b>${esc(p.title)}</b><span class="d">${dayS(p.date)}</span>${pv(p)}</a>`).join('')}</div>`,
    side: l => `<div class="sg">${l.map(p => `<a class="sd" href="${esc(href(p))}"><div class="im">${tile(p, 'side')}</div><div><b>${esc(p.title)}</b><p>${esc(sum(p))}</p><span class="d">${dayS(p.date)}</span>${pv(p)}</div></a>`).join('')}</div>`,
    days: l => [...new Set(l.map(p => p.date.slice(0, 7)))].map(m => `<div class="mo"><h2>${MON[+m.slice(5) - 1]}${+m.slice(0, 4) === TODAY.getFullYear() ? '' : ' ' + m.slice(0, 4)}</h2>${l.filter(p => p.date.startsWith(m)).map(p => `<a class="dy" href="${esc(href(p))}"><i>${p.date.slice(8)}</i><div><b>${esc(p.title)}</b><p>${esc(sum(p))}</p></div></a>`).join('')}</div>`).join('')
};
const ph = p => `<button class="ph" type="button" data-n="${p.n}" aria-label="${esc(p.title || '사진')} 크게 보기"><img alt="${esc(p.title)}" data-pic="${esc(p.img)}" data-small${p.w ? ` style="aspect-ratio:${+p.w}/${+p.h}"` : ''}></button>`;
const cph = p => `<button class="ph" type="button" data-n="${p.n}" aria-label="${esc(p.title || '사진')} 크게 보기"><span class="im">${pic(p)}</span><span class="pc"><b>${esc(p.title)}</b><span class="d">${dayS(p.date)}</span></span></button>`;
const G = {
    wall: l => `<div class="wall">${l.map(ph).join('')}</div>`, title: l => `<div class="pg pt">${l.map(cph).join('')}</div>`, grid: l => `<div class="pg pq">${l.map(ph).join('')}</div>`, frame: l => `<div class="pg pf">${l.map(cph).join('')}</div>`, large: l => `<div class="pg pl">${l.map(cph).join('')}</div>`,
    slide: l => `<div class="pr" tabindex="0" aria-label="옆으로 넘기는 사진">${l.map(cph).join('')}</div><div class="pn">${l.slice(0, 40).map((p, i) => `<button type="button" data-to="${i}" aria-label="${esc(p.title || '사진 ' + (i + 1))}"${i ? '' : ' class="on"'}>${pic(p)}</button>`).join('')}</div>`
};
const inList = (c, h) => db.posts.filter(p => p.board === c.id && (h === c.id || cid(p) === h) && (c.k !== 'wall' || p.img));
let more = 30; const cut = l => l.length > more ? [l.slice(0, more), '<button type="button" class="more" data-more>More</button>'] : [l, ''];
const empty = t => `<div class="empty">${sym('cup')}<p>${t}</p></div>`;
const bodyOf = (c, h) => { const l = inList(c, h); if (!l.length) return empty(c.k === 'wall' ? '아직 사진이 없어요.' : '아직 글이 없어요.'); const [s, m] = cut(l); return (c.k === 'wall' ? G[c.st] || G.wall : L[c.st] || L.web)(s, h) + m; };
const listOf = (c, h) => `<div class="h"><h1>${mix(c.n)}</h1><span>${c.k === 'wall' && db.write ? '<button type="button" class="upl" data-upl>사진 올리기</button>' : ''}<i class="cnt">${inList(c, h).length}</i></span></div>${c.sub ? `<div class="tabs">${[{ id: c.id, n: 'All' }, ...c.sub].map(s => `<a href="#${esc(s.id)}" class="${s.id === h ? 'on' : ''}">${mix(s.n)}</a>`).join('')}<i class="dot"></i></div>` : ''}<div class="pgr"${c.sub ? ` data-i="${idsOf(c).indexOf(h)}"` : ''}><div class="pnl">${bodyOf(c, h)}</div></div>`;
const found = (name, l, extra) => { const [s, m] = cut(l); return `<div class="h"><h1>${name}</h1><span>${extra ? esc(extra) + ' · ' : ''}${l.length}</span></div>${l.length ? L.web(s) + m : empty('찾는 글이 없어요.')}`; };
const seedBtn = () => db.write && !db.boards.length ? `<p class="seed">메뉴가 아직 비어 있어요. <button type="button" class="btn" data-seed>Notice · Log · Story · Gallery 만들기</button></p>` : '';
const V = {
    home: () => {
        const six = words().filter(p => p.board !== 'notice' && !p.hidden && !p.at && !(cat(p.board) || {}).off).slice(0, 6), gl = gals().map(c => [c, inList(c, c.id).slice(0, 8)]).find(x => x[1].length);
        return `<div class="hero"><p class="line">${lineHtml()}</p></div>${seedBtn()}
${D.recent && six.length ? `<section data-s="recent"><div class="h"><h2>Recent</h2><a href="#all">전체 보기</a></div><div class="panes g">${six.map(p => `<a class="pane" href="${esc(href(p))}"><div class="sash">${p.img ? pic(p) : `<div class="none">${esc(sum(p))}</div>`}<div class="cap"><span class="d">${dayS(p.date)}</span><b>${esc(p.title)}</b></div></div></a>`).join('')}</div></section>` : ''}
${D.gallery && gl ? `<section data-s="gallery"><div class="h"><h2>${mix(gl[0].n)}</h2><a href="#${esc(gl[0].id)}">전체 보기</a></div><div class="strip">${gl[1].map(ph).join('')}</div></section>` : ''}`;
    },
    post: p => {
        const l = words().filter(q => q.board === p.board).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.n - a.n), i = l.indexOf(p), n = l[i - 1], o = l[i + 1];
        return `<article class="post"><header><a class="back" href="#${esc(cid(p))}" aria-label="${esc(cname(p))} 목록으로">${ic('l')}<span class="e">${mix(cname(p))}</span></a><h1>${esc(p.title)}</h1><span class="d">${pv(p)} ${dayL(p.date)}</span></header>
${p.img && !p.ai ? `<div class="lead">${pic(p, 'data-full')}</div>` : ''}<div class="tx" id="body"></div>
<div class="end">${symOf(p)}${p.tags ? `<div class="tags">${p.tags.map(t => `<a href="#tag/${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</div>` : ''}</div>
<div class="near">${o ? `<a class="g" href="${esc(href(o))}"><span class="meta">이전 글</span><b>${esc(o.title)}</b></a>` : '<i></i>'}${n ? `<a class="g" href="${esc(href(n))}"><span class="meta">다음 글</span><b>${esc(n.title)}</b></a>` : '<i></i>'}</div></article>`;
    },
    manage: () => {
        const w = db.write, tr = X.D.S.B.trash, open = !!X.D.S.cfg.a.k, off = w ? '' : ' disabled', r = (k, t, a, b, always) => `<div class="r"><span class="k">${k}</span><span>${t}</span><button type="button" class="btn" data-m="${a}"${always ? '' : off}>${b}</button></div>`;
        return `<div class="set"><div class="h"><h1>Setting</h1></div>${seedBtn()}<div class="sheet g">
<label><span class="k">블로그 이름</span><input id="sn" value="${esc(dr.title)}"${off}></label><label><span class="k">첫 문장</span><textarea id="sl" placeholder="${esc(PK.line || '')}"${off}>${esc(dr.sub)}</textarea></label>
<div class="r"><span class="k">메뉴</span><div class="cats" id="bs"></div></div>
${r('음악', `노래 ${(db.site.songs || []).length}곡`, 'bgm', '고치기')}${r('방문자', open ? '누구나 볼 수 있어요' : '비밀번호를 아는 사람만', 'vpw', open ? '비밀번호 걸기' : '바꾸기')}${open ? '' : r('', '비밀번호 없이', 'vopen', '누구나 보게')}
${r('내 비밀번호', '로그인할 때 써요', 'pw', '바꾸기')}${r('글쓰기 토큰', w ? '이 기기에 있어요' : '이 기기에 없어요', 'tk', w ? '바꾸기' : '넣기', 1)}${r('복구 키', '비밀번호를 잊었을 때 써요', 'rk', '보기', 1)}</div>
${tr.length ? `<div class="h th"><h2>Trash</h2><span>${tr.length}</span></div><div class="sheet g">${tr.map(x => `<div class="r"><span class="tr"><b>${esc(x.p.title || (x.p.ph ? '사진' : '제목 없음'))}</b> <span class="d">${dayS(x.p.date)}</span></span><span class="tb2"><button type="button" class="btn" data-m="back" data-id="${esc(x.p.id)}"${off}>되살리기</button><button type="button" class="btn" data-m="gone" data-id="${esc(x.p.id)}"${off}>지우기</button></span></div>`).join('')}</div><p class="hint">30일이 지나면 저절로 지워져요.</p>` : ''}</div>`;
    },
    lock: () => `<div class="lock"><p class="line">${lineHtml()}</p><form id="lf"><input id="lp" type="password" aria-label="비밀번호" placeholder="비밀번호" autocomplete="current-password"><button type="submit" aria-label="들어가기">${ic('go')}</button></form><p style="display:flex;gap:22px;margin-top:-16px;padding-left:22px;font-size:12.5px"><button type="button" data-see="lp" style="min-height:40px">글자 보기</button><button type="button" data-lost style="min-height:40px">비밀번호를 잊었어요</button></p></div>`
};
const drawCats = () => { const x = $('#bs'); if (!x) return; const off = db.write ? '' : ' disabled'; x.innerHTML = dr.boards.map((b, i) => `<div class="${b.off ? 'off' : ''}"><input value="${esc(b.name)}" data-i="${i}" aria-label="메뉴 이름"${off}><span><button type="button" data-up="${i}"${off}>위로</button><button type="button" data-mo="${i}"${off}>더 보기</button></span></div>${(b.sub || []).map((s, j) => `<div class="s"><input value="${esc(s.name)}" data-i="${i}" data-j="${j}" aria-label="하위 이름"${off}><span><button type="button" data-up="${i}" data-j="${j}"${off}>위로</button><button type="button" data-rm="${i}" data-j="${j}"${off}>지우기</button></span></div>`).join('')}`).join('') + `<button type="button" class="btn" data-add${off}>메뉴 더하기</button>`; };

/* ── 부드럽게: 자리는 한 번에 바꾸고, 보이는 것만 transform 으로 미끄러짐 (높이는 안 움직임 = 안 끊김) ── */
const fold = (r, y) => {
    const pair = r.parentElement, div = $('.fold>div', pair), els = [...$$('.in>.row,.pair>.row,.pair.open .fold>div,.find', menu), $(phone() ? '[data-key]' : '.own', menu)].filter(e => e !== div), was = els.map(e => e.getBoundingClientRect().top), r0 = r.getBoundingClientRect().top;
    els.concat(div).forEach(e => { if (e._f) e._f.cancel(); e._f = null; }); clearTimeout(pair._t);
    const move = (e, d) => { if (!calm && Math.abs(d) >= .5) e._f = e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 560, easing: EASE }); };
    if (y) { pair.classList.remove('shut'); pair.offsetHeight; }
    pair.classList.toggle('open', y); if (!y) pair._t = setTimeout(() => pair.classList.add('shut'), 260); r.setAttribute('aria-expanded', y);
    const to = els.map(e => e.getBoundingClientRect().top), d0 = r0 - r.getBoundingClientRect().top; els.forEach((e, i) => move(e, was[i] - to[i])); move(div, d0);
};
/* 하위 카테고리 옆으로 넘기기 (탭 · 손가락) */
const idsOf = c => [c.id, ...c.sub.map(s => s.id)];
const setDot = first => { const t = $('.tabs', main), d = $('.dot', main), a = t && $('.on', t); if (!a || !d) return; if (first) d.style.transition = 'none'; d.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2 - 2}px)`; if (first) { d.offsetHeight; d.style.transition = ''; } if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: a.offsetLeft - (t.clientWidth - a.offsetWidth) / 2, behavior: first || calm ? 'auto' : 'smooth' }); };
document.fonts.addEventListener('loadingdone', () => setDot(true));
const topOf = g => Math.min(scrollY, Math.max(0, g.getBoundingClientRect().top + scrollY - 150)), CUR = '.pnl:not(.gone):not(.next)';
let drag = null;
const slide = (c, h) => {
    const g = $('.pgr', main), cur = $(CUR, g), i1 = idsOf(c).indexOf(h), dir = Math.sign(i1 - +g.dataset.i), W = phone() ? wide() : 56;
    now = { id: h, menu: h }; mark(h); const y0 = scrollY, y1 = topOf(g), flick = !!drag, x0 = new DOMMatrixReadOnly(getComputedStyle(cur).transform).m41;
    $$('.gone', g).forEach(e => e.remove()); cur.getAnimations().forEach(a => a.cancel()); cur.style.transform = '';
    const nx = drag ? drag.el : document.createElement('div'); drag = null; $$('.next', g).forEach(e => e !== nx && e.remove());
    if (!nx.innerHTML) { nx.innerHTML = bodyOf(c, h); X.paint(nx); } nx.className = 'pnl'; nx.style.cssText = ''; cur.classList.add('gone'); cur.style.top = y1 - y0 + 'px'; if (!nx.parentNode) g.append(nx);
    g.dataset.i = i1; g.classList.add('go'); scrollTo(0, y1); last = y1; $$('.tabs a', main).forEach((a, i) => a.classList.toggle('on', i === i1)); setDot(); $('.cnt', main).textContent = inList(c, h).length;
    const k = { duration: calm ? 1 : !dir ? 380 : flick ? 420 : phone() ? 560 : 480, easing: flick ? FLICK : EASE, fill: 'both' }, solid = dir && phone(), kf = (a, b, o1, o2) => [{ transform: `translateX(${a}px)`, opacity: o1 }, { transform: `translateX(${b}px)`, opacity: o2 }];
    cur.animate(kf(x0, -dir * W, 1, solid ? 1 : 0), k); const an = nx.animate(kf(x0 + dir * W, 0, solid ? 1 : 0, 1), k);
    an.finished.then(() => { cur.remove(); an.cancel(); if (!$('.gone', g)) g.classList.remove('go'); }).catch(() => {});
    wire(); if (ds.classList.contains('on')) drawDesign();
};
{
    let t = null; const end = ok => {
        const s = t; t = null; if (!s || !s.ok) return; const cur = $(CUR, s.g), far = Math.abs(s.x) > wide() * .26 || s.v * -s.dir > .32;
        if (ok && s.nx && far) { drag = { el: s.nx }; location.hash = s.id; return; }
        const k = { duration: 360, easing: FLICK }; cur.style.transform = ''; cur.animate([{ transform: `translateX(${s.x}px)` }, { transform: 'none' }], k);
        if (s.nx) { const n = s.nx; n.animate([{ transform: n.style.transform }, { transform: `translateX(${s.dir * wide()}px)` }], { ...k, fill: 'both' }).finished.then(() => { n.remove(); s.g.classList.remove('go'); }).catch(() => {}); }
    };
    main.addEventListener('touchstart', e => { const g = e.target.closest('.pgr'); t = null; if (!g || !g.dataset.i || !phone() || e.touches.length > 1 || e.target.closest('.pr,.pn') || $('.gone,.next', g)) return; const p = e.touches[0]; if (p.clientX < 20) return; t = { g, sx: p.clientX, sy: p.clientY, lx: p.clientX, lt: e.timeStamp, v: 0, x: 0, dir: 0, c: here() }; }, { passive: true });
    main.addEventListener('touchmove', e => {
        if (!t) return; const p = e.touches[0]; let dx = p.clientX - t.sx; const dy = p.clientY - t.sy;
        if (!t.ok) { if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * 1.1) { t = null; return; } if (Math.abs(dx) < 9) return; t.ok = 1; t.sx += dx; dx = 0; t.g.classList.add('go'); }
        if (e.cancelable) e.preventDefault(); const dir = dx < 0 ? 1 : -1, W = wide();
        if (dx && dir !== t.dir) { if (t.nx) t.nx.remove(); t.nx = null; t.dir = dir; t.id = idsOf(t.c)[+t.g.dataset.i + dir]; if (t.id) { const n = t.nx = document.createElement('div'); n.className = 'pnl next'; n.innerHTML = bodyOf(t.c, t.id); n.style.top = scrollY - topOf(t.g) + 'px'; t.g.append(n); X.paint(n); } }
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
addEventListener('scroll', () => { scrollPale(); const y = scrollY; if (!vs.classList.contains('on') && Math.abs(y - last) > 6) { dock.classList.toggle('away', y > last && y > 120 && innerHeight + y < B.scrollHeight - 60); last = y; } }, { passive: true });
const route = () => {
    const [a, b] = X.parts(), n = /^\d+$/.test(b || '') && +b, p = n && db.posts.find(x => x.n === n), c = a !== 'home' && cat(a);
    if (p && !p.ph) { if (a !== p.board) history.replaceState(null, '', href(p)); return { id: p.board + '/' + p.n, menu: cid(p), p, t: p.title, html: () => V.post(p), w: 1 }; }   // 카테고리를 옮긴 글도 번호로 찾음
    if (p) return { id: p.board, menu: cid(p), html: () => listOf(cat(p.board), p.board), w: D.fog, big: p };
    if (c && !n) { const h = c.sub && c.sub.some(s => s.id === a + '/' + b) ? a + '/' + b : a; return { id: h, menu: h, c, t: c.n, html: () => listOf(c, h), w: D.fog }; }
    if (a === 'manage' && db.owner) { if (!dirty) dr = JSON.parse(JSON.stringify({ title: db.site.title || '', sub: db.site.sub || '', boards: db.boards })); return { id: 'manage', html: V.manage, w: D.fog }; }
    if (a === 'lock') return { id: 'lock', html: V.lock, w: 0 };
    if (a === 'all') return { id: 'all', t: 'All', html: () => found('All', words().filter(x => x.board !== 'notice')), w: D.fog };
    if (a === 'tag') return { id: 'tag/' + b, t: '#' + b, html: () => found('Tag', words().filter(x => (x.tags || []).includes(b)), '#' + b), w: D.fog };
    if (a === 'search') { const q = (b || '').toLowerCase(); return { id: 'search/' + b, t: 'Search', html: () => found('Search', words().filter(x => (x.title + ' ' + sum(x) + ' ' + (x.tags || []).join(' ')).toLowerCase().includes(q)), b), w: D.fog }; }
    if (a && a !== 'home' && !/^(login|write|edit|manage)$/.test(a)) return { id: a, html: () => empty(n ? '글을 찾지 못했어요.' : '없는 주소예요.'), w: D.fog };
    return { id: 'home', menu: 'home', html: V.home, w: 0, ask: /^(login|write|edit|manage)$/.test(a) && !(db.owner && (a === 'login' || !db.write)) };
};
async function go() {
    const [a, b] = X.parts(); if ((a === 'write' || a === 'edit') && db.write) { openMenu(false); if (!now.id) { await draw({ id: 'home', menu: 'home', html: V.home, w: 0 }); } return X.write(a === 'edit' ? b : ''); }
    const r = route(); if (r.ask || !r.p && /^(login|write|edit|manage)$/.test(a) && r.id === 'home') history.replaceState(null, '', location.pathname);
    document.title = (r.t ? r.t + ' · ' : '') + (site().title || 'Blog');
    if (r.c && r.c.sub && now.id !== r.id && here() === r.c && $('.pgr', main) && !main.classList.contains('out')) { more = 30; openMenu(false); openView(false); return slide(r.c, r.id); }
    await draw(r); if (r.ask) setTimeout(login, 350); if (r.big) big(inList(cat(r.big.board), r.big.board), r.big);
}
async function draw(r) {
    const me = ++turn, leave = scrollY, same = now.id === r.id; if (!same) more = 30; openMenu(false); openView(false);
    const p = r.p, fly = from && p && p.img && !p.ai ? from : null; if (from && !fly) from.el.remove(); from = null;
    if (now.id && !calm && !same) { main.classList.add('out'); await new Promise(k => setTimeout(k, fly ? 260 : 200)); if (me !== turn) return; }
    const old = here(); if (p && old) seen = [now.id, leave, old.id];
    now = { id: r.id, menu: r.menu || r.id }; cur = p || null; B.classList.add('swap'); B.classList.toggle('locked', r.id === 'lock'); B.classList.toggle('airy', r.id === 'home' || r.id === 'lock');
    main.innerHTML = r.html(); main.classList.toggle('still', same); X.paint(main); setDot(true); main.classList.remove('out');
    scrollTo(0, same ? leave : back && seen[0] === r.id ? seen[1] : 0); back = false; last = scrollY; pale(r.w); scrollPale(); setTimeout(() => B.classList.remove('swap'), 650);
    mark(now.menu); drawDock(p); if (r.id === 'manage') drawCats(); wire(); if (ds.classList.contains('on')) drawDesign(); if (fly) land(fly);
    if (r.id === 'lock') { ashes(true); $('#lf').onsubmit = enterLock; } else if (!B.classList.contains('opening')) ashes(false);
    if (p) { const box = $('#body'); try { const o = await X.D.body(p); if (me === turn) X.mount(box, o.b, o); } catch (e) { if (me === turn) box.innerHTML = note(e.message, 1); } }
}
/* 목록 사진이 글 머리 사진 자리로 */
const land = f => {
    const t = $('.lead img'); if (!t || calm) { f.el.remove(); return; } const b = t.getBoundingClientRect(); t.parentElement.style.opacity = 0;
    f.el.animate([{ left: f.r.left + 'px', top: f.r.top + 'px', width: f.r.width + 'px', height: f.r.height + 'px' }, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' }], { duration: 600, easing: EASE, fill: 'forwards' }).finished.then(async () => { for (let i = 0; i < 15 && !t.naturalWidth; i++) await new Promise(k => setTimeout(k, 100)); t.parentElement.style.opacity = ''; f.el.remove(); });
};
main.addEventListener('click', async e => {
    const q = s => e.target.closest(s), bk = q('.back'), a = q('a'); let x;
    if (bk && cur) { if (seen[0] && cur.board === seen[2]) { e.preventDefault(); back = true; location.hash = seen[0]; return; } back = true; }
    if (a && !calm) {
        const im = $('img[data-pic]', a), pane = a.classList.contains('pane');
        if (im && im.src && !pane) { const r = im.getBoundingClientRect(), el = new Image(); el.src = im.src; el.className = 'fly'; el.alt = ''; Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); B.append(el); if (from) from.el.remove(); from = { el, r }; }
        if (pane) { e.preventDefault(); a.classList.add('open'); setTimeout(() => { location.hash = a.hash; }, 340); }
    }
    if (x = q('.ph')) { const p = db.posts.find(y => y.n === +x.dataset.n); if (p) return big(inList(cat(p.board), now.id === cid(p) ? now.id : p.board), p); }
    if (q('[data-more]')) { more += 30; const c = here(), g = $('.pgr', main); if (c && g) { const pn = $(CUR, g); pn.innerHTML = bodyOf(c, now.id); X.paint(pn); wire(); } else draw(route()); return; }
    if (q('[data-upl]')) return upload();
    if (x = q('[data-seed]')) { x.disabled = true; say('만드는 중이에요', 1); return change((A, B) => { if (!B.boards.length) B.boards = JSON.parse(JSON.stringify(SEED)); }, '메뉴를 만들었어요').then(() => { if (now.id === 'manage') { dr = null; } go(); }); }
    if (now.id !== 'manage') return;
    if (x = q('[data-m]')) { const m = x.dataset.m; if (m === 'bgm') return openBgm(true); try { const O = await X.own(), t = await O.act(m, x.dataset.id, () => { x.disabled = true; say('잠깐만 기다려 주세요', 1); }); $('#say').classList.remove('on'); if (t) { say(t); sync(); draw(route()); } x.disabled = false; } catch (er) { x.disabled = false; oops(er); } return; }
    const bs = dr.boards, d = (q('button') || {}).dataset || {}, inSub = 'j' in d, j = +d.j;
    if ('up' in d) { const l = inSub ? bs[+d.up].sub : bs, i = inSub ? j : +d.up; if (i) { l.splice(i - 1, 0, l.splice(i, 1)[0]); touched(1); } return; }
    if ('rm' in d) { const b = bs[+d.rm], s = b.sub[j]; if (db.posts.some(p => p.board === b.id && p.sub === s.id)) return UI.say('글이 있는 하위 메뉴는 지울 수 없어요.\n글을 먼저 옮겨 주세요.'); b.sub.splice(j, 1); return touched(1); }
    if ('mo' in d) {
        const b = bs[+d.mo], c = await UI.ask({ title: b.name, choices: [['off', b.off ? '메뉴에 보이기' : '메뉴에서 숨기기'], ['sub', '하위 메뉴 더하기'], ['del', '지우기']] }); if (!c) return;
        if (c === 'off') b.off = b.off ? 0 : 1;
        if (c === 'sub') { const n = await named('하위 메뉴', (b.sub || []).map(s => s.id)); if (!n) return; b.sub = (b.sub || []).concat(n); }
        if (c === 'del') { if (db.posts.some(p => p.board === b.id)) return UI.say('글이 있는 메뉴는 지울 수 없어요.\n글을 먼저 옮기거나 지워 주세요.'); bs.splice(bs.indexOf(b), 1); }
        return touched(1);
    }
    if ('add' in d) { const k = await UI.ask({ title: '어떤 메뉴를 만들까요?', choices: [['', '글'], ['gal', '사진']].map(y => [y[0] || 'post', y[1]]) }); if (!k) return; const n = await named('새 메뉴', bs.map(b => b.id)); if (!n) return; bs.push(k === 'gal' ? { ...n, k: 'gal' } : n); touched(1); }
});
/* 이름에서 주소를 만들고, 한글 이름이면 물어봄 */
async function named(title, used) {
    const r = await UI.ask({ title, fields: [{ label: '이름', ph: '예: Diary' }], ok: '만들기' }); if (!r || !r[0].trim()) return null; const name = r[0].trim(), good = i => X.okBoard(i) && !used.includes(i); let id = name.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 20);
    if (!good(id)) { const q = await UI.ask({ title: '주소에 쓸 영어 이름', msg: '소문자 영어로 적어 주세요.', fields: [{ ph: '예: diary', raw: 1 }], ok: '만들기' }); if (!q) return null; id = q[0].trim().toLowerCase(); if (!good(id)) { UI.say('쓸 수 없거나 이미 있는 영어 이름이에요'); return null; } }
    return { id, name };
}
/* 설정: 고치면 화면 먼저, 저장은 잠시 모았다가 */
let sT; const guard = e => { e.preventDefault(); e.returnValue = ''; };
const touched = again => { if (!dirty) addEventListener('beforeunload', guard); dirty++; if (again) drawCats(); sync(); clearTimeout(sT); sT = setTimeout(saveSite, 1200); };
async function saveSite() {
    const at = dirty, v = JSON.parse(JSON.stringify(dr)), had = db.boards.map(b => b.id); say('저장하는 중이에요', 1);
    try {
        await X.D.change((A, B) => { const all = A.posts.concat(B.posts), extra = B.boards.filter(x => !v.boards.some(b => b.id === x.id) && (!had.includes(x.id) || all.some(p => p.board === x.id))); B.site.title = v.title.trim(); B.site.sub = v.sub.replace(/\s+$/, ''); B.boards = v.boards.map(b => ({ ...B.boards.find(x => x.id === b.id), ...b, name: b.name.trim() || b.id })).concat(extra); });
        if (dirty === at) { dirty = 0; removeEventListener('beforeunload', guard); sync(); say('저장했어요'); } else { clearTimeout(sT); sT = setTimeout(saveSite, 600); }
    } catch (e) { oops(e); }
}
main.addEventListener('input', e => { const t = e.target; if (now.id !== 'manage' || !dr) return; if (t.id === 'sn') dr.title = t.value; else if (t.id === 'sl') dr.sub = t.value; else if ('i' in t.dataset) { const b = dr.boards[+t.dataset.i]; ('j' in t.dataset ? b.sub[+t.dataset.j] : b).name = t.value; } else return; touched(); });
const change = async (fn, done) => { try { await X.D.change(fn); sync(); if (done) say(done); return true; } catch (e) { oops(e); return false; } };

/* ── 사진 올리기 · 크게 보기 ── */
const pick = (accept, multi) => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!multi; i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); });
async function upload() {
    const h = now.id, c = here(), fs = await pick('image/*', 1); if (!fs.length || !c) return;
    try {
        const size = []; for (const f of fs) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('사진을 읽지 못했어요'); }); size.push([b.width, b.height]); if (b.close) b.close(); }
        const refs = await X.D.upload(fs, (i, n) => say(`사진 올리는 중 ${i}/${n}`, 1)); say('목록에 넣는 중이에요', 1);
        await X.D.addPhotos(refs.map((ref, i) => ({ ref, w: size[i][0], h: size[i][1] })).reverse(), c.id, h.split('/')[1] || '', `${TODAY.getFullYear()}-${pad(TODAY.getMonth() + 1)}-${pad(TODAY.getDate())}`); sync(); say(`사진 ${fs.length}장을 올렸어요`); if (now.id === h) draw(route());
    } catch (e) { oops(e); }
}
let bigL = [], bigI = 0;
const big = async (l, p) => {
    bigL = l; bigI = Math.max(0, l.indexOf(p)); p = l[bigI]; if (!p) return; const at = p.n;
    dlg.innerHTML = `<img alt="${esc(p.title)}"${p.w ? ` style="aspect-ratio:${+p.w}/${+p.h}" width="${+p.w}"` : ''}><button class="x" type="button" data-b="x" aria-label="닫기">${ic('x')}</button><div class="cap g">${p.title ? `<span class="t">${esc(p.title)}</span>` : ''}<span class="d">${dayS(p.date)}</span><span class="bs">${l.length > 1 ? `<button type="button" data-b="l" aria-label="앞 사진">${ic('l')}</button><button type="button" data-b="r" aria-label="다음 사진">${ic('r')}</button>` : ''}${db.write ? `<button type="button" data-b="pen" aria-label="이름 고치기">${ic('pen')}</button><button type="button" data-b="bin" aria-label="사진 지우기">${ic('bin')}</button>` : ''}</span></div>`;
    if (!dlg.open) dlg.showModal(); const im = $('img', dlg); for (const s of [1, 0]) try { const u = await X.D.pic(p.img, s); if (bigL[bigI] && bigL[bigI].n === at && im.isConnected) im.src = u; } catch (e) {}
};
const step = k => big(bigL, bigL[(bigI + k + bigL.length) % bigL.length]);
dlg.onclick = async e => {
    const t = e.target.closest('[data-b]'), b = t && t.dataset.b, p = bigL[bigI]; if (b === 'l') return step(-1); if (b === 'r') return step(1); if (!b && e.target !== dlg) return; dlg.close();
    if (b === 'pen') { const v = await UI.ask({ title: '사진 이름', fields: [{ value: p.title || '' }], ok: '저장' }); if (v) { try { await X.D.rename(p.id, v[0].trim()); sync(); draw(route()); say('저장했어요'); } catch (er) { oops(er); } } }
    if (b === 'bin' && await UI.yes('이 사진을 지울까요?\n휴지통에서 30일 동안 되살릴 수 있어요', { danger: 1, ok: '지우기' })) { say('지우는 중이에요', 1); try { await X.D.remove(p.id); sync(); draw(route()); say('휴지통으로 옮겼어요'); } catch (er) { oops(er); } }
};
dlg.onkeydown = e => { if (!bigL.length || !$('.cap', dlg)) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };

/* ── 로그인 · 로그아웃 · 잠깐 잠그기 ── */
const shake = i => { i.select(); if (!calm) i.parentElement.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: 'ease-out' }); };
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

/* ── 글 화면 단추 · 보기 설정 (본문만 · 이 기기에 기억) ── */
let vo = { f: 'ko', s: 1, l: 1, ...kept('view') };
const VO = { f: [['ko', '고운바탕'], ['sans', '프리텐다드']], s: [[0, '작게'], [1, '보통'], [2, '크게']], l: [[0, '좁게'], [1, '보통'], [2, '넓게']] };
const useView = () => {
    const r = document.documentElement.style, k = vo.f === 'sans'; r.setProperty('--read', `var(--${k ? 'sans' : 'ko'})`); r.setProperty('--fs', [14, 15.5, 17.5][vo.s] - (k ? .5 : 0) + 'px'); r.setProperty('--lh', [1.8, 2.05, 2.35][vo.l]); keep('view', vo);
    vs.innerHTML = [['f', '본문 글꼴'], ['s', '크기'], ['l', '줄 간격']].map(([k, n]) => `<div><span>${n}</span><span class="o">${VO[k].map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${vo[k] === v}"${v === 'sans' ? ' style="font-family:var(--sans)"' : ''}>${t}</button>`).join('')}</span></div>`).join('');
    $$('#body iframe').forEach(f => { const cs = getComputedStyle($('#body')), b = f.contentDocument && f.contentDocument.body; if (b && f.fit) { Object.assign(b.style, { fontFamily: cs.fontFamily, fontSize: cs.fontSize, lineHeight: vo.l === undefined ? '' : [1.8, 2.05, 2.35][vo.l] }); f.fit(); } });
};
const openView = y => { vs.classList.toggle('on', y); vs.inert = !y; const a = $('.aa', dock); if (a) a.setAttribute('aria-expanded', y); };
vs.onclick = e => { const b = e.target.closest('button'); if (!b) return; const { k, v } = b.dataset; vo[k] = k === 'f' ? v : +v; useView(); $(`[data-k="${k}"][data-v="${v}"]`, vs).focus({ preventScroll: true }); };
const drawDock = p => { dock.className = 'g'; dock.hidden = !p; if (p) dock.innerHTML = `<button class="aa" type="button" data-a="fs" aria-label="보기 설정" aria-expanded="false">Aa</button>${db.write ? `<a href="#edit/${esc(p.id)}" aria-label="글 고치기">${ic('pen')}</a><button type="button" data-a="bin" aria-label="글 지우기">${ic('bin')}</button>` : ''}<button type="button" data-a="up" aria-label="맨 위로">${ic('up')}</button>`; };
dock.addEventListener('click', async e => {
    const b = e.target.closest('button'), a = b && b.dataset.a, p = cur; if (a === 'fs') openView(!vs.classList.contains('on')); if (a === 'up') scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    if (a === 'bin' && await UI.yes('이 글을 지울까요?\n휴지통에서 30일 동안 되살릴 수 있어요', { danger: 1, ok: '지우기' })) { say('지우는 중이에요', 1); try { await X.D.remove(p.id); sync(); say('휴지통으로 옮겼어요'); location.hash = cid(p); } catch (er) { oops(er); } }
});
/* 넘기는 사진 (Slide) */
const wire = () => {
    const g = $(CUR, main), pr = g && $('.pr', g); if (!pr) return; const bs = $$('.pn button', g), kids = $$('.ph', pr);
    pr.onscroll = () => { const x = pr.scrollLeft, e = x + pr.clientWidth >= pr.scrollWidth - 4; let n = 0; kids.forEach((k, i) => { if (k.offsetLeft - kids[0].offsetLeft - 60 <= x) n = i; }); if (e) n = kids.length - 1; bs.forEach((b, i) => b.classList.toggle('on', i === n)); };
    $('.pn', g).onclick = e => { const b = e.target.closest('button'); if (b) pr.scrollTo({ left: kids[+b.dataset.to].offsetLeft - kids[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' }); };
};

/* ── 음악 ── */
const au = new Audio(); let song = 0, playing = false, quiet = '', loading = 0; au.preload = 'auto';
const songs = () => db && db.site.songs || [], mmss = s => (s / 60 | 0) + ':' + pad(s % 60 | 0);
const hush = () => { if (quiet) return quiet; const n = 800, b = new DataView(new ArrayBuffer(44 + n)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); return quiet = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };   // 아이폰: 누른 순간에 소리를 켜 둬야 받은 뒤에 틀 수 있음
async function play(i) {
    const l = songs(); if (!l.length) return; i = (i + l.length) % l.length; const me = ++loading, s = l[i];
    if (au._f === s.f) { playing = true; au.play().catch(() => { playing = false; drawBgm(); }); return drawBgm(); }
    song = i; playing = true; au._f = ''; au.src = hush(); au.play().catch(() => {}); drawBgm();
    try { const u = await X.D.pic(s.f); if (me !== loading) return; au.src = u; au._f = s.f; await au.play(); } catch (e) { if (me !== loading) return; playing = false; au._f = ''; say(e.name === 'NotAllowedError' ? '한 번 더 눌러 주세요' : '노래를 틀지 못했어요'); drawBgm(); }
}
const stop = () => { loading++; playing = false; au.pause(); drawBgm(); };
au.onended = () => { if (au._f) { au._f = ''; play(song + 1); } }; au.onpause = () => { if (playing && au._f && !au.ended) { playing = false; drawBgm(); } };
const drawBgm = () => {
    const l = songs(), s = l[song = Math.min(song, Math.max(0, l.length - 1))]; bb.hidden = !l.length && !(db && db.write); bb.classList.toggle('play', playing); $('.nm', bb).textContent = s ? s.t : '';
    bp.innerHTML = `${s ? `<p class="bt">${esc(s.t)}</p><input type="range" min="0" max="1000" value="0" aria-label="듣는 자리"><div class="tm"><span>0:00</span><span></span></div>
<div class="bc"><button type="button" data-m="b" aria-label="앞 노래">${ic('prev')}</button><button type="button" data-m="p" class="pp" aria-label="${playing ? '멈추기' : '듣기'}">${ic(playing ? 'stop' : 'play')}</button><button type="button" data-m="n" aria-label="다음 노래">${ic('next')}</button></div>` : '<p class="bt">아직 노래가 없어요</p>'}
<div class="bl">${l.map((x, i) => `<div class="${i === song ? 'on' : ''}"><button type="button" data-s="${i}"><span>${esc(x.t)}</span></button>${db.write ? `<button type="button" class="mo2" data-e="${i}" aria-label="${esc(x.t)} 고치기">${ic('pen')}</button>` : ''}</div>`).join('')}${db && db.write ? '<button type="button" data-m="add" class="ad">노래 넣기</button>' : ''}</div>`; prog();
};
const prog = () => { const r = $('input', bp); if (!r) return; const l = au._f && isFinite(au.duration) ? au.duration : 0, s = l ? au.currentTime : 0, k = l ? s / l : 0; if (!r.matches(':active')) r.value = k * 1000; r.style.setProperty('--p', k * 100 + '%'); const t = $$('.tm span', bp); t[0].textContent = mmss(s); t[1].textContent = l ? mmss(l) : ''; };
au.ontimeupdate = () => { if (bp.classList.contains('on')) prog(); };
const openBgm = y => { bp.classList.toggle('on', y); bp.inert = !y; bb.setAttribute('aria-expanded', y); if (y) { drawBgm(); if (songs()[song]) X.D.pic(songs()[song].f).catch(() => {}); } };
bb.onclick = () => openBgm(!bp.classList.contains('on'));
bp.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const m = b.dataset.m;
    if (b.dataset.s) return play(+b.dataset.s); if (m === 'p') return playing ? stop() : play(song); if (m === 'n') return play(song + 1); if (m === 'b') { if (au.currentTime > 3) au.currentTime = 0; else play(song - 1); return; }
    if (b.dataset.e) {
        const s = songs()[+b.dataset.e], c = await UI.ask({ title: s.t, choices: [['name', '이름 고치기'], ['up', '위로 올리기'], ['del', '빼기']] }); if (!c) return; let n;
        if (c === 'name') { n = await UI.ask({ title: '노래 이름', fields: [{ value: s.t }], ok: '저장' }); if (!n || !n[0].trim()) return; }
        await change((A, B) => { const l = B.site.songs || [], i = l.findIndex(x => x.f === s.f); if (i < 0) return; if (n) l[i].t = n[0].trim(); if (c === 'up' && i) l.splice(i - 1, 0, l.splice(i, 1)[0]); if (c === 'del') l.splice(i, 1); }, '저장했어요'); if (c === 'del' && au._f === s.f) { stop(); au._f = ''; } return;
    }
    if (m === 'add') { const fs = await pick('audio/*,.mp3,.m4a', 1); if (!fs.length) return; try { const add = []; for (const f of fs) { say(`노래 올리는 중 ${add.length + 1}/${fs.length}`, 1); add.push({ t: f.name.replace(/\.\w+$/, '').slice(0, 80), f: await X.D.sound(f) }); } await change((A, B) => { B.site.songs = (B.site.songs || []).concat(add); }, '노래를 넣었어요'); } catch (er) { oops(er); } }
};
bp.addEventListener('change', e => { if (e.target.type === 'range' && au._f && au.duration) { au.currentTime = e.target.value / 1000 * au.duration; prog(); } });

/* ── 디자인 (지금 보는 화면이 바로 바뀜 · 저장하면 방문자에게도) ── */
const BG = [['win', '창'], ['daisy', '들판'], ['curtain', '커튼'], ['bench', '벽']], PT = [['#e3b73c', '유자'], ['#7fa9c9', '하늘'], ['#93ad7e', '잎'], ['#ab9ac6', '라일락'], ['#d99ba4', '장미']], GL = [['.40', '맑게'], ['.56', '보통'], ['.80', '하얗게']], SK = PK.kinds || {};
const URLS = {}, img = k => URLS[k] = URLS[k] || (PK.img[k] ? X.D.artUrl(PK.img[k]) : Promise.resolve(''));
const setBg = (q, u) => { const e = $(q, view), v = u ? `url("${u}")` : ''; if (e.style.backgroundImage === v) return; if (e.style.backgroundImage && !calm) { const o = e.cloneNode(), op = +getComputedStyle(e).opacity; e.after(o); o.style.opacity = op; o.animate([{ opacity: op }, { opacity: 0 }], { duration: 800, easing: 'ease-in-out', fill: 'both' }).finished.then(() => o.remove()); } e.style.backgroundImage = v; };
let bgK = '', bgN = 0;
async function useBg() {
    const s = phone() ? 'm' : 'w', k = D.bg === 'win' ? 'win-' + s : D.bg; if (k === bgK) return; bgK = k; const me = ++bgN;
    try {
        const ash = img('ash-' + s); let a, b;
        if (D.bg === 'my' || /^pic:/.test(D.bg)) { const m = my && D.bg === 'my' ? my : await blur(await X.D.pic(D.bg), 0); a = m[0]; b = m[1]; } else [b, a] = [await img('pale-' + (D.bg === 'win' ? s : D.bg)), await img(D.bg === 'win' ? 'win-' + s : D.bg)];
        if (me !== bgN) return; setBg('.pale', b); setBg('.win', a); setBg('.ash', await ash);
    } catch (e) { console.warn(e); }
    view.classList.add('ok');
}
const useDesign = () => { const r = document.documentElement.style; r.setProperty('--glass', `rgba(255,255,255,${GL[D.glass][0]})`); r.setProperty('--yolk', PT[D.pt][0]); useBg(); };
/* 내 사진 → [배경, 아주 흐린 것] */
async function blur(src, file) {
    const m = new Image(); m.src = src; await m.decode().catch(() => { throw new Error('이 사진은 못 열어요'); }); const s = document.createElement('canvas'); s.width = s.height = 24; const z = s.getContext('2d'); z.drawImage(m, 0, 0, 24, 24); z.fillStyle = 'rgba(253,252,249,.77)'; z.fillRect(0, 0, 24, 24);
    const u = document.createElement('canvas'); u.width = u.height = 320; const w = u.getContext('2d'); w.imageSmoothingQuality = 'high'; w.drawImage(s, 0, 0, 320, 320); return [src, u.toDataURL('image/jpeg', .8), file];
}
const sw = (k, n) => `<button type="button" class="sw" role="switch" aria-checked="${!!D[k]}" data-t="${k}"><span>${n}</span><i></i></button>`, isMy = () => D.bg === 'my' || /^pic:/.test(D.bg);
const drawDesign = () => {
    const c = here(), id = (c ? c.id : now.id) + (my ? 1 : 0), same = ds._k === id, y = same && $('.db', ds) ? $('.db', ds).scrollTop : 0, F = c && (c.k === 'wall' ? G : L); ds._k = id;
    const htm = `<header><h2>Design</h2><button type="button" data-d="x" aria-label="닫기">${ic('x')}</button></header><div class="dn">${cats.filter(q => !q.off).map(q => `<a href="#${q.id === 'home' ? '' : esc(q.id)}" class="${q.id === now.id || q === c ? 'on' : ''}">${mix(q.n)}</a>`).join('')}</div>
<div class="db">${c ? `<h3>${mix(c.n)} 모양</h3><div class="ks">${Object.keys(F).map(k => `<button type="button" data-k="${k}" aria-pressed="${c.st === k}"><svg viewBox="0 0 38 31" aria-hidden="true">${(SK[k] || [])[1] || ''}</svg>${(SK[k] || [k])[0]}</button>`).join('')}</div>` : ''}${now.id === 'home' ? `<h3>첫 화면</h3>${sw('scene', '재가 꽃잎이 되는 첫 장면')}${sw('recent', '최근 글')}${sw('gallery', '사진')}` : ''}
<h3>배경 사진</h3><div class="bk">${BG.map(([k, n]) => `<button type="button" data-g="${k}" aria-pressed="${D.bg === k}"><i data-art="${k === 'win' ? 'win-m' : k}"></i>${n}</button>`).join('')}<label class="${isMy() ? 'on' : ''}"><input type="file" accept="image/*"><i${my ? ` style="background-image:url(${my[0]})"` : ''}>${my ? '' : ic('plus')}</i>내 사진</label></div>
<h3>배경 흐리기</h3><input type="range" min="60" max="100" value="${D.fog * 100}" aria-label="배경 흐리기" style="--p:${(D.fog * 100 - 60) * 2.5}%"><h3>유리</h3><div class="ps">${GL.map(([, n], i) => `<button type="button" data-l="${i}" aria-pressed="${D.glass === i}">${n}</button>`).join('')}</div>
<h3>포인트 색</h3><div class="cs">${PT.map(([v, n], i) => `<button type="button" data-p="${i}" aria-pressed="${D.pt === i}" aria-label="${n}" style="--c:${v}"></button>`).join('')}</div></div><footer><button type="button" data-d="r">처음 모양으로</button><button type="button" data-d="s" class="btn">저장</button></footer>`;
    if (!same || !ds.firstChild) { ds.innerHTML = htm; $('.db', ds).scrollTop = y; $$('[data-art]', ds).forEach(i => img(i.dataset.art).then(u => { if (u) i.style.backgroundImage = `url("${u}")`; }).catch(() => {})); return; }
    const t = document.createElement('div'); t.innerHTML = htm; const q = 'button,label,a', o = $$(q, ds); $$(q, t).forEach((n, i) => { if (o[i]) ['aria-pressed', 'aria-checked', 'class'].forEach(k => n.hasAttribute(k) && o[i].setAttribute(k, n.getAttribute(k))); });   // 판은 그대로 두고 눌린 표시만 → 스위치가 미끄러짐
    const r = $('input[type=range]', ds); if (+r.value !== Math.round(D.fog * 100)) { r.value = D.fog * 100; r.style.setProperty('--p', (D.fog * 100 - 60) * 2.5 + '%'); }
};
const again = (w, s) => {
    const y = scrollY, c = here(); useDesign(); main.classList.add('still');
    if (now.id === 'home' && w !== 'look') { main.innerHTML = V.home(); X.paint(main); const e = s && D[s] && $(`[data-s="${s}"]`, main); if (e && !calm) e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: FLICK }); }
    else if (c && w !== 'look') { if (c.sub) slide(c, now.id); else { const g = $('.pgr', main); g.innerHTML = `<div class="pnl">${bodyOf(c, now.id)}</div>`; X.paint(g); if (!calm) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' }); wire(); } }
    if (w !== 'kind') scrollTo(0, y); if (now.id !== 'home') pale(cur ? 1 : D.fog); scrollPale(); drawDesign();
};
let saved = ''; const snap = () => JSON.stringify([D, ST]), restyle = () => cats.forEach(c => { const b = db.boards.find(x => x.id === c.id); if (b) c.st = ST[c.id] || b.st || (c.k === 'wall' ? 'wall' : 'web'); });
const openDesign = (y, ok) => { if (!y && !ds.classList.contains('on')) return; if (y) { saved = snap(); drawDesign(); } ds.classList.toggle('on', y); ds.inert = !y; B.classList.toggle('dsg', y); if (!y && !ok && snap() !== saved) { [D, ST] = JSON.parse(saved); restyle(); again(); say('저장하지 않아서 전으로 되돌렸어요'); } };
ds.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const { k, g, l, p, t, d } = b.dataset, c = here();
    if (k) { ST[c.id] = k; c.st = k; } if (g) D.bg = g; if (l) D.glass = +l; if (p) D.pt = +p; if (t) D[t] = D[t] ? 0 : 1;
    if (d === 'x') return openDesign(false);
    if (d === 's') {
        b.disabled = true; say('저장하는 중이에요', 1);
        try { if (D.bg === 'my') { const [r] = await X.D.upload([my[2]]); D.bg = r; bgK = r; } const look = { ...D }, st = { ...ST }; await X.D.change((A, B) => { B.site.look = look; for (const x of B.boards) if (st[x.id]) x.st = st[x.id]; }); openDesign(false, true); sync(); say('저장했어요'); } catch (er) { oops(er); } b.disabled = false; return;
    }
    if (d === 'r') { D = { ...D0 }; ST = Object.fromEntries(cats.filter(x => x.k).map(x => [x.id, (SEED.find(y => y.id === x.id) || {}).st || (x.k === 'wall' ? 'wall' : 'web')])); restyle(); }
    again(k ? 'kind' : t || d === 'r' ? '' : 'look', t);
});
ds.addEventListener('input', e => { if (e.target.type !== 'range') return; D.fog = e.target.value / 100; e.target.style.setProperty('--p', (e.target.value - 60) * 2.5 + '%'); if (now.id !== 'home' && !cur) pale(D.fog); else scrollPale(); });
ds.addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; if (!f) return; try { my = await blur(URL.createObjectURL(f), f); D.bg = 'my'; bgK = ''; again('look'); } catch (er) { say(er.message); } });

/* ── 닫기 ── */
addEventListener('pointerdown', e => { if (vs.classList.contains('on') && !e.target.closest('#vs,#dock')) openView(false); if (bp.classList.contains('on') && !e.target.closest('#bp,#bb,[data-m=bgm],.cv-ask')) openBgm(false); });
addEventListener('keydown', e => { if (e.key !== 'Escape' || $('.cv-ask')) return; openView(false); openBgm(false); if (!dlg.open) openDesign(false); if (B.classList.contains('menu')) { openMenu(false); $('#mbtn').focus(); } });

/* ── 재 → 꽃잎 ── */
const cv = $('#fall'), cx = cv.getContext('2d'); let bits = [], raf = 0, mode = 'ash', white = 0;
const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); };
addEventListener('resize', () => { size(); useBg(); setDot(true); menu.inert = phone() && !B.classList.contains('menu'); });
const mk = top => ({ x: Math.random() * innerWidth, y: top ? -20 - Math.random() * 200 : Math.random() * innerHeight, r: 1.2 + Math.random() * 2.6, v: .22 + Math.random() * .5, a: Math.random() * 6.3, w: .004 + Math.random() * .012, s: Math.random() * 6.3, p: Math.random() < .34 });
const tick = () => {
    raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); if (mode === 'petal') white = Math.min(1, white + .02);
    bits = bits.filter(b => {
        b.s += b.w; b.a += b.w * 1.3; b.y += b.v * (mode === 'petal' ? 2.3 : 1); b.x += Math.sin(b.s) * .45;
        if (b.y > innerHeight + 20) { if (mode === 'petal') return false; Object.assign(b, mk(true)); }
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a);
        if (b.p) { const k = b.r * (.7 + white * 2.1), q = .35 + .65 * Math.abs(Math.cos(b.s * 1.7)); cx.scale(1, q); cx.fillStyle = `rgba(${196 + white * 59 | 0},${190 + white * 65 | 0},${182 + white * 70 | 0},${.62 + white * .33})`; cx.shadowColor = 'rgba(120,100,60,' + white * .28 + ')'; cx.shadowBlur = white * 7; cx.beginPath(); cx.moveTo(-k * 1.5, 0); cx.bezierCurveTo(-k * .7, -k * 1.15, k * 1.1, -k * 1.1, k * 1.5, 0); cx.bezierCurveTo(k * 1.1, k * 1.1, -k * .7, k * 1.15, -k * 1.5, 0); cx.fill(); }
        else { b.o = mode === 'petal' ? Math.max(0, (b.o || .5) - .012) : .5; cx.fillStyle = `rgba(214,208,200,${b.o})`; cx.beginPath(); cx.ellipse(0, 0, b.r * .8, b.r * .45, 0, 0, 6.3); cx.fill(); }
        cx.restore(); return true;
    });
    if (bits.length) raf = requestAnimationFrame(tick);
};
const settle = () => { mode = 'petal'; };
const ashes = y => { if (calm) return; if (y) { mode = 'ash'; white = 0; bits = Array.from({ length: phone() ? 46 : 80 }, () => mk()); raf = raf || requestAnimationFrame(tick); } else if (mode === 'ash') settle(); };

/* ── 시작 ── */
useView(); size(); if (phone()) menu.inert = true; let first = true;
const playScene = () => { ashes(true); let done = 0; const evs = ['pointerdown', 'wheel', 'keydown'], open = () => { if (done++) return; B.classList.remove('opening'); settle(); evs.forEach(e => removeEventListener(e, open)); }; setTimeout(open, calm ? 0 : 2900); evs.forEach(e => addEventListener(e, open, { passive: true })); };
return {
    sync, say, last: () => { const c = here(); return c ? now.id : cur ? cid(cur) : ''; },
    go: async () => { if (!first) return go(); first = false; const s = D.scene && /^#?(home)?$/.test(location.hash) && PK.css; if (!s) B.classList.remove('opening'); await go(); if (s) playScene(); }
};
}
