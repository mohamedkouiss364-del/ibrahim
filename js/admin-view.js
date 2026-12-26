/* ==========================================================================
   IBRAHIM Admin — Vues : connexion, tableau de bord, commandes, réglages
   ========================================================================== */
(function () {
  'use strict';

  var App = window.IBRAHIM_ADMIN;
  if (!App) return;

  function langButtons() {
    var s = App.state;
    return App.LANGS.map(function (l) {
      return '<button type="button" data-set-lang="' + l + '" class="' + (s.lang === l ? 'is-active' : '') + '" aria-pressed="' + (s.lang === l ? 'true' : 'false') + '">' + l.toUpperCase() + '</button>';
    }).join('');
  }

  function counts() {
    var c = { all: 0, new: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 };
    App.state.orders.forEach(function (o) {
      var st = App.STATUSES.indexOf(o.status) !== -1 ? o.status : 'new';
      c.all += 1;
      c[st] += 1;
    });
    return c;
  }

  function filteredOrders() {
    var s = App.state;
    var q = String(s.query || '').trim().toLowerCase();
    var tokens = q ? q.split(/\s+/) : [];
    return s.orders.filter(function (o) {
      if (s.filter !== 'all' && o.status !== s.filter) return false;
      if (!tokens.length) return true;
      var c = o.customer || {};
      var items = Array.isArray(o.items) ? o.items.map(function (it) { return (it.name || '') + ' ' + (it.variantLabel || ''); }).join(' ') : '';
      var hay = [o.ref, c.firstname, c.lastname, (c.firstname || '') + ' ' + (c.lastname || ''), c.phone, String(c.phone || '').replace(/\D/g, ''), c.cityName, c.address, c.note, items, o.status].join(' ').toLowerCase();
      return tokens.every(function (tk) { return hay.indexOf(tk) !== -1; });
    });
  }

  App.renderGate = function () {
    var root = document.getElementById('admin-root');
    if (!root) return;
    var s = App.state, t = App.t, esc = App.esc;
    root.innerHTML =
      '<main class="gate"><div class="gate__wrap">' +
        '<div class="gate__top">' +
          '<img class="gate__logo" src="admin-assets/icon-192.png" alt="" width="74" height="74">' +
          '<div class="gate__brand">IBRAHIM</div>' +
          '<div class="gate__tag">Natural Honey · Admin</div>' +
        '</div>' +
        '<div class="gate__card">' +
          '<div class="gate__tools">' +
            '<div class="lang-seg" role="group" aria-label="Language">' + langButtons() + '</div>' +
            '<button type="button" class="adm-iconbtn" data-act="theme" aria-label="' + esc(t('themeToggle')) + '" title="' + esc(t('themeToggle')) + '">' + App.ic(s.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
          '</div>' +
          '<h1 class="gate__title">' + esc(t('gateTitle')) + '</h1>' +
          '<p class="gate__lead">' + esc(t('gateLead')) + '</p>' +
          '<form class="gate__form" id="admin-gate-form" novalidate>' +
            '<div class="field"><label for="gate-url">' + esc(t('gateUrlLabel')) + '</label>' +
              '<input class="input input--mono" id="gate-url" name="url" type="url" dir="ltr" inputmode="url" autocomplete="url" spellcheck="false" placeholder="' + esc(t('gateUrlPh')) + '" value="' + esc(s.gate.url) + '" required' + (s.gateChecking ? ' disabled' : '') + '></div>' +
            '<div class="field"><label for="gate-key">' + esc(t('gateKeyLabel')) + '</label>' +
              '<input class="input input--mono" id="gate-key" name="key" type="password" dir="ltr" autocomplete="current-password" spellcheck="false" placeholder="' + esc(t('gateKeyPh')) + '" value="' + esc(s.gate.key) + '" required' + (s.gateChecking ? ' disabled' : '') + '></div>' +
            (s.gateError ? '<div class="alert alert--error" role="alert">' + App.ic('alert') + '<span>' + esc(s.gateError) + '</span></div>' : '') +
            '<button class="btn btn--primary btn--lg btn--block' + (s.gateChecking ? ' is-busy' : '') + '" type="submit"' + (s.gateChecking ? ' disabled' : '') + '>' + esc(s.gateChecking ? t('gateChecking') : t('gateSubmit')) + '</button>' +
          '</form>' +
          '<div class="gate__note">' + App.ic('lock') + '<span>' + esc(t('gateSecurity')) + '</span></div>' +
        '</div>' +
        '<div class="adm-foot" style="color:rgba(248,236,212,.55)">IBRAHIM Admin · v1.0</div>' +
      '</div></main>';
    App.applyDoc();
  };

  App.renderShell = function () {
    var root = document.getElementById('admin-root');
    if (!root) return;
    var s = App.state, t = App.t, esc = App.esc;
    root.innerHTML =
      '<div class="adm-app" id="adm-shell">' +
        '<header class="adm-top"><div class="adm-top__inner">' +
          '<div class="adm-brand">' +
            '<img class="adm-brand__logo" src="admin-assets/icon-192.png" alt="" width="42" height="42">' +
            '<div class="adm-brand__txt"><span class="adm-brand__name">IBRAHIM</span><span class="adm-brand__sub">' + esc(t('brandSub')) + '</span></div>' +
          '</div>' +
          '<div class="adm-top__right">' +
            '<span class="status-pill" id="adm-status"><span class="status-pill__dot"></span><span id="adm-status-txt"></span></span>' +
            '<button type="button" class="adm-iconbtn" data-act="settings" aria-label="' + esc(t('settings')) + '" title="' + esc(t('settings')) + '">' + App.ic('settings') + '</button>' +
          '</div>' +
          '<div class="adm-top__tools">' +
            '<div class="lang-seg" role="group" aria-label="Language">' + langButtons() + '</div>' +
            '<div class="adm-top__tools-group">' +
              '<button type="button" class="adm-iconbtn" id="adm-notif-btn" data-act="notif" aria-label="' + esc(t('notifEnable')) + '" title="' + esc(t('notifEnable')) + '">' + App.ic('bell') + '</button>' +
              '<button type="button" class="adm-iconbtn" data-act="refresh" aria-label="' + esc(t('refresh')) + '" title="' + esc(t('refresh')) + '">' + App.ic('refresh') + '</button>' +
              '<button type="button" class="adm-iconbtn" data-act="theme" aria-label="' + esc(t('themeToggle')) + '" title="' + esc(t('themeToggle')) + '">' + App.ic(s.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
            '</div>' +
          '</div>' +
        '</div></header>' +
        '<main class="adm-main">' +
          '<h1 class="sr-only">IBRAHIM Admin — ' + esc(t('brandSub')) + '</h1>' +
          '<div id="adm-banners" class="adm-banners"></div>' +
          '<section class="stats" id="adm-stats"></section>' +
          '<section class="toolbar">' +
            '<div class="search">' + App.ic('search') +
              '<input class="input" id="adm-search" type="search" placeholder="' + esc(t('searchPh')) + '" value="' + esc(s.query) + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="' + esc(t('searchPh')) + '">' +
            '</div>' +
            '<div class="chips" id="adm-chips" role="group"></div>' +
          '</section>' +
          '<div class="sync-line"><span class="sync-line__left">' + App.ic('refresh') + '<span id="adm-sync-text"></span></span></div>' +
          '<section class="orders" id="adm-orders"></section>' +
        '</main>' +
        '<footer class="adm-foot">IBRAHIM Admin · v1.0 — Natural Honey</footer>' +
      '</div>';
    App.renderBanners();
    App.renderStats();
    App.renderChips();
    App.renderOrders();
    if (typeof App.updateHeaderChrome === 'function') App.updateHeaderChrome();
    App.applyDoc();
  };

  App.renderBanners = function () {
    var wrap = document.getElementById('adm-banners');
    if (!wrap) return;
    var s = App.state, t = App.t, esc = App.esc;
    var html = '';
    var platform = App.detectPlatform();
    if (!App.isStandalone() && platform !== 'other' && !s.installDismissed) {
      html += '<div class="banner banner--install"><div class="banner__body"><strong class="banner__title">' + esc(t('installTitle')) + '</strong><span class="banner__text">' + esc(platform === 'ios' ? t('installIos') : t('installAndroid')) + '</span></div>' +
        '<button type="button" class="banner__close" data-act="install-dismiss" aria-label="' + esc(t('installDismiss')) + '" title="' + esc(t('installDismiss')) + '">' + App.ic('close') + '</button></div>';
    }
    if (s.synErr) {
      html += '<div class="banner banner--error" role="alert">' + App.ic('alert') +
        '<div class="banner__body"><strong class="banner__title">' + esc(t('syncErr')) + '</strong><span class="banner__text">' + esc(t('syncErrText')) + '</span>' +
        '<div class="banner__actions"><button type="button" class="btn btn--sm btn--soft" data-act="refresh">' + App.ic('refresh') + ' ' + esc(t('refresh')) + '</button>' +
        '<button type="button" class="btn btn--sm btn--ghost" data-act="settings">' + App.ic('settings') + ' ' + esc(t('settings')) + '</button></div></div></div>';
    }
    wrap.innerHTML = html;
    wrap.hidden = !html;
  };

  App.renderStats = function () {
    var el = document.getElementById('adm-stats');
    if (!el) return;
    var t = App.t, esc = App.esc;
    var c = counts();
    var revenue = 0;
    App.state.orders.forEach(function (o) {
      if (o.status === 'delivered') revenue += Number(o.total) || 0;
    });
    el.innerHTML =
      '<div class="stat stat--new"><div class="stat__label">' + esc(t('statNew')) + '</div><div class="stat__value">' + c['new'] + '</div><div class="stat__hint">&nbsp;</div></div>' +
      '<div class="stat stat--active"><div class="stat__label">' + esc(t('statActive')) + '</div><div class="stat__value">' + (c.confirmed + c.shipped) + '</div><div class="stat__hint">&nbsp;</div></div>' +
      '<div class="stat stat--delivered"><div class="stat__label">' + esc(t('statDelivered')) + '</div><div class="stat__value">' + c.delivered + '</div><div class="stat__hint">&nbsp;</div></div>' +
      '<div class="stat stat--revenue"><div class="stat__label">' + esc(t('statRevenue')) + '</div><div class="stat__value">' + esc(App.num(revenue)) + '<small>' + esc(t('currency')) + '</small></div><div class="stat__hint">' + esc(t('statRevenueHint')) + '</div></div>';
  };

  App.renderChips = function () {
    var el = document.getElementById('adm-chips');
    if (!el) return;
    var s = App.state, t = App.t, esc = App.esc;
    var c = counts();
    var defs = [
      ['all', t('filterAll'), c.all, ''],
      ['new', t('statusNew'), c['new'], 'chip--new'],
      ['confirmed', t('statusConfirmed'), c.confirmed, ''],
      ['shipped', t('statusShipped'), c.shipped, ''],
      ['delivered', t('statusDelivered'), c.delivered, ''],
      ['cancelled', t('statusCancelled'), c.cancelled, '']
    ];
    el.innerHTML = defs.map(function (d) {
      var active = s.filter === d[0];
      return '<button type="button" class="chip' + (d[3] ? ' ' + d[3] : '') + (active ? ' is-active' : '') + '" data-filter="' + d[0] + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(d[1]) + ' <span class="chip__count">' + d[2] + '</span></button>';
    }).join('');
  };

  function orderCard(o) {
    var t = App.t, esc = App.esc, ic = App.ic;
    var c = o.customer || {};
    var status = App.STATUSES.indexOf(o.status) !== -1 ? o.status : 'new';
    var full = ((c.firstname || '') + ' ' + (c.lastname || '')).trim() || '—';
    var phone = String(c.phone || '');
    var digits = phone.replace(/\D/g, '');
    var telHref = 'tel:' + (digits.indexOf('212') === 0 ? '+' + digits : digits);
    var waDigits = digits.charAt(0) === '0' ? '212' + digits.slice(1) : digits;
    if (waDigits.length === 9 && waDigits.charAt(0) !== '2') waDigits = '212' + waDigits;
    var waHref = waDigits ? 'https://wa.me/' + waDigits + '?text=' + encodeURIComponent(t('waMessage', { ref: o.ref })) : '';
    var cur = t('currency');
    var items = Array.isArray(o.items) ? o.items : [];
    var itemsHtml = items.map(function (it) {
      var qty = Math.max(1, parseInt(it.qty, 10) || 1);
      var line = Number(it.lineTotal);
      if (!isFinite(line)) line = 0;
      return '<div class="order-item"><div class="order-item__name">' + esc(it.name || 'IBRAHIM') + ' × ' + qty + (it.variantLabel ? '<small>' + esc(it.variantLabel) + '</small>' : '') + '</div>' +
        '<div class="order-item__price">' + esc(App.num(line)) + ' ' + esc(cur) + '</div></div>';
    }).join('');
    var options = App.STATUSES.map(function (st) {
      return '<option value="' + st + '"' + (st === status ? ' selected' : '') + '>' + esc(t(App.STATUS_KEY[st])) + '</option>';
    }).join('');
    return '<article class="order-card order-card--' + status + '" data-ref="' + esc(o.ref) + '">' +
      '<div class="order-head"><span class="ref">' + esc(o.ref || '—') + '</span><span class="status-pill-tag">' + esc(t(App.STATUS_KEY[status])) + '</span><span class="order-date">' + esc(App.fmtDate(o.dateISO || o.receivedAt)) + '</span></div>' +
      '<div class="order-client"><div><h2 class="order-name">' + esc(full) + '</h2>' +
        (phone ? '<a class="order-phone" href="' + esc(telHref) + '">' + ic('phone') + '<span dir="ltr">' + esc(phone) + '</span></a>' : '') +
      '</div></div>' +
      '<div class="order-meta">' +
        (c.cityName ? '<div class="order-row">' + ic('pin') + '<span class="order-row__label">' + esc(t('orderCity')) + ' :</span><span class="order-row__val">' + esc(c.cityName) + '</span></div>' : '') +
        (c.address ? '<div class="order-row">' + ic('pin') + '<span class="order-row__label">' + esc(t('orderAddress')) + ' :</span><span class="order-row__val">' + esc(c.address) + '</span></div>' : '') +
      '</div>' +
      (c.note ? '<div class="order-note"><strong>' + ic('note') + esc(t('orderNote')) + ' :</strong> ' + esc(c.note) + '</div>' : '') +
      (itemsHtml ? '<div class="order-items">' + itemsHtml + '</div>' : '') +
      '<div class="order-total"><span>' + esc(t('totalLabel')) + '</span><span class="order-total__val">' + esc(App.num(o.total)) + ' ' + esc(cur) + '</span></div>' +
      '<div class="order-pay">' + ic('cash') + esc(t('orderPayment')) + '</div>' +
      '<div class="order-foot">' +
        '<div class="order-foot__status"><label for="st-' + esc(o.ref) + '">' + esc(t('statusLabel')) + '</label>' +
          '<select id="st-' + esc(o.ref) + '" class="status-select" data-status-select data-ref="' + esc(o.ref) + '"' + (App.state.updatingRef === o.ref ? ' disabled' : '') + '>' + options + '</select></div>' +
        '<div class="order-foot__actions">' +
          (phone ? '<a class="btn btn--sm" href="' + esc(telHref) + '">' + ic('phone') + ' ' + esc(t('call')) + '</a>' : '') +
          (waHref ? '<a class="btn btn--sm btn--wa" href="' + esc(waHref) + '" target="_blank" rel="noopener">' + ic('wa') + ' ' + esc(t('whatsapp')) + '</a>' : '') +
          '<button type="button" class="btn btn--sm btn--soft" data-act="copy-address" data-ref="' + esc(o.ref) + '">' + ic('copy') + ' ' + esc(t('copyAddress')) + '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  App.renderOrders = function () {
    var el = document.getElementById('adm-orders');
    if (!el) return;
    var s = App.state, t = App.t, esc = App.esc;
    if (!s.orders.length && s.syncing && !s.lastSync) {
      el.innerHTML = '<div class="loading"><span class="spinner"></span><span>' + esc(t('loading')) + '</span></div>';
      return;
    }
    var list = filteredOrders();
    if (!list.length) {
      var hasFilter = s.filter !== 'all' || String(s.query || '').trim() !== '';
      el.innerHTML = '<div class="empty"><div class="empty__icon">' + App.ic(hasFilter ? 'search' : 'inbox') + '</div>' +
        '<h2 class="empty__title">' + esc(t(hasFilter ? 'emptyFilterTitle' : 'emptyAllTitle')) + '</h2>' +
        '<p class="empty__text">' + esc(t(hasFilter ? 'emptyFilterText' : 'emptyAllText')) + '</p></div>';
      return;
    }
    el.innerHTML = list.map(orderCard).join('');
  };

  function notifPermission() {
    if (!('Notification' in window)) return 'unsupported';
    return window.Notification.permission || 'default';
  }

  App.renderSheet = function () {
    var host = document.getElementById('admin-sheet-root');
    if (!host) return;
    var s = App.state, t = App.t, esc = App.esc, ic = App.ic;
    if (!s.sheetOpen || !s.cfg) { host.innerHTML = ''; return; }
    var draft = s.sheetDraft || { url: s.cfg.url, key: s.cfg.key };
    var msg = '';
    if (s.sheetMsg && s.sheetMsg.text) {
      var cls = s.sheetMsg.type === 'error' ? 'alert--error' : (s.sheetMsg.type === 'ok' ? 'alert--ok' : 'alert--info');
      var ico = s.sheetMsg.type === 'error' ? 'alert' : (s.sheetMsg.type === 'ok' ? 'check' : 'info');
      msg = '<div class="alert ' + cls + '" role="status">' + ic(ico) + '<span>' + esc(s.sheetMsg.text) + '</span></div>';
    }
    var notifLabel = notifPermission() === 'granted' ? t('notifOn') : t('notifEnable');
    var sheetBtn = s.sheetUrl ? '<div class="sheet__row"><a class="btn btn--soft btn--sm" href="' + esc(s.sheetUrl) + '" target="_blank" rel="noopener">' + ic('external') + ' ' + esc(t('openSheet')) + '</a></div>' : '';
    var pushHtml = s.ntfyTopic
      ? '<p class="sheet__txt">' + esc(t('pushLead')) + '</p>' +
        '<div class="sheet__code"><code>' + esc(s.ntfyTopic) + '</code><button type="button" class="btn btn--soft btn--sm" data-act="copy-topic">' + ic('copy') + ' ' + esc(t('copyTopic')) + '</button></div>' +
        '<div class="sheet__row"><a class="btn btn--dark btn--sm" href="https://ntfy.sh/' + encodeURIComponent(s.ntfyTopic) + '" target="_blank" rel="noopener">' + ic('external') + ' ' + esc(t('openNtfy')) + '</a></div>'
      : '<p class="sheet__txt">' + esc(t('pushNoTopic')) + '</p>';
    host.innerHTML =
      '<div class="sheet-overlay" data-sheet-overlay>' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">' +
          '<div class="sheet__grab"></div>' +
          '<div class="sheet__head"><h2 class="sheet__title" id="sheet-title">' + esc(t('settingsTitle')) + '</h2>' +
            '<button type="button" class="adm-iconbtn adm-iconbtn--bare" data-act="sheet-close" aria-label="' + esc(t('close')) + '" title="' + esc(t('close')) + '">' + ic('close') + '</button></div>' +
          '<div class="sheet__sec">' +
            '<h3>' + ic('settings') + ' ' + esc(t('secBackend')) + '</h3>' +
            '<div class="field"><label for="sheet-url">' + esc(t('settingsUrl')) + '</label><input class="input input--mono" id="sheet-url" type="url" dir="ltr" inputmode="url" spellcheck="false" autocomplete="off" value="' + esc(draft.url) + '"></div>' +
            '<div class="field"><label for="sheet-key">' + esc(t('settingsKey')) + '</label><input class="input input--mono" id="sheet-key" type="password" dir="ltr" autocomplete="off" spellcheck="false" value="' + esc(draft.key) + '"></div>' +
            '<div class="sheet__row">' +
              '<button type="button" class="btn btn--primary btn--sm" data-act="settings-save">' + ic('check') + ' ' + esc(t('save')) + '</button>' +
              '<button type="button" class="btn btn--soft btn--sm' + (s.testing ? ' is-busy' : '') + '" data-act="settings-test"' + (s.testing ? ' disabled' : '') + '>' + ic('bell') + ' ' + esc(s.testing ? t('testing') : t('testNotif')) + '</button>' +
            '</div>' + msg +
          '</div>' +
          '<div class="sheet__sec">' +
            '<h3>' + ic('bell') + ' ' + esc(t('secPush')) + '</h3>' + pushHtml +
          '</div>' +
          '<div class="sheet__sec">' +
            '<h3>' + ic('note') + ' ' + esc(t('secEmail')) + ' · ' + esc(t('secSheet')) + '</h3>' +
            '<p class="sheet__txt">' + esc(t('emailLead', { mail: s.emailHint || t('emailUnknown') })) + '</p>' +
            '<p class="sheet__txt">' + esc(t('sheetLead')) + '</p>' + sheetBtn +
          '</div>' +
          '<div class="sheet__sec">' +
            '<h3>' + ic('bell') + ' ' + esc(t('browserNotifTitle')) + '</h3>' +
            '<p class="sheet__txt">' + esc(t('browserNotifLead')) + '</p>' +
            '<div class="sheet__row"><button type="button" class="btn btn--soft btn--sm" data-act="notif">' + ic('bell') + ' ' + esc(notifLabel) + '</button></div>' +
          '</div>' +
          '<div class="sheet__sec">' +
            '<h3>' + ic('share') + ' ' + esc(t('secInstall')) + '</h3>' +
            '<p class="sheet__txt">' + esc(t('installIos')) + '</p>' +
            '<p class="sheet__txt">' + esc(t('installAndroid')) + '</p>' +
          '</div>' +
          '<div class="sheet__sec">' +
            '<button type="button" class="btn btn--danger btn--sm btn--block" data-act="logout">' + ic('logout') + ' ' + esc(t('logout')) + '</button>' +
          '</div>' +
          '<div class="sheet__version">IBRAHIM Admin · v1.0</div>' +
        '</div>' +
      '</div>';
  };
})();
