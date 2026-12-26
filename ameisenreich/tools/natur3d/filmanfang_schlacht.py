# Schlacht der Völker, 10 s Handlung, vier Einstellungen. Jeder Treffer wird vorgerechnet und nachgestellt, bis er sitzt, erst dann fällt das Glied.
ort_brand(); VERZ=.45; DAUER=9.6+VERZ; ra=random.Random(31); T1,T2,T3,T4=2.95,4.80,5.42,6.48; SB,SC,SD=2.30,3.90,6.75+VERZ; GA,GS,GB=.86,.90,.74
KZ={'a':V((0,0,0)),'s2':V((0,0,0)),'s3':V((0,0,0)),'s1':V((0,0,0))}; BISS=V((1.62,0,1.02))   # Korrekturen aus der Messung, Mitte zwischen den Kieferspitzen
LAND=[]   # (Zeit, Figur, Stärke): Aufschläge, dort bricht der Boden auf
def paar(i,mx,my,tc,prog,dreh,ga=GA,gs=GS):   # prog: [(Zeit, Aktion)]. wirf_s, wirf_a: wird weggeschleudert, spring_s, spring_a: Sprungangriff, weich_a, weich_s: Ausweichen, schub_a, schub_s: drückt den Gegner vor sich her
    ph=i*1.7; va,vs=ra.uniform(4.6,5.4),ra.uniform(4.4,5.2); CX=[(0,mx),(tc,mx)]; CY=[(0,my),(tc,my)]; TH=[(0,0),(tc,0)]; DA=[(tc-.01,1.62*ga),(tc+.22,2.2*ga)]; DS=[(tc-.01,1.85*gs),(tc+.22,2.5*gs)]; LA,LS=[(0,0)],[(0,0)]; HA,HS=[],[]; WA,WS=[],[]; RA_,RS_=[(tc,tc+.3)],[(tc,tc+.35)]; cx,cy,th=mx,my,0; na,ns=1.7*ga,1.95*gs
    for z,w in prog:
        th+=dreh*ra.uniform(.7,1.2); TH.append((z,th)); u=(C(th),S(th))
        if w[:4]=='wirf':
            a=w[-1]=='a'; D,H,W,R=(DA,HA,WA,RA_) if a else (DS,HS,WS,RS_); n=na if a else ns; D+=[(z-.45,n*1.5),(z-.05,n*.95),(z+.52,n+3.3),(z+.95,n+3.9),(z+1.75,n*1.15)]; H.append((z,z+.52,ra.uniform(1.2,1.8))); W.append((z,z+.52,ra.choice((-1,1)))); R.append((z+.52,z+.98)); LAND.append((z+.52,i,a,1.0)); E=DS if a else DA; m=ns if a else na; E+=[(z-.40,m*1.35),(z,m*.72),(z+.6,m*1.3),(z+1.3,m*.6-.6),(z+1.75,m)]
        elif w[:6]=='spring':
            a=w[-1]=='a'; D,H=(DA,HA) if a else (DS,HS); n=na if a else ns; D+=[(z-.75,n*1.7),(z-.45,n*1.95),(z,n*.75),(z+.5,n*1.1)]; H.append((z-.42,z,ra.uniform(1.0,1.5))); LAND.append((z,i,a,.6)); E,R=(DS,RS_) if a else (DA,RA_); m=ns if a else na; E+=[(z-.2,m),(z+.35,m*1.95),(z+.95,m*1.05)]; R.append((z,z+.4))
        elif w[:5]=='weich':
            a=w[-1]=='a'; Q=LA if a else LS; e=ra.choice((-1,1)); Q+=[(z-.28,0),(z,1.55*e),(z+.45,1.2*e),(z+1.0,0)]; D,E=(DA,DS) if a else (DS,DA); n,m=(na,ns) if a else (ns,na); D+=[(z-.3,n),(z,n*1.15),(z+.6,n*.9)]; E+=[(z-.45,m*1.4),(z,m*.45),(z+.55,m*1.2)]
        else:
            a=w[-1]=='a'; sg=1 if a else -1; cx+=sg*u[0]*2.3; cy+=sg*u[1]*2.3; CX+=[(z-.05,CX[-1][1]),(z+.75,cx)]; CY+=[(z-.05,CY[-1][1]),(z+.75,cy)]; DA+=[(z-.05,na*.95),(z+.75,na)]; DS+=[(z-.05,ns*.95),(z+.75,ns)]; (RS_ if a else RA_).append((z,z+.72))
    for L in(TH,DA,DS,LA,LS,CX,CY): L.sort(key=lambda q:q[0])
    TH.append((DAUER+1,th+dreh*1.2))
    def ort_(t,a):
        th_=bahn(TH,t); u=V((C(th_),S(th_),0)); w=V((-S(th_),C(th_),0)); c=V((bahn(CX,t)+.35*S(t*.9+ph),bahn(CY,t)+.30*S(t*1.2+ph*2),0)); an=max(0,tc-t); return (c-u*(bahn(DA,t)+va*an)+w*bahn(LA,t)) if a else (c+u*(bahn(DS,t)+vs*an)+w*bahn(LS,t))
    def regie(a):
        H,W,R=(HA,WA,RA_) if a else (HS,WS,RS_); g_=ga if a else gs
        def r(t):
            p,o=ort_(t,a),ort_(t,not a); g=math.atan2(o.y-p.y,o.x-p.x); ho=sum(bogen_(t,*q) for q in H); an=weich(t,tc-.2,tc+.1); st=max(0,S(t*5.3+ph+(1.5 if a else 0)))**4*an; wf=[q for q in W if q[0]<=t<q[1]]
            d=dict(x=p.x,y=p.y,z=.05+.09*(1-an)*abs(S(t*8+ph))+ho+.08*st,gier=g if a else (g if g>=0 else g+TAU),nick=.10+.25*st+.05*S(t*11+ph)+.20*(ho>.05 and not wf),roll=.10*S(t*2.7+ph),rolle=sum(dreher(t,q[0],q[1],TAU*q[2]) for q in W),kopf=(.05+.22*st,.30*S(t*2.3+ph)*an),kief=.45+.5*S(t*(9+i%2)+ph),leib=(-.12*st+.05*S(t*7),.14*S(t*3+ph)),fuhl=-.4+.25*S(t*3.7+ph),luft=1 if ho>.12 and not wf else 0,wurf=1 if wf else 0,rutsch=zw_(t,*R))
            if not a and not wf:
                u=(o-p).normalized(); w_=V((-u.y,u.x,0))
                for e,k in((-1,'0r'),(1,'0l')): q=max(0,S(t*5.6+ph+(1.7 if e>0 else 0))); z_=p+u*(1.7+.9*q)*g_+w_*e*(.55-.3*q); d['hand']={**d.get('hand',{}),k:((z_.x,z_.y,(2.4-1.8*q)*g_+ho),an*min(1,q*2.2))}
            return d
        return r
    F=tier('k_ameise'); ia=dazu(F,Mitspieler(F,regie(True),ga),'ameise%d'%i); F=tier('k_spinne'); is_=dazu(F,Mitspieler(F,regie(False),gs),'spinne%d'%i); PAARE[i]=(ia,is_,ort_); return ia,is_
PAARE={}
def glied2(i,t,k): a,b=glied(FIGUREN[i][0],bei(i,t),k); return a,b   # Lage in der Welt, Größe steckt in der Matrix
# --- 1: Ameise fängt das Schlagbein der Spinne mit den Kiefern und reißt es ab
Y1=-2.9; TC1=1.35
def ra1(t):
    k=weich(t,T1-.32,T1-.02)*(1-weich(t,T1+.10,T1+.6)); o=KZ['a']*k; x=bahn([(0,-7.6),(TC1,-1.75),(1.62,-2.35),(2.05,-2.75),(2.45,-1.95),(T1-.12,-1.78),(T1+.08,-1.70),(T1+.35,-2.35),(T1+.65,-1.2),(T1+1.0,.6),(9,2.4)],t); rs=puls(t,T1+.10,0,1,.6,.12,.7)
    return dict(x=x+o.x,y=Y1+.10*S(t*2)+o.y+bahn([(1.5,0),(1.85,.55),(2.3,.35),(2.6,0)],t),z=.05+o.z,gier=.08*S(t*1.7)+.55*rs,nick=.08+.05*S(t*3)+.16*k-.10*rs,roll=.05*S(t*2)-.25*rs,kopf=(.05+.10*k,.10*S(t*2.2)*(1-k)+.55*rs),kief=bahn([(0,.5),(2.4,.6),(T1-.30,1.05),(T1-.04,.9),(T1+.02,.12),(T1+.7,.08),(T1+1.0,.7)],t),leib=(-.10*k,.12*S(t*2)-.2*rs),fuhl=-.55,rutsch=zw_(t,(TC1,TC1+.4),(T1-.05,T1+.4)))
def rs1(t):
    x=bahn([(0,8.6),(TC1,1.55),(1.62,2.05),(2.1,2.35),(2.55,1.75),(T1,1.58),(T1+.45,2.75),(T1+.7,3.2),(T1+1.05,4.6),(9,7)],t); w=weich(t,T1-.75,T1-.45)*(1-weich(t,T1+.15,T1+.6)); hoch=V((x-.75,Y1+.75,3.0)); schl=V((-.55,Y1+.25,.95))+KZ['s1']; z=hoch.lerp(schl,weich(t,T1-.24,T1)); sch=weich(t,T1+.06,T1+.3)
    return dict(x=x,y=Y1+.12*S(t*1.6),z=.05,gier=P3+.08*S(t*1.4)-.45*sch,nick=.12+.20*weich(t,T1-.7,T1-.4)*(1-weich(t,T1-.2,T1))+.30*sch*(1-weich(t,3.7,4.3)),roll=.04*S(t*2)+.22*sch,kopf=(0,0),kief=.4+.4*S(t*6)+.4*sch,leib=(.05*S(t*2),.1*S(t*1.9)),rutsch=zw_(t,(TC1,TC1+.35),(T1+.1,T1+.45)),hand={'0l':(tuple(z),w)})
A1=dazu((F:=tier('k_ameise')),Mitspieler(F,ra1,.92),'ameiseA'); S1=dazu((F:=tier('k_spinne')),Mitspieler(F,rs1,.92),'spinneA')
# --- 2: Spinne schlägt einer Ameise erst ein Bein, dann den Fühler ab
X2,Y2=3.4,-.2
def ra2(t):
    a=weich(t,T2+.02,T2+.22); fl=T3+.10; b=weich(t,T3+.02,T3+.2); x=bahn([(0,-4.4),(1.5,X2-1.6),(1.9,X2-2.6),(2.7,X2-1.4),(3.4,X2-2.5),(4.0,X2-1.55),(4.32,X2-1.75),(4.55,X2-2.05),(T2,X2-1.50),(T3-.1,X2-1.80),(T3,X2-1.72),(fl,X2-1.95),(fl+.50,X2-4.7),(fl+.95,X2-5.5),(9.5,X2-5.6)],t); wf=zw_(t,(fl,fl+.50))
    return dict(x=x,y=Y2-.18*a+bahn([(1.8,0),(2.3,-.9),(3.0,.6),(3.8,0),(T3,0),(fl+.5,-1.5),(fl+.95,-1.8)],t)+.08*S(t*2),z=.05-.16*a*(1-b)+bogen_(t,fl,fl+.50,1.25)-.40*weich(t,fl+.5,fl+.9),gier=.05*S(t*2)-.18*a-.45*b,nick=.12+.06*S(t*5)-.20*a+.10*b,roll=.04*S(t*3)+.30*a*(1-wf),rolle=dreher(t,fl,fl+.50,-TAU),kopf=(.10-.22*a+.05*b,.12*S(t*2.4)-.4*b),kief=.6+.4*S(t*9),leib=(.05*a,.12*S(t*2)),fuhl=-.05+.15*S(t*4)*(1-a),wurf=wf,rutsch=zw_(t,(1.5,1.85),(4.32,4.6),(T2+.02,T2+.3),(fl+.50,fl+1.0)))
def rs2(t):
    x=bahn([(0,X2+7.4),(1.5,X2+1.9),(2.1,X2+2.9),(2.8,X2+1.7),(3.5,X2+3.6),(3.92,X2+4.4),(4.32,X2+1.75),(T2,X2+1.10),(T3-.15,X2+1.5),(T3,X2+1.05),(T3+.5,X2+.2),(6.6,X2-1.6),(9.5,X2-2.6)],t); w=weich(t,4.05,4.35)*(1-weich(t,T2+.14,T2+.55)); w2=weich(t,T2-.1,T2+.2)*(1-weich(t,T3+.14,T3+.6))
    q=V((x-1.0,Y2+1.2,3.1)).lerp(ZL['bein']+KZ['s2'],weich(t,T2-.20,T2)).lerp(ZL['bein']+KZ['s2']+V((-.5,-.9,-.35)),weich(t,T2+.005,T2+.13)); q2=V((x-.9,Y2-1.1,3.3)).lerp(ZL['fuhl']+KZ['s3'],weich(t,T3-.18,T3)).lerp(ZL['fuhl']+KZ['s3']+V((-.4,.9,-.8)),weich(t,T3+.005,T3+.13))
    return dict(x=x,y=Y2+.08*S(t*1.8)+bahn([(1.8,0),(2.6,.8),(3.5,-.4),(3.95,0),(T3+.3,0),(6.6,-1.0)],t),z=.08+bogen_(t,3.95,4.32,1.5),luft=zw_(t,(3.95,4.32)),rutsch=zw_(t,(1.5,1.9),(4.32,4.5)),gier=P3+.06*S(t*1.7),nick=.14+puls(t,T2,.22,-.10,.02,.36,.4)+puls(t,T3,.18,-.16,-.04,.3,.5),roll=puls(t,T2,-.12,.12,.04)+puls(t,T3,.12,-.14,-.05),kopf=(0,0),kief=.4+.3*S(t*7),leib=(.04*S(t*2),.1*S(t*2.1)),hand={'0l':(tuple(q),w),'0r':(tuple(q2),w2)})
ZL={'bein':V((X2-.6,Y2-.6,1.0)),'fuhl':V((X2+.1,Y2+.3,1.9))}
A2=dazu((F:=tier('k_ameise')),Mitspieler(F,ra2,GA),'ameiseB'); S2=dazu((F:=tier('k_spinne')),Mitspieler(F,rs2,GS),'spinneB'); F2=FIGUREN[A2][0]; WEGB=['S0r']+(['F0r'] if 'F0r' in F2['kn'] else []); WEGF=[k for k in('A2l','A3l') if k in F2['kn']]
# --- 3: Biene stürzt sich auf eine Spinne und sticht ihr in den Hinterleib
X3,Y3=-1.6,1.9
S3W=lambda t:(bahn([(0,X3+8.4),(1.6,X3+1.7),(2.1,X3+2.9),(2.8,X3+.7),(3.5,X3-.6),(4.2,X3+1.0),(5.0,X3+3.4),(T4-.75,X3+3.6),(T4-.1,X3+2.0),(T4,X3+1.9),(T4+.45,X3+1.1),(9.5,X3+1.0)],t),Y3+bahn([(0,0),(1.6,0),(2.6,.7),(3.5,.2),(4.4,-.5),(5.2,.4),(T4,0),(9,0)],t))
def rs3(t):
    s=weich(t,T4+.03,T4+.35); x,y=S3W(t); return dict(x=x,y=y,z=.06-.46*s,gier=P3+.12*S(t*1.4)+.25*s,nick=.12+.06*S(t*4)*(1-s)+.12*s-.20*weich(t,T4+.35,T4+.7),roll=.06*S(t*2)+.30*s,kopf=(0,0),kief=.4+.4*S(t*7)*(1-s)+.5*s,leib=(-.22*s,.1*S(t*2)*(1-s)),rutsch=zw_(t,(T4,T4+.8)),hand={k:((x-1.6,y+e*.7,1.0+1.1*max(0,S(t*5+e))),(1-weich(t,5.6,5.9))*max(0,S(t*5+e))*(t>1.5)) for e,k in((-1,'0l'),(1,'0r'))})
S3=dazu((F:=tier('k_spinne')),Mitspieler(F,rs3,GS),'spinneC'); LBIENE=[V((X3+3.2,Y3,2.3))]
def ruecken(F,x0=-1.25):   # Oberkante des Hinterleibs aus dem Modell, Haare und Beine zählen nicht
    L=[(v.co.z,k,b.name.split('.')[0]) for k,b in F['obj'] if k in('H','B','K') and not b.name.startswith(('haar','faeden','borst')) for v in b.data.vertices if abs(v.co.x-x0)<.25 and abs(v.co.y)<.25]; L.sort(); print('Rücken der Spinne',[(round(a,2),k,n) for a,k,n in L[-3:]],flush=True); return L[-1]
RUECKEN,RK_,_=ruecken(FIGUREN[S3][0])
def lb(t): k=weich(t,T4-.42,T4-.05)*(1-weich(t,T4+.25,T4+.6)); return 2.75+.15*S(t*.9),-.35*weich(t,T4-1.0,T4-.45)*(1-k)+.22*k,.10*S(t*3)*(1-k),.20+1.25*k
B3F=tier('k_biene')
def lage3(t): o=ziele(lb,B3F,T4,LBIENE[0],GB); return (bahn([(0,(9,6,6.5)),(2,(4.5,4.4,5.0)),(4,(5.4,3.6,5.4)),(T4-.75,o+V((1.9,1.0,3.4))),(T4-.25,o+V((.5,.25,1.0))),(T4,o),(T4+.18,o+V((-.02,0,-.03))),(T4+.6,o+V((-.7,.4,1.6))),(8,(-4,4,5.5))],t),*lb(t))
B3=dazu(B3F,Flieger(B3F,lage3,GB,1.0),'bieneC')
def ra3(t):   # weicht der jagenden Spinne aus und springt nach dem Stich wieder vor
    x,y=S3W(t); d=bahn([(0,9.6),(1.6,3.0),(2.1,4.0),(2.8,2.9),(3.5,3.1),(4.2,2.8),(5.0,3.8),(T4-.3,2.9),(T4,3.3),(T4+.7,2.7),(9,2.7)],t); hoch=bogen_(t,2.45,2.85,1.1)+bogen_(t,3.9,4.3,1.3)+bogen_(t,T4+.25,T4+.62,1.0); return dict(x=x-d,y=y+bahn([(1.6,0),(2.6,-1.1),(3.4,.9),(4.2,1.4),(5.2,-.9),(T4,-.6),(9,0)],t),z=.05+hoch,gier=.25*S(t*1.7)+.1,nick=.14+.08*S(t*6)+.2*(hoch>.1),roll=.1*S(t*2.4),kopf=(.08,.2*S(t*2.6)),kief=.5+.5*S(t*9),leib=(.05*S(t*7),.12*S(t*2.2)),fuhl=-.4,luft=1 if hoch>.12 else 0,rutsch=zw_(t,(1.6,1.95),(2.85,3.1),(4.3,4.55)))
A3=dazu((F:=tier('k_ameise')),Mitspieler(F,ra3,GA),'ameiseC')
paar(0,-7.0,-1.0,1.7,[(2.75,'wirf_s'),(4.7,'spring_s'),(6.0,'schub_a')],.35)
paar(1,9.0,3.0,1.5,[(2.2,'weich_a'),(3.4,'wirf_a'),(5.3,'spring_a'),(6.6,'weich_s')],-.3)
paar(2,-7.4,6.4,1.9,[(2.6,'schub_s'),(4.0,'spring_a'),(5.4,'wirf_s')],-.3)
paar(3,2.6,6.6,1.8,[(2.5,'spring_a'),(3.6,'wirf_s'),(5.6,'weich_a'),(6.7,'schub_a')],.25)
paar(4,12.2,7.4,2.1,[(2.9,'schub_a'),(4.5,'wirf_a'),(6.4,'spring_s')],.3)
vor_b=set(sc.objects); q=PAARE[0][2](2.75+.52,False); BKP=V((q.x+.75,q.y+.35,0)); baum2(BKP.x,BKP.y,6.2,.34,71); KIPP=[o_ for o_ in sc.objects if o_ not in vor_b]; TK=2.75+.50   # dürrer Baum: die geschleuderte Spinne reißt ihn um
q=PAARE[3][2](3.6+.52,False); vor_b=set(sc.objects); BKP2=V((q.x+.8,q.y+.2,0)); baum2(BKP2.x,BKP2.y,5.4,.30,72); KIPP2=[o_ for o_ in sc.objects if o_ not in vor_b]; TK2=3.6+.50
def kippen(O_,p,t,t0,ri):
    s_=max(0,t-t0); w=0 if s_<=0 else min(1.42,.10*S(s_*30)*math.exp(-s_*6)+.25*s_+1.9*s_**2.4); 
    if s_>0 and w>=1.42: w=1.42+.05*S((s_-.8)*18)*math.exp(-max(0,s_-.8)*6)
    M=T_(p)@Matrix.Rotation(w,4,V((-S(ri),C(ri),0)))@T_(-p)
    for o_ in O_: o_.matrix_world=M
for i in range(4):   # Bienen stoßen im Hintergrund herab und ziehen wieder hoch
    x0,y0=[(-6,2.5),(3.5,3.4),(8,1.5),(-1,5.2)][i]; P=[(-.5,(x0+9,y0+2,7.5))]; t_=.9+i*.35
    while t_<10: P+=[(t_,(x0+1.6,y0+.3,2.6+ra.uniform(-.3,.4))),(t_+.75,(x0-1.8,y0-.3,4.9)),(t_+1.5,(x0+1.0,y0+1.4,5.6))]; t_+=2.2+ra.uniform(-.2,.3)
    F=tier('k_biene'); dazu(F,Flieger(F,bienenflug(P,i*1.7),GB,i),'biene%d'%i)
VOLKN=len(FIGUREN)
# --- 4: Das Feld leert sich, die Königinnen treten sich gegenüber. Ende genau in der Haltung von filmkreis.py, Bild 0
def rk(t): u=weich(t,8.7,9.45); g=1-u; x=bahn([(0,-13.4),(6.45,-13.4),(7.6,-11.0),(8.5,-9.3),(9.2,-9.0),(10,-9.0)],t); y=bahn([(0,-2.7),(6.45,-2.7),(7.6,-2.15),(8.5,-1.67),(9.2,-1.6),(10,-1.6)],t); return dict(x=x,y=y,z=.02,gier=.18+.05*g*S(t*1.5),nick=.14*u+g*(.10+.03*S(t*4)),roll=.04*g*S(t*3),kopf=(.02+.10*g*S(t*2),.12*g*S(t*2.4)),kief=.35+.55*max(0,S((t-8.1)*4))*zw_(t,(8.1,8.88)),leib=(.02,.10*g*S(t*3)),fuhl=-.5*u-.2*g)
def rn(t): u=weich(t,8.8,9.5); g=1-u; x=bahn([(0,13.6),(6.65,13.6),(7.8,10.8),(8.7,9.2),(9.3,9.0),(10,9.0)],t); y=bahn([(0,2.9),(6.65,2.9),(7.8,2.4),(8.7,2.05),(9.3,2.0),(10,2.0)],t); return dict(x=x,y=y,z=.05,gier=P3+.2+.04*g*S(t*1.2),nick=.16*u+g*(.10+.02*S(t*3)),roll=.03*g*S(t*2),kopf=(0,0),kief=.35,leib=(0,.05*g*S(t*2)))
def ll(t): return -.6+.3*(1-weich(t,8.2,9.6)),.12*(1-weich(t,8.6,9.6)),.06*S(t*2.9)*(1-weich(t,9.2,9.6)),.15
K,N_=figur('k_karmina'),figur('k_nyxara'); L=lavinia(); KI=dazu(K,Mitspieler(K,lambda t:rk(t-VERZ)),'Karmina'); NI=dazu(N_,Mitspieler(N_,lambda t:rn(t-VERZ)),'Nyxara'); LI=dazu(L,Flieger(L,lambda t:(bahn([(0,(9,9,12)),(6.75,(9,9,12)),(8.2,(5.4,6.8,9.2)),(9.6,(3.6,5.6,8.2))],t-VERZ),*ll(t-VERZ)),.86),'Lavinia')
# --- Messen und Nachstellen
nurs=(A1,S1,A2,S2,S3,B3)
for runde in range(9):
    neu=rechne(DAUER,nur=nurs if runde else None); LAGER[:]=[n if n is not None else LAGER[i] for i,n in enumerate(neu)] if runde else neu
    m=bei(A1,T1)['K']@BISS; a,b=glied2(S1,T1,'0l'); mi1=a.lerp(b,.45); d1=(m-naechst(m,a,b)).length; KZ['a']+=(mi1-m)*.85
    knie=bei(A2,T2-.02)['S0r']@F2['bein']['0r']['g']; a,b=glied2(S2,T2,'0l'); q=naechst(knie,a,b); d2=(knie-q).length; ZL['bein']=knie.copy() if runde==0 else ZL['bein']; KZ['s2']+=(knie-q)*(.9 if runde else 0)
    fk=bei(A2,T3-.02)['A1l']@F2['fu']['l'][1]; a,b=glied2(S2,T3,'0r'); q=naechst(fk,a,b); d3=(fk-q).length; ZL['fuhl']=fk.copy() if runde==0 else ZL['fuhl']; KZ['s3']+=(fk-q)*(.9 if runde else 0)
    H=bei(S3,T4)[RK_]; ziel=H@V((-1.25,0,RUECKEN-.10)); LBIENE[0]=ziel; d4=(FIGUREN[B3][1].spitze(T4)-ziel).length
    print('Schlacht Runde',runde,'Biss',round(d1,3),'Bein',round(d2,3),'Fühler',round(d3,3),'Stich',round(d4,3),flush=True)
    if runde and max(d1,d2,d3,d4)<.05: break
WEG1=['S0l']+(['F0l'] if 'F0l' in FIGUREN[S1][0]['kn'] else []); a,b=glied2(S1,T1+.10,'0l'); p1=trennen(S1,T1+.10,WEG1,FIGUREN[S1][0]['bein']['0l']['g'],(-.9,-1.5,3.3),(.35,1,.3),7.5)
p2=trennen(A2,T2+.02,WEGB,F2['bein']['0r']['g'],(-.7,-2.2,3.1),(.5,1,.3),-8); p3=trennen(A2,T3+.02,WEGF,F2['fu']['l'][1],(-.3,-1.7,3.0),(.3,1,.4),9); p4=ziel
for t,p,n,v in((T1+.10,p1,26,(1.6,.8,.2)),(T2+.02,p2,24,(.8,1.6,-.2)),(T3+.02,p3,18,(1.0,1.2,-.1)),(T4,p4,70,(-.6,-.5,1.8))): spritz(t,p,n,v,'saft',1.4,(.3,.7),(.008,.022)); BEBEN.append((t,.07,9))   # spritzt vom Glied weg, damit man es fliegen sieht
def nachlauf(i,k,art,a,b,o):   # Tropfen aus der offenen Stelle
    t=a
    while t<b: spritz(t,bei(i,t)[k]@V(o),2,(0,0,-.2),'saft',.35,(.4,.8),(.010,.022)); t+=.05
nachlauf(S1,'T0l','saft',T1+.12,4.3,FIGUREN[S1][0]['bein']['0l']['g']); nachlauf(A2,'T0r','saft',T2+.05,6.6,F2['bein']['0r']['g'])
for j in range(0,VOLKN):   # Aufprall und Tritte
    F_,s_,nm=FIGUREN[j]
    if not isinstance(s_,Mitspieler): continue
    t=0.
    while t<SD:
        p=bei(j,t)['B'].translation; v=(bei(j,t+.05)['B'].translation-bei(j,t)['B'].translation).length/.05
        if v>1.4: spritz(t,(p.x+ra.uniform(-.8,.8),p.y+ra.choice((-.6,.6)),.04),3,(0,0,1.1),'erde',1.2,(.35,.8),(.012,.045))
        t+=ra.uniform(.10,.2)
for x_,y_,t_ in((0,Y1,TC1),(X2,Y2,1.5),(X3,Y3,1.6),(-7.0,-1.0,1.7),(9.0,3.0,1.5)): wucht(t_,(x_,y_,.7),.8); BEBEN.append((t_,.10,7))
for t_,i_,a_,k_ in LAND: q=PAARE[i_][2](t_,a_); brocken(t_,(q.x,q.y,.08),int(22*k_),(0,0,1),3.0,(.05,.16)); [spritz(t_,(q.x,q.y,.06),int(34*k_),(0,0,1.8),'erde',3.0,(.5,1.1),(.02,.07)) for _ in(0,1)]; BEBEN.append((t_,.06*k_,8))
for p_,t_ in((BKP,TK),(BKP2,TK2)): brocken(t_,(p_.x,p_.y,1.5),26,(.6,0,1.5),3,(.04,.13),'holz'); spritz(t_,(p_.x,p_.y,2.6),90,(.5,-.3,1),'glut',3,(.7,1.8),(.012,.03)); spritz(t_+.95,(p_.x+2.4,p_.y,.2),90,(0,0,2),'erde',3,(.5,1.2),(.02,.08)); BEBEN.append((t_+.95,.08,7))
for x_,y_,t_ in((X2-4.7,Y2-1.7,T3+.60),(X2+1.75,Y2,4.32)): brocken(t_,(x_,y_,.08),24,(0,0,1),3,(.05,.15)); [spritz(t_,(x_,y_,.06),40,(0,0,1.8),'erde',3,(.5,1.1),(.02,.07)) for _ in(0,1)]; BEBEN.append((t_,.09,8))
schweben('asche',200,(0,-1,3.2),(30,18,8),(.5,.1,.6),(.008,.022))
tempo=lambda t:min(1 if not a<=t<b else (w if t<a+(b-a)*.6 else w+(1-w)*(t-a-(b-a)*.6)/((b-a)*.4)) for a,b,w in((T1-.03,T1+.48,.32),(T2-.02,T2+.36,.32),(T3-.02,T3+.40,.32),(T4-.04,T4+.18,.45))); DF,zeit,film=zeitlupe(DAUER,tempo)
START_P,START_Q=V((-13.0275,-1.8954,3.8077)),Quaternion((.5838,.4921,-.4196,-.4909)); bl=START_Q@V((0,0,-1)); START_Z=START_P+bl*12.0
fb,fc,fd=film(SB),film(SC),film(SD); FEST=[(3.7,8.6,2),(2.6,-14.4,2),(8.6,-13.6,2),(-4.6,-15,2)]
D1_,D2_,D3_=AB
def nach(d,ab,L): return [(film(d['t']+z)-ab,teil(d,d['t']+z)+V(o),teil(d,d['t']+z),br) for z,o,br in L]   # Kamera fliegt dem abgetrennten Glied nach
kam=baue_kamera([dict(von=0,k=[(0,(-2.0,-13.0,6.4),(.0,.4,1.0),20),(film(1.35),(-.6,-10.6,2.2),(.4,-.4,1.3),21),(fb+.1,(.2,-9.6,1.5),(.6,-.6,1.4),23)],r=[(0,.10),(film(1.35),-.02),(fb,-.07)]),
    dict(von=fb,ohne=('ameiseA','spinneA') if 0 else (),k=[(0,(-2.7,-7.9,1.0),(-.1,-2.9,1.45),27),(film(T1)-fb,(-1.1,-7.0,1.05),(-.1,-2.9,1.45),31)]+nach(D1_,fb,((.18,(.35,-4.5,-.15),33),(.34,(.45,-4.1,-.25),34),(.50,(.5,-4.2,-.1),33),(.75,(.7,-4.8,.5),29)))+[(fc-fb,(1.6,-8.0,1.0),(2.0,-2.8,1.2),25)],r=[(0,-.07),(film(T1)-fb,.06),(film(T1+.4)-fb,-.06),(fc-fb,.02)]),
    dict(von=fc,k=[(0,(6.6,-6.6,1.2),(4.4,-.3,1.7),23),(film(4.4)-fc,(5.4,-6.3,1.0),(3.3,-.3,1.4),26),(film(T2)-fc,(4.4,-5.9,1.1),(2.9,-.5,1.3),29)]+nach(D2_,fc,((.16,(.5,-4.4,.5),30),(.32,(.5,-4.3,.6),30)))+[(film(T3)-fc,(3.0,-4.6,1.9),(2.5,-.2,1.9),33)]+nach(D3_,fc,((.14,(.25,-3.0,.05),36),(.32,(.2,-2.9,-.05),37),(.48,(.3,-3.3,.2),32)))+[(film(T4-.32)-fc,(2.6,-3.6,3.6),(1.0,1.9,1.9),26),(film(T4)-fc,(2.9,-3.3,3.7),(1.35,1.9,1.9),28),(fd-fc,(2.0,-3.9,3.4),(.6,1.9,1.5),28)],r=[(0,.08),(film(T3)-fc,-.05),(film(T4)-fc,.06),(fd-fc,0)]),
    dict(von=fd,schutz=0,boden=.35,k=[(0,(-7.0,-6.4,.75),(-11.6,-2.5,1.5),25),(film(7.7+VERZ)-fd,(-9.6,-7.0,1.3),(-9.6,-2.0,1.6),22),(film(8.5+VERZ)-fd,(-12.6,-5.2,2.7),(-6.2,-.9,1.7),18),(DF-fd-.12,START_P,START_Z,14.5),(DF-fd,START_P,START_Z,14.5)],r=[(0,-.08),(film(8.4+VERZ)-fd,.02),(DF-fd-.1,0)])],DF,zeit,FEST)
KAM_=kam
def kam(s,t):   # Ende: Die Kamera kommt genau im ersten Bild von filmkreis.py an, auch in der Drehung und ohne Zittern
    p,q,b,sch,n=KAM_(s,t); u=weich(s,DF-.9,DF-1/FPS); return p.lerp(START_P,u),q.slerp(START_Q,u),b+(14.5-b)*u,sch+(12.88-sch)*u,n
p,q,b,sch,n=kam(DF-1/FPS,zeit(DF-1/FPS)); print('Anschluss Kamera: Weg',round((p-START_P).length,4),'Drehung',round(q.rotation_difference(START_Q).angle,4),'Linse',round(b,2),flush=True)
for nm,i,z_ in(('Karmina',KI,(-9,-1.6)),('Nyxara',NI,(9,2))): x=FIGUREN[i][1].L.regie(zeit(DF-1/FPS)); print('Anschluss',nm,round(math.hypot(x['x']-z_[0],x['y']-z_[1]),4),'nick',round(x['nick'],3),'gier',round(x['gier'],3))
SICHT+=[([o_ for i in range(VOLKN) if i not in(A1,S1) for o_ in zeigen(i)],lambda t,sn:sn<3),([o_ for i in(A1,S1) for o_ in zeigen(i)],lambda t,sn:sn<2),([o_ for i in(KI,NI,LI) for o_ in zeigen(i)],lambda t,sn:sn==3)]
# --- Prüfen: Wer steht zu lange auf der Stelle, wer steckt in wem, wie groß sind die Glieder im Bild?
STILL={}
for j in range(VOLKN):
    if not isinstance(FIGUREN[j][1],Mitspieler): continue
    Q=[bei(j,t)['B']@V((0,0,1.1)) for t in np.arange(0,SD,.05)]; m=0
    for a in range(len(Q)):
        b=a
        while b<len(Q) and (Q[b]-Q[a]).length<.40: b+=1
        m=max(m,(b-a)*.05)
    STILL[FIGUREN[j][2]]=round(m,2)
print('Längste Zeit im Umkreis von 0,4:',STILL,flush=True)
ENG={}
for j in range(VOLKN):
    for l in range(j):
        if any(not isinstance(FIGUREN[q][1],Mitspieler) for q in(j,l)): continue
        for t in np.arange(0,SD,.1):
            if t>=SC and (j in(A1,S1) or l in(A1,S1)): continue
            d=(bei(j,t)['B']@V((-.4,0,1.1))-bei(l,t)['B']@V((-.4,0,1.1))).length
            if d<1.5: ENG.setdefault((FIGUREN[l][2],FIGUREN[j][2]),[]).append((round(float(t),1),round(d,2)))
print('Zu eng:',{k:(v[0],v[-1],len(v)) for k,v in ENG.items()},flush=True)
for nm,d,z in(('Spinnenbein',D1_,.34),('Ameisenbein',D2_,.32),('Fühler',D3_,.32)):
    t=d['t']+z; p,q,br,_,_=kam(film(t),t); P_=[]
    for k,b in FIGUREN[d['i']][0]['obj']:
        if k in d['namen']: M=flug(d,k,t); P_+=[q.inverted()@(M@v.co-p) for v in list(b.data.vertices)[::7]]
    X_=[v.x/-v.z*br/18 for v in P_]; Y_=[v.y/-v.z*br/18*1280/590 for v in P_]; print('Glied im Bild',nm,'Breite',round((max(X_)-min(X_))/2,2),'Höhe',round((max(Y_)-min(Y_))/2,2),'Mitte',round(sum(X_)/len(X_),2),round(sum(Y_)/len(Y_),2),flush=True)
rechnen(TEIL,DF,zeit,kam,lambda t,s,kp,kq,sn:[setattr(o_,'hide_render',t>=SD) for o_ in KIPP+KIPP2]+[kippen(KIPP,BKP,t,TK,.5),kippen(KIPP2,BKP2,t,TK2,.2)]+[setattr(l.data,'energy',430+90*S(t*13+i*2)+70*S(t*23+i)) for i,l in enumerate(FL)],('Karmina',))
