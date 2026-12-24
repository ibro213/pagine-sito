/* Il filo dei cinque reparti si scrive da solo quando ci si arriva: davanti corre una perla, dietro resta il filo, e ogni pezzo compare al suo passaggio.
   Sul telefono sono tre righe: la seconda parte quando la prima ha finito, come quando si va a capo. */
(() => {
  const F = [...document.querySelectorAll('.fl')]; if (!F.length) return;
  const R = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, pronte = new Map();
  const nome = f => `${f.dataset.filo}-${R.dataset.tema}`, base = document.querySelector('link[rel=stylesheet][href*="ether.css"]').href.replace(/[^/]*$/, '');
  // l'immagine si prende solo quando serve, nel colore giusto; la maschera la scopre lungo il disegno
  const vesti = f => { const src = `${base}filo-${nome(f)}.webp`, i = new Image(); i.src = src; const p = i.decode().catch(() => {}).then(() => f.querySelector('image').setAttribute('href', src)); pronte.set(f, p); return p; };
  const finito = f => { f.classList.add('scritto'); f.querySelector('g').removeAttribute('mask'); f.querySelector('.fl-penna')?.remove(); };

  const TEMPO = { riga: 3200, uno: 1500, due: 1500, tre: 900 };
  const CORSA = { riga: t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, uno: t => t < .3 ? t * t / .51 : (t - .15) / .85, due: t => t, tre: t => 1 - (1 - t) ** 1.8 };
  const scrivi = f => new Promise(fine => {
    const riga = f.querySelector('path'), L = riga.getTotalLength(), [x0, y0, w, h] = f.querySelector('svg').getAttribute('viewBox').split(' ').map(Number), pezzi = [...f.querySelectorAll('i')];
    const penna = document.createElement('i'), n = f.dataset.filo; penna.className = 'fl-penna'; f.append(penna); riga.style.strokeDasharray = `${L} ${L * 2}`;
    let da = 0; const passo = ora => {
      const t = Math.min(1, (ora - (da ||= ora)) / TEMPO[n]), k = CORSA[n](t), p = riga.getPointAtLength(L * k);
      riga.style.strokeDashoffset = L * (1 - k); penna.style.left = (p.x / 10 - x0) / w * 100 + '%'; penna.style.top = (p.y / 10 - y0) / h * 100 + '%';
      for (const e of pezzi) if (k >= e.dataset.p) e.classList.add('su');
      if (t < 1) return requestAnimationFrame(passo);
      penna.classList.add('via'); setTimeout(() => finito(f), 700); fine();
    };
    passo(document.timeline.currentTime); // il primo passo subito: aspettando il fotogramma dopo, per un attimo si vedrebbe il filo già tutto scritto
  });

  addEventListener('tema', () => pronte.forEach((_, f) => vesti(f)));
  let prima = Promise.resolve();
  const vicino = new IntersectionObserver(v => v.forEach(e => { if (!e.isIntersecting) return; vicino.unobserve(e.target); if (calmo) finito(e.target); vesti(e.target); }), { rootMargin: '100% 0px' });
  const visto = new IntersectionObserver(v => v.forEach(e => { if (!e.isIntersecting) return; visto.unobserve(e.target); prima = prima.then(() => pronte.get(e.target)).then(() => scrivi(e.target)); }), { threshold: .55 });
  F.forEach(f => { vicino.observe(f); if (!calmo) { f.querySelector('path').style.strokeDasharray = '0 99999'; visto.observe(f); } });
})();
