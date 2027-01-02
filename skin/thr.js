/* 스레드 메뉴 (board.k 'th'): 캐릭터를 골라 짧은 글을 바로바로 · 쓰는 칸은 주인에게만
   글 줄(목록에 통째로 · 본문 파일 없음) = { th 1, by 누가, tx 글, ps [사진], tm 시각, up 이어 쓴 글의 맨 윗글 id, hr, hidden } */
import { esc, $, $$, ic, ib, kept, keep, mix, pickFile, sending, ymd } from './kit.js?v=112';
import { person, people, face, faces, lines } from '../engine/bub.js?v=112';
const MAX = 2000, PICS = 4;
export function threads(H) {
const D = H.X.D, main = H.main, zero = () => ({ tx: '', ps: [], hid: 0, up: '', id: '' }); let S = zero(), by = kept('thw') || '', busy = 0;
const who = () => { const l = people(); return (l.find(p => p.n === by) || l[0] || { n: '' }).n; }, post = id => H.db().posts.find(p => p.id === id), kids = p => H.db().posts.filter(x => x.th && x.up === p.id).sort((a, b) => a.n - b.n);
const roots = l => { const ids = new Set(l.map(p => p.id)); return l.filter(p => !p.up || !ids.has(p.up)); };
const at = p => `${H.dayS(p.date)}${p.tm ? ' ' + esc(p.tm) : ''}`;
const one = (p, r, last, page) => {
    const own = H.db().write; if (!p.th || p.lk && p.tx == null) return `<article class="tw${last ? ' end' : ''}" data-id="${esc(p.id)}"><div class="twf"><span class="fc"><b>${p.lk ? ic('lock') : ''}</b></span></div><div class="twb"><div class="twh"><a href="${esc(H.href(p))}"><b>${esc(p.lk && p.th ? '잠긴 글' : p.title)}</b></a><span class="d">${at(p)}</span></div></div></article>`;
    const w = person(p.by), n = (p.ps || []).length;
    return `<article class="tw${r ? ' r' : ''}${last ? ' end' : ''}" data-id="${esc(p.id)}" style="--c:${esc(w.c)}"><div class="twf">${face(p.by)}</div><div class="twb"><div class="twh"><b class="nm">${mix(w.n)}</b>${page ? `<span class="d">${at(p)}</span>` : `<a class="d" href="${esc(H.href(p))}">${at(p)}</a>`}${H.flags(p)}<span class="ibs">${own ? ib('th-h', 'heart', p.hr ? '하트 빼기' : '하트', ` aria-pressed="${!!p.hr}"`) + ib('th-r', 'inn', '이어 쓰기') + ib('th-m', 'dots', '더 보기') : p.hr ? `<i class="thh">${ic('heart')}</i>` : ''}</span></div>${p.tx ? `<div class="twx">${lines(p.tx)}</div>` : ''}${n ? `<div class="twi n${n}">${p.ps.map((x, i) => `<button type="button" data-tp="${i}" aria-label="사진 크게 보기"><img alt="" data-pic="${esc(x)}" data-${n > 1 ? 'small' : 'full'}></button>`).join('')}</div>` : ''}</div></article>`;
};
const set = (p, page) => { const k = kids(p); return `<div class="twt">${one(p, 0, !k.length, page)}${k.map((x, i) => one(x, 1, i === k.length - 1, page)).join('')}</div>`; };
/* 쓰는 칸 */
const bar = () => { const up = S.up && post(S.up), old = S.id && post(S.id); return `${faces(who())}${up || old ? `<p class="thn"><span>${old ? '고치는 중' : esc(person(up.by).n) + ' 글에 이어 쓰기'}</span>${ib('th-x', 'x', '그만두기')}</p>` : ''}<textarea rows="2" maxlength="${MAX}" placeholder="${up ? '이어서 한마디' : '지금 무슨 생각을 하고 있나요?&#10;(번역은 괄호로)'}" aria-label="스레드 쓰기">${esc(S.tx)}</textarea>${S.ps.length ? `<div class="thp">${S.ps.map((x, i) => `<span><img alt="" data-pic="${esc(x)}" data-small><button type="button" data-rm="${i}" aria-label="사진 빼기">${ic('x')}</button></span>`).join('')}</div>` : ''}<div class="ibs">${ib('th-p', 'image', '사진 넣기', S.ps.length >= PICS ? ' disabled' : '')}${ib('th-v', S.hid ? 'me' : 'eye', S.hid ? '나만 보기' : '모두 보기', ` aria-pressed="${!!S.hid}"`)}<span class="vl">${S.hid ? '나만' : '모두'}</span>${ib('th-go', 'go', old ? '저장' : '올리기', S.tx.trim() || S.ps.length ? '' : ' disabled')}</div>`; };
const box = () => H.db().write ? `<form class="thb g">${bar()}</form>` : '';
const redraw = f => { const b = $('.thb', main); if (!b) return; b.innerHTML = bar(); H.X.paint(b); const t = $('textarea', b); tall(t); if (f) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } };
const tall = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
const list = l => `<div class="thr g">${l.map(p => set(p)).join('')}</div>`;
const page = p => { const r = p.up && post(p.up) || p; return `<div class="h"><a class="back" href="#${esc(H.cid(p))}">${ic('l')}<span class="e">${mix(H.cname(p))}</span></a><span class="ibs">${ib('vw', 'view', '보기 설정', ' data-vw')}</span></div><div class="thr g">${set(r, 1)}</div>`; };
const now = () => { const d = new Date(); return { date: ymd(d), tm: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') }; };
function send() {
    const tx = S.tx.replace(/\s+$/, ''), c = H.where(); if (busy || !tx.trim() && !S.ps.length || !c) return; const s = S, n = who();
    try {
        if (s.id) { D.patch([s.id], { by: n, tx, ps: s.ps }); if (!!(post(s.id) || {}).hidden !== !!s.hid) D.who([s.id], s.hid ? 'own' : 'pub').then(() => { H.sync(); H.draw(); }, H.oops); }
        else { const up = s.up && post(s.up); D.note({ board: up ? up.board : c[0], sub: up ? up.sub : c[1], th: 1, by: n, tx, ps: s.ps, up: s.up, hidden: s.hid ? 1 : '', ...now() }); }
        S = zero(); S.hid = s.id ? 0 : s.hid; H.sync(); H.draw().then(() => { const b = $('.thb textarea', main); if (b && !matchMedia('(hover: none)').matches) b.focus({ preventScroll: true }); }); if (s.id) H.say('고쳤어요', 0, 1);
    } catch (e) { S = s; H.oops(e); }
}
async function pics(fs) { const o = fs.length && await UI.photo(fs.length); if (!o) return; busy++; try { const r = await D.upload(fs.slice(0, PICS - S.ps.length), (i, n, f) => H.say(sending(i, n), 1, 0, f), o.keep); S.ps.push(...r); H.hush(); redraw(); } catch (e) { H.oops(e); } busy--; }
const up = () => { const b = $('.thb', main); if (b) { redraw(1); b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } };
const edit = p => { S = { tx: p.tx || '', ps: (p.ps || []).slice(), hid: p.hidden ? 1 : 0, up: '', id: p.id }; by = p.by; };
main.addEventListener('submit', e => { if (e.target.matches('.thb')) { e.preventDefault(); send(); } });
main.addEventListener('input', e => { if (!e.target.matches('.thb textarea')) return; S.tx = e.target.value; tall(e.target); $('[data-a=th-go]', main).disabled = !S.tx.trim() && !S.ps.length; });
main.addEventListener('keydown', e => { if (e.target.matches('.thb textarea') && e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) { e.preventDefault(); send(); } });
main.addEventListener('paste', e => { if (!e.target.matches('.thb textarea')) return; const f = [...(e.clipboardData || {}).files || []].filter(x => /^image\//.test(x.type)); if (f.length) { e.preventDefault(); pics(f); } });
main.addEventListener('click', async e => {
    const q = s => e.target.closest(s), a = q('[data-a]'), k = a && a.dataset.a, t = q('.tw'), p = t && post(t.dataset.id), b = q('.thb'); let x;
    if (b) {
        if (x = q('[data-by]')) { by = x.dataset.by; keep('thw', by); $$('.fcs [data-by]', b).forEach(y => y.setAttribute('aria-pressed', y === x)); return; } if (q('[data-cast]')) { location.hash = 'manage/cast'; return; }
        if (x = q('[data-rm]')) { S.ps.splice(+x.dataset.rm, 1); return redraw(); } if (k === 'th-v') { S.hid = S.hid ? 0 : 1; return redraw(); } if (k === 'th-x') { S = zero(); return redraw(); } if (k === 'th-go') { e.preventDefault(); return send(); } if (k === 'th-p') return pics(await pickFile('image/*', 1)); return;
    }
    if (!p) return; if (x = q('[data-tp]')) { const l = p.ps.map((r, i) => ({ n: 'th' + i, title: '', src: z => D.pic(r, z) })); return H.big(l, l[+x.dataset.tp]); }
    if (k === 'th-h') { try { D.patch([p.id], { hr: p.hr ? 0 : 1 }); H.sync(); a.setAttribute('aria-pressed', !p.hr); } catch (er) { H.oops(er); } return; }
    if (k === 'th-r') { S = { ...zero(), up: p.up && post(p.up) ? p.up : p.id, hid: p.hidden ? 1 : 0 }; if (!$('.thb', main)) { location.hash = H.cid(p); return setTimeout(up, 900); } return up(); }
    if (k === 'th-m') {
        const c = await UI.ask({ title: person(p.by).n, choices: [['edit', '고치기'], ['date', '날짜 바꾸기'], ['who', '공개 · 잠금 · 비공개'], ['move', '카테고리 옮기기'], ...(p.up ? [] : [['pin', p.pin ? '맨 위 고정 풀기' : '목록 맨 위에 고정']]), ['bin', '지우기']] }), all = [p, ...kids(p)].map(y => y.id); if (!c) return;
        if (c === 'edit') { edit(p); if (!$('.thb', main)) { location.hash = H.cid(p); return setTimeout(up, 900); } return up(); } if (c === 'who') return H.who([p.id]); if (c === 'move') return H.move(all);
        if (c === 'date') { const v = await UI.ask({ title: '날짜', fields: [{ value: p.date, raw: 1 }, { value: p.tm || '', ph: '14:30', raw: 1 }], ok: '저장' }); if (!v) return; if (!/^\d{4}-\d\d-\d\d$/.test(v[0].trim())) return UI.say('날짜는 2026-01-31 처럼 적어 주세요.'); D.patch([p.id], { date: v[0].trim(), tm: v[1].trim().slice(0, 8) }); H.sync(); return H.draw(); }
        if (c === 'pin') { D.patch([p.id], { pin: p.pin ? 0 : 1 }); H.sync(); H.draw(); return H.say(p.pin ? '고정을 풀었어요' : '맨 위에 고정했어요', 0, 1); }
        if (c === 'bin') return H.kill(all, () => { if ($('.thb', main)) H.draw(); else location.hash = H.cid(p); });
    }
});
return { roots, box, list, page, card: p => `<div class="thr">${set(p.up && post(p.up) || p, 1)}</div>`, kids, edit: p => { edit(p); }, fit: () => { const t = $('.thb textarea', main); if (t) tall(t); } };
}
