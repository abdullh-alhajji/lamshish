(() => {
  'use strict';

  /* لإضافة صورة جديدة: ضع الملف في assets/images وأضف سطراً هنا
     (اسم الملف، العرض والارتفاع الحقيقيان بالبكسل، ووصف قصير لقارئات الشاشة). */
  const photos = [
    { src: 'assets/images/work-01.webp', width: 591,  height: 1280, alt: 'سطح غرانيت بنّي بحافة منحنية داخل الورشة' },
    { src: 'assets/images/work-02.webp', width: 960,  height: 1280, alt: 'سطح مطبخ أسود بعروق ذهبية على شكل زاوية' },
    { src: 'assets/images/work-03.webp', width: 1280, height: 960,  alt: 'قطع غرانيت بنقشة متموّجة بنّية وسوداء' },
    { src: 'assets/images/work-04.webp', width: 1280, height: 960,  alt: 'سطح أسود بعروق بيضاء وفتحة بزوايا دائرية' },
    { src: 'assets/images/work-05.webp', width: 591,  height: 1280, alt: 'قطعتان بإطارات محفورة بنقشة بنّية وسوداء' },
    { src: 'assets/images/work-06.webp', width: 960,  height: 1280, alt: 'لوح أسود بإطار رمادي فاتح' },
    { src: 'assets/images/work-07.webp', width: 1280, height: 591,  alt: 'قطع غرانيت بنّية منقّطة بحواف منحنية' },
    { src: 'assets/images/work-08.webp', width: 591,  height: 1280, alt: 'لوح أسود بعروق رمادية وفتحة مستطيلة' },
  ];

  const phone = '963945113134';
  const waUrl = message => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  const defaultMessage = 'مرحباً منشرة لمشيش، شاهدت أعمالكم على الموقع الإلكتروني وأرغب بالاستفسار عن تفصيل مطبخ أو بوفيه والحصول على عرض سعر.';
  const photoMessage = i => `مرحباً منشرة لمشيش، أعجبتني الصورة رقم ${String(i + 1).padStart(2, '0')} في معرض أعمالكم وأرغب بالاستفسار عن تفاصيلها وسعرها.\n${new URL(photos[i].src, window.location.href).href}`;

  document.querySelectorAll('[data-wa]').forEach(a => { a.href = waUrl(defaultMessage); });

  /* ───── بناء المعرض ───── */
  const gallery = document.getElementById('gallery');
  const items = photos.map((photo, i) => {
    const link = document.createElement('a');
    link.className = 'photo';
    link.href = photo.src;
    link.dataset.index = i;
    link.setAttribute('aria-label', `تكبير الصورة ${i + 1}: ${photo.alt}`);
    const img = document.createElement('img');
    img.width = photo.width;
    img.height = photo.height;
    img.alt = photo.alt;
    img.decoding = 'async';
    link.append(img);
    link.insertAdjacentHTML('beforeend', '<span class="photo__expand" aria-hidden="true"><svg class="ico"><use href="#i-expand"/></svg></span>');
    return link;
  });

  const queries = [['(min-width: 1100px)', 4], ['(min-width: 700px)', 3], ['(min-width: 300px)', 2]]
    .map(([q, n]) => [window.matchMedia(q), n]);
  const columnCount = () => (queries.find(([q]) => q.matches) || [null, 1])[1];

  // توزيع الصور على الأعمدة بحيث تتقارب أطوالها، دون أي قص
  const layout = () => {
    const columns = Array.from({ length: columnCount() }, () => ({ height: 0, list: [] }));
    const ratio = i => photos[i].height / photos[i].width;
    photos.map((_, i) => i)
      .sort((a, b) => ratio(b) - ratio(a) || a - b)
      .forEach(i => {
        const column = columns.reduce((min, c) => (c.height < min.height ? c : min));
        column.list.push(i);
        column.height += ratio(i);
      });
    columns.forEach(c => c.list.sort((a, b) => a - b));
    columns.sort((a, b) => a.list[0] - b.list[0]);
    gallery.replaceChildren(...columns.map(c => {
      const element = document.createElement('div');
      element.className = 'column';
      element.append(...c.list.map(i => items[i]));
      return element;
    }));
  };
  layout();
  queries.forEach(([q]) => q.addEventListener('change', layout));

  // الصور الظاهرة عند الفتح تُحمَّل فوراً، والباقي عند الاقتراب منها
  const fold = window.innerHeight;
  const visible = items.map(link => link.getBoundingClientRect().top < fold);
  items.forEach((link, i) => {
    const img = link.firstElementChild;
    img.loading = visible[i] ? 'eager' : 'lazy';
    if (i === 0) img.fetchPriority = 'high';
    img.src = photos[i].src;
  });

  /* ───── عارض الصور (PhotoSwipe) ───── */
  if (typeof window.PhotoSwipe !== 'function') return; // تبقى الروابط تفتح الصور مباشرة

  let viewer = null;
  // PhotoSwipe لا يدعم RTL، لذلك نعكس ترتيب الشرائح: «التالي» يكون نحو اليسار
  const flip = i => photos.length - 1 - i;

  const open = index => {
    const pswp = new window.PhotoSwipe({
      dataSource: photos.map((p, i) => ({ ...p, msrc: p.src, element: items[i] })).reverse(),
      index: flip(index),
      bgOpacity: 1,
      loop: true,
      preload: [2, 2],
      counter: false,
      wheelToZoom: true,
      imageClickAction: 'zoom',
      doubleTapAction: 'zoom',
      secondaryZoomLevel: zoom => zoom.fit * 2.5,
      maxZoomLevel: zoom => zoom.fit * 4,
      paddingFn: viewport => {
        const side = viewport.x >= 700 ? 72 : 0;
        return { top: 60, bottom: 76, left: side, right: side };
      },
      closeTitle: 'إغلاق',
      zoomTitle: 'تكبير أو تصغير',
      arrowPrevTitle: 'الصورة التالية',
      arrowNextTitle: 'الصورة السابقة',
      errorMsg: 'تعذّر تحميل الصورة',
    });

    pswp.on('uiRegister', () => {
      pswp.ui.registerElement({
        name: 'count', order: 5, appendTo: 'bar',
        onInit: el => {
          el.dir = 'ltr';
          const update = () => { el.textContent = `${flip(pswp.currIndex) + 1} / ${photos.length}`; };
          pswp.on('change', update);
          update();
        },
      });
      pswp.ui.registerElement({
        name: 'whatsapp', order: 9, appendTo: 'root', tagName: 'a', isButton: false,
        html: '<svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg><span>استفسر عن هذه الصورة</span>',
        onInit: el => {
          el.target = '_blank';
          el.rel = 'noopener';
          el.dir = 'rtl';
          const update = () => { el.href = waUrl(photoMessage(flip(pswp.currIndex))); };
          pswp.on('change', update);
          update();
        },
      });
    });

    pswp.on('close', () => {
      document.body.classList.remove('is-locked');
      if (window.history.state && window.history.state.viewer) window.history.back();
    });
    pswp.on('destroy', () => { viewer = null; });

    document.body.classList.add('is-locked');
    window.history.pushState({ viewer: true }, ''); // زر الرجوع في الهاتف يغلق العارض
    viewer = pswp;
    pswp.init();
  };

  window.addEventListener('popstate', () => { if (viewer) viewer.close(); });

  gallery.addEventListener('click', event => {
    const link = event.target.closest('.photo');
    if (!link || viewer || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    link.focus({ preventScroll: true });
    open(Number(link.dataset.index));
  });
})();
