# Neue Filmköniginnen: jede trägt ihr Reich am Körper. k_karmina (Lava und Bernstein), k_lavinia (Wabenrüstung, Fensterflügel), k_nyxara (Sternennacht, Klingen, Seide). Wird von koenigin.py geladen.
def glueh(m,c,st):   # Stoff leuchtet in einer Farbe
    b=m.node_tree.nodes['Principled BSDF'].inputs; b['Emission Color'].default_value=(*hx(c),1); b['Emission Strength'].default_value=st; return m
def risse(m,c,gr=3.2,br=.045,st=5,bump=.9):   # glühende Risse zwischen Panzerschollen
    t=m.node_tree; N_,L=t.nodes,t.links.new; b=N_['Principled BSDF']; tc=N_.new('ShaderNodeTexCoord'); no=N_.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3; L(tc.outputs['Object'],no.inputs['Vector']); mx=N_.new('ShaderNodeMix'); mx.data_type='VECTOR'; mx.inputs[0].default_value=.09; L(tc.outputs['Object'],mx.inputs[4]); L(no.outputs['Color'],mx.inputs[5])
    v=N_.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=gr; L(mx.outputs[1],v.inputs['Vector']); r=N_.new('ShaderNodeMapRange'); r.inputs[1].default_value=0; r.inputs[2].default_value=br; r.inputs[3].default_value=st; r.inputs[4].default_value=0; r.interpolation_type='SMOOTHSTEP'; L(v.outputs['Distance'],r.inputs[0]); br_=N_.new('ShaderNodeMapRange'); br_.inputs[1].default_value=.38; br_.inputs[2].default_value=.6; br_.inputs[3].default_value=.0; br_.inputs[4].default_value=1; n2=N_.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=1.7; L(tc.outputs['Object'],n2.inputs['Vector']); L(n2.outputs['Fac'],br_.inputs[0]); mu=N_.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L(r.outputs[0],mu.inputs[0]); L(br_.outputs[0],mu.inputs[1]); L(mu.outputs[0],b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value=(*hx(c),1)
    h=N_.new('ShaderNodeMapRange'); h.inputs[2].default_value=br*2.6; L(v.outputs['Distance'],h.inputs[0]); u=N_.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.05; L(h.outputs[0],u.inputs['Height']); q=b.inputs['Normal'].links; 
    if q: L(q[0].from_socket,u.inputs['Normal'])
    L(u.outputs[0],b.inputs['Normal']); return m
def horn(n,P,w,c1,c2,ringe=0):   # Horn mit Wachstumsringen, P = Stützpunkte
    P=[V(p) for p in P]; F=[]
    for i in range(25):   # weiche Kurve durch die Punkte
        t=i/24*(len(P)-1); j=min(len(P)-2,int(t)); u=t-j; a,b_=P[max(0,j-1)],P[min(len(P)-1,j+2)]; p,q=P[j],P[j+1]; F.append(.5*((2*p)+(q-a)*u+(2*a-5*p+4*q-b_)*u*u+(3*p-a-3*q+b_)*u**3))
    n.rohr(F,lambda t:w*((1-t)**.75)*(1+ringe*.09*S(t*60))+.002,lambda t,q:mi(c1,c2,t**1.6),16)
def klinge(n,h,g,f,w,c,cs,seite):   # Bein mit breiter Schneide
    h,g,f=V(h),V(g),V(f); n.kugel(h,w*1.3,c,n=16); n.rohr(bogen(h,g,.08,12),lambda t:w*(.7+.7*S(min(1,t*.86+.1)*3)**.8),c,16); horn(n,[g,g+V((0,seite*.05,.12)),g+V((0,seite*.12,.26))],w*.8,c,cs); n.kugel(g,w*.95,c,n=16)
    d=(f-g).normalized(); aus=V((-.25 if f.x<h.x else .25,seite,.35)); aus=(aus-d*aus.dot(d)).normalized(); P=[g.lerp(f,i/14)+aus*.10*S(i/14*3.1) for i in range(15)]; n.rohr(P,lambda t:w*(.62*(1-t)**.7)+.004,c,12,.8)
    n.blatt([p+aus*w*.5 for p in P],lambda t:w*1.05*S(min(1,t*.95+.05)*3.1)**.6*(1-.35*t)+.002,lambda t,e:mi(c,cs,min(1,max(0,abs(e)-.55)*2.2)**1.5),.05,aus,10)
def fetzen(anf,ziel,br,c1,c2,glut,rund=1.7):   # schwerer Umhang, unten zerrissen und angesengt
    n=Netz(stoff('stoff',.78,.04,0,bump=.35,bs=90,fleck=.2,haar=.15,glanz=.12)); g=Netz(glueh(stoff('saumglut',.5,0,bump=0),glut,3.2)); A,Z=V(anf),V(ziel); L=[]; NU,NV=80,96
    zack=[1-.30*abs(noise.noise(V((k*.21,3.3,0))))*2.0-.10*(k*7%5)/5-(.16 if k%23 in(4,5) else 0) for k in range(NV+1)]
    for i in range(NU+1):
        w=[]
        for k in range(NV+1):
            t=i/NU*max(.45,zack[k]); e=k/NV*2-1; q=e*(rund-.1*t); weit=br*(.36+.8*t**.65); fa=S(e*17+t*2.0+(PH if PH>=0 else 0)*TAU)*(.014+.06*t)+S(e*7-t*3)*.035*t; p=A.lerp(Z,t)+V((0,0,.36*S(min(1,t*1.1)*2.7)-.05*t))+V((fa*.4,S(q)*(weit+fa),C(q)*(weit*.92+fa)-weit*.92)); p.x+=.3*t*abs(e)**2-.05*t**4*C(e*9); p.z+=.10*t**3*S(e*11+1); br_=max(0,(i/NU-.86)/.14); w.append(n.pt(p,mi(mi(hx(c1),hx(c2),t*.8+fa*3),(.004,.002,.002),br_**.6)))
        L.append(w)
    for i in range(NU):
        for k in range(NV): n.f.append((L[i][k],L[i][k+1],L[i+1][k+1],L[i+1][k]))
    q=n.fertig('umhang').modifiers.new('d','SOLIDIFY'); q.thickness=.014
    g.rohr([V(n.v[L[NU][k]]) for k in range(NV+1)],lambda t:.009+.006*S(t*90),hx(glut),6); g.fertig('saum')
def leib_pkt(A,L,B,H,neig,t,q,h=0):   # Punkt und Normale auf dem Hinterleib von hinterleib()
    prof=lambda t:(S(min(1,t)**.72*math.pi)**.72)*(1-.12*t); T=Matrix.Translation(A)@Matrix.Rotation(neig,4,'Y'); f=lambda t,q:T@V((-L*t,S(q)*B*prof(t),C(q)*H*prof(t))); p=f(t,q); a=f(t+.01,q)-f(t-.01,q); b=f(t,q+.01)-f(t,q-.01); nn=a.cross(b).normalized(); 
    if nn.dot(p-T@V((-L*t,0,0)))<0: nn=-nn
    return p+nn*h,nn,a.normalized()
def zelle(n,p,nn,a,r,c,ci,hoch=.05):   # sechseckige Goldplatte mit abgeschrägtem Rand und Honigkern
    b=nn.cross(a).normalized(); K=lambda f,h:[n[0].pt(p+(a*C(i/6*TAU)+b*S(i/6*TAU))*r*f+nn*h,c) for i in range(6)]; R=[K(1,-.02),K(.97,hoch*.7),K(.86,hoch),K(.62,hoch),K(.54,hoch*.55)]
    for u,v in zip(R,R[1:]):
        for i in range(6): n[0].f.append((u[i],u[(i+1)%6],v[(i+1)%6],v[i]))
    n[1].kugel(p+nn*hoch*.30,(r*.5,)*3,ci,n=14) if False else n[1].f.append(tuple(n[1].pt(p+(a*C(i/6*TAU)+b*S(i/6*TAU))*r*.56+nn*hoch*.62,ci) for i in range(6)))
KRONE_H=(((1.04,.13,1.8),(-.12,.06,.62),.08),((.94,.27,1.76),(-.2,.34,1.02),.12),((.8,.37,1.68),(-.4,.56,.74),.095),((.68,.33,1.56),(-.5,.56,.34),.07))
def hornkrone(kn,dk,sp,kurz=1):   # kurz<1: abgebrochene Stümpfe
    for (x,y,z),(dx,dy,dz),w in KRONE_H:
        for e in(-1,1):
            P=[(x,e*y,z-.06),(x+dx*.25*kurz,e*(y+dy*.75*kurz),z+dz*.4*kurz),(x+dx*.62*kurz,e*(y+dy*1.05*kurz),z+dz*.78*kurz),(x+dx*.8*kurz,e*(y+dy*.8*kurz),z+dz*1.05*kurz)]; horn(kn,P,w,dk,sp if kurz==1 else hx('#7a2a14'),1)
    horn(kn,[(1.18,0,1.76),(1.2,0,1.76+.34*kurz),(1.12,0,1.76+.69*kurz),(1.08,0,1.76+1.09*kurz)],.115,dk,sp if kurz==1 else hx('#7a2a14'),1)
def k_hornkrone():
    dk,sp=hx('#1c0a08'),hx('#e8661a'); kn=Netz(stoff('horn',.32,.1,.5,bump=.35,bs=24,fleck=.2)); hornkrone(kn,dk,sp); kn.fertig('hoerner'); pz=risse(chitin('panzer',rau=.5,coat=.12),'#ff8a1e',2.6,.034,7,1); faerben(form('reif',[((.93+C(i/14*TAU)*.24,S(i/14*TAU)*.36,1.66-.1*(C(i/14*TAU)<0)),(.13,.13,.12),hx('#5a1410')) for i in range(14)],pz,.024,4),lambda p,n:hx('#5a1410')); stein3((1.24,0,1.7),.09,'#ff9a1e',(1,0,.2))
# Zustand der sterbenden Königin (Film): wund=1 (Fühler und zwei Beine verloren), liegt=1, glut=0..1 (Leben in den Rissen), frass=0..1 (Hinterleib angefressen, innen hohl)
WUND=o.get('wund','0')=='1'; LIEGT=.46 if o.get('liegt','0')=='1' else 0; GL=float(o.get('glut',1)); FRASS=float(o.get('frass',0))
def anfressen(namen,A,L,k):   # Löcher mit ausgerissenem Rand
    import bmesh
    LO=[((-.55,-.62,.5),.5),((-1.0,-.35,.42),.46),((-.2,-.55,.62),.36),((-1.35,-.1,.2),.42),((-.75,.1,.75),.4)]
    for n in namen:
        for b in [b for b in sc.objects if b.name.startswith(n)]:
            bm=bmesh.new(); bm.from_mesh(b.data); weg=[]
            for v in bm.verts:
                p=v.co-V(A)
                for j,(c,rad) in enumerate(LO):
                    d=(p-V(c)).length; w=math.atan2(p.z-c[2],p.x-c[0]); g=rad*k*(1+.16*S(w*5+j)+.1*S(w*11+j*2))
                    if d<g: weg.append(v); break
            bmesh.ops.delete(bm,geom=weg,context='VERTS')
            for _ in range(6): bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if v.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
            bm.to_mesh(b.data); bm.free()
def k_beinteil():   # abgerissenes Bein: art=karmina (mit Glut), ameise, spinne
    art=o.get('art','karmina'); be=Netz(risse(chitin('beinpanzer',rau=.45),'#ff8a1e',2.6,.024,5,.8) if art=='karmina' else chitin('chitin',rau=.42)); d={'karmina':.13,'ameise':.1,'spinne':.085}[art]; bein(be,(-.7,0,.5),(.1,0,1.0),(1.0,0,.4),d,hx({'karmina':'#5a1410','ameise':'#a02416','spinne':'#33277a'}[art]),1,0,[]); be.kugel((-.74,0,.5),d*.95,hx('#6a78c8' if art=='spinne' else '#c8421a')); be.fertig('beine')
def k_karmina():
    global LID; LID=hx('#1c0a08'); stein,tief,glut=mi(hx('#3a2420'),hx('#5a1410'),GL),hx('#120506'),'#ff8a1e' if GL>.1 else '#1c0c08'; pz=risse(chitin('panzer',rau=.5,bump=.6,coat=.12),glut,2.6,.034,7*GL,1); fein=risse(chitin('panzer2',rau=.5,coat=.12),glut,3.6,.026,6*GL,1)
    farbe=lambda p,n:mi(mi(stein,hx('#7a2414'),max(0,n.z)*.45),tief,max(0,-n.z)*.6)
    hinterleib(pz,(-.6,0,1.12),1.95,.76,.72,-.08,lambda t,k,q,j:mi(mi(stein,tief,.2+.5*max(0,-C(q))),hx('#ffa03a'),max(0,(k-.9)/.1)*.5*GL),hx('#ff9a2a') if not FRASS else hx('#7a3a24'),5)
    if FRASS: anfressen(('hinten','haut'),(-.6,0,1.12),1.95,FRASS)
    faerben(form('brust',[((.3,0,1.24),(.5,.42,.42),stein),((-.05,0,1.14),(.36,.32,.3),stein),((-.3,0,1.08),(.22,.2,.2),stein),((.6,0,1.26),(.22,.24,.24),stein),((.16,0,1.48),(.3,.3,.2),stein)],pz,.024,5),farbe); faerben(form('stiel',[((-.48,0,1.06),(.12,.14,.13),stein),((-.56,0,1.26),(.08,.16,.2),stein)],fein,.02,4),farbe)
    faerben(form('kopf',[((1.02,0,1.46),(.42,.44,.38),stein),((.88,.18,1.58),(.28,.26,.27),stein),((.88,-.18,1.58),(.28,.26,.27),stein),((1.3,0,1.34),(.24,.34,.23),stein),((1.1,.2,1.72),(.2,.14,.08),stein),((1.1,-.2,1.72),(.2,.14,.08),stein)],fein,.022,6),farbe)
    for e in(-1,1): auge3((1.13,e*.36,1.52),.175,'#ffb01e' if GL>.1 else '#5a4a40',(.5,e,.05))
    kn=Netz(stoff('horn',.32,.1,.5,bump=.35,bs=24,fleck=.2)); dk,sp=hx('#1c0a08'),hx('#e8661a')
    for e in(-1,1):   # Kiefer: groß, gezackt, offen
        P=[(1.24,e*.3,1.2),(1.38,e*.6,1.0),(1.58,e*.66,.78),(1.74,e*.44,.6),(1.78,e*.14,.52)]; horn(kn,P,.115,dk,sp,.5)
        for j,(x,y,z,l) in enumerate(((1.48,.58,.88,.14),(1.64,.56,.73,.15))): horn(kn,[(x,e*y,z),(x+.0,e*(y-l*.6),z-.01),(x+.05,e*(y-l),z-.02)],.055,dk,sp)
        # Hornkrone wächst aus dem Kopf
        for j in range(4): horn(kn,[(.42-.2*j,e*(.3-.02*j),1.5-.05*j),(.32-.2*j,e*(.46-.02*j),1.7-.05*j),(.2-.2*j,e*(.5-.03*j),1.88-.09*j)],.075-.008*j,dk,sp,1)
    hornkrone(kn,dk,sp,1 if KR else .2); kn.fertig('hoerner'); KR and stein3((1.36,0,1.68),.075,'#ff9a1e',(1,0,.55))
    f=Netz(fein)
    for e in(-1,1):
        if WUND and e<0: f.rohr([V((1.28,e*.16,1.62)),V((1.38,e*.24,1.76)),V((1.45,e*.3,1.83))],[.042,.045,.02],tief,12); continue
        fuehler(f,(1.28,e*.16,1.62),*(((1.66,e*.4,1.6),(2.1,e*.5,1.02)) if LIEGT else ((1.62,e*.4,2.0),(2.2,e*.55,1.72))),.042,tief,'#ffa040' if GL>.1 else None)
    f.fertig('fuehler'); be=Netz(risse(chitin('beinpanzer',rau=.45),glut,2.6,.024,5,.8)); hr=[]; do=Netz(kn.m)
    for i,(h,g,ft) in enumerate([((.5,.22,1.05),(.9,.7,1.5),(1.3,1.0,.03)),((.16,.26,1.0),(.16,.95,1.5),(.22,1.3,.03)),((-.16,.22,1.0),(-.72,.72,1.25),(-1.15,1.2,.03))]):
        for e in(-1,1):
            if WUND and (i,e) in((1,-1),(0,1)): be.kugel((h[0],e*h[1],h[2]),.13,hx('#a83a1a')); be.rohr([V((h[0],e*h[1],h[2])),V((h[0]+.05,e*(h[1]+.16),h[2]+.1)),V((h[0]+.08,e*(h[1]+.27),h[2]+.12))],[.13,.12,.05],stein,14); continue
            if LIEGT: g=(g[0]+(.25,0,-.3)[i],g[1]*1.2,1.02); ft=(ft[0]+(.55,.2,-.5)[i],ft[1]*1.5,LIEGT+.05)
            bein(be,(h[0],e*h[1],h[2]),(g[0],e*g[1]*.8,g[2]),(ft[0],e*ft[1]*.7,ft[2]),.115,stein,e,i,hr)
    for a in hr[::3]: p=a[0]; horn(do,[p,p+V(a[1]).normalized()*.06,p+V(a[1]).normalized()*.13],.02,dk,sp)
    be.fertig('beine'); do.fertig('dornen')
    if o.get('larve','0')=='1': larve3((1.98,-.05,.78),.85,.3)
    if UM: fetzen((.3,0,1.6),(-2.3,0,1.2),.92,'#8a0c10','#2a0408','#ff7a1e')
def fenster(h,L,B,richt,neig,m,am):   # Flügel wie ein Kirchenfenster: Wabenzellen in Honig, Rubin und Gold
    n=Netz(m); h,d=V(h),V(richt).normalized(); a=(V(neig)-d*V(neig).dot(d)).normalized(); up=d.cross(a); f=lambda t,e:h+d*L*t+a*B*(e*(S(min(1,t*.93+.04)*3.0)**.62)+.18*t)+up*(.07*S(t*3)+.03*S(e*4+t*9)); NI,NK=190,64; G=[]; far=[hx(c) for c in('#ffc22e','#ff8a14','#ffe07a','#e0401a','#ffb01e','#ffd860')]
    for i in range(NI+1):
        w=[]
        for k in range(NK+1):
            t,e=i/NI,k/NK*2-1; u,v=t*L/.24,e*B*(S(min(1,t*.93+.04)*3.0)**.62)/.24; best=[]
            for r in range(int(v/.866)-2,int(v/.866)+3):
                for s in range(int(u)-1,int(u)+3): x=s+(.5 if r%2 else 0); best.append((math.hypot(u-x,v-r*.866),s*7+r*13))
            best.sort(); r_=(best[1][0]-best[0][0]); w.append(n.pt(f(t,e),(.09,.035,.006) if r_<.15 or abs(e)>.965 else mi(far[best[0][1]%6],(1,.95,.7),.25*max(0,.45-best[0][0]))))
        G.append(w)
    for i in range(NI):
        for k in range(NK): n.f.append((G[i][k],G[i][k+1],G[i+1][k+1],G[i+1][k]))
    n.fertig('fluegel'); v=Netz(am); T=[j/40 for j in range(41)]; 
    for e in(-1,1): v.rohr([f(t,e) for t in T],lambda t:.03*(1-.75*t),hx('#ffb62e'),8)
    v.fertig('rahmen')
def k_lavinia():
    global LID; LID=hx('#5a2c0a'); gelb,braun,dkl=hx('#e8960e'),hx('#4a2408'),hx('#160803'); ch=chitin('chitin',rau=.36); gm,gc=gold('#ffb62e'); ho=glueh(stoff('honig',.12,.3,.8,bump=.05,fleck=.1),'#ff8a0a',.9); A,LL,BB,HH,NE=(-.36,0,1.2),1.85,.66,.66,-1.0
    hinterleib(ch,A,LL,BB,HH,NE,lambda t,k,q,j:dkl,hx('#c87a18'),6); G=(Netz(gm,False),Netz(ho,False)); dt=.088; R_=0
    for i in range(1,11):   # Wabenrüstung, Reihe an Reihe
        t=.02+i*dt; um=TAU*BB*max(.1,S(min(1,t)**.72*math.pi)**.72); r=.105; z=max(5,int(um/(r*1.9)))
        for k in range(z):
            q=(k+(.5 if i%2 else 0))/z*TAU
            if t>.93: continue
            p,nn,a=leib_pkt(A,LL,BB,HH,NE,t,q,.012); zelle(G,p,nn,a.lerp(nn.cross(a),0),r*(.98 if i<9 else .8),gc,hx('#ff9a14'),.05)
    G[0].fertig('platten'); G[1].fertig('honig')
    T=Matrix.Translation(A)@Matrix.Rotation(NE,4,'Y'); sp=Netz(gm); ls=[T@V((-LL*.95-x,0,-.02*x)) for x in[i/30*1.35 for i in range(31)]]; sp.rohr(ls,lambda t:.085*(1-t)**.8*(1+.10*S(t*70))+.002,lambda t,q:mi(gc,hx('#4a1a06'),max(0,.35-t)*2),16); sp.kugel(ls[1],(.13,.15,.15),gc,n=24)
    for e in range(6): q=e/6*TAU; sp.blatt([ls[1]+(T.to_3x3()@V((-.32*t/8,S(q)*(.13+.16*S(t/8*2.6)),C(q)*(.13+.16*S(t/8*2.6))))) for t in range(9)],lambda t:.06*(1-t)**.7+.002,gc,.4,T.to_3x3()@V((0,C(q),-S(q))),6)
    sp.fertig('lanze')
    b=form('brust',[((.18,0,1.28),(.48,.45,.45),braun),((-.2,0,1.18),(.24,.24,.24),braun),((.62,0,1.3),(.2,.22,.22),braun)],ch,.026,6); faerben(b,lambda p,n:braun)
    mh=lambda p:mi(hx('#ff9a08'),hx('#fff0a0'),max(0,min(1,(p.z-.85)*1.0+R.uniform(-.25,.35)))); haare(flaeche(b,3000,lambda p,n:p.x<.3),.18,mh,.007,(-.5,0,.1)); haare(flaeche(b,5200,lambda p,n:p.x>.22),.40,mh,.0085,(-1.25,0,.22))
    kf=form('kopf',[((1.0,0,1.44),(.32,.38,.38),braun),((1.14,0,1.2),(.22,.25,.27),braun)],ch,.022,7); faerben(kf,lambda p,n:mi(hx('#b8700e'),hx('#ffc24a'),max(0,min(1,.5+n.z*.4+(p.x-1.15)*.9)))); haare(flaeche(kf,2400,lambda p,n:p.x<1.2 and abs(n.y)<.85),.085,hx('#ffd87a'),.005,(-.5,0,.25))
    mk=Netz(gm)   # goldene Stirnplatte
    [mk.blatt([(1.17,0,1.80),(1.31,0,1.70),(1.385,0,1.56),(1.40,0,1.42),(1.395,0,1.28),(1.375,0,1.16)],lambda t:(.17*(1-t)**.9+.012)*(1+.25*S(t*3)),gc,-.6,(0,1,0),10)]+[mk.rohr([(1.36,e*.05,1.62),(1.32,e*.2,1.70),(1.2,e*.34,1.80),(1.02,e*.40,1.92)],[.03,.045,.04,.004],gc,12) for e in(-1,1)]; mk.fertig('maske'); stein3((1.385,0,1.6),.06,'#ff5a14',(1,0,.35))
    for e in(-1,1): waben_auge((1.06,e*.3,1.46),(.18,.125,.27),(0,e,0),'#a02a06','#ffb02a')
    kn=Netz(gm)
    for e in(-1,1): horn(kn,[(1.22,e*.16,1.08),(1.3,e*.24,.92),(1.32,e*.12,.74),(1.34,e*.03,.7)],.055,gc,hx('#6a2a08'))
    m0=V((.86,0,1.62))   # Strahlenkranz als Krone
    for j in range(-4,5): q=j*.3; l=(.92,.62,.8,.55,.62)[abs(j)]; d=V((-.28,S(q),C(q))).normalized(); P=[m0+d*(.22+l*t/12) for t in range(13)]; kn.blatt(P,lambda t:(.075 if j%2==0 else .055)*(1-t)**.75*(1+.6*S(t*3.1))+.003,gc,.5,V((0,C(q),-S(q))),6); kn.blatt([p+V((-.03,0,0)) for p in P],lambda t:(.075 if j%2==0 else .055)*(1-t)**.75*(1+.6*S(t*3.1))+.003,gc,.5,V((0,-C(q),S(q))),6); kn.kugel(P[-1],.026,gc,n=12)
    kn.rohr([m0+V((-.28*C(q*.9)*.3,S(q)*.27,C(q)*.27)) for q in[i/40*3.4-1.7 for i in range(41)]],lambda t:.04,gc,12); kn.fertig('krone')
    for j in(-2,-1,0,1,2): q=j*.5; d=V((-.08,S(q),C(q))); stein3(m0+d*.27+V((.045,0,0)),.042,'#ff4a14',(1,0,.2))
    f=Netz(ch)
    for e in(-1,1): fuehler(f,(1.29,e*.1,1.5),(1.56,e*.3,1.78),(2.05,e*.46,1.56),.036,dkl,'#ffd84a')
    be=Netz(ch); hr=[]
    for i,(h,g,ft) in enumerate([((.42,.2,1.0),(.7,.6,1.12),(1.0,.8,.03)),((.14,.22,.94),(.12,.72,1.05),(.12,.98,.03)),((-.12,.2,.96),(-.46,.66,1.06),(-.82,.92,.03))]):
        for e in(-1,1): bein(be,(h[0],e*h[1],h[2]),(g[0],e*g[1]*.75,g[2]),(ft[0],e*ft[1]*.66,ft[2]),.095,mi(dkl,braun,.3),e,i,hr)
    be.fertig('beine'); f.fertig('fuehler'); haare(hr*3,.11,hx('#e8a030'),.006,(0,0,0))
    m=stoff('glas',.15,.2,.7,bump=0,fleck=.06,glanz=.6); b_=m.node_tree.nodes['Principled BSDF']; m.node_tree.links.new([q for q in m.node_tree.nodes if q.type=='VERTEX_COLOR'][0].outputs[0],b_.inputs['Emission Color']); b_.inputs['Emission Strength'].default_value=.55; b_.inputs['Alpha'].default_value=.86; s=S(PH*TAU)*.5 if FLUG else 0
    for e in(-1,1): fenster((.1,e*.26,1.62),2.7,.6,(-.62,e*.62,.72+s*.6),(.6,e*.35,.55),m,gm); fenster((-.1,e*.28,1.5),1.9,.44,(-.85,e*.72,.12+s*.5),(.5,e*.3,.6),m,gm)
def sternleib(m,A,G):   # Sternennacht: Nebel und Sterne auf schwarzem Glanz
    return m
def k_nyxara():
    global LID; LID=hx('#0c0820'); nacht,vio,blau=hx('#0d0a26'),hx('#2a1a66'),hx('#3a6aff'); ch=chitin('nacht',rau=.3,coat=.4,bump=.12,fleck=.15,glanz=.7); A=V((-1.12,0,1.72)); GR=V((1.2,.98,.94)); T=Matrix.Translation(A)@Matrix.Rotation(.42,4,'Y')
    def nebel(d,p):
        w=noise.noise(p*2.1)+.5*noise.noise(p*4.6); band=max(0,1-abs(.55*d.z+.5*d.x-.35-.25*w)*1.9); return mi(mi(nacht,hx('#5a2ab8'),band*max(0,.75+w)),hx('#3aa0ff'),band**2*max(0,.35-w)*.9)
    lm=chitin('nebel',rau=.4,coat=.25,bump=.05,fleck=.08,glanz=.7); b_=lm.node_tree.nodes['Principled BSDF']; lm.node_tree.links.new([q for q in lm.node_tree.nodes if q.type=='VERTEX_COLOR'][0].outputs[0],b_.inputs['Emission Color']); b_.inputs['Emission Strength'].default_value=.7
    n=Netz(lm); f=lambda d,h=1:T@V((d.x*GR.x*h,d.y*GR.y*h,d.z*GR.z*h)); L=[]
    for i in range(97):
        w=[]
        for k in range(160): t=i/96*math.pi; q=k/160*TAU; d=V((S(t)*C(q),S(t)*S(q),C(t))); w.append(n.pt(f(d),nebel(d,d)))
        L.append(w)
    for i in range(96):
        for k in range(160): n.f.append((L[i][k],L[i+1][k],L[i+1][(k+1)%160],L[i][(k+1)%160]))
    n.fertig('leib'); st=Netz(glueh(stoff('stern',.3,0,bump=0),'#dfe8ff',5)); RS=random.Random(9)
    for i in range(420):
        z=RS.uniform(-1,1); q=RS.random()*TAU; r=math.sqrt(1-z*z); d=V((r*C(q),r*S(q),z)); st.kugel(f(d,1.0),.005+.016*RS.random()**4,(1,1,1),n=8)
    def stern(d,g,e=4):   # großer Zackenstern auf der Oberfläche
        d=d.normalized(); a=d.cross(V((0,1,.01))).normalized(); b=a.cross(d).normalized(); m0=st.pt(f(d,1.018),(1,1,1)); K=[st.pt(f((d+(a*C(i/(2*e)*TAU)+b*S(i/(2*e)*TAU))*(g if i%2==0 else g*.2)).normalized(),1.012),(1,1,1)) for i in range(2*e)]
        for i in range(2*e): st.f.append((m0,K[i],K[(i+1)%(2*e)]))
    for d,g in((V((.45,-.62,.62)),.20),(V((.8,.35,.5)),.13),(V((-.45,-.75,.4)),.12),(V((.55,-.75,.35)),.11),(V((-.2,-.95,.1)),.08),(V((.3,.3,.9)),.12)): stern(d,g)
    st.fertig('sterne')
    kb=lambda p,no:mi(mi(nacht,vio,max(0,no.z)*.7),(.002,.001,.008),max(0,-no.z)*.7); faerben(form('brust',[((.05,0,1.12),(.54,.46,.32),nacht),((.52,0,1.22),(.38,.38,.34),nacht),((-.45,0,1.14),(.16,.16,.16),nacht)],ch,.024,7),kb)
    au=Netz(glueh(stoff('augen',.05,0,1,bump=0,fleck=0),'#3ab0ff',2.6)); ri=Netz(chitin('rand',rau=.2,coat=.8))
    for x,y,z,r in((.86,.13,1.3,.085),(.74,.32,1.26,.065),(.74,.14,1.48,.06),(.58,.34,1.42,.05)):
        for e in(-1,1): d=V((x-.5,e*y,z-1.2)).normalized(); p=V((x,e*y,z)); ri.kugel(p-d*.03,r*1.28,(.006,.004,.02),n=20); au.kugel(p+d*.02,r,lambda d_,q:mi(hx('#1a5aff'),hx('#c8f4ff'),max(0,d_.dot(d))**2),n=20)
    if o.get('ruhig','0')=='1':   # halb geschlossene Lider: gleichgültiger Blick
        for x,y,z,r in((.86,.13,1.3,.085),(.74,.32,1.26,.065),(.74,.14,1.48,.06),(.58,.34,1.42,.05)):
            for e in(-1,1): d=V((x-.5,e*y,z-1.2)).normalized(); ri.kugel(V((x,e*y,z))+d*.022+V((-.004,0,r*.62)),(r*1.2,r*1.2,r*.82),hx('#1a1240'),n=24)
    else:
      for e in(-1,1): horn(ri,[(.93,e*.05,1.40),(.92,e*.2,1.43),(.82,e*.36,1.52),(.66,e*.46,1.68)],.06,(.01,.006,.03),hx('#8a9aff'))
    au.fertig('augen'); ri.fertig('rand'); kn=Netz(ch); za=Netz(glueh(stoff('zahn',.15,.2,.8,bump=.05),'#8ac8ff',.35))
    for e in(-1,1): kn.rohr([V((.78,e*.13,1.1)),V((.98,e*.15,1.0)),V((1.04,e*.13,.8))],[.13,.15,.09],nacht,16); za.rohr(bogen((1.05,e*.12,.79),(.92,e*.05,.4),.08,10,(1,0,0)),lambda t:.055*(1-t)+.002,hx('#eaf2ff'),12); kn.rohr([V((.64,e*.28,1.02)),V((.98,e*.42,1.16)),V((1.2,e*.36,.94)),V((1.28,e*.3,.7))],[.055,.06,.055,.02],vio,12)
    kn.fertig('klauen'); za.fertig('zahn'); be=Netz(chitin('klinge',rau=.28,coat=.5,bump=.04,fleck=.1,glanz=.8)); sil=hx('#b8c8ff')
    for i,(h,g,ft) in enumerate([((.36,.32,1.06),(1.2,1.0,1.3),(1.8,1.3,.03)),((.14,.34,1.06),(.24,1.2,1.85),(.42,1.7,.03)),((-.08,.32,1.06),(-.5,1.15,2.0),(-.9,1.6,.03)),((-.26,.26,1.08),(-1.1,.95,2.05),(-2.05,1.3,.03))]):
        for e in(-1,1):
            H=V((h[0],e*h[1],h[2])); g2=V((g[0],e*g[1]*.85,g[2])); f2=V((ft[0],e*ft[1]*.8,ft[2]))
            if AUF:
                if i==0 and o.get('ruhig','0')=='0': g2=H+V((.62,e*.55,.72 if e<0 else .5)); f2=g2+V((.95,-e*.05,.30 if e<0 else -.05))
                else: f2=DREHI@f2
            if LAUF: q=(PH+i*.5+(0 if e<0 else .5))*TAU; f2=f2+V((S(q)*.34,0,max(0,C(q))*.28)); g2=g2+V((S(q)*.15,0,max(0,C(q))*.12))
            klinge(be,H,g2,f2,.125,nacht,sil,e)
    be.fertig('beine'); se=glueh(stoff('seide',.4,.3,.3,bump=0,fleck=.05),'#cfe0ff',.06); k=Netz(se); tau_=Netz(glueh(stoff('tau',.03,0,1,bump=0,fleck=0,glanz=1),'#8ad4ff',.9)); M0=V((.46,0,1.56)); W_=[]; NZ=11
    for j in range(NZ):   # Seidenkrone: Nadeln, dazwischen gespannte Fäden mit Tau
        q=j/NZ*TAU; h_=(.95 if j in(0,) else .62 if j%2 else .8)*(1-.25*max(0,C(q)*0)); h_*=1.45; d=V((C(q)*.27,S(q)*.29,0)); P=[M0+d*(1+.95*t/14)+V((-.2*(t/14)**2,0,h_*t/14)) for t in range(15)]; k.rohr(P,lambda t:.045*(1-t)**.8+.005,hx('#f4f8ff'),10); tau_.kugel(P[-1],.036,hx('#aee4ff'),n=16); W_.append(P)
    for lv in(3,6,9):
        for j in range(NZ):
            a,b=W_[j][lv],W_[(j+1)%NZ][lv]; k.rohr(bogen(a,b,-.07,8),lambda t:.009,hx('#f4f8ff'),6)
            for u in(.3,.5,.7): tau_.kugel(a.lerp(b,u)+V((0,0,-.07*S(u*3.14)-.012)),.017,hx('#c8efff'),n=10)
    k.rohr([M0+V((C(i/40*TAU)*.27,S(i/40*TAU)*.29,0)) for i in range(41)],lambda t:.035,hx('#e8f0ff'),12); k.fertig('krone')
    m=stoff('schleier',.5,.2,0,bump=0,fleck=.05,haar=.4); glueh(m,'#9ab8ff',.12); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.3; n=Netz(m); g=Netz(se); L=[]; NU,NV=60,72   # Schleier von der Krone über den Rücken
    Ax,Zx=V((.3,0,1.8)),V((-2.9,0,1.5))
    for i in range(NU+1):
        t=i/NU; w=[]
        for c_ in range(NV+1): e=c_/NV*2-1; q=e*(1.0+.35*t); weit=.3+.95*t**.7; fa=S(e*15+t*3)*(.01+.06*t); mitte=Ax.lerp(Zx,t)+V((0,0,1.15*S(t**.8*2.9))); w.append(n.pt(mitte+V((fa*.4+.25*t*e*e,S(q)*(weit+fa),C(q)*(weit*.9+fa)-weit*.9)),hx('#dfe9ff')))
        L.append(w)
    for i in range(NU):
        for c_ in range(NV): n.f.append((L[i][c_],L[i][c_+1],L[i+1][c_+1],L[i+1][c_]))
    n.fertig('schleier'); Q=lambda i,c_:V(n.v[L[i][c_]])
    for c_ in(0,NV): g.rohr([Q(i,c_) for i in range(0,NU+1,3)],lambda t:.008,hx('#f0f5ff'),6)
    for i in(NU,):
        for c_ in range(0,NV,8): a,b=Q(i,c_),Q(i,c_+8); mi_=Q(max(0,i-3),c_+4); g.rohr([a,a.lerp(mi_,.6),mi_,mi_.lerp(b,.4),b],lambda t:.007,hx('#f0f5ff'),5); tau_.kugel(a,.02,hx('#c8efff'),n=10)
    g.fertig('faeden'); tau_.fertig('tau')
