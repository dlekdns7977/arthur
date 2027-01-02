/* Setting 화면: Menu(카테고리) · Blog(이름 · 첫 문장 · 아이콘) · Character(cast.js) · Key(비밀번호 · 토큰) · Trash
   고치면 화면 먼저 바뀌고 저장은 뒤에서 (data.js quick) */
import { esc, $, $$, kept, ic, mix, pushed, pan, head, seg, sw, drag, tops, slip, pickFile, sending, unfold, rng, fillR } from './kit.js?v=115';
import * as EX from './sample.js?v=115';
import { people } from './cast.js?v=115';
import { rim, face, people as folks } from '../engine/bub.js?v=115';
export const SEED = [{ id: 'notice', name: 'Notice', st: 'list' }, { id: 'profile', name: 'Profile', k: 'htm' }, { id: 'log', name: 'Log', st: 'web' }, { id: 'story', name: 'Story', st: 'web', sub: [{ id: 'long', name: 'Long' }, { id: 'short', name: 'Short' }] }, { id: 'gallery', name: 'Gallery', k: 'gal', st: 'wall' }];
const TABS = [['menu', 'Menu'], ['blog', 'Blog'], ['cast', 'Character'], ['key', 'Key'], ['trash', 'Trash']];

export function setting(H) {
const D = H.X.D, main = H.main; let op = '', sel = 'menu', iconU = '';
const bs = () => H.db().boards, find = id => bs().find(b => b.id === id), num = (b, s) => H.db().posts.filter(p => p.board === b.id && (!s || p.sub === s.id)).length, gal = b => b.k === 'gal', off = () => H.db().write ? '' : ' disabled';
/* 얼굴 동그라미: 여기서 바꾸면 그 종류(스레드 · 채팅) 전부 */
const FC = { th: 'Thread', im: 'Chat' }, fcOf = k => (H.db().site.face || {})[k] || {}, fcTo = (k, o) => run((A, B) => { const f = B.site.face = { ...B.site.face }, v = { ...f[k], ...o }; if (!v.n) delete v.n; if (v.s === 36) delete v.s; if (Object.keys(v).length) f[k] = v; else delete f[k]; if (!Object.keys(f).length) delete B.site.face; }, 'fc' + k);
const fcRow = k => { if (!FC[k]) return ''; const f = fcOf(k), s = f.s || 36; return `<div class="fcv ${k}" data-k2="${k}"><p class="lb">얼굴 동그라미 <span class="d">· ${FC[k]} 전부에 같이 바뀌어요</span></p><div class="fcp">${folks().filter(p => p.b).slice(0, 2).map(p => face(p.n)).join('')}</div>${sw('fcn', '테두리 원', f.n)}${rng('fcs', '크기', s, 24, 72, 1, s + 'px')}</div>`; };
const run = (fn, key) => { try { D.quick(fn, key); H.sync(); return true; } catch (e) { H.oops(e); return false; } };
const edit = (id, fn, key) => run((A, B) => { const [x, y] = id.split('/'), b = B.boards.find(z => z.id === x), s = y && b && (b.sub || []).find(z => z.id === y); if (y ? s : b) fn(y ? s : b); }, key);
const redo = fn => { const x = $('#bs'), was = x && tops(x, '[data-id]'); if (fn() === false) return; if (x) { paint(); slip($('#bs'), '[data-id]', was); } };

/* ── Menu ── */
// 누가 보는지: 공개 · 잠금 · 비공개 · 숨김 (진짜로 잠그는 일은 data.js settle)
const WD = { '': ['공개', 'eye', '모두에게 보여요'], lock: ['잠금', 'lock', '메뉴에 이름은 보이고, 비밀번호를 넣어야 들어가요'], own: ['비공개', 'me', '나한테만 보여요'], off: ['숨김', 'eyex', '나한테도 안 보여요. 여기서만 다시 켤 수 있어요'] }, wd = x => x.off ? 'off' : x.v || '', wdL = id => Object.keys(WD).filter(k => id !== 'notice' || k !== 'lock');
const setWd = async (id, k) => {
    const [b, s] = id.split('/'), x = s ? find(b).sub.find(y => y.id === s) : find(b), was = wd(x); let pw = ''; if (k === was && k !== 'lock') return;
    if (!k && num(find(b), s && x) && !await UI.yes(`${x.name} 안에 있는 글이 모두에게 보여요. 공개할까요?`, { ok: '공개하기' })) return;
    if (k === 'lock' && (pw = await H.askPw(D.wardPw(id))) == null) return; H.say('바꾸는 중이에요', 1);
    try { await D.setWard(id, k, pw); H.sync(); paint(); H.say(k === 'lock' && was === 'lock' ? '비밀번호를 바꿨어요' : `${x.name} · ${WD[k][0]}`, 0, 1); } catch (e) { paint(); H.oops(e); }
};
const wdRow = (id, x) => { const k = wd(x); return `<div class="ln"><span>보기</span>${seg('wd', wdL(id).map(y => [y, WD[y][0]]), k)}</div><p class="lb wdn">${WD[k][2]}${k === 'lock' ? ` <button type="button" data-a="wpw"${off()}>비밀번호 바꾸기</button>` : ''}</p>`; };
// 스티커 (그림 · 자리는 stk.js)
const stRow = x => { const k = x.stk || {}; return `${sw('stk', '스티커', k.on, off())}${k.on && k.i ? `<div class="stp"><img alt="" data-pic="${esc(k.i)}" data-small style="aspect-ratio:${+k.w || 1}/${+k.h || 1}"><div><div class="ln"><span>붙일 곳</span>${seg('stw', [['home', '첫 화면'], ['menu', '메뉴'], ['both', '둘 다']], k.p || 'home')}</div><p class="lb">메뉴에는 이름 대신 스티커만 나와요. 꾹 누르면 옮길 수 있고, 자리는 휴대폰과 컴퓨터가 따로예요.</p><div class="sta">${k.p === 'menu' ? '' : `<button type="button" data-a="sth"${off()}>첫 화면 자리</button>`}${(k.p || 'home') === 'home' ? '' : `<button type="button" data-a="stm"${off()}>메뉴 자리</button>`}<button type="button" data-a="sti"${off()}>그림 바꾸기</button></div></div></div>` : ''}`; };
const stPic = async id => { try { const o = await H.stk.pick(); if (!o) return false; H.stk.edit(id, k => { delete k.o; Object.assign(k, { on: 1, ...o }); }); return true; } catch (er) { H.oops(er); return false; } };
const KD = [['', '글', '새 글 메뉴'], ['gal', '갤러리', '새 갤러리 메뉴'], ['htm', 'HTML', '새 HTML 메뉴'], ['th', 'Thread', '새 Thread 메뉴'], ['im', 'Chat', '새 Chat 메뉴']];   // 메뉴 종류
const act = (a, k, n, dis) => `<button type="button" data-a="${a}"${dis ? ' disabled' : off()}>${ic(k)}<span>${n}</span></button>`;
const panel = (b, s) => {
    const l = s ? b.sub : bs(), x = s || b, i = l.indexOf(x), sub = !s && b.sub && b.sub.length;
    return `<div class="acts">${act('up', 'up', '위로', !i)}${act('dn', 'dn', '아래로', i === l.length - 1)}${s ? act('pop', 'out', '밖으로') : act('inn', 'inn', '하위로', !!sub || bs().length < 2)}${s ? '' : act('sub', 'plus', '하위 추가')}${s || b.k === 'th' ? '' : act('ord', 'list', gal(b) ? '사진 순서' : '글 순서')}${act('del', 'bin', '지우기')}</div>
${wdRow(s ? b.id + '/' + s.id : b.id, x)}${b.k === 'htm' ? '<p class="lb">글마다 HTML 하나예요. 목록에는 그 HTML 의 맨 윗부분이 보여요.</p>' : b.k === 'th' ? '<p class="lb">캐릭터를 골라 짧은 글을 바로바로 올려요. 쓰는 칸은 나한테만 보여요.</p>' : `${b.k === 'im' ? '<p class="lb" style="white-space:normal">글을 열면 그 안이 Chat 화면이에요. 대화 하나가 글 하나예요.</p>' : ''}<p class="lb">목록 모양${s ? ' <span class="d">· 안 고르면 위 메뉴와 같아요</span>' : ''}</p><div class="ks">${H.kinds(gal(b)).map(([k, n, g]) => `<button type="button" data-st="${k}" aria-pressed="${(s ? s.st : b.st || (gal(b) ? 'wall' : 'web')) === k}"${off()}><svg viewBox="0 0 38 31" aria-hidden="true">${g}</svg>${n}</button>`).join('')}</div>`}${fcRow(b.k)}${stRow(x)}${s ? '' : `
<div class="ln kd"><span>종류</span>${seg('k', KD.map(([k, n]) => [k, n]), b.k || '')}</div><div class="ln"><span>순서</span>${seg('old', [['', '최신순'], ['1', '오래된순']], b.old || '')}</div><div class="ln"><span>한 번에</span>${seg('per', [[15, '15'], ['', '30'], [60, '60']], b.per || '')}</div>
${b.k && b.k !== 'im' ? '' : sw('np', '목록에 사진 보이기', !b.np)}${sw('tg', '태그 줄 보이기', b.tg)}
<label class="nt0"><span>공지</span><textarea data-f="nt" rows="1" placeholder="비워 두면 안 보여요"${off()}>${esc(b.nt || '')}</textarea></label>`}`;
};
const row = (b, s) => {
    const id = s ? b.id + '/' + s.id : b.id, x = s || b, on = op === id;
    return `<div class="cg${s ? ' s' : ''}${x.off ? ' off' : ''}${on ? ' op' : ''}" data-id="${esc(id)}"><div class="cr"><button type="button" class="ib gp" aria-label="끌어서 옮기기"${off()}>${ic('grip')}</button><input value="${esc(x.name)}" data-f="name" maxlength="40" aria-label="메뉴 이름" enterkeyhint="done"${off()}><span class="d">${num(b, s) || ''}</span><button type="button" class="ib" data-a="eye" aria-label="${WD[wd(x)][0]} · 누르면 바꿔요"${off()}>${ic(WD[wd(x)][1])}</button><button type="button" class="ib" data-a="op" aria-label="더 보기" aria-expanded="${on}">${ic('dots')}</button></div><div class="co"><div>${on ? panel(b, s) : ''}</div></div>${s ? '' : `<div class="cs2" data-drag="sub">${(b.sub || []).map(y => row(b, y)).join('')}</div>`}</div>`;
};
// 오른쪽 위 작은 메뉴 켜고 끄기: site.qoff = 끈 것 · Notice 는 위 목록의 눈과 같은 것
const QK = [['notice', 'Notice'], ['search', 'Search'], ['tag', 'Tags'], ['banner', 'Banner'], ['guest', 'Guestbook']], qoff = () => H.db().site.qoff || [], qon = k => !qoff().includes(k) && !(k === 'notice' && (find(k) || {}).off);
const quick = () => `<div class="sheet g" id="qks"><p class="lb">오른쪽 위 메뉴</p>${QK.map(([k, n]) => sw(k, n, qon(k), off())).join('')}</div>`;
const quickSet = (k, y) => run((A, B) => { const l = (B.site.qoff || []).filter(x => x !== k); if (!y) l.push(k); if (l.length) B.site.qoff = l; else delete B.site.qoff; });
const menu = () => `${H.seedBtn()}<div class="sheet g"><div id="bs" data-drag="top">${bs().map(b => row(b)).join('')}</div><div class="adds">${KD.map(([k, n]) => `<button type="button" data-add="${k}"${off()}>${ic('plus')}${n}</button>`).join('')}</div></div>${quick()}`;
const order = (box, ids) => { const by = pre => (x, y) => ids.indexOf(pre + x.id) - ids.indexOf(pre + y.id); return box.dataset.drag === 'top' ? run((A, B) => { B.boards.sort(by('')); }) : edit(ids[0].split('/')[0], b => { b.sub.sort(by(b.id + '/')); }); };
/* 이름에서 주소를 만들고, 한글 이름이면 저절로 menu-1 … */
const slug = (name, used) => { const good = i => H.X.okBoard(i) && !used.includes(i); let id = name.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/^[^a-z]+/, '').slice(0, 16) || 'menu'; if (good(id)) return id; for (let n = 1; ; n++) if (good(id + '-' + n)) return id + '-' + n; };
const ask = async t => { const r = await UI.ask({ title: t, fields: [{ label: '이름', ph: '예: Diary' }], ok: '만들기' }); return r && r[0].trim(); };
// 카테고리 안의 글 · 사진을 통째로 다른 곳으로 (목록 줄만 고침)
const carry = (A, B, from, to) => { const [f, fs] = from.split('/'), [t, ts] = to.split('/'); for (const p of A.posts.concat(B.posts, B.trash.map(x => x.p))) if (p.board === f && (!fs || p.sub === fs)) { p.board = t; if (ts) p.sub = ts; else delete p.sub; } };
const unsub = (B, b, s) => { const p = B.boards.find(y => y.id === b); p.sub = p.sub.filter(y => y.id !== s); if (!p.sub.length) delete p.sub; return p; };   // 하위 하나 빼기
const places = (g, not) => bs().filter(b => typeof g === 'string' ? (b.k || '') === g : gal(b) === g).flatMap(b => [[b.id, b.name], ...(b.sub || []).map(s => [b.id + '/' + s.id, b.name + ' › ' + s.name])]).filter(x => x[0] !== not && !x[0].startsWith(not + '/'));
async function menuAct(a, id) {
    const [bi, si] = id.split('/'), b = find(bi), s = si && b.sub.find(x => x.id === si), x = s || b;
    if (a === 'op') return toggle(id);
    if (a === 'sth' || a === 'stm') return H.stk.place(id, a === 'sth' ? 'home' : 'menu'); if (a === 'sti') { if (await stPic(id)) { paint(); H.say('스티커를 바꿨어요', 0, 1); } return; }
    if (a === 'wpw') return setWd(id, 'lock'); if (a === 'eye') { const k = await UI.ask({ title: x.name, msg: `지금: ${WD[wd(x)][0]}`, choices: wdL(id).filter(y => y !== wd(x)).map(y => [y || 'pub', `${WD[y][0]} (${WD[y][2].split('. ')[0]})`]) }); return k && setWd(id, k === 'pub' ? '' : k); }
    if (a === 'up' || a === 'dn') return redo(() => run((A, B) => { const l = s ? B.boards.find(y => y.id === bi).sub : B.boards, i = l.findIndex(y => y.id === x.id); l.splice(i + (a === 'up' ? -1 : 1), 0, l.splice(i, 1)[0]); }));
    if (a === 'sub') { const n = await ask(b.name + ' 하위'); if (!n) return; const k = slug(n, (b.sub || []).map(y => y.id)); return redo(() => edit(bi, y => { y.sub = (y.sub || []).concat({ id: k, name: n }); })); }
    if (a === 'inn') {
        const up = bs().filter(y => y !== b && gal(y) === gal(b)); if (!up.length) return UI.say('넣을 수 있는 메뉴가 없어요.\n글은 글 메뉴에, 사진은 사진 메뉴에 넣을 수 있어요.');
        const t = await UI.ask({ title: `${b.name} — 어디 아래로 넣을까요?`, choices: up.map(y => [y.id, y.name]) }); if (!t) return; const k = slug(b.id, (find(t).sub || []).map(y => y.id)); op = '';
        return redo(() => run((A, B) => { const i = B.boards.findIndex(y => y.id === bi), o = B.boards[i], p = B.boards.find(y => y.id === t); B.boards.splice(i, 1); p.sub = (p.sub || []).concat({ id: k, name: o.name, ...(o.off ? { off: 1 } : o.v ? { v: o.v } : {}) }); D.rekey(B, bi, t + '/' + k); carry(A, B, bi, t + '/' + k); }));
    }
    if (a === 'pop') { const k = slug(si, bs().map(y => y.id)); op = ''; return redo(() => run((A, B) => { const p = unsub(B, bi, si); B.boards.splice(B.boards.indexOf(p) + 1, 0, { id: k, name: s.name, ...(p.k ? { k: p.k } : {}), ...(p.st ? { st: p.st } : {}), ...(s.off || p.off ? { off: 1 } : s.v || p.v ? { v: s.v || p.v } : {}) }); D.rekey(B, s.v ? id : bi, k); carry(A, B, id, k); })); }
    if (a === 'ord') return orderPan(b);
    if (a === 'del') {
        const n = num(b, s), w = gal(b) ? '사진' : '글', c = n ? await UI.ask({ title: `${x.name} 지우기`, msg: `${w} ${n}개가 들어 있어요. 어디로 옮길까요?`, choices: [...(s ? [[bi, b.name + ' 전체로']] : []), ...places(gal(b), id).filter(y => !s || y[0] !== bi), ['trash', `${w}도 휴지통으로`]] }) : await UI.yes(`${x.name} 메뉴를 지울까요?`, { danger: 1, ok: '지우기' }) && 'x';
        if (!c) return; if (c !== 'x' && c !== 'trash' && wd(x) && !D.guarded(...c.split('/')) && !await UI.yes('모두가 보는 카테고리예요. 옮길까요?', { ok: '옮기기' })) return; op = ''; const cut = B => { if (s) unsub(B, bi, si); else B.boards = B.boards.filter(y => y.id !== bi); };
        if (c === 'trash') { H.say('지우는 중이에요', 1); try { await D.remove(H.db().posts.filter(p => p.board === bi && (!s || p.sub === si)).map(p => p.id)); H.say('휴지통으로 옮겼어요', 0, 1); } catch (e) { return H.oops(e); } }
        return redo(() => run((A, B) => { if (c !== 'x' && c !== 'trash') carry(A, B, id, c); cut(B); }));
    }
}
const toggle = id => {   // 부드럽게 펴고 접기
    const el = $(`.cg[data-id="${CSS.escape(id)}"]`, main), was = op && $(`.cg[data-id="${CSS.escape(op)}"]`, main), go = (e, y) => unfold(e, y, () => panelOf(e.dataset.id));
    op = op === id ? '' : id; if (was) go(was, false); if (op) go(el, true);
};
const panelOf = id => { const [a, b] = id.split('/'), x = find(a); return panel(x, b && x.sub.find(y => y.id === b)); };
/* 글 순서 손으로 */
const O = pan('os', '글 순서');
const orderPan = b => {
    const draw = () => { const l = H.listed(b.id); O.el.innerHTML = head(mix(b.name)) + `<div class="pb1"><p class="hint">손잡이를 끌면 바로 저장돼요. 새 글은 맨 위로 들어가요.</p><div class="ol0" data-drag="ord">${l.map(p => `<div class="or" data-id="${esc(p.id)}"><button type="button" class="ib gp" aria-label="끌어서 옮기기">${ic('grip')}</button>${p.img ? `<img alt="" data-pic="${esc(p.img)}" data-small>` : ''}<b>${esc(p.title || '사진')}</b><span class="d">${H.dayS(p.date)}</span></div>`).join('')}</div></div><footer><button type="button" data-a="rs"${find(b.id).ord ? '' : ' disabled'}>날짜 순서로</button><button type="button" class="btn" data-close>끝</button></footer>`; H.X.paint(O.el); drag($('.ol0', O.el), '.gp', ids => { edit(b.id, y => { y.ord = ids; }); $('[data-a=rs]', O.el).disabled = false; }); };
    draw(); O.open(); O.el.onclick = e => { if (e.target.closest('[data-a=rs]')) { edit(b.id, y => { delete y.ord; }); draw(); } };
};

/* 첫 화면에 보일 글 고르기: 위 = 고른 글 (끌어서 순서) · 아래 = 찾아서 누르면 들어감 */
const PK0 = pan('rp', '첫 화면에 보일 글'), MAXR = 12; let rq = '';
const recOf = () => H.db().site.rec || {}, can = p => !p.ph && !p.hidden && !p.at && p.board !== 'notice' && !H.isH(p), picked = () => (recOf().l || []).map(i => H.db().posts.find(p => p.id === i && can(p))).filter(Boolean), setRec = l => run((A, B) => { B.site.rec = { on: 1, l }; });
const recRows = () => { const got = recOf().l || [], k = rq.trim().toLowerCase(), l = H.db().posts.filter(p => can(p) && !got.includes(p.id) && (!k || (p.title + ' ' + (p.tags || []).join(' ')).toLowerCase().includes(k))); return l.slice(0, 60).map(p => `<button type="button" class="or" data-in="${esc(p.id)}"><b>${esc(p.title || '제목 없음')}</b><span class="d">${H.dayS(p.date)}</span>${ic('plus')}</button>`).join('') || '<p class="hint">넣을 글이 없어요.</p>'; };
const drawRec = () => { const l = picked(), y = ($('.pb1', PK0.el) || {}).scrollTop || 0; PK0.el.innerHTML = head('Picks') + `<div class="pb1">${l.length ? '' : `<p class="hint">아래에서 글을 누르면 들어가요. ${MAXR}개까지 고를 수 있어요.</p>`}<div class="ol0">${l.map(p => `<div class="or" data-id="${esc(p.id)}"><button type="button" class="ib gp" aria-label="끌어서 옮기기">${ic('grip')}</button><b>${esc(p.title || '제목 없음')}</b><button type="button" class="ib" data-rm="${esc(p.id)}" aria-label="빼기">${ic('x')}</button></div>`).join('')}</div><input class="rq" type="search" placeholder="글 찾기" aria-label="글 찾기" value="${esc(rq)}"><div class="rl">${recRows()}</div></div><footer><button type="button" class="btn" data-close>끝</button></footer>`; $('.pb1', PK0.el).scrollTop = y; drag($('.ol0', PK0.el), '.gp', setRec); };
PK0.el.addEventListener('input', e => { if (e.target.matches('.rq')) { rq = e.target.value; $('.rl', PK0.el).innerHTML = recRows(); } });
PK0.el.addEventListener('click', e => { const b = e.target.closest('[data-in],[data-rm]'); if (!b) return; const l = picked().map(p => p.id), { in: i, rm } = b.dataset; if (i && l.length >= MAXR) return H.say(MAXR + '개까지 고를 수 있어요'); if (setRec(i ? [...l, i] : l.filter(x => x !== rm))) { drawRec(); paint(); } });

/* ── 나머지 ── */
const r = (t, d, a, b, al) => `<div class="st1"><div><b>${t}</b><p>${d}</p></div><button type="button" class="btn" data-m="${a}"${al ? '' : off()}>${b}</button></div>`;
const bkDay = () => { const d = kept('bk'); return '글, 사진, 음악을 전부 파일로 받고, 그 파일로 되살려요' + (d ? '<br>마지막으로 받은 날 ' + esc(H.dayS(d)) : ''); };
const home = () => { const s = H.db().site, L = { recent: 1, gallery: 1, ...s.look }, n = picked().length; return `<div class="sheet g" id="hm"><p class="lb">첫 화면</p>${sw('recent', '글 보이기', L.recent)}${L.recent ? `<div class="ln"><span>보일 글</span>${seg('rec', [['', '최신 글'], ['1', '고른 글']], recOf().on ? '1' : '')}</div>${recOf().on ? r('고른 글', n ? n + '개' : '아직 없어서 최신 글이 보여요', 'rec', '고르기') : ''}` : ''}${sw('gallery', '갤러리 보이기', L.gallery)}</div>`; };
/* 새 글의 처음 값 = site.wr { b 메뉴('*' = 보던 메뉴 · 없으면 log), p 0 공개 · 1 비공개 · 2 잠금, t 캐릭터 대사 } */
const wr = () => H.db().site.wr || {}, spots = () => H.X.flat(bs()), wrName = () => wr().b === '*' ? '보던 메뉴' : (spots().find(x => x.id === (wr().b || 'log')) || { name: 'Log' }).name;
const fresh = () => `<div class="sheet g" id="wf"><p class="lb">새 글을 쓸 때</p>${r('메뉴', mix(wrName()), 'wrb', '바꾸기')}<div class="ln"><span>누가</span>${seg('wrp', [[0, '공개'], [2, '잠금'], [1, '비공개']], wr().p == null ? 1 : wr().p)}</div>${sw('wrt', '캐릭터 대사', wr().t, off())}</div>`;
const blog = () => { const s = H.db().site; return `${home()}${fresh()}<div class="sheet g"><label class="f1"><span>블로그 이름</span><input id="sn" value="${esc(H.title())}" maxlength="60"${off()}></label><label class="f1"><span>첫 문장</span><textarea id="sl" rows="3" placeholder="${esc(H.PK.line || '')}"${off()}>${esc(s.sub || '')}</textarea></label>
<div class="st1"><img class="ico" alt="" src="${iconU || 'icon.png?v=' + (+s.icon || 0)}"><div><b>웹앱 아이콘</b><p>홈 화면에 추가했을 때 보이는 그림이에요. 이 그림만 누구나 볼 수 있어요.</p></div><button type="button" class="btn" data-m="icon"${off()}>바꾸기</button></div>${r('음악', `노래 ${(s.songs || []).length}곡`, 'bgm', '고치기')}${r('디자인', '배경 · 색 · 목록 모양', 'design', '고치기')}${EX.has(H.db()) ? r('예시 글', '예시로 넣은 메뉴와 글, 사진을 한 번에 지워요', 'exout', '예시 지우기') : r('예시 글', '목록 모양마다 글이나 사진을 3개씩 넣어 봐요', 'exin', '예시 넣기')}<div class="st1"><div><b>백업</b><p>${bkDay()}</p></div><span class="ibs"><button type="button" class="ib" data-m="zip" aria-label="백업 받기" title="받기">${ic('save')}</button><button type="button" class="ib" data-m="unzip" aria-label="백업 되살리기" title="되살리기"${off()}>${ic('up')}</button></span></div></div>`; };
const s0 = () => H.db().site, lkRows = () => { const s = H.db().site, y = D.lockOf('').base; return `<div class="sheet g" id="lkx"><p class="lb">잠긴 글 · 사진</p>${r('기본 비밀번호', y ? '비밀번호를 따로 안 적고 잠근 것은 전부 이걸로 열려요' : '정해 두면 잠글 때마다 안 적어도 돼요', 'lpw', y ? '바꾸기' : '정하기')}${r('문구', esc(D.lkText()).replace(/\n/g, '<br>'), 'lkt', '바꾸기')}<div class="st1">${s.lki ? `<img class="ico lki" alt="" data-pic="${esc(s.lki)}" data-small>` : `<span class="ico lki">${ic('lock')}</span>`}<div><b>대표 사진</b><p>잠긴 사진과 글은 이 그림으로 가려져요</p></div>${s.lki ? `<button type="button" class="btn" data-m="lkx"${off()}>빼기</button>` : ''}<button type="button" class="btn" data-m="lki"${off()}>${s.lki ? '바꾸기' : '고르기'}</button></div></div>`; };
const key = () => { const w = H.db().write, open = !!D.S.cfg.a.k; return `<div class="sheet g">${r('방문자', open ? '누구나 볼 수 있어요' : '비밀번호를 아는 사람만 볼 수 있어요', 'vpw', open ? '비밀번호 걸기' : '바꾸기')}${open ? '' : r('비밀번호 없애기', '누구나 볼 수 있게 돼요', 'vopen', '없애기')}${r('내 비밀번호', '로그인할 때 써요', 'pw', '바꾸기')}${r('글쓰기 토큰', w ? '이 기기에 있어요' : '이 기기에 없어요', 'tk', w ? '바꾸기' : '넣기', 1)}${r('복구 키', '비밀번호를 잊었을 때 써요', 'rk', '보기', 1)}</div>${lkRows()}`; };
const trash = () => { const l = D.S.B.trash; return l.length ? `<div class="sheet g">${l.map(x => `<div class="st1"><div><b>${esc(D.named(x.p).title || (x.p.ph ? '사진' : '제목 없음'))}</b><p>${H.dayS(x.p.date)}</p></div><button type="button" class="btn" data-m="back" data-id="${esc(x.p.id)}"${off()}>되살리기</button><button type="button" class="btn" data-m="gone" data-id="${esc(x.p.id)}"${off()}>지우기</button></div>`).join('')}</div><p class="hint">30일이 지나면 저절로 지워져요.</p>` : H.empty('비어 있어요.'); };
const ppl = people(H, { run, off, r, paint: () => paint() });
const BODY = { menu, blog, cast: ppl.html, key, trash };
const html = t => { sel = BODY[t] ? t : 'menu'; return `<div class="set"><div class="h"><h1>Setting</h1><span class="ibs">${H.undoBtns()}</span></div><div class="tabs">${TABS.map(([k, n]) => `<a href="#manage/${k}" class="${k === sel ? 'on' : ''}">${n}</a>`).join('')}<i class="dot"></i></div><div id="sb">${BODY[sel]()}</div></div>`; };
const wire = () => { if (sel === 'cast') ppl.wire(); if (sel === 'menu' && $('#bs')) { drag($('#bs'), '.gp', ids => { order($('#bs'), ids); }); $$('.cs2', main).forEach(x => drag(x, '.gp', ids => order(x, ids))); } };
const paint = () => { const x = $('#sb'); if (!x) return; x.innerHTML = BODY[sel](); H.X.paint(x); const u = $('.set .ibs'); if (u) u.innerHTML = H.undoBtns(); wire(); };

main.addEventListener('click', async e => {
    if (!$('.set', main)) return; const q = s => e.target.closest(s); let x;
    if (sel === 'cast' && q('#cst')) return ppl.click(e);
    if (q('#qks')) { if (x = q('[data-t]')) { const k = x.dataset.t, y = x.getAttribute('aria-checked') !== 'true'; x.setAttribute('aria-checked', y); if (k === 'notice' && find(k)) return setWd(k, y ? '' : 'off').then(paint); if (!quickSet(k, y)) return paint(); } return; }
    if (x = q('[data-m]')) {
        const m = x.dataset.m; if (m === 'bgm') return H.bgm(); if (m === 'design') { location.hash = ''; return setTimeout(H.design, 500); }
        if (m === 'exin' || m === 'exout') {
            const y = m === 'exin'; if (!y && !await UI.yes('예시를 전부 지울까요?\n예시 글을 고쳤어도 같이 지워져요. 직접 쓴 글은 그대로 있어요.', { danger: 1, ok: '지우기' })) return; x.disabled = true; H.say(y ? '예시를 넣는 중이에요' : '예시를 지우는 중이에요', 1);
            try { if (y) await EX.put(H.X, H.PK, (t, f) => H.say(t, 1, 0, f)); else await D.unsample(); H.sync(); paint(); H.say(y ? '예시를 넣었어요. 메뉴에서 둘러보세요' : '예시를 지웠어요'); } catch (er) { x.disabled = false; H.oops(er); } return;
        }
        if (m === 'wrb') { const v = await UI.ask({ title: '새 글이 들어갈 메뉴', choices: [...spots().map(x => [x.id, x.name]), ['*', '보던 메뉴']] }); if (v && run((A, B) => { B.site.wr = { ...B.site.wr, b: v }; })) paint(); return; }
        if (m === 'rec') { rq = ''; drawRec(); return PK0.open(); }
        if (m === 'lkx') { run((A, B) => { delete B.site.lki; }); return paint(); }
        if (m === 'lki') { const [f] = await pickFile('image/*'); if (!f) return; const o = await UI.photo(1); if (!o) return; try { const [u] = await D.upload([f], (i, n, v) => H.say(sending(i, n), 1, 0, v), o.keep); if (run((A, B) => { B.site.lki = u; })) { H.hush(); paint(); H.say('대표 사진을 바꿨어요'); } } catch (er) { H.oops(er); } return; }
        if (m === 'lkt') { const v = await UI.ask({ title: '비밀번호 칸 위에 나오는 문구', msg: '모두에게 보이는 글이에요. 비우면 처음 문구로 돌아가요.', fields: [{ value: s0().lkt || '', area: 3, ph: '비밀번호를 넣으면 볼 수 있어요' }], ok: '저장' }); if (!v) return; const t = v[0].trim().slice(0, 300); run((A, B) => { if (t) B.site.lkt = t; else delete B.site.lkt; }); return paint(); }
        if (m === 'lpw') {
            const was = D.lockOf('').base, v = await UI.ask({ title: '잠글 때 쓰는 기본 비밀번호', msg: '블로그 비밀번호와 다른 걸로 정해 주세요. 볼 사람에게 알려 줄 비밀번호예요. 짧은 숫자는 컴퓨터로 금방 맞힐 수 있어서, 낱말을 이어 쓰면 훨씬 안전해요.', fields: [{ value: was, raw: 1 }], ok: '저장' }); if (!v || v[0].trim() === was) return;
            x.disabled = true; H.say('새 비밀번호를 거는 중이에요', 1); try { await D.lockPw(v[0].trim()); H.sync(); H.say(v[0].trim() ? '기본 비밀번호를 정했어요' : '기본 비밀번호를 지웠어요'); } catch (er) { H.oops(er); } return paint();
        }
        if (m === 'unzip') { x.disabled = true; try { if (await (await import('../engine/restore.js?v=115')).restore(H)) paint(); } catch (er) { H.oops(er); } x.disabled = false; return; }
        if (m === 'zip') { x.disabled = true; try { await (await import('../engine/backup.js?v=115')).backup(H); paint(); } catch (er) { H.oops(er); } x.disabled = false; return; }
        if (m === 'icon') { const [f] = await pickFile('image/*'); if (!f) return; H.say('올리는 중이에요', 1); try { iconU = await D.icon(f); H.sync(); paint(); H.say('아이콘을 바꿨어요. 홈 화면에는 1~2분 뒤에 추가해 주세요'); } catch (er) { H.oops(er); } return; }
        try { const A = await H.X.own(), t = await A.act(m, x.dataset.id, () => { x.disabled = true; H.say('잠깐만 기다려 주세요', 1); }); H.hush(); if (t) { H.say(t); H.sync(); paint(); } else x.disabled = false; } catch (er) { x.disabled = false; H.oops(er); } return;
    }
    if (x = q('[data-add]')) { const k = x.dataset.add, n = await ask(KD.find(y => y[0] === k)[2]); if (!n) return; const id = slug(n, bs().map(b => b.id)); redo(() => run((A, B) => { B.boards.push({ id, name: n, ...(k ? { k } : {}) }); })); return; }
    if (q('#wf') && H.db().write) {
        if (x = q('[data-t]')) { const y = x.getAttribute('aria-checked') !== 'true'; x.setAttribute('aria-checked', y); run((A, B) => { B.site.wr = { ...B.site.wr, t: y ? 1 : 0 }; }); }
        if (x = q('[data-k]')) { const v = +x.dataset.v; run((A, B) => { B.site.wr = { ...B.site.wr, p: v }; }); pushed([...x.parentElement.children], y => y === x); }
        return;
    }
    if (q('#hm') && H.db().write) {
        if (x = q('[data-t]')) { const t = x.dataset.t, y = x.getAttribute('aria-checked') !== 'true'; x.setAttribute('aria-checked', y); run((A, B) => { B.site.look = { ...B.site.look, [t]: y ? 1 : 0 }; }); return t === 'recent' ? setTimeout(paint, 260) : 0; }
        if (x = q('[data-k=rec]')) { const y = !!x.dataset.v; run((A, B) => { B.site.rec = { ...B.site.rec, on: y ? 1 : 0 }; }); paint(); if (y && !picked().length) { rq = ''; drawRec(); PK0.open(); } return; }
    }
    const g = q('.cg'); if (!g) return; const id = g.dataset.id;
    if (x = q('[data-a]')) return menuAct(x.dataset.a, id);
    if (x = q('[data-st]')) { const no = id.includes('/') && x.getAttribute('aria-pressed') === 'true'; edit(id, b => { if (no) delete b.st; else b.st = x.dataset.st; }); return pushed($$('[data-st]', x.parentElement), y => y === x && !no); }
    if (x = q('[data-t=stk]')) { if (off()) return; const [b, s] = id.split('/'), k = (s ? find(b).sub.find(y => y.id === s) : find(b)).stk || {}; if (!k.on && !k.i) { if (await stPic(id)) { paint(); H.say('스티커를 넣었어요. 자리를 잡아 주세요', 0, 1); } return; } x.setAttribute('aria-checked', !k.on); try { H.stk.edit(id, y => { if (y.on) delete y.on; else y.on = 1; }); } catch (er) { H.oops(er); } return setTimeout(paint, 240); }
    if (x = q('[data-t=fcn]')) { const y = x.getAttribute('aria-checked') === 'true'; x.setAttribute('aria-checked', !y); return fcTo(x.closest('.fcv').dataset.k2, { n: y ? 0 : 1 }); }
    if (x = q('[data-t]')) { const t = x.dataset.t; edit(id, b => { if (b[t]) delete b[t]; else b[t] = 1; }); return x.setAttribute('aria-checked', x.getAttribute('aria-checked') !== 'true'); }
    if (x = q('[data-k]')) {
        const { k, v } = x.dataset; if (x.getAttribute('aria-pressed') === 'true' || off()) return; if (k === 'wd') return setWd(id, v); if (k === 'stw') { try { H.stk.edit(id, y => { y.p = v; }); } catch (er) { H.oops(er); } return paint(); }
        if (k === 'k') { const n = num(find(id)); const g0 = gal(find(id)); if (n && g0 !== (v === 'gal') && !await UI.yes(`안에 든 ${v === 'gal' ? '글' : '사진'} 중에 ${v === 'gal' ? '사진이 없는 글' : '글이 없는 사진'}은 이 메뉴에서 안 보일 수 있어요.\n지워지는 건 아니고, 되돌리면 다시 나와요.`, { ok: '바꾸기' })) return; edit(id, b => { if (v) b.k = v; else delete b.k; delete b.st; for (const s of b.sub || []) delete s.st; }); return paint(); }
        edit(id, b => { if (v) b[k] = +v; else delete b[k]; }); pushed($$(`[data-k="${k}"]`, x.parentElement), y => y === x);
    }
});
let tT = 0, wait = null; const soon = fn => { clearTimeout(tT); wait = fn; tT = setTimeout(now, 500); }, now = () => { clearTimeout(tT); const f = wait; wait = null; if (f) f(); };
main.addEventListener('input', e => {
    const t = e.target, v = t.value, g = t.closest('.cg'), id = g && g.dataset.id; if (!$('.set', main)) return; if (t.closest('#cst')) return ppl.input(t, soon);
    if (t.nodeName === 'TEXTAREA') { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
    if (t.dataset.r === 'fcs') { const k = t.closest('.fcv').dataset.k2, s = +v; fillR(t); t.nextElementSibling.textContent = s + 'px'; rim(k, { ...fcOf(k), s }); return soon(() => fcTo(k, { s })); }
    if (t.id === 'sn') soon(() => run((A, B) => { B.site.title = v.trim(); B.site.named = 1; }, 'sn')); else if (t.id === 'sl') soon(() => run((A, B) => { B.site.sub = v.replace(/\s+$/, ''); }, 'sl'));
    else if (id && t.dataset.f === 'name') soon(() => { if (v.trim()) edit(id, b => { b.name = v.trim(); }, 'n' + id); }); else if (id && t.dataset.f === 'nt') soon(() => edit(id, b => { if (v.trim()) b.nt = v.trim(); else delete b.nt; }, 'nt' + id));
});
main.addEventListener('focusout', now); main.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('.set input')) e.target.blur(); });
return { html, wire, paint, open: id => { op = id; }, places, now };
}
