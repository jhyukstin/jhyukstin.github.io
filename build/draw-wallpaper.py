"""Draws the dithered desktop picture: pip install numpy pillow, then
python3 build/draw-wallpaper.py"""
import numpy as np
from PIL import Image
W,H=720,450                         # drawn small, shown with hard pixels
x=np.linspace(0,1,W)[None,:]; y=np.linspace(0,1,H)[:,None]
b=np.array([[0,2],[3,1]])
for _ in range(2): b=np.block([[4*b,4*b+2],[4*b+3,4*b+1]])
bayer=np.tile((b+.5)/64,(H//8+1,W//8+1))[:H,:W]
def c(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)])
def dither(t,ramp):
    """t in 0..1 picks a colour from the ramp, dithered between neighbours"""
    t=np.clip(t,0,1)*(len(ramp)-1); lo=np.floor(t).astype(int); up=(t-lo)>bayer
    return np.stack([c(r) for r in ramp])[np.minimum(lo+up,len(ramp)-1)]
sky=dither(y/.72+.05*np.sin(6*x)+0*x,['#2b7a86','#5fb0ab','#a9d8c4','#f3ecc9','#f9c98f'])
img=sky.copy()
sun=np.hypot((x-.71)*W,(y-.42)*H); img[sun<44]=dither((y-.32)/.2+0*x,['#fff6d8','#ffd46b','#f58a5b'])[sun<44]
rng=np.random.default_rng(5)
for cx,cy,s in [(.17,.17,1.0),(.45,.11,.7),(.86,.21,.85)]:      # clouds
    d=np.full((H,W),9.)
    for dx,dy,r in [(-34,4,17),(-14,-6,23),(12,-9,26),(36,3,18)]: d=np.minimum(d,np.hypot((x*W-cx*W-dx*s),(y*H-cy*H-dy*s)*1.25)/(r*s))
    m=(d<1)&(y*H<cy*H+9*s); img[m]=dither((y*H-cy*H)/(40*s)+.75+0*x,['#a9d8c4','#e9f4e6','#ffffff'][::-1])[m]
for base,amp,f,p,ramp in [(.60,.05,1.3,.4,['#8cc6b0','#4f9c96']),(.68,.045,1.8,2.1,['#5cab84','#2f7a72']),(.77,.05,1.15,4.0,['#9ccc6a','#3f8a5a','#245c4e']),(.90,.04,1.5,1.0,['#e9d678','#7fb04f','#2f6b45'])]:
    e=base+amp*np.sin(2*np.pi*f*x+p)+.012*np.sin(2*np.pi*3.3*f*x+p*2); m=y>e
    img[m]=dither((y-e)/.2,ramp)[m]
Image.fromarray(img.astype('uint8')).quantize(64).save('assets/images/wallpaper.png',optimize=True)
