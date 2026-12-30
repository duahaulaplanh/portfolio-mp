/* ==========================================================================
   DIGITAL PORTFOLIO — TƯƠNG TÁC GIAO DIỆN
   Mobile Menu, Dropdown, Project Filter, Mood Cycler, Prompt Tabs,
   NV5 Slide Carousel, Image Lightbox (× / Esc / Arrows), Back-to-Top
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Mobile Hamburger Menu & Desktop Dropdown */
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', function () {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('open', !expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.classList.remove('open');
      });
    });
  }

  document.querySelectorAll('.nav-dropdown').forEach(function (dd) {
    const trigger = dd.querySelector('.dropdown-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      const isOpen = dd.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });

  document.addEventListener('click', function (e) {
    document.querySelectorAll('.nav-dropdown.open').forEach(function (dd) {
      if (!dd.contains(e.target)) {
        dd.classList.remove('open');
        const tr = dd.querySelector('.dropdown-trigger');
        if (tr) tr.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* 2. Mood Cycler Button on Home (#ve-minh) */
  const moodBtn = document.getElementById('moodBtn');
  if (moodBtn) {
    const moods = [
      '🔢 Đang vật lộn Xác suất',
      '🎨 Đang test AI làm slide',
      '🎤 Đang nạp mood Talkshow',
      '⚡ Zapier đang bật ON!'
    ];
    let moodIdx = 0;
    moodBtn.addEventListener('click', function () {
      moodIdx = (moodIdx + 1) % moods.length;
      moodBtn.textContent = moods[moodIdx];
    });
  }

  /* 3. Project Category Filter (.pickBar) */
  const filterBtns = document.querySelectorAll('.pick[data-filter]');
  const projectCards = document.querySelectorAll('.project-card[data-cat]');
  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cat = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        projectCards.forEach(function (card) {
          const match = cat === 'all' || card.getAttribute('data-cat') === cat;
          card.classList.toggle('hide', !match);
        });
      });
    });
  }

  /* 4. NV3 Prompt Engineering Tabs */
  const promptTabs = document.querySelectorAll('.tab[data-tab]');
  if (promptTabs.length) {
    promptTabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-tab');
        promptTabs.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.tab-body[data-panel]').forEach(function (panel) {
          panel.classList.toggle('active', panel.getAttribute('data-panel') === target);
        });
      });
    });
  }

  /* 5. NV5 6-Slide Presentation Carousel */
  const carousel = document.getElementById('nv5Carousel');
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const thumbs = Array.from(carousel.querySelectorAll('.c-thumb'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const counter = carousel.querySelector('[data-carousel-counter]');
    const captionEl = carousel.querySelector('[data-carousel-caption]');
    let current = 0;

    function renderSlide(idx) {
      current = (idx + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('active', i === current);
      });
      thumbs.forEach(function (t, i) {
        t.classList.toggle('active', i === current);
        t.setAttribute('aria-current', i === current ? 'true' : 'false');
      });
      if (counter) counter.textContent = 'Slide ' + (current + 1) + ' / ' + slides.length;
      if (captionEl) {
        const cap = slides[current].getAttribute('data-caption') || '';
        captionEl.innerHTML = cap;
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { renderSlide(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { renderSlide(current + 1); });
    thumbs.forEach(function (thumb, idx) {
      thumb.addEventListener('click', function () { renderSlide(idx); });
    });

    renderSlide(0);
  }

  /* 6. Universal Image Lightbox (× button, Esc, ArrowLeft/Right, backdrop click) */
  const lbTriggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  if (lbTriggers.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Xem ảnh phóng to');
    lb.innerHTML =
      '<button type="button" class="lb-close" aria-label="Đóng ảnh">&times;</button>' +
      '<button type="button" class="lb-nav lb-prev" aria-label="Ảnh trước">&#8592;</button>' +
      '<div class="lb-dialog">' +
        '<div class="lb-img-box"><img class="lb-img" src="" alt="" /></div>' +
        '<div class="lb-caption"></div>' +
      '</div>' +
      '<button type="button" class="lb-nav lb-next" aria-label="Ảnh tiếp theo">&#8594;</button>';
    document.body.appendChild(lb);

    const lbImg = lb.querySelector('.lb-img');
    const lbCap = lb.querySelector('.lb-caption');
    const lbClose = lb.querySelector('.lb-close');
    const lbPrev = lb.querySelector('.lb-prev');
    const lbNext = lb.querySelector('.lb-next');

    let activeGroup = [];
    let activeIdx = 0;

    function updateLightbox() {
      const item = activeGroup[activeIdx];
      if (!item) return;
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      const prefix = activeGroup.length > 1 ? '[' + (activeIdx + 1) + '/' + activeGroup.length + '] ' : '';
      lbCap.textContent = prefix + item.caption;
      lbPrev.classList.toggle('hidden', activeGroup.length <= 1);
      lbNext.classList.toggle('hidden', activeGroup.length <= 1);
    }

    function openLightbox(groupName, clickedEl) {
      const groupEls = lbTriggers.filter(function (el) {
        return (el.getAttribute('data-lightbox') || 'default') === groupName;
      });
      activeGroup = groupEls.map(function (el) {
        const img = el.tagName === 'IMG' ? el : el.querySelector('img');
        const src = el.getAttribute('data-src') || (img ? img.getAttribute('src') : '');
        const alt = el.getAttribute('data-caption') || (img ? img.getAttribute('alt') : '');
        return { el: el, src: src, alt: alt, caption: alt };
      });
      activeIdx = Math.max(0, groupEls.indexOf(clickedEl));
      updateLightbox();
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    }

    function closeLightbox() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    lbTriggers.forEach(function (el) {
      el.addEventListener('click', function () {
        const groupName = el.getAttribute('data-lightbox') || 'default';
        openLightbox(groupName, el);
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function () {
      activeIdx = (activeIdx - 1 + activeGroup.length) % activeGroup.length;
      updateLightbox();
    });
    lbNext.addEventListener('click', function () {
      activeIdx = (activeIdx + 1) % activeGroup.length;
      updateLightbox();
    });

    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft' && activeGroup.length > 1) {
        activeIdx = (activeIdx - 1 + activeGroup.length) % activeGroup.length;
        updateLightbox();
      } else if (e.key === 'ArrowRight' && activeGroup.length > 1) {
        activeIdx = (activeIdx + 1) % activeGroup.length;
        updateLightbox();
      }
    });
  }

  /* 7. Back-to-Top Floating Button */
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'back-to-top';
  topBtn.setAttribute('aria-label', 'Lên đầu trang');
  topBtn.title = 'Lên đầu trang';
  topBtn.innerHTML = '&#8593;';
  document.body.appendChild(topBtn);

  function toggleTopBtn() {
    topBtn.classList.toggle('show', window.scrollY > 320);
  }
  window.addEventListener('scroll', toggleTopBtn, { passive: true });
  toggleTopBtn();

  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* Also support any footer "Lên đầu trang" button */
  document.querySelectorAll('[data-scroll-top]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* 8. Close mobile drawer on Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('open')) {
      mobileDrawer.classList.remove('open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* 9. Tết Peach Blossom Petals & Floating Tiny Blossoms (inspired by mau_anh_hoa_dao.jpg) */
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && document.body) {
    const layer = document.createElement('div');
    layer.className = 'tet-petals-layer';
    layer.setAttribute('aria-hidden', 'true');

    const isHome = Boolean(document.querySelector('.intro-window'));
    const count = isHome
      ? (window.innerWidth >= 640 ? 24 : 14)
      : (window.innerWidth >= 640 ? 12 : 6);
    const midColors = ['#ffb6cd', '#ffa3c0', '#f790b1', '#ffc9da'];
    const tipColors = ['#fff4f8', '#ffebf2', '#ffe0ea', '#fff7fa'];
    const baseColors = ['#e86891', '#df5a85', '#f07aa0', '#ec739a'];
    const slotWidth = 94 / count;

    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'tet-petal';

      const roll = Math.random();
      const variant = roll < 0.55 ? 'A' : (roll < 0.85 ? 'B' : 'C');

      const x = (2 + i * slotWidth + Math.random() * slotWidth * 0.78).toFixed(2);
      const size = variant === 'C'
        ? (16 + Math.random() * 6).toFixed(1)
        : (11 + Math.random() * 9).toFixed(1);
      const op = (0.48 + Math.random() * 0.34).toFixed(2);
      const fallDur = (11 + Math.random() * 8).toFixed(2);
      const delay = -(1 + Math.random() * 18).toFixed(2);
      const drift = (-55 + Math.random() * 115).toFixed(1);
      const sway = (14 + Math.random() * 18).toFixed(1);
      const swayDur = (3.6 + Math.random() * 2.8).toFixed(2);
      const swayDelay = -(Math.random() * 4).toFixed(2);
      const r0 = (-38 + Math.random() * 24).toFixed(1);
      const r1 = (18 + Math.random() * 32).toFixed(1);

      const mid = midColors[i % midColors.length];
      const tip = tipColors[i % tipColors.length];
      const base = baseColors[i % baseColors.length];
      const gradId = 'tetPetalGrad' + i;

      petal.style.setProperty('--x', x + '%');
      petal.style.setProperty('--size', size + 'px');
      if (variant === 'C') {
        petal.style.height = size + 'px';
      }
      petal.style.setProperty('--op', op);
      petal.style.setProperty('--fall-dur', fallDur + 's');
      petal.style.setProperty('--delay', delay + 's');
      petal.style.setProperty('--drift', drift + 'px');
      petal.style.setProperty('--sway', sway + 'px');
      petal.style.setProperty('--sway-dur', swayDur + 's');
      petal.style.setProperty('--sway-delay', swayDelay + 's');
      petal.style.setProperty('--r0', r0 + 'deg');
      petal.style.setProperty('--r1', r1 + 'deg');

      const inner = document.createElement('span');
      inner.className = 'tet-petal-inner';

      if (variant === 'A') {
        // Cánh hoa đào có khía
        inner.innerHTML =
          '<svg viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<defs>' +
              '<radialGradient id="' + gradId + '" cx="50%" cy="88%" r="90%">' +
                '<stop offset="0%" stop-color="' + base + '"/>' +
                '<stop offset="48%" stop-color="' + mid + '"/>' +
                '<stop offset="100%" stop-color="' + tip + '"/>' +
              '</radialGradient>' +
            '</defs>' +
            '<path d="M12 26 C6 22 2 14 4.2 6.8 C5.8 2 9.8 1.5 12 4.8 C14.2 1.5 18.2 2 19.8 6.8 C22 14 18 22 12 26 Z" fill="url(#' + gradId + ')"/>' +
            '<path d="M12 23.5 L12 8.5" stroke="rgba(255,255,255,0.48)" stroke-width="0.75" stroke-linecap="round"/>' +
          '</svg>';
      } else if (variant === 'B') {
        // Soft curved side-drifting petal catching light
        inner.innerHTML =
          '<svg viewBox="0 0 26 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<defs>' +
              '<linearGradient id="' + gradId + '" x1="2" y1="20" x2="24" y2="4" gradientUnits="userSpaceOnUse">' +
                '<stop offset="0%" stop-color="' + base + '"/>' +
                '<stop offset="52%" stop-color="' + mid + '"/>' +
                '<stop offset="100%" stop-color="' + tip + '"/>' +
              '</linearGradient>' +
            '</defs>' +
            '<path d="M3 19 C2 10 9 3 18.5 3.5 C23 3.8 25 6.8 22.8 10 C20 14 13.5 19.5 6 20.5 C4.2 20.7 3.2 20.1 3 19 Z" fill="url(#' + gradId + ')"/>' +
            '<path d="M6.5 17.5 C12 14.5 17 10.5 20.5 6.5" stroke="rgba(255,255,255,0.45)" stroke-width="0.7" stroke-linecap="round"/>' +
          '</svg>';
      } else {
        // Miniature 5-petal floating peach blossom
        const pId = gradId + 'p';
        inner.innerHTML =
          '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<defs>' +
              '<radialGradient id="' + gradId + '" cx="50%" cy="85%" r="88%">' +
                '<stop offset="0%" stop-color="' + base + '"/>' +
                '<stop offset="55%" stop-color="' + mid + '"/>' +
                '<stop offset="100%" stop-color="' + tip + '"/>' +
              '</radialGradient>' +
              '<path id="' + pId + '" d="M0 0 C-3.2 -2.4 -5.8 -7.2 -4.2 -11.2 C-3.3 -13.4 -1.2 -13.6 0 -11.8 C1.2 -13.6 3.3 -13.4 4.2 -11.2 C5.8 -7.2 3.2 -2.4 0 0 Z"/>' +
            '</defs>' +
            '<g transform="translate(16,16)">' +
              '<use href="#' + pId + '" fill="url(#' + gradId + ')" transform="rotate(0)"/>' +
              '<use href="#' + pId + '" fill="url(#' + gradId + ')" transform="rotate(72)"/>' +
              '<use href="#' + pId + '" fill="url(#' + gradId + ')" transform="rotate(144)"/>' +
              '<use href="#' + pId + '" fill="url(#' + gradId + ')" transform="rotate(216)"/>' +
              '<use href="#' + pId + '" fill="url(#' + gradId + ')" transform="rotate(288)"/>' +
              '<circle r="3.2" fill="#c42e5c"/>' +
              '<circle cx="0" cy="-4.2" r="0.85" fill="#ffd873"/>' +
              '<circle cx="4" cy="-1.2" r="0.85" fill="#ffd873"/>' +
              '<circle cx="2.4" cy="3.5" r="0.85" fill="#ffd873"/>' +
              '<circle cx="-2.6" cy="3.4" r="0.85" fill="#ffd873"/>' +
              '<circle cx="-4" cy="-1.3" r="0.85" fill="#ffd873"/>' +
            '</g>' +
          '</svg>';
      }

      petal.appendChild(inner);
      layer.appendChild(petal);
    }

    document.body.appendChild(layer);
  }
})();
