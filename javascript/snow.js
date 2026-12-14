/* Snow over the seasonal photograph, for an occasion with `snow: true` in _data/seasons.yml.
   ribbon.js loads this file and sets data-snow on the photo; the snow follows that attribute, so
   the review selector turns it on and off. Flakes fall in three depths for a minute, then ease off;
   the nearer two settle on the top edges of the lockup mark, the buttons and the panels in front
   of the photo and build up drifts there, which stay. A mouse over a drift shakes it loose.
   With reduced motion nothing falls: the drifts are simply there. */
(() => {
  const SURFACES = '.lockup-mark, .button, .release, .guide-search, .guide-sign-refs, .photo-credit, .season-pick';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const COL = 3;            // drift columns, CSS px wide
  const FULL = 50, EASE = 30; // seconds of full snowfall, then of easing off
  // per depth: size, fall speed (px/s), sway, opacity, flakes per 10 000 px², settles on edges
  const LAYERS = [
    { r: [0.6, 1.1], v: [16, 28], sway: [4, 10], a: 0.55, density: 1.1, lands: false },
    { r: [1.2, 2.0], v: [32, 52], sway: [6, 16], a: 0.8, density: 0.55, lands: true },
    { r: [2.2, 3.4], v: [58, 86], sway: [10, 24], a: 0.92, density: 0.13, lands: true }
  ];
  const rand = (a, b) => a + Math.random() * (b - a);

  // one soft flake, drawn once and scaled; the cool rim keeps it visible on the pale veil
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  {
    const g = sprite.getContext('2d'), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.45, 'rgba(255,255,255,.92)');
    grad.addColorStop(0.7, 'rgba(196,210,226,.38)');
    grad.addColorStop(1, 'rgba(196,210,226,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
  }

  function snow(photo) {
    const host = photo.parentElement;
    const box = document.createElement('div');
    box.className = 'snow';
    box.setAttribute('aria-hidden', 'true');
    const capsCanvas = document.createElement('canvas'), fallCanvas = document.createElement('canvas');
    box.append(capsCanvas, fallCanvas);
    host.appendChild(box);
    const caps = capsCanvas.getContext('2d'), fall = fallCanvas.getContext('2d');

    let W = 0, H = 0, dpr = 1, surfaces = [], flakes = [], crumbs = [];
    let raf = 0, last = 0, clock = 0, visible = true, dirty = true;

    /* ------------------------------------------------ the edges snow settles on
       A surface is a row of columns along an element's top edge: where its edge is (base), how
       deep snow may lie there (max) and how deep it lies (depth). A box's drift rounds off at its
       ends; on the round mark it lies thickest on top and slides off the sides. */
    function measure() {
      const B = box.getBoundingClientRect();
      W = B.width; H = B.height;
      dpr = Math.min(2, devicePixelRatio || 1);
      for (const c of [capsCanvas, fallCanvas]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const old = new Map(surfaces.map(s => [s.el, s]));
      surfaces = [...host.querySelectorAll(SURFACES)].filter(el => !el.closest('[hidden]') && el.offsetWidth).map(el => {
        const r = el.getBoundingClientRect();
        const round = el.classList.contains('lockup-mark');
        const x0 = r.left - B.left + (round ? r.width * 0.1 : 0), x1 = r.right - B.left - (round ? r.width * 0.1 : 0);
        const n = Math.max(2, Math.round((x1 - x0) / COL));
        const base = new Float32Array(n), max = new Float32Array(n), depth = new Float32Array(n);
        const deepest = round ? Math.max(4, r.width * 0.09) : Math.max(3, Math.min(9, r.height * 0.22));
        const cx = r.left - B.left + r.width / 2, R = r.width / 2, top = r.top - B.top;
        // the wind leaves a long drift uneven
        const was = old.get(el), ph = was ? was.ph : [rand(0, 6.28), rand(0, 6.28)];
        const wave = x => 0.78 + 0.14 * Math.sin((x - x0) / 37 + ph[0]) + 0.08 * Math.sin((x - x0) / 13 + ph[1]);
        for (let i = 0; i < n; i++) {
          const x = x0 + (i + 0.5) * (x1 - x0) / n;
          if (round) {
            const u = (x - cx) / R;
            base[i] = top + R - R * Math.sqrt(Math.max(0, 1 - u * u));
            max[i] = deepest * Math.pow(Math.max(0, 1 - u * u * 1.4), 1.6);
          } else {
            const end = Math.min(i + 0.5, n - i - 0.5) / Math.min(6, n / 4);
            base[i] = top;
            max[i] = deepest * Math.sqrt(Math.min(1, end)) * wave(x);
          }
        }
        // a remeasured edge keeps its snow
        if (was) for (let i = 0; i < n; i++) depth[i] = Math.min(max[i], was.depth[Math.floor(i * was.n / n)]);
        return { el, round, x0, x1, n, w: (x1 - x0) / n, base, max, depth, ph };
      });
      dirty = true;
    }

    function settle(s, x, amount) {
      const i = Math.floor((x - s.x0) / s.w);
      [0.1, 0.2, 0.4, 0.2, 0.1].forEach((share, k) => {
        const j = i + k - 2;
        if (j >= 0 && j < s.n) s.depth[j] = Math.min(s.max[j], s.depth[j] + amount * share);
      });
      dirty = true;
    }

    // snow slips down where a drift gets steeper than about 25°
    function slump(s) {
      const step = s.w * 0.45, d = s.depth;
      for (let i = 0; i < s.n - 1; i++) {
        const diff = d[i] - d[i + 1];
        if (Math.abs(diff) <= step) continue;
        const move = (Math.abs(diff) - step) / 2 * Math.sign(diff);
        d[i] -= move; d[i + 1] = Math.min(s.max[i + 1], d[i + 1] + move);
      }
    }

    function drawCaps() {
      dirty = false;
      caps.setTransform(dpr, 0, 0, dpr, 0, 0);
      caps.clearRect(0, 0, W, H);
      const night = dark.matches;
      for (const s of surfaces) {
        if (!s.depth.some(d => d > 0.3)) continue;
        const y = i => s.base[i] - s.depth[i];
        const x = i => s.x0 + (i + 0.5) * s.w;
        caps.beginPath();
        caps.moveTo(s.x0, s.base[0]);
        caps.lineTo(x(0), y(0));
        for (let i = 1; i < s.n; i++) {
          const mx = (x(i - 1) + x(i)) / 2, my = (y(i - 1) + y(i)) / 2;
          caps.quadraticCurveTo(x(i - 1), y(i - 1), mx, my);
        }
        caps.lineTo(x(s.n - 1), y(s.n - 1));
        caps.lineTo(s.x1, s.base[s.n - 1]);
        for (let i = s.n - 1; i >= 0; i--) caps.lineTo(x(i), s.base[i] + 0.5);
        caps.closePath();
        const top = Math.min(...s.base) - Math.max(...s.depth), bottom = Math.max(...s.base);
        const grad = caps.createLinearGradient(0, top, 0, bottom);
        grad.addColorStop(0, night ? '#dfe6ee' : '#ffffff');
        grad.addColorStop(1, night ? '#b9c5d3' : '#dfe8f1');
        caps.fillStyle = grad;
        caps.shadowColor = night ? 'rgba(0,0,0,.5)' : 'rgba(34,56,88,.3)';
        caps.shadowBlur = 3;
        caps.shadowOffsetY = 1.2;
        caps.fill();
      }
      caps.shadowColor = 'transparent';
    }

    /* ------------------------------------------------ falling snow */
    function flake(layer, anywhere) {
      const L = LAYERS[layer];
      return {
        layer, x: rand(-20, W + 20), y: anywhere ? rand(-10, H) : rand(-30, -4),
        r: rand(...L.r), v: rand(...L.v), sway: rand(...L.sway), phase: rand(0, 6.28), freq: rand(0.4, 1.3)
      };
    }
    const wanted = layer => Math.round(LAYERS[layer].density * W * H / 10000);
    const intensity = t => t < FULL ? 1 : Math.max(0, 1 - (t - FULL) / EASE);

    function fill() {
      flakes = [];
      LAYERS.forEach((_, l) => { for (let i = 0; i < wanted(l); i++) flakes.push(flake(l, true)); });
    }

    function land(p, prevY, r) {
      for (const s of surfaces) {
        if (s.el === p.from || p.x < s.x0 || p.x >= s.x1) continue;
        const i = Math.floor((p.x - s.x0) / s.w), top = s.base[i] - s.depth[i];
        if (prevY <= top && p.y >= top) { settle(s, p.x, r); return true; }
      }
      return false;
    }

    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      clock += dt;
      const strength = intensity(clock), wind = Math.sin(clock / 6) * 10 + Math.sin(clock / 2.3) * 4;
      const fadeIn = Math.min(1, clock / 1.5), night = dark.matches ? 0.8 : 1;

      fall.setTransform(dpr, 0, 0, dpr, 0, 0);
      fall.clearRect(0, 0, W, H);
      const counts = [0, 0, 0];
      flakes.forEach(p => { counts[p.layer]++; });
      const kept = [];
      for (const p of flakes) {
        const L = LAYERS[p.layer], prevY = p.y;
        p.phase += p.freq * dt;
        p.y += p.v * dt;
        p.x += (wind * (0.5 + p.layer * 0.35) + Math.cos(p.phase) * p.sway) * dt;
        const gone = p.y > H + 8 || (L.lands && land(p, prevY, (3 + 2 * p.r) * 2.5));
        if (gone) {
          // a fallen flake comes back at the top while the snowfall lasts
          if (counts[p.layer] <= wanted(p.layer) * strength) kept.push(flake(p.layer, false));
          else counts[p.layer]--;
          continue;
        }
        if (p.x < -30) p.x += W + 50; else if (p.x > W + 30) p.x -= W + 50;
        // flakes thin out towards the bottom of the band, where the page begins
        const fade = Math.min(1, (H - p.y) / 60);
        fall.globalAlpha = L.a * fadeIn * night * Math.max(0, fade);
        const size = p.r * 2.6;
        fall.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
        kept.push(p);
      }
      flakes = kept;

      // snow shaken loose falls with gravity, in front of its edge, and settles again on what lies below
      crumbs = crumbs.filter(c => {
        const prevY = c.y;
        c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.y > H + 8 || (c.vy > 0 && land(c, prevY, (3 + 2 * c.r) * 1.5))) return false;
        fall.globalAlpha = 0.95 * night;
        const size = c.r * 2.4;
        fall.drawImage(sprite, c.x - size / 2, c.y - size / 2, size, size);
        return true;
      });
      fall.globalAlpha = 1;

      if (dirty) { surfaces.forEach(slump); surfaces.forEach(slump); drawCaps(); }
      if (flakes.length || crumbs.length) run();
    }

    function run() {
      if (!raf && visible && !document.hidden && !reduced.matches) raf = requestAnimationFrame(frame);
    }
    function pause() { cancelAnimationFrame(raf); raf = 0; last = 0; }

    function shake(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const s = surfaces.find(s => s.el === e.currentTarget);
      if (!s || reduced.matches) return;
      for (let i = 0; i < s.n; i += 2) {
        const d = s.depth[i];
        if (d < 0.8) continue;
        crumbs.push({ x: s.x0 + (i + 0.5) * s.w + rand(-1, 1), y: s.base[i] - d / 2, vx: rand(-18, 18), vy: rand(-40, -5), from: s.el, r: Math.max(0.9, Math.min(2.6, d * 0.35)) });
      }
      s.depth.fill(0);
      dirty = true;
      drawCaps();
      run();
    }

    /* ------------------------------------------------ setting up and taking down */
    measure();
    if (reduced.matches) {
      // nothing falls: the drifts lie as after a snowfall
      surfaces.forEach(s => { for (let i = 0; i < s.n; i++) s.depth[i] = s.max[i] * 0.75; });
      drawCaps();
    } else fill();

    const listened = new Set();
    function listen() {
      surfaces.forEach(s => { if (!listened.has(s.el)) { listened.add(s.el); s.el.addEventListener('pointerenter', shake); } });
    }
    listen();

    let pending = 0;
    const remeasure = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        const w = W;
        measure();
        listen();
        if (W !== w && !reduced.matches && intensity(clock) > 0) fill();
        drawCaps();
      });
    };
    const resize = new ResizeObserver(remeasure);
    resize.observe(host);
    host.querySelectorAll(SURFACES).forEach(el => resize.observe(el));
    if (document.fonts) document.fonts.ready.then(remeasure);
    addEventListener('load', remeasure);

    const seen = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      visible = entries.some(e => e.isIntersecting);
      if (visible) run(); else pause();
    }) : null;
    if (seen) seen.observe(box);
    const onVisibility = () => { if (document.hidden) pause(); else run(); };
    document.addEventListener('visibilitychange', onVisibility);
    run();

    return () => {
      pause();
      resize.disconnect();
      if (seen) seen.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      removeEventListener('load', remeasure);
      listened.forEach(el => el.removeEventListener('pointerenter', shake));
      box.remove();
    };
  }

  // follow data-snow on every photo: the review selector can turn the snow on and off
  const running = new Map();
  function sync(photo) {
    const on = photo.hasAttribute('data-snow');
    if (on && !running.has(photo)) running.set(photo, snow(photo));
    else if (!on && running.has(photo)) { running.get(photo)(); running.delete(photo); }
  }
  document.querySelectorAll('.photo').forEach(photo => {
    sync(photo);
    new MutationObserver(() => sync(photo)).observe(photo, { attributes: true, attributeFilter: ['data-snow'] });
  });
})();
