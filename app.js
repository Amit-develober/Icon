(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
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

  /* Custom cursor */
  if (fine && !reduce) {
    document.body.classList.add('cursor-on');
    const dot = $('#cur'), ring = $('#curRing');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }, { passive: true });
    const loop = () => { rx += (x - rx) * 0.16; ry += (y - ry) * 0.16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); };
    loop();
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
    progress.style.width = (max ? scrollY / max * 100 : 0) + '%';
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
  if (fine && !reduce) $$('[data-magnetic]').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; el.style.transform = `translate(${dx * 0.22}px,${dy * 0.22}px)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* Tilt cards with spotlight */
  if (fine && !reduce) $$('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', px * 100 + '%'); card.style.setProperty('--my', py * 100 + '%');
      card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-4px)`;
    });
    const reset = () => { card.style.transform = ''; };
    card.addEventListener('pointerleave', reset); card.addEventListener('pointercancel', reset);
  });

  /* Hero parallax */
  const stage = $('#stage'), stageIn = $('#stageIn'), layers = $$('[data-depth]', stage);
  if (fine && !reduce) {
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      stageIn.style.transform = `rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg)`;
      layers.forEach(l => { const d = +l.dataset.depth; l.style.translate = `${-nx * d}px ${-ny * d}px`; });
    });
    stage.addEventListener('pointerleave', () => { stageIn.style.transform = ''; layers.forEach(l => l.style.translate = ''); });
  }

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

  /* Reactive dot grid */
  const canvas = $('#grid'), ctx = canvas.getContext('2d');
  if (ctx) {
    let w, h, dpr, cols, rows, gap = 30, mx = -9999, my = -9999, smx = -9999, smy = -9999, raf;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cols = Math.ceil(w / gap) + 1; rows = Math.ceil(h / gap) + 1;
      if (reduce) draw(true);
    };
    const draw = still => {
      ctx.clearRect(0, 0, w, h);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * gap, y = j * gap;
        const dx = x - smx, dy = y - smy, d = Math.hypot(dx, dy), inf = Math.max(0, 1 - d / 240);
        if (inf < 0.02 && !still) { ctx.globalAlpha = 0.07; ctx.fillStyle = '#8b8fc0'; ctx.fillRect(x - 1, y - 1, 2, 2); continue; }
        ctx.globalAlpha = 0.07 + inf * 0.8; ctx.fillStyle = inf > 0.05 ? (i + j) % 2 ? '#22d3ee' : '#a855f7' : '#8b8fc0';
        const s = 2 + inf * 2.4; ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    const loop = () => { smx += (mx - smx) * 0.08; smy += (my - smy) * 0.08; draw(); raf = requestAnimationFrame(loop); };
    resize(); addEventListener('resize', resize, { passive: true });
    if (!reduce) {
      if (fine) addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
      loop(); document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else loop(); });
    } else { smx = innerWidth / 2; smy = innerHeight / 2; draw(true); }
  }
})();
