/* 주인 화면: 처음 만들기 · 들어가기 · 관리 */
import * as D from './data.js?v=1';
import * as L from './lock.js?v=1';
import { esc, day } from '../skin/skin.js?v=1';
import { toast, show, go, okBoard, view } from './app.js?v=1';
const app = document.getElementById('app'), $ = s => app.querySelector(s), MIN = 12;
const pw = (n, ph, cur) => `<input type="password" name="${n}" placeholder="${ph}" autocomplete="${cur ? 'current' : 'new'}-password">`, err = '<p class="err" role="alert"></p>';
function bad(a, b, who) { if (a.length < MIN) return who + '는 ' + MIN + '자 이상으로 해 주세요'; if (a !== b) return '두 번 쓴 ' + who + '가 달라요'; if (new Set(a).size < 5 || /^(0123456789|1234567890|abcdefghij|qwertyuiop|password)/i.test(a)) return '너무 쉬운 ' + who + '예요'; return ''; }
function form(html, fn) {
    app.innerHTML = `<form class="card">${html}</form>`; const f = $('form');
    f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('button:not([type=button])'), er = f.querySelector('.err'); b.disabled = true; er.textContent = ''; try { await fn(f.elements, er); } catch (x) { er.textContent = x.name === 'OperationError' || x.name === 'InvalidCharacterError' || x.name === 'DataError' ? '맞지 않아요' : x.message; } b.disabled = false; }; return f;
}
const TOKEN = '<input type="password" name="tk" placeholder="글쓰기 토큰 (github_pat_…)" autocomplete="off">';

export function setup() {
    let token = '';
    form(`<h1>처음 만들기 1/3</h1><p>이 기기에서 글을 올릴 토큰을 넣어 주세요.</p>${TOKEN}${err}<button>다음</button>`, async f => { await D.useToken(f.tk.value); token = f.tk.value.trim(); two(); });
    function two() {
        form(`<h1>처음 만들기 2/3</h1><input name="t" placeholder="블로그 이름" autocomplete="off">${pw('a', '주인 비밀번호 (' + MIN + '자 이상)')}${pw('b', '주인 비밀번호 한 번 더')}
<p>방문자는</p><label class="ck"><input type="radio" name="v" value="" checked> 누구나 공개 글을 볼 수 있어요</label><label class="ck"><input type="radio" name="v" value="1"> 비밀번호를 아는 사람만 볼 수 있어요</label><div id="vp" hidden>${pw('c', '방문자 비밀번호 (주인 것과 다르게)')}${pw('d', '방문자 비밀번호 한 번 더')}</div>${err}<button>다음</button>`, async f => {
            const v = f.v.value, x = bad(f.a.value, f.b.value, '주인 비밀번호') || v && (bad(f.c.value, f.d.value, '방문자 비밀번호') || (f.c.value === f.a.value ? '주인 비밀번호와 다르게 해 주세요' : '')); if (x) throw new Error(x);
            three(D.ready(), f.a.value, v ? f.c.value : '', f.t.value.trim());
        }).addEventListener('change', e => { if (e.target.name === 'v') $('#vp').hidden = !e.target.value; });
    }
    function three(raws, a, v, t) {
        form(`<h1>처음 만들기 3/3</h1><p>복구 키예요. 비밀번호를 잊으면 이것으로만 열 수 있어요. 이 키만 있으면 누구든 전부 볼 수 있으니 나만 보는 곳에 적어 두세요.</p><p class="key">${esc(L.b64url(raws.own))}</p><label class="ck"><input type="checkbox" name="ok"> 안전한 곳에 적어 뒀어요</label>${err}<button>만들기</button>`, async f => {
            if (!f.ok.checked) throw new Error('복구 키를 먼저 적어 두세요'); await D.create(raws, a, v, t, token); location.hash = ''; go();
        });
    }
}
export function login() {
    let rec = false; const f = form(`<h1>들어가기</h1>${pw('p', '비밀번호', 1)}${err}<button>열기</button> <button type="button" id="rk">복구 키로</button>`, async f => {
        await D.login(f.p.value, rec); if (!D.canWrite()) return tok(); location.hash = ''; go();
    });
    $('#rk').onclick = () => { rec = !rec; f.elements.p.value = ''; f.elements.p.placeholder = rec ? '복구 키' : '비밀번호'; $('#rk').textContent = rec ? '비밀번호로' : '복구 키로'; };
}
function tok() {
    form(`<h1>글쓰기 켜기</h1><p>이 기기에서 글도 쓰려면 토큰을 넣어 주세요. 보기만 할 거면 건너뛰면 돼요.</p>${TOKEN}${err}<button>켜기</button> <button type="button" id="skip">건너뛰기</button>`, async f => { await D.useToken(f.tk.value); location.hash = ''; go(); });
    $('#skip').onclick = () => { location.hash = ''; go(); };
}

export function manage(d) {
    if (!d.owner) { location.hash = 'login'; return; }
    const w = d.write, dis = w ? '' : ' disabled', bs = JSON.parse(JSON.stringify(d.boards)), tr = D.S.B.trash, open = !!D.S.cfg.a.k;
    app.innerHTML = `<div class="mg"><p><a href="#">← 블로그</a></p>${w ? '' : '<p>이 기기는 보기만 할 수 있어요.</p>'}
<section><h2>블로그</h2><input id="t" value="${esc(d.site.title)}" placeholder="이름"><input id="s" value="${esc(d.site.sub)}" placeholder="한 줄 소개"><h2>카테고리</h2><div id="bs"></div><div class="bt"><button data-m="add"${dis}>카테고리 추가</button><button data-m="site"${dis}>저장</button></div></section>
<section><h2>휴지통</h2><div>${tr.map(x => `<div class="ln"><span>${esc(x.p.title)}<br><small>${esc(day(x.p.date))}</small></span><button data-m="back" data-id="${esc(x.p.id)}"${dis}>되살리기</button><button data-m="gone" data-id="${esc(x.p.id)}"${dis}>완전히 지우기</button></div>`).join('') || '<p>비어 있어요</p>'}</div></section>
<section><h2>방문자</h2><p>${open ? '지금은 주소를 아는 사람은 누구나 공개 글을 볼 수 있어요.' : '지금은 방문자 비밀번호를 아는 사람만 볼 수 있어요.'} 바꾸면 공개 글을 전부 새 열쇠로 다시 잠가요. 전에 이미 본 내용까지 막을 수는 없어요.</p><div class="bt"><button data-m="vpw"${dis}>${open ? '비밀번호 걸기' : '비밀번호 바꾸기'}</button>${open ? '' : `<button data-m="vopen"${dis}>누구나 보게</button>`}</div></section>
<section><h2>주인</h2><div class="bt"><button data-m="pw"${dis}>주인 비밀번호 바꾸기</button><button data-m="rk">복구 키 보기</button><button data-m="tk">글쓰기 토큰 ${w ? '바꾸기' : '넣기'}</button><button data-m="lock">이 기기 잠그기</button></div></section></div>`;
    const draw = () => { $('#bs').innerHTML = bs.map((b, i) => `<div class="ln"><input data-i="${i}" value="${esc(b.name)}" aria-label="카테고리 이름"><small>${esc(b.id)}</small><button data-m="up" data-i="${i}" aria-label="위로"${i ? '' : ' disabled'}>↑</button><button data-m="rm" data-i="${i}"${dis}>지우기</button></div>`).join(''); }; draw();
    $('#bs').oninput = e => { bs[+e.target.dataset.i].name = e.target.value; };
    const saveSite = () => D.change((A, B) => { B.site = { title: $('#t').value.trim(), sub: $('#s').value.trim() }; const keep = B.boards.filter(x => !bs.some(b => b.id === x.id) && (!d.boards.some(b => b.id === x.id) || A.posts.concat(B.posts).some(p => p.board === x.id))); B.boards = bs.map(b => ({ id: b.id, name: b.name.trim() || b.id })).concat(keep); });
    const two = async (title, who) => { const r = await UI.ask({ title, fields: [{ label: '새 비밀번호 (' + MIN + '자 이상)', raw: 1, type: 'password' }, { label: '한 번 더', raw: 1, type: 'password' }], ok: '바꾸기' }); if (!r) return null; const x = bad(r[0], r[1], who); if (x) { UI.say(x); return null; } return r[0]; };
    app.firstChild.onclick = async e => {
        const t = e.target.closest('[data-m]'); if (!t || t.disabled) return; const m = t.dataset.m, i = +t.dataset.i, id = t.dataset.id;
        if (m === 'up') { bs.splice(i - 1, 0, bs.splice(i, 1)[0]); return draw(); }
        if (m === 'rm') { if (d.posts.some(p => p.board === bs[i].id)) return UI.say('글이 있는 카테고리는 지울 수 없어요.\n글을 먼저 옮기거나 지워 주세요.'); bs.splice(i, 1); return draw(); }
        if (m === 'add') { const r = await UI.ask({ title: '카테고리 추가', fields: [{ label: '이름' }, { label: '주소에 쓸 영어 이름', ph: '예: note', raw: 1 }], ok: '추가' }); if (!r || !r[0].trim()) return; const n = r[1].trim().toLowerCase(); if (!okBoard(n) || bs.some(b => b.id === n)) return UI.say('영어 이름이 없거나, 이미 있거나, 쓸 수 없는 이름이에요'); bs.push({ id: n, name: r[0].trim() }); return draw(); }
        const run = async (fn, done) => { t.disabled = true; try { await fn(); if (done) toast(done); manage(view()); } catch (x) { t.disabled = false; UI.say('하지 못했어요.\n' + x.message); } };
        if (m === 'site') return run(saveSite, '저장했어요');
        if (m === 'back') return run(() => D.restore(id), '되살렸어요');
        if (m === 'gone') { if (await UI.yes('완전히 지울까요?\n되살릴 수 없어요', { danger: 1, ok: '지우기' })) run(() => D.purge([id]), '지웠어요'); return; }
        if (m === 'vpw') { const p = await two('방문자 비밀번호', '방문자 비밀번호'); if (p) run(() => D.access(p), '방문자 비밀번호를 바꿨어요'); return; }
        if (m === 'vopen') { if (await UI.yes('누구나 공개 글을 볼 수 있게 할까요?', { ok: '열기' })) run(() => D.access(''), '바꿨어요'); return; }
        if (m === 'pw') { const c = await UI.ask({ title: '주인 비밀번호 바꾸기', fields: [{ label: '지금 비밀번호 또는 복구 키', raw: 1, type: 'password' }], ok: '다음' }); if (!c) return; const p = await two('새 주인 비밀번호', '주인 비밀번호'); if (p) run(() => D.changePw(c[0], p), '주인 비밀번호를 바꿨어요'); return; }
        if (m === 'rk') { const c = await UI.ask({ title: '복구 키 보기', fields: [{ label: '주인 비밀번호', raw: 1, type: 'password' }], ok: '보기' }); if (!c) return; try { UI.say('복구 키\n' + await D.recovery(c[0])); } catch (x) { UI.say(x.message); } return; }
        if (m === 'tk') { const c = await UI.ask({ title: '글쓰기 토큰', fields: [{ label: 'github_pat_ 로 시작하는 토큰', raw: 1, type: 'password' }], ok: '저장' }); if (c) run(() => D.useToken(c[0]), '글쓰기를 켰어요'); return; }
        if (m === 'lock') { if (await UI.yes('이 기기를 잠글까요?\n다시 들어올 때 비밀번호와 글쓰기 토큰이 필요해요', { ok: '잠그기' })) { await D.lockDevice(); location.hash = ''; location.reload(); } }
    };
}
