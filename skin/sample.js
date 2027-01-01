/* 예시 넣기 · 지우기 (Setting → Blog): Notice · Log · Story · Gallery · 목록 모양마다 하위 하나 + 글이나 사진 3개 · 전부 smp 표시가 있어서 한 번에 빠짐 */
import { card } from '../engine/card.js?v=105';
import { plain } from '../engine/bub.js?v=105';
import { pict, sending, ymd } from './kit.js?v=105';
const day = n => ymd(new Date(Date.now() - n * 864e5));
// [제목, 태그, 사진 번호(-1 없음), 글]
const T = {
    web: ['log', 'web', 'Webzine', [
        ['창을 여는 순서', ['아침'], 0, '창은 늘 왼쪽부터 열었다. 이유를 물으면 해가 그쪽에서 먼저 든다고 했다.\n\n커튼을 묶고, 화병의 물을 갈고, 어제 접어 둔 신문을 치우는 데까지 십 분. 그 십 분 동안은 아무도 말을 걸지 않았다.\n\n---\n\n"오늘은 조금 늦었네요."\n\n"해가 늦었습니다."\n\n==대답이 너무 단정해서 웃고 말았다.== 정말로 해가 늦은 날이었다.'],
        ['유자 껍질을 말리는 동안', ['부엌'], 1, '껍질은 얇게 저며 채반에 널었다. 반나절이면 모서리부터 말려 올라간다.\n\n> 서두르면 색이 죽고, 잊으면 향이 죽는다.\n\n쪽지에는 그렇게만 적혀 있었다. 나머지는 손이 기억하는 일이라고.\n\n+++ 만드는 법\n\n- 유자 세 개를 소금으로 문질러 씻는다\n- 껍질만 얇게 저민다\n- 바람이 드는 곳에 반나절 둔다\n\n+++'],
        ['답장을 미루는 사람', ['편지', '아침'], -1, '편지는 사흘째 책상 위에 있었다. 봉투의 모서리가 조금씩 둥글어졌다.\n\n무슨 말을 써도 늦은 답장이 될 것이었다. 그래서 첫 줄에 **늦었습니다**, 하고 적었다. 그다음은 의외로 쉬웠다.']]],
    list: ['log', 'list', 'List', [
        ['얼그레이는 삼 분', ['부엌'], -1, '주석 통을 열면 뚜껑 안쪽부터 향이 난다. 잎은 두 스푼, 물은 조금 식혀서.'],
        ['갈색 가방 정리', [], -1, '서류를 꺼냈더니 바닥에서 작년 영수증과 레몬 사탕이 나왔다.'],
        ['십이월에 쓴 글들', [], -1, '한 달 동안 쓴 글을 모았다. 다시 읽어 보니 비가 온 날이 많았다.']]],
    thumb: ['log', 'thumb', 'Thumb', [
        ['들꽃을 꺾지 않는 산책', ['산책'], 2, '손을 뻗었다가 거두었다. 그 자리에 있을 때 제일 하얬다.\n\n돌아오는 길에는 신발에 풀씨가 붙어 있었다. 떼어 내지 않고 그대로 두었다.'],
        ['얇은 커튼', ['아침'], 3, '바람이 불 때마다 방의 크기가 달라졌다.\n\n커튼이 부풀면 작아지고, 가라앉으면 다시 넓어졌다.'],
        ['비어 있는 의자', ['산책'], 4, '아무도 앉지 않은 의자를 오래 보았다. 곧 누가 올 것 같은 모양으로 놓여 있었다.']]],
    side: ['log', 'photo', 'Photo', [
        ['찻잔을 데우는 이유', ['부엌'], 1, '빈 잔에 뜨거운 물을 먼저 붓는다. 잔이 따뜻해지면 버린다.\n\n버리는 물이 아깝지 않으냐고 물었더니, 첫 모금을 지키는 값이라고 했다.'],
        ['만년필과 잉크 얼룩', ['편지'], 0, '검지 옆에 늘 파란 얼룩이 있었다. 씻어도 이틀은 남았다.\n\n[나: 오늘도 썼어요?]\n\n[상대: 조금요.]\n\n[상대: 세 장을 조금이라고 할 수 있다면요.]'],
        ['열쇠가 두 개인 문', [], 4, '하나는 여는 열쇠, 하나는 잠그는 열쇠라고 했다. 모양은 똑같았다.']]],
    days: ['log', 'days', 'Days', [
        ['눈이 올 듯 말 듯', ['일기'], -1, '하루 종일 하늘이 낮았다. 저녁에는 수프를 끓였다.'],
        ['단추를 새로 단 날', ['일기'], -1, '실 색이 조금 달랐다. 아무도 모를 테지만 나는 안다.'],
        ['아무 일도 없던 화요일', ['일기'], -1, '좋은 날이었다. 정말 아무 일도 없었다.']]],
    long: ['story', 'long', 'Long', [
        ['하얀 손수건 1', ['연재'], 2, '손수건 한쪽에 데이지가 있었다. 실이 조금 풀려 있어서, 누가 직접 놓은 것인 줄 알았다.\n\n"버리는 겁니까?"\n\n"아니요. 말리는 겁니다."'],
        ['하얀 손수건 2', ['연재'], 3, '커튼을 걷지 않아도 밖이 환하다는 것쯤은 알 수 있었다.\n\n==손수건은 아직 마르지 않았다.=='],
        ['하얀 손수건 3', ['연재'], -1, '돌려주러 갔을 때 문은 열려 있었다. 닫는 것을 잊은 게 아니라, 닫지 않기로 한 것이었다.']]],
    short: ['story', 'short', 'Short', [
        ['유자 쿠키가 식는 동안', ['단편'], 1, '오븐을 끄고 나면 방 안에 남는 것은 유자 냄새와, 아직 아무도 손대지 않은 곰 다섯 마리였다.'],
        ['황동 명찰', ['단편'], -1, '이름은 닳아서 첫 글자만 읽혔다. 그래도 버리지 않은 이유를 물으면 그는 늘 다른 대답을 했다.'],
        ['금촉 만년필을 길들이는 중', ['단편'], -1, '처음 며칠은 종이를 긁는 소리가 난다. 그러다 어느 날부터 소리가 사라진다.']]],
    notice: ['notice', '', '', [
        ['이곳에 대하여', [], -1, '글과 사진을 모아 두는 곳이에요. 천천히 채워 나갈게요.'],
        ['글을 퍼 가지 말아 주세요', [], -1, '주소만 나눠 주세요.'],
        ['글을 읽는 방법', [], -1, '글 제목 아래의 작은 아이콘을 누르면 글꼴과 크기, 줄 간격을 바꿀 수 있어요.\n\n바꾼 모양은 보고 있는 기기에만 남아요.']]]
};
const G = { wall: 'Wall', title: 'Title', grid: 'Grid', frame: 'Frame', large: 'Large', slide: 'Slide' }, PIC = [['창가', 0], ['흰 들꽃', 2], ['얇은 커튼', 3], ['오후의 빛', 1], ['빈 의자', 4], ['들판 끝', 5], ['창 아래', 6], ['꽃이 많은 쪽', 7], ['데이지', 8], ['커튼 사이', 9], ['볕이 드는 벽', 10], ['열어 둔 창', 11]];
// 배경 사진에서 열두 군데를 잘라 씀: [어느 것, x, y, 너비, 높이] (0~1)
const CUT = [['win-w', .22, .05, .5, .9], ['win-w', .5, .1, .46, .55], ['daisy', 0, .1, .62, .9], ['curtain', 0, 0, 1, .8], ['bench', .05, 0, .9, 1], ['daisy', .35, .2, .65, .5], ['win-w', 0, .45, .36, .55], ['win-w', .66, .4, .34, .6], ['daisy', .1, .5, .5, .5], ['curtain', .1, .35, .8, .65], ['bench', .4, .05, .6, .55], ['win-w', .05, 0, .3, .5]];
export const has = db => db.boards.some(b => b.smp || (b.sub || []).some(s => s.smp)) || db.posts.some(p => p.smp);
export async function put(X, PK, step) {
    const files = []; for (const [k, x, y, w, h] of CUT) { const m = await pict(await X.D.artUrl(PK.img[k])), c = document.createElement('canvas'), W = m.naturalWidth, H = m.naturalHeight; c.width = W * w | 0; c.height = H * h | 0; c.getContext('2d').drawImage(m, W * x, H * y, W * w, H * h, 0, 0, c.width, c.height); files.push({ f: new File([await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9))], 's.jpg', { type: 'image/jpeg' }), w: c.width, h: c.height }); }
    const pic = await X.D.upload(files.map(x => x.f), (i, n, f) => step(sending(i, n), f * .7)), have = X.view().boards, boards = [], posts = []; let n = 0, g = 0;
    // 같은 이름의 메뉴가 이미 있으면 그 안에 넣음 (글 메뉴 ↔ 사진 메뉴가 다르면 옆에 새로)
    const board = (id, name, st, gal) => { const x = have.find(b => b.id === id), i = x && (x.k === 'gal') !== !!gal ? 'ex-' + id : id; let b = boards.find(y => y.id === i); if (!b) boards.push(b = { id: i, name, st, smp: 1, ...(gal ? { k: 'gal' } : {}), ...(id === 'notice' ? {} : { sub: [] }) }); return b; };
    const NAME = { notice: ['Notice', 'list'], log: ['Log', 'web'], story: ['Story', 'web'] }; for (const k of ['notice', 'log', 'story']) board(k, ...NAME[k]);
    for (const k in T) { const [bi, si, sn, l] = T[k], b = board(bi, ...NAME[bi]); if (si) b.sub.push({ id: si, name: sn, ...(bi === 'log' && k !== 'web' ? { st: k } : {}) }); l.forEach(([title, tags, i, b1], j) => { posts.push({ text: i >= 0 ? `![](${pic[i]})\n\n${b1}` : b1, p: { board: b.id, sub: si, title, tags, date: day(k === 'days' ? j * 17 : n++), img: i >= 0 ? pic[i] : '', ai: i >= 0 ? 1 : 0, x: X.words(b1, {}), smp: 1 } }); }); }
    for (const k in G) { const b = board('gallery', 'Gallery', 'wall', 1); b.sub.push({ id: k, name: G[k], ...(k === 'wall' ? {} : { st: k }) }); for (let j = 0; j < 3; j++) { const [title, i] = PIC[(g + j) % 12]; posts.push({ p: { board: b.id, sub: k, title, date: day(j), img: pic[i], w: files[i].w, h: files[i].h, ph: 1, smp: 1 } }); } g += 3; }
    for (const t of await talks(X, PK)) posts.push(t); if (PK.talk) board('log').sub.push(TALK);
    const bu = await bubs(X, PK, have, files[2].f); boards.push(...bu.boards); posts.push(...bu.posts);
    await X.D.samples(boards, posts, f => step('글 넣는 중', .7 + f * .3));
}
// 캐릭터 대사 글 (모양 묶음 안에 잠겨 있음) · Setting → Character 에서 이것만 넣을 수도 있음
const TALK = { id: 'talk', name: 'Talk' };
const talks = async (X, PK) => PK.talk ? (await X.D.artJson(PK.talk)).map((x, i) => ({ text: x.b, talk: 1, p: { board: 'log', sub: TALK.id, title: x.t, tags: x.g, date: day(i), x: X.words(x.b, { talk: 1 }), smp: 1 } })) : [];
export async function putTalk(X, PK, step) { await X.D.samples([{ id: 'log', name: 'Log', st: 'web', smp: 1, sub: [{ ...TALK, smp: 1 }] }], await talks(X, PK), step); }
// 스레드 · 채팅 예시 (모양 묶음 안에 잠겨 있음) · 이것만 넣을 수도 있음 · 그 종류의 메뉴가 이미 있으면 그 안에
const bubs = async (X, PK, have, f) => {
    if (!PK.bub) return { boards: [], posts: [] }; const d = await X.D.artJson(PK.bub), at = (k, id, name) => have.find(b => b.k === k) || { id: have.some(b => b.id === id) ? 'ex-' + id : id, name, k, smp: 1 }, th = at('th', 'thread', 'Thread'), im = at('im', 'chat', 'Chat'), key = Date.now().toString(36), posts = []; let n = 0;
    const tm = m => { const t = new Date(Date.now() - m * 6e4); return { date: ymd(t), tm: String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') }; }, l = d.th, pic = l.some(x => x.pic) ? (await X.D.upload([f]))[0] : '';
    l.forEach((x, i) => { const id = 'e' + key + n++, m = (l.length - i) * 300; posts.push({ p: { id, board: th.id, th: 1, by: x.by, tx: x.tx, ...(x.pic ? { ps: [pic] } : {}), ...tm(m), smp: 1 } }); (x.r || []).forEach((y, j) => posts.push({ p: { id: 'e' + key + n++, board: th.id, th: 1, by: y.by, tx: y.tx, up: id, ...tm(m - 7 * (j + 1)), smp: 1 } })); });
    d.im.forEach((x, i) => { const o = { me: x.me, ms: x.ms }, b = plain(o); posts.push({ text: b, im: o, p: { board: im.id, im: 1, title: x.t, date: day(i), x: x.ms.filter(m => m.t).map(m => m.t.split('\n')[0]).join(' ').slice(0, 160), smp: 1 } }); });
    return { boards: [th, im].filter(b => b.smp && !have.includes(b)), posts };
};
export async function putBub(X, PK, step) {
    step('준비하는 중', .05); const m = await pict(await X.D.artUrl(PK.img.daisy)), c = document.createElement('canvas'); c.width = m.naturalWidth * .62 | 0; c.height = m.naturalHeight * .9 | 0; c.getContext('2d').drawImage(m, 0, -m.naturalHeight * .1); const r = await bubs(X, PK, X.view().boards, new File([await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9))], 's.jpg', { type: 'image/jpeg' }));
    await X.D.samples(r.boards, r.posts, f => step('글 넣는 중', .5 + f * .5)); return (r.boards[0] || X.view().boards.find(b => b.k === 'th')).id;
}
// 받은 소개 글(모양 묶음 안에 잠겨 있음)을 HTML 메뉴로 · 예시가 아니라 진짜 글
export async function prof2(X, PK, step) {
    const l = await X.D.artJson(PK.prof), files = []; step('준비하는 중', .05); for (const x of l) files.push(new File([await X.D.art(PK.img[x.p])], 'p.webp', { type: 'image/webp' }));
    const ref = await X.D.upload(files, (i, n, f) => step(sending(i, n), f * .7)), have = X.view().boards; let id = 'profile'; for (let n = 1; have.some(b => b.id === id && b.k !== 'htm'); n++) id = 'profile-' + n;
    await X.D.samples([{ id, name: 'Profile', k: 'htm' }], l.map((x, i) => { const h = x.h.replace('IMG', ref[i]); return { text: h, html: 1, p: { board: id, title: x.t, tags: x.g, date: day(0), img: ref[i], ai: 1, cd: card(h), x: X.words(h, { html: 1 }) } }; }).reverse(), f => step('글 넣는 중', .7 + f * .3));
}
