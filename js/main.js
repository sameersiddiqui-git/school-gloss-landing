/* School Gloss landing — interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---- scale factor for the fixed 1440 compositions (hero, pencil detail, review) ---- */
  const setK = () => root.style.setProperty('--k', Math.min(1, root.clientWidth / 1440).toFixed(4));
  setK();
  addEventListener('resize', setK);

  /* ---- headings: split into words so they can rise in one by one ---- */
  document.querySelectorAll('[data-split]').forEach(h => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
          w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    h.setAttribute('aria-label', h.textContent.trim());
    walk(h);
  });

  /* ---- scroll reveals ---- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), {threshold: .12, rootMargin: '0px 0px -40px 0px'});
  document.querySelectorAll('.rv,.fade').forEach(el => io.observe(el));

  /* ---- marquees: duplicate the set so translateX(-50%) loops seamlessly ---- */
  document.querySelectorAll('[data-marquee]').forEach(m => {
    const set = m.querySelector('.set');
    while (m.scrollWidth < innerWidth * 2.2) m.appendChild(set.cloneNode(true));
    const clone = m.cloneNode(true);
    [...clone.children].forEach(c => { c.setAttribute('aria-hidden', 'true'); m.appendChild(c); });
  });

  /* ---- mobile menu ---- */
  const menuBtn = document.querySelector('[data-menu]');
  const nav = document.querySelector('.nav');
  menuBtn?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  nav?.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });

  /* ---- add to bag (demo counter; real checkout bridges to Shopify) ---- */
  const bagCount = document.querySelector('[data-bag-count]');
  const bag = document.querySelector('.bag');
  const bump = () => {
    bagCount.textContent = +bagCount.textContent + 1;
    bag.animate([{transform: 'scale(1)'}, {transform: 'scale(1.18) rotate(-4deg)'}, {transform: 'scale(1)'}], {duration: 420, easing: 'cubic-bezier(.22,1,.36,1)'});
  };
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    if (reduce) return bump();
    const a = b.getBoundingClientRect(), z = bag.getBoundingClientRect();
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = z.left + z.width / 2, y1 = z.top + z.height / 2;
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 120;
    const d = document.createElement('i'); d.className = 'bag-fly'; document.body.appendChild(d);
    d.animate([
      {transform: `translate(${x0}px,${y0}px) scale(.6) rotate(0)`},
      {transform: `translate(${mx}px,${my}px) scale(1.3) rotate(200deg)`, offset: .45},
      {transform: `translate(${x1}px,${y1}px) scale(.5) rotate(360deg)`}
    ], {duration: 750, easing: 'cubic-bezier(.45,0,.25,1)'}).finished.then(() => { d.remove(); bump(); });
  }));

  /* ---- FAQ accordion (one open at a time) ---- */
  const qas = [...document.querySelectorAll('[data-accordion] .qa')];
  qas.forEach(qa => qa.querySelector('.q-top').addEventListener('click', () => {
    const willOpen = !qa.classList.contains('open');
    qas.forEach(o => { o.classList.remove('open'); o.querySelector('.q-top').setAttribute('aria-expanded', false); });
    if (willOpen) { qa.classList.add('open'); qa.querySelector('.q-top').setAttribute('aria-expanded', true); }
  }));

  /* ---- newsletter (front-end only until the email platform is connected) ---- */
  const form = document.querySelector('[data-join]');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const msg = form.parentElement.querySelector('.join-msg');
    msg.textContent = 'You’re in the class! Watch your inbox for gloss news.';
    form.reset();
  });

  /* ---- scroll progress bar ---- */
  const bar = document.querySelector('.progress');
  /* ---- parallax on decorative splashes + stickers (uses `translate`, so it stacks on their wiggle) ---- */
  const par = reduce ? [] : [
    ['.hero .splash', -.12], ['.gift .splash-stamp', -.18], ['.review .splash-stamp', -.15], ['.founder .splash-stamp', -.2],
    ['.j-splash', -.16], ['.j-heart', .12], ['.j-gift', .2], ['.bag-tab', -.08]
  ].flatMap(([s, k]) => [...document.querySelectorAll(s)].map(el => ({el, k})));
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = root.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      const vc = innerHeight / 2;
      par.forEach(({el, k}) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        el.style.translate = `0 ${((r.top + r.height / 2 - vc) * k).toFixed(1)}px`;
      });
    });
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  /* ---- footer pile drops in ---- */
  const pile = document.querySelector('.pile');
  if (pile) {
    [...pile.children].forEach((c, i) => c.style.setProperty('--i', i));
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { pile.classList.add('in'); o.disconnect(); } }), {threshold: .15}).observe(pile);
  }

  /* ---- Worth the hype: arrows rotate the line-up (FLIP animation) ---- */
  const track = document.querySelector('[data-rail-track]');
  document.querySelectorAll('[data-rail]').forEach(btn => btn.addEventListener('click', () => {
    if (!track || track.dataset.busy) return;
    const dir = +btn.dataset.rail, cards = [...track.children];
    const first = new Map(cards.map(c => [c, c.getBoundingClientRect()]));
    const moved = dir > 0 ? cards[0] : cards[cards.length - 1];
    dir > 0 ? track.appendChild(moved) : track.prepend(moved);
    if (reduce) return;
    track.dataset.busy = 1;
    const anims = [...track.children].map((c, i) => {
      if (c === moved) return c.animate([{opacity: 0, transform: `translateY(30px) scale(.9) rotate(${dir * 6}deg)`}, {opacity: 1, transform: 'none'}],
        {duration: 600, delay: 120, easing: 'cubic-bezier(.22,1.2,.36,1)', fill: 'backwards'});
      const a = first.get(c), b = c.getBoundingClientRect();
      return c.animate([{transform: `translate(${a.left - b.left}px,${a.top - b.top}px)`}, {transform: 'none'}],
        {duration: 520, delay: i * 30, easing: 'cubic-bezier(.22,1,.36,1)'});
    });
    Promise.all(anims.map(a => a.finished)).then(() => delete track.dataset.busy);
  }));

  /* ---- The Pencil: flavour slider (slide 1 Strawberry, slide 2 Watermelon Shimmer) ---- */
  const sec = document.getElementById('the-pencil');
  const S = k => sec.querySelector(`[data-s="${k}"]`);
  const KEYS = ['kicker', 'name', 'sub', 'count', 'pname', 'rkicker', 'body', 'flavour', 'finish', 'btn'];
  const SLIDES = [
    Object.fromEntries(KEYS.map(k => [k, S(k).textContent])),
    {kicker: 'New this season', name: 'Watermelon', sub: 'Shimmer · lip gloss pencil', count: '2 / 4', pname: 'Watermelon',
     rkicker: 'Sweet, juicy, a little sparkly',
     body: 'Same pencil, new flavour: a juicy watermelon lip gloss with a soft shimmer. Made with over 70% organic ingredients, coconut and castor oils, a touch of vitamin E and a hint of stevia. Swipe it on in class, then tuck it in the Charm.',
     flavour: 'Watermelon', finish: 'Soft shimmer', btn: 'Add to bag — $10.99'}
  ];
  const cardEl = document.getElementById('card');
  const flyerEl = document.getElementById('flyer');
  const pens = [...cardEl.querySelectorAll('.card-pencil')];
  let slide = 0, busy = false;
  const pose = 'rotate(20deg)';
  function go(dir) {
    if (busy) return; busy = true;
    const from = slide, to = (slide + dir + SLIDES.length) % SLIDES.length;
    const T = reduce ? 0 : 1;
    sec.style.setProperty('--dir', dir);
    sec.classList.add('swapping', 'swap-out');
    if (from === 0) { cardEl.classList.add('show-static'); flyerEl.style.opacity = 0; }
    pens.forEach(p => p.getAnimations().forEach(a => a.cancel()));
    pens[to].style.opacity = 0;
    pens[from].animate([{transform: pose, opacity: 1}, {transform: `translate(${-dir * 150}px,-50px) rotate(${20 - dir * 30}deg)`, opacity: 0}],
      {duration: 360 * T, easing: 'cubic-bezier(.55,0,.75,.3)', fill: 'forwards'});
    setTimeout(() => {
      KEYS.forEach(k => { S(k).textContent = SLIDES[to][k]; });
      sec.classList.toggle('theme-water', to === 1);
      sec.classList.remove('swap-out');
      pens[to].style.opacity = '';
      pens[to].animate([{transform: `translate(${dir * 170}px,70px) rotate(${20 + dir * 40}deg)`, opacity: 0}, {transform: pose, opacity: 1}],
        {duration: 700 * T, easing: 'cubic-bezier(.22,1.25,.36,1)', fill: 'forwards'}).finished.then(() => {
        if (T) { cardEl.classList.remove('landed'); void cardEl.offsetWidth; cardEl.classList.add('landed'); }
        if (to === 0) { cardEl.classList.remove('show-static'); pens[0].getAnimations().forEach(a => a.cancel()); flyerEl.style.opacity = ''; }
        busy = false;
        setTimeout(() => sec.classList.remove('swapping'), 700);
      });
    }, 300 * T);
    slide = to;
  }
  sec.querySelectorAll('[data-slide]').forEach(b => b.addEventListener('click', () => go(+b.dataset.slide)));
  let sx = null;
  const stageEl = document.getElementById('stage');
  stageEl.addEventListener('pointerdown', e => { sx = e.clientX; });
  stageEl.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) go(e.clientX < sx ? 1 : -1); sx = null; });

  /* =====================================================================
     Pencil fly: the pencil leaves the girl's hand in the hero photo and
     lands in the product card of "The Pencil" section as you scroll.
     ===================================================================== */
  const heroImg = document.getElementById('heroImg');
  if (!heroImg) return;
  if (reduce) { heroImg.src = 'assets/img/hero_static.jpg'; return; }

  const PHOTO = {w: 800, h: 1000};                            // hero photo natural size
  const HAND  = {e: [224, 540], t: [323.5, 727]};             // eraser / tip of the pencil in her hand (photo px)
  const FING  = {x: 170, y: 590, w: 140, h: 180};             // fingers layer crop (photo px)
  const PEN   = {w: 245, h: 885, e: [166.1, 7.4], t: [60.2, 881.7]}; // pencil.png axis end-points
  const BW = 124, BH = 448;                                   // flyer box = card pencil box in Figma
  const CARD  = {w: 360, h: 520, cx: 180, cy: 259.5, rot: 20}; // card pencil pose inside the 360x520 card

  const flyer = document.getElementById('flyer');
  const fingers = document.getElementById('fingers');
  const card = document.getElementById('card');
  const burst = document.getElementById('burst');

  for (let i = 0; i < 10; i++) {                              // sparkle burst for the landing
    const s = document.createElement('i'), a = i / 10 * Math.PI * 2, d = 110 + (i % 3) * 40;
    s.style.setProperty('--x', Math.cos(a) * d + 'px'); s.style.setProperty('--y', Math.sin(a) * d + 'px');
    s.style.background = i % 2 ? 'var(--purple)' : 'var(--pink)';
    s.style.animationDelay = (i % 3) * 40 + 'ms';
    burst.appendChild(s);
  }

  const docRect = el => { const r = el.getBoundingClientRect(); return {x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height}; };
  const cover = box => {
    const s = Math.max(box.w / PHOTO.w, box.h / PHOTO.h);
    const ox = box.x + (box.w - PHOTO.w * s) / 2, oy = box.y + (box.h - PHOTO.h * s) / 2;
    return {s, map: (x, y) => [ox + x * s, oy + y * s]};
  };

  const k0 = BW / PEN.w;
  const le = [PEN.e[0] * k0 - BW / 2, PEN.e[1] * k0 - BH / 2];
  const lt = [PEN.t[0] * k0 - BW / 2, PEN.t[1] * k0 - BH / 2];
  const lv = [lt[0] - le[0], lt[1] - le[1]];

  function poseFrom(E, T) {                                   // pose that puts the flyer's eraser on E and tip on T
    const V = [T[0] - E[0], T[1] - E[1]];
    const k = Math.hypot(...V) / Math.hypot(...lv);
    const r = Math.atan2(V[1], V[0]) - Math.atan2(lv[1], lv[0]);
    const c = Math.cos(r) * k, s = Math.sin(r) * k;
    return {x: E[0] - (c * le[0] - s * le[1]), y: E[1] - (s * le[0] + c * le[1]), r: r * 180 / Math.PI, k};
  }

  let G = null;
  function measure() {
    const cv = cover(docRect(document.getElementById('heroVisual')));
    const E = cv.map(...HAND.e), T = cv.map(...HAND.t);
    const hand = poseFrom(E, T);
    const len = Math.hypot(T[0] - E[0], T[1] - E[1]);
    const ux = (E[0] - T[0]) / len, uy = (E[1] - T[1]) / len;
    const pulled = {x: hand.x + ux * len * .62, y: hand.y + uy * len * .62, r: hand.r - 6, k: hand.k * 1.12};
    const cr = docRect(card);
    const ks = cr.w / CARD.w;
    const land = {x: cr.x + CARD.cx * ks, y: cr.y + CARD.cy * ks, r: CARD.rot, k: ks};
    const [fx, fy] = cv.map(FING.x, FING.y);
    Object.assign(fingers.style, {transform: `translate(${fx}px,${fy}px)`, width: FING.w * cv.s + 'px', height: FING.h * cv.s + 'px'});
    const maxScroll = root.scrollHeight - innerHeight;
    const start = Math.max(0, docRect(document.getElementById('heroVisual')).y - 140); // start once the hero is in view
    const end = Math.max(start + 1, Math.min(maxScroll, cr.y + cr.h / 2 - innerHeight / 2));
    G = {hand, pulled, land, start, end};
  }

  const clamp = v => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function poseAt(p) {
    const {hand, pulled, land} = G, A = .16;
    if (p <= A) {                                             // 1) slide out of her hand
      const t = easeOut(p / A);
      return {x: lerp(hand.x, pulled.x, t), y: lerp(hand.y, pulled.y, t), r: lerp(hand.r, pulled.r, t), k: lerp(hand.k, pulled.k, t), lift: t * .35};
    }
    const t = easeInOut((p - A) / (1 - A));                   // 2) arc down into the card with one playful spin
    const cx = Math.max(pulled.x, land.x) + Math.min(260, innerWidth * .18), cy = lerp(pulled.y, land.y, .45);
    const x = (1 - t) * (1 - t) * pulled.x + 2 * (1 - t) * t * cx + t * t * land.x;
    const y = (1 - t) * (1 - t) * pulled.y + 2 * (1 - t) * t * cy + t * t * land.y;
    return {x, y, r: lerp(pulled.r, land.r + 360, t), k: lerp(pulled.k, land.k, t), lift: .35 + Math.sin(t * Math.PI) * .65 - t * .35};
  }

  let cur = 0, landed = false;
  function render(p) {
    const q = poseAt(p);
    flyer.style.transform = `translate(${q.x - BW / 2}px,${q.y - BH / 2}px) rotate(${q.r}deg) scale(${q.k})`;
    const l = Math.max(0, q.lift);
    flyer.style.filter = `drop-shadow(${3 + l * 10}px ${4 + l * 26}px ${4 + l * 18}px rgba(23,0,56,${.32 - l * .1}))`;
    if (p > .985 && !landed) { landed = true; card.classList.remove('landed'); void card.offsetWidth; card.classList.add('landed'); }
    if (p < .9) landed = false;
  }

  const progress = () => clamp((scrollY - G.start) / (G.end - G.start));
  function tick() {
    const target = progress();
    cur += (target - cur) * .12;
    if (Math.abs(target - cur) < .0005) cur = target;
    render(cur);
    requestAnimationFrame(tick);
  }

  function start() { measure(); cur = progress(); render(cur); requestAnimationFrame(tick); }
  new ResizeObserver(() => G && measure()).observe(document.body);
  addEventListener('resize', () => G && measure());
  if (document.fonts) document.fonts.ready.then(() => G && measure());
  heroImg.complete ? start() : heroImg.addEventListener('load', start, {once: true});
})();
