# Film 1 vor dem Dreikampf, alles in 3D:  <blender-python> filmanfang.py <Ordner> teil=baum|bund|herz|kaelte|anklage|marsch|schlacht [fps=24 breite=960 proben=8 kerne=2 bilder=.. von= bis= schritt=]   mess=1: nur vorrechnen und messen
# Danach geht es ohne Lücke mit filmkreis.py weiter: Das letzte Bild von teil=schlacht hat dessen erste Kamera und dieselbe Haltung.
import os,sys
D_=os.path.dirname(os.path.abspath(__file__)); exec(open(D_+'/filmanfang_kern.py').read()); exec(open(D_+'/filmanfang_baum.py').read()); TEIL=OPT.get('teil','baum'); HAND0={}
pfad_y=lambda x:-10.2-1.1*S(x*.35); pfad_g=lambda x:math.atan(-1.1*.35*C(x*.35))
def objekt(m,bau,name): n=Netz(m); bau(n); o_=_fe(n,name); o_.rotation_mode='QUATERNION'; return o_
def lampe(p,st,c,g=.4): return leuchte('POINT',p,None,st,c,g)
def flugbahn(P,t,h=.03): v=(bahn(P,t+h)-bahn(P,t-h))/(2*h); return bahn(P,t),v
def bienenflug(P,ph,wank=.06):   # Biene folgt einer Bahn und legt sich in die Kurve
    def f(t):
        p,v=flugbahn(P,t); _,v2=flugbahn(P,t+.12); g=math.atan2(v.y,v.x); dg=(math.atan2(v2.y,v2.x)-g+P3)%TAU-P3; w=V((wank*S(t*3.1+ph),wank*S(t*2.3+ph*2),wank*1.5*S(t*4.2+ph))); return p+w,g,max(-.5,min(.5,v.z*.10))+.05*S(t*2+ph),max(-.6,min(.6,dg*3)),.25+.12*S(t*2.7+ph)-.02*v.length
    return f
HB=None
def herz_an(anz=30):
    global HB,HM,HI,HL
    HB,HM,HI=herz_bauen(anz); herz_halter(); HL=lampe(HERZ+V((0,-1.9,.1)),260,'#ff9a30',.8)
def herz_glut(e): HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55*e; HL.data.energy=260*e
# =====================================================================================================================
if TEIL=='baum':   # 9 s. Aus der Krone herab: Bienen am Stamm, Spinne am Faden, Ameisen tragen Blätter, unten schlägt das Herz
    SO_=welt('tag'); herz_an(12); DAUER=9.0; ra=random.Random(3); BLATT=[]
    for i in range(9):   # Zug mit Blättern nach rechts, dazwischen kommen leere zurück
        hin=i<6; x0=(-13.5+i*2.15 if hin else 5.5-(i-6)*4.6)+ra.uniform(-.3,.3); v=ra.uniform(1.15,1.35)*(1 if hin else -1); g_=ra.uniform(.46,.54); sy=(.45 if hin else -1.05)+ra.uniform(-.15,.15); ph=ra.uniform(0,9)
        def r(t,x0=x0,v=v,sy=sy,ph=ph,hin=hin):
            x=x0+v*t; return dict(x=x,y=pfad_y(x)+sy+.08*S(t*1.7+ph),z=.02,gier=pfad_g(x)+(0 if hin else P3)+.08*S(t*1.3+ph),nick=(.06 if hin else .02)+.03*S(t*7+ph),roll=.05*S(t*3.4+ph),kopf=(.14 if hin else .12*S(t*2.2+ph),.12*S(t*1.9+ph)),kief=.45 if hin else .3+.3*max(0,S(t*2+ph)),leib=(.04*S(t*3+ph),.10*S(t*3.4+ph+1)),fuhl=.1)
        F=tier('k_ameise'); dazu(F,Mitspieler(F,r,g_),'ameise%d'%i)
        if hin:
            c1=hx(ra.choice(['#6fa424','#9cc436','#4f8a1c'])); l_=ra.uniform(1.7,2.3); b=objekt(stoff('last',.5,.3,bump=.15,bs=9,fleck=.2),lambda n:_bl(n,[V((1.62+.35*S(q/9*2.2),.10*S(q/9*4),1.05+l_*q/9)) for q in range(10)],lambda t:.62*S(min(1,t*.93+.03)*3.1)**.7+.01,lambda t,e:mi(c1,hx('#d8e47a'),.6*(abs(e)<.12)+.15*t),.28,(.25,1,0),8),'last'); b.parent=F['kn']['K']; BLATT.append(b)
    for i,(x0,sy,v,g_) in enumerate(((9.5,.9,-.85,.55),(13.6,-.3,-.95,.62))):
        def r(t,x0=x0,sy=sy,v=v,i=i): x=x0+v*t; return dict(x=x,y=pfad_y(x)+sy,z=.05+.04*S(t*2.2+i),gier=pfad_g(x)+P3+.10*S(t*.9+i),nick=.06+.04*S(t*1.7+i),roll=.03*S(t*2),kopf=(0,0),kief=.2+.2*max(0,S(t*2.5+i)),leib=(.06*S(t*1.6),.08*S(t*1.4+i)))
        F=tier('k_spinne'); dazu(F,Mitspieler(F,r,g_),'spinne%d'%i)
    FA=(4.1,-10.6)   # Spinne seilt sich am Faden ab und dreht sich dabei
    zf=lambda t:bahn([(0,15.5),(3,12.4),(5.2,7.6),(6.8,5.2),(9,4.4)],t)
    def r(t): return dict(x=FA[0]+.18*S(t*1.1),y=FA[1]+.14*S(t*.9),z=zf(t),gier=1.2+.55*t+.3*S(t*1.3),nick=-1.15,roll=.1*S(t*1.7),kopf=(0,0),kief=.3,leib=(.1*S(t*2),.05*S(t*1.7)),wurf=1,luft=1)
    F=tier('k_spinne'); FS=dazu(F,Mitspieler(F,r,.5),'faden'); FADEN=objekt(glueh(stoff('faden',.3,0,bump=0,fleck=0),'#ffffff',.8),lambda n:_ro(n,[(0,0,0),(0,0,.5),(0,0,1)],lambda t:.012,(1,1,1),6),'faden')
    for i in range(8):
        a0=-2.7+i*.42+ra.uniform(-.2,.2); w=ra.choice((-1,1))*ra.uniform(.28,.42); R0=ra.uniform(7.2,10.5); z0=[21.5,18,15.5,12.5,10,8,6.5,5.2][i]; P=[(t,(C(a0+w*t)*(R0+.8*S(t+i)),S(a0+w*t)*(R0+.8*S(t+i))-1.0,z0+1.4*S(t*.7+i)-.18*t)) for t in np.linspace(-.5,9.5,21)]
        F=tier('k_biene'); dazu(F,Flieger(F,bienenflug(P,i*1.3),ra.uniform(.42,.55),i*.9),'biene%d'%i)
    LAGER=rechne(DAUER); print('Spinne am Faden',[tuple(round(c,1) for c in bei(FS,q)['B']@V((0,0,1.15))) for q in(2,4,6,8)],flush=True); schweben('pollen',150,(0,-10,6),(26,14,14),(.25,.05,.12),(.008,.020)); schweben('gruen',26,(0,-11,10),(24,16,22),(.3,.1,-.9),(.14,.24),.9,1.3)
    kam=baue_kamera([dict(von=0,k=[(0,(12.4,-19.5,21.6),(5.6,-10.5,20.0),24),(1.6,(10.6,-20.6,18.6),(3.4,-10.0,17.0),24),(3.6,(7.4,-21.6,10.6),(.2,-8.4,10.6),23),(5.6,(4.4,-21.4,4.0),(-.2,-7.8,5.0),24),(7.4,(2.0,-20.2,1.7),(.5,-7.4,2.9),25),(9,(.9,-18.9,1.25),(.5,-7.0,2.75),27)],r=[(0,-.12),(3,.06),(6,.03),(9,0)],boden=.6)],DAUER,lambda s:s)
    WEG=[(0,-.42,.02,7.0),(.9,-.10,.16,7.5),(1.9,.30,.02,8.5),(3.0,.22,-.20,9.5),(4.1,-.22,-.06,10.5),(5.2,-.30,.12,11.5)]; P=[]   # Bildlage (-1 bis 1) und Tiefe: die Biene bleibt im Bild und zieht den Blick nach unten
    for t,sx,sy,d in WEG: p,q,br,_,_=kam(t,t); P.append((t,p+q@V((sx*18/br*d,sy*18/br*590/1280*d,-d))))
    P=[(-.7,P[0][1]+V((-1.6,-.2,.5)))]+P+[(6.3,(-2.0,-9.0,5.4)),(7.2,(-1.75,-8.1,4.9)),(8.2,(-1.6,-7.9,4.7)),(9.6,(-1.55,-7.85,4.75))]; fl_=bienenflug(P,2.2,.04)
    def leit(t): p,g,n_,ro,be=fl_(t); w=weich(t,6.3,7.1); z=math.atan2(HERZ.y-p.y,HERZ.x-p.x); d=(z-g+P3)%TAU-P3; return p+V((0,0,.07*S(t*5)))*w,g+d*w,n_*(1-w)+.12*w,ro*(1-w),be   # am Ende schwebt sie vor dem Herzen und sieht es an
    F=tier('k_biene'); LB_=dazu(F,Flieger(F,leit,.66,.4),'leitbiene'); LAGER.append(rechne(DAUER,nur=(LB_,))[LB_])
    def bild(t,s,kp,kq,sn):
        herz_glut(1.0+.55*max(0,S(t*3.4))**6); X=bei(FS,t); e=X['H']@V((-2.3,0,1.55)); o_=V((4.1,-10.6,27)); FADEN.location=e; FADEN.rotation_quaternion=(o_-e).to_track_quat('Z','Y'); FADEN.scale=(1,1,(o_-e).length)
    rechnen(TEIL,DAUER,lambda s:s,kam,bild,('leitbiene','faden'))
# =====================================================================================================================
def bund_szene():   # die drei Königinnen legen ihre Waffen friedlich aneinander, genau die Geste, die später zum Dreierschlag wird
    global KI,NI,LI,PB,ZI
    PB=V((.10,-11.25,2.55)); y0=-11.2; ZT_=3.3; ZI={('K','0r'):PB+V((.40,0,.35)),('N','0l'):PB+V((-.45,0,.35))}; hebe=lambda t:weich(t,2.35,ZT_)*(1-weich(t,4.75,5.6))
    def rk(t):
        x=bahn([(0,-7.6),(1.3,-4.1),(2.3,-2.0),(2.8,-1.55),(4.8,-1.55),(5.7,-1.9),(7,-1.95)],t); y=y0+bahn([(0,-1.6),(1.5,-.5),(2.6,0)],t); w=hebe(t); b=weich(t,4.1,4.7)*(1-weich(t,5.7,6.4)); z=ZI['K','0r'].lerp(V((x+1.7,y-.8,1.1)),1-weich(t,2.5,ZT_)); z=z.lerp(V((x+1.7,y-.8,1.0)),weich(t,4.75,5.6))
        return dict(x=x,y=y,z=.02+.03*S(t*2),nick=.08+.10*w-.16*b,roll=.03*S(t*1.6),gier=bahn([(0,.30),(1.6,.18),(2.8,0)],t),kopf=(.06+.05*S(t*1.1)-.50*b,.08*S(t*1.3)),kief=.18+.05*S(t*2),leib=(.04*S(t*1.9),.08*S(t*1.5)),fuhl=.12*S(t*1.4)-.1*b,hand={'0r':(tuple(z),w)})
    def rn(t):
        x=bahn([(0,7.9),(1.4,4.6),(2.4,2.45),(2.95,2.05),(4.8,2.05),(5.7,2.35),(7,2.4)],t); y=y0+bahn([(0,-.9),(1.6,-.3),(2.7,0)],t); w=hebe(t-.12); b=weich(t,4.3,4.95)*(1-weich(t,5.9,6.6)); z=ZI['N','0l'].lerp(V((x-1.5,y-.9,1.4)),1-weich(t,2.55,ZT_)); z=z.lerp(V((x-1.4,y-.9,1.2)),weich(t,4.8,5.6))
        return dict(x=x,y=y,z=.05+.04*S(t*1.6+1)-.10*b,nick=.10+.10*w-.22*b,roll=.02*S(t*1.4),gier=P3+bahn([(0,-.22),(1.8,-.1),(2.9,0)],t),kopf=(0,0),kief=.15+.08*S(t*1.7),leib=(-.10*b+.04*S(t*1.5),.06*S(t*1.2)),hand={'0l':(tuple(z),w)})
    def ll(t): w=weich(t,2.3,ZT_)*(1-weich(t,4.8,5.7)); return bahn([(0,-1.2),(1.4,-1.45),(2.6,-1.57),(7,-1.5)],t)+.03*S(t*1.7),.06*S(t*2.1)-.16*w+.14*weich(t,4.4,5)*(1-weich(t,5.8,6.4)),.05*S(t*2.3),.15+1.40*w+.06*S(t*2.6)
    K,N_=figur('k_karmina'),figur('k_nyxara'); [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',1.0) for m in bpy.data.materials if m.name.startswith('saumglut')]; L=lavinia(); O=ziele(ll,L,ZT_,PB,.98); O2=ziele(ll,L,4.7,PB,.98)
    P=[(0,(2.2,-7.6,12.5)),(1.1,(.6,-9.0,8.0)),(2.0,O+V((0,.5,1.7))),(2.8,O+V((0,.25,.55))),(ZT_,O),(4.7,O2),(5.6,O+V((0,.5,.7))),(7,O+V((0,.6,.8)))]
    def lf(t): q=min(1,abs(t-4)/.7) if not ZT_<t<4.7 else 0; o=bahn(P,t) if not ZT_-.02<t<4.72 else ziele(ll,L,t,PB,.98); return (o+V((.04*S(t*2.7),.03*S(t*2.1),.05*S(t*3.7)))*weich(abs(t-4.0),.7,1.3),*ll(t))
    KI=dazu(K,Mitspieler(K,rk,1),'Karmina'); NI=dazu(N_,Mitspieler(N_,rn,1),'Nyxara'); LI=dazu(L,Flieger(L,lf,.98),'Lavinia'); return ZT_
def glied(F,X,k): b=F['bein'][k]; return X['S'+k]@b['g'],(X['F'+k]@b['f'] if 'F'+k in F['kn'] else X['S'+k]@b['f'])
def naechst(p,a,b): d=b-a; u=max(0,min(1,(p-a).dot(d)/max(1e-9,d.length_squared))); return a+d*u
if TEIL=='bund':   # 6.5 s
    welt('tag'); herz_an(12); DAUER=6.5; ra=random.Random(5); ZT_=bund_szene()
    for runde in range(5):   # Waffen so lange nachstellen, bis sie sich im Punkt berühren
        LAGER=rechne(DAUER,nur=(KI,NI,LI) if runde else None); M=[]
        for (w,k),i in((('K','0r'),KI),(('N','0l'),NI)): a,b=glied(FIGUREN[i][0],bei(i,ZT_+.3),k); q=naechst(PB,a,b); M.append((q-PB).length); ZI[w,k]=ZI[w,k]+(PB-q)*1.1
        M.append((FIGUREN[LI][1].spitze(ZT_+.3)-PB).length); print('Bund Runde',runde,'Abstand Karmina, Nyxara, Lavinia zum Punkt',[round(v,3) for v in M],flush=True)
        if max(M)<.04: break
    for i in range(10):   # Zeugen aus allen drei Völkern, in lockerem Bogen, jeder schaut anders
        art=('k_ameise','k_spinne','k_ameise','k_biene','k_spinne')[i%5]; sd=-1 if i<5 else 1; x=sd*(4.6+1.35*(i%5)+ra.uniform(-.4,.4)); y=-9.3+ra.uniform(-.6,.8)-(i%2)*.4; ph=ra.uniform(0,9); g0=math.atan2(-11.2-y,-x)+ra.uniform(-.3,.3)
        if art=='k_biene': P=[(0,(x,y,3.4+ra.random()*1.5)),(3,(x+.4*sd,y+.2,3.0+ra.random())),(7,(x+.2,y,3.2+ra.random()))]; F=tier(art); dazu(F,Flieger(F,(lambda t,P=P,ph=ph,g0=g0:(bahn(P,t)+V((.1*S(t*2+ph),0,.12*S(t*3.3+ph))),g0+.1*S(t+ph),.05,.05*S(t*2.2+ph),.25+.1*S(t*2+ph))),.5,ph),'zeuge%d'%i); continue
        def r(t,x=x,y=y,ph=ph,g0=g0): v=weich(t,4.3+ph*.05,5.1+ph*.05); return dict(x=x+.10*S(t*.8+ph),y=y,z=.02-.14*v+.03*S(t*2+ph),gier=g0+.12*S(t*.7+ph),nick=.06-.18*v,roll=.03*S(t+ph),kopf=(.08-.42*v+.06*S(t*2+ph),.2*S(t*.9+ph)),kief=.2,leib=(.04*S(t*2+ph),.05*S(t+ph)),fuhl=.15*S(t*2+ph))
        F=tier(art); dazu(F,Mitspieler(F,r,.52),'zeuge%d'%i)
    q=rechne(DAUER,nur=range(3,len(FIGUREN))); LAGER=[LAGER[i] if i<3 else q[i] for i in range(len(FIGUREN))]
    schweben('pollen',170,(0,-12,3.5),(18,9,8),(.22,.05,.10),(.006,.015)); spritz(ZT_,PB,46,(0,0,.5),'pollen',1.5,(1.0,2.4),(.008,.018)); spritz(ZT_+.15,HERZ+V((0,-1.3,0)),110,(0,-1.4,.3),'pollen',2.6,(1.2,2.8),(.008,.018))
    kam=baue_kamera([dict(von=0,k=[(0,(-2.6,-16.6,1.0),(-6.2,-12.5,1.6),27),(1.1,(-1.6,-17.2,.95),(-3.4,-11.8,1.9),25),(2.25,(-2.4,-18.0,.95),(-.4,-11.2,2.7),23)],r=[(0,.05),(2.2,0)]),
        dict(von=2.25,k=[(0,(5.4,-18.0,1.0),(.2,-10.8,2.9),25),(1.1,(3.2,-17.8,1.15),(.1,-10.8,3.1),27),(2.4,(.4,-18.2,1.5),(.0,-10.4,3.1),27),(4.25,(-2.4,-20.4,2.4),(.0,-9.2,3.4),26)],r=[(0,-.05),(2.0,0)])],DAUER,lambda s:s)
    BP=lampe(PB+V((0,-.8,.2)),0,'#ffd070',.3)
    def bild(t,s,kp,kq,sn): e=math.exp(-max(0,t-ZT_)*1.1)*(t>=ZT_-.05); herz_glut(1.0+.5*max(0,S(t*3.4))**6+2.4*e*weich(t,ZT_-.05,ZT_+.18)); BP.data.energy=150*e
    rechnen(TEIL,DAUER,lambda s:s,kam,bild,('Karmina','Nyxara','Lavinia'))
# =====================================================================================================================
if TEIL=='herz':   # 6 s. Risse laufen vom Einschlagpunkt los, das Herz wird in Scherben auseinandergerissen, das Licht der Welt geht aus
    SO_=welt('tag'); herz_an(38); DAUER=6.0; BR_=4.0; EIN_=V((.45,-.75,.55)).normalized(); rz=random.Random(21); LI0=[(l,l.data.energy) for l in SO_]
    KERN=objekt(glueh(stoff('kern',.3,0,bump=0,fleck=0),'#ffc860',9),lambda n:_ku(n,HERZ,(.52,.5,.62),hx('#ffb040'),.2,2,24),'kern'); KM=KERN.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; STOSS=[.9,1.75,2.45,3.0,3.4,3.7]
    SCH=[]
    for o_,m_ in HB:
        fern=(m_.normalized()-EIN_).length if m_.length>.01 else 1; d=(m_+V((0,-.45,.1))).normalized(); gr=max(o_.dimensions); v=d*rz.uniform(3.2,7.5)*(1.25-.35*min(1,gr))+V((rz.gauss(0,.8),-rz.uniform(.6,3.4),rz.uniform(.8,3.0))); v.y=min(v.y,-rz.uniform(2.6,5.2)); SCH.append((o_,m_,fern*.85,v,V((rz.gauss(0,1),rz.gauss(0,1),rz.gauss(0,1))).normalized(),rz.uniform(3,11),rz.uniform(.7,1.3)))
    print('Scherben',len(SCH),'Riss läuft über',round(max(s_[2] for s_ in SCH),2),'s',flush=True)
    def riss(t,vz): return sum(.0075*(1+.4*i)*weich(t-vz*.55,z,z+.07) for i,z in enumerate(STOSS))
    def scherbe(s_,t):
        o_,m_,vz,v,a,w,f=s_
        if t<BR_: g=riss(t,vz)*f; zi=.004*S(t*70+vz*9)*weich(t,2.4,3.9); o_.location=HERZ+m_*(1+g*1.6)+m_.normalized()*g*.55+V((zi,0,zi)); o_.rotation_quaternion=Quaternion(a,g*1.1); return
        s=t-BR_; p=HERZ+m_*1.12+v*s*(1-.06*s)+V((0,0,-4.4*s*s)); b=boden_z(p.x,p.y)+.10
        if p.z<b: p.z=b
        o_.location=p; o_.rotation_quaternion=Quaternion(a,.12+w*min(s,1.4))
    # Karmina und Nyxara stehen davor und werden zurückgeworfen
    def rk(t): z=weich(t,BR_+.02,BR_+.30); d=weich(t,BR_-1.6,BR_-.2); return dict(x=-4.6-1.7*z-.2*d,y=-11.4-1.5*z,z=.02-.30*z-.05*d,gier=.95-.22*z,nick=.04+.34*z+.05*S(t*3),roll=.05*d*S(t*21)*.5-.16*z,kopf=(.12+.20*z,.10*S(t*1.6)-.25*z),kief=.2+.6*d,leib=(.1*z,.1*S(t*2)),fuhl=-.5*z-.2*d,rutsch=zw_(t,(BR_+.02,BR_+.55)),hand={'0l':((-3.2-1.7*z,-10.6-1.5*z,2.6),z*(1-weich(t,5.2,5.9)))})
    def rn(t): z=weich(t,BR_+.05,BR_+.34); d=weich(t,BR_-1.5,BR_-.2); return dict(x=4.9+1.9*z+.25*d,y=-11.2-1.2*z,z=.05-.32*z,gier=P3-.9+.2*z,nick=.06+.34*z,roll=.03*d*S(t*19)+.14*z,kopf=(0,0),kief=.2+.5*d,leib=(.12*z,.08*S(t*1.7)),rutsch=zw_(t,(BR_+.05,BR_+.6)),hand={'0r':((3.4+1.9*z,-10.2-1.2*z,2.8),z*(1-weich(t,5.3,6.0))),'0l':((3.0+1.9*z,-11.4-1.2*z,2.5),z*(1-weich(t,5.1,5.8)))})
    K,N_=figur('k_karmina'),figur('k_nyxara'); KI=dazu(K,Mitspieler(K,rk),'Karmina'); NI=dazu(N_,Mitspieler(N_,rn),'Nyxara'); LAGER=rechne(DAUER)
    for i,z in enumerate(STOSS): BEBEN.append((z,.035+.012*i,9)); spritz(z,HERZ+EIN_*1.15,16+7*i,(.4,-1.5,.6),'harz',1.5+.25*i,(.4,1.1),(.008,.022))
    BEBEN.append((BR_,.34,3.4)); spritz(BR_,HERZ+V((0,-.6,0)),260,(0,-3.2,.8),'harz',6.0,(.5,1.7),(.010,.034)); spritz(BR_,HERZ+V((0,-.6,0)),120,(0,-3,1),'funke',9,(.25,.7),(.008,.02))
    for i in range(130): a=rz.uniform(P3,TAU); q=rz.uniform(4,9); TEILCH.append(dict(t=BR_+.05,p=V((C(a)*5.4,S(a)*7.0,.06)),v=V((C(a)*q,S(a)*q,rz.uniform(.3,1.8))),l=rz.uniform(.5,1.2),g=rz.uniform(.02,.07),a='erde',ph=0))
    schweben('pollen',110,(0,-10,4),(18,8,9),(.22,.05,.10),(.005,.013)); schweben('gruen',42,(0,-11,6),(22,14,14),(.6,-.3,-1.6),(.13,.22),1.0,1.6,BR_+.1)
    WL=objekt(weichstoff('welle',.9,.0,.10),lambda n:_ku(n,(0,0,0),1,hx('#ffcf70'),0,2,40),'welle'); WL.visible_shadow=WL.visible_diffuse=False; WLM=(next(n for n in WL.data.materials[0].node_tree.nodes if n.type=='EMISSION').inputs[1],next(n for n in WL.data.materials[0].node_tree.nodes if n.type=='MAP_RANGE').inputs[3])   # Lichtwelle rast nach außen
    tempo=lambda t:(.16 if 0<=t-BR_<.045 else .42+.58*(t-BR_-.045)/.40 if 0<=t-BR_<.445 else 1); DF,zeit,film=zeitlupe(DAUER,tempo)
    kam=baue_kamera([dict(von=0,k=[(0,(3.6,-13.6,3.0),(.05,-5.2,4.25),34),(film(1.75),(2.2,-11.9,3.4),(.15,-5.2,4.4),38),(film(3.0),(1.0,-11.4,3.8),(.15,-5.2,4.4),39),(film(BR_)-.06,(.6,-11.0,3.9),(.1,-5.2,4.35),40),(film(BR_)+.35,(-.2,-12.6,3.3),(.0,-5.4,4.1),30),(film(5.0),(-1.0,-19.5,1.7),(.0,-7,3.2),22),(DF,(-1.5,-21.4,1.5),(.0,-7,3.3),21)],r=[(0,.05),(film(3.4),-.05),(film(BR_)+.2,.09),(DF,-.02)])],DF,zeit)
    WB=sc.world.node_tree.nodes['Background'].inputs
    def bild(t,s,kp,kq,sn):
        for q in SCH: scherbe(q,t)
        h=1-weich(t,BR_+.15,BR_+1.6); k=weich(t,BR_-3,BR_-.1); fl=1; sf=s-film(BR_); hell=0 if sf<-.001 else math.exp(-max(0,sf-1.5/24)*26); HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=(.50-.20*k) if t<BR_ else .16*h+.55*hell+.04; HI.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=(1.0+1.6*k) if t<BR_ else .55*h+2.0*hell+.1
        KM.default_value=(1.5+2.6*k)*fl if t<BR_ else 0; KERN.hide_render=t>=BR_; HL.data.energy=(260+160*k) if t<BR_ else 2400*hell+200*h*math.exp(-sf*3)
        for l,e in LI0: l.data.energy=e*(.10+.90*h)
        LI0[1][0].data.color=mi((.6,.8,1),(.4,.55,1),1-h); WB[1].default_value=.75*(.20+.80*h); u=sf/.34; WL.hide_render=not 0<u<1; WL.location=HERZ
        if 0<u<1: WL.scale=(1.2+4.6*u**.7,)*3; WLM[0].default_value,WLM[1].default_value=.9*(1-u),.10*(1-u)
    rechnen(TEIL,DF,zeit,kam,bild,())
# =====================================================================================================================
if TEIL=='kaelte':   # 8 s. Schnee und Hunger, eine Ameise bricht zusammen, dann schlägt der Blitz ein und der Baum brennt
    SO_=welt('nacht'); DAUER=8.0; ra=random.Random(9); BL1,AST=5.2,6.75; SN2=4.75; frier=lambda t,ph:S(t*27+ph)*(.6+.4*S(t*1.7+ph))
    def huddel(x,y,g0,ph,g_,art='k_ameise',extra=None,name='tier'):
        def r(t):
            fl=weich(t,BL1+.25+ph*.03,BL1+.7+ph*.03); d=dict(x=x+.012*frier(t,ph)+fl*(2.6+ph*.2)*(t-BL1-.3)*(1 if x>0 else -1)*(t>BL1+.3),y=y-fl*.8*(t-BL1-.3)*(t>BL1+.3),z=(-.40+.04*S(t*1.2+ph))*(1-fl)+.02,gier=g0+(0 if t<BL1+.3 else (0-g0 if x>0 else P3-g0)*weich(t,BL1+.3,BL1+.9)),nick=-.02+.012*frier(t,ph+2),roll=.018*frier(t,ph+1),kopf=(-.34+.05*S(t*.8+ph)+.6*fl,.10*S(t*.6+ph)),kief=.10+.05*frier(t,ph),leib=(.14*(1-fl),.03*S(t+ph)),fuhl=-.45*(1-fl)+.05*frier(t,ph))
            if extra: d.update(extra(t,d))
            return d
        F=tier(art); return dazu(F,Mitspieler(F,r,g_),name)
    for i,(x,y,g0) in enumerate(((-6.4,-11.6,.5),(-5.0,-10.4,-.2),(3.8,-10.8,2.6),(5.2,-11.9,2.2),(6.3,-10.5,3.3))): huddel(x,y,g0,i*1.7,ra.uniform(.48,.55),name='ameise%d'%i)
    def schleppt(t,d):   # schleppt sich heran, bricht zusammen
        f=weich(t,2.25,2.62); n=weich(t,2.62,3.0); x=bahn([(0,-3.9),(.8,-3.2),(1.5,-2.6),(2.2,-2.2),(2.6,-2.0)],t); h=max(0,S(t*5.2)) if t<2.3 else 0; return dict(x=x,y=-12.3,z=-.12-.10*h-.34*f+.05*n*(1-n)*4,gier=.12,nick=.02+.08*h-.12*f,roll=.10*h+.62*f,kopf=(-.22+.18*h-.22*f,.25*f),kief=.15+.2*h,leib=(.10+.1*f,.10*f),fuhl=-.4-.4*f)
    KO=huddel(0,0,0,3.1,.56,extra=schleppt,name='schwache')
    def stupst(t,d):   # die andere eilt zu ihr und stupst sie an
        x=bahn([(0,1.9),(2.5,1.8),(3.3,.35),(8,.35)],t); st=max(0,S((t-3.3)*7.5)) if 3.3<t<4.7 else 0; return dict(x=x-.10*st,y=-12.1,z=-.10,gier=P3+.05+(0 if t<BL1+.2 else -.9*weich(t,BL1+.1,BL1+.4)),nick=.03-.06*st,kopf=(-.16-.18*st+.5*weich(t,BL1,BL1+.2),.10*S(t*2)),kief=.2,leib=(.05,.05*S(t*2)),fuhl=-.1+.3*st,roll=0)
    huddel(0,0,0,.7,.54,extra=stupst,name='helferin'); huddel(7.8,-12.4,2.7,4.4,.60,'k_spinne',name='spinne0'); huddel(-8.6,-12.6,.6,5.6,.58,'k_spinne',name='spinne1')
    F=tier('k_biene'); dazu(F,Flieger(F,lambda t:(V((2.3,-13.6,.42+.02*S(t*3))),.7,-.05,2.55+.05*S(t*9)*max(0,S(t*1.3)),.55+.10*S(t*2.2),.0 if S(t*1.9)<.75 else .5),.52,0,7),'biene')   # liegt auf dem Rücken, zuckt noch
    n=Netz(stoff('schale',.7,.1,bump=.4,bs=14,fleck=.25)); _ku(n,(.35,-13.0,.10),(.42,.36,.20),hx('#6a4a2a'),.3,2,18); _ku(n,(.35,-13.0,.20),(.30,.25,.14),hx('#1a100a'),.2,2,18); _fe(n,'schale')   # leere Futterschale
    for o_,m_ in []: pass
    # Reste des Herzens: erloschene Scherben am Boden
    HB,HM,HI=herz_bauen(26,5); HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.03; HI.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.10
    for i,(o_,m_) in enumerate(HB): x=ra.gauss(0,4.6); y=-8.3-abs(ra.gauss(0,.9)); o_.scale=(.55,)*3; o_.location=(x,y,boden_z(x,y)+.03); o_.rotation_quaternion=Quaternion((ra.gauss(0,1),ra.gauss(0,1),ra.gauss(0,1)),ra.uniform(0,3)).normalized()
    HM.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=0; HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0
    # Blitz: verzweigte Bahn vom Himmel in die Krone und am Stamm herunter
    BM=glueh(stoff('blitz',.3,0,bump=0,fleck=0),'#dfe6ff',38); rb=random.Random(14)
    def zack(a,b,k,rauh):   # Halbieren und versetzen: große Schwünge und feine Zacken zugleich, nie gerade
        P=[V(a),V(b)]; st=(V(b)-V(a)).length*rauh
        for _ in range(k):
            R=[P[0]]
            for p,q in zip(P,P[1:]): R+=[p.lerp(q,rb.uniform(.36,.64))+V((rb.gauss(0,st),rb.gauss(0,st*.5),rb.gauss(0,st*.35))),q]
            P=R; st*=.53
        return P
    def blitz(n,a,b,w,tief,spitz=0):
        P=zack(a,b,6-tief,.085 if tief else .06); N_=len(P)-1; d_=[w*(1-(1-.12)*spitz*i/N_)*(.78+.44*rb.random()) for i in range(N_+1)]; _ro(n,P,d_,(1,1,1),6)
        if tief<3:
            for i in sorted(rb.sample(range(3,N_-1),(7,3,2)[tief])): d=(V(b)-V(a)).normalized()+V((rb.choice((-1,1))*rb.uniform(.35,1.0),rb.gauss(0,.3),rb.uniform(-.25,.15))); blitz(n,P[i],P[i]+d*(V(b)-V(a)).length*rb.uniform(.08,.34),w*rb.uniform(.22,.5),tief+1,1)
    ZIEL_B=V((2.9,-3.9,17.5)); BO=objekt(BM,lambda n:(blitz(n,V((9,-4,58)),ZIEL_B,.17,0),blitz(n,ZIEL_B,V((4.4,-6.0,.6)),.08,1)),'blitz'); BO.visible_shadow=False; BLI=leuchte('SUN',(6,-12,14),(0,-6,4),0,(.80,.88,1),.02); BLP=lampe(ZIEL_B+V((0,-3,0)),0,'#dfe6ff',.6)
    # Feuer: am Einschlag, am Stamm, am Fuß, wächst
    FW=[]
    for i,(x,y,z,b_,h_,ab_) in enumerate(((4.9,-6.2,0,2.6,4.2,2.02),(8.4,-10.0,0,2.2,2.8,AST-BL1+.05),(10.2,-10.6,0,1.7,2.3,AST-BL1+.25),(6.9,-10.9,0,1.5,2.0,AST-BL1+.12))): feuer(x,y,b_,h_,i+60,11,True); FW.append((x,y,z,BL1+ab_))   # sitzt auf der Rinde, in der Krone und am Fuß
    FWA=Feuerwand(ZIEL_B,BL1+.03); DRA=Dunkelrauch([((3.6,-3.2,19.5),.2,1.7),((6.5,-4.0,21.0),.5,2.0),((3.8,-3.6,14.5),.45,1.5),((4.4,-3.8,9.5),1.0,1.4),((8.8,-9.2,1.8),AST-BL1+.25,1.1)],BL1,18)
    FLI=[lampe((5,-9.5,3),0,'#ff7a2a',.8),lampe((4.5,-10,17),0,'#ff7a2a',1.0),lampe((8.5,-12.5,1.8),0,'#ff7a2a',.5)]
    # brennender Ast stürzt herunter
    P0=[V((-3.2,0,.2)),V((-1.6,.1,.0)),V((0,0,.05)),V((1.7,-.15,.25)),V((3.4,.1,.1))]; AO=objekt(RIN,lambda n:(_ro(n,P0,lambda t:.42-.25*t,lambda t,q:mi(hx('#0a0606'),hx('#3a1c10'),max(0,S(q*7+t*9))),18),[_ro(n,[P0[2+i%2]+V((i*.4-.8,0,0)),P0[2]+V((i*.9-1.2,(-1)**i*.9,.7+.2*i)),P0[2]+V((i*1.2-1.4,(-1)**i*1.7,1.0+.3*i))],lambda t:.14*(1-t)+.01,hx('#160c08'),9) for i in range(4)]),'ast')
    def ast(t):
        s=max(0,min(1,(t-AST+1.35)/1.35)); p=V((5.0,-7.6,18.0)).lerp(V((8.6,-10.2,.45)),s*.9+.1*s*s); p.z=18.0-17.55*s*s; w=.35+2.5*s
        if t>AST: r=t-AST; p.z+=.55*max(0,S(min(P3,r*7)))*math.exp(-r*2.5); w=2.85+.12*math.exp(-r*5)*S(r*20)
        return p,Quaternion((.2,1,.1),w)@Quaternion((0,0,1),.5)
    LAGER=rechne(DAUER); x_=bei(KO,2.6)['B'].translation; spritz(2.6,(x_.x,x_.y,.06),40,(0,-.3,.4),'schnee',.9,(.5,1.1),(.012,.032))
    schweben('schnee',560,(-1,-13,5),(30,16,13),(-.9,-.1,-1.25),(.010,.026),.35,1.3); schweben('blatt',30,(0,-12,7),(26,14,14),(-1.0,-.2,-1.0),(.13,.22),1.0,1.2)
    BEBEN+=[(BL1,.30,3.2),(AST,.26,4.5)]; [spritz(BL1+d_,ZIEL_B+V((x_,0,z_)),n_,(vx,-2,vz),'funke',st,(.3,1.2),(.010,.04)) for d_,x_,z_,n_,vx,vz,st in((0,0,0,60,3.5,-1.5,6),(.03,.3,-.5,70,5,-4,5),(.07,-.2,.4,40,-3,3,8),(.13,.4,-1.2,60,2,-6,4))]; spritz(BL1+.02,ZIEL_B,200,(0,-1,-1),'glut',6,(.9,2.4),(.02,.05)); brocken(BL1,ZIEL_B,40,(0,-2,1),4,(.06,.16),'holz')
    q=ast(AST)[0]; brocken(AST,(q.x,q.y,.1),46,(0,-.6,1),3.2,(.05,.16),'holz'); spritz(AST,(q.x,q.y,.2),240,(0,-.6,2.6),'glut',4.4,(.6,1.9),(.014,.036)); spritz(AST,(q.x,q.y,.1),120,(0,0,1.6),'erde',3.6,(.6,1.2),(.02,.07))
    for i in range(130): z=ra.uniform(BL1+.3,8); spritz(z,(ra.uniform(3,7),ra.uniform(-8.5,-6),ra.choice((1,9,17,19))),2,(.2,-.2,1.6),'glut',.9,(.8,1.8),(.012,.03))
    kam=baue_kamera([dict(von=0,k=[(0,(-9.4,-17.4,.95),(-5.2,-11.4,.9),30),(1.6,(-5.6,-17.0,.85),(-2.6,-11.8,.85),31),(3.0,(-2.4,-16.6,.8),(-1.0,-12.2,.7),34),(4.75,(-.9,-16.2,.9),(-.6,-12.2,.75),37)],r=[(0,.03),(4.7,-.02)]),
        dict(von=SN2,k=[(0,(-3.4,-25.5,.8),(1.0,-5.0,9.6),17),(1.1,(-2.6,-25.2,.8),(1.6,-5.0,9.2),17),(2.0,(-1.2,-24.4,.9),(3.2,-7.0,6.4),18),(3.25,(-.4,-23.4,1.0),(3.6,-7.5,5.6),18.5)],r=[(0,-.05),(3.2,.04)])],DAUER,lambda s:s)
    WB=sc.world.node_tree.nodes['Background'].inputs; WB0=WB[1].default_value
    def bild(t,s,kp,kq,sn):
        d=t-BL1; b=0 if d<-.02 else max(math.exp(-max(0,d)*16),.8*math.exp(-abs(d-.20)*26),.45*math.exp(-abs(d-.40)*22)); BO.hide_render=b<.12; BM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=45*b; BLI.data.energy=7*b; BLP.data.energy=9000*b; WB[1].default_value=WB0*(1+3.0*b)
        for (x,y,z,z0),(o_,p,_) in zip(FW,FEUER): g=weich(t,z0,z0+1.1); o_.hide_render=g<.02; o_.scale=(g,g,g); o_.location=(x*(1-g),y*(1-g),z)
        FWA.setzen(t); DRA.setzen(t); f=.85+.15*S(t*13)+.1*S(t*23); FLI[0].data.energy=1500*weich(t,BL1+.5,BL1+1.5)*f; FLI[1].data.energy=3800*weich(t,BL1+.1,BL1+.9)*f; FLI[2].data.energy=1100*weich(t,AST,AST+.5)*f; p,q=ast(t); AO.location=p; AO.rotation_quaternion=q; AO.hide_render=t<AST-1.35
    rechnen(TEIL,DAUER,lambda s:s,kam,bild,())
# =====================================================================================================================
if TEIL=='anklage':   # 7.5 s, drei Schnitte zu 2.5 s. Jede Königin klagt an, jede in ihrer Art: Karmina hart, Lavinia königlich, Nyxara kalt
    ort_brand(); DAUER=7.5; Z1,Z2_,Z3_=1.45,2.5+1.35,5.0+1.55; HAUP={'h':V((1.9,-2.3,.0)),-1:V((0,0,0)),1:V((0,0,0))}
    def rk(t):
        a=weich(t,.75,1.2)*(1-weich(t,1.40,Z1)); w=weich(t,.7,1.0)*(1-weich(t,2.2,2.5)); hoch=HAUP['h']+V((-.5,.35,3.3)); p=HAUP['h'].lerp(hoch,a if t<Z1 else 0); d=puls(t,Z1,.24,-.16,-.08,.6,.7); return dict(x=-.1+.25*weich(t,1.3,Z1),y=0,z=.02+.10*a-.12*weich(t,1.38,Z1+.03)*(1-weich(t,1.6,2.1)),gier=-.52+.05*S(t*1.1),nick=.06+d,roll=.04*S(t*1.7)-.10*a,kopf=(.04+.22*a-.30*weich(t,1.35,Z1)*(1-weich(t,1.6,2.0)),.16*S(t*2.2)+.10*S(t*9)*zw_(t,(1.5,2.4))*.6),kief=.25+.75*max(0,S(t*9.5))*zw_(t,(.2,1.0),(1.5,2.45))+.5*a,leib=(.05*S(t*2),.12*S(t*1.8)),fuhl=-.35+.3*S(t*2.4),hand={'0r':(tuple(p),w)})
    def rn(t):
        s=t-5; w=weich(s,.62,1.02); w_l=weich(s,.78,1.22); k=weich(s,1.36,Z3_-5); x=.0; p0=lambda e:V((x+e*(1.25-1.05*k),-1.9-.15*k,2.55-.55*k+.25*weich(s,.9,1.3)*(1-k)))+HAUP[e]*k; return dict(x=x,y=.4-.35*weich(s,.2,2.3),z=.06-.10*weich(s,.1,1.2)+.05*k,gier=bahn([(-.05,P3+.33),(.80,P3+H2+.26)],s)+.06*S(s*.8),nick=.10+.10*weich(s,.4,2.2),roll=.13*weich(s,.5,1.15)*(1-weich(s,1.25,1.5)),kopf=(0,0),kief=.12+.35*weich(s,1.5,1.7)*(1-weich(s,2,2.4)),leib=(.05*S(s*1.2),.04*S(s)),hand={'0r':(tuple(p0(-1)),w),'0l':(tuple(p0(1)+V((.1,0,.35*(1-k)))),w_l)})
    LAV0=V((-5.4,-1.5,3.0)); AIM=[.34,0.]; ZN=V((.5,.35,1.75))   # Nyxaras Kopf
    def ll(t): s=t-2.5; k=weich(s,.95,Z2_-2.5); hol=weich(s,.3,.9)*(1-weich(s,.95,1.2)); return AIM[0]+.04*S(s*1.4)*(1-k)-.35*(1-weich(s,0,.7)),.08+.05*S(s*2.1)*(1-k)-.20*hol+.50*k,.07*S(s*2.3)*(1-k),.10+.08*S(s*2.6)*(1-k)-.35*hol+(1.56+AIM[1])*k
    def lf(t): s=t-2.5; k=weich(s,.95,Z2_-2.5); return (LAV0+V((-.35*weich(s,.4,.95)+.95*k+.04*S(s*2.2),.18*k,.09*S(s*3.0)+.35*weich(s,.4,.95)*(1-k))),*ll(t))
    K,N_=figur('k_karmina'),figur('k_nyxara'); L=lavinia(); KI=dazu(K,Mitspieler(K,rk),'Karmina'); LI=dazu(L,Flieger(L,lf,.98),'Lavinia'); NI=dazu(N_,Mitspieler(N_,rn),'Nyxara')
    def lanze_ab(g,b_):   # Winkel zwischen Lanze und Nyxaras Kopf, Lavinia bleibt ihr zugewandt
        AIM[0],AIM[1]=g,b_; X=FIGUREN[LI][1].schritt(Z2_+.5); a=X['H']@LTAILLE; b=X['H']@LSPITZE; return (b-a).angle(ZN-b),(ZN-b).length,(b-a).normalized()
    g0,b0,w_=.34,0.,.4; best=lanze_ab(g0,b0)
    while w_>.01:
        neu=min(((lanze_ab(max(-.5,min(.9,g0+x*w_)),max(-.7,min(1.1,b0+y*w_))),x,y) for x,y in((1,0),(-1,0),(0,1),(0,-1))),key=lambda q:q[0][0])
        if neu[0][0]<best[0]-1e-4: best=neu[0]; g0=max(-.5,min(.9,g0+neu[1]*w_)); b0=max(-.7,min(1.1,b0+neu[2]*w_))
        else: w_/=2
    lanze_ab(g0,b0); print('Lanze: Winkel zu Nyxaras Kopf',round(math.degrees(best[0]),2),'Grad, Abstand',round(best[1],2),'gier',round(g0,2),'beuge',round(b0,2),'Richtung',tuple(round(v,2) for v in best[2]),flush=True)
    for runde in range(5):   # Karminas Hieb trifft den Boden
        LAGER=rechne(DAUER,.8); p=glied(K,bei(KI,Z1),'0r')[1]; print('Hieb in den Boden, Spitze über Grund',round(p.z,3),flush=True)
        if abs(p.z-.02)<.04: break
        HAUP['h'].z+=(.02-p.z)*.9
    for runde in range(7):   # Nyxaras Klingen sollen sich wirklich kreuzen
        a,b=glied(N_,bei(NI,Z3_),'0r'),glied(N_,bei(NI,Z3_),'0l'); best=min(((naechst(a[0].lerp(a[1],u/24),*b)-a[0].lerp(a[1],u/24)).length,u) for u in range(6,24)); X_=a[0].lerp(a[1],best[1]/24)
        if best[0]<.05: break
        d=naechst(X_,*b)-X_; HAUP[-1]+=d*.7; HAUP[1]-=d*.7; q=rechne(DAUER,.8,(NI,)); LAGER[NI]=q[NI]
    print('Nyxaras Klingen kreuzen sich, Abstand',round(best[0],3),'bei',tuple(round(v,2) for v in X_),flush=True)
    BEBEN.append((Z1,.16,7)); BEBEN.append((Z3_,.05,9)); brocken(Z1,(p.x,p.y,.05),40,(.3,-.6,1),2.6,(.04,.13)); [spritz(Z1,(p.x,p.y,.06),34,(.3,-.6,2.0),'erde',2.6,(.5,1.1),(.02,.06)) for _ in range(3)]; spritz(Z1,p,90,(0,-.4,1.8),'glut',3.4,(.5,1.3),(.010,.030)); spritz(Z3_,X_,60,(0,-.6,.8),'funke',4.2,(.25,.6),(.006,.016))
    for i in range(60): spritz(Z2_+i*.012,FIGUREN[LI][1].spitze(Z2_+i*.012),2,(0,0,-.4),'harz',.5,(.5,1.1),(.008,.018))
    schweben('asche',120,(0,-2,3),(12,9,7),(.4,.1,.5),(.006,.018)); FEST=[(3.7,8.6,2.0)]
    kam=baue_kamera([dict(von=0,k=[(0,(4.3,-5.9,1.0),(.75,-.7,1.75),35),(1.2,(4.1,-6.0,.80),(.85,-.9,1.75),31),(1.45,(4.2,-6.1,.70),(1.0,-1.1,1.30),31),(2.5,(3.5,-5.4,1.0),(.85,-.95,1.85),36)],r=[(0,-.10),(1.45,-.05),(2.5,-.13)],schutz=0),
        dict(von=2.5,k=[(0,(-4.4,-8.6,1.7),(-4.2,-1.2,3.0),29),(1.0,(-3.9,-9.0,1.5),(-3.6,-1.1,2.8),26),(1.4,(-3.3,-9.4,1.4),(-2.9,-1.0,2.6),24),(2.5,(-2.6,-9.1,1.4),(-2.6,-.9,2.5),25)],r=[(0,.08),(1.35,-.03),(2.5,.02)],schutz=0),
        dict(von=5.0,k=[(0,(.35,-7.6,.75),(.0,-.4,1.75),32),(2.5,(.10,-5.6,.95),(.0,-.5,1.85),37)],r=[(0,-.03),(2.5,.02)],schutz=0)],DAUER,lambda s:s)
    SICHT+=[(zeigen(KI),lambda t,sn:sn==0),(zeigen(LI),lambda t,sn:sn==1),(zeigen(NI),lambda t,sn:sn>=1)]; VL=leuchte('AREA',(1.6,-5.5,3.4),(.4,0,2.0),70,'#ffd98a',2.0)
    def bild(t,s,kp,kq,sn): VL.location=(1.6,-5.5,3.4) if sn!=1 else (-4.4,-6.8,4.2); VL.data.color=((1,.72,.42),(1,.88,.55),(.55,.68,1))[sn]; VL.data.energy=(110,90,150)[sn]; [setattr(l.data,'energy',430+90*S(t*13+i*2)+70*S(t*23+i)) for i,l in enumerate(FL)]
    rechnen(TEIL,DAUER,lambda s:s,kam,bild,('Karmina','Lavinia','Nyxara'))
# =====================================================================================================================
if TEIL=='marsch':   # 6 s, zwei Schnitte. Die Kamera rennt neben den Ameisen her. Dann vor den Spinnen zurück, bis links und rechts die Ameisen an ihr vorbeistürmen
    ort_brand(); DAUER=6.0; ra=random.Random(12); VA,VS=3.9,3.6; BAEUME=[(-15,-4.6),(-14.6,3),(14.8,2.2),(15.2,-5.4),(12.8,-10.2),(24.5,-4.4),(26,5.2),(31,.4),(21.5,8.6),(29,-8.5)]; KY=1.2
    for k,(x,y) in enumerate(BAEUME[5:]): baum2(x,y,9+.4*(k%3),.6,40+k)
    for k,(x,y,b_,h_) in enumerate(((27.5,3.0,2.6,3.4),(29.5,-3.6,3.0,3.8),(23.5,9.4,2.4,3.0),(22.5,-7.6,2.2,2.8),(33,5,3.2,4.0))): feuer(x,y,b_,h_,k+120)
    WEGF=[(b,p) for b,p,_ in FEUER if (-22<p.x<-2 and -10<p.y<-3.6) or (1<p.x<23 and abs(p.y)<4.8)]   # Feuer, durch die die Kamera fahren würde
    for b,p in WEGF: b.hide_render=True; b.scale=(0,0,0)
    BALLEN[:]=[q for q in BALLEN if not any((q[1]-p).length<.01 for _,p in WEGF) or q[0].__setattr__('hide_render',True)]; print('Feuer aus der Fahrbahn genommen:',len(WEGF),flush=True)
    def weiche(x,y,eng=1.7):   # läuft um Bäume herum
        for bx,by in BAEUME: d=y-by; y+=(1 if d>=0 else -1)*max(0,eng-abs(d))*math.exp(-((x-bx)/2.4)**2)
        return y
    def laeufer(art,x0,y0,v,g_,ph,ab_,name):
        def r(t):
            s=t-ab_; x=x0+v*s+.35*S(s*1.1+ph)+(1.6 if art=='k_ameise' and t>=3 else 0); y=weiche(x,y0+.35*S(s*.8+ph*2)); hu=max(0,S(s*1.35+ph))**8   # ab und zu ein Satz über Steine
            if art=='k_ameise': d=y-KY; y+=(1 if d>=0 else -1)*max(0,2.35-abs(d))*weich(t,4.5,5.3)   # Gasse für die Kamera
            return dict(x=x,y=y,z=.04+.10*abs(S(s*7.5+ph))+.55*hu,gier=(0 if v>0 else P3)+.10*S(s*1.1+ph),nick=.10+.07*S(s*15+ph)+.18*hu,roll=.07*S(s*7.5+ph),kopf=(-.12+.10*S(s*5+ph),.12*S(s*1.9+ph)),kief=.45+.45*S(s*(8+ph*.2)+ph),leib=(.05*S(s*7.5+ph),.10*S(s*7.5+ph+1)),fuhl=-.35+.1*S(s*6+ph),luft=1 if hu>.35 else 0)
        F=tier(art); return dazu(F,Mitspieler(F,r,g_),name)
    A_=[laeufer('k_ameise',-18.2+[0,-2.3,-4.7,-7.2,-9.9][i%5]+ra.uniform(-.5,.5)-(i//5)*.8,[-2.7,-.6,1.7][i//5]+ra.uniform(-.35,.35),VA*ra.uniform(.98,1.03),ra.uniform(.62,.76),ra.uniform(0,9),0,'ameise%d'%i) for i in range(14)]
    S_L=[laeufer('k_spinne',18.8+[0,2.6,1.5,4.4,5.4,7.0,8.4,3.4,6.4][i]+ra.uniform(-.2,.2),[-.3,-2.5,2.3,-.9,2.9,-2.6,.8,.9,4.4][i],-VS*ra.uniform(.98,1.03),ra.uniform(.66,.80),ra.uniform(0,9),3,'spinne%d'%i) for i in range(9)]
    B_L=[]
    for i in range(8): x0=17.2+i*1.5+ra.uniform(-.6,.6); y0=ra.uniform(-3.4,4); z0=ra.uniform(3.3,5.6); P=[(3+q,(x0-5.0*q,y0+1.0*S(q*1.3+i),z0-.5*q*(i%2)+.5*S(q*1.7+i))) for q in np.linspace(-3.2,3.5,15)]; F=tier('k_biene'); B_L.append(dazu(F,Flieger(F,bienenflug(P,i*1.7),ra.uniform(.62,.78),i),'biene%d'%i))
    LAGER=rechne(DAUER,.5)
    for gr,a,b in((A_,0,6),(S_L,2.4,6)):   # jeder Tritt wirft Erde
        for i in gr:
            t=a
            while t<b: p=bei(i,t)['B'].translation; sg=-1 if gr is A_ else 1; spritz(t,(p.x+ra.uniform(-1,.6),p.y+ra.choice((-.6,.6)),.04),3,(sg*1.2,0,1.0),'erde',1.0,(.35,.8),(.012,.045)); t+=ra.uniform(.09,.18)
    schweben('asche',210,(6,-1,3),(56,14,7),(-.8,.1,.5),(.008,.022))
    kam=baue_kamera([dict(von=0,folgt=lambda t:V((VA*t,0,0)),k=[(0,(-13.4,-8.0,.85),(-18.6,-1.0,1.05),28),(1.5,(-16.0,-7.6,.55),(-19.8,-1.0,1.05),27),(3,(-20.6,-7.0,.60),(-21.2,-.8,1.05),27)],r=[(0,-.05),(1.5,.04),(3,-.03)]),
        dict(von=3,folgt=lambda t:V((-VS*(t-3),0,0)),k=[(0,(14.4,-4.0,.55),(20.1,-.3,2.25),22),(1.4,(14.2,-1.8,.48),(19.9,.1,2.15),21),(2.2,(14.6,.6,.52),(19.8,.4,1.6),20),(3,(14.5,KY,.62),(19.6,.5,1.5),19)],r=[(0,.07),(1.6,-.03),(3,-.08)])],DAUER,lambda s:s,[(x,y,1.3) for x,y in BAEUME])
    # Wie nah kommen sich Läufer fremder Völker und die Bäume?
    print('Abstand Ameise zu Spinne am Ende',round(min((bei(i,5.98)['B'].translation-bei(j,5.98)['B'].translation).length for i in A_ for j in S_L),2),'| Körper zu Baum',round(min(math.hypot((bei(i,t)['B']@V((0,0,1))).x-x,(bei(i,t)['B']@V((0,0,1))).y-y) for i in A_+S_L for t in np.arange(0,6,.1) for x,y in BAEUME),2),flush=True)
    for i in range(24): BEBEN.append((i*.25,.018,8))
    LI2=leuchte('AREA',(-8,-9,5),(-8,0,1),160,'#ffc27a',5)
    def bild(t,s,kp,kq,sn): LI2.location=(kp.x+2,kp.y-2,5); LI2.rotation_euler=(V((kp.x+(4 if sn else -2),0,1))-V(LI2.location)).to_track_quat('-Z','Y').to_euler(); [setattr(l.data,'energy',430+90*S(t*13+i*2)+70*S(t*23+i)) for i,l in enumerate(FL)]
    rechnen(TEIL,DAUER,lambda s:s,kam,bild,())
# =====================================================================================================================
if TEIL=='schlacht': exec(open(D_+'/filmanfang_schlacht.py').read())
