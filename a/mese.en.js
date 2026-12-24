/* Il mese dei social: i giorni passano da soli, si fermano dove serve il tuo sì, e il mese dopo cambia secondo i numeri. */
(() => {
  // i segni in testa seguono appena il puntatore
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, sg = document.querySelector('.sg');
  if (sg && !calmo && matchMedia('(hover: hover)').matches) { let x = 0, y = 0, ax = 0, ay = 0, r = 0; const va = () => { ax += (x - ax) * .07; ay += (y - ay) * .07; sg.style.setProperty('--mx', ax.toFixed(3)); sg.style.setProperty('--my', ay.toFixed(3)); r = Math.abs(x - ax) + Math.abs(y - ay) > .002 ? requestAnimationFrame(va) : 0; }; document.querySelector('.te-social').addEventListener('pointermove', e => { x = e.clientX / innerWidth * 2 - 1; y = e.clientY / innerHeight * 2 - 1; r ||= requestAnimationFrame(va); }); }

  const S = document.querySelector('.mese'); if (!S) return;
  const $ = q => S.querySelector(q), D = JSON.parse($('script[type="application/json"]').textContent), celle = [...S.querySelectorAll('.cm-celle>i')], numeri = [...S.querySelectorAll('.cm-celle>b')], pezzi = [...S.querySelectorAll('.cm-p')];
  const lato = $('.cm-lato'), foto = $('.cm-foto img'), film = $('.cm-foto video'), dida = $('.cm-dida strong'), segni = [...S.querySelectorAll('.cm-dida .cm-s')], passi = [...S.querySelectorAll('.cm-passi li')], dice = $('.cm-dice p'), chiede = $('.cm-chiede'), conti = $('.cm-conti'), corsa = $('.cm-curva input'), palla = $('.cm-palla'), linea = $('.cm-linea'), via = $('.cm-via'), pieno = $('.cm-pieno');
  const PESO = { cucina: 1, persone: .66, sala: .42 }, FORMA = { reel: 1, post: .5, storia: .3 }, A = foto.getAttribute('src').replace(/c-\w+\.webp$/, '');
  let mese = 0, giorno = 1, si = false, scelto = null, mostrato = '', auto = false, visto = false, curva = [], piani = D.m.map(m => Object.entries(m).map(([g, k]) => ({ g: +g, k })));
  const maiuscola = s => s[0].toUpperCase() + s.slice(1), nomeGiorno = g => D.g[(g - 1) % 7], attende = p => !mese && p.k === D.attesa && !si, uscito = p => giorno >= p.g + .35 && !attende(p);

  // chi ti vede: ogni uscita dà una spinta che poi si posa; quello che non esce non spinge
  function calcola() {
    const f = g => { let y = 7 + mese * 14 + g * (.85 + mese * .3); for (const p of piani[mese]) { const t = g - p.g - .3; if (t > 0 && !attende(p)) { const [tipo, cosa] = D.p[p.k], w = 40 * PESO[cosa] * FORMA[tipo], u = t / 1.5; y += w * u * u * Math.exp(2 - 2 * u) + w * .07 * Math.min(1, t / 4); } } return y; };
    curva = Array.from({ length: 217 }, (_, i) => { const g = 1 + i / 8; return [(g - 1) / 27 * 1000, 126 - Math.min(120, f(g))]; });
    via.setAttribute('d', 'M' + curva.map(c => c.map(n => n.toFixed(1)).join(' ')).join('L'));
  }
  const alto = g => { const i = Math.max(0, Math.min(215.999, (g - 1) * 8)), n = Math.floor(i); return curva[n][1] + (curva[n + 1][1] - curva[n][1]) * (i - n); };

  function mostra(p) {
    const [tipo, , titolo] = D.p[p.k], fermo = attende(p), fuori = uscito(p);
    if (mostrato !== p.k + mese) {
      mostrato = p.k + mese; foto.src = `${A}c-${p.k}.webp`; dida.textContent = titolo; film.classList.remove('va'); film.pause(); clearTimeout(mostra.t);
      segni[1].style.display = tipo === 'reel' ? '' : 'none'; segni[2].style.display = tipo === 'storia' ? 'none' : '';
      if (tipo === 'reel' && !calmo) mostra.t = setTimeout(() => { film.src = `${A}c-${p.k}.mp4`; film.play().then(() => film.classList.add('va')).catch(() => {}); }, 420);
    }
    const passo = fermo ? 2 : fuori ? (giorno > p.g + 2 ? 4 : 3) : 3;
    passi.forEach((l, i) => { l.classList.toggle('fatto', i < passo || fuori && i === 4 && passo === 4); l.classList.toggle('ora', i === passo && !(fuori && passo === 4)); });
    const q = `${nomeGiorno(p.g)} ${p.g}`, ora = tipo === 'storia' ? 'at 12 pm' : 'at 6 pm';
    const testo = fermo ? (giorno > p.g + .4 ? `It was due on ${q}. Without your yes, it stays in.` : `Ready for ${q}. Do you like it?`)
      : fuori ? `${maiuscola(D.t[tipo])} out on ${q}, ${ora}. We published it for you.`.replace('Storia uscito', 'Storia uscita').replace('Lo abbiamo pubblicato noi', tipo === 'storia' ? 'L’abbiamo pubblicata noi' : 'Lo abbiamo pubblicato noi')
      : `Approved. Goes out on ${q}, ${ora}.`;
    if (dice.textContent !== testo) dice.textContent = testo;
    chiede.hidden = !fermo;
    pezzi.forEach(e => e.classList.toggle('scelto', e.dataset.k === p.k));
  }
  function disegna() {
    const n = Math.floor(giorno + .02), P = piani[mese], fine = giorno >= 27.98 && !scelto;
    celle.forEach((c, i) => { const p = P.find(p => p.g === i + 1); c.classList.toggle('oggi', i + 1 === n); numeri[i].classList.toggle('oggi', i + 1 === n); numeri[i].classList.toggle('su', !!p && D.p[p.k][0] === 'reel'); });
    pezzi.forEach(e => { const p = P.find(p => p.k === e.dataset.k); if (p) { e.classList.toggle('uscito', uscito(p)); e.classList.toggle('attende', attende(p) && giorno >= p.g - 1.2); } });
    const x = (giorno - 1) / 27 * 1000, y = alto(giorno), tratto = 'M' + curva.filter(c => c[0] < x).concat([[x, y]]).map(c => c.map(v => v.toFixed(1)).join(' ')).join('L');
    linea.setAttribute('d', tratto); pieno.setAttribute('d', `${tratto}L${x.toFixed(1)} 130L0 130Z`); palla.style.left = x / 10 + '%'; palla.style.top = y / 1.3 + '%';
    corsa.value = giorno; corsa.setAttribute('aria-valuetext', `${nomeGiorno(n)} ${n}`);
    lato.classList.toggle('conti', fine); conti.hidden = !fine;
    if (fine) { chiede.hidden = true; conti.querySelector('p').textContent = mese ? 'And so on every month: we keep what people like and change the rest.' : 'Videos from the kitchen. Next month we make more of them.'; conti.querySelector('.cm-dopo').textContent = mese ? 'Start again' : 'Go to next month'; }
    else { const ferma = P.find(p => attende(p) && giorno >= p.g - .3), ultimi = P.filter(p => p.g <= giorno + .2); mostra(P.find(p => p.k === scelto) || (ferma && giorno < ferma.g + 2.2 ? ferma : ultimi[ultimi.length - 1] || P[0])); }
  }

  // i giorni che passano da soli, finché non serve qualcuno
  let t0 = 0;
  function passa(t) {
    if (!auto) return; const dt = Math.max(0, Math.min(.05, (t - t0) / 1000)); t0 = t;
    const muro = piani[mese].find(p => attende(p)), fin = muro && giorno <= muro.g + .01 ? muro.g : 28;
    giorno = Math.min(fin, giorno + dt * 2.3); disegna();
    if (giorno >= fin) auto = false; else requestAnimationFrame(passa);
  }
  const parti = () => { scelto = null; if (calmo) { const m = piani[mese].find(p => attende(p)); giorno = m && giorno <= m.g ? m.g : 28; return disegna(); } auto = true; t0 = performance.now(); requestAnimationFrame(passa); };

  corsa.addEventListener('input', () => { auto = false; scelto = null; giorno = +corsa.value; disegna(); });
  pezzi.forEach(e => e.addEventListener('click', () => { auto = false; scelto = e.dataset.k; disegna(); if (innerWidth < 901) { const r = lato.getBoundingClientRect(); if (r.top > innerHeight * .7) lato.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' }); } }));
  function sposta(cambia) {
    const prima = new Map(pezzi.map(e => [e, e.getBoundingClientRect()])); cambia();
    pezzi.forEach(e => {
      const p = piani[mese].find(p => p.k === e.dataset.k); if (!p) return;
      e.style.gridArea = `${Math.floor((p.g - 1) / 7) + 1}/${(p.g - 1) % 7 + 1}`; e.setAttribute('aria-label', `${nomeGiorno(p.g)} ${p.g}, ${D.t[D.p[p.k][0]].toLowerCase()}: ${D.p[p.k][2]}`);
      if (calmo) return; const a = prima.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)`, zIndex: 4 }, { transform: 'none', zIndex: 4 }], { duration: 850, delay: p.g * 14, fill: 'backwards', easing: 'cubic-bezier(.3,.8,.2,1)' });
    });
    calcola();
  }
  $('.cm-si').addEventListener('click', () => { si = true; calcola(); disegna(); if (giorno < 27.9) parti(); });
  $('.cm-no').addEventListener('click', e => { const p = piani[0].find(p => p.k === D.attesa); if (p.g !== 19) { sposta(() => { p.g = 19; }); e.target.hidden = true; if (giorno < 19) giorno = 19; disegna(); $('.cm-si').focus({ preventScroll: true }); } });
  $('.cm-dopo').addEventListener('click', () => {
    const avanti = !mese;
    sposta(() => { mese = avanti ? 1 : 0; if (!avanti) { si = false; piani[0].find(p => p.k === D.attesa).g = 18; $('.cm-no').hidden = false; }
      // chi non torna il mese dopo lascia il posto a un pezzo nuovo
      const servono = piani[mese].map(p => p.k), via = pezzi.filter(e => !servono.includes(e.dataset.k)), nuovi = servono.filter(k => !pezzi.some(e => e.dataset.k === k));
      nuovi.forEach((k, i) => { const e = via[i]; e.dataset.k = k; e.className = 'cm-p cm-' + D.p[k][0]; e.firstChild.src = `${A}c-${k}.webp`; }); });
    giorno = 1; scelto = null; mostrato = ''; disegna(); corsa.focus({ preventScroll: true }); setTimeout(parti, calmo ? 0 : 1100);
  });
  calcola(); disegna();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !visto) { visto = true; o.disconnect(); setTimeout(() => { if (giorno === 1 && !scelto) parti(); }, 500); } }, { threshold: .45 }).observe($('.cm-celle'));
})();
