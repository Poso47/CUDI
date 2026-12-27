# Der neue Anfang als Film (GESCHICHTE.md "Der Anfang"):  <blender-python> filmneu.py <Ordner> akt=1..7 [fps breite proben kerne bilder von bis mess=1]
# 1 Winter  2 Füttern, Seide, Erde  3 Schwur  4 Das Wesen im Herzen  5 Brand, drei Rettungen  6 Sturz und Verdacht  7 Hunger
import os,sys,textwrap
D1_=os.path.dirname(os.path.abspath(__file__)); BILDER_=[a for a in sys.argv if a.startswith('bilder=')]; q_=open(D1_+'/filmidee.py').read(); exec(q_[:q_.index('if NR_==1:')])
rechnen=globals().get('spur_anfang',rechnen); OPT.pop('bilder',0); [OPT.__setitem__('bilder',a.split('=')[1]) for a in BILDER_]; AKT_=int(OPT.get('akt',1)); ra=random.Random(AKT_*7+1)
def mit(art,fn,gr,name): F=tier(art); return dazu(F,Mitspieler(F,fn,gr),name)
def fliegt(P,gr,ph,name,halt=None,blick=None,schlag=1,takt=10.5):   # Biene auf Bahn P; im Zeitraum halt steht sie in der Luft und sieht blick an
    f=bienenflug(P,ph,.04); F=tier('k_biene')
    def l(t):
        p,g,n,r,b=f(t)
        if halt: w=weich(t,halt[0]-.5,halt[0]+.1)*(1-weich(t,halt[1]-.1,halt[1]+.5)); z=blick(t) if callable(blick) else blick; g0=math.atan2(z[1]-p.y,z[0]-p.x); d=(g0-g+P3)%TAU-P3; g=g+d*w; n=n*(1-w)+w*(z[2] if len(z)>2 and abs(z[2])<1.2 else .05); r*=1-w; p=p+V((0,0,.05*S(t*5+ph)))*w
        return p,g,n,r,b
    fl=Flieger(F,l,gr,ph,takt); return dazu(F,fl,name)
def fertig(schnitte,dauer,zeit=lambda s:s,bild=lambda *a:None,pr=(),df=None):
    kam0=baue_kamera(schnitte,df or dauer,zeit); wo=[V((0,0,-99))]; alt=globals()['teilchen']
    def kam(s,t): q=kam0(s,t); wo[0]=q[0]; return q
    def ohne_ball(d,t):
        p,q,g=alt(d,t)
        if d['a']=='erde': h=d['ph']; w=.6+.4*S(h*5); return p,Quaternion((S(h),C(h*2),S(h*3)+.1),h+7*(t-d['t'])),(g[0]*1.5,g[1]*(.55+.35*w),g[2]*(.45+.4*(1-w)))   # Klumpen statt Kugeln
        return (p,q,(.0005,)*3) if d.get('schwebt') and (p-wo[0]).length<3.2 else (p,q,g)   # keine Flocken direkt vor der Linse
    globals()['teilchen']=ohne_ball; rechnen('akt%d'%AKT_,df or dauer,zeit,kam,bild,pr)
def strang(d=.02): return objekt(SEIDE,lambda n:_ro(n,[(0,0,u/6) for u in range(7)],lambda t:d,(1,1,1),6),'strang')
def spanne(o,a,b): a,b=V(a),V(b); o.location=a; o.rotation_quaternion=(b-a).to_track_quat('Z','Y'); o.scale=(1,1,max(.001,(b-a).length))
HK=None
def zaehme(F_,grenze=-1.12):   # Feuer bleibt auf seiner Seite des Stammes und frisst sich erst spät zum Herzen
    for o_,ze,P,O,l in F_.L:
        q=O[:,0]/4.6; O[:,2]+=np.maximum(0,grenze+.10*np.sin(O[:,1]*2.3)+.07*np.sin(O[:,1]*5.1)-q)*60; o_.data.attributes['ort'].data.foreach_set('vector',np.asarray(O,np.float32).ravel())
    q=np.arctan2(F_.N[:,1],F_.N[:,0]); F_.R[(np.abs(F_.N).sum(1)>0)&(q<grenze+.05),0]+=900   # keine Zungen in der Nische
def herz_koerper():   # alles, was am Herzen klebt, bewegt sich mit ihm
    global HK; HK=leer('hk'); HK.location=HERZ
    for o_ in bpy.data.objects:
        if o_.name.startswith(('scherbe','wicklung','riss','innenlicht')) and o_.parent is None: o_.parent=HK; o_.matrix_parent_inverse=Matrix.Translation(-HERZ)
def herz_setz(ab=(0,0,0),dreh=(0,0,0)): HK.location=HERZ+V(ab); HK.rotation_quaternion=Matrix.Rotation(dreh[1],3,'Y').to_quaternion()@Matrix.Rotation(dreh[0],3,'X').to_quaternion()@Matrix.Rotation(dreh[2],3,'Z').to_quaternion()
def hkp(p): return HK.location+HK.rotation_quaternion@(V(p)-HERZ)
RISSE=[]
def riss_w(start,richt,l,d,t0,dau,tief=0,r=random.Random(11)):   # Riss, der wächst: kurze Stücke, die nacheinander erscheinen
    p=V(start).normalized(); g0=V(richt).normalized(); q=V((g0.z,0,-g0.x)); P=[]; vz=r.choice((-1,1))
    for i in range(int(l/.055)):   # Zickzack um eine feste Richtung, ungleich lang, wie gesprungenes Glas
        P.append(auf_herz(p,1.006)); vz=-vz if r.random()<.72 else vz; p=(p+(g0+q*vz*r.uniform(.25,1.0)).normalized()*.055*r.uniform(.6,1.5)).normalized()
    N_=len(P)
    if N_<2: return
    for i in range(0,N_-1,2):
        Q=P[i:i+3]
        if len(Q)<2: break
        a,b=[d*(1-j/N_)**.7+.002 for j in(i,min(N_,i+len(Q)-1))]; o_=objekt(RISSM,lambda n:_ro(n,Q,lambda t:a+(b-a)*t,(1,1,1),6),'riss'); RISSE.append((o_,t0+dau*i/N_))
    if tief<2:
        for i in range(3,N_,5-tief): sg=r.choice((-1,1)); riss_w(P[i]-HERZ,g0*r.uniform(.5,1)+q*sg*r.uniform(.6,1.2),l*r.uniform(.3,.55),d*.55,t0+dau*i/N_,dau*.6,tief+1,r)
def riss_an(t,aus=99): [setattr(o_,'hide_render',t<z or t>=aus) for o_,z in RISSE]
def glut(e): HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=e
def himmelsblitz():   # derselbe Blitz wie im alten Teil "kaelte"
    q=open(D1_+'/filmanfang.py').read(); i=q.index("    BM=glueh(stoff('blitz'"); g={**globals()}; exec(textwrap.dedent(q[i:q.index("    ZIEL_B=",i)]),g); return g
def frost(t,ph): return S(t*27+ph)*(.6+.4*S(t*1.7+ph))
KOPF_B=lambda i,t:bei(i,t)['B']@(LMIT+V((1.66,0,.16)))
# ---------------------------------------------------------------------------------------------------------------------
if AKT_==1:   # 6.6 s. Durch den Schneesturm auf das einzige Licht zu. Ameise und Spinne trauen einander nicht
    winter(schnee=700); schweben('schnee',600,(-2,-29,3),(13,12,7),(-2.6,-.2,-1.3),(.012,.030),.35,1.5); ganzes_herz(1.6); g1,g2=glanz(3.2); lampe((0,-10,5),2600,'#ff9a40',3); DAUER=6.6; TR=[]
    def geht(x0,y0,v,ph,aug=0,art='a'):
        def r(t):
            y=y0+v*(t+.12*S(t*2.1+ph)); st=S(t*5.4*v+ph); bl=aug*zw_(t,(.9,2.3)); return dict(x=x0+.10*S(t*.9+ph),y=y,z=-.16+.05*st,gier=H2+.10*S(t*.8+ph)-.02,nick=.06+.04*S(t*5.4*v+ph+1),roll=.06*st,kopf=(-.24+.06*S(t*1.6+ph)+.12*abs(bl),.10*S(t*1.1+ph)-.75*bl),kief=.22+.5*abs(bl)*(.5+.5*S(t*17)),leib=(.05+.04*S(t*2.7+ph),.08*st),fuhl=-.45+.1*S(t*3+ph))
        return r
    for i,(x,y) in enumerate(((-2.0,-27.6),(-1.5,-25.5),(-2.3,-23.6),(-1.4,-21.9))): mit('k_ameise',geht(x,y,.92-.03*i,i*1.9,1 if i==0 else 0),.62,'ameise%d'%i)
    for i,(x,y) in enumerate(((.55,-27.1),(2.3,-24.3))): mit('k_spinne',geht(x,y,.90,i*2.2+1,-1 if i==0 else 0),.72,'spinne%d'%i)
    for i,(x,y,z) in enumerate(((2.8,-26.4,2.0),(1.2,-23.2,2.7),(3.9,-22.4,3.1))): fliegt([(t,(x+.35*S(t*1.7+i)-.25*max(0,S(t*1.1+i*2)),y+.95*t,z+.22*S(t*2.3+i*1.5))) for t in np.linspace(-.5,7.5,17)],.58,i*1.7,'biene%d'%i)
    LAGER=rechne(DAUER)
    for i in range(6):   # jeder Schritt wirft Schnee auf
        for t in np.arange(.2,DAUER,.32): p=bei(i,t)['B'].translation; spritz(t+ra.uniform(0,.12),(p.x+ra.uniform(-.4,.4),p.y+ra.uniform(-.4,.5),.03),5,(-.3,.1,.5),'schnee',.55,(.3,.7),(.010,.026))
    def bild(t,s,kp,kq,sn): p=.5+.5*max(0,S(t*2.6))**5; glut(1.15*(.75+.5*p)); g1.data.energy=2900*(.7+.6*p)
    fertig([dict(von=0,k=[(0,(-5.3,-31.6,.95),(-.6,-26.6,.85),27),(2.0,(-4.4,-31.4,1.15),(-.5,-24.9,1.0),27),(3.4,(-3.2,-32.4,2.6),(.0,-18,2.0),24),(5.0,(-1.6,-34.6,5.4),(.3,-10.5,3.0),22),(6.6,(-.9,-35.6,6.3),(.3,-9,3.1),22.5)],r=[(0,.05),(3,-.03),(6.6,0)],boden=.7)],DAUER,bild=bild)
if AKT_==2:   # 6.8 s. Bienen füttern, eine Spinne bindet, Ameisen decken die Wurzeln zu
    winter(schnee=70); ganzes_herz(1.0); g1,g2=glanz(.8); herz_im_netz(.12,26); DAUER=6.8
    TM=glueh(stoff('nektar',.05,.4,bump=0,fleck=.05),'#ff9a10',.35); TRO=[]
    def tropfen(b,t0,d): o_=objekt(TM,lambda n:_ku(n,(0,0,0),(.12,.12,.16),hx('#ff9a10'),.05,2,18),'tropfen'); TRO.append((o_,b,t0,auf_herz(d,1.02)))
    B1=fliegt([(-.7,(-6.6,-12.8,7.6)),(.2,(-4.0,-9.2,5.9)),(1.1,(-2.50,-7.55,5.05)),(2.9,(-2.46,-7.55,5.05)),(3.7,(-4.4,-9.0,6.6)),(5.2,(-8.5,-13,9.5)),(7.5,(-12,-18,12))],.66,1,'biene0',(1.0,2.9),(HERZ.x-.2,HERZ.y,.08)); B2=fliegt([(-.7,(-9.5,-15,6.5)),(2.3,(-6.4,-11.4,3.6)),(3.4,(-3.5,-8.6,3.9)),(4.1,(-2.42,-7.6,4.25)),(5.6,(-2.42,-7.6,4.25)),(6.6,(-4,-9,5.4)),(8,(-7,-12,7))],.60,3,'biene1',(3.9,5.6),(HERZ.x-.2,HERZ.y,.10))
    tropfen(B1,2.0,(-.72,-.8,.42)); tropfen(B2,4.7,(-.72,-.8,-.05)); zs=lambda t:bahn([(-.8,8.6),(0,7.4),(1.6,4.6),(2.3,3.75),(7,3.7)],t)
    def rs(t): z=max(0,S((t-2.6)*4.2))**2*(t>2.6); return dict(x=2.75+.10*z+.10*S(t*1.3)*(1-weich(t,1.8,2.4)),y=-7.05-.06*z,z=zs(t)+.04*S(t*2),gier=P3-.42+.5*S(t*1.1)*(1-weich(t,1.4,2.3)),nick=.42+.20*z,roll=-.12+.05*S(t*2),kopf=(0,0),kief=.3+.2*z,leib=(.05+.10*z,.05*S(t*2)),wurf=1,luft=1)
    SP=mit('k_spinne',rs,.56,'spinne'); SEIL,F1,F2=strang(.016),strang(.02),strang(.016); ERDE=stoff('erdklumpen',.95,bump=.6,bs=9,fleck=.3); KL=[]
    for i,(x,y,g,ta) in enumerate(((-2.7,-9.7,.9,3.7),(-.5,-10.0,1.75,4.3),(1.5,-9.8,1.3,4.0),(3.6,-9.6,2.2,4.8))):
        def r(t,x=x,y=y,g=g,ta=ta,i=i): u=weich(t,ta-3.4,ta); w=3.9*(1-u); n=max(0,S((t-ta-.25)*8.5))*(t>ta+.25); return dict(x=x-C(g)*w,y=y-S(g)*w,z=.02,gier=g+.10*S(t*1.2+i)*(1-u),nick=.05-.10*n,roll=.05*S(t*7+i)*(1-u),kopf=(.16-.32*weich(t,ta-.1,ta+.12)-.18*n,.12*S(t*1.7+i)),kief=.42+.4*weich(t,ta,ta+.12),leib=(.05*S(t*3+i),.08*S(t*3.1+i)),fuhl=.1)
        k=mit('k_ameise',r,.56,'ameise%d'%i); F=FIGUREN[k][0]; kl=lambda n,p,f=1:[_ku(n,V(p)+V((ra.uniform(-.14,.14),ra.uniform(-.14,.14),.12*j-.1)),(.26*f-.04*j,.24*f-.03*j,.18*f),hx(ra.choice(('#5a3a1c','#7a5430'))),.5,3,14,i*5+j) for j in range(3)]
        a=objekt(ERDE,lambda n:kl(n,(1.72,0,1.0),1.25),'klumpen'); a.parent=F['kn']['K']; b=objekt(ERDE,lambda n:kl(n,(x+C(g)*1.05,y+S(g)*1.05,.16)),'haufen'); KL.append((a,b,ta)); spritz(ta+.06,(x+C(g)*1.05,y+S(g)*1.05,.2),14,(0,0,.6),'erde',.8,(.3,.7),(.015,.05)); [spritz(ta+.35+.74*j,(x+C(g)*1.0,y+S(g)*1.0,.3),4,(0,0,.4),'erde',.5,(.3,.5),(.012,.035)) for j in range(3)]
    LAGER=rechne(DAUER); [spritz(t0+.02,p,16,(0,-.5,.3),'harz',.7,(.4,.9),(.008,.018)) for _,_,t0,p in TRO]
    def bild(t,s,kp,kq,sn):
        for o_,b,t0,p in TRO: w=weich(t,t0-.08,t0+.05); k=1-weich(t,t0+.25,t0+1.3); o_.location=KOPF_B(b,t).lerp(p,w); o_.scale=(k*(1+.5*w),k*(1-.3*w),k*(1+.3*w)); o_.hide_render=k<.02
        e=sum(math.exp(-max(0,t-t0-.3)*1.6)*(t>t0+.1)*weich(t,t0+.1,t0+.5) for _,_,t0,_ in TRO); glut(.70+.10*max(0,S(t*3.4))**6+.30*e); g1.data.energy=720*(1+.8*e)
        M=bei(SP,t)['B']; m=M@V((1.05,0,.95)); h=bei(SP,t)['H']@V((-1.9,0,1.3)); spanne(SEIL,h,(3.4,-7.6,16)); f=weich(t,1.9,2.4); [setattr(o_,'hide_render',f<.05) for o_ in(F1,F2)]; spanne(F1,m,m.lerp(auf_herz((.7,-.7,.2)),f)); spanne(F2,m,m.lerp(auf_herz((.6,-.7,-.4)),f))
        for a,b,ta in KL: a.hide_render=t>=ta+.05; b.hide_render=t<ta+.05
    fertig([dict(von=0,k=[(0,(-4.9,-13.4,6.7),(-1.0,-6.4,5.0),30),(2.2,(-3.7,-13.8,5.6),(-.6,-6.4,4.6),30),(3.6,(-2.6,-15.6,4.2),(-.1,-6.9,3.7),26),(6.8,(-1.1,-18.0,2.7),(.05,-7.5,2.6),24.5)],r=[(0,-.06),(3,.03),(6.8,.02)])],DAUER,bild=bild)
if AKT_==3:   # 6.5 s. Der Schwur vor dem Herzen. Die Völker stehen getrennt und sehen zu
    winter(schnee=700); ganzes_herz(1.1); g1,g2=glanz(1.2); herz_im_netz(.10,20); DAUER=6.5; ZT_=bund_szene()
    for runde in range(5):
        LAGER=rechne(DAUER,nur=(KI,NI,LI) if runde else None); M=[]
        for (w,k),i in((('K','0r'),KI),(('N','0l'),NI)): a,b=glied(FIGUREN[i][0],bei(i,ZT_+.3),k); q=naechst(PB,a,b); M.append((q-PB).length); ZI[w,k]=ZI[w,k]+(PB-q)*1.1
        if max(M)<.04: break
    print('Schwur, Abstand zum Punkt',[round(v,3) for v in M],flush=True)
    for i,(art,x,y) in enumerate((('k_ameise',-6.2,-9.7),('k_ameise',-7.6,-10.3),('k_ameise',-5.0,-8.9),('k_ameise',-8.8,-9.4),('k_spinne',5.8,-9.1),('k_spinne',7.3,-9.9),('k_spinne',8.9,-9.3))):
        ph=i*1.7; g0=math.atan2(-11.2-y,-x)+ra.uniform(-.2,.2); mit(art,lambda t,x=x,y=y,ph=ph,g0=g0:(lambda v:dict(x=x+.08*S(t*.8+ph),y=y,z=.02-.13*v+.02*S(t*2+ph),gier=g0+.10*S(t*.7+ph),nick=.05-.18*v,roll=.03*S(t+ph),kopf=(.06-.40*v+.05*S(t*2+ph),.18*S(t*.9+ph)),kief=.2,leib=(.04*S(t*2+ph),.05*S(t+ph)),fuhl=.15*S(t*2+ph)))(weich(t,4.3+ph*.05,5.1+ph*.05)),.52,'zeuge%d'%i)
    for i,(x,y,z) in enumerate(((-3.4,-7.8,6.6),(3.3,-7.7,6.9),(4.7,-8.4,5.8))): fliegt([(t,(x+.2*S(t+i),y,z+.2*S(t*1.6+i))) for t in(-1,1,3,5,7.5)],.5,i*2,'zeugin%d'%i,(-1,9),(0,-11,-.15))
    q=rechne(DAUER,nur=range(3,len(FIGUREN))); LAGER=[LAGER[i] if i<3 else q[i] for i in range(len(FIGUREN))]
    spritz(ZT_,PB,46,(0,0,.5),'pollen',1.5,(1.0,2.4),(.008,.018)); spritz(ZT_+.15,HERZ+V((0,-1.3,0)),110,(0,-1.4,.3),'pollen',2.6,(1.2,2.8),(.008,.018)); BP=lampe(PB+V((0,-.8,.2)),0,'#ffd070',.3)
    def bild(t,s,kp,kq,sn): e=math.exp(-max(0,t-ZT_)*1.1)*weich(t,ZT_-.05,ZT_+.18); glut(.72+.10*max(0,S(t*3.4))**6+.9*e); g1.data.energy=1080*(1+1.6*e); BP.data.energy=150*e
    fertig([dict(von=0,k=[(0,(-2.6,-16.6,1.0),(-6.2,-12.5,1.6),27),(1.1,(-1.6,-17.2,.95),(-3.4,-11.8,1.9),25),(2.25,(-2.4,-18.0,.95),(-.4,-11.2,2.7),23)],r=[(0,.05),(2.2,0)]),
        dict(von=2.25,k=[(0,(5.4,-18.0,1.0),(.2,-10.8,2.9),25),(1.1,(3.2,-17.8,1.15),(.1,-10.8,3.1),27),(2.4,(.4,-18.4,1.5),(.0,-10.2,3.2),26),(4.25,(-2.2,-20.4,2.0),(.0,-9.4,3.5),25)],r=[(0,-.05),(2.0,0)])],DAUER,bild=bild,pr=('Karmina','Nyxara','Lavinia'))
if AKT_==4:   # 6.4 s. Sturmnacht. Im Bernstein regt sich etwas, dreimal stößt es zu, dann kommt der erste Riss von innen
    winter(nacht=True,schnee=700); schweben('schnee',700,(-1,-19,5),(16,13,11),(-5.5,-.3,-2.2),(.012,.030),.4,1.8); ganzes_herz(.25); b=HM.node_tree.nodes['Principled BSDF'].inputs; b['Transmission Weight'].default_value=.86; b['Roughness'].default_value=.04; b['IOR'].default_value=1.12; herz_im_netz(.04,16,2); DAUER=6.4; ST=(3.05,3.85,4.6)
    IL=objekt(glueh(stoff('innenlicht',.4,0,bump=0,fleck=0),'#ff9a28',1.5),lambda n:_ku(n,HERZ+V((0,.75,.05)),(1.5,.12,1.6),hx('#ff9a28'),.1,2,28),'innenlicht'); IL.visible_camera=False; ILE=IL.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    DU=stoff('schatten',.7,.1,bump=0,fleck=0); WE=[]
    for dx,dz,gr,dr,l,y in((-.02,-.02,.46,.75,4.3,-.25),(.40,.52,.26,.2,2.6,.28)):
        def wesen(n):
            P=[V((gr*C(dr+l*u/40),0,gr*1.12*S(dr+l*u/40))) for u in range(41)]; _ro(n,P,lambda t:gr*.52*(S(.45+t*2.45))**.6*(1+.13*abs(S(t*3.14*8))),hx('#1c0703'),18); _ku(n,P[0],(gr*.50,gr*.34,gr*.48),hx('#1c0703'),.03,2,20)
        WE.append((objekt(DU,wesen,'wesen'),HERZ+V((dx,y,dz))))
    riss_w((.35,-.8,.25),(.7,0,.5),.75,.020,ST[1],.16); riss_w((.35,-.8,.25),(-.6,0,-.6),.60,.018,ST[2],.35); riss_w((.35,-.8,.25),(.3,0,.9),.55,.016,ST[2]+.1,.4); herz_koerper(); L1=lampe(HERZ+V((.4,-1.5,.3)),0,'#ffd080',.2); lampe((3.5,-12,9),900,'#9fb4ff',1.2); LAGER=[]; WI=leuchte('SUN',(6,-12,14),(0,-6,4),0,(.80,.88,1),.05)
    for i,z in enumerate(ST): BEBEN.append((z,.05+.035*i,7)); spritz(z,auf_herz((.35,-.8,.25)),(6,18,46)[i],(.3,-1.2,.4),'harz',1.2+.4*i,(.4,1.0),(.007,.018))
    stoss=lambda t:sum(math.exp(-(t-z)*7)*(t>=z)+weich(t,z-.12,z)*(t<z) for z in ST)
    def bild(t,s,kp,kq,sn):
        k=stoss(t); riss_an(t); a=.16*S(t*.9)+.07*S(t*2.3); holen=sum(bogen_(t,z-.55,z-.08,1) for z in ST)
        for j,(o_,m) in enumerate(WE): o_.location=m+V((.17*k-.08*holen+.03*S(t*1.3+j),-.10*k,.09*k-.04*holen+.03*S(t*1.7+j*2))); o_.rotation_quaternion=Matrix.Rotation(a*(1 if j==0 else -1.4)+.30*k-.22*holen,3,'Y').to_quaternion(); q=1+.05*S(t*3.1+j)+.06*k; o_.scale=(q,1,q)
        herz_setz((.012*S(t*60)*k,0,.02*k),(0,.035*k,0)); ILE.default_value=1.5+.35*max(0,S(t*3.4))**6+1.1*k; L1.data.energy=6*weich(t,ST[1],ST[1]+.1)+5*k; w=sum(math.exp(-abs(t-z)*18) for z in(.75,.95,5.55)); WI.data.energy=2.2*w
    fertig([dict(von=0,k=[(0,(-7.2,-25.5,1.5),(.6,-6,6.4),20),(1.8,(-4.6,-21.5,2.2),(.3,-6,5.2),22)],r=[(0,.05),(1.8,.02)]),
        dict(von=1.8,k=[(0,(2.4,-13.6,3.7),(.05,-5.5,4.35),37),(1.6,(1.5,-11.9,4.05),(.05,-5.5,4.35),40),(3.0,(1.15,-11.3,4.15),(.08,-5.5,4.4),43),(4.6,(.9,-10.7,4.35),(.14,-5.5,4.5),46)],r=[(0,.02),(4.6,.07)])],DAUER,bild=bild)
if AKT_==5:   # 11 s. Blitz, Feuer, und dreimal gut gemeint: graben, fächeln, ziehen
    LW=winter(nacht=True,schnee=420); ganzes_herz(.9); glut(.8); g1,g2=glanz(.6); DAUER=11.0; BL=.8; FARB['erde']=('#7a5230',0); ZIEL_B=V((4.6,-2.2,13.5)); G=himmelsblitz()
    BO=objekt(G['BM'],lambda n:(G['blitz'](n,V((9,-4,58)),ZIEL_B,.17,0),G['blitz'](n,ZIEL_B,V((5.2,-6.0,.6)),.08,1)),'blitz'); BO.visible_shadow=False; BLI=leuchte('SUN',(6,-12,14),(0,-6,4),0,(.80,.88,1),.02); BLP=lampe(ZIEL_B+V((0,-3,0)),0,'#dfe6ff',.6)
    JO=((3.45,.10),(4.25,.12),(7.75,.05),(8.55,.07),(9.55,.10)); rueck=lambda t:sum(math.exp(-(t-z)*5)*S((t-z)*26)*(t>=z) for z,_ in JO); tief=lambda t:sum(a*weich(t,z,z+.10) for z,a in JO)
    for z,n_,st in((3.45,.5,.018),(4.25,.7,.020),(7.75,.8,.024),(8.55,1.0,.026),(9.55,1.2,.030)): a=ra.uniform(-.5,.5); riss_w((a*.8,-.85,ra.uniform(-.3,.5)),(ra.choice((-1,1)),0,ra.uniform(-.8,.8)),n_,st,z,.25)
    for s_,r_ in(((.35,-.8,.25),(.7,0,.5)),((.35,-.8,.25),(-.6,0,-.6))): riss_w(s_,r_,.6,.018,-1,.1)
    herz_im_netz(.03,10,5); herz_koerper(); FWA=Feuerwand(ZIEL_B,BL+.05); zaehme(FWA); DRA=Dunkelrauch([((5.0,-3.6,10),.6,1.3),((6.2,-4.4,13),.4,1.6),((5.4,-3.8,17),.2,1.7)],BL,16)
    FE=[(6.3,-7.2,1.9,3.0,BL+.9),(8.6,-9.0,1.5,2.2,BL+1.5),(7.4,-6.4,1.7,2.6,5.4),(9.9,-10.2,1.4,2.0,6.2)]; [feuer(x,y,b_,h_,i+60,11,True) for i,(x,y,b_,h_,_) in enumerate(FE)]; FL=[lampe((5.5,-10,4),0,'#ff7a2a',1.0),lampe((4.2,-9,10),0,'#ff7a2a',1.2)]
    spritz(BL+.02,ZIEL_B,220,(0,-1.5,-1),'glut',6,(.9,2.4),(.02,.05)); spritz(BL,ZIEL_B,160,(1,-2,0),'funke',7,(.3,1.2),(.010,.04)); brocken(BL,ZIEL_B,40,(0,-2,1),4,(.06,.16),'holz'); BEBEN+=[(BL,.28,3.2)]+[(z,.05+.4*a,7) for z,a in JO]
    GR=((-2.0,-9.6,1.25),(-.3,-10.0,1.6),(1.5,-9.7,1.9),(-3.7,-10.4,.8))   # Ameisen graben die Wurzeln frei
    for i,(x,y,g) in enumerate(GR):
        def r(t,x=x,y=y,g=g,i=i): u=weich(t,BL+.40+.08*i,2.75+.08*i); w=6.8*(1-u); d=S(t*13+i*1.7)*(t>2.6); return dict(x=x-C(g)*w,y=y-S(g)*w,z=.02+.03*d,gier=g+.10*S(t*2+i),nick=.04-.16*bogen_(t,BL,BL+.42,1)-(.24+.10*d)*weich(t,2.5,2.9),roll=.06*S(t*6+i),kopf=(-.05-.30*weich(t,2.5,2.9)-.16*d,.24*S(t*4.3+i)),kief=.45+.45*d,leib=(.10*d,.08*S(t*5+i)),fuhl=.1,hand={k:((x+C(g)*(.75+.35*S(t*13+o+i))-S(g)*q,y+S(g)*(.75+.35*S(t*13+o+i))+C(g)*q,.18+.22*max(0,C(t*13+o+i))),weich(t,2.6,2.9)) for k,o,q in(('0r',0,-.22),('0l',P3,.22))})
        mit('k_ameise',r,.6,'ameise%d'%i)
        for t in np.arange(2.8,DAUER,.24): spritz(t+ra.uniform(0,.1),(x+C(g)*.8,y+S(g)*.8,.15),11,(-3.0*C(g)+ra.uniform(-1.2,1.2),-2.8*S(g),3.6),'erde',1.2,(.7,1.4),(.03,.10))
    BI=((3.9,-8.6,6.3,-.30),(5.4,-9.6,4.9,-.25),(2.9,-8.9,7.9,-.25),(6.9,-10.4,6.5,-.3))   # Bienen schlagen mit den Flügeln gegen das Feuer
    for i,(x,y,z,nk) in enumerate(BI): fliegt([(-1,(x+22,y-3,z+14)),(1.6,(x+13,y-3,z+8)),(2.6+.15*i,(x+3.5,y-1,z+2.4)),(3.3+.2*i,(x,y,z)),(6,(x+.15,y+.35,z+.1)),(8,(x-.1,y+.1,z-.05)),(12,(x,y+.2,z))],.6,i*1.7,'biene%d'%i,(3.0,20),(5.2,-3,nk),takt=14)
    SX=((-3.3,5.4,0),(-3.8,3.2,1)); SPI=[]
    zieh=lambda t,i:weich(t,6.9,7.3)*(.25+.75*max(math.exp(-abs(t-z)*5) for z,_ in JO[2:]))
    for i,(x,z,_) in enumerate(SX):
        def r(t,x=x,z=z,i=i): k=zieh(t,i); u=weich(t,4.9+.2*i,6.6+.2*i); return dict(x=x-.45*k-.6*(1-u),y=-7.3-.3*i-.10*k,z=z+13*(1-u)-.10*k,gier=.35,nick=.55+.28*k+.04*S(t*24)*k,roll=.15+.05*S(t*19)*k,kopf=(0,0),kief=.45+.5*k,leib=(.2+.15*k,.05*S(t*3)),wurf=1,luft=1)
        SPI.append(mit('k_spinne',r,.6,'spinne%d'%i))
    ZF=[(i,k,strang(.026-.003*k),auf_herz((-.8+.12*k,-.7,.5-.3*k-.3*i))) for i in range(2) for k in range(4)]; SE=[strang(.014) for _ in SX]; LOCH=stoff('loch',.95,bump=.6,bs=9,fleck=.3); AU=[]
    for j in range(46): x,y=ra.gauss(-.6,1.6),-8.7-abs(ra.gauss(0,.8)); AU.append((objekt(LOCH,lambda n:_ku(n,(0,0,0),(ra.uniform(.12,.34),ra.uniform(.12,.3),ra.uniform(.1,.26)),hx(ra.choice(('#4a2f16','#6a4422','#2c1c10'))),.5,3,12,j),'aushub'),(x,y,.12),2.8+6*j/46))
    for t in np.arange(3.2,DAUER,.10): spritz(t,(ra.uniform(2.5,8),ra.uniform(-9,-7),ra.uniform(.5,12)),3,(-.4,-.3,1.8),'glut',1.1,(.8,1.8),(.014,.035))
    for t in np.arange(3.6,DAUER,.22): spritz(t,(ra.uniform(3,6),-6.6,ra.uniform(3,9)),9,(.5,1.0,3.2),'glut',1.5,(.5,1.2),(.016,.04))   # jeder Flügelschlag jagt Funken in den Stamm
    LAGER=rechne(DAUER); LE=[l.data.energy for l in LW] if LW else []
    def bild(t,s,kp,kq,sn):
        d=t-BL; b=0 if d<-.02 else max(math.exp(-max(0,d)*16),.8*math.exp(-abs(d-.20)*26),.45*math.exp(-abs(d-.40)*22)); BO.hide_render=b<.12; G['BM'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=45*b; BLI.data.energy=7*b; BLP.data.energy=9000*b
        FWA.setzen(t); DRA.setzen(t); an=1+.45*weich(t,3.6,6.4); f=(.85+.15*S(t*13)+.1*S(t*23))*an
        for (x,y,_,_,z0),(o_,p,_) in zip(FE,FEUER): g=weich(t,z0,z0+1.0)*(1+.35*weich(t,4.4,6.4)); o_.hide_render=g<.02; o_.scale=(g,g,g); o_.location=(x*(1-g),y*(1-g),0)
        FL[0].data.energy=2300*weich(t,BL+.6,BL+2.0)*f; FL[1].data.energy=2300*weich(t,BL+.1,BL+1.2)*f; k=rueck(t); u=tief(t); herz_setz((.05*k-.25*u,-.35*u,-.62*u+.03*k),(-.10*u,-.30*u+.05*k,0)); riss_an(t); glut(.75+.5*sum(math.exp(-(t-z)*4)*(t>=z) for z,_ in JO)+.25*weich(t,9.4,10.8))
        for i,q,o_,p in ZF: m=bei(SPI[i],t)['B']@V((.9,0,1.0+.08*q)); z=6.7+.08*q+.15*i; w=weich(t,z,z+.18); o_.hide_render=w<.03; spanne(o_,m,m.lerp(hkp(p),w))
        for i,o_ in enumerate(SE): spanne(o_,bei(SPI[i],t)['H']@V((-1.9,0,1.3)),(SX[i][0]-1.2,-7.4,34))
        for o_,p,z in AU: g=weich(t,z,z+.15); o_.hide_render=g<.02; o_.location=p; o_.scale=(g,)*3
    fertig([dict(von=0,k=[(0,(-5.4,-24.5,1.1),(1.6,-5.0,8.6),18),(1.3,(-4.6,-24.0,1.1),(1.9,-5.0,8.2),18),(2.7,(-2.8,-21.5,1.5),(1.0,-6.6,4.4),21)],r=[(0,-.05),(2.7,.02)]),
        dict(von=2.7,k=[(0,(-7.9,-11.6,1.0),(-.9,-9.3,.75),28),(.9,(-7.3,-12.4,1.05),(-.6,-8.9,1.2),27),(1.35,(-6.6,-13.4,1.2),(-.3,-7.6,2.7),26),(2.0,(-6.0,-14.0,1.3),(-.1,-7.0,3.3),26)],r=[(0,.06),(2,-.02)]),
        dict(von=4.7,k=[(0,(-.6,-14.4,5.4),(4.6,-7.2,6.0),27),(1.9,(.3,-14.9,6.4),(4.5,-6.4,6.6),26)],r=[(0,-.05),(1.9,.05)]),
        dict(von=6.6,k=[(0,(-6.8,-13.4,4.1),(-1.6,-6.6,4.3),30),(1.6,(-5.4,-14.2,3.9),(-1.0,-6.4,4.2),30),(2.6,(-3.4,-16.8,3.2),(-.1,-7.0,3.8),27),(4.4,(-2.2,-19.4,2.6),(.7,-7.2,3.4),24.5)],r=[(0,.05),(2,-.03),(4.4,.03)])],DAUER,bild=bild)
if AKT_==6:   # 7.4 s und Zeitlupe. Die Seide reißt, das Herz stürzt und zerspringt. Drei Königinnen kommen aus dem Rauch und sehen nur einander
    LW=winter(nacht=True,schnee=380); herz_halter(); HB,HM,HI=herz_bauen(34); DAUER=7.4; REI,BR_=.30,1.22; AUF=V((.10,-10.7,1.02)); HMI=HI.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; HL=lampe(HERZ,300,'#ff9a30',.6)
    for z in range(6): a=ra.uniform(-.6,.6); riss_w((a,-.85,ra.uniform(-.5,.6)),(ra.choice((-1,1)),0,ra.uniform(-.8,.8)),1.0,.026,-1,.1)
    herz_koerper(); HD=[]
    for i in range(9): q=i/9*TAU; a=HERZ+V((C(q)*1.8,-.6,S(q)*2.1)); o1=strang(.016); HD.append((o1,a,auf_herz((C(q),-.5,S(q))),REI-.22+.045*i,a+V((-C(q)*ra.uniform(.2,.7),-.5,-ra.uniform(.8,2.0)))))
    SCH=[]
    for o_,m_ in HB:
        g=max(o_.dimensions); sk=ra.uniform(.45,.95) if g<1.2 else .58; x=ra.gauss(.1,2.1); y=max(-14.2,min(-8.9,-11.4+ra.gauss(0,1.5))); z=.02+g*sk*.18; SCH.append((o_,m_,V((x,y,z)),Quaternion((ra.gauss(0,1),ra.gauss(0,1),ra.gauss(0,1)),ra.uniform(0,3)).normalized(),V((ra.gauss(0,1),ra.gauss(0,1),ra.gauss(0,1))).normalized(),ra.uniform(.55,1.05),ra.uniform(.9,2.6),sk)); o_.parent=None; o_.matrix_parent_inverse=Matrix.Identity(4)
    def fall(t): u=max(0,min(1,(t-REI)/(BR_-REI))); return HERZ.lerp(AUF,u)*1.0+V((0,0,(HERZ.z-AUF.z)*(u-u*u)*.98+.10*S(min(1,u*3)*P3))),u
    def scherbe(q,t):
        o_,m_,ziel,qr,ax,T,h,sk=q; p,u=fall(min(t,BR_)); R=Matrix.Rotation(-.55*u,3,'X').to_quaternion()@Matrix.Rotation(-.22-.35*u,3,'Y').to_quaternion()
        if t<BR_: o_.location=p+R@(m_*(1.0+.012*S(t*70)*(t<REI))); o_.rotation_quaternion=R; o_.scale=(1,1,1); return
        s=t-BR_; w=min(1,s/T); a=AUF+R@m_; o_.location=a.lerp(ziel,w)+V((0,0,4*h*w*(1-w))); r=max(0,min(1,(s-T)/.22)); o_.location.z+=.12*S(r*P3)*(r<1); o_.rotation_quaternion=qr.slerp(R,1-w)@Quaternion(ax,(1-w)*9*s) if w<1 else qr; k=1+(sk-1)*min(1,s*5); o_.scale=(k,)*3
    BEBEN+=[(REI,.07,7),(BR_,.42,3.2)]; spritz(BR_,AUF,260,(0,-1.6,2.0),'harz',6.0,(.5,1.6),(.010,.034)); spritz(BR_,AUF,130,(0,-2,2),'funke',8,(.25,.8),(.008,.022)); spritz(BR_+.02,(AUF.x,AUF.y,.06),150,(0,-.4,2.0),'erde',3.6,(.6,1.3),(.02,.08)); [spritz(REI-.2+.045*i,HD[i][1],5,(0,-.6,.2),'schnee',.8,(.3,.7),(.006,.014)) for i in range(9)]
    for i,(x,y,sg) in enumerate(((-1.9,-10.3,-1),(2.2,-10.1,1),(-3.4,-11.2,-1))):   # die Gräberinnen springen auseinander
        mit('k_ameise',lambda t,x=x,y=y,sg=sg,i=i:(lambda u:dict(x=x+sg*(6.4*u*u+.0),y=y+.8*u,z=.02,gier=(H2 if t<.45 else H2+(0 if sg>0 else P3)*0+(-H2 if sg>0 else H2)*weich(t,.45,.8)),nick=.05+.16*weich(t,.35,.55)*(1-weich(t,.7,1.0)),roll=.08*S(t*9+i),kopf=(.35*weich(t,.1,.35)*(1-weich(t,.6,.9)),.1*S(t*7)),kief=.6,leib=(.05,.1*S(t*9)),fuhl=-.3))(weich(t,.55,3.2)*1.25),.6,'ameise%d'%i)
    FWA=Feuerwand(V((4.2,-3.0,15)),-2.6,30); zaehme(FWA,-1.02); DRA=Dunkelrauch([((7.8,-4.5,5),.0,1.7),((-5.4,-7.2,1.5),.0,1.4),((8.6,-7.2,1.0),.0,1.4)],-3,12); FLL=lampe((6,-9,9),2200,'#ff7a2a',1.2); lampe((0,-19,7),900,'#8fa6ff',2.0)
    for i,(x,y,b_,h_) in enumerate(((6.3,-7.2,1.9,3.0),(8.8,-8.4,1.6,2.4))): feuer(x,y,b_,h_,i+60,11,True)
    K,N_=figur('k_karmina'),figur('k_nyxara'); L=lavinia()
    def rk(t): x=bahn([(0,-13),(1.9,-12.4),(3.2,-8.0),(4.3,-4.9),(5.0,-4.3),(7.4,-4.05)],t); v=weich(t,4.6,5.2); w=weich(t,5.7,6.05); return dict(x=x,y=bahn([(0,-13),(3,-12.2),(4.8,-11.4),(7.4,-11.3)],t),z=.02,gier=.10+.05*S(t),nick=.05+.11*v,roll=.03*S(t*3),kopf=(.10-.42*v*(1-weich(t,5.35,5.7)),-.10+.28*v*(1-w)-.05*w),kief=.35+.5*w+.25*max(0,S(t*9))*w,leib=(.05,.1*S(t*2)),fuhl=-.3+.1*S(t*4),hand={'0r':((x+2.2,-11.7,2.3),w)})
    def rn(t): x=bahn([(0,14),(2.1,13),(3.5,8.4),(4.6,5.4),(5.2,4.7),(7.4,4.45)],t); w=weich(t,6.0,6.4); return dict(x=x,y=bahn([(0,-12.6),(3.5,-11.6),(5,-11.0),(7.4,-11.0)],t),z=.04,gier=P3-.12+.05*S(t*.9),nick=.05+.13*weich(t,4.9,5.5),roll=-.03,kopf=(0,0),kief=.15+.45*w,leib=(.05,.05*S(t*1.4)),hand={'0l':((x-2.1,-11.6,2.7),w)})
    PL=[(-.5,(5.5,-6,15)),(2.4,(4.4,-6.6,12)),(3.6,(2.2,-7.8,7.6)),(4.7,(.6,-8.4,4.9)),(5.6,(.4,-8.3,4.5)),(8,(.4,-8.3,4.55))]
    def lf(t): p=bahn(PL,t); return p+V((.05*S(t*2.7),.03*S(t*2.1),.07*S(t*3.7))),bahn([(0,-1.6),(4.4,-1.35),(5.2,-1.9),(5.9,-2.5),(6.5,-.75),(8,-.55)],t),-.10,.05*S(t*2),bahn([(0,.3),(5.6,.35),(6.6,.8),(8,.8)],t)
    KI=dazu(K,Mitspieler(K,lambda t:rk(t+.65)),'Karmina'); NI=dazu(N_,Mitspieler(N_,lambda t:rn(t+.65)),'Nyxara'); LI=dazu(L,Flieger(L,lambda t:lf(t+.65),.98),'Lavinia'); LAGER=rechne(DAUER); LE=[l.data.energy for l in LW]
    tempo=lambda t:(.14 if 0<=t-BR_<.05 else .34+.66*(t-BR_-.05)/.45 if 0<=t-BR_<.50 else 1); DF,zeit,film=zeitlupe(DAUER,tempo); print('Einschlag bei',round(film(BR_),2),'Dauer',round(DF,2),flush=True)
    def bild(t,s,kp,kq,sn):
        FWA.setzen(t); DRA.setzen(t); [scherbe(q,t) for q in SCH]; p,u=fall(min(t,BR_)); HK.location=p; HK.rotation_quaternion=Matrix.Rotation(-.55*u,3,'X').to_quaternion()@Matrix.Rotation(-.22-.35*u,3,'Y').to_quaternion(); riss_an(t,BR_)
        for o_,a,b,z,e in HD: w=weich(t,z,z+.10); w2=weich(t,z,z+.35); spanne(o_,a,b.lerp(e,w2)+V((0,-.3*S(w2*P3),0)))
        h=0 if t<BR_ else math.exp(-(t-BR_)*7); g=1-weich(t,BR_+.2,DAUER-.6); glut(.8 if t<BR_ else (.09+.21*g+.35*h)); HMI.default_value=1.6 if t<BR_ else (.20+.44*g+.8*h); HL.location=p+V((0,-1.6,.3)); HL.data.energy=(420 if t<BR_ else 110+320*g+1500*h)
        for l,e in zip(LW,LE): l.data.energy=e*(1-.25*weich(t,BR_,BR_+2))
        FLL.data.energy=2200*(.85+.15*S(t*13)+.1*S(t*23))
    fertig([dict(von=0,k=[(0,(-2.4,-16.4,3.6),(.0,-6.4,4.0),30),(film(REI)+.1,(-2.2,-16.6,3.2),(.0,-6.8,3.7),29),(film(BR_)-.05,(-1.9,-17.0,1.5),(.1,-10.0,1.9),28),(film(BR_)+.5,(-1.7,-17.8,1.3),(.1,-10.2,1.9),27),(film(3.6),(-1.0,-19.8,1.5),(.2,-9.8,2.4),25.5),(DF,(-.6,-20.6,1.7),(.2,-9.6,2.75),25)],r=[(0,.05),(film(BR_),-.04),(film(BR_)+.15,.06),(film(3),-.03)])],DAUER,zeit=zeit,bild=bild,df=DF)
if AKT_==7:   # 6.4 s. Winter. Ein Splitter wärmt vier. Aus dem Dunkel kommen die, die auch frieren
    winter(warm=False,nacht=True,schnee=1000); HB,HM,HI=herz_bauen(16,5); HMI=HI.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; G_=max(HB,key=lambda q:max(q[0].dimensions)); DAUER=6.4
    for o_,_ in HB: o_.hide_render=o_ is not G_[0]
    G_[0].location=(0,-14.0,.30); G_[0].scale=(.78,)*3; G_[0].rotation_quaternion=Quaternion((.3,.2,1),.7); SL=lampe((0,-14.6,1.0),330,'#ff9a30',.4); lampe((7,-18,4),260,'#7f98ff',1.0); lampe((-6,-17,5),200,'#7f98ff',1.0)
    objekt(stoff('taut',.9,.2,bump=.5,bs=12,fleck=.3),lambda n:_ku(n,(0,-14.0,-.03),(2.1,1.5,.09),hx('#4a3018'),.35,2.5,30),'taut'); AL=3.1
    def r1(x,y,g,ph,auf=None):
        def r(t):
            f=weich(t,AL+ph*.06,AL+.4+ph*.06); d=dict(x=x+.014*frost(t,ph)*(1-f),y=y+.008*frost(t,ph+1),z=-.22+.03*S(t*1.2+ph)+.20*f,gier=g,nick=-.02+.012*frost(t,ph+2)+.06*f,roll=.02*frost(t,ph+1)*(1-f),kopf=(-.22+.05*S(t*.8+ph)+.34*f,.10*S(t*.7+ph)),kief=.10+.05*frost(t,ph)+.7*f*(.6+.4*S(t*15+ph)),leib=(.12*(1-f)-.05*f,.05*S(t+ph)),fuhl=-.45*(1-f)+.2*f)
            if auf: d.update(auf(t,f))
            return d
        return r
    def wache(t,f): u=weich(t,AL,AL+.9); return dict(x=1.6+1.1*u+.12*max(0,S((t-AL-1.4)*6))*(t>AL+1.4),y=-13.3-.6*u,gier=P3+.4-(P3+.45)*u,nick=.02+.10*u)   # stellt sich vor den Splitter
    mit('k_ameise',r1(-1.7,-13.6,-.2,0,lambda t,f:dict(gier=-.2+(P3-.1)*weich(t,AL+.5,AL+1.3),x=-1.7-.5*weich(t,AL+.6,AL+1.3)) ),.5,'ameise0'); mit('k_ameise',r1(-1.2,-15.1,.75,2.2),.5,'ameise1'); mit('k_ameise',r1(1.6,-13.3,P3+.4,4.4,wache),.55,'ameise2'); mit('k_ameise',r1(.3,-12.6,-H2,6.6),.5,'ameise3')
    F=tier('k_ameise'); dazu(F,Mitspieler(F,lambda t:dict(x=-3.7,y=-15.5,z=-.42,gier=.35,nick=.05,roll=.75,kopf=(-.3,.3),kief=.2,leib=(.03,.06),fuhl=-.8),.5),'erfroren')
    for i,(x0,x1,y,g,gr) in enumerate(((11.5,4.9,-14.0,P3+.03,.85),(14.0,6.7,-12.0,P3+.15,.75),(15.5,7.6,-15.4,P3-.1,.7))): mit('k_spinne',lambda t,x0=x0,x1=x1,y=y,g=g,i=i:(lambda u:dict(x=x0+(x1-x0)*u,y=y+.2*S(t+i),z=-.12+.03*S(t*3+i),gier=g+.06*S(t*1.3+i),nick=.05+.06*weich(t,4.4,5),roll=.04*S(t*4+i),kopf=(0,0),kief=.3+.6*weich(t,4.6,5.2)*(.7+.3*S(t*9)),leib=(.05*S(t*2+i),.05*S(t*2.3+i))))(weich(t,.4+.2*i,5.0+.2*i)),gr,'spinne%d'%i)
    for i,(x,y,z) in enumerate(((-4.4,-12.8,2.7),(-5.9,-11.8,3.6),(-3.2,-11.2,4.1))): fliegt([(-1,(x-10,y+3,z+5)),(1.5,(x-6.5,y+2,z+3)),(3.6+.2*i,(x-1,y+.3,z+.5)),(4.8,(x,y,z)),(8,(x+.3,y,z-.1))],.6,i*2.1,'biene%d'%i,(4.2,20),(0,-14,.05))
    LAGER=rechne(DAUER)
    def bild(t,s,kp,kq,sn): f=.85+.10*S(t*2.1)+.05*S(t*7.3)-.22*weich(t,2.4,5.8); glut(.32*f); HMI.default_value=.6*f; SL.data.energy=340*f
    fertig([dict(von=0,k=[(0,(1.5,-18.9,.95),(-.2,-13.9,.45),31),(2.5,(.8,-20.4,1.15),(.1,-13.6,1.0),28),(4.2,(.6,-22.0,1.25),(.7,-13.2,1.55),25.5),(6.4,(1.3,-20.6,1.05),(1.15,-13.3,1.45),25.5)],r=[(0,.04),(3,-.02),(6.4,.02)])],DAUER,bild=bild)
