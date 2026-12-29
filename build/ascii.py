"""Types the project art out in characters: pip install numpy pillow, then
python3 build/ascii.py. The colours come from the real picture, in CSS."""
import re, glob, os, json
import numpy as np
from PIL import Image, ImageOps, ImageFilter
COLS, ROWS = 132, 44
RAMP = " .,:;i+cox%#&@"
out = {}
for f in sorted(glob.glob('content/projects/*.mjs')):
    s = open(f).read()
    slug = re.search(r"slug: '([^']+)'", s)
    art = re.search(r"hero: \{\s*src: '([^']+)'", s) or re.search(r"thumbnail: \{\s*src: '([^']+)'", s)
    if not slug or not art or os.path.basename(f).startswith('_'): continue
    im = Image.open(art.group(1)).convert('RGB'); w, h = im.size; want = 16 / 9
    if w / h > want: x = 0 if "focus: 'left" in s else (w - h * want) / 2; im = im.crop((x, 0, x + h * want, h))
    else: y = (h - w / want) / 2; im = im.crop((0, y, w, h - y))
    g = ImageOps.autocontrast(im.convert('L').filter(ImageFilter.UnsharpMask(6, 160, 2)).resize((COLS, ROWS), Image.LANCZOS), cutoff=1)
    a = np.asarray(g, float) / 255
    out[slug.group(1)] = '\n'.join(''.join(RAMP[min(len(RAMP) - 1, int(v ** .8 * len(RAMP)))] for v in row) for row in a)
json.dump(out, open('build/ascii.json', 'w'), indent=0)
