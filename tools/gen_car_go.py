#!/usr/bin/env python3
"""car/index.html (손님 주소 /car) 만들기: 단계별 예약 화면 (12/28 23:48 MOON, 12/29 18:27 MOON 점검).

1 Trip: 날짜·지역·인원·차량 → 2 Days: 날마다 필요한 것·기사·짐 → 3 Plan: 줄마다 금액·이름·공유·PDF·왓츠앱.
맨 위 단계 줄(Back + 1·2·3)은 화면 위에 붙어 다닌다. 휴대폰 뒤로가기도 한 단계씩 돌아간다.
가격·계산·왓츠앱 문장은 tools/car_base.html 의 <script> 를 그대로 가져다 쓴다 (따로 적지 않는다).
tools/car_base.html 을 고친 뒤에는 이 파일을 다시 돌린다:  python3 tools/gen_car_go.py
"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
src = (ROOT / 'tools/car_base.html').read_text()
head, rest = src.split('</style>\n<div class="ribbon">', 1)
body, script = rest.split('<script>', 1)
script = script.rsplit('</script>', 1)[0]
nav = re.search(r'<div class="nav">.*?</div>\n', body, re.S).group(0)
hero = re.search(r'<header class="hero">.*?</header>\n', body, re.S).group(0)
credits = re.search(r'<p class="credits">.*?</p>', body, re.S).group(0)
hero = hero.replace('Halal food and prayer stops are planned for you. Pick a trip to see your price.', 'We plan your days around halal restaurants and prayer times. Answer a few questions and see your price.')
assert 'Answer a few questions' in hero

CSS = r"""
/* ---- Step-by-step booking. Look follows the quotation form on arbatravel.com: red progress bars, outlined pills, yellow Next. ---- */
:root{--gh:61px}
/* Step line: Back and the three steps stay at the top of the screen while the guest scrolls (12/29 18:27 MOON) */
.ghead{position:sticky;top:0;z-index:15;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;box-sizing:border-box;min-height:var(--gh);background:var(--bg);margin:18px -20px 0;padding:10px 20px;border-bottom:1px solid var(--line)}
.gbk{display:inline-flex;align-items:center;gap:2px;flex:none;border:1.5px solid var(--ink);border-radius:99px;background:var(--surface);color:var(--ink);font-weight:700;font-size:15px;height:40px;padding:0 15px 0 9px;cursor:pointer}
.gsteps{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;list-style:none;margin:0;padding:0}
.gsteps button{display:block;width:100%;border:0;background:none;padding:0;text-align:left;font-size:12px;font-weight:600;color:var(--muted);cursor:pointer;white-space:nowrap}
.gsteps button::before{content:"";display:block;height:6px;border-radius:99px;background:var(--line);margin-bottom:6px}
.gsteps .on button::before{background:var(--red)}.gsteps .cur button{color:var(--ink);font-weight:700}.gsteps button[disabled]{cursor:default}
/* The days of the trip, under the steps: where the guest is, what is done, the city of each day */
.gstrip{flex:1 0 100%;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -20px;padding:0 20px 1px;scroll-padding:0 20px}.gstrip::-webkit-scrollbar{display:none}
.gchip{flex:1 0 auto;min-width:56px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);padding:5px 9px;text-align:center;line-height:1.25;cursor:pointer;color:var(--muted);font-size:11px;white-space:nowrap}
.gchip b{display:block;font-size:12.5px;font-weight:600;color:var(--muted)}.gchip span{display:block}
.gchip.done{border-color:var(--line);border-color:color-mix(in srgb,var(--good) 38%,var(--line))}.gchip.done b{color:var(--ink)}.gchip.done span{color:var(--good);font-weight:600}
.gchip[aria-current]{border-color:var(--ink);border-width:2px;padding:4.5px 8.5px;background:var(--soft)}.gchip[aria-current] b{color:var(--ink);font-weight:700}
.gday>button i{display:block;font-style:normal;font-size:11.5px;font-weight:600;color:var(--red);letter-spacing:.01em;margin-bottom:1px}
.gnx{margin:0;padding:0 14px 16px}.gnx .gline{display:flex;justify-content:center;align-items:center;gap:4px}
.gcard{margin-top:14px;border:1.5px solid var(--line);border-radius:22px;padding:20px 18px 18px;scroll-margin-top:calc(var(--gh) + 10px)}
.gcard>h2{font-size:22px;font-weight:800;margin:0}
.gsub{color:var(--muted);font-size:14px;margin:4px 0 18px;line-height:1.45}
.gq a,.gnote a{color:var(--red);font-weight:600}
.gq{font-weight:700;font-size:16px;margin:20px 0 10px}.gq:first-child{margin-top:0}.gq small{display:block;font-weight:400;color:var(--muted);font-size:13px;margin-top:2px}
.pills{display:flex;flex-wrap:wrap;gap:8px}
.pl{border:1.5px solid var(--line);border-radius:99px;background:var(--surface);color:var(--ink);padding:11px 16px;font-weight:500;font-size:15px;cursor:pointer;text-align:left;line-height:1.3}
.pl small{font-weight:500;margin-left:6px;font-variant-numeric:tabular-nums;color:var(--muted)}
.pl[aria-pressed=true]{border-color:var(--ink);border-width:2px;background:var(--soft);font-weight:700;padding:10.5px 15.5px}
.pills.col .pl.two{display:block}.pl.two b{display:block;font-weight:inherit}.pl.two small{display:block;margin:2px 0 0;white-space:normal}
.pl.sm{font-size:14px;padding:8px 13px}.pl.sm[aria-pressed=true]{padding:7.5px 12.5px}
#bagbox .stepper{gap:6px}#bagbox .stepper button{width:36px;height:36px}#bagbox .stepper input{width:40px;height:36px}#bagbox .row .lab{font-size:15px}
.pills.g3{display:grid;grid-template-columns:repeat(3,1fr)}.pills.g3 .pl{text-align:center;padding-left:6px;padding-right:6px}
.pills.col{display:grid}.pills.col .pl{border-radius:16px;display:flex;justify-content:space-between;gap:10px;align-items:center}
.gnote{font-size:13px;color:var(--muted);margin:10px 0 0;line-height:1.5}.gnote b{color:var(--ink)}
.gin{width:100%;border:0;border-bottom:1.5px solid var(--line);border-radius:0;background:none;padding:12px 0;font-size:16px;color:var(--ink)}.gin:focus{outline:0;border-color:var(--ink)}
.grow{display:flex;align-items:center;justify-content:space-between;gap:12px}
.gday{border:1.5px solid var(--line);border-radius:16px;margin-top:10px;overflow:hidden}
.gday>button{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;border:0;background:none;padding:14px;cursor:pointer;text-align:left}
.gday>button b{display:block;font-size:15px}.gday>button span{font-size:13px;color:var(--muted)}.gday>button em{font-style:normal;font-weight:700;flex:none;font-variant-numeric:tabular-nums}
.gday.open{border-color:var(--ink)}.gday .ed{padding:0 14px 16px;border-top:1px solid var(--line)}.gday .ed .gq{font-size:15px;margin-top:16px}
.sug{position:relative}.sug ul{list-style:none;margin:0;padding:0;border:1.5px solid var(--line);border-radius:12px;margin-top:6px;overflow:hidden}
.sug li button{display:block;width:100%;text-align:left;border:0;background:var(--surface);padding:10px 12px;cursor:pointer;font-size:15px;border-top:1px solid var(--line)}.sug li:first-child button{border-top:0}
.sug li small{display:block;color:var(--muted);font-size:12px}
.plist{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:6px}
.plist li{display:flex;align-items:center;gap:10px;background:var(--soft);border-radius:12px;padding:8px 10px;font-weight:600;font-size:15px}
.plist li.drag{outline:2px solid var(--ink);background:var(--surface)}
.plist li i{font-style:normal;color:var(--muted);font-size:13px;width:18px;text-align:center;font-variant-numeric:tabular-nums}
.plist li span{flex:1}.plist button{border:0;background:none;cursor:pointer;color:var(--muted);font-size:18px;padding:4px 8px}
.plist [data-grip]{touch-action:none;cursor:grab;font-size:20px}
.chipz{display:flex;flex-wrap:wrap;gap:6px}.chipz button{border:1px dashed var(--muted);background:none;border-radius:99px;padding:7px 12px;font-size:14px;cursor:pointer;color:var(--ink)}
.chipz button::before{content:"+ ";color:var(--red);font-weight:700}
.glink{border:0;background:none;padding:0;color:var(--red);font-weight:600;text-decoration:underline;cursor:pointer;font-size:14px}
.genq{margin-top:18px;background:var(--soft);border-radius:16px;padding:16px}.genq .gq{margin-top:0}
.gfoot{display:flex;justify-content:space-between;align-items:center;margin-top:22px}
.gfoot .back{border:0;background:none;color:var(--muted);font-size:16px;cursor:pointer;padding:10px 4px}.gfoot .back[disabled]{visibility:hidden}
.gnext{border:0;border-radius:99px;background:var(--yellow);color:var(--yellow-ink);font-weight:700;font-size:16px;padding:14px 26px;cursor:pointer}.gnext[disabled]{opacity:.4;cursor:default}
.gstepno{text-align:center;color:var(--muted);font-size:13px;margin:14px 0 0}
.gwa{display:flex;align-items:center;justify-content:center;gap:10px;background:#3F8F56;color:#fff;font-weight:700;font-size:17px;text-decoration:none;border-radius:99px;padding:16px;margin-top:18px}
.gwa svg{flex:none}
.bar .gnext,.bar a{white-space:nowrap;flex:none}.zone1 .glink{white-space:nowrap}
.bar a#wa2{background:#3F8F56;color:#fff}
.gtitle{display:grid;grid-template-columns:110px 1fr;gap:14px}
select.gin{appearance:none;-webkit-appearance:none;padding-right:30px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23777' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9.5l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 4px center}
[hidden]{display:none!important}
.sheet .go{display:none}.sheet .in{padding-bottom:28px}
"""

CHEV = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>'
SHARE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>'
PDF_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M8 11l4 4 4-4M5 20h14"/></svg>'
WA_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3z"/></svg>'

CSS += r"""
.gtbtn{display:flex;justify-content:space-between;align-items:center;gap:6px;border:0;border-bottom:1.5px solid var(--line);background:none;color:var(--ink);font-size:16px;padding:12px 2px;cursor:pointer;text-align:left}.gtbtn[aria-expanded=true]{border-color:var(--ink)}.gtbtn svg{color:var(--muted);transition:transform .15s}.gtbtn[aria-expanded=true] svg{transform:rotate(180deg)}
.gtpop{border:1.5px solid var(--line);border-radius:16px;padding:12px 14px 14px;margin-top:10px}.gtpop p{font-size:13px;color:var(--muted);margin:8px 0}.gtpop p:first-child{margin-top:0}.gtpop div{display:flex;flex-wrap:wrap;gap:8px}
.gtpop button{border:1.5px solid var(--line);border-radius:99px;background:var(--surface);color:var(--ink);font-size:15px;font-weight:500;min-height:42px;padding:8px 15px;cursor:pointer}.gtpop button[aria-selected=true]{border:2px solid var(--ink);font-weight:700}
.cats{display:flex;gap:6px;overflow-x:auto;margin:0 0 10px;scrollbar-width:none}.cats::-webkit-scrollbar{display:none}
.cats button{flex:none;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:99px;padding:7px 13px;font-size:13px;font-weight:600;cursor:pointer}.cats button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.pcs{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;margin:0 -6px;padding:2px 6px 10px;-webkit-overflow-scrolling:touch}
.pc{flex:none;width:150px;scroll-snap-align:start;display:flex;flex-direction:column;text-align:left;border:1.5px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);padding:0;overflow:hidden;cursor:pointer}
.pc[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.pc img,.pc>i{display:block;width:100%;height:94px;object-fit:cover;background:var(--soft)}.pc>i{display:grid;place-items:center;font-style:normal;font-size:26px;font-weight:800;color:var(--line)}
.pc b{display:block;font-size:14px;line-height:1.25;padding:8px 10px 0}
.pc small{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;color:var(--muted);line-height:1.35;padding:3px 10px 0;min-height:49px}
.pc em{font-style:normal;font-weight:700;font-size:13px;color:var(--red);padding:6px 10px 10px;margin-top:auto}.pc[aria-pressed=true] em{color:var(--good)}
.gday em.gnew{color:var(--red);font-weight:700}.gmove{background:var(--soft);border-radius:14px;padding:2px 14px 14px;margin-top:16px}.gmove .pl{background:var(--surface)}
.gresume{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;background:var(--soft);border-radius:14px;padding:14px;margin:0 0 16px;font-size:14px}.gresume span{flex:1 1 100%;font-weight:600;color:var(--ink)}.gresume button{white-space:nowrap}
.gresume button[data-wresume="1"]{border:1.5px solid var(--ink);border-radius:99px;background:var(--surface);color:var(--ink);font-weight:700;text-decoration:none;padding:9px 16px}
.gacts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.gacts .gline{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px 8px;font-size:15px}.gacts svg{flex:none}
.gday,.bagbox{scroll-margin-top:calc(var(--gh) + 8px)}
.gedit{display:inline-flex;align-items:center;gap:2px;border:1.5px solid var(--line);border-radius:99px;background:var(--surface);color:var(--ink);font-weight:600;font-size:14px;padding:8px 14px 8px 8px;margin-top:12px;cursor:pointer}
.gsay{font-size:13px;color:var(--good);font-weight:600;margin:8px 0 0;min-height:0}.gsay:empty{display:none}
#gPrint{display:none}
/* The plan on paper, in the ARBA look: red logo and rule, dark type, yellow total (12/29 18:27 MOON) */
@page{size:A4;margin:11mm 14mm 12mm}
@media print{body>*:not(#gPrint){display:none!important}body{background:#fff;padding:0}
#gPrint{display:block;width:100%;max-width:none;box-sizing:border-box;font:400 9.5pt/1.45 "Be Vietnam Pro","Helvetica Neue",Arial,sans-serif;color:#1B1B1B;padding:0}
#gPrint,#gPrint *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
#gPrint .ph{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.6pt solid #BE1E2D;padding-bottom:7pt}
#gPrint .ph img{display:block;height:30pt;width:auto}#gPrint .ph p{margin:0;text-align:right;font-size:9pt;color:#62646A;line-height:1.4}#gPrint .ph b{display:block;color:#1B1B1B;font-size:11pt;font-weight:700}
#gPrint h1{font-size:20pt;font-weight:800;letter-spacing:-.02em;line-height:1.15;margin:12pt 0 3pt}
#gPrint .pm{margin:0;color:#62646A;font-size:10pt}#gPrint .pm b{color:#1B1B1B;font-weight:600}
#gPrint h2{font-size:10.5pt;font-weight:700;color:#BE1E2D;margin:12pt 0 4pt;break-after:avoid}
#gPrint .pb{margin:8pt 0 0;padding:6pt 9pt;border-radius:6pt;background:#F6F5F3;font-size:9pt}
#gPrint table{width:100%;border-collapse:collapse;margin-top:11pt}
#gPrint th{text-align:left;font-size:8.5pt;font-weight:600;color:#62646A;padding:0 0 4pt;border-bottom:1pt solid #1B1B1B}#gPrint th:last-child{text-align:right}
#gPrint td{padding:4pt 0;vertical-align:top;border-top:.5pt solid #E4E2DE}#gPrint tr.ex td{border-top:0;padding-top:0}#gPrint tr.d1 td{border-top:.8pt solid #A9A6A0}#gPrint tbody tr:first-child td{border-top:0}
#gPrint td.pd{width:21%;font-weight:700;white-space:nowrap;padding-right:8pt}#gPrint td.pa{width:17%;text-align:right;white-space:nowrap;font-weight:600;font-variant-numeric:tabular-nums}
#gPrint td b{font-weight:600}#gPrint tr.ex td.pi{color:#62646A}#gPrint tr.ex td.pa{font-weight:500;color:#62646A}
#gPrint small{display:block;color:#62646A;font-size:8.5pt;line-height:1.4}
#gPrint tr{break-inside:avoid}
#gPrint .ptot{display:flex;justify-content:space-between;align-items:center;background:#F7C518;border-radius:7pt;padding:7pt 11pt;margin-top:6pt;break-inside:avoid}
#gPrint .ptot b{font-size:12pt;font-weight:700}#gPrint .ptot span{text-align:right;font-size:17pt;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums}#gPrint .ptot small{font-size:8.5pt;font-weight:500;color:#1B1B1B}
#gPrint .p2{display:grid;grid-template-columns:1fr 1fr;gap:18pt;break-inside:avoid}#gPrint ul{list-style:none;margin:0;padding:0}#gPrint li{position:relative;padding:0 0 3pt 13pt}
#gPrint li::before{position:absolute;left:0;font-weight:800}#gPrint .y li::before{content:"✓";color:#1B7F47}#gPrint .n li::before{content:"✕";color:#A9A6A0}#gPrint .n li{color:#62646A}
#gPrint .pk li{font-size:8pt;color:#62646A;padding:0 0 2pt 9pt}#gPrint .pk li::before{content:"·";color:#62646A}
#gPrint .pn{margin:0;font-size:9.5pt}
#gPrint .pf{margin-top:12pt;border-top:.5pt solid #A9A6A0;padding-top:7pt;break-inside:avoid}#gPrint .pf p{margin:0 0 2pt}#gPrint .pf a{color:#BE1E2D;font-weight:600;text-decoration:none}#gPrint .pf .fine{font-size:7.5pt;color:#8A8C91;margin:5pt 0 0}}
.gown{display:flex;align-items:center;gap:12px;margin-top:8px}.gown .gin{flex:1}.gown .glink{flex:none;padding:10px 4px;text-decoration:none;font-weight:700}
.gopen{font-size:13px;color:var(--good);margin:8px 0 0;font-weight:600}.season>small{font-size:12px;color:var(--muted);line-height:1.45}.pl[disabled]{opacity:.5;cursor:default}
/* The plan, line by line. Every part has its own price and the prices add up to the total. */
#lines{width:100%;border-collapse:collapse;font-size:15px}#lines td{padding:6px 0;vertical-align:top;line-height:1.4}#lines td:last-child{text-align:right;white-space:nowrap;padding-left:14px;font-weight:600;font-variant-numeric:tabular-nums}
#lines td span{display:block;font-size:13px;color:var(--muted);font-weight:400}
#lines .dh td{padding:14px 0 2px;border-top:1px solid var(--line);font-size:13px;font-weight:700;color:var(--red);text-align:left}#lines tr.dh:first-child td{border-top:0;padding-top:0}
#lines .it td:first-child{font-weight:600}#lines .ex td{padding:2px 0;color:var(--muted);font-size:14px}#lines .ex td:last-child{font-weight:500}
#lines .total td{border-top:2px solid var(--ink);font-weight:800;font-size:18px;padding-top:12px}#lines tr.total td span{font-weight:500}#lines tr.total td{padding-bottom:0}
#lines tr.gap td{padding:5px 0}
.pcred{font-size:11px;color:var(--muted);text-align:center;margin:10px 0 0}.pcred summary{cursor:pointer}.pcred a{color:inherit}
.vcs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.vc{position:relative;border:1.5px solid var(--line);border-radius:16px;background:var(--surface);padding:0 0 10px;overflow:hidden;cursor:pointer;text-align:left;display:flex;flex-direction:column;justify-content:flex-start}
.vc img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:var(--soft)}
.vc b{display:block;font-size:15px;margin:8px 10px 0}.vc small{display:block;font-size:12px;color:var(--muted);margin:2px 10px 0;line-height:1.35}
.vc em{position:absolute;left:8px;top:8px;background:var(--yellow);color:var(--yellow-ink);font-style:normal;font-weight:700;font-size:11px;border-radius:99px;padding:3px 8px}
.vc[aria-pressed=true]{border-color:var(--ink);border-width:2px}.vc[disabled]{opacity:.45;cursor:default}
.zone1{display:flex;justify-content:space-between;align-items:center;gap:10px;border:2px solid var(--ink);border-radius:16px;padding:10px 14px;font-weight:600}
.zone1 small{display:block;font-weight:500;color:var(--muted);font-size:13px}
.season{background:var(--note);border-radius:14px;padding:12px;margin-top:16px;display:grid;gap:8px}
.season>b{font-size:15px}
.season button{display:flex;width:100%;justify-content:space-between;align-items:center;gap:12px;text-align:left;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);padding:12px;cursor:pointer;font-size:15px;font-weight:600;line-height:1.35}
.season button small{display:block;font-weight:400;color:var(--muted);font-size:13px;margin-top:2px}.season button em{flex:none;font-style:normal;color:var(--red);font-weight:700;font-size:14px}
.calf{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;border:1.5px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);padding:14px;font-size:16px;font-weight:600;cursor:pointer;text-align:left}.calf svg{flex:none}
.cal{border:1.5px solid var(--line);border-radius:18px;padding:14px 12px;margin-top:8px}
.calh{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:17px}.calh button{width:44px;height:44px;border:0;border-radius:50%;background:var(--soft);color:var(--ink);font-size:20px;cursor:pointer}.calh button[disabled]{opacity:.3}
.calg{display:grid;grid-template-columns:repeat(7,1fr);row-gap:4px;margin-top:10px;text-align:center}.calg span{font-size:12px;color:var(--muted);padding:4px 0}
.calg button{height:44px;border:0;background:none;color:var(--ink);font-size:16px;font-weight:500;cursor:pointer;padding:0;font-variant-numeric:tabular-nums}.calg button[disabled]{color:var(--line);cursor:default}
.calg .mid{background:var(--red-soft)}.calg .end{background:var(--red);color:var(--bg);font-weight:700;border-radius:50%;width:44px;justify-self:center}
.calg .cell{display:grid}.calg .cell.l{background:linear-gradient(90deg,transparent 50%,var(--red-soft) 50%)}.calg .cell.r{background:linear-gradient(90deg,var(--red-soft) 50%,transparent 50%)}
.calt{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;font-size:14px;color:var(--muted)}.calt button{flex:none;border:0;border-radius:99px;background:var(--yellow);color:var(--yellow-ink);font-weight:700;padding:11px 18px;cursor:pointer}
.pl small{white-space:nowrap}
.pl.zn span{font-weight:500}.pl.zn b{display:block;font-weight:700}
.svcs{display:grid;gap:10px}
.svc{display:block;width:100%;text-align:left;border:1.5px solid var(--line);border-radius:16px;background:var(--surface);padding:14px;cursor:pointer;font-size:14px;line-height:1.5}
.svc[aria-pressed=true]{border-color:var(--ink);border-width:2px}
.svc>b{display:flex;justify-content:space-between;gap:10px;font-size:16px}.svc>b small{font-weight:600;color:var(--red);font-size:14px;white-space:nowrap}
.svc ul{list-style:none;margin:8px 0 0;padding:0}.svc li{padding-left:22px;position:relative}.svc li::before{position:absolute;left:0;font-weight:800}
.svc li.y::before{content:"✓";color:var(--good)}.svc li.n::before{content:"✕";color:var(--muted)}.svc li.n{color:var(--muted)}.svc li.i::before{content:"•";color:var(--muted)}
.gline{width:100%;border:1.5px solid var(--ink);background:none;color:var(--ink);border-radius:99px;padding:13px;font-weight:700;font-size:15px;cursor:pointer}
.gacts .gwide{grid-column:1/-1;flex:1 0 100%}
@media (max-width:379px){.gacts{grid-template-columns:1fr}}
.svc[disabled]{opacity:.45;cursor:default}
/* The vehicle stays in view under the step line while the guest changes the bag counts (12/29 20:40 MOON) */
.sim .view{position:sticky;top:var(--gh);z-index:3;height:clamp(200px,32vh,300px);margin:6px -8px 0;background:var(--surface);border-bottom:1px solid var(--line)}
.sim .verdict{margin:10px 0 4px}.sim .type{margin:10px 0 2px}#simViews{margin:10px 0 0}#simViews .pick{display:flex}#simViews .pick button{flex:1 1 0;padding:7px 8px;line-height:1.25}
#simOpts>.lugrow{display:none}
.gvan{border:2px solid var(--ink);border-radius:14px;padding:12px 14px;margin:12px 0 0}
.gvh{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:15px}.gvh em{font-style:normal;font-weight:700;color:var(--red);white-space:nowrap}
.sim .gvan p{margin:4px 0 0;font-size:13px;line-height:1.45;color:var(--muted)}
.gvan ul{list-style:none;margin:10px 0 0;padding:0;border-top:1px solid var(--line)}
.gvan li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13px;line-height:1.4}.gvan li b{white-space:nowrap;font-variant-numeric:tabular-nums}
.sim .gvan .tip{margin-top:8px}
.gwarn{font-size:13px;color:var(--warn);margin:8px 0 0}
"""

TITLES = [('Everyday', ['Puan', 'Encik', 'Cik', 'Tuan', 'Mr', 'Mrs', 'Ms']), ('Haji and academic', ['Haji', 'Hajah', 'Dr.', 'Prof.']), ('Honours', ["Dato'", 'Datuk', 'Datin', "Dato' Sri", 'Datuk Seri', 'Datin Seri', 'Tan Sri', 'Puan Sri'])]

BODY = r"""<div class="wrap">
""" + nav + hero + r"""
<nav class="ghead" id="gHead" aria-label="Steps">
  <button type="button" class="gbk" data-wback hidden>""" + CHEV + r"""Back</button>
  <ol class="gsteps" id="gbar"></ol>
  <div class="gstrip" id="gStrip" role="group" aria-label="Your days" hidden></div>
</nav>
<section class="gcard" id="gcard" aria-labelledby="gH">
  <div class="gresume" id="gResume" hidden><span>You have a plan saved on this phone.</span><button type="button" class="glink" data-wresume="1">Open my plan</button><button type="button" class="glink" data-wresume="0">Start a new one</button></div>
  <h2 id="gH"></h2>
  <p class="gsub" id="gSub"></p>

  <div data-step="0">
    <p class="gq">When do you need the car? <small>Tap one day, or your first and your last day. We need 3 days to arrange your driver. Sooner? <a data-wa="Hi Jordan, I need a private car in Korea in less than 3 days." target="_blank" rel="noopener" href="#">Ask us on WhatsApp</a>.</small></p>
    <div id="gCal"></div>
    <p class="gq" id="gRegQ"></p>
    <div class="pills" id="gReg"></div>
    <p class="gq">How many people? <small>Count everyone, babies too. Every person needs a seat.</small></p>
    <div class="rows" id="party"></div>
    <p class="gq">Your vehicle <small id="gVehHint"></small></p>
    <div class="vcs" id="gVeh"></div>
  </div>

  <div data-step="1" hidden>
    <div id="gDays"></div>
    <p class="gnote" id="gMore"></p>
    <div class="genq" id="gEn" hidden></div>
    <details class="bagbox" id="bagbox" style="margin-top:18px" open><summary id="bagSum">How many bags?</summary>
      <div id="luggage">
      <div class="sim" id="sim" hidden>
        <h3 id="simTitle"></h3><div class="who" id="simWho"></div><div class="type" id="simViews"></div>
        <div class="simtop">
          <div class="view" id="simView" role="img"></div>
          <div class="verdict" id="simVerdict" aria-live="polite"></div>
          <div class="type" id="simType" hidden></div>
          <div class="rows" id="simBags"></div>
        </div>
        <div id="gVans"></div>
        <div id="simOpts"></div>
        <p id="simFoot"></p>
      </div></div>
    </details>
  </div>

  <div data-step="2" hidden>
    <table id="lines"></table>
    <p class="gnote" id="gNoCar" style="margin-top:10px"></p>
    <button type="button" class="gedit" data-wback>""" + CHEV + r"""Change my plan</button>
    <p class="gq">Your name</p>
    <div class="gtitle"><button type="button" class="gtbtn" id="gTBtn" aria-haspopup="listbox" aria-expanded="false" aria-label="Title"><span id="gTTxt">Puan</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button><input type="hidden" id="gTitle" value="Puan"><input class="gin" id="gName" placeholder="Alia" autocomplete="name" aria-label="Your name"></div>
    <div class="gtpop" id="gTPop" role="listbox" aria-label="Title" hidden>""" + "".join("<p>%s</p><div>%s</div>" % (g, "".join("<button type=\"button\" role=\"option\" data-wtitle=\"%s\">%s</button>" % (t, t) for t in T)) for g, T in TITLES) + r"""</div>
    <p class="gq">Anything we should know? <small>Only if you like.</small></p>
    <textarea class="gin" id="gMsg" rows="2" style="font-family:inherit" placeholder="Allergies, someone who cannot walk far, a place you must see"></textarea>
    <div class="paid" id="paid"></div>
    <a id="wa" href="#" hidden></a>
    <p class="gq">Keep your plan <small>Send the link to yourself or your family. It opens this plan again.</small></p>
    <div class="gacts"><button type="button" class="gline" data-wshare>""" + SHARE_ICON + r"""Share my plan</button><button type="button" class="gline" data-wprint>""" + PDF_ICON + r"""Save as PDF</button></div>
    <p class="gsay" id="gSay" role="status"></p>
    <p class="gnote" style="margin-top:16px"><b>Nothing is booked or paid yet.</b> Send your plan and we reply on WhatsApp, in Bahasa Melayu or English.</p>
    <div class="faq"><details><summary>Good to know</summary><ul id="terms"></ul></details></div>
  </div>

  <p class="gstepno" id="gNo"></p>
</section>

<dialog class="sheet" id="sheet" aria-labelledby="shT"><div id="sheetBody"></div></dialog>
<div hidden><input id="startDate"><div id="trips"></div><div id="zones"></div><div id="plan"></div><div id="days"></div><div id="driver"></div><p id="vehHint"></p><div id="vehicles"></div><details id="seatmap"><summary id="seatTitle"></summary><div id="seatBody"></div></details></div>
<p class="fine" id="fine"></p>
<details class="pcred"><summary>Photo credits</summary>
""" + credits + r"""
<p id="gCred"></p></details>
</div>
<div class="bar"><div><p><strong id="barTotal"></strong><span id="barInfo"></span></p><button type="button" class="gnext" id="gBarNext" data-wnext>Next</button><a id="wa2" target="_blank" rel="noopener" href="#" hidden>Send on WhatsApp</a></div></div>
<div id="gPrint"></div>
<script src="/season/spots.js"></script>
<script src="/season/live.js?v=1"></script>
<script src="/car/places.js?v=3"></script>
"""

EXTRA = r"""
// ---------- Step-by-step booking, 3 steps. Prices and the WhatsApp message come from the script above. ----------
const CHEV_R = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>';
const G_STEPS = ['Your trip','Your days','Your plan'], G_STEP1 = ['Trip','Days','Plan'];
const G_SUB = ['Tell us when, where and how many people. It takes about a minute.','Choose what you need on each day. Your price adds up as you go.','Check your plan, then send it to us on WhatsApp.'];
// Hotel search: our partner hotels first, then free place search (Photon, OpenStreetMap data) inside the chosen region only
const G_BOX = {seoul:'126.60,37.35,127.25,37.75', busan:'128.75,34.95,129.35,35.40', jeju:'126.10,33.15,127.00,33.60'};
self.AUTOVAN = true;   // bags that do not fit add the luggage van and its price by themselves (12/29 11:03 MOON)
const G_AT = {seoul:[37.56,126.98], busan:[35.16,129.06], jeju:[33.50,126.53]};
const G_HOTELS = {seoul:['Travelodge Myeongdong Namsan','Travelodge Myeongdong Euljiro','Migliore Hotel Seoul Myeongdong','Hotel The Designers Cheongnyangni','Hamilton Hotel Itaewon'], busan:[], jeju:['Ramada Jeju City Hotel']};
// Zones in /season/spots.js that lie on each day route (same table as /trip/)
const G_CODE = {seoul:'SEL', busan:'BUS', jeju:'JJU'};
const G_CITY = ['palace','namsan','itaewon','yeouido','dongdaemun','myeongdong','seongsu','coex'];
const G_Z = {seoul:G_CITY, busan:['haeundae','nampo','gijang'], jeju:['jejusi'], jejue:['east'], jejus:['south','west']};
// Zones split into parts that make one real day (12/29 01:34 MOON). z = zones in spots.js, tip = what to choose for a mix.
// s = short names for the zone list. ski / fest = only while open, dates in /season/live.js (12/29 07:42 MOON).
const G_PARTS = {
  gg:[{t:'Everland',s:'Everland',lead:'The biggest theme park in Korea, about an hour from Seoul. It fills the whole day.',places:['Everland'],z:['everland']},
      {t:'Suwon Hwaseong Fortress · Korean Folk Village',s:'Suwon Fortress · Folk Village',lead:'Old Korea in one day: a UNESCO fortress and a folk village, about an hour south of Seoul.',places:['Suwon Hwaseong Fortress','Korean Folk Village']},
      {t:'Paju DMZ · Imjingak',s:'Paju DMZ',lead:'The border with North Korea and the outlets, about an hour north of Seoul.',places:['Paju DMZ','Imjingak Park','Paju outlets']},
      {t:'Incheon Chinatown · Wolmido · Songdo',s:'Incheon Chinatown',lead:'Old port streets, the seaside and a modern canal park, close to the airport.',places:['Incheon Chinatown','Wolmido','Songdo Central Park','Ganghwa Island'],z:['airport']}],
  nami:[{t:'Nami Island · Petite France · Morning Calm',s:'Nami Island · Petite France',lead:'The classic day out of Seoul. Most guests mix two or three of these.',places:['Nami Island','Petite France','Garden of Morning Calm','Rail bike'],z:['nami'],tip:'Alpaca World on the same day? Choose “Alpaca World · Nami Island · rail bike” instead.'},
        {t:'Pocheon Art Valley · Herb Island',s:'Pocheon Art Valley',lead:'A quarry lake between cliffs and a herb garden, north of Seoul.',places:['Pocheon Art Valley','Herb Island']}],
  viv:[{t:'Vivaldi Park ski resort · Snowyland',s:'Vivaldi Park',lead:'A day on the slopes, or just sledding and snow play at Snowyland.',places:['Vivaldi Park ski resort','Snowyland'],ski:'vivaldi'}],
  alp:[{t:'Alpaca World · Nami Island · rail bike',s:'Alpaca World',lead:'Alpacas in the hills, often mixed with Nami Island or the rail bike.',places:['Alpaca World','Nami Island','Rail bike','Petite France','Garden of Morning Calm'],z:['nami']},
       {t:'Chuncheon · Legoland',s:'Chuncheon',lead:'The lake city east of Seoul.',places:['Legoland Korea','Chuncheon','Rail bike']},
       {t:'Hwacheon Ice Festival',s:'Hwacheon Ice Festival',lead:'Ice fishing for trout on a frozen river, once a year in January.',places:['Hwacheon Sancheoneo Ice Festival'],fest:'hwacheon'}],
  yp:[{t:'Daegwallyeong sheep farm · Yongpyong',s:'Daegwallyeong · Yongpyong',lead:'High country: sheep farms and a big mountain resort.',places:['Daegwallyeong sheep farm','Yongpyong ski resort','Alpensia'],skiPlace:{'Yongpyong ski resort':'yongpyong'}}],
  gn:[{t:'Gangneung · Jumunjin',s:'Gangneung',lead:'The east coast beaches.',places:['Gyeongpo Beach','Jumunjin']},{t:'Sokcho · Mt. Seorak',s:'Sokcho · Mt. Seorak',lead:'Mountain and sea in the far north-east.',places:['Mt. Seorak cable car','Sokcho']}]};
// Is it open on that day? 'yes' | 'no' | 'ask' (the closing date is not announced yet, or it is a later winter)
const gFmt = iso => new Date(iso+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function gSki(id,k){ const L=((window.LIVE||{}).ski||{})[id]; if(!L) return {st:'ask',txt:'Ask us if it is open on your date.'};
  const win=gFmt(L.from)+' to '+gFmt(L.to); if(!S.start) return {st:'ask',txt:'The ski season is '+win+'.',win};
  const d=gIso(k), m=d.slice(5), winter=m>='12-10'||m<='02-25';
  if(d>=L.from&&d<=L.to) return L.open===false?{st:'ask',txt:L.name+' is closed for now. We check your date before you pay.',win}:{st:'yes',txt:'Open on '+gDate(k)+'. The season is '+win+(L.sure?'.':', and the closing day can still change.'),win};
  if(d>L.to&&(winter||(!L.sure&&m<='03-20'&&d.slice(0,4)===L.to.slice(0,4)))) return {st:'ask',txt:'The dates for that season are not announced yet. We check before you pay.',win};
  return {st:'no',txt:'The ski slopes are closed on '+gDate(k)+'. The season is '+win+'.',win}; }
function gFest(id,k){ const L=((window.LIVE||{}).fest||{})[id]; if(!L||!S.start) return false; const d=gIso(k); return d>=L.from&&d<=L.to; }
const gShown = (p,k) => !p.fest||gFest(p.fest,k);                      // a festival part is there only while it is on
const gShut = (p,k) => p.ski&&gSki(p.ski,k).st==='no';                 // a ski part stays in the list but cannot be picked
const gPlaces = (I,k) => (I.places||[]).filter(p=>gInMonths(p,k)&&!((I.skiPlace||{})[p]&&gSki(I.skiPlace[p],k).st==='no'));
const gPart = d => { const P=G_PARTS[d.ref]; return P?P[d.part||0]:Object.assign({t:(gItem(d)||{}).label,z:G_Z[d.ref]},INFO[d.ref]||{}); };
const G_NAME = {jeju:'Jeju city · north coast', jejue:'East Jeju', jejus:'South · West Jeju'};   // shown names; the message keeps the rate-table names
const G_CAT = {sight:'Sights', nature:'Nature', fun:'Family', cafe:'Cafes', shop:'Markets'};
const gClean = p => p.replace(/ \(.*\)$/,'');
const gZoneOf = d => gGroups(d.region).find(q=>q.items.some(x=>x.id===d.ref))||{items:[gItem(d)]};
const gParts = (q,k) => q.items.flatMap(x=>(G_PARTS[x.id]||[{t:x.label,s:x.label,places:(INFO[x.id]||{}).places}]).map((p,i)=>Object.assign({ref:x.id,i},p))).filter(p=>gShown(p,k));
// The zone only sets the price, so an open day is named after its zone until places are picked (12/29 11:03 MOON)
const gTitleOf = d => { if(!G_PARTS[d.ref]) return G_NAME[d.ref]||gItem(d).label; if(d.places.length) return d.places.slice(0,d.places.length>4?3:4).map(gClean).join(' · ')+(d.places.length>4?' + '+(d.places.length-3)+' more':'');
  const P=gParts(gZoneOf(d),d.off||0); return P.length>1?P.slice(0,2).map(p=>p.s.split(' · ')[0]).join(', ')+' or nearby':gPart(d).t; };
const gSub = d => G_PARTS[d.ref]&&d.places.length<5?[]:d.places;
const W = {step:0, mode:'one', n:3, regions:['seoul'], days:[], open:0, sug:null, cal:{open:true, picking:false, nodate:false, ym:null}};
const gNewDay = (kind,g,ref) => ({kind, region:g, svc:kind==='air'?'transfer':'charter', ref:ref||(kind==='air'?ROUTES[g][0].id:DEST[g][0].id), air:false, van:false, place:'', placeOwn:false, flight:'', go:'', stn:'', places:[], mine:[], more:false, custom:false});
// Where a day starts: in the city of the day before (in Busan after the drive from Seoul). The guest changes the city only on the day they move (12/29 20:40 MOON)
const gStay = k => { const a=W.days[k-1]; return !a?(W.regions[0]||'seoul'):a.kind==='tour'&&a.ref==='sb'&&W.regions.includes('busan')?'busan':a.region; };
function gShape(){
  if(W.mode==='one'&&!W.cal.picking) W.regions=W.regions.slice(0,1);
  const n=W.mode==='one'?1:W.n, R=W.regions.length?W.regions:['seoul'], first=R[0];
  // Nothing is chosen for the guest: a new day is empty and the total starts at zero (12/29 09:57 MOON). A day the guest has not touched is in the city of the day before.
  W.days=W.days.slice(0,n); for(let k=0;k<n;k++){ const o=W.days[k]; if(!o||!o.touched) W.days[k]=Object.assign(gNewDay('tour',k?gStay(k):first),{kind:''}); }
  W.days.forEach(d=>{ if(!R.includes(d.region)){ const k=d.kind; Object.assign(d,gNewDay(k&&k!=='none'?k:'tour',first),{kind:k}); } });
  if(W.open>=n) W.open=0;
  gSync();
}
// The day the group changes city. By road from Seoul to Busan needs no station.
const gMove = k => { const a=W.days[k-1], b=W.days[k]; return a&&b&&a.region!==b.region&&!(a.kind==='tour'&&a.ref==='sb')?a.region:''; };
const gBy = (d,from) => from==='jeju'||d.region==='jeju'?'fly':d.mvBy||'ktx';
const G_LEAVE = {seoul:{ktx:['ktxs','Seoul hotel → Seoul Station'],fly:['gmpd','Seoul hotel → Gimpo Airport']}, busan:{ktx:['ktxb','Busan hotel → Busan Station'],fly:['pus','Busan hotel → Gimhae Airport']}, jeju:{fly:['cju','Jeju hotel → Jeju Airport']}};
const G_COME = {seoul:{ktx:['ktxs','Seoul Station → Seoul hotel'],fly:['gmp','Gimpo Airport → Seoul hotel']}, busan:{ktx:['ktxb','Busan Station → Busan hotel'],fly:['pus','Gimhae Airport → Busan hotel']}, jeju:{fly:['cju','Jeju Airport → Jeju hotel']}};
const gRide = (g,a,d,k,place) => ({kind:'move',svc:'transfer',region:g,ref:a[0],name:a[1],air:false,van:false,place:place||'',flight:d.flight||'',go:'',stn:'',places:[],mine:[],part:0,off:k});
function gRides(k){ const d=W.days[k], from=gMove(k); if(!from) return []; const by=gBy(d,from), out=[];
  if(d.mvFrom) out.push(gRide(from,G_LEAVE[from][by],d,k,W.days[k-1].place)); if(d.mvTo&&d.kind!=='tour'&&d.kind!=='air') out.push(gRide(d.region,G_COME[d.region][by],d,k,d.place)); return out; }
const gEntries = k => gRides(k).concat(['air','tour'].includes(W.days[k].kind)?[W.days[k]]:[]);
const gDaySum = k => { let sum=0, open=0; const E=gEntries(k); E.forEach(d=>{ const r=price(d,chosen()); r.amt==null?open++:sum+=r.rm; }); return !E.length?'':open===E.length?'On request':RM(sum)+(open?' +':''); };
// One hotel for a stay: days in a row in the same city share the hotel the guest gave, until they give another one. Nobody types a hotel twice (12/29 20:40 MOON)
const gSameStay = (D,k) => k>0&&D[k-1].region===D[k].region&&!(D[k-1].kind==='tour'&&D[k-1].ref==='sb');   // the drive from Seoul to Busan ends the stay in Seoul
function gHotels(){ const D=W.days; let i=0; while(i<D.length){ let j=i; while(j+1<D.length&&gSameStay(D,j+1)) j++;
    let cur='', from=-1; for(let k=i;k<=j;k++){ const d=D[k]; if(d.placeOwn&&(d.place||'').trim()){ cur=d.place; from=k; d.placeFrom=-1; } else { d.placeOwn=false; d.place=cur; d.placeFrom=from; } }
    const f=D.slice(i,j+1).findIndex(d=>d.placeOwn); if(f>0) for(let k=i;k<i+f;k++){ D[k].place=D[i+f].place; D[k].placeFrom=i+f; }
    i=j+1; } }
function gSync(){ W.days.forEach((d,k)=>{ if(k&&!d.touched&&d.region!==gStay(k)) W.days[k]=Object.assign(gNewDay('tour',gStay(k)),{kind:''}); }); gHotels();
  W.days.forEach((d,k)=>{ if(d.kind!=='tour'||!G_PARTS[d.ref]) return; const p=G_PARTS[d.ref][d.part||0]; if(gShown(p,k)&&!gShut(p,k)) { d.places=(d.places||[]).filter(x=>!(p.skiPlace&&p.skiPlace[x]&&gSki(p.skiPlace[x],k).st==='no')); return; } if(p.fest) d.part=0; else d.ref='alp',d.part=0; d.places=(d.places||[]).filter(x=>(d.mine||[]).includes(x)); });
  W.days.forEach((d,k)=>{ d.off=k; d.svc=d.kind==='air'?'transfer':'charter'; if(d.svc==='transfer') d.air=false; if(!d.air||!vanOK(d)) d.van=false; if(!(VAN_AT[d.region]||[]).some(x=>x[0]===(d.stn||''))) d.stn=''; }); W.days.forEach((d,k)=>{ if(!gMove(k)) d.mvFrom=d.mvTo=false; }); S.days=W.days.flatMap((d,k)=>gEntries(k));
  const cur=chosen(), f=cur&&carries()?fit(cur):null, need=!!f&&f.k==='bad'&&f.n>0; W.days.forEach(d=>{ if(d.kind==='tour') d.van=need&&d.air&&vanOK(d); }); }
const gIso = k => { const t=new Date(S.start+'T00:00:00'); t.setDate(t.getDate()+k); return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); };
const gDate = k => S.start ? new Date(gIso(k)+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}) : 'Day '+(k+1);
dayLabel = function(i){ const d=S.days[i], k=d&&d.off!=null?d.off:i; return 'Day '+(k+1)+(S.start?' · '+gDate(k):''); };
// An airport or station day: where the car meets the group, and whether it is a pick-up (the day starts when the flight or train arrives) or a drop-off (12/29 18:27 MOON)
const gAt = d => d.region==='jeju'?'Jeju Airport':vanAt(d)[1];
const gHubW = d => d.region!=='jeju'&&d.stn==='stn'?'station':'airport';
const gHubs = g => g==='jeju'?'Airport':'Airport or station';
const gAirK = d => !d.air?'':arrives(d)?'pick':'drop';
const gAirTxt = d => d.svc==='charter'&&d.air?' + '+gHubW(d)+(arrives(d)?' pick-up':' drop-off'):'';
const gPpl = () => pax()===1?'1 person':pax()+' people';
// The vehicle in words. A plan with one-way transfers only has no day vehicle, so it names the vans of the rides.
const gCar = () => { const cur=chosen(); return S.days.some(d=>d.svc==='charter')?(cur?VEH.find(v=>v.id===cur).name:''):[...new Set(S.days.map(d=>rideTxt(ride(d.ref))))].join(', '); };
// One entry of the plan as lines, each with its own price in ringgit: the car, the guide, the airport pick-up or drop-off, the luggage van.
// full = with the details for the printed plan. a: ringgit, 0 = included, null = on request.
function gItems(d,full){
  const cur=chosen(), r=price(d,cur), P=k=>(r.parts||[]).find(p=>p[0]===k), out=[], sub=[];
  if(d.svc==='charter'){
    if(gSub(d).length) sub.push(gSub(d).map(gClean).join(' > '));
    if(full){ sub.push(arrives(d)?'10 hours from when you meet your '+(S.driver==='en'&&!onboard(chosen())?'guide':'driver'):'Starts at '+startOf(d)+' from your hotel, 10 hours'); if(d.place) sub.push('Hotel: '+d.place); }
    out.push({t:gTitleOf(d),s:sub,a:r.amt==null?null:rmN(P('car')[1])});
    if(r.amt==null) return out;
    if(P('guide')) out.push({t:'English-speaking guide on board',s:[],a:rmN(P('guide')[1]),ex:1});
    if(d.air) out.push({t:(arrives(d)?'Pick-up at ':'Drop-off at ')+gAt(d),s:full&&d.flight?[(gHubW(d)==='station'?'Train: ':'Flight: ')+d.flight]:[],a:P('air')?rmN(P('air')[1]):0,ex:1});
  } else {
    const R=ride(d.ref), m=R&&R.n?R.n-R.lug:1, veh=!R?'':R.v?VEH.find(x=>x.id===R.v).name:m+(m>1?' vans':' van');
    if(veh) sub.push(veh+', one way'); if(full){ if(d.place) sub.push('Hotel: '+d.place); if(d.flight) sub.push((/^ktx/.test(d.ref)?'Train: ':'Flight or train: ')+d.flight); }
    out.push({t:d.name||gItem(d).label,s:sub,a:r.amt==null?null:rmN(P('ride')[1])});
    if(r.amt==null) return out;
  }
  const v=P('van'); if(v) out.push({t:v[2]>1?v[2]+' luggage vans':'Luggage van',s:[],a:rmN(v[1]),ex:1});
  return out;
}
const gAmtTxt = a => a==null?'On request':a===0?'Included':RM(a);
function gLines(){
  const t=tripTotal(chosen()); let h='';
  W.days.forEach((D,k)=>{ const E=gEntries(k); if(!E.length) return; h+=`<tr class="dh"><td colspan="2">${S.start?gDate(k):'Day '+(k+1)}</td></tr>`;
    E.forEach(d=>gItems(d).forEach(x=>{ h+=`<tr class="${x.ex?'ex':'it'}"><td>${esc(x.t)}${x.s.length?'<span>'+x.s.map(esc).join('<br>')+'</span>':''}</td><td>${gAmtTxt(x.a)}</td></tr>`; })); });
  $('lines').innerHTML=h+`<tr class="gap"><td colspan="2"></td></tr><tr class="total"><td>Total</td><td>${S.days.length&&t.open===S.days.length?'On request':RM(t.rm)}<span>${won(t.sum)}${t.open&&t.open<S.days.length?' + '+t.open+' on request':''}</span></td></tr>`;
}
const gBase = summary;
summary = function(){
  const L=gBase().split('\n'); let i=0;
  const out=L.map(x=>{ if(!/^Day \d/.test(x)) return x; const d=S.days[i++]; if(!d||d.svc!=='charter') return x; const c=x.lastIndexOf(' - '); return x.slice(0,c)+((G_PARTS[d.ref]||[]).length>1&&d.places.length?' | Area: '+gPart(d).t:'')+(d.places.length?' | Places: '+d.places.join(' > '):'')+x.slice(c); });
  const nm=$('gName').value.trim(), msg=$('gMsg').value.trim().replace(/\s+/g,' ');
  if(nm) out.push('Name: '+$('gTitle').value+' '+nm);
  if(msg) out.push('Note: '+msg);
  return out.join('\n');
};
const gItem = d => (d.svc==='transfer'?ROUTES[d.region]:DEST[d.region]).find(x=>x.id===d.ref);
const gZone = (g,x) => price({region:g,svc:'charter',ref:x.id,air:false,van:false},chosen());
const gZoneAmt = (g,x) => gZone(g,x).amt;
// Zones that cost the same for the chosen vehicle are shown as one zone
function gGroups(g){ const out=[]; DEST[g].filter(x=>!x.half).forEach(x=>{ const r=gZone(g,x), a=r.amt, solo=x.half||x.id==='sb'||a==null, m=!solo&&out.find(q=>!q.solo&&q.amt===a); m?m.items.push(x):out.push({amt:a,rm:r.rm,solo,items:[x]}); }); return out; }
// Seoul stops that fit on the way back from a day trip, at the same price
const gNear = d => d.region!=='seoul'||['seoul','sb','jj'].includes(d.ref)||d.ref==='gg'&&!d.part?[]:['Myeongdong','Dongdaemun','Starfield COEX Library','N Seoul Tower'];
const G_MON = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
// "Tangerine picking (Nov to Feb)": shown only when the day falls in those months
const gInMonths = (p,k) => { const m=/\((\w{3})\w* to (\w{3})\w*\)/.exec(p); if(!m||!S.start) return true; const a=G_MON.indexOf(m[1].toLowerCase()), b=G_MON.indexOf(m[2].toLowerCase()), c=+gIso(k).slice(5,7)-1; return a<0||b<0||(a<=b?c>=a&&c<=b:c>=a||c<=b); };
const gIn = (s,d) => { const m=d.slice(5); return s.dates?s.dates.some(w=>d>=w[0]&&d<=w[1]):(s.win||[]).some(w=>w[0]<=w[1]?(m>=w[0]&&m<=w[1]):(m>=w[0]||m<=w[1])); };
const gSeason = (d,k) => !S.start||!window.SPOTS ? [] : SPOTS.filter(s=>s.r===G_CODE[d.region]&&[].concat(s.zone).some(z=>(gPart(d).z||[]).includes(z))&&s.name_en&&gIn(s,gIso(k))).slice(0,4);
const gPill = (attr,val,on,txt,sub) => `<button type="button" class="pl" ${attr}="${val}" aria-pressed="${on}">${txt}${sub?`<small>${sub}</small>`:''}</button>`;
const gFrom = (kind,g) => { const A=(kind==='air'?ROUTES[g]:DEST[g].filter(x=>!x.half)).map(x=>price({region:g,svc:kind==='air'?'transfer':'charter',ref:x.id,air:false,van:false},chosen())).filter(r=>r.amt!=null).map(r=>r.rm-(r.van?rmN(r.van):0)); return A.length?'from '+RM(Math.min(...A)):''; };
function gMoveQ(d,k){
  const from=gMove(k); if(!from) return ''; const by=gBy(d,from), to=d.region, both=from!=='jeju'&&to!=='jeju', st=by==='ktx'?'station':'airport', amt=r=>{ const a=price(r,chosen()); return a.amt==null?'On request':'+'+RM(a.rm); };
  const row=(attr,on,name,a)=>`<button type="button" class="pl" ${attr} aria-pressed="${on}"><span>${on?'✓ ':''}${name}</span><small>${a}</small></button>`;
  let h=`<div class="gmove"><p class="gq">On this day you travel from ${REGION[from]} to ${REGION[to]}. Need a car to the ${st}? <small>Tap what you need. Train and flight tickets are not included.</small></p>`
    +(both?'<div class="pills">'+gPill('data-wby','ktx',by==='ktx','By KTX train')+gPill('data-wby','fly',by==='fly','By flight')+'</div>':'')+'<div class="pills col" style="margin-top:10px">'
    +row('data-wmv="from"',!!d.mvFrom,G_LEAVE[from][by][1],amt(gRide(from,G_LEAVE[from][by],d,k)));
  if(d.kind==='tour'){ const x=price(Object.assign({},d,{air:true,van:false}),chosen()), y=price(Object.assign({},d,{air:false,van:false}),chosen()); h+=row('data-wmv="air"',!!d.air,G_COME[to][by][1].split(' → ')[0]+' pick-up by your car for the day',x.amt==null||y.amt==null?'On request':'+'+RM(x.rm-y.rm)); }
  else if(d.kind!=='air') h+=row('data-wmv="to"',!!d.mvTo,G_COME[to][by][1],amt(gRide(to,G_COME[to][by],d,k)));
  h+='</div>';
  if((d.mvFrom||d.mvTo)&&d.kind!=='air'&&!(d.kind==='tour'&&d.air)) h+=`<p class="gq">${by==='ktx'?'Your train':'Your flight'} <small>Number and time. You can add it later.</small></p><input class="gin" data-wflight="${k}" value="${esc(d.flight)}" placeholder="${by==='ktx'?'KTX 021, leaves 10:00':'KE1105, leaves 10:00'}" aria-label="${by==='ktx'?'Train':'Flight'} number and time">`;
  return h+'</div>';
}
function gEditor(d,k){
  const many=W.days.length>1, R=W.regions, mv=gMove(k), hubs=gHubs(d.region);
  const kind=(v,t,sub)=>`<button type="button" class="pl two" data-wkind="${v}" aria-pressed="${d.kind===v}"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</button>`;
  const where=R.length>1?'<p class="gq">Where are you on this day?</p><div class="pills">'+R.map(g=>gPill('data-wreg',g,d.region===g,REGION[g])).join('')+'</div>':'';
  let h='<div class="ed">'+where+gMoveQ(d,k)+'<p class="gq">What do you need'+(mv?' in '+REGION[d.region]:' on this day')+'?</p><div class="pills col">'
    +(mv&&d.kind!=='air'?'':kind('air',hubs+' transfer','One way'+(gFrom('air',d.region)?' · '+gFrom('air',d.region):'')))
    +kind('tour','Car with driver','10 hours'+(gFrom('tour',d.region)?' · '+gFrom('tour',d.region):''))+(many?kind('none','No car on this day',''):'')+'</div>';
  if(d.kind!=='air'&&d.kind!=='tour') return h+'</div>';
  const hotel=`<p class="gq">Your hotel in ${REGION[d.region]} <small>${!d.placeOwn&&d.place&&d.placeFrom>=0?'Same as '+gDate(d.placeFrom)+'. Somewhere else? Type it here.':'You can add it later.'}</small></p><div class="sug"><input class="gin" data-whotel="${k}" value="${esc(d.place)}" placeholder="Hotel name or address" autocomplete="off" aria-label="Hotel name or address"><ul id="gSug${k}" hidden></ul></div>`;
  const fl=(rail,sub,ph)=>`<p class="gq">${rail?'Your train':'Your flight'} <small>${sub} You can add it later.</small></p><input class="gin" data-wflight="${k}" value="${esc(d.flight)}" placeholder="${ph}" aria-label="${rail?'Train':'Flight'} number and time">`;
  if(d.kind==='air'){
    const it=gItem(d), n=pax(), R=ride(d.ref), bp=meetTxt(d,R), P=x=>price({region:d.region,svc:'transfer',ref:x.id},chosen()), A=x=>{ const r=P(x); return r.amt==null?'On request':RM(r.rm-(r.van?rmN(r.van):0)); }, me=P(it), rail=/^ktx/.test(it.id), out=/^Leaving/.test(it.label);
    // Big vehicles have no name sign: we tell the group on WhatsApp where the driver waits (12/29 01:34 MOON)
    const meet=bp||it.tip||(R&&R.v?'We tell you on WhatsApp where your driver waits.':rail?'Arriving by train? Your driver meets you on the platform with your name on a sign.':it.sign?(/⇄/.test(it.label)?'Arriving? ':'')+'Your driver waits at arrivals with your name on a sign.':'Your driver meets you at the airport, or at your hotel entrance.');
    h+=`<p class="gq">Which transfer? <small>One way, for ${n===1?'1 person':'your group of '+n}.${R&&R.n?(R.n-R.lug>1?' You travel in '+(R.n-R.lug)+' vans. Each seats up to '+CALL_SEATS+', with your suitcases behind.':n===CALL_SEATS?' One van for five is a tight fit: four sit in the back row.':''):''}</small></p><div class="pills col">`+ROUTES[d.region].map(x=>gPill('data-wref',x.id,d.ref===x.id,x.label,A(x))).join('')+'</div>'
      +(me.van?lugRow(lugWhy+' <button type="button" class="glink" data-wbags>See how they fit</button>',RM(rmN(me.van)),R.n?R.lug:R.bags):'')
      +fl(rail,'Number and time.',rail?'KTX 021, arrives 10:42':out?'MH67, departs 23:10':'MH66, lands 06:30')+hotel
      +`<p class="gnote">${meet} The price is the same at night${LATE.has(it.id)?', and a late flight costs nothing extra':''}.</p>`;
  } else {
    // Airport or station on this day: no, pick-up or drop-off. Asked first, because it is part of what the guest needs that day (12/29 18:27 MOON)
    const ak=gAirK(d), rail=gHubW(d)==='station', X=price(Object.assign({},d,{air:true,van:false}),chosen()), Y=price(Object.assign({},d,{air:false,van:false}),chosen()), add=X.amt==null||Y.amt==null?'':X.rm-Y.rm?' +'+RM(X.rm-Y.rm)+'.':' No extra charge.';
    if(!mv) h+=`<p class="gq">${hubs} on this day? <small>For the day you land or leave, with your suitcases on board.${add}</small></p><div class="pills g3">`+gPill('data-wairk','none',!ak,'No')+gPill('data-wairk','pick',ak==='pick','Pick-up')+gPill('data-wairk','drop',ak==='drop','Drop-off')+'</div>'
      +(ak&&VAN_AT[d.region]?'<div class="pills" style="margin-top:8px" role="group" aria-label="Where">'+VAN_AT[d.region].map(x=>`<button type="button" class="pl sm" data-wstn="${x[0]}" aria-pressed="${(d.stn||'')===x[0]}">${x[1]}</button>`).join('')+'</div>':'');
    const G=gGroups(d.region), gi=Math.max(0,G.findIndex(q=>q.items.some(x=>x.id===d.ref))), mine=G[gi], it=gItem(d), I=gPart(d), many2=G.length>1;
    const amt=q=>q.amt==null?'On request':RM(q.rm), open=q=>gParts(q,k).filter(p=>!gShut(p,k)), name=q=>(open(q).length?open(q):gParts(q,k)).map(p=>p.s||p.t).join(' · ');
    const one=!many2&&gParts(mine,k).length>1;   // Jeju: one price, three areas
    if(one) h+='<p class="gq">Which area? <small>One area a day. Each is '+amt(mine)+' for the whole vehicle.</small></p><div class="pills col">'+gParts(mine,k).map(p=>`<button type="button" class="pl zn" data-wpart="${p.ref},${p.i}" aria-pressed="${d.ref===p.ref&&(d.part||0)===p.i}"><span><b>${G_NAME[p.ref]||p.t}</b></span></button>`).join('')+'</div>';
    else if(!many2) h+=`<div class="zone1" style="margin-top:18px"><span>${name(mine)} · ${amt(mine)}<small>For the whole vehicle</small></span></div>`;   // Busan: one zone, nothing to choose
    else if(!d.custom) h+='<p class="gq">Which zone? <small>The zone sets the price, for the whole vehicle. You choose the places next.</small></p><div class="pills col">'+G.map((q,i)=>{ const o=open(q)[0], t=o||gParts(q,k)[0];
        return `<button type="button" class="pl zn" data-wpart="${t.ref},${t.i}" aria-pressed="${i===gi}" ${o?'':'disabled'}><span><b>Zone ${String.fromCharCode(65+i)}</b>${name(q)}</span><small>${o?amt(q):'Closed on your date'}</small></button>`; }).join('')+'</div>';
    else h+=`<div class="zone1" style="margin-top:18px"><span>Zone ${String.fromCharCode(65+gi)} · ${amt(mine)}<small>${name(mine)}</small></span><button type="button" class="glink" data-wcustom="0">Change zone</button></div>`;
    if((d.gone||[]).length) h+=`<p class="gwarn">Taken out, because it is too far from here: <b>${d.gone.map(p=>esc(gClean(p))).join(', ')}</b>. <button type="button" class="glink" data-wput>Put back</button></p>`;
    // One list for the whole zone. The tap on a place also tells which part of the zone the day goes to.
    const PP=one?[I].map(p=>Object.assign({ref:d.ref,i:d.part||0},p)):open(mine), PL=window.PLACES||{}, pool=new Map(); PP.slice().sort((a,b)=>(b.ref===d.ref&&b.i===(d.part||0))-(a.ref===d.ref&&a.i===(d.part||0))).forEach(p=>gPlaces(p,k).forEach(x=>{ if(!pool.has(x)) pool.set(x,p); }));
    const all=PP.flatMap(p=>gPlaces(p,k).filter(x=>pool.get(x)===p)), max=d.ref==='seoul'||d.ref==='seoulh'?4:3, multi=PP.length>1, near=gNear(d).filter(p=>!d.places.includes(p));
    const cats=multi?PP.map((p,i)=>['p'+i,p.s||p.t]):Object.keys(G_CAT).filter(c=>all.some(p=>(PL[p]||{}).c===c)).map(c=>[c,G_CAT[c]]), cat=all.length>4&&cats.length>1&&cats.some(c=>c[0]===d.cat)?d.cat:'', list=!cat?all:multi?all.filter(x=>gPlaces(PP[+cat.slice(1)],k).includes(x)):all.filter(p=>(PL[p]||{}).c===cat);
    const inPart=d.places.some(p=>(I.places||[]).includes(p)), ski=(inPart||!multi)&&(I.ski||Object.values(I.skiPlace||{})[0]), sk=ski&&gSki(ski,k);
    h+=(all.length?'<p class="gq">What do you want to see? <small>Tap the places you like. You can also decide later on WhatsApp.</small></p>':'<p class="gq">Any stops on the way? <small>Only if you like.</small></p>')
      +(d.places.length?`<ol class="plist" data-k="${k}">`+d.places.map((p,i)=>`<li data-p="${esc(p)}"><button type="button" data-grip aria-label="Move ${esc(p)}">≡</button><i>${i+1}</i><span>${esc(p)}</span><button type="button" data-wdel="${i}" aria-label="Remove ${esc(p)}">×</button></li>`).join('')+'</ol>':'')
      +(sk?`<p class="${sk.st==='yes'?'gopen':'gwarn'}">${ski==='yongpyong'?'Yongpyong ski resort: ':''}${sk.txt}</p>`:'')
      +(all.length>4&&cats.length>1?'<div class="cats" role="group" aria-label="Show">'+[['','All '+all.length]].concat(cats).map(([c,t])=>`<button type="button" data-wcat="${c}" aria-pressed="${cat===c}">${t}</button>`).join('')+'</div>':'')
      +(all.length?`<div class="pcs" data-keep="pc${k}">`+list.map(p=>{ const q=PL[p]||{}, on=d.places.includes(p), nm=gClean(p), t=pool.get(p); return `<button type="button" class="pc" data-wtog="${esc(p)}" data-wto="${t.ref},${t.i}" aria-pressed="${on}">${q.u?`<img src="${q.u}" alt="" loading="lazy" width="150" height="94" onerror="gRetry(this)">`:`<i aria-hidden="true">${esc(nm[0])}</i>`}<b>${esc(nm)}</b><small>${esc(q.d||'')}</small><em>${on?'✓ Added':'+ Add'}</em></button>`; }).join('')+'</div>':'')
      +`<div class="gown"><input class="gin" id="gOwn${k}" data-wown="${k}" maxlength="60" placeholder="Another place? Type it here" aria-label="Another place you want to see" autocomplete="off"><button type="button" class="glink" data-wownadd="${k}">+ Add</button></div>`;
    const picks=gSeason(d,k).filter(s=>!d.places.includes(s.name_en)&&!all.some(p=>p.replace(/ \(.*\)$/,'')===s.name_en));
    if(picks.length) h+='<div class="season"><b>In season around '+gDate(k)+'</b>'+picks.map(s=>{ const t=(s.en||'').split(' — '), n=t[0]===s.name_en&&t[1]?t[1][0].toUpperCase()+t[1].slice(1):t[0]; return `<button type="button" data-wadd="${esc(s.name_en)}"><span>${esc(s.name_en)}<small>${esc(n)}</small></span><em>+ Add</em></button>`; }).join('')+'<small>Dates can shift. We check before your trip.</small></div>';
    if(near.length) h+='<p class="gnote"><b>Seoul on the way back,</b> at the same price:</p><div class="chipz">'+near.map(p=>`<button type="button" data-wadd="${esc(p)}">${p}</button>`).join('')+'</div>';
    if(d.places.length>max) h+=`<p class="gwarn">About ${max} places fit in one day. We check the timing with you on WhatsApp.</p>`;
    // The day's details: when it starts (a pick-up day starts when the flight or train arrives), the flight or train, the hotel
    const goSel=`<p class="gq">Start time <small>From your hotel.</small></p><select class="gin" data-wgo="${k}" aria-label="Start time">${startsOf(d).map(x=>`<option ${startOf(d)===x?'selected':''}>${x}</option>`).join('')}</select>`;
    h+=(ak==='pick'?fl(rail,'Number and arrival time.',rail?'KTX 021, arrives 10:42':'MH66, lands 06:30')+`<p class="gnote">Your 10 hours start when you meet your ${S.driver==='en'&&!onboard(chosen())?'guide':'driver'}, not when you ${rail?'arrive':'land'}. The day ends by 20:00 at the latest.${d.region==='seoul'&&!d.stn&&chosen()!=='staria'?' '+BUSPARK:''}</p>`
        :goSel+(ak==='drop'?fl(rail,'Number and departure time.',rail?'KTX 046, leaves 17:00':'MH67, departs 23:10'):''))
      +hotel+(d.region==='jeju'?'<p class="gnote">The price is for a hotel in Jeju city.</p>':'')
      +`<p class="gnote"><button type="button" class="glink" data-open="${[d.region,'charter',d.ref].join(',')}">See an example day and other vehicles</button></p>`;
  }
  return h+'</div>';
}
// Korean-speaking driver or English-speaking guide: what each one gives, in full
function gService(){
  const E=$('gEn'), tours=S.days.filter(d=>d.svc==='charter'), cur=chosen(); E.hidden=!tours.length; if(!tours.length) return;
  const nd=tours.length, V=VEH.find(v=>v.id===(cur||S.vehicle))||VEH[0], big=V.id!=='staria'; let add=0; const no=[];
  // What the guide adds, in the same ringgit parts as the plan, so the total moves by exactly this much
  tours.forEach(d=>{ if(big){ add+=rmN(GUIDE); return; } const z=gItem(d), full=d.ref==='seoulh'?DEST.seoul[0]:z; if(full.en==null){ no.push(z.label); return; }
    add+=rmN(full.en)+(d.air&&airEn(d)?rmN(airEn(d)):0)-rmN(z.p.staria)-(d.air&&air(d,'staria')?rmN(air(d,'staria')):0); });
  const li=(c,t)=>`<li class="${c}">${t}</li>`, tooMany=big&&pax()>V.max-1, none=!big&&no.length===tours.length;
  // A guide on board sits in the front seat, so that seat takes no bags and a luggage van may be needed. The page says so next to the guide's price.
  let vanMore=0; if(big&&!tooMany&&carries()){ const was=S.driver, vans=x=>{ S.driver=x; gSync(); return S.days.reduce((t,d)=>{ const r=price(d,chosen()); return t+(r.van?rmN(r.van):0); },0); }, a=vans('kr'), b=vans('en'); S.driver=was; gSync(); vanMore=b-a; }
  E.innerHTML='<p class="gq">Driver only, or a guide too?</p><div class="svcs">'
    +`<button type="button" class="svc" data-wen="kr" aria-pressed="${S.driver==='kr'}"><b>Korean-speaking driver<small>In your price</small></b><ul>`
      +li('y','Drives you and waits at every stop')+li('y','Speaks simple English. We translate on WhatsApp all day')+li('n','Does not guide you at the sights')+'</ul></button>'
    +`<button type="button" class="svc" data-wen="en" aria-pressed="${S.driver==='en'}" ${(tooMany||none)&&S.driver!=='en'?'disabled':''}><b>${big?'English-speaking guide on board':'English-speaking driver-guide'}<small>${none?'Not offered here':'+'+RM(add)}</small></b><ul>`
      +(big?li('y','A licensed guide rides with you, next to the driver')+li('y','Explains and walks with you at every sight')
           :li('y','A licensed guide who also drives')+li('y','Explains and walks with you at the sights')+li('i','Drops you off where parking is hard, like Myeongdong'))+'</ul></button></div>'
    +(none?'':'<p class="gnote">+'+RM(add)+' is for your '+nd+(nd>1?' days':' day')+' with the car.</p>')
    +(vanMore>0?'<p class="gnote" id="gVanMore">The guide sits in the front seat, so no bags go there. Your bags then need a luggage van: +'+RM(vanMore)+'.</p>':'')
    +(!big&&tours.some(d=>d.ref==='seoulh')?'<p class="gnote">With the guide, a half day becomes a full day.</p>':'')+(no.length?'<p class="gnote">No guide for '+no.join(', ')+'. Ask us on WhatsApp.</p>':'')+(tooMany?'<p class="gnote">Your group fills every seat, so there is no seat for a guide. For a guide, pick a bigger vehicle in step 1.</p>':'');
}
function gVehicles(){
  const p=pax(), rec=recommended(), cur=chosen(), g=W.regions[0]||'seoul', z=DEST[g][0];
  $('gVehHint').innerHTML = rec ? 'We suggest the '+VEH.find(v=>v.id===rec).name+' for '+gPpl()+'.'+(p>=16&&p<=18&&W.regions.length>1?' Moving to another city with all your bags? Pick the 45-seat coach, because a luggage van cannot follow you between cities.':' You can also pick a bigger one.')
    : 'Your group needs more than one vehicle. <a target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent('Hi Jordan, we are '+p+' people and need a private car in Korea.')+'">Ask us on WhatsApp</a> and we quote it.';
  $('gVeh').innerHTML=VEH.map(v=>{ const bad=p>maxOf(v), a=z.p[v.id];
    return `<button type="button" class="vc" data-wveh="${v.id}" aria-pressed="${cur===v.id}" ${bad?'disabled':''}>${rec===v.id?'<em>Best for your group</em>':''}<img src="seats/photo-${v.id}.webp" width="800" height="500" alt="" onerror="this.style.visibility='hidden'"><b>${v.name}</b><small>${v.id==='staria'?'Up to 6 with bags, 9 without':'Up to '+v.max+' people'}</small><small>${bad?'Not enough seats':a==null?'Price on request':'From '+rm(a)+' a day in '+REGION[g]}</small></button>`; }).join('');
}
// Calendar: first tap = the day, second tap = the last day
const gToday = () => firstDay();   // first day a guest can pick
const gAdd = (iso,k) => { const t=new Date(iso+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+k); return t.toISOString().slice(0,10); };
function gCalendar(){
  const C=W.cal, today=gToday(), n=W.mode==='one'?1:W.n; C.ym=C.ym||(S.start||today).slice(0,7);
  if(C.nodate){ $('gCal').innerHTML='<div class="pills">'+gPill('data-wmode','one',W.mode==='one','One day')+gPill('data-wmode','range',W.mode==='range','A few days')+'</div><p class="gnote"><button type="button" class="glink" data-wcal="dates">I know my dates</button></p>'; return; }
  const txt=!S.start?'Choose your dates':n===1?gDate(0):gDate(0)+' to '+gDate(n-1)+' · '+n+' days';
  let h=`<button type="button" class="calf" data-wcal="toggle" aria-expanded="${C.open}"><span>${txt}</span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>`;
  if(C.open){ const [y,m]=C.ym.split('-').map(Number), lead=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7, len=new Date(Date.UTC(y,m,0)).getUTCDate(), end=S.start?gAdd(S.start,n-1):'', last=C.picking?gAdd(S.start,13):'';
    h+=`<div class="cal"><div class="calh"><button type="button" data-wcal="prev" aria-label="Month before" ${C.ym<=today.slice(0,7)?'disabled':''}>‹</button><span>${new Date(Date.UTC(y,m-1,1)).toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})}</span><button type="button" data-wcal="next" aria-label="Next month">›</button></div><div class="calg">`+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat(lead);
    for(let d=1;d<=len;d++){ const iso=C.ym+'-'+String(d).padStart(2,'0'), a=iso===S.start, z=iso===end, mid=S.start&&iso>S.start&&iso<end;
      h+=`<div class="cell ${n>1&&a?'l':n>1&&z?'r':''}"><button type="button" data-wday="${iso}" class="${a||z?'end':mid?'mid':''}" aria-pressed="${!!(a||z||mid)}" ${iso<today||(last&&iso>last)?'disabled':''}>${d}</button></div>`; }
    h+='</div>'+(C.picking?`<div class="calt"><span>More than one day? Tap the last day.</span><button type="button" data-wcal="done">Just ${new Date(S.start+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</button></div>`:'')+'</div>'; }
  if(!S.start) h+='<p class="gnote"><button type="button" class="glink" data-wcal="none">I do not know my dates yet</button></p>';
  $('gCal').innerHTML=h;
}
function gOK(){ if(W.step===0) return W.regions.length>0&&!!chosen(); if(W.step===1) return S.days.length>0; return true; }
function gRender(){
  const last=G_STEPS.length-1;
  $('gH').textContent=G_STEPS[W.step]; $('gSub').textContent=G_SUB[W.step];
  $('gbar').innerHTML=G_STEP1.map((t,i)=>`<li class="${i<=W.step?'on':''}${i===W.step?' cur':''}"><button type="button" data-wstep="${i}"${i<W.step?'':' disabled'}${i===W.step?' aria-current="step"':''}>${i+1} ${t}</button></li>`).join('');
  document.querySelectorAll('[data-step]').forEach(el=>el.hidden=+el.dataset.step!==W.step);
  $('gNo').textContent='Step '+(W.step+1)+' of '+G_STEPS.length;
  gCalendar();
  $('gMore').innerHTML='<button type="button" class="glink" data-wn="1">+ Add a day</button>'+(W.days.length>1?' &nbsp; <button type="button" class="glink" data-wn="-1">Remove the last day</button>':'');
  $('gRegQ').innerHTML='Where in Korea?'+(W.mode==='range'?' <small>Tap every city you will stay in.</small>':'');
  $('gReg').innerHTML=Object.keys(REGION).map(g=>gPill('data-wregion',g,W.regions.includes(g),REGION[g])).join('');
  gVehicles();
  if(W.step===1&&!gRender.soft) $('gDays').innerHTML=W.days.map((d,k)=>{ const open=k===W.open||W.days.length===1, it=d.kind==='air'||d.kind==='tour'?gItem(d):null;
      const T=gRides(k).map(r=>r.name+(price(r,chosen()).van?' + luggage van':'')).concat(it?[(d.kind==='tour'?gTitleOf(d):it.label)+gAirTxt(d)+(price(d,chosen()).van?' + luggage van':'')]:[]), sum=gDaySum(k);
      const nD=W.days.length, of=nD>1?'Day '+(k+1)+' of '+nD:'', next=open&&d.kind&&k<nD-1?`<p class="gnx"><button type="button" class="gline" data-wjump="${k+1}">Next day: ${gDate(k+1)}${CHEV_R}</button></p>`:'';
      return `<div class="gday ${open?'open':''}" data-day="${k}"><button type="button" data-wopen="${k}" aria-expanded="${open}"><span>${of&&S.start?'<i>'+of+'</i>':''}<b>${S.start||!of?gDate(k):of}</b>${T.length?T.map(esc).join('<br>'):d.kind==='none'?'No car on this day':(W.regions.length>1?REGION[d.region]+' · ':'')+(open?'Not chosen yet':'Tap to choose')}</span><em ${sum?'':'class="gnew"'}>${sum||(d.kind==='none'?'':'+ Add')}</em></button>${open?gEditor(d,k)+next:''}</div>`; }).join('');
  // The strip of days under the steps: which day is open, which are done, and the city of each. A tap opens that day (12/29 20:40 MOON)
  { const E=$('gStrip'), nD=W.days.length, on=W.step===1&&nD>1; E.hidden=!on;
    if(on){ E.innerHTML=W.days.map((d,k)=>{ const done=gEntries(k).length>0, none=d.kind==='none', dt=S.start?new Date(gIso(k)+'T00:00:00'):null, st=done?'chosen':none?'no car':'not chosen yet';
        return `<button type="button" class="gchip${done?' done':none?' none':''}" data-wjump="${k}" ${k===W.open?'aria-current="true"':''} aria-label="Day ${k+1} of ${nD}, ${gDate(k)}, ${REGION[d.region]}, ${st}"><b>${dt?dt.toLocaleDateString('en-GB',{weekday:'short'})+' '+dt.getDate():'Day '+(k+1)}</b><span>${done?(W.regions.length>1?REGION[d.region]+' ✓':'Chosen'):none?'No car':W.regions.length>1?REGION[d.region]:'To choose'}</span></button>`; }).join('');
      const c=E.querySelector('[aria-current]'); if(c) E.scrollLeft+=c.getBoundingClientRect().left-E.getBoundingClientRect().left-(E.clientWidth-c.offsetWidth)/2; } }
  document.documentElement.style.setProperty('--gh',$('gHead').offsetHeight+'px');
  gRender.soft=false;
  gService();
  document.querySelectorAll('[data-wback]').forEach(b=>b.hidden=W.step===0);
  document.querySelectorAll('[data-wnext]').forEach(b=>{ b.disabled=!gOK(); b.hidden=W.step===last; b.textContent=W.step===last-1?'See my plan':'Next'; });
  $('wa2').hidden=W.step!==last;
  const got=W.days.filter((d,k)=>d.kind==='none'||gEntries(k).length).length, n=W.days.length, free=W.days.map((d,k)=>gEntries(k).length?'':gDate(k)).filter(Boolean);
  if(S.days.length){ const t=tripTotal(chosen()), all=t.open===S.days.length; $('barTotal').textContent=all?'On request':RM(t.rm);
    $('barInfo').textContent=$('barInfo').style.color?'Your bags need a bigger vehicle':W.step===1&&got<n?got+' of '+n+' days chosen':(all?'':t.open?'+ '+t.open+' on request · ':won(t.sum)+' · ')+gPpl()+(W.step===last?'':' · '+n+' day'+(n>1?'s':'')); }
  $('gNoCar').textContent=n>1&&free.length?'No car on '+free.join(', ')+'.':''; $('gNoCar').hidden=!$('gNoCar').textContent;
  if(W.step>0&&!$('gResume').hidden){ $('gResume').hidden=true; gReady=true; }
  if(!S.days.length&&W.step>0){ $('barTotal').textContent='RM 0'; $('barInfo').textContent='Your price adds up as you choose'; }
  else if(!S.days.length){ const v=chosen()||'staria', g=W.regions[0]||'seoul', a=DEST[g][0].p[v]; $('barTotal').textContent=a==null?'Price on request':'From '+rm(a); $('barInfo').textContent=VEH.find(x=>x.id===v).name+' · one day in '+REGION[g]; }
}
// Every luggage van of the plan in one card, trip by trip, so the sum explains itself (12/29 20:40 MOON: "at first I thought, why is the luggage van so expensive")
function gVans(){
  const cur=chosen(), L=[], E=$('gVans'); W.days.forEach((D,k)=>gEntries(k).forEach(d=>{ const v=(price(d,cur).parts||[]).find(p=>p[0]==='van'); if(!v) return;
    const rail=d.svc==='charter'?gHubW(d)==='station':/^ktx/.test(d.ref);
    L.push({k,n:v[2],rm:rmN(v[1]),hub:rail?'station':'airport',day:d.svc==='charter',t:d.svc==='charter'?(arrives(d)?'Pick-up at ':'Drop-off at ')+gAt(d):(d.name||gItem(d).label)}); }));
  if(!L.length){ E.innerHTML=''; return; }
  const sum=L.reduce((t,x)=>t+x.rm,0), hubs=[...new Set(L.map(x=>x.hub))].sort().join(' or ');
  E.innerHTML=`<div class="gvan"><div class="gvh"><b>✓ Luggage van${L.some(x=>x.n>1)?'s':''}</b><em>+${RM(sum)}</em></div>`
    +`<p>${L.some(x=>x.day)?'Not all your bags fit in your vehicle. A second van carries the rest between the '+hubs+' and your hotel.':'Your transfer van cannot take all your bags. A second van carries the rest between the '+hubs+' and your hotel.'}${L.length>1?' You pay it on each of these '+L.length+' trips:':''}</p>`
    +(L.length>1?'<ul>'+L.map(x=>`<li><span>${gDate(x.k)} · ${esc(x.t)}${x.n>1?' · '+x.n+' vans':''}</span><b>${RM(x.rm)}</b></li>`).join('')+'</ul>':'')
    +'<p class="tip">It comes off by itself when all your bags fit.</p>'+'</div>';
}
// The drawing opens on the vehicle for the day when there is one. It moves to another vehicle only when the guest taps its name.
let gSimPick=false; document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-simv]')) gSimPick=true; },true);
const kBase = render;
// Every draw first settles the days (and the luggage van that bags need), so a change of people or bags moves the price at once (12/29 18:27 MOON)
render = function(){ const keep=gKeep(); gSync(); if(!gSimPick) simV=''; kBase(); gVans(); gLines(); gRender(); $('bagbox').hidden=!hasLug(); document.querySelectorAll('[data-keep]').forEach(el=>{ if(keep[el.dataset.keep]) el.scrollLeft=keep[el.dataset.keep]; }); };
const gGo = () => { gSync(); norm(); render(); };
// After a tap the page is drawn again. Keep what was tapped under the finger; put a day that was opened at the top.
const gKey = b => { const a=[...b.attributes].find(x=>x.name.startsWith('data-w')), box=b.closest('[data-day]'); return a?(box?`[data-day="${box.dataset.day}"] `:'')+`[${a.name}="${a.value.replace(/["\\]/g,'\\$&')}"]`:''; };
const gKeep = () => { const o={}; document.querySelectorAll('[data-keep]').forEach(el=>o[el.dataset.keep]=el.scrollLeft); return o; };
function gSettle(el0,key,y0,keep,opened){
  document.querySelectorAll('[data-keep]').forEach(el=>{ if(keep[el.dataset.keep]) el.scrollLeft=keep[el.dataset.keep]; });
  if(opened!=null){ const el=document.querySelector(`.gday[data-day="${opened}"]`); if(el) window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-8-$('gHead').offsetHeight); return; }
  const el=el0.isConnected?el0:key&&document.querySelector(key); if(el) window.scrollBy(0,el.getBoundingClientRect().top-y0);
}
const gTop = () => $('gcard').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
// Steps. Every step forward is one entry in the phone's history, so the phone's own back button goes one step back and does not leave the page (12/29 18:27 MOON)
let gDepth=0;
function gShow(n){ const was=W.step; W.step=Math.max(0,Math.min(G_STEPS.length-1,n)); if(W.cal.picking){ W.cal.picking=false; W.cal.open=false; } if(W.step===1&&was===0) gShape(); gGo(); gTop(); }
function gStepTo(n){
  if(n===W.step||n<0||n>=G_STEPS.length) return;
  if(n>W.step){ if(!gOK()) return; gShow(W.step+1); gDepth++; try{ history.pushState({g:W.step,d:gDepth},''); }catch(e){} return; }
  const back=W.step-n; if(gDepth>=back){ try{ return history.go(-back); }catch(e){} }
  gShow(n); try{ history.replaceState({g:W.step,d:gDepth},''); }catch(e){}
}
window.addEventListener('popstate',e=>{ const st=e.state; if(!st||typeof st.g!=='number') return; gDepth=st.d||0; if(st.g===W.step) return;
  if(st.g>W.step&&!gOK()){ try{ history.replaceState({g:W.step,d:gDepth},''); }catch(x){} return; } gShow(st.g); });
// Another zone, or another part of the same zone. Places that do not belong there are taken out and named, with one tap to put them back. A place typed by the guest stays inside its own zone (12/29 11:03 MOON).
function gSetPart(d,k,ref,part){
  const G=gGroups(d.region), z=r=>G.findIndex(q=>q.items.some(x=>x.id===r)), same=z(ref)===z(d.ref), solo=d.region==='jeju', old=d.places;
  d.ref=ref; d.part=part; d.custom=true; if(!same) d.cat='';
  const ok=new Set([...(gPart(d).places||[]),...(same&&!solo?d.mine:[]),...gNear(d),...gSeason(d,k).map(s=>s.name_en)]);
  d.places=old.filter(p=>ok.has(p)); d.mine=d.mine.filter(p=>ok.has(p)); d.gone=old.filter(p=>!ok.has(p));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled) return; const D=b.dataset, box=b.closest('[data-day]'), k=box?+box.dataset.day:W.open, d=W.days[k];
  if(D.wmode){ W.mode=D.wmode; W.n=W.mode==='one'?1:Math.max(3,W.n); gShape(); }
  else if(D.wn){ const n=Math.max(1,Math.min(14,W.days.length+ +D.wn)); W.mode=n>1?'range':'one'; W.n=n; gShape(); if(+D.wn>0) W.open=n-1; }
  else if(D.wday){ const C=W.cal; if(C.picking&&D.wday>=S.start){ const n=Math.round((Date.parse(D.wday)-Date.parse(S.start))/864e5)+1; W.mode=n>1?'range':'one'; W.n=n; C.picking=false; C.open=false; } else { S.start=D.wday; W.mode='one'; W.n=1; C.picking=true; } gShape(); }
  else if(D.wcal){ const C=W.cal, a=D.wcal; if(a==='toggle') C.open=!C.open; else if(a==='done'){ C.picking=false; C.open=false; gShape(); } else if(a==='none') C.nodate=true; else if(a==='dates'){ C.nodate=false; C.open=true; } else { const [y,m]=C.ym.split('-').map(Number); C.ym=new Date(Date.UTC(y,m-1+(a==='next'?1:-1),1)).toISOString().slice(0,7); } }
  else if(D.wregion){ if(W.mode==='one') W.regions=[D.wregion]; else { const i=W.regions.indexOf(D.wregion); i<0?W.regions.push(D.wregion):W.regions.length>1&&W.regions.splice(i,1); W.regions.sort((a,c)=>Object.keys(REGION).indexOf(a)-Object.keys(REGION).indexOf(c)); } gShape(); }
  else if(D.wveh){ S.vehicle=D.wveh===recommended()?'auto':D.wveh; }
  else if(b.hasAttribute('data-wnext')){ return gStepTo(W.step+1); }
  else if(b.hasAttribute('data-wback')){ return gStepTo(W.step-1); }
  else if(D.wstep!=null&&D.wstep!==''){ return gStepTo(+D.wstep); }
  else if(D.wopen!=null&&D.wopen!==''){ if(W.days.length>1) W.open=W.open===+D.wopen?-1:+D.wopen; }
  else if(D.wkind){ const g=d.region, keep={place:d.place,placeOwn:d.placeOwn,flight:D.wkind==='air'||gMove(k)?d.flight:'',mvBy:d.mvBy,mvFrom:d.mvFrom,mvTo:d.mvTo}; if(d.mvTo&&D.wkind==='tour'){ keep.air=true; keep.stn=gStn(d,k); } else if(d.air&&gMove(k)) keep.mvTo=true; Object.assign(d,D.wkind==='none'?{kind:'none'}:gNewDay(D.wkind,g,D.wkind==='air'&&k>0&&k===W.days.length-1?(ROUTES[g].find(x=>/^Leaving/.test(x.label))||ROUTES[g][0]).id:undefined),keep,{touched:true}); }
  else if(D.wreg){ const kd=d.kind; Object.assign(d,gNewDay(kd==='air'?'air':'tour',D.wreg),{kind:kd,touched:true,mvFrom:false,mvTo:false}); }
  else if(D.wref||D.wpart){ const [r,pi]=(D.wpart||D.wref).split(','); d.touched=true; if(d.kind==='tour') gSetPart(d,k,r,+(pi||0)); else d.ref=r; }
  else if(b.hasAttribute('data-wput')){ d.gone.forEach(p=>{ if(!d.places.includes(p)) d.places.push(p); if(!d.mine.includes(p)) d.mine.push(p); }); d.gone=[]; }
  else if(b.hasAttribute('data-wbags')){ $('bagbox').open=true; $('bagbox').scrollIntoView({block:'start'}); return; }
  else if(D.wcustom){ d.custom=D.wcustom==='1'; }
  else if(D.wby){ d.mvBy=D.wby; d.touched=true; if(d.kind==='tour'&&d.air) d.stn=gStn(d,k); }
  else if(D.wmv){ d.touched=true; if(D.wmv==='from') d.mvFrom=!d.mvFrom; else if(D.wmv==='to') d.mvTo=!d.mvTo; else { d.air=!d.air; if(d.air){ d.go=''; d.stn=gStn(d,k); } } }
  else if(D.wairk){ d.touched=true; if(D.wairk==='none'){ d.air=false; d.flight=''; } else { d.air=true; if(D.wairk==='pick') d.go=''; else if(!startsOf(d).includes(d.go)) d.go='09:00'; } }
  else if('wstn' in D){ d.stn=D.wstn; d.touched=true; }
  else if('wcat' in D){ d.cat=D.wcat; }
  else if(D.wresume){ $('gResume').hidden=true; gReady=true; if(D.wresume==='1'&&gLoad(gSaved.p)){ $('gName').value=gSaved.n||''; if(gSaved.t){ $('gTitle').value=gSaved.t; $('gTTxt').textContent=gSaved.t; } $('gMsg').value=gSaved.m||''; gGo(); return gTop(); } try{ localStorage.removeItem('arbaCarPlan'); }catch(e){} return; }
  else if(b.hasAttribute('data-wshare')){ return gShare(); }
  else if(b.hasAttribute('data-wprint')){ return gPrintPlan(); }
  else if(D.wtog){ const i=d.places.indexOf(D.wtog); if(i>=0) d.places.splice(i,1); else { const [r,pi]=(D.wto||'').split(','); if(r&&(r!==d.ref||+pi!==(d.part||0))) gSetPart(d,k,r,+pi); else d.gone=[]; d.places.push(D.wtog); } d.custom=true; }
  else if(D.wownadd!=null&&D.wownadd!==''){ gOwn(+D.wownadd); }
  else if(b.id==='gTBtn'){ gTitles(b.getAttribute('aria-expanded')!=='true'); return; }
  else if(D.wtitle){ $('gTitle').value=D.wtitle; $('gTTxt').textContent=D.wtitle; gTitles(false); $('gTBtn').focus(); links(); return; }
  else if(D.wadd){ if(!d.places.includes(D.wadd)) d.places.push(D.wadd); d.custom=true; }
  else if(D.wdel!=null&&D.wdel!==''){ d.places.splice(+D.wdel,1); }
  else if(D.wen){ S.driver=D.wen; }
  else if(D.wpick!=null&&D.wpick!==''){ d.place=W.sug[+D.wpick]; d.placeOwn=true; }
  else if(D.wjump!=null&&D.wjump!==''){ W.open=Math.max(0,Math.min(W.days.length-1,+D.wjump)); }
  else return;
  const key=gKey(b), y0=b.getBoundingClientRect().top, keep=gKeep(), opened=D.wopen!=null&&D.wopen!==''&&W.open===+D.wopen?W.open:(D.wn&&+D.wn>0)||(D.wjump!=null&&D.wjump!=='')?W.open:null;
  gGo(); gSettle(b,key,y0,keep,opened);
});
document.addEventListener('change',e=>{ const el=e.target, box=el.closest('[data-day]'); if(!box) return; const d=W.days[+box.dataset.day];
  if(el.dataset.wgo!=null){ d.go=el.value; gRender.soft=true; gGo(); } });
// Arriving in a new city with the car for the day: by train it meets the group at the station, by flight at the airport of that city (Gimpo for Seoul)
const gStn = (d,k) => gBy(d,gMove(k))==='ktx'?'stn':d.region==='seoul'?'gmp':'';
// A place the guest types. Characters that divide the WhatsApp message are taken out.
function gOwn(k){ const d=W.days[k], v=$('gOwn'+k).value.replace(/[|>₩\n]/g,' ').replace(/\s+/g,' ').trim().slice(0,60); if(!v) return; if(!d.places.includes(v)) d.places.push(v); if(!d.mine.includes(v)) d.mine.push(v); d.custom=true; }
function gTitles(open){ $('gTPop').hidden=!open; $('gTBtn').setAttribute('aria-expanded',open); const v=$('gTitle').value; $('gTPop').querySelectorAll('[data-wtitle]').forEach(x=>x.setAttribute('aria-selected',x.dataset.wtitle===v)); }
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.wown!=null){ e.preventDefault(); gOwn(+e.target.dataset.wown); gGo(); } if(e.key==='Escape'&&!$('gTPop').hidden){ gTitles(false); $('gTBtn').focus(); } });
$('gCred').innerHTML=Object.entries(window.PLACES||{}).filter(([,q])=>q.u).map(([n,q])=>`<a target="_blank" rel="noopener" href="${q.p}">${esc(n)}</a> by ${esc(q.by)} (${q.lic})`).join(', ')+'. Photos are cropped.';
// Commons slows down when many photos load at once: try twice more, then show the words alone.
function gRetry(im){ const n=+(im.dataset.n||0); if(n>=2){ const i=document.createElement('i'); i.textContent=(im.nextElementSibling||{}).textContent?im.nextElementSibling.textContent[0]:''; return im.replaceWith(i); } im.dataset.n=n+1; const u=im.src; setTimeout(()=>{ im.removeAttribute('src'); im.src=u; },1500*(n+1)); }
let gTimer=0, gSeq=0;
document.addEventListener('input',e=>{ const el=e.target;
  if(el.id==='gName'||el.id==='gMsg'||el.id==='gTitle') return links();
  if(el.dataset.wflight!=null){ W.days[+el.dataset.wflight].flight=el.value; return links(); }
  if(el.dataset.whotel==null) return;
  const k=+el.dataset.whotel, d=W.days[k], q=el.value.trim(), U=$('gSug'+k), g=d.region; d.place=el.value; d.placeOwn=!!q; gSync(); links();
  const show=rows=>{ W.sug=rows.map(r=>r[0]); U.hidden=!rows.length; U.innerHTML=rows.map((r,i)=>`<li><button type="button" data-wpick="${i}">${esc(r[0])}<small>${esc(r[1])}</small></button></li>`).join(''); };
  clearTimeout(gTimer); if(q.length<3){ U.hidden=true; return; }
  const ours=G_HOTELS[g].filter(n=>q.toLowerCase().split(/\s+/).every(w=>n.toLowerCase().includes(w))).map(n=>[n,REGION[g]]); show(ours);
  gTimer=setTimeout(()=>{ const my=++gSeq, at=G_AT[g];
    // Only the typed hotel name is sent. Results are limited to places to stay inside the chosen region.
    fetch('https://photon.komoot.io/api/?limit=10&lang=en&bbox='+G_BOX[g]+'&lat='+at[0]+'&lon='+at[1]+['hotel','guest_house','hostel','motel','apartment'].map(t=>'&osm_tag=tourism:'+t).join('')+'&q='+encodeURIComponent(q)).then(r=>r.json()).then(j=>{ if(my!==gSeq||!U.isConnected) return;
      const seen=new Set(ours.map(r=>r[0].toLowerCase())), rows=(j.features||[]).map(f=>f.properties).filter(p=>p.countrycode==='KR'&&p.name).map(p=>[p.name,[p.street,p.district,p.city].filter(Boolean).join(', ')]).filter(r=>!seen.has(r[0].toLowerCase())&&seen.add(r[0].toLowerCase()));
      show(ours.concat(rows).slice(0,6)); }).catch(()=>{}); },350);
});
// Drag a chosen place up or down to change the order
let gDrag=null;
document.addEventListener('pointerdown',e=>{ const h=e.target.closest&&e.target.closest('[data-grip]'); if(!h) return; const li=h.closest('li'); gDrag={li,ul:li.parentNode}; li.classList.add('drag'); h.setPointerCapture(e.pointerId); e.preventDefault(); });
document.addEventListener('pointermove',e=>{ if(!gDrag) return; for(const s of gDrag.ul.children){ if(s===gDrag.li) continue; const r=s.getBoundingClientRect(); if(e.clientY>r.top&&e.clientY<r.bottom){ gDrag.ul.insertBefore(gDrag.li,e.clientY<r.top+r.height/2?s:s.nextSibling); break; } } });
const gDrop=()=>{ if(!gDrag) return; W.days[+gDrag.ul.dataset.k].places=[...gDrag.ul.children].map(x=>x.dataset.p); gDrag=null; gGo(); };
document.addEventListener('pointerup',gDrop); document.addEventListener('pointercancel',gDrop);

// ----- The plan as a short link. Places are written as their number in car/places.js (new places go at the end of that file).
// The link is kept after '#', so it is not sent to the web server. Names and notes are not in it.
const G_R = {seoul:'s',busan:'b',jeju:'j'}, G_RR = {s:'seoul',b:'busan',j:'jeju'}, G_LUG = ['l','m','c','s','w','sl','sm','sc'];
const gEnc = s => encodeURIComponent(s).replace(/[!'()*~]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
function gPack(){ const K=Object.keys(window.PLACES||{});
  return ['1',(S.start||'').replace(/-/g,''),S.party.a,S.party.c,S.party.i,S.vehicle||'auto',S.staria||'',S.driver,G_LUG.map(k=>S.lug[k]||0).join('.').replace(/(\.0)+$/,'')].join(',')+';'
    +W.days.map((d,k)=>[({air:'a',tour:'t',none:'n'})[d.kind]||'u',G_R[d.region],d.kind==='air'||d.kind==='tour'?d.ref:'',d.part||0,d.air?1:0,d.van?1:0,gEnc(d.stn||''),(d.go||'').replace(':',''),gEnc(d.place||''),gEnc(d.flight||''),d.places.length?'p'+d.places.map(p=>{ const i=K.indexOf(p); return i<0?'x'+gEnc(p):i; }).join('!'):'', gMove(k)&&(d.mvFrom||d.mvTo)?'m'+gBy(d,gMove(k))[0]+(d.mvFrom?1:0)+(d.mvTo?1:0):''].join(',').replace(/(,0?)+$/,'')).join(';')+';z'; }
function gLoad(str){ try{
  const K=Object.keys(window.PLACES||{}), A=(str.includes(';')?str:decodeURIComponent(str)).split(';'), H=A[0].split(','); if(H[0]!=='1'||A[A.length-1]!=='z') return false;
  const days=A.slice(1,-1).map(x=>{ if(/^n[sbj]?$/.test(x)) return Object.assign(gNewDay('tour',G_RR[x[1]]||'seoul'),{kind:'none',touched:true});
    const F=x.split(','), kind=({a:'air',t:'tour',n:'none'})[F[0]]||'', g=G_RR[F[1]]; if(!g) throw 0; const ref=F[2]||DEST[g][0].id; if(!(kind==='air'?ROUTES:DEST)[g].some(q=>q.id===ref)) throw 0;
    const d=Object.assign(gNewDay(kind==='air'?'air':'tour',g,ref),{kind}), mine=[]; d.part=+F[3]||0; for(let i=4;i<12;i++) F[i]=F[i]||''; if(G_PARTS[ref]&&!G_PARTS[ref][d.part]) d.part=0;
    return Object.assign(d,{air:F[4]==='1',van:F[5]==='1',stn:decodeURIComponent(F[6]||''),go:F[7]?F[7].slice(0,2)+':'+F[7].slice(2):'',place:decodeURIComponent(F[8]||''),flight:decodeURIComponent(F[9]||''),
      places:(F[10]?F[10].slice(1).split('!'):[]).map(p=>{ if(p[0]==='x'){ const t=decodeURIComponent(p.slice(1)).replace(/[|>₩\n]/g,' ').slice(0,60); mine.push(t); return t; } return K[+p]; }).filter(Boolean),mine,touched:!!kind||!!F[11],custom:true,mvBy:F[11][1]==='f'?'fly':'ktx',mvFrom:F[11][2]==='1',mvTo:F[11][3]==='1'}); });
  if(!days.length||days.length>14) return false;
  const P=[H[2],H[3],H[4]].map(n=>Math.max(0,Math.min(60,+n||0))), lug=(H[8]||'').split('.');
  S.start=/^\d{8}$/.test(H[1])?H[1].slice(0,4)+'-'+H[1].slice(4,6)+'-'+H[1].slice(6):''; S.party={a:P[0],c:P[1],i:P[2]};
  S.vehicle=VEH.some(v=>v.id===H[5])?H[5]:'auto'; if(H[6]) S.staria=H[6]; S.driver=H[7]==='en'?'en':'kr'; G_LUG.forEach((k,i)=>S.lug[k]=Math.max(0,Math.min(60,+lug[i]||0)));
  days.forEach((d,k)=>{ d.placeOwn=!!d.place&&(!gSameStay(days,k)||days[k-1].place!==d.place); });
  W.days=days; W.n=days.length; W.mode=days.length>1?'range':'one'; W.regions=Object.keys(REGION).filter(g=>days.some(d=>d.region===g)); W.open=0; W.step=2;
  days.forEach((d,k)=>{ if(k&&!d.touched&&d.region!==gStay(k)) d.touched=true; });   // a day with nothing chosen but in another city than the day before: the guest gave it that city
  Object.assign(W.cal,{open:false,picking:false,nodate:!S.start}); gSync(); return true; }catch(e){ return false; } }
// The link has its own preview card. CARD = address of the card server (card/), which writes the name, dates, people and total on the card. Empty: the fixed card at /car/plan/.
const CARD = '';
function gLink(){ const p='#p='+gPack(); if(!CARD) return location.origin+'/car/plan/'+p; const t=tripTotal(chosen()), q=new URLSearchParams(); if(gName()) q.set('n',gName()); q.set('d',gWhen()); q.set('w',pax()); if(t.rm) q.set('t',t.rm); if(t.open) q.set('r','1'); return CARD+'/p?'+q+p; }
let gReady=false, gSaved=null;
function gSave(){ if(!gReady||!S.days.length) return; try{ localStorage.setItem('arbaCarPlan',JSON.stringify({p:gPack(),n:$('gName').value,t:$('gTitle').value,m:$('gMsg').value,at:Date.now()})); }catch(e){} }
// ----- WhatsApp: a short message a person can read, with the link to the whole plan
const gDay = k => new Date(gIso(k)+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const gWho = () => { const cur=chosen(); return S.days.some(d=>d.svc==='charter')?[gPpl(), cur?VEH.find(v=>v.id===cur).name:'vehicle to be advised', S.driver==='kr'?'Korean-speaking driver':onboard(cur)?'English-speaking guide':'English-speaking driver-guide']:[gPpl(), gCar()]; };
function gShort(){
  const t=tripTotal(chosen()), nm=$('gName').value.trim(), msg=$('gMsg').value.trim().replace(/\s+/g,' '), n=W.days.length;
  const L=['Hi Jordan, this is my Korea car plan.','',(nm?'*'+$('gTitle').value+' '+nm+'*\n':'')+gWho().join(' · ')];
  if(S.start) L.push(gDay(0)+(n>1?' to '+gDay(n-1):'')+' '+gIso(n-1).slice(0,4)+(n>1?' · '+n+' days':''));
  L.push('');
  W.days.forEach((D,k)=>gEntries(k).forEach(d=>L.push((S.start?gDay(k):'Day '+(k+1))+': '+(d.name||(d.kind==='tour'?gTitleOf(d):gItem(d).label))+gAirTxt(d)+(price(d,chosen()).van?' + luggage van':''))));
  L.push('','*Total '+RM(t.rm)+'* ('+won(t.sum)+')'+(t.open?' + '+t.open+' on request':''));
  if(msg) L.push('Note: '+msg);
  L.push('','My full plan:',gLink());
  return L.join('\n');
}
const gLinks0 = links;
links = function(){ gLinks0(); const u='https://wa.me/'+WA+'?text='+encodeURIComponent(gShort()); $('wa').href=u; $('wa2').href=u; gSave(); };
// The preview card of a plan link is the same for everybody until the card server is on, so the shared text carries the name, dates and price above the link (12/29 10:37 MOON)
const gWhen = () => { const n=W.days.length; return S.start?gDay(0)+(n>1?' to '+gDay(n-1):'')+' '+gIso(n-1).slice(0,4):n+(n>1?' days':' day'); };
const gName = () => { const nm=$('gName').value.trim(); return nm?$('gTitle').value+' '+nm:''; };
const gTotal = () => { const t=tripTotal(chosen()); return S.days.length&&t.open===S.days.length?'on request':RM(t.rm)+(t.open?' + '+t.open+' on request':''); };
const gHead = () => [(gName()?gName()+' · ':'')+'Korea car plan',gWhen()+' · '+gPpl(),'Total '+gTotal()].join('\n');
const gSay = x => { const el=$('gSay'); el.textContent=x; clearTimeout(gSay.t); gSay.t=setTimeout(()=>{ el.textContent=''; },7000); };
function gCopyText(u){ return (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).catch(()=>{ const i=document.createElement('textarea'); i.value=u; i.setAttribute('readonly',''); i.style.cssText='position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(i); i.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(e){} i.remove(); if(!ok) throw new Error('copy'); }); }
// ----- Share my plan: the phone's own share sheet (WhatsApp, copy, notes) gets three lines and the link. The picture of the plan is gone:
// the card a guest sees is the preview card of the link itself (12/29 18:27 MOON). Without a share sheet the same text is copied.
async function gShare(){
  const text=gHead()+'\n'+gLink();
  if(navigator.share){ try{ await navigator.share({title:'My Korea car plan',text}); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
  try{ await gCopyText(text); gSay('Link copied. Paste it in WhatsApp to keep or share your plan.'); }catch(e){ prompt('Copy your plan link',text); }
}
// ----- Save as PDF: the phone's print screen, with the plan laid out in the ARBA look (logo, red rule, yellow total)
const gLogo = new Image(); gLogo.src='/img/arba-logo.png';
let gPrinted=false; window.addEventListener('beforeprint',()=>{ gPrinted=true; });
function gPrintPlan(){
  const t=tripTotal(chosen()), msg=$('gMsg').value.trim(), P=S.party, n=W.days.length, cur=chosen(); let rows='';
  const who=[[P.a,'adult','adults'],[P.c,'child','children'],[P.i,'infant','infants']].filter(x=>x[0]).map(x=>x[0]+' '+(x[0]===1?x[1]:x[2])).join(', ');
  let inn='';   // the hotel is printed where it changes, not on every line
  W.days.forEach((D,k)=>{ const I=gEntries(k).flatMap(d=>gItems(d,true)); I.forEach((x,i)=>{ x.s=x.s.filter(y=>!/^Hotel: /.test(y)||(y!==inn&&(inn=y)));
    rows+=`<tr class="${i?'':'d1'}${x.ex?' ex':''}">${i?'':`<td class="pd" rowspan="${I.length}">${S.start?gDate(k):'Day '+(k+1)}</td>`}<td class="pi">${x.ex?esc(x.t):'<b>'+esc(x.t)+'</b>'}${x.s.length?'<small>'+x.s.map(esc).join('<br>')+'</small>':''}</td><td class="pa">${gAmtTxt(x.a)}</td></tr>`; }); });
  const tour=S.days.some(d=>d.svc==='charter'), dr=!tour?'':S.driver==='kr'?'Korean-speaking driver':onboard(cur)?'English-speaking guide on board':'English-speaking driver-guide';
  $('gPrint').innerHTML=`<div class="ph"><img src="/img/arba-logo.png" alt="ARBA Travel"><p><b>Korea private car plan</b>${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</p></div>`
    +`<h1>${esc(gName()||'My Korea trip')}</h1><p class="pm"><b>${gWhen()}</b>${S.start&&n>1?' · '+n+' days':''} · ${gPpl()} (${who})</p><p class="pm">${[gCar(),dr].filter(Boolean).map(esc).join(' · ')}</p><p class="pb"><b>This is your plan, not a booking yet.</b> Send it to us on WhatsApp and we confirm the price and your vehicle.</p>`
    +`<table><thead><tr><th>Day</th><th>Your plan</th><th>Price</th></tr></thead><tbody>${rows}</tbody></table>`
    +`<div class="ptot"><b>Total</b><span>${S.days.length&&t.open===S.days.length?'On request':RM(t.rm)}<small>${won(t.sum)}${t.open&&t.open<S.days.length?' + '+t.open+' on request':''}</small></span></div>`
    +'<div class="p2">'+$('paid').innerHTML.replace(/<h3>/g,'<div><h2>').replace(/<\/h3>/g,'</h2>').replace(/<\/ul>/g,'</ul></div>')+'</div>'
    +(msg?'<h2>Your note</h2><p class="pn">'+esc(msg)+'</p>':'')
    +'<h2>Good to know</h2><ul class="pk">'+$('terms').innerHTML+'</ul>'
    +`<div class="pf"><p><b>ARBA Travel Korea</b> · Jordan · WhatsApp +${WA.slice(0,2)} ${WA.slice(2,4)}-${WA.slice(4,8)}-${WA.slice(8)} · <a href="${esc(gLink())}">Open or change this plan online</a></p><p class="fine">${esc($('fine').textContent)}</p></div>`;
  gPrinted=false; window.print(); setTimeout(()=>{ if(!gPrinted) gSay('The print screen did not open here. Open this page in Chrome or Safari, then tap Save as PDF again.'); },1500);
}
S.days=[]; gShape();
const gHash=(location.hash.match(/[#&]p=([^&]+)/)||[])[1];
try{ gSaved=JSON.parse(localStorage.getItem('arbaCarPlan')||'null'); }catch(e){}
if(gHash&&gLoad(gHash)) gReady=true;
else if(gSaved&&gSaved.p&&Date.now()-gSaved.at<30*864e5) $('gResume').hidden=false; else gReady=true;
try{ history.replaceState({g:W.step,d:0},'',location.pathname+location.search); }catch(e){}
document.querySelectorAll('a[data-wa]').forEach(a=>{ a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(a.dataset.wa); });
norm(); render();
"""

LANG = '<a class="glang" href="/car/bm/" hreflang="ms" lang="ms" data-glang="/car/bm/">Bahasa Melayu</a>'
assert BODY.count('<span>Korea private car</span>') == 1
BODY = BODY.replace('<span>Korea private car</span>', LANG)
CSS += '\n.nav .glang{color:var(--ink);font-size:13px;font-weight:600;text-decoration:none;border:1.5px solid var(--line);border-radius:99px;padding:8px 13px;white-space:nowrap}\n'
EXTRA += '''// The other language opens with the same plan
document.querySelector('[data-glang]').addEventListener('click',e=>{ e.preventDefault(); location.href=e.currentTarget.dataset.glang+(W.days.some(d=>d.touched)||S.start?'#p='+gPack():''); });
'''
out = head + CSS + '</style>\n' + BODY + '<script>' + script + EXTRA + '</script>\n</body>\n</html>\n'
(ROOT / 'car/index.html').write_text(out)
print('car/index.html', len(out))
# 말레이어 페이지 /car/bm/ (12/30 MOON). 같은 페이지이고 화면의 말만 car/ms.js 가 바꾼다. 장소·차·상품 이름은 영어 그대로다. 가격과 계산은 한 곳(위의 out)에서만 고친다
def one(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:70])
    return s.replace(a, b)
bm = out
for a, b in [
    ('<html lang="en">', '<html lang="ms">'),
    (LANG, '<a class="glang" href="/car/" hreflang="en" lang="en" data-glang="/car/">English</a>'),
    ('<script src="/car/places.js?v=3"></script>\n', '<script src="/car/places.js?v=3"></script>\n<script src="/car/ms.js?v=1230a"></script>\n'),
    ('src="jordan.webp"', 'src="/car/jordan.webp"'), ("import('./luggage3d.js", "import('/car/luggage3d.js"),
    ("'Hi Jordan, we are '+p+' people and need a private car in Korea.'", "'Hai Jordan, kami '+p+' orang dan perlukan private car di Korea.'"),
    ('data-wa="Hi Jordan, I need a private car in Korea in less than 3 days."', 'data-wa="Hai Jordan, saya perlukan private car di Korea dalam masa kurang 3 hari."'),
    ("S.days=[]; gShape();\nconst gHash", '''// Bahasa Melayu: the words on the screen, the WhatsApp message and the shared text (car/ms.js). The plan link says l=bm, so it opens this page again
{ const s0=gShort, h0=gHead, l0=gLink, r0=render; gShort=()=>MS.msg(s0()); gLink=()=>l0().replace('/car/plan/#','/car/plan/?l=bm#'); render=function(){ r0(); MS.tr(document.body); }; window.gHeadMs=()=>MS.msg(h0()); const s1=sheet; sheet=function(k){ s1(k); MS.tr($('sheet')); }; }
MS.watch();
S.days=[]; gShape();
const gHash'''),
    ("gPrinted=false; window.print();", "MS.tr($('gPrint')); gPrinted=false; window.print();"),
    ("const text=gHead()+", "const text=gHeadMs()+"), ("title:'My Korea car plan'", "title:'Pelan private car Korea'"), ("prompt('Copy your plan link'", "prompt('Salin link pelan anda'"),
]:
    bm = one(bm, a, b)
bm = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Private car dengan driver di Seoul, Busan dan Jeju. Lihat harga ikut orang dan beg anda, kemudian hantar pelan di WhatsApp. Termasuk senarai restoran halal dan singgah solat.">', bm, count=1)
bm = re.sub(r'img/og_car\.png\?v=\w+', 'img/og_car_ms.png?v=20261230a', bm)
bm = bm.replace('src="seats/', 'src="/car/seats/')
T_EN, D_EN = 'Korea private car with driver · ARBA Travel', 'Seoul · Busan · Jeju. Price your trip in a minute. Halal restaurant list and prayer stops included.'
T_MS, D_MS = 'Private car Korea dengan driver · ARBA Travel', 'Seoul · Busan · Jeju. Kira harga trip anda dalam seminit. Termasuk senarai restoran halal dan singgah solat.'
assert T_EN in bm and D_EN in bm
bm = bm.replace(T_EN, T_MS).replace(D_EN, D_MS).replace('https://arbatravelkorea.github.io/car/"', 'https://arbatravelkorea.github.io/car/bm/"')
(ROOT / 'car/bm').mkdir(exist_ok=True)
(ROOT / 'car/bm/index.html').write_text(bm)
print('car/bm/index.html', len(bm))
# 옛 주소 /car/go/ 와 /car/k/ 는 /car/ 로 넘긴다. 이미 보낸 플랜 링크(#p=…)도 그대로 열린다 (12/30 12:34 MOON: 주소는 /car 하나만 쓴다)
card = '\n'.join(re.findall(r'<meta (?:property="og:|name="twitter:)[^>]*>', out))
moved = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Korea private car with driver · ARBA Travel</title><link rel="canonical" href="https://arbatravelkorea.github.io/car/">
{card}
<script>location.replace('/car/'+location.search+location.hash)</script></head>
<body><p><a href="/car/">Open the page</a></p></body></html>
'''
for old in ('go', 'k'):
    (ROOT / 'car' / old).mkdir(exist_ok=True)
    (ROOT / 'car' / old / 'index.html').write_text(moved)
