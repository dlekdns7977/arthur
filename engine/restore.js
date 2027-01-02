/* 백업 되살리기 (backup.js 가 만든 zip 하나 또는 나뉜 것 여러 개 · 주인 + 토큰 있는 기기만)
   빠진 글만 채우기 = 지금 없는 글만 더함 · 백업 때로 되돌리기 = 같은 글은 백업 내용으로 (그 뒤에 새로 쓴 글은 그대로)
   지금 있는 것을 지우지 않음 · 백업 때 휴지통에 있던 글은 안 넣음 · 사진은 저장소에 남아 있으면 다시 안 올림 · 커밋 하나라 되돌리기 됨 */
import * as D from './data.js?v=109';
import { pickFile, sending } from '../skin/kit.js?v=109';
const nfc = s => s.normalize('NFC'), TYPE = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', mp3: 'audio/mpeg', m4a: 'audio/mp4' }, REF = /^(?:pic:\d+\/[0-9a-f]{20}\/[\w-]{43}|art:[\w-]+)$/;

/* ---------- 압축 파일 읽기: 목록만 먼저, 내용은 쓸 때 (줄인 것도 읽음 = 다시 압축한 파일) ---------- */
async function unzip(file, into) {
    const view = async (a, b) => new DataView(await file.slice(a, b).arrayBuffer()), from = Math.max(0, file.size - 65557), t = await view(from, file.size); let e = t.byteLength - 22; while (e >= 0 && t.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('백업 파일이 아니거나 덜 받은 파일이에요');
    const at = t.getUint32(e + 16, true), v = await view(at, at + t.getUint32(e + 12, true));
    for (let p = 0; p + 46 <= v.byteLength && v.getUint32(p, true) === 0x02014b50;) {
        const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true), o = v.getUint32(p + 42, true), name = nfc(new TextDecoder().decode(new Uint8Array(v.buffer, p + 46, n))); p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
        if (/^__MACOSX\/|\/$/.test(name)) continue;
        into.set(name.slice(name.indexOf('/') + 1), async () => { const h = await view(o, o + 30), s = o + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = file.slice(s, s + size); if (how && how !== 8) throw new Error('읽을 수 없는 압축이에요'); return new Uint8Array(await (how ? new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))) : b).arrayBuffer()); });
    }
}
const sure = d => d && d.v === 1 && Array.isArray(d.posts) && Array.isArray(d.boards) && d.boards.every(b => /^[a-z][a-z0-9-]{0,30}$/.test(b.id)) && d.posts.every(p => /^[\w-]{1,40}$/.test(p.id));

/* ---------- 되살리기 ---------- */
let on = 0;
export async function restore(H) {
    if (on) return H.say('이미 되살리는 중이에요'); const files = await pickFile('.zip,application/zip', 1); if (!files.length) return;
    on = 1; try {
        H.say('백업을 읽는 중이에요', 1); const Z = new Map(); for (const f of files) await unzip(f, Z); const j = Z.get('자료.json'); let d; try { d = j && JSON.parse(new TextDecoder().decode(await j())); } catch (e) {}
        H.hush(); if (!sure(d)) throw new Error(files.length > 1 || !j ? '이 블로그에서 받은 백업을 찾지 못했어요. 여러 개로 나뉜 백업은 전부 같이 골라 주세요.' : '백업 내용을 읽지 못했어요');
        const now = D.db().posts, bin = D.S.B.trash.map(x => x.p.id), ok = d.posts.filter(p => !p.gone && !p.lost), less = ok.filter(p => !now.some(x => x.id === p.id) && !bin.includes(p.id));
        const how = await UI.ask({ title: '무엇을 되살릴까요?', msg: `${H.dayS(d.at.slice(0, 10))}에 받은 백업이에요. 글과 사진 ${ok.length}개가 들어 있어요. 그 뒤에 새로 쓴 글은 어느 쪽이든 그대로 있어요.`, choices: [...(less.length ? [['add', `없어진 것만 채우기 (${less.length}개)`]] : []), ['all', '백업 때로 되돌리기 (글 · 메뉴 · 설정)']] }); if (!how) return;
        const all = how === 'all', posts = all ? ok : less, want = { boards: all ? d.boards : d.boards.filter(b => posts.some(p => p.board === b.id)), site: { ...d.site }, tabs: {}, all }; if (!all) want.site = { songs: d.songs || [] };
        if (all) for (const k of ['duo', 'prm']) if (d.site[k] && d.tabs && d.tabs[k]) want.tabs[k] = d.tabs[k];   // 고친 적 있는 탭만
        want.posts = posts.map(({ body, ...p }) => { if (body) delete body.m; return { p, body }; });
        // 쓰는 사진 · 노래만 골라서: 있던 것은 그대로, 없는 것은 올림
        H.say('사진을 맞춰 보는 중이에요', 1); let s = JSON.stringify(want); const paths = [...Z.keys()].filter(p => /^(사진|음악)\//.test(p)), esc = p => JSON.stringify(p).slice(1, -1), map = {}, from = d.from || {};
        const look = paths.length && new RegExp(paths.map(esc).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'); const used = look ? [...new Set(s.match(look) || [])].map(x => JSON.parse('"' + x + '"')) : [];
        const have = await D.stored(), todo = []; for (const p of used) { const [o, sum] = (from[p] || '').split(' '); if (o.startsWith('art:') && D.hasArt(o.slice(4))) map[p] = o; else if (have.get(o)) map[p] = have.get(o); else todo.push([p, sum]); }
        let n = 0; const fileOf = async p => { const x = p.split('.').pop(); return new File([await Z.get(p)()], 'x.' + x, { type: TYPE[x] || '' }); }, step = f => H.say(sending(Math.min(todo.length, Math.ceil(n + f)), todo.length), 1, 0, (n + f) / todo.length);
        while (n < todo.length) {
            const l = []; for (const t of todo.slice(n, n + 8)) { if (/^음악/.test(t[0]) && l.length) break; l.push(t); if (/^음악/.test(t[0])) break; }
            const fs = await Promise.all(l.map(t => fileOf(t[0]))), refs = /^음악/.test(l[0][0]) ? [await D.sound(fs[0], step)] : await D.upload(fs, (i, m, f) => step(f * l.length), true); l.forEach(([p, sum], i) => { map[p] = refs[i]; if (sum) D.alias(sum, refs[i]); }); n += l.length;
        }
        if (look) s = s.replace(look, x => map[JSON.parse('"' + x + '"')]); const o = JSON.parse(s); for (const { p } of o.posts) { if (p.img && !REF.test(p.img)) delete p.img; if (p.ps) p.ps = p.ps.filter(r => REF.test(r)); } o.site.songs = (o.site.songs || []).filter(x => /^(snd|yt):/.test(x.f));
        H.say('되살리는 중이에요', 1, 0, 0); await D.refill(o, f => H.say('되살리는 중이에요', 1, 0, f)); H.sync(); const hid = o.hid ? ` · 비밀번호를 모르는 잠긴 글 ${o.hid}개는 비공개로 넣었어요` : o.shut ? ` · 잠금 카테고리 ${o.shut}개는 비밀번호를 몰라서 비공개로 뒀어요` : '';
        H.say((o.n ? o.n + '개를 되살렸어요' : '되살렸어요') + hid, 0, 1); return true;
    } finally { on = 0; }
}
