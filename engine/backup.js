/* 백업: 글 · 사진 · 음악을 전부 받아서 파일(zip)로 (설정 > Blog · 주인만)
   열어 보기.html 목록 · 글/ 읽기용 · 원문/ 쓴 그대로 · 사진/ · 음악/ · 자료.json 전부(되살리기 = restore.js · 사진 자리는 파일 이름으로 바꿔 둠)
   열쇠 · 토큰은 안 들어감 · 풀린 글이라 받기 전에 꼭 알림 · 못 받은 것은 세어서 알림 · 크면 여러 개로 나눔(MAX) */
import * as D from './data.js?v=107';
import * as M from './marks.js?v=107';
import { esc, ymd, keep, mk } from '../skin/kit.js?v=107';
const MAX = 350 * 1048576, REFS = /(?:pic|snd):\d+\/[0-9a-f]{20}\/[\w-]{43}|art:[\w-]+/g, enc = s => new TextEncoder().encode(s);

/* ---------- 압축 파일 (줄이지 않고 담기만) ---------- */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 8; k--;) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(top, when) {
    const body = [], list = []; let at = 0; const day = when.getFullYear() - 1980 << 9 | when.getMonth() + 1 << 5 | when.getDate(), time = when.getHours() << 11 | when.getMinutes() << 5 | when.getSeconds() >> 1;
    const head = (sig, n, f) => { const b = new Uint8Array(n), v = new DataView(b.buffer); let p = 0; const w = (x, z) => { z === 4 ? v.setUint32(p, x, true) : v.setUint16(p, x, true); p += z; }; w(sig, 4); f(w); return b; };
    const same = (w, name, c, n) => { w(20, 2); w(0x800, 2); w(0, 2); w(time, 2); w(day, 2); w(c, 4); w(n, 4); w(n, 4); w(name.length, 2); w(0, 2); };
    return {
        get size() { return at; },
        add(path, b) {
            const name = enc(top + '/' + path), c = crc(b), o = at, h = head(0x04034b50, 30, w => same(w, name, c, b.length));
            body.push(new Blob([h, name, b])); at += 30 + name.length + b.length;
            list.push(head(0x02014b50, 46, w => { w(20, 2); same(w, name, c, b.length); w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(o, 4); }), name);
        },
        file(name) { const n = list.length / 2, size = list.reduce((s, x) => s + x.length, 0); return new File([...body, ...list, head(0x06054b50, 22, w => { w(0, 2); w(0, 2); w(n, 2); w(n, 2); w(size, 4); w(at, 4); w(0, 2); })], name, { type: 'application/zip' }); }
    };
}

/* ---------- 파일 이름 ---------- */
const plain = s => String(s || '').normalize('NFC').replace(/[\\/:*?"<>|#%\x00-\x1f\u200b-\u200f\u202a-\u202e\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50).replace(/[. ]+$/, '');
const names = () => { const had = new Set(); return (dir, n, x) => { let p, i = 1; do p = dir + '/' + n + (i > 1 ? ' ' + i : '') + '.' + x; while (i++ && had.has(p.toLowerCase())); had.add(p.toLowerCase()); return p; }; };
const href = (p, up = '') => up + p.split('/').map(encodeURIComponent).join('/');

/* ---------- 읽기용 화면 ---------- */
const TX = `.tx-dl .tx-tr{display:block;font-size:calc(1em - 1px);font-weight:700;color:var(--c,#8a867d)}.tx-hr{width:40%;margin:2em auto;border:0;border-top:1px solid #ddd}.tx-fig{margin:1.4em 0;text-align:center}.tx-fig img,.tx-img-i,.imimg{max-width:100%;height:auto;border-radius:6px}.tx-fig figcaption,.tx-meta{font-size:.85em;color:#8a867d}.tx-meta{text-align:center}.tx-meta.r{text-align:right}.tx-box{margin:1em 0;padding:12px 16px;border-radius:8px;background:#f1efe9}.tx-box p{margin:0}.tx-box .sp{height:.8em}.tx-fold{margin:1em 0;border:solid #ddd;border-width:1px 0;padding:10px 0}.tx-say{color:var(--c,inherit)}.tx-name{font-weight:700;margin-right:.4em}.tx-say.has-av{display:flex;gap:10px;margin-bottom:1em}.tx-say.has-av.me{flex-direction:row-reverse;text-align:right}.tx-av{flex:none;width:38px;height:38px;border-radius:50%;background:#eee center/cover}.tx-bub{margin:0 0 4px}.tx-im{margin:1em 0;display:flex;flex-direction:column;gap:4px}.imr{display:flex}.imr.me{justify-content:flex-end}.imb{max-width:76%;margin:0;padding:8px 13px;border-radius:16px;background:#eeece6}.imr.me .imb{background:#dfe7f2}.imimg{max-width:60%}mark{background:#fbeeb4}i.n,p.i{font-style:italic}`;
const CSS = `body{max-width:640px;margin:0 auto;padding:44px 22px 90px;background:#fdfcf9;color:#413f3b;font:15px/1.85 "Gowun Batang","Apple SD Gothic Neo",serif;word-break:keep-all;overflow-wrap:anywhere}a{color:inherit}h1{font-size:22px;margin:0 0 4px}h2{margin:46px 0 10px;font-size:17px}small,.m{color:#8a867d;font-size:12px}ul.l{list-style:none;margin:0;padding:0}ul.l li{padding:5px 0}ul.l a{text-decoration:none;margin-right:8px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}.g figure{margin:0}.g img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;display:block}.b{margin-top:28px}`;
const thr = p => `**${p.by || ''}**\n\n${[p.tx, ...(p.ps || []).map(r => `![](${r})`)].filter(Boolean).join('\n\n')}`;   // 스레드 한 줄도 읽는 글로
const page = (title, css, body) => `<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="script-src 'none'; object-src 'none'; frame-src 'none'; connect-src 'none'; form-action 'none'"><title>${esc(title)}</title><style>${css}</style></head><body>${body}</body></html>\n`;
const safe = h => { const d = new DOMParser().parseFromString(h, 'text/html'); d.querySelectorAll('script,iframe,object,embed,form,base,meta,link').forEach(x => x.remove()); d.querySelectorAll('*').forEach(x => { for (const a of [...x.attributes]) if (/^on/i.test(a.name) || /^(href|src)$/.test(a.name) && /^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }); return d; };
function read(p, o, name, up) {   // 글 하나 → 읽기용 html (HTML 글은 그대로 · 본문 속 HTML 은 글 모양과 안 섞이게)
    const src = r => name[r] ? href(name[r], up) : '', fix = d => d.querySelectorAll('img').forEach(i => { const r = i.dataset.src || i.getAttribute('src') || ''; i.removeAttribute('data-src'); if (/^(pic|art):/.test(r)) i.setAttribute('src', src(r)); });
    if (o.html) { const d = safe(o.b); fix(d); if (p.mk) M.paint(d.body, p.mk); return page(p.title, 'body{margin:0 auto;max-width:720px;padding:20px;font:15px/1.8 serif;word-break:keep-all;overflow-wrap:anywhere}img{max-width:100%;height:auto}', d.head.innerHTML + d.body.innerHTML); }
    const r = Txt.render(o.b, { chars: o.chars, talk: o.talk, up: o.up }), d = new DOMParser().parseFromString('<div class="b">' + r.html + '</div>', 'text/html'), b = d.body.firstChild;
    fix(d); d.querySelectorAll('[data-bg]').forEach(x => { x.style.backgroundImage = `url("${src(x.dataset.bg)}")`; x.removeAttribute('data-bg'); }); if (p.mk) M.paint(b, p.mk);
    let h = b.outerHTML; r.blocks.forEach((t, i) => { const s = safe(t); fix(s); h = h.replace(new RegExp(`<div class="tx-html[^"]*" data-b="${i}"></div>`), () => `<div class="tx-html"><template shadowrootmode="open"><style>img{max-width:100%;height:auto}</style>${s.head.innerHTML + s.body.innerHTML}</template></div>`); });
    return page(p.title, CSS + TX, `<h1>${esc(p.title || '제목 없음')}</h1><p class="m">${esc([p.date, ...(p.tags || []).map(t => '#' + t)].join('  '))}</p>${h}`);
}

/* ---------- 모으기 ---------- */
const many = async (l, n, fn) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < l.length) await fn(l[i++]); })); };
async function gather(H, step) {
    const { A, B, read: bodyOf } = await D.everything(), site = B.site, now = new Date(), title = plain(H.title()) || 'Blog', top = title + ' ' + ymd(now), PK = H.PK, miss = { text: 0, pic: 0 };
    const posts = [...A.posts.map(p => ({ p, own: 0 })), ...B.posts.map(p => ({ p, own: 1 })), ...B.trash.map(x => ({ p: x.p, own: 1, gone: x.d, was: x.o }))], T = posts.filter(x => x.p.f && !x.p.ph && !x.p.th), tabs = {}; let n = 0;
    await many(T, 5, async x => { try { x.o = await bodyOf(x.own, x.p.f); } catch (e) { miss.text++; } step(.2 * ++n / T.length); });
    for (const k of ['duo', 'prm']) try { tabs[k] = site[k] ? await bodyOf(0, site[k]) : PK[k] ? await H.X.D.artJson(PK[k]) : null; } catch (e) { miss.text++; }
    tabs.bnr = site.bnr || PK.bnr || null;
    const dirOf = x => x.gone ? '휴지통' : plain((B.boards.find(b => b.id === x.p.board) || {}).name || x.p.board) || '그 밖', day = p => [p.date, plain(D.named(p).title)].filter(Boolean).join(' ') || '제목 없음';
    const data = { v: 1, at: now.toISOString(), title, site, boards: B.boards, seq: B.seq, tabs, posts: posts.map(x => { const { f, ...p } = x.p; return { ...p, ...(x.own && !x.gone ? { own: 1 } : x.gone ? { gone: x.gone, was: x.was } : {}), ...(x.o ? { body: x.o } : f && !p.ph && !p.th ? { lost: 1 } : {}) }; }), songs: site.songs || [], pics: Object.values(B.pics), from: {} }, sums = Object.fromEntries(Object.entries(B.pics).map(([k, v]) => [v, k]));
    // 사진 · 음악: 처음 나온 글의 이름으로
    const at = {}, name = {}, call = names(), see = (v, dir, n) => { for (const r of (JSON.stringify(v) || '').match(REFS) || []) if (!at[r] && (r[0] !== 'a' || D.hasArt(r.slice(4)))) at[r] = [dir, n]; };
    for (const s of site.songs || []) see(s, '음악', plain(s.t) || '노래'); posts.forEach(x => see([x.p.img, x.p, x.o], '사진/' + dirOf(x), day(x.p))); for (const k in tabs) see(tabs[k], '사진/' + { duo: 'Profile', prm: 'Prompt', bnr: 'Banner' }[k], k === 'bnr' ? '배너' : '사진'); see([site, data.pics], '사진/그 밖', '사진');
    const Z = [zip(top, now)], put = (path, b) => { let z = Z[Z.length - 1]; if (z.size && z.size + b.length > MAX) Z.push(z = zip(top, now)); z.add(path, b); }, refs = Object.keys(at), no = new Set(); n = 0;
    await many(refs, 4, async r => { let v; for (let i = 0; i < 2 && !v; i++) v = await D.bytesOf(r).catch(() => null); if (v) put(name[r] = call(...at[r], v.x), v.b); else { no.add(r); miss.pic++; } step(.2 + .78 * ++n / refs.length); });
    // 글
    const first = Z[0], text = (p, s) => first.add(p, enc(s)), sec = new Map();
    const swap = s => s.replace(REFS, r => name[r] || (no.has(r) ? '(못 받은 파일)' : r)), pg = names();
    for (const b of B.boards) sec.set(plain(b.name) || b.id, []);
    for (const x of posts) {
        const d = dirOf(x), p = D.named(x.p), o = p.th ? { b: thr(p) } : x.o, l = sec.get(d) || sec.set(d, []).get(d), it = { p, own: x.own && !x.gone ? ' 비공개' : p.lk ? ' 잠긴 글' : '' }; l.push(it); if (!o) continue;
        it.to = pg('글/' + d, day(p), 'html'); text(it.to, read(p, o, name, '../../')); text(it.to.replace(/^글/, '원문').replace(/html$/, o.html ? 'html.txt' : 'txt'), swap(o.b));
    }
    const say = v => v && typeof v === 'object' ? Object.values(v).map(say).filter(Boolean).join('\n') + '\n' : typeof v === 'string' && !/^(art|pic):/.test(v) ? v : ''; for (const [k, t] of [['duo', 'Profile'], ['prm', 'Prompt']]) if (tabs[k]) text('원문/Notice/' + t + ' 탭.txt', say(tabs[k]).replace(/\n{3,}/g, '\n\n'));
    const one = ({ p, own, to }) => { const t = esc(p.title || (p.ph ? '' : '제목 없음')), m = `<small>${esc(p.date || '')}${own}</small>`; return p.ph ? `<figure>${name[p.img] ? `<a href="${href(name[p.img])}"><img loading="lazy" alt="" src="${href(name[p.img])}"></a>` : ''}${t} ${m}</figure>` : `<li>${to ? `<a href="${href(to)}">${t}</a>` : t + ' (못 받은 글) '}${m}</li>`; };
    const newest = (a, b) => a.p.date < b.p.date ? 1 : a.p.date > b.p.date ? -1 : b.p.n - a.p.n, box = l => { const g = l.filter(x => x.p.ph), t = l.filter(x => !x.p.ph); return (t.length ? `<ul class="l">${t.map(one).join('')}</ul>` : '') + (g.length ? `<div class="g">${g.map(one).join('')}</div>` : ''); };
    text('열어 보기.html', page(title, CSS, `<h1>${esc(H.title())}</h1><p class="m">${ymd(now)} 백업</p>${[...sec].filter(([, l]) => l.length).map(([d, l]) => `<h2>${esc(d)}</h2>${box(l.sort(newest))}`).join('')}`));
    for (const r in name) data.from[name[r]] = r[0] === 'a' ? r : D.placeOf(r) + (sums[r] ? ' ' + sums[r] : '');   // 되살릴 때 저장소에 남아 있으면 다시 안 올리게 (열쇠는 아님)
    text('자료.json', swap(JSON.stringify(data, null, 1)));
    const live = posts.filter(x => !x.gone), N = refs.filter(r => name[r]);
    return { files: Z.map((z, i) => z.file(top + (Z.length > 1 ? ' (' + (i + 1) + ')' : '') + '.zip')), miss, count: [['글', live.filter(x => !x.p.ph).length, '개'], ['사진', N.filter(r => r[0] !== 's').length, '장'], ['음악', N.filter(r => r[0] === 's').length, '곡']] };
}

/* ---------- 기기에 저장 (휴대폰 = 공유 창의 '파일에 저장') → 그만두면 false ---------- */
async function give(f) {
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    const u = URL.createObjectURL(f), a = mk('a'); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e5); return true;
}
const size = n => n > 1048576 ? Math.round(n / 1048576) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB'; let on = 0;
export async function backup(H) {
    if (on) return H.say('이미 받는 중이에요');
    if (!await UI.yes('백업을 받을까요?\n비공개 글까지 전부 들어 있고 비밀번호가 걸려 있지 않은 파일이에요. 나만 보는 곳에 보관해 주세요.', { ok: '받기' })) return;
    on = 1; try {
        H.say('백업을 모으는 중이에요', 1, 0, 0); const { files, miss, count } = await gather(H, f => H.say('백업을 모으는 중이에요', 1, 0, f)); H.hush();
        const lost = [miss.text && '글 ' + miss.text + '개', miss.pic && '사진이나 음악 ' + miss.pic + '개'].filter(Boolean).join(', '), what = count.filter(x => x[1]).map(([a, n, u]) => a + ' ' + n + u).join(', ') || '글 0개';
        for (let i = 0; i < files.length;) {
            const f = files[i], many = files.length > 1;
            const ok = await UI.ask({ must: 1, title: many ? `백업 ${files.length}개 중 ${i + 1}번째` : '백업이 준비됐어요', msg: `${what} (${size(f.size)})${many ? '\n사진이 많아서 나눴어요. 전부 저장해 주세요.' : ''}${lost ? `\n${lost}는 받지 못해서 빠졌어요. 나중에 한 번 더 받아 주세요.` : ''}`, ok: '저장', no: '그만두기' });
            if (ok !== true) return H.say('저장하지 않았어요'); if (await give(f)) i++;   // 공유 창을 닫았으면 다시 물음
        }
        if (!lost) keep('bk', ymd(new Date())); H.say('백업을 저장했어요');
    } finally { on = 0; }
}
