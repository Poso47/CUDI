# Film 2 der Ameisen: Flucht durchs Feuer, der letzte Bissen, Eingraben und Verschließen.  <blender-python> filmflucht.py <Ordner> [wie filmhoehle.py]
import os,sys
D_=os.path.dirname(os.path.abspath(__file__)); Q_=open(D_+'/filmrettung.py').read(); __file__=D_+'/filmrettung.py'
Q_=Q_.replace("NSIM=int(14/DT)+2","NSIM=int(3.4/DT)+2"); i_=Q_.index("; assert {'S0r'"); Q_=Q_[:i_]+Q_[Q_.index('\n',i_):]
Q_=Q_.replace("for k_,a,b_ in(('0l',SCHNITT-.10","for k_,a,b_ in() and (('0l',SCHNITT-.10")
exec(Q_.split('# ---------- Kamera')[0])
WEG={'S0r','F0r','S0l','F0l','S1r','F1r','A2r','A3r'}
for F in(NY,*[h[0] for h in HEER]):
    for k,b in F['obj']: b.hide_render=True
for o in sc.objects:
    if o.parent in LKN.values(): o.hide_render=True
for k,b in KA['obj']:
    if k in WEG: b.hide_render=True
for n_ in('0l','1r'):
    q=KA['bein'][n_]; n=Netz(glm); _ku(n,q['g'],(.105,.105,.105),hx('#ff8a3a'),.35,3,18); b=_fe(n,'stw2'); b.parent=KA['kn']['T'+n_]
for o_,m,z,k_ in STM: o_.hide_render=True
for d in TEILCH: d['b'].hide_render=d['a']!='asche'
for o_,tz in STW: o_.hide_render=True
LOCH=-5.9; PI=math.pi; HAPP=3.55; GRAB=6.3
def regie_f(t):
    x=bahn([(0,8.2),(.8,6.3),(1.15,5.8),(1.9,3.9),(2.3,3.3),(3.0,1.7),(3.4,1.25),(4.1,1.1),(4.6,.6),(5.2,-1.2),(5.7,-2.6),(6.1,-3.5),(6.5,-3.75),(8.0,-3.95),(8.6,-4.6),(9.3,-5.75),(10,-6.4),(60,-6.4)],t); hink=S(t*7.4)
    gr=1 if GRAB<t<8.3 else 0; w=S(t*17)*gr
    z=bahn([(0,-.05),(1.0,-.12),(1.2,-.34),(1.6,-.10),(2.3,-.12),(2.5,-.30),(3.0,-.10),(3.5,-.22),(4.1,-.10),(6.2,-.14),(8.0,-.30),(8.6,-.62),(9.3,-1.75),(9.9,-3.4),(60,-4)],t)+.035*hink*(1 if t<6 else 0)
    nick=bahn([(0,.05),(1.0,.02),(1.2,-.16),(1.6,.08),(2.5,-.12),(3.0,.05),(3.5,-.20),(3.8,-.02),(4.2,.10),(5.4,.02),(6.2,-.10),(8.0,-.30),(8.6,-.62),(9.3,-1.0),(60,-1.1)],t)+.04*w
    kopf=(bahn([(0,.05),(1.2,-.25),(1.6,.1),(2.5,-.2),(3.0,.05),(3.5,-.46),(3.75,-.1),(4.2,.18),(5.4,.05),(6.2,-.25),(8.3,-.35),(60,-.2)],t)+.14*w,bahn([(0,-.1),(1.0,.35),(1.6,.0),(2.4,-.3),(3.2,.05),(4.05,.62),(4.5,.62),(4.9,.05),(6.2,0),(60,0)],t)+.10*S(t*8.5)*gr)
    hand={}
    if gr: hand={'0l':((x-1.3,.55,.3),0)}
    return dict(x=x,y=.1+.10*S(t*2.1)*(1 if t<6 else .2),z=z,nick=nick,roll=bahn([(0,.06),(1.2,.24),(1.6,.04),(2.5,.22),(3.0,.05),(4,.10),(6.2,.05),(60,0)],t)+.05*hink*(1 if t<6 else 0),gier=PI+bahn([(0,.05),(1.2,-.12),(2.4,.12),(3.5,-.05),(4.2,-.10),(5.4,.06),(60,0)],t),kopf=kopf,kief=bahn([(0,.6),(1.2,1.0),(1.8,.4),(3.2,1.1),(3.50,1.1),(3.62,.35),(60,.35)],t)+.25*max(0,w),leib=(bahn([(0,-.05),(1.2,.12),(2.5,-.1),(3.5,.05),(6.2,-.08),(8.6,.25),(60,.3)],t)+.06*w,.10*S(t*3.7)),hand=hand,fuhl=bahn([(0,-.4),(1.2,.3),(2.5,-.3),(4.2,.4),(5,-.5),(60,-.5)],t),luft=0)
LK=Laeufer(KA,regie_f); LAG=[]; TOTAL=11.0
for i in range(int(TOTAL/DT)+3): X=LK.schritt(i*DT,DT); LAG.append({k:(v.copy() if k!='tuch' else v) for k,v in X.items()})
# ---------- Futter: der letzte Bissen, liegt am Weg und wird mitgenommen
n=Netz(stoff('bissen',.55,.35,.25,bump=.35,bs=16,fleck=.2)); FU=V((1.72,0,.62)); rf=random.Random(6)
for i in range(9): _ku(n,(rf.uniform(-.17,.17),rf.uniform(-.17,.17),rf.uniform(-.10,.14)),rf.uniform(.12,.19),mi(hx('#c98a3a'),hx('#f0c060'),rf.random()),.25,2,18,i)
BIS=_fe(n,'bissen'); BIS.rotation_mode='QUATERNION'
liegt_=(LAG[int(HAPP/DT)]['K']@FU); liegt_=V((liegt_.x,liegt_.y,max(.16,liegt_.z))); print('Bissen',tuple(round(v,2) for v in liegt_),flush=True)
def bissen(t):
    if t<HAPP: return liegt_,Quaternion()
    M=LAG[int(min(t,TOTAL)/DT)]['K']; p=M@FU; u=min(1,(t-HAPP)/.10); return liegt_.lerp(p,u),M.to_quaternion()
# ---------- Loch: dunkler Schlund mit Wall aus Aushub, schließt sich hinter ihr
sl=Netz(stoff('schlund',1,bump=0,fleck=0,glanz=0)); g0=[_pt(sl,(C(a/40*TAU),S(a/40*TAU)*.72,.0),(.004,.002,.001)) for a in range(40)]; sl.f.append(tuple(g0)); SL=_fe(sl,'schlund'); SL.location=(LOCH,.05,.075)
WALL=[]; wm=stoff('aushub',.95,bump=.5,bs=18,fleck=.2); rw=random.Random(12)
for i in range(460):
    n=Netz(wm); s=.03+.13*rw.random()**1.8; _ku(n,(0,0,0),(s*1.2,s,s*.85),mi(hx('#2c1a14'),hx('#7a5038'),rw.random()),.5,2,12,i); b=_fe(n,'wall'); a=rw.uniform(0,TAU); r_=rw.uniform(1.0,1.7); ziel=V((LOCH+C(a)*r_*1.02,.05+S(a)*r_*.76,.05+max(0,.42-.5*abs(r_-1.25))*rw.random())); innen=V((LOCH+C(a)*.75*rw.random(),.05+S(a)*.55*rw.random(),.10+.22*rw.random())); WALL.append((b,GRAB+.15+2.0*(i/460),ziel,9.55+1.0*rw.random(),innen,rw.random()<.62))
def wall_setzen(t):
    o_=bahn([(0,0),(GRAB+.1,0),(8.2,1.0),(9.4,1.06),(10.6,.15),(60,.1)],t); SL.scale=(max(.001,o_),max(.001,o_),1); SL.hide_render=o_<.02
    for b,t0_,z,t1_,inn,zu in WALL:
        s=t-t0_; b.hide_render=s<0
        if s<0: continue
        u=min(1,s/.45); p=V((LOCH+.9,.05,.2)).lerp(z,u)+V((0,0,1.5*u*(1-u)*(1+z.y%.7)))
        if zu and t>t1_: q=min(1,(t-t1_)/.35); p=z.lerp(inn,q)+V((0,0,.35*q*(1-q)*2))
        b.location=p; b.rotation_euler=(u*7*(z.x%1),u*5,0)
# Der Umhang bleibt am Wall hängen, reißt ab und liegt danach halb verschüttet draußen (in der Höhle trägt sie keinen mehr)
RISS=8.92; ABR={}
def lage(k,t): q=t/DT; j=min(int(q),len(LAG)-2); return LAG[j][k].lerp(LAG[j+1][k],q-j)
def umhang(t):
    if t<RISS:
        q=t/DT; j=min(int(q),len(LAG)-2); u=q-j; tuch_setzen(KA,LAG[j]['tuch']*(1-u)+LAG[j+1]['tuch']*u,t,LAG[j]['B'].inverted()@LAG[j]['H']); return
    if not ABR:
        q=RISS/DT; j=int(q); u=q-j; tuch_setzen(KA,LAG[j]['tuch']*(1-u)+LAG[j+1]['tuch']*u,RISS,LAG[j]['B'].inverted()@LAG[j]['H']); M=np.array(lage('B',RISS),np.float32)
        for b,v,_ in KA['tuch']:
            w=np.empty(len(b.data.vertices)*3,np.float32); b.data.vertices.foreach_get('co',w); ABR[b.name]=w.reshape(-1,3)@M[:3,:3].T+M[:3,3]; b.parent=None; b.matrix_world=Matrix()
    G,ra=ellipse(KA); Q=np.array(lage('H',t)@G,np.float32); Qi=np.linalg.inv(Q)
    for b,_,_ in KA['tuch']:
        w=ABR[b.name].copy(); x,y=w[:,0],w[:,1]; e=np.clip((t-RISS-.10*np.clip(x-LOCH-.8,0,3)/3)/.62,0,1); e=e*e*(3-2*e); w[:,0]+=.22*e; w[:,1]=y*(1+.10*e); x,y=w[:,0],w[:,1]
        ri=np.hypot((x-LOCH)/1.02,(y-.05)/.76); hoch=np.maximum(.07,np.where(ri<1.25,.52-.9*(1.25-ri),.56-.95*(ri-1.25)))+.045*np.sin(y*9+x*2.1)+.03*np.sin(x*6-y*3)+.05*np.sin(t*5+x*4)*(1-e)*e; w[:,2]=w[:,2]*(1-e)+np.maximum(.05,hoch+.12*(w[:,2]-w[:,2].mean())*.4)*e
        p_=(w@Qi[:3,:3].T+Qi[:3,3])/ra; l=np.linalg.norm(p_,axis=1); d_=(l<1)&(e<.97); f=p_[d_]/np.maximum(l[d_],.05)[:,None]; w[d_]=(f*ra)@Q[:3,:3].T+Q[:3,3]
        b.data.vertices.foreach_set('co',w.ravel()); b.data.update()
# Feuer im Vordergrund und am Weg: die Kamera zieht daran vorbei
for i,a in enumerate([(6.6,-3.7,1.1,1.0),(2.9,-3.9,1.3,.9),(-1.6,-4.1,1.0,.7),(4.4,2.3,1.3,1.7),(-.6,2.7,1.5,2.0),(-3.2,2.9,1.2,1.5)]): feuer(*a,i+40,9)
# Glut, Funken, Erdbrocken
def neu(t,p,v,l,g,a): b_=bpy.data.objects.new('t',VOR[a][0]); sc.collection.objects.link(b_); b_.rotation_mode='QUATERNION'; b_.visible_shadow=b_.visible_diffuse=False; NEU.append(dict(t=t,p=V(p),v=V(v),l=l,g=g,a=a,b=b_))
NEU=[]; rt=random.Random(3)
for i in range(150): t=rt.uniform(0,6.2); X=LAG[int(t/DT)]; q=X[rt.choice(('T0r','T0l','T1r'))].translation; q=(X['T1r']@KA['bein']['1r']['g'] if i%2 else X['T0r']@KA['bein']['0r']['g']); neu(t,q,(rt.uniform(-.2,.8),rt.uniform(-.5,.1),rt.uniform(0,.9)),rt.uniform(.5,1.1),rt.uniform(.010,.026),'saft')
for i in range(260): t=rt.uniform(GRAB,8.4); neu(t,(LOCH+1.1+rt.uniform(-.5,.4),rt.uniform(-.5,.6),.15),(rt.uniform(.2,3.2),rt.uniform(-1.3,1.0),rt.uniform(1.2,3.8)),rt.uniform(.6,1.2),rt.uniform(.02,.07),'erde')
for z_ in(1.15,2.45):
    for i in range(34): x_=LAG[int(z_/DT)]['B'].translation.x; neu(z_,(x_+rt.uniform(-1.4,1),rt.uniform(-.7,.5),.05),(rt.uniform(-1.6,1),rt.uniform(-.8,.3),rt.uniform(.3,1.6)),rt.uniform(.4,.9),rt.uniform(.015,.05),'erde')
EIN=[(0,2.35,[(0,(5.2,-7.4,.8),(7.2,0,1.6),27),(2.35,(1.0,-7.0,.6),(3.0,0,1.55),27)],[(0,.08),(1.2,-.08),(2.35,.05)]),
 (2.35,3.9,[(0,(-2.4,-4.6,.45),(2.6,0,1.35),27),(1.55,(-2.0,-4.0,.32),(.7,0,.95),29)],[(0,-.10),(1.55,.05)]),
 (3.9,5.6,[(0,(-3.2,-5.4,.7),(.3,0,1.5),29),(1.7,(-5.6,-6.2,.6),(-1.9,0,1.5),27)],[(0,.05),(1.7,-.06)]),
 (5.6,8.5,[(0,(-8.6,-5.6,1.5),(-3.6,0,1.1),28),(1.4,(-8.4,-5.2,.5),(-4.3,0,.95),29),(2.9,(-5.0,-6.4,.6),(-4.7,0,.85),29)],[(0,-.06),(1.4,.08),(2.9,0)]),
 (8.5,11.0,[(0,(-4.4,-6.6,1.9),(-5.0,0,.8),29),(1.1,(-5.2,-5.4,2.7),(-5.8,0,.25),30),(2.5,(-5.9,-4.4,3.5),(-5.9,.05,.1),32)],[(0,0),(2.5,.10)])]
def kamera(t):
    e=next((e for e in EIN if t<e[1]),EIN[-1]); s=t-e[0]; K_=e[2]; w=sum(a*math.exp(-(t-z)*7) for z,a in((1.15,.07),(2.45,.07)) if t>=z)+(.012 if GRAB<t<8.4 else 0); p=bahn([(a[0],a[1]) for a in K_],s)+V((.014*S(t*2.1)+w*S(t*61),0,.014*S(t*2.7)+w*S(t*73))); z=bahn([(a[0],a[2]) for a in K_],s); return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),bahn(e[3],s)),bahn([(a[0],a[3]) for a in K_],s),(z-p).length
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=120; c.dof.use_dof=True; c.dof.aperture_fstop=1.2; BL.data.energy=0
N=int(TOTAL*FPS); LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(int(OPT.get('von',0)),min(N,int(OPT.get('bis',99999))),int(OPT.get('schritt',1)))); spur={}
def merk(b,f,p,q):
    l=spur.setdefault(b,[[],[],[]]); q=-q if l[2] and q.dot(l[2][-1])<0 else q; l[0].append(f); l[1].append(p); l[2].append(q)
for i in LISTE:
    f=5+i*3; e=next((e for e in EIN if i/FPS<e[1]),EIN[-1])
    for h in(-1,0,1):
        t=max(e[0],min(e[1]-1e-4,(i+h*.5)/FPS)); q=t/DT; j=min(int(q),len(LAG)-2)
        for k,b in KA['kn'].items(): merk(b,f+h,*misch(LAG[j][k],LAG[j+1][k],q-j))
        merk(BIS,f+h,*bissen(t)); p,q,_,_=kamera(t); merk(KAM,f+h,p,q)
from bpy_extras import anim_utils
for b,s in spur.items():
    ac=bpy.data.actions.new('a'); ad=b.animation_data_create(); sl_=ac.slots.new('OBJECT',b.name); ad.action=ac; ad.action_slot=sl_; cb=anim_utils.action_ensure_channelbag_for_slot(ac,sl_)
    for pfad,W,n_ in(('location',s[1],3),('rotation_quaternion',s[2],4)):
        for a in range(n_): fc=cb.fcurves.new(pfad,index=a); fc.keyframe_points.add(len(W)); co=np.empty(len(W)*2); co[0::2]=s[0]; co[1::2]=[w_[a] for w_ in W]; fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.ones(len(W),np.int32)); fc.update()
r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',4)); r.use_persistent_data=True; r.use_motion_blur=True; r.motion_blur_shutter=.7
cy=sc.cycles; cy.samples=int(OPT.get('proben',8)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.06; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transparent_max_bounces=14; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'; print('bereit',round(time.time()-t0,1),'Bilder',len(LISTE),'von',N,flush=True)
for i in LISTE:
    ziel=os.path.join(AUS,'%04d.png'%i)
    if os.path.exists(ziel): continue
    t=i/FPS; t1=time.time(); sc.frame_set(5+i*3); q=t/DT; j=min(int(q),len(LAG)-2); u=q-j
    umhang(t); _,_,br,ab_=kamera(t); c.lens=br; c.dof.focus_distance=ab_; feuer_setzen(t+20); rauch_setzen(t+20); wall_setzen(t); BIS.hide_render=t>9.3
    for d in NEU+[d for d in TEILCH if d['a']=='asche']: p,q_,g=teilchen(d,t); d['b'].location=p; d['b'].rotation_quaternion=q_; d['b'].scale=g
    for n_,l in enumerate(FL): l.data.energy=(430+90*S(t*13+n_*2)+70*S(t*23+n_))
    r.filepath=ziel; bpy.ops.render.render(write_still=True); print('BILD',i,round(t,2),round(time.time()-t1,1),flush=True)
