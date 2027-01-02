/* 화면 공통 조각: 글자 다듬기 · 요소 만들기 · 나타나는 움직임 · 아이콘 · 판(아래에서 올라오는 창 · 컴퓨터는 왼쪽) · 끌어서 순서 바꾸기 · 꾹 누르기 · 펴고 접기
   두 곳 넘게 쓰는 것은 여기 하나만 (다른 파일에 또 만들지 말 것) */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const mix = s => String(s).split(/([ㄱ-ㅎㅏ-ㅣ가-힣]+)/).map((t, i) => i % 2 ? `<span class="ko">${t}</span>` : esc(t)).join('');
export const phone = () => innerWidth < 900, wide = () => document.documentElement.clientWidth, touch = matchMedia('(hover: none)').matches;
export const EASE = 'cubic-bezier(.4,.02,.12,1)', FLICK = 'cubic-bezier(.22,.7,.2,1)', pad = x => ('0' + x).slice(-2);
export const keep = (k, v) => { try { v == null ? localStorage.removeItem('ar_' + k) : localStorage.setItem('ar_' + k, JSON.stringify(v)); } catch (e) {} }, kept = k => { try { return JSON.parse(localStorage.getItem('ar_' + k)); } catch (e) { return null; } };
export const pickFile = (accept, multi) => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!multi; i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); });
/* 날짜 2026-01-31 · 쉼표로 나눈 태그 → 배열 · 진행 글 */
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, tagsOf = s => s.split(',').map(x => x.trim().replace(/^#/, '')).filter(Boolean), sending = (i, n) => `사진 올리는 중 ${i}/${n}`;
/* 요소 만들기: mk('div', 'a b', 넣을 것 …) · btn(모양, 이름, 누르면, 아이콘) · strip(id) = 아래 아이콘 줄 · pict(주소) = 다 온 사진 */
export const mk = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k.filter(x => x != null)); return e; };
export const btn = (c, name, fn, icon) => { const b = mk('button', c, icon ? null : name); b.type = 'button'; if (icon) { b.innerHTML = ic(icon); b.setAttribute('aria-label', name); } b.onclick = fn; return b; };
export const strip = id => { const e = mk('div', 'strip0'); e.id = id; e.inert = true; document.body.append(e); return e; };
export const pict = async u => { const m = new Image(); m.src = u; await m.decode(); return m; };
/* 스르르 나타나기 · 아래에서 살짝 올라오기 · 눌림 표시 */
export const fade = (e, ms = 420) => { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease' }); };
export const rise = (e, ms) => { e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: FLICK }); };
export const pushed = (l, is) => l.forEach(b => b.setAttribute('aria-pressed', !!is(b)));
export const copy = async t => { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.className = 'pm-x'; a.value = t; document.body.append(a); a.select(); const y = document.execCommand('copy'); a.remove(); if (!y) throw new Error('복사하지 못했어요. 글을 꾹 눌러서 복사해 주세요'); } };
const I = {
    minus: '<path d="M3.500 9h11"/>', power: '<path d="M9 2.800v6M5.6 4.900a5.600 5.600 0 106.800 0"/>', key: '<circle cx="5.7" cy="12.3" r="3.2"/><path d="M8 10L14.7 3.3M12.3 5.7l2.2 2.2M10.2 7.8l1.5 1.5"/>', out: '<path d="M10.5 3H4.800A1.3 1.3 0 003.5 4.300v9.400A1.3 1.3 0 004.8 15h5.700M8 9h7.500M12.8 6.300L15.5 9l-2.7 2.7"/>', x: '<path d="M4 4l10 10M14 4L4 14"/>', l: '<path d="M11 3.500L5.5 9l5.5 5.5"/>', r: '<path d="M7 3.500L12.5 9 7 14.5"/>',
    up: '<path d="M9 14.500v-11M4.5 8L9 3.5 13.5 8"/>', dn: '<path d="M9 3.500v11M4.5 10L9 14.5 13.5 10"/>', pen: '<path d="M3.5 14.500l.8-3.3 7.4-7.400a1.5 1.5 0 012.1 0l.4.4a1.5 1.5 0 010 2.100l-7.4 7.400z"/>', bin: '<path d="M3.5 5h11M7 5V3.500h4V5M5 5l.6 9.500h6.800L13 5M7.6 7.500v4.500M10.4 7.500v4.5"/>', go: '<path d="M3.5 9h11M10 4.500L14.5 9 10 13.5"/>',
    play: '<path d="M6 3.500v11l8.5-5.500z"/>', stop: '<path d="M6 4v10M12 4v10"/>', next: '<path d="M4.5 4.500v9L11 9zM13.5 4.500v9"/>', plus: '<path d="M9 4v10M4 9h10"/>', note: '<path d="M7 13.700V4.200l7-1.500v9"/><circle cx="5" cy="13.7" r="2"/><circle cx="12" cy="11.7" r="2"/>',
    view: '<path d="M2.5 5.500h7M13 5.500h2.500M2.5 12.500H5M8.5 12.500h7"/><circle cx="11.2" cy="5.5" r="1.7"/><circle cx="6.8" cy="12.5" r="1.7"/>', brush: '<path d="M10.8 3.200l4 4-5.3 5.300H5.500v-4zM3 15.300h9"/>', dots: '<circle cx="4" cy="9" r=".6"/><circle cx="9" cy="9" r=".6"/><circle cx="14" cy="9" r=".6"/>', grip: '<path d="M5 6.500h8M5 11.500h8"/>',
    eye: '<path d="M2 9s2.5-4.5 7-4.500S16 9 16 9s-2.5 4.5-7 4.500S2 9 2 9z"/><circle cx="9" cy="9" r="2"/>', eyex: '<path d="M2 9s2.5-4.5 7-4.500S16 9 16 9s-2.5 4.5-7 4.500S2 9 2 9zM3.5 14.500l11-11"/>', heart: '<path d="M9 14.800S2.8 11.2 2.8 7a3.2 3.2 0 016.2-1.200A3.2 3.2 0 0115.2 7c0 4.2-6.2 7.8-6.2 7.800z"/>',
    box: '<path d="M2.5 5.300a1 1 0 011-1H7l1.5 1.700h6a1 1 0 011 1v6.500a1 1 0 01-1 1h-11a1 1 0 01-1-1z"/>', inn: '<path d="M4 3.500v5a2 2 0 002 2h8M10.8 7.300l3.2 3.2-3.2 3.2"/>', undo: '<path d="M6.5 3.500L3 7l3.5 3.500M3.3 7H11a3.7 3.7 0 010 7.400H7"/>', redo: '<path d="M11.5 3.500L15 7l-3.5 3.500M14.7 7H7a3.7 3.7 0 000 7.400h4"/>',
    rub: '<path d="M7 14.500h8M4 10.800l6-6a1.2 1.2 0 011.7 0l2.5 2.500a1.2 1.2 0 010 1.700L8.8 14.500H6.900L4 11.900a.8.8 0 010-1.100zM7.3 7.600l4.2 4.2"/>', tag: '<path d="M3 3.500h5.500l6.3 6.300a1 1 0 010 1.400l-3.6 3.600a1 1 0 01-1.4 0L3 8.500z"/><circle cx="6" cy="6.5" r=".7"/>', save: '<path d="M9 3v8.500M5.5 8L9 11.5 12.5 8M3.5 14.800h11"/>', pile: '<path d="M3 6h9v9H3zM6 3.500h9v9"/>', un: '<path d="M3 3h5v5H3zM10 10h5v5h-5z"/>',
    list: '<path d="M3 5h12M3 9h12M3 13h7"/>', link: '<path d="M7.5 10.500a2.7 2.7 0 003.8 0l2.7-2.700A2.7 2.7 0 0010.2 4l-.8.800M10.5 7.500a2.7 2.7 0 00-3.8 0L4 10.200A2.7 2.7 0 007.8 14l.8-.8"/>',
    copy: '<rect x="6" y="6" width="9" height="9" rx="1.6"/><path d="M12 3.600A1.4 1.4 0 0010.600 3H4.400A1.4 1.4 0 003 4.400v6.200A1.4 1.4 0 003.600 12"/>', dn1: '<path d="M5 7.500l4 4 4-4"/>',
    image: '<rect x="2.8" y="3.8" width="12.4" height="10.4" rx="1.6"/><circle cx="6.4" cy="7.2" r="1"/><path d="M3 12.600l3.600-3.100 2.500 2.100 2.600-2.600 3.300 3.200"/>',
    lock: '<rect x="4" y="8" width="10" height="7" rx="1.6"/><path d="M6.200 8V6a2.800 2.800 0 015.600 0v2"/>', time: '<circle cx="9" cy="9" r="6"/><path d="M9 5.600V9l2.300 1.500"/>',
    me: '<circle cx="9" cy="6.2" r="2.7"/><path d="M3.8 15c.5-3 2.5-4.600 5.200-4.600s4.700 1.600 5.200 4.600"/>',
    ok: '<path d="M3.5 9.500l3.7 3.7 7.3-8"/>', full: '<path d="M10.5 3.500h4v4M14.5 3.500L10 8M7.5 14.500h-4v-4M3.5 14.500L8 10"/>', pin: '<path d="M6.5 3h5l-.6 4.5 2.1 2.300H5l2.1-2.300zM9 9.800V15"/>'
};
export const ic = k => `<svg class="i ic-${k}" viewBox="0 0 18 18" aria-hidden="true">${I[k]}</svg>`;
export const ib = (a, k, n, more) => `<button type="button" class="ib" data-a="${a}" aria-label="${n}"${more || ''}>${ic(k)}</button>`;

/* ── 판: 하나만 떠 있음 · 휴대폰은 머리를 잡고 내리면 닫힘 ── */
let top = null;
export const pans = () => top;
export function pan(id, name, off) {   // off(닫힐 때)
    const e = document.createElement('section'); e.id = id; e.className = 'pan g'; e.inert = true; e.setAttribute('aria-label', name); document.body.append(e);
    const P = { el: e, on: () => top === P, open() { if (top && top !== P) top.close(); if (top === P) return; top = P; e.style.transform = ''; e.classList.add('on'); e.inert = false; document.body.classList.add('dsg'); }, close(x) { if (top !== P) return; top = null; e.style.transform = ''; e.classList.remove('on'); e.inert = true; document.body.classList.remove('dsg'); if (off) off(x); } };
    let y0 = null, d = 0;
    e.addEventListener('touchstart', v => { y0 = phone() && v.target.closest('.ph1') && !v.target.closest('button,a') ? v.touches[0].clientY : null; d = 0; if (y0 != null) e.style.transition = 'none'; }, { passive: true });
    e.addEventListener('touchmove', v => { if (y0 == null) return; if (v.cancelable) v.preventDefault(); d = Math.max(0, v.touches[0].clientY - y0); e.style.transform = `translateY(${d}px)`; }, { passive: false });
    const end = () => { if (y0 == null) return; y0 = null; e.style.transition = ''; e.offsetHeight; if (d > 70) P.close(); else e.style.transform = ''; }; e.addEventListener('touchend', end); e.addEventListener('touchcancel', end);
    e.addEventListener('click', v => { if (v.target.closest('[data-close]')) P.close(); });
    return P;
}
/* 줄 하나 펴기 · 접기 (.cg > .co > div) · fill = 펼 때 채울 글 */
export const unfold = (e, y, fill) => { const c = e.querySelector(':scope>.co'), d = c.firstElementChild, h0 = c.offsetHeight; if (y) d.innerHTML = fill(); e.classList.toggle('op', y); $('[data-a=op]', e).setAttribute('aria-expanded', y); const h1 = c.offsetHeight, an = c.animate([{ height: h0 + 'px', opacity: y ? 0 : 1 }, { height: h1 + 'px', opacity: y ? 1 : 0 }], { duration: 420, easing: EASE }); an.onfinish = () => { if (!e.classList.contains('op')) d.innerHTML = ''; }; };
export const head = (t, extra) => `<header class="ph1"><h2>${t}</h2><span>${extra || ''}<button type="button" class="ib" data-close aria-label="닫기">${ic('x')}</button></span></header>`;
/* 판 · 설정에 쓰는 줄 */
export const seg = (k, l, v) => `<span class="sgm">${l.map(([a, t]) => `<button type="button" data-k="${k}" data-v="${esc(a)}" aria-pressed="${String(a) === String(v)}">${t}</button>`).join('')}</span>`;
export const sw = (k, n, on, off) => `<button type="button" class="sw" role="switch" aria-checked="${!!on}" data-t="${k}"${off || ''}><span>${n}</span><i></i></button>`;
/* 색 고르는 줄의 맨 끝: 누르면 기기의 색 팔레트가 열림 (색을 고르는 곳에는 늘 이것을 끝에) · on = 지금 직접 고른 색을 쓰는 중 */
export const hue = (k, v, on) => `<label class="own${on ? ' on' : ''}" aria-label="다른 색"${on ? ` style="--c:${esc(v)}"` : ''}><input type="color" data-h="${k}" value="${esc(v)}">${ic('plus')}</label>`;
export const rng = (k, n, v, a, b, st, txt) => `<label class="rg"><span>${n}</span><input type="range" data-r="${k}" min="${a}" max="${b}" step="${st}" value="${v}" style="--p:${(v - a) / (b - a) * 100}%"><em>${txt}</em></label>`;
export const fillR = r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%');

/* ── 끌어서 순서 바꾸기: 손잡이(grip)를 잡고 옮김 → done([data-id …]) ── */
export function drag(box, grip, done) {
    box.addEventListener('pointerdown', e => {
        const h = e.target.closest(grip), it = h && [...box.children].find(c => c.contains(h)); if (!it || h.closest('[data-drag]') !== box || e.button) return;
        e.preventDefault(); e.stopPropagation(); h.setPointerCapture(e.pointerId); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        const all = [...box.children].filter(c => c.dataset.id), R = all.map(c => { const r = c.getBoundingClientRect(); return { t: r.top + scrollY, h: r.height }; }), from = all.indexOf(it), y0 = e.clientY + scrollY, scr = it.closest('.pb1'), s0 = scr ? scr.scrollTop : 0; let to = from, y = e.clientY, raf = 0, gone = 0;
        it.classList.add('lift'); all.forEach(c => { if (c !== it) c.style.transition = 'transform .3s ' + FLICK; });
        const lay = () => { const dy = y + scrollY - y0 + (scr ? scr.scrollTop - s0 : 0), c = R[from].t + dy + R[from].h / 2; it.style.transform = `translateY(${dy}px)`; to = from; R.forEach((r, i) => { if (i < from && c < r.t + r.h / 2 && i < to) to = i; if (i > from && c > r.t + r.h / 2) to = i; }); all.forEach((q, i) => { if (q !== it) q.style.transform = i >= to && i < from ? `translateY(${R[from].h}px)` : i <= to && i > from ? `translateY(${-R[from].h}px)` : ''; }); };
        const edge = () => { const v = y < 110 ? -(110 - y) / 9 : y > innerHeight - 110 ? (y - innerHeight + 110) / 9 : 0; if (v) { scr ? scr.scrollTop += v : scrollBy(0, v); lay(); } raf = requestAnimationFrame(edge); }; raf = requestAnimationFrame(edge);
        const mv = v => { y = v.clientY; lay(); }, end = () => {
            if (gone++) return; cancelAnimationFrame(raf); h.removeEventListener('pointermove', mv); let d = 0; if (to > from) for (let i = from + 1; i <= to; i++) d += R[i].h; else for (let i = to; i < from; i++) d -= R[i].h;
            it.style.transition = 'transform .26s ' + FLICK; it.style.transform = `translateY(${d}px)`;
            setTimeout(() => { all.forEach(c => { c.style.transition = 'none'; c.style.transform = ''; }); it.classList.remove('lift'); if (to !== from) { all.splice(to, 0, all.splice(from, 1)[0]); all.forEach(c => box.append(c)); } box.offsetHeight; all.forEach(c => { c.style.transition = ''; }); if (to !== from) done(all.map(c => c.dataset.id)); }, 270);
        };
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', end, { once: true }); h.addEventListener('pointercancel', end, { once: true });
    });
}
/* 바뀐 줄이 제자리로 미끄러지게: was = tops(상자) → 다시 그린 뒤 slip(상자, was) */
export const tops = (box, s) => new Map($$(s, box).map(e => [e.dataset.id, e.getBoundingClientRect().top]));
export const slip = (box, s, was) => { $$(s, box).forEach(e => { const a = was.get(e.dataset.id), b = e.getBoundingClientRect().top; if (a == null) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); else if (Math.abs(a - b) > 1) e.animate([{ transform: `translateY(${a - b}px)` }, { transform: 'none' }], { duration: 420, easing: EASE }); }); };
/* 꾹 누르기 → fn(요소) · 뒤따르는 톡은 먹음 */
export function press(box, s, fn, ok) {
    let t = 0, x = 0, y = 0, ate = 0; const off = () => { clearTimeout(t); t = 0; };
    box.addEventListener('pointerdown', e => { const q = e.target.closest(s); off(); ate = 0; if (!q || e.button || ok && !ok(e)) return; x = e.clientX; y = e.clientY; t = setTimeout(() => { t = 0; ate = Date.now(); if (navigator.vibrate) navigator.vibrate(8); fn(q, e); }, 440); });
    box.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x, e.clientY - y) > 9) off(); }); ['pointerup', 'pointercancel', 'scroll'].forEach(n => addEventListener(n, () => { off(); if (ate) ate = Date.now(); }, true));
    box.addEventListener('contextmenu', e => { if (e.target.closest(s) && (!ok || ok(e))) e.preventDefault(); });
    box.addEventListener('click', e => { if (ate && Date.now() - ate < 350) { ate = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}
/* 펴고 접기: 자리는 한 번에 바꾸고 보이는 것만 transform 으로 미끄러짐 (높이를 조금씩 바꾸면 아이폰에서 드르륵거림)
   glide(누른 것, [모양이 바뀌는 칸들], 바꾸는 일) · 칸이 .dz-w 면 .on 에 따라 펴지고 접힘 · 누른 것은 손가락 밑에 그대로 */
export const glide = (key, at, fn) => {
    const main = $('#main'), ws = at.filter(n => n.classList.contains('dz-w')), top = e => e.getBoundingClientRect().top;
    const all = [], walk = n => { if (at.includes(n)) return; if (!at.some(x => n.contains(x))) return all.push(n); [...n.children].forEach(walk); }; walk(main);
    const k0 = key && top(key), was = all.map(top), box = w => { const a = w.firstElementChild, i = a.firstElementChild; return { w, a, i, t: top(i), v: Math.max(0, a.getBoundingClientRect().bottom - top(i)), o: +getComputedStyle(a).opacity }; }, b0 = ws.map(w => { const y = w.classList.contains('on') || w._c, b = box(w); if (!y) b.v = b.o = 0; b.wd = w.offsetWidth; return b; });
    all.concat(...b0.map(b => [b.a, b.i])).forEach(e => { if (e._g) { e._g.cancel(); e._g = null; } }); ws.forEach(w => { w.classList.remove('cl'); w.style.width = ''; w._c = 0; });
    fn(); if (key) { const d = top(key) - k0; if (Math.abs(d) > 1) scrollBy(0, d); }
    const o = { duration: 440, easing: 'cubic-bezier(.3,.3,.1,1)' }, go = (e, a, b, x) => { const m = e._g = e.animate([a, b], { ...o, ...x }); m.finished.then(() => { if (e._g === m) e._g = null; }).catch(() => {}); return m; }, Y = v => `translateY(${v}px)`, H = innerHeight;
    b0.forEach(b => { if (!b.w.classList.contains('on') && b.v > 0) { b.w.classList.add('cl'); b.w.style.width = b.wd + 'px'; } });
    const now = all.map(top), b1 = ws.map(w => ({ t: top(w.firstElementChild.firstElementChild), h: w.firstElementChild.offsetHeight }));
    all.forEach((e, i) => { const d = was[i] - now[i], h = e.offsetHeight || 0; if (Math.abs(d) >= .5 && !(Math.max(was[i], now[i]) + h < -40) && !(Math.min(was[i], now[i]) > H + 40)) go(e, { transform: Y(d) }, { transform: 'none' }); });
    b0.forEach((b, i) => {   // 창(a)과 글(i)을 반대로 밀어서 위에서 아래로 열림
        const { t, h } = b1[i], y = b.w.classList.contains('on'), v = y ? h : 0, d = b.t - t; if (!h || !y && !b.v) return;
        const x = { fill: 'both' }, m = go(b.a, { transform: Y(d + b.v - h), opacity: b.o }, { transform: Y(v - h), opacity: y ? 1 : 0 }, x), n = go(b.i, { transform: Y(h - b.v) }, { transform: Y(h - v) }, x); b.w._c = 1;
        m.finished.then(() => { b.w._c = 0; b.w.classList.remove('cl'); b.w.style.width = ''; m.cancel(); n.cancel(); }).catch(() => {});
        if (y) { const r = b.w.getBoundingClientRect(), low = r.top + Math.min(h, 170) - (H - 60); if (low > 0) scrollBy({ top: h < H - 200 ? Math.min(r.top + h - H + 60, r.top - 90) : r.top - H * .35, behavior: 'smooth' }); }
    });
};
