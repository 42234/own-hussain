/* StylePoint Affiliate - shared UI, SVG icons, cart (save-for-later) and effects */
(function () {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const CART_KEY = 'neon_cart';
  const money = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const escapeHTML = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const prefersReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const coarsePointer = !!(window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches);
  const networkInfo = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const lowPower = prefersReduced || coarsePointer
    || !!(networkInfo && (networkInfo.saveData || /^(slow-2g|2g|3g)$/i.test(String(networkInfo.effectiveType || ''))))
    || (Number(navigator.deviceMemory) > 0 && Number(navigator.deviceMemory) <= 4)
    || (Number(navigator.hardwareConcurrency) > 0 && Number(navigator.hardwareConcurrency) <= 4);

  /* ---------- SVG icon set ---------- */
  const ICONS = {
    cart: '<path d="M6 6h15l-1.5 8.5a2 2 0 0 1-2 1.5H9a2 2 0 0 1-2-1.6L5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
    truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14-5l-2 2M4 13a8 8 0 0 0 14 5l2-2"/><path d="M4 4v5h5M20 20v-5h-5"/>',
    headset: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M20 19a4 4 0 0 1-4 3h-2"/>',
    bolt: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    tag: '<path d="M3 12l9-9h9v9l-9 9z"/><circle cx="16" cy="8" r="1.4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    sparkles: '<path d="M12 3l1.7 4.6L18 9l-4.3 1.4L12 15l-1.7-4.6L6 9l4.3-1.4z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-6 6-3-2-4 4"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    // category icons
    tech: '<rect x="3" y="6" width="18" height="11" rx="2"/><path d="M2 20h20"/>',
    audio: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    fitness: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
    gaming: '<path d="M6 9h12a4 4 0 0 1 4 4l-1 4a2 2 0 0 1-3 1l-2-2H8l-2 2a2 2 0 0 1-3-1l-1-4a4 4 0 0 1 4-4z"/><path d="M8 12v2M7 13h2M16 12.5h.01M18 14h.01"/>',
    wearables: '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3"/>',
    beauty: '<path d="M12 3l1.7 4.6L18 9l-4.3 1.4L12 15l-1.7-4.6L6 9l4.3-1.4z"/><path d="M6 16l.9 2.4L9 19l-2.1.6L6 22l-.9-2.4L3 19l2.1-.6z"/>',
    'smart-home': '<path d="M4 11a2 2 0 0 1 4 0v2h8v-2a2 2 0 0 1 4 0v6H4z"/><path d="M6 17v2M18 17v2M8 8V6a4 4 0 0 1 8 0v2"/>',
    clothing: '<path d="M8 4l-4 3 2 4 2-1v10h8V10l2 1 2-4-4-3a3 3 0 0 1-6 0z"/>',
    // socials
    x: '<path d="M4 4l16 16M20 4L4 20"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/>',
    youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10 9.5l5 2.5-5 2.5z"/>',
    tiktok: '<path d="M9 18a3 3 0 1 0 3-3V5c1 2 3 3 5 3"/>'
  };

  function icon(name, cls = '') {
    const body = ICONS[name] || ICONS.tag;
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  /* ---------- Product line-art ---------- */
  const ART = {
    headphones: '<path d="M12 40V30a20 20 0 0 1 40 0v10"/><rect x="6" y="36" width="12" height="18" rx="5"/><rect x="46" y="36" width="12" height="18" rx="5"/>',
    chair: '<path d="M20 8h24v22H20z"/><path d="M16 30h32l-3 10H19z"/><path d="M24 40v14M40 40v14M20 54h8M36 54h8"/>',
    keyboard: '<rect x="8" y="20" width="48" height="24" rx="4"/><path d="M14 28h2M20 28h2M26 28h2M32 28h2M38 28h2M44 28h2M50 28h2M16 34h2M22 34h2M28 34h2M34 34h2M40 34h2M46 34h2M24 38h16"/>',
    watch: '<rect x="20" y="18" width="24" height="28" rx="6"/><path d="M24 18l2-8h12l2 8M24 46l2 8h12l2-8M32 27v6l4 2"/>',
    projector: '<rect x="10" y="22" width="36" height="22" rx="4"/><circle cx="36" cy="33" r="6"/><path d="M18 33h4M10 28v10M46 44l8 6M54 50l-4 4"/>',
    earbuds: '<rect x="18" y="34" width="28" height="18" rx="6"/><path d="M24 34V24a4 4 0 0 1 4-4M40 34V24a4 4 0 0 0-4-4"/><circle cx="26" cy="24" r="4"/><circle cx="38" cy="24" r="4"/>',
    bands: '<path d="M14 40c0-10 8-18 18-18s18 8 18 18-8 14-18 14S14 50 14 40z"/><path d="M20 40c0-6 5-12 12-12s12 6 12 12-5 8-12 8-12-2-12-8z"/>',
    camera: '<rect x="8" y="20" width="48" height="30" rx="5"/><circle cx="32" cy="35" r="9"/><circle cx="32" cy="35" r="4"/><path d="M18 20l3-6h10l3 6M46 26h4"/>',
    speaker: '<rect x="20" y="10" width="24" height="44" rx="8"/><circle cx="32" cy="40" r="7"/><circle cx="32" cy="40" r="2.5"/><path d="M27 20h10M27 25h10"/>',
    skincare: '<rect x="22" y="24" width="20" height="32" rx="5"/><path d="M28 24v-5h8v5M26 10h12v9H26zM30 10V6h4v4"/><path d="M32 34v8M28 38h8"/>',
    vacuum: '<circle cx="32" cy="34" r="18"/><circle cx="32" cy="34" r="7"/><path d="M50 34h8M46 20l4-4M18 48l-4 4"/>',
    monitor: '<rect x="8" y="12" width="48" height="30" rx="3"/><path d="M28 42v8M36 42v8M22 52h20M14 20h20M14 26h14"/>',
    ring: '<circle cx="32" cy="36" r="14"/><circle cx="32" cy="36" r="9"/><path d="M32 22l-6-8h12z"/>',
    tshirt: '<path d="M22 12l-12 8 6 12 6-3v21h20V29l6 3 6-12-12-8a8 8 0 0 1-20 0z"/>',
    hoodie: '<path d="M22 14l-10 7 5 11 5-2v20h20V30l5 2 5-11-10-7"/><path d="M22 14a10 10 0 0 0 20 0M27 34h10M27 39h10M26 50v-6h12v6"/>',
    sneaker: '<path d="M8 46c0-8 4-12 10-14l6-8 8 4 4 8 14 6c4 2 6 4 6 8v6H8z"/><path d="M8 48h48M20 38l6 6M28 34l6 6"/>',
    cap: '<path d="M12 34a20 20 0 0 1 40 0"/><path d="M12 34h34c6 0 8 4 8 8H12z"/><path d="M20 34v-4a12 12 0 0 1 24 0"/>'
  };

  function art(name) {
    const body = ART[name] || ART.tag || ART['monitor'];
    return `<svg class="pm-art" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  /* ---------- Stars ---------- */
  function stars(rating) {
    let out = '';
    for (let i = 1; i <= 5; i++) {
      out += `<svg class="star${i <= Math.round(rating) ? ' is-on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`;
    }
    return `<span class="stars" aria-label="${rating} out of 5">${out}</span>`;
  }

  function productMedia(p, extraClass = '') {
    const g1 = p.colors ? p.colors[0] : '#7c5cff';
    const g2 = p.colors ? p.colors[1] : '#a78bfa';
    const images = Array.isArray(p.images) ? p.images.filter(Boolean) : [];
    const hasPhoto = images.length > 0;
    const alt = String(p.title || '').replace(/"/g, '&quot;');
    const photo = hasPhoto
      ? `<img class="pm-img" data-media="${images[0]}" alt="${alt}" loading="lazy" decoding="async">`
      : '';
    const videoBadge = p.video ? `<span class="pm-video-badge">${icon('play')} Video</span>` : '';
    return `<div class="product-media ${hasPhoto ? 'has-photo' : ''} ${extraClass}" style="--g1:${g1};--g2:${g2}">
      <span class="pm-orb pm-orb-1"></span>
      <span class="pm-orb pm-orb-2"></span>
      ${photo}
      ${art(p.art)}
      ${videoBadge}
      <span class="pm-sheen"></span>
    </div>`;
  }

  function hydrateMedia(root) {
    if (window.MEDIA && typeof window.MEDIA.hydrate === 'function') return window.MEDIA.hydrate(root || document);
    return Promise.resolve();
  }

  function productCard(p, index = 0) {
    const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const buy = p.affiliateUrl || '#';
    return `<article class="product-card reveal" style="transition-delay:${(index % 4) * 70}ms" data-tilt>
      <a class="product-media-link" href="product.html?id=${encodeURIComponent(p.id)}" aria-label="View ${p.title}">
        ${productMedia(p)}
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        ${discount ? `<span class="product-discount">-${discount}%</span>` : ''}
        <span class="product-quick">${icon('eye')} Quick view</span>
      </a>
      <div class="product-body">
        <span class="product-cat">${p.categoryLabel || p.category}</span>
        <h3 class="product-title"><a href="product.html?id=${encodeURIComponent(p.id)}">${p.title}</a></h3>
        <div class="product-rating">${stars(p.rating)}<span class="review-count">(${p.reviews || 0})</span></div>
        <div class="product-foot">
          <div class="product-price">
            <span class="now">${money(p.price)}</span>
            ${p.oldPrice ? `<span class="was">${money(p.oldPrice)}</span>` : ''}
          </div>
        </div>
        <div class="product-actions">
          <a class="btn btn-primary btn-sm buy-link" data-buy-id="${escapeHTML(p.id)}" href="${buy}" target="_blank" rel="noopener sponsored">Buy now ${icon('arrow')}</a>
          <button class="add-btn" data-add-to-cart="${p.id}" aria-label="Save ${p.title} for later" title="Save for later">${icon('plus')}</button>
        </div>
      </div>
    </article>`;
  }

  /* ---------- Cart (save for later) ---------- */
  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { return {}; }
  }
  function setCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
    renderCart();
  }
  function cartCount() { return Object.keys(getCart()).length; }

  function addToCart(id) {
    const cart = getCart();
    const p = window.CATALOG ? window.CATALOG.getProduct(id) : null;
    if (cart[id]) {
      toast(`“${p ? p.title : 'Item'}” is already saved.`, 'info');
      return;
    }
    cart[id] = 1;
    setCart(cart);
    toast(`Saved “${p ? p.title : 'Item'}” for later.`, 'success');
    bumpCartButton();
  }
  function removeFromCart(id) {
    const cart = getCart();
    delete cart[id];
    setCart(cart);
  }

  function injectCart() {
    if ($('#cartDrawer')) return;
    const root = document.createElement('div');
    root.innerHTML = `
      <div class="cart-overlay" data-cart-close></div>
      <aside class="cart-drawer" id="cartDrawer" aria-label="Saved items">
        <header class="cart-head">
          <div>
            <span class="cart-eyebrow">Saved for later</span>
            <h3>Your bag</h3>
          </div>
          <button class="icon-btn" data-cart-close aria-label="Close bag">${icon('close')}</button>
        </header>
        <div class="cart-items" id="cartItems"></div>
        <footer class="cart-foot">
          <div class="cart-subtotal"><span>Items saved</span><strong id="cartSavedCount">0</strong></div>
          <p class="cart-note">Your bag keeps items for later. Complete your purchase via each affiliate Buy Now link.</p>
          <a class="btn btn-ghost btn-block" href="category.html">Continue shopping</a>
        </footer>
      </aside>
      <div class="toast-root" id="toastRoot"></div>`;
    document.body.appendChild(root);
  }

  function renderCart() {
    const items = $('#cartItems');
    if (!items) return;
    const cart = getCart();
    const ids = Object.keys(cart);
    if (!ids.length) {
      items.innerHTML = `<div class="cart-empty">
        <div class="cart-empty-icon">${icon('heart')}</div>
        <p>Your bag is empty.</p>
        <a class="btn btn-ghost" href="category.html">Start browsing</a>
      </div>`;
    } else {
      items.innerHTML = ids.map((id) => {
        const p = window.CATALOG ? window.CATALOG.getProduct(id) : null;
        if (!p) return '';
        const images = Array.isArray(p.images) ? p.images.filter(Boolean) : [];
        const thumb = images.length
          ? `<img class="cart-thumb-img" data-media="${images[0]}" alt="" loading="lazy" decoding="async">`
          : art(p.art);
        return `<div class="cart-item">
          <div class="cart-thumb${images.length ? ' has-photo' : ''}" style="--g1:${p.colors[0]};--g2:${p.colors[1]}">${thumb}</div>
          <div class="cart-item-info">
            <a href="product.html?id=${p.id}" class="cart-item-title">${p.title}</a>
            <span class="cart-item-price">${money(p.price)}</span>
            <a class="cart-buy" data-buy-id="${escapeHTML(p.id)}" href="${p.affiliateUrl || '#'}" target="_blank" rel="noopener sponsored">Buy now ${icon('arrow')}</a>
          </div>
          <button class="cart-remove" data-remove-from-cart="${id}" aria-label="Remove ${p.title}">${icon('close')}</button>
        </div>`;
      }).join('');
    }
    const count = cartCount();
    const saved = $('#cartSavedCount');
    if (saved) saved.textContent = count;
    $$('[data-cart-count]').forEach((el) => { el.textContent = count; el.classList.toggle('is-empty', count === 0); });
  }

  function openCart() { document.body.classList.add('cart-open'); }
  function closeCart() { document.body.classList.remove('cart-open'); }
  function bumpCartButton() {
    $$('[data-cart-toggle]').forEach((b) => {
      b.classList.remove('is-bump');
      void b.offsetWidth;
      b.classList.add('is-bump');
    });
  }

  /* ---------- Toasts ---------- */
  function toast(message, type = 'success') {
    const root = $('#toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<span class="toast-icon">${type === 'success' ? icon('check') : icon('bolt')}</span><span>${message}</span>`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => {
      el.classList.remove('is-in');
      setTimeout(() => el.remove(), 320);
    }, 2800);
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const el = $('[data-site-footer]');
    if (!el) return;
    const socials = ['x', 'instagram', 'youtube', 'tiktok']
      .map(s => `<a href="#" aria-label="${s}">${icon(s)}</a>`).join('');
    const cats = (window.CATALOG && typeof window.CATALOG.getCategories === 'function')
      ? window.CATALOG.getCategories().slice(0, 3)
      : [];
    const catLinks = cats.map(c => `<a href="category.html?cat=${encodeURIComponent(c.slug)}">${escapeHTML(c.label)}</a>`).join('');
    el.innerHTML = `<div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="index.html"><span class="brand-mark">S</span><span class="brand-text">StylePoint</span></a>
          <p>A modern affiliate storefront curating the best tech, home, fitness, beauty and clothing finds — quality first, always.</p>
          <div class="socials">${socials}</div>
        </div>
        <div class="footer-col">
          <h4>Shop</h4>
          <a href="category.html">All products</a>
          ${catLinks}
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <a href="index.html">About us</a>
          <a href="index.html#featured">Deals</a>
          <a href="admin.html">Admin</a>
          <a href="#">Careers</a>
        </div>
        <div class="footer-col">
          <h4>Support</h4>
          <a href="#">Shipping</a>
          <a href="#">Returns</a>
          <a href="#">Privacy policy</a>
          <a href="#">Contact</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 StylePoint Affiliate. All rights reserved.</span>
        <div class="footer-legal">
          <a href="#">Privacy</a><a href="#">Terms</a><a href="#">Cookies</a>
        </div>
        <div class="footer-pay">
          <span class="pay-badge">VISA</span>
          <span class="pay-badge">MC</span>
          <span class="pay-badge">AMEX</span>
          <span class="pay-badge">PAYPAL</span>
        </div>
      </div>
      <div class="footer-wordmark" aria-hidden="true">STYLEPOINT</div>
    </div>`;
  }

  /* ---------- Effects ---------- */
  let revealObserver;
  let countObserver;

  function initReveal() {
    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
            if (entry.target.style.transitionDelay) {
              const el = entry.target;
              setTimeout(() => { el.style.transitionDelay = ''; }, 1000);
            }
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
    }
    refreshReveal();
  }

  function refreshReveal() {
    $$('.reveal:not(.is-visible)').forEach((el) => {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('is-visible');
    });
    $$('[data-count]:not([data-counted])').forEach((el) => {
      if (countObserver) countObserver.observe(el);
      else animateCount(el);
    });
  }

  function animateCount(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const dur = 1400;
    const start = performance.now();
    const decimals = (String(target).split('.')[1] || '').length;
    if (lowPower) {
      const finalValue = decimals ? target.toFixed(decimals) : Math.round(target).toLocaleString('en-US');
      el.textContent = prefix + finalValue + suffix;
      return;
    }
    function tick(now) {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      const shown = decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US');
      el.textContent = prefix + shown + suffix;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initHeader() {
    const header = $('.site-header');
    const progress = $('#scrollProgress');
    let maxScroll = 0;
    let ticking = false;
    const measure = () => { maxScroll = document.documentElement.scrollHeight - window.innerHeight; };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        if (header) header.classList.toggle('is-scrolled', y > 12);
        if (progress) progress.style.transform = `scaleX(${maxScroll > 0 ? Math.min(y / maxScroll, 1) : 0})`;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    let measureRaf = 0;
    const queueMeasure = () => {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        measure();
        onScroll();
      });
    };
    window.addEventListener('resize', queueMeasure, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(queueMeasure).observe(document.body);
    }
    measure();
    onScroll();

    const toggle = $('[data-nav-toggle]');
    if (toggle && header) {
      toggle.innerHTML = '<span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span>';

      let overlay = $('.nav-overlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'nav-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        document.body.appendChild(overlay);
      }

      const setNav = (open) => {
        header.classList.toggle('nav-open', open);
        document.body.classList.toggle('nav-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        overlay.setAttribute('aria-hidden', String(!open));
      };

      toggle.addEventListener('click', () => setNav(!header.classList.contains('nav-open')));
      overlay.addEventListener('click', () => setNav(false));
      $$('.nav-links a').forEach((a) => a.addEventListener('click', () => setNav(false)));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && header.classList.contains('nav-open')) setNav(false);
      });
      const desktop = window.matchMedia('(min-width: 861px)');
      const syncNavViewport = () => { if (desktop.matches) setNav(false); };
      if (desktop.addEventListener) desktop.addEventListener('change', syncNavViewport);
      else if (desktop.addListener) desktop.addListener(syncNavViewport);
    }

    const path = location.pathname.split('/').pop() || 'index.html';
    $$('.nav-links a').forEach((a) => {
      const href = a.getAttribute('href');
      if (href && href.split('?')[0] === path) a.classList.add('is-active');
    });
  }

  function initTilt() {
    if (lowPower) return;
    const strength = 8;
    let raf = 0;
    let event = null;
    let current = null;
    const reset = (el) => {
      if (!el) return;
      el.style.transform = '';
      el.classList.remove('is-tilting');
    };
    document.addEventListener('pointermove', (e) => {
      event = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const card = event.target.closest('[data-tilt]');
        if (current && current !== card) reset(current);
        current = card;
        if (!card) return;
        const r = card.getBoundingClientRect();
        const px = (event.clientX - r.left) / r.width - 0.5;
        const py = (event.clientY - r.top) / r.height - 0.5;
        card.classList.add('is-tilting');
        card.style.transform = `perspective(900px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg) translateY(-4px)`;
      });
    }, { passive: true });
  }

  function initRipple() {
    if (lowPower) return;
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('.btn, .add-btn, .category-card, .filter-chip');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const ink = document.createElement('span');
      ink.className = 'ripple';
      const size = Math.max(r.width, r.height);
      ink.style.width = ink.style.height = size + 'px';
      ink.style.left = (e.clientX - r.left - size / 2) + 'px';
      ink.style.top = (e.clientY - r.top - size / 2) + 'px';
      btn.appendChild(ink);
      setTimeout(() => ink.remove(), 650);
    });
  }

  function initCart() {
    injectCart();
    renderCart();
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-cart-toggle]')) { e.preventDefault(); openCart(); }
      if (e.target.closest('[data-cart-close]')) { e.preventDefault(); closeCart(); }
      const add = e.target.closest('[data-add-to-cart]');
      if (add) { e.preventDefault(); addToCart(add.getAttribute('data-add-to-cart')); }
      const rem = e.target.closest('[data-remove-from-cart]');
      if (rem) { e.preventDefault(); removeFromCart(rem.getAttribute('data-remove-from-cart')); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCart(); });
  }

  function initAmbient() {
    if (document.querySelector('.ambient-stage')) return;
    if (lowPower) return;
    const stage = document.createElement('div');
    stage.className = 'ambient-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<span class="orb orb-1"></span><span class="orb orb-2"></span><span class="orb orb-3"></span><span class="sheen"></span>';
    document.body.prepend(stage);
  }

  function renderAnnouncements() {
    const bar = document.querySelector('.announce-bar');
    const track = bar && bar.querySelector('.marquee-track');
    if (!bar || !track) return;
    const updates = (window.CATALOG && window.CATALOG.getUpdates) ? window.CATALOG.getUpdates() : [];
    const key = updates.map((u) => String(u.id || '') + ':' + String(u.text || '')).join('|');
    if (key === announcementsKey) return;
    announcementsKey = key;
    if (!updates.length) {
      bar.hidden = true;
      track.innerHTML = '';
      return;
    }
    bar.hidden = false;
    const icons = ['sparkles', 'truck', 'tag'];
    const items = updates.map((u, i) => `<span>${icon(icons[i % icons.length])} ${escapeHTML(u.text)}</span>`).join('');
    track.innerHTML = `<div class="marquee-group">${items}</div><div class="marquee-group" aria-hidden="true">${items}</div>`;
  }

  /* ---------- Branded page loader ---------- */
  let pageLoader = null;
  let announcementsKey = null;

  function showLoader(message) {
    if (!pageLoader) {
      pageLoader = document.createElement('div');
      pageLoader.className = 'sp-loader';
      pageLoader.setAttribute('role', 'status');
      pageLoader.setAttribute('aria-live', 'polite');
      pageLoader.innerHTML = `<div class="sp-loader-inner">
        <div class="sp-loader-mark"><span>S</span><i class="sp-loader-ring"></i><i class="sp-loader-ring sp-loader-ring-2"></i></div>
        <div class="sp-loader-text">StylePoint</div>
        <div class="sp-loader-sub">Loading</div>
      </div>`;
      document.body.appendChild(pageLoader);
    }
    const sub = pageLoader.querySelector('.sp-loader-sub');
    if (sub && message) sub.textContent = message;
    requestAnimationFrame(() => pageLoader.classList.add('is-in'));
  }

  function navigateWithLoader(url, message, delay) {
    showLoader(message);
    const wait = typeof delay === 'number' ? delay : 850;
    setTimeout(() => { window.location.href = url; }, wait);
  }

  /* ---------- Smart search with live suggestions ---------- */
  function searchIndex() {
    return (window.CATALOG && typeof window.CATALOG.getProducts === 'function')
      ? window.CATALOG.getProducts()
      : [];
  }

  function highlightMatch(text, query) {
    const safe = escapeHTML(text);
    const q = escapeHTML(String(query || '').trim());
    if (!q) return safe;
    const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    return safe.replace(re, '<mark>$1</mark>');
  }

  function rankProduct(p, q) {
    const title = String(p.title || '').toLowerCase();
    const cat = String(p.categoryLabel || p.category || '').toLowerCase();
    const tags = (Array.isArray(p.tags) ? p.tags : []).join(' ').toLowerCase();
    const desc = String(p.description || '').toLowerCase();
    let score = 0;
    if (title === q) score += 120;
    else if (title.startsWith(q)) score += 70;
    else if (title.includes(q)) score += 50;
    if (cat.includes(q)) score += 24;
    if (tags.includes(q)) score += 16;
    if (desc.includes(q)) score += 8;
    return score;
  }

  function setupSmartSearch(root, options) {
    if (!root) return null;
    const opts = options || {};
    const input = root.querySelector('.ss-input');
    const panel = root.querySelector('.ss-panel');
    if (!input || !panel) return null;
    const form = root.closest('form') || root;
    let results = [];
    let active = -1;
    let timer = 0;

    function find(query) {
      const q = String(query || '').trim().toLowerCase();
      const all = searchIndex();
      if (!q) {
        const trending = all.filter((p) => p.trending).slice(0, 6);
        return trending.length ? trending : all.slice(0, 5);
      }
      return all.map((p) => ({ p, s: rankProduct(p, q) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || (Number(b.p.rating) || 0) - (Number(a.p.rating) || 0))
        .slice(0, 6)
        .map((x) => x.p);
    }

    function itemHTML(p, i) {
      const images = Array.isArray(p.images) ? p.images.filter(Boolean) : [];
      const g1 = p.colors ? p.colors[0] : '#7c5cff';
      const g2 = p.colors ? p.colors[1] : '#a78bfa';
      const thumb = images.length
        ? `<span class="ss-thumb has-photo"><img data-media="${escapeHTML(images[0])}" alt="" loading="lazy" decoding="async"></span>`
        : `<span class="ss-thumb" style="--g1:${g1};--g2:${g2}">${art(p.art)}</span>`;
      return `<a class="ss-item${i === active ? ' is-active' : ''}" href="product.html?id=${encodeURIComponent(p.id)}" role="option" aria-selected="${i === active}" data-ss-index="${i}">
        ${thumb}
        <span class="ss-info"><span class="ss-title">${highlightMatch(p.title, input.value)}</span><span class="ss-cat">${escapeHTML(p.categoryLabel || p.category || '')}</span></span>
        <span class="ss-price">${money(p.price)}</span>
      </a>`;
    }

    function render() {
      const q = input.value.trim();
      results = find(q);
      active = -1;
      const head = q ? `Matching “${escapeHTML(q)}”` : 'Popular right now';
      const rows = results.length
        ? results.map(itemHTML).join('')
        : `<div class="ss-empty">No products match “${escapeHTML(q)}”. Try another keyword.</div>`;
      const foot = q
        ? `<a class="ss-all" href="category.html?q=${encodeURIComponent(q)}">${icon('search')} See all results for “${escapeHTML(q)}”</a>`
        : `<a class="ss-all" href="category.html">${icon('arrow')} Browse the full catalogue</a>`;
      panel.innerHTML = `<div class="ss-head">${head}</div>${rows}${foot}`;
      panel.hidden = false;
      root.classList.add('is-open');
      input.setAttribute('aria-expanded', 'true');
      hydrateMedia(panel);
    }

    function close() {
      clearTimeout(timer);
      panel.hidden = true;
      root.classList.remove('is-open');
      input.setAttribute('aria-expanded', 'false');
      active = -1;
    }

    function choose(product) {
      if (!product) return;
      close();
      if (typeof opts.onSelect === 'function') {
        opts.onSelect(product);
        return;
      }
      navigateWithLoader(
        'product.html?id=' + encodeURIComponent(product.id),
        'Loading ' + (product.title || 'product')
      );
    }

    function submit() {
      const q = input.value.trim();
      if (active >= 0 && results[active]) { choose(results[active]); return; }
      if (q && window.CATALOG && typeof window.CATALOG.logActivity === 'function') {
        window.CATALOG.logActivity('search', 'search', null, `Searched “${q}”`, { query: q });
      }
      close();
      input.blur();
      if (typeof opts.onSearch === 'function') {
        opts.onSearch(q);
        return;
      }
      const url = q ? 'category.html?q=' + encodeURIComponent(q) : 'category.html';
      navigateWithLoader(url, q ? 'Searching for “' + q + '”' : 'Opening the catalogue');
    }

    function move(dir) {
      if (!results.length) return;
      active = (active + dir + results.length) % results.length;
      Array.from(panel.querySelectorAll('.ss-item')).forEach((el, i) => {
        el.classList.toggle('is-active', i === active);
        el.setAttribute('aria-selected', String(i === active));
        if (i === active) el.scrollIntoView({ block: 'nearest' });
      });
    }

    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('autocomplete', 'off');
    input.addEventListener('input', () => {
      if (typeof opts.onInput === 'function') opts.onInput(input.value);
      clearTimeout(timer);
      timer = setTimeout(render, 90);
    });
    input.addEventListener('focus', render);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (panel.hidden) render(); else move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Escape') { close(); }
      else if (e.key === 'Enter') { e.preventDefault(); submit(); }
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
    panel.addEventListener('mousedown', (e) => { if (e.target.closest('.ss-item')) e.preventDefault(); });
    panel.addEventListener('click', (e) => {
      const all = e.target.closest('.ss-all');
      if (all) {
        e.preventDefault();
        close();
        if (typeof opts.onAll === 'function') { opts.onAll(input.value.trim()); return; }
        const href = all.getAttribute('href');
        if (href) navigateWithLoader(href, 'Loading results');
        return;
      }
      const item = e.target.closest('.ss-item');
      if (!item) return;
      e.preventDefault();
      const product = results[Number(item.getAttribute('data-ss-index'))];
      if (product) choose(product);
      else if (item.getAttribute('href')) location.href = item.getAttribute('href');
    });
    document.addEventListener('click', (e) => { if (!root.contains(e.target)) close(); });
    return { refresh: render, close };
  }

  function initSmartSearches() {
    $$('[data-smart-search]').forEach((root) => {
      if (root.hasAttribute('data-smart-manual')) return;
      setupSmartSearch(root);
    });
  }

  function init() {
    initAmbient();
    initHeader();
    initReveal();
    initTilt();
    initRipple();
    initCart();
    renderFooter();
    renderAnnouncements();
    initSmartSearches();
    document.addEventListener('catalog:updated', () => {
      renderAnnouncements();
      renderFooter();
      renderCart();
    });
    const ready = window.CATALOG && window.CATALOG.ready
      ? Promise.resolve().then(() => window.CATALOG.ready()).catch(() => {})
      : Promise.resolve();
    ready.then(() => {
      renderAnnouncements();
      renderFooter();
      renderCart();
    });
  }

  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest ? e.target.closest('[data-buy-id]') : null;
    if (!link || !window.CATALOG || typeof window.CATALOG.logActivity !== 'function') return;
    const id = link.getAttribute('data-buy-id');
    const affiliate = String(link.getAttribute('href') || '');
    if (!id || !affiliate || affiliate === '#') return;
    const p = window.CATALOG.getProduct ? window.CATALOG.getProduct(id) : null;
    window.CATALOG.logActivity('affiliate_click', 'product', id, `Clicked Buy now for “${p ? p.title : id}”`, { url: affiliate });
  }, true);

  window.UI = {
    money, stars, icon, art, productMedia, productCard, hydrateMedia, renderAnnouncements,
    init, refreshReveal, toast, addToCart, openCart, closeCart,
    getCart, cartCount, escapeHTML, setupSmartSearch
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
