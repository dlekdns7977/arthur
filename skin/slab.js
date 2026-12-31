/* Notice 안의 검은 탭 공통 (Profile = duo.js · Prompt = prm.js): 자료 읽기 · 탭 바로 밑 연필 하나로 한 번에 고치기 · HTML 로 바꾸기
   기본 글 = 잠긴 모양 묶음 (PACK[key]) → 메뉴 · 예시를 지워도 남아 있음 · 고치면 data/a/<이름> (site[key]) 이 먼저
   글 { …탭마다 다름, h(HTML), on: 'h' 면 HTML 로 보임 } · 사진 = pic:…(올린 것) · art:…(모양 묶음) · File(고르기만 하고 아직 저장 전)
   slab(X, H, { key, id, cls, html(글), ready(칸, 글), form(글, F) → 요소들, pics(글) → [[묶음, 자리]], check(글) → 모자란 것, read(HTML 글) → 칸에 채울 것, first(글) → 먼저 받을 사진 })
   F: one 글 칸 · sec 접히는 묶음 · list 늘리고 줄이고 끌어서 옮기는 줄들 · head 작은 제목 · dirty() */
import { $, $$, ic, ib, calm, pickFile, drag, EASE } from './kit.js?v=39';
import { intake } from '../engine/card.js?v=39';
export const mk = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k.filter(x => x != null)); return e; };
export const btn = (c, name, fn, icon) => { const b = mk('button', c, icon ? null : name); b.type = 'button'; if (icon) { b.innerHTML = ic(icon); b.setAttribute('aria-label', name); } b.onclick = fn; return b; };
const PIC = /^(pic:|data:)/, doc1 = t => new DOMParser().parseFromString(t, 'text/html'), holes = h => [...doc1(h).querySelectorAll('img')].filter(i => !PIC.test(i.getAttribute('src') || '')).length;
let uid = 0;
export function slab(X, H, o) {
    let doc = null, key, wait = null, held = null; const BLOB = new WeakMap(), name = () => H.db().site[o.key] || '', own = () => H.db().write;   // held = 고치던 것 { v 글, was 열 때 파일 이름, ch 고쳤는지, op 펴 둔 묶음 }
    const base = async () => JSON.parse(new TextDecoder().decode(await X.D.art(H.PK[o.key])));
    const load = () => { const k = name(); if (wait && key === k) return wait; key = k; doc = null; return wait = (async () => { const d = k ? await X.D.tab(o.key) : await base(); if (key === k) doc = d; return d; })().catch(e => { if (key === k) wait = null; throw e; }); };
    const url = (r, small) => { if (r instanceof File) { if (!BLOB.has(r)) BLOB.set(r, URL.createObjectURL(r)); return Promise.resolve(BLOB.get(r)); } return /^art:/.test(r) ? H.img(r.slice(4)) : X.D.pic(r, small); };
    const show = (im, r, small) => url(r, small).then(u => { im.src = u; return im.decode(); }).catch(e => console.warn(e));
    const isH = d => d.on === 'h' && !!d.h;
    const img = async () => { const d = await load(); if (!isH(d)) await show(new Image(), o.first(d)); };
    const put = (el, d) => {
        if (held && own()) return edit(el); const h = isH(d); el.className = o.cls + ' ok' + (h ? ' raw' : '');
        el.innerHTML = (own() ? `<p class="ed-p">${ib('ed', 'pen', '고치기')}</p>` : '') + (h ? '<div class="tx ed-h" data-bare></div>' : o.html(d));
        if (h) { X.mount($('.ed-h', el), d.h, { html: 1 }); el.classList.add('in'); } else o.ready(el, d);
    };
    const fill = box => $$('.' + o.cls + ':not(.ok)', box).forEach(el => { const go = d => { if (el.isConnected || el.parentNode) put(el, d); }; if (doc && key === name()) return go(doc); load().then(go).catch(e => { console.warn(e); el.replaceChildren(mk('p', 'dz-no', e.message)); el.classList.add('ok', 'in'); }); });
    const live = () => $('.pnl:not(.gone):not(.next) .' + o.cls), swap = (el, fn) => { fn(); if (!calm) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' }); const t = el.getBoundingClientRect().top + scrollY - 150; if (scrollY > t) scrollTo(0, Math.max(0, t)); };

    /* ── 고치는 화면 ── */
    const grow = t => { if (!t.classList.contains('code')) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } };
    const F = {
        dirty: () => { held.ch = 1; }, url, show,
        one: (label, x, k, p = {}) => {
            const t = mk('textarea', p.cls); t.rows = p.rows || 1; t.value = x[k] || ''; if (p.ph) t.placeholder = p.ph; t.spellcheck = false;
            t.oninput = () => { if (p.line && /\n/.test(t.value)) t.value = t.value.replace(/\n/g, ' '); x[k] = t.value; F.dirty(); grow(t); if (p.on) p.on(t.value); }; if (p.line) t.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) e.preventDefault(); };
            return mk('label', 'ed-f' + (p.half ? ' half' : ''), mk('span', '', label), t);
        },
        head: t => mk('h3', 'ed-t', t),
        /* 접히는 묶음: 제목 줄을 누르면 펴짐 · x = 이 묶음의 글 (펴 둔 것을 기억하는 열쇠) */
        sec: (title, x, kids, p = {}) => {
            const n = mk('span', '', title() || p.none || ''), b = btn('ed-n', '', () => set(!held.op.has(x), 1)), w = mk('div', 'dz-w', mk('div', '', mk('div', 'ed-i', ...kids))), e = mk('section', 'ed-s', mk('div', 'ed-r', p.grip ? btn('ib ed-g', '끌어서 옮기기', null, 'grip') : null, b, p.del ? btn('ib', '빼기', p.del, 'bin') : null), w); b.append(n); b.insertAdjacentHTML('beforeend', ic('dn1'));
            const set = (y, m) => { y ? held.op.add(x) : held.op.delete(x); w.classList.toggle('on', y); w.inert = !y; b.setAttribute('aria-expanded', y); if (y) { $$('textarea', w).forEach(grow); if (m) setTimeout(() => { if (e.isConnected && w.classList.contains('on')) { const r = e.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 80) scrollBy({ top: Math.min(r.top - 90, r.bottom - innerHeight + 90 > 0 ? r.bottom - innerHeight + 90 : r.top - 90), behavior: calm ? 'auto' : 'smooth' }); } }, calm ? 0 : 660); } };
            e.name = () => { n.textContent = title() || p.none || ''; n.classList.toggle('no', !title()); }; e.name(); set(held.op.has(x)); e.open = () => set(true, 1); return e;
        },
        list: (arr, make, add, blank, empty) => {
            const box = mk('div', 'ed-l'), IDS = new Map(); box.dataset.drag = '';
            const row = x => { const id = 'x' + ++uid; IDS.set(id, x); const e = make(x, async () => { if (!empty(x) && !await UI.yes('이걸 뺄까요?', { ok: '빼기' })) return; arr.splice(arr.indexOf(x), 1); IDS.delete(id); held.op.delete(x); F.dirty(); if (calm) return e.remove(); e.style.overflow = 'hidden'; e.animate([{ height: e.offsetHeight + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 360, easing: EASE, fill: 'forwards' }).finished.then(() => e.remove()); }); e.dataset.id = id; return e; };
            box.append(...arr.map(row)); drag(box, '.ed-g', ids => { arr.splice(0, arr.length, ...ids.map(i => IDS.get(i))); F.dirty(); });
            return mk('div', '', box, btn('ed-a', add, () => { const x = blank(); arr.push(x); F.dirty(); const e = row(x); box.append(e); e.open(); const t = $('textarea', e); if (t) t.focus({ preventScroll: true }); }));
        },
        pick: async many => { const l = await pickFile('image/*', many); if (l.length) { F.dirty(); if (held.v.on !== 'h' && !held.pic) { held.pic = 1; held.meta(); } } return l; }
    };
    const code = v => {   // HTML 쪽
        const pv = mk('div', 'tx ed-h'), t = mk('textarea', 'code'), miss = mk('div', 'ed-m'); pv.dataset.bare = ''; t.spellcheck = false; t.placeholder = '여기에 HTML 을 붙여넣어도 돼요'; t.value = v.h || ''; let tm;
        const see = () => { t.value = v.h || ''; pv.replaceChildren(); pv.hidden = !v.h; if (v.h) X.mount(pv, v.h, { html: 1 }); const n = v.h ? holes(v.h) : 0; miss.replaceChildren(...(n ? [mk('p', '', `안 보이는 사진이 ${n}장 있어요. 이 순서대로 골라서 넣어 주세요.`), btn('ed-a', '사진 넣기', () => run(async () => { const f = await F.pick(1); if (!f.length) return; const r = await up(f), d = doc1(v.h); [...d.querySelectorAll('img')].filter(i => !PIC.test(i.getAttribute('src') || '')).forEach((i, k) => { if (r[k]) { i.setAttribute('src', r[k]); i.removeAttribute('srcset'); i.removeAttribute('hidden'); } }); v.h = (d.head.innerHTML + d.body.innerHTML).trim(); see(); }))] : [])); };
        const run = async fn => { try { await fn(); H.hush(); } catch (e) { H.oops(e); } };
        const take = s => run(async () => { const got = o.read && o.read(s); F.dirty(); if (got) { Object.assign(v, got); delete v.on; held.note = '파일에 있던 글을 칸에 채웠어요. 보고 저장하면 돼요.'; return held.draw(); } H.say('HTML 읽는 중', 1); const r = await intake(s, up); if (!r.html) throw new Error('파일에서 보여 줄 것을 찾지 못했어요'); v.h = r.html; see(); });
        t.oninput = () => { v.h = t.value; F.dirty(); clearTimeout(tm); tm = setTimeout(() => { const s = t.selectionStart; see(); if (document.activeElement === t) t.setSelectionRange(s, s); }, 700); };
        t.addEventListener('paste', e => { const s = e.clipboardData ? e.clipboardData.getData('text/plain') : ''; if (/<(!doctype|html|body)\b|data:image\//i.test(s)) { e.preventDefault(); take(s); } }); setTimeout(see);
        return [mk('p', 'ed-q', '저장하면 이 탭이 HTML 그대로 보여요. 글 쪽에 쓴 것은 지워지지 않아서 언제든 다시 돌아갈 수 있어요.'), btn('ed-a up', 'HTML 파일 올리기', async () => { const [f] = await pickFile('.html,.htm,text/html'); if (f) take(await f.text()); }), miss, mk('label', 'ed-f', mk('span', '', 'HTML'), t), pv];
    };
    const up = (f, keep) => X.D.upload(f, (i, n, p) => H.say(`사진 올리는 중 ${i}/${n}`, 1, 0, p), keep);
    const edit = el => {
        if (!held) held = { v: structuredClone(doc), was: name(), ch: 0, op: new Set() }; const me = held, v = me.v, body = mk('div', 'ed-b'), tabs = mk('p', 'ed-k');
        const ok = btn('ok', '저장', () => save()), no = btn('', '취소', async () => { if (me.ch && !await UI.yes('고친 내용을 버릴까요?', { ok: '버리기' })) return; held = null; swap(el, () => put(el, doc)); });
        const ck = mk('input'), cw = mk('label', 'ck ed-w', ck, mk('em', '', '메타데이터 지우기'), mk('small', '', UI.meta)); ck.type = 'checkbox'; ck.checked = !me.keep; ck.onchange = () => { me.keep = !ck.checked; };
        me.meta = () => { const y = me.pic && me.v.on !== 'h'; if (cw.hidden === !y) return; cw.hidden = !y; if (y && !calm) cw.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' }); }; cw.hidden = true;   // 새 사진을 골랐을 때만 저장 줄 위에
        me.draw = () => { const h = v.on === 'h'; [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', !!i === h)); body.replaceChildren(...(me.note ? [mk('p', 'ed-q', me.note)] : []), ...(h ? code(v) : o.form(v, F))); me.note = ''; me.meta(); $$('textarea', body).forEach(grow); if (!calm) body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'ease' }); };
        const go = h => () => { if ((v.on === 'h') === h) return; h ? v.on = 'h' : delete v.on; me.ch = 1; me.draw(); }; tabs.append(btn('', '글', go(false)), btn('', 'HTML', go(true)));
        const save = async () => {
            const bad = v.on === 'h' ? !(v.h || '').trim() && 'HTML 파일을 먼저 올려 주세요' : o.check(v); if (bad) return H.say(bad); ok.disabled = no.disabled = true; H.say('저장하고 있어요', 1);
            try {
                const at = o.pics(v).filter(([b, k]) => b[k] instanceof File); if (at.length) { const r = await up(at.map(([b, k]) => b[k]), me.keep); at.forEach(([b, k], i) => { b[k] = r[i]; }); H.say('저장하고 있어요', 1); }
                await X.D.saveTab(o.key, v, me.was); held = null; H.sync(); const d = await load(), e = live(); if (e) swap(e, () => put(e, d)); H.say('저장했어요', 0, 1);
            } catch (e) { if ('now' in e) me.was = e.now; ok.disabled = no.disabled = false; H.oops(e); }
        };
        el.className = o.cls + ' ok in ed0'; el.replaceChildren(tabs, body, mk('div', 'ed-z', cw, no, ok)); me.draw(); document.fonts.ready.then(() => $$('textarea', body).forEach(grow));
    };
    addEventListener('beforeunload', e => { if (held && held.ch) { e.preventDefault(); e.returnValue = ''; } });
    document.addEventListener('click', e => { const b = e.target.closest('.' + o.cls + ' [data-a=ed]'); if (b && own() && doc) { const el = b.closest('.' + o.cls); swap(el, () => edit(el)); } });
    return { id: o.id, html: () => `<div class="${o.cls}"></div>`, fill, img, url, show, live, doc: () => doc };
}
