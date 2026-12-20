(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* ---------------- data tunnel (canvas) ---------------- */
  const cv = $('#tunnel'), cx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  const resize = () => {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  resize(); addEventListener('resize', resize);

  const mouse = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX; mouse.ty = e.clientY; });

  const RINGS = 30;
  const rings = Array.from({ length: RINGS }, (_, i) => ({ z: (i + 1) / RINGS, seed: Math.random() * 1000 }));
  const GLYPHS = ['kv', 'tok', '0x3f', 'qk', '∑', 'jit', 'mxu', '01', 'rope', 'π'];
  const parts = Array.from({ length: 150 }, () => newPart(Math.random()));
  function newPart(z) {
    const a = Math.random() * Math.PI * 2;
    return { a, z: z ?? 1, s: 0.6 + Math.random() * 0.8, g: Math.random() < 0.09 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : null,
      hue: Math.random() < 0.12 ? 'pink' : 'cyan' };
  }

  let center = { x: W * 0.7, y: H * 0.5 };
  let speed = 1, boost = 0;
  const bunnyWrap = $('#bunnyWrap');

  function frame(t) {
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    // vanishing point: the bunny while the hero is on screen, the viewport centre after that
    const r = bunnyWrap.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, scrollY / (H * 0.9)));
    const bx = r.left + r.width / 2, by = r.top + r.height / 2;
    const tx = bx * (1 - k) + (W / 2) * k + (mouse.x - W / 2) * 0.05;
    const ty = Math.max(by, H * 0.35) * (1 - k) + (H / 2) * k + (mouse.y - H / 2) * 0.05;
    center.x += (tx - center.x) * 0.12; center.y += (ty - center.y) * 0.12;

    cx.clearRect(0, 0, W, H);
    const bg = cx.createRadialGradient(center.x, center.y, 0, center.x, center.y, Math.max(W, H));
    bg.addColorStop(0, '#0a2740'); bg.addColorStop(0.35, '#061526'); bg.addColorStop(1, '#03070f');
    cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
    cx.globalAlpha = 1 - 0.45 * k;

    const v = (reduce ? 0 : 0.0016) * (speed + boost);
    boost *= 0.95;
    const F = Math.max(W, H) * 0.09;

    // radial "circuit" lines
    cx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2 + 0.13;
      const g = cx.createLinearGradient(center.x, center.y, center.x + Math.cos(a) * W, center.y + Math.sin(a) * W);
      g.addColorStop(0, 'rgba(56,214,255,0)'); g.addColorStop(0.25, 'rgba(56,214,255,.10)'); g.addColorStop(1, 'rgba(56,214,255,.02)');
      cx.strokeStyle = g; cx.beginPath(); cx.moveTo(center.x, center.y);
      cx.lineTo(center.x + Math.cos(a) * W * 1.5, center.y + Math.sin(a) * W * 1.5); cx.stroke();
    }

    // rings (rounded squares) flying toward the viewer
    rings.sort((a, b) => b.z - a.z);
    for (const ring of rings) {
      ring.z -= v * 2.2;
      if (ring.z <= 0.02) { ring.z += 1; ring.seed = Math.random() * 1000; }
      const s = F / ring.z;
      const a = Math.min(1, (1 - ring.z) * 1.4) * Math.min(1, ring.z * 6);
      cx.strokeStyle = `rgba(56,214,255,${0.55 * a})`;
      cx.lineWidth = Math.min(3, 0.6 + 1.2 / ring.z * 0.15);
      cx.shadowColor = 'rgba(56,214,255,.8)'; cx.shadowBlur = 8 * a;
      const dash = 10 + (ring.seed % 40);
      cx.setLineDash([dash * s / 60, (6 + ring.seed % 18) * s / 60]);
      cx.lineDashOffset = ring.seed + t * 0.02;
      roundRect(center.x - s, center.y - s * 0.78, s * 2, s * 1.56, s * 0.22);
      cx.stroke();
    }
    cx.setLineDash([]); cx.shadowBlur = 0;

    // particles / tokens streaming out
    cx.font = '12px "JetBrains Mono", monospace';
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const z0 = p.z;
      p.z -= v * 3 * p.s;
      if (p.z <= 0.03) { parts[i] = newPart(1); continue; }
      const d0 = F * 0.9 / z0, d1 = F * 0.9 / p.z;
      const x0 = center.x + Math.cos(p.a) * d0, y0 = center.y + Math.sin(p.a) * d0 * 0.8;
      const x1 = center.x + Math.cos(p.a) * d1, y1 = center.y + Math.sin(p.a) * d1 * 0.8;
      const al = Math.min(1, (1 - p.z) * 1.6);
      const col = p.hue === 'pink' ? `rgba(255,143,163,${al})` : `rgba(140,232,255,${al})`;
      if (p.g) { cx.fillStyle = col; cx.fillText(p.g, x1, y1); }
      else {
        cx.strokeStyle = col; cx.lineWidth = Math.min(2.5, 0.8 / p.z * 0.3 + 0.6);
        cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1 + (x1 - x0) * 2 * (boost + 0.3), y1 + (y1 - y0) * 2 * (boost + 0.3)); cx.stroke();
      }
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  function roundRect(x, y, w, h, r) {
    cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
    cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
  }
  requestAnimationFrame(frame);

  /* ---------------- cursor glow ---------------- */
  const glow = $('#glow');
  addEventListener('pointermove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });

  /* ---------------- top bar ---------------- */
  const bar = $('.topbar');
  const onScroll = () => bar.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------------- typed lines ---------------- */
  const lines = [
    'make LLM inference fast',
    'write Pallas kernels for TPUs',
    'read papers so you don\'t have to',
    'explain models in videos, EN + 中文',
    'jax.jit all the things',
  ];
  const el = $('#typed');
  let li = 0, ci = 0, del = false;
  (function type() {
    const s = lines[li];
    if (!del) { ci++; if (ci > s.length) { del = true; return setTimeout(type, 1600); } }
    else { ci--; if (ci === 0) { del = false; li = (li + 1) % lines.length; } }
    el.textContent = s.slice(0, ci);
    setTimeout(type, del ? 28 : 55 + Math.random() * 50);
  })();

  /* ---------------- name glitch ---------------- */
  const name = $('.name');
  setInterval(() => { if (reduce) return; name.classList.add('glitch'); setTimeout(() => name.classList.remove('glitch'), 380); }, 5200);

  /* ---------------- bunny ---------------- */
  const bunny = $('#bunny'), tilt = $('#bunnyTilt');
  const bubble = $('#bubble');
  // the bunny turns its head and its pupils follow the cursor (pupils are clipped to the crescent eyes in the SVG).
  // Positions are measured once (and on resize / scroll), never inside pointermove, and all DOM writes are batched
  // into one requestAnimationFrame, so the eyes keep up with the cursor without forcing a layout on every event.
  const pupils = [$('#pupilL'), $('#pupilR')];
  let head = null, eyes = null;                 // page coords (scroll-independent)
  const measure = () => {
    const t = tilt.style.transform; tilt.style.transform = 'none';
    const b = bunny.getBoundingClientRect();
    head = { x: b.left + b.width / 2 + scrollX, y: b.top + b.height / 2 + scrollY };
    eyes = { x: b.left + b.width * 0.48 + scrollX, y: b.top + b.height * 0.47 + scrollY };
    tilt.style.transform = t;
  };
  addEventListener('resize', () => { head = null; });
  addEventListener('load', () => { head = null; });
  let mx = null, my = null, queued = false;
  const eyeFrame = () => {
    queued = false;
    if (!head) measure();
    // with no cursor the pupils rest bottom-left, as in the original avatar
    const RL = -0.75, RD = 0.66;
    let tx = 'none', px = RL * 50, py = RD * 14 + RL * RL * 16 - 4;
    if (mx !== null) {
      const hx = mx + scrollX - head.x, hy = my + scrollY - head.y;
      if (!reduce) tx = `perspective(900px) rotateY(${hx / innerWidth * 26}deg) rotateX(${-hy / innerHeight * 16}deg) rotate(${hx / innerWidth * 5}deg)`;
      const dx = mx + scrollX - eyes.x, dy = my + scrollY - eyes.y;
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      const lx = dx / d * k, ly = dy / d * k;
      px = lx * 50; py = ly * 14 + lx * lx * 16 - 4;
    }
    tilt.style.transform = tx;
    const pt = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
    pupils[0].style.transform = pt; pupils[1].style.transform = pt;
  };
  const kick = () => { if (!queued) { queued = true; requestAnimationFrame(eyeFrame); } };
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; kick(); }, { passive: true });
  addEventListener('scroll', kick, { passive: true });
  document.addEventListener('pointerleave', () => { mx = my = null; kick(); });
  kick();

  const SAY = ['hi there!', 'boop!', 'KV cache hit!', 'tokens go brrr', 'down the hole →', '你好呀！', 'subscribe? 🥕', 'one more kernel…'];
  let si = 0, hops = 0;
  bunnyWrap.addEventListener('click', e => {
    bunny.classList.remove('hop'); void bunny.getBoundingClientRect(); bunny.classList.add('hop');
    boost = 6;
    hops++;
    bubble.textContent = hops === 10 ? 'ok you really like me 🐰' : SAY[si++ % SAY.length];
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    // a little burst of tokens
    const wrap = bunnyWrap, wr = wrap.getBoundingClientRect();
    for (let i = 0; i < 12; i++) {
      const t = document.createElement('span');
      t.className = 'tok'; t.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      t.style.left = (e.clientX - wr.left) + 'px'; t.style.top = (e.clientY - wr.top) + 'px';
      wrap.appendChild(t);
      const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 110;
      t.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 },
                 { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.1)`, opacity: 0 }],
                { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => t.remove();
    }
  });

  /* ---------------- reveal + counters ---------------- */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in'); io.unobserve(en.target);
    en.target.querySelectorAll('.count').forEach(c => {
      const to = +c.dataset.to, t0 = performance.now();
      const step = now => { const p = Math.min(1, (now - t0) / 1200); c.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }), { threshold: 0.15 });
  $$('.reveal').forEach(x => io.observe(x));

  /* ---------------- video tabs ---------------- */
  $$('.tab').forEach(b => b.addEventListener('click', () => {
    $$('.tab').forEach(x => x.classList.toggle('on', x === b));
    $$('[data-lang-grid]').forEach(g => {
      const show = g.dataset.langGrid === b.dataset.show;
      g.classList.toggle('hidden', !show);
      if (show) g.querySelectorAll('.reveal').forEach(x => x.classList.add('in'));
    });
  }));

  /* ---------------- 3D tilt on cards ---------------- */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $$('.vcard, .stile').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(800px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }
})();
