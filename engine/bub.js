/* 말풍선 · 얼굴 공통 조각 (스레드 · 말풍선 메뉴 · 글 화면이 같이 씀 · 나중에 다른 화면에서도 이 함수로)
   인물 = Setting › Character 것 그대로 (이름 · 색 · 사진) → 거기서 고치면 다 같이 바뀜
   말풍선 묶음 im = { me 오른쪽에 둘 사람, nf 1 = 오른쪽 사람 얼굴 · 이름 숨김, ms: [{ w 이름, t 글, i 사진 } | { d 가운데 작은 글(날짜 · 시각) }] }
   글 안에서 다음 줄의 (괄호) = 번역 → 같은 말풍선에 작게 */
const T = () => window.Txt, E = s => T().esc(s), SAY = /^["“]([\s\S]*)["”]$/;
export const person = n => { const p = T().who(n || ''); return { n: p ? p.n : n || '', c: T().hue(p) || T().etc(n || ''), i: p && p.i || '' }; };
export const people = () => { const l = ((T().cast() || {}).who || []).filter(p => p.n); return l.filter(p => p.b).concat(l.filter(p => !p.b)); };
/* 얼굴 동그라미의 크기 · 테두리 = 스레드 전부 하나, 채팅 전부 하나 (한 대화만 따로는 없음 · 모양은 이 값 둘로만) */
export const rim = (k, f) => { const r = document.documentElement.style; r.setProperty('--s' + k, (f && f.s || 36) + 'px'); r.setProperty('--r' + k, f && f.n ? 1 : 0); };
export const face = n => { const p = person(n); return `<span class="fc" style="--c:${E(p.c)}">${p.i ? `<img alt="" data-pic="${E(p.i)}" data-small>` : `<b>${E([...p.n][0] || '?')}</b>`}</span>`; };
/* 사람 고르는 줄 · 끝의 + = 캐릭터 설정으로 */
export const faces = (on, l = people()) => `<div class="fcs">${l.map(p => `<button type="button" data-by="${E(p.n)}" aria-pressed="${p.n === on}">${face(p.n)}<span>${E(p.n.split(' ')[0])}</span></button>`).join('')}<button type="button" data-cast aria-label="캐릭터 더하기 · 고치기"><span class="fc add"><svg class="i" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 4v10M4 9h10"/></svg></span><span>&nbsp;</span></button></div>`;
export const lines = t => String(t || '').split('\n').map((x, i) => { const m = i && /^\s*[(（]([\s\S]*)[)）]\s*$/.exec(x); return m ? `<span class="bt">${T().inline(m[1])}</span>` : `<span class="bo">${T().inline(x) || '&nbsp;'}</span>`; }).join('');
export function chat(im, tap) {   // tap 1 = 누를 수 있게 번호를 붙임 (만드는 화면)
    const l = im.ms || []; return `<div class="bbs">${l.map((m, i) => {
        const no = tap ? ` data-i="${i}" role="button" tabindex="0"` : ''; if (m.d != null) return `<p class="bd"${no}>${E(m.d)}</p>`;
        const p = person(m.w), me = p.n === im.me, same = x => x && x.d == null && person(x.w).n === p.n, a = l[i - 1], z = l[i + 1], f = !me || !im.nf;
        return `<div class="bb ${me ? 'me' : 'pt'}${same(a) ? '' : ' st'}${same(z) ? '' : ' en'}" style="--c:${E(p.c)}"${no}>${f ? same(a) ? '<i class="fc0"></i>' : face(p.n) : ''}<div>${f && !same(a) ? `<b class="bn">${E(p.n)}</b>` : ''}${m.i ? `<img class="bi" alt="" data-pic="${E(m.i)}" data-full>` : ''}${m.t ? `<p class="bx">${lines(m.t)}</p>` : ''}</div></div>`;
    }).join('')}</div>`;
}
/* 글로 바꾼 것 (백업 · 찾기 · 말풍선을 모르는 화면): [이름: 글] */
export const plain = im => (im.ms || []).map(m => m.d != null ? '@@ ' + m.d : [m.i && `![](${m.i})`, m.t].filter(Boolean).map(x => `[${m.w.replace(/[:：\]\n]/g, ' ').slice(0, 20)}: ${x}]`).join('\n')).join('\n');
/* 붙여넣은 글 → 말풍선들: 이름 | "대사" + 다음 줄 (번역) · *나레이션* 은 가운데 작은 글로 · 대사가 없으면 null */
export function split(src) {
    const L = T().bare(src).split('\n').map(x => x.trim()).filter(Boolean), out = []; let say = 0; const star = ((T().cast() || {}).who || []).find(p => p.me);
    for (let i = 0; i < L.length; i++) {
        const s = T().say(L[i], L[i + 1] || ''), tr = /^[(（].*[)）]$/.test(L[i + 1] || '');
        if (s) { const t = s.t.replace(/^[*_]+|[*_]+$/g, '').trim(), q = SAY.exec(t); out.push({ w: s.n ? person(s.n).n : star ? star.n : '?', t: (q ? q[1] : t) + (tr ? '\n' + L[++i] : '') }); say++; continue; }
        out.push({ d: L[i].replace(/^\*+|\*+$/g, '').slice(0, 300) });
    }
    return say ? out : null;
}
