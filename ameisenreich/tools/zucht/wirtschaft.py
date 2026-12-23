# Wirtschaft: 7 Kapitel, Waben mit 3 Karten, Kartenstufen durch doppelte Karten, Obergrenze je Rang
import random, statistics as st
random.seed(4)
LV=[6,7,7,8,8,8,6]              # Level je Kapitel (letztes = Prüfung)
TRY=[1.1,1.3,1.5,1.7,1.9,2.1,2.4]  # angenommene Versuche je Level
POOL={'g':18,'s':18,'e':10,'l':4}
P={'l':.0015,'e':.009,'s':.17}  # je Karte
NEED=[0,2,5,10,18,30,48]        # doppelte Karten insgesamt für Stufe 1..7
PRICE=[100]*7; WIN=100; REPLAY=25; LOSS=15; TROPHY=2   # Prüfung gibt 2 Waben
def run():
    own={}; nek=0; packs=0; pe=pl=0; out=[]; fe=fl=None; wins=0
    def wabe():
        nonlocal packs,pe,pl,fe,fl
        packs+=1; pe+=1; pl+=1
        for i in range(3):
            r=random.random()
            k='l' if r<P['l'] or (i==0 and pl>=250) else 'e' if r<P['l']+P['e'] or (i==0 and pe>=75) else 's' if r<P['l']+P['e']+P['s'] or i==2 and False else 'g'
            if k=='l': pl=0; fl=fl or packs
            if k=='e': pe=0; fe=fe or packs
            known=[c for c in own if c[0]==k]; new=[(k,j) for j in range(POOL[k]) if (k,j) not in own]
            q=max(.15,.45-.012*len(own))
            c=random.choice(new) if new and (not known or random.random()<q) else random.choice(known)
            own[c]=own.get(c,0)+1
    for ch in range(7):
        for l in range(LV[ch]):
            n=max(1,round(random.gauss(TRY[ch],.6))); nek+=LOSS*(n-1)+WIN; wins+=1
            if l==LV[ch]-1:
                for _ in range(TROPHY): wabe()
            while nek>=PRICE[ch]: nek-=PRICE[ch]; wabe()
        cap=min(7,ch+2)
        lv=sorted([min(cap,sum(1 for x in NEED if v-1>=x)) for v in own.values()],reverse=True)[:6]
        out.append((packs,len(own),sum(lv)/len(lv),cap))
    return out,fe,fl
R=[run() for _ in range(3000)]
for ch in range(7):
    a=[r[0][ch] for r in R]; q=lambda i,p:sorted(x[i] for x in a)[int(p*len(a))]
    print('Kap',ch+1,'Waben',q(0,.5),'Arten',q(1,.1),q(1,.5),q(1,.9),'Deckstufe',*(round(q(2,p),1) for p in(.1,.5,.9)),'Grenze',a[0][3])
def first(k):
    x=[]
    for _ in range(20000):
        n=0
        while 1:
            n+=1
            if n>=(75 if k=='e' else 250) or random.random()<1-(1-P[k])**3: break
        x.append(n)
    return st.median(x),st.mean(x)
print('erste epische Wabe',first('e'),'legendär',first('l'))
