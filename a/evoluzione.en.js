/* L'evoluzione: un solo corpo di puntini che diventa pietra, ruota, macchina, lampadina, computer, smartphone ed Ether.
   Ogni forma è campionata su superfici 3D vere (posizione, normale, materia): la luce la fa leggere come un oggetto e ogni materia ha i suoi colori.
   I nomi e le frasi stanno nella pagina (parti/evoluzione.html) e qui diventano puntini anche loro: nome, frase, linea e oggetto si sciolgono e si riformano insieme.
   La linea va dal nome all'oggetto: quando lo tocca, l'oggetto si accende.
   Si ferma fuori schermo, a scheda nascosta e col suo tasto; con «riduci movimento» resta sull'ultima tappa e, se si sceglie un nome, cambia di netto. */
(async function () {
  const tela = document.getElementById('evoluzione');
  if (!tela) return;
  const quadro = document.querySelector('.ev'), prendi = q => quadro.querySelector(q), passi = [...quadro.querySelectorAll('.ev-passi li')], posto = prendi('.ev-posto'), scritte = [...posto.children], tasto = prendi('.ev-ferma');
  const gl = tela.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  const senza = () => { tela.remove(); quadro.classList.add('senza'); };
  if (!gl) return senza();

  const FERMO = matchMedia('(prefers-reduced-motion: reduce)').matches, impilato = () => getComputedStyle(prendi('.ev-lista')).getPropertyValue('--impilato').trim() === '1', stretto = impilato(), piccolo = innerWidth < 640; // stretto: le parole stanno sopra all'oggetto, non accanto
  const TAU = Math.PI * 2, N = piccolo ? 18000 : 38000;

  /* ---------- le materie: ombra, corpo e luce, prima per la pagina scura e poi per la chiara ---------- */
  const MATERIE = {
    crema: ['#7A6557 #E6D8CC #FFFBF6', '#35261C #7F6A5B #B09A8A'],
    pietra: ['#5A3A29 #B58564 #F0D3B8', '#43291B #8F6544 #C0906A'],
    selce: ['#43261B #8C5B45 #D2A283', '#2E1811 #6D4735 #A3765A'],
    legno: ['#5B2C0E #C47538 #F5C68E', '#4A2008 #A85A20 #DB9450'],
    miele: ['#7A3E0C #E8983E #FFDFA6', '#6E3705 #CC7A18 #F0A840'],
    ferro: ['#453D38 #A3968D #F2EBE5', '#211A16 #5B514A #978A81'],
    rame: ['#6A2208 #E5682A #FFC596', '#5E1D03 #C94E12 #F18B4B'],
    ambra: ['#8A4A00 #FFAE2B #FFEAB8', '#9A4F00 #E88E05 #FFB53A'],
    arancio: ['#8A2C00 #FF7012 #FFC48C', '#9C2E00 #F25F00 #FF9040'],
    brace: ['#631300 #EE4708 #FF9C6C', '#7C1400 #DD3C00 #FF7A48'],
    grafite: ['#2B221D #6A5B52 #BDAEA4', '#1A120E #43362E #83746A'],
    corallo: ['#7A2418 #F27B5B #FFC9B4', '#8C2413 #DB5836 #F79A7D']
  };
  const M = {}; Object.keys(MATERIE).forEach((k, i) => { M[k] = i; });
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---------- campionamento ---------- */
  let seme = 7;
  const rnd = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; };
  const uno = v => v[rnd() * v.length | 0];
  // SEGNO è piatto e si accende al momento k; LETTERA e FILO vanno lungo la sfumatura del logo; CALDO è la luce della lampadina
  const SOLIDO = 0, SEGNO = 1, LETTERA = 2, VETRO = 3, CALDO = 4, FILO = 5, SPUNTA = 6;
  // un «pezzo» è { peso, fai() } e ogni puntino è [x,y,z, nx,ny,nz, tono, tipo, k, materia]
  const P = (p, n, m, tono = 1, tipo = SOLIDO, k = 0) => [p[0], p[1], p[2], n[0], n[1], n[2], tono, tipo, k, typeof m === 'string' ? M[m] : m];

  function scatola(cx, cy, cz, sx, sy, sz, o) {
    const d = o.d || 1, tono = o.tono || 1, H = [sx / 2, sy / 2, sz / 2], out = [];
    for (let asse = 0; asse < 3; asse++) for (const s of [-1, 1]) {
      if (o.salta && o.salta(asse, s)) continue;
      const a = H[(asse + 1) % 3], b = H[(asse + 2) % 3];
      out.push({ peso: 4 * a * b * d, fai() { const p = [0, 0, 0], n = [0, 0, 0]; n[asse] = s; p[asse] = s * H[asse]; p[(asse + 1) % 3] = (rnd() * 2 - 1) * a; p[(asse + 2) % 3] = (rnd() * 2 - 1) * b; return P([p[0] + cx, p[1] + cy, p[2] + cz], n, o.m, tono); } });
    }
    const lato = (o.bordo === undefined ? 9 : o.bordo) * d * .02;
    if (lato) for (let asse = 0; asse < 3; asse++) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
      const i = (asse + 1) % 3, j = (asse + 2) % 3;
      out.push({ peso: 2 * H[asse] * lato, fai() { const p = [0, 0, 0], n = [0, 0, 0]; p[asse] = (rnd() * 2 - 1) * H[asse]; p[i] = s1 * H[i]; p[j] = s2 * H[j]; n[i] = s1 * .7; n[j] = s2 * .7; return P([p[0] + cx, p[1] + cy, p[2] + cz], n, o.mb || o.m, tono * 1.25); } });
    }
    return out;
  }
  // figura piana con spessore: dentro(x,y) decide la faccia, i contorni fanno fianchi e spigoli
  function estruso(dentro, contorni, area, sp, o) {
    const R = o.R || 1.1, d = o.d || 1, tono = o.tono || 1, k = o.k || 0, out = [], h = sp / 2;
    for (const s of [1, -1]) if (o.faccia !== 0) out.push({ peso: area * d * (s > 0 ? 1 : .5), fai() { let x, y, g = 0; do { x = (rnd() * 2 - 1) * R; y = (rnd() * 2 - 1) * R; } while (!dentro(x, y) && ++g < 400); return P([x, y, s * h], [0, 0, s], o.m, tono, SOLIDO, k); } });
    for (const c of contorni) {
      const nor = t => { const a = c.f(t - .0008), b = c.f(t + .0008), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l * c.v, -dx / l * c.v]; };
      out.push({ peso: c.l * sp * d, fai() { const t = rnd(), p = c.f(t), n = nor(t); return P([p[0], p[1], (rnd() * 2 - 1) * h], [n[0], n[1], 0], o.mf || o.m, tono, SOLIDO, k); } });
      for (const s of [1, -1]) out.push({ peso: c.l * (o.bordo || .1) * d * (s > 0 ? 1 : .5), fai() { const t = rnd(), p = c.f(t), n = nor(t); return P([p[0], p[1], s * h], [n[0] * .6, n[1] * .6, s * .8], o.mb || o.m, tono * 1.25, SOLIDO, k); } });
    }
    return out;
  }
  const cerchio = (r, v, cx = 0, cy = 0) => ({ l: TAU * r, v, f: t => [cx + r * Math.cos(t * TAU), cy + r * Math.sin(t * TAU)] });
  function rotazione(prof, d, m, tipo = SOLIDO, tono = 1) { // profilo [[r,y],…] girato intorno a y
    const out = [];
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], L = Math.hypot(r1 - r0, y1 - y0) || 1, ny = (r0 - r1) / L, nr = (y1 - y0) / L, s = nr < 0 ? -1 : 1;
      out.push({ peso: Math.PI * (r0 + r1) * L * d, fai() { const t = rnd(), a = rnd() * TAU, r = r0 + (r1 - r0) * t; return P([r * Math.cos(a), y0 + (y1 - y0) * t, r * Math.sin(a)], [s * nr * Math.cos(a), s * ny, s * nr * Math.sin(a)], m, tono, tipo); } });
    }
    return out;
  }
  function filo(f, l, o) { // curva f(t) -> [x,y,z], con un po' di spessore
    const g = o.g || .008;
    return [{ peso: l * (o.d || .06), fai() { const t = rnd(), p = f(t), a = rnd() * TAU, r = Math.sqrt(rnd()) * g; return P([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2] || 0], [0, 0, 1], o.m || 0, o.tono || 1, o.tipo || SEGNO, typeof o.k === 'function' ? o.k(t) : o.k || 0); } }];
  }
  const segmento = (a, b, o) => filo(t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t], Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)), o);
  const sposta = (pezzi, dx, dy, dz, s = 1) => pezzi.map(q => ({ peso: q.peso * s * s, fai() { const p = q.fai(); p[0] = p[0] * s + dx; p[1] = p[1] * s + dy; p[2] = p[2] * s + dz; return p; } }));
  function tondo(w, h, r) { // rettangolo con gli angoli tondi
    const a = w / 2, b = h / 2, L = 2 * (w - 2 * r) + 2 * (h - 2 * r) + TAU * r;
    const dentro = (x, y) => { const X = Math.abs(x), Y = Math.abs(y); if (X > a || Y > b) return false; const u = X - (a - r), v = Y - (b - r); return !(u > 0 && v > 0 && u * u + v * v > r * r); };
    const f = t => {
      let s = ((t % 1) + 1) % 1 * L; const o = w - 2 * r, q = h - 2 * r, c = TAU * r / 4, arco = (x, y, g0) => u => { const g = g0 + u / r; return [x + r * Math.cos(g), y + r * Math.sin(g)]; };
      const pezzi = [[o, u => [-a + r + u, -b]], [c, arco(a - r, -b + r, -Math.PI / 2)], [q, u => [a, -b + r + u]], [c, arco(a - r, b - r, 0)], [o, u => [a - r - u, b]], [c, arco(-a + r, b - r, Math.PI / 2)], [q, u => [-a, b - r - u]], [c, arco(-a + r, -b + r, Math.PI)]];
      for (const [l, g] of pezzi) { if (s <= l) return g(s); s -= l; } return [-a + r, -b];
    };
    return { dentro, c: { l: L, v: 1, f }, area: w * h - (4 - Math.PI) * r * r };
  }
  const piastra = (x, y, z, w, h, r, o) => { // solo la faccia davanti: per quello che c'è sugli schermi
    const q = tondo(w, h, r), n = [0, 0, 1];
    return [{ peso: q.area * (o.d || 1), fai() { let u, v; do { u = (rnd() - .5) * w; v = (rnd() - .5) * h; } while (!q.dentro(u, v)); return P([x + u, y + v, z], n, o.m, o.tono || 1, SEGNO, o.k || 0); } },
      { peso: q.c.l * (o.bordo === undefined ? .05 : o.bordo), fai() { const p = q.c.f(rnd()); return P([x + p[0], y + p[1], z], n, o.mb || o.m, (o.tono || 1) * 1.2, SEGNO, o.k || 0); } }];
  };

  /* ---------- le forme ---------- */
  function pietra() { // una selce scheggiata a mano: larga sotto, a punta sopra
    const piani = [];
    for (let i = 0; i < 64; i++) { // facce sparse in modo regolare, poi mosse
      const y = 1 - 2 * (i + .5) / 64, r = Math.sqrt(1 - y * y), a = i * 2.39996 + (rnd() - .5) * 1.1, n = [r * Math.cos(a) + (rnd() - .5) * .34, y + (rnd() - .5) * .34, r * Math.sin(a) + (rnd() - .5) * .34], l = Math.hypot(...n);
      piani.push({ n: n.map(v => v / l), d: .8 + rnd() * .2, m: uno(['pietra', 'pietra', 'selce', 'selce', 'rame', 'legno']), tono: .82 + rnd() * .36 });
    }
    const fai = spigolo => () => {
      for (let g = 0; ; g++) {
        const y = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - y * y), d = [r * Math.cos(a), y, r * Math.sin(a)];
        let m = 9, m2 = 9, q = null;
        for (const f of piani) { const c = d[0] * f.n[0] + d[1] * f.n[1] + d[2] * f.n[2]; if (c < .05) continue; const t = f.d / c; if (t < m) { m2 = m; m = t; q = f; } else if (t < m2) m2 = t; }
        if (spigolo && m2 - m > .014 && g < 300) continue;
        const Y = d[1] * m, largo = 1 - .7 * Math.pow(Math.max(0, (Y + .35) / 1.35), 1.7), n = [q.n[0] / .84, q.n[1], q.n[2] / .62], l = Math.hypot(...n), filante = Math.abs(d[2]) < .3;
        return P([d[0] * m * .84 * largo, Y * 1.1, d[2] * m * .46 * largo], n.map(v => v / l), spigolo ? (filante ? 'ambra' : uno(['arancio', 'arancio', 'miele'])) : q.m, spigolo ? 1.2 : q.tono * (.9 + .2 * rnd()));
      }
    };
    return [{ peso: 7.4, fai: fai(false) }, { peso: 2.6, fai: fai(true) }];
  }
  function ruota() {
    const anello = (a, b, sp, o) => estruso((x, y) => { const r = Math.hypot(x, y); return r < b && r > a; }, [cerchio(b, 1), cerchio(a, -1)], Math.PI * (b * b - a * a), sp, o), out = [];
    out.push(...anello(.79, .95, .24, { m: 'legno', mb: 'miele', d: 1.7 }), ...anello(.955, 1.03, .28, { m: 'ferro', mb: 'crema', mf: 'ferro', d: 1.7 }));
    out.push(...anello(.08, .23, .42, { m: 'arancio', mb: 'ambra', mf: 'brace', R: .24, d: 2.6 }));
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10, c = Math.cos(a), s = Math.sin(a);
      out.push(...scatola(.51, 0, 0, .58, .078, .11, { m: 'miele', mb: 'ambra', d: 2.1, bordo: 4, salta: x => x === 0 }).map(q => ({ peso: q.peso, fai() { const p = q.fai(); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2], p[3] * c - p[4] * s, p[3] * s + p[4] * c, p[5], p[6], p[7], p[8], p[9]]; } })));
    }
    return out;
  }
  // due ruote dentate che s'ingranano: la piccola gira più in fretta, al contrario
  const DENTI = [{ z: 14, r: .74, x: -.3, y: -.2 }, { z: 8, r: .74 * 8 / 14 }], LINEA = .82; { const g = DENTI[1], l = DENTI[0].r + g.r; g.x = DENTI[0].x + l * Math.cos(LINEA); g.y = DENTI[0].y + l * Math.sin(LINEA); }
  function ruotaDentata({ z, r }, giro, o) {
    const da = r - .105, al = r + .095, u4 = (u, a, b) => da + (al - da) * (u - a) / (b - a), raggio = a => { const u = (((a / TAU * z) % 1) + 1) % 1; return u < .18 ? da : u < .33 ? u4(u, .18, .33) : u < .67 ? al : u < .82 ? u4(u, .82, .67) : da; };
    const buco = r * .24, fori = []; if (z > 10) for (let i = 0; i < 6; i++) fori.push([r * .56 * Math.cos(i * TAU / 6 + .26), r * .56 * Math.sin(i * TAU / 6 + .26)]);
    const out = estruso((x, y) => { const q = Math.hypot(x, y); return q > buco && q < raggio(Math.atan2(y, x)) && !fori.some(f => Math.hypot(x - f[0], y - f[1]) < r * .15); },
      [{ l: 5.2 * r + z * .3, v: 1, f: t => { const a = t * TAU, q = raggio(a); return [q * Math.cos(a), q * Math.sin(a)]; } }, cerchio(buco, -1), ...fori.map(f => cerchio(r * .15, -1, f[0], f[1]))], Math.PI * r * r * .8, .3, { ...o, R: al, k: giro, bordo: .16 });
    out.push(...estruso((x, y) => { const q = Math.hypot(x, y); return q > buco && q < buco + .07; }, [cerchio(buco + .07, 1)], .1, .4, { m: o.mb, mf: o.mf, mb: o.mb, R: buco + .08, k: giro, d: 1.6 }));
    return out;
  }
  const macchina = () => DENTI.flatMap((g, i) => sposta(ruotaDentata(g, i + 1, i ? { m: 'crema', mf: 'ferro', mb: 'crema', d: 1.3 } : { m: 'rame', mf: 'brace', mb: 'miele', d: 1.2 }), g.x, g.y, 0));
  function lampadina() {
    const prof = []; // vetro
    for (let i = 0; i <= 34; i++) { const a = Math.PI / 2 - i / 34 * 2.35; prof.push([Math.max(.001, .64 * Math.cos(a)), .42 + .64 * Math.sin(a)]); }
    const u = prof[prof.length - 1]; for (let i = 1; i <= 10; i++) { const t = i / 10, e = t * t * (3 - 2 * t); prof.push([u[0] + (.27 - u[0]) * e, u[1] + (-.44 - u[1]) * t]); }
    const out = rotazione(prof, 1.15, 'crema', VETRO), vite = []; for (let i = 0; i <= 40; i++) { const t = i / 40; vite.push([.265 + .022 * Math.sin(t * TAU * 4), -.46 - t * .36]); }
    out.push(...rotazione(vite, 3.2, 'miele'), ...rotazione([[.25, -.82], [.13, -.93], [.001, -.95]], 3, 'ferro'));
    for (const s of [-1, 1]) out.push(...segmento([s * .07, -.42, 0], [s * .2, .3, 0], { d: .12, tono: .9, m: 'crema', g: .007 }));
    out.push(...filo(t => [-.2 + .4 * t, .3 + .07 * Math.sin(t * Math.PI) + .05 * Math.cos(t * TAU * 6), .05 * Math.sin(t * TAU * 6)], 2.2, { d: .3, tipo: CALDO, m: 'arancio', g: .014 }));
    for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i - 4) * .47, c = Math.cos(a), s = Math.sin(a), r = i % 2 ? .84 : .8, l = i % 2 ? .1 : .19; out.push(...segmento([r * c, .42 + r * s, 0], [(r + l) * c, .42 + (r + l) * s, 0], { d: .42, tipo: CALDO, m: 'ambra', k: 1, g: .017 })); }
    return out;
  }
  function computer() {
    const q = tondo(1.1, .8, .07), Z = .385, Y = .36, out = scatola(0, .28, -.08, 1.42, 1.18, .92, { m: 'crema', d: .95, bordo: 10, salta: (a, s) => a === 2 && s > 0 });
    out.push({ peso: 1.42 * 1.18 - q.area, fai() { let x, y; do { x = (rnd() - .5) * 1.42; y = .28 + (rnd() - .5) * 1.18; } while (q.dentro(x, y - Y)); return P([x, y, Z - .005], [0, 0, 1], 'crema', .92); } });
    out.push({ peso: q.c.l * .15, fai() { const p = q.c.f(rnd()); return P([p[0], p[1] + Y, Z], [0, 0, 1], 'miele', 1.2, SEGNO); } }, { peso: .22, fai() { let u, v; do { u = (rnd() - .5) * 1.1; v = (rnd() - .5) * .8; } while (!q.dentro(u, v)); return P([u, v + Y, Z], [0, 0, 1], 'grafite', .7, SEGNO); } });
    // sullo schermo i conti si scrivono da soli: tre colonne di numeri, il totale, e le barre che salgono
    const S = (x, y, l, m, k, g = .013) => out.push(...segmento([x, y, Z + .004], [x + l, y, Z + .004], { d: .17, g, m, tono: 1.1, k }));
    [.62, .53, .44].forEach((y, r) => { S(-.44, y, [.2, .15, .23][r], 'crema', .1 + r * .18); S(-.16, y, .1, 'ambra', .16 + r * .18); S(-.01, y, .1, 'ambra', .22 + r * .18); });
    S(-.44, .31, .16, 'crema', .66); S(-.1, .31, .19, 'arancio', .72, .02);
    [.13, .22, .3, .43].forEach((h, i) => out.push(...piastra(.2 + i * .09, .1 + h / 2, Z + .004, .058, h, .012, { m: ['ambra', 'miele', 'arancio', 'brace'][i], d: 2.4, k: .3 + i * .14, bordo: .08 })));
    S(-.44, .1, .5, 'grafite', 0);
    out.push(...segmento([.2, -.18, Z], [.56, -.18, Z], { d: .16, g: .01, m: 'arancio' }), ...piastra(-.52, -.18, Z, .07, .035, .012, { m: 'brace', d: 5 }));
    out.push(...scatola(0, -.42, -.08, .9, .12, .6, { m: 'ferro', d: .9, bordo: 5 }));
    const tast = scatola(0, 0, 0, 1.5, .07, .5, { m: 'crema', d: .8, bordo: 11 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) { const x = -.66 + c * .12, z = -.17 + r * .115, m = c === 11 ? 'brace' : r === 0 && c < 3 ? 'arancio' : r === 3 && c > 2 && c < 8 ? 'miele' : 'ambra', chiaro = m === 'ambra'; tast.push({ peso: .026, fai: () => P([x + (rnd() - .5) * .085, .05, z + (rnd() - .5) * .08], [0, .85, .5], chiaro ? 'crema' : m, 1.2) }); }
    return out.concat(sposta(tast, 0, -.62, .92));
  }
  const TW = .98, TH = 2.0, ZS = .062;
  const E = [[[-.265,.156],[-.233,.165],[-.198,.174]],[[-.068,.213],[-.034,.224],[0,.235],[.034,.247],[.067,.259],[.101,.271],[.134,.284],[.168,.3],[.196,.323],[.213,.353],[.216,.389],[.205,.422],[.183,.451],[.155,.472],[.122,.485],[.086,.49],[.051,.487],[.016,.477],[-.016,.462],[-.045,.441],[-.071,.414],[-.092,.385],[-.109,.354],[-.123,.32],[-.132,.286],[-.136,.25],[-.136,.215],[-.13,.18],[-.118,.146],[-.098,.117],[-.07,.094],[-.038,.078],[-.003,.071],[.032,.071],[.069,.078],[.103,.09],[.136,.103],[.169,.117],[.202,.132],[.234,.148],[.265,.165]]]; // la lettera di Ether, il filo prima e dopo il punto in cui passa sopra se stesso: punti a distanza uguale, dal codice del logo (sito.py)
  function guscio() { // il telefono senza niente sullo schermo
    const q = tondo(TW, TH, .17), s = tondo(TW - .09, TH - .09, .13), out = estruso((x, y) => q.dentro(x, y) && !s.dentro(x, y), [q.c], q.area - s.area, .11, { m: 'grafite', mf: 'ferro', mb: 'crema', d: 1.5, bordo: .11 });
    out.push({ peso: .3, fai() { let x, y; do { x = (rnd() - .5) * TW; y = (rnd() - .5) * TH; } while (!s.dentro(x, y)); return P([x, y, ZS - .01], [0, 0, 1], 'grafite', .55, SEGNO); } });
    out.push({ peso: s.c.l * .03, fai() { const p = s.c.f(rnd()); return P([p[0], p[1], ZS], [0, 0, 1], 'grafite', 1, SEGNO); } }, ...piastra(0, .87, ZS, .25, .06, .03, { m: 'grafite', d: 2.6 }));
    return out;
  }
  function smartphone() {
    const out = guscio(), F = (x, y, w, h, r, m, k = 0, d = 3) => out.push(...piastra(x, y, ZS, w, h, r, { m, d, k, bordo: .1 })), riga = (x, y, l, m, k = 0, g = .012) => out.push(...segmento([x, y, ZS + .004], [x + l, y, ZS + .004], { m, d: .16, g, k }));
    F(0, .58, .78, .32, .07, 'miele', 0, 1.5); riga(-.3, .65, .3, 'crema'); riga(-.3, .55, .44, 'crema'); // il riquadro in alto
    const C = ['ambra', 'corallo', 'crema', 'arancio', 'brace', 'crema', 'arancio', 'miele', 'crema', 'miele', 'brace', 'corallo', 'arancio', 'crema', 'ambra', 'brace'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) F(-.3 + c * .2, .25 - r * .23, .145, .145, .04, C[r * 4 + c]);
    F(0, -.79, .8, .2, .07, 'grafite', 0, 1.2); [-.27, -.09, .09, .27].forEach((x, i) => F(x, -.79, .125, .125, .035, ['arancio', 'crema', 'ambra', 'corallo'][i]));
    // il messaggio di un cliente, che spunta dallo schermo
    const z = .3; out.push(...sposta([...piastra(0, 0, 0, .62, .34, .13, { m: 'arancio', d: 5, k: .3, bordo: .16, mb: 'ambra' }), ...[-.13, 0, .13].flatMap((x, i) => piastra(x, 0, .02, .066, .066, .033, { m: 'crema', d: 16, k: .5 + i * .12, tono: 1.3 })), { peso: .06, fai() { const a = Math.sqrt(rnd()), b = rnd(); return P([-.2 + .13 * a * b, -.17 - .11 * (1 - a), 0], [0, 0, 1], 'arancio', 1, SEGNO, .3); } }], .5, .62, z));
    return out;
  }
  /* dal telefono si comanda l'azienda. Ogni impulso arriva e lascia una spunta. I nomi sotto ai segni li mette la pagina, nei punti di POSTI */
  const POSTI = stretto ? [[-.99, .68], [-.99, -.01], [-.99, -.7], [.99, .68], [.99, -.01], [.99, -.7]] : [[-1.38, .68], [-1.6, -.01], [-1.38, -.7], [1.38, .68], [1.6, -.01], [1.38, -.7]], KS = stretto ? .8 : .94, SC = stretto ? .8 : .88;
  function comando() {
    const L = E.flat().length - 1, out = guscio(); let da = 0;
    E.forEach(q => { const primo = da; da += q.length; out.push(...filo(t => { const k = t * (q.length - 1), i = Math.min(q.length - 2, k | 0), a = q[i], b = q[i + 1]; return [a[0] + (b[0] - a[0]) * (k - i), a[1] + (b[1] - a[1]) * (k - i), ZS + .01]; }, (q.length - 1) * .0357, { d: .62, g: .045, tipo: LETTERA, tono: 1.3, k: t => (primo + t * (q.length - 1)) / L })); });
    [['crema', .5], ['miele', .62], ['crema', .42]].forEach(([m, l], i) => out.push(...segmento([-.31, -.26 - i * .13, ZS], [-.31 + l, -.26 - i * .13, ZS], { d: .16, g: .013, m, tono: .9, k: .5 + i * .16 })));
    out.push(...piastra(0, -.74, ZS, .62, .15, .075, { m: 'arancio', d: 3.4, k: .95, bordo: .12, mb: 'ambra' }));
    const tutto = sposta(out, 0, 0, 0, SC), G = { d: .24, g: .0115 };
    const R = (x, y, w, h, r, m) => { const q = tondo(w, h, r); return filo(t => { const p = q.c.f(t); return [x + p[0], y + p[1]]; }, q.c.l, { ...G, m }); };
    const S = (a, b, m) => segmento(a, b, { ...G, m }), A = (x, y, r, m, a0 = 0, a1 = TAU) => filo(t => [x + r * Math.cos(a0 + (a1 - a0) * t), y + r * Math.sin(a0 + (a1 - a0) * t)], r * (a1 - a0), { ...G, m }), F = (x, y, w, h, r, m, d = 4) => piastra(x, y, 0, w, h, r, { m, d, bordo: .06 });
    const segni = [
      [...R(0, -.02, .36, .32, .05, 'crema'), ...F(0, .1, .34, .075, .02, 'arancio'), ...S([-.09, .1], [-.09, .19], 'crema'), ...S([.09, .1], [.09, .19], 'crema'), ...[-.1, 0, .1].flatMap((x, i) => [-.03, -.11].flatMap((y, j) => F(x, y, .052, .046, .01, i + j === 2 ? 'brace' : 'ambra', 8)))],
      [...F(0, .03, .4, .27, .09, 'ambra', 2.2), ...R(0, .03, .4, .27, .09, 'miele'), ...S([-.1, -.105], [-.13, -.2], 'miele'), ...S([-.13, -.2], [0, -.105], 'miele'), ...[-.09, 0, .09].flatMap(x => F(x, .03, .05, .05, .025, 'crema', 12))],
      [...A(.12, .09, .065, 'corallo', -1.6, 1.9), ...A(.12, -.15, .13, 'corallo', .1, 1.35), ...F(-.05, .08, .16, .16, .08, 'arancio', 3), ...A(-.05, .08, .085, 'arancio'), ...A(-.05, -.17, .16, 'arancio', 0, Math.PI), ...S([-.21, -.17], [.11, -.17], 'arancio')],
      [...S([-.13, .19], [.13, .19], 'crema'), ...S([-.13, .19], [-.13, -.19], 'crema'), ...S([.13, .19], [.13, -.19], 'crema'), ...[0, 1, 2].flatMap(i => [...S([-.13 + i * .0867, -.19], [-.0867 + i * .0867, -.155], 'crema'), ...S([-.0867 + i * .0867, -.155], [-.0433 + i * .0867, -.19], 'crema')]), ...S([-.07, .1], [.07, .1], 'miele'), ...S([-.07, .03], [.07, .03], 'miele'), ...F(.02, -.06, .12, .05, .015, 'arancio', 9)],
      [...S([-.18, .09], [0, .18], 'miele'), ...S([0, .18], [.18, .09], 'miele'), ...S([-.18, .09], [0, 0], 'ambra'), ...S([.18, .09], [0, 0], 'ambra'), ...S([-.18, .09], [-.18, -.1], 'miele'), ...S([.18, .09], [.18, -.1], 'miele'), ...S([0, 0], [0, -.19], 'ambra'), ...S([-.18, -.1], [0, -.19], 'miele'), ...S([.18, -.1], [0, -.19], 'miele'), { peso: .05, fai() { const a = rnd(), b = rnd(); return P([.18 * (a - b), .09 * (a + b), 0], [0, 0, 1], 'miele', .9, SEGNO); } }],
      [...S([-.18, -.17], [.18, -.17], 'crema'), ...F(-.11, -.08, .075, .17, .012, 'ambra'), ...F(0, -.03, .075, .27, .012, 'arancio'), ...F(.11, .03, .075, .39, .012, 'brace')]
    ];
    POSTI.forEach(([x, y], i) => {
      tutto.push(...sposta(segni[i], x, y, 0, KS));
      const v = Math.sign(x), a = [v * TW / 2 * SC, y * .55], b = [x - v * .28 * KS, y], mx = (a[0] + b[0]) / 2;
      const f = t => { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * b[1]]; };
      tutto.push(...filo(f, Math.hypot(b[0] - a[0], b[1] - a[1]), { d: .3, g: .008, tipo: FILO, k: t => t, m: i }));
      const sx = x + .2 * KS, sy = y + .17 * KS, r = .08; // la spunta
      tutto.push({ peso: .1, fai() { const a = rnd() * TAU, q = Math.sqrt(rnd()) * r; return P([sx + q * Math.cos(a), sy + q * Math.sin(a), .02], [0, 0, 1], i, 1, SPUNTA, 0); } });
      const V = (p, q, w) => tutto.push({ peso: w, fai() { const t = rnd(); return P([sx + p[0] + (q[0] - p[0]) * t + (rnd() - .5) * .014, sy + p[1] + (q[1] - p[1]) * t + (rnd() - .5) * .014, .04], [0, 0, 1], i, 1, SPUNTA, 1); } });
      V([-.036, .0], [-.011, -.029], .016); V([-.011, -.029], [.04, .033], .027);
    });
    return tutto;
  }

  // un generatore: si ferma ogni tanto, così il conto si può spargere su più fotogrammi
  function* campiona(pezzi) {
    const tot = pezzi.reduce((s, q) => s + q.peso, 0), righe = [];
    let ac = 0;
    for (const q of pezzi) { ac += q.peso / tot * N; while (righe.length < Math.min(N, Math.round(ac))) if (righe.push(q.fai()) % 500 === 0) yield; }
    while (righe.length < N) righe.push(pezzi[0].fai());
    // stesso ordine spaziale in tutte le forme: i puntini scorrono da una all'altra invece di mescolarsi a caso
    const passo = Math.ceil(N / 64), f32 = new Float32Array(N * 10); let k = 0;
    yield; righe.sort((a, b) => a[1] - b[1]); yield;
    for (let i = 0; i < N; i += passo) { for (const r of righe.slice(i, i + passo).sort((a, b) => a[0] - b[0])) f32.set(r, 10 * k++); yield; }
    return f32;
  }

  /* posa: rollio intorno all'asse del pezzo, imbardata, beccheggio. ACCESO è quando il filo tocca l'oggetto; tocca è il punto, in 3D, verso la direzione in cui ci arriva (se manca, da sinistra), passa un punto da cui deve passare, aria lo spazio da lasciare sopra e sotto */
  const PASSA = 1.8, ACCESO = .75, parti = (t, v) => { const s = Math.max(0, t - ACCESO); return v * (s - (1 - Math.exp(-s * 2)) / 2); }; // parte da ferma, dolcemente
  const denti = t => { const a = parti(t, .8), [g, p] = DENTI, meta = TAU / g.z / 2; return [g.x, g.y, a + LINEA - meta, p.x, p.y, -a * g.z / p.z + LINEA + Math.PI]; };
  const FORME = [
    { fai: pietra, tieni: 2.5, posa: t => [-.3, .1 + Math.sin(t * .8) * .42, .05], tocca: [-.36, .3, .28] },
    { fai: ruota, tieni: 2.5, posa: t => [-parti(t, .9), -.56, .1], tocca: [0, 0, .22] },
    { fai: macchina, tieni: 2.6, posa: () => [0, .5, .12], tocca: [DENTI[0].x, DENTI[0].y, .2] },
    { fai: lampadina, tieni: 2.8, posa: t => [-.12, .3 + Math.sin(t * .6) * .2, .04], tocca: [0, -.95, 0], verso: [.3, -1], aria: stretto ? [0, 6] : [0, 26] },
    { fai: computer, tieni: 2.9, posa: t => [0, -.42 + Math.sin(t * .5) * .1, .17], tocca: [-.55, .36, .39] },
    { fai: smartphone, tieni: 2.8, posa: t => [0, .4 - Math.sin(t * .5) * .16, .05], tocca: [-.3, .25, .07] },
    { fai: comando, tieni: 9.5, posa: t => [0, Math.sin(t * .45) * .08, .02], ...(stretto ? { tocca: [0, SC, .03], verso: [0, 1], aria: [18, 14] } : { tocca: [0, -SC, .03], verso: [0, -1], passa: [-1.38, -1.14, 0], aria: [0, 46] }) }
  ];
  const ULTIMA = FORME.length - 1;

  const NM = Object.keys(MATERIE).length, VS = `
  attribute vec3 pA,nA,pB,nB; attribute vec4 dA,dB; attribute float caso;
  uniform mat3 rA,rB; uniform float chiaro,e,sA,sB,T,tA,tB,dpr,scala,dimA,dimB,cielo; uniform vec2 cA,cB,vista; uniform vec3 perno[2],M[${NM * 3}],sf[3];
  varying vec4 col;
  vec3 sfuma(float k){ return k<.5?mix(sf[0],sf[1],k*2.):mix(sf[1],sf[2],k*2.-1.); }
  void ingrana(inout vec3 p, inout vec3 n, vec4 d){
    if(d.y>.5||d.z<.5) return; vec3 g=d.z<1.5?perno[0]:perno[1]; float c=cos(g.z), s=sin(g.z); mat2 m=mat2(c,s,-s,c); p.xy=g.xy+m*(p.xy-g.xy); n.xy=m*n.xy;
  }
  vec4 luce(vec3 n, vec4 d, float t){
    float tipo=d.y, l=clamp(dot(n,normalize(vec3(-.5,.62,.85))),0.,1.), fronte=smoothstep(-.04,.2,n.z), orlo=pow(1.-clamp(n.z,0.,1.),3.), a; int i=int(d.w+.5)*3;
    vec3 ombra=M[i], corpo=M[i+1], lume=M[i+2], c; float v=(.26+.84*l+orlo*mix(.3,-.22,chiaro))*d.x;
    c=v<.55?mix(ombra,corpo,max(v,0.)/.55):mix(corpo,lume,min((v-.55)/.62,1.)); a=fronte*mix(.45+.55*min(v,1.),.98-.2*clamp(v,0.,1.),chiaro);
    if(tipo<.5) return vec4(c,a);
    if(tipo<1.5){ c=mix(corpo,lume,clamp(d.x-.9,0.,1.)); a=smoothstep(0.,.25,n.z)*min(d.x,1.)*smoothstep(d.z-.07,d.z+.001,(t-${ACCESO})/1.8+.001); }
    else if(tipo<2.5){ float q=(t-${ACCESO})/1.3; c=mix(sfuma(d.z),vec3(1.),.25*exp(-pow((d.z-q)*14.,2.))); a=smoothstep(0.,.2,n.z)*smoothstep(d.z-.02,d.z+.02,q); }
    else if(tipo<3.5){ float w=smoothstep(${ACCESO},${ACCESO}+.5,t), f=pow(1.-abs(n.z),2.); c=mix(corpo,M[${M.ambra * 3 + 1}],w*(.35+.55*(1.-f))); a=(.13+.8*f+.35*pow(l,8.))*(n.z<0.?.45:1.)+w*mix(.36,.24,chiaro); }
    else if(tipo<4.5){ float w=smoothstep(${ACCESO},${ACCESO}+.35,t); if(d.z<.5){ c=mix(ombra,mix(corpo,lume,.55*(1.-chiaro)),w); a=.6+.4*w; } else { c=corpo; a=w*(.82+.18*sin(t*3.)); } }
    else { float giro=mod(d.w*1.17,6.)*.62+1.5, arrivo=giro+.9;
      if(tipo<5.5){ float k=clamp((t-giro)/.9,-1.,1.4), q=exp(-pow((d.z-k)*9.,2.)), c2=fract((t-giro)/3.1); q=max(q,.85*step(giro+1.4,t)*exp(-pow((d.z-(1.-c2*1.5))*11.,2.)));
        c=mix(sfuma(d.z),mix(vec3(1.),sf[2],chiaro),q*.7); a=smoothstep(d.z-.05,d.z+.05,k)*.72+q; }
      else { c=d.z<.5?sf[1]:mix(vec3(.11,.06,.02),vec3(1.),chiaro); a=smoothstep(arrivo,arrivo+.3,t); }
    }
    return vec4(c,clamp(a,0.,1.));
  }
  void main(){
    float k=clamp(e*1.55-caso*.55,0.,1.); k=k*k*k*(k*(k*6.-15.)+10.);
    vec3 a=pA, na=nA, b=pB, nb=nB; ingrana(a,na,dA); ingrana(b,nb,dB); a=rA*(a*sA); b=rB*(b*sB);
    vec3 p=mix(a,b,k); float m=sin(k*3.14159);
    vec3 q=p*1.9+vec3(0.,T*.25,caso*2.);
    p+=m*(.14+.16*caso)*vec3(sin(q.y*1.7+q.z),cos(q.x*1.5+q.z*1.2),sin(q.x+q.y*1.3));
    p+=.003*vec3(sin(T*.9+caso*40.),cos(T*.8+caso*63.),0.);
    vec4 c=mix(luce(rA*na,dA,tA),luce(rB*nb,dB,tB),k); c.a=mix(c.a,max(c.a,.6),m*.8); c.rgb=mix(c.rgb,sfuma(caso),m*.8); // in volo sono scintille
    float z=6.5/(6.5-p.z);
    vec2 s=mix(cA,cB,k)+vec2(p.x,-p.y)*scala*z; float su=cielo+18.-s.y;
    if(su>0.){ float r=20.+14.*caso; s.y=mix(s.y,cielo+18.-r*(1.-exp(-su/r)),min(1.,m*2.5)); } // in volo si fermano poco sopra il loro spazio, ognuno a un'altezza sua: mai sotto la barra
    gl_Position=vec4(s/vista*2.-1.,0.,1.); gl_Position.y*=-1.;
    gl_PointSize=mix(dimA,dimB,k)*dpr*z*(.78+.44*caso+.5*step(.93,fract(caso*17.)));
    col=c;
  }`;
  const FS = `precision mediump float; varying vec4 col; uniform float vela;
  void main(){ float d=length(gl_PointCoord-.5); float a=col.a*smoothstep(.5,.3,d)*vela; gl_FragColor=vec4(col.rgb*a,a); }`;
  // si lancia senza chiedere niente: la risposta arriva dopo, e la pagina intanto non resta ferma ad aspettarla
  function programma(vs, fs) {
    const g = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(g, o); }
    gl.linkProgram(g); return g;
  }
  const prog = programma(VS, FS);

  /* ---------- le parole e la linea: stesso volo dell'oggetto, ma in pixel di pagina ---------- */
  const NT = piccolo ? 7500 : 11000, NL = piccolo ? 1620 : 2750, TR = 40; // puntini delle parole, puntini della linea, tratti in cui è divisa la linea
  const VT = `
  attribute vec4 a,b; attribute float caso;
  uniform float linea,e,T,dpr,chiaro,nasce,riposo,grana[3]; uniform vec2 VA[${TR + 1}],VB[${TR + 1}],anc[6],meta,vista; uniform vec3 sf[3],testo,testo2;
  varying vec4 col;
  vec3 sfuma(float k){ return k<.5?mix(sf[0],sf[1],k*2.):mix(sf[1],sf[2],k*2.-1.); }
  void main(){
    vec2 pa,pb; vec3 ca,cb; float aa=1.,ab=1.,ga,gb,k,z=nasce;
    if(linea>.5){ // a = lungo la linea (0-1), di lato, di dentro, perla
      float f=clamp(a.x,0.,.9999)*${TR}.; int i=int(f); vec2 u=VA[i+1]-VA[i], v=VB[i+1]-VB[i]; f=fract(f);
      vec2 nu=vec2(-u.y,u.x)/max(length(u),.001), nv=vec2(-v.y,v.x)/max(length(v),.001);
      pa=VA[i]+u*f+(a.w>.5?a.yz:nu*a.y); pb=VB[i]+v*f+(a.w>.5?a.yz:nv*a.y);
      float corre=exp(-pow((a.x-fract(T*.32)*1.5+.2)*8.,2.)); // una luce che va dal nome all'oggetto
      ca=a.w>.5?mix(vec3(1.,.97,.94),vec3(.1,.07,.05),chiaro):mix(sfuma(a.x),mix(vec3(1.,.95,.86),sf[2]*.86,chiaro),corre*.75); cb=ca; ga=gb=grana[2]*(1.+.35*corre*(1.-a.w));
      k=clamp(e*1.75-.3*caso-.45*a.x,0.,1.); z=clamp(nasce*1.75-.3*caso-.45*a.x,0.,1.);
    } else {
      pa=a.xy; pb=b.xy; for(int i=0;i<6;i++){ if(abs(a.w-float(i))<.5) pa+=anc[i]; if(abs(b.w-float(i))<.5) pb+=anc[i]; }
      ca=a.z<1.?sfuma(a.z):a.z<1.5?testo:testo2; cb=b.z<1.?sfuma(b.z):b.z<1.5?testo:testo2; ga=a.z<1.?grana[0]:grana[1]; gb=b.z<1.?grana[0]:grana[1];
      if(a.z>1.) aa=riposo; if(b.z>1.) ab=riposo; if(a.z>2.5) aa=0.; if(b.z>2.5) ab=0.; // quelli in più si vedono solo in volo
      k=clamp(e*1.55-caso*.55,0.,1.); z=clamp(nasce*1.55-caso*.55,0.,1.);
    }
    k=k*k*k*(k*(k*6.-15.)+10.); z=1.-pow(1.-z,3.);
    float m=max(sin(k*3.14159),1.-z); vec2 p=mix(pa,pb,k), q=p*.021+vec2(caso*5.,T*.3);
    p+=m*(meta-p)*(.03+.2*caso*caso)+m*(16.+34.*caso)*vec2(sin(q.y*2.1+q.x)+.5*sin(q.y*5.3),cos(q.x*1.9+q.y)+.5*cos(q.x*4.7));
    p+=.22*vec2(sin(T*1.1+caso*40.),cos(T*.9+caso*63.));
    vec3 c=mix(mix(ca,cb,k),sfuma(caso),min(1.,m*1.3)); float al=mix(mix(aa,ab,k),.78-.35*caso,min(1.,m*1.4));
    gl_Position=vec4(p.x/vista.x*2.-1.,1.-p.y/vista.y*2.,0.,1.);
    gl_PointSize=max(1.,mix(mix(ga,gb,k),grana[2],m*.7)*dpr); col=vec4(c,al);
  }`;
  const FT = `precision mediump float; varying vec4 col; uniform float vela; void main(){ float d=length(gl_PointCoord-.5), a=col.a*smoothstep(.5,.3,d)*vela; gl_FragColor=vec4(col.rgb*a,a); }`;
  const prog2 = programma(VT, FT), insieme = [prog, prog2], KH = gl.getExtension('KHR_parallel_shader_compile');
  while (KH && !insieme.every(g => gl.getProgramParameter(g, KH.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 20));
  if (!insieme.every(g => gl.getProgramParameter(g, gl.LINK_STATUS))) { insieme.forEach(g => gl.getAttachedShaders(g).forEach(o => console.warn(gl.getShaderInfoLog(o)))); return senza(); }

  const U = {}; ['chiaro', 'rA', 'rB', 'e', 'sA', 'sB', 'T', 'tA', 'tB', 'dpr', 'scala', 'dimA', 'dimB', 'cielo', 'cA', 'cB', 'vista', 'vela', 'perno', 'M', 'sf'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  const At = {}; ['pA', 'nA', 'dA', 'pB', 'nB', 'dB', 'caso'].forEach(n => { At[n] = gl.getAttribLocation(prog, n); }); for (let i = 0; i < 7; i++) gl.enableVertexAttribArray(i);
  const caso = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, caso); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N }, rnd), gl.STATIC_DRAW);
  const Ut = {}; ['linea', 'e', 'T', 'dpr', 'chiaro', 'nasce', 'riposo', 'grana', 'VA', 'VB', 'anc', 'meta', 'vista', 'sf', 'testo', 'testo2', 'vela'].forEach(n => Ut[n] = gl.getUniformLocation(prog2, n));
  const Tt = { a: gl.getAttribLocation(prog2, 'a'), b: gl.getAttribLocation(prog2, 'b'), caso: gl.getAttribLocation(prog2, 'caso') };
  const corda = gl.createBuffer(); { // la linea: una corda di puntini, più fitta al centro, e in punta la perla
    const g = () => (rnd() + rnd() + rnd() - 1.5) * (piccolo ? 1.5 : 1.8), v = new Float32Array(NL * 4), np = piccolo ? 210 : 280;
    for (let i = 0; i < NL; i++) { if (i < NL - np) v.set([rnd(), g(), 0, 0], i * 4); else { const r = Math.sqrt(rnd()) * (piccolo ? 6 : 7.5), t = rnd() * TAU; v.set([.9999, r * Math.cos(t), r * Math.sin(t), 1], i * 4); } }
    gl.bindBuffer(gl.ARRAY_BUFFER, corda); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  }

  const m3 = ([r, y, x], mx = 0, my = 0) => { // Rx * Ry * Rz, per colonne
    y += mx; x += my; const cr = Math.cos(r), sr = Math.sin(r), cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x);
    return [cy * cr, cx * sr + sx * sy * cr, sx * sr - cx * sy * cr, -cy * sr, cx * cr - sx * sy * sr, sx * cr + cx * sy * sr, sy, -sx * cy, cx * cy];
  };
  const gira = (R, x, y, z) => [R[0] * x + R[3] * y + R[6] * z, R[1] * x + R[4] * y + R[7] * z, R[2] * x + R[5] * y + R[8] * z];
  // ogni forma si calcola una volta sola, mentre si guarda quella prima: pochi millisecondi a fotogramma, così il giro non s'inceppa
  function* calcola(f, i) {
    seme = 11 + i * 97; const v = yield* campiona(f.fai()), b = [9, 9, -9, -9];
    for (const t of [.6, 2, 3.4]) { const R = m3(f.posa(t)); for (let q = 0; q < v.length; q += 90) { const p = gira(R, v[q], v[q + 1], v[q + 2]), z = 6.5 / (6.5 - p[2]); b[0] = Math.min(b[0], p[0] * z); b[1] = Math.min(b[1], p[1] * z); b[2] = Math.max(b[2], p[0] * z); b[3] = Math.max(b[3], p[1] * z); } } // quanto spazio prende
    f.box = b; f.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, f.buf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); adatta(f);
  }
  const avanti = (i, ms) => { const f = FORME[i], fine = performance.now() + ms; f.fila = f.fila || calcola(f, i); while (!f.buf && performance.now() < fine) f.fila.next(); return f; };
  const pronta = i => avanti(i, Infinity), prepara = (i, ms) => !!avanti(i, ms).buf && !!parole(i, ms).dice; // prepara: un altro pezzetto di lavoro, e dice se la forma e le sue parole ci sono
  const aggancia = (f, l) => { if (l === 'A') { gl.bindBuffer(gl.ARRAY_BUFFER, caso); gl.vertexAttribPointer(At.caso, 1, gl.FLOAT, false, 0, 0); } gl.bindBuffer(gl.ARRAY_BUFFER, f.buf); gl.vertexAttribPointer(At['p' + l], 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(At['n' + l], 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(At['d' + l], 4, gl.FLOAT, false, 40, 24); };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

  let chiaro = 0;
  const colori = () => {
    chiaro = document.documentElement.dataset.tema === 'chiaro' ? 1 : 0; const stile = getComputedStyle(document.documentElement);
    const sf = [1, 2, 3].flatMap(i => rgb(stile.getPropertyValue('--filo' + i).trim()));
    gl.useProgram(prog2); gl.uniform1f(Ut.chiaro, chiaro); gl.uniform3fv(Ut.sf, chiaro ? ['#EE7A00', '#EA5200', '#D23800'].flatMap(rgb) : sf); gl.uniform3fv(Ut.testo, rgb(stile.getPropertyValue('--testo').trim())); gl.uniform3fv(Ut.testo2, rgb(stile.getPropertyValue('--testo2').trim()));
    gl.useProgram(prog); gl.uniform1f(U.chiaro, chiaro); gl.uniform3fv(U.M, Object.values(MATERIE).flatMap(v => v[chiaro].split(' ').flatMap(rgb))); gl.uniform3fv(U.sf, sf);
  };
  colori();

  /* ---------- lo spazio: lo decide la pagina, con .ev-posto ---------- */
  const scrivania = matchMedia('(min-width: 960px) and (min-height: 561px)'); // la stessa misura di .ev in 10-home.css
  let W, H, dpr, scala = 100, Z = { x: 0, y: 0, w: 1, h: 1 }, Q, G = [];
  function adatta(f) { const b = f.box, [su, giu] = f.aria || [0, 0]; f.s = Math.min((Z.h - su - giu) / (b[3] - b[1]), Z.w / (b[2] - b[0])); f.c = [Z.x - (b[0] + b[2]) / 2 * f.s, Z.y + (su - giu) / 2 + (b[1] + b[3]) / 2 * f.s]; }
  function misura() {
    const r = tela.getBoundingClientRect(), q = posto.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    if (tela.width !== Math.round(W * dpr) || tela.height !== Math.round(H * dpr)) { tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); gl.viewport(0, 0, tela.width, tela.height); }
    Z = { x: q.left - r.left + q.width / 2, y: q.top - r.top + q.height / 2, w: q.width, h: q.height }; scala = Z.h / 2.1;
    const v = quadro.getBoundingClientRect(); largo2 = !impilato(); Q = { largo: largo2, asse: v.left - r.left + (largo2 ? 0 : 23), fondo: v.bottom - r.top + parseFloat(getComputedStyle(quadro).marginBottom) - 4 };
    const g = document.createRange(), largo = e => { g.selectNodeContents(e); const c = [...g.getClientRects()]; return { l: Math.min(...c.map(q => q.left)) - r.left, r: Math.max(...c.map(q => q.right)) - r.left, t: c[0].top - r.top, b: c[c.length - 1].bottom - r.top }; };
    G = passi.map(p => ({ nome: largo(p.firstChild), frase: largo(p.lastChild) })); FORME.forEach(f => { if (f.dice) gl.deleteBuffer(f.dice); f.dice = f.testi = null; });
    FORME.forEach(f => f.box && adatta(f));
  }

  /* ---------- lo stato: la forma di adesso (qui) da quanto c'è (da), quella verso cui va (la) e da quanto sta passando (via, -1 se è ferma) ---------- */
  let qui = 0, la = 0, da = 0, via = -1, coda = -1, solo = !FERMO, orologio = 0, inizio = 0;
  const parte = k => { la = k; via = 0; };
  function vai(k) { if (FERMO) { qui = la = k; da = 6; via = -1; } else if (via >= 0) coda = k === la ? -1 : k; else if (k !== qui) parte(k); }
  function avanza(dt) {
    orologio += dt; da += dt;
    if (via >= 0) { if (via || prepara(la, 10)) via += dt * (coda < 0 ? 1 : 2.2); if (via >= PASSA) { qui = la; da = 0; via = -1; if (coda >= 0 && coda !== qui) parte(coda); coda = -1; } }
    else if (solo && da >= FORME[qui].tieni) parte((qui + 1) % FORME.length);
  }
  let mx = 0, my = 0, tx = 0, ty = 0; const testata = tela.closest('header');
  if (matchMedia('(hover: hover)').matches && !FERMO) testata.addEventListener('pointermove', ev => { tx = (ev.clientX / innerWidth - .5) * .22; ty = (ev.clientY / innerHeight - .5) * .12; }, { passive: true });

  let vista = false; // se si è già disegnato qualcosa
  function disegna(vela) {
    vista = true;
    const A = pronta(qui), B = via <= 0 ? A : pronta(la), tA = da + PASSA * .45, tB = Math.max(0, via - PASSA * .55); // il tempo di ogni forma parte mentre si sta formando e continua senza salti
    gl.useProgram(prog); aggancia(A, 'A'); aggancia(B, 'B');
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    const RA = m3(A.posa(tA), mx, my), RB = m3(B.posa(tB), mx, my), dim = f => Math.max(1.35, f.s / 118) * (1 + .1 * chiaro);
    gl.uniformMatrix3fv(U.rA, false, RA); gl.uniformMatrix3fv(U.rB, false, RB);
    gl.uniform1f(U.e, via < 0 ? 0 : via / PASSA); gl.uniform1f(U.sA, A.s / scala); gl.uniform1f(U.sB, B.s / scala); gl.uniform1f(U.T, orologio); gl.uniform1f(U.tA, tA); gl.uniform1f(U.tB, tB);
    gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.scala, scala); gl.uniform1f(U.cielo, scrivania.matches ? Z.y - Z.h / 2 : -1e4); gl.uniform1f(U.dimA, dim(A)); gl.uniform1f(U.dimB, dim(B)); gl.uniform2fv(U.cA, A.c); gl.uniform2fv(U.cB, B.c); gl.uniform2f(U.vista, W, H); gl.uniform1f(U.vela, vela);
    gl.uniform3fv(U.perno, denti(A.fai === macchina ? tA : tB));
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
    scrivi(A, B, RA, RB, vela);
  }

  /* ---------- le parole e la linea ---------- */
  const punto = (f, R, x, y, z) => { const q = gira(R, x * f.s / scala, y * f.s / scala, z * f.s / scala), k = 6.5 / (6.5 - q[2]) * scala; return [f.c[0] + q[0] * k, f.c[1] - q[1] * k]; };
  const lapis = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const righe = el => { // il testo diviso come lo divide la pagina
    const n = el.firstChild, g = document.createRange(), out = []; let r = null;
    for (const w of n.data.matchAll(/\S+/g)) { g.setStart(n, w.index); g.setEnd(n, w.index + w[0].length); const b = g.getClientRects()[0]; if (!r || Math.abs(b.top - r.y) > b.height * .5) out.push(r = { da: w.index, x: b.left, y: b.top, h: b.height }); r.t = n.data.slice(r.da, w.index + w[0].length); }
    return out;
  };
  // i puntini di un testo: prima il bordo delle lettere, in fila, poi il dentro. Mai uno sull'altro, così si legge anche in piccolo
  function* semina(el, passo, largo) {
    const st = getComputedStyle(el), fs = parseFloat(st.fontSize), q = el.getBoundingClientRect(), S = 3, m = Math.ceil(fs * .5), w = Math.ceil((q.width + 2 * m) * S), h = Math.ceil((q.height + 2 * m) * S), out = [];
    lapis.canvas.width = w; lapis.canvas.height = h; lapis.scale(S, S); lapis.font = `${st.fontWeight} ${fs}px ${st.fontFamily}`; if ('letterSpacing' in lapis) lapis.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing; const M = lapis.measureText('x'), su = M.fontBoundingBoxAscent, giu = M.fontBoundingBoxDescent;
    for (const r of righe(el)) lapis.fillText(r.t, r.x - q.left + m, r.y - q.top + m + (r.h - su - giu) / 2 + su);
    const d = lapis.getImageData(0, 0, w, h).data, D = new Float32Array(w * h), bordo = [], dentro = [], q0 = largo / 2 * S; // D: quanto ogni punto è lontano dal bordo
    for (let i = 0; i < D.length; i++) D[i] = d[4 * i + 3] > 120 ? 99 : 0;
    for (let i = w + 1; i < D.length; i++) if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + 1.414, D[i - w + 1] + 1.414);
    for (let i = D.length - w - 2; i >= 0; i--) if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + 1.414, D[i + w - 1] + 1.414);
    yield; for (let i = 0; i < D.length; i++) if (D[i] > q0 * .7) (D[i] < q0 * 1.25 ? bordo : dentro).push(i);
    const pieni = bordo.concat(dentro);
    const R = passo * S, c = R / 1.4142, W = Math.ceil(w / c) + 1, griglia = new Int32Array(W * (Math.ceil(h / c) + 1)).fill(-1), px = [];
    fuori: for (const i of pieni) { const x = i % w, y = i / w | 0, a = x / c | 0, b = y / c | 0; for (let v = Math.max(0, b - 2); v <= b + 2; v++) for (let u = Math.max(0, a - 2); u <= a + 2; u++) { const k = griglia[v * W + u]; if (k >= 0 && (px[k][0] - x) ** 2 + (px[k][1] - y) ** 2 < R * R) continue fuori; } griglia[b * W + a] = px.length; px.push([x, y]); }
    return { q, punti: px.map(([x, y]) => [x / S - m, y / S - m]) };
  }
  let grana = [2, 1.4, 1.8];
  function* componi(k) {
    const f = FORME[k], r = tela.getBoundingClientRect(), [nome, detto] = [passi[k].firstChild, passi[k].lastChild], fn = parseFloat(getComputedStyle(nome).fontSize), ff = parseFloat(getComputedStyle(detto).fontSize), v = new Float32Array(NT * 4), g = G[k];
    grana = [Math.max(1.7, fn * .040), Math.max(1.35, ff * .066), piccolo ? 1.7 : 2];
    const uno = yield* semina(nome, fn * .031, grana[0]); yield; const due = yield* semina(detto, Math.max(.8, ff * .043), grana[1]); yield; const n1 = Math.min(uno.punti.length, NT * .45 | 0), extra = []; let j = 0;
    const metti = (x, y, tipo, a) => { if (j < NT) v.set([x, y, tipo, a], 4 * j++); };
    for (const [x, y] of uno.punti.slice(0, n1)) { const X = x + uno.q.left - r.left; metti(X, y + uno.q.top - r.top, Math.min(.98, Math.max(0, (X - g.nome.l) / (g.nome.r - g.nome.l))), -1); }
    for (const [x, y] of due.punti) metti(x + due.q.left - r.left, y + due.q.top - r.top, 1.2, -1);
    if (k === ULTIMA && (f.nomi = f.s > 56)) for (const [i, s] of scritte.entries()) { const t = yield* semina(s, .75, 1.2); for (const [x, y] of t.punti) metti(x - t.q.width / 2, y, 2, i); }
    const s0 = seme; seme = 401 + k * 31; f.pieni = j; for (let i = 0; j < NT; i++) { const o = 4 * (rnd() * f.pieni | 0); metti(v[o], v[o + 1], 3, v[o + 3]); } seme = s0; // un'altra forma può essere a metà del suo conto
    f.dice = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, f.dice); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  }
  const parole = (k, ms = Infinity) => { const f = FORME[k], fine = performance.now() + ms; f.testi = f.testi || componi(k); while (!f.dice && performance.now() < fine) f.testi.next(); return f; };
  function strada(k, f, R) { // sul computer sottolinea il nome e va all'oggetto; sul telefono scende accanto alle parole
    const { nome, frase } = G[k], [x1, y1] = punto(f, R, ...f.tocca), [vx, vy] = f.verso || [1, 0], P = [];
    const curva = (a, b, c, d) => { for (let i = 1; i <= 34; i++) { const t = i / 34, u = 1 - t; P.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } };
    if (Q.largo) {
      const giu = (nome.b + frase.t) / 2, x2 = Math.max(nome.r + 4, (f.passa ? punto(f, R, ...f.passa)[1] : y1) > giu + 12 ? Math.min(frase.r - 10, x1 - 90) : 0); P.push([nome.l, giu], [x2, giu]); const d = Math.max(50, (x1 - x2) * .5), inizio = P.length;
      if (f.passa) { const [a, b0] = punto(f, R, ...f.passa), b = Math.max(b0, punto(f, R, POSTI[2][0], POSTI[2][1] - .25 * KS, 0)[1] + 24), e = Math.max(20, (a - x2) * .5); curva([x2, giu], [x2 + e, giu], [a - e, b], [a, b]); curva([a, b], [a + (x1 - a) * .62, b], [x1, y1 + (b - y1) * .9], [x1, y1]); }
      else for (let g = d; ; g *= .8) { P.length = inizio; curva([x2, giu], [x2 + d, giu], [x1 - vx * d, y1 - vy * g], [x1, y1]); if (g < 8 || P.every(e => e[1] <= Q.fondo)) break; } // sotto c'è il titolo: se non ci sta, la pancia si accorcia
    } else {
      const x0 = Q.asse, giu = frase.b; P.push([x0, nome.t + 8], [x0, giu]); const d = Math.max(30, (y1 - giu) * .75), e = Math.max(40, (x1 - x0) * .6); curva([x0, giu], [x0, giu + d], [x1 - vx * e, y1 - vy * Math.min(e, 50)], [x1, y1]);
    }
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); // e si divide in tratti uguali
    const v = new Float32Array(2 * TR + 2), tot = L[L.length - 1]; for (let j = 0, i = 1; j <= TR; j++) { const m = tot * j / TR; while (i < P.length - 1 && L[i] < m) i++; const u = (m - L[i - 1]) / (L[i] - L[i - 1] || 1); v[2 * j] = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u; v[2 * j + 1] = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u; }
    return v;
  }
  function tratta(...giri) {
    const altri = [0, 1, 2, 3, 4, 5, 6].filter(i => ![Tt.a, Tt.b, Tt.caso].includes(i)), lega = (buf, n, q = 4) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(Tt[n], q, gl.FLOAT, false, 0, 0); };
    altri.forEach(i => gl.disableVertexAttribArray(i)); lega(caso, 'caso', 1);
    for (const [linea, a, b, n] of giri) { gl.uniform1f(Ut.linea, linea); lega(a, 'a'); lega(b, 'b'); gl.drawArrays(gl.POINTS, 0, n); }
    altri.forEach(i => gl.enableVertexAttribArray(i));
  }
  let ora = -1; const fondo = new Map(), vela1 = v => Math.min(1, Math.max(0, v));
  // da fermi, sotto ai puntini piccoli c'è un velo della scritta vera, così si legge bene; appena si vola sparisce e restano solo i puntini
  function velo(el, v) { v = Math.round(v * 50) / 50; if (fondo.get(el) !== v) { fondo.set(el, v); el.style.opacity = v; } }
  function scrivi(A, B, RA, RB, vela) {
    const a = FORME.indexOf(A), b = FORME.indexOf(B), nuovo = via >= PASSA * .5 ? b : a, e = via < 0 ? 0 : via / PASSA;
    if (nuovo !== ora) { ora = nuovo; palline.forEach((p, i) => { p.classList.toggle('ora', i === ora); p.toggleAttribute('aria-current', i === ora); }); }
    parole(a); parole(b); gl.useProgram(prog2);
    const va = strada(a, A, RA), vb = a === b ? va : strada(b, B, RB), [mxa, mya] = [A.c[0] + (B.c[0] - A.c[0]) * e, A.c[1] + (B.c[1] - A.c[1]) * e], U6 = FORME[ULTIMA], R6 = b === ULTIMA ? RB : RA, anc = new Float32Array(12);
    if (a === ULTIMA || b === ULTIMA) POSTI.forEach(([x, y], i) => anc.set(punto(U6, R6, x, y - .25 * KS, 0), i * 2));
    const arrivo = vela1(((FERMO ? 1 : Math.min(1, inizio / 1.5)) - .84) * 6.3) * vela; quanto = i => i === a && i === b ? arrivo : i === a ? vela1(1 - e * 9) * arrivo : i === b ? vela1((e - .84) * 6.3) * arrivo : 0, sei = quanto(ULTIMA);
    passi.forEach((p, i) => velo(p.lastChild, quanto(i))); scritte.forEach((p, i) => { velo(p, U6.nomi ? sei : 0); if (sei) p.style.translate = `calc(${(anc[2 * i] - Z.x + Z.w / 2).toFixed(1)}px - 50%) ${(anc[2 * i + 1] - Z.y + Z.h / 2).toFixed(1)}px`; });
    gl.uniform1f(Ut.e, e); gl.uniform1f(Ut.T, orologio); gl.uniform1f(Ut.dpr, dpr); gl.uniform1f(Ut.riposo, dpr < 1.4 ? .4 : 1); gl.uniform1f(Ut.nasce, FERMO ? 1 : Math.min(1, inizio / 1.5)); gl.uniform1fv(Ut.grana, grana); gl.uniform2fv(Ut.VA, va); gl.uniform2fv(Ut.VB, vb); gl.uniform2fv(Ut.anc, anc); gl.uniform2f(Ut.meta, mxa, mya); gl.uniform2f(Ut.vista, W, H); gl.uniform1f(Ut.vela, vela);
    tratta([1, corda, corda, NL], [0, A.dice, B.dice, NT]);
  }
  // sette palline per scegliere un passo
  const palline = passi.map((p, i) => { const t = document.createElement('button'); t.type = 'button'; t.className = 'ev-pal'; t.setAttribute('aria-label', p.firstChild.textContent); t.addEventListener('click', () => { solo = false; ferma = false; vai(i); mostra(); }); tasto.parentNode.append(t); return t; });
  let ferma = false, calma = 0;
  function conCalma() { clearTimeout(calma); if (prepara(qui, 12)) disegna(1); else calma = setTimeout(conCalma); } // un disegno solo, fermo, senza bloccare la pagina
  const mostra = () => { const f = !solo; if (tasto.classList.contains('ferma') !== f) { tasto.classList.toggle('ferma', f); const a = tasto.getAttribute('aria-label'); tasto.setAttribute('aria-label', tasto.dataset.altro); tasto.dataset.altro = a; } if (FERMO) conCalma(); else decidi(); };
  tasto.addEventListener('click', () => { solo = !solo; ferma = !solo; mostra(); });

  let prima = 0, attivo = false, raf = 0, visto = true;
  function giro(ora) {
    raf = 0; if (!attivo) return; raf = requestAnimationFrame(giro);
    if (!prepara(qui, vista ? Infinity : 9)) return;
    const dt = Math.min(.05, (ora - (prima || ora)) / 1000); prima = ora; avanza(dt); inizio += dt; if (ferma && via < 0) decidi();
    disegna(Math.min(1, inizio / .9)); if (via < 0) prepara((qui + 1) % FORME.length, 4);
  }
  function decidi() { const si = visto && !document.hidden && !FERMO && !(ferma && via < 0) && !window.__fermo; if (si === attivo) return; attivo = si; prima = 0; if (si && !raf) raf = requestAnimationFrame(giro); }
  misura();
  { // un puntino finto per programma: la scheda grafica finisce di prepararsi adesso, mentre si calcola la prima forma, e non al primo fotogramma vero
    const f = { buf: gl.createBuffer() }; gl.bindBuffer(gl.ARRAY_BUFFER, f.buf); gl.bufferData(gl.ARRAY_BUFFER, 40, gl.STATIC_DRAW);
    gl.useProgram(prog); aggancia(f, 'A'); aggancia(f, 'B'); gl.drawArrays(gl.POINTS, 0, 1); gl.useProgram(prog2); tratta([1, corda, corda, 1]); gl.clear(gl.COLOR_BUFFER_BIT); gl.deleteBuffer(f.buf);
  }
  const rifai = () => { misura(); if (!attivo) vista ? disegna(1) : conCalma(); };
  addEventListener('resize', rifai); addEventListener('tema', () => { colori(); rifai(); }); if (document.fonts) document.fonts.ready.then(rifai);
  new IntersectionObserver(v => { visto = v[0].isIntersecting; decidi(); }).observe(tela);
  document.addEventListener('visibilitychange', decidi);
  tela.addEventListener('webglcontextlost', ev => { ev.preventDefault(); attivo = false; });
  if (FERMO) vai(ULTIMA), conCalma(); else decidi();
  window.__evoluzione = (k, t, v = -1) => { window.__fermo = true; decidi(); misura(); qui = k; la = (k + 1) % FORME.length; da = t; via = v; orologio = k * 5 + t; inizio = 9; disegna(1); return FORME.length; }; // per le prove: un istante preciso
})();
