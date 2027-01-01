/* 글 기호 → 화면. 빈 줄 = 문단 나누기 · 이어진 줄은 한 문단
   Txt.render(글, { chars }) → { html, blocks }   chars = { 이름표: { name 보이는 이름, img, c 색, me 내 쪽 } }
   up 1 = *나레이션* 줄을 기울이지 않음 (줄 안의 *기울임* 은 그대로)
   talk 1 = 캐릭터 글: 이름 | "대사" · 다음 줄 (번역) · 이름 없는 대사 + 번역 = 기본 인물 색만 (이름은 안 붙임) · <상태창 …/> (status.js) · 인물 = Txt.cast() → { who: [{ n, al 글 속 이름들, c 색, me 이름 없는 대사 색의 주인, b 글쓰기에 늘 보임 }], st 상태창 틀 }
   사진 = ![설명](pic:<번호>/<이름>/<열쇠>) · 바깥 주소 사진은 안 그림 */
(function () {
    'use strict';
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

    var OK_CSS = /^(color|background-color|background|font-size|font-weight|padding|border-radius)$/;
    function safeStyle(st) {
        return String(st || '').split(';').map(function (x) { return x.split(':'); }).filter(function (x) {
            return x.length === 2 && OK_CSS.test(x[0].trim()) && /^[#\w\s.,()%-]+$/.test(x[1].trim());
        }).map(function (x) { return x[0].trim() + ':' + x[1].trim(); }).join(';');
    }
    function safeUrl(u) {
        u = String(u || '').trim();
        return /^pic:\d+\/[0-9a-f]{20}\/[\w-]{43}$/.test(u) ? u : '';
    }

    // 줄 안 꾸미기: **굵게** <i>기울임</i> *기울임* ++밑줄++ ~~취소~~ ==형광== <span style="…">
    function tagOf(o) { return o.charAt(0) === '<' ? 'span' : o.split('|')[0]; }
    function openOf(o) { if (o.charAt(0) === '<') return o; var p = o.split('|'); return '<' + p[0] + (p[1] ? ' class="' + p[1] + '"' : '') + '>'; }
    function inline(s) {
        var out = '', open = [], i = 0, m;
        var closeTo = function (k) {   // k 번째까지 닫고, 그 위에 열려 있던 건 다시 열기
            var again = open.slice(k + 1);
            for (var a = open.length - 1; a >= k; a--) out += '</' + tagOf(open[a]) + '>';
            open.length = k;
            again.forEach(function (o) { out += openOf(o); open.push(o); });
        };
        var tog = function (key) {
            var k = open.lastIndexOf(key);
            if (k > -1) closeTo(k); else { out += openOf(key); open.push(key); }
        };
        var raw = /^[+\-\s]*\+[+\-\s]*$/.test(s);   // + 와 - 만 있는 줄은 밑줄 기호로 안 봄 
        while (i < s.length) {
            var r = s.slice(i);
            if (r.startsWith('**')) { tog('b'); i += 2; continue; }
            if (!raw && r.startsWith('++')) { tog('u'); i += 2; continue; }
            if (r.startsWith('~~')) { tog('s'); i += 2; continue; }
            if (r.startsWith('==')) { tog('mark'); i += 2; continue; }
            if (r.charAt(0) === '*' && (open.indexOf('i|n') > -1 || /^\*[^*\s]/.test(r) && r.indexOf('*', 1) > 1)) { tog('i|n'); i += 1; continue; }
            if ((m = /^<(\/?)(b|i|u|s|strong|em)\s*>/i.exec(r))) {
                var t = { strong: 'b', em: 'i' }[m[2].toLowerCase()] || m[2].toLowerCase();
                if (!m[1] ? open.indexOf(t) < 0 : open.indexOf(t) > -1) tog(t);
                i += m[0].length; continue;
            }
            if ((m = /^<span\s+style\s*=\s*["']([^"']*)["']\s*>/i.exec(r))) {
                var o = '<span style="' + esc(safeStyle(m[1])) + '">'; out += o; open.push(o); i += m[0].length; continue;
            }
            if ((m = /^<\/span\s*>/i.exec(r))) {
                var k = -1; for (var a = open.length - 1; a >= 0; a--) if (open[a].charAt(0) === '<') { k = a; break; }
                if (k > -1) closeTo(k);
                i += m[0].length; continue;
            }
            if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)/.exec(r))) {
                var u = safeUrl(m[2]);
                out += u ? '<img class="tx-img-i" data-src="' + esc(u) + '" alt="' + esc(m[1]) + '">' : esc(m[0]);
                i += m[0].length; continue;
            }
            if ((m = /^https?:\/\/[^\s<>"')\]]+/.exec(r))) {
                out += '<a href="' + esc(m[0]) + '" target="_blank" rel="noopener noreferrer">' + esc(m[0]) + '</a>'; i += m[0].length; continue;
            }
            out += esc(r.charAt(0)); i++;
        }
        for (var z = open.length - 1; z >= 0; z--) out += '</' + tagOf(open[z]) + '>';
        return out;
    }

    /* ---------- 캐릭터 글 ---------- */
    var DLG = /^(?:\*\*([^*|｜│]{1,40})\*\*|(\p{L}[^|｜│"“”‘’*<>:：]{0,40}?))\s*[|｜│]\s*(\S.*)$/u, TR = /^[(（]([\s\S]*)[)）]$/, QT = /^["“]/, ETC = ['#9a7fbd', '#c27f9b', '#b0923a', '#5597a0', '#b08463'];
    var cast = function () { return window.Txt.cast() || {}; };
    /* 이름 → 인물 (그대로 같은 것 먼저 · 없으면 들어 있는 것) */
    function who(n) { var x = n.trim().toLowerCase(), l = cast().who || [], all = function (p) { return [p.n, p.pn].concat(p.al || []).filter(Boolean).map(function (a) { return a.toLowerCase(); }); }; return l.find(function (p) { return all(p).indexOf(x) > -1; }) || l.find(function (p) { return all(p).some(function (a) { return a.length > 1 && x.indexOf(a) > -1; }); }); }
    var hue = function (p) { return p && /^#[0-9a-f]{6}$/i.test(p.c || '') ? p.c : ''; }, etc = function (n) { var h = 0; for (var i = 0; i < n.length; i++) h = h * 31 + n.charCodeAt(i) >>> 0; return ETC[h % ETC.length]; };
    /* 한 줄 → { n 보일 이름, c 색, t 대사, p 앞 기호 } · 이름 없는 따옴표는 다음에 (번역) 이 있을 때만 */
    function say(t, next) {
        var m = DLG.exec(t); if (m) { var n = (m[1] || m[2]).trim(), p = who(n); if (p && n === p.pn) n = p.n; return { n: n, c: hue(p) || etc(n), t: m[3], p: t.slice(0, t.length - m[3].length) }; }
        if (QT.test(t) && TR.test(next || '')) { var b = (cast().who || []).find(function (x) { return x.me; }); return { n: '', c: hue(b), t: t, p: '' }; } return null;
    }
    var after = function (L, i) { for (var j = i + 1; j < L.length; j++) if (L[j].trim()) return j; return -1; }, nextOf = function (L, i) { var j = after(L, i); return j < 0 ? '' : L[j].trim(); };
    /* 이미지 키워드 {{img::…}} · {{이미지}} 는 여기서 안 씀 → 그림도 글자도 안 나옴 (혼자 있는 줄은 줄째) */
    var PICK = '\\{\\{\\s*(?:img|image|pic|photo|이미지|사진|그림)\\s*(?:[:：|=][^{}\\n]*)?\\}\\}', PL = new RegExp('^[ \\t]*(?:' + PICK + '[ \\t]*)+(?:\\n|$)', 'gim'), PI = new RegExp('[ \\t]?' + PICK, 'gi');
    /* 번역 앞에 붙어 오는 <br> 은 줄바꿈으로 ("…"<br>(번역) · 다음 줄 <br>(번역)) */
    var BR = /(^|["”][*_]{0,3})[ \t]*(?:<br\s*\/?>\s*)+(?=[(（])/gim;
    var bare = function (s) { return String(s || '').replace(/\r/g, '').replace(PL, '').replace(PI, '').replace(BR, function (a, q) { return q ? q + '\n' : ''; }); };
    /* 캐릭터 글인지: { say 대사 수, st 상태창 수, no 등록 안 한 이름들 } (아니면 null) */
    function talkIn(src) {
        var o = { say: 0, st: 0, no: [] };
        each(bare(src).split('\n'), function (s, n) { o.say++; if (n && !who(n) && o.no.indexOf(n) < 0) o.no.push(n); }, function () { o.st++; });
        return o.say || o.st ? o : null;
    }
    /* 대사 줄마다 fn(say 결과, 이름, 줄 번호) · 상태창마다 st() · ``` 안은 건너뜀 */
    function each(L, fn, st) {
        var f = false; for (var i = 0; i < L.length; i++) { var t = L[i].trim(); if (/^```/.test(t)) { f = !f; continue; } if (f) continue;
            var k = window.Txt.st ? window.Txt.st.lines(L, i) : 0; if (k) { if (st) st(); i += k - 1; continue; } var m = DLG.exec(t), s = say(t, nextOf(L, i)); if (s && (!m || /^["“]/.test(m[3]))) fn(s, m ? (m[1] || m[2]).trim() : '', i); }
    }
    /* 줄 전체가 *나레이션* · mixed = 그런 줄과 대사가 같이 있는 글인지 */
    var isNar = function (t) { return /^\*[^*]+\*$/.test(t.replace(/\*\*([^*]*)\*\*/g, '$1')); };
    function mixed(src) { var o = talkIn(src); return !!(o && o.say) && bare(src).split('\n').some(function (x) { return isNar(x.trim()); }); }
    /* 글에 나온 사람: { none 이름 없는 대사 수, l: [{ n 이름, c 색, k 대사 수 }] } */
    function castIn(src) {
        var o = { none: 0, l: [] }; each(bare(src).split('\n'), function (s, n) { if (!n) { o.none++; return; } var p = who(n), nm = p ? p.n : n, x = o.l.find(function (y) { return y.n === nm; }); if (x) x.k++; else o.l.push({ n: nm, c: s.c, k: 1 }); }); return o;
    }
    /* 이름 없는 대사를 전부 n 의 대사로 */
    function named(src, n) { var L = bare(src).split('\n'); each(L, function (s, m, i) { if (!m) L[i] = L[i].replace(/^\s*/, '$&' + n.replace(/\$/g, '$$$$') + ' | '); }); return L.join('\n'); }

    // 나레이션 문단을 끊는 줄 (다른 덩어리의 시작)
    var SPECIAL = /^(```|\+\+\+(\s|$)|-{3,}$|\*{3,}$|_{3,}$|#{1,3}(?!#)\S|#{1,3}\s|@@|!\[[^\]]*\]\([^)\s]+\)$|♪\s|>(\s|$)|\[[^:\]\n]{1,20}[:：]|[-•]\s|\*\s)/;
    var ROLE_NOW = null;
    function isSpecial(t) { return SPECIAL.test(t) || (ROLE_NOW && ROLE_NOW.test(t)); }
    /* 대사 줄에 예전 이름(pn)으로 적힌 것은 새 이름으로 보임 (원문은 그대로) */
    function newName(src) { var l = (cast().who || []).filter(function (p) { return p.pn && src.indexOf(p.pn) > -1; }); return l.length ? src.split('\n').map(function (s) { var m = DLG.exec(s.trim()), n = m && (m[1] || m[2]).trim(), p = m && l.find(function (q) { return q.pn === n; }); return p ? s.replace(n, p.n) : s; }).join('\n') : src; }
    function render(src, opt) {
        src = newName(String(src || ''));
        opt = opt || {};
        var chars = opt.chars || {}, me = ['나'];
        var names = Object.keys(chars).filter(function (k) { return /^[^\s:：[\]*#>@]{1,12}$/.test(k); });
        var ROLE = !names.length ? /(?!)/ : new RegExp('^(' + names.map(function (n) { return n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')\\s*[:：]\\s?');
        var col = function (c) { return /^#[0-9a-f]{6}$/i.test(c.c || '') ? ' style="--c:' + c.c + '"' : ''; };
        ROLE_NOW = ROLE;
        names.forEach(function (k) { if (chars[k].me) me.push(k.replace(/\s/g, ''), String(chars[k].name || '').replace(/\s/g, '')); });
        var meSet = me.filter(Boolean);

        var L = (opt.talk ? bare(src) : String(src || '').replace(/\r/g, '')).split('\n'), out = [], blocks = [], i = 0;
        var depth = 0;
        var push = function (h) { out.push(h); };

        while (i < L.length) {
            var line = L[i], t = line.trim(), m;
            if (!t) { i++; continue; }
            if (opt.talk) {
                var sn = window.Txt.st.lines(L, i), sy;
                if (sn) { blocks.push(window.Txt.st.draw(window.Txt.st.read(L.slice(i, i + sn).join('\n').replace(/^\s*```.*\n|\n\s*```\s*$/g, '').trim()))); push('<div class="tx-html tx-st" data-b="' + (blocks.length - 1) + '"></div>'); i += sn; continue; }
                if ((sy = say(t, nextOf(L, i)))) {
                    var tj = after(L, i), tr = tj > -1 && TR.exec(L[tj].trim());
                    push('<p class="tx-dl" style="' + (sy.c ? '--c:' + sy.c : '') + '">' + (sy.n ? '<b class="tx-dn">' + esc(sy.n) + '</b> | ' : '') + inline(sy.t) + (tr ? '<span class="tx-tr">' + inline(tr[1]) + '</span>' : '') + '</p>'); i = (tr ? tj : i) + 1; continue;
                }
            }
            // ``` html 블록 ```
            if (/^```/.test(t)) {
                var buf = []; i++;
                while (i < L.length && !/^```\s*$/.test(L[i].trim())) { buf.push(L[i]); i++; }
                i++;
                blocks.push(buf.join('\n'));
                push('<div class="tx-html" data-b="' + (blocks.length - 1) + '"></div>');
                continue;
            }
            // +++ 접기 제목  …  +++
            if ((m = /^\+\+\+(?:\s+(\S.*))?$/.exec(t))) {
                if (m[1]) { push('<details class="tx-fold"><summary>' + inline(m[1]) + '</summary><div class="tx-fold-in">'); depth++; }
                else if (depth) { push('</div></details>'); depth--; }
                i++; continue;
            }
            if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { push('<hr class="tx-hr">'); i++; continue; }
            if ((m = /^(#{1,3})(?!#)\s*(\S.*)$/.exec(t))) { push('<h' + (m[1].length + 2) + ' class="tx-h">' + inline(m[2]) + '</h' + (m[1].length + 2) + '>'); i++; continue; }
            if ((m = /^@@(>?)\s*(.*)$/.exec(t))) { push('<p class="tx-meta' + (m[1] ? ' r' : '') + '">' + inline(m[2]) + '</p>'); i++; continue; }
            if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(t))) {
                var u = safeUrl(m[2]);
                push('<figure class="tx-fig">' + (u ? '<img data-src="' + esc(u) + '" alt="">' : '') + (m[1] ? '<figcaption>' + inline(m[1]) + '</figcaption>' : '') + '</figure>');
                i++; continue;
            }
            if ((m = /^♪\s*(.*?)\s*\|\s*(https?:\/\/\S+)$/.exec(t))) {
                push('<p class="tx-bgm"><a href="' + esc(m[2]) + '" target="_blank" rel="noopener noreferrer">♪ ' + esc(m[1] || 'BGM') + '</a></p>'); i++; continue;
            }
            // > 상자 (이어진 줄 한 상자)
            if (/^>(\s|$)/.test(t)) {
                var q = [];
                while (i < L.length && /^>(\s|$)/.test(L[i].trim())) { q.push(L[i].trim().replace(/^>\s?/, '')); i++; }
                push('<div class="tx-box">' + q.map(function (x) { return x ? '<p>' + inline(x) + '</p>' : '<p class="sp"></p>'; }).join('') + '</div>');
                continue;
            }
            // 메시지 [이름: 내용] (] 나올 때까지 여러 줄) — 이어진 메시지 · 빈 줄 · @@ 한 묶음
            if (/^\[[^:\]\n]{1,20}[:：]/.test(t)) {
                var rows = [];
                while (i < L.length) {
                    var tl = L[i].trim(), mm;
                    if (!tl) { i++; continue; }
                    if ((mm = /^@@(>?)\s*(.*)$/.exec(tl))) { rows.push({ meta: mm[2], r: !!mm[1] }); i++; continue; }
                    mm = /^\[([^:\]\n]{1,20})[:：]\s?(.*)$/.exec(tl);
                    if (!mm) break;
                    var who = mm[1].replace(/\s/g, ''), body = [mm[2]], closed = /\]$/.test(mm[2]);
                    i++;
                    while (!closed && i < L.length) { body.push(L[i]); closed = /\]\s*$/.test(L[i]); i++; }
                    var txt = body.join('\n').replace(/\]\s*$/, '');
                    rows.push({ me: meSet.indexOf(who) > -1, txt: txt });
                }
                // 묶음 뒤 빈 줄들은 위 while 에서 넘김
                push('<div class="tx-im">' + rows.map(function (r, k) {
                    if (r.meta != null) return '<p class="tx-meta' + (r.r ? ' r' : '') + '">' + inline(r.meta) + '</p>';
                    var nx = rows[k + 1], end = !nx || nx.meta != null || nx.me !== r.me;
                    var img = /^!\[[^\]]*\]\(([^)\s]+)\)$/.exec(r.txt.trim()), u2 = img && safeUrl(img[1]);
                    return '<div class="imr ' + (r.me ? 'me' : 'pt') + (end ? ' end' : '') + '">' + (u2 ? '<img class="imimg" data-src="' + esc(u2) + '" alt="">'
                        : '<p class="imb">' + r.txt.split('\n').map(inline).join('<br>') + '</p>') + '</div>';
                }).join('') + '</div>');
                continue;
            }
            // 목록
            if (/^[-•]\s+/.test(t) || (/^\*\s+/.test(t) && !/^\*[^*]+\*$/.test(t))) {
                var li = [];
                while (i < L.length && (/^[-•]\s+/.test(L[i].trim()) || (/^\*\s+/.test(L[i].trim()) && !/^\*[^*]+\*$/.test(L[i].trim())))) { li.push(L[i].trim().replace(/^[*\-•]\s+/, '')); i++; }
                push('<ul class="tx-ul">' + li.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</ul>');
                continue;
            }
            // 대사 (등장인물 이름표: …) — 이어진 같은 사람 줄은 한 덩어리
            if ((m = ROLE.exec(t))) {
                var who2 = m[1], ls = [t.slice(m[0].length)];
                i++;
                while (i < L.length) { var n2 = ROLE.exec(L[i].trim()); if (!n2 || n2[1] !== who2) break; ls.push(L[i].trim().slice(n2[0].length)); i++; }
                var c = chars[who2] || {}, st = col(c);
                if (c.img) {
                    push('<div class="tx-say has-av' + (c.me ? ' me' : '') + '"' + st + '><span class="tx-av" data-bg="' + esc(safeUrl(c.img)) + '"></span><div class="tx-say-in">' +
                        (c.name ? '<span class="tx-name">' + esc(c.name) + '</span>' : '') +
                        ls.map(function (x) { return '<p class="tx-bub">' + inline(x) + '</p>'; }).join('') + '</div></div>');
                } else {
                    push(ls.map(function (x) { return '<p class="tx-say"' + st + '><span class="tx-name">' + esc(c.name || who2) + '</span> ' + inline(x) + '</p>'; }).join(''));
                }
                continue;
            }
            // 나레이션 — 빈 줄 없이 이어진 줄은 한 문단 (줄바꿈만)
            var para = [];
            while (i < L.length) {
                var tn = L[i].trim();
                if (!tn || (para.length && (isSpecial(tn) || opt.talk && (say(tn, nextOf(L, i)) || window.Txt.st.lines(L, i))))) break;
                para.push(!isNar(tn) ? inline(tn) : opt.up ? inline(tn.slice(1, -1)) : '<i class="n">' + inline(tn.slice(1, -1)) + '</i>');
                i++;
            }
            var allI = para.every(function (x) { return x.indexOf('<i class="n">') === 0; });
            push('<p class="tx-n' + (allI ? ' i' : '') + '">' + (allI ? para.map(function (x) { return x.replace(/^<i class="n">|<\/i>$/g, ''); }) : para).join('<br>') + '</p>');
        }
        while (depth-- > 0) push('</div></details>');
        return { html: out.join('\n'), blocks: blocks };
    }

    window.Txt = { render: render, inline: inline, esc: esc, say: say, who: who, hue: hue, etc: etc, talkIn: talkIn, castIn: castIn, named: named, mixed: mixed, bare: bare, cast: function () { return null; } };
})();
