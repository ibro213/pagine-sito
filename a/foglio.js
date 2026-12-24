/* Il foglio del preventivo: spunti cosa ti serve, cerchi per quando, e la penna scrive le righe che riguardano la tua attività.
   Quello che resta scritto è il messaggio per WhatsApp o per email. Niente esce dalla pagina finché non lo mandi tu. */
(() => {
  const F = document.querySelector('.fg'); if (!F) return;
  const D = JSON.parse(F.querySelector('script').textContent), T = F.parentNode, P = T.querySelector('.penna'), R = F.querySelector('.fg-r'), avviso = F.querySelector('[role=status]');
  const sel = F.querySelector('select'), nome = F.querySelector('[name=nome]'), voci = [...F.querySelectorAll('[name=voce]')], quando = [...F.querySelectorAll('[name=quando]')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, WA = 'https://wa.me/393921248023?text=', NOMI = { flow: 'Flow', web: 'Web', chat: 'Chat', social: 'Social', motion: 'Motion' };
  const passo = () => new Promise(requestAnimationFrame), riga = k => R.querySelector(`[data-riga=${k}] dd`);

  // le righe
  const testoDi = k => k === 'aiuto' ? 'Una chiacchierata: ti diciamo cosa faremmo per primo, e perché.' : D.r[k][sel.selectedIndex];
  const pronto = () => { const v = voci.filter(i => i.checked && i.value !== 'aiuto').map(i => i.value); return !v.length ? 'Lo scriviamo con una data precisa.' : v[0] !== 'motion' ? 'Con una data precisa, scritta prima di partire.' : v.length === 1 ? 'Lo spot, in circa una settimana.' : 'Lo spot in circa una settimana, il resto con una data precisa.'; };
  function componi(dd, t, nascosto) {
    dd.dataset.t = t; dd.innerHTML = `<span class="sr">${t}</span><span aria-hidden="true">${t.split(' ').map(p => `<span class="fg-p">${p}</span>`).join(' ')}</span>`;
    if (nascosto) dd.querySelectorAll('.fg-p').forEach(p => { p.style.clipPath = 'inset(0 100% 0 0)'; });
  }
  const cambia = (dd, t) => { if (dd.dataset.t === t) return; componi(dd, t, !calmo); if (!calmo) aggiungi(v => scrivi(dd, t, v)); };
  function apri(k, subito) {
    const d = document.createElement('div'); d.dataset.voce = k; d.innerHTML = `<dt>${NOMI[k] ? `<a href="${k}">${NOMI[k]}</a>` : 'Per iniziare'}</dt><dd></dd>`;
    const ordine = voci.map(i => i.value), dopo = [...R.querySelectorAll('[data-voce]')].find(r => ordine.indexOf(r.dataset.voce) > ordine.indexOf(k)); R.insertBefore(d, dopo || R.querySelector('[data-riga=pronto]'));
    if (subito || calmo) return componi(d.querySelector('dd'), testoDi(k));
    componi(d.querySelector('dd'), testoDi(k), true); const h = d.offsetHeight; d.animate([{ height: 0, paddingBlock: 0, opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
    aggiungi(v => scrivi(d.querySelector('dd'), testoDi(k), v));
  }
  function chiudi(k) {
    const d = R.querySelector(`[data-voce=${k}]:not(.via)`); if (!d) return; d.classList.add('via'); if (calmo) return d.remove();
    d.style.overflow = 'hidden'; d.animate([{ height: d.offsetHeight + 'px', opacity: 1 }, { height: 0, paddingBlock: 0, opacity: 0 }], { duration: 240, easing: 'ease' }).finished.then(() => d.remove(), () => d.remove());
  }

  // la penna: va dove serve, scrive una parola dopo l'altra, poi torna accanto al prezzo
  let coda = [], attiva = false, occupata = false, px = 0, py = 0, ultimo = -1e4;
  const metti = (x, y, su = 0, g = 0) => { px = x; py = y; P.style.transform = `translate(${x}px,${y}px) rotate(${g}deg) scale(${1 + su * .05})`; };
  const qui = (r, q) => { const z = T.getBoundingClientRect(); return { x: r.left - z.left + r.width * q, y: r.top - z.top + r.height * .76 }; };
  const riposo = () => { const p = [...riga('costo').querySelectorAll('.fg-p')].at(-1), m = p ? qui(p.getBoundingClientRect(), 1) : { x: 0, y: 0 }; return { x: m.x + 9, y: m.y + 2 }; };
  const scritto = () => performance.now() - ultimo < 1100;
  async function sposta(meta, v = 1, basta) {
    const x0 = px, y0 = py, i = performance.now(), a = meta(), d = Math.hypot(a.x - x0, a.y - y0), dura = Math.min(560, 130 + d * .75) / v;
    for (;;) { const t = Math.min(1, (performance.now() - i) / dura), e = t * t * (3 - 2 * t), m = meta(), s = Math.sin(Math.PI * t); metti(x0 + (m.x - x0) * e, y0 + (m.y - y0) * e - s * Math.min(24, d * .1), s, s * 3); if (t >= 1 || basta?.()) return; await passo(); }
  }
  async function scrivi(dd, t, v) {
    const W = [...dd.querySelectorAll('.fg-p')], valida = () => dd.isConnected && dd.dataset.t === t && !dd.closest('.via'); if (!W.length || !valida()) return;
    await sposta(() => qui(W[0].getBoundingClientRect(), 0), v);
    for (const w of W) {
      const i = performance.now(), dura = (w.textContent.length * 15 + 16) / v;
      for (;;) { if (!valida()) return; const o = performance.now(), q = Math.min(1, (o - i) / dura), m = qui(w.getBoundingClientRect(), q); w.style.clipPath = `inset(-20% ${100 - q * 100}% -20% -10%)`; metti(m.x, m.y + Math.sin(o / 19) * 2.4, 0, Math.sin(o / 43) * 1.300); if (q >= 1) break; await passo(); }
      w.style.clipPath = '';
    }
  }
  async function traccia(p, v) {
    const L = p.getTotalLength(), punto = q => { const m = p.getScreenCTM(), a = p.getPointAtLength(L * q), z = T.getBoundingClientRect(); return { x: a.x * m.a + a.y * m.c + m.e - z.left, y: a.x * m.b + a.y * m.d + m.f - z.top }; };
    await sposta(() => punto(0), v * 1.900); const i = performance.now(), dura = (150 + L * 1.100) / v;
    for (;;) { const q = Math.min(1, (performance.now() - i) / dura), m = punto(q); p.style.strokeDashoffset = 1.020 * (1 - q); metti(m.x, m.y); if (q >= 1) break; await passo(); }
    p.style.strokeDashoffset = '';
  }
  async function segui() {  // mentre scrivi il nome la penna ti viene dietro
    while (scritto() && !coda.length) { const r = nome.getBoundingClientRect(), z = T.getBoundingClientRect(), x = r.left - z.left + Math.min(r.width, misura(nome.value, nome)) + 2, y = r.top - z.top + r.height * .7; metti(px + (x - px) * .24, py + (y - py) * .24 + (performance.now() - ultimo < 90 ? Math.sin(performance.now() / 19) * 1.600 : 0)); await passo(); }
  }
  async function lavora() {
    if (attiva) return; attiva = true; const altro = () => coda.length || scritto();
    while (altro()) { if (coda.length) { const c = coda.shift(); occupata = true; await c(1 + coda.length * .7); occupata = false; } else await segui(); }
    await sposta(riposo, 1, altro); attiva = false; if (altro()) lavora();
  }
  const aggiungi = c => { parti(); coda.push(c); lavora(); };
  // un segno a penna: se la penna è libera lo fa lei, altrimenti compare da solo e subito
  const segna = p => { if (calmo) return; parti(); if (occupata || coda.length) p.animate([{ strokeDashoffset: 1.020 }, { strokeDashoffset: 0 }], { duration: 260, easing: 'ease-out' }); else { p.style.strokeDashoffset = 1.020; coda.push(v => traccia(p, v)); lavora(); } };

  // il cerchio attorno alla parola, su misura
  function cerchio(i) {
    const s = i.nextElementSibling; i.parentNode.querySelector('svg')?.remove(); const w = s.offsetWidth + 26, h = 38, c = (x, y) => `${(x * w / 100).toFixed(1)} ${(y * h / 40).toFixed(1)}`;
    i.parentNode.insertAdjacentHTML('beforeend', `<svg class="fg-cerchio" width="${w}" height="${h}" aria-hidden="true"><path pathLength="1" d="M${c(64, 3)}C${c(38, -1)} ${c(6, 4)} ${c(3, 18)}S${c(26, 38.500)} ${c(52, 38)} ${c(99, 31)} ${c(97, 18)} ${c(70, 0)} ${c(36, 6.500)}"/></svg>`);
    return i.parentNode.querySelector('svg path');
  }

  // parole larghe quanto serve
  const M = document.createElement('span'); M.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;white-space:pre;pointer-events:none'; F.append(M);
  const misura = (t, e) => { const c = getComputedStyle(e); M.style.font = c.font; M.style.letterSpacing = c.letterSpacing; M.textContent = t; return M.getBoundingClientRect().width; };
  const largo = () => { sel.style.width = Math.ceil(misura(sel.selectedOptions[0].textContent, sel) + 3) + 'px'; quando.forEach(cerchio); };

  // il messaggio è il foglio
  const elenco = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1);
  function messaggio() {
    const v = voci.filter(i => i.checked), n = nome.value.trim(), q = quando.find(i => i.checked), cose = v.filter(i => i.value !== 'aiuto').map(i => D.v[i.value]), aiuto = v.some(i => i.value === 'aiuto'), chi = sel.selectedOptions[0].textContent;
    const t = [`Ciao Ether! Vorrei un preventivo per ${chi}${n ? `, si chiama ${n}` : ''}.`, cose.length && `Mi serve: ${elenco(cose)}.`, aiuto && (cose.length ? 'Vorrei anche un consiglio su cosa fare per primo.' : 'Non so ancora cosa mi serve: aiutatemi a capire.'), q && `Per quando: ${q.value}.`].filter(Boolean).join(' ');
    F.querySelector('[data-manda]').href = WA + encodeURIComponent(t); F.querySelector('[data-email]').href = `mailto:info@ethermotion.it?subject=${encodeURIComponent('Preventivo per ' + (n || chi))}&body=${encodeURIComponent(t)}`;
    try { sessionStorage.setItem('ether_foglio', JSON.stringify({ n: nome.value, v: v.map(i => i.value), q: q ? quando.indexOf(q) : -1 })); } catch (e) {}
  }
  const rileggi = () => { R.querySelectorAll('[data-voce]:not(.via)').forEach(d => cambia(d.querySelector('dd'), testoDi(d.dataset.voce))); cambia(riga('pronto'), pronto()); messaggio(); };

  voci.forEach(i => i.addEventListener('change', () => { if (i.checked) { segna(i.parentNode.querySelector('path')); apri(i.value); avviso.textContent = `${NOMI[i.value] || 'Per iniziare'}: ${testoDi(i.value)}`; } else chiudi(i.value); cambia(riga('pronto'), pronto()); messaggio(); }));
  quando.forEach(i => i.addEventListener('change', () => { segna(i.parentNode.querySelector('svg path')); messaggio(); }));
  nome.addEventListener('input', () => { messaggio(); if (calmo) return; parti(); ultimo = performance.now(); lavora(); });
  sel.addEventListener('change', () => { ETHER_SETTORE('', D.m[sel.selectedIndex]); largo(); rileggi(); });
  addEventListener('settore', e => { const i = D.m.indexOf(e.detail); if (i >= 0 && i !== sel.selectedIndex) { sel.selectedIndex = i; largo(); rileggi(); } });
  F.addEventListener('submit', e => { e.preventDefault(); nome.blur(); });

  // si riprende da dove eri
  try { const k = D.m.indexOf(sessionStorage.getItem('ether_mestiere') || ''); if (k >= 0) sel.selectedIndex = k; const s = JSON.parse(sessionStorage.getItem('ether_foglio') || 'null'); if (s) { nome.value = s.n || ''; voci.forEach(i => { i.checked = s.v.includes(i.value); }); quando.forEach((i, n) => { i.checked = n === s.q; }); } } catch (e) {}
  largo(); voci.filter(i => i.checked).forEach(i => apri(i.value, true)); componi(riga('pronto'), pronto()); componi(riga('costo'), riga('costo').textContent, !calmo); messaggio();
  let partita = calmo; const costo = riga('costo');
  function parti() { if (partita) return; partita = true; occhio.disconnect(); costo.querySelectorAll('.fg-p').forEach(p => { p.style.clipPath = ''; }); }
  const occhio = new IntersectionObserver(v => { if (!v[0].isIntersecting || partita) return; partita = true; occhio.disconnect(); setTimeout(() => { coda.push(() => scrivi(costo, costo.dataset.t, 1)); lavora(); }, 500); }, { rootMargin: '0px 0px -8% 0px' });
  const sistema = () => { if (attiva) return; const w = costo.querySelector('.fg-p'), m = partita ? riposo() : qui(w.getBoundingClientRect(), 0); metti(m.x, m.y); };
  const comincia = () => { largo(); sistema(); P.classList.add('pronta'); if (!partita) occhio.observe(costo); };
  (document.fonts?.ready || Promise.resolve()).then(comincia); new ResizeObserver(sistema).observe(F); addEventListener('resize', () => { largo(); sistema(); });

  // i tre fogli di sotto si riempiono quando arrivano in vista
  const dp = document.querySelector('.dp'); if (dp) { const o = new IntersectionObserver(v => { if (v[0].isIntersecting) { dp.classList.add('visto'); o.disconnect(); } }, { threshold: .3 }); o.observe(dp); }
})();
