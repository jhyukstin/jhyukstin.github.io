"""Prints the project art in black ink and screentone: pip install numpy pillow, then
python3 build/screentone.py"""
import re, glob, os
import numpy as np
from PIL import Image, ImageFilter, ImageOps
os.makedirs('assets/images/tone', exist_ok=True)

def tone(im, width, cell=7.0):
    im = ImageOps.autocontrast(im.convert('RGB').convert('L').resize((width, round(im.height * width / im.width)), Image.LANCZOS), cutoff=1)
    if np.asarray(im).mean() < 70: im = im.point([round(255 * (i / 255) ** .55) for i in range(256)])   # lift dark art
    g = np.asarray(im, float) / 255
    soft = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2)), float) / 255
    line = np.clip((soft - g) * 5, 0, 1)                     # dark detail becomes line work
    g = np.clip((soft * .55 + g * .45 - .5) * 1.18 + .56, 0, 1)
    h, w = g.shape; y, x = np.mgrid[0:h, 0:w]; a = np.pi / 4
    u = (x * np.cos(a) + y * np.sin(a)) / cell; v = (-x * np.sin(a) + y * np.cos(a)) / cell
    screen = (np.cos(2 * np.pi * u) + np.cos(2 * np.pi * v)) / 4 + .5
    ink = (g < screen * .74 + .13) | (g < .17) | (line > .42)
    ink &= g < .9
    return Image.fromarray(np.where(ink, 0, 255).astype('uint8')).convert('1', dither=Image.NONE)

for f in glob.glob('content/projects/*.mjs'):
    s = open(f).read()
    slug = re.search(r"slug: '([^']+)'", s)
    art = re.search(r"hero: \{\s*src: '([^']+)'", s) or re.search(r"thumbnail: \{\s*src: '([^']+)'", s)
    if slug and art and not os.path.basename(f).startswith('_'):
        tone(Image.open(art.group(1)), 1280).save(f'assets/images/tone/{slug.group(1)}.png', optimize=True)
cover = Image.open('assets/images/overdawn-cover.png').convert('RGB')
tone(cover.crop((250, 60, 1400, 1290)), 900).save('assets/images/tone/cover.png', optimize=True)
face = Image.open('assets/images/logo.png').convert('RGBA'); flat = Image.new('RGB', face.size, 'white'); flat.paste(face, mask=face.split()[3])
tone(flat, 720, 6).save('assets/images/tone/me.png', optimize=True)
