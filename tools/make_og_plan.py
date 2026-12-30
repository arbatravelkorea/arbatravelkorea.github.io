#!/usr/bin/env python3
"""손님 플랜 링크의 고정 카드 페이지 /car/plan/. 그림 img/og_plan.png 는 tools/make_card_assets.py 가 만든다.
첫 메시지(인스타·틱톡 → 왓츠앱) 카드 og_car.png 와 달라야 한다 (12/29 10:50 MOON). 그림을 바꾸면 V 도 올릴 것."""
import pathlib
V = '20261229b'
root = pathlib.Path(__file__).parent.parent
S = 'https://arbatravelkorea.github.io'
(root/'car/plan').mkdir(exist_ok=True)
(root/'car/plan/index.html').write_text(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>My Korea car plan · ARBA Travel</title><meta name="robots" content="noindex"><link rel="icon" href="/img/favicon_red-32.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="ARBA Travel">
<meta property="og:title" content="My Korea car plan · ARBA Travel"><meta property="og:description" content="Tap to see the days, the car and the total price, or to change the plan.">
<meta property="og:url" content="{S}/car/plan/"><meta property="og:image" content="{S}/img/og_plan.png?v={V}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script>location.replace((/[?&]l=bm\\b/.test(location.search)?'/car/bm/':'/car/')+location.hash)</script></head>
<body><p><a href="/car/">Open the plan</a></p></body></html>
""", encoding='utf-8')
