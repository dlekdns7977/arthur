/* 유튜브 재생 화면: 유튜브 코드는 안 부르고 재생 화면(iframe)과 신호만 주고받음 · 누르기 전에는 유튜브에 아무것도 안 보냄
   ids(글) = 주소에서 영상 · 재생목록 찾기 · tube(칸, 신호 받는 함수) = 재생기 · look(링크, 진행) = 제목 읽기 */
const HOST = 'https://www.youtube-nocookie.com', OK = /^[\w-]{11}$/;
export const isY = f => String(f || '').startsWith('yt:');
export const ids = t => { const v = [], l = []; for (const u of String(t || '').split(/\s+/)) { if (!/youtu/.test(u)) continue; const a = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/.exec(u), b = /[?&]list=([\w-]{12,60})/.exec(u); if (b && !(a && /^RD/.test(b[1]))) l.push(b[1]); else if (a && !v.includes(a[1])) v.push(a[1]); } return { v, l }; };
const frame = (box, path, on, mute) => {
    const f = document.createElement('iframe'); f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.referrerPolicy = 'strict-origin'; f.title = '유튜브 영상'; f.src = `${HOST}/embed/${path}${path.includes('?') ? '&' : '?'}enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}${mute ? '&mute=1' : ''}`;
    const send = o => { try { f.contentWindow.postMessage(JSON.stringify(o), HOST); } catch (e) {} }, hear = e => { if (e.source !== f.contentWindow || e.origin !== HOST) return; let d; try { d = JSON.parse(e.data); } catch (x) { return; } if (d) on(d.event, d.info); };
    addEventListener('message', hear); f.onload = () => send({ event: 'listening', id: 1, channel: 'widget' }); box.append(f);
    return { cmd: (func, ...args) => send({ event: 'command', func, args }), end: () => { removeEventListener('message', hear); f.remove(); } };
};
export const tube = (box, on) => {
    let p = null, id = '', ready = false, next = '', st = null; const s = { t: 0, len: 0 };
    const hear = (ev, i) => {
        if (ev === 'onReady') { ready = true; if (next) { const n = next; next = ''; p.cmd('loadVideoById', n); } else p.cmd('playVideo'); return; } if (ev === 'onError') return on('err', i);
        if (!i || typeof i !== 'object' || i.videoData && i.videoData.video_id !== id) return; if (i.duration) s.len = i.duration; if (i.currentTime != null) s.t = i.currentTime; if (i.playerState != null && i.playerState !== st) { st = i.playerState; on('st', st); } else if (i.currentTime != null) on('t');
    };
    return { s, get id() { return id; }, get ready() { return ready; }, play(n) { if (n === id && p) { if (ready) p.cmd('playVideo'); return; } id = n; st = null; s.t = s.len = 0; if (!p) p = frame(box, n + '?autoplay=1', hear); else if (ready) p.cmd('loadVideoById', n); else next = n; }, stop() { if (p) p.cmd('pauseVideo'); }, seek(t) { s.t = t; if (p) { p.cmd('seekTo', t, true); } }, end() { if (p) p.end(); p = null; id = next = ''; ready = false; } };
};
export const look = async (text, step) => {
    const { v, l } = ids(text), out = [], box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-600px;top:0;width:300px;height:200px;opacity:0;pointer-events:none'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
    const wait = (path, ok) => new Promise(done => { let p, t = setTimeout(() => done({ p }), 12000); p = frame(box, path, (ev, i) => { const r = i && typeof i === 'object' && i.videoData && ok(i); if (r) { clearTimeout(t); done({ p, r }); } }, 1); });
    try {
        for (const x of l) { const { p, r } = await wait('videoseries?list=' + x, i => (i.playlist || []).length && i.playlist); p.end(); for (const n of r || []) if (OK.test(n) && !v.includes(n)) v.push(n); }
        const todo = v.slice(0, 200); let at = 0;
        await Promise.all([0, 1, 2].map(async () => { while (at < todo.length) { const k = at++, { p, r } = await wait(todo[k], i => i.videoData.title ? { t: i.videoData.title, by: i.videoData.author } : i.videoData.errorCode && { no: 1 }); p.end(); out[k] = { f: 'yt:' + todo[k], ...(r || { t: '' }) }; if (step) step(out.filter(Boolean).length, todo.length); } }));
    } finally { box.remove(); }
    return { ok: out.filter(x => !x.no), no: out.filter(x => x.no).length, all: v.length };
};
