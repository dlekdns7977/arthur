/* 화면 모양 (디자인은 여기와 skin.css 만 고침 · 자료와 저장은 engine/)
   함수마다 html 글자를 돌려줌 · 글에서 온 것은 꼭 esc() · 사진 칸 = data-pic="주소"(+ data-small) 를 주면 app.js 가 채움 · 바로 실행되는 속성(onclick …)은 막혀 있음
   d = { site: { title, sub }, boards, posts, owner, write } · href(p) = 글 주소 */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const href = p => '#' + p.board + '/' + p.n, day = d => String(d || '').replace(/-/g, '.');
const nameOf = (d, id) => (d.boards.find(b => b.id === id) || { name: id }).name, mark = p => p.hidden ? '<i class="mk">비공개</i>' : p.at ? '<i class="mk">예약</i>' : p.pin ? '<i class="mk">고정</i>' : '';
const pic = (r, small) => r ? `<span class="pic" data-pic="${esc(r)}"${small ? ' data-small' : ''}></span>` : '';

export const frame = (d, cur) => `<header class="top"><a class="logo" href="#">${esc(d.site.title || 'blog')}</a><nav>${d.boards.map(b => `<a href="#${esc(b.id)}"${b.id === cur ? ' class="on"' : ''}>${esc(b.name)}</a>`).join('')}</nav></header>
<main id="page"></main>${d.owner ? `<div class="own">${d.write ? '<a href="#write">글쓰기</a>' : ''}<a href="#manage">관리</a></div>` : ''}`;
export const row = (d, p) => `<a class="row" href="${esc(href(p))}">${pic(p.img, 1)}<span class="tx1"><b>${esc(p.title)}</b>${p.summary ? `<span>${esc(p.summary)}</span>` : ''}<small>${mark(p)}${esc(nameOf(d, p.board))} · ${esc(day(p.date))}</small></span></a>`;
export const home = d => `<section class="hero"><h1>${esc(d.site.title)}</h1>${d.site.sub ? `<p>${esc(d.site.sub)}</p>` : ''}</section><section class="rows">${d.posts.slice(0, 10).map(p => row(d, p)).join('') || '<p class="none">아직 글이 없어요</p>'}</section>`;
export const list = (d, title, posts, q, more) => `<h2 class="ttl">${esc(title)} <small>${posts.length}</small></h2><form class="find"><input name="q" value="${esc(q)}" placeholder="찾기" autocomplete="off" aria-label="찾기"></form><section class="rows">${posts.slice(0, more).map(p => row(d, p)).join('') || '<p class="none">글이 없어요</p>'}</section>${posts.length > more ? '<button type="button" class="more" data-more>더 보기</button>' : ''}`;
export const post = (d, p, prev, next) => `<article class="post"><header><small>${mark(p)}<a href="#${esc(p.board)}">${esc(nameOf(d, p.board))}</a> · ${esc(day(p.date))}</small><h1>${esc(p.title)}</h1>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}</header>
<div class="tx" id="body"></div>${p.tags ? `<p class="tags">${p.tags.map(t => `<a href="#tag/${encodeURIComponent(t)}">#${esc(t)}</a>`).join(' ')}</p>` : ''}
${d.write ? '<p class="acts"><button type="button" data-act="edit">고치기</button><button type="button" data-act="del">지우기</button></p>' : ''}
<nav class="pn">${next ? `<a href="${esc(href(next))}">← ${esc(next.title)}</a>` : '<i></i>'}${prev ? `<a href="${esc(href(prev))}">${esc(prev.title)} →</a>` : ''}</nav></article>`;
export const gate = () => `<form class="card" id="gate"><h1>비밀번호</h1><input type="password" name="pw" autocomplete="current-password" placeholder="비밀번호" required><p class="err" role="alert"></p><button>들어가기</button></form>`;
export const note = (t, again) => `<div class="card"><p>${esc(t)}</p>${again ? '<button type="button" data-again>다시 시도</button>' : ''}</div>`;
