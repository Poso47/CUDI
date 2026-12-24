// Vorschlag: 50 eigene Fähigkeiten der zähmbaren Insekten. Quelle der Wahrheit für den Einbau.
// Form: Kürzel: [Name, Text, 1 = Vorbild in der Natur belegt (NATUR.md), 0 = angelehnt oder erfunden]
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
export const KRAFT = {
 w0:['Alarmduft','Wird sie getroffen, stürzen sich alle Wespen in der Nähe auf den Angreifer.',1],
 w1:['Duftriegel','Streicht Duft vor ihr Revier. Kleine Feinde zögern dort und gehen erst spät weiter.',1],
 w2:['Abfangjägerin','Fliegt springenden und fliegenden Feinden entgegen und holt sie herunter, bevor sie das Nest erreichen.',0],
 w3:['Zielmarke','Markiert den stärksten Feind mit Duft. Alle deine Kriegerinnen gehen zuerst auf ihn los.',1],
 w4:['Lebender Vorrat','Ein Stich lähmt den größten Feind für immer. Sie schleppt ihn als Futter ins Lager. Bosse stehen nur kurz still.',0],
 t0:['Lehmpfropf','Verschließt den Gang mit Lehm, sobald Feinde kommen. Sie müssen sich erst durchgraben.',0],
 t1:['Leimspritze','Spritzt Kleber durch den Gang. Getroffene Feinde kriechen nur noch.',0],
 t2:['Klimabau','Ihr Revier hält das Nest gleichmäßig warm. Eier wachsen auch weit oben ohne Mehrkosten.',1],
 t3:['Klopfalarm','Trommelt mit dem Kopf, wenn Feinde nahen. Alle Wachen stehen am Eingang, bevor der erste drin ist.',1],
 t4:['Blauer Rucksack','Je länger sie lebt, desto größer ihr blauer Kristall. Stirbt sie, platzt er: Alle Feinde im Raum sind vergiftet.',0],
 s0:['Futterruf','Frisst sie an einer Stelle, finden alle anderen Sammlerinnen den kürzesten Weg dorthin.',1],
 s1:['Unters Laub','Kommt ein Feind, verschwindet sie unter einem Blatt und wartet, bis er weg ist.',0],
 s2:['Fauchen','Faucht so laut, dass kleine Feinde draußen umdrehen. Das schützt auch Sammlerinnen neben ihr.',0],
 s3:['Grüner Mantel','Feinde sehen sie nicht. Alle Sammlerinnen in ihrer Nähe sind auch unsichtbar.',0],
 s4:['Eigener Tunnel','Gräbt vom Futter einen geheimen Gang direkt ins Lager. Den Weg über die Wiese spart sie sich.',0],
 o0:['Brutwächterin','Neben Königin und Brut stellt sie sich vor die Eier und kneift doppelt so hart.',1],
 o1:['Deckenläuferin','Läuft an der Decke über die Feinde weg und kneift den letzten in der Reihe.',0],
 o2:['Letztes Opfer','Stirbt sie, schlüpft die Brut in der Nähe sofort und kämpft für sie weiter.',0],
 o3:['Aasgeruch','Wer sie beißt, spuckt sie aus und rührt keinen Ohrwurm mehr an.',1],
 o4:['Letzte ihrer Art','Galt als ausgestorben. Fällt sie, kommt sie einmal je Level mit vollem Leben zurück.',0],
 h0:['Zirpen','Ihr Lied treibt an: Sammlerinnen in Hörweite laufen schneller.',0],
 h1:['Strauchkletterin','Klettert an Stauden hoch und schüttelt Früchte herunter, an die sonst niemand kommt.',0],
 h2:['Blauer Blitz','Klappt auf der Flucht blaue Flügel auf. Verfolger verlieren sie und ihre Schwestern aus den Augen.',1],
 h3:['Schwarm','Ab fünf Tieren färben sie sich gelb und fliegen als Wolke. Zusammen räumen sie eine Futterstelle leer.',1],
 h4:['Schwerlast','Trägt ein ganzes Futterstück auf einmal. Verfolger tritt sie mit den Stachelbeinen weg.',0],
 z0:['Traube','Je mehr beisammensitzen, desto länger trauen sich Feinde nicht heran.',0],
 z1:['Warnstreifen','Feinde beißen zuerst alle anderen. So hält sie einen Gang lange offen.',0],
 z2:['Bitteres Gift','Speichert Pflanzengift. Wer sie beißt, vergiftet sich und meidet danach alle Wanzen.',1],
 z3:['Aussaugen','Sticht mit dem Rüssel zu und heilt sich mit jedem Stich.',0],
 z4:['Falsches Gesicht','Ihr Muster verwirrt. Feinde, die sie ansehen, greifen sich gegenseitig an.',0],
 b0:['Heiße Wolke','Jeder Schuss trifft alle Feinde, die dicht beieinander stehen. Danach lädt sie nach.',1],
 b1:['Kettenschuss','Schießt eine, schießen alle daneben sofort mit.',0],
 b2:['Rundumschuss','Zielt in jede Richtung, auch nach hinten. Niemand kann ihr in den Rücken fallen.',1],
 b3:['Ausgespuckt','Verschluckt sie ein großer Feind, explodiert sie in ihm. Er spuckt sie lebend aus und taumelt.',1],
 b4:['Doppelgänger','Riecht und klingt wie der Feind. Schleicht sich unbemerkt in sein Nest und zerstört es von innen.',1],
 m0:['Fangschlag','Nach vier ruhigen Sekunden trifft ihr nächster Schlag vierfach.',1],
 m1:['Schlagfolge','Besiegt sie einen Feind, ist der nächste Fangschlag sofort bereit.',0],
 m2:['Welkes Blatt','Sieht aus wie totes Laub. Feinde laufen vorbei, dann schlägt sie von hinten zu.',0],
 m3:['Falsche Blüte','Lockt Feinde an. Sie verlassen den Weg zur Königin und laufen zu ihr.',1],
 m4:['Schreckbild','Reißt die bunten Arme hoch. Alle im Raum erstarren, die Schwachen fliehen aus dem Nest.',1],
 k0:['Erdkruste','Ruht sie, klebt Erde an ihr fest. Die Kruste fängt die ersten Bisse ab und wächst nach.',0],
 k1:['Stinkwolke','Hebt den Hinterleib und nebelt den Gang ein. Wer drinsteht, muss zurück.',1],
 k2:['Totstellen','Schwer verletzt stellt sie sich tot, nimmt keinen Schaden und erholt sich.',1],
 k3:['Glitzerhülle','Lässt eine funkelnde Hülle zurück. Die Feinde beißen auf die Hülle ein statt auf sie.',0],
 k4:['Unzerquetschbar','Kein Treffer kostet mehr als einen kleinen Kratzer, auch nicht vom Boss. Sie hält den Gang wie ein Pfeiler.',1],
 g0:['Schieber','Drückt die ganze vordere Reihe der Feinde Schritt für Schritt zurück.',0],
 g1:['Türwächter','Stellt sich quer in den Gang und lässt niemanden vorbei, solange er steht.',1],
 g2:['Schleuderer','Hebt einen Feind aus und wirft ihn im Gang zurück Richtung Ausgang.',1],
 g3:['Auf den Rücken','Kippt Feinde um. Sie strampeln hilflos und haben unten keinen Panzer.',0],
 g4:['Hinauswurf','Greift mit den längsten Zangen über die Reihe hinweg den Stärksten und wirft ihn ganz aus dem Nest.',0],
};
if (process.argv[2]){
  const { chromium } = createRequire('/opt/node22/lib/node_modules/x')('playwright'), dir = path.dirname(fileURLToPath(import.meta.url)), b = await chromium.launch(), p = await b.newPage({viewport:{width:1600,height:890}});
  await p.goto('file://'+path.resolve(dir,'../../index.html')); await p.waitForTimeout(900);
  const F = ['wt','so','hz','bm','kg'];
  for (let i=0;i<5;i++){ await p.evaluate(([fs,K]) => { let e = document.getElementById('kraft50'); if (!e){ e = document.createElement('div'); e.id = 'kraft50'; document.body.append(e); }
    e.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#24140a;color:#fff3dd;font-family:Fredoka,sans-serif;padding:16px 20px;box-sizing:border-box';
    const RN = ['● gewöhnlich','◆ selten','▲ episch','★ legendär']; e.innerHTML = [...fs].map(f => `<div style="font-size:30px;font-weight:700;color:#ffc53d;margin:4px 0 6px">${ZFAM[f].n}</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:12px">`+[0,1,2,3,4].map(n => { const k = f+n, r = NATUR[k].r, [a,t,nat] = K[k];
      return `<div style="background:#3a2213;border:4px solid ${RAR[r].c};border-radius:18px;padding:8px 12px 10px;height:352px;box-sizing:border-box"><img src="${biom().F5.TIER[k][4]().toDataURL()}" style="height:132px;display:block;margin:0 auto"><div style="font-size:15px;color:${RAR[r].c}">${RN[r]}</div><div style="font-size:19px;font-weight:600;line-height:1.1">${SPECIES[k].n}</div><div style="font-size:23px;font-weight:700;color:#ffc53d;margin:4px 0 2px;line-height:1.1">${a}</div><div style="font-size:18.5px;line-height:1.2">${t}</div>${nat ? '' : '<div style="font-size:14px;color:#c9a57c;margin-top:4px">frei erfunden oder angelehnt</div>'}</div>`; }).join('')+'</div>').join(''); },[F[i],KRAFT]);
    await p.waitForTimeout(250); await p.screenshot({path:path.join(process.argv[2],`${i+1}.jpg`),type:'jpeg',quality:88}); }
  await b.close();
}
