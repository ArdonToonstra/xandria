// All HTML of the site. Each function returns a string; build.js calls them.
// Text in ${esc(...)} comes from content/*.md and is escaped; ${md(...)} is markdown.
import { readFileSync } from 'node:fs';
import { marked } from 'marked';

export const site = {
  title: 'Xandria',
  url: 'https://xandria.be',
  // Web3Forms access key (public by design). Get one at https://web3forms.com;
  // the key decides which address the messages are sent to. Empty = no form.
  web3formsAccessKey: 'bf04699b-b978-4133-bbb1-f2107d177eb3',
};

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const md = (s) => marked.parseInline(String(s ?? ''));
const icon = (name) => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
const slug = (s) => String(s).toLowerCase().replace(/\s+/g, '-');
const logo = readFileSync(new URL('static/images/logo.svg', import.meta.url), 'utf8');

// ---------- Page shell ----------

// title: page name ("Contact" -> "Contact | Xandria"); fullTitle: exact <title> instead.
export function layout({ title, fullTitle, description = '', path, ogType = 'website', image, head = '', main }) {
  const url = site.url + path;
  const ogTitle = title || site.title;
  const tabTitle = fullTitle || (title ? `${title} | ${site.title}` : site.title);
  return `<!DOCTYPE html>
<html lang="nl-NL">
<head>
  <meta charset="utf-8">
  <title>${esc(tabTitle)}</title>
  <meta name="viewport" content="width=device-width,minimum-scale=1">
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index, follow">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bree+Serif&family=Montserrat:wght@500;600;700&family=Open+Sans:wght@400;600;700&display=swap">
  <link rel="stylesheet" href="/css/custom.css">
  <script defer src="https://umami.donit.be/script.js" data-website-id="db8988a1-3e5a-4a7e-a31e-788e6ce630af" data-domains="xandria.be"></script>
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="canonical" href="${url}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="${site.title}">
  <meta property="og:title" content="${esc(ogTitle)}">
  ${description ? `<meta property="og:description" content="${esc(description)}">` : ''}
  <meta property="og:locale" content="nl_NL">
  <meta property="og:type" content="${ogType}">
  ${image ? `<meta property="og:image" content="${site.url}${image}">` : ''}
  <meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
  ${image ? `<meta name="twitter:image" content="${site.url}${image}">` : ''}
  <meta name="twitter:title" content="${esc(ogTitle)}">
  ${description ? `<meta name="twitter:description" content="${esc(description)}">` : ''}
  ${head}
</head>
<body class="production">
${icons}
${header(path)}
<main role="main">
${main}
</main>
${footer()}
</body>
</html>
`;
}

// Fixed header: transparent over the tinted page head, white once you scroll.
const menu = [
  ['Over ons', '/over-ons'],
  ['Te huur', '/te-huur'],
  ['Panden gezocht', '/panden'],
  ['Contact', '/contact'],
];

function header(path) {
  const items = menu
    .map(([label, url]) => `<li><a href="${url}"${path.startsWith(url + '/') ? ' aria-current="page"' : ''}>${label}</a></li>`)
    .join('\n        ');
  return `<header class="site-header" id="site-header">
  <div class="container site-header__inner">
    <a href="/" class="site-logo" aria-label="${site.title} – home">
      ${logo}
    </a>

    <button class="site-nav__toggle" id="nav-toggle" aria-controls="site-menu" aria-expanded="false" aria-label="Menu">
      <span></span><span></span><span></span>
    </button>

    <nav class="site-nav" aria-label="Hoofdmenu">
      <ul class="site-menu" id="site-menu">
        ${items}
      </ul>
    </nav>
  </div>
</header>

<script>
(function () {
  var header = document.getElementById('site-header');
  var toggle = document.getElementById('nav-toggle');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toggle.addEventListener('click', function () {
    var open = header.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
})();
</script>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-section">
        <img class="footer-logo" src="/images/logo.svg" alt="${site.title}" width="150" height="66">
        <p>Uw partner in vastgoedontwikkeling en -beheer in Antwerpen en omgeving.</p>
      </div>

      <div class="footer-section">
        <h4>Navigatie</h4>
        <ul class="footer-nav">
          <li><a href="/">Home</a></li>
          <li><a href="/over-ons">Over ons</a></li>
          <li><a href="/te-huur">Te huur</a></li>
          <li><a href="/panden">Panden gezocht</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </div>

      <div class="footer-section">
        <h4>Bedrijfsgegevens</h4>
        <p><strong>Xandria bv</strong></p>
        <p>BTW: BE0472.603.004</p>
      </div>
    </div>

    <p class="footer-bottom">© ${new Date().getFullYear()} ${site.title}. Alle rechten voorbehouden.</p>
  </div>
</footer>`;
}

// Photo carousels (Flickity) + lightbox, see static/js/carousel.js.
export const carouselScripts = `<link rel="stylesheet" href="https://unpkg.com/flickity@2/dist/flickity.min.css">
<script src="https://unpkg.com/flickity@2/dist/flickity.pkgd.min.js"></script>
<script src="/js/carousel.js"></script>`;

// ---------- Pages ----------

// Shown on the homepage and the overview when every listing is rented.
const noneAvailable = (listings) => listings.some((p) => p.status !== 'Verhuurd') ? '' : `<div class="empty-state">
      <p>Op dit moment zijn al onze panden verhuurd. Wilt u als eerste weten wanneer er iets vrijkomt? Neem contact met ons op en laat uw e-mailadres achter, dan laten we het u weten.</p>
      <a class="btn btn--primary" href="/contact">Contact opnemen</a>
    </div>`;

export function home(cards, listings) {
  return `<section class="page-head hero">
  <div class="container hero__inner">
    <div class="hero__text">
      <h1>Welkom bij Xandria</h1>
      <p class="hero__subtitle">Betrouwbaar vastgoed in eigen beheer</p>
      <p>Bij Xandria focussen we op kwalitatieve vastgoedontwikkeling, professioneel beheer en verhuur. Onze expertise ligt in residentiële appartementen en parkeergarages in en rond Antwerpen.</p>
      <p>Als familiebedrijf houden we alles in eigen beheer, zodat u als verkoper of huurder kan rekenen op persoonlijke opvolging, duidelijke communicatie en betrouwbaarheid.</p>
      <div class="btn-row">
        <a class="btn btn--primary" href="/over-ons">Over ons</a>
        <a class="btn btn--outline" href="/te-huur">Te huur</a>
      </div>
    </div>
    ${heroIllustration}
  </div>
</section>

<section class="section">
  <div class="container">
    <h2 class="section-title">Diensten</h2>
    <div class="grid-3">
      <div class="feature-card">
        <div class="icon-badge">${icon('building')}</div>
        <h3>Vastgoedontwikkeling</h3>
        <p>Xandria koopt appartementen en parkeergarages aan en optimaliseert deze waar nodig.</p>
      </div>
      <div class="feature-card">
        <div class="icon-badge">${icon('key')}</div>
        <h3>Verhuur</h3>
        <p>Wij focussen ons op de verhuur van appartementen en parkeergarages in en rond Antwerpen.</p>
      </div>
      <div class="feature-card">
        <div class="icon-badge">${icon('tools')}</div>
        <h3>Vastgoedbeheer</h3>
        <p>Van technisch onderhoud tot financieel beheer: wij houden het volledige vastgoedbeheer in eigen handen en garanderen zo een persoonlijke en kwalitatieve aanpak.</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--alt">
  <div class="container">
    <h2 class="section-title">Te huur</h2>
    ${noneAvailable(listings)}
    <div class="grid-3">
      ${cards.map(propertyCard).join('\n')}
    </div>
    <div class="section-actions">
      <a href="/te-huur" class="btn btn--outline">Bekijk alles</a>
    </div>
  </div>
</section>`;
}

export function notFound() {
  return `<section class="page-head">
  <div class="container container--narrow page-head__center">
    <h1>Pagina niet gevonden</h1>
    <p class="page-head__lead">Deze pagina bestaat niet (meer).</p>
    <div class="btn-row btn-row--center">
      <a class="btn btn--primary" href="/">Naar de homepage</a>
    </div>
  </div>
</section>`;
}

// Plain markdown page (contact). <!-- contact-form --> in the markdown becomes the form.
export function page(p) {
  return `<section class="page-head">
  <div class="container container--narrow page-head__center">
    <h1>${esc(p.title)}</h1>
  </div>
</section>

<section class="section section--tight">
  <div class="container container--narrow prose page-body">
    ${p.html.replace('<!-- contact-form -->', contactForm())}
  </div>
</section>`;
}

export function overOns(p) {
  const valueIcons = { Transparantie: 'eye', Respect: 'people', Zorgvuldigheid: 'shield' };
  return `<section class="page-head">
  <div class="container container--narrow page-head__center">
    <h1>${esc(p.hero_title || p.title)}</h1>
    ${p.hero_subtitle ? `<p class="page-head__subtitle">${esc(p.hero_subtitle)}</p>` : ''}
    ${p.hero_text ? `<p class="page-head__lead">${esc(p.hero_text)}</p>` : ''}
  </div>
</section>

<section class="section">
  <div class="container split">
    <div>
      <h2>${esc(p.about_title || 'Wie we zijn')}</h2>
      ${p.about_text ? `<p class="prose">${esc(p.about_text)}</p>` : ''}
    </div>
    ${p.about_facts ? `<ul class="facts">
      ${p.about_facts.map((f) => `<li>
        <span class="icon-badge">${icon(f.icon)}</span>
        <span><strong>${esc(f.title)}</strong>${esc(f.text)}</span>
      </li>`).join('\n      ')}
    </ul>` : ''}
  </div>
</section>

<section class="section section--alt">
  <div class="container">
    <h2 class="section-title">${esc(p.vision_title || 'Onze visie')}</h2>
    <p class="section-intro">${esc(p.vision_intro)} ${esc(p.vision_subtitle)}</p>
    <div class="grid-3">
      ${(p.vision_values || []).map((v) => `<div class="feature-card">
        <div class="icon-badge">${icon(valueIcons[v.title] || 'check')}</div>
        <h3>${esc(v.title)}</h3>
        <p>${esc(v.description)}</p>
      </div>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="cta-band">
  <div class="container container--narrow">
    <h2>${esc(p.cta_title || 'Contact')}</h2>
    ${p.cta_text ? `<p>${esc(p.cta_text)}</p>` : ''}
    <a href="${esc(p.cta_button_link || '/contact')}" class="btn btn--primary">${esc(p.cta_button_text || 'Neem contact op')}</a>
  </div>
</section>`;
}

export function panden(p) {
  const typeIcons = ['building', 'land', 'tools'];
  return `<section class="page-head">
  <div class="container container--narrow page-head__center">
    <h1>${esc(p.title)}</h1>
    ${p.intro_text ? `<div class="page-head__lead">${md(p.intro_text)}</div>` : ''}
  </div>
</section>

<section class="section">
  <div class="container container--narrow">
    <h2 class="section-title">${esc(p.looking_for_title || 'Welke panden zoeken wij?')}</h2>
    <ul class="type-list">
      ${(p.property_types || []).map((item, i) => `<li>
        <span class="icon-badge">${icon(typeIcons[i] || 'building')}</span>
        <div>${md(item)}</div>
      </li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="section section--alt">
  <div class="container container--narrow">
    <h2 class="section-title">${esc(p.criteria_title || 'Waar letten wij op?')}</h2>
    ${p.criteria_intro ? `<div class="section-intro">${md(p.criteria_intro)}</div>` : ''}
    <ul class="check-grid">
      ${(p.criteria_items || []).map((item) => `<li>${icon('check')}<div>${md(item)}</div></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="cta-band">
  <div class="container container--narrow">
    <h2>${esc(p.cta_title || 'Heeft u een geschikt pand?')}</h2>
    ${p.cta_text ? `<p>${md(p.cta_text)}</p>` : ''}
    <a href="/contact" class="btn btn--primary">Contact opnemen</a>
  </div>
</section>`;
}

// ---------- Te huur ----------

export function listingIndex(listings) {
  return `<section class="page-head">
  <div class="container page-head__center">
    <h1>Te huur</h1>
    <div class="filter-buttons" role="group" aria-label="Filter op status">
      <button class="filter-btn active" data-status="all">Alles</button>
      <button class="filter-btn" data-status="Beschikbaar">Beschikbaar</button>
      <button class="filter-btn" data-status="Binnenkort beschikbaar">Binnenkort beschikbaar</button>
      <button class="filter-btn" data-status="Verhuurd">Verhuurd</button>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${noneAvailable(listings)}
    <div class="grid-3">
    ${listings.map(propertyCard).join('\n')}
    </div>
  </div>
</section>
${carouselScripts}
<script src="/js/filter.js"></script>`;
}

const carouselNav = `<div class="carousel-nav">
      <button class="carousel-prev" type="button" aria-label="Vorige foto">${icon('chevron-left')}</button>
      <button class="carousel-next" type="button" aria-label="Volgende foto">${icon('chevron-right')}</button>
    </div>`;

const carousel = (p) => `<div class="property-carousel">
      ${p.images.map((src) => `<div class="carousel-cell"><img src="${esc(src)}" alt="${esc(p.title)}" loading="lazy"></div>`).join('\n      ')}
    </div>`;

// Rented listings show no carousel, price or link.
function propertyCard(p) {
  const rented = p.status === 'Verhuurd';
  const images = p.images || [];
  const title = rented ? esc(p.title) : `<a href="${p.path}">${esc(p.title)}</a>`;
  return `<article class="property-card">
  <div class="property-image-container${rented ? ' no-carousel' : ''}">
    ${images.length ? carousel(p) : ''}
    ${!rented && images.length > 1 ? carouselNav : ''}
    <span class="status-badge status-${slug(p.status)}">${esc(p.status)}</span>
  </div>

  <div class="property-card__body">
    <h3 class="property-card__title">${title}</h3>
    ${specs(p)}
    ${rented ? '' : `<div class="property-card__footer">
      ${p.price ? `<span class="property-price">€${esc(p.price)}<small>/maand</small></span>` : ''}
      <a href="${p.path}" class="btn btn--primary btn--small">Meer info</a>
    </div>`}
  </div>
</article>`;
}

// Key facts of a listing as icon + label.
function specs(p) {
  const typeIcons = { Appartement: 'building', Huis: 'home', Kantoor: 'office', Garage: 'garage' };
  const li = (ic, text) => `<li>${icon(ic)}${text}</li>`;
  return `<ul class="specs">
  ${[
    p.property_type && li(typeIcons[p.property_type] || 'building', esc(p.property_type)),
    p.surface && li('area', `${esc(p.surface)} m²`),
    p.gemeente && li('pin', esc(p.gemeente)),
    p.bedrooms && li('bed', `${esc(p.bedrooms)} ${Number(p.bedrooms) === 1 ? 'slaapkamer' : 'slaapkamers'}`),
    p.garden && li('tree', 'Tuin'),
    p.balcony && li('balcony', 'Balkon'),
  ].filter(Boolean).join('\n  ')}
</ul>`;
}

// Optional extra facts in the sidebar, in this order.
const detailKeys = ['epc', 'staat', 'beglazing', 'verwarming', 'water', 'mobiscore', 'keuken', 'badkamer', 'parkeerplaats', 'lift', 'verdieping', 'huisdieren'];

export function listing(p) {
  const images = p.images || [];
  const details = detailKeys.filter((k) => p[k]);
  const label = (k) => (k === 'epc' ? 'EPC' : k[0].toUpperCase() + k.slice(1));
  return `<section class="page-head page-head--compact">
  <div class="container">
    <a class="back-link" href="/te-huur">${icon('arrow-left')}Terug naar overzicht</a>
    <h1>${esc(p.title)}</h1>
  </div>
</section>

<section class="section section--tight">
  <div class="container listing-layout">
    <div class="listing-main">
      ${images.length ? `<div class="property-image-container listing-gallery">
        ${carousel(p)}
        ${images.length > 1 ? carouselNav : ''}
      </div>` : ''}

      <div class="listing-description">
        <h2>Beschrijving</h2>
        <div class="prose">${p.html}</div>
      </div>
    </div>

    <aside class="listing-sidebar">
      <div class="sidebar-card">
        <span class="status-badge status-${slug(p.status)}">${esc(p.status)}</span>
        ${p.price ? `<p class="property-price">€${esc(p.price)}<small>/maand</small></p>` : ''}
        ${p.vaste_kosten ? `<p class="sidebar-meta"><strong>Vaste kosten:</strong> €${esc(p.vaste_kosten)}/maand</p>` : ''}
        ${p.beschikbaar_vanaf ? `<p class="sidebar-meta"><strong>Beschikbaar vanaf:</strong> ${new Date(p.beschikbaar_vanaf).toLocaleDateString('nl-NL', { dateStyle: 'long' })}</p>` : ''}
        ${specs(p)}
        <a href="/contact" class="btn btn--primary btn--block">Contact opnemen</a>
      </div>

      ${details.length ? `<div class="sidebar-card">
        <h3>Kenmerken</h3>
        <ul class="detail-list">
          ${details.map((k) => `<li>${icon('check')}<span><strong>${label(k)}:</strong> ${esc(p[k])}</span></li>`).join('')}
        </ul>
      </div>` : ''}

      ${p.address ? `<div class="sidebar-card sidebar-card--map">
        <iframe width="100%" height="250" loading="lazy" allowfullscreen title="Kaart: ${esc(p.address)}"
          src="https://maps.google.com/maps?q=${encodeURIComponent(p.address)}&amp;output=embed"></iframe>
      </div>` : ''}
    </aside>
  </div>
</section>
${carouselScripts}`;
}

// ---------- Contact form ----------

// Posts to Web3Forms (https://web3forms.com), which emails the submission.
function contactForm() {
  if (!site.web3formsAccessKey) return '';
  return `<form id="contact-form" class="contact-form" action="https://api.web3forms.com/submit" method="POST">
    <input type="hidden" name="access_key" value="${site.web3formsAccessKey}">
    <input type="hidden" name="subject" value="Nieuw bericht via xandria.be">
    <input type="hidden" name="from_name" value="Xandria website">
    <!-- Honeypot field - hidden from humans, bots will fill it -->
    <div class="form-group hp-field" aria-hidden="true">
      <input type="text" id="website" name="website" autocomplete="off" tabindex="-1">
      <label for="website">Website</label>
    </div>
    <!-- Timestamp for timing-based spam detection -->
    <input type="hidden" name="_timestamp" id="form-timestamp" value="">

    <div class="form-row">
      <div class="form-group">
        <input type="text" id="voornaam" name="voornaam" placeholder=" " required>
        <label for="voornaam">Voornaam<span class="req-star">*</span></label>
      </div>
      <div class="form-group">
        <input type="text" id="achternaam" name="achternaam" placeholder=" " required>
        <label for="achternaam">Achternaam<span class="req-star">*</span></label>
      </div>
    </div>

    <div class="form-group">
      <input type="email" id="email" name="email" placeholder=" " required>
      <label for="email">E-mail<span class="req-star">*</span></label>
    </div>

    <div class="form-group">
      <input type="tel" id="telefoon" name="telefoon" placeholder=" ">
      <label for="telefoon">Telefoon</label>
    </div>

    <div class="form-group">
      <textarea id="bericht" name="bericht" placeholder=" " required></textarea>
      <label for="bericht">Bericht<span class="req-star">*</span></label>
    </div>

    <div class="form-group">
      <button type="submit" class="btn-cta">Verstuur</button>
    </div>

    <div id="form-status" aria-live="polite"></div>
  </form>

  <script src="/js/contact-form.js" defer></script>`;
}

// ---------- SVG ----------

// Homepage hero: two apartment buildings whose roofs are the two roof lines of the logo.
const heroIllustration = `<svg class="hero-illustration" viewBox="0 0 520 300" role="img" aria-label="Illustratie van appartementsgebouwen">
  <circle cx="470" cy="66" r="26" fill="#fff"/>
  <rect x="120" y="110" width="140" height="160" fill="#99c5ff"/><polygon points="110,116 190,50 270,116" fill="#99c5ff"/>
  <g fill="#fff"><rect x="136" y="128" width="22" height="24"/><rect x="172" y="128" width="22" height="24"/><rect x="136" y="164" width="22" height="24"/><rect x="172" y="164" width="22" height="24"/><rect x="136" y="200" width="22" height="24"/><rect x="172" y="200" width="22" height="24"/><circle cx="178" cy="94" r="7"/></g>
  <rect x="210" y="110" width="140" height="160" fill="#1800ad"/><polygon points="200,116 280,50 360,116" fill="#1800ad"/>
  <g fill="#fff"><circle cx="280" cy="90" r="9"/>
    <rect x="226" y="126" width="26" height="24"/><rect x="268" y="126" width="26" height="24"/><rect x="310" y="126" width="26" height="24"/>
    <rect x="226" y="162" width="26" height="24"/><rect x="268" y="162" width="26" height="24"/><rect x="310" y="162" width="26" height="24"/>
    <rect x="226" y="198" width="26" height="24"/><rect x="268" y="198" width="26" height="24"/><rect x="310" y="198" width="26" height="24"/>
    <rect x="222" y="244" width="36" height="26"/><rect x="304" y="244" width="36" height="26"/></g>
  <g fill="#99c5ff"><rect x="220" y="152" width="120" height="5"/><rect x="220" y="188" width="120" height="5"/><rect x="220" y="224" width="120" height="5"/><rect x="268" y="236" width="26" height="34"/></g>
  <rect x="370" y="140" width="110" height="130" fill="#fff"/>
  <g fill="#1800ad"><rect x="382" y="156" width="22" height="18"/><rect x="414" y="156" width="22" height="18"/><rect x="446" y="156" width="22" height="18"/><rect x="382" y="184" width="22" height="18"/><rect x="414" y="184" width="22" height="18"/><rect x="446" y="184" width="22" height="18"/><rect x="382" y="212" width="22" height="18"/><rect x="414" y="212" width="22" height="18"/><rect x="446" y="212" width="22" height="18"/><rect x="414" y="240" width="22" height="30"/></g>
  <rect x="69" y="236" width="6" height="34" fill="#1800ad"/><circle cx="72" cy="222" r="30" fill="#99c5ff"/>
  <line x1="20" y1="270" x2="510" y2="270" stroke="#1800ad" stroke-width="3"/>
</svg>`;

// Line icon sprite, included once per page. Use an icon with ${icon('pin')}.
// Style: 24px grid, 1.6 stroke, round caps, like the icons in the brandguide.
const icons = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 6 9 7 9-7M3 19l6.5-6.5M21 19l-6.5-6.5"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 3.5h3.2l1.6 4.2-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4.2 1.6V17a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3 5.5a2 2 0 0 1 2-2z"/></symbol>
  <symbol id="i-building" viewBox="0 0 24 24"><path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h7A1.5 1.5 0 0 1 15 4.5V21M15 9h3.5a1.5 1.5 0 0 1 1.5 1.5V21M3 21h18M8.5 7.5h3M8.5 11.5h3M8.5 15.5h3M17.5 13.5v.01M17.5 17v.01"/></symbol>
  <symbol id="i-key" viewBox="0 0 24 24"><circle cx="8" cy="15.5" r="4.5"/><path d="M11.2 12.3 20 3.5M17 6.5l2.5 2.5M14.5 9l2 2"/></symbol>
  <symbol id="i-tools" viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></symbol>
  <symbol id="i-area" viewBox="0 0 24 24"><path d="M3.5 9V3.5H9M20.5 9V3.5H15M3.5 15v5.5H9M20.5 15v5.5H15"/></symbol>
  <symbol id="i-bed" viewBox="0 0 24 24"><path d="M3 19V5.5M3 15h18v4M21 15v-2.5a3 3 0 0 0-3-3h-7.5V15"/><circle cx="6.8" cy="11.6" r="1.8"/></symbol>
  <symbol id="i-tree" viewBox="0 0 24 24"><path d="M12 21v-5M8.5 21h7M7 16a4 4 0 0 1-.6-7.95 5.6 5.6 0 0 1 11.2 0A4 4 0 0 1 17 16z"/></symbol>
  <symbol id="i-balcony" viewBox="0 0 24 24"><path d="M6.5 13.5v-9A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5v9M6.5 17.5V21h11v-3.5M9.5 7h1M13.5 7h1M10.5 13.5V10h3v3.5M3.5 13.5h17v4h-17zM8 13.5v4M12 13.5v4M16 13.5v4"/></symbol>
  <symbol id="i-garage" viewBox="0 0 24 24"><path d="M3 21V9.5L12 4l9 5.5V21M7 21v-8.5h10V21M7 15.5h10M7 18.5h10"/></symbol>
  <symbol id="i-office" viewBox="0 0 24 24"><rect x="3" y="7.5" width="18" height="12.5" rx="1.5"/><path d="M8.5 7.5v-2A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5v2M3 12.5h18"/></symbol>
  <symbol id="i-land" viewBox="0 0 24 24"><path d="M3 20.5h18M4.5 20.5l3-6h9l3 6M9.5 14.5V7l5-3v10.5M11.5 9.5h1"/></symbol>
  <symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></symbol>
  <symbol id="i-people" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M15.5 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.2a6.5 6.5 0 0 1 4 5.8"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
  <symbol id="i-arrow-left" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>
  <symbol id="i-chevron-left" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
  <symbol id="i-chevron-right" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
</svg>`;
