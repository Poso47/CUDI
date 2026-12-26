# Filmszene: Zweikampf Karmina gegen Nyxara, jedes Bild gerechnet.  <blender-python> filmduell.py <Ordner> [von=0 bis=9999 schritt=1 proben=12 breite=960 kerne=4]
import sys,os
OPT=dict(a.split('=') for a in sys.argv[2:]); AUS=sys.argv[1]; os.makedirs(AUS,exist_ok=True)
__file__=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gelenk.py'); exec(open(__file__).read())
FPS=24; t0=time.time(); KA=figur('k_karmina'); [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',1.3) for m in bpy.data.materials if m.name.startswith('saumglut')]; NY=figur('k_nyxara'); HEER=[]
# ---------- Regie (Sekunden der Handlung)
SCHNITT=4.62; FUEHL=4.80; P=math.pi
def regie_k(t):
    x=bahn([(0,-4.7),(1.0,-4.25),(1.9,-3.85),(2.2,-4.05),(2.5,-3.3),(2.85,-1.95),(3.12,-1.42),(3.5,-1.18),(4.1,-.95),(4.5,-1.0),(4.75,-1.3),(5.1,-2.3),(5.5,-2.95),(6.0,-3.1),(7.4,-3.05)],t)
    y=bahn([(0,.35),(1.2,.1),(2.2,0),(3.2,0),(4.5,.0),(5.3,.28),(7.4,.3)],t)
    nick=bahn([(0,.0),(.5,.04),(.95,.20),(1.5,.16),(1.95,-.02),(2.2,-.13),(2.6,.02),(2.95,.34),(3.2,.46),(3.6,.38),(4.1,.5),(4.5,.46),(4.75,.62),(5.1,.30),(5.45,-.16),(5.8,-.05),(6.3,-.1),(6.8,.06),(7.4,.08)],t)
    roll=bahn([(0,0),(3.1,0),(3.5,.06),(4.0,-.07),(4.5,0),(4.8,.16),(5.4,.20),(5.9,.13),(7.4,.11)],t)
    z=bahn([(0,0),(1.95,0),(2.2,-.17),(2.5,.0),(2.85,.16),(3.15,.12),(3.6,.02),(4.5,.08),(4.85,.22),(5.15,.10),(5.45,-.30),(5.8,-.16),(6.4,-.24),(7.4,-.15)],t)
    kopf=(bahn([(0,-.05),(.55,-.18),(.95,.30),(1.55,.25),(1.95,-.12),(2.6,-.05),(3.05,.15),(3.3,-.25),(3.7,-.05),(4.1,-.22),(4.5,.1),(4.75,.55),(5.2,.2),(5.5,-.30),(6.1,-.35),(6.7,.10),(7.4,.16)],t),bahn([(0,.12),(.9,-.1),(1.9,0),(3.15,.0),(3.4,.20),(3.65,-.22),(3.9,.18),(4.2,-.12),(4.55,.05),(4.8,.45),(5.3,.2),(6.0,-.15),(6.8,.05),(7.4,0)],t))
    kief=bahn([(0,.25),(.5,.15),(.85,1.0),(1.55,.9),(1.9,.35),(2.4,.6),(3.0,1.05),(3.14,.95),(3.24,.12),(3.6,.25),(4.1,.1),(4.6,.35),(4.8,1.1),(5.3,.8),(5.8,.3),(6.4,.4),(6.8,1.0),(7.4,.9)],t)
    leib=(bahn([(0,.05),(1.0,-.12),(2.2,.16),(2.9,-.18),(3.4,-.28),(4.4,-.2),(4.8,-.42),(5.4,.2),(6.1,.02),(7.4,.05)],t),bahn([(0,.1),(1.2,-.12),(2.4,.08),(3.4,-.12),(4.3,.12),(4.9,-.3),(5.6,.16),(7.4,0)],t))
    w=bahn([(0,0),(2.62,0),(2.9,1),(4.95,1),(5.35,0),(7.4,0)],t); X=lambda dx,dy,dz:(x+dx,y+dy,dz); R_=S(t*7)*.06
    hand={'0r':(X(*bahn([(2.6,(1.4,-.8,.4)),(2.95,(1.75,-1.0,2.35)),(3.2,(2.05,-.75,1.85)),(3.6,(1.95,-.85,2.05+R_)),(4.1,(2.05,-.7,1.75)),(4.4,(2.25,-.95,2.35)),(4.64,(2.45,-1.0,2.3)),(4.9,(1.3,-1.1,2.5)),(5.3,(1.4,-.8,.2))],t)),w),
          '0l':(X(*bahn([(2.6,(1.4,.8,.4)),(3.0,(1.7,1.0,2.15)),(3.2,(2.0,.85,1.6)),(3.7,(1.95,.75,1.95-R_)),(4.2,(2.05,.9,1.6)),(4.6,(1.7,1.0,2.4)),(5.0,(1.2,1.15,2.2)),(5.4,(1.5,.8,.1))],t)),w)}
    if t<1.9 and t>.5: q=bahn([(.5,0),(.85,1),(1.35,1),(1.7,0)],t); hand={'0r':((x+1.5,y-1.05,1.0+.12*S(t*11)),q)}
    return dict(x=x,y=y,z=z,nick=nick,roll=roll,gier=bahn([(0,-.10),(1.2,.05),(2.4,0),(4.5,0),(5.0,.10),(5.6,-.08),(7.4,-.05)],t),kopf=kopf,kief=kief,leib=leib,hand=hand,fuhl=bahn([(0,0),(.9,.25),(1.9,-.25),(2.6,-.45),(3.2,.1),(4.6,0),(5.0,.4),(5.6,-.4),(6.8,.1),(7.4,.1)],t),luft=1 if 2.72<t<3.02 else 0)
ZIEL={'0l':[(4.62,(2.35,.85,1.9))],'0r':[(4.80,(2.45,-.35,2.75))]}   # Wege der Klingen, unten aus Karminas echter Haltung gerechnet
NXB=[(4.42,2.38),(4.60,1.86),(4.80,.36),(5.0,.42)]
def regie_n(t):
    x=bahn([(0,5.2),(1.1,4.7),(2.0,4.1),(2.45,4.15),(2.75,3.3),(3.05,2.12),(3.3,2.02),(3.7,2.25),(4.1,2.42),(4.42,2.38),(4.60,1.86),(4.80,.36),(5.0,.42),(5.4,.66),(6.2,.75),(6.9,.55),(7.4,.5)],t)
    y=bahn([(0,-.1),(1.5,.0),(4.4,.0),(4.62,.05),(4.80,-.28),(5.1,-.15),(5.5,.1),(7.4,.12)],t)
    nick=bahn([(0,.02),(.9,.05),(1.7,.16),(2.1,.05),(2.45,-.12),(2.7,.10),(3.0,.36),(3.2,.22),(3.7,.34),(4.1,.26),(4.38,.48),(4.62,.05),(4.85,.12),(5.4,.05),(6.2,.12),(6.9,.26),(7.4,.27)],t)
    z=bahn([(0,.05),(1.7,.12),(2.45,-.24),(2.72,.18),(2.9,.42),(3.1,.10),(3.6,.0),(4.38,.22),(4.62,-.10),(5.0,.02),(6.9,.18),(7.4,.18)],t)
    kief=bahn([(0,.1),(1.2,.2),(1.7,.9),(2.3,.4),(2.9,1.1),(3.2,.2),(3.6,.8),(4.0,.3),(4.4,1.0),(4.7,.2),(6.2,.3),(6.9,.9),(7.4,.8)],t)
    leib=(bahn([(0,.05),(1.7,.14),(2.45,-.12),(2.9,.24),(3.3,-.06),(4.38,.2),(4.65,-.16),(5.3,.05),(6.9,.2),(7.4,.2)],t),bahn([(0,.08),(1.3,-.08),(3.1,.06),(3.8,-.1),(4.5,.12),(5.4,-.05),(7.4,.03)],t))
    B=lambda dx,dy,dz:(x-dx,y-dy,dz); w=bahn([(0,0),(1.0,0),(1.45,1),(2.2,1),(5.6,1),(6.0,.9),(7.4,1)],t); s1=S(t*2.2)*.08
    # rechte Klinge liegt für die Kamera hinten (Nyxara schaut nach links), linke vorn
    l=B(*bahn([(1.0,(1.8,1.05,.2)),(1.5,(1.7,1.2,3.0)),(1.9,(1.95,1.05,2.75+s1)),(2.45,(1.35,1.15,2.5)),(2.85,(1.6,1.0,3.6)),(3.08,(2.25,.8,2.1)),(3.4,(2.05,.85,2.35)),(3.7,(2.15,.75,2.0)),(4.05,(2.0,.8,2.5)),(4.38,(.75,1.0,3.95)),(4.50,(1.25,.95,3.75)),*ZIEL['0l'],(4.9,(1.5,.9,.7)),(5.4,(1.75,1.0,1.7)),(6.2,(1.9,1.1,2.2)),(6.9,(1.7,1.1,3.3)),(7.4,(1.72,1.1,3.35))],t))
    r=B(*bahn([(1.0,(1.8,-1.05,.2)),(1.6,(1.9,-1.1,2.6)),(2.0,(1.7,-1.1,2.95-s1)),(2.45,(1.4,-1.1,2.3)),(2.9,(1.7,-1.0,3.4)),(3.12,(2.3,-.75,2.3)),(3.5,(2.0,-.85,2.0)),(4.0,(2.15,-.75,2.4)),(4.5,(1.6,-1.0,3.3)),(4.66,(1.3,-1.0,3.7)),*ZIEL['0r'],(5.0,(1.7,.5,1.3)),(5.4,(1.8,-.8,1.6)),(6.2,(1.8,-1.0,2.6)),(6.9,(1.95,-1.0,2.7)),(7.4,(1.95,-1.0,2.75))],t))
    return dict(x=x,y=y,z=z,nick=nick,roll=bahn([(0,0),(3.1,0),(3.6,-.05),(4.38,.10),(4.65,-.12),(5.3,0),(7.4,0)],t),gier=P+bahn([(0,.08),(1.5,-.05),(3.0,0),(4.38,.16),(4.65,-.18),(5.2,0),(7.4,.02)],t),kopf=(0,0),kief=kief,leib=leib,hand={'0l':(l,w),'0r':(r,w)},luft=1 if 2.62<t<3.0 else 0)
# ---------- Einstellungen: Dauer im Film, Handlung (Filmzeit -> Handlungszeit), Kamera (Filmzeit, Ort, Ziel, Brennweite)
EIN=[
 dict(d=1.5,t=[(0,.0),(1.5,1.0)],k=[(0,(-7.2,-8.6,1.0),(-.9,0,1.7),27),(1.5,(-4.4,-8.4,.8),(-.7,0,1.6),28)]),
 dict(d=1.7,t=[(0,.5),(1.7,1.85)],k=[(0,(-.7,-4.6,.62),(-3.9,0,1.55),30),(.8,(-.9,-4.3,.55),(-3.7,0,1.75),30),(1.7,(-.8,-4.0,.55),(-3.3,0,1.6),30)]),
 dict(d=1.15,t=[(0,1.2),(1.15,2.25)],k=[(0,(-.4,-3.6,.6),(4.2,0,1.95),30),(1.15,(.5,-3.3,.5),(4.0,0,2.05),31)]),
 dict(d=1.25,t=[(0,2.10),(1.25,3.18)],k=[(0,(-2.6,-7.6,.8),(-1.6,0,1.45),31),(.6,(-1.3,-7.4,.75),(-.5,0,1.55),31),(1.25,(-.1,-6.9,.8),(.2,0,1.75),31)]),
 dict(d=1.5,t=[(0,3.05),(.35,3.22),(1.5,4.32)],k=[(0,(2.6,-5.6,1.2),(.45,0,1.95),33),(.75,(1.6,-5.8,1.1),(.5,0,1.95),33),(1.5,(.5,-5.9,1.0),(.55,0,2.0),33)]),
 dict(d=2.5,t='schnitt',k=[(0,(-.3,-5.9,.9),(.4,-.2,2.0),32),(1.0,(-.8,-5.8,.8),(.15,-.3,1.95),32),(2.5,(-1.7,-5.9,.7),(-.5,-.3,1.75),31)]),
 dict(d=2.9,t=[(0,5.0),(.7,5.75),(2.9,7.35)],k=[(0,(-2.8,-7.2,.75),(-1.5,0,1.45),30),(.9,(-3.4,-7.2,.65),(-1.5,0,1.45),30),(2.9,(-4.9,-6.6,.5),(-1.1,0,1.7),31)])]
# ---------- Handlung vorrechnen: 120 Schritte je Sekunde
DT=1/120; NSIM=int(7.5/DT)+2; V0=Laeufer(KA,regie_k); WO={}
for i in range(int(4.95/DT)): X0=V0.schritt(i*DT,DT); WO[i]=(X0['T0r']@KA['bein']['0r']['g'],X0['A1r']@KA['fu']['r'][1])
def zielweg(teil,t,vor,durch,nach,ny=.05):   # Klinge kommt von oben, geht durch den Punkt und schwingt aus. Angaben als Abstand zum Treffpunkt
    L=[]
    for dt,o in((-.05,vor),(0,durch),(.06,nach)): p=WO[int((t+dt)/DT)][teil]+V(o); xn=bahn(NXB,t+dt); L.append((t+dt,(xn-p.x,ny-p.y,p.z)))
    return L
ZIEL['0l']=zielweg(0,SCHNITT,(.22,-.03,1.0),(-.30,.0,-.02),(.15,.05,-1.15)); ZIEL['0r']=zielweg(1,FUEHL,(.35,.75,.45),(-.13,-.12,.08),(.1,-.9,-.75),-.28)
LK,LN=Laeufer(KA,regie_k),Laeufer(NY,regie_n); ALT={}; KNAPP={'bein':(9,0),'fuhl':(9,0)}
def abstand(p,a,b): u=max(0,min(1,(p-a).dot(b-a)/(b-a).length_squared)); return (p-a-(b-a)*u).length
def klinge(X,k): b=NY['bein'][k]; return X['S'+k]@b['g'],X['S'+k]@b['f']
LAGER=[]; RS=random.Random(5); TEILCH=[]
def funken(t,p,n,v,art,streu=1.0,leben=(.35,.9),gr=(.012,.03)):
    for _ in range(n): d=V((RS.gauss(0,1),RS.gauss(0,1),RS.gauss(.35,1))).normalized()*RS.uniform(.3,1)*streu; TEILCH.append(dict(t=t,p=V(p),v=V(v)+d,l=RS.uniform(*leben),g=RS.uniform(*gr),a=art))
RZ=random.Random(77); TREFF={}   # eigener Würfel, damit Boden und Bäume in allen Einstellungen gleich bleiben
def spritz(t,p,n,v,art,streu,leben,gr):
    for _ in range(n): d=V((RZ.gauss(0,1),RZ.gauss(0,1),RZ.gauss(.35,1))).normalized()*RZ.uniform(.3,1)*streu; TEILCH.append(dict(t=t,p=V(p),v=V(v)+d,l=RZ.uniform(*leben),g=RZ.uniform(*gr),a=art))
STERNE=[]
def mehr(t,p,k):   # Wucht: Funkenstoß in alle Richtungen, Splitter, Staubwelle am Boden, Einschlagstern
    spritz(t,p,int(70*k),(0,-.4,.6),'funke',7.5*k**.5,(.18,.5),(.008,.02)); spritz(t,p,int(34*k),(0,-.6,1.2),'glut',4.6,(.4,1.1),(.012,.038)); STERNE.append((t,V(p),k))
    for a in range(int(60*k)): w=RZ.uniform(0,TAU); q=RZ.uniform(2.2,4.2)*k**.5; TEILCH.append(dict(t=t+.01,p=V((p.x+C(w)*.4,p.y+S(w)*.4,.05)),v=V((C(w)*q,S(w)*q,RZ.uniform(.3,1.3))),l=RZ.uniform(.4,.85),g=RZ.uniform(.015,.06),a='erde'))
def regie_s(n,x0,y0,g,gegen):   # Soldaten im Hintergrund: stürmen, beißen, weichen
    r=random.Random(n); ph=r.uniform(0,6); tk=r.uniform(.9,1.3)
    def f(t):
        q=(t+ph)*tk; stoss=max(0,S(q*2.6))**3; x=x0+C(g)*(.55*stoss+.35*S(q*.9))+.1*S(q*1.7); return dict(x=x,y=y0+.22*S(q*.7),gier=g+.25*S(q*1.1),nick=.10+.34*stoss+.05*S(q*4),z=.05+.12*stoss,kopf=(.3*stoss-.1,.35*S(q*2.1)),kief=.5+.5*S(q*5.2),leib=(-.2*stoss,.12*S(q*1.9)),hand={'0r':((x+C(g)*1.5,y0-.7,1.0+.9*max(0,S(q*2.6-.6))),min(1,2*max(0,S(q*2.6-.3)))),'0l':((x+C(g)*1.5,y0+.7,1.0+.9*max(0,S(q*2.6-1.2))),min(1,2*max(0,S(q*2.6-.9))))})
    return f
for i,(art,x0,y0,g) in enumerate([('k_ameise',-4.4,6.6,.1),('k_spinne',-.7,7.0,P-.1),('k_ameise',2.9,8.2,-.2),('k_spinne',7.0,7.8,P+.2),('k_ameise',-9.6,8.4,.2),('k_spinne',-6.0,9.0,P)]):
    F=figur(art,True); HEER.append((F,Laeufer(F,regie_s(i,x0,y0,g,None))))
ab={}   # abgetrennte Teile: Knochen -> (Zeit, Lage, Geschwindigkeit, Drehachse, Drehtempo, Mitte)
def trennen(t,X,Xv,namen,mitte,stoss,achse,tempo):
    m=X[namen[0]]@V(mitte)
    for n in namen: ab[n]=dict(t=t,M=X[n].copy(),m=m.copy(),v=V(stoss),a=V(achse).normalized(),w=tempo)
def flug(d,t):
    s=t-d['t']; p=d['m']+d['v']*s+V((0,0,-4.9*s*s)); w=d['w']*s; b=.14
    if p.z<b:   # aufschlagen, einmal hüpfen, liegen bleiben
        a,c=4.9,d['v'].z; s1=(c+math.sqrt(c*c+4*a*(d['m'].z-b)))/(2*a); r=s-s1; vh=2.1; p=d['m']+d['v']*s1+V((d['v'].x,d['v'].y,0))*.32*(1-math.exp(-3*r)); p.z=b+max(0,vh*r-4.9*r*r); w=d['w']*(s1+.18*(1-math.exp(-4*r)))
    return T_(p)@Matrix.Rotation(w,4,d['a'])@T_(-d['m'])@d['M']
gt=set()
for i in range(NSIM):
    t=i*DT; XK,XN=LK.schritt(t,DT),LN.schritt(t,DT)
    # Ein Teil fällt erst, wenn die Klinge das Gelenk wirklich berührt
    knie=XK['T0r']@KA['bein']['0r']['g']; glied=XK['A1r']@KA['fu']['r'][1]; jetzt=(knie.copy(),glied.copy(),*klinge(XN,'0l'),*klinge(XN,'0r')); alt=ALT.get('p',jetzt); ALT['p']=jetzt   # auch zwischen zwei Schritten prüfen
    zw=[[a.lerp(b,u/6) for a,b in zip(alt,jetzt)] for u in range(7)]; dk=min(abstand(z[0],z[2],z[3]) for z in zw); df=min(abstand(z[1],z[4],z[5]) for z in zw)
    if 'spur' in OPT and 4.7<t<4.9: print('SPUR %.3f'%t,'%.3f'%df,*[tuple(round(q,2) for q in v) for v in(glied,*klinge(XN,'0r'))],'Ziel',tuple(round(q,2) for q in bahn(ZIEL['0r'],t)),flush=True)
    if 4.4<t<4.72 and dk<KNAPP['bein'][0]: KNAPP['bein']=(dk,t)
    if 4.6<t<4.92 and df<KNAPP['fuhl'][0]: KNAPP['fuhl']=(df,t)
    if 4.5<t<4.72 and dk<.13 and 'S0r' not in gt:
        gt.add('S0r'); SCHNITT=t; TREFF['bein']=knie.copy(); trennen(t,XK,None,['S0r','F0r'],KA['bein']['0r']['g'],(.25,-2.9,3.3),(.25,1,.35),8.5); funken(t,knie,46,(-.6,-.8,1.6),'glut',3.4,(.35,.9),(.007,.02)); funken(t,knie,34,(-.4,-.6,1.4),'saft',2.6,(.7,1.3),(.010,.030)); mehr(t,knie,1.)
    if 4.7<t<4.95 and df<.13 and 'A2r' not in gt:
        gt.add('A2r'); FUEHL=t; TREFF['fuhl']=glied.copy(); f=KA['fu']['r']; trennen(t,XK,None,['A2r','A3r'],f[1],(.5,-1.7,2.9),(.2,1,.5),-8); funken(t,glied,26,(-.8,-.3,1.4),'glut',1.9); mehr(t,glied,.55)
    if 'S0r' in gt and i%5==0 and t<7.2: funken(t,knie,2 if t<5.4 else 1,(0,-.2,.2),'saft',.5,(.5,.9),(.014,.032))
    for a,b_ in((3.10,60),(3.45,18),(3.72,22),(4.05,20)):
        if t>=a and a not in gt: gt.add(a); p=(XK['Kr']@V((1.76,-.3,.7))+XN['S0l']@NY['bein']['0l']['f'])*.5; mehr(t,p,.8 if b_>50 else .35); TREFF[a]=p.copy(); funken(t,p,b_,(0,-.8,1.2),'funke',3.4 if b_>50 else 2.4,(.25,.6),(.008,.02))
    if t>=5.42 and 'staub' not in gt: gt.add('staub'); funken(t,(-1.6,-.5,.1),40,(-.8,-.2,.7),'erde',1.5,(.5,.9),(.02,.055))
    if t>=3.02 and 'st2' not in gt: gt.add('st2'); funken(t,(-1.6,-.4,.1),30,(-.6,0,.8),'erde',1.5,(.5,.9),(.02,.05)); funken(t,(2.3,-.5,.1),30,(.6,0,.8),'erde',1.5,(.5,.9),(.02,.05))
    if 2.2<t<2.75 and i%4==0: funken(t,(LK.pos.x-1.2,RS.uniform(-1,.8),.05),2,(-1.6,0,1.1),'erde',.9,(.4,.7),(.015,.04))
    for n,d in ab.items(): XK[n]=flug(d,t)
    if 'S0r' in ab and i%3==0 and t-SCHNITT<.75: spritz(t,XK['S0r']@KA['bein']['0r']['g'],2,(0,0,0),'glut',.5,(.25,.55),(.008,.02))   # Glut zieht dem Bein hinterher
    HL=[L.schritt(t,DT) for _,L in HEER]
    LAGER.append(({k:(v.copy() if k!='tuch' else v) for k,v in XK.items()},{k:(v.copy() if k!='tuch' else v) for k,v in XN.items()},*[{k:v.copy() for k,v in h.items() if k!='tuch'} for h in HL]))
print('TREFFER Knie %.3f bei %.3f, Fühler %.3f bei %.3f'%(*KNAPP['bein'],*KNAPP['fuhl']),flush=True); assert 'S0r' in gt and 'A2r' in gt,'Klinge verfehlt'
if 'mess' in OPT:
    for t in [float(v) for v in OPT['mess'].split(',')]:
        A=LAGER[int(t/DT)]; b=KA['bein']['0r']; f=KA['fu']['r']; r3=lambda v:tuple(round(q,2) for q in v)
        print('t',t,'Bein',r3(A[0]['T0r']@b['h']),r3(A[0]['T0r']@b['g']),r3(A[0]['S0r']@b['f']),'Fühler',r3(A[0]['A1r']@f[0]),r3(A[0]['A1r']@f[1]))
        for k in('0l','0r'): n=NY['bein'][k]; print('   Klinge',k,r3(A[1]['T'+k]@n['h']),r3(A[1]['S'+k]@n['g']),r3(A[1]['S'+k]@n['f']),'Länge',round((n['g']-n['h']).length,2),round((n['f']-n['g']).length,2))
    sys.exit()
print('handlung',round(time.time()-t0,1),'s, Teilchen',len(TEILCH),flush=True)
def lage(t):
    q=max(0,min(NSIM-2,t/DT)); i=int(q); return i,q-i
def misch(A,B,f):
    a,b=A.decompose(),B.decompose(); return a[0].lerp(b[0],f),a[1].slerp(b[1],f)
# Klingenhieb: helle Sichel auf dem echten Weg der Klinge
HIEB=[]
for k_,a,b_ in(('0l',SCHNITT-.10,SCHNITT+.05),('0r',FUEHL-.09,FUEHL+.07)):
    m=glueh(stoff('hieb',.5,0,bump=0,fleck=0),'#a8d8ff',5); n=Netz(m); bb=NY['bein'][k_]; M_=int((b_-a)/DT)-1
    q=[LAGER[int((a+(b_-a)*i/M_)/DT)][1]['S'+k_]@bb['f'] for i in range(M_+1)]; _ro(n,q,lambda u:.003+.05*S(min(1,u*1.02)*math.pi)**1.3,(1,1,1),12)
    o_=_fe(n,'hieb'); o_.visible_shadow=False; HIEB.append((o_,m,b_))
# Stumpf am Körper, erst nach dem Schnitt sichtbar
FIGT=[]
def sonder(name,m,bau):
    n=Netz(m); bau(n); b=_fe(n,name); return b
glm=glueh(stoff('wunde',.4,.2,bump=.3),'#ff6a1a',2.4); b=KA['bein']['0r']; pzm=risse(chitin('stumpfp',rau=.45),'#ff8a1e',2.6,.024,5,.8)
stg=sonder('stglut',glm,lambda n:(_ku(n,b['g'],(.105,.105,.105),hx('#ff8a3a'),.3,3,18),[_ro(n,[b['g']+V((C(w)*.05,S(w)*.05,0)),b['g']+(b['g']-b['h']).normalized()*(.13+.05*S(w*3))+V((C(w)*.09,S(w)*.09,0))],lambda t:.028*(1-t)+.004,hx('#ff6a1a'),6) for w in(0,1.2,2.4,3.7,5)]))
stg.parent=KA['kn']['T0r']
fg=KA['fu']['r'][1]; stf=sonder('stfuehl',glm,lambda n:_ku(n,fg,.05,hx('#ff8a3a'),.3,3,12)); stf.parent=KA['kn']['A1r']
# Einschlagstern: spitze Zacken aus Licht, stehen nur wenige Bilder
STM=[]
for t_z,p_z,k_z in STERNE:
    m=glueh(stoff('stern',.5,0,bump=0,fleck=0),'#fff0c0',9); n=Netz(m); rz=random.Random(int(t_z*100))
    for i in range(15): w=i/15*TAU+rz.uniform(-.15,.15); l=rz.uniform(.45,1.25)*k_z**.5; d=V((C(w),rz.uniform(-.25,.25),S(w))); q=V((-S(w),0,C(w)))*.045; o_=len(n.f); A=[_pt(n,d*.10+q,(1,1,1)),_pt(n,d*.10-q,(1,1,1)),_pt(n,d*l,(1,.8,.4))]; n.f.append(tuple(A))
    _ku(n,(0,0,0),.13*k_z**.5,(1,1,1),0,2,14); o_=_fe(n,'stern'); o_.location=p_z+V((0,-.25,0)); o_.visible_shadow=False; STM.append((o_,m,t_z,k_z))
# ---------- Schauplatz
exec('def boden():'+_mo.split('def boden():')[0].split('ART=o.get')[0][:0]+' pass'); 
def gelaende():
    m=Netz(stoff('asche',.95,bump=.55,bs=26,fleck=.35,fs=3)); NX,NY_=190,110; G=[]; A,B_,C_=hx('#0d0807'),hx('#2c1a14'),hx('#5a3a2a'); X0,X1,Y0,Y1=-15,15,-7.5,16
    for j in range(NY_+1):
        y=Y0+(Y1-Y0)*(j/NY_)**1.25; w=[]
        for i in range(NX+1):
            x=X0+(X1-X0)*i/NX; r=math.hypot(x/6.5,(y)/2.6); f=max(0,min(1,(r-.75)/.7)); n=noise.noise(V((x*.5,y*.5,3))); z=f*(.20*n+.14*noise.noise(V((x*1.6,y*1.6,8))))+.022*noise.noise(V((x*3.5,y*3.5,2)))+.05*max(0,y-4); k=.5+noise.noise(V((x*1.1,y*1.1,7)))*.9; w.append(_pt(m,(x,y,z),mi(mi(A,B_,max(0,min(1,k))),C_,max(0,min(1,(k-.75)*1.6)))))
        G.append(w)
    for j in range(NY_):
        for i in range(NX): m.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
    _fe(m,'asche'); k=Netz(stoff('kiesel',.75,bump=.3,bs=12,fleck=.25)); g=Netz(stoff('halm',.7,bump=0,fleck=.2)); e=Netz(glueh(stoff('ember',.5,0,bump=0),'#ff5a10',7))
    for i in range(520):
        x=RS.uniform(-11,11); y=RS.uniform(-4.6,8); q=.02+.12*RS.random()**3; 
        if abs(y)<1.9 and q>.06: q=.04
        _ku(k,(x,y,q*.25),(q*1.3,q,q*.75),mi(hx('#1c1512'),hx('#5a4438'),RS.random()),.35,2,12,i)
    for i in range(2600):
        x=RS.uniform(-11,11); y=RS.uniform(-4.8,8)
        if noise.noise(V((x*.7,y*.7,5)))<.02 or (abs(y)<1.7 and RS.random()<.75): continue
        h=RS.uniform(.1,.42)*(.55 if abs(y)<1.9 else 1.2); a=RS.uniform(-.6,.6)*h; q=RS.random()*TAU; c=hx(RS.choice(['#120a08','#1e100a','#3a1c0e'])); _bl(g,[V((x+a*t*t,y,h*(t-.2*t*t)-.02)) for t in(0,.35,.7,1)],lambda t:.017*(1-t)+.002,lambda t,s:mi(c,hx('#ff5a14') if i%9==0 else hx('#4a2a18'),t**3),.4,(C(q),S(q),0),2)
    for i in range(190): x=RS.uniform(-11,11); y=RS.uniform(-4.6,7.5); q=RS.uniform(.006,.018); _ku(e,(x,y,.02),(q*1.5,q,q*.7),hx('#ff7a2a'),0,2,8)
    _fe(k,'kiesel'); _fe(g,'halm'); _fe(e,'ember')
gelaende()
exec(_mo.split('# ---- Natur')[1].split("ART=o.get('art','tag')")[0].split('\n',1)[1].split('def pilz')[0]) if 0 else None
def rinde2(P,w,c,c2):   # verkohlter Baum als eine Röhre mit Furchen
    m=Netz(RIN); x0=len(m.v); _ro(m,P,w,lambda t,q:mi(c,c2,max(0,S(q*9+3*noise.noise(V((t*9,q,1))))**3)),36); return m
RIN=stoff('rindeb',.95,bump=.9,bs=16,fleck=.3)
def baum2(x,y,h,w,sa):
    r=random.Random(sa); m=Netz(RIN); A,B_=hx('#080505'),hx('#2c1812'); st=[V((x+.25*S(i*.35+sa),y,h*i/18-.1)) for i in range(19)]; f=lambda t,q:mi(A,B_,max(0,S(q*8+3*noise.noise(V((t*9,q,sa))))**2)); _ro(m,st,lambda t:w*(1-t)**.65*(1+1.3*(1-t)**10)+.02,f,30)
    for i in range(11):
        k=5+i; q=r.uniform(-1,1)*.5+(0 if i%2 else math.pi); l=h*.42*(1.15-k/19); d=V((C(q),S(q)*.6,.55)).normalized(); P_=[st[min(18,k)]+d*l*j/9+V((0,0,-.10*l*S(j/9*3.1)+.22*l*(j/9)**2)) for j in range(10)]; _ro(m,P_,lambda t:w*.36*(1-t)**.8*(1.1-k/22)+.008,f,12)
        for e in(-1,1):
            a=P_[5]; dd=(d+V((-d.y*e,d.x*e*.5+.2*e,.5*r.random()))).normalized(); _ro(m,[a,a+dd*l*.2,a+dd*l*.42+V((0,0,.05))],[w*.13,w*.08,.006],f,8)
    _fe(m,'baum')
for a in((-7.4,5.2,7.5,.5,1),(-2.6,8.4,8.5,.55,2),(3.4,6.6,7.8,.5,3),(8.6,5.6,8.2,.6,4),(6.3,10.5,9,.6,5),(-10.5,9.5,9,.6,6),(.6,12.5,9,.6,8)): baum2(*a)
# Feuer: jede Flamme besteht aus räumlichen Zungen, die sich drehen, strecken und abreißen
def weichstoff(n,st,kante,dicht,leuchtend=True):   # Körper mit weichem Rand: von vorn dicht, am Umriss durchsichtig
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); L=t.links.new; N_=t.nodes.new; ou=N_('ShaderNodeOutputMaterial'); mx=N_('ShaderNodeMixShader'); tr=N_('ShaderNodeBsdfTransparent'); vc=N_('ShaderNodeVertexColor'); vc.layer_name='c'; em=N_('ShaderNodeEmission' if leuchtend else 'ShaderNodeBsdfDiffuse'); L(vc.outputs[0],em.inputs[0])
    if leuchtend: em.inputs[1].default_value=st
    lw=N_('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; ra=N_('ShaderNodeMapRange'); ra.interpolation_type='SMOOTHSTEP'; ra.inputs[1].default_value=kante; ra.inputs[2].default_value=1; ra.inputs[3].default_value=dicht; ra.inputs[4].default_value=0; L(lw.outputs['Facing'],ra.inputs[0]); mu=N_('ShaderNodeMath'); mu.operation='MULTIPLY'; L(ra.outputs[0],mu.inputs[0]); L(vc.outputs['Alpha'],mu.inputs[1]); L(tr.outputs[0],mx.inputs[1]); L(em.outputs[0],mx.inputs[2]); L(mu.outputs[0],mx.inputs[0]); L(mx.outputs[0],ou.inputs[0]); return m
FEUERM=weichstoff('feuer',1.5,.30,.95); RAUCHM=weichstoff('rauch',0,.25,.5,False); FEUER=[]; RAUCH=[]; NR,NQ=22,14
def koerper(name,m,n_v,F,col):
    me=bpy.data.meshes.new(name); me.from_pydata(np.zeros((n_v,3)).tolist(),[],F); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.asarray(col,np.float32).ravel()); me.materials.append(m); q=bpy.data.objects.new(name,me); sc.collection.objects.link(q); q.visible_shadow=False; q.visible_diffuse=False; return q
def feuer(x,y,b,h,sa,n=13):
    r=random.Random(sa); F=[]; col=[]; Z=[]
    for k in range(n):
        o_=len(col); d=r.gauss(0,.30); Z.append((d*b,r.uniform(-.28,.28)*b,h*r.uniform(.55,1.05)*(1-1.1*abs(d)),b*r.uniform(.12,.21),r.uniform(0,9),r.uniform(.8,1.35)))
        for i in range(NR+1):
            u=i/NR; c=mi(hx('#ffd050'),hx('#ff7a14'),min(1,u*2.2)) if u<.45 else mi(hx('#ff7a14'),hx('#c81e08'),(u-.45)/.55)
            for q in range(NQ): col.append((*c,min(1,u*9+.15)*(1-u**3)))
        for i in range(NR):
            for q in range(NQ): F.append((o_+i*NQ+q,o_+i*NQ+(q+1)%NQ,o_+(i+1)*NQ+(q+1)%NQ,o_+(i+1)*NQ+q))
    FEUER.append((koerper('feuer',FEUERM,len(col),F,col),V((x,y,0)),Z))
def feuer_setzen(t):
    u=np.linspace(0,1,NR+1)[:,None]; q=np.linspace(0,TAU,NQ,endpoint=False)[None,:]
    for b,p,Z in FEUER:
        W=[]
        for dx,dy,h,r_,ph,tk in Z:
            z=t*tk*6+ph; hh=h*(.84+.22*S(z*.9)+.12*S(z*2.3+1)); rad=r_*np.sin(np.minimum(1,u*.93+.07)*math.pi)**.75*(1-.45*u)*(1+.22*np.sin(u*11-z*1.7+q*2)+.12*np.sin(u*19-z*2.6-q*3)); sx=(np.sin(u*5.2-z*1.15)*.15+np.sin(u*9.5-z*1.8)*.07)*u*h+.10*h*u*u; sy=np.sin(u*4.6-z*1.05+2)*.12*u*h
            W.append(np.stack([p.x+dx*(1-.35*u)+sx+rad*np.cos(q+u*2.2),p.y+dy*(1-.35*u)+sy+rad*np.sin(q+u*2.2),np.broadcast_to(hh*u-.06,rad.shape)],-1).reshape(-1,3))
        b.data.vertices.foreach_set('co',np.concatenate(W).astype(np.float32).ravel()); b.data.update()
for i,a in enumerate([(-6.2,4.6,1.8,2.1),(-.9,7.6,2.8,2.7),(5.2,5.0,1.9,2.3),(9.8,7.5,3.2,3.2),(-10.5,7.2,3.0,3.0),(2.2,10.5,3.6,3.4),(-5,11,3.6,3.6),(-13,11,3.4,3.4),(13.5,11,3.4,3.6)]): feuer(*a,i)
# Rauch: aufquellende Ballen, die aus den Feuern steigen und sich drehen
for i in range(5):
    r=random.Random(i+70); n=Netz(RAUCHM); _ku(n,(0,0,0),1,(1,1,1),.42,1.7,34,i)
    me=_fe(n,'rauch%d'%i); me.hide_render=True; me.visible_shadow=False; RAUCH.append(me)
BALLEN=[]
for k,(b,p,Z) in enumerate(FEUER):
    for j in range(9):
        r=random.Random(k*20+j); q=bpy.data.objects.new('ballen',RAUCH[(k+j)%5].data.copy()); sc.collection.objects.link(q); q.visible_shadow=False; q.visible_diffuse=False; g=mi(hx('#5a2414'),hx('#2a1420'),r.random()); a=q.data.color_attributes['c']; a.data.foreach_set('color',np.tile(np.array((*g,1),np.float32),len(q.data.vertices))); BALLEN.append((q,p,j/9,r.uniform(.85,1.2),r.uniform(0,9),max(z[2] for z in Z)))
def rauch_setzen(t):
    for q,p,ph,tk,sa,h in BALLEN:
        u=(t*.17*tk+ph)%1; g=(.35+1.5*u)*(h/2.6)*min(1,u*7)*min(1,(1-u)*4); q.location=(p.x+.9*u*u*h+.3*S(sa+u*5),p.y+.3*S(sa*2+u*4),h*(.75+2.1*u)); q.scale=(g*1.1,g,g*.9); q.rotation_euler=(sa+t*.35,sa*2+t*.25,t*.3); q.hide_render=g<.03
# ---------- Licht und Himmel
def leuchte(art,p,ziel,st,c,g,w=None):
    l=bpy.data.lights.new('l',art); l.energy=st; l.color=hx(c) if isinstance(c,str) else c; q=bpy.data.objects.new('l',l); q.location=p; sc.collection.objects.link(q)
    if art=='AREA': l.size=g
    elif art=='SUN': l.angle=g
    else: l.shadow_soft_size=g
    if ziel is not None: q.rotation_euler=(V(ziel)-V(p)).to_track_quat('-Z','Y').to_euler()
    return q
leuchte('SUN',(-6,-7,8),(0,0,0),4.5,(1,.84,.64),.07); leuchte('SUN',(5,9,5),(0,0,1),3.0,(1,.42,.16),.12); leuchte('SUN',(7,-5,3),(0,0,1),.55,(.5,.6,1),.5)
FL=[leuchte('POINT',(-6,3.6,1.4),None,420,'#ff7a2a',.5),leuchte('POINT',(5,3.9,1.5),None,480,'#ff7a2a',.5)]
BL=leuchte('POINT',(.4,-1.5,2.0),None,0,'#ffe2b0',.3)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t_=w.node_tree; bg=t_.nodes['Background']; tc=t_.nodes.new('ShaderNodeTexCoord'); se=t_.nodes.new('ShaderNodeSeparateXYZ'); ra=t_.nodes.new('ShaderNodeValToRGB'); t_.links.new(tc.outputs['Generated'],se.inputs[0]); t_.links.new(se.outputs[2],ra.inputs[0]); t_.links.new(ra.outputs[0],bg.inputs[0]); E=ra.color_ramp.elements; E[0].position=0; E[0].color=(*hx('#e8682a'),1); E[1].position=.75; E[1].color=(*hx('#140c22'),1); q=E.new(.16); q.color=(*hx('#a8341c'),1); q=E.new(.38); q.color=(*hx('#3c1626'),1); bg.inputs[1].default_value=.62
# ---------- Teilchen: Vorrat an Körpern
FARB=dict(funke=('#ffd890',26),glut=('#ff8a2a',14),saft=('#ff5a12',3.2),erde=('#2a1a14',0),asche=('#ff9a4a',9)); VOR={}
for a,(c,st) in FARB.items():
    m=glueh(stoff('t_'+a,.5,0,bump=0,fleck=0),c,st); n=Netz(m); _ku(n,(0,0,0),1,hx(c),.25 if a=='erde' else 0,2,8); me=_fe(n,'t_'+a); me.hide_render=True; VOR[a]=(me.data,[])
for _ in range(90): TEILCH.append(dict(t=-9,p=V((RS.uniform(-9,9),RS.uniform(-3.4,5),RS.uniform(0,5))),v=V((RS.uniform(.1,.5),0,RS.uniform(.25,.7))),l=99,g=RS.uniform(.006,.016),a='asche',ph=RS.uniform(0,9)))
for d in TEILCH: b_=bpy.data.objects.new('t',VOR[d['a']][0]); sc.collection.objects.link(b_); b_.rotation_mode='QUATERNION'; b_.visible_shadow=False; b_.visible_diffuse=False; d['b']=b_
def teilchen(d,t):
    s=t-d['t']
    if d['a']=='asche': tt=t+9; p=d['p'].copy(); p.x=(p.x+9+d['v'].x*tt)%18-9; p.z=(p.z+d['v'].z*tt)%5; p.x+=.15*S(tt*1.4+d['ph']); p.y+=.12*S(tt*1.1+d['ph']*2); return p,Quaternion(),(d['g'],)*3
    if s<0 or s>d['l']: return V((0,0,-30)),Quaternion(),(.001,)*3
    lu=1.8 if d['a'] in('funke','glut') else .6; g=5.5 if d['a']!='glut' else 3.2; e=(1-math.exp(-lu*s))/lu; p=d['p']+d['v']*e+V((0,0,-g*s*s*.5)); v=d['v']*math.exp(-lu*s)+V((0,0,-g*s))
    if p.z<.015: p.z=.015; v*=.1
    r=d['g']*(1-(s/d['l'])**2)+.0005; la=1+min(6,v.length*(.9 if d['a']=='funke' else .30 if d['a']!='erde' else 0)); return p,(v.to_track_quat('X','Z') if v.length>.01 else Quaternion()),(r*la,r,r)
# ---------- Kamera
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=120; c.dof.use_dof=True; c.dof.aperture_fstop=1.1
def beben(t): return sum(a*math.exp(-(t-z)*7) for z,a in((3.10,.17),(SCHNITT,.24),(FUEHL,.12),(5.42,.15)) if t>=z)
def kamera(e,s,t):
    p=bahn([(a[0],a[1]) for a in e['k']],s); z=bahn([(a[0],a[2]) for a in e['k']],s); br=bahn([(a[0],a[3]) for a in e['k']],s); w=beben(t); h=.012
    p=p+V((h*S(s*2.1)+w*S(t*61),h*S(s*1.7+1),h*S(s*2.6+2)+w*S(t*73+1))); z=z+V((w*.5*S(t*67),0,h*S(s*2.3)+w*.6*S(t*59))); return p,(z-p).to_track_quat('-Z','Y'),br,(z-p).length
# ---------- alles auf die Zeitleiste (mit Zwischenschritten für echte Bewegungsunschärfe)
EIN[5]['t']=[(0,4.30),(.34,4.50),(.50,SCHNITT-.004),(.68,SCHNITT+.010),(1.22,FUEHL-.004),(1.36,FUEHL+.010),(1.95,FUEHL+.17),(2.5,FUEHL+.45)]
def handlung(e,s):   # gerade Strecken: so steht das Bild beim Treffer wirklich fast still
    K=e['t']
    if e is not EIN[5]: return bahn(K,s)
    for a,b in zip(K,K[1:]):
        if s<=b[0]: return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])
    return K[-1][1]
FR=[]; z0=0
for ei,e in enumerate(EIN):
    n=int(round(e['d']*FPS)); [FR.append((ei,i/FPS,z0+i+5)) for i in range(n)]; z0+=n+10
VON,BIS,SCH=int(OPT.get('von',0)),min(len(FR),int(OPT.get('bis',9999))),int(OPT.get('schritt',1)); LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(VON,BIS,SCH))
KN=[('K',k,b) for k,b in KA['kn'].items()]+[('N',k,b) for k,b in NY['kn'].items()]+[(i+2,k,b) for i,(F,_) in enumerate(HEER) for k,b in F['kn'].items()]; spur={}
def merk(b,f,p,q,g=None):
    s=spur.setdefault(b,[[],[],[],[]]); 
    if s[2] and q.dot(s[2][-1])<0: q=-q
    s[0].append(f); s[1].append(p); s[2].append(q); s[3].append(g)
for i in LISTE:
    ei,s,f=FR[i]; e=EIN[ei]
    for h in(-.5,0,.5):
        t=handlung(e,max(0,s+h/FPS)); j,u=lage(t); A,B_=LAGER[j],LAGER[j+1]
        for w_,k,b in KN: q={'K':0,'N':1}.get(w_,w_); p,r=misch(A[q][k],B_[q][k],u); merk(b,f+h,p,r)
        p,r,br,ab_=kamera(e,s+h/FPS,t); merk(KAM,f+h,p,r)
        for d in TEILCH:
            if d['a']=='asche' or -.1<t-d['t']<d['l']+.1 or h==0: p,r,g=teilchen(d,t); merk(d['b'],f+h,p,r,g)
from bpy_extras import anim_utils
def kurven(b,s):
    ac=bpy.data.actions.new('a'); ad=b.animation_data_create(); sl=ac.slots.new('OBJECT',b.name); ad.action=ac; ad.action_slot=sl; cb=anim_utils.action_ensure_channelbag_for_slot(ac,sl)
    for pfad,W,n in(('location',s[1],3),('rotation_quaternion',s[2],4),('scale',s[3],3)):
        if W[0] is None: continue
        for a in range(n):
            fc=cb.fcurves.new(pfad,index=a); fc.keyframe_points.add(len(W)); co=np.empty(len(W)*2); co[0::2]=s[0]; co[1::2]=[w_[a] for w_ in W]; fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.ones(len(W),np.int32)); fc.update()
for b,s in spur.items(): kurven(b,s)
print('zeitleiste',round(time.time()-t0,1),'s, Bilder',len(LISTE),'von',len(FR),flush=True)
# Lage der Treffer im Bild für wucht.py
import json; from bpy_extras.object_utils import world_to_camera_view as wcv
json.dump(dict(treffer=[(z,k,list(p)) for z,p,k in STERNE],bilder={str(i):round(handlung(EIN[FR[i][0]],FR[i][1]),4) for i in range(len(FR))}),open(os.path.join(AUS,'treffer.json'),'w'))
# ---------- Rechnen
r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',4)); r.use_persistent_data=True; r.use_motion_blur=OPT.get('unscharf','1')=='1'; r.motion_blur_shutter=.45
cy=sc.cycles; cy.samples=int(OPT.get('proben',12)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.06; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transparent_max_bounces=14; cy.transmission_bounces=1; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'
for i in LISTE:
    ei,s,f=FR[i]; e=EIN[ei]; t=handlung(e,s); t=max(0,t); ziel=os.path.join(AUS,'%04d.png'%i)
    if os.path.exists(ziel): continue
    t1=time.time(); j,u=lage(t); sc.frame_set(f)
    for q,F in((0,KA),(1,NY)): tuch_setzen(F,LAGER[j][q]['tuch']*(1-u)+LAGER[j+1][q]['tuch']*u,t,LAGER[j][q]['B'].inverted()@LAGER[j][q]['H'])
    _,_,br,ab_=kamera(e,s,t); c.lens=br; c.dof.focus_distance=ab_
    stg.hide_render=t<SCHNITT; stf.hide_render=t<FUEHL
    for o_,m,z,k_ in STM: x_=min(1,1-(t-z)/.075) if t>=z-.004 else 0; o_.hide_render=x_<=0; o_.scale=(.35+1.2*(1-max(0,x_))**.5,)*3; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9*max(0,x_)
    feuer_setzen(t); rauch_setzen(t)
    for n_,l in enumerate(FL): l.data.energy=(430+90*S(t*13+n_*2)+70*S(t*23+n_))
    BL.data.energy=sum(e_*math.exp(-(t-z)*17) for z,e_ in((3.10,1100),(3.45,300),(3.72,340),(4.05,300),(SCHNITT-.005,1500),(FUEHL-.005,700)) if t>=z)
    for o_,m,z in HIEB: x_=max(0,1-(t-z+.04)/.16) if t>=z-.04 else 0; o_.hide_render=x_<=0; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5*x_; m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=min(1,x_*1.2)
    r.filepath=ziel; bpy.ops.render.render(write_still=True); print('BILD',i,round(t,2),round(time.time()-t1,1),flush=True)
