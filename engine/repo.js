/* GitHub 저장: 여러 파일을 커밋 하나로 · 다른 기기와 겹치면 최신을 다시 읽고 다시 · 강제로 덮지 않음
   잠근 파일만 받음 (data/ 와 사진 저장소에 안 잠긴 것을 주면 멈춤) */
import { OWNER, REPO } from './config.js?v=20';
import { b64, unb64, sealed } from './lock.js?v=20';
const API = 'https://api.github.com/repos/' + OWNER + '/', RAW = 'https://raw.githubusercontent.com/' + OWNER + '/', wait = ms => new Promise(r => setTimeout(r, ms));
let token = ''; const line = {};
export const setToken = t => { token = t || ''; }, hasToken = () => !!token;

async function net(url, o) {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), o && o.body ? 3e5 : 6e4);
    try { return await fetch(url, Object.assign({ cache: 'no-store', signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }, o)); }
    catch (e) { throw Object.assign(new Error(ac.signal.aborted ? 'GitHub 에서 답이 안 와요' : '인터넷 연결을 확인해 주세요'), { net: 1 }); } finally { clearTimeout(tm); }
}
export async function api(repo, path, o) {
    o = o || {}; const t = o.token || token;
    for (let n = 0; ; n++) {
        const r = await net(API + repo + path, { method: o.method || 'GET', body: o.body && JSON.stringify(o.body), headers: Object.assign({ Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, t ? { Authorization: 'Bearer ' + t } : {}) });
        if (r.ok) return r.status === 204 ? null : r.json();
        if (r.status === 404 && o.miss) return null;
        const msg = await r.json().then(j => j.message || '', () => '');
        if ((r.status === 429 || r.status === 403 && /rate limit/i.test(msg)) && n < 4) { const s = +r.headers.get('retry-after') || 20 * (n + 1); if (o.busy) o.busy(s); await wait(s * 1000); continue; }
        throw Object.assign(new Error(r.status === 401 ? '글쓰기 토큰이 만료됐거나 틀려요. 관리에서 새로 넣어 주세요.' : r.status === 403 && /not accessible by personal/i.test(msg) ? '글쓰기 토큰에 ' + repo + ' 권한이 없어요' : 'GitHub 저장 오류 (' + r.status + ')'), { status: r.status, deny: r.status === 403 });
    }
}
const enc = p => p.split('/').map(encodeURIComponent).join('/');
// GitHub 의 contents 는 잠긴 짧은 파일을 옛 글자 파일로 잘못 보고 내용을 바꿔서 줄 때가 있음 → 지문(sha)이 맞을 때만 쓰고, 아니면 바이트 그대로 주는 blobs 에서 받음
const same = async (b, sha) => { const h = new TextEncoder().encode('blob ' + b.length + '\0'), x = new Uint8Array(h.length + b.length); x.set(h); x.set(b, h.length); return [...new Uint8Array(await crypto.subtle.digest('SHA-1', x))].map(v => v.toString(16).padStart(2, '0')).join('') === sha; };
export async function read(repo, path, ref) {
    const j = await api(repo, '/contents/' + enc(path) + '?ref=' + (ref || 'main') + '&t=' + Date.now(), { miss: 1 }); if (!j) return null;
    let b = j.encoding === 'base64' && unb64(j.content.replace(/\s/g, '')); if (b && await same(b, j.sha)) return b;
    b = unb64((await api(repo, '/git/blobs/' + j.sha)).content.replace(/\s/g, '')); if (await same(b, j.sha)) return b;
    throw Object.assign(new Error('파일이 깨져서 왔어요. 잠시 뒤에 다시 해 주세요.'), { net: 1 });
}
// 토큰 없이 읽기: 사이트 → 원본 주소 · 없으면 null
const gunzip = async b => b[0] === 0x1f && b[1] === 0x8b ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b;   // 아이폰: 압축된 채로 넘겨줄 때가 있음
export async function pub(repo, path, keep) {
    const at = repo === REPO ? new URL('../' + path, import.meta.url).href : 'https://' + OWNER + '.github.io/' + repo + '/' + path; let miss = 0;
    for (const u of [at, RAW + repo + '/main/' + path]) {
        const r = await net(keep ? u : u + '?t=' + Date.now(), keep ? { cache: 'default' } : {}).catch(() => null);
        if (r && r.ok) try { const b = await gunzip(new Uint8Array(await r.arrayBuffer())); if (path === 'site.json' || sealed(b)) return b; } catch (e) { console.warn(e); }   // 깨져서 온 것이면 다음 주소로
        if (r && r.status === 404) miss++;
    }
    if (miss) return null; throw Object.assign(new Error('인터넷 연결을 확인해 주세요'), { net: 1 });
}

/* commit(저장소, build(읽기) → { 경로: 바이트 | null(지움) }) → { parent, sha } — 빈 것이면 아무것도 안 함 */
const again = e => e.net || e.status === 409 || e.status === 422 || e.status >= 500;
export function commit(repo, build, busy) {
    const job = (line[repo] || Promise.resolve()).then(async () => {
        if (!token) throw new Error('이 기기에 글쓰기 토큰이 없어요');
        for (let n = 0; ; n++) {
            try {
                const head = (await api(repo, '/git/ref/heads/main', { busy })).object.sha, base = (await api(repo, '/git/commits/' + head, { busy })).tree.sha;
                const files = await build(p => read(repo, p, head)), ps = Object.keys(files); if (!ps.length) return;
                for (const p of ps) if (files[p] && (repo !== REPO || p.startsWith('data/')) && !sealed(files[p])) throw Object.assign(new Error('잠기지 않은 파일이라 저장하지 않았어요'), { stay: 1 });
                const tree = []; for (const p of ps) tree.push({ path: p, mode: '100644', type: 'blob', sha: files[p] ? (await api(repo, '/git/blobs', { method: 'POST', body: { content: b64(files[p]), encoding: 'base64' }, busy })).sha : null });
                const t = (await api(repo, '/git/trees', { method: 'POST', body: { base_tree: base, tree }, busy })).sha;
                const who = { name: REPO, email: OWNER + '@users.noreply.github.com', date: new Date().toISOString().slice(0, 19) + 'Z' };   // 계정 메일이 공개 기록에 안 남게
                const c = (await api(repo, '/git/commits', { method: 'POST', body: { message: 'update', tree: t, parents: [head], author: who, committer: who }, busy })).sha;
                try { await api(repo, '/git/refs/heads/main', { method: 'PATCH', body: { sha: c, force: false }, busy }); }
                catch (e) { const now = e.net || e.status >= 500 ? await api(repo, '/git/ref/heads/main').catch(() => null) : null; if (!now || now.object.sha !== c) throw e; }   // 답만 못 받은 것
                return { parent: head, sha: c };
            } catch (e) { if (e.stay || !again(e) || n >= 4) throw e; await wait(600 * (n + 1) + Math.random() * 400); }
        }
    });
    line[repo] = job.catch(() => {}); return job;
}
