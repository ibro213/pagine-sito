/* Chat: i messaggi in testa, e la mappa. La domanda va a cercare nella carta giusta; se la carta cambia, cambia la risposta. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, V = document.querySelector('.vo');
  if (V && !calmo) {
    const DETTI = [['WhatsApp, 23:14', 'Avete posto domani sera per quattro?', 'Sì, alle 20 o alle 21:30. Quale preferisci?'], ['Instagram, 7:02', 'Fate anche la messa in piega?', 'Sì, dal martedì al sabato. Ti prenoto?'], ['Dal sito, 13:40', 'La mia auto è pronta?', 'Quasi: la puoi ritirare dalle 17. Ti scrivo appena è pronta.']];
    const [d, r] = V.querySelectorAll('p'), attesa = ms => new Promise(s => setTimeout(s, ms)); let n = 0, vista = true;
    const visto = () => vista && !document.hidden ? Promise.resolve() : attesa(400).then(visto);
    V.classList.add('gira', 'chiede', 'risponde');
    new IntersectionObserver(e => { vista = e[0].isIntersecting; }).observe(V);
    (async () => { await attesa(4200); for (;;) { await visto(); V.classList.remove('chiede', 'risponde'); await attesa(520); n = (n + 1) % DETTI.length; d.firstElementChild.textContent = DETTI[n][0]; d.lastElementChild.textContent = DETTI[n][1]; r.firstElementChild.textContent = DETTI[n][2]; V.classList.add('chiede'); await attesa(800); V.classList.add('pensa'); await attesa(1750); V.classList.remove('pensa'); V.classList.add('risponde'); await attesa(4300); } })();
  }

  const S = document.querySelector('.bancone'); if (!S) return;
  const $ = q => S.querySelector(q), bn = $('.bn'), lui = $('.bn-lui'), ei = $('.bn-ei'), scelte = $('.bn-scelte'), filo = $('.bn-filo path'), perla = $('.bn-filo circle'), chiedi = [...S.querySelectorAll('.bn-chiedi button')], carte = Object.fromEntries([...S.querySelectorAll('.bn-c')].map(c => [c.dataset.c, c]));
  const giorni = [...carte.orari.querySelectorAll('button')], piatti = [...carte.menu.querySelectorAll('button')], posti = [...carte.agenda.querySelectorAll('button')], regole = [...carte.regole.querySelectorAll('button')], VOCI = { orari: giorni, menu: piatti, regole }, tu = carte.tu.querySelector('p');
  const acceso = b => (b.getAttribute('aria-pressed') || b.getAttribute('aria-checked')) === 'true', nome = b => b.querySelector('span')?.textContent || b.getAttribute('aria-label'), minu = s => s[0].toLowerCase() + s.slice(1);
  const elenco = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
  let ora = 'orari', giro = 0; const scelto = { orari: 0, menu: 0, regole: 0 };

  // ogni voce di una carta ha la sua domanda: [domanda, risposta se accesa, risposta se spenta]
  const PIATTI = [['Stasera c’è il pesto di pistacchio?', 'finito', 'il pesto di pistacchio'], ['Stasera c’è la pasta con le sarde?', 'finita', 'la pasta con le sarde'], ['Stasera c’è la caponata?', 'finita', 'la caponata']];
  const REGOLE = [['Posso portare il cane?', 'Certo, il cane è il benvenuto.', 'Mi dispiace, da noi i cani non possono entrare.'], ['Possiamo portare noi la torta?', 'Certo. La teniamo in fresco e la serviamo noi.', 'Mi dispiace, i dolci da fuori non li serviamo.'], ['Prendete i buoni pasto?', 'Sì, li prendiamo a pranzo e a cena.', 'No, i buoni pasto non li prendiamo.']];
  const DOMANDE = { orari: () => `Siete aperti ${minu(nome(giorni[scelto.orari]))}?`, menu: () => PIATTI[scelto.menu][0], agenda: () => 'Un tavolo per quattro, sabato sera?', regole: () => REGOLE[scelto.regole][0], tu: () => 'Vorrei fare una festa per quaranta persone.' };
  const RISPOSTE = {
    orari() { const i = scelto.orari, g = giorni[i]; if (acceso(g)) return `Sì, ${minu(nome(g))} siamo aperti dalle 12 alle 23.`; const p = [1, 2, 3, 4, 5, 6].map(k => giorni[(i + k) % 7]).find(acceso); return p ? `No, ${i === 6 ? 'la' : 'il'} ${minu(nome(g))} siamo chiusi. Ci trovi ${minu(nome(p))}, dalle 12 alle 23.` : 'No, questa settimana siamo chiusi.'; },
    menu() { const i = scelto.menu; if (acceso(piatti[i])) return 'Sì, stasera c’è. Vuoi che ti tenga un tavolo?'; const a = PIATTI.filter((x, k) => k !== i && acceso(piatti[k])).map(x => x[2]); return a.length ? `Stasera è ${PIATTI[i][1]}. Però ${a.length > 1 ? 'ci sono' : 'c’è'} ${elenco(a)}.` : `Stasera è ${PIATTI[i][1]}. Vuoi che ti scriva quando torna?`; },
    agenda() { const l = posti.filter(b => acceso(b) && !b.classList.contains('preso')).map(b => `alle ${nome(b)}`); return l.length ? `Sì, per quattro ho posto ${elenco(l)}. Quale ti segno?` : 'Sabato siamo al completo. Vuoi che ti scriva se si libera un tavolo?'; },
    regole: () => REGOLE[scelto.regole][acceso(regole[scelto.regole]) ? 1 : 2],
    tu: () => 'Per una festa così ti faccio parlare con Rosa. Le ho già scritto io: ti risponde lei.' };

  // il filo dalla domanda alla carta
  function tira(anima) {
    const r = bn.getBoundingClientRect(), a = lui.getBoundingClientRect(), c = carte[ora].getBoundingClientRect(), g = carte.orari.getBoundingClientRect().left - r.left, x1 = a.right - r.left + 8, y1 = a.top + a.height / 2 - r.top;
    // le carte in prima colonna si toccano di lato; per le altre il filo passa nel corridoio sopra
    const fianco = c.left - r.left < g + 9, x2 = g - 4, y2 = c.top - r.top + (fianco ? 36 : -10), m = Math.max(30, (x2 - x1) * .5), f = c.left - r.left + c.width / 2;
    filo.setAttribute('d', `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}` + (fianco ? '' : `L${f - 9} ${y2}Q${f} ${y2} ${f} ${y2 + 9}`));
    if (!anima || calmo) return; const l = filo.getTotalLength();
    filo.animate([{ strokeDasharray: `${l}`, strokeDashoffset: l }, { strokeDasharray: `${l}`, strokeDashoffset: 0 }], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)' });
    perla.style.offsetPath = `path('${filo.getAttribute('d')}')`; perla.animate([{ offsetDistance: '100%', opacity: 1 }, { offsetDistance: '0%', opacity: 1 }], { duration: 520, delay: 560, easing: 'cubic-bezier(.5,0,.3,1)' });
  }
  function rispondi(dopo) {
    const mio = ++giro, testo = dopo || RISPOSTE[ora](), scrivi = () => {
      if (mio !== giro) return; ei.classList.remove('cerca'); ei.textContent = testo;
      if (ora === 'agenda' && !dopo) posti.filter(b => acceso(b) && !b.classList.contains('preso')).forEach(b => { const k = document.createElement('button'); k.type = 'button'; k.textContent = nome(b); k.onclick = () => { posti.forEach(x => x.classList.remove('preso')); b.classList.add('preso'); b.dataset.preso = 'per quattro'; rispondi(`Fatto: sabato alle ${nome(b)}, quattro persone. A sabato!`); }; scelte.append(k); });
      if (ora === 'tu') tu.textContent = '«Un cliente chiede di una festa per quaranta persone. Aspetta te.»';
    };
    scelte.textContent = ''; if (calmo) return scrivi();
    ei.textContent = ''; ei.classList.add('cerca'); setTimeout(scrivi, dopo ? 420 : 1050);
  }
  function domanda(q, voce = 0) {
    ora = q; if (q in scelto) scelto[q] = voce; lui.textContent = DOMANDE[q](); chiedi.forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q && !voce)); for (const c in carte) carte[c].classList.toggle('ora', c === q);
    if (q !== 'tu') tu.textContent = tu.dataset.solito; posti.forEach(b => b.classList.remove('preso')); rispondi(); tira(true);
  }
  chiedi.forEach(b => b.addEventListener('click', () => { domanda(b.dataset.q); if (innerWidth < 901) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calmo ? 'auto' : 'smooth' }); }));
  // toccare una voce la cambia, e fa partire la domanda che la riguarda
  for (const c in carte) carte[c].addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.hasAttribute('aria-checked') ? 'aria-checked' : 'aria-pressed'; b.classList.remove('preso'); b.setAttribute(k, !acceso(b)); domanda(c, Math.max(0, VOCI[c]?.indexOf(b) ?? 0)); });
  new ResizeObserver(() => tira()).observe(bn); tira();
})();
