"""Paints the opening scene (a town at dusk) and cuts out the portrait:
pip install numpy pillow, then python3 build/draw-scene.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
os.makedirs('assets/images/scene', exist_ok=True)
W, H = 1920, 1080
c = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def ramp(t, stops):
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (3,))
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (t >= a) & (t <= b); k = ((t - a) / (b - a))[..., None]; k = k * k * (3 - 2 * k)
        out = np.where(m[..., None], c(ca) * (1 - k) + c(cb) * k, out)
    return out
y, x = np.mgrid[0:H, 0:W]; u = x / W; v = y / H
img = ramp(v / .8 + .03 * np.sin(u * 5), [(0, '#2c3a86'), (.3, '#5b62b4'), (.55, '#c987b8'), (.76, '#ff9f9a'), (.92, '#ffcf94'), (1, '#ffe7b0')])
glow = np.exp(-(((u - .3) / .34) ** 2 + ((v - .72) / .3) ** 2)); img += glow[..., None] * np.array([60, 38, 4])
rng = np.random.default_rng(12)
for _ in range(90):                                              # first stars
    sx, sy = rng.integers(0, W), int(rng.random() ** 1.6 * H * .34); s = rng.integers(1, 3); img[sy:sy + s, sx:sx + s] = [255, 246, 230]
def cloud(cx, cy, w, h, n, light, shade):
    global img
    d = np.full((H, W), -9.)
    for i in range(n):
        t = (i + .5) / n * 2 - 1; r = h * (1 - t * t * .72) * (.62 + rng.random() * .5); px = cx + t * w + rng.normal(0, w * .03); py = cy - r * .55 + rng.normal(0, h * .06)
        d = np.maximum(d, 1 - np.hypot(x - px, (y - py) * 1.08) / r)
    a = np.clip(d * 26, 0, 1) * np.clip((cy + h * .13 - y) / (h * .16), 0, 1)
    k = np.clip((cy - y) / (h * 1.35), 0, 1) ** .8; k = np.round(k * 4) / 4 * .65 + k * .35      # painted in flat steps
    col = c(shade) * (1 - k)[..., None] + c(light) * k[..., None]
    img = img * (1 - a[..., None]) + col * a[..., None]
cloud(1420, 560, 420, 250, 15, '#fff0df', '#b57bb0'); cloud(420, 470, 260, 120, 11, '#ffe0d2', '#a878b8'); cloud(960, 690, 520, 120, 16, '#ffe9c9', '#d88aa5'); cloud(1790, 300, 200, 80, 8, '#ffdcd6', '#8d74b8')
im = Image.fromarray(np.clip(img, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
def town(base, lo, hi, w0, w1, col, lit, seed, p):
    r = np.random.default_rng(seed); xx = -20
    while xx < W:
        w = int(r.integers(w0, w1)); h = int(r.integers(lo, hi)); top = base - h
        d.rectangle([xx, top, xx + w, H], fill=col)
        if r.random() < .4: d.polygon([(xx - 6, top), (xx + w // 2, top - w // 4), (xx + w + 6, top)], fill=col)
        elif r.random() < .4: d.rectangle([xx + w * .6, top - 26, xx + w * .6 + 22, top], fill=col)
        for wy in range(top + 18, base + 200, 34):
            for wx in range(xx + 14, xx + w - 16, 30):
                if r.random() < p: d.rectangle([wx, wy, wx + 13, wy + 17], fill=lit)
        xx += w + int(r.integers(-4, 10))
town(900, 60, 190, 70, 150, '#7d5f9e', '#ffd9a0', 3, .12); town(985, 80, 230, 90, 190, '#4d4283', '#ffcf7d', 8, .2); town(1080, 60, 190, 120, 260, '#29285c', '#ffc45f', 21, .24)
for px, ph in ((250, 560), (1010, 470), (1700, 610)):            # utility poles
    d.rectangle([px - 7, H - ph, px + 7, H], fill='#1d1c47'); [d.rectangle([px - 62, H - ph + o, px + 62, H - ph + o + 9], fill='#1d1c47') for o in (26, 66)]
for o in (30, 70):
    pts = [(-300, H - 520), (250, H - 560), (1010, H - 470), (1700, H - 610), (2300, H - 500)]
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        for off in (-56, 56):
            t = np.linspace(0, 1, 60); d.line([(ax + off + (bx - ax) * k, ay + o + (by - ay) * k + 60 * 4 * k * (1 - k)) for k in t], fill='#1d1c47', width=3)
im.save('assets/images/scene/dusk.webp', quality=84); im.resize((960, 540), Image.LANCZOS).save('assets/images/scene/dusk-small.webp', quality=80)

src = Image.open('assets/images/logo.png').convert('RGB').resize((900, 900), Image.LANCZOS); f = src.copy()
for p in ((2, 2), (897, 2), (2, 897), (897, 897)): ImageDraw.floodfill(f, p, (255, 0, 255), thresh=26)
a = np.asarray(f); m = Image.fromarray((~((a[..., 0] == 255) & (a[..., 1] == 0) & (a[..., 2] == 255)) * 255).astype('uint8'))
face = Image.new('RGBA', src.size, (255, 255, 255, 0)); rim = m.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.4))
white = Image.new('RGB', src.size, 'white'); white.paste(src, mask=m.filter(ImageFilter.GaussianBlur(.8))); white.putalpha(rim); white.crop(rim.getbbox()).save('assets/images/scene/me.webp', quality=90)
