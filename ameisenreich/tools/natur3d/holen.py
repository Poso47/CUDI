# Lädt CC0-Modelle von Poly Haven: python3 holen.py <Zielordner> <Auflösung> <id> ...
import json,os,sys,urllib.request as u
Z,A,ids=sys.argv[1],sys.argv[2],sys.argv[3:]
def get(url):
    return u.urlopen(u.Request(url,headers={'User-Agent':'asset-check/1.0'}),timeout=60).read()
for i in ids:
    f=json.loads(get(f'https://api.polyhaven.com/files/{i}'))['gltf']; r=A if A in f else sorted(f)[0]; g=f[r]['gltf']; d=os.path.join(Z,i); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,'m.gltf'),'wb').write(get(g['url'])); n=0
    for p,q in g.get('include',{}).items():
        if '..' in p or p.startswith('/'): raise SystemExit('Pfad abgelehnt '+p)
        t=os.path.join(d,p); os.makedirs(os.path.dirname(t),exist_ok=True); open(t,'wb').write(get(q['url'])); n+=q['size']
    print(i,r,round(n/1e6,1),'MB',flush=True)
