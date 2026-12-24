/* I tre siti di esempio che lavorano da soli: si scorre, si preme «Prenota», si sceglie, arriva la conferma. Gira solo quando si vede. */
(() => {
  const S = document.querySelector('.disp'); if (!S) return;
  const L = [...S.querySelectorAll('.por .sitino')], T = [...S.querySelectorAll('.tel .sitino')], tasti = [...S.querySelectorAll('.disp-t button')], barra = S.querySelector('.disp-t'), cur = S.querySelector('.si-cur');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, DUR = 11.5;
  let ora = 0, t0 = 0, passati = 0, fatti = 0, raf = 0, vista = false;
  const dove = (x, y) => { cur.style.setProperty('--cx', x + 'px'); cur.style.setProperty('--cy', y + 'px'); };
  const centro = (e, base) => { let x = e.offsetWidth * .55, y = e.offsetHeight * .6; while (e && e !== base) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; };
  const preme = e => { e.classList.add('giu'); setTimeout(() => e.classList.remove('giu'), 190); };
  const vaiA = (e, s) => dove(...centro(e, s));
  const su = (s, n) => { s.style.setProperty('--sy', n + 'px'); s.classList.toggle('scorsa', !!n); };
  const FILM = [
    [.9, (l, t) => { dove(700, 520); }], [1.9, (l, t) => { su(l, -800); }], [2.3, (l, t) => { su(t, -420); }],
    [4.3, (l, t) => { vaiA(l.querySelector('.si-bar em'), l); }], [4.6, (l, t) => { su(t, 0); }],
    [5.3, (l, t) => { preme(l.querySelector('.si-bar em')); l.classList.add('apre'); }],
    [6.3, (l, t) => vaiA(l.querySelectorAll('.si-op')[0].querySelector('[data-s]'), l)], [7.2, l => { preme(l.querySelectorAll('.si-op')[0].querySelector('[data-s]')); l.classList.add('uno'); }], [6.6, (l, t) => { preme(t.querySelector('.si-hero .si-b')); t.classList.add('apre', 'uno', 'due'); }],
    [7.4, l => vaiA(l.querySelectorAll('.si-op')[1].querySelector('[data-s]'), l)], [8.2, l => { preme(l.querySelectorAll('.si-op')[1].querySelector('[data-s]')); l.classList.add('due'); }],
    [8.4, l => vaiA(l.querySelector('.si-pan .si-b'), l)], [9.2, (l, t) => { preme(l.querySelector('.si-pan .si-b')); l.classList.add('fatto'); }], [9.5, (l, t) => t.classList.add('fatto')], [10, (l, t) => t.classList.add('avviso-si')]].sort((a, b) => a[0] - b[0]);
  const pulisci = s => { s.classList.remove('apre', 'uno', 'due', 'fatto', 'avviso-si'); su(s, 0); };
  function scegli(i, subito) {
    ora = (i + L.length) % L.length; [L, T].forEach(G => G.forEach((s, n) => { if (n === ora) pulisci(s); s.classList.toggle('qui', n === ora); }));
    tasti.forEach((b, n) => b.setAttribute('aria-pressed', n === ora)); passati = 0; fatti = 0; t0 = performance.now(); dove(980, 860); barra.style.setProperty('--dur', DUR + 's');
  }
  const batti = n => { raf = requestAnimationFrame(batti); const t = passati + (n - t0) / 1000; while (fatti < FILM.length && t >= FILM[fatti][0]) FILM[fatti++][1](L[ora], T[ora]); if (t > DUR) scegli(ora + 1); };
  const parti = si => { if (si === vista) return; vista = si; if (calmo) return; if (si) { t0 = performance.now(); raf = requestAnimationFrame(batti); } else { cancelAnimationFrame(raf); passati += (performance.now() - t0) / 1000; } barra.classList.toggle('fermo', !si); };
  tasti.forEach((b, i) => b.addEventListener('click', () => scegli(i)));
  if (!calmo) barra.classList.add('va'); scegli(0);
  new IntersectionObserver(e => parti(e[0].isIntersecting && !document.hidden), { threshold: .2 }).observe(S);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parti(false); else { const r = S.getBoundingClientRect(); parti(r.bottom > 0 && r.top < innerHeight); } });
})();
