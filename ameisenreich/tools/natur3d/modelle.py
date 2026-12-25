# Eigene 3D-Modelle für das Spiel, alle im selben Licht. <blender-python> modelle.py <Name> <Ausgabe.png> <Pixel> [proben=48] [kerne=1]
import bpy,sys,math,random
from mathutils import Vector as V,noise,Matrix,Quaternion
N,O,PX=sys.argv[1],sys.argv[2],int(sys.argv[3]); o=dict(a.split('=') for a in sys.argv[4:]); R=random.Random(int(o.get('saat',4))); TAU=math.tau
S=math.sin; C=math.cos
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def hx(c): return tuple((int(c[i:i+2],16)/255)**2.2 for i in (1,3,5))
def mi(a,b,t): return tuple(a[i]+(b[i]-a[i])*t for i in range(3))
def stoff(n,rau=.6,sss=0,coat=0,met=0,bump=.15,bs=14,fleck=.25,fs=5,glanz=.4,art='noise',haar=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; L=t.links.new
    a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; tc=t.nodes.new('ShaderNodeTexCoord')
    k=t.nodes.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value=fs; k.inputs['Detail'].default_value=6; L(tc.outputs['Object'],k.inputs['Vector'])
    h=t.nodes.new('ShaderNodeHueSaturation'); r=t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=1-fleck; r.inputs[4].default_value=1+fleck; L(k.outputs['Fac'],r.inputs[0]); L(r.outputs[0],h.inputs['Value']); L(a.outputs[0],h.inputs['Color']); L(h.outputs[0],b.inputs['Base Color'])
    if bump:
        q=t.nodes.new('ShaderNodeTexVoronoi' if art=='voronoi' else 'ShaderNodeTexNoise'); q.inputs['Scale'].default_value=bs; L(tc.outputs['Object'],q.inputs['Vector'])
        if art!='voronoi': q.inputs['Detail'].default_value=8
        u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.05; L(q.outputs[0],u.inputs['Height']); L(u.outputs[0],b.inputs['Normal'])
    I=b.inputs; I['Roughness'].default_value=rau; I['Metallic'].default_value=met; I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.12,.07,.03); I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.12; I['Specular IOR Level'].default_value=glanz; I['Sheen Weight'].default_value=haar
    return m
class Netz:
    def __init__(s,m,glatt=True): s.v=[];s.f=[];s.c=[];s.m=m;s.g=glatt
    def pt(s,p,c): s.v.append(tuple(p)); s.c.append((*c,1)); return len(s.v)-1
    def rohr(s,P,rad,col,n=10,flach=1,zu=True,oben=None):   # Schlauch entlang der Punkte; col als Funktion oder Farbe
        P=[V(p) for p in P]; u=V((0,0,1)) if abs((P[1]-P[0]).normalized().z)<.9 else V((0,1,0)); L=[]
        for i,p in enumerate(P):
            t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); a=t.cross(u).normalized(); u=a.cross(t).normalized(); r=rad(i/(len(P)-1)) if callable(rad) else rad[i]; w=[]
            for k in range(n):
                q=k/n*TAU; w.append(s.pt(p+a*C(q)*r+u*S(q)*r*flach,col(i/(len(P)-1),q) if callable(col) else col))
            L.append(w)
        for i in range(len(L)-1):
            for k in range(n): s.f.append((L[i][k],L[i][(k+1)%n],L[i+1][(k+1)%n],L[i+1][k]))
        if zu: s.f.append(tuple(reversed(L[0]))); s.f.append(tuple(L[-1]))
    def blatt(s,P,br,col,falt=.3,quer=(0,1,0),n=4):   # Blatt oder Halm: Streifen mit Mittelfalte
        P=[V(p) for p in P]; L=[]; quer=V(quer)
        for i,p in enumerate(P):
            t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); a=(quer-t*quer.dot(t)).normalized(); u=a.cross(t).normalized(); q=i/(len(P)-1); b=br(q); w=[]
            for k in range(n+1): e=k/n*2-1; w.append(s.pt(p+a*e*b+u*abs(e)*b*falt,col(q,e) if callable(col) else col))
            L.append(w)
        for i in range(len(L)-1):
            for k in range(n): s.f.append((L[i][k],L[i][k+1],L[i+1][k+1],L[i+1][k]))
    def kugel(s,m,r,col,rau=0,rs=2,n=24,saat=0):   # Ellipsoid mit Buckeln
        m=V(m); r=V(r) if not isinstance(r,(int,float)) else V((r,r,r)); L=[]
        for i in range(n//2+1):
            t=i/(n//2)*math.pi; w=[]
            for k in range(n):
                q=k/n*TAU; d=V((S(t)*C(q),S(t)*S(q),C(t))); f=1+rau*noise.noise(d*rs+V((saat,saat*2,0)))+rau*.5*noise.noise(d*rs*2.3+V((saat,0,5))); p=m+V((d.x*r.x,d.y*r.y,d.z*r.z))*f; w.append(s.pt(p,col(d,p) if callable(col) else col))
            L.append(w)
        for i in range(n//2):
            for k in range(n): s.f.append((L[i][k],L[i+1][k],L[i+1][(k+1)%n],L[i][(k+1)%n]))
    def fertig(s,name='n',teil=0,eltern=None):
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',[x for c in s.c for x in c]); me.materials.append(s.m); me.validate()
        if s.g: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        b=bpy.data.objects.new(name,me); sc.collection.objects.link(b)
        if teil: q=b.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=teil
        return b
def bogen(a,b,h,n=10,hin=(0,0,1)):
    a,b,hin=V(a),V(b),V(hin); return [a.lerp(b,i/n)+hin*h*S(i/n*math.pi) for i in range(n+1)]
def gras(n,x0,x1,hoehe=.5,y=(-.25,.35),farben=('#3f7d22','#6fb634','#a6d94e'),br=.022):
    m=Netz(stoff('gras',.5,.25,bump=0,fleck=.2)); F=[hx(c) for c in farben]
    for i in range(n):
        x=R.uniform(x0,x1); yy=R.uniform(*y); h=hoehe*R.uniform(.45,1.1); k=R.uniform(-.5,.5)*h; ky=R.uniform(-.35,.15)*h; g=R.random(); q=R.random()*TAU
        P=[V((x+k*t*t,yy+ky*t*t,h*(t-.18*t*t*abs(k)/h))) for t in [j/7 for j in range(8)]]; d=mi(F[0],F[1],g*.7); e=mi(F[1],F[2],g)
        m.blatt(P,lambda t:br*(1-t)**.7*(.7+.6*t)+.001,lambda t,s:mi(tuple(v*.35 for v in d),e,min(1,t*1.25)),.5,(C(q)*.8+.3,S(q),0),2)
    m.fertig('gras')
def moos(P,r=.05,c=('#4d7a1e','#8cbf3a')):   # Moospolster aus vielen kurzen Trieben
    m=Netz(stoff('moos',.8,.2,bump=0,fleck=.3)); A,B=hx(c[0]),hx(c[1])
    for p,nn in P:
        for j in range(5):
            d=(V(nn)+V((R.uniform(-.8,.8),R.uniform(-.8,.8),R.uniform(-.1,.8)))).normalized(); l=r*R.uniform(.5,1.2); g=R.random()
            m.blatt([V(p),V(p)+d*l*.6,V(p)+d*l],lambda t:r*.17*(1-t*.8),lambda t,s:mi(tuple(v*.4 for v in A),mi(A,B,g),t),.4,(R.uniform(-1,1),R.uniform(-1,1),.2),2)
    m.fertig('moos')
# ---- Natur
def pilz():
    rot=stoff('hut',.28,.18,.5,bump=.06,bs=30,fleck=.14,fs=3); weiss=stoff('stiel',.75,.25,bump=.35,bs=18,fleck=.12); lam=stoff('lam',.7,.3,bump=0,fleck=.05)
    for (x,y,s,nei,offen) in [(-.08,0,1,.06,1),(.62,.18,.62,-.16,.62),(-.66,-.16,.42,.2,.12)]:
        M=Matrix.Translation((x,y,0))@Matrix.Rotation(nei,4,'Y'); H=1.12*s; r=.62*s*(.62+.38*offen); hh=(.34+.24*(1-offen))*s; z0=H; obj=[]
        st=Netz(weiss); st.rohr([(0,0,-.05*s),(0,0,.05*s),(0,0,.16*s),(0,0,.3*s),(.01,0,.7*s),(.015,0,H+.04*s)],[.15*s,.2*s,.19*s,.13*s,.105*s,.1*s],lambda t,q:mi(hx('#d8c49a'),hx('#fff8ea'),min(1,t*1.6)),28)
        for k in range(26):   # Knolle mit Warzenringen
            q=k/13*TAU; z=.13*s+.075*s*(k>12); st.kugel((C(q)*.185*s,S(q)*.185*s,z),.026*s,hx('#f4e6c4'),.3,3,8,k)
        obj.append(st.fertig('stiel',1))
        rk=Netz(weiss); L=[]   # Ring wie ein Röckchen
        for i in range(6):
            t=i/5; w=[]
            for k in range(60): q=k/60*TAU; rr=(.105+.16*t)*s*(1+.07*t*S(q*9)); w.append(rk.pt((C(q)*rr,S(q)*rr,.86*s-.13*s*t*t+.015*s*t*S(q*9+1)),mi(hx('#fff8e6'),hx('#e8d49c'),t**4)))
            L.append(w)
        for i in range(5):
            for k in range(60): rk.f.append((L[i][k],L[i][(k+1)%60],L[i+1][(k+1)%60],L[i+1][k]))
        if offen>.3: obj.append(rk.fertig('ring'))
        ht=Netz(rot); prof=[]
        for i in range(17): t=i/16*1.62; prof.append((r*S(min(t,1.571))*(1 if t<1.571 else .985),z0+hh*C(t)*(1 if t<1.571 else 1)))
        prof+= [(r*.93,z0-hh*.03),(r*.6,z0+hh*.12),(0.08*s,z0+hh*.16)]; L=[]
        for i,(a,b) in enumerate(prof):
            w=[]
            for k in range(72):
                q=k/72*TAU; f=1+.02*noise.noise(V((C(q)*2,S(q)*2,x*9))); d=a/r; ri=.008*s*S(q*36) if 12<i<17 else 0; w.append(ht.pt((C(q)*a*f,S(q)*a*f,b+ri),mi(hx('#e0261a'),hx('#ff7a2a'),max(0,d-.62)*2.2) if i<17 else hx('#fff0d0')))
            L.append(w)
        for i in range(len(L)-1):
            for k in range(72): ht.f.append((L[i][k],L[i+1][k],L[i+1][(k+1)%72],L[i][(k+1)%72]))
        obj.append(ht.fertig('hut'))
        gl=Netz(lam,False)
        for k in range(90):
            q=k/90*TAU; d=V((C(q),S(q),0)); a=[d*.1*s+V((0,0,z0+hh*.1)),d*r*.95+V((0,0,z0+hh*.0)),d*r*.6+V((0,0,z0-hh*.1)),d*.13*s+V((0,0,z0-hh*.02))]; i=[gl.pt(p,hx('#f6e6c2')) for p in a]; gl.f.append(tuple(i))
        obj.append(gl.fertig('lam'))
        wz=Netz(stoff('warze',.85,.2,bump=.4,bs=40,fleck=.1))
        for k in range(46):
            t=math.acos(1-(k+.5)/46*.98); q=k*2.39996; a=r*S(t); wz.kugel((C(q)*a,S(q)*a,z0+hh*C(t)+.006*s),(.052*s*R.uniform(.5,1.15),.052*s*R.uniform(.5,1.15),.03*s),hx('#fff6e0'),.5,3,10,k)
        obj.append(wz.fertig('warzen',1))
        for b in obj: b.matrix_world=M
    P=[]
    for i in range(420): q=R.random()*TAU; d=R.random()**.5; P.append(((C(q)*d*1.05,S(q)*d*.42,.05*(1-d)),(0,0,1)))
    moos(P,.085); gras(46,-1.05,1.05,.42)
    lb=Netz(stoff('laub',.6,.15,bump=.1,fleck=.3))
    for x,y,q,c in [(.3,-.4,.4,'#c8762a'),(-.35,-.45,2.6,'#9a5a22'),(.95,-.25,1.2,'#d89a34')]:
        d=V((C(q),S(q)*.6,.0)); lb.blatt([V((x,y,.07))+d*(t/8*.34)+V((0,0,.05*S(t/8*3.1))) for t in range(9)],lambda t:.085*S(min(1,t*1.02)*3.14)**.7*(1+.12*S(t*34))+.002,lambda t,e:mi(hx(c),tuple(v*.45 for v in hx(c)),.9*(abs(e)<.1)),.25,(-d.y,d.x,.15),8)
    lb.fertig('laub')
def farn():
    m=Netz(stoff('farn',.45,.3,.1,bump=0,fleck=.2,fs=3)); st=Netz(stoff('stiel',.5,.1,bump=.1)); A,B,K=hx('#2c6a1c'),hx('#5fae2e'),hx('#b2e060')
    for w in range(17):
        q=w*2.39996+.3; l=R.uniform(1.05,1.45); h=R.uniform(.75,1.15); d=V((C(q),S(q)*.75,0)); P=[]
        for i in range(31): t=i/30; P.append(d*l*(.12*t+.95*t**1.5)+V((0,0,h*(1.9*t-1.35*t*t)*(1.15 if w%3 else .7))))
        g=R.random(); st.rohr(P,lambda t:.018*(1-t*.85),lambda t,q:mi(hx('#6a4a1c'),hx('#7ab03a'),min(1,t*2)),6)
        for i in range(2,30):
            t=i/30; p=P[i]; f=(P[min(30,i+1)]-P[i-1]).normalized(); quer=f.cross(V((0,0,1))).normalized(); up=quer.cross(f); b=.36*S(min(1,t*1.05+.12)*3.0)**.9+.012
            for e in(-1,1):
                r=(quer*e+f*.42).normalized(); Q=[p+r*b*j/9+V((0,0,-.16*b*(j/9)**2)) for j in range(10)]
                m.blatt(Q,lambda u:(.031*(1-u)**.75+.002)*(1+.42*S(u*44)),lambda u,s:mi(mi(A,B,g*.5+t*.4),K,max(0,u*.55+t*.35-.2)),.18,f,2)
    m.fertig('farn'); st.fertig('st'); moos([((C(q)*d*.35,S(q)*d*.2,.0),(0,0,1)) for q,d in [(R.random()*TAU,R.random()**.5) for _ in range(120)]],.07)
def rinde(P,rad,fuss,m,n=120,c=('#4a2c18','#8a5a34','#b98a58'),kerb=.09):   # Stamm mit tiefer Borke
    L=[];F=[hx(k) for k in c]
    for i,p in enumerate(P):
        t=i/(len(P)-1); w=[]
        for k in range(n):
            q=k/n*TAU; d=V((C(q),S(q),0)); v=V((C(q)*3.4,S(q)*3.4,p[2]*.85)); r1=1-min(1,abs(noise.noise(v*2.6))*4.2)*2; r1=-r1; r2=noise.noise(v*7); r=rad(t)*(1+fuss(t,q))+kerb*rad(0)*(r1*.75+r2*.35); g=max(0,min(1,.5+r1*.42+r2*.3)); w.append(m.pt(V(p)+d*r,mi(F[0],F[1],g*1.6) if g<.62 else mi(F[1],F[2],(g-.62)*2)))
        L.append(w)
    for i in range(len(L)-1):
        for k in range(n): m.f.append((L[i][k],L[i][(k+1)%n],L[i+1][(k+1)%n],L[i+1][k]))
    return L
def stumpf():
    b=Netz(stoff('rinde',.85,bump=.5,bs=16,fleck=.25)); fu=lambda t,q:(1-t)**3.2*(.62+.55*max(0,S(q*5+.6))**2); L=rinde([(0,0,-.05+i/60*.92) for i in range(61)],lambda t:.62-.05*t,fu,b,240); b.fertig('rinde')
    h=Netz(stoff('holz',.6,.05,bump=.2,bs=22,fleck=.1)); ra=L[-1]; mi0=V((.03,.02,.9)); W=[[V(b.v[i]) for i in ra]]
    for j in range(1,40):
        t=j/40; w=[]
        for k,i in enumerate(ra): p=V(b.v[i]); u=p.lerp(mi0,t); u.z=.87+.035*S(min(1,t*7)*1.57)+.012*noise.noise(V((u.x*7,u.y*7,1))); w.append(u)
        W.append(w)
    X=[]
    for j,w in enumerate(W):
        t=j/40; ring=.5+.5*S(t*78+1.4*noise.noise(V((t*3,1,1)))); X.append([h.pt(p,mi(hx('#6e3f1c'),hx('#8a5228'),.5) if t<.07 else mi(hx('#c98a48'),hx('#f3cd8c'),ring*(.55+.45*t))) for p in w])
    for j in range(39):
        for k in range(240): h.f.append((X[j][k],X[j][(k+1)%240],X[j+1][(k+1)%240],X[j+1][k]))
    h.f.append(tuple(X[-1])); h.fertig('holz')
    ri=Netz(stoff('riss',.9,bump=0,fleck=.1))
    for q,l in((.9,.5),(2.7,.4),(4.4,.55),(5.5,.3)): d=V((C(q),S(q),0)); ri.blatt([mi0+d*l*t/6+V((.02*S(t*2),.02*C(t*3),.012)) for t in range(7)],lambda t:.013*(1-t)+.001,lambda t,s:hx('#3a1c0c'),0,(-d.y,d.x,0),2)
    ri.fertig('riss'); P=[]
    for i in range(0,len(b.v),2):
        p=V(b.v[i]); k=i%240; q=k/240*TAU
        if noise.noise(p*2.3+V((3,1,4)))>.12-(.35 if p.z<.16 else 0) and p.z>-.02: P.append((p+V((R.uniform(-.03,.03),R.uniform(-.03,.03),R.uniform(-.02,.03))),(C(q),S(q),.5)))
    moos(R.sample(P,min(1700,len(P)))*2,.055)
    pi=Netz(stoff('pil',.5,.2,.1,bump=.15,bs=20,fleck=.1))   # Baumpilze an der Rinde
    for q,z,s in((-.95,.52,.26),(-.7,.36,.2),(-1.25,.33,.17)):
        d=V((C(q),S(q),0)); m=d*.6+V((0,0,z)); pi.kugel(m,(s,s,s*.3),lambda d2,p:mi(hx('#ffe6b0'),hx('#c8642a'),min(1,max(0,(1-(p-m).length/s)*2.2))) if d2.z>-.1 else hx('#fff2d4'),.1,2,28)
    pi.fertig('baumpilz',1); gras(70,-1.25,1.25,.4,(-.75,.4))
def tanne():
    st=Netz(stoff('rinde',.9,bump=.5,bs=18)); rinde([(0,0,i/20*2.3) for i in range(21)],lambda t:.085*(1-t*.8),lambda t,q:(1-t)**8*.7,st,40,kerb=.12); st.fertig('st')
    n=Netz(stoff('nadel',.42,.12,.05,bump=0,fleck=.22,fs=3),False); z=Netz(stoff('zw',.8,bump=.2)); A,B,K=hx('#12451f'),hx('#2f8038'),hx('#8fcf5a')
    for s in range(24):
        t=s/23; h=.2+t*2.12; l=(1-t)**.82*.86+.035; an=max(6,int(15-8*t))
        for w in range(an):
            q=w/an*TAU+s*1.1+R.uniform(-.15,.15); d=V((C(q),S(q),0)); LL=l*R.uniform(.86,1.1); P=[V((0,0,h))+d*LL*u+V((0,0,-LL*.36*u+LL*.24*u*u*u)) for u in [j/8 for j in range(9)]]; z.rohr(P,lambda u:.014*(1-u*.8),hx('#5a3a20'),5)
            Z=[(P,1)]; qr=V((-d.y,d.x,0))
            for j in range(2,8):
                for e in(-1,1): r=(d*.62+qr*e+V((0,0,-.18))).normalized(); lz=LL*.36*(1-j/9.5); Z.append(([P[j]+r*lz*u/4 for u in range(5)],.85))
            for Q,g in Z:
                for i in range(len(Q)-1):
                    for f in range(max(3,int((Q[i+1]-Q[i]).length*170))):
                        a=Q[i].lerp(Q[i+1],R.random()); f0=(Q[i+1]-Q[i]).normalized(); v=(f0*.75+V((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.55,.9)))).normalized(); ln=.062*R.uniform(.7,1.2); u=v.cross(V((R.uniform(-.4,.4),1,R.uniform(-.4,.4)))).normalized()*.0085; aus=min(1,(a-V((0,0,h))).length/max(.1,LL)); k=mi(A,B,R.random()*.6+aus*.4); k2=mi(B,K,aus**2*.75*R.uniform(.6,1)); i0=[n.pt(a-u,k),n.pt(a+u,k),n.pt(a+v*ln,k2)]; n.f.append(tuple(i0))
    n.rohr([(0,0,2.25),(0,0,2.42)],[.03,.004],K,6); n.fertig('nadeln'); z.fertig('zw'); gras(50,-.7,.7,.2,(-.4,.3))
def stein():
    m=Netz(stoff('stein',.8,bump=.45,bs=9,fleck=.22,fs=4)); T=[]
    for x,y,s,sa in((-.25,.1,.72,3),(.62,-.08,.4,8),(-.98,-.2,.24,5)):
        def f(d,p): g=.5+.9*noise.noise(p*3.2); return mi(hx('#6d6a70'),hx('#c3b8a6'),max(0,min(1,g*.8+d.z*.25)))
        a=len(m.v); m.kugel((x,y,s*.52),(s,s*.78,s*.68),f,.42,1.5,72,sa)
        for i in range(a,len(m.v)):
            p=V(m.v[i]); d=p-V((x,y,s*.52)); c=noise.voronoi(d/s*1.7+V((sa,2,1)))[0]; p-=d.normalized()*s*.16*max(0,.42-(c[1]-c[0]))*1.2; m.v[i]=tuple(p)
            if d.normalized().z>.42 and noise.noise(p*2.6+V((7,0,0)))>-.12 and R.random()<.62: T.append((p,d.normalized()))
    m.fertig('stein'); moos(T,.055); gras(64,-1.3,1.15,.36,(-.6,.3))
ART=o.get('art','tag'); BR=ART=='brand'; SN=ART=='schnee'
def schneedecke():   # Schnee liegt auf allem, was nach oben zeigt
    for m in bpy.data.materials:
        t=m.node_tree; b=t.nodes.get('Principled BSDF'); L=t.links.new
        if not b: continue
        g=t.nodes.new('ShaderNodeNewGeometry'); x=t.nodes.new('ShaderNodeSeparateXYZ'); L(g.outputs['Normal'],x.inputs[0]); r=t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.52; r.inputs[2].default_value=.74; L(x.outputs['Z'],r.inputs[0]); k=t.nodes.new('ShaderNodeMix'); k.data_type='RGBA'; L(r.outputs[0],k.inputs['Factor']); alt=b.inputs['Base Color'].links[0].from_socket; L(alt,k.inputs[6]); k.inputs[7].default_value=(.62,.7,.84,1); L(k.outputs[2],b.inputs['Base Color'])
def kopieren(f,x,y,s,q=0):   # Modell bauen und an seinen Platz stellen
    alt=set(sc.objects); f(); 
    for b in set(sc.objects)-alt: b.matrix_world=Matrix.Translation((x,y,hoch(x,y)))@Matrix.Rotation(q,4,'Z')@Matrix.Scale(s,4)
def hoch(x,y): return .1*noise.noise(V((x*.7,y*.9,3)))+.035*noise.noise(V((x*2.6,y*2.6,1)))
def boden():
    BX=6.2; m=Netz(stoff('erde',.95,bump=.6,bs=22,fleck=.3,fs=9)); G=[]; F={'tag':('#4a3018','#4f7a22'),'brand':('#160c0a','#3a1c10'),'schnee':('#7f90ac','#eef5ff')}[ART]; NX,NY=240,110
    for j in range(NY+1):
        y=-2.1+4.6*j/NY; w=[]
        for i in range(NX+1): x=-BX+2*BX*i/NX; n=noise.noise(V((x*1.3,y*1.3,8))); vz=-1.6*max(0,(-1.55-y)/.55)**1.3; z=hoch(x,y)+.03*noise.noise(V((x*9,y*9,2)))+vz; w.append(m.pt((x,y-.1*(vz<-.05)*noise.noise(V((x*3,z*3,1))),z),mi(hx(F[0]),hx(F[1]),max(0,min(1,.55+n*1.2)) if vz>-.03 else 0) if not SN or vz>-.12 else hx('#5a4a44')))
        G.append(w)
    for j in range(NY):
        for i in range(NX): m.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
    m.fertig('erde'); st=Netz(stoff('kiesel',.7,bump=.3,bs=12,fleck=.25))
    for i in range(90): x=R.uniform(-BX,BX); y=R.uniform(-1.6,1.6); q=R.uniform(.02,.09); st.kugel((x,y,hoch(x,y)+q*.2),(q*1.3,q,q*.7),mi(hx('#5a4a3e'),hx('#b8a48c'),R.random()) if not BR else hx('#2c2220'),.3,2,12,i)
    st.fertig('kiesel')
    if not SN:   # Wiese aus einzelnen Halmen, vorn dichter
        g=Netz(stoff('gras',.5,.2,bump=0,fleck=.2)); A=('#2f6a18','#64aa2c','#b0de50') if not BR else ('#120a08','#33180e','#8a3a12')
        for i in range(9000 if not BR else 2600):
            x=R.uniform(-BX,BX); y=R.uniform(-1.62,2.4); d=noise.noise(V((x*.8,y*.8,5)))
            if d<-.12+R.uniform(-.2,.2): continue
            h=R.uniform(.12,.34)*(1+.5*d); k=R.uniform(-.5,.5)*h; q=R.random()*TAU; u=R.random(); z=hoch(x,y); g.blatt([V((x+k*t*t,y+R.uniform(-.01,.01),z-.02+h*(t-.15*t*t))) for t in (0,.35,.7,1)],lambda t:.013*(1-t)+.001,lambda t,s:mi(tuple(v*.4 for v in hx(A[0])),mi(hx(A[1]),hx(A[2]),u),t),.4,(C(q),S(q),0),2)
        g.fertig('wiese')
    lb=Netz(stoff('laub',.6,.1,bump=.1,fleck=.3))
    if not SN:
        for i in range(60): x=R.uniform(-BX,BX); y=R.uniform(-1.6,.8); q=R.random()*TAU; d=V((C(q),S(q),0)); c=R.choice(['#c8762a','#9a5a22','#d89a34']) if not BR else '#2a1610'; lb.blatt([V((x,y,hoch(x,y)+.03))+d*(t/6*.2)+V((0,0,.03*S(t/6*3.1))) for t in range(7)],lambda t:.05*S(min(1,t*1.02)*3.14)**.7+.002,hx(c),.25,(-d.y,d.x,.15),6)
        lb.fertig('laub')
    if ART=='tag':
        kopieren(pilz,-4.2,.4,.62); kopieren(farn,3.6,.9,.85); kopieren(stein,1.2,1.3,.55); kopieren(farn,-1.9,1.5,.7,1); kopieren(pilz,5.2,-.4,.36,2)
    if BR: kopieren(stein,-3.2,.9,.6); kopieren(stein,3.9,.5,.5,2)
    if SN: kopieren(stein,-3.8,.7,.6); kopieren(stumpf,4.1,.9,.6); schneedecke()
def kahl():   # verkohlter Stamm
    b=Netz(stoff('rinde',.95,bump=.6,bs=18,fleck=.3)); c=('#0a0606','#2a1814','#4a2c20') if not SN else ('#2a201e','#5a4840','#8a7668'); L=rinde([(.05*S(i*.4),0,i/40*2.5) for i in range(41)],lambda t:.15*(1-t*.86),lambda t,q:(1-t)**9*.9,b,60,c,.12)
    for i in range(17):
        t=.24+.045*i; q=i*2.4; h=t*2.5; l=.62*(1.15-t); d=V((C(q),S(q),.45)).normalized(); P=[V((.05*S(t*16),0,h))+d*l*j/7+V((0,0,.12*l*(j/7)**2)) for j in range(8)]; b.rohr(P,lambda u:.035*(1.1-t)*(1-u*.85),hx(c[1]),8)
        for e in(-1,1): a=P[4]; r=(d+V((-d.y*e,d.x*e,.35))*.8).normalized(); b.rohr([a,a+r*l*.22,a+r*l*.4],[.014,.009,.002],hx(c[1]),6)
    b.fertig('rinde'); SN and schneedecke()
def baum():   # der Weltenbaum mit Herzhöhle; art=brand: halb verbrannt
    c=('#3a2212','#7a4c2a','#b48552') if ART=='tag' else ('#0e0706','#3a1e16','#6a3a24') if BR else ('#2a201e','#5a4840','#8a7668'); b=Netz(stoff('rinde',.88,bump=.7,bs=9,fleck=.28,fs=3)); wu=lambda t,q:(1-t)**4.5*(.75+.95*max(0,S(q*4+.4))**2)+.22*max(0,t-.72)/.28
    r=lambda t:.58-.2*S(t*2.4); L=rinde([(.07*S(i*.06),0,-.06+i/90*3.3) for i in range(91)],r,wu,b,260,c,.075)
    for i in range(91):   # Höhle: Rinde wölbt sich um das Herz nach innen
        for k in range(260):
            j=L[i][k]; p=V(b.v[j]); d=((p.x)/.33)**2+((p.z-1.28)/.46)**2
            if p.y<0 and d<1.7:
                if d<1: p.y+=.62*(1-d**3); b.c[j]=(*mi(hx('#1a0a06'),hx(c[1]),d**3),1)
                else: p.y-=.1*S((1.7-d)/.7*3.14); b.c[j]=(*hx(c[2]),1)
                b.v[j]=tuple(p)
    AE=[(-1.75,.1,3.75),(-1.05,-.35,4.4),(-.2,.3,4.75),(.75,-.35,4.55),(1.6,.2,3.9),(2.15,-.1,3.15),(-2.25,-.15,3.05)]
    for x,y,z in AE: a=V((.12*x/2,.05*y,2.75)); P=[a.lerp(V((x,y,z)),t)+V((0,0,-.22*S(t*3.1)+.08*S(t*9))) for t in[i/16 for i in range(17)]]; b.rohr(P,lambda t:.27*(1-t)**.8+.03,lambda t,q:mi(hx(c[0]),hx(c[1]),.5+.5*S(q*7+t*9)),20)
    if SN:   # kahle Zweige
        for x,y,z in AE:
            a=V((.12*x/2,.05*y,2.75)); e=V((x,y,z))
            for t in(.45,.62,.78,.92):
                for w in(-1,1): p=a.lerp(e,t)+V((0,0,-.22*S(t*3.1)+.08*S(t*9))); d=((e-a).normalized()+V((w*R.uniform(.5,1),R.uniform(-.4,.4),R.uniform(.2,.9)))).normalized(); l=(1.25-t)*R.uniform(.7,1.2); b.rohr([p+d*l*u+V((0,0,.14*l*u*u)) for u in(0,.25,.5,.75,1)],lambda u:.075*(1.15-t)*(1-u)+.006,hx(c[1]),8); q=p+d*l*.5; b.rohr([q,q+(d+V((-w*.8,0,.5))).normalized()*l*.45],[.022,.004],hx(c[1]),6)
    b.fertig('rinde')
    if ART!='schnee':   # Krone aus echten Blättern in Büscheln
        g=Netz(stoff('laub',.45,.3,.1,bump=0,fleck=.25,fs=2)); A,B,K=(hx('#1f5a18'),hx('#4c9a26'),hx('#b4e052')) if ART=='tag' else (hx('#2a0a06'),hx('#8a2a0c'),hx('#ff9a2a')); KU=[(x,y,z+.12,.92) for x,y,z in AE]+[(-1.4,-.5,3.3,.72),(1.3,-.5,3.35,.75),(0,-.6,3.95,.9),(-.6,-.5,3.5,.6),(.6,-.55,3.45,.6),(-1.6,.4,4.4,.7),(1.4,.4,4.6,.7),(.2,0,5.2,.62)]
        for x,y,z,q in KU:
            for i in range(int(1500*q*q*(1 if ART=='tag' else .62))):
                d=V((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized(); w=.62+.42*R.random()**.5+.22*noise.noise(d*2.4+V((x,y,z))); p=V((x,y,z))+V((d.x*1.08,d.y*.9,d.z*.82))*q*w
                if p.y>.75: continue
                f=(d+V((R.uniform(-.9,.9),R.uniform(-.9,.9),R.uniform(-1.1,.3)))).normalized(); l=R.uniform(.12,.2); li=max(0,min(1,.35+d.z*.5+(w-.8))); k=mi(mi(A,B,li),K,max(0,li-.45)*R.random()*1.3); g.blatt([p+f*l*t+V((0,0,-.05*t*t)) for t in(0,.3,.65,1)],lambda t:.055*S(min(1,t*.96+.03)*3.05)**.8+.003,lambda t,s:mi(k,tuple(v*.6 for v in k),.6*(abs(s)<.1)),.22,(R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1)),2)
        g.fertig('krone')
    else: schneedecke()
    if ART=='tag': moos([(tuple(V(b.v[L[i][k]])),(C(k/260*TAU),S(k/260*TAU),.5)) for i in range(2,26) for k in range(260) if R.random()<.32 and noise.noise(V(b.v[L[i][k]])*1.9)>.1],.075)
def herz():
    m=stoff('bernstein',.12,.35,.6,bump=.12,bs=5,fleck=.22,fs=3,glanz=.7); q=m.node_tree.nodes['Principled BSDF'].inputs; q['Emission Color'].default_value=(1,.32,.02,1); q['Emission Strength'].default_value=.16; n=Netz(m,False); RG=[(-1.16,.0),(-.62,.6),(.3,.74),(.86,.36),(1.14,.0)]; L=[]
    for j,(z,r) in enumerate(RG): L.append([n.pt((C((i+j*.5)/7*TAU)*r*(1+.1*S(i*2.3+j)),S((i+j*.5)/7*TAU)*r*.8,z+.06*S(i*1.7+j)*(r>0)),mi(hx('#b84a04'),hx('#f2a424'),(z+1.1)/2.3+.22*S(i*2.4+j*1.7))) for i in range(7)])
    for j in range(4):
        for i in range(7): a,b,c,d=L[j][i],L[j][(i+1)%7],L[j+1][(i+1)%7],L[j+1][i]; n.f+=[(a,b,d),(b,c,d)]
    n.fertig('herz')
def wurzel():   # Wurzelbogen über der Mulde mit der Larve
    b=Netz(stoff('rinde',.9,bump=.7,bs=12,fleck=.28)); F=lambda t,q:mi(hx('#2e1c14'),hx('#8a5e3e'),max(0,min(1,.5+.5*S(q*6+3*noise.noise(V((t*5,q,1)))))))
    for P,w in(([(-2.0,-.1,-.2),(-1.7,.1,.7),(-1.0,.15,1.38),(0,.1,1.62),(1.0,.15,1.36),(1.75,.1,.62),(2.1,-.1,-.2)],.33),([(-1.5,.5,-.2),(-1.1,.45,.6),(-.45,.4,1.3),(.1,.3,1.6)],.2),([(1.55,.45,-.2),(1.05,.45,.6),(.5,.4,1.25),(-.1,.3,1.55)],.21),([(-.9,-.35,-.2),(-1.05,-.3,.5),(-.95,-.1,1.3)],.1),([(1.25,-.4,-.2),(1.1,-.35,.4),(1.2,-.12,1.15)],.09)):
        Q=[]; P=[V(p) for p in P]
        for i in range(len(P)-1):
            a,p,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
            for j in range(12): t=j/12; Q.append(.5*((2*p)+(c-a)*t+(2*a-5*p+4*c-d)*t*t+(3*p-a-3*c+d)*t**3)+V((0,0,.03*noise.noise(V((i+t,w*9,2))*3))))
        x=len(b.v); b.rohr(Q,lambda t:w*(1+.3*(2*t-1)**2),F,40)
        for i in range(x,len(b.v)): v=V(b.v[i]); u=noise.noise(v*5); b.v[i]=tuple(v+V((u,noise.noise(v*5+V((9,0,0))),u))*.05)
    b.fertig('rinde'); e=Netz(stoff('erde',.95,bump=.6,bs=14,fleck=.3)); G=[[e.pt((-2.6+5.2*i/80,.75+.4*noise.noise(V((i*.1,j*.1,3))),-.2+1.75*j/30*max(0,1-((i-40)/36)**2)**.5),hx('#33201a')) for i in range(81)] for j in range(31)]
    for j in range(30):
        for i in range(80): e.f.append((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
    e.fertig('mulde'); SN and schneedecke()
def leuchtpilz():   # schräg von oben: glockige Hüte mit Warzen, Lamellen, Stiel mit Ring, Leuchten von unten. farbe=0..3
    F=[('#1f7ea8','#6fe0f4','#0c3f5c'),('#a83a8a','#f08ad8','#58144a'),('#5c8e1e','#c0ee5c','#2c480a'),('#c06a18','#ffc25a','#6a320a')][int(o.get('farbe',0))]
    def leucht(n,st,**k):
        h=stoff(n,**k); b=h.node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value=st; h.node_tree.links.new([q for q in h.node_tree.nodes if q.type=='VERTEX_COLOR'][0].outputs[0],b.inputs['Emission Color']); return h
    m=Netz(leucht('hut',.12,rau=.5,sss=.25,coat=.12,bump=.3,bs=22,fleck=.25,fs=5)); la=Netz(leucht('lam',.9,rau=.6,bump=0,fleck=.05)); st=Netz(stoff('stiel',rau=.65,sss=.2,bump=.35,bs=18)); w=Netz(stoff('warze',rau=.7,sss=.2,bump=.3,bs=30))
    for i,(x,y,r,z,nx,ny) in enumerate([(-.3,.25,.6,1.35,-.1,-.12),(.52,.1,.42,.95,.16,-.12),(-.62,-.4,.3,.62,-.2,-.2),(.16,-.55,.26,.45,.05,-.28),(.82,-.42,.19,.32,.2,-.2)]):
        A=V((nx,ny,1)).normalized(); u=A.cross(V((0,1,0))).normalized(); v=A.cross(u); K=V((x+nx*z*.5,y+ny*z*.3,z)); n=44; P=lambda rr,zz,q: K+(u*C(q)+v*S(q))*rr*r+A*zz*r
        T=[(.02,.86),(.2,.83),(.42,.72),(.64,.53),(.82,.29),(.94,.06),(1,-.1),(.97,-.15)]; L=[[m.pt(P(a_*(1+.018*S(q*4+i)),b_,q),mi(mi(hx(F[1]),hx(F[0]),a_**.7),hx(F[2]),max(0,a_-.6)*.9)) for q in [k/n*TAU for k in range(n)]] for a_,b_ in T]
        for e in range(len(L)-1):
            for k in range(n): m.f.append((L[e][k],L[e+1][k],L[e+1][(k+1)%n],L[e][(k+1)%n]))
        m.f.append(tuple(L[0])); G=[[la.pt(P(a_,b_+(.05 if k%2 else 0),k/88*TAU),mi(hx(F[1]),(1,1,.9),.35 if k%2 else 0)) for k in range(88)] for a_,b_ in((.97,-.14),(.6,.02),(.2,.1))]
        for e in range(2):
            for k in range(88): la.f.append((G[e][k],G[e+1][k],G[e+1][(k+1)%88],G[e][(k+1)%88]))
        fu=V((x*.95,y*.95,0)); st.rohr([fu,fu.lerp(K,.35)+V((.03,0,0)),fu.lerp(K,.75),K+A*r*.12],lambda t:r*(.25-.12*t),lambda t,q:mi(hx('#a8977a'),hx('#f0e6cc'),min(1,t*1.5)),16); st.rohr([fu.lerp(K,.6),fu.lerp(K,.68)],lambda t:r*(.3-.12*t),hx('#f0e6cc'),18)
        for k in range(int(6+r*14)):
            a_=(k+.6)/(6+r*14)*.86; q=k*2.4+i; b_=[T[e][1]+(T[e+1][1]-T[e][1])*(a_-T[e][0])/(T[e+1][0]-T[e][0]) for e in range(len(T)-1) if T[e][0]<=a_<=T[e+1][0]] or [.86]; w.kugel(P(a_,b_[0]+.012,q),r*(.085-.035*a_)*(1+.3*S(k*5)),mi(hx('#fff6e0'),hx(F[1]),.12),.2,2,10,k)
    m.fertig('hut',1); la.fertig('lam'); st.fertig('stiel',1); w.fertig('warze',1)
def kristall():   # Kristallgruppe mit geschliffenen Kanten. farbe=0..2
    F=[('#4a22c0','#b090ff'),('#0a6ea8','#7ae0ff'),('#b01048','#ff8aac')][int(o.get('farbe',0))]; h=stoff('kr',rau=.12,sss=.12,coat=1,bump=.05,bs=9,fleck=.18,fs=3,glanz=.8); b=h.node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value=.3; h.node_tree.links.new([q for q in h.node_tree.nodes if q.type=='VERTEX_COLOR'][0].outputs[0],b.inputs['Emission Color'])
    m=Netz(h,False); g=Netz(stoff('fels',rau=.85,bump=.6,bs=9)); g.kugel((0,0,-.05),(.85,.7,.22),lambda d,p:mi(hx('#3a3440'),hx('#7a7084'),max(0,d.z)),.35,2.4,26,int(o.get('farbe',0)))
    for i,(a_,l,r,ne) in enumerate([(.4,1.5,.26,.25),(2.0,1.15,.22,.62),(3.3,1.05,.2,.75),(4.5,1.3,.22,.7),(5.6,.95,.18,.85),(1.2,.75,.15,.95),(2.7,.6,.13,1.1)]):
        D=V((C(a_)*S(ne),S(a_)*S(ne),C(ne))); u=D.cross(V((0,0,1))).normalized(); v=D.cross(u).normalized(); B0=V((C(a_)*.18,S(a_)*.18,0)); W=[]
        for t,k_ in((0,.85),(.72,1)): W.append([(B0+D*l*t+(u*C(k/6*TAU+i)+v*S(k/6*TAU+i))*r*k_,t) for k in range(6)])
        sp=B0+D*l+u*r*.18
        for k in range(6):
            q=(k+1)%6; hell=.25+.5*((k*37+i*17)%10)/10; c0,c1=mi(hx(F[0]),hx(F[1]),hell*.35),mi(hx(F[0]),hx(F[1]),hell); A=[m.pt(W[0][k][0],c0),m.pt(W[0][q][0],c0),m.pt(W[1][q][0],c1),m.pt(W[1][k][0],c1)]; m.f.append(tuple(A)); m.f.append((m.pt(W[1][k][0],c1),m.pt(W[1][q][0],c1),m.pt(sp,mi(hx(F[1]),(1,1,1),.35))))
    m.fertig('kr'); g.fertig('fels',1)
def splitter():   # Bruchstück des Bernsteinherzens mit Einschluss. farbe=0 Riesenkraft (Hornkäfer), 1 Flügel, 2 Seide
    import bmesh
    f=int(o.get('farbe',0)); sc.cycles.film_transparent_glass=False; sc.cycles.max_bounces=14; sc.cycles.transmission_bounces=10
    U=[[(-.78,-.62),(-.1,-1.12),(.7,-.86),(1.02,.02),(.6,.72),(.2,1.22),(-.86,.72)],[(-.5,-.95),(.02,-1.35),(.62,-.55),(1.0,.62),(.52,1.4),(-.35,.86),(-.92,.3)],[(-.5,-1.1),(.42,-.92),(.95,-.3),(.72,.52),(-.05,1.32),(-.5,.5),(-1.0,.0)]][f]
    bm=bmesh.new(); r_=random.Random(f+3)
    for x,z in U: bm.verts.new((x,r_.uniform(-.1,.12),z))
    for k,(x,z) in enumerate(U): bm.verts.new((x*.72+r_.uniform(-.05,.05),-.42+r_.uniform(-.05,.07),z*.76+r_.uniform(-.05,.05))); bm.verts.new((x*.6,.42+r_.uniform(-.08,.05),z*.62))
    bmesh.ops.convex_hull(bm,input=bm.verts); bmesh.ops.dissolve_limit(bm,angle_limit=.12,verts=bm.verts,edges=bm.edges); me=bpy.data.meshes.new('sp'); bm.to_mesh(me); g=bpy.data.objects.new('sp',me); sc.collection.objects.link(g)
    q=g.modifiers.new('b','BEVEL'); q.width=.035; q.segments=2
    m=bpy.data.materials.new('harz'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; I=b.inputs; I['Base Color'].default_value=(*hx(['#ffb648','#ffd460','#ffcf78'][f]),1); I['Roughness'].default_value=.04; I['Transmission Weight'].default_value=1; I['IOR'].default_value=1.18; I['Coat Weight'].default_value=1; I['Coat Roughness'].default_value=.03; me.materials.append(m)
    n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.12; t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],I['Normal'])
    k=Netz(None); gl=bpy.data.materials.new('glut'); gl.use_nodes=True; e=gl.node_tree.nodes['Principled BSDF']; vc=gl.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name='c'; gl.node_tree.links.new(vc.outputs[0],e.inputs['Emission Color']); e.inputs['Emission Strength'].default_value=1; e.inputs['Base Color'].default_value=(0,0,0,1); k.m=gl   # Glut hinter dem Einschluss
    X=[p[0]*.8 for p in U]; Y=[p[1]*.8 for p in U]; M=k.pt((0,.2,.0),hx('#ffe9a0')); W=[[k.pt((X[i]*h,.2+.08*h,Y[i]*h),hx(c)) for i in range(7)] for h,c in((.5,'#ffcc48'),(.85,'#f09a1c'),(1.08,['#b04a06','#c07008','#b86414'][f]))]
    for i in range(7): j=(i+1)%7; k.f.append((M,W[0][i],W[0][j])); [k.f.append((W[h][i],W[h+1][i],W[h+1][j],W[h][j])) for h in(0,1)]
    k.fertig('glut')
    if f==0:
        n=Netz(stoff('kaefer',.3,0,.7,bump=.08,fleck=.1)); c=hx('#2a0f06'); y=-.12
        n.kugel((0,y,-.3),(.34,.13,.42),c); n.kugel((0,y,.13),(.29,.13,.2),c); n.kugel((0,y,.34),(.14,.1,.12),c); n.rohr([(0,y,.36),(.01,y-.03,.56),(.0,y-.02,.72)],[.07,.06,.05],c)
        for v in(-1,1):
            n.rohr([(0,y,.68),(v*.09,y,.76),(v*.2,y,.8)],[.05,.04,.015],c); n.rohr([(v*.12,y,.22),(v*.2,y,.42),(v*.12,y,.58)],[.05,.035,.012],c)
            for a,d,h in((.12,.34,.2),(-.18,.06,0),(-.45,-.42,-.3)): n.rohr([(v*.22,y,a),(v*.5,y,a+(d-a)*.4+.06),(v*.62,y,d+h*.4)],[.05,.04,.018],c)
        n.fertig('kaefer',1)
    elif f==1:
        def hell(n_,st): h=stoff(n_,.2,0,.6,bump=0,fleck=.04); b_=h.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Strength'].default_value=st; h.node_tree.links.new([q for q in h.node_tree.nodes if q.type=='VERTEX_COLOR'][0].outputs[0],b_.inputs['Emission Color']); return h
        n=Netz(hell('fl',.55)); ad=Netz(stoff('ad',.4,bump=0)); c=hx('#6a2c08'); y=-.12; Z0=V((-.12,y,-.72))
        for w,l,br in((.42,1.75,.27),(-.38,1.3,.25)):   # zwei Flügel, an einem Gelenk, Spitzen rund
            D=V((S(w),0,C(w))); Q=V((C(w),0,-S(w))); F=lambda q:br*(S(math.pi*min(1,q)**1.35)**.55 if 0<q<1 else .02); P=[Z0+D*l*i/16+V((0,-.02*(w>0),0)) for i in range(17)]; n.blatt(P,F,lambda q,e_:mi(hx('#fffbe6'),hx('#ffe6a0'),q*.7),.04,tuple(Q))
            for e_ in(-1,1): ad.rohr([p_+Q*e_*F(i/16)+V((0,-.03,0)) for i,p_ in enumerate(P)],[.026]*17,c,6)
            for e_,b0 in((-.35,13),(.4,14)): ad.rohr([P[i]+Q*e_*F(i/16)+V((0,-.03,0)) for i in range(b0)],lambda t:.02-.012*t,c,6)
        ad.kugel(Z0+V((0,-.03,-.04)),(.12,.09,.13),c); n.fertig('fl'); ad.fertig('ad')
    else:
        def hell(n_,st): h=stoff(n_,.35,0,.3,bump=0,fleck=.05); b_=h.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Strength'].default_value=st; h.node_tree.links.new([q for q in h.node_tree.nodes if q.type=='VERTEX_COLOR'][0].outputs[0],b_.inputs['Emission Color']); return h
        n=Netz(hell('seide',.4)); y=-.05; K=lambda z:.4*math.sqrt(max(0,1-(z/.62)**2))   # Kokon: Spindel, schräg umwickelt
        n.kugel((0,y,-.08),(.38,.17,.6),hx('#c9a878'))
        for v,m_ in((1,9),(-1,5)):
            for i in range(m_):
                z=-.5+i*1.0/(m_-1); P=[]
                for k_ in range(13): x=-1+k_/6; zz=z+v*.13*x; h_=K(zz); P.append((x*h_,y-.19*math.sqrt(max(0,1-x*x))*(h_/.4)-.02-(.02 if v<0 else 0),zz-.08))
                n.rohr(P,[.036]*13,hx('#fffdf4') if v>0 else hx('#ffeccc'),6)
        for a,l in((.7,1.0),(1.75,1.1),(2.7,.8),(3.7,.9),(5.3,.95)): n.rohr([(C(a)*.28,y,S(a)*.5-.08),(C(a)*l*.55,y+.04,S(a)*l*.72-.04),(C(a)*l*.82,y,S(a)*l*.98)],[.03,.018,.014],hx('#fffaf0'),6)
        n.fertig('seide')
exec(open(__file__.replace('modelle.py','welt.py')).read())
exec(open(__file__.replace('modelle.py','koenigin.py')).read()) if N.startswith('k_') or N=='larve' else globals()[N]()
if LIEGT:   # Körper sinkt auf den Boden, Kopf neigt sich
    e=bpy.data.objects.new('sinkt',None); sc.collection.objects.link(e)
    for b in [b for b in sc.objects if b.parent is None and b is not e and b.type=='MESH' and b.name.split('.')[0] not in('boden','schatten')]: b.parent=e
    e.matrix_world=Matrix.Translation((0,0,-LIEGT))
if SN and N in('tanne','stumpf','stein'): schneedecke()
if 'rand' in o:
    for b_ in list(sc.objects):
        if b_.type=='MESH' and b_.name.split('.')[0] not in('erde','gang','gras','moos'): kontur(b_,float(o['rand']))
if 'koen' in o:   # Stil der Königin: glatte Flächen, weiches Licht
    for m_ in bpy.data.materials:
        if not m_.node_tree: continue
        for k_ in m_.node_tree.nodes:
            if k_.type=='BUMP': k_.inputs['Strength'].default_value*=.12
            if k_.type=='BSDF_PRINCIPLED': k_.inputs['Roughness'].default_value=min(.5,k_.inputs['Roughness'].default_value)
# ---- Bild
bpy.context.view_layer.update(); M=[b for b in sc.objects if b.type=='MESH']; dg=bpy.context.evaluated_depsgraph_get(); P=[m.matrix_world@V(c) for m in M for c in m.bound_box]; a=[min(p[i] for p in P) for i in range(3)]; b=[max(p[i] for p in P) for i in range(3)]
if o.get('schatten','1')=='1': bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.is_shadow_catcher=True
def sonne(rx,rz,st,c,w): l=bpy.data.lights.new('s','SUN'); l.energy=st; l.color=c; l.angle=math.radians(w); q=bpy.data.objects.new('s',l); q.rotation_euler=(math.radians(rx),0,math.radians(rz)); sc.collection.objects.link(q)
if o.get('licht')=='oben': sonne(42,-145,4.4,(1,.92,.78),5); sonne(12,0,.8,(.8,.88,1),60)   # Sprites von oben: Schatten unten rechts wie im Atlas
else: sonne(50,-40,4.6,(1,.88,.68),4); sonne(66,140,2.4,(1,.78,.5),10); sonne(70,30,.7,(.6,.75,1),30)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=((1,.8,.5,1) if N=='splitter' else (.55,.7,1,1)); w.node_tree.nodes['Background'].inputs[1].default_value=(.3 if N.startswith('k_') else .5)
c=bpy.data.cameras.new('k'); c.type='ORTHO'; k=bpy.data.objects.new('k',c); sc.collection.objects.link(k); sc.camera=k; n=math.radians(float(o.get('neig',9))); B=max(b[0]-a[0],b[2]-a[2]+.1)*1.16; c.ortho_scale=B; m=V(((a[0]+b[0])/2,0,(a[2]+b[2])/2)); k.location=m+V((0,-30*C(n),30*S(n))); k.rotation_euler=(math.pi/2-n,0,0); c.clip_end=200
if 'rahmen' in o: X,Z,B=[float(v) for v in o['rahmen'].split(',')]; c.ortho_scale=B; k.location=V((X,0,Z))+V((0,-30*C(n),30*S(n)))
if 'kam' in o:   # Heldenbild: echte Perspektive von unten. kam=x,y,z,Ziel x,y,z,Brennweite; saum=Farbe des Gegenlichts
    q=[float(v) for v in o['kam'].split(',')]; c.type='PERSP'; c.lens=q[6]; k.location=q[:3]; k.rotation_euler=(V(q[3:6])-V(q[:3])).to_track_quat('-Z','Y').to_euler()
if 'saum' in o:
    for x_,st in((-4.5,900),(4.5,700)): l=bpy.data.lights.new('sa','AREA'); l.energy=st; l.color=hx('#'+o['saum']); l.size=2.5; q=bpy.data.objects.new('sa',l); q.location=(x_,4.5,4.2); q.rotation_euler=(V((0,0,1.4))-q.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(q)
r=sc.render; r.engine='CYCLES'; r.film_transparent=True; r.resolution_x=PX; r.resolution_y=int(o.get('hoch',PX)); r.image_settings.color_mode='RGBA'; r.filepath=O; r.threads_mode='FIXED'; r.threads=int(o.get('kerne',1)); sc.cycles.samples=int(o.get('proben',48)); sc.cycles.use_denoising=True; sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast' if N.startswith('k_') else 'None'; bpy.ops.render.render(write_still=True)
