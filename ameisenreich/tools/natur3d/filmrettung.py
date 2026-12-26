# Film 2, Ameise: der Kampf nach der Teamwahl. Karmina verliert drei Beine und einen Fühler, Lavinia rammt Nyxara weg, Karmina flüchtet
# Filmszene: Zweikampf Karmina gegen Nyxara, jedes Bild gerechnet.  <blender-python> filmduell.py <Ordner> [von=0 bis=9999 schritt=1 proben=12 breite=960 kerne=4]
import sys,os
OPT=dict(a.split('=') for a in sys.argv[2:]); AUS=sys.argv[1]; os.makedirs(AUS,exist_ok=True)
__file__=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gelenk.py'); exec(open(__file__).read())
FPS=int(OPT.get('fps',24)); t0=time.time(); KA=figur('k_karmina'); [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',1.3) for m in bpy.data.materials if m.name.startswith('saumglut')]; NY=figur('k_nyxara'); HEER=[]
# ---------- Der Kampf wandert: RAHMEN verschiebt und dreht das Paar über das Feld (bis 3.1 unverändert, dort setzt die Teamwahl an). Treffer bleiben dabei gleich
RX=[(0,0),(3.1,0),(3.6,-1.0),(4.4,-1.8),(5.0,-1.6),(5.8,-.6),(6.6,.5),(8.1,1.0),(14.2,1.0)]
RY=[(0,0),(3.1,0),(3.6,.4),(4.4,.3),(5.0,.0),(5.6,-.4),(6.6,-.6),(14.2,-.5)]
RW=[(0,0),(3.1,0),(3.95,.45),(4.4,.72),(4.9,.95),(5.5,1.5),(6.15,2.0),(6.7,2.35),(8.1,2.5),(9.5,2.75),(14.2,3.0)]
DX=[(0,0),(8.12,0),(8.5,1.4),(8.9,2.5),(9.5,2.2),(10.4,1.2),(11.2,2.0),(12.4,1.0),(13.4,2.2),(14.2,2.6)]; DY=[(0,0),(8.12,0),(8.8,.8),(9.6,1.0),(10.6,2.2),(11.4,1.2),(12.4,.6),(13.4,1.6),(14.2,1.8)]   # Lavinia und Nyxara treiben sich nach dem Rammstoß weiter
def rahmen(t,duell=False):
    M=T_((bahn(RX,t),bahn(RY,t),0))@Rz(bahn(RW,t)); return M@T_((bahn(DX,t),bahn(DY,t),0)) if duell else M
def aufs_feld(d,t,duell=False):
    M=rahmen(t,duell); q=M@V((d['x'],d['y'],0)); d['x'],d['y']=q.x,q.y; d['gier']+=bahn(RW,t); d['hand']={k:(tuple(M@V(p_)),w_) for k,(p_,w_) in d['hand'].items()}; return d
def zw_(t,*L): return 1 if any(a<=t<b for a,b in L) else 0
def bogen_(t,a,b,h): u=(t-a)/(b-a); return 4*h*u*(1-u) if 0<u<1 else 0
def dreher(t,a,b,w): u=max(0,min(1,(t-a)/(b-a))); u=u*u*(3-2*u); return w*u if u<1 else 0
# ---------- Regie (Sekunden der Handlung)
SCHNITT=4.62; FUEHL=4.80; BEIN2=5.55; BEIN3=6.15; FALL=6.62; RAMM=8.10; P=math.pi
def regie_k(t): d=regie_k0(t); d['rutsch']=zw_(t,(3.14,3.62),(5.62,5.90),(6.28,6.95)); return aufs_feld(d,t)
def regie_k0(t):
    x=bahn([(0,-4.7),(1.0,-4.25),(1.9,-3.85),(2.2,-4.05),(2.5,-3.3),(2.85,-1.95),(3.12,-1.42),(3.5,-1.18),(4.1,-.95),(4.5,-1.0),(4.75,-1.3),(5.1,-2.3),(5.55,-2.6),(5.8,-2.85),(6.15,-2.9),(6.62,-3.3),(8.2,-3.35),(9.3,-3.4),(10.0,-3.6),(10.6,-3.9),(11.4,-4.6),(12.1,-5.2),(12.9,-6.2),(14.2,-7.6)],t)
    y=bahn([(0,.35),(1.2,.1),(2.2,0),(3.2,0),(4.5,.0),(5.3,.05),(6.6,-.15),(9.3,-.3),(10.6,-.9),(14.2,-1.6)],t)
    nick=bahn([(0,.0),(.5,.04),(.95,.20),(1.5,.16),(1.95,-.02),(2.2,-.13),(2.6,.02),(2.95,.34),(3.2,.46),(3.6,.38),(4.1,.5),(4.5,.46),(4.75,.62),(5.1,.30),(5.55,.12),(5.75,.42),(6.15,.30),(6.40,.22),(6.62,-.06),(6.8,.03),(8.6,.05),(9.4,.10),(10.1,.12),(11,.2),(11.6,.06),(12.3,.2),(13,.08),(14.2,.16)],t)
    roll=bahn([(0,0),(3.1,0),(3.5,.06),(4.0,-.07),(4.5,0),(4.8,.16),(5.3,.14),(5.55,-.02),(5.8,.10),(6.15,.12),(6.40,.30),(6.62,.60),(6.8,.52),(8.6,.56),(9.4,.48),(10.2,.18),(11,.26),(11.6,.12),(12.3,.27),(13,.14),(14.2,.22)],t)
    z=bahn([(0,0),(1.95,0),(2.2,-.17),(2.5,.0),(2.85,.16),(3.15,.12),(3.6,.02),(4.5,.08),(4.85,.22),(5.15,.10),(5.55,.04),(5.8,-.14),(6.15,-.06),(6.62,-.52),(6.8,-.42),(8.6,-.48),(9.4,-.42),(10.2,-.14),(11,-.26),(11.6,-.12),(12.3,-.27),(13,-.14),(14.2,-.24)],t)
    kopf=(bahn([(0,-.05),(.55,-.18),(.95,.30),(1.55,.25),(1.95,-.12),(2.6,-.05),(3.05,.15),(3.3,-.25),(3.7,-.05),(4.1,-.22),(4.5,.1),(4.75,.55),(5.2,.2),(5.5,-.2),(5.7,.5),(6.1,.0),(6.62,-.30),(7.0,-.18),(7.6,.28),(8.2,.34),(9.0,.12),(9.8,-.05),(11,.12),(12,-.1),(14.2,.1)],t),bahn([(0,.12),(.9,-.1),(1.9,0),(3.15,.0),(3.4,.20),(3.65,-.22),(3.9,.18),(4.2,-.12),(4.55,.05),(4.8,.45),(5.3,.1),(5.6,-.35),(6.0,.1),(6.3,.4),(7.2,.1),(8.4,-.1),(9.2,-.35),(10.2,-.1),(11.4,.15),(12.6,-.12),(14.2,.1)],t))
    kief=bahn([(0,.25),(.5,.15),(.85,1.0),(1.55,.9),(1.9,.35),(2.4,.6),(3.0,1.05),(3.14,.95),(3.24,.12),(3.6,.25),(4.1,.1),(4.6,.35),(4.8,1.1),(5.3,.6),(5.6,1.1),(6.0,.5),(6.2,1.1),(6.7,.9),(7.6,.35),(8.2,.8),(9.2,.3),(11,.6),(12,.3),(14.2,.5)],t)
    leib=(bahn([(0,.05),(1.0,-.12),(2.2,.16),(2.9,-.18),(3.4,-.28),(4.4,-.2),(4.8,-.42),(5.4,-.1),(6.1,-.2),(6.62,.12),(9.3,.1),(11,-.06),(14.2,.05)],t),bahn([(0,.1),(1.2,-.12),(2.4,.08),(3.4,-.12),(4.3,.12),(4.9,-.3),(5.6,.16),(6.6,-.1),(9.4,.0),(10.4,.2),(11.6,-.15),(13,.12),(14.2,0)],t))
    w=bahn([(0,0),(2.62,0),(2.9,1),(4.95,1),(5.3,0),(14.2,0)],t); X=lambda dx,dy,dz:(x+dx,y+dy,dz); R_=S(t*7)*.06
    hand={'0r':(X(*bahn([(2.6,(1.4,-.8,.4)),(2.95,(1.75,-1.0,2.35)),(3.2,(2.05,-.75,1.85)),(3.6,(1.95,-.85,2.05+R_)),(4.1,(2.05,-.7,1.75)),(4.4,(2.25,-.95,2.35)),(4.64,(2.45,-1.0,2.3)),(4.9,(1.3,-1.1,2.5)),(5.3,(1.4,-.8,.2))],t)),w),
          '0l':(X(*bahn([(2.6,(1.4,.8,.4)),(3.0,(1.7,1.0,2.15)),(3.2,(2.0,.85,1.6)),(3.7,(1.95,.75,1.95-R_)),(4.2,(2.05,.9,1.6)),(4.6,(1.7,1.0,2.4)),(5.0,(1.6,1.0,1.6)),(5.3,(1.5,.8,.1))],t)),w)}
    if t<1.9 and t>.5: q=bahn([(.5,0),(.85,1),(1.35,1),(1.7,0)],t); hand={'0r':((x+1.5,y-1.05,1.0+.12*S(t*11)),q)}
    return dict(x=x,y=y,z=z,nick=nick,roll=roll,gier=bahn([(0,-.10),(1.2,.05),(2.4,0),(4.5,0),(5.0,.10),(5.6,-.08),(6.6,.05),(9.3,-.1),(10.2,-1.0),(11.0,-2.2),(11.8,-2.75),(14.2,-2.95)],t),kopf=kopf,kief=kief,leib=leib,hand=hand,fuhl=bahn([(0,0),(.9,.25),(1.9,-.25),(2.6,-.45),(3.2,.1),(4.6,0),(5.0,.4),(5.6,-.4),(6.7,-.6),(8.2,-.2),(9.4,-.45),(14.2,-.35)],t),luft=1 if 2.72<t<3.02 else 0)
ZIEL={'0l':[(4.62,(2.35,.85,1.9))],'0r':[(4.80,(2.45,-.35,2.75))]}   # Wege der Klingen, unten aus Karminas echter Haltung gerechnet
Z2={'0l':[(6.15,(2,.8,1.2))],'0r':[(5.55,(2,-.8,1.2))]}
NXB=[(0,5.2),(1.1,4.7),(2.0,4.1),(2.45,4.15),(2.75,3.3),(3.05,2.12),(3.3,2.02),(3.7,2.25),(4.1,2.42),(4.42,2.38),(4.60,1.86),(4.80,.36),(5.0,.42),(5.25,.65),(5.55,.22),(5.8,.38),(6.15,-.30),(6.5,.22),(7.0,.70),(7.6,.62),(7.92,.30),(8.10,.15),(8.22,.75),(8.5,2.2),(8.8,2.75),(9.3,2.9),(9.55,3.2),(9.95,2.45),(10.3,2.6),(10.62,2.5),(10.95,4.3),(11.3,4.7),(11.75,4.0),(12.1,2.55),(12.5,2.2),(13.0,2.4),(13.3,2.5),(13.75,3.5),(14.2,3.6)]
NYB=[(0,-.1),(1.5,.0),(4.4,.0),(4.62,.05),(4.80,-.28),(5.1,-.1),(5.55,.2),(6.15,-.2),(6.8,0),(8.1,0),(8.5,.3),(10.6,.3),(10.95,1.7),(11.4,1.9),(12.1,.35),(14.2,.35)]
# Lavinia: rauscht vorbei, kommt im Sturzflug zurück, steht dann in der Luft und sticht
LX=[(0,(-3.5,3.0,6.4)),(2.2,(-3.2,2.6,5.8)),(3.0,(-.15,1.25,3.45)),(3.25,(.35,1.0,3.35)),(3.7,(3.2,.4,4.6)),(4.2,(7.5,-.5,7.6)),(6.0,(-9.5,1.0,8.0)),(7.3,(-8.0,.8,6.4)),(7.8,(-4.9,.4,4.3)),(8.10,(-2.35,.15,3.12)),(8.3,(-1.9,.1,3.0)),(8.7,(-1.5,.3,3.55)),(9.1,(-.75,.3,3.25)),(9.5,(-1.6,.6,4.1)),(9.95,(-.6,.3,3.95)),(10.12,(-1.9,.5,4.3)),(10.45,(-2.6,.9,5.2)),(10.72,(-.6,.6,4.1)),(10.95,(.3,.3,2.0)),(11.10,(.32,.3,2.05)),(11.55,(-1.0,.8,3.6)),(12.1,(-.6,.3,3.25)),(12.35,(-2.4,1.0,3.3)),(12.7,(-2.9,.8,3.9)),(13.3,(-.6,.3,3.2)),(14.2,(-.9,.3,3.4))]
LSTICH=[9.1,9.95,10.95,12.1,13.3]; WEHR=[9.1,9.95,12.1,13.3]; BODEN=10.95; LMIT=V((0,0,1.2)); LTAILLE=V((-.36,0,1.2)); LSPITZE=LTAILLE+Matrix.Rotation(-1.0,3,'Y')@V((-3.05,0,0)); LMASS=.86
def lage_l(t): B_,H_=lage_l0(t); M=rahmen(t,True); return M@B_,M@H_
def lanze0(t): return lage_l0(t)[1]@LSPITZE
def lage_l0(t):
    p=bahn(LX,t); v=(bahn(LX,t+.03)-bahn(LX,t-.03))/.06; still=bahn([(0,0),(8.3,0),(8.7,1),(14.2,1)],t); p=p+V((.05*S(t*3.1),.06*S(t*2.3),.09*S(t*4.2)))*(.4+.6*still)
    gier=bahn([(0,-.2),(2.4,-.5),(3.0,-1.28),(3.25,-1.05),(3.7,-.1),(6,0),(14.2,.0)],t); nick=max(-.5,min(.5,v.z*.05))*(1-still)+bahn([(0,0),(7.6,-.1),(8.05,.30),(8.3,.22),(14.2,.16)],t)-max(-.35,min(.35,v.x*.05))*still
    beuge=bahn([(0,.1),(3.0,.25),(3.7,-.3),(7.4,-.25),(7.85,.55),(8.08,1.30),(8.25,1.38),(8.7,.45)]+[z for q in LSTICH for z in((q-.16,.55),(q,1.36),(q+.10,1.40),(q+.42,.5))],t)
    M=T_(p)@Rz(gier)@Ry(-nick)@Rx(.12*S(t*2.7)-max(-.3,min(.3,v.y*.08))+dreher(t,12.12,12.62,TAU))@Matrix.Scale(LMASS,4)@T_(-LMIT); return M,M@um(LTAILLE,Ry(-beuge))
def lanze(t): return lage_l(t)[1]@LSPITZE
for _ in range(9):   # der Stich in den Boden trifft wirklich den Boden
    q_=lanze0(BODEN); i_=[k for k,(a,_) in enumerate(LX) if a in(10.95,11.10)]
    for k in i_: a,o_=LX[k]; LX[k]=(a,(o_[0]+(1.75-q_.x),o_[1]+(-.1-q_.y),o_[2]+(-.12-q_.z)))
def regie_n(t):
    d=regie_n0(t); d['z']+=bogen_(t,9.55,10.30,1.15)+bogen_(t,12.85,13.05,.3)-.35*zw_(t,(10.72,11.0)); d['luft']=max(d['luft'],zw_(t,(9.55,10.30))) if not 8.14<t<8.72 else 0; d['wurf']=zw_(t,(8.12,8.66)); d['rolle']=dreher(t,8.12,8.68,-TAU); d['rutsch']=zw_(t,(8.68,9.0),(10.32,10.55),(10.98,11.3),(13.32,13.9)); d['z']+=bogen_(t,8.10,8.70,1.0); return aufs_feld(d,t,True)
def regie_n0(t):
    x=bahn(NXB,t); y=bahn(NYB,t)
    nick=bahn([(0,.02),(.9,.05),(1.7,.16),(2.1,.05),(2.45,-.12),(2.7,.10),(3.0,.36),(3.2,.22),(3.7,.34),(4.1,.26),(4.38,.48),(4.62,.05),(4.85,.12),(5.25,.30),(5.55,.0),(5.85,.30),(6.15,-.02),(6.6,.15),(7.1,.50),(7.7,.62),(8.02,.10),(8.10,.05),(8.25,.55),(8.6,.10),(9.0,.34),(9.5,.2),(9.95,.36),(10.5,.18),(10.95,.38),(11.6,.2),(12.1,.38),(12.8,.2),(13.3,.36),(14.2,.25)],t)
    z=bahn([(0,.05),(1.7,.12),(2.45,-.24),(2.72,.18),(2.9,.42),(3.1,.10),(3.6,.0),(4.38,.22),(4.62,-.10),(5.0,.02),(5.25,.16),(5.55,-.14),(5.85,.14),(6.15,-.18),(6.7,.1),(7.2,.38),(7.7,.46),(8.05,.0),(8.2,.12),(8.4,.30),(8.65,-.28),(9.1,.12),(9.95,.10),(10.5,-.05),(10.95,.12),(12.1,.12),(13.3,.12),(14.2,0)],t)
    kief=bahn([(0,.1),(1.2,.2),(1.7,.9),(2.3,.4),(2.9,1.1),(3.2,.2),(3.6,.8),(4.0,.3),(4.4,1.0),(4.7,.2),(5.4,.8),(5.7,.2),(6.05,.9),(6.4,.3),(7.4,1.0),(8.0,1.1),(8.2,.6),(9.0,.9),(9.4,.3),(10.8,1.0),(11.4,.3),(12,.9),(14.2,.4)],t)
    leib=(bahn([(0,.05),(1.7,.14),(2.45,-.12),(2.9,.24),(3.3,-.06),(4.38,.2),(4.65,-.16),(5.3,.1),(5.6,-.1),(6.1,.08),(7.4,.26),(8.1,-.1),(8.3,.3),(8.7,-.15),(9.5,.12),(14.2,.1)],t),bahn([(0,.08),(1.3,-.08),(3.1,.06),(3.8,-.1),(4.5,.12),(5.4,-.05),(8.1,.03),(8.35,.3),(9,-.05),(14.2,.05)],t))
    B=lambda dx,dy,dz:(x-dx,y-dy,dz); w=bahn([(0,0),(1.0,0),(1.45,1),(2.2,1),(14.2,1)],t); s1=S(t*2.2)*.08
    # Klingen wehren die Lanze ab: zum Stich gehen beide an ihre Spitze
    def wehr(q,sg): p=lanze0(q); xn,yn=bahn(NXB,q),bahn(NYB,q); return (xn-p.x+.05,yn-p.y+sg*.12,p.z+.10)
    AB=lambda sg:[(8.3,(1.2,sg*1.1,3.2)),(8.65,(1.9,sg*1.2,.9))]+[z for q in WEHR for z in((q-.22,(1.45,sg*.95,3.3)),(q,wehr(q,sg)),(q+.16,(1.9,sg*.8,2.4 if sg>0 else 3.1)))]
    l=B(*bahn([(1.0,(1.8,1.05,.2)),(1.5,(1.7,1.2,3.0)),(1.9,(1.95,1.05,2.75+s1)),(2.45,(1.35,1.15,2.5)),(2.85,(1.6,1.0,3.6)),(3.08,(2.25,.8,2.1)),(3.4,(2.05,.85,2.35)),(3.7,(2.15,.75,2.0)),(4.05,(2.0,.8,2.5)),(4.38,(.75,1.0,3.95)),(4.50,(1.25,.95,3.75)),*ZIEL['0l'],(4.9,(1.5,.9,.7)),(5.4,(1.5,1.0,2.2)),(5.95,(1.0,1.0,3.5)),*Z2['0l'],(6.5,(1.7,.9,.8)),(7.0,(1.2,1.05,3.3)),(7.7,(.95,1.0,4.0+s1)),(8.02,(1.7,.8,3.0)),*AB(1)],t))
    r=B(*bahn([(1.0,(1.8,-1.05,.2)),(1.6,(1.9,-1.1,2.6)),(2.0,(1.7,-1.1,2.95-s1)),(2.45,(1.4,-1.1,2.3)),(2.9,(1.7,-1.0,3.4)),(3.12,(2.3,-.75,2.3)),(3.5,(2.0,-.85,2.0)),(4.0,(2.15,-.75,2.4)),(4.5,(1.6,-1.0,3.3)),(4.66,(1.3,-1.0,3.7)),*ZIEL['0r'],(5.0,(1.7,.5,1.3)),(5.30,(1.0,-.7,3.6)),*Z2['0r'],(5.85,(1.7,-.8,.9)),(6.5,(1.8,-1.0,2.2)),(7.1,(1.2,-1.0,3.5)),(7.7,(.95,-.95,4.1-s1)),(8.02,(1.8,-.7,3.1)),*AB(-1)],t))
    return dict(x=x,y=y,z=z,nick=nick,roll=bahn([(0,0),(3.1,0),(3.6,-.05),(4.38,.10),(4.65,-.12),(5.3,0),(8.08,0),(8.3,.28),(8.8,-.08),(9.3,0),(14.2,0)],t),gier=P+bahn([(0,.08),(1.5,-.05),(3.0,0),(4.38,.16),(4.65,-.18),(5.2,0),(5.5,-.16),(5.9,.14),(6.2,-.12),(6.8,0),(8.08,0),(8.4,.3),(9.0,.05),(14.2,.05)],t),kopf=(0,0),kief=kief,leib=leib,hand={'0l':(l,w),'0r':(r,w)},luft=1 if 2.62<t<3.0 or 8.18<t<8.5 else 0)
# ---------- Einstellungen: Dauer im Film, Handlung (Filmzeit -> Handlungszeit), Kamera (Filmzeit, Ort, Ziel, Brennweite)
EIN=[   # r: Schräglage der Kamera
 dict(d=1.7,t=[(0,3.04),(.35,3.08),(.6,3.14),(1.7,3.95)],r=[(0,0),(.4,0),(1.7,.09)],k=[(0,(.1,-10.6,1.15),(.1,0,2.3),32),(.35,(.1,-10.5,1.12),(.1,0,2.3),32),(1.1,(1.0,-7.6,.8),(.35,0,2.15),29),(1.7,(1.7,-6.3,.65),(.5,0,2.15),27)]),
 dict(d=1.1,t=[(0,3.95),(1.1,4.42)],r=[(0,-.10),(1.1,-.20)],k=[(0,(-2.9,-5.4,.55),(.9,0,2.1),24),(1.1,(-1.9,-5.2,.35),(1.4,0,2.7),23)]),
 dict(d=3.1,t='schnitt',r=[(0,-.06),(.54,-.03),(.95,.10),(1.6,.02),(2.1,-.08),(3.1,0)],k=[(0,(-1.6,-7.8,1.0),(.25,-.2,2.25),30),(.54,(-1.5,-7.3,.9),(.1,-.2,2.2),30),(.95,(1.7,-7.0,.75),(-.05,-.3,2.2),30),(1.5,(2.0,-7.3,.8),(-.1,-.3,2.35),30),(1.95,(-.9,-7.6,.7),(-.3,-.3,2.3),30),(3.1,(-2.0,-7.7,.7),(-.9,-.3,2.0),30)]),
 dict(d=2.7,t='beine',r=[(0,.07),(.5,.03),(1.2,-.07),(1.6,-.04),(2.7,-.12)],k=[(0,(-.2,-7.8,.4),(-1.0,0,1.9),29),(.5,(-.9,-7.4,.42),(-1.2,0,1.75),29),(1.2,(-3.4,-7.3,.6),(-1.5,0,1.7),29),(1.6,(-3.9,-7.0,.65),(-1.7,0,1.6),29),(2.7,(-4.4,-7.0,1.3),(-2.3,0,1.35),28)]),
 dict(d=2.0,t=[(0,6.50),(.4,6.80),(2.0,7.80)],r=[(0,-.12),(.4,.16),(1.0,.10),(2.0,-.05)],k=[(0,(-4.6,-7.2,1.7),(-2.5,0,1.6),28),(.4,(-4.6,-7.0,1.1),(-2.2,0,1.2),28),(1.0,(-4.7,-6.7,.9),(-1.6,0,1.6),26),(2.0,(-4.6,-6.3,.75),(-.9,0,2.3),24)]),
 dict(d=2.4,t=[(0,7.66),(.55,RAMM-.02),(.85,RAMM+.02),(1.6,8.30),(2.4,8.85)],r=[(0,.24),(.55,.10),(.85,-.06),(2.4,0)],k=[(0,(-10.8,-6.4,5.6),(-3.4,0,3.5),24),(.55,(-7.4,-8.0,3.2),(-1.4,0,2.85),25),(.85,(-5.2,-9.0,2.0),(-.8,0,2.8),26),(1.6,(-1.4,-10.0,1.1),(-.2,0,2.7),27),(2.4,(.2,-10.2,.9),(.2,0,2.7),27)]),
 dict(d=3.0,t=[(0,8.85),(3.0,11.1)],r=[(0,.05),(1.5,-.05),(3.0,.04)],k=[(0,(.8,-8.8,.7),(-.3,0,2.75),24),(1.5,(-3.6,-9.0,.6),(-.9,0,2.65),24),(3.0,(-7.2,-8.0,.6),(-1.5,-.2,2.6),24)]),
 dict(d=3.2,t=[(0,11.1),(3.2,14.0)],r=[(0,-.05),(.9,.06),(1.8,-.05),(2.6,.06),(3.2,0)],k=[(0,(-8.6,-7.2,.6),(-3.5,-.4,2.25),24),(1.6,(-10.2,-7.0,.5),(-4.6,-.7,2.1),24),(3.2,(-12.6,-6.6,.45),(-6.4,-1.0,1.9),24)])]
# ---------- Lavinia bekommt Gelenke
vor_=set(sc.objects); bein,klinge_,fuehler=_bein,klinge,_fuehler; _fen=fenster; FLG=[]
def fenster(h,*a):
    v_=set(sc.objects); _fen(h,*a); FLG.append((1 if h[1]>0 else -1,V(h),[o for o in sc.objects if o not in v_]))
FLUG=False; k_lavinia(); fenster=_fen; LKN={}
for k in('B','H','FLl','FLr'): e_=bpy.data.objects.new('lav_'+k,None); sc.collection.objects.link(e_); e_.rotation_mode='QUATERNION'; LKN[k]=e_
flo={o:k for e,h,L in FLG for o in L for k in('FLl' if e>0 else 'FLr',)}
for o in [o for o in sc.objects if o not in vor_ and o not in LKN.values() and o.parent is None]:
    n_=o.name.split('.')[0]; k=flo.get(o) or ('H' if n_ in('platten','honig','lanze','hinten','haut','leib') else 'B'); o.parent=LKN[k]
print('LAVINIA',sorted({(o.name.split('.')[0],o.parent.name) for o in sc.objects if o.parent in LKN.values()}),flush=True)
def knochen_l(t):
    B_,H_=lage_l(t); X={'B':B_,'H':H_}
    for e,k in((1,'FLl'),(-1,'FLr')): X[k]=B_@um(V((0,e*.27,1.56)),Rx(e*(.12+.55*S(t*TAU*10.5)))@Rz(-e*.18*S(t*TAU*10.5+1.2)))
    return X
# ---------- Handlung vorrechnen: 120 Schritte je Sekunde
DT=1/120; NSIM=int(14/DT)+2; V0=Laeufer(KA,regie_k); WO={}
for i in range(int(6.4/DT)): X0=V0.schritt(i*DT,DT); WO[i]=(X0['T0r']@KA['bein']['0r']['g'],X0['A1r']@KA['fu']['r'][1],X0['T0l']@KA['bein']['0l']['g'],X0['T1r']@KA['bein']['1r']['g'])
def zielweg(teil,t,vor,durch,nach,ny=.05):   # Klinge kommt von oben, geht durch den Punkt und schwingt aus. Angaben als Abstand zum Treffpunkt
    L=[]
    for dt,o in((-.05,vor),(0,durch),(.06,nach)): p=rahmen(t+dt).inverted()@WO[int((t+dt)/DT)][teil]+V(o); xn=bahn(NXB,t+dt); L.append((t+dt,(xn-p.x,ny-p.y,p.z)))
    return L
ZIEL['0l']=zielweg(0,SCHNITT,(.22,-.03,1.0),(-.30,.0,-.02),(.15,.05,-1.15)); ZIEL['0r']=zielweg(1,FUEHL,(.35,.75,.45),(-.13,-.12,.08),(.1,-.9,-.75),-.28)
Z2['0r']=zielweg(2,BEIN2,(.45,.05,1.1),(-.30,.03,-.05),(-.1,-.1,-.8),bahn(NYB,BEIN2)); Z2['0l']=zielweg(3,BEIN3,(.45,-.05,1.1),(-.30,-.03,-.05),(-.1,.1,-.8),bahn(NYB,BEIN3))
LK,LN=Laeufer(KA,regie_k),Laeufer(NY,regie_n); ALT={}; KNAPP={'bein':(9,0),'fuhl':(9,0),'b2':(9,0),'b3':(9,0)}; ALT2={}
def abstand(p,a,b): u=max(0,min(1,(p-a).dot(b-a)/(b-a).length_squared)); return (p-a-(b-a)*u).length
def klinge(X,k): b=NY['bein'][k]; return X['S'+k]@b['g'],X['S'+k]@b['f']
LAGER=[]; RS=random.Random(5); TEILCH=[]
def funken(t,p,n,v,art,streu=1.0,leben=(.35,.9),gr=(.012,.03)):
    for _ in range(n): d=V((RS.gauss(0,1),RS.gauss(0,1),RS.gauss(.35,1))).normalized()*RS.uniform(.3,1)*streu; TEILCH.append(dict(t=t,p=V(p),v=V(v)+d,l=RS.uniform(*leben),g=RS.uniform(*gr),a=art))
RZ=random.Random(77); TREFF={}   # eigener Würfel, damit Boden und Bäume in allen Einstellungen gleich bleiben
def spritz(t,p,n,v,art,streu,leben,gr):
    for _ in range(n): d=V((RZ.gauss(0,1),RZ.gauss(0,1),RZ.gauss(.35,1))).normalized()*RZ.uniform(.3,1)*streu; TEILCH.append(dict(t=t,p=V(p),v=V(v)+d,l=RZ.uniform(*leben),g=RZ.uniform(*gr),a=art))
def brocken(t,p,n,v,streu,gr,a='brocken'):   # Erdklumpen und Holz: fliegen, fallen, bleiben liegen
    for _ in range(n): w=RZ.uniform(0,TAU); q=RZ.uniform(.3,1)*streu; TEILCH.append(dict(t=t+RZ.uniform(0,.03),p=V(p)+V((C(w)*.2,S(w)*.2,0)),v=V(v)+V((C(w)*q,S(w)*q,RZ.uniform(.5,1.3)*streu)),l=99,g=RZ.uniform(*gr),a=a,ph=RZ.uniform(0,9)))
STERNE=[]
def mehr(t,p,k):   # Wucht: Funkenstoß in alle Richtungen, Splitter, Staubwelle am Boden, Einschlagstern
    spritz(t,p,int(70*k),(0,-.4,.6),'funke',7.5*k**.5,(.18,.5),(.008,.02)); spritz(t,p,int(34*k),(0,-.6,1.2),'glut',4.6,(.4,1.1),(.012,.038)); STERNE.append((t,V(p),k))
    for a in range(int(60*k)): w=RZ.uniform(0,TAU); q=RZ.uniform(2.2,4.2)*k**.5; TEILCH.append(dict(t=t+.01,p=V((p.x+C(w)*.4,p.y+S(w)*.4,.05)),v=V((C(w)*q,S(w)*q,RZ.uniform(.3,1.3))),l=RZ.uniform(.4,.85),g=RZ.uniform(.015,.06),a='erde'))
def regie_s(n,x0,y0,g,gegen):   # Soldaten im Hintergrund: stürmen, beißen, weichen
    r=random.Random(n); ph=r.uniform(0,6); tk=r.uniform(.9,1.3)
    def f(t):
        q=(t+ph)*tk; stoss=max(0,S(q*2.6))**3; x=x0+C(g)*(.55*stoss+.35*S(q*.9))+.1*S(q*1.7); return dict(x=x,y=y0+.22*S(q*.7),gier=g+.25*S(q*1.1),nick=.10+.34*stoss+.05*S(q*4),z=.05+.12*stoss,kopf=(.3*stoss-.1,.35*S(q*2.1)),kief=.5+.5*S(q*5.2),leib=(-.2*stoss,.12*S(q*1.9)),hand={'0r':((x+C(g)*1.5,y0-.7,1.0+.9*max(0,S(q*2.6-.6))),min(1,2*max(0,S(q*2.6-.3)))),'0l':((x+C(g)*1.5,y0+.7,1.0+.9*max(0,S(q*2.6-1.2))),min(1,2*max(0,S(q*2.6-.9))))})
    return f
for i,(art,x0,y0,g) in enumerate([('k_ameise',-4.4,6.6,.1),('k_spinne',-.7,7.0,P-.1),('k_ameise',2.9,8.2,-.2),('k_spinne',7.0,7.8,P+.2),('k_ameise',-9.6,8.4,.2),('k_spinne',-6.0,9.0,P)]):
    F=figur(art,True); HEER.append((F,Laeufer(F,regie_s(i,x0,y0,g,None))))
ab={}   # abgetrennte Teile: Knochen -> (Zeit, Lage, Geschwindigkeit, Drehachse, Drehtempo, Mitte)
def trennen(t,X,Xv,namen,mitte,stoss,achse,tempo):
    m=X[namen[0]]@V(mitte)
    for n in namen: ab[n]=dict(t=t,M=X[n].copy(),m=m.copy(),v=V(stoss),a=V(achse).normalized(),w=tempo)
def flug(d,t):
    s=t-d['t']; p=d['m']+d['v']*s+V((0,0,-4.9*s*s)); w=d['w']*s; b=.14
    if p.z<b:   # aufschlagen, einmal hüpfen, liegen bleiben
        a,c=4.9,d['v'].z; s1=(c+math.sqrt(c*c+4*a*(d['m'].z-b)))/(2*a); r=s-s1; vh=2.1; p=d['m']+d['v']*s1+V((d['v'].x,d['v'].y,0))*.32*(1-math.exp(-3*r)); p.z=b+max(0,vh*r-4.9*r*r); w=d['w']*(s1+.18*(1-math.exp(-4*r)))
    return T_(p)@Matrix.Rotation(w,4,d['a'])@T_(-d['m'])@d['M']
gt=set()
for i in range(NSIM):
    t=i*DT; XK,XN=LK.schritt(t,DT),LN.schritt(t,DT)
    # Ein Teil fällt erst, wenn die Klinge das Gelenk wirklich berührt
    knie=XK['T0r']@KA['bein']['0r']['g']; glied=XK['A1r']@KA['fu']['r'][1]; jetzt=(knie.copy(),glied.copy(),*klinge(XN,'0l'),*klinge(XN,'0r')); alt=ALT.get('p',jetzt); ALT['p']=jetzt   # auch zwischen zwei Schritten prüfen
    zw=[[a.lerp(b,u/6) for a,b in zip(alt,jetzt)] for u in range(7)]; dk=min(abstand(z[0],z[2],z[3]) for z in zw); df=min(abstand(z[1],z[4],z[5]) for z in zw)
    if 'spur' in OPT and 4.7<t<4.9: print('SPUR %.3f'%t,'%.3f'%df,*[tuple(round(q,2) for q in v) for v in(glied,*klinge(XN,'0r'))],'Ziel',tuple(round(q,2) for q in bahn(ZIEL['0r'],t)),flush=True)
    if 4.4<t<4.72 and dk<KNAPP['bein'][0]: KNAPP['bein']=(dk,t)
    if 4.6<t<4.92 and df<KNAPP['fuhl'][0]: KNAPP['fuhl']=(df,t)
    if 4.5<t<4.72 and dk<.13 and 'S0r' not in gt:
        gt.add('S0r'); SCHNITT=t; TREFF['bein']=knie.copy(); trennen(t,XK,None,['S0r','F0r'],KA['bein']['0r']['g'],(.9,-1.5,3.3),(.25,1,.35),8.5); funken(t,knie,46,(-.6,-.8,1.6),'glut',3.4,(.35,.9),(.007,.02)); funken(t,knie,34,(-.4,-.6,1.4),'saft',2.6,(.7,1.3),(.010,.030)); mehr(t,knie,1.)
    if 4.7<t<4.95 and df<.13 and 'A2r' not in gt:
        gt.add('A2r'); FUEHL=t; TREFF['fuhl']=glied.copy(); f=KA['fu']['r']; trennen(t,XK,None,['A2r','A3r'],f[1],(.5,-1.7,2.9),(.2,1,.5),-8); funken(t,glied,26,(-.8,-.3,1.4),'glut',1.9); mehr(t,glied,.55)
    for n_,tz,k_,kl_,teile,stoss,tempo in(('b2',BEIN2,'0l','0r',['S0l','F0l'],(.6,1.6,3.6),-7.5),('b3',BEIN3,'1r','0l',['S1r','F1r'],(-1.5,-1.1,3.6),9.0)):
        if abs(t-tz)>.14: continue
        g_=XK['T'+k_]@KA['bein'][k_]['g']; je=(g_.copy(),*klinge(XN,kl_)); vo=ALT2.get(n_,je); ALT2[n_]=je; d_=min(abstand(*[a.lerp(b,u/6) for a,b in zip(vo,je)]) for u in range(7))
        if d_<KNAPP[n_][0]: KNAPP[n_]=(d_,t)
        if d_<.14 and teile[0] not in gt: gt.add(teile[0]); TREFF[n_]=(t,k_); trennen(t,XK,None,teile,KA['bein'][k_]['g'],stoss,(.3,1,.3),tempo); spritz(t,g_,40,(-.5,-.5,1.5),'glut',3.2,(.35,.9),(.008,.02)); spritz(t,g_,34,(-.3,-.4,1.3),'saft',2.4,(.7,1.3),(.010,.030)); mehr(t,g_,.9)
    for k_ in('0l','1r'):
        if 'S'+k_ in gt and i%6==0 and t<12: spritz(t,XK['T'+k_]@KA['bein'][k_]['g'],1,(0,-.2,.2),'saft',.5,(.5,.9),(.014,.03))
    if t>=FALL and 'fall' not in gt: gt.add('fall'); [(spritz(t,rahmen(t)@V((-2.9+q*.5,-.7,.08)),16,(0,-.5,.7),'erde',1.9,(.5,1.0),(.02,.06)),brocken(t,rahmen(t)@V((-2.9+q*.5,-.5,.05)),5,(-1.2,0,.4),1.6,(.04,.12))) for q in range(-3,4)]
    if t>=RAMM and 'ramm' not in gt: gt.add('ramm'); p=lanze(t); brocken(t,(p.x,p.y,.05),14,(2,0,1),2.2,(.04,.12)); mehr(t,p,1.5); spritz(t,p,60,(3,-.4,1.2),'funke',4.5,(.3,.8),(.01,.024)); TREFF['ramm']=p
    if 8.6<t and 'land' not in gt: gt.add('land'); [(spritz(t,(LN.pos.x+q*.4,LN.pos.y-.6,.08),20,(1.2,-.3,1.4),'erde',2.2,(.5,1.1),(.02,.07)),brocken(t,(LN.pos.x+q*.4,LN.pos.y,.05),7,(1.8,0,.8),2.2,(.04,.14))) for q in range(-2,4)]
    for q in LSTICH:
        if t>=q and q not in gt:
            gt.add(q)
            if q==BODEN: p=lanze(q); p.z=.05; brocken(t,p,40,(.6,0,1.2),3.0,(.05,.16)); [spritz(t,p,26,(0,0,2.6),'erde',2.8,(.6,1.2),(.02,.07)) for _ in range(4)]; spritz(t,p,40,(0,0,2.0),'glut',3.0,(.5,1.1),(.012,.03))
            else: mehr(t,lanze(q),.8 if q in(9.95,12.1) else .5)
    if i%4==0:   # Rutschen reißt den Boden auf
        for wer,L_ in((XK,LK),(XN,LN)):
            if L_.regie(t).get('rutsch') and L_.vel.length>.8: [(brocken(t,wer['B']@V((RZ.uniform(-.7,.7),e*RZ.uniform(.75,1.15),.03)),1,L_.vel*.35,1.0,(.03,.09)),spritz(t,wer['B']@V((0,e,.03)),4,L_.vel*.4+V((0,0,1.3)),'erde',1.3,(.4,.9),(.015,.05))) for e in(-1,1)]
    if t>10.2 and i%9==0: spritz(t,(LK.pos.x+.9,LK.pos.y-.3,.05),2,(.5,-.1,.6),'erde',.7,(.4,.8),(.015,.04))
    if 'S0r' in gt and i%5==0 and t<12: funken(t,knie,2 if t<5.4 else 1,(0,-.2,.2),'saft',.5,(.5,.9),(.014,.032))
    for a,b_ in((3.10,60),(3.45,18),(3.72,22),(4.05,20)):
        if t>=a and a not in gt: gt.add(a); p=(XK['Kr']@V((1.76,-.3,.7))+XN['S0l']@NY['bein']['0l']['f'])*.5; mehr(t,p,.8 if b_>50 else .35); TREFF[a]=p.copy(); funken(t,p,b_,(0,-.8,1.2),'funke',3.4 if b_>50 else 2.4,(.25,.6),(.008,.02))
    if t>=3.02 and 'st2' not in gt: gt.add('st2'); funken(t,(-1.6,-.4,.1),30,(-.6,0,.8),'erde',1.5,(.5,.9),(.02,.05)); funken(t,(2.3,-.5,.1),30,(.6,0,.8),'erde',1.5,(.5,.9),(.02,.05))
    if 2.2<t<2.75 and i%4==0: funken(t,(LK.pos.x-1.2,RS.uniform(-1,.8),.05),2,(-1.6,0,1.1),'erde',.9,(.4,.7),(.015,.04))
    for n,d in ab.items(): XK[n]=flug(d,t)
    if 'S0r' in ab and i%3==0 and t-SCHNITT<.75: spritz(t,XK['S0r']@KA['bein']['0r']['g'],2,(0,0,0),'glut',.5,(.25,.55),(.008,.02))   # Glut zieht dem Bein hinterher
    HL=[L.schritt(t,DT) for _,L in HEER]
    LAGER.append(({k:(v.copy() if k!='tuch' else v) for k,v in XK.items()},{k:(v.copy() if k!='tuch' else v) for k,v in XN.items()},*[{k:v.copy() for k,v in h.items() if k!='tuch'} for h in HL],knochen_l(t)))
print('TREFFER Knie %.3f bei %.3f, Fühler %.3f bei %.3f'%(*KNAPP['bein'],*KNAPP['fuhl']),flush=True); print('BEIN 2 %.3f bei %.3f, BEIN 3 %.3f bei %.3f'%(*KNAPP['b2'],*KNAPP['b3']),flush=True); assert {'S0r','A2r','S0l','S1r'}<=gt or 'mess' in OPT,'Klinge verfehlt'
if 'mess' in OPT:
    for t in [float(v) for v in OPT['mess'].split(',')]:
        A=LAGER[int(t/DT)]; b=KA['bein']['0r']; f=KA['fu']['r']; r3=lambda v:tuple(round(q,2) for q in v)
        print('t',t,'Bein',r3(A[0]['T0r']@b['h']),r3(A[0]['T0r']@b['g']),r3(A[0]['S0r']@b['f']),'Fühler',r3(A[0]['A1r']@f[0]),r3(A[0]['A1r']@f[1]))
        for k in('0l','0r'): n=NY['bein'][k]; print('   Klinge',k,r3(A[1]['T'+k]@n['h']),r3(A[1]['S'+k]@n['g']),r3(A[1]['S'+k]@n['f']),'Länge',round((n['g']-n['h']).length,2),round((n['f']-n['g']).length,2))
    sys.exit()
print('handlung',round(time.time()-t0,1),'s, Teilchen',len(TEILCH),flush=True)
def lage(t):
    q=max(0,min(NSIM-2,t/DT)); i=int(q); return i,q-i
def misch(A,B,f):
    a,b=A.decompose(),B.decompose(); a[1].normalize(); return a[0].lerp(b[0],f),a[1].slerp(b[1],f)
# Klingenhieb: helle Sichel auf dem echten Weg der Klinge
HIEB=[]
for k_,a,b_ in(('0l',SCHNITT-.10,SCHNITT+.05),('0r',FUEHL-.09,FUEHL+.07),('0r',BEIN2-.10,BEIN2+.05),('0l',BEIN3-.10,BEIN3+.05)):
    m=glueh(stoff('hieb',.5,0,bump=0,fleck=0),'#a8d8ff',5); n=Netz(m); bb=NY['bein'][k_]; M_=int((b_-a)/DT)-1
    q=[LAGER[int((a+(b_-a)*i/M_)/DT)][1]['S'+k_]@bb['f'] for i in range(M_+1)]; _ro(n,q,lambda u:.003+.05*S(min(1,u*1.02)*math.pi)**1.3,(1,1,1),12)
    o_=_fe(n,'hieb'); o_.visible_shadow=False; HIEB.append((o_,m,b_))
# Stumpf am Körper, erst nach dem Schnitt sichtbar
FIGT=[]
def sonder(name,m,bau):
    n=Netz(m); bau(n); b=_fe(n,name); return b
glm=glueh(stoff('wunde',.4,.2,bump=.3),'#ff6a1a',2.4); b=KA['bein']['0r']; pzm=risse(chitin('stumpfp',rau=.45),'#ff8a1e',2.6,.024,5,.8)
stg=sonder('stglut',glm,lambda n:(_ku(n,b['g'],(.105,.105,.105),hx('#ff8a3a'),.3,3,18),[_ro(n,[b['g']+V((C(w)*.05,S(w)*.05,0)),b['g']+(b['g']-b['h']).normalized()*(.13+.05*S(w*3))+V((C(w)*.09,S(w)*.09,0))],lambda t:.028*(1-t)+.004,hx('#ff6a1a'),6) for w in(0,1.2,2.4,3.7,5)]))
stg.parent=KA['kn']['T0r']; STW=[]
for n_ in('b2','b3'):
    if n_ not in TREFF: continue
    tz,k_=TREFF[n_]; q_=KA['bein'][k_]; o_=sonder('stw',glm,lambda n:(_ku(n,q_['g'],(.105,.105,.105),hx('#ff8a3a'),.3,3,18),[_ro(n,[q_['g'],q_['g']+(q_['g']-q_['h']).normalized()*(.13+.05*S(w*3))+V((C(w)*.09,S(w)*.09,0))],lambda t:.028*(1-t)+.004,hx('#ff6a1a'),6) for w in(0,1.2,2.4,3.7,5)])); o_.parent=KA['kn']['T'+k_]; STW.append((o_,tz))
fg=KA['fu']['r'][1]; stf=sonder('stfuehl',glm,lambda n:_ku(n,fg,.05,hx('#ff8a3a'),.3,3,12)); stf.parent=KA['kn']['A1r']
# Einschlagstern: spitze Zacken aus Licht, stehen nur wenige Bilder
STM=[]
for t_z,p_z,k_z in STERNE:
    m=glueh(stoff('stern',.5,0,bump=0,fleck=0),'#fff0c0',9); n=Netz(m); rz=random.Random(int(t_z*100))
    for i in range(9): w=i/9*TAU+rz.uniform(-.3,.3); l=(rz.uniform(.35,.7) if i%3 else rz.uniform(1.1,1.7))*k_z**.5; d=V((C(w),rz.uniform(-.25,.25),S(w))); q=V((-S(w),0,C(w)))*.045; o_=len(n.f); A=[_pt(n,d*.10+q,(1,1,1)),_pt(n,d*.10-q,(1,1,1)),_pt(n,d*l,(1,.8,.4))]; n.f.append(tuple(A))
    _ku(n,(0,0,0),.13*k_z**.5,(1,1,1),0,2,14); o_=_fe(n,'stern'); o_.location=p_z+V((0,-.25,0)); o_.visible_shadow=False; STM.append((o_,m,t_z,k_z))
# ---------- Schauplatz
exec('def boden():'+_mo.split('def boden():')[0].split('ART=o.get')[0][:0]+' pass'); 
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
gelaende()
exec(_mo.split('# ---- Natur')[1].split("ART=o.get('art','tag')")[0].split('\n',1)[1].split('def pilz')[0]) if 0 else None
def rinde2(P,w,c,c2):   # verkohlter Baum als eine Röhre mit Furchen
    m=Netz(RIN); x0=len(m.v); _ro(m,P,w,lambda t,q:mi(c,c2,max(0,S(q*9+3*noise.noise(V((t*9,q,1))))**3)),36); return m
RIN=stoff('rindeb',.95,bump=.9,bs=16,fleck=.3)
def baum2(x,y,h,w,sa):
    r=random.Random(sa); m=Netz(RIN); A,B_=hx('#080505'),hx('#2c1812'); st=[V((x+.25*S(i*.35+sa),y,h*i/18-.1)) for i in range(19)]; f=lambda t,q:mi(A,B_,max(0,S(q*8+3*noise.noise(V((t*9,q,sa))))**2)); _ro(m,st,lambda t:w*(1-t)**.65*(1+1.3*(1-t)**10)+.02,f,30)
    for i in range(11):
        k=5+i; q=r.uniform(-1,1)*.5+(0 if i%2 else math.pi); l=h*.42*(1.15-k/19); d=V((C(q),S(q)*.6,.55)).normalized(); P_=[st[min(18,k)]+d*l*j/9+V((0,0,-.10*l*S(j/9*3.1)+.22*l*(j/9)**2)) for j in range(10)]; _ro(m,P_,lambda t:w*.36*(1-t)**.8*(1.1-k/22)+.008,f,12)
        for e in(-1,1):
            a=P_[5]; dd=(d+V((-d.y*e,d.x*e*.5+.2*e,.5*r.random()))).normalized(); _ro(m,[a,a+dd*l*.2,a+dd*l*.42+V((0,0,.05))],[w*.13,w*.08,.006],f,8)
    _fe(m,'baum')
for a in((-7.8,7.9,8.4,.55,1),(-2.8,9.4,9,.58,2),(3.7,8.6,8.6,.55,3),(9.4,7.4,8.8,.62,4),(6.6,12.2,9.6,.62,5),(-12.2,9.8,9.4,.62,6),(.6,13.8,9.6,.62,8),(-14.6,3.0,9,.6,9),(14.8,2.2,9,.6,10),(-15,-4.6,9.2,.6,11),(15.2,-5.4,9,.6,12),(-11.2,-12.6,9.4,.62,13),(-4.6,-15,9.4,.6,14),(2.6,-14.4,9,.6,15),(8.6,-13.6,9.6,.62,16),(12.8,-10.2,9,.6,17)): baum2(*a)
# Feuer: jede Flamme besteht aus räumlichen Zungen, die sich drehen, strecken und abreißen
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
for i,a in enumerate([(-6.0,8.9,2.6,3.1),(-.6,9.5,3.1,3.4),(5.9,9.1,2.7,3.3),(9.8,7.5,3.2,3.2),(-10.5,7.2,3.0,3.0),(2.2,10.5,3.6,3.4),(-5,11,3.6,3.6),(-13,11,3.4,3.4),(13.5,11,3.4,3.6),(-13.8,.2,3,3.2),(14,-1.6,3,3.2),(-13,-8.2,3.2,3.3),(-7.6,-14,3.4,3.4),(-1,-14.4,3.4,3.2),(5.6,-14.6,3.4,3.5),(12.4,-7.4,3.2,3.2)]): feuer(*a,i)
# Rauch: aufquellende Ballen, die aus den Feuern steigen und sich drehen
for i in range(5):
    r=random.Random(i+70); n=Netz(RAUCHM); _ku(n,(0,0,0),1,(1,1,1),.42,1.7,34,i)
    me=_fe(n,'rauch%d'%i); me.hide_render=True; me.visible_shadow=False; RAUCH.append(me)
BALLEN=[]
for k,(b,p,Z) in enumerate(FEUER):
    for j in range(9):
        r=random.Random(k*20+j); q=bpy.data.objects.new('ballen',RAUCH[(k+j)%5].data.copy()); sc.collection.objects.link(q); q.visible_shadow=False; q.visible_diffuse=False; g=mi(hx('#5a2414'),hx('#2a1420'),r.random()); a=q.data.color_attributes['c']; a.data.foreach_set('color',np.tile(np.array((*g,1),np.float32),len(q.data.vertices))); BALLEN.append((q,p,j/9,r.uniform(.85,1.2),r.uniform(0,9),max(z[2] for z in Z)))
def rauch_setzen(t):
    for q,p,ph,tk,sa,h in BALLEN:
        u=(t*.17*tk+ph)%1; g=(.35+1.5*u)*(h/2.6)*min(1,u*7)*min(1,(1-u)*4); q.location=(p.x+.9*u*u*h+.3*S(sa+u*5),p.y+.3*S(sa*2+u*4),h*(.75+2.1*u)); q.scale=(g*1.1,g,g*.9); q.rotation_euler=(sa+t*.35,sa*2+t*.25,t*.3); q.hide_render=g<.03
# ---------- Licht und Himmel
def leuchte(art,p,ziel,st,c,g,w=None):
    l=bpy.data.lights.new('l',art); l.energy=st; l.color=hx(c) if isinstance(c,str) else c; q=bpy.data.objects.new('l',l); q.location=p; sc.collection.objects.link(q)
    if art=='AREA': l.size=g
    elif art=='SUN': l.angle=g
    else: l.shadow_soft_size=g
    if ziel is not None: q.rotation_euler=(V(ziel)-V(p)).to_track_quat('-Z','Y').to_euler()
    return q
leuchte('SUN',(-6,-7,8),(0,0,0),4.5,(1,.84,.64),.07); leuchte('SUN',(5,9,5),(0,0,1),3.0,(1,.42,.16),.12); leuchte('SUN',(7,-5,3),(0,0,1),.55,(.5,.6,1),.5)
FL=[leuchte('POINT',(-6,3.6,1.4),None,420,'#ff7a2a',.5),leuchte('POINT',(5,3.9,1.5),None,480,'#ff7a2a',.5)]
BL=leuchte('POINT',(.4,-1.5,2.0),None,0,'#ffe2b0',.3)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t_=w.node_tree; bg=t_.nodes['Background']; tc=t_.nodes.new('ShaderNodeTexCoord'); se=t_.nodes.new('ShaderNodeSeparateXYZ'); ra=t_.nodes.new('ShaderNodeValToRGB'); t_.links.new(tc.outputs['Generated'],se.inputs[0]); t_.links.new(se.outputs[2],ra.inputs[0]); t_.links.new(ra.outputs[0],bg.inputs[0]); E=ra.color_ramp.elements; E[0].position=0; E[0].color=(*hx('#e8682a'),1); E[1].position=.75; E[1].color=(*hx('#140c22'),1); q=E.new(.16); q.color=(*hx('#a8341c'),1); q=E.new(.38); q.color=(*hx('#3c1626'),1); bg.inputs[1].default_value=.62
# ---------- Teilchen: Vorrat an Körpern
FARB=dict(funke=('#ffd890',26),glut=('#ff8a2a',14),saft=('#ff5a12',3.2),erde=('#2a1a14',0),asche=('#ff9a4a',9),brocken=('#3a2418',0),holz=('#2a140c',0)); VOR={}
for a,(c,st) in FARB.items():
    m=glueh(stoff('t_'+a,.5,0,bump=0,fleck=0),c,st); n=Netz(m); _ku(n,(0,0,0),1,hx(c),.25 if a in('erde','brocken','holz') else 0,2,8); me=_fe(n,'t_'+a); me.hide_render=True; VOR[a]=(me.data,[])
for _ in range(90): TEILCH.append(dict(t=-9,p=V((RS.uniform(-9,9),RS.uniform(-3.4,5),RS.uniform(0,5))),v=V((RS.uniform(.1,.5),0,RS.uniform(.25,.7))),l=99,g=RS.uniform(.006,.016),a='asche',ph=RS.uniform(0,9)))
for d in TEILCH: b_=bpy.data.objects.new('t',VOR[d['a']][0]); sc.collection.objects.link(b_); b_.rotation_mode='QUATERNION'; b_.visible_shadow=False; b_.visible_diffuse=False; d['b']=b_
def teilchen(d,t):
    s=t-d['t']
    if d['a']=='asche': tt=t+9; p=d['p'].copy(); p.x=(p.x+9+d['v'].x*tt)%18-9; p.z=(p.z+d['v'].z*tt)%5; p.x+=.15*S(tt*1.4+d['ph']); p.y+=.12*S(tt*1.1+d['ph']*2); return p,Quaternion(),(d['g'],)*3
    if d['a'] in('brocken','holz'):
        if s<0: return V((0,0,-30)),Quaternion(),(.001,)*3
        tl=(d['v'].z+math.sqrt(max(0,d['v'].z**2+19*d['p'].z)))/9.5; e=min(s,tl); r=d['g']; p=d['p']+d['v']*e; p.z=max(r*.35,d['p'].z+d['v'].z*e-4.75*e*e); return p,Quaternion((S(d['ph']),C(d['ph']*2),S(d['ph']*3)+.1),d['ph']+e*9),((r*3.2,r*.6,r*.5) if d['a']=='holz' else (r*1.25,r,r*.8))
    if s<0 or s>d['l']: return V((0,0,-30)),Quaternion(),(.001,)*3
    lu=1.8 if d['a'] in('funke','glut') else .6; g=5.5 if d['a']!='glut' else 3.2; e=(1-math.exp(-lu*s))/lu; p=d['p']+d['v']*e+V((0,0,-g*s*s*.5)); v=d['v']*math.exp(-lu*s)+V((0,0,-g*s))
    if p.z<.015: p.z=.015; v*=.1
    r=d['g']*(1-(s/d['l'])**2)+.0005; la=1+min(6,v.length*(.9 if d['a']=='funke' else .30 if d['a']!='erde' else 0)); return p,(v.to_track_quat('X','Z') if v.length>.01 else Quaternion()),(r*la,r,r)
# ---------- Kamera
c=bpy.data.cameras.new('k'); KAM=bpy.data.objects.new('k',c); sc.collection.objects.link(KAM); sc.camera=KAM; KAM.rotation_mode='QUATERNION'; c.clip_end=120; c.dof.use_dof=True; c.dof.aperture_fstop=1.1
def beben(t): return sum(a*math.exp(-(t-z)*7) for z,a in((3.10,.17),(SCHNITT,.24),(FUEHL,.12),(BEIN2,.20),(BEIN3,.22),(FALL,.16),(RAMM,.34),(8.66,.22),(9.1,.10),(9.95,.18),(BODEN,.20),(12.1,.16),(13.3,.10)) if t>=z)
KW=[[(0,0),(.6,0),(1.7,18)],[(0,52),(1.1,34)],[(0,-26),(.54,-14),(1.5,26),(3.1,44)],[(0,40),(1.2,8),(2.7,-34)],[(0,-36),(.8,-28),(2.0,-10)],[(0,58),(.85,14),(2.4,-16)],[(0,-46),(1.5,4),(3.0,42)],[(0,-30),(1.4,-62),(3.2,-70)]]   # jede Einstellung hat ihre eigene Sicht: Grad um das Paar herum, + nach rechts
NAH=[1,.82,.84,.76,.88,.80,.78,.74]
def weich_(L,t): return sum(bahn(L,t+q*.05)*g for q,g in zip(range(-4,5),(.03,.07,.12,.18,.20,.18,.12,.07,.03)))   # Kamera folgt weich
ORTE=[(-7.8,7.9,1.6),(-2.8,9.4,1.6),(3.7,8.6,1.6),(9.4,7.4,1.6),(6.6,12.2,1.6),(-12.2,9.8,1.6),(-14.6,3,1.6),(14.8,2.2,1.6),(-15,-4.6,1.6),(15.2,-5.4,1.6),(-11.2,-12.6,1.6),(-4.6,-15,1.6),(2.6,-14.4,1.6),(8.6,-13.6,1.6),(12.8,-10.2,1.6)]+[(b_[1].x,b_[1].y,3.0) for b_ in FEUER]
def koerper_(t):
    X=LAGER[min(NSIM-2,int(max(0,t)/DT))]; B_,H_=lage_l(t); return [X[0]['B']@V((.5,0,1.4)),X[0]['H']@V((-1.5,0,1.1)),X[1]['B']@V((.2,0,1.2)),X[1]['H']@V((-1.4,0,1.6)),B_@V((.2,0,1.3)),H_@V((-1.2,0,.6))]
def tabelle(ei):   # je Einstellung einmal vorgerechnet: Abstand zu Körpern, Bäumen und Feuer, Ausschnitt weit genug, alles geglättet
    e=EIN[ei]; n=int(e['d']*60)+2; T_AB=[]; an0=1 if ei==0 else 0
    for i in range(n):
        q_s=min(e['d'],i/60); t=handlung(e,q_s); p=bahn([(a[0],a[1]) for a in e['k']],q_s); z=bahn([(a[0],a[2]) for a in e['k']],q_s); w=math.radians(bahn(KW[ei],q_s)); d=p-z; d=V((d.x*C(w)-d.y*S(w),d.x*S(w)+d.y*C(w),d.z)); d.x*=NAH[ei]; d.y*=NAH[ei]; M_=T_((weich_(RX,t),weich_(RY,t),0))@Rz(weich_(RW,t))
        p,z=M_@(z+d),M_@z; fr=1-an0*max(0,1-q_s/.9); KO=koerper_(t)
        for _ in range(4):
            for o_,m in zip(KO,(3.4,3.4,3.7,3.7,2.8,2.8)):
                d=p-o_; m*=fr
                if d.length<m: d.z*=.35; p=p+d.normalized()*(m-(p-o_).length)
            for x_,y_,m in ORTE:
                d=V((p.x-x_,p.y-y_,0)); m*=fr
                if d.length<m: p=p+d.normalized()*(m-d.length)
        p.z=max(.42,p.z); T_AB.append((*p,*z,bahn([(a[0],a[3]) for a in e['k']],q_s),fr))
    A=np.array(T_AB); g=np.exp(-.5*(np.arange(-12,13)/5)**2); g/=g.sum(); gl=lambda a:np.convolve(np.pad(a,12,mode='edge'),g,'valid')
    for k_ in range(6): A[:,k_]=gl(A[:,k_])*A[:,7]+A[:,k_]*(1-A[:,7])
    L=[]
    for i in range(n):
        p,z=V(A[i,:3]),V(A[i,3:6]); Q=(z-p).to_track_quat('-Z','Y').inverted(); KO=koerper_(handlung(e,min(e['d'],i/60))); tx=.1
        for o_ in(KO[:4] if ei<5 else KO if ei<7 else KO[:2]+KO[4:5]):
            v=Q@(o_-p); t_=-v.z; tx=max(tx,(abs(v.x)+.7)/t_,(abs(v.y)+.6)/t_*1280/590) if t_>.6 else max(tx,1.3)
        L.append(min(A[i,6],max(15,18/tx)))
    L=gl(np.array([min(L[max(0,i-8):i+9]) for i in range(n)])); A[:,6]=L*A[:,7]+A[:,6]*(1-A[:,7]); return A
KTAB={}
def kamera(e,s,t):
    ei=EIN.index(e)
    if ei not in KTAB: KTAB[ei]=tabelle(ei)
    A=KTAB[ei]; x=min(len(A)-1.001,max(0,s)*60); i=int(x); k=A[i]*(1-x+i)+A[i+1]*(x-i); p,z,br=V(k[:3]),V(k[3:6]),k[6]; w=beben(t); h=.012
    p=p+V((h*S(s*2.1)+w*S(t*61),h*S(s*1.7+1),h*S(s*2.6+2)+w*S(t*73+1))); z=z+V((w*.5*S(t*67),0,h*S(s*2.3)+w*.6*S(t*59))); return p,(z-p).to_track_quat('-Z','Y')@Quaternion((0,0,1),bahn(e['r'],s)),br,(z-p).length
# ---------- alles auf die Zeitleiste (mit Zwischenschritten für echte Bewegungsunschärfe)
EIN[2]['t']=[(0,4.36),(.36,4.50),(.54,SCHNITT-.004),(.92,SCHNITT+.016),(1.48,FUEHL-.004),(1.78,FUEHL+.014),(2.4,FUEHL+.17),(3.1,FUEHL+.46)]
EIN[3]['t']=[(0,5.22),(.34,BEIN2-.005),(.60,BEIN2+.012),(1.12,BEIN2+.22),(1.48,BEIN3-.005),(1.76,BEIN3+.012),(2.2,BEIN3+.20),(2.7,6.60)]
def handlung(e,s):   # gerade Strecken: so steht das Bild beim Treffer wirklich fast still
    K=e['t']
    for a,b in zip(K,K[1:]):
        if s<=b[0]: return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])
    return K[-1][1]
FR=[]; z0=0
for ei,e in enumerate(EIN):
    n=int(round(e['d']*FPS)); [FR.append((ei,i/FPS,z0+i+5)) for i in range(n)]; z0+=n+10
VON,BIS,SCH=int(OPT.get('von',0)),min(len(FR),int(OPT.get('bis',9999))),int(OPT.get('schritt',1)); LISTE=[int(v) for v in OPT['bilder'].split(',')] if 'bilder' in OPT else list(range(VON,BIS,SCH))
KN=[('K',k,b) for k,b in KA['kn'].items()]+[('N',k,b) for k,b in NY['kn'].items()]+[(i+2,k,b) for i,(F,_) in enumerate(HEER) for k,b in F['kn'].items()]+[(len(HEER)+2,k,b) for k,b in LKN.items()]; spur={}
def merk(b,f,p,q,g=None):
    s=spur.setdefault(b,[[],[],[],[]]); 
    if s[2] and q.dot(s[2][-1])<0: q=-q
    s[0].append(f); s[1].append(p); s[2].append(q); s[3].append(g)
for i in LISTE:
    ei,s,f=FR[i]; e=EIN[ei]
    for h in(-.5,0,.5):
        t=handlung(e,max(0,s+h/FPS)); j,u=lage(t); A,B_=LAGER[j],LAGER[j+1]
        for w_,k,b in KN: q={'K':0,'N':1}.get(w_,w_); p,r=misch(A[q][k],B_[q][k],u); merk(b,f+h,p,r)
        p,r,br,ab_=kamera(e,s+h/FPS,t); merk(KAM,f+h,p,r)
        for d in TEILCH:
            if d['a']=='asche' or -.1<t-d['t']<d['l']+.1 or h==0: p,r,g=teilchen(d,t); merk(d['b'],f+h,p,r,g)
from bpy_extras import anim_utils
def kurven(b,s):
    ac=bpy.data.actions.new('a'); ad=b.animation_data_create(); sl=ac.slots.new('OBJECT',b.name); ad.action=ac; ad.action_slot=sl; cb=anim_utils.action_ensure_channelbag_for_slot(ac,sl)
    for pfad,W,n in(('location',s[1],3),('rotation_quaternion',s[2],4),('scale',s[3],3)):
        if W[0] is None: continue
        for a in range(n):
            fc=cb.fcurves.new(pfad,index=a); fc.keyframe_points.add(len(W)); co=np.empty(len(W)*2); co[0::2]=s[0]; co[1::2]=[w_[a] for w_ in W]; fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.ones(len(W),np.int32)); fc.update()
for b,s in spur.items(): kurven(b,s)
print('zeitleiste',round(time.time()-t0,1),'s, Bilder',len(LISTE),'von',len(FR),flush=True)
# Lage der Treffer im Bild
import json; from bpy_extras.object_utils import world_to_camera_view as wcv
json.dump(dict(treffer=[(z,k,list(p)) for z,p,k in STERNE],bilder={str(i):round(handlung(EIN[FR[i][0]],FR[i][1]),4) for i in range(len(FR))}),open(os.path.join(AUS,'treffer.json'),'w'))
# ---------- Rechnen
r=sc.render; r.engine='CYCLES'; BR=int(OPT.get('breite',960)); r.resolution_x=BR; r.resolution_y=int(BR*590/1280/2)*2; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; r.threads_mode='FIXED'; r.threads=int(OPT.get('kerne',4)); r.use_persistent_data=True; r.use_motion_blur=OPT.get('unscharf','1')=='1'; r.motion_blur_shutter=.45
cy=sc.cycles; cy.samples=int(OPT.get('proben',12)); cy.use_adaptive_sampling=True; cy.adaptive_threshold=.06; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transparent_max_bounces=14; cy.transmission_bounces=1; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=12; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; sc.view_settings.look='Medium High Contrast'
for i in LISTE:
    ei,s,f=FR[i]; e=EIN[ei]; t=handlung(e,s); t=max(0,t); ziel=os.path.join(AUS,'%04d.png'%i)
    if os.path.exists(ziel): continue
    t1=time.time(); j,u=lage(t); sc.frame_set(f)
    for q,F in((0,KA),(1,NY)): tuch_setzen(F,LAGER[j][q]['tuch']*(1-u)+LAGER[j+1][q]['tuch']*u,t,LAGER[j][q]['B'].inverted()@LAGER[j][q]['H'])
    _,_,br,ab_=kamera(e,s,t); c.lens=br; c.dof.focus_distance=ab_
    stg.hide_render=t<SCHNITT; stf.hide_render=t<FUEHL
    for o_,tz in STW: o_.hide_render=t<tz
    for o_,m,z,k_ in STM: x_=min(1,1-(t-z)/.075) if t>=z-.004 else 0; o_.hide_render=x_<=0; o_.scale=(.2+.75*(1-max(0,x_))**.5,)*3; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9*max(0,x_)
    feuer_setzen(t); rauch_setzen(t)
    for n_,l in enumerate(FL): l.data.energy=(430+90*S(t*13+n_*2)+70*S(t*23+n_))
    BL.data.energy=sum(e_*math.exp(-(t-z)*17) for z,e_ in((3.10,1100),(3.45,300),(3.72,340),(4.05,300),(SCHNITT-.005,1500),(FUEHL-.005,400),(BEIN2-.005,260),(BEIN3-.005,260),(RAMM-.005,900),*((q,320) for q in LSTICH)) if t>=z)
    for o_,m,z in HIEB: x_=max(0,1-(t-z+.04)/.16) if t>=z-.04 else 0; o_.hide_render=x_<=0; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5*x_; m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=min(1,x_*1.2)
    r.filepath=ziel; bpy.ops.render.render(write_still=True); print('BILD',i,round(t,2),round(time.time()-t1,1),flush=True)
