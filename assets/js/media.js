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

  async function fetchWithTimeout(url, options, ms) {
    if (!window.AbortController) return fetch(url, options);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, Object.assign({}, options, { signal: controller.signal }));
    } finally {
      clearTimeout(timer);
    }
  }

  function isTransientError(error) {
    if (!error) return false;
    const message = String(error.message || error || '');
    const code = String(error.statusCode || error.code || '');
    return /failed to fetch|networkerror|network request failed|load failed|fetch failed|aborted|timed out|timeout/i.test(message) || code === '0';
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function retryTransient(operation, attempts) {
    const tries = attempts || 2;
    let lastError;
    for (let i = 0; i < tries; i++) {
      try {
        return await operation();
      } catch (err) {
        lastError = err;
        if (!isTransientError(err) || i === tries - 1) throw err;
        await wait(350 * (i + 1));
      }
    }
    throw lastError;
  }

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

  const MIME_BY_EXT = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
    gif: 'image/gif', avif: 'image/avif', bmp: 'image/bmp', heic: 'image/heic',
    heif: 'image/heif', tif: 'image/tiff', tiff: 'image/tiff', svg: 'image/svg+xml',
    mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg',
    mov: 'video/quicktime', avi: 'video/x-msvideo', mkv: 'video/x-matroska',
    '3gp': 'video/3gpp', flv: 'video/x-flv', wmv: 'video/x-ms-wmv'
  };

  function mimeFor(file) {
    const type = String(file.type || '').toLowerCase();
    if (type && type !== 'application/octet-stream') {
      return type === 'image/jpg' ? 'image/jpeg' : type;
    }
    return MIME_BY_EXT[extensionFor(file)] || type;
  }

  function storagePathFromUrl(url) {
    const match = String(url).match(/\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/([^?]+)/);
    if (!match) return null;
    return { bucket: decodeURIComponent(match[1]), path: decodeURIComponent(match[2]) };
  }

  async function adminAccessToken() {
    if (!SB || !SB.auth) return null;
    try {
      const { data } = await SB.auth.getSession();
      return data && data.session ? data.session.access_token : null;
    } catch (err) {
      return null;
    }
  }

  async function imagekitPut(file, kind) {
    const accessToken = await adminAccessToken();
    if (!accessToken) throw new Error('No admin session');

    const authRes = await retryTransient(() => fetchWithTimeout('/api/imagekit-auth', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` }
    }, 15000), 2);
    if (!authRes.ok) throw new Error('ImageKit auth unavailable');
    const auth = await authRes.json();

    let fileName = safeName(file.name);
    if (!/\.[a-z0-9]+$/i.test(fileName)) fileName += '.' + extensionFor(file);

    const form = new FormData();
    form.append('file', file);
    form.append('fileName', fileName);
    form.append('publicKey', auth.publicKey);
    form.append('token', auth.token);
    form.append('expire', String(auth.expire));
    form.append('signature', auth.signature);
    form.append('folder', kind === 'video' ? '/products/videos' : '/products/images');
    form.append('useUniqueFileName', 'true');

    const uploadRes = await retryTransient(() => fetchWithTimeout('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      body: form
    }, kind === 'video' ? 300000 : 60000), 2);
    if (!uploadRes.ok) throw new Error('ImageKit upload failed');
    const data = await uploadRes.json();
    if (!data.url) throw new Error('ImageKit returned no URL');
    if (!data.fileId) return data.url;
    const separator = data.url.indexOf('?') === -1 ? '?' : '&';
    return data.url + separator + 'ik_fileId=' + encodeURIComponent(data.fileId);
  }

  async function cloudPut(file, kind, scope) {
    if (scope !== 'review') {
      try {
        return await imagekitPut(file, kind);
      } catch (err) {
        console.warn('ImageKit unavailable; falling back to Supabase Storage.', err);
      }
    }

    const bucket = scope === 'review' ? BUCKET_REVIEW : BUCKET_PRODUCT;
    if (!SB || !SB.storage) throw new Error('Cloud storage is unavailable');
    const folder = kind === 'video' ? 'videos' : 'images';
    let base = safeName(file.name);
    if (!/\.[a-z0-9]+$/i.test(base)) base += '.' + extensionFor(file);
    const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}-${base}`;
    const contentType = mimeFor(file);
    let uploadError = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await SB.storage.from(bucket).upload(path, file, {
        cacheControl: '31536000',
        contentType: contentType || undefined,
        upsert: false
      });
      if (!error) { uploadError = null; break; }
      if (/already exists|duplicate/i.test(String(error.message || ''))) { uploadError = null; break; }
      uploadError = error;
      if (!isTransientError(error) || attempt === 2) break;
      await wait(400 * (attempt + 1));
    }
    if (uploadError) throw uploadError;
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
    const ikMatch = String(id).match(/[?&]ik_fileId=([^&]+)/);
    if (ikMatch) {
      const accessToken = await adminAccessToken();
      if (accessToken) {
        try {
          await fetch('/api/imagekit-delete', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({ fileId: decodeURIComponent(ikMatch[1]) })
          });
        } catch (err) {}
      }
      return;
    }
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
    delete el.dataset.mediaQueued;
    if (el.tagName === 'IMG') el.decoding = 'async';
    return getURL(id).then((url) => {
      if (!url) { markMissing(el); return; }
      el.src = url;
      el.classList.add('media-loaded');
      if (el.tagName === 'VIDEO') { try { el.load(); } catch (e) {} }
      const posterId = el.getAttribute('data-poster-media');
      if (posterId) getURL(posterId).then((p) => { if (p) el.poster = p; });
    }).catch(() => { markMissing(el); });
  }

  let lazyObserver = null;
  function queueHydrate(nodes) {
    if (!nodes.length) return Promise.resolve();
    if (!('IntersectionObserver' in window)) return Promise.all(nodes.map(hydrateNode));
    if (!lazyObserver) {
      lazyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          lazyObserver.unobserve(entry.target);
          hydrateNode(entry.target);
        });
      }, { rootMargin: '300px 0px' });
    }
    nodes.forEach((node) => {
      if (!node || node.dataset.mediaBound === '1' || node.dataset.mediaQueued === '1') return;
      if (!node.isConnected) { hydrateNode(node); return; }
      node.dataset.mediaQueued = '1';
      lazyObserver.observe(node);
    });
    return Promise.resolve();
  }

  function hydrate(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const nodes = Array.from(scope.querySelectorAll('[data-media]'));
    if (scope.matches && scope.matches('[data-media]')) nodes.push(scope);
    return queueHydrate(nodes);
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
        queueHydrate(batch);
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
