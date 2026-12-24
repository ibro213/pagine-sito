/* «Dicci a cosa ti serve»: un solo numero, da 0 a 1, porta pallina, filo e riquadri da una situazione all'altra. Così arrivano sempre insieme */
(() => {
  const G = document.querySelector('.bs-g'); if (!G) return;
  const P = G.querySelector('.bs-palco'), Q = P.querySelector('.bs-q'), S = [...P.querySelectorAll('.bs-s')], F = [...G.querySelectorAll('.bs-filo path')], perla = G.querySelector('.bs-perla');
  const scelte = [...G.querySelectorAll('.bs-scelte input')], C = [...P.querySelectorAll('.bs-c')], D = [...G.querySelectorAll('.bs-d')], wa = G.querySelector('.bs-piede .bottone'), ferma = P.querySelector('.bs-ferma');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, tasti = ['Ferma il video', 'Fai ripartire il video'];
  const FORMA = [16 / 9, 9 / 16, 1, 4 / 5, 0, 4 / 5]; let qui = scelte.findIndex(i => i.checked), ora, corsa = 0, vista = false, fermo = calmo, giro = 0;

  /* dove devono stare pallina, riquadro e i due piccoli (x, y, largo, alto, giro, quanto si vede) */
  function meta(i) {
    const g = G.getBoundingClientRect(), W = P.offsetWidth, H = P.offsetHeight, l = scelte[i].closest('label').getBoundingClientRect(), tel = P.offsetLeft < 40, m = tel ? 27.500 : 15, x = l.right - g.left - m, y = l.top - g.top + l.height / 2;
    const dentro = (r, k = 1) => { const w = Math.min(W - 8, H * k * r); return [(W - w) / 2, (H - w / r) / 2, w, w / r]; }, dietro = q => [q[0] + q[2] * .2, q[1] + q[3] * .2, q[2] * .6, q[3] * .6, 0, 0];
    if (i === 4) { // lo stesso film in tre formati, incastrati
      const v = W * .03, alto = Math.min((W - 8 - .36 * v) / 1.2025, H - 8), s = (alto - v) / 1.5625, u = alto * 9 / 16, X = (W - s - v - u) / 2, Y = (H - alto) / 2;
      return [x, y, X, Y, s, s * 9 / 16, X, Y + s * 9 / 16 + v, s, s, 0, 1, X + s + v, Y, u, alto, 0, 1];
    }
    if (i === 5) { const q = dentro(.8, .8), w = q[2] * .74, h = q[3] * .74; return [x, y, ...q, Math.max(4, q[0] - w * .62), q[1] + h * .06, w, h, -8, 1, Math.min(W - w - 4, q[0] + q[2] - w * .38), q[1] + q[3] - h * 1.040, w, h, 7, 1]; }
    const q = dentro(FORMA[i], FORMA[i] < 1 ? .985 : i === 2 ? .860 : 1); return [x, y, ...q, ...dietro(q), ...dietro(q)];
  }
  const tondo = (x, y, w, h, r) => `M${x} ${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}Z`;
  function applica(v) {
    const [px, py, x, y, w, h] = v, r = parseFloat(getComputedStyle(Q).borderTopLeftRadius) || 20, tel = P.offsetLeft < 40, L = P.offsetLeft + x, T = P.offsetTop + y, R = L + w, B = T + h; let d;
    if (tel) { // sul telefono scende lungo il margine destro, accanto alle altre prese, ed entra dall'angolo
      const K = G.offsetWidth - 4, giu = Math.max(P.offsetTop - 30, py + 18);
      d = `M${px} ${py}H${K - 16}Q${K} ${py} ${K} ${py + 16}V${giu}C${K} ${giu + (T + r - giu) * .62} ${R} ${T + r - (T + r - giu) * .62} ${R} ${T + r}V${B - r}A${r} ${r} 0 0 1 ${R - r} ${B}H${L + r}A${r} ${r} 0 0 1 ${L} ${B - r}V${T + r}A${r} ${r} 0 0 1 ${L + r} ${T}H${R - r}A${r} ${r} 0 0 1 ${R} ${T + r}`;
    } else { // sul computer arriva di lato e si unisce al bordo sinistro
      const c = Math.min(36, (L - px) * .45), j = Math.max(T + r + c, Math.min(B - r, py)), m = (L - c - px) * .55;
      d = `M${px} ${py}C${px + m} ${py} ${L - c - m} ${j} ${L - c} ${j}Q${L} ${j} ${L} ${j - c}V${T + r}A${r} ${r} 0 0 1 ${L + r} ${T}H${R - r}A${r} ${r} 0 0 1 ${R} ${T + r}V${B - r}A${r} ${r} 0 0 1 ${R - r} ${B}H${L + r}A${r} ${r} 0 0 1 ${L} ${B - r}V${j - c}`;
    }
    F[0].setAttribute('d', d); F[1].setAttribute('d', d); perla.style.transform = `translate(${px}px,${py}px)`;
    Q.style.width = w + 'px'; Q.style.height = h + 'px'; Q.style.transform = `translate(${x}px,${y}px)`;
    S.forEach((s, i) => {
      const [a, b, l, k, g, o] = v.slice(6 + i * 6), tre = o * (1 - Math.min(1, Math.abs(g) / 3)); s.style.width = l + 'px'; s.style.height = k + 'px'; s.style.transform = `translate(${a}px,${b}px) rotate(${g}deg)`; s.style.opacity = Math.min(1, o * 1.6);
      const p = tondo(P.offsetLeft + a, P.offsetTop + b, l, k, r); for (const f of [F[2 + i * 2], F[3 + i * 2]]) { f.setAttribute('d', p); f.style.strokeDashoffset = 1 - Math.max(0, tre * 1.4 - .4); f.style.visibility = tre > .3 ? 'visible' : 'hidden'; }
    });
    ora = v;
  }
  function vai(i, subito) {
    qui = i; P.dataset.i = i; C.forEach((c, k) => c.classList.toggle('on', k === i)); D.forEach((c, k) => c.classList.toggle('on', k === i));
    wa.textContent = D[i].dataset.tasto; wa.dataset.waMsg = D[i].dataset.msg; dispatchEvent(new CustomEvent('messaggio'));
    const da = ora, a = meta(i), t0 = performance.now(), io = ++corsa; anima();
    if (subito || calmo || !da) return applica(a);
    const passo = t => { if (io !== corsa) return; const q = Math.min(1, (t - t0) / 820), e = q < 1 ? 1 - Math.pow(1 - q, 3.6) : 1; applica(a.map((n, k) => da[k] + (n - da[k]) * e)); if (q < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }

  /* i video: gira solo quello scelto, e solo quando si vede. Gli altri due formati si copiano dallo stesso film, quindi vanno insieme */
  const cop = S.map(s => s.querySelector('canvas').getContext('2d'));
  function copia(v) { if (v.videoWidth) cop.forEach(c => { const a = c.canvas.width / c.canvas.height, w = v.videoHeight * a; c.drawImage(v, (v.videoWidth - w) / 2, 0, w, v.videoHeight, 0, 0, c.canvas.width, c.canvas.height); }); }
  function anima() {
    const io = ++giro, va = vista && !fermo; C.forEach((c, k) => { const v = c.querySelector('video'); if (!v) return; if (k === qui && vista && !v.src) v.src = v.dataset.src; if (k === qui && va) v.play().catch(() => {}); else v.pause(); });
    const v = C[qui].querySelector('video');
    if (qui === 4 && v) { const f = () => { if (io !== giro) return; copia(v); requestAnimationFrame(f); }; v.addEventListener('loadeddata', () => copia(v), { once: true }); f(); }
    if (qui === 2) { let z = null; const f = t => { if (io !== giro) return; if (z === null) z = t - tempo * 1000; tempo = (t - z) / 1000 % 5.4; disegna(tempo); if (va) requestAnimationFrame(f); }; va ? requestAnimationFrame(f) : disegna(tempo || 1.3); }
  }
  ferma.addEventListener('click', () => { fermo = !fermo; ferma.setAttribute('aria-pressed', fermo); ferma.setAttribute('aria-label', tasti[+fermo]); anima(); });
  if (calmo) { ferma.setAttribute('aria-pressed', 'true'); ferma.setAttribute('aria-label', tasti[1]); }

  /* il motion design: scegli, prenoti, fatto. Ogni scena nasce dal punto dove finisce quella prima */
  const sv = C[2].querySelector('svg'), ARANCIO = 'url(#bs-ar)', PORC = '#F6F0EC', INK = '#17100B'; let tempo = 0;
  const celle = [...Array(15)].map((_, i) => `<rect class="bv-ce" x="-19" y="-19" width="38" height="38" rx="11" data-x="${92 + i % 5 * 54}" data-y="${196 + Math.floor(i / 5) * 54}"/>`).join('');
  sv.innerHTML = `<defs><linearGradient id="bs-ar" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FF9A3D"/><stop offset=".55" stop-color="#FF6D0A"/><stop offset="1" stop-color="#F04A00"/></linearGradient><linearGradient id="bs-se" gradientUnits="userSpaceOnUse" x1="110" y1="120" x2="290" y2="220"><stop stop-color="#FFB34D"/><stop offset=".5" stop-color="#FF7A1A"/><stop offset="1" stop-color="#F24A00"/></linearGradient></defs><rect class="bv-fo" width="400" height="400"/>
    <g class="bv-sa"><rect class="bv-bo" x="-104" y="-37" width="208" height="74" rx="37" fill="${PORC}"/><circle class="bv-on" fill="none" stroke="${PORC}" stroke-width="5"/><circle class="bv-di" r="19" fill="${INK}"/></g><g class="bv-sb">${celle}</g><g class="bv-sc"><path pathLength="1" d="M122 178l54 54 106-116" fill="none" stroke="url(#bs-se)" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 2"/><path pathLength="1" d="M119 171l55 54 104-114" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 2"/></g>
    ${['Scegli', 'Prenoti', 'Fatto'].map(p => `<g class="bv-pa"><text text-anchor="middle" x="200" font-size="68" font-weight="600" letter-spacing="-3.4">${p}</text></g>`).join('')}<circle class="bv-ma"/>`;
  const s1 = q => sv.querySelector(q), sn = q => [...sv.querySelectorAll(q)], fo = s1('.bv-fo'), ma = s1('.bv-ma'), bo = s1('.bv-bo'), on = s1('.bv-on'), di = s1('.bv-di'), ce = sn('.bv-ce'), se = sn('.bv-sc path'), pa = sn('.bv-pa text'), sc = ['.bv-sa', '.bv-sb', '.bv-sc'].map(s1);
  pa.forEach((t, i) => { t.setAttribute('fill', [INK, INK, PORC][i]); });
  const k = (t, a, b) => t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a), esce = x => 1 - (1 - x) ** 3, molla = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, dolce = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, set = (e, o) => { for (const n in o) e.setAttribute(n, o[n]); };
  function disegna(t) {
    const n = Math.min(2, Math.floor(t / 1.8)), u = t - n * 1.8; sc.forEach((g, i) => g.style.display = i === n ? '' : 'none'); set(fo, { fill: [ARANCIO, PORC, INK][n] });
    const y = [162, 128, 338][n], e = esce(k(u, .08, .5)); pa.forEach((p, i) => { p.style.display = i === n ? '' : 'none'; }); set(pa[n], { y: y + (1 - e) * 46, opacity: e });
    let m;
    if (!n) { const b = molla(k(u, .16, .6)), v = esce(k(u, .5, .95)), giu = k(u, .95, 1.05) - k(u, 1.05, 1.25); set(bo, { transform: `translate(200 246) scale(${b * (1 - .07 * giu)})` }); set(di, { cx: 330 - 130 * v, cy: 400 - 154 * v, r: 19 - 4 * giu, opacity: k(u, .45, .55) }); const o = k(u, 1.02, 1.45); set(on, { cx: 200, cy: 246, r: 20 + 120 * esce(o), opacity: o ? 1 - o : 0 }); m = [200, 246, PORC, k(u, 1.32, 1.8)]; }
    if (n === 1) { ce.forEach((c, i) => { const x = +c.dataset.x, yy = +c.dataset.y, z = i === 8, q = molla(k(u, .1 + (i % 5 + Math.floor(i / 5)) * .045, .5 + (i % 5 + Math.floor(i / 5)) * .045)), w = z ? k(u, .82, 1.15) : 0; set(c, { transform: `translate(${x} ${yy}) scale(${q * (z ? 1 + .32 * molla(w) * (w > 0) : 1)})`, fill: z && w > 0 ? ARANCIO : '#E3D8D0' }); }); m = [+ce[8].dataset.x, +ce[8].dataset.y, INK, k(u, 1.34, 1.8)]; }
    if (n === 2) { se.forEach(p => { p.style.strokeDashoffset = 1 - dolce(k(u, .12, .78)); p.style.visibility = u > .13 ? 'visible' : 'hidden'; }); m = [282, 116, ARANCIO, k(u, 1.36, 1.8)]; }
    set(ma, { cx: m[0], cy: m[1], fill: m[2], r: m[3] ? 420 * dolce(m[3]) : 0 });
  }
  disegna(1.2);

  scelte.forEach((s, i) => s.addEventListener('change', () => vai(i)));
  let att = 0; new ResizeObserver(() => { cancelAnimationFrame(att); att = requestAnimationFrame(() => { corsa++; applica(meta(qui)); }); }).observe(G);
  vai(qui, true);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { G.classList.add('vista'); o.disconnect(); } }, { threshold: .3 }).observe(P);
    new IntersectionObserver(v => { vista = v[v.length - 1].isIntersecting; anima(); }, { rootMargin: '120px' }).observe(P);
  } else { G.classList.add('vista'); vista = true; anima(); }
  document.fonts && document.fonts.ready.then(() => applica(meta(qui)));
})();
