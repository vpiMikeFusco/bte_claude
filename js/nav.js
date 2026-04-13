// nav.js — injects shared nav + footer. __ROOT__ is replaced at runtime
// so links resolve correctly from both / and /pages/

const NAV_HTML = `
<a class="skip-link" href="#main-content">Skip to main content</a>
<nav class="site-nav" role="navigation" aria-label="Main navigation">
  <a class="nav-logo" href="__ROOT__index.html" aria-label="Bert Thomas Electric home">
    <div class="nav-mark" aria-hidden="true">BTE</div>
    <div class="nav-name">Bert Thomas Electric<small>Since 1939 · Toronto</small></div>
  </a>
  <div class="nav-links" id="nav-links">
    <a href="__ROOT__index.html" data-page="home">Home</a>
    <a href="__ROOT__pages/products.html" data-page="products">Products</a>
    <a href="__ROOT__pages/services.html" data-page="services">Services</a>
    <a href="__ROOT__pages/about.html" data-page="about">About</a>
    <a href="__ROOT__pages/contact.html" class="nav-cta" data-page="contact">Get a Quote</a>
  </div>
  <button class="nav-hamburger" id="nav-hamburger" aria-label="Open menu" aria-expanded="false">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <line x1="3" y1="6" x2="21" y2="6"/>
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  </button>
</nav>
`;

const FOOTER_HTML = `
<footer class="site-footer" role="contentinfo">
  <div class="footer-main">
    <div class="footer-brand">
      <h3>Bert Thomas Electric</h3>
      <p>Toronto's electric motor specialists since 1939. Sales, service, and repair for all makes and sizes.</p>
      <div class="footer-contact-line">
        <a href="tel:4167463200">(416) 746-3200</a><br>
        <a href="tel:18777463207">1-877-746-3207</a> Toll Free
      </div>
    </div>
    <div class="footer-col">
      <h4>Products</h4>
      <a href="__ROOT__pages/products.html">Motors (A/C)</a>
      <a href="__ROOT__pages/products.html">Motors (D/C)</a>
      <a href="__ROOT__pages/products.html">Pumps</a>
      <a href="__ROOT__pages/products.html">Drives / VFDs</a>
      <a href="__ROOT__pages/products.html">Full catalogue</a>
    </div>
    <div class="footer-col">
      <h4>Services</h4>
      <a href="__ROOT__pages/services.html">Repairs &amp; Rewinds</a>
      <a href="__ROOT__pages/services.html">Machine Shop</a>
      <a href="__ROOT__pages/services.html">Warranty Work</a>
      <a href="__ROOT__pages/services.html">Water Agitators</a>
    </div>
    <div class="footer-col">
      <h4>Company</h4>
      <a href="__ROOT__pages/about.html">About us</a>
      <a href="__ROOT__pages/contact.html">Contact</a>
      <a href="__ROOT__pages/contact.html">Get a quote</a>
    </div>
  </div>
  <div class="footer-bottom">
    <span>&copy; 2026 Bert Thomas Electric LTD. All rights reserved.</span>
    <div class="easa-badge"><div class="easa-dot"></div>EASA Certified Member</div>
  </div>
</footer>
`;

function injectNav() {
  const inPages = window.location.pathname.includes('/pages/');
  const root = inPages ? '../' : './';
  const navHtml   = NAV_HTML.replace(/__ROOT__/g, root);
  const footerHtml = FOOTER_HTML.replace(/__ROOT__/g, root);

  const navWrap = document.getElementById('nav-wrap');
  if (navWrap) navWrap.innerHTML = navHtml;

  const footerWrap = document.getElementById('footer-wrap');
  if (footerWrap) footerWrap.innerHTML = footerHtml;

  // Highlight active page in nav
  const path = window.location.pathname;
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    const pg = a.dataset.page;
    if (pg === 'home' && (path === '/' || path.endsWith('index.html'))) {
      a.classList.add('active');
    } else if (pg !== 'home' && path.includes(pg)) {
      a.classList.add('active');
    }
  });

  // Mobile hamburger
  const ham   = document.getElementById('nav-hamburger');
  const links = document.getElementById('nav-links');
  if (ham && links) {
    ham.addEventListener('click', () => {
      const open = links.getAttribute('data-open') === '1';
      if (!open) {
        links.setAttribute('data-open', '1');
        Object.assign(links.style, {
          display: 'flex', flexDirection: 'column',
          position: 'absolute', top: '62px', left: '0', right: '0',
          background: 'var(--navy)', padding: '12px 20px 20px',
          borderBottom: '3px solid var(--orange)', zIndex: '199'
        });
        ham.setAttribute('aria-expanded', 'true');
      } else {
        links.removeAttribute('data-open');
        links.removeAttribute('style');
        ham.setAttribute('aria-expanded', 'false');
      }
    });
    // Close menu on link click
    links.addEventListener('click', e => {
      if (e.target.tagName === 'A') {
        links.removeAttribute('data-open');
        links.removeAttribute('style');
        ham.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', injectNav);
