# Skizzen für den neuen Anfang (GESCHICHTE.md "Der Anfang"):  <blender-python> filmidee.py <Ordner> szene=1..7 [breite= proben= kerne=]   -> <Ordner>/0006.png
import os,sys
D0_=os.path.dirname(os.path.abspath(__file__)); sys.argv.append('teil=idee'); exec(open(D0_+'/filmanfang.py').read()); NR_=int(OPT.get('szene',1)); OPT['bilder']='6'; ra=random.Random(NR_*7+1); DAUER=.5; WARM=13.0
def winter(warm=True,nacht=False,schnee=500,himmel=None):   # Schnee ringsum; nur um den Baum hält das Herz den Boden frei und grün
    L=welt('nacht'); rand=lambda x,y:math.hypot(x*.92,y+1.5)+1.9*noise.noise(V((x*.22,y*.22,4)))+.7*noise.noise(V((x*.9,y*.9,1)))
    for o_ in list(bpy.data.objects):
        if o_.type!='MESH': continue
        if o_.name.startswith('wiese') or o_.name.startswith('wurzel'):
            me=o_.data; a=me.color_attributes[0]; co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); f=np.empty(len(a.data)*4,np.float32); a.data.foreach_get('color',f); f=f.reshape(-1,4)
            if len(f)!=len(co): ix=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',ix)
            else: ix=np.arange(len(co))
            for i,j in enumerate(ix):
                x,y,z=co[j]; r=rand(x,y); w=weich(r,WARM-1.2,WARM+1.0) if warm else 1; n=noise.noise(V((x*.5,y*.5,7))); pf=max(0,1-abs(y+10.2+1.1*S(x*.35))/2.2)
                g=mi(mi(hx('#33501a'),hx('#6f8a2c'),max(0,min(1,.5+n))),mi(hx('#4a2f16'),hx('#80592f'),max(0,min(1,.5+n))),min(1,pf*1.6)); s_=mi(hx('#dfe8f6'),hx('#a9b8d4'),max(0,min(1,.35+.9*n))); s_=mi(s_,hx('#5a4a40'),.35*pf if not nacht else .15*pf)
                if o_.name.startswith('wurzel'): g=tuple(f[i][:3]*np.array((2.3,1.6,1.0))); s_=mi(tuple(f[i][:3]),hx('#dfe8f6'),.55)
                f[i][:3]=mi(g,s_,w)
            a.data.foreach_set('color',f.ravel())
    if not nacht:   # verschneite Hügel im Dunst
        for o_ in bpy.data.objects:
            if o_.type=='MESH' and o_.name.startswith('ferne'):
                a=o_.data.color_attributes[0]; f=np.empty(len(a.data)*4,np.float32); a.data.foreach_get('color',f); f=f.reshape(-1,4); h=f[:,:3].mean(1,keepdims=True); h=(h-h.min())/max(1e-6,h.max()-h.min()); f[:,:3]=np.array(hx('#76859c'))*(1-h)+np.array(hx('#c2ccda'))*h; a.data.foreach_set('color',f.ravel())
    GN={}
    for o_ in list(bpy.data.objects):
        if not o_.name.startswith('kl') or o_.name.startswith('kiesel'): continue
        x,y,_=o_.location; w=rand(x,y) if warm else 99
        if w<WARM-.6:
            if o_.data.name not in GN: 
                m2=o_.data.copy(); a=m2.color_attributes[0]; f=np.empty(len(a.data)*4,np.float32); a.data.foreach_get('color',f); f=f.reshape(-1,4); h=f[:,:3].mean(1,keepdims=True); f[:,:3]=np.array(hx('#2c4a12'))*(1-np.clip(h*2.2,0,1))+np.array(hx('#9ab83a'))*np.clip(h*2.2,0,1); a.data.foreach_set('color',f.ravel()); GN[o_.data.name]=m2
            o_.data=GN[o_.data.name]
        else: o_.scale=tuple(v*.62 for v in o_.scale)   # halb eingeschneit
    if schnee: schweben('schnee',schnee,(0,-10,6),(34,17,14),(-1.6,-.1,-1.5) if nacht else (-.6,-.1,-1.0),(.012,.032),.35,1.3)
    B=sc.world.node_tree.nodes['Background'].inputs; B[1].default_value=.75 if nacht else 1.0
    if not nacht:   # grauer Wintertag, damit die Sturmnacht sich abhebt
        E=next(n for n in sc.world.node_tree.nodes if n.type=='VALTORGB').color_ramp.elements
        for e,c in zip(E,('#c9ced6','#a9b4c6','#8593ac','#66758f')): e.color=(*hx(c),1)
    if not nacht: L[0].data.energy=1.5; L[0].data.color=(.80,.87,1); L[1].data.energy=.7
    return L
def glanz(e=1): return lampe(HERZ+V((0,-2.3,.0)),900*e,'#ff9a3a',.9),lampe((0,-8.6,1.6),260*e,'#ffb050',1.6)
def ganzes_herz(e=1): global HB,HM,HI; HB,HM,HI=herz_bauen(1); herz_halter(); HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.7*e
def lauf(x,y,g,ph=0,**k): return lambda t:{**dict(x=x+.02*S(t*3+ph),y=y,z=.02,gier=g,nick=.05,roll=.03*S(ph),kopf=(.05*S(ph),.15*S(ph*2)),kief=.25,leib=(.03,.06*S(ph)),fuhl=.15*S(ph)),**{a:(b(t) if callable(b) else b) for a,b in k.items()}}
def geh(art,x,y,g,gr,ph=0,name='tier',**k): F=tier(art); return dazu(F,Mitspieler(F,lauf(x,y,g,ph,**k),gr),name)
def flieg(x,y,z,g,gr,ph=0,nick=.0,beuge=.2,name='biene',roll=0): F=tier('k_biene'); return dazu(F,Flieger(F,lambda t:(V((x,y,z+.03*S(t*3+ph))),g,nick,roll,beuge),gr,ph),name)
SEIDE=glueh(stoff('seide',.35,.2,bump=0,fleck=0),'#d4deee',.05)
def faden(a,b,d=.02,durch=.10,zipfel=0):   # Seide hängt leicht durch, dicke und dünne Stränge
    a,b=V(a),V(b); objekt(SEIDE,lambda n:_ro(n,[a.lerp(b,u/12)+V((0,0,-durch*(a-b).length*4*(u/12)*(1-u/12)*.25)) for u in range(13)],lambda t:d*(.55+.35*S(t*3.14)),(1,1,1),6),'faden')
def auf_herz(d,f=1.0): return HERZ+herzform(V(d).normalized())*HR*f
RISSM=glueh(stoff('riss',.3,0,bump=0,fleck=0),'#fff2c0',7)
def riss(start,richt,l,d,tief=0,r=random.Random(5)):   # gezackter Riss auf der Oberfläche, verzweigt
    p=V(start).normalized(); g=V(richt); P=[]
    for i in range(int(l/.055)): P.append(auf_herz(p,1.006)); g=(g+V((r.gauss(0,.55),0,r.gauss(0,.55)))).normalized(); p=(p+g*.055).normalized()
    if len(P)<3: return
    objekt(RISSM,lambda n:_ro(n,P,lambda t:d*(1-t)**.7+.002,(1,1,1),6),'riss')
    if tief<2:
        for i in range(3,len(P),6-tief): riss((P[i]-HERZ),(r.choice((-1,1))*g.z+r.gauss(0,.4),0,r.gauss(0,.8)),l*r.uniform(.25,.5),d*.55,tief+1,r)
def herz_im_netz(straff=.10,menge=22,wickel=9):   # Seide: Bänder um das Herz, dazu ungleiche Bündel, die in die Rinde laufen und sich dort auffächern
    for k in range(wickel):   # schräge Wicklungen über die Vorderseite
        n0=V((ra.gauss(0,.5),ra.gauss(0,.35),1)).normalized() if k%3 else V((1,ra.gauss(0,.3),ra.gauss(0,.4))).normalized(); a=n0.orthogonal().normalized(); b=n0.cross(a); h=ra.uniform(-.55,.55); P=[]
        for u in range(49): q=u/48*TAU; P.append(auf_herz(a*C(q)+b*S(q)+n0*h,1.012+.004*k%2))
        objekt(SEIDE,lambda n:_ro(n,P,lambda t:.009+.007*S(t*23+k),(1,1,1),5),'wicklung')
    for k in range(7):   # Bündel
        q=k/7*TAU+ra.uniform(-.35,.35); a=HERZ+V((C(q)*1.95,-.55+ra.uniform(-.25,.1),S(q)*2.25)); b=auf_herz((C(q+ra.uniform(-.3,.3)),-.55,S(q+ra.uniform(-.3,.3)))); m=b.lerp(a,ra.uniform(.35,.6))+V((0,-.08,-straff*.8))
        for i in range(max(3,menge//5)): faden(b+V((ra.gauss(0,.10),0,ra.gauss(0,.10))),m+V((ra.gauss(0,.02),0,ra.gauss(0,.02))),.012,straff*.4); faden(m,a+V((ra.gauss(0,.22),ra.gauss(0,.1),ra.gauss(0,.26))),.010,straff)
def nase(t): return
def los(kam_,ziel,br,roll=0,boden=.35,pr=()):
    global LAGER; LAGER=rechne(DAUER) if FIGUREN else []; kam=baue_kamera([dict(von=0,k=[(0,kam_,ziel,br),(DAUER,kam_,ziel,br)],r=[(0,roll),(DAUER,roll)],boden=boden)],DAUER,lambda s:s); rechnen('idee%d'%NR_,DAUER,lambda s:s,kam,BILD,pr)
BILD=lambda t,s,kp,kq,sn:None
if NR_==1:   # draußen der endlose Winter, nur um den Baum leuchtet ein warmer grüner Kreis. Verfeindete Völker stapfen nebeneinander darauf zu
    winter(schnee=900); ganzes_herz(1.6); glanz(3.2); lampe((0,-10,5),2600,'#ff9a40',3)
    for i,(x,y) in enumerate(((-3.0,-25.6),(-1.5,-24.2),(-3.4,-23.0),(-.7,-22.0))): geh('k_ameise',x,y,H2+.25-.12*i,.62,i*1.9,'ameise%d'%i,z=-.20,kopf=(-.25,.1*S(i)),fuhl=-.35)
    geh('k_spinne',3.0,-24.6,H2+.18,.72,1,'spinne0',z=-.22); geh('k_spinne',4.4,-21.6,H2+.3,.64,2,'spinne1',z=-.2); flieg(.9,-23.0,1.9,H2+.1,.6,1); flieg(2.0,-20.5,2.6,H2+.05,.55,3)
    los((-1.0,-36.0,6.6),(.3,-9,3.0),22,-.02)
if NR_==2:   # jedes Volk gibt dem Herzen, was es kann
    winter(schnee=60); ganzes_herz(1.0); glanz(.8); herz_im_netz(.12,26)
    NEK=glueh(stoff('nektar',.05,.4,bump=0,fleck=.05),'#ff9a10',.35); objekt(NEK,lambda n:[_ku(n,(-1.60,-7.02,5.18),(.10,.10,.14),hx('#ff9a10'),.05,2,18)]+[_ku(n,auf_herz((-.75+.14*i,-.8,.75-.25*i),1.01),(.07,.05,.10+.03*i),hx('#ffb020'),.1,2,12) for i in range(4)],'tropfen')
    flieg(-2.55,-7.55,5.05,.50,.66,1,.10,.30,'biene0',-.05); flieg(-4.6,-8.8,4.0,.6,.58,3,-.1,.25,'biene1')
    F=tier('k_spinne'); dazu(F,Mitspieler(F,lambda t:dict(x=2.75,y=-7.05,z=3.7,gier=P3-.42,nick=.42,roll=-.12,kopf=(0,0),kief=.3,leib=(.05,.05),wurf=1,luft=1),.56),'spinne'); faden((3.0,-6.9,4.6),(3.7,-7.4,11.5),.014,0); faden((2.0,-7.25,4.35),auf_herz((.7,-.7,.2)),.02,.05); faden((2.1,-7.3,3.9),auf_herz((.6,-.7,-.4)),.016,.05)
    ERDE=stoff('erdklumpen',.95,bump=.6,bs=9,fleck=.3)
    for i,(x,y,g) in enumerate(((-2.7,-9.6,.9),(-.5,-9.9,1.75),(1.5,-9.7,1.3),(3.6,-9.5,2.2))): k=geh('k_ameise',x,y,g,.56,i*2.3,'ameise%d'%i,nick=-.06,kopf=(-.18,.1*S(i*3)),kief=.5); objekt(ERDE,lambda n,x=x,y=y,g=g:[_ku(n,(x+C(g)*1.35+ra.uniform(-.2,.2),y+S(g)*1.35+ra.uniform(-.2,.2),.14+.1*j),(.22-.04*j,.2-.03*j,.15),hx(ra.choice(('#5a3a1c','#7a5430'))),.5,3,14,i*5+j) for j in range(3)],'erde')
    los((-1.2,-17.6,3.3),(.05,-7.4,2.75),25,.02)
if NR_==3:   # der Schwur vor dem gefesselten Herzen, dahinter alle Völker, draußen fällt Schnee
    winter(schnee=700); ganzes_herz(1.2); glanz(1.4); herz_im_netz(.10,20); DAUER=4.2; ZT_=bund_szene(); OPT['bilder']=str(int(3.65*FPS))
    for runde in range(4):
        LAGER=rechne(DAUER,nur=(KI,NI,LI) if runde else None); M=[]
        for (w,k),i in((('K','0r'),KI),(('N','0l'),NI)): a,b=glied(FIGUREN[i][0],bei(i,ZT_+.3),k); q=naechst(PB,a,b); M.append((q-PB).length); ZI[w,k]=ZI[w,k]+(PB-q)*1.1
        if max(M)<.05: break
    for i,(x,y) in enumerate(((-6.4,-9.6),(-5.2,-8.9),(5.6,-9.0),(6.9,-9.7),(7.9,-8.9))): geh(('k_ameise','k_spinne','k_ameise','k_spinne','k_ameise')[i],x,y,math.atan2(-11-y,-x),.52,i*2.1,'zeuge%d'%i,nick=-.10,kopf=(-.30,0))
    los((-1.8,-19.4,1.5),(.0,-9.6,3.35),25,-.03)
if NR_==4:   # Sturmnacht: im Herzen liegt etwas Zusammengerolltes. Es stößt von innen gegen den Bernstein
    winter(nacht=True,schnee=260); ganzes_herz(.25); b=HM.node_tree.nodes['Principled BSDF'].inputs; b['Transmission Weight'].default_value=.86; b['Roughness'].default_value=.04; b['IOR'].default_value=1.12; HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.10; herz_im_netz(.04,16,2)
    q=objekt(glueh(stoff('innenlicht',.4,0,bump=0,fleck=0),'#ff9a28',1.5),lambda n:_ku(n,HERZ+V((0,.75,.05)),(1.5,.12,1.6),hx('#ff9a28'),.1,2,28),'innenlicht'); q.visible_camera=False
    DU=stoff('schatten',.7,.1,bump=0,fleck=0)
    def wesen(n):   # eine zusammengerollte Larve mit Ringen und großem Auge, dahinter der Rücken einer zweiten
        for dx,dz,gr,dr,l,y in((-.02,-.02,.46,.75,4.3,-.25),(.40,.52,.26,.2,2.6,.28)):
            P=[HERZ+V((dx+gr*C(dr+l*u/40),y,dz+gr*1.12*S(dr+l*u/40))) for u in range(41)]; _ro(n,P,lambda t:gr*.52*(S(.45+t*2.45))**.6*(1+.13*abs(S(t*3.14*8))),hx('#1c0703'),18); _ku(n,P[0],(gr*.50,gr*.34,gr*.48),hx('#1c0703'),.03,2,20)
    objekt(DU,wesen,'wesen'); riss((.35,-.8,.25),(.7,0,.5),.75,.020); riss((.35,-.8,.25),(-.6,0,-.6),.55,.016); lampe(HERZ+V((.4,-1.5,.3)),3,'#ffd080',.2); lampe((3.5,-12,9),900,'#9fb4ff',1.2)
    los((1.3,-11.6,4.1),(.05,-5.5,4.35),40,.05)
if NR_==5:   # der Baum brennt, alle drei wollen das Herz retten und machen es schlimmer
    winter(nacht=True,schnee=240); ganzes_herz(.9); HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.8; glanz(.6)
    for s_,r_,l,d in(((.35,-.8,.25),(.7,0,.5),1.0,.026),((.35,-.8,.25),(-.7,0,-.5),1.1,.026),((.0,-.9,-.1),(-.6,0,.7),.9,.02)): riss(s_,r_,l,d)
    ZB_=V((4.6,-2.2,13.5)); FWA=Feuerwand(ZB_,-1.05); DRA=Dunkelrauch([((5.0,-3.6,10),.0,1.3),((6.2,-4.4,13),.0,1.6)],-4,12)
    for i,(x,y,b_,h_) in enumerate(((6.3,-7.2,1.9,3.0),(8.6,-9.0,1.5,2.2))): feuer(x,y,b_,h_,i+60,11,True)
    lampe((5.5,-10,4),2600,'#ff7a2a',1.0); lampe((4.2,-9,10),2600,'#ff7a2a',1.2)
    for i,(x,y,z,g,nk) in enumerate(((3.9,-8.6,6.3,.75,-.35),(5.4,-9.6,4.9,1.0,-.3),(2.9,-8.9,7.7,.6,-.3),(6.9,-10.4,6.3,1.2,-.35))): flieg(x,y,z,g,.6,i*1.7,nk,.1,'biene%d'%i)   # Flügel zum Feuer: der Wind facht es an
    for i,(x,z,e) in enumerate(((-3.4,5.9,-1),(-3.9,3.6,-1))):   # Spinnen ziehen mit aller Kraft
        F=tier('k_spinne'); dazu(F,Mitspieler(F,lambda t,x=x,z=z,i=i:dict(x=x,y=-7.3-.3*i,z=z-.6,gier=.35,nick=.55,roll=.15,kopf=(0,0),kief=.8,leib=(.2,.05),wurf=1,luft=1),.6),'spinne%d'%i)
        for k in range(4): faden((x+1.0,-7.3-.2*i,z+.05*k),auf_herz((-.8+.12*k,-.7,.5-.3*k-.3*i)),.026-.003*k,.0)
    herz_im_netz(.0,12); LOCH=stoff('loch',.95,bump=.6,bs=9,fleck=.3)
    objekt(LOCH,lambda n:[_ku(n,(ra.gauss(-.2,1.5),-8.7-abs(ra.gauss(0,.8)),.12),(ra.uniform(.12,.34),ra.uniform(.12,.3),ra.uniform(.1,.26)),hx(ra.choice(('#4a2f16','#6a4422','#2c1c10'))),.5,3,12,j) for j in range(46)],'aushub')
    for i,(x,y,g,nk) in enumerate(((-2.0,-9.6,1.25,-.22),(-.3,-10.0,1.6,-.26),(1.5,-9.7,1.9,-.22),(-3.7,-10.4,.8,-.15))): geh('k_ameise',x,y,g,.6,i*1.9,'ameise%d'%i,nick=nk,kopf=(-.35,.2*S(i*2)),kief=.8); [spritz(.02+.03*j,(x+C(g)*1.2,y+S(g)*1.2,.2),9,(-1.2*C(g),-1.6,3.2),'erde',1.6,(.8,1.3),(.03,.09)) for j in range(4)]
    for i in range(60): spritz(ra.uniform(-.8,.2),(ra.uniform(2.5,8),ra.uniform(-9,-7),ra.uniform(.5,12)),3,(-.4,-.3,1.8),'glut',1.1,(.8,1.8),(.014,.035))
    BILD=lambda t,s,kp,kq,sn:(FWA.setzen(t),DRA.setzen(t)); los((-2.2,-19.9,2.6),(.9,-7.2,3.3),24,.04)
if NR_==6:   # zersprungen. Im Rauch sieht jede Königin nur die anderen am Herzen
    winter(nacht=True,schnee=300); herz_halter(); HB,HM,HI=herz_bauen(34); HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.22; HI.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.42
    for o_,m_ in HB: x=ra.gauss(.1,1.7); y=-11.4+ra.gauss(0,.9); sk=ra.uniform(.45,.85); o_.scale=(sk,)*3; g=max(o_.dimensions)*sk; o_.location=(x,y,.02+g*.18); o_.rotation_quaternion=Quaternion((ra.gauss(0,1),ra.gauss(0,1),ra.gauss(0,1)),ra.uniform(0,3)).normalized()
    for i in range(9): q=i/9*TAU; a=HERZ+V((C(q)*1.8,-.6,S(q)*2.1)); faden(a,a+V((-C(q)*ra.uniform(.2,.7),-.5,-ra.uniform(.8,2.0))),.016,0)   # gerissene Fäden hängen herab
    lampe((.1,-11.2,1.1),420,'#ff9a30',.5); FWA=Feuerwand(V((4.2,-3.0,15)),-1.2,30); DRA=Dunkelrauch([((4,-6.5,4),.0,1.7),((-4.6,-7.2,1.5),.0,1.4),((5.6,-8.2,1.0),.0,1.4)],-3,12); lampe((6,-9,9),2200,'#ff7a2a',1.2)
    K,N_=figur('k_karmina'),figur('k_nyxara'); L=lavinia()
    KI=dazu(K,Mitspieler(K,lambda t:dict(x=-4.1,y=-11.3,z=.02,gier=.10,nick=.16,roll=.02,kopf=(.10,-.10),kief=.75,leib=(.05,.1),fuhl=-.3,hand={'0r':((-1.9,-11.7,2.3),1)}),1),'Karmina'); NI=dazu(N_,Mitspieler(N_,lambda t:dict(x=4.5,y=-11.0,z=.04,gier=P3-.12,nick=.18,roll=-.03,kopf=(0,0),kief=.6,leib=(.05,.05),hand={'0l':((2.4,-11.6,2.7),1)}),1),'Nyxara'); LI=dazu(L,Flieger(L,lambda t:(V((.4,-8.3,4.5)),-.55,-.10,.05,.75),.98),'Lavinia')
    BILD=lambda t,s,kp,kq,sn:(FWA.setzen(t),DRA.setzen(t)); los((-.6,-20.6,1.7),(.2,-9.6,2.75),25,-.03)
if NR_==7:   # der Winter ist zurück. Ein Splitter wärmt nur wenige, aus dem Dunkel kommen die anderen
    winter(warm=False,nacht=True,schnee=800); HB,HM,HI=herz_bauen(16,5); HM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.30; HI.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55; G_=max(HB,key=lambda q:max(q[0].dimensions))
    for o_,_ in HB: o_.hide_render=o_ is not G_[0]
    G_[0].location=(0,-14.0,.30); G_[0].scale=(.78,)*3; G_[0].rotation_quaternion=Quaternion((.3,.2,1),.7); lampe((0,-14.6,1.0),330,'#ff9a30',.4)
    objekt(stoff('taut',.9,.2,bump=.5,bs=12,fleck=.3),lambda n:_ku(n,(0,-14.0,-.03),(2.1,1.5,.09),hx('#4a3018'),.35,2.5,30),'taut')   # nur dieser Fleck ist getaut
    for i,(x,y,g) in enumerate(((-1.7,-13.6,-.2),(-1.2,-15.1,.75),(1.6,-13.3,P3+.4),(.3,-12.6,-H2))): geh('k_ameise',x,y,g,.5,i*2.2,'ameise%d'%i,z=-.22,kopf=(-.12,.1),leib=(.12,.1),fuhl=-.3)
    geh('k_ameise',-3.7,-15.5,.35,.5,5,'erfroren',z=-.42,roll=.75,kopf=(-.3,.3),fuhl=-.8)   # diese hat es nicht mehr geschafft
    geh('k_spinne',5.2,-14.6,P3+.03,.85,1,'spinne0',kief=.8); geh('k_spinne',7.0,-12.2,P3+.15,.75,3,'spinne1',kief=.6); flieg(-4.6,-12.6,3.0,-.25,.62,1,.05,1.1,'biene0'); flieg(-6.0,-11.6,3.9,-.2,.58,2,.0,.9,'biene1'); flieg(-3.2,-11.0,4.3,-.5,.55,4,.0,1.0,'biene2')
    lampe((7,-18,4),260,'#7f98ff',1.0); lampe((-6,-17,5),200,'#7f98ff',1.0); los((.2,-22.8,1.35),(.25,-13.0,1.75),25,.02)
