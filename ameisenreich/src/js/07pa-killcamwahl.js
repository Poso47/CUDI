// ---------- Killcams ansehen, auswählen, ziehen (Vorlage: vorlagen/killcam/auswahl.jpg) ----------
// Alle zwölf hängen als Plakate da. Auch gesperrte lassen sich in voller Länge ansehen, sie stecken in den Juwelen
let kcSel = null;
const kcR = k => KCR.indexOf(k)/3|0, kcHat = k => cards.kc.includes(k), kcFehlt = () => KCR.filter(k => !kcHat(k)), kcOffen = () => aufAb('du',cards.won), KCQ = [.0005,.0002,.00007,.00002];   // Chance je Karte im Paket, fest nach Seltenheit: legendär ist überall am seltensten
// Chance je Seltenheit in einem Paket. Hat man eine Seltenheit voll, fällt nur ihre Chance weg, die anderen steigen nicht. Höchstens eine je Paket, nie doppelt
const kcVert = P => KCQ.map((w,r) => kcOffen() && kcFehlt().some(k => kcR(k) === r) ? w*P.n : 0), kcChance = P => kcVert(P).reduce((a,b) => a+b,0);
function kcZieh(P,y = Math.random()){ const q = kcVert(P); for (const r of [3,2,1,0]) if ((y -= q[r]) < 0){ const L = kcFehlt().filter(k => kcR(k) === r); return L[Math.random()*L.length|0]; } return null; }
const kcProz = w => (w*100).toLocaleString('de-DE',{maximumSignificantDigits:2})+'\u00a0%';
const kcBild = (k,css = '') => `<i class="tu t-kc_${k} kcb" style="${css}" aria-hidden="true"></i>`;
function kcImPaket(P,kopf){   // Abschnitt im Infofenster eines Juwels
  if (!kcChance(P)) return ''; const q = kcVert(P);
  return kopf('#ff8f7a','Killcams','sehr selten',cards.kc.length+' von '+KCR.length+' hast du')+`<p>So erledigt deine Königin die andere im Duell. Jede Karte im Paket ist ein Versuch. Antippen zeigt dir die Killcam.</p><div class="ta"><small>Seltenheit</small><small>in diesem Paket</small><small>hast du</small>${[3,2,1,0].map(r => `<b style="--f:${RFA[r]}">${RAR[r].n}</b><span>${q[r] ? kcProz(q[r]) : 'alle da'}</span><span>${KCR.filter(k => kcR(k) === r && kcHat(k)).length} von 3</span>`).join('')}</div><div class="kcz">${kcFehlt().reverse().map(k => `<button data-kv="${k}" class="s${kcR(k)}" style="--rc:${RFA[kcR(k)]}">${kcBild(k)}<b>${K3.SZ[k].n}</b><small>${RAR[kcR(k)].n}</small></button>`).join('')}</div>`;
}
function kcSchau(k,melde){   // Vorschau: die eigene Königin siegt, ausgewachsen
  const q = cards.queen, o = q === 'gather' ? 'warrior' : 'gather', n = KCS.bilder; kcSpiel(k,{q:o,st:5,e:''},{q,st:5,e:qeVon(q) || ''},() => { if (KCS.bilder === n && melde) melde('Die Vorschau läuft auf diesem Gerät gerade nicht.'); });
}
function kcGewonnen(w){   // Schritt beim Öffnen: die gezogene Killcam groß
  const k = w.x.kc, r = kcR(k); $('wabe').className = 'overlay wz1 r'+r; $('wbW').className = 'twand t-wand_'+['karten','blau','lila','gold'][r]; $('wbT').textContent = 'Neue Killcam!'; $('wbOk').textContent = 'Weiter';
  $('wbGrid').innerHTML = `<button class="kcg gr s${r}" data-kv="${k}" style="--rc:${RFA[r]}" aria-label="${K3.SZ[k].n} ansehen">${kcBild(k)}<i class="kcp"></i></button><p><b>${K3.SZ[k].n}</b>${RAR[r].n}. Auswählen kannst du sie bei deiner Königin.</p>`;
}
function renderKillcam(){
  if (!KCR.includes(kcSel)) kcSel = cards.ka; const k = kcSel, hat = kcHat(k), r = kcR(k), an = cards.ka === k, auf = kcOffen();
  const knopf = hat ? an ? ['','So siegt deine Königin','gruen'] : ['data-kw','So soll meine Königin siegen','gelb'] : auf ? ['data-kj','In Juwelen ziehen','gelb'] : ['','Ab Level '+AUFAB.du+' in Juwelen','grau'];
  setze($('kcL'),`<div class="bu"><div class="w kcl" data-id="gross" style="${tuP(16,2,404,326)}"><button class="kcg s${r}" data-kv="${k}" style="--rc:${RFA[r]}" aria-label="${K3.SZ[k].n} ansehen">${kcBild(k)}<i class="kcp"></i><span><b>${K3.SZ[k].n}</b><small>${RAR[r].n}</small></span></button><button class="kcw" ${knopf[0] || 'disabled'}>${preis(knopf[1],0,0,372,52,20,knopf[2])}</button></div>
  <div class="w kcr" data-id="alle" style="${tuP(432,2,396,326)}">${KCR.map((q,i) => `<button data-ks="${q}" class="s${kcR(q)}${kcHat(q) ? '' : ' zu'}" aria-pressed="${q === k}" aria-label="${K3.SZ[q].n}, ${RAR[kcR(q)].n}${kcHat(q) ? '' : ', noch nicht gezogen'}" style="--rc:${RFA[kcR(q)]};--d:${[-.8,.6,-.4,.9,-.6][i%5]}deg">${kcBild(q)}<b>${K3.SZ[q].n}</b>${kcHat(q) ? q === cards.ka ? '<i class="kch"></i>' : '' : '<i class="tu t-schloss kcs"></i>'}</button>`).join('')}</div></div>`);
}
const kcHinweis = t => { const L = $('kcL'); L.querySelector('.hinT')?.remove(); const x = document.createElement('p'); x.className = 'hinT'; x.textContent = t; L.appendChild(x); setTimeout(() => x.remove(),2600); };
$('kcL').addEventListener('click', e => { const s = e.target.closest('[data-ks]'), v = e.target.closest('[data-kv]');
  if (s){ kcSel = s.dataset.ks; sfx('click',.3); return renderKillcam(); } if (v) return kcSchau(v.dataset.kv,kcHinweis);
  if (e.target.closest('[data-kw]') && kcHat(kcSel)){ cardT.pull(); cards.ka = kcSel; saveCards(); sfx('good',.4); return renderKillcam(); }
  if (e.target.closest('[data-kj]')){ shopTab = 'waben'; packSel = -1; goPage('shop'); renderShop(); } });
for (const id of ['shopL','wbGrid']) $(id).addEventListener('click', e => { const v = e.target.closest('[data-kv]'); if (v) kcSchau(v.dataset.kv,toast); });
$('menu').addEventListener('click', e => { const b = e.target.closest('[data-kt]'); if (b && b.dataset.kt !== page()){ sfx('click',.3); goPage(b.dataset.kt,true); syncMenu(); } });
