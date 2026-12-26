# Schauplätze für filmanfang.py. Das verbrannte Feld ist aus filmrettung.py übernommen (gleicher Ort wie im Kampf), der Weltenbaum ist neu.
RS=random.Random(5); RZ=random.Random(77)
def leuchte(art,p,ziel,st,c,g,w=None):
    l=bpy.data.lights.new('l',art); l.energy=st; l.color=hx(c) if isinstance(c,str) else c; q=bpy.data.objects.new('l',l); q.location=p; sc.collection.objects.link(q)
    if art=='AREA': l.size=g
    elif art=='SUN': l.angle=g
    else: l.shadow_soft_size=g
    if ziel is not None: q.rotation_euler=(V(ziel)-V(p)).to_track_quat('-Z','Y').to_euler()
    return q

def weichstoff(n,st,kante,dicht,leuchtend=True):   # Körper mit weichem Rand: von vorn dicht, am Umriss durchsichtig
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); L=t.links.new; N_=t.nodes.new; ou=N_('ShaderNodeOutputMaterial'); mx=N_('ShaderNodeMixShader'); tr=N_('ShaderNodeBsdfTransparent'); vc=N_('ShaderNodeVertexColor'); vc.layer_name='c'; em=N_('ShaderNodeEmission' if leuchtend else 'ShaderNodeBsdfDiffuse'); L(vc.outputs[0],em.inputs[0])
    if leuchtend: em.inputs[1].default_value=st
    lw=N_('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; ra=N_('ShaderNodeMapRange'); ra.interpolation_type='SMOOTHSTEP'; ra.inputs[1].default_value=kante; ra.inputs[2].default_value=1; ra.inputs[3].default_value=dicht; ra.inputs[4].default_value=0; L(lw.outputs['Facing'],ra.inputs[0]); mu=N_('ShaderNodeMath'); mu.operation='MULTIPLY'; L(ra.outputs[0],mu.inputs[0]); L(vc.outputs['Alpha'],mu.inputs[1]); L(tr.outputs[0],mx.inputs[1]); L(em.outputs[0],mx.inputs[2]); L(mu.outputs[0],mx.inputs[0]); L(mx.outputs[0],ou.inputs[0]); return m
FEUERM=weichstoff('feuer',1.5,.30,.95); RAUCHM=weichstoff('rauch',0,.25,.5,False); FEUER=[]; RAUCH=[]; NR,NQ=22,14
def koerper(name,m,n_v,F,col):
    me=bpy.data.meshes.new(name); me.from_pydata(np.zeros((n_v,3)).tolist(),[],F); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.asarray(col,np.float32).ravel()); me.materials.append(m); q=bpy.data.objects.new(name,me); sc.collection.objects.link(q); q.visible_shadow=False; q.visible_diffuse=False; return q
def feuer(x,y,b,h,sa,n=13):
    r=random.Random(sa); F=[]; col=[]; Z=[]
    for k in range(n):
        o_=len(col); d=r.gauss(0,.30); Z.append((d*b,r.uniform(-.28,.28)*b,h*r.uniform(.55,1.05)*(1-1.1*abs(d)),b*r.uniform(.12,.21),r.uniform(0,9),r.uniform(.8,1.35)))
        for i in range(NR+1):
            u=i/NR; c=mi(hx('#ffd050'),hx('#ff7a14'),min(1,u*2.2)) if u<.45 else mi(hx('#ff7a14'),hx('#c81e08'),(u-.45)/.55)
            for q in range(NQ): col.append((*c,min(1,u*9+.15)*(1-u**3)))
        for i in range(NR):
            for q in range(NQ): F.append((o_+i*NQ+q,o_+i*NQ+(q+1)%NQ,o_+(i+1)*NQ+(q+1)%NQ,o_+(i+1)*NQ+q))
    FEUER.append((koerper('feuer',FEUERM,len(col),F,col),V((x,y,0)),Z))
def feuer_setzen(t):
    u=np.linspace(0,1,NR+1)[:,None]; q=np.linspace(0,TAU,NQ,endpoint=False)[None,:]
    for b,p,Z in FEUER:
        W=[]
        for dx,dy,h,r_,ph,tk in Z:
            z=t*tk*6+ph; hh=h*(.84+.22*S(z*.9)+.12*S(z*2.3+1)); rad=r_*np.sin(np.minimum(1,u*.93+.07)*math.pi)**.75*(1-.45*u)*(1+.22*np.sin(u*11-z*1.7+q*2)+.12*np.sin(u*19-z*2.6-q*3)); sx=(np.sin(u*5.2-z*1.15)*.15+np.sin(u*9.5-z*1.8)*.07)*u*h+.10*h*u*u; sy=np.sin(u*4.6-z*1.05+2)*.12*u*h
            W.append(np.stack([p.x+dx*(1-.35*u)+sx+rad*np.cos(q+u*2.2),p.y+dy*(1-.35*u)+sy+rad*np.sin(q+u*2.2),np.broadcast_to(hh*u-.06,rad.shape)],-1).reshape(-1,3))
        b.data.vertices.foreach_set('co',np.concatenate(W).astype(np.float32).ravel()); b.data.update()

def rauch_bauen():
    global RAUCH,BALLEN
    for i in range(5):
        r=random.Random(i+70); n=Netz(RAUCHM); _ku(n,(0,0,0),1,(1,1,1),.42,1.7,34,i)
        me=_fe(n,'rauch%d'%i); me.hide_render=True; me.visible_shadow=False; RAUCH.append(me)
    BALLEN=[]
    for k,(b,p,Z) in enumerate(FEUER):
        for j in range(9):
            r=random.Random(k*20+j); q=bpy.data.objects.new('ballen',RAUCH[(k+j)%5].data.copy()); sc.collection.objects.link(q); q.visible_shadow=False; q.visible_diffuse=False; g=mi(hx('#5a2414'),hx('#2a1420'),r.random()); a=q.data.color_attributes['c']; a.data.foreach_set('color',np.tile(np.array((*g,1),np.float32),len(q.data.vertices))); BALLEN.append((q,p,j/9,r.uniform(.85,1.2),r.uniform(0,9),max(z[2] for z in Z)))
    
BALLEN=[]
def rauch_setzen(t):
    for q,p,ph,tk,sa,h in BALLEN:
        u=(t*.17*tk+ph)%1; g=(.35+1.5*u)*(h/2.6)*min(1,u*7)*min(1,(1-u)*4); q.location=(p.x+.9*u*u*h+.3*S(sa+u*5),p.y+.3*S(sa*2+u*4),h*(.75+2.1*u)); q.scale=(g*1.1,g,g*.9); q.rotation_euler=(sa+t*.35,sa*2+t*.25,t*.3); q.hide_render=g<.03

RIN=stoff('rindeb',.95,bump=.9,bs=16,fleck=.3)
def baum2(x,y,h,w,sa):
    r=random.Random(sa); m=Netz(RIN); A,B_=hx('#080505'),hx('#2c1812'); st=[V((x+.25*S(i*.35+sa),y,h*i/18-.1)) for i in range(19)]; f=lambda t,q:mi(A,B_,max(0,S(q*8+3*noise.noise(V((t*9,q,sa))))**2)); _ro(m,st,lambda t:w*(1-t)**.65*(1+1.3*(1-t)**10)+.02,f,30)
    for i in range(11):
        k=5+i; q=r.uniform(-1,1)*.5+(0 if i%2 else math.pi); l=h*.42*(1.15-k/19); d=V((C(q),S(q)*.6,.55)).normalized(); P_=[st[min(18,k)]+d*l*j/9+V((0,0,-.10*l*S(j/9*3.1)+.22*l*(j/9)**2)) for j in range(10)]; _ro(m,P_,lambda t:w*.36*(1-t)**.8*(1.1-k/22)+.008,f,12)
        for e in(-1,1):
            a=P_[5]; dd=(d+V((-d.y*e,d.x*e*.5+.2*e,.5*r.random()))).normalized(); _ro(m,[a,a+dd*l*.2,a+dd*l*.42+V((0,0,.05))],[w*.13,w*.08,.006],f,8)
    _fe(m,'baum')
def gelaende():
    m=Netz(stoff('asche',.95,bump=.55,bs=26,fleck=.35,fs=3)); NX,NY_=250,230; RG=random.Random(31); G=[]; A,B_,C_=hx('#0d0807'),hx('#2c1a14'),hx('#5a3a2a'); dehn=lambda u,a:a*(.36*u+.64*u*abs(u)**1.6)
    for j in range(NY_+1):
        y=1+dehn(j/NY_*2-1,30); w=[]
        for i in range(NX+1):
            x=dehn(i/NX*2-1,34); r=math.hypot(x/6.5,(y)/2.6); f=max(0,min(1,(r-.75)/.7)); n=noise.noise(V((x*.5,y*.5,3))); z=f*(.20*n+.14*noise.noise(V((x*1.6,y*1.6,8))))+.022*noise.noise(V((x*3.5,y*3.5,2)))+.05*max(0,y-4)+.05*max(0,-y-11); k=.5+noise.noise(V((x*1.1,y*1.1,7)))*.9; w.append(_pt(m,(x,y,z),mi(mi(A,B_,max(0,min(1,k))),C_,max(0,min(1,(k-.75)*1.6)))))
        G.append(w)
    for j in range(NY_):
        for i in range(NX): m.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
    _fe(m,'asche'); k=Netz(stoff('kiesel',.75,bump=.3,bs=12,fleck=.25)); g=Netz(stoff('halm',.7,bump=0,fleck=.2)); e=Netz(glueh(stoff('ember',.5,0,bump=0),'#ff5a10',7))
    for i in range(520):
        x=RS.uniform(-11,11); y=RS.uniform(-4.6,8); q=.02+.12*RS.random()**3; 
        if abs(y)<1.9 and q>.06: q=.04
        _ku(k,(x,y,q*.25),(q*1.3,q,q*.75),mi(hx('#1c1512'),hx('#5a4438'),RS.random()),.35,2,12,i)
    for i in range(2600):
        x=RS.uniform(-11,11); y=RS.uniform(-4.8,8)
        if noise.noise(V((x*.7,y*.7,5)))<.02 or (abs(y)<1.7 and RS.random()<.75): continue
        h=RS.uniform(.1,.42)*(.55 if abs(y)<1.9 else 1.2); a=RS.uniform(-.6,.6)*h; q=RS.random()*TAU; c=hx(RS.choice(['#120a08','#1e100a','#3a1c0e'])); _bl(g,[V((x+a*t*t,y,h*(t-.2*t*t)-.02)) for t in(0,.35,.7,1)],lambda t:.017*(1-t)+.002,lambda t,s:mi(c,hx('#ff5a14') if i%9==0 else hx('#4a2a18'),t**3),.4,(C(q),S(q),0),2)
    for i in range(190): x=RS.uniform(-11,11); y=RS.uniform(-4.6,7.5); q=RS.uniform(.006,.018); _ku(e,(x,y,.02),(q*1.5,q,q*.7),hx('#ff7a2a'),0,2,8)
    for i in range(420):
        x=RG.uniform(-15,15); y=RG.uniform(-14,-4.8); q=.02+.10*RG.random()**3; _ku(k,(x,y,q*.25),(q*1.3,q,q*.75),mi(hx('#1c1512'),hx('#5a4438'),RG.random()),.35,2,12,i+900)
    for i in range(2300):
        x=RG.uniform(-15,15); y=RG.uniform(-15,-4.8)
        if noise.noise(V((x*.7,y*.7,5)))<.02 or math.hypot(x,y)<9.5 and RG.random()<.6: continue
        h=RG.uniform(.1,.42); a=RG.uniform(-.6,.6)*h; q=RG.random()*TAU; c=hx(RG.choice(['#120a08','#1e100a','#3a1c0e'])); _bl(g,[V((x+a*t*t,y,h*(t-.2*t*t)-.02)) for t in(0,.35,.7,1)],lambda t:.017*(1-t)+.002,lambda t,s:mi(c,hx('#ff5a14') if i%9==0 else hx('#4a2a18'),t**3),.4,(C(q),S(q),0),2)
    _fe(k,'kiesel'); _fe(g,'halm'); _fe(e,'ember')

def ort_brand():   # das Schlachtfeld aus dem Kampf
    global FL
    gelaende()
    for a in((-7.8,7.9,8.4,.55,1),(-2.8,9.4,9,.58,2),(3.7,8.6,8.6,.55,3),(9.4,7.4,8.8,.62,4),(6.6,12.2,9.6,.62,5),(-12.2,9.8,9.4,.62,6),(.6,13.8,9.6,.62,8),(-14.6,3.0,9,.6,9),(14.8,2.2,9,.6,10),(-15,-4.6,9.2,.6,11),(15.2,-5.4,9,.6,12),(-11.2,-12.6,9.4,.62,13),(-4.6,-15,9.4,.6,14),(2.6,-14.4,9,.6,15),(8.6,-13.6,9.6,.62,16),(12.8,-10.2,9,.6,17)): baum2(*a)
    for i,a in enumerate([(-6.0,8.9,2.6,3.1),(-.6,9.5,3.1,3.4),(5.9,9.1,2.7,3.3),(9.8,7.5,3.2,3.2),(-10.5,7.2,3.0,3.0),(2.2,10.5,3.6,3.4),(-5,11,3.6,3.6),(-13,11,3.4,3.4),(13.5,11,3.4,3.6),(-13.8,.2,3,3.2),(14,-1.6,3,3.2),(-13,-8.2,3.2,3.3),(-7.6,-14,3.4,3.4),(-1,-14.4,3.4,3.2),(5.6,-14.6,3.4,3.5),(12.4,-7.4,3.2,3.2)]): feuer(*a,i)
    rauch_bauen()
    leuchte('SUN',(-6,-7,8),(0,0,0),4.5,(1,.84,.64),.07); leuchte('SUN',(5,9,5),(0,0,1),3.0,(1,.42,.16),.12); leuchte('SUN',(7,-5,3),(0,0,1),.55,(.5,.6,1),.5)
    FL=[leuchte('POINT',(-6,3.6,1.4),None,420,'#ff7a2a',.5),leuchte('POINT',(5,3.9,1.5),None,480,'#ff7a2a',.5)]
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t_=w.node_tree; bg=t_.nodes['Background']; tc=t_.nodes.new('ShaderNodeTexCoord'); se=t_.nodes.new('ShaderNodeSeparateXYZ'); ra=t_.nodes.new('ShaderNodeValToRGB'); t_.links.new(tc.outputs['Generated'],se.inputs[0]); t_.links.new(se.outputs[2],ra.inputs[0]); t_.links.new(ra.outputs[0],bg.inputs[0]); E=ra.color_ramp.elements; E[0].position=0; E[0].color=(*hx('#e8682a'),1); E[1].position=.75; E[1].color=(*hx('#140c22'),1); q=E.new(.16); q.color=(*hx('#a8341c'),1); q=E.new(.38); q.color=(*hx('#3c1626'),1); bg.inputs[1].default_value=.62
