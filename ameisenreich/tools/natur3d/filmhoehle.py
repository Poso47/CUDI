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
lm=stoff('larve',.42,.6,.35,bump=.1,bs=20,fleck=.06); LS=[]; NL=11
for i in range(NL):
    u=i/(NL-1); r=.185*(S((u*.80+.17)*3.0)**.5); n=Netz(lm); _ku(n,(0,0,0),(r*.62,r*1.03,r),mi(hx('#f6dcaa'),hx('#e6aa58'),abs(u-.4)*.9),.03,2,26,i); b=_fe(n,'ring'); b.rotation_mode='QUATERNION'; LS.append(b)
n=Netz(stoff('kopfl',.35,.4,.5,bump=.05,fleck=.05)); _ku(n,(.02,0,0),(.125,.118,.112),hx('#ffcf86'),0,2,26); [ _ro(n,[V((.12,e*.05,-.03)),V((.19,e*.055,-.05)),V((.215,e*.015,-.055))],[.022,.018,.004],hx('#8a4a1a'),8) for e in(-1,1)]; LKO=_fe(n,'kopfl'); LKO.rotation_mode='QUATERNION'
n=Netz(stoff('le',.06,0,1,bump=0,fleck=0)); [_ku(n,(.115,e*.072,.035),.030,(.012,.005,.01),n=18) for e in(-1,1)]; b=_fe(n,'augenl'); b.parent=LKO
n=Netz(glueh(stoff('lg',.1,0,bump=0,fleck=0),'#ffffff',2)); [_ku(n,(.139,e*.077,.050),.0075,(1,1,1),n=8) for e in(-1,1)]; b=_fe(n,'glanzl'); b.parent=LKO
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
KOK=V((SPITZ.x-1.0,-1.25,0)); KH=2.1
# ---------- Kokon: Seidenfäden legen sich Lage um Lage, später reißt er auf
sm=stoff('seide',.5,.5,.3,bump=.25,bs=40,fleck=.12); HU=lambda v,q,d=0:V((KOK.x+C(q)*(.50*KH/1.9*S(min(1,v*.97+.03)*math.pi)**.62*(1.12-.35*v)+d),KOK.y+S(q)*(.50*KH/1.9*S(min(1,v*.97+.03)*math.pi)**.62*(1.12-.35*v)+d),v*KH))
FAD=[]
for i in range(150):
    n=Netz(sm); q0=RS.uniform(0,TAU); v0=RS.uniform(.0,.86) if i>14 else i/16; dv=RS.uniform(-.34,.34); L_=RS.uniform(2.6,6.0); c_=mi(hx('#fff0cc'),hx('#d8a868'),RS.random()); _ro(n,[HU(max(.02,min(.985,v0+dv*j/26+.02*S(j*.7+i))),q0+L_*j/26,.012*S(i*3.1)+.010*(i/150)) for j in range(27)],lambda t:.017*S(min(1,t*.96+.02)*math.pi)**.3+.003,c_,6); b=_fe(n,'faden'); FAD.append((b,24.9+1.0+4.1*(i/150)**.85))
# Aufgebissen wird nur eine Stelle: ein unregelmäßiges Loch zur Seite, ein Fetzen klappt heraus, der Rest bleibt stehen
def fenster_k(v):   # Mitte und halbe Breite des Lochs auf Höhe v
    return -.5+.16*S(v*7+1),.82*math.sqrt(max(0,1-((v-.33)/.36)**2))*(1+.16*S(v*27)+.10*S(v*51+2))
def lochrand(te,v):
    m_,h=fenster_k(v); return (m_+h,m_-h+TAU) if te==0 else (m_-h,m_+h)
RI=V((C(-.5),S(-.5),0)); ANG=[V((KOK.x,KOK.y,.02)),V((KOK.x,KOK.y,.06))+RI*.30]
def schale(te):
    n=Netz(sm); NQ_,NV_=64,60; ix={}; v0,v1=(.015,.985) if te==0 else (.03,.66)
    for a in range(NV_+1):
        for b_ in range(NQ_+1): v=v0+(v1-v0)*a/NV_; q0,q1=lochrand(te,v); ix[a,b_]=_pt(n,HU(v,q0+(q1-q0)*b_/NQ_,-.045),hx('#7a4e28'))
    for a in range(NV_):
        for b_ in range(NQ_): n.f.append((ix[a,b_],ix[a,b_+1],ix[a+1,b_+1],ix[a+1,b_]))
    b=_fe(n,'schale%d'%te); so=b.modifiers.new('s','SOLIDIFY'); so.thickness=.03; e=bpy.data.objects.new('gelenk%d'%te,None); e.location=ANG[te]; sc.collection.objects.link(e); b.parent=e; b.matrix_parent_inverse=T_(ANG[te]).inverted(); return b,e
SCH=[schale(0),schale(1)]; HALB=[]
for te,(b0,e0) in enumerate(SCH):   # gerissene Fäden, die Enden fransen aus
    n=Netz(sm)
    for i in range((190,60)[te]):
        v0=RS.uniform(.02,.96) if te==0 else RS.uniform(.05,.64); dv=RS.uniform(-.13,.13); a0,a1=lochrand(te,v0)
        if a1-a0<.25: continue
        if te==0 and a1-a0<6: a0-=RS.uniform(-.10,.22); a1+=RS.uniform(-.10,.22)
        P2=[]
        for j_ in range(24): u=j_/23; fr=max(0,abs(u-.5)*2-.88)/.12*(1 if a1-a0<6 else 0); P2.append(HU(max(.02,min(.985,v0+dv*(u-.5)*2)),a0+(a1-a0)*u,.012*S(i*3.1)+.06*fr*S(i*7.)+.004)+V((0,0,-.07*fr*abs(S(i*5.)))))
        _ro(n,P2,lambda t:.017*S(min(1,t*.96+.02)*math.pi)**.3+.003,mi(hx('#fff0cc'),hx('#d8a868'),RS.random()),6)
    b=_fe(n,'halb%d'%te); b.parent=e0; b.matrix_parent_inverse=T_(ANG[te]).inverted(); HALB.append(b)
# ---------- junge Königin, klein und gewöhnlich
JK=figur('k_ameise',True); JM=bpy.data.objects.new('jung',None); sc.collection.objects.link(JM); JM.scale=(.52,)*3; JM.location=(KOK.x,KOK.y,0)
for b in JK['kn'].values(): b.parent=JM
def regie_j(t):
    x=bahn([(0,-.30),(33.2,-.30),(34.0,.25),(34.6,.55),(35.4,1.55),(36.2,2.1),(60,2.2)],t)
    return dict(x=x,y=0,z=bahn([(0,-.1),(33.0,-.08),(33.6,.06),(36,-.02),(37,.06),(60,.04)],t),nick=bahn([(0,.2),(33.2,.15),(33.9,-.12),(34.8,.1),(36.3,-.02),(37.4,-.16),(60,-.16)],t),roll=.03*S(t*2.1),gier=bahn([(0,-.55),(36,-.5),(37.2,-.38),(60,-.38)],t),kopf=(bahn([(0,.4),(33.4,.3),(34.0,-.2),(35,.15),(36.2,.2),(37.2,-.28),(60,-.28)],t),bahn([(0,0),(34.2,.4),(35.0,-.4),(35.8,.3),(36.8,-.25),(60,-.2)],t)),kief=bahn([(0,.1),(34,.6),(35,.2),(37,.45),(60,.3)],t),leib=(.08*S(t*2.2),.06*S(t*1.6)),hand={},fuhl=bahn([(0,-1.0),(33.5,-.9),(34.3,.35),(35,-.2),(36,.2),(37.2,.35),(60,.3)],t))
LJ=Laeufer(JK,regie_j); LAJ=[]; T0J=32.4; TEND=39.0
for i in range(-60,int((TEND-T0J)/DT)+3): X=LJ.schritt(T0J+i*DT,DT); LAJ.append({k:v.copy() for k,v in X.items() if k!='tuch'})
LAJ=LAJ[60:]
# ---------- Einstellungen: von..bis in Sekunden, Kamera
EIN=[
 (0,2.6,[(0,(-2.4,-6.6,.6),(-3.4,.3,1.25),27),(2.6,(-.9,-6.2,.5),(-1.7,.3,1.2),27)],[(0,.10),(1.3,-.06),(2.6,.06)]),
 (2.6,5.2,[(0,(2.8,-5.0,2.0),(-1.0,.3,1.25),26),(.95,(2.6,-4.8,.42),(-.3,.3,.95),26),(2.6,(2.1,-4.2,.36),(-.1,.3,.95),28)],[(0,-.06),(.95,.16),(2.6,.08)]),
 (5.2,8.3,[(0,(1.7,-5.4,.5),(-.3,.3,1.1),28),(3.1,(-3.8,-5.4,.55),(-1.8,.2,.95),29)],[(0,.05),(3.1,-.05)]),
 (8.3,11.6,[(0,(-4.9,-3.0,.45),(-2.9,-.1,.45),32),(1.6,(-4.7,-2.5,.36),(-3.3,-.2,.30),36),(3.3,(-4.6,-2.9,.4),(-3.1,-.4,.45),33)],[(0,-.04),(3.3,.05)]),
 (11.6,17.0,[(0,(3.0,-4.6,.6),(.3,-.1,.85),30),(2.2,(2.8,-3.9,.42),(.5,-.2,.75),32),(5.4,(2.6,-3.5,.36),(.6,-.2,.66),34)],[(0,.04),(5.4,-.05)]),
 (17.0,24.9,[(0,(-3.9,-4.4,.6),(-2.0,0,.62),33),(4.0,(-1.4,-4.9,1.0),(-1.9,0,.62),32),(7.9,(-3.6,-4.7,.6),(-2.4,-.3,.6),31)],[(0,.03),(4,-.04),(7.9,.02)]),
 (24.9,31.4,[(0,(-3.0,-5.8,.9),(-3.0,-.6,1.0),30),(3.4,(-5.4,-5.8,1.1),(-3.5,-.9,1.05),30),(6.5,(-3.4,-6.2,.7),(-3.7,-1.0,1.1),33)],[(0,0),(3.4,.05),(6.5,0)]),
 (31.4,34.6,[(0,(-2.7,-6.0,.5),(-3.95,-1.2,1.15),36),(3.2,(-2.3,-6.0,.45),(-3.6,-1.3,1.05),33)],[(0,-.03),(3.2,.05)]),
 (34.6,39.0,[(0,(-1.2,-4.9,.35),(-3.1,-1.5,.65),30),(1.9,(-1.0,-4.4,.30),(-2.7,-1.7,.62),32),(4.4,(-1.15,-4.0,.34),(-2.72,-1.85,.70),37)],[(0,.06),(4.4,0)])]
ENDE=EIN[-1][1]
def kamera(t):
    e=next((e for e in EIN if t<e[1]),EIN[-1]); s=t-e[0]; K_=e[2]; w=sum(a*math.exp(-(t-z)*7) for z,a in((3.55,.10),(32.6,.03),(33.2,.04)) if t>=z); p=bahn([(a[0],a[1]) for a in K_],s)+V((.012*S(t*2.1)+w*S(t*61),0,.012*S(t*2.7)+w*S(t*73))); z=bahn([(a[0],a[2]) for a in K_],s); return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),bahn(e[3],s)),bahn([(a[0],a[3]) for a in K_],s),(z-p).length
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=80; c.dof.use_dof=True; c.dof.aperture_fstop=1.4
# ---------- Licht
def leuchte(art,p,ziel,e,cc,g):
    l=bpy.data.lights.new('l',art); l.energy=e; l.color=hx(cc); q=bpy.data.objects.new('l',l); q.location=p; sc.collection.objects.link(q)
    if art=='AREA': l.size=g
    else: l.shadow_soft_size=g
    if ziel is not None: q.rotation_euler=(V(ziel)-V(p)).to_track_quat('-Z','Y').to_euler()
    return q
leuchte('AREA',(-5,-5.5,3.9),(-1.4,0,.6),230,'#ffd2a0',2.4); leuchte('AREA',(3.6,2.0,3.6),(-1,0,.6),230,'#7a9cff',1.6); leuchte('AREA',(-6.0,1.9,3.3),(-2,0,.6),120,'#ff9a5a',1.2); GLL=leuchte('POINT',(0,-.9,.8),None,60,'#ff7a2a',.4); LAL=leuchte('POINT',(0,0,1),None,0,'#ffca7a',.25); KOL=leuchte('POINT',(KOK.x,KOK.y,.9),None,0,'#ffb04a',.2)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*hx('#5a4036'),1); w.node_tree.nodes['Background'].inputs[1].default_value=.28
# ---------- Krümel: Staub beim Sturz, Bröckchen beim Fressen, Fetzen beim Aufreißen
TE=[]; mats={a:Netz(glueh(stoff('t'+a,.7,0,bump=0,fleck=0),c_,e_)) for a,c_,e_ in(('erde','#5a3820',0),('panzer','#4a1a10',0),('glut','#ff8a2a',10),('seide','#f0d8a8',0))}
ME={}
for a,n in mats.items(): _ku(n,(0,0,0),1,hx(dict(erde='#7a5030',panzer='#5a2014',glut='#ff8a2a',seide='#f6e2b8')[a]),.3,2,8); q=_fe(n,'t_'+a); q.hide_render=True; ME[a]=q.data
def teil_neu(t,p,v,l,g,a,sw=9): q=bpy.data.objects.new('t',ME[a]); sc.collection.objects.link(q); q.visible_shadow=False; TE.append((q,t,V(p),V(v),l,g,sw))
for i in range(90): a=RS.uniform(0,TAU); teil_neu(3.52+RS.random()*.06,(-.6+C(a)*1.0,.3+S(a)*.7,.06),(C(a)*RS.uniform(.5,2),S(a)*RS.uniform(.5,1.6)-.4,RS.uniform(.4,2.0)),RS.uniform(.5,1.1),RS.uniform(.01,.045),'erde')
for i in range(70): teil_neu(RS.uniform(3.6,5.0),(RS.uniform(-3,1.5),RS.uniform(-.8,1.4),3.6),(0,0,0),1.2,RS.uniform(.008,.035),'erde',5)
for i in range(26): teil_neu(RS.uniform(3.6,13.5),(RS.uniform(-.6,.6),-.3,RS.uniform(.5,.9)),(RS.uniform(-.2,.2),RS.uniform(-.4,0),RS.uniform(.2,.9)),1.2,RS.uniform(.008,.016),'glut',.6)
for i in range(150):
    t_=17.3+7.2*i/150; p=larve_lage(t_)[0]; teil_neu(t_,p+V((.15,-.05,.22)),(RS.uniform(-.7,.5),RS.uniform(-.8,.1),RS.uniform(.4,1.7)),RS.uniform(.9,2.4),RS.uniform(.010,.034),'panzer')
for i in range(60): a=RS.uniform(0,TAU); teil_neu(33.15+RS.random()*.15,(KOK.x+C(a)*.3,KOK.y+S(a)*.3-.1,RS.uniform(.3,1.5)),(C(a)*RS.uniform(.4,1.6),S(a)*RS.uniform(.3,1.2)-.5,RS.uniform(.2,1.5)),2.2,RS.uniform(.012,.035),'seide',3.2)
def teil_setzen(t):
    for q,tz,p,v,l,g,sw in TE:
        s=t-tz
        if s<0 or s>l+.4: q.scale=(0,0,0); continue
        a=p+v*((1-math.exp(-.7*s))/.7)+V((0,0,-sw*.5*s*s)); a.z=max(g*.5,a.z); r=g*min(1,(l+.4-s)/.4); q.location=a; q.scale=(r*1.2,r,r*.8)
# ---------- Zeitleiste
N=int(ENDE*FPS); LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(int(OPT.get('von',0)),min(N,int(OPT.get('bis',99999))),int(OPT.get('schritt',1)))); spur={}
def merk(b,f,p,q):
    l=spur.setdefault(b,[[],[],[]]); q=-q if l[2] and q.dot(l[2][-1])<0 else q; l[0].append(f); l[1].append(p); l[2].append(q)
def mix(A,B,f): a,b=A.decompose(),B.decompose(); a[1].normalize(); return a[0].lerp(b[0],f),a[1].slerp(b[1],f)
def lagen(t):
    A,B,f=kx(t); L=[(b,*mix(A[k_],B[k_],f)) for k_,b in KA['kn'].items()]; q=max(0,min(len(LAJ)-2,(t-T0J)/DT)); i=int(q); L+=[(b,*mix(LAJ[i][k_],LAJ[i+1][k_],q-i)) for k_,b in JK['kn'].items()]
    W,g=larve_glieder(t)
    for i,b in enumerate(LS): L.append((b,W[i+1],(W[i]-W[i+1]).to_track_quat('X','Z')))
    L.append((LKO,W[0],(W[0]-W[1]).to_track_quat('X','Z'))); a=bahn([(0,0),(32.5,0),(32.7,.06),(32.9,.05),(33.15,.22),(33.35,.18),(33.75,1.25),(34.05,1.92),(34.25,1.80),(60,1.84)],t); ne=bahn([(0,0),(32.6,0),(33.4,.05),(34.0,-.13),(34.6,-.10),(60,-.10)],t); z=.012*S(t*37)*(1 if 31.8<t<33.1 else 0)
    ac_=V((-RI.y,RI.x,0)); L.append((SCH[0][1],ANG[0],Matrix.Rotation(ne+z,4,ac_).to_quaternion())); L.append((SCH[1][1],ANG[1],(Matrix.Rotation(a+z,4,ac_)@Rz(.22*min(1,a))).to_quaternion()))
    return L
for e in(SCH[0][1],SCH[1][1]): e.rotation_mode='QUATERNION'
for i in LISTE:
    f=5+i*3; sc_=next(e for e in EIN if i/FPS<e[1] or e is EIN[-1])
    for h in(-1,0,1):
        t=max(sc_[0],min(sc_[1]-1e-4,(i+h*.5)/FPS)); [merk(b,f+h,p,q) for b,p,q in lagen(t)]; p,q,_,_=kamera(t); merk(KAM,f+h,p,q)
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
    t=i/FPS; t1=time.time(); g=max(0,glut(t)); sc.frame_set(5+i*3)
    for s_,v in GLUT: s_.default_value=v*g
    A,_,_=kx(t); GLL.location=A['B']@V((.6,-.9,.9)); GLL.data.energy=70*g; _,_,lg,_,_=larve_lage(t); W,_=larve_glieder(t); LAL.location=W[4]+V((0,-.5,.45)); LAL.data.energy=(9*lg if t>9 else 0)*(1 if t<29 else max(0,1-(t-29)))
    st_=-1 if t<17.5 else min(4,int((t-17.5)/7.0*5)); [setattr(b,'hide_render',st_>=0) for b in HEIL]
    for j,L in enumerate(FR): [setattr(b,'hide_render',j!=st_) for b in L]
    for b in LS+[LKO]+list(LKO.children): b.hide_render=not(8.9<t<31.0)
    for j,b in enumerate(LS): b.scale=(lg,)*3
    LKO.scale=(lg,)*3
    for b,tz in FAD: b.hide_render=t<tz or t>32.6
    for b,_e in SCH: b.hide_render=t<30.6
    for b in HALB: b.hide_render=t<=32.6
    KOL.data.energy=bahn([(0,0),(29,0),(31,6),(32,14),(32.5,8),(33.0,26),(34,5),(60,3)],t)*(1+.3*S(t*5))
    for b in JOB: b.hide_render=t<33.05
    JM.scale=(bahn([(0,.27),(33.1,.28),(34.5,.52),(60,.52)],t),)*3   # entfaltet sich erst beim Schlüpfen
    teil_setzen(t); _,_,br,ab_=kamera(t); c.lens=br; c.dof.focus_distance=ab_
    r.filepath=ziel; bpy.ops.render.render(write_still=True); print('BILD',i,round(t,2),round(time.time()-t1,1),flush=True)
