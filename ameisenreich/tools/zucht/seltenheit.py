import random
def run(r,N=400):
    pool={'g':20,'s':17,'e':11,'l':4}; own={'g':3,'s':0,'e':0,'l':0}; own['g']=4
    ne=nl=0; f={}; snap={}
    for n in range(1,N+1):
        x=r.random(); t='n' if x<.90 else 's' if x<.98 else 'e' if x<.998 else 'l'
        pe,pl={'n':(.02,.003),'s':(.06,.01),'e':(.25,.05),'l':(.75,.25)}[t]
        ne+=1; nl+=1; y=r.random(); k=None
        if y<pl or nl>=250: k='l'; nl=0
        elif y<pl+pe or ne>=75: k='e'; ne=0
        if k:
            f.setdefault(k,n)
            if r.random()<(pool[k]-own[k])/pool[k]: own[k]+=1
        else:
            have=own['g']+own['s']-4
            if n==1 or r.random()<.45-.30*have/33:
                k='g' if r.random()<.75 else 's'
                if own[k]<pool[k]: own[k]+=1
        if n in (21,60,150,400): snap[n]=dict(own)
    return f,snap
r=random.Random(2); R=[run(r) for _ in range(8000)]
for k in 'el':
    a=sorted(x[0].get(k,999) for x in R); print('erste',k,'Mittel(<400)',round(sum(v for v in a if v<999)/sum(v<999 for v in a)),'Median',a[len(a)//2],'90%',a[int(.9*len(a))])
for n in (21,60,150,400): print(n,{k:round(sum(x[1][n][k] for x in R)/len(R),1) for k in 'gsel'}, 'gesamt neu',round(sum(sum(x[1][n].values())-4 for x in R)/len(R),1))
print('Genkombinationen 8^14 =',8**14)
