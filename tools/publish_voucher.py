#!/usr/bin/env python3
"""새 지침서의 주소 틀 · 링크 카드 · 공항 피켓을 한 번에 만든다 (2026-12-25 대표: 예약 작업 대신 코드로).
.github/workflows/voucher-pages.yml 이 부른다. 회사 서버(Apps Script)가 지침서 자료를 저장할 때 아래 값만 보내 준다.

사용: publish_voucher.py <payload.json> <repo>
payload = {"slug", "tripId", "guide"(한글 이름), "eng"(영문 이름), "dest", "period",
           "days": ["2027-01-06", ...], "pax": {"tl","adult","cwb","cnb","inf","total"},
           "flights": [{"dir","date","time","ap","term","no"}], "picket"(없어도 됨), "bus"(없어도 됨), "off", "latest"}
- 손님 명단 · 여권번호 · 예약번호 · 전화번호는 받지 않는다. 받은 값은 화면에 찍지 않는다 (공개 저장소의 실행 기록에 남기 때문).
- 이미 있는 틀은 다시 만들지 않는다. 고쳐서 다시 만들려면 payload 에 "force": true.
- GitHub repository_dispatch 는 맨 윗단 값을 10개까지만 받는다 (11개면 HTTP 422). 10개를 넘을 것 같으면
  덜 중요한 값을 "x": {...} 안에 넣어 보낸다. "x" 안의 값은 맨 윗단에 있는 것처럼 읽는다 (맨 윗단 값이 우선).
"""
import json, os, pathlib, re, subprocess, sys, tempfile

here = pathlib.Path(__file__).resolve().parent


def main(pf, repo):
    p = json.load(open(pf, encoding='utf-8'))
    if isinstance(p.get('x'), dict): p = {**p['x'], **{k: v for k, v in p.items() if k != 'x'}}
    slug = str(p.get('slug') or '')
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]{2,80}', slug): sys.exit('슬러그 형식이 아님')
    trip, guide, dest = str(p.get('tripId') or ''), str(p.get('guide') or ''), str(p.get('dest') or 'Seoul')
    if not trip or not guide: sys.exit('tripId · guide 없음 (지침서 자료가 아님)')
    repo = pathlib.Path(repo); stub = repo / 'v' / slug / 'index.html'; sign = repo / 'v' / slug / 'sign' / 'index.html'; og = repo / 'img' / f'og_{slug}.png'
    force = bool(p.get('force'))
    if stub.exists() and sign.exists() and og.exists() and not force: print('이미 있음 — 만들지 않음'); return
    # 카드 도구가 읽는 최소 자료 (저장소 밖 임시 폴더)
    mini = {'period': p.get('period') or '', 'days': [{'d': d} for d in (p.get('days') or [])], 'pax': p.get('pax') or {},
            'flights': [{k: f.get(k, '') for k in ('dir', 'date', 'time', 'ap', 'term', 'no')} for f in (p.get('flights') or [])]}
    tmp = pathlib.Path(tempfile.mkdtemp()); jf = tmp / 'v.json'; jf.write_text(json.dumps(mini), encoding='utf-8')
    extra = ['--json', str(jf)] + (['--off', str(p['off'])] if p.get('off') else []) + (['--latest', str(p['latest'])] if p.get('latest') else [])
    run = lambda a: subprocess.run([sys.executable] + a, check=True, stdout=subprocess.DEVNULL)
    (repo / 'img').mkdir(exist_ok=True)
    if force or not og.exists(): run([str(here / 'make_og.py'), trip, guide, mini['period'], dest, str(og)] + extra)
    if force or not sign.exists():
        pk = str(p.get('picket') or '')
        if not pk: pk = f"JT||{str(p.get('eng') or guide).upper()}|{p.get('bus') or ''}" if '/JT/' in trip else trip
        run([str(here / 'make_sign.py'), pk, slug, str(repo)])
    if force or not stub.exists(): run([str(here / 'make_stub.py'), slug, trip, guide, dest, str(repo)] + extra)
    print('만듦: 틀 · 카드 · 피켓')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
