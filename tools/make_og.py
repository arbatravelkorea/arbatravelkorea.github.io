#!/usr/bin/env python3
"""카톡·왓츠앱 링크 카드 (1200x630) — 내용 순서는 2026-12-20 대표 확정 시안 그대로: 날짜 가장 크게 → 가이드·인원 → 첫 미팅 → Trip ID 작게.
모양은 2026-12-25 대표 승인 ARBA 새 디자인: 흰 바탕 · 새 빨간 로고 · 오른쪽 위 노란 원 · 아래 빨간 줄 · 검정 굵은 글씨.
사용: make_og.py TRIPID GUIDE PERIOD DEST out.png --json <지침서.json> [--latest M/D] [--off "1/2"]
⛔ --json 을 꼭 넣을 것 (없으면 인원·첫 미팅 줄이 빠짐). DEST = Seoul | Busan | Jeju | Seoul+Busan | Seoul+Jeju"""
import sys, base64, pathlib, subprocess, json, html as H
here = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(here))
from card_info import opts, info
pos, o = opts(sys.argv[1:]); trip, guide, period, dest, out = pos[:5]
c = info(o, dest, period); e = H.escape
if not o.get('json'): print('⚠️ --json 없이 만듦: 인원·첫 미팅 줄이 빠졌습니다. 지침서 JSON 경로를 --json 으로 넣어 다시 만드세요.', file=sys.stderr)
badge = ' + '.join(x.strip() for x in dest.split('+')).upper() + (f" · {c['n']}" if c['n'] else '')
b64 = lambda p: base64.b64encode((here / p).read_bytes()).decode()
html = f"""<html><head><meta charset="utf-8"><style>
@font-face {{ font-family:P; font-weight:800; src:url(data:font/woff2;base64,{b64('fonts/Pretendard-ExtraBold.woff2')}) }}
@font-face {{ font-family:P; font-weight:700; src:url(data:font/ttf;base64,{b64('fonts/Pretendard-Bold.ttf')}) }}
@font-face {{ font-family:P; font-weight:500; src:url(data:font/ttf;base64,{b64('fonts/Pretendard-Medium.ttf')}) }}
* {{ margin:0; box-sizing:border-box }}
body {{ width:1200px; height:630px; background:#fff; font-family:P; font-weight:500; color:#1B1B1B; position:relative; overflow:hidden; white-space:nowrap }}
.sun {{ position:absolute; right:-110px; top:-170px; width:380px; height:380px; border-radius:50%; background:#F7C518 }}
.bar {{ position:absolute; left:0; right:0; bottom:0; height:18px; background:#BE1E2D }}
.wrap {{ position:absolute; left:80px; right:80px; top:60px; bottom:62px; display:flex; flex-direction:column }}
.logo {{ width:228px; display:block }}
.tags {{ display:flex; gap:10px; margin-top:44px }}
.pill {{ border-radius:999px; padding:0 22px; height:50px; line-height:50px; font-size:25px; font-weight:700 }}
.tag {{ border:2.5px solid #1B1B1B; line-height:45px; letter-spacing:.04em }} .dest {{ background:#F7C518 }} .new {{ background:#BE1E2D; color:#fff }}
.big {{ font-size:100px; font-weight:800; line-height:1.12; margin-top:18px; letter-spacing:-.03em; display:inline-block; align-self:flex-start }}
.row {{ display:flex; align-items:center; gap:22px; margin-top:16px; font-size:40px; font-weight:700 }}
.guide {{ background:#BE1E2D; color:#fff; border-radius:999px; padding:0 30px; height:68px; line-height:68px }}
.foot {{ border-top:2px solid #E4E2DE; margin-top:26px; padding-top:16px }}
.meet {{ font-size:32px; line-height:1.3 }} .meet b {{ color:#BE1E2D; font-weight:700; margin-right:14px }}
.trip {{ font-size:26px; line-height:1.3; margin-top:6px; color:#62646A; display:inline-block }}
</style></head><body><div class="sun"></div><div class="bar"></div><div class="wrap"><img class="logo" src="data:image/png;base64,{b64('logo_red.png')}">
<div class="tags"><div class="pill tag">TOUR VOUCHER</div><div class="pill dest">{e(badge)}</div>{f'<div class="pill new">{e(c["latest"])}</div>' if c['latest'] else ''}</div>
<div class="big fit">{e(c['big'])}</div>
<div class="row"><span class="guide">{e(guide)} 가이드님</span><span>{e(c['pax'])}</span></div>
<div class="foot">{f'<div class="meet"><b>첫 미팅</b>{e(c["meet"])}</div>' if c['meet'] else ''}<div class="trip fit">{e(trip)}</div></div></div>
<script>document.fonts.ready.then(()=>{{for(const x of document.querySelectorAll('.fit')){{let s=parseFloat(getComputedStyle(x).fontSize);while(x.getBoundingClientRect().width>1040&&s>16)x.style.fontSize=(--s)+'px'}}document.body.dataset.ok=1}})</script></body></html>"""
(here / 'og').mkdir(exist_ok=True); (here / 'og' / '_og.html').write_text(html, encoding='utf-8')
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1200,height:630}}}});
await p.goto('file://{here}/og/_og.html');await p.waitForSelector('body[data-ok]');await p.screenshot({{path:{json.dumps(out)}}});await b.close()}})()"""
subprocess.run(['node', '-e', js], check=True)
print(out)
