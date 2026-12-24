/* «Vale la pena cambiare?»: due mondi uno sopra l'altro, tagliati dal cursore. Di qua la giornata di oggi, col filo aggrovigliato; di là la stessa giornata in ordine, a colori.
   Ogni foglio ha un gemello dall'altra parte e i due si muovono insieme, così un foglio a metà del cursore è metà e metà. Il groviglio entra nel cursore e ne esce un filo dritto.
   Sul telefono il cursore scende. */
(() => {
  const S = document.querySelector('[data-cu]'); if (!S) return;
  const prima = [...S.querySelectorAll('.cu-prima li')], dopo = [...S.querySelectorAll('.cu-dopo li')], perle = [...S.querySelectorAll('.cu-perle i')], rumori = [...S.querySelectorAll('.cu-rumori i')], corsa = S.querySelector('.cu-corsa'), nodo = S.querySelector('.cu-nodo path'), [e1, e2] = S.querySelectorAll('.cu-e');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, stretto = matchMedia('(max-width: 800px)');
  /* il caos: [x, y, giro], in % del riquadro. In ordine invece sono tre colonne e due file, o sul telefono una fila sola */
  const CAOS = [[17.5, 33, -7], [23, 75, 5.5], [44.5, 38, 4.500], [54, 77, -6], [74, 33, 7], [81.500, 72, -4.500]], COLONNE = [23.200, 53, 82.800];
  const RUM = [[12.500, 55, -9], [36, 13, 6], [63, 55, -5], [35.500, 58, 8], [91, 51, 9], [68, 96, -4], [12, 95.500, 5]];
  const CAOSM = [[49, 13, -3.500], [52, 28, 3], [47.500, 43, -2.500], [52, 58, 4], [48, 72.500, -4], [51, 87.500, 2.500]];
  const RUMM = [[82, 5.500, 6], [20, 20.500, -7], [80, 35.500, -5], [24, 50.500, 6], [78, 65.500, 7], [26, 80, -5], [80, 95.500, 4]];
  let W, H, v, x, meta, fy, posti, tratti = [], gira = 0, presa = false, toccata = false, ultimo = 0;
  const lim01 = t => Math.min(1, Math.max(0, t)), mor = t => { t = lim01(t); return t * t * (3 - 2 * t); };
  function misura() {
    W = S.clientWidth; H = S.clientHeight; v = stretto.matches; const h = dopo[0].offsetHeight, sopra = v ? 50 : 66, passo = v ? (H - sopra - 36 - h) / 5 : H - sopra - 34 - h;
    posti = dopo.map((_, i) => v ? [50, (sopra + h / 2 + passo * i) / H * 100] : [COLONNE[i >> 1], (sopra + h / 2 + passo * (i % 2)) / H * 100]);
    fy = v ? W - 39 : sopra + h + (passo - h) / 2; S.style.setProperty('--fy', fy.toFixed(1) + 'px');
    perle.forEach((p, i) => { p.style.left = v ? fy + 'px' : COLONNE[i] + '%'; p.style.top = v ? posti[i][1] + '%' : fy + 'px'; });
    // il groviglio, punto per punto: avanza nel verso del cursore e intanto gira su sé stesso
    tratti = Array.from({ length: 261 }, (_, i) => { const t = i / 260, a = v ? H : W, b = v ? W : H; return [a * (.03 + .94 * t) + a * .055 * Math.sin(37 * t) + a * .02 * Math.sin(83 * t + 1), b * .5 + b * .3 * Math.sin(25 * t + .6) + b * .13 * Math.sin(61 * t), t]; });
  }
  /* quanto è passato il cursore sopra un punto: 0 non ancora, 1 del tutto */
  const passato = p => v ? mor((x - p + 7) / 11) : mor((p + 9 - x) / 16);
  function groviglio() { // vicino al cursore si stringe e gli entra dentro
    const a = x / 100 * (v ? H : W), vicino = v ? 90 : 170; let d = '';
    for (const [p, q] of tratti) { const m = v ? p - a : a - p; if (m < 0) continue; const k = mor(m / vicino), r = fy + (q - fy) * k; d += `${d ? 'L' : 'M'}${(v ? r : p).toFixed(1)} ${(v ? p : r).toFixed(1)}`; }
    nodo.setAttribute('d', d && (v ? `M${fy} ${a.toFixed(1)}L${d.slice(1)}` : `${d}L${a.toFixed(1)} ${fy.toFixed(1)}`));
  }
  function disegna() {
    S.style.setProperty('--x', x.toFixed(2) + '%'); let n = 0;
    prima.forEach((f, i) => {
      const [cx, cy, g] = (v ? CAOSM : CAOS)[i], [ox, oy] = posti[i], q = passato(v ? cy : cx), m = mor((q - .15) / .75), w = f.offsetWidth, h = f.offsetHeight;
      f.style.transform = dopo[i].style.transform = `translate(${((cx + (ox - cx) * m) / 100 * W - w / 2).toFixed(1)}px,${((cy + (oy - cy) * m) / 100 * H - h / 2).toFixed(1)}px) rotate(${(g * (1 - m)).toFixed(2)}deg)`;
      f.style.setProperty('--s', mor(q / .5).toFixed(3)); const si = q > .5; dopo[i].classList.toggle('ok', si); if (si) n++;
      if (v ? perle[i] : i % 2 === 0) perle[v ? i : i / 2].classList.toggle('su', v ? x > oy : x < ox);
    });
    rumori.forEach((r, i) => { const [a, b, g] = (v ? RUMM : RUM)[i], q = passato(v ? b : a); r.style.transform = `translate(${(a / 100 * W - r.offsetWidth / 2 + q * (v ? 0 : 46)).toFixed(1)}px,${(b / 100 * H - r.offsetHeight / 2).toFixed(1)}px) rotate(${g + q * 14}deg) scale(${1 - q * .5})`; r.style.opacity = 1 - q; });
    groviglio(); e1.style.opacity = v ? +(x < 92) : +(x > 13); e2.style.opacity = v ? +(x > 9) : +(x < 85);
    corsa.value = Math.round(v ? (meta - 7) / .89 : (93 - meta) / .87); corsa.setAttribute('aria-valuetext', `With Ether, ${n} of 6`);
  }
  const lim = p => v ? Math.min(96.500, Math.max(3.500, p)) : Math.min(96.500, Math.max(3.500, p));
  function passo(t) {
    const dt = Math.min(.05, (t - ultimo) / 1000 || .016); ultimo = t; const k = presa ? 26 : 7; x += (meta - x) * (1 - Math.exp(-dt * k)); if (Math.abs(meta - x) < .03) { x = meta; gira = 0; } else gira = requestAnimationFrame(passo); disegna();
  }
  const vai = p => { meta = lim(p); if (calmo) { x = meta; disegna(); } else if (!gira) { ultimo = performance.now(); gira = requestAnimationFrame(passo); } };
  const punto = e => { const r = S.getBoundingClientRect(); return v ? (e.clientY - r.top) / r.height * 100 : (e.clientX - r.left) / r.width * 100; };
  S.addEventListener('pointerdown', e => { if (e.button) return; const maniglia = e.target.closest('.cu-barra span'); if (v && !maniglia) return; toccata = true; presa = true; S.classList.add('presa'); S.setPointerCapture(e.pointerId); vai(punto(e)); });
  S.addEventListener('pointermove', e => { if (presa) vai(punto(e)); });
  const lascia = () => { presa = false; S.classList.remove('presa'); }; S.addEventListener('pointerup', lascia); S.addEventListener('pointercancel', lascia);
  S.addEventListener('click', e => { if (v && !e.target.closest('.cu-barra span')) { toccata = true; vai(punto(e)); } });
  corsa.addEventListener('input', () => { toccata = true; const n = +corsa.value; vai(v ? 7 + n * .89 : 93 - n * .87); });
  const parti = () => { misura(); x = meta = v ? 5 : 95; disegna(); };
  parti(); let largo = W; new ResizeObserver(() => { if (S.clientWidth !== largo || S.clientHeight !== H || stretto.matches !== v) { const f = v; largo = S.clientWidth; misura(); if (f !== v) { x = meta = v ? 5 : 95; } disegna(); } }).observe(S); document.fonts?.ready.then(disegna);
  /* la prima volta che è in vista si muove da solo quel tanto che basta per farsi capire */
  new IntersectionObserver((r, o) => { if (r.some(y => y.isIntersecting)) { o.disconnect(); if (calmo) { x = meta = v ? 50 : 50; disegna(); } else setTimeout(() => { if (!toccata) vai(v ? 50 : 50); }, 500); } }, { threshold: .5 }).observe(S);
})();
