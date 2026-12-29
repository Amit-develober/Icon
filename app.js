(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  /* Lite mode for low-end devices: few CPU cores or little memory. Keeps content animations, drops decorative ones. */
  const lite = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  if (lite) document.documentElement.classList.add('lite');
  const heavy = fine && !reduce && !lite;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Preloader */
  const pre = $('#pre');
  const finish = () => { pre.classList.add('done'); setTimeout(() => pre.remove(), 900); };
  document.body.style.overflow = 'hidden';
  const unlock = () => { document.body.style.overflow = ''; finish(); startReveals(); };
  if (reduce) { finish(); document.body.style.overflow = ''; setTimeout(startReveals, 0); }
  else {
    const min = new Promise(r => setTimeout(r, 1300));
    const loaded = new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    Promise.race([Promise.all([min, loaded]), new Promise(r => setTimeout(r, 2600))]).then(unlock);
  }

  /* Custom cursor (its loop stops when the cursor is idle) */
  if (heavy) {
    document.body.classList.add('cursor-on');
    const dot = $('#cur'), ring = $('#curRing');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, running = false;
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      if (Math.abs(x - rx) > 0.3 || Math.abs(y - ry) > 0.3) requestAnimationFrame(loop); else running = false;
    };
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    const hot = 'a, button, [data-tilt], .chips span, .stat';
    document.addEventListener('pointerover', e => { if (e.target.closest(hot)) ring.classList.add('hover'); });
    document.addEventListener('pointerout', e => { if (e.target.closest(hot)) ring.classList.remove('hover'); });
  }

  /* Marquee */
  const words = ['HTML', 'CSS', 'JavaScript', 'Three.js', 'UI Design', 'GitHub Pages', 'Creative Coding', 'Problem Solving'];
  const chunk = words.map(w => `<span>${w} <b>✦</b></span>`).join('');
  $('#marquee').innerHTML = chunk + chunk;

  /* Rotating word */
  const rot = $('#rotator .word');
  const rotWords = ['web apps', 'quiz games', 'tiny tools', 'new ideas'];
  rot.innerHTML = rotWords.map(w => `<span>${w}<i class="dot">.</i></span>`).join('');
  const rotSpans = $$('span', rot);
  let ri = 0;
  rotSpans[0].classList.add('on');
  if (!reduce) setInterval(() => { rotSpans[ri].classList.remove('on'); ri = (ri + 1) % rotSpans.length; rotSpans[ri].classList.add('on'); }, 2400);

  /* Header + progress + nav */
  const header = $('#header'), progress = $('#progress');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max ? scrollY / max : 0) + ')';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const navLinks = $('#navLinks'), menu = $('#menu'), ind = $('#navInd');
  const setMenu = open => { navLinks.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  menu.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  $$('a', navLinks).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const anchors = $$('a[href^="#"]', navLinks).filter(a => $(a.getAttribute('href')));
  const placeInd = a => { if (!a || innerWidth <= 720) { ind.classList.remove('on'); return; } ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; ind.classList.add('on'); };
  const setActive = id => anchors.forEach(a => { const on = a.getAttribute('href') === '#' + id; a.classList.toggle('active', on); if (on) placeInd(a); });
  anchors.forEach(a => a.addEventListener('pointerenter', () => placeInd(a)));
  navLinks.addEventListener('pointerleave', () => placeInd($('a.active', navLinks)));
  const secObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'work', 'about', 'contact'].forEach(id => { const s = $('#' + id); if (s) secObs.observe(s); });
  addEventListener('resize', () => placeInd($('a.active', navLinks)));
  setTimeout(() => placeInd($('a.active', navLinks)), 200);

  /* Reveal on scroll (armed once the preloader is gone so the hero reveal is seen) */
  const startReveals = () => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    $$('[data-reveal]').forEach(el => io.observe(el));
  };

  /* Magnetic buttons */
  if (heavy) $$('[data-magnetic]').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; el.style.transform = `translate(${dx * 0.22}px,${dy * 0.22}px)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* Tilt cards with spotlight (the spotlight is a moving layer, so nothing repaints) */
  if (heavy) $$('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-4px)`;
    });
    const reset = () => { card.style.transform = ''; };
    card.addEventListener('pointerleave', reset); card.addEventListener('pointercancel', reset);
  });

  /* Hero parallax: one composited 3D rotation (depth comes from the layers' translateZ), throttled to one update per frame */
  const stage = $('#stage'), stageIn = $('#stageIn');
  if (heavy) {
    let queued = false;
    stage.addEventListener('pointermove', e => {
      if (queued) return; queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        stageIn.style.transform = `rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg)`;
      });
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { stageIn.style.transform = ''; });
  }

  /* Live project previews: each real site is loaded in a scaled iframe, but only once its card
     approaches the viewport (only once it is visible in lite mode) so the page stays fast. */
  $$('.mock-screen').forEach(screen => {
    const frame = $('.mock-frame', screen);
    const fit = () => {
      const s = screen.clientWidth / 1200;
      screen.style.setProperty('--s', s);
      screen.style.height = Math.round(560 * s) + 'px';
    };
    fit(); addEventListener('resize', fit, { passive: true });
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      frame.addEventListener('load', () => frame.classList.add('on'), { once: true });
      frame.src = screen.dataset.live;
    }, { rootMargin: lite ? '0px' : '400px' });
    io.observe(screen);
  });

  /* Terminal typing */
  const term = $('#termLines');
  const script = [
    ['<span class="p">➜</span> <span class="cy">whoami</span>', 0],
    ['amit — student developer', 1],
    ['<span class="p">➜</span> <span class="cy">cat</span> focus.txt', 0],
    ['web · education · interactive ideas', 1],
    ['<span class="p">➜</span> <span class="cy">status</span>', 0],
    ['<span class="ok">●</span> open to learning &amp; building', 1],
    ['<span class="ok">●</span> shipping new ideas regularly', 1],
    ['<span class="p">➜</span> <span class="cur">▍</span>', 0]
  ];
  const htmlToText = h => h.replace(/<[^>]+>/g, '');
  let typed = false;
  const typeTerm = () => {
    if (typed) return; typed = true;
    let li = 0;
    const next = () => {
      if (li >= script.length) return;
      const [html] = script[li];
      const ln = document.createElement('span'); ln.className = 'ln' + (script[li][1] ? ' out' : ''); term.appendChild(ln);
      if (reduce || script[li][1]) { ln.innerHTML = html; li++; setTimeout(next, reduce ? 0 : 260); return; }
      const text = htmlToText(html); let ci = 0;
      const tick = () => { ci++; ln.textContent = text.slice(0, ci); if (ci < text.length) setTimeout(tick, 38); else { ln.innerHTML = html; li++; setTimeout(next, 300); } };
      tick();
    };
    next();
  };
  const termFull = () => { term.innerHTML = script.map(([h]) => `<span class="ln">${h}</span>`).join(''); };
  if (reduce) termFull();
  else { const tObs = new IntersectionObserver(es => { if (es[0].isIntersecting) { typeTerm(); tObs.disconnect(); } }, { threshold: 0.4 }); tObs.observe($('#terminal')); }

  /* Counters */
  const cObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cObs.unobserve(e.target);
    const el = e.target, target = +el.dataset.count, pad = +el.dataset.pad || 0, t0 = performance.now(), dur = reduce ? 0 : 1400;
    const step = now => { const p = dur ? Math.min((now - t0) / dur, 1) : 1; const eased = 1 - Math.pow(1 - p, 3); const v = Math.round(target * eased); el.textContent = pad ? String(v).padStart(pad, '0') : v; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cObs.observe(el));

  /* Live GitHub repo count (graceful fallback to the cached value) */
  fetch('https://api.github.com/users/Amit-develober', { headers: { Accept: 'application/vnd.github+json' } })
    .then(r => r.ok ? r.json() : null)
    .then(d => { if (!d || typeof d.public_repos !== 'number') return; const el = $('#repoCount'); el.dataset.count = d.public_repos; el.textContent = String(d.public_repos).padStart(2, '0'); $('#repoNote').textContent = 'live from GitHub'; })
    .catch(() => {});

  /* Years building (GitHub account created Feb 2025) */
  const years = Math.max(1, new Date().getFullYear() - 2025 + 1);
  const yc = $('#yearCount'); yc.dataset.count = years; yc.dataset.pad = 2; cObs.observe(yc);

  /* Copy link + toast */
  const toast = $('#toast'); let toastT;
  const showToast = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2200); };
  $('#copyLink').addEventListener('click', async () => {
    const url = 'https://github.com/Amit-develober';
    try { await navigator.clipboard.writeText(url); showToast('Profile link copied ✓'); }
    catch { showToast('Copy this: ' + url); }
  });

  /* Clock (IST) */
  const clock = $('#clock');
  const tickClock = () => { clock.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }); };
  tickClock(); setInterval(tickClock, 15000);
  $('#year').textContent = new Date().getFullYear();

  /* Reactive dot grid: the base grid is drawn once; each frame only the dots near the cursor are
     redrawn on top, and the loop stops completely when the cursor is idle or off-screen. */
  const canvas = $('#grid'), ctx = canvas.getContext('2d');
  if (ctx && !lite) {
    const gap = 34, radius = 200;
    let w, h, cols, rows, base, mx = -9999, my = -9999, smx = -9999, smy = -9999, raf = 0;
    const buildBase = () => {
      base = document.createElement('canvas'); base.width = w; base.height = h;
      const b = base.getContext('2d'); b.fillStyle = 'rgba(139,143,192,.07)';
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) b.fillRect(i * gap - 1, j * gap - 1, 2, 2);
    };
    const resize = () => {
      w = innerWidth; h = innerHeight; cols = Math.ceil(w / gap) + 1; rows = Math.ceil(h / gap) + 1;
      canvas.width = w; canvas.height = h; canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      buildBase(); ctx.drawImage(base, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h); ctx.drawImage(base, 0, 0);
      const i0 = Math.max(0, Math.floor((smx - radius) / gap)), i1 = Math.min(cols - 1, Math.ceil((smx + radius) / gap));
      const j0 = Math.max(0, Math.floor((smy - radius) / gap)), j1 = Math.min(rows - 1, Math.ceil((smy + radius) / gap));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = i * gap, y = j * gap, d = Math.hypot(x - smx, y - smy), inf = Math.max(0, 1 - d / radius);
        if (inf < 0.03) continue;
        ctx.globalAlpha = 0.07 + inf * 0.8; ctx.fillStyle = (i + j) % 2 ? '#22d3ee' : '#a855f7';
        const s = 2 + inf * 2.4; ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    const step = () => {
      smx += (mx - smx) * 0.14; smy += (my - smy) * 0.14;
      draw(); raf = 0;
      if (Math.abs(mx - smx) > 0.5 || Math.abs(my - smy) > 0.5) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    resize(); addEventListener('resize', resize, { passive: true });
    if (fine && !reduce) {
      addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; wake(); }, { passive: true });
      document.addEventListener('pointerleave', () => { mx = -9999; my = -9999; wake(); });
      document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); });
    }
  }
})();
