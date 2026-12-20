import json, urllib.request, os, sys
op=urllib.request.build_opener(); op.addheaders=[('User-Agent','ameisenreich-asset-fetch/1.0')]; urllib.request.install_opener(op)
ids = sys.argv[1:]
for i in ids:
    d = json.load(urllib.request.urlopen(f'https://api.polyhaven.com/files/{i}'))
    g = d['gltf']['1k']['gltf']
    os.makedirs(f'models/{i}', exist_ok=True)
    urllib.request.urlretrieve(g['url'], f'models/{i}/{i}.gltf')
    for rel, inc in g.get('include', {}).items():
        p = f'models/{i}/{rel}'; os.makedirs(os.path.dirname(p), exist_ok=True)
        urllib.request.urlretrieve(inc['url'], p)
    print(i, 'ok', sum(os.path.getsize(os.path.join(dp,f)) for dp,_,fs in os.walk(f'models/{i}') for f in fs)//1024, 'KB')
