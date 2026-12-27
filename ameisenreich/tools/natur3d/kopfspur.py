# Wo sind die Köpfe im fertigen Film? Rechnet nichts Neues, sondern lädt ein Filmskript ohne Rendern und wirft Kopf und Mund jeder Figur durch die Filmkamera.
# <blender-python> kopfspur.py <Ausgabe.json> <anfang:baum|…|anfang:schlacht|kreis|rettung|flucht|hoehle>
# Ausgabe: {dauer, bilder:[{t, k:{Name:[Mund x,Mund y,links,oben,rechts,unten,Abstand]}}]}, alles 0..1 des Bildes, y nach unten, 10 Bilder je Sekunde
import sys,os,json,time
ZIEL,WAS=sys.argv[1],sys.argv[2]; HIER=os.path.dirname(os.path.abspath(__file__)); TMP=ZIEL+'_tmp'; os.makedirs(TMP,exist_ok=True); RATE_=10; G=dict(__name__='spur')
teil=WAS.split(':')[1] if ':' in WAS else ''; datei=dict(neu='filmneu',anfang='filmanfang',kreis='filmkreis',rettung='filmrettung',flucht='filmflucht',hoehle='filmhoehle')[WAS.split(':')[0]]+'.py'
sys.argv=[datei,TMP]+([('akt=' if WAS[:3]=='neu' else 'teil=')+teil] if teil else [])+['kerne=1','fps=24']; G['__file__']=os.path.join(HIER,datei); src=open(os.path.join(HIER,datei)).read()
import numpy as np
def punkte(obs,M=None):   # alle Punkte der Netze im Raum ihres Elternknochens
    L=[]
    for o in obs:
        if o.type!='MESH' or not len(o.data.vertices): continue
        a=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',a); a=a.reshape(-1,3); m=np.array(o.matrix_basis); L.append(a@m[:3,:3].T+m[:3,3])
    return np.concatenate(L) if L else None
def vorn(P,krone=False):   # Kopf ohne eigenen Knochen: das vorderste Stück des Körpers
    x1=np.percentile(P[:,0],99.5); Q=P[P[:,0]>x1-1.15]; a,b=np.percentile(Q,4,axis=0),np.percentile(Q,96,axis=0)
    if krone: b[2]+=.5*(b[2]-a[2])   # Nyxaras Krone gehört mit zum Gesicht
    return ('B',np.array([[x,y,z] for x in(a[0],b[0]) for y in(a[1],b[1]) for z in(a[2],b[2])]),np.array([a[0]+(.95 if krone else .7)*(b[0]-a[0]),0,a[2]+(.08 if krone else .35)*(b[2]-a[2])]))
def maske(F):   # Kopfkasten und Mund im Raum des Kopfknochens
    P=punkte([b for k,b in F['obj'] if k=='K']); 
    if P is None: return vorn(punkte([b for k,b in F['obj'] if k=='B']),bool(F.get('nyx')))
    a,b=np.percentile(P,3,axis=0),np.percentile(P,97,axis=0); J=[(k,punkte([b_ for k_,b_ in F['obj'] if k_==k])) for k in('Kr','Kl')]
    return ('K',np.array([[x,y,z] for x in(a[0],b[0]) for y in(a[1],b[1]) for z in(a[2],b[2])]),np.array([b[0] if 'karmina' in str(F.get('art')) or F is G.get('KA') else a[0]+.78*(b[0]-a[0]),0,a[2]+.3*(b[2]-a[2])]))
def lav_maske(LKN): return vorn(punkte([o for o in LKN['B'].children]))
def wurf(M,kam,mk):
    p,q,br=kam; Q=np.array(q.inverted().to_matrix()); M=np.array(M); f=lambda X:(X@M[:3,:3].T+M[:3,3]-np.array(p))@Q.T
    def bild(v): z=-v[...,2]; ok=np.all(z>.15); z=np.maximum(z,.05); return ok,.5+v[...,0]/z*br/36,.5-v[...,1]/z*br/36*1280/590
    ok,x,y=bild(f(mk[1])); ok2,mx,my=bild(f(mk[2]))
    if not(ok and ok2) or x.max()<-.05 or x.min()>1.05 or y.max()<-.05 or y.min()>1.05: return None
    return [round(float(v),4) for v in(mx,my,x.min(),y.min(),x.max(),y.max())]+[round(float(-f(mk[2])[2]),2)]
OUT=dict(was=WAS,bilder=[])
def fertig(d): OUT['dauer']=round(d,3); json.dump(OUT,open(ZIEL,'w')); print('SPUR',WAS,OUT['dauer'],len(OUT['bilder']),{n:sum(n in b['k'] for b in OUT['bilder']) for n in sorted({n for b in OUT['bilder'] for n in b['k']})},flush=True); os._exit(0)
def lauf(d,f):
    for i in range(int(d*RATE_)+1): OUT['bilder'].append(dict(t=round(i/RATE_,2),k={n:w for n,w in f(min(d-.001,i/RATE_)).items() if w}))
    fertig(d)
def spur_anfang(name,dauer,zeit,kamera,*a,**k):
    MK=[maske(F) for F,_,_ in G['FIGUREN']]
    def f(s):
        t=zeit(s); p,q,br,*_=kamera(s,t); R={}
        for i,(F,sp,n) in enumerate(G['FIGUREN']):
            A=G['LAGER'][i]; M=A[min(len(A)-1,int(t/G['DT']))][MK[i][0]]; g=sp.g; M=np.array(M); s_=np.linalg.norm(M[:3,0]); M=M.copy(); M[:3,:3]*=g/s_; R[n]=wurf(M,(p,q,br),MK[i])
        return R
    lauf(dauer,f)
if datei=='filmneu.py': G['spur_anfang']=spur_anfang; exec(compile(src,datei,'exec'),G)
if datei=='filmanfang.py':
    G['spur_anfang']=spur_anfang; src=src.replace("exec(open(D_+'/filmanfang_baum.py').read());","exec(open(D_+'/filmanfang_baum.py').read()); rechnen=spur_anfang;",1); exec(compile(src,datei,'exec'),G)
elif datei in('filmkreis.py','filmrettung.py'):
    kr=datei=='filmkreis.py'; src=src.split("\nbildpruefung()\n")[0] if kr else src.split("\nKN=[('K',k,b)")[0]; exec(compile(src,datei,'exec'),G); MK=[maske(G['KA']),maske(G['NY'])]; ML=lav_maske(G['LKN']); MH=[maske(F) for F,_ in G['HEER']]; lm=G['LMASS']
    def f(s):
        if kr: t=G['zeit'](s); p,q,br,_=G['kamera'](s)
        else:
            x=s
            for e in G['EIN']:
                if x<e['d'] or e is G['EIN'][-1]: break
                x-=e['d']
            t=G['handlung'](e,min(x,e['d'])); p,q,br,_=G['kamera'](e,x,t)
        X=G['LAGER'][min(len(G['LAGER'])-1,int(max(0,t)/G['DT']))]; R=dict(Karmina=wurf(X[0]['K'],(p,q,br),MK[0]),Nyxara=wurf(X[1][MK[1][0]],(p,q,br),MK[1])); M=np.array(X[len(G['HEER'])+2]['B']).copy(); M[:3,:3]*=lm/np.linalg.norm(M[:3,0]); R['Lavinia']=wurf(M,(p,q,br),ML)
        for i,(F,_) in enumerate(G['HEER']): R['heer%d'%i]=wurf(X[i+2][MH[i][0]],(p,q,br),MH[i])
        return R
    lauf(G['DAUER'] if kr else sum(e['d'] for e in G['EIN']),f)
else:
    fl=datei=='filmflucht.py'; src=src.split("\nN=int(TOTAL*FPS)" if fl else "\ndef lagen(t):")[0]; exec(compile(src,datei,'exec'),G); mk=maske(G['KA']); mj=None if fl else maske(G['JK'])
    def f(t):
        kp,kq,br,_=G['kamera'](t); K_=(kp,kq,br)
        if fl: return dict(Karmina=wurf(G['LAG'][min(len(G['LAG'])-1,int(t/G['DT']))]['K'],K_,mk))
        A,B,_=G['kx'](t); R=dict(Karmina=wurf(A['K'],K_,mk))
        if 8.9<t<31:
            W,_=G['larve_glieder'](t); g=G['larve_lage'](t)[2]; c=np.array(W[0]); r=.30*g; k=np.array([[c[0]+x*r,c[1]+y*r,c[2]+z*r] for x in(-1,1) for y in(-1,1) for z in(-1,1)]); R['Larve']=wurf(np.eye(4),K_,('K',k,c))
        if t>41:   # die Kleine nach dem Schlüpfen: eigene Figur, eigene Größe
            e=G['jszene'](t); p_,q_=G['jlage'](t,'K'); Q=np.array(q_.to_matrix()); W=np.eye(4); W[:3,:3]=Q*e['g']*e['k']; W[:3,3]=np.array(e['o'])+np.array(p_)*e['g']; R['Junge']=wurf(W,K_,mj)
        return R
    lauf(G['TOTAL'],f) if fl else lauf(G['FILM'],lambda f_:f(G['tz'](f_)))   # Filmzeit, denn die Höhle läuft stellenweise langsamer als die Szene
