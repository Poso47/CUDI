// ---------- Karminas Geist bis Level 50: Jede Neuheit erklärt er genau einmal ----------
// Gemerkt wird in settings.gs. Im Spiel: L = gibt es das in diesem Level, da = jetzt ist der Moment. In der Lobby: da = ist offen.
// Neue Gegner, Königinnen, Karten und Plätze leiten sich aus den Daten ab. Kommt etwas dazu, fehlt höchstens der Satz, und der Prüfpunkt unten meldet es.
const NFEIND = {
  earwig:'Ohrwürmer packen eine Kriegerin und halten sie fest. Kommt eine zweite dazu, lassen sie los. Schick nie eine allein.',
  firebug:'Feuerwanzen kommen als dichter Klumpen. In der Mitte triffst du kaum. Beiß von mehreren Seiten, dann bricht er auf.',
  roach:'Schaben schnappen Futter und rennen weg. Schütze dein Lager und schneide ihnen draußen den Weg ab.',
  bombard:'Glüht der Hinterleib, sprüht der Bombardierkäfer gleich kochend heiß. Stehen viele zusammen, trifft er alle. Verteile sie.',
  locust:'Heuschrecken fressen draußen jede Futterstelle kahl. Ernte vorher oder stelle sie dort mit {flag}.',
  wasp:'Wespen fliegen an deinen Wachen vorbei und holen Larven. Stell Kriegerinnen auf {wache} neben die Brut.',
  mantis:'Eine Gottesanbeterin wartet still am Weg. Achte auf ihre Augen. Eine Späherin entdeckt sie, bevor sie zuschlägt.',
  ironclad:'Der Panzerkäfer stellt sich tot und steht wieder auf. Tippe den liegenden an, dann beißen alle weiter.',
  termite:'Termiten sind klein, aber es sind viele. Greifst du ihren Hügel an, kommen alle heraus.',
  stag:'Der Hirschkäfer wirft alle, die vor ihm stehen, zur Seite. Von hinten und von den Seiten triffst du ihn viel härter.',
  mist:'Der Mistkäfer rollt eine Kugel in deinen Eingang. Dann kommt niemand rein oder raus. Tippe sie an, dann ziehen alle.',
  zikade:'Die Singzikade übertönt deinen Alarm. Deine Soldaten kommen später. Setze {flag} zuerst auf sie.',
  lauf:'Laufkäfer hetzen deine Sammlerinnen und fressen Futterstellen leer. Tippe einen an, dann rennen alle ins Nest.',
  toten:'Totengräber vergraben Gefallene und ziehen damit neue Käfer groß. Siehst du einen Erdhügel, tippe ihn schnell an.',
  grille:'Bebt die Erde, gräbt sich eine Maulwurfsgrille in dein Nest. Tippe die Stelle an, dann wartet ein Trupp auf sie.',
  raupe:'Diese Raupe riecht wie Brut. Deine Ameisen tragen sie selbst hinein. Tippe die rosa Raupe zwischen den Larven an.',
  libelle:'Libellen holen Trägerinnen aus der Luft. Säure vertreibt sie. Schick Spritzerinnen mit hinaus.',
  raub:'Die Raubwanze trägt tote Ameisen auf dem Rücken. Deine Wachen erkennen sie nicht. Tippe den wackelnden Haufen an.',
};
const NBOSS = {
  5:'Die Wolfsspinne jagt zu Fuß und kommt bis in dein Nest. Stell Kriegerinnen auf {wache}, an den Weg zu dir.',
  12:'Der Riesen-Ameisenlöwe sitzt im Sand, und sein Trichter wächst. Warte nicht zu lange. Säure trifft ihn vom Rand.',
  16:'Der Heuschrecken-Fürst ruft Nachschub, solange er lebt. Schlag zuerst auf ihn, nicht auf den Schwarm.',
  20:'Ihr Fangschlag trifft, bevor du blinzelst. Viele Wachen in engen Gängen, dann kommt sie nicht zu dir durch.',
  24:'Die Wespen-Königin ruft ihre Schwestern, solange sie lebt. Halte sie in langen Gängen auf.',
  27:'Der Eiserne Käfer schluckt fast jeden Biss. Hol Arten, die Panzer knacken, und lass ihn weit laufen.',
  30:'Die Termitenkönigin kommt nicht heraus. Du musst hinein. Zwei Burgen, beide müssen fallen.',
  35:'Der Hirschkönig bricht mit dem Geweih neue Löcher in deine Wände. Verlass dich heute nicht auf enge Gänge.',
  40:'Der Sandohrwurm gräbt sich den kurzen Weg zu dir. Nur Lehm hält ihn auf. Stell Wachen direkt neben dich.',
  44:'Die Rote Mordwanze heilt sich mit jedem Stich. Töte sie schnell oder gar nicht.',
  47:'Drei alte Bekannte, einer nach dem anderen. Heile dein Volk in jeder Pause.',
  49:'Das ist sie. Die Netzherrin. Sie hat mir alles genommen. Beiß jedes Netz durch, {name}, und dann sie.',
};
const nGegner = L => [...new Set([...(L.waves || []).map(w => w.k), ...(L.nests || []), ...(L.probe ? [L.probe.k] : []), ...(L.neu ? [L.neu] : [])])];
const NEUES = [   // Regeln der Welt, in der Reihenfolge, in der sie wichtig werden. Hitze, Winter, Marienkäfer, Sandtrichter, Zähmen und Larven erklärt RTUT mit Mitmach-Schritten
  {k:'nest',   L:L => !!L.nests, da:() => G.t > 12, t:'Neu: Nester. Setze {flag} auf das Nest da draußen, dann ziehen deine Kriegerinnen los. Sammle erst eine Truppe.'},
  {k:'regen',  L:L => (L.rainEvery || 999) <= 60, da:() => G.rain.on, t:'Regen wäscht jede Duftspur weg. Hört er auf, ziehst du sie neu.'},
  {k:'laus',   L:L => !!L.aphids, da:() => G.t > 14, t:'Siehst du die Blattläuse? Ihr Honigtau wächst nach. Das ist Futter, das nie leer wird.'},
  {k:'vorrat', L:L => L.goals.some(g => g.k === 'stock'), da:() => G.t > 16, t:'Heute zählt, was im Lager liegt, nicht, was du gesammelt hast. Gib nicht alles gleich aus.'},
  {k:'nacht',  L:(L,i) => kapOf(i) === 6, da:() => G.t > 10, t:'Hier unten wird es nie hell. Du gewöhnst dich daran. Ich musste auch.'},
  {k:'burg',   L:L => (L.nestX || 1) > 2, da:() => G.t > 20, t:'Das ist kein Nest, das ist eine Festung. Sie hält viel mehr aus als alles bisher.'},
  {k:'laub',   L:L => !!L.laub, da:() => G.t > gbZ(G.colonies[0]).wind, t:'Der Wind deckt dein Futter mit Laub zu. Deine Sammlerinnen räumen es weg. Manchmal sitzt etwas darunter.'},
  {k:'flut',   L:L => !!L.flut, da:() => !!gbZ(G.colonies[0]).fw || G.t > G.cfg.story.flut.t-90, t:'Der Fluss steigt. Das Wasser füllt die tiefsten Blöcke zuerst. Grab eine Grube unter deine Räume, dann läuft es dorthin.'},
  {k:'frost',  L:L => !!L.frost, da:() => !!gbZ(G.colonies[0]).rw || G.t > G.cfg.story.frost.t-60, t:'Schneesturm. Der Boden friert von oben her zu, und dort wächst keine Brut. Bring sie tiefer.'},
  {k:'netze',  L:L => !!L.netze, da:() => G.t > 14, t:'Ihre Netze. Auch in deinen Gängen. Sie bremsen jeden. Kriegerinnen beißen sie am schnellsten durch.'},
  ...Object.keys(NFEIND).map(f => ({k:'f_'+f, f, L:L => nGegner(L).includes(f), da:() => nKommt(f), t:NFEIND[f]})),
  ...Object.keys(NBOSS).map(b => ({k:'b_'+b, L:(L,i) => i === +b, da:() => { const L = G.cfg.story, R = G.colonies[0].rev; return L.boss ? G.t > bossT(L,R)-75 : G.t > 26; }, t:NBOSS[b]})),
];
// Ein Gegner wird erklärt, kurz bevor er kommt, oder wenn sein Nest schon draußen steht
function nKommt(f){ if (fnAn()) return G.t > 34 && ((G.cfg.story.nests || []).includes(f) || f === G.cfg.story.neu && G.t > 60) || (G.cfg.story.waves || []).some(w => w.k === f && G.t > w.t*REV.wt*1.3) || G.nests.some(n => n.k === f && n.known) || G.colonies[0].rev.waveOn && G.bugs.some(b => b.wave && b.k === f); const L = G.cfg.story, R = G.colonies[0].rev, w = waveAt(L,R.wave,R.wz); return !!(w && w.k === f && w.t-G.t < 50) || G.t > 34 && (L.nests || []).includes(f); }
const NLOB = [
  {k:'au', z:'.lr.au', p:'quests', da:() => cards.auf.includes('au'), t:'Drei <b>Aufgaben</b>, jeden Tag neu. Schaffst du sie, werden sie schwerer. So wie du.'},
  ...Object.keys(CARDS_NEU()).map(k => ({k:'c_'+k, p:'cards', z:'.lr.ka', da:() => !!cards.c[k], t:() => `Neue Karte: <b>${spName(k).replace(/\u00ad/g,'')}</b>. ${nSatz(NATUR[k].kann)}`})),
  ...PLATZ.map((n,i) => ({k:'p_'+n, p:'cards', z:'.lr.ka', da:() => cards.vl >= n, t:`Dein Deck hat jetzt <b>${5+i} Plätze</b>. Nimm eine Art mehr mit.`})),
  {k:'du', z:'.lr.du', p:'duel', da:() => cards.auf.includes('du'), t:'Das <b>Duell</b> ist offen. Dort wartet kein Käfer, sondern eine andere Königin. Fair ist da niemand.'},
  {k:'kc', p:'killcam', z:'.lq', da:() => cards.auf.includes('du'), t:'Besiegst du im Duell eine Königin, sieht man, wie deine sie erledigt. Alle zwölf <b>Killcams</b> kannst du dir bei deiner Königin ansehen.'},
  {k:'zahm', p:'cards', z:'.lr.ka', da:() => Object.keys(cards.c).some(isZ), t:'Dein erstes <b>gezähmtes Insekt</b>. Es steht jetzt im Insektenbuch bei den Karten. Fünfzig Felder, viel Spaß.'},
  {k:'larve', p:'cards', z:'.lr.ka', da:() => cards.lar.length > 0, t:'Du ziehst eine <b>unbekannte Larve</b> auf. Fütter sie und gewinne Level. Was sie wird, verrate ich nicht.'},
  {k:'zucht', p:'zucht', z:'.lr.ka', da:() => cards.vl >= AUFAB.zucht, t:'Bei den Karten ist die <b>Zucht</b> offen. Drei Generationen, dann hast du deine eigene Linie. Besiegte Feinde bringen das Erbgut dafür.'},
  {k:'mut', p:'zucht', z:'.lr.ka', da:() => cards.vl >= AUFAB.mut, t:'Neu bei den Karten: <b>Mutation</b>. Du reizt das Erbgut, eine von 16 kommt heraus. Welche, weiß niemand.'},
  {k:'kreuz', p:'zucht', z:'.lr.ka', da:() => cards.won+1 >= AUFAB.kreuz, t:'Neu bei den Karten: <b>Kreuzung</b>. Zwei verwandte Karten, ein Kind. Von der ersten das Wie, von der zweiten das Was.'},
  ...ERB_AB.map((n,i) => ({k:'e_'+n, p:'zucht', z:'.lr.ka', da:() => cards.vl >= n, t:i ? `Du darfst ein <b>${i+1}. Erbstück</b> tragen. Such es gut aus.` : 'Ein <b>Erbstück</b> für dich, bei den Karten in der Kammer. Es macht dich als Königin besser, nicht dein Volk.'})),
  ...Object.keys(RQ).filter(q => RQ[q].ab > 0).map(q => ({k:'q_'+q, p:'queen', z:'.lq', da:() => cards.vl >= RQ[q].ab, t:() => `Neue Königin: <b>${QUEENS[q].n}</b>. ${RQ[q].kann}`})),
  ...INHALT.map(([n,w],i) => i ? {k:'s_'+n, p:'shop', z:'.lr.sc', da:() => cards.vl >= n, t:`Die Schatzkammer hat dazugelernt. Ab jetzt steckt auch <b>${w}</b> in den Schätzen.`} : null).filter(Boolean),
];
function CARDS_NEU(){ const o = {}; for (const L of STORY) for (const k of [].concat(L.gibt || [])) o[k] = 1; delete o.rufa; delete o.campo; return o; }   // die ersten zwei erklärt schon die Führung
const nSatz = t => { const s = t.match(/^.*?[.!?](?=\s|$)/); return s && s[0].length > 45 ? s[0] : t.split(/(?<=[.!?])\s/).slice(0,2).join(' '); };
// Wer schon weiter ist, bekommt nichts Altes erklärt
function nStand(){ if (settings.gs && typeof settings.gs === 'object') return settings.gs; const s = settings.gs = {}; if (cards.won){ for (let i=0;i<cards.won;i++) for (const N of NEUES) if (N.L(STORY[i],i)) s[N.k] = 1; for (const N of NLOB) if (N.da()) s[N.k] = 1; } saveSettings(); return s; }
const nAn = () => !navigator.webdriver || /[?&#]neues/.test(location.href), nMerk = k => { nStand()[k] = 1; saveSettings(); };
// ---- Im Spiel: eine Sprechblase, die von selbst wieder geht. Sie kommt auch, wenn die Tipps zugeklappt sind
let nJetzt = null, nPause = 0;
function nSpiel(){
  if (!nAn() || !G || G.over || G.demo || G.opts.mode !== 'story' || G.opts.level < 1 || !G.colonies[0].rev) return nJetzt = null;
  if (nJetzt && (nJetzt.g !== G || G.t > nJetzt.bis)){ nJetzt = null; nPause = G.t+9; $('rtutT')._t = null; } if (nJetzt) return nJetzt;
  if (nPause > G.t+10) nPause = 0; if (G.t < nPause || rpan || modal) return null;
  const s = nStand(), i = G.opts.level, N = NEUES.find(n => !s[n.k] && n.L(STORY[i],i) && n.da()); if (!N) return null;
  nMerk(N.k); sfx('good',.25); return nJetzt = {g:G, k:N.k, t:N.t, bis:G.t+14};
}
function nWeg(){ if (!nJetzt) return false; nJetzt = null; nPause = G.t+6; $('rtutT')._t = null; revHud(); return true; }
// ---- In der Lobby: eins nach dem anderen, mit „Verstanden“
function neuZeig(){
  let e = $('fuehr'); if (!nAn() || $('menu').hidden || !cards.won){ if (e) e.remove(); return; } const s = nStand(), da = page();
  for (const N of NLOB) if (!s[N.k] && N.p === da && N.da() && e && e.dataset.neu === N.k){ nMerk(N.k); break; }   // selbst hingegangen
  const N = da === 'home' && NLOB.find(n => !s[n.k] && n.da()); if (!N){ if (e) e.remove(); return; }
  e = fuehrEl(); e.dataset.neu = N.k; e.className = 'los neu'+(N.k === 'du' ? ' rechts' : ''); setze(e,fuehrHtml(typeof N.t === 'function' ? N.t() : N.t,true));
  for (const q of $('menu').querySelectorAll(N.z)) q.classList.add('fzeig');
}
PRUEF_FRUEH.push(['Daten','Geist erklärt jede Neuheit', () => {
  const alle = new Set(STORY.flatMap(nGegner)); for (const f of alle) if (!NFEIND[f]) throw Error('Kein Satz für Gegner '+f); for (const i of BOSSL()) if (!NBOSS[i]) throw Error('Kein Satz für Prüfung in Level '+(i+1));
  const k = [...NEUES,...NLOB].map(n => n.k); if (new Set(k).size !== k.length) throw Error('Schlüssel doppelt'); for (const n of NEUES) if (!STORY.some((L,i) => n.L(L,i))) throw Error('Kommt nie vor: '+n.k);
  for (const n of NLOB){ const t = typeof n.t === 'function' ? n.t() : n.t; if (/undefined|null/.test(t) || t.length > 190) throw Error('Text '+n.k+': '+t); } for (const n of NEUES) if (n.t.length > 150) throw Error('Zu lang: '+n.k); }]);
