/* 카드 팝업: 글 하나를 화면은 그대로 둔 채 카드로 띄움 (스티커 → H.pop(글, 누른 것)) · 글 · Chat · Thread · HTML · 잠긴 글 다 됨 · 사진은 크게 보기로
   본문이 다 준비된 다음에 누른 자리에서 스르르 커짐 · 닫기 = × · 바깥 · Esc · 다른 화면으로 가면 저절로 · 고치기는 '전체 화면으로 보기' 에서 */
import { esc, $, ic, ib, phone, rise } from './kit.js?v=109';
export function popup(H) {
const D = H.X.D, main = H.main, menu = $('#menu'), el = document.createElement('div'); el.id = 'pop'; el.inert = true; el.className = 'out'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.append(el);
let id = '', n = 0, back = null, dirty = 0;   // dirty = 비밀번호로 열었으니 닫을 때 뒤 화면도 다시
const row = () => H.db().posts.find(p => p.id === id), on = () => el.classList.contains('on');
const html = p => `<article class="popc${H.isH(p) ? ' wide' : ''}"><header><span class="d">${p.th ? '' : H.flags(p) + ' ' + esc(String(p.date || '').replace(/-/g, '.'))}</span><span class="ibs"><a class="ib" href="${esc(H.href(p))}" aria-label="전체 화면으로 보기">${ic('full')}</a>${ib('x', 'x', '닫기')}</span></header><div class="pops">${p.th ? '' : `<h1${H.isH(p) ? ' class="vh"' : ''}>${esc(p.title)}</h1>`}${p.img && !p.ai && !H.isH(p) && !p.th ? `<div class="lead"><img alt="" data-pic="${esc(p.img)}" data-full></div>` : ''}<div id="popb"${H.isH(p) ? ' data-bare' : p.th ? '' : ' class="tx"'}></div>${(p.tags || []).length && !p.th ? `<div class="tags">${p.tags.map(t => `<a href="#tag/${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</div>` : ''}</div></article>`;
const fill = async me => {
    const p = row(); if (!p) return; el.innerHTML = html(p); el.setAttribute('aria-label', p.title || '글'); H.X.paint(el); const b = $('#popb', el), shut = () => H.lockBox(b, p, () => me === n, async () => { H.sync(); dirty = 1; await fill(me); if (me === n) { await H.settled(el, 2600, () => me === n); rise($('.pops', el), 520); } });
    if (p.th) { if (p.lk && p.tx == null && !p.ps) return shut(); b.innerHTML = H.thread(p); return H.X.paint(b); }
    try { const o = await D.body(p); if (me !== n) return; if (o.lk) return shut(); H.X.mount(b, o.b, o); H.lay(p, b); } catch (e) { b.innerHTML = `<p class="d">${esc(e.message)}</p>`; }
};
const open = async (p, from) => {
    if (!on() && id === p.id) return; const me = ++n; id = p.id; dirty = 0; back = from; const r = from.getBoundingClientRect(), w = setTimeout(() => H.wait(true), 300);
    el.className = 'out'; await fill(me); if (me === n) await H.settled(el, 2600, () => me === n); clearTimeout(w); if (me !== n) return; H.wait(false);
    const c = $('.popc', el); c.style.transformOrigin = `${r.left + r.width / 2 - c.offsetLeft}px ${r.top + r.height / 2 - c.offsetTop}px`; c.offsetWidth; H.openMenu(false); el.className = 'on'; el.inert = false; main.inert = menu.inert = true; $('[data-a=x]', el).focus({ preventScroll: true });
};
const close = gone => {
    if (!id) return; const me = ++n, was = on(); id = ''; if (!was) { if (!gone) H.wait(false); return; } el.className = ''; el.inert = true; main.inert = false; menu.inert = phone();
    if (!gone && back && back.isConnected) back.focus({ preventScroll: true }); if (dirty && !gone) H.draw(); setTimeout(() => { if (me === n) { el.innerHTML = ''; el.className = 'out'; } }, 460);
};
let down = null; el.addEventListener('pointerdown', e => { down = e.target; });
el.addEventListener('click', e => {
    const q = s => e.target.closest(s), a = q('a[href^="#"]'), t = q('[data-tp]'); if (q('[data-a=x]') || e.target === el && down === el) return close();
    if (a && a.hash === location.hash) return close(); if (!t) return; const p = H.db().posts.find(x => x.id === t.closest('.tw').dataset.id), l = (p.ps || []).map((r, i) => ({ n: 'pp' + i, title: '', src: z => D.pic(r, z) })); H.big(l, l[+t.dataset.tp]);
});
/* 뒤 화면이 같이 밀리지 않게 */
for (const k of ['wheel', 'touchmove']) el.addEventListener(k, e => { const s = $('.pops', el); if (e.cancelable && !(e.touches && e.touches.length > 1) && !e.ctrlKey && (!s || !s.contains(e.target) || s.scrollHeight <= s.clientHeight + 1)) e.preventDefault(); }, { passive: false });
addEventListener('hashchange', () => close(1));
return { open, close, on };
}
