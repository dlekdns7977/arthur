/* 글 · 사진 자료
   site.json      열쇠 설정 (비밀번호로 감싼 것) { v, a: 방문자 열쇠 { k } 또는 { i, s, w } · b: 주인 열쇠 { i, s, w } · c: 방문자 열쇠를 주인 열쇠로 감싼 것 }
   data/a/index   방문자가 보는 것 { site: { title, sub }, boards, posts }             · data/a/<이름> 본문
   data/b/index   주인만 { site, boards(전부), posts(비공개 · 예약), seq, trash, pics } · data/b/<이름> 본문
   data/a/skin    모양 묶음 열쇠 (방문자 열쇠로 잠금) → data/skin/<이름> (.github/skin.py 가 만듦 · 지금 것 이름 = skin/pack.js)
   site { title, named(이름을 직접 고침), sub, look(디자인 값), view(글 보기 기본) · viewIm(Chat 것) · viewTh(Thread 것 · 셋은 안 섞임), songs: [{ id, t, by, f }], lists: [{ id, n, s: [노래 id] }], bgm { form, off, rep, auto(들어오면 바로 틀기) }, icon(바꾼 때), duo · prm(Notice 의 Profile · Prompt 탭을 고쳤으면 그 파일 이름),
          rec { on, l: [글 id] }(Home 에 최신 글 대신 고른 글), lki(잠긴 글 대표 사진), qoff([오른쪽 위 메뉴에서 끈 것: notice · search · tag · banner · guest]), bnr(Banner 화면 = skin/bnr.js 맨 위 · 없으면 모양 묶음에 든 것) }
   board { id, name, k: 'gal'(사진) · 'htm'(HTML 소개) · 'th'(스레드) · 'im'(말풍선) 없으면 글, st(목록 모양), off(숨김 = 아무 데도 안 나옴) · v 'own'(비공개 = 나만) 'lock'(잠금 = 비밀번호), stk(스티커 = skin/stk.js 맨 위), nt(공지), per(한 번에), old(오래된 순), np(목록 사진 없이), tg(태그 줄), ord(손으로 정한 순서 [글 id]), sub: [{ id, name, off, v, st(이 하위만 다른 목록 모양) }] }
   숨김 · 비공개 · 잠금 카테고리의 글 = 전부 B 쪽에 { bo: 1 } (settle 이 저장할 때마다 맞춤 · 공개로 바꾸면 A 로 돌아감) · 잠금은 방문자용 사본을 그 카테고리 열쇠로 잠가 data/a 에 하나 더
      B.lk.b[카테고리] = { pw(없으면 기본), u(지금 건 비밀번호), w · o(감싼 열쇠), f(글 목록 파일), h(목록 지문), m: { 내 본문 파일: 사본 } } · 방문자 메뉴에는 { id, name, lc: { w, f } } 만
   글 한 줄 { id, n, f(본문 파일), board, sub, title, summary, x(본문 앞부분), date, tags, img, ai(img 를 본문에서 골랐음), pin, hr(하트) · smp(예시), v(이 글만 보기 설정), mk(꾸민 곳 = marks.js), al(사진 묶음) · al1(그 묶음 표지) · cd(HTML 메뉴: 목록 섬네일 = 글의 맨 윗부분 · card.js) } + 주인 쪽만 { hidden, at }
   잠긴 글 = 글 한 줄에 lk: 1 · 목록에는 제목 · 날짜 · 태그만 남고 소개 · 사진 · 꾸민 곳은 B.lk.x[id] { pw(그 글만의 비밀번호 · 없으면 기본), summary, x, img, ai, mk } (주인만)
      본문 파일 = { lk: 비밀번호로 감싼 열쇠, o: 주인 열쇠로 감싼 것, z: 잠근 본문 { …본문, m: { summary, img, ai } } } · 기본 비밀번호 = B.lk.pw · 대표 사진 = site.lki
   스레드 한 줄 = 글 한 줄인데 본문 파일 없이 { th: 1, by 누가, tx 글, ps [사진], tm 시각, up 이어 쓴 글 } (skin/thr.js) · 말풍선 대화 = im: 1 + 본문에 im (engine/bub.js)
   site.face = 얼굴 동그라미 { th 스레드 전부 · im 채팅 전부: { s 크기 px, n 1 = 테두리 켬 } } (없으면 36 · 테두리 없음 = 기본)
   site.stks = 디자인에서 넣은 스티커들 [{ id, … }] (skin/stk.js)
   사진 갤러리 한 장 = 글 한 줄인데 본문 없이 { ph: 1, img, w, h }
   본문 { b, chars, html, talk 캐릭터 글, up 나레이션 안 기울임 } · 노래 = snd:… (m/) · 사진 = pic:<저장소 번호>/<이름>/<그 사진만의 열쇠> (p/ 큰 것 · t/ 작은 것) → 열쇠는 잠긴 본문 안에만 있음 */
import { REPO } from './config.js?v=112';
import * as L from './lock.js?v=112';
import * as R from './repo.js?v=112';
import { told } from './told.js?v=112';
import { PACK } from '../skin/pack.js?v=112';
export const S = { cfg: null, a: null, b: null, A: null, B: null, C: new Map() };   // a · b = 열쇠, A · B = 목록 · C = 방문자가 비밀번호로 연 카테고리
const EMPTY = () => ({ A: { site: { title: '', sub: '' }, boards: [], posts: [] }, B: { site: { title: '', sub: '' }, boards: [], posts: [], seq: 0, trash: [], pics: {} } });
const TABS = ['duo', 'prm'];
const at = (own, f) => 'data/' + (own ? 'b/' : 'a/') + f, clone = v => JSON.parse(JSON.stringify(v)), uid = () => L.name().slice(0, 12), sans = (o, ...k) => { const x = { ...o }; for (const i of k) delete x[i]; return x; }, halt = R.halt;
export const owner = () => !!S.b, canWrite = () => !!S.b && R.hasToken();
const net = p => !R.hasToken() ? R.pub(REPO, p) : R.read(REPO, p).catch(e => { if (e.status === 401 || e.deny) throw e; return R.pub(REPO, p).catch(() => { throw e; }); });   // GitHub 이 이상한 답을 주면 다른 길로
/* 처음 열 때 차례로 기다리지 않게: 필요한 것을 한꺼번에 받기 시작(ahead) → 쓸 때(take) 받아 둔 것을 한 번 씀 · 그게 실패했으면 그때 다시 받음 */
let early = {};
const ahead = (p, fn) => { early[p] = fn(p); early[p].catch(() => {}); }, take = (p, fn) => { const j = early[p]; delete early[p]; return j ? j.catch(() => fn(p)) : fn(p); }, get = p => take(p, net);
const reToken = async k => { const t = await L.dev.get('t').catch(() => null); if (t) R.setToken(L.text(await L.open(k, t).catch(() => new Uint8Array()))); };   // 이 기기에 잠가 둔 토큰

/* ---------- 열기 ---------- */
export async function config() { const b = await get('site.json'); return S.cfg = b ? L.json(b) : null; }
export async function start() {   // → 'new' 아직 만들기 전 · 'gate' 방문자 비밀번호 필요 · 'ok'
    S.b = await L.dev.get('b').catch(() => null) || null;
    if (S.b) await reToken(S.b);
    early = {}; ahead(at(0, 'index'), net); if (S.b) ahead(at(1, 'index'), net); ahead(at(0, 'skin'), net); ahead(skinAt(PACK), locked);
    try { await config(); } catch (e) { if (!R.hasToken() || e.net) throw e; R.setToken(''); early = {}; await config(); }   // 토큰이 만료됐어도 보기는 됨
    const st = await enter(); if (st !== 'ok') early = {}; return st;
}
async function enter() {
    if (!S.cfg) return 'new';
    if (S.b) try { S.a = await L.key(await L.unwrapKey(S.b, S.cfg.c)); } catch (e) { S.b = null; R.setToken(''); early = {}; }
    if (!S.a) S.a = S.cfg.a.k ? await L.key(L.unb64(S.cfg.a.k)) : await L.dev.get('a').catch(() => null) || null;
    if (!S.a) return 'gate';
    try { await load(); } catch (e) { if (e.name !== 'OperationError' || S.cfg.a.k) throw e; await L.dev.del('a'); S.a = null; return 'gate'; }   // 방문자 비밀번호가 바뀜
    return 'ok';
}
export async function load() {
    const [a, b] = await Promise.all([get(at(0, 'index')), S.b ? get(at(1, 'index')) : null]);
    if (!a || S.b && !b) throw new Error('글 목록을 찾지 못했어요');
    S.A = await L.openJson(S.a, a); S.B = b ? await L.openJson(S.b, b) : null; base = [S.A, S.B];
}
export async function visitor(pw) { const k = await L.key(await L.unwrap(S.cfg.a, pw)); await L.dev.set('a', k); S.a = k; await load(); }
export async function login(pw, recovery) {
    const raw = recovery ? L.unb64(pw) : await L.unwrap(S.cfg.b, pw), k = await L.key(raw), a = await L.key(await L.unwrapKey(k, S.cfg.c));
    raw.fill(0); await L.dev.set('b', k); S.b = k; S.a = a;
    await reToken(k); await load();   // 잠깐 잠근 기기 = 토큰은 잠긴 채 남아 있음
}
export async function lockNow() { S.C.clear(); await L.dev.del('b'); }   // 잠깐 잠그기: 다시 열 때 비밀번호만
export async function lockDevice() { for (const k of ['a', 'b', 't']) await L.dev.del(k); if (window.caches) await caches.delete('pics'); }

/* ---------- 모양 묶음 ---------- */
let SK, ART = {}; const EXT = '.webp';   // 잠긴 파일이지만 이름은 사진처럼: 이름이 없으면 GitHub 이 압축해서 보내고 아이폰이 못 풂
const kept = async (path, fn, no) => { const c = window.caches ? await caches.open('pics').catch(() => null) : null, hit = c && await c.match('/' + path); if (hit) { const v = new Uint8Array(await hit.arrayBuffer()); if (L.sealed(v)) return v; c.delete('/' + path); } const b = await fn(); if (!no && c && b && L.sealed(b)) c.put('/' + path, new Response(b)).catch(() => {}); return b; };   // 잠긴 채로 이 기기에 (no = 남기지 않음)
const skinAt = name => 'data/skin/' + name + EXT, locked = p => kept(p, async () => await R.pub(REPO, p, 1).catch(() => null) || (R.hasToken() ? R.read(REPO, p) : null));
export async function art(name) { const b = await take(skinAt(name), locked); if (!b) throw new Error('화면 모양을 불러오지 못했어요'); return L.open(SK, b); }
export const artUrl = async name => url(await art(name)), artJson = async name => L.json(await art(name));
const sweep = async now => { const c = await caches.open('pics'); for (const q of await c.keys()) { const m = /\/data\/skin\/([^/.]+)/.exec(q.url); if (m && m[1] !== PACK && !now.includes(m[1])) await c.delete(q); } };   // 예전 모양 그림은 기기에서 비움
export async function skin() { const b = await get(at(0, 'skin')); if (!b) return null; SK = await L.key(await L.open(S.a, b)); const o = await artJson(PACK); ART = o.img || {}; if (window.caches) setTimeout(() => sweep(JSON.stringify(o)).catch(() => {}), 5000); return o; }

/* ---------- 토큰 ---------- */
export async function useToken(t) {
    t = String(t || '').trim();
    if (!/^github_pat_\w{40,}$/.test(t)) throw new Error('fine-grained 토큰(github_pat_ 로 시작)만 쓸 수 있어요. 예전 방식(ghp_) 토큰은 계정 전체를 열 수 있어서 받지 않아요.');
    for (const r of [REPO, REPO + '-img-1']) await R.api(r, '/git/blobs', { method: 'POST', token: t, body: { content: 'ok', encoding: 'utf-8' } }).catch(e => { throw e.status === 404 || e.deny ? new Error('이 토큰으로는 ' + r + ' 에 쓸 수 없어요') : e; });
    R.setToken(t); if (S.b) await keepToken(t);
}
const keepToken = async t => L.dev.set('t', await L.seal(S.b, new TextEncoder().encode(t)));

/* ---------- 처음 만들기 · 비밀번호 ---------- */
export const ready = () => ({ own: L.rand(32), open: L.rand(32) });
const visit = async (raw, pw) => pw ? L.wrap(raw, pw) : { k: L.b64(raw) };
const cfgBytes = c => new TextEncoder().encode(JSON.stringify(c) + '\n');
export async function create(raws, pw, vpw, title, token) {
    const b = await L.key(raws.own), a = await L.key(raws.open), E = EMPTY(); E.A.site.title = E.B.site.title = title;
    const cfg = { v: 1, a: await visit(raws.open, vpw), b: await L.wrap(raws.own, pw), c: await L.wrapKey(b, raws.open) };
    await R.commit(REPO, async read => {
        if (await read('site.json')) throw halt('이미 만들어져 있어요. 새로고침해 주세요.');
        return { 'site.json': cfgBytes(cfg), [at(0, 'index')]: await L.sealJson(a, E.A), [at(1, 'index')]: await L.sealJson(b, E.B) };
    });
    raws.own.fill(0); raws.open.fill(0); Object.assign(S, { cfg, a, b }, E); await L.dev.set('b', b); await keepToken(token);
}
async function newCfg(fn) {   // site.json 만 바꾸기 (최신 것을 읽어서)
    let c; await R.commit(REPO, async read => { c = L.json(await read('site.json')); await fn(c); return { 'site.json': cfgBytes(c) }; }); S.cfg = c;
}
export async function changePw(cur, pw) {
    let raw; try { raw = await L.unwrap(S.cfg.b, cur); } catch (e) { try { raw = L.unb64(cur); await L.unwrapKey(await L.key(raw), S.cfg.c); } catch (x) { throw new Error('지금 비밀번호가 맞지 않아요'); } }
    const w = await L.wrap(raw, pw); raw.fill(0); await newCfg(c => { c.b = w; });
}
export async function recovery(pw) { let raw; try { raw = await L.unwrap(S.cfg.b, pw); } catch (e) { throw new Error('비밀번호가 맞지 않아요'); } const s = L.b64url(raw); raw.fill(0); return s; }
// 방문자 비밀번호 켜기 · 바꾸기 · 끄기 = 방문자 열쇠를 새로 만들고 공개 글을 전부 다시 잠금
export async function access(vpw, busy) {
    await flush();
    const raw = L.rand(32), k = await L.key(raw), v = await visit(raw, vpw), c2 = await L.wrapKey(S.b, raw); let cfg, A, NB;
    await R.commit(REPO, async read => {
        cfg = L.json(await read('site.json')); const old = await L.key(await L.unwrapKey(S.b, cfg.c)); A = await L.openJson(old, await read(at(0, 'index')));
        const files = {}, re = async f => { const n = L.name(); files[at(0, n)] = await L.seal(k, await L.open(old, await must(read, at(0, f)))); files[at(0, f)] = null; return n; };   // 새 열쇠 · 새 이름으로
        const sk = await read(at(0, 'skin')); if (sk) files[at(0, 'skin')] = await L.seal(k, await L.open(old, sk));
        for (const p of A.posts) if (p.f) p.f = await re(p.f);
        const T = TABS.filter(t => A.site[t]); if (T.length) { const B = await L.openJson(S.b, await must(read, at(1, 'index'))); for (const t of T) A.site[t] = B.site[t] = await re(A.site[t]); files[at(1, 'index')] = await L.sealJson(S.b, NB = B); }
        cfg.a = v; cfg.c = c2; files['site.json'] = cfgBytes(cfg); files[at(0, 'index')] = await L.sealJson(k, A); return files;
    }, busy);
    raw.fill(0); S.cfg = cfg; S.a = k; S.A = A; if (NB) S.B = NB; base = [S.A, S.B]; PAST.length = NEXT.length = 0; BODY.clear();
}

/* ---------- 고치기: 최신 목록을 읽고 → fn(A, B, 파일, 읽기) → 바뀐 것만 저장 ---------- */
async function must(read, p) { const b = await read(p); if (!b) throw halt('본문 파일을 찾지 못해서 멈췄어요'); return b; }
const STAY = ['home', 'menu', 'both'], derive = (A, B) => {   // 방문자가 보는 메뉴: 공개 글이 없거나 숨긴 것은 이름도 안 넣음 · 잠근 것은 이름만
    A.site = clone(B.site); delete A.site.wr; const has = (b, s) => A.posts.some(p => p.board === b && (!s || p.sub === s)), lc = i => { const r = ((B.lk || {}).b || {})[i]; return r && r.f ? { w: r.w, f: r.f } : { w: null }; };
    A.boards = clone(B.boards).map(x => {
        const k = ward(x); if (k === 'lock') return tidy({ id: x.id, name: x.name, k: x.k, sk: x.sk, stk: x.stk, lc: lc(x.id) }); if (k) return x.id === 'notice' ? { id: x.id, name: x.name, off: 1 } : null;
        if (x.ord) x.ord = x.ord.filter(i => A.posts.some(p => p.id === i)); for (const y of [x, ...x.sub || []]) if (y.stk && !y.stk.on) delete y.stk; if (x.sub) x.sub = x.sub.filter(y => ward(y) === 'lock' || !ward(y) && has(x.id, y.id)).map(y => ward(y) ? { id: y.id, name: y.name, ...(y.stk ? { stk: y.stk } : {}), lc: lc(x.id + '/' + y.id) } : y); if (x.sub && !x.sub.length) delete x.sub;
        return x.id === 'notice' || has(x.id) || x.sub ? x : null;
    }).filter(Boolean);
    if (A.site.stks) { const see = i => A.boards.some(b => b.id === i || (b.sub || []).some(s => b.id + '/' + s.id === i)); A.site.stks = A.site.stks.filter(k => k.on && (STAY.includes(k.p) || see(k.p))).map(k => k.to && !(k.to[0] === '@' ? A.posts.some(p => '@' + p.id === k.to) : see(k.to)) ? sans(k, 'to') : k); }   // 방문자가 못 보는 카테고리에 붙인 것 · 거기로 가는 길은 안 내보냄
};
/* ---------- 카테고리마다 누가 보는지 ---------- */
const ward = x => !x ? '' : x.off ? 'off' : x.v || '', HARD = { '': 0, lock: 1, own: 2, off: 3 };
const guard = (B, p) => { const b = B.boards.find(x => x.id === p.board), s = b && p.sub && (b.sub || []).find(x => x.id === p.sub), k = ward(b), j = ward(s); return HARD[j] > HARD[k] ? [j, p.board + '/' + p.sub] : [k, p.board]; };
const wards = B => B.boards.flatMap(b => [[b.id, ward(b)], ...(b.sub || []).map(s => [b.id + '/' + s.id, HARD[ward(s)] > HARD[ward(b)] ? ward(s) : ''])]).filter(x => x[1]);
const pool = async (l, fn) => { let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < l.length) await fn(l[i++]); })); };
async function settle(A, B, files, read) {   // 글을 제자리로 (B ↔ A) · 잠근 카테고리의 방문자용 사본 맞추기 → 바뀐 것이 있으면 true
    const W = wards(B), had = (B.lk || {}).b || {}; if (!W.length && !Object.keys(had).length && !B.posts.some(p => p.bo)) { for (const p of A.posts) delete p.bo; return false; }
    const n0 = Object.keys(files).length, got = async (own, f) => files[at(own, f)] || must(read, at(own, f)), drop = f => { if (!f) return; const p = at(0, f); files[p] = null; };
    const shift = async (p, to) => { if (!p.f) return; const old = at(!to, p.f), b = await L.open(to ? S.a : S.b, await got(!to, p.f)); if (files[old]) delete files[old]; else files[old] = null; p.f = L.name(); files[at(to, p.f)] = await L.seal(to ? S.b : S.a, b); };
    const out = A.posts.filter(p => guard(B, p)[0]), back = B.posts.filter(p => p.bo && !guard(B, p)[0]); for (const p of A.posts) delete p.bo;
    await pool(out, async p => { p.bo = 1; await shift(p, true); pull(A.posts, p.id); B.posts.push(p); });
    await pool(back, async p => { delete p.bo; if (p.hidden || later(p)) return; await shift(p, false); pull(B.posts, p.id); A.posts.push(p); });
    for (const p of B.posts) if (!p.bo && !p.hidden && !later(p) && guard(B, p)[0]) p.bo = 1;
    const LB = {}; for (const [id, k] of W) if (k === 'lock') {
        const r = LB[id] = { m: {}, ...had[id] }, pw = r.pw || (B.lk || {}).pw; if (!pw) throw noPw(); B.lk = B.lk || {}; B.lk.s = B.lk.s || L.b64(L.rand(16));
        if (r.u !== pw) { Object.values(r.m).concat(r.f).forEach(drop); const raw = L.rand(32); Object.assign(r, { u: pw, m: {}, f: '', h: '', w: await L.wrapIn(raw, pw, B.lk.s), o: await L.wrapKey(S.b, raw) }); raw.fill(0); }   // 비밀번호가 바뀌면 열쇠도 새로
        const key = await L.key(await L.unwrapKey(S.b, r.o)), rows = B.posts.filter(p => p.bo && !p.hidden && !later(p) && guard(B, p)[1] === id), m = {};
        await pool(rows.filter(p => p.f), async p => { if (r.m[p.f] && !files[at(1, p.f)]) { m[p.f] = r.m[p.f]; return; } const n = L.name(); files[at(0, n)] = await L.seal(key, await L.open(S.b, await got(1, p.f))); m[p.f] = n; });
        for (const f in r.m) if (m[f] !== r.m[f]) drop(r.m[f]); r.m = m;
        const [b, s] = id.split('/'), x = B.boards.find(y => y.id === b), box = { b: sans(clone(s ? x.sub.find(y => y.id === s) : x), 'v', 'sk'), posts: rows.map(p => tidy({ ...sans(p, 'bo'), f: m[p.f] || '' })) }; if (!s && box.b.sub) box.b.sub = box.b.sub.filter(y => !HARD[ward(y)] || ward(y) === 'lock').map(y => sans(y, 'v'));
        const h = L.b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(box))))).slice(0, 24); if (h !== r.h || !r.f) { drop(r.f); r.f = L.name(); r.h = h; files[at(0, r.f)] = await L.sealJson(key, box); }
    }
    for (const id in had) if (!LB[id]) Object.values(had[id].m || {}).concat(had[id].f).forEach(drop);
    if (Object.keys(LB).length) B.lk.b = LB; else if (B.lk) delete B.lk.b;
    return Object.keys(files).length !== n0 || out.length + back.length > 0;
}
export const wardOf = id => { const [b, s] = id.split('/'), x = S.B.boards.find(y => y.id === b); return ward(s ? (x.sub || []).find(y => y.id === s) : x); }, inRoom = id => !S.B && S.C.has(id), guarded = (b, s) => guard(S.B, { board: b, sub: s })[0], rekey = (B, from, to) => { const l = (B.lk || {}).b; if (l && l[from]) l[to] = tidy({ m: {}, pw: l[from].pw }); }, wardPw = id => ((((S.B.lk || {}).b || {})[id]) || {}).pw || '';
export const setWard = (id, k, pw, busy) => change((A, B) => {   // k: '' 공개 · lock · own · off
    const [b, s] = id.split('/'), y = B.boards.find(z => z.id === b), x = s ? (y.sub || []).find(z => z.id === s) : y; if (!x) throw halt('카테고리를 찾지 못했어요'); delete x.off; delete x.v; if (k === 'off') x.off = 1; else if (k) x.v = k;
    if (k === 'lock') { B.lk = B.lk || {}; B.lk.b = B.lk.b || {}; B.lk.b[id] = tidy({ m: {}, ...B.lk.b[id], pw: pw || '' }); }
}, busy);
/* 방문자: 잠근 카테고리 열기 (같은 비밀번호를 쓰는 다른 카테고리도 같이) */
const locked1 = () => S.A.boards.flatMap(b => [[b.id, b.lc], ...(b.sub || []).map(s => [b.id + '/' + s.id, s.lc])]).filter(([i, c]) => c && !S.C.has(i));
const openRoom = async (id, c, pw) => { if (!c.w) throw new Error('아직 준비되지 않았어요. 1~2분 뒤에 다시 열어 주세요.'); const k = await L.key(await L.unwrapIn(c.w, pw)), b = await get(at(0, c.f)); if (!b) throw new Error('아직 준비되지 않았어요. 1~2분 뒤에 다시 열어 주세요.'); S.C.set(id, { k, ...await L.openJson(k, b) }); };
export async function enterRoom(id, pw) { const l = locked1(), me = l.find(x => x[0] === id); if (!me) return; await openRoom(...me, pw); if (!KNOWN.includes(pw)) KNOWN.unshift(pw); await Promise.all(l.filter(x => x !== me).map(x => openRoom(...x, pw).catch(() => {}))); }
async function raw(fn, busy, step) {
    let A, B, ps, moved;
    const c = await R.commit(REPO, async read => {
        const [a, b] = await Promise.all([must(read, at(0, 'index')), must(read, at(1, 'index'))]), files = {};
        try { A = await L.openJson(S.a, a); } catch (e) { throw e.name === 'OperationError' ? halt('다른 기기에서 설정이 바뀌었어요. 새로고침해 주세요.') : e; }
        B = await L.openJson(S.b, b); const was = [JSON.stringify(A), JSON.stringify(B)], x0 = clone(B.lk && B.lk.x || {});
        await fn(A, B, files, read);
        for (const [p, own] of [...A.posts.map(p => [p, 0]), ...B.posts.filter(p => p.bo).map(p => [p, 1])]) { const k = own ? S.b : S.a, f = p.lk && p.f && at(own, p.f), x = f && extra(B, p.id); if (x && x0[p.id] && !(f in files) && JSON.stringify(x) !== JSON.stringify(x0[p.id])) files[f] = await L.sealJson(k, await shut(B, p, await peel(await L.openJson(k, await must(read, f))))); }   // 잠긴 것의 소개 · 꾸민 곳을 고쳤으면 잠근 파일에도
        moved = await settle(A, B, files, read); ps = Object.keys(files);
        for (const f in NEWPIC) B.pics[f] = NEWPIC[f];
        derive(A, B);
        if (JSON.stringify(A) !== was[0]) files[at(0, 'index')] = await L.sealJson(S.a, A);
        if (JSON.stringify(B) !== was[1]) files[at(1, 'index')] = await L.sealJson(S.b, B);
        return files;
    }, busy, step);
    S.A = A; S.B = B; base = [A, B]; for (const f in NEWPIC) if (B.pics[f]) delete NEWPIC[f];
    for (const q of Q) try { local(q); } catch (e) { console.warn(e); }   // 저장하는 사이에 고친 것
    return c && { ...c, files: ps, moved };
}
export async function change(fn, busy, past, step) {   // past === 0 = 되돌리기에 안 남김 · 글자 = 이름표(tag)
    await flush(); const was = snap(), c = await raw(fn, busy, step); if (c) delete c.moved; if (c && past !== 0) push({ a: was, b: snap(), tag: past, ...c });
}

/* ---------- 화면 먼저, 저장은 뒤에서: quick(fn(A, B)) = 목록만 고치는 것 (본문 파일 없음) · 잠깐 모았다가 커밋 하나 · 'save' 이벤트 { t: wait 고침 · run 저장 중 · ok · fail } ---------- */
const Q = []; let base, qT, run = null; const tell = (t, e) => dispatchEvent(new CustomEvent('save', { detail: { t, e } }));
const local = fn => { const A = clone(S.A), B = clone(S.B); fn(A, B); derive(A, B); S.A = A; S.B = B; };
export const waiting = () => !!(Q.length || run);
export function quick(fn, key) {   // key = 이어서 고치는 것(글자 치기 · 밀기)은 되돌리기 한 번으로
    if (!canWrite()) throw new Error('이 기기에 글쓰기 토큰이 없어요');
    const was = snap(); local(fn); const now = snap(); if (now === was) return;
    if (key !== 0) { const h = PAST[PAST.length - 1]; if (key && h && h.key === key && Date.now() - h.t < 4000 && h.b === was) { h.b = now; h.t = Date.now(); NEXT.length = 0; } else push({ a: was, b: now, key, t: Date.now() }); }
    Q.push(fn); tell('wait'); clearTimeout(qT); qT = setTimeout(flush, 900);
}
export async function flush() {
    clearTimeout(qT); if (run) await run; if (!Q.length) return; if (run) return flush();
    const l = Q.splice(0), h0 = PAST[PAST.length - 1], now = snap(); tell('run');
    run = raw((A, B) => { for (const q of l) q(A, B); }).then(c => {
        if (c && c.moved && h0) { if (l.length === 1 && h0.b === now && !h0.files && PAST[PAST.length - 1] === h0 && !Q.length) Object.assign(h0, { b: snap(), files: c.files, sha: c.sha, parent: c.parent, key: 0 }); else PAST.length = NEXT.length = 0; }   // 글이 자리를 옮겼으면(숨김 · 잠금 카테고리) 되돌릴 때 파일까지
        run = null; if (!Q.length) tell('ok'); }, e => { run = null; Q.length = 0; PAST.length = NEXT.length = 0; if (base) [S.A, S.B] = base; tell('fail', e); });
    await run;
}
addEventListener('beforeunload', e => { if (waiting()) { e.preventDefault(); e.returnValue = ''; } });
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

/* ---------- 되돌리기 · 다시 (이 창에서 한 것만 · 새로고침하면 비움) ----------
   기록 하나 = 전(a) · 후(b) → 그때 달라진 칸만 되돌림 (그 뒤에 다른 것을 고쳤어도 됨) · id 를 주면 그 글에서 한 것만 */
const PAST = [], NEXT = [], cut = (A, B) => JSON.stringify([B.site, B.boards, A.posts, B.posts, B.trash, B.lk || {}]), snap = () => cut(S.A, S.B);
const push = h => { if (h.a === h.b) return; PAST.push(h); NEXT.length = 0; if (PAST.length > 25) PAST.shift(); };
const cells = t => {   // 칸으로 나눔: s 설정 · b 메뉴 · p 글 · t 휴지통 · k 잠금 · x 잠긴 글에서 가려 둔 것
    const [site, boards, pa, pb, trash, lk] = typeof t === 'string' ? JSON.parse(t) : t, m = new Map([['b', boards]]);
    for (const k in site) m.set('s ' + k, site[k]); pa.forEach(p => m.set('p ' + p.id, [0, p])); pb.forEach(p => m.set('p ' + p.id, [1, p])); trash.forEach(x => m.set('t ' + x.p.id, x));
    for (const k in lk) if (k !== 'x') m.set('k ' + k, lk[k]); for (const k in lk.x || {}) m.set('x ' + k, lk.x[k]); return m;
};
const diff = h => { if (h.d && h.db === h.b) return h.d; const a = cells(h.a), b = cells(h.b); h.db = h.b; return h.d = [...new Set([...a.keys(), ...b.keys()])].map(k => [k, a.get(k), b.get(k)]).filter(([, x, y]) => JSON.stringify(x) !== JSON.stringify(y)); };
const last = (l, id) => {   // 여러 글을 한꺼번에 고친 기록은 글 안에서 안 되돌림 (그 앞의 것도 순서가 꼬이니 멈춤)
    const me = ([k]) => k === 'p ' + id || k === 'x ' + id;
    for (let i = l.length; i--;) { const d = id ? diff(l[i]) : []; if (d.every(me)) return l[i]; if (d.some(me)) return null; } return null;
};
const putCell = (A, B, k, v) => {
    const t = k[0], id = k.slice(2), del = v === undefined; if (t === 'b') { B.boards = clone(v); return; }
    const o = t === 's' ? B.site : t === 'k' ? B.lk = B.lk || {} : t === 'x' ? (B.lk = B.lk || {}).x = B.lk.x || {} : 0; if (o) { if (del) delete o[id]; else o[id] = clone(v); return; }
    if (t === 't') { const i = B.trash.findIndex(x => x.p.id === id); if (i >= 0) B.trash.splice(i, 1); if (!del) B.trash.push(clone(v)); return; }
    const to = del ? null : v[0] ? B.posts : A.posts, i = to ? to.findIndex(p => p.id === id) : -1; if (i >= 0) { to[i] = clone(v[1]); return; } pull(A.posts, id); pull(B.posts, id); if (to) to.push(clone(v[1]));
};
export const canUndo = id => !!last(PAST, id), canRedo = id => !!last(NEXT, id), isPost = (redo, id) => (last(redo ? NEXT : PAST, id) || {}).tag === 'post';
export async function undo(redo, busy, id) {
    await (run || 0); const [from, to] = redo ? [NEXT, PAST] : [PAST, NEXT], h = last(from, id); if (!h) return false;
    const d = diff(h).map(([k, x, y]) => redo ? [k, x, y] : [k, y, x]), put = (A, B) => {
        const c = cells([B.site, B.boards, A.posts, B.posts, B.trash, B.lk || {}]); if (d.some(([k, now]) => JSON.stringify(c.get(k)) !== JSON.stringify(now))) throw halt('그 사이에 다른 곳에서 바뀌어서 되돌릴 수 없어요');
        for (const [k, , want] of d) putCell(A, B, k, want);
    };
    try { if (!h.files) quick(put, 0); else await change(async (A, B, files) => { put(A, B); for (const p of h.files) files[p] = await R.read(REPO, p, redo ? h.sha : h.parent); }, busy, 0); } catch (e) { from.splice(from.indexOf(h), 1); throw e; }
    from.splice(from.indexOf(h), 1); to.push(h); return told(h.a, h.b);
}
const pull = (l, id) => { const i = l.findIndex(p => p.id === id); return i < 0 ? null : l.splice(i, 1)[0]; };
const later = p => p.at && new Date(p.at) > new Date(), tidy = p => { for (const k in p) if (p[k] === '' || p[k] === false || p[k] == null || Array.isArray(p[k]) && !p[k].length) delete p[k]; return p; };
async function move(p, from, to, files, read) {   // 본문을 다른 쪽 열쇠로 다시 잠금 (이름도 새로)
    if (from === to || !p.f) return; const b = await L.open(from ? S.b : S.a, await must(read, at(from, p.f)));
    files[at(from, p.f)] = null; p.f = L.name(); files[at(to, p.f)] = await L.seal(to ? S.b : S.a, b);
}
export async function publish(e, text, board, busy) {
    const id = e.id || uid(), body = { b: text, chars: e.chars, html: e.html ? 1 : 0, ...(e.im ? { im: e.im } : {}), ...(e.talk && !e.html ? { talk: 1, ...(e.up ? { up: 1 } : {}) } : {}) }, lk = e.lock && !e.hidden; let f;
    await change(async (A, B, files) => {
        const wasA = pull(A.posts, id), old = wasA || pull(B.posts, id); if (e.id && !old) throw halt('다른 기기에서 지운 글이에요');
        if (old && old.f) files[at(!wasA, old.f)] = null;
        if (board && !B.boards.some(x => x.id === board.id)) B.boards.push(board);
        const own = !!(e.hidden || later(e)); f = L.name();
        const p = tidy({ ...old, id, n: old ? old.n : ++B.seq, f, board: e.board, sub: e.sub, title: e.title, summary: e.summary, x: e.x, ai: e.ai ? 1 : 0, cd: e.cd, im: e.im ? 1 : 0, date: e.date, tags: e.tags, img: e.img, pin: e.pin ? 1 : 0, hidden: e.hidden ? 1 : 0, at: own ? e.at : '', mk: (extra(B, id) || old || {}).mk, lk: '' });
        const x = B.lk && B.lk.x; if (x) delete x[id]; if (lk) hideAway(B, p, e.pw || '');
        (own ? B : A).posts.push(p); files[at(own, f)] = await L.sealJson(own ? S.b : S.a, lk ? await shut(B, p, body) : body);
    }, busy, 'post'); if (!e.id) PAST.length = NEXT.length = 0;   // 새로 올린 글은 되돌리기로 사라지지 않음 (지우기 = 휴지통으로만)
    BODY.set(f, Promise.resolve(body)); return id;
}
/* 잠긴 글 */
const LKX = ['summary', 'x', 'img', 'ai', 'mk', 'cd', 'w', 'h', 'tx', 'ps', 'by'], extra = (B, id) => B && B.lk && B.lk.x && B.lk.x[id], whole = (p, B) => p.lk ? { ...p, ...sans(extra(B, p.id), 'pw'), ...(OPEN.get(p.id) || {}) } : p;   // whole = 가려 둔 것까지 합친 줄 (주인 · 비밀번호를 넣은 방문자)
function hideAway(B, p, pw) { const x = tidy({ pw }); for (const k of LKX) if (p[k]) { x[k] = p[k]; delete p[k]; } p.lk = 1; B.lk = B.lk || {}; (B.lk.x = B.lk.x || {})[p.id] = x; }
const noPw = () => halt('잠글 비밀번호를 넣어 주세요. 기본 비밀번호는 Setting 의 Key 에서 정할 수 있어요.');
async function shut(B, p, body) {   // 사진도 같음 (본문은 비어 있고 사진 주소와 열쇠가 m 에)
    const x = extra(B, p.id) || {}, pw = x.pw || B.lk && B.lk.pw; if (!pw) throw noPw(); B.lk.s = B.lk.s || L.b64(L.rand(16));
    const raw = L.rand(32), k = await L.key(raw), z = L.b64(await L.sealJson(k, { ...body, m: sans(x, 'pw') })), out = { lk: await L.wrapIn(raw, pw, B.lk.s), o: await L.wrapKey(S.b, raw), z }; raw.fill(0); return out;
}
const unshut = async (o, raw) => L.openJson(await L.key(raw), L.unb64(o.z)), peel = async o => o.lk && S.b ? unshut(o, await L.unwrapKey(S.b, o.o)) : o;
const OPEN = new Map(), KNOWN = [];   // 이 창에서 비밀번호를 넣은 글 · 맞았던 비밀번호 (새로고침하면 비움)
const opened = async (p, o, pw) => { const b = await unshut(o, await L.unwrapIn(o.lk, pw)); OPEN.set(p.id, b.m || {}); BODY.set(p.f, Promise.resolve(b)); if (!KNOWN.includes(pw)) KNOWN.unshift(pw); return b; };
export const unlock = async (p, pw) => { const o = await body(p); return o.lk ? opened(p, o, pw) : o; };
export async function reopen() {   // 비밀번호 하나로 열리는 잠긴 사진은 같이 → 연 장수
    const l = db().posts.filter(p => p.ph && p.lk && !p.img); let n = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (l.length) { const o = await body(l.pop()).catch(() => null); if (o && !o.lk) n++; } })); return n;
}
export const lkText = () => db().site.lkt || LKT, LKT = '비밀번호를 넣으면 볼 수 있어요';
export const lockOf = id => ({ base: S.B && S.B.lk && S.B.lk.pw || '', pw: (extra(S.B, id) || {}).pw || '' });
export const lockPw = (pw, busy) => change(async (A, B, files, read) => {   // 기본 비밀번호 바꾸기 = 그걸 쓰는 글도 새 비밀번호로 다시 잠금
    const l = [...A.posts.map(p => [p, 0]), ...B.posts.map(p => [p, 1]), ...B.trash.map(x => [x.p, 1])].filter(([p]) => p.lk && !(extra(B, p.id) || {}).pw); if (!pw && l.length) throw halt('기본 비밀번호로 잠근 글이 ' + l.length + '개 있어서 지울 수 없어요');
    B.lk = { ...B.lk, pw }; for (const [p, own] of l) { const k = own ? S.b : S.a, b = await peel(await L.openJson(k, await must(read, at(own, p.f)))); files[at(own, p.f)] = null; p.f = L.name(); files[at(own, p.f)] = await L.sealJson(k, await shut(B, p, b)); }
}, busy);
const put = async (B, p, b, files) => { const own = !!p.hidden; p.f = L.name(); files[at(own, p.f)] = await L.sealJson(own ? S.b : S.a, p.lk ? await shut(B, p, b) : b); };
// 사진 갤러리에 올리기: o { board, sub, date, title, summary, tags, hidden, lock · pw(잠그기), pile(하나로 묶기), keep(메타데이터 남기기), cover(표지 번호), nb(새 메뉴) }
export async function photos(files, o, step) {
    if (o.lock && !o.pw && !lockOf('').base) throw noPw();
    const size = []; for (const f of files) { const b = await bitmap(f); size.push([b.width, b.height]); if (b.close) b.close(); }
    const refs = await upload(files, step, o.keep), al = o.pile && files.length > 1 ? uid() : '';
    await change(async (A, B, fs) => { if (o.nb && !B.boards.some(b => b.id === o.nb.id)) B.boards.push(o.nb); for (let i = refs.length; i--;) { const p = tidy({ id: uid(), n: ++B.seq, board: o.board, sub: o.sub, title: o.title || '', summary: o.summary, tags: (o.tags || []).slice(), date: o.date, img: refs[i], w: size[i][0], h: size[i][1], ph: 1, al, al1: al && i === (o.cover || 0) ? 1 : '', hidden: o.hidden ? 1 : '' }); if (o.lock && !o.hidden) { hideAway(B, p, o.pw || ''); await put(B, p, { b: '' }, fs); } (o.hidden ? B : A).posts.push(p); } });
}
// 이 사진이 들어간 글 (표지 먼저, 그다음 본문을 하나씩 열어 봄)
export async function where(ref) {
    const id = (REF.exec(ref) || [])[2], l = db().posts, hit = new Set(l.filter(p => ((p.img || '') + (p.ps || [])).includes(id))), q = l.filter(p => p.f && !p.ph && !hit.has(p));
    const look = async () => { while (q.length) { const p = q.shift(), o = await body(p).catch(() => null); if (o && JSON.stringify(o).includes(id)) hit.add(p); } }; await Promise.all(Array.from({ length: 6 }, look)); return l.filter(p => hit.has(p));
}
// 예시 글 · 메뉴 (smp 표시) 한꺼번에 넣기 · 지우기
export const samples = (boards, l, step) => change(async (A, B, files) => {
    for (const b of boards) { const x = B.boards.find(y => y.id === b.id); if (!x) { const at = b.id === 'profile' ? B.boards.findIndex(y => y.id === 'notice') + 1 : B.boards.length; B.boards.splice(at, 0, b); continue; } if (b.sub) x.sub = (x.sub || []).concat(b.sub.filter(y => !(x.sub || []).some(z => z.id === y.id)).map(y => ({ ...y, smp: 1 }))); }   // 있던 메뉴에는 없는 하위만 더함
    for (const x of l) { const p = tidy({ id: uid(), n: ++B.seq, ...x.p }); if (x.text) { p.f = L.name(); files[at(0, p.f)] = await L.sealJson(S.a, { b: x.text, html: x.html ? 1 : 0, ...(x.talk ? { talk: 1 } : {}), ...(x.im ? { im: x.im } : {}) }); } A.posts.push(p); }
}, null, 1, step);
export const unsample = () => change((A, B, files) => {
    const out = (l, own, f = x => x) => l.filter(x => { const p = f(x); if (!p.smp) return true; if (p.f) files[at(own, p.f)] = null; return false; });
    A.posts = out(A.posts, 0); B.posts = out(B.posts, 1); B.trash = out(B.trash, 1, x => x.p); const left = A.posts.concat(B.posts);   // 직접 쓴 글이 있는 메뉴는 남김
    B.boards = B.boards.filter(b => { if (b.sub) { b.sub = b.sub.filter(y => { const keep = !(y.smp || b.smp) || left.some(p => p.board === b.id && p.sub === y.id); delete y.smp; return keep; }); if (!b.sub.length) delete b.sub; } if (!b.smp) return true; delete b.smp; return left.some(p => p.board === b.id); });
});
// Notice 의 Profile · Prompt 탭: 고친 것이 있으면 탭마다 그 파일 하나 (모두 봄) · saveTab(탭, 새것, 고치기 시작할 때 파일 이름)
export const tab = async k => { const b = await get(at(0, S.A.site[k])); if (!b) throw new Error('아직 준비되지 않았어요. 1~2분 뒤에 다시 열어 주세요.'); return L.openJson(S.a, b); };
export const saveTab = (k, d, was) => change(async (A, B, files) => { const o = B.site[k] || ''; if (o !== (was || '')) throw Object.assign(halt('그 사이에 다른 곳에서 고친 것이 있어요. 저장을 한 번 더 누르면 지금 쓴 글로 덮어써요.'), { now: o }); if (o) files[at(0, o)] = null; B.site[k] = L.name(); files[at(0, B.site[k])] = await L.sealJson(S.a, d); });
// 여러 글 · 사진 한꺼번에: 목록 줄 고치기(빈 값 = 지움) · 지우기 · 공개 바꾸기
export const patch = (ids, o, key) => quick((A, B) => { for (const p of A.posts.concat(B.posts)) if (ids.includes(p.id)) {
    const v = { ...(typeof o === 'function' ? o(p) : o) }, x = p.lk && extra(B, p.id); if (x) { for (const k of LKX) if (k in v) { x[k] = v[k]; delete v[k]; } tidy(x); } tidy(Object.assign(p, v));   // 잠긴 글의 소개 · 꾸민 곳은 방문자 목록에 안 나가게
} }, key);
// 스레드 한 줄 올리기 (본문 파일 없이 목록 줄에 바로)
export const note = o => { const id = uid(); quick((A, B) => { const p = tidy({ ...o, id, n: ++B.seq }); (p.hidden ? B : A).posts.push(p); }); return id; };
export const remove = (ids, busy) => change(async (A, B, files, read) => { for (const id of ids) { const a = pull(A.posts, id), p = a || pull(B.posts, id); if (!p) continue; await move(p, !a, true, files, read); B.trash.unshift({ p, d: Date.now(), o: a ? 1 : 0 }); } }, busy);
export const who = (ids, k, pw, busy) => change(async (A, B, files, read) => { for (const id of ids) {   // k: pub 모두 · lock 비밀번호 · own 나만 (pw 비움 = 기본 비밀번호)
    const wa = pull(A.posts, id), p0 = wa || pull(B.posts, id); if (!p0) continue; const x = extra(B, id), f = p0.f && at(!wa, p0.f), b = f ? await peel(await L.openJson(wa ? S.a : S.b, await must(read, f))) : { b: '' }; if (f) files[f] = null;
    const p = sans({ ...p0, ...sans(x, 'pw') }, 'lk', 'f', 'at', 'hidden'); if (x) delete B.lk.x[id]; delete b.m; if (k === 'own') p.hidden = 1; if (k === 'lock') hideAway(B, p, pw || '');
    if (!p.ph && !p.th || p.lk) await put(B, p, b, files); (p.hidden ? B : A).posts.push(p);
} }, busy);
export const restore = id => change(async (A, B, files, read) => { const i = B.trash.findIndex(x => x.p.id === id); if (i < 0) return; const x = B.trash.splice(i, 1)[0]; if (!B.boards.some(b => b.id === x.p.board)) { B.boards.push({ id: x.p.board, name: x.p.board }); if (x.p.bo) x.p.hidden = 1; }   // 숨겨 둔 카테고리째 지웠던 글은 나만 보게
    if (x.o) await move(x.p, true, false, files, read); (x.o ? A : B).posts.push(x.p); });
const dump = (B, files, is) => { B.trash = B.trash.filter(x => { if (!is(x)) return true; if (x.p.f) files[at(1, x.p.f)] = null; if (B.lk && B.lk.x) delete B.lk.x[x.p.id]; return false; }); };
export const purge = ids => change((A, B, files) => dump(B, files, x => ids.includes(x.p.id)));
// 열 때 한 번: 시간이 된 예약 글 공개 · 30일 지난 휴지통 비우기
export async function due() {
    const B = S.B; if (!canWrite() || !B) return false; const old = x => Date.now() - x.d > 2592e6, now = p => !p.hidden && p.at && !later(p);
    if (!B.posts.some(now) && !B.trash.some(old) && !S.A.posts.some(p => guard(B, p)[0])) return false;
    await change(async (A, B, files, read) => { for (const p of B.posts.filter(now)) { pull(B.posts, p.id); delete p.at; await move(p, true, false, files, read); A.posts.push(p); } dump(B, files, old); }, null, 0); return true;
}

/* ---------- 보기 ---------- */
const order = (a, b) => (b.pin || 0) - (a.pin || 0) || (a.date < b.date ? 1 : a.date > b.date ? -1 : b.n - a.n);
export const db = () => { const B = S.B; const C = B ? [] : [...S.C.values()], op = (x, id) => { const c = !B && S.C.get(id); return c ? { ...sans(x, 'lc'), ...c.b } : x; };
    return { site: B ? B.site : S.A.site, boards: B ? B.boards : S.A.boards.map(b => { const x = op(b, b.id); return x.sub ? { ...x, sub: x.sub.map(s => op(s, b.id + '/' + s.id)) } : x; }), posts: S.A.posts.concat(B ? B.posts : C.flatMap(c => c.posts)).map(p => named(whole(p, B))).sort(order) }; };
// 스레드는 제목이 없어서 첫 줄을 제목처럼 (보일 때만 · 저장은 안 함)
export const named = p => { if (!p.th) return p; const l = (p.tx || '').trim().split('\n'); return { ...p, title: p.lk && p.tx == null && !p.ps ? '잠긴 글' : (l[0].slice(0, 60) || (p.ps ? '사진' : '스레드')), x: l.join(' ').slice(l[0].slice(0, 60).length).trim().slice(0, 110), ...(p.ps ? { img: p.ps[0] } : {}) }; };
const BODY = new Map();
export async function body(p) { const o = await bodyAt(p); if (o.lk) for (const pw of KNOWN) try { return await opened(p, o, pw); } catch (e) {} return o; }
function bodyAt(p) {
    const own = !S.A.posts.some(x => x.id === p.id), c = own && !S.B && [...S.C.values()].find(x => x.posts.some(y => y.id === p.id));   // c = 비밀번호로 연 카테고리
    if (!BODY.has(p.f)) { const j = (async () => { const f = at(own && !c, p.f), b = await get(f); if (!b) throw new Error('본문이 아직 준비되지 않았어요. 1~2분 뒤에 다시 열어 주세요.'); return peel(await L.openJson(c ? c.k : own ? S.b : S.a, b)); })(); BODY.set(p.f, j); j.catch(() => BODY.delete(p.f)); }
    return BODY.get(p.f);
}

/* ---------- 사진: 새로 그려서 메타데이터 버리기 (keep = 사용자가 끄면 원본 바이트 그대로 · 작은 그림은 늘 새로) → 한 장마다 새 열쇠로 잠가서 사진 저장소에 ---------- */
const NEWPIC = {}, URLS = new Map(), FULL = 900, REF = /^(?:pic|snd):(\d+)\/([0-9a-f]{20})\/([\w-]{43})$/;   // NEWPIC: 올렸지만 아직 목록에 안 적은 것
export const pics = () => [...new Set(Object.values(NEWPIC).reverse().concat(Object.values(S.B.pics).reverse()))];
export const bitmap = f => createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new Error('사진을 읽지 못했어요'); });
/* 그림 파일에서 그림 아닌 칸을 전부 뺌 (브라우저가 새로 적은 것까지) · JPG = APP · 주석 / PNG = 그림에 꼭 필요한 칸만 남김 */
const pure = b => {
    const out = [], v = new DataView(b.buffer, b.byteOffset, b.length); let i = 2, n = 0;
    if (b[0] === 0x89) { out.push(b.subarray(0, 8)); for (i = 8; i + 12 <= b.length; i += n) { n = v.getUint32(i) + 12; if (/^(IHDR|PLTE|tRNS|IDAT|IEND)$/.test(String.fromCharCode(...b.subarray(i + 4, i + 8)))) out.push(b.subarray(i, i + n)); } }
    else if (b[0] === 0xff && b[1] === 0xd8) { out.push(b.subarray(0, 2)); while (i + 4 <= b.length && b[i] === 0xff && b[i + 1] !== 0xda) { n = v.getUint16(i + 2) + 2; if (!(b[i + 1] > 0xe0 && b[i + 1] <= 0xef && b[i + 1] !== 0xee || b[i + 1] === 0xfe)) out.push(b.subarray(i, i + n)); i += n; } out.push(b.subarray(i)); }
    else return b;
    const z = new Uint8Array(out.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of out) { z.set(x, p); p += x.length; } return z;
};
async function draw(bmp, max, q) {
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
    const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, c.width, c.height); const im = g.getImageData(0, 0, c.width, c.height), px = im.data; let clear = false; for (let i = 3; i < px.length; i += 4) if (px[i] < 250) { clear = true; break; }
    if (clear) { for (let i = 0; i < px.length; i += 4) { const a = px[i + 3]; px[i + 3] = a > 249 ? 255 : a & 252; if (px[i + 3]) { px[i] |= 1; px[i + 1] |= 1; px[i + 2] |= 1; } else px[i] = px[i + 1] = px[i + 2] = 0; } g.putImageData(im, 0, 0); }   // 투명도 · 색의 끝자리에 숨긴 AI 정보 지우기 (NovelAI · 눈에는 안 보이는 차이)
    if (!clear) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
    const b = await new Promise(ok => c.toBlob(ok, clear ? 'image/png' : 'image/jpeg', q)); if (!b) throw new Error('사진을 읽지 못했어요'); return pure(new Uint8Array(await b.arrayBuffer()));
}
let IMGS;   // [{ n, mb }] 번호 순
async function places() {
    if (!IMGS) { const l = []; for (let n = 1; ; n++) { const r = await R.api(REPO + '-img-' + n, '', { miss: 1 }); if (!r) break; l.push({ n, mb: r.size / 1024 }); } IMGS = l; }
    const ok = IMGS.filter(x => x.mb < FULL && !x.no).reverse(); if (!ok.length) throw new Error('사진을 넣을 저장소가 없어요. 글쓰기 토큰에 새 사진 저장소를 더해 주세요.'); return ok;
}
async function store(files, step) {   // { 경로: 잠근 바이트 } → 넣은 저장소
    let done; for (const pl of await places()) {   // 새 저장소가 토큰에 아직 없으면 앞 저장소에 (900MB 전까지)
        try { await R.commit(REPO + '-img-' + pl.n, async () => files, null, step); done = pl; break; }
        catch (e) { if (!e.deny && e.status !== 404) throw e; pl.no = 1; }
    }
    if (!done) throw new Error('글쓰기 토큰에 사진 저장소 권한이 없어요');
    for (const k in files) done.mb += files[k].length / 1048576; return done;
}
// 홈 화면 아이콘 (이것만 누구나 볼 수 있는 파일)
export async function icon(f) {
    const m = await bitmap(f), c = document.createElement('canvas'), g = c.getContext('2d'), z = Math.min(m.width, m.height); c.width = c.height = 512;
    g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); g.drawImage(m, (m.width - z) / 2, (m.height - z) / 2, z, z, 0, 0, 512, 512); const b = new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/png'))).arrayBuffer());
    await R.commit(REPO, async () => ({ 'icon.png': pure(b) })); const v = Date.now(); quick((A, B) => { B.site.icon = v; }, 0); return URL.createObjectURL(new Blob([b], { type: 'image/png' }));
}
export async function sound(f, step) {
    if (f.size > 40 * 1048576) throw new Error('40MB 보다 작은 노래만 올릴 수 있어요');
    const raw = L.rand(32), id = L.name(), b = new Uint8Array(await f.arrayBuffer()), done = await store({ ['m/' + id + EXT]: await L.seal(await L.key(raw), b) }, step);
    return 'snd:' + done.n + '/' + id + '/' + L.b64url(raw);
}
const KIND = b => { const s = (i, n) => String.fromCharCode(...b.subarray(i, i + n)); return b[0] === 0x89 ? 'png' : b[0] === 0xff && b[1] === 0xd8 ? 'jpeg' : s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP' ? 'webp' : s(0, 3) === 'GIF' ? 'gif' : s(4, 4) === 'ftyp' && /^avi[fs]/.test(s(8, 4)) ? 'avif' : ''; };
export async function upload(files, step, keep) {   // step(몇 번째, 모두, 0~1)
    const out = [], put = [], n = files.length, tell = f => { if (step) step(Math.max(1, Math.ceil(f * n - 1e-6)), n, f); }; let i = 0;
    for (const f of files) {
        tell(.3 * i++ / n);
        const src = new Uint8Array(await f.arrayBuffer()), sum = L.b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', src))).slice(0, 24) + (keep ? '.o' : KIND(src) === 'jpeg' ? '' : '.c'), had = NEWPIC[sum] || S.B.pics[sum] || put.find(x => x.sum === sum);
        if (had) { out.push(had); continue; }   // 같은 사진은 예전 것 그대로
        const bmp = await bitmap(f);
        if (keep && !KIND(src)) throw new Error('이 사진 형식은 메타데이터를 남길 수 없어요. JPG · PNG 로 바꾸거나, 메타데이터 지우기를 켜고 올려 주세요.');
        if (keep && src.length > 40 * 1048576) throw new Error('원본 그대로는 40MB 보다 작은 사진만 올릴 수 있어요');
        const raw = L.rand(32), k = await L.key(raw), big = keep ? src : await draw(bmp, 4096, .97), small = await draw(bmp, 720, .82); if (bmp.close) bmp.close();
        const x = { sum, id: L.name(), key: L.b64url(raw), big, p: await L.seal(k, big), t: await L.seal(k, small) }; put.push(x); out.push(x);
    }
    if (put.length) {
        const o = {}; for (const x of put) { o['p/' + x.id + EXT] = x.p; o['t/' + x.id + EXT] = x.t; } const done = await store(o, f => tell(.3 + .7 * f));
        for (const x of put) { x.ref = 'pic:' + done.n + '/' + x.id + '/' + x.key; NEWPIC[x.sum] = x.ref; const u = Promise.resolve(url(x.big)); URLS.set(x.ref, u); URLS.set(x.ref + 't', u); }
    }
    return out.map(x => x.ref || x);
}
const BLOBS = new Map(); export const blobOf = u => BLOBS.get(u);   // 기기에 저장할 때: 올린 그대로
const url = (b, t) => { const o = new Blob([b], { type: t || 'image/' + (KIND(b) || 'jpeg') }), u = URL.createObjectURL(o); BLOBS.set(u, o); return u; };
export function pic(ref, small) {   // → 화면에서 푼 주소 · art:<이름> = 모양 묶음에 든 그림
    if (/^art:/.test(ref)) { const k = ref.slice(4); if (!URLS.has(ref)) { const j = ART[k] ? artUrl(ART[k]) : Promise.reject(new Error('사진을 찾지 못했어요')); URLS.set(ref, j); j.catch(() => URLS.delete(ref)); } return URLS.get(ref); }
    const id = ref + (small ? 't' : ''); if (!REF.test(ref || '')) return Promise.resolve('');
    if (!URLS.has(id)) { const j = (async () => { const o = await lift(ref, small); return url(o, ref[0] === 's' ? songType(o) : ''); })(); URLS.set(id, j); j.catch(() => URLS.delete(id)); }
    return URLS.get(id);
}
const songType = b => b[4] === 0x66 ? 'audio/mp4' : 'audio/mpeg';
async function lift(ref, small, no) {   // 잠긴 사진 · 노래 받아서 풀기 → 바이트
    const m = REF.exec(ref), snd = ref[0] === 's', repo = REPO + '-img-' + m[1], p = (snd ? 'm/' : small ? 't/' : 'p/') + m[2] + EXT, old = p.slice(0, -EXT.length);   // old = 이름에 .webp 가 없던 때 올린 것
    const b = await kept(repo + '/' + p, async () => { let er; for (const q of [p, old]) { const v = await R.pub(repo, q, 1).catch(e => { er = e; return null; }) || (R.hasToken() ? await R.read(repo, q) : null); if (v) return v; } if (er && !R.hasToken()) throw er; throw new Error((snd ? '노래를' : '사진을') + ' 찾지 못했어요'); }, no);
    return L.open(await L.key(L.unb64(m[3])), b);
}
// 백업(backup.js)이 쓰는 것: 사진 · 노래 → { b 바이트, x 확장자 } (기기에 따로 안 쌓음) · 지금 저장소에 있는 목록 전부
export const bytesOf = async ref => { const b = /^art:/.test(ref) ? await art(ART[ref.slice(4)]) : await lift(ref, 0, 1); return { b, x: ref[0] === 's' ? songType(b) === 'audio/mp4' ? 'm4a' : 'mp3' : (KIND(b) || 'jpeg').replace('jpeg', 'jpg') }; };
export const hasArt = k => !!ART[k];
export async function everything() {
    await flush(); const [a, b] = await Promise.all([net(at(0, 'index')), net(at(1, 'index'))]); if (!a || !b) throw new Error('글 목록을 찾지 못했어요');
    const A = await L.openJson(S.a, a), B = await L.openJson(S.b, b), has = async (own, f) => { const x = await net(at(own, f)); if (!x) throw new Error('본문을 받지 못했어요'); return peel(await L.openJson(own ? S.b : S.a, x)); }; A.posts = A.posts.map(p => whole(p, B)); B.posts = B.posts.map(p => whole(p, B)); B.trash = B.trash.map(x => ({ ...x, p: whole(x.p, B) }));
    return { A, B, read: (own, f) => has(own, f).catch(() => has(own, f)) };
}

/* 백업 되살리기: o { posts: [{ p, body }], boards, site, tabs: { duo, prm }, all } · all = 백업 때 내용으로 (뒤에 새로 쓴 글은 안 건드림) · 아니면 없는 것만 더함 */
export const alias = (sum, ref) => { NEWPIC[sum] = ref; }, placeOf = ref => { const m = REF.exec(ref); return m ? m[1] + '/' + m[2] : ''; };
export async function stored() {   // 아는 사진 · 노래 중에 저장소에 정말 남아 있는 것: 자리 → ref · 없어진 것은 목록에서 빼서 다시 올리게
    await flush(); const l = [...pics(), ...(S.B.site.songs || []).map(x => x.f)].filter(placeOf), there = new Set();
    for (const n of new Set(l.map(r => REF.exec(r)[1]))) { const t = await R.api(REPO + '-img-' + n, '/git/trees/main?recursive=1', { miss: 1 }).catch(e => { if (e.status === 409) return null; throw e; }); for (const x of t && t.tree || []) { const m = /^[pm]\/([0-9a-f]{20})/.exec(x.path); if (m) there.add(n + '/' + m[1]); } }
    for (const o of [S.B.pics, NEWPIC]) for (const k in o) if (!there.has(placeOf(o[k]))) delete o[k];
    return new Map(l.filter(r => there.has(placeOf(r))).map(r => [placeOf(r), r]));
}
export const refill = (o, step) => change(async (A, B, files) => {
    const sub = (a, b, k = 'id') => a.concat(b.filter(y => !a.some(z => z[k] === y[k]))); let n = 0, hid = 0;
    const bs = o.boards.map(b => { const x = B.boards.find(y => y.id === b.id), c = clone(!x || o.all ? b : x), l = x ? sub(c.sub || [], (o.all ? x : b).sub || []) : c.sub; if (l && l.length) c.sub = l; return c; }), rest = B.boards.filter(x => !o.boards.some(b => b.id === x.id)); B.boards = o.all ? bs.concat(rest) : sub(B.boards.map(x => bs.find(b => b.id === x.id) || x), bs);
    const was = B.site, site = sans(clone(o.site), ...TABS, 'icon'); B.site = o.all ? { ...was, ...site } : { ...was }; for (const [k, i] of [['songs', 'f'], ['lists', 'id']]) { const l = sub((o.all ? site : was)[k] || [], (o.all ? was : site)[k] || [], i); if (l.length) B.site[k] = l; }
    for (const k of TABS) if (o.tabs[k]) { if (was[k]) files[at(0, was[k])] = null; B.site[k] = L.name(); files[at(0, B.site[k])] = await L.sealJson(S.a, o.tabs[k]); }
    for (const { p: q, body: b } of o.posts) {
        const wa = A.posts.find(x => x.id === q.id), had = wa || B.posts.find(x => x.id === q.id); if (had && !o.all) continue; const oldX = extra(B, q.id);
        if (had) { pull(wa ? A.posts : B.posts, q.id); if (had.f) files[at(!wa, had.f)] = null; } dump(B, files, x => x.p.id === q.id);
        const lk = q.lk, p = sans(clone(q), 'own', 'lk', 'gone', 'was', 'body', 'lost', 'f'), all = A.posts.concat(B.posts, B.trash.map(x => x.p)); if (had) p.n = had.n; else if (!p.n || all.some(x => x.n === p.n)) p.n = ++B.seq; B.seq = Math.max(B.seq, p.n);
        const pw = oldX && oldX.pw || '', can = lk && !p.hidden && (pw || B.lk && B.lk.pw); if (lk && !can && !p.hidden) { p.hidden = 1; hid++; }   // 비밀번호를 모르면 나만 보게
        const mine = !!(p.hidden || later(p)); if (can) hideAway(B, p, pw); if (b || can) { p.f = L.name(); files[at(mine, p.f)] = await L.sealJson(mine ? S.b : S.a, can ? await shut(B, p, b || { b: '' }) : b); }
        (mine ? B : A).posts.push(tidy(p)); n++;
    }
    for (const b of B.boards) for (const [x, id] of [[b, b.id], ...(b.sub || []).map(s => [s, b.id + '/' + s.id])]) if (x.v === 'lock' && !((B.lk || {}).pw || (((B.lk || {}).b || {})[id] || {}).pw)) { x.v = 'own'; o.shut = (o.shut || 0) + 1; }   // 비밀번호를 모르는 잠금 카테고리도 나만 보게
    o.n = n; o.hid = hid;
}, null, 1, step);

/* 임시 저장: 주인 열쇠로 잠가서 이 기기에만 */
export const draft = { get: async k => { const b = await L.dev.get('d:' + k); return b ? L.openJson(S.b, b) : null; }, set: async (k, v) => L.dev.set('d:' + k, await L.sealJson(S.b, v)), del: k => L.dev.del('d:' + k).catch(() => {}), list: async () => { const l = []; for (const k of await L.dev.keys()) if (/^d:/.test(k)) { const v = await draft.get(k.slice(2)).catch(() => null); if (v) l.push([k.slice(2), v]); } return l.sort((a, b) => b[1].at - a[1].at); } };
