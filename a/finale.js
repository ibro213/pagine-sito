/* Box finale: i puntini sono le strade, quello arancione è un cliente che ti cerca. Gira, si ferma a guardare, e alla fine trova la tua porta: la scheda di WhatsApp.
   Se muovi il mouse ti viene incontro. Niente linee e niente bagliori. */
(() => {
  const S = document.querySelector('.finale'); if (!S) return;
  const cv = S.querySelector('canvas'), g = cv.getContext('2d'), porta = S.querySelector('.fi-wa'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, D, P, N, R, X, Y, libero, vicino, col, tinta, gira = 0, ora = 0;
  let x = 0, y = 0, via = [], fermo = 0, giri = 0, stato = 'cerca', da = 0, mouse = null; const scia = new Map();
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], caso = n => Math.floor(Math.random() * n), nodo = (a, b) => b * N + a;

  const colori = () => { const s = getComputedStyle(S); col = s.color; tinta = s.getPropertyValue('--segno-c'); };
  function misura() {
    const r = S.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; colori();
    P = W < 700 ? 25 : 32; N = Math.floor((W - P * .7) / P); R = Math.floor((H - P * .7) / P); X = (W - (N - 1) * P) / 2; Y = (H - (R - 1) * P) / 2;
    /* dove ci sono testi e schede non passano strade */
    const pieni = [...S.querySelectorAll('h2, .fi-testa p, .fi-vie > div')].map(e => { const q = e.getBoundingClientRect(); return [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]; });
    libero = new Uint8Array(N * R); vicino = new Float32Array(N * R);
    for (let b = 0; b < R; b++) for (let a = 0; a < N; a++) { const px = X + a * P, py = Y + b * P; let d = 1e9; for (const [l, t, q, s] of pieni) d = Math.min(d, Math.hypot(Math.max(l - px, 0, px - q), Math.max(t - py, 0, py - s))); libero[nodo(a, b)] = d > P * .42; vicino[nodo(a, b)] = Math.min(1, Math.max(0, (d - P * .3) / (P * .7))); }
  }
  /* la strada più semplice fra due incroci: poche svolte */
  function strada(a, b, c, d) {
    const costo = new Int16Array(N * R * 4).fill(32000), prima = new Int32Array(N * R * 4).fill(-1), coda = [[]]; let fine = -1;
    for (let k = 0; k < 4; k++) { const s = nodo(a, b) * 4 + k; costo[s] = 0; coda[0].push(s); }
    for (let q = 0; q < coda.length && fine < 0; q++) for (const s of coda[q] || []) {
      if (costo[s] !== q) continue; const n = s >> 2, k = s & 3, na = n % N, nb = (n - na) / N; if (na === c && nb === d) { fine = s; break; }
      for (let j = 0; j < 4; j++) { if (j === (k + 2) % 4 && q) continue; const u = na + DIR[j][0], v = nb + DIR[j][1]; if (u < 0 || v < 0 || u >= N || v >= R || !libero[nodo(u, v)]) continue; const t = nodo(u, v) * 4 + j, z = q + 1 + (j === k ? 0 : 3); if (z < costo[t]) { costo[t] = z; prima[t] = s; (coda[z] ||= []).push(t); } }
    }
    const p = []; for (let s = fine; s >= 0; s = prima[s]) { const n = s >> 2; p.unshift([n % N, Math.floor(n / N)]); } return p.slice(1);
  }
  /* l'incrocio davanti alla scheda di WhatsApp */
  function soglia() { const r = S.getBoundingClientRect(), q = porta.getBoundingClientRect(), stretto = q.left - r.left < P * 2.2; let m = [0, 0], d = 1e9; const tx = stretto ? q.left - r.left + q.width / 2 : q.left - r.left - P * .6, ty = stretto ? q.top - r.top - P * .6 : q.top - r.top + q.height * .5; for (let b = 0; b < R; b++) for (let a = 0; a < N; a++) if (libero[nodo(a, b)]) { const e = Math.hypot(X + a * P - tx, Y + b * P - ty); if (e < d) { d = e; m = [a, b]; } } return m; }
  function nasce() { stato = 'cerca'; giri = 0; scia.clear(); const p = soglia(); let a, b;
    /* entra da un bordo da cui si arriva alla porta */
    for (let k = 0; k < 12; k++) { [a, b] = Math.random() < .5 ? [caso(N), 0] : [caso(2) ? 0 : N - 1, caso(Math.ceil(R * .4))]; if (libero[nodo(a, b)] && strada(a, b, ...p).length) break; [a, b] = p; }
    x = a; y = b; via = []; da = ora; }
  function decide() {
    const a = Math.round(x), b = Math.round(y);
    if (mouse) { const c = Math.round((mouse[0] - X) / P), d = Math.round((mouse[1] - Y) / P); if (c >= 0 && d >= 0 && c < N && d < R && libero[nodo(c, d)]) { if (c !== a || d !== b) via = strada(a, b, c, d).slice(0, 3); return; } }
    if (giri >= 3) { via = strada(a, b, ...soglia()); if (!via.length) { stato = 'trovato'; da = ora; S.classList.add('trovato'); } return; }
    for (let k = 0; k < 30; k++) { const c = caso(N), d = caso(R), l = Math.abs(c - a) + Math.abs(d - b); if (libero[nodo(c, d)] && l > 6 && l < 20) { via = strada(a, b, c, d); if (via.length) { giri++; return; } } }
  }
  function disegna() {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const px = X + x * P, py = Y + y * P, e = Math.min(1, (ora - da) / 500), io = stato === 'va' ? 1 - e : stato === 'cerca' ? e : 1; g.fillStyle = col;
    for (let b = 0; b < R; b++) for (let a = 0; a < N; a++) {
      const n = nodo(a, b), v = vicino[n]; if (!v) continue; const cx = X + a * P, cy = Y + b * P, l = Math.max(0, 1 - Math.hypot(cx - px, cy - py) / (P * 4)) * io, q = scia.get(n), s = q === undefined ? 0 : Math.max(0, 1 - (ora - q) / 2600) * io;
      g.globalAlpha = (.17 + .5 * l * l + .45 * s) * v; g.beginPath(); g.arc(cx, cy, 1.6 + 2.6 * l * l + 1.5 * s, 0, 6.3); g.fill();
    }
    if (stato === 'trovato') { const o = Math.min(1, (ora - da) / 900); g.globalAlpha = 1 - o; g.strokeStyle = tinta; g.lineWidth = 2; g.beginPath(); g.arc(px, py, P * (.3 + .9 * o), 0, 6.3); g.stroke(); }
    g.globalAlpha = io; g.fillStyle = tinta; g.beginPath(); g.arc(px, py, P * .3, 0, 6.3); g.fill();
  }
  function passo(t) {
    const dt = Math.min(50, t - (passo.t || t)); passo.t = t; ora += dt;
    if (stato === 'trovato') { if (ora - da > 3600) { stato = 'va'; da = ora; S.classList.remove('trovato'); } }
    else if (stato === 'va') { if (ora - da > 700) nasce(); }
    else if (ora > fermo) {
      let v = (mouse ? 9 : 6.2) * dt / 1000;
      while (v > 0) {
        if (!via.length) { const g0 = giri; decide(); if (stato !== 'cerca') break; if (giri > g0) fermo = ora + 320 + caso(420); if (!via.length || giri > g0) break; }
        const [a, b] = via[0], d = Math.abs(a - x) + Math.abs(b - y); if (d <= v) { x = a; y = b; v -= d; via.shift(); scia.set(nodo(a, b), ora); if (scia.size > 60) scia.delete(scia.keys().next().value); } else { x += Math.sign(a - x) * Math.min(v, Math.abs(a - x)); y += Math.sign(b - y) * Math.min(v, Math.abs(b - y)); v = 0; }
      }
    }
    disegna(); gira = requestAnimationFrame(passo);
  }
  const parti = () => { if (!gira && !calmo) { passo.t = 0; gira = requestAnimationFrame(passo); } }, ferma = () => { cancelAnimationFrame(gira); gira = 0; };
  function daCapo() { misura(); if (calmo) { [x, y] = soglia(); da = -1e4; S.classList.add('trovato'); } else { S.classList.remove('trovato'); nasce(); } disegna(); }
  daCapo(); let largo = W, alto = H; new ResizeObserver(() => { const r = S.getBoundingClientRect(); if (Math.abs(r.width - largo) > 1 || Math.abs(r.height - alto) > 1) { largo = r.width; alto = r.height; daCapo(); } }).observe(S); document.fonts?.ready.then(daCapo);
  addEventListener('tema', () => setTimeout(() => { colori(); if (!gira) disegna(); }, 560));
  new IntersectionObserver(v => { v[0].isIntersecting ? parti() : ferma(); }).observe(S);
  S.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = S.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; if (e.target.closest('.fi-wa')) { if (stato === 'cerca' && giri < 3) { giri = 3; via = []; fermo = 0; } mouse = null; } });
  S.addEventListener('pointerleave', () => { mouse = null; });
})();
