# RIFTARC

직접 만든 게임 모음. 로그인하지 않아도 모든 게임을 할 수 있습니다.

https://jaycestart.github.io/riftarc/

## 통합 계정 (`account.js`)

포털과 모든 게임이 `/riftarc/account.js` 하나를 함께 쓴다. 고치면 모든 게임이 함께 바뀐다. 계정은 Firebase 프로젝트 `mirinae-raid` 에 있다. Matevio 는 별도 계정이다.

- `PV.user` 지금 로그인한 사람 `{uid,id}` 또는 `null`, `PV.on((user,이유,전 사람)=>…)` 로그인·로그아웃 알림
- `PV.open()` 로그인 창(로그인했으면 내 계정 창), `PV.pillWhen(()=>메뉴 화면인가)` 구석 로그인 단추
- `const S=PV.sync('게임키',{name,get,set,played,sum,reset})` 기록을 `users/<계정>/<게임키>` 에 맞춘다. 기록이 바뀌면 `S.touch()`. `soft:true` 면 묻지 않고 계정 것을 쓴다
- `PV.beforeLogout(함수)` 로그아웃 전에 저장 올리기

새 게임이 서버에 다른 칸을 만들면 `removeAccount` 에도 그 칸을 더해야 계정을 지울 때 함께 지워진다. `privacy.html` 도 맞춰 고친다.
서버 규칙 원본은 `mirinae2/database.rules.json` 이고, 바꾸면 Firebase 콘솔에 붙여 넣어야 한다.

## 화면과 ARC

- `games.js` 게임 목록. 잠시 내린 게임은 맨 아래 `OFF` 에 적는다(소개, 조작법, 기기, 랭킹 점수, 업적). 게임을 더하면 여기에 한 칸 더하고 `shots/` 에 사진을 넣는다
- `app.js` `app.css` 포털 화면. `#/g/게임` `#/rank` `#/talk` `#/me` `#/news` `#/mod`(관리자)
- `arc.js` 레벨·업적·일일 미션·통계·랭킹·접속 상태. `account.js` 가 모든 게임에서 저절로 불러온다. 게임은 한 판이 끝날 때 `window.PV&&PV.play&&PV.play({w:이겼으면 1,v:점수})` 만 부른다
- 사진: `node tools/capture.mjs <폴더> [게임,게임]` 으로 찍고 `python tools/pack.py <폴더>` 로 줄인다. 첫 화면의 큰 사진은 `HERO=1` 로 한 번 더 찍어 `python tools/pack.py <폴더> <큰 사진 폴더>` 로 넣는다(`shots/<게임>-hero.webp`)
- 서버 규칙: `python tools/rules.py` 가 `mirinae2/database.rules.json` 에 RIFTARC 규칙을 더한다. 게임을 더하면 이 파일의 `GAMES` 와 `SCORE` 에도 더한다. 랭킹은 규칙이 점수의 범위와 간격만 막으므로 상품을 걸지 않는다
- `account.js` `arc.js` `games.js` `app.js` `app.css` 를 고치면 `?v=` 숫자를 올린다
