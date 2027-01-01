/* 상태창: 글 속 <이름표 칸="값" … /> → HTML 틀에 값을 채움 (text.js 다음에 불러옴 · 모양 원본은 여기 없음)
   틀 = HTML + {{칸}} · {{#칸}}있을 때만{{/칸}} · {{^칸}}없을 때만{{/칸}} · {{*칸}}한 줄마다 {{n}} {{.}}{{/칸}} · {{*칸|posts}}빈 줄로 나뉜 덩어리마다 {{name}} {{.}}{{/칸}}
   칸 뒤에 |모양 = d(D+숫자) pc(0~100%) md(달.날) one(줄바꿈 없이 한 줄로) q(따옴표 빼기) p(괄호 빼기) on(ON · OFF) num(숫자가 있을 때만) ok(없음 · N/A 는 빈 것으로) fit:다른칸(둘의 길이로 글자 크기) · 목록은 |숫자 = 몇 줄까지
   값은 늘 글자로만 들어감 · 스크립트는 안 돎 · 그림자 칸(shadow) 안이라 블로그 모양과 안 섞임 */
(function () {
    'use strict';
    var T = window.Txt, esc = T.esc;
    var TAG = /^<([A-Z][A-Za-z0-9]{0,30})((?:\s+[A-Za-z_][\w-]*\s*=\s*(?:"[^"]*"|'[^']*'|\{[^{}]*\}))+)\s*(\/?)>/;
    var un = function (s) { return String(s).replace(/&#(x?)([0-9a-f]+);/gi, function (m, x, n) { n = parseInt(n, x ? 16 : 10); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; }).replace(/&(quot|apos|lt|gt|nbsp|amp);/g, function (m, k) { return { quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', amp: '&' }[k]; }); };
    var nl = function (s) { return String(s == null ? '' : s).replace(/<br\s*\/?>/gi, '\n').replace(/\\n/g, '\n').replace(/\r/g, '').trim(); };
    /* 글이 상태창으로 시작하면 { tag, v 값들, n 글자 수 } */
    function read(s) {
        var m = TAG.exec(s); if (!m) return null; var v = {}, n = m[0].length, end = m[3] ? null : /^\s*<\/([A-Za-z0-9]+)>/.exec(s.slice(n));
        if (!m[3]) { if (!end || end[1] !== m[1]) return null; n += end[0].length; }
        m[2].replace(/([A-Za-z_][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^{}]*)\})/g, function (_, k, a, b, c) { v[k] = nl(un(a != null ? a : b != null ? b : c.trim().replace(/^(["'`])([\s\S]*)\1$/, '$2'))); });
        return { tag: m[1], v: v, n: n };
    }
    /* 줄들에서 i 번째 줄부터 상태창이면 몇 줄인지 (``` 로 감싼 것도) */
    function lines(L, i) {
        if (/^\s*```\w*\s*$/.test(L[i]) && /^\s*<[A-Z]/.test(L[i + 1] || '')) { var n0 = lines(L, i + 1); return n0 && /^\s*```\s*$/.test(L[i + 1 + n0] || '') ? n0 + 2 : 0; }
        if (!/^\s*<[A-Z]/.test(L[i])) return 0; var s = L.slice(i, i + 400).join('\n'), a = s.search(/\S/), r = read(s.slice(a)); if (!r) return 0;
        var k = a + r.n; while (k < s.length && s[k] !== '\n') { if (/\S/.test(s[k])) return 0; k++; } return s.slice(0, k).split('\n').length;
    }
    var one = function (s) { return s.replace(/\s*\n\s*/g, ' '); };
    var F = {
        d: function (s) { return !s ? '-' : /^d\s*\+/i.test(s) ? s.replace(/^d\s*\+\s*/i, 'D+') : /^\d+$/.test(s) ? 'D+' + s : s; },
        pc: function (s) { var n = parseInt(s.replace(/[^0-9-]/g, ''), 10); return isNaN(n) ? '-' : Math.max(0, Math.min(100, n)) + '%'; },
        md: function (s) { return s.replace(/^\d{4}\s*[-./년]\s*/, '').replace(/^(\d{1,2})\s*[-/월]\s*(\d{1,2})일?/, '$1.$2'); },
        one: one, q: function (s) { return one(s).replace(/^["“”']+|["“”']+$/g, ''); }, p: function (s) { return one(s).replace(/^[(（]+|[)）]+$/g, ''); },
        on: function (s) { return /^(착용|on|true|1|o|yes)$/i.test(s) ? 'ON' : 'OFF'; }, num: function (s) { return /[1-9]/.test(s) ? s : ''; }, ok: function (s) { return /^(n\/?a|-|없음|sfw)$/i.test(s) ? '' : s; },
        fit: function (s, v, k) { var n = s.length + (v[k] || '').length; return String(n > 12 ? 14 : n > 8 ? 16 : 19); }
    };
    var use = function (v, k, f) { var s = v[k] || '', a = (f || '').split(':'), fn = F[a[0]]; return fn ? fn(s, v, a[1]) : s; };
    function tree(code) {
        var re = /\{\{([#^*/]?)\s*([\w.-]+)\s*(?:\|\s*([\w:]+)\s*)?\}\}/g, root = [], st = [root], at = 0, m;
        while ((m = re.exec(code))) { var top = st[st.length - 1]; top.push(code.slice(at, m.index)); at = re.lastIndex; if (m[1] === '/') { if (st.length > 1) st.pop(); } else { var x = { t: m[1], k: m[2], f: m[3] || '', l: [] }; top.push(x); if (m[1]) st.push(x.l); } }
        st[st.length - 1].push(code.slice(at)); return root;
    }
    var blocks = function (s) { return s.split(/\n\s*\n/).map(function (b) { return b.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }).filter(function (b) { return b.length; }).map(function (b) { return { name: b.length > 1 ? b[0].split(/\s*[·•|▲]/)[0].trim() : '', '.': (b.length > 1 ? b.slice(1) : b).join(' ') }; }); };
    function run(l, v) {
        return l.map(function (x) {
            if (typeof x === 'string') return x; var s = use(v, x.k, x.f);
            if (!x.t) return esc(s).replace(/\n/g, '<br>'); if (x.t === '#') return s ? run(x.l, v) : ''; if (x.t === '^') return s ? '' : run(x.l, v);
            var a = x.f === 'posts' ? blocks(s) : s.split('\n').map(function (y) { return y.trim(); }).filter(Boolean).slice(0, +x.f || 99).map(function (y) { return { '.': y }; });
            return a.map(function (o, i) { return run(x.l, Object.assign({}, v, o, { n: ('0' + (i + 1)).slice(-2) })); }).join('');
        }).join('');
    }
    var keys = function (code) { var o = []; (function go(l) { l.forEach(function (x) { if (typeof x === 'string') return; if (!/^(\.|n|name)$/.test(x.k) && o.indexOf(x.k) < 0) o.push(x.k); go(x.l); }); })(tree(code)); return o; };
    var PLAIN = '<style>.s{font-size:12.5px;line-height:1.7;border:solid rgba(128,128,128,.3);border-width:1px 0;padding:12px 2px}.s b{display:block;font-weight:600;margin-bottom:6px}dl{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;margin:0}dt{opacity:.55}dd{margin:0}</style>';
    /* 상태창 → 그릴 html · 모르는 이름표는 칸 이름과 값만 보이는 표로 */
    function draw(r) {
        var x = (T.cast().st || []).find(function (y) { return y.tag === r.tag && y.code && !y.off; });
        return x ? run(tree(x.code), r.v) : PLAIN + '<div class="s"><b>' + esc(r.tag) + '</b><dl>' + Object.keys(r.v).filter(function (k) { return r.v[k]; }).map(function (k) { return '<dt>' + esc(k) + '</dt><dd>' + esc(r.v[k]).replace(/\n/g, '<br>') + '</dd>'; }).join('') + '</dl></div>';
    }
    function put(el, html) { var h = el.shadowRoot || el.attachShadow({ mode: 'open' }); h.innerHTML = '<style>:host{display:block;contain:content}img{max-width:100%;height:auto}</style>' + html; h.querySelectorAll('script,iframe,object,embed,form,base,meta,link').forEach(function (x) { x.remove(); }); return h; }
    window.Txt.st = { read: read, lines: lines, draw: draw, put: put, keys: keys, fill: function (code, v) { return run(tree(code), v); } };
})();
