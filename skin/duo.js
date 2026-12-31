/* Notice 안의 Profile 탭: 두 사람 그림 + 이름(누르면 정보) + 접힌 문장(누르면 글) · 자료와 고치기 = slab.js
   글 { intro, im(바꾼 그림 pic:…), who: [{ n, s: [[이름, 값] × 4], l: [[이름, 값]] } × 2], f: [{ t, s, b }] } */
import { esc, $, $$, phone, glide } from './kit.js?v=48';
import { slab, mk, btn } from './slab.js?v=48';
export const ID = 'notice/pair';
/* 같은 짜임의 HTML(details 로 접힌 글)이면 칸에 채울 글로 */
const read = t => {
    const d = new DOMParser().parseFromString(t, 'text/html'), all = [...d.querySelectorAll('details')], P = all.filter(x => x.querySelector('dl')), T = all.filter(x => !x.querySelector('dl')); if (P.length !== 2 || !T.length) return null;
    const txt = e => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('br').forEach(b => b.replaceWith('\n')); c.querySelectorAll('p,div,li').forEach(x => x.append('\n\n')); return c.textContent.replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); }, sum = x => txt(x.querySelector('summary')).replace(/\s+/g, ' ');
    const intro = d.querySelector('#intro') || [...d.querySelectorAll('p')].find(p => !p.closest('details') && p.textContent.trim());
    return { intro: txt(intro), who: P.map(x => { const s = [...x.querySelectorAll('dl dt')].slice(0, 4).map(k => [txt(k), txt(k.nextElementSibling)]); while (s.length < 4) s.push(['', '']); return { n: sum(x), s, l: [...x.querySelectorAll('p')].map(p => { const b = p.querySelector('b,strong'), k = txt(b); return [k, txt(p).slice(k.length).replace(/^\s*(\/\/|:)\s*/, '')]; }).filter(y => y[1]) }; }), f: T.map(x => { const s = x.querySelector('.sub'), b = x.querySelector('.body'); if (b) return { t: sum(x), s: txt(s), b: txt(b) }; const c = x.cloneNode(true); c.querySelectorAll('summary,.sub').forEach(y => y.remove()); return { t: sum(x), s: txt(s), b: txt(c) }; }) };
};
export function duo(X, H) {
    let open = null; const vis = t => esc(t).replace(/\n/g, '<br>');
    const card = (w, i) => `<div class="dz-w dz-card" id="dc${i}"><div><div class="dz-c"><dl>${w.s.map(([k, v], j) => `<div${j === 3 ? ' class="gold"' : ''}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${w.l.filter(x => x[1]).map(([k, v]) => `<p><b>${esc(k)}</b> // ${esc(v)}</p>`).join('')}</div></div></div>`;
    const nm = (w, i) => `<button type="button" class="dz-n" data-f="dc${i}" aria-expanded="false" aria-controls="dc${i}" lang="en">${esc(w.n)}</button>`;
    const html = d => `<div class="dz-fig"><img alt="" draggable="false"><svg aria-hidden="true">${[0, 1].map(() => '<g><path class="u"/><path/><circle r="5"/></g>').join('')}</svg>${d.who.map(nm).join('')}${card(d.who[1], 1)}</div>
<div class="dz-l">${card(d.who[0], 0)}<div class="dz-in"><p>${vis(d.intro)}</p></div>${d.f.map((f, i) => `<button type="button" class="dz-t" data-f="df${i}" aria-expanded="false" aria-controls="df${i}"><span>${esc(f.t)}</span></button><div class="dz-w" id="df${i}"><div><div class="dz-i">${f.s ? `<p class="dz-s">${vis(f.s)}</p>` : ''}<div class="tx" data-b="${i}"></div></div></div></div>`).join('')}</div>`;
    /* 이름 자리와 선: 그림 크기를 따라감 */
    const lay = el => {
        const F = $('.dz-fig', el), im = F && $('img', F); if (!im) return; const W = im.offsetWidth, h = im.offsetHeight; if (!W || !h) return; const sm = phone(), top = im.offsetTop, L = im.offsetLeft;
        $$('.dz-n', F).forEach((b, i) => {
            const g = $$('g', F)[i], s = i ? 1 : -1, x = L + W * (i ? .793 : .283), y = top + h * (i ? .72 : .13), low = i && (sm || W < 400), ry = low ? top + h + 12 : y - 38, k = low ? 12 : 15, w = b.offsetWidth, t = b.offsetHeight;
            const rx = Math.max(24, Math.min(F.offsetWidth - 18, x + s * (40 + k))), bx = rx - s * k, far = Math.hypot(bx - rx, y - ry), end = L + W * .285;
            $$('path', g).forEach(p => p.setAttribute('d', `M${rx + (bx - rx) / far * 5} ${ry + (y - ry) / far * 5}L${bx} ${y}H${x}`)); const c = $('circle', g); c.setAttribute('cx', rx); c.setAttribute('cy', ry);
            const want = rx - w / 2, l = i ? Math.min(Math.max(want, low ? 0 : L + W * .8), F.offsetWidth - w - (sm ? 16 : 0)) : sm ? Math.max(16, want) : Math.min(want, end - w); b.style.left = l + 'px'; b.style.top = (low ? ry + 4 : ry - t - 1) + 'px';
            if (i) { $('.dz-card', F).style.top = sm ? '' : (low ? ry + t + 12 : y + 8) + 'px'; F.style.setProperty('--nm', t + 22 + 'px'); }
        });
    };
    const see = new ResizeObserver(l => l.forEach(e => { const d = e.target.closest('.duo'); if (d) lay(d); else see.unobserve(e.target); })); document.fonts.addEventListener('loadingdone', () => $$('.duo.ok').forEach(lay));
    const ready = (el, d) => {
        const m = $('.dz-fig img', el); see.observe(m); $$('[data-b]', el).forEach(b => { const f = d.f[+b.dataset.b]; if (f && f.b) X.mount(b, f.b, {}); }); if (open) turn(el, open, true, true);
        S.show(m, d.im || 'art:duo').then(() => { lay(el); el.classList.add('in'); });
    };
    /* 하나만 펴짐 */
    const turn = (el, id, y, still) => {
        const l = $$('[data-f]', el), ch = l.map(b => $('#' + b.dataset.f, el)).filter(w => w.classList.contains('on') !== (y && w.id === id)); open = y ? id : null;
        const set = () => l.forEach(b => { const on = y && b.dataset.f === id, w = $('#' + b.dataset.f, el); b.setAttribute('aria-expanded', on); w.classList.toggle('on', on); w.inert = !on; }); still ? set() : glide(l.find(b => b.dataset.f === id), ch, set);
    };
    const form = (v, F) => {
        const im = mk('img'), see = () => { F.show(im, v.im || 'art:duo', 1); back.hidden = !v.im; }, back = btn('', '처음 그림으로', () => { delete v.im; F.dirty(); see(); }); see();
        const who = (w, i) => { const s = F.sec(() => w.n, w, [F.one('이름', w, 'n', { line: 1, cls: 'big', on: () => s.name() }), mk('div', 'ed-4', ...w.s.map(x => F.one(x[0], x, 1, { line: 1 }))), ...w.l.map(x => F.one(x[0], x, 1, { line: 1 }))]); return s; };
        return [F.head('그림'), mk('div', 'ed-im', im, mk('p', '', btn('', '그림 바꾸기', async () => { const [f] = await F.pick(); if (f) { v.im = f; see(); } }), back)), F.one('그림 아래 첫 글', v, 'intro', { rows: 2 }), F.head('두 사람'), ...v.who.map(who), F.head('문장'),
            F.list(v.f, (f, del) => { const s = F.sec(() => f.t, f, [F.one('문장', f, 't', { line: 1, cls: 'big', on: () => s.name() }), F.one('회색 글씨', f, 's'), F.one('글', f, 'b', { rows: 8, ph: '눌렀을 때 나오는 글이에요. 빈 줄로 문단을 나눠요.' })], { grip: 1, del, none: '새 문장' }); return s; }, '문장 더하기', () => ({ t: '', s: '', b: '' }), f => !(f.t + f.s + f.b).trim())];
    };
    const S = slab(X, H, { key: 'duo', id: ID, cls: 'duo', html, ready, form, read, first: d => d.im || 'art:duo', pics: v => [[v, 'im']], check: v => { for (const f of v.f) for (const k in f) f[k] = f[k].trim(); v.intro = v.intro.trim(); if (v.who.some(w => !(w.n = w.n.trim()))) return '이름을 적어 주세요'; if (v.f.some(f => !f.t)) return '빈 문장이 있어요. 적거나 빼 주세요'; } });
    document.addEventListener('click', e => { const b = e.target.closest('.duo:not(.ed0) [data-f]'); if (b) turn(b.closest('.duo'), b.dataset.f, open !== b.dataset.f); });
    return S;
}
