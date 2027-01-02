/* 글쓰기 · 글 수정 (화면 통째)
   - 원문은 늘 ta.value (글 기호 그대로 저장) · 보면서 쓰기 = write-live.js (E) · 마크다운으로 보기 = 글칸(ta)
   - Editor.open(id, core) — core: db() · today() · board() · imgUrl(사진) · mount(칸, 글, {chars, html}) · loadText(글) · upload(파일들, 진행, 원본 그대로) · pics() · publish(글, 본문) · draft { get, set, del, list } · first() 새 글의 처음 값 · back(id)
   - 임시 저장도 잠가서 이 기기에만 { t 제목, s 소개, b 본문, S 발행 설정, at, m 1 = 목록에 둔 것(열 때 안 물음) } · 새 글마다 하나 (n…) · 고치던 글은 글 id */
(function () {
    var NEXT = '', C = null, W = null, ENG = new URL('./', document.currentScript.src).href, OFF = null;   // OFF = 열려 있는 글쓰기 닫기
    var esc = Txt.esc;
    function $(s, el) { return (el || W).querySelector(s); }
    function $$(s, el) { return Array.prototype.slice.call((el || W).querySelectorAll(s)); }
    var I = {
        pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
        size: '<path d="M4 18 9 6l5 12M5.8 14h6.4"/><path d="M18 5v14M15.5 7.5 18 5l2.5 2.5M15.5 16.5 18 19l2.5-2.5"/>',
        down: '<path d="m7 10 5 5 5-5"/>',
        h: '<path d="M6 5v14M18 5v14M6 12h12"/>',
        quote: '<path d="M6 5v14"/><path d="M10 8h9M10 12h9M10 16h6"/>',
        list: '<circle cx="5" cy="7" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="17" r="1"/><path d="M9 7h11M9 12h11M9 17h11"/>',
        img: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
        play: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="m10 9 5 3-5 3z"/>',
        fold: '<path d="M7 4h10v16l-5-4-5 4z"/>',
        link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
        msg: '<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
        talk: '<path d="m9 6 6 6-6 6"/>',
        cut: '<path d="M6 6h12M8 10h8M6 14h12M8 18h8"/>',
        more: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
        table: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 10h17M3.5 14.5h17M9.5 5v14"/>',
        hr: '<path d="M4 12h16M8 7h8M8 17h8"/>',
        align: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
        spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M12 8l1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5z"/>',
        code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
        phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
        clear: '<path d="M4 6h12M4 10h9M4 14h6"/><path d="m15 14 5 5M20 14l-5 5"/>',
        find: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
        set: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
        undo: '<path d="M9 7 5 11l4 4"/><path d="M5 11h9a5 5 0 0 1 0 10h-2"/>', redo: '<path d="m15 7 4 4-4 4"/><path d="M19 11h-9a5 5 0 0 0 0 10h2"/>',
        x: '<path d="M6 6l12 12M18 6 6 18"/>',
        eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/>',
        plus: '<path d="M12 5v14M5 12h14"/>'
    };
    function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || '') + '</svg>'; }
    var COLORS = ['#d04978', '#e0607e', '#c2577f', '#237768', '#2f7fb8', '#7a5bb5', '#d27a2c', '#8a8a8e', '#111111'];
    var HLS = ['#fff1b8', '#fdedf4', '#e1f9f1', '#e3eefc', '#efe6fb', '#ffe1cc'];
    var WRAP = { b: ['**', '**', '굵게'], i: ['<i>', '</i>', '기울임'], u: ['++', '++', '밑줄'], s: ['~~', '~~', '취소선'] };
    var SIZES = [['작게', '.85em'], ['보통', ''], ['크게', '1.15em'], ['아주 크게', '1.35em']];

    function open(id, core) {
        C = core;
        var DB = C.db(), old = id ? DB.posts.find(function (x) { return x.id === id; }) : null;
        if (id && !old) return C.fail('글을 찾지 못했어요');
        var p = JSON.parse(JSON.stringify(old || { board: (C.board && C.board()) || (DB.boards[0] || {}).id, date: C.today() }));   // 새 글: 보던 카테고리 (툴바 글쓰기)
        var F0 = old ? {} : C.first(), S = {   // 지금 고르고 있는 값 (새 글 = 설정에서 정한 처음 값)
            board: p.board, date: p.date || C.today(), hidden: old ? !!p.hidden : F0.p == null || F0.p === 1, lock: old ? !!p.lock && !p.hidden : F0.p === 2, pw: p.pw || '', pin: !!p.pin, at: p.at || '',
            tags: (p.tags || []).slice(), chars: JSON.parse(JSON.stringify(p.chars || {})), img: p.img || '',
            html: !!p.html, talk: old ? !!p.talk : !!F0.t, up: !!p.up, newBoard: null
        };
        var dirty = false, saving = false, live = false, phone = false;
        var draftKey = old ? old.id : newKey(), S0 = JSON.stringify(S);

        shut();
        W = document.createElement('div');
        W.className = 'wr';
        W.innerHTML =
            '<button type="button" class="wr-x" data-a="close" aria-label="닫기">' + ic('x') + '</button>' +
            '<div class="wr-in">' +
            '<nav class="wr-tabs"><button type="button" class="on" data-tab="write">' + (old ? '글 수정' : '새 글') + '</button>' + (old ? '' : '<button type="button" data-tab="up">갤러리</button>') + '<button type="button" data-tab="gal">올린 사진</button></nav>' +
            '<div class="wr-pane" data-pane="write">' +
                '<input class="wr-title" placeholder="이름" value="' + esc(p.title || '') + '" autocomplete="off">' +
                '<input class="wr-sum" placeholder="한 줄 소개 (선택) — 목록에 보여요" value="' + esc(p.summary || '') + '" autocomplete="off">' +
                '<div class="wr-meta"><span class="wr-line"></span><button type="button" class="wr-setbtn" data-a="set">' + ic('set') + '<span>발행 설정</span><i>▾</i></button></div>' +
                '<div class="wr-set" hidden></div>' +
                '<div class="wr-tb">' +
                    '<div class="wr-tb1">' +
                        '<button type="button" data-a="undo" class="wr-un" title="실행 취소" aria-label="실행 취소">' + ic('undo') + '</button><button type="button" data-a="redo" class="wr-un" title="다시 실행" aria-label="다시 실행">' + ic('redo') + '</button>' +
                        '<button type="button" class="wr-view" data-a="view" title="미리보기" aria-label="미리보기">' + ic('eye') + '</button><button type="button" class="wr-live" data-a="live"><i></i><span></span></button>' +
                        '<button type="button" data-a="b" title="굵게"><b>B</b></button><button type="button" data-a="i" title="기울임"><i class="ser">I</i></button>' +
                        '<button type="button" data-a="u" title="밑줄"><u>U</u></button><button type="button" data-a="s" title="취소선"><s>S</s></button><b class="sep"></b>' +
                        '<button type="button" data-a="size" title="글자 크기">' + ic('size') + '</button><button type="button" data-a="size" class="wr-dd" title="글자 크기">' + ic('down') + '</button>' +
                        '<button type="button" data-a="color" title="글자색"><span class="ca">A</span><i class="bar" style="background:' + COLORS[0] + '"></i></button>' +
                        '<button type="button" data-a="hl" title="형광펜"><i class="hlb"></i></button><b class="sep"></b>' +
                        '<button type="button" data-a="h" title="소제목">' + ic('h') + '</button><button type="button" data-a="quote" title="상자 (상태창 · 포스트잇)">' + ic('quote') + '</button>' +
                        '<button type="button" data-a="list" title="목록">' + ic('list') + '</button><b class="sep"></b>' +
                        '<button type="button" data-a="img" title="사진">' + ic('img') + '</button><button type="button" data-a="bgm" title="노래 · 영상 링크">' + ic('play') + '</button>' +
                        '<button type="button" data-a="fold" title="접기">' + ic('fold') + '</button><button type="button" data-a="link" title="링크">' + ic('link') + '</button>' +
                        '<button type="button" data-a="msg" title="메시지 [이름: …]">' + ic('msg') + '</button>' +
                        '<button type="button" data-a="talk" class="txt" title="대사 줄">' + ic('talk') + '<span>대사</span></button>' +
                        '<button type="button" data-a="cut" class="txt" title="고른 글 → 한 줄 소개">' + ic('cut') + '<span>발췌</span></button>' +
                        '<button type="button" data-a="more" class="wr-more" title="툴바 더 보기">' + ic('more') + '</button>' +
                    '</div>' +
                    '<div class="wr-tb2">' +
                        '<button type="button" data-a="table" class="txt">' + ic('table') + '<span>표</span></button>' +
                        '<button type="button" data-a="hr" class="txt">' + ic('hr') + '<span>구분선</span></button>' +
                        '<button type="button" data-a="align" class="txt">' + ic('align') + '<span>정렬</span></button>' +
                        '<button type="button" data-a="deco" class="txt">' + ic('spark') + '<span>장식</span></button>' +
                        '<button type="button" data-a="html" class="txt">' + ic('code') + '<span>HTML</span></button><b class="sep"></b>' +
                        '<button type="button" data-a="phone" class="txt">' + ic('phone') + '<span>폰 폭</span></button>' +
                        '<button type="button" data-a="clear" class="txt">' + ic('clear') + '<span>정리</span></button>' +
                        '<button type="button" data-a="find" class="txt">' + ic('find') + '<span>찾기</span></button>' +
                        '<button type="button" data-a="help" class="wr-help" title="글 기호">?</button>' +
                    '</div>' +
                    '<div class="wr-find" hidden><input class="wr-fq" placeholder="찾기"><input class="wr-fr" placeholder="바꾸기"><button type="button" data-a="fnext">다음</button><button type="button" data-a="frep">바꾸기</button><button type="button" data-a="fall">모두</button><span class="wr-fn"></span></div>' +
                '</div>' +
                '<div class="wr-pv"><button type="button" data-a="pv" data-m="pc">PC</button><button type="button" data-a="pv" data-m="mo">모바일</button></div><div class="wr-body"><textarea class="wr-ta" spellcheck="false" placeholder="불러오는 중…"></textarea><div class="wr-rich" hidden></div><div class="wr-prev" hidden></div></div>' +
            '</div>' +
            (old ? '' : '<div class="wr-pane" data-pane="up" hidden><div class="wr-gp"></div><input class="gp-t" placeholder="제목 (선택)" autocomplete="off"><input class="gp-s" placeholder="글 (선택)" autocomplete="off"><div class="gp-set"></div></div>') +
            '<div class="wr-pane" data-pane="gal" hidden><div class="wr-galtop"><span>누르면 글에 들어가요 · 꾹 누르면 그 글로 가요</span><button type="button" data-a="galup">' + ic('plus') + '<span>올리기</span></button></div><div class="wr-gal"></div></div>' +
            '</div>' +
            '<div class="wr-bar"><i class="wr-pg"></i><span class="wr-upst"></span><span class="wr-state"><i></i><b>저장 전</b></span><span class="wr-cnt"></span><span class="wr-dfs"><button type="button" data-a="keep">임시저장</button><button type="button" data-a="drafts" aria-label="임시저장 목록" title="임시저장 목록">0</button></span><button type="button" class="wr-cancel" data-a="close">' + (old ? '수정 취소' : '취소') + '</button><button type="button" class="wr-pub" data-a="pub">발행</button></div>' +
            '<div class="wr-pop" hidden></div>';
        document.body.appendChild(W);
        document.documentElement.classList.add('wr-open');
        var ta = $('.wr-ta'), prev = $('.wr-prev'), rich = $('.wr-rich'), E = null, syncT = 0;   // E = 보면서 쓰기 편집기 (없으면 글칸)

        /* ---------- HTML 메뉴: 'HTML로 쓰기' 가 저절로 켜지고 옆에 미리보기 (PC · 모바일) ---------- */
        var isH = function () { return cur().k === 'htm'; }, wide = window.matchMedia('(min-width: 1000px)').matches;
        async function setHtml(on) { S.html = on; W.classList.toggle('html', on); setPanel(); line(); if (!on && live) setLive(false); await setRich(!on && !MD()); if (on && isH() && wide && !live) setLive(true); prevSize(); if (live) livePrev(); face(); }
        function prevSize(m) { if (m) S.pv = m; var pc = (S.pv || (wide ? 'pc' : 'mo')) === 'pc'; if (isH()) prev.dataset.bare = ''; else delete prev.dataset.bare; prev.classList.toggle('pc', S.html && pc); prev.classList.toggle('mo', S.html && !pc); prev.style.setProperty('--z', Math.min(1, (prev.clientWidth || 340) / 820)); $$('.wr-pv button').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-m') === 'pc') === pc); }); var f = $('.wr-prev iframe'); if (f && f.fit) f.fit(); }
        async function takeHtml(t, put) {   // 통째 HTML 도 받음: 안에 박힌 사진은 올린 사진으로
            state('HTML 읽는 중…', 'busy'); try { var o = await C.intake(t, upload); if (!W) return; put(o.html); grow(); changed(); state(o.miss ? '바깥 사진 ' + o.miss + '장은 안 보여요. 사진을 따로 올려 주세요' : o.n ? '사진 ' + o.n + '장을 같이 올렸어요' : 'HTML 을 넣었어요', o.miss ? 'err' : ''); if (live) livePrev(); } catch (er) { console.error('[html]', er); state('HTML 을 넣지 못했어요: ' + er.message, 'err'); }
        }
        /* ---------- 요약 줄 · 발행 설정 ---------- */
        var boards = function () { return DB.boards.concat(S.newBoard ? [S.newBoard] : []); };
        var cur = function () { return boards().find(function (y) { return y.id === S.board; }) || {}; };
        function line() { W.classList.toggle('wr-up', S.up);
            $('.wr-line').innerHTML = '<b>' + esc(cur().name || S.board) + '</b> · ' + (S.hidden ? '비공개' : S.lock ? '잠금' : '공개') + (S.pin ? ' · 고정' : '') +
                ' · ' + esc((S.date || '').replace(/-/g, '.')) + (S.at ? ' ' + esc(S.at.slice(11, 16)) + ' 예약' : '') + ' · ' +
                (S.tags.length ? esc(S.tags.map(function (t) { return '#' + t; }).join(' ')) : '<span class="mute">태그 없음</span>') + (S.html ? ' · HTML' : '');
        }
        function setPanel() {
            var chRows = Object.keys(S.chars).map(function (k) {
                var c = S.chars[k] || {};
                return '<div class="wr-ch" data-k="' + esc(k) + '"><button type="button" class="wr-chav" data-a="chimg"' + (c.img ? ' data-bg="' + esc(c.img) + '"' : '') + ' aria-label="프사">' + (c.img ? '' : ic('plus')) + '</button>' +
                    '<input class="wr-chk" value="' + esc(k) + '" placeholder="이름표"><input class="wr-chn" value="' + esc(c.name || '') + '" placeholder="보이는 이름"><input type="color" class="wr-chc" value="' + esc(/^#[0-9a-f]{6}$/i.test(c.c || '') ? c.c : '#666666') + '" aria-label="대사 색"><button type="button" class="wr-chm' + (c.me ? ' on' : '') + '" data-a="chme">내 쪽</button><button type="button" class="wr-chx" data-a="chdel" aria-label="빼기">' + ic('x') + '</button></div>';
            }).join('');
            $('.wr-set').innerHTML =
                '<div class="wr-sr"><label>누가</label>' + whoSeg('pub', S) + (S.lock ? '' : '<small>비공개는 주인만 볼 수 있어요</small>') + '</div>' +
                (S.lock ? pwRow('wr-pw', S.pw, '이 글을 열 비밀번호', '제목과 날짜는 모두에게 보이고, 본문은 비밀번호를 넣어야 열려요') : '') +
                '<div class="wr-sr"><label>어디</label><div class="wr-where"><select class="wr-board">' + boards().map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === S.board ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
                    '<button type="button" class="wr-sq" data-a="newboard" title="카테고리 추가">' + ic('plus') + '</button><input type="date" class="wr-date" value="' + esc(S.date) + '"></div></div>' +
                '<div class="wr-sr"><label>표시</label><div class="wr-chips"><button type="button" data-a="pin"' + (S.pin ? ' class="on"' : '') + '>고정</button><button type="button" data-a="sched"' + (S.at ? ' class="on"' : '') + '>시간 지정</button>' +
                    (S.at ? '<input type="datetime-local" class="wr-at" value="' + esc(S.at.slice(0, 16)) + '">' : '') + '</div></div>' +
                '<div class="wr-sr"><label>태그</label><div class="wr-tags">' + S.tags.map(function (t, i) { return '<span class="wr-tag">#' + esc(t) + '<button type="button" data-a="tagdel" data-i="' + i + '">×</button></span>'; }).join('') +
                    '<input class="wr-tagin" placeholder="태그 (선택) — 쉼표나 엔터로 추가" autocomplete="off"><div class="wr-tagsg" hidden></div></div></div>' +
                '<div class="wr-sr top"><label>등장인물</label><div class="wr-chs">' + (S.html ? '' : '<div class="wr-cast">' + castRows() + '</div>') + chRows + '<button type="button" class="wr-chadd" data-a="chadd">' + ic('plus') + '<span>추가</span></button>' +
                    '<small>글에 나온 사람은 저절로 들어와요. 추가한 이름표는 글에 이름표: 대사 라고 쓰면 나와요</small></div></div>' +
                (!S.html && S.talk && Txt.mixed(ta.value) ? '<div class="wr-sr"><label>나레이션</label><div class="wr-chips"><button type="button" data-a="nar" aria-pressed="' + !S.up + '"' + (S.up ? '' : ' class="on"') + '>기울임</button></div></div>' : '') +   // 대사와 *나레이션* 이 같이 있을 때만
                '<div class="wr-sr"><label>목록 사진</label><div class="wr-thumb"><button type="button" class="wr-thumbb" data-a="thumb"' + (S.img ? ' data-bg="' + esc(S.img) + '"' : '') + '>' + (S.img ? '' : ic('img')) + '</button>' +
                    '<span class="wr-mute">' + (S.img ? '' : '눌러서 올리기') + '</span>' + (S.img ? '<button type="button" class="wr-sq" data-a="thumbdel">' + ic('x') + '</button>' : '') + '</div>' + '</div>' +
                '<div class="wr-sr"><label>형식</label><div class="wr-chips"><button type="button" data-a="fmt"' + (S.html ? ' class="on"' : '') + '>HTML로 쓰기</button><button type="button" data-a="htmlfile">↥ HTML 파일</button>' + (S.html ? '' : '<button type="button" data-a="talkon"' + (S.talk ? ' class="on"' : '') + '>캐릭터 대사</button>') + '</div>' + (S.talk && !S.html ? '<small>이름 | "대사" 다음 줄의 (번역)이 그 사람 색으로 보여요. 인물과 상태창은 Setting 의 Character 에서 고쳐요</small>' : '') + '</div>';
            fill($('.wr-set'));
        }
        /* 등장인물 줄: 늘 보이는 사람 + 글에 나온 사람 · 이름 없는 대사가 있으면 그 색 주인 옆에 '모두 전환' */
        function castRows() {
            var o = S.talk ? Txt.castIn(ta.value) : { none: 0, l: [] }, l = people().filter(function (x) { return x.b || x.me && o.none; }).map(function (x) { var g = o.l.find(function (y) { return y.n === x.n; }); return { n: x.n, c: Txt.hue(x), k: g ? g.k : 0, me: x.me }; });
            o.l.forEach(function (y) { if (!l.some(function (x) { return x.n === y.n; })) l.push(y); });
            return l.map(function (x) { return '<div class="wr-pp' + (x.k ? ' in' : '') + '" style="--c:' + esc(x.c || '#8a867d') + '"><i></i><b>' + esc(x.n) + '</b>' + (x.k ? '<span>대사 ' + x.k + '</span>' : '') + (x.me && o.none ? '<button type="button" data-a="meall" data-n="' + esc(x.n) + '">이름 없는 대사 ' + o.none + '개 모두 ' + esc(x.n.split(/\s/)[0]) + ' 대사로</button>' : '') + '</div>'; }).join('');
        }
        function upd() { setPanel(); line(); changed(); if (live) livePrev(); }   // 발행 설정을 바꾼 다음
        function person(el, o) { var k = el.closest('.wr-ch').getAttribute('data-k'); S.chars[k] = Object.assign({}, S.chars[k], o); }   // 등장인물 한 줄
        function addTag(t) { t = t.trim().replace(/^#/, ''); if (t && S.tags.indexOf(t) < 0) S.tags.push(t); }
        /* 태그 추천: 쓰던 태그 (많이 쓴 순) · 치는 글자가 들어 있는 것만 */
        function tagHint() {
            var ti = $('.wr-tagin'), bx = $('.wr-tagsg'); if (!ti || !bx) return; var q = ti.value.trim().replace(/^#/, '').toLowerCase(), n = {};
            C.db().posts.forEach(function (p) { (p.tags || []).forEach(function (t) { n[t] = (n[t] || 0) + 1; }); });
            var l = Object.keys(n).filter(function (t) { return S.tags.indexOf(t) < 0 && t.toLowerCase().indexOf(q) > -1; }).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 10);
            bx.hidden = !l.length; bx.innerHTML = l.map(function (t) { return '<button type="button" data-a="tagadd" data-t="' + esc(t) + '">#' + esc(t) + '</button>'; }).join('');
        }
        W.addEventListener('input', function (e) { var t = e.target.classList; if (t.contains('gp-at')) GO.at = e.target.value; if (t.contains('gp-m')) GO.keep = !e.target.checked; if (t.contains('gp-d')) GO.date = e.target.value; if (t.contains('gp-g')) GO.tags = e.target.value; if (t.contains('gp-pw')) GO.pw = e.target.value; if (e.target.closest('[data-pane="up"]')) e.stopImmediatePropagation(); });   // 갤러리 칸은 쓰던 글과 따로
        ['focusin', 'focusout', 'change', 'keydown'].forEach(function (n) { W.addEventListener(n, function (e) { if (e.target.closest && e.target.closest('[data-pane="up"]')) e.stopImmediatePropagation(); }); });
        W.addEventListener('focusin', function (e) { if (e.target.classList.contains('wr-tagin')) tagHint(); });
        W.addEventListener('pointerdown', function (e) { if (e.target.closest('.wr-tagsg')) e.preventDefault(); });
        W.addEventListener('mousedown', function (e) { if (e.target.closest('.wr-tagsg')) e.preventDefault(); });
        function fill(el) { $$('[data-bg]', el).forEach(function (x) { C.imgUrl(x.getAttribute('data-bg')).then(function (u) { if (u) x.style.backgroundImage = 'url("' + u + '")'; }); }); }

        /* ---------- 상태 · 임시 저장 ---------- */
        var st = $('.wr-state');
        function state(t, cls) { st.className = 'wr-state' + (cls ? ' ' + cls : ''); st.querySelector('b').textContent = t; }
        var draftT = 0;
        function newKey() { return 'n' + Date.now().toString(36); }
        function saveDraft(m) { if (m) kept = 1; if (!ta.value.trim() && !$('.wr-title').value.trim() && !$('.wr-sum').value.trim()) return Promise.resolve(false); return C.draft.set(draftKey, { t: $('.wr-title').value, s: $('.wr-sum').value, b: ta.value, S: S, at: Date.now(), m: kept }).then(function () { return true; }, function () { return false; }); }
        var kept = 0, isPost = function (k) { return DB.posts.some(function (x) { return x.id === k; }); };
        async function draftN() { var me = W, l = await C.draft.list().catch(function () { return []; }); if (W === me) $('[data-a=drafts]').textContent = l.length; return l; }
        async function keepNow() {   // 임시저장 단추
            sync(); clearTimeout(draftT); var me = W, y = await saveDraft(1); if (W !== me) return; if (!y) return state('아직 쓴 글이 없어요', 'dirty'); dirty = false; state('임시저장했어요', 'draft'); draftN();
        }
        async function drafts(b) {   // 임시저장 목록: 누르면 이어 쓰기
            sync(); if (dirty) { clearTimeout(draftT); await saveDraft(); } var me = W, l = await draftN(); if (W !== me) return; var z = function (n) { return ('0' + n).slice(-2); };
            pop(b, '<div class="wr-dl"><p>임시저장<small>이 기기에만 있어요</small></p>' + (l.length ? l.map(function (x) { var k = x[0], v = x[1], d = new Date(v.at), t = (v.t || v.s || v.b.replace(/\s+/g, ' ').slice(0, 40)).trim(); return '<div class="wr-dr' + (k === draftKey ? ' on' : '') + '"><button type="button" data-v="' + esc(k) + '"><b>' + esc(t || '제목 없음') + '</b><span>' + (d.getMonth() + 1) + '.' + d.getDate() + ' ' + d.getHours() + ':' + z(d.getMinutes()) + ' · ' + v.b.replace(/\s/g, '').length.toLocaleString() + '자' + (k === draftKey ? ' · 지금 쓰는 글' : isPost(k) ? ' · 고치던 글' : '') + '</span></button><button type="button" data-a="drdel" data-k="' + esc(k) + '" aria-label="지우기">' + ic('x') + '</button></div>'; }).join('') : '<p class="wr-mute">아직 없어요</p>') + '</div>', function (k) {
                if (k === draftKey) return; if (isPost(k)) return leave('#edit/' + k); var g = l.find(function (x) { return x[0] === k; }); if (old) return leave('#write', '', k); take(k, g[1]);
            });
        }
        async function take(k, dr) {   // 임시저장한 글을 지금 창에 불러오기 (쓰던 글은 drafts() 가 이미 저장함)
            clearTimeout(draftT); var me = W; shutLive(); ta.hidden = false; draftKey = k; kept = dr.m || 0; $('.wr-title').value = dr.t || ''; $('.wr-sum').value = dr.s || ''; Object.assign(S, JSON.parse(S0), dr.S || {}); ta.value = dr.b || '';
            if (live && !S.html) setLive(false); await setHtml(S.html); if (W !== me) return; grow(); count(); dirty = false; state('임시저장한 글을 불러왔어요', 'draft');
        }
        function count() { $('.wr-cnt').textContent = ta.value.replace(/\s/g, '').length.toLocaleString() + '자'; }
        function changed() {
            dirty = true; state('저장 전', 'dirty'); count();
            clearTimeout(draftT);
            draftT = setTimeout(function () {
                saveDraft().then(function (y) { if (y && W && !seenN) { seenN = 1; draftN(); } }); var d = new Date(); state('임시저장 ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2), 'draft');
            }, 800);
            if (live) livePrev(); var ca = $('.wr-cast'); if (ca && !$('.wr-set').hidden) { var ch = castRows(); if (ca._h !== ch) ca.innerHTML = ca._h = ch; }
        }
        var seenN = 0;
        function sync() { clearTimeout(syncT); syncT = 0; if (!E) return; var v = E.value(); if (v !== ta.value) { ta.value = v; changed(); } }   // 보면서 쓴 것 → 원문
        function grow() { if (E) return; ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight + 2, window.innerHeight * .45) + 'px'; }

        /* ---------- 본문 넣기 도구 ---------- */
        function sel() { return { a: ta.selectionStart, b: ta.selectionEnd, v: ta.value }; }
        function put(text, a, b, selA, selB) {
            if (E) { E.type(text); return; }
            ta.focus(); ta.setSelectionRange(a, b);
            if (!document.execCommand || !document.execCommand('insertText', false, text)) ta.setRangeText(text, a, b, 'end');   // execCommand: 되돌리기(⌘Z)가 됨
            if (selA != null) ta.setSelectionRange(selA, selB);
            grow(); changed();
        }
        function wrap(l, r, ph) {
            if (E) { E.keep(); var sp = /^<span style="([\w-]+):([^"]*)">$/.exec(l), k = { '**': 'b', '<i>': 'i', '++': 'u', '~~': 's', '==': 'hl' }[l]; if (sp) E.css(sp[1], sp[2]); else if (k) E.act(k); return; }
            var x = sel(), t = x.v.slice(x.a, x.b) || ph || '';
            if (x.v.slice(x.a - l.length, x.a) === l && x.v.slice(x.b, x.b + r.length) === r) return put(t, x.a - l.length, x.b + r.length, x.a - l.length, x.a - l.length + t.length);   // 이미 감싸져 있으면 벗기기
            put(l + t + r, x.a, x.b, x.a + l.length, x.a + l.length + t.length);
        }
        function lineRange() { var x = sel(), a = x.v.lastIndexOf('\n', x.a - 1) + 1, e = x.v.indexOf('\n', x.b); if (e < 0) e = x.v.length; return { a: a, b: e, t: x.v.slice(a, e) }; }
        function eachLine(fn) { if (E) { E.keep(); return E.lines(fn); } var r = lineRange(), out = r.t.split('\n').map(fn).join('\n'); put(out, r.a, r.b, r.a, r.a + out.length); }
        function block(t, edit) {   // 줄 단위 덩어리: 앞뒤 빈 줄 맞춰서 · edit = 넣고 바로 원문 고치기 (카드)
            if (E) { E.keep(); var bl = E.insert(t); if (edit) E.edit(bl); return; }
            var x = sel(), pre = x.a > 0 && x.v[x.a - 1] !== '\n' ? '\n\n' : (x.a > 1 && x.v[x.a - 2] !== '\n' ? '\n' : ''), post = x.v[x.b] && x.v[x.b] !== '\n' ? '\n\n' : '\n';
            put(pre + t + post, x.a, x.b, x.a + pre.length + t.length, x.a + pre.length + t.length);
        }
        function people() { return (Txt.cast() || {}).who || []; }
        function folk() {   // 대사 줄에서 고를 사람: 늘 보이는 사람 + 글에 나온 사람 { n, c, s 짧은 이름 }
            var l = people().filter(function (x) { return x.b; }), o = S.talk ? Txt.castIn(E ? E.value() : ta.value).l : [], out = l.map(function (x) { return { n: x.n, c: Txt.hue(x) || '#8a867d', s: x.n.split(/\s/)[0] }; });
            o.forEach(function (y) { if (!out.some(function (x) { return x.n === y.n; })) out.push({ n: y.n, c: y.c, s: Txt.who(y.n) ? y.n.split(/\s/)[0] : y.n }); }); return out;
        }
        function role(k) {
            if (k.slice(0, 4) === 'who:' && !S.talk) setTalk(true);
            eachLine(function (l) {
                if (!l.trim()) return l;
                var lead = (/^\s*/.exec(l) || [''])[0], body = l.trim().replace(/^(#{1,3}|>|[-•])\s+/, '');
                Object.keys(S.chars).forEach(function (n) { if (body.indexOf(n + ':') === 0) body = body.slice(n.length + 1).trim(); });
                if (S.talk) body = body.replace(/^[^|｜│"“]{1,40}[|｜│]\s*(?=\S)/, '');
                if (/^\*[^*]+\*$/.test(body)) body = body.slice(1, -1);
                if (k.slice(0, 4) === 'who:') return lead + k.slice(4) + ' | ' + (/^["“]/.test(body) ? body : '"' + body + '"');
                if (k === 'nar') return lead + '*' + body + '*';
                if (k === 'plain') return lead + body.replace(/^["“「『]([\s\S]*)["”」』]$/, '$1');
                if (k === 'talk') return lead + (/^["“「『]/.test(body) ? body : '"' + body + '"');   // 기본 대사 = 따옴표 (이름 없이)
                return lead + k.replace(/^say:/, '') + ': ' + body;
            });
        }
        function menu(l) { return '<div class="wr-menu">' + l.map(function (r) { return '<button type="button" data-v="' + esc(r[0]) + '"' + (r[2] ? ' style="' + r[2] + '"' : '') + '>' + esc(r[1]) + '</button>'; }).join('') + '</div>'; }   // [값, 글, 모양]
        function pop(btn, html, onPick) {
            var pp = $('.wr-pop'); pp.innerHTML = html; pp.hidden = false;
            var r = btn.getBoundingClientRect(), w = Math.min(pp.offsetWidth || 200, window.innerWidth - 16);
            pp.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px'; pp.style.top = (r.bottom + 6 + pp.offsetHeight > window.innerHeight - 8 ? Math.max(8, r.top - pp.offsetHeight - 8) : r.bottom + 6) + 'px';
            pp.onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b) return; pp.hidden = true; onPick(b.getAttribute('data-v'), b); };
        }
        function closePop() { $('.wr-pop').hidden = true; }
        var lastColor = COLORS[0];
        function pickFiles(accept, multi, cb) { var inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept; inp.multiple = !!multi; inp.onchange = function () { cb([].slice.call(inp.files)); }; inp.click(); }
        function gauge(f) { if (!W) return; var b = $('.wr-pg'); b.classList.toggle('on', f >= 0); if (f >= 0) b.style.setProperty('--p', f); }   // 아래 줄 위 막대 (0~1)
        async function askUp(files) { var o = files.length && await UI.photo(files.length); return o && W ? upload(files, o.keep) : []; }   // 메타데이터를 지울지 묻고 올리기
        async function upload(files, keep) {
            state('사진 올리는 중…', 'busy');
            var out; try { out = await C.upload(files, function (i, n, f) { state('사진 올리는 중 ' + i + '/' + n, 'busy'); gauge(f); }, keep); } finally { gauge(); }
            state('사진 올렸어요', 'dirty');
            return out;
        }
        function picErr(er) { state('사진 실패: ' + er.message, 'err'); }
        function onePic(fn) { pickFiles('image/*', false, function (fs) { upload(fs.slice(0, 1)).then(function (ps) { if (ps[0] && W) { fn(ps[0]); upd(); } }).catch(picErr); }); }   // 프사 · 목록 사진
        function addPics(fs) { askUp(fs).then(function (ps) { if (ps.length) block(ps.map(function (y) { return '![](' + y + ')'; }).join('\n')); }).catch(picErr); }   // 글에 넣기
        var livePrevT = 0;
        function livePrev() { clearTimeout(livePrevT); livePrevT = setTimeout(function () { if (!W) return; prev.classList.toggle('tx', !S.html); C.mount(prev, ta.value, { chars: S.chars, html: S.html, talk: S.talk, up: S.up }); }, 250); }
        function setLive(on) {   // 미리보기: 넓은 화면 = 옆에 같이 · 좁은 화면 = 바꿔 보기
            sync(); live = on; var cs = $('.wr-cs'); if (cs) cs.hidden = true; W.classList.toggle('live', on); prev.hidden = !on; if (on) { prevSize(); livePrev(); } face();
        }
        function hist(u, r) { $('[data-a=undo]').disabled = !u; $('[data-a=redo]').disabled = !r; }   // 되돌릴 것이 없으면 흐리게
        /* ---------- 캐릭터 대사 ---------- */
        function setTalk(on, go) { sync(); var x = sel(); S.talk = on; if (on && Txt.bare(ta.value) !== ta.value) { ta.value = Txt.bare(ta.value); ta.setSelectionRange(x.a, x.b); } if (E) E.set(ta.value, go); upd(); }   // 이미지 키워드 · 번역 앞 <br> 은 빼고 · go = 글칸으로 돌아가서 이어 쓰게
        function askTalk(t) {   // 붙여넣은 글이 그 형식일 때만 물어봄
            if (S.talk && Txt.bare(t) !== String(t || '').replace(/\r/g, '')) return setTimeout(function () { if (W && S.talk) setTalk(true, 1); }, 60);   // 이미 켜진 글에 더 붙여도 이미지 키워드 · <br> 정리
            var o = !S.talk && !S.html && Txt.talkIn(t), me = W; if (!o) return;
            setTimeout(async function () {
                var y, n = [o.say ? '대사 ' + o.say + '개' : '', o.st ? '상태창 ' + o.st + '개' : ''].filter(Boolean).join(', ');
                y = await UI.yes('캐릭터 대사로 바꿀까요?\n' + n + '를 찾았어요. 번역은 인물 색으로, 상태창은 정해 둔 모양으로 보여요.' + (o.no.length ? '\n아직 없는 인물: ' + o.no.slice(0, 5).join(', ') : ''), { ok: '바꾸기', no: '그대로' }); if (W !== me) return;
                if (y) { setTalk(true, 1); state('캐릭터 대사로 바꿨어요', 'dirty'); } else if (E) E.keep(); else ta.focus({ preventScroll: true });   // 창이 닫히면 커서가 있던 자리로
            }, 60);
        }
        /* ---------- 보면서 쓰기 ⇄ 마크다운으로 보기 ---------- */
        function face() {
            var b = $('.wr-live'), t = S.html ? ['pen', '미리보기'] : E ? ['code', '마크다운으로 보기'] : ['pen', '보면서 쓰기로'];
            if (!E) hist(1, 1); b.innerHTML = ic(t[0]) + '<span>' + t[1] + '</span>'; b.classList.toggle('on', live && S.html); $('.wr-view').classList.toggle('on', live); W.classList.toggle('rich', !!E);
        }
        function shutLive() { clearTimeout(syncT); if (E) { E.close(); E = null; } rich.hidden = true; }
        function off() {   // 글쓰기 닫기 (어디서 닫든 이것 · 쓰던 것은 임시 저장)
            if (syncT) sync(); clearTimeout(draftT); clearTimeout(livePrevT); if (dirty) { saveDraft(); dirty = false; }
            GP.forEach(function (x) { URL.revokeObjectURL(x.u); }); shutLive(); W.remove(); W = OFF = null;
            document.documentElement.classList.remove('wr-open'); window.removeEventListener('beforeunload', guard);
        }
        OFF = off;
        async function setRich(on) {
            var me = W; if (on === !!E) return face();
            if (!on) { sync(); shutLive(); ta.hidden = false; face(); grow(); return; }
            var M; try { M = await import(ENG + 'write-live.js?v=113'); } catch (er) { console.error('[write]', er); if (W === me) { face(); grow(); state('보면서 쓰기를 못 불러왔어요 · 마크다운으로 써 주세요', 'err'); } return; }
            if (W !== me || E || S.html) return;
            rich.hidden = false; ta.hidden = true;
            E = M.open({ box: rich, wr: W, src: ta.value, talk: function () { return S.talk; }, hist: hist, chars: function () { return S.chars; }, img: C.imgUrl, people: folk, casted: function () { if (!S.talk) setTalk(true, 1); }, note: function (t) { state(t, 'dirty'); }, change: function () { clearTimeout(syncT); syncT = setTimeout(sync, 120); }, items: ITEMS, pick: pickItem,
                color: function (b, k) { run(k === 'h' ? 'hl' : 'color', b); }, link: function () { run('link'); } });
            face();
        }
        var ITEMS = [['img', '사진', 'image'], ['msg', '메시지 [이름: …]', '대화 카톡 문자 chat'], ['role:talk', '대사 "…"', '따옴표'], ['role:nar', '나레이션 (기울임)', '지문'],
            ['line:# ', '제목 크게', 'h1'], ['line:## ', '제목 중간', 'h2'], ['line:### ', '제목 작게', 'h3'], ['line:> ', '상자 · 인용', 'quote 상태창 포스트잇'], ['line:- ', '목록', 'list'], ['hr', '구분선', 'line'], ['fold', '접기', 'fold 더보기'], ['table', '표', 'table'],
            ['line:@@ ', '가운데 작은 글', '캡션 caption 정렬'], ['line:@@> ', '오른쪽 작은 글', '읽음 정렬'], ['bgm', '노래 · 영상', 'music youtube bgm'], ['html', 'HTML', 'code']];
        function pickItem(k, at) {   // '/' 메뉴에서 고른 것
            if (k.slice(0, 4) === 'say:') return role(k); if (k.slice(0, 5) === 'role:') return role(k.slice(5));
            if (k.slice(0, 5) === 'line:') return eachLine(function (l) { return k.slice(5) + l; });
            run(k, { getBoundingClientRect: at.getBoundingClientRect, getAttribute: function () { return null; }, classList: { toggle: function () {} } });
        }
        // 찾기
        function cnt(q) { return ta.value.split(q).length - 1; }
        function found(n) { $('.wr-fn').textContent = n ? n + '개' : '없어요'; }
        function find() {
            var q = $('.wr-fq').value; if (!q) return;
            if (E) return found(E.find(q, 1));
            var v = ta.value, from = ta.selectionEnd, i = v.indexOf(q, from); if (i < 0) i = v.indexOf(q);
            found(cnt(q));
            if (i > -1) { ta.focus(); ta.setSelectionRange(i, i + q.length); }
        }

        /* ---------- 갤러리 ---------- */
        function gallery() {
            var g = $('.wr-gal'), l = C.pics();
            g.innerHTML = l.length ? l.map(function (f) { return '<button type="button" class="wr-gi" data-a="galpick" data-p="' + esc(f) + '" data-bg="' + esc(f) + '"></button>'; }).join('') : '<p class="wr-mute">아직 올린 사진이 없어요</p>';
            fill(g);
        }
        var TAB = 'write', YS = {};
        function pane(t) { return $('[data-pane="' + t + '"]'); }
        function fade(el, a, b, ms) { var m = el.animate([{ opacity: a }, { opacity: b }], { duration: ms, easing: 'ease', fill: 'forwards' }); return m.finished.catch(function () {}).then(function () { if (b) m.cancel(); return m; }); }
        async function tab(t, ready) {   // 스르르 바뀜 · 보던 자리 기억 · ready = 보이기 바로 전에 할 일
            if (t === TAB) return; var me = W, was = pane(TAB), to = pane(t); YS[TAB] = W.scrollTop; TAB = t;
            $$('.wr-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === t); });
            if (document.activeElement && was.contains(document.activeElement)) document.activeElement.blur();
            if (t === 'gal') gallery(); if (t === 'up') galSet();
            var m = await fade(was, 1, 0, 130); if (W !== me || TAB !== t) { if (m) m.cancel(); return; }
            $$('.wr-pane').forEach(function (x) { x.hidden = x !== to; }); if (m) m.cancel();
            W.classList.toggle('up', t === 'up'); $('.wr-pub').textContent = t === 'up' ? '올리기' : '발행'; if (t === 'write') grow();
            W.scrollTop = YS[t] || 0; if (ready) ready(); await fade(to, 0, 1, 300);
        }
        async function pickPic(ref, b) {   // 올린 사진 → 글에: 키보드 없이 넣고, 사진이 다 그려진 다음 그 자리를 보여 줌
            if (W.classList.contains('pk')) return; var me = W; W.classList.add('pk'); b.classList.add('pick');
            try {
                var md = '![](' + ref + ')', el = null;
                if (E) { el = E.insert(md, '', 1)[0]; var im = el && el.querySelector('img'); for (var i = 0; i < 12 && im && !(im.complete && im.naturalWidth); i++) await new Promise(function (ok) { setTimeout(ok, 50); }); }
                else { var x = sel(), pre = !x.a || x.v[x.a - 1] === '\n' ? '' : '\n\n'; ta.setRangeText(pre + md + '\n', x.a, x.b, 'end'); changed(); }
                if (W !== me) return;
                await tab('write', function () { if (!el) return; var r = el.getBoundingClientRect(), h = window.innerHeight; W.scrollTop += r.top - Math.max(70, (h - r.height) / 2 - 20); el.classList.add('wr-new'); setTimeout(function () { el.classList.remove('wr-new'); }, 1300); });
            } finally { me.classList.remove('pk'); b.classList.remove('pick'); }
        }
        async function goPost(ref, b) {   // 올린 사진 꾹 → 그 사진이 들어간 글로 (쓰던 글은 임시 저장)
            if (W.classList.contains('pk')) return; var me = W, wt = st.querySelector('b').textContent, wc = st.className; W.classList.add('pk'); b.classList.add('pick'); state('어느 글인지 찾는 중…', 'busy'); var l = [];
            try { l = await C.where(ref); } finally { me.classList.remove('pk'); b.classList.remove('pick'); st.className = wc; st.querySelector('b').textContent = wt; } if (W !== me) return;
            if (!l.length) return UI.say('이 사진이 들어간 글이 없어요.');
            var to = await UI.ask({ title: '어느 글로 갈까요?', msg: dirty ? '쓰던 글은 이 기기에 임시 저장해 둘게요.' : '', choices: l }); if (to && W === me) leave(to, dirty ? '쓰던 글은 임시 저장했어요' : '');
        }
        async function leave(h, msg, k) {   // 쓰던 것을 임시 저장하고 다른 화면으로
            var me = W; sync(); if (dirty) { clearTimeout(draftT); await saveDraft(); } if (W !== me) return; dirty = false; off(); if (k) NEXT = k; C.leave(h, msg);
        }
        if (C.press) C.press(W, '.wr-gi', function (b) { goPost(b.getAttribute('data-p'), b).catch(function (er) { UI.say(er.message); }); });

        // 공개 · 잠금 · 비공개 (글 · 사진 같이 씀)
        function whoSeg(k, o) { return '<div class="wr-seg">' + [[0, '공개', !o.hidden && !o.lock], [2, '잠금', o.lock], [1, '비공개', o.hidden]].map(function (x) { return '<button type="button" data-a="' + k + x[0] + '"' + (x[2] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
        function pwRow(c, v, t, s) { return '<div class="wr-sr wr-lk"><label>비밀번호</label><div><input class="' + c + '" value="' + esc(v) + '" placeholder="' + (C.basePw() ? '비워 두면 기본 비밀번호' : t) + '" aria-label="' + t + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><small>' + s + '</small></div></div>'; }

        /* ---------- 갤러리에 올리기 ---------- */
        var GP = [], GO = { keep: false, cover: 0, pile: false, hidden: false, lock: false, pw: '', date: C.today(), tags: '', at: '' };
        function galPics() {
            $('.wr-gp').innerHTML = GP.map(function (x, i) { return '<div class="gp' + (GO.pile && GP.length > 1 && i === GO.cover ? ' on' : '') + '" data-i="' + i + '"><button type="button" data-a="gcov" aria-label="' + (i + 1) + '번째 사진"><img alt="" src="' + x.u + '"></button><button type="button" class="gp-x" data-a="gdel" aria-label="빼기">' + ic('x') + '</button></div>'; }).join('') +
                '<button type="button" class="gp-add' + (GP.length ? '' : ' big') + '" data-a="gadd">' + ic('plus') + '<span>' + (GP.length ? '더' : '사진 고르기') + '</span></button>';
            $('.wr-upst').textContent = GP.length ? '사진 ' + GP.length + '장' : '';
            var r = $('.gp-pile'); if (r) r.hidden = GP.length < 2;
        }
        function galSet() {
            var pl = C.places(); if (!pl.some(function (x) { return x[0] === GO.at; })) GO.at = pl[0][0];
            var seg = function (k, on, a, b) { return '<div class="wr-seg"><button type="button" data-a="' + k + '0"' + (on ? '' : ' class="on"') + '>' + a + '</button><button type="button" data-a="' + k + '1"' + (on ? ' class="on"' : '') + '>' + b + '</button></div>'; };
            $('.gp-set').innerHTML = '<div class="wr-sr"><label>어디</label><div class="wr-where"><select class="gp-at">' + pl.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === GO.at ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select><input type="date" class="gp-d" value="' + esc(GO.date) + '"></div></div>' +
                '<div class="wr-sr"><label>누가</label>' + whoSeg('gw', GO) + '</div>' + (GO.lock ? pwRow('gp-pw', GO.pw, '이 사진을 열 비밀번호', '목록에는 대표 사진이 보이고, 진짜 사진은 비밀번호를 넣어야 열려요') : '') +
                '<div class="wr-sr gp-pile"><label>묶기</label>' + seg('gpil', GO.pile, '한 장씩', '하나로 묶기') + (GO.pile ? '<small>위에서 누른 사진이 표지가 돼요</small>' : '') + '</div>' +
                '<div class="wr-sr"><label>태그</label><div class="wr-tags"><input class="wr-tagin gp-g" placeholder="태그 (선택) · 쉼표로 나눠요" autocomplete="off" value="' + esc(GO.tags) + '"></div></div>' +
                '<label class="ck"><input type="checkbox" class="gp-m"' + (GO.keep ? '' : ' checked') + '><em>메타데이터 지우기</em><small>' + UI.meta + '</small></label>';
            galPics();
        }
        function galAdd(fs) { fs.forEach(function (f) { GP.push({ f: f, u: URL.createObjectURL(f) }); }); galPics(); }
        async function galSend() {
            if (saving) return; if (!GP.length) return run('gadd'); if (GO.lock && !GO.pw.trim() && !C.basePw()) { $('.gp-pw').focus(); $('.wr-upst').textContent = '잠글 비밀번호를 넣어 주세요'; return; } saving = true; W.classList.add('busy'); var n = GP.length, me = W, say = function (t) { if (W === me) $('.wr-upst').textContent = t; };
            try {
                var h = await C.gallery(GP.map(function (x) { return x.f; }), { at: GO.at, date: GO.date || C.today(), hidden: GO.hidden, lock: GO.lock, pw: GO.pw.trim(), pile: GO.pile && n > 1, cover: GO.cover, keep: GO.keep, title: $('.gp-t').value.trim(), summary: $('.gp-s').value.trim(), tags: GO.tags.split(',').map(function (t) { return t.trim().replace(/^#/, ''); }).filter(Boolean) }, function (i, m, f) { say('올리는 중 ' + i + '/' + m); gauge(f); });
                saving = false; if (W === me) await leave(h, '사진 ' + n + '장을 올렸어요');
            } catch (er) { console.error('[gallery]', er); saving = false; if (W !== me) return; gauge(); W.classList.remove('busy'); galPics(); UI.say('올리지 못했어요.\n' + er.message); }
        }

        /* ---------- 닫기 · 발행 ---------- */
        async function close() {
            sync();
            if (dirty && !await UI.yes('쓰던 글을 닫을까요?\n(임시저장 목록에 남아서 이어 쓸 수 있어요)', { ok: '닫기' })) return;
            if (!W) return;
            off(); C.back(old ? old.id : null);
        }
        function guard(e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } }
        window.addEventListener('beforeunload', guard);
        async function publish() {
            if (saving) return;
            if (S.lock && !S.pw.trim() && !C.basePw()) { var bx = $('.wr-set'); if (bx.hidden) $('.wr-setbtn').click(); $('.wr-pw').focus(); return state('잠글 비밀번호를 넣어 주세요', 'err'); }
            sync(); saving = true; W.classList.add('busy'); state('발행 중…', 'busy');
            try {
                var chars = {}; Object.keys(S.chars).forEach(function (k) { var c = S.chars[k] || {}, o = {}; if (!k.trim()) return; ['name', 'img', 'c', 'me'].forEach(function (x) { if (c[x]) o[x] = c[x]; }); chars[k.trim()] = o; });
                var nid = await C.publish({ id: old ? old.id : '', board: S.board, tags: S.tags, title: $('.wr-title').value.trim() || '(제목 없음)', summary: $('.wr-sum').value.trim(), date: S.date || C.today(), img: S.img, chars: chars, html: S.html, talk: S.talk, up: S.up && Txt.mixed(ta.value), hidden: S.hidden, lock: S.lock, pw: S.pw.trim(), pin: S.pin, at: S.at },
                    S.html ? ta.value : ta.value.replace(/\r/g, '').replace(/\s+$/, '') + '\n', S.newBoard, function (s) { state('GitHub 대기 ' + s + '초…', 'busy'); });
                clearTimeout(draftT); await C.draft.del(draftKey);
                dirty = false; off(); C.back(nid);
            } catch (er) {
                console.error('[write]', er); saving = false; W.classList.remove('busy');
                state('발행 못 했어요 · ' + er.message, 'err'); await saveDraft(1).catch(function () {}); UI.say('글을 올리지 못했어요.\n' + er.message + '\n\n쓴 글은 임시저장 목록에 남겨 뒀어요.');
            }
        }

        /* ---------- 눌렀을 때 ---------- */
        W.addEventListener('click', async function (e) {
            if (!e.target.closest('.wr-pop') && !e.target.closest('[data-a="size"],[data-a="color"],[data-a="hl"],[data-a="talk"],[data-a="align"],[data-a="deco"],[data-a="help"]')) closePop();
            var t = e.target.closest('[data-tab]');
            if (t) return tab(t.getAttribute('data-tab'));
            var b = e.target.closest('[data-a]'); if (!b) return;
            return run(b.getAttribute('data-a'), b);
        });
        function ink(v) { lastColor = v; $('.wr-tb1 .bar').style.background = v; wrap('<span style="color:' + v + '">', '</span>', '글자'); }
        async function run(a, b) {
            var x;
            b = b || $('.wr-live');
            if (a === 'close') return close();
            if (a === 'pub') return TAB === 'up' ? galSend() : publish();
            if (a === 'gadd') return pickFiles('image/*', true, galAdd);
            if (a === 'gdel' || a === 'gcov') { var gi = +b.closest('.gp').getAttribute('data-i'); if (a === 'gcov') { if (GO.pile) GO.cover = gi; } else { URL.revokeObjectURL(GP[gi].u); GP.splice(gi, 1); if (GO.cover > gi || GO.cover >= GP.length) GO.cover = Math.max(0, GO.cover - 1); } return galPics(); }
            if (/^gpil[01]$/.test(a)) { GO.pile = a.slice(-1) === '1'; return galSet(); }
            if (/^gw[012]$/.test(a)) { GO.hidden = a === 'gw1'; GO.lock = a === 'gw2'; galSet(); if (GO.lock) $('.gp-pw').focus(); return; }
            if (a === 'set') { var sp = $('.wr-set'); sp.hidden = !sp.hidden; b.classList.toggle('on', !sp.hidden); if (!sp.hidden) setPanel(); return; }
            // 발행 설정
            if (/^pub[012]$/.test(a)) { S.hidden = a === 'pub1'; S.lock = a === 'pub2'; upd(); if (S.lock) $('.wr-pw').focus(); return; }
            if (a === 'pin') { S.pin = !S.pin; return upd(); }
            if (a === 'sched') { if (S.at) S.at = ''; else { var d = new Date(Date.now() + 3600e3), z = function (n) { return ('0' + n).slice(-2); }; S.at = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':00'; } return upd(); }
            if (a === 'tagdel') { S.tags.splice(+b.getAttribute('data-i'), 1); return upd(); }
            if (a === 'tagadd') { $('.wr-tagin').value = ''; addTag(b.getAttribute('data-t')); upd(); return $('.wr-tagin').focus(); }
            if (a === 'newboard') {
                var nb = await UI.ask({ title: '새 카테고리', fields: [{ label: '이름' }, { label: '주소에 쓸 영어 이름', ph: '예: note', raw: 1 }], ok: '만들기' }); if (!nb || !nb[0].trim()) return;
                var nm = nb[0], idv = nb[1].trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
                if (!C.okBoard(idv) || boards().some(function (y) { return y.id === idv; })) return UI.say('영어 이름이 없거나, 이미 있거나, 쓸 수 없는 이름이에요');
                S.newBoard = { id: idv, name: nm.trim() }; S.board = idv; return upd();
            }
            if (a === 'chadd') { var k = '이름표' + (Object.keys(S.chars).length + 1); S.chars[k] = {}; return upd(); }
            if (a === 'chdel') { delete S.chars[b.closest('.wr-ch').getAttribute('data-k')]; return upd(); }
            if (a === 'chme') { person(b, { me: b.classList.contains('on') ? 0 : 1 }); return upd(); }
            if (a === 'chimg') return onePic(function (u) { person(b, { img: u }); });
            if (a === 'thumb') return onePic(function (u) { S.img = u; });
            if (a === 'thumbdel') { S.img = ''; return upd(); }
            if (a === 'fmt') { await setHtml(!S.html); return changed(); }
            if (a === 'pv') return prevSize(b.getAttribute('data-m'));
            if (a === 'htmlfile') return pickFiles('.html,.htm,text/html', false, function (fs) { if (!fs[0]) return; fs[0].text().then(async function (t) { await setHtml(true); await takeHtml(t, function (h) { ta.value = h; }); }); });
            // 툴바 ①
            if (a === 'live') { if (S.html) return setLive(!live); try { if (E) localStorage.setItem('wr_md', '1'); else localStorage.removeItem('wr_md'); } catch (er) {} await setRich(!E); if (E) E.focus(); else ta.focus({ preventScroll: true }); return; }
            if (a === 'undo' || a === 'redo') { if (E) return E.act(a); ta.focus(); document.execCommand(a); return; }
            if (WRAP[a]) return wrap.apply(null, WRAP[a]);
            if (a === 'size') return pop(b, menu(SIZES.map(function (z) { return [z[1], z[0], 'font-size:' + (z[1] || '1em')]; })), function (v) { if (v || E) wrap('<span style="font-size:' + v + '">', '</span>', '글자'); });
            if (a === 'color') { pop(b, '<div class="wr-sw">' + COLORS.map(function (c) { return '<button type="button" data-v="' + c + '" style="background:' + c + '"></button>'; }).join('') + '<label class="wr-swc"><input type="color" value="' + lastColor + '"><span>직접</span></label></div>', ink); $('.wr-swc input').onchange = function (e) { closePop(); ink(e.target.value); }; return; }
            if (a === 'hl') { const mark = function (v) {
                if (v === '==') wrap('==', '==', '형광'); else wrap('<span style="background-color:' + v + '">', '</span>', '형광');
            }; pop(b, '<div class="wr-sw">' + '<button type="button" data-v="==" class="wr-swhl">==</button>' + HLS.map(function (c) { return '<button type="button" data-v="' + c + '" style="background:' + c + '"></button>'; }).join('') + '<label class="wr-swc"><input type="color" value="' + HLS[0] + '"><span>직접</span></label></div>', mark); $('.wr-swc input').onchange = function (e) { closePop(); mark(e.target.value); }; return; }
            if (a === 'h' && E) { E.keep(); return E.act('h'); }
            if (a === 'list' && E) { E.keep(); return E.act('l'); }
            if (a === 'h') return eachLine(function (l) { var m = /^(#{1,3})\s+/.exec(l); if (!m) return '# ' + l; if (m[1].length >= 3) return l.slice(m[0].length); return '#' + l; });
            if (a === 'quote') return eachLine(function (l) { return /^>\s?/.test(l) ? l.replace(/^>\s?/, '') : '> ' + l; });
            if (a === 'list') return eachLine(function (l) { return /^[-•]\s+/.test(l) ? l.replace(/^[-•]\s+/, '') : (l.trim() ? '- ' + l : l); });
            if (a === 'img') return pickFiles('image/*', true, addPics);
            if (a === 'bgm') { var bg = await UI.ask({ title: '노래 · 영상 넣기', fields: [{ label: '주소 (유튜브 등)', ph: 'https://', raw: 1 }, { label: '제목', ph: 'BGM' }], ok: '넣기' }), u = bg && bg[0]; if (!u || !/^https?:\/\//.test(u.trim())) return; var tt = bg[1].trim() || 'BGM'; return block('♪ ' + tt + ' | ' + u.trim()); }
            if (a === 'fold') {
                x = sel(); var ft = await UI.get('접기 제목', '더 보기', { ok: '넣기' }); if (ft == null || !W) return;
                var fw = function (t) { return '+++ ' + (ft.trim() || '더 보기') + '\n' + t + '\n+++'; };
                if (!E) return put(fw(x.v.slice(x.a, x.b) || '접힌 글'), x.a, x.b);
                E.keep(); if (!E.say().trim() || !E.hug(fw)) block(fw('접힌 글'), 1); return;
            }
            if (a === 'link') { var lu = await UI.get('링크 주소', '', { ph: 'https://', raw: 1, ok: '넣기' }); if (!lu || !/^https?:\/\//.test(lu.trim())) return; if (E) { var lt = E.say(); return E.type((lt && !/\s$/.test(lt) ? ' ' : '') + lu.trim()); } x = sel(); return put((x.v.slice(x.a, x.b) ? x.v.slice(x.a, x.b) + ' ' : '') + lu.trim(), x.a, x.b); }
            if (a === 'msg') {
                var names = Object.keys(S.chars).map(function (k) { return S.chars[k].name || k; }).concat(['나']);
                return pop(b, menu(names.map(function (n) { return [n, '[' + n + ': …]']; })), function (n) {
                    if (E) { var mw = function (t) { return '[' + n + ': ' + t + ']'; }; if (!E.say().trim() || !E.hug(mw)) block(mw('메시지'), 1); return; }
                    x = sel(); var body = x.v.slice(x.a, x.b) || '메시지'; var tx = '[' + n + ': ' + body + ']'; var pre = x.a > 0 && x.v[x.a - 1] !== '\n' ? '\n' : '';
                    put(pre + tx, x.a, x.b, x.a + pre.length + n.length + 3, x.a + pre.length + n.length + 3 + body.length);
                });
            }
            if (a === 'talkon') return setTalk(!S.talk);
            if (a === 'nar') { S.up = !S.up; return upd(); }
            if (a === 'meall') { sync(); var mn = Txt.castIn(ta.value).none; ta.value = Txt.named(ta.value, b.getAttribute('data-n')); if (E) E.set(ta.value); upd(); return state('대사 ' + mn + '개를 바꿨어요', 'dirty'); }
            if (a === 'keep') return keepNow();
            if (a === 'drafts') return drafts(b);
            if (a === 'drdel') { var dk = b.getAttribute('data-k'); if (!await UI.yes('임시저장한 글을 지울까요?', { danger: 1, ok: '지우기' }) || !W) return; await C.draft.del(dk); return drafts($('[data-a=drafts]')); }
            if (a === 'view') return setLive(!live);
            if (a === 'talk') return pop(b, menu([['talk', '대사 "…" (기본)'], ['nar', '나레이션 *…*']].concat(folk().map(function (p) { return ['who:' + p.n, p.n + ' | "…"', 'color:' + p.c]; }), Object.keys(S.chars).map(function (k) { return ['say:' + k, k + ': 대사']; })).concat([['plain', '보통 줄로']])), role);
            if (a === 'cut') { x = sel(); var c = (E ? E.say() : x.v.slice(x.a, x.b)).replace(/\s+/g, ' ').trim(); if (!c) return state('본문에서 글을 고르고 눌러요 → 한 줄 소개로', 'dirty'); $('.wr-sum').value = c.slice(0, 120); return changed(); }
            if (a === 'more') { W.classList.toggle('tb2', !W.classList.contains('tb2')); return; }
            // 툴바 ②
            if (a === 'table') return block('```\n<table style="width:100%;border-collapse:collapse">\n<tr><th style="border:1px solid #ddd;padding:6px">제목</th><th style="border:1px solid #ddd;padding:6px">제목</th></tr>\n<tr><td style="border:1px solid #ddd;padding:6px">내용</td><td style="border:1px solid #ddd;padding:6px">내용</td></tr>\n</table>\n```');
            if (a === 'hr') return block('---');
            if (a === 'align') return pop(b, menu([['c', '가운데 작은 글 @@'], ['r', '오른쪽 작은 글 @@>'], ['n', '보통 줄로']]), function (v) {
                eachLine(function (l) { var bd = l.replace(/^@@>?\s*/, ''); return v === 'c' ? '@@ ' + bd : v === 'r' ? '@@> ' + bd : bd; });
            });
            if (a === 'deco') return pop(b, menu([['box', '상자 (상태창 · 포스트잇)'], ['fold', '접기'], ['meta', '메시지 날짜 · 읽음'], ['hr', '구분선']]), function (v) {
                if (v === 'box') return eachLine(function (l) { return /^>\s?/.test(l) ? l : '> ' + l; });
                if (v === 'meta') return block('@@ 2026년 1월 1일\n@@> 읽음');
                run(v);
            });
            if (a === 'html') return block('```\n<div>\n\n</div>\n```', 1);
            if (a === 'phone') { phone = !phone; W.classList.toggle('phone', phone); b.classList.toggle('on', phone); grow(); return; }
            if (a === 'clear' && E) { E.keep(); return E.css(); }
            if (a === 'clear') { x = sel(); if (x.a === x.b) return state('지울 글을 고르고 눌러요', 'dirty'); var cl = x.v.slice(x.a, x.b).replace(/<\/?(span|i|b|u|s|strong|em)[^>]*>/gi, '').replace(/\*\*|\+\+|~~|==/g, ''); return put(cl, x.a, x.b, x.a, x.a + cl.length); }
            if (a === 'find') { var fb = $('.wr-find'); fb.hidden = !fb.hidden; b.classList.toggle('on', !fb.hidden); if (!fb.hidden) $('.wr-fq').focus(); else if (E) E.unmark(); return; }
            if (a === 'fnext') return find();
            if (a === 'frep' && E) { if ($('.wr-fq').value) $('.wr-fn').textContent = (E.swap1($('.wr-fq').value, $('.wr-fr').value) || 0) + '개 남음'; return; }
            if (a === 'frep') { var q = $('.wr-fq').value; x = sel(); if (q && x.v.slice(x.a, x.b) === q) put($('.wr-fr').value, x.a, x.b); return find(); }
            if (a === 'fall') { var q2 = $('.wr-fq').value; if (!q2) return; sync(); var n = cnt(q2), nt = ta.value.split(q2).join($('.wr-fr').value); if (!n) return; if (E) { E.set(nt); E.unmark(); } else put(nt, 0, ta.value.length, 0, 0); $('.wr-fn').textContent = n + '개 바꿈'; return; }
            if (a === 'help') return pop(b, '<div class="wr-helpbox">' +
                '<p><b>그냥 글</b> 나레이션 · <code>*나레이션*</code> 기울인 나레이션</p><p><code>이름표: 대사</code> (발행 설정 → 등장인물)</p>' +
                '<p><code>"대사"</code> 따옴표 대사 · <code>[이름: 내용]</code> 메시지 (] 까지 여러 줄)</p><p><code>**굵게**</code> <code>&lt;i&gt;기울임&lt;/i&gt;</code> <code>++밑줄++</code> <code>~~취소~~</code> <code>==형광==</code></p>' +
                '<p><code># 소제목</code> <code>---</code> <code>&gt; 상자</code> <code>- 목록</code> <code>@@ 가운데</code> <code>@@&gt; 오른쪽</code></p><p><code>+++ 제목</code> … <code>+++</code> 접기 · <code>![설명](사진)</code> · <code>♪ 제목 | 주소</code></p><p><code>```</code> 사이는 HTML (그대로 그려짐)</p></div>', function () {});
            if (a === 'galup') return pickFiles('image/*', true, function (fs) { askUp(fs).then(function () { if (W) gallery(); }).catch(picErr); });
            if (a === 'galpick') return pickPic(b.getAttribute('data-p'), b);
        }
        W.addEventListener('mousedown', function (e) { if (E && e.target.closest('.wr-tb button, .wr-pop button')) e.preventDefault(); });   // 툴바를 눌러도 고른 글이 안 풀리게
        // 사진 붙여넣기 · 끌어다 놓기
        W.addEventListener('paste', function (e) { if (e.target.closest('.wr-rich, .wr-ta') && e.clipboardData) askTalk(e.clipboardData.getData('text/plain')); }, true);
        function photos(l) { return Array.prototype.filter.call(l || [], function (f) { return /^image\//.test(f.type); }); }
        function drop(e, fs) { if (fs.length && TAB === 'up') { e.preventDefault(); return galAdd(fs); } if (!fs.length || !e.target.closest('.wr-body') || S.html) return; e.preventDefault(); addPics(fs); }
        W.addEventListener('paste', function (e) { var d = e.clipboardData, h = e.target === ta && S.html && d ? d.getData('text/plain') : ''; if (/<(!doctype|html|body)\b|data:image\//i.test(h)) { e.preventDefault(); var i = ta.selectionStart, j = ta.selectionEnd; return takeHtml(h, function (x) { ta.setRangeText(x, i, j, 'end'); }); } if (d && !d.getData('text/plain')) drop(e, photos(d.files)); });
        W.addEventListener('dragover', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') > -1) e.preventDefault(); });
        W.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); drop(e, photos(e.dataTransfer.files)); } });
        W.addEventListener('input', function (e) {
            var t = e.target;
            if (t === ta) { grow(); return changed(); }
            if (t.classList.contains('wr-title') || t.classList.contains('wr-sum')) return changed();
            if (t.classList.contains('wr-tagin')) return tagHint();
            if (t.classList.contains('wr-pw')) { S.pw = t.value; return changed(); }
            if (t.classList.contains('wr-chc')) { person(t, { c: t.value }); return changed(); }
            if (t.classList.contains('wr-chn')) { person(t, { name: t.value }); return changed(); }
            if (t.classList.contains('wr-fq')) { found(E ? E.find(t.value) : t.value ? cnt(t.value) : 0); if (!t.value) $('.wr-fn').textContent = ''; }
        });
        W.addEventListener('change', function (e) {
            var t = e.target;
            if (t.classList.contains('wr-board')) { S.board = t.value; upd(); if (isH() !== S.html && (isH() || !ta.value.trim())) setHtml(isH()); else prevSize(); return; }
            if (t.classList.contains('wr-date')) { S.date = t.value; line(); return changed(); }
            if (t.classList.contains('wr-at')) { S.at = t.value; line(); return changed(); }
            if (t.classList.contains('wr-chk')) {   // 이름표 바꿈
                var ok = t.closest('.wr-ch').getAttribute('data-k'), nk = t.value.trim();
                if (!nk || (nk !== ok && S.chars[nk])) { t.value = ok; return; }
                var nx = {}; Object.keys(S.chars).forEach(function (k) { nx[k === ok ? nk : k] = S.chars[k]; }); S.chars = nx; return upd();
            }
        });
        W.addEventListener('keydown', function (e) {
            if (e.target.classList.contains('wr-tagin') && (e.key === 'Enter' || e.key === ',')) {
                e.preventDefault(); addTag(e.target.value); e.target.value = ''; upd(); return $('.wr-tagin').focus();
            }
            if (e.target.classList.contains('wr-fq') && e.key === 'Enter') { e.preventDefault(); return find(); }
            if ((e.metaKey || e.ctrlKey) && E && rich.contains(e.target) && e.key.toLowerCase() === 's') { e.preventDefault(); return publish(); }
            if ((e.metaKey || e.ctrlKey) && e.target === ta) {
                var k = e.key.toLowerCase();
                if (k === 's') { e.preventDefault(); return publish(); }
                if (WRAP[k]) { e.preventDefault(); return wrap.apply(null, WRAP[k]); }
            }
            if (e.key === 'Escape') closePop();
        });
        W.addEventListener('focusout', function (e) { if (e.target.classList.contains('wr-tagin') && e.target.value.trim()) { addTag(e.target.value); setTimeout(function () { if (W) upd(); }, 0); } });

        /* ---------- 본문 불러오기 · 임시 저장 이어쓰기 ---------- */
        var MD = function () { try { return localStorage.getItem('wr_md') === '1'; } catch (e) { return false; } };
        line(); face();
        W.classList.toggle('html', S.html);
        if (window.matchMedia('(min-width: 900px)').matches) W.classList.add('tb2');
        (async function () {
            var body = '', me = W;
            if (old) { try { body = await C.loadText(old); } catch (e) { if (W !== me) return; off(); UI.say('본문을 불러오지 못해서 고치기를 열지 않았어요.\n' + e.message); return C.back(old.id); } }
            var dr = null, pick = !old && NEXT; NEXT = '';
            if (old) dr = await C.draft.get(draftKey).catch(function () { return null; });
            else { var dl = (await draftN()).filter(function (x) { return !isPost(x[0]) && (pick ? x[0] === pick : !x[1].m); })[0]; if (dl) { dr = dl[1]; var fk = draftKey; draftKey = dl[0]; } }   // 새 글: 목록에서 고른 것 · 아니면 쓰다 만 것 중 마지막
            if (W !== me) return; if (old) draftN();
            if (dr && dr.b != null && (dr.b !== body || (dr.t || '') !== $('.wr-title').value || (dr.s || '') !== $('.wr-sum').value) && (pick || await UI.yes('이 기기에 임시 저장된 글이 있어요 (' + new Date(dr.at).toLocaleString() + ').\n이어서 쓸까요?', { must: 1, ok: '이어 쓰기', no: old ? '처음부터' : '새로 쓰기' }))) {
                kept = dr.m || 0;
                body = dr.b; $('.wr-title').value = dr.t || ''; $('.wr-sum').value = dr.s || ''; if (dr.S) Object.assign(S, dr.S); line(); W.classList.toggle('html', S.html); dirty = !pick; state('임시저장한 글을 불러왔어요', 'draft');
            } else if (dr && old) C.draft.del(draftKey); else if (dr) { C.draft.set(draftKey, Object.assign(dr, { m: 1 })).catch(function () {}); draftKey = fk; }   // 안 이어 쓴 것은 목록에 남김
            if (W !== me) return;   // 그 사이 닫음
            ta.value = body; ta.placeholder = '본문 — 그냥 쓰면 나레이션 · 이름표: 대사 · **굵게** ++밑줄++ ~~취소~~ ==형광== (? 에 다 있어요)';
            grow(); count();
            if (!old && !body && isH()) S.html = true;
            if (S.html) await setHtml(true); else if (!MD()) await setRich(true); if (W !== me) return; face();
            if (!old) $('.wr-title').focus();
        })();
    }
    // 뒤로 가기 등으로 다른 화면이 되면 그냥 닫음 (임시 저장은 남아 있음)
    function shut() { if (W) OFF(); }
    window.Editor = { open: open, shut: shut, isOpen: function () { return !!W; } };
})();
