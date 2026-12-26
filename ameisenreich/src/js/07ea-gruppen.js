// ---------- Kartengruppen: fünf Aufgaben, jede Karte trägt das Zeichen ihrer Gruppe, die Rückseite zeigt es groß ----------
const KIEFER = '<svg class="sy" viewBox="0 0 106 106" stroke="#1d0d08" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g transform="translate(53 56)" stroke-width="5"><path d="M-9 34C-34 27 -47 5 -40 -16C-36 -29 -25 -39 -10 -43C-17 -33 -20 -25 -18 -17L-8 -21L-14 -7L-3 -10L-9 5C-7 12 -5 17 0 21Z" fill="#c8452f"/><path d="M9 34C34 27 47 5 40 -16C36 -29 25 -39 10 -43C17 -33 20 -25 18 -17L8 -21L14 -7L3 -10L9 5C7 12 5 17 0 21Z" fill="#a83322"/><path d="M-33 6C-36 -8 -32 -19 -25 -27" fill="none" stroke="#f3a079" stroke-width="4.5"/><path d="M-19 25C-9 17 9 17 19 25C22 34 12 42 0 42C-12 42 -22 34 -19 25Z" fill="#8a2a1c"/></g></svg>';
const GRUPPE = {arb:{n:'Arbeiterin', s:'dig', f:'#c98d4c', d:'#a56a33'}, sam:{n:'Sammlerin', s:'food', f:'#8fae4a', d:'#6b8a31'}, kri:{n:'Kriegerin', s:KIEFER, f:'#e8b98a', d:'#c98c5c'}, ver:{n:'Verteidigerin', s:'wache', f:'#7fa9b8', d:'#5b8698'}, spa:{n:'Späherin', s:'spaehen', f:'#c9a6d2', d:'#a27fb0'}};
// Name auf der Karte: höchstens zwei Zeilen zu 13 Zeichen, längere Namen stehen kleiner da
function kartenName(k,t){ let z = 1, n = 0, w = 0; for (const T of t.replace(/&shy;/g,'\u00ad').split(/(?<=[ \u00ad])/)){ const l = T.trim().length; w = Math.max(w,l); if (n && n+l > 13){ z++; n = 0; } n += T.length; } return z > 2 || w > 13 ? `<span class="${z > 3 || w > 17 ? 'ln2' : 'ln1'}">${t}</span>` : t; }
const GR_K = Object.keys(GRUPPE);
function gruppe(k){ const t = NATUR[k].auf, a = t[0], sp = t.includes('spaehen'); return a === 'graben' || a === 'pflegen' || a === 'speichern' ? 'arb' : a === 'sammeln' ? sp ? 'spa' : 'sam' : a === 'kampf' ? sp ? 'spa' : 'kri' : a === 'spaehen' ? 'spa' : 'ver'; }
const grSym = g => GRUPPE[g].s[0] === '<' ? GRUPPE[g].s : sym(GRUPPE[g].s);
const grZ = k => `<i class="gz" role="img" aria-label="${GRUPPE[gruppe(k)].n}">${grSym(gruppe(k))}</i>`;
// Rückseite: bemaltes Feld mit unruhigem Tuscherand, das Zeichen groß, darunter die Gruppe
const RKF = ['M9 10C36 6 74 11 101 8C104 40 99 74 103 104C72 109 38 102 8 107C11 74 5 42 9 10Z','M7 8C40 12 70 5 103 10C99 42 105 70 100 106C68 102 40 109 10 104C6 72 12 40 7 8Z'];
function rueck(k){ const g = gruppe(k), G = GRUPPE[g], v = k.length%2; return `<span class="krs tu ${kBild(k)}" aria-hidden="true"><svg class="krsf" viewBox="0 0 110 114" preserveAspectRatio="none"><path d="${RKF[v]}" fill="${G.f}" stroke="#241019" stroke-width="3.6" stroke-linejoin="round"/><path d="${v ? 'M10 86C30 78 44 92 62 84C78 77 90 86 101 80L100 105C70 102 40 108 10 104Z' : 'M9 78C28 88 48 74 66 82C82 89 92 80 102 84L102 103C72 108 38 102 9 106Z'}" fill="${G.d}"/><path d="M20 22l9 -3M24 30l5 -2M84 20l7 4M86 66l6 -3M17 60l7 3" stroke="${G.d}" stroke-width="3.4" stroke-linecap="round"/></svg><i class="krsz">${grSym(g)}</i><b${G.n.length > 11 ? ' class="lang"' : ''}>${G.n}</b></span>`; }
// Pflichtrollen: wächst mit den freien Plätzen. Verlangt wird nur, wovon du eine Karte besitzt
function rollenFehlt(d,n){
  const da = new Set(d.map(gruppe)), hab = g => Object.keys(cards.c).some(k => cards.c[k] && NATUR[k] && gruppe(k) === g), F = [];
  if (!d.some(s => NATUR[s].auf.includes('graben'))) F.push('arb'); if (!d.some(s => !isZ(s) && NATUR[s].auf.includes('sammeln'))) F.push('sam');
  if (n >= 8){ for (const g of ['kri','ver','spa']) if (!da.has(g) && hab(g)) F.push(g); } else if (n >= 6 && !da.has('kri') && !da.has('ver') && (hab('kri') || hab('ver'))) F.push(hab('ver') && !hab('kri') ? 'ver' : 'kri');
  return F; }
const rollenTxt = (F,n) => !F.length ? '' : 'Deinem Deck fehlt '+F.map(g => (n < 8 && g === 'kri' ? 'eine Kriegerin oder Verteidigerin' : 'eine '+GRUPPE[g].n)).join(F.length > 2 ? ', ' : ' und ').replace(/, ([^,]*)$/,' und $1')+'.';
// Karte umdrehen: schmal werden, Seite wechseln, wieder breit werden
const drehK = (L,tun) => { L = L.filter(Boolean); if (!L.length || !L[0].animate || sanft()) return tun(); L.forEach(e => e.animate([{scale:'1 1'},{scale:'.03 1.04'}],{duration:110,easing:'ease-in'})); setTimeout(() => { tun(); L.forEach(e => e.isConnected && e.animate([{scale:'.03 1.04'},{scale:'1.05 1'},{scale:'1 1'}],{duration:230,easing:'ease-out'})); },105); };
let grSel = null;
$('grWahl').addEventListener('click', e => { const b = e.target.closest('[data-gr]'); if (!b) return; grSel = grSel === b.dataset.gr ? null : b.dataset.gr; cardSel = null; renderStory(); });
function grWahl(){ setze($('grWahl'),GR_K.map(g => `<button data-gr="${g}" aria-pressed="${grSel === g}" class="${grSel && grSel !== g ? 'weg' : ''}">${grSym(g)}${GRUPPE[g].n}</button>`).join('')); }
