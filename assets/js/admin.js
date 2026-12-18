/* StylePoint Admin - shared shell, auth and helpers */
(function () {
  const SESSION_KEY = 'neon_admin';
  const FLASH_KEY = 'neon_admin_flash';
  const NOTIFY_KEY = 'neon_admin_notifications';
  const SIDEBAR_KEY = 'neon_admin_sidebar';
  const DESKTOP_QUERY = '(min-width: 961px)';
  const CAT_COLORS = {
    tech: ['#8b5cf6', '#a78bfa'], audio: ['#7c5cff', '#a78bfa'],
    home: ['#9b7bff', '#c084fc'], fitness: ['#a78bfa', '#8b5cf6'],
    gaming: ['#c4b5fd', '#7c5cff'], wearables: ['#a78bfa', '#7c5cff'],
    beauty: ['#c4b5fd', '#b794f6'], 'smart-home': ['#a78bfa', '#b794f6'],
    clothing: ['#8b5cf6', '#7c5cff']
  };
  const CATEGORY_ICONS = [
    ['tag', 'Tag'], ['tech', 'Tech'], ['audio', 'Audio'], ['home', 'Home'],
    ['fitness', 'Fitness'], ['gaming', 'Gaming'], ['wearables', 'Wearables'],
    ['beauty', 'Beauty'], ['smart-home', 'Smart Home'], ['clothing', 'Clothing'],
    ['sparkles', 'Sparkles'], ['box', 'Box'], ['heart', 'Heart'], ['bolt', 'Bolt']
  ];

  const LUCIDE_MAP = {
    chart: 'layout-dashboard', box: 'package', tag: 'tag', sparkles: 'sparkles',
    plus: 'plus', eye: 'store', arrow: 'log-out', close: 'x', check: 'check',
    bolt: 'zap', trash: 'trash-2', video: 'video', image: 'image', download: 'download',
    refresh: 'refresh-cw', search: 'search', menu: 'menu', bell: 'bell', lock: 'lock-keyhole',
    user: 'user-round', star: 'star', heart: 'heart', shield: 'shield-check'
  };

  function lucideIcon(name, cls = '') {
    const iconName = LUCIDE_MAP[name] || name || 'sparkles';
    return `<i data-lucide="${iconName}" class="ico ${cls}" aria-hidden="true"></i>`;
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (e) {}
    }
  }

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const currentPage = () => {
    const file = location.pathname.split('/').pop() || '';
    if (!file) return 'admin.html';
    if (/\.html$/i.test(file)) return file;
    return file + '.html';
  };
  const getProducts = () => window.CATALOG.getProducts();

  const NAV = [
    { icon: 'chart', label: 'Dashboard', href: 'admin.html' },
    { icon: 'box', label: 'Products', href: 'admin-products.html' },
    { icon: 'tag', label: 'Categories', href: 'admin-categories.html' },
    { icon: 'sparkles', label: 'Add updates', href: 'admin-updates.html' },
    { icon: 'plus', label: 'Publish product', href: 'admin-publish.html' }
  ];

  function setFlash(message, type) {
    try {
      sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message, type: type || 'success' }));
    } catch (e) {}
  }

  function consumeFlash() {
    let raw;
    try { raw = sessionStorage.getItem(FLASH_KEY); } catch (e) { return; }
    if (!raw) return;
    sessionStorage.removeItem(FLASH_KEY);
    try {
      const flash = JSON.parse(raw);
      setTimeout(() => window.UI.toast(flash.message, flash.type || 'success'), 350);
    } catch (e) {}
  }

  function injectSidebar() {
    const sidebar = $('#adminSidebar');
    if (!sidebar) return;
    const page = currentPage();
    sidebar.innerHTML = `
      <a class="admin-brand" href="admin.html">
        <span class="brand-mark">S</span>
        <span class="admin-brand-text"><strong>StylePoint</strong><small>Console</small></span>
      </a>
      <nav class="admin-nav" aria-label="Admin navigation">
        ${NAV.map(n => `<a class="admin-nav-link ${n.href === page ? 'is-active' : ''}" href="${n.href}">${lucideIcon(n.icon)}<span>${n.label}</span></a>`).join('')}
        <button class="admin-nav-link admin-nav-create" type="button" id="quickCategoryBtn">${lucideIcon('plus')}<span>Create category</span></button>
      </nav>
      <div class="admin-sidebar-foot">
        <a class="admin-nav-link" href="index.html">${lucideIcon('eye')}<span>View store</span></a>
        <button class="admin-nav-link" type="button" id="signOutBtn">${lucideIcon('arrow')}<span>Sign out</span></button>
      </div>`;
    const out = $('#signOutBtn', sidebar);
    if (out) out.addEventListener('click', signOut);
    const quick = $('#quickCategoryBtn', sidebar);
    if (quick) quick.addEventListener('click', () => {
      const shell = $('#adminDashboard');
      if (shell && !isDesktop()) {
        shell.classList.remove('sidebar-open');
        const toggle = $('[data-admin-toggle]');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
      openCategoryModal();
    });
    refreshIcons();
  }

  let categoryModalBound = false;

  function closeCategoryModal() {
    const modal = document.getElementById('adminCategoryModal');
    if (modal) modal.classList.remove('is-open');
  }

  function openCategoryModal() {
    let modal = document.getElementById('adminCategoryModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'adminCategoryModal';
      modal.className = 'admin-modal';
      modal.innerHTML = `
        <div class="admin-modal-backdrop" data-modal-close></div>
        <div class="admin-modal-card" role="dialog" aria-modal="true" aria-labelledby="quickCatTitle">
          <div class="admin-modal-head">
            <span class="panel-title" id="quickCatTitle"><span class="pt-ico">${lucideIcon('plus')}</span> New category</span>
            <button class="admin-modal-close" type="button" data-modal-close aria-label="Close">${lucideIcon('close')}</button>
          </div>
          <form id="quickCategoryForm" novalidate>
            <div class="field">
              <label for="quickCatLabel">Category name</label>
              <input class="input" id="quickCatLabel" type="text" maxlength="60" placeholder="e.g. Shoes" required>
            </div>
            <div class="field">
              <label for="quickCatSlug">Slug (optional)</label>
              <input class="input" id="quickCatSlug" type="text" maxlength="60" placeholder="auto-generated">
            </div>
            <div class="field">
              <label for="quickCatIcon">Icon</label>
              <select class="input" id="quickCatIcon"></select>
            </div>
            <p class="field-hint">New categories appear in the publish form and on the storefront filter bar.</p>
            <div class="form-actions">
              <button class="btn btn-primary" type="submit" id="quickCatSubmit">Create category</button>
              <button class="btn btn-ghost" type="button" data-modal-close>Cancel</button>
            </div>
          </form>
        </div>`;
      document.body.appendChild(modal);
    }
    if (!categoryModalBound) {
      categoryModalBound = true;
      modal.addEventListener('click', (e) => {
        if (e.target.closest('[data-modal-close]')) closeCategoryModal();
      });
      const form = modal.querySelector('#quickCategoryForm');
      if (form) form.addEventListener('submit', submitQuickCategory);
    }
    const iconSelect = modal.querySelector('#quickCatIcon');
    if (iconSelect && !iconSelect.options.length) {
      iconSelect.innerHTML = CATEGORY_ICONS
        .map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
      iconSelect.value = 'tag';
    }
    modal.classList.add('is-open');
    refreshIcons();
    const nameInput = modal.querySelector('#quickCatLabel');
    if (nameInput) setTimeout(() => nameInput.focus(), 40);
  }

  async function submitQuickCategory(e) {
    e.preventDefault();
    const modal = document.getElementById('adminCategoryModal');
    if (!modal) return;
    const labelEl = modal.querySelector('#quickCatLabel');
    const slugEl = modal.querySelector('#quickCatSlug');
    const iconEl = modal.querySelector('#quickCatIcon');
    const btn = modal.querySelector('#quickCatSubmit');
    const label = labelEl.value.trim();
    if (!label) {
      window.UI.toast('Enter a category name.', 'error');
      labelEl.focus();
      return;
    }
    if (btn) btn.disabled = true;
    try {
      const cat = await window.CATALOG.addCategory({
        label,
        slug: slugEl.value.trim(),
        icon: iconEl.value || 'tag'
      });
      closeCategoryModal();
      modal.querySelector('#quickCategoryForm').reset();
      if (iconEl) iconEl.value = 'tag';
      window.dispatchEvent(new CustomEvent('catalog:categories-changed', {
        detail: { slug: cat.slug, label: cat.label }
      }));
      window.UI.toast(`“${cat.label}” created.`, 'success');
      if (window.CATALOG.categoriesLocalOnly) {
        window.UI.toast('Saved locally — run supabase/setup.sql to sync storefront-wide.', 'info');
      }
    } catch (err) {
      window.UI.toast((err && err.message) || 'Could not create the category.', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  const ADMIN_EMAIL = String((window.STYLEPOINT_CONFIG && window.STYLEPOINT_CONFIG.ADMIN_EMAIL) || 'hirahussain@gmail.com').trim().toLowerCase();

  function isAdminUser(account) {
    const email = String((account && account.email) || '').trim().toLowerCase();
    return !!email && email === ADMIN_EMAIL;
  }

  function showAuth(message) {
    const auth = $('#authScreen');
    const shell = $('#adminDashboard');
    if (auth) auth.style.display = 'grid';
    if (shell) shell.style.display = 'none';
    const authError = $('#authError');
    if (authError) {
      if (message) {
        authError.textContent = message;
        authError.classList.add('is-visible');
      } else {
        authError.classList.remove('is-visible');
      }
    }
  }

  async function showDashboard() {
    const auth = $('#authScreen');
    const shell = $('#adminDashboard');
    if (auth) auth.style.display = 'none';
    if (shell) shell.style.display = 'block';

    if (window.CATALOG && window.CATALOG.ready) {
      try { await window.CATALOG.ready(); } catch (e) {}
    }
    injectSidebar();
    const name = sessionStorage.getItem(SESSION_KEY) || 'Admin';
    const nameEl = $('#adminNameDisplay');
    const avatar = $('#userAvatar');
    if (nameEl) nameEl.textContent = name;
    if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
    if (window.ADMIN_PAGE && typeof window.ADMIN_PAGE.init === 'function') {
      try { window.ADMIN_PAGE.init(); } catch (err) { console.error(err); }
    }
    renderNotifications();
    refreshIcons();
    consumeFlash();
  }

  async function signOut() {
    try { if (window.SB) await window.SB.auth.signOut(); } catch (e) {}
    sessionStorage.removeItem(SESSION_KEY);
    closeCategoryModal();
    window.UI.toast('Signed out.', 'info');
    showAuth();
  }

  const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

  function bindShell() {
    const shell = $('#adminDashboard');
    const toggle = $('[data-admin-toggle]');
    const overlay = $('#adminOverlay');
    const sidebar = $('#adminSidebar');
    if (!shell) return;

    const isOpen = () => isDesktop()
      ? !shell.classList.contains('sidebar-collapsed')
      : shell.classList.contains('sidebar-open');

    const sync = () => {
      if (toggle) toggle.setAttribute('aria-expanded', String(isOpen()));
    };

    if (toggle) {
      toggle.addEventListener('click', () => {
        if (isDesktop()) {
          shell.classList.toggle('sidebar-collapsed');
          try { localStorage.setItem(SIDEBAR_KEY, shell.classList.contains('sidebar-collapsed') ? 'collapsed' : 'open'); } catch (e) {}
        } else {
          shell.classList.toggle('sidebar-open');
        }
        sync();
      });
    }
    if (overlay) overlay.addEventListener('click', () => { shell.classList.remove('sidebar-open'); sync(); });
    if (sidebar) sidebar.addEventListener('click', (e) => {
      if (e.target.closest('a') && !isDesktop()) { shell.classList.remove('sidebar-open'); sync(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        shell.classList.remove('sidebar-open');
        closeNotifications();
        closeCategoryModal();
        sync();
      }
    });
    window.addEventListener('resize', sync, { passive: true });

    try {
      if (isDesktop() && localStorage.getItem(SIDEBAR_KEY) === 'collapsed') shell.classList.add('sidebar-collapsed');
    } catch (e) {}
    sync();
  }

  /* ---------- Notifications ---------- */
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function readNotifications() {
    try {
      const list = JSON.parse(localStorage.getItem(NOTIFY_KEY));
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  function writeNotifications(list) {
    try { localStorage.setItem(NOTIFY_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {}
  }

  function timeAgo(ts) {
    const mins = Math.floor((Date.now() - ts) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  function renderNotifications() {
    const list = readNotifications();
    const badge = $('#adminNotifyBadge');
    const panelList = $('#adminNotifyList');
    const unread = list.filter((n) => !n.read).length;
    if (badge) {
      badge.hidden = unread === 0;
      badge.textContent = unread > 9 ? '9+' : String(unread);
    }
    if (!panelList) return;
    if (!list.length) {
      panelList.innerHTML = '<li class="admin-notify-empty">No notifications yet. Editing, publishing or deleting a product will appear here.</li>';
      return;
    }
    panelList.innerHTML = list.map((n) => `
      <li class="admin-notify-item">
        <span class="ni-icon">${lucideIcon(n.type === 'success' ? 'check' : 'bolt')}</span>
        <div><p>${escapeHtml(n.message)}</p><time>${timeAgo(n.time)}</time></div>
      </li>`).join('');
    refreshIcons();
  }

  function closeNotifications() {
    const panel = $('#adminNotifyPanel');
    const btn = $('#adminNotifyBtn');
    if (panel) panel.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function bindNotifications() {
    const btn = $('#adminNotifyBtn');
    const panel = $('#adminNotifyPanel');
    const clear = $('#adminNotifyClear');
    if (btn && panel) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = panel.hidden;
        panel.hidden = !opening;
        btn.setAttribute('aria-expanded', String(opening));
        if (opening && readNotifications().some((n) => !n.read)) {
          writeNotifications(readNotifications().map((n) => ({ ...n, read: true })));
          renderNotifications();
        }
      });
      panel.addEventListener('click', (e) => e.stopPropagation());
    }
    if (clear) clear.addEventListener('click', () => {
      writeNotifications([]);
      renderNotifications();
    });
    document.addEventListener('click', closeNotifications);
    renderNotifications();
  }

  function notify(message, type, options) {
    const list = readNotifications();
    list.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      message,
      type: type || 'info',
      time: Date.now(),
      read: false
    });
    writeNotifications(list);
    renderNotifications();
    if (!(options && options.silent) && window.UI) window.UI.toast(message, type || 'info');
    window.dispatchEvent(new CustomEvent('admin:activity', {
      detail: { message, type: type || 'info', time: Date.now() }
    }));
  }

  function initAuth() {
    const form = $('#loginForm');
    if (!form) return;
    const authError = $('#authError');
    let failedAttempts = 0;
    let lockUntil = 0;
    let lockTimer = null;

    function setError(msg) {
      if (!authError) return;
      authError.textContent = msg;
      authError.classList.add('is-visible');
    }

    function startLock() {
      const btn = $('#signInBtn');
      if (btn) btn.disabled = true;
      lockUntil = Date.now() + 60000;
      const tick = () => {
        const remaining = Math.ceil((lockUntil - Date.now()) / 1000);
        if (remaining <= 0) {
          clearInterval(lockTimer);
          lockUntil = 0;
          failedAttempts = 0;
          if (btn) btn.disabled = false;
          if (authError) authError.classList.remove('is-visible');
          return;
        }
        setError(`Too many attempts. Try again in ${remaining}s.`);
      };
      tick();
      clearInterval(lockTimer);
      lockTimer = setInterval(tick, 1000);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (Date.now() < lockUntil) return;
      const field = (id) => { const el = $('#' + id); return el ? el.value : ''; };
      const name = field('adminName').trim() || 'Admin';
      const email = field('adminEmail').trim().toLowerCase();
      const password = field('adminPassword');
      if (!email || !password) { setError('Enter your email and password.'); return; }

      const btn = $('#signInBtn');

      if (window.SB) {
        if (btn) btn.disabled = true;
        try {
          const { data, error } = await window.SB.auth.signInWithPassword({ email, password });
          if (error) throw error;
          if (!isAdminUser(data.user)) {
            await window.SB.auth.signOut().catch(() => {});
            throw new Error('This account is not the store admin. Sign in with the admin account.');
          }
          failedAttempts = 0;
          if (authError) authError.classList.remove('is-visible');
          const display = name !== 'Admin'
            ? name
            : (data.user && data.user.email ? data.user.email.split('@')[0] : 'Admin');
          sessionStorage.setItem(SESSION_KEY, display);
          window.UI.toast(`Welcome back, ${display}!`, 'success');
          await showDashboard();
        } catch (err) {
          failedAttempts++;
          if (failedAttempts >= 5) startLock();
          else setError((err && err.message) || 'Invalid email or password.');
        } finally {
          if (btn && Date.now() >= lockUntil) btn.disabled = false;
        }
        return;
      }

      failedAttempts++;
      if (failedAttempts >= 5) startLock();
      else setError('Admin sign-in requires a connection to Supabase.');
    });
  }

  function download(filename, text, type) {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  window.ADMIN = {
    CAT_COLORS, CATEGORY_ICONS, NAV, getProducts, setFlash, consumeFlash, notify,
    showAuth, showDashboard, signOut, download, currentPage,
    openCategoryModal, closeCategoryModal, icon: lucideIcon, refreshIcons
  };

  document.addEventListener('DOMContentLoaded', () => {
    bindShell();
    bindNotifications();
    initAuth();
    refreshIcons();

    setTimeout(async () => {
      if (window.SB) {
        try {
          const { data } = await window.SB.auth.getSession();
          const sessionUser = data && data.session ? data.session.user : null;
          if (sessionUser && isAdminUser(sessionUser)) {
            const email = sessionUser.email;
            if (email) sessionStorage.setItem(SESSION_KEY, email.split('@')[0]);
            await showDashboard();
          } else if (sessionUser) {
            showAuth(`You are signed in as ${sessionUser.email || 'another account'}, which is not the store admin. Sign in with the admin account to manage the store.`);
          } else {
            showAuth();
          }
        } catch (e) {
          showAuth();
        }
        window.SB.auth.onAuthStateChange((event) => {
          if (event === 'SIGNED_OUT') showAuth();
        });
        return;
      }

      if (sessionStorage.getItem(SESSION_KEY)) showDashboard();
      else showAuth();
    }, 0);
  });
})();
