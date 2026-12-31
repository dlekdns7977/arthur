/* Banner 화면: 칸 셋 = 지금 이 블로그(크게 · 방문자가 주소 복사 · 그림 저장) · 내 다른 블로그 · 친구 (작게 두 줄 · 누르면 새 창 · 주소가 없으면 그림만)
   자료 = site.bnr { t: [칸 이름 셋], l: [{ id, g 칸 0~2, n 이름, u 주소, img, w, h, o 원본 그대로 }], one: 다른 블로그와 친구를 한 칸으로 (배너의 g 는 그대로 → 끄면 다시 나뉨) } · 한 번도 안 고쳤으면 모양 묶음에 든 것(PK.bnr) → 고치면 통째로 옮겨 적힘
   주인: 제목 옆 연필 하나 → 칸 이름은 그 자리에서 적고 · 배너는 줄로 (+ 넣기 · 끌어서 순서 · 그림을 누르면 바꾸기 · 연필 = 이름 · 주소 · 칸 옮기기 · 빼기) */
import { esc, $, $$, ic, ib, mix, sw, calm, pickFile, drag, tops, slip, copy } from './kit.js?v=50';
const T = ['Mine', 'My Blogs', 'Friends'];
/* 적은 주소 → 진짜 주소 (http · https 만) */
const web = s => { try { const u = new URL(/^[a-z]+:\/\//i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) && /\.[^.]/.test(u.hostname) && !u.username ? u.href : ''; } catch (e) { return ''; } };
const name = b => b.n || (b.u ? new URL(b.u).hostname.replace(/^www\./, '') : '');
export function banner(H) {
    let ed = 0; const D = H.X.D, own = () => H.db().write, base = s => s.bnr || H.PK.bnr || { t: [], l: [] }, box = () => base(H.db().site), gs = () => box().one ? [0, 2] : [0, 1, 2], at = b => b.g && box().one ? 2 : b.g, of = g => box().l.filter(b => at(b) === g), title = g => box().t[g] || T[g];
    const change = (fn, key) => { D.quick((A, B) => { const o = JSON.parse(JSON.stringify(base(B.site))); fn(o); B.site.bnr = o; }, key); H.sync(); };

    /* ── 보이는 것: 어떤 비율이든 안 잘림 · 작은 그림은 안 늘림 ── */
    const img = (b, wide, tall) => { const w = +b.w || 1, h = +b.h || 1; return `<img alt="${esc(name(b))}" data-pic="${esc(b.img)}" ${!b.g || b.o ? 'data-full' : 'data-small'} style="aspect-ratio:${w}/${h};--w:${Math.round(Math.min(w, wide, tall * w / h))}px">`; };
    const mine = b => `<div class="bn-me" data-id="${esc(b.id)}">${img(b, 460, 240)}<p>${ib('copy', 'link', '블로그 주소 복사')}${ib('save', 'save', '배너 저장')}</p></div>`;
    const one = b => b.u ? `<a data-id="${esc(b.id)}" href="${esc(b.u)}" target="_blank" rel="noopener noreferrer" title="${esc(name(b))}">${img(b, 400, 96)}</a>` : `<span data-id="${esc(b.id)}">${img(b, 400, 96)}</span>`;
    const row = b => `<div class="or" data-id="${esc(b.id)}"><button type="button" class="ib gp" aria-label="끌어서 옮기기">${ic('grip')}</button><button type="button" class="bn-p" data-a="pic" aria-label="그림 바꾸기">${img(b, 120, 40)}</button><b>${esc(name(b))}</b>${ib('pen', 'pen', '이름 · 주소 고치기')}${ib('bin', 'bin', '빼기')}</div>`;
    const see = g => { const l = of(g); return l.length ? `<section data-g="${g}"><div class="h"><h2>${mix(title(g))}</h2></div>${g ? `<div class="bn-g">${l.map(one).join('')}</div>` : l.map(mine).join('')}</section>` : ''; };
    const fix = g => `<section data-g="${g}"><div class="h"><input class="bn-t" value="${esc(box().t[g] || '')}" placeholder="${T[g]}" maxlength="30" aria-label="칸 이름" enterkeyhint="done" autocomplete="off"><span class="ibs">${ib('add', 'plus', '배너 넣기')}</span></div><div class="bn-l" data-drag="bnr">${of(g).map(row).join('')}</div></section>`;
    const body = () => { if (!own()) ed = 0; return ed ? '<p class="hint">칸 이름은 눌러서 바로 고치고, 배너는 그림을 누르면 바꿀 수 있어요. 800×160 처럼 가로로 긴 그림이 잘 어울려요.</p>' + sw('one', `${esc(title(1))} · ${esc(title(2))} 한 칸으로`, box().one) + gs().map(fix).join('') : box().l.length ? gs().map(see).join('') : H.empty('아직 배너가 없어요.'); };
    const pen = () => own() ? ib('ed', ed ? 'ok' : 'pen', ed ? '다 고쳤어요' : '배너 · 칸 이름 고치기') : '';
    const html = () => `<div class="h"><h1>Banner</h1><span class="ibs" id="bn-ed">${pen()}</span></div><div class="bnr">${body()}</div>`;
    const wire = () => $$('.bn-l', H.main).forEach(x => drag(x, '.gp', ids => { try { change(o => { const at = new Map(ids.map((k, i) => [k, i])), s = o.l.filter(b => at.has(b.id)).sort((a, b) => at.get(a.id) - at.get(b.id)); let i = 0; o.l = o.l.map(b => at.has(b.id) ? s[i++] : b); }); } catch (e) { H.oops(e); } }));
    const paint = fade => {
        const e = $('.bnr', H.main); if (!e) return; const was = tops(e, '[data-id]'); e.innerHTML = body(); $('#bn-ed').innerHTML = pen(); H.X.paint(e); wire();
        if (!fade) slip(e, '[data-id]', was); else if (!calm) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
    };

    /* ── 칸 이름: 적는 대로 잠깐 뒤 저장 (비우면 처음 이름) ── */
    let tm = 0, late = null; const flush = () => { clearTimeout(tm); const f = late; late = null; if (f) try { f(); } catch (e) { H.oops(e); } };
    H.main.addEventListener('input', e => { const i = e.target.closest('.bn-t'); if (!i) return; const g = +i.closest('section').dataset.g, v = i.value.trim(); clearTimeout(tm); late = () => change(o => { o.t = T.map((_, k) => k === g ? v : o.t[k] || ''); }, 'bnt' + g); tm = setTimeout(flush, 500); });
    H.main.addEventListener('focusout', e => { if (e.target.closest('.bn-t')) flush(); }); H.main.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.closest('.bn-t')) e.target.blur(); });

    /* ── 배너 넣기 · 고치기 ── */
    const ask = async (b, f, extra) => {   // f = 새 그림 → { n, u, keep } · 'mv' 칸 옮기기 · null 취소
        const v = { n: b.n || '', u: b.u || '', wipe: true }, text = !f || !b.id, link = text && b.g; let msg = '';
        for (;;) {
            const r = await UI.ask({ title: b.id ? f ? '그림 바꾸기' : '배너 고치기' : '배너 넣기', msg, ok: b.id ? '저장' : '넣기', extra, fields: [
                ...(text ? [{ label: '이름', value: v.n, ph: '블로그 이름' }] : []), ...(link ? [{ label: '주소', value: v.u, ph: 'https://', raw: 1, hint: '비워 두면 그림만 보여요.' }] : []),
                ...(f ? [{ check: 1, label: '메타데이터 지우기', value: v.wipe, hint: (f.type === 'image/gif' ? '움직이는 그림은 이걸 꺼야 움직여요. ' : '') + UI.meta }] : [])] });
            if (!Array.isArray(r)) return r; if (text) v.n = r[0].trim(); if (link) v.u = r[1].trim(); if (f) v.wipe = r[r.length - 1];
            const u = v.u && web(v.u); if (link && v.u && !u) { msg = '주소를 다시 봐 주세요. https:// 로 시작하는 주소예요.'; continue; } return { n: v.n, u, keep: !v.wipe };
        }
    };
    const up = async (f, keep) => { const m = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('사진을 읽지 못했어요'); }), s = { w: m.width, h: m.height }; if (m.close) m.close(); const [ref] = await D.upload([f], (i, n, p) => H.say('배너 올리는 중', 1, 0, p), keep); return { ...s, img: ref, o: keep ? 1 : 0 }; };
    const tidy = b => { for (const k of ['n', 'u', 'o']) if (!b[k]) delete b[k]; return b; }, set = (id, x) => change(o => { o.l = o.l.map(b => b.id === id ? tidy({ ...b, ...x }) : b); }), done = t => { paint(); H.say(t, 0, 1); };
    const add = async g => { const [f] = await pickFile('image/*'), v = f && await ask({ g }, f); if (!v) return; const x = await up(f, v.keep), id = Date.now().toString(36); change(o => { o.l.push(tidy({ id, g, n: v.n, u: v.u, ...x })); }); done('배너를 넣었어요'); };
    const swap = async b => { const [f] = await pickFile('image/*'), v = f && await ask(b, f); if (!v) return; set(b.id, await up(f, v.keep)); done('그림을 바꿨어요'); };
    const edit = async b => {
        const v = await ask(b, null, [['mv', '칸 옮기기']]); if (!v) return; if (v !== 'mv') { set(b.id, { n: v.n, u: v.u }); return done('저장했어요'); }
        const to = await UI.ask({ title: '어느 칸으로 옮길까요?', choices: gs().filter(g => g !== at(b)).map(g => [String(g), title(g)]) }); if (to) { change(o => { const i = o.l.findIndex(x => x.id === b.id); if (i >= 0) o.l.push({ ...o.l.splice(i, 1)[0], g: +to }); }); done('옮겼어요'); }
    };
    const out = async b => { if (!await UI.yes('이 배너를 뺄까요?', { ok: '빼기' })) return; change(o => { o.l = o.l.filter(x => x.id !== b.id); }); done('배너를 뺐어요'); };
    H.main.addEventListener('click', async e => {
        const s = e.target.closest('.bnr [data-t=one]'); if (s && own()) { flush(); try { change(o => { if (o.one) delete o.one; else o.one = 1; }); s.setAttribute('aria-checked', !!box().one); setTimeout(paint, calm ? 0 : 240); H.say(box().one ? '한 칸으로 합쳤어요' : '다시 나눴어요', 0, 1); } catch (er) { H.oops(er); } return; }
        const x = e.target.closest('.bnr [data-a],#bn-ed [data-a]'); if (!x) return; const a = x.dataset.a, q = x.closest('[data-id]'), b = q && box().l.find(y => y.id === q.dataset.id); flush();
        try {
            if (a === 'save') return await H.keepPic(b.img, H.title());
            if (a === 'copy') { await copy(location.origin + location.pathname); return H.say('블로그 주소를 복사했어요'); }
            if (!own()) return; if (a === 'ed') { ed = ed ? 0 : 1; return paint(1); }
            if (a === 'add') return await add(+x.closest('section').dataset.g); if (a === 'pic') return await swap(b); if (a === 'pen') return await edit(b); if (a === 'bin') return await out(b);
        } catch (er) { H.oops(er); }
    });
    addEventListener('hashchange', () => { flush(); ed = 0; });
    return { html, wire };
}
