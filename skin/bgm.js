/* 음악: 떠 있는 재생기 (목록 → 한 줄 → 동그라미 · 톡 = 다음 모양 · 두 번 톡 = 동그라미 · 끌기 = 자리 · 꾹 = 주인은 설정, 방문자는 노래 목록 + 숨기기 · 끄기)
   노래 = site.songs [{ t, by, f }] (f = 올린 파일 · 유튜브는 'yt:영상번호' = yt.js) · 목록 = site.lists [{ id, n, s: [f] }] · 주인이 정한 것 = site.bgm { form, off, rep, auto } · 이 기기 = ar_bgm { on, form, x, y, pl, hid(재생기만 안 보이게 · 소리는 그대로 · 메뉴의 음악 단추로 다시) } · 유튜브 영상은 안 보이게 (소리만)
   auto = 들어오면 바로 틀기: 브라우저가 막으면(아이폰은 늘) 화면을 처음 누를 때 · 이 기기에서 '끄기' 를 눌렀으면(S.on 0) 다음에도 안 틂 */
import { esc, $, $$, ic, ib, mk, rise, pan, head, seg, sw, rng, fillR, touch, drag, keep, kept, pickFile, press, FLICK } from './kit.js?v=115';
import { isY, ids, tube, look } from './yt.js?v=115';
export function music(H) {
const D = H.X.D, FORMS = ['list', 'line', 'dot'], bb = $('#bb'), au = new Audio(); au.preload = 'auto';
let S = kept('bgm') || {}, song = '', playing = false, quiet = '', turn = 0, sig = '';
const YB = mk('div', 'yv'), I = mk('div', 'bi'), E = mk('section', '', YB, I); E.id = 'bgm'; E.setAttribute('aria-label', '음악'); E.hidden = true; document.body.append(E);   // 영상 칸은 다시 그리지 않음 (옮기거나 새로 그리면 처음부터 다시 나옴)
const site = () => (H.db() || {}).site || {}, set = () => site().bgm || {}, own = () => H.db() && H.db().write, all = () => site().songs || [], lists = () => site().lists || [], save = () => keep('bgm', S);
const song1 = f => all().find(x => x.f === f), listOf = id => lists().find(x => x.id === id), songs = id => { const l = listOf(id); return l ? l.s.map(song1).filter(Boolean) : all(); }, list = () => songs(S.pl), cur = () => song1(song) || list()[0];   // 목록 이름 → 그 안의 노래 (없으면 전부)
const form = () => [S.form, set().form].find(x => FORMS.includes(x)) || 'line', rep = () => set().rep || '';
const hush = () => { if (quiet) return quiet; const n = 800, b = new DataView(new ArrayBuffer(44 + n)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); return quiet = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };   // 아이폰: 누른 순간에 소리를 켜 둬야 받은 뒤에 틀 수 있음
let miss = 0, slow = 0, nag = 0; const onY = () => isY(song);
const Y = tube(YB, (k, v) => {
    if (!onY() || 'yt:' + Y.id !== song) return;
    if (k === 'err') { clearTimeout(slow); playing = false; draw(); H.say('이 영상은 유튜브에서만 볼 수 있어요'); if (++miss < list().length) setTimeout(() => { if (onY() && !playing && S.on) step(1); }, 1600); return; }
    if (v === 1) { disarm(); clearTimeout(slow); miss = nag = 0; E.classList.remove('see'); playing = true; Y.vol(vol()); draw(); } else if (v === 2) { playing = false; draw(); } else if (v === 0) step(1, 1);
});
const asleep = me => { if (me !== turn || !onY()) return; playing = false; if (++nag > 1) { delete S.hid; if (form() !== 'list') shape('list'); E.classList.add('see'); H.say('영상을 한 번 눌러 주세요'); } else H.say('한 번 더 눌러 주세요'); draw(); };   // 아이폰: 첫 소리는 직접 눌러야 남 → 재생을 한 번 더 · 그래도 안 되면 그때만 영상을 보여 줌
/* 들어오면 바로 틀기 */
let arm = 0, met = 0; const TAP = ['touchend', 'click', 'keydown'];
const disarm = () => { if (arm) TAP.forEach(n => removeEventListener(n, wake, true)); arm = 0; };
const wake = e => {   // 틀어 보고, 막혀 있으면 다음 누름에 다시 (음악 창을 누른 것은 그 단추가 알아서)
    const s = arm && cur(); if (!s || e && e.target.closest && e.target.closest('#bgm,#bb,#mu')) return;
    if (isY(s.f)) { song = s.f; Y.play(s.f.slice(3)); return draw(); }
    if (arm === 2) return; arm = 2; au._f = ''; au.src = hush(); au.play().then(() => { if (arm) play(s); }, () => { if (arm) arm = 1; });
};
const greet = () => {   // 들어와서 한 번만 · 잠깐 잠근 화면에서는 기다림
    if (met || !H.db() || location.hash === '#lock') return; met = 1; if (!set().auto || S.on === 0 || !all().length || !own() && set().off) return;
    S.on = 1; if (rep() === 'mix') song = list()[Math.random() * list().length | 0].f; arm = 1; TAP.forEach(n => addEventListener(n, wake, true)); setTimeout(wake, 900);
};
async function play(s) {
    if (!s) return; disarm(); const me = ++turn; clearTimeout(slow); playing = true; song = s.f;
    if (isY(s.f)) { au._f = ''; au.pause(); Y.play(s.f.slice(3)); draw(); slow = setTimeout(asleep, 4500, me); return; } Y.stop();
    if (au._f === s.f) { au.play().catch(() => { playing = false; draw(); }); return draw(); }
    au._f = ''; au.src = hush(); au.play().catch(() => {}); draw(); media(s);
    try { const u = await D.pic(s.f); if (me !== turn) return; au.src = u; au._f = s.f; await au.play(); } catch (e) { if (me !== turn) return; playing = false; au._f = ''; H.say(e.name === 'NotAllowedError' ? '한 번 더 눌러 주세요' : '노래를 틀지 못했어요'); draw(); }
}
const stop = () => { disarm(); turn++; clearTimeout(slow); playing = false; au.pause(); Y.stop(); draw(); };
const step = (d, auto) => { const l = list(), i = l.findIndex(x => x.f === (cur() || {}).f); if (!l.length) return; if (auto && (rep() === 'one' || l.length === 1 && onY())) { if (onY()) { Y.seek(0); return play(cur()); } au.currentTime = 0; au._f = song; return play(cur()); } if (rep() === 'mix' && l.length > 1) { let k; do k = Math.random() * l.length | 0; while (k === i); return play(l[k]); } play(l[(i + d + l.length) % l.length]); };
const media = s => { try { const m = navigator.mediaSession, on = { nexttrack: () => step(1), previoustrack: () => step(-1), play: () => play(cur()), pause: stop }; m.metadata = new MediaMetadata({ title: s.t, artist: s.by || H.title() }); for (const k in on) m.setActionHandler(k, on[k]); } catch (e) {} };
au.onended = () => { if (au._f) step(1, 1); }; au.onpause = () => { if (playing && au._f && !au.ended) { playing = false; draw(); } };
const vol = () => S.vol == null ? 100 : S.vol, loud = () => { au.volume = vol() / 100; if (Y.id) Y.vol(vol()); };   // 소리 크기 (컴퓨터만 · 아이폰은 기기 단추로)
loud(); const volBar = () => touch ? '' : rng('vol', '소리', vol(), 0, 100, 1, vol()), menuB = () => touch ? '' : ib('m', 'list', '노래 목록 · 소리');
const eq = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>', pp = () => ib('p', playing ? 'stop' : 'play', playing ? '멈추기' : '듣기');
const tabs = (on, more) => `<div class="chips">${[{ id: '', n: '전체' }, ...lists()].map(x => `<button type="button" data-pl="${esc(x.id)}" aria-pressed="${(on || '') === x.id}">${esc(x.n)}</button>`).join('')}${more || ''}</div>`;
const rows = () => `${lists().length ? tabs(S.pl) : ''}<div class="bl">${list().map(x => `<button type="button" data-s="${esc(x.f)}" class="${cur() && x.f === cur().f ? 'on' : ''}"><span>${esc(x.t)}</span>${x.by ? `<i>${esc(x.by)}</i>` : ''}</button>`).join('')}</div>`;
function draw() {
    greet();
    const s = cur(), f = form(), has = all().length; bb.hidden = !(own() || has && !set().off); bb.classList.toggle('play', playing); bb.setAttribute('aria-expanded', !!S.on && !S.hid); E.hidden = !S.on || bb.hidden || !has; E.className = 'g f-' + f + (playing ? ' play' : '') + (s && isY(s.f) && Y.id ? ' yt' : '') + (E.classList.contains('see') ? ' see' : '') + (S.hid ? ' hid' : ''); E.inert = !!S.hid; if (E.hidden && Y.id) { clearTimeout(slow); Y.end(); if (onY()) playing = false; } if (W.on() && !own()) guest(); if (E.hidden) return;
    const g = JSON.stringify([f, s && s.f, s && s.t, playing, S.pl, all().length, lists()]); if (g === sig) return; sig = g;
    I.innerHTML = f === 'dot' ? eq + ic('note') : `<div class="bh">${eq}${ic('note')}<b class="bt">${esc(s.t)}</b>${pp()}${ib('n', 'next', '다음 노래')}${menuB()}</div>${f === 'list' ? rows() : ''}`;
}
const place = () => { const x = S.x == null ? 16 : S.x, y = S.y == null ? -20 : S.y; E.style.left = x >= 0 ? x + 'px' : 'auto'; E.style.right = x < 0 ? -x + 'px' : 'auto'; E.style.top = y >= 0 ? y + 'px' : 'auto'; E.style.bottom = y < 0 ? `max(${-y}px,env(safe-area-inset-bottom))` : 'auto'; };
const shape = f => { const a = E.getBoundingClientRect(); S.form = f; save(); draw(); place(); const b = E.getBoundingClientRect(); E.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: FLICK }); };
bb.onclick = () => { if (!all().length) return own() && open(); if (!S.on) { S.on = 1; if (form() === 'dot') S.form = 'line'; delete S.hid; save(); draw(); place(); rise(E, 380); return play(cur()); } if (S.hid) { delete S.hid; save(); draw(); place(); return rise(E, 380); } if (!playing) return play(cur()); shape(form() === 'dot' ? 'list' : 'dot'); };

/* 끌기 · 톡 · 두 번 톡 · 꾹 */
let m = null, tapT = 0; press(E, '#bgm', () => { m = null; open(); }, e => !e.target.closest('.bl')); press(bb.parentElement, '#bb', () => { if (own() || all().length) open(); });
E.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.bl,.chips')) return; const r = E.getBoundingClientRect(); m = { x: e.clientX, y: e.clientY, r, id: e.pointerId, b: !!e.target.closest('button') }; });
E.addEventListener('pointermove', e => { if (!m) return; const dx = e.clientX - m.x, dy = e.clientY - m.y; if (!m.go) { if (Math.hypot(dx, dy) < 7) return; m.go = 1; E.setPointerCapture(m.id); } E.style.transform = `translate(${dx}px,${dy}px)`; });
const up = e => { const q = m; m = null; if (!q) return; if (q.go) { const w = innerWidth, h = innerHeight, l = Math.max(8, Math.min(w - q.r.width - 8, q.r.left + e.clientX - q.x)), t = Math.max(8, Math.min(h - q.r.height - 8, q.r.top + e.clientY - q.y)); E.style.transform = ''; S.x = l + q.r.width / 2 < w / 2 ? l : -(w - l - q.r.width); S.y = t + q.r.height / 2 < h / 2 ? t : -(h - t - q.r.height); save(); place(); E._drag = Date.now(); return; } if (q.b || e.type === 'pointercancel' || Date.now() - (E._drag || 0) < 60) return; if (tapT) { clearTimeout(tapT); tapT = 0; return shape('dot'); } tapT = setTimeout(() => { tapT = 0; if (!H.pans()) shape(FORMS[(FORMS.indexOf(form()) + 1) % 3]); }, form() === 'dot' ? 0 : 230); };
E.addEventListener('pointerup', up); E.addEventListener('pointercancel', up); E.addEventListener('click', e => { if (Date.now() - (E._drag || 0) < 300) { e.stopPropagation(); e.preventDefault(); } }, true);
E.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const { a, s, pl } = b.dataset;
    if (s) return play(song1(s)); if (pl != null) { S.pl = pl; save(); return draw(); } if (a === 'm') return open(); if (a === 'p') return playing ? stop() : play(cur()); if (a === 'n') return step(1);
});

/* 설정 (주인만) */
const W = pan('mu', '음악'); let pl = '';
const offB = () => (S.hid ? '' : ib('hid', 'minus', '재생기 숨기기')) + ib('off', 'power', '음악 끄기'), quit = () => { S.on = 0; delete S.hid; save(); stop(); W.close(); };
const guest = () => { const y = ($('.bl', W.el) || {}).scrollTop || 0; W.el.innerHTML = head('Music', offB()) + `<div class="pb1">${volBar()}${rows()}</div>`; $('.bl', W.el).scrollTop = y; };   // 방문자가 꾹 = 노래 목록 + 끄기만
const run = (fn, key) => { try { D.quick(fn, key); H.sync(); return true; } catch (e) { H.oops(e); } }, redo = fn => { if (run(fn)) sheet(); }, tune = fn => redo((A, B) => fn(B.site.bgm = { ...B.site.bgm })), inL = fn => { const id = pl; return (A, B) => { const x = (B.site.lists || []).find(x => x.id === id); if (x) fn(x); }; };   // redo = 고치고 판도 다시 · tune = 음악 설정 · inL = 누른 때 보던 목록 (저장은 조금 뒤라 그 사이 다른 목록으로 넘어가도)
const sheet = () => {
    const l = listOf(pl), g = set(), y = ($('.pb1', W.el) || {}).scrollTop || 0;
    W.el.innerHTML = head('Music', S.on ? offB() : '') + `<div class="pb1"><div class="ln"><span>처음 모양</span>${seg('form', [['list', '목록'], ['line', '한 줄'], ['dot', '동그라미']], FORMS.includes(g.form) ? g.form : 'line')}</div><div class="ln"><span>반복</span>${seg('rep', [['', '차례로'], ['one', '한 곡'], ['mix', '섞어서']], g.rep || '')}</div>${volBar()}${sw('auto', '들어오면 바로 틀기', g.auto)}${g.auto ? '<p class="hint au0">아이폰처럼 소리를 막아 두는 기기에서는 화면을 처음 누를 때 나와요.</p>' : ''}${sw('off', '방문자에게 보이기', !g.off)}${tabs(pl, `<button type="button" data-a="nl" aria-label="목록 만들기">${ic('plus')}</button>`)}${l ? `<div class="lk"><button type="button" data-a="ln">이름 고치기</button><button type="button" data-a="ls">노래 고르기</button><button type="button" data-a="ld">목록 지우기</button></div>` : ''}
<div class="ol0" data-drag="song">${songs(pl).map(x => `<div class="or" data-id="${esc(x.f)}"><button type="button" class="ib gp" aria-label="끌어서 옮기기">${ic('grip')}</button><b>${esc(x.t)}${x.by ? ` <span class="d">${esc(x.by)}</span>` : ''}</b><button type="button" class="ib" data-a="song" aria-label="${esc(x.t)} 고치기">${ic('dots')}</button></div>`).join('') || '<p class="hint">아직 노래가 없어요.</p>'}</div></div><footer><button type="button" class="btn" data-a="add">파일 넣기</button><button type="button" class="btn" data-a="yt">유튜브 넣기</button><button type="button" class="btn" data-a="ok" data-close>저장</button></footer>`; $('.pb1', W.el).scrollTop = y;
    drag($('.ol0', W.el), '.gp', ids => run(pl ? inL(x => { x.s = ids; }) : (A, B) => { B.site.songs.sort((a, b) => ids.indexOf(a.f) - ids.indexOf(b.f)); }));
};
const open = () => { if (!own()) { guest(); return W.open(); } pl = listOf(S.pl) ? S.pl : ''; sheet(); W.open(); };
W.el.addEventListener('input', e => { const t = e.target; if (t.dataset.r !== 'vol') return; S.vol = +t.value; fillR(t); t.nextElementSibling.textContent = t.value; loud(); save(); });
if (!touch) for (const x of [E, bb]) x.addEventListener('contextmenu', e => { if (e.target.closest('.bl')) return; e.preventDefault(); if (own() || all().length) open(); });   // 컴퓨터: 오른쪽 클릭 = 꾹
W.el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const { a, k, v, t } = b.dataset, o = listOf(pl);
    if (a === 'off') return quit(); if (a === 'hid') { S.hid = 1; save(); draw(); return W.close(); } if (!own()) { const { s } = b.dataset; if (s) { S.on = 1; save(); play(song1(s)); place(); return guest(); } if (b.dataset.pl != null) { S.pl = b.dataset.pl; save(); draw(); guest(); } return; }
    if (a === 'ok') { if (!D.waiting()) return H.say('저장했어요'); H.say('저장하는 중이에요', 1); return D.flush(); }   // 끝나면 skin.js 의 'save' 가 '저장했어요'(안 되면 까닭)로 바꿈
    if (k === 'rep') return tune(g => { if (v) g.rep = v; else delete g.rep; });
    if (k === 'form') { S.form = v; save(); return tune(g => { g.form = v; }); } if (t === 'auto') { if (!set().auto && S.on === 0) { delete S.on; save(); } return tune(g => { if (g.auto) delete g.auto; else g.auto = 1; }); } if (t) return tune(g => { if (g.off) delete g.off; else g.off = 1; }); if (b.dataset.pl != null) { pl = b.dataset.pl; return sheet(); }
    if (a === 'nl') { const r = await UI.ask({ title: '새 노래 목록', fields: [{ label: '이름' }], ok: '만들기' }), n = r && r[0].trim(); if (!n) return; const id = 'l' + Date.now().toString(36); pl = id; return redo((A, B) => { (B.site.lists = B.site.lists || []).push({ id, n, s: [] }); }); }
    if (a === 'ln') { const r = await UI.ask({ title: '목록 이름', fields: [{ value: o.n }], ok: '저장' }), n = r && r[0].trim(); if (n) redo(inL(x => { x.n = n; })); return; }
    if (a === 'ld') { if (!await UI.yes(`${o.n} 목록을 지울까요?\n노래는 그대로 있어요`, { danger: 1, ok: '지우기' })) return; const id = pl; pl = ''; return redo((A, B) => { B.site.lists = B.site.lists.filter(x => x.id !== id); }); }
    if (a === 'ls') { const el = $('.ol0', W.el); el.innerHTML = all().map(x => `<label class="or"><b>${esc(x.t)}</b><input type="checkbox" data-f="${esc(x.f)}"${o.s.includes(x.f) ? ' checked' : ''}></label>`).join(''); el.onchange = () => { const s = $$('input:checked', el).map(x => x.dataset.f); run(inL(x => { x.s = [...x.s.filter(f => s.includes(f)), ...s.filter(f => !x.s.includes(f))]; }), 'ls'); }; b.textContent = '다 골랐어요'; b.dataset.a = 'lz'; return; } if (a === 'lz') return sheet();
    if (a === 'song') {
        const f = b.closest('.or').dataset.id, s = song1(f), c = await UI.ask({ title: s.t, choices: [['name', '제목 · 가수 고치기'], ['play', '듣기'], ...(pl ? [['out', '이 목록에서 빼기']] : []), ['del', '노래 지우기']] }); if (!c) return; if (c === 'play') { S.on = 1; save(); return play(s); }
        if (c === 'name') { const r = await UI.ask({ title: '노래', fields: [{ label: '제목', value: s.t }, { label: '가수', value: s.by || '' }], ok: '저장' }); if (r && r[0].trim()) redo((A, B) => { const x = B.site.songs.find(x => x.f === f); if (x) { x.t = r[0].trim(); if (r[1].trim()) x.by = r[1].trim(); else delete x.by; } }); return; }
        if (c === 'out') return redo(inL(x => { x.s = x.s.filter(y => y !== f); }));
        if (c === 'del' && await UI.yes(`${s.t} 을(를) 지울까요?`, { danger: 1, ok: '지우기' })) { if (song === f) { stop(); au._f = ''; song = ''; } redo((A, B) => { B.site.songs = B.site.songs.filter(x => x.f !== f); for (const x of B.site.lists || []) x.s = x.s.filter(y => y !== f); }); } return;
    }
    const put = add => { const too = inL(x => { x.s = x.s.concat(add.map(y => y.f).filter(f => !x.s.includes(f))); }); return redo((A, B) => { const S0 = B.site.songs = B.site.songs || []; for (const y of add) if (!S0.some(z => z.f === y.f)) S0.push(y); too(A, B); }); };
    if (a === 'yt') {
        const r = await UI.ask({ title: '유튜브 넣기', fields: [{ label: '주소', ph: 'https://youtu.be/…', hint: '재생목록 주소도 돼요. 여러 개면 띄어서 붙여 주세요', raw: 1 }], ok: '넣기' }); if (!r) return; const q = ids(r[0]); if (!q.v.length && !q.l.length) return H.say('유튜브 주소가 아니에요');
        try { H.say('제목을 읽는 중', 1); const g = await look(r[0], (n, m) => H.say(`제목을 읽는 중 ${n}/${m}`, 1)), had = new Set(all().map(x => x.f)), add = g.ok.map(x => ({ t: (x.t || '유튜브').slice(0, 120), ...(x.by ? { by: x.by } : {}), f: x.f })), fresh = add.filter(x => !had.has(x.f)); if (add.length) put(add); H.say(fresh.length ? `노래 ${fresh.length}곡을 넣었어요${g.no ? ` · 못 트는 ${g.no}개는 뺐어요` : ''}` : add.length ? '이미 있는 노래예요' : '여기서 틀 수 없는 영상이에요'); } catch (er) { H.oops(er); } return;
    }
    if (a === 'add') { const fs = await pickFile('audio/*,.mp3,.m4a', 1); if (!fs.length) return; try { const add = []; for (const f of fs) { const up = p => H.say(`노래 올리는 중 ${add.length + 1}/${fs.length}`, 1, 0, (add.length + p) / fs.length); up(0); add.push({ t: f.name.replace(/\.\w+$/, '').slice(0, 80), f: await D.sound(f, up) }); } put(add); H.say(`노래 ${add.length}곡을 넣었어요`); } catch (er) { H.oops(er); } }
});
place(); return { draw, open };
}
