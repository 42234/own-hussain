const DB_NAME = 'affiliate-db';
const DB_VERSION = 3;

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = request.result;
      if (!db.objectStoreNames.contains('products')) {
        const p = db.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
        p.createIndex('bySlug', 'slug', { unique: true });
        p.createIndex('byCategory', 'category', {});
      }
      if (!db.objectStoreNames.contains('comments')) {
        db.createObjectStore('comments', { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains('clicks')) {
        db.createObjectStore('clicks', { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains('media')) {
        db.createObjectStore('media', { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings');
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
    request.onblocked = () => reject(new Error('Database upgrade blocked'));
  });
}

// Media cache: id -> objectURL
const mediaCache = {};

export const Store = {
  async init() {
    this.db = await openDB();
    // Load any pending settings
    this.settings = await this._getAll('settings');
    if (this.settings.length === 0) {
      await this._add('settings', { key: 'adminEmail', value: 'admin@stylepoint.com' });
      await this._add('settings', { key: 'adminPasswordHash', value: '' });
      await this._add('settings', { key: 'siteName', value: 'StylePoint Affiliate' });
    }
    // Derive hash for default password 'Admin@12345'
    const msg = typeof crypto !== 'undefined' ? crypto.subtle.digest : null;
    if (msg) {
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('Admin@12345'));
      const h = Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
      await this._add('settings', { key: 'adminPasswordHash', value: h });
    }
  },

  async _getAll(store) {
    return new Promise((resolve) => {
      const tx = this.db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result);
    });
  },

  async _get(store, id) {
    return new Promise((resolve) => {
      const tx = this.db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(id);
      req.onsuccess = () => resolve(req.result);
    });
  },

  async _add(store, value) {
    return new Promise((resolve) => {
      const tx = this.db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).add(value);
      req.onsuccess = () => resolve(req.result);
      tx.oncomplete = () => {};
    });
  },

  async _put(store, value) {
    return new Promise((resolve) => {
      const tx = this.db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).put(value);
      req.onsuccess = () => resolve(req.result);
      tx.oncomplete = () => {};
    });
  },

  async _delete(store, id) {
    return new Promise((resolve) => {
      const tx = this.db.transaction(store, 'readwrite');
      const req = tx.objectStore(store).delete(id);
      req.onsuccess = () => resolve(req.result);
    });
  },

  // ----- Products -----
  async getProducts() {
    return this._getAll('products');
  },

  async getProduct(id) {
    return this._get('products', id);
  },

  async addProduct(p) {
    const id = await this._add('products', {
      title: p.title,
      slug: p.slug,
      category: p.category,
      price: p.price,
      description: p.description,
      tags: p.tags || [],
      affiliateUrl: p.affiliateUrl || '',
      commentsEnabled: p.commentsEnabled !== undefined ? p.commentsEnabled : true,
      coverImageId: p.coverImageId,
      videoId: p.videoId,
      rating: p.rating ?? 0,
      viewCount: p.viewCount ?? 0,
      purchaseCount: p.purchaseCount ?? 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    // Refresh cover/video URLs if new media ids provided
    const product = await this.getProduct(id);
    return product;
  },

  async updateProduct(id, patch) {
    const product = await this.getProduct(id);
    if (!product) return null;
    const updated = { ...product, ...patch, updatedAt: new Date().toISOString() };
    await this._put('products', updated);
    return updated;
  },

  async deleteProduct(id) {
    // Also delete associated media
    const product = await this.getProduct(id);
    if (product) {
      if (product.coverImageId) await this._deleteMedia(product.coverImageId);
      if (product.videoId) await this._deleteMedia(product.videoId);
      product.media?.forEach(m => this._deleteMedia(m.id).catch(() => {}));
    }
    await this._delete('products', id);
  },

  async _deleteMedia(id) {
    return new Promise((resolve) => {
      const tx = this.db.transaction('media', 'readwrite');
      const req = tx.objectStore('media').delete(id);
      req.onsuccess = () => resolve();
    });
  },

  async putMedia(file) {
    const id = 'med-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('media', 'readwrite');
      const store = tx.objectStore('media');
      const request = store.put({
        id,
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: file.lastModified,
      }, id);
      request.onsuccess = () => resolve({ id, name: file.name, type: file.type, size: file.size });
      request.onerror = (e) => reject(e.target.error);
      tx.oncomplete = () => {};
    });
  },

  async getMediaURL(id) {
    if (mediaCache[id]) return mediaCache[id];
    return new Promise((resolve) => {
      const tx = this.db.transaction('media', 'readonly');
      const req = tx.objectStore('media').get(id);
      req.onsuccess = () => {
        const result = req.result;
        if (!result) return resolve(null);
        // Create object URL
        try {
          const url = URL.createObjectURL(new Blob([result.blob], { type: result.type }));
          mediaCache[id] = url;
          resolve(url);
        } catch (e) {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  },

  // ----- Comments -----
  async addComment(c) {
    const id = await this._add('comments', {
      productId: c.productId,
      name: c.name,
      email: c.email,
      rating: c.rating ?? 0,
      text: c.text,
      createdAt: new Date().toISOString(),
    });
    // Dispatch event so UI can update in real-time
    try { document.dispatchEvent(new CustomEvent('aff:changed', { detail: 'comments' })); } catch (_) {}
    return id;
  },

  async getComments(productId) {
    return this._getAll('comments').then(comments => {
      return comments.filter(c => c.productId === productId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });
  },

  // ----- Clicks -----
  async trackClick(productId) {
    await this._add('clicks', { productId, ts: new Date().toISOString() });
    try { document.dispatchEvent(new CustomEvent('aff:changed', { detail: 'clicks' })); } catch (_) {}
  },

  async getClicks() {
    return this._getAll('clicks');
  },

  // ----- Settings -----
  async getSetting(key) {
    const items = await this._getAll('settings');
    const item = items.find(s => s.key === key);
    return item ? item.value : null;
  },

  async setSetting(key, value) {
    await this._put('settings', { key, value });
  },

  // ----- Export/Download -----
  async exportAll() {
    const products = await this.getProducts();
    const comments = await this.getComments();
    const clicks = await this.getClicks();
    return { products, comments, clicks };
  },

  // ----- CSV export helpers -----
  async exportProductsCSV() {
    const products = await this.getProducts();
    const headers = ['ID', 'Title', 'Slug', 'Category', 'Price', 'Description', 'Tags', 'Affiliate URL', 'Rating', 'View Count', 'Purchase Count', 'Created At'];
    const rows = products.map(p => [
      p.id, p.title, p.slug, p.category, p.price, p.description, JSON.stringify(p.tags), p.affiliateUrl, p.rating, p.viewCount, p.purchaseCount, p.createdAt
    ]);
    return [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  },

  async exportCommentsCSV() {
    const comments = await this.getComments();
    const headers = ['ID', 'Product ID', 'Name', 'Email', 'Rating', 'Text', 'Created At'];
    const rows = comments.map(c => [c.id, c.productId, c.name, c.email, c.rating, c.text, c.createdAt]);
    return [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  },

  async exportClicksCSV() {
    const clicks = await this.getClicks();
    const headers = ['ID', 'Product ID', 'Timestamp'];
    const rows = clicks.map(c => [c.id, c.productId, c.ts]);
    return [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  },
};

// Initialize on import
Store.init().catch(console.error);