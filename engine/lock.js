/* 잠금 도구: AES-GCM 256 · 비밀번호 → PBKDF2-SHA256 100만 번
   잠근 파일 = "WENC" + 판 번호(1 그대로 · 2 줄여서) + iv 12바이트 + 암호문
   열쇠와 토큰은 이 기기 IndexedDB 에만 (열쇠는 꺼낼 수 없는 모양 · 토큰은 주인 열쇠로 잠가서) */
const C = crypto.subtle, te = new TextEncoder(), td = new TextDecoder(), HEAD = [0x57, 0x45, 0x4E, 0x43], ITER = 1e6;
export const rand = n => crypto.getRandomValues(new Uint8Array(n));
export const name = () => [...rand(10)].map(x => x.toString(16).padStart(2, '0')).join('');
export function b64(u) { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
export const b64url = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unb64(s) { s = String(s).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(s + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0)); }
const cat = (...l) => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };

export const key = raw => C.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function enc(k, b) { const iv = rand(12); return cat(iv, new Uint8Array(await C.encrypt({ name: 'AES-GCM', iv }, k, b))); }
const dec = async (k, b) => new Uint8Array(await C.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k, b.subarray(12)));
const pipe = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate'))).arrayBuffer());

export const sealed = b => b.length > 33 && HEAD.every((x, i) => b[i] === x) && (b[4] === 1 || b[4] === 2);
export const seal = async (k, bytes) => cat(HEAD, [1], await enc(k, bytes));
export async function open(k, b) {
    if (!sealed(b)) throw new Error('잠긴 파일이 아니에요');   // 안 잠긴 것은 읽지도 않음
    const o = await dec(k, b.subarray(5)); return b[4] === 2 ? pipe(o, DecompressionStream) : o;
}
export async function sealJson(k, v) { const b = te.encode(JSON.stringify(v)); return window.CompressionStream ? cat(HEAD, [2], await enc(k, await pipe(b, CompressionStream))) : seal(k, b); }
export const text = b => td.decode(b), json = b => JSON.parse(td.decode(b)), openJson = async (k, b) => json(await open(k, b));

/* 비밀번호로 열쇠 감싸기 · 풀기 (틀리면 오류) */
async function kek(pw, salt, iter) {
    const base = await C.importKey('raw', te.encode(String(pw).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return C.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function wrap(raw, pw) { const salt = rand(16); return { i: ITER, s: b64(salt), w: b64(await enc(await kek(pw, salt, ITER), raw)) }; }
export const unwrap = async (o, pw) => dec(await kek(pw, unb64(o.s), o.i), unb64(o.w));
// 잠긴 글 · 사진: 같은 비밀번호로 여럿을 잠그고 열 때 한 번만 계산하게 (소금 하나를 같이 씀 · 계산한 것은 이 창 메모리에만)
const KEK = new Map(), same = (pw, s, i) => { const k = JSON.stringify([pw, s, i]); if (!KEK.has(k)) KEK.set(k, kek(pw, unb64(s), i)); return KEK.get(k); };
export const wrapIn = async (raw, pw, s) => ({ i: ITER, s, w: b64(await enc(await same(pw, s, ITER), raw)) }), unwrapIn = async (o, pw) => dec(await same(pw, o.s, o.i), unb64(o.w));
export const wrapKey = async (k, raw) => b64(await enc(k, raw));
export const unwrapKey = (k, s) => dec(k, unb64(s));

/* 이 기기 보관함 */
let db; const box = () => db = db || new Promise((ok, no) => { const r = indexedDB.open('arthur', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; no(r.error); }; });
const soon = p => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('이 기기 보관함이 답을 안 해요')), 3000); })]).finally(() => clearTimeout(t)); };   // 아이폰: 가끔 답이 아예 안 옴
async function tx(mode, fn, again) {
    try { const d = await soon(box()); return await new Promise((ok, no) => { const t = d.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); }
    catch (e) { db = null; if (again === 2) throw e; await new Promise(r => setTimeout(r, 250)); return tx(mode, fn, (again || 0) + 1); }   // 아이폰: 오래 뒤에 있다 오면 연결이 끊겨 있음
}
export const dev = { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)), del: k => tx('readwrite', s => s.delete(k)), keys: () => tx('readonly', s => s.getAllKeys()) };
