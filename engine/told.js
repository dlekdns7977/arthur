/* 되돌리기 기록 하나가 무엇이었는지 짧은 말로: told(전, 후) = 형광펜 · 글 고치기 … (전 · 후 = data.js cut() 글자) */
const MK = { b: '굵게', i: '기울임', u: '밑줄', s: '취소선', hl: '형광펜', fg: '글자색' };
const SITE = { title: '블로그 이름', named: '블로그 이름', sub: '소개', look: '디자인', view: '보기 설정', viewIm: 'Chat 보기 설정', viewTh: 'Thread 보기 설정', songs: '노래 목록', lists: '노래 목록', bgm: '음악 설정', icon: '아이콘', rec: 'Home 글 고르기', lki: '잠긴 글 대표 사진', lkt: '잠긴 글 문구', bnr: '배너', cast: '캐릭터 설정', wr: '글쓰기 기본 설정', qoff: '오른쪽 위 메뉴', stks: '스티커', face: '얼굴 모양', duo: 'Profile', prm: 'Prompt' };
const POST = [['mk', 0], ['hr', '하트'], ['pin', '고정'], ['v', '보기 설정'], ['board', '카테고리 옮기기'], ['sub', '카테고리 옮기기'], ['f', '글 고치기'], ['title', '글 고치기'], ['own', '공개 설정'], ['lk', '공개 설정'], ['tx', '글 고치기'], ['ps', '글 고치기'], ['by', '글 고치기'], ['tags', '태그'], ['date', '날짜'], ['img', '대표 사진'], ['al', '사진 묶음'], ['al1', '사진 묶음']];
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y), cutTo = t => { const a = [...String(t || '')]; return a.length > 14 ? a.slice(0, 14).join('') + '…' : a.join(''); };
const rows = ([, , A, B, , lk]) => new Map([...A.map(p => [p, 0]), ...B.map(p => [p, 1])].map(([p, own]) => [p.id, { ...p, own, mk: p.mk || lk.x && lk.x[p.id] && lk.x[p.id].mk || [] }]));
function marks(x, y) {
    const key = m => JSON.stringify(m), X = new Set(x.map(key)), Y = new Set(y.map(key)), add = y.filter(m => !X.has(key(m))), del = x.filter(m => !Y.has(key(m))), l = add.length ? add : del;
    return [...new Set(l.map(m => MK[String(m.k).split(':')[0]] || '꾸미기'))].join(' · ') + (add.length ? '' : ' 지우기');
}
export function told(from, to) {
    const a = JSON.parse(from), b = JSON.parse(to), P = rows(a), Q = rows(b), kind = p => p.ph ? '사진' : '글', many = (l, w) => l.length > 1 ? `${kind(l[0])} ${l.length}개 ${w}` : `${kind(l[0])} ${w}` + (l[0].title ? ` 「${cutTo(l[0].title)}」` : '');
    const add = [...Q.values()].filter(p => !P.has(p.id)), del = [...P.values()].filter(p => !Q.has(p.id));
    if (add.length) return many(add, a[4].some(x => x.p.id === add[0].id) ? '되살리기' : '올리기');
    if (del.length) return many(del, '지우기');
    const wd = l => l.map(x => [x.id, x.off, x.v, (x.sub || []).map(s => [s.id, s.off, s.v])]); if (a[1].length === b[1].length && !same(wd(a[1]), wd(b[1]))) return '카테고리 공개 설정';
    for (const [k, t] of POST) { const l = [...Q.values()].filter(p => !same(P.get(p.id)[k], p[k])); if (l.length) return k === 'mk' ? marks(P.get(l[0].id).mk, l[0].mk) : t + (l.length > 1 ? ` ${l.length}개` : ''); }
    if (!same(a[1], b[1])) { const n = b[1].length - a[1].length; return n > 0 ? '카테고리 추가' : n < 0 ? '카테고리 지우기' : '카테고리 설정'; }
    for (const k in { ...a[0], ...b[0] }) if (!same(a[0][k], b[0][k])) return SITE[k] || '설정';
    return same(a[4], b[4]) ? '설정' : '휴지통';
}
