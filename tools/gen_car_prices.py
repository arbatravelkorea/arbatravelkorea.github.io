"""차량 페이지에 값 넣기: tools/car_prices.json → tools/car_base.html 의 PRICES 칸 → 손님 페이지 car/index.html 다시 만들기.
당일 투어 페이지(/daytrip, tools/gen_daytrip.py)도 같은 표에서 금액을 읽으므로 같이 다시 만든다.

tools/car_prices.json 은 판매가만 든 표다. 원가는 이 저장소에 두지 않는다 (공개 저장소).
원본은 Rate Hub 의 Car Sales 표다. 값을 바꿀 때는 Rate Hub 를 먼저 고치고, 저장소 atk-system 에서
    python3 -m atk.car_pricing check <Car Sales 줄.json>            (규칙을 지키는지)
    python3 -m atk.car_pricing page  <Car Sales 줄.json> > car_prices.json
으로 이 파일을 다시 만든 뒤 이 도구를 돌린다. 페이지의 숫자를 손으로 고치지 않는다.

쓰는 법
    python3 tools/gen_car_prices.py           값을 넣고 페이지를 다시 만든다
    python3 tools/gen_car_prices.py --check   페이지가 표와 같은지만 본다 (다르면 1로 끝난다)
"""
import json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC, PAGE = ROOT / 'tools/car_prices.json', ROOT / 'tools/car_base.html'
BLOCK = re.compile(r'(// PRICES:BEGIN[^\n]*\n).*?(// PRICES:END)', re.S)
NEED = {'routes': ['icn', 'icnd', 'gmp', 'gmpd', 'ktxs', 'pus', 'ktxb', 'cju'],
        'dest': ['seoul', 'seoulh', 'gg', 'nami', 'viv', 'alp', 'yp', 'gn', 'jj', 'sb', 'busan', 'jeju', 'jejue', 'jejus'],
        'air': ['seoul', 'busan', 'jeju'], 'air_en': ['seoul', 'busan', 'jeju'], 'van': ['seoul', 'busan', 'jeju'], 'big': ['icn', 'icnd', 'cju']}


def load():
    P = json.loads(SRC.read_text(encoding='utf-8'))
    assert isinstance(P.get('fx'), (int, float)) and P['fx'] > 0, 'fx 가 없음'
    for part, ids in NEED.items():
        for i in ids:
            assert i in P[part], f'{part}.{i} 가 없음'
    assert P['van_at']['seoul'].keys() >= {'gmp', 'stn'} and 'stn' in P['van_at']['busan'], 'van_at 이 모자람'

    def walk(x, path):                               # 금액은 0보다 큰 정수이거나 null(문의)이다. 원가라는 이름의 칸은 받지 않는다
        if isinstance(x, dict):
            for k, v in x.items():
                assert 'cost' not in k and '원가' not in k, f'원가 칸이 들어 있음: {path}.{k}'
                walk(v, f'{path}.{k}')
        elif x is not None and path != '.fx':
            assert isinstance(x, int) and x > 0, f'금액이 아님: {path} = {x!r}'
    walk(P, '')
    return P


def block(P):
    fx = json.dumps(P['fx'])
    rest = json.dumps({k: v for k, v in P.items() if k != 'fx'}, ensure_ascii=False, separators=(',', ':'))
    return f'const FX = {fx};            // KRW per MYR. Guests pay in ringgit: each price is a whole number of ringgit x FX\nconst PRICE = {rest};\n'


def main():
    P = load()
    src = PAGE.read_text(encoding='utf-8')
    assert len(BLOCK.findall(src)) == 1, 'tools/car_base.html 에 PRICES 칸이 하나가 아님'
    new = BLOCK.sub(lambda m: m.group(1) + block(P) + m.group(2), src)
    if '--check' in sys.argv:
        ok = new == src
        for name in ('car/index.html',):
            ok = ok and block(P) in (ROOT / name).read_text(encoding='utf-8')
        ok = ok and subprocess.run([sys.executable, str(ROOT / 'tools/gen_daytrip.py'), '--check'], capture_output=True).returncode == 0     # 당일 투어 페이지도 같은 표에서 나온다
        print('페이지 값이 tools/car_prices.json 과 같음' if ok else '페이지 값이 tools/car_prices.json 과 다름: python3 tools/gen_car_prices.py 를 돌릴 것')
        return 0 if ok else 1
    PAGE.write_text(new, encoding='utf-8')
    for tool in ('gen_car_go.py', 'gen_daytrip.py'):
        subprocess.run([sys.executable, str(ROOT / 'tools' / tool)], check=True)
    print(f"값을 넣음: 1 MYR = ₩{P['fx']}, 서울 시내 스타리아 ₩{P['dest']['seoul']['p']['staria']:,} = RM {P['dest']['seoul']['p']['staria'] / P['fx']:,.0f}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
