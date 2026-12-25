# Volkslevel über EXP, getrennt von den Story-Leveln. Annahmen: Siege je Tag, Sterne, Nebenbei-EXP. python3 exp.py
import random
need=lambda n:100+20*(n-1)                       # EXP von Level n nach n+1
STORY,STERN=.70,.10                              # Anteil eines Levels: Sieg, je Stern (3 Sterne)
AUFG,DUELL,NIED,NEU=.05,.10,.04,.06              # Tagesaufgabe (3 am Tag), Duellsieg (5 am Tag zählen voll), Niederlage, neue Art
# Einzige Grenze ist Volkslevel 50 (Vorgabe des Nutzers). Kein Kapitel bremst.
def lauf(sterne,aufg,duelle,siegq,proTag,verl,seed):
    R=random.Random(seed); lv,ex,story,tag=1,0.,1,0; seh={}
    def plus(f):
        nonlocal lv,ex
        ex+=f*need(lv)
        while lv<50 and ex>=need(lv): ex-=need(lv); lv+=1
    while story<=50 and tag<900:
        tag+=1
        for _ in range(aufg): plus(AUFG)
        if lv>=7:
            for _ in range(duelle): plus(DUELL if R.random()<siegq else NIED)
        for _ in range(proTag):
            if story>50: break
            if R.random()<verl*story/50: plus(.05); continue
            seh[story]=lv; f=(STORY+STERN*sterne)*need(story)/need(lv)
            story+=1; plus(f)
            if R.random()<.3: plus(NEU)
    return tag,seh,lv
print('EXP gesamt',sum(need(n) for n in range(1,50)))
for n,a in {'Durchrenner (0 Sterne, nichts nebenbei)':(0,0,0,.5,4,.5),'Normal':(1.6,2,2,.5,2,.6),'Vielspieler':(2.6,3,5,.6,3,.5)}.items():
    L=[lauf(*a,s) for s in range(300)]; m=lambda f:sum(map(f,L))/len(L)
    print(n,'| Tage %.0f | Volkslevel am Story-Ende %.0f'%(m(lambda r:r[0]),m(lambda r:r[2])),'| Volkslevel bei Story 7/20/28/36/50:',[round(m(lambda r:r[1].get(s,0)),1) for s in (7,20,28,36,50)])
