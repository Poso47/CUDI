# Bewegliche Insekten von oben (Kopf nach +X). Ein Modell mit Gelenken, viele Bewegungen in einem Lauf.
# <blender-python> tiere.py <Art> <Ausgabeordner> <Pixel> [akt=lauf,ruhe,...] [proben=20] [col=#rrggbb]   ->  <Ordner>/<Art>_<Bewegung>_<Bild>.png
import sys,os,math
A=sys.argv; ART,AUS,PIX=A[1],A[2],int(A[3]); OPT=dict(a.split('=') for a in A[4:]); HIER=os.path.dirname(os.path.abspath(__file__)); os.makedirs(AUS,exist_ok=True)
sys.argv=['x','k_','x',str(PIX)]
__file__=HIER+'/modelle.py'; exec(open(HIER+'/modelle.py').read().split('# ---- Natur')[0]); exec(open(HIER+'/koenigin.py').read().split('def k_ameise')[0])
E=Matrix.Identity(4); T=lambda x=0,y=0,z=0: Matrix.Translation((x,y,z)); Rz=lambda a: Matrix.Rotation(a,4,'Z'); Ry=lambda a: Matrix.Rotation(a,4,'Y'); Rx=lambda a: Matrix.Rotation(a,4,'X')
weich=lambda t: t*t*(3-2*t)
def huell(P,t):   # Stützpunkte (Zeit, Wert) weich verbinden
    for (a,x),(b,y) in zip(P,P[1:]):
        if t<=b: return x+(y-x)*weich((t-a)/(b-a)) if b>a else y
    return P[-1][1]
def glied3(l,w0,w1,c,cs,m,dorn=0):   # Beinglied entlang +X, Gelenkkugel am Anfang
    n=Netz(m); n.kugel((0,0,0),w0*1.12,cs,n=14); n.rohr([(l*i/9,0,0) for i in range(10)],lambda t:(w0+(w1-w0)*t)*(1+.32*S(min(1,t*1.15)*3.1)),lambda t,q:mi(c,cs,.75*max(0,t-.6)*2.2),14)
    for i in range(dorn): a=.3+.6*i/max(1,dorn-1); n.rohr([(l*a,0,0),(l*a+.05,(-1)**i*.13,.02)],[w1*.42,.004],cs,6)
    return n.fertig('glied')
def fuss3(l,w,c,m):
    n=Netz(m); P=[(0,0,0),(l*.35,0,-.01),(l*.7,0,0),(l,0,0)]
    for a,b in zip(P,P[1:]): n.rohr([a,V(a).lerp(V(b),.5),b],[w*.7,w,w*.62],c,8)
    for e in(-1,1): n.rohr([(l,0,0),(l+.07,e*.05,0),(l+.12,e*.045,-.02)],[w*.5,w*.36,.003],c,6)
    return n.fertig('fuss')
def strecke(a,b,oben=(0,0,1)):   # Matrix, die +X von a nach b legt
    x=(b-a).normalized(); y=V(oben).cross(x); y=y.normalized() if y.length>1e-4 else V((0,1,0)); z=x.cross(y); M=Matrix((x,y,z)).transposed().to_4x4(); M.translation=a; return M
class Bein:
    def __init__(s,h,f,l1,l2,w,pol,ph,c,cs,m,dorn=4,lf=.42):
        s.h,s.f,s.l1,s.l2,s.pol,s.ph=V(h),V(f),l1,l2,V(pol),ph; s.a=glied3(l1,w*1.1,w*.62,c,cs,m); s.b=glied3(l2,w*.66,w*.3,c,cs,m,dorn); s.t=fuss3(lf,w*.27,cs,m)
    def stell(s,K,f,pol=None):   # Hüfte sitzt am Körper K, Fuß bleibt am Boden: Knie wird ausgerechnet
        h=K@s.h; d=f-h; L=min(max(d.length,abs(s.l1-s.l2)+.02),s.l1+s.l2-.01); u=d.normalized(); f=h+u*L; a=(s.l1**2-s.l2**2+L*L)/(2*L); p=V(pol) if pol is not None else s.pol; p=(p-u*p.dot(u)).normalized(); k=h+u*a+p*math.sqrt(max(0,s.l1**2-a*a))
        s.a.matrix_world=strecke(h,k); s.b.matrix_world=strecke(k,f); r=f-h; r.z=0; r=r.normalized() if r.length>.01 else V((1,0,0)); s.t.matrix_world=strecke(f,f+r+V((0,0,-.05)))
STAND=.58
def schritt(q,weite,hub):   # Fußweg: am Boden nach hinten, dann in der Luft nach vorn
    q%=1
    if q<STAND: return weite*(1-2*q/STAND),0
    u=(q-STAND)/(1-STAND); return weite*(-1+2*weich(u)),hub*S(u*math.pi)

# ---------- Ameise ----------
def ameise(c='#8a2f16',gross=1.0,kopf=1.0,hint='#4a1c12',kief=1.0):
    cc,ch=hx(OPT.get('col',c)),hx(OPT.get('hint',hint)); cs=mi(tuple(v*.25 for v in cc),hx('#120604'),.45); m=chitin('chitin',coat=.55,rau=.3,fleck=.1,bump=.16); mh=chitin('hinten',coat=.7,rau=.24,fleck=.08,bump=.14); X={}
    k=kopf*1.16
    def fa(b,c0): faerben(b,lambda p,n:mi(tuple(v*.8 for v in c0),mi(c0,(1,.5,.2),.22),max(0,n.z)**3*.5) if n.z>-.2 else tuple(v*.4 for v in c0))
    b=form('kopf',[((.42*k,0,.02),(.5*k,.52*k,.36*k),cc),((.2*k,.27*k,0),(.4*k,.3*k,.32*k),cc),((.2*k,-.27*k,0),(.4*k,.3*k,.32*k),cc),((.8*k,0,-.02),(.22*k,.34*k,.22*k),cc)],m,.028); fa(b,cc)
    n=Netz(stoff('auge',.12,0,.9,bump=0,fleck=0)); [n.kugel((.4*k,e*.47*k,.18),(.19,.13,.16),hx('#0a0504'),n=16) for e in(-1,1)]; au=n.fertig('auge'); X['kopf']=[b,au]
    for e in(-1,1):   # Kiefer mit Zähnen
        _e=e
        n=Netz(m); q=kief; P=[(0,0,0),(.2*q,e*.1*q,0),(.42*q,e*.06*q,0),(.58*q,-e*.1*q,-.02)]; n.rohr(P,[.13*k,.12*k,.085*k,.012],lambda t,q_:mi(cc,cs,.35+.65*t),12,.6)
        for i in range(3): n.rohr([(.3*q+i*.09*q,e*(.03-.05*i)*q,0),(.34*q+i*.09*q,e*(-.09-.045*i)*q,-.01)],[.04,.004],cs,6)
        X['kiefer%d'%e]=n.fertig('kiefer')
        n=Netz(m); n.rohr([(0,0,0),(.45,0,.03),(.9,0,0)],[.05,.042,.058],mi(cc,cs,.35),9); X['schaft%d'%e]=n.fertig('schaft')
        n=Netz(m); [n.rohr([(i*.1,-.0045*i*i*_e,0),(i*.1+.05,-.0045*(i+.5)**2*_e,0),(i*.1+.1,-.0045*(i+1)**2*_e,0)],[.03+.001*i,.044+.002*i,.03+.001*i],mi(cc,cs,.45-.02*i),8) for i in range(11)]; X['geissel%d'%e]=n.fertig('geissel')
    b=form('brust',[((.5,0,.06),(.46,.36,.32),cc),((.05,0,.05),(.4,.28,.28),cc),((-.42,0,.02),(.4,.25,.27),cc)],m,.028); fa(b,cc); n=Netz(m); n.kugel((-.92,0,.02),(.16,.17,.24),mi(cc,cs,.25),n=18); X['brust']=[b,n.fertig('stiel')]
    T0=Matrix.Translation((0,0,0)); g=hinterleib(mh,(-.02,0,0),1.8,.82,.86,0,lambda t,k_,q,j:mi(mi(ch,cs,.55*(k_>.86)),mi(ch,(1,.6,.3),.4),max(0,C(q))**6*.28*(k_<.86)),hx('#c98a4a'),5,-.9,'gaster')
    hn=[o_ for o_ in sc.objects if o_.name.startswith('haut')]; X['gaster']=[g]+hn
    n=flaeche(g,46,lambda p,no:no.z>.05); X['gaster'].append(haare(n,.12,mi(ch,(1,.7,.4),.3),.006,(-.6,0,.1)))
    B=[]
    for i,(hx_,fx,fy,l1,l2,pol) in enumerate([(.5,1.5,1.2,.85,.95,(.25,.5,.75)),(.02,.1,1.62,.92,1.0,(.5,0,.8)),(-.42,-1.35,1.42,1.0,1.2,(.45,.35,.8))]):
        for e in(-1,1): B.append(Bein((hx_,e*.2,-.08),(fx,e*fy,-.55),l1,l2,.15,(pol[0],pol[1]*e,pol[2]),(0 if (i==1)==(e>0) else .5),mi(cc,cs,.15),cs,m))
    sc_=gross
    def pose(akt,t):
        w=TAU*t; kx=ky=kz=gier=roll=nick=0; ko=[0,0]; kie=.12; fu=[[0,0],[0,0]]; ga=[0,0,1]; F=[]; pol=[None]*6; dx=0
        for j,b in enumerate(B):
            f=V(b.f)
            if akt in('lauf','trag'): x,z=schritt(t+b.ph+.03*(j//2),.55,.3); f=f+V((x,0,z))
            F.append(f)
        if akt in('lauf','trag'):
            gier=.07*S(w); ky=.06*S(w+.6); kz=.03*S(2*w); roll=.05*S(w+.4); ko=[-.15*S(w+.3),0]; ga=[-.17*S(w-.7),.03*S(2*w-1),1]; fu=[[.3*S(w),.45*S(w+.5)],[.3*S(w+math.pi),.45*S(w+math.pi+.5)]]
            if akt=='trag': ko[1]=-.32; kie=.5; ga[1]-=.1
        if akt=='ruhe':
            kz=.015*S(w); ga=[.03*S(w),0,1+.022*S(2*w)]; ko=[.16*huell([(0,0),(.2,1),(.45,1),(.6,-.8),(.85,-.8),(1,0)],t),0]; kie=.12+.1*max(0,S(3*w)); fu=[[.28*S(2*w),.5*S(2*w+.7)],[.28*S(2*w+2.2),.5*S(3*w+1)]]
            pz=huell([(0,0),(.55,0),(.65,1),(.85,1),(.95,0),(1,0)],t); F[1]=F[1].lerp(V((1.55,.42,-.1)),pz); F[1].x+=.12*pz*S(6*w)   # putzt sich den Fühler
        if akt=='grab':
            ko=[.22*S(w),.16+.16*S(2*w)]; dx=.14*S(2*w); kie=.42+.4*S(2*w); ga=[.06*S(w),.05*S(2*w),1]; fu=[[-.3+.1*S(2*w),-.2],[-.3-.1*S(2*w),-.2]]; roll=.06*S(w)
            for j,e in((0,-1),(1,1)): x,z=schritt(t*2+(j*.5),.7,.5); F[j]=V((1.7+x,e*(.95-.2*x),-.5+z))
        if akt=='biss':
            r=huell([(0,0),(.3,-.5),(.46,.85),(.62,.7),(1,0)],t); dx=r; kie=huell([(0,.12),(.3,1.05),(.44,1.15),(.52,-.06),(.68,-.02),(1,.12)],t); ko=[.24*S(6*w)*(.5<t<.75),-.18*(t<.4)*S(min(1,t/.4)*math.pi)]; ga=[0,-.3*huell([(0,0),(.3,1),(.5,-.4),(1,0)],t),1]; fu=[[.5*huell([(0,0),(.3,1),(.7,.8),(1,0)],t),.3]]*2; kz=.08*huell([(0,0),(.3,1),(.5,0),(1,0)],t)
            for j,e in((0,-1),(1,1)): h=huell([(0,0),(.28,1),(.48,0),(1,0)],t); F[j]=F[j]+V((.55*h,-e*.05*h,.9*h))
        if akt=='flug':   # Beine angezogen, Hinterleib hängt leicht nach
            kz=.05*S(w); ga=[.05*S(w),-.06+.05*S(w+1),1]; ko=[.05*S(w),0]; fu=[[.15,-.3+.1*S(w)]]*2; F=[V((b.f.x*.72-.3-.05*S(w+j),b.f.y*.62,-.45)) for j,b in enumerate(B)]
        if akt=='tot':
            u=min(1,t*1.12); roll=math.pi*huell([(0,0),(.12,-.05),(.6,1.04),(.75,1),(1,1)],u); kz=.35*S(min(1,u/.6)*math.pi); zi=.06*S(9*w)*(1-u); ko=[.25*u,.35*u]; ga=[.12*u,.45*u,1]; kie=.4*u; fu=[[-.4*u,-.9*u]]*2
        K=T(dx+kx,ky,kz)@Rz(gier)@Rx(roll)
        if akt=='tot':
            for j,b in enumerate(B):
                e=1 if j%2 else -1; ein=V((b.h.x*1.35+.12*(1-j//2),e*(.62-.12*(j%3==1)),-.95+zi)); aus_=K.inverted()@V(b.f); F[j]=K@(aus_.lerp(ein,weich(min(1,u*1.5)))); pol[j]=K.to_3x3()@b.pol.lerp(V((.1*(1-j//2),e*1.1,-.2)),weich(min(1,u*1.5)))
        G=T()  if sc_==1 else Matrix.Scale(sc_,4)
        setz('brust',G@K); H=K@T(.93,0,.06)@Rz(ko[0])@Ry(ko[1]); setz('kopf',G@H); setz('gaster',G@K@T(-1.0,0,.06)@Rz(ga[0])@Ry(ga[1])@Matrix.Diagonal((1,ga[2],ga[2],1)))
        for e,i in((-1,0),(1,1)):
            setz('kiefer%d'%e,G@H@T(.84*k,e*.2*k,-.03)@Rz(e*kie)); a=e*(.98+fu[i][0]); sch=H@T(.68*k,e*.2*k,.16)@Rz(a)@Ry(-.18); setz('schaft%d'%e,G@sch); setz('geissel%d'%e,G@sch@T(.9,0,0)@Rz(-e*(.8+fu[i][1]))@Ry(.24))
        for b,f,p in zip(B,F,pol): b.stell(K,f,p)
        if sc_!=1:
            for b in B:
                for o_ in(b.a,b.b,b.t): o_.matrix_world=G@o_.matrix_world
    def setz(n,M):
        for o_ in(X[n] if isinstance(X[n],list) else [X[n]]): o_.matrix_world=M
    return pose,7.0*gross

# ---------- Spinne ----------
def spinne(c='#6b4a34',bauch='#4a2f24'):
    cc,cb=hx(OPT.get('col',c)),hx(bauch); cs=mi(tuple(v*.25 for v in cc),hx('#100806'),.4); hell=mi(cc,(1,.8,.55),.55); m=chitin('fell',rau=.6,coat=.06); X={}
    b=form('vorn',[((.25,0,0),(.62,.52,.34),cc),((.72,0,.02),(.34,.34,.28),cc)],m,.03); faerben(b,lambda p,n:mi(cc,hell,(abs(p.y)<.07 and p.z>.1)*.8+(abs(abs(p.y)-.36)<.05)*.55)); H=[haare(flaeche(b,260,lambda p,n:n.z>0),.12,mi(cc,hell,.4),.007)]
    n=Netz(stoff('auge',.08,0,1,bump=0,fleck=0)); [n.kugel((x,e*y,.2),(r,r,r),hx('#0c0708'),n=14) for x,y,r in((.98,.1,.085),(.92,.24,.06),(.8,.16,.05),(.76,.3,.045)) for e in(-1,1)]; X['vorn']=[b,n.fertig('auge')]+H
    b=form('bauch',[((-.95,0,.05),(.98,.76,.62),cb),((-.4,0,.02),(.55,.5,.42),cb)],m,.035)
    def mus(p,n):
        x=-p.x; y=abs(p.y); f=0
        if n.z>0: f=max(f,1.0*(y<.13*(1-abs(x-.55)/.75))); [None for _ in()]; f=max(f,.75*any(abs(y-(.15+(x-a)*.75))<.05 and a<x<a+.42 for a in(.65,.95,1.25)))
        return mi(cb,hx('#e8b878'),f)
    faerben(b,mus); X['bauch']=[b,haare(flaeche(b,520,lambda p,n:n.z>-.1),.17,mi(cb,hx('#e0a868'),.35),.008)]
    for e in(-1,1): n=Netz(m); n.rohr([(0,0,0),(.2,e*.02,0),(.36,0,-.02)],[.13,.14,.08],cs,12); n.rohr([(.34,0,-.02),(.46,-e*.05,-.03),(.5,-e*.16,-.04)],[.06,.045,.004],hx('#1a0808'),8); X['zahn%d'%e]=n.fertig('zahn'); n=Netz(m); n.rohr([(0,0,0),(.3,e*.1,.05),(.62,e*.04,0)],[.06,.055,.085],mi(cc,cs,.2),9); X['taster%d'%e]=n.fertig('taster')
    B=[]
    for i,(h,fx,fy,l1,l2,px) in enumerate([(.62,2.35,1.35,1.35,1.75,.2),(.36,1.15,2.2,1.3,1.7,.25),(.08,-.55,2.2,1.2,1.6,-.2),(-.18,-2.1,1.65,1.4,1.95,-.1)]):
        for e in(-1,1): B.append(Bein((h,e*.34,-.02),(fx,e*fy,-.6),l1,l2,.17,(px,.35*e,.85),((i%2)*.5+(0 if e>0 else .5))%1,cc,cs,m,5,.4))
    def pose(akt,t):
        w=TAU*t; dx=ky=kz=gier=nick=roll=0; za=.05; ta=[0,0]; ba=[0,0,1]; F=[V(b.f) for b in B]; pol=[None]*8
        if akt=='lauf':
            for j,b in enumerate(B): x,z=schritt(t+b.ph+.05*(j//2),.5,.34); F[j]+=V((x,0,z))
            gier=.035*S(w); kz=.03*S(2*w); ba=[-.08*S(w-.6),0,1]; ta=[.2*S(w),-.2*S(w)]
        if akt=='ruhe': ba=[.02*S(w),0,1+.03*S(w)]; ta=[.35*S(3*w),.35*S(3*w+1.8)]; kz=.02*S(w); h=huell([(0,0),(.3,0),(.45,1),(.7,1),(.85,0),(1,0)],t); F[1]+=V((.1*h,.1*S(4*w)*h,.7*h))
        if akt=='biss':
            dx=huell([(0,0),(.34,-.5),(.5,1.0),(.66,.8),(1,0)],t); h=huell([(0,0),(.32,1),(.5,.1),(1,0)],t); za=huell([(0,.05),(.34,.8),(.5,-.15),(.7,-.1),(1,.05)],t); ba=[0,-.25*h,1]
            for j,e in((0,-1),(1,1),(2,-1),(3,1)): q=h*(1 if j<2 else .45); F[j]+=V((.35*q,-e*.35*q,1.7*q))
        if akt=='tot':
            u=min(1,t*1.1); roll=math.pi*huell([(0,0),(.55,1.03),(.7,1),(1,1)],u); kz=.4*S(min(1,u/.6)*math.pi); K=T(0,0,kz)@Rx(roll)
            for j,b in enumerate(B): e=1 if j%2 else -1; ein=V((b.h.x*.9+.1,e*.42,-1.0)); F[j]=K@((K.inverted()@V(b.f)).lerp(ein,weich(min(1,u*1.4)))); pol[j]=K.to_3x3()@b.pol.lerp(V((.35*(1.5-j//2),e*1.0,-.1)),weich(min(1,u*1.4)))
        K=T(dx,ky,kz)@Rz(gier)@Rx(roll); se=lambda n,M:[setattr(o_,'matrix_world',M) for o_ in(X[n] if isinstance(X[n],list) else [X[n]])]
        se('vorn',K); se('bauch',K@T(-.32,0,.04)@Rz(ba[0])@Ry(ba[1])@Matrix.Diagonal((1,ba[2],ba[2],1)))
        for e,i in((-1,0),(1,1)): se('zahn%d'%e,K@T(1.0,e*.15,-.04)@Rz(e*za)); se('taster%d'%e,K@T(.9,e*.3,-.05)@Rz(e*.35+ta[i]))
        for b,f,p in zip(B,F,pol): b.stell(K,f,p)
    return pose,8.6

# ---------- Käfer (Marienkäfer als Muster für alle Käfer) ----------
def kaefer(c='#c8261a'):
    cc=hx(OPT.get('col',c)); sw=hx('#17100f'); m=stoff('lack',.2,.04,.8,bump=.05,bs=50,fleck=.08,glanz=.6); ms=chitin('schwarz',coat=.5,rau=.3); X={}
    n=Netz(ms); n.kugel((-.35,0,-.12),(1.12,.9,.3),sw,n=30); n.kugel((.62,0,0),(.34,.5,.28),sw,n=26); X['leib']=[n.fertig('leib')]
    n=Netz(m); n.kugel((.62,0,.05),(.42,.72,.36),lambda d,p:(hx('#f4ead2') if abs(p.y)>.4 and p.x>.62 else sw),n=40); X['leib'].append(n.fertig('schild'))
    n=Netz(ms); n.kugel((.2,0,0),(.3,.36,.24),lambda d,p:hx('#f4ead2') if (abs(abs(p.y)-.17)<.06 and p.z>.08) else sw,n=26); [n.kugel((.24,e*.31,.05),(.11,.09,.11),hx('#050303'),n=14) for e in(-1,1)]; [n.rohr([(.4,e*.12,-.05),(.52,e*.1,-.06),(.58,e*.02,-.07)],[.06,.05,.01],sw,8) for e in(-1,1)]; X['kopf']=[n.fertig('kopf')]
    for e in(-1,1): n=Netz(ms); n.rohr([(0,0,0),(.16,e*.06,.02),(.3,e*.03,.02),(.4,-e*.02,.02)],[.03,.03,.04,.055],hx('#4a2a18'),8); X['fuehler%d'%e]=n.fertig('f')
    P=[(-.55,.42,.2),(-1.05,.32,.15),(.02,.62,.13),(-.2,.02,.17)]
    for e in(-1,1):   # Deckflügel: halbe Kuppel, dreht vorn am Schildchen
        n=Netz(m); L=[]
        for i in range(81):
            t=i/80*math.pi; w=[]
            for j in range(61):
                q=j/60*math.pi/2; x=C(t)*1.2; r=S(t)**.72; p=(x-1.2,e*r*S(q)*.98,r*C(q)*.66); f=cc
                f=mi(cc,sw,max(max(0,min(1,(r_-math.hypot(p[0]+.4-a,e*p[1]-b_))/.03)) for a,b_,r_ in[(-.05,.45,.23),(-.75,.38,.18),(.62,.42,.15),(.72,0,.17),(-.5,.86,.13)]))
                if j==0 or i==0: f=mi(cc,sw,.6)
                w.append(n.pt(p,f))
            L.append(w)
        for i in range(80):
            for j in range(60): n.f.append((L[i][j],L[i+1][j],L[i+1][j+1],L[i][j+1]))
        b=n.fertig('deck'); q=b.modifiers.new('d','SOLIDIFY'); q.thickness=.05; X['deck%d'%e]=b
        fm=bpy.data.materials.new('fl'); fm.use_nodes=True; I=fm.node_tree.nodes['Principled BSDF'].inputs; I['Base Color'].default_value=(.95,.8,.55,1); I['Alpha'].default_value=.6; I['Roughness'].default_value=.2; n=Netz(fm,False); n.blatt([(-.23*i,e*.0,0) for i in range(13)],lambda t:.1+.5*S(min(1,t*.93+.05)*3.05)**.7,(1,.9,.7),0,(0,1,0),6); fl=n.fertig('fl')
        n=Netz(ms); [n.rohr(bogen((0,0,.01),(-2.65+abs(a)*.3,a*1.4,.01),.02,8),lambda t:.022*(1-t*.8),hx('#5a3a1c'),6) for a in(-.3,-.08,.18,.34)]; X['flug%d'%e]=[fl,n.fertig('adern')]
    B=[]
    for i,(h,fx,fy,px) in enumerate([(.5,1.05,1.12,.3),(-.1,-.1,1.42,0),(-.6,-1.35,1.2,-.3)]):
        for e in(-1,1): B.append(Bein((h,e*.45,-.25),(fx,e*fy,-.5),.55,.62,.11,(px,.4*e,.8),(0 if (i==1)==(e>0) else .5),sw,sw,ms,2,.24))
    def pose(akt,t):
        w=TAU*t; dx=kz=gier=roll=0; ko=0; auf=0; fl=0; F=[V(b.f) for b in B]; fu=[0,0]; pol=[None]*6; zu=1
        if akt=='lauf':
            for j,b in enumerate(B): x,z=schritt(t+b.ph,.27,.2); F[j]+=V((x,0,z))
            gier=.05*S(w); kz=.02*S(2*w); ko=-.08*S(w); fu=[.25*S(w),-.25*S(w)]
        if akt=='ruhe': ko=.14*huell([(0,0),(.2,1),(.4,1),(.6,-1),(.8,-1),(1,0)],t); fu=[.4*S(3*w),.4*S(3*w+2)]; auf=.13*huell([(0,0),(.55,0),(.65,1),(.75,.3),(.85,1),(1,0)],t)
        if akt=='flug': auf=1; fl=S(w); kz=.12+.05*C(w); ko=.03*S(w); F=[V(b.f)*.72+V((-.25,0,-.1)) for b in B]
        if akt=='biss':
            dx=huell([(0,0),(.3,-.25),(.46,.5),(.62,.4),(1,0)],t); auf=.35*huell([(0,0),(.3,1),(.5,.2),(1,0)],t)
        if akt=='tot':
            u=min(1,t*1.1); roll=math.pi*huell([(0,0),(.5,1.05),(.62,.97),(.75,1),(1,1)],u); kz=.4*S(min(1,u/.55)*math.pi); K=T(0,0,kz)@Rx(roll)
            for j,b in enumerate(B): e=1 if j%2 else -1; F[j]=K@((K.inverted()@V(b.f)).lerp(V((b.h.x*.85,e*.3+.05*S(5*w+j)*(1-u),-.75)),weich(min(1,u*1.4)))); pol[j]=K.to_3x3()@b.pol.lerp(V((0,e,-.1)),weich(min(1,u*1.4)))
        K=T(dx,0,kz)@Rz(gier)@Rx(roll); se=lambda n,M:[setattr(o_,'matrix_world',M) for o_ in(X[n] if isinstance(X[n],list) else [X[n]])]
        se('leib',K); H=K@T(.92,0,0)@Rz(ko); se('kopf',H)
        for e,i in((-1,0),(1,1)):
            se('fuehler%d'%e,H@T(.32,e*.2,.05)@Rz(e*.55+fu[i])); se('deck%d'%e,K@T(.45,0,.02)@Rz(-e*auf*1.05)@Rx(e*auf*.35)@T(0,0,0)); s_=.001 if auf<.5 else 1
            se('flug%d'%e,K@T(.25,e*.25,.75)@Rz(-e*(1.0+.55*fl))@Rx(e*.45*fl)@Matrix.Diagonal((s_,s_,s_,1)))
        for b,f,p in zip(B,F,pol): b.stell(K,f,p)
    return pose,7.4

ARTEN={'waldameise':lambda:ameise('#a63a12',1,1,'#5a2210'),'soldatin':lambda:ameise('#c0561c',1.0,1.42,'#7a2c12',1.5),'spinne':spinne,'kaefer':kaefer}
BILD=dict(lauf=12,trag=12,ruhe=16,grab=10,biss=12,tot=10,flug=6)
pose,B_=ARTEN[ART](); MX=.35 if ART in('waldameise','soldatin') else 0
def sonne(rx,rz,st,c,w): l=bpy.data.lights.new('s','SUN'); l.energy=st; l.color=c; l.angle=math.radians(w); q=bpy.data.objects.new('s',l); q.rotation_euler=(math.radians(rx),0,math.radians(rz)); sc.collection.objects.link(q)
sonne(40,-145,2.5,(1,.92,.8),12); sonne(0,0,.35,(.85,.9,1),60)   # weich, damit das Drehen im Spiel nicht auffällt
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.95,.86,.76,1); w.node_tree.nodes['Background'].inputs[1].default_value=.36
c=bpy.data.cameras.new('k'); c.type='ORTHO'; c.ortho_scale=B_; k_=bpy.data.objects.new('k',c); k_.location=(MX,0,30); c.clip_end=60; sc.collection.objects.link(k_); sc.camera=k_
r=sc.render; r.engine='CYCLES'; r.film_transparent=True; r.resolution_x=r.resolution_y=PIX; r.image_settings.color_mode='RGBA'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',1)); r.use_persistent_data=True; sc.cycles.samples=int(OPT.get('proben',20)); sc.cycles.use_denoising=True; sc.view_settings.view_transform='Standard'
for akt in OPT.get('akt','lauf').split(','):
    n=BILD[akt]; only=OPT.get('bild')
    for i in range(n):
        if only and i not in [int(v) for v in only.split('.')]: continue
        pose(akt,i/n if akt!='tot' else i/(n-1)); r.filepath=f'{AUS}/{ART}_{akt}_{i:02d}.png'; bpy.ops.render.render(write_still=True)
print('fertig',ART,OPT.get('akt'),flush=True)
