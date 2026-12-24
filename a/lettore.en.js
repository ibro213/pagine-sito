/* Motion, in testa: dentro il tasto play girano i film. Il filo segna a che punto sono, la perla si trascina e la luce dello schermo arriva sul bordo.
   Tutto segue un numero solo: t, da 0 a 1 lungo i sette film. Si ferma fuori schermo, col suo tasto e con «riduci movimento». */
(() => {
  const S = document.querySelector('.pl'); if (!S) return;
  const $ = q => S.querySelector(q), D = JSON.parse($('script').textContent), O = $('.pl-o'), V = $('video'), perla = $('.pl-perla'), nome = $('b'), ferma = $('.pl-ferma'), sala = document.querySelector('.la-d'), R = document.documentElement;
  const N = D.film.length, [DA, A] = D.capi, CARTELLA = V.getAttribute('poster').replace('giro.webp', '');

  // il tracciato del filo, tre numeri per punto: dove sta, in centesimi del riquadro, e quanto è vicino. Tra un punto e l'altro passa una curva
  const P = D.filo, M = P.length, FINI = 360;
  const punto = u => { const q = ((u % 1) + 1) % 1 * M, i = Math.floor(q), f = q - i, [a, b, c, d] = [-1, 0, 1, 2].map(k => P[(i + k + M) % M]); return b.map((v, k) => v + .5 * f * (c[k] - a[k] + f * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + f * (3 * (v - c[k]) + d[k] - a[k])))); };
  const linea = Array.from({ length: FINI + 1 }, (_, i) => punto(i / FINI));

  let fermo = matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData;
  // coda è il filo del giro prima, che si ritira; salto è la perla che passa dalla fine all'inizio. Se si parte da fermi il giro è chiuso, tutto filo
  let t = 0, u = DA, coda = fermo ? DA : 1, salto = 1, film = 0, largo = 1, alto = 1, giro = 0, prima = 0, luceA = 0, preso = false, visto = false;

  // il filo: si traccia il pezzo che serve e ci si versa dentro quello vero, reso in 3D
  const tela = document.createElement('canvas'), c = tela.getContext('2d'); let manto = null; $('.pl-filo').append(tela);
  const veste = () => { const i = new Image(), fatto = () => { manto = i; disegna(); }; i.src = `${CARTELLA}pl-filo-${R.dataset.tema}.webp`; i.complete ? fatto() : i.onload = fatto; };
  const tratto = (a, b, spesso = .078) => { c.lineWidth = tela.width * spesso; c.beginPath(); const va = p => c.lineTo(p[0] / 100 * tela.width, p[1] / 100 * tela.height); va(punto(a)); for (let i = Math.ceil(a * FINI + .01); i < b * FINI; i++) va(linea[(i + FINI) % FINI]); va(punto(b)); c.stroke(); };
  function disegna() {
    const [x, y, z] = punto(salto < 1 ? A - 1 + (u - A + 1) * (salto * salto * (3 - 2 * salto)) : u); perla.style.transform = `translate(${x / 100 * largo}px,${y / 100 * alto}px) scale(${z.toFixed(3)})`;
    if (!manto) return; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, tela.width, tela.height); c.lineCap = 'butt';
    if (u > DA) tratto(DA - .02, u); if (coda < A) { if (coda + .02 < A) tratto(coda > DA ? coda + .016 : DA - .02, A + .012); if (coda > DA) { c.lineCap = 'round'; tratto(coda + .01, A - .008, .0272); } }
    c.globalCompositeOperation = 'source-in'; c.drawImage(manto, 0, 0, tela.width, tela.height);
  }

  // la luce: una copia minuscola del film, che il foglio di stile allarga e sfuma sul bordo
  const lume = $('.pl-luce canvas'), l = lume.getContext('2d'), copertina = new Image(); copertina.onload = () => illumina(); copertina.src = V.poster;
  const illumina = () => { const q = V.readyState > 1 && V.currentTime ? V : copertina.complete && copertina; if (q) l.drawImage(q, 0, 0, lume.width, lume.height); };

  const scrivi = () => {
    const f = Math.min(N - 1, Math.floor(t * N + 1e-4)); if (f === film) return; film = f; nome.textContent = D.film[f][1]; nome.classList.remove('nuovo'); nome.offsetWidth; nome.classList.add('nuovo');
    perla.setAttribute('aria-valuenow', f + 1); perla.setAttribute('aria-valuetext', D.film[f][1]);
  };
  const mostra = () => { u = DA + t * (A - DA); scrivi(); disegna(); };

  function passo(ora) {
    const dt = Math.min(.1, (ora - prima) / 1000); prima = ora; giro = 0;
    if (!preso) { // il tempo del video arriva a scatti: qui scorre liscio e gli resta attaccato
      const d = V.duration || 16, vero = V.currentTime / d; let v = V.paused ? vero : t + dt / d, e = vero - v; e -= Math.round(e); v = Math.abs(e) > .025 ? vero : v + e * .12;
      if (v >= 1) { v -= 1; coda = DA; salto = 0; } t = Math.max(0, v);
    }
    if (coda < A) coda = Math.min(A, coda + dt * (.5 + 1.6 * (coda - DA))); if (salto < 1) salto = Math.min(1, salto + dt / .42);
    mostra(); if (ora - luceA > 70) { luceA = ora; illumina(); }
    chiedi();
  }
  const chiedi = () => { if (!giro && visto && (preso || !V.paused || V.seeking || (coda < A && coda > DA))) giro = requestAnimationFrame(passo); };
  const decidi = () => { if (visto && !fermo && !preso && !sala?.open) V.play().catch(e => { if (e.name === 'NotAllowedError') { fermo = true; tasto(); } }); else V.pause(); prima = performance.now(); chiedi(); };
  const tasto = () => { if (ferma.classList.contains('ferma') === fermo) return; ferma.classList.toggle('ferma', fermo); const a = ferma.getAttribute('aria-label'); ferma.setAttribute('aria-label', ferma.dataset.altro); ferma.dataset.altro = a; };

  // cercare un punto: il video segue appena ha finito il salto di prima
  let meta = null; const cerca = v => { t = Math.min(.9995, Math.max(0, v)); meta = t; coda = 1; salto = 1; if (V.readyState < 1) V.load(); else if (!V.seeking) { V.currentTime = t * V.duration; meta = null; } mostra(); };
  const segui = () => { if (meta !== null) { V.currentTime = meta * V.duration; meta = null; } illumina(); }; V.addEventListener('seeked', segui); V.addEventListener('loadedmetadata', segui);

  // la perla si trascina lungo il filo; col mouse basta premere sul filo
  const vicino = (e, tutto) => { const q = O.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 100, y = (e.clientY - q.top) / q.height * 100 * alto / largo; let m = 1e9, k = 0; linea.forEach((p, i) => { const v = i / FINI; if (v < DA || v > A || (!tutto && Math.abs(v - u) > .13)) return; const d = Math.hypot(p[0] - x, p[1] * alto / largo - y); if (d < m) { m = d; k = v; } }); return [k, m]; };
  const porta = (e, tutto) => cerca((vicino(e, tutto)[0] - DA) / (A - DA));
  O.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.pl-buco')) return; const sulla = e.target === perla; if (!sulla && (e.pointerType !== 'mouse' || vicino(e, true)[1] > 4.5)) return;
    e.preventDefault(); preso = true; O.setPointerCapture(e.pointerId); S.classList.add('preso'); decidi(); if (!sulla) porta(e, true); perla.focus({ preventScroll: true });
  });
  O.addEventListener('pointermove', e => { if (preso) porta(e); });
  const lascia = () => { if (!preso) return; preso = false; S.classList.remove('preso'); decidi(); }; O.addEventListener('pointerup', lascia); O.addEventListener('pointercancel', lascia);
  perla.addEventListener('keydown', e => { const v = { ArrowRight: film + 1, ArrowUp: film + 1, ArrowLeft: film - 1, ArrowDown: film - 1, Home: 0, End: N - 1 }[e.key]; if (v === undefined) return; e.preventDefault(); cerca(((v + N) % N) / N + .001); });

  ferma.addEventListener('click', () => { fermo = !fermo; tasto(); decidi(); });
  const apri = da => { V.pause(); dispatchEvent(new CustomEvent('film', { detail: { id: D.film[film][0], da } })); };
  $('.pl-vedi').addEventListener('click', e => apri(e.currentTarget)); $('.pl-buco').addEventListener('click', () => apri($('.pl-vedi'))); sala?.addEventListener('close', decidi);

  // il tasto segue appena il puntatore, e lo schermo in fondo si muove al contrario: si sente la profondità
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover)').matches) {
    let x = 0, y = 0, ax = 0, ay = 0, r = 0; const va = () => { ax += (x - ax) * .07; ay += (y - ay) * .07; O.style.setProperty('--mx', ax.toFixed(4)); O.style.setProperty('--my', ay.toFixed(4)); r = Math.abs(x - ax) + Math.abs(y - ay) > .002 ? requestAnimationFrame(va) : 0; };
    S.parentNode.addEventListener('pointermove', e => { x = e.clientX / innerWidth * 2 - 1; y = e.clientY / innerHeight * 2 - 1; r ||= requestAnimationFrame(va); });
  }

  tasto(); veste(); addEventListener('tema', veste);
  new ResizeObserver(() => { largo = O.clientWidth; alto = O.clientHeight; const w = Math.min(1300, Math.round(largo * Math.min(3, devicePixelRatio))); if (tela.width !== w) { tela.width = w; tela.height = Math.round(w * 14 / 15); } mostra(); }).observe(O);
  new IntersectionObserver(v => { visto = v[0].isIntersecting; decidi(); }).observe(O);
})();
