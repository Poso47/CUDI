# Film 2 der Ameisen, unter der Erde: Zusammenbruch, letzte Kraft, Tod, die Larve frisst, Kokon, die junge Königin.
# <blender-python> filmhoehle.py <Ordner> [fps=24 breite=960 proben=8 kerne=4 bilder=.. von= bis= schritt=]
import sys,os
OPT=dict(a.split('=') for a in sys.argv[2:]); AUS=sys.argv[1]; os.makedirs(AUS,exist_ok=True)
__file__=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gelenk.py'); exec(open(__file__).read())
t0=time.time(); FPS=int(OPT.get('fps',24)); RS=random.Random(8); DT=1/120
# ---------- Karmina: ohne Umhang, drei Beine und ein Fühler fehlen
_fz=fetzen; fetzen=lambda *a,**k:None; KA=figur('k_karmina'); fetzen=_fz; WEG={'S0r','F0r','S0l','F0l','S1r','F1r','A2r','A3r'}
for k,b in KA['obj']:
    if k in WEG: b.hide_render=True
glm=glueh(stoff('wunde',.5,.2,bump=.3),'#ff6a1a',2.2)
for q,kn_ in((KA['bein']['0r'],'T0r'),(KA['bein']['0l'],'T0l'),(KA['bein']['1r'],'T1r')):
    n=Netz(glm); _ku(n,q['g'],(.105,.105,.105),hx('#ff8a3a'),.35,3,18); b=_fe(n,'stumpf'); b.parent=KA['kn'][kn_]
n=Netz(glm); _ku(n,KA['fu']['r'][1],.05,hx('#ff8a3a'),.3,3,12); b=_fe(n,'stumpf'); b.parent=KA['kn']['A1r']
GLUT=[]   # alles, was an ihr leuchtet, erlischt mit ihr
for m in {m for k,b in KA['obj'] for m in b.data.materials}|{glm}:
    for nd in m.node_tree.nodes:
        if nd.type=='MAP_RANGE' and nd.interpolation_type=='SMOOTHSTEP' and nd.inputs[3].default_value>1: GLUT.append((nd.inputs[3],nd.inputs[3].default_value))
        if nd.type=='BSDF_PRINCIPLED' and not nd.inputs['Emission Strength'].is_linked and nd.inputs['Emission Strength'].default_value>0: GLUT.append((nd.inputs['Emission Strength'],nd.inputs['Emission Strength'].default_value))
FR=[]   # Hinterleib in fünf Fraßstufen
for j,k_ in enumerate((.35,.62,.9,1.2,1.5)):
    L=[]
    for kn_,b in list(KA['obj']):
        if kn_!='H': continue
        c_=b.copy(); c_.data=b.data.copy(); c_.name='fr%d_%s'%(j,b.name); sc.collection.objects.link(c_); c_.parent=KA['kn']['H']; L.append(c_)
    anfressen(('fr%d_'%j,),(-.6,0,1.12),1.95,k_); FR.append(L)
    for c_ in L:   # innen trocken und dunkel, nichts leuchtet
        if 'haut' in c_.name or 'haut' in c_.data.name: a_=c_.data.color_attributes['c']; f_=np.empty(len(a_.data)*4,np.float32); a_.data.foreach_get('color',f_); f_=f_.reshape(-1,4)*np.array((.16,.10,.09,1),np.float32); a_.data.foreach_set('color',f_.ravel())
HEIL=[b for k,b in KA['obj'] if k=='H']
def regie_k(t):
    x=bahn([(0,-5.4),(.8,-4.4),(1.3,-4.1),(2.0,-3.0),(2.5,-2.75),(3.1,-1.5),(3.5,-1.0),(3.9,-.62),(5,-.6),(60,-.6)],t)
    z=bahn([(0,-.25),(.8,-.14),(1.3,-.34),(2.0,-.16),(2.5,-.38),(3.1,-.2),(3.55,-.50),(3.8,-.44),(6,-.47),(60,-.5)],t)
    atm=math.exp(-max(0,t-12.5)*.9); at=S(t*3.0)*.03*atm
    roll=bahn([(0,.10),(.8,.02),(1.3,.18),(2.0,.03),(2.5,.22),(3.1,.05),(3.6,.36),(4.0,.28),(12,.28),(15,.36),(60,.36)],t)
    nick=bahn([(0,.06),(1.3,-.06),(2.0,.08),(2.5,-.08),(3.1,.10),(3.55,-.10),(3.9,-.02),(6,.0),(8,.06),(10.6,-.02),(60,-.03)],t)+at
    kopf=(bahn([(0,0),(1.3,-.2),(2.0,.1),(2.6,-.25),(3.1,.05),(3.7,-.26),(4.6,-.16),(6.0,.05),(7.6,.30),(9.4,.36),(10.6,-.06),(12.6,-.04),(13.6,.14),(14.8,-.04),(15.8,-.27),(60,-.28)],t)+at,bahn([(0,.1),(1.3,-.15),(2.5,.1),(4,0),(8,.1),(11,-.1),(13.4,-.55),(14.6,-.50),(15.8,-.35),(60,-.35)],t))
    wehe=sum(math.exp(-((t-q)/.28)**2) for q in(6.3,7.3,8.2,9.0))
    leib=(bahn([(0,.05),(1.3,-.08),(2.5,.08),(3.7,.02),(5.5,.05),(9.6,.10),(11,.02),(60,0)],t)-.13*wehe+at*1.4,bahn([(0,.12),(1.3,-.12),(2.5,.1),(4,0),(60,0)],t))
    kief=bahn([(0,.5),(1.3,.8),(2.5,.4),(3.7,1.0),(5,.4),(6.3,.9),(7.3,.5),(8.2,1.0),(9.0,1.15),(10.5,.5),(13.4,.25),(15.8,.55),(60,.55)],t)
    return dict(x=x,y=.35,z=z,nick=nick,roll=roll,gier=bahn([(0,.05),(1.3,-.06),(2.5,.06),(4,-.08),(60,-.08)],t),kopf=kopf,kief=kief,leib=leib,hand={},fuhl=bahn([(0,-.3),(4,-.55),(8,-.1),(11,-.4),(14,-.2),(16,-.75),(60,-.75)],t))
def glut(t): return bahn([(0,1),(3.6,.75),(5.5,.7),(8.6,1.35),(9.4,1.5),(11,.75),(13.2,.55),(14.6,.38),(15.4,.5),(16.6,.0),(60,.0)],t)*(1+.10*S(t*3)*math.exp(-max(0,t-12.5)))
T_TOT=17.2; LK=Laeufer(KA,regie_k); LAG=[]
for i in range(int(T_TOT/DT)+3): X=LK.schritt(i*DT,DT); LAG.append({k:v.copy() for k,v in X.items() if k!='tuch'})
def kx(t):
    q=max(0,min(len(LAG)-2,t/DT)); i=int(q); return LAG[i],LAG[i+1],q-i
TOT=LAG[-2]; SPITZ=(LAG[int(9.2/DT)]['H']@V((-2.62,0,.98))); print('Leibspitze',tuple(round(v,2) for v in SPITZ),flush=True)
# ---------- Höhle: warme Erde wie im Nest, Wurzeln, Krümel
fa=lambda p:mi(mi(hx('#5a3820'),hx('#a06c3e'),max(0,min(1,.5+noise.noise(p*1.1)*1.2))),hx('#2c180c'),max(0,-noise.noise(p*2.9+V((9,2,4))))*1.2)
def hoehle(u,v):   # u quer, v von vorn unten über die Rückwand nach vorn oben
    x=-1.1+7.6*u; e=max(.16,(1-abs(u)**3.2))**.5
    if v<.42: y=-9+(9+3.0*e)*(v/.42); z=0; k=max(0,(v-.34)/.08)*.35*(1 if v>.34 else 0); z=k*k*2
    elif v<.72: a=(v-.42)/.30*math.pi/2; y=3.0*e-(1-C(a))*.9; z=.24+S(a)*4.0*e*.95
    else: q=(v-.72)/.28; y=3.0*e-.9-(12)*q; z=.24+4.0*e*.95+.35*S(q*3)
    p=V((x,y,z)); n=noise.noise(p*.7); f=.05 if v<.36 else .34; return p+V((noise.noise(p*.9+V((5,0,0)))*f*.6,noise.noise(p*.8+V((0,7,0)))*f,n*f+.03*noise.noise(p*3.2)))
m=Netz(stoff('erdhoehle',.95,bump=.6,bs=22,fleck=.18)); NU,NV=210,170; G=[]
for j in range(NV+1): G.append([_pt(m,p,fa(p)) for p in(hoehle(i/NU*2-1,j/NV) for i in range(NU+1))])
for j in range(NV):
    for i in range(NU): m.f.append((G[j][i],G[j+1][i],G[j+1][i+1],G[j][i+1]))
_fe(m,'hoehle'); k=Netz(stoff('klumpen',.95,bump=.5,bs=18,fleck=.15)); st=Netz(stoff('steine',.7,bump=.3,bs=12,fleck=.1)); wu=Netz(stoff('wurzeln',.8,bump=.3,bs=30,fleck=.15))
for i in range(1500):
    p=hoehle(RS.uniform(-.95,.95),RS.uniform(.14,.74)); s=.02+.10*RS.random()**3; fr=p.z<.4 and abs(p.y-.35)<1.6; _ku(k,p+V((0,0,s*.15)),(s*1.2,s,s*.8)if not fr else (s*.6,)*3,mi(fa(p),hx('#b88452') if RS.random()<.5 else hx('#38210f'),RS.uniform(.1,.5)),.45,2.2,10,i)
for i in range(34): p=hoehle(RS.uniform(-.95,.95),RS.uniform(.36,.72)); s=.05+.19*RS.random()**2; _ku(st,p+V((0,s*.45,0)),(s*1.4,s,s*.8),mi(hx('#4a4038'),hx('#8a7660'),RS.random()),.42,1.6,18,i)
for i in range(26):
    p=hoehle(RS.uniform(-.85,.85),RS.uniform(.66,.84)); P_=[]; l=RS.uniform(.5,1.8); a=RS.uniform(0,6)
    for j in range(14): P_.append(p+V((S(a+j*.35)*.10*j/6,C(a*2+j*.3)*.08*j/6,.1-l*j/13)))
    _ro(wu,P_,lambda t:.035*(1-t)+.004,mi(hx('#6a4426'),hx('#a87a48'),RS.random()),7)
for i in range(130):   # verschütteter Gang links
    a=RS.uniform(0,1); s=RS.uniform(.12,.42)*(1.1-a*.5); _ku(k,(-6.5+RS.uniform(-.4,1.1)*(1-a),RS.uniform(-1.4,2.2),a*2.6),(s*1.2,s,s*.9),mi(hx('#5a3820'),hx('#a06c3e'),RS.random()),.5,2,12,i)
_fe(k,'klumpen'); _fe(st,'steine'); _fe(wu,'wurzeln')
# ---------- Larve aus einzelnen Ringen, kriecht wie eine Made
NL=11; MU,MQ,SEG=92,30,13
def gitter(name,m,nu,nq,farbe):   # Schlauch, dessen Punkte jedes Bild neu gesetzt werden
    n=Netz(m); G_=[[_pt(n,(a*.01,C(b/nq*TAU)*.01,S(b/nq*TAU)*.01),farbe) for b in range(nq)] for a in range(nu)]
    for a in range(nu-1):
        for b in range(nq): n.f.append((G_[a][b],G_[a][(b+1)%nq],G_[a+1][(b+1)%nq],G_[a+1][b]))
    return _fe(n,name)
LB=gitter('larvenhaut',stoff('larve',.36,.65,.45,bump=.16,bs=26,fleck=.05),MU,MQ,hx('#f3d6a2')); LH=[(RS.uniform(.10,.93),RS.uniform(0,TAU),RS.uniform(.035,.075),RS.uniform(-.5,.5)) for _ in range(150)]
n=Netz(stoff('borste',.5,.3,bump=0,fleck=0)); [n.f.append(tuple(_pt(n,(0,0,k_*.01),hx('#c98a4a')) for k_ in range(3))) for _ in LH]; LHA=_fe(n,'borsten')
UU=np.linspace(0,1,MU); QQ=np.arange(MQ)/MQ*TAU; BEU=np.array([[noise.noise(V((u*7,C(q)*1.3,S(q)*1.3+3))) for q in QQ] for u in UU],np.float32)
HAAR=[1]
def larve_haut(W,g,t):   # Körper entlang der Rückenlinie, mit Falten, Bauchseite und wanderndem Schluck
    P=np.array([tuple(w) for w in W]); k=np.linspace(0,len(P)-1,MU); a=np.clip(k.astype(int),0,len(P)-2); f=(k-a)[:,None]; g0=lambda n_:P[np.clip(n_,0,len(P)-1)]; p0,p1,p2,p3=g0(a-1),g0(a),g0(a+1),g0(a+2); L=.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f**3)
    T=np.gradient(L,axis=0); T/=np.maximum(1e-6,np.linalg.norm(T,axis=1))[:,None]; N_=np.zeros_like(L); u=np.array((0,0,1.)); u=np.array((1.,0,0)) if abs(T[0]@u)>.95 else u
    for i_ in range(MU): u=u-T[i_]*(u@T[i_]); u/=max(1e-6,np.linalg.norm(u)); N_[i_]=u
    B_=np.cross(T,N_); r_=g*(.098+.112*np.sin(np.clip(UU*1.02+.03,0,1)*math.pi*.80)**1.1)*np.sqrt(np.clip((1.0-UU)/.085,0,1)); r_*=1-.15*np.abs(np.cos(math.pi*(SEG*UU+.12*np.sin(UU*9))))**9
    for ts in SCHLUCK: q=(t-ts)/.85; r_=r_*(1+(.17*math.sin(min(1,max(0,q))*math.pi)**.5*np.exp(-((UU-.06-.62*q)/.055)**2) if 0<q<1 else 0))
    r_=r_*(1+.018*np.sin(t*4.4-UU*6)); R2=r_[:,None]*(1+.075*BEU); c_,s_=np.cos(QQ)[None,:],np.sin(QQ)[None,:]; X=L[:,None,:]+N_[:,None,:]*(R2*c_*np.where(c_<0,.86,1))[...,None]+B_[:,None,:]*(R2*s_*1.05)[...,None]; X[...,2]=np.maximum(.012,X[...,2])
    LB.data.vertices.foreach_set('co',X.astype(np.float32).ravel()); satt=min(1,max(0,(t-17.6)/6.6)); fal=np.abs(np.cos(math.pi*(SEG*UU+.12*np.sin(UU*9))))**7; inn=satt*np.exp(-((UU-.55)/.25)**2)[:,None]*np.clip(.62+.55*c_+.5*BEU,0,1)*.62; col=np.ones((MU,MQ,4),np.float32); A1,A2,A3=(np.array(hx(h)) for h in('#f6dfb2','#d99a58','#7a3216')); m_=(fal*.75)[:,None,None]; C_=(A1*(1-m_)+A2*m_)*(1-inn[...,None])+A3*inn[...,None]; col[...,:3]=C_; LB.data.color_attributes['c'].data.foreach_set('color',col.ravel()); LB.data.update()
    H_=[]
    for uu,q,l,sc_ in LH: a=min(MU-2,int(uu*MU)); b_=int(q/TAU*MQ)%MQ; w=X[a,b_]; no=w-L[a]; no=no/max(1e-6,np.linalg.norm(no)); H_+=[w+T[a]*.004*g,w-T[a]*.004*g,w+(no+T[a]*sc_)*l*g*HAAR[0]]
    LHA.data.vertices.foreach_set('co',np.array(H_,np.float32).ravel()); LHA.data.update()
n=Netz(stoff('kopfl',.35,.4,.5,bump=.05,fleck=.05)); _ku(n,(.02,0,0),(.125,.118,.112),hx('#ffcf86'),0,2,26); _ku(n,(.085,0,-.045),(.052,.075,.045),hx('#d98a48'),.05,2,16); _ku(n,(.112,0,-.052),(.022,.045,.022),hx('#2a0c08'),0,2,12); LKO=_fe(n,'kopfl'); LKO.rotation_mode='QUATERNION'
n=Netz(stoff('le',.06,0,1,bump=0,fleck=0)); [_ku(n,(.115,e*.072,.035),.030,(.012,.005,.01),n=18) for e in(-1,1)]; b=_fe(n,'augenl'); b.parent=LKO
n=Netz(glueh(stoff('lg',.1,0,bump=0,fleck=0),'#ffffff',2)); [_ku(n,(.139,e*.077,.050),.0075,(1,1,1),n=8) for e in(-1,1)]; b=_fe(n,'glanzl'); b.parent=LKO
KIL=[]   # Kiefer: öffnen, zuschnappen, kauen
for e in(-1,1):
    n=Netz(stoff('kieferl',.3,.1,.6,bump=.1,fleck=.1)); _ro(n,[V((0,0,0)),V((.05,e*.024,-.004)),V((.10,e*.020,-.010)),V((.135,-e*.006,-.014))],[.026,.023,.015,.003],lambda t,q:mi(hx('#a4561e'),hx('#2a0c06'),t),10); [_ku(n,(x_,e*(.010-.1*(x_-.07)),-.010),(.008,.007,.007),hx('#3a1208'),n=8) for x_ in(.072,.092)]; b=_fe(n,'kieferl'); b.rotation_mode='QUATERNION'; KIL.append((b,e))
SCHLUCK=[]; KOK=V((SPITZ.x-1.0,-1.25,0)); KH=2.1
def larve_lage(t):   # Kopf-Ort, Blick, Größe, Krümmung, Nicken des Kopfes
    s=SPITZ; g=bahn([(0,.01),(8.9,.01),(9.35,.8),(10.4,.95),(17.2,1.0),(24.6,2.0),(26.4,2.0),(27.9,1.3),(60,1.3)],t)
    x=bahn([(0,s.x+.55),(8.95,s.x+.50),(9.7,s.x-.30),(10.3,s.x-.45),(11.6,s.x-.45),(12.4,-1.3),(13.0,.75),(13.8,.98),(16.9,.98),(17.0,s.x-.15),(17.6,s.x+.05),(20,s.x+.35),(22,s.x+.62),(24.6,s.x+.75),(25.4,s.x+.15),(26.3,s.x-.75),(60,s.x-.75)],t)
    y=bahn([(0,s.y),(8.9,s.y),(9.7,s.y-.12),(11.6,s.y-.45),(12.2,-1.25),(13.0,-1.1),(13.8,-.80),(16.9,-.78),(17.0,-.72),(20,-.62),(24.6,-.66),(25.4,-1.0),(26.3,-1.15),(60,-1.15)],t)
    z=bahn([(0,s.z),(8.95,s.z),(9.35,max(.3,s.z-.18)),(9.7,.13),(60,.13)],t); z=z if t<9.7 else .125*g
    gi=bahn([(0,P_),(9.7,P_+.1),(10.3,P_+.3),(11.4,P_+2.0),(11.8,-.15+TAU),(13.0,.15+TAU),(13.8,.55+TAU),(16.9,.6+TAU),(17.0,.75+TAU),(24.6,.7+TAU),(25.4,-1.0+TAU),(26.3,-.5+TAU),(60,-.5+TAU)],t) if 0 else bahn([(0,math.pi),(9.7,math.pi+.1),(10.6,math.pi+.5),(11.6,TAU-.4),(13.0,TAU+.15),(13.8,TAU+.55),(16.9,TAU+.6),(17.0,TAU+.75),(24.6,TAU+.7),(25.4,TAU-1.0),(26.3,TAU-.5),(60,TAU-.5)],t)
    fr=1 if 17.2<t<24.6 else 0; hebt=bahn([(0,0),(10.2,0),(10.8,.5),(11.5,.1),(13.0,.2),(13.9,.75),(14.6,.4),(15.4,.85),(16.9,.5),(17.0,.55),(24.6,.55),(25.2,.2),(26.3,.35),(27,1.1),(60,1.1)],t)+fr*.30*S(t*13); return V((x,y,z)),gi,g,hebt,(1 if fr else .5)
def larve_glieder(t):
    p,gi,g,he,k_=larve_lage(t); f=V((C(gi),S(gi),0)); q_=V((-f.y,f.x,0)); A=[]; ro=bahn([(0,0),(26.3,0),(27.6,1),(60,1)],t); lauf=t*6.2
    for i in range(NL+1):
        u=i/NL; l=u*.95*g; w=S(lauf-u*5.0)*.05*g*(1-ro); hoch=max(0,.10*S(lauf*1.0-u*4.2))*g*(1-ro)*(.4+.6*k_); vo=(1-u)**2.2*he*.42*g
        a=p-f*(l+w*.7)+q_*(S(lauf*.5-u*3.2)*.055*g)+V((0,0,hoch+vo))
        if ro>0: th=-2.0+u*4.4; r_=.235*g; a=a.lerp(V((KOK.x+S(th)*r_*.8,KOK.y,.47*KH+C(th)*r_*1.25)),ro)
        A.append(a)
    return A,g
# ---------- Fressen, Biss für Biss: zupacken, zerren, Stück reißt ab, kauen, schlucken. Das Loch entsteht genau am Mund
from mathutils.kdtree import KDTree
SCHNITT=21.1; MH=TOT['H'].copy(); HB=next(b for b in HEIL if b.name.startswith('hinten')); HV=np.array([tuple(MH@v.co) for v in HB.data.vertices]); MC=V(HV.mean(axis=0))
def stelle(az,el):   # Punkt auf dem Panzer in Blickrichtung az (von links nach vorn), el (Höhe)
    a,e=math.radians(az),math.radians(el); d=V((-C(a)*C(e),-S(a)*C(e),S(e))); q=HV-np.array(MC); k=(q@np.array(d))/np.linalg.norm(q,axis=1); return V(HV[int(k.argmax())]),d
def biss(tb,az,el,r_): P_,d=stelle(az,el); return dict(t=tb,P=P_,n=d,r=r_,c=P_+d*r_*.30)
BA=[biss(17.75,50,2,.21),biss(18.72,60,14,.22),biss(19.62,45,20,.23),biss(20.48,66,-2,.23)]
VOR_=[biss(SCHNITT,*q) for q in((52,8,.34),(66,2,.36),(80,10,.36),(95,18,.36),(58,28,.38),(76,34,.40),(96,42,.40),(110,30,.36),(84,58,.42),(60,52,.40),(110,62,.40),(70,-12,.30),(90,-8,.30),(120,48,.34))]
BB=[biss(21.62,33,4,.30),biss(22.72,25,24,.31),biss(23.80,36,-13,.30)]; BISSE=BA+BB
for b_ in BISSE: SCHLUCK+=[b_['t']+.66,b_['t']+.84]
# Danach frisst die Baby-Ameise weiter: zwei Bisse winzig, zwei Bisse schon größer. Höhe der Stelle = Höhe ihres Mauls
T_LAUF,T_F1,T_F2,T_ZU=34.6,37.0,40.6,44.2; MUL=V((1.70,0,1.04))
def hoehe(az,z_): return min(range(-60,50,2),key=lambda e:abs(stelle(az,e)[0].z-z_))
BC=[biss(tb,az,hoehe(az,z_),r_) for tb,az,z_,r_ in((37.95,22,.31,.17),(39.25,6,.34,.18),(41.55,140,.42,.25),(42.95,126,.46,.27))]
def zust(t):
    if t>=T_ZU: return 99
    if t>=24.9: return len(BA)+1+len(BB)+sum(t>=b_['t']+.13 for b_ in BC)
    return zust0(t)
def zust0(t): return -1 if t<17 else sum(t>=b_['t']+.13 for b_ in BA) if t<SCHNITT else len(BA)+1+sum(t>=b_['t']+.13 for b_ in BB) if t<24.9 else 99
import bmesh
bm=bmesh.new(); bm.from_mesh(HB.data); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=1,use_grid_fill=True); [setattr(v,'co',MH@v.co) for v in bm.verts]; bm.normal_update(); bm.verts.ensure_lookup_table()
def drin(p,b_,k=1.0): q=p-b_['c']; return q.length<b_['r']*k*(1+.13*noise.noise(p*9)+.08*noise.noise(p*21))
fm=stoff('fleisch',.22,.55,.7,bump=.55,bs=15,fleck=.25); ZU=[]
def zustand(L):   # Panzer mit Löchern, darunter weiches Inneres mit Bissmulden
    q=bm.copy(); bmesh.ops.delete(q,geom=[v for v in q.verts if any(drin(v.co,b_) for b_ in L)],context='VERTS'); me=bpy.data.meshes.new('pz'); q.to_mesh(me); q.free(); me.materials.append(HB.data.materials[0]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); a=bpy.data.objects.new('pz',me); sc.collection.objects.link(a); so=a.modifiers.new('s','SOLIDIFY'); so.thickness=.035; so.offset=-1
    n=Netz(fm)
    for v in bm.verts:
        p_=MC+(v.co-MC)*.945; w=0
        for b_ in L:
            for _ in(0,1):
                d=p_-b_['c']; rr=b_['r']*(1.02+.10*noise.noise(p_*11)+.05*noise.noise(p_*24))
                if d.length<rr: h=d.dot(b_['n']); p_=p_-b_['n']*(h+math.sqrt(max(0,h*h-d.length_squared+rr*rr))); w=1
        _pt(n,p_,mi(hx('#5a1c10'),mi(hx('#c4541e'),hx('#e88a3a'),.5+.5*noise.noise(p_*13)),w))
    n.f=[tuple(v.index for v in f.verts) for f in bm.faces]; f_=_fe(n,'fleisch'); return [a,f_]
bm.verts.index_update()
for k_ in range(len(BA)+1): ZU.append(zustand(BA[:k_]))
for k_ in range(len(BB)+1): ZU.append(zustand(BA+VOR_+BB[:k_]))
for k_ in range(len(BC)): ZU.append(zustand(BA+VOR_+BB+BC[:k_+1]))
ALLE=BISSE+BC
STK=[]
for i,b_ in enumerate(ALLE):   # das abgerissene Stück: Panzerscherbe mit Fleisch daran
    vor=BA[:i] if i<len(BA) else BA+VOR_+(BB+BC)[:i-len(BA)]; q=bm.copy(); bmesh.ops.delete(q,geom=[v for v in q.verts if not drin(v.co,b_) or any(drin(v.co,w) for w in vor)],context='VERTS'); me=bpy.data.meshes.new('st'); [setattr(v,'co',v.co-b_['P']) for v in q.verts]; q.to_mesh(me); q.free(); me.materials.append(HB.data.materials[0]); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); a=bpy.data.objects.new('stueck',me); sc.collection.objects.link(a); so=a.modifiers.new('s','SOLIDIFY'); so.thickness=.035; so.offset=-1; a.rotation_mode='QUATERNION'
    n=Netz(fm); _ku(n,-b_['n']*b_['r']*.42,(b_['r']*.50,b_['r']*.62,b_['r']*.55),lambda d,p:mi(hx('#c4541e'),hx('#e88a3a'),.5+.5*noise.noise(p*13)),.55,3,20,i); f_=_fe(n,'stfl'); f_.parent=a; STK.append((a,f_))
bm.free()
def kiefer(t):   # Öffnung 0 zu, 1 weit
    k=.18
    for b_ in BISSE:
        s_=t-b_['t']
        if -.42<s_<=0: k=bahn([(-.42,.18),(-.14,1.0),(-.05,1.05),(0,.16)],s_)
        elif 0<s_<.42: k=.16+.05*S(s_*40)
        elif .42<=s_<.98: k=.16+.42*abs(S((s_-.42)*17))*(1-(s_-.42)*.6)
    if 24.9<t<32: k=.25+.08*S(t*9)
    if t<17: k=.25+.25*max(0,S(t*2.6))
    return k
def maul(t,g):   # Ort des Mundes und Blickrichtung beim Fressen
    BI=BA if t<SCHNITT else BB; Mk,Dk=[],[]; an=17.0 if t<SCHNITT else SCHNITT
    for i,b_ in enumerate(BI):
        T_b,P_,n_=b_['t'],b_['P'],b_['n']; ho=V((0,0,1)); vo=V((-.10,-.20,0)); hi=-n_
        if i==0: Mk.append((an,P_+n_*.30*g+ho*.05*g)); Dk.append((an,hi))
        Mk+=[(T_b-.30,P_+n_*.26*g+ho*.06*g),(T_b,P_-n_*.015),(T_b+.12,P_-n_*.01),(T_b+.22,P_+n_*.10*g+ho*.01),(T_b+.27,P_+n_*.08*g),(T_b+.42,P_+n_*.34*g+ho*.13*g+vo*.4*g),(T_b+.75,P_+n_*.42*g+ho*.10*g+vo*g)]
        Dk+=[(T_b-.30,hi),(T_b+.22,hi),(T_b+.44,hi+V((.1,-.35,.25))),(T_b+.75,hi*.7+V((.25,-.75,.02)))]
    s_=min((abs(t-b_['t']-.20),t-b_['t']) for b_ in BI)[1]; za=math.exp(-((s_-.21)/.13)**2); d=V(bahn(Dk,t)).normalized(); q=d.to_track_quat('X','Z')@Rz(za*.24*S(t*41)).to_quaternion()@Matrix.Rotation(za*.30*S(t*41+1),4,'X').to_quaternion(); return V(bahn(Mk,t))+V((0,0,.012*g*S(t*17)*(1-za))),q
MUND=V((.150,0,-.055))
def fress_lage(t):   # Kopf und Rückenlinie: das Hinterende liegt am Boden, der Vorderkörper zieht mit
    g=1.05 if t<SCHNITT else 1.55; m_,q=maul(t,g); K_=m_-q@(MUND*g); f=q@V((1,0,0)); BI=BA if t<SCHNITT else BB; mi_=sum((b_['P'] for b_ in BI),V((0,0,0)))/len(BI); b=V((-.90,-.44,0)).normalized(); E_=V((mi_.x,mi_.y,0))+b*1.02*g; E_.z=.14*g; za=(m_-mi_)
    c1=E_-b*.42*g+V((0,0,.02)); c2=K_-f*.40*g+V((0,0,-.03*g))+za*.1; A=[]
    for i in range(NL+1): u=i/NL; w=1-u; A.append(K_*w**3+c2*3*w*w*u+c1*3*w*u*u+E_*u**3+V((0,0,.02*g*S(t*5-u*7)*u)))
    A[1]=A[1].lerp(K_-f*.11*g,.6); return A,g,K_,q
# ---------- Geburt: die Leibspitze weitet sich, jede Wehe schiebt die Larve ein Stück heraus, dann gleitet sie auf den Boden
LSP=V((-2.54,0,.97)); OFFR=.60; OFFS=.36; TIEF=.55; ORIG=[]
for b in HEIL:
    v=np.empty(len(b.data.vertices)*3,np.float32); b.data.vertices.foreach_get('co',v); ORIG.append((b,v.reshape(-1,3).copy()))
WEHEN=(8.75,9.25,9.75,10.2)
def offen(t): return bahn([(0,0),(8.3,.10),(8.55,.24),(8.75,.62),(8.95,.55),(9.25,.92),(9.45,.88),(9.75,1.0),(10.3,.96),(10.7,.55),(11.2,.22),(11.6,.15),(12.5,0),(60,0)],t)
def oeffne(t):
    o=offen(t); ro=.275*o
    for b,v in ORIG:
        x=v.copy()
        if o>0:
            dy,dz=v[:,1]-LSP.y,v[:,2]-LSP.z; d=np.hypot(dy,dz); m=(v[:,0]<-1.7)&(d<OFFR); s_=d[m]/OFFR; w_=np.arctan2(dz[m],dy[m]); falt=1+.05*np.sin(w_*7)+.03*np.sin(w_*11+1)
            innen=s_<OFFS; u=np.clip(s_/OFFS,0,1); a=np.clip((s_-OFFS)/(1-OFFS),0,1); lx=np.float32(v[:,0].min()+.17*o)
            nd=np.where(innen,ro*falt*np.minimum(1,u*7)*(1+.22*np.clip((1-u)*5,0,1)),ro*falt+(OFFR-ro*falt)*a); nx=np.where(innen,lx+.80*o*(1-u),lx+(v[m,0]-lx)*a**.8-.05*o*np.exp(-(a/.16)**2)); k_=min(1,o*4); nd=d[m]+(nd-d[m])*k_; nx=v[m,0]+(nx-v[m,0])*k_
            x[m,1]=LSP.y+np.cos(w_)*nd; x[m,2]=LSP.z+np.sin(w_)*nd; x[m,0]=nx
        b.data.vertices.foreach_set('co',x.ravel()); b.data.update()
    GANG.hide_render=RING.hide_render=o<.05 or t>12.4; GANG.scale=(1,max(.01,ro*.955),max(.01,ro*.955)); RING.scale=(1,max(.01,ro),max(.01,ro)); GANG.location=RING.location=(-2.54+.17*o+.02,LSP.y,LSP.z)
gw=stoff('gang',.22,.6,.9,bump=.35,bs=16,fleck=.2); n=Netz(gw); G_=[[_pt(n,(.62*a/14,C(b_/40*TAU)*(1+.05*S(b_/40*TAU*7)+.05*S(a*1.7))*(1-.55*(a/14)**2),S(b_/40*TAU)*(1+.05*S(b_/40*TAU*7)+.05*S(a*1.7))*(1-.55*(a/14)**2)),mi(hx('#c8583a'),hx('#3a0c08'),min(1,a/11))) for b_ in range(40)] for a in range(15)]
[n.f.append((G_[a][b_],G_[a][(b_+1)%40],G_[a+1][(b_+1)%40],G_[a+1][b_])) for a in range(14) for b_ in range(40)]; GANG=_fe(n,'gang'); GANG.parent=KA['kn']['H']
n=Netz(gw); G_=[[_pt(n,(-.055*C(a/10*TAU)-.01,C(b_/48*TAU)*(1+.05*S(b_/48*TAU*7)+.13*S(a/10*TAU)),S(b_/48*TAU)*(1+.05*S(b_/48*TAU*7)+.13*S(a/10*TAU))),hx('#b8482e')) for b_ in range(48)] for a in range(10)]
[n.f.append((G_[a][b_],G_[a][(b_+1)%48],G_[(a+1)%10][(b_+1)%48],G_[(a+1)%10][b_])) for a in range(10) for b_ in range(48)]; RING=_fe(n,'lippe'); RING.parent=KA['kn']['H']
def geburt_lage(t):   # Weg: innen durch den Leib, über die Lippe, im Bogen auf den Boden
    A_,B_,f_=kx(t); m_=A_['H']; g=.92; e=m_@V((-2.40,0,.97)); i_=m_@V((-1.05,0,.97)); d=(e-i_).normalized(); h=max(.0,e.z-.15*g); b1=e+d*.20; b2=V((e.x+d.x*.50,e.y+d.y*.5-.03,.145*g)); b3=V((e.x-1.9,e.y-.42,.145*g)); c_=[i_,e,b1.lerp(b1+V((0,0,-h*.22)),1)]
    P=[i_.lerp(e,q/14) for q in range(15)]; q1=e+d*.30+V((0,0,-h*.05)); q2=b2+V((d.x*-.12,0,0)); P+=[e*(1-u)**3+q1*3*(1-u)**2*u+q2*3*(1-u)*u*u+(b2+d*.12)*u**3 for u in(q/12 for q in range(1,13))]; z_=P[-1]; P+=[z_.lerp(b3,q/16) for q in range(1,17)]
    S_=[0]
    for a_,b_ in zip(P,P[1:]): S_.append(S_[-1]+(b_-a_).length)
    def auf(s_):
        s_=max(0,min(S_[-1]-1e-4,s_)); j=next(k_ for k_ in range(len(S_)-1) if S_[k_+1]>s_); return P[j].lerp(P[j+1],(s_-S_[j])/max(1e-6,S_[j+1]-S_[j]))
    s0=S_[14]; kopf=s0+bahn([(0,-.30),(8.45,-.28),(8.75,.02),(8.98,-.01),(9.25,.24),(9.47,.22),(9.75,.50),(9.95,.50),(10.2,.80),(10.45,.92),(10.9,1.08),(11.25,1.12),(11.6,1.24),(60,1.24)],t); L_=.90*g; W=[]
    for i in range(NL+1):
        u=i/NL; q=auf(kopf-u*L_*(1-.10*S(max(0,min(1,(t-8.6)/1.8))*math.pi))); fr_=max(0,min(1,(t-10.2)/.5)); q=q+V((0,.05*S(t*3.4-u*4)*fr_*(1-u),(.17*(1-u)**2.2*(.5+.5*S(t*4.2))+.02*S(t*7-u*5)*u*0)*fr_*g)); W.append(q)
    n_=(W[0]-W[1]).normalized(); suche=.35*S(t*5.1)*max(0,min(1,(t-9.3)/.5)); return W,g,W[0],n_.to_track_quat('X','Z')@Rz(suche*.5).to_quaternion()
# ---------- Kokon: erst Haltefäden an Boden und Wand, dann spinnt sie sich Schicht um Schicht ein. Der Faden kommt aus dem Mund
sm=stoff('seide',.42,.5,.35,bump=.2,bs=60,fleck=.10,haar=.5)
KRQ=Matrix(((0,0,1),(0,-1,0),(1,0,0))); KM=V((KOK.x-.30,KOK.y-.05,.545)); KRO=KRQ.to_quaternion()
def LG(p): return KM+KRQ@(p-V((KOK.x,KOK.y,KH*.5)))
def HU0(v,q,d=0): r_=.50*KH/1.9*S(min(1,v*.97+.03)*math.pi)**.62*(1.12-.35*v)*(1+.075*noise.noise(V((C(q)*1.1,S(q)*1.1,v*2.6+4))))+d; return V((KOK.x+C(q)*r_+.05*S(v*2.4),KOK.y+S(q)*r_,v*KH))
def HU(v,q,d=0): p=LG(HU0(v,q,d)); p.z=max(p.z,.012+.004*S(q*9+v*30)); return p
S_K1,S_K2,S_K3=24.9,27.3,29.5; FD=.0052; FAD=[]
for i in range(760):
    n=Netz(sm); q0=RS.uniform(0,TAU); v0=RS.uniform(-.02,.93); dv=RS.uniform(-.30,.30); L_=RS.uniform(1.6,5.2); w_=RS.uniform(0,6); c_=mi(hx('#fff6e0'),hx('#e2bd84'),RS.random()**1.5); V_=[max(.015,min(.987,v0+dv*j_/30+.022*S(j_*.55+w_))) for j_ in range(31)]; _ro(n,[HU(v_,q0+L_*j_/30,.004+.012*(i/760)+.006*S(i*3.1+j_*.4)) for j_,v_ in enumerate(V_)],lambda t:FD*(.35+.65*S(min(1,t*.96+.02)*math.pi)**.4),c_,5); b=_fe(n,'faden'); FAD.append((b,max(V_),i))
def hoch_(t): return .14+.055*(t-S_K1) if t<S_K2 else .55+.09*(t-S_K2) if t<S_K3 else 2
def fad_da(vm,i,t): return False if t<S_K1 or t>32.6 else vm<hoch_(t)+.02 and (t>=S_K2 or i%5<3)
for i in range(40):   # Haltefäden zu beiden Seiten auf den Boden
    e=1 if i%2 else -1; q=math.pi+e*RS.uniform(.45,1.05); v=RS.uniform(.07,.93); a=HU(v,q,.004); e_=V((a.x+RS.uniform(-.28,.28),a.y-e*RS.uniform(-.62,-.24) if a.y>KM.y else a.y-RS.uniform(.24,.62),.015)); e_.y=a.y+(1 if a.y>KM.y else -1)*RS.uniform(.07,.26); e_.x=a.x+RS.uniform(-.14,.14)
    n=Netz(sm); _ro(n,[a.lerp(e_,j_/12)+V((0,0,-.05*S(j_/12*math.pi)*a.z)) for j_ in range(13)],lambda t:.0036+.005*max(0,t-.85)/.15,hx('#f4e2bc'),5); b=_fe(n,'halt'); FAD.append((b,-1-v,i))
_fd=fad_da; fad_da=lambda vm,i,t:(S_K1<=t and -1-vm<hoch_(t)-.03) if vm<0 else _fd(vm,i,t)
sv=stoff('schleier',.5,.4,.2,bump=.3,bs=34,fleck=.2); nt=sv.node_tree; vt=nt.nodes.new('ShaderNodeVertexColor'); vt.layer_name='c'; nt.links.new(vt.outputs['Alpha'],nt.nodes['Principled BSDF'].inputs['Alpha']); n=Netz(sv); VN,VQ=48,64; SG=[[_pt(n,HU(.015+.97*a/VN,b/VQ*TAU,.002),hx('#f2dcae')) for b in range(VQ)] for a in range(VN+1)]; [n.f.append((SG[a][b],SG[a][(b+1)%VQ],SG[a+1][(b+1)%VQ],SG[a+1][b])) for a in range(VN) for b in range(VQ)]; SLE=_fe(n,'schleier'); SVA=np.repeat(np.linspace(.015,.985,VN+1),VQ); SNO=np.array([noise.noise(v.co*5) for v in SLE.data.vertices])
SVQ=np.tile(np.arange(VQ)/VQ*TAU,VN+1); _w=np.clip((np.cos(SVQ-math.atan2(3.0,1.1))-.12)/.45,0,1)*np.clip((SVA-.06)/.12,0,1)*np.clip((.97-SVA)/.12,0,1); SVO=_w*_w*(3-2*_w)   # zur Kamera hin durchsichtig, an den Seiten dicht
def schleier(t):   # das Gespinst wird von unten nach oben dichter
    SLE.hide_render=not S_K1<=t<31.4
    if SLE.hide_render: return
    ho,di=(bahn([(S_K1,.10),(S_K2,.22)],t),.30) if t<S_K2 else (bahn([(S_K2,.50),(S_K3,.70)],t),.62) if t<S_K3 else (1.2,.93); a=np.clip((ho-SVA)/.16+SNO*.5,0,1)*di*(1+.35*SNO); c_=np.empty((len(SVA),4),np.float32); c_[:,:3]=hx('#f2dcae'); c_[:,3]=np.clip(a,0,.97)*(1-.96*SVO*0 if t>=S_K3 else 1); SLE.data.color_attributes['c'].data.foreach_set('color',c_.ravel()); SLE.data.update()
def spinn(t,HU=HU):   # Stelle, an die der Faden gerade geklebt wird: liegende Acht, wie Larven wirklich spinnen
    if t<S_K2: s_=t-S_K1; return HU(.13+.050*s_+.055*S(s_*8.6),-1.25+1.25*S(s_*4.3),.012)
    s_=t-S_K2; return HU(.55+.085*s_+.05*S(s_*11.6),-1.35+1.45*S(s_*5.8),.016)
SPF=[]
for a_,e_ in((S_K1,S_K2),(S_K2,S_K3)):
    M_=int((e_-a_)*70); P2=[spinn(a_+(e_-a_)*k_/M_) for k_ in range(M_+1)]; n=Netz(sm); _ro(n,P2,FD*1.25,hx('#fffaf0'),5) if 0 else _ro(n,P2,lambda t:FD*1.25,hx('#fffaf0'),5); b=_fe(n,'spinnfaden'); w=np.empty(len(b.data.vertices)*3,np.float32); b.data.vertices.foreach_get('co',w); SPF.append((b,w.reshape(-1,3),a_,e_,M_))
LIV=gitter('faden_mund',sm,9,5,hx('#fffaf0'))
def spinnfaden(t):
    for b,w,a_,e_,M_ in SPF:
        b.hide_render=not a_<=t<e_
        if b.hide_render: continue
        k_=int((t-a_)/(e_-a_)*M_); x=w.copy(); z=np.array(spinn(t),np.float32); m_=np.minimum(np.arange(len(x))//5,M_)>k_; x[m_]=z; b.data.vertices.foreach_set('co',x.ravel()); b.data.update()
    LIV.hide_render=not S_K1<=t<S_K3
    if not LIV.hide_render:
        A,g,K_,q=spinn_lage(t); a=K_+q@(MUND*g*.95); e_=spinn(t); X=[a.lerp(e_,i/8)+V((C(k_/5*TAU),0,S(k_/5*TAU)))*FD*1.1 for i in range(9) for k_ in range(5)]; LIV.data.vertices.foreach_set('co',np.array([tuple(x) for x in X],np.float32).ravel()); LIV.data.update()
def spinn_lage(t):   # sie steht im Kokon, das Hinterende unten, der Kopf führt den Faden
    g=1.32; z=spinn(min(t,S_K3)-.03,HU0)*.5+spinn(min(t,S_K3)+.03,HU0)*.5; ax=V((KOK.x+.02,KOK.y,min(z.z,1.36))); r_=z-ax; r_.z=0; K_=ax+r_*.40+V((0,0,.05)); f=(z-K_); f.z*=.6; f=f.normalized(); q=f.to_track_quat('X','Z'); u_=1-min(1,max(0,(K_.z-.45)/.65)); E_=V((KOK.x-.06,KOK.y-.02,.25*g)); c2=K_-f*.46*g+V((0,0,(-.10+.62*u_)*g)); c1=E_+V((-.10,.02,(.42+.55*u_)*g)); A=[]
    for i in range(NL+1): u=i/NL; w=1-u; A.append(K_*w**3+c2*3*w*w*u+c1*3*w*u*u+E_*u**3)
    A[1]=A[1].lerp(K_-f*.11*g,.6); return [LG(a) for a in A],g,LG(K_),KRO@q
# Aufgebissen wird nur eine Stelle: ein unregelmäßiges Loch zur Seite, ein Fetzen klappt heraus, der Rest bleibt stehen
def fenster_k(v):   # Mitte und halbe Breite des Lochs auf Höhe v
    return 1.15+.16*S(v*7+1),.80*math.sqrt(max(0,1-((v-.58)/.34)**2))*(1+.16*S(v*27)+.10*S(v*51+2))
def lochrand(te,v):
    m_,h=fenster_k(v); return (m_+h,m_-h+TAU) if te==0 else (m_-h,m_+h)
RI=V((C(.5),S(.5),0)); ANG=[LG(V((KOK.x,KOK.y,.02))),HU(.58,1.90)]
def schale(te):
    n=Netz(sm); NQ_,NV_=64,60; ix={}; v0,v1=(.015,.985) if te==0 else (.25,.92)
    for a in range(NV_+1):
        for b_ in range(NQ_+1): v=v0+(v1-v0)*a/NV_; q0,q1=lochrand(te,v); ix[a,b_]=_pt(n,HU(v,q0+(q1-q0)*b_/NQ_,.001),mi(hx('#caa066'),hx('#ecd3a0'),.5+.5*noise.noise(HU(v,q0+(q1-q0)*b_/NQ_)*6)))
    for a in range(NV_):
        for b_ in range(NQ_): n.f.append((ix[a,b_],ix[a,b_+1],ix[a+1,b_+1],ix[a+1,b_]))
    b=_fe(n,'schale%d'%te); so=b.modifiers.new('s','SOLIDIFY'); so.thickness=.03; e=bpy.data.objects.new('gelenk%d'%te,None); e.location=ANG[te]; sc.collection.objects.link(e); b.parent=e; b.matrix_parent_inverse=T_(ANG[te]).inverted(); return b,e
SCH=[schale(0),schale(1)]; HALB=[]
for te,(b0,e0) in enumerate(SCH):   # gerissene Fäden, die Enden fransen aus
    n=Netz(sm)
    for i in range((800,230)[te]):
        v0=RS.uniform(.02,.96) if te==0 else RS.uniform(.27,.90); dv=RS.uniform(-.13,.13); a0,a1=lochrand(te,v0)
        if a1-a0<.25: continue
        if te==0 and a1-a0<6: a0-=RS.uniform(-.10,.22); a1+=RS.uniform(-.10,.22)
        P2=[]
        for j_ in range(24): u=j_/23; fr=max(0,abs(u-.5)*2-.88)/.12*(1 if a1-a0<6 else 0); P2.append(HU(max(.02,min(.985,v0+dv*(u-.5)*2)),a0+(a1-a0)*u,.012*S(i*3.1)+.06*fr*S(i*7.)+.004)+V((0,0,-.07*fr*abs(S(i*5.)))))
        _ro(n,P2,lambda t:FD*(.35+.65*S(min(1,t*.96+.02)*math.pi)**.4),mi(hx('#fff6e0'),hx('#e2bd84'),RS.random()**1.5),5)
    b=_fe(n,'halb%d'%te); b.parent=e0; b.matrix_parent_inverse=T_(ANG[te]).inverted(); HALB.append(b)
# ---------- Im Kokon: die Kamera fährt durch die Seide hinein. Von innen ist er groß gebaut: Decke und Wände aus Fäden, das Licht scheint von außen durch
T_IN,T_ENT=29.64,29.86   # ab T_IN drinnen, bis T_ENT liegt die Larve da (hier steht der Film für die Wahl)
def HI(v,q,d=0):   # v von links nach rechts, q rundum. Unten eine flache Mulde, in der sie liegt
    r_=S(min(1,max(0,v))*math.pi)**.55*(1+.07*noise.noise(V((C(q)*1.4,S(q)*1.4,v*3+2))))-d; z=S(q); return KM+V((-2.75+5.5*v,C(q)*r_*2.55,(z*1.95 if z>0 else z*.40)*r_+.12))
INN=[]; _g=stoff('innenlicht',.8,0,.2,bump=0,fleck=0); _k=_g.node_tree.nodes; _e=_k.new('ShaderNodeEmission'); _c=_k.new('ShaderNodeVertexColor'); _c.layer_name='c'; _g.node_tree.links.new(_c.outputs[0],_e.inputs[0]); _e.inputs[1].default_value=1; _g.node_tree.links.new(_e.outputs[0],_k['Material Output'].inputs[0])
def _iw():
    n=Netz(_g); A,B=90,96; ix={}
    for a in range(A+1):
        for b in range(B+1):
            q=b/B*TAU; v=a/A; p_=HI(v,q,-.05); h=max(0,1-abs(v-.52)*1.75)*(.5+.5*max(0,C(q-math.pi*.62)))+.30*noise.noise(p_*1.1); ix[a,b]=_pt(n,p_,mi(hx('#4a1e0a'),hx('#f0a848'),max(0,min(1,h*.95+.08))))
    for a in range(A):
        for b in range(B):
            if C((b+.5)/B*TAU)>-.55: n.f.append((ix[a,b],ix[a,b+1],ix[a+1,b+1],ix[a+1,b]))
    INN.append(_fe(n,'innenwand'))
_iw()
_n=Netz(sm)
for i in range(1700):
    q0=RS.uniform(0,TAU); v0=RS.uniform(.0,1); dv=RS.uniform(-.28,.28); L_=RS.uniform(.5,2.6)*RS.choice((-1,1)); w_=RS.uniform(0,6); tf=RS.random()**2*.16; dk=.0032+.0062*RS.random()**2.4; qf=min(C(q0),C(q0+L_*.5),C(q0+L_))<-.3; tf=0 if qf else tf*.45
    _ro(_n,[HI(max(.01,min(.99,v0+dv*j_/20+.02*S(j_*.6+w_))),q0+L_*j_/20,tf+.012*S(i*3.1+j_*.5)) for j_ in range(21)],lambda t:dk*(.3+.7*S(min(1,t*.96+.02)*math.pi)**.4),mi(hx('#fff4dc'),hx('#e3b273'),RS.random()),5) if not qf or i%3==0 else None
for i in range(26):   # lose Fäden quer durch den Raum, hinter ihr
    a=HI(RS.uniform(.08,.92),RS.uniform(.6,1.2)); b=HI(RS.uniform(.08,.92),RS.uniform(.0,.35)); _ro(_n,[a.lerp(b,j_/12)+V((0,0,-.10*S(j_/12*math.pi))) for j_ in range(13)],lambda t:.0045,hx('#f2d8a4'),5)
INN.append(_fe(_n,'innenfaeden'))
def inlage(t):   # die Larve ruht in der Mulde, atmet und hebt neugierig den Kopf
    g=1.30; h=.055*S(t*9)+.03*S(t*21); K_=KM+V((.80,-.20,.17+h)); f=V((.80,-.66,.16+h*.8)).normalized(); q=f.to_track_quat('X','Z'); E_=KM+V((-.86,.10,.0)); c2=K_-f*.62*g; c1=E_+V((.62,.16,.05)); A=[]
    for i in range(NL+1): u=i/NL; w=1-u; A.append(K_*w**3+c2*3*w*w*u+c1*3*w*u*u+E_*u**3)
    A[1]=A[1].lerp(K_-f*.11*g,.6); return A,g,K_,q
# ---------- Puppe im Gespinst: blass, Beine und Fühler frei angelegt. Zuerst werden die Augen dunkel, dann der Leib
pw=stoff('puppe',.30,.75,.5,bump=.10,bs=20,fleck=.05); pa=stoff('puppenauge',.12,0,.9,bump=0,fleck=0); PG=1.0; PO=V((KOK.x+.02,KOK.y,0)); PUP=[]; PF=hx('#f8ecd0')
MA,MB=150,44; KOE=gitter('puppe',pw,MA,MB,PF); PU=np.linspace(0,1,MA); PB=np.arange(MB)/MB*TAU; PUP.append(KOE)
def wulst(u,m,b,h): return h*np.sqrt(np.clip(1-((u-m)/b)**2,0,1))
WL=lambda u:(.115+.115*np.sin(np.clip(u*1.02+.03,0,1)*math.pi*.80)**1.1)*np.sqrt(np.clip(u/.03,0,1))*np.sqrt(np.clip((1-u)/.085,0,1))
WA=lambda u:np.maximum.reduce([wulst(u,.115,.115,.178),wulst(u,.345,.135,.150),wulst(u,.475,.05,.080),wulst(u,.515,.03,.095),wulst(u,.76,.245,.225),.030*np.sqrt(np.clip((1-u)/.05,0,1))*np.sqrt(np.clip(u/.03,0,1))])
sanft=lambda a,b,x:(lambda q:q*q*(3-2*q))(max(0,min(1,(x-a)/(b-a))))
PL=1.62; BB_=np.array([[noise.noise(V((u*6,C(q)*1.2,S(q)*1.2+8))) for q in PB] for u in PU],np.float32)
def achse(u,w):   # Längsachse, aufrecht: Kopf oben, der Bauch zeigt nach -x. Die Larve liegt leicht gekrümmt, die Puppe gestreckt mit gebeugtem Kopf
    k=1-sanft(.12,.55,w); kp=sanft(.25,.65,w); z=1.90-PL*u; return KOK.x+.02-.16*k*np.cos((u-.5)*2.6)*1.0+.10*k-.075*kp*np.exp(-(u/.13)**2),z
def koerper(w,t):
    f=sanft(.14,.62,w); ein=sanft(.05,.25,w)*(1-sanft(.45,.8,w)); R1=WL(PU)*(1-.17*np.abs(np.cos(math.pi*(13*PU+.12*np.sin(PU*9))))**9*(1-f)); R2=WA(PU); gl=(1-.05*np.maximum(0,np.cos((PU-.52)*TAU*9.5))**10*(PU>.55)); R=(R1*(1-f)+R2*gl*f)*(1-.04*ein)
    ax,z=achse(PU,w); c_,s_=np.cos(PB)[None,:],np.sin(PB)[None,:]; Q=R[:,None]*(1+.07*(1-f)*BB_+.012*np.sin(t*5+PU*7)[:,None]); kopf=np.exp(-((PU-.115)/.10)**2)*f; X=np.empty((MA,MB,3)); X[...,0]=ax[:,None]+Q*c_*(1-.10*kopf[:,None]); X[...,1]=KOK.y+Q*s_*(1+.08*kopf[:,None]); X[...,2]=z[:,None]; return X,R
KRn=np.array(KRQ); KMn=np.array(KM)-KRn@np.array((KOK.x,KOK.y,KH*.5))
def lgn(X): return X@KRn.T+KMn
GL=[]   # Beine, Fühler, Kiefer: Knospen, die aus dem Körper herauswachsen und sich an den Bauch legen
def glied(P,r0,r1,ab,bis,nm='puppe'): b=gitter(nm,pw,26,10,PF); GL.append((b,np.array(P,float),r0,r1,ab,bis)); PUP.append(b)
for e in(-1,1):
    for k_,(u0) in enumerate((.285,.355,.415)):
        z0=1.90-PL*u0; glied([(-.09,e*.09,z0),(-.17,e*(.19+.012*k_),z0+.01),(-.225,e*(.20+.012*k_),z0+.13-.03*k_),(-.262,e*(.150+.012*k_),z0+.05-.05*k_),(-.262,e*(.112-.018*k_),z0-.16-.05*k_),(-.255,e*(.075-.018*k_),z0-.40-.07*k_),(-.235,e*(.045-.009*k_),z0-.60-.09*k_)],.034,.014,.24+.03*k_,.66+.03*k_)
    glied([(-.20,e*.055,1.80),(-.232,e*.125,1.80),(-.205,e*.195,1.71),(-.190,e*.212,1.55),(-.215,e*.200,1.38),(-.235,e*.180,1.22)],.022,.017,.30,.70)
    glied([(-.20,e*.060,1.60),(-.275,e*.062,1.55),(-.290,e*.020,1.50)],.036,.012,.36,.68)
AUG=[]
for e in(-1,1): n=Netz(pa); _ku(n,(0,0,0),(1,.80,1.25),hx('#ffffff'),0,2,20); b=_fe(n,'puppenauge'); AUG.append((b,e)); PUP.append(b)
def spline(P,m):
    k=np.linspace(0,len(P)-1,m); a=np.clip(k.astype(int),0,len(P)-2); f=(k-a)[:,None]; g0=lambda n_:P[np.clip(n_,0,len(P)-1)]; p0,p1,p2,p3=g0(a-1),g0(a),g0(a+1),g0(a+2); return .5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f**3)
def larve_als_schlauch():   # die gerade gesetzte Larvenhaut, auf das Gitter der Puppe umgerechnet: so beginnt die Verwandlung genau in ihrer Gestalt
    X=np.empty(MU*MQ*3,np.float32); LB.data.vertices.foreach_get('co',X); X=X.reshape(MU,MQ,3).astype(float); F=np.empty(MU*MQ*4,np.float32); LB.data.color_attributes['c'].data.foreach_get('color',F); F=F.reshape(MU,MQ,4)[...,:3].astype(float)
    L=X.mean(1); n1=lambda a:a/np.maximum(1e-6,np.linalg.norm(a,axis=-1,keepdims=True)); N_=n1(X[:,0]-X[:,MQ//2]); B_=X[:,8]-X[:,23]; B_=n1(B_-N_*(B_*N_).sum(1,keepdims=True)); d=np.cos(PB)[:,None]*KRn[:,0]+np.sin(PB)[:,None]*KRn[:,1]
    k=PU*(MU-1); a=np.clip(k.astype(int),0,MU-2); f=(k-a)[:,None]; Y=np.empty((MA,MB,3)); D=np.empty((MA,MB,3)); O=np.arange(MB)
    def ring(i):
        q=(np.arctan2(d@B_[i].T,d@N_[i].T).T%TAU)/TAU*MQ; j=q.astype(int)%MQ; h=(q-q.astype(int))[...,None]; ii=i[:,None]; return X[ii,j]*(1-h)+X[ii,(j+1)%MQ]*h,F[ii,j]*(1-h)+F[ii,(j+1)%MQ]*h
    (Xa,Fa),(Xb,Fb)=ring(a),ring(a+1); g=f[...,None]; Y=Xa*(1-g)+Xb*g; D=Fa*(1-g)+Fb*g; m=(L[a]*(1-f)+L[a+1]*f)[:,None,:]; kap=np.sqrt(1-(1-np.clip(PU/.075,0,1))**2)[:,None,None]; return m+(Y-m)*kap,D
KOPF_WEG=lambda t:sanft(.0,.11,(t-T_ENT-.02)/1.42)   # 0 bis 1: die Larve zieht den Kopf in die alte Haut
RZ=WA(PU); AZ,_z=achse(PU,1.)
def am_koerper(P,w,R):   # Knospen sitzen immer auf der Haut, auch solange der Kopf noch schmal ist
    P=np.array(P,float); u=np.clip((1.90-P[:,2])/PL,0,1); u=np.full_like(u,u[0]); aw,_z=achse(u,w); q=np.interp(u,PU,R)/np.maximum(.02,np.interp(u,PU,RZ)); Q=P.copy(); Q[:,0]=aw-KOK.x+(P[:,0]-(np.interp(u,PU,AZ)-KOK.x))*q; Q[:,1]=P[:,1]*q; return Q
WUNSCH=dict(mutter=('#b4543c','#f0a890'),graeber=('#7a5636','#b08a5c'),sammler=('#a8621c','#ffb52e'))[OPT.get('art','mutter')]
def entwickeln(w,t):
    X,R=koerper(w,t); X[:,:,0]+=.006*S(t*5); W=lgn(X); W[...,2]=np.maximum(W[...,2],.03); alt=1-sanft(.03,.24,w); LX,LF=larve_als_schlauch() if alt>0 else (W,0); W=W*(1-alt)+LX*alt; KOE.data.vertices.foreach_set('co',W.astype(np.float32).ravel())
    reif=sanft(.72,1,w); A0=np.array(hx('#f3d6a2'))*(1-sanft(.1,.5,w))+np.array(hx('#fbf3df'))*sanft(.1,.5,w); Z1,Z2=(np.array(hx(q)) for q in WUNSCH); zi=np.where(PU>.53,1,0)[:,None]*(.35+.65*np.abs(np.sin((PU-.52)*TAU*4.75)))[:,None]; ziel=Z1*(1-zi)+Z2*zi; vor=np.clip(reif*1.9-PU*.9,0,1)[:,None]; col=np.ones((MA,MB,4),np.float32); col[...,:3]=(A0*(1-vor)+ziel*vor)[:,None,:]*(1-alt)+LF*alt; KOE.data.color_attributes['c'].data.foreach_set('color',col.ravel()); KOE.data.update()
    for b,P,r0,r1,ab,bis in GL:
        g=sanft(ab,bis,w); b.hide_render=g<.02
        if g<.02: continue
        L=spline(am_koerper(P,w,R),60); m=max(2,int(2+57*g)); L=L[:m+1]; L=np.stack([np.interp(np.linspace(0,1,26),np.linspace(0,1,len(L)),L[:,a]) for a in range(3)],1); L[:,0]+=KOK.x+.006*S(t*5); L[:,1]+=KOK.y; T=np.gradient(L,axis=0); T/=np.maximum(1e-6,np.linalg.norm(T,axis=1))[:,None]; N1=np.cross(T,np.array((1,.2,.1))); N1/=np.maximum(1e-6,np.linalg.norm(N1,axis=1))[:,None]; N2=np.cross(T,N1); u=np.linspace(0,1,26); rr=(r0+(r1-r0)*u)*(1.5-.5*g)*np.sqrt(np.clip((1-u)/.05+.02,0,1))*(1+.12*np.maximum(0,np.cos(u*TAU*3))**6); q=np.arange(10)/10*TAU; Y=L[:,None,:]+rr[:,None,None]*(np.cos(q)[None,:,None]*N1[:,None,:]+np.sin(q)[None,:,None]*N2[:,None,:]); Y=lgn(Y); Y[...,2]=np.maximum(Y[...,2],.02); b.data.vertices.foreach_set('co',Y.astype(np.float32).ravel()); c2=np.ones((260,4),np.float32); c2[:,:3]=A0*(1-reif)+Z1*reif; b.data.color_attributes['c'].data.foreach_set('color',c2.ravel()); b.data.update()
    ag=sanft(.38,.62,w); PAF.default_value=sanft(.60,.74,w)
    for b,e in AUG: b.hide_render=ag<.02; a_=am_koerper([(-.062,e*.158,1.725)],w,R)[0]; b.location=LG(V((KOK.x+a_[0]+.006*S(t*5),KOK.y+a_[1],a_[2]))); b.rotation_mode='QUATERNION'; b.rotation_quaternion=KRO; b.scale=(.046*ag+.001,)*3
def faerb(m,ziel,f):   # Grundfarbe des Stoffes wandert zu einem Ton
    nt_=m.node_tree; b_=nt_.nodes['Principled BSDF']; l=b_.inputs['Base Color'].links[0]; q=nt_.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; nt_.links.new(l.from_socket,q.inputs[6]); q.inputs[7].default_value=(*hx(ziel),1); q.inputs[0].default_value=f; nt_.links.new(q.outputs[2],b_.inputs['Base Color']); return q.inputs[0]
PAF=faerb(pa,'#140806',0)
def puppe(t):   # 29,5 bis 29,7 zu und dicht (hier steht der Film für die Wahl), danach durchscheinend
    da=T_ENT<=t<31.4
    if da: entwickeln((t-T_ENT-.02)/1.42,(t-29.7)*4)
    else: [setattr(b,'hide_render',True) for b in PUP]
    KOE.hide_render=not da
# ---------- junge Königin, klein und gewöhnlich
KIND=True; JK=figur('k_'+OPT.get('art','mutter'),True); KIND=False; JM=bpy.data.objects.new('jung',None); sc.collection.objects.link(JM); JM.scale=(.52,)*3; JM.location=(KOK.x,KOK.y,0)
for b in JK['kn'].values(): b.parent=JM
BLASS=[faerb(m,'#f2bd74',0) for m in {m for k_,b in JK['obj'] for m in b.data.materials} if not any(q in m.name.lower() for q in('aug','glanz','pup','iris','honig')) and m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links]; print('Stoffe jung',[m.name for m in {m for k_,b in JK['obj'] for m in b.data.materials}],flush=True)
def regie_j(t):   # liegt im Kokon nach rechts, dreht sich zum Loch, klettert über die Klappe heraus und wendet sich zur Mutter
    y=bahn([(0,.35),(33.35,.35),(33.75,-.10),(34.2,-1.9),(34.75,-3.7),(60,-3.9)],t)
    return dict(x=bahn([(0,-.35),(33.3,-.35),(33.8,.10),(34.3,.35),(34.8,.75),(60,.9)],t),y=y,z=bahn([(0,.45),(33.3,.45),(33.8,.55),(34.3,.10),(34.7,0),(60,0)],t),nick=bahn([(0,.1),(33.3,.05),(33.8,-.10),(34.1,.28),(34.6,.02),(60,0)],t),roll=.05*S(t*7),gier=bahn([(0,-.35),(33.2,-.45),(33.7,-1.25),(34.3,-1.15),(34.8,-.45),(60,-.4)],t),kopf=(bahn([(0,.3),(33.3,.2),(33.7,-.30),(34.2,.05),(34.7,-.1),(60,-.1)],t),bahn([(0,0),(33.6,-.2),(34.0,.35),(34.4,-.3),(34.8,.3),(60,.2)],t)),kief=bahn([(0,.1),(33.2,.8),(33.4,.1),(33.6,.7),(34.4,.2),(60,.3)],t),leib=(.08*S(t*4.2),.06*S(t*3.1)),hand={},fuhl=bahn([(0,-1.0),(33.4,-.9),(33.9,.3),(34.4,-.1),(60,.2)],t))
def stand(b_,o,g,k):   # wo ihr Leib steht, damit das Maul genau an der Bissstelle ist
    n_=b_['n']; gi=math.atan2(-n_.y,-n_.x); l=(b_['P']-o)/g; m_=JK['nacken'].x+(MUL.x-JK['nacken'].x)*k; return l.x-C(gi)*m_,l.y-S(gi)*m_,gi
def fress_regie(BI,o,g,her,k):   # zupacken, zerren, Stück reißt ab, kauen. her = woher sie kommt (Ort, Zeit)
    ST=[stand(b_,o,g,k) for b_ in BI]; kx_,ky_,kg_=[],[],[]
    if her: (x0,y0,ta,tb)=her; kx_+=[(ta,x0),(tb,ST[0][0]-.10*C(ST[0][2]))]; ky_+=[(ta,y0),(tb,ST[0][1]-.10*S(ST[0][2]))]; w0=math.atan2(ST[0][1]-y0,ST[0][0]-x0); kg_+=[(ta,w0),(tb-.7,w0),(tb,ST[0][2])]
    for b_,(x,y,gi) in zip(BI,ST):
        T_=b_['t']; c_,s_=C(gi),S(gi)
        for d_,v_ in((-.55,-.10),(-.22,-.20),(-.02,.0),(.10,.0),(.24,-.12),(.60,-.16),(.90,-.13)): kx_.append((T_+d_,x+c_*v_)); ky_.append((T_+d_,y+s_*v_))
        kg_+=[(T_-.5,gi),(T_+.55,gi)]
    kx_,ky_,kg_=sorted(kx_),sorted(ky_),sorted(kg_)
    def regie(t):
        ni,ki,ku,kd=0,.22,.0,0
        for b_ in BI:
            q=t-b_['t']
            if -.55<q<=.10: ku=bahn([(-.55,0),(-.24,-.30),(-.02,.0),(.10,.02)],q); ki=bahn([(-.55,.2),(-.18,1.0),(-.05,1.0),(.04,.08),(.10,.08)],q)
            elif .10<q<.45: ku=bahn([(.10,.02),(.24,-.34),(.45,-.22)],q)+.05*S(q*46); kd=.10*S(q*31); ki=.10
            elif .45<=q<1.15: ku=-.10+.05*S(q*19); ki=.12+.42*abs(S((q-.45)*15))*max(0,1-(q-.45)*.8)
        return dict(x=bahn(kx_,t),y=bahn(ky_,t),z=.015*S(t*5),nick=.04+.03*S(t*3.1),roll=.02*S(t*2.4)+kd*.4,gier=bahn(kg_,t),kopf=(ku,kd),kief=ki,leib=(.07*S(t*2.6),.05*S(t*1.9)),hand={},fuhl=.15+.25*S(t*5.3)*S(t*1.7))
    return regie
def regie_e(t):   # satt und größer: sie dreht sich von der leeren Hülle weg, richtet sich auf und schaut heraus
    q=t-T_ZU; return dict(x=bahn([(0,.0),(.5,.0),(2.0,.55),(60,.6)],q),y=bahn([(0,0),(.5,0),(2.0,-.25),(60,-.25)],q),z=bahn([(0,-.08),(1.4,.0),(2.6,.07),(60,.05)],q)+.010*S(t*2.4),nick=bahn([(0,.12),(1.2,.05),(2.6,-.16),(60,-.16)],q),roll=.02*S(t*2.1),gier=bahn([(0,.15),(.5,.1),(1.8,-.45),(60,-.48)],q),kopf=(bahn([(0,.32),(.6,.30),(1.5,.05),(2.6,-.28),(60,-.26)],q),bahn([(0,.2),(1.0,.1),(2.4,-.25),(60,-.2)],q)),kief=.12+(.35*abs(S(t*11)) if q<1.1 else .15),leib=(.07*S(t*2.2),.05*S(t*1.6)),hand={},fuhl=bahn([(0,-.2),(1.3,.1),(2.6,.38),(60,.3)],q)+.06*S(t*3.4))
def regie_l(t):   # tapsig zur Mutter, bleibt kurz stehen und wittert
    q=t-T_LAUF; h=bahn([(0,1),(1.0,1),(1.25,0),(1.6,0),(1.85,1),(60,1)],q)
    return dict(x=bahn([(-9,-1),(0,.55),(1.05,2.5),(1.75,2.6),(2.7,4.7),(60,5)],q),y=bahn([(-9,-3),(0,-3.55),(1.05,-4.1),(1.75,-4.1),(2.7,-3.6),(60,-3.5)],q),z=.05*abs(S(t*8.5))*h,nick=.03+.05*S(t*8.5)*h,roll=.09*S(t*8.5)*h,gier=bahn([(-9,-.5),(0,-.35),(1.0,-.05),(1.7,.02),(2.7,.35),(60,.35)],q),kopf=(bahn([(0,-.05),(1.0,0),(1.3,-.30),(1.65,-.30),(2.0,0),(60,0)],q),bahn([(0,.25),(.6,-.2),(1.2,.15),(1.7,.25),(60,.1)],q)),kief=.2+.15*S(t*4),leib=(.10*S(t*8.5+1),.09*S(t*4.2)),hand={},fuhl=bahn([(0,0),(1.2,.35),(1.7,.35),(2.1,0),(60,0)],q)+.10*S(t*11))
O1=V((KOK.x+.6,KOK.y,0)); O2=V((LSP.x+.9,LSP.y-1.6,0)); O3=V((LSP.x-.45,-1.75,0)); G0,G1,G2,G3=.29,.29,.42,.56
JS=[dict(a=31.4,b=T_LAUF,o=V((KM.x+.15,KM.y,0)),g=G0,r=regie_j,k=1.30),dict(a=T_LAUF,b=T_F1,o=V((KM.x+.15,KM.y,0)),g=G0,r=regie_l,k=1.30),dict(a=T_F1,b=T_F2,o=O1,g=G1,r=fress_regie(BC[:2],O1,G1,None,1.30),k=1.30),dict(a=T_F2,b=T_ZU,o=O2,g=G2,r=fress_regie(BC[2:],O2,G2,None,1.15),k=1.15),dict(a=T_ZU,b=99,o=O3,g=G3,r=regie_e,k=1.0)]
TEND=48.8
for e_ in JS:
    L_=Laeufer(JK,e_['r']); T1=min(e_['b'],TEND); Q_=[L_.schritt(e_['a']+i*DT,DT) for i in range(-60,int((T1-e_['a'])/DT)+3)][60:] if 0 else None
    Q_=[]
    for i in range(-60,int((T1-e_['a'])/DT)+3): Q_.append({k:v.copy() for k,v in L_.schritt(e_['a']+i*DT,DT).items() if k!='tuch'})
    e_['L']=Q_[60:]
def mix(A,B,f): a,b=A.decompose(),B.decompose(); a[1].normalize(); return a[0].lerp(b[0],f),a[1].slerp(b[1],f)
KOPFT=[k_ for k_ in JK['kn'] if k_ in('K','C','Kl','Kr')]
def jszene(t): return next((e for e in JS if t<e['b']),JS[-1])
def jlage(t,k_):
    e=jszene(t); L_=e['L']; q=max(0,min(len(L_)-2,(t-e['a'])/DT)); i=int(q)
    p_,q_=mix(L_[i][k_],L_[i+1][k_],q-i)
    if e['k']!=1 and k_ in KOPFT: pk,qk=mix(L_[i]['K'],L_[i+1]['K'],q-i); n_=pk+qk@JK['nacken']; p_=n_+(p_-n_)*e['k']
    return p_,q_
def mund_j(t): e=jszene(t); p_,q_=jlage(t,'K'); return e['o']+(p_+q_@MUL*e['k'])*e['g'],q_
for b_ in BC: m_,_q=mund_j(b_['t']+.04); print('BISS',b_['t'],'Maul daneben',round((m_-b_['P']).length,3),'Stelle',[round(c_,2) for c_ in b_['P']],'Maul',[round(c_,2) for c_ in m_],flush=True)
# ---------- Einstellungen: von..bis in Sekunden, Kamera
FA=sum((b_['P'] for b_ in BA),V((0,0,0)))/len(BA); FB=sum((b_['P'] for b_ in BB),V((0,0,0)))/len(BB)
EIN=[
 (0,2.6,[(0,(-2.4,-6.6,.6),(-3.4,.3,1.25),27),(2.6,(-.9,-6.2,.5),(-1.7,.3,1.2),27)],[(0,.10),(1.3,-.06),(2.6,.06)]),
 (2.6,5.2,[(0,(2.8,-5.0,2.0),(-1.0,.3,1.25),26),(.95,(2.6,-4.8,.42),(-.3,.3,.95),26),(2.6,(2.1,-4.2,.36),(-.1,.3,.95),28)],[(0,-.06),(.95,.16),(2.6,.08)]),
 (5.2,8.3,[(0,(1.7,-5.4,.5),(-.3,.3,1.1),28),(3.1,(-3.8,-5.4,.55),(-1.8,.2,.95),29)],[(0,.05),(3.1,-.05)]),
 (8.3,11.6,[(0,(-5.75,-2.35,.62),(-2.95,.35,.55),34),(1.5,(-5.55,-2.05,.55),(-3.20,.36,.44),42),(3.3,(-5.6,-2.75,.50),(-3.55,.15,.34),36)],[(0,-.04),(3.3,.05)]),
 (11.6,17.0,[(0,(3.0,-4.6,.6),(.3,-.1,.85),30),(2.2,(2.8,-3.9,.42),(.5,-.2,.75),32),(5.4,(2.6,-3.5,.36),(.6,-.2,.66),34)],[(0,.04),(5.4,-.05)]),
 (17.0,21.1,[(0,FA+V((.95,-3.3,.42)),FA+V((-.30,-.12,.02)),46),(1.6,FA+V((.55,-3.1,.22)),FA+V((-.30,-.14,.03)),54),(4.1,FA+V((-.35,-3.2,.30)),FA+V((-.28,-.12,.04)),56)],[(0,.03),(4.1,-.03)]),
 (21.1,24.9,[(0,FB+V((1.3,-4.0,.95)),FB+V((-.05,-.1,.10)),42),(3.8,FB+V((.5,-3.9,.55)),FB+V((-.20,-.1,.08)),48)],[(0,-.03),(3.8,.03)]),
 (24.9,27.3,[(0,KOK+V((1.5,-3.3,.55)),KOK+V((0,0,.66)),40),(2.4,KOK+V((.7,-3.4,.42)),KOK+V((0,0,.74)),46)],[(0,.03),(2.4,-.02)]),
 (27.3,29.5,[(0,KOK+V((-.5,-3.9,1.2)),KOK+V((0,0,.98)),40),(2.2,KOK+V((.3,-3.8,.95)),KOK+V((0,0,1.08)),43)],[(0,-.03),(2.2,.03)]),
 (29.5,T_IN,[(0,KM+V((-.5,-4.6,1.1)),KM+V((0,0,.12)),38),(.05,KM+V((-.35,-3.4,.75)),KM+V((0,0,.06)),38),(.10,KM+V((-.05,-1.5,.25)),KM+V((.05,0,.03)),36),(.14,KM+V((.08,-.66,.05)),KM+V((.08,0,.02)),34)],[(0,.0),(.14,.05)]),
 (T_IN,31.4,[(0,KM+V((.10,-3.05,.36)),KM+V((.06,0,.36)),30),(.05,KM+V((.02,-2.34,.50)),KM+V((.0,0,.42)),22),(.10,KM+V((.0,-2.12,.50)),KM+V((.0,0,.42)),20.5),(T_ENT-T_IN,KM+V((.0,-2.12,.50)),KM+V((.0,0,.42)),20.5),(.55,KM+V((-.15,-2.2,.55)),KM+V((0,0,.10)),30),(1.76,KM+V((.40,-2.0,.45)),KM+V((.08,0,.02)),32)],[(0,.05),(.05,0),(1.76,0)]),
 (31.4,34.6,[(0,(KM.x+.9,-5.4,.62),(KM.x+.35,-1.3,.52),38),(1.9,(KM.x+.7,-5.0,.50),(KM.x+.25,-1.4,.44),40),(3.2,(KM.x+.9,-5.1,.42),(KM.x+.35,-1.6,.36),40)],[(0,-.03),(3.2,.03)]),
 (T_LAUF,T_F1,[(0,(KM.x+1.4,-4.9,.34),(KM.x+.55,-2.0,.28),40),(1.3,(KM.x+1.9,-4.7,.26),(KM.x+1.05,-2.0,.28),42),(2.4,(KM.x+2.1,-4.8,.30),(KM.x+1.45,-1.8,.32),40)],[(0,.03),(2.4,-.02)]),
 (T_F1,T_F2,[(0,BC[0]['P']+V((.35,-2.5,.24)),BC[0]['P']+V((-.24,-.0,.03)),38),(1.8,BC[0]['P']+V((.10,-2.15,.18)),BC[0]['P']+V((-.18,-.0,.03)),42),(3.6,BC[1]['P']+V((-.02,-2.3,.20)),BC[1]['P']+V((-.18,.0,.03)),44)],[(0,-.03),(3.6,.04)]),
 (T_F2,T_ZU,[(0,BC[2]['P']+V((-1.2,-3.0,.32)),BC[2]['P']+V((.32,-.20,.02)),36),(3.6,BC[2]['P']+V((-.55,-3.0,.26)),BC[2]['P']+V((.24,-.25,.02)),40)],[(0,-.05),(3.6,.03)]),
 (T_ZU,TEND,[(0,O3+V((1.3,-3.6,.40)),O3+V((.15,.1,.55)),32),(2.2,O3+V((1.0,-3.1,.32)),O3+V((.35,0,.60)),33),(4.6,O3+V((.95,-2.7,.36)),O3+V((.50,0,.66)),36)],[(0,.05),(4.6,0)])]
ENDE=EIN[-1][1]
# Flug in den Kokon: erst im Bogen tief um ihn herum und immer schneller, dann durch einen Tunnel aus Seide, dicht vor ihr Gesicht und zurück in die Totale
FL_A,FL_B=3.2,2.89   # Sekunden im Film: außen, innen. Zusammen 90 Bilder länger als die alte Fahrt, danach bleibt alles gleich
def fluss(L,x):   # weiche Kurve durch alle Punkte, ohne an ihnen stehen zu bleiben
    if x<=L[0][0]: return np.array(L[0][1:],float)
    if x>=L[-1][0]: return np.array(L[-1][1:],float)
    k=next(i for i in range(len(L)-1) if x<=L[i+1][0]); P=lambda i:np.array(L[i][1:],float); T=lambda i:L[i][0]
    def m(i): return np.zeros(len(L[0])-1) if i in(0,len(L)-1) else (P(i+1)-P(i-1))/(T(i+1)-T(i-1))
    h=T(k+1)-T(k); q=(x-T(k))/h; m0=(P(1)-P(0))/(T(1)-T(0)) if k==0 else m(k); m1=m(k+1)
    return (2*q**3-3*q*q+1)*P(k)+(q**3-2*q*q+q)*h*m0+(3*q*q-2*q**3)*P(k+1)+(q**3-q*q)*h*m1
# Zeit, Winkel (0 = von vorn), Abstand, Höhe, Blick x, Blick z, Brennweite, Neigung
FLA=[(0,66,4.4,1.55,.0,.10,30,.10),(.9,36,3.5,.80,.0,.08,28,.02),(1.7,2,2.6,.02,.0,.10,25,-.10),(2.3,-20,2.1,-.16,.06,.10,23,-.20),(2.75,-20,1.65,.02,.08,.06,21,-.10),(3.0,-9,1.15,.05,.08,.03,18,.10),(3.2,0,.80,.02,.06,.0,15,.32)]
# Zeit, Ort x y z, Blick x y z, Brennweite, Neigung
FLB=[(0,.0,-8.6,.30,.05,-6.0,.32,15,.32),(.45,.12,-6.4,.40,.25,-4.0,.26,15,.58),(.85,.55,-4.2,.32,.85,-1.6,.22,17,.34),(1.15,1.20,-2.35,.24,.92,-.4,.20,20,.10),(1.60,1.32,-1.02,.23,.74,-.22,.20,23,-.05),(2.0,1.02,-1.40,.32,.58,-.10,.26,22,-.06),(2.45,.26,-1.94,.46,.14,.0,.40,21,-.01),(2.89,.0,-2.12,.50,.0,.0,.42,20.5,0)]
def flug(t):
    if t<T_IN:
        a,r_,h,bx,bz,br,ro=fluss(FLA,(t-29.5)/(T_IN-29.5)*FL_A); a=math.radians(a); p=KM+V((bx+S(a)*r_,-C(a)*r_,h)); z=KM+V((bx,0,bz))
    else: q=fluss(FLB,(t-T_IN)/(T_ENT-T_IN)*FL_B); p=KM+V(q[:3]); z=KM+V(q[3:6]); br,ro=q[6:]
    return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),float(ro)),float(br),(z-p).length
TUN=[]; _z=__import__('random').Random(77); TM=lambda y:fluss([(k_[2],k_[1],k_[3]) for k_ in FLB[:4]],y); TW=lambda y:.80+.42*sanft(-3.6,-2.1,y)+2.6*sanft(-2.35,-.6,y); TX=lambda y:1-sanft(-2.35,-.6,y)   # Mitte und Weite des Tunnels
_n=Netz(_g); _x={}
for a in range(69):   # Wand aus Seide: vorn dunkel, zur Kammer hin hell, hinter der Kammer geschlossen
    for b in range(49):
        q=b/48*TAU; y=-9.2+7.05*a/44 if a<=44 else -2.15+5.2*min(1,(a-44)/16)+.3*max(0,a-60)/8; m_=TM(y); w_=TW(y)*(1+.10*noise.noise(V((C(q)*2,S(q)*2,y*1.3))))*min(1,(68.01-a)/8); h=max(0,min(1,.06+.62*sanft(-8.8,-2.6,y)-.22*sanft(-1.6,.6,y)+.55*noise.noise(V((C(q)*4,S(q)*4,y*.9))))); _x[a,b]=_pt(_n,KM+V((m_[0]*TX(y)+C(q)*w_*1.12,y,m_[1]+S(q)*w_*.82)),mi(hx('#3a1608'),hx('#e79c40'),h))
_n.f+=[(_x[a,b],_x[a,b+1],_x[a+1,b+1],_x[a+1,b]) for a in range(68) for b in range(48)]; TUN.append(_fe(_n,'tunnelwand'))
_n=Netz(sm)
for i in range(2300):   # Fäden rundum, die sich leicht drehen und sich nach vorn öffnen
    q0=_z.uniform(0,TAU); L_=_z.uniform(.6,2.2); y0=_z.uniform(-9.2,-2.05-L_) if i<1500 else _z.uniform(-2.9,-.5); dr=_z.uniform(-1.1,1.1); f0=_z.choice((.97,.94,.90,.82,.66)) if i%7 and i<1500 else _z.uniform(.36,.6) if i<1500 else _z.uniform(.93,.98); dk=(.0035+.009*_z.random()**2.4)*(1 if f0>.62 else .7); P_=[]
    for j_ in range(15):
        u=j_/14; y=y0+L_*u; q=q0+dr*u; m_=TM(y); r_=TW(y)*(f0+.02*S(i*1.7+u*4)); P_.append(KM+V((m_[0]*TX(y)+C(q)*r_*1.12,y,m_[1]+S(q)*r_*.82)))
    _ro(_n,P_,lambda t_,d_=dk:d_*(.3+.7*S(min(1,t_*.96+.02)*math.pi)**.4),mi(hx('#ffeccb'),hx('#d9954f'),_z.random()),5)
TUN.append(_fe(_n,'seidentunnel')); [setattr(b,q_,False) for b in TUN for q_ in('visible_shadow','visible_diffuse','visible_glossy')]
DEHN=[(0,8.3,1),(8.3,11.6,1.75),(11.6,29.5,1),(29.5,T_IN,FL_A/(T_IN-29.5)),(T_IN,T_ENT,FL_B/(T_ENT-T_IN)),(T_ENT,31.4,6.5),(31.4,ENDE,1)]; FILM=sum((b_-a_)*k_ for a_,b_,k_ in DEHN)
def tz(f):   # Filmzeit -> Szenenzeit
    for a_,b_,k_ in DEHN:
        if f<(b_-a_)*k_-1e-9: return a_+f/k_
        f-=(b_-a_)*k_
    return ENDE-1e-4
def kamera(t):
    if 29.5<=t<T_ENT: return flug(t)
    e=next((e for e in EIN if t<e[1]),EIN[-1]); s=t-e[0]; K_=e[2]; w=sum(a*math.exp(-(t-z)*7) for z,a in((3.55,.10),(32.6,.03),(33.2,.04)) if t>=z); p=bahn([(a[0],a[1]) for a in K_],s)+V((.012*S(t*2.1)+w*S(t*61),0,.012*S(t*2.7)+w*S(t*73))); z=bahn([(a[0],a[2]) for a in K_],s); return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),bahn(e[3],s)),bahn([(a[0],a[3]) for a in K_],s),(z-p).length
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=80; c.dof.use_dof=True; c.dof.aperture_fstop=1.4
# ---------- Licht
def leuchte(art,p,ziel,e,cc,g):
    l=bpy.data.lights.new('l',art); l.energy=e; l.color=hx(cc); q=bpy.data.objects.new('l',l); q.location=p; sc.collection.objects.link(q)
    if art=='AREA': l.size=g
    else: l.shadow_soft_size=g
    if ziel is not None: q.rotation_euler=(V(ziel)-V(p)).to_track_quat('-Z','Y').to_euler()
    return q
leuchte('AREA',(-5,-5.5,3.9),(-1.4,0,.6),230,'#ffd2a0',2.4); leuchte('AREA',(3.6,2.0,3.6),(-1,0,.6),230,'#7a9cff',1.6); leuchte('AREA',(-6.0,1.9,3.3),(-2,0,.6),120,'#ff9a5a',1.2); GLL=leuchte('POINT',(0,-.9,.8),None,60,'#ff7a2a',.4); LAL=leuchte('POINT',(0,0,1),None,0,'#ffca7a',.25); KOL=leuchte('POINT',(KOK.x,KOK.y,.9),None,0,'#ffb04a',.2); FRL=leuchte('POINT',(0,0,2),None,0,'#ffd8b0',.35)
TUN.append(leuchte('POINT',KM+V((.5,-3.4,.7)),KM,1,'#ffc27a',.25))
INL=[leuchte('AREA',KM+V((-.7,-2.0,1.35)),KM+V((.1,0,0)),46,'#ffe6c0',.8),leuchte('AREA',KM+V((1.9,.9,1.3)),KM,20,'#ffa860',1.2),leuchte('AREA',KM+V((-1.7,1.1,1.0)),KM,18,'#ffc880',1.2),leuchte('AREA',KM+V((.2,-4.4,1.4)),KM+V((0,-2.4,.4)),90,'#ffd090',1.6)]
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*hx('#5a4036'),1); w.node_tree.nodes['Background'].inputs[1].default_value=.28
_n=w.node_tree.nodes; _l=w.node_tree.links; _p=_n.new('ShaderNodeLightPath'); _b=_n.new('ShaderNodeBackground'); _b.inputs[0].default_value=(*hx('#1c0f08'),1); _b.inputs[1].default_value=1; _m=_n.new('ShaderNodeMixShader'); _l.new(_p.outputs['Is Camera Ray'],_m.inputs[0]); _l.new(_n['Background'].outputs[0],_m.inputs[1]); _l.new(_b.outputs[0],_m.inputs[2]); _l.new(_m.outputs[0],_n['World Output'].inputs[0])   # Lücken der Höhle sind dunkel statt grau
# ---------- Krümel: Staub beim Sturz, Bröckchen beim Fressen, Fetzen beim Aufreißen
TE=[]; mats={a:Netz(glueh(stoff('t'+a,.7,0,bump=0,fleck=0),c_,e_)) for a,c_,e_ in(('erde','#5a3820',0),('panzer','#4a1a10',0),('glut','#ff8a2a',10),('seide','#f0d8a8',0))}
ME={}
for a,n in mats.items(): _ku(n,(0,0,0),1,hx(dict(erde='#7a5030',panzer='#5a2014',glut='#ff8a2a',seide='#f6e2b8')[a]),.3,2,8); q=_fe(n,'t_'+a); q.hide_render=True; ME[a]=q.data
def teil_neu(t,p,v,l,g,a,sw=9): q=bpy.data.objects.new('t',ME[a]); sc.collection.objects.link(q); q.visible_shadow=False; TE.append((q,t,V(p),V(v),l,g,sw))
for i in range(90): a=RS.uniform(0,TAU); teil_neu(3.52+RS.random()*.06,(-.6+C(a)*1.0,.3+S(a)*.7,.06),(C(a)*RS.uniform(.5,2),S(a)*RS.uniform(.5,1.6)-.4,RS.uniform(.4,2.0)),RS.uniform(.5,1.1),RS.uniform(.01,.045),'erde')
for i in range(70): teil_neu(RS.uniform(3.6,5.0),(RS.uniform(-3,1.5),RS.uniform(-.8,1.4),3.6),(0,0,0),1.2,RS.uniform(.008,.035),'erde',5)
for i in range(26): teil_neu(RS.uniform(3.6,13.5),(RS.uniform(-.6,.6),-.3,RS.uniform(.5,.9)),(RS.uniform(-.2,.2),RS.uniform(-.4,0),RS.uniform(.2,.9)),1.2,RS.uniform(.008,.016),'glut',.6)
for b_ in BISSE:
    for i in range(16): teil_neu(b_['t']+.14+RS.random()*.2,b_['P']+V((RS.uniform(-.1,.1),-.03,RS.uniform(-.1,.1))),b_['n']*RS.uniform(.3,1.5)+V((RS.uniform(-.6,.6),RS.uniform(-.5,.2),RS.uniform(.2,1.5))),RS.uniform(.9,2.4),RS.uniform(.009,.030),'panzer')
    for i in range(14): t_=b_['t']+RS.uniform(.45,.95); m_,q=maul(t_,1.05 if t_<SCHNITT else 1.55); teil_neu(t_,m_,(RS.uniform(-.3,.3),RS.uniform(-.4,.1),RS.uniform(-.1,.5)),RS.uniform(.9,2.2),RS.uniform(.007,.020),'panzer')
for i in range(60): a=RS.uniform(0,TAU); teil_neu(33.15+RS.random()*.15,(KOK.x+C(a)*.3,KOK.y+S(a)*.3-.1,RS.uniform(.3,1.5)),(C(a)*RS.uniform(.4,1.6),S(a)*RS.uniform(.3,1.2)-.5,RS.uniform(.2,1.5)),2.2,RS.uniform(.012,.035),'seide',3.2)
def teil_setzen(t):
    for q,tz,p,v,l,g,sw in TE:
        s=t-tz
        if s<0 or s>l+.4: q.scale=(0,0,0); continue
        a=p+v*((1-math.exp(-.7*s))/.7)+V((0,0,-sw*.5*s*s)); a.z=max(g*.5,a.z); r=g*min(1,(l+.4-s)/.4); q.location=a; q.scale=(r*1.2,r,r*.8)
# ---------- Zeitleiste
N=int(FILM*FPS); LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(int(OPT.get('von',0)),min(N,int(OPT.get('bis',99999))),int(OPT.get('schritt',1)))); spur={}
def merk(b,f,p,q):
    l=spur.setdefault(b,[[],[],[]]); q=-q if l[2] and q.dot(l[2][-1])<0 else q; l[0].append(f); l[1].append(p); l[2].append(q)
def larve_stand(t):
    if 8.3<=t<11.6: return geburt_lage(t)
    if 17.0<=t<24.9: return fress_lage(t)
    if T_IN<=t<31.4: return inlage(t)
    if t>=24.9: return spinn_lage(t)
    W,g=larve_glieder(t); return W,g,W[0],(W[0]-W[1]).to_track_quat('X','Z')
def lagen(t):
    A,B,f=kx(t); L=[(b,*mix(A[k_],B[k_],f)) for k_,b in KA['kn'].items()]; L+=[(b,*jlage(t,k_)) for k_,b in JK['kn'].items()]
    W,g,K_,kq=larve_stand(t); kw=KOPF_WEG(t) if t>=T_ENT else 0; K_=K_-kq@V((.34*kw*g,0,0)); g*=1-.35*kw; L.append((LKO,K_,kq)); au=kiefer(t)
    for b,e in KIL: L.append((b,K_+kq@(V((.095,e*.062,-.040))*g),kq@Rz(e*(.10+.62*au)).to_quaternion()))
    for (a_,_f),b_ in zip(STK,ALLE):
        if b_['t']>30:
            u=min(1,max(0,(t-b_['t']-.11)/.05)); m_,mq=mund_j(t); m0,q0=mund_j(b_['t']+.11); dq=mq@q0.inverted() if u>0 else Quaternion(); L.append((a_,b_['P'].lerp(m_+dq@(b_['P']-m0),u),dq)); continue
        u=min(1,max(0,(t-b_['t']-.13)/.05)); m_,mq=maul(t,1.05 if t<SCHNITT else 1.55) if b_['t']-.2<t<b_['t']+1.0 and (t<SCHNITT)==(b_['t']<SCHNITT) else (b_['P'],Quaternion()); m0,q0=maul(b_['t']+.13,1.05 if b_['t']<SCHNITT else 1.55); dq=mq@q0.inverted() if u>0 else Quaternion(); L.append((a_,b_['P'].lerp(m_+dq@(b_['P']-m0),u),dq))
    a=bahn([(0,0),(32.5,0),(32.7,.06),(32.9,.05),(33.15,.22),(33.35,.18),(33.62,1.35),(33.88,2.42),(34.02,2.26),(34.16,2.36),(60,2.35)],t); ne=bahn([(0,0),(32.6,0),(33.4,.05),(34.0,-.13),(34.6,-.10),(60,-.10)],t); z=.012*S(t*37)*(1 if 31.8<t<33.1 else 0)
    ac_=KRQ@V((-RI.y,RI.x,0)); L.append((SCH[0][1],ANG[0],Matrix.Rotation(ne+z,4,ac_).to_quaternion())); L.append((SCH[1][1],ANG[1],(Matrix.Rotation(a+z,4,V((1,0,0)))).to_quaternion()))
    return L
for e in(SCH[0][1],SCH[1][1]): e.rotation_mode='QUATERNION'
for i in LISTE:
    f=5+i*3; sc_=next(e for e in EIN if tz(i/FPS)<e[1] or e is EIN[-1])
    for h in(-1,0,1):
        t=max(sc_[0],min(sc_[1]-1e-4,tz((i+h*.5)/FPS))); [merk(b,f+h,p,q) for b,p,q in lagen(t)]; p,q,_,_=kamera(t); merk(KAM,f+h,p,q)
from bpy_extras import anim_utils
for b,s in spur.items():
    ac=bpy.data.actions.new('a'); ad=b.animation_data_create(); sl=ac.slots.new('OBJECT',b.name); ad.action=ac; ad.action_slot=sl; cb=anim_utils.action_ensure_channelbag_for_slot(ac,sl)
    for pfad,W,n_ in(('location',s[1],3),('rotation_quaternion',s[2],4)):
        for a in range(n_): fc=cb.fcurves.new(pfad,index=a); fc.keyframe_points.add(len(W)); co=np.empty(len(W)*2); co[0::2]=s[0]; co[1::2]=[w_[a] for w_ in W]; fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.ones(len(W),np.int32)); fc.update()
r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',4)); r.use_persistent_data=True; r.use_motion_blur=True; r.motion_blur_shutter=.7
cy=sc.cycles; cy.samples=int(OPT.get('proben',8)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transparent_max_bounces=8; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'; print('bereit',round(time.time()-t0,1),'Bilder',len(LISTE),'von',N,flush=True)
JOB=[b for k_,b in JK['obj']]
for i in LISTE:
    ziel=os.path.join(AUS,'%04d.png'%i)
    if os.path.exists(ziel): continue
    for o_ in sc.objects:
        if 'war' in o_: o_.hide_render=False; del o_['war']
    t=tz(i/FPS); t1=time.time(); g=max(0,glut(t)); sc.frame_set(5+i*3)
    for s_,v in GLUT: s_.default_value=v*g
    A,_,_=kx(t); GLL.location=A['B']@V((.6,-.9,.9)); GLL.data.energy=70*g; _,_,lg,_,_=larve_lage(t); W,lg,_k,_q=larve_stand(t); LAL.location=W[4]+V((0,-.6,.5)); LAL.data.energy=(9*lg if t>8.6 else 0)*(1 if t<29 else max(0,1-(t-29))); kw=KOPF_WEG(t) if t>=T_ENT else 0; HAAR[0]=1-kw; larve_haut(W,lg,t); schleier(t); spinnfaden(t); FRL.data.energy=46 if 17<=t<24.9 else 26 if 24.9<=t<S_K3 else 40 if S_K3<=t<32.6 else 0; FRL.location=(FA if t<SCHNITT else FB if t<24.9 else KOK+V((0,0,.8)))+V((.9,-1.7,1.3))
    oeffne(t) if 8.2<t<12.7 or i==LISTE[0] else None; st_=zust(t); [setattr(b,'hide_render',st_>=0) for b in HEIL]
    for j,L in enumerate(FR): [setattr(b,'hide_render',not(st_==99 and j==4)) for b in L]
    for j,L in enumerate(ZU): [setattr(b,'hide_render',j!=st_) for b in L]
    for (a_,f_),b_ in zip(STK,ALLE):
        s_=t-b_['t']; k_=bahn([(.13,1),(.44,.94),(.50,.70),(.62,.66),(.68,.40),(.80,.36),(.88,.0),(9,0)],s_); a_.hide_render=f_.hide_render=not(.13<=s_<.88); a_.scale=(max(.001,k_),)*3
    for b in [LB,LHA,LKO]+list(LKO.children)+[b for b,_e in KIL]: b.hide_render=not(8.3<=t<S_K3 or T_IN<=t<(T_ENT if b is LB else 31.4) and kw<1)
    lg*=1-.35*kw; LKO.scale=(lg,)*3; [setattr(b,'scale',(lg,)*3) for b,_e in KIL]
    for b,vm,i_ in FAD: b.hide_render=not fad_da(vm,i_,t)
    puppe(t); [setattr(q_,'default_value',bahn([(0,.92),(35,.92),(T_F1,.80),(T_F2-.01,.66),(T_F2,.34),(T_ZU-.01,.22),(T_ZU,.12),(T_ZU+1.5,0),(60,0)],t)) for q_ in BLASS]
    for b,_e in SCH: b.hide_render=t<31.4
    for b in HALB: b.hide_render=t<=32.6
    KOL.location=(KM.x+.25,KM.y-.95,1.55) if t<31.4 else (KOK.x,KOK.y,.9); KOL.data.energy=11 if 29.5<=t<31.4 else bahn([(0,0),(29,0),(31,6),(32,14),(32.5,8),(33.0,26),(34,5),(60,3)],t)*(1+.3*S(t*5))
    for b in JOB: b.hide_render=t<33.3
    [setattr(JK['kn'][k_],'scale',(jszene(t)['k'],)*3) for k_ in KOPFT]; JM.scale=(jszene(t)['g'],)*3; JM.location=jszene(t)['o']+V((0,0,bahn([(0,.22),(33.85,.22),(34.35,0),(60,0)],t)))
    teil_setzen(t); _,_,br,ab_=kamera(t); c.lens=br; c.dof.focus_distance=ab_; c.dof.aperture_fstop=.55 if T_IN<=t<31.4 else 1.4
    innen=T_IN<=t<31.4; bleibt={b.name for b in INN+INL+TUN+PUP+[LB,LHA,LKO]+list(LKO.children)+[b for b,_e in KIL]}
    if innen:
        for o_ in sc.objects:
            if o_.name not in bleibt and o_.type in('MESH','LIGHT','CURVE') and not o_.hide_render: o_.hide_render=True; o_['war']=1
    for b in INN+INL: b.hide_render=not innen
    if innen and t>=T_ENT: LB.hide_render=True
    im_flug=29.5<=t<T_ENT; fz=(t-T_IN)/(T_ENT-T_IN)*FL_B if im_flug else 9
    for b in TUN: b.hide_render=not(0<=fz<1.6)
    TUN[2].location=kamera(t)[0]+V((.0,.75,.30)); TUN[2].data.energy=15*(1-sanft(.8,1.4,fz)) if 0<=fz<1.6 else 0
    if im_flug: c.dof.aperture_fstop=4.5 if fz<0 else 3.2; c.dof.focus_distance=max(.12,ab_-(.62 if fz<0 else 0))
    r.filepath=ziel; bpy.ops.render.render(write_still=True); print('BILD',i,round(t,2),round(time.time()-t1,1),flush=True)
