/* Modern Ink Tattoos — sample redesign by STOHRX */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- fit the wordmark to the width ---------- */
  function fitAll() {
    $$('[data-fit]').forEach((el) => {
      const box = el.parentElement;
      const cs = getComputedStyle(box);
      const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      el.style.fontSize = '100px';
      const stacked = el.closest('.hero__name') && matchMedia('(max-width: 720px)').matches;
      const w = stacked ? el.firstElementChild.offsetWidth * 1.03 : el.offsetWidth;
      const scale = parseFloat(el.dataset.fitScale || '1');
      if (w > 0) el.style.fontSize = (100 * avail * 0.985 / w) * scale + 'px';
    });
  }
  fitAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  let rz; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(fitAll); });

  /* ---------- the frame inside the name: a new piece every few seconds ---------- */
  const slot = document.getElementById('slot');
  const SLOT = ['ice_liao_005', 'zamartattoos_005', 'mtio_tattoo_011', 'miacustomink_003', 'ice_liao_028', 'crickink_002', 'cieltattoos_034', 'zamartattoos_001'];
  function startSlot() {
    const imgs = [slot.querySelector('img')];
    SLOT.slice(1).forEach((n) => { const im = new Image(); im.decoding = 'async'; im.src = `img/sm/${n}.webp`; im.alt = ''; im.width = 480; im.height = 600; slot.appendChild(im); imgs.push(im); });
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      const next = (k + 1) % imgs.length;
      if (!imgs[next].complete) return;
      imgs[k].classList.remove('is-on');
      k = next;
      imgs[k].classList.add('is-on');
    }, 2200);
  }
  if (slot && !reduce) {
    if (document.readyState === 'complete') setTimeout(startSlot, 600);
    else addEventListener('load', () => setTimeout(startSlot, 600), { once: true });
  }

  /* ---------- the reel plays only while it is on screen, never on Save-Data ---------- */
  const reelVideo = $('.hero__video');
  const saveData = navigator.connection && navigator.connection.saveData;
  if (reelVideo && !reduce && !saveData && 'IntersectionObserver' in window) {
    const watch = () => new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { const p = reelVideo.play(); if (p) p.catch(() => {}); } else reelVideo.pause();
    }), { threshold: 0.1 }).observe(reelVideo);
    if (document.readyState === 'complete') setTimeout(watch, 300);
    else addEventListener('load', () => setTimeout(watch, 300), { once: true });
  }

  /* ---------- phone menu ---------- */
  const menuBtn = $('#menu-btn');
  const sheet = $('#sheet');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) {
      sheet.hidden = false;
      if (!reduce && sheet.animate) {
        sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
        $$('a', sheet).forEach((a, i) => a.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
          { duration: 420, delay: 40 + i * 35, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'backwards' }));
      }
      $('a', sheet).focus({ preventScroll: true });
    } else {
      sheet.hidden = true;
    }
  }
  menuBtn.addEventListener('click', () => setMenu(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); menuBtn.focus(); } });
  matchMedia('(max-width: 720px)').addEventListener?.('change', (m) => { if (!m.matches && !sheet.hidden) setMenu(false); });

  /* ---------- hero entrance ---------- */
  const hero = $('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));

  /* ---------- scroll: heavy wordmark, drifting reel, sticky bar ---------- */
  const heroName = $('.hero__name .fit');
  const footName = $('.foot__mark .fit');
  const reelVid = $('.hero__video');
  const reel = $('.hero__film');
  const bar = $('#bar');
  const foot = $('.foot');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    bar.classList.toggle('is-on', y > hero.offsetHeight * 0.85);
    if (reduce) return;
    const p = Math.min(1, Math.max(0, y / (hero.offsetHeight || vh)));
    heroName.style.transform = `translateY(${p * 14}%) scale(${1 - p * 0.07})`;
    const r = reel.getBoundingClientRect();
    const rp = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    reelVid.style.transform = `scale(${1.14 - rp * 0.12}) translateY(${rp * 6}%)`;
    const f = foot.getBoundingClientRect();
    const fp = Math.min(1, Math.max(0, (vh - f.top) / vh));
    footName.style.transform = `translateY(${(1 - fp) * 18}%) scale(${0.94 + fp * 0.06})`;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* section highlight in the bar */
  const barLinks = $$('.bar__links a');
  const spy = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      barLinks.forEach((a) => a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['artists', 'work', 'services', 'faq', 'visit'].forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
  $$('.reveal, .years').forEach((el) => io.observe(el));

  /* ---------- artists: the live thing ---------- */
  const STYLE = { realism: 'Realism', bng: 'Black and grey', fine: 'Fine line', illus: 'Illustrative', pets: 'Pet portraits', colour: 'Colour' };
  const ARTISTS = [
    { name: 'Ice Liao', page: 'ice_liao', styles: ['realism', 'bng', 'pets'], work: [
      ['ice_liao_005', 'Owl', ['realism', 'bng']], ['ice_liao_028', 'Pet portrait', ['pets', 'realism']],
      ['ice_liao_022', 'Lion', ['realism', 'bng']], ['ice_liao_014', 'Husky', ['pets', 'bng']], ['ice_liao_055', 'Skull', ['bng']] ] },
    { name: 'Mia', page: 'miacustomink', styles: ['fine', 'illus', 'bng'], work: [
      ['miacustomink_002', 'Butterfly and blossom', ['fine']], ['miacustomink_003', 'Plague doctor', ['illus', 'bng']],
      ['miacustomink_037', 'Floral spine piece', ['fine']], ['miacustomink_013', 'Floral sleeve', ['fine', 'bng']] ] },
    { name: 'Zamar', page: 'zamartattoos', styles: ['realism', 'bng'], work: [
      ['zamartattoos_005', 'Tiger', ['realism', 'bng']], ['zamartattoos_001', 'Oni mask', ['bng']],
      ['zamartattoos_008', 'Clock sleeve', ['realism']], ['zamartattoos_013', 'Three monkeys', ['bng']] ] },
    { name: 'M. Tio', page: 'mtio_tattoo', styles: ['fine', 'realism', 'illus'], work: [
      ['mtio_tattoo_011', 'Broken statue', ['realism']], ['mtio_tattoo_004', 'Eyes', ['fine', 'realism']],
      ['mtio_tattoo_008', 'Tall ship', ['illus']], ['mtio_tattoo_001', 'Elephant', ['realism', 'bng']] ] },
    { name: 'Ciel', page: 'cieltattoos', styles: ['realism', 'colour', 'bng'], work: [
      ['cieltattoos_034', 'Crane and red sun', ['colour']], ['cieltattoos_005', 'Skull and rose', ['realism', 'bng']],
      ['cieltattoos_004', 'Lion', ['realism']], ['cieltattoos_012', 'Winter tree', ['colour']] ] },
    { name: 'C. Rick', page: 'crickink', styles: ['bng', 'illus'], work: [
      ['crickink_002', 'Praying Mary', ['bng']], ['crickink_007', 'Stag beetle', ['illus']], ['crickink_009', 'Anubis', ['illus', 'bng']] ] },
    { name: 'Tania Scott', page: 'taniascotttattoo', styles: ['fine', 'illus'], work: [
      ['taniascotttattoo_003', 'Hibiscus', ['fine']], ['taniascotttattoo_005', 'Dragon and blossom', ['illus']], ['taniascotttattoo_001', 'Sun and moon', ['illus']] ] },
    { name: 'Shawn', page: 'inkedbyshawn', styles: ['fine'], work: [
      ['inkedbyshawn_013', 'Vegvisir', ['fine']], ['inkedbyshawn_007', 'Butterfly', ['fine']] ] },
  ];
  const list = $('#names');
  const frame = $('#preview-frame');
  const cap = $('#preview-cap');
  const bookBtn = $('#preview-book');
  let style = 'all';
  let active = 0;

  function pieceFor(a) {
    return a.work.find((w) => style === 'all' || w[2].includes(style)) || a.work[0];
  }
  function styleText(a) { return a.styles.map((s) => STYLE[s]).join(', '); }

  list.innerHTML = ARTISTS.map((a, i) => {
    const p = pieceFor(a);
    return `<li class="name" data-i="${i}">
      <div class="name__pic"><img src="img/sm/${p[0]}.webp" srcset="img/sm/${p[0]}.webp 480w, img/${p[0]}.webp 960w" sizes="76vw" width="960" height="1200" loading="lazy" decoding="async" alt="${p[1]} by ${a.name}"></div>
      <button type="button" aria-describedby="st-${i}"><span>${a.name}</span><span class="styles" id="st-${i}">${styleText(a)}</span><span class="num">${a.work.length} pieces</span></button>
      <a class="name__book" href="#book" data-artist="${a.name}" hidden>Book with ${a.name} →</a>
    </li>`;
  }).join('');
  const items = $$('.name', list);
  const phone = matchMedia('(max-width: 720px)');
  function syncPhone() { items.forEach((li) => { $('.name__book', li).hidden = !phone.matches; }); }
  syncPhone(); phone.addEventListener?.('change', syncPhone);

  let cycle = 0, cycleTimer = 0, hoverFrame = false;
  function piecesFor(a) {
    const m = a.work.filter((w) => style === 'all' || w[2].includes(style));
    return m.length ? m : a.work;
  }
  function startCycle() {
    clearInterval(cycleTimer);
    if (reduce || phone.matches) return;
    cycleTimer = setInterval(() => {
      if (document.hidden || hoverFrame) return;
      const r = frame.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const list2 = piecesFor(ARTISTS[active]);
      if (list2.length < 2) return;
      cycle = (cycle + 1) % list2.length;
      paint(ARTISTS[active], list2[cycle]);
    }, 2600);
  }
  frame.addEventListener('pointerenter', () => { hoverFrame = true; });
  frame.addEventListener('pointerleave', () => { hoverFrame = false; });
  function show(i, force) {
    if (i === active && !force) return;
    active = i;
    cycle = 0;
    const a = ARTISTS[i];
    items.forEach((li, j) => li.classList.toggle('is-active', j === i));
    paint(a, pieceFor(a));
    startCycle();
  }
  function paint(a, p) {
    const old = $('img', frame);
    const img = new Image();
    img.width = 960; img.height = 1200; img.src = `img/${p[0]}.webp`; img.alt = `${p[1]} by ${a.name}`;
    img.style.opacity = '0';
    frame.appendChild(img);
    const swap = () => {
      requestAnimationFrame(() => { img.style.opacity = '1'; });
      if (old) { old.classList.add('is-leaving'); setTimeout(() => old.remove(), 450); }
    };
    img.decode ? img.decode().then(swap, swap) : (img.onload = swap);
    const label = p[2].includes(style) ? STYLE[style].toLowerCase() : p[2].map((s) => STYLE[s].toLowerCase()).join(' and ');
    cap.textContent = `${p[1]}, ${label} by ${a.name}`;
    bookBtn.textContent = `Book with ${a.name}`;
    bookBtn.dataset.artist = a.name;
    $$('img', frame).slice(0, -2).forEach((im) => im.remove());
  }
  items.forEach((li, i) => {
    const b = $('button', li);
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(i); });
    b.addEventListener('focus', () => show(i));
    b.addEventListener('click', () => show(i, true));
  });

  function setStyle(s) {
    style = s;
    $$('.chip').forEach((c) => { const on = c.dataset.style === s; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
    let first = -1;
    items.forEach((li, i) => {
      const a = ARTISTS[i];
      const match = s === 'all' || a.styles.includes(s);
      li.classList.toggle('is-out', !match);
      li.classList.toggle('is-match', match && s !== 'all');
      if (match && first < 0) first = i;
      const p = pieceFor(a);
      const im = $('.name__pic img', li);
      if (!im.src.endsWith(p[0] + '.webp')) { im.srcset = `img/sm/${p[0]}.webp 480w, img/${p[0]}.webp 960w`; im.src = `img/sm/${p[0]}.webp`; im.alt = `${p[1]} by ${a.name}`; }
    });
    if (phone.matches) list.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
    const keep = s === 'all' || ARTISTS[active].styles.includes(s);
    show(keep ? active : first, true);
  }
  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    setStyle(c.dataset.style);
    if (phone.matches) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }));
  show(0, true);

  /* ---------- recent work: 24 more behind a button ---------- */
  const more = $('#more-work');
  const moreBtn = $('#more-btn');
  more.hidden = true;
  moreBtn.setAttribute('aria-expanded', 'false');
  moreBtn.addEventListener('click', () => {
    more.hidden = false;
    moreBtn.closest('.work__more').hidden = true;
    $$('.reveal', more).forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
    const first = $('.w__link', more);
    if (first) first.focus({ preventScroll: true });
  });

  /* ---------- the viewer: tap a piece, swipe or use the arrow keys ---------- */
  const tiles = $$('.w');
  const lb = $('#lb');
  const lbImg = $('#lb-img');
  const lbTitle = $('#lb-title');
  const lbBy = $('#lb-by');
  const lbBook = $('#lb-book');
  let at = 0;
  function fill(i) {
    at = (i + tiles.length) % tiles.length;
    const t = tiles[at];
    const link = $('.w__link', t);
    const thumb = $('img', t);
    lbImg.src = thumb.currentSrc || thumb.src;
    lbImg.alt = thumb.alt;
    const full = new Image();
    full.src = link.getAttribute('href');
    const want = at;
    full.decode ? full.decode().then(() => { if (at === want) lbImg.src = full.src; }, () => {}) : (full.onload = () => { if (at === want) lbImg.src = full.src; });
    lbTitle.textContent = t.dataset.title;
    const artist = t.dataset.artist;
    lbBy.textContent = `${t.dataset.style}${artist ? ' by ' + artist : ''}`;
    lbBook.textContent = artist ? `Book with ${artist}` : 'Book a consult';
    lbBook.dataset.artist = artist || 'Whoever suits it best';
  }
  function shown(img) {
    const r = img.getBoundingClientRect();
    const nw = img.naturalWidth || 4, nh = img.naturalHeight || 5;
    const k = Math.min(r.width / nw, r.height / nh);
    const w = nw * k, h = nh * k;
    return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
  }
  function openLb(i) {
    const from = $('img', tiles[i]);
    fill(i);
    document.documentElement.style.overflow = 'hidden';
    lb.showModal();
    if (reduce || !lbImg.animate) return;
    const r0 = from.getBoundingClientRect();
    requestAnimationFrame(() => {
      const r1 = shown(lbImg);
      if (!r1.width) return;
      const k = r0.height / r1.height;
      const dx = (r0.left + r0.width / 2) - (r1.left + r1.width / 2);
      const dy = (r0.top + r0.height / 2) - (r1.top + r1.height / 2);
      lbImg.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.7,.1,1)' });
      $('.lb__bar', lb).animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'backwards' });
      lb.animate([{ backgroundColor: 'rgba(11,11,10,0)' }, { backgroundColor: 'rgba(11,11,10,1)' }], { duration: 300, easing: 'ease-out' });
    });
  }
  function closeLb() {
    if (!lb.open) return;
    const t = tiles[at];
    const to = $('img', t).getBoundingClientRect();
    const visible = to.bottom > 0 && to.top < innerHeight && to.width > 0;
    const done = () => { lb.close(); document.documentElement.style.overflow = ''; };
    if (reduce || !lbImg.animate || !visible) { done(); return; }
    const r1 = shown(lbImg);
    const k = to.height / r1.height;
    const dx = (to.left + to.width / 2) - (r1.left + r1.width / 2);
    const dy = (to.top + to.height / 2) - (r1.top + r1.height / 2);
    $('.lb__bar', lb).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    lb.animate([{ backgroundColor: 'rgba(11,11,10,1)' }, { backgroundColor: 'rgba(11,11,10,0)' }], { duration: 380, fill: 'forwards' });
    const an = lbImg.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { duration: 400, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    an.onfinish = () => { done(); lb.getAnimations().forEach((a) => a.cancel()); $('.lb__bar', lb).getAnimations().forEach((a) => a.cancel()); an.cancel(); };
  }
  function step(dir) {
    fill(at + dir);
    if (!reduce && lbImg.animate) lbImg.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.7,.1,1)' });
  }
  tiles.forEach((t, i) => {
    $('.w__link', t).addEventListener('click', (e) => { e.preventDefault(); openLb(i); });
  });
  $$('.lb__btn[data-dir]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.dir)));
  $('#lb-close').addEventListener('click', closeLb);
  lb.addEventListener('cancel', (e) => { e.preventDefault(); closeLb(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  lbBook.addEventListener('click', () => { lb.close(); document.documentElement.style.overflow = ''; });
  const stage = $('#lb-stage');
  let sx = null, sy = 0;
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      const r = shown(lbImg);
      const inside = e.clientX >= r.left && e.clientX <= r.left + r.width && e.clientY >= r.top && e.clientY <= r.top + r.height;
      if (!inside) closeLb();
    }
  });

  /* ---------- services poster: one open at a time ---------- */
  const svcs = $$('.svc');
  function animatePanel(panel, open) {
    if (reduce || !panel.animate) { panel.hidden = !open; return; }
    if (open) {
      panel.hidden = false;
      const h = panel.scrollHeight;
      panel.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.1,1)' });
    } else {
      const h = panel.scrollHeight;
      const an = panel.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' });
      an.onfinish = () => { panel.hidden = true; };
    }
  }
  svcs.forEach((svc) => {
    const btn = $('button', svc);
    const panel = $('.svc__panel', svc);
    btn.addEventListener('click', () => {
      const opening = !svc.classList.contains('is-open');
      svcs.forEach((o) => {
        if (o !== svc && o.classList.contains('is-open')) {
          o.classList.remove('is-open'); $('button', o).setAttribute('aria-expanded', 'false'); animatePanel($('.svc__panel', o), false);
        }
      });
      svc.classList.toggle('is-open', opening);
      btn.setAttribute('aria-expanded', String(opening));
      animatePanel(panel, opening);
    });
  });

  /* ---------- proof: one name lit at a time ---------- */
  const faces = $$('#faces span');
  let fi = 0;
  if (faces.length) {
    faces[0].classList.add('is-lit');
    if (!reduce) setInterval(() => { faces[fi].classList.remove('is-lit'); fi = (fi + 1) % faces.length; faces[fi].classList.add('is-lit'); }, 2000);
  }

  /* ---------- booking: prefill and compose the email ---------- */
  const form = $('#form');
  const fArtist = $('#f-artist');
  const fService = $('#f-service');
  document.addEventListener('click', (e) => {
    const t = e.target.closest('a[href="#book"]');
    if (!t) return;
    if (t.dataset.artist) fArtist.value = t.dataset.artist;
    if (t.dataset.service) fService.value = t.dataset.service;
    if (t.dataset.artist || t.dataset.service) {
      form.classList.remove('is-flash'); void form.offsetWidth; form.classList.add('is-flash');
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = Object.fromEntries(new FormData(form));
    const subject = `${d.service} inquiry from ${d.name}`;
    const body = [
      `Name: ${d.name}`, `Email: ${d.email}`, `Looking for: ${d.service}`, `Artist: ${d.artist}`,
      `Placement: ${d.placement || 'Not sure yet'}`, `Size: ${d.size}`, '', 'Idea:', d.idea || '(I will describe it at the consult)', '',
      'Reference photos attached.',
    ].join('\n');
    location.href = `mailto:info@moderninktattoos.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
