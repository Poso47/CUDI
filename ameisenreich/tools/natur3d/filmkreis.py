# Film 1, letzte Einstellung: Alle drei kämpfen gegeneinander, die Kamera kreist 2,5-mal um sie. Jeder Kamerastoß liegt auf einem gemessenen Treffer.
# Nach dem Dreierschlag werden sie auseinandergeworfen, stürmen wieder los, und genau da bleibt das Bild für die Teamwahl stehen.
# <blender-python> filmkreis.py <Ordner> [fps=24 breite=960 proben=8 kerne=4 bilder=.. von= bis= schritt=]   mess=1: nur Schlagplan nachmessen   teile=1: Schlussbild, je Königin freigestellt, und leer
import os,sys
D_=os.path.dirname(os.path.abspath(__file__)); Q_=open(D_+'/filmrettung.py').read(); __file__=D_+'/filmrettung.py'
a_=Q_.index('# ---------- Handlung vorrechnen'); b0=Q_.index('def abstand('); b1=Q_.index("gt=set()\nfor i in range(NSIM)"); c0=Q_.index('def lage(t):'); c1=Q_.index('# ---------- Kamera\n')
exec(Q_[:a_].replace('LMASS=.86','LMASS=.98')); HEER=[]
# ---------- Schlagplan: Zeit, wer schlägt womit, wer hält womit dagegen, Treffpunkt, Wucht, Kamerawinkel in Grad (0 = von vorn, 180 = von hinten)
KN_,NN_,LN_='K','N','L'
PLAN_=[dict(t=1.15,a=('K','0r'),b=('N','0r'),p=(.30,-.30,2.15),k=1.0,w=-862),   # Zusammenprall: Schere gegen Klinge
       dict(t=2.35,a=('L','tip'),b=('N','0l'),p=(.75,.35,2.75),k=.8,w=-740),    # Lavinia stößt herab, Nyxara pariert
       dict(t=3.45,a=('K','0l'),b=('N','kopf'),p=(1.15,.1,1.5),k=1.0,w=-566),   # Karmina trifft Nyxara am Kopf
       dict(t=4.65,a=('L','tip'),b=('K','0r'),p=(-.70,-.25,2.45),k=.8,w=-400),  # Lavinia stößt nach Karmina, die wehrt ab
       dict(t=5.85,a=('N','0r'),b=('K','kopf'),p=(-.30,-.1,2.1),k=1.1,w=-325),  # Nyxaras Klinge kracht auf Karminas Helm
       dict(t=7.05,a=('K','0l'),b=('L','tip'),p=(-.55,.40,2.65),k=1.0,w=-206,zoom=.10),  # Karmina schlägt die Lanze weg
       dict(t=8.40,a=('L','tip'),b=('N','0l'),c=('K','0r'),p=(.10,-.05,2.55),k=2.0,w=-32)]   # alle drei Waffen treffen sich
T=[h['t'] for h in PLAN_]; ENDE=9.75; DT=1/120; NSIM=int(ENDE/DT)+3; P3=math.pi
def puls(t,z,auf,schlag,nach,v=.36,n=.55): return bahn([(z-v-.16,0),(z-v*.5,auf),(z,schlag),(z+.09,nach),(z+.09+n,0)],t)   # ausholen, schlagen, nachgeben
def summe(t,L): return sum(puls(t,*q) for q in L)
ENDK,ENDN=regie_k(3.04),regie_n(2.9)   # Schlusshaltung aus der bestätigten Teamwahl
def ein(t): u=max(0,min(1,(t-9.0)/.75)); return u*u*(3-2*u)
def zum_ende(d,E,dx,t):   # in die Schlusshaltung gleiten
    u=ein(t)
    if u<=0: return d
    f=lambda a,b: a+(b-a)*u
    for k in('nick','roll','kief','fuhl','z'): d[k]=f(d.get(k,0),E.get(k,0))
    for k in('kopf','leib'): d[k]=tuple(f(a,b) for a,b in zip(d[k],E[k]))
    for k,(p,w) in E['hand'].items():
        if k in d['hand']: q,w0=d['hand'][k]; d['hand'][k]=(tuple(f(a,b) for a,b in zip(q,(p[0]+dx,p[1]+.25,p[2]))),f(w0,w))
    return d
ZIELE={}
for n_,h in enumerate(PLAN_):
    for r_ in 'abc':
        if r_ in h and h[r_][1] in('0r','0l'): ZIELE[n_,h[r_]]=V(h['p'])+V(((.40 if h[r_][0]=='K' else -.45),0,.35))   # Spitze reicht über den Treffpunkt hinaus
def waffe(wer,k,t,wache,w0):   # Wache halten, zum Schlag ausholen, durchziehen, abprallen
    p,w=V(wache),w0; sg=1 if wer=='K' else -1
    for (n_,q),Z in ZIELE.items():
        if q!=(wer,k): continue
        h=PLAN_[n_]; z=h['t']; greift=h['a']==q or 'c' in h; weg=V((-sg*(1.0 if greift else .45),(-.35 if k=='0r' else .35)*(1 if greift else .4),1.15 if greift else .35)); rueck=V((-sg*(.75 if greift else .55),(-.2 if k=='0r' else .2),(.45 if greift else -.35)))
        g=bahn([(z-.46,0),(z-.24,1),(z+.18,1),(z+.55,0)],t); weg_=bahn([(z-.46,weg*.6),(z-.20,weg),(z-.07,weg*.45),(z,weg*0),(z+.025,-weg*.04),(z+.13,rueck),(z+.55,rueck*.6)],t); p=p.lerp(Z+weg_,g); w=max(w,g)
    return (tuple(p),w)
KX=[(0,-6.6),(.5,-3.9),(.85,-2.35),(1.15,-1.40),(1.32,-1.85),(1.9,-2.35),(2.5,-2.45),(3.0,-2.10),(3.2,-1.95),(3.45,-.80),(3.7,-1.0),(4.2,-1.65),(4.65,-1.90),(4.85,-2.25),(5.4,-1.95),(5.85,-1.45),(6.0,-2.05),(6.35,-2.45),(6.8,-2.1),(7.05,-1.70),(7.3,-1.75),(7.8,-2.5),(8.12,-2.45),(8.4,-1.50),(8.62,-2.75),(8.95,-3.25),(9.25,-3.2),(9.55,-2.75),(9.75,-2.55)]
KY=[(0,.9),(1.15,.05),(2.3,-.45),(3.45,.0),(4.65,-.15),(5.85,.05),(6.5,.3),(7.05,.1),(7.9,-.2),(8.4,0),(9.0,.25),(9.75,.25)]
NXK=[(0,7.0),(.5,4.6),(.85,3.05),(1.15,2.05),(1.35,2.45),(1.9,2.55),(2.35,2.30),(2.55,2.65),(3.1,2.35),(3.45,2.10),(3.58,2.75),(3.95,3.35),(4.6,3.15),(5.2,2.75),(5.6,2.45),(5.85,1.55),(6.1,1.95),(6.6,2.6),(7.3,2.9),(8.1,2.85),(8.4,2.05),(8.62,3.35),(8.95,4.05),(9.25,4.0),(9.55,3.75),(9.75,3.55)]
NYK=[(0,-.8),(1.15,.0),(2.35,.25),(3.45,.0),(4.4,.5),(5.2,.35),(5.85,0),(7.0,-.4),(8.4,0),(9.0,.25),(9.75,.25)]
def kreis_k(t):
    x,y=bahn(KX,t),bahn(KY,t); W=lambda dx,dy,dz:(x+dx,y+dy,dz); s1=S(t*5.1)*.09; w0=bahn([(0,0),(.7,0),(1.0,.9),(9.8,.9)],t)
    nick=.14+.03*S(t*3.3)+summe(t,[(T[0],.30,.12,.22),(T[2],.34,-.02,.05),(T[3],.10,.34,.02,.30),(T[4],.02,.0,-.42,.3,.7),(T[5],.05,.38,.24),(T[6],-.16,.36,.50,.40,.5)])
    roll=.05*S(t*2.2)+summe(t,[(T[0],.10,-.12,-.05),(T[2],-.14,.16,.08),(T[3],.05,-.16,-.22),(T[4],0,.05,.30),(T[5],-.18,.20,.10),(T[6],.08,-.05,.12)])
    z=.02+summe(t,[(T[0],-.10,.14,-.10),(T[2],-.16,.10,-.05),(T[3],.02,-.12,-.22),(T[4],.02,-.10,-.42),(T[5],-.16,.22,-.06),(T[6],-.22,.26,.12)])
    kopf=(.02+summe(t,[(T[0],.2,-.15,.25),(T[2],.15,-.2,-.1),(T[3],.25,.35,.1),(T[4],.25,.1,-.75,.3,.6),(T[5],.15,.35,.2),(T[6],-.1,.25,.45)]),.12*S(t*2.7)+summe(t,[(T[3],.1,.3,-.2),(T[4],0,0,-.35),(T[5],.1,.35,.1)]))
    kief=.35+.2*S(t*6)+summe(t,[(T[0],.6,-.2,.5),(T[2],.6,-.25,.6),(T[4],.1,.2,.7),(T[5],.6,.0,.5),(T[6],.6,.1,.6)])
    d=dict(x=x,y=y,z=z,nick=nick,roll=roll,gier=bahn([(0,-.12),(1.15,0),(2.4,.18),(3.45,.05),(4.65,-.08),(5.85,.05),(7.05,.28),(8.4,0),(9.75,0)],t),kopf=kopf,kief=kief,leib=(.02-.6*(nick-.14),.12*S(t*2.4)),fuhl=-.15+summe(t,[(z_,-.3,.1,.35) for z_ in T]),luft=0)
    d['hand']={'0r':waffe('K','0r',t,W(1.75,-.85,1.75+s1),w0),'0l':waffe('K','0l',t,W(1.70,.85,1.65-s1),w0)}; return zum_ende(d,ENDK,-1.0,t)
def kreis_n(t):
    x,y=bahn(NXK,t),bahn(NYK,t); B=lambda dx,dy,dz:(x-dx,y-dy,dz); s1=S(t*4.3)*.10; w0=bahn([(0,0),(.55,0),(.9,1),(9.8,1)],t)
    nick=.16+.03*S(t*2.9)+summe(t,[(T[0],.26,.08,.26),(T[1],.10,.36,.06,.3),(T[2],.05,.10,.52,.3,.7),(T[4],.40,-.05,.08),(T[6],-.14,.30,.52,.40,.5)])
    z=.05+summe(t,[(T[0],-.12,.18,-.08),(T[1],-.04,-.12,-.26),(T[2],0,.05,.22),(T[4],.24,-.14,-.05),(T[6],-.24,.28,.16)])
    d=dict(x=x,y=y,z=z,nick=nick,roll=.04*S(t*1.9)+summe(t,[(T[0],-.1,.1,.05),(T[1],.0,.12,.2),(T[2],0,0,-.30),(T[4],.14,-.14,-.05),(T[6],0,0,-.1)]),gier=P3+bahn([(0,.1),(1.15,0),(2.35,.16),(3.45,0),(3.6,.34),(4.4,-.12),(5.85,.02),(7,-.14),(8.4,0),(9.75,0)],t),kopf=(0,0),kief=.35+.25*S(t*5)+summe(t,[(z_,.5,-.1,.4) for z_ in T]),leib=(-.4*(nick-.16),.10*S(t*2.1)),fuhl=0,luft=0)
    d['hand']={'0r':waffe('N','0r',t,B(1.35,-1.0,3.0+s1),w0),'0l':waffe('N','0l',t,B(1.30,1.0,2.9-s1),w0)}; return zum_ende(d,ENDN,.85,t)
# ---------- Lavinia: Lage zum Stich so, dass die Lanzenspitze genau im Treffpunkt liegt
STICH=[T[1],T[3],T[5],T[6]]; UMW=(V((.05,1.25,3.38)))
def dreh_l(t):
    g=bahn([(0,-.6),(1.6,-.75),(2.35,-.62),(2.7,-.9),(3.5,-1.6),(4.2,-2.45),(4.65,-2.52),(5.2,-2.5),(6.3,-3.0),(7.05,-2.75),(7.25,-3.5),(7.7,-2.6),(8.15,-1.7),(8.40,-1.57),(9.75,-1.36)],t); n=.06*S(t*2.3)+summe(t,[(z,.10,-.24,-.10) for z in STICH])*(1-ein(t))+.10*ein(t)
    r_=.10*S(t*2.9)+summe(t,[(T[1],.2,0,-.35),(T[3],-.2,0,.35),(T[5],0,.1,.95,.3,.6),(T[6],0,0,.2)]); be=.15+.08*S(t*3.1)+summe(t,[(z,-.35,1.50,1.25,.40,.45) for z in STICH]); return g,n,r_*(1-ein(t)),be*(1-ein(t))+.0*ein(t)
def rumpf_l(t,p):
    g,n,r_,be=dreh_l(t); M=T_(p)@Rz(g)@Ry(n)@Rx(r_)@Matrix.Scale(LMASS,4)@T_(-LMIT); return M,M@um(LTAILLE,Ry(-be))
def ort(z,p): return V(p)-(rumpf_l(z,V((0,0,0)))[1]@LSPITZE)
O=[ort(PLAN_[i]['t'],PLAN_[i]['p']) for i in(1,3,5,6)]; print('Lavinia am Stich',[tuple(round(q,2) for q in o) for o in O],flush=True)
LXK=[(0,(1.6,4.6,7.2)),(.7,(-.6,2.6,5.2)),(1.3,(-1.3,2.1,3.9)),(1.95,O[0]+V((-.55,.6,.75))),(2.15,O[0]+V((-.4,.35,.55))),(2.35,O[0]),(2.48,O[0]+V((-.25,.1,.35))),(2.95,(-.2,2.1,3.75)),(3.6,(.6,2.4,3.8)),(4.25,O[1]+V((.5,.6,.75))),(4.45,O[1]+V((.35,.35,.55))),(4.65,O[1]),(4.78,O[1]+V((.3,.1,.4))),(5.3,(.6,2.3,3.7)),(6.0,(.7,2.4,3.8)),(6.6,O[2]+V((.5,.4,.7))),(6.85,O[2]+V((.3,.2,.5))),(7.05,O[2]),(7.18,O[2]+V((.65,.35,.35))),(7.5,(1.5,2.4,3.8)),(8.0,O[3]+V((0,.9,.8))),(8.2,O[3]+V((0,.5,.6))),(8.40,O[3]),(8.58,O[3]+V((0,.8,.75))),(8.95,(.0,2.1,4.35)),(9.3,(.0,1.6,3.85)),(9.75,UMW)]
def lage_l(t):
    p=bahn(LXK,t); nah=min(abs(t-z) for z in STICH); p=p+V((.05*S(t*3.1),.06*S(t*2.3),.08*S(t*4.2)))*min(1,nah/.35)*(1-ein(t)); return rumpf_l(t,p)
def knochen_l(t):
    B_,H_=lage_l(t); X={'B':B_,'H':H_}
    for e,k in((1,'FLl'),(-1,'FLr')): X[k]=B_@um(V((0,e*.27,1.56)),Rx(e*(.12+.55*S(t*TAU*10.5)))@Rz(-e*.18*S(t*TAU*10.5+1.2)))
    return X
# ---------- Vorrechnen, Treffer messen, Schlagziele nachstellen, bis die Waffen sich wirklich berühren
def glied(wer,k,XK,XN,t):   # Waffe als Strecke
    if wer=='L': p=lanze(t); B_,H_=lage_l(t); return p,p.lerp(H_@(LTAILLE+Matrix.Rotation(-1.0,3,'Y')@V((-2.3,0,0))),1)
    X,F=(XK,KA) if wer=='K' else (XN,NY)
    if k=='kopf': p=X['K']@V((1.02,0,1.92)) if wer=='K' else X['B']@V((.98,-.06,1.12)); return p,p
    b=F['bein'][k]; return X['S'+k]@b['g'],(X['F'+k]@b['f'] if 'F'+k in F['kn'] else X['S'+k]@b['f'])
def naechste(a,b,c,d):   # nächste Punkte zweier Strecken
    best=(9,None,None)
    for i in range(33):
        p=a.lerp(b,i/32); e=d-c; u=max(0,min(1,(p-c).dot(e)/e.length_squared)) if e.length_squared>1e-9 else 0; q=c+e*u; l=(p-q).length
        if l<best[0]: best=(l,p,q)
    return best
def rechnen():
    LK_,LN2=Laeufer(KA,kreis_k),Laeufer(NY,kreis_n); L=[]
    for i in range(NSIM): t=min(ENDE,i*DT); L.append((LK_.schritt(t,DT),LN2.schritt(t,DT)))
    return L
def messen(L):
    E=[]
    for n_,h in enumerate(PLAN_):
        XK,XN=L[int(round(h['t']/DT))]; g={r_:glied(*h[r_],XK,XN,h['t']) for r_ in 'abc' if r_ in h}; E.append({r_:naechste(*g['a'],*g[r_]) for r_ in 'bc' if r_ in g})
    return E
for runde in range(7):
    L=rechnen(); E=messen(L); print('Runde',runde,'Abstand',[tuple(round(v[0],3) for v in e.values()) for e in E],flush=True)
    if max(v[0] for e in E for v in e.values())<.05: break
    for n_,(h,e) in enumerate(zip(PLAN_,E)):
        for r_,(l,p,q) in e.items():   # p auf der Waffe des Angreifers, q auf der des Gegners
            A_,B__=h['a'],h[r_]
            if A_[0]=='L' or B__[1] in('kopf','tip'): Z=(n_,B__ if A_[0]=='L' else A_); ZIELE[Z]=ZIELE[Z]+((p-q) if A_[0]=='L' else (q-p))*1.15
            else: ZIELE[n_,A_]=ZIELE[n_,A_]+(q-p)*.6; ZIELE[n_,B__]=ZIELE[n_,B__]+(p-q)*.6
ORT=[e['b'][1].lerp(e['b'][2],.5) for e in E]
for h,p,e in zip(PLAN_,ORT,E): print('TREFFER %.2f  %s gegen %s  Abstand %s  Ort %s'%(h['t'],h['a'],h['b'],[round(v[0],3) for v in e.values()],tuple(round(q,2) for q in p)),flush=True)
# Körper dürfen sich nicht durchdringen
for i in range(0,NSIM,12):
    XK,XN=L[i]; d=(XN['B']@V((.6,0,1.1))-XK['B']@V((.8,0,1.4))).length
    if d<.9: print('ZU NAH %.2f Abstand %.2f'%(i*DT,d))
    t=i*DT; B_,H_=lage_l(min(t,ENDE)); LP=[B_@V((.2,0,1.3)),H_@V((-1.2,0,.6))]
    for w_,Q2 in(('Karmina',[XK['K']@V((.95,0,1.6)),XK['B']@V((0,0,1.2)),XK['H']@V((-1.5,0,1.1))]),('Nyxara',[XN['B']@V((.6,0,1.1)),XN['H']@V((-1.4,0,1.6))])):
        d=min((a-b).length for a in LP for b in Q2)
        if d<1.05: print('LAVINIA ZU NAH an',w_,'%.2f Abstand %.2f'%(t,d))
assert max(v[0] for e in E for v in e.values())<.12,'Waffen berühren sich nicht'
if 'mess' in OPT: sys.exit()
exec(Q_[b0:b1]); LAGER=[]; HL_=None
for i,(XK,XN) in enumerate(L):
    t=min(ENDE,i*DT); HL=[l_.schritt(t+6,DT) for _,l_ in HEER]; LAGER.append((XK,XN,*[{k:v.copy() for k,v in h.items() if k!='tuch'} for h in HL],knochen_l(t)))
for h,p in zip(PLAN_,ORT):
    t,k=h['t'],h['k']; mehr(t,p,k); funken(t,p,int(46*k),(0,0,1.4),'funke',3.6,(.25,.65),(.008,.022))
    if 'kopf' in h['b'][1]: funken(t,p,30,((1 if h['a'][0]=='K' else -1)*1.5,0,1.4),'glut' if h['b'][0]=='K' else 'funke',2.8,(.4,1.0),(.010,.028))
for t,wer in((.98,0),(1.02,1),(8.55,0),(8.58,1),(3.60,1),(5.98,0)):   # Füße bremsen, Erde spritzt
    p=LAGER[int(t/DT)][wer]['B'].translation; [spritz(t,(p.x+(-.8 if wer==0 else .8)+q*.3,p.y+RZ.uniform(-.8,.8),.06),12,((-1.6 if wer==0 else 1.6),0,1.0),'erde',1.7,(.45,.9),(.02,.055)) for q in range(-2,3)]
gt=set(); TREFF={}; SCHNITT=FUEHL=BEIN2=BEIN3=99
S3=Q_[c0:c1]; i_=S3.index("for k_,a,b_ in(('0l',SCHNITT-.10"); S3=S3[:i_]+S3[i_:].replace(S3[i_:S3.index('\n',i_)],'for k_,a,b_ in():',1); exec(S3)
stg.hide_render=stf.hide_render=True
# Sichel auf dem echten Weg der Waffe
for h,p in zip(PLAN_,ORT):
    for r_ in 'abc':
        if r_ not in h or (r_!='a' and 'c' not in h) or h[r_][1]=='kopf' or h[r_][0]=='L': continue
        wer,k=h[r_]; z=h['t']; m=glueh(stoff('hieb',.5,0,bump=0,fleck=0),{'K':'#ff9a3a','N':'#a8d8ff','L':'#ffe27a'}[wer],5); n=Netz(m); q=[]
        for i in range(15):
            t=z-.075+.075*i/14; X=LAGER[int(t/DT)]; g=glied(wer,k,X[0],X[1],t); q.append(g[0] if wer=='L' else g[1])
        _ro(n,q,lambda u:.002+.030*S(min(1,u*1.02)*math.pi)**1.3,(1,1,1),12); o_=_fe(n,'hieb'); o_.visible_shadow=False; HIEB.append((o_,m,z))
# ---------- Filmzeit: am Treffer steht das Bild kurz fast still, zum Schluss ganz
FPS=int(OPT.get('fps',24)); DS=1/480; ZT=[0]; STEH=.80
def tempo_(t):
    r=1
    for h in PLAN_:
        d=t-h['t']; k=h['k']
        if 0<=d<.012: r=min(r,.10)
        elif 0<=d<(.42 if k>1.5 else .12): r=min(r,(.30 if k>1.5 else .55)+.45*(d/(.42 if k>1.5 else .12)))
    return r*max(.02,min(1,(ENDE-t)/.16))
while ZT[-1]<ENDE-.004 and len(ZT)<20000: ZT.append(ZT[-1]+DS*tempo_(ZT[-1]))
ZT=np.array(ZT); ENDF=len(ZT)*DS; DAUER=ENDF+STEH
def zeit(s): return float(np.interp(s/DS,np.arange(len(ZT)),ZT))
def film(t): return float(np.searchsorted(ZT,t))*DS
SF=[film(z) for z in T]; print('Treffer im Film bei',[round(v,2) for v in SF],'Dauer',round(DAUER,2),flush=True)
# ---------- Kamera: kreist durch, wird am Treffer ruhiger, stößt beschleunigt hinein und ist genau beim Aufprall am nächsten
WI=[(0,-935)]
for h,s in zip(PLAN_,SF): WI+=[(s-.16,h['w']-9),(s+.24,h['w']+9)]
WI+=[(ENDF-.10,0),(DAUER,0)]
def stoss(s):
    g,n_=0,0
    for i,z in enumerate(SF):
        d=s-z; k=min(1,.72+.22*PLAN_[i]['k']); halt=.10 if PLAN_[i]['k']<1.5 else .34; v=(max(0,1+d/.42)**2.6 if d<0 else 1 if d<halt else (lambda u:1-u*u*(3-2*u))(min(1,(d-halt)/.55)))*k
        if v>g: g,n_=v,i
    return g,n_
def ruck(s): return sum((.13 if h['k']<1.5 else .30)*h['k']**.5*math.exp(-(s-z)*8) for h,z in zip(PLAN_,SF) if s>=z)
def kamera(s):
    th=math.radians(bahn(WI,s)); hin=(1-C(th))/2; g,i=stoss(s); u=max(0,min(1,(s-(SF[6]+.45))/(ENDF-.1-SF[6]-.45))); u=u*u*(3-2*u); an=max(0,1-s/1.0)
    mitte=V((.05,.25,2.55+.15*S(s*1.1))); R_=9.8-3.6*hin+3.5*an*an; hoch=1 if any(PLAN_[i].get(x_,'-')[0]=='L' for x_ in 'abc') else 0; ho=1.5+.9*S(s*.83+.6)+1.6*an; z=mitte.lerp(ORT[i]+V((0,0,.75*hoch)),.72*g); R_*=1-PLAN_[i].get('zoom',.38-.08*hoch)*g; ho=ho*(1-.55*g)+.75*.55*g; p=V((.05,.25,0))+V((R_*S(th),-R_*C(th),ho)); br=24.5-3*hin+(4-1.5*hoch)*g
    e_p,e_z=V((.35,-11.6,1.15)),V((.35,0,2.3)); p=p.lerp(e_p,u); z=z.lerp(e_z,u); br=br+(32-br)*u; r_=(.13*S(s*1.35)+.10*g*(1 if i%2 else -1))*(1-u); w=ruck(s)
    p=p+V((w*S(s*61),w*.5*S(s*47),w*S(s*73+1))); z=z+V((w*.5*S(s*67),0,w*.6*S(s*59))); return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),r_),br,(z-p).length
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=120; c.dof.use_dof=True; c.dof.aperture_fstop=2.0
leuchte('AREA',(0,-5,6.5),(0,1,3.6),70,'#ffd98a',2.5)
N=int(DAUER*FPS)+1; LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(int(OPT.get('von',0)),min(N,int(OPT.get('bis',9999))),int(OPT.get('schritt',1))))
if 'schlag' in OPT: LISTE=sorted({int(z*FPS)+q for z in SF for q in(-4,1)}|{N-1})
if 'teile' in OPT: LISTE=[N-1]
spur={}
def merk(b,f,p,q,g=None):
    l=spur.setdefault(b,[[],[],[],[]]); q=-q if l[2] and q.dot(l[2][-1])<0 else q; l[0].append(f); l[1].append(p); l[2].append(q); l[3].append(g)
WEIT=T_((0,1.3,0))
for i in LISTE:
    f=5+i*3
    for h in(-1,0,1):
        s=max(0,(i+h*.5)/FPS); t=zeit(s); j,u=lage(t); A,B_=LAGER[j],LAGER[j+1]
        for q,K_ in((0,KA['kn']),(1,NY['kn']),(len(HEER)+2,LKN)):
            for k,b in K_.items(): merk(b,f+h,*misch(A[q][k],B_[q][k],u))
        for n_,(F,_) in enumerate(HEER):
            for k,b in F['kn'].items(): merk(b,f+h,*misch(WEIT@A[n_+2][k],WEIT@B_[n_+2][k],u))
        p,q,_,_=kamera(s); merk(KAM,f+h,p,q)
        for d in TEILCH: merk(d['b'],f+h,*teilchen(d,t))
for b in LKN.values(): b.scale=(LMASS,)*3
from bpy_extras import anim_utils
for b,s in spur.items():
    ac=bpy.data.actions.new('a'); ad=b.animation_data_create(); sl=ac.slots.new('OBJECT',b.name); ad.action=ac; ad.action_slot=sl; cb=anim_utils.action_ensure_channelbag_for_slot(ac,sl)
    for pfad,W,n in(('location',s[1],3),('rotation_quaternion',s[2],4),('scale',s[3],3)):
        if W[0] is None: continue
        for a in range(n): fc=cb.fcurves.new(pfad,index=a); fc.keyframe_points.add(len(W)); co=np.empty(len(W)*2); co[0::2]=s[0]; co[1::2]=[w_[a] for w_ in W]; fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.ones(len(W),np.int32)); fc.update()
r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',4)); r.use_persistent_data=True; r.use_motion_blur='teile' not in OPT; r.motion_blur_shutter=.45
cy=sc.cycles; cy.samples=int(OPT.get('proben',8)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.06; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transparent_max_bounces=14; cy.transmission_bounces=1; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'; print('bereit',round(time.time()-t0,1),'Bilder',len(LISTE),'von',N,flush=True)
for i in LISTE:
    ziel=os.path.join(AUS,'%04d.png'%i)
    if os.path.exists(ziel) and 'teile' not in OPT: continue
    s=i/FPS; t=zeit(s); t1=time.time(); sc.frame_set(5+i*3); j,u=lage(t)
    for q,F in((0,KA),(1,NY)): tuch_setzen(F,LAGER[j][q]['tuch']*(1-u)+LAGER[j+1][q]['tuch']*u,t,LAGER[j][q]['B'].inverted()@LAGER[j][q]['H'])
    kp,kq,br,ab_=kamera(s); c.lens=br; c.dof.focus_distance=ab_; feuer_setzen(t); rauch_setzen(t)
    for (o_,m,z,k_),p_ in zip(STM,ORT): x_=min(1,1-(t-z)/.075) if t>=z-.004 else 0; o_.hide_render=x_<=0; o_.rotation_mode='QUATERNION'; o_.rotation_quaternion=kq@Quaternion((1,0,0),-P3/2); o_.location=p_+(kp-p_).normalized()*.35; o_.scale=(.2+.75*(1-max(0,x_))**.5,)*3; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9*max(0,x_)
    for n_,l in enumerate(FL): l.data.energy=(430+90*S(t*13+n_*2)+70*S(t*23+n_))
    BL.data.energy=0
    for h,p_ in zip(PLAN_,ORT):
        if 0<=t-h['t']+.005<.3: BL.location=p_+(kp-p_).normalized()*1.1; BL.data.energy=420*h['k']*math.exp(-(t-h['t']+.005)*17)
    for o_,m,z in HIEB: x_=max(0,1-(t-z+.05)/.16) if t>=z-.05 else 0; o_.hide_render=x_<=0; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5*x_; m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=min(.6,x_*.8)
    r.filepath=ziel; bpy.ops.render.render(write_still=True); print('BILD',i,round(s,2),round(time.time()-t1,1),flush=True)
if 'teile' in OPT:
    def wessen(o):
        while o:
            for n_,W in(('karmina',KA['kn']),('nyxara',NY['kn']),('lavinia',LKN)):
                if o in W.values(): return n_
            o=o.parent
    os.replace(ziel,os.path.join(AUS,'alle.png')); G={o:wessen(o) for o in sc.objects if o.type=='MESH' and not o.hide_render}
    for o,w_ in G.items(): o.hide_render=w_ is not None
    r.filepath=os.path.join(AUS,'leer.png'); bpy.ops.render.render(write_still=True); print('BILD leer',flush=True); r.film_transparent=True; r.image_settings.color_mode='RGBA'
    for wer in('karmina','lavinia','nyxara'):
        for o,w_ in G.items(): o.hide_render=w_ is None; o.is_holdout=w_ is not None and w_!=wer
        r.filepath=os.path.join(AUS,wer+'.png'); bpy.ops.render.render(write_still=True); print('BILD',wer,flush=True)
