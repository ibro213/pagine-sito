(() => {
  const nav = document.querySelector('.nav'), menu = nav.querySelector('.nav-menu');
  const apri = si => { nav.classList.toggle('aperta', si); menu.setAttribute('aria-expanded', si); document.body.style.overflow = si ? 'hidden' : ''; };
  menu.addEventListener('click', () => apri(!nav.classList.contains('aperta')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('aperta')) { apri(false); menu.focus(); } });
  nav.addEventListener('click', e => { if (e.target === nav || e.target.closest('a')) apri(false); });
  matchMedia('(min-width: 901px)').addEventListener('change', () => apri(false));

  // il filo della barra: gira attorno alla capsula dal logo a «Parliamone», di quanto si è letta la pagina
  const via = nav.querySelector('.nav-filo path'), perla = nav.querySelector('.nav-perla'); let lungo = 0;
  const corri = () => {
    if (!lungo) return;
    const k = Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))), p = via.getPointAtLength(lungo * k);
    via.style.strokeDashoffset = lungo * (1 - k) + (k ? 0 : 2); perla.style.transform = `translate(${p.x}px,${p.y}px)`; perla.classList.toggle('su', k > .004);
  };
  const misura = () => { const w = nav.clientWidth, h = nav.querySelector('.nav-filo').clientHeight, r = h / 2; via.setAttribute('d', `M0 ${r}A${r} ${r} 0 0 0 ${r} ${h}H${w - r}A${r} ${r} 0 0 0 ${w} ${r}`); lungo = via.getTotalLength(); via.style.strokeDasharray = `${lungo} ${lungo + 9}`; corri(); };
  new ResizeObserver(misura).observe(nav.querySelector('.nav-filo')); addEventListener('scroll', corri, { passive: true }); addEventListener('load', corri);

  // i telefoni e il portatile disegnati si rimpiccioliscono con @property; dove manca (iPhone fermi a iOS 15) la scala la scrive lo script
  if (!window.CSS?.registerProperty) for (const [c, largo] of [['.tel', 900], ['.por', 1840], ['.st-pila', 780]]) document.querySelectorAll(c).forEach(e => new ResizeObserver(() => e.clientWidth ? e.style.setProperty('--sc', e.clientWidth / largo) : e.style.removeProperty('--sc')).observe(e));

  // chiaro o scuro: si parte da come è impostato il dispositivo, poi vale la scelta di chi visita
  const R = document.documentElement, tema = document.querySelector('.nav-tema'), luce = matchMedia('(prefers-color-scheme: light)');
  const applica = t => { R.dataset.tema = t; document.querySelector('[name=theme-color]').content = t === 'chiaro' ? '#F1EEED' : '#0B0807'; tema.setAttribute('aria-label', t === 'chiaro' ? 'Passa alla versione scura' : 'Passa alla versione chiara'); dispatchEvent(new Event('tema')); };
  applica(R.dataset.tema);
  tema.addEventListener('click', async () => {
    const ora = R.dataset.tema, t = ora === 'scuro' ? 'chiaro' : 'scuro'; try { localStorage.setItem('ether-tema', t); } catch (e) {}
    // le immagini dell'altro colore si caricano prima, così non si vede il vuoto
    const altre = performance.getEntriesByType('resource').map(r => r.name).filter(n => n.includes(`-${ora}.webp`)).map(n => { const i = new Image(); i.src = n.replace(`-${ora}.webp`, `-${t}.webp`); return i.decode().catch(() => {}); });
    await Promise.race([Promise.all(altre), new Promise(s => setTimeout(s, 700))]);
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return applica(t);
    const q = tema.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, raggio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    R.classList.add('cambia-tema'); const v = document.startViewTransition(() => applica(t));
    v.ready.then(() => R.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${raggio}px at ${x}px ${y}px)`] }, { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    v.finished.finally(() => R.classList.remove('cambia-tema'));
  });
  luce.addEventListener('change', e => { let scelto; try { scelto = localStorage.getItem('ether-tema'); } catch (x) {} if (!scelto) applica(e.matches ? 'chiaro' : 'scuro'); });

  // chi arriva da un'altra pagina a un punto preciso (#contatti) ci atterra subito; lo scorrimento morbido vale solo dentro la pagina
  addEventListener('load', () => setTimeout(() => R.classList.add('pronta'), 300));

  // sul telefono le perle si tolgono di mezzo mentre si scende e tornano appena si risale; in testa alle pagine interne coprirebbero il testo.
  // Se a far scendere è la freccia restano, così si può toccare ancora (guidato)
  const az = document.querySelector('.azioni'), piccolo = matchMedia('(max-width: 760px)'), testata = document.querySelector('.testata'); let y0 = scrollY, guidato = false;
  if (az) {
    const togli = d => az.classList.toggle('via', piccolo.matches && !guidato && (scrollY > innerHeight * .5 ? d > 0 : !!testata));
    addEventListener('scroll', () => { const d = scrollY - y0; if (Math.abs(d) < 8) return; togli(d); y0 = scrollY; }, { passive: true });
    piccolo.addEventListener('change', () => togli(0)); togli(0);
  }

  // la freccia porta alla prossima sezione; arrivati in fondo riporta su
  const giu = document.querySelector('[data-scendi]');
  if (giu) {
    const tappe = () => [...document.querySelectorAll('[data-sezione]')].map(s => s.getBoundingClientRect().top + scrollY);
    const prossima = () => tappe().find(y => y > scrollY + 120);
    const fondo = () => prossima() === undefined || scrollY + innerHeight > document.documentElement.scrollHeight - 40;
    const gira = () => { const f = fondo(); giu.classList.toggle('su', f); giu.setAttribute('aria-label', f ? 'Torna in alto' : 'Vai alla prossima sezione'); giu.dataset.nome = f ? 'Torna su' : 'Continua'; };
    let t; const ferma = () => { guidato = false; gira(); }, poi = ms => { clearTimeout(t); t = setTimeout(ferma, ms); };
    giu.addEventListener('click', () => { guidato = true; poi(600); scrollTo({ top: fondo() ? 0 : prossima() - 40 }); });
    addEventListener('scroll', () => poi(120), { passive: true }); gira();
  }

  // L'attività scelta vale su tutte le pagine: il nome che si legge nei messaggi e la chiave del mestiere, uguale nelle due lingue
  const NOMI = {"ristorante":"Ristorante","bar":"Bar e pasticceria","hotel":"Hotel e B&B","negozio":"Negozio","capelli":"Parrucchiere e barbiere","estetica":"Centro estetico e spa","palestra":"Palestra e sport","medico":"Studio medico e dentista","studio":"Studio professionale","officina":"Officina e gommista","impianti":"Idraulico ed elettricista","case":"Agenzia immobiliare","agriturismo":"Agriturismo e cantina","scuola":"Scuola e corsi","animali":"Veterinario e toelettatura","azienda":"Azienda e ingrosso"}, LINGUA = document.documentElement.lang;
  const mem = (k, v) => { try { if (v === undefined) return sessionStorage.getItem('ether_' + k) || ''; sessionStorage.setItem('ether_' + k, v); } catch (e) {} return ''; };
  if (NOMI[mem('mestiere')] && mem('lingua') !== LINGUA) { mem('settore', NOMI[mem('mestiere')]); mem('lingua', LINGUA); }
  window.ETHER_SETTORE = (nome, chiave = Object.keys(NOMI).find(k => NOMI[k] === nome) || '') => {
    mem('settore', nome || NOMI[chiave]); mem('mestiere', chiave); mem('lingua', LINGUA); dispatchEvent(new CustomEvent('settore', { detail: chiave }));
  };

  // WhatsApp parte col messaggio già scritto e, se l'hai scelta, con la tua attività
  const WA = 'https://wa.me/393921248023?text=', SOLITO = 'Ciao Ether! Ho visto il sito e vorrei qualche informazione.';
  const messaggio = (testo, settore) => settore ? testo.replace(/^(Ciao Ether!) ?/, `$1 Ho un’attività: ${settore}. `) : testo;
  const prepara = () => {
    const s = mem('settore');
    document.querySelectorAll('a[data-wa]').forEach(a => { a.href = WA + encodeURIComponent(messaggio(a.dataset.waMsg || SOLITO, s)); });
    document.querySelectorAll('[data-messaggio]').forEach(e => { e.textContent = messaggio(SOLITO, s); });
  };
  addEventListener('settore', prepara); addEventListener('messaggio', prepara); prepara();

  // copia l'indirizzo email
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copia]'); if (!b) return;
    const t = b.dataset.copia; let ok = true;
    try { await navigator.clipboard.writeText(t); } catch (x) { const i = document.createElement('input'); i.value = t; document.body.append(i); i.select(); ok = document.execCommand('copy'); i.remove(); }
    const prima = b.dataset.prima ||= b.textContent; b.textContent = ok ? 'Copiato' : t; setTimeout(() => { b.textContent = prima; }, 1800);
  });

  // «Chiedi a Ether»: l'assistente si carica solo quando serve
  let assistente; const io = document.currentScript?.src || [...document.scripts].find(s => /\/base[^/]*\.js/.test(s.src)).src;
  const chiama = domanda => (assistente ||= new Promise((si, no) => { const s = document.createElement('script'); s.src = io.replace(/base([^/]*)$/, 'assistente$1'); s.onload = si; s.onerror = no; document.head.append(s); })).then(() => window.etherChiedi(domanda));
  document.addEventListener('click', e => { const b = e.target.closest('[data-ether]'); if (b) { e.preventDefault(); chiama(b.dataset.ether || ''); } });
  addEventListener('chiedi', e => chiama(e.detail));
})();
