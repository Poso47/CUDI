// ---------- Der letzte Wille: Karminas Geist fragt nach dem Schlüpfen den Namen ab und führt durch die Anleitung der ersten Level ----------
// Der Spielername ist der Name der Königin. Er steht in settings.duelName und gilt auch im Duell.
const nameSauber = t => String(t || '').replace(/[<>&"\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').replace(/\s+/g,' ').trim().slice(0,14).trim();
const koenName = () => nameSauber(settings.duelName) || 'die junge Königin';
const mitName = t => t.replace(/\{name\}/g,koenName).replace(/^d/,'D');
const geistDa = () => !!(G && !G.demo && G.opts.mode === 'story' && G.opts.level < 3);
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
PRUEF_FRUEH.push(['Daten','Name der Königin', () => { if (nameSauber('  <b>Ze\u202era</b> ') !== 'bZera/b') throw Error('Name wird nicht gesäubert: '+nameSauber('  <b>Ze\u202era</b> ')); if (nameSauber('x'.repeat(40)).length !== 14) throw Error('Name zu lang'); }]);
