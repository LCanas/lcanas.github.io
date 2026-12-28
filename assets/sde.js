/* Home page: the opening screen and its animations.

   The animation fills the whole window behind the name. Scrolling slides in the side bar.
   One model is shown at a time, and the two buttons under the chart switch between them.

   Gaussian process: fitted to a few noisy measurements of disease severity. The band is two
   standard deviations; the thin lines are functions drawn from the posterior.

   Stochastic differential equation:
     dX = [ K (X - X^3) + BIAS - u(t) ] dt + SIGMA dW
   solved with the Euler-Maruyama method. The drift has two stable states, health (low) and
   disease (high). An intervention adds u(t), which pulls the later part of every path towards health. */
{
  const PATHS = 80, STEPS = 320, DT = 6.5 / STEPS, K = 1.25, BIAS = 0.05, SIGMA = 0.42, EFFECT = 0.85, START = -0.05;
  const GRID = 64, LINES = 26, PRIOR = 0, AMP = 0.72, LENGTH = 0.13, NOISE = 0.05, MOST = 12, MAX = 1.95;
  const HEALTH = '#5fd39a', DISEASE = '#ff7f5c', GP = '#a9c8ff', FONT = '"Archivo Narrow", "Arial Narrow", Arial, sans-serif';
  const $ = id => document.getElementById(id), canvas = $('sde'), c = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let LEFT = 24, mode = 'gp', frame, points, fits, zs, stage = 0, noise, paths, cut = null, head = 0, view = { top: 0, bottom: 1 };

  const TEXT = {
    gp: ['A Gaussian process learns one person\'s disease progression from a few measurements. The band shows how uncertain it is. Click the chart to add a measurement.', 'Add a measurement', 'New person',
      'Gaussian process fitted to a few measurements, with a band showing its uncertainty'],
    sde: ['A stochastic differential equation simulates many possible futures for one person. Click the chart to intervene and see how they change.', 'Intervene early', 'New simulation',
      'Simulation of many possible health futures for one person, some leading to disease and some to health'],
  };
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  /* ---- Gaussian process ---- */
  const kernel = (a, b) => AMP * AMP * Math.exp(-((a - b) ** 2) / (2 * LENGTH * LENGTH));
  const cholesky = A => {
    const n = A.length, L = A.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-9)) : s / L[j][j];
    }
    return L;
  };
  const forward = (L, b) => { const y = []; for (let i = 0; i < b.length; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; } return y; };
  const grid = Array.from({ length: GRID }, (_, i) => i / (GRID - 1));

  // Gaussian process posterior on the grid: mean, standard deviation and one function per path
  const fit = obs => {
    const L = cholesky(obs.map((p, i) => obs.map((q, j) => kernel(p.t, q.t) + (i === j ? NOISE * NOISE : 0))));
    const a = forward(L, obs.map(p => p.v - PRIOR)), V = grid.map(t => forward(L, obs.map(p => kernel(t, p.t))));
    const dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0);
    const mean = grid.map((_, i) => PRIOR + dot(V[i], a));
    const cov = grid.map((s, i) => grid.map((t, j) => kernel(s, t) - dot(V[i], V[j]) + (i === j ? 1e-6 : 0)));
    const C = cholesky(cov);
    return { mean, sd: cov.map((r, i) => Math.sqrt(Math.max(r[i], 0))),
      lines: zs.map(z => mean.map((m, i) => { let s = m; for (let k = 0; k <= i; k++) s += C[i][k] * z[k]; return s; })) };
  };
  const fitAll = () => { fits = Array.from({ length: points.length + 1 }, (_, n) => fit(points.slice(0, n))); };
  const newPerson = () => {
    const bend = 0.2 * normal();
    points = [0.05, 0.24, 0.42, 0.57, 0.74].map(t => ({ t, v: -1.05 + 1.5 * t ** 1.4 + bend * Math.sin(t * 9) + 0.08 * normal() }));
    zs = Array.from({ length: LINES }, () => Array.from({ length: GRID }, normal));
    fitAll();
  };
  const addPoint = (t, v) => {
    points = points.filter(p => Math.abs(p.t - t) > 0.05);        // replaces one taken at about the same time
    if (points.length >= MOST) return;
    points.push({ t, v: Math.max(-1.7, Math.min(1.7, v)) });
    fitAll(); play(points.length - 1);
  };
  const drawGP = (w, h, Y, size) => {
    const P = t => LEFT + t * (w - LEFT);
    const lo = Math.min(Math.floor(stage), points.length), hi = Math.min(lo + 1, points.length);
    const e = stage - lo, mix = e * e * (3 - 2 * e), A = fits[lo], B = fits[hi], at = (a, b, i) => a[i] + (b[i] - a[i]) * mix;
    c.fillStyle = GP; c.globalAlpha = 0.2; c.beginPath();
    for (let i = 0; i < GRID; i++) c.lineTo(P(grid[i]), Y(at(A.mean, B.mean, i) + 2 * at(A.sd, B.sd, i)));
    for (let i = GRID - 1; i >= 0; i--) c.lineTo(P(grid[i]), Y(at(A.mean, B.mean, i) - 2 * at(A.sd, B.sd, i)));
    c.fill();
    c.strokeStyle = GP; c.lineWidth = 1.2 * size; c.globalAlpha = 0.34;
    A.lines.forEach((a, n) => { c.beginPath(); for (let i = 0; i < GRID; i++) c.lineTo(P(grid[i]), Y(at(a, B.lines[n], i))); c.stroke(); });
    c.globalAlpha = 1; c.lineWidth = 3 * size; c.beginPath();
    for (let i = 0; i < GRID; i++) c.lineTo(P(grid[i]), Y(at(A.mean, B.mean, i)));
    c.stroke();
    points.forEach((p, i) => {
      const grown = Math.max(0, Math.min(1, (stage - i) * 3));
      if (!grown) return;
      c.fillStyle = '#ffffff'; c.strokeStyle = '#0d1916'; c.lineWidth = 3;
      c.beginPath(); c.arc(P(p.t), Y(p.v), 7 * size * grown, 0, 7); c.fill(); c.stroke();
    });
  };

  /* ---- Stochastic differential equation ---- */
  const newNoise = () => { noise = Array.from({ length: PATHS }, () => Float32Array.from({ length: STEPS }, normal)); };
  const simulate = () => {
    paths = noise.map(dw => {
      const x = new Float32Array(STEPS + 1);
      x[0] = START;
      for (let i = 0; i < STEPS; i++) {
        const u = cut !== null && i >= cut ? EFFECT : 0;
        x[i + 1] = x[i] + (K * (x[i] - x[i] ** 3) + BIAS - u) * DT + SIGMA * Math.sqrt(DT) * dw[i];
      }
      return x;
    });
  };
  const intervene = at => { cut = Math.round(at * STEPS); simulate(); play(cut); };
  const drawSDE = (w, h, Y, size) => {
    const X = i => LEFT + i / STEPS * (w - LEFT), n = Math.floor(head);
    if (cut !== null) {
      c.strokeStyle = c.fillStyle = '#ffffff'; c.lineWidth = 1.5; c.setLineDash([3, 6]);
      c.beginPath(); c.moveTo(X(cut), view.top + 34); c.lineTo(X(cut), view.bottom - 14); c.stroke(); c.setLineDash([]);
      c.font = `600 16px ${FONT}`; c.textAlign = X(cut) > w - 100 ? 'right' : 'left'; c.fillText('Intervention', X(cut), view.top + 24);
    }
    if (LEFT > w * 0.3) {                                            // the past, leading up to today
      c.strokeStyle = '#ffffff'; c.globalAlpha = 0.55; c.lineWidth = 2.5; c.beginPath();
      c.moveTo(0, Y(-1.15)); c.bezierCurveTo(LEFT * 0.45, Y(-1.1), LEFT * 0.7, Y(-0.35), LEFT, Y(START)); c.stroke(); c.globalAlpha = 1;
    }
    c.lineWidth = 1.3 * size; c.globalCompositeOperation = 'lighter';      // overlapping paths glow
    for (const p of paths) {
      c.strokeStyle = c.fillStyle = p[STEPS] > 0 ? DISEASE : HEALTH;
      c.globalAlpha = 0.34;
      c.beginPath(); c.moveTo(X(0), Y(p[0]));
      for (let i = 1; i <= n; i++) c.lineTo(X(i), Y(p[i]));
      c.stroke();
      if (n < STEPS) { c.globalAlpha = 0.95; c.beginPath(); c.arc(X(n), Y(p[n]), 2.6, 0, 7); c.fill(); }
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(X(0), Y(START), 7, 0, 7); c.fill();
    if (n === STEPS) {
      c.font = `600 20px ${FONT}`; c.textAlign = 'right'; c.lineWidth = 6; c.strokeStyle = '#0d1916';
      for (const [t, v, col] of [['Disease', 1.72, DISEASE], ['Health', -1.8, HEALTH]]) {
        c.strokeText(t, w - 18, Y(v) + 6); c.fillStyle = col; c.fillText(t, w - 18, Y(v) + 6);
      }
    }
  };

  /* ---- Shared ---- */
  const stageBox = document.querySelector('.stage'), intro = document.querySelector('.intro'), panel = document.querySelector('.panel');
  const middle = () => (view.top + view.bottom) / 2, half = () => (view.bottom - view.top) / 2 - 10;
  const toY = v => middle() - v / MAX * half();
  const draw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, r = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) {
      canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
    }
    c.setTransform(r, 0, 0, r, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineJoin = 'round';
    // On a wide screen the chart runs behind the text; on a phone it sits below it.
    const roomy = w > 900, under = intro.offsetTop + intro.offsetHeight - 10, floor = panel.offsetTop + 34;
    const beside = Math.max(...[...intro.querySelectorAll('h1, .lead')].map(e => e.offsetLeft + e.offsetWidth)) + 34;
    LEFT = mode === 'gp' ? 0 : roomy ? Math.max(w * 0.5, Math.min(w * 0.74, beside)) : parseFloat(getComputedStyle(panel).paddingLeft);
    view = { top: roomy ? h * (mode === 'gp' ? 0.2 : 0.05) : under, bottom: floor };
    (mode === 'gp' ? drawGP : drawSDE)(w, h, toY, roomy ? 1.35 : 1);
    if (roomy && mode === 'gp') {                                    // keeps the text easy to read
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, 'rgba(13,25,22,.8)'); g.addColorStop(0.7, 'rgba(13,25,22,.62)'); g.addColorStop(1, 'rgba(13,25,22,0)');
      c.save(); c.translate(0, 0); c.scale(beside * 1.15, under * 1.12); c.fillStyle = g; c.fillRect(0, 0, 1, 1); c.restore();
    }
  };
  const report = () => {
    const n = Math.min(points.length, Math.ceil(stage));
    const text = mode === 'gp' ? (n ? `Learning from ${n} measurement${n > 1 ? 's' : ''}` : 'Before any measurement')
      : head < STEPS ? `Simulating ${PATHS} possible futures`
      : `${paths.filter(p => p[STEPS] > 0).length} of ${PATHS} possible futures lead to disease`;
    $('sde-act').disabled = mode === 'gp' && points.length >= MOST;
    if ($('sde-count').textContent !== text) $('sde-count').textContent = text;
  };
  const play = from => {
    cancelAnimationFrame(frame);
    const target = () => mode === 'gp' ? points.length : STEPS, speed = mode === 'gp' ? 1 / 900 : STEPS / 5200;
    let now = still ? target() : from, last;
    const step = time => {
      const end = Math.max(now, target());
      if (last) now = Math.min(end, now + Math.min(time - last, 60) * speed);
      last = time;
      if (mode === 'gp') stage = now; else head = now;
      draw(); report();
      if (now < end) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  // 1 while the animation covers the window, 0 once the side bar is in place
  const scroll = () => {
    const spare = stageBox.parentElement.offsetHeight - stageBox.offsetHeight;
    const p = spare > 0 ? Math.max(0, Math.min(1, scrollY / (spare * 0.8))) : 1;
    document.body.style.setProperty('--p', (1 - p * p * (3 - 2 * p)).toFixed(4));
    draw();
  };
  const restart = () => {
    if (mode === 'gp') newPerson(); else { cut = null; newNoise(); simulate(); }
    play(mode === 'gp' ? 2 : 0);
  };
  const show = m => {
    mode = m;
    [$('sde-text').textContent, $('sde-act').textContent, $('sde-new').textContent] = TEXT[m];
    canvas.setAttribute('aria-label', TEXT[m][3]);
    for (const b of document.querySelectorAll('.models button')) b.setAttribute('aria-pressed', b.dataset.model === m);
    restart();
  };

  canvas.addEventListener('click', e => {
    const b = canvas.getBoundingClientRect(), at = Math.max(0, Math.min(1, (e.clientX - b.left - LEFT) / (b.width - LEFT)));
    if (mode === 'sde') return intervene(Math.max(0.02, Math.min(0.96, at)));
    addPoint(at, (middle() - (e.clientY - b.top)) / half() * MAX);
  });
  $('sde-act').addEventListener('click', () => {
    if (mode === 'sde') return intervene(0.3);
    const f = fits[points.length], i = f.sd.slice(0, -3).reduce((m, s, k, a) => s > a[m] ? k : m, 0);
    addPoint(grid[i], f.mean[i] + 0.6 * f.sd[i] * normal());       // measure where the model is least certain
  });
  $('sde-new').addEventListener('click', restart);
  for (const b of document.querySelectorAll('.models button')) b.addEventListener('click', () => show(b.dataset.model));
  newPerson(); show('gp');
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); document.fonts.ready.then(scroll); scroll();
  new ResizeObserver(draw).observe(canvas);
}
