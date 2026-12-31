/* Notice 안의 Profile 탭: 두 사람 그림 + 이름(누르면 정보) + 접힌 문장(누르면 글)
   기본 글 = 잠긴 모양 묶음 (PACK.duo) → 메뉴 · 예시를 지워도 남아 있음 · 화면에서 고치면 data/a/<이름> (site.duo) 이 먼저
   글 { intro, im(바꾼 그림 pic:…), who: [{ n, s: [[이름, 값] × 4], l: [[이름, 값]] } × 2], f: [{ t, s, b }] }
   duo(X, H) → { id, on, html, fill(상자) 빈 칸 채우기, img() 그림이 다 오면 } · H { db, PK, img, say, oops, sync } */
import { esc, $, $$, ib, calm, phone, pickFile } from './kit.js?v=30';
export const ID = 'notice/pair';
export function duo(X, H) {
    let doc = null, key, open = null, wait = null; const HOLD = {}, name = () => H.db().site.duo || '';   // HOLD = 고치다 만 글
    const base = async () => JSON.parse(new TextDecoder().decode(await X.D.art(H.PK.duo)));
    const load = () => { const k = name(); if (wait && key === k) return wait; key = k; doc = null; return wait = (async () => { const d = k ? await X.D.duo() : await base(); if (key === k) doc = d; return d; })().catch(e => { if (key === k) wait = null; throw e; }); };
    const pic = d => d.im ? X.D.pic(d.im) : H.img('duo');
    const img = async () => { const m = new Image(); m.src = await pic(await load()); await m.decode().catch(() => {}); };
    const own = () => H.db().write, vis = t => esc(t).replace(/\n/g, '<br>');
    const card = (w, i) => `<div class="dz-w dz-card" id="dc${i}"><div><div class="dz-c"><dl>${w.s.map(([k, v], j) => `<div${j === 3 ? ' class="gold"' : ''}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${w.l.filter(x => x[1]).map(([k, v]) => `<p><b>${esc(k)}</b> // ${esc(v)}</p>`).join('')}${own() ? ib('dw', 'pen', '정보 고치기', ` data-i="${i}"`) : ''}</div></div></div>`;
    const nm = (w, i) => `<button type="button" class="dz-n" data-f="dc${i}" aria-expanded="false" aria-controls="dc${i}" lang="en">${esc(w.n)}</button>`;
    const inner = d => `<div class="dz-fig"><img alt="" draggable="false"><svg aria-hidden="true">${[0, 1].map(() => '<g><path class="u"/><path/><circle r="5"/></g>').join('')}</svg>${d.who.map(nm).join('')}${card(d.who[1], 1)}</div>
<div class="dz-l">${card(d.who[0], 0)}<div class="dz-in"><p>${vis(d.intro)}</p>${own() ? `<span>${ib('di', 'pen', '첫 줄 고치기')}${ib('dp', 'view', '그림 바꾸기')}</span>` : ''}</div>${d.f.map((f, i) => `<button type="button" class="dz-t" data-f="df${i}" aria-expanded="false" aria-controls="df${i}"><span>${esc(f.t)}</span></button><div class="dz-w" id="df${i}"><div><div class="dz-i">${text(f, i)}</div></div></div>`).join('')}</div>`;
    const text = (f, i) => `${f.s ? `<p class="dz-s">${vis(f.s)}</p>` : ''}<div class="tx" data-b="${i}"></div>${own() ? `<p class="dz-e">${ib('de', 'pen', '글 고치기', ` data-i="${i}"`)}</p>` : ''}`;
    const body = b => { const f = doc.f[+b.dataset.b]; if (f && f.b) X.mount(b, f.b, {}); };
    /* 이름 자리와 선: 그림 크기를 따라감 */
    const lay = el => {
        const F = $('.dz-fig', el), im = $('img', F), W = im.offsetWidth, h = im.offsetHeight; if (!W || !h) return; const sm = phone(), top = im.offsetTop, L = im.offsetLeft;
        $$('.dz-n', F).forEach((b, i) => {
            const g = $$('g', F)[i], s = i ? 1 : -1, x = L + W * (i ? .793 : .283), y = top + h * (i ? .72 : .13), low = i && (sm || W < 400), ry = low ? top + h + 12 : y - 38, k = low ? 12 : 15, w = b.offsetWidth, t = b.offsetHeight;
            const rx = Math.max(24, Math.min(F.offsetWidth - 18, x + s * (40 + k))), bx = rx - s * k, far = Math.hypot(bx - rx, y - ry), end = L + W * .285;
            $$('path', g).forEach(p => p.setAttribute('d', `M${rx + (bx - rx) / far * 5} ${ry + (y - ry) / far * 5}L${bx} ${y}H${x}`)); const c = $('circle', g); c.setAttribute('cx', rx); c.setAttribute('cy', ry);
            const want = rx - w / 2, l = i ? Math.min(Math.max(want, low ? 0 : L + W * .8), F.offsetWidth - w - (sm ? 16 : 0)) : sm ? Math.max(16, want) : Math.min(want, end - w); b.style.left = l + 'px'; b.style.top = (low ? ry + 4 : ry - t - 1) + 'px';
            if (i) { $('.dz-card', F).style.top = sm ? '' : (low ? ry + t + 12 : y + 8) + 'px'; F.style.setProperty('--nm', t + 22 + 'px'); }
        });
    };
    const see = new ResizeObserver(l => l.forEach(e => { const d = e.target.closest('.duo'); if (d) lay(d); else see.unobserve(e.target); })); document.fonts.addEventListener('loadingdone', () => $$('.duo.ok').forEach(lay));
    const put = (el, d) => {
        el.innerHTML = inner(d); el.classList.add('ok'); const m = $('.dz-fig img', el); see.observe(m); $$('[data-b]', el).forEach(body); if (open) turn(el, open, true, true);
        pic(d).then(u => { m.src = u; return m.decode(); }).catch(e => console.warn(e)).then(() => { lay(el); el.classList.add('in'); });
    };
    const fill = box => $$('.duo:not(.ok)', box).forEach(el => { const go = d => { if (el.isConnected || el.parentNode) put(el, d); }; if (doc && key === name()) return go(doc); load().then(go).catch(e => { console.warn(e); el.innerHTML = `<p class="dz-no">${esc(e.message)}</p>`; el.classList.add('ok', 'in'); }); });
    /* 하나만 펴짐 */
    const turn = (el, id, y, still) => { open = y ? id : null; $$('[data-f]', el).forEach(b => { const on = y && b.dataset.f === id, w = $('#' + b.dataset.f, el); b.setAttribute('aria-expanded', on); w.classList.toggle('on', on); w.inert = !on; if (on && !still) setTimeout(() => { if (open === id && w.isConnected) w.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }, calm ? 0 : 680); }); };
    const save = async fn => { H.say('저장하고 있어요', 1); await X.D.saveDuo(async cur => { const d = cur || await base(); fn(d); return d; }); H.sync(); await load(); const el = $('.pnl:not(.gone) .duo'); if (el) put(el, doc); H.say('저장했어요', 0, 1); };
    const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
    const form = (el, i) => {
        const f = doc.f[i], v = HOLD[i] || [f.t, f.s, f.b], box = $('#df' + i + ' .dz-i', el); box.innerHTML = `<form class="dz-f">${[['문장', 1], ['회색 글씨', 1], ['글', 8]].map(([n, r], j) => `<label><span>${n}</span><textarea rows="${r}" ${j === 2 ? 'class="b"' : ''}>${esc(v[j])}</textarea></label>`).join('')}<p><button type="button" data-no>취소</button><button type="submit">저장</button></p></form>`;
        const o = $('form', box), T = $$('textarea', o), back = () => { delete HOLD[i]; box.innerHTML = text(doc.f[i], i); $$('[data-b]', box).forEach(body); }; T.forEach(grow);
        o.oninput = e => { grow(e.target); HOLD[i] = T.map(t => t.value); };
        o.onkeydown = e => { if (e.key === 'Enter' && e.target === T[0]) e.preventDefault(); };
        $('[data-no]', o).onclick = async () => { if (!HOLD[i] || await UI.yes('고친 내용을 버릴까요?')) back(); };
        o.onsubmit = async e => { e.preventDefault(); const [t, s, b] = T.map(t => t.value.trim()), ok = $('[type=submit]', o); if (!t) return H.say('문장을 적어 주세요'); ok.disabled = true; try { await save(d => { Object.assign(d.f[i], { t: t.replace(/\n/g, ' '), s, b }); }); delete HOLD[i]; } catch (er) { ok.disabled = false; H.oops(er); } };
    };
    addEventListener('beforeunload', e => { if (Object.keys(HOLD).length) { e.preventDefault(); e.returnValue = ''; } });
    document.addEventListener('click', async e => {
        const el = e.target.closest('.duo'), b = el && e.target.closest('button'); if (!b) return; if (b.dataset.f) return turn(el, b.dataset.f, open !== b.dataset.f); const a = b.dataset.a; if (!own() || !doc) return;
        try {
            if (a === 'de') form(el, +b.dataset.i);
            if (a === 'di') { const r = await UI.ask({ title: '첫 줄', fields: [{ value: doc.intro, area: 1 }], ok: '저장' }); if (r) await save(d => { d.intro = r[0].trim(); }); }
            if (a === 'dw') { const i = +b.dataset.i, w = doc.who[i], r = await UI.ask({ title: w.n, fields: [{ label: '이름', value: w.n }, ...w.s.concat(w.l).map(([k, v]) => ({ label: k, value: v }))], ok: '저장' }); if (r && r[0].trim()) await save(d => { const x = d.who[i]; x.n = r[0].trim(); x.s.concat(x.l).forEach((y, j) => { y[1] = r[j + 1].trim(); }); }); }
            if (a === 'dp') { const [f] = await pickFile('image/*'); if (!f) return; const [r] = await X.D.upload([f], (i, n, p) => H.say('사진 올리는 중', 1, 0, p)); await save(d => { d.im = r; }); }
        } catch (er) { H.oops(er); }
    });
    return { on: h => h === ID, html: () => '<div class="duo"></div>', fill, img };
}
