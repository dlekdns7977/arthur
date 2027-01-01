/* 주인 일: 처음 만들기 · 들어가기(방문자 비밀번호가 있을 때) · 비밀번호 · 토큰 · 복구 키 · 휴지통 (설정 화면 모양은 skin/skin.js) */
import * as D from './data.js?v=105';
import * as L from './lock.js?v=105';
import { esc } from '../skin/kit.js?v=105';
import { go } from './app.js?v=105';
const app = document.getElementById('app'), $ = s => app.querySelector(s);
const pw = (n, ph, cur) => `<input type="password" name="${n}" placeholder="${ph}" autocomplete="${cur ? 'current' : 'new'}-password">`, err = '<p class="err" role="alert"></p>';
function bad(a, b, who) { return !a ? who + '를 넣어 주세요' : a !== b ? '두 번 쓴 ' + who + '가 달라요' : ''; }
function form(html, fn) {
    app.innerHTML = `<form class="card">${html}</form>`; const f = $('form');
    f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('button:not([type=button])'), er = f.querySelector('.err'); b.disabled = true; er.textContent = ''; try { await fn(f.elements, er); } catch (x) { er.textContent = x.name === 'OperationError' || x.name === 'InvalidCharacterError' || x.name === 'DataError' ? '맞지 않아요' : x.message; } b.disabled = false; }; return f;
}
const TOKEN = '<input type="password" name="tk" placeholder="글쓰기 토큰 (github_pat_…)" autocomplete="off">';

export function setup() {
    let token = '';
    form(`<h1>처음 만들기 1/3</h1><p>이 기기에서 글을 올릴 토큰을 넣어 주세요.</p>${TOKEN}${err}<button>다음</button>`, async f => { await D.useToken(f.tk.value); token = f.tk.value.trim(); two(); });
    function two() {
        form(`<h1>처음 만들기 2/3</h1><input name="t" placeholder="블로그 이름" autocomplete="off">${pw('a', '주인 비밀번호')}${pw('b', '주인 비밀번호 한 번 더')}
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

/* act(이름, id) → 끝나고 알릴 말 · 그만두면 '' */
const two = async (title, who) => { const r = await UI.ask({ title, fields: [{ label: '새 비밀번호', raw: 1, type: 'password' }, { label: '한 번 더', raw: 1, type: 'password' }], ok: '바꾸기' }); if (!r) return null; const x = bad(r[0], r[1], who); if (x) { UI.say(x); return null; } return r[0]; };
const one = async (title, label, ok) => { const c = await UI.ask({ title, fields: [{ label, raw: 1, type: 'password' }], ok }); return c && c[0]; };
export async function act(m, id, wait) {   // wait() = 시간이 걸리는 일을 시작할 때
    let p;
    if (m === 'back') { wait(); await D.restore(id); return '되살렸어요'; }
    if (m === 'gone') { if (!await UI.yes('완전히 지울까요?\n되살릴 수 없어요', { danger: 1, ok: '지우기' })) return ''; wait(); await D.purge([id]); return '지웠어요'; }
    if (m === 'vpw') { if (!(p = await two('방문자 비밀번호', '방문자 비밀번호'))) return ''; wait(); await D.access(p); return '방문자 비밀번호를 바꿨어요'; }
    if (m === 'vopen') { if (!await UI.yes('누구나 공개 글을 볼 수 있게 할까요?', { ok: '열기' })) return ''; wait(); await D.access(''); return '바꿨어요'; }
    if (m === 'pw') { const c = await one('주인 비밀번호 바꾸기', '지금 비밀번호 또는 복구 키', '다음'); if (!c || !(p = await two('새 주인 비밀번호', '주인 비밀번호'))) return ''; wait(); await D.changePw(c, p); return '주인 비밀번호를 바꿨어요'; }
    if (m === 'rk') { const c = await one('복구 키 보기', '주인 비밀번호', '보기'); if (c) { wait(); UI.say('복구 키\n' + await D.recovery(c)); } return ''; }
    if (m === 'tk') { const c = await one('글쓰기 토큰', 'github_pat_ 로 시작하는 토큰', '저장'); if (!c) return ''; wait(); await D.useToken(c); return '글쓰기를 켰어요'; }
    return '';
}
