/* ==========================================================================
   IBRAHIM Admin — Actions, synchronisation, événements et démarrage
   ========================================================================== */
(function () {
  'use strict';

  var App = window.IBRAHIM_ADMIN;
  if (!App) return;
  var state = App.state, t = App.t, store = App.store;

  /* ------------------------------------------------------- Rendu & en-tête */
  function renderAll() {
    App.applyDoc();
    if (state.view === 'gate') {
      App.renderGate();
      App.renderSheet();
      return;
    }
    if (state.view === 'app') {
      App.renderShell();
      App.updateHeaderChrome();
      App.renderSheet();
    }
  }

  App.updateHeaderChrome = function () {
    var pill = document.getElementById('adm-status');
    var txt = document.getElementById('adm-status-txt');
    if (pill && txt) {
      pill.classList.remove('is-online', 'is-offline', 'is-syncing');
      if (navigator.onLine === false) {
        pill.classList.add('is-offline');
        txt.textContent = t('statusOffline');
      } else if (state.syncing) {
        pill.classList.add('is-syncing');
        txt.textContent = t('statusSyncing');
      } else if (state.synErr) {
        pill.classList.add('is-offline');
        txt.textContent = t('statusOffline');
      } else {
        pill.classList.add('is-online');
        txt.textContent = t('statusOnline');
      }
    }
    var spin = document.querySelectorAll('.adm-top [data-act="refresh"], .banner [data-act="refresh"]');
    Array.prototype.forEach.call(spin, function (b) { b.classList.toggle('is-spinning', !!state.syncing); });
    var syncTxt = document.getElementById('adm-sync-text');
    if (syncTxt) {
      syncTxt.textContent = state.syncing ? t('statusSyncing') : (state.lastSync ? t('syncSynced', { t: App.fmtDate(state.lastSync) }) : t('syncNever'));
    }
    var notifBtn = document.getElementById('adm-notif-btn');
    if (notifBtn) {
      var granted = ('Notification' in window) && window.Notification.permission === 'granted';
      notifBtn.classList.toggle('is-on', granted);
      var lbl = granted ? t('notifOn') : t('notifEnable');
      notifBtn.setAttribute('aria-label', lbl);
      notifBtn.setAttribute('title', lbl);
    }
  };

  /* --------------------------------------------------- Synchro & connexion */
  function handleAuthLost() {
    var lastUrl = state.cfg ? state.cfg.url : '';
    state.syncing = false;
    App.clearCfg();
    state.cfg = null;
    state.sheetOpen = false;
    state.sheetDraft = null;
    state.sheetMsg = null;
    state.testing = false;
    state.view = 'gate';
    state.gate = { url: lastUrl, key: '' };
    state.gateError = t('gateErrAuth');
    App.applyDoc();
    App.renderGate();
    App.renderSheet();
  }

  function syncError(manual) {
    state.syncing = false;
    state.synErr = t('syncErr');
    if (document.getElementById('adm-shell')) {
      App.renderBanners();
      App.updateHeaderChrome();
    }
    if (manual) App.toast(t('syncErr'), 'error');
  }

  function syncOrders(mode) {
    if (!state.cfg || state.syncing) return;
    var manual = mode === 'manual';
    state.syncing = true;
    state.lastAttempt = Date.now();
    App.updateHeaderChrome();
    App.apiGetCurrent('list', {}, 18000).then(function (res) {
      state.syncing = false;
      if (!res || !res.ok) {
        if (res && res.error === 'unauthorized') { handleAuthLost(); return; }
        syncError(manual);
        return;
      }
      var fresh = Array.isArray(res.orders) ? res.orders.slice() : [];
      if (res.ntfyTopic !== undefined) state.ntfyTopic = String(res.ntfyTopic || '');
      if (res.emailHint !== undefined) state.emailHint = String(res.emailHint || '');
      if (res.sheetUrl !== undefined) state.sheetUrl = String(res.sheetUrl || '');
      var hadKnown = Object.keys(state.known).length > 0;
      var newOnes = [];
      fresh.forEach(function (o) {
        if (o && o.ref && !state.known[o.ref]) newOnes.push(o);
      });
      var before = JSON.stringify(state.orders);
      var after = JSON.stringify(fresh);
      state.orders = fresh;
      fresh.forEach(function (o) { if (o && o.ref) state.known[o.ref] = true; });
      state.synErr = '';
      state.lastSync = new Date().toISOString();
      App.cacheOrders(fresh);
      if (before !== after && document.getElementById('adm-shell')) {
        App.renderBanners();
        App.renderStats();
        App.renderChips();
        App.renderOrders();
      }
      App.updateHeaderChrome();
      if (state.sheetOpen) App.renderSheet();
      if (hadKnown) newOnes.forEach(notifyNewOrder);
      if (manual) App.toast(t('syncDone'), 'success');
    }).catch(function () {
      syncError(manual);
    });
  }

  function fetchConfigMeta() {
    if (!state.cfg) return;
    App.apiGetCurrent('config', {}, 12000).then(function (res) {
      if (res && res.ok) {
        state.ntfyTopic = String(res.ntfyTopic || '');
        state.emailHint = String(res.emailHint || '');
        state.sheetUrl = String(res.sheetUrl || '');
        if (state.sheetOpen) App.renderSheet();
      }
    }).catch(function () { /* silencieux */ });
  }

  /* --------------------------------------------------------- Notifications */
  function notifyNewOrder(o) {
    var c = o.customer || {};
    var name = ((c.firstname || '') + ' ' + (c.lastname || '')).trim() || 'Client';
    var vars = { ref: o.ref, name: name, total: App.num(o.total), cur: t('currency'), city: c.cityName || '' };
    App.toast(t('newOrderToast', vars), 'success', 6500);
    if ('Notification' in window && window.Notification.permission === 'granted') {
      try {
        var n = new window.Notification(t('notifTitle'), { body: t('notifBody', vars), tag: 'ibrahim-' + o.ref });
        n.onclick = function () { try { window.focus(); } catch (e) { /* ignore */ } n.close(); };
      } catch (e) { /* ignore */ }
    }
    if (navigator.vibrate) { try { navigator.vibrate([120, 60, 120]); } catch (e) { /* ignore */ } }
  }

  function updateAfterNotif() {
    App.updateHeaderChrome();
    if (state.sheetOpen) App.renderSheet();
  }

  function requestNotif() {
    if (!('Notification' in window)) { App.toast(t('notifUnsupported'), 'error'); return; }
    var perm = window.Notification.permission;
    if (perm === 'granted') { App.toast(t('notifOn'), 'info'); updateAfterNotif(); return; }
    if (perm === 'denied') { App.toast(t('notifBlocked'), 'error'); return; }
    try {
      window.Notification.requestPermission().then(function (p) {
        if (p === 'granted') App.toast(t('notifEnabled'), 'success');
        else if (p === 'denied') App.toast(t('notifBlocked'), 'error');
        updateAfterNotif();
      }).catch(function () { updateAfterNotif(); });
    } catch (e) { updateAfterNotif(); }
  }

  /* -------------------------------------------------------------- Statuts */
  function changeStatus(ref, status) {
    if (App.STATUSES.indexOf(status) === -1) return;
    var order = null;
    for (var i = 0; i < state.orders.length; i++) {
      if (state.orders[i].ref === ref) { order = state.orders[i]; break; }
    }
    if (!order || order.status === status || state.updatingRef) return;
    var prev = order.status;
    order.status = status;
    state.updatingRef = ref;
    App.cacheOrders(state.orders);
    App.renderStats();
    App.renderChips();
    App.renderOrders();
    App.apiGetCurrent('status', { ref: ref, status: status }, 15000).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || 'error');
      state.updatingRef = '';
      if (res.updatedAt) order.updatedAt = res.updatedAt;
      App.cacheOrders(state.orders);
      App.renderStats();
      App.renderChips();
      App.renderOrders();
      App.toast(t('updateOk'), 'success');
    }).catch(function () {
      order.status = prev;
      state.updatingRef = '';
      App.cacheOrders(state.orders);
      App.renderStats();
      App.renderChips();
      App.renderOrders();
      App.toast(t('updateErr'), 'error');
    });
  }

  /* -------------------------------------------------------- Copie / Réglages */
  function copyText(text, okMsg) {
    function done(ok) {
      App.toast(ok ? (okMsg || t('copied')) : t('copyFail'), ok ? 'success' : 'error');
    }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        done(!!ok);
      } catch (e) { done(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(text)).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  function copyOrderAddress(ref) {
    var o = null;
    state.orders.forEach(function (x) { if (x.ref === ref) o = x; });
    if (!o) return;
    var c = o.customer || {};
    var txt = [((c.firstname || '') + ' ' + (c.lastname || '')).trim(), c.phone || '', c.address || '', c.cityName || '', c.note || ''].filter(Boolean).join('\n');
    copyText(txt, t('copied'));
  }

  function openSettings() {
    state.sheetOpen = true;
    state.sheetDraft = { url: state.cfg.url, key: state.cfg.key };
    state.sheetMsg = null;
    state.testing = false;
    App.renderSheet();
    fetchConfigMeta();
  }

  function closeSettings() {
    state.sheetOpen = false;
    state.sheetDraft = null;
    state.sheetMsg = null;
    state.testing = false;
    App.renderSheet();
  }

  function readDraft() {
    var u = document.getElementById('sheet-url');
    var k = document.getElementById('sheet-key');
    if (!state.sheetDraft) state.sheetDraft = { url: state.cfg.url, key: state.cfg.key };
    if (u) state.sheetDraft.url = u.value.trim();
    if (k) state.sheetDraft.key = k.value.trim();
    return state.sheetDraft;
  }

  function saveSettings() {
    var draft = readDraft();
    if (!App.isValidUrl(draft.url) || !draft.key) {
      state.sheetMsg = { type: 'error', text: !App.isValidUrl(draft.url) ? t('gateErrUrl') : t('gateErrMissing') };
      App.renderSheet();
      return;
    }
    var cfg = { url: draft.url, key: draft.key };
    state.sheetMsg = { type: 'info', text: t('gateChecking') };
    App.renderSheet();
    App.apiGet(cfg, 'verify', {}, 15000).then(function (res) {
      if (res && res.ok) {
        var urlChanged = !state.cfg || state.cfg.url !== cfg.url;
        state.cfg = cfg;
        App.saveCfg(cfg);
        state.sheetDraft = { url: cfg.url, key: cfg.key };
        state.sheetMsg = { type: 'ok', text: t('saved') };
        if (urlChanged) {
          state.orders = [];
          state.known = {};
          state.lastSync = '';
          App.cacheOrders([]);
          if (document.getElementById('adm-shell')) {
            App.renderStats();
            App.renderChips();
            App.renderOrders();
          }
        }
        App.renderSheet();
        syncOrders('quiet');
        fetchConfigMeta();
      } else if (res && res.error === 'unauthorized') {
        state.sheetMsg = { type: 'error', text: t('gateErrAuth') };
        App.renderSheet();
      } else {
        state.sheetMsg = { type: 'error', text: t('gateErrDeploy') };
        App.renderSheet();
      }
    }).catch(function (err) {
      state.sheetMsg = { type: 'error', text: err && err.code === 'deploy' ? t('gateErrDeploy') : t('gateErrNet') };
      App.renderSheet();
    });
  }

  function testNotification() {
    var draft = readDraft();
    if (!App.isValidUrl(draft.url) || !draft.key) {
      state.sheetMsg = { type: 'error', text: !App.isValidUrl(draft.url) ? t('gateErrUrl') : t('gateErrMissing') };
      App.renderSheet();
      return;
    }
    state.testing = true;
    state.sheetMsg = null;
    App.renderSheet();
    App.apiGet({ url: draft.url, key: draft.key }, 'test', {}, 30000).then(function (res) {
      state.testing = false;
      if (res && res.ok) {
        var n = res.notification || {};
        state.sheetMsg = { type: 'ok', text: t('testOk', { ntfy: n.ntfy || '—', mail: n.email || '—' }) };
      } else {
        state.sheetMsg = { type: 'error', text: t('testErr', { err: (res && (res.error || res.message)) || 'error' }) };
      }
      App.renderSheet();
    }).catch(function (err) {
      state.testing = false;
      state.sheetMsg = { type: 'error', text: t('testErr', { err: (err && err.message) || 'network' }) };
      App.renderSheet();
    });
  }

  function doLogout() {
    if (!window.confirm(t('logoutConfirm'))) return;
    App.clearCfg();
    store.remove(App.CACHE_KEY);
    state.cfg = null;
    state.orders = [];
    state.known = {};
    state.lastSync = '';
    state.lastAttempt = 0;
    state.syncing = false;
    state.synErr = '';
    state.filter = 'all';
    state.query = '';
    state.ntfyTopic = '';
    state.emailHint = '';
    state.sheetUrl = '';
    state.sheetOpen = false;
    state.sheetDraft = null;
    state.sheetMsg = null;
    state.testing = false;
    state.updatingRef = '';
    state.gate = { url: '', key: '' };
    state.gateError = '';
    state.gateChecking = false;
    state.view = 'gate';
    App.applyDoc();
    App.renderGate();
    App.renderSheet();
  }

  /* --------------------------------------------------------- Connexion gate */
  function gateVerify(cfg) {
    state.gate = { url: cfg.url, key: cfg.key };
    state.gateChecking = true;
    state.gateError = '';
    state.view = 'gate';
    App.renderGate();
    App.apiGet(cfg, 'verify', {}, 15000).then(function (res) {
      state.gateChecking = false;
      if (res && res.ok) {
        state.cfg = { url: cfg.url, key: cfg.key };
        App.saveCfg(state.cfg);
        state.view = 'app';
        state.syncing = false;
        state.synErr = '';
        state.lastSync = '';
        state.filter = 'all';
        state.query = '';
        state.orders = [];
        state.known = {};
        var cached = App.loadCache();
        if (cached.length) {
          state.orders = cached;
          cached.forEach(function (o) { if (o && o.ref) state.known[o.ref] = true; });
        }
        state.sheetOpen = false;
        state.sheetDraft = null;
        state.sheetMsg = null;
        renderAll();
        syncOrders('initial');
        fetchConfigMeta();
      } else if (res && res.error === 'unauthorized') {
        state.gateError = t('gateErrAuth');
        App.renderGate();
      } else {
        state.gateError = t('gateErrDeploy');
        App.renderGate();
      }
    }).catch(function (err) {
      state.gateChecking = false;
      state.gateError = err && err.code === 'deploy' ? t('gateErrDeploy') : t('gateErrNet');
      App.renderGate();
    });
  }

  function handleGateSubmit() {
    if (state.gateChecking) return;
    var u = document.getElementById('gate-url');
    var k = document.getElementById('gate-key');
    if (u) state.gate.url = u.value.trim();
    if (k) state.gate.key = k.value.trim();
    if (!state.gate.url || !state.gate.key) {
      state.gateError = t('gateErrMissing');
      App.renderGate();
      return;
    }
    if (!App.isValidUrl(state.gate.url)) {
      state.gateError = t('gateErrUrl');
      App.renderGate();
      return;
    }
    gateVerify({ url: state.gate.url, key: state.gate.key });
  }

  /* ------------------------------------------------------ Langue & thème */
  function setLang(lang) {
    if (App.LANGS.indexOf(lang) === -1 || lang === state.lang) return;
    state.lang = lang;
    store.set(App.LANG_KEY, lang);
    App.applyDoc();
    if (state.view === 'gate') {
      App.renderGate();
    } else if (state.view === 'app') {
      App.renderShell();
      App.updateHeaderChrome();
      App.renderSheet();
    }
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    store.set(App.THEME_KEY, state.theme);
    App.applyDoc();
    var btns = document.querySelectorAll('[data-act="theme"]');
    Array.prototype.forEach.call(btns, function (b) {
      b.innerHTML = App.ic(state.theme === 'dark' ? 'sun' : 'moon');
    });
  }

  /* ------------------------------------------------------------ Hash #cfg */
  function readHashConfig() {
    var h = window.location.hash || '';
    if (h.indexOf('#cfg=') !== 0) return null;
    var raw = h.slice(5);
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* ignore */ }
    try {
      var b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var bin = window.atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var txt = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8').decode(bytes) : decodeURIComponent(escape(bin));
      var obj = JSON.parse(txt);
      if (obj && typeof obj.url === 'string' && typeof obj.key === 'string' && App.isValidUrl(obj.url) && obj.key.trim()) {
        return { url: obj.url.trim(), key: obj.key.trim() };
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  /* --------------------------------------------------------------- Events */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      var target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (target.hasAttribute('data-sheet-overlay')) { closeSettings(); return; }
      var langBtn = target.closest('[data-set-lang]');
      if (langBtn) { setLang(langBtn.getAttribute('data-set-lang')); return; }
      var filterBtn = target.closest('[data-filter]');
      if (filterBtn) {
        state.filter = filterBtn.getAttribute('data-filter') || 'all';
        App.renderChips();
        App.renderOrders();
        return;
      }
      var actEl = target.closest('[data-act]');
      if (!actEl) return;
      var act = actEl.getAttribute('data-act');
      switch (act) {
        case 'theme': toggleTheme(); break;
        case 'refresh': if (state.view === 'app' && state.cfg) syncOrders('manual'); break;
        case 'notif': requestNotif(); break;
        case 'settings': if (state.cfg) openSettings(); break;
        case 'sheet-close': closeSettings(); break;
        case 'settings-save': saveSettings(); break;
        case 'settings-test': testNotification(); break;
        case 'copy-topic': copyText(state.ntfyTopic, t('copied')); break;
        case 'copy-address': copyOrderAddress(actEl.getAttribute('data-ref') || ''); break;
        case 'logout': doLogout(); break;
        case 'install-dismiss':
          state.installDismissed = true;
          store.set(App.INSTALL_KEY, '1');
          App.renderBanners();
          break;
        default: break;
      }
    });

    document.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'admin-gate-form') {
        e.preventDefault();
        handleGateSubmit();
      }
    });

    document.addEventListener('input', function (e) {
      var el = e.target;
      if (!el || !el.id) return;
      if (el.id === 'adm-search') {
        state.query = el.value;
        App.renderOrders();
      } else if (el.id === 'gate-url') {
        state.gate.url = el.value;
      } else if (el.id === 'gate-key') {
        state.gate.key = el.value;
      } else if (el.id === 'sheet-url' && state.sheetDraft) {
        state.sheetDraft.url = el.value;
      } else if (el.id === 'sheet-key' && state.sheetDraft) {
        state.sheetDraft.key = el.value;
      }
    });

    document.addEventListener('change', function (e) {
      var el = e.target;
      if (el && el.hasAttribute && el.hasAttribute('data-status-select')) {
        changeStatus(el.getAttribute('data-ref') || '', el.value);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.sheetOpen) closeSettings();
    });

    window.addEventListener('online', function () {
      App.updateHeaderChrome();
      if (state.view === 'app' && state.cfg) syncOrders('quiet');
    });
    window.addEventListener('offline', function () { App.updateHeaderChrome(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      if (state.view === 'app' && state.cfg && !state.syncing && Date.now() - state.lastAttempt > 5000) {
        syncOrders('quiet');
      }
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    var okProto = window.location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
    if (!okProto) return;
    try {
      navigator.serviceWorker.register('sw-admin.js').catch(function () { /* ignore */ });
    } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ Init */
  function init() {
    App.applyDoc();
    registerSW();
    bindEvents();
    setInterval(function () {
      if (document.visibilityState === 'visible' && state.view === 'app' && state.cfg && !state.syncing) syncOrders('quiet');
    }, App.POLL_MS);
    var hashCfg = readHashConfig();
    if (hashCfg) {
      state.view = 'gate';
      state.gate = { url: hashCfg.url, key: hashCfg.key };
      state.gateChecking = true;
      App.renderGate();
      setTimeout(function () { gateVerify(hashCfg); }, 40);
      return;
    }
    var saved = App.loadCfg();
    if (saved) {
      state.cfg = saved;
      state.view = 'app';
      var cached = App.loadCache();
      if (cached.length) {
        state.orders = cached;
        cached.forEach(function (o) { if (o && o.ref) state.known[o.ref] = true; });
      }
      renderAll();
      syncOrders('initial');
      return;
    }
    state.view = 'gate';
    state.gate = { url: '', key: '' };
    App.renderGate();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
