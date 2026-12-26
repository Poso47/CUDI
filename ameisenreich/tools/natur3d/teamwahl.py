# Angehaltener Film: alle drei Königinnen prallen aufeinander.  <blender-python> teamwahl.py <Ordner> [breite=960 proben=12 teile=0|1 kam=...]
# Schreibt alle.png und mit teile=1 je Königin ein freigestelltes Bild (karmina, lavinia, nyxara), damit sie in der Auswahl einzeln aufleuchten kann
import os,sys
D_=os.path.dirname(os.path.abspath(__file__)); Q_=open(D_+'/filmduell.py').read(); __file__=D_+'/filmduell.py'
exec(Q_.split('# ---------- Kamera')[0])
TK,TN=float(OPT.get('tk',3.04)),float(OPT.get('tn',2.9)); A=LAGER[int(TK/DT)]; B__=LAGER[int(TN/DT)]
SK,SN=T_((float(OPT.get('xk',-1.25)),.25,0)),T_((float(OPT.get('xn',1.35)),.25,0))
def setz(F,X,S_):
    for k,b in F['kn'].items(): p,r_=misch(S_@X[k],S_@X[k],0); b.rotation_mode='QUATERNION'; b.location=p; b.rotation_quaternion=r_
setz(KA,A[0],SK); setz(NY,B__[1],SN)
for i,(F,_) in enumerate(HEER):
    setz(F,A[i+2],T_((0,0,0))); x_=A[i+2]['B'].translation.x if 'B' in A[i+2] else 9
    if abs(x_)<1.6:   # hinter Lavinia bleibt es ruhig
        for b in F['kn'].values():
            for o in b.children: o.hide_render=True
tuch_setzen(KA,A[0]['tuch'],TK,A[0]['B'].inverted()@A[0]['H']); tuch_setzen(NY,B__[1]['tuch'],TN,B__[1]['B'].inverted()@B__[1]['H'])
vor=set(sc.objects); UM=True; SO=False; bein,klinge,fuehler=_bein,_klinge,_fuehler; k_lavinia(); bpy.context.view_layer.update(); LA=[o for o in sc.objects if o not in vor]
lo=np.array([tuple(o.matrix_world@V(c)) for o in LA if o.type=='MESH' for c in o.bound_box]); print('Lavinia',lo.min(0).round(2),lo.max(0).round(2),len(LA),flush=True)
MIT=V((lo.min(0)+lo.max(0))/2); LE=bpy.data.objects.new('lavinia',None); sc.collection.objects.link(LE)
for o in LA:
    if o.parent is None: o.parent=LE; o.matrix_parent_inverse=T_(MIT).inverted()
lp_=[float(v) for v in OPT.get('lav','0,1.1,3.5,-90,18,0,.8').split(',')]; LE.location=lp_[:3]; LE.rotation_mode='ZYX'; LE.rotation_euler=(math.radians(lp_[5]),math.radians(lp_[4]),math.radians(lp_[3])); LE.scale=(lp_[6],)*3
for o_,m,z in HIEB: o_.hide_render=True
for o_,m,z,k_ in STM: o_.hide_render=True
stg.hide_render=stf.hide_render=True
for d in TEILCH: d['b'].hide_render=d['a']!='asche'; (p_:=teilchen(d,3.0)); d['b'].location=p_[0]; d['b'].scale=p_[2] if d['a']=='asche' else (.001,)*3
feuer_setzen(3.0); rauch_setzen(3.0); BL.data.energy=float(OPT.get('blitz',120)); BL.location=(0,-1.2,2.2); BL.data.color=hx('#ffdca0')
leuchte('AREA',(0,-5,6.5),(0,1,3.6),float(OPT.get('oben',70)),'#ffd98a',2.5)
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; kp=[float(v) for v in OPT.get('kam','0,-9.6,1.5,0,0,2.35,31').split(',')]; KAM.location=kp[:3]; KAM.rotation_euler=(V(kp[3:6])-V(kp[:3])).to_track_quat('-Z','Y').to_euler(); c.lens=kp[6]; c.clip_end=120
r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',4)); r.use_persistent_data=True
cy=sc.cycles; cy.samples=int(OPT.get('proben',12)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transparent_max_bounces=14; cy.transmission_bounces=1; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'
if OPT.get('teile')=='leer':
    for o in LA+[k for F in(KA,NY) for b in F['kn'].values() for k in b.children_recursive]: o.hide_render=True
r.image_settings.color_mode='RGB'; r.filepath=os.path.join(AUS,'leer.png' if OPT.get('teile')=='leer' else 'alle.png'); t1=time.time(); bpy.ops.render.render(write_still=True); print('BILD alle',round(time.time()-t1,1),flush=True)
if OPT.get('teile')=='1':
    def wessen(o):
        while o: 
            if o==LE: return 'lavinia'
            if o in KA['kn'].values(): return 'karmina'
            if o in NY['kn'].values(): return 'nyxara'
            o=o.parent
    G={o:wessen(o) for o in sc.objects if o.type=='MESH' and not o.hide_render}; r.film_transparent=True; r.image_settings.color_mode='RGBA'
    for wer in('karmina','lavinia','nyxara'):
        for o,w_ in G.items(): o.hide_render=w_ is None; o.is_holdout=w_ is not None and w_!=wer
        r.filepath=os.path.join(AUS,wer+'.png'); bpy.ops.render.render(write_still=True); print('BILD',wer,flush=True)
