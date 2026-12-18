/* StylePoint Affiliate - shared catalog data and helpers */
(function () {
  const PRODUCTS = [
    {
      id: 'p1', title: 'Aurora ANC Headphones', category: 'audio', categoryLabel: 'Audio',
      price: 129.99, oldPrice: 199.99, rating: 4.8, reviews: 342, badge: 'Best Seller',
      art: 'headphones', colors: ['#7c5cff', '#a78bfa'], stock: 24, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p1',
      description: 'Immersive active noise cancellation with 30-hour battery, adaptive ambient mode and buttery-soft memory foam cups. Tuned for studio-grade sound on the go.',
      features: ['Hybrid active noise cancellation', '30-hour battery with fast charge', 'Multipoint Bluetooth 5.3', 'Foldable travel-ready design'],
      tags: ['audio', 'wireless', 'noise-canceling', 'bluetooth']
    },
    {
      id: 'p2', title: 'ErgoLux Office Chair', category: 'home', categoryLabel: 'Home & Living',
      price: 249.99, oldPrice: 329.99, rating: 4.6, reviews: 215, badge: '',
      art: 'chair', colors: ['#9b7bff', '#c084fc'], stock: 12, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p2',
      description: 'Breathable mesh ergonomic seating with adjustable lumbar support, 4D armrests and a silent 360° swivel base. Built for marathon work sessions.',
      features: ['Adjustable lumbar + headrest', 'Breathable cooling mesh', '4D armrests, 360° swivel', 'Supports up to 150kg'],
      tags: ['office', 'chair', 'ergonomic', 'mesh']
    },
    {
      id: 'p3', title: 'Spectra Mech Keyboard', category: 'gaming', categoryLabel: 'Gaming',
      price: 89.99, oldPrice: 119.99, rating: 4.7, reviews: 412, badge: '',
      art: 'keyboard', colors: ['#c4b5fd', '#7c5cff'], stock: 40, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p3',
      description: 'Hot-swappable mechanical switches, per-key RGB, aircraft-grade aluminium frame and buttery PBT keycaps. Built for competitive play and heavy typing.',
      features: ['Hot-swap linear switches', 'Per-key RGB lighting', 'Aluminium alloy body', 'Detachable USB-C cable'],
      tags: ['keyboard', 'mechanical', 'rgb', 'gaming']
    },
    {
      id: 'p4', title: 'PulseFit Smart Tracker', category: 'fitness', categoryLabel: 'Fitness',
      price: 69.99, oldPrice: 99.99, rating: 4.4, reviews: 189, badge: '',
      art: 'watch', colors: ['#a78bfa', '#8b5cf6'], stock: 55, trending: false,
      affiliateUrl: 'https://example.com/affiliate/p4',
      description: '24/7 heart-rate and sleep tracking with 15 sport modes, IP68 waterproofing and a full week of battery. Small on the wrist, big on insight.',
      features: ['24/7 heart-rate + SpO2', '15 workout modes', 'IP68 waterproof', '7-day battery life'],
      tags: ['fitness', 'tracker', 'heart-rate', 'waterproof']
    },
    {
      id: 'p5', title: 'CineBeam 4K Projector', category: 'home', categoryLabel: 'Home & Living',
      price: 349.99, oldPrice: 449.99, rating: 4.5, reviews: 156, badge: 'Deal',
      art: 'projector', colors: ['#7c5cff', '#c4b5fd'], stock: 9, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p5',
      description: 'Cinema-scale 4K projection in a palm-sized body. 400 ANSI lumens, auto keystone and HDMI/USB-C for a home theatre anywhere.',
      features: ['True 4K UHD output', '400 ANSI lumens', 'Auto keystone + focus', 'HDMI, USB-C & wireless'],
      tags: ['projector', 'home-theater', '4k', 'portable']
    },
    {
      id: 'p6', title: 'AeroPods Wireless Earbuds', category: 'audio', categoryLabel: 'Audio',
      price: 79.99, oldPrice: 109.99, rating: 4.3, reviews: 278, badge: '',
      art: 'earbuds', colors: ['#8b5cf6', '#7c5cff'], stock: 67, trending: false,
      affiliateUrl: 'https://example.com/affiliate/p6',
      description: 'Punchy sound, 8-hour playtime and a pocketable charging case with wireless charging. Secure fit and IPX4 splash resistance for daily commutes.',
      features: ['Bluetooth 5.3 stable pairing', '8h + 24h with case', 'Touch controls', 'IPX4 water resistant'],
      tags: ['earbuds', 'bluetooth', 'wireless', 'ipx4']
    },
    {
      id: 'p7', title: 'FlexPro Resistance Bands', category: 'fitness', categoryLabel: 'Fitness',
      price: 34.99, oldPrice: 49.99, rating: 4.6, reviews: 312, badge: '',
      art: 'bands', colors: ['#b794f6', '#c4b5fd'], stock: 88, trending: false,
      affiliateUrl: 'https://example.com/affiliate/p7',
      description: 'A five-level resistance set for strength, mobility and rehab. Latex-free, snap-resistant and packed in a travel pouch.',
      features: ['5 progressive resistance levels', 'Latex-free, snap-resistant', 'Door anchor + handles', 'Travel pouch included'],
      tags: ['resistance', 'bands', 'workout', 'fitness']
    },
    {
      id: 'p8', title: 'NovaWatch Series 8', category: 'wearables', categoryLabel: 'Wearables',
      price: 279.99, oldPrice: 349.99, rating: 4.8, reviews: 523, badge: 'Best Seller',
      art: 'watch', colors: ['#a78bfa', '#7c5cff'], stock: 18, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p8',
      description: 'Health companion with ECG, blood-oxygen, temperature sensing and always-on display. 50m water resistance and a bright edge-to-edge screen.',
      features: ['ECG + SpO2 + temp sensor', 'Always-on retina display', '50m water resistant', '18-hour all-day battery'],
      tags: ['smartwatch', 'health', 'ecg', 'gps']
    },
    {
      id: 'p9', title: 'Vertex 4K Action Cam', category: 'tech', categoryLabel: 'Tech & Gadgets',
      price: 199.99, oldPrice: 259.99, rating: 4.5, reviews: 198, badge: 'New',
      art: 'camera', colors: ['#8b5cf6', '#a78bfa'], stock: 21, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p9',
      description: 'Rugged 4K/60fps action camera with hyper-smooth stabilisation, waterproof housing and dual displays for framing every adventure.',
      features: ['4K/60fps + 20MP stills', 'Hyper-smooth stabilisation', '10m waterproof housing', 'Dual colour displays'],
      tags: ['camera', 'action', '4k', 'waterproof']
    },
    {
      id: 'p10', title: 'Halo Smart Speaker', category: 'smart-home', categoryLabel: 'Smart Home',
      price: 59.99, oldPrice: 79.99, rating: 4.4, reviews: 231, badge: '',
      art: 'speaker', colors: ['#7c5cff', '#8b5cf6'], stock: 73, trending: false,
      affiliateUrl: 'https://example.com/affiliate/p10',
      description: 'Room-filling 360° sound with a built-in voice assistant. Control lights, music and routines with a word — or multi-room audio across the home.',
      features: ['360° room-filling audio', 'Built-in voice assistant', 'Multi-room sync', 'Smart home hub ready'],
      tags: ['speaker', 'smart', 'assistant', 'wireless']
    },
    {
      id: 'p11', title: 'GlowLab Skincare Set', category: 'beauty', categoryLabel: 'Beauty',
      price: 49.99, oldPrice: 69.99, rating: 4.7, reviews: 167, badge: '',
      art: 'skincare', colors: ['#c4b5fd', '#b794f6'], stock: 46, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p11',
      description: 'A dermatologist-inspired 5-step ritual with vitamin C serum, hydrating cream and gentle cleanser for a visible daily glow.',
      features: ['Vitamin C brightening serum', '72h hydration cream', 'Gentle pH-balanced cleanser', 'Cruelty-free formula'],
      tags: ['skincare', 'beauty', 'serum', 'glow']
    },
    {
      id: 'p12', title: 'Orbit Robot Vacuum', category: 'smart-home', categoryLabel: 'Smart Home',
      price: 299.99, oldPrice: 399.99, rating: 4.6, reviews: 289, badge: 'Deal',
      art: 'vacuum', colors: ['#a78bfa', '#b794f6'], stock: 14, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p12',
      description: 'LiDAR-mapped robot vacuum and mop with 3,000Pa suction, room-by-room scheduling and a self-emptying base that stays out of the way.',
      features: ['LiDAR smart mapping', '3,000Pa strong suction', 'Vacuum + mop combo', 'Self-emptying base'],
      tags: ['vacuum', 'robot', 'smart-home', 'cleaning']
    },
    {
      id: 'p13', title: 'Lumen 4K Monitor', category: 'tech', categoryLabel: 'Tech & Gadgets',
      price: 329.99, oldPrice: 429.99, rating: 4.7, reviews: 143, badge: 'New',
      art: 'monitor', colors: ['#7c5cff', '#a78bfa'], stock: 16, trending: false,
      affiliateUrl: 'https://example.com/affiliate/p13',
      description: 'A 27-inch 4K IPS panel with 99% sRGB, 144Hz refresh and USB-C power delivery. Crisp colour for creators, smooth frames for gamers.',
      features: ['27" 4K IPS panel', '144Hz refresh rate', '99% sRGB colour', 'USB-C 90W power delivery'],
      tags: ['monitor', '4k', 'ips', 'display']
    },
    {
      id: 'p14', title: 'ZenRing Smart Ring', category: 'wearables', categoryLabel: 'Wearables',
      price: 199.99, oldPrice: 249.99, rating: 4.2, reviews: 98, badge: '',
      art: 'ring', colors: ['#b794f6', '#c4b5fd'], stock: 27, trending: false,
      affiliateUrl: 'https://example.com/affiliate/p14',
      description: 'Discreet titanium smart ring that tracks sleep, readiness and recovery. Up to 7 days of battery with no screen to distract you.',
      features: ['Titanium scratch-proof shell', 'Sleep + recovery tracking', '7-day battery', 'Water resistant to 100m'],
      tags: ['ring', 'wearable', 'sleep', 'titanium']
    },
    {
      id: 'p15', title: 'Everyday Cotton Tee', category: 'clothing', categoryLabel: 'Clothing',
      price: 24.99, oldPrice: 34.99, rating: 4.5, reviews: 121, badge: '',
      art: 'tshirt', colors: ['#8b5cf6', '#7c5cff'], stock: 120, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p15',
      description: 'A heavyweight organic cotton tee with a relaxed fit and reinforced collar. Soft, breathable and built to survive a hundred washes.',
      features: ['100% organic combed cotton', 'Relaxed unisex fit', 'Reinforced ribbed collar', 'Pre-shrunk & fade resistant'],
      tags: ['clothing', 'tshirt', 'cotton', 'unisex']
    },
    {
      id: 'p16', title: 'CloudSoft Hoodie', category: 'clothing', categoryLabel: 'Clothing',
      price: 59.99, oldPrice: 79.99, rating: 4.7, reviews: 189, badge: 'New',
      art: 'hoodie', colors: ['#7c5cff', '#a78bfa'], stock: 64, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p16',
      description: 'Brushed-back fleece hoodie with a double-layer hood, kangaroo pocket and a relaxed street fit. Your new everyday layer.',
      features: ['Heavyweight brushed fleece', 'Double-layer hood', 'Kangaroo pocket', 'Ribbed cuffs & hem'],
      tags: ['clothing', 'hoodie', 'fleece', 'streetwear']
    },
    {
      id: 'p17', title: 'Streetline Sneakers', category: 'clothing', categoryLabel: 'Clothing',
      price: 89.99, oldPrice: 119.99, rating: 4.6, reviews: 233, badge: 'Best Seller',
      art: 'sneaker', colors: ['#c4b5fd', '#b794f6'], stock: 38, trending: true,
      affiliateUrl: 'https://example.com/affiliate/p17',
      description: 'Lightweight knit sneakers with a cushioned foam midsole and grippy rubber outsole. Clean lines that go with everything.',
      features: ['Breathable knit upper', 'Cushioned foam midsole', 'Durable rubber outsole', 'True-to-size fit'],
      tags: ['clothing', 'sneakers', 'shoes', 'streetwear']
    },
    {
      id: 'p18', title: 'Heritage Baseball Cap', category: 'clothing', categoryLabel: 'Clothing',
      price: 29.99, oldPrice: 39.99, rating: 4.4, reviews: 97, badge: '',
      art: 'cap', colors: ['#a78bfa', '#8b5cf6'], stock: 90, trending: false,
      affiliateUrl: 'https://example.com/affiliate/p18',
      description: 'Six-panel cotton cap with an adjustable strap and a curved brim. A timeless finish for any outfit.',
      features: ['100% washed cotton twill', 'Adjustable metal buckle', 'Curved brim', 'One size fits most'],
      tags: ['clothing', 'cap', 'accessories', 'unisex']
    }
  ];

  const DEFAULT_CATEGORIES = [
    { slug: 'tech', label: 'Tech & Gadgets', icon: 'tech' },
    { slug: 'audio', label: 'Audio', icon: 'audio' },
    { slug: 'home', label: 'Home & Living', icon: 'home' },
    { slug: 'fitness', label: 'Fitness', icon: 'fitness' },
    { slug: 'gaming', label: 'Gaming', icon: 'gaming' },
    { slug: 'wearables', label: 'Wearables', icon: 'wearables' },
    { slug: 'beauty', label: 'Beauty', icon: 'beauty' },
    { slug: 'smart-home', label: 'Smart Home', icon: 'smart-home' },
    { slug: 'clothing', label: 'Clothing', icon: 'clothing' }
  ];

  const DEFAULT_UPDATES = [
    { id: 'u1', text: 'New season drops — up to 50% off' },
    { id: 'u2', text: 'Free express shipping on orders over $75' },
    { id: 'u3', text: 'Curated deals hand-picked weekly' }
  ];

  const ART_NAMES = ['headphones', 'chair', 'keyboard', 'watch', 'projector', 'earbuds', 'bands', 'camera', 'speaker', 'skincare', 'vacuum', 'monitor', 'ring', 'tshirt', 'hoodie', 'sneaker', 'cap'];

  const REVIEWS = [
    { id: 'r1', productId: 'p1', name: 'Maya Chen', rating: 5, verified: true, date: '2 days ago', text: 'The noise cancelling is unreal — flights feel silent now. Battery easily outlasts my longest days.' },
    { id: 'r2', productId: 'p1', name: 'Daniel Okafor', rating: 4, verified: true, date: '1 week ago', text: 'Fantastic sound and comfort. Wish the case was slightly smaller, but I am genuinely impressed.' },
    { id: 'r3', productId: 'p8', name: 'Sofia Reyes', rating: 5, verified: true, date: '3 days ago', text: 'Replaced my old watch and never looked back. The health tracking is accurate and the screen is gorgeous.' },
    { id: 'r4', productId: 'p3', name: 'Liam Park', rating: 5, verified: true, date: '5 days ago', text: 'Thocky, smooth and beautiful RGB. Easily the best keyboard I have owned at this price.' },
    { id: 'r5', productId: 'p5', name: 'Ava Thompson', rating: 4, verified: true, date: '2 weeks ago', text: 'Movie nights are transformed. Setup took five minutes and the picture is crisp even on a big wall.' },
    { id: 'r6', productId: 'p12', name: 'Noah Williams', rating: 5, verified: true, date: '4 days ago', text: 'Mapping is scarily good and it never gets stuck. My floors have never been cleaner.' },
    { id: 'r7', productId: 'p11', name: 'Isabella Rossi', rating: 5, verified: false, date: '1 week ago', text: 'My skin feels brighter after two weeks. The serum is lightweight and smells amazing.' },
    { id: 'r8', productId: 'p7', name: 'Ethan Brooks', rating: 4, verified: true, date: '6 days ago', text: 'Great set for home workouts. The resistance levels feel accurate and the pouch is handy.' },
    { id: 'r9', productId: 'p16', name: 'Jordan Lee', rating: 5, verified: true, date: '2 days ago', text: 'The softest hoodie I own — thick without being bulky. Already ordering a second colour.' },
    { id: 'r10', productId: 'p17', name: 'Camila Alvarez', rating: 4, verified: true, date: '4 days ago', text: 'Comfortable straight out of the box and they look even better in person.' }
  ];

  PRODUCTS.forEach(p => { if (!p.affiliateUrl) p.affiliateUrl = 'https://example.com/affiliate/' + p.id; });

  const LS_PRODUCTS = 'neon_products';
  const LS_REVIEWS = 'neon_reviews';
  const LS_CATEGORIES = 'neon_categories';
  const LS_UPDATES = 'neon_updates';
  const LS_LIKED = 'neon_review_likes';
  const LS_CLIENT = 'neon_client_id';
  const CFG = window.STYLEPOINT_CONFIG || {};
  const CLOUD_CONFIGURED = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);

  let SB = null;
  if (CLOUD_CONFIGURED) {
    try {
      SB = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } catch (err) {
      console.warn('Supabase init failed', err);
    }
  }
  window.SB = SB;
  const hasCloud = !!SB;

  function readLS(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeLS(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function removeLS(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  function localProducts() {
    const saved = readLS(LS_PRODUCTS);
    if (Array.isArray(saved)) return saved;
    return hasCloud ? [] : PRODUCTS;
  }

  function localReviews() {
    const saved = readLS(LS_REVIEWS);
    return Array.isArray(saved) ? saved : [];
  }

  let categoryCache = null;
  let categoriesCloud = true;

  function isMissingRelation(error) {
    if (!error) return false;
    const code = String(error.code || '');
    const message = String(error.message || '');
    return code === 'PGRST205' || code === '42P01' || /could not find the table|does not exist/i.test(message);
  }

  function isNetworkFailure(error) {
    if (!error) return false;
    const message = String(error.message || error || '');
    return /failed to fetch|networkerror|network request failed|load failed|fetch failed|aborted|timed out|timeout/i.test(message);
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function retryNetwork(operation, attempts) {
    const tries = attempts || 3;
    let lastError;
    for (let i = 0; i < tries; i++) {
      try {
        return await operation();
      } catch (err) {
        lastError = err;
        if (!isNetworkFailure(err) || i === tries - 1) throw err;
        await wait(400 * (i + 1));
      }
    }
    throw lastError;
  }

  async function saveProductRow(row, missingMessage) {
    return retryNetwork(async () => {
      const { data, error } = await SB.from('products')
        .upsert(row, { onConflict: 'id' })
        .select('id');
      if (error) throw error;
      if (!data || !data.length) throw new Error(missingMessage);
      return data;
    });
  }

  let activityWarned = false;
  async function logActivity(event, entity, entityId, label, meta) {
    if (!SB || !event) return;
    try {
      const { error } = await SB.from('activity_log').insert({
        event: String(event),
        entity: String(entity || ''),
        entity_id: entityId == null || entityId === '' ? null : String(entityId),
        label: String(label || '').slice(0, 240),
        meta: meta && typeof meta === 'object' ? meta : {}
      });
      if (!error) return;
      if (isMissingRelation(error)) {
        if (!activityWarned) {
          activityWarned = true;
          console.warn('activity_log table missing; run supabase/setup.sql to enable live analytics.', error);
        }
        return;
      }
      console.warn('Activity log failed', error);
    } catch (err) {
      console.warn('Activity log failed', err);
    }
  }

  function localCategories() {
    const saved = readLS(LS_CATEGORIES);
    if (Array.isArray(saved)) {
      return saved.filter(c => c && c.slug && c.label).map(c => ({
        slug: String(c.slug),
        label: String(c.label),
        icon: String(c.icon || 'tag')
      }));
    }
    return hasCloud ? [] : DEFAULT_CATEGORIES.slice();
  }

  function getCategories() {
    if (!categoryCache) categoryCache = localCategories();
    return categoryCache.slice();
  }

  function slugify(value) {
    return String(value || '').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
  }

  function mapProduct(row) {
    const cat = getCategories().find(c => c.slug === row.category);
    return {
      id: row.id,
      title: row.title,
      category: row.category,
      categoryLabel: row.category_label || (cat ? cat.label : row.category),
      price: Number(row.price) || 0,
      oldPrice: row.old_price == null ? null : Number(row.old_price),
      rating: Number(row.rating) || 0,
      reviews: Number(row.reviews) || 0,
      badge: row.badge || '',
      art: row.art || 'monitor',
      colors: Array.isArray(row.colors) && row.colors.length ? row.colors : ['#7c5cff', '#a78bfa'],
      stock: Number(row.stock) || 0,
      trending: !!row.trending,
      affiliateUrl: row.affiliate_url || '',
      description: row.description || '',
      features: Array.isArray(row.features) ? row.features : [],
      tags: Array.isArray(row.tags) ? row.tags : [],
      images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
      video: row.video || null,
      createdAt: row.created_at ? Date.parse(row.created_at) : null
    };
  }

  function toProductRow(p) {
    return {
      id: p.id,
      title: p.title || '',
      category: p.category || 'tech',
      category_label: p.categoryLabel || '',
      price: p.price == null || p.price === '' ? 0 : Number(p.price),
      old_price: p.oldPrice == null || p.oldPrice === '' ? null : Number(p.oldPrice),
      rating: p.rating == null ? 0 : Number(p.rating),
      reviews: p.reviews == null ? 0 : Number(p.reviews),
      badge: p.badge || '',
      art: p.art || null,
      colors: Array.isArray(p.colors) ? p.colors : [],
      stock: p.stock == null || p.stock === '' ? 0 : Number(p.stock),
      trending: !!p.trending,
      affiliate_url: p.affiliateUrl || '',
      description: p.description || '',
      features: Array.isArray(p.features) ? p.features : [],
      tags: Array.isArray(p.tags) ? p.tags : [],
      images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
      video: p.video || null,
      updated_at: new Date().toISOString()
    };
  }

  function mapReview(row) {
    return {
      id: row.id,
      productId: row.product_id,
      name: row.name,
      rating: Number(row.rating) || 0,
      text: row.text || '',
      verified: !!row.verified,
      date: row.date || 'Just now',
      images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
      likes: Number(row.likes) || 0,
      createdAt: row.created_at ? Date.parse(row.created_at) : Date.now()
    };
  }

  function toReviewRow(r) {
    return {
      id: r.id,
      product_id: r.productId,
      name: String(r.name || '').slice(0, 80),
      rating: Math.max(1, Math.min(5, Number(r.rating) || 5)),
      text: String(r.text || ''),
      verified: !!r.verified,
      date: r.date || 'Just now',
      images: Array.isArray(r.images) ? r.images.filter(Boolean) : [],
      likes: Number(r.likes) || 0,
      created_at: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString()
    };
  }

  let productCache = null;
  let reviewCache = null;
  let readyPromise = null;

  function getProducts() {
    if (!productCache) productCache = localProducts();
    return productCache.slice();
  }

  async function toRemoteMedia(value, kind, scope) {
    if (!value || /^(https?:|blob:|data:)/i.test(value)) return value;
    if (!window.MEDIA || !window.MEDIA.get || !window.MEDIA.put) return value;
    try {
      const record = await window.MEDIA.get(value);
      if (!record || !record.blob) return value;
      return await window.MEDIA.put(record.blob, { kind, scope });
    } catch (e) {
      return value;
    }
  }

  async function convertMediaRefs(products) {
    for (const p of products) {
      if (Array.isArray(p.images)) {
        const next = [];
        for (const id of p.images) next.push(await toRemoteMedia(id, 'image', 'product'));
        p.images = next;
      }
      if (p.video) p.video = await toRemoteMedia(p.video, 'video', 'product');
    }
  }

  async function syncProducts(list) {
    if (!SB) return;
    await convertMediaRefs(list);
    writeLS(LS_PRODUCTS, list);
    const rows = list.map(toProductRow);
    if (rows.length) {
      const { error } = await SB.from('products').upsert(rows, { onConflict: 'id' });
      if (error) throw error;
    }
    const { data: existing, error: readError } = await SB.from('products').select('id');
    if (readError) throw readError;
    const keep = new Set(rows.map(r => r.id));
    const stale = (existing || []).map(r => r.id).filter(id => !keep.has(id));
    for (let i = 0; i < stale.length; i += 100) {
      const { error } = await SB.from('products').delete().in('id', stale.slice(i, i + 100));
      if (error) throw error;
    }
  }

  function saveProducts(list) {
    const previous = productCache ? productCache.slice() : localProducts();
    productCache = list;
    writeLS(LS_PRODUCTS, list);
    if (!SB) return Promise.resolve();
    return syncProducts(list).catch((err) => {
      productCache = previous;
      writeLS(LS_PRODUCTS, previous);
      console.error('Cloud product sync failed', err);
      if (window.UI) window.UI.toast('Cloud save failed. Check your connection.', 'error');
      throw err;
    });
  }

  async function addProduct(product) {
    if (!product || !product.id) throw new Error('Product is missing an id.');
    const clean = JSON.parse(JSON.stringify(product));
    if (!Number.isFinite(Number(clean.createdAt))) clean.createdAt = Date.now();
    if (SB) {
      await convertMediaRefs([clean]);
      await saveProductRow(toProductRow(clean), 'The product was not saved. Sign in as the admin and try again.');
    }
    const next = [clean].concat(getProducts().filter(p => p.id !== clean.id));
    productCache = next;
    writeLS(LS_PRODUCTS, next);
    await logActivity('product_created', 'product', clean.id, `Added product “${clean.title}”`, { title: clean.title, category: clean.category });
    return clean;
  }

  async function updateProduct(product) {
    if (!product || !product.id) throw new Error('Product is missing an id.');
    const current = getProducts();
    const existing = current.find(p => p.id === product.id);
    if (!existing) throw new Error('Product not found.');
    const clean = JSON.parse(JSON.stringify({ ...existing, ...product }));
    if (SB) {
      await convertMediaRefs([clean]);
      await saveProductRow(toProductRow(clean), 'The product was not updated. Sign in as the admin and try again.');
    }
    const next = current.map(p => p.id === clean.id ? clean : p);
    productCache = next;
    writeLS(LS_PRODUCTS, next);
    await logActivity('product_updated', 'product', clean.id, `Updated product “${clean.title}”`, { title: clean.title, category: clean.category });
    return clean;
  }

  async function deleteProduct(id) {
    const target = String(id || '');
    const current = getProducts();
    const targetProduct = current.find(p => p.id === target);
    if (!targetProduct) throw new Error('Product not found.');
    if (SB) {
      await retryNetwork(async () => {
        const { data, error } = await SB.from('products')
          .delete()
          .eq('id', target)
          .select('id');
        if (error) throw error;
        if (!data || !data.length) {
          const check = await SB.from('products').select('id').eq('id', target).maybeSingle();
          if (check.error && isNetworkFailure(check.error)) throw check.error;
          if (!check.error && check.data) {
            throw new Error('The product was not deleted. Sign in as the admin and try again.');
          }
        }
      });
    }
    const next = current.filter(p => p.id !== target);
    productCache = next;
    writeLS(LS_PRODUCTS, next);
    const remainingReviews = allReviews().filter(r => r.productId !== target);
    reviewCache = remainingReviews;
    writeLS(LS_REVIEWS, remainingReviews);
    await logActivity('product_deleted', 'product', target, `Deleted product “${targetProduct.title}”`, { title: targetProduct.title, category: targetProduct.category });
    return true;
  }

  async function syncCategories(list) {
    if (!SB || !categoriesCloud) return;
    try {
      const rows = list.map(c => ({ slug: c.slug, label: c.label, icon: c.icon || 'tag' }));
      if (rows.length) {
        const { error } = await SB.from('categories').upsert(rows, { onConflict: 'slug' });
        if (error) throw error;
      }
      const { data: existing, error: readError } = await SB.from('categories').select('slug');
      if (readError) throw readError;
      const keep = new Set(rows.map(r => r.slug));
      const stale = (existing || []).map(r => r.slug).filter(s => !keep.has(s));
      if (stale.length) {
        const { error } = await SB.from('categories').delete().in('slug', stale);
        if (error) throw error;
      }
    } catch (err) {
      if (isMissingRelation(err)) {
        categoriesCloud = false;
        console.warn('Categories table missing; storing categories locally.', err);
        return;
      }
      throw err;
    }
  }

  function saveCategories(list) {
    categoryCache = list.slice();
    writeLS(LS_CATEGORIES, categoryCache);
    return syncCategories(categoryCache).catch((err) => {
      console.error('Cloud category sync failed', err);
      throw err;
    });
  }

  async function upsertCategoryCloud(row) {
    if (!SB || !categoriesCloud) return false;
    try {
      const { data, error } = await SB.from('categories')
        .upsert(row, { onConflict: 'slug' })
        .select('slug');
      if (error) throw error;
      if (!data || !data.length) {
        throw new Error('The category was not saved. Sign in as the admin and try again.');
      }
      return true;
    } catch (err) {
      if (isMissingRelation(err)) {
        categoriesCloud = false;
        console.warn('Categories table missing; storing categories locally.', err);
        return false;
      }
      throw err;
    }
  }

  async function updateCategoryCloud(row) {
    if (!SB || !categoriesCloud) return false;
    try {
      const { data, error } = await SB.from('categories')
        .update({ label: row.label, icon: row.icon })
        .eq('slug', row.slug)
        .select('slug');
      if (error) throw error;
      if (!data || !data.length) {
        const check = await SB.from('categories').select('slug').eq('slug', row.slug).maybeSingle();
        if (check.error) throw check.error;
        if (!check.data) return upsertCategoryCloud(row);
        throw new Error('The category was not updated. Sign in as the admin and try again.');
      }
      return true;
    } catch (err) {
      if (isMissingRelation(err)) {
        categoriesCloud = false;
        console.warn('Categories table missing; storing categories locally.', err);
        return false;
      }
      throw err;
    }
  }

  async function addCategory(input) {
    const label = String((input && input.label) || '').trim();
    const slug = slugify((input && input.slug) || label);
    if (!label) return Promise.reject(new Error('Category name is required.'));
    if (!slug) return Promise.reject(new Error('Category slug is required.'));
    const current = getCategories();
    if (current.some(c => c.slug === slug)) {
      return Promise.reject(new Error('That category already exists.'));
    }
    const icon = String((input && input.icon) || 'tag') || 'tag';
    const created = { slug, label, icon };
    await upsertCategoryCloud(created);
    const next = current.concat([created]);
    categoryCache = next;
    writeLS(LS_CATEGORIES, next);
    await logActivity('category_created', 'category', created.slug, `Added category “${created.label}”`, { slug: created.slug });
    return created;
  }

  async function updateCategory(slug, input) {
    const target = String(slug || '');
    const current = getCategories();
    const existing = current.find(c => c.slug === target);
    if (!existing) throw new Error('Category not found.');
    const label = String((input && input.label) || '').trim();
    if (!label) throw new Error('Category name is required.');
    const icon = String((input && input.icon) || existing.icon || 'tag') || 'tag';
    const updated = { slug: target, label, icon };
    const savedToCloud = await updateCategoryCloud(updated);
    const next = current.map(c => c.slug === target ? updated : c);
    categoryCache = next;
    writeLS(LS_CATEGORIES, next);
    const products = getProducts();
    const affected = products.filter(p => p.category === target);
    if (affected.length) {
      const relabeled = products.map(p => p.category === target ? { ...p, categoryLabel: label } : p);
      if (SB && savedToCloud) {
        const { error } = await SB.from('products')
          .update({ category_label: label })
          .eq('category', target)
          .select('id');
        if (error) {
          throw new Error('Category name saved, but products could not be relabeled. Please try again.');
        }
      }
      productCache = relabeled;
      writeLS(LS_PRODUCTS, relabeled);
    }
    await logActivity('category_updated', 'category', target, `Renamed category “${existing.label}” to “${label}”`, { slug: target, previous: existing.label });
    return updated;
  }

  async function deleteCategory(slug) {
    const target = String(slug || '');
    const current = getCategories();
    const targetCategory = current.find(c => c.slug === target);
    if (!targetCategory) throw new Error('Category not found.');
    const products = getProducts();
    const affected = products.filter(p => p.category === target);
    const remaining = current.filter(c => c.slug !== target);
    const fallback = remaining[0] || null;
    const fallbackSlug = fallback ? fallback.slug : '';
    const fallbackLabel = fallback ? fallback.label : 'Uncategorized';
    if (affected.length && SB && categoriesCloud) {
      const { error } = await SB.from('products')
        .update({ category: fallbackSlug, category_label: fallbackLabel })
        .eq('category', target)
        .select('id');
      if (error) throw new Error('Could not move the products in this category. Please try again.');
    }
    if (SB && categoriesCloud) {
      try {
        const { data, error } = await SB.from('categories')
          .delete()
          .eq('slug', target)
          .select('slug');
        if (error) throw error;
        if (!data || !data.length) {
          const check = await SB.from('categories').select('slug').eq('slug', target).maybeSingle();
          if (!check.error && check.data) {
            throw new Error('The category was not deleted. Sign in as the admin and try again.');
          }
        }
      } catch (err) {
        if (isMissingRelation(err)) {
          categoriesCloud = false;
        } else {
          throw err;
        }
      }
    }
    if (affected.length) {
      const moved = products.map(p => p.category === target
        ? { ...p, category: fallbackSlug, categoryLabel: fallbackLabel }
        : p);
      productCache = moved;
      writeLS(LS_PRODUCTS, moved);
    }
    const next = remaining;
    categoryCache = next;
    writeLS(LS_CATEGORIES, next);
    await logActivity('category_deleted', 'category', target, `Deleted category “${targetCategory.label}”`, { slug: target, movedProducts: affected.length });
    return true;
  }

  let updateCache = null;
  let updatesCloud = true;

  function localUpdates() {
    const saved = readLS(LS_UPDATES);
    if (Array.isArray(saved)) {
      return saved.map((u, i) => {
        if (typeof u === 'string') return { id: 'u' + (i + 1), text: u.trim() };
        return { id: String((u && u.id) || 'u' + (i + 1)), text: String((u && u.text) || '').trim() };
      }).filter(u => u.text);
    }
    return hasCloud ? [] : DEFAULT_UPDATES.map(u => ({ ...u }));
  }

  function getUpdates() {
    if (!updateCache) updateCache = localUpdates();
    return updateCache.map(u => ({ ...u }));
  }

  function updateId() {
    return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  async function syncUpdates(list) {
    if (!SB || !updatesCloud) return;
    try {
      const rows = list.map((u, i) => ({ id: u.id, message: u.text, position: i }));
      if (rows.length) {
        const { error } = await SB.from('announcements').upsert(rows, { onConflict: 'id' });
        if (error) throw error;
      }
      const { data: existing, error: readError } = await SB.from('announcements').select('id');
      if (readError) throw readError;
      const keep = new Set(rows.map(r => r.id));
      const stale = (existing || []).map(r => r.id).filter(id => !keep.has(id));
      if (stale.length) {
        const { error } = await SB.from('announcements').delete().in('id', stale);
        if (error) throw error;
      }
    } catch (err) {
      if (isMissingRelation(err)) {
        updatesCloud = false;
        console.warn('Announcements table missing; storing updates locally.', err);
        return;
      }
      throw err;
    }
  }

  function saveUpdates(list) {
    const clean = list.map((u) => ({
      id: String((u && u.id) || updateId()),
      text: String((u && u.text) || '').trim()
    })).filter(u => u.text);
    const previous = getUpdates();
    updateCache = clean;
    writeLS(LS_UPDATES, updateCache);
    return syncUpdates(updateCache).then(() => getUpdates()).catch((err) => {
      updateCache = previous;
      writeLS(LS_UPDATES, previous);
      throw err;
    });
  }

  async function addUpdate(text) {
    const value = String(text || '').trim();
    if (!value) throw new Error('Update text is required.');
    const current = getUpdates();
    const created = { id: updateId(), text: value };
    if (SB && updatesCloud) {
      try {
        const { data, error } = await SB.from('announcements')
          .insert({ id: created.id, message: value, position: current.length })
          .select('id');
        if (error) throw error;
        if (!data || !data.length) {
          throw new Error('The update was not saved. Sign in as the admin and try again.');
        }
      } catch (err) {
        if (isMissingRelation(err)) {
          updatesCloud = false;
          console.warn('Announcements table missing; storing updates locally.', err);
        } else {
          throw err;
        }
      }
    }
    const next = current.concat([created]);
    updateCache = next;
    writeLS(LS_UPDATES, next);
    await logActivity('update_created', 'update', created.id, `Posted store update: “${value.slice(0, 100)}”`, { id: created.id });
    return created;
  }

  async function editUpdate(id, text) {
    const value = String(text || '').trim();
    if (!value) throw new Error('Update text is required.');
    const current = getUpdates();
    const index = current.findIndex((u) => u.id === id);
    if (index < 0) throw new Error('Update not found.');
    if (SB && updatesCloud) {
      try {
        const { data, error } = await SB.from('announcements')
          .update({ message: value })
          .eq('id', id)
          .select('id');
        if (error) throw error;
        if (!data || !data.length) {
          const { data: repaired, error: repairError } = await SB.from('announcements')
            .upsert({ id, message: value, position: index }, { onConflict: 'id' })
            .select('id');
          if (repairError) throw repairError;
          if (!repaired || !repaired.length) {
            throw new Error('The update was not saved. Sign in as the admin and try again.');
          }
        }
      } catch (err) {
        if (isMissingRelation(err)) {
          updatesCloud = false;
          console.warn('Announcements table missing; storing updates locally.', err);
        } else {
          throw err;
        }
      }
    }
    const next = current.map((u) => u.id === id ? { ...u, text: value } : u);
    updateCache = next;
    writeLS(LS_UPDATES, next);
    await logActivity('update_edited', 'update', id, `Edited store update: “${value.slice(0, 100)}”`, { id });
    return next;
  }

  async function deleteUpdate(id) {
    const current = getUpdates();
    const targetUpdate = current.find((u) => u.id === id);
    if (!targetUpdate) throw new Error('Update not found.');
    if (SB && updatesCloud) {
      try {
        const { data, error } = await SB.from('announcements')
          .delete()
          .eq('id', id)
          .select('id');
        if (error) throw error;
        if (!data || !data.length) {
          const check = await SB.from('announcements').select('id').eq('id', id).maybeSingle();
          if (!check.error && check.data) {
            throw new Error('The update was not deleted. Sign in as the admin and try again.');
          }
        }
      } catch (err) {
        if (isMissingRelation(err)) {
          updatesCloud = false;
          console.warn('Announcements table missing; storing updates locally.', err);
        } else {
          throw err;
        }
      }
    }
    const next = current.filter((u) => u.id !== id);
    updateCache = next;
    writeLS(LS_UPDATES, next);
    await logActivity('update_deleted', 'update', id, `Deleted store update: “${targetUpdate.text.slice(0, 100)}”`, { id });
    return next;
  }

  async function resetProducts() {
    productCache = PRODUCTS.slice();
    reviewCache = [];
    removeLS(LS_PRODUCTS);
    removeLS(LS_REVIEWS);
    if (!SB) return;
    const { error: deleteError } = await SB.from('products').delete().neq('id', '');
    if (deleteError) throw deleteError;
    const { error: insertError } = await SB.from('products').insert(PRODUCTS.map(toProductRow));
    if (insertError) throw insertError;
    await refresh();
  }

  function getProduct(id) {
    return getProducts().find(p => p.id === id) || null;
  }

  function allReviews() {
    if (!reviewCache) reviewCache = localReviews();
    return reviewCache;
  }

  function getReviews(productId) {
    const list = allReviews();
    if (!productId) return list.slice();
    return list.filter(r => r.productId === productId);
  }

  function likedSet() {
    try { return new Set(JSON.parse(localStorage.getItem(LS_LIKED)) || []); } catch (e) { return new Set(); }
  }

  function isReviewLiked(id) {
    return likedSet().has(id);
  }

  function clientId() {
    let id = null;
    try { id = localStorage.getItem(LS_CLIENT); } catch (e) {}
    if (!id) {
      id = 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
      try { localStorage.setItem(LS_CLIENT, id); } catch (e) {}
    }
    return id;
  }

  function toggleReviewLike(id) {
    const review = allReviews().find(r => r.id === id);
    if (!review) return null;
    const liked = likedSet();
    const willLike = !liked.has(id);
    if (willLike) {
      liked.add(id);
      review.likes = (review.likes || 0) + 1;
    } else {
      liked.delete(id);
      review.likes = Math.max(0, (review.likes || 0) - 1);
    }
    writeLS(LS_REVIEWS, allReviews());
    writeLS(LS_LIKED, Array.from(liked));

    if (SB) {
      SB.rpc('toggle_review_like', { p_review_id: id, p_client_id: clientId() })
        .then(({ data, error }) => {
          if (error) return;
          const count = Array.isArray(data) ? data[0] : data;
          if (typeof count !== 'number') return;
          review.likes = count;
          writeLS(LS_REVIEWS, allReviews());
          document.dispatchEvent(new CustomEvent('review-likes-updated', { detail: { id, likes: count } }));
        })
        .catch(() => {});
    }
    if (willLike) {
      const product = getProduct(review.productId);
      logActivity('review_liked', 'review', id, `Liked a review${product ? ` on “${product.title}”` : ''}`, { productId: review.productId });
    }
    return { likes: review.likes, liked: willLike };
  }

  async function bumpProductReviewStats(review) {
    const product = getProduct(review.productId);
    if (!product) return;
    const prevCount = Number(product.reviews) || 0;
    const prevRating = Number(product.rating) || 0;
    const count = prevCount + 1;
    const avg = (prevRating * prevCount + Number(review.rating || 0)) / count;
    const updated = { ...product, reviews: count, rating: Math.round(avg * 10) / 10 };
    const next = getProducts().map(p => p.id === updated.id ? updated : p);
    productCache = next;
    writeLS(LS_PRODUCTS, next);
    if (!SB) return;
    const { error } = await SB.from('products')
      .update({ rating: updated.rating, reviews: updated.reviews })
      .eq('id', updated.id);
    if (error) console.warn('Product review stats update failed', error);
  }

  async function addReview(review) {
    reviewCache = allReviews();
    reviewCache.unshift(review);
    writeLS(LS_REVIEWS, reviewCache);
    if (SB) {
      const { error } = await SB.from('reviews').insert(toReviewRow(review));
      if (error) {
        reviewCache = reviewCache.filter(r => r.id !== review.id);
        writeLS(LS_REVIEWS, reviewCache);
        throw error;
      }
    }
    await bumpProductReviewStats(review);
    const product = getProduct(review.productId);
    await logActivity('review_created', 'review', review.id, `${review.name || 'A shopper'} left a ${review.rating}★ review${product ? ` on “${product.title}”` : ''}`, { productId: review.productId, rating: review.rating });
    return review;
  }

  function categoriesWithCounts() {
    const products = getProducts();
    return getCategories().map(c => ({
      ...c,
      count: products.filter(p => p.category === c.slug).length
    }));
  }

  async function fetchCloud() {
    if (!SB) return;
    const [categoryRes, updateRes, productRes, reviewRes] = await Promise.all([
      SB.from('categories').select('*').order('created_at', { ascending: true }),
      SB.from('announcements').select('*').order('position', { ascending: true }),
      SB.from('products').select('*').order('created_at', { ascending: true }),
      SB.from('reviews').select('*').order('created_at', { ascending: false })
    ]);
    if (categoryRes.error) {
      if (isMissingRelation(categoryRes.error)) categoriesCloud = false;
      console.warn('Categories unavailable; using local categories', categoryRes.error);
    } else if (categoryRes.data) {
      categoriesCloud = true;
      categoryCache = categoryRes.data.map((row) => ({
        slug: row.slug,
        label: row.label,
        icon: row.icon || 'tag'
      }));
      writeLS(LS_CATEGORIES, categoryCache);
    }
    if (updateRes.error) {
      if (isMissingRelation(updateRes.error)) updatesCloud = false;
      console.warn('Announcements unavailable; using local updates', updateRes.error);
    } else if (updateRes.data) {
      updatesCloud = true;
      updateCache = updateRes.data.map((row) => ({
        id: String(row.id),
        text: String(row.message || row.text || '')
      })).filter((u) => u.text);
      writeLS(LS_UPDATES, updateCache);
    }
    if (productRes.error) throw productRes.error;
    if (reviewRes.error) throw reviewRes.error;
    if (Array.isArray(productRes.data)) {
      productCache = productRes.data.map(mapProduct);
      writeLS(LS_PRODUCTS, productCache);
    }
    reviewCache = (reviewRes.data || []).map(mapReview);
    writeLS(LS_REVIEWS, reviewCache);
  }

  function ready() {
    if (!readyPromise) {
      readyPromise = fetchCloud().catch((err) => {
        console.warn('Supabase load failed; using local data', err);
      });
    }
    return readyPromise;
  }

  function refresh() {
    readyPromise = fetchCloud().catch((err) => {
      console.warn('Supabase refresh failed', err);
    });
    return readyPromise;
  }

  let realtimeChannel = null;
  let realtimeTimer = null;
  const pendingRealtimeTables = new Set();
  const REALTIME_TABLES = ['products', 'categories', 'announcements', 'reviews', 'review_likes'];

  function scheduleRealtimeRefresh(table) {
    if (table) pendingRealtimeTables.add(table);
    clearTimeout(realtimeTimer);
    realtimeTimer = setTimeout(async () => {
      const tables = Array.from(pendingRealtimeTables);
      pendingRealtimeTables.clear();
      await refresh();
      document.dispatchEvent(new CustomEvent('catalog:updated', { detail: { tables } }));
    }, 250);
  }

  function initRealtime() {
    if (!SB || typeof SB.channel !== 'function' || realtimeChannel) return;
    let channel = SB.channel('stylepoint-catalog-realtime');
    REALTIME_TABLES.forEach((table) => {
      channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => scheduleRealtimeRefresh(table));
    });
    realtimeChannel = channel.subscribe();
  }

  async function migrateIfEmpty() {
    if (!SB) return false;
    let changed = false;
    const productCount = await SB.from('products').select('id', { count: 'exact', head: true });
    if (productCount.error) throw productCount.error;
    if (!productCount.count) {
      const local = localProducts();
      if (local.length) { await syncProducts(local); changed = true; }
    }
    const reviewCount = await SB.from('reviews').select('id', { count: 'exact', head: true });
    if (reviewCount.error) throw reviewCount.error;
    if (!reviewCount.count) {
      const saved = localReviews();
      for (const review of saved) {
        if (Array.isArray(review.images)) {
          const next = [];
          for (const id of review.images) next.push(await toRemoteMedia(id, 'image', 'review'));
          review.images = next;
        }
        const { error } = await SB.from('reviews').insert(toReviewRow(review));
        if (!error) changed = true;
      }
      writeLS(LS_REVIEWS, saved);
    }
    if (changed) await refresh();
    return changed;
  }

  window.CATALOG = {
    products: PRODUCTS,
    get categories() { return getCategories(); },
    get categoriesLocalOnly() { return !!SB && !categoriesCloud; },
    artNames: ART_NAMES,
    reviews: REVIEWS,
    getProducts,
    saveProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    resetProducts,
    getProduct,
    getCategories,
    saveCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    getUpdates,
    saveUpdates,
    addUpdate,
    editUpdate,
    deleteUpdate,
    get updatesLocalOnly() { return !!SB && !updatesCloud; },
    getReviews,
    addReview,
    isReviewLiked,
    toggleReviewLike,
    categoriesWithCounts,
    ready,
    refresh,
    migrateIfEmpty,
    hasCloud,
    logActivity,
    initRealtime
  };

  initRealtime();
})();
