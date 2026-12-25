# Alle Bilder des Films: rendern (4 gleichzeitig) und zu webp-Streifen packen. filmliste.py <blender-python> <Arbeitsordner> <assets/film> [nur=Muster]
import subprocess,sys,os,re
from concurrent.futures import ThreadPoolExecutor
P,T,Z=sys.argv[1:4]; nur=next((a[4:] for a in sys.argv[4:] if a.startswith('nur=')),''); D=os.path.dirname(os.path.abspath(__file__)); os.makedirs(T,exist_ok=True); os.makedirs(Z,exist_ok=True)
Q='rahmen=.12,.98,5.6 hoch=%d'; q=lambda px:Q%round(px*.6)
J={}   # Name: (Modell, Pixel, Schalter, Phasen, Güte)
for a in('ameise','biene','spinne'): J['q_'+a]=('k_'+a,900,{'ameise':'vorn=56 rahmen=0,1.1,4.4 hoch=720','biene':'vorn=50 rahmen=-.1,1.6,5.2 hoch=840 schatten=0 flug=1 phase=.2','spinne':'vorn=60 rahmen=.05,1.05,5.4 hoch=640'}[a],0,84)
J['l_ameise']=('k_ameise',560,q(560),8,78); J['o_ameise']=('k_ameise',560,q(560)+' krone=0',8,78); J['l_spinne']=('k_spinne',560,q(560),6,76)
J['t_ameise']=('k_ameise',760,q(760)+' krone=0 larve=1',0,84); J['s_ameise']=('k_ameise',760,q(760)+' krone=0',0,84)
J['k_ameise']=('k_ameise',260,q(260)+' soldat=1',8,72); J['k_spinne']=('k_spinne',280,q(280)+' soldat=1',8,72); J['k_biene']=('k_biene',250,'rahmen=-.3,1.5,5.4 hoch=200 schatten=0 soldat=1 flug=1',4,72)
for a in('tag','brand','schnee'): J['boden_'+a]=('boden',1500,'art=%s schatten=0 rahmen=0,.35,11 hoch=460'%a,0,74); J['baum_'+a]=('baum',820,'art=%s rahmen=.1,2.75,6.6 hoch=760 schatten=0'%a,0,80)
J.update(herz=('herz',300,'schatten=0',0,86),larve=('larve',420,'',0,84),wurzel=('wurzel',900,'art=schnee',0,80),tanne=('tanne',300,'schatten=0',0,78),tanne_s=('tanne',300,'art=schnee schatten=0',0,78),kahl=('kahl',300,'art=brand schatten=0',0,80))
J['krone']=('k_krone',260,'schatten=0',0,84); J['stamm']=('baum',1280,'rahmen=0,1.3,4.4 hoch=640 schatten=0',0,76)
J['netzherrin']=('k_netz',300,'neig=90 schatten=0 rahmen=-.3,0,4.6',4,84)   # Endgegnerin, gehört nach assets/gfx/netzherrin.webp
R=[]
for n,(m,px,s,ph,g) in J.items():
    if nur and not re.search(nur,n): continue
    for i in range(max(1,ph)): R.append((n,i,[P,D+'/modelle.py',m,f'{T}/{n}_{i}.png',str(px),*s.split(),'kerne=1','proben=%d'%(28 if px>500 else 20)]+(['phase=%.4f'%(i/ph)] if ph else [])))
def lauf(r):
    e=subprocess.run(r[2],capture_output=True,text=True); ok=e.returncode==0 and os.path.exists(r[2][3]); print('ok' if ok else 'FEHLER '+(e.stderr+e.stdout)[-300:],r[0],r[1],flush=True)
with ThreadPoolExecutor(4) as X: list(X.map(lauf,R))
from PIL import Image,ImageChops
for n,(m,px,s,ph,g) in J.items():
    if nur and not re.search(nur,n): continue
    B=[Image.open(f'{T}/{n}_{i}.png').convert('RGBA') for i in range(max(1,ph))]; w,h=B[0].size
    if 'schatten=0' not in s:   # Schatten läuft am Rand weich aus
        r=Image.new('L',(w,h),255); e=int(w*.12); [r.paste(int(255*k/e),(w-k-1,0,w-k,h)) for k in range(e)]; [r.paste(int(255*k/(e*.6)),(k,0,k+1,h)) for k in range(int(e*.6))]
        for b in B: b.putalpha(ImageChops.multiply(b.getchannel('A'),r))
    o=Image.new('RGBA',(w*len(B),h)); [o.paste(b,(i*w,0)) for i,b in enumerate(B)]; o.save(f'{Z}/f_{n}.webp',quality=g,method=6,alpha_quality=80); print(n,o.size,os.path.getsize(f'{Z}/f_{n}.webp')//1024,'KB',flush=True)
