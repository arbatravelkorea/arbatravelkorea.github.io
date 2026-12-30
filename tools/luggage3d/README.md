# /car/ 입체 짐 그림
만들기: npm i three esbuild && npx esbuild main.js --bundle --minify --format=esm --target=es2020 --outfile=../../car/luggage3d.js
가방 기준(몇 개까지 싣는지)은 tools/car_base.html 의 cap()·UNITS 하나만 고친다. 차 모양·좌석 자리는 pack.js.
