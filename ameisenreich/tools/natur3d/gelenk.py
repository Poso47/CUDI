# Gelenkfiguren für den Film: zerlegt die Königinnen aus reich.py an den Gelenken und bewegt sie mit echter Fußarbeit, Knien und Nachschwingen.
import sys,os,math,time
import numpy as np
HIER=os.path.dirname(os.path.abspath(__file__)); _av=sys.argv; sys.argv=['x','k_','x','100','ruhig=1']; __file__=HIER+'/modelle.py'
_mo=open(HIER+'/modelle.py').read(); exec(_mo.split('# ---- Natur')[0]); exec(open(HIER+'/koenigin.py').read().split('exec(open(__file__.replace')[0]); exec(open(HIER+'/reich.py').read()); sys.argv=_av
E4=Matrix.Identity(4); T_=lambda p: Matrix.Translation(V(p)); Rx=lambda a: Matrix.Rotation(a,4,'X'); Ry=lambda a: Matrix.Rotation(a,4,'Y'); Rz=lambda a: Matrix.Rotation(a,4,'Z')
um=lambda p,M: T_(p)@M@T_(-V(p))
# ---------- Zerlegen: jeder Punkt merkt sich seinen Knochen
FIG=None; PLAN=None; JETZT=None
_pt=Netz.pt; _fe=Netz.fertig; _ro=Netz.rohr; _ku=Netz.kugel; _bl=Netz.blatt
def pt2(s,p,c):
    if not hasattr(s,'b'): s.b=[]
    s.b.append(JETZT if JETZT else (FIG['regel'](V(p)) if FIG else 'B')); return _pt(s,p,c)
def teil(f,erst):
    def g(s,*a,**k):
        global JETZT
        alt=JETZT
        if PLAN: JETZT=PLAN.pop(0)
        elif FIG and not JETZT: JETZT=FIG['regel'](V(erst(a)))
        try: return f(s,*a,**k)
        finally: JETZT=alt
    return g
Netz.pt=pt2; Netz.rohr=teil(_ro,lambda a:a[0][0]); Netz.kugel=teil(_ku,lambda a:a[0]); Netz.blatt=teil(_bl,lambda a:a[0][0])
def fertig2(s,name='n',teil=0,eltern=None):
    if not FIG or not s.v: return _fe(s,name,teil,eltern)
    fest=FIG['name'].get(name.split('.')[0]); w=[fest]*len(s.v) if fest else s.b; grup={}
    for f in s.f: grup.setdefault(w[f[0]],[]).append(f)
    erst=None
    for k,F in grup.items():
        n=Netz(s.m,s.g); ix={}
        for f in F:
            r=[]
            for i in f:
                if i not in ix: ix[i]=len(n.v); n.v.append(s.v[i]); n.c.append(s.c[i])
                r.append(ix[i])
            n.f.append(tuple(r))
        b=_fe(n,name,teil,eltern); b['kn']=k; FIG['obj'].append((k,b)); erst=erst or b
    return erst
Netz.fertig=fertig2
_bein,_klinge,_fuehler=bein,klinge,fuehler
def bein(n,h,g,f,w,c,seite,i,haar,gm=None,geh=1):
    global PLAN
    k='%d%s'%(i,'r' if seite<0 else 'l'); PLAN=['T'+k]*3+['S'+k]+['F'+k]*20; j=len(haar); _bein(n,h,g,f,w,c,seite,i,haar,gm,geh); PLAN=None
    h,g,f=V(h),V(g),V(f); FIG['bein'][k]=dict(h=h,g=g,f=f,a=f.lerp(g,.24),i=i,e=seite)
def klinge(n,h,g,f,w,c,cs,seite):
    global PLAN
    i=FIG['zahl']//2; FIG['zahl']+=1; k='%d%s'%(i,'r' if seite<0 else 'l'); PLAN=['T'+k]*4+['S'+k]*20; _klinge(n,h,g,f,w,c,cs,seite); PLAN=None
    h,g,f=V(h),V(g),V(f); FIG['bein'][k]=dict(h=h,g=g,f=f,a=f.copy(),i=i,e=seite)
def fuehler(n,a,g,e,w,c,glut=None):
    global PLAN
    k='r' if a[1]<0 else 'l'; PLAN=['A1'+k]+['A2'+k]*4+['A3'+k]*7+['A3'+k]*3; _fuehler(n,a,g,e,w,c,glut); PLAN=None; P=lambda i:V(g).lerp(V(e),i/11)+V((0,0,.13*S(i/11*3.1))); FIG['fu'][k]=(V(a),V(g),P(4))
def nahbein(p,r=.2):
    best=(r,None)
    for k,b in FIG['bein'].items():
        for t,(u,v) in(('T',(b['h'],b['g'])),('S',(b['g'],b['a']))):
            d=v-u; q=max(0,min(1,(p-u).dot(d)/d.length_squared)); l=(p-u-d*q).length
            if l<best[0]: best=(l,t+k)
    return best[1]
def r_karmina(p):
    if p.x>1.2 and p.z<1.24 and abs(p.y)>.01 and p.z>.4: return 'Kr' if p.y<0 else 'Kl'
    if p.x>.6 and p.z>1.5: return 'C'
    return nahbein(p) or ('K' if p.x>.72 else 'H' if p.x<-.62 else 'B')
def r_nyxara(p):
    if p.z<.86 and p.x>.8 and abs(p.y)<.2: return 'Kr' if p.y<0 else 'Kl'
    if p.x>.6 and .24<abs(p.y)<.3 and 1.0<p.z<1.04: return 'Pr' if p.y<0 else 'Pl'
    if p.z>1.5 and p.x>-.5: return 'C'
    return 'B'
KOPF={k:'K' for k in('kopf','auge','lid')}
def figur(art,soldat=False):
    global FIG,SO,UM
    SO=soldat; UM=not soldat; spin=art in('k_nyxara','k_spinne')
    alt=set(sc.objects); FIG=dict(obj=[],bein={},fu={},zahl=0,regel=r_nyxara if spin else r_karmina,name=dict(brust='B',stiel='B',hinten='H',haut='H',leib='H',sterne='H',umhang='U',kiesel='H',honig='H',platten='H',saum='U',schleier='U',faeden='U',augen='B',rand='B',**KOPF)); F=FIG
    globals()[art](); FIG=None; F['art']=art; F['nyx']=spin; SO=False; UM=True
    for b in [b for b in sc.objects if b not in alt]:   # was über form() neu gebaut wurde, behält seinen Knochen
        if 'kn' not in b: k=dict(brust='B',stiel='B',kopf='K').get(b.name.split('.')[0],'B'); b['kn']=k; F['obj'].append((k,b))
    F['kn']={}
    for k in {k for k,_ in F['obj']}:
        e=bpy.data.objects.new(art+'_'+k,None); sc.collection.objects.link(e); e.rotation_mode='QUATERNION'; F['kn'][k]=e
    for k,b in F['obj']: b.parent=F['kn'][k]
    if F['nyx']: F['nacken'],F['taille'],F['kief']=V((.5,0,1.2)),V((-.42,0,1.15)),{'r':V((1.04,-.12,.8)),'l':V((1.04,.12,.8))}
    else: F['nacken'],F['taille'],F['kief']=V((.68,0,1.36)),V((-.52,0,1.1)),{'r':V((1.24,-.3,1.2)),'l':V((1.24,.3,1.2))}
    F['tuch']=[]
    for k,b in F['obj']:
        if k=='U':
            v=np.empty(len(b.data.vertices)*3,np.float32); b.data.vertices.foreach_get('co',v); v=v.reshape(-1,3); xa,xe=(.3,-2.6) if not F['nyx'] else (.3,-3.0); F['tuch'].append((b,v,np.clip((xa-v[:,0])/(xa-xe),0,1)))
    return F
# ---------- Bewegung
def bahn(P,t):   # weiche Kurve durch Zeitpunkte, ohne an jedem Punkt anzuhalten
    fest=lambda w: V(w) if isinstance(w,(tuple,list)) else w
    if t<=P[0][0]: return fest(P[0][1])
    if t>=P[-1][0]: return fest(P[-1][1])
    i=max(j for j in range(len(P)-1) if P[j][0]<=t); a,b=P[i],P[i+1]; d=b[0]-a[0]; u=(t-a[0])/d; vek=isinstance(a[1],(tuple,list,V)); A=V(a[1]) if vek else a[1]; B=V(b[1]) if vek else b[1]; W=lambda j:V(P[j][1]) if vek else P[j][1]
    nul=V((0,)*len(A)) if vek else 0; m0=(B-W(i-1))/(b[0]-P[i-1][0]) if i>0 else nul; m1=(W(i+2)-A)/(P[i+2][0]-a[0]) if i+2<len(P) else nul
    s0=(B-A)/d
    def zahm(m,s1):   # kein Überschießen bei harten Wechseln
        if vek: return V([0 if x*y<=0 else math.copysign(min(abs(x),3*abs(y)),x) for x,y in zip(m,s1)])
        return 0 if m*s1<=0 else math.copysign(min(abs(m),3*abs(s1)),m)
    m0,m1=zahm(m0,s0),zahm(m1,s0); u2,u3=u*u,u**3; return A*(2*u3-3*u2+1)+m0*(d*(u3-2*u2+u))+B*(3*u2-2*u3)+m1*(d*(u3-u2))
class Feder:
    def __init__(s,k,d,x): s.k,s.d,s.x=k,d,x; s.v=x*0
    def zu(s,z,dt): s.v+=((z-s.x)*s.k-s.v*s.d)*dt; s.x=s.x+s.v*dt; return s.x
def richt(a,b,pol):   # Matrix mit X von a nach b, Knie-Ebene über pol
    x=(b-a).normalized(); y=(pol-x*pol.dot(x)); y=y.normalized() if y.length>1e-5 else x.orthogonal().normalized(); z=x.cross(y); M=Matrix((x,y,z)).transposed().to_4x4(); M.translation=a; return M
class Laeufer:
    """regie(t) -> dict: x,y,z(Höhe dazu),gier,nick,roll, kopf=(nick,gier), kief(0 zu..1 auf), leib=(nick,gier), hand={'0r':(Ziel Welt,Gewicht)}, luft"""
    def __init__(s,F,regie,tot={}):
        s.F,s.regie,s.tot=F,regie,tot; r=regie(0); s.pos=V((r['x'],r['y'],0)); s.fuss={}; s.gier=r['gier']; s.alt=s.pos.copy(); s.vel=V((0,0,0))
        for k,b in F['bein'].items(): s.fuss[k]=dict(p=s.heim(b,s.pos,s.gier),s=None)
        s.fk=Feder(150,17,V((0,0,0))); s.fl=Feder(70,9,V((0,0,0))); s.fa={e:Feder(110,8,V((0,0,0))) for e in 'rl'}; s.fb={e:Feder(60,5.5,V((0,0,0))) for e in 'rl'}; s.kette=[Feder(170/(1+.75*i),11/(1+.22*i),None or V((0,0,0))) for i in range(7)]; s.kp=None; s.lk=V((0,0,0)); s.a=V((0,0,0)); s.sinkt=Feder(120,14,V((0,0,0)))
    def heim(s,b,pos,gier): f=V((b['f'].x,b['f'].y,0)); return pos+Matrix.Rotation(gier,3,'Z')@f
    def schritt(s,t,dt):
        r=s.regie(t); F=s.F; s.pos=V((r['x'],r['y'],0)); v=(s.pos-s.alt)/dt; s.alt=s.pos.copy(); a=(v-s.vel)/dt; s.vel=v; s.a=s.a*.85+a*.15; g=r['gier']; tempo=v.length; luft=r.get('luft',0)
        # Füße: stehen fest, setzen nach, sobald sie zu weit weg sind
        dauer=max(.10,.24-.030*tempo); weit=.26+.055*tempo; inluft={0:0,1:0}
        for k,f in s.fuss.items():
            if f['s'] is not None: inluft[(F['bein'][k]['i']+(F['bein'][k]['e']>0))%2]+=1
        soll=[]
        for k,f in s.fuss.items():
            b=F['bein'][k]; h=s.heim(b,s.pos,g)+v*min(.16,dauer*.95); gr=(b['i']+(b['e']>0))%2
            if r.get('wurf',0)>.5: f['s']=None; f['war']=1; continue   # wird herumgeschleudert: die Beine hängen am Körper, siehe unten
            if r.get('rutsch',0)>.5:   # rutscht: Beine breit gegen den Boden gestemmt, ohne zu treten
                h0=s.heim(b,s.pos,g)-v*.035; h0+=(h0-s.pos)*.12; h0.z=0; f['p']=f['p'].lerp(h0,1-math.exp(-26*dt)); f['s']=None; f.pop('war',0); continue
            if luft>.5: zp=s.heim(b,s.pos,g)+V((0,0,r.get('z',0)*1.0+.12*S(t*9+b['i']*1.3)))+V((-.25*b['i']+.2,0,0)); f['p']=f['p'].lerp(zp,1-math.exp(-14*dt)); f['s']=None; f['war']=1; continue
            if f.pop('war',0): f['s']=0; f['v']=f['p'].copy()
            if f['s'] is not None:
                f['s']+=dt/dauer; u=min(1,f['s']); w=u*u*(3-2*u); p=f['v'].lerp(h,w); p.z=max(0,f['v'].z*(1-w))+(.16+.045*min(4,tempo))*S(u*math.pi); f['p']=p
                if u>=1: f['s']=None; f['p'].z=0
            else:
                d=(f['p']-h).length
                if d>weit: soll.append((d,k,gr))
        for d,k,gr in sorted(soll,reverse=True):
            if inluft[1-gr]==0 or d>weit*2.1: s.fuss[k]['s']=0; s.fuss[k]['v']=s.fuss[k]['p'].copy(); inluft[gr]+=1
        # Körper: atmet, federt über den Beinen, legt sich in die Bewegung
        vorn=Matrix.Rotation(-g,3,'Z')@s.a; at=S(t*2.6+(2 if F['nyx'] else 0)); hoch=np.mean([f['p'].z for f in s.fuss.values()]); si=s.sinkt.zu(V((max(-.35,min(.35,-vorn.x*.012)),vorn.y*.008,(hoch-.03)*.35 if luft<.5 else 0)),dt)
        nick=r.get('nick',0)-si.x*.5; roll=r.get('roll',0)+si.y; z=r.get('z',0)+.018*at+si.z; mi_=V((0,0,1.15)); M=T_(s.pos+V((0,0,z)))@Rz(g)@um(mi_+V((-.35,0,-.25)),Ry(-nick-r.get('salto',0)))@um(mi_,Rx(roll+r.get('rolle',0))); X={'B':M,'K':M,'C':M}
        if r.get('wurf',0)>.5:
            for k,f in s.fuss.items(): b=F['bein'][k]; f['p']=f['p'].lerp(M@V((b['f'].x*.8,b['f'].y*.72,.35+.22*S(t*11+b['i']*1.7+b['e']))),1-math.exp(-20*dt)); f['p'].z=max(0,f['p'].z)
        ks=s.fk.zu(V((r.get('kopf',(0,0))[0]-.35*si.x,r.get('kopf',(0,0))[1],0)),dt); K=M@um(F['nacken'],Rz(ks.y)@Ry(-ks.x)); X['K']=X['C']=K
        if F['nyx']: X['K']=X['C']=M
        for e,sg in(('r',-1),('l',1)):
            q=r.get('kief',.3); zi=.018*S(t*31+sg)
            X['K'+e]=X['K']@um(F['kief'][e],Rz(sg*(-.62+.95*q+zi))) if not F['nyx'] else M@um(F['kief'][e],Ry(-(.1+.75*q+zi)))
            if F['nyx']: X['P'+e]=M@um(V((.64,sg*.28,1.02)),Ry(-.25*q-.12*S(t*5+sg))@Rz(sg*.1*S(t*3.7)))
        l=s.fl.zu(V((r.get('leib',(0,0))[0]+.05*at-.016*vorn.x+.55*nick*(-.35),r.get('leib',(0,0))[1]-.02*vorn.y,0)),dt); X['H']=M@um(F['taille'],Rz(l.y)@Ry(-l.x))
        for e,sg in(('r',-1),('l',1)):
            if e not in F['fu']: continue
            p0,p1,p2=F['fu'][e]; u1=s.fa[e].zu(V((.16*S(t*2.3+sg)+.010*vorn.x+r.get('fuhl',0)-ks.x*.2,.14*S(t*1.7+sg*2),0)),dt); u2=s.fb[e].zu(V((.22*S(t*3.1+sg*1.4)+.026*vorn.x+r.get('fuhl',0)*.8,.2*S(t*2.4+sg),0)),dt)
            X['A1'+e]=K@um(p0,Ry(-u1.x)@Rz(u1.y)); X['A2'+e]=X['A1'+e]@um(p1,Ry(-u2.x*.9)@Rz(u2.y)); X['A3'+e]=X['A2'+e]@um(p2,Ry(-u2.x*1.1)@Rz(u2.y))
        Rk=M.to_3x3(); Rg=Matrix.Rotation(g,3,'Z')
        for k,b in F['bein'].items():
            f=s.fuss[k]['p'].copy(); H=r.get('hand',{}).get(k); w=0
            if H: w=H[1]; f=f.lerp(V(H[0]),w)
            h=M@b['h']; vo=(b['a']-b['f']); vw=Rg@vo
            if w>0: vw=vw.lerp((h-f).normalized()*vo.length,w)
            a_=f+vw+V((0,0,.03)); l1,l2=(b['g']-b['h']).length,(b['a']-b['g']).length; d=a_-h; L=min(max(d.length,abs(l1-l2)+.05),(l1+l2)*.995); u=d.normalized(); a_=h+u*L; rp=b['g']-b['h']; ru=(b['a']-b['h']).normalized(); po0=rp-ru*rp.dot(ru); po=Rk@po0
            if w>0: po=po.lerp(Rk@V((-.1,b['e']*.55,.8)),w)
            po=po-u*po.dot(u); po=po.normalized() if po.length>1e-4 else V((0,0,1)); q=(l1*l1-l2*l2+L*L)/(2*L); g_=h+u*q+po*math.sqrt(max(0,l1*l1-q*q))
            X['T'+k]=richt(h,g_,po)@richt(b['h'],b['g'],po0).inverted(); X['S'+k]=richt(g_,a_,po)@richt(b['g'],b['a'],po0).inverted()
            if 'F'+k in F['kn']: X['F'+k]=T_(a_)@(Rg.to_4x4() if w<.01 else Rg.to_quaternion().slerp((X['S'+k]).to_quaternion(),w).to_matrix().to_4x4())@T_(-b['a'])
        # Umhang: Kette, jedes Glied folgt dem vorigen verzögert
        X['U']=M; ku=[]; Mi=M.to_3x3().inverted(); pz=M@V((.3,0,1.6)); 
        if s.kp is None: s.kp=pz.copy()
        sv=(pz-s.kp)/dt; s.kp=pz.copy(); zug=V((0,0,0)); wind=V((-.5,.25*S(t*1.3),.12*S(t*2.1)))
        for i,c in enumerate(s.kette): zi=zug*.93+(-sv*.028+wind*.09+V((0,.05*S(t*3.1-i*.8),.07*S(t*3.9-i*.9)))*(.4+.13*min(6,tempo)))*(1 if i else .25); zi.z=max(-.5,min(.30,zi.z)); c.zu(zi,dt); zug=c.x; ku.append(Mi@c.x)
        X['tuch']=np.array([(0,0,0)]+[tuple(q) for q in ku],np.float32); return X
def ellipse(F):   # Hülle des Hinterleibs, der Umhang liegt immer außen auf
    if F['nyx']: return T_((-1.12,0,1.72))@Ry(.42),np.array((1.27,1.05,1.01),np.float32)
    return T_((-.6,0,1.12))@Ry(-.08)@T_((-.93,0,0)),np.array((1.22,.92,.90),np.float32)
def tuch_setzen(F,k,t,leib):   # leib: Lage des Hinterleibs im Körper
    G,ra=ellipse(F); Q=np.array(leib@G,np.float32); Qi=np.linalg.inv(Q); LB=np.array(leib,np.float32)
    for b,v,u in F['tuch']:
        i=u*7; a=np.clip(i.astype(int),0,6); f=(i-a)[:,None]; d=k[a]*(1-f)+k[a+1]*f; g_=np.minimum(1,u*2.2)[:,None]; w=v*(1-g_)+(v@LB[:3,:3].T+LB[:3,3])*g_+d; w[:,2]+=.05*u*np.sin(u*9-t*7+v[:,1]*3)
        # Der Umhang bleibt oben: Die Mitte liegt nie tiefer als der Rücken, nur die Ränder dürfen herabhängen
        p=(w@Qi[:3,:3].T+Qi[:3,3])/ra; h=1.03*np.sqrt(np.maximum(0,1-np.minimum(1,p[:,0]**2+p[:,1]**2))); r_=np.clip((np.abs(v[:,1])/ra[1]-.5)/.5,0,1); r_=r_*r_*(3-2*r_); m=np.abs(p[:,0])<1; p[:,2]=np.where(m,np.maximum(p[:,2],h*(1-r_)-1.6*r_),p[:,2]); w=(p*ra)@Q[:3,:3].T+Q[:3,3]
        for _ in(0,1):
            p=(w@Qi[:3,:3].T+Qi[:3,3])/ra; l=np.linalg.norm(p,axis=1); drin=l<1; q=p[drin]/np.maximum(l[drin],.05)[:,None]; q[:,2]=np.where(w[drin][:,2]>.9,np.maximum(q[:,2],q[:,2]*.8+.12),q[:,2]); w[drin]=(q*ra)@Q[:3,:3].T+Q[:3,3]
        b.data.vertices.foreach_set('co',w.ravel()); b.data.update()
