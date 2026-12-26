# Film 1, letzte Einstellung: Alle drei kämpfen über das ganze Feld (rennen, springen, rutschen, werden geschleudert, ein Baum bricht), die Kamera kreist mit. Jeder Kamerastoß liegt auf einem gemessenen Treffer.
# Nach dem Dreierschlag werden sie auseinandergeworfen, stürmen wieder los, und genau da bleibt das Bild für die Teamwahl stehen.
# <blender-python> filmkreis.py <Ordner> [fps=24 breite=960 proben=8 kerne=4 bilder=.. von= bis= schritt=]   mess=1: nur Schlagplan nachmessen   teile=1: Schlussbild, je Königin freigestellt, und leer
import os,sys
D_=os.path.dirname(os.path.abspath(__file__)); Q_=open(D_+'/filmrettung.py').read(); __file__=D_+'/filmrettung.py'
a_=Q_.index('# ---------- Handlung vorrechnen'); b0=Q_.index('def abstand('); b1=Q_.index("gt=set()\nfor i in range(NSIM)"); c0=Q_.index('def lage(t):'); c1=Q_.index('# ---------- Kamera\n')
exec(Q_[:a_].replace('LMASS=.86','LMASS=.98')); HEER=[]
# ---------- Ablaufplan: Zeit, wer trifft womit wen, Treffpunkt, Wucht, Kamerawinkel in Grad (0 = von vorn, 90 = von rechts), Bildmitte
# 0 Anrennen, Klingen krachen, Nyxara rutscht weit zurück · 1 Sturzflug, Karmina springt weg, die Lanze reißt den Boden auf · 2 Nyxaras Sprunghieb, Rückwärtssalto
# 3 Karmina rennt einen Bogen und rammt · 4 Nyxara fliegt in den Baum, er bricht · 5 Karmina schleudert Lavinia zu Boden · 6 der Baum stürzt, beide retten sich
# 7 Nyxara springt über den Stamm, Karmina überschlägt sich · 8 alle drei, Druckwelle, neuer Anlauf bis zum Standbild
PLAN_=[dict(t=1.30,a=('K','0r'),b=('N','0r'),p=(.30,-.30,2.15),k=1.1,w=-720,m=(.3,0,1.9)),
       dict(t=2.75,a=('L','tip'),b=('boden',''),p=(-1.7,.1,.05),k=1.3,w=-632,m=(-2.0,-.7,1.4)),
       dict(t=3.75,a=('N','0r'),b=('K','0l'),p=(-1.15,-2.6,2.85),k=1.0,w=-545,m=(-1.0,-2.5,2.0)),
       dict(t=5.30,a=('K','kopf'),b=('N','kopf'),p=(2.75,.65,1.7),k=1.5,w=-478,m=(2.8,.9,1.6)),
       dict(t=6.10,a=('N','leib'),b=('baum',''),p=(3.7,8.1,1.9),k=1.5,w=-462,m=(3.5,6.2,2.2)),
       dict(t=7.10,a=('K','0l'),b=('L','tip'),p=(.75,.2,2.45),k=1.1,w=-392,m=(1.2,.3,2.3)),
       dict(t=7.85,a=('stamm',''),b=('boden',''),p=(2.3,3.2,.1),k=1.7,w=-297,m=(2.0,2.4,1.9)),
       dict(t=9.15,a=('N','0r'),b=('K','kopf'),p=(.4,-1.15,2.1),k=1.4,w=-262,m=(.2,-1.0,1.9)),
       dict(t=11.0,a=('L','tip'),b=('N','0l'),c=('K','0r'),p=(.10,-.05,2.55),k=2.0,w=-32,m=(.1,0,2.4))]
T=[h['t'] for h in PLAN_]; S_=T[8]-8.40; ENDE=9.75+S_; DT=1/120; NSIM=int(ENDE/DT)+3; P3=math.pi; H2=P3/2
GKL=[(0,.18),(.9,.08),(1.30,0),(2.3,.12),(2.8,.45),(3.3,.2),(3.75,.03),(4.0,.0),(4.35,-.35),(4.7,.05),(5.0,.85),(5.15,1.25),(5.30,1.50),(6.1,1.42),(6.7,2.35),(7.1,2.92),(7.3,2.5),(7.6,1.75),(8.2,1.6),(9.15,1.57),(9.45,1.2),(9.8,.6),(10.2,.35),(10.5,.5),(11.0,.0),(ENDE,0)]
GNL=[(0,P3+.2),(.9,P3+.1),(1.30,P3),(2.1,P3-.15),(2.6,P3+.25),(3.0,P3+.45),(3.3,P3+.2),(3.75,P3),(4.45,P3+1.3),(4.75,P3+H2),(5.30,P3+H2),(6.10,P3+H2+.08),(6.7,P3+H2-.2),(7.4,P3+H2-.5),(7.95,P3+.9),(8.3,P3+1.75),(8.75,P3+1.95),(9.15,P3+H2),(9.4,P3+2.0),(9.8,P3+2.75),(10.05,P3+2.9),(10.45,P3+6.05),(10.7,P3+6.28),(ENDE,P3+TAU)]
def gk(t): return bahn(GKL,t)
def gn(t): return bahn(GNL,t)
def dreh2(v,g): return V((v[0]*C(g)-v[1]*S(g),v[0]*S(g)+v[1]*C(g),v[2]))
def puls(t,z,auf,schlag,nach,v=.36,n=.55): return bahn([(z-v-.16,0),(z-v*.5,auf),(z,schlag),(z+.09,nach),(z+.09+n,0)],t)   # ausholen, schlagen, nachgeben
def summe(t,L): return sum(puls(t,*q) for q in L)
def bogen_(t,a,b,h): u=(t-a)/(b-a); return 4*h*u*(1-u) if 0<u<1 else 0   # Flugbahn
def zwischen(t,*L): return 1 if any(a<=t<b for a,b in L) else 0
def dreher(t,a,b,w): u=max(0,min(1,(t-a)/(b-a))); u=u*u*(3-2*u); return w*u if u<1 else 0   # volle Drehung, danach wieder 0
OFF=[]   # kleine Ortskorrekturen, damit Rammstoß und Aufprall wirklich berühren: (wer, Zeit, Vektor)
def versatz(wer,t): v=V((0,0,0)); [v.__iadd__(o*max(0,1-abs(t-z)/.4)**2*(1+2*min(1,abs(t-z)/.4))) for w_,z,o in OFF if w_==wer]; return v
ENDK,ENDN=regie_k(3.04),regie_n(2.9)   # Schlusshaltung aus der bestätigten Teamwahl
def ein(t): u=max(0,min(1,(t-9.0-S_)/.75)); return u*u*(3-2*u)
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
        if r_ in h and h[r_][1] in('0r','0l'): w_=h[r_][0]; ZIELE[n_,h[r_]]=V(h['p'])+dreh2(((.40 if w_=='K' else -.45),0,.35),gk(h['t']) if w_=='K' else gn(h['t'])-P3)   # Spitze reicht über den Treffpunkt hinaus
def waffe(wer,k,t,wache,w0):   # Wache halten, zum Schlag ausholen, durchziehen, abprallen
    p,w=V(wache),w0; sg=1 if wer=='K' else -1
    for (n_,q),Z in ZIELE.items():
        if q!=(wer,k): continue
        h=PLAN_[n_]; z=h['t']; g0=gk(z) if wer=='K' else gn(z)-P3; greift=h['a']==q or 'c' in h; weg=dreh2((-sg*(1.0 if greift else .45),(-.35 if k=='0r' else .35)*(1 if greift else .4),1.15 if greift else .35),g0); rueck=dreh2((-sg*(.75 if greift else .55),(-.2 if k=='0r' else .2),(.45 if greift else -.35)),g0)
        g=bahn([(z-.46,0),(z-.24,1),(z+.10,1),(z+.40,0)],t); weg_=bahn([(z-.46,weg*.6),(z-.20,weg),(z-.07,weg*.45),(z,weg*0),(z+.025,-weg*.04),(z+.13,rueck),(z+.55,rueck*.6)],t); p=p.lerp(Z+weg_,g); w=max(w,g)
    return (tuple(p),w)
KP=[(0,-9.0,-1.6),(.6,-5.7,-.75),(1.0,-2.95,-.1),(1.30,-1.40,0),(1.46,-1.9,0),(1.9,-2.05,.1),(2.38,-1.75,.05),(2.55,-2.35,-.95),(2.78,-3.2,-2.2),(3.05,-3.75,-2.75),(3.35,-3.45,-2.65),(3.75,-2.9,-2.5),(3.98,-3.3,-2.5),(4.35,-2.4,-3.25),(4.7,-.3,-4.05),(5.0,1.7,-3.2),(5.15,2.35,-1.9),(5.30,2.65,-.40),(5.5,2.68,-.30),(6.1,2.5,-.5),(6.7,2.45,-.3),(7.1,2.4,-.2),(7.42,2.3,-.35),(7.78,1.3,-2.85),(8.1,.9,-3.6),(8.6,.7,-3.0),(9.15,.5,-2.3),(9.45,-1.6,-3.1),(9.8,-3.5,-3.35),(10.15,-4.6,-3.05),(10.4,-4.4,-2.4),(10.75,-2.9,-.85),(11.0,-1.50,0),(11.22,-3.2,.1),(11.55,-4.3,.25),(11.85,-4.1,.25),(12.15,-2.95,.25),(ENDE,-2.55,.25)]
NP=[(0,9.0,2.0),(.6,5.6,.9),(1.0,3.4,.1),(1.30,2.05,0),(1.50,3.1,.05),(2.1,5.3,.3),(2.6,5.4,0),(3.0,4.4,-1.1),(3.28,3.0,-1.9),(3.75,.6,-2.5),(4.1,1.7,-.9),(4.45,2.7,.7),(4.75,2.95,1.5),(5.30,2.9,1.75),(5.7,3.15,3.9),(6.10,3.4,5.6),(6.3,3.35,5.25),(6.7,3.35,5.2),(7.42,3.2,5.0),(7.95,-.4,4.2),(8.3,-.95,3.6),(8.72,-.35,2.7),(9.15,.5,.70),(9.4,.95,.05),(9.8,3.0,-1.0),(10.2,4.7,-1.1),(10.5,4.8,-.7),(11.0,2.05,0),(11.22,3.9,.1),(11.55,5.0,.25),(11.85,4.85,.25),(12.15,3.95,.25),(ENDE,3.55,.25)]
KX,KY=[(a,b) for a,b,_ in KP],[(a,c) for a,_,c in KP]; NXK,NYK=[(a,b) for a,b,_ in NP],[(a,c) for a,_,c in NP]
def kreis_k(t):
    o=versatz('K',t); x,y,g=bahn(KX,t)+o.x,bahn(KY,t)+o.y,gk(t); W=lambda dx,dy,dz:tuple(V((x,y,0))+dreh2((dx,dy,dz),g)); s1=S(t*5.1)*.09; w0=bahn([(0,0),(.9,0),(1.1,.9),(2.3,.9),(2.45,0),(3.1,0),(3.4,.9),(4.05,.9),(4.3,0),(6.4,0),(6.8,.9),(7.32,.9),(7.44,0),(8.2,0),(8.6,.9),(9.17,.9),(9.27,0),(10.5,0),(10.8,.9),(ENDE,.9)],t); renn=zwischen(t,(0,1.0),(4.25,5.2),(10.4,10.8))
    nick=.14+.03*S(t*3.3)+.10*renn*S(t*17)+summe(t,[(T[0],.30,.12,.22),(T[1]-.33,.25,-.30,-.2,.2,.3),(T[2],.10,.02,-.34),(T[3],.42,.50,.10,.4,.6),(T[5],.05,.38,.24),(T[6]-.4,.2,-.3,-.2,.2,.4),(T[7],.02,0,-.55,.3,.5),(T[8],-.16,.36,.50,.40,.5)])
    roll=.05*S(t*2.2)+summe(t,[(T[0],.10,-.12,-.05),(T[1]-.1,-.1,.38,.25,.3,.4),(T[2],.05,.10,-.22),(T[5],-.18,.20,.10),(T[6],.05,-.25,-.15),(T[8],.08,-.05,.12)])+bahn([(4.3,0),(4.7,.24),(5.05,.10),(5.3,0)],t)   # legt sich in die Kurve
    z=.02+o.z+bogen_(t,2.40,2.80,.95)+bogen_(t,7.42,7.80,.8)+bogen_(t,9.17,9.55,1.15)+bogen_(t,9.55,9.85,.45)+summe(t,[(T[0],-.10,.14,-.10),(T[1]-.33,-.30,.0,.0,.25,.1),(T[2],-.05,-.10,-.35),(T[3],-.28,-.10,.05),(T[5],-.16,.22,-.06),(T[8],-.22,.26,.12)])-.22*zwischen(t,(2.85,3.0),(7.85,8.05),(9.9,10.1))
    kopf=(.02+summe(t,[(T[0],.2,-.15,.25),(T[1]-.35,-.5,-.55,.1),(T[2],-.2,.1,-.3),(T[3],.45,.40,-.35),(T[5],.15,.35,.2),(T[6]-.35,-.5,-.45,0),(T[7],.25,.1,-.85,.3,.5),(T[8],-.1,.25,.45)]),.12*S(t*2.7)+summe(t,[(T[5],.1,.35,.1),(T[7],0,0,-.4)]))
    kief=.35+.2*S(t*6)+summe(t,[(T[0],.6,-.2,.7),(T[3],.2,-.2,.9),(T[5],.6,.0,.7),(T[7],.1,.2,.8),(T[8],.6,.1,.6)])
    d=dict(x=x,y=y,z=z,nick=nick,roll=roll,gier=g,kopf=kopf,kief=kief,leib=(.02-.6*(nick-.14),.12*S(t*2.4)-.5*summe(t,[(T[5],-.3,.5,.2)])),fuhl=-.15-.35*renn+summe(t,[(z_,-.3,.1,.35) for z_ in T]),luft=zwischen(t,(2.40,2.80),(7.42,7.80)),rutsch=zwischen(t,(1.32,1.55),(2.80,3.12),(3.77,4.0),(7.80,8.15),(9.85,10.2),(11.02,11.5)),wurf=zwischen(t,(9.17,9.85)),rolle=dreher(t,9.17,9.85,TAU),salto=0)
    d['hand']={'0r':waffe('K','0r',t,W(1.75,-.85,1.75+s1),w0),'0l':waffe('K','0l',t,W(1.70,.85,1.65-s1),w0)}; return zum_ende(d,ENDK,-1.0,t)
def kreis_n(t):
    o=versatz('N',t); x,y,g=bahn(NXK,t)+o.x,bahn(NYK,t)+o.y,gn(t); B=lambda dx,dy,dz:tuple(V((x,y,0))+dreh2((-dx,-dy,dz),g-P3)); s1=S(t*4.3)*.10; w0=bahn([(0,0),(.8,0),(1.0,1),(1.36,1),(1.5,.3),(2.2,.6),(2.7,0),(3.25,0),(3.4,1),(3.8,1),(3.9,0),(4.6,0),(4.95,1),(5.31,1),(5.4,0),(8.6,0),(8.85,1),(9.2,1),(9.4,0),(10.5,0),(10.75,1),(ENDE,1)],t); renn=zwischen(t,(0,1.0),(2.6,3.25),(8.35,8.72),(9.45,10.0))
    nick=.16+.03*S(t*2.9)+.08*renn*S(t*15)+summe(t,[(T[0],.26,.08,-.18),(T[2]-.45,.35,-.30,-.2,.2,.2),(T[2],-.25,.36,.10),(T[3],-.05,-.05,-.55,.3,.5),(T[7]-.4,.35,-.3,-.2,.2,.2),(T[7],-.3,.40,.2),(T[8],-.14,.30,.52,.40,.5)])
    z=.05+o.z+bogen_(t,3.28,4.02,1.15)*zwischen(t,(0,3.75))+(bahn([(3.75,1.05),(4.1,2.0),(4.45,.0)],t) if 3.75<=t<4.45 else 0)+(bahn([(5.30,.05),(5.70,1.55),(6.10,1.0),(6.30,.5),(6.55,-.25),(7.0,-.22),(7.42,-.05)],t) if 5.30<=t<7.42 else 0)+bogen_(t,8.72,9.42,1.05)+summe(t,[(T[0],-.12,.18,-.08),(T[2]-.45,-.3,0,0,.25,.1),(T[7]-.42,-.3,0,0,.25,.1),(T[8],-.24,.28,.16)])-.30*zwischen(t,(4.45,4.7),(7.5,7.95))
    d=dict(x=x,y=y,z=z,nick=nick,roll=.04*S(t*1.9)+summe(t,[(T[0],-.1,.1,.05),(T[2],0,.12,.1),(T[7],.14,-.14,-.05),(T[8],0,0,-.1)])+bahn([(6.1,0),(6.6,.22),(7.3,.12),(7.6,.42),(7.95,.30),(8.2,0)],t)+bahn([(9.9,0),(10.2,-.32),(10.5,0)],t),gier=g,kopf=(0,0),kief=.35+.25*S(t*5)+summe(t,[(z_,.5,-.1,.4) for z_ in T]),leib=(-.4*(nick-.16),.10*S(t*2.1)),fuhl=0,luft=zwischen(t,(3.28,3.78),(8.72,9.40)),rutsch=zwischen(t,(1.32,2.15),(4.45,4.85),(7.45,8.0),(10.0,10.5),(11.02,11.5)),wurf=zwischen(t,(3.80,4.45),(5.31,6.55)),salto=dreher(t,3.78,4.45,-TAU)+bahn([(5.3,0),(5.75,-.75),(6.10,-.50),(6.55,0)],t),rolle=dreher(t,5.32,6.02,TAU))
    d['hand']={'0r':waffe('N','0r',t,B(1.35,-1.0,3.0+s1),w0),'0l':waffe('N','0l',t,B(1.30,1.0,2.9-s1),w0)}; return zum_ende(d,ENDN,.85,t)
# ---------- Lavinia: Lage zum Stich so, dass die Lanzenspitze genau im Treffpunkt liegt
STICH=[T[1],T[5],T[8]]; UMW=(V((.05,1.25,3.38)))
def dreh_l(t):
    g=bahn([(0,-.6),(1.6,-1.9),(2.2,-2.35),(2.75,-2.5),(3.4,-2.3),(4.6,-1.3),(6.0,-.35),(7.1,-.12),(7.6,-.45),(8.3,-.6),(9.6,-1.0),(10.75,-1.62),(11.0,-1.57),(ENDE,-1.36)],t); n=.06*S(t*2.3)+summe(t,[(z,.10,-.24,-.10) for z in STICH])*(1-ein(t))+.10*ein(t)+bahn([(1.7,0),(2.35,.75),(2.62,.35),(2.75,0)],t)+bahn([(7.4,0),(7.62,.30),(8.0,.16),(8.5,-.25),(9.0,0)],t)
    r_=.10*S(t*2.9)+summe(t,[(T[1],.2,0,.15),(T[8],0,0,.2)])+dreher(t,7.12,7.62,TAU)+bahn([(7.6,0),(7.72,.55),(8.1,.42),(8.5,.1),(8.8,0)],t); be=.15+.08*S(t*3.1)+summe(t,[(z,-.35,1.50,1.25,.40,.45) for z in STICH]); return g,n,r_*(1-ein(t)),be*(1-ein(t))+.0*ein(t)
def rumpf_l(t,p):
    g,n,r_,be=dreh_l(t); M=T_(p)@Rz(g)@Ry(n)@Rx(r_)@Matrix.Scale(LMASS,4)@T_(-LMIT); return M,M@um(LTAILLE,Ry(-be))
def ort(z,p): return V(p)-(rumpf_l(z,V((0,0,0)))[1]@LSPITZE)
O=[ort(PLAN_[i]['t'],PLAN_[i]['p']) for i in(1,5,8)]; print('Lavinia am Stich',[tuple(round(q,2) for q in o) for o in O],flush=True)
LXK=[(0,(3.6,5.6,8.2)),(.9,(1.8,3.6,5.6)),(1.6,(1.6,3.0,5.4)),(2.2,O[0]+V((1.1,1.3,3.3))),(2.5,O[0]+V((.45,.5,1.5))),(2.75,O[0]),(2.95,O[0]+V((-.02,0,.05))),(3.15,O[0]+V((.15,.3,.7))),(3.6,(-1.4,2.2,3.6)),(4.6,(-3.4,3.0,4.7)),(5.8,(-5.2,1.9,4.5)),(6.6,O[1]+V((-2.6,.7,1.2))),(6.9,O[1]+V((-1.0,.25,.55))),(7.10,O[1]),(7.28,O[1]+V((-1.6,.5,.5))),(7.60,(-3.7,1.2,.95)),(7.75,(-4.4,1.3,.80)),(8.1,(-5.6,1.45,.74)),(8.45,(-5.8,1.6,.95)),(9.0,(-5.1,2.2,2.8)),(9.7,(-3.0,2.9,4.6)),(10.5,O[2]+V((-.4,1.3,1.5))),(10.8,O[2]+V((0,.5,.6))),(11.0,O[2]),(11.18,O[2]+V((0,1.1,1.0))),(11.55,(.0,2.3,4.55)),(11.9,(.0,1.6,3.85)),(ENDE,UMW)]
def lage_l(t):
    p=bahn(LXK,t); nah=min(abs(t-z) for z in STICH); p=p+V((.05*S(t*3.1),.06*S(t*2.3),.08*S(t*4.2)))*min(1,nah/.35)*(1-ein(t)); return rumpf_l(t,p)
def knochen_l(t):
    B_,H_=lage_l(t); X={'B':B_,'H':H_}
    for e,k in((1,'FLl'),(-1,'FLr')): X[k]=B_@um(V((0,e*.27,1.56)),Rx(e*(.12+.55*S(t*TAU*10.5)))@Rz(-e*.18*S(t*TAU*10.5+1.2)))
    return X
# ---------- Vorrechnen, Treffer messen, Schlagziele nachstellen, bis die Waffen sich wirklich berühren
def glied(wer,k,XK,XN,t):   # Waffe als Strecke
    if wer=='L': p=lanze(t); B_,H_=lage_l(t); return p,p.lerp(H_@(LTAILLE+Matrix.Rotation(-1.0,3,'Y')@V((-2.3,0,0))),1)
    if wer in('boden','stamm'): return None
    if wer=='baum': return V((3.7,8.6,.4)),V((3.7,8.6,4))
    if k=='leib': return XN['H']@V((-2.75,0,1.5)),XN['H']@V((-1.7,0,1.75))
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
        XK,XN=L[int(round(h['t']/DT))]; g={r_:glied(*h[r_],XK,XN,h['t']) for r_ in 'abc' if r_ in h}; E.append({r_:(naechste(*g['a'],*g[r_]) if g['a'] and g[r_] else (max(0,(g['a'][0].z if g['a'] else 0)-.12),V(h['p']),V(h['p']))) for r_ in 'bc' if r_ in g})
        if h['b'][0]=='baum': l,p,q=E[-1]['b']; E[-1]['b']=(abs(l-.42),p,q+(p-q).normalized()*.42)   # bis an die Rinde
    return E
for runde in range(9):
    L=rechnen(); E=messen(L); print('Runde',runde,'Abstand',[tuple(round(v[0],3) for v in e.values()) for e in E],flush=True)
    if max(v[0] for e in E for v in e.values())<.05: break
    for n_,(h,e) in enumerate(zip(PLAN_,E)):
        for r_,(l,p,q) in e.items():   # p auf der Waffe des Angreifers, q auf der des Gegners
            A_,B__=h['a'],h[r_]
            if B__[0] in('boden','baum') or A_[1]=='kopf':
                if A_[0] in 'KN': OFF.append((A_[0],h['t'],(q-p)*.9))
                continue
            if A_[0]=='L' or B__[1] in('kopf','tip'): Z=(n_,B__ if A_[0]=='L' else A_); ZIELE[Z]=ZIELE[Z]+((p-q) if A_[0]=='L' else (q-p))*1.15
            else: ZIELE[n_,A_]=ZIELE[n_,A_]+(q-p)*.6; ZIELE[n_,B__]=ZIELE[n_,B__]+(p-q)*.6
ORT=[e['b'][1].lerp(e['b'][2],.5) for e in E]
for h,p,e in zip(PLAN_,ORT,E): print('TREFFER %.2f  %s gegen %s  Abstand %s  Ort %s'%(h['t'],h['a'],h['b'],[round(v[0],3) for v in e.values()],tuple(round(q,2) for q in p)),flush=True)
# Körper dürfen sich nicht durchdringen
for i in range(0,NSIM,12):
    XK,XN=L[i]; d=(XN['B']@V((.6,0,1.1))-XK['B']@V((.8,0,1.4))).length
    if d<.9 and abs(i*DT-T[3])>.2: print('ZU NAH %.2f Abstand %.2f'%(i*DT,d))
    t=i*DT; B_,H_=lage_l(min(t,ENDE)); LP=[B_@V((.2,0,1.3)),H_@V((-1.2,0,.6))]
    for w_,Q2 in(('Karmina',[XK['K']@V((.95,0,1.6)),XK['B']@V((0,0,1.2)),XK['H']@V((-1.5,0,1.1))]),('Nyxara',[XN['B']@V((.6,0,1.1)),XN['H']@V((-1.4,0,1.6))])):
        d=min((a-b).length for a in LP for b in Q2)
        if d<1.05: print('LAVINIA ZU NAH an',w_,'%.2f Abstand %.2f'%(t,d))
assert max(v[0] for e in E for v in e.values())<.12,'Waffen berühren sich nicht'
if 'mess' in OPT: sys.exit()
exec(Q_[b0:b1]); LAGER=[]; HL_=None
for i,(XK,XN) in enumerate(L):
    t=min(ENDE,i*DT); HL=[l_.schritt(t+6,DT) for _,l_ in HEER]; LAGER.append((XK,XN,*[{k:v.copy() for k,v in h.items() if k!='tuch'} for h in HL],knochen_l(t)))
def brocken(t,p,n,v,streu,gr,a='brocken'):   # Erdklumpen und Holz: fliegen, fallen, bleiben liegen
    for _ in range(n): w=RZ.uniform(0,TAU); q=RZ.uniform(.3,1)*streu; TEILCH.append(dict(t=t+RZ.uniform(0,.03),p=V(p)+V((C(w)*.2,S(w)*.2,0)),v=V(v)+V((C(w)*q,S(w)*q,RZ.uniform(.5,1.3)*streu)),l=99,g=RZ.uniform(*gr),a=a,ph=RZ.uniform(0,9)))
for n_,(h,p) in enumerate(zip(PLAN_,ORT)):
    t,k=h['t'],h['k']
    if n_ in(1,6):   # Lanze und Baumkrone schlagen in den Boden
        STERNE.append((t,V(p),.8 if n_==1 else .01)); brocken(t,p,46,(0,0,1.2),3.4,(.05,.17)); [spritz(t,V(p)+V((RZ.uniform(-.5,.5),RZ.uniform(-.5,.5),0)),24,(0,0,3.0),'erde',3.2,(.6,1.3),(.02,.07)) for _ in range(5)]; spritz(t,p,60,(0,0,2.2),'glut',3.6,(.5,1.3),(.012,.034)); continue
    mehr(t,p,k*.9); funken(t,p,int(46*k),(0,0,1.4),'funke',3.6,(.25,.65),(.008,.022))
    if 'kopf' in h['b'][1]: funken(t,p,30,(0,0,1.8),'glut' if h['b'][0]=='K' else 'funke',2.8,(.4,1.0),(.010,.028))
PIV=V((3.7,8.6,2.1)); RICHT=V((-.25,-.968,0)); FALLW=1.86
brocken(T[4],PIV,34,(-.3,-1.4,1.2),3.0,(.04,.13),'holz'); spritz(T[4],PIV,70,(0,-1,2.0),'glut',3.8,(.6,1.5),(.012,.036))
for i in range(9): q=PIV+RICHT*(1.2+i*.62); q.z=.1; spritz(T[6]+.01*i,q,16,(0,0,1.8),'erde',2.2,(.6,1.2),(.02,.07)); spritz(T[6]+.01*i,q,10,(0,0,2.4),'glut',2.6,(.6,1.6),(.012,.034)); brocken(T[6],q,5,(0,0,.8),2.0,(.03,.10),'holz')
for wer,a,b_ in((1,1.32,2.1),(0,2.80,3.08),(1,4.45,4.80),(1,7.48,7.95),(0,7.80,8.12),(0,9.85,10.15),(1,10.0,10.45),(0,11.02,11.4),(1,11.02,11.4)):   # Rutschspuren: aufgewühlte Erde bleibt liegen
    t=a
    while t<b_:
        X=LAGER[int(t/DT)][wer]['B']; v=(LAGER[int(t/DT)+6][wer]['B'].translation-X.translation)/(6*DT); m_=min(1,v.length/4)
        for e in(-1,1): q=X@V((RZ.uniform(-.7,.7),e*RZ.uniform(.75,1.15),0)); q.z=.03; brocken(t,q,2 if m_>.3 else 0,v*.35,1.0,(.03,.10)); spritz(t,q,int(7*m_),v*.45+V((0,0,1.4)),'erde',1.3,(.4,.9),(.015,.05))
        t+=.03
for t,q,k in((T[7]+.40,LAGER[int(9.55/DT)][0]['B'].translation,1),(9.85,LAGER[int(9.85/DT)][0]['B'].translation,.8),(7.62,lage_l(7.62)[0].translation,1.2)): q=V((q.x,q.y,.06)); brocken(t,q,int(20*k),(-1.2,0,.6),2.2,(.04,.13)); spritz(t,q,int(60*k),(-1,0,2.0),'erde',2.6,(.5,1.1),(.02,.06))
for i in range(12): q=lage_l(7.64+i*.035)[0].translation; brocken(7.64+i*.035,(q.x,q.y+RZ.uniform(-.4,.4),.04),2,(-1.0,0,.4),1.0,(.03,.10)); spritz(7.64+i*.035,(q.x,q.y,.05),9,(-1.6,0,1.4),'erde',1.5,(.4,.9),(.015,.05))
for t,wer in((1.05,0),(1.08,1),(5.20,0),(3.25,1),(2.38,0),(8.70,1)):   # Absprung und Bremsen
    p=LAGER[int(t/DT)][wer]['B'].translation; [spritz(t,(p.x+q*.3,p.y+RZ.uniform(-.8,.8),.06),12,(0,0,1.4),'erde',1.7,(.45,.9),(.02,.055)) for q in range(-2,3)]
gt=set(); TREFF={}; SCHNITT=FUEHL=BEIN2=BEIN3=99
S3=Q_[c0:c1]; i_=S3.index("for k_,a,b_ in(('0l',SCHNITT-.10"); S3=S3[:i_]+S3[i_:].replace(S3[i_:S3.index('\n',i_)],'for k_,a,b_ in():',1); S3=S3.replace("asche=('#ff9a4a',9)","asche=('#ff9a4a',9),brocken=('#3a2418',0),holz=('#2a140c',0)",1).replace("if a=='erde' else 0","if a in('erde','brocken','holz') else 0",1).replace("    if s<0 or s>d['l']:","    if d['a'] in('brocken','holz'):\n        if s<0: return V((0,0,-30)),Quaternion(),(.001,)*3\n        tl=(d['v'].z+math.sqrt(max(0,d['v'].z**2+19*d['p'].z)))/9.5; e=min(s,tl); r=d['g']; p=d['p']+d['v']*e; p.z=max(r*.35,d['p'].z+d['v'].z*e-4.75*e*e); return p,Quaternion((S(d['ph']),C(d['ph']*2),S(d['ph']*3)+.1),d['ph']+e*9),((r*3.2,r*.6,r*.5) if d['a']=='holz' else (r*1.25,r,r*.8))\n    if s<0 or s>d['l']:",1); assert 'brocken' in S3 and '19*d' in S3; exec(S3)
stg.hide_render=stf.hide_render=True
# Der Baum rechts hinten bricht: Stumpf und Krone getrennt, die Krone kippt über den Stumpf
import bmesh
BA=min([o for o in sc.objects if o.name.startswith('baum')],key=lambda o:(sum((v.co for v in o.data.vertices),V((0,0,0)))/len(o.data.vertices)-V((3.7,8.6,4.5))).length)
def bruch(oben):
    me=BA.data.copy(); b=bmesh.new(); b.from_mesh(me); weg=[v for v in b.verts if (v.co.z>=PIV.z+.28*S(math.atan2(v.co.y-8.6,v.co.x-3.7)*3+1))!=oben]; bmesh.ops.delete(b,geom=weg,context='VERTS'); b.to_mesh(me); b.free(); o=bpy.data.objects.new('bruch',me); sc.collection.objects.link(o)
    n=Netz(stoff('splitter',.85,bump=.6,bs=20,fleck=.3)); rz=random.Random(4)
    for i in range(15): w=i/15*TAU; q=rz.uniform(.10,.40); a=PIV+V((C(w)*q,S(w)*q,-.25 if not oben else .25)); l=rz.uniform(.35,.95)*(-1 if oben else 1); _ro(n,[a,a+V((C(w)*.04,S(w)*.04,l*.6)),a+V((C(w)*.08,S(w)*.08,l))],lambda t:.085*(1-t)+.004,hx('#7a4526') if i%3 else hx('#4a2614'),7)
    s_=_fe(n,'splitter'); return o,s_
STUMPF,KRONE=bruch(False),bruch(True)
def kipp(t):
    u=max(0,min(1,(t-6.42)/(T[6]-6.42))); w=FALLW*u**2.3+(.05*S((t-T[4])*34)*math.exp(-(t-T[4])*5)+.07*min(1,(t-T[4])/.2) if t>T[4] else 0)*(1-u)
    if t>T[6]: w=FALLW-.10*math.exp(-(t-T[6])*6)*abs(S((t-T[6])*11))
    return Quaternion(V((0,0,1)).cross(RICHT),w)
KRAT=[]
for t_,p_,r_ in((T[1],V(PLAN_[1]['p']),1.0),(T[8],V((.1,0,0)),1.9),(7.62,V((-3.8,1.2,0)),.8)):   # aufgerissene Erde: Wall mit dunkler Mulde
    n=Netz(stoff('krater',.95,bump=.7,bs=22,fleck=.4)); RI,WI_=9,44; g=[]; rz=random.Random(int(r_*50))
    for j in range(RI+1):
        u=j/RI*1.45; g.append([_pt(n,V((C(i/WI_*TAU)*u*r_*(1+.12*noise.noise(V((C(i/WI_*TAU)*2,S(i/WI_*TAU)*2,r_)))),S(i/WI_*TAU)*u*r_,.012+(.20*math.exp(-((u-1)/.20)**2)*(1+1.1*noise.noise(V((C(i/WI_*TAU)*3,S(i/WI_*TAU)*3,u*4+r_)))) if u<1.45 else -.02))),mi(hx('#0a0504'),hx('#4a2c1c'),max(0,min(1,(u-.35)*1.3+.25*noise.noise(V((i*.7,u*5,1))))))) for i in range(WI_)])
    for j in range(RI):
        for i in range(WI_): n.f.append((g[j][i],g[j+1][i],g[j+1][(i+1)%WI_],g[j][(i+1)%WI_]))
    o_=_fe(n,'krater'); o_.location=(p_.x,p_.y,.02); KRAT.append((o_,t_))
# Sichel auf dem echten Weg der Waffe
for h,p in zip(PLAN_,ORT):
    for r_ in 'abc':
        if r_ not in h or (r_!='a' and 'c' not in h) or h[r_][1] not in('0r','0l'): continue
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
    if 2.42<t<2.72: r=min(r,.45+.55*abs(t-2.57)/.15)   # Zeitlupe, während sie der Lanze ausweicht
    if 7.55<t<7.80: r=min(r,.55+.45*abs(t-7.68)/.13)   # und unter dem Baum hindurchrutscht
    return r*max(.02,min(1,(ENDE-t)/.16))
while ZT[-1]<ENDE-.004 and len(ZT)<20000: ZT.append(ZT[-1]+DS*tempo_(ZT[-1]))
ZT=np.array(ZT); ENDF=len(ZT)*DS; DAUER=ENDF+STEH
def zeit(s): return float(np.interp(s/DS,np.arange(len(ZT)),ZT))
def film(t): return float(np.searchsorted(ZT,t))*DS
SF=[film(z) for z in T]; print('Treffer im Film bei',[round(v,2) for v in SF],'Dauer',round(DAUER,2),flush=True)
# ---------- Kamera: kreist durch, wird am Treffer ruhiger, stößt beschleunigt hinein und ist genau beim Aufprall am nächsten
WI=[(0,-800)]
for h,s in zip(PLAN_,SF): WI+=[(s-.16,h['w']-7),(s+.24,h['w']+7)]
WI+=[(ENDF-.10,0),(DAUER,0)]
MIT=[(0,V((-.5,.2,1.7)))]+[(s+.05,V(h['m'])) for h,s in zip(PLAN_,SF)]+[(film(9.9),V((-.2,-1.2,1.9))),(film(8.25),V((.3,.4,1.6))),(ENDF,V((.35,.2,2.3)))]; MIT.sort(key=lambda q:q[0])
def stoss(s):
    g,n_=0,0
    for i,z in enumerate(SF):
        d=s-z; k=min(1,.72+.22*PLAN_[i]['k']); halt=.10 if PLAN_[i]['k']<1.5 else .34; v=(max(0,1+d/.42)**2.6 if d<0 else 1 if d<halt else (lambda u:1-u*u*(3-2*u))(min(1,(d-halt)/.55)))*k
        if v>g: g,n_=v,i
    return g,n_
def ruck(s): return sum((.13 if h['k']<1.5 else .30)*h['k']**.5*math.exp(-(s-z)*8) for h,z in zip(PLAN_,SF) if s>=z)
def kamera0(s):
    th=math.radians(bahn(WI,s)); hin=(1-C(th))/2; g,i=stoss(s); u=max(0,min(1,(s-(SF[8]+.45))/(ENDF-.1-SF[8]-.45))); u=u*u*(3-2*u); an=max(0,1-s/1.0)
    mitte=bahn(MIT,s); weit=max((LAGER[int(t_/DT)][q]['B'].translation-V((mitte.x,mitte.y,0))).length for q in(0,1) for t_ in(zeit(s),)); R_=6.6+.42*max(0,min(6,weit-2))-1.0*hin+2.2*an*an; ho=1.35+.8*S(s*.83+.6)+1.4*an; z=mitte.lerp(ORT[i]+V((0,0,.35)),.45*g); R_*=1-.26*g; ho=ho*(1-.5*g)+.7*.5*g; p=V((mitte.x,mitte.y,0))+V((R_*S(th),-R_*C(th),ho)); p.y=p.y if p.y<5.6 else 5.6+1.2*math.tanh((p.y-5.6)/1.2); p.x=max(-11.5,min(11.5,p.x)); br=23+3.5*g
    e_p,e_z=V((.35,-11.6,1.15)),V((.35,0,2.3)); p=p.lerp(e_p,u); z=z.lerp(e_z,u); br=br+(32-br)*u; r_=(.13*S(s*1.35)+.10*g*(1 if i%2 else -1))*(1-u); w=ruck(s)
    return p,z,br,r_,w,u
# Kamera hält Abstand zu Körpern und Bäumen und wählt den Ausschnitt so, dass beide Kämpferinnen im Bild bleiben. Einmal vorgerechnet und geglättet
BAUMORT=[(-7.8,7.9),(-2.8,9.4),(3.7,8.6),(9.4,7.4),(6.6,12.2),(-12.2,9.8),(-14.6,3),(14.8,2.2),(-15,-4.6),(15.2,-5.4),(-11.2,-12.6),(-4.6,-15),(2.6,-14.4),(8.6,-13.6),(12.8,-10.2)]
def koerper_(s):
    X=LAGER[min(NSIM-1,int(zeit(s)/DT))]; B_,H_=lage_l(min(ENDE,zeit(s))); return [X[0]['B']@V((.5,0,1.4)),X[0]['H']@V((-1.5,0,1.1)),X[1]['B']@V((.2,0,1.2)),X[1]['H']@V((-1.4,0,1.6)),B_@V((.2,0,1.3)),H_@V((-1.2,0,.6))]
RATE=60; KA_N=int(DAUER*RATE)+2; KTAB=[]; MIN_=[4.2,3.9,4.2,4.1,3.0,2.9]
for i in range(KA_N):
    s=i/RATE; p,z,br,r_,w,u=kamera0(s); KO=koerper_(s)
    for _ in range(4):
        for q,m in zip(KO,MIN_):
            d=p-q; m=m*(1-u); 
            if d.length<m: d.z*=.35; p=p+d.normalized()*(m-(p-q).length)
        for x_,y_ in BAUMORT:
            d=V((p.x-x_,p.y-y_,0))
            if d.length<1.5: p=p+d.normalized()*(1.5-d.length)
    p.z=max(.45,p.z); KTAB.append((*p,*z,r_,w,u,br))
KTAB=np.array(KTAB); GW=np.exp(-.5*(np.arange(-15,16)/6.0)**2); GW/=GW.sum()
def glatt(a): return np.convolve(np.pad(a,15,mode='edge'),GW,'valid')
for k_ in(0,1,2,3,4,5,6): KTAB[:,k_]=glatt(KTAB[:,k_])
LIN=[]
for i in range(KA_N):   # Brennweite: weit genug für beide Kämpferinnen
    p,z=V(KTAB[i,:3]),V(KTAB[i,3:6]); Q=(z-p).to_track_quat('-Z','Y').inverted(); KO=koerper_(i/RATE); tx=.1
    for q in KO[:4]:
        v=Q@(q-p); t_=-v.z
        if t_>.6: tx=max(tx,(abs(v.x)+1.0)/t_,(abs(v.y)+.8)/t_*1280/590)
        else: tx=max(tx,1.4)
    LIN.append(min(KTAB[i,9],max(14.5,18/tx)))
LIN=glatt(np.array([min(LIN[max(0,i-8):i+9]) for i in range(KA_N)])); LIN=LIN*(1-KTAB[:,8])+KTAB[:,9]*KTAB[:,8]
def kamera(s):
    x=min(KA_N-1.001,s*RATE); i=int(x); k=KTAB[i]*(1-x+i)+KTAB[i+1]*(x-i); br=LIN[i]*(1-x+i)+LIN[i+1]*(x-i); p,z,r_,w=V(k[:3]),V(k[3:6]),k[6],k[7]
    p=p+V((w*S(s*61),w*.5*S(s*47),w*S(s*73+1))); z=z+V((w*.5*S(s*67),0,w*.6*S(s*59))); return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),r_),br,(z-p).length
def bildpruefung():
    schl={}; nah=9
    for i in range(0,KA_N,3):
        s=i/RATE; p,q,br,_=kamera(s); Q=q.inverted(); KO=koerper_(s); nah=min(nah,*[(p-o).length for o in KO])
        for n_,o in(('Karmina',KO[0]),('Nyxara',KO[2])):
            v=Q@(o-p); ok=v.z<-.3 and abs(v.x/-v.z)<18/br and abs(v.y/-v.z)<18/br*590/1280
            if not ok: schl.setdefault(n_,[]).append(round(s,2))
    print('BILDPRUEFUNG kleinster Abstand',round(nah,2),'nicht im Bild:',schl,flush=True)
bildpruefung()
if 'pruef' in OPT: sys.exit()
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
    for o_ in KRONE: o_.rotation_mode='QUATERNION'; q_=kipp(t); o_.rotation_quaternion=q_; o_.location=PIV-q_@PIV
    heil=t<T[4]; BA.hide_render=not heil; [setattr(o_,'hide_render',heil) for o_ in(*STUMPF,*KRONE)]
    for o_,tk_ in KRAT: x_=max(0,min(1,(t-tk_)/.07)); o_.hide_render=x_<=0; o_.scale=(.3+.7*x_,)*2+(x_,)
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
