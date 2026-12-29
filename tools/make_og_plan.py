#!/usr/bin/env python3
"""손님 플랜 링크(/car/plan/#p=…)의 카드 img/og_plan.png 와 그 주소의 페이지.
첫 메시지(인스타·틱톡 → 왓츠앱)에 쓰는 /car/ · /car/go/ 카드(og_car.png)와 한눈에 달라야 한다 (12/29 10:50 MOON).
카드를 바꾸면 V 도 올릴 것 (왓츠앱·카톡이 옛 그림을 기억함)."""
import base64, pathlib
from playwright.sync_api import sync_playwright
V = '20261229a'
here = pathlib.Path(__file__).parent; root = here.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
html = f"""<html><head><meta charset="utf-8"><style>
@font-face {{ font-family:P; font-weight:800; src:url(data:font/woff2;base64,{b64(here/'fonts/Pretendard-ExtraBold.woff2')}) }}
@font-face {{ font-family:P; font-weight:700; src:url(data:font/ttf;base64,{b64(here/'fonts/Pretendard-Bold.ttf')}) }}
*{{margin:0;box-sizing:border-box}} body{{width:1200px;height:630px;background:#BE1E2D;font-family:P;font-weight:700;color:#fff;position:relative;overflow:hidden}}
.logo{{position:absolute;left:80px;top:62px;width:210px}}
.t{{position:absolute;left:80px;top:236px;font-size:104px;font-weight:800;line-height:1.06;letter-spacing:-.025em}}
.b{{position:absolute;left:80px;bottom:62px;border-radius:999px;background:#F7C518;color:#1B1B1B;font-size:34px;height:72px;line-height:72px;padding:0 36px}}
.d{{position:absolute;right:80px;top:150px;width:290px;height:330px;background:#fff;border-radius:22px;padding:34px 30px;display:grid;gap:22px;align-content:start}}
.r{{display:grid;grid-template-columns:44px 1fr;gap:16px;align-items:center}} .r i{{height:44px;border-radius:10px;background:#F7C518}} .r u{{height:14px;border-radius:7px;background:#E4E2DE}}
.s{{border-top:4px solid #1B1B1B;padding-top:20px}} .s u{{display:block;height:26px;width:60%;margin-left:auto;border-radius:9px;background:#1B1B1B}}
</style></head><body><img class="logo" src="data:image/png;base64,{b64(here/'logo_white.png')}"><div class="t">My Korea<br>car plan</div>
<div class="d"><div class="r"><i></i><u></u></div><div class="r"><i></i><u></u></div><div class="r"><i></i><u></u></div><div class="s"><u></u></div></div>
<div class="b">Tap to see the days and the price</div></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(viewport={'width': 1200, 'height': 630})
    g.set_content(html); g.evaluate("Promise.all([document.fonts.load('800 20px P'),document.fonts.load('700 20px P')])"); g.wait_for_timeout(200); g.screenshot(path=str(root/'img/og_plan.png')); b.close()
S = 'https://arbatravelkorea.github.io'
(root/'car/plan').mkdir(exist_ok=True)
(root/'car/plan/index.html').write_text(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>My Korea car plan · ARBA Travel</title><meta name="robots" content="noindex"><link rel="icon" href="/img/favicon_red-32.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="ARBA Travel">
<meta property="og:title" content="My Korea car plan · ARBA Travel"><meta property="og:description" content="Tap to see the days, the car and the total price, or to change the plan.">
<meta property="og:url" content="{S}/car/plan/"><meta property="og:image" content="{S}/img/og_plan.png?v={V}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script>location.replace('/car/go/'+location.hash)</script></head>
<body><p><a href="/car/go/">Open the plan</a></p></body></html>
""", encoding='utf-8')
