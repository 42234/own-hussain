/* StylePoint - customer authentication, navbar profile menu and profile helpers */
(function () {
  const AUTH_PAGE = 'auth.html';
  const PROFILE_PAGE = 'profile.html';
  const AVATAR_BUCKET = 'avatars';
  const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
  const LEGACY_ACCOUNTS_KEY = 'neon_local_accounts';
  const LEGACY_SESSION_KEY = 'neon_local_session';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const escapeHTML = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const SB = window.SB || null;
  let session = null;
  let user = null;
  let authResolved = false;

  function pageName() {
    return location.pathname.split('/').pop() || 'index.html';
  }

  function isAuthPage() { return /^auth(?:\.html)?$/i.test(pageName()); }
  function isProfilePage() { return /^profile(?:\.html)?$/i.test(pageName()); }
  function isProductPage() { return /^product(?:\.html)?$/i.test(pageName()); }

  function currentUrl() {
    return pageName() + location.search + location.hash;
  }

  function safeNext(value) {
    const raw = String(value || '').trim();
    if (!raw) return 'index.html';
    if (/^(?:[a-z]+:)?\/\//i.test(raw) || /^javascript:/i.test(raw)) {
      try {
        const url = new URL(raw, location.href);
        if (url.origin === location.origin) {
          return (url.pathname.replace(/^\/+/, '') || 'index.html') + url.search + url.hash;
        }
      } catch (err) {}
      return 'index.html';
    }
    if (raw.startsWith('/')) return raw.replace(/^\/+/, '') || 'index.html';
    return raw;
  }

  function nextFromQuery() {
    try {
      return safeNext(new URLSearchParams(location.search).get('next'));
    } catch (err) {
      return 'index.html';
    }
  }

  function authUrl(next) {
    return AUTH_PAGE + '?next=' + encodeURIComponent(safeNext(next || currentUrl()));
  }

  function redirectToAuth(next) {
    location.replace(authUrl(next));
  }

  function isLocalDev() {
    const host = String(location.hostname || '').toLowerCase();
    return location.protocol === 'file:'
      || host === 'localhost'
      || host === '127.0.0.1'
      || host === '::1'
      || host === '[::1]';
  }

  function clearLegacyLocalAuth() {
    try {
      localStorage.removeItem(LEGACY_ACCOUNTS_KEY);
      localStorage.removeItem(LEGACY_SESSION_KEY);
    } catch (err) {}
  }

  clearLegacyLocalAuth();

  const ready = (async () => {
    if (SB && SB.auth) {
      try {
        const { data } = await SB.auth.getSession();
        session = data && data.session ? data.session : null;
        user = session ? session.user : null;
      } catch (err) {
        session = null;
        user = null;
      }
    }
    authResolved = true;
    return session;
  })();

  function isAuthed() { return !!(session && user); }
  function getUser() { return user; }
  function getSession() { return session; }

  function displayName(target) {
    const account = target || user;
    if (!account) return 'Shopper';
    const meta = account.user_metadata || {};
    const name = meta.full_name || meta.name || (account.email ? account.email.split('@')[0] : 'Shopper');
    return String(name || 'Shopper').trim() || 'Shopper';
  }

  function avatarUrl(target) {
    const account = target || user;
    const meta = (account && account.user_metadata) || {};
    return String(meta.avatar_url || meta.picture || '');
  }

  function initialFor(name) {
    const value = String(name || '').trim();
    return value ? value.charAt(0).toUpperCase() : 'S';
  }

  function icon(name) {
    return (window.UI && typeof window.UI.icon === 'function') ? window.UI.icon(name) : '';
  }

  function isRateLimited(error) {
    if (!error) return false;
    const status = error.status || error.statusCode;
    const message = String(error.message || '');
    return status === 429 || /too many requests|rate limit/i.test(message);
  }

  function apiRegisterEnabled() {
    if (!isLocalDev()) return true;
    const cfg = window.STYLEPOINT_CONFIG || {};
    return cfg.AUTH_API === true;
  }

  async function signIn(email, password) {
    if (!SB || !SB.auth) throw new Error('Authentication is not configured.');
    const normalized = String(email || '').trim().toLowerCase();
    const { data, error } = await SB.auth.signInWithPassword({ email: normalized, password });
    if (error) throw error;
    session = data.session || null;
    user = data.user || (session ? session.user : null);
    renderNav();
    if (window.CATALOG && typeof window.CATALOG.logActivity === 'function') {
      const display = (user && user.user_metadata && user.user_metadata.full_name) || normalized;
      window.CATALOG.logActivity('user_signin', 'user', user && user.id, `${display} signed in`, { email: normalized });
    }
    return data;
  }

  async function tryInstantRegister(name, email, password) {
    let response;
    try {
      response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
    } catch (err) {
      return { ok: false, unavailable: true };
    }
    if (response.status === 404 || response.status === 405 || response.status === 503) {
      return { ok: false, unavailable: true };
    }
    let data = {};
    try { data = await response.json(); } catch (err) {}
    if (response.ok) return { ok: true };
    if (response.status === 429) {
      throw new Error('Could not create the account. Please try again.');
    }
    if (response.status === 409) {
      throw new Error(data.error || 'An account already exists with this email. Please sign in instead.');
    }
    if (response.status === 400) {
      throw new Error(data.error || 'Check your details and try again.');
    }
    return { ok: false, unavailable: true };
  }

  async function signUp(name, email, password) {
    if (!SB || !SB.auth) throw new Error('Authentication is not configured.');
    const fullName = String(name || '').trim();
    const normalized = String(email || '').trim().toLowerCase();

    if (apiRegisterEnabled()) {
      const instant = await tryInstantRegister(fullName, normalized, password);
      if (instant.ok) {
        const result = await signIn(normalized, password);
        if (window.CATALOG && typeof window.CATALOG.logActivity === 'function') {
          window.CATALOG.logActivity('user_signup', 'user', result.user && result.user.id, `${fullName || normalized} created an account`, { email: normalized });
        }
        return { user: result.user, session: result.session, instant: true };
      }
    }

    const { data, error } = await SB.auth.signUp({
      email: normalized,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error) {
      if (isRateLimited(error)) {
        throw new Error('Could not create the account. Please try again.');
      }
      throw error;
    }
    if (data.session) {
      session = data.session;
      user = data.user || data.session.user;
      renderNav();
      if (window.CATALOG && typeof window.CATALOG.logActivity === 'function') {
        window.CATALOG.logActivity('user_signup', 'user', user && user.id, `${fullName || normalized} created an account`, { email: normalized });
      }
      return data;
    }

    throw new Error('Your account is not auto-confirmed yet. Run supabase/setup.sql in Supabase SQL Editor or turn off "Confirm email" in Supabase Auth settings.');
  }

  async function signOut() {
    if (SB && SB.auth) {
      try { await SB.auth.signOut(); } catch (err) {}
    }
    session = null;
    user = null;
    renderNav();
  }

  async function updateName(name) {
    const fullName = String(name || '').trim();
    if (!fullName) throw new Error('Please enter your name.');
    if (!SB || !SB.auth) throw new Error('Authentication is not configured.');
    const { data, error } = await SB.auth.updateUser({ data: { full_name: fullName } });
    if (error) throw error;
    user = data.user || user;
    renderNav();
    return user;
  }

  function extensionFor(file) {
    const match = /\.([a-z0-9]+)$/i.exec(file.name || '');
    if (match) return match[1].toLowerCase();
    const type = String(file.type || '').split('/')[1] || '';
    return type.replace(/[^a-z0-9]/gi, '') || 'jpg';
  }

  async function uploadAvatar(file) {
    if (!isAuthed()) throw new Error('Please sign in first.');
    if (!file) throw new Error('Choose an image first.');
    if (!/^image\//i.test(file.type || '')) throw new Error('Please choose an image file.');
    if (file.size > MAX_AVATAR_BYTES) throw new Error('Please choose an image under 5 MB.');
    if (!SB || !SB.auth) throw new Error('Authentication is not configured.');

    const ext = extensionFor(file);
    const stamp = Date.now().toString(36);
    const fileName = 'avatar-' + stamp + '.' + ext;
    const options = {
      cacheControl: '31536000',
      contentType: file.type || undefined,
      upsert: false
    };

    let bucket = AVATAR_BUCKET;
    let path = user.id + '/' + fileName;
    let { error } = await SB.storage.from(bucket).upload(path, file, options);

    if (error) {
      bucket = (window.STYLEPOINT_CONFIG && window.STYLEPOINT_CONFIG.MEDIA_BUCKET_REVIEW) || 'review-media';
      path = 'avatars/' + user.id + '/' + fileName;
      const fallback = await SB.storage.from(bucket).upload(path, file, options);
      if (fallback.error) throw fallback.error;
    }

    const { data } = SB.storage.from(bucket).getPublicUrl(path);
    const url = data && data.publicUrl;
    if (!url) throw new Error('Could not create an image URL.');

    const { data: updated, error: updateError } = await SB.auth.updateUser({ data: { avatar_url: url } });
    if (updateError) throw updateError;
    user = updated.user || user;
    renderNav();
    return url;
  }

  function navTemplate() {
    if (!isAuthed()) {
      return `<a class="btn btn-ghost btn-sm nav-signin" href="${authUrl()}">Sign in</a>`;
    }
    const name = displayName();
    const avatar = avatarUrl();
    return `<div class="nav-user" id="navUser">
      <button class="nav-user-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Account menu">
        <span class="nav-user-avatar">${avatar
          ? `<img src="${escapeHTML(avatar)}" alt="">`
          : escapeHTML(initialFor(name))}</span>
        <span class="nav-user-name">${escapeHTML(name)}</span>
        <svg class="nav-user-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      <div class="nav-user-menu" hidden>
        <a class="nav-user-item" href="${PROFILE_PAGE}">${icon('user')}<span>My profile</span></a>
        <button class="nav-user-item nav-user-logout" type="button" data-auth-logout>${icon('arrow')}<span>Log out</span></button>
      </div>
    </div>`;
  }

  function bindNav() {
    const btn = $('.nav-user-btn');
    const menu = $('.nav-user-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', (e) => e.stopPropagation());
  }

  function renderNav() {
    const actions = $('.nav-actions');
    if (!actions) return;
    let mount = $('#navUserMount', actions);
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'navUserMount';
      mount.className = 'nav-user-mount';
      actions.insertBefore(mount, actions.firstChild);
    }
    mount.innerHTML = navTemplate();
    bindNav();
  }

  function closeNavMenu() {
    const menu = $('.nav-user-menu');
    const btn = $('.nav-user-btn');
    if (menu && !menu.hidden) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function findGatedTarget(target) {
    const link = target.closest('a[href]');
    if (link) {
      const href = link.getAttribute('href') || '';
      if (/(?:^|\/)product(?:\.html)?(?:[?#]|$)/i.test(href)) {
        return { target: href, link: true };
      }
    }
    const action = target.closest('[data-add-to-cart], .buy-link, .cart-buy');
    if (action) return { target: null, link: false };
    return null;
  }

  document.addEventListener('click', async (e) => {
    if (e.defaultPrevented) return;

    const logout = e.target.closest('[data-auth-logout]');
    if (logout) {
      e.preventDefault();
      await signOut();
      if (window.UI) window.UI.toast('Signed out.', 'info');
      if (isProfilePage()) location.replace(AUTH_PAGE);
      return;
    }

    const gate = findGatedTarget(e.target);
    if (!gate) {
      if (!e.target.closest('.nav-user')) closeNavMenu();
      return;
    }
    if (authResolved && isAuthed()) return;

    e.preventDefault();
    e.stopPropagation();

    if (!authResolved) {
      await ready;
      if (isAuthed()) {
        if (gate.target) location.href = gate.target;
        else location.reload();
        return;
      }
    }
    redirectToAuth(gate.target || currentUrl());
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNavMenu();
  });

  if (SB && SB.auth) {
    SB.auth.onAuthStateChange((event, nextSession) => {
      session = nextSession || null;
      user = session ? session.user : null;
      renderNav();
      if (event === 'SIGNED_OUT' && isProfilePage()) redirectToAuth();
    });
  }

  ready.then(() => {
    renderNav();
    if (isProductPage() || isProfilePage()) {
      if (!isAuthed()) redirectToAuth();
    }
  });

  window.AUTH = {
    ready,
    isAuthed,
    getUser,
    getSession,
    displayName,
    avatarUrl,
    initialFor,
    signIn,
    signUp,
    signOut,
    updateName,
    uploadAvatar,
    redirectToAuth,
    authUrl,
    nextFromQuery,
    safeNext,
    renderNav,
    isAuthPage,
    isProfilePage,
    isProductPage
  };
})();
