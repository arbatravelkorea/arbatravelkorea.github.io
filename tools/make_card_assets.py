#!/usr/bin/env python3
"""손님 플랜 카드 서버(card/)의 그림 재료: card/bg.bin(바탕) · card/font.bin(글자) 그리고 고정 카드 img/og_plan.png.
흰 바탕 · 빨간 로고 · 노란 원, 첫 메시지 카드(og_car.png)와 같은 디자인에 내용만 다르다 (12/29 11:03 MOON).
서버는 무료 범위(한 번에 CPU 10밀리초)라 그림을 그리지 않고, 여기서 미리 그린 글자를 붙이기만 한다.
색 번호: 0~63 흰색→검정, 64~127 흰색→빨강, 128~191 흰색→노랑, 192~255 노랑→검정."""
import base64, io, json, pathlib, struct
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent; root = here.parent; out = root/'card'
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
FACE = f"""@font-face {{ font-family:P; font-weight:800; src:url(data:font/woff2;base64,{b64(here/'fonts/Pretendard-ExtraBold.woff2')}) }}
@font-face {{ font-family:P; font-weight:700; src:url(data:font/ttf;base64,{b64(here/'fonts/Pretendard-Bold.ttf')}) }} *{{margin:0;box-sizing:border-box}}"""
BASE = FACE + f"""body{{width:1200px;height:630px;background:#fff;font-family:P;font-weight:700;color:#1B1B1B;position:relative;overflow:hidden;white-space:nowrap}}
.sun{{position:absolute;right:-110px;top:-170px;width:380px;height:380px;border-radius:50%;background:#F7C518}} .bar{{position:absolute;left:0;right:0;bottom:0;height:18px;background:#BE1E2D}}
.logo{{position:absolute;left:80px;top:60px;width:228px}} .reg{{position:absolute;left:80px;top:196px;border-radius:999px;background:#F7C518;font-size:28px;height:54px;line-height:54px;padding:0 26px}}"""
HEAD = f'<div class="sun"></div><div class="bar"></div><img class="logo" src="data:image/png;base64,{b64(here/"logo_red.png")}"><div class="reg">My Korea car plan</div>'
STATIC = '<div style="position:absolute;left:80px;top:276px;font-size:88px;font-weight:800;line-height:1.08;letter-spacing:-.025em">My car, my days,<br><span style="color:#BE1E2D">my price</span></div><div style="position:absolute;left:80px;bottom:62px;border:2.5px solid #E4E2DE;border-radius:999px;padding:12px 28px;font-size:29px">Tap to open the plan</div>'
CH = [chr(c) for c in range(32, 127)] + list('·₩’–') + list('ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöøùúûüýÿ')
SIZES = [(69, 800), (52, 800), (40, 800), (39, 700), (24, 700)]      # 카드는 900×472 (1200×630의 3/4)
rgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)
W, K, R, Y = rgb('#FFFFFF'), rgb('#1B1B1B'), rgb('#BE1E2D'), rgb('#F7C518')
RAMP = [(W, K), (W, R), (W, Y), (Y, K)]
PAL = np.array([a + (b - a) * i / 63 for a, b in RAMP for i in range(64)]).round().astype(np.uint8)
def index(im):
    a = np.asarray(im.convert('RGB'), float).reshape(-1, 3); u, inv = np.unique(a, axis=0, return_inverse=True)
    near = np.array([((PAL.astype(float) - c) ** 2).sum(1).argmin() for c in u], np.uint8); return near[inv.reshape(-1)].reshape(im.height, im.width)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-lcd-text']); g = b.new_page(viewport={'width': 1200, 'height': 630})
    def shot(body, css=BASE, g=g):
        g.set_content(f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>'); g.evaluate("Promise.all([document.fonts.load('800 20px P'),document.fonts.load('700 20px P')])"); g.wait_for_timeout(200)
        return Image.open(io.BytesIO(g.screenshot()))
    shot(HEAD + STATIC).save(root/'img/og_plan.png', optimize=True)
    im = shot(HEAD, g=b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=.75)).crop((0, 0, 900, 472))
    bg = np.zeros((472, 901), np.uint8); bg[:, 1:] = index(im)      # 줄마다 앞에 PNG 필터 0 한 칸
    (out/'bg.bin').write_bytes(PAL.tobytes() + bg.tobytes())
    meta, blob = [], bytearray()
    for size, wt in SIZES:
        r = g.evaluate("""([ch,size,wt])=>{ const cv=document.createElement('canvas'), x=cv.getContext('2d',{willReadFrequently:true}), H=Math.ceil(size*1.35), base=Math.round(size*1.02); cv.width=size*2; cv.height=H;
          return ch.map(c=>{ x.fillStyle='#fff'; x.fillRect(0,0,cv.width,H); x.font=wt+' '+size+'px P'; x.fillStyle='#000'; x.fillText(c,6,base); const D=x.getImageData(0,0,cv.width,H).data, a=[]; let w=0; for(let i=0;i<H;i++) for(let j=0;j<cv.width;j++){ const v=255-D[(i*cv.width+j)*4]; a.push(v); if(v&&j>w) w=j; } const row=[]; for(let i=0;i<H;i++) row.push(...a.slice(i*cv.width,i*cv.width+w+1)); return [c,x.measureText(c).width,w+1,H,row]; }); }""", [CH, size, wt])
        G = {}
        for c, adv, w, h, row in r:
            G[c] = [round(adv - size * .012, 2), w, len(blob)]; blob += bytes((v * 63 + 127) // 255 for v in row)
        meta.append({'size': size, 'h': r[0][3], 'base': round(size * 1.02), 'g': G})
    b.close()
m = json.dumps(meta, ensure_ascii=False, separators=(',', ':')).encode(); (out/'font.bin').write_bytes(struct.pack('<I', len(m)) + m + bytes(blob))
print({f.name: f.stat().st_size for f in out.glob('*.bin')})
