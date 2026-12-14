(function () {
  'use strict';

  const SITE_NAME = 'StylePoint';
  const DEFAULT_IMAGE = 'assets/og-image.png';
  const DEFAULT_DESC = 'Shop StylePoint for curated tech, home, fitness, beauty and clothing deals. Hand-picked products, honest reviews, secure checkout and free express shipping over $75.';
  const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  function abs(path) {
    if (!path) return location.origin + '/';
    if (/^https?:/i.test(path)) return path;
    return location.origin + (path.charAt(0) === '/' ? path : '/' + path);
  }

  function currentPath() {
    const path = location.pathname.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '');
    return path || '/';
  }

  function clean(text, max) {
    const value = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!max || value.length <= max) return value;
    return value.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
  }

  function stripHtml(html) {
    const value = String(html == null ? '' : html);
    if (!value) return '';
    const doc = new DOMParser().parseFromString(value, 'text/html');
    return clean(doc.body ? doc.body.textContent : '');
  }

  function metaContent(name) {
    const el = document.head.querySelector('meta[name="' + name + '"]');
    return el ? el.getAttribute('content') || '' : '';
  }

  function setMeta(attr, key, value) {
    if (value == null || value === '') return;
    let el = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', String(value));
  }

  function removeMeta(attr, key) {
    const el = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (el) el.remove();
  }

  function setCanonical(href) {
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = href;
  }

  function setJsonLd(id, data) {
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = id;
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }

  function organization() {
    return {
      '@context': 'https://schema.org',
      '@type': 'OnlineStore',
      '@id': abs('/#organization'),
      name: SITE_NAME,
      url: abs('/'),
      logo: abs('assets/icon-512.png'),
      image: abs(DEFAULT_IMAGE),
      description: DEFAULT_DESC,
      slogan: 'Shop smarter, live brighter.',
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 30
      }
    };
  }

  function website() {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': abs('/#website'),
      name: SITE_NAME,
      url: abs('/'),
      description: DEFAULT_DESC,
      publisher: { '@id': abs('/#organization') },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: abs('/category?q={search_term_string}')
        },
        'query-input': 'required name=search_term_string'
      }
    };
  }

  function apply(options) {
    const title = clean(options.title || document.title || SITE_NAME, 70);
    const desc = clean(options.desc || DEFAULT_DESC, 165);
    const path = options.path || currentPath();
    const url = abs(path);
    const image = abs(options.image || DEFAULT_IMAGE);
    const robots = options.noindex
      ? 'noindex, follow, max-image-preview:large'
      : INDEX_ROBOTS;

    document.title = title;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', robots);
    setCanonical(url);

    setMeta('property', 'og:type', options.type || 'website');
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:locale', 'en_US');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    if (image === abs(DEFAULT_IMAGE)) {
      setMeta('property', 'og:image:width', '1200');
      setMeta('property', 'og:image:height', '630');
    } else {
      removeMeta('property', 'og:image:width');
      removeMeta('property', 'og:image:height');
    }
    setMeta('property', 'og:image:alt', options.imageAlt || title);

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', image);
    setMeta('name', 'twitter:image:alt', options.imageAlt || title);

    return { title: title, desc: desc, url: url, image: image };
  }

  function initStatic() {
    const desc = metaContent('description') || DEFAULT_DESC;
    apply({
      title: document.title,
      desc: desc,
      path: currentPath(),
      type: 'website'
    });
    setJsonLd('ld-organization', organization());
    setJsonLd('ld-website', website());
  }

  function imageFor(product) {
    const list = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
    const first = list[0] || product.image || '';
    if (!first) return Promise.resolve(DEFAULT_IMAGE);
    if (/^https?:/i.test(first)) return Promise.resolve(first);
    if (window.MEDIA && typeof window.MEDIA.getURL === 'function') {
      return Promise.resolve(window.MEDIA.getURL(first)).then(function (url) {
        return url && /^https?:/i.test(url) ? url : DEFAULT_IMAGE;
      }).catch(function () {
        return DEFAULT_IMAGE;
      });
    }
    return Promise.resolve(DEFAULT_IMAGE);
  }

  function productSchema(product, image) {
    const rating = Number(product.rating) || 0;
    const reviewCount = Number(product.reviews) || 0;
    const price = Number(product.price);
    const category = product.categoryLabel || product.category || '';
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': abs('/product?id=' + encodeURIComponent(product.id)) + '#product',
      name: clean(product.title),
      url: abs('/product?id=' + encodeURIComponent(product.id)),
      image: [abs(image)],
      description: stripHtml(product.description) || clean(product.title) + ' available at ' + SITE_NAME + '.',
      sku: String(product.id || ''),
      brand: { '@type': 'Brand', name: SITE_NAME }
    };
    if (category) schema.category = category;
    if (Array.isArray(product.features) && product.features.length) {
      schema.additionalProperty = product.features.slice(0, 8).map(function (feature) {
        return { '@type': 'PropertyValue', name: 'Feature', value: clean(feature, 120) };
      });
    }
    if (price > 0) {
      schema.offers = {
        '@type': 'Offer',
        url: schema.url,
        priceCurrency: 'USD',
        price: price.toFixed(2),
        priceValidUntil: new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10),
        availability: Number(product.stock) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: SITE_NAME }
      };
    }
    if (rating > 0 && reviewCount > 0) {
      schema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: rating.toFixed(1),
        reviewCount: reviewCount,
        bestRating: 5,
        worstRating: 1
      };
    }
    return schema;
  }

  function productBreadcrumb(product) {
    const category = product.categoryLabel || product.category || 'Shop';
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
        { '@type': 'ListItem', position: 2, name: 'Shop', item: abs('/category') },
        {
          '@type': 'ListItem',
          position: 3,
          name: category,
          item: abs('/category?cat=' + encodeURIComponent(product.category || ''))
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: clean(product.title),
          item: abs('/product?id=' + encodeURIComponent(product.id))
        }
      ]
    };
  }

  function product(product) {
    if (!product || !product.id) return Promise.resolve(null);
    return imageFor(product).then(function (image) {
      const desc = stripHtml(product.description) ||
        ('Shop ' + clean(product.title) + ' at ' + SITE_NAME + ' with secure checkout, verified reviews and fast shipping.');
      const result = apply({
        title: clean(product.title) + ' — ' + SITE_NAME,
        desc: clean(desc, 160),
        path: '/product?id=' + encodeURIComponent(product.id),
        type: 'product',
        image: image,
        imageAlt: clean(product.title) + ' — ' + SITE_NAME
      });
      setJsonLd('ld-product', productSchema(product, image));
      setJsonLd('ld-breadcrumb-product', productBreadcrumb(product));
      return result;
    });
  }

  function categorySchema(cat, list) {
    const isAll = !cat || cat.slug === 'all';
    const label = isAll ? 'All Products' : cat.label;
    const path = isAll ? '/category' : '/category?cat=' + encodeURIComponent(cat.slug);
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': abs(path) + '#collection',
      name: label + ' — ' + SITE_NAME,
      url: abs(path),
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: abs('/') },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: Array.isArray(list) ? list.length : 0,
        itemListElement: (Array.isArray(list) ? list : []).slice(0, 20).map(function (item, index) {
          return {
            '@type': 'ListItem',
            position: index + 1,
            name: clean(item.title),
            url: abs('/product?id=' + encodeURIComponent(item.id))
          };
        })
      }
    };
  }

  function categoryBreadcrumb(cat) {
    const isAll = !cat || cat.slug === 'all';
    const items = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: abs('/category') }
    ];
    if (!isAll) {
      items.push({
        '@type': 'ListItem',
        position: 3,
        name: clean(cat.label),
        item: abs('/category?cat=' + encodeURIComponent(cat.slug))
      });
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items
    };
  }

  function category(cat, list, options) {
    options = options || {};
    const isAll = !cat || cat.slug === 'all';
    const label = isAll ? 'All Products' : cat.label;
    const path = isAll ? '/category' : '/category?cat=' + encodeURIComponent(cat.slug);
    const query = clean(options.query || '', 80);
    const noindex = !!options.noindex || !!query;
    const desc = isAll
      ? 'Browse the full StylePoint catalog by category, price and rating. Discover hand-picked tech, home, fitness, beauty and clothing deals with honest reviews and fast shipping.'
      : 'Shop ' + label + ' at ' + SITE_NAME + '. Browse hand-picked ' + String(label).toLowerCase() +
        ' with honest reviews, secure checkout and fast shipping.';
    const title = query
      ? 'Search: “' + query + '” — ' + SITE_NAME
      : (isAll ? 'Shop All Products — ' + SITE_NAME : label + ' — ' + SITE_NAME);
    const result = apply({
      title: title,
      desc: noindex ? 'Search results for “' + query + '” on ' + SITE_NAME + '.' : desc,
      path: path,
      type: 'website',
      noindex: noindex
    });
    setJsonLd('ld-collection', categorySchema(cat, list));
    setJsonLd('ld-breadcrumb-category', categoryBreadcrumb(cat));
    return result;
  }

  function notFound() {
    apply({
      title: 'Page Not Found — ' + SITE_NAME,
      desc: 'The page you are looking for could not be found. Browse the StylePoint catalog for curated tech, home, fitness, beauty and clothing deals.',
      path: currentPath(),
      type: 'website',
      noindex: true
    });
  }

  window.SEO = {
    initStatic: initStatic,
    product: product,
    category: category,
    notFound: notFound,
    abs: abs
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStatic);
  } else {
    initStatic();
  }
})();
