# Alle Bilder des Films: rendern (4 gleichzeitig) und zu webp-Streifen packen. filmliste.py <blender-python> <Arbeitsordner> <assets/film> [nur=Muster]
import subprocess,sys,os,re
from concurrent.futures import ThreadPoolExecutor
P,T,Z=sys.argv[1:4]; nur=next((a[4:] for a in sys.argv[4:] if a.startswith('nur=')),''); D=os.path.dirname(os.path.abspath(__file__)); os.makedirs(T,exist_ok=True); os.makedirs(Z,exist_ok=True)
Q='rahmen=.12,.98,5.6 hoch=%d'; q=lambda px:Q%round(px*.6)
J={}   # Name: (Modell, Pixel, Schalter, Phasen, Güte)
# Königinnen: Heldenbild mit echter Perspektive, Laufbilder von der Seite (Rahmen -.1 bzw. -.35, Mitte 1.26)
J['q_ameise']=('k_karmina',1050,'vorn=46 auf=9 hub=.14 nah=-.75 fern=.32 kam=1.5,-5.2,1.0,.1,0,1.55,42 saum=ff9a3a',0,84)
J['q_biene']=('k_lavinia',1050,'vorn=40 flug=1 phase=.2 auf=2 hub=.3 kam=1.5,-5.7,.75,-.15,0,1.42,37 saum=ffd24a schatten=0',0,84)
J['q_spinne']=('k_nyxara',1050,'vorn=40 auf=4 hub=.1 ruhig=1 kam=1.8,-5.6,1.35,.1,0,1.62,37 saum=6a7aff',0,84)
qa=lambda px:'rahmen=-.1,1.26,5.6 hoch=%d'%round(px*.7)
J['l_ameise']=('k_karmina',560,qa(560),8,76); J['o_ameise']=('k_karmina',560,qa(560)+' krone=0',8,76); J['l_spinne']=('k_nyxara',580,'rahmen=-.35,1.26,5.8 ruhig=1 hoch=406',6,76)
J['t_ameise']=('k_karmina',760,qa(760)+' krone=0 larve=1',0,84); J['s_ameise']=('k_karmina',760,qa(760)+' krone=0',0,84)
J['k_ameise']=('k_ameise',260,q(260)+' soldat=1',8,72); J['k_spinne']=('k_spinne',280,q(280)+' soldat=1',8,72); J['k_biene']=('k_biene',250,'rahmen=-.3,1.5,5.4 hoch=200 schatten=0 soldat=1 flug=1',4,72)
for a in('tag','brand','schnee'): J['boden_'+a]=('boden',1500,'art=%s schatten=0 rahmen=0,.35,11 hoch=460'%a,0,74); J['baum_'+a]=('baum',820,'art=%s rahmen=.1,2.75,6.6 hoch=760 schatten=0'%a,0,80)
J.update(herz=('herz',300,'schatten=0',0,86),larve=('larve',420,'',0,84),wurzel=('wurzel',900,'art=schnee',0,80),tanne=('tanne',300,'schatten=0',0,78),tanne_s=('tanne',300,'art=schnee schatten=0',0,78),kahl=('kahl',300,'art=brand schatten=0',0,80))
J['krone']=('k_hornkrone',260,'schatten=0',0,84); J['stamm']=('baum',1280,'rahmen=0,1.3,4.4 hoch=640 schatten=0',0,76)
J['netzherrin']=('k_netz',420,'neig=90 schatten=0 rahmen=-.3,0,4.6',8,84)   # Endgegnerin, gehört mit dunklem Umriss (wie tierpack.py) nach assets/gfx/netzherrin.webp
# Kampf: jedes Bild mit eigener Haltung (Neigung, Höhe, vorderes und hinteres Greifbein): ducken, aufbäumen, zuschlagen, zurück
K={}
KA=[(13,.18,.20,.10),(19,.23,.46,.30),(27,.30,.72,.56),(29,.32,.80,.66),(17,.20,.16,.02),(8,.12,-.16,-.24),(7,.11,-.08,-.12),(10,.15,.06,.02)]
J['b_ameise']=('k_ameise',460,'soldat=1 vorn=14 rahmen=-.1,1.4,5.2 hoch=356',8,76); K['b_ameise']=['auf=%g hub=%g nah=%g fern=%g'%k for k in KA]
J['b_spinne']=('k_spinne',490,'soldat=1 vorn=18 rahmen=0,1.4,5.4 hoch=327',8,76); K['b_spinne']=['auf=%g hub=%g nah=%g fern=%g'%(a*.9,h,n,f) for a,h,n,f in KA]
J['b_biene']=('k_biene',400,'soldat=1 flug=1 stich=1 vorn=10 rahmen=0,1.35,4.8 hoch=370 schatten=0',6,76); K['b_biene']=['auf=%g phase=%g'%(a,(i%3)/3+.05) for i,a in enumerate((12,18,25,28,20,12))]
# Film 2 der Ameisen: Königinnen im Zweikampf, Karmina verletzt, liegend, erloschen, ausgefressen, dazu abgerissene Beine und die junge Königin
ZK='vorn=14 schatten=0 rahmen=-.1,1.8,5.8 hoch=485'
J['b_karmina']=('k_karmina',640,ZK,8,78); K['b_karmina']=K['b_ameise']
J['b_nyxara']=('k_nyxara',680,'vorn=18 schatten=0 rahmen=-.3,1.75,6.2 hoch=461',8,78); K['b_nyxara']=K['b_spinne']
J['x_karmina']=('k_karmina',640,ZK+' wund=1 krone=0 auf=24 hub=.2 nah=.5 fern=.6',0,82)
J['w_karmina']=('k_karmina',600,'schatten=0 wund=1 krone=0 rahmen=-.1,1.26,5.6 hoch=420',8,78)
J['v_karmina']=('k_karmina',800,'schatten=0 wund=1 krone=0 umhang=0 rahmen=-.1,1.26,5.6 hoch=560',0,82)
for n,sw in dict(d1='glut=1',d2='glut=.35',d3='glut=0',d4='glut=0 frass=.35',d5='glut=0 frass=.65',d6='glut=0 frass=1.05').items(): J[n+'_karmina']=('k_karmina',800,'wund=1 liegt=1 umhang=0 krone=0 rahmen=-.1,1.26,5.6 hoch=560 '+sw,0,82)
for a in('karmina','ameise','spinne'): J['g_'+a]=('k_beinteil',340 if a=='karmina' else 220,'art=%s schatten=0 rahmen=.15,.55,2.4 hoch=%d'%(a,160 if a=='karmina' else 103),0,82)
J['p_ameise']=('k_ameise',460,'soldat=1 schatten=0 vorn=14 rahmen=-.1,1.4,5.2 hoch=356 auf=17 hub=.2 nah=.16 fern=.02',0,78); J['p_spinne']=('k_spinne',490,'soldat=1 schatten=0 vorn=18 rahmen=0,1.4,5.4 hoch=327 auf=15 hub=.2 nah=.16 fern=.02',0,78)   # fliegend, ohne Bodenschatten
J['j_ameise']=('k_ameise',520,'soldat=1 schatten=0 rahmen=-.1,1.26,5.6 hoch=364',8,78)
R=[]
for n,(m,px,s,ph,g) in J.items():
    if nur and not re.search(nur,n): continue
    for i in range(max(1,ph)): R.append((n,i,[P,D+'/modelle.py',m,f'{T}/{n}_{i}.png',str(px),*s.split(),'kerne=1','proben=%d'%(28 if px>500 else 20)]+(K[n][i].split() if n in K else ['phase=%.4f'%(i/ph)] if ph else [])))
def lauf(r):
    e=subprocess.run(r[2],capture_output=True,text=True); ok=e.returncode==0 and os.path.exists(r[2][3]); print('ok' if ok else 'FEHLER '+(e.stderr+e.stdout)[-300:],r[0],r[1],flush=True)
with ThreadPoolExecutor(3) as X: list(X.map(lauf,R))
from PIL import Image,ImageChops
for n,(m,px,s,ph,g) in J.items():
    if nur and not re.search(nur,n): continue
    B=[Image.open(f'{T}/{n}_{i}.png').convert('RGBA') for i in range(max(1,ph))]; w,h=B[0].size
    if 'schatten=0' not in s:   # Schatten läuft am Rand weich aus
        r=Image.new('L',(w,h),255); e=int(w*.12); [r.paste(int(255*k/e),(w-k-1,0,w-k,h)) for k in range(e)]; [r.paste(int(255*k/(e*.6)),(k,0,k+1,h)) for k in range(int(e*.6))]
        for b in B: b.putalpha(ImageChops.multiply(b.getchannel('A'),r))
    o=Image.new('RGBA',(w*len(B),h)); [o.paste(b,(i*w,0)) for i,b in enumerate(B)]; o.save(f'{Z}/f_{n}.webp',quality=g,method=6,alpha_quality=80); print(n,o.size,os.path.getsize(f'{Z}/f_{n}.webp')//1024,'KB',flush=True)
