/* Chat: i messaggi in testa, e la mappa. La domanda va a cercare nella carta giusta; se la carta cambia, cambia la risposta. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, V = document.querySelector('.vo');
  if (V && !calmo) {
    const DETTI = [['WhatsApp, 23:14', 'Do you have a table for four tomorrow night?', 'Yes, at 8 or 9:30 pm. Which do you prefer?'], ['Instagram, 7:02', 'Do you do blow-dries too?', 'Yes, Tuesday to Saturday. Shall I book you in?'], ['From the website, 1:40 pm', 'Is my car ready?', 'Almost: you can pick it up from 5 pm. I’ll message you when it’s ready.']];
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
  const elenco = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  let ora = 'orari', giro = 0; const scelto = { orari: 0, menu: 0, regole: 0 };

  // ogni voce di una carta ha la sua domanda: [domanda, risposta se accesa, risposta se spenta]
  const PIATTI = [['Is the pistachio pesto on tonight?', '', 'pistachio pesto'], ['Is the pasta with sardines on tonight?', '', 'pasta with sardines'], ['Is the caponata on tonight?', '', 'caponata']];
  const REGOLE = [['Can I bring my dog?', 'Of course, your dog is welcome.', 'I’m sorry, dogs aren’t allowed here.'], ['Can we bring our own cake?', 'Of course. We’ll keep it cool and serve it for you.', 'I’m sorry, we don’t serve desserts from outside.'], ['Do you take meal vouchers?', 'Yes, at lunch and at dinner.', 'No, we don’t take meal vouchers.']];
  const DOMANDE = { orari: () => `Are you open on ${nome(giorni[scelto.orari])}?`, menu: () => PIATTI[scelto.menu][0], agenda: () => 'A table for four on Saturday night?', regole: () => REGOLE[scelto.regole][0], tu: () => 'I’d like to have a party for forty people.' };
  const RISPOSTE = {
    orari() { const i = scelto.orari, g = giorni[i]; if (acceso(g)) return `Yes, we’re open on ${nome(g)} from 12 to 11 pm.`; const p = [1, 2, 3, 4, 5, 6].map(k => giorni[(i + k) % 7]).find(acceso); return p ? `No, we’re closed on ${nome(g)}s. We’re open on ${nome(p)}, 12 to 11 pm.` : 'No, we’re closed this week.'; },
    menu() { const i = scelto.menu; if (acceso(piatti[i])) return 'Yes, it’s on tonight. Shall I keep you a table?'; const a = PIATTI.filter((x, k) => k !== i && acceso(piatti[k])).map(x => x[2]); return a.length ? `It’s sold out tonight. But we have ${elenco(a)}.` : `It’s sold out tonight. Shall I message you when it’s back?`; },
    agenda() { const l = posti.filter(b => acceso(b) && !b.classList.contains('preso')).map(b => `${nome(b)}`); return l.length ? `Yes, I have a table for four at ${elenco(l)}. Which one shall I book?` : 'We’re full on Saturday. Shall I message you if a table opens up?'; },
    regole: () => REGOLE[scelto.regole][acceso(regole[scelto.regole]) ? 1 : 2],
    tu: () => 'For a party like that, I’ll put you in touch with Rosa. I’ve already messaged her: she’ll get back to you.' };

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
      if (ora === 'agenda' && !dopo) posti.filter(b => acceso(b) && !b.classList.contains('preso')).forEach(b => { const k = document.createElement('button'); k.type = 'button'; k.textContent = nome(b); k.onclick = () => { posti.forEach(x => x.classList.remove('preso')); b.classList.add('preso'); b.dataset.preso = 'for four'; rispondi(`Done: Saturday at ${nome(b)}, four people. See you then!`); }; scelte.append(k); });
      if (ora === 'tu') tu.textContent = '“A customer is asking about a party for forty. They’re waiting for you.”';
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
