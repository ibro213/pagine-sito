/* Flow: le biglie sulla pista in testa, e la mappa delle linee. La biglia parte, si ferma a ogni stazione e allo scambio aspetta chi visita. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, B = document.querySelector('.bi');
  if (B && !calmo) {
    // la strada, in percento del riquadro: la scrive blender/pista.py
    const V = [4.2,53.0,7.1,50.2,10.0,47.5,13.0,44.8,16.0,42.1,19.1,39.5,22.3,37.0,25.5,34.4,28.6,31.9,31.7,29.3,34.7,26.8,37.8,24.3,41.2,22.1,44.9,20.1,48.8,18.3,53.1,17.1,57.8,17.8,61.8,20.4,64.8,24.1,65.4,28.5,63.9,32.7,61.6,36.7,59.1,40.4,56.2,43.9,53.0,47.2,49.7,50.4,46.5,53.6,43.3,56.8,40.0,60.1,36.9,63.4,34.1,67.0,31.9,70.9,30.3,75.0,30.0,79.4,32.2,83.4,35.9,86.4,40.5,87.8,45.0,87.0,49.1,85.2,52.9,83.2,56.4,80.7,59.5,78.0,62.5,75.1,65.6,72.3,68.7,69.6,71.9,66.8,75.0,64.0,78.2,61.3,81.4,58.5,84.5,55.7,87.7,52.9,90.8,50.2,94.0,47.4];
    // davanti o dietro alle porte: fino a quale punto della strada, e a che livello
    const PIANI = [[.165, 3], [.31, 1], [.5, 3], [.66, 5], [.835, 7], [9, 5]], GIRO = 9000, CADE = 620;
    const FATTI = ['Recensione chiesta a Sara', 'Sollecito mandato a Paolo', 'Disdetta segnata in agenda', 'Farina riordinata', 'Promemoria mandato a Marco', 'Conferma mandata a Giulia'];
    const S = B.querySelector('.bi-s'), Q = B.querySelector('.bi-q'), porte = [1, 2, 3].map(i => B.querySelector('.bi-p' + i)), b = [...B.querySelectorAll('b')].map((e, i) => ({ e, t: [.13, .45, .79][i], cade: 0 })); let L, A, meta, ultimo = 0, n = 0, raf = 0;
    const misura = () => { const r = S.getBoundingClientRect(), q = Q.getBoundingClientRect(); L = r.width; A = r.height; meta = [q.right - r.left - 9, q.bottom - r.top - 23]; };
    const punto = t => { const k = Math.min(.9999, t) * (V.length / 2 - 1), i = k | 0, f = k - i; return [(V[2 * i] + (V[2 * i + 2] - V[2 * i]) * f) * L / 100, (V[2 * i + 1] + (V[2 * i + 3] - V[2 * i + 1]) * f) * A / 100]; };
    const scrivi = () => { const li = document.createElement('li'); li.className = 'nuova'; li.textContent = FATTI[n++ % FATTI.length]; Q.append(li); if (Q.children.length > 3) Q.firstElementChild.remove(); };
    function passo(ora) {
      const dt = Math.min(50, ora - (ultimo || ora)); ultimo = ora;
      for (const m of b) {
        let x, y, s = 1;
        if (m.t < 1) { const prima = m.t; m.t += dt / GIRO; [x, y] = punto(m.t); s = Math.min(1, m.t / .018); m.e.style.zIndex = PIANI.find(p => m.t < p[0])[1]; [.165, .5, .835].forEach((p, i) => { if (prima < p && m.t >= p) porte[i].animate([{ transform: 'none' }, { transform: 'translateY(-2.500%) scale(1.020)', offset: .35 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,0,.3,1)' }); }); }
        else { if (!m.cade) { m.e.classList.add('cade'); m.e.style.zIndex = 9; } m.cade += dt; const k = Math.min(1, m.cade / CADE), [a, c] = punto(1), h = 1 - (1 - k) ** 2; x = a + (meta[0] - a) * h + Math.sin(k * Math.PI) * L * .016; y = c + (meta[1] - c) * k * k; s = 1 - .72 * k; if (k === 1) { scrivi(); m.t = 0; m.cade = 0; s = 0; m.e.classList.remove('cade'); } }
        m.e.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      }
      raf = requestAnimationFrame(passo);
    }
    misura(); B.classList.add('corre'); new ResizeObserver(misura).observe(B);
    new IntersectionObserver(e => { cancelAnimationFrame(raf); ultimo = 0; if (e[0].isIntersecting) raf = requestAnimationFrame(passo); }).observe(B);
  }

  /* La mappa. La prima carta aspetta un tocco: da lì la biglia fa tutte le fermate da sola, e a ogni fermata la carta dice cosa è successo.
     Si ferma solo allo scambio, dove chi visita sceglie la risposta: una porta a «fatto», l'altra al telefono di chi ha l'attività. */
  const S = document.querySelector('.linee'); if (!S) return;
  const $ = q => S.querySelector(q), M = $('.ln-mappa'), D = JSON.parse($('.ln-mappa script').textContent), carta = $('.ln-carta'), soli = $('[data-soli]'), tue = $('[data-tue]'), tasti = [...S.querySelectorAll('.ln-tasti button')], staz = Object.fromEntries([...S.querySelectorAll('.ln-s')].map(e => [e.dataset.s, e])), alta = matchMedia('(max-width:900px)');
  let linea = tasti[0].dataset.l, giro = 0, fatte = 0, avviata = false, tastiera = false;
  const svg = () => $(alta.matches ? '.ln-alta' : '.ln-larga'), attesa = ms => new Promise(s => setTimeout(s, ms));
  let salta = null; const lettura = ms => new Promise(s => { const t = setTimeout(s, ms); salta = () => { clearTimeout(t); s(); }; });
  const scrivi = (e, n) => { const su = n > +e.textContent; e.textContent = n; if (su && !calmo) { e.classList.remove('su'); void e.offsetWidth; e.classList.add('su'); } };
  const conta = (n, a = 0) => { fatte = n; scrivi(soli, n); scrivi(tue, a); };

  // in cima a ogni carta: quando succede e chi lo fa
  const COMINCIA = ['tu', 'Comincia da qui'], TOCCA = ['tu', 'Tocca a te'], ARRIVA = ['tu', 'Arriva a te'], SOLO = ['', 'Fatto da solo'], FINITO = ['', 'Finito, senza di te'];

  // quanto è lontana una stazione lungo la strada
  function lungo(via, s) {
    const V = svg().viewBox.baseVal, e = staz[s].style, a = alta.matches ? 'a' : '', x = parseFloat(e.getPropertyValue('--x' + a)) * V.width / 100, y = parseFloat(e.getPropertyValue('--y' + a)) * V.height / 100, tot = via.getTotalLength(); let m = 1e9, q = 0;
    for (let l = 0; l <= tot; l += 3) { const p = via.getPointAtLength(l), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < m) { m = d; q = l; } } return q;
  }
  function metti(via, l) {
    const p = via.getPointAtLength(l), G = svg().querySelector('.scia'); svg().querySelector('.ln-palla').setAttribute('transform', `translate(${p.x} ${p.y})`);
    for (const e of G.children) { if (e.via !== via) { e.via = via; e.setAttribute('d', via.getAttribute('d')); } e.style.strokeDasharray = `${l} 9999`; }
  }
  // la biglia va dalla posizione a alla posizione b; se intanto si cambia linea, si ferma
  const corri = (via, a, b, mio) => calmo || Math.abs(a - b) < 2 ? (metti(via, b), Promise.resolve()) : new Promise(fine => {
    const T = Math.max(420, Math.min(1500, Math.abs(b - a) * (alta.matches ? 5.200 : 2.700))), t0 = performance.now();
    requestAnimationFrame(function f(t) { if (mio !== giro) return fine(); const k = Math.min(1, Math.max(0, (t - t0) / T)), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; metti(via, a + (b - a) * e); k < 1 ? requestAnimationFrame(f) : fine(); }); });

  function apri(s, quando, testo, [chi, nota], resto = '') {
    const e = staz[s], a = alta.matches, lato = a ? e.dataset.ca : e.dataset.c; carta.className = 'ln-carta ' + lato; const st = getComputedStyle(e);
    carta.style.setProperty('--x', parseFloat(st.getPropertyValue(a ? '--xa' : '--x'))); carta.style.setProperty('--y', parseFloat(st.getPropertyValue(a ? '--ya' : '--y')));
    const n = a ? (e.dataset.na === 'giu' ? 'giu' : '') : e.dataset.n; carta.style.setProperty('--r', e.offsetHeight / 2 * 1.140 + (n === lato ? 42 : 16) + 'px');
    carta.innerHTML = `<small><span>${quando}</span><b class="${chi}">${chi ? '' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.600l3.200 3.200L13 4.800"/></svg>'}${nota}</b></small><p>${testo}</p>${resto}`; void carta.offsetWidth; carta.classList.add('aperta');
    if (tastiera) carta.querySelector('button')?.focus({ preventScroll: true });
  }
  const chiudi = () => carta.classList.remove('aperta'), via = v => svg().querySelector(`[data-l=${linea}] .t[data-v=${v}]`), leggi = t => 1150 + t.length * 34;
  const arriva = s => { for (const k in staz) staz[k].classList.toggle('arriva', k === s); }, parte = () => { for (const k in staz) if (staz[k].classList.contains('arriva')) staz[k].classList.replace('arriva', 'passata'); };
  // le due strade della linea: allo scambio ne resta una sola
  const strade = resta => svg().querySelector(`[data-l=${linea}]`).querySelectorAll('path').forEach(p => p.classList.toggle('spento', !!resta && p.dataset.v !== resta));

  // porta la biglia alla stazione s e dice a che punto della strada è; niente, se intanto si è cambiata linea
  async function porta(strada, l, s, mio) {
    chiudi(); if (staz[s].classList.contains('arriva')) await attesa(260); else { parte(); const b = lungo(strada, s); await corri(strada, l, b, mio); l = b; }
    if (mio !== giro) return; arriva(s); return l;
  }
  async function fermate(lista, strada, l, mio) {
    for (const [s, quando, testo] of lista) { l = await porta(strada, l, s, mio); if (l === undefined) return; conta(fatte + 1); apri(s, quando, testo, SOLO); await lettura(leggi(testo)); if (mio !== giro) return; }
    return l;
  }

  // la prima carta: il lavoro è lì che aspetta
  function pronta() {
    const d = D[linea], [s, quando, testo, premi] = d.i, sue = new Set([d.i, ...d.f, ...d.r[0].f, ...d.r[1].f].map(f => f[0])); giro++;
    for (const k in staz) { staz[k].classList.remove('passata'); staz[k].classList.toggle('fuori', !sue.has(k)); }
    strade(); conta(0); metti(via(d.r[0].f.at(-1)[0]), 0); arriva(s); M.classList.add('aspetta');
    apri(s, quando, testo, COMINCIA, `<div><button type="button" class="ln-via" data-via>${premi}</button></div>`);
  }
  async function comincia() {
    const d = D[linea], mio = ++giro, strada = via(d.r[0].f.at(-1)[0]), s = d.f.at(-1)[0]; M.classList.remove('aspetta'); inquadra(M, 34);
    let l = await fermate(d.f.slice(0, -1), strada, 0, mio); if (l === undefined) return;
    l = await porta(strada, l, s, mio); if (l === undefined) return; conta(fatte + 1); chiedi();
  }
  function chiedi() {
    const d = D[linea], [s, quando, testo] = d.f.at(-1);
    apri(s, quando, testo, TOCCA, `<p>${d.s} Scegli tu.</p><div>${d.r.map((r, k) => `<button type="button" data-k="${k}">${r.t}</button>`).join('')}</div>`);
  }
  async function scegli(k) {
    const d = D[linea], mio = ++giro, r = d.r[k], arrivo = r.f.at(-1)[0], strada = via(arrivo), a = arrivo === 'telefono'; strade(arrivo);
    let l = await fermate(r.f.slice(0, -1), strada, lungo(strada, d.f.at(-1)[0]), mio); if (l === undefined) return;
    l = await porta(strada, l, arrivo, mio); if (l === undefined) return; const [s, quando, testo] = r.f.at(-1); conta(fatte + 1, +a);
    apri(s, quando, testo, a ? ARRIVA : FINITO, `<div><button type="button" class="piano" data-altra="${1 - k}">Prova l’altra risposta</button></div>`);
  }
  // torna allo scambio, con l'altra risposta già pronta
  function torna(k) {
    const d = D[linea], s = d.f.at(-1)[0], strada = via(d.r[k].f.at(-1)[0]); giro++; for (const e in staz) staz[e].classList.remove('passata'); for (const f of [d.i, ...d.f]) if (f[0] !== s) staz[f[0]].classList.add('passata');
    strade(); metti(strada, lungo(strada, s)); arriva(s); conta(d.f.length); chiedi(); carta.querySelector(`[data-k="${k}"]`).focus({ preventScroll: true });
  }
  // fa stare nello schermo la carta da premere e, quando il lavoro parte, tutta la mappa
  function inquadra(e, sotto) {
    const su = M.getBoundingClientRect().top - 84, giu = e.getBoundingClientRect().bottom + sotto - innerHeight, y = giu > 0 ? Math.min(giu, su) : Math.min(0, su); if (Math.abs(y) > 4) scrollBy({ top: y, behavior: calmo ? 'auto' : 'smooth' });
  }

  carta.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; tastiera = !e.detail; if (tastiera) carta.focus({ preventScroll: true });
    if ('via' in b.dataset) comincia(); else if (b.dataset.k) scegli(+b.dataset.k); else torna(+b.dataset.altra);
  });
  // chi ha già letto tocca e va avanti; se invece la mappa aspetta un tocco, il bottone da premere si fa notare
  M.addEventListener('click', e => {
    if (e.target.closest('button')) return; const b = carta.querySelectorAll('button:not(.piano)'); if (!b.length) return salta?.(); if ('via' in b[0].dataset && e.target.closest('.arriva')) return comincia();
    b.forEach(x => { x.classList.remove('ln-via', 'ln-qui'); void x.offsetWidth; x.classList.add('ln-qui'); });
  });
  function linee(id) { linea = id; tastiera = false; tasti.forEach(b => b.setAttribute('aria-pressed', b.dataset.l === id)); for (const v of S.querySelectorAll('.ln-mappa>svg')) for (const g of v.querySelectorAll('[data-l]')) { g.classList.toggle('qui', g.dataset.l === id); if (g.dataset.l === id) v.insertBefore(g, v.querySelector('.scia')); } pronta(); }
  tasti.forEach(b => b.addEventListener('click', () => { avviata = true; linee(b.dataset.l); if (alta.matches) b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' }); inquadra(carta, alta.matches ? 92 : 30); }));
  alta.addEventListener('change', () => avviata && linee(linea));
  for (const v of S.querySelectorAll('.ln-mappa>svg')) v.querySelector('[data-l]').classList.add('qui'); metti(via(D[linea].r[0].f.at(-1)[0]), 0);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !avviata) { avviata = true; o.disconnect(); linee(linea); } }, { threshold: .2 }).observe(M);
})();
