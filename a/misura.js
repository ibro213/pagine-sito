/* «E nella tua attività?»: tre risposte, un plastico. Un solo vettore di numeri porta perla, stanze, persone e filo da una scelta all'altra, così arrivano sempre insieme.
   Il plastico sta su un tavolo visto dalla stessa macchina con cui sono fatte le stanze (blender/mestieri.py): qui si ragiona in unità del tavolo e si proietta. */
(() => {
  const S = document.querySelector('.mi-corpo'); if (!S) return;
  const q = s => S.querySelector(s), qq = s => [...S.querySelectorAll(s)], fila = q('.mi-fila'), V = q('.mi-v'), F = qq('.mi-filo path'), cur = q('.mi-cursore'), ogg = q('.mi-ogg'), U = qq('.mi-u'), wa = q('.mi-fine .bottone'), voce = q('[role=status]'), asse = q('.mi-asse');
  const G = ['0', '1', '2'].map(g => qq(`[data-g="${g}"] input`)), R = qq('.mi-a').map(a => [...a.children]), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, base = document.currentScript.src.replace(/[^/]*$/, ''), WA = 'https://wa.me/393921248023?text=';
  const scorre = () => fila.scrollWidth > fila.clientWidth + 20, tema = () => document.documentElement.dataset.tema, qui = [0, 0, 1];

  /* il tavolo. px, py: dove cade un punto (x, y), in unità, prima di moltiplicare per la scala */
  const px = (x, y) => .8206 * x - .5714 * y, py = (x, y) => -.2594 * x - .3726 * y, LATO = 6.2942, PASSO = 5.8;
  // cinque posti lungo il filo, da sinistra a destra. Chi non serve sta dentro la prima stanza, e quando serve ne esce scorrendo sul filo
  const NODI = [[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]], [[-PASSO, 0], [-PASSO, 0], [0, 0], [0, -PASSO], [0, -PASSO]], [[-2 * PASSO, 0], [-PASSO, 0], [0, 0], [0, -PASSO], [0, -2 * PASSO]]];
  const VISTI = [[0, 0, 1, 0, 0], [0, 1, 1, 1, 0], [1, 1, 1, 1, 1]], CORNICE = [[-3.25, 3.3, 3.8, 2.7], [-7.95, 6.55, 3.8, 3.7], [-12.7, 9.85, 3.8, 5.2]]; // sinistra, destra, sopra, sotto
  const GENTE = [1, 4, 11, 22], ALTE = [.172, .152, .12, .1];
  const stanze = NODI[0].map((_, i) => { const e = document.createElement('i'); e.append(document.createElement('u'), document.createElement('u')); e.style.zIndex = [3, 2, 1, 2, 3][i]; V.append(e); return e; });
  const pedine = Array.from({ length: 22 }, (_, i) => { const e = document.createElement('b'); e.style.width = 2.3724 * 80 + 'px'; if (!i) e.className = 'tu'; V.append(e); return e; });

  /* come si schierano n persone, a distanza d: con una sede ad angolo davanti all'ingresso, con più sedi in piazza, davanti alla prima. La prima sei tu, in punta */
  function schiera(s, n, d) {
    const r = [];
    if (s) { const m = Math.ceil(Math.sqrt(n)), o = -3.1 - (n > 1 ? .5 * d : 1.7); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) r.push([o - i * d, o - j * d]); return r.sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[0] - b[0]).slice(0, n); }
    const c = -2.32 - d * .62, f = c - d, lato = (o, sx, dx) => { r.push([o, o]); for (let j = 1; j <= Math.max(sx, dx); j++) { if (j <= dx) r.push([o + d * j, o]); if (j <= sx) r.push([o, o + d * j]); } };
    if (n < 22) lato(c, ...({ 1: [0, 0], 4: [1, 2], 11: [4, 6] })[n]); else { lato(f, 5, 6); lato(c, 4, 5); }
    return r;
  }

  /* dove deve stare tutto: [perla, scala, cinque stanze (x, y, quanto si vede), persone (x, y, scala, quanto si vede, quanto sono ancora in alto)] */
  let ora, geo, grande = 1, dito = null;
  const sopra = (e, x = 0, y = 0) => { for (; e && e !== S; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
  function meta() {
    const [m, s, p] = qui, W = V.offsetWidth, H = V.offsetHeight, [X, Y] = sopra(V), [ax, ry] = sopra(q('.mi-r')), [bx, by] = sopra(wa), [ex, ey] = sopra(asse.parentNode), [gx, gy] = sopra(V.parentNode), l = G[0][m].parentNode;
    geo = { W, H, X, Y, ax: ax + parseFloat(getComputedStyle(S).getPropertyValue('--mi-asse')), ry, tel: W > V.parentNode.offsetWidth - 20, uy: U.map(u => ry + u.offsetTop + 17), bx, by: by + wa.offsetHeight / 2, ex, asse: ey + asse.offsetTop + 17, gx, gy };
    const hp = ALTE[p] * Math.min(W, 540) * (W < 500 ? 1.14 : 1) * (s === 2 && p > 1 ? .86 : 1), kp = hp / 1.35, kt = ALTE[3] * Math.min(W, 540) / 1.35, [sx, dx, su, giu] = CORNICE[s]; let k = Math.min(W / (dx - sx), 76), basso = giu, posti;
    for (let i = 0; i < 4; i++) { posti = schiera(s, GENTE[p], 1.1 * kp / k); basso = Math.max(giu, ...posti.map(([x, y]) => py(x, y) + .5 * kp / k)); k = Math.min(W / (dx - sx), H / (su + basso), 76); }
    const ox = X + (W - (sx + dx) * k) / 2, oy = Y + (H - (su + basso) * k) / 2 + su * k, v = [dito ?? l.offsetLeft + l.offsetWidth / 2, k], tutti = schiera(s, 22, 1.1 * kt / k);
    grande = Math.min(W / 6.55, H / 6.5, 76); NODI[s].forEach(([x, y], i) => v.push(ox + px(x, y) * k, oy + py(x, y) * k, VISTI[s][i]));
    for (let i = 0; i < 22; i++) { const [x, y] = posti[i] || tutti[i]; v.push(ox + px(x, y) * k, oy + py(x, y) * k, kp, +(i < posti.length), +(i >= posti.length)); }
    return v;
  }
  function applica(v) {
    const g = geo, [tx, k] = v, bx = tx + g.ex - fila.scrollLeft, by = g.asse, N = []; ora = v;
    cur.style.transform = `translate(${bx.toFixed(1)}px,${by}px)`;
    stanze.forEach((e, i) => { const [x, y, o] = v.slice(2 + i * 3, 5 + i * 3); N.push([x, y]); e.style.width = LATO * grande + 'px'; e.style.transform = `translate(${(x - g.X - .4961 * LATO * k).toFixed(1)}px,${(y - g.Y - .5919 * LATO * k).toFixed(1)}px) scale(${(k / grande).toFixed(4)})`; e.style.opacity = Math.min(1, o * 2.5); e.style.visibility = o > .01 ? 'visible' : 'hidden'; });
    pedine.forEach((e, i) => { const [x, y, kp, o, a] = v.slice(17 + i * 5, 22 + i * 5); e.style.transform = `translate(${(x - g.X - .62 * kp).toFixed(1)}px,${(y - g.Y - 1.5 * kp - a * 60).toFixed(1)}px) scale(${(kp / 80).toFixed(4)})`; e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.zIndex = 10 + Math.round(y - g.Y); });
    /* il filo: riempie l'asse dalla perla fin sopra la prima stanza, scende dietro il suo angolo, passa sotto tutte, esce, attraversa l'oggetto del reparto e scende per le risposte fino al bottone */
    const x0 = N[0][0] + .513 * k, y0 = N[0][1] - 3.3 * k, R = Math.min(64, y0 - by), r = Math.max(-64, Math.min(64, bx - x0)), [ux, uy] = N[4], ax = g.ax, y1 = g.uy[0], Ox = g.tel ? g.X + g.W - 50 : (g.X + g.W + ax) / 2 - 8, Oy = g.tel ? g.ry - 62 : y1;
    let d = `M${bx} ${by}H${x0 + r}C${x0 + r * .4} ${by} ${x0} ${by + R * .4} ${x0} ${by + R}V${y0}C${x0} ${y0 + 1.8 * k} ${N[0][0] - .5 * k} ${N[0][1] - .6 * k} ${N[0]}` + N.slice(1).map(n => `L${n}`).join('');
    d += g.tel ? `C${ux + 1.2 * k} ${uy + .5 * k} ${Ox} ${Oy - 70} ${Ox} ${Oy}C${Ox} ${Oy + 46} ${ax} ${Oy - 4} ${ax} ${y1 - 8}` : `C${ux + 2.2 * k} ${uy + .2 * k} ${Ox} ${Math.max(Oy + 150, uy)} ${Ox} ${Oy}H${ax}`;
    d += `V${g.by - 22}Q${ax} ${g.by} ${ax + 22} ${g.by}H${g.bx + 8}`; F.forEach(f => f.setAttribute('d', d)); ogg.style.translate = `${Ox - g.gx}px ${Oy - g.gy}px`;
  }

  /* la strada fatta dal filo fino a un punto, da 0 a 1: serve alla luce che corre dalla scelta alla risposta */
  const quanto = (x, y) => { const L = F[0].getTotalLength(); let a = 0, m = 1e9; for (let i = 0; i <= 120; i++) { const p = F[0].getPointAtLength(L * i / 120), e = Math.hypot(p.x - x, p.y - y); if (e < m) { m = e; a = i / 120; } } return a; };
  let corsa = 0; const esce = x => 1 - (1 - x) ** 3.6;
  function muovi(subito) {
    const a = meta(), da = ora, io = ++corsa; if (subito || calmo || !da) return applica(a); const t0 = performance.now();
    const passo = t => {
      if (io !== corsa) return; const T = t - t0, e = esce(Math.min(1, T / 760));
      applica(a.map((n, i) => { const w = da[i]; if (w === n) return n; if (i < 17) return w + (n - w) * e; const j = Math.floor((i - 17) / 5), c = (i - 17) % 5, u = Math.min(1, Math.max(0, (T - 90 - j * 17) / (c === 4 ? 330 : 460))); return w + (n - w) * (c === 4 ? (n < w ? u * u : esce(u)) : c === 3 ? Math.min(1, u * 3) : c < 3 && a[17 + j * 5 + 3] && !da[17 + j * 5 + 3] ? 1 : esce(u)); }));
      if (T < 760 + 22 * 17) requestAnimationFrame(passo); else applica(a);
    }; requestAnimationFrame(passo);
  }

  /* le stanze: subito la miniatura, che c'è già, e appena arriva la foto grande la prende il suo posto */
  const pronte = {}, foto = k => { const u = `${base}m-${k}-${tema()}.webp`; return pronte[u] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { pronte[u].fatta = true; ok(u); }); i.onerror = no; i.src = u; }); };
  let turno = 0;
  function arreda(cade) {
    const io = ++turno, m = qui[0], p = foto(G[0][m].value), mini = `${m / 15 * 100}% 0/1600% 100% no-repeat url(${base}mestieri-${tema()}.webp)`, metti = b => stanze.forEach(s => { s.lastChild.style.background = b; });
    // la stanza nuova si posa su quella di prima, che se ne va solo quando è coperta
    stanze.forEach((s, i) => {
      const [giu, su] = s.children; s.getAnimations({ subtree: true }).forEach(a => a.cancel()); giu.style.background = 'none'; if (!cade || calmo) return; s.append(giu); const delay = Math.abs(i - 2) * 60;
      giu.animate([{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'translateY(-8px)', opacity: 1, offset: .45 }, { transform: 'translateY(3px)', opacity: 1, offset: .66, easing: 'ease-out' }, { transform: 'none', opacity: 1 }], { duration: 440, delay, easing: 'cubic-bezier(.4,0,.8,.5)', fill: 'backwards' });
      su.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay: delay + 170, fill: 'forwards' });
    });
    metti(p.fatta ? `0 0/100% 100% no-repeat url(${base}m-${G[0][m].value}-${tema()}.webp)` : mini); p.then(u => { if (io === turno) metti(`0 0/100% 100% no-repeat url(${u})`); }).catch(() => {});
  }
  const capsule = [1, 2].map(g => { const d = q(`[data-g="${g}"]>div`), c = document.createElement('i'); c.className = 'mi-capsula'; d.prepend(c); return [c, g]; });
  const tasti = () => capsule.forEach(([c, g]) => { const l = G[g][qui[g]].parentNode; c.style.width = l.offsetWidth + 'px'; c.style.transform = `translateX(${l.offsetLeft}px)`; });

  function scegli(g, i, da) {
    if (qui[g] === i && da !== 'subito') return; qui[g] = i; G[g][i].checked = true; if (g) tasti();
    if (!g) { arreda(da !== 'subito'); const l = G[0][i].parentNode; if (scorre()) fila.scrollTo({ left: l.offsetLeft + l.offsetWidth / 2 + l.parentNode.offsetLeft - fila.clientWidth / 2, behavior: da === 'subito' || calmo ? 'instant' : 'smooth' }); }
    muovi(da === 'subito'); const ho = G.map((x, n) => x[qui[n]].dataset.ho); wa.href = WA + encodeURIComponent(wa.dataset.frase.replace(/%(\d)/g, (_, n) => ho[n]));
    const scrivi = () => { R[g].forEach((r, n) => r.classList.toggle('su', n === qui[g])); };
    if (da === 'subito') return scrivi(); voce.textContent = R[g][i].textContent; if (calmo) return scrivi();
    // la luce parte da dove hai scelto e arriva alla risposta, che cambia in quel momento
    const u = U[g], a = g ? quanto(ora[8], ora[9]) : 0, b = quanto(geo.ax, geo.uy[g]);
    F[2].animate([{ strokeDashoffset: .045 - a, opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .86 }, { strokeDashoffset: -b, opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.4,.1,.5,1)' });
    ogg.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 420, delay: g ? 150 : 200, easing: 'ease-out' });
    setTimeout(() => { scrivi(); u.classList.add('batte'); setTimeout(() => u.classList.remove('batte'), 150); }, 330);
  }
  G.forEach((x, g) => x.forEach((y, i) => y.addEventListener('change', () => { scegli(g, i); if (!g) { nostro = true; ETHER_SETTORE(y.dataset.nome, y.value); nostro = false; } })));
  if (matchMedia('(hover: hover)').matches) G[0].forEach(y => y.parentNode.addEventListener('pointerenter', () => foto(y.value)));
  let nostro = false; const daFuori = k => G[0].findIndex(y => y.value === k);
  addEventListener('settore', e => { const i = daFuori(e.detail); if (!nostro && i >= 0) scegli(0, i); });
  addEventListener('tema', () => arreda());

  /* sul computer la perla si trascina lungo la fila: le stanze cambiano mentre ci passa sopra */
  asse.addEventListener('pointerdown', e => {
    if (e.button || scorre()) return; e.preventDefault(); asse.setPointerCapture(e.pointerId); asse.style.cursor = 'grabbing';
    const sotto = x => { const r = asse.getBoundingClientRect(); dito = Math.min(r.width - 20, Math.max(20, x - r.left)); const i = G[0].reduce((m, y, n) => Math.abs(y.parentNode.offsetLeft + y.parentNode.offsetWidth / 2 - dito) < Math.abs(G[0][m].parentNode.offsetLeft + G[0][m].parentNode.offsetWidth / 2 - dito) ? n : m, 0); if (i !== qui[0]) scegli(0, i); else muovi(); };
    const va = f => sotto(f.clientX), via = () => { asse.removeEventListener('pointermove', va); asse.style.cursor = ''; dito = null; muovi(); const y = G[0][qui[0]]; nostro = true; ETHER_SETTORE(y.dataset.nome, y.value); nostro = false; };
    asse.addEventListener('pointermove', va); asse.addEventListener('pointerup', via, { once: true }); asse.addEventListener('pointercancel', via, { once: true }); sotto(e.clientX);
  });
  fila.addEventListener('scroll', () => { if (ora) applica(ora); }, { passive: true });
  // da telefono la fila si affaccia un attimo, così si capisce che continua
  const affaccia = () => { if (calmo || fila.scrollLeft || !scorre()) return; let ferma = false; const via = () => { ferma = true; }; ['pointerdown', 'touchstart', 'wheel'].forEach(e => fila.addEventListener(e, via, { once: true, passive: true })); const t0 = performance.now(), passo = t => { const u = Math.min(1, (t - t0) / 1300); if (ferma) return; fila.scrollLeft = 74 * Math.sin(Math.PI * u) ** 2; if (u < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo); };

  let k = ''; try { k = sessionStorage.getItem('ether_mestiere') || ''; } catch (e) {} G.forEach((x, g) => { const i = x.findIndex(y => y.checked); if (i >= 0) qui[g] = i; }); if (daFuori(k) >= 0) qui[0] = daFuori(k);
  const daCapo = () => { corsa++; tasti(); applica(meta()); };
  const vuoto = () => { const v = meta(); for (let i = 0; i < 22; i++) { v[17 + i * 5 + 3] = 0; v[17 + i * 5 + 4] = 1; } return v; };
  /* la prima volta si compone sotto gli occhi: il filo si tira, la stanza si posa, arrivano le persone */
  const parti = () => { S.classList.add('vista'); if (!calmo) { applica(vuoto()); arreda(true); muovi(); setTimeout(affaccia, 1500); } };
  const prepara = () => { qui.forEach((i, g) => scegli(g, i, 'subito')); if (!calmo && !S.classList.contains('vista')) applica(vuoto()); };
  new IntersectionObserver((v, o) => { if (v.some(e => e.isIntersecting)) { o.disconnect(); prepara(); new IntersectionObserver((w, z) => { if (w.some(e => e.isIntersecting)) { z.disconnect(); parti(); } }, { threshold: .35 }).observe(V); let att = 0; new ResizeObserver(() => { cancelAnimationFrame(att); att = requestAnimationFrame(() => { if (S.classList.contains('vista')) daCapo(); else prepara(); }); }).observe(S); } }, { rootMargin: '900px 0px' }).observe(S);
  new IntersectionObserver(v => S.classList.toggle('via', !v[v.length - 1].isIntersecting)).observe(V); document.fonts?.ready.then(() => { if (ora) daCapo(); });
})();
