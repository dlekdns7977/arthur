/* 가짜 GitHub + 가짜 기기 (run.js · more.js 가 같이 씀 · 진짜 저장소와 토큰은 안 씀) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const ROOT = path.join(__dirname, '../..'), O = 'dlekdns7977', SITE = `https://${O}.github.io/arthur/`, SHOT = process.argv[2], TK = 'github_pat_' + 'A'.repeat(60), PW = 'correct horse 7 battery', VP = 'visitor pass 2468', SECRET = '아무도몰라야하는문장';
const PACK = /'(\w+)'/.exec(fs.readFileSync(ROOT + '/skin/pack.js', 'utf8'))[1], SKIN = process.env.SKIN || path.join(ROOT, '../arthur-skin'); if (!fs.existsSync(SKIN + '/key')) { console.log('모양 원본 폴더가 필요해요 (SKIN=폴더)'); process.exit(1); }
const SK = Buffer.from(fs.readFileSync(SKIN + '/key', 'utf8'), 'base64');
const seal = (k, b) => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', k, iv); return Buffer.concat([Buffer.from('WENC\x01'), iv, c.update(b), c.final(), c.getAuthTag()]); };
const G = {}; let n = 0; const F = { clash: 0, noNew: 0, yt: [], still: 0, slow: 0 }; const id = () => (++n).toString(16).padStart(40, '0');
const repo = (r, size) => { const c = id(); G[r] = { size: size || 0, blobs: {}, trees: { t0: {} }, commits: { [c]: { tree: 't0' } }, head: c, log: [] }; }; repo('arthur'); repo('arthur-img-1');
const now = r => G[r].trees[G[r].commits[G[r].head].tree], blob = (r, p) => { const s = now(r)[p]; return s ? G[r].blobs[s] : null; };
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
let bad = 0; const ok = (c, t) => { console.log((c ? '  ok  ' : ' FAIL ') + t); if (!c) bad++; };
const SHA = b => b.sha1 || (b.sha1 = crypto.createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex'));
function gh(q, u) {
    const J = (s, b) => ({ status: s, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(b) }), m = /^\/repos\/[^/]+\/([^/]+)(.*)$/.exec(u.pathname), r = m[1], g = G[r], p = m[2], au = q.headers().authorization, w = q.method() !== 'GET', d = w ? q.postDataJSON() : 0;
    if (au && au !== 'Bearer ' + TK) return J(401, {}); if (!g) return J(404, {}); if (w && (!au || r === F.noNew)) return J(403, { message: 'Resource not accessible by personal access token' });
    if (p === '') return J(200, { size: g.size });
    if (p.startsWith('/contents/')) { const s = g.trees[(g.commits[u.searchParams.get('ref')] || g.commits[g.head]).tree][decodeURIComponent(p.slice(10))]; if (!s) return J(404, {}); let b = g.blobs[s]; if (b.length < 4000 && b.subarray(0, 4).toString() === 'WENC') b = Buffer.from(Buffer.from(b.subarray(0, b.length & ~1)).swap16().toString('utf16le')); if (/raw/.test(q.headers().accept)) return { status: 200, headers: { 'access-control-allow-origin': '*' }, body: b }; return J(200, b.length > 1e6 ? { sha: SHA(g.blobs[s]), content: '', encoding: 'none' } : { sha: SHA(g.blobs[s]), content: b.toString('base64').replace(/.{60}/g, '$&\n'), encoding: 'base64' }); }   // 진짜 GitHub 처럼: 짧은 잠긴 파일은 글자로 잘못 알고 내용을 바꿔서 줌
    if (p.startsWith('/git/blobs/')) { const b = Object.values(g.blobs).find(x => SHA(x) === p.slice(11)); return b ? J(200, { content: b.toString('base64').replace(/.{60}/g, '$&\n'), encoding: 'base64' }) : J(404, {}); }
    if (p === '/git/ref/heads/main') return J(200, { object: { sha: g.head } }); if (p.startsWith('/git/commits/')) return J(200, { tree: { sha: g.commits[p.slice(13)].tree } });
    if (p === '/git/blobs') { const s = id(); g.blobs[s] = Buffer.from(d.content, d.encoding === 'base64' ? 'base64' : 'utf8'); return J(201, { sha: s }); }
    if (p.startsWith('/git/trees/')) return J(200, { tree: Object.keys(now(r)).map(path => ({ path, type: 'blob' })) });
    if (p === '/git/trees') { const s = id(), t = { ...g.trees[d.base_tree] }; for (const x of d.tree) x.sha ? t[x.path] = x.sha : delete t[x.path]; g.trees[s] = t; return J(201, { sha: s }); }
    if (p === '/git/commits') { const s = id(); g.commits[s] = { ...d, parent: d.parents[0] }; g.log.push(d); return J(201, { sha: s }); }
    if (p === '/git/refs/heads/main') { if (F.clash) { F.clash--; const s = id(); g.commits[s] = { tree: g.commits[g.head].tree, parent: g.head }; g.head = s; } if (d.force || g.commits[d.sha].parent !== g.head) return J(422, {}); g.head = d.sha; return J(200, {}); }
    return J(404, {});
}
// 가짜 유튜브 재생 화면 (진짜와 같은 신호 · STILL 1 = 두 번째 누를 때 켜짐 · 2 = 영상을 직접 눌러야 켜짐)
const TUBE = `<meta charset=utf-8><body style="background:#456;margin:0"><script>const q = new URLSearchParams(location.search), list = q.get('list'), P = list ? ['listvideo01', 'listvideo02', 'dQw4w9WgXcQ'] : null; let id = P ? P[0] : location.pathname.split('/').pop(), st = 5, t = 0, on = 0, tries = 0, touched = !STILL;
const T = { dQw4w9WgXcQ: '첫 영상', M7lc1UVf_VE: '둘째 영상' }, say = (event, info) => on && parent.postMessage(JSON.stringify({ event, info }), '*'), info = () => ({ playerState: st, currentTime: t, duration: 200, playlist: P, videoData: { video_id: id, author: '', title: id[0] === 'X' ? '' : T[id] || '영상 ' + id, errorCode: id[0] === 'X' ? 'auth' : null } }), go = () => { if (id[0] === 'X') return say('onError', 150); if (!touched && !(STILL === 1 && ++tries > 2)) return; touched = 1; st = 1; say('infoDelivery', info()); };
setInterval(() => { if (st === 1) { t += .5; if (t >= 200) { st = 0; } say('infoDelivery', info()); } }, 100); onclick = () => { touched = 1; go(); };
onmessage = e => { const d = JSON.parse(e.data); if (d.event === 'listening') { on = 1; say('initialDelivery', info()); say('onReady', null); if (q.get('autoplay')) go(); return; } const a = d.args || []; if (d.func === 'playVideo') go(); if (d.func === 'pauseVideo') { st = 2; say('infoDelivery', info()); } if (d.func === 'loadVideoById') { id = a[0]; t = 0; st = -1; say('infoDelivery', info()); go(); } if (d.func === 'seekTo') t = a[0]; };</script>`;
let br; const errs = [], out = []; process.on('exit', c => { if (c) console.log(errs.slice(0, 5).join('\n')); });
    async function device(o) {
        br = br || await chromium.launch(); const c = await br.newContext({ viewport: { width: 390, height: 800 }, ...o }), pg = await c.newPage(); pg.setDefaultTimeout(8000);
        if (!SHOT) await c.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => f.name === 'tick' ? setTimeout(() => r(f), 400) : r(f); const g = () => { const c = new CSSStyleSheet(); c.replaceSync('*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'); document.adoptedStyleSheets = [c]; }; g(); });   // 꽃잎은 드문드문 그리고 유리 흐림은 끔 (스크린샷을 찍을 때는 그대로 · 시험과 상관없는데 여러 개를 같이 돌리면 이 그림 때문에 다 느려졌음)
        await c.route('**/*', rt => {
            const q = rt.request(), u = new URL(q.url()); if (u.hostname === 'api.github.com') return q.method() === 'OPTIONS' ? rt.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } }) : (async () => { if (F.slow && q.method() === 'POST' && u.pathname.endsWith('/git/blobs')) await new Promise(r => setTimeout(r, F.slow)); return rt.fulfill(gh(q, u)); })();
            const h = { 'access-control-allow-origin': '*' };
            if (u.hostname === O + '.github.io') { const [, r, ...f] = u.pathname.split('/'), p = f.join('/') || 'index.html', b = G[r] && blob(r, p); if (b) return rt.fulfill({ status: 200, body: r === 'arthur' ? b : zlib.gzipSync(b), headers: h });   /* 사진 저장소 · 모양 묶음 = 압축된 채로 (아이폰) */ if (r === 'arthur' && p.startsWith('data/skin/')) return rt.fulfill({ status: 200, body: zlib.gzipSync(fs.readFileSync(path.join(ROOT, p))) }); const file = path.join(ROOT, p); if (r === 'arthur' && fs.existsSync(file) && !p.startsWith('data/') && p !== 'site.json') return rt.fulfill({ status: 200, contentType: TYPE[path.extname(p)] || 'application/octet-stream', body: fs.readFileSync(file) }); return rt.fulfill({ status: 404, body: '' }); }
            if (u.hostname === 'www.youtube-nocookie.com') { F.yt.push(q.url()); return rt.fulfill({ contentType: 'text/html', body: TUBE.replace(/STILL/g, F.still) }); }
            if (u.hostname === 'raw.githubusercontent.com') return rt.fulfill({ status: 404, headers: h, body: '' }); out.push(q.url()); rt.abort();
        });
        pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); }); return pg;
    }
// 모양 묶음 열쇠 넣기 (블로그를 만든 다음)
const dress = () => { const g = G.arthur, k = Buffer.from(JSON.parse(blob('arthur', 'site.json').toString()).a.k, 'base64'), s = id(), t = id(), c = id(); g.blobs[s] = seal(k, SK); g.trees[t] = { ...now('arthur'), 'data/a/skin': s }; g.commits[c] = { tree: t, parent: g.head }; g.head = c; };
const said = (pg, t) => pg.waitForFunction(t => document.querySelector('#say').textContent.includes(t), t, { timeout: 20000 });
const shot = async (pg, n) => { if (SHOT) { await pg.waitForTimeout(700); await pg.screenshot({ path: SHOT + '/' + n + '.png' }); } };
const end = async () => { ok(!out.length, '허용한 곳 말고 나간 요청 없음 ' + out.slice(0, 2)); ok(!errs.some(e => /image 'pic:/.test(e)), '잠긴 사진 주소를 그대로 열려고 하지 않음'); const real = errs.filter(e => !/Content Security Policy|violates/.test(e)); ok(!real.length, '화면 오류 없음 ' + real.slice(0, 3).join(' | ')); await br.close(); console.log(bad ? bad + '개 실패' : '전부 통과'); process.exit(bad ? 1 : 0); };
// 블로그 새로 만들기 (주인으로 들어온 채)
const born = async P => { const card = () => P.click('form.card button:not([type=button])'); await P.goto(SITE + '#login'); await P.waitForSelector('[name=tk]'); await P.fill('[name=tk]', TK); await card(); await P.waitForSelector('[name=a]'); await P.fill('[name=t]', '처음 이름'); await P.fill('[name=a]', PW); await P.fill('[name=b]', PW); await card(); await P.waitForSelector('[name=ok]'); await P.check('[name=ok]'); await card(); await P.waitForSelector('#main .hero'); dress(); };
module.exports = { born, SITE, SHOT, TK, PW, VP, SECRET, G, F, id, repo, now, blob, ok, device, dress, said, shot, end, errs };
