"""Redraws the project art as ballpoint sketches:
pip install numpy pillow, then python3 build/sketch.py"""
import json, os, subprocess
import numpy as np
from PIL import Image, ImageFilter, ImageOps
W, H = 800, 450
INK = np.array([38, 62, 158], float)
os.makedirs('assets/images/sketch', exist_ok=True)
rng = np.random.default_rng(5)
def noise(w, h, cell):
    return np.asarray(Image.fromarray((rng.random((h // cell + 2, w // cell + 2)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC), float) / 255
def warp(a, amount=2.2):
    h, w = a.shape; y, x = np.mgrid[0:h, 0:w]
    dx, dy = (noise(w, h, 46) - .5) * 2 * amount, (noise(w, h, 46) - .5) * 2 * amount
    return a[np.clip(y + dy, 0, h - 1).astype(int), np.clip(x + dx, 0, w - 1).astype(int)]
def blur(a, r): return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)), float)
def draw(im, w, h):
    g = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1), float)
    a, b = blur(g, 1.1), blur(g, 2.6)
    line = np.clip((np.abs(a - b) - 3.2) / 9, 0, 1)                         # outlines, wherever the tone turns
    tone = blur(g, 3) / 255; yy, xx = np.mgrid[0:h, 0:w]
    grain = noise(w, h, 5)
    def hatch(angle, gap, below, seed):
        t = xx * np.cos(angle) + yy * np.sin(angle) + 5 * noise(w, h, 90)
        s = np.clip(1.25 - np.abs((t % gap) - gap / 2) / .95, 0, 1)
        return s * np.clip((below - tone) * 7, 0, 1) * (.45 + .55 * grain)
    ink = 1 - (1 - .95 * line) * (1 - .62 * hatch(.8, 6.5, .52, 1)) * (1 - .6 * hatch(-.75, 6.5, .3, 2)) * (1 - .5 * hatch(1.5, 5.5, .14, 3))
    ink = warp(ink) * (.8 + .2 * noise(w, h, 3))
    edge = np.minimum.reduce([xx, w - xx, yy, h - yy]) / 26 + (noise(w, h, 14) - .5) * 1.5   # the scribble stops short of the edge
    return np.clip(ink * np.clip(edge, 0, 1), 0, 1)
def save(ink, name):
    k = np.round(ink * 15)[..., None] / 15; out = 255 * (1 - k) + INK * k
    Image.fromarray(out.astype('uint8')).quantize(16).save(f'assets/images/sketch/{name}.png', optimize=True)
js = "import('./build/art-list.mjs').then(m=>console.log(JSON.stringify(m.default)))"
for item in json.loads(subprocess.check_output(['node', '-e', js])):
    im = Image.open(item['src']).convert('RGBA'); flat = Image.new('RGBA', im.size, 'white'); flat.alpha_composite(im)
    fx = {'left': 0, 'right': 1}.get((item.get('focus') or '').split(' ')[0], .5)
    save(draw(ImageOps.fit(flat.convert('RGB'), (W, H), Image.LANCZOS, centering=(fx, .5)), W, H), item['slug'])
save(draw(Image.open('assets/images/logo.png').convert('RGB').resize((480, 480), Image.LANCZOS), 480, 480), 'me')
