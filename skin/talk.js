/* 말풍선 메뉴 (board.k 'im'): 대화 하나 = 글 하나 · 목록은 여느 글 목록 그대로, 글을 열면 그 안이 채팅 · 여기 = 만드는 화면 (그리는 것은 engine/bub.js chat)
   본문 = { b 글로 바꾼 것, im 말풍선 묶음 } · 쓰던 것은 이 기기에 남음 (ar_imd) */
import { esc, $, ib, kept, keep, mk, sw, pickFile, sending, ymd } from './kit.js?v=107';
import { chat, faces, people, person, plain, split } from '../engine/bub.js?v=107';
export function talks(H) {
const D = H.X.D, el = mk('div', 'tkp'); el.inert = true; document.body.append(el); let T = null, busy = 0;   // T = { id, board, sub, title, date, im, w 지금 말하는 사람, tx, ed 고치는 말풍선, was }
const right = () => { const l = people(); return (l.find(p => p.b && !p.me) || l[1] || l[0] || { n: '' }).n; }, blank = () => ({ id: '', title: '', date: ymd(new Date()), im: { me: right(), ms: [] }, w: (people().find(p => p.me) || people()[0] || { n: '' }).n, tx: '', ed: -1 });
const save0 = () => { if (!T.id) keep('imd', T.im.ms.length || T.title || T.tx ? { ...T, ed: -1, tx: T.ed < 0 ? T.tx : '' } : null); };
const text = () => T.im.ms.length ? chat(T.im, 1) : '<p class="tkh">아래에서 사람을 고르고 한마디씩 보내 보세요.<br>Hello (안녕) 처럼 괄호로 적으면 번역이 돼요.<br>큰따옴표와 괄호는 채팅에 안 보여요.<br>대사가 있는 글을 붙여넣으면 한 번에 나눠 드려요.</p>';
const body = end => { const b = $('.tks', el); b.innerHTML = text(); H.X.paint(b); if (end) b.scrollTop = b.scrollHeight; };
const foot = f => { $('footer', el).innerHTML = `${T.ed >= 0 ? `<p class="thn"><span>고치는 중</span>${ib('no', 'x', '그만두기')}</p>` : ''}${faces(T.w)}<div class="tkr">${ib('img', 'image', '사진')}${ib('day', 'time', '날짜 · 시각 줄')}<textarea rows="1" placeholder="메시지 (번역)" aria-label="메시지">${esc(T.tx)}</textarea>${ib('send', T.ed >= 0 ? 'ok' : 'go', T.ed >= 0 ? '고치기' : '보내기', T.tx.trim() ? '' : ' disabled')}</div>`; H.X.paint($('footer', el)); const t = $('textarea', el); tall(t); if (f) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } };
const tall = t => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 150) + 'px'; };
const draw = () => { el.innerHTML = `<div class="tkc"><header>${ib('x', 'x', '닫기')}<input class="tkt" maxlength="80" placeholder="제목" aria-label="제목" value="${esc(T.title)}">${ib('save', 'ok', '저장')}</header><div class="tko"><button type="button" data-a="me">오른쪽 · <b>${esc(T.im.me || '없음')}</b></button>${sw('pf', '오른쪽 얼굴', !T.im.nf)}<input class="tkd" type="date" aria-label="날짜" value="${esc(T.date)}"></div><div class="tks"></div><footer></footer></div>`; body(1); foot(); };
const fit = () => { const v = window.visualViewport; if (T && v) { el.style.height = v.height + 'px'; el.style.top = v.offsetTop + 'px'; } }; if (window.visualViewport) for (const n of ['resize', 'scroll']) visualViewport.addEventListener(n, fit);
const show = y => { el.classList.toggle('on', y); el.inert = !y; document.documentElement.style.overflow = y ? 'hidden' : ''; if (y) fit(); };
async function open(p, board, sub) {
    if (T) return; if (p) { let o; try { o = await D.body(p); } catch (e) { return H.oops(e); } T = { ...blank(), id: p.id, title: p.title || '', date: p.date, im: structuredClone(o.im || { me: right(), ms: [] }) }; } else { const k = kept('imd'); T = { ...blank(), ...(k && k.im ? k : {}), board, sub: sub || '', id: '' }; }
    T.was = JSON.stringify([T.title, T.date, T.im]); draw(); show(true);
}
const shut = () => { T = null; show(false); };
async function close() { if (busy) return; if (T.id && (T.was !== JSON.stringify([T.title, T.date, T.im]) || T.tx.trim()) && !await UI.yes('고친 것을 저장하지 않고 닫을까요?', { ok: '닫기' })) return; save0(); const keepIt = !T.id && T.im.ms.length; shut(); if (keepIt) H.say('쓰던 대화는 남겨 뒀어요'); }
async function save() {
    if (busy) return; if (T.tx.trim()) send(); if (!T.im.ms.length) return UI.say('말풍선이 하나도 없어요.'); busy = 1; const p = T.id ? H.db().posts.find(x => x.id === T.id) || {} : { board: T.board, sub: T.sub }, im = T.im, ppl = [...new Set(im.ms.filter(m => m.w).map(m => person(m.w).n.split(' ')[0]))], t = T;
    H.say('저장하는 중이에요', 1);
    try {
        const id = await D.publish({ ...p, id: t.id, title: t.title.trim() || ppl.join(' · ') || '대화', date: t.date || ymd(new Date()), im, x: im.ms.map(m => (m.t || '').split('\n')[0]).filter(Boolean).join(' ').slice(0, 110), lock: p.lk, pw: p.lk ? D.lockOf(t.id).pw : '' }, plain(im));
        if (!t.id) keep('imd', null); busy = 0; shut(); H.sync(); const q = H.db().posts.find(x => x.id === id); if (q) { const h = H.href(q); if (location.hash === h) H.draw(); else location.hash = h.slice(1); } H.say('저장했어요', 0, t.id ? 1 : 0);
    } catch (e) { busy = 0; H.oops(e); }
}
function send(i) { const t = T.tx.replace(/^\s+|\s+$/g, ''), e = T.ed; if (!t && !i) return; if (e >= 0) { const m = { ...T.im.ms[e], w: T.w, t }; if (m.d != null) { T.im.ms[e] = { d: t }; } else T.im.ms[e] = m; } else T.im.ms.push({ w: T.w, ...(t ? { t } : {}), ...(i ? { i } : {}) }); T.tx = ''; T.ed = -1; save0(); body(e < 0); foot(1); }
async function pics(fs) { const o = fs.length && await UI.photo(fs.length); if (!o) return; busy = 1; try { for (const r of await D.upload(fs, (i, n, f) => H.say(sending(i, n), 1, 0, f), o.keep)) T.im.ms.push({ w: T.w, i: r }); H.hush(); save0(); body(1); } catch (e) { H.oops(e); } busy = 0; }
async function tap(i) {
    const m = T.im.ms[i], n = T.im.ms.length, c = await UI.ask({ title: m.d != null ? '가운데 글' : person(m.w).n, choices: [...(m.t || m.d != null ? [['edit', '고치기']] : []), ...(m.d == null ? [['who', '다른 사람으로']] : []), ...(i ? [['up', '위로']] : []), ...(i < n - 1 ? [['dn', '아래로']] : []), ['bin', '지우기']] }); if (!c || !T) return;
    if (c === 'edit') { T.ed = i; T.tx = m.d != null ? m.d : m.t; if (m.w) T.w = person(m.w).n; return foot(1); }
    if (c === 'who') { const w = await UI.ask({ title: '누가 한 말인가요?', choices: people().map(p => [p.n, p.n]) }); if (!w) return; m.w = w; } if (c === 'bin') T.im.ms.splice(i, 1); if (c === 'up' || c === 'dn') T.im.ms.splice(i + (c === 'up' ? -1 : 1), 0, T.im.ms.splice(i, 1)[0]); if (T.ed >= 0) { T.ed = -1; T.tx = ''; foot(); } save0(); body();
}
el.addEventListener('input', e => { const t = e.target; if (t.matches('.tkt')) T.title = t.value; if (t.matches('.tkd')) T.date = t.value; if (t.matches('textarea')) { T.tx = t.value; tall(t); $('[data-a=send]', el).disabled = !t.value.trim(); } save0(); });
el.addEventListener('keydown', e => { if (e.target.matches('textarea') && e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) { e.preventDefault(); send(); } if (e.key === 'Escape' && !document.querySelector('.cv-ask:not(.out)')) close(); if (e.target.dataset.i && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(+e.target.dataset.i); } });
el.addEventListener('paste', async e => {
    if (!e.target.matches('textarea')) return; const c = e.clipboardData, f = [...c.files].filter(x => /^image\//.test(x.type)); if (f.length) { e.preventDefault(); return pics(f); } const s = c.getData('text/plain'), l = split(s); if (!l || l.length < 2) return;
    e.preventDefault(); const t = e.target, y = await UI.yes(`말풍선 ${l.length}개로 나눌까요?`, { ok: '나누기', no: '그냥 붙여넣기' }); if (y) { T.im.ms.push(...l); save0(); return body(1); } if (t.isConnected) { t.setRangeText(s, t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input', { bubbles: true })); }
});
el.addEventListener('click', async e => {
    if (!T) return; const q = s => e.target.closest(s), a = (q('[data-a]') || { dataset: {} }).dataset.a; let x;
    if (x = q('[data-by]')) { T.w = x.dataset.by; for (const b of el.querySelectorAll('[data-by]')) b.setAttribute('aria-pressed', b === x); $('textarea', el).focus(); return; }
    if (q('[data-cast]')) { if (T.id) { await close(); if (T) return; } else { save0(); shut(); } location.hash = 'manage/cast'; return; }
    if (x = q('.tks [data-i]')) return tap(+x.dataset.i); if (x = q('[data-t=pf]')) { if (T.im.nf) delete T.im.nf; else T.im.nf = 1; x.setAttribute('aria-checked', !T.im.nf); save0(); return body(); }
    if (a === 'x') return close(); if (a === 'save') return save(); if (a === 'send') return send(); if (a === 'no') { T.ed = -1; T.tx = ''; return foot(); } if (a === 'img') return pics(await pickFile('image/*', 1));
    if (a === 'me') { const v = await UI.ask({ title: '오른쪽에 둘 사람', choices: [...people().map(p => [p.n, p.n]), ['-', '없음 (모두 왼쪽)']] }); if (!v) return; T.im.me = v === '-' ? '' : v; $('[data-a=me] b', el).textContent = T.im.me || '없음'; save0(); return body(); }
    if (a === 'day') { const d = new Date(), v = await UI.ask({ title: '가운데에 들어갈 작은 글', fields: [{ value: `${d.getMonth() + 1}월 ${d.getDate()}일 ${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}` }], ok: '넣기' }); if (v && v[0].trim()) { T.im.ms.push({ d: v[0].trim() }); save0(); body(1); } }
});
return { open, on: () => !!T };
}
