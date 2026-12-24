/* Il pallottoliere dei social: si parte da una situazione, poi ogni pallina si tocca o si trascina. Sotto, la scelta detta a parole e il messaggio già pronto */
(() => {
  const S = document.querySelector('.quanto'); if (!S) return;
  const T = S.querySelector('.qn-tavola'), R = [...T.querySelectorAll('fieldset')], casi = [...S.querySelectorAll('.qn-casi input')], dice = S.querySelector('.qn-esito p'), wa = S.querySelector('.qn-esito a');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, voce = r => +r.querySelector('input:checked').value;
  R.forEach((r, i) => r.style.setProperty('--n', i));
  const elenco = v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' e ' + v.at(-1);
  const pos = (r, v) => { r.classList.remove('p0', 'p1', 'p2'); r.classList.add('p' + v); };
  function parole() {
    const [tu, noi, solo] = [0, 1, 2].map(v => R.filter(r => voce(r) === v).map(r => r.dataset.voce)), f = [];
    if (noi.length) f.push(`Passi a noi ${elenco(noi)}.`);
    if (solo.length) f.push(`In automatico ${elenco(solo)}.`);
    f.push(!noi.length && !solo.length ? 'Così fai tutto tu. Sposta una pallina verso di noi e ti togliamo un pensiero.' : tu.length ? `A te restano ${elenco([...tu, 'l’ultima parola'])}.` : 'A te resta solo l’ultima parola.');
    dice.textContent = f.join(' ');
    wa.dataset.waMsg = 'Ciao Ether! Vi scrivo per i miei social. ' + (noi.length ? `Vorrei passare a voi: ${elenco(noi)}. ` : '') + (solo.length ? `In automatico: ${elenco(solo)}. ` : '') + (tu.length ? `Tengo io: ${elenco(tu)}. ` : '');
    dispatchEvent(new CustomEvent('messaggio'));
    const ora = R.map(voce).join(''); casi.forEach(c => c.checked = c.value === ora);
  }
  const scegli = (r, v) => { r.querySelector(`input[value="${v}"]`).checked = true; pos(r, v); };
  casi.forEach(c => c.addEventListener('change', () => { T.classList.add('insieme'); R.forEach((r, i) => scegli(r, c.value[i])); parole(); }));
  R.forEach(r => {
    const A = r.querySelector('.qn-asta'), I = [...A.querySelectorAll('input')]; let x0 = null, tira = false;
    I.forEach(i => i.addEventListener('change', () => { T.classList.remove('insieme'); pos(r, i.value); parole(); }));
    // trascinando, la pallina segue il dito; quando la lasci va nel posto libero più vicino
    const dove = e => { const q = A.getBoundingClientRect(), d = A.querySelector('.qn-palla').offsetWidth; return Math.min(+r.style.getPropertyValue('--u') / 2, Math.max(0, (e.clientX - q.left - d / 2) / (q.width - d))); };
    A.addEventListener('pointerdown', e => { x0 = e.clientX; tira = false; });
    A.addEventListener('pointermove', e => { if (x0 === null || (!tira && Math.abs(e.clientX - x0) < 6)) return; if (!tira) { tira = true; A.setPointerCapture(e.pointerId); r.classList.add('tira'); } r.style.setProperty('--qx', dove(e)); });
    const lascia = e => { if (tira) { const x = dove(e) * 2, v = I.map(i => +i.value).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0]; r.offsetWidth; r.classList.remove('tira'); r.style.removeProperty('--qx'); T.classList.remove('insieme'); scegli(r, v); parole(); } x0 = null; tira = false; };
    A.addEventListener('pointerup', lascia); A.addEventListener('pointercancel', lascia);
    A.addEventListener('click', e => { if (e.target !== A) return; const x = dove(e) * 2, v = I.map(i => +i.value).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0]; if (v !== voce(r)) { T.classList.remove('insieme'); scegli(r, v); parole(); } });
  });
  parole();
  // la prima volta le palline partono tutte da te e passano di mano una dopo l'altra
  if (!calmo && 'IntersectionObserver' in window) {
    R.forEach(r => pos(r, 0));
    new IntersectionObserver((v, o) => { if (!v[0].isIntersecting) return; o.disconnect(); T.classList.add('insieme'); R.forEach(r => pos(r, voce(r))); }, { threshold: .35 }).observe(T);
  }
})();
