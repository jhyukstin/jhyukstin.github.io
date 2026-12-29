"""Makes the pixel versions of the project art: pip install pillow, then
python3 build/pixelate.py"""
import re, glob, os
from PIL import Image, ImageEnhance
os.makedirs('assets/images/pixel', exist_ok=True)
for f in glob.glob('content/projects/*.mjs'):
    s = open(f).read()
    slug = re.search(r"slug: '([^']+)'", s)
    art = re.search(r"hero: \{\s*src: '([^']+)'", s) or re.search(r"thumbnail: \{\s*src: '([^']+)'", s)
    if not slug or not art or os.path.basename(f).startswith('_'): continue
    im = Image.open(art.group(1)).convert('RGB')
    w, h = im.size; want = 16 / 9
    if w / h > want: x = 0 if "focus: 'left" in s else (w - h * want) / 2; im = im.crop((x, 0, x + h * want, h))
    else: y = (h - w / want) / 2; im = im.crop((0, y, w, h - y))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im.resize((112, 63), Image.BOX)).enhance(1.25)).enhance(1.08)
    im.quantize(20, method=Image.MEDIANCUT, dither=Image.NONE).save(f'assets/images/pixel/{slug.group(1)}.png', optimize=True)
