/* 예시 넣기 · 지우기 (Setting → Blog): 목록 모양마다 메뉴 하나 + 글이나 사진 3개 · 전부 smp 표시가 있어서 한 번에 빠짐 · 커밋은 사진 하나 + 글 하나 */
const day = n => { const d = new Date(Date.now() - n * 864e5), z = x => ('0' + x).slice(-2); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
// [제목, 태그, 사진 번호(-1 없음), 글]
const T = {
    web: ['Webzine', [
        ['창을 여는 순서', ['아침'], 0, '창은 늘 왼쪽부터 열었다. 이유를 물으면 해가 그쪽에서 먼저 든다고 했다.\n\n커튼을 묶고, 화병의 물을 갈고, 어제 접어 둔 신문을 치우는 데까지 십 분. 그 십 분 동안은 아무도 말을 걸지 않았다.\n\n---\n\n"오늘은 조금 늦었네요."\n\n"해가 늦었습니다."\n\n==대답이 너무 단정해서 웃고 말았다.== 정말로 해가 늦은 날이었다.'],
        ['유자 껍질을 말리는 동안', ['부엌'], 1, '껍질은 얇게 저며 채반에 널었다. 반나절이면 모서리부터 말려 올라간다.\n\n> 서두르면 색이 죽고, 잊으면 향이 죽는다.\n\n쪽지에는 그렇게만 적혀 있었다. 나머지는 손이 기억하는 일이라고.\n\n+++ 만드는 법\n\n- 유자 세 개를 소금으로 문질러 씻는다\n- 껍질만 얇게 저민다\n- 바람이 드는 곳에 반나절 둔다\n\n+++'],
        ['답장을 미루는 사람', ['편지', '아침'], -1, '편지는 사흘째 책상 위에 있었다. 봉투의 모서리가 조금씩 둥글어졌다.\n\n무슨 말을 써도 늦은 답장이 될 것이었다. 그래서 첫 줄에 **늦었습니다**, 하고 적었다. 그다음은 의외로 쉬웠다.']]],
    list: ['List', [
        ['블로그를 열었어요', ['공지'], -1, '천천히 채워 나갈게요. 편하게 둘러보고 가세요.'],
        ['글을 읽는 방법', ['공지'], -1, '글 제목 아래의 작은 아이콘을 누르면 글꼴과 크기, 줄 간격을 바꿀 수 있어요.\n\n바꾼 모양은 보고 있는 기기에만 남아요.'],
        ['십이월에 쓴 글들', [], -1, '한 달 동안 쓴 글을 모았다. 다시 읽어 보니 비가 온 날이 많았다.']]],
    thumb: ['Thumbnail', [
        ['들꽃을 꺾지 않는 산책', ['산책'], 2, '손을 뻗었다가 거두었다. 그 자리에 있을 때 제일 하얬다.\n\n돌아오는 길에는 신발에 풀씨가 붙어 있었다. 떼어 내지 않고 그대로 두었다.'],
        ['얇은 커튼', ['아침'], 3, '바람이 불 때마다 방의 크기가 달라졌다.\n\n커튼이 부풀면 작아지고, 가라앉으면 다시 넓어졌다.'],
        ['비어 있는 의자', ['산책'], 4, '아무도 앉지 않은 의자를 오래 보았다. 곧 누가 올 것 같은 모양으로 놓여 있었다.']]],
    side: ['Side', [
        ['찻잔을 데우는 이유', ['부엌'], 1, '빈 잔에 뜨거운 물을 먼저 붓는다. 잔이 따뜻해지면 버린다.\n\n버리는 물이 아깝지 않으냐고 물었더니, 첫 모금을 지키는 값이라고 했다.'],
        ['만년필과 잉크 얼룩', ['편지'], 0, '검지 옆에 늘 파란 얼룩이 있었다. 씻어도 이틀은 남았다.\n\n[나: 오늘도 썼어요?]\n\n[상대: 조금요.]\n\n[상대: 세 장을 조금이라고 할 수 있다면요.]'],
        ['열쇠가 두 개인 문', [], 4, '하나는 여는 열쇠, 하나는 잠그는 열쇠라고 했다. 모양은 똑같았다.']]],
    days: ['Days', [
        ['눈이 올 듯 말 듯', ['일기'], -1, '하루 종일 하늘이 낮았다. 저녁에는 수프를 끓였다.'],
        ['단추를 새로 단 날', ['일기'], -1, '실 색이 조금 달랐다. 아무도 모를 테지만 나는 안다.'],
        ['아무 일도 없던 화요일', ['일기'], -1, '좋은 날이었다. 정말 아무 일도 없었다.']]]
};
const G = { wall: 'Wall', title: 'Title', grid: 'Grid', frame: 'Frame', large: 'Large', slide: 'Slide' }, PIC = [['창가', 0], ['흰 들꽃', 2], ['얇은 커튼', 3], ['오후의 빛', 1], ['빈 의자', 4], ['들판 끝', 5]];
// 배경 사진에서 여섯 군데를 잘라 씀: [어느 것, x, y, 너비, 높이] (0~1)
const CUT = [['win-w', .22, .05, .5, .9], ['win-w', .5, .1, .46, .55], ['daisy', 0, .1, .62, .9], ['curtain', 0, 0, 1, .8], ['bench', .05, 0, .9, 1], ['daisy', .35, .2, .65, .5]];
export const has = db => db.boards.some(b => b.smp) || db.posts.some(p => p.smp);
export async function put(X, PK, step) {
    const files = []; for (const [k, x, y, w, h] of CUT) { const m = new Image(); m.src = await X.D.artUrl(PK.img[k]); await m.decode(); const c = document.createElement('canvas'), W = m.naturalWidth, H = m.naturalHeight; c.width = W * w | 0; c.height = H * h | 0; c.getContext('2d').drawImage(m, W * x, H * y, W * w, H * h, 0, 0, c.width, c.height); files.push({ f: new File([await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9))], 's.jpg', { type: 'image/jpeg' }), w: c.width, h: c.height }); }
    const pic = await X.D.upload(files.map(x => x.f), step), used = X.view().boards.map(b => b.id), id = k => { let i = 'ex-' + k; while (used.includes(i)) i += 'x'; return i; }, boards = [], posts = []; let n = 0;
    for (const k in T) { const [name, l] = T[k], b = { id: id(k), name, st: k, smp: 1, ...(k === 'web' ? { tg: 1, sub: [{ id: 'long', name: 'Long' }, { id: 'short', name: 'Short' }] } : k === 'list' ? { nt: '예시로 넣은 메뉴예요. Setting 에서 한 번에 지울 수 있어요.' } : {}) }; boards.push(b); l.forEach(([title, tags, i, b1], j) => { posts.push({ text: i >= 0 ? `![](${pic[i]})\n\n${b1}` : b1, p: { board: b.id, sub: k === 'web' ? ['long', 'short', 'short'][j] : '', title, tags, date: day(k === 'days' ? j * 17 : n++), img: i >= 0 ? pic[i] : '', ai: i >= 0 ? 1 : 0, x: X.words(b1, {}), smp: 1 } }); }); }
    let g = 0; for (const k in G) { const b = { id: id(k), name: G[k], k: 'gal', st: k, smp: 1 }; boards.push(b); for (let j = 0; j < 3; j++) { const [title, i] = PIC[(g + j) % 6]; posts.push({ p: { board: b.id, title, date: day(j), img: pic[i], w: files[i].w, h: files[i].h, ph: 1, smp: 1 } }); } g += 2; }
    await X.D.samples(boards, posts);
}
