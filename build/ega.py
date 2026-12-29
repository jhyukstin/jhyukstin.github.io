"""Redraws the project art in the 16 colours of an old PC:
pip install numpy pillow, then python3 build/ega.py"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageEnhance, ImageOps
PAL = np.array([(0, 0, 0), (0, 0, 170), (0, 170, 0), (0, 170, 170), (170, 0, 0), (170, 0, 170), (170, 85, 0), (170, 170, 170), (85, 85, 85), (85, 85, 255), (85, 255, 85), (85, 255, 255), (255, 85, 85), (255, 85, 255), (255, 255, 85), (255, 255, 255)], float)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
W, H = 320, 180
os.makedirs('assets/images/ega', exist_ok=True)
js = "import('./build/art-list.mjs').then(m=>console.log(JSON.stringify(m.default)))"
for item in json.loads(subprocess.check_output(['node', '-e', js])):
    im = Image.open(item['src']).convert('RGBA'); flat = Image.new('RGBA', im.size, '#17171f' if item.get('dark') else 'white'); flat.alpha_composite(im); im = flat.convert('RGB')
    fx = {'left': 0, 'right': 1}.get((item.get('focus') or '').split(' ')[0], .5)
    im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(fx, .5)); im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.35)).enhance(1.12)
    a = np.asarray(im, float) + np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W, None] * 78
    d = ((a[:, :, None, :] - PAL) ** 2 * np.array([.3, .59, .22])).sum(-1); out = Image.fromarray(d.argmin(-1).astype('uint8'), 'P'); out.putpalette(PAL.astype('uint8').flatten().tolist())
    out.resize((W * 2, H * 2), Image.NEAREST).save(f"assets/images/ega/{item['slug']}.png", optimize=True)
