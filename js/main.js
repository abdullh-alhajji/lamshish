(() => {
  'use strict';

  const phone = '963945113134';
  const waUrl = message => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  const defaultMessage = 'مرحباً منشرة لمشيش، شاهدت أعمالكم على الموقع الإلكتروني وأرغب بالاستفسار عن تفصيل مطبخ أو بوفيه والحصول على عرض سعر.';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  $$('[data-wa]').forEach(a => { a.href = waUrl(defaultMessage); });
  $('#year').textContent = new Date().getFullYear();

  /* ───── الترويسة والقائمة ───── */
  const header = $('#header');
  const nav = $('#nav');
  const burger = $('.burger');
  const scrim = $('.scrim');
  const toTop = $('#to-top');
  const desktop = window.matchMedia('(min-width: 1100px)');

  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    scrim.hidden = !open;
    document.body.classList.toggle('is-locked', open);
    $('#main').inert = open;
    $('.footer').inert = open;
  };
  const menuOpen = () => burger.getAttribute('aria-expanded') === 'true';

  burger.addEventListener('click', () => {
    setMenu(!menuOpen());
    if (menuOpen()) setTimeout(() => $('.nav__link', nav).focus(), 60);
  });
  scrim.addEventListener('click', () => setMenu(false));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  $('.brand').addEventListener('click', () => setMenu(false));
  desktop.addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOpen()) { setMenu(false); burger.focus(); }
  });

  /* ───── الحالة عند التمرير + القسم النشط ───── */
  const sections = $$('.nav__link').map(a => $(a.getAttribute('href')));
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-compact', y > 40);
    toTop.classList.toggle('is-on', y > 700);

    const line = window.innerHeight * 0.4;
    let current = sections[0];
    sections.forEach(s => { if (s.getBoundingClientRect().top <= line) current = s; });
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
    $$('.nav__link').forEach(a => {
      const on = a.getAttribute('href') === `#${current.id}`;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' }));

  /* ───── الظهور عند التمرير ───── */
  if ('IntersectionObserver' in window && !reduced.matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));
    document.documentElement.classList.add('anim');
  }

  /* ───── صور الواجهة ───── */
  const visual = $('.hero__visual');
  const slides = $$('.slide', visual);
  const toggle = $('#slide-toggle');
  let slide = 0;
  let timer = null;
  let userPaused = reduced.matches;
  let hovering = false;
  let focused = false;
  let onScreen = true;

  const load = i => {
    const img = $('img', slides[i]);
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
    return img;
  };
  const schedule = () => {
    clearTimeout(timer);
    if (userPaused || hovering || focused || !onScreen || document.hidden) return;
    timer = setTimeout(() => show(slide + 1), 5500);
  };
  const show = i => {
    const next = (i + slides.length) % slides.length;
    const img = load(next);
    const apply = () => {
      slide = next;
      slides.forEach((s, n) => {
        s.classList.toggle('is-active', n === slide);
        s.setAttribute('aria-hidden', String(n !== slide));
      });
      $('#slide-now').textContent = pad(slide + 1);
      $('#slide-cap').textContent = slides[slide].dataset.caption;
      schedule();
    };
    img.decode ? img.decode().then(apply, apply) : apply();
  };
  const paintToggle = () => {
    $('use', toggle).setAttribute('href', userPaused ? '#i-play' : '#i-pause');
    toggle.setAttribute('aria-label', userPaused ? 'تشغيل التبديل التلقائي' : 'إيقاف التبديل التلقائي');
  };

  $('#slide-next').addEventListener('click', () => show(slide + 1));
  $('#slide-prev').addEventListener('click', () => show(slide - 1));
  toggle.addEventListener('click', () => { userPaused = !userPaused; paintToggle(); schedule(); });
  visual.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
  visual.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  visual.addEventListener('focusin', e => { focused = e.target.matches(':focus-visible'); schedule(); });
  visual.addEventListener('focusout', () => { focused = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; schedule(); }).observe(visual);
  }
  paintToggle();
  const startSlides = () => { load(1); schedule(); };
  document.readyState === 'complete' ? startSlides() : window.addEventListener('load', startSlides);

  /* ───── نسخ الرقم ───── */
  const toast = $('#toast');
  let toastTimer;
  const notify = text => {
    toast.textContent = text;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2600);
  };
  const legacyCopy = text => {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  };
  $('#copy-phone').addEventListener('click', async () => {
    const number = `+${phone}`;
    let ok = false;
    try { await navigator.clipboard.writeText(number); ok = true; }
    catch { ok = legacyCopy(number); }
    notify(ok ? 'تم نسخ رقم الهاتف' : 'تعذّر النسخ، انسخ الرقم يدوياً');
  });

  /* ───── عارض المعرض ───── */
  const box = $('#lightbox');
  if (typeof box.showModal !== 'function') return; // تبقى روابط الصور تعمل مباشرة

  const links = $$('.work__link');
  const big = $('#lb-img');
  const stage = $('#lb-stage');
  let index = 0;
  let opener = null;

  const render = i => {
    index = (i + links.length) % links.length;
    const link = links[index];
    const number = pad(index + 1);
    big.classList.add('is-leaving');
    big.src = link.getAttribute('href');
    big.alt = $('img', link).alt;
    const reveal = () => requestAnimationFrame(() => big.classList.remove('is-leaving'));
    big.decode ? big.decode().then(reveal, reveal) : reveal();
    $('#lb-now').textContent = number;
    $('#lb-cap').textContent = link.dataset.caption;
    $('#lb-wa').href = waUrl(`مرحباً منشرة لمشيش، أعجبني التصميم رقم ${number} في معرض أعمالكم وأرغب بمعرفة المزيد عن إمكانية تنفيذه والتكلفة.`);
    [index + 1, index - 1].forEach(n => { new Image().src = links[(n + links.length) % links.length].getAttribute('href'); });
  };

  links.forEach((link, i) => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    opener = link;
    render(i);
    box.showModal();
    document.body.classList.add('is-locked');
    $('#lb-close').focus();
  }));

  $('#lb-close').addEventListener('click', () => box.close());
  $('#lb-next').addEventListener('click', () => render(index + 1));
  $('#lb-prev').addEventListener('click', () => render(index - 1));
  box.addEventListener('close', () => {
    document.body.classList.remove('is-locked');
    if (opener) opener.focus({ preventScroll: true });
  });
  // في الواجهة العربية: السهم الأيسر يعني «التالي»
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); render(index + 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); render(index - 1); }
  });

  let startX = null;
  let startY = 0;
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.target.closest('button')) return;
    startX = e.clientX;
    startY = e.clientY;
  });
  stage.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    // السحب نحو اليمين ينقل إلى التالي (اتجاه القراءة من اليمين)
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) render(index + (dx > 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { startX = null; });
})();
