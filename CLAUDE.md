# 작업 규칙

GitHub Pages 정적 블로그 · 빌드 없음 · 바깥 코드와 저장소를 불러오지 않음.

- 화면 움직임은 `skin/skin.js` (+ `post.js` 글 도구 · `set.js` 설정 · `bgm.js` 음악 · `pick.js` 고르기 · `sample.js` 예시 · `kit.js` 공통 조각 = 두 곳 넘게 쓰는 것은 여기 하나만), 자료 · 저장 · 글쓰기는 `engine/` (파일마다 맨 위에 설명). 글꼴 = `font/` + `skin/font.css`.
- 색 · 자리 · 그림 같은 모양 원본은 이 저장소에 없음 → 사용자에게 받을 것. 원본을 여기에 평문으로 올리지 말 것 (한 번이라도 올리면 기록에 남음).
- `data/` · `site.json` 은 블로그 화면이 만듦. 손으로 고치거나 커밋하지 말 것. 예외 = `data/skin/` · `data/a/skin` 은 `.github/skin.py <원본 폴더>` 로만.
- 토큰 · 비밀번호 · 글 내용 · 개인 정보를 코드 · 커밋 메시지 · Actions 기록 · 이 파일에 적지 말 것.
- `index.html` 의 연결 허용 목록을 넓히거나 바깥 스크립트를 넣기 전에 사용자에게 물을 것.
- 글에서 온 것은 `esc()` 로. 새 화면 코드에 `onclick` 같은 속성은 안 돌아감.
- `guest/` · `guest` 브랜치는 다른 작업자 것.
- `.js` `.css` 를 고치면 `python3 .github/ver.py` 한 번 (모든 `?v=` 를 같은 숫자로 +1 · `skin.py` 는 알아서 함).
- 메뉴 종류 = 글 · 갤러리(`gal`) · HTML(`htm`): HTML 메뉴 = 글 하나가 통째 HTML · 받을 때 다듬기 · 목록 섬네일(맨 윗부분 `cd`) = `engine/card.js` · 그 메뉴에서만 뒤 배경이 바뀜(`html.stage`)
- Notice 안의 검은 탭 = Profile(`skin/duo.js`) · Prompt(`skin/prm.js`) · 둘이 같이 쓰는 읽기 · 고치기 · HTML 올리기 = `skin/slab.js`: 기본 글 · 그림은 잠긴 모양 묶음(`duo` `prm`)에 있어서 메뉴 · 예시를 지워도 남음(지워지게 바꾸지 말 것) · 고친 글은 탭마다 파일 하나(`site.duo` `site.prm`) · 고치기 = 탭 바로 밑 연필 하나로 그림과 글을 한 번에(칸마다 연필을 만들지 말 것) · 배경은 온통 검정(`html.noir`)
- 오른쪽 위 메뉴의 Banner = `skin/bnr.js`: 칸 셋(이 블로그 = 주소 복사 · 그림 저장 아이콘 / 내 다른 블로그 / 친구 · 뒤의 둘은 연필 화면에서 한 칸으로 합칠 수 있음) · 칸 이름과 배너 고치기 = 제목 옆 연필 하나로 (사용자 뜻) · 자료 `site.bnr`, 한 번도 안 고쳤으면 모양 묶음에 든 것 · 그림은 자르지 말 것 · 하트 모아 보기(`#tag/♥`)는 메뉴에서만 뺌
- 사진 올리기: 처음엔 늘 '메타데이터 지우기' 켜짐(새로 그려서 버림) · 사용자가 그때 끄면 그 사진만 원본 바이트 그대로(`upload` 의 keep) · 끈 것을 기억하지 말 것 · 바로 올리는 곳은 `UI.photo` 창, 갤러리 칸 · Notice 고치기는 그 자리 체크 · 표지 · 인물 사진 · HTML 속 사진 · 디자인 배경은 늘 지움
- 올리기 전: `node .github/tests/run.js` · `more.js` · `music.js` · `write.js` · `html.js` · `duo.js` · `prompt.js` · `meta.js` · `fold.js` · `banner.js` (동시에 돌려도 됨 · 가짜 저장소 = `fake.js`) · `python3 .github/check.py`
- 빨리 열기 = `index.html` 의 modulepreload(새 파일을 만들면 한 줄 더함) + `engine/data.js` `ahead`(처음에 필요한 자료를 한꺼번에 받기 시작) → 차례로 기다리게 되돌리지 말 것
- 나중에 저장되는 것(`D.quick`)에 넘기는 함수는 최신 자료에 **다시 실행됨** → 그 안에서 나중에 바뀔 수 있는 바깥 값(지금 보는 목록 등)을 읽지 말고 미리 잡아 둘 것
- 글쓰기는 어디서 닫든 `engine/write.js` `off` 하나 (임시 저장 · 나가기 경고 떼기)
- 강제 push 금지. 자세한 안내서는 사용자에게 받을 것.
- 화면 넘기기 = `skin/skin.js` `draw` 하나: 가려 둔 채 그리고 글꼴 · 보이는 사진 · 본문 · 배경이 다 온 다음 스르르(`ready` · 오래 걸리면 가는 선 `.wait`) → 준비 안 된 걸 먼저 보여 주지 말 것 · 새로 그리는 사진은 data-pic · data-src · data-bg 로
- 펴고 접기 = `skin/kit.js` `glide` 하나 (높이를 늘이지 않고 밀기만 · 높이 전환을 쓰면 아이폰에서 드르륵거림) · 탭 넘기는 칸(`.pgr`)은 화면 끝까지 넓게 (사파리가 칸 밖 그림 조각을 안 지움)
