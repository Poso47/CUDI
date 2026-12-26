// ---------- Der letzte Wille: Karminas Geist fragt nach dem Schlüpfen den Namen ab und führt durch die Anleitung der ersten Level ----------
// Der Spielername ist der Name der Königin. Er steht in settings.duelName und gilt auch im Duell.
const nameSauber = t => String(t || '').replace(/[<>&"\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').replace(/\s+/g,' ').trim().slice(0,14).trim();
const koenName = () => nameSauber(settings.duelName) || 'die junge Königin';
const mitName = t => t.replace(/\{name\}/g,koenName).replace(/^d/,'D');
const geistDa = () => !!(G && !G.demo && G.opts.mode === 'story');   // sie gibt auch später die kurzen Hinweise
const GEIST = [
  'Du lebst. Gut. Ich nicht mehr. Heulen kannst du später. Ich habe noch <b>einen letzten Willen</b>, und der bist du.',
  'Eine Königin ohne Namen ist nur eine dicke Ameise. <b>Wie heißt du?</b>',
];
let geistEl = null; document.documentElement.style.setProperty('--geist',`url(${ASSETS.geist})`);
function geistZu(){ if (geistEl){ geistEl.remove(); geistEl = null; } $('rtutT')._t = null; if (revOn()) revHud(); }
function geistStart(){   // nur, solange noch kein Name da ist
  if (geistEl){ geistEl.remove(); geistEl = null; } if (nameSauber(settings.duelName)) return; hofStill(); rpan = null; let n = 0;
  const e = geistEl = document.createElement('div'); e.id = 'geist'; e.setAttribute('role','dialog'); e.setAttribute('aria-modal','true'); e.setAttribute('aria-label','Karminas letzter Wille');
  e.innerHTML = `<img src="${ASSETS.geist}" alt="Karminas Geist"><form class="gr" autocomplete="off"><p class="gt" id="geistT" aria-live="polite"></p><div class="gn" hidden><input id="geistN" maxlength="14" placeholder="Dein Name" aria-label="Dein Name. Im Duell sehen ihn andere." autocapitalize="words" autocomplete="off" spellcheck="false" enterkeyhint="done"></div><button class="gw" id="geistW" type="submit">Weiter</button></form>`;
  $('app').append(e); const T = $('geistT'), N = $('geistN'), W = $('geistW'); T.innerHTML = GEIST[0];
  e.querySelector('form').addEventListener('submit', v => { v.preventDefault();
    if (!n){ n = 1; T.innerHTML = GEIST[1]; e.querySelector('.gn').hidden = false; W.textContent = 'So heiße ich'; e.classList.add('frage'); N.focus({preventScroll:true}); return; }
    const k = nameSauber(N.value); if (!k){ N.classList.remove('leer'); void N.offsetWidth; N.classList.add('leer'); N.focus({preventScroll:true}); return; }
    settings.duelName = k; saveSettings(); N.blur(); window.scrollTo(0,0); sfx('good',.5); geistZu(); });
  N.addEventListener('input',() => N.classList.remove('leer')); if (cards.won) W.click();   // wer schon weiter ist, wird nur noch nach dem Namen gefragt
  revHud();
}
// ---------- Nach dem ersten Sieg: Karten und Schatzkammer in der Lobby. settings.fuehr = Schritt, 0 = fertig ----------
const FUEHR = [null,
  {p:'home',  z:'.lr.ka', t:'Nicht schlecht für den Anfang, {name}. Oben hast du noch mehr geerbt. Tippe auf <b>Karten</b>.'},
  {p:'cards', k:1, t:'Jede Karte ist eine Art. <b>Doppelte Karten</b> machen sie stärker. Mit dir kämpft nur, was im <b>Deck</b> liegt.'},
  {p:'home',  z:'.lr.sc', t:'Gut. Jetzt die <b>Schatzkammer</b>.'},
  {p:'shop',  z:'[data-ges]', k:1, t:'Jeden Tag liegt hier ein <b>Geschenk</b> für dich. Nimm es. Kaufen musst du nichts.'},
  {p:'home',  z:'#btnPlay', t:'Das reicht für den Anfang. Kommt etwas Neues, melde ich mich. Tippe auf <b>Spielen</b>.'},
];
function fuehrSetz(n){ settings.fuehr = n < FUEHR.length ? n : 0; saveSettings(); fuehrZeig(); }
const fuehrHtml = (t,k) => `<img src="${ASSETS.geist}" alt="Karminas Geist"><p>${t.replace(/\{name\}/g,esc(koenName()))}</p>${k ? '<button data-fw="w">Verstanden</button>' : ''}<button class="fx" data-fw="x" aria-label="Überspringen">×</button>`;
function fuehrEl(){ let e = $('fuehr'); if (e){ e.hidden = false; return e; } e = document.createElement('div'); e.id = 'fuehr'; e.setAttribute('aria-live','polite'); $('menu').append(e);
  e.addEventListener('click',v => { const b = v.target.closest('[data-fw]'); if (!b) return; if (e.dataset.neu){ nMerk(e.dataset.neu); return fuehrZeig(); } if (b.dataset.fw === 'x') return fuehrSetz(0); fuehrSetz(settings.fuehr+1); goPage('home',true); syncMenu(); }); return e; }
function fuehrZeig(){
  let e = $('fuehr'); document.querySelectorAll('.fzeig').forEach(q => q.classList.remove('fzeig')); let n = settings.fuehr | 0; if ($('menu').hidden || !FUEHR[n]) return neuZeig();
  const da = page(); if (da === FUEHR[n+1]?.p && da !== 'home') n++; else if (da === 'home' && FUEHR[n].p !== 'home') n++; else if (n === 5 && (da === 'map' || da === 'prep')) n = 0;   // wer selbst weitertippt, kommt auch weiter
  if (n !== settings.fuehr){ settings.fuehr = FUEHR[n] ? n : 0; saveSettings(); if (!settings.fuehr) return neuZeig(); } const F = FUEHR[n]; if (F.p !== da){ if (e) e.hidden = true; return; }
  e = fuehrEl(); e.dataset.neu = '';
  e.hidden = false; e.className = 'f_'+F.p+(n === 5 ? ' los' : ''); setze(e,fuehrHtml(F.t,F.k));
  if (F.z) for (const q of $('menu').querySelectorAll(F.z)) q.classList.add('fzeig');
}
PRUEF_FRUEH.push(['Daten','Name der Königin', () => { if (nameSauber('  <b>Ze\u202era</b> ') !== 'bZera/b') throw Error('Name wird nicht gesäubert: '+nameSauber('  <b>Ze\u202era</b> ')); if (nameSauber('x'.repeat(40)).length !== 14) throw Error('Name zu lang'); }]);
