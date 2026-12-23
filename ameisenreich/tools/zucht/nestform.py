# Modell: Wie lang sollte der Weg vom Eingang zur Königin sein?
# Kurz = Futter kommt schnell, Feinde aber auch. Lang = sicher, aber hungrig.
# Alle Werte sind Annahmen für die Balance, keine Messung aus dem Spiel.
import random
WEGE = [3, 6, 9, 12, 16, 22, 30, 40]
V_ANT, V_FEIND, OBEN = 1.6, .8, 26      # Blöcke/s, Blöcke/s, Sekunden Futtersuche oben
TRAGEN, HUNGER, FEIND, WUCHS, STUFE, BISS = 6, .05, 14, 6, .28, .4   # per Suche abgestimmt
def runde(weg, kap, r, soldat=.35):
    futter, arb, sold, eier, koenigin = 25., 5., 0., [], 100.
    platz, grab = 12., 0.                # Plätze in den Bereichen, offene Grabarbeit
    ziel = 30 + 9*kap; offen = weg*1.0   # erst den Weg graben, dann Bereiche vergrößern
    gang = 3.                            # Startschacht
    for t in range(1, 721):
        graeber = arb*.25
        grab += graeber/9                # 9 Sekunden je Block
        while grab >= 1:
            grab -= 1
            if gang < weg: gang += 1
            elif platz < ziel: platz += 1.5
        umlauf = OBEN + 2*gang/V_ANT
        futter += (arb-graeber)/umlauf*TRAGEN - (arb+sold)*HUNGER
        futter = max(0, futter)
        if t % 4 == 0 and futter >= 5 and arb+sold+len(eier) < platz:
            futter -= 5; eier.append(t + 18 + gang/V_ANT)
        while eier and eier[0] <= t:
            eier.pop(0)
            if sold < soldat*(arb+sold): sold += 1
            else: arb += 1
        if t % 100 == 0:                 # Angriff
            n = t//100
            hp = (FEIND + WUCHS*n**1.35)*(1+STUFE*(kap-1))*r.uniform(.85, 1.15)
            hp0 = hp; kampf = gang/V_FEIND
            hp -= (sold*BISS + arb*.03)*(1+.12*(kap-1))*min(kampf, 45)   # Kartenstufen: +12 % je Kapitel
           
            tote = min(sold*.6, hp0/60); sold -= tote
            if hp > 0: koenigin -= hp*.9
            if koenigin <= 0: return False, t, arb+sold
        koenigin = min(100, koenigin+.05)
    return True, 720, arb+sold
if __name__ == '__main__':
    r = random.Random(3)
    print('Weg  ' + '  '.join(f'Kap{k}' for k in range(1, 8)) + '   Volk am Ende (Kap 4)')
    for w in WEGE:
        z = [[runde(w, k, r) for _ in range(300)] for k in range(1, 8)]
        print(f'{w:3}  ' + '  '.join(f'{sum(a[0] for a in x)/3:3.0f}%' for x in z) + f"   {sum(a[2] for a in z[3])/300:.0f}")
