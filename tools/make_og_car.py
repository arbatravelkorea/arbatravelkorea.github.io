#!/usr/bin/env python3
"""전용차량(Korea private car) 페이지 링크 카드: img/og_car.png
모양은 2026-12-25 대표 승인 ARBA 디자인(흰 바탕 · 빨간 로고 · 오른쪽 위 노란 원 · 아래 빨간 줄 · 제목 둘째 줄 빨강).
카드를 바꾸면 tools/car_base.html 의 og:image ?v= 값도 같이 올릴 것 (왓츠앱·인스타가 옛 그림을 기억함)"""
import base64, pathlib, json, subprocess
here = pathlib.Path(__file__).parent; root = here.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
fonts, logo = here / 'fonts', here / 'logo_red.png'
html = f"""<html><head><meta charset="utf-8"><style>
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
<div class="body"><div class="reg">Seoul · Busan · Jeju</div><div class="t">Korea private car<br><em>with driver</em></div>
<div class="apps"><div class="app">Price your trip in a minute</div><div class="app">Halal list</div><div class="app">Prayer stops</div></div></div></div></body></html>"""
f = root / 'img' / '_og_car.html'; f.write_text(html, encoding='utf-8'); o = root / 'img' / 'og_car.png'
js = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});await p.goto('file://'+" + json.dumps(str(f)) + ");await p.evaluate(()=>Promise.all([document.fonts.load('800 20px P'),document.fonts.load('700 20px P')]));await p.waitForTimeout(150);await p.screenshot({path:" + json.dumps(str(o)) + "});await b.close()})()"
subprocess.run(['node', '-e', js], check=True); f.unlink(); print(o)
