# Drei Königinnen in 3D, Blick nach rechts (+X). Wird von modelle.py geladen: k_ameise, k_biene, k_spinne. Schalter: phase=0..1 (Lauf), krone=0/1, umhang=0/1, flug=0/1, larve=0/1, vorn=Grad (Drehung zum Betrachter), auf=Grad (bäumt sich auf, Vorderbeine hoch), hub=Höhe dazu, stich=0/1 (Biene krümmt den Stachel nach vorn)
PH=float(o.get('phase',-1)); LAUF=PH>=0 and o.get('flug','0')=='0'; FLUG=o.get('flug','0')=='1'; SO=o.get('soldat','0')=='1'; KR=o.get('krone','1')=='1' and not SO; UM=o.get('umhang','1')=='1' and not SO
AUF=math.radians(float(o.get('auf',0))); STICH=o.get('stich','0')=='1'; DREHP=Matrix.Translation((-.35,0,float(o.get('hub',0))))@Matrix.Rotation(-AUF,4,'Y')@Matrix.Translation((.35,0,0)); DREHI=DREHP.inverted(); SW=float(o.get('schwung',0))
def chitin(n,**k): return stoff(n,**{**dict(rau=.46,sss=.04,coat=.22,bump=.42,bs=34,fleck=.34,fs=6,glanz=.42),**k})
gold=lambda c='#ffb62e':(stoff('gold',.3,met=1,bump=.05,bs=30,fleck=.08),hx(c))
def form(name,K,m,vox=.03,glatt=6,teil=1):   # Kugeln zu einem Körper verschmelzen
    n=Netz(m)
    for a in K: n.kugel(*a[:3],*(a[3:] or (0,)),n=32)
    b=n.fertig(name); q=b.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=vox; q.use_smooth_shade=True; q=b.modifiers.new('g','SMOOTH'); q.factor=.6; q.iterations=glatt
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(b.evaluated_get(dg)); b.modifiers.clear(); b.data=me
    if 'c' in me.color_attributes: me.color_attributes.remove(me.color_attributes['c'])
    a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); return b
def faerben(b,f):
    me=b.data; a=me.color_attributes['c'].data
    for i,v in enumerate(me.vertices): a[i].color=(*f(v.co,v.normal),1)
def haare(P,l,c,w=.006,neig=(-.5,0,.1),m=None):   # feine Borsten auf der Oberfläche
    n=Netz(m or stoff('haar',.5,.1,bump=0,fleck=.15),False)
    for p,no in P:
        d=(V(no)+V(neig)+V((R.uniform(-.25,.25),R.uniform(-.25,.25),R.uniform(-.2,.2)))).normalized(); L=l*R.uniform(.6,1.25); a=d.cross(V((.3,.9,.2))).normalized()*w; e=d.cross(a).normalized()*w; p=V(p)-d*.01; k=c(p) if callable(c) else c; k0=tuple(v*.45 for v in k); i=[n.pt(p+a,k0),n.pt(p-a*.5+e*.87,k0),n.pt(p-a*.5-e*.87,k0),n.pt(p+d*L+V((0,0,-L*.18)),k)]; n.f+= [(i[0],i[1],i[3]),(i[1],i[2],i[3]),(i[2],i[0],i[3])]
    return n.fertig('haare')
def flaeche(b,n,f=lambda p,no:True):
    v=b.data.vertices; X=[]
    for _ in range(n*4):
        q=v[R.randrange(len(v))]
        if f(q.co,q.normal): X.append((tuple(q.co),tuple(q.normal)))
        if len(X)>=n: break
    return X
def hinterleib(m,A,L,H,B,neig,col,haut,ringe=6,spitz=1.0,name='hinten'):   # Ringe überlappen wie echte Rückenplatten
    n=Netz(m); hn=Netz(stoff('haut',.5,.4,.2,bump=.25,bs=60,fleck=.1)); T=Matrix.Translation(A)@Matrix.Rotation(neig,4,'Y'); prof=lambda t:(S(min(1,(t*1.0))**.72*math.pi)**.72)*(1-.12*t*spitz)
    for netz,f,fl in((hn,.955,0),(n,1,1)):
        G=[]
        for i in range(ringe*14+1):
            t=i/(ringe*14); u=t*ringe; j=int(min(ringe-1,u)); k=u-j; r=max(.004,prof(min(.999,max(.001,t))))
            if fl: r*=(1+.055*min(1,k*1.25)-.03*(k>.93)*((k-.93)/.07)-.02)
            w=[]
            for a in range(56):
                q=a/56*TAU; p=T@V((-L*t,S(q)*B*r*f,C(q)*H*r*f)); w.append(netz.pt(p,col(t,k,q,j) if fl else haut))
            G.append(w)
        for i in range(len(G)-1):
            for a in range(56): netz.f.append((G[i][a],G[i+1][a],G[i+1][(a+1)%56],G[i][(a+1)%56]))
    hn.fertig('haut'); return n.fertig(name)
def bein(n,h,g,f,w,c,seite,i,haar,gm=None,geh=1):   # Hüfte, Knie, Fuß
    h,g,f=V(h),V(g),V(f)
    if LAUF: q=(PH+i*.5+(0 if seite<0 else .5))*TAU*1; f.x+=S(q)*.3*geh; f.z+=max(0,C(q))*.26*geh; g.x+=S(q)*.14*geh; g.z+=max(0,C(q))*.12*geh
    if AUF and not FLUG:   # hintere Füße bleiben am Boden, das vorderste Paar greift an
        if i==0: hoch=(float(o.get('nah',.34)) if seite<0 else float(o.get('fern',-.02)))+SW*seite; h0=V(h); g=h0+V((.6,seite*.5,.34+hoch*.5)); f=g+V((.78,seite*.1,.1+hoch))
        else: f=DREHI@f; g=g.lerp((h+f)*.5+V((0,0,.55)),.35)
    if FLUG: s=S(PH*TAU+i)*.05; g=h+V((-.22+s,seite*.22,-.3)); f=g+V((-.45+s,seite*.02,-.42))
    d=lambda t,q:mi(c,tuple(v*.22 for v in c),.85*max(0,t-.55)*2.0+.3*(t<.08))
    m0=h.lerp(g,.16)+V((0,0,-.03)); n.kugel(h,w*1.35,c,n=16); n.rohr(bogen(h,g,.07,12),lambda t:w*(.66+.78*S(min(1,t*.86+.1)*3.0)**.8),d,16); n.kugel(g,w*.74,d(1,0),n=16)
    k=f.lerp(g,.24); n.rohr(bogen(g,k,.03,12),lambda t:w*(.5+.18*S(t*3.1)-.06*t),d,14); n.kugel(k,w*.44,d(1,0),n=12)
    v=V((1 if f.x>=h.x-.1 or i>1 else -1,seite*.25,0)).normalized(); fe=f+v*.13; T=[k.lerp(f,t) for t in(0,.5,.92)]+[f+v*.05+V((0,0,.012)),fe+V((0,0,.012))]
    for a,b in zip(T,T[1:]): n.rohr([a,a.lerp(b,.5),b],[w*.3,w*.36,w*.27],d,10)
    for e in(-1,1): n.rohr([fe,fe+v*.05+V((0,e*.03,.02)),fe+v*.085+V((0,e*.045,-.015))],[w*.17,w*.12,.002],tuple(x*.3 for x in c),7)
    for t in [j/16 for j in range(2,15)]:   # Dornen und Haare am Schienbein
        p=g.lerp(k,t); dd=(k-g).normalized(); haar.append((p+V((-.0,0,0)),V((-.8,seite*.3,.3))+dd*.5)); haar.append((p,V((.7,-seite*.3,-.2))+dd*.6)); p=h.lerp(g,t)+V((0,0,.07*S(t*3.1))); haar.append((p,(-.3,seite*.3,1)))
def fuehler(n,a,g,e,w,c,glut=None):
    n.rohr(bogen(a,g,.05,10),lambda t:w*(.8+.35*t),c,12); a,b=V(g),V(e); P=[a.lerp(b,i/11)+V((0,0,.13*S(i/11*3.1))) for i in range(12)]
    for i in range(11): m=P[i].lerp(P[i+1],.5); n.rohr([P[i],m,P[i+1]],[w*(.55+.035*i),w*(.95+.05*i),w*(.55+.035*i)],mi(c,hx('#ffb066'),i*.05),12)
    if glut: k=Netz(stoff('glut',.3,0,bump=0,fleck=0)); k.m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*hx(glut),1); k.m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.2; k.kugel(P[-1],w*1.35,hx(glut)); k.fertig('glut')
def stein3(p,r,c,n=(0,-1,0)):   # geschliffener Edelstein
    m=stoff('stein'+c,.12,0,.5,bump=0,fleck=0,glanz=.5); b=m.node_tree.nodes['Principled BSDF'].inputs; b['Emission Color'].default_value=(*hx(c),1); b['Emission Strength'].default_value=.12; k=Netz(m,False); p,z=V(p),V(n).normalized(); a=z.cross(V((1,0,.01))).normalized(); u=a.cross(z).normalized(); R1=[k.pt(p+a*C(i/8*TAU)*r*1.35+u*S(i/8*TAU)*r,hx(c)) for i in range(8)]; R2=[k.pt(p+z*r*.55+(a*C(i/8*TAU)*1.35+u*S(i/8*TAU))*r*.55,mi(hx(c),(1,1,1),.25)) for i in range(8)]
    for i in range(8): k.f.append((R1[i],R1[(i+1)%8],R2[(i+1)%8],R2[i]))
    k.f.append(tuple(R2)); k.fertig('stein')
def krone3(M,r,h,c,edel,zack=9):
    m,cc=gold(c); n=Netz(m); T=lambda q,z,f=1:M@V((C(q)*r*f,S(q)*r*f*.92,z)); 
    for z,w in((0,.026),(.115,.02)): n.rohr([T(i/48*TAU,z,1+z*.4) for i in range(49)],lambda t:w,cc,10)
    L=[[n.pt(T(i/64*TAU,z,1+z*.4+f),cc) for i in range(64)] for z,f in((0,0),(.115,0))]
    for i in range(64): n.f.append((L[0][i],L[0][(i+1)%64],L[1][(i+1)%64],L[1][i]))
    for j in range(zack):
        q=j/zack*TAU-1.571; g=1 if j==0 else (.62 if j%2 else .8); H=h*g; n.blatt([T(q,.1+H*t/10,1.05+.2*t/10*g) for t in range(11)],lambda t:.085*(1-t)**.8*(1+.5*S(t*3.1))+.003,cc,.5,T(q+.2,0)-T(q-.2,0),6); p=T(q,.1+H,1.05+.2*g); n.kugel(p+(M.to_3x3()@V((0,0,.012))),.024,cc,n=14)
        n.blatt([T(q,.1+H*t/10,1.05+.2*t/10*g-.03) for t in range(11)],lambda t:.085*(1-t)**.8*(1+.5*S(t*3.1))+.003,cc,.5,T(q-.2,0)-T(q+.2,0),6)
    b=n.fertig('krone'); 
    for j in range(zack): q=(j)/zack*TAU-1.571; p=T(q,.058,1.06); stein3(p,.036 if j else .05,edel,(p-(M@V((0,0,.058)))))
def umhang3(anf,ziel,br,c1,c2,saum,rund=1.72):   # Stoff mit schweren Falten über dem Hinterleib
    m=stoff('stoff',.72,.05,0,bump=.3,bs=90,fleck=.16,haar=.12,glanz=.15); n=Netz(m); g=Netz(gold(saum)[0]); A,Z=V(anf),V(ziel); L=[]; NU,NV=70,64; w0=(PH if PH>=0 else .15)*TAU
    for i in range(NU+1):
        t=i/NU; w=[]
        for k in range(NV+1):
            e=k/NV*2-1; q=e*(rund-.1*t); weit=br*(.34+.78*t**.65); fa=S(e*17+t*2.0+w0*1)*(.012+.055*t)+S(e*7-t*3+w0)*.03*t; mitte=A.lerp(Z,t)+V((0,0,.34*S(min(1,t*1.1)*2.7)-.05*t+.05*S(t*6+w0)*t)); p=mitte+V((fa*.4,S(q)*(weit+fa),C(q)*(weit*.92+fa)-weit*.92)); p.x+=.3*t*abs(e)**2+.1*t**6*S(e*25)-.05*t**4*C(e*9)
            rand=abs(e)>.975 or t>.982; k0=mi(hx(c1),hx(c2),t*.8+fa*3); w.append(n.pt(p,hx(saum) if rand else k0))
        L.append(w)
    for i in range(NU):
        for k in range(NV): n.f.append((L[i][k],L[i][k+1],L[i+1][k+1],L[i+1][k]))
    b=n.fertig('umhang'); q=b.modifiers.new('d','SOLIDIFY'); q.thickness=.012
    for R_ in([V(n.v[L[NU][k]]) for k in range(NV+1)],[V(n.v[L[i][0]]) for i in range(NU+1)],[V(n.v[L[i][NV]]) for i in range(NU+1)]): g.rohr(R_,lambda t:.014,hx(saum),8)
    g.fertig('saum')
LID=hx('#6e1408')
def auge3(p,r,c,no,pup=True,glanz=1):   # lebendiges Auge: Lederrand, Iris, Pupille, feuchte Kuppel
    p,z=V(p),V(no).normalized(); u=V((0,0,1)); a=z.cross(u).normalized(); u=a.cross(z).normalized(); m=stoff('auge'+c,.05,0,1,bump=0,fleck=.0,glanz=.8); m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*hx(c),1); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.12; n=Netz(m); L=[]
    for i in range(29):
        t=i/28*1.45; w=[]
        for k in range(64):
            q=k/64*TAU; d=a*C(q)*S(t)*1.08+u*S(q)*S(t)*.94+z*C(t)*.62; x=S(t)*C(q)*1.08; y=S(t)*S(q)*.94; pu=(x/.3)**2+(y/.66)**2<1 if pup else 0; f=(0.004,.002,.004) if pu else (tuple(v*.16 for v in hx(c)) if S(t)>.9 else mi(mi(hx(c),hx('#fff2a8'),.3*max(0,-S(q))),tuple(v*.35 for v in hx(c)),max(0,S(t)-.55)*1.9+.16*(S(q*30)>0))); w.append(n.pt(p+d*r,f))
        L.append(w)
    for i in range(28):
        for k in range(64): n.f.append((L[i][k],L[i+1][k],L[i+1][(k+1)%64],L[i][(k+1)%64]))
    n.fertig('auge')
    if o.get('lid','1')=='1':   # schweres Oberlid: ruhiger, stolzer Blick
        l=Netz(chitin('lid'+c)); L=[]
        for i in range(9):
            t=i/8; w=[]
            for k in range(33): q=(k/32-.5)*2.5; e=t*1.02-.02; h=.6-.2*S(q)*(1 if a.x>0 else -1); d=a*S(q)*1.2*(.98+.1*t)+u*(C(q)*(1.16*(1-t)+h*t)+.02)+z*(.12+.62*t*C(q)+.08*S(t*3.1)); w.append(l.pt(p+d*r,LID))
            L.append(w)
        for i in range(8):
            for k in range(32): l.f.append((L[i][k],L[i][k+1],L[i+1][k+1],L[i+1][k]))
        b=l.fertig('lid'); q=b.modifiers.new('d','SOLIDIFY'); q.thickness=.02
def larve3(p,s,t=0):
    n=Netz(stoff('larve',.4,.6,.3,bump=.1,bs=20,fleck=.06)); M=Matrix.Translation(p)@Matrix.Rotation(t,4,'Y')
    for i in range(10): u=i/9; q=(u-.5)*2.1; r=.15*(S((u*.86+.12)*3.0)**.6)*s; n.kugel(M@V((S(q)*.42*s,0,C(q)*.42*s-.3*s)),(r,r*1.05,r*1.08),mi(hx('#f2d8a0'),hx('#e0a050'),abs(u-.4)*.9),.04,2,24,i)
    k=M@V((S(1.12)*.44*s,0,C(1.12)*.42*s-.3*s)); n.kugel(k,.115*s,hx('#ffdca0'),n=24); n.fertig('larve',1); e=Netz(stoff('le',.08,0,1,bump=0,fleck=0))
    for sy in(-1,1): e.kugel(k+V((.055*s,sy*.075*s-.02*s,.035*s)),.03*s,(.01,.004,.008),n=16)
    e.fertig('augen'); l=bpy.data.lights.new('l','POINT'); l.energy=4*s; l.color=(1,.62,.22); l.shadow_soft_size=.2; b=bpy.data.objects.new('l',l); b.location=V(p)+V((0,-.35,.1)); sc.collection.objects.link(b)
def k_ameise(F=('#8c1d0c','#2a0706','#d2541a'),hinten=None,schmuck=None,kiefer=True):   # ohne Angaben Karmina; F, hinten, schmuck, kiefer für die gewöhnlichen Königinnen
    rot,tief,hell=(hx(q) for q in F); ch=chitin('chitin'); BL=0 if schmuck else UM
    hl=hinten(ch) if hinten else hinterleib(ch,(-.62,0,1.1),1.75,.62,.58,-.10,lambda t,k,q,j:mi(mi(rot,tief,.25+.5*max(0,-C(q))),hx('#ff9a3a'),max(0,(k-.84)/.16)*.6),hx('#f0923a'),6)
    if hl: haare(flaeche(hl,900,lambda p,n:n.z>-.4),.075,hx('#ffb870'),.0032)
    b=form('brust',[((.3,0,1.2),(.42,.31,.33),rot),((.02,0,1.12),(.3,.25,.25),rot),((-.22,0,1.06),(.2,.19,.2),rot),((.58,0,1.2),(.17,.19,.19),rot),((.18,0,1.36),(.22,.2,.15),rot)],ch,.022,7); faerben(b,lambda p,n:mi(mi(rot,hell,max(0,n.z)*.35),tief,max(0,min(.85,max(0,-n.z)*.7+.9*(abs(p.x-.13)<.014)+.9*(abs(p.x+.1)<.013))))); haare(flaeche(b,420,lambda p,n:n.z>0),.07,hx('#ffb870'),.003)
    s=form('stiel',[((-.45,0,1.04),(.1,.12,.12),rot),((-.52,0,1.2),(.065,.13,.17),rot),((-.62,0,1.06),(.1,.1,.1),rot)],ch,.018,4); faerben(s,lambda p,n:mi(rot,tief,max(0,-n.z)*.6))
    kf=form('kopf',[((1.02,0,1.4),(.36,.36,.33),rot),((.9,.12,1.5),(.25,.22,.24),rot),((.9,-.12,1.5),(.25,.22,.24),rot),((1.24,0,1.3),(.2,.27,.2),rot)],ch,.022,8); faerben(kf,lambda p,n:mi(mi(rot,hell,max(0,n.z)*.4+.25*max(0,p.x-1.1)),tief,max(0,-n.z)*.55+.6*(abs(p.y)<.008 and p.x<1.15)))
    haare(flaeche(kf,420,lambda p,n:n.z>-.2 and n.y>-.75),.06,hx('#ffc080'),.0028)
    if schmuck: auge_rund((1.06,-.31,1.45),.15,(.22,-1,.12)); auge_rund((1.06,.31,1.45),.15,(.22,1,.12))
    else: auge3((1.05,-.33,1.44),.125,'#ffa516',(.18,-1,.12))
    kn=Netz(stoff('horn',.3,.25,.6,bump=.2,bs=26,fleck=.15))   # Mandibeln mit Zähnen
    for e in(-1,1) if kiefer else():
        P=[V((1.3,e*.2,1.24)),V((1.48,e*.27,1.2)),V((1.64,e*.22,1.13)),V((1.72,e*.1,1.07)),V((1.72,e*.02,1.03))]
        if AUF: P=[V((1.28,e*.2,1.22)),V((1.44,e*.38,1.17)),V((1.62,e*.44,1.1)),V((1.76,e*.34,1.04)),V((1.8,e*.2,1.0))]   # Kiefer drohend offen
        kn.rohr(P,[.1,.105,.085,.05,.012],lambda t,q:mi(hx('#c8741c'),hx('#2a0e06'),max(0,t-.55)*1.9),16,.62)
        for j in range(5): t=.42+j*.12; p=P[int(t*4)].lerp(P[min(4,int(t*4)+1)],t*4%1); kn.rohr([p,p+V((-.02,-e*.05,-.03)),p+V((-.03,-e*.085,-.055))],[.032,.02,.002],hx('#3a1408'),8)
    if kiefer: kn.fertig('kiefer',1)
    f=Netz(ch)
    for e in(-1,1): fuehler(f,(1.2,e*.13,1.56),(1.36,e*.25-.02,2.02),(1.98,e*.32-.04,1.86),.034,rot,'#ffa040')
    be=Netz(ch); hr=[]
    for i,(h,g,ft) in enumerate([((.5,.18,1.03),(.86,.62,1.42),(1.24,.92,.03)),((.18,.2,.98),(.16,.78,1.36),(.2,1.14,.03)),((-.12,.18,.98),(-.62,.56,1.1),(-1.02,.98,.03))]):
        for e in(-1,1): bein(be,(h[0],e*h[1],h[2]),(g[0],e*g[1]*.72,g[2]),(ft[0],e*ft[1]*.62,ft[2]),.082,rot,e,i,hr)
    be.fertig('beine'); f.fertig('fuehler'); haare(hr,.075,hx('#4a140a'),.005,(0,0,0))
    if BL: umhang3((.42,0,1.5),(-1.95,0,1.12),.8,'#a30d12','#4a0410','#f0a020')
    if schmuck: schmuck()
    if SO or schmuck: return
    m,cc=gold(); g=Netz(m)   # Schulterstück
    for e in(-1,1):
        for j in range(3): c=V((.36-.1*j,e*(.27+.035*j),1.4-.05*j)); g.kugel(c,(.2-.02*j,.085,.15),cc,0,1,28)
        for j,q in enumerate((-.6,-.15,.3)): g.blatt([V((.3+q*.3,e*.3,1.45))+V((-.1-.1*j*.3+q*.1,e*.12,.42-.05*j))*t/8 for t in range(9)],lambda t:.075*(1-t)**.7*(1+.4*S(t*3))+.002,cc,.5,(1,0,.2),6)
    g.fertig('schulter')
    for e in(-1,1): stein3((.38,e*.37,1.42),.055,'#ff3a1a',(0,e,.15))
    if KR: krone3(Matrix.Translation((.93,0,1.71))@Matrix.Rotation(.08,4,'Y'),.235,.46,'#ffb62e','#ff2a1a')
    if o.get('larve','0')=='1': larve3((1.86,-.05,1.02),.8,.3)
def fluegel3(h,L,B,richt,neig,adern,c1,c2,m,am):   # durchsichtiger Flügel mit Adern
    n=Netz(m); h,d=V(h),V(richt).normalized(); a=(V(neig)-d*V(neig).dot(d)).normalized(); up=d.cross(a); f=lambda t,e:h+d*L*t+a*B*(e*(S(min(1,t*.93+.04)*3.0)**.62)+.18*t)+up*(.05*S(t*3)+.025*S(e*4+t*9)); G=[[n.pt(f(i/40,k/12*2-1),mi(hx(c1),hx(c2),(i/40)**1.5)) for k in range(13)] for i in range(41)]
    for i in range(40):
        for k in range(12): n.f.append((G[i][k],G[i][k+1],G[i+1][k+1],G[i+1][k]))
    n.fertig('fluegel'); v=Netz(am); r=lambda P,w:v.rohr(P,lambda t:w*(1-.7*t),hx(adern),6); T=[j/24 for j in range(25)]; r([f(t,-1) for t in T],.017); r([f(t,1) for t in T],.007)
    for e0,e1,tz in((-.3,-.72,.96),(0,-.28,.98),(.2,.25,.97),(.4,.72,.8)): r([f(t*tz,e0+(e1-e0)*t) for t in T],.012)
    for t0,e0,e1 in((.3,-1,-.45),(.45,-.5,-.15),(.38,-.15,.2),(.55,.25,.55),(.62,-1,-.55),(.7,-.6,-.26),(.75,-.26,.24),(.84,-.95,-.65),(.5,.5,.98)): r([f(t0+.05*S(j/6*3.1),e0+(e1-e0)*j/6) for j in range(7)],.007)
    v.fertig('adern')
def fluegelstoff():
    m=stoff('membran',.18,0,.6,bump=0,fleck=.08,glanz=.6); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.46; return m
def waben_auge(p,r,no,c1,c2):   # Facettenauge
    m=stoff('facette',.12,0,1,bump=.75,bs=20,fleck=.05,art='voronoi',glanz=.7); n=Netz(m); n.kugel(p,r,lambda d,q:mi(hx(c1),hx(c2),max(0,min(1,.45-d.z*.75))),0,1,48); n.fertig('auge')
def schultern(c,edel,x=.36,y=.27,z=1.4,s=1):
    m,cc=gold(c); g=Netz(m)
    for e in(-1,1):
        for j in range(3): g.kugel(V((x-.1*j*s,e*(y+.035*j),z-.05*j)),((.2-.02*j)*s,.085*s,.15*s),cc,0,1,28)
        for j,q in enumerate((-.6,-.15,.3)): g.blatt([V((x-.06+q*.3*s,e*(y+.03),z+.05))+V((-.1-.03*j+q*.1,e*.12,.42-.05*j))*s*t/8 for t in range(9)],lambda t:.075*s*(1-t)**.7*(1+.4*S(t*3))+.002,cc,.5,(1,0,.2),6)
    g.fertig('schulter')
    for e in(-1,1): stein3((x+.02,e*(y+.1*s),z+.02),.055*s,edel,(0,e,.15))
def k_biene():
    global LID; LID=hx('#5a2c0a'); gelb,braun,dkl=hx('#e8960e'),hx('#4a2408'),hx('#1a0a04'); ch=chitin('chitin',rau=.4)
    st=lambda t,k,q,j:mi(gelb,dkl,1 if k>.52 else 0) if t<.86 else dkl
    BN=-1.15 if STICH else -.2; hl=hinterleib(ch,(-.42,0,1.16),1.75,.56,.56,BN,st,hx('#c87a18'),6); haare(flaeche(hl,2600,lambda p,n:n.z>-.6),.085,lambda p:hx('#ffd068'),.0036)
    sp=Netz(chitin('stachel',rau=.25)); T=Matrix.Translation((-.42,0,1.16))@Matrix.Rotation(BN,4,'Y'); sp.rohr([T@V((-1.72,0,0)),T@V((-1.9,0,.0)),T@V((-2.05,0,-.03))],[.035,.02,.001],hx('#2a1006'),10); sp.fertig('stachel')
    b=form('brust',[((.18,0,1.26),(.46,.42,.42),braun),((-.2,0,1.16),(.2,.2,.2),braun),((.6,0,1.24),(.16,.17,.17),braun)],ch,.026,6); faerben(b,lambda p,n:braun); haare(flaeche(b,5200,lambda p,n:p.x>-.28),.2,lambda p:mi(hx('#d8850e'),hx('#ffd87a'),max(0,min(1,(p.z-1.0)*1.3+R.uniform(-.2,.3)))),.0062,(-.35,0,.12))
    kf=form('kopf',[((1.0,0,1.36),(.3,.36,.35),braun),((1.12,0,1.14),(.2,.22,.24),braun)],ch,.022,7); faerben(kf,lambda p,n:mi(mi(braun,hx('#8a4a10'),max(0,n.z)*.5),gelb,.95*(p.x>1.16 and p.z<1.27 and abs(p.y)<.16))); haare(flaeche(kf,1500,lambda p,n:n.z>-.1 and abs(n.y)<.8),.1,hx('#f0b040'),.0036,(-.2,0,.2))
    for e in(-1,1): waben_auge((.99,e*.27,1.38),(.17,.115,.27),(0,e,0),'#2a0c06','#c8560e')
    kn=Netz(stoff('horn',.3,.2,.6,bump=.2,bs=26))
    for e in(-1,1): kn.rohr([V((1.2,e*.13,1.02)),V((1.3,e*.12,.95)),V((1.34,e*.02,.9))],[.055,.05,.015],hx('#8a4410'),12,.7)
    kn.rohr([(1.18,0,1.0),(1.24,0,.84),(1.2,0,.7)],[.035,.026,.01],hx('#b8641a'),10); kn.fertig('kiefer',1)
    f=Netz(ch)
    for e in(-1,1): fuehler(f,(1.25,e*.09,1.44),(1.42,e*.2,1.78),(1.9,e*.3,1.62),.032,dkl,'#ffd84a')
    be=Netz(ch); hr=[]
    for i,(h,g,ft) in enumerate([((.42,.2,1.0),(.7,.6,1.12),(1.0,.8,.03)),((.14,.22,.94),(.12,.72,1.05),(.12,.98,.03)),((-.12,.2,.96),(-.46,.66,1.06),(-.82,.92,.03))]):
        for e in(-1,1): bein(be,(h[0],e*h[1],h[2]),(g[0],e*g[1]*.75,g[2]),(ft[0],e*ft[1]*.66,ft[2]),.088,mi(dkl,braun,.45),e,i,hr)
    be.fertig('beine'); f.fertig('fuehler'); haare(hr*3,.11,hx('#c8821a'),.005,(0,0,0))
    m=fluegelstoff(); am=stoff('ader',.45,.1,.3,bump=0); s=S(PH*TAU)*.95 if FLUG else 0
    for e in(-1,1):
        fluegel3((.12,e*.24,1.6),2.15,.36,(-.82,e*.42,.52+s*.9),(.25,e*.9,-.25) if FLUG else (.45,e*.55,.7),'#6a3208','#fff0b8','#f0a030',m,am); fluegel3((-.08,e*.26,1.5),1.45,.27,(-.9,e*.5,.22+s*.75),(.25,e*.9,-.25) if FLUG else (.4,e*.6,.6),'#6a3208','#ffe8a0','#e89020',m,am)
    if SO: return
    schultern('#ffc02a','#ff7a14',.42,.36,1.42,.85)
    if KR: krone3(Matrix.Translation((.94,0,1.69))@Matrix.Rotation(.08,4,'Y'),.235,.46,'#ffc22e','#ff7a14')
    if o.get('larve','0')=='1': larve3((.55,-.42,.62),.78,.2)
def k_spinne():
    global LID; LID=hx('#241a52'); vio,dkl,hell=hx('#33277a'),hx('#0c0824'),hx('#7a70d8'); ch=chitin('chitin',rau=.42)
    n=Netz(ch); T=Matrix.Translation((-1.15,0,1.2))@Matrix.Rotation(.12,4,'Y')
    def mu(d,p):
        q=T.inverted()@p; a=abs(q.y); z=q.z>.1; lin=abs(a-(.16+.09*S(q.x*7)))<.026 and z; st=max(0,1-((q.x-.1)/.34)**2-(a/.075)**2)>0 or max(0,1-((q.x-.1)/.075)**2-(a/.3)**2)>0; g=mi(mi(dkl,vio,.55+.45*d.z),hell,.25*max(0,d.z)+.2*noise.noise(p*6)); return hx('#dfe8ff') if (st and z) else mi(g,hx('#aab8ff'),.8) if lin else g
    n.kugel((0,0,0),(1,1,1),(0,0,0),0,1,3) if False else None
    X=len(n.v); n.kugel((-1.15,0,1.2),(.98,.64,.58),mu,.03,1.2,96,2); hl=n.fertig('leib'); haare(flaeche(hl,3800,lambda p,no:no.z>-.7),.09,lambda p:mi(vio,hx('#c0c4ff'),R.random()*.8),.0034,(-.6,0,.1))
    b=form('brust',[((.05,0,1.06),(.5,.42,.28),vio),((.5,0,1.14),(.32,.31,.29),vio),((-.42,0,1.08),(.14,.14,.14),vio)],ch,.024,7); faerben(b,lambda p,no:mi(mi(vio,hell,max(0,no.z)*.35),dkl,max(0,-no.z)*.7+.7*(abs(p.y)<.02 and p.x<.35 and no.z>0))); haare(flaeche(b,1700,lambda p,no:no.z>0),.08,hx('#a8a4f0'),.0032)
    auge3((.64,-.27,1.22),.115,'#3aa8ff',(.35,-1,.1)); auge3((.64,.27,1.22),.115,'#3aa8ff',(.35,1,.1)); k=Netz(stoff('perle',.05,0,1,bump=0,fleck=0))
    for x,y,z,r in((.8,.13,1.24,.058),(.6,.2,1.38,.05),(.74,.09,1.37,.042),(.46,.25,1.36,.036)):
        for e in(-1,1): k.kugel((x,e*y,z),r,lambda d,p:mi(hx('#1a4a9a'),hx('#8ad8ff'),max(0,d.z)),0,1,20)
    k.fertig('perlen'); kn=Netz(ch); za=Netz(stoff('zahn',.2,.2,.8,bump=.05))
    for e in(-1,1): kn.rohr([V((.76,e*.1,1.08)),V((.9,e*.11,.98)),V((.94,e*.1,.8))],[.1,.11,.07],vio,16); za.rohr(bogen((.95,e*.09,.79),(.86,e*.05,.56),.05,8,(1,0,0)),lambda t:.04*(1-t)+.002,hx('#dfe6ff'),12); kn.rohr([V((.62,e*.24,1.0)),V((.92,e*.34,1.12)),V((1.12,e*.3,.92)),V((1.18,e*.27,.72))],[.045,.05,.045,.03],mi(vio,hell,.2),12); kn.kugel((1.18,e*.27,.7),.05,dkl,n=16)
    kn.fertig('klauen',1); za.fertig('zahn'); be=Netz(ch); hr=[]
    for i,(h,g,ft) in enumerate([((.36,.3,1.0),(1.2,.95,1.12),(1.8,1.25,.03)),((.14,.32,1.0),(.2,1.1,1.5),(.36,1.6,.03)),((-.08,.3,1.0),(-.5,1.05,1.62),(-.85,1.5,.03)),((-.26,.24,1.02),(-1.1,.84,1.72),(-1.95,1.2,.03))]):
        for e in(-1,1): bein(be,(h[0],e*h[1],h[2]),(g[0],e*g[1]*.8,g[2]),(ft[0],e*ft[1]*.75,ft[2]),.078,mi(vio,dkl,.25),e,i,hr,geh=1.05)
    be.fertig('beine'); haare(hr*3,.1,hx('#8a86d8'),.0045,(0,0,0))
    if SO: return
    if UM: umhang3((.2,0,1.4),(-2.25,0,1.2),.86,'#23248a','#0a0830','#c8d2f4',1.12)
    schultern('#c8d2f4','#4ab8ff',.2,.36,1.24,.8)
    if KR: krone3(Matrix.Translation((.52,0,1.42))@Matrix.Rotation(.1,4,'Y'),.215,.5,'#ccd6f8','#3aa8ff')
    if o.get('larve','0')=='1': larve3((-1.15,-.1,2.28),.85,.1)
def k_netz():   # Netzherrin: Ameisenkörper, Flügel aus Seide, Hinterleib aus leuchtenden Waben
    rot,tief,hell=hx('#4a1a5e'),hx('#160620'),hx('#9a4ab0'); ch=chitin('chitin')
    def wabe(t,k,q,j):
        u,v=t*9.5,q*3.2; r=round(v/.87); a=u-(.5 if r%2 else 0); d=max(abs(a-round(a)),abs(v-r*.87)*1.1); return mi(hx('#ffc44a'),hx('#3a1408'),max(0,min(1,(d-.3)*9)))
    hl=hinterleib(ch,(-.62,0,1.1),1.95,.72,.72,-.06,wabe,hx('#ffb03a'),3)
    lm=stoff('wabenglut',.2,.3,.8,bump=0,fleck=0); lm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*hx('#ff9a1e'),1); lm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55; g=Netz(lm)
    for i in range(5):
        for e in range(-2,3):
            if abs(e)==2 and i in(0,4): continue
            x=-1.0-i*.28-(.14 if e%2 else 0); w=1-((x+1.62)/1.15)**2; y=e*.24
            if w>0 and abs(y)<.6*w: g.kugel((x,y,1.13+.6*max(.05,w-(y/.72)**2)**.5),(.1,.1,.035),hx('#e8860e'),0,1,18)
    g.fertig('zellen')
    b=form('brust',[((.3,0,1.2),(.42,.33,.33),rot),((.02,0,1.12),(.3,.27,.25),rot),((-.22,0,1.06),(.2,.19,.2),rot),((.58,0,1.2),(.17,.19,.19),rot),((.18,0,1.36),(.22,.2,.15),rot)],ch,.022,7); faerben(b,lambda p,n:mi(mi(rot,hell,max(0,n.z)*.4),tief,max(0,min(.85,max(0,-n.z)*.7+.9*(abs(p.x-.13)<.014))))); haare(flaeche(b,900,lambda p,n:n.z>0),.1,hx('#e0c8ff'),.0034)
    s=form('stiel',[((-.45,0,1.04),(.1,.12,.12),rot),((-.52,0,1.2),(.065,.13,.17),rot),((-.62,0,1.06),(.1,.1,.1),rot)],ch,.018,4); faerben(s,lambda p,n:rot)
    kf=form('kopf',[((1.02,0,1.4),(.36,.38,.33),rot),((.9,.14,1.5),(.25,.22,.24),rot),((.9,-.14,1.5),(.25,.22,.24),rot),((1.24,0,1.3),(.2,.27,.2),rot)],ch,.022,8); faerben(kf,lambda p,n:mi(mi(rot,hell,max(0,n.z)*.45),tief,max(0,-n.z)*.55))
    au=Netz(stoff('glut2',.1,0,1,bump=0,fleck=0)); 
    for q,(x,y,z,r) in enumerate([(1.12,.27,1.55,.085),(1.24,.15,1.55,.07),(1.0,.34,1.52,.06),(1.3,.05,1.5,.045)]):
        for e in(-1,1): au.kugel((x,e*y,z),r,hx('#7af0ff'),n=20)
    k=au.m.node_tree.nodes['Principled BSDF']; k.inputs['Emission Color'].default_value=(*hx('#3ad8ff'),1); k.inputs['Emission Strength'].default_value=1.2; au.fertig('augen')
    kn=Netz(stoff('horn',.3,.25,.6,bump=.2,bs=26,fleck=.15))
    for e in(-1,1): kn.rohr([V((1.3,e*.2,1.24)),V((1.5,e*.3,1.2)),V((1.7,e*.24,1.13)),V((1.82,e*.08,1.05))],[.1,.1,.07,.008],lambda t,q:mi(hx('#e8e0ff'),hx('#2a0e3a'),max(0,t-.5)*1.8),16,.62)
    kn.fertig('kiefer',1); f=Netz(ch)
    for e in(-1,1): fuehler(f,(1.2,e*.13,1.56),(1.4,e*.42,1.9),(1.98,e*.62,1.76),.034,rot,'#7af0ff')
    be=Netz(ch); hr=[]
    for i,(h,g,ft) in enumerate([((.5,.18,1.03),(.95,.78,1.42),(1.5,1.3,.03)),((.18,.2,.98),(.2,1.0,1.36),(.3,1.66,.03)),((-.12,.18,.98),(-.62,.86,1.1),(-1.1,1.46,.03))]):
        for e in(-1,1): bein(be,(h[0],e*h[1],h[2]),(g[0],e*g[1],g[2]),(ft[0],e*ft[1],ft[2]),.088,rot,e,i,hr)
    be.fertig('beine'); f.fertig('fuehler'); haare(hr,.09,hx('#c8a8f0'),.005,(0,0,0))
    m=fluegelstoff(); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.34; am=stoff('ader',.45,.1,.3,bump=0)
    for e in(-1,1): fluegel3((.12,e*.24,1.7),2.5,.5,(-.8,e*.72,.12),(.6,e*.8,0),'#ffffff','#dfe8ff','#b8c8ff',m,am); fluegel3((-.08,e*.26,1.62),1.7,.36,(-.62,e*.95,.06),(.8,e*.6,0),'#ffffff','#dfe8ff','#b8c8ff',m,am)
    krone3(Matrix.Translation((.93,0,1.71)),.25,.46,'#eef2ff','#ffb02a')
def k_krone(): krone3(Matrix(),.6,1.05,'#ffb62e','#ff2a1a')
def larve(): larve3((0,0,.5),1.6,.15)
KIND=False   # True: frisch geschlüpft, ohne Schmuck und mit kleinem Hinterleib (Film)
# Die drei gewöhnlichen Königinnen der Wahl im Kokon, Vorlage tools/entwurf-lobby/koenigin8.js (mutter, graber, sammler)
def bluete(p,r,c,mitte,no):   # fünf runde Blütenblätter um eine Mitte
    m=stoff('bluete',.6,.35,0,bump=.12,bs=40,fleck=.08); n=Netz(m); no=V(no).normalized(); a=no.orthogonal().normalized(); b=no.cross(a); p=V(p)
    for k in range(5):
        q=k/5*TAU+R.uniform(-.1,.1); d=a*C(q)+b*S(q); s=no.cross(d); n.blatt([p+d*r*t/7+no*r*.28*S(t/7*2.6) for t in range(8)],lambda t:r*.46*S(min(1,t*.86+.12)*math.pi)**.6+.001,lambda t,e:mi(hx(c),hx('#ffffff'),t*.35),.18,s,4)
    n.fertig('bluete'); g=Netz(stoff('mitte',.7,.2,0,bump=.5,bs=80)); g.kugel(p+no*r*.12,(r*.26,)*3,hx(mitte),0,1,14); g.fertig('mitte')
def auge_rund(p,r,no):   # großes dunkles Auge wie bei der Larve, freundlich und wach
    no=V(no).normalized(); p=V(p); n=Netz(stoff('auge',.07,.05,1,bump=0,fleck=0,glanz=.9)); n.kugel(p,(r,r*.72,r*1.08),lambda d,q:mi(hx('#0b0403'),hx('#6a2d14'),max(0,-d.z-.15)*.8),0,1,32); n.fertig('auge')
    w=Netz(stoff('glanzpunkt',.3,0,0,bump=0,fleck=0)); w.kugel(p+no*r*.6+V((.045,0,.062)),(r*.26,r*.14,r*.26),hx('#ffffff'),0,1,16); w.kugel(p+no*r*.66+V((-.03,0,-.05)),(r*.12,r*.08,r*.12),hx('#ffe9cf'),0,1,12); w.fertig('glanzpunkt')
def zangen(c1,c2):   # schlanke, gebogene Kiefer mit Zähnen, leicht offen, damit sie nicht wie ein Schnabel wirken
    k=Netz(stoff('horn',.32,.2,.5,bump=.25,bs=28,fleck=.15))
    for e in(-1,1):
        P=[V((1.22,e*.17,1.2)),V((1.36,e*.31,1.13)),V((1.52,e*.33,1.0)),V((1.63,e*.23,.89)),V((1.65,e*.08,.82))]; k.rohr(P,[.085,.085,.066,.042,.006],lambda t,q:mi(hx(c1),hx(c2),max(0,t-.35)*1.5),16,.7)
        for j in range(4): t=.5+j*.12; p=P[int(t*4)].lerp(P[min(4,int(t*4)+1)],t*4%1); k.rohr([p,p+V((-.03,-e*.05,-.03)),p+V((-.05,-e*.09,-.05))],[.03,.02,.002],hx(c2),8)
    k.fertig('kiefer',1)
def kranz(z=1.66,x=.93,r=.27): return [(V((x+C(q)*r*.95,S(q)*r,z+.05*C(q)+.03*S(3*q))),V((C(q)*.6,S(q)*.8,.75))) for q in [k/11*TAU for k in range(11)]]
def k_mutter():
    def hi(m):
        a,b,d=hx('#f2a596'),hx('#8e2f26'),hx('#5a1713')
        h=hinterleib(m,(-.62,0,1.12),*((1.55,.58,.55) if KIND else (2.15,.86,.82)),-.06,lambda t,k,q,j:mi(mi(a,hx('#ffd5c6'),max(0,C(q))*.45),mi(b,d,max(0,-C(q))*.6),max(0,min(1,(k-.58)/.1))),hx('#ffcdbb'),6,.7); haare(flaeche(h,900,lambda p,n:n.z>-.2),.085,hx('#ffe0cc'),.0034)
    def sch():
        g=Netz(stoff('ranke',.7,.2,0,bump=.4,bs=40)); P=[p-n*.03 for p,n in kranz()]; g.rohr(P+[P[0]],[.018]*12,hx('#4f7a2a'),8); g.fertig('ranke',1)
        for i,(p,n) in enumerate(kranz()): bluete(p,.085+.016*(i%3),('#ffffff','#ffd257','#f58aa8')[i%3],('#f2a81e','#b5541a','#ffe07a')[i%3],n)
    k_ameise(('#8a3026','#30100c','#c8674c'),hi,lambda:(KIND or sch(),zangen('#a8482c','#2c0c07')),False)
def brocken(p,r,c,m,s=0):   # ein echter Kiesel: Kugel mit Beulen
    n=Netz(m); n.kugel(p,(r,r*R.uniform(.75,1),r*R.uniform(.6,.85)),c,.16,1.7/r*.35,20); n.fertig('kiesel')
def k_graeber():
    def hi(m):
        a,b=hx('#6d4f33'),hx('#2c1c11')
        h=hinterleib(m,(-.62,0,1.1),*((1.45,.54,.51) if KIND else (1.75,.66,.62)),-.10,lambda t,k,q,j:mi(mi(a,b,.15+.55*max(0,-C(q))),hx('#c9a573'),max(0,(k-.86)/.14)*.7),hx('#b98f5e'),6); haare(flaeche(h,700,lambda p,n:n.z>-.4),.07,hx('#d9b98a'),.0032)
        st=stoff('kies',.85,.05,0,bump=.6,bs=26,fleck=.35)   # Erdkrumen haften auf dem Rücken
        for i,(p,no) in enumerate(flaeche(h,16 if KIND else 54,lambda p,n:n.z<-.62)): brocken(V(p)-V(no)*.02,R.uniform(.035,.085),hx(('#6f5136','#8a6a48','#54402e')[i%3]),st)
    def sch():
        k=Netz(stoff('schaufel',.38,.2,.5,bump=.35,bs=30,fleck=.2))   # breite Grabkiefer mit Zacken
        for e in(-1,1):
            P=[V((1.28,e*.2,1.24)),V((1.46,e*.33,1.2)),V((1.68,e*.34,1.08)),V((1.86,e*.22,.94)),V((1.92,e*.06,.86))]; k.rohr(P,[.12,.17,.2,.16,.03],lambda t,q:mi(hx('#efd9a6'),hx('#7a5226'),max(0,t-.62)*1.6+.35*max(0,-S(q))),20,.5)
            for j in range(4): t=.45+j*.14; p=P[int(t*4)].lerp(P[min(4,int(t*4)+1)],t*4%1); k.rohr([p+V((0,-e*.05,-.06)),p+V((.02,-e*.1,-.13)),p+V((.03,-e*.12,-.2))],[.05,.034,.004],hx('#a87a3c'),10)
        k.fertig('kiefer',1)
        if KIND: return
        st=stoff('kiesel',.55,.05,.25,bump=.35,bs=22,fleck=.2)   # Krone aus blanken Kieseln
        for i in range(9):
            q=i/9*TAU; brocken((.93+C(q)*.235,S(q)*.25,1.71+.03*C(q)),.07,hx(('#cfc7ba','#a89a88','#e6e0d4')[i%3]),st)
        for i in range(4): q=i/4*TAU+.5; brocken((.92+C(q)*.11,S(q)*.12,1.81),.068,hx(('#dcd5c8','#b5a896')[i%2]),st)
        brocken((.92,0,1.91),.075,hx('#f2ede2'),st)
    k_ameise(('#5d4029','#21140c','#94704a'),hi,sch,False)
def k_sammler():
    def hi(m):   # praller Honigbauch, die Rückenplatten sind auseinandergedrückt
        A,L=(V((-1.22,0,1.12)),(.70,.60,.61)) if KIND else (V((-1.52,0,1.22)),(1.0,.9,.92)); h=Netz(stoff('honig',.24,.6,.35,bump=.05,bs=9,fleck=.16,fs=2.2,glanz=.5)); h.kugel(A,L,lambda d,p:mi(mi(hx('#f59a12'),hx('#ffc545'),max(0,d.z)**2*.7),hx('#a84a05'),max(0,min(1,-d.z*.75+.45*max(0,abs(d.x)-.55)))),.02,1.5,64); h.fertig('honig')
        pl=Netz(m)
        for j,x in enumerate((.72,.3,-.14,-.56,-.86)):
            r=math.sqrt(max(0,1-x*x)); G=[]
            for i in range(9):
                u=x+(i/8-.5)*(.2-.02*j); rr=math.sqrt(max(.0,1-u*u)); G.append([pl.pt(A+V((u*L[0]*1.0,S(q)*rr*L[1],C(q)*rr*L[2]))*(1.012+.018*S(i/8*math.pi)),mi(hx('#8a4a16'),hx('#4a2208'),abs(i/8-.5)*1.4)) for q in [(k/16-.5)*1.5*(1-.35*abs(i/8-.5)*2) for k in range(17)]])
            for i in range(8):
                for k in range(16): pl.f.append((G[i][k],G[i][k+1],G[i+1][k+1],G[i+1][k]))
        pl.fertig('platten')
        if not KIND:
            l=bpy.data.lights.new('honiglicht','POINT'); l.energy=14; l.color=(1,.55,.12); l.shadow_soft_size=.3; q=bpy.data.objects.new('honiglicht',l); q.location=A; sc.collection.objects.link(q)
    def sch():
        n=Netz(stoff('loewenzahn',.6,.3,0,bump=.1,bs=40,fleck=.1)); M=V((.93,0,1.9)); st=Netz(stoff('stiel2',.6,.2,0)); st.rohr([(.95,0,1.68),(.94,0,1.78),(.93,0,1.88)],[.035,.03,.045],hx('#7f9a3a'),10); st.fertig('blumenstiel',1)
        for i in range(150):
            z=1-i/150*1.15; q=i*2.39996; rr=math.sqrt(max(0,1-z*z)); d=V((C(q)*rr,S(q)*rr,z)).normalized(); l=.2+.05*(1-z); n.blatt([M+d*l*t/4+V((0,0,.03*(t/4)**2)) for t in range(5)],lambda t:.019*(1-.35*t),mi(hx('#ffcf2a'),hx('#f29a10'),max(0,1-z)*.7),.3,d.orthogonal(),2)
        n.fertig('loewenzahn')
    k_ameise(('#8a4a1c','#2e1506','#c9772c'),hi,lambda:(KIND or sch(),zangen('#a4561c','#2a1205')),False)
exec(open(__file__.replace('modelle.py','reich.py')).read())
globals()[N]()
if 'vorn' in o or AUF:
    e=bpy.data.objects.new('dreh',None); sc.collection.objects.link(e)
    for b in [b for b in sc.objects if b.parent is None and b is not e]: b.parent=e
    e.matrix_world=Matrix.Rotation(-math.radians(float(o.get('vorn',0))),4,'Z')@DREHP
