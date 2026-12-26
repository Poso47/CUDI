# Feuer und Rauch für alle Filmteile. Wird nach dem alten Block ausgeführt und ersetzt feuer, feuer_setzen, rauch_bauen, rauch_setzen.
# Nicht nach KI: jedes Feuer hat eigene Größe und Form, Fetzen reißen oben ab, alle biegen sich im selben Wind, dazwischen kriecht eine niedrige Glutfront.
def zerfasert(n,st,kante,dicht,leuchtend,mass,strecke,a0,a1):   # weicher Rand wie bisher, dazu frisst ein wanderndes Rauschen Löcher und Fransen hinein
    m=weichstoff(n,st,kante,dicht,leuchtend); t=m.node_tree; L=t.links.new; N_=t.nodes.new; mu=[q for q in t.nodes if q.type=='MATH'][0]; mx=[q for q in t.nodes if q.type=='MIX_SHADER'][0]; vc=[q for q in t.nodes if q.type=='VERTEX_COLOR'][0]
    ge=N_('ShaderNodeNewGeometry'); mp=N_('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(mass,mass,mass*strecke); L(ge.outputs['Position'],mp.inputs[0]); no=N_('ShaderNodeTexNoise'); no.inputs['Detail'].default_value=3.5; no.inputs['Roughness'].default_value=.62; no.inputs['Distortion'].default_value=.7; no.inputs['Scale'].default_value=1; L(mp.outputs[0],no.inputs['Vector'])
    # Schwelle steigt, je dünner die Stelle schon ist (Alpha der Punktfarbe): unten geschlossen, oben Fransen
    th=N_('ShaderNodeMapRange'); th.inputs[1].default_value=0; th.inputs[2].default_value=1; th.inputs[3].default_value=a1; th.inputs[4].default_value=a0; L(vc.outputs['Alpha'],th.inputs[0]); su=N_('ShaderNodeMath'); su.operation='SUBTRACT'; L(no.outputs[0],su.inputs[0]); L(th.outputs[0],su.inputs[1]); ra=N_('ShaderNodeMapRange'); ra.interpolation_type='SMOOTHSTEP'; ra.inputs[1].default_value=-.045 if leuchtend else -.10; ra.inputs[2].default_value=.055 if leuchtend else .16; L(su.outputs[0],ra.inputs[0])
    m2=N_('ShaderNodeMath'); m2.operation='MULTIPLY'; L(mu.outputs[0],m2.inputs[0]); L(ra.outputs[0],m2.inputs[1]); L(m2.outputs[0],mx.inputs[0]); return m,mp
FEUERM,FMP=zerfasert('feuer2',1.75,.42,.97,True,2.3,.42,.22,.60); RAUCHM,RMP=zerfasert('rauch2',0,.05,.62,False,1.15,.8,.36,.56)
WIND=lambda t:.20+.13*S(t*.9)+.08*S(t*2.1+1)+.05*S(t*4.3+2)
def _zunge(col,F,hell):
    o_=len(col)
    for i in range(NR+1):
        u=i/NR; c=mi(hx('#fff0a8'),hx('#ffb52c'),min(1,u*1.6)) if hell else mi(hx('#ffb030'),hx('#f4590c'),min(1,u*2)) if u<.5 else mi(hx('#f4590c'),hx('#8e1406'),(u-.5)/.5)
        for q in range(NQ): col.append((*c,min(1,u*12+.25)*(1-u**2.4)))
    for i in range(NR):
        for q in range(NQ): F.append((o_+i*NQ+q,o_+i*NQ+(q+1)%NQ,o_+(i+1)*NQ+(q+1)%NQ,o_+(i+1)*NQ+q))
def feuer(x,y,b,h,sa,n=13,fest=False):
    r=random.Random(sa*7+3); F=[]; col=[]; Z=[]; g=r.choice((.55,.72,.9,1.05,1.3)); jx,jy=r.uniform(-.9,.9),r.uniform(-.3,.7); x+=0 if fest else jx; y+=0 if fest else jy; g=max(g,.9) if fest else g; mitte=r.uniform(-.28,.28)
    def dazu_(dx,dy,h_,r_,art,hell=False): Z.append((dx,dy,h_,r_,r.uniform(0,9),r.uniform(.75,1.4),art)); _zunge(col,F,hell)
    for k in range(2+r.randrange(2)):   # wenige große Zungen, eine führt
        d=mitte+(0 if k==0 else r.choice((-1,1))*r.uniform(.14,.34)); hh=h*g*(1.12 if k==0 else r.uniform(.45,.8)); w=b*r.uniform(.17,.25)*(.7+.3*g); dazu_(d*b,r.uniform(-.2,.2)*b,hh,w,0); dazu_(d*b,-.10*b,hh*.52,w*.55,0,True)
    for k in range(n-4): d=r.gauss(mitte*.6,.34); dazu_(d*b,r.uniform(-.34,.3)*b,h*r.uniform(.12,.40)*(1.1-.7*abs(d)),b*r.uniform(.05,.12),0,k%4==0)   # niedriges Gezüngel
    for k in range(4): dazu_((mitte+r.uniform(-.2,.2))*b,r.uniform(-.2,.2)*b,h*r.uniform(.16,.34),b*r.uniform(.04,.09),1)   # Fetzen, die oben abreißen
    FEUER.append((koerper('feuer',FEUERM,len(col),F,col),V((x,y,0)),Z))
def glutfront(sa,xa,xb,y):   # niedriges Feuer kriecht zwischen den großen Bränden durchs Gras, mit Lücken
    r=random.Random(sa); F=[]; col=[]; Z=[]; x=xa
    while x<xb:
        if noise.noise(V((x*.42,y,sa)))>-.10: Z.append((x,y+.9*noise.noise(V((x*.5,3,sa))),r.uniform(.12,.55)*(1.2+noise.noise(V((x*1.3,7,sa)))),r.uniform(.05,.12),r.uniform(0,9),r.uniform(.9,1.7),2)); _zunge(col,F,r.random()<.3)
        x+=r.uniform(.10,.42)
    if Z: FEUER.append((koerper('front',FEUERM,len(col),F,col),V((0,0,0)),Z))
def feuer_setzen(t):
    u=np.linspace(0,1,NR+1)[:,None]; q=np.linspace(0,TAU,NQ,endpoint=False)[None,:]; w=WIND(t); FMP.inputs['Location'].default_value=(-w*t*.4,0,-t*2.1)
    for b,p,Z in FEUER:
        W=[]
        for dx,dy,h,r_,ph,tk,art in Z:
            z=t*tk*6+ph; z0=0; k=1
            zu=0 if art==2 else .35
            if art==1: l=(t*tk*1.15+ph)%1; z0=h*(1.6+4.6*l); k=max(.02,min(1,l*6)*(1-l)**.8)
            hh=h*k*(.80+.26*S(z*.9)+.14*S(z*2.3+1)); f=np.sin(np.minimum(1,u*.90+.10)*math.pi)**(.62 if art!=1 else .9)*(1-.52*u)
            rad=r_*k*f*(1+.26*np.sin(u*8-z*1.7+q*2+ph)+.17*np.sin(u*15-z*2.6-q*3)+.10*np.sin(u*27-z*3.7+q)); H=z0+hh; bg=w*(z0*.55+hh*u**1.7*1.15)
            sx=(np.sin(u*4.4-z*1.05+ph)*.17*u+np.sin(u*9.5-z*1.9)*.08*u*u)*hh+bg; sy=np.sin(u*4.1-z*.95+2)*.13*u*hh
            W.append(np.stack([p.x+dx*(1-zu*u)+sx+rad*np.cos(q+u*2.2),p.y+dy*(1-zu*u)+sy+rad*np.sin(q+u*2.2)*.8,np.broadcast_to(z0+hh*u-.06,rad.shape)],-1).reshape(-1,3))
        b.data.vertices.foreach_set('co',np.concatenate(W).astype(np.float32).ravel()); b.data.update()
def rauch_bauen():
    global RAUCH,BALLEN
    for q in RAUCH: q.hide_render=True
    for e in BALLEN: bpy.data.objects.remove(e[0],do_unlink=True)
    RAUCH=[]; BALLEN=[]
    for i in range(6):
        n=Netz(RAUCHM); _ku(n,(0,0,0),1,(1,1,1),.62,1.25,34,i*3+1); me=_fe(n,'rauchz%d'%i); me.hide_render=True; me.visible_shadow=False; RAUCH.append(me)
    for k,(b,p,Z) in enumerate(FEUER):
        if b.name.startswith('front'): continue
        r0=random.Random(k*31+5); gr=max(z[2] for z in Z); anz=5 if gr<2 else 8
        for j in range(anz):
            r=random.Random(k*20+j); q=bpy.data.objects.new('ballen',RAUCH[(k*2+j)%6].data.copy()); sc.collection.objects.link(q); q.visible_shadow=False; q.visible_diffuse=False; g=mi(hx('#35181a'),hx('#120c1a'),r.random()); a=q.data.color_attributes['c']; al=r.uniform(.45,.95); a.data.foreach_set('color',np.tile(np.array((*g,al),np.float32),len(q.data.vertices))); BALLEN.append((q,p,(j+r.uniform(-.3,.3))/anz,r.uniform(.7,1.25),r.uniform(0,9),gr,r0.uniform(.75,1.4),(r.uniform(.8,1.9),r.uniform(.7,1.2),r.uniform(.5,.95))))
def rauch_setzen(t):
    w=WIND(t*.6); RMP.inputs['Location'].default_value=(-t*.25,0,-t*.35)
    for q,p,ph,tk,sa,h,br,fo in BALLEN:
        u=(t*.13*tk+ph)%1; g=(.22+1.9*u**.8)*(h/2.6)*br*min(1,u*7)*min(1,(1-u)*3.2); q.location=(p.x+w*(h*.8+7.5*u*u)+.6*S(sa+u*4)*u,p.y+.6*S(sa*2+u*3)*u,h*(.72+3.4*u)); q.scale=(g*fo[0]*(.8+u),g*fo[1],g*fo[2]); q.rotation_euler=(.3*S(sa+t*.3),-.35*u+.25*S(sa*2+t*.22),sa+t*.12); q.hide_render=g<.03
def fronten():
    for i,(a,b,y) in enumerate(((-15,-3,7.6),(-4,8,8.2),(5,16,6.9),(-14,-2,12.4),(1,14,12.9),(-15,-2,-13.2),(1,14,-13.4))): glutfront(i+1,a,b,y)
