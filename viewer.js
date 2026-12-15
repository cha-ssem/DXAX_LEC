(function () {
  'use strict';

  const TOTAL_SLIDES = 27;
  const SWIPE_THRESHOLD_PX = 50;

  const el = {
    slide: document.getElementById('slide'),
    counter: document.getElementById('counter'),
    progress: document.getElementById('progress'),
    prev: document.getElementById('btn-prev'),
    next: document.getElementById('btn-next'),
    grid: document.getElementById('grid'),
    thumbs: document.getElementById('thumbs'),
    gridOpen: document.getElementById('btn-grid'),
    gridClose: document.getElementById('btn-grid-close'),
    full: document.getElementById('btn-full'),
    main: document.getElementById('main'),
  };

  let current = 1;

  const srcFor = (n) => `slides/slide-${String(n).padStart(2, '0')}.jpg`;
  const clamp = (n) => Math.min(TOTAL_SLIDES, Math.max(1, n));

  function readHash() {
    const n = parseInt(location.hash.replace('#', ''), 10);
    return Number.isInteger(n) ? clamp(n) : 1;
  }

  function preload(n) {
    if (n >= 1 && n <= TOTAL_SLIDES) {
      new Image().src = srcFor(n);
    }
  }

  function render() {
    el.slide.src = srcFor(current);
    el.slide.alt = `슬라이드 ${current}`;
    el.counter.textContent = `${current} / ${TOTAL_SLIDES}`;
    el.progress.style.width = `${(current / TOTAL_SLIDES) * 100}%`;
    el.prev.disabled = current === 1;
    el.next.disabled = current === TOTAL_SLIDES;
    el.thumbs.querySelectorAll('.thumb').forEach((t, i) => {
      t.classList.toggle('current', i + 1 === current);
    });
    preload(current + 1);
    preload(current - 1);
  }

  function goTo(n) {
    const target = clamp(n);
    if (target === current && location.hash === `#${target}`) return;
    current = target;
    history.replaceState(null, '', `#${current}`);
    render();
  }

  function toggleGrid(open) {
    el.grid.classList.toggle('open', open);
    if (open) {
      const active = el.thumbs.querySelector('.thumb.current');
      if (active) active.scrollIntoView({ block: 'center' });
    }
  }

  function toggleFullscreen() {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    if (request && request.catch) {
      request.catch(() => { /* 브라우저가 전체 화면을 거부한 경우 무시 */ });
    }
  }

  function buildThumbs() {
    const fragment = document.createDocumentFragment();
    for (let n = 1; n <= TOTAL_SLIDES; n += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'thumb';
      button.setAttribute('aria-label', `슬라이드 ${n}로 이동`);
      const img = document.createElement('img');
      img.src = srcFor(n);
      img.alt = '';
      img.loading = 'lazy';
      const label = document.createElement('span');
      label.textContent = String(n);
      button.append(img, label);
      button.addEventListener('click', () => { goTo(n); toggleGrid(false); });
      fragment.appendChild(button);
    }
    el.thumbs.appendChild(fragment);
  }

  function onKey(e) {
    if (el.grid.classList.contains('open')) {
      if (e.key === 'Escape') toggleGrid(false);
      return;
    }
    const actions = {
      ArrowRight: () => goTo(current + 1),
      ArrowDown: () => goTo(current + 1),
      PageDown: () => goTo(current + 1),
      ' ': () => goTo(current + 1),
      ArrowLeft: () => goTo(current - 1),
      ArrowUp: () => goTo(current - 1),
      PageUp: () => goTo(current - 1),
      Home: () => goTo(1),
      End: () => goTo(TOTAL_SLIDES),
      f: toggleFullscreen,
      g: () => toggleGrid(true),
    };
    const action = actions[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  }

  function bindSwipe() {
    let startX = null;
    el.main.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    el.main.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > SWIPE_THRESHOLD_PX) goTo(current + (dx < 0 ? 1 : -1));
    });
  }

  function bindEvents() {
    el.prev.addEventListener('click', () => goTo(current - 1));
    el.next.addEventListener('click', () => goTo(current + 1));
    document.querySelectorAll('.nav-zone').forEach((zone) => {
      zone.addEventListener('click', () => goTo(current + Number(zone.dataset.step)));
    });
    el.gridOpen.addEventListener('click', () => toggleGrid(true));
    el.gridClose.addEventListener('click', () => toggleGrid(false));
    el.full.addEventListener('click', toggleFullscreen);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', () => goTo(readHash()));
    bindSwipe();
  }

  buildThumbs();
  bindEvents();
  current = readHash();
  render();
})();
