/* 글 화면 도구: 머리의 작은 단추 · 보기 설정(이 글만 / 기본) · 꾸미기 줄(글을 고르면 뜸) · 꾸민 곳 그리기
   보기 설정 = 주인: 기본은 site.view, 이 글만은 글 줄의 v → 방문자에게도 · 방문자: 이 기기에만 (ar_vw) · 기본 글 · Chat · Thread 는 값도 기본도 따로 (KND)
   꾸민 곳 = 글 줄의 mk (engine/marks.js) */
import { esc, $, $$, ic, ib, strip, pushed, pan, head, seg, rng, hue, fillR, keep, kept, phone } from './kit.js?v=112';
import * as M from '../engine/marks.js?v=112';
import { area, beside } from '../engine/beside.js?v=112';
const DEF = { f: 'ko', s: 15.5, t: '', l: 2.05, k: -.01, p: 1.35, w: 0, a: 'left', d: 'n', c: '' };
const ROW = [['s', '크기', 12, 22, .5, v => v + 'px'], ['l', '줄 간격', 1.4, 2.8, .05, v => (+v).toFixed(2)], ['k', '자간', -.06, .12, .01, v => Math.round(v * 100)], ['p', '문단 사이', 0, 3, .05, v => (+v).toFixed(2)], ['w', '양옆 여백', 0, 40, 1, v => v]];
const INK = ['', '#1f1e1b', '#5d5a54', '#6b5b4a', '#4d5b66', '#5a6650'], HL = ['#f0cd62', '#a9cfe6', '#f2b8bf', '#bcd6a5', '#cfc0e6', '#f4c08f'], FG = ['#c0392b', '#c26a1b', '#a88a1f', '#4f7f4a', '#3f7fae', '#7a5ea8'];

/* 종류마다: 주인 것 자리(site) · 방문자 것 자리(기기) · 부르는 이름 · 처음 값 · 쓰는 줄 */
const KND = { '': ['view', 'vw', '글', DEF, 'slkpw'], im: ['viewIm', 'vwi', 'Chat', { ...DEF, s: 14.5, l: 1.65, k: -.015 }, 'slkw'], th: ['viewTh', 'vwt', 'Thread', { ...DEF, s: 14.5, l: 1.85 }, 'slk'] };
const T = ['t', '', 10, 24, .5, v => v + 'px'];   // 번역 크기: '' = 자동 (본문보다 1px 작게 따라감 · base.css) · 수 = 그 크기로
export function tools(H) {
const D = H.X.D, own = () => H.db().write;
/* ── 보기 설정 ── */
const my = Object.fromEntries(Object.keys(KND).map(k => [k, kept(KND[k][1]) || {}])), kd = p => p ? p.im ? 'im' : p.th ? 'th' : '' : 'th'; let tab = 'one', edit = null;   // edit = 판에서 고치는 중인 값 (주인 · 저장 전)
const was = k => H.db().site[KND[k][0]] || {}, base = k => ({ ...KND[k][3], ...was(k) }), now = p => { const k = kd(p); return edit && edit.k === k && (k === 'th' || edit.id === p.id) ? { ...KND[k][3], ...edit.all, ...edit.one } : { ...base(k), ...(k !== 'th' && p.v || {}), ...(own() ? {} : my[k]) }; };
/* Thread 는 글 여러 개가 한 화면이라 값 하나를 화면 전체에 (skin.css 의 --v…) */
const thFit = () => { const v = now(null), s = document.documentElement.style, n = (x, d) => isFinite(+x) ? +x : d; s.setProperty('--vf', `var(--${v.f === 'sans' ? 'sans' : 'ko'})`); s.setProperty('--vs', n(v.s, 14.5) + 'px'); s.setProperty('--vl', n(v.l, 1.85)); s.setProperty('--vk', n(v.k, 0) + 'em'); s.setProperty('--vt', +v.t ? +v.t + 'px' : 'calc(1em - 1px)'); s.setProperty('--vc', /^#[0-9a-f]{6}$/i.test(v.c) ? v.c : 'inherit'); };
const fit = (p, b = $('#body')) => {
    if (kd(p) === 'th') return thFit();
    const v = now(p); if (!b || H.isH(p)) return; const s = b.style, n = (x, d) => isFinite(+x) ? +x : d;
    s.setProperty('--read', `var(--${v.f === 'sans' ? 'sans' : 'ko'})`); s.fontSize = n(v.s, 15.5) + 'px'; s.setProperty('--trz', +v.t ? +v.t + 'px' : 'calc(1em - 1px)'); s.lineHeight = n(v.l, 2); s.letterSpacing = n(v.k, 0) + 'em'; s.setProperty('--ls', n(v.k, 0) + 'em'); s.setProperty('--pg', n(v.p, 1.35) + 'em'); s.paddingInline = n(v.w, 0) + 'px'; s.textAlign = v.a === 'justify' ? 'justify' : ''; s.color = /^#[0-9a-f]{6}$/i.test(v.c) ? v.c : ''; b.classList.toggle('sayb', v.d === 'b');
    $$('iframe', b).forEach(f => { const cs = getComputedStyle(b), i = f.contentDocument && f.contentDocument.body; if (i && f.fit) { Object.assign(i.style, { fontFamily: cs.fontFamily, fontSize: cs.fontSize, lineHeight: v.l, color: cs.color }); f.fit(); } });
};
const V = pan('vs', '보기 설정', ok => { if (edit && !ok) { edit = null; fit(H.cur()); } edit = null; });
let K = ''; const val = () => own() ? tab === 'one' ? { ...KND[K][3], ...edit.all, ...edit.one } : { ...KND[K][3], ...edit.all } : now(H.cur());
const row = ([k, n, a, b, st, t], v) => rng(k, n, v[k], a, b, st, t(v[k])), trRow = v => `<div class="ln"><span>번역 크기</span>${seg('t', [['', `자동 ${v.s - 1}px`], [+v.t || v.s - 1, '직접']], +v.t || '')}</div>${+v.t ? row(T, v) : ''}`;
const draw = () => {
    const v = val(), y = ($('.pb1', V.el) || {}).scrollTop || 0;
    V.el.innerHTML = head('View', own() && K !== 'th' ? `<span class="sgm tb0"><button type="button" data-tab="one" aria-pressed="${tab === 'one'}">이 글만</button><button type="button" data-tab="all" aria-pressed="${tab === 'all'}">모든 ${KND[K][2]}</button></span>` : K === 'th' ? '<span class="d">Thread 전부</span>' : '') + `<div class="pb1"><div class="ln"><span>글꼴</span>${seg('f', [['ko', '고운바탕'], ['sans', '<span style="font-family:var(--sans)">프리텐다드</span>']], v.f)}</div>${ROW.filter(r => KND[K][4].includes(r[0])).map(r => row(r, v) + (r[0] === 's' ? trRow(v) : '')).join('')}${K ? '' : `<div class="ln"><span>정렬</span>${seg('a', [['left', '왼쪽'], ['justify', '양쪽']], v.a)}</div><div class="ln"><span>대사</span>${seg('d', [['n', '보통'], ['b', '굵게']], v.d)}</div>`}<div class="ln"><span>글자 색</span><span class="cs">${INK.map(c => `<button type="button" data-k="c" data-v="${c}" aria-pressed="${(v.c || '') === c}" aria-label="${c || '기본'}" style="--c:${c || '#413f3b'}"></button>`).join('')}${hue('c', v.c || '#413f3b', v.c && !INK.includes(v.c))}</span></div></div><footer><button type="button" data-a="reset">${own() && tab === 'one' ? `모든 ${K ? 'Chat 과' : '글과'} 같게` : '처음 모양으로'}</button>${own() ? '<button type="button" class="btn" data-a="save">저장</button>' : '<span class="d">이 기기에만 남아요</span>'}</footer>`;
    $('.pb1', V.el).scrollTop = y;
};
const set = (k, v) => { if (own()) { (tab === 'one' ? edit.one : edit.all)[k] = v; if (tab === 'all') delete edit.one[k]; } else { my[K][k] = v; keep(KND[K][1], my[K]); } fit(H.cur()); };
const openView = () => { const p = H.cur(); if (V.on()) return V.close(); K = kd(p); const t = K === 'th'; edit = own() ? { k: K, id: t ? '' : p.id, one: t ? {} : { ...(p.v || {}) }, all: { ...was(K) } } : null; tab = t ? 'all' : 'one'; draw(); V.open(); };
V.el.addEventListener('input', e => { const r = e.target, k = r.dataset.r; if (r.dataset.h) { set('c', r.value); const o = r.parentElement; o.classList.add('on'); o.style.setProperty('--c', r.value); $$('[data-k=c]', V.el).forEach(b => b.setAttribute('aria-pressed', false)); return; } if (!k) return; fillR(r); r.nextElementSibling.textContent = [T, ...ROW].find(x => x[0] === k)[5](r.value); set(k, +r.value); const t = k === 's' && $$('[data-k=t]', V.el); if (t) { t[0].textContent = `자동 ${r.value - 1}px`; if (!+val().t) t[1].dataset.v = r.value - 1; } });
V.el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const { k, v, a } = b.dataset;
    if (b.dataset.tab) { tab = b.dataset.tab; return draw(); } if (k === 't') { set(k, +v || ''); return draw(); } if (k) { set(k, v); pushed($$(`[data-k="${k}"]`, V.el), x => x === b); if (k === 'c') $('.own', V.el).classList.remove('on'); }
    if (a === 'reset') { if (!own()) { my[K] = {}; keep(KND[K][1], null); } else if (tab === 'one') edit.one = {}; else edit.all = {}; fit(H.cur()); draw(); }
    if (a === 'save') {
        const { id, one, all } = edit, same = (o, d) => Object.fromEntries(Object.entries(o).filter(([k, v]) => String(v) !== String(d[k]))), D0 = KND[K][3], at = KND[K][0], o = same(one, { ...D0, ...all }), g = same(all, D0);
        try { D.quick((A, B) => { if (Object.keys(g).length) B.site[at] = g; else delete B.site[at]; const p = id && A.posts.concat(B.posts).find(x => x.id === id); if (p) { if (Object.keys(o).length) p.v = o; else delete p.v; } }); H.fresh(); V.close(1); } catch (er) { H.oops(er); }
    }
});

/* ── 머리의 작은 단추 ── */
const bar = p => `<span class="ibs">${H.isH(p) ? '' : ib('view', 'view', '보기 설정')}${own() ? ib('brush', 'brush', '꾸미기', ' aria-pressed="false"') + `<a class="ib" href="#edit/${esc(p.id)}" aria-label="글 고치기">${ic('pen')}</a>` + ib('more', 'dots', '더 보기') + ib('bin', 'bin', '글 지우기') : ''}</span>`;
async function act(a) {
    const p = H.cur(); if (!p) return;
    if (a === 'view') return openView(); if (a === 'brush') return pinBar(!pinned); if (a === 'up') return scrollTo({ top: 0, behavior: 'smooth' });
    if (a === 'bin') return H.kill([p.id], () => { location.hash = H.cid(p); });
    if (a === 'more') {
        const c = await UI.ask({ title: p.title, choices: [['who', '공개 · 잠금 · 비공개'], ['move', '카테고리 옮기기'], ['pin', p.pin ? '맨 위 고정 풀기' : '목록 맨 위에 고정'], ['heart', p.hr ? '하트 빼기' : '하트'], ['link', '주소 복사']] }); if (!c) return;
        if (c === 'who') return H.who([p.id]); if (c === 'move') return H.move([p.id]);
        if (c === 'pin' || c === 'heart') { const k = c === 'pin' ? 'pin' : 'hr', on = !p[k]; try { D.patch([p.id], { [k]: on ? 1 : 0 }); H.sync(); H.say(c === 'pin' ? on ? '맨 위에 고정했어요' : '고정을 풀었어요' : on ? '하트했어요' : '하트를 뺐어요'); } catch (e) { H.oops(e); } }
        if (c === 'link') { const u = location.href.split('#')[0] + '#' + p.board + '/' + p.n; try { await navigator.clipboard.writeText(u); H.say('주소를 복사했어요'); } catch (e) { UI.say(u); } }
    }
}
H.main.addEventListener('click', e => { const b = e.target.closest('.pb0 button'); if (b) act(b.dataset.a); });
const dock = $('#dock'); dock.addEventListener('click', e => { const b = e.target.closest('button'); if (b) act(b.dataset.a); });
const drawDock = p => { dock.hidden = !p; if (p) dock.innerHTML = (own() ? ib('brush', 'brush', '꾸미기', ' aria-pressed="false"') : '') + (H.isH(p) ? '' : ib('view', 'view', '보기 설정')) + ib('up', 'up', '맨 위로'); };

/* ── 꾸미기 줄: 휴대폰 = 화면 아래 · 컴퓨터 = 고른 글 바로 위 (감싼 상자 없이 아이콘만) ── */
const P = strip('pen');
let pinned = false, spot = null, touchT = 0, held = false, open = ''; const last = { hl: HL[0], fg: FG[0], ...kept('pen') };
const root = (b = $('#body')) => { if (!b) return null; const f = b.children.length === 1 && b.firstElementChild; return f && f.nodeName === 'IFRAME' ? f.contentDocument && f.contentDocument.body : b; };
const letter = (k, t, n) => `<button type="button" class="ib t" data-m="${k}" aria-label="${n}">${t}</button>`;
const drawBar = () => {
    const l = open === 'hl' ? HL : FG;
    P.innerHTML = (open ? `<div class="cs">${l.map(c => `<button type="button" data-c="${c}" aria-label="${c}" aria-pressed="${last[open] === c}" style="--c:${c}"></button>`).join('')}${hue('pen', last[open], !l.includes(last[open]))}</div>` : '') +
        `<div class="ibs">${letter('b', '<b>B</b>', '굵게')}${letter('i', '<i>I</i>', '기울임')}${letter('u', '<u>U</u>', '밑줄')}${letter('s', '<s>S</s>', '취소선')}${letter('hl', `<span class="hl" style="--c:${last.hl}">가</span>`, '형광펜')}${letter('fg', `<span class="fg" style="--c:${last.fg}">A</span>`, '글자 색')}${ib('rub', 'rub', '지우개')}${ib('undo', 'undo', '되돌리기', D.canUndo((H.cur() || {}).id) ? '' : ' disabled')}${ib('redo', 'redo', '다시', D.canRedo((H.cur() || {}).id) ? '' : ' disabled')}${pinned ? ib('ok', 'ok', '꾸미기 끝') : ''}</div>`;
};
const show = y => { if (y) drawBar(); else open = ''; P.classList.toggle('on', y); P.inert = !y; document.body.classList.toggle('pen', y); if (y) place(); };
const pinBar = y => { pinned = y; pushed($$('[data-a=brush]'), () => y); show(y || !!spot); if (y && !spot) H.say(phone() ? '글을 꾹 눌러서 꾸밀 곳을 골라요' : '꾸밀 글을 끌어서 골라요'); };
const rectOf = () => { const r = root(), s = r && r.ownerDocument.getSelection(); if (!s || !s.rangeCount || s.isCollapsed) return null; return area(s.getRangeAt(0), r.ownerDocument.defaultView.frameElement); };
function place() {
    const q = rectOf(), f = phone(); P.classList.remove('k-hi', 'k-col'); P.classList.toggle('k-by', !!q && !f); P.style.left = P.style.top = ''; if (!q) return; const w = P.offsetWidth, h = P.offsetHeight;
    if (f) return P.classList.toggle('k-hi', q.b > innerHeight - h + 10 && q.t > h + 70);   // 휴대폰: 아래쪽 글을 골랐으면 위로
    const p = beside(q, w, h, { lo: 10, hi: innerHeight - 10, up: 14, dn: 14, col: $('#body') }); P.classList.toggle('k-col', !!p.side); P.style.left = p.x + 'px'; P.style.top = p.y + 'px';
}
let ct = 0; const check = () => { clearTimeout(ct); ct = setTimeout(() => {
    if (!own() || !H.cur()) return; const r = root(), s = r && r.ownerDocument.getSelection();
    if (s && s.rangeCount && !s.isCollapsed && r.contains(s.getRangeAt(0).commonAncestorContainer)) { const g = M.grab(r, s.getRangeAt(0)); if (g) { spot = g; if (!held) show(true); return; } }
    if (Date.now() - touchT < 700) return; spot = null; if (P.classList.contains('on') && !pinned) show(false); else if (pinned) place();
}, 60); };
const watch = d => { if (d._ar) return; d._ar = 1; d.addEventListener('selectionchange', check); d.addEventListener('mousedown', e => { if (!(e.target.closest && e.target.closest('#pen'))) { held = true; if (P.classList.contains('on') && !pinned && !phone()) show(false); } }); d.addEventListener('mouseup', () => { held = false; check(); }); };
watch(document); addEventListener('scroll', () => { if (P.classList.contains('on') && spot) place(); }, { passive: true });
P.addEventListener('pointerdown', e => { touchT = Date.now(); if (!e.target.closest('label')) e.preventDefault(); });
const apply = (k, s) => {
    const p = H.cur(), r = root(); s = s || spot; if (!s) return H.say('꾸밀 글을 먼저 골라 주세요'); const l = k ? M.put(p.mk || [], s, k) : M.wipe(p.mk || [], s);
    try { D.patch([p.id], { mk: l }); } catch (e) { return H.oops(e); } H.fresh(); M.paint(r, l); touchT = Date.now(); drawBar();
    const g = M.range(r, s), z = r.ownerDocument.getSelection(); if (g) { z.removeAllRanges(); z.addRange(g); }
};
P.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; touchT = Date.now(); const { m, c, a } = b.dataset;
    if (c) { last[open] = c; keep('pen', last); return apply(open + ':' + c); }
    if (m === 'hl' || m === 'fg') { const was = open; open = was === m ? '' : m; if (spot && !was) apply(m + ':' + last[m]); drawBar(); return place(); }
    if (m) return apply(m); if (a === 'rub') return apply(''); if (a === 'undo' || a === 'redo') return H.undo(a === 'redo').then(() => { if (P.classList.contains('on')) drawBar(); }); if (a === 'ok') { spot = null; pinBar(false); show(false); const s = getSelection(); if (s) s.removeAllRanges(); }
});
P.addEventListener('change', e => { if (e.target.type === 'color') { last[open] = e.target.value; keep('pen', last); apply(open + ':' + e.target.value); } });
// 꾸민 곳을 누르면 그대로 골라짐 → 지우개 · 다른 색
const onMark = e => { const s = e.target.closest && e.target.closest('span[data-mk]'); if (!s || !own() || e.target.closest('a')) return; const p = H.cur(), m = (p.mk || []).find(x => x.id === s.dataset.mk), r = root(), z = r.ownerDocument.getSelection(); if (!m || !z.isCollapsed) return; const g = M.range(r, m); if (g) { touchT = Date.now(); z.removeAllRanges(); z.addRange(g); } };

/* 글이 그려진 뒤: 보기 설정 + 꾸민 곳 (HTML 글은 틀이 열린 다음) */
const dress = p => {
    const b = $('#body'); if (!b) return; fit(p); const go = () => { const r = root(); if (!r) return; fit(p); if (p.mk) M.paint(r, p.mk); if (own()) { watch(r.ownerDocument); if (!r._on) { r._on = 1; r.addEventListener('click', onMark); } } if (jump) { const s = r.querySelector(`[data-mk="${jump}"]`), id = jump; jump = ''; if (s) { const f = r.ownerDocument.defaultView.frameElement, y = s.getBoundingClientRect().top + (f ? f.getBoundingClientRect().top : 0) + scrollY - innerHeight * .4; scrollTo({ top: y, behavior: 'auto' }); $$(`[data-mk="${id}"]`, r).forEach(x => x.animate([{ outline: '6px solid rgba(227,183,60,.35)' }, { outline: '6px solid rgba(227,183,60,0)' }], { duration: 1600 })); } } };
    b.addEventListener('framed', go); go();
};
const lay = (p, b) => { const go = () => { fit(p, b); const r = root(b); if (r && p.mk) M.paint(r, p.mk); }; b.addEventListener('framed', go); go(); };   // 카드 팝업의 본문 (보기 설정 · 꾸민 곳은 같고, 고치는 도구는 없음)
const again = p => { const r = root(); if (r) M.paint(r, p.mk || []); fit(p); const h = $('.pb0'); if (h) h.querySelector('.ibs').outerHTML = bar(p); };
let jump = '';
return { view: openView, thFit, bar, dress, lay, again, drawDock, leave: () => { if (V.on()) V.close(); pinned = false; spot = null; show(false); }, to: id => { jump = id; }, isHl: M.isHl };
}
