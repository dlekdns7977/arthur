/* Setting → Character: 인물(이름 · 글 속 이름 · 색 · 사진 i(스레드 · 말풍선의 얼굴 · '' = 뺌) · 글쓰기에 늘 보임 · 이름 없는 대사 색의 주인) · 상태창(글 속 <이름표 … /> 를 그리는 HTML 틀)
   저장 = site.cast { v 2, who, z, st: [{ tag, code 고친 틀(없으면 처음 틀), off }] } · 처음 것은 모양 묶음 안 (PK.cast) */
import { esc, $, ic, sw, unfold, pickFile, sending } from './kit.js?v=115';
import { face } from '../engine/bub.js?v=115';
import * as EX from './sample.js?v=115';
const NEW = ['#9a7fbd', '#c27f9b', '#b0923a', '#5597a0', '#b08463'], MAX = 60000;

export function people(H, { run, off, r, paint }) {
const PK = H.PK, base = () => PK.cast || { who: [], st: [], demo: {}, ex: [] }, now = () => Txt.cast(); let op = '';
const edit = (fn, key) => run((A, B) => { const c = B.site.cast = B.site.cast || {}; if (!c.v) { c.who = H.X.cast(c, PK.cast).who.map(x => { const y = { ...x }; delete y.was; delete y.nm; delete y.pn; return y; }); c.v = 2; } c.st = c.st || base().st.map(x => ({ tag: x.tag })); fn(c); }, key);
const act = (a, k, n, dis) => `<button type="button" data-a="${a}"${dis ? ' disabled' : off()}>${ic(k)}<span>${n}</span></button>`, dots = (id, on) => `<button type="button" class="ib" data-a="op" aria-label="더 보기" aria-expanded="${on}">${ic('dots')}</button>`;
const dot = (p, i) => `<label class="cdt" style="--c:${esc(Txt.hue(p) || '#8a867d')}"><input type="color" data-f="c" value="${esc(Txt.hue(p) || '#8a867d')}" aria-label="${esc(p.n || i + 1 + '번째 인물')} 색"${off()}></label>`;

/* ── 인물 ── */
const whoPan = i => { const l = now().who, p = l[i]; return `<div class="ln fcr"><span>사진</span><span>${face(p.n)}<button type="button" data-a="face"${off()}>${p.i ? '바꾸기' : '고르기'}</button>${p.i ? `<button type="button" data-a="noface"${off()}>빼기</button>` : ''}</span></div><label class="nt0 al0"><span>글 속 이름</span><input data-f="al" value="${esc((p.al || []).join(', '))}" placeholder="쉼표로 나눠요. 예: Rose, 로즈"${off()}></label>${sw('b', '글쓰기에 늘 보이기', p.b, off())}${sw('me', '이름 없는 대사를 이 사람 색으로', p.me, off())}<div class="acts">${act('up', 'up', '위로', !i)}${act('dn', 'dn', '아래로', i === l.length - 1)}${act('del', 'bin', '지우기')}</div>`; };
const whoRow = (p, i) => `<div class="cg${op === 'w' + i ? ' op' : ''}" data-id="w${i}"><div class="cr">${dot(p, i)}<input value="${esc(p.n)}" data-f="n" maxlength="40" placeholder="이름" aria-label="인물 이름" enterkeyhint="done"${off()}><span class="d">${p.b ? '기본' : ''}</span>${dots(i, op === 'w' + i)}</div><div class="co"><div>${op === 'w' + i ? whoPan(i) : ''}</div></div></div>`;
const look = () => { const ex = base().ex || [], l = now().who; return l.map((p, i) => { const [a, b] = ex[i % (ex.length || 1)] || ['"…"', '…']; return p.me ? `${a}\n(${b})` : `${p.n || '이름'} | ${a}\n(${b})`; }).join('\n\n'); };

/* ── 상태창 ── */
const demo = s => (base().demo || {})[s.tag] || `<${s.tag} ${Txt.st.keys(s.code || '').map(k => `${k}="${k}"`).join(' ')} />`, first = s => base().st.find(x => x.tag === s.tag);
const stPan = i => { const l = now().st, s = l[i], f = first(s); return `<div class="stv"></div><div class="acts">${act('code', 'pen', '틀 고치기')}${act('tag', 'tag', '칸 보기')}${f && s.code !== f.code ? act('back', 'undo', '처음으로') : ''}${act('sdel', 'bin', '지우기')}</div>`; };
const stRow = (s, i) => `<div class="cg${s.off ? ' off' : ''}${op === 's' + i ? ' op' : ''}" data-id="s${i}"><div class="cr"><b class="stn">${esc(s.tag)}</b><span class="d">${s.off ? '꺼짐' : ''}</span><button type="button" class="ib" data-a="eye" aria-label="${s.off ? '꺼짐 · 누르면 켜요' : '켜짐 · 누르면 꺼요'}"${off()}>${ic(s.off ? 'eyex' : 'eye')}</button>${dots(i, op === 's' + i)}</div><div class="co"><div>${op === 's' + i ? stPan(i) : ''}</div></div></div>`;
const show = () => { const e = $('#cst .cg.op .stv'); if (!e) return; const s = now().st[+op.slice(1)], d = Txt.st.read(demo(s)); if (s.code && d) Txt.st.put(e, Txt.st.fill(s.code, d.v)); };
const form = async (s, title) => { const v = await UI.ask({ title, msg: '값이 들어갈 자리에 {{칸 이름}} 을 적은 HTML 이에요.', fields: [...(s.tag ? [] : [{ label: '이름표 (영어 대문자로 시작)', ph: '예: Status', raw: 1 }]), { label: 'HTML 틀', value: s.code || '', area: 9, ph: '<div>{{npc}} · {{time}}</div>' }], ok: '저장' }); if (!v) return null;
    const tag = s.tag || v[0].trim().replace(/[<>/\s]/g, ''), code = v[v.length - 1].trim(); if (!/^[A-Z][A-Za-z0-9]{0,30}$/.test(tag)) return bad('이름표는 영어 대문자로 시작해야 해요.\n글 속 <Status … /> 에서 Status 부분이에요.'); if (!s.tag && now().st.some(x => x.tag === tag)) return bad('같은 이름표가 이미 있어요.'); if (!code) return bad('틀이 비어 있어요.'); if (code.length > MAX) return bad('틀이 너무 길어요.');
    if (/\breturn\s*\(|className=|useState/.test(code)) return bad('JSX 는 여기서 안 돌아가요.\n{{칸 이름}} 을 쓰는 HTML 로 바꾼 것만 넣을 수 있어요.'); if (!Txt.st.keys(code).length) return bad('{{칸 이름}} 이 하나도 없어요.'); return { tag, code }; };
const bad = t => { UI.say(t); return null; };

const html = () => { const c = now(), has = H.db().posts.some(p => p.smp && p.sub === 'talk'); return `<div id="cst"><div class="sheet g"><p class="lb">인물</p>${c.who.map(whoRow).join('')}<div class="adds"><button type="button" data-a="add"${off()}>${ic('plus')}인물</button></div></div>
<div class="sheet g"><p class="lb">이렇게 보여요</p><div class="tx pv0">${Txt.render(look(), { talk: 1 }).html}</div></div>
<div class="sheet g"><p class="lb">상태창</p>${c.st.map(stRow).join('')}<div class="adds"><button type="button" data-a="sadd"${off()}>${ic('plus')}상태창</button></div></div>
${PK.talk && !has ? `<div class="sheet g">${r('예시 글', '대사와 상태창이 들어간 글 두 개를 Log › Talk 에 넣어요', 'talk', '넣기')}</div>` : ''}<p class="hint">글쓰기에 대사를 붙여넣으면 바꿀지 물어봐요. 발행 설정의 '캐릭터 대사'로 언제든 켜고 끌 수 있어요.</p></div>`; };
const draw = () => paint(), again = () => { const e = $('#cst .pv0'); if (e) e.innerHTML = Txt.render(look(), { talk: 1 }).html; };
const toggle = id => { const g = k => k && $(`#cst .cg[data-id="${k}"]`), was = g(op), el = g(id), fill = () => op[0] === 'w' ? whoPan(+op.slice(1)) : stPan(+op.slice(1)); op = op === id ? '' : id; if (was) unfold(was, false); if (op) { unfold(el, true, fill); H.X.paint(el); show(); } };

async function click(e) {
    const q = s => e.target.closest(s), g = q('.cg'), id = g && g.dataset.id, i = id && +id.slice(1); let x;
    if (x = q('[data-m=talk]')) { x.disabled = true; H.say('예시 글을 넣는 중이에요', 1); try { await EX.putTalk(H.X, PK, f => H.say('예시 글을 넣는 중이에요', 1, 0, f)); H.sync(); draw(); H.say('Log › Talk 에 넣었어요'); } catch (er) { x.disabled = false; H.oops(er); } return; }
    if (x = q('[data-t]')) { const t = x.dataset.t, y = x.getAttribute('aria-checked') !== 'true'; x.setAttribute('aria-checked', y); edit(c => { const p = c.who[i]; if (t === 'me') c.who.forEach(z => { delete z.me; }); if (y) p[t] = 1; else delete p[t]; }); return setTimeout(draw, 260); }
    if (!(x = q('[data-a]'))) return; const a = x.dataset.a;
    if (a === 'op') return toggle(id);
    if (a === 'add') { const n = now().who.length; edit(c => { c.who.push({ n: '', al: [], c: NEW[n % NEW.length] }); }); op = 'w' + n; draw(); const f = $(`#cst [data-id=w${n}] [data-f=n]`); if (f) f.focus(); return; }
    if (a === 'face') { const [f] = await pickFile('image/*'), o = f && await UI.photo(1); if (!o) return; try { const [u] = await H.X.D.upload([f], (n, m, v) => H.say(sending(n, m), 1, 0, v), o.keep); edit(c => { c.who[i].i = u; }); H.hush(); draw(); H.say('사진을 바꿨어요', 0, 1); } catch (er) { H.oops(er); } return; }
    if (a === 'noface') { edit(c => { c.who[i].i = ''; }); return draw(); }
    if (a === 'up' || a === 'dn') { const d = a === 'up' ? -1 : 1; edit(c => { c.who.splice(i + d, 0, c.who.splice(i, 1)[0]); }); op = 'w' + (i + d); return draw(); }
    if (a === 'del') { const p = now().who[i]; if (p.n && !await UI.yes(`${p.n} 지울까요?\n글은 그대로 있고, 이 사람 색만 없어져요.`, { danger: 1, ok: '지우기' })) return; op = ''; edit(c => { c.who.splice(i, 1); }); return draw(); }
    if (a === 'eye') { edit(c => { const s = c.st[i]; if (s.off) delete s.off; else s.off = 1; }); return draw(); }
    if (a === 'sadd' || a === 'code') { const s = a === 'code' ? now().st[i] : {}, v = await form(s, a === 'code' ? s.tag + ' 틀' : '새 상태창'); if (!v) return; edit(c => { if (a === 'code') c.st[i].code = v.code; else c.st.push(v); }); if (a === 'sadd') op = 's' + (now().st.length - 1); return draw(); }
    if (a === 'tag') { const s = now().st[i]; return UI.say(`글에 이렇게 쓰면 나와요\n<${s.tag} ${Txt.st.keys(s.code || '').map(k => k + '="…"').join(' ')} />`); }
    if (a === 'back') { edit(c => { delete c.st[i].code; }); return draw(); }
    if (a === 'sdel') { const s = now().st[i]; if (!await UI.yes(`${s.tag} 상태창을 지울까요?\n글은 그대로 있고, 칸 이름과 값만 보이게 돼요.`, { danger: 1, ok: '지우기' })) return; op = ''; edit(c => { c.st.splice(i, 1); }); return draw(); }
}
function input(t, soon) {
    const g = t.closest('.cg'), i = g && +g.dataset.id.slice(1), f = t.dataset.f, v = t.value; if (!f) return; if (f === 'c') t.parentElement.style.setProperty('--c', v);
    soon(() => { edit(c => { const p = c.who[i]; if (!p) return; p[f] = f === 'al' ? v.split(',').map(y => y.trim()).filter(Boolean) : v.trim(); }, 'cast' + f + i); again(); });
}
return { html, click, input, wire: show };
}
