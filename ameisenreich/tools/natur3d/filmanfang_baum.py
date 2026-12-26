# Der Weltenbaum für filmanfang.py: Stamm mit Nische und Bernsteinherz, Wurzeln, Krone, Wiese. stimmung='tag' oder 'nacht'
HERZ=V((.05,-5.15,4.35)); HR=1.18
def stammradius(z): return 4.3+2.3*math.exp(-max(0,z)/1.5)-.030*max(0,z)
def stammpunkt(z,q):   # q=-pi/2 ist vorn
    f=1+.050*S(q*13+1.6*noise.noise(V((C(q)*1.5,S(q)*1.5,z*.22))))+.028*S(q*31+3*noise.noise(V((C(q)*2,S(q)*2,z*.5))))+.09*noise.noise(V((C(q)*1.2,S(q)*1.2,z*.13+4)))+.11*math.exp(-max(0,z)/1.1)*S(q*7+.8)
    r=stammradius(z)*f; p=V((C(q)*r,S(q)*r,z)); d=math.hypot((p.x-HERZ.x)/1.75,(z-HERZ.z)/2.05) if S(q)<0 else 9; d+=.16*noise.noise(V((p.x*1.1,z*1.1,2)))
    if d<1: p.y+=2.5*(1-d**2.6)**.55
    elif d<1.35: p.y-=.42*(1-abs(d-1.13)/.22) if abs(d-1.13)<.22 else 0
    return p,d
ASTP=[]
def welt(stimmung):
    tag=stimmung=='tag'; rg=random.Random(8); A,B_,K_=(hx('#3a2410'),hx('#8a5c2c'),hx('#c8965a')) if tag else (hx('#12131c'),hx('#2c2d3c'),hx('#5a6178'))
    m=Netz(stoff('borke',.92,bump=.9,bs=7,fleck=.3,fs=2)); NZ,NQ_=170,260; G=[]
    for j in range(NZ+1):
        z=-.4+34*(j/NZ)**1.45; w=[]
        for i in range(NQ_):
            q=i/NQ_*TAU; p,d=stammpunkt(z,q); furche=max(0,S(q*13+1.6*noise.noise(V((C(q)*1.5,S(q)*1.5,z*.22)))))**.7; c=mi(A,B_,.15+.75*furche+.3*noise.noise(p*.6)); c=mi(c,K_,max(0,.35*noise.noise(p*1.7+V((3,0,0)))))
            if d<1: c=mi(hx('#5a2c0c') if tag else hx('#140e14'),c,d**6)
            if tag and z<5 and noise.noise(p*.55+V((9,9,0)))>.12: c=mi(c,hx('#5c7a24'),min(.8,(noise.noise(p*.55+V((9,9,0)))-.12)*3)*(1-z/5))
            w.append(_pt(m,p,tuple(max(0,v) for v in c)))
        G.append(w)
    for j in range(NZ):
        for i in range(NQ_): m.f.append((G[j][i],G[j][(i+1)%NQ_],G[j+1][(i+1)%NQ_],G[j+1][i]))
    _fe(m,'stamm')
    wz=Netz(stoff('wurzel',.92,bump=.8,bs=9,fleck=.3,fs=3))   # Wurzeln winden sich über den Boden
    for i in range(13):
        q=-1.57+(i-6)*.46+rg.uniform(-.12,.12); l=rg.uniform(5,10); dr=rg.uniform(-.5,.5); P=[]
        for k in range(15): t=k/14; a=q+dr*t*t; r=4.9+l*t; P.append(V((C(a)*r,S(a)*r,.62*(1-t)**1.6+.16*S(t*7+i)*(1-t)-.22*t-.05)))
        if any(abs(p.x)<2.2 and p.y<-9 for p in P): P=P[:8]+[P[7]+V((0,0,-.12*k)) for k in range(1,4)]
        _ro(wz,P,lambda t:(.78-.55*t)*(1-.75*t**3)+.02,lambda t,a:mi(A,B_,max(0,min(1,.5+.5*S(a*7+t*9)))),18)
    _fe(wz,'wurzel')
    # Boden
    b=Netz(stoff('wiese',.95,bump=.5,bs=20,fleck=.3,fs=3)); N1=170; g1,g2,e1,e2=(hx('#3c5a16'),hx('#7a9a2c'),hx('#4a2f16'),hx('#7c5630')) if tag else (hx('#1a2230'),hx('#6a7894'),hx('#15151e'),hx('#3a3c4c')); dehn=lambda u,a:a*(.25*u+.75*u*abs(u)**1.8); G=[]
    for j in range(N1+1):
        y=-6+dehn(j/N1*2-1,120); w=[]
        for i in range(N1+1):
            x=dehn(i/N1*2-1,130); r=math.hypot(x,y); z=boden_z(x,y); n=noise.noise(V((x*.35,y*.35,5)))*.9+.5; pfad=max(0,1-abs(y+10.2+1.1*S(x*.35))/2.4)*(abs(x)<30); c=mi(mi(g1,g2,max(0,min(1,n))),mi(e1,e2,max(0,min(1,n+.2))),max(0,min(1,pfad*1.8+max(0,1-(r-5)/4)*.8)))
            if not tag: c=mi(c,hx('#c8d4ea'),max(0,min(.75,noise.noise(V((x*.9,y*.9,1)))*1.5+.15)))
            w.append(_pt(b,(x,y,z),c))
        G.append(w)
    for j in range(N1):
        for i in range(N1): b.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
    _fe(b,'wiese')
    # Grasbüschel, Blumen, Steine: wenige Vorlagen, viele Klone
    def vorlage(bau,name): o_=bau(); o_.hide_render=True; return o_.data
    def gras(sa):
        r=random.Random(sa); n=Netz(stoff('gras%d'%sa,.7,.15,bump=0,fleck=.2)); 
        for _ in range(15): h=r.uniform(.35,1.05); a=r.uniform(-.5,.5)*h; e=r.uniform(-.5,.5)*h; x,y=r.gauss(0,.16),r.gauss(0,.16); q=r.random()*TAU; c1,c2=((hx('#2f5210'),hx(r.choice(['#7fb02e','#a4c83a','#5f9424']))) if tag else (hx('#1a2028'),hx(r.choice(['#7a8498','#5a5a58','#a0b0cc'])))); _bl(n,[V((x+a*t*t,y+e*t*t,h*(t-.18*t*t)-.03)) for t in(0,.25,.5,.75,1)],lambda t:.040*(1-t)**.8+.003,lambda t,s_:mi(c1,c2,t),.4,(C(q),S(q),0),2)
        return _fe(n,'gras')
    def blume(sa,c):
        r=random.Random(sa); n=Netz(stoff('blume%d'%sa,.6,.25,bump=0,fleck=.12)); h=1.7; P=[V((.12*S(t*2),.0,h*t)) for t in(0,.3,.6,.85,1)]; _ro(n,P,lambda t:.035*(1-.3*t),hx('#4a7a1c'),8); k=P[-1]
        for i in range(11): q=i/11*TAU+r.uniform(-.1,.1); d=V((C(q),S(q),.28+r.uniform(-.1,.1))); _bl(n,[k+d*(.06+.42*t)+V((0,0,-.16*t*t)) for t in(0,.25,.5,.75,1)],lambda t:.085*S(min(1,t*.85+.12)*3)**.7+.004,lambda t,s_:mi(hx(c),hx('#fff6e0'),t*.5),.3,(-S(q),C(q),0),4)
        _ku(n,k+V((0,0,.05)),(.12,.12,.08),hx('#f0b424'),.3,6,16)
        for t,e in((.35,1),(.5,-1)): p=V((.1*S(t*2),0,h*t)); _bl(n,[p+V((e*.4*u,.1*u,.18*u-.2*u*u)) for u in(0,.3,.6,1)],lambda u:.08*S(min(1,u+.08)*3)+.004,hx('#5c8c24'),.3,(0,1,0),2)
        return _fe(n,'blume')
    GR=[vorlage(lambda:gras(i),'g') for i in range(5)]; BL_=[vorlage(lambda c=c,i=i:blume(i,c),'b') for i,c in enumerate(('#e8508a','#f4f0ff','#ffb43a'))] if tag else []
    def setzen(me,x,y,s_): o_=bpy.data.objects.new('kl',me); sc.collection.objects.link(o_); o_.location=(x,y,boden_z(x,y)); o_.rotation_euler=(0,0,rg.uniform(0,TAU)); o_.scale=(s_,s_,s_*rg.uniform(.8,1.25)); return o_
    n=0
    while n<1500:
        x=rg.gauss(0,16); y=rg.uniform(-26,6)+rg.gauss(0,3); r=math.hypot(x,y)
        if r<6.6 or abs(y+10.2+1.1*S(x*.35))<2.1 or ((-21 if tag else -99)<y<-11 and abs(x)<(12 if tag else 99)): n+=.12; continue
        setzen(rg.choice(GR),x,y,rg.uniform(.5,1.15)*(1.5 if r>20 else 1)); n+=1
    if tag:
        for _ in range(95):
            x=rg.gauss(0,14); y=rg.uniform(-24,3)
            if math.hypot(x,y)<7.5 or abs(y+10.2+1.1*S(x*.35))<2.4 or (y<-11 and abs(x)<11): continue
            setzen(rg.choice(BL_),x,y,rg.uniform(.55,1.05))
    st=Netz(stoff('kiesel',.8,bump=.4,bs=8,fleck=.25))
    for i in range(230): x=rg.gauss(0,11); y=rg.uniform(-19,-7); q=.03+.20*rg.random()**3; _ku(st,(x,y,boden_z(x,y)+q*.2),(q*1.3,q,q*.75),mi(e1,hx('#a89878') if tag else hx('#7a86a0'),rg.random()),.35,2,12,i)
    _fe(st,'kiesel')
    # Krone: Äste und Laubbüschel
    aste=Netz(bpy.data.materials['wurzel']); ENDEN=[]; ASTP.clear()
    for i in range(15):
        q=i/15*TAU+rg.uniform(-.2,.2); z0=rg.uniform(17,31); l=rg.uniform(11,21); P=[]
        for k in range(12): t=k/11; a=q+.5*S(t*3+i)*t; P.append(V((C(a)*(3+l*t),S(a)*(3+l*t),z0+l*(.62*t-.30*t*t)+.5*S(t*8+i)*t)))
        ASTP.append(P); _ro(aste,P,lambda t:1.15*(1-t)**.8+.10,lambda t,a:mi(A,B_,.4+.3*S(a*5)),14); ENDEN+=[(p,.4+.6*k/11) for k,p in enumerate(P) if k>3]
        for k in(5,7,9):
            p=P[k]; d=V((rg.gauss(0,1),rg.gauss(0,1),rg.uniform(-.1,.8))).normalized(); E_=[p+d*u*l*.28+V((0,0,.8*S(u*3))) for u in(0,.33,.66,1)]; _ro(aste,E_,lambda t:.34*(1-t)+.05,mi(A,B_,.4),9); ENDEN+=[(E_[2],.8),(E_[3],1)]
    _fe(aste,'aeste')
    def laub(sa):
        r=random.Random(sa+50); m_=stoff('laub%d'%sa,.55,.25,bump=0,fleck=.25); n=Netz(m_); far=['#3f7a18','#6fa424','#9cc436','#c4d44a'] if tag else ['#2c2a30','#4a3c34','#5c4a38','#38404e']
        for _ in range(95 if tag else 34):
            d=V((r.gauss(0,1),r.gauss(0,1),r.gauss(0,.75))).normalized(); p=d*r.uniform(.45,1)*1.9; ri=(d+V((r.gauss(0,.5),r.gauss(0,.5),r.uniform(-.7,.2)))).normalized(); l=r.uniform(.5,.9); q_=ri.orthogonal(); c=hx(r.choice(far)); _bl(n,[p+ri*l*t+V((0,0,-.25*l*t*t)) for t in(0,.2,.45,.7,1)],lambda t:.24*l*S(min(1,t*.9+.06)*3.1)**.8+.004,lambda t,e:mi(c,tuple(min(1,v*1.7) for v in c),.5*(abs(e)<.1)+.2*t),.25,q_,4)
        return _fe(n,'laub')
    LA=[vorlage(lambda i=i:laub(i),'l') for i in range(4)]
    for p,gr in ENDEN:
        for _ in range(5 if tag else 2):
            q=p+V((rg.gauss(0,1.7),rg.gauss(0,1.7),rg.gauss(.2,1.2)))
            if any((q-V(l_)).length<r_ for l_,r_ in((( 12.4,-19.5,21.6),5.2),((11.4,-20.2,20),5.5),((10.6,-20.6,18.6),6),((9,-21.2,14.5),6))): continue   # Platz für die Kamera
            o_=bpy.data.objects.new('laubkl',rg.choice(LA)); sc.collection.objects.link(o_); o_.location=q; o_.rotation_euler=(rg.uniform(-.4,.4),rg.uniform(-.4,.4),rg.uniform(0,TAU)); s_=rg.uniform(.8,1.5); o_.scale=(s_,)*3
    # Ferne: Hügel und Waldrand im Dunst
    fe=Netz(stoff('ferne',1,bump=.3,bs=.5,fleck=.12,glanz=0)); d1,d2=(hx('#6f9a4a'),hx('#b8cc8a')) if tag else (hx('#10141f'),hx('#2a3448'))
    for s_,(ab_,ho) in enumerate(((58,7),(84,14),(112,22))):
        G=[]
        for i in range(121): a=i/120*TAU; h=ho*(.55+.45*noise.noise(V((C(a)*2.4+s_*3,S(a)*2.4,1))))+1.2*abs(noise.noise(V((a*22,s_,0))))*ho*.12; G.append((_pt(fe,(C(a)*ab_,S(a)*ab_,-3),mi(d1,d2,s_/2)),_pt(fe,(C(a)*ab_*1.03,S(a)*ab_*1.03,h),mi(d1,d2,min(1,s_/2+.15)))))
        for i in range(120): fe.f.append((G[i][0],G[i+1][0],G[i+1][1],G[i][1]))
    _fe(fe,'ferne')
    # Licht und Himmel
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t_=w.node_tree; bg=t_.nodes['Background']; tc=t_.nodes.new('ShaderNodeTexCoord'); se=t_.nodes.new('ShaderNodeSeparateXYZ'); ra=t_.nodes.new('ShaderNodeValToRGB'); t_.links.new(tc.outputs['Generated'],se.inputs[0]); t_.links.new(se.outputs[2],ra.inputs[0]); t_.links.new(ra.outputs[0],bg.inputs[0]); E=ra.color_ramp.elements
    F_=((0,'#ffe6a8'),(.10,'#ffd890'),(.34,'#9ccbe0'),(.8,'#4a90c8')) if tag else ((0,'#33425e'),(.12,'#1e2a48'),(.4,'#0e1630'),(.8,'#060a1a')); E[0].position,E[1].position=0,.8; E[0].color=(*hx(F_[0][1]),1); E[1].color=(*hx(F_[3][1]),1)
    for a,c_ in F_[1:3]: q=E.new(a); q.color=(*hx(c_),1)
    bg.inputs[1].default_value=.75 if tag else 1.05
    if tag: L_=[leuchte('SUN',(-7,-9,8),(0,0,0),4.6,(1,.86,.62),.05),leuchte('SUN',(8,-3,5),(0,0,2),1.0,(.6,.8,1),.4),leuchte('SUN',(2,10,7),(0,0,2),1.6,(1,.8,.45),.2)]
    else: L_=[leuchte('SUN',(6,-7,9),(0,0,0),3.4,(.52,.66,1),.10),leuchte('SUN',(-7,3,4),(0,0,1),1.7,(.38,.50,.95),.4)]
    return L_
def boden_z(x,y):
    r=math.hypot(x,y); f=max(0,min(1,(r-15)/14)); eben=.07*noise.noise(V((x*.7,y*.7,2))); return eben*.5*(1-f)+f*(1.6*noise.noise(V((x*.07,y*.07,3)))+.5*noise.noise(V((x*.2,y*.2,8))))
# ---------- Das Bernsteinherz: aus Scherben zusammengesetzt, damit es wirklich zerbrechen kann
def herzform(d):   # Einheitsrichtung -> Punkt, unregelmäßiger Tropfen, unten spitzer
    f=1+.10*noise.noise(d*1.6+V((4,1,0)))+.05*noise.noise(d*4); k=.5+.5*d.z; return V((d.x*(.62+.42*k**.8)*f,d.y*(.60+.38*k**.8)*f,d.z*1.16*f-(.10*(1-abs(d.x))**3*max(0,d.z)**4)))
def bernstein():
    m=stoff('bernstein',.10,.55,.8,bump=.10,bs=5,fleck=.22,fs=2.2,glanz=.7); b=m.node_tree.nodes['Principled BSDF'].inputs; b['Transmission Weight'].default_value=.35; b['IOR'].default_value=1.35; b['Emission Color'].default_value=(*hx('#ff8a18'),1); b['Emission Strength'].default_value=.6; return m
def herz_bauen(anzahl=30,saat=3):   # -> Liste (Objekt, Mitte), Kernlicht, Leuchtstoffe
    import bmesh
    rz=random.Random(saat); m=bernstein(); inn=glueh(stoff('bruch',.35,.2,.3,bump=.3,bs=9,fleck=.2),'#ffb040',2.2); n=Netz(m); 
    G=[]; NA,NB=40,56
    for i in range(NA+1): t=i/NA*P3; G.append([_pt(n,herzform(V((S(t)*C(k/NB*TAU),S(t)*S(k/NB*TAU),C(t))))*HR,mi(hx('#ff9a1c'),hx('#c04a08'),.5+.5*noise.noise(V((S(t)*C(k/NB*TAU),S(t)*S(k/NB*TAU),C(t)))*2.6))) for k in range(NB)])
    for i in range(NA):
        for k in range(NB): n.f.append((G[i][k],G[i+1][k],G[i+1][(k+1)%NB],G[i][(k+1)%NB]))
    voll=_fe(n,'herz'); voll.data.materials.append(inn); mb=bmesh.new(); mb.from_mesh(voll.data); bmesh.ops.remove_doubles(mb,verts=mb.verts,dist=1e-4); bmesh.ops.recalc_face_normals(mb,faces=mb.faces); basis=bpy.data.meshes.new('basis'); mb.to_mesh(basis); mb.free(); basis.materials.append(m); basis.materials.append(inn)
    K=[]   # Bruchkerne: Häufung um den Einschlagpunkt rechts oben, dort kleine Scherben, sonst große
    while len(K)<anzahl:
        d=V((rz.gauss(0,1),rz.gauss(0,1),rz.gauss(0,1))).normalized(); p=herzform(d)*HR*rz.uniform(.35,.95)
        if len(K)<anzahl*.55: p=p.lerp(V((.45,-.75,.55)),rz.uniform(.35,.8))
        K.append(p)
    T_L=[]; GW=[rz.uniform(0,.20) for _ in K]   # verschieden starke Kerne: ungleiche Bruchstücke statt gleichmäßiger Waben
    for i,k in enumerate(K):
        b=bmesh.new(); b.from_mesh(basis)
        for j,k2 in enumerate(K):
            if i==j or not b.verts: continue
            r=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(k+k2)*.5+(k2-k)*((GW[i]-GW[j])/(2*(k2-k).length_squared))*min(1,(k2-k).length_squared*2.2),plane_no=(k2-k).normalized(),clear_outer=True); ka=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]
            if ka:
                f=bmesh.ops.contextual_create(b,geom=ka)
                for q in f['faces']: q.material_index=1; q.smooth=False
        if len(b.verts)<4: b.free(); continue
        mi_=sum((v.co for v in b.verts),V((0,0,0)))/len(b.verts)
        for v in b.verts: v.co-=mi_
        me=bpy.data.meshes.new('scherbe'); b.to_mesh(me); b.free(); me.materials.append(m); me.materials.append(inn); o_=bpy.data.objects.new('scherbe',me); sc.collection.objects.link(o_); o_.rotation_mode='QUATERNION'; o_.location=HERZ+mi_; T_L.append((o_,mi_))
    bpy.data.objects.remove(voll); return T_L,m,inn
def herz_halter(farbe='#6a4420'):   # Wurzelfinger halten das Herz in der Nische
    n=Netz(stoff('halter',.85,bump=.7,bs=12,fleck=.3)); rz=random.Random(4)
    for i in range(9): q=i/9*TAU+rz.uniform(-.2,.2); a=HERZ+V((C(q)*2.0,1.2,S(q)*2.3)); d=V((C(q)*.93,.15+rz.uniform(-.35,.1),S(q)*1.14)); e=HERZ+d*HR; mi_=a.lerp(e,.5)+V((-S(q)*.4,.1,C(q)*.4)); P=[a,a.lerp(mi_,.6),mi_,mi_.lerp(e,.6),e,e+V((-C(q)*.35,-.28,-S(q)*.4))]; _ro(n,P,lambda t:.19*(1-t)**.7+.02,mi(hx(farbe),hx('#2a1608'),rz.random()*.7),10)
    return _fe(n,'halter')

# ---------- Feuerwand: drei durchgehende Flammenflächen auf der Rinde. Ein Rauschen läuft darin nach oben, die Front wächst vom Einschlag aus
def flammenstoff(n,lage):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N_,L=t.nodes.new,t.links.new
    def ma(op,a,b=None):
        q=N_('ShaderNodeMath'); q.operation=op
        for i,v in enumerate((a,b)):
            if v is None: continue
            if isinstance(v,(int,float)): q.inputs[i].default_value=v
            else: L(v,q.inputs[i])
        return q.outputs[0]
    def mr(x,a,b,c=0,d=1): q=N_('ShaderNodeMapRange'); q.interpolation_type='SMOOTHSTEP'; L(x,q.inputs[0]); [setattr(q.inputs[k+1],'default_value',v) for k,v in enumerate((a,b,c,d))]; return q.outputs[0]
    ko=N_('ShaderNodeAttribute'); ko.attribute_name='ort'; se=N_('ShaderNodeSeparateXYZ'); L(ko.outputs['Vector'],se.inputs[0]); bo,z,tz=se.outputs
    ze=N_('ShaderNodeValue'); ze.name='zeit'; ti=ze.outputs[0]; zz=ma('MULTIPLY',ti,2.3+.35*lage)
    def rau(fx,fz,v,det,off):
        cb=N_('ShaderNodeCombineXYZ'); L(ma('MULTIPLY',bo,fx),cb.inputs[0]); L(ma('SUBTRACT',ma('MULTIPLY',z,fz),ma('MULTIPLY',zz,v)),cb.inputs[1]); L(ma('ADD',ma('MULTIPLY',ti,.55),off+lage*7.3),cb.inputs[2]); q=N_('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=1; q.inputs['Detail'].default_value=det; q.inputs['Roughness'].default_value=.55; q.inputs['Distortion'].default_value=.35; L(cb.outputs[0],q.inputs['Vector']); return q.outputs[0]
    f=ma('ADD',ma('MULTIPLY',rau(.62,.20,.42,2,0),.62),ma('MULTIPLY',rau(1.9,.52,1.15,3,31),.38))   # große Zungen und feines Lodern, senkrecht gestreckt
    alt=ma('SUBTRACT',ti,tz); hi=mr(alt,-.05,1.0); w=ma('ADD',ma('MULTIPLY',ma('SUBTRACT',f,.5),2.6),ma('SUBTRACT',ma('MULTIPLY',hi,1.05-.12*lage),.50))
    ra=N_('ShaderNodeValToRGB'); E=ra.color_ramp.elements; E[0].position=.0; E[0].color=(*hx('#a81804'),1); E[1].position=1; E[1].color=(*hx('#ffdc70'),1)
    for po,c in((.28,'#e8480a'),(.55,'#ff8a18'),(.80,'#ffb838')): e=E.new(po); e.color=(*hx(c),1)
    L(mr(w,-.02,.95),ra.inputs[0]); em=N_('ShaderNodeEmission'); em.inputs[1].default_value=1.7; L(ra.outputs[0],em.inputs[0]); tr=N_('ShaderNodeBsdfTransparent'); mx=N_('ShaderNodeMixShader'); L(ma('MULTIPLY',mr(w,-.02,.16),ma('MULTIPLY',mr(alt,-.02,.12),.94)),mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(em.outputs[0],mx.inputs[2]); ou=N_('ShaderNodeOutputMaterial'); L(mx.outputs[0],ou.inputs[0]); return m,ze.outputs[0]
class Feuerwand:
    def __init__(s,einschlag,z0,anzahl=46,saat=4):
        r=random.Random(saat); qe=math.atan2(einschlag.y,einschlag.x); s.z0=z0; s.L=[]; s.nr,s.nq=20,12
        def zuend(z,q): d=z-einschlag.z; w=math.hypot((q-qe)*5.2,d); return z0+(w/10.5 if d>0 else w/8.6)+.16*S(q*7+z*.9)+.10*S(q*17-z*1.7)   # ausgefranste Front
        s.zuend=zuend; nz,nw=130,60
        for lage in range(3):
            P=[]; O=[]; F=[]
            for i in range(nz+1):
                z=-.3+26.3*i/nz
                for k in range(nw+1): q=qe-1.55+3.1*k/nw; p=stammpunkt(z,q)[0]; a=.10+.26*lage+.16*lage*noise.noise(V((q*3,z*.5,lage*5))); P.append((p.x+C(q)*a,p.y+S(q)*a,z)); O.append((q*4.6,z,zuend(z,q)+max(0,abs(q-qe)-.95)*2.2))
            for i in range(nz):
                for k in range(nw): a=i*(nw+1)+k; F.append((a,a+1,a+nw+2,a+nw+1))
            me=bpy.data.meshes.new('feuerflaeche'); me.from_pydata(P,[],F); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); at=me.attributes.new('ort','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',np.asarray(O,np.float32).ravel()); m,ze=flammenstoff('flamme%d'%lage,lage); me.materials.append(m); o_=bpy.data.objects.new('feuerflaeche',me); sc.collection.objects.link(o_); o_.visible_shadow=o_.visible_diffuse=False; s.L.append((o_,ze,np.array(P),np.array(O),lage))
        s.Z=[]; F=[]; col=[]   # lange Zungen: am Umriss des Stammes und auf den brennenden Ästen
        for i in range(anzahl): e=-1 if i%4==0 else 1; q=qe+e*r.uniform(.75,1.15); z=r.uniform(.5,22); p=stammpunkt(z,q)[0]; s.Z.append((V((p.x,p.y,z)),V((C(q),S(q),0)),zuend(z,q)+.35,r.uniform(2.4,4.4),r.uniform(.30,.52),r.uniform(0,9),r.uniform(.8,1.35)))
        for P in sorted(ASTP,key=lambda P:(P[6]-V((9,-9,22))).length)[:5]:
            for _ in range(26): k=r.uniform(.6,10); i=int(k); p=P[i].lerp(P[i+1],k-i); s.Z.append((p+V((0,0,-.1)),V((0,0,0)),z0+(p-einschlag).length/9+r.uniform(0,.25),r.uniform(1.5,3.0),r.uniform(.28,.5),r.uniform(0,9),r.uniform(.8,1.3)))
        for *_,h,ra_,ph,tk in s.Z:
            o_=len(col)
            for i in range(s.nr+1):
                u=i/s.nr; c=mi(hx('#ffb43c'),hx('#ff7a16'),min(1,u*2.2)) if u<.45 else mi(hx('#ff7a16'),hx('#b81e08'),(u-.45)/.55)
                for q in range(s.nq): col.append((*c,min(1,u*2.4)*.85*(1-u**2.2)))
            for i in range(s.nr):
                for q in range(s.nq): F.append((o_+i*s.nq+q,o_+i*s.nq+(q+1)%s.nq,o_+(i+1)*s.nq+(q+1)%s.nq,o_+(i+1)*s.nq+q))
        s.b=koerper('zungen',FEUERM,len(col),F,col); s.P=np.array([tuple(z[0]) for z in s.Z]); s.N=np.array([tuple(z[1]) for z in s.Z]); s.R=np.array([z[2:] for z in s.Z])
    def setzen(s,t):
        for o_,ze,P,O,l in s.L:   # Fläche wogt nach oben, damit der Umriss züngelt statt gerade abzuschneiden
            ze.default_value=t; o_.hide_render=t<s.z0; b,z,tz=O[:,0],O[:,1],O[:,2]; g=np.clip((t-tz)/.8,0,1); w=np.sin(z*2.1-t*9.5+b*1.7)+.7*np.sin(z*3.7-t*14+b*2.9+l*2)+.5*np.sin(z*1.1-t*6-b*2.2); a=(g*(.10+.17*l)*np.maximum(-.4,w)*(.6+.4*np.sin(b*3+t*3)))[:,None]; q=b/4.6; o_.data.vertices.foreach_set('co',(P+np.stack([np.cos(q),np.sin(q),0*q],-1)*a).astype(np.float32).ravel()); o_.data.update()
        t0,h,ra_,ph,tk=[s.R[:,i][:,None,None] for i in range(5)]; g=np.clip((t-t0)/.8,0,1); g=g*g*(3-2*g); u=np.linspace(0,1,s.nr+1)[None,:,None]; q=np.linspace(0,TAU,s.nq,endpoint=False)[None,None,:]; z=t*tk*6+ph
        hh=h*g*(.84+.24*np.sin(z*.9)+.12*np.sin(z*2.3+1)); rad=ra_*g**.6*np.sin(np.minimum(1,u*.92+.08)*math.pi)**.75*(1-.45*u)*(1+.24*np.sin(u*9-z*1.7+q*2)+.12*np.sin(u*17-z*2.6-q*3)); nx,ny=s.N[:,0][:,None,None],s.N[:,1][:,None,None]; am=np.abs(nx)+np.abs(ny)>0; ta=(np.sin(u*5.2-z*1.15)*.13+np.sin(u*9.5-z*1.8)*.07)*u*h*g; aus=.05+.75*u*u*g; a=q+u*2.2
        X=s.P[:,0][:,None,None]+np.where(am,nx*(aus+rad*np.cos(a)*.7)-ny*(ta*.6+rad*np.sin(a)),rad*np.cos(a)+ta); Y=s.P[:,1][:,None,None]+np.where(am,ny*(aus+rad*np.cos(a)*.7)+nx*(ta*.6+rad*np.sin(a)),rad*np.sin(a)); Zz=np.broadcast_to(s.P[:,2][:,None,None]+hh*u,X.shape)
        s.b.data.vertices.foreach_set('co',np.stack([X,Y,Zz],-1).astype(np.float32).ravel()); s.b.data.update(); s.b.hide_render=t<float(s.R[:,0].min())
class Dunkelrauch:   # nimmt kein Licht an, bleibt also dunkel; Form entsteht nur aus der Neigung der Fläche
    def __init__(s,quellen,z0,je=9):
        m=weichstoff('dunkelrauch',1,.05,.42); t=m.node_tree; N_,L=t.nodes.new,t.links.new; em=next(n for n in t.nodes if n.type=='EMISSION'); ge=N_('ShaderNodeNewGeometry'); se=N_('ShaderNodeSeparateXYZ'); ra=N_('ShaderNodeValToRGB'); mr=N_('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; L(ge.outputs['Normal'],se.inputs[0]); L(se.outputs[2],mr.inputs[0]); L(mr.outputs[0],ra.inputs[0]); L(ra.outputs[0],em.inputs[0]); E=ra.color_ramp.elements; E[0].color=(*hx('#0d0c12'),1); E[1].color=(*hx('#5c5f70'),1); N=[]; s.B=[]
        for i in range(5): n=Netz(m); _ku(n,(0,0,0),1,(1,1,1),.42,1.7,34,i+20); o_=_fe(n,'dr%d'%i); o_.hide_render=True; N.append(o_.data)
        for k,(p,t1,gr) in enumerate(quellen):
            for j in range(je): r=random.Random(k*31+j); q=bpy.data.objects.new('dr',N[(k+j)%5]); sc.collection.objects.link(q); q.visible_shadow=q.visible_diffuse=False; s.B.append((q,V(p),z0+t1+j*.105,gr*r.uniform(.8,1.25),r.uniform(0,9),r.uniform(1.6,2.2)))
    def setzen(s,t):
        for q,p,t1,gr,ph,dau in s.B:
            a=t-t1
            if a<0: q.hide_render=True; continue
            u=(a%dau)/dau; g=gr*(.35+1.35*u)*min(1,u*6)*min(1,(1-u)*2.5); q.hide_render=g<.03; q.location=p+V((-1.5*u*dau+.5*S(ph+u*5),1.4*u+.4*S(ph*2+u*4),5.2*u*dau*.72)); q.scale=(g*1.1,g,g*.9); q.rotation_euler=(ph+t*.35,ph*2+t*.25,t*.3)
