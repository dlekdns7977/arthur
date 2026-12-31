/* 글 · 사진 자료
   site.json      열쇠 설정 (비밀번호로 감싼 것) { v, a: 방문자 열쇠 { k } 또는 { i, s, w } · b: 주인 열쇠 { i, s, w } · c: 방문자 열쇠를 주인 열쇠로 감싼 것 }
   data/a/index   방문자가 보는 것 { site: { title, sub }, boards, posts }             · data/a/<이름> 본문
   data/b/index   주인만 { site, boards(전부), posts(비공개 · 예약), seq, trash, pics } · data/b/<이름> 본문
   data/a/skin    모양 묶음 열쇠 (방문자 열쇠로 잠금) → data/skin/<이름> (.github/skin.py 가 만듦 · 지금 것 이름 = skin/pack.js)
   site { title, sub, look(디자인 값), songs: [{ t, f }] } · board { id, name, k: 'gal'(사진) 없으면 글, st(목록 모양), off(메뉴에서 숨김), sub: [{ id, name }] }
   글 한 줄 { id, n, f(본문 파일), board, sub, title, summary, x(본문 앞부분), date, tags, img, ai(img 를 본문에서 골랐음), pin } + 주인 쪽만 { hidden, at }
   사진 갤러리 한 장 = 글 한 줄인데 본문 없이 { ph: 1, img, w, h }
   본문 { b, chars, html } · 노래 = snd:… (m/) · 사진 = pic:<저장소 번호>/<이름>/<그 사진만의 열쇠> (p/ 큰 것 · t/ 작은 것) → 열쇠는 잠긴 본문 안에만 있음 */
import { REPO } from './config.js?v=8';
import * as L from './lock.js?v=8';
import * as R from './repo.js?v=8';
import { PACK } from '../skin/pack.js?v=8';
export const S = { cfg: null, a: null, b: null, A: null, B: null };   // a · b = 열쇠, A · B = 목록
const EMPTY = () => ({ A: { site: { title: '', sub: '' }, boards: [], posts: [] }, B: { site: { title: '', sub: '' }, boards: [], posts: [], seq: 0, trash: [], pics: {} } });
const at = (own, f) => 'data/' + (own ? 'b/' : 'a/') + f, clone = v => JSON.parse(JSON.stringify(v));
export const owner = () => !!S.b, canWrite = () => !!S.b && R.hasToken();
const get = p => R.hasToken() ? R.read(REPO, p) : R.pub(REPO, p);

/* ---------- 열기 ---------- */
export async function config() { const b = await get('site.json'); return S.cfg = b ? JSON.parse(new TextDecoder().decode(b)) : null; }
export async function start() {   // → 'new' 아직 만들기 전 · 'gate' 방문자 비밀번호 필요 · 'ok'
    S.b = await L.dev.get('b').catch(() => null) || null;
    if (S.b) { const t = await L.dev.get('t').catch(() => null); if (t) R.setToken(new TextDecoder().decode(await L.open(S.b, t).catch(() => new Uint8Array()))); }
    try { await config(); } catch (e) { if (!R.hasToken() || e.net) throw e; R.setToken(''); await config(); }   // 토큰이 만료됐어도 보기는 됨
    if (!S.cfg) return 'new';
    if (S.b) try { S.a = await L.key(await L.unwrapKey(S.b, S.cfg.c)); } catch (e) { S.b = null; R.setToken(''); }
    if (!S.a) S.a = S.cfg.a.k ? await L.key(L.unb64(S.cfg.a.k)) : await L.dev.get('a').catch(() => null) || null;
    if (!S.a) return 'gate';
    try { await load(); } catch (e) { if (e.name !== 'OperationError' || S.cfg.a.k) throw e; await L.dev.del('a'); S.a = null; return 'gate'; }   // 방문자 비밀번호가 바뀜
    return 'ok';
}
export async function load() {
    const [a, b] = await Promise.all([get(at(0, 'index')), S.b ? get(at(1, 'index')) : null]);
    if (!a || S.b && !b) throw new Error('글 목록을 찾지 못했어요');
    S.A = await L.openJson(S.a, a); S.B = b ? await L.openJson(S.b, b) : null;
}
export async function visitor(pw) { const k = await L.key(await L.unwrap(S.cfg.a, pw)); await L.dev.set('a', k); S.a = k; await load(); }
export async function login(pw, recovery) {
    const raw = recovery ? L.unb64(pw) : await L.unwrap(S.cfg.b, pw), k = await L.key(raw), a = await L.key(await L.unwrapKey(k, S.cfg.c));
    raw.fill(0); await L.dev.set('b', k); S.b = k; S.a = a;
    const t = await L.dev.get('t').catch(() => null); if (t) R.setToken(new TextDecoder().decode(await L.open(k, t).catch(() => new Uint8Array())));   // 잠깐 잠근 기기 = 토큰은 잠긴 채 남아 있음
    await load();
}
export async function lockNow() { await L.dev.del('b'); }   // 잠깐 잠그기: 다시 열 때 비밀번호만
export async function lockDevice() { for (const k of ['a', 'b', 't']) await L.dev.del(k); if (window.caches) await caches.delete('pics'); }

/* ---------- 모양 묶음 ---------- */
let SK; const EXT = '.webp';   // 잠긴 파일이지만 이름은 사진처럼: 이름이 없으면 GitHub 이 압축해서 보내고 아이폰이 못 풂
const kept = async (path, fn) => { const c = window.caches ? await caches.open('pics').catch(() => null) : null, hit = c && await c.match('/' + path); if (hit) { const v = new Uint8Array(await hit.arrayBuffer()); if (L.sealed(v)) return v; c.delete('/' + path); } const b = await fn(); if (c && b && L.sealed(b)) c.put('/' + path, new Response(b)).catch(() => {}); return b; };   // 잠긴 채로 이 기기에
export async function art(name) { const p = 'data/skin/' + name + EXT, b = await kept(p, async () => await R.pub(REPO, p, 1).catch(() => null) || (R.hasToken() ? R.read(REPO, p) : null)); if (!b) throw new Error('화면 모양을 불러오지 못했어요'); return L.open(SK, b); }
export const artUrl = async name => url(await art(name));
export async function skin() { const b = await get(at(0, 'skin')); if (!b) return null; SK = await L.key(await L.open(S.a, b)); return JSON.parse(new TextDecoder().decode(await art(PACK))); }

/* ---------- 토큰 ---------- */
export async function useToken(t) {
    t = String(t || '').trim();
    if (!/^github_pat_\w{40,}$/.test(t)) throw new Error('fine-grained 토큰(github_pat_ 로 시작)만 쓸 수 있어요. 예전 방식(ghp_) 토큰은 계정 전체를 열 수 있어서 받지 않아요.');
    for (const r of [REPO, REPO + '-img-1']) await R.api(r, '/git/blobs', { method: 'POST', token: t, body: { content: 'ok', encoding: 'utf-8' } }).catch(e => { throw e.status === 404 || e.deny ? new Error('이 토큰으로는 ' + r + ' 에 쓸 수 없어요') : e; });
    R.setToken(t); if (S.b) await keepToken(t);
}
const keepToken = async t => L.dev.set('t', await L.seal(S.b, new TextEncoder().encode(t)));
export async function dropToken() { R.setToken(''); await L.dev.del('t'); }

/* ---------- 처음 만들기 · 비밀번호 ---------- */
export const ready = () => ({ own: L.rand(32), open: L.rand(32) });
const visit = async (raw, pw) => pw ? L.wrap(raw, pw) : { k: L.b64(raw) };
const cfgBytes = c => new TextEncoder().encode(JSON.stringify(c) + '\n');
export async function create(raws, pw, vpw, title, token) {
    const b = await L.key(raws.own), a = await L.key(raws.open), E = EMPTY(); E.A.site.title = E.B.site.title = title;
    const cfg = { v: 1, a: await visit(raws.open, vpw), b: await L.wrap(raws.own, pw), c: await L.wrapKey(b, raws.open) };
    await R.commit(REPO, async read => {
        if (await read('site.json')) throw Object.assign(new Error('이미 만들어져 있어요. 새로고침해 주세요.'), { stay: 1 });
        return { 'site.json': cfgBytes(cfg), [at(0, 'index')]: await L.sealJson(a, E.A), [at(1, 'index')]: await L.sealJson(b, E.B) };
    });
    raws.own.fill(0); raws.open.fill(0); Object.assign(S, { cfg, a, b }, E); await L.dev.set('b', b); await keepToken(token);
}
async function newCfg(fn) {   // site.json 만 바꾸기 (최신 것을 읽어서)
    let c; await R.commit(REPO, async read => { c = JSON.parse(new TextDecoder().decode(await read('site.json'))); await fn(c); return { 'site.json': cfgBytes(c) }; }); S.cfg = c;
}
export async function changePw(cur, pw) {
    let raw; try { raw = await L.unwrap(S.cfg.b, cur); } catch (e) { try { raw = L.unb64(cur); await L.unwrapKey(await L.key(raw), S.cfg.c); } catch (x) { throw new Error('지금 비밀번호가 맞지 않아요'); } }
    const w = await L.wrap(raw, pw); raw.fill(0); await newCfg(c => { c.b = w; });
}
export async function recovery(pw) { let raw; try { raw = await L.unwrap(S.cfg.b, pw); } catch (e) { throw new Error('비밀번호가 맞지 않아요'); } const s = L.b64url(raw); raw.fill(0); return s; }
// 방문자 비밀번호 켜기 · 바꾸기 · 끄기 = 방문자 열쇠를 새로 만들고 공개 글을 전부 다시 잠금
export async function access(vpw, busy) {
    const raw = L.rand(32), k = await L.key(raw), v = await visit(raw, vpw), c2 = await L.wrapKey(S.b, raw); let cfg, A;
    await R.commit(REPO, async read => {
        cfg = JSON.parse(new TextDecoder().decode(await read('site.json'))); const old = await L.key(await L.unwrapKey(S.b, cfg.c)); A = await L.openJson(old, await read(at(0, 'index')));
        const files = {};
        const sk = await read(at(0, 'skin')); if (sk) files[at(0, 'skin')] = await L.seal(k, await L.open(old, sk));
        for (const p of A.posts) { if (!p.f) continue; const b = await L.open(old, await must(read, at(0, p.f))); files[at(0, p.f)] = null; p.f = L.name(); files[at(0, p.f)] = await L.seal(k, b); }
        cfg.a = v; cfg.c = c2; files['site.json'] = cfgBytes(cfg); files[at(0, 'index')] = await L.sealJson(k, A); return files;
    }, busy);
    raw.fill(0); S.cfg = cfg; S.a = k; S.A = A; BODY.clear();
}

/* ---------- 고치기: 최신 목록을 읽고 → fn(A, B, 파일, 읽기) → 바뀐 것만 저장 ---------- */
async function must(read, p) { const b = await read(p); if (!b) throw Object.assign(new Error('본문 파일을 찾지 못해서 멈췄어요'), { stay: 1 }); return b; }
export async function change(fn, busy) {
    let A, B;
    await R.commit(REPO, async read => {
        const [a, b] = await Promise.all([must(read, at(0, 'index')), must(read, at(1, 'index'))]), files = {};
        try { A = await L.openJson(S.a, a); } catch (e) { throw Object.assign(new Error('다른 기기에서 설정이 바뀌었어요. 새로고침해 주세요.'), { stay: 1 }); }
        B = await L.openJson(S.b, b); const was = [JSON.stringify(A), JSON.stringify(B)];
        await fn(A, B, files, read);
        for (const f in NEWPIC) B.pics[f] = NEWPIC[f];
        A.site = clone(B.site); A.boards = clone(B.boards.filter(x => A.posts.some(p => p.board === x.id))); for (const x of A.boards) if (x.sub) x.sub = x.sub.filter(y => A.posts.some(p => p.board === x.id && p.sub === y.id));   // 공개 글이 없는 카테고리는 방문자 목록에 이름도 안 넣음
        if (JSON.stringify(A) !== was[0]) files[at(0, 'index')] = await L.sealJson(S.a, A);
        if (JSON.stringify(B) !== was[1]) files[at(1, 'index')] = await L.sealJson(S.b, B);
        return files;
    }, busy);
    S.A = A; S.B = B; for (const f in NEWPIC) if (B.pics[f]) delete NEWPIC[f];
}
const take = (l, id) => { const i = l.findIndex(p => p.id === id); return i < 0 ? null : l.splice(i, 1)[0]; };
const later = p => p.at && new Date(p.at) > new Date(), tidy = p => { for (const k in p) if (p[k] === '' || p[k] === false || p[k] == null || Array.isArray(p[k]) && !p[k].length) delete p[k]; return p; };
async function move(p, from, to, files, read) {   // 본문을 다른 쪽 열쇠로 다시 잠금 (이름도 새로)
    if (from === to || !p.f) return; const b = await L.open(from ? S.b : S.a, await must(read, at(from, p.f)));
    files[at(from, p.f)] = null; p.f = L.name(); files[at(to, p.f)] = await L.seal(to ? S.b : S.a, b);
}
export async function publish(e, text, board, busy) {
    const id = e.id || L.name().slice(0, 12), body = { b: text, chars: e.chars, html: e.html ? 1 : 0 }; let f;
    await change(async (A, B, files) => {
        const wasA = take(A.posts, id), old = wasA || take(B.posts, id); if (e.id && !old) throw Object.assign(new Error('다른 기기에서 지운 글이에요'), { stay: 1 });
        if (old && old.f) files[at(!wasA, old.f)] = null;
        if (board && !B.boards.some(x => x.id === board.id)) B.boards.push(board);
        const own = !!(e.hidden || later(e)); f = L.name();
        const p = tidy({ id, n: old ? old.n : ++B.seq, f, board: e.board, sub: e.sub, title: e.title, summary: e.summary, x: e.x, ai: e.ai ? 1 : 0, date: e.date, tags: e.tags, img: e.img, pin: e.pin ? 1 : 0, hidden: e.hidden ? 1 : 0, at: own ? e.at : '' });
        for (const k of ['pin', 'hidden', 'ai']) if (!p[k]) delete p[k];
        (own ? B : A).posts.push(p); files[at(own, f)] = await L.sealJson(own ? S.b : S.a, body);
    }, busy);
    BODY.set(f, Promise.resolve(body)); return id;
}
// 사진 갤러리: 한 장 = 한 줄 (본문 없음) · 이름 고치기
export const addPhotos = (l, board, sub, date) => change((A, B) => { for (const x of l) A.posts.push(tidy({ id: L.name().slice(0, 12), n: ++B.seq, board, sub, title: '', date, img: x.ref, w: x.w, h: x.h, ph: 1 })); });
export const rename = (id, title) => change((A, B) => { const p = A.posts.concat(B.posts).find(x => x.id === id); if (p) p.title = title; });
export const remove = id => change(async (A, B, files, read) => { const a = take(A.posts, id), p = a || take(B.posts, id); if (!p) return; await move(p, !a, true, files, read); B.trash.unshift({ p, d: Date.now(), o: a ? 1 : 0 }); });
export const restore = id => change(async (A, B, files, read) => { const i = B.trash.findIndex(x => x.p.id === id); if (i < 0) return; const x = B.trash.splice(i, 1)[0]; if (!B.boards.some(b => b.id === x.p.board)) B.boards.push({ id: x.p.board, name: x.p.board }); if (x.o) await move(x.p, true, false, files, read); (x.o ? A : B).posts.push(x.p); });
export const purge = ids => change((A, B, files) => { B.trash = B.trash.filter(x => { if (!ids.includes(x.p.id)) return true; if (x.p.f) files[at(1, x.p.f)] = null; return false; }); });
// 열 때 한 번: 시간이 된 예약 글 공개 · 30일 지난 휴지통 비우기
export async function due() {
    const B = S.B; if (!canWrite() || !B) return false; const old = x => Date.now() - x.d > 2592e6, now = p => !p.hidden && p.at && !later(p);
    if (!B.posts.some(now) && !B.trash.some(old)) return false;
    await change(async (A, B, files, read) => { for (const p of B.posts.filter(now)) { take(B.posts, p.id); delete p.at; await move(p, true, false, files, read); A.posts.push(p); } B.trash = B.trash.filter(x => { if (!old(x)) return true; if (x.p.f) files[at(1, x.p.f)] = null; return false; }); }); return true;
}

/* ---------- 보기 ---------- */
const order = (a, b) => (b.pin || 0) - (a.pin || 0) || (a.date < b.date ? 1 : a.date > b.date ? -1 : b.n - a.n);
export const db = () => { const B = S.B; return { site: B ? B.site : S.A.site, boards: B ? B.boards : S.A.boards, posts: S.A.posts.concat(B ? B.posts : []).sort(order) }; };
const BODY = new Map();
export function body(p) {
    const own = !S.A.posts.includes(p);
    if (!BODY.has(p.f)) { const j = (async () => { const f = at(own, p.f), b = await get(f); if (!b) throw new Error('본문이 아직 준비되지 않았어요. 1~2분 뒤에 다시 열어 주세요.'); return L.openJson(own ? S.b : S.a, b); })(); BODY.set(p.f, j); j.catch(() => BODY.delete(p.f)); }
    return BODY.get(p.f);
}

/* ---------- 사진: 새로 그려서 메타데이터 버리기 → 한 장마다 새 열쇠로 잠가서 사진 저장소에 ---------- */
const NEWPIC = {}, URLS = new Map(), FULL = 900, REF = /^(?:pic|snd):(\d+)\/([0-9a-f]{20})\/([\w-]{43})$/;   // NEWPIC: 올렸지만 아직 목록에 안 적은 것
export const pics = () => [...new Set(Object.values(NEWPIC).reverse().concat(Object.values(S.B.pics).reverse()))];
async function draw(bmp, max, q) {
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
    const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, c.width, c.height); const px = g.getImageData(0, 0, c.width, c.height).data; let clear = false; for (let i = 3; i < px.length; i += 4) if (px[i] < 250) { clear = true; break; }
    if (!clear) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
    const b = await new Promise(ok => c.toBlob(ok, clear ? 'image/png' : 'image/jpeg', q)); if (!b) throw new Error('사진을 읽지 못했어요'); return new Uint8Array(await b.arrayBuffer());
}
let IMGS;   // [{ n, mb }] 번호 순
async function places() {
    if (!IMGS) { const l = []; for (let n = 1; ; n++) { const r = await R.api(REPO + '-img-' + n, '', { miss: 1 }); if (!r) break; l.push({ n, mb: r.size / 1024 }); } IMGS = l; }
    const ok = IMGS.filter(x => x.mb < FULL && !x.no).reverse(); if (!ok.length) throw new Error('사진을 넣을 저장소가 없어요. 글쓰기 토큰에 새 사진 저장소를 더해 주세요.'); return ok;
}
async function store(files) {   // { 경로: 잠근 바이트 } → 넣은 저장소
    let done; for (const pl of await places()) {   // 새 저장소가 토큰에 아직 없으면 앞 저장소에 (900MB 전까지)
        try { await R.commit(REPO + '-img-' + pl.n, async () => files); done = pl; break; }
        catch (e) { if (!e.deny && e.status !== 404) throw e; pl.no = 1; }
    }
    if (!done) throw new Error('글쓰기 토큰에 사진 저장소 권한이 없어요');
    for (const k in files) done.mb += files[k].length / 1048576; return done;
}
export async function sound(f) {
    if (f.size > 40 * 1048576) throw new Error('40MB 보다 작은 노래만 올릴 수 있어요');
    const raw = L.rand(32), id = L.name(), b = new Uint8Array(await f.arrayBuffer()), done = await store({ ['m/' + id + EXT]: await L.seal(await L.key(raw), b) });
    return 'snd:' + done.n + '/' + id + '/' + L.b64url(raw);
}
export async function upload(files, step) {
    const out = [], put = []; let i = 0;
    for (const f of files) {
        if (step) step(++i, files.length);
        const sum = L.b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()))).slice(0, 24), had = NEWPIC[sum] || S.B.pics[sum] || put.find(x => x.sum === sum);
        if (had) { out.push(had); continue; }   // 같은 사진은 예전 것 그대로
        const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('사진을 읽지 못했어요'); });
        const raw = L.rand(32), k = await L.key(raw), big = await draw(bmp, 4096, .92), small = await draw(bmp, 720, .82); if (bmp.close) bmp.close();
        const x = { sum, id: L.name(), key: L.b64url(raw), big, p: await L.seal(k, big), t: await L.seal(k, small) }; put.push(x); out.push(x);
    }
    if (put.length) {
        const o = {}; for (const x of put) { o['p/' + x.id + EXT] = x.p; o['t/' + x.id + EXT] = x.t; } const done = await store(o);
        for (const x of put) { x.ref = 'pic:' + done.n + '/' + x.id + '/' + x.key; NEWPIC[x.sum] = x.ref; const u = Promise.resolve(url(x.big)); URLS.set(x.ref, u); URLS.set(x.ref + 't', u); }
    }
    return out.map(x => x.ref || x);
}
const url = (b, t) => URL.createObjectURL(new Blob([b], { type: t || (b[0] === 0x89 ? 'image/png' : b[0] === 0x52 ? 'image/webp' : 'image/jpeg') }));
export function pic(ref, small) {   // → 화면에서 푼 주소
    const m = REF.exec(ref || ''), id = ref + (small ? 't' : ''); if (!m) return Promise.resolve('');
    if (!URLS.has(id)) {
        const j = (async () => {
            const snd = ref[0] === 's', repo = REPO + '-img-' + m[1], p = (snd ? 'm/' : small ? 't/' : 'p/') + m[2] + EXT, old = p.slice(0, -EXT.length);   // old = 이름에 .webp 가 없던 때 올린 것
            const b = await kept(repo + '/' + p, async () => { let er; for (const q of [p, old]) { const v = await R.pub(repo, q, 1).catch(e => { er = e; return null; }) || (R.hasToken() ? await R.read(repo, q) : null); if (v) return v; } if (er && !R.hasToken()) throw er; throw new Error((snd ? '노래를' : '사진을') + ' 찾지 못했어요'); }), o = await L.open(await L.key(L.unb64(m[3])), b);
            return url(o, snd ? o[4] === 0x66 ? 'audio/mp4' : 'audio/mpeg' : '');
        })(); URLS.set(id, j); j.catch(() => URLS.delete(id));
    }
    return URLS.get(id);
}

/* 임시 저장: 주인 열쇠로 잠가서 이 기기에만 */
export const draft = { get: async k => { const b = await L.dev.get('d:' + k); return b ? L.openJson(S.b, b) : null; }, set: async (k, v) => L.dev.set('d:' + k, await L.sealJson(S.b, v)), del: k => L.dev.del('d:' + k).catch(() => {}) };
