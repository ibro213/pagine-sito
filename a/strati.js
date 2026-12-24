/* Il sito a strati: si apre scorrendo, si sceglie uno strato dalle voci o toccandolo, e prende il nome che si scrive. Da telefono gli strati sono già aperti lungo la pagina, ognuno sopra la sua spiegazione. */
(() => {
  const S = document.querySelector('.strati'); if (!S) return;
  const pila = S.querySelector('.st-pila'), mondo = S.querySelector('.st-mondo'), piani = [...mondo.children], voci = [...S.querySelectorAll('.st-l li')], tasti = voci.map(v => v.querySelector('button')), g = S.querySelector('.st-g'), fili = [...S.querySelectorAll('.st-fili path')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, stretto = matchMedia('(max-width: 900px)'), asse = S.querySelector('.st-asse'), avviso = S.querySelector('.st-avv'), PASSO = 84, ALZA = 118;
  let att = -1, apri = calmo ? 1 : 0, fino = 0, raf = 0;
  S.querySelectorAll('.st-ossa i,.st-ore i').forEach(e => e.style.setProperty('--n', [...e.parentNode.querySelectorAll('i')].indexOf(e)));
  piani.forEach(p => { const c = document.createElement('i'); c.className = 'st-capo'; c.style.cssText = 'position:absolute;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;animation:none'; p.append(c); });
  const capi = piani.map(p => p.lastChild);

  // i fili vanno dall'angolo di ogni strato alla sua voce
  function tira() {
    raf = 0; const r = g.getBoundingClientRect();
    capi.forEach((c, i) => { const a = c.getBoundingClientRect(), b = tasti[i].getBoundingClientRect(), x1 = a.left - r.left + 10, y1 = a.top - r.top, x2 = b.left - r.left - 16, y2 = b.top + b.height / 2 - r.top, m = x2 - (x2 - x1) * .42; fili[i].setAttribute('d', `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`); });
    if (performance.now() < fino) raf = requestAnimationFrame(tira);
  }
  const muovi = () => { if (stretto.matches) return; fino = performance.now() + 950; raf ||= requestAnimationFrame(tira); };
  function posa() {
    mondo.style.setProperty('--apri', apri);
    piani.forEach((p, i) => { const su = piani.length - 1 - i; p.style.setProperty('--z', (su * (9 + (PASSO - 9) * apri) + (i < att ? ALZA * apri : 0)).toFixed(1)); });
    muovi();
  }
  function scegli(i) {
    att = i;
    piani.forEach((p, n) => { p.classList.toggle('ora', n === i); p.classList.toggle('velo', n < i); p.classList.toggle('sotto', n > i && i > 0); });
    voci.forEach((v, n) => { v.classList.toggle('aperta', n === i); tasti[n].setAttribute('aria-expanded', n === i); fili[n].classList.toggle('ora', n === i); });
    avviso.classList.toggle('arriva', i === 1); posa();
  }
  // da telefono: la perla scende con la pagina e accende lo strato che tocca
  function scendi() {
    const r = asse.getBoundingClientRect(), v = innerHeight, u = Math.min(1, Math.max(0, (v * .56 - r.top) / r.height)); if (r.top > v * 1.5 || r.bottom < -v) return;
    asse.style.setProperty('--u', u.toFixed(4)); let k = 0;
    piani.forEach((p, i) => { const q = p.getBoundingClientRect(), y = q.top + q.height / 2; if (y <= r.top + r.height * u + 6) k = i; if (calmo || y < v * .9) p.classList.add('vista'); });
    if (k !== att) { att = k; piani.forEach((p, i) => p.classList.toggle('ora', i === k)); avviso.classList.toggle('arriva', k === 1); }
  }
  function modo() {
    att = -1; piani.forEach(p => p.classList.remove('velo', 'sotto', 'ora'));
    if (stretto.matches) { S.style.setProperty('--sc', piani[0].parentNode.closest('.st-g').clientWidth * (innerWidth >= 600 ? .5349 : 1) / 776); tasti.forEach(b => { b.tabIndex = -1; b.setAttribute('aria-expanded', true); }); scendi(); }
    else { S.style.removeProperty('--sc'); tasti.forEach(b => b.removeAttribute('tabindex')); scegli(0); scorri(); }
  }
  tasti.forEach((b, i) => b.addEventListener('click', () => scegli(i)));
  piani.forEach((p, i) => p.addEventListener('click', () => stretto.matches || scegli(i)));

  const scorri = () => { if (stretto.matches) return scendi(); if (calmo) return; const r = pila.getBoundingClientRect(), v = innerHeight; if (r.bottom < -200 || r.top > v + 200) return; const n = Math.min(1, Math.max(0, (v * .86 - r.top) / (v * .56))); if (Math.abs(n - apri) > .004) { apri = n; posa(); } };
  addEventListener('scroll', scorri, { passive: true }); stretto.addEventListener('change', modo);
  let largo = 0; new ResizeObserver(() => { if (stretto.matches && largo !== g.clientWidth) { largo = g.clientWidth; modo(); } else { scorri(); muovi(); } }).observe(g); addEventListener('tema', muovi);

  // il nome di chi legge: resta nella pagina, non viene mandato da nessuna parte
  const campo = S.querySelector('.st-nome input'), prima = new Map([...S.querySelectorAll('[data-nome],[data-titolo],[data-sotto],[data-cerca],[data-sito],[data-ris]')].map(e => [e, e.innerHTML]));
  const misura = (n, a, b, c) => n.length < 10 ? a : n.length < 18 ? b : c;
  campo.addEventListener('input', () => {
    const n = campo.value.trim(); S.classList.toggle('mio', !!n);
    if (!n) return prima.forEach((h, e) => { e.innerHTML = h; });
    const sito = (n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'e').replace(/[^a-z0-9]/g, '') || 'iltuonome') + '.it';
    const testi = { nome: n, titolo: n, sotto: 'La tua foto, i tuoi orari, un tasto per prenotare.', cerca: n, ris: n, sito };
    prima.forEach((h, e) => { for (const k in testi) if (k in e.dataset) e.textContent = testi[k]; });
    S.style.setProperty('--cn', misura(n, '60px', '46px', '38px')); S.style.setProperty('--ci', misura(n, '30px', '24px', '19px')); S.style.setProperty('--cs', misura(sito, '54px', '46px', '32px'));
    const wa = document.querySelector('.te-web [data-wa]'); if (wa) { wa.dataset.waMsg = `Ciao Ether! Vorrei un sito per ${n}.`; dispatchEvent(new Event('settore')); }
  });
  modo();
})();
