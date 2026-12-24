/* I lavori: il ciclo parte passandoci sopra (sul telefono quando è al centro dello schermo); al tocco si apre la sala col film intero */
(() => {
  const S = document.querySelector('.lavori'); if (!S) return;
  const L = [...S.querySelectorAll('.lav')], D = S.querySelector('dialog'), V = D.querySelector('video'), n = D.querySelector('strong'), r = D.querySelector('p'), t = D.querySelector('.la-tx span');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, risparmia = navigator.connection?.saveData;
  let ora = 0;
  const gira = (b, si) => {
    if (calmo || risparmia) return; let v = b.querySelector('video');
    if (si) { if (!v) { v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = b.dataset.ciclo; v.addEventListener('playing', () => b.classList.add('va')); b.querySelector('img').after(v); } v.play().catch(() => {}); }
    else if (v) { v.pause(); b.classList.remove('va'); }
  };
  if (matchMedia('(hover: hover)').matches) L.forEach(b => { b.addEventListener('pointerenter', () => gira(b, true)); b.addEventListener('pointerleave', () => gira(b, false)); b.addEventListener('focus', () => b.matches(':focus-visible') && gira(b, true)); b.addEventListener('blur', () => gira(b, false)); });
  else { const o = new IntersectionObserver(e => e.forEach(q => gira(q.target, q.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' }); L.forEach(b => o.observe(b)); }

  // il segno di Instagram si disegna quando arriva sullo schermo, e di nuovo passandoci sopra
  const ig = S.querySelector('.la-ig'), scrivi = () => { ig.classList.remove('vista'); ig.offsetWidth; ig.classList.add('vista'); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { ig.classList.add('vista'); o.disconnect(); } }, { threshold: .45 }).observe(ig);
  if (!calmo && matchMedia('(hover: hover)').matches) ig.addEventListener('pointerenter', () => { if (ig.classList.contains('vista')) scrivi(); });

  function mostra(i) {
    ora = (i + L.length) % L.length; const b = L[ora];
    D.classList.toggle('or', b.classList.contains('or')); D.classList.toggle('ve', !b.classList.contains('or'));
    n.textContent = b.querySelector('b').textContent; r.textContent = b.dataset.riga; t.textContent = b.querySelector('i').textContent;
    V.poster = b.querySelector('img').src; V.src = b.dataset.film; V.setAttribute('aria-label', n.textContent); V.play().catch(() => {});
  }
  const chiudi = () => { D.close(); };
  let torna = null; const apri = (i, da) => { torna = da; gira(L[i], false); D.showModal(); document.documentElement.style.overflow = 'hidden'; mostra(i); };
  L.forEach((b, i) => b.addEventListener('click', () => apri(i)));
  addEventListener('film', e => apri(Math.max(0, L.findIndex(b => b.dataset.id === e.detail.id)), e.detail.da)); // dal tasto play in testa alla pagina
  D.addEventListener('close', () => { V.pause(); V.removeAttribute('src'); V.load(); document.documentElement.style.overflow = ''; (torna || L[ora]).focus({ preventScroll: !!torna }); });
  D.querySelector('[data-chiudi]').addEventListener('click', chiudi);
  D.querySelectorAll('[data-passo]').forEach(b => b.addEventListener('click', () => mostra(ora + +b.dataset.passo)));
  D.addEventListener('click', e => { if (e.target === D) chiudi(); });
  D.addEventListener('keydown', e => { if (e.target === V) return; if (e.key === 'ArrowRight') mostra(ora + 1); if (e.key === 'ArrowLeft') mostra(ora - 1); });
})();
