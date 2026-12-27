# Artificial fog for the training of the sky network (skynet.py)
import numpy as np
from scipy.ndimage import gaussian_filter as G,zoom
def haze(a,sky,far,rng):   # a: h x w x 3 (0..1), sky and far (mountains, sea): masks. Fog in the color of the sky just above, thicker the farther up (= away) the land is, with soft banks in it
    h,w=sky.shape;f=far&~sky
    if f.mean()<.02 or sky.mean()<.03:return a
    ys=np.arange(h)[:,None]*np.ones((1,w));c=np.where(sky.any(0),h-1-np.argmax(sky[::-1],0),-1);ok=c>=0;c=np.interp(np.arange(w),np.where(ok)[0],c[ok])   # where the sky ends in each column
    low=sky&(ys>c[None]-.12*h);s=max(4,w*.12);W=G(low.astype(np.float32),(0,s))+1e-3
    den=W.sum(0);col=np.stack([(G(np.where(low,a[...,k],0),(0,s))).sum(0)/den for k in range(3)],-1)   # per column
    y=ys[f];t=np.clip((ys-np.percentile(y,1))/max(1,np.percentile(y,99)-np.percentile(y,1)),0,1);top,bot=rng.uniform(.45,.95),rng.uniform(0,.45);al=top+(bot-top)*t**rng.uniform(.5,1.5)
    n=zoom(rng.normal(size=(rng.integers(4,9),rng.integers(3,6))),(1,1));from PIL import Image;n=np.asarray(Image.fromarray(n.astype(np.float32)).resize((w,h),Image.BICUBIC));al=np.clip(al+n*rng.uniform(0,.22),0,.96)
    m=G(f.astype(np.float32),.8)*(1-sky);al=(al*m)[...,None]
    r=~sky&~far;near=(G(r.astype(np.float32),.8)*np.clip(1-(ys-c[None])/(.35*h),0,1)*rng.uniform(0,.35)*(~sky))[...,None]*(1-m[...,None])   # the rest a little, near the horizon
    C=col[None]*rng.uniform(.9,1.05);return np.clip(a*(1-al-near)+C*(al+near),0,1).astype(np.float32)
