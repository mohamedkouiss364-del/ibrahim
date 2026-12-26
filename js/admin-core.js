/* ==========================================================================
   IBRAHIM Admin — Noyau : état, stockage local, API Apps Script (fetch + JSONP)
   ========================================================================== */
(function () {
  'use strict';

  var I18N = window.IBRAHIM_ADMIN_I18N || {};
  var ICONS = window.IBRAHIM_ADMIN_ICONS || {};
  var App = window.IBRAHIM_ADMIN = window.IBRAHIM_ADMIN || {};

  var CFG_KEY = 'ibrahim_admin_cfg_v1';
  var CACHE_KEY = 'ibrahim_admin_orders_cache_v1';
  var LANG_KEY = 'ibrahim_admin_lang';
  var THEME_KEY = 'ibrahim_admin_theme';
  var INSTALL_KEY = 'ibrahim_admin_install_dismissed_v1';
  var LANGS = ['ar', 'fr', 'en'];
  var STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  var STATUS_KEY = {
    new: 'statusNew',
    confirmed: 'statusConfirmed',
    shipped: 'statusShipped',
    delivered: 'statusDelivered',
    cancelled: 'statusCancelled'
  };
  var LOCALES = { ar: 'ar-MA-u-nu-latn', fr: 'fr-FR', en: 'en-GB' };
  var POLL_MS = 15000;

  App.CFG_KEY = CFG_KEY;
  App.CACHE_KEY = CACHE_KEY;
  App.LANG_KEY = LANG_KEY;
  App.THEME_KEY = THEME_KEY;
  App.INSTALL_KEY = INSTALL_KEY;
  App.LANGS = LANGS;
  App.STATUSES = STATUSES;
  App.STATUS_KEY = STATUS_KEY;
  App.POLL_MS = POLL_MS;

  var store = {
    get: function (key) {
      try { return window.localStorage.getItem(key); } catch (e) { return null; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
    },
    remove: function (key) {
      try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
  };
  App.store = store;

  var savedLang = store.get(LANG_KEY);
  var savedTheme = store.get(THEME_KEY);

  App.state = {
    lang: LANGS.indexOf(savedLang) !== -1 ? savedLang : 'ar',
    theme: savedTheme === 'dark' ? 'dark' : 'light',
    cfg: null,
    view: 'loading',
    orders: [],
    known: {},
    syncing: false,
    synErr: '',
    lastSync: '',
    lastAttempt: 0,
    filter: 'all',
    query: '',
    sheetOpen: false,
    sheetDraft: null,
    sheetMsg: null,
    testing: false,
    ntfyTopic: '',
    emailHint: '',
    sheetUrl: '',
    updatingRef: '',
    installDismissed: store.get(INSTALL_KEY) === '1',
    gate: { url: '', key: '' },
    gateError: '',
    gateChecking: false
  };

  /* -------------------------------------------------------------- Helpers */
  App.t = function (key, vars) {
    var dict = I18N[App.state.lang] || I18N.fr || {};
    var s = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : (I18N.fr && I18N.fr[key] != null ? I18N.fr[key] : key);
    if (vars) {
      s = String(s).replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m;
      });
    }
    return s;
  };

  App.esc = function (value) {
    return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  App.ic = function (name, cls) {
    var path = ICONS[name] || '';
    var klass = cls ? ' class="' + cls + '"' : '';
    if (name === 'wa') {
      return '<svg' + klass + ' viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + path + '</svg>';
    }
    return '<svg' + klass + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  };

  App.num = function (n) {
    var v = Number(n);
    if (!isFinite(v)) return '0';
    return String(Math.round(v * 100) / 100);
  };

  App.fmtDate = function (iso) {
    if (!iso) return '';
    var dt = new Date(iso);
    if (isNaN(dt.getTime())) return String(iso);
    try {
      return new Intl.DateTimeFormat(LOCALES[App.state.lang] || 'fr-FR', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(dt);
    } catch (e) {
      return dt.toLocaleString();
    }
  };

  App.isValidUrl = function (url) {
    try {
      var u = new URL(String(url || '').trim());
      return u.protocol === 'https:' && u.hostname === 'script.google.com' && /\/exec$/.test(u.pathname);
    } catch (e) { return false; }
  };

  App.isStandalone = function () {
    try {
      if (window.navigator.standalone === true) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) { /* ignore */ }
    return false;
  };

  App.detectPlatform = function () {
    var ua = String(navigator.userAgent || '');
    var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (iOS) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'other';
  };

  App.applyDoc = function () {
    var s = App.state;
    var d = document.documentElement;
    d.setAttribute('lang', s.lang);
    d.setAttribute('dir', s.lang === 'ar' ? 'rtl' : 'ltr');
    d.setAttribute('data-theme', s.theme === 'dark' ? 'dark' : 'light');
    var meta = document.getElementById('admin-theme-color');
    if (meta) meta.setAttribute('content', s.theme === 'dark' ? '#120c08' : '#1e1009');
    var skip = document.querySelector('.skip-link');
    if (skip) skip.textContent = App.t('skip');
  };

  App.toast = function (msg, type, ms) {
    var box = document.getElementById('admin-toasts');
    if (!box) return;
    while (box.children.length >= 3) box.removeChild(box.firstChild);
    var el = document.createElement('div');
    el.className = 'toast' + (type ? ' toast--' + type : '');
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    var iconName = type === 'error' ? 'alert' : (type === 'success' ? 'check' : 'info');
    el.innerHTML = App.ic(iconName) + '<span></span>';
    el.lastChild.textContent = String(msg);
    box.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, ms || 3600);
  };

  /* -------------------------------------------------------------- Storage */
  App.loadCfg = function () {
    var raw = store.get(CFG_KEY);
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      if (o && typeof o.url === 'string' && typeof o.key === 'string' && o.url && o.key) {
        return { url: o.url.trim(), key: o.key.trim() };
      }
    } catch (e) { /* ignore */ }
    return null;
  };

  App.saveCfg = function (cfg) {
    store.set(CFG_KEY, JSON.stringify({ url: cfg.url, key: cfg.key }));
  };

  App.clearCfg = function () {
    store.remove(CFG_KEY);
  };

  App.loadCache = function () {
    var raw = store.get(CACHE_KEY);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(function (o) { return o && typeof o.ref === 'string'; }) : [];
    } catch (e) { return []; }
  };

  App.cacheOrders = function (list) {
    try { store.set(CACHE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  };

  /* ------------------------------------------------------------------ API */
  function encodeParams(params) {
    return Object.keys(params).filter(function (k) {
      return params[k] !== undefined && params[k] !== null;
    }).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
  }

  function codedError(code, message) {
    var e = new Error(message || code);
    e.code = code;
    return e;
  }

  App.buildUrl = function (cfg, params) {
    var base = String(cfg.url || '').trim();
    return base + (base.indexOf('?') === -1 ? '?' : '&') + encodeParams(params);
  };

  function fetchJson(url, timeout) {
    return new Promise(function (resolve, reject) {
      if (typeof window.fetch !== 'function') { reject(codedError('network', 'no_fetch')); return; }
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        if (ctrl) { try { ctrl.abort(); } catch (e) { /* ignore */ } }
        reject(codedError('network', 'timeout'));
      }, timeout);
      var opts = { method: 'GET', redirect: 'follow', cache: 'no-store' };
      if (ctrl) opts.signal = ctrl.signal;
      window.fetch(url, opts).then(function (r) {
        if (done) return null;
        if (!r.ok) throw codedError('deploy', 'http_' + r.status);
        return r.text();
      }).then(function (txt) {
        if (done || txt === null || txt === undefined) return;
        clearTimeout(timer);
        done = true;
        var data;
        try { data = JSON.parse(txt); } catch (e) { reject(codedError('deploy', 'bad_json')); return; }
        if (!data || typeof data !== 'object') { reject(codedError('deploy', 'bad_shape')); return; }
        resolve(data);
      }).catch(function (err) {
        if (done) return;
        clearTimeout(timer);
        done = true;
        reject(err && err.code ? err : codedError('network', 'fetch_failed'));
      });
    });
  }

  function jsonp(url, timeout) {
    return new Promise(function (resolve, reject) {
      var cb = '__ibrahimAdminCb' + Math.floor(Math.random() * 1e9);
      var script = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () { finish(); reject(codedError('network', 'timeout')); }, timeout);
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      }
      window[cb] = function (data) {
        finish();
        if (data && typeof data === 'object') resolve(data);
        else reject(codedError('deploy', 'jsonp_shape'));
      };
      script.onerror = function () { finish(); reject(codedError('network', 'jsonp_error')); };
      script.src = url + '&callback=' + encodeURIComponent(cb);
      document.head.appendChild(script);
    });
  }

  App.apiGet = function (cfg, action, extra, timeout) {
    var ms = timeout || 15000;
    var params = { action: action, key: cfg.key };
    if (extra) Object.keys(extra).forEach(function (k) { params[k] = extra[k]; });
    params._ = String(Date.now());
    var url = App.buildUrl(cfg, params);
    return fetchJson(url, ms).catch(function (first) {
      if (first && first.code === 'deploy') throw first;
      return jsonp(url, ms).catch(function () { throw first || codedError('network', 'failed'); });
    });
  };

  App.apiGetCurrent = function (action, extra, timeout) {
    return App.apiGet(App.state.cfg, action, extra, timeout);
  };
})();
