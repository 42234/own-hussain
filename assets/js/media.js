/* StylePoint - product media storage (IndexedDB blobs) + hydration */
(function () {
  const DB_NAME = 'neon_media';
  const STORE = 'media';
  const CFG = window.STYLEPOINT_CONFIG || {};
  const SB = window.SB || null;
  const IMAGE_LIMIT = 6;
  const VIDEO_LIMIT = CFG.VIDEO_LIMIT || 300 * 1024 * 1024;
  const BUCKET_PRODUCT = CFG.MEDIA_BUCKET_PRODUCT || 'product-media';
  const BUCKET_REVIEW = CFG.MEDIA_BUCKET_REVIEW || 'review-media';

  const urlCache = new Map();
  let dbPromise = null;

  const isRemote = (value) => /^(https?:|blob:|data:)/i.test(String(value || ''));

  function safeName(name) {
    const cleaned = String(name || 'file').toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return cleaned.slice(-60) || 'file';
  }

  function extensionFor(file) {
    const match = /\.([a-z0-9]+)$/i.exec(file.name || '');
    if (match) return match[1].toLowerCase();
    const type = String(file.type || '').split('/')[1] || '';
    return type.replace(/[^a-z0-9]/gi, '') || 'bin';
  }

  function storagePathFromUrl(url) {
    const match = String(url).match(/\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/([^?]+)/);
    if (!match) return null;
    return { bucket: decodeURIComponent(match[1]), path: decodeURIComponent(match[2]) };
  }

  async function cloudPut(file, kind, scope) {
    const bucket = scope === 'review' ? BUCKET_REVIEW : BUCKET_PRODUCT;
    const folder = kind === 'video' ? 'videos' : 'images';
    let base = safeName(file.name);
    if (!/\.[a-z0-9]+$/i.test(base)) base += '.' + extensionFor(file);
    const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}-${base}`;
    const { error } = await SB.storage.from(bucket).upload(path, file, {
      cacheControl: '31536000',
      contentType: file.type || undefined,
      upsert: false
    });
    if (error) throw error;
    const { data } = SB.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('IndexedDB unsupported')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  function withStore(mode) {
    return openDB().then((db) => db.transaction(STORE, mode).objectStore(STORE));
  }

  async function put(file, meta) {
    const kind = (meta && meta.kind) || (file.type && file.type.indexOf('video/') === 0 ? 'video' : 'image');
    if (SB) return cloudPut(file, kind, meta && meta.scope);
    const id = 'm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
    const record = {
      id,
      kind,
      name: file.name || 'file',
      type: file.type || '',
      size: file.size || 0,
      blob: file,
      createdAt: Date.now()
    };
    return withStore('readwrite').then((store) => new Promise((resolve, reject) => {
      const req = store.put(record);
      req.onsuccess = () => resolve(id);
      req.onerror = () => reject(req.error);
    }));
  }

  function getRecord(id) {
    if (!id || isRemote(id)) return Promise.resolve(null);
    return withStore('readonly').then((store) => new Promise((resolve) => {
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    })).catch(() => null);
  }

  function getURL(id) {
    if (!id) return Promise.resolve('');
    if (isRemote(id)) return Promise.resolve(id);
    if (urlCache.has(id)) return Promise.resolve(urlCache.get(id));
    return getRecord(id).then((record) => {
      if (!record || !record.blob) return '';
      const url = URL.createObjectURL(record.blob);
      urlCache.set(id, url);
      return url;
    });
  }

  async function remove(id) {
    if (!id) return;
    if (isRemote(id)) {
      const info = storagePathFromUrl(id);
      if (!info || !SB) return;
      try { await SB.storage.from(info.bucket).remove([info.path]); } catch (e) {}
      return;
    }
    if (urlCache.has(id)) {
      URL.revokeObjectURL(urlCache.get(id));
      urlCache.delete(id);
    }
    return withStore('readwrite').then((store) => new Promise((resolve) => {
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    })).catch(() => {});
  }

  function markMissing(el) {
    el.classList.add('media-missing');
    const wrap = el.closest('.product-media, .gallery-main, .table-thumb, .cart-thumb, .media-cell');
    if (wrap) wrap.classList.remove('has-photo');
    el.dispatchEvent(new CustomEvent('media-missing', { bubbles: true }));
  }

  function hydrateNode(el) {
    if (el.dataset.mediaBound === '1') return Promise.resolve();
    const id = el.getAttribute('data-media');
    if (!id) return Promise.resolve();
    el.dataset.mediaBound = '1';
    return getURL(id).then((url) => {
      if (!url) { markMissing(el); return; }
      el.src = url;
      el.classList.add('media-loaded');
      if (el.tagName === 'VIDEO') { try { el.load(); } catch (e) {} }
      const posterId = el.getAttribute('data-poster-media');
      if (posterId) getURL(posterId).then((p) => { if (p) el.poster = p; });
    }).catch(() => { markMissing(el); });
  }

  function hydrate(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const nodes = Array.from(scope.querySelectorAll('[data-media]'));
    if (scope.matches && scope.matches('[data-media]')) nodes.push(scope);
    return Promise.all(nodes.map(hydrateNode));
  }

  function collectMediaNodes(node, out) {
    if (!node || node.nodeType !== 1) return;
    if (node.matches('[data-media]')) out.push(node);
    node.querySelectorAll('[data-media]').forEach((n) => out.push(n));
  }

  function initObserver() {
    if (!('MutationObserver' in window) || !document.body) return;
    let queue = [];
    let scheduled = false;
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((m) => m.addedNodes.forEach((node) => collectMediaNodes(node, queue)));
      if (!queue.length || scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        const batch = queue;
        queue = [];
        batch.forEach(hydrateNode);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    hydrate(document);
    initObserver();
  }

  window.MEDIA = {
    put,
    remove,
    get: getRecord,
    getURL,
    hydrate,
    IMAGE_LIMIT,
    VIDEO_LIMIT
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
