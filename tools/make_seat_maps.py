"""차종별 좌석 배치도. 손님용 이미지(arba-seat-*.png)와 /car/ 페이지용 차 그림(car-*.png → car/seats/*.webp). 2026-12-28"""
import base64, pathlib, json
from playwright.sync_api import sync_playwright
T=pathlib.Path(__file__).resolve().parent; b=lambda p:base64.b64encode(p.read_bytes()).decode()
RED,YEL,INK,LINE,SOFT='#BE1E2D','#F7C518','#1B1B1B','#E4E2DE','#F6F5F3'
# 칸: 'D' 기사, 숫자=손님석, 'f숫자'=앞자리, 'x'=쓰지 않는 자리, ''=통로/빈곳
CARS={
'staria-9':dict(t='Hyundai Staria',s='9-seat van',big='1–8',H=960,ncol=3,W=430,seat=98,rows=[['D','','f8'],[1,'',2],[3,'',4],[5,6,7]],boot=30,door=1,both=1,
  li=['4 rows: 2 + 2 + 2 + 3','Up to 5 people: the back row folds for 4 × 24" + 2 cabin bags','6 or 7 people: one suitcase on each empty seat'],leg=['Rear seats','Front seat']),
'staria-11':dict(t='Hyundai Staria',s='11-seat van',big='1–9',H=960,ncol=3,W=430,seat=98,rows=[['D','x','f9'],[1,2,3],[4,'',5],[6,7,8]],boot=30,door=1,both=1,
  li=['4 rows: 3 + 3 + 2 + 3','Up to 9 people without suitcases','Bringing suitcases? Tell us the number and size first'],leg=['Rear seats','Front seat','Not used']),
'solati-15':dict(t='Hyundai Solati',s='15-seat minibus',big='7–13',ncol=4,W=470,seat=86,rows=[['D','','','f13'],[1,2,'x',''],[3,4,'',5],[6,7,'',8],[9,10,11,12]],boot=90,door=1,
  li=['5 rows with a centre aisle','12 people: up to 12 × 24" suitcases','13 people: up to 10 × 24" suitcases'],leg=['Rear seats','Front seat','Folding seat, not used']),
'county-25':dict(t='Hyundai County',s='25-seat mini coach',big='7–18',ncol=4,W=470,seat=82,rows=[['D','','','f19'],[1,2,'x',3],[4,5,'x',''],[6,7,'x',8],[9,10,'x',11],[12,13,'x',14],[15,16,17,18]],boot=36,door=2,
  li=['18 rear seats + 1 front seat, we seat up to 18','Folding aisle seats stay closed','Up to 14 people: 12 × 24" suitcases (back row + front seat)'],leg=['Rear seats','Front seat','Folding seat, not used']),
'coach-45':dict(t='45-seat coach',s='Full-size coach',big='16–42',ncol=5,W=490,seat=74,rows=[['D','','','','']]+[[4*r+1,4*r+2,'',4*r+3,4*r+4] for r in range(10)]+[[41,42,'',43,44]],boot=24,door=0,
  li=['44 seats: 11 rows of 4 (some coaches have 45)','36 bags in the hold, more on empty seats','39 people or more: we add a luggage van'],leg=['Passenger seats']),
}
def seat(x,y,s,k):
    h=s*.94; kind='D' if k=='D' else 'x' if k=='x' else 'f' if str(k)[0]=='f' else 'n'
    fill={'D':INK,'x':'#fff','f':YEL,'n':RED}[kind]; dk={'D':'#000','x':'#fff','f':'#D9A800','n':'#8F1521'}[kind]; tx={'D':'#fff','x':'#A9A6A0','f':INK,'n':'#fff'}[kind]
    st=f'stroke="#B9B6B0" stroke-width="2.5" stroke-dasharray="7 6"' if kind=='x' else ''
    g=f'<g transform="translate({x},{y})">'
    if kind!='x': g+=f'<rect x="0" y="{h*.18}" width="{s*.14}" height="{h*.62}" rx="{s*.07}" fill="{dk}"/><rect x="{s*.86}" y="{h*.18}" width="{s*.14}" height="{h*.62}" rx="{s*.07}" fill="{dk}"/>'
    g+=f'<rect x="{s*.08}" y="0" width="{s*.84}" height="{h*.86}" rx="{s*.2}" fill="{fill}" {st}/>'
    if kind!='x': g+=f'<rect x="{s*.08}" y="{h*.76}" width="{s*.84}" height="{h*.24}" rx="{s*.11}" fill="{dk}"/>'
    cx,cy=s/2,h*.4
    if kind=='D':
        r=s*.21; g+=f'<g fill="none" stroke="#fff" stroke-width="{s*.05}"><circle cx="{cx}" cy="{cy}" r="{r}"/><path d="M{cx-r} {cy}H{cx+r}M{cx} {cy}V{cy+r}"/></g>'
    elif kind!='x': g+=f'<text x="{cx}" y="{cy}" dy=".36em" text-anchor="middle" font-size="{s*.44}" font-weight="800" fill="{tx}">{str(k).lstrip("f")}</text>'
    return g+'</g>'
def car(c):
    W,s,n=c['W'],c['seat'],c['ncol']; pad=38; H=c.get('H',1210); bus=c['t'].startswith('45') or 'County' in c['t']; nose=95 if bus else 215
    R=len(c['rows']); top=nose+(26 if bus else 34); avail=H-top-c['boot']-26; pitch=min(avail/R, s*(1.95 if 'County' in c['t'] else 1.62)); gap=(W-2*pad-n*s)/(n-1); x0=60
    o=f'<svg width="{W+120}" height="{H+20}" viewBox="0 0 {W+120} {H+20}" font-family="P"><g>'
    for wy in ([.13,.78] if not bus else [.12,.76]):   # 바퀴
        for wx in (x0-13,x0+W-13): o+=f'<rect x="{wx}" y="{H*wy}" width="26" height="118" rx="11" fill="#2B2B2B"/>'
    my=nose-(45 if bus else 30)
    o+=f'<path d="M{x0+8} {my+40}L{x0-46} {my+8}q-10 -4 -8 8l6 26q3 10 14 9l34 2Z" fill="{INK}"/><path d="M{x0+W-8} {my+40}l54 -32q10 -4 8 8l-6 26q-3 10 -14 9l-34 2Z" fill="{INK}"/>'
    rt=52 if bus else 120
    o+=f'<path d="M{x0} {rt+20}Q{x0} 6 {x0+rt} 6H{x0+W-rt}Q{x0+W} 6 {x0+W} {rt+20}V{H-46}Q{x0+W} {H} {x0+W-46} {H}H{x0+46}Q{x0} {H} {x0} {H-46}Z" fill="#fff" stroke="{INK}" stroke-width="6"/>'
    # 전조등, 앞유리
    o+=f'<rect x="{x0+(34 if bus else 62)}" y="{24 if bus else 32}" width="62" height="14" rx="7" fill="{YEL}"/><rect x="{x0+W-(96 if bus else 124)}" y="{24 if bus else 32}" width="62" height="14" rx="7" fill="{YEL}"/>'
    a=48 if bus else 118
    o+=f'<path d="M{x0+26} {a+16}Q{x0+W/2} {a-22} {x0+W-26} {a+16}L{x0+W-38} {nose}Q{x0+W/2} {nose-20} {x0+38} {nose}Z" fill="#DDE3E8"/>'
    o+=f'<rect x="{x0+18}" y="{nose+10}" width="{W-36}" height="{H-nose-34}" rx="26" fill="{SOFT}"/>'
    for r,row in enumerate(c['rows']):
        for i,k in enumerate(row):
            if k!='': o+=seat(x0+pad+i*(s+gap), top+r*pitch, s, k)
    # 문 (오른쪽)
    d=top+pitch*c['door']; o+=f'<rect x="{x0+W-7}" y="{d}" width="14" height="{s*1.0}" rx="7" fill="{YEL}"/><text transform="translate({x0+W+34},{d+s*.5}) rotate(90)" text-anchor="middle" font-size="22" font-weight="700" fill="#62646A">Door</text>'
    if c.get('both'): o+=f'<rect x="{x0-7}" y="{d}" width="14" height="{s*1.0}" rx="7" fill="{YEL}"/><text transform="translate({x0-34},{d+s*.5}) rotate(-90)" text-anchor="middle" font-size="22" font-weight="700" fill="#62646A">Door</text>'
    end=top+R*pitch
    if H-end>110 and 'County' not in c['t']: o+=f'<text x="{x0+W/2}" y="{(end+H-20)/2+8}" text-anchor="middle" font-size="26" font-weight="700" fill="#62646A">Luggage</text>'
    return o+'</g></svg>'
CSS=f"""@font-face{{font-family:P;font-weight:800;src:url(data:font/woff2;base64,{b(T/'fonts/Pretendard-ExtraBold.woff2')})}}@font-face{{font-family:P;font-weight:700;src:url(data:font/ttf;base64,{b(T/'fonts/Pretendard-Bold.ttf')})}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:1500px;background:#fff;font-family:P;font-weight:700;color:{INK};position:relative;overflow:hidden}}
.sun{{position:absolute;right:-150px;top:-190px;width:460px;height:460px;border-radius:50%;background:{YEL}}}.bar{{position:absolute;left:0;right:0;bottom:0;height:22px;background:{RED}}}
.l{{position:absolute;left:72px;top:72px;bottom:80px;width:500px;display:flex;flex-direction:column}}.logo{{width:220px}}
.reg{{align-self:flex-start;background:{YEL};border-radius:99px;font-size:28px;line-height:54px;padding:0 26px;margin-top:92px}}h1{{font-size:80px;font-weight:800;line-height:1.04;letter-spacing:-.025em;margin-top:22px}}
.p{{margin-top:44px;color:{RED};font-size:118px;font-weight:800;line-height:1;letter-spacing:-.03em}}.p small{{font-size:36px;letter-spacing:0;color:{INK};margin-left:14px}}
ul{{list-style:none;padding:0;margin-top:40px}}li{{font-size:30px;line-height:1.36;padding:18px 0 18px 44px;border-top:2.5px solid {LINE};position:relative}}li:before{{content:"✓";color:{RED};position:absolute;left:4px;font-weight:800}}
.g{{margin-top:auto;display:flex;flex-direction:column;gap:14px;font-size:27px}}.g div{{display:flex;align-items:center;gap:16px}}.g i{{width:36px;height:36px;border-radius:9px;flex:none}}.n{{font-size:22px;color:#62646A;margin-top:26px}}
.v{{position:absolute;right:24px;top:176px;width:610px;display:flex;justify-content:center}}"""
LC={'Rear seats':RED,'Fixed seats':RED,'Passenger seats':RED,'Front seats':YEL,'Front seat':YEL}
def html(c):
    leg=''.join(f'<div><i style="background:{LC[x]}"></i>{x}</div>' if x in LC else f'<div><i style="border:2.5px dashed #B9B6B0"></i>{x}</div>' for x in c['leg'])
    return f"""<meta charset=utf-8><style>{CSS}</style><div class=sun></div><div class=bar></div><div class=l><img class=logo src="data:image/png;base64,{b(T/'logo_red.png')}"><div class=reg>{c['s']}</div><h1>{c['t']}</h1><div class=p>{c['big']}<small>people</small></div><ul>{''.join('<li>'+x+'</li>' for x in c['li'])}</ul><div class=g><div><i style="background:{INK}"></i>Driver</div>{leg}<p class=n>{c.get('note','Seat layout can differ slightly by vehicle.')}</p></div></div><div class=v>{car(c)}</div>"""
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=br.new_page(viewport={'width':1200,'height':1500})
    for k,c in CARS.items():
        pg.set_content(html(c)); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(200); pg.screenshot(path=f'arba-seat-{k}.png'); pg.evaluate("document.querySelector('.sun').remove()"); pg.locator('.v svg').screenshot(path=f'car-{k}.png')
        print(k,pg.evaluate("[document.querySelector('.l').scrollHeight,document.querySelector('.l').clientHeight]"))
    br.close()
