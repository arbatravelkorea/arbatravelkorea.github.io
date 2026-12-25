#!/usr/bin/env python3
"""할랄 식당 리스트 OG 카드: img/halal/og_<en|ko>[_<지역조합>].png
모양은 2026-12-25 대표 승인 ARBA 새 디자인: 흰 바탕 · 새 빨간 로고 · 오른쪽 위 노란 원 · 아래 빨간 줄 · 제목 둘째 줄 빨강.
지역 조합 6가지(COMBOS)마다 노란 지역 배지를 제목 위에 넣는다. 예: Seoul+Jeju
지도 아이콘은 ARBA 자체 디자인(지도 핀) — 네이버·구글 공식 로고는 상표라 쓰지 않음
카드를 바꾸면 tools/gen_halal.py 의 OGV 와 halal/**/index.html 의 og:image ?v= 값도 같이 올릴 것 (카톡·왓츠앱이 옛 그림을 기억함)"""
import base64, pathlib, json, subprocess
here = pathlib.Path(__file__).parent; root = here.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
fonts, logo = here / 'fonts', here / 'logo_red.png'
REG = [('seoul', 'Seoul', '서울'), ('jeju', 'Jeju', '제주'), ('busan', 'Busan', '부산')]
COMBOS = [('seoul',), ('jeju',), ('busan',), ('seoul', 'busan'), ('seoul', 'jeju'), ('seoul', 'jeju', 'busan')]  # 사용자 지정 6가지 (외곽 제외)
NAME = {s: (en, ko) for s, en, ko in REG}
PIN = lambda c, bg: f'''<svg viewBox="0 0 48 48" width="50" height="50"><circle cx="24" cy="24" r="24" fill="{bg}"/>
<path d="M24 10c-5.8 0-10.5 4.6-10.5 10.3C13.5 28 24 37.5 24 37.5S34.5 28 34.5 20.3C34.5 14.6 29.8 10 24 10z" fill="{c}"/><circle cx="24" cy="20.2" r="4" fill="#fff"/></svg>'''
LANG = {'en': ('Halal &amp; Muslim Friendly<br><em>Restaurants in Korea</em>', 80, 'Naver Map', 'Google Maps'),
        'ko': ('할랄&amp;무슬림 프렌들리<br><em>식당 리스트</em>', 94, '네이버지도', '구글맵')}
def label(slugs, lang):
    n = [NAME[s][0 if lang == 'en' else 1] for s in slugs]
    return '+'.join(n)
def html(lang, slugs):
    title, fs, n1, n2 = LANG[lang]
    badge = f'<div class="reg">{label(slugs, lang)}</div>' if slugs else ''
    return f"""<html><head><meta charset="utf-8"><style>
@font-face {{ font-family:P; font-weight:800; src:url(data:font/woff2;base64,{b64(fonts/'Pretendard-ExtraBold.woff2')}) }}
@font-face {{ font-family:P; font-weight:700; src:url(data:font/ttf;base64,{b64(fonts/'Pretendard-Bold.ttf')}) }}
*{{margin:0;box-sizing:border-box}} body{{width:1200px;height:630px;background:#fff;font-family:P;font-weight:700;color:#1B1B1B;position:relative;overflow:hidden;white-space:nowrap}}
.sun{{position:absolute;right:-110px;top:-170px;width:380px;height:380px;border-radius:50%;background:#F7C518}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:18px;background:#BE1E2D}}
.wrap{{position:absolute;left:80px;right:80px;top:60px;bottom:62px;display:flex;flex-direction:column}} .logo{{width:228px;display:block}}
.body{{margin-top:auto}}
.reg{{display:inline-block;border-radius:999px;background:#F7C518;font-size:28px;height:54px;line-height:54px;padding:0 26px;margin-bottom:20px}}
.t{{font-size:{fs}px;font-weight:800;line-height:1.1;letter-spacing:-.025em}} .t em{{font-style:normal;color:#BE1E2D}}
.apps{{display:flex;gap:14px;margin-top:34px}} .app{{display:flex;align-items:center;gap:14px;border:2.5px solid #E4E2DE;border-radius:999px;padding:8px 28px 8px 10px;font-size:29px}}
</style></head><body><div class="sun"></div><div class="bar"></div><div class="wrap"><img class="logo" src="data:image/png;base64,{b64(logo)}">
<div class="body">{badge}<div class="t">{title}</div>
<div class="apps"><div class="app">{PIN('#03A94D', '#E3F6EA')}{n1}</div><div class="app">{PIN('#1A73E8', '#E6EFFD')}{n2}</div></div></div></div></body></html>"""
out_dir = root / 'img' / 'halal'; out_dir.mkdir(parents=True, exist_ok=True)
combos = [()] + COMBOS
jobs = []
for lang in ('en', 'ko'):
    for c in combos:
        name = f'og_{lang}' + ('_' + '-'.join(c) if c else '')
        f = out_dir / f'_{name}.html'; f.write_text(html(lang, c), encoding='utf-8'); jobs.append((str(f), str(out_dir / f'{name}.png')))
js = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});for(const [f,o] of " + json.dumps(jobs) + "){await p.goto('file://'+f);await p.evaluate(()=>Promise.all([document.fonts.load('800 20px P'),document.fonts.load('700 20px P')]));await p.waitForTimeout(150);await p.screenshot({path:o});}await b.close()})()"
subprocess.run(['node', '-e', js], check=True)
for f, _ in jobs: pathlib.Path(f).unlink()
print(len(jobs), 'cards')
