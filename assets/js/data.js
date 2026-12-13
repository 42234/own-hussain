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

  const CATEGORIES = [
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
  const LS_LIKED = 'neon_review_likes';

  function readLS(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  let productCache;

  function getProducts() {
    if (!productCache) {
      const saved = readLS(LS_PRODUCTS);
      productCache = Array.isArray(saved) ? saved : PRODUCTS;
    }
    return productCache.slice();
  }

  function saveProducts(list) {
    productCache = list;
    try { localStorage.setItem(LS_PRODUCTS, JSON.stringify(list)); } catch (e) {}
  }

  function resetProducts() {
    productCache = undefined;
    try { localStorage.removeItem(LS_PRODUCTS); } catch (e) {}
  }

  function getProduct(id) {
    return getProducts().find(p => p.id === id) || null;
  }

  function getReviews(productId) {
    const saved = readLS(LS_REVIEWS) || [];
    if (!productId) return saved;
    return saved.filter(r => r.productId === productId);
  }

  function likedSet() {
    try { return new Set(JSON.parse(localStorage.getItem(LS_LIKED)) || []); } catch (e) { return new Set(); }
  }

  function isReviewLiked(id) {
    return likedSet().has(id);
  }

  function toggleReviewLike(id) {
    const saved = readLS(LS_REVIEWS) || [];
    const review = saved.find(r => r.id === id);
    if (!review) return null;
    const liked = likedSet();
    if (liked.has(id)) {
      liked.delete(id);
      review.likes = Math.max(0, (review.likes || 0) - 1);
    } else {
      liked.add(id);
      review.likes = (review.likes || 0) + 1;
    }
    try {
      localStorage.setItem(LS_REVIEWS, JSON.stringify(saved));
      localStorage.setItem(LS_LIKED, JSON.stringify(Array.from(liked)));
    } catch (e) {}
    return { likes: review.likes, liked: liked.has(id) };
  }

  function addReview(review) {
    const saved = readLS(LS_REVIEWS) || [];
    saved.unshift(review);
    try { localStorage.setItem(LS_REVIEWS, JSON.stringify(saved)); } catch (e) {}
    return review;
  }

  function categoriesWithCounts() {
    const products = getProducts();
    return CATEGORIES.map(c => ({
      ...c,
      count: products.filter(p => p.category === c.slug).length
    }));
  }

  window.CATALOG = {
    products: PRODUCTS,
    categories: CATEGORIES,
    artNames: ART_NAMES,
    reviews: REVIEWS,
    getProducts,
    saveProducts,
    resetProducts,
    getProduct,
    getReviews,
    addReview,
    isReviewLiked,
    toggleReviewLike,
    categoriesWithCounts
  };
})();
