/* Banner 화면: 내 배너(방문자가 저장 · 주소 복사) + 교환한 배너(작게 · 누르면 그 블로그가 새 창에 · 주소가 없으면 그림만)
   자료 = site.bnr (data.js 맨 위) · 아직 한 번도 안 고쳤으면 모양 묶음에 든 기본 배너(PK.bnr) → 고치면 통째로 site.bnr 로 옮겨 적힘
   주인: + 로 넣고 · 위 연필을 누르면 줄로 바뀜 (끌어서 순서 · 고치기 · 빼기) */
import { esc, $, $$, ic, ib, calm, pickFile, drag, tops, slip, copy } from './kit.js?v=48';
/* 적은 주소 → 진짜 주소 (http · https 만) */
const web = s => { try { const u = new URL(/^[a-z]+:\/\//i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) && /\.[^.]/.test(u.hostname) && !u.username ? u.href : ''; } catch (e) { return ''; } };
const host = u => u ? new URL(u).hostname.replace(/^www\./, '') : '', name = b => b.n || host(b.u) || (b.me ? '내 배너' : '배너');
export function banner(H) {
    let ed = 0; const D = H.X.D, own = () => H.db().write, all = () => H.db().site.bnr || H.PK.bnr || [], of = me => all().filter(b => !!b.me === !!me);
    const change = fn => { D.quick((A, B) => { const l = B.site.bnr || JSON.parse(JSON.stringify(H.PK.bnr || [])); B.site.bnr = fn(l) || l; }); H.sync(); };

    /* ── 보이는 것: 어떤 비율이든 안 잘림 · 작은 그림은 안 늘림 ── */
    const img = (b, wide, tall) => { const w = +b.w || 1, h = +b.h || 1; return `<img alt="${esc(name(b))}" data-pic="${esc(b.img)}" ${b.me || b.o ? 'data-full' : 'data-small'} style="aspect-ratio:${w}/${h};--w:${Math.round(Math.min(w, wide, tall * w / h))}px">`; };
    const mine = b => `<div class="bn-me" data-id="${esc(b.id)}">${img(b, 400, 240)}<p>${ib('copy', 'link', '블로그 주소 복사')}${ib('save', 'save', '배너 저장')}</p></div>`;
    const one = b => b.u ? `<a data-id="${esc(b.id)}" href="${esc(b.u)}" target="_blank" rel="noopener noreferrer" title="${esc(name(b))}">${img(b, 400, 96)}</a>` : `<span data-id="${esc(b.id)}">${img(b, 400, 96)}</span>`;
    const row = b => `<div class="or" data-id="${esc(b.id)}"><button type="button" class="ib gp" aria-label="끌어서 옮기기">${ic('grip')}</button>${img(b, 120, 40)}<b>${esc(name(b))}</b>${ib('pen', 'pen', '고치기')}${ib('bin', 'bin', '빼기')}</div>`;
    const sec = (me, bare) => {
        const l = of(me), w = own(); if (!l.length && !w) return '';
        return `<section data-me="${me}">${bare ? '' : `<div class="h"><h2>${me ? 'Mine' : 'Friends'}</h2>${w ? `<span class="ibs">${ib('add', 'plus', me ? '내 배너 넣기' : '교환한 배너 넣기')}</span>` : ''}</div>`}${!l.length ? `<p class="hint">${me ? '내 배너를 넣으면 방문자가 저장해 갈 수 있어요. 800×160 처럼 가로로 긴 그림이 잘 어울려요.' : '교환한 배너를 넣는 곳이에요.'}</p>` : ed ? `<div class="bn-l" data-drag="bnr">${l.map(row).join('')}</div>` : me ? l.map(mine).join('') : `<div class="bn-g">${l.map(one).join('')}</div>`}</section>`;
    };
    const body = () => { if (!own()) ed = 0; const w = own(), n = all().length; if (!n && !w) return H.empty('아직 배너가 없어요.'); const bare = !w && (!of(1).length || !of(0).length); return sec(1, bare) + sec(0, bare); };   // 방문자에게 한 칸뿐이면 작은 제목 없이
    const pen = () => own() && all().length ? ib('ed', ed ? 'ok' : 'pen', ed ? '다 고쳤어요' : '배너 고치기', ` aria-pressed="${!!ed}"`) : '';
    const html = () => `<div class="h"><h1>Banner</h1><span class="ibs" id="bn-ed">${pen()}</span></div><div class="bnr">${body()}</div>`;
    const wire = () => $$('.bn-l', H.main).forEach(x => drag(x, '.gp', ids => { try { change(l => { const at = new Map(ids.map((k, i) => [k, i])), s = l.filter(b => at.has(b.id)).sort((a, b) => at.get(a.id) - at.get(b.id)); let i = 0; return l.map(b => at.has(b.id) ? s[i++] : b); }); } catch (e) { H.oops(e); } }));
    const paint = fade => {
        const e = $('.bnr', H.main); if (!e) return; const was = tops(e, '[data-id]'); e.innerHTML = body(); $('#bn-ed').innerHTML = pen(); H.X.paint(e); wire();
        if (!fade) slip(e, '[data-id]', was); else if (!calm) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
    };

    /* ── 넣기 · 고치기 (주인만) ── */
    const ask = async (b, f, extra) => {   // f = 새 그림 → 글 묻기 { n, u, me, keep } · 'img' 그림 바꾸기 · null 취소
        const v = { n: b.n || '', u: b.u || '', me: !!b.me, wipe: true }; let msg = '';
        for (;;) {
            const text = !f || !b.me, r = await UI.ask({ title: f && !b.id ? b.me ? '내 배너 넣기' : '교환한 배너 넣기' : '배너', msg, ok: f && !b.id ? '넣기' : '저장', extra, fields: [
                ...(text ? [{ label: '이름', value: v.n, ph: '블로그 이름' }, { label: '주소', value: v.u, ph: 'https://', raw: 1, hint: '비워 두면 그림만 보여요.' }] : []), ...(f ? [] : [{ check: 1, label: '내 배너', value: v.me, hint: '켜면 방문자가 저장해 갈 수 있어요.' }]),
                ...(f ? [{ check: 1, label: '메타데이터 지우기', value: v.wipe, hint: (f.type === 'image/gif' ? '움직이는 그림은 이걸 꺼야 움직여요. ' : '') + UI.meta }] : [])] });
            if (!Array.isArray(r)) return r; if (text) { v.n = r[0].trim(); v.u = r[1].trim(); } if (f) v.wipe = r[r.length - 1]; else v.me = r[2];
            const u = v.u && web(v.u); if (v.u && !u) { msg = '주소를 다시 봐 주세요. https:// 로 시작하는 주소예요.'; continue; } return { n: v.n, u, me: v.me, keep: !v.wipe };
        }
    };
    const up = async (f, keep) => { const m = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('사진을 읽지 못했어요'); }), s = { w: m.width, h: m.height }; if (m.close) m.close(); const [ref] = await D.upload([f], (i, n, p) => H.say('배너 올리는 중', 1, 0, p), keep); return { ...s, img: ref, o: keep ? 1 : 0 }; };
    const tidy = b => { for (const k of ['n', 'u', 'me', 'o']) if (!b[k]) delete b[k]; return b; }, set = (id, o) => change(l => l.map(b => b.id === id ? tidy({ ...b, ...o }) : b));
    const add = async me => { const [f] = await pickFile('image/*'); if (!f) return; const v = await ask({ me }, f); if (!v) return; const o = await up(f, v.keep), id = Date.now().toString(36); change(l => { l.push(tidy({ id, n: v.n, u: v.u, me: me ? 1 : 0, ...o })); }); paint(); H.say('배너를 넣었어요', 0, 1); };
    const swap = async b => { const [f] = await pickFile('image/*'); if (!f) return; const v = await ask({ ...b, me: 1 }, f); if (!v) return; set(b.id, await up(f, v.keep)); paint(); H.say('그림을 바꿨어요', 0, 1); };
    const edit = async b => { const v = await ask(b, null, [['img', '그림 바꾸기']]); if (!v) return; if (v === 'img') return swap(b); set(b.id, { n: v.n, u: v.u, me: v.me ? 1 : 0 }); paint(); H.say('저장했어요', 0, 1); };
    const out = async b => { if (!await UI.yes('이 배너를 뺄까요?', { ok: '빼기' })) return; change(l => l.filter(x => x.id !== b.id)); if (!all().length) ed = 0; paint(); H.say('배너를 뺐어요', 0, 1); };
    H.main.addEventListener('click', async e => {
        const x = e.target.closest('.bnr [data-a],#bn-ed [data-a]'); if (!x) return; const a = x.dataset.a, q = x.closest('[data-id]'), b = q && all().find(y => y.id === q.dataset.id);
        try {
            if (a === 'ed') { ed = ed ? 0 : 1; return paint(1); }
            if (a === 'save') return await H.keepPic(b.img, H.title());
            if (a === 'copy') { await copy(location.origin + location.pathname); return H.say('블로그 주소를 복사했어요'); }
            if (!own()) return; if (a === 'add') return await add(+x.closest('section').dataset.me); if (a === 'pen') return await edit(b); if (a === 'bin') return await out(b);
        } catch (er) { H.oops(er); }
    });
    addEventListener('hashchange', () => { ed = 0; });
    return { html, wire };
}
