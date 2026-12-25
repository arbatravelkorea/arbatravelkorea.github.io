#!/usr/bin/env python3
"""비발디 진행 방법 — 글을 줄인 시안 (2026-12-25). vivaldi/index.html 을 읽어 vivaldi/next/index.html 을 만든다.
내용은 지우지 않고 접거나 한 곳으로 모으기만 한다: 할 일은 한 줄씩(누르면 설명) · 입력칸 두 개를 위로 · 요금 예외와 영어 안내문은 접기 · 수수료 설명은 강산스키 칸 한 곳.
사용: python3 tools/drafts/make_vivaldi_next.py   (저장소 맨 위에서)"""
import pathlib, copy
from bs4 import BeautifulSoup, NavigableString
root = pathlib.Path(__file__).resolve().parents[2]
soup = BeautifulSoup((root / 'vivaldi' / 'index.html').read_text(encoding='utf-8'), 'html.parser')
T = lambda h: BeautifulSoup(h, 'html.parser')
wrap = soup.select_one('.wrap')

# 0) 주소가 /vivaldi/next/ 라서 viv.js · confirm/ · pray/ 를 /vivaldi/ 기준으로 찾게 함
soup.head.find('meta').insert_after(T('<base href="/vivaldi/">'))
soup.title.string = soup.title.get_text() + ' (글 줄인 시안)'
soup.find('script', src=True).insert_before(T('''<script>
/* 예시 지침서(?v=demo-…)에서 열면 회사 서버에 묻지도 보내지도 않음 — 사전 신청 숫자는 가짜 */
(function(){ var v=new URLSearchParams(location.search).get('v')||''; if(!/^demo-/.test(v)) return;
  var of=window.fetch; window.fetch=function(u,o){ if(String(u).indexOf('script.google.com')<0) return of.apply(this,arguments);
    var body=(o&&o.method==='POST')?{ok:false,error:'demo'}:{ok:true,data:{tripId:'SEL/JT/FXP/DEMO',pax:{tl:1,total:24},viv:{ski:10,snow:12}}};
    return Promise.resolve({ok:true,json:function(){return Promise.resolve(body)}}); };
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('#sggo'); if(!b) return; e.preventDefault(); e.stopPropagation();
    var m=document.getElementById('sgm'); if(m){ m.style.color=''; m.textContent='예시 화면이라 보내지 않았습니다. 실제 지침서에서는 여기서 수량이 회사로 전송됩니다.'; } },true);
})();
</script>
'''))
soup.head.find('style').append('''
/* ---- 글 줄인 시안 ---- */
.draftbar{margin:0 0 10px;padding:9px 12px;border-radius:10px;background:#1B1B1B;color:#fff;font-size:13px;line-height:1.5}
.draftbar a{color:#F7C518;font-weight:700;margin-left:6px;white-space:nowrap}
.pay1{margin:0 2px 2px;font-size:14px;line-height:1.5;word-break:keep-all}
.sgr{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--line)}
.sgr:first-child{border-top:0}
.sgl{flex:1;font-size:14.5px;line-height:1.35;word-break:keep-all}
.sgl small{display:block;margin-top:1px;font-size:12.5px;color:var(--mut)}
.sgl small b{color:var(--green);font-weight:700}
ol.steps li{padding:3px 0 3px 34px}
ol.steps li::before{top:6px}
details.sd{background:none;border:0;border-radius:0;margin:0}
details.sd summary{padding:5px 0;font-size:14.5px;font-weight:400;line-height:1.45;align-items:flex-start;gap:8px;word-break:keep-all}
details.sd summary b{font-weight:800}
.sh{color:var(--mut);font-size:13.5px;margin-left:4px}
details.sd .sb{padding:0 0 8px;font-size:13.5px;line-height:1.55}
details.fold{background:var(--soft);border:0;border-radius:10px;margin:10px 0 0}
details.fold summary{padding:10px 12px;font-size:14px}
details.fold>ul,details.fold>p,details.fold>div{margin:0 12px;padding-bottom:10px}
details.fold>ul{padding-left:18px}
details.fold .say{background:var(--card);margin-top:0}
''')
wrap.insert(0, T('<p class="draftbar">시안 · 글을 줄인 화면입니다 (내용은 그대로, 접거나 한 곳으로 모음).<a id="tocur" href="/vivaldi/">지금 화면 보기 ›</a></p>'))

# 1) 맨 위 상자 두 개 → 결제는 한 줄, 수수료 설명은 강산스키 칸 한 곳으로
soup.select_one('.key').replace_with(T('<p class="pay1">💳 결제는 모두 <b>법인카드</b> · 현장 신청으로 받은 <b class="imp">현금</b>은 투어 뒤 회사로 입금</p>'))

# 2) 할 일: 한 줄씩 (누르면 설명)
HINT = {('신청자 확인', 'g'): '명단을 인솔자와 확인', ('포함 인원 확인', 'p'): '손님과 한 번 확인', ('현장 신청 받기', 'g'): '요금 안내 후 현금으로 받기',
        ('추가 신청 받기', 'p'): '원하는 손님만 · 현금', ('강산스키에 예약 연락', None): '방문 시간 · 스키 인원', ('점심 신촌버거 주문', 'g'): '에버랜드 때와 같게 배달',
        ('점심', 'p'): '할랄 음식 없음 — 미리 안내', ('여행사 확인증', None): '<b class="imp">꼭 종이로 출력</b> (전날까지)',
        ('출발', 'g'): '스키 있으면 07:30 · 없으면 08:00', ('출발', 'p'): '지침서 시간대로', ('강산스키', None): '스키복·헬멧 대여 (법인카드)',
        ('비발디 매표소', 'g'): '확인증 내고 발권 · <b class="imp">15명당 1명 무료</b>', ('비발디 매표소', 'p'): '확인증 내고 발권',
        ('기도실 안내', None): '길 안내를 왓츠앱방에 보내기', ('서울 복귀', 'g'): '15:00 이후 출발', ('서울 복귀', 'p'): '10시간 안에서 자유롭게'}
n = 0
for li in soup.select('ol.steps > li'):
    b = li.contents[0] if li.contents and getattr(li.contents[0], 'name', None) == 'b' else None
    key = (b.get_text(), li.get('data-k')) if b is not None else None
    if key not in HINT: continue
    rest = list(li.contents[1:])
    if rest and isinstance(rest[0], NavigableString):
        t = str(rest[0]).lstrip()
        for sep in ('—', '→'):
            if t.startswith(sep): t = t[len(sep):].lstrip()
        rest[0].replace_with(NavigableString(t)); rest = list(li.contents[1:])
    d = soup.new_tag('details'); d['class'] = 'sd'
    sm = soup.new_tag('summary'); sp = soup.new_tag('span'); sp.append(b.extract()); sp.append(T('<span class="sh">' + HINT[key] + '</span>')); sm.append(sp); d.append(sm)
    sb = soup.new_tag('div'); sb['class'] = 'sb'
    for x in rest: sb.append(x.extract())
    d.append(sb); li.append(d); n += 1
assert n == len(HINT), n

cards = soup.select('.wrap > .card'); calc, price, shop, sales = cards[1], cards[2], cards[3], cards[4]
h2s = soup.select('.wrap > h2')
def fold(title, *nodes):
    d = soup.new_tag('details'); d['class'] = 'fold'; sm = soup.new_tag('summary'); sm.string = title; d.append(sm)
    nodes[0].insert_before(d)
    for x in nodes: d.append(x.extract())
    return d

# 3) 계산기: COMP 설명 접기
fold('COMP · 입력 안내', calc.find_all('p', class_='x')[-1])
# 4) 가이드가 입력하는 칸 두 개를 붙여 놓기: 판매 수량 보내기를 계산기 바로 아래로
sales_h = soup.select_one('h2#skig'); calc.insert_after(sales_h.extract()); sales_h.insert_after(sales.extract())
sales.find('p').clear(); sales.find('p').append(T('매장 <b>판매 신청서</b>를 보고 직접 센 수량을 넣어 주세요. 매장 숫자와 맞으면 수수료를 <b>일비와 함께 입금</b>합니다 (매장에서 직접 받지 않음 · 다르면 바로 알려 드립니다). 빈칸은 0입니다.'))
# 5) 손님께 받는 요금: 표와 복사 버튼만 보이고, 예외 9가지와 영어 안내문은 접기
ul = price.find('ul'); fold('이럴 때는 이렇게 (%d가지)' % len(ul.find_all('li', recursive=False)), ul)
fold('손님께 보낼 영어 안내문 보기', price.select_one('#say'))
# 6) 강산스키: 보이는 것은 연락처·버튼·경고 한 줄. 요금표(8줄)와 나머지 5가지는 접기 — 품목별 가격·수수료는 위 「판매 수량」 칸의 각 줄에 붙임
ul = shop.find('ul'); lis = ul.find_all('li', recursive=False); assert len(lis) == 6
more = soup.new_tag('ul')
for i in (0, 1, 2, 3, 5): more.append(lis[i].extract())
tb = shop.find('table')
# 표에서 품목별 가격·수수료를 읽어 둠 (손으로 옮겨 적지 않음)
ROW = {}
for tr in tb.find_all('tr')[1:]:
    td = tr.find_all('td'); name = (td[0].find('b') or td[0]).get_text(' ', strip=True) if td[0].find('b') else td[0].find(string=True).strip()
    price = ' · '.join(x for x in td[1].get_text('|', strip=True).split('|') if x and x != '—'); fee = td[2].get_text('|', strip=True).split('|')[0]
    ROW[name] = (price, fee)
SG = [('ds', '스키복만 렌탈 — 손님 직접'), ('dp', '스키 바지만 렌탈 — 손님 직접'), ('g1', '일반 장갑 (판매)'), ('g2', '고급 장갑 (판매)'), ('bc', '바라클라바 (판매)'), ('et', '기타 용품 (판매)'), ('on', '스키복 — 옵션 A 현장 구매 손님')]
for k_, nm in SG: assert nm in ROW and ROW[nm][1].endswith('원'), (nm, ROW.get(nm))
ROW['스키복 — 옵션 A 현장 구매 손님'] = ('', ROW['스키복 — 옵션 A 현장 구매 손님'][1])   # 가격은 줄 이름에 이미 있음 (가이드님께 120,000원)
fold('ARBA 전용 요금표 (%d줄)' % (len(tb.find_all('tr')) - 1), tb)
ul.insert_after(more); fold('결제 · 렌탈 · 수수료 자세히 (5가지)', more)
# 7) 나머지 안내는 「자주 묻는 것」 아래에
soup.select('.wrap > details')[0].insert_before(T('<h2>🙋 자주 묻는 것</h2>'))

html = str(soup)
TOCUR = """<script>/* 지금 화면 보기: 예시 지침서에서 왔으면 예시 슬러그 없이 엶 (실제 페이지가 회사 서버와 주고받지 않게) */
document.getElementById('tocur').href='/vivaldi/'+(/[?&]v=demo-/.test(location.search)?'?d='+encodeURIComponent(new URLSearchParams(location.search).get('d')||''):location.search);</script>
</body>"""
IT0 = "var IT=[['ds','손님 직접 렌탈 — 스키복 상하의','명'],['dp','손님 직접 렌탈 — 스키 바지만(하의)','명'],['g1','일반 장갑','개'],['g2','고급 장갑','개'],['bc','바라클라바','개'],['et','기타 용품','개'],['on','현장 풀세트 신청 (가이드님께 120,000원)','명']];"
assert html.count(IT0) == 1
import json as _j
LAB = {'ds': ('손님 직접 렌탈 — 스키복 상하의', '명'), 'dp': ('손님 직접 렌탈 — 스키 바지만(하의)', '명'), 'g1': ('일반 장갑', '개'), 'g2': ('고급 장갑', '개'), 'bc': ('바라클라바', '개'), 'et': ('기타 용품 (보호대 · 모자 · 양말 등)', '개'), 'on': ('현장 풀세트 신청 (가이드님께 120,000원)', '명')}
html = html.replace(IT0, 'var IT=' + _j.dumps([[k_, LAB[k_][0], LAB[k_][1], ROW[nm][0], ROW[nm][1]] for k_, nm in SG], ensure_ascii=False) + ';')
TP0 = """'<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><span style="flex:1;font-size:14.5px">'+x[1]+'</span><input"""
assert html.count(TP0) == 1
html = html.replace(TP0, """'<div class="sgr"><span class="sgl">'+x[1]+'<small>'+(x[3]?x[3]+' · ':'')+'<b>수수료 '+x[4]+'</b></small></span><input""")
assert html.count('</body>') == 1
html = html.replace('</body>', TOCUR)
out = root / 'vivaldi' / 'next' / 'index.html'; out.write_text(html, encoding='utf-8'); print(out, len(html))
