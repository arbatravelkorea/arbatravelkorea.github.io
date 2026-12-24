"""지침서 카드에 넣을 값 (2026-12-20 대표 확정 시안): 날짜·일수·인원·첫 미팅. JSON(지침서 자료)이 있으면 거기서, 없으면 기간 글자에서만 뽑음.
옵션: --json <지침서.json>  --latest M/D (다시 보낼 때 '최신본')  --off "1/2" (중간에 근무 없는 날, 쉼표로)"""
import json, re, datetime as D
W = '월화수목금토일'; MON = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
KO = {'Seoul': '서울', 'Busan': '부산', 'Jeju': '제주'}
AP = {'ICN': '인천', 'GMP': '김포', 'CJU': '제주', 'PUS': '김해'}
f = lambda d: f'{d.month}/{d.day}({W[d.weekday()]})'
def opts(argv):
    pos, o, i = [], {}, 0
    while i < len(argv):
        if argv[i] in ('--json', '--latest', '--off'): o[argv[i][2:]] = argv[i + 1]; i += 2
        else: pos.append(argv[i]); i += 1
    return pos, o
def span(period):
    m = re.findall(r'(\d{1,2})(?:\s+([A-Z][a-z]{2}))?(?:\s+(\d{4}|\d{2}))?(?=\s*[–-]|\s*$)', period.strip())
    if len(m) != 2 or not m[1][1] or not m[1][2]: return None
    y = lambda s: int(s) + (2000 if len(s) == 2 else 0)
    b = D.date(y(m[1][2]), MON[m[1][1]], int(m[1][0]))
    a = D.date(y(m[0][2]) if m[0][2] else b.year, MON[m[0][1] or m[1][1]], int(m[0][0]))
    if a > b: a = a.replace(year=a.year - 1)
    return a, b
def info(o, dest, period=''):
    d = json.load(open(o['json'], encoding='utf-8')) if o.get('json') else {}
    days = sorted(D.date.fromisoformat(x['d']) for x in d.get('days', []) if x.get('d'))
    s = (days[0], days[-1]) if days else span(d.get('period') or period)
    r = {'big': period, 'range': period, 'n': '', 'pax': '', 'meet': '', 'latest': f"{o['latest']} 최신본" if o.get('latest') else ''}
    if s:
        a, b = s; n = (b - a).days + 1; off = [x.strip() for x in o.get('off', '').split(',') if x.strip()]
        r['big'] = f(a) if a == b else f'{f(a)} – {f(b)}'; r['range'] = f(a) if a == b else f'{f(a)}~{f(b)}'
        r['n'] = f'{n - len(off)}일 근무 ({"·".join(off)} 제외)' if off else f'{n}일'
        for x in d.get('flights', []):   # 이 가이드 첫날의 입국편만 '첫 미팅'
            if x.get('dir') == 'A' and x.get('date') == a.isoformat() and x.get('time'):
                no = x.get('no', ''); no = f' · {no} 도착' if re.fullmatch(r'[A-Z0-9]{2}\d{1,4}', no) else ' 도착'
                r['meet'] = f"{f(a)} {x['time']} {AP.get(x.get('ap'), x.get('ap', ''))} {x.get('term') or ''}".rstrip() + no; break
    p = d.get('pax') or {}
    if p.get('total'):
        tl = p.get('tl') or 0; g = sum(p.get(k) or 0 for k in ('adult', 'cwb', 'cnb', 'inf')) or p['total'] - tl
        r['guests'] = f'손님 {g}명'; r['pax'] = r['guests'] + (f' + 인솔자 {tl}명' if tl else '')
    r['city'] = '·'.join(KO.get(x.strip(), x.strip()) for x in dest.split('+'))
    return r
