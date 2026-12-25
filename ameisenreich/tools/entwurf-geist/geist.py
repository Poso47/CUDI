# Zweiter Durchgang: Karminas Geist im Stil der Königin im Spiel: ruhige Formen, kräftige Tuschekontur. python geist.py <q_ameise.webp> <Ausgabe.webp>
import sys, numpy as np
from PIL import Image, ImageFilter
a = Image.open(sys.argv[1]).convert('RGBA'); S = a.width; d = np.asarray(a).astype(float); rgb, al = d[...,:3], d[...,3]/255; Y, X = np.mgrid[0:S,0:S]
f = lambda q: Image.fromarray(np.clip(q*255,0,255).astype('uint8')); g = lambda im: np.asarray(im).astype(float)/255
l = rgb@np.array([.4,.42,.18])/255; schatten = (Y > S*.66) & (l < .2) & (al < .985)
m = g(f(((al > .55) & ~schatten).astype(float)).filter(ImageFilter.MedianFilter(5))) > .5
# nur zusammenhängende Teile, keine Bodenflecken
from collections import deque
q = np.zeros_like(m); s0 = np.argwhere(m & (abs(Y-S*.45) < 9) & (abs(X-S*.55) < 9))[0]; Q = deque([tuple(s0)]); q[tuple(s0)] = 1
while Q:
    y,x = Q.popleft()
    for u,v in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
        if 0 <= u < S and 0 <= v < S and m[u,v] and not q[u,v]: q[u,v] = 1; Q.append((u,v))
m = q
L = g(f(np.clip(l*1.7,0,1)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.6)))
t = np.interp(L,[0,.16,.24,.4,.5,.72,.82,1],[0,.1,.3,.42,.62,.74,.93,1])[...,None]   # drei ruhige Töne mit kurzem Übergang
o = np.array([38,84,112])*(1-t)+np.array([226,248,246])*t
gl = g(f(np.clip((rgb[...,1]-rgb[...,2]-70)/55,0,1)*(rgb[...,0] > 150)).filter(ImageFilter.MedianFilter(3)))[...,None]; o = o*(1-gl)+np.array([255,205,84])*gl
v = np.clip((Y-S*.62)/(S*.34),0,1)[...,None]; o = o*(1-v*.45)+np.array([38,84,112])*v*.45
M = f(m.astype(float)); D = np.zeros((S,S))
for r,dx,dy in ((4,0,0),(5,3,3),(4,5,6)): D = np.maximum(D, np.roll(np.roll(g(M.filter(ImageFilter.MaxFilter(r*2+1)).filter(ImageFilter.GaussianBlur(1.6))),dy,0),dx,1))
D = np.clip((D-.35)*4,0,1); mm = g(M.filter(ImageFilter.GaussianBlur(1)))[...,None]
out = np.concatenate([np.array([16,30,44])*(1-mm)+o*mm, np.maximum(D,mm[...,0])[...,None]*255],2)
im = Image.fromarray(np.clip(out,0,255).astype('uint8'),'RGBA'); im = im.crop(im.getbbox()); im.thumbnail((640,640),Image.LANCZOS); im.save(sys.argv[2],quality=86,method=6); print(im.size)
