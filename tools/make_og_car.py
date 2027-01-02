#!/usr/bin/env python3
"""전용차량(Korea private car) 페이지 링크 카드: img/og_car.png
모양은 2026-12-25 대표 승인 ARBA 디자인(흰 바탕 · 빨간 로고 · 오른쪽 위 노란 원 · 아래 빨간 줄 · 제목 둘째 줄 빨강).
카드를 바꾸면 tools/car_base.html 의 og:image ?v= 값도 같이 올릴 것 (왓츠앱·인스타가 옛 그림을 기억함)"""
import base64, pathlib, json, subprocess
here = pathlib.Path(__file__).parent; root = here.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
fonts, logo = here / 'fonts', here / 'logo_red.png'
CARDS = [('og_car.png', 'Korea private car', 'with driver', ['Price your trip in a minute', 'Halal list', 'Prayer stops']),
         ('og_car_ms.png', 'Private car Korea', 'dengan driver', ['Kira harga dalam seminit', 'Senarai halal', 'Singgah solat']),   # 말레이어 페이지 /car/bm/ (12/30 MOON)
         # 당일 투어 페이지 /daytrip/ 와 /daytrip/bm/ (12/30 MOON 시안). 그림을 바꾸면 tools/gen_daytrip.py 의 OGV 를 올린다
         ('og_daytrip.png', 'Airport transfers', 'and day trips', ['Your own car and driver', 'Halal list', 'Prayer stops']),
         ('og_daytrip_ms.png', 'Transfer airport', 'dan day trip', ['Kereta dan driver sendiri', 'Senarai halal', 'Singgah solat']),
         # 예약한 손님의 여행 안내 /trip/ 와 기사님 운행 안내 /drive/ (2027-01-02 MOON). 그림을 바꾸면 두 index.html 의 ?v= 를 올린다
         ('og_trip.png', 'Your Korea trip', 'car and driver', ['Pick-up times', 'Halal list', 'Places to see']),
         ('og_drive.png', '손님 운행 안내', '기사님 확인용', ['만나는 시각과 장소', '기도 시간', '할랄 식당'], '서울 · 부산 · 제주')]
def card(name, t1, t2, tags, reg='Seoul · Busan · Jeju'): return f"""<html><head><meta charset="utf-8"><style>
@font-face {{ font-family:P; font-weight:800; src:url(data:font/woff2;base64,{b64(fonts/'Pretendard-ExtraBold.woff2')}) }}
@font-face {{ font-family:P; font-weight:700; src:url(data:font/ttf;base64,{b64(fonts/'Pretendard-Bold.ttf')}) }}
*{{margin:0;box-sizing:border-box}} body{{width:1200px;height:630px;background:#fff;font-family:P;font-weight:700;color:#1B1B1B;position:relative;overflow:hidden;white-space:nowrap}}
.sun{{position:absolute;right:-110px;top:-170px;width:380px;height:380px;border-radius:50%;background:#F7C518}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:18px;background:#BE1E2D}}
.wrap{{position:absolute;left:80px;right:80px;top:60px;bottom:62px;display:flex;flex-direction:column}} .logo{{width:228px;display:block}}
.body{{margin-top:auto}}
.reg{{display:inline-block;border-radius:999px;background:#F7C518;font-size:28px;height:54px;line-height:54px;padding:0 26px;margin-bottom:20px}}
.t{{font-size:88px;font-weight:800;line-height:1.08;letter-spacing:-.025em}} .t em{{font-style:normal;color:#BE1E2D}}
.apps{{display:flex;gap:14px;margin-top:34px}} .app{{border:2.5px solid #E4E2DE;border-radius:999px;padding:12px 28px;font-size:29px}}
</style></head><body><div class="sun"></div><div class="bar"></div><div class="wrap"><img class="logo" src="data:image/png;base64,{b64(logo)}">
<div class="body"><div class="reg">{reg}</div><div class="t">{t1}<br><em>{t2}</em></div>
<div class="apps">{''.join(f'<div class="app">{x}</div>' for x in tags)}</div></div></div></body></html>"""
for c in CARDS:
    f = root / 'img' / '_og_car.html'; f.write_text(card(*c), encoding='utf-8'); o = root / 'img' / c[0]
    js = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});await p.goto('file://'+" + json.dumps(str(f)) + ");await p.evaluate(()=>Promise.all([document.fonts.load('800 20px P'),document.fonts.load('700 20px P')]));await p.waitForTimeout(150);await p.screenshot({path:" + json.dumps(str(o)) + "});await b.close()})()"
    subprocess.run(['node', '-e', js], check=True); f.unlink(); print(o)
