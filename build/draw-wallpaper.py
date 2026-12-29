"""Draws the homepage wallpaper. Only needed to change its shapes or colours:
    pip install numpy pillow && python3 build/draw-wallpaper.py
"""
import numpy as np
from PIL import Image
W,H=2880,1800
x=np.linspace(0,1,W)[None,:]; y=np.linspace(0,1,H)[:,None]
def c(h): h=h.lstrip('#'); return (np.array([int(h[i:i+2],16) for i in (0,2,4)])/255.)**2.2
def smooth(t): t=np.clip(t,0,1); return t*t*(3-2*t)
# backdrop: deep night, a little lighter to the right
bg=np.zeros((H,W,3)); t=(0.55*y+0.45*x)[...,None]; bg[:]=c('#070a1c')*(1-t)+c('#1b2a5e')*t
img=bg
# folds, back to front: (height, amplitude, frequency, phase, tilt, lit colour, deep colour)
folds=[
 (.40,.11,0.85,0.4,-.20,'#2f56b8','#0b1440'),
 (.50,.12,0.95,1.5,-.24,'#8a1230','#2a0618'),
 (.60,.11,1.05,2.5,-.20,'#e5233f','#6a0c22'),
 (.71,.10,1.10,3.5,-.16,'#ff7a3c','#b3202f'),
 (.82,.08,1.20,4.6,-.10,'#ffc56b','#e0562f'),
 (.93,.07,1.25,5.6,-.05,'#bfe9ff','#3b8fd0'),
]
for b,a,f,p,tilt,lit,deep in folds:
    e=b+tilt*(x-.5)+a*np.sin(2*np.pi*f*x+p)+.028*np.sin(2*np.pi*2.1*f*x+1.7*p)
    d=y-e                                   # depth below this fold's crest
    shadow=np.exp(-np.clip(-d,0,None)/.055)*.55*(d<0)   # soft shadow on what is behind
    img=img*(1-shadow[...,None])
    k=smooth(d/.30)                          # lit crest falling into its deep colour
    side=.5+.5*np.sin(2*np.pi*(.7*f*x+.35*p)+3*d)
    col=c(lit)*(1-k)[...,None]+c(deep)*k[...,None]
    col=col*(.72+.42*side)[...,None]
    rim=np.exp(-np.abs(d)/.0035)*.55+np.exp(-np.clip(d,0,None)/.03)*.22
    col=col+rim[...,None]*(c(lit)*.7+.3)
    m=np.clip(d*H/1.6+.5,0,1)[...,None]      # anti-aliased edge
    img=img*(1-m)+col*m
img=np.clip(img,0,1)**(1/2.2)
rng=np.random.default_rng(3); img=np.clip(img+rng.normal(0,.006,(H,W,1)),0,1)
im=Image.fromarray((img*255).astype('uint8'))
for w,q in ((2880,82),(1440,80)): im.resize((w,int(w*H/W)),Image.LANCZOS).save(f'assets/images/wall/wall-{w}.webp',quality=q)
