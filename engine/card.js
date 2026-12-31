/* HTML 메뉴 (소개 글): 통째 HTML 받아서 다듬기 · 목록 섬네일 만들기
   intake(글, 사진 올리기) → { html, n 올린 사진, miss 못 가져온 바깥 사진 } — 안에 박힌 사진은 올린 사진(pic:)으로, 글꼴 · 스크립트는 뺌
   card(글) → 맨 윗부분만 (사진 칸 + 한 줄 글까지) · face(card, 표지) → 화면에 넣어도 되는 것만 남김 */
const parse = t => new DOMParser().parseFromString(t, 'text/html'), PIC = /^pic:\d+\/[0-9a-f]{20}\/[\w-]{43}$/;
const OUT = 'script,link,meta,base,iframe,object,embed,form,noscript,template,title', bytes = u => { const m = /^data:(image\/[\w.+-]+)((?:;[^,]*)?),(.*)$/s.exec(u.trim()); if (!m) return null; const s = /;base64/i.test(m[2]) ? atob(m[3].replace(/\s|%0A/gi, '')) : unescape(m[3]); return new File([Uint8Array.from(s, c => c.charCodeAt(0))], 'p', { type: m[1] }); };
export async function intake(text, upload) {
    const whole = /<(!doctype|html|body)\b/i.test(text); if (!whole && !/data:|<script/i.test(text)) return { html: text, n: 0, miss: 0 };
    const d = parse(text), art = d.querySelector('[class*="character-detail-guideline"]');   // 채팅 사이트에서 받은 페이지면 소개 칸만
    d.querySelectorAll(OUT).forEach(x => x.remove());
    const css = art ? '' : [...d.querySelectorAll('style')].map(s => { s.remove(); return s.textContent.replace(/@font-face\s*{[^}]*}/gi, '').replace(/@import[^;]*;/gi, ''); }).join('\n').trim(), box = art || d.body;
    box.querySelectorAll('*').forEach(x => { for (const a of [...x.attributes]) if (/^on/i.test(a.name) || a.name === 'srcset') x.removeAttribute(a.name); });
    const im = [...box.querySelectorAll('img')], f = [], at = []; let miss = 0;
    for (const i of im) { const s = i.getAttribute('src') || ''; if (/^data:image\/(?!svg)/i.test(s)) { const b = bytes(s); if (b) { f.push(b); at.push(i); } } else if (/^(https?:)?\/\//i.test(s)) miss++; }
    if (f.length) (await upload(f)).forEach((r, k) => at[k].setAttribute('src', r));
    return { html: (css ? `<style>\n${css}\n</style>\n` : '') + box.innerHTML.trim(), n: f.length, miss };
}

export function card(text) {
    const d = parse(text), img = [...d.querySelectorAll('img')].find(i => PIC.test(i.getAttribute('src') || '')); if (!img) return '';
    const rest = x => { let t = '', y = x; while (y = y.nextElementSibling) t += y.textContent; return t.trim(); }, abs = x => /absolute|fixed/.test(x.style.position);
    let box = img; while (box.parentElement !== d.body && (abs(box) || !rest(box))) box = box.parentElement; if (box === d.body || !box.parentElement) return '';
    const root = box.parentElement; let st = ''; for (let x = root; x && x !== d.documentElement; x = x.parentElement) { const s = x.style; for (const k of ['background', 'color', 'line-height', 'font-family', 'word-break', 'letter-spacing']) if (s.getPropertyValue(k) && !st.includes(';' + k + ':')) st += `;${k}:${s.getPropertyValue(k)}`; }
    if (!st && !box.getAttribute('style')) return '';   // 모양이 <style> 로만 된 글 = 표지 + 이름으로
    const o = d.createElement('div'); o.setAttribute('style', st.slice(1)); o.append(box.cloneNode(true)); const next = box.nextElementSibling;
    if (next && !/^STYLE$/.test(next.nodeName)) {
        const c = next.cloneNode(true), leaf = [...c.querySelectorAll('*'), ...(c.children.length ? [] : [c])].find(x => ![...x.children].some(y => !/^(B|I|EM|STRONG|SPAN|BR)$/.test(y.nodeName)) && x.textContent.trim().length > 3 && (/[가-힣]/.test(x.textContent) || x.textContent.trim().length > 23));
        if (leaf) { for (let x = leaf; x !== c; x = x.parentElement) while (x.nextSibling) x.nextSibling.remove(); const t = leaf.textContent.trim(); if (t.length > 120) leaf.textContent = t.slice(0, 118) + '…'; if (c.textContent.trim().length < 400) o.append(c); }
    }
    const h = clean(o.outerHTML); return h.length < 12000 ? h : '';
}

const TAGS = /^(DIV|SPAN|B|I|EM|STRONG|SMALL|P|IMG|BR|H[1-6]|FIGURE|SECTION|HEADER)$/;
function clean(text) {   // 태그 · 모양만 남김 · 바깥 주소와 화면에 붙는 자리는 뺌
    const d = parse(text);
    for (const x of [...d.body.querySelectorAll('*')]) {
        if (!TAGS.test(x.nodeName)) { if (/^(STYLE|SCRIPT|SVG|MATH|TEMPLATE|IFRAME|OBJECT|TEXTAREA|SELECT|NOSCRIPT)$/i.test(x.nodeName)) x.remove(); else x.replaceWith(...x.childNodes); continue; }
        const src = x.nodeName === 'IMG' && (x.dataset.pic || x.getAttribute('src')) || ''; for (const a of [...x.attributes]) if (!/^(style|alt)$/.test(a.name)) x.removeAttribute(a.name);
        if (x.nodeName === 'IMG') { if (!PIC.test(src)) { x.remove(); continue; } x.dataset.pic = src; x.dataset.full = ''; }
        const s = x.style; for (const k of [...s]) if (/url\(|image-set|expression/i.test(s.getPropertyValue(k)) || k === 'position' && /fixed|sticky/.test(s.position)) s.removeProperty(k);
        const n = /^([\d.]+)px$/.exec(s.fontSize); if (n && +n[1] >= 30) s.fontSize = `clamp(${+(n[1] * .68).toFixed(1)}px, ${+(n[1] / 5.1).toFixed(2)}cqw, ${n[1]}px)`;   // 큰 이름이 얼굴을 안 가리게 칸 너비에 맞춤
    }
    return d.body.innerHTML;
}
export function face(c, cover) { const d = parse(clean(c)), i = d.querySelector('img'); if (cover && i && PIC.test(cover)) i.dataset.pic = cover; return d.body.innerHTML; }
