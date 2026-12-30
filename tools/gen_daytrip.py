#!/usr/bin/env python3
"""당일 투어 페이지 /daytrip 만들기 (2026-12-30 MOON, 시안).

왜: /car 는 손님이 날마다 구역·관광지·기사·짐을 골라야 해서 복잡하다는 본사 의견이 있었다 ("당일 투어처럼 팔자, 양식처럼 단순하게").
    /car 는 그대로 두고(여러 날을 직접 짜는 손님용), 새 주소에 상품을 고르는 페이지를 만든다.
무엇: 첫 화면 /daytrip/ 은 짧은 신청서다(공항 픽업·당일 투어를 나란히 고르고 → 어디 → 날짜·인원 → 금액 → 왓츠앱). 그 아래에서 도시별로 둘러본다.
      상품 /daytrip/<slug>/ 에도 같은 날짜·인원 칸이 있다. #airport, #daytrip 을 붙이면 그 쪽이 열린 채로 시작하고 #<slug> 는 그 상품이 골라져 있다 (12/31 MOON).
      말레이어는 /daytrip/bm/ 아래에 같은 모양으로 만든다. 장소·차·상품 이름은 영어다.
값이 나오는 곳 (손으로 적지 않는다)
    - 금액: tools/car_prices.json (판매가만, /car 와 같은 표). 금액을 바꾸면 tools/gen_car_prices.py 가 이 도구도 돌린다.
    - 차종·인원, 왓츠앱 번호, 출발 시각: tools/car_base.html (/car 의 틀)
    - 상품·일정·문구: tools/daytrips.json
    - 관광지 번호와 사진·출처: car/places.js
손님 글: /car 와 같은 플랜 링크(/car/plan/#p=…, 하루짜리)와 합계 줄이라 봇(atk-system atk/car.py check)이 그대로 읽는다.
쓰는 법
    python3 tools/gen_daytrip.py           페이지를 다시 만든다
    python3 tools/gen_daytrip.py --check   만든 페이지가 지금 값과 같은지만 본다 (다르면 1로 끝난다)
화면과 계산: daytrip/app.css, daytrip/app.js (손으로 고치는 파일). 링크 카드 그림: tools/make_og_car.py
"""
import hashlib, html, json, pathlib, re, sys, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[1]
SITE = 'https://arbatravelkorea.github.io'
OGV = '20261231a'                 # 링크 카드 그림(img/og_daytrip*.png)을 바꾸면 올린다
e = html.escape
LANGS = ('en', 'ms')
PREFIX = {'en': '/daytrip/', 'ms': '/daytrip/bm/'}
CAR = {'en': '/car/', 'ms': '/car/bm/'}

# ── 화면 문구 (영어, 말레이어). 상품 문구는 tools/daytrips.json ──
UI = {
    'title': ('Private day trips in Korea', 'Private day trip di Korea'),
    'home': ('Airport transfers and day trips in Korea', 'Transfer airport dan day trip di Korea'),
    'desc': ('Private airport transfers and day trips in Seoul, Busan and Jeju with your own car and driver. Choose where, add the date and how many people, see the price and send it on WhatsApp.',
             'Transfer airport dan day trip private di Seoul, Busan dan Jeju dengan kereta dan driver sendiri. Pilih tempat, masukkan tarikh dan berapa orang, lihat harga dan hantar di WhatsApp.'),
    'og_desc': ('Seoul · Busan · Jeju. Your own car and driver. See the price and send it on WhatsApp.',
                'Seoul · Busan · Jeju. Kereta dan driver sendiri. Lihat harga dan hantar di WhatsApp.'),
    'hero': ('Hi, apa khabar? Saya Jordan. Your own car and driver, with halal restaurants and prayer times in mind.',
             'Hai, apa khabar? Saya Jordan. Kereta dan driver sendiri, ikut restoran halal dan waktu solat anda.'),
    'k_ask': ('What do you need?', 'Apa yang anda perlukan?'), 'k_ride': ('Airport transfer', 'Transfer airport'), 'k_trip': ('Day trip', 'Day trip'),
    'where_ride': ('From and to', 'Dari dan ke'), 'where_trip': ('Where to go', 'Nak pergi mana'),
    'see_ride': ('How this transfer works', 'Cara transfer ini berjalan'), 'see_trip': ('See the day plan', 'Lihat jadual'),
    'form_fine': ('Fuel, tolls, parking and 10% tax included. Nothing is booked or paid yet.', 'Termasuk minyak, tol, parking dan cukai 10%. Belum ada tempahan atau bayaran.'),
    'pick': ('Or look around first', 'Atau lihat-lihat dulu'),
    'from': ('From {rm}', 'Dari {rm}'),
    'per_car': ('per car, up to {n} people', 'satu kereta, sampai {n} orang'),
    'rides_h': ('Airport and station transfers', 'Transfer airport dan stesen'),
    'per_van': ('one van, up to {n} people', 'satu van, sampai {n} orang'),
    'own_q': ('Several days, or your own route?', 'Beberapa hari, atau laluan sendiri?'), 'own_a': ('Build your own plan', 'Buat pelan sendiri'),
    'ask_q': ('Not sure which trip?', 'Tak pasti nak pilih trip mana?'), 'ask_a': ('Ask us on WhatsApp', 'Tanya kami di WhatsApp'),
    'ask_text': ("Hi Jordan, I'd like a private car in Korea", 'Hai Jordan, saya nak private car di Korea'),
    'fine': ('Prices are in Malaysian ringgit, per vehicle, with 10% tax.', 'Harga dalam ringgit Malaysia, untuk satu kenderaan, termasuk cukai 10%.'),
    'credits': ('Photo credits', 'Kredit foto'), 'credits_lead': ('Photos from Wikimedia Commons, cropped:', 'Foto dari Wikimedia Commons, dipotong:'),
    'other': ('Bahasa Melayu', 'English'),
    'back': ('All day trips', 'Semua day trip'),
    'hours': ('10 hours', '10 jam'),
    'date': ('Date', 'Tarikh'),
    'date_hint': ('At least 3 days ahead. Not sure? Leave it empty.', 'Sekurangnya 3 hari awal. Belum pasti? Kosongkan.'),
    'people': ('People', 'Bilangan orang'), 'people_hint': ('Babies too', 'Bayi pun kira'),
    'fewer': ('Fewer people', 'Kurangkan orang'), 'more': ('More people', 'Tambah orang'),
    'h_day': ('Your day', 'Jadual hari anda'),
    'plan_fine': ('Times are a guide. The day is 10 hours and ends by 20:00 at the latest.', 'Masa sebagai panduan. Sehari ialah 10 jam dan paling lewat tamat pukul 20:00.'),
    'change': ('Want to change a stop? Tell us on WhatsApp.', 'Nak tukar tempat? Beritahu kami di WhatsApp.'),
    'h_price': ('Price for your group', 'Harga untuk kumpulan anda'),
    'price_fine': ('One price for the whole car, not per person.', 'Satu harga untuk satu kereta, bukan untuk seorang.'),
    'band': ('{a} to {b} people', '{a} hingga {b} orang'),
    'on_req': ('On request', 'Tanya kami'),
    'en_guide': ('With an English-speaking driver-guide: {rm} for up to 6 people. Ask us on WhatsApp.', 'Dengan driver-guide berbahasa Inggeris: {rm} untuk sampai 6 orang. Tanya kami di WhatsApp.'),
    'h_driver': ('Korean-speaking driver', 'Driver berbahasa Korea'),
    'drv1': ('Drives you and waits at every stop', 'Memandu dan tunggu di setiap tempat'),
    'drv2': ('Speaks simple English. We translate on WhatsApp all day', 'Tahu Bahasa Inggeris mudah. Kami terjemah di WhatsApp sepanjang hari'),
    'drv3': ('Does not guide you at the sights', 'Tidak jadi guide di tempat lawatan'),
    'h_inc': ('Included', 'Termasuk'), 'h_exc': ('Not included', 'Tidak termasuk'),
    'inc1': ('Private car and driver for 10 hours', 'Kereta private dan driver untuk 10 jam'),
    'inc2': ('Fuel, tolls, parking and 10% tax', 'Minyak, tol, parking dan cukai 10%'),
    'inc3': ('Halal restaurant list and prayer stops', 'Senarai restoran halal dan singgah solat'),
    'inc4': ('WhatsApp help in Bahasa Melayu or English', 'Bantuan WhatsApp dalam Bahasa Melayu atau Inggeris'),
    'exc1': ('Entrance tickets, your meals and drinking water', 'Tiket masuk, makan dan air minuman'),
    'exc3': ('Child car seats (we cannot provide them)', 'Kerusi keselamatan kanak-kanak (kami tak sediakan)'),
    'over': ('Extra hours: {w} an hour, in cash to the driver', 'Jam tambahan: {w} sejam, bayar tunai kepada driver'),
    'nobook': ('Nothing is booked or paid yet. We reply on WhatsApp, in Bahasa Melayu or English.', 'Belum ada tempahan atau bayaran. Kami balas di WhatsApp, dalam Bahasa Melayu atau Inggeris.'),
    'more_q': ('More days, or an airport transfer too?', 'Nak tambah hari, atau transfer airport juga?'), 'more_a': ('Add them to this plan', 'Tambah dalam pelan ini'),
    'send': ('Send on WhatsApp', 'Hantar di WhatsApp'),
    # 편도
    'ride_meta': ('Private van, one way', 'Van private, sehala'),
    'h_ride_price': ('Price', 'Harga'),
    'van1': ('1 van', '1 van'), 'vans': ('{n} vans', '{n} van'),
    'ride_fine': ('One van takes up to {s} people and {b} bags. If your bags do not fit, a luggage van is added to the price.', 'Satu van muat sampai {s} orang dan {b} beg. Kalau beg tak muat, luggage van ditambah pada harga.'),
    'ride_big_none': ('More than 10 people? We quote it on WhatsApp.', 'Lebih 10 orang? Kami beri harga di WhatsApp.'),
    'or': ('{a} or {b}', '{a} atau {b}'),
    'h_how': ('How it works', 'Cara ia berjalan'),
    't_fuel': ('Fuel', 'Minyak'), 't_tolls': ('Tolls', 'Tol'), 't_parking': ('Parking', 'Parking'), 't_tax': ('10% tax', 'Cukai 10%'),
    't_sign': ('Name sign', 'Papan nama'), 't_night': ('Same price at night', 'Harga sama waktu malam'), 't_late': ('Late flight, no fee', 'Flight lewat, tiada caj'),
    'nopay': ('Nothing to pay the driver.', 'Tak perlu bayar apa-apa kepada driver.'),
    'buspark': ('Big vehicles cannot wait at the gate. We guide you on WhatsApp to the tour bus parking, usually by Gate 1 or 12.',
                'Kenderaan besar tak boleh tunggu di pintu ketibaan. Kami tunjuk jalan di WhatsApp ke parking bas pelancong, biasanya dekat Gate 1 atau 12.'),
}
# daytrip/app.js 가 쓰는 문구 (window.DT.t)
JS = {
    'one': ('1 person', '1 orang'), 'many': ('{n} people', '{n} orang'),
    'van1': UI['van1'], 'vans': UI['vans'], 'onReq': UI['on_req'], 'over': UI['over'],
    'hiTrip': ("Hi Jordan, I'd like to book this day trip.", 'Hai Jordan, saya nak tempah day trip ini.'),
    'hiRide': ("Hi Jordan, I'd like to book this transfer.", 'Hai Jordan, saya nak tempah transfer ini.'),
    'total': ('Total', 'Jumlah'), 'myPlan': ('My plan:', 'Pelan saya:'), 'noDate': ('Date not decided yet', 'Tarikh belum pasti'),
    'oneWay': ('one way', 'sehala'), 'driver': ('Korean-speaking driver', 'Driver berbahasa Korea'),
    'each': ('{who}: {rm}, about {per} each.', '{who}: {rm}, lebih kurang {per} seorang.'),
    'soon': ('That date is too soon. We need 3 days to arrange your driver.', 'Tarikh itu terlalu dekat. Kami perlukan 3 hari untuk uruskan driver.'),
    'askUs': ('Ask us on WhatsApp', 'Tanya kami di WhatsApp'),
    'soonAsk': ('Hi Jordan, I need a private car in Korea in less than 3 days.', 'Hai Jordan, saya perlukan private car di Korea dalam masa kurang 3 hari.'),
    'bigTrip': ('For {n} people we quote this trip on WhatsApp. Send it and we reply with the price.', 'Untuk {n} orang, kami beri harga trip ini di WhatsApp. Hantar dan kami balas dengan harga.'),
    'bigRide': ('For {n} people we quote this transfer on WhatsApp. Send it and we reply with the price.', 'Untuk {n} orang, kami beri harga transfer ini di WhatsApp. Hantar dan kami balas dengan harga.'),
    'to': ('{a} to {b}', '{a} hingga {b}'),
    'skiAsk': ('Ask us if it is open on your date.', 'Tanya kami sama ada dibuka pada tarikh anda.'),
    'skiSeason': ('The season is {win}.', 'Musim ski {win}.'),
    'skiSeasonOpen': ('The season is {win}, and the closing day can still change.', 'Musim ski {win}, dan tarikh tutup masih boleh berubah.'),
    'skiYes': ('Open on {on}.', 'Dibuka pada {on}.'),
    'skiNo': ('The ski slopes are closed on {on}.', 'Cerun ski tutup pada {on}.'),
    'skiShut': ('{name} is closed for now. We check your date before you pay.', '{name} tutup buat masa ini. Kami semak tarikh anda sebelum anda bayar.'),
    'skiLater': ('The dates for that season are not announced yet. We check before you pay.', 'Tarikh musim itu belum diumumkan. Kami semak sebelum anda bayar.'),
    'until': ('Open until {d}', 'Dibuka hingga {d}'), 'opens': ('Opens {d}', 'Dibuka mulai {d}'),
}
WD = {'en': ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], 'ms': ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab']}
MON = {'en': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], 'ms': ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis']}
OVER = ['₩20,000', '₩30,000']       # 10시간을 넘긴 시간: 스타리아 한국어 기사 2만원, 그 밖 3만원 (/car 와 같다)
SNOW = '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"><g id="sn"><path d="M50 12v76M50 26l-10-9M50 26l10-9M50 74l-10 9M50 74l10 9"/></g><use href="#sn" transform="rotate(60 50 50)"/><use href="#sn" transform="rotate(120 50 50)"/></g></svg>'
ART = {'snow': SNOW}
SIGN = object()
# 사진은 위키미디어에서 바로 불러온다. 가끔 한 번에 안 열려서(요청이 몰릴 때) 조금 뒤 다시 부르고, 큰 사진이 안 되면 작은 사진, 그래도 안 되면 사진 없는 칸으로 둔다
PH_ERR = ("function phErr(i){var n=+i.dataset.n||0,u=i.dataset.u||(i.dataset.u=i.src);if(n<3){i.dataset.n=n+1;if(n&&i.dataset.s)u=i.dataset.u=i.dataset.s;"
          "setTimeout(function(){i.src=u+'#'+n},600+900*n)}else{i.parentNode.classList.add('none');i.remove()}}")


def load():
    P = json.loads((ROOT / 'tools/car_prices.json').read_text(encoding='utf-8'))
    base = (ROOT / 'tools/car_base.html').read_text(encoding='utf-8')
    wa = re.search(r"const WA = '(\d+)';", base)[1]                       # 번호는 이 도구에 적지 않고 /car 의 값을 읽는다
    veh = [dict(id=a, name=b, min=int(c), max=int(d), **{'from': int(f)}) for a, b, c, d, f in
           re.findall(r"\{id:'(\w+)',\s*name:'([^']+)',\s*seats:'[^']+',\s*min:(\d+),\s*max:(\d+),\s*from:(\d+)\}", base)]
    assert [v['id'] for v in veh] == ['staria', 'solati', 'county', 'bus'], 'tools/car_base.html 의 VEH 를 읽지 못함'
    seats, bags = (int(x) for x in re.search(r'const CALL_SEATS = (\d+), CALL_BAGS = (\d+);', base).groups())
    starts = re.findall(r"'(\d\d:\d\d)'", re.search(r'const STARTS = \[([^\]]+)\]', base)[1])
    src = (ROOT / 'car/places.js').read_text(encoding='utf-8')
    places = json.loads(src[src.index('{', src.index('window.PLACES')):src.rindex('}') + 1])
    data = json.loads((ROOT / 'tools/daytrips.json').read_text(encoding='utf-8'))
    return P, wa, veh, seats, bags, starts, places, data


def wm(file, w):
    """위키미디어 공용 사진 주소 (tools/gen_places.py 와 같은 계산)."""
    n = file.replace(' ', '_'); h = hashlib.md5(n.encode()).hexdigest(); q = urllib.parse.quote(n)
    return f'https://thumb.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}'


def photo(spec, places):
    """사진 → {s: 작은 것, l: 큰 것, by, lic, p: 원본 페이지}. 사진이 없으면 None."""
    if not spec:
        return None
    if 'place' in spec:
        q = places[spec['place']]
        assert q.get('u'), f"사진이 없는 관광지: {spec['place']}"
        return {'s': q['u'], 'l': q['u'].replace('/500px-', '/960px-'), 'by': q['by'], 'lic': q['lic'], 'p': q['p'], 'of': spec['place']}
    f = spec['file']
    return {'s': wm(f, 500), 'l': wm(f, 960), 'by': spec['by'], 'lic': spec['lic'],
            'p': 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(f.replace(' ', '_')), 'of': spec.get('of') or f.rsplit('.', 1)[0]}


def build():
    P, wa, veh, seats, bags, starts, places, data = load()
    fx = P['fx']
    rm = lambda krw: f'RM {round(krw / fx):,}'
    order = list(places)
    cities = {c['id']: c for c in data['cities']}
    slugs = [x['slug'] for x in data['trips'] + data['rides']]
    assert len(set(slugs)) == len(slugs) and 'bm' not in slugs, '주소(slug)가 겹침'
    for t in data['trips']:
        assert t['zone'] in P['dest'] and t['start'] in starts and all(p in places for p in t['places']), f"상품 값이 /car 와 다름: {t['slug']}"
        assert all(set(x) == set(LANGS) for _, x in t['plan']) and set(t['lead']) == set(LANGS), f"영어·말레이어가 빠짐: {t['slug']}"
    for r in data['rides']:
        assert r['route'] in P['routes'] and all(set(x) == set(LANGS) for x in r['steps']), f"편도 값이 /car 와 다름: {r['slug']}"
    ver = lambda name: hashlib.md5((ROOT / 'daytrip' / name).read_bytes()).hexdigest()[:8]
    css_v, js_v = ver('app.css'), ver('app.js')
    band = lambda v: (v['from'], next((w['from'] - 1 for w in veh if w['from'] > v['from']), v['max']))      # 추천 인원: 1~6 · 7~13 · 14~18 · 19~42
    out = {}

    for lang in LANGS:
        L = LANGS.index(lang)
        u = lambda k, **kw: UI[k][L].format(**kw) if kw else UI[k][L]
        home, other, ol = PREFIX[lang], PREFIX[LANGS[1 - L]], LANGS[1 - L]
        og = 'og_daytrip.png' if lang == 'en' else 'og_daytrip_ms.png'
        t_js = {k: v[L] for k, v in JS.items()} | {'wd': WD[lang], 'mon': MON[lang]}

        def head(title, desc, og_title, og_desc, path):
            return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex">
<link rel="icon" href="/img/favicon_red-32.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ARBA Travel">
<meta property="og:title" content="{e(og_title)}">
<meta property="og:description" content="{e(og_desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/img/{og}?v={OGV}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/daytrip/app.css?v={css_v}">
<script>{PH_ERR}</script>
</head>
'''

        def nav(other_path):
            return (f'<div class="nav"><a href="{home}"><img class="logo" src="/img/arba-logo.png" width="129" height="44" alt="ARBA Travel"></a>'
                    f'<a class="lang" href="{other_path}" hreflang="{ol}" lang="{ol}">{u("other")}</a></div>\n')

        def credits(shots):
            seen, items = set(), []
            for s in shots:
                if s and s['p'] not in seen:
                    seen.add(s['p']); items.append(f'<a target="_blank" rel="noopener" href="{e(s["p"])}">{e(s["of"])} by {e(s["by"])}</a> ({e(s["lic"])})')
            return f'<details class="cred"><summary>{u("credits")}</summary><p>{u("credits_lead")} {", ".join(items)}.</p></details>\n' if items else ''

        def tail(dt, live=False):
            return (f'<script>window.DT={json.dumps(dt, ensure_ascii=False, separators=(",", ":"))};</script>\n'
                    + ('<script src="/season/live.js?v=1"></script>\n' if live else '')
                    + f'<script src="/daytrip/app.js?v={js_v}"></script>\n</body>\n</html>\n')

        # 상품 하나의 값 (daytrip/app.js 가 읽는다). 상품 페이지와 첫 화면 신청서가 같은 값을 쓴다
        def trip_dt(t):
            z = P['dest'][t['zone']]
            return {'kind': 'trip', 'name': t['name'], 'g': cities[t['city']]['g'], 'ref': t['zone'], 'part': t['part'], 'go': t['start'].replace(':', ''),
                    'places': [order.index(p) for p in t['places']], 'p': {k: v for k, v in z['p'].items() if v is not None},
                    **({'ski': t['ski']} if t.get('ski') else {}), **({'wd': {'day': t['weekday_note']['day'], 'txt': t['weekday_note'][lang]}} if t.get('weekday_note') else {})}

        def ride_dt(r):
            q, big = P['routes'][r['route']], P['big'].get(r['route'])
            return {'kind': 'ride', 'name': r['name'], 'g': cities[r['city']]['g'], 'ref': r['route'], 'rate': q['rate'], **({'more': q['more']} if q.get('more') else {}),
                    **({'big': {k: v for k, v in big.items() if v is not None}} if big else {}), **({'buspark': u('buspark')} if r.get('buspark') else {})}

        base_dt = {'lang': lang, 'wa': wa, 'fx': fx, 'seats': seats, 'veh': veh, 'over': OVER, 't': t_js}

        # 날짜와 인원 칸 (첫 화면 신청서와 상품 페이지가 같이 쓴다)
        def fields():
            return (f'<div class="f"><label for="date">{u("date")}</label><input type="date" id="date" name="date"><small>{u("date_hint")}</small></div>\n'
                    f'<div class="f row"><span class="lab" id="pplLab">{u("people")}<small>{u("people_hint")}</small></span>'
                    f'<span class="stepper"><button type="button" id="less" aria-label="{u("fewer")}">−</button><input id="ppl" type="number" inputmode="numeric" min="1" max="42" value="4" aria-labelledby="pplLab"><button type="button" id="more" aria-label="{u("more")}">+</button></span></div>\n'
                    f'<div class="say" id="say" role="status"></div>\n')

        # ── 첫 화면: 신청서 + 둘러보기 ──
        shots, body = [], ''
        for c in data['cities']:
            trips = [t for t in data['trips'] if t['city'] == c['id']]
            rides = [r for r in data['rides'] if r['city'] == c['id']]
            cards = ''
            for i, t in enumerate(trips):
                ph = photo(t.get('photo'), places); shots.append(ph)
                pic = (f'<span class="ph"><img {"" if c is data["cities"][0] and i < 3 else "loading=\"lazy\" "}src="{e(ph["s"])}" width="216" height="216" alt="" onerror="phErr(this)"></span>'
                       if ph else f'<span class="ph none">{ART.get(t.get("art"), "")}</span>')
                a, b = band(veh[0])
                cards += (f'<li><a class="card" href="{home}{t["slug"]}/"{" data-ski=\"" + t["ski"] + "\"" if t.get("ski") else ""}>{pic}<span class="in">'
                          + ('<span class="season" hidden></span>' if t.get('ski') else '')
                          + f'<h4>{e(t["name"])}</h4><p>{e(t["lead"][lang])}</p>'
                          f'<span class="pr"><b>{u("from", rm=rm(P["dest"][t["zone"]]["p"]["staria"]))}</b><span>{u("per_car", n=b)}</span></span></span></a></li>\n')
            rows = ''.join(f'<li><a href="{home}{r["slug"]}/"><span><b>{e(r["name"])}</b><small>{u("from", rm=rm(P["routes"][r["route"]]["rate"]))} · {u("per_van", n=seats)}</small></span></a></li>\n' for r in rides)
            body += (f'<section class="city" id="{c["id"]}">\n<h3>{u("rides_h")}</h3>\n<ul class="rides">\n{rows}</ul>\n'
                     f'<h3>{e(c["trips_h"][lang])}</h3>\n<ul class="cards">\n{cards}</ul>\n</section>\n')
        tabs = ''.join(f'<button type="button" data-city="{c["id"]}" aria-pressed="{"true" if i == 0 else "false"}">{e(c["name"])}</button>' for i, c in enumerate(data['cities']))
        def options(key):
            return ''.join(f'<optgroup label="{e(c["name"])}">' + ''.join(f'<option value="{x["slug"]}">{e(x["name"])}</option>' for x in data[key] if x['city'] == c['id']) + '</optgroup>' for c in data['cities'])
        r0 = data['rides'][0]
        form = (f'<section class="book form">\n<h2 class="lab" id="kindLab">{u("k_ask")}</h2>\n'
                f'<div class="kinds" role="group" aria-labelledby="kindLab"><button type="button" data-kind="ride" aria-pressed="true">{u("k_ride")}</button><button type="button" data-kind="trip" aria-pressed="false">{u("k_trip")}</button></div>\n'
                f'<div class="f" data-for="ride"><label for="ride">{u("where_ride")}</label><select id="ride">{options("rides")}</select></div>\n'
                f'<div class="f" data-for="trip" hidden><label for="trip">{u("where_trip")}</label><select id="trip">{options("trips")}</select></div>\n'
                f'{fields()}'
                f'<div class="total"><p><strong id="barTotal">{rm(P["routes"][r0["route"]]["rate"])}</strong><span id="barInfo"></span></p>'
                f'<a id="see" href="{home}{r0["slug"]}/" data-ride="{u("see_ride")}" data-trip="{u("see_trip")}">{u("see_ride")}</a></div>\n'
                f'<a id="wa" class="send" target="_blank" rel="noopener" href="https://wa.me/{wa}?text={urllib.parse.quote(u("ask_text"))}">{u("send")}</a>\n'
                f'<p class="fine">{u("form_fine")}</p>\n</section>\n')
        items = {x['slug']: ride_dt(x) for x in data['rides']} | {x['slug']: trip_dt(x) for x in data['trips']}
        page = (head(u('home') + ' · ARBA Travel', u('desc'), u('home') + ' · ARBA Travel', u('og_desc'), home)
                + f'<body class="list">\n<div class="wrap">\n{nav(other)}'
                f'<header class="hero">\n<div class="host"><h1>{u("home")}</h1>\n'
                f'<a href="https://www.instagram.com/oppa_jordan/" target="_blank" rel="noopener" aria-label="Jordan on Instagram, oppa_jordan"><img src="/car/jordan.webp" width="84" height="84" alt="Jordan of ARBA Travel Korea"><span>Jordan</span></a></div>\n'
                f'<p>{u("hero")}</p>\n</header>\n{form}'
                f'<h2 class="pick" id="pick">{u("pick")}</h2>\n<div class="tabs" role="group" aria-labelledby="pick">{tabs}</div>\n{body}'
                f'<p class="own">{u("ask_q")} <a target="_blank" rel="noopener" href="https://wa.me/{wa}?text={urllib.parse.quote(u("ask_text"))}">{u("ask_a")}</a></p>\n'
                f'<p class="own">{u("own_q")} <a href="{CAR[lang]}">{u("own_a")}</a></p>\n'
                f'<p class="fine">{u("fine")}</p>\n{credits(shots)}</div>\n'
                + tail({**base_dt, 'kind': 'list', 'home': home, 'items': items}, live=True))
        out[home + 'index.html'] = page

        # ── 당일 투어 ──
        def book():
            return '<section class="book">\n' + fields() + '</section>\n'

        def bar(first):
            return (f'<div class="bar"><div><p><strong id="barTotal">{first}</strong><span id="barInfo"></span></p>'
                    f'<a id="wa" class="wa" target="_blank" rel="noopener" href="https://wa.me/{wa}?text={urllib.parse.quote(u("ask_text"))}">{u("send")}</a></div></div>\n')

        def foot(shots):
            return (f'<p class="fine">{u("nobook")}</p>\n'
                    f'<p class="own">{u("more_q")} <a id="own" data-base="{CAR[lang]}" href="{CAR[lang]}">{u("more_a")}</a></p>\n'
                    f'<p class="fine">{u("fine")}</p>\n{credits(shots)}</div>\n')

        for t in data['trips']:
            c, z = cities[t['city']], P['dest'][t['zone']]
            ph = photo(t.get('photo'), places)
            pic = (f'<figure class="ph"><img src="{e(ph["l"])}" data-s="{e(ph["s"])}" width="960" height="600" alt="" onerror="phErr(this)"></figure>\n'
                   if ph else f'<figure class="ph none">{ART.get(t.get("art"), "")}</figure>\n')
            plan = ''.join(f'<li><b>{a}</b> {e(x[lang])}</li>' for a, x in t['plan'])
            rows = ''
            for v in veh:
                a, b = band(v)
                amt = z['p'].get(v['id'])
                rows += f'<tr data-a="{a}" data-b="{b}"><td>{u("band", a=a, b=b)}<small>{e(v["name"])}</small></td><td>{rm(amt) if amt is not None else u("on_req")}</td></tr>'
            guide = f'<p class="fine">{u("en_guide", rm=rm(z["en"]))}</p>\n' if z.get('en') is not None else ''
            extra = f'<li class="n">{e(t["not_included"][lang])}</li>' if t.get('not_included') else ''
            path = home + t['slug'] + '/'
            page = (head(f'{t["name"]} · {u("title")} · ARBA Travel', t['lead'][lang], f'{t["name"]} · ARBA Travel', t['lead'][lang], path)
                    + f'<body class="item">\n<div class="wrap">\n{nav(other + t["slug"] + "/")}'
                    f'<a class="back" href="{home}#{c["id"]}">{u("back")}</a>\n{pic}'
                    f'<header class="head"><h1>{e(t["name"])}</h1><p class="meta">{e(c["meta"][lang])} · {u("hours")}</p><p class="lead">{e(t["lead"][lang])}</p></header>\n'
                    + book()
                    + f'<section class="sec"><h2>{u("h_day")}</h2>\n<ol class="plan">{plan}</ol>\n<p class="fine">{u("plan_fine")} {u("change")}</p>\n'
                    + (f'<p class="fine">{e(t["note"][lang])}</p>\n' if t.get('note') else '') + '</section>\n'
                    f'<section class="sec"><h2>{u("h_price")}</h2>\n<table class="price">{rows}</table>\n<p class="fine" id="each" hidden></p>\n<p class="fine">{u("price_fine")}</p>\n{guide}</section>\n'
                    f'<section class="sec"><h2>{u("h_driver")}</h2>\n<ul class="yn"><li>{u("drv1")}</li><li>{u("drv2")}</li><li class="n">{u("drv3")}</li></ul>\n</section>\n'
                    f'<section class="sec"><h2>{u("h_inc")}</h2>\n<ul class="yn"><li>{u("inc1")}</li><li>{u("inc2")}</li><li>{u("inc3")}</li><li>{u("inc4")}</li></ul>\n'
                    f'<h3>{u("h_exc")}</h3>\n<ul class="yn"><li class="n">{u("exc1")}</li>{extra}<li class="n" id="over">{u("over", w=OVER[0])}</li><li class="n">{u("exc3")}</li></ul>\n</section>\n'
                    + foot([ph]) + bar(u('from', rm=rm(z['p']['staria'])))
                    + tail({**base_dt, **trip_dt(t)}, live=bool(t.get('ski'))))
            out[path + 'index.html'] = page

        # ── 공항·역 편도 ──
        for r in data['rides']:
            c, q, big = cities[r['city']], P['routes'][r['route']], P['big'].get(r['route'])
            more = q.get('more') or q['rate']
            rows = (f'<tr data-a="1" data-b="{seats}"><td>{u("band", a=1, b=seats)}<small>{u("van1")}</small></td><td>{rm(q["rate"])}</td></tr>'
                    f'<tr data-a="{seats + 1}" data-b="{2 * seats}"><td>{u("band", a=seats + 1, b=2 * seats)}<small>{u("vans", n=2)}</small></td><td>{rm(q["rate"] + more)}</td></tr>')
            if big:
                name = {v['id']: v['name'].replace('Hyundai ', '') for v in veh}
                cheap = lambda ids: min(ids, key=lambda i: big.get(i) if big.get(i) is not None else 10 ** 12)      # app.js sum() 과 같은 고르기
                bands = [(2 * seats + 1, 13, cheap(['solati', 'county'])), (14, 18, 'county'), (19, 42, 'bus')]
                merged = []
                for a, b, v in bands:
                    amt = big.get(v)
                    if merged and merged[-1][3] == amt and amt is not None:
                        merged[-1] = (merged[-1][0], b, merged[-1][2] + [v], amt)
                    else:
                        merged.append((a, b, [v], amt))
                for a, b, vs, amt in merged:
                    label = name[vs[0]] if len(set(vs)) == 1 else u('or', a=name[vs[0]], b=name[vs[-1]])
                    rows += f'<tr data-a="{a}" data-b="{b}"><td>{u("band", a=a, b=b)}<small>{e(label)}</small></td><td>{rm(amt) if amt is not None else u("on_req")}</td></tr>'
            tags = [u('t_fuel'), u('t_tolls'), u('t_parking'), u('t_tax')] + ([SIGN] if r['sign'] else []) + [u('t_night')] + ([u('t_late')] if r['late'] else [])       # 이름판은 콜밴만: 큰 차에는 없다 (app.js 가 숨긴다)
            path = home + r['slug'] + '/'
            page = (head(f'{r["name"]} · {u("ride_meta")} · ARBA Travel', c['ride_lead'][lang], f'{r["name"]} · ARBA Travel', c['ride_lead'][lang], path)
                    + f'<body class="item">\n<div class="wrap">\n{nav(other + r["slug"] + "/")}'
                    f'<a class="back" href="{home}#{c["id"]}">{u("back")}</a>\n'
                    f'<header class="head"><h1>{e(r["name"])}</h1><p class="meta">{u("ride_meta")}</p><p class="lead">{e(c["ride_lead"][lang])}</p></header>\n'
                    + book()
                    + f'<section class="sec"><h2>{u("h_ride_price")}</h2>\n<table class="price">{rows}</table>\n<p class="fine">{u("ride_fine", s=seats, b=bags)}{"" if big else " " + u("ride_big_none")}</p>\n'
                    + (f'<p class="fine">{e(r["note"][lang])}</p>\n' if r.get('note') else '') + '</section>\n'
                    f'<section class="sec"><h2>{u("h_how")}</h2>\n<ol class="steps">{"".join("<li>" + e(s[lang]) + "</li>" for s in r["steps"])}</ol>\n</section>\n'
                    f'<section class="sec"><h2>{u("h_inc")}</h2>\n<ul class="tags">{"".join((f'<li id="sign">{u("t_sign")}</li>' if x is SIGN else "<li>" + x + "</li>") for x in tags)}</ul>\n<p class="fine">{u("nopay")}</p>\n</section>\n'
                    + foot([]) + bar(u('from', rm=rm(q['rate'])))
                    + tail({**base_dt, **ride_dt(r)}))
            out[path + 'index.html'] = page
    shots = [(t['name'], photo(t.get('photo'), places)) for t in data['trips'] if t.get('photo')]
    out['/daytrip/photos.html'] = ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Day trip photos and authors · ARBA Travel</title>\n'
        '<style>body{font:14px/1.4 system-ui,sans-serif;margin:16px;color:#1b1b1b}h1{font-size:20px}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px;background:#eee;display:block}small{color:#666}a{color:inherit}</style></head>\n'
        '<body><h1>Day trip photos and authors</h1><p><small>Photos from Wikimedia Commons, cropped on the pages. One photo loads at a time.</small></p><main>'
        + ''.join(f'<div><img data-src="{e(s["l"])}" alt=""><b>{e(n)}</b><br><small>{e(s["of"])}: <a href="{e(s["p"])}">{e(s["by"])}</a>, {e(s["lic"])} · <span>waiting</span></small></div>' for n, s in shots)
        + "</main><script>(function next(L){var i=L.shift();if(!i)return;var s=i.parentNode.querySelector('span'),go=function(t){s.textContent=t;setTimeout(function(){next(L)},500)};"
          "i.onload=function(){go(i.naturalWidth+'x'+i.naturalHeight)};i.onerror=function(){go('did not load')};i.src=i.dataset.src})([].slice.call(document.images))</script></body></html>\n")
    return out


def main():
    out = build()
    if '--check' in sys.argv:
        bad = [p for p, text in out.items() if not (ROOT / p.lstrip('/')).exists() or (ROOT / p.lstrip('/')).read_text(encoding='utf-8') != text]
        print('당일 투어 페이지가 지금 값과 같음' if not bad else f'당일 투어 페이지가 지금 값과 다름 ({len(bad)}개): python3 tools/gen_daytrip.py 를 돌릴 것')
        return 1 if bad else 0
    keep = {(ROOT / p.lstrip('/')).resolve() for p in out}
    for old in (ROOT / 'daytrip').rglob('*.html'):       # 없앤 상품의 옛 페이지는 지운다
        if old.resolve() not in keep:
            old.unlink()
    for p, text in out.items():
        f = ROOT / p.lstrip('/'); f.parent.mkdir(parents=True, exist_ok=True); f.write_text(text, encoding='utf-8')
    print(f'daytrip: {len(out)}쪽 (영어·말레이어 각 {(len(out) - 1) // 2}쪽 + 사진 출처 1쪽)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
