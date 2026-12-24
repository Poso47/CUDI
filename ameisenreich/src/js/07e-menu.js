// ---------- Bereich vor dem Spiel: eine Seite je Aufgabe, immer nur ein Hauptknopf ----------
let pgStack = [], cardSel = 'lasius', kapSel = null;
const page = () => $('menu').dataset.pg;
function goPage(p, fresh){ if (!fresh && p !== page()) pgStack.push(page()); $('menu').dataset.pg = p; if (p !== 'map') kapSel = null;
  document.querySelectorAll('#menu .pg').forEach(s => { s.hidden = s.dataset.p !== p; }); if (!fresh) syncMenu(); renderDuel(); renderDDeck(); }
$('menu').addEventListener('click', e => { const g = e.target.closest('[data-go]'), b = e.target.closest('[data-back]'), k = e.target.closest('[data-kap]');
  if (g){ if (g.id === 'btnPlay'){ settings.story = Math.min(cards.won,STORY.length-1); saveSettings(); } goPage(g.dataset.go); } else if (b){ const p = pgStack.pop() || 'home'; goPage(p,true); syncMenu(); } else if (k && !k.disabled){ kapSel = kapNow()+(+k.dataset.kap); const K = KAP[kapSel]; settings.story = Math.min(K.bis, Math.max(K.von, Math.min(cards.won,STORY.length-1))); saveSettings(); renderStory(); } });
const kapNow = () => kapSel ?? kapOf(settings.story);
const deckOk = d => d.length && d.some(s => !isZ(s) && NATUR[s].auf.includes('sammeln')) && d.some(s => NATUR[s].auf.includes('graben'));
const lvTxt = k => { const v = lvInfo(k); return `<b>Stufe ${v.lv}</b>${v.lv > 1 ? ` · ${Math.round((lvF(k)-1)*100)} % stärker` : ''}<span class="xp"><i style="width:${Math.round(v.p*100)}%"></i></span>${v.max ? 'Höchste Stufe für Rang '+cards.rang+'. Der nächste Rang kommt mit der Prüfung am Kapitelende.' : `Noch ${v.noch} ${v.noch > 1 ? 'doppelte Karten' : 'doppelte Karte'} bis Stufe ${v.lv+1}. Jede Stufe macht sie in allem 12 % besser.`}`; };
if (settings.story == null) settings.story = 0;
const QPIC = {};
function queenPic(k){   // Königin als Bild: großer Hinterleib in ihrer Farbe, Krone
  if (QPIC[k]) return QPIC[k]; const set = antSprites(QUEENS[k].c,'lasius'); if (!set.photo) return '';
  const fr = set.soldier[0], c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), s = 142/fr.width;
  x.save(); x.translate(80,88); x.rotate(-Math.PI/2); x.scale(s,s*1.18); x.drawImage(fr,-fr.width/2,-fr.height/2); x.restore();
  x.fillStyle = '#ffd35a'; x.strokeStyle = '#4a2a08'; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); x.moveTo(56,34); x.lineTo(52,8); x.lineTo(67,20); x.lineTo(80,4); x.lineTo(93,20); x.lineTo(108,8); x.lineTo(104,34); x.closePath(); x.fill(); x.stroke();
  return QPIC[k] = c.toDataURL();
}
const bossPic = i => { const kb = STORY[i].king ? STORY[i].king.k : STORY[i].nestX > 2 ? STORY[i].nests[0] : null; if (kb) return `<img src="${insSprite(kb,3,1).toDataURL()}" alt="">`; if (STORY[i].lion) return '<i class="pitpic"></i>'; const s = spiderSprites()[0]; return s && s.toDataURL ? `<img src="${s.toDataURL()}" alt="">` : ''; };
let cardArt = 'ameise';
const kcard = (k,extra='') => `<button class="kc r${NATUR[k].r}${isZ(k) ? ' zahm' : ''}${famGold(k) ? ' fgold' : ''}" ${extra} style="--rc:${RAR[NATUR[k].r].c}"><img src="${antPic(k)}" alt=""><b>${spName(k)}</b><small>${taskTxt(k)}</small><i class="rs">${RAR[NATUR[k].r].s}</i></button>`;
const foes = L => [...new Set([...(L.waves || []).map(w => w.k), ...(L.nests || []), ...(L.herd ? ['ladybug'] : [])])].map(k => INSECTS[k].pl).concat(L.pits ? ['Ameisenlöwen'] : [], L.lion ? ['der Riesen-Ameisenlöwe'] : [], L.beetles ? ['Laufkäfer'] : [], L.king ? [L.king.n] : L.boss ? ['die Wolfsspinne'] : []);
function renderStory(){
  if (settings.story > cards.won || settings.story >= STORY.length) settings.story = Math.min(cards.won, STORY.length-1);
  const i = settings.story, L = STORY[i], fix = L.deck, kn = kapNow(), K = KAP[kn], n = K.bis-K.von+1, max = rvn();
  cards.deck = cards.deck.filter(k => cards.c[k]).slice(0,max); if (!RQ[cards.queen] || !qFree(cards.queen)) cards.queen = 'fertile'; const Q = cards.queen;
  // Start: Neues taucht erst auf, wenn es gebraucht wird
  $('homeSub').textContent = cards.won ? `Kapitel ${kapOf(Math.min(cards.won,STORY.length-1))+1} · ${KAP[kapOf(Math.min(cards.won,STORY.length-1))].n} · Rang ${cards.rang}` : 'Führe dein Volk vom ersten Krümel zur Herrschaft.';
  $('playInfo').textContent = cards.won >= STORY.length ? 'Alle Level geschafft' : `Level ${Math.min(cards.won,STORY.length-1)+1} von ${STORY.length} · ${STORY[Math.min(cards.won,STORY.length-1)].n}`;
  $('homeNav').innerHTML = (cards.won ? `<button data-go="cards"><img src="${antPic(cards.deck[0] || 'lasius')}" alt=""><b>Karten</b></button>` : '')+(cards.won ? `<button data-go="shop"><i class="comb"></i><b>Shop</b></button>` : '')+(duelFree() ? '<button data-go="duel"><i class="vs">VS</i><b>Duell</b></button>' : '')+'<button data-go="more"><i class="dots"></i><b>Mehr</b></button>';
  // Levelkarte
  const B = BIOMES[K.biome], src = ASSETS[B.tex || 'ground_summer'], pt = j => [9+j*81/(n-1), 50+(j%2 ? -20 : 16)];
  $('mapT').textContent = K.n; $('kapN').textContent = 'Kapitel '+(kn+1); $('kapP').disabled = kn === 0; $('kapX').disabled = kn >= KAP.length-1 || KAP[kn+1].von > cards.won;
  let d = ''; for (let j=0;j<n;j++){ const [x,y] = pt(j); if (!j) d = `M${x} ${y}`; else { const [a,b] = pt(j-1), m = (a+x)/2; d += ` C${m} ${b} ${m} ${y} ${x} ${y}`; } }
  $('storyList').innerHTML = `<div class="mbg" style="background-image:url(${src});filter:${B.grade || 'none'}"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}"/></svg>`+STORY.slice(K.von,K.bis+1).map((q,j) => { const k = K.von+j, [x,y] = pt(j), st = k > cards.won ? 'lock' : k < cards.won ? 'done' : 'now';
    return `<button class="node ${st} ${j === n-1 ? 'boss' : ''}" data-st="${k}" aria-pressed="${i === k}" aria-label="Level ${j+1}: ${q.n}${st === 'lock' ? ', gesperrt' : ''}" style="left:${x}%;top:${y}%" ${st === 'lock' ? 'disabled' : ''}>${j === n-1 ? bossPic(k) : `<b>${j+1}</b>`}</button>`; }).join('');
  $('storyBrief').innerHTML = `<h3>${L.n}</h3><p>${L.story}</p>${L.gibt || L.wabe ? `<p class="rew">${i < cards.won ? 'Belohnung schon erhalten' : 'Belohnung: '+[L.gibt ? 'Karte '+SPECIES[L.gibt].n : '', L.wabe ? '3 Zufallskarten' : ''].filter(Boolean).join(' und ')}</p>` : ''}`;
  $('btnNext').textContent = fix ? 'Level starten' : 'Weiter';
  // Vorbereitung
  $('prepT').textContent = L.n; const f = foes(L); $('prepFoe').innerHTML = f.length ? 'Dich erwarten: <b>'+f.join(', ')+'</b>' : '';
  const zu = platzAb(), felder = max+(zu ? 1 : 0); $('deckNow').className = 'slots'+(felder > 5 ? ' eng' : ''); $('deckNow').style.setProperty('--n', Math.ceil(felder/2));
  $('deckNow').innerHTML = `<button class="kc qslot" data-go="queen" style="--rc:${QUEENS[Q].c}"><img src="${queenPic(Q)}" alt=""><b>${QUEENS[Q].n}</b><small>Ändern</small></button>`+Array.from({length:max},(_,j) => cards.deck[j] ? kcard(cards.deck[j],`data-out="${cards.deck[j]}"`) : '<div class="kc empty"><b>Frei</b></div>').join('')+(zu ? `<div class="kc empty zu"><i class="schloss"></i><b>nach Level ${zu}</b></div>` : '');
  const nrv = (!fix && L.goals.find(g => g.k === 'rv') || {v:0}).v, platz = revArten(cards.deck).length >= nrv, ok = deckOk(cards.deck) && platz, full = cards.deck.length >= max, rest = Object.keys(NATUR).filter(k => cards.c[k] && !cards.deck.includes(k)); $('prepWarn').textContent = ok ? '' : !platz ? 'Dieses Level braucht '+nrv+' '+(nrv > 1 ? 'kämpfende Arten' : 'kämpfende Art')+' mit eigenem Revier.' : 'Es fehlt noch eine Art, die '+(cards.deck.some(s => NATUR[s].auf.includes('sammeln')) ? 'gräbt.' : 'sammelt.');
  $('stripL').textContent = !rest.length ? 'Alle deine Karten sind im Deck' : full ? 'Zum Tauschen zuerst oben eine Karte antippen' : 'Antippen, um eine Art ins Deck zu nehmen';
  $('deckStrip').innerHTML = rest.map(k => kcard(k,`data-in="${k}" ${full ? 'disabled' : ''}`)).join(''); $('btnStory').disabled = !ok;
  // Karten
  famCheck(); $('cardsQ').hidden = cards.won < 3; renderShop();
  $('cardsH').textContent = Object.keys(cards.c).length+' von '+Object.keys(NATUR).length+' gefunden · Rang '+cards.rang;
  const art = cardArt === 'tier'; document.querySelectorAll('#cardArt button').forEach(b => b.setAttribute('aria-pressed',String((b.dataset.ca === 'tier') === art)));
  $('larven').hidden = !cards.lar.length && !art; $('larven').innerHTML = (art ? `<p style="--rc:#ffc53d"><b>Familien ${cards.fam.length} von 10</b> je volle Familie einmal ${FAM_N} Nektar und Goldrahmen</p>` : '')+cards.lar.map(l => { const n = LT.futter[l.r], s = l.f >= n; return `<p style="--rc:${RAR[l.r].c}"><b>${['Glatte','Haarige','Stachelige','Goldene'][l.r]} Larve</b> ${s ? 'verpuppt, noch '+(LT.level[l.r]-l.lv)+' Level' : l.f+' von '+n+' Futter'}</p>`; }).join('');
  $('cardGrid').innerHTML = Object.keys(NATUR).filter(k => isZ(k) === art).sort((a,b) => (!!cards.c[b]-!!cards.c[a]) || NATUR[a].r-NATUR[b].r).map(k => { const own = cards.c[k], r = RAR[NATUR[k].r]; return `<button class="kc r${NATUR[k].r}${art ? ' zahm' : ''}${famGold(k) ? ' fgold' : ''} ${own ? '' : 'no'} ${cards.deck.includes(k) ? 'ind' : ''}" data-kc="${k}" aria-pressed="${cardSel === k}" style="--rc:${r.c}"><img src="${antPic(k)}" alt=""><b>${own ? SPECIES[k].n : art ? ZFAM[SPECIES[k].zahm].n : 'Unbekannt'}</b><small>${r.s} ${own ? 'Stufe '+cardLv(k) : r.n}</small></button>`; }).join('');
  const k = cardSel, N = NATUR[k], own = cards.c[k], inD = cards.deck.includes(k);
  $('cardInfo').innerHTML = own ? `<div class="scroll"><h3>${SPECIES[k].n}</h3><p class="lat"><i>${SPECIES[k].latin}</i> ${rarTag(k)}</p><p><b>${taskTxt(k)}</b> · ${isW(k) ? 'bis zu '+wMax(k)+(wMax(k) > 1 ? ' Tiere' : ' Tier')+', kein Revier' : isR(k) ? 'Revier ab '+N.min+' Blöcken, '+(N.je >= 1 ? N.je+' je Block' : '1 auf 2 Blöcken') : 'lebt bei der Königin, kein Revier'} · ${N.cost} Futter</p><p>${N.kann}</p><p class="lvl">${lvTxt(k)}</p><details><summary>In der Natur</summary><p>${N.natur}</p></details></div><button class="go" data-deck="${k}" ${!inD && full ? 'disabled' : ''}>${inD ? 'Aus dem Deck nehmen' : full ? 'Deck ist voll' : 'Ins Deck nehmen'}</button>` : `<h3>Unbekannte Art</h3><p>${rarTag(k)}</p><p>${isZ(k) ? 'Aus der Familie '+ZFAM[SPECIES[k].zahm].n+'. Du bekommst diese Karte nur durch Zähmen ab Level '+ZAB+' oder aus einer unbekannten Larve ab Level '+LAB+'.' : HAUPT.includes(k) ? 'Diese Karte bekommst du nur in einer Prüfung.' : 'Diese Karte kann in jeder Belohnung mit Zufallskarten stecken.'}</p>`;
  // Königinnen
  $('queenGrid').innerHTML = Object.keys(RQ).map(q => { const fr = qFree(q); return `<button class="kc ${fr ? '' : 'no'}" data-rq="${q}" aria-pressed="${q === Q}" style="--rc:${QUEENS[q].c}" ${fr ? '' : 'disabled'}><img src="${queenPic(q)}" alt=""><b>${QUEENS[q].n}</b><small>${fr ? (q === Q ? 'Gewählt' : 'Wählen') : 'nach Level '+RQ[q].ab}</small></button>`; }).join('');
  $('queenInfo').innerHTML = `<h3>${QUEENS[Q].n}</h3><p>${RQ[Q].kann}</p><details><summary>In der Natur</summary><p>${RQ[Q].natur}</p></details>`;
}
$('storyList').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b && !b.disabled){ settings.story = +b.dataset.st; saveSettings(); renderStory(); } });
$('cardArt').addEventListener('click', e => { const b = e.target.closest('[data-ca]'); if (!b) return; cardArt = b.dataset.ca; cardSel = Object.keys(NATUR).find(k => isZ(k) === (cardArt === 'tier') && cards.c[k]) || (cardArt === 'tier' ? 'w0' : 'lasius'); renderStory(); });
$('btnNext').addEventListener('click', () => { if (STORY[settings.story].deck) beginStory(settings.story); else goPage('prep'); });
$('btnStory').addEventListener('click', () => beginStory(settings.story));
function deckTap(k){ const i = cards.deck.indexOf(k); if (i >= 0) cards.deck.splice(i,1); else if (cards.deck.length < rvn()) cards.deck.push(k); saveCards(); renderStory(); }
$('deckNow').addEventListener('click', e => { const b = e.target.closest('[data-out]'); if (b) deckTap(b.dataset.out); });
$('deckStrip').addEventListener('click', e => { const b = e.target.closest('[data-in]'); if (b && !b.disabled) deckTap(b.dataset.in); });
$('cardGrid').addEventListener('click', e => { const b = e.target.closest('[data-kc]'); if (b){ cardSel = b.dataset.kc; renderStory(); } });
$('cardInfo').addEventListener('click', e => { const b = e.target.closest('[data-deck]'); if (b && !b.disabled) deckTap(b.dataset.deck); });
$('queenGrid').addEventListener('click', e => { const b = e.target.closest('[data-rq]'); if (b && !b.disabled){ cards.queen = b.dataset.rq; saveCards(); renderStory(); } });
