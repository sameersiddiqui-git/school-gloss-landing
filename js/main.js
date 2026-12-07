/* School Gloss landing — interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---- scale factor for the fixed 1440 compositions (hero, pencil detail, review) ---- */
  const setK = () => root.style.setProperty('--k', Math.min(1, root.clientWidth / 1440).toFixed(4));
  setK();
  addEventListener('resize', setK);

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
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    bagCount.textContent = +bagCount.textContent + 1;
    bag.animate([{transform: 'scale(1)'}, {transform: 'scale(1.12)'}, {transform: 'scale(1)'}], {duration: 380, easing: 'cubic-bezier(.22,1,.36,1)'});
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
