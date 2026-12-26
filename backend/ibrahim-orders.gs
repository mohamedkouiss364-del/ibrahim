/**
 * ============================================================================
 *  IBRAHIM Natural Honey — Backend GRATUIT des commandes
 *  Google Apps Script + Google Sheets + notifications ntfy.sh / e-mail
 * ============================================================================
 *  Rôle :
 *   - doPost  : reçoit les commandes du site (action=order) et les enregistre
 *               dans Google Sheets, puis envoie une alerte instantanée
 *               (ntfy.sh + e-mail). Aucun serveur à louer, 100 % gratuit.
 *   - doGet   : API privée de l'espace admin (vérifiée par ADMIN_KEY) :
 *               verify / list / status / config / test (+ ping public).
 *
 *  INSTALLATION (5 minutes, une seule fois) :
 *   1. Ouvrez https://sheets.google.com et créez un classeur (ex. « IBRAHIM Commandes »).
 *   2. Menu Extensions → Apps Script.
 *   3. Effacez le contenu de Code.gs et collez CE fichier ENTIER.
 *   4. En haut, remplacez les 3 valeurs de CONFIG (ADMIN_KEY, PUBLIC_KEY, NTFY_TOPIC)
 *      par celles fournies dans votre fichier personnalisé (IBRAHIM-backend-personnel).
 *   5. Enregistrez (💾), puis Déployer → Nouveau déploiement → type « Application web » :
 *        - Exécuter en tant que : Moi
 *        - Qui a accès : Tout le monde (Anyone)
 *      → Déployer → autorisez les accès demandés (e-mail + connexion externe ntfy.sh).
 *   6. Copiez l'URL du déploiement (elle finit par /exec) et envoyez-la pour
 *      l'activer dans le site et l'espace admin.
 *   Astuce : si vous modifiez le script plus tard → Déployer → Gérer les déploiements
 *   → ✏️ → Version : « Nouvelle version » → Déployer (l'URL /exec reste la même).
 *
 *  IMPORTANT : ne partagez jamais ce fichier une fois rempli (il contient vos clés).
 * ============================================================================
 */

var CONFIG = {
  // Clé privée de l'espace admin (ne jamais la mettre dans le site public)
  ADMIN_KEY: 'REMPLACER_CLE_ADMIN',
  // Clé publique d'écriture, intégrée au site (js/orders-config.js)
  PUBLIC_KEY: 'REMPLACER_CLE_PUBLIQUE',
  // Sujet ntfy.sh aléatoire et difficile à deviner (ex. ibrahim-xxxxxxxx)
  NTFY_TOPIC: 'REMPLACER_SUJET_NTFY',
  // Serveur ntfy (par défaut ntfy.sh gratuit)
  NTFY_SERVER: 'https://ntfy.sh',
  // E-mail qui reçoit les alertes (vide = e-mail du compte Google propriétaire)
  NOTIFY_EMAIL: '',
  // ID du Google Sheet (vide = classeur lié au script ; sinon coller l'ID du classeur)
  SHEET_ID: '',
  // Nom de l'onglet contenant les commandes
  SHEET_NAME: 'Commandes',
  // Adresse publique du site (utilisée dans les e-mails / notifications)
  SITE_URL: 'https://mohamedkouiss364-del.github.io/ibrahim/'
};

var HEADERS = [
  'Reçue le (ISO)', 'Référence', 'Prénom', 'Nom', 'Téléphone', 'Ville / Province',
  'Adresse', 'Note', 'Articles (JSON)', 'Articles (texte)', 'Total (DH)',
  'Statut', 'Langue', 'Source', 'Mise à jour (ISO)'
];
var STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];
var VERSION = '1.0';

/* ============================================================================
 *  POINTS D'ENTRÉE HTTP
 * ========================================================================== */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || 'ping');
  var callback = String(p.callback || '');
  var out;
  try {
    if (action === 'ping') {
      out = { ok: true, service: 'ibrahim-orders', version: VERSION, time: new Date().toISOString() };
    } else if (!isAdminKey_(p.key)) {
      out = { ok: false, error: 'unauthorized' };
    } else if (action === 'verify') {
      out = { ok: true, service: 'ibrahim-orders', version: VERSION, time: new Date().toISOString() };
    } else if (action === 'list') {
      out = adminList_();
    } else if (action === 'config') {
      out = adminConfig_();
    } else if (action === 'status') {
      out = adminStatus_(p.ref, p.status);
    } else if (action === 'test') {
      out = adminTest_();
    } else {
      out = { ok: false, error: 'unknown_action' };
    }
  } catch (err) {
    out = { ok: false, error: 'server_error', message: String(err && err.message ? err.message : err) };
  }
  return respond_(out, callback);
}

function doPost(e) {
  var out;
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }
    if (!body || typeof body !== 'object') {
      out = { ok: false, error: 'bad_request' };
    } else if (String(body.action || '') !== 'order') {
      out = { ok: false, error: 'unknown_action' };
    } else if (!isPublicKey_(body.publicKey)) {
      out = { ok: false, error: 'unauthorized' };
    } else {
      out = saveOrder_(body.order);
    }
  } catch (err) {
    out = { ok: false, error: 'server_error', message: String(err && err.message ? err.message : err) };
  }
  return respond_(out, '');
}

/* ============================================================================
 *  RÉPONSES (JSON + JSONP pour contourner d'éventuels blocages CORS)
 * ========================================================================== */

function respond_(obj, callback) {
  var json = JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  if (callback && /^[A-Za-z_$][A-Za-z0-9_$.]*$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/* ============================================================================
 *  SÉCURITÉ
 * ========================================================================== */

function safeEqual_(a, b) {
  a = String(a === undefined || a === null ? '' : a);
  b = String(b === undefined || b === null ? '' : b);
  if (!a || !b || a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function isConfiguredKey_(value, expected) {
  var exp = String(expected || '');
  if (!exp || exp.indexOf('REMPLACER') === 0) return false;
  return safeEqual_(value, exp);
}

function isAdminKey_(key) {
  return isConfiguredKey_(key, CONFIG.ADMIN_KEY);
}

function isPublicKey_(key) {
  return isConfiguredKey_(key, CONFIG.PUBLIC_KEY);
}

/* ============================================================================
 *  GOOGLE SHEETS
 * ========================================================================== */

function getSpreadsheet_() {
  if (CONFIG.SHEET_ID) return SpreadsheetApp.openById(String(CONFIG.SHEET_ID).trim());
  var active = null;
  try { active = SpreadsheetApp.getActiveSpreadsheet(); } catch (err) { active = null; }
  if (active) return active;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (err2) { /* recréer */ }
  }
  var ss = SpreadsheetApp.create('IBRAHIM — Commandes');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function getSheet_() {
  var ss = getSpreadsheet_();
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) sh = ss.insertSheet(CONFIG.SHEET_NAME);
  if (sh.getLastRow() === 0) {
    var rows = sh.getMaxRows();
    // Format texte : préserve le zéro initial des téléphones et les références IB-…
    sh.getRange(1, 1, rows, HEADERS.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
      .setFontWeight('bold')
      .setBackground('#1e1009')
      .setFontColor('#e3aa4b');
    sh.setFrozenRows(1);
    try { sh.setColumnWidth(8, 240); sh.setColumnWidth(10, 300); } catch (err) { /* ignore */ }
  }
  return sh;
}

function findRowByRef_(sh, ref) {
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var values = sh.getRange(2, 2, last - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === ref) return i + 2;
  }
  return 0;
}

function toIso_(value) {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString();
  var d = new Date(String(value));
  return isNaN(d.getTime()) ? String(value) : d.toISOString();
}

function rowToOrder_(r) {
  var items = [];
  try {
    var parsed = JSON.parse(String(r[8] || '[]'));
    if (Array.isArray(parsed)) items = parsed;
  } catch (err) { items = []; }
  if (!items.length && r[9]) {
    items = [{ name: String(r[9]), variantLabel: '', qty: 1, lineTotal: Number(r[10]) || 0 }];
  }
  var receivedAt = toIso_(r[0]);
  return {
    ref: String(r[1] || ''),
    status: STATUSES.indexOf(String(r[11])) !== -1 ? String(r[11]) : 'new',
    dateISO: receivedAt,
    receivedAt: receivedAt,
    updatedAt: toIso_(r[14]),
    total: Number(r[10]) || 0,
    lang: String(r[12] || 'fr'),
    source: String(r[13] || 'site'),
    payment: 'cod',
    customer: {
      firstname: String(r[2] || ''),
      lastname: String(r[3] || ''),
      phone: String(r[4] || ''),
      cityName: String(r[5] || ''),
      address: String(r[6] || ''),
      note: String(r[7] || '')
    },
    items: items
  };
}

/* ============================================================================
 *  VALIDATION D'UNE COMMANDE
 * ========================================================================== */

function clean_(value, max) {
  var s = String(value === undefined || value === null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s.slice(0, max);
}

function cleanMulti_(value, max) {
  var s = String(value === undefined || value === null ? '' : value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return s.slice(0, max);
}

function parseOrder_(raw) {
  if (!raw || typeof raw !== 'object') return null;
  var ref = clean_(raw.ref, 32).toUpperCase();
  if (!/^IB-\d{8}-\d{4}$/.test(ref)) return null;

  var c = raw.customer && typeof raw.customer === 'object' ? raw.customer : {};
  var firstname = clean_(c.firstname, 60);
  var lastname = clean_(c.lastname, 60);
  var phone = clean_(c.phone, 25);
  var cityName = clean_(c.cityName, 120);
  var address = clean_(c.address, 300);
  var note = cleanMulti_(c.note, 500);

  if (firstname.length < 2 || lastname.length < 2) return null;
  var phoneDigits = phone.replace(/[\s.\-()]/g, '');
  if (!/^(?:\+212|00212|0)[5-7]\d{8}$/.test(phoneDigits)) return null;
  if (cityName.length < 2) return null;
  if (address.length < 8) return null;

  var srcItems = Array.isArray(raw.items) ? raw.items : [];
  if (!srcItems.length || srcItems.length > 10) return null;
  var items = [];
  var sum = 0;
  for (var i = 0; i < srcItems.length; i++) {
    var it = srcItems[i] && typeof srcItems[i] === 'object' ? srcItems[i] : {};
    var name = clean_(it.name, 120);
    var variant = clean_(it.variantLabel, 120);
    var qty = Math.floor(Number(it.qty));
    var line = Number(it.lineTotal);
    if (!name || !(qty >= 1 && qty <= 99) || !isFinite(line) || line < 0 || line > 100000) return null;
    line = Math.round(line * 100) / 100;
    sum += line;
    items.push({ name: name, variantLabel: variant, qty: qty, lineTotal: line });
  }

  var total = Number(raw.total);
  if (!isFinite(total) || total <= 0 || total > 100000) return null;
  total = Math.round(total * 100) / 100;
  if (Math.abs(sum - total) > 0.01) return null;

  var lang = ['fr', 'en', 'ar'].indexOf(String(raw.lang || '')) !== -1 ? String(raw.lang) : 'fr';
  var dateISO = '';
  if (raw.dateISO) {
    var dt = new Date(String(raw.dateISO));
    if (!isNaN(dt.getTime())) dateISO = dt.toISOString();
  }

  return {
    ref: ref,
    dateISO: dateISO,
    customer: {
      firstname: firstname, lastname: lastname, phone: phone,
      cityName: cityName, address: address, note: note
    },
    items: items,
    subtotal: sum,
    total: total,
    payment: 'cod',
    lang: lang,
    source: clean_(raw.source || 'site', 24) || 'site'
  };
}

/* ============================================================================
 *  ENREGISTREMENT D'UNE COMMANDE (idempotent par référence)
 * ========================================================================== */

function saveOrder_(raw) {
  var order = parseOrder_(raw);
  if (!order) return { ok: false, error: 'invalid_order' };

  var nowIso = new Date().toISOString();
  var receivedAt = order.dateISO || nowIso;
  var itemsText = order.items.map(function (it) {
    return it.name + (it.variantLabel ? ' — ' + it.variantLabel : '') + ' × ' + it.qty + ' = ' + it.lineTotal + ' DH';
  }).join('\n');
  var row = [
    receivedAt, order.ref, order.customer.firstname, order.customer.lastname,
    order.customer.phone, order.customer.cityName, order.customer.address,
    order.customer.note, JSON.stringify(order.items), itemsText, order.total,
    'new', order.lang, order.source, ''
  ];

  var lock = LockService.getScriptLock();
  var duplicate = false;
  lock.waitLock(20000);
  try {
    var sh = getSheet_();
    var existingRow = findRowByRef_(sh, order.ref);
    if (existingRow) {
      duplicate = true;
    } else {
      sh.appendRow(row);
    }
  } finally {
    try { lock.releaseLock(); } catch (err) { /* ignore */ }
  }

  if (duplicate) return { ok: true, duplicate: true, ref: order.ref };

  // Notifications hors verrou : un souci d'envoi ne bloque jamais l'enregistrement.
  var notified = { ntfy: 'skipped', email: 'skipped' };
  try {
    notified = notifyOrder_(order, receivedAt);
  } catch (err) {
    notified = { ntfy: 'error', email: 'error' };
  }
  return { ok: true, ref: order.ref, notified: notified };
}

/* ============================================================================
 *  NOTIFICATIONS (ntfy.sh + e-mail)
 * ========================================================================== */

function asciiTitle_(text) {
  var s = String(text || '').replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
  return s || 'IBRAHIM Notification';
}

function sendNtfy_(title, message, opts) {
  var topic = String(CONFIG.NTFY_TOPIC || '').trim();
  if (!topic || topic.indexOf('REMPLACER') === 0) return 'not_configured';
  var base = String(CONFIG.NTFY_SERVER || 'https://ntfy.sh').replace(/\/+$/, '');
  var url = base + '/' + encodeURIComponent(topic);
  var headers = {
    'Title': asciiTitle_(title),
    'Priority': (opts && opts.priority) || 'high',
    'Tags': (opts && opts.tags) || 'bell'
  };
  if (CONFIG.SITE_URL) headers['Click'] = String(CONFIG.SITE_URL);
  try {
    var res = UrlFetchApp.fetch(url, {
      method: 'post',
      headers: headers,
      payload: String(message),
      contentType: 'text/plain; charset=utf-8',
      muteHttpExceptions: true
    });
    var code = res.getResponseCode();
    return (code >= 200 && code < 300) ? 'sent' : ('error: HTTP ' + code);
  } catch (err) {
    return 'error: ' + String(err && err.message ? err.message : err);
  }
}

function resolveNotifyEmail_() {
  var to = String(CONFIG.NOTIFY_EMAIL || '').trim();
  if (to) return to;
  try { return Session.getEffectiveUser().getEmail() || ''; } catch (err) { return ''; }
}

function sendMail_(subject, body) {
  var to = resolveNotifyEmail_();
  if (!to) return 'not_configured';
  try {
    MailApp.sendEmail({ to: to, subject: subject, body: body });
    return 'sent';
  } catch (err) {
    return 'error: ' + String(err && err.message ? err.message : err);
  }
}

function formatOrderMessage_(order, receivedAt) {
  var c = order.customer;
  var lines = [];
  lines.push('NOUVELLE COMMANDE — IBRAHIM Natural Honey');
  lines.push('Référence : ' + order.ref);
  try {
    lines.push('Reçue le : ' + Utilities.formatDate(new Date(receivedAt), 'Africa/Casablanca', 'dd/MM/yyyy HH:mm') + ' (heure du Maroc)');
  } catch (err) {
    lines.push('Reçue le : ' + receivedAt);
  }
  lines.push('');
  lines.push('CLIENT');
  lines.push('• Nom : ' + c.firstname + ' ' + c.lastname);
  lines.push('• Téléphone : ' + c.phone);
  lines.push('• Ville / Province : ' + c.cityName);
  lines.push('• Adresse : ' + c.address);
  if (c.note) lines.push('• Note : ' + c.note);
  lines.push('');
  lines.push('ARTICLES');
  order.items.forEach(function (it) {
    lines.push('• ' + it.name + (it.variantLabel ? ' — ' + it.variantLabel : '') + ' × ' + it.qty + ' = ' + it.lineTotal + ' DH');
  });
  lines.push('');
  lines.push('TOTAL : ' + order.total + ' DH');
  lines.push('Paiement : à la livraison (espèces) — Livraison offerte partout au Maroc');
  lines.push('Langue du client : ' + String(order.lang || 'fr').toUpperCase());
  lines.push('');
  lines.push('Espace admin : ' + String(CONFIG.SITE_URL || '').replace(/\/+$/, '') + '/admin.html');
  return lines.join('\n');
}

function notifyOrder_(order, receivedAt) {
  var message = formatOrderMessage_(order, receivedAt);
  var c = order.customer;
  // Le titre ntfy doit rester en ASCII (norme HTTP) ; le corps supporte les emojis.
  var title = 'Nouvelle commande IBRAHIM - ' + order.total + ' DH - ' + c.cityName;
  var ntfy = sendNtfy_(title, message, { priority: 'high', tags: 'bell,moneybag' });
  var subject = 'Nouvelle commande ' + order.ref + ' — ' + c.firstname + ' ' + c.lastname + ' — ' + order.total + ' DH';
  var email = sendMail_(subject, message);
  return { ntfy: ntfy, email: email };
}

/* ============================================================================
 *  ACTIONS ADMIN (doGet, clé admin obligatoire)
 * ========================================================================== */

function adminConfig_() {
  var ss = null;
  try { ss = getSpreadsheet_(); } catch (err) { ss = null; }
  return {
    ok: true,
    version: VERSION,
    ntfyTopic: (String(CONFIG.NTFY_TOPIC || '').indexOf('REMPLACER') === 0) ? '' : String(CONFIG.NTFY_TOPIC || ''),
    emailHint: resolveNotifyEmail_(),
    sheetUrl: ss ? ss.getUrl() : '',
    time: new Date().toISOString()
  };
}

function adminList_() {
  var sh = getSheet_();
  var last = sh.getLastRow();
  var orders = [];
  if (last >= 2) {
    var values = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
    for (var i = values.length - 1; i >= 0; i--) {
      if (String(values[i][1] || '').trim()) orders.push(rowToOrder_(values[i]));
    }
  }
  if (orders.length > 500) orders = orders.slice(0, 500);
  var out = adminConfig_();
  out.orders = orders;
  return out;
}

function adminStatus_(ref, status) {
  var cleanRef = clean_(ref, 32).toUpperCase();
  var cleanStatus = String(status || '');
  if (!cleanRef) return { ok: false, error: 'bad_request' };
  if (STATUSES.indexOf(cleanStatus) === -1) return { ok: false, error: 'bad_status' };

  var lock = LockService.getScriptLock();
  var updatedAt = new Date().toISOString();
  var rowNumber = 0;
  lock.waitLock(20000);
  try {
    var sh = getSheet_();
    rowNumber = findRowByRef_(sh, cleanRef);
    if (rowNumber) {
      sh.getRange(rowNumber, 12).setValue(cleanStatus);
      sh.getRange(rowNumber, 15).setValue(updatedAt);
    }
  } finally {
    try { lock.releaseLock(); } catch (err) { /* ignore */ }
  }
  if (!rowNumber) return { ok: false, error: 'not_found' };
  return { ok: true, ref: cleanRef, status: cleanStatus, updatedAt: updatedAt };
}

function adminTest_() {
  var base = String(CONFIG.SITE_URL || '').replace(/\/+$/, '');
  var lines = [
    'Notification de test — IBRAHIM Natural Honey',
    '',
    'Si vous lisez ce message, les alertes de commande fonctionnent.',
    'Chaque nouvelle commande du site arrivera ici avec le nom, le téléphone,',
    'la ville, l’adresse, la note, les articles et le total.',
    '',
    'Espace admin : ' + base + '/admin.html'
  ];
  var message = lines.join('\n');
  var ntfy = sendNtfy_('Test IBRAHIM Admin', message, { priority: 'default', tags: 'white_check_mark' });
  var email = sendMail_('Test IBRAHIM Admin — alertes commandes', message);
  return {
    ok: true,
    notification: { ntfy: ntfy, email: email },
    ntfyTopic: adminConfig_().ntfyTopic,
    emailHint: resolveNotifyEmail_(),
    time: new Date().toISOString()
  };
}
