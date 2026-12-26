# Schlacht der Völker, 9.4 s Handlung, vier Einstellungen. Jeder Treffer wird vorgerechnet und nachgestellt, bis er sitzt, erst dann fällt das Glied.
ort_brand(); DAUER=9.6; ra=random.Random(31); T1,T2,T3,T4=2.95,4.75,5.18,6.05; SB,SC,SD=2.30,4.05,6.75; GA,GS,GB=.86,.90,.74
KZ={'a':V((0,0,0)),'s2':V((0,0,0)),'s3':V((0,0,0)),'s1':V((0,0,0))}; BISS=V((1.62,0,1.02))   # Korrekturen aus der Messung, Mitte zwischen den Kieferspitzen
def kaempfer(art,i,mx,my,tc,ph,g_,sd):   # rennt an, prallt auf, kämpft nach eigenem Takt weiter. sd=+1 kommt von links
    v=ra.uniform(4.6,5.4); ab_=(1.62 if art=='k_ameise' else 1.85)*g_; tk=ra.uniform(.85,1.2)
    def r(t):
        q=(t-tc)*tk+ph; an=weich(t,tc-.25,tc+.05); st=max(0,S(q*2.7))**3*an; x=mx-sd*ab_-sd*v*max(0,tc-t)-sd*(.30*math.exp(-max(0,t-tc)*3)*max(0,S((t-tc)*8)) if t>tc else 0)+sd*(.42*st-.35*max(0,S(q*.9+1))*an); y=my+.35*S(q*.8+ph)*an; g=(0 if sd>0 else P3)+.28*S(q*1.1)*an; rn_=1-an
        d=dict(x=x,y=y,z=.05+.09*rn_*abs(S(t*8+ph))+.10*st,gier=g,nick=.10+.06*rn_*S(t*16+ph)+.34*st*(1 if i%2 else .5)-.10*an*max(0,S(q*1.9)),roll=.08*S(q*2.1),kopf=(.05+.25*st,.32*S(q*2.3)*an),kief=.45+.5*S(t*(9+ph%2)+ph),leib=(-.15*st+.05*S(t*7),.14*S(q*1.9)),fuhl=-.4+.25*S(q*3))
        if art=='k_spinne':
            for e,k in((-1,'0r'),(1,'0l')): u=max(0,S(q*2.7+(1.6 if e>0 else 0))); d.setdefault('hand',{})[k]=((x+sd*(1.15+.55*u)*g_*1.5,y-e*sd*(-.55+.35*u),(2.3-1.7*u)*g_),an*min(1,u*2.2))
        return d
    F=tier(art); return dazu(F,Mitspieler(F,r,g_),'%s%d'%(art[2:],i))
def glied2(i,t,k): a,b=glied(FIGUREN[i][0],bei(i,t),k); return a,b   # Lage in der Welt, Größe steckt in der Matrix
# --- 1: Ameise fängt das Schlagbein der Spinne mit den Kiefern und reißt es ab
Y1=-2.9; TC1=1.35
def ra1(t):
    k=weich(t,T1-.32,T1-.02)*(1-weich(t,T1+.10,T1+.6)); o=KZ['a']*k; x=bahn([(0,-7.6),(TC1,-1.75),(1.75,-1.95),(2.35,-2.15),(T1-.12,-1.78),(T1+.08,-1.70),(T1+.35,-2.35),(4.2,-1.9),(9,-1.8)],t); rs=puls(t,T1+.10,0,1,.6,.12,.7)
    return dict(x=x+o.x,y=Y1+.10*S(t*2)+o.y,z=.05+o.z,gier=.08*S(t*1.7)+.55*rs,nick=.08+.05*S(t*3)+.16*k-.10*rs,roll=.05*S(t*2)-.25*rs,kopf=(.05+.10*k,.10*S(t*2.2)*(1-k)+.55*rs),kief=bahn([(0,.5),(2.4,.6),(T1-.30,1.05),(T1-.04,.9),(T1+.02,.12),(T1+.7,.08),(T1+1.0,.7)],t),leib=(-.10*k,.12*S(t*2)-.2*rs),fuhl=-.55,rutsch=zw_(t,(TC1,TC1+.4),(T1-.05,T1+.4)))
def rs1(t):
    x=bahn([(0,8.6),(TC1,1.55),(1.75,1.72),(2.5,1.80),(T1,1.58),(T1+.45,2.55),(4.2,2.9),(9,3.2)],t); w=weich(t,T1-.75,T1-.45)*(1-weich(t,T1+.15,T1+.6)); hoch=V((x-.75,Y1+.75,3.0)); schl=V((-.55,Y1+.25,.95))+KZ['s1']; z=hoch.lerp(schl,weich(t,T1-.24,T1)); sch=weich(t,T1+.06,T1+.3)
    return dict(x=x,y=Y1+.12*S(t*1.6),z=.05,gier=P3+.08*S(t*1.4)-.45*sch,nick=.12+.20*weich(t,T1-.7,T1-.4)*(1-weich(t,T1-.2,T1))+.30*sch*(1-weich(t,3.7,4.3)),roll=.04*S(t*2)+.22*sch,kopf=(0,0),kief=.4+.4*S(t*6)+.4*sch,leib=(.05*S(t*2),.1*S(t*1.9)),rutsch=zw_(t,(TC1,TC1+.35),(T1+.1,T1+.45)),hand={'0l':(tuple(z),w)})
A1=dazu((F:=tier('k_ameise')),Mitspieler(F,ra1,.92),'ameiseA'); S1=dazu((F:=tier('k_spinne')),Mitspieler(F,rs1,.92),'spinneA')
# --- 2: Spinne schlägt einer Ameise erst ein Bein, dann den Fühler ab
X2,Y2=3.4,-.2
def ra2(t):
    a=weich(t,T2+.02,T2+.22); b=weich(t,T3+.02,T3+.3); x=bahn([(0,-4.4),(1.5,X2-1.6),(2.2,X2-1.9),(3.0,X2-1.55),(4.1,X2-1.75),(T2,X2-1.50),(T3,X2-1.72),(5.7,X2-2.7),(9,X2-3.1)],t)
    return dict(x=x,y=Y2-.18*a-.3*b+.08*S(t*2),z=.05-.16*a-.22*b,gier=.05*S(t*2)-.18*a-.55*b,nick=.12+.06*S(t*5)-.20*a+.10*b,roll=.04*S(t*3)+.30*a+.10*b,kopf=(.10-.22*a+.05*b,.12*S(t*2.4)-.4*b),kief=.6+.4*S(t*9),leib=(.05*a,.12*S(t*2)),fuhl=-.05+.15*S(t*4)*(1-a),rutsch=zw_(t,(T2+.02,T2+.3),(T3+.02,T3+.55)))
def rs2(t):
    x=bahn([(0,X2+7.4),(1.5,X2+1.9),(2.3,X2+2.2),(3.2,X2+1.75),(4.1,X2+1.95),(T2,X2+1.10),(T3,X2+1.05),(5.8,X2+1.7),(9,X2+1.2)],t); w=weich(t,4.0,4.3)*(1-weich(t,T2+.14,T2+.55)); w2=weich(t,T2-.1,T2+.2)*(1-weich(t,T3+.14,T3+.6))
    q=V((x-1.0,Y2+1.2,3.1)).lerp(ZL['bein']+KZ['s2'],weich(t,T2-.20,T2)).lerp(ZL['bein']+KZ['s2']+V((-.5,-.9,-.35)),weich(t,T2+.005,T2+.13)); q2=V((x-.9,Y2-1.1,3.3)).lerp(ZL['fuhl']+KZ['s3'],weich(t,T3-.18,T3)).lerp(ZL['fuhl']+KZ['s3']+V((-.4,.9,-.8)),weich(t,T3+.005,T3+.13))
    return dict(x=x,y=Y2+.08*S(t*1.8),z=.08,gier=P3+.06*S(t*1.7),nick=.14+puls(t,T2,.22,-.10,.02,.36,.4)+puls(t,T3,.18,-.16,-.04,.3,.5),roll=puls(t,T2,-.12,.12,.04)+puls(t,T3,.12,-.14,-.05),kopf=(0,0),kief=.4+.3*S(t*7),leib=(.04*S(t*2),.1*S(t*2.1)),hand={'0l':(tuple(q),w),'0r':(tuple(q2),w2)})
ZL={'bein':V((X2-.6,Y2-.6,1.0)),'fuhl':V((X2+.1,Y2+.3,1.9))}
A2=dazu((F:=tier('k_ameise')),Mitspieler(F,ra2,GA),'ameiseB'); S2=dazu((F:=tier('k_spinne')),Mitspieler(F,rs2,GS),'spinneB'); F2=FIGUREN[A2][0]; WEGB=['S0r']+(['F0r'] if 'F0r' in F2['kn'] else []); WEGF=[k for k in('A2l','A3l') if k in F2['kn']]
# --- 3: Biene stürzt sich auf eine Spinne und sticht ihr in den Hinterleib
X3,Y3=-1.6,1.9
def rs3(t):
    s=weich(t,T4+.03,T4+.35); x=bahn([(0,X3+8.4),(1.6,X3+1.7),(3,X3+1.5),(5,X3+1.8),(9,X3+1.8)],t); return dict(x=x,y=Y3+.1*S(t*1.5),z=.06-.46*s,gier=P3+.12*S(t*1.4)+.25*s,nick=.12+.06*S(t*4)*(1-s)+.12*s-.20*weich(t,T4+.35,T4+.7),roll=.06*S(t*2)+.30*s,kopf=(0,0),kief=.4+.4*S(t*7)*(1-s)+.5*s,leib=(-.22*s,.1*S(t*2)*(1-s)),rutsch=zw_(t,(T4,T4+.8)),hand={k:((x-1.6,Y3+e*.7,1.0+1.1*max(0,S(t*5+e))),(1-weich(t,5.6,5.9))*max(0,S(t*5+e))*(t>1.5)) for e,k in((-1,'0l'),(1,'0r'))})
S3=dazu((F:=tier('k_spinne')),Mitspieler(F,rs3,GS),'spinneC'); LBIENE=[V((X3+3.2,Y3,2.3))]
def ruecken(F,x0=-1.25):   # Oberkante des Hinterleibs aus dem Modell, Haare und Beine zählen nicht
    L=[(v.co.z,k,b.name.split('.')[0]) for k,b in F['obj'] if k in('H','B','K') and not b.name.startswith(('haar','faeden','borst')) for v in b.data.vertices if abs(v.co.x-x0)<.25 and abs(v.co.y)<.25]; L.sort(); print('Rücken der Spinne',[(round(a,2),k,n) for a,k,n in L[-3:]],flush=True); return L[-1]
RUECKEN,RK_,_=ruecken(FIGUREN[S3][0])
def lb(t): k=weich(t,T4-.42,T4-.05)*(1-weich(t,T4+.25,T4+.6)); return 2.75+.15*S(t*.9),-.35*weich(t,T4-1.0,T4-.45)*(1-k)+.22*k,.10*S(t*3)*(1-k),.20+1.25*k
B3F=tier('k_biene')
def lage3(t): o=ziele(lb,B3F,T4,LBIENE[0],GB); return (bahn([(0,(9,6,6.5)),(2,(4.5,4.4,5.0)),(4,(5.4,3.6,5.4)),(T4-.75,o+V((1.9,1.0,3.4))),(T4-.25,o+V((.5,.25,1.0))),(T4,o),(T4+.18,o+V((-.02,0,-.03))),(T4+.6,o+V((-.7,.4,1.6))),(8,(-4,4,5.5))],t),*lb(t))
B3=dazu(B3F,Flieger(B3F,lage3,GB,1.0),'bieneC')
A3=kaempfer('k_ameise',9,X3,Y3,1.6,.6,GA,1)
for i,(mx,my,tc) in enumerate(((-4.9,-.9,1.7),(6.9,2.2,1.5),(-5.2,3.9,1.9),(2.0,4.7,1.8),(7.8,5.4,1.9))): kaempfer('k_ameise',i,mx,my,tc,i*1.9,GA*ra.uniform(.92,1.05),1); kaempfer('k_spinne',i,mx,my,tc,i*1.3+.7,GS*ra.uniform(.9,1.03),-1)
for i in range(4):   # Bienen stoßen im Hintergrund herab und ziehen wieder hoch
    x0,y0=[(-6,2.5),(3.5,3.4),(8,1.5),(-1,5.2)][i]; P=[(-.5,(x0+9,y0+2,7.5))]; t_=.9+i*.35
    while t_<10: P+=[(t_,(x0+1.6,y0+.3,2.6+ra.uniform(-.3,.4))),(t_+.75,(x0-1.8,y0-.3,4.9)),(t_+1.5,(x0+1.0,y0+1.4,5.6))]; t_+=2.2+ra.uniform(-.2,.3)
    F=tier('k_biene'); dazu(F,Flieger(F,bienenflug(P,i*1.7),GB,i),'biene%d'%i)
VOLKN=len(FIGUREN)
# --- 4: Das Feld leert sich, die Königinnen treten sich gegenüber. Ende genau in der Haltung von filmkreis.py, Bild 0
def rk(t): u=weich(t,8.7,9.45); g=1-u; x=bahn([(0,-13.4),(SD-.3,-13.4),(7.6,-11.0),(8.5,-9.3),(9.2,-9.0),(10,-9.0)],t); y=bahn([(0,-2.7),(SD-.3,-2.7),(7.6,-2.15),(8.5,-1.67),(9.2,-1.6),(10,-1.6)],t); return dict(x=x,y=y,z=.02,gier=.18+.05*g*S(t*1.5),nick=.14*u+g*(.10+.03*S(t*4)),roll=.04*g*S(t*3),kopf=(.02+.10*g*S(t*2),.12*g*S(t*2.4)),kief=.35+.55*max(0,S((t-8.1)*4))*zw_(t,(8.1,8.88)),leib=(.02,.10*g*S(t*3)),fuhl=-.5*u-.2*g)
def rn(t): u=weich(t,8.8,9.5); g=1-u; x=bahn([(0,13.6),(SD-.1,13.6),(7.8,10.8),(8.7,9.2),(9.3,9.0),(10,9.0)],t); y=bahn([(0,2.9),(SD-.1,2.9),(7.8,2.4),(8.7,2.05),(9.3,2.0),(10,2.0)],t); return dict(x=x,y=y,z=.05,gier=P3+.2+.04*g*S(t*1.2),nick=.16*u+g*(.10+.02*S(t*3)),roll=.03*g*S(t*2),kopf=(0,0),kief=.35,leib=(0,.05*g*S(t*2)))
def ll(t): return -.6+.3*(1-weich(t,8.2,9.6)),.12*(1-weich(t,8.6,9.6)),.06*S(t*2.9)*(1-weich(t,9.2,9.6)),.15
K,N_=figur('k_karmina'),figur('k_nyxara'); L=lavinia(); KI=dazu(K,Mitspieler(K,rk),'Karmina'); NI=dazu(N_,Mitspieler(N_,rn),'Nyxara'); LI=dazu(L,Flieger(L,lambda t:(bahn([(0,(9,9,12)),(SD,(9,9,12)),(8.2,(5.4,6.8,9.2)),(9.6,(3.6,5.6,8.2))],t),*ll(t)),.86),'Lavinia')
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
WEG1=['S0l']+(['F0l'] if 'F0l' in FIGUREN[S1][0]['kn'] else []); a,b=glied2(S1,T1+.10,'0l'); p1=trennen(S1,T1+.10,WEG1,FIGUREN[S1][0]['bein']['0l']['g'],(-1.6,-1.5,3.6),(.3,1,.4),11)
p2=trennen(A2,T2+.02,WEGB,F2['bein']['0r']['g'],(-1.2,-2.6,3.0),(.8,.3,.5),-13); p3=trennen(A2,T3+.02,WEGF,F2['fu']['l'][1],(-1.8,-1.2,3.8),(.2,.9,.5),15); p4=ziel
for t,p,n,v in((T1+.02,p1,60,(-.4,-.8,.9)),(T1+.10,p1,150,(-1.2,-1.4,1.6)),(T2+.01,p2,130,(-1.0,-2.0,1.0)),(T3+.01,p3,100,(-1.4,.4,1.6)),(T4,p4,110,(-.6,-.5,1.8))): spritz(t,p,n,v,'saft',2.6,(.4,1.2),(.010,.034)); spritz(t,p,30,v,'funke',4,(.15,.4),(.006,.014)); BEBEN.append((t,.10,8))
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
for x_,y_,t_ in((0,Y1,TC1),(X2,Y2,1.5),(X3,Y3,1.6),(-4.9,-.9,1.7),(6.9,2.2,1.5)): wucht(t_,(x_,y_,.7),.8); BEBEN.append((t_,.10,7))
schweben('asche',200,(0,-1,3.2),(30,18,8),(.5,.1,.6),(.008,.022))
tempo=lambda t:min(1 if not a<=t<b else (w if t<a+(b-a)*.6 else w+(1-w)*(t-a-(b-a)*.6)/((b-a)*.4)) for a,b,w in((T1-.05,T1+.30,.34),(T2-.03,T2+.20,.40),(T4-.04,T4+.22,.40))); DF,zeit,film=zeitlupe(DAUER,tempo)
START_P,START_Q=V((-13.0275,-1.8954,3.8077)),Quaternion((.5838,.4921,-.4196,-.4909)); bl=START_Q@V((0,0,-1)); START_Z=START_P+bl*12.0
fb,fc,fd=film(SB),film(SC),film(SD); FEST=[(3.7,8.6,2),(2.6,-14.4,2),(8.6,-13.6,2),(-4.6,-15,2)]
kam=baue_kamera([dict(von=0,k=[(0,(-2.0,-13.0,6.4),(.0,.4,1.0),20),(film(1.35),(-.6,-10.6,2.2),(.4,-.4,1.3),21),(fb+.1,(.2,-9.6,1.5),(.6,-.6,1.4),23)],r=[(0,.10),(film(1.35),-.02),(fb,-.07)]),
    dict(von=fb,k=[(0,(-2.7,-7.9,1.0),(-.1,-2.9,1.45),27),(film(T1)-fb,(-1.2,-7.7,.95),(-.1,-2.9,1.45),30),(film(T1+.35)-fb,(.0,-8.0,.9),(-.3,-3.0,1.5),28),(fc-fb,(.9,-8.4,.9),(.2,-3.0,1.4),26)],r=[(0,-.07),(film(T1)-fb,.06),(fc-fb,.02)]),
    dict(von=fc,k=[(0,(5.8,-6.3,1.7),(3.3,-.3,1.3),25),(film(T2)-fc,(4.8,-6.4,1.1),(3.0,-.4,1.3),28),(film(T3)-fc,(3.4,-6.5,1.2),(2.9,-.3,1.4),28),(film(5.5)-fc,(2.6,-5.6,2.8),(1.9,.6,1.7),25),(film(T4)-fc,(2.9,-3.9,4.0),(1.35,1.9,1.9),27),(fd-fc,(2.2,-4.1,3.7),(1.1,1.9,1.5),28)],r=[(0,.08),(film(T3)-fc,-.05),(film(T4)-fc,.06),(fd-fc,0)]),
    dict(von=fd,schutz=0,boden=.35,k=[(0,(-7.0,-6.4,.75),(-11.6,-2.5,1.5),25),(film(7.7)-fd,(-9.6,-7.0,1.3),(-9.6,-2.0,1.6),22),(film(8.5)-fd,(-12.6,-5.2,2.7),(-6.2,-.9,1.7),18),(DF-fd-.12,START_P,START_Z,14.5),(DF-fd,START_P,START_Z,14.5)],r=[(0,-.08),(film(8.4)-fd,.02),(DF-fd-.1,0)])],DF,zeit,FEST)
KAM_=kam
def kam(s,t):   # Ende: Die Kamera kommt genau im ersten Bild von filmkreis.py an, auch in der Drehung und ohne Zittern
    p,q,b,sch,n=KAM_(s,t); u=weich(s,DF-.9,DF-1/FPS); return p.lerp(START_P,u),q.slerp(START_Q,u),b+(14.5-b)*u,sch+(12.88-sch)*u,n
p,q,b,sch,n=kam(DF-1/FPS,zeit(DF-1/FPS)); print('Anschluss Kamera: Weg',round((p-START_P).length,4),'Drehung',round(q.rotation_difference(START_Q).angle,4),'Linse',round(b,2),flush=True)
for nm,i,z_ in(('Karmina',KI,(-9,-1.6)),('Nyxara',NI,(9,2))): x=FIGUREN[i][1].L.regie(zeit(DF-1/FPS)); print('Anschluss',nm,round(math.hypot(x['x']-z_[0],x['y']-z_[1]),4),'nick',round(x['nick'],3),'gier',round(x['gier'],3))
SICHT+=[([o_ for i in range(VOLKN) if i not in(A1,S1) for o_ in zeigen(i)],lambda t,sn:sn<3),([o_ for i in(A1,S1) for o_ in zeigen(i)],lambda t,sn:sn<2),([o_ for i in(KI,NI,LI) for o_ in zeigen(i)],lambda t,sn:sn==3)]
rechnen(TEIL,DF,zeit,kam,lambda t,s,kp,kq,sn:[setattr(l.data,'energy',430+90*S(t*13+i*2)+70*S(t*23+i)) for i,l in enumerate(FL)],('Karmina',))
