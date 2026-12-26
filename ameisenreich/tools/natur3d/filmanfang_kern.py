# Kern für filmanfang.py: Volk vervielfältigen, Biene mit Gelenken, Bewegung vorrechnen, Teilchen, abgetrennte Glieder, Kamera, Zeitlupe, Rechnen
import sys,os
OPT=dict(a.split('=') for a in sys.argv[2:] if '=' in a); AUS=sys.argv[1]; os.makedirs(AUS,exist_ok=True)
__file__=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gelenk.py'); exec(open(__file__).read())
FPS=int(OPT.get('fps',24)); t0=time.time(); P3=math.pi; H2=P3/2; DT=1/90
exec(open(HIER+'/filmanfang_ort.py').read())
def zw_(t,*L): return 1 if any(a<=t<b for a,b in L) else 0
def bogen_(t,a,b,h): u=(t-a)/(b-a); return 4*h*u*(1-u) if 0<u<1 else 0
def dreher(t,a,b,w): u=max(0,min(1,(t-a)/(b-a))); u=u*u*(3-2*u); return w*u if u<1 else 0
def weich(t,a,b): u=max(0,min(1,(t-a)/(b-a))); return u*u*(3-2*u)
def puls(t,z,auf,schlag,nach,v=.36,n=.55): return bahn([(z-v-.16,0),(z-v*.5,auf),(z,schlag),(z+.09,nach),(z+.09+n,0)],t)
def dreh2(v,g): return V((v[0]*C(g)-v[1]*S(g),v[0]*S(g)+v[1]*C(g),v[2]))
def leer(n): e=bpy.data.objects.new(n,None); sc.collection.objects.link(e); e.rotation_mode='QUATERNION'; return e
def misch(A,B,f): p,q,_=A.decompose(); r,s,_=B.decompose(); return p.lerp(r,f),q.slerp(s,f)
def klon(F):   # weiteres Tier derselben Art: gleiche Netze, eigene Gelenke
    G=dict(F); G['kn']={k:leer('kl_'+k) for k in F['kn']}; G['obj']=[]
    for k,b in F['obj']: q=bpy.data.objects.new(b.name,b.data); sc.collection.objects.link(q); q.parent=G['kn'][k]; q.visible_shadow=b.visible_shadow; G['obj'].append((k,q))
    return G
VOLK={}
def tier(art):   # erstes Tier wird gebaut, alle weiteren sind Klone
    if art not in VOLK: F=bienen_figur() if art=='k_biene' else figur(art,True); VOLK[art]=F; return F
    return klon(VOLK[art])
BTAILLE=V((-.42,0,1.16)); BSTICH=T_((-.42,0,1.16))@Ry(-.2)@V((-2.05,0,-.03)); BMIT=V((0,0,1.2))
def bienen_figur():
    global SO,FLUG,PH,KR,UM,bein,klinge,fuehler
    neu=(bein,klinge,fuehler); bein,klinge,fuehler=_bein,_klinge,_fuehler; alt=(SO,FLUG,PH,KR,UM); SO=True; FLUG=True; PH=0; KR=UM=False; vor=set(sc.objects); k_biene(); SO,FLUG,PH,KR,UM=alt; bein,klinge,fuehler=neu; F=dict(kn={k:leer('bi_'+k) for k in('B','H','FLl','FLr')},obj=[],tuch=[],art='k_biene',nyx=False,bein={},fu={})
    for b in [b for b in sc.objects if b not in vor and b.type=='MESH']:
        n=b.name.split('.')[0]; me=b.data
        if n in('hinten','haut','stachel'): k='H'
        elif n=='haare' and np.mean([v.co.x for v in me.vertices])<-.75 and np.mean([v.co.z for v in me.vertices])>.75: k='H'
        elif n in('fluegel','adern'): k='FLl' if np.mean([v.co.y for v in me.vertices])>0 else 'FLr'
        else: k='B'
        b.parent=F['kn'][k]; F['obj'].append((k,b))
    print('BIENE',sorted({(b.name.split('.')[0],k) for k,b in F['obj']}),flush=True); return F
def lavinia():
    global fenster,bein,klinge,fuehler,FLUG,PLAN
    vor_=set(sc.objects); neu=(bein,klinge,fuehler); bein,klinge,fuehler=_bein,_klinge,_fuehler; _fen=fenster; FLG=[]
    def fe2(h,*a): v_=set(sc.objects); _fen(h,*a); FLG.append((1 if h[1]>0 else -1,[o for o in sc.objects if o not in v_]))
    fenster=fe2; FLUG=False; k_lavinia(); fenster=_fen; bein,klinge,fuehler=neu; K={k:leer('lav_'+k) for k in('B','H','FLl','FLr')}; flo={o:('FLl' if e>0 else 'FLr') for e,L in FLG for o in L}; F=dict(kn=K,obj=[],tuch=[],art='k_lavinia',nyx=False)
    for o in [o for o in sc.objects if o not in vor_ and o not in K.values() and o.parent is None]:
        n_=o.name.split('.')[0]; k=flo.get(o) or ('H' if n_ in('platten','honig','lanze','hinten','haut','leib') else 'B'); o.parent=K[k]; F['obj'].append((k,o))
    return F
LTAILLE=V((-.36,0,1.2)); LSPITZE=LTAILLE+Matrix.Rotation(-1.0,3,'Y')@V((-3.05,0,0)); LMIT=V((0,0,1.2))
class Flieger:   # Biene oder Lavinia: lage(t) -> Ort, gier, nick, roll, beuge (Hinterleib), schlag (Flügel an/aus)
    def __init__(s,F,lage,gross=1,ph=0,takt=10.5): s.F,s.lage,s.g,s.ph,s.takt=F,lage,gross,ph,takt; s.lav=F['art']=='k_lavinia'; s.ta,s.sp=(LTAILLE,LSPITZE) if s.lav else (BTAILLE,BSTICH); s.pos=V((0,0,0))
    def schritt(s,t,dt=0):
        d=s.lage(t); p,g,n,r,be=d[:5]; sch=d[5] if len(d)>5 else 1; M=T_(p)@Rz(g)@Ry(-n)@Rx(r)@Matrix.Scale(s.g,4)@T_(-LMIT); X={'B':M,'H':M@um(s.ta,Ry(-be))}; s.pos=V(p)
        for e,k in((1,'FLl'),(-1,'FLr')): w=t*TAU*s.takt+s.ph; X[k]=M@um(V((0,e*.27,1.56)),Rx(e*(.12+.55*S(w)*sch-(1-sch)*.3))@Rz(-e*.18*S(w+1.2)*sch))
        return X
    def spitze(s,t): return s.schritt(t)['H']@s.sp
def ziele(lage,F,t,ziel,gross=1):   # Ort so, dass die Spitze genau ziel trifft (Lage sonst wie angegeben)
    f=Flieger(F,lambda q:(V((0,0,0)),*lage(q)),gross); return V(ziel)-f.spitze(t)
class Mitspieler:   # Läufer mit eigener Größe
    def __init__(s,F,regie,gross=1):
        s.F,s.g=F,gross; g=gross
        def r(t):
            d=regie(t); d=dict(d); d['x']/=g; d['y']/=g; d['z']=d.get('z',0)/g; d['hand']={k:(tuple(c/g for c in p),w) for k,(p,w) in d.get('hand',{}).items()}; return d
        s.L=Laeufer(F,r)
    def schritt(s,t,dt):
        X=s.L.schritt(t,dt); s.pos=s.L.pos*s.g; M=Matrix.Scale(s.g,4); return {k:(M@v if k!='tuch' else v) for k,v in X.items()}
# ---------- Handlung: Figuren einmal ganz durchrechnen, gespeichert wird die volle Bahn
FIGUREN=[]   # (Figur, Spieler, Name)
AB=[]        # abgetrennte Teile: dict(fig,namen,...)
SICHT=[]     # (Objekte, Funktion t -> sichtbar)
def dazu(F,spieler,name): FIGUREN.append((F,spieler,name)); return len(FIGUREN)-1
def rechne(dauer,vorlauf=.8,nur=None):   # -> LAGER[figur][schritt]
    n=int(dauer/DT)+4; out=[]
    for i,(F,s,_) in enumerate(FIGUREN):
        if nur is not None and i not in nur: out.append(LAGER[i] if i<len(LAGER) else None); continue
        L=[]
        if vorlauf and isinstance(s,Mitspieler):
            for q in range(int(vorlauf/DT)): s.schritt(-vorlauf+q*DT,DT)
        for q in range(n): L.append(s.schritt(q*DT,DT))
        out.append(L)
    return out
LAGER=[]
def bei(i,t): return LAGER[i][max(0,min(len(LAGER[i])-1,int(round(t/DT))))]
def abstand(p,a,b): d=b-a; u=max(0,min(1,(p-a).dot(d)/max(1e-9,d.length_squared))); return (p-a-d*u).length
def trennen(i,t,namen,mitte,stoss,achse,tempo): m=bei(i,t)[namen[0]]@V(mitte); AB.append(dict(lm=V(mitte),i=i,t=t,namen=namen,M={n:bei(i,t)[n].copy() for n in namen},m=m,v=V(stoss),a=V(achse).normalized(),w=tempo)); return m
def flug(d,n,t,b=.10):
    s=t-d['t']; p=d['m']+d['v']*s+V((0,0,-4.9*s*s)); w=d['w']*s
    if p.z<b: c=d['v'].z; s1=(c+math.sqrt(c*c+19.6*max(0,d['m'].z-b)))/9.8; r=s-s1; vh=1.7; p=d['m']+d['v']*s1+V((d['v'].x,d['v'].y,0))*.32*(1-math.exp(-3*r)); p.z=b+max(0,vh*r-4.9*r*r); w=d['w']*(s1+.18*(1-math.exp(-4*r)))
    return T_(p)@Matrix.Rotation(w,4,d['a'])@T_(-d['m'])@d['M'][n]
def teil(d,t): return flug(d,d['namen'][0],t)@d['lm']   # Mitte eines fliegenden Gliedes
# ---------- Teilchen
TEILCH=[]; FARB=dict(funke=('#ffd890',26),glut=('#ff8a2a',14),saft=('#ff5a12',3.2),blau=('#5a7cff',2.6),erde=('#2a1a14',0),asche=('#ff9a4a',9),brocken=('#3a2418',0),holz=('#2a140c',0),pollen=('#ffe9a0',3.2),schnee=('#e6eeff',.35),harz=('#ffae38',5),blatt=('#6a4a1c',0),gruen=('#7fae3a',0))
def spritz(t,p,n,v,art,streu=1.0,leben=(.35,.9),gr=(.012,.03)):
    for _ in range(int(n)): d=V((RZ.gauss(0,1),RZ.gauss(0,1),RZ.gauss(.35,1))).normalized()*RZ.uniform(.3,1)*streu; TEILCH.append(dict(t=t,p=V(p),v=V(v)+d,l=RZ.uniform(*leben),g=RZ.uniform(*gr),a=art,ph=RZ.uniform(0,9)))
def brocken(t,p,n,v,streu,gr,a='brocken'):
    for _ in range(int(n)): w=RZ.uniform(0,TAU); q=RZ.uniform(.3,1)*streu; TEILCH.append(dict(t=t+RZ.uniform(0,.03),p=V(p)+V((C(w)*.2,S(w)*.2,0)),v=V(v)+V((C(w)*q,S(w)*q,RZ.uniform(.5,1.3)*streu)),l=99,g=RZ.uniform(*gr),a=a,ph=RZ.uniform(0,9)))
def wucht(t,p,k):
    spritz(t,p,60*k,(0,0,.6),'funke',6.5*k**.5,(.18,.5),(.008,.02)); spritz(t,p,28*k,(0,0,1.2),'glut',4.2,(.4,1.1),(.012,.036))
    for _ in range(int(40*k)): w=RZ.uniform(0,TAU); q=RZ.uniform(2,4)*k**.5; TEILCH.append(dict(t=t+.01,p=V((p[0]+C(w)*.4,p[1]+S(w)*.4,.05)),v=V((C(w)*q,S(w)*q,RZ.uniform(.3,1.3))),l=RZ.uniform(.4,.85),g=RZ.uniform(.015,.06),a='erde',ph=0))
def schweben(art,n,mitte,raum,v,gr,wank=.2,takt=1.2,ab=-99):   # Staub, Schnee, Laub, Glut in der Luft: läuft im Kreis durch den Raum
    for _ in range(n): TEILCH.append(dict(schwebt=1,t=ab,p=V([RZ.uniform(0,1)*q for q in raum]),m=V(mitte)-V(raum)*.5,raum=V(raum),v=V([RZ.uniform(.6,1.4)*q for q in v]),l=9999,g=RZ.uniform(*gr),a=art,ph=RZ.uniform(0,9),wank=wank*RZ.uniform(.6,1.4),takt=takt*RZ.uniform(.7,1.3)))
WEG_=(V((0,0,-60)),Quaternion(),(.001,)*3)
def teilchen(d,t):
    s=t-d['t']
    if d.get('schwebt'):
        if s<0: return WEG_
        q=d['p']+d['v']*(t+30); r=d['raum']; p=d['m']+V((q.x%r.x,q.y%r.y,q.z%r.z)); w=d['takt']*t+d['ph']; p.x+=d['wank']*S(w*1.4); p.y+=d['wank']*.8*S(w*1.1+d['ph']); g=d['g']
        if d['a'] in('blatt','gruen'): return p,Quaternion((S(d['ph']),C(d['ph']),.3),w*2)@Quaternion((1,0,0),.9*S(w*2.6)),(g,g,g)
        return p,Quaternion(),(g,)*3
    if d['a'] in('brocken','holz'):
        if s<0: return WEG_
        tl=(d['v'].z+math.sqrt(max(0,d['v'].z**2+19*d['p'].z)))/9.5; e=min(s,tl); r=d['g']; p=d['p']+d['v']*e; p.z=max(r*.35,d['p'].z+d['v'].z*e-4.75*e*e); return p,Quaternion((S(d['ph']),C(d['ph']*2),S(d['ph']*3)+.1),d['ph']+e*9),((r*3.2,r*.6,r*.5) if d['a']=='holz' else (r*1.25,r,r*.8))
    if s<0 or s>d['l']: return WEG_
    leicht=d['a'] in('funke','glut','pollen'); lu=1.8 if leicht else .6; g=0 if d['a']=='pollen' else 3.2 if d['a']=='glut' else 5.5; e=(1-math.exp(-lu*s))/lu; p=d['p']+d['v']*e+V((0,0,-g*s*s*.5)); v=d['v']*math.exp(-lu*s)+V((0,0,-g*s))
    if p.z<.015: p.z=.015; v*=.1
    r=d['g']*(1-(s/d['l'])**2)+.0005; la=1+min(6,v.length*(.9 if d['a']=='funke' else .30 if d['a'] not in('erde','pollen') else 0)); return p,(v.to_track_quat('X','Z') if v.length>.01 else Quaternion()),(r*la,r,r)
VOR={}
def vorrat(a):
    if a in VOR: return VOR[a]
    c,st=FARB[a]; m=glueh(stoff('t_'+a,.5,0,bump=0,fleck=0),c,st) if st else stoff('t_'+a,.8,0,bump=0,fleck=.2); n=Netz(m)
    if a in('blatt','gruen'): _bl(n,[(-1+2*i/6,0,.12*S(i/6*3.1)) for i in range(7)],lambda t:.42*S(min(1,t*.92+.06)*3.1)**.8+.01,lambda t,e:mi(hx(c),hx('#c07a24' if a=='blatt' else '#c4d860'),abs(e)*.6),.25,(0,1,0),4)
    else: _ku(n,(0,0,0),1,hx(c),.25 if a in('erde','brocken') else 0,2,8)
    b=_fe(n,'t_'+a); b.hide_render=True; VOR[a]=b.data; return b.data
# ---------- Kamera
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=400; c.dof.use_dof=True; c.dof.aperture_fstop=float(OPT.get('blende',2.0))
BEBEN=[]     # (Handlungszeit, Stärke, Abklingen)
def beben(t): return sum(a*math.exp(-(t-z)*k) for z,a,k in BEBEN if t>=z)
MITTE={}     # Punkte je Figur, von denen die Kamera Abstand hält: art -> [(Knochen, Punkt, Abstand)]
def huelle(i,t):
    F,s,_=FIGUREN[i]; X=bei(i,t); g=s.g
    if F['art'] in('k_biene','k_lavinia'): return [(X['B']@V((.2,0,1.3)),1.9*g),(X['H']@V((-1.2,0,.9)),1.8*g)]
    if F['nyx']: return [(X['B']@V((.2,0,1.2)),2.3*g),(X['H']@V((-1.4,0,1.6)),2.4*g)]
    return [(X['B']@V((.5,0,1.4)),2.1*g),(X['H']@V((-1.5,0,1.1)),2.1*g)]
def baue_kamera(schnitte,dauer,zeit,fest=[],schutz=1):
    """schnitte: Liste dict(von=Filmzeit, k=[(Filmzeit ab Schnitt, Ort, Ziel, Brennweite)], r=[(Zeit, Schräge)], folgt=None|Funktion(t)->Verschiebung, schutz=1). fest: [(x,y,Abstand)]"""
    RATE=60; TAB=[]
    for q,e in enumerate(schnitte):
        bis=schnitte[q+1]['von'] if q+1<len(schnitte) else dauer; n=int((bis-e['von'])*RATE)+3; A=[]
        for i in range(n):
            s=i/RATE; t=zeit(e['von']+s); p=bahn([(a[0],a[1]) for a in e['k']],s); z=bahn([(a[0],a[2]) for a in e['k']],s); br=bahn([(a[0],a[3]) for a in e['k']],s); f=e.get('folgt'); f=f(t) if f else V((0,0,0)); p=p+f; z=z+f
            if e.get('schutz',schutz):
                for _ in range(3):
                    for j in range(len(FIGUREN)):
                        if FIGUREN[j][2] in e.get('ohne',()): continue
                        for o_,m in huelle(j,t):
                            d=p-o_
                            if d.length<m: d.z=max(-.1,d.z*.4); p=p+d.normalized()*(m-(p-o_).length)
                    for x_,y_,m in fest:
                        d=V((p.x-x_,p.y-y_,0))
                        if d.length<m: p=p+d.normalized()*(m-d.length)
            p.z=max(e.get('boden',.35),p.z); A.append((*p,*z,br))
        A=np.array(A); g=np.exp(-.5*(np.arange(-12,13)/5)**2); g/=g.sum()
        for k_ in range(7): A[:,k_]=np.convolve(np.pad(A[:,k_],12,mode='edge'),g,'valid')
        TAB.append(A)
    def kamera(s,t):
        q=max(i for i,e in enumerate(schnitte) if e['von']<=s+1e-6); e=schnitte[q]; A=TAB[q]; x=max(0,min(len(A)-1.001,(s-e['von'])*RATE)); i=int(x); k=A[i]*(1-x+i)+A[i+1]*(x-i); p,z=V(k[:3]),V(k[3:6]); w=beben(t); h=.010
        p=p+V((h*S(s*2.1)+w*S(t*61),h*S(s*1.7+1),h*S(s*2.6+2)+w*S(t*73+1))); z=z+V((w*.5*S(t*67),0,h*S(s*2.3)+w*.6*S(t*59))); return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),bahn(e.get('r',[(0,0)]),s-e['von'])),k[6],e.get('scharf',lambda t,p,z:(z-p).length)(t,p,z),q
    return kamera
def zeitlupe(dauer_t,tempo):   # Filmzeit <-> Handlungszeit
    ZT=[0.]; d=1/480
    while ZT[-1]<dauer_t and len(ZT)<40000: ZT.append(ZT[-1]+d*max(.02,tempo(ZT[-1])))
    ZT=np.array(ZT); return len(ZT)*d,(lambda s:float(np.interp(s/d,np.arange(len(ZT)),ZT))),(lambda t:float(np.searchsorted(ZT,t))*d)
# ---------- Rechnen
def rechnen(name,dauer,zeit,kamera,je_bild=lambda t,s,kp,kq,q:None,pruefe=()):
    from bpy_extras import anim_utils
    N=int(round(dauer*FPS)); print('SZENE',name,'Dauer',round(dauer,2),'Bilder',N,'Teilchen',len(TEILCH),'Figuren',len(FIGUREN),round(time.time()-t0,1),flush=True)
    # Wer ist im Bild, wie nah kommt die Kamera
    weg={}; nah=(9,'')
    for i in range(0,N,3):
        s=i/FPS; t=zeit(s); p,q,br,_,sn=kamera(s,t); Q=q.inverted()
        for j in range(len(FIGUREN)):
            for o_,m in huelle(j,t):
                if (p-o_).length/m*2<nah[0]: nah=((p-o_).length/m*2,FIGUREN[j][2]+' %.2f'%s)
            if FIGUREN[j][2] in pruefe:
                v=Q@(huelle(j,t)[0][0]-p)
                if not(v.z<-.3 and abs(v.x/-v.z)<18/br and abs(v.y/-v.z)<18/br*590/1280): weg.setdefault((sn,FIGUREN[j][2]),[]).append(round(s,1))
    print('KAMERA kleinster Abstand (2 = Hülle)',round(nah[0],2),nah[1],'| nicht im Bild (Schnitt, Figur):',{k:(v[0],v[-1],len(v)) for k,v in weg.items()},flush=True)
    if 'mess' in OPT: sys.exit()
    LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(int(OPT.get('von',0)),min(N,int(OPT.get('bis',9999))),int(OPT.get('schritt',1)))); LISTE=[i for i in LISTE if i<N and not os.path.exists(os.path.join(AUS,'%04d.png'%i))]
    if not LISTE: print('schon fertig'); sys.exit()
    spur={}
    def merk(b,f,p,q,g=None):
        l=spur.setdefault(b,[[],[],[],[]]); q=-q if l[2] and q.dot(l[2][-1])<0 else q; l[0].append(f); l[1].append(p); l[2].append(q); l[3].append(g)
    T1,T2=zeit(max(0,LISTE[0]/FPS-.05)),zeit(LISTE[-1]/FPS+.05); AKT=[d for d in TEILCH if d.get('schwebt') or (d['t']<=T2 and d['t']+d['l']>=T1)]
    for d in AKT: b_=bpy.data.objects.new('t',vorrat(d['a'])); sc.collection.objects.link(b_); b_.rotation_mode='QUATERNION'; b_.visible_shadow=False; b_.visible_diffuse=False; d['b']=b_
    weg_n=[{} for _ in FIGUREN]
    for a in AB:
        for n in a['namen']: weg_n[a['i']][n]=a
    for i in LISTE:
        f=5+i*3; s0=i/FPS; sq=kamera(s0,zeit(s0))[4]
        for h in(-1,0,1):
            s=max(0,s0+h*.5/FPS); t=zeit(s); x=min(t/DT,len(LAGER[0])-1.001) if LAGER else 0; j=int(x); u=x-j
            for q,(F,_,_) in enumerate(FIGUREN):
                A,B_=LAGER[q][j],LAGER[q][j+1]
                for k,b in F['kn'].items():
                    a=weg_n[q].get(k)
                    if a and t>=a['t']: M=flug(a,k,t); p,r,_=M.decompose()
                    else: p,r=misch(A[k],B_[k],u)
                    merk(b,f+h,p,r)
            p,q,br,ab_,sn=kamera(s,t)
            if sn!=sq: p,q,br,ab_,sn=kamera(s0,zeit(s0))   # am Schnitt nicht verwischen
            merk(KAM,f+h,p,q)
            for d in AKT:
                if d.get('schwebt') or h==0 or -.1<t-d['t']<min(d['l'],4)+.1: merk(d['b'],f+h,*teilchen(d,t))
    for F,s_,_ in FIGUREN:
        for b in F['kn'].values(): b.scale=(s_.g,)*3
    for b,s in spur.items():
        ac=bpy.data.actions.new('a'); ad=b.animation_data_create(); sl=ac.slots.new('OBJECT',b.name); ad.action=ac; ad.action_slot=sl; cb=anim_utils.action_ensure_channelbag_for_slot(ac,sl)
        for pfad,W,n in(('location',s[1],3),('rotation_quaternion',s[2],4),('scale',s[3],3)):
            if W[0] is None: continue
            for a in range(n): fc=cb.fcurves.new(pfad,index=a); fc.keyframe_points.add(len(W)); co=np.empty(len(W)*2); co[0::2]=s[0]; co[1::2]=[w_[a] for w_ in W]; fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.ones(len(W),np.int32)); fc.update()
    r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',2)); r.use_persistent_data=True; r.use_motion_blur=OPT.get('unscharf','1')=='1'; r.motion_blur_shutter=.45
    cy=sc.cycles; cy.samples=int(OPT.get('proben',8)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.06; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transparent_max_bounces=14; cy.transmission_bounces=1; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
    sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'; print('bereit',round(time.time()-t0,1),flush=True)
    for i in LISTE:
        s=i/FPS; t=zeit(s); t1=time.time(); sc.frame_set(5+i*3); x=min(t/DT,len(LAGER[0])-1.001) if LAGER else 0; j=int(x); u=x-j
        for q,(F,_,_) in enumerate(FIGUREN):
            if F['tuch']: tuch_setzen(F,LAGER[q][j]['tuch']*(1-u)+LAGER[q][j+1]['tuch']*u,t,LAGER[q][j]['B'].inverted()@LAGER[q][j]['H'])
        kp,kq,br,ab_,sn=kamera(s,t); c.lens=br; c.dof.focus_distance=max(.5,ab_); feuer_setzen(t); rauch_setzen(t)
        for O_,f_ in SICHT:
            v=not f_(t,sn)
            for o_ in O_: o_.hide_render=v
        je_bild(t,s,kp,kq,sn); r.filepath=os.path.join(AUS,'%04d.png'%i); bpy.ops.render.render(write_still=True); print('BILD',i,round(s,2),round(time.time()-t1,1),flush=True)
def zeigen(i): return [b for _,b in FIGUREN[i][0]['obj']]
