#!/usr/bin/env python3
"""할랄 식당 리스트 페이지 생성기 (v2, 2026-10-29 사용자 정리 시트 기준).
Usage: gen_halal.py <가이드용.csv> <repo_root> <손님용.csv>   (시트 탭 가이드용 gid 1637922198 / 손님용 gid 1140049188)
  sheet.csv = 'ARBA 할랄 식당 리스트' 구글시트 CSV (export?format=csv&gid=1637922198)
  시트 칸: ID, 지역(서울/부산/제주), Area, 식당명, Name, 네이버지도, 구글맵, 기도(가능/불가), 상태, 마지막 확인
  -> halal/index.html (한국어 전체)        halal/en/index.html (English 전체)
     halal/<seoul|busan|jeju>/index.html, .../en/index.html = 같은 목록, 해당 지역 필터가 미리 선택됨
- 어느 칸이든 '폐업'·'중단'이 있으면 제외
- 구글맵 칸이 비어 있으면 '식당명 + 지역' 구글맵 검색 링크를 자동으로 만든다
- '마지막 확인' 칸의 메모(날짜·폐업 제외)는 한국어 카드에만 ※로 표시"""
import csv, sys, html, re, pathlib, datetime, urllib.parse

src, root = sys.argv[1], pathlib.Path(sys.argv[2])
src_en = sys.argv[3] if len(sys.argv) > 3 else src  # 손님용 탭 CSV (없으면 가이드용과 같은 목록)
rows = list(csv.DictReader(open(src, encoding='utf-8-sig')))
BASE = 'https://arbatravelkorea.github.io'
REG = [('서울', 'seoul', 'Seoul'), ('제주', 'jeju', 'Jeju'), ('부산', 'busan', 'Busan'), ('외곽', 'outer', 'Outskirts')]  # 필터 순서
NOTE_EN = {'1일전 예약한경우만 할랄로 준비 가능': 'Halal only if booked 1 day in advance'}
KO2 = {k: (s, en) for k, s, en in REG}
e = lambda s: html.escape(str(s or ''), quote=True)
g = lambda r, k: (r.get(k) or '').strip()
OGV = '20261225a'  # 카드 이미지 바꾸면 올려서 카톡·왓츠앱 캐시 회피
today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')

alive = lambda rs: [r for r in rs if g(r, '식당명') and not any(re.search(r'폐업|중단|삭제', v or '') for v in r.values())]
items = alive(rows)
items_en = alive(list(csv.DictReader(open(src_en, encoding='utf-8-sig'))))
# 영문 지역 이름은 시트 Area 칸 값을 따른다
for _r in items:
    if g(_r, '지역') in KO2 and g(_r, 'Area'):
        KO2[g(_r, '지역')] = (KO2[g(_r, '지역')][0], g(_r, 'Area'))
REG = [(k, s_, KO2[k][1]) for k, s_, _ in REG]

CSS = '''
:root{--red:#BE1E2D;--red-soft:#FBECEE;--gold:#F7C518;--bg:#FFFFFF;--card:#fff;--fg:#1B1B1B;--muted:#62646A;--line:#E4E2DE;--soft:#F6F5F3;
--pray:#0E7A43;--pray-bg:#E3F4EA;--gmap:#1B1B1B;--link:#BE1E2D;--f:"Be Vietnam Pro","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#141414;--card:#1D1D1D;--fg:#F2F1EF;--muted:#A9ABB0;--line:#373737;--soft:#262626;--red:#F0606C;--red-soft:#3A1C20;--pray:#6FD9A0;--pray-bg:#163A27;--gmap:#F2F1EF;--link:#F0606C;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#141414;--card:#1D1D1D;--fg:#F2F1EF;--muted:#A9ABB0;--line:#373737;--soft:#262626;--red:#F0606C;--red-soft:#3A1C20;--pray:#6FD9A0;--pray-bg:#163A27;--gmap:#F2F1EF;--link:#F0606C;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 var(--f);-webkit-text-size-adjust:100%}
.wrap{max-width:680px;margin:0 auto;padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))}
header .wrap{padding-block:16px 18px}
.brand{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:13px;font-weight:500;color:var(--muted)}
.brand img{display:block;height:40px;width:auto}
h1{word-break:keep-all;margin:22px 0 8px;font-size:clamp(28px,8vw,40px);line-height:1.1;font-weight:700;letter-spacing:-.02em;text-wrap:balance}
h1 em{font-style:normal;color:var(--red)}
.sub{font-size:13.5px;color:var(--muted)}.sub a{color:var(--link)}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);border-block:1px solid var(--line);padding-block:10px}
.chips{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chip{flex:0 0 auto;white-space:nowrap;font:600 14px var(--f);padding:8px 14px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--fg);cursor:pointer;min-height:40px}
.chip[aria-pressed=true]{background:var(--red);border-color:var(--red);color:#fff}
.chip.pray[aria-pressed=true]{background:var(--pray);border-color:var(--pray);color:#fff}
main .wrap{padding-block:16px 40px}
.legend{font-size:13.5px;color:var(--muted);margin:0 0 12px;background:var(--red-soft);border-radius:16px;padding:12px 14px}
.count{font-size:13px;font-weight:600;color:var(--muted);margin:2px 0 12px}
ol{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.card{background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:16px}
.card[hidden]{display:none}
.top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.nm{margin:0;font-size:18px;font-weight:700;line-height:1.3;letter-spacing:-.01em}.nm small{display:block;font-size:13px;font-weight:400;color:var(--muted);margin-top:2px;letter-spacing:0}
.badge{flex:none;font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;white-space:nowrap;background:var(--pray-bg);color:var(--pray)}
.reg{flex:none;font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:var(--soft);color:var(--muted)}
.tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.note{margin:10px 0 0;font-size:13px;color:var(--red);font-weight:600}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.act{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:999px;font-weight:700;font-size:15px;text-decoration:none;text-align:center}
.nav{background:var(--gold);color:#1B1B1B}
.gmap{background:var(--card);color:var(--gmap);border:1.5px solid var(--line)}
.ct{display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap}.who{flex:1 1 auto;font-size:14px;color:var(--muted)}.who b{color:var(--fg)}
.cbtn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 16px;border-radius:999px;font-weight:700;font-size:14px;text-decoration:none}
.cbtn.call{background:var(--pray-bg);color:var(--pray)}.cbtn.sms{background:var(--soft);color:var(--fg)}
.ph{display:block;width:calc(100% + 32px);margin:-16px -16px 14px;aspect-ratio:16/10;object-fit:cover;border-radius:15px 15px 0 0;background:var(--soft)}
.empty{padding:30px 0;text-align:center;color:var(--muted)}
footer{text-align:center;font-size:12px;color:var(--muted);padding-block:0 30px}
a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
'''

JS = '''
if(new URLSearchParams(location.search).get('for')==='driver'){document.querySelectorAll('.ct,.card .note').forEach(x=>x.remove());document.querySelector('.legend').textContent='ARBA가 고른 할랄·무슬림 프렌들리 식당입니다. 손님과 골라 주세요. 식사비는 손님이 냅니다.'}
const cards=[...document.querySelectorAll('.card')],cnt=document.getElementById('cnt'),pb=document.getElementById('pray');
// 지역은 여러 개 선택 가능. 처음 선택: 주소 ?r=seoul,jeju  >  페이지 기본값(data-reg)  >  전체
const qp=new URLSearchParams(location.search).get('r');
let regs=new Set((qp!==null?qp:(document.body.dataset.reg||'')).split(',').map(x=>x.trim()).filter(Boolean)),pray=false;
function sync(){document.querySelectorAll('#fr .chip[data-v]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===''?regs.size===0:regs.has(x.dataset.v))));pb.setAttribute('aria-pressed',String(pray))}
function run(){let n=0;cards.forEach(c=>{const ok=(regs.size===0||regs.has(c.dataset.r))&&(!pray||c.dataset.p==='1');c.hidden=!ok;if(ok)n++});cnt.textContent=cnt.dataset.t.replace('#',n);document.getElementById('none').hidden=n>0;sync()}
document.getElementById('fr').addEventListener('click',ev=>{const b=ev.target.closest('.chip');if(!b)return;if(b===pb){pray=!pray}else if(b.dataset.v===''){regs.clear()}else{regs.has(b.dataset.v)?regs.delete(b.dataset.v):regs.add(b.dataset.v)}run()});
run();
'''

def gmap(r):
    u = g(r, '구글맵')
    if u: return u
    name, reg = g(r, '식당명'), g(r, '지역')
    query = name if (reg in name or reg == '외곽') else f'{name} {reg}'
    return 'https://www.google.com/maps/search/?api=1&query=' + urllib.parse.quote(query)

def photo(r):
    u = g(r, '사진')
    m = re.search(r'drive\.google\.com/(?:file/d/|open\?id=|uc\?id=)([\w-]+)', u)
    if m: return f'https://lh3.googleusercontent.com/d/{m.group(1)}=w800'
    return u if u.startswith('http') else ''

def note(r):
    v = g(r, '마지막 확인')
    if not v or re.fullmatch(r'[\d\-./ ]+', v): return ''
    return v

# 담당자 연락처 (한국어 가이드용 페이지에만). 시트에 '담당자','담당자 전화' 칸이 생기면 시트 값이 우선
CONTACTS = {}
_cp = pathlib.Path(__file__).with_name('halal_contacts.csv')
if _cp.exists():
    for _c in csv.DictReader(open(_cp, encoding='utf-8-sig')):
        CONTACTS[_c['식당명'].strip()] = _c

def contact(r):
    c = dict(CONTACTS.get(g(r, '식당명'), {}))
    if g(r, '담당자 전화'):
        c.update({'담당자': g(r, '담당자'), '전화': g(r, '담당자 전화'), '문자': g(r, '문자') or 'O'})
    return c

# 문자하기 → 식당 예약 양식 자동 입력 (지침서에서 열면 ?g=가이드&n=손님&tl=&inf=&h=호텔&ha=주소 로 채움, 날짜는 빈칸)
SMSJS = r'''
(function(){var P=new URLSearchParams(location.search),en=P.get('en')==='1'||document.documentElement.lang==='en';
function iv(k){var v=P.get(k);return v===null||v===''?null:+v;}
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a.cbtn.sms');if(!a||!window.ATK_SMS)return;
var dl=a.getAttribute('data-dl')==='1',b=window.ATK_SMS({en:en,name:P.get('g')||'',date:null,meal:'',guests:iv('n'),tl:iv('tl')||0,inf:iv('inf')||0,dl:dl,hotel:dl?(P.get('h')||''):'',addr:dl?(P.get('ha')||''):'',time:''});
a.setAttribute('href','sms:'+a.getAttribute('data-num')+'?&body='+encodeURIComponent(b));},true);})();
'''

def dl_attr(r, c):  # 배달 식당(신촌버거 등) → 문자 양식이 배달 양식
    t = ' '.join([g(r, '식당명'), g(r, 'Name'), g(r, '메모'), c.get('추가메모') or ''])
    return ' data-dl="1"' if re.search(r'배달|버거|delivery|burger', t, re.I) else ''

def page(lang, preset):
    ko = lang == 'ko'
    cards = []
    for r in (items if ko else items_en):
        reg = g(r, '지역'); slug, reg_en = KO2.get(reg, ('', reg))
        name = g(r, '식당명') if ko else (g(r, 'Name') or g(r, '식당명'))
        sub = g(r, 'Name') if ko else g(r, '식당명')
        p = g(r, '기도') == '가능'
        nv = g(r, '네이버지도')
        if not nv.startswith('http'): nv = ''
        tags = (f'<span class="badge">{"기도 가능" if ko else "Prayer available"}</span>' if p else '') + f'<span class="reg">{e(reg if ko else reg_en)}</span>'
        nt = (g(r, '메모') or note(r)) if ko else (g(r, '영문 메모') or NOTE_EN.get(note(r), ''))
        c = contact(r) if ko else {}
        if ko and c.get('추가메모'): nt = (nt + ' / ' if nt else '') + c['추가메모']
        note_html = f'<p class="note">※ {e(nt)}</p>' if nt else ''
        ct = ''
        if c.get('전화'):
            num = re.sub(r'[^\d+]', '', c['전화'])
            sms = (c.get('문자') or 'O').strip().upper() not in ('X', 'N', '불가', '없음')
            ct = (f'<div class="ct"><span class="who">담당 <b>{e(c.get("담당자") or "")}</b></span>'
                  f'<a class="cbtn call" href="tel:{num}">전화하기</a>' + (f'<a class="cbtn sms" href="sms:{num}" data-num="{num}"{dl_attr(r, c)}>문자하기</a>' if sms else '') + '</div>')
        acts = (f'<a class="act nav" href="{e(nv)}" target="_blank" rel="noopener">{"네이버지도" if ko else "Naver Map"}</a>' if nv else '') + \
               f'<a class="act gmap" href="{e(gmap(r))}" target="_blank" rel="noopener">{"구글맵" if ko else "Google Maps"}</a>'
        s = ' '.join([g(r, '식당명'), g(r, 'Name'), reg, reg_en]).lower()
        ph = photo(r)
        img = f'<img class="ph" src="{e(ph)}" alt="{e(name)}" loading="lazy">' if ph else ''
        cards.append(f'<li class="card" data-r="{slug}" data-p="{1 if p else 0}" data-s="{e(s)}">{img}<div class="top"><h2 class="nm">{e(name)}<small>{e(sub)}</small></h2>'
                     f'<div class="tags">{tags}</div></div>{note_html}{ct}<div class="acts"{"" if nv else " style=grid-template-columns:1fr"}>{acts}</div></li>')
    chips = f'<button type="button" class="chip" data-v="">{"전체" if ko else "All"}</button>' + ''.join(
        f'<button type="button" class="chip" data-v="{s}">{e(k if ko else en)}</button>' for k, s, en in REG) + \
        f'<button type="button" class="chip pray" id="pray">{"🕌 기도 가능" if ko else "🕌 Prayer available"}</button>'
    pre = dict((s, (k, en)) for k, s, en in REG).get(preset)
    if ko:
        title = '할랄&무슬림 프렌들리 식당 리스트'
        desc = '서울·부산·제주 · 네이버지도·구글맵 바로 연결 · ARBA Travel Korea'
        legend = '식사가 패키지에 포함되어 있을 경우 버젯 1인 평균 15,000원. 프라이빗 투어는 손님과 협의하여 식당 방문. 리스트 밖 식당은 회사 보고 후 방문.'
    else:
        title = 'Halal & Muslim Friendly Restaurants in Korea'
        desc = 'Seoul · Busan · Jeju · open in Naver Map or Google Maps · ARBA Travel Korea'
        legend = 'Halal & Muslim friendly restaurants selected by ARBA. Tap a map button for phone number, opening hours and directions (Naver Map works best in Korea and supports English).'
    depth = '../' if preset else ''
    if ko:
        other = f'<a href="{"en/"}">English</a>'
    else:
        other = f'<a href="../">한국어</a>'
    og = f'{BASE}/img/halal/og_{"ko" if ko else "en"}{("_" + preset) if preset in COMBOS else ""}.png?v={OGV}'
    url = f'{BASE}/halal/' + (f'{preset}/' if preset else '') + ('' if ko else 'en/')
    return f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="ARBA Travel Korea"><meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Noto+Sans+KR:wght@400;500;700&display=swap">
<style>{CSS}</style></head><body data-reg="{preset.replace('-', ',')}">
<header><div class="wrap"><div class="brand"><img src="/img/arba-logo.png" alt="ARBA Travel" width="108" height="40"><span>ARBA Travel Korea</span></div><h1>{"할랄&amp;무슬림 프렌들리 <em>식당 리스트</em>" if ko else "Halal &amp; Muslim-friendly <em>restaurants in Korea</em>"}</h1><div class="sub">{"업데이트" if ko else "Updated"} {today}</div></div></header>
<div class="bar"><div class="wrap"><div class="chips" id="fr">{chips}</div></div></div>
<main><div class="wrap"><p class="legend">{e(legend)}</p><p class="count" id="cnt" data-t="{"식당 #곳" if ko else "# restaurants"}"></p>
<ol>{"".join(cards)}</ol><p class="empty" id="none" hidden>{"조건에 맞는 식당이 없습니다." if ko else "No restaurants match."}</p></div></main>
<footer>ARBA Travel Korea · korea@arbatravel.com</footer><script src="/tv/smsform.js?v=3"></script><script>{JS}{SMSJS}</script></body></html>'''

h = root / 'halal'
from itertools import combinations
SLUGS = [s_ for _, s_, _ in REG]  # 순서: seoul, jeju, busan, outer
COMBOS = ['seoul', 'jeju', 'busan', 'seoul-busan', 'seoul-jeju', 'seoul-jeju-busan']  # 사용자 지정 6가지 (카드 이미지에 지역 배지)
PAGES = COMBOS + ['outer']  # outer는 예전 주소 유지용 (배지 없는 카드)
for preset in [''] + PAGES:
    d = h / preset if preset else h
    (d / 'en').mkdir(parents=True, exist_ok=True)
    (d / 'index.html').write_text(page('ko', preset), encoding='utf-8')
    (d / 'en' / 'index.html').write_text(page('en', preset), encoding='utf-8')
from collections import Counter
print('ko', len(items), 'en', len(items_en), Counter(g(r, '지역') for r in items), 'prayer', sum(g(r, '기도') == '가능' for r in items))
