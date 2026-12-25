# Baukasten für alle Tiere: rendert die Körperteile der Ameise einzeln (neutral grau) und schreibt die Gelenkbewegungen aus dem Modell heraus.
# <blender-python> teile.py <Ausgabeordner>   ->  <Teil>.png und rig.json (Einheit: 78 Bildpunkte je Blender-Einheit, Winkel in Hundertstel)
import sys,os,json,math
AUS=sys.argv[1]; HIER=os.path.dirname(os.path.abspath(__file__)); sys.argv=['tiere.py','waldameise',AUS,'300','col=#bdbdbd','hint=#bdbdbd']
Q=open(HIER+'/tiere.py').read(); __file__=HIER+'/tiere.py'; exec(Q.split("pose,B_=ARTEN[ART]()")[0])
pose,_=ARTEN['waldameise'](); Z=dict(zip(pose.__code__.co_freevars,[c.cell_contents for c in pose.__closure__])); B=Z['B']; X=dict(zip(Z['setz'].__code__.co_freevars,[c.cell_contents for c in Z['setz'].__closure__]))['X']
r2=lambda v:int(round(v*78)); w2=lambda v:int(round(math.atan2(math.sin(v),math.cos(v))*100))
RIG={}
for akt,n in dict(lauf=12,trag=12,ruhe=20,grab=12,biss=14,tot=12,flug=6).items():
    L=[]
    for i in range(n):
        pose(akt,i/n if akt!='tot' else i/(n-1)); K=X['brust'][0].matrix_world.copy(); Ki=K.inverted(); yaw=lambda M:math.atan2(M[1][0],M[0][0]); nick=lambda M:-math.asin(max(-1,min(1,M[2][0])))
        H=Ki@X['kopf'][0].matrix_world; G=Ki@X['gaster'][0].matrix_world; HI=X['kopf'][0].matrix_world.inverted()
        z=[r2(K.translation.x),r2(K.translation.y),w2(yaw(K)),int(round(K[2][2]*100)),int(round(100+K.translation.z*22)), w2(yaw(H)),w2(nick(H)), w2(yaw(G)),w2(nick(G)),int(round(G.col[1].to_3d().length*100))]
        kk=HI@X['kiefer1'].matrix_world; z.append(w2(yaw(kk)))
        for e in(-1,1):
            s=HI@X['schaft%d'%e].matrix_world; g=X['schaft%d'%e].matrix_world.inverted()@X['geissel%d'%e].matrix_world; z+=[w2(yaw(s)),w2(yaw(g))]
        for b in B:
            h,k,f=b.a.matrix_world.translation,b.b.matrix_world.translation,b.t.matrix_world.translation; d=b.t.matrix_world.col[0]; z+=[r2(h.x),r2(h.y),r2(k.x),r2(k.y),r2(f.x),r2(f.y),w2(math.atan2(d.y,d.x))]
        L.append(z)
    RIG[akt]=L
json.dump(RIG,open(AUS+'/rig.json','w'),separators=(',',':'))
# ---- Teile einzeln
exec(Q.split("B_=ARTEN[ART]()")[1].split("\n",1)[1].split("for akt in OPT")[0].replace('B_;','7;').replace('(MX,0,30)','(0,0,30)'))
E4=Matrix.Identity(4); sc.cycles.samples=40
ohne=lambda l:[o_.__setattr__('hide_render',o_ not in l) for o_ in sc.objects if o_.type=='MESH' or o_.type=='CURVE' or o_.name.startswith(('haar','haut'))]
def bild(n,l,x0,x1,h,pro=120):   # Ausschnitt x0..x1, Höhe +-h, pro Einheit 120 Punkte
    ohne(l)
    for o_ in l: o_.matrix_world=E4
    c.ortho_scale=max(x1-x0,2*h); k_.location=((x0+x1)/2,0,30); r.resolution_x=int((x1-x0)*pro); r.resolution_y=int(2*h*pro); r.filepath=f'{AUS}/{n}.png'; bpy.ops.render.render(write_still=True)
bild('kopf',X['kopf'],-.4,1.35,.85); bild('brust',X['brust'],-1.2,1.1,.55); bild('gaster',X['gaster'],-2.1,.2,1.05); bild('kiefer',[X['kiefer1']],-.2,.75,.35); bild('schaft',[X['schaft1']],-.1,1.05,.12,150); bild('geissel',[X['geissel1']],-.1,1.25,.62,150)
m=chitin('neutral',coat=.55,rau=.3,fleck=.06,bump=.12); g=hx('#bdbdbd'); d=hx('#8a8a8a')
bild('schenkel',[glied3(1,.165,.093,g,d,m)],-.22,1.14,.24,150); bild('schiene',[glied3(1,.1,.045,g,d,m)],-.14,1.08,.14,150); bild('dornbein',[glied3(1,.1,.05,g,d,m,5)],-.14,1.08,.24,150); bild('fuss',[fuss3(.42,.042,g,m)],-.06,.6,.12,200)
n=Netz(chitin('kuppel',coat=.75,rau=.26,fleck=.04,bump=.1)); n.kugel((0,0,0),(1,1,.62),g,n=64); bild('kuppel',[n.fertig('kuppel')],-1,1,1,110)
print('fertig',{k:len(v) for k,v in RIG.items()})
