import sys
D='/tmp/claude-0/s/097251974305/scratchpad/kopie/src/js/'; V=float(sys.argv[1]); q=V/1.3
def E(f,L):
    s=open(D+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    open(D+f,'w').write(s)
E('05-render.js',[("ANT_VIS = 1.3;","ANT_VIS = %g;"%V),("if (a.c.rev){ klumpen([[a.ck || 'crumb',fx,fy,a.no || 0]],2.9); continue; }","if (a.c.rev){ klumpen([[a.ck || 'crumb',a.x+Math.cos(a.a)*6.8*s*%g,a.y+Math.sin(a.a)*6.8*s*%g,a.no || 0]],%g); continue; }"%(q,q,2.9*q))])
E('05c-insects-draw.js',[("function drawBug(b,tt){","function drawBug(b,tt){ ctx.save(); ctx.translate(b.x,b.y); ctx.scale(%g,%g); ctx.translate(-b.x,-b.y); drawBug1(b,tt); ctx.restore(); }\nfunction drawBug1(b,tt){"%(q,q))])
E('05t-weltbau.js',[("S = 1.25,","S = 2.5,")])
