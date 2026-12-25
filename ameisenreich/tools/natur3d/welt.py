# Bauteile der Spielwelt: Erde im Schnitt, Gangwand, Wiese von oben, Futter, Lehmwiegen. Wird von modelle.py geladen.
GR=int(o.get('grob',0)); KO='koen' in o; GN=(1,.36,.115,.05)[GR]; GS=(1,1.55,2.5,3.7)[GR]; GB=(1,.35,0,0)[GR]   # grob: 0 echt bis 3 Zeichentrick. Weniger, größere, glattere Teile
KL=6.0   # Kantenlänge einer Kachel, wiederholt sich ohne Naht
def pn(x,z,f,s=0):   # Rauschen, das sich nach KL wiederholt
    u=(x/KL)%1; v=(z/KL)%1; q=lambda a,b: noise.noise(V((a*KL*f,b*KL*f,s)))
    return (q(u,v)*(1-u)*(1-v)+q(u-1,v)*u*(1-v)+q(u,v-1)*(1-u)*v+q(u-1,v-1)*u*v)
def flaeche2(m,tief,farbe,n=300,r=3.35):
    G=[]
    for j in range(n+1):
        z=-r+2*r*j/n; w=[]
        for i in range(n+1): x=-r+2*r*i/n; w.append(m.pt((x,-tief(x,z),z),farbe(x,z)))
        G.append(w)
    for j in range(n):
        for i in range(n): m.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
def streu(n,f):   # Teile am Rand gespiegelt wiederholen
    for i in range(n):
        x=R.uniform(-3,3); z=R.uniform(-3,3); k=R.getstate()
        for a in(-KL,0,KL):
            for b in(-KL,0,KL):
                if abs(x+a)<3.3 and abs(z+b)<3.3: R.setstate(k); f(x,z,x+a,z+b,i)
        R.random()
def erdwand():   # krümelige, trockene Erde: Klumpen, Steinchen, feine Wurzeln
    t=lambda x,z:.16*pn(x,z,.9)+.10*pn(x,z,2.4,3)+.05*pn(x,z,6,7)
    A,B,D=hx('#5a3820'),hx('#a06c3e'),hx('#38210f'); fa=lambda x,z:mi(mi(A,B,max(0,min(1,.5+pn(x,z,1.1,5)*1.3))),D,max(0,-pn(x,z,3.2,9))*1.1)
    m=Netz(stoff('erde',.95,bump=.55*GB,bs=26,fleck=0)); flaeche2(m,t,fa); m.fertig('erde')
    k=Netz(stoff('klump',.5 if KO else .95,bump=.5*GB,bs=20,fleck=0,glanz=.35 if KO else .4))
    def kl(x,z,X,Z,i): s=(.018+.085*R.random()**3.2)*GS if GR<2 else (.05+.05*R.random())*GS*.8; c=mi(fa(x,z),B if R.random()<.55 else D,R.uniform(.05,.45)); k.kugel((X,-t(x,z)-s*.25,Z),(s*R.uniform(.8,1.4),s*.8,s*R.uniform(.7,1.1)),c,.5,2.2,10,i%97)
    streu(int(3600*GN),kl); k.fertig('klump')
    s=Netz(stoff('stein',.7,bump=.3,bs=12,fleck=0))
    def st(x,z,X,Z,i): q=R.uniform(.05,.17)*(1,1.1,1.3,1.6)[GR]; c=mi(hx('#6f665e'),hx('#c9b89c'),R.random()); s.kugel((X,-t(x,z)-q*.25,Z),(q*1.25,q*.7,q*.85),c,.3,1.6,20,i)
    streu((26,18,11,7)[GR],st); s.fertig('stein')
    w=Netz(stoff('wurzel',.8,bump=.3,bs=30,fleck=0))
    def wu(x,z,X,Z,i):
        P=[]; a=R.uniform(-2.2,-.9); l=R.uniform(.5,1.3); px,pz=0,0
        for j in range(12): P.append((X+px,-t(x+px,z+pz)-.035,Z+pz)); a+=R.uniform(-.35,.35); px+=C(a)*l/11; pz+=S(a)*l/11
        w.rohr(P,lambda q:.017*(1,1.4,2.2,3)[GR]*(1-q*.8),mi(hx('#8a6238'),hx('#caa06a'),R.random()),6)
    streu((9,6,4,3)[GR],wu); w.fertig('wurzel')
def gangwand():   # geglättete Rückwand eines Gangs: Bissspuren, festgedrückte Krümel
    V2=lambda x,z:pn(x,z,1.3,2)
    t=lambda x,z:.11*pn(x,z,1.0,4)+.05*pn(x,z,3.4,1)-.05*abs(pn(x,z,4.5,6))
    A,B=hx('#7a4c2a'),hx('#c08a54'); fa=lambda x,z:mi(A,B,max(0,min(1,.5+V2(x,z)*1.2-abs(pn(x,z,4.5,6))*.9)))
    m=Netz(stoff('gang',.92,bump=.4*GB,bs=30,fleck=0)); flaeche2(m,t,fa); m.fertig('gang'); k=Netz(stoff('kr',.95,bump=.4,bs=24,fleck=0))
    streu(int(900*GN),lambda x,z,X,Z,i:(lambda s:k.kugel((X,-t(x,z)-s*.1,Z),(s*1.3,s*.6,s),mi(fa(x,z),B,R.uniform(0,.4)),.4,2,10,i%50))((.012+.04*R.random()**2)*GS)); k.fertig('kr')
def bodenkante():   # Boden im Gang: lose Krümel und Steinchen, läuft nach links und rechts ohne Naht weiter (x -3..3)
    k=Netz(stoff('kr',.95,bump=.5,bs=22,fleck=0)); A,B=hx('#6a4122'),hx('#c8945a')
    for i in range(int(2300*max(GN,.09))):
        x=R.uniform(-3,3); y=R.uniform(-.35,.3); s=(.02+.075*R.random()**2.6)*min(GS,2.2); z=.05*pn(x,0,1.5,3)-.12*max(0,-y)+R.uniform(-.12,.02); c=mi(A,B,R.random()); K_=R.getstate()
        for a in(-KL,0,KL):
            if abs(x+a)<3.3: k.kugel((x+a,y,z),(s*1.2,s,s*.85),c,.45,2.2,10,i%90)
    k.fertig('kr')
def apfel():
    n=Netz(stoff('apfel',.28,.12,.5,bump=.05,fleck=.08,fs=3)); 
    def f(d,p): g=noise.noise(p*2.2+V((3,1,0)))+.35*noise.noise(V((math.atan2(d.y,d.x)*5,d.z,2))); return mi(hx('#c41f1a'),hx('#f0b83a'),max(0,min(1,.18+g*.9+max(0,-d.z)*.35)))
    a=len(n.v); n.kugel((0,0,.62),(.72,.72,.64),f,.03,1.3,56)
    for i in range(a,len(n.v)):
        p=V(n.v[i]); q=math.hypot(p.x,p.y); p.z-=.30*math.exp(-(q/.2)**2)*(1 if p.z>.62 else -1); n.v[i]=tuple(p)
    n.fertig('apfel'); s=Netz(stoff('stiel',.7,fleck=.2)); s.rohr([(0,0,.93),(.03,0,1.15),(.11,0,1.36)],[.035,.03,.042],hx('#5a3a1c')); s.blatt([V((.05,0,1.18))+V((.09*i,-.02*i,.07*S(i*.5))) for i in range(7)],lambda t:.16*S(max(.02,t)*3.0)**.8+.004,lambda t,e:mi(hx('#2f7a22'),hx('#8cc63a'),abs(e)*.6+t*.3),.25,(0,1,.2),6); s.fertig('st')
def beere():
    n=Netz(stoff('beere',.18,.35,.6,bump=0,fleck=.06)); Z=(0,0,.5); T=[]
    for i in range(46):
        y=1-2*(i+.5)/46; q=i*2.39996; r=math.sqrt(1-y*y); d=V((C(q)*r,S(q)*r,y)); n.kugel(V(Z)+V((d.x*.36,d.y*.36,d.z*.42)),.125,mi(hx('#7a1048'),hx('#e0386e'),max(0,min(1,.45+d.z*.3+R.uniform(-.2,.2)))),0,1,16)
    n.fertig('b'); g=Netz(stoff('kelch',.6,.1,fleck=.2))
    for i in range(6): q=i/6*TAU; g.blatt([V((C(q)*r,S(q)*r,.92+.06*S(r*7))) for r in (0,.1,.2,.3,.4)],lambda t:.09*(1-t)+.004,hx('#5f9a2c'),.3,(-S(q),C(q),.1),4)
    g.rohr([(0,0,.92),(.02,.02,1.12)],[.03,.025],hx('#4f7a26')); g.fertig('k')
def nuss():
    n=Netz(stoff('nuss',.4,.05,.25,bump=.12,bs=30,fleck=.16,fs=3)); n.kugel((0,0,.46),(.42,.42,.5),lambda d,p:mi(hx('#8a4a1c'),hx('#d08a3c'),max(0,min(1,.5+.5*S(math.atan2(d.y,d.x)*9)*.3+d.z*.3))),.02,1,48); n.fertig('n',1)
    h=Netz(stoff('hut',.85,bump=.5,bs=20,fleck=.2))
    for j in range(9):
        t=.1+j*.125
        for i in range(int(5+j*3)): q=(i+j%2*.5)/int(5+j*3)*TAU; h.kugel((S(t)*C(q)*.45,S(t)*S(q)*.45,.52+C(t)*.5),(.075,.075,.05),mi(hx('#5a3a1c'),hx('#a87a44'),R.random()),.2,2,10,i)
    h.rohr([(0,0,1.0),(.03,0,1.17)],[.05,.04],hx('#5a3a1c')); h.fertig('h')
def samen(M=26,r=1.0):
    n=Netz(stoff('korn',.45,.1,.2,bump=.1,fleck=.15))
    for i in range(M): q=R.random()*TAU; d=r*R.random()**.6; h=(1-d/r)*.34; s=R.uniform(.09,.14); n.kugel((C(q)*d,S(q)*d,.07+h*R.random()),(s*1.6,s*.85,s*.8),mi(hx('#c98a3a'),hx('#f4dc9a'),R.random()),.06,1.5,16,i)
    n.fertig('korn',1)
def futterhaufen():   # Vorrat: Körner, Fruchtstücke, Blattschnipsel, mit Honig verklebt. hoehe=.3..1 füllt den Raum
    H=float(o.get('hoehe',.7)); W=1.5; o_=lambda x:H*(max(0,1-abs(x/W)**2.4))*(.92+.12*noise.noise(V((x*2,3,0)))); G=Netz(stoff('honig',.16,.5,.7,bump=.12,bs=9,fleck=.12)); G.kugel((0,.1,0),(W*.93,.5,H*.9),lambda d,p:mi(hx('#8a4a10'),hx('#f0a830'),max(0,min(1,.45+d.z*.5+.4*noise.noise(p*3)))),.10,2.4,64); G.fertig('honig')
    k=Netz(stoff('korn',.42,.12,.25,bump=.12,fleck=.12)); f=Netz(stoff('frucht',.25,.35,.5,bump=.06,fleck=.1)); b=Netz(stoff('schnipsel',.55,.15,bump=.1,fleck=.2)); K1=['#c98a3a','#f0d490','#b87430','#e0b060']; F1=['#a03a30','#c8683a','#8a3a48','#d08a34']
    for i in range(int(1150*max(GN,.13))):
        x=R.uniform(-W,W); h=o_(x); 
        if h<.05: continue
        z=h*R.random()**.8; y=.1-.56*math.sqrt(max(0,1-(z/max(h,.01))**2))*(max(.1,1-abs(x/W)**3)); q=R.random(); s=R.uniform(.045,.085)*min(GS,2.3)
        if q<.87: k.kugel((x,y,z),(s*R.uniform(1,1.7),s,s*R.uniform(.7,1.1)),mi(hx(R.choice(K1)),hx('#f8e6b0'),R.random()*.3),.08,1.6,14,i)
        elif q<.95: f.kugel((x,y,z),(s*1.4,s*1.2,s*1.25),hx(R.choice(F1)),.12,1.8,16,i)
        else: a=R.random()*TAU; D=V((C(a),-.25,S(a))); b.blatt([V((x,y-.03,z))+D*(j/5*.2-.1) for j in range(6)],lambda t:.05*S(max(.05,min(.95,t))*3.14)**.6,mi(hx('#4f7a22'),hx('#a8b840'),R.random()),.2,(-D.z,-.2,D.x),4)
    k.fertig('k'); f.fertig('f'); b.fertig('b')
def klumpen3():   # was eine Ameise trägt
    H='.0'; k=Netz(stoff('korn',.3,.25,.4,bump=.12,fleck=.12)); c=hx('#'+o.get('farbe','e0a03a')); k.kugel((0,0,.5),(.42,.42,.4),c,.12,2,40)
    for i in range(30): y=1-2*(i+.5)/30; q=i*2.4; r=math.sqrt(1-y*y); k.kugel((C(q)*r*.38,S(q)*r*.38,.5+y*.37),R.uniform(.09,.15),mi(c,hx('#fff0c0'),R.random()*.35),.15,2,14,i)
    k.fertig('k',1)
def wiege():   # Lehmwiege mit Ei, Larve oder Puppe. brut=0..2
    m=Netz(stoff('lehm',.85,.05,bump=.45,bs=16,fleck=.14)); A,B=hx('#8a5230'),hx('#d09a64'); a=len(m.v); n,q0=48,14; G=[]
    for j in range(q0+1):
        t=j/q0; w=[]; r=[.30,.52,.64,.70,.70,.66,.60,.54,.48,.40,.32,.24,.16,.08,.0][j]; z=[.0,.03,.10,.20,.30,.36,.37,.33,.27,.22,.18,.16,.15,.145,.14][j]
        for i in range(n): q=i/n*TAU; f=1+.07*noise.noise(V((C(q)*2,S(q)*2,t*3))); w.append(m.pt((C(q)*r*f*1.15,S(q)*r*f*.8,z*(1+.1*noise.noise(V((C(q)*3,S(q)*3,9))))),mi(A,B,min(1,z*2.4)) if j<8 else mi(hx('#5a3018'),A,t)))
        G.append(w)
    for j in range(q0):
        for i in range(n): m.f.append((G[j][i],G[j][(i+1)%n],G[j+1][(i+1)%n],G[j+1][i]))
    m.fertig('lehm',1); b=Netz(stoff('brut',.32,.7,.35,bump=0,fleck=.04)); W=hx('#fff4dc'); Y=hx('#f0cf9a'); k=int(o.get('brut',0))
    if k==0:
        for x,y in((-.13,.02),(.13,-.02),(0,.13)): b.kugel((x,y,.27),(.12,.09,.09),W,0,1,20)
    elif k==1:
        for i in range(9): q=-2.5+i*.36; b.kugel((C(q)*.2,S(q)*.16+.05,.30),(.125-.007*i,.12-.007*i,.13-.006*i),mi(W,Y,.15+.25*(i%2)),0,1,20)
    else: b.kugel((0,0,.31),(.36,.2,.18),lambda d,p:mi(hx('#c99a5c'),hx('#f4dcac'),.5+.5*S(p.x*46)*.5),.02,1,40)
    b.fertig('brut',1)
def wiese_k():   # Wiese im Stil der Königin: ruhiger grüner Grund, Büschel mit Rand, wenige Erdstellen
    t=lambda x,y:.05*pn(x,y,.8); Q=lambda x,y:pn(x,y,.62,4)+.25*pn(x,y,1.6,8); ga=lambda v:max(0,min(1,(v+.2)*5.5))
    m=Netz(stoff('erde',.9,bump=0,fleck=0)); n=260; G=[]
    for j in range(n+1):
        w=[]
        for i in range(n+1): x=-3.35+6.7*i/n; y=-3.35+6.7*j/n; w.append(m.pt((x,y,t(x,y)+.05*ga(Q(x,y))),mi(mi(hx('#7a4c2a'),hx('#96643a'),.5+pn(x,y,1.5,6)),mi(hx('#4c7a24'),hx('#6fa234'),max(0,min(1,.5+pn(x,y,.9,11)*1.2))),ga(Q(x,y)))))
        G.append(w)
    for j in range(n):
        for i in range(n): m.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
    m.fertig('erde'); k=Netz(stoff('krume',.6,bump=0,fleck=0,glanz=.3)); streu(46,lambda x,y,X,Y,i:(lambda q:k.kugel((X,Y,t(x,y)+q*.3),(q*1.2,q,q*.7),mi(hx('#8a6240'),hx('#c8a47c'),R.random()),.22,1.6,18,i) if Q(x,y)<-.1 else 0)(R.uniform(.03,.09))); k.fertig('kr')
    g=Netz(stoff('halme',.42,.2,bump=0,fleck=0,glanz=.4))
    def bue(x,y,X,Y,i):
        if Q(x,y)<-.02: return
        u=R.random(); q0=R.random()*TAU
        for e in range(R.randint(5,8)):
            q=q0+e*TAU/7+R.uniform(-.35,.35); l=R.uniform(.17,.3); D=V((C(q),S(q),0)); g.blatt([V((X,Y,t(x,y)+.05))+D*l*f*f+V((0,0,l*1.1*f*(1.5-.8*f))) for f in(0,.25,.5,.75,1)],lambda f:.036*(1-f)**.6*(.7+.5*S(f*2.4))+.002,lambda f,s_:mi(hx('#2f6418'),mi(hx('#6cb030'),hx('#9ed44c'),u),min(1,f*1.3)),.35,(-D.y,D.x,0),4)
    streu(165,bue); g.fertig('halme'); c=Netz(stoff('klee',.42,.2,bump=0,fleck=0))
    def klee(x,y,X,Y,i):
        if Q(x,y)<.05: return
        r_=R.uniform(.1,.14); q0=R.random()*TAU
        for e in range(3): q=q0+e*TAU/3; D=V((C(q),S(q),0)); c.blatt([V((X,Y,t(x,y)+.16))+D*r_*1.6*j/8+V((0,0,.03*S(j*.4))) for j in range(9)],lambda e_:r_*.68*S(max(.03,min(.97,e_))*3.14)**.55,lambda e_,s_:mi(hx('#4c9428'),hx('#b4e078'),.7*math.exp(-((e_-.55)/.13)**2)),.12,(-D.y,D.x,0),6)
    streu(26,klee); c.fertig('klee'); b=Netz(stoff('laub',.5,.1,bump=0,fleck=0))
    streu(3,lambda x,y,X,Y,i:(lambda q,co:b.blatt([V((X,Y,t(x,y)+.2))+V((C(q),S(q),0))*(j/8*.44)+V((0,0,.05*S(j*.4))) for j in range(9)],lambda e:.12*S(max(.03,min(.98,e))*3.14)**.7,lambda e,s_:mi(co,tuple(v*.55 for v in co),1 if abs(s_)<.2 else .05),.2,(-S(q),C(q),0),8))(R.random()*TAU,hx(R.choice(['#c07c30','#d0a040'])))); b.fertig('laub')
def wiese():   # Kachel von oben: Erde, kurzes Gras, Klee, Moos, Blättchen. Bild mit neig=90
    t=lambda x,y:.07*pn(x,y,.8)+.03*pn(x,y,3,2); A,B=hx('#4a3118'),hx('#7d5a30'); GRA=lambda x,y:pn(x,y,.75,4)+.35*pn(x,y,2.3,8)
    m=Netz(stoff('erde',.95,bump=.6*GB,bs=24,fleck=0)); n=220; G=[]
    for j in range(n+1): G.append([m.pt((-3.35+6.7*i/n,-3.35+6.7*j/n,t(-3.35+6.7*i/n,-3.35+6.7*j/n)),mi(mi(A,B,max(0,min(1,.5+pn(-3.35+6.7*i/n,-3.35+6.7*j/n,2,6)))),hx('#3c5a1c'),max(0,min(.8,.45+GRA(-3.35+6.7*i/n,-3.35+6.7*j/n)*2)))) for i in range(n+1)])
    for j in range(n):
        for i in range(n): m.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
    m.fertig('erde'); k=Netz(stoff('krume',.9,bump=.4,bs=20,fleck=0)); streu(int(700*GN),lambda x,y,X,Y,i:(lambda s:k.kugel((X,Y,t(x,y)+s*.2),(s*1.2,s,s*.7),mi(A,hx('#b09068'),R.random()),.4,2,8,i%50))((.012+.05*R.random()**3)*GS)); k.fertig('kr')
    g=Netz(stoff('gras',.5,.25,bump=0,fleck=0)); F=[hx(c) for c in('#2c5a16','#5c9a2a','#9cc84a')]
    def halm(x,y,X,Y,i):
        d=GRA(x,y)+R.uniform(-.16,.16)
        if d<-.06: return
        l=R.uniform(.14,.34)*(1,1.1,1.3,1.6)[GR]*(1+.5*min(.6,max(0,d))); q=pn(x,y,.5,12)*7+R.uniform(-1.1,1.1); u=R.random(); D=V((C(q),S(q),0)); h=l*R.uniform(.35,.8); g.blatt([V((X,Y,t(x,y)))+D*l*e*e+V((0,0,h*e*(1.5-.8*e))) for e in(0,.35,.7,1)],lambda e:.017*(1,1.7,3,4.6)[GR]*(1-e*.85),lambda e,s:mi(mi(tuple(v*.45 for v in F[0]),F[0],e),mi(F[1],F[2],u),min(1,e*1.15)),.5,(-D.y,D.x,0),2)
    streu((11500,5600,2300,1000)[GR],halm); g.fertig('gras'); c=Netz(stoff('klee',.5,.2,bump=.05,fleck=0))
    def klee(x,y,X,Y,i):
        if GRA(x,y)<.02: return
        r=R.uniform(.07,.12)*(1,1.15,1.5,1.9)[GR]; q0=R.random()*TAU
        for e in range(3): q=q0+e*TAU/3; D=V((C(q),S(q),0)); c.blatt([V((X,Y,t(x,y)+.2))+D*r*1.5*j/6+V((0,0,.02*S(j*.5))) for j in range(7)],lambda e_:r*.62*S(max(.03,min(.97,e_))*3.14)**.6,lambda e_,s:mi(hx('#3f7a22'),hx('#a8d868'),.6*math.exp(-((e_-.55)/.12)**2)+.15*abs(s)),.12,(-D.y,D.x,0),6)
    streu((120,80,45,26)[GR],klee); c.fertig('klee'); b=Netz(stoff('laub',.6,.1,bump=.1,fleck=0))
    streu(7,lambda x,y,X,Y,i:(lambda q,co:b.blatt([V((X,Y,t(x,y)+.16))+V((C(q),S(q),0))*(j/8*.42)+V((0,0,.05*S(j*.4))) for j in range(9)],lambda e:.11*S(max(.03,min(.98,e))*3.14)**.7,lambda e,s:mi(co,tuple(v*.6 for v in co),1-abs(s)*.8 if abs(s)<.3 else .1),.2,(-S(q),C(q),0),6))(R.random()*TAU,hx(R.choice(['#b8742c','#8a5426','#c9983c'])))); b.fertig('laub')
def busch():
    h=Netz(stoff('ast',.85,bump=.4,bs=18,fleck=.2)); b=Netz(stoff('blatt',.42,.22,.12,bump=.05,fleck=.12))
    for i in range(26):
        q=i*2.4; e=R.uniform(.35,1.25); D=V((C(q)*S(e),S(q)*S(e),C(e))); l=R.uniform(.8,1.25); P=[D*l*j/7+V((0,0,.18*S(j/7*2.6))) for j in range(8)]; h.rohr(P,lambda t:.035*(1-t*.7),hx('#5f4022'),6)
        for j in range(2,8):
            for s_ in(-1,1):
                a=R.random()*TAU; E=(D+V((C(a),S(a),R.uniform(-.1,.7)))*.9).normalized(); r=R.uniform(.09,.15); u=R.random(); W=E.cross(V((0,0,1))).normalized(); b.blatt([P[j]+E*r*3*k/7+V((0,0,-.05*(k/7)**2)) for k in range(8)],lambda t:r*S(max(.03,min(.98,t))*3.14)**.75,lambda t,s:mi(mi(hx('#1f4a18'),hx('#4f9a2c'),u),hx('#b4dc64'),.55*math.exp(-(s/.18)**2)+.12*t),.22,tuple(W),6)
    h.fertig('ast'); b.fertig('blatt')
def ast():
    m=Netz(stoff('rinde',.9,bump=.6,bs=16,fleck=.22)); c=lambda t,q:mi(hx('#4a3018'),hx('#a07a50'),max(0,min(1,.5+.5*noise.noise(V((t*14,q*1.2,1))))))
    P=[V((-1.5+3*i/18,.16*S(i*.45),.13+.05*S(i*.8))) for i in range(19)]; m.rohr(P,lambda t:.125*(1-t*.55)+.012*S(t*40),c,14)
    for i,q,l in((5,.9,.62),(9,-.8,.75),(13,.7,.5)): m.rohr([P[i]+V((C(q),S(q),.12))*l*j/7 for j in range(8)],lambda t:.055*(1-t*.75),c,9)
    m.fertig('rinde'); moos([(tuple(P[i]+V((R.uniform(-.08,.08),R.uniform(-.07,.07),.09))),(0,0,1)) for i in range(1,11) for _ in range(5)],.06)
def blume():
    g=Netz(stoff('gruen',.5,.2,bump=.05,fleck=.15)); c=hx('#'+o.get('farbe','f4f0ff')); b=Netz(stoff('bl',.45,.4,bump=.03,fleck=.05)); n=Netz(stoff('mitte',.7,.1,bump=.4,bs=30,fleck=.2))
    for x,y,s in((0,0,1),(-.62,.34,.72),(.58,-.36,.66)):
        g.rohr([(x*.4,y*.4,0),(x*.8,y*.8,.35*s),(x,y,.7*s)],[.03]*3,hx('#4f8a2a'),8)
        for i in range(13): q=i/13*TAU+R.uniform(-.06,.06); D=V((C(q),S(q),0)); b.blatt([V((x,y,.7*s))+D*s*.46*j/6+V((0,0,.05*S(j*.55))) for j in range(7)],lambda t:.085*s*S(max(.05,min(.97,t*.93+.05))*3.14)**.55,lambda t,e:mi(tuple(v*.62 for v in c),c,min(1,t*2)),.18,(-D.y,D.x,0),4)
        n.kugel((x,y,.72*s),(.13*s,.13*s,.08*s),lambda d,p:mi(hx('#c07a10'),hx('#ffd840'),max(0,d.z)),.12,6,20)
    for i in range(6): q=i/6*TAU+.4; D=V((C(q),S(q),0)); g.blatt([D*.7*j/7+V((0,0,.03+.16*S(j*.42))) for j in range(8)],lambda t:.1*S(max(.04,min(.97,t))*3.14)**.7,lambda t,e:mi(hx('#2f6a1c'),hx('#8cc84a'),abs(e)*.4+t*.3),.25,(-D.y,D.x,0),6)
    g.fertig('g'); b.fertig('b'); n.fertig('n')
def huegel():   # Eingang von oben: Ring aus ausgetragener Erde, Loch in der Mitte
    m=Netz(stoff('erde',.95,bump=.6*GB,bs=22,fleck=.1)); A,B,D=hx('#5a3820'),hx('#b07c48'),hx('#120804'); h=lambda r:.62*math.exp(-((r-.78)/.36)**2)-(1.4*max(0,1-r/.42)**.6 if r<.42 else 0); G=[]; N1,N2=60,120
    for j in range(N1+1):
        r=.02+2.1*j/N1; w=[]
        for i in range(N2): q=i/N2*TAU; r2=r*(1+.10*noise.noise(V((C(q)*1.6,S(q)*1.6,2)))); w.append(m.pt((C(q)*r2,S(q)*r2,max(-1.2,h(r)*(1-.0*q)+.06*noise.noise(V((C(q)*r*3,S(q)*r*3,4))))*(1 if r<1.6 else max(0,(2.1-r)/.5))),mi(D,mi(A,B,max(0,min(1,.5+noise.noise(V((C(q)*r*2,S(q)*r*2,7)))))),min(1,max(0,(r-.26)/.2)))))
        G.append(w)
    for j in range(N1):
        for i in range(N2): m.f.append((G[j][i],G[j][(i+1)%N2],G[j+1][(i+1)%N2],G[j+1][i]))
    m.fertig('erde'); k=Netz(stoff('kr',.95,bump=.5,bs=20,fleck=.1))
    for i in range(int(2600*max(GN,.06))):
        q=R.random()*TAU; r=.44+1.75*R.random()**1.35; s=(.018+.07*R.random()**2.4*(1.25-r/2.6))*min(GS,3); z=max(0,h(r))*(1 if r<1.6 else max(0,(2.1-r)/.5)); k.kugel((C(q)*r,S(q)*r,z+s*.25),(s*1.15,s,s*.85),mi(A,hx('#cf9c66'),R.random()),.45,2.2,8,i%90)
    k.fertig('kr')
def rasen():   # Wiesenrand von der Seite, läuft ohne Naht weiter (x -3..3)
    g=Netz(stoff('gras',.5,.25,bump=0,fleck=0)); F=[hx(c) for c in('#2c5a16','#5c9a2a','#a4d050')]
    for i in range(1500):
        x=R.uniform(-3,3); y=R.uniform(-.7,.7); h=R.uniform(.16,.52)*(1+.6*pn(x,0,1.3,4)); k=R.uniform(-.5,.5)*h; u=R.random(); q=R.random()*TAU
        for a in(-KL,0,KL):
            if abs(x+a)<3.4: g.blatt([V((x+a+k*t*t,y,h*(t-.15*t*t))) for t in(0,.3,.6,.85,1)],lambda t:.022*(1-t*.9),lambda t,s:mi(mi(tuple(v*.4 for v in F[0]),F[0],t),mi(F[1],F[2],u),min(1,t*1.1)),.5,(C(q)*.8+.3,S(q),0),2)
    g.fertig('gras'); k=Netz(stoff('kr',.95,bump=.5,bs=22,fleck=0))
    for i in range(900):
        x=R.uniform(-3,3); s=.03+.07*R.random()**2; y=R.uniform(-.8,.3); z=R.uniform(-.14,.02); c=mi(hx('#5a3820'),hx('#b07c48'),R.random()); K_=R.getstate()
        for a in(-KL,0,KL):
            if abs(x+a)<3.4: k.kugel((x+a,y,z),(s*1.2,s,s*.85),c,.45,2.2,10,i%90)
    k.fertig('kr')
def huegelseite():   # Ameisenhügel von der Seite mit Loch oben
    m=Netz(stoff('erde',.95,bump=.55,bs=22,fleck=.1)); A,B=hx('#5a3820'),hx('#b07c48'); h=lambda r:.95*math.exp(-(r/.85)**2.2); k=Netz(stoff('kr',.95,bump=.5,bs=20,fleck=.1)); m.kugel((0,0,-.1),(1.35,.45,.5),lambda d,p:mi(A,B,.5+noise.noise(p*2)),.1,2,56); m.fertig('e')
    for i in range(3600):
        q=R.random()*TAU; r=1.75*R.random()**.6; s=.02+.075*R.random()**2.3; z=h(r*1.02)-(.0 if r>.2 else .1); k.kugel((C(q)*r,S(q)*r*.5,z*(.96+.06*R.random())),(s*1.15,s,s*.85),mi(A,hx('#cf9c66'),R.random()),.45,2.2,8,i%90)
    k.fertig('kr')

def kontur(b,d):   # gezeichneter Rand: umgestülpte Hülle, nur von hinten sichtbar
    m=bpy.data.materials.new('rand'); m.use_nodes=True; t=m.node_tree; L=t.links.new; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*hx('#2a1408'),1); x=t.nodes.new('ShaderNodeBsdfTransparent'); g=t.nodes.new('ShaderNodeNewGeometry'); p=t.nodes.new('ShaderNodeLightPath'); q=t.nodes.new('ShaderNodeMath'); q.operation='SUBTRACT'; q.use_clamp=True; L(p.outputs['Is Camera Ray'],q.inputs[0]); L(g.outputs['Backfacing'],q.inputs[1]); y=t.nodes.new('ShaderNodeMixShader'); u=t.nodes.new('ShaderNodeOutputMaterial'); L(q.outputs[0],y.inputs[0]); L(x.outputs[0],y.inputs[1]); L(e.outputs[0],y.inputs[2]); L(y.outputs[0],u.inputs[0])
    b.data.materials.append(m); s=b.modifiers.new('rand','SOLIDIFY'); s.thickness=d; s.offset=1; s.use_flip_normals=True; s.use_rim=False; s.material_offset=len(b.data.materials)-1
