/* Il banco di montaggio di Motion. Un video solo, con le due metà affiancate (film finito | scena 3D): così restano sempre allo stesso fotogramma.
   Si disegna su canvas: una volta grande, tagliato dalla linea, e tre volte piccolo nei formati. */
(() => {
  const S = document.querySelector('.banco'); if (!S) return;
  const $ = q => S.querySelector(q), $$ = q => [...S.querySelectorAll(q)], A = document.currentScript.src.replace(/[^/]*$/, '');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, stretto = matchMedia('(max-width: 900px)');
  const DUR = 59.9, W = 432, H = 768;
  const SCENE = [
    [0, 'The dish', 'The first shot starts from your dish: a photo taken with your phone is enough.'],
    [6, 'The square', 'We build it in 3D with grey shapes. First we decide where the camera goes, then come the stone and the sun.'],
    [11, 'The dining room', 'The customers begin as coloured figures. Faces, light and tablecloths are added later, on a computer.'],
    [27, 'Inside the dish', 'Here the camera flies through the ingredients: a real film crew couldn’t shoot it.'],
    [36.5, 'The chef', 'He’s the one in the photo: from a sheet of his face he comes out the same in every scene.'],
    [46, 'At the table', 'Music and editing finish the film. You see a preview before you pay, and ask for changes.']];
  const film = $('.ba-film canvas').getContext('2d'), usi = [[$('.ba-v canvas'), 0, 1], [$('.ba-q canvas'), .56, 1], [$('.ba-o canvas'), .6, 1]].map(([c, y]) => ({ x: c.getContext('2d'), c, y }));
  const div = $('.ba-film input'), taglio = $('.ba-taglio'), tempo = $('.ba-dentro > input'), nastro = $('.ba-nastro'), dentro = $('.ba-dentro'), banco = $('.bnc'), ora = $('.ba-ora'), min = $('.ba-min'), foto = $$('.ba-foto button');
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.loop = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
  const ferma = new Image(); let fonte = null, t = 0, d = 50, scena = -1, vuole = null, daUtente = false, ripara, vista = false, pausa = calmo || !!navigator.connection?.saveData, raf = 0;

  /* i capitoli sopra la pellicola */
  const cap = $('.ba-cap');
  SCENE.forEach(([a, nome], i) => { const b = document.createElement('button'), l = (SCENE[i + 1]?.[0] ?? DUR) - a; b.type = 'button'; b.textContent = nome; b.style.cssText = `--a:${a / DUR * 100};--l:${l / DUR * 100}`; b.addEventListener('click', () => { spegni(); vai(a + .05); }); cap.append(b); });
  const capi = [...cap.children];

  function disegna() {
    if (!fonte) return;
    const x = W * d / 100;
    if (x < W) film.drawImage(fonte, x, 0, W - x, H, x, 0, W - x, H);
    if (x > 0) film.drawImage(fonte, W, 0, x, H, 0, 0, x, H);
    usi.forEach(u => { if (!u.c.offsetParent) return; const h = u.c.height; u.x.drawImage(fonte, 0, (H - h) * u.y, W, h, 0, 0, W, h); });
  }
  function segna() {  // porta il tempo ovunque serva
    const p = t / DUR; banco.style.setProperty('--p', p.toFixed(5)); tempo.value = t; const s = Math.floor(t); min.textContent = `0:${String(s).padStart(2, '0')} / 1:00`;
    if (stretto.matches && !daUtente) nastro.scrollLeft = p * dentro.offsetWidth;
    let k = SCENE.findLastIndex(q => t >= q[0]); if (k < 0) k = 0;
    if (k !== scena) {
      scena = k; capi.forEach((b, i) => b.setAttribute('aria-current', i === k)); tempo.setAttribute('aria-valuetext', SCENE[k][1]);
      ora.firstElementChild.textContent = SCENE[k][1]; ora.lastElementChild.textContent = SCENE[k][2];
      if (!calmo && ora.animate) ora.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }
  const batti = () => { raf = requestAnimationFrame(batti); if (v.readyState < 2 || v.seeking) return; fonte = v; if (!v.paused && !daUtente) { t = v.currentTime; segna(); } disegna(); };
  const accendi = si => { cancelAnimationFrame(raf); if (si) batti(); };

  /* andare a un punto: se il video sta ancora cercando il fotogramma di prima, tiene solo l'ultima richiesta */
  function cerca() { if (vuole === null || v.readyState < 1) return; if (v.seeking) return; const q = vuole; vuole = null; v.currentTime = q; }
  v.addEventListener('seeked', () => { fonte = v; disegna(); cerca(); });
  function vai(q) { t = Math.max(0, Math.min(DUR - .1, q)); vuole = t; segna(); cerca(); if (!v.src) carica(); }
  function stato() { const gira = !v.paused; banco.classList.toggle('gira', gira); $('.ba-play').setAttribute('aria-label', gira ? 'Pause' : 'Play'); }
  v.addEventListener('play', stato); v.addEventListener('pause', stato);
  const parti = () => { carica(); v.play().catch(() => {}); };
  function carica() { if (v.src) return; v.src = A + 'banco.mp4'; v.load(); }
  v.addEventListener('loadedmetadata', cerca);

  $('.ba-play').addEventListener('click', () => { carica(); if (v.paused) { pausa = false; parti(); } else { pausa = true; v.pause(); } });
  $('.ba-audio').addEventListener('click', e => { v.muted = !v.muted; banco.classList.toggle('suona', !v.muted); e.currentTarget.setAttribute('aria-pressed', !v.muted); if (!v.muted && v.paused) { pausa = false; carica(); parti(); } });

  /* la linea fra scena 3D e film */
  const linea = n => { d = n; taglio.style.setProperty('--d', n); $('.ba-et-3d').style.opacity = n < 24 ? 0 : 1; $('.ba-et-fi').style.opacity = n > 74 ? 0 : 1; disegna(); };
  let anim = 0; div.addEventListener('input', () => { cancelAnimationFrame(anim); anim = -1; linea(+div.value); });
  div.addEventListener('pointerdown', () => { cancelAnimationFrame(anim); anim = -1; });

  /* la testina: sul computer si trascina, sul telefono scorre la pellicola */
  tempo.addEventListener('input', () => { spegni(); vai(+tempo.value); });
  const riprende = () => { clearTimeout(ripara); ripara = setTimeout(() => { daUtente = false; if (vista && !pausa) parti(); }, 700); };
  tempo.addEventListener('pointerdown', () => { v.pause(); clearTimeout(ripara); }); tempo.addEventListener('change', riprende);
  const tocco = () => { if (!stretto.matches) return; daUtente = true; clearTimeout(ripara); v.pause(); carica(); };
  nastro.addEventListener('touchstart', tocco, { passive: true }); nastro.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') tocco(); }); nastro.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { tocco(); riprende(); } }, { passive: true });
  nastro.addEventListener('scroll', () => { if (!daUtente || !stretto.matches) return; spegni(); vai(nastro.scrollLeft / dentro.offsetWidth * DUR); riprende(); }, { passive: true });
  nastro.addEventListener('touchend', riprende, { passive: true });

  /* una foto accende i pezzi di film in cui compare */
  const spegni = () => { foto.forEach(b => b.setAttribute('aria-pressed', false)); capi.forEach(b => b.classList.remove('luce')); };
  foto.forEach(b => b.addEventListener('click', () => { const era = b.getAttribute('aria-pressed') === 'true'; spegni(); if (era) return; b.setAttribute('aria-pressed', true); b.dataset.parti.split(',').forEach(i => capi[i].classList.add('luce')); daUtente = false; vai(+b.dataset.vai); }));
  stretto.addEventListener('change', segna);

  t = calmo ? 24 : 0; segna(); linea(50);
  ferma.onload = () => { if (!fonte || fonte === ferma) { fonte = ferma; disegna(); } };
  // il fotogramma fermo arriva prima; il film (5 MB) solo quando la sezione entra davvero nello schermo
  const quando = (margine, fa) => new IntersectionObserver((e, o) => { if (e.some(q => q.isIntersecting)) { o.disconnect(); fa(); } }, { rootMargin: margine + 'px 0px' }).observe($('.bnc'));
  quando(900, () => { ferma.src = A + 'banco.webp'; });
  if (!navigator.connection?.saveData) quando(0, () => { if (calmo) vai(24); else carica(); });
  let prima = true;
  new IntersectionObserver(e => {
    vista = e[0].isIntersecting; accendi(vista);
    if (vista && !pausa) parti(); else if (!vista) v.pause();
    if (vista && prima && !calmo) {  // la prima volta la linea parte da destra e scopre il film
      prima = false; const da = performance.now(); const passo = n => { const q = Math.min(1, (n - da) / 2600), e = q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2; linea(100 - e * 58); div.value = d; if (q < 1 && anim !== -1) anim = requestAnimationFrame(passo); }; anim = requestAnimationFrame(passo);
    }
  }, { threshold: .35 }).observe($('.ba-film'));
})();
