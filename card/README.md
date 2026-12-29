# 손님 플랜 카드 서버 (Cloudflare Workers 무료)
손님 플랜 링크를 붙여넣으면 이름·날짜·인원·합계가 든 카드가 뜬다 (12/29 11:03 MOON). 저장하는 것은 없다.

- `worker.js` 서버. `/p` 카드 페이지, `/i` 카드 그림. `#p=` 뒤의 플랜은 서버로 가지 않는다.
- `bg.bin` · `font.bin` 그림 재료. 디자인을 바꾸면 `python3 tools/make_card_assets.py`로 다시 만들고 `worker.js`의 `q.set('v', …)` 숫자를 올린다.
- 올리기: Cloudflare가 이 저장소의 `main`을 보고 스스로 올린다(설정 `wrangler.jsonc`). 키를 저장소에 넣지 않는다.
- 주소가 정해지면 `tools/gen_car_go.py`의 `CARD`에 적는다. 비어 있으면 고정 카드(`/car/plan/`)를 쓴다.
