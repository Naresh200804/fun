/* ==========================================================================
   24K Kraft Brewzz — Interactive Experience Script
   Starfield · Drawer Navigation · Carousel · Reviews · Menu & Gallery Engines
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Celestial Starfield Canvas */
  function initStarfield() {
    const canvas = document.querySelector('.stars-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let stars = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(120, Math.floor((width * height) / 14000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.35 + 0.35,
        alpha: Math.random() * 0.65 + 0.15,
        speed: Math.random() * 0.015 + 0.004,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.62
      }));
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = s.alpha * (0.55 + 0.45 * Math.sin(time * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? `rgba(239, 215, 154, ${twinkle.toFixed(3)})`
          : `rgba(246, 241, 231, ${(twinkle * 0.75).toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(draw);
  }

  /* 2. Sticky Header & Full-Screen Navigation Drawer */
  function initNavigation() {
    const header = document.querySelector('.site-header');
    const drawer = document.querySelector('.nav-overlay');
    const openBtn = document.querySelector('[data-nav-open]');
    const closeBtn = document.querySelector('[data-nav-close]');

    if (header) {
      const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 36);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (drawer && openBtn && closeBtn) {
      const setOpen = (state) => {
        drawer.classList.toggle('open', state);
        drawer.setAttribute('aria-hidden', String(!state));
        document.body.style.overflow = state ? 'hidden' : '';
      };

      openBtn.addEventListener('click', () => setOpen(true));
      closeBtn.addEventListener('click', () => setOpen(false));
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('open')) {
          setOpen(false);
        }
      });
    }
  }

  /* 3. Scroll-Triggered Reveal Observer */
  function initScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* 4. Draggable Masterpieces Carousel */
  function initMasterpiecesSlider() {
    const wrap = document.querySelector('.mp-slider-wrap');
    const track = document.querySelector('.mp-track');
    if (!wrap || !track) return;

    const prevBtn = document.querySelector('[data-mp-prev]');
    const nextBtn = document.querySelector('[data-mp-next]');
    let offset = 0;
    let isDragging = false;
    let startX = 0;
    let startOffset = 0;

    function maxOffset() {
      return Math.max(0, track.scrollWidth - wrap.clientWidth);
    }

    function applyOffset(next) {
      offset = Math.max(-maxOffset(), Math.min(0, next));
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
    }

    wrap.addEventListener('pointerdown', (e) => {
      isDragging = true;
      startX = e.clientX;
      startOffset = offset;
      track.style.transition = 'none';
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      applyOffset(startOffset + (e.clientX - startX));
    });

    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      track.style.transition = '';
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => applyOffset(offset + 340));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => applyOffset(offset - 340));
    }
    window.addEventListener('resize', () => applyOffset(offset), { passive: true });
  }

  /* 5. Guest Reviews Auto-Cycling Carousel */
  function initTestimonials() {
    const items = Array.from(document.querySelectorAll('.testi__item'));
    const dots = Array.from(document.querySelectorAll('.testi-dot'));
    if (!items.length) return;

    let current = 0;
    let timer = null;

    function show(idx) {
      current = (idx + items.length) % items.length;
      items.forEach((item, i) => item.classList.toggle('active', i === current));
      dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
    }

    function startTimer() {
      stopTimer();
      timer = setInterval(() => show(current + 1), 5200);
    }

    function stopTimer() {
      if (timer) clearInterval(timer);
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        show(idx);
        startTimer();
      });
    });

    show(0);
    startTimer();
  }

  /* 6. Table Reservation Modal */
  function initReservationModal() {
    const modal = document.getElementById('reserve-modal');
    if (!modal) return;

    const openers = document.querySelectorAll('[data-open-reserve]');
    const closers = modal.querySelectorAll('[data-close-modal]');
    const form = modal.querySelector('form');
    const status = modal.querySelector('.form-status');

    function setOpen(open) {
      modal.classList.toggle('open', open);
      modal.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    openers.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const drawer = document.querySelector('.nav-overlay');
        if (drawer) drawer.classList.remove('open');
        setOpen(true);
      });
    });

    closers.forEach((btn) => btn.addEventListener('click', () => setOpen(false)));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) setOpen(false);
    });

    if (form && status) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.querySelector('[name="guest_name"]')?.value || 'Guest';
        const guests = form.querySelector('[name="guests"]')?.value || '2';
        const date = form.querySelector('[name="date"]')?.value || 'tonight';
        const time = form.querySelector('[name="time"]')?.value || '8:00 PM';
        status.textContent = `Table request received for ${name} (${guests} guests on ${date} at ${time}). Our Viman Nagar host desk (+91 82352 42424) will confirm shortly.`;
        status.classList.add('show');
        form.reset();
      });
    }
  }

  /* 7. General & Private Dining Forms + Newsletter */
  function initForms() {
    document.querySelectorAll('[data-inline-form]').forEach((form) => {
      const status = form.querySelector('.form-status');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (status) {
          status.classList.add('show');
        }
        form.reset();
      });
    });

    document.querySelectorAll('.newsletter-form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        if (input) {
          input.value = '';
          input.placeholder = 'Welcome to the 24K Club ✓';
        }
      });
    });
  }

  /* 8. Menu Page Dynamic Renderer & Live Filters */
  function initMenuPage() {
    const root = document.getElementById('menu-sections-root');
    const pillsRoot = document.getElementById('menu-cat-pills');
    const searchInput = document.getElementById('menu-search-input');
    const dietBtns = document.querySelectorAll('[data-diet-filter]');
    if (!root || !window.KRAFT_DATA) return;

    const categories = window.KRAFT_DATA.menuCategories;
    let activeDiet = 'all';
    let query = '';

    if (pillsRoot) {
      pillsRoot.innerHTML = categories
        .map(
          (cat, i) =>
            `<a href="#cat-${cat.id}" class="pill-tab${i === 0 ? ' active' : ''}" data-cat-pill="${cat.id}">${cat.title}</a>`
        )
        .join('');
    }

    function render() {
      const q = query.trim().toLowerCase();
      let html = '';
      let totalShown = 0;

      categories.forEach((cat) => {
        const filtered = cat.items.filter((item) => {
          const matchDiet = activeDiet === 'all' || item.diet === activeDiet;
          const matchQuery =
            !q ||
            item.name.toLowerCase().includes(q) ||
            (item.desc && item.desc.toLowerCase().includes(q)) ||
            cat.title.toLowerCase().includes(q);
          return matchDiet && matchQuery;
        });

        if (!filtered.length) return;
        totalShown += filtered.length;

        html += `
          <section id="cat-${cat.id}" class="menu-section">
            <div class="menu-section__head">
              <h2>${cat.title} <span style="font-size:1rem;color:var(--gold);">(${filtered.length})</span></h2>
              <span class="menu-section__note">${cat.note}</span>
            </div>
            <div class="menu-grid">
              ${filtered
                .map(
                  (item) => `
                <article class="menu-item">
                  <div class="menu-item__info">
                    <div class="menu-item__name">
                      <span class="diet-dot ${item.diet}" title="${item.diet === 'veg' ? 'Vegetarian' : item.diet === 'brew' ? 'Brew & Bar' : 'Non-Vegetarian'}"></span>
                      <span>${item.name}</span>
                    </div>
                    ${item.desc ? `<p class="menu-item__desc">${item.desc}</p>` : ''}
                  </div>
                  <div class="menu-item__price">${item.price}</div>
                </article>`
                )
                .join('')}
            </div>
          </section>`;
      });

      root.innerHTML =
        html ||
        `<div class="section center" style="text-align:center;padding:64px 0;"><p class="lede" style="margin:0 auto;">No dishes match "${query}". Try clearing your search or switching dietary filters.</p></div>`;

      const counter = document.getElementById('menu-count-label');
      if (counter) {
        counter.textContent = `Showing ${totalShown} selections`;
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        query = e.target.value;
        render();
      });
    }

    dietBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDiet = btn.getAttribute('data-diet-filter');
        dietBtns.forEach((b) => b.classList.toggle('active', b === btn));
        render();
      });
    });

    if (pillsRoot) {
      pillsRoot.addEventListener('click', (e) => {
        const pill = e.target.closest('[data-cat-pill]');
        if (!pill) return;
        pillsRoot.querySelectorAll('.pill-tab').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
      });
    }

    render();
  }

  /* 9. Gallery Page Filter & Lightbox */
  function initGalleryPage() {
    const grid = document.getElementById('gallery-grid-root');
    const filterBtns = document.querySelectorAll('[data-gallery-filter]');
    const lightbox = document.getElementById('gallery-lightbox');
    if (!grid || !window.KRAFT_DATA) return;

    const { ambience, food } = window.KRAFT_DATA.photos;
    const allItems = [
      ...ambience.map((p) => ({ ...p, group: 'ambience' })),
      ...food.map((p) => ({ ...p, group: 'food' }))
    ];

    let activeGroup = 'all';

    function render() {
      const list = activeGroup === 'all' ? allItems : allItems.filter((item) => item.group === activeGroup);
      grid.innerHTML = list
        .map(
          (item) => `
          <div class="gallery-tile" data-lightbox-src="${item.url}" data-lightbox-alt="${item.label}">
            <img src="${item.url}" alt="${item.label}" loading="lazy" />
            <div class="gallery-tile__cap">${item.label}</div>
          </div>`
        )
        .join('');
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGroup = btn.getAttribute('data-gallery-filter');
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        render();
      });
    });

    if (lightbox) {
      const img = lightbox.querySelector('img');
      const closeBtn = lightbox.querySelector('[data-close-lightbox]');
      grid.addEventListener('click', (e) => {
        const tile = e.target.closest('[data-lightbox-src]');
        if (!tile || !img) return;
        img.src = tile.getAttribute('data-lightbox-src');
        img.alt = tile.getAttribute('data-lightbox-alt') || '24K Kraft Brewzz';
        lightbox.classList.add('open');
      });
      if (closeBtn) {
        closeBtn.addEventListener('click', () => lightbox.classList.remove('open'));
      }
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.classList.remove('open');
      });
    }

    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStarfield();
    initNavigation();
    initScrollReveal();
    initMasterpiecesSlider();
    initTestimonials();
    initReservationModal();
    initForms();
    initMenuPage();
    initGalleryPage();
  });
})();
