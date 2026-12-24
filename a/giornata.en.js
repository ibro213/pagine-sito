/* Il telefono della giornata. Su schermo largo testo e telefono stanno fermi insieme e la pagina scorre dietro. Un numero solo (pos, da 0 a 5) mette in posa tutti e due
   a ogni fotogramma, quindi non possono sfasarsi: né scorrendo veloce, né tornando indietro. Fermandosi a metà pos finisce sempre su una scena intera. Sul telefono c'è uno schermo per tappa. */
(() => {
  const sez = document.querySelector('.gio'); if (!sez) return;
  const griglia = sez.querySelector('.gio-g'), passi = [...sez.querySelectorAll('.gio-p')], fermo = sez.querySelector('.gio-tel .tel-s'), asse = sez.querySelector('.gio-asse'), nodi = [...asse.querySelectorAll('b')];
  const case_ = passi.map(p => p.querySelector('.tel-s')), scene = passi.map(p => p.querySelector('.sc')), testi = passi.map(p => p.querySelector('.gio-tx')), video = sez.querySelector('video'), N = passi.length;
  scene.forEach(s => s.querySelectorAll('.not,.ch-m>*,.post,.ris,.dom,.pren').forEach((e, i) => e.style.setProperty('--n', i)));
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, largo = matchMedia('(min-width: 901px) and (min-height: 540px)');
  const attese = new Map(), carica = () => { if (!calmo && !video.src) { video.preload = 'auto'; video.src = video.dataset.video; } };
  function vivi(s, si) {
    if (s.classList.contains('vivo') === si) return;
    const pulisci = () => s.classList.remove('tocca', 'fatta'), v = s.querySelector('video'); (attese.get(s) || []).forEach(clearTimeout);
    s.classList.toggle('vivo', si); if (si) pulisci(); else attese.set(s, [setTimeout(pulisci, 600)]);
    if (v && !calmo) { if (si) { carica(); v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); }
    if (si && s.querySelector('.ok')) attese.set(s, [setTimeout(() => s.classList.add('tocca'), 2600), setTimeout(() => { s.classList.remove('tocca'); s.classList.add('fatta'); }, 2850)]);
  }
  let occhio, ora = -1, pos = 0, vel = 0, raf = 0, prima = 0;
  const posa = () => { for (let i = 0; i < N; i++) {
    const d = i - pos, t = testi[i].style, s = scene[i].style, fuori = Math.abs(d) >= 1; if (fuori && s.visibility === 'hidden') continue;
    t.opacity = Math.max(0, 1 - Math.abs(d) * 2.2); t.translate = `0 ${(d * 60).toFixed(2)}px`; s.visibility = fuori ? 'hidden' : 'visible'; s.translate = `0 ${(d > 0 ? d * 100 : d * 26).toFixed(3)}%`;
  } };
  const giro = t => { // una molla senza rimbalzo: parte morbida, arriva in mezzo secondo e, se la meta cambia a metà strada, gira senza scatti
    const dt = Math.min(.05, (t - (prima || t - 16)) / 1000), w = 12, e = pos - ora, c = vel + w * e, k = Math.exp(-w * dt); prima = t;
    pos = ora + (e + c * dt) * k; vel = (vel - w * c * dt) * k; const arrivato = Math.abs(pos - ora) < .0008 && Math.abs(vel) < .01; if (arrivato) { pos = ora; vel = 0; }
    posa(); raf = arrivato ? 0 : requestAnimationFrame(giro);
  };
  function scena(k) {
    if (k === ora) return; const subito = ora < 0 || calmo; ora = k; if (k > 1) carica();
    for (let i = 0; i < N; i++) { passi[i].classList.toggle('qui', i === k); nodi[i].classList.toggle('si', i <= k); vivi(scene[i], i === k); }
    if (subito) { pos = k; vel = 0; posa(); } else if (!raf) { prima = 0; raf = requestAnimationFrame(giro); }
  }
  // quanta strada è fatta, da 0 a 1: a ogni sesto la perla tocca un nodo e comincia la scena dopo
  const corsa = () => griglia.offsetHeight - innerHeight, su = () => griglia.getBoundingClientRect().top;
  function segui() { if (!largo.matches) return; const u = Math.min(1, Math.max(0, -su() / corsa())); asse.style.setProperty('--u', u.toFixed(4)); scena(Math.min(N - 1, Math.floor(u * N + 1e-6))); }
  function tappe() { // le fermate della freccia in basso: una per scena
    griglia.querySelectorAll(':scope>i').forEach(e => e.remove()); if (!largo.matches) return;
    passi.forEach((p, i) => { const t = document.createElement('i'); t.dataset.sezione = ''; t.style.top = `${corsa() * (i + .4) / N + 40}px`; griglia.append(t); });
  }
  function monta() {
    if (occhio) occhio.disconnect(); occhio = null; ora = -1; cancelAnimationFrame(raf); raf = 0; tappe();
    scene.forEach((s, i) => { vivi(s, false); passi[i].classList.remove('qui'); [s, testi[i]].forEach(e => { e.style.opacity = e.style.translate = e.style.visibility = ''; }); (largo.matches ? fermo : case_[i]).append(s); });
    if (largo.matches) {
      tappe(); segui();
    } else {
      occhio = new IntersectionObserver(v => v.forEach(e => vivi(e.target.querySelector('.sc'), e.isIntersecting)), { rootMargin: '-25% 0px -25% 0px' });
      case_.forEach(c => occhio.observe(c));
    }
  }
  passi.forEach((p, i) => p.addEventListener('focusin', () => { if (largo.matches && i !== ora) scrollTo({ top: scrollY + su() + corsa() * (i + .4) / N }); }));
  addEventListener('scroll', segui, { passive: true }); largo.addEventListener('change', monta); addEventListener('resize', () => { if (!largo.matches) return; tappe(); segui(); }); monta();
})();
