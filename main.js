(() => {
  // Мобильная версия (макет 375 px) — для экранов уже 768 px, иначе десктоп (1920 px)
  const mq = window.matchMedia('(max-width: 767px)');
  const MOB = mq.matches;
  const W = MOB ? 375 : 1920, H = MOB ? 5958 : 8272;
  const A = MOB ? 0.45 : 1;          // амплитуда движений в px макета (мобильный макет в 5 раз меньше)
  const root = document.documentElement;
  const page = document.getElementById('page');
  const scaler = document.getElementById('scaler');
  page.appendChild(document.getElementById(MOB ? 'tpl-m' : 'tpl-d').content.cloneNode(true));
  page.classList.toggle('m', MOB);
  page.style.width = W + 'px'; page.style.height = H + 'px';
  // при переходе через границу (поворот планшета, изменение окна) — перезагрузить нужную версию
  mq.addEventListener ? mq.addEventListener('change', () => location.reload()) : mq.addListener(() => location.reload());
  let s = 1;

  /* ---------- масштаб макета 1920 под окно ---------- */
  function fit() {
    s = window.innerWidth / W;
    page.style.transform = `scale(${s})`;
    scaler.style.height = H * s + 'px';
  }
  fit();
  window.addEventListener('resize', () => { fit(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- навигация и мелкая интерактивность ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    e.preventDefault();
    if (id.length < 2) return;
    const t = document.querySelector(id);
    if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
  }));
  document.querySelectorAll('.wave').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.wave').forEach(x => x.classList.toggle('active', x === b));
  }));
  // Наборы на телефоне: нажатая кнопка загорается, большая коробка плавно, но быстро сменяется
  const setBtns = [...document.querySelectorAll('#boxes [data-set]')];
  const bigs = [...document.querySelectorAll('#gc-main .m-big')];
  let curSet = 0;
  function showSet(i) {
    if (i === curSet || !bigs[i]) return;
    const old = bigs[curSet], nw = bigs[i];
    curSet = i;
    setBtns.forEach((b, k) => { b.classList.toggle('m-set-on', k === i); b.setAttribute('aria-pressed', k === i); });
    bigs.forEach(b => b.classList.toggle('on', b === nw));
    if (!window.gsap || root.classList.contains('no-anim')) return;
    gsap.killTweensOf(bigs);
    bigs.forEach(b => { if (b !== old && b !== nw) gsap.set(b, { opacity: 0 }); });
    gsap.fromTo(old, { opacity: 1 }, { opacity: 0, scale: 0.94, y: 8, filter: 'blur(6px)', duration: 0.28, ease: 'power2.in' });
    gsap.fromTo(nw, { opacity: 0, scale: 1.06, y: -6, filter: 'blur(6px)' },
      { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', duration: 0.42, ease: 'power3.out', delay: 0.1, clearProps: 'filter' });
    gsap.fromTo('#gc-glow', { scale: 0.92, opacity: 0.55 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
  }
  setBtns.forEach(b => b.addEventListener('click', () => showSet(+b.dataset.set)));

  // FAQ на телефоне: вопрос раскрывается по нажатию, остальные закрываются
  if (MOB) document.querySelectorAll('.faq-item').forEach(it => it.addEventListener('click', () => {
    const open = !it.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(x => x.classList.toggle('open', x === it && open));
  }));

  /* ---------- Блок 5: карусель подарочных наборов ---------- */
  // места из макета (центр места, масштаб, прозрачность, размытие, слой)
  const SLOT = {
    // Figma 482:5 / Component 3 (22.12): центр 1387×847 в масштабе 1, боковые — 891.65 px шириной
    L: { cx: 563.6, cy: 601.2, s: 0.6444, o: 0.7, b: 10, z: 1, glow: 0 },
    C: { cx: 902.8, cy: 522.3, s: 1, o: 1, b: 0, z: 4, glow: 1 },
    R: { cx: 1363.8, cy: 596.2, s: 0.6444, o: 0.7, b: 10, z: 1, glow: 0 },
    B: { cx: 902.8, cy: 580, s: 0.42, o: 0, b: 16, z: 0, glow: 0 }   // скрытое место позади центра
  };
  const ORDER = ['C', 'R', 'B', 'L'];
  const gifts = [...document.querySelectorAll('#gc .gift')];
  let cur = 1;                       // по центру «для папы», как в макете
  const slotOf = i => SLOT[ORDER[(i - cur + gifts.length) % gifts.length]];
  const giftState = (el, sl) => ({
    x: sl.cx - el.offsetWidth / 2, y: sl.cy - el.offsetHeight / 2, scale: sl.s, opacity: sl.o,
    filter: `blur(${sl.b}px) brightness(${1 + sl.glow * 0.06}) drop-shadow(0px 0px ${4 + sl.glow * 30}px rgba(255,236,170,${sl.glow * 0.8}))`
  });
  function placeGifts() {
    gifts.forEach((el, i) => {
      const sl = slotOf(i), st = giftState(el, sl);
      el.style.zIndex = sl.z;
      el.style.cursor = sl === SLOT.L || sl === SLOT.R ? 'pointer' : '';
      el.style.pointerEvents = sl.o ? 'auto' : 'none';
      if (window.gsap) gsap.set(el, st);
      else Object.assign(el.style, { transform: `translate(${st.x}px,${st.y}px) scale(${st.scale})`, opacity: st.opacity, filter: st.filter });
    });
    const glow = document.getElementById('gc-glow'); if (glow && !MOB) glow.style.zIndex = 2;
  }
  placeGifts();

  // центральный подарок слегка левитирует и покачивается вправо-влево
  function swayOn(el) {
    const inn = el.firstElementChild;
    gsap.killTweensOf(inn);
    const k = MOB ? 0.4 : 1;
    gsap.to(inn, { keyframes: { x: [0, 12 * k, 0, -12 * k, 0], rotation: [0, 1.6, 0, -1.6, 0], easeEach: 'sine.inOut' }, duration: 5.2, ease: 'none', repeat: -1 });
    gsap.to(inn, { y: -14 * k, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
  function swayOff(el) {
    const inn = el.firstElementChild;
    gsap.killTweensOf(inn);
    gsap.to(inn, { x: 0, y: 0, rotation: 0, duration: 0.6, ease: 'power2.out' });
  }
  let gcBusy = false;
  function go(dir) {
    if (gcBusy || !gifts.length) return;
    const prev = gifts[cur];
    cur = (cur + dir + gifts.length) % gifts.length;
    if (!window.gsap || root.classList.contains('no-anim')) { placeGifts(); return; }
    gcBusy = true;
    swayOff(prev);
    gifts.forEach((el, i) => {
      const sl = slotOf(i), st = giftState(el, sl);
      el.style.cursor = sl === SLOT.L || sl === SLOT.R ? 'pointer' : '';
      el.style.pointerEvents = sl.o ? 'auto' : 'none';
      if (sl === SLOT.C) el.style.zIndex = 5;                      // новый центр сразу наверх
      else if (el === prev) gsap.delayedCall(0.3, () => { el.style.zIndex = sl.z; });
      else el.style.zIndex = Math.min(el.style.zIndex || 1, 1);
      gsap.to(el, { ...st, duration: 0.85, ease: 'power3.inOut', overwrite: 'auto',
        onComplete: sl === SLOT.C ? () => { el.style.zIndex = sl.z; gcBusy = false; swayOn(el); } : null });
    });
    // свечение за центром мягко «вспыхивает» при смене набора
    gsap.fromTo('#gc-glow', { scale: 0.92, opacity: 0.55 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
  }
  const prevBtn = document.getElementById('gc-prev'), nextBtn = document.getElementById('gc-next');
  if (prevBtn) prevBtn.addEventListener('click', () => go(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => go(1));
  gifts.forEach((el, i) => el.addEventListener('click', () => {
    const sl = slotOf(i); if (sl === SLOT.R) go(1); else if (sl === SLOT.L) go(-1);
  }));
  // свайп на телефоне
  const s5el = document.getElementById('boxes');
  if (s5el) {
    let tx = null;
    s5el.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    s5el.addEventListener('touchend', e => {
      if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- запуск после загрузки шрифтов и картинок первого экрана ---------- */
  const heroImgs = [...document.querySelectorAll('#hero img')].map(img =>
    img.complete ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; }));
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([Promise.all([fontsReady, ...heroImgs]), new Promise(r => setTimeout(r, 4000))]).then(start);

  function start() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || !window.ScrollTrigger || reduce) {
      root.classList.add('no-anim');
      root.classList.remove('is-loading');
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    intro();
    sections();
    root.classList.remove('is-loading');
  }

  /* ---------- общие приёмы ---------- */
  // «Рукописное» проявление: шторка-маска с мягким краем слева направо
  function wipe(el, dur, ease = 'power1.inOut') {
    const o = { p: 100 };
    return gsap.to(o, {
      p: 0, duration: dur, ease,
      onUpdate() { const v = o.p + '% 0'; el.style.webkitMaskPosition = v; el.style.maskPosition = v; },
      onComplete() { el.style.webkitMaskImage = 'none'; el.style.maskImage = 'none'; }
    });
  }
  const wipeDur = el => gsap.utils.clamp(0.35, 0.85, el.offsetWidth * (1920 / W) / 800 * (MOB ? 0.35 : 1));

  // Появление в духе референса Squarespace: прозрачность + подъём + расфокус
  const SOFT_FROM = { opacity: 0, y: 28 * (MOB ? 0.6 : 1), filter: MOB ? 'blur(6px)' : 'blur(10px)' };
  const SOFT_TO = { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75, ease: 'power3.out' };

  function headingTl(sec) {
    const tl = gsap.timeline();
    const parts = [...sec.querySelectorAll(':scope > .w')].sort((a, b) => a.offsetLeft - b.offsetLeft);
    parts.forEach((p, i) => tl.add(wipe(p, wipeDur(p)), i ? '-=0.1' : 0));
    const hearts = sec.querySelectorAll('.h-heart');
    if (hearts.length) tl.fromTo(hearts, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.2)', stagger: 0.06 }, '-=0.3');
    return tl;
  }

  // Карточки по референсу Anima: плашка «раскрывается» из расфокуса, затем выпрыгивает 3D-фигурка
  // rise: фигурка выезжает из низа своей плашки (без покачивания)
  function cardsTl(sec, n, rise = false) {
    const tl = gsap.timeline();
    for (let i = 1; i <= n; i++) {
      const t = (i - 1) * 0.12;
      const c = sec.querySelectorAll(`[data-c="${i}"]`);
      const cc = sec.querySelectorAll(`[data-cc="${i}"]`);
      const f = sec.querySelectorAll(`[data-f="${i}"]`);
      tl.fromTo(c, { opacity: 0, scale: 1.06, filter: 'blur(14px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'power3.out', clearProps: 'filter',
          onComplete() { c.forEach(el => el.classList.add('lit-able')); } }, t);
      tl.fromTo(cc, { opacity: 0, y: 20 * A }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.04 }, t + 0.18);
      if (rise) {
        const inner = [...f].map(el => el.firstElementChild);
        tl.fromTo(inner, MOB ? { yPercent: 100, scale: 0.94 } : { yPercent: 105 }, MOB ? { yPercent: 0, scale: 1, duration: 0.7, ease: 'power2.out' } : { yPercent: 0, duration: 0.85, ease: 'power3.out' }, t + (MOB ? 0.16 : 0.22));
      } else {
        tl.fromTo(f, { opacity: 0, scale: 0.6, y: 60 * A, rotation: -7 },
          { opacity: 1, scale: 1, y: 0, rotation: 0, duration: 0.75, ease: 'back.out(1.4)' }, t + 0.25);
      }
      // бирка «для …» прилетает к коробке и покачивается на шнурке
      const tg = sec.querySelectorAll(`[data-t="${i}"]`);
      if (tg.length) tl.fromTo(tg, { opacity: 0, x: -90 * A, rotation: -18 },
        { opacity: 1, x: 0, rotation: 0, duration: 1.1, ease: 'elastic.out(1, 0.55)',
          onComplete() { gsap.to(tg, { rotation: 2.2, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }); } }, t + 0.5);
    }
    return tl;
  }

  function playOnEnter(sec, tl, start = 'top 72%') {
    tl.pause(0);
    ScrollTrigger.create({ trigger: sec, start, once: true, onEnter: () => tl.play() });
  }

  /* ---------- БЛОК 1: интро ---------- */
  // центр клубники (точка, откуда разлетаются сердечки)
  const SX = MOB ? 11.6 + 356.4 / 2 : 871.55 + 878.01 / 2, SY = MOB ? 324.8 + 227.8 / 2 : 277.49 + 561.18 / 2;
  // название акции: место и размер в макете
  const HT = MOB ? { x: 24.5, y: 102, w: 326.1, h: 199.1, vh: 746 } : { x: 222.45, y: 288.43, w: 615.35, h: 375.7, vh: 1080 };

  function intro() {
    const ht = document.getElementById('ht');
    const lines = [...ht.querySelectorAll('.hl')];
    const white = document.querySelector('.intro-white');
    const vh = Math.min(window.innerHeight / s, HT.vh);
    const dx = W / 2 - (HT.x + HT.w / 2);
    const dy = vh / 2 - (HT.y + HT.h / 2);

    gsap.set(white, { opacity: 1 });
    gsap.set(ht, { x: dx, y: dy, scale: MOB ? 0.9 : 1.12, '--tc': '#ff8500' });
    gsap.set('#strawberry', { opacity: 0, scale: 0.82, x: 60 * A, filter: MOB ? 'blur(10px)' : 'blur(18px)' });
    gsap.set('.hero-ui', SOFT_FROM);
    // элементы KV первого экрана появляются вместе с фоном
    const kvHero = gsap.utils.toArray('.kv[data-hero]').map(el => el.firstElementChild);
    gsap.set(kvHero, { opacity: 0, scale: 0.7 });

    // постоянные сердечки стартуют из центра клубники
    const hearts = gsap.utils.toArray('.hero-heart');
    hearts.forEach(h => {
      const cx = h.offsetLeft + h.offsetWidth / 2, cy = h.offsetTop + h.offsetHeight / 2;
      gsap.set(h, { x: SX - cx, y: SY - cy, scale: 0.2, opacity: 0 });
    });

    root.style.overflow = 'hidden';
    const unlock = () => { root.style.overflow = ''; };

    const tl = gsap.timeline({ onComplete: unlock });
    tl.add(wipe(lines[0], 0.5), 0.25)
      .add(wipe(lines[1], 0.45), '-=0.08')
      .add(wipe(lines[2], 0.38), '-=0.06')
      .add(wipe(lines[3], 0.6, 'power2.inOut'), '-=0.04')
      .addLabel('reveal', '+=0.2')
      // фон проявляется, название белеет и встаёт на место
      .to(white, { opacity: 0, duration: 1, ease: 'power2.inOut' }, 'reveal')
      .to(ht, { x: 0, y: 0, scale: 1, '--tc': '#ffffff', duration: 1.1, ease: 'power3.inOut' }, 'reveal')
      // сразу вместе с ним: меню, кнопка, даты
      .to('.hero-ui', { ...SOFT_TO, duration: 0.9, stagger: 0.035 }, 'reveal+=0.25')
      // клубника появляется вместе с основным лайном
      .to('#strawberry', { opacity: 1, scale: 1, x: 0, filter: 'blur(0px)', duration: 1.2, ease: 'power3.out' }, 'reveal+=0.15')
      // сердечки легко разлетаются от клубники
      .add(burst, 'reveal+=0.55')
      .to(hearts, { x: 0, y: 0, scale: 1, opacity: 1, duration: 1.3, ease: 'power3.out', stagger: 0.06 }, 'reveal+=0.55')
      .to(kvHero, { opacity: 1, scale: 1, duration: 1.4, ease: 'power3.out', stagger: 0.15 }, 'reveal+=0.6')
      .add(levitate, 'reveal+=1.9');
  }

  // разлетающиеся сердечки: вылетают из центра клубники и тают
  function burst() {
    const box = document.getElementById('heart-burst');
    const N = 10;
    for (let i = 0; i < N; i++) {
      const el = document.createElement('div');
      el.className = 'burst-heart';
      el.innerHTML = '<img src="assets/hearts.png" alt="">';
      const hw = MOB ? 22 : 44, hh = MOB ? 21 : 42;
      el.style.width = hw + 'px'; el.style.height = hh + 'px';
      el.style.left = SX - hw / 2 + 'px';
      el.style.top = SY - hh / 2 + 'px';
      box.appendChild(el);
      const a = (i / N) * Math.PI * 2 + gsap.utils.random(-0.25, 0.25);
      const r = gsap.utils.random(300, 520) * (MOB ? 0.36 : 1);
      const sc = gsap.utils.random(0.45, 1.05);
      gsap.timeline({ onComplete: () => el.remove() })
        .fromTo(el, { x: 0, y: 0, scale: 0.2, opacity: 0, rotation: gsap.utils.random(-30, 30) },
          { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.75, scale: sc, rotation: gsap.utils.random(-50, 50),
            duration: gsap.utils.random(1.3, 1.8), ease: 'power2.out' })
        .to(el, { opacity: 1, duration: 0.25, ease: 'none' }, 0)
        .to(el, { opacity: 0, duration: 0.7, ease: 'power1.in' }, '-=0.75');
    }
  }

  function levitate() {
    gsap.to('#strawberry .levitate', { y: -16 * A, rotation: 1.2, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.utils.toArray('.hero-heart').forEach((h, i) =>
      gsap.to(h, { y: (i % 2 ? -10 : -14) * A, rotation: i % 2 ? 4 : -4, duration: 2.1 + i * 0.35, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.3 }));
  }

  /* ---------- БЛОКИ 2–8 ---------- */
  function sections() {
    // декоративные сердечки у заголовков: после появления слегка левитируют
    gsap.utils.toArray('.sec:not(#hero) .h-heart').forEach((h, i) =>
      gsap.to(h, { y: (i % 2 ? -8 : -12) * A, duration: 2.2 + (i % 3) * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: (i % 4) * 0.3 }));

    // 2. Условия
    const s2 = document.getElementById('rules');
    const t2 = gsap.timeline().add(headingTl(s2)).add(cardsTl(s2, 3), '-=0.3');
    playOnEnter(s2, t2);

    // 3. Главный приз: плашка поднимается, чемодан разворачивается в 3D на скролле
    const s3 = document.getElementById('main-prize');
    // плашка со свечением и композиция выезжают снизу вместе, привязаны к скроллу
    gsap.timeline({ scrollTrigger: { trigger: s3, start: 'top 92%', end: 'top 12%', scrub: 0.8 } })
      .fromTo(['#prize-panel', '#prize-glows'], { opacity: 0, y: 160 * A, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, ease: 'power2.out', duration: 0.6 }, 0)
      .fromTo('#prize-wrap', { y: 260 * A, scale: 0.88, rotation: 4, opacity: 0, filter: MOB ? 'blur(8px)' : 'blur(14px)' },
        { y: 0, scale: 1, rotation: 0, opacity: 1, filter: 'blur(0px)', ease: 'power2.out', duration: 0.75 }, 0.25);
    const t3 = gsap.timeline()
      .add(headingTl(s3))
      .fromTo(s3.querySelectorAll('.prize-txt'), SOFT_FROM, { ...SOFT_TO, stagger: 0.1 }, '-=0.2');
    playOnEnter(s3, t3, 'top 50%');
    // после появления композиция легко парит, как клубника на первом экране
    gsap.to('#prize-comp', { y: -16 * A, rotation: 1.2, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    // сертификат парит отдельно, со сдвигом по фазе — даёт глубину
    
    // 4. Еженедельные призы
    const s4 = document.getElementById('weekly');
    const t4 = gsap.timeline().add(headingTl(s4)).add(cardsTl(s4, 4, true), '-=0.3')
      .fromTo(s4.querySelectorAll('.footnote'), SOFT_FROM, { ...SOFT_TO, stagger: 0.08 }, '-=0.6');
    if (MOB) t4.timeScale(1.3);   // на телефоне призы вылетают чуть быстрее
    playOnEnter(s4, t4);

    // 5. Собери подарочный набор: наборы выплывают из расфокуса на свои места, центр начинает парить
    const s5 = document.getElementById('boxes');
    if (MOB) {
      // мобильная версия: большой набор выплывает и парит, под ним 4 карточки наборов
      const big = document.getElementById('gc-main');
      const t5m = gsap.timeline().add(headingTl(s5))
        .fromTo('#gc-glow', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, '-=0.4')
        .fromTo(big, { y: 40, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power3.out', clearProps: 'filter' }, '<0.1')
        .add(cardsTl(s5, 4), '-=0.5')
        .fromTo(s5.querySelectorAll('.reveal'), SOFT_FROM, { ...SOFT_TO, stagger: 0.08 }, '-=0.6')
        .add(() => swayOn(big), 1.2);
      t5m.timeScale(1.35);         // на телефоне наборы появляются быстрее
      playOnEnter(s5, t5m);
    }
    placeGifts();
    const t5 = MOB ? gsap.timeline() : gsap.timeline().add(headingTl(s5))
      .fromTo('#gc-glow', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, '-=0.4')
      .from(gifts, { y: '+=90', opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, '<0.1')
      .fromTo(s5.querySelectorAll('.reveal'), SOFT_FROM, { ...SOFT_TO, stagger: 0.08 }, '-=0.6')
      .add(() => swayOn(gifts[cur]));
    playOnEnter(s5, t5);

    // Элементы с других KV: парят и двигаются с параллаксом (передние быстрее, задние медленнее)
    // Положение из макета — точка покоя: элемент стоит ровно там, где в Figma, когда он по центру экрана
    // (элементы первого экрана — при открытии страницы), дальше уезжает быстрее страницы.
    const kvs = gsap.utils.toArray('.kv').map((el, i) => {
      gsap.to(el.firstElementChild, { y: gsap.utils.random(-22, -12), x: gsap.utils.random(-8, 8), rotation: gsap.utils.random(-5, 5),
        duration: gsap.utils.random(2.6, 3.8), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: (i % 4) * 0.4 });
      return { sp: parseFloat(el.dataset.sp) || 0, cy: parseFloat(el.dataset.cy) || 0, hero: el.hasAttribute('data-hero'),
               set: gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3.out' }) };
    });
    const KV_MAX = 260;   // предельный сдвиг, px макета
    function kvParallax() {
      const vh = window.innerHeight / s, top = window.scrollY / s;
      kvs.forEach(k => {
        const rest = Math.max(0, k.cy - vh / 2);
        k.set(gsap.utils.clamp(-KV_MAX, KV_MAX, k.sp * (top - rest)));
      });
    }
    window.addEventListener('scroll', kvParallax, { passive: true });
    window.addEventListener('resize', kvParallax);
    kvParallax();

    // 6. Победители
    const s6 = document.getElementById('winners');
    const t6 = gsap.timeline()
      .fromTo('#winners-bg', { opacity: 0, y: 100 * A, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: 'power3.out' })
      .fromTo(s6.querySelectorAll('.prize-glow'), { opacity: 0 }, { opacity: 1, duration: 1.2 }, 0.2)
      .add(headingTl(s6), 0.4)
      .fromTo(s6.querySelectorAll('.reveal'), SOFT_FROM, { ...SOFT_TO, stagger: 0.1 }, '-=0.3')
      .fromTo(s6.querySelectorAll('.winners-list .row'), { opacity: 0, x: -24 * A }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 }, '-=0.6');
    if (MOB) t6.timeScale(1.35);  // на телефоне «Победители» появляются быстрее
    playOnEnter(s6, t6);

    // 7. Вопросы и ответы
    const s7 = document.getElementById('faq');
    const t7 = gsap.timeline().add(headingTl(s7))
      .fromTo(s7.querySelectorAll('.faq-item'), SOFT_FROM, { ...SOFT_TO, stagger: 0.09 }, '-=0.3');
    playOnEnter(s7, t7);

    // 8. Футер: плашка вместе с информацией выезжает снизу, жёлтый оттенок проявляется с задержкой
    const s8 = document.getElementById('footer');
    const t8 = gsap.timeline()
      .fromTo('#footer-card', { y: 320 * A, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' })
      .fromTo('#footer-glow', { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.inOut' }, 0.75);
    playOnEnter(s8, t8, 'top 92%');
    // лёгкий свет по краю плашки при наведении (блоки 2, 4, 5)
    const litPlates = [...document.querySelectorAll('#rules [data-c], #boxes [data-c]')];
    let litNow = null;
    // еженедельные призы: карточка целиком (плашка + фото + заголовок) приподнимается
    const wk = document.getElementById('weekly');
    const wkCards = wk ? [1, 2, 3, 4].map(i => ({
      plate: wk.querySelector(`[data-c="${i}"]`),
      group: [...wk.querySelectorAll(`[data-c="${i}"],[data-f="${i}"],[data-cc="${i}"]`)],
      img: wk.querySelector(`[data-f="${i}"] > img`)
    })).filter(c => c.plate) : [];
    let wkNow = null;
    window.addEventListener('mousemove', e => {
      // зона наведения — исходное место карточки (с запасом снизу на подъём), чтобы не дрожало
      const hov = wkCards.find(c => { const r = c.plate.getBoundingClientRect(), up = c === wkNow ? 14 * innerWidth / W : 0;
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom + up; }) || null;
      if (hov !== wkNow) {
        if (wkNow) {
          gsap.to(wkNow.group, { y: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
          gsap.to(wkNow.img, { scale: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
        }
        if (hov) {
          gsap.to(hov.group, { y: -14 * A, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
          gsap.to(hov.img, { scale: 1.05, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
        }
        wkNow = hov;
      }
    }, { passive: true });
    window.addEventListener('mousemove', e => {
      const hit = litPlates.find(p => { const r = p.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }) || null;
      if (hit === litNow) return;
      if (litNow) litNow.classList.remove('lit');
      if (hit) hit.classList.add('lit');
      litNow = hit;
    }, { passive: true });
  }
})();