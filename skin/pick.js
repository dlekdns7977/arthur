/* 여러 개 고르기 (주인만 · 목록에서 꾹) → 아래 아이콘 줄: 하트 · 옮기기 · 공개/비공개 · 태그 · 사진 묶기 · 지우기 */
import { esc, $, $$, ib, press } from './kit.js?v=26';
export function picker(H) {
const D = H.X.D, main = H.main, set = new Set(); let on = false; const P = document.createElement('div'); P.id = 'pk'; P.className = 'strip0'; P.inert = true; document.body.append(P);
const row = id => H.db().posts.find(p => p.id === id), many = () => [...set].map(row).filter(Boolean), whole = () => many().flatMap(p => p.al ? H.db().posts.filter(x => x.al === p.al) : [p]);   // 묶음은 통째로
const draw = () => { const l = many(), ph = l.length && l.every(p => p.ph); P.innerHTML = `<div class="ibs"><b class="no0">${set.size}</b>${ib('heart', 'heart', '하트', l.length && l.every(p => p.hr) ? ' aria-pressed="true"' : '')}${ib('move', 'box', '카테고리 옮기기')}${ib('hide', l.length && l.every(p => p.hidden) ? 'eyex' : 'eye', '공개 · 비공개 바꾸기')}${ib('tag', 'tag', '태그')}${ph && (l.length > 1 || l[0].al) ? ib('pile', l.length === 1 ? 'un' : 'pile', l.length === 1 ? '묶음 풀기' : '하나로 묶기') : ''}${ib('bin', 'bin', '지우기')}${ib('x', 'x', '그만 고르기')}</div>`; $$('[data-id]', main).forEach(e => e.classList.toggle('sel', set.has(e.dataset.id))); };
const open = y => { on = y; if (!y) set.clear(); document.body.classList.toggle('picking', y); P.classList.toggle('on', y); P.inert = !y; draw(); };
const toggle = id => { set.has(id) ? set.delete(id) : set.add(id); if (!set.size) return open(false); draw(); };
press(main, '.pgr [data-id],.fnd [data-id]', e => { if (!on) open(true); toggle(e.dataset.id); }, () => H.db().write);
main.addEventListener('click', e => { if (!on) return; const x = e.target.closest('[data-id]'); if (x) { e.preventDefault(); e.stopPropagation(); toggle(x.dataset.id); } }, true);
const done = t => { open(false); H.sync(); H.draw(); if (t) H.say(t, 0, 1); };
P.addEventListener('click', async e => {
    const b = e.target.closest('button'), a = b && b.dataset.a, l = whole(), ids = l.map(p => p.id); if (!a) return; if (a === 'x') return open(false);
    try {
        if (a === 'heart') { const y = !l.every(p => p.hr); D.patch(ids, { hr: y ? 1 : 0 }); return done(y ? '하트했어요' : '하트를 뺐어요'); }
        if (a === 'move') { if (await H.move(ids)) open(false); return; }
        if (a === 'hide') { const y = !l.every(p => p.hidden); open(false); return H.hide(ids, y); }
        if (a === 'tag') { const c = l.reduce((x, p) => x.filter(t => (p.tags || []).includes(t)), (l[0].tags || []).slice()), r = await UI.ask({ title: `태그 (${l.length}개)`, msg: '쉼표로 나눠 적어 주세요.', fields: [{ value: c.join(', ') }], ok: '저장' }); if (!r) return; const t = r[0].split(',').map(x => x.trim().replace(/^#/, '')).filter(Boolean); D.patch(ids, p => ({ tags: [...new Set([...(p.tags || []).filter(x => !c.includes(x)), ...t])] })); return done('태그를 저장했어요'); }
        if (a === 'pile') { const f = many()[0]; if (set.size === 1) { D.patch(ids, { al: '', al1: 0 }); return done('묶음을 풀었어요'); } const al = 'a' + Date.now().toString(36); D.patch(ids, p => ({ al, al1: p.id === f.id ? 1 : 0, board: f.board, sub: f.sub })); return done('하나로 묶었어요'); }
        if (a === 'bin') { return H.kill(ids, () => { open(false); H.sync(); H.draw(); }); }
    } catch (er) { H.oops(er); }
});
return { off: () => { if (on) open(false); }, on: () => on };
}
