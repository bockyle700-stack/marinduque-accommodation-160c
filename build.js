// build.js — generates public/index.html from data/hotels.json
// Edit data/hotels.json, then run:  node build.js
const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'hotels.json'), 'utf8'));

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Turn phone numbers found in the text into tap-to-call links.
const PHONE = /(\+63 \d{3} \d{3} \d{4}|0\d{3}-\d{3}-\d{4}|\(042\) \d{3}-\d{4})/g;
const rich = (s) =>
  esc(s).replace(PHONE, (m) => `<a href="tel:${m.replace(/[^\d+]/g, '')}">${m}</a>`);

const peso = (n) => '₱' + n.toLocaleString('en-PH');
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

const sections = data.sections;
const stays = data.stays;
const bySection = (id) => stays.filter((s) => s.section === id);

const NAV = [
  ['home', 'Home'],
  ['town', 'Town Center'],
  ['coastal', 'Coastal & Beachfront'],
  ['more', 'More Stays'],
  ['glance', 'At a Glance'],
];

const dots = (cls = '') =>
  `<svg class="dots ${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#dots"></use></svg>`;

function ratingBadge(s) {
  if (!s.rating) return '';
  const n = s.reviews ? ` <span class="rating-n">· ${s.reviews} reviews</span>` : '';
  return `<span class="rating" aria-label="Rated ${s.rating}${s.reviews ? ' from ' + s.reviews + ' reviews' : ''}"><span class="star" aria-hidden="true">★</span> ${s.rating}${n}</span>`;
}

function zoomBtn(img, fixedRatio) {
  const ar = fixedRatio || clamp(img.w / img.h, 0.75, 1.6).toFixed(3);
  return (
    `<button type="button" class="zoom" data-full="${esc(img.src)}" data-alt="${esc(img.alt)}" style="--ar:${ar}" title="View larger">` +
    `<img src="${esc(img.src)}" width="${img.w}" height="${img.h}" alt="${esc(img.alt)}" loading="lazy" decoding="async" />` +
    `</button>`
  );
}

function stayHtml(s, k) {
  const panel = ['plain', 'dark', 'framed'][k % 3];
  const pair = s.images.length > 1;
  const side = pair ? 'stack' : k % 2 === 0 ? 'left' : 'right';
  const media = pair
    ? `<div class="stay-media stay-media--pair">${s.images.map((im) => zoomBtn(im, '4 / 3')).join('')}${ratingBadge(s)}</div>`
    : `<div class="stay-media">${zoomBtn(s.images[0])}${ratingBadge(s)}</div>`;

  const paras = s.paragraphs.map((p) => `<p>${rich(p)}</p>`).join('');
  const facts = s.facts.length
    ? `<dl class="facts">${s.facts.map(([t, v]) => `<div><dt>${esc(t)}</dt><dd>${rich(v)}</dd></div>`).join('')}</dl>`
    : '';
  const tag = s.tagline ? `<p class="tagline">${esc(s.tagline)}</p>` : '';

  return `
        <article class="stay stay--${panel} stay--${side}${pair ? ' stay--gallery' : ''}" id="stay-${s.id}">
          ${media}
          <div class="stay-body">
            ${dots('dots-corner')}
            <h3><span class="num">${esc(s.num)}.</span> ${esc(s.name)}</h3>
            ${tag}
            ${paras}
            ${facts}
          </div>
        </article>`;
}

function sectionHtml(sec, idx) {
  const list = bySection(sec.id);
  return `
    <section id="${sec.id}" class="section${idx % 2 ? ' section--alt' : ''}" aria-labelledby="${sec.id}-title">
      <div class="container">
        <header class="section-head">
          <p class="eyebrow">${list.length} stays</p>
          <h2 id="${sec.id}-title">${esc(sec.title)}</h2>
          ${dots('dots-head')}
        </header>
        <div class="stays">${list.map(stayHtml).join('')}
        </div>
      </div>
    </section>`;
}

function glanceRows() {
  return stays
    .map((s) => {
      const price = s.pricePerNight ? peso(s.pricePerNight) + (s.id === 'kennedy-paige' ? '<sup>†</sup>' : '') : '<span class="dash">—</span>';
      const rate = s.rating ? `<span class="star" aria-hidden="true">★</span> ${s.rating}` : '<span class="dash">—</span>';
      return (
        `<tr data-order="${s.index}" data-name="${esc(s.name.toLowerCase())}" data-rating="${s.rating || ''}" data-price="${s.pricePerNight || ''}">` +
        `<td class="c-num">${esc(s.num)}</td>` +
        `<th scope="row" class="c-name"><a href="#stay-${s.id}">${esc(s.name)}</a></th>` +
        `<td class="c-area">${esc(s.area)}</td>` +
        `<td class="c-rate">${rate}</td>` +
        `<td class="c-price">${price}</td>` +
        `</tr>`
      );
    })
    .join('\n            ');
}

const prices = (list) => list.map((s) => s.pricePerNight).filter(Boolean);
const coastalPrices = prices(bySection('coastal'));
const previews = [
  {
    id: 'town',
    title: sections[0].title,
    n: bySection('town').length,
    text: 'Hotels around San Miguel, Isok 1, Magsaysay Road and Malusak, close to the plaza and market.',
  },
  {
    id: 'coastal',
    title: sections[1].title,
    n: bySection('coastal').length,
    text: `Beachfront resorts and seaside hotels in Balaring, Laylay and Ihatub, from ${peso(Math.min(...coastalPrices))} to ${peso(Math.max(...coastalPrices))} a night.`,
  },
  {
    id: 'more',
    title: sections[2].title,
    n: bySection('more').length,
    text: 'Lodging houses, homestays, vacation rentals, villas and an inland adventure park.',
  },
];

const cover = data.cover;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Accommodation in Boac, Marinduque</title>
  <meta name="description" content="31 places to stay in Boac, Marinduque: town center hotels, coastal resorts and beachfront hotels, homestays and more." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&family=Poppins:wght@300;400;500;600&display=swap" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="dots" viewBox="0 0 48 48"><circle cx="12" cy="12" r="11.5" fill="currentColor"/><circle cx="36" cy="12" r="11.5" fill="currentColor"/><circle cx="12" cy="36" r="11.5" fill="currentColor"/><circle cx="36" cy="36" r="11.5" fill="currentColor"/></symbol>
  </svg>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a href="#home" class="brand">
        <span class="brand-tag">Boac · Marinduque</span>
        <span class="brand-title">Accommodation</span>
      </a>

      <button type="button" class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="primary-nav" aria-label="Toggle navigation menu">
        <span class="menu-bar" aria-hidden="true"></span>
        <span class="menu-bar" aria-hidden="true"></span>
        <span class="menu-bar" aria-hidden="true"></span>
      </button>

      <nav id="primary-nav" class="primary-nav" aria-label="Primary Navigation">
        <ul>
          ${NAV.map(([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`).join('\n          ')}
        </ul>
      </nav>
    </div>
  </header>

  <main id="main-content">
    <!-- COVER -->
    <section id="home" class="hero">
      <div class="hero-photo"><img src="${cover.src}" width="${cover.w}" height="${cover.h}" alt="${esc(cover.alt)}" fetchpriority="high" /></div>
      <div class="hero-panel">
        <div class="hero-inner">
          ${dots('dots-hero')}
          <h1 aria-label="${esc(data.title)}"><span aria-hidden="true">Accommo</span><span aria-hidden="true">dation</span></h1>
          <hr class="rule" />
          <p class="hero-sub">${esc(data.subtitle)}</p>
          <div class="hero-actions">
            <a href="#town" class="btn btn-primary">Browse the stays</a>
            <a href="#glance" class="btn btn-ghost">At a glance</a>
          </div>
          <p class="hero-credit">${data.presenters.map((n) => `<span class="who">${esc(n)}</span>`).join('')}<span>${esc(data.class)}</span></p>
        </div>
      </div>
    </section>

    <div class="container preview-strip">
      ${previews
        .map(
          (p) => `<a class="preview-card" href="#${p.id}">
        <span class="preview-n">${p.n}</span>
        <h2>${esc(p.title)}</h2>
        <p>${esc(p.text)}</p>
      </a>`
        )
        .join('\n      ')}
    </div>
${sections.map(sectionHtml).join('\n')}

    <!-- AT A GLANCE -->
    <section id="glance" class="section" aria-labelledby="glance-title">
      <div class="container">
        <header class="section-head">
          <p class="eyebrow">All ${stays.length} stays</p>
          <h2 id="glance-title">At a Glance</h2>
          ${dots('dots-head')}
        </header>
        <p class="glance-note">Ratings and prices are the figures given in the presentation. Select a column heading to sort.</p>
        <div class="glance-wrap" tabindex="0" role="region" aria-label="Comparison table of all stays">
          <table class="glance" id="glance-table">
            <thead>
              <tr>
                <th scope="col"><button type="button" data-sort="order" aria-label="Sort by presentation order">#</button></th>
                <th scope="col"><button type="button" data-sort="name">Stay</button></th>
                <th scope="col">Area</th>
                <th scope="col"><button type="button" data-sort="rating">Rating</button></th>
                <th scope="col"><button type="button" data-sort="price">From, per night</button></th>
              </tr>
            </thead>
            <tbody>
            ${glanceRows()}
            </tbody>
          </table>
        </div>
        <p class="glance-foot"><sup>†</sup> Rate noted by guests, with silog breakfast.</p>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      ${dots('dots-footer')}
      <div>
        <p class="footer-title">${esc(data.subtitle)}</p>
        <p class="footer-meta">${data.presenters.map(esc).join(' · ')} · ${esc(data.class)}</p>
        <p class="footer-note">Details come from the original presentation. Rates are starting prices, so confirm rooms and availability with each stay.</p>
      </div>
    </div>
  </footer>

  <dialog id="lightbox" aria-label="Photo viewer">
    <button type="button" class="lb-close" id="lb-close" aria-label="Close photo">×</button>
    <img id="lb-img" src="" alt="" />
    <p id="lb-cap" class="lb-cap"></p>
  </dialog>

  <script src="script.js"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, 'public', 'index.html'), html);
console.log(`Built public/index.html — ${stays.length} stays, ${sections.length} sections`);
