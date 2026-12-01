(function () {
  // Mobile navigation menu with keyboard accessibility
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');

  function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    primaryNav.classList.remove('is-open');
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('is-open', !expanded);
    });

    primaryNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // Highlight the nav link for the section in view
  const navLinks = Array.from(document.querySelectorAll('.primary-nav a'));
  const targets = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) =>
            a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id)
          );
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    targets.forEach((t) => io.observe(t));
  }

  // Photo viewer
  const box = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbClose = document.getElementById('lb-close');

  if (box && typeof box.showModal === 'function') {
    document.addEventListener('click', (event) => {
      const btn = event.target.closest('.zoom');
      if (!btn) return;
      lbImg.src = btn.dataset.full;
      lbImg.alt = btn.dataset.alt || '';
      lbCap.textContent = btn.dataset.alt || '';
      box.showModal();
    });
    lbClose.addEventListener('click', () => box.close());
    box.addEventListener('click', (event) => {
      if (event.target === box) box.close();
    });
  }

  // Sortable "At a glance" table
  const table = document.getElementById('glance-table');
  if (table) {
    const body = table.tBodies[0];
    const heads = Array.from(table.querySelectorAll('thead th'));
    const numeric = { order: true, rating: true, price: true };

    function sortBy(key, dir) {
      const rows = Array.from(body.rows);
      rows.sort((a, b) => {
        const av = a.dataset[key];
        const bv = b.dataset[key];
        const aMissing = av === '' || av === undefined;
        const bMissing = bv === '' || bv === undefined;
        if (aMissing && bMissing) return Number(a.dataset.order) - Number(b.dataset.order);
        if (aMissing) return 1; // rows without a value always sink to the bottom
        if (bMissing) return -1;
        const cmp = numeric[key] ? Number(av) - Number(bv) : av.localeCompare(bv);
        return (dir === 'asc' ? cmp : -cmp) || Number(a.dataset.order) - Number(b.dataset.order);
      });
      rows.forEach((r) => body.appendChild(r));
    }

    table.querySelectorAll('thead button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const th = btn.closest('th');
        const key = btn.dataset.sort;
        // rating and price read best high-to-low first
        const first = key === 'rating' || key === 'price' ? 'descending' : 'ascending';
        const current = th.getAttribute('aria-sort');
        const next = !current || current === 'none' ? first : current === 'ascending' ? 'descending' : 'ascending';
        heads.forEach((h) => h.removeAttribute('aria-sort'));
        th.setAttribute('aria-sort', next);
        sortBy(key, next === 'ascending' ? 'asc' : 'desc');
      });
    });
  }
})();
