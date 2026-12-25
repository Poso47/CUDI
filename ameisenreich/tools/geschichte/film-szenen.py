# Setzt die Skizzen in eine Kopie des Spiels: film-szenen.py <Bilderordner> <Ziel.html>
import sys,base64,io; from PIL import Image
o,z=sys.argv[1:]; s=open('index.html',encoding='utf8').read(); n=open('tools/geschichte/film-szenen.js',encoding='utf8').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
A=''
for k in 'ast':
    f=io.BytesIO(); Image.open(f'{o}/b_{k}.png').save(f,'WEBP',quality=88); A+=f"ASSETS['f_b_{k}']='data:image/webp;base64,{base64.b64encode(f.getvalue()).decode()}';\n"
r("const FILM = (() => {",A+"const FILM = (() => {"); r("// ---- Teil 1\n",n+"// ---- Teil 1\n")
i=s.index(" // Zusammenprall\n"); j=s.index(" // Königin gegen Königin",i); s=s[:i]+" [8,schlacht],\n"+s[j:]
r("herz(x,0,0,128,Math.min(1,raus(r)),T*(1+r*5))","herzbruch(x,0,0,128,r,T*(1+r*5))")
r("L(x,'M700 -10L660 70L700 90L640 190L672 206L640 270','rgba(255,255,240,'+Math.min(1,b)+')',9);blitz(x,'#eef0ff',b*.75);","nachthell(x,b);blitzbahn(x,770,-30,650,250,Math.min(1,b*1.3));blitz(x,'#cfd4ff',b*.12);")
open(z,'w',encoding='utf8').write(s)
