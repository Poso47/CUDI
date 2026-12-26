# Film 1, letzte Einstellung: alle drei prallen aufeinander, die Zeit steht fast, die Kamera kreist 2,5-mal um sie und hält im Bild der Teamwahl.
# <blender-python> filmkreis.py <Ordner> [fps=24 breite=960 proben=8 kerne=4 bilder=.. von= bis= schritt= turns=2.5]   teile=1: nur Schlussbild, je Königin freigestellt, und leer
import os,sys
D_=os.path.dirname(os.path.abspath(__file__)); Q_=open(D_+'/filmrettung.py').read(); __file__=D_+'/filmrettung.py'
Q_=Q_.replace("NSIM=int(14/DT)+2","NSIM=int(3.4/DT)+2").replace("range(int(6.4/DT)): X0=V0","range(int(6.4/DT)): X0=V0"); i_=Q_.index("; assert {'S0r'"); Q_=Q_[:i_]+Q_[Q_.index('\n',i_):]
Q_=Q_.replace("for k_,a,b_ in(('0l',SCHNITT-.10","for k_,a,b_ in() and (('0l',SCHNITT-.10")
exec(Q_.split('# ---------- Kamera')[0])
AN=.85; UM_=7.6; HALT=.75; DAUER=AN+UM_+HALT; TURN=float(OPT.get('turns',2.5)); XK,XN_=-1.0,.85
def zeit(s,ziel):   # stürmt heran, dann kriecht die Zeit
    return ziel-(AN-s) if s<AN-.1 else ziel-.1+.1*(1-math.exp(-(s-AN+.1)/.1))+.0045*max(0,s-AN)
lo=[]
for o in sc.objects:
    if o.parent in LKN.values() and o.type=='MESH': lo+=[tuple(V(c_)) for c_ in o.bound_box]
lo=np.array(lo); MIT=V((lo.min(0)+lo.max(0))/2)
def lav(s):
    p=bahn([(0,(3.6,4.6,8.4)),(.45,(1.2,2.4,5.4)),(.85,(0,1.0,3.30)),(1.5,(0,1.0,3.42)),(3.5,(0,1.0,3.34)),(DAUER,(0,1.0,3.35))],s); g=bahn([(0,-150),(.85,-80),(DAUER,-78)],s); n=bahn([(0,-20),(.6,30),(1.0,12),(DAUER,14)],s)
    M=T_(p)@Rz(math.radians(g))@Ry(math.radians(n))@Matrix.Scale(.98,4)@T_(-MIT); fl=S(min(s,AN)*TAU*10+max(0,s-AN)*TAU*.32)*(1 if s<AN else math.exp(-max(0,s-AN)*.35)); be=.12*S(s*1.3)*math.exp(-max(0,s-AN-UM_+1.5)*2)*(1 if s<AN+UM_ else 0)
    X={'B':M,'H':M@um(LTAILLE,Ry(-be))}
    for e,k in((1,'FLl'),(-1,'FLr')): X[k]=M@um(V((0,e*.27,1.56)),Rx(e*.42*fl))
    return X
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=120; c.dof.use_dof=True; c.dof.aperture_fstop=2.0
def kamera(s):
    u=max(0,min(1,(s-.35)/(AN+UM_-.35))); r_=(1-u)**1.75; th=-TURN*TAU*r_; bk=(1-C(th))/2; w=min(1,(1-u)*2.6); w=w*w*(3-2*w)
    p=V(((10.9+4*max(0,r_-.8)*5)*S(th),.4-(11.6-(5.6)*bk*bk)*C(th),1.15+w*(.9*bk+1.1*(.5-.5*C(th*.5+.6))+2.2*max(0,r_-.45)))); z=V((.35-.3*w,0,2.3-.15*w*bk)); br=32-w*(7.5+2.5*bk)
    en=V((.35,-11.6,1.15)); p=en.lerp(p,min(1,w*4)); q=(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),.17*w*S(th*.5)); return p,q,br,(z-p).length
stg.hide_render=stf.hide_render=True
for o_,tz in STW: o_.hide_render=True
for o_,m,z,k_ in STM: o_.hide_render=True
for o in FLG and []: pass
leuchte('AREA',(0,-5,6.5),(0,1,3.6),70,'#ffd98a',2.5); BL.data.energy=60; BL.location=(0,-1.2,2.2); BL.data.color=hx('#ffdca0')
# schwebende Funken: stehen in der Luft, während die Kamera kreist
for d in TEILCH:
    if d['a']!='asche': d['b'].hide_render=True
rg=random.Random(4); GL=[]
for k_ in range(130):
    a='funke' if k_%3 else 'glut'; b_=bpy.data.objects.new('g',VOR[a][0]); sc.collection.objects.link(b_); b_.visible_shadow=b_.visible_diffuse=False; b_.rotation_mode='QUATERNION'; v=V((rg.gauss(0,1),rg.gauss(0,1),rg.gauss(.25,.9))).normalized(); GL.append((b_,v,rg.uniform(.5,3.6),rg.uniform(.006,.017),rg.uniform(2,7)))
def glanz(s):
    for b_,v,l,g,st in GL: k_=max(0,s-AN+.05); q=(1-math.exp(-k_*9))*(1+.035*k_); an=min(1,k_*8)*(1-.8*min(1,k_/UM_)**2); b_.location=V((.05,-.1,2.05))+v*l*q+V((0,0,-.02*k_)); b_.rotation_quaternion=v.to_track_quat('X','Z'); b_.scale=(g*st*an+1e-4,g*an+1e-4,g*an+1e-4)
FPS=int(OPT.get('fps',24)); N=int(DAUER*FPS)+1; LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(int(OPT.get('von',0)),min(N,int(OPT.get('bis',9999))),int(OPT.get('schritt',1))))
if 'teile' in OPT: LISTE=[N-1]
SCK,SCN=T_((XK,.25,0)),T_((XN_,.25,0)); spur={}
def merk(b,f,p,q):
    l=spur.setdefault(b,[[],[],[]]); q=-q if l[2] and q.dot(l[2][-1])<0 else q; l[0].append(f); l[1].append(p); l[2].append(q)
def lagen(s):
    ja,ua=lage(zeit(s,3.04)); jb,ub=lage(zeit(s,2.9)); jh,uh=lage(zeit(s,3.04)); L=[]
    for k,b in KA['kn'].items(): L.append((b,*misch(SCK@LAGER[ja][0][k],SCK@LAGER[ja+1][0][k],ua)))
    for k,b in NY['kn'].items(): L.append((b,*misch(SCN@LAGER[jb][1][k],SCN@LAGER[jb+1][1][k],ub)))
    for i,(F,_) in enumerate(HEER):
        for k,b in F['kn'].items(): L.append((b,*misch(LAGER[jh][i+2][k],LAGER[jh+1][i+2][k],uh)))
    X=lav(s)
    for k,b in LKN.items(): p,q,_s=X[k].decompose(); b.scale=(.98,)*3; L.append((b,p,q))
    return L,(ja,ua,jb,ub)
for i in LISTE:
    f=5+i*3
    for h in(-1,0,1):
        s=max(0,(i+h*.5)/FPS); [merk(b,f+h,p,q) for b,p,q in lagen(s)[0]]; p,q,_,_=kamera(s); merk(KAM,f+h,p,q)
from bpy_extras import anim_utils
for b,s in spur.items():
    ac=bpy.data.actions.new('a'); ad=b.animation_data_create(); sl=ac.slots.new('OBJECT',b.name); ad.action=ac; ad.action_slot=sl; cb=anim_utils.action_ensure_channelbag_for_slot(ac,sl)
    for pfad,W,n in(('location',s[1],3),('rotation_quaternion',s[2],4)):
        for a in range(n): fc=cb.fcurves.new(pfad,index=a); fc.keyframe_points.add(len(W)); co=np.empty(len(W)*2); co[0::2]=s[0]; co[1::2]=[w_[a] for w_ in W]; fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.ones(len(W),np.int32)); fc.update()
r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',4)); r.use_persistent_data=True; r.use_motion_blur=OPT.get('unscharf','1')=='1' and 'teile' not in OPT; r.motion_blur_shutter=.7   # zwei Schritte je halbes Bild
cy=sc.cycles; cy.samples=int(OPT.get('proben',8)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.06; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transparent_max_bounces=14; cy.transmission_bounces=1; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'; print('bereit',round(time.time()-t0,1),'Bilder',len(LISTE),'von',N,flush=True)
for i in LISTE:
    ziel=os.path.join(AUS,'%04d.png'%i)
    if os.path.exists(ziel) and 'teile' not in OPT: continue
    s=i/FPS; t1=time.time(); sc.frame_set(5+i*3); _,(ja,ua,jb,ub)=lagen(s)
    for F,q,j,u in((KA,0,ja,ua),(NY,1,jb,ub)): tuch_setzen(F,LAGER[j][q]['tuch']*(1-u)+LAGER[j+1][q]['tuch']*u,zeit(s,3.04),LAGER[j][q]['B'].inverted()@LAGER[j][q]['H'])
    _,_,br,ab_=kamera(s); c.lens=br; c.dof.focus_distance=ab_-.6; th=min(s,AN)+max(0,s-AN)*.16; feuer_setzen(th); rauch_setzen(th); glanz(s)
    for d in TEILCH:
        if d['a']=='asche': p,_,g=teilchen(d,th); d['b'].location=p; d['b'].scale=g
    r.filepath=ziel; bpy.ops.render.render(write_still=True); print('BILD',i,round(s,2),round(time.time()-t1,1),flush=True)
if 'teile' in OPT:
    def wessen(o):
        while o:
            for n_,W in(('karmina',KA['kn']),('nyxara',NY['kn']),('lavinia',LKN)):
                if o in W.values(): return n_
            o=o.parent
    os.replace(ziel,os.path.join(AUS,'alle.png')); G={o:wessen(o) for o in sc.objects if o.type=='MESH' and not o.hide_render}
    for o,w_ in G.items(): o.hide_render=w_ is not None
    r.filepath=os.path.join(AUS,'leer.png'); bpy.ops.render.render(write_still=True); print('BILD leer',flush=True); r.film_transparent=True; r.image_settings.color_mode='RGBA'
    for wer in('karmina','lavinia','nyxara'):
        for o,w_ in G.items(): o.hide_render=w_ is None; o.is_holdout=w_ is not None and w_!=wer
        r.filepath=os.path.join(AUS,wer+'.png'); bpy.ops.render.render(write_still=True); print('BILD',wer,flush=True)
