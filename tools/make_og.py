#!/usr/bin/env python3
"""카톡·왓츠앱 링크 카드 (1200x630) — 2026-12-20 대표 확정 시안: 날짜 가장 크게 → 가이드·인원 → 첫 미팅 → Trip ID 작게.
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
@font-face {{ font-family:P; font-weight:700; src:url(data:font/ttf;base64,{b64('fonts/Pretendard-Bold.ttf')}) }}
@font-face {{ font-family:P; font-weight:500; src:url(data:font/ttf;base64,{b64('fonts/Pretendard-Medium.ttf')}) }}
* {{ margin:0; box-sizing:border-box }}
body {{ width:1200px; height:630px; background:#BE1E2D; font-family:P; font-weight:500; color:#fff; position:relative; overflow:hidden; white-space:nowrap }}
.sun {{ position:absolute; left:780px; top:-150px; width:540px; height:420px; border-radius:50%; background:#ECAC1B }}
.stripes {{ position:absolute; inset:0; background:repeating-linear-gradient(115deg, rgba(255,255,255,.05) 0 40px, transparent 40px 90px) }}
.wrap {{ position:absolute; left:80px; right:80px; top:62px }}
img {{ width:200px; display:block }}
.tags {{ display:flex; gap:11px; margin-top:64px }}
.tags div {{ border-radius:10px; padding:0 18px; height:46px; line-height:46px; font-size:26px; font-weight:700 }}
.tag {{ background:rgba(255,255,255,.25) }} .dest {{ background:#ECAC1B; color:#1A1A1A }} .new {{ background:#fff; color:#BE1E2D }}
.big {{ font-size:92px; font-weight:700; line-height:1.15; margin-top:26px; letter-spacing:-.01em; display:inline-block }}
.row {{ display:flex; align-items:center; gap:24px; margin-top:20px; font-size:40px }}
.guide {{ background:#fff; color:#BE1E2D; border-radius:99px; padding:0 27px; height:66px; line-height:66px; font-weight:700 }}
.foot {{ border-top:2px solid #fff; margin-top:30px; padding-top:18px }}
.meet {{ font-size:32px; line-height:1.3 }} .trip {{ font-size:27px; line-height:1.3; margin-top:8px; opacity:.88; display:inline-block }}
</style></head><body><div class="stripes"></div><div class="sun"></div><div class="wrap"><img src="data:image/png;base64,{b64('logo_white.png')}">
<div class="tags"><div class="tag">TOUR VOUCHER</div><div class="dest">{e(badge)}</div>{f'<div class="new">{e(c["latest"])}</div>' if c['latest'] else ''}</div>
<div class="big fit">{e(c['big'])}</div>
<div class="row"><span class="guide">{e(guide)} 가이드님</span><span>{e(c['pax'])}</span></div>
<div class="foot">{f'<div class="meet">첫 미팅&nbsp; {e(c["meet"])}</div>' if c['meet'] else ''}<div class="trip fit">{e(trip)}</div></div></div>
<script>document.fonts.ready.then(()=>{{for(const x of document.querySelectorAll('.fit')){{let s=parseFloat(getComputedStyle(x).fontSize);while(x.getBoundingClientRect().width>1040&&s>16)x.style.fontSize=(--s)+'px'}}document.body.dataset.ok=1}})</script></body></html>"""
(here / 'og').mkdir(exist_ok=True); (here / 'og' / '_og.html').write_text(html, encoding='utf-8')
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1200,height:630}}}});
await p.goto('file://{here}/og/_og.html');await p.waitForSelector('body[data-ok]');await p.screenshot({{path:{json.dumps(out)}}});await b.close()}})()"""
subprocess.run(['node', '-e', js], check=True)
print(out)
