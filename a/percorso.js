/* «Come funziona»: la linea si disegna mentre scorri, il pallino accende le tappe e, accanto, spunta il patto */
(() => {
  const S = document.querySelector('.percorso'); if (!S) return;
  const corpo = S.querySelector('.pe-corpo'), svg = S.querySelector('.pe-linea'), base = svg.querySelector('.f'), viva = svg.querySelector('.v'), punto = svg.querySelector('circle');
  const tappe = [...corpo.querySelectorAll('li')], patto = S.querySelector('.patto'), clausole = [...patto.querySelectorAll('li')], calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stretto = matchMedia('(max-width: 980px)');
  let tab, L, ys, y = -1e4, gira = 0, dentro = false;
  function misura() {
    const R = corpo.getBoundingClientRect(), c = tappe.map(t => { const q = t.querySelector('.pe-ic').getBoundingClientRect(); return [q.left + q.width / 2 - R.left, q.top + q.height / 2 - R.top]; }); ys = c.map(p => p[1]);
    let d = `M${c[0]}`, s = 0; tab = [[c[0][1], c[0][0], 0]]; // altezza, posto, strada fatta: i punti si calcolano qui, chiederli al browser uno a uno bloccava la pagina
    for (let i = 1; i < c.length; i++) {
      const [a, b] = c[i - 1], [p, q] = c[i], m = (q - b) * .5; d += `C${a} ${b + m} ${p} ${q - m} ${p} ${q}`;
      for (let k = 1; k <= 48; k++) { const t = k / 48, u = 1 - t, f = u * u * (u + 3 * t), g = b * f + q * (1 - f) + 3 * u * t * m * (u - t), x = a * f + p * (1 - f), z = tab[tab.length - 1]; s += Math.hypot(x - z[1], g - z[0]); tab.push([g, x, s]); }
    }
    tab.forEach(p => p[2] /= s); base.setAttribute('d', d); viva.setAttribute('d', d); L = base.getTotalLength(); viva.style.strokeDasharray = L;
  }
  function posa() {
    let i = tab.findIndex(p => p[0] >= y); if (i < 0) i = tab.length - 1; const a = tab[Math.max(0, i - 1)], b = tab[i], k = b[0] > a[0] ? Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))) : 0, q = a[2] + (b[2] - a[2]) * k;
    viva.style.strokeDashoffset = L * (1 - q); punto.setAttribute('cx', a[1] + (b[1] - a[1]) * k); punto.setAttribute('cy', i ? a[0] + (b[0] - a[0]) * k : b[0]);
    tappe.forEach((t, n) => t.classList.toggle('viva', y > ys[n] - 26)); const H = innerHeight;
    /* accanto al percorso il patto si spunta con le tappe; sul telefono sta sotto, e si spunta quando ci arrivi */
    clausole.forEach(c => c.classList.toggle('si', stretto.matches && !calmo ? c.getBoundingClientRect().top < H * .7 : y > ys[+c.dataset.tappa] - 26));
    patto.classList.toggle('firmato', stretto.matches && !calmo ? patto.getBoundingClientRect().bottom < H * 1.02 : y > ys[4] - 26);
  }
  const meta = () => innerHeight * .64 - corpo.getBoundingClientRect().top;
  function passo() { const m = Math.min(ys[4] + 40, Math.max(-60, meta())); y += (m - y) * .13; if (Math.abs(m - y) < .4) { y = m; gira = 0; } else gira = requestAnimationFrame(passo); posa(); }
  const via = () => { if (dentro && !gira) gira = requestAnimationFrame(passo); };
  misura(); new ResizeObserver(() => { misura(); posa(); }).observe(corpo);
  if (calmo) { y = 1e5; posa(); return; }
  y = -60; posa(); addEventListener('scroll', via, { passive: true });
  new IntersectionObserver(v => { dentro = v[0].isIntersecting; via(); }, { rootMargin: '10% 0px' }).observe(S);
})();
