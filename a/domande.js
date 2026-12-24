/* Domande frequenti: quattro argomenti e un campo solo. Mentre scrivi restano le domande che c'entrano; con Invio la fai all'assistente */
(() => {
  const S = document.querySelector('.domande'); if (!S) return;
  const inp = S.querySelector('input'), temi = [...S.querySelectorAll('.do-temi button')], righe = [...S.querySelectorAll('details')], niente = S.querySelector('.do-niente'); let tema = 'inizio';
  const piano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
  const VUOTE = new Set('come cosa quale quali quando quanto quanta che chi con per una uno del della dei delle gli nel sul mio mia miei posso devo fate avete sono siete non piu poi anche'.split(' '));
  const parole = s => ` ${piano(s).split(/[^a-z0-9]+/).join(' ')} `, testo = new Map(righe.map(d => [d, [parole(d.firstElementChild.textContent), parole(d.textContent)]]));
  /* si cerca l'inizio delle parole; quelle corte devono essere uguali */
  const ce = (t, w) => t.includes(w.length < 4 ? ` ${w} ` : ` ${w}`);
  function mostra() {
    const cerca = parole(inp.value).split(' ').filter(w => (w.length > 2 || w === 'ia') && !VUOTE.has(w)).map(w => w.length > 5 ? w.slice(0, -2) : w.slice(0, 4)); let n = 0;
    const punti = cerca.length ? righe.map(d => { const [s, t] = testo.get(d); return cerca.reduce((a, w) => a + (ce(s, w) ? 3 : ce(t, w) ? 1 : 0), 0); }) : null, max = punti ? Math.max(...punti) : 0;
    righe.forEach((d, i) => { const si = punti ? punti[i] > 0 && punti[i] >= max * .33 : d.dataset.t === tema; d.hidden = !si; if (si) n++; });
    temi.forEach(b => b.setAttribute('aria-pressed', !punti && b.dataset.t === tema)); niente.hidden = n > 0;
    if (punti && n && !righe.some(d => !d.hidden && d.open)) righe[punti.indexOf(max)].open = true;
  }
  temi.forEach(b => b.addEventListener('click', () => { tema = b.dataset.t; inp.value = ''; mostra(); const p = righe.find(d => !d.hidden); if (p && !righe.some(d => !d.hidden && d.open)) p.open = true; }));
  inp.addEventListener('input', mostra);
  const chiedi = () => dispatchEvent(new CustomEvent('chiedi', { detail: inp.value.trim() }));
  S.querySelector('form').addEventListener('submit', e => { e.preventDefault(); inp.blur(); chiedi(); }); niente.querySelector('button').addEventListener('click', chiedi);
  mostra();
})();
