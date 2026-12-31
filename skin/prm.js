/* Notice 안의 Prompt 탭: 두 사람 = 이름 + 사진(누르면 크게) + Character · Outfit(누르면 펴짐 · 글을 누르면 복사) + Copy all · 자료와 고치기 = slab.js
   글 { who: [{ n, p: [사진], c 캐릭터 글, o: [{ n 옷 이름, t 옷 글 }] } × 2] } · Copy all = 캐릭터 글 + 지금 고른 옷 */
import { esc, $, $$, ic, calm, mix, EASE } from './kit.js?v=36';
import { slab, mk, btn } from './slab.js?v=36';
export const PID = 'notice/prompt';
const JOIN = ',\n\n', cut = t => t.trim().replace(/[,\s]+$/, '');
export function prm(X, H) {
    const at = [0, 0], op = new Set(), cp = (k, n) => `<button type="button" class="ib pm-c" data-c="${k}" aria-label="${n}">${ic('copy')}${ic('ok')}</button>`;   // at = 고른 옷 · op = 펴 둔 줄
    const one = w => w.o[at[S.doc().who.indexOf(w)]] || w.o[0], two = n => { const i = n.indexOf(' '); return i < 0 ? mix(n) : mix(n.slice(0, i)) + '<br>' + mix(n.slice(i + 1)); };
    const row = (id, n, more, body) => { const y = op.has(id); return `<div class="pm-r${y ? ' on' : ''}"><button type="button" class="pm-h" data-pf="${id}" aria-expanded="${y}" aria-controls="${id}"><span lang="en">${n}</span>${more}${ic('dn1')}</button>${cp(id, n + ' 복사')}<div class="dz-w${y ? ' on' : ''}" id="${id}"${y ? '' : ' inert'}><div><div class="pm-b">${body}</div></div></div></div>`; };
    const html = d => `<div class="pm-2">${d.who.map((w, i) => { const o = w.o[at[i]] || w.o[at[i] = 0]; return `<section class="pm-w" data-i="${i}"><header><h2 lang="en">${two(w.n)}</h2>${w.p.length ? `<button type="button" class="pm-p" aria-label="${esc(w.n)} 사진 크게 보기"><img alt="" draggable="false">${w.p.length > 1 ? `<i>${w.p.length}</i>` : ''}</button>` : ''}</header>
${w.c ? row('pc' + i, 'Character', '', `<p class="pm-t" data-c="pc${i}">${esc(w.c)}</p>`) : ''}${o ? row('po' + i, 'Outfit', `<em>${w.o.map(x => mix(x.n)).filter(Boolean).join(' · ')}</em>`, (w.o.length > 1 ? `<p class="pm-o" role="group" aria-label="옷 고르기">${w.o.map((x, k) => `<button type="button" data-o="${k}" aria-pressed="${k === at[i]}">${mix(x.n || k + 1)}</button>`).join('')}</p>` : '') + `<p class="pm-t" data-c="po${i}">${esc(o.t)}</p>`) : ''}${w.c || o ? `<button type="button" class="pm-a" data-c="all${i}"><span lang="en">Copy all</span>${ic('copy')}${ic('ok')}</button>` : ''}</section>`; }).join('')}</div>`;
    const ready = (el, d) => { Promise.all($$('.pm-w', el).map((s, i) => { const m = $('.pm-p img', s); return m && S.show(m, d.who[i].p[0], 1); })).then(() => el.classList.add('in')); };
    const copy = async t => { try { await navigator.clipboard.writeText(t); } catch (e) { const a = mk('textarea', 'pm-x'); a.value = t; document.body.append(a); a.select(); const y = document.execCommand('copy'); a.remove(); if (!y) throw new Error('복사하지 못했어요. 글을 꾹 눌러서 복사해 주세요'); } };
    const T = new WeakMap(), flash = l => l.forEach(b => { b.classList.add('ok'); clearTimeout(T.get(b)); T.set(b, setTimeout(() => b.classList.remove('ok'), 1700)); });
    document.addEventListener('click', async e => {
        const s = e.target.closest('.pmt:not(.ed0) .pm-w'), d = S.doc(); if (!s || !d) return; const i = +s.dataset.i, w = d.who[i], q = k => e.target.closest(k); let b;
        if (b = q('[data-pf]')) { const id = b.dataset.pf, y = !op.has(id), p = $('#' + id, s); y ? op.add(id) : op.delete(id); b.setAttribute('aria-expanded', y); p.classList.toggle('on', y); p.inert = !y; p.parentElement.classList.toggle('on', y); return; }
        if (q('.pm-p')) return H.big(w.p.map((r, k) => ({ n: i + '.' + k, title: w.n, src: z => S.url(r, z) })));
        if (b = q('[data-o]')) { const k = +b.dataset.o; if (k === at[i]) return; at[i] = k; $$('[data-o]', s).forEach((x, j) => x.setAttribute('aria-pressed', j === k)); const p = $('p.pm-t', b.closest('.pm-b')), h = p.offsetHeight; p.textContent = w.o[k].t; $$('.pm-t.ok,.pm-c.ok,.pm-a.ok', s).forEach(x => x.classList.remove('ok')); if (!calm) p.animate([{ height: h + 'px', opacity: 0 }, { height: p.offsetHeight + 'px', opacity: 1 }], { duration: 420, easing: EASE }); return; }
        if (b = q('[data-c]')) {
            if (String(getSelection()) && b.nodeName === 'P') return; const k = b.dataset.c, o = one(w), all = /^all/.test(k), t = all ? [w.c, o && o.t].filter(x => x && x.trim()).map(cut).join(JOIN) : /^pc/.test(k) ? w.c : o.t;
            try { await copy(t); flash($$(`[data-c="${k}"]`, s)); H.say(all ? `${w.n.split(' ')[0]}${o && o.n ? ' · ' + o.n : ''} 전체 복사했어요` : '복사했어요'); } catch (er) { H.say(er.message); }
        }
    });
    const form = (v, F) => v.who.flatMap(w => {
        const h = F.head(w.n), box = mk('div', 'ed-ps'), draw = () => box.replaceChildren(...w.p.map((r, k) => { const m = mk('img'); F.show(m, r, 1); return mk('div', '', m, btn('ib', '이 사진 빼기', () => { w.p.splice(k, 1); F.dirty(); draw(); }, 'x'), k ? btn('t', '대표로', () => { w.p.unshift(w.p.splice(k, 1)[0]); F.dirty(); draw(); }) : mk('span', 't', '대표')); }), btn('ed-pl', '사진 더하기', async () => { const l = await F.pick(1); if (l.length) { w.p.push(...l); draw(); } }, 'plus')); draw();
        return [h, box, F.one('이름', w, 'n', { line: 1, cls: 'big', on: t => { h.textContent = t; } }), F.one('Character', w, 'c', { rows: 5, ph: '캐릭터 프롬프트' }), mk('p', 'ed-u', 'Outfit'),
            F.list(w.o, (x, del) => { const s = F.sec(() => x.n, x, [F.one('옷 이름', x, 'n', { line: 1, on: () => s.name() }), F.one('프롬프트', x, 't', { rows: 3 })], { grip: 1, del, none: '새 옷' }); return s; }, '옷 더하기', () => ({ n: '', t: '' }), x => !(x.n + x.t).trim())];
    });
    const S = slab(X, H, { key: 'prm', id: PID, cls: 'pmt', html, ready, form, first: d => (d.who[0].p[0] || 'art:pm-him'), pics: v => v.who.flatMap(w => w.p.map((_, i) => [w.p, i])), check: v => { for (const w of v.who) { w.n = w.n.trim(); w.c = w.c.trim(); w.o.forEach(x => { x.n = x.n.trim(); x.t = x.t.trim(); }); if (!w.n) return '이름을 적어 주세요'; if (w.o.some(x => !x.t)) return '글이 빈 옷이 있어요. 적거나 빼 주세요'; } } });
    return S;
}
