/* ==========================================================================
   IBRAHIM Natural Honey — script.js
   Site vitrine e-commerce statique · FR / EN / AR (RTL) · Panier localStorage
   Commande envoyée via WhatsApp (aucun serveur requis).
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. CONFIGURATION — À PERSONNALISER AVANT MISE EN LIGNE
     ------------------------------------------------------------------------ */
  const CONFIG = {
    // Numéro WhatsApp au format international, sans « + » ni espaces (ex. 212612345678)
    whatsappNumber: '212642842069',
    phoneDisplay: '+212 6 42 84 20 69',
    phoneHref: 'tel:+212642842069',
    maxQty: 20 // quantité maximale par article
  };

  const CART_KEY = 'ibrahim_cart_v1';
  const LANG_KEY = 'ibrahim_lang';
  const THEME_KEY = 'ibrahim_theme';
  const LAST_ORDER_KEY = 'ibrahim_last_order_v1';
  const LANGS = ['fr', 'en', 'ar'];
  const DEFAULT_LANG = 'fr';
  const LOCALES = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-MA' };

  /* ------------------------------------------------------------------------
     2. ICÔNES SVG (inline, héritent de currentColor)
     ------------------------------------------------------------------------ */
  const WA_PATH =
    '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>';

  const ICONS = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    bag: '<path d="M6 8h12l1.1 12.1a1.5 1.5 0 01-1.5 1.65H6.4a1.5 1.5 0 01-1.5-1.65L6 8z"/><path d="M9 8V6.2a3 3 0 016 0V8"/>',
    trash:
      '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3"/>',
    truck:
      '<path d="M3 6.5h11V16H3z"/><path d="M14 9.5h3.6l2.9 3V16H14z"/><circle cx="7" cy="17.6" r="1.9"/><circle cx="17" cy="17.6" r="1.9"/>',
    leaf: '<path d="M5 19c0-8 5.2-13.6 14-14 0 9-5.6 14-14 14z"/><path d="M5 19c3.2-4.4 6.4-7 10.5-9"/>',
    drop: '<path d="M12 3.2c3.2 4 6.2 7.4 6.2 10.8a6.2 6.2 0 11-12.4 0c0-3.4 3-6.8 6.2-10.8z"/><path d="M9.2 14.2a2.9 2.9 0 002.8 2.9"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
    eye: '<path d="M2.5 12S6.2 5.6 12 5.6 21.5 12 21.5 12 17.8 18.4 12 18.4 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    phone:
      '<path d="M6.4 3.6h3l1.5 4-2 1.5a12.4 12.4 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.15 2C10.7 19.25 4.75 13.3 4.4 5.75a2 2 0 012-2.15z"/>',
    pin: '<path d="M12 21s6.8-6 6.8-11A6.8 6.8 0 005.2 10c0 5 6.8 11 6.8 11z"/><circle cx="12" cy="10" r="2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 7.2V12l3.2 2"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>',
    sparkle:
      '<path d="M12 3l1.8 5.4L19.2 10l-5.4 1.6L12 17l-1.8-5.4L4.8 10l5.4-1.6L12 3z"/><path d="M18.6 15.6l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z"/>',
    users:
      '<circle cx="9" cy="8.5" r="3.3"/><path d="M2.8 19.4c.4-3.3 2.9-5.2 6.2-5.2s5.8 1.9 6.2 5.2"/><path d="M15.4 5.6a3.2 3.2 0 010 6M17.6 14.6c2 .6 3.3 2.2 3.6 4.8"/>',
    info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5M12 8v.01"/>',
    moon: '<path d="M20.4 14.3A8.6 8.6 0 019.7 3.6a8.6 8.6 0 1010.7 10.7z"/>',
    sun:
      '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1l-1.5 1.5"/>',
    whatsapp: { fill: true, body: WA_PATH }
  };

  function icon(name, cls) {
    const def = ICONS[name];
    if (!def) return '';
    const body = typeof def === 'string' ? def : def.body;
    const isFill = typeof def === 'object' && def.fill;
    const paint = isFill
      ? 'fill="currentColor" stroke="none"'
      : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" ' + paint + ' aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  function hydrateIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = icon(el.dataset.icon);
      if (!el.hasAttribute('aria-hidden')) el.setAttribute('aria-hidden', 'true');
    });
  }

  /* ------------------------------------------------------------------------
     3. CATALOGUE PRODUITS
     ------------------------------------------------------------------------ */
  const PRODUCTS = [
    {
      id: 'trio',
      img: 'images/product-trio-2.jpg',
      gallery: ['images/product-trio-2.jpg', 'images/product-trio-1.jpg'],
      w: 1024,
      h: 1280,
      cat: 'gift',
      badge: 'badge_raw',
      featured: true,
      variants: [{ key: 'trio', labelKey: 'fmt_trio', price: 300 }]
    }
  ];

  /* ------------------------------------------------------------------------
     3 bis. DÉCOUPAGE ADMINISTRATIF DU MAROC
     12 régions · 75 préfectures et provinces (liste officielle)
     ------------------------------------------------------------------------ */
  const MA_REGIONS = [
    { fr: "Tanger-Tétouan-Al Hoceïma", en: "Tanger-Tetouan-Al Hoceima", ar: "طنجة-تطوان-الحسيمة", provinces: [
      { fr: "Tanger-Assilah", en: "Tangier-Assilah", ar: "طنجة-أصيلة" },
      { fr: "M'diq-Fnideq", en: "M'diq-Fnideq", ar: "المضيق-الفنيدق" },
      { fr: "Tétouan", en: "Tetouan", ar: "تطوان" },
      { fr: "Fahs-Anjra", en: "Fahs-Anjra", ar: "الفحص-أنجرة" },
      { fr: "Larache", en: "Larache", ar: "العرائش" },
      { fr: "Al Hoceima", en: "Al Hoceima", ar: "الحسيمة" },
      { fr: "Chefchaouen", en: "Chefchaouen", ar: "شفشاون" },
      { fr: "Ouezzane", en: "Ouezzane", ar: "وزان" }
    ]},
    { fr: "Oriental", en: "Oriental", ar: "الشرق", provinces: [
      { fr: "Oujda-Angad", en: "Oujda-Angad", ar: "وجدة-أنجاد" },
      { fr: "Nador", en: "Nador", ar: "الناظور" },
      { fr: "Driouch", en: "Driouch", ar: "الدريوش" },
      { fr: "Jerada", en: "Jerada", ar: "جرادة" },
      { fr: "Berkane", en: "Berkane", ar: "بركان" },
      { fr: "Taourirt", en: "Taourirt", ar: "تاوريرت" },
      { fr: "Guercif", en: "Guercif", ar: "جرسيف" },
      { fr: "Figuig", en: "Figuig", ar: "فجيج" }
    ]},
    { fr: "Fès-Meknès", en: "Fez-Meknes", ar: "فاس-مكناس", provinces: [
      { fr: "Fès", en: "Fez", ar: "فاس" },
      { fr: "Meknès", en: "Meknes", ar: "مكناس" },
      { fr: "El Hajeb", en: "El Hajeb", ar: "الحاجب" },
      { fr: "Ifrane", en: "Ifrane", ar: "إفران" },
      { fr: "Moulay Yacoub", en: "Moulay Yacoub", ar: "مولاي يعقوب" },
      { fr: "Sefrou", en: "Sefrou", ar: "صفرو" },
      { fr: "Boulemane", en: "Boulemane", ar: "بولمان" },
      { fr: "Taounate", en: "Taounate", ar: "تاونات" },
      { fr: "Taza", en: "Taza", ar: "تازة" }
    ]},
    { fr: "Rabat-Salé-Kénitra", en: "Rabat-Sale-Kenitra", ar: "الرباط-سلا-القنيطرة", provinces: [
      { fr: "Rabat", en: "Rabat", ar: "الرباط" },
      { fr: "Salé", en: "Sale", ar: "سلا" },
      { fr: "Skhirate-Témara", en: "Skhirate-Temara", ar: "الصخيرات-تمارة" },
      { fr: "Kénitra", en: "Kenitra", ar: "القنيطرة" },
      { fr: "Khémisset", en: "Khemisset", ar: "الخميسات" },
      { fr: "Sidi Kacem", en: "Sidi Kacem", ar: "سيدي قاسم" },
      { fr: "Sidi Slimane", en: "Sidi Slimane", ar: "سيدي سليمان" }
    ]},
    { fr: "Béni Mellal-Khénifra", en: "Beni Mellal-Khenifra", ar: "بني ملال-خنيفرة", provinces: [
      { fr: "Béni Mellal", en: "Beni Mellal", ar: "بني ملال" },
      { fr: "Azilal", en: "Azilal", ar: "أزيلال" },
      { fr: "Fquih Ben Salah", en: "Fquih Ben Salah", ar: "الفقيه بن صالح" },
      { fr: "Khénifra", en: "Khenifra", ar: "خنيفرة" },
      { fr: "Khouribga", en: "Khouribga", ar: "خريبكة" }
    ]},
    { fr: "Casablanca-Settat", en: "Casablanca-Settat", ar: "الدار البيضاء-سطات", provinces: [
      { fr: "Casablanca", en: "Casablanca", ar: "الدار البيضاء" },
      { fr: "Mohammadia", en: "Mohammedia", ar: "المحمدية" },
      { fr: "El Jadida", en: "El Jadida", ar: "الجديدة" },
      { fr: "Nouaceur", en: "Nouaceur", ar: "النواصر" },
      { fr: "Médiouna", en: "Mediouna", ar: "مديونة" },
      { fr: "Benslimane", en: "Benslimane", ar: "بنسليمان" },
      { fr: "Berrechid", en: "Berrechid", ar: "برشيد" },
      { fr: "Settat", en: "Settat", ar: "سطات" },
      { fr: "Sidi Bennour", en: "Sidi Bennour", ar: "سيدي بنور" }
    ]},
    { fr: "Marrakech-Safi", en: "Marrakech-Safi", ar: "مراكش-آسفي", provinces: [
      { fr: "Marrakech", en: "Marrakech", ar: "مراكش" },
      { fr: "Chichaoua", en: "Chichaoua", ar: "شيشاوة" },
      { fr: "Al Haouz", en: "Al Haouz", ar: "الحوز" },
      { fr: "El Kelâa Des-Sraghna", en: "El Kelaa des Sraghna", ar: "قلعة السراغنة" },
      { fr: "Essaouira", en: "Essaouira", ar: "الصويرة" },
      { fr: "Rehamna", en: "Rehamna", ar: "الرحامنة" },
      { fr: "Safi", en: "Safi", ar: "آسفي" },
      { fr: "Youssoufia", en: "Youssoufia", ar: "اليوسفية" }
    ]},
    { fr: "Drâa-Tafilalet", en: "Draa-Tafilalet", ar: "درعة-تافيلالت", provinces: [
      { fr: "Errachidia", en: "Errachidia", ar: "الرشيدية" },
      { fr: "Ouarzazate", en: "Ouarzazate", ar: "ورزازات" },
      { fr: "Midelt", en: "Midelt", ar: "ميدلت" },
      { fr: "Tinghir", en: "Tinghir", ar: "تنغير" },
      { fr: "Zagora", en: "Zagora", ar: "زاكورة" }
    ]},
    { fr: "Souss-Massa", en: "Souss-Massa", ar: "سوس-ماسة", provinces: [
      { fr: "Agadir-Ida-Ou-Tanane", en: "Agadir-Ida-Ou-Tanane", ar: "أكادير-إدا وتنان" },
      { fr: "Inezgane-Aït Melloul", en: "Inezgane-Ait Melloul", ar: "إنزكان-آيت ملول" },
      { fr: "Chtouka-Aït Baha", en: "Chtouka-Ait Baha", ar: "اشتوكة-آيت باها" },
      { fr: "Taroudannt", en: "Taroudannt", ar: "تارودانت" },
      { fr: "Tiznit", en: "Tiznit", ar: "تيزنيت" },
      { fr: "Tata", en: "Tata", ar: "طاطا" }
    ]},
    { fr: "Guelmim-Oued Noun", en: "Guelmim-Oued Noun", ar: "كلميم-واد نون", provinces: [
      { fr: "Guelmim", en: "Guelmim", ar: "كلميم" },
      { fr: "Assa-Zag", en: "Assa-Zag", ar: "آسا-الزاك" },
      { fr: "Tan-Tan", en: "Tan-Tan", ar: "طانطان" },
      { fr: "Sidi Ifni", en: "Sidi Ifni", ar: "سيدي إفني" }
    ]},
    { fr: "Laâyoune-Sakia El Hamra", en: "Laayoune-Sakia El Hamra", ar: "العيون-الساقية الحمراء", provinces: [
      { fr: "Laâyoune", en: "Laayoune", ar: "العيون" },
      { fr: "Boujdour", en: "Boujdour", ar: "بوجدور" },
      { fr: "Tarfaya", en: "Tarfaya", ar: "طرفاية" },
      { fr: "Es-Semara", en: "Es-Semara", ar: "السمارة" }
    ]},
    { fr: "Dakhla-Oued Ed-Dahab", en: "Dakhla-Oued Ed-Dahab", ar: "الداخلة-وادي الذهب", provinces: [
      { fr: "Oued Ed-Dahab", en: "Oued Ed-Dahab", ar: "وادي الذهب" },
      { fr: "Aousserd", en: "Aousserd", ar: "أوسرد" }
    ]}
  ];

  /* ------------------------------------------------------------------------
     4. TRADUCTIONS (FR / EN / AR)
     ------------------------------------------------------------------------ */
  const I18N = {
    fr: {
      /* --- Commun --- */
      skip: "Aller au contenu principal",
      topbar: "Livraison gratuite partout au Maroc · Paiement à la livraison",
      topbar_aria: "Informations pratiques",
      nav_home: "Accueil",
      nav_products: "Nos produits",
      nav_about: "À propos",
      nav_contact: "Contact",
      nav_cart: "Panier",
      brand_home_aria: "IBRAHIM Natural Honey — Accueil",
      nav_aria: "Navigation principale",
      lang_group_aria: "Choisir la langue",
      breadcrumb_aria: "Fil d'Ariane",
      mobile_nav_aria: "Navigation mobile",
      theme_to_dark: "Activer le mode nuit",
      theme_to_light: "Passer en mode jour",
      cart_aria: "Voir mon panier",
      menu_open: "Ouvrir le menu",
      menu_close: "Fermer le menu",
      brand_tagline: "L'authenticité de la nature dans chaque goutte.",
      wa_cta: "Commander sur WhatsApp",
      wa_generic: "WhatsApp",
      footer_desc: "IBRAHIM Natural Honey, miel naturel du Maroc. Découvrez notre Trio de Miels Bruts — Caroube, Sidr et Eucalyptus — livré gratuitement partout au Maroc, avec paiement à la livraison.",
      footer_nav_title: "Explorer",
      footer_honey_title: "Nos miels",
      footer_contact_title: "Nous contacter",
      footer_address: "Quartier Takaddoum, Rabat, Maroc",
      footer_hours: "7j/7 : 9h – 19h",
      hours_value: "7 jours sur 7 : 9h00 – 19h00",
      footer_rights: "© 2026 IBRAHIM Natural Honey. Tous droits réservés.",
      footer_made: "Miel naturel du Maroc",
      title_home: "IBRAHIM — Miel naturel du Maroc",
      title_products: "Nos produits — IBRAHIM Natural Honey",
      title_about: "À propos — IBRAHIM Natural Honey",
      title_contact: "Contact — IBRAHIM Natural Honey",
      title_cart: "Mon panier — IBRAHIM Natural Honey",
      title_checkout: "Finaliser ma commande — IBRAHIM Natural Honey",
      meta_desc_home: "IBRAHIM Natural Honey : Trio de Miels Bruts — Caroube, Sidr et Eucalyptus — en pots de 250 g, à 300 DH. Livraison gratuite partout au Maroc et paiement à la livraison.",
      meta_desc_products: "Le Trio de Miels Bruts IBRAHIM : Caroube, Sidr et Eucalyptus, trois miels non filtrés et non chauffés en pots de 250 g, à 300 DH. Livraison gratuite partout au Maroc.",
      meta_desc_about: "IBRAHIM Natural Honey, marque marocaine de miel naturel : Trio de Miels Bruts — Caroube, Sidr et Eucalyptus — en pots de 250 g à 300 DH. Livraison gratuite partout au Maroc, paiement à la livraison.",
      meta_desc_contact: "Une question sur le Trio de Miels Bruts, votre commande ou la livraison ? Contactez IBRAHIM Natural Honey sur WhatsApp ou par téléphone, 7 jours sur 7 de 9h à 19h. Quartier Takaddoum, Rabat.",
      meta_desc_cart: "Retrouvez le Trio de Miels Bruts IBRAHIM dans votre panier, ajustez la quantité et finalisez votre commande sur WhatsApp. Livraison gratuite partout au Maroc, paiement à la livraison.",
      meta_desc_checkout: "Finalisez votre commande du Trio de Miels Bruts IBRAHIM : renseignez vos coordonnées et envoyez votre commande sur WhatsApp. Livraison gratuite partout au Maroc, paiement en espèces à la livraison.",
      /* --- Librairie --- */
      currency: "DH",
      add: "Ajouter",
      quick_view: "Aperçu rapide",
      gallery_aria: "Photos du produit",
      close: "Fermer",
      qty_dec: "Diminuer la quantité",
      qty_inc: "Augmenter la quantité",
      label_format: "Format",
      label_qty: "Quantité",
      label_total: "Total",
      add_to_cart: "Ajouter au panier",
      info_notes: "Notes",
      info_origin: "Origine",
      info_keep: "Conservation",
      info_keep_text: "À l'abri de la lumière et de la chaleur, entre 15 et 25 °C.",
      unit: "coffret",
      /* --- Accueil : hero --- */
      hero_eyebrow: "Miel naturel du Maroc",
      hero_title: "L'authenticité de la nature, <em>dans chaque goutte.</em>",
      hero_lead: "Découvrez le Trio de Miels Bruts IBRAHIM : Caroube, Sidr et Eucalyptus, trois miels non filtrés et non chauffés, en pots de 250 g. Commandez sur WhatsApp, payez à la livraison.",
      hero_cta1: "Découvrir le trio",
      hero_cta2: "Commander sur WhatsApp",
      hero_stamp_top: "100 %",
      hero_stamp_label: "Miel brut",
      hero_badge1: "Paiement à la livraison",
      hero_badge2: "Livraison gratuite partout au Maroc",
      hero_visual_alt: "Trio de Miels Bruts IBRAHIM : pots de 250 g de miel de caroube, de sidr et d'eucalyptus",
      /* --- Accueil : confiance --- */
      trust1_title: "Miel brut",
      trust1_text: "Non filtré et non chauffé.",
      trust2_title: "Commande sur WhatsApp",
      trust2_text: "Nous vous répondons 7j/7, de 9h à 19h.",
      trust3_title: "Livraison gratuite",
      trust3_text: "Dans toutes les villes du Maroc.",
      trust4_title: "Paiement à la livraison",
      trust4_text: "Payez en espèces à la réception de votre commande.",
      /* --- Accueil : produit --- */
      coll_eyebrow: "Notre produit",
      coll_title: "Le Trio de Miels Bruts, <em>en trois pots de 250 g.</em>",
      coll_lead: "Caroube, Sidr et Eucalyptus : trois miels bruts, non filtrés et non chauffés, réunis dans un coffret à 300 DH.",
      coll_link: "Voir la fiche produit",
      /* --- Accueil : comment commander --- */
      process_eyebrow: "Comment commander",
      process_title: "Commander en <em>quatre étapes simples.</em>",
      process_lead: "Du panier à la livraison, tout se passe simplement, avec confirmation sur WhatsApp.",
      process1_title: "Choisissez votre trio",
      process1_text: "Ajoutez le Trio de Miels Bruts à votre panier, au prix de 300 DH.",
      process2_title: "Renseignez vos coordonnées",
      process2_text: "Indiquez votre nom, votre téléphone, votre ville et votre adresse de livraison.",
      process3_title: "Envoyez sur WhatsApp",
      process3_text: "Votre commande s'ouvre dans WhatsApp, prête à être envoyée. Nous vous confirmons la livraison.",
      process4_title: "Payez à la livraison",
      process4_text: "La livraison est gratuite partout au Maroc. Vous réglez en espèces à la réception.",
      /* --- Accueil : contact --- */
      cta_eyebrow: "Commande & contact",
      cta_title: "Commandez votre trio <em>sur WhatsApp.</em>",
      cta_text: "Une question ou besoin d'aide pour commander ? Écrivez-nous sur WhatsApp : nous vous répondons 7 jours sur 7, de 9h à 19h.",
      cta_note: "Livraison gratuite partout au Maroc · Paiement à la livraison",
      cta_price: "7j/7",
      cta_price_small: "9h – 19h",
      cta_btn: "Écrire sur WhatsApp",
      cta_img_alt: "Trio de Miels Bruts IBRAHIM : pots de miel de caroube, de sidr et d'eucalyptus",
      /* --- Produits --- */
      prod_eyebrow: "Notre produit",
      prod_title: "Nos produits",
      prod_lead: "Notre Trio de Miels Bruts : Caroube, Sidr et Eucalyptus, trois miels non filtrés et non chauffés, en pots de 250 g, au prix de 300 DH.",
      banner_title: "Une question sur le Trio ?",
      banner_text: "Écrivez-nous sur WhatsApp : nous vous répondons 7 jours sur 7, de 9h à 19h.",
      banner_btn: "Poser une question",
      cat_gift: "Coffret",
      badge_raw: "100 % brut",
      fmt_trio: "Coffret 3 × 250 g",
      p_trio_name: "Trio de Miels Bruts",
      p_trio_notes: "Caroube · Sidr · Eucalyptus",
      p_trio_origin: "Maroc",
      p_trio_desc: "Trois miels bruts, non filtrés et non chauffés, réunis dans un coffret : Caroube (Kharoub), Sidr et Eucalyptus, en pots de 250 g. Un trio généreux pour découvrir les miels du Maroc.",
      /* --- À propos --- */
      about_eyebrow: "À propos d'IBRAHIM",
      about_title: "L'authenticité de la nature, <em>dans chaque goutte.</em>",
      about_lead: "IBRAHIM Natural Honey est une marque marocaine de miel naturel. Nous proposons notre Trio de Miels Bruts — Caroube, Sidr et Eucalyptus — en pots de 250 g, livré gratuitement partout au Maroc avec paiement à la livraison.",
      about_manifesto_eyebrow: "Notre produit",
      about_manifesto_title: "Le Trio de Miels Bruts, <em>trois miels à découvrir.</em>",
      about_p1: "Notre Trio réunit trois miels bruts, non filtrés et non chauffés : Caroube (Kharoub), Sidr et Eucalyptus, dans des pots de 250 g.",
      about_p2: "Chaque coffret est proposé au prix de 300 DH. Pour commander, ajoutez-le à votre panier puis envoyez votre commande sur WhatsApp : nous vous confirmons la livraison.",
      about_p3: "La livraison est gratuite dans toutes les villes du Maroc et le paiement se fait en espèces à la livraison. Notre équipe vous répond 7 jours sur 7, de 9h à 19h.",
      about_img_alt: "Trio de Miels Bruts IBRAHIM : pots de miel de caroube, de sidr et d'eucalyptus",
      stat1_num: "300 DH",
      stat1_label: "le coffret trio",
      stat2_num: "3 × 250 g",
      stat2_label: "Caroube · Sidr · Eucalyptus",
      stat3_num: "7j/7",
      stat3_label: "9h – 19h, à votre écoute",
      stat4_num: "0 DH",
      stat4_label: "de frais de livraison au Maroc",
      about_values_eyebrow: "Nos services",
      about_values_title: "Ce qui vous est <em>garanti.</em>",
      value1_title: "Livraison gratuite",
      value1_text: "Dans toutes les villes du Maroc, sans minimum de commande.",
      value2_title: "Paiement à la livraison",
      value2_text: "Vous réglez en espèces à la réception de votre commande. Aucun paiement en ligne.",
      value3_title: "Commande sur WhatsApp",
      value3_text: "Votre commande est envoyée directement sur WhatsApp, 7 jours sur 7 de 9h à 19h.",
      value4_title: "À Rabat",
      value4_text: "Quartier Takaddoum, Rabat, Maroc.",
      about_cta_eyebrow: "Notre trio",
      about_cta_title: "Découvrez le Trio de Miels Bruts, <em>à 300 DH.</em>",
      about_cta_text: "Commandez sur WhatsApp, payez à la livraison. Livraison gratuite partout au Maroc.",
      about_cta_btn1: "Voir le produit",
      about_cta_btn2: "Nous contacter",
      /* --- Contact --- */
      contact_eyebrow: "Service client",
      contact_title: "Contactez-nous",
      contact_lead: "Une question sur notre trio, votre commande ou la livraison ? Écrivez-nous sur WhatsApp ou via le formulaire ci-dessous : nous vous répondons 7 jours sur 7, de 9h à 19h.",
      ci_wa_title: "WhatsApp",
      ci_wa_hint: "Réponse 7j/7, de 9h à 19h",
      ci_phone_title: "Téléphone",
      ci_phone_hint: "Appels 7j/7, de 9h à 19h",
      ci_address_title: "Adresse",
      ci_address_hint: "Livraison gratuite partout au Maroc",
      ci_hours_title: "Horaires",
      ci_hours_hint: "Ouvert tous les jours, week-end compris",
      contact_aside_note: "Pour commander, ajoutez le Trio à votre panier : vous finalisez votre commande en ligne, envoyée directement sur WhatsApp.",
      form_title: "Envoyez-nous un message",
      form_intro: "Remplissez ce formulaire : votre message s'ouvrira directement dans WhatsApp, prêt à être envoyé.",
      form_name: "Nom complet",
      form_phone: "Téléphone",
      form_email: "E-mail (facultatif)",
      form_subject: "Sujet",
      form_message: "Votre message",
      ph_name: "Votre nom et prénom",
      ph_phone: "+212 6 12 34 56 78",
      ph_email: "vous@exemple.com",
      ph_message: "Comment pouvons-nous vous aider ?",
      subj_order: "Question sur une commande",
      subj_product: "Conseil produit",
      subj_delivery: "Livraison & paiement",
      subj_other: "Autre demande",
      contact_submit: "Envoyer sur WhatsApp",
      contact_privacy: "Vos informations restent confidentielles et ne servent qu'à vous répondre.",
      contact_success: "Votre message est prêt ! WhatsApp s'ouvre dans un nouvel onglet.",
      contact_success_link: "Cliquez ici si ce n'est pas le cas.",
      faq_eyebrow: "Questions fréquentes",
      faq_title: "Vous avez <em>une question ?</em>",
      faq1_q: "Comment passer commande ?",
      faq1_a: "Ajoutez le Trio de Miels Bruts à votre panier, renseignez vos coordonnées puis envoyez votre commande sur WhatsApp. Nous vous confirmons la livraison sur WhatsApp, 7 jours sur 7 de 9h à 19h.",
      faq2_q: "La livraison est-elle gratuite ?",
      faq2_a: "Oui : la livraison est gratuite dans toutes les villes du Maroc, sans minimum de commande.",
      faq3_q: "Comment payer ma commande ?",
      faq3_a: "Le paiement se fait uniquement en espèces, à la livraison. Aucun paiement en ligne n'est demandé.",
      faq4_q: "Comment conserver mon miel ?",
      faq4_a: "Conservez vos pots à l'abri de la lumière et de la chaleur, entre 15 et 25 °C, avec un couvercle bien fermé. Un miel qui cristallise reste tout à fait naturel et consommable : un léger bain-marie tiède (moins de 40 °C) suffit à le rendre liquide.",
      /* --- Erreurs --- */
      err_name: "Merci d'indiquer votre nom complet (2 caractères minimum).",
      err_firstname: "Merci d'indiquer votre prénom (2 caractères minimum).",
      err_lastname: "Merci d'indiquer votre nom de famille (2 caractères minimum).",
      err_phone: "Merci d'indiquer un numéro marocain valide (ex. 06 12 34 56 78).",
      err_city: "Merci de choisir votre ville, province ou préfecture dans la liste.",
      err_address: "Merci d'indiquer une adresse complète (rue, numéro, quartier).",
      err_email: "L'adresse e-mail semble incorrecte.",
      err_message: "Votre message doit contenir au moins 10 caractères.",
      /* --- Panier --- */
      cart_eyebrow: "Votre sélection",
      cart_title: "Mon panier",
      cart_lead: "Vérifiez votre Trio, ajustez la quantité et finalisez votre commande en quelques secondes sur WhatsApp.",
      cart_empty_title: "Votre panier est encore vide",
      cart_empty_text: "Découvrez notre Trio de Miels Bruts : Caroube, Sidr et Eucalyptus, en pots de 250 g.",
      cart_empty_btn: "Découvrir le trio",
      cart_continue: "Continuer mes achats",
      cart_clear: "Vider le panier",
      cart_remove: "Retirer",
      summary_title: "Récapitulatif",
      summary_subtotal: "Sous-total",
      summary_shipping: "Livraison",
      shipping_free: "Offerte",
      summary_total: "Total",
      cart_checkout: "Passer la commande",
      cart_perk1: "Paiement à la livraison",
      cart_perk2: "Livraison gratuite partout au Maroc",
      cart_perk3: "Confirmation sur WhatsApp, 7j/7 de 9h à 19h",
      /* --- Commande --- */
      co_eyebrow: "Dernière étape",
      co_title: "Finaliser ma commande",
      co_lead: "Complétez vos coordonnées : votre commande sera envoyée sur WhatsApp pour confirmation. Le paiement se fait en espèces à la livraison, aucun paiement en ligne n'est demandé.",
      co_step1: "Vos coordonnées",
      co_step1_sub: "Pour que nous puissions vous livrer et vous joindre facilement.",
      co_step2: "Mode de paiement",
      co_step2_sub: "Le paiement se fait en espèces à la livraison.",
      form_firstname: "Prénom",
      form_lastname: "Nom de famille",
      ph_firstname: "Ex. Youssef",
      ph_lastname: "Ex. El Amrani",
      form_city: "Ville / Province / Préfecture",
      city_choose: "Sélectionnez dans la liste…",
      form_address: "Adresse de livraison",
      ph_address: "N° et rue, quartier, immeuble, étage…",
      form_note: "Note (facultatif)",
      ph_note: "Instructions de livraison, message pour l'équipe…",
      pay_cod: "Paiement à la livraison",
      pay_cod_desc: "Vous réglez en espèces au livreur, à la réception de votre commande.",
      co_summary: "Votre commande",
      co_submit: "Envoyer ma commande sur WhatsApp",
      co_secure: "Vous recevrez une confirmation de notre équipe sur WhatsApp.",
      co_conf_title: "Merci, votre commande est prête !",
      co_conf_text: "WhatsApp s'ouvre dans un nouvel onglet avec le récapitulatif de votre commande. Il ne vous reste plus qu'à l'envoyer pour que nous la confirmions.",
      co_conf_hint: "Si WhatsApp ne s'est pas ouvert, utilisez le bouton ci-dessous.",
      co_ref_label: "Référence",
      co_conf_products: "Détail de la commande",
      co_conf_customer: "Livraison",
      co_conf_payment: "Paiement",
      co_conf_wa: "Rouvrir WhatsApp",
      co_conf_shop: "Continuer mes achats",
      co_conf_home: "Retour à l'accueil",
      /* --- Notifications --- */
      toast_added_title: "Ajouté au panier",
      toast_added_link: "Voir le panier",
      toast_removed_title: "Produit retiré du panier",
      toast_cleared_title: "Panier vidé",
      toast_cleared_text: "À bientôt sur IBRAHIM."
    },
    en: {
      /* --- Common --- */
      skip: "Skip to main content",
      topbar: "Free delivery anywhere in Morocco · Cash on delivery",
      topbar_aria: "Quick information",
      nav_home: "Home",
      nav_products: "Our products",
      nav_about: "About us",
      nav_contact: "Contact",
      nav_cart: "Cart",
      brand_home_aria: "IBRAHIM Natural Honey — Home",
      nav_aria: "Main navigation",
      lang_group_aria: "Choose language",
      breadcrumb_aria: "Breadcrumb",
      mobile_nav_aria: "Mobile navigation",
      theme_to_dark: "Switch to night mode",
      theme_to_light: "Switch to day mode",
      cart_aria: "View my cart",
      menu_open: "Open menu",
      menu_close: "Close menu",
      brand_tagline: "The authenticity of nature in every drop.",
      wa_cta: "Order on WhatsApp",
      wa_generic: "WhatsApp",
      footer_desc: "IBRAHIM Natural Honey, natural honey from Morocco. Discover our Raw Honey Trio — Carob, Sidr and Eucalyptus — delivered free anywhere in Morocco, with cash on delivery.",
      footer_nav_title: "Explore",
      footer_honey_title: "Our honeys",
      footer_contact_title: "Contact us",
      footer_address: "Takaddoum, Rabat, Morocco",
      footer_hours: "7 days a week: 9 am – 7 pm",
      hours_value: "7 days a week: 9:00 am – 7:00 pm",
      footer_rights: "© 2026 IBRAHIM Natural Honey. All rights reserved.",
      footer_made: "Natural honey from Morocco",
      title_home: "IBRAHIM — Natural Honey from Morocco",
      title_products: "Our products — IBRAHIM Natural Honey",
      title_about: "About us — IBRAHIM Natural Honey",
      title_contact: "Contact — IBRAHIM Natural Honey",
      title_cart: "My cart — IBRAHIM Natural Honey",
      title_checkout: "Complete my order — IBRAHIM Natural Honey",
      meta_desc_home: "IBRAHIM Natural Honey: the Raw Honey Trio — Carob, Sidr and Eucalyptus — in 250 g jars, for 300 MAD. Free delivery anywhere in Morocco and cash on delivery.",
      meta_desc_products: "The IBRAHIM Raw Honey Trio: Carob, Sidr and Eucalyptus, three unfiltered and unheated honeys in 250 g jars, for 300 MAD. Free delivery anywhere in Morocco.",
      meta_desc_about: "IBRAHIM Natural Honey, a Moroccan natural honey brand: the Raw Honey Trio — Carob, Sidr and Eucalyptus — in 250 g jars for 300 MAD. Free delivery anywhere in Morocco, cash on delivery.",
      meta_desc_contact: "A question about the Raw Honey Trio, your order or delivery? Contact IBRAHIM Natural Honey on WhatsApp or by phone, 7 days a week from 9 am to 7 pm. Takaddoum district, Rabat.",
      meta_desc_cart: "Find the IBRAHIM Raw Honey Trio in your cart, adjust the quantity and complete your order on WhatsApp. Free delivery anywhere in Morocco, cash on delivery.",
      meta_desc_checkout: "Complete your IBRAHIM Raw Honey Trio order: enter your details and send your order on WhatsApp. Free delivery anywhere in Morocco, cash payment on delivery.",
      /* --- Shop --- */
      currency: "MAD",
      add: "Add",
      quick_view: "Quick view",
      gallery_aria: "Product photos",
      close: "Close",
      qty_dec: "Decrease quantity",
      qty_inc: "Increase quantity",
      label_format: "Size",
      label_qty: "Quantity",
      label_total: "Total",
      add_to_cart: "Add to cart",
      info_notes: "Tasting notes",
      info_origin: "Origin",
      info_keep: "Storage",
      info_keep_text: "Keep away from light and heat, between 15 and 25 °C (59–77 °F).",
      unit: "the set",
      /* --- Home: hero --- */
      hero_eyebrow: "Natural honey from Morocco",
      hero_title: "The authenticity of nature, <em>in every drop.</em>",
      hero_lead: "Discover the IBRAHIM Raw Honey Trio: Carob, Sidr and Eucalyptus, three unfiltered and unheated honeys in 250 g jars. Order on WhatsApp and pay cash on delivery.",
      hero_cta1: "Discover the trio",
      hero_cta2: "Order on WhatsApp",
      hero_stamp_top: "100%",
      hero_stamp_label: "Raw honey",
      hero_badge1: "Cash on delivery",
      hero_badge2: "Free delivery anywhere in Morocco",
      hero_visual_alt: "IBRAHIM Raw Honey Trio: 250 g jars of carob, sidr and eucalyptus honey",
      /* --- Home: trust --- */
      trust1_title: "Raw honey",
      trust1_text: "Unfiltered and unheated.",
      trust2_title: "Order on WhatsApp",
      trust2_text: "We reply 7 days a week, 9 am to 7 pm.",
      trust3_title: "Free delivery",
      trust3_text: "To every city in Morocco.",
      trust4_title: "Cash on delivery",
      trust4_text: "Pay in cash when your order arrives.",
      /* --- Home: product --- */
      coll_eyebrow: "Our product",
      coll_title: "The Raw Honey Trio, <em>in three 250 g jars.</em>",
      coll_lead: "Carob, Sidr and Eucalyptus: three raw, unfiltered and unheated honeys, gathered in a gift set for 300 MAD.",
      coll_link: "View the product",
      /* --- Home: how to order --- */
      process_eyebrow: "How to order",
      process_title: "Order in <em>four simple steps.</em>",
      process_lead: "From cart to delivery, everything is simple, with confirmation on WhatsApp.",
      process1_title: "Choose your trio",
      process1_text: "Add the Raw Honey Trio to your cart for 300 MAD.",
      process2_title: "Enter your details",
      process2_text: "Give us your name, phone number, city and delivery address.",
      process3_title: "Send on WhatsApp",
      process3_text: "Your order opens in WhatsApp, ready to send. We confirm delivery with you.",
      process4_title: "Pay on delivery",
      process4_text: "Delivery is free anywhere in Morocco. You pay in cash when your order arrives.",
      /* --- Home: contact --- */
      cta_eyebrow: "Order & contact",
      cta_title: "Order your trio <em>on WhatsApp.</em>",
      cta_text: "A question or need help ordering? Write to us on WhatsApp: we reply 7 days a week, from 9 am to 7 pm.",
      cta_note: "Free delivery anywhere in Morocco · Cash on delivery",
      cta_price: "7/7",
      cta_price_small: "9 am – 7 pm",
      cta_btn: "Write on WhatsApp",
      cta_img_alt: "IBRAHIM Raw Honey Trio: jars of carob, sidr and eucalyptus honey",
      /* --- Products --- */
      prod_eyebrow: "Our product",
      prod_title: "Our products",
      prod_lead: "Our Raw Honey Trio: Carob, Sidr and Eucalyptus, three unfiltered and unheated honeys in 250 g jars, for 300 MAD.",
      banner_title: "A question about the Trio?",
      banner_text: "Write to us on WhatsApp: we reply 7 days a week, from 9 am to 7 pm.",
      banner_btn: "Ask a question",
      cat_gift: "Gift set",
      badge_raw: "100% raw",
      fmt_trio: "Trio set 3 × 250 g",
      p_trio_name: "Raw Honey Trio",
      p_trio_notes: "Carob · Sidr · Eucalyptus",
      p_trio_origin: "Morocco",
      p_trio_desc: "Three raw, unfiltered and unheated honeys gathered in a gift set: Carob (Kharoub), Sidr and Eucalyptus, in 250 g jars. A generous trio to discover Moroccan honey.",
      /* --- About --- */
      about_eyebrow: "About IBRAHIM",
      about_title: "The authenticity of nature, <em>in every drop.</em>",
      about_lead: "IBRAHIM Natural Honey is a Moroccan natural honey brand. We offer our Raw Honey Trio — Carob, Sidr and Eucalyptus — in 250 g jars, delivered free anywhere in Morocco with cash on delivery.",
      about_manifesto_eyebrow: "Our product",
      about_manifesto_title: "The Raw Honey Trio, <em>three honeys to discover.</em>",
      about_p1: "Our Trio brings together three raw, unfiltered and unheated honeys: Carob (Kharoub), Sidr and Eucalyptus, in 250 g jars.",
      about_p2: "Each gift set is offered at 300 MAD. To order, add it to your cart and send your order on WhatsApp: we confirm delivery with you.",
      about_p3: "Delivery is free in every city in Morocco and payment is made in cash on delivery. Our team replies 7 days a week, from 9 am to 7 pm.",
      about_img_alt: "IBRAHIM Raw Honey Trio: jars of carob, sidr and eucalyptus honey",
      stat1_num: "300 MAD",
      stat1_label: "the trio set",
      stat2_num: "3 × 250 g",
      stat2_label: "Carob · Sidr · Eucalyptus",
      stat3_num: "7/7",
      stat3_label: "9 am – 7 pm, here to help",
      stat4_num: "0 MAD",
      stat4_label: "delivery fee in Morocco",
      about_values_eyebrow: "Our services",
      about_values_title: "What you can <em>count on.</em>",
      value1_title: "Free delivery",
      value1_text: "To every city in Morocco, with no minimum order.",
      value2_title: "Cash on delivery",
      value2_text: "You pay in cash when your order arrives. No online payment.",
      value3_title: "Order on WhatsApp",
      value3_text: "Your order is sent directly on WhatsApp, 7 days a week from 9 am to 7 pm.",
      value4_title: "Based in Rabat",
      value4_text: "Takaddoum district, Rabat, Morocco.",
      about_cta_eyebrow: "Our trio",
      about_cta_title: "Discover the Raw Honey Trio, <em>for 300 MAD.</em>",
      about_cta_text: "Order on WhatsApp, pay on delivery. Free delivery anywhere in Morocco.",
      about_cta_btn1: "View the product",
      about_cta_btn2: "Contact us",
      /* --- Contact --- */
      contact_eyebrow: "Customer care",
      contact_title: "Contact us",
      contact_lead: "A question about our trio, your order or a delivery? Write to us on WhatsApp or through the form below: we reply 7 days a week, from 9 am to 7 pm.",
      ci_wa_title: "WhatsApp",
      ci_wa_hint: "Reply 7 days a week, 9 am to 7 pm",
      ci_phone_title: "Phone",
      ci_phone_hint: "Calls 7 days a week, 9 am to 7 pm",
      ci_address_title: "Address",
      ci_address_hint: "Free delivery anywhere in Morocco",
      ci_hours_title: "Opening hours",
      ci_hours_hint: "Open every day, including weekends",
      contact_aside_note: "To order, add the Trio to your cart: you will complete your order online and send it straight to WhatsApp.",
      form_title: "Send us a message",
      form_intro: "Fill in this form: your message will open directly in WhatsApp, ready to send.",
      form_name: "Full name",
      form_phone: "Phone",
      form_email: "E-mail (optional)",
      form_subject: "Subject",
      form_message: "Your message",
      ph_name: "Your first and last name",
      ph_phone: "+212 6 12 34 56 78",
      ph_email: "you@example.com",
      ph_message: "How can we help you?",
      subj_order: "Question about an order",
      subj_product: "Product advice",
      subj_delivery: "Delivery & payment",
      subj_other: "Other request",
      contact_submit: "Send on WhatsApp",
      contact_privacy: "Your details stay confidential and are only used to reply to you.",
      contact_success: "Your message is ready! WhatsApp is opening in a new tab.",
      contact_success_link: "Click here if that does not happen.",
      faq_eyebrow: "Frequently asked questions",
      faq_title: "Do you have <em>a question?</em>",
      faq1_q: "How do I place an order?",
      faq1_a: "Add the Raw Honey Trio to your cart, fill in your details and send your order on WhatsApp. We confirm delivery on WhatsApp, 7 days a week from 9 am to 7 pm.",
      faq2_q: "Is delivery free?",
      faq2_a: "Yes: delivery is free to every city in Morocco, with no minimum order.",
      faq3_q: "How can I pay for my order?",
      faq3_a: "Payment is made in cash only, on delivery. No online payment is required.",
      faq4_q: "How should I store my honey?",
      faq4_a: "Keep your jars away from light and heat, between 15 and 25 °C, with the lid tightly closed. Honey that crystallises is still completely natural and safe to eat: a gentle warm water bath (below 40 °C) is enough to make it liquid again.",
      /* --- Errors --- */
      err_name: "Please enter your full name (at least 2 characters).",
      err_firstname: "Please enter your first name (at least 2 characters).",
      err_lastname: "Please enter your last name (at least 2 characters).",
      err_phone: "Please enter a valid Moroccan phone number (e.g. 06 12 34 56 78).",
      err_city: "Please select your city, province or prefecture from the list.",
      err_address: "Please enter a full address (street, number, district).",
      err_email: "This e-mail address seems incorrect.",
      err_message: "Your message must contain at least 10 characters.",
      /* --- Cart --- */
      cart_eyebrow: "Your selection",
      cart_title: "My cart",
      cart_lead: "Check your Trio, adjust the quantity and complete your order in seconds on WhatsApp.",
      cart_empty_title: "Your cart is still empty",
      cart_empty_text: "Discover our Raw Honey Trio: Carob, Sidr and Eucalyptus, in 250 g jars.",
      cart_empty_btn: "Discover the trio",
      cart_continue: "Continue shopping",
      cart_clear: "Empty cart",
      cart_remove: "Remove",
      summary_title: "Order summary",
      summary_subtotal: "Subtotal",
      summary_shipping: "Delivery",
      shipping_free: "Free",
      summary_total: "Total",
      cart_checkout: "Proceed to checkout",
      cart_perk1: "Cash on delivery",
      cart_perk2: "Free delivery anywhere in Morocco",
      cart_perk3: "Confirmation on WhatsApp, 7 days a week, 9 am to 7 pm",
      /* --- Checkout --- */
      co_eyebrow: "Last step",
      co_title: "Complete my order",
      co_lead: "Fill in your details: your order will be sent on WhatsApp for confirmation. Payment is made in cash on delivery; no online payment is required.",
      co_step1: "Your details",
      co_step1_sub: "So we can deliver to you and easily get in touch.",
      co_step2: "Payment method",
      co_step2_sub: "Payment is made in cash on delivery.",
      form_firstname: "First name",
      form_lastname: "Last name",
      ph_firstname: "E.g. Youssef",
      ph_lastname: "E.g. El Amrani",
      form_city: "City / Province / Prefecture",
      city_choose: "Select from the list…",
      form_address: "Delivery address",
      ph_address: "No. and street, district, building, floor…",
      form_note: "Note (optional)",
      ph_note: "Delivery instructions, message for the team…",
      pay_cod: "Cash on delivery",
      pay_cod_desc: "You pay the courier in cash when your order arrives.",
      co_summary: "Your order",
      co_submit: "Send my order on WhatsApp",
      co_secure: "You will receive a confirmation from our team on WhatsApp.",
      co_conf_title: "Thank you, your order is ready!",
      co_conf_text: "WhatsApp is opening in a new tab with the summary of your order. All you have to do is send it so we can confirm it.",
      co_conf_hint: "If WhatsApp did not open, use the button below.",
      co_ref_label: "Reference",
      co_conf_products: "Order details",
      co_conf_customer: "Delivery",
      co_conf_payment: "Payment",
      co_conf_wa: "Reopen WhatsApp",
      co_conf_shop: "Continue shopping",
      co_conf_home: "Back to home",
      /* --- Toasts --- */
      toast_added_title: "Added to cart",
      toast_added_link: "View cart",
      toast_removed_title: "Product removed from cart",
      toast_cleared_title: "Cart emptied",
      toast_cleared_text: "See you soon on IBRAHIM."
    },
    ar: {
      /* --- عام --- */
      skip: "تخطَّ إلى المحتوى الرئيسي",
      topbar: "توصيل مجاني في جميع أنحاء المغرب · الدفع عند الاستلام",
      topbar_aria: "معلومات سريعة",
      nav_home: "الرئيسية",
      nav_products: "منتجاتنا",
      nav_about: "من نحن",
      nav_contact: "اتصل بنا",
      nav_cart: "السلة",
      brand_home_aria: "IBRAHIM Natural Honey — الصفحة الرئيسية",
      nav_aria: "التنقل الرئيسي",
      lang_group_aria: "اختر اللغة",
      breadcrumb_aria: "مسار التنقل",
      mobile_nav_aria: "التنقل على الهاتف",
      theme_to_dark: "تفعيل الوضع الليلي",
      theme_to_light: "التبديل إلى الوضع النهاري",
      cart_aria: "عرض سلة التسوق",
      menu_open: "فتح القائمة",
      menu_close: "إغلاق القائمة",
      brand_tagline: "أصالة الطبيعة في كل قطرة.",
      wa_cta: "اطلب عبر واتساب",
      wa_generic: "واتساب",
      footer_desc: "IBRAHIM Natural Honey، عسل طبيعي من المغرب. اكتشفوا ثلاثي العسل الخام — الخرنوب والسدر والأوكاليبتوس — مع توصيل مجاني في جميع أنحاء المغرب والدفع عند الاستلام.",
      footer_nav_title: "تصفح الموقع",
      footer_honey_title: "أعسالنا",
      footer_contact_title: "تواصل معنا",
      footer_address: "حي التقدم، الرباط، المغرب",
      footer_hours: "طيلة أيام الأسبوع: 9 صباحاً – 7 مساءً",
      hours_value: "طيلة أيام الأسبوع: 9:00 – 19:00",
      footer_rights: "© 2026 IBRAHIM Natural Honey. جميع الحقوق محفوظة.",
      footer_made: "عسل طبيعي من المغرب",
      title_home: "IBRAHIM — عسل طبيعي من المغرب",
      title_products: "منتجاتنا — IBRAHIM Natural Honey",
      title_about: "من نحن — IBRAHIM Natural Honey",
      title_contact: "اتصل بنا — IBRAHIM Natural Honey",
      title_cart: "سلة التسوق — IBRAHIM Natural Honey",
      title_checkout: "إتمام الطلب — IBRAHIM Natural Honey",
      meta_desc_home: "IBRAHIM Natural Honey: ثلاثي العسل الخام — الخرنوب والسدر والأوكاليبتوس — في برطمانات 250 غ، بسعر 300 د.م. توصيل مجاني في جميع أنحاء المغرب والدفع عند الاستلام.",
      meta_desc_products: "ثلاثي العسل الخام IBRAHIM: الخرنوب والسدر والأوكاليبتوس، ثلاثة أعسال غير مُرشّحة وغير مُسخّنة في برطمانات 250 غ، بسعر 300 د.م. توصيل مجاني في جميع أنحاء المغرب.",
      meta_desc_about: "IBRAHIM Natural Honey، علامة مغربية للعسل الطبيعي: ثلاثي العسل الخام — الخرنوب والسدر والأوكاليبتوس — في برطمانات 250 غ بسعر 300 د.م. توصيل مجاني في جميع أنحاء المغرب والدفع عند الاستلام.",
      meta_desc_contact: "سؤال حول ثلاثي العسل الخام أو طلبكم أو التوصيل؟ تواصلوا مع IBRAHIM Natural Honey عبر واتساب أو الهاتف، طيلة أيام الأسبوع من 9 صباحاً إلى 7 مساءً. حي التقدم، الرباط.",
      meta_desc_cart: "جدوا ثلاثي العسل الخام IBRAHIM في سلة التسوق، عدّلوا الكمية وأتموا طلبكم عبر واتساب. توصيل مجاني في جميع أنحاء المغرب والدفع عند الاستلام.",
      meta_desc_checkout: "أكملوا طلب ثلاثي العسل الخام IBRAHIM: أدخلوا معلوماتكم وأرسلوا طلبكم عبر واتساب. توصيل مجاني في جميع أنحاء المغرب والدفع نقداً عند الاستلام.",
      /* --- المتجر --- */
      currency: "د.م.",
      add: "أضف",
      quick_view: "نظرة سريعة",
      gallery_aria: "صور المنتج",
      close: "إغلاق",
      qty_dec: "تقليل الكمية",
      qty_inc: "زيادة الكمية",
      label_format: "الحجم",
      label_qty: "الكمية",
      label_total: "المجموع",
      add_to_cart: "أضف إلى السلة",
      info_notes: "النكهة",
      info_origin: "المنشأ",
      info_keep: "الحفظ",
      info_keep_text: "في مكان بعيد عن الضوء والحرارة، بين 15 و25 درجة مئوية.",
      unit: "الطقم",
      /* --- الرئيسية: الواجهة --- */
      hero_eyebrow: "عسل طبيعي من المغرب",
      hero_title: "أصالة الطبيعة <em>في كل قطرة.</em>",
      hero_lead: "اكتشفوا ثلاثي العسل الخام IBRAHIM: الخرنوب والسدر والأوكاليبتوس، ثلاثة أعسال غير مُرشّحة وغير مُسخّنة، في برطمانات 250 غ. اطلبوا عبر واتساب وادفعوا عند الاستلام.",
      hero_cta1: "اكتشف الثلاثي",
      hero_cta2: "اطلب عبر واتساب",
      hero_stamp_top: "100٪",
      hero_stamp_label: "عسل خام",
      hero_badge1: "الدفع عند الاستلام",
      hero_badge2: "توصيل مجاني في جميع أنحاء المغرب",
      hero_visual_alt: "ثلاثي العسل الخام IBRAHIM: برطمانات 250 غ من عسل الخرنوب والسدر والأوكاليبتوس",
      /* --- الرئيسية: الثقة --- */
      trust1_title: "عسل خام",
      trust1_text: "غير مُرشّح وغير مُسخّن.",
      trust2_title: "الطلب عبر واتساب",
      trust2_text: "نجيبكم طيلة أيام الأسبوع، من 9 صباحاً إلى 7 مساءً.",
      trust3_title: "توصيل مجاني",
      trust3_text: "إلى جميع مدن المغرب.",
      trust4_title: "الدفع عند الاستلام",
      trust4_text: "ادفعوا نقداً عند استلام طلبكم.",
      /* --- الرئيسية: المنتج --- */
      coll_eyebrow: "منتجنا",
      coll_title: "ثلاثي العسل الخام، <em>في ثلاثة برطمانات من 250 غ.</em>",
      coll_lead: "الخرنوب والسدر والأوكاليبتوس: ثلاثة أعسال خام، غير مُرشّحة وغير مُسخّنة، في طقم واحد بسعر 300 درهم.",
      coll_link: "عرض المنتج",
      /* --- الرئيسية: كيفية الطلب --- */
      process_eyebrow: "كيفية الطلب",
      process_title: "اطلبوا في <em>أربع خطوات بسيطة.</em>",
      process_lead: "من السلة إلى التوصيل، كل شيء بسيط، مع التأكيد عبر واتساب.",
      process1_title: "اختاروا الثلاثي",
      process1_text: "أضيفوا ثلاثي العسل الخام إلى سلتكم بسعر 300 درهم.",
      process2_title: "أدخلوا معلوماتكم",
      process2_text: "اذكروا اسمكم ورقم هاتفكم ومدينتكم وعنوان التوصيل.",
      process3_title: "أرسلوا عبر واتساب",
      process3_text: "يُفتح طلبكم في واتساب جاهزاً للإرسال. نؤكد معكم التوصيل.",
      process4_title: "ادفعوا عند الاستلام",
      process4_text: "التوصيل مجاني في جميع أنحاء المغرب. تدفعون نقداً عند الاستلام.",
      /* --- الرئيسية: التواصل --- */
      cta_eyebrow: "الطلب والتواصل",
      cta_title: "اطلبوا ثلاثيكم <em>عبر واتساب.</em>",
      cta_text: "سؤال أو تحتاجون مساعدة في الطلب؟ راسلونا عبر واتساب: نجيبكم طيلة أيام الأسبوع، من 9 صباحاً إلى 7 مساءً.",
      cta_note: "توصيل مجاني في جميع أنحاء المغرب · الدفع عند الاستلام",
      cta_price: "7/7",
      cta_price_small: "9:00 – 19:00",
      cta_btn: "راسلونا عبر واتساب",
      cta_img_alt: "ثلاثي العسل الخام IBRAHIM: برطمانات عسل الخرنوب والسدر والأوكاليبتوس",
      /* --- المنتجات --- */
      prod_eyebrow: "منتجنا",
      prod_title: "منتجاتنا",
      prod_lead: "ثلاثي العسل الخام: الخرنوب والسدر والأوكاليبتوس، ثلاثة أعسال غير مُرشّحة وغير مُسخّنة، في برطمانات 250 غ، بسعر 300 درهم.",
      banner_title: "سؤال عن الثلاثي؟",
      banner_text: "راسلونا عبر واتساب: نجيبكم طيلة أيام الأسبوع، من 9 صباحاً إلى 7 مساءً.",
      banner_btn: "اطرحوا سؤالاً",
      cat_gift: "طقم",
      badge_raw: "خام 100%",
      fmt_trio: "طقم 3 × 250 غ",
      p_trio_name: "ثلاثي العسل الخام",
      p_trio_notes: "الخرنوب · السدر · الأوكاليبتوس",
      p_trio_origin: "المغرب",
      p_trio_desc: "ثلاثة أعسال خام، غير مُرشّحة وغير مُسخّنة، في طقم واحد: الخرنوب (الكاروب)، السدر والأوكاليبتوس، في برطمانات 250 غ. ثلاثي كريم لاكتشاف العسل المغربي.",
      /* --- من نحن --- */
      about_eyebrow: "عن IBRAHIM",
      about_title: "أصالة الطبيعة <em>في كل قطرة.</em>",
      about_lead: "IBRAHIM Natural Honey علامة مغربية للعسل الطبيعي. نقدم لكم ثلاثي العسل الخام — الخرنوب والسدر والأوكاليبتوس — في برطمانات 250 غ، مع توصيل مجاني في جميع أنحاء المغرب والدفع عند الاستلام.",
      about_manifesto_eyebrow: "منتجنا",
      about_manifesto_title: "ثلاثي العسل الخام، <em>ثلاثة أعسال لاكتشافها.</em>",
      about_p1: "يجمع ثلاثينا ثلاثة أعسال خام، غير مُرشّحة وغير مُسخّنة: الخرنوب (الكاروب)، السدر والأوكاليبتوس، في برطمانات 250 غ.",
      about_p2: "يُعرض كل طقم بسعر 300 درهم. للطلب، أضيفوه إلى سلتكم ثم أرسلوا طلبكم عبر واتساب: نؤكد معكم التوصيل.",
      about_p3: "التوصيل مجاني في جميع مدن المغرب والدفع نقداً عند الاستلام. يجيبكم فريقنا طيلة أيام الأسبوع، من 9 صباحاً إلى 7 مساءً.",
      about_img_alt: "ثلاثي العسل الخام IBRAHIM: برطمانات عسل الخرنوب والسدر والأوكاليبتوس",
      stat1_num: "300 د.م.",
      stat1_label: "طقم الثلاثي",
      stat2_num: "3 × 250 غ",
      stat2_label: "الخرنوب · السدر · الأوكاليبتوس",
      stat3_num: "7/7",
      stat3_label: "9:00 – 19:00 في خدمتكم",
      stat4_num: "0 د.م.",
      stat4_label: "رسوم التوصيل في المغرب",
      about_values_eyebrow: "خدماتنا",
      about_values_title: "ما <em>نضمنه لكم.</em>",
      value1_title: "توصيل مجاني",
      value1_text: "إلى جميع مدن المغرب، دون حد أدنى للطلب.",
      value2_title: "الدفع عند الاستلام",
      value2_text: "تدفعون نقداً عند استلام طلبكم. دون أي دفع إلكتروني.",
      value3_title: "الطلب عبر واتساب",
      value3_text: "يُرسل طلبكم مباشرة عبر واتساب، طيلة أيام الأسبوع من 9 صباحاً إلى 7 مساءً.",
      value4_title: "في الرباط",
      value4_text: "حي التقدم، الرباط، المغرب.",
      about_cta_eyebrow: "ثلاثينا",
      about_cta_title: "اكتشفوا ثلاثي العسل الخام، <em>بـ 300 درهم.</em>",
      about_cta_text: "اطلبوا عبر واتساب وادفعوا عند الاستلام. توصيل مجاني في جميع أنحاء المغرب.",
      about_cta_btn1: "عرض المنتج",
      about_cta_btn2: "اتصلوا بنا",
      /* --- اتصل بنا --- */
      contact_eyebrow: "خدمة الزبناء",
      contact_title: "اتصل بنا",
      contact_lead: "سؤال عن ثلاثينا أو طلبكم أو التوصيل؟ راسلونا عبر واتساب أو عبر النموذج أدناه: نجيبكم طيلة أيام الأسبوع، من 9 صباحاً إلى 7 مساءً.",
      ci_wa_title: "واتساب",
      ci_wa_hint: "رد طيلة أيام الأسبوع، من 9 صباحاً إلى 7 مساءً",
      ci_phone_title: "الهاتف",
      ci_phone_hint: "اتصلوا طيلة أيام الأسبوع، من 9 صباحاً إلى 7 مساءً",
      ci_address_title: "العنوان",
      ci_address_hint: "توصيل مجاني في جميع أنحاء المغرب",
      ci_hours_title: "ساعات العمل",
      ci_hours_hint: "مفتوح كل أيام الأسبوع بما فيها نهاية الأسبوع",
      contact_aside_note: "للطلب، أضيفوا الثلاثي إلى سلتكم: ستُتمون طلبكم عبر الموقع ويُرسل مباشرة إلى واتساب.",
      form_title: "أرسلوا لنا رسالة",
      form_intro: "املأوا هذا النموذج: ستُفتح رسالتكم مباشرة في واتساب، جاهزة للإرسال.",
      form_name: "الاسم الكامل",
      form_phone: "الهاتف",
      form_email: "البريد الإلكتروني (اختياري)",
      form_subject: "الموضوع",
      form_message: "رسالتكم",
      ph_name: "اسمكم الشخصي والعائلي",
      ph_phone: "+212 6 12 34 56 78",
      ph_email: "you@example.com",
      ph_message: "كيف يمكننا مساعدتكم؟",
      subj_order: "سؤال عن طلب",
      subj_product: "استشارة حول المنتج",
      subj_delivery: "التوصيل والدفع",
      subj_other: "طلب آخر",
      contact_submit: "أرسلوا عبر واتساب",
      contact_privacy: "تبقى معلوماتكم سرية ولا تُستعمل إلا للرد عليكم.",
      contact_success: "رسالتكم جاهزة! يُفتح واتساب في نافذة جديدة.",
      contact_success_link: "اضغطوا هنا إن لم يحدث ذلك.",
      faq_eyebrow: "أسئلة شائعة",
      faq_title: "هل لديكم <em>سؤال؟</em>",
      faq1_q: "كيف أطلب؟",
      faq1_a: "أضيفوا ثلاثي العسل الخام إلى سلتكم، أدخلوا معلوماتكم ثم أرسلوا طلبكم عبر واتساب. نؤكد لكم التوصيل عبر واتساب، طيلة أيام الأسبوع من 9 صباحاً إلى 7 مساءً.",
      faq2_q: "هل التوصيل مجاني؟",
      faq2_a: "نعم: التوصيل مجاني إلى جميع مدن المغرب، دون حد أدنى للطلب.",
      faq3_q: "كيف أدفع ثمن طلبي؟",
      faq3_a: "الدفع نقداً فقط عند الاستلام. لا نطلب أي دفع إلكتروني.",
      faq4_q: "كيف أحفظ العسل؟",
      faq4_a: "احفظوا البرطمانات بعيداً عن الضوء والحرارة، بين 15 و25 درجة مئوية، مع إغلاق الغطاء جيداً. العسل الذي يتبلور يبقى طبيعياً تماماً وصالحاً للأكل: حمام مائي دافئ خفيف (أقل من 40 درجة) يكفي لإعادته سائلاً.",
      /* --- الأخطاء --- */
      err_name: "المرجو إدخال اسمكم الكامل (حرفان على الأقل).",
      err_firstname: "المرجو إدخال اسمكم الشخصي (حرفان على الأقل).",
      err_lastname: "المرجو إدخال اسمكم العائلي (حرفان على الأقل).",
      err_phone: "المرجو إدخال رقم هاتف مغربي صحيح (مثال: 06 12 34 56 78).",
      err_city: "المرجو اختيار مدينتكم أو إقليمكم أو عمالتكم من اللائحة.",
      err_address: "المرجو إدخال عنوان كامل (الشارع، الرقم، الحي).",
      err_email: "يبدو أن البريد الإلكتروني غير صحيح.",
      err_message: "يجب أن تحتوي رسالتكم على 10 أحرف على الأقل.",
      /* --- السلة --- */
      cart_eyebrow: "اختياراتكم",
      cart_title: "سلة التسوق",
      cart_lead: "تحققوا من الثلاثي، عدّلوا الكمية، وأتموا طلبكم في ثوانٍ عبر واتساب.",
      cart_empty_title: "سلتكم فارغة حالياً",
      cart_empty_text: "اكتشفوا ثلاثي العسل الخام: الخرنوب والسدر والأوكاليبتوس، في برطمانات 250 غ.",
      cart_empty_btn: "اكتشف الثلاثي",
      cart_continue: "مواصلة التسوق",
      cart_clear: "إفراغ السلة",
      cart_remove: "إزالة",
      summary_title: "ملخص الطلب",
      summary_subtotal: "المجموع الفرعي",
      summary_shipping: "التوصيل",
      shipping_free: "مجاني",
      summary_total: "المجموع",
      cart_checkout: "إتمام الطلب",
      cart_perk1: "الدفع عند الاستلام",
      cart_perk2: "توصيل مجاني في جميع أنحاء المغرب",
      cart_perk3: "تأكيد عبر واتساب، طيلة أيام الأسبوع من 9 صباحاً إلى 7 مساءً",
      /* --- إتمام الطلب --- */
      co_eyebrow: "الخطوة الأخيرة",
      co_title: "إتمام طلبي",
      co_lead: "أكملوا معلوماتكم: سيُرسل طلبكم عبر واتساب للتأكيد. يتم الدفع نقداً عند الاستلام، دون أي دفع إلكتروني.",
      co_step1: "معلوماتكم",
      co_step1_sub: "حتى نتمكن من التوصيل إليكم والتواصل معكم بسهولة.",
      co_step2: "طريقة الدفع",
      co_step2_sub: "يتم الدفع نقداً عند الاستلام.",
      form_firstname: "الاسم الشخصي",
      form_lastname: "الاسم العائلي",
      ph_firstname: "مثال: يوسف",
      ph_lastname: "مثال: العمراني",
      form_city: "المدينة / الإقليم / العمالة",
      city_choose: "اختاروا من اللائحة…",
      form_address: "عنوان التوصيل",
      ph_address: "رقم الشارع، الحي، العمارة، الطابق…",
      form_note: "ملاحظة (اختياري)",
      ph_note: "تعليمات التوصيل، رسالة للفريق…",
      pay_cod: "الدفع عند الاستلام",
      pay_cod_desc: "تدفعون نقداً لعامل التوصيل عند استلام طلبكم.",
      co_summary: "طلبكم",
      co_submit: "أرسلوا طلبي عبر واتساب",
      co_secure: "ستتوصلون بتأكيد من فريقنا عبر واتساب.",
      co_conf_title: "شكراً، طلبكم جاهز!",
      co_conf_text: "يُفتح واتساب في نافذة جديدة مع ملخص طلبكم. كل ما عليكم فعله هو إرساله لنؤكده لكم.",
      co_conf_hint: "إذا لم يُفتح واتساب، استعملوا الزر أدناه.",
      co_ref_label: "المرجع",
      co_conf_products: "تفاصيل الطلب",
      co_conf_customer: "التوصيل",
      co_conf_payment: "الدفع",
      co_conf_wa: "إعادة فتح واتساب",
      co_conf_shop: "مواصلة التسوق",
      co_conf_home: "العودة إلى الرئيسية",
      /* --- الإشعارات --- */
      toast_added_title: "أُضيف إلى السلة",
      toast_added_link: "عرض السلة",
      toast_removed_title: "أُزيل المنتج من السلة",
      toast_cleared_title: "أُفرغت السلة",
      toast_cleared_text: "إلى اللقاء قريباً في IBRAHIM."
    }
  };

  /* ------------------------------------------------------------------------
     5. ÉTAT & UTILITAIRES
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  let currentLang = DEFAULT_LANG;
  let currentTheme = 'light';
  let currentPage = '';
  let modalState = { id: null, variantKey: null, qty: 1, imgIndex: 0 };
  let modalEl = null;
  let lastOrder = null;
  let checkoutView = 'empty';
  let checkoutDraft = { firstname: '', lastname: '', phone: '', city: '', address: '', note: '', payment: 'cod' };
  let checkoutErrors = {};
  let contactErrors = {};
  let revealObserver = null;

  function t(key) {
    const dict = I18N[currentLang] || I18N[DEFAULT_LANG];
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    const fallback = I18N[DEFAULT_LANG];
    return fallback && Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : key;
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* stockage indisponible */ }
  }

  function formatPrice(n) {
    const num = Math.round(Number(n) || 0);
    const formatted = String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return formatted + ' ' + t('currency');
  }

  function findProduct(id) {
    for (let i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }

  function findVariant(product, key) {
    if (!product) return null;
    return product.variants.find(function (v) { return v.key === key; }) || product.variants[0];
  }

  function findCity(value) {
    const parts = String(value || '').split('.');
    if (parts.length !== 2) return null;
    const region = MA_REGIONS[Number(parts[0])];
    const province = region && region.provinces[Number(parts[1])];
    if (!region || !province) return null;
    return { region: region, province: province, value: String(value) };
  }

  function cityLabel(value, lang) {
    const loc = findCity(value);
    if (!loc) return '';
    const l = lang || currentLang;
    const sep = l === 'ar' ? '، ' : ', ';
    return (loc.province[l] || loc.province.fr) + sep + (loc.region[l] || loc.region.fr);
  }

  function minPrice(product) {
    return Math.min.apply(null, product.variants.map(function (v) { return v.price; }));
  }

  function variantLabel(variant) {
    return t(variant.labelKey);
  }

  function waLink(text) {
    return 'https://wa.me/' + CONFIG.whatsappNumber + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const locale = LOCALES[currentLang] || 'fr-FR';
    try {
      return d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' +
        d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return d.toLocaleString();
    }
  }

  function formatDateTimeFr(iso) {
    const d = new Date(iso);
    const pad = function (n) { return String(n).padStart(2, '0'); };
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' à ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ------------------------------------------------------------------------
     6. PANIER (localStorage)
     ------------------------------------------------------------------------ */
  function getCart() {
    try {
      const raw = JSON.parse(storageGet(CART_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      const out = [];
      raw.forEach(function (it) {
        if (!it) return;
        const p = findProduct(it.id);
        if (!p) return;
        const v = p.variants.find(function (x) { return x.key === it.variantKey; });
        const qty = Math.floor(Number(it.qty));
        if (!v || !isFinite(qty) || qty < 1) return;
        out.push({ id: p.id, variantKey: v.key, qty: Math.min(CONFIG.maxQty, qty) });
      });
      return out;
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    storageSet(CART_KEY, JSON.stringify(cart));
    updateCartBadge(true);
  }

  function cartDetails() {
    const items = getCart().map(function (it) {
      const product = findProduct(it.id);
      const variant = product.variants.find(function (v) { return v.key === it.variantKey; });
      return {
        key: it.id + '::' + it.variantKey,
        id: it.id,
        variantKey: it.variantKey,
        qty: it.qty,
        product: product,
        variant: variant,
        lineTotal: variant.price * it.qty
      };
    });
    const subtotal = items.reduce(function (s, it) { return s + it.lineTotal; }, 0);
    const count = items.reduce(function (s, it) { return s + it.qty; }, 0);
    // Livraison gratuite dans toutes les villes du Maroc, sans minimum de commande.
    return { items: items, subtotal: subtotal, count: count, shipping: 0, total: subtotal, freeShipping: true };
  }

  function updateCartBadge(bump) {
    const count = getCart().reduce(function (s, it) { return s + it.qty; }, 0);
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = count > 99 ? '99+' : String(count);
      el.hidden = count === 0;
      if (bump) {
        el.classList.remove('is-bump');
        void el.offsetWidth;
        el.classList.add('is-bump');
      }
    });
  }

  function addToCart(id, variantKey, qty) {
    const p = findProduct(id);
    if (!p) return;
    const v = findVariant(p, variantKey);
    const addQty = Math.max(1, Math.floor(Number(qty) || 1));
    const cart = getCart();
    const existing = cart.find(function (it) { return it.id === id && it.variantKey === v.key; });
    if (existing) existing.qty = Math.min(CONFIG.maxQty, existing.qty + addQty);
    else cart.push({ id: id, variantKey: v.key, qty: Math.min(CONFIG.maxQty, addQty) });
    saveCart(cart);
    showToast({
      title: t('toast_added_title'),
      text: t('p_' + id + '_name') + ' — ' + variantLabel(v) + ' × ' + addQty,
      linkHref: 'panier.html',
      linkLabel: t('toast_added_link'),
      icon: 'bag'
    });
    if (currentPage === 'cart') renderCartPage();
    if (currentPage === 'checkout') renderCheckout();
  }

  function changeCartQty(key, delta) {
    const cart = getCart();
    const item = cart.find(function (it) { return it.id + '::' + it.variantKey === key; });
    if (!item) return;
    item.qty = Math.min(CONFIG.maxQty, Math.max(1, item.qty + delta));
    saveCart(cart);
    if (currentPage === 'cart') renderCartPage();
  }

  function removeCartItem(key) {
    const cart = getCart().filter(function (it) { return it.id + '::' + it.variantKey !== key; });
    saveCart(cart);
    showToast({ title: t('toast_removed_title'), icon: 'trash' });
    if (currentPage === 'cart') renderCartPage();
  }

  function clearCart() {
    saveCart([]);
    showToast({ title: t('toast_cleared_title'), text: t('toast_cleared_text'), icon: 'trash' });
    if (currentPage === 'cart') renderCartPage();
  }

  /* ------------------------------------------------------------------------
     7. NOTIFICATIONS (toasts)
     ------------------------------------------------------------------------ */
  function ensureToastRegion() {
    let region = document.querySelector('.toast-region');
    if (!region) {
      region = document.createElement('div');
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    return region;
  }

  function showToast(opts) {
    const region = ensureToastRegion();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      '<span class="toast__icon">' + icon(opts.icon || 'check') + '</span>' +
      '<div class="toast__content"><strong>' + esc(opts.title) + '</strong>' +
      (opts.text ? '<span>' + esc(opts.text) + '</span>' : '') + '</div>' +
      (opts.linkHref ? '<a class="toast__link" href="' + esc(opts.linkHref) + '">' + esc(opts.linkLabel || '') + '</a>' : '') +
      '<button type="button" class="toast__close" aria-label="' + esc(t('close')) + '">' + icon('close') + '</button>';
    function dismiss() {
      if (!toast.isConnected) return;
      toast.classList.add('is-leaving');
      setTimeout(function () { toast.remove(); }, 320);
    }
    toast.querySelector('.toast__close').addEventListener('click', dismiss);
    region.appendChild(toast);
    while (region.children.length > 3) region.firstElementChild.remove();
    setTimeout(dismiss, 4200);
  }

  /* ------------------------------------------------------------------------
     8. EN-TÊTE, MENU MOBILE & PIED DE PAGE (injectés sur chaque page)
     ------------------------------------------------------------------------ */
  function navItems() {
    return [
      { page: 'home', href: 'index.html', key: 'nav_home' },
      { page: 'products', href: 'produits.html', key: 'nav_products' },
      { page: 'about', href: 'apropos.html', key: 'nav_about' },
      { page: 'contact', href: 'contact.html', key: 'nav_contact' }
    ];
  }

  function langSwitchHTML(extraClass) {
    const buttons = LANGS.map(function (code) {
      const active = code === currentLang;
      const title = code === 'ar' ? 'العربية' : code === 'en' ? 'English' : 'Français';
      return '<button type="button" class="lang-btn' + (active ? ' is-active' : '') + '" data-lang="' + code + '" lang="' + code + '" aria-pressed="' + active + '" title="' + title + '">' + code.toUpperCase() + '</button>';
    }).join('');
    return '<div class="lang-switch' + (extraClass ? ' ' + extraClass : '') + '" role="group" aria-label="' + esc(t('lang_group_aria')) + '">' + buttons + '</div>';
  }

  function themeToggleHTML() {
    const dark = currentTheme === 'dark';
    const label = dark ? t('theme_to_light') : t('theme_to_dark');
    return '<button type="button" class="theme-toggle" data-theme-toggle aria-label="' + esc(label) + '" title="' + esc(label) + '" aria-pressed="' + (dark ? 'true' : 'false') + '">' + icon(dark ? 'sun' : 'moon') + '</button>';
  }

  function renderChrome() {
    const headerRoot = document.querySelector('[data-site-header]');
    const footerRoot = document.querySelector('[data-site-footer]');
    const page = currentPage;

    if (headerRoot) {
      const desktopLinks = navItems().map(function (it) {
        const active = page === it.page;
        return '<a class="site-nav__link' + (active ? ' is-active' : '') + '" href="' + it.href + '"' + (active ? ' aria-current="page"' : '') + '>' + esc(t(it.key)) + '</a>';
      }).join('');
      const mobileLinks = navItems().map(function (it) {
        const active = page === it.page;
        return '<a class="mobile-nav__link' + (active ? ' is-active' : '') + '" href="' + it.href + '"' + (active ? ' aria-current="page"' : '') + '>' + esc(t(it.key)) + '</a>';
      }).join('');

      headerRoot.innerHTML =
        '<section class="topbar" aria-label="' + esc(t('topbar_aria')) + '"><div class="container topbar__inner"><span class="topbar__dot" aria-hidden="true"></span><p>' + esc(t('topbar')) + '</p><span class="topbar__dot" aria-hidden="true"></span></div></section>' +
        '<header class="site-header' + (window.scrollY > 8 ? ' is-scrolled' : '') + '" id="site-header">' +
          '<div class="container site-header__inner">' +
            '<a class="brand" href="index.html" aria-label="' + esc(t('brand_home_aria')) + '"><img class="brand__logo" src="images/logo.svg" data-logo data-logo-light="images/logo.svg" data-logo-dark="images/logo-light.svg" alt="IBRAHIM Natural Honey" width="200" height="54"></a>' +
            '<nav class="site-nav" aria-label="' + esc(t('nav_aria')) + '">' + desktopLinks + '</nav>' +
            '<div class="site-header__actions">' +
              langSwitchHTML('') +
              themeToggleHTML() +
              '<a class="header-cart" href="panier.html" aria-label="' + esc(t('cart_aria')) + '">' + icon('bag') + '<span class="cart-badge" data-cart-count hidden>0</span></a>' +
              '<button type="button" class="menu-toggle" data-menu-toggle aria-label="' + esc(t('menu_open')) + '" aria-expanded="false" aria-controls="mobile-menu">' + icon('menu') + '</button>' +
            '</div>' +
          '</div>' +
        '</header>' +
        '<div class="mobile-menu" id="mobile-menu" aria-hidden="true">' +
          '<div class="mobile-menu__overlay" data-menu-close></div>' +
          '<div class="mobile-menu__panel" role="dialog" aria-modal="true" aria-label="' + esc(t('nav_aria')) + '">' +
            '<div class="mobile-menu__head">' +
              '<a class="brand" href="index.html" aria-label="' + esc(t('brand_home_aria')) + '"><img class="brand__logo" src="images/logo.svg" data-logo data-logo-light="images/logo.svg" data-logo-dark="images/logo-light.svg" alt="IBRAHIM Natural Honey" width="170" height="46"></a>' +
              '<button type="button" class="icon-btn" data-menu-close aria-label="' + esc(t('menu_close')) + '">' + icon('close') + '</button>' +
            '</div>' +
            '<nav class="mobile-nav" aria-label="' + esc(t('mobile_nav_aria')) + '">' + mobileLinks +
              '<a class="mobile-nav__link' + (page === 'cart' ? ' is-active' : '') + '" href="panier.html">' + esc(t('nav_cart')) + '</a>' +
            '</nav>' +
            '<div class="mobile-menu__extra">' +
              '<span class="mobile-menu__label">' + esc(t('lang_group_aria')) + '</span>' +
              langSwitchHTML('lang-switch--wide') +
              '<a class="btn btn--wa btn--full" href="' + waLink('') + '" target="_blank" rel="noopener">' + icon('whatsapp') + ' ' + esc(t('wa_cta')) + '</a>' +
              '<p class="mobile-menu__tagline">' + esc(t('brand_tagline')) + '</p>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    if (footerRoot) {
      const honeyIds = ['trio'];
      const honeyLinks = honeyIds.map(function (id) {
        return '<li><a href="produits.html?produit=' + id + '">' + esc(t('p_' + id + '_name')) + '</a></li>';
      }).join('');

      footerRoot.innerHTML =
        '<footer class="site-footer">' +
          '<div class="container site-footer__grid">' +
            '<div class="site-footer__brand">' +
              '<img class="footer-logo" src="images/logo-light.svg" alt="IBRAHIM Natural Honey" width="229" height="62" loading="lazy">' +
              '<p>' + esc(t('footer_desc')) + '</p>' +
              '<div class="socials">' +
                '<a href="' + waLink('') + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + icon('whatsapp') + '</a>' +
              '</div>' +
            '</div>' +
            '<div class="site-footer__col">' +
              '<h3>' + esc(t('footer_nav_title')) + '</h3>' +
              '<ul>' +
                '<li><a href="index.html">' + esc(t('nav_home')) + '</a></li>' +
                '<li><a href="produits.html">' + esc(t('nav_products')) + '</a></li>' +
                '<li><a href="apropos.html">' + esc(t('nav_about')) + '</a></li>' +
                '<li><a href="contact.html">' + esc(t('nav_contact')) + '</a></li>' +
                '<li><a href="panier.html">' + esc(t('nav_cart')) + '</a></li>' +
              '</ul>' +
            '</div>' +
            '<div class="site-footer__col">' +
              '<h3>' + esc(t('footer_honey_title')) + '</h3>' +
              '<ul>' + honeyLinks + '</ul>' +
            '</div>' +
            '<div class="site-footer__col footer-contact">' +
              '<h3>' + esc(t('footer_contact_title')) + '</h3>' +
              '<ul>' +
                '<li>' + icon('pin') + '<span>' + esc(t('footer_address')) + '</span></li>' +
                '<li>' + icon('phone') + '<a href="' + esc(CONFIG.phoneHref) + '">' + esc(CONFIG.phoneDisplay) + '</a></li>' +
                '<li>' + icon('clock') + '<span>' + esc(t('footer_hours')) + '</span></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="container site-footer__bottom">' +
            '<span>' + esc(t('footer_rights')) + '</span>' +
            '<span>' + esc(t('footer_made')) + '</span>' +
          '</div>' +
          '<a class="wa-fab" href="' + waLink('') + '" target="_blank" rel="noopener" aria-label="' + esc(t('wa_generic')) + '">' + icon('whatsapp') + '</a>' +
        '</footer>';
    }
  }

  /* ------------------------------------------------------------------------
     9. TRADUCTION DE LA PAGE & CHANGEMENT DE LANGUE
     ------------------------------------------------------------------------ */
  function applyConfig() {
    document.querySelectorAll('[data-wa-link]').forEach(function (a) {
      a.href = waLink(a.dataset.waMessage || '');
    });
    document.querySelectorAll('[data-config]').forEach(function (el) {
      const key = el.dataset.config;
      if (key === 'phone') el.textContent = CONFIG.phoneDisplay;
    });
    document.querySelectorAll('[data-config-href]').forEach(function (a) {
      const key = a.dataset.configHref;
      if (key === 'phone') a.href = CONFIG.phoneHref;
    });
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      el.setAttribute('alt', t(el.dataset.i18nAlt));
    });
    if (document.body && document.body.dataset.titleKey) {
      document.title = t(document.body.dataset.titleKey);
    }
    if (document.body && document.body.dataset.descKey) {
      const desc = t(document.body.dataset.descKey);
      if (desc) {
        document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(function (m) {
          m.setAttribute('content', desc);
        });
      }
    }
  }

  function refreshPage() {
    switch (currentPage) {
      case 'home':
        renderFeatured();
        break;
      case 'products':
        renderCatalog();
        break;
      case 'cart':
        renderCartPage();
        break;
      case 'checkout':
        renderCheckout();
        break;
      case 'contact':
        refreshContactErrors();
        break;
      default:
        break;
    }
    if (modalState.id && modalEl && (modalEl.open || modalEl.hasAttribute('open'))) {
      renderModal(false);
    }
  }

  function getInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('lang');
      if (q && LANGS.indexOf(q) !== -1) {
        storageSet(LANG_KEY, q);
        return q;
      }
    } catch (e) { /* URLSearchParams indisponible */ }
    const saved = storageGet(LANG_KEY);
    return LANGS.indexOf(saved) !== -1 ? saved : DEFAULT_LANG;
  }

  function setLang(lang) {
    if (LANGS.indexOf(lang) === -1) lang = DEFAULT_LANG;
    closeMenu(false);
    currentLang = lang;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    storageSet(LANG_KEY, lang);
    renderChrome();
    applyTheme(currentTheme, false);
    applyConfig();
    applyTranslations();
    refreshPage();
    updateCartBadge(false);
  }

  /* ------------------------------------------------------------------------
     9 bis. THÈME (jour / nuit)
     ------------------------------------------------------------------------ */
  function getInitialTheme() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('theme');
      if (q === 'light' || q === 'dark') {
        storageSet(THEME_KEY, q);
        return q;
      }
    } catch (e) { /* URLSearchParams indisponible */ }
    const saved = storageGet(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function syncThemeUI() {
    const dark = currentTheme === 'dark';
    const label = dark ? t('theme_to_light') : t('theme_to_dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.innerHTML = icon(dark ? 'sun' : 'moon');
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    });
    document.querySelectorAll('img[data-logo]').forEach(function (img) {
      const next = dark ? img.dataset.logoDark : img.dataset.logoLight;
      if (next && img.getAttribute('src') !== next) img.setAttribute('src', next);
    });
  }

  function applyTheme(theme, persist) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', currentTheme);
    root.style.colorScheme = currentTheme;
    if (persist) storageSet(THEME_KEY, currentTheme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', currentTheme === 'dark' ? '#120c08' : '#1e1009');
    syncThemeUI();
  }

  function toggleTheme() {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
  }

  /* ------------------------------------------------------------------------
     10. MENU MOBILE & DÉFILEMENT
     ------------------------------------------------------------------------ */
  function openMenu() {
    const menu = document.getElementById('mobile-menu');
    if (!menu) return;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
    const toggle = document.querySelector('[data-menu-toggle]');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    const closeBtn = menu.querySelector('.icon-btn');
    if (closeBtn) setTimeout(function () { closeBtn.focus(); }, 80);
  }

  function closeMenu(restoreFocus) {
    const menu = document.getElementById('mobile-menu');
    if (!menu || !menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
    const toggle = document.querySelector('[data-menu-toggle]');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus !== false) toggle.focus();
    }
  }

  function handleScroll() {
    const header = document.getElementById('site-header');
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  /* ------------------------------------------------------------------------
     11. ANIMATIONS À L'APPARITION
     ------------------------------------------------------------------------ */
  function initReveals(scope) {
    const els = (scope || document).querySelectorAll('[data-reveal]:not(.is-visible)');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    }
    els.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------------------
     12. CARTES PRODUIT, COLLECTION & CATALOGUE
     ------------------------------------------------------------------------ */
  function productCardHTML(p, delay) {
    const name = t('p_' + p.id + '_name');
    const notes = t('p_' + p.id + '_notes');
    const origin = t('p_' + p.id + '_origin');
    const first = p.variants[0];
    const badge = p.badge ? '<span class="product-card__badge"><span class="badge">' + esc(t(p.badge)) + '</span></span>' : '';
    const pills = p.variants.map(function (v) {
      return '<button type="button" class="pill" data-quick-view data-product-id="' + p.id + '" data-format="' + v.key + '">' + esc(variantLabel(v)) + '</button>';
    }).join('');
    return '<article class="product-card" data-reveal style="--reveal-delay:' + (delay || 0) + 'ms">' +
      '<button type="button" class="product-card__media" data-quick-view data-product-id="' + p.id + '" aria-label="' + esc(name + ' — ' + t('quick_view')) + '">' +
        '<img src="' + p.img + '" alt="' + esc(name) + '" width="' + (p.w || 900) + '" height="' + (p.h || 1125) + '" loading="lazy">' +
        badge +
        '<span class="product-card__quick" aria-hidden="true">' + icon('eye') + '</span>' +
      '</button>' +
      '<div class="product-card__body">' +
        '<div class="product-card__meta"><span>' + esc(t('cat_' + p.cat)) + '</span></div>' +
        '<h2 class="product-card__title"><button type="button" class="linklike" data-quick-view data-product-id="' + p.id + '">' + esc(name) + '</button></h2>' +
        '<p class="product-card__notes">' + esc(notes) + '</p>' +
        '<p class="product-card__origin">' + icon('pin') + ' ' + esc(origin) + '</p>' +
        '<div class="pills">' + pills + '</div>' +
        '<div class="product-card__foot">' +
          '<div class="product-card__price"><strong>' + formatPrice(minPrice(p)) + '</strong></div>' +
          '<button type="button" class="product-card__add" data-add-to-cart data-product-id="' + p.id + '" data-variant-key="' + first.key + '">' + icon('plus') + ' ' + esc(t('add')) + '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderFeatured() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return;
    const list = PRODUCTS.filter(function (p) { return p.featured; });
    grid.innerHTML = list.map(function (p, i) { return productCardHTML(p, i * 80); }).join('');
    initReveals(grid);
  }

  function renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    grid.innerHTML = PRODUCTS.map(function (p, i) { return productCardHTML(p, i * 60); }).join('');
    initReveals(grid);
  }

  function initProductsPage() {
    let pid = null;
    try {
      pid = new URLSearchParams(window.location.search).get('produit');
    } catch (e) { /* URLSearchParams indisponible */ }
    renderCatalog();
    if (pid && findProduct(pid)) openProductModal(pid);
  }

  /* ------------------------------------------------------------------------
     13. MODALE PRODUIT (aperçu rapide)
     ------------------------------------------------------------------------ */
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('dialog');
    modalEl.id = 'product-modal';
    modalEl.className = 'modal';
    modalEl.setAttribute('aria-labelledby', 'modal-title');
    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) closeModal();
    });
    modalEl.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
    });
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function renderModal(animate) {
    const dlg = ensureModal();
    const p = findProduct(modalState.id);
    if (!p) return;
    const v = findVariant(p, modalState.variantKey);
    const qty = modalState.qty;
    const name = t('p_' + p.id + '_name');
    const badge = p.badge ? '<span class="badge">' + esc(t(p.badge)) + '</span>' : '';
    const formats = p.variants.map(function (vv) {
      const active = vv.key === v.key;
      return '<button type="button" class="pill' + (active ? ' is-active' : '') + '" aria-pressed="' + active + '" data-modal-format="' + vv.key + '">' +
        esc(variantLabel(vv)) + ' — ' + formatPrice(vv.price) + '</button>';
    }).join('');
    const gallery = (p.gallery && p.gallery.length > 1) ? p.gallery : null;
    const imgIdx = gallery ? Math.max(0, Math.min(modalState.imgIndex || 0, gallery.length - 1)) : 0;
    const mainImg = gallery ? gallery[imgIdx] : p.img;
    const thumbs = gallery ? '<div class="modal__thumbs" role="group" aria-label="' + esc(t('gallery_aria')) + '">' +
      gallery.map(function (g, i) {
        const activeImg = i === imgIdx;
        return '<button type="button" class="modal__thumb' + (activeImg ? ' is-active' : '') + '" data-modal-img="' + i + '" aria-pressed="' + activeImg + '" aria-label="' + esc(name + ' — ' + (i + 1) + ' / ' + gallery.length) + '">' +
          '<img src="' + g + '" alt="" width="64" height="64" loading="lazy"></button>';
      }).join('') + '</div>' : '';

    dlg.innerHTML =
      '<div class="modal__card' + (animate ? '' : ' no-anim') + '">' +
        '<div class="modal__media">' + badge + '<img class="modal__main-img" src="' + mainImg + '" alt="' + esc(name) + '" width="' + (p.w || 900) + '" height="' + (p.h || 1125) + '">' + thumbs + '</div>' +
        '<div class="modal__body">' +
          '<button type="button" class="modal__close" data-modal-close aria-label="' + esc(t('close')) + '">' + icon('close') + '</button>' +
          '<div class="modal__eyebrow">' +
            '<span>' + esc(t('cat_' + p.cat)) + '</span><span aria-hidden="true">•</span><span>' + esc(t('p_' + p.id + '_origin')) + '</span>' +
          '</div>' +
          '<h2 class="modal__title" id="modal-title">' + esc(name) + '</h2>' +
          '<p class="modal__desc">' + esc(t('p_' + p.id + '_desc')) + '</p>' +
          '<div class="modal__info">' +
            '<div class="modal__info-item"><span>' + esc(t('info_notes')) + '</span><strong>' + esc(t('p_' + p.id + '_notes')) + '</strong></div>' +
            '<div class="modal__info-item"><span>' + esc(t('info_origin')) + '</span><strong>' + esc(t('p_' + p.id + '_origin')) + '</strong></div>' +
            '<div class="modal__info-item modal__info-item--wide"><span>' + esc(t('info_keep')) + '</span><strong>' + esc(t('info_keep_text')) + '</strong></div>' +
          '</div>' +
          '<div>' +
            '<p class="modal__label">' + esc(t('label_format')) + '</p>' +
            '<div class="pills" role="group" aria-label="' + esc(t('label_format')) + '">' + formats + '</div>' +
          '</div>' +
          '<div class="modal__buy">' +
            '<div>' +
              '<p class="modal__label">' + esc(t('label_qty')) + '</p>' +
              '<div class="qty" role="group" aria-label="' + esc(t('label_qty')) + '">' +
                '<button type="button" class="qty__btn" data-modal-dec aria-label="' + esc(t('qty_dec')) + '"' + (qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button>' +
                '<span class="qty__value" aria-live="polite">' + qty + '</span>' +
                '<button type="button" class="qty__btn" data-modal-inc aria-label="' + esc(t('qty_inc')) + '"' + (qty >= CONFIG.maxQty ? ' disabled' : '') + '>' + icon('plus') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="modal__total"><span>' + esc(t('label_total')) + '</span><strong>' + formatPrice(v.price * qty) + '</strong></div>' +
          '</div>' +
          '<button type="button" class="btn btn--dark btn--lg modal__add" data-modal-add>' + icon('bag') + ' ' + esc(t('add_to_cart')) + '</button>' +
        '</div>' +
      '</div>';
  }

  function focusInModal(selector) {
    if (!modalEl) return;
    const el = modalEl.querySelector(selector);
    if (el && !el.disabled) el.focus();
  }

  function openProductModal(id, variantKey) {
    const p = findProduct(id);
    if (!p) return;
    const v = findVariant(p, variantKey);
    modalState = { id: p.id, variantKey: v.key, qty: 1, imgIndex: 0 };
    const dlg = ensureModal();
    renderModal(true);
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    document.body.classList.add('modal-open');
    const closeBtn = dlg.querySelector('.modal__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modalEl) return;
    if (typeof modalEl.close === 'function' && modalEl.open) {
      modalEl.close();
    } else {
      modalEl.removeAttribute('open');
      document.body.classList.remove('modal-open');
    }
  }

  /* ------------------------------------------------------------------------
     14. PAGE PANIER
     ------------------------------------------------------------------------ */
  function renderCartPage() {
    const content = document.getElementById('cart-content');
    if (!content) return;
    const d = cartDetails();

    if (!d.items.length) {
      content.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state__icon">' + icon('bag') + '</div>' +
          '<h2>' + esc(t('cart_empty_title')) + '</h2>' +
          '<p>' + esc(t('cart_empty_text')) + '</p>' +
          '<a class="btn btn--dark btn--lg" href="produits.html">' + esc(t('cart_empty_btn')) + ' <span class="icon-arrow" aria-hidden="true">' + icon('arrow') + '</span></a>' +
        '</div>';
      return;
    }

    const itemsHTML = d.items.map(function (it) {
      const name = t('p_' + it.id + '_name');
      return '<li class="cart-item" data-key="' + it.key + '">' +
        '<div class="cart-item__media"><img src="' + it.product.img + '" alt="' + esc(name) + '" width="900" height="1125" loading="lazy"></div>' +
        '<div class="cart-item__info">' +
          '<h2 class="cart-item__title"><button type="button" class="linklike" data-quick-view data-product-id="' + it.id + '" data-format="' + it.variantKey + '">' + esc(name) + '</button></h2>' +
          '<p class="cart-item__meta">' + esc(variantLabel(it.variant)) + '</p>' +
          '<p class="cart-item__unit">' + formatPrice(it.variant.price) + ' / ' + esc(t('unit')) + '</p>' +
        '</div>' +
        '<div class="cart-item__controls">' +
          '<span class="cart-item__total">' + formatPrice(it.lineTotal) + '</span>' +
          '<div class="qty" role="group" aria-label="' + esc(t('label_qty')) + '">' +
            '<button type="button" class="qty__btn" data-cart-dec="' + it.key + '" aria-label="' + esc(t('qty_dec')) + '"' + (it.qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button>' +
            '<span class="qty__value" aria-live="polite">' + it.qty + '</span>' +
            '<button type="button" class="qty__btn" data-cart-inc="' + it.key + '" aria-label="' + esc(t('qty_inc')) + '"' + (it.qty >= CONFIG.maxQty ? ' disabled' : '') + '>' + icon('plus') + '</button>' +
          '</div>' +
          '<button type="button" class="cart-item__remove" data-cart-remove="' + it.key + '">' + icon('trash') + ' ' + esc(t('cart_remove')) + '</button>' +
        '</div>' +
      '</li>';
    }).join('');

    const shipRow = '<strong>' + esc(t('shipping_free')) + '</strong>';

    content.innerHTML =
      '<div class="cart-layout">' +
        '<div class="cart-main">' +
          '<ul class="cart-list">' + itemsHTML + '</ul>' +
          '<div class="cart-actions-bar">' +
            '<a class="link-arrow" href="produits.html">' + esc(t('cart_continue')) + ' <span class="icon-arrow" aria-hidden="true">' + icon('arrow') + '</span></a>' +
            '<button type="button" class="cart-clear" data-cart-clear>' + esc(t('cart_clear')) + '</button>' +
          '</div>' +
        '</div>' +
        '<section class="summary-card" aria-label="' + esc(t('summary_title')) + '">' +
          '<h2 class="summary-card__title">' + esc(t('summary_title')) + '</h2>' +
          '<div class="summary-rows">' +
            '<div class="summary-row"><span>' + esc(t('summary_subtotal')) + '</span><strong>' + formatPrice(d.subtotal) + '</strong></div>' +
            '<div class="summary-row summary-row--free"><span>' + esc(t('summary_shipping')) + '</span>' + shipRow + '</div>' +
            '<div class="summary-row summary-row--total"><span>' + esc(t('summary_total')) + '</span><strong>' + formatPrice(d.total) + '</strong></div>' +
          '</div>' +
          '<a class="btn btn--gold btn--lg btn--full" href="commande.html">' + esc(t('cart_checkout')) + ' <span class="icon-arrow" aria-hidden="true">' + icon('arrow') + '</span></a>' +
          '<ul class="summary-perks">' +
            '<li>' + icon('check') + ' ' + esc(t('cart_perk1')) + '</li>' +
            '<li>' + icon('check') + ' ' + esc(t('cart_perk2')) + '</li>' +
            '<li>' + icon('check') + ' ' + esc(t('cart_perk3')) + '</li>' +
          '</ul>' +
        '</section>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     15. PAGE COMMANDE : formulaire, validation, WhatsApp, confirmation
     ------------------------------------------------------------------------ */
  function loadLastOrder() {
    try {
      const raw = JSON.parse(window.sessionStorage.getItem(LAST_ORDER_KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.ref && Array.isArray(raw.items)) return raw;
    } catch (e) { /* sessionStorage indisponible */ }
    return null;
  }

  function orderItemLabel(it) {
    const p = findProduct(it.id);
    const v = p ? p.variants.find(function (x) { return x.key === it.variantKey; }) : null;
    return {
      name: p ? t('p_' + it.id + '_name') : (it.name || ''),
      variant: v ? variantLabel(v) : (it.variantLabel || '')
    };
  }

  function orderCustomerName(customer) {
    const c = customer || {};
    const parts = [];
    if (c.firstname) parts.push(c.firstname);
    if (c.lastname) parts.push(c.lastname);
    if (parts.length) return parts.join(' ');
    return c.name || '';
  }

  function isValidMoroccanPhone(value) {
    const cleaned = String(value || '').replace(/[\s.\-()]/g, '');
    return /^(?:\+212|00212|0)[5-7]\d{8}$/.test(cleaned);
  }

  function coInput(name, labelKey, opts) {
    opts = opts || {};
    const err = checkoutErrors[name];
    const id = 'co-' + name;
    const attrs = [
      'id="' + id + '"',
      'name="' + name + '"',
      'type="' + (opts.type || 'text') + '"',
      'data-co-field="' + name + '"',
      'autocomplete="' + (opts.autocomplete || 'off') + '"',
      opts.inputmode ? 'inputmode="' + opts.inputmode + '"' : '',
      'placeholder="' + esc(t(opts.placeholderKey)) + '"',
      'value="' + esc(checkoutDraft[name] || '') + '"',
      'aria-describedby="' + id + '-err"',
      err ? 'aria-invalid="true"' : ''
    ].filter(Boolean).join(' ');
    return '<div class="field' + (opts.full ? ' field--full' : '') + (err ? ' is-invalid' : '') + '">' +
      '<label for="' + id + '">' + esc(t(labelKey)) + ' <span class="req" aria-hidden="true">*</span></label>' +
      '<input ' + attrs + '>' +
      '<p class="field__error" id="' + id + '-err">' + (err ? esc(t(err)) : '') + '</p>' +
    '</div>';
  }

  function coCitySelect(labelKey) {
    const err = checkoutErrors.city;
    const id = 'co-city';
    const current = checkoutDraft.city || '';
    let options = '<option value="" disabled' + (!current ? ' selected' : '') + '>' + esc(t('city_choose')) + '</option>';
    MA_REGIONS.forEach(function (region, ri) {
      options += '<optgroup label="' + esc(region[currentLang] || region.fr) + '">';
      region.provinces.forEach(function (province, pi) {
        const value = ri + '.' + pi;
        options += '<option value="' + value + '"' + (current === value ? ' selected' : '') + '>' + esc(province[currentLang] || province.fr) + '</option>';
      });
      options += '</optgroup>';
    });
    return '<div class="field' + (err ? ' is-invalid' : '') + '">' +
      '<label for="' + id + '">' + esc(t(labelKey)) + ' <span class="req" aria-hidden="true">*</span></label>' +
      '<div class="select-wrap">' +
        '<select id="' + id + '" name="city" data-co-field="city" autocomplete="address-level2" aria-describedby="' + id + '-err"' + (err ? ' aria-invalid="true"' : '') + '>' + options + '</select>' +
        '<span data-icon="chevronDown"></span>' +
      '</div>' +
      '<p class="field__error" id="' + id + '-err">' + (err ? esc(t(err)) : '') + '</p>' +
    '</div>';
  }

  function coTextarea(name, labelKey, placeholderKey) {
    const id = 'co-' + name;
    return '<div class="field field--full">' +
      '<label for="' + id + '">' + esc(t(labelKey)) + '</label>' +
      '<textarea id="' + id + '" name="' + name + '" data-co-field="' + name + '" rows="3" placeholder="' + esc(t(placeholderKey)) + '">' + esc(checkoutDraft[name] || '') + '</textarea>' +
    '</div>';
  }

  function payCardsHTML() {
    // Paiement à la livraison uniquement (espèces à la réception).
    return '<label class="radio-card">' +
      '<input type="radio" name="payment" value="cod" data-co-payment checked>' +
      '<span class="radio-card__dot" aria-hidden="true"></span>' +
      '<span><strong>' + esc(t('pay_cod')) + '</strong><span class="radio-card__desc">' + esc(t('pay_cod_desc')) + '</span></span>' +
    '</label>';
  }

  function checkoutFormHTML(d) {
    const orderLines = d.items.map(function (it) {
      return '<li class="order-line">' +
        '<span class="order-line__media"><img src="' + it.product.img + '" alt="" width="900" height="1125" loading="lazy"></span>' +
        '<span><strong>' + esc(t('p_' + it.id + '_name')) + '</strong><span>' + esc(variantLabel(it.variant)) + ' × ' + it.qty + '</span></span>' +
        '<span class="order-line__price">' + formatPrice(it.lineTotal) + '</span>' +
      '</li>';
    }).join('');

    const shipRow = '<strong>' + esc(t('shipping_free')) + '</strong>';

    return '<form class="checkout-layout" id="checkout-form" novalidate>' +
      '<div class="checkout-main">' +
        '<section class="form-section" aria-labelledby="co-step1-title">' +
          '<div class="form-section__head"><span class="form-section__num" aria-hidden="true">1</span><div><h2 id="co-step1-title">' + esc(t('co_step1')) + '</h2><p>' + esc(t('co_step1_sub')) + '</p></div></div>' +
          '<div class="form-grid">' +
            coInput('firstname', 'form_firstname', { autocomplete: 'given-name', placeholderKey: 'ph_firstname' }) +
            coInput('lastname', 'form_lastname', { autocomplete: 'family-name', placeholderKey: 'ph_lastname' }) +
            coInput('phone', 'form_phone', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholderKey: 'ph_phone' }) +
            coCitySelect('form_city') +
            coInput('address', 'form_address', { autocomplete: 'street-address', placeholderKey: 'ph_address', full: true }) +
            coTextarea('note', 'form_note', 'ph_note') +
          '</div>' +
        '</section>' +
        '<section class="form-section" aria-labelledby="co-step2-title">' +
          '<div class="form-section__head"><span class="form-section__num" aria-hidden="true">2</span><div><h2 id="co-step2-title">' + esc(t('co_step2')) + '</h2><p>' + esc(t('co_step2_sub')) + '</p></div></div>' +
          '<div class="radio-cards" role="radiogroup" aria-labelledby="co-step2-title">' + payCardsHTML() + '</div>' +
        '</section>' +
      '</div>' +
      '<section class="checkout-aside">' +
        '<div class="summary-card">' +
          '<h2 class="summary-card__title">' + esc(t('co_summary')) + '</h2>' +
          '<ul class="order-lines">' + orderLines + '</ul>' +
          '<div class="summary-rows">' +
            '<div class="summary-row"><span>' + esc(t('summary_subtotal')) + '</span><strong>' + formatPrice(d.subtotal) + '</strong></div>' +
            '<div class="summary-row summary-row--free"><span>' + esc(t('summary_shipping')) + '</span>' + shipRow + '</div>' +
            '<div class="summary-row summary-row--total"><span>' + esc(t('summary_total')) + '</span><strong>' + formatPrice(d.total) + '</strong></div>' +
          '</div>' +
          '<button type="submit" class="btn btn--wa btn--lg btn--full">' + icon('whatsapp') + ' ' + esc(t('co_submit')) + '</button>' +
          '<p class="form-note">' + icon('lock') + '<span>' + esc(t('co_secure')) + '</span></p>' +
        '</div>' +
      '</section>' +
    '</form>';
  }

  function confirmationHTML(order) {
    const itemsHTML = order.items.map(function (it) {
      const lbl = orderItemLabel(it);
      return '<li><span>' + esc(lbl.name) + ' — ' + esc(lbl.variant) + ' × ' + it.qty + '</span><strong>' + formatPrice(it.lineTotal) + '</strong></li>';
    }).join('');
    const payLabel = t('pay_cod');
    const noteHTML = order.customer.note ? '<br>' + esc(order.customer.note) : '';
    const customerName = orderCustomerName(order.customer);
    const customerCity = cityLabel(order.customer.city) || order.customer.cityName || order.customer.city || '';
    const cityHTML = customerCity ? ', ' + esc(customerCity) : '';
    return '<div class="confirmation-card">' +
      '<div class="confirmation-card__icon">' + icon('check') + '</div>' +
      '<h2>' + esc(t('co_conf_title')) + '</h2>' +
      '<p>' + esc(t('co_conf_text')) + '</p>' +
      '<span class="order-ref">' + icon('check') + ' ' + esc(t('co_ref_label')) + ' : ' + esc(order.ref) + '</span>' +
      '<div class="confirmation-summary">' +
        '<h3 class="confirmation-summary__title">' + esc(t('co_conf_products')) + '</h3>' +
        '<ul class="confirmation-summary__list">' + itemsHTML + '</ul>' +
        '<div class="confirmation-summary__rows">' +
          '<div class="summary-row"><span>' + esc(t('summary_subtotal')) + '</span><strong>' + formatPrice(order.subtotal) + '</strong></div>' +
          '<div class="summary-row' + (order.shipping === 0 ? ' summary-row--free' : '') + '"><span>' + esc(t('summary_shipping')) + '</span><strong>' + (order.shipping === 0 ? esc(t('shipping_free')) : formatPrice(order.shipping)) + '</strong></div>' +
          '<div class="summary-row summary-row--total"><span>' + esc(t('summary_total')) + '</span><strong>' + formatPrice(order.total) + '</strong></div>' +
        '</div>' +
        '<div class="confirmation-meta">' +
          '<div><strong>' + esc(t('co_conf_customer')) + '</strong><span>' + esc(customerName) + ' · ' + esc(order.customer.phone) + '<br>' + esc(order.customer.address) + cityHTML + noteHTML + '</span></div>' +
          '<div><strong>' + esc(t('co_conf_payment')) + '</strong><span>' + esc(payLabel) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<p class="form-note">' + esc(t('co_conf_hint')) + '</p>' +
      '<div class="confirmation-actions">' +
        '<a class="btn btn--wa btn--lg" href="' + esc(order.waUrl) + '" target="_blank" rel="noopener">' + icon('whatsapp') + ' ' + esc(t('co_conf_wa')) + '</a>' +
        '<a class="btn btn--outline-dark btn--lg" href="produits.html">' + esc(t('co_conf_shop')) + '</a>' +
        '<a class="btn btn--ghost btn--lg" href="index.html">' + esc(t('co_conf_home')) + '</a>' +
      '</div>' +
    '</div>';
  }

  function emptyCheckoutHTML() {
    return '<div class="empty-state">' +
      '<div class="empty-state__icon">' + icon('bag') + '</div>' +
      '<h2>' + esc(t('cart_empty_title')) + '</h2>' +
      '<p>' + esc(t('cart_empty_text')) + '</p>' +
      '<a class="btn btn--dark btn--lg" href="produits.html">' + esc(t('cart_empty_btn')) + ' <span class="icon-arrow" aria-hidden="true">' + icon('arrow') + '</span></a>' +
    '</div>';
  }

  function emptyCheckoutDraft() {
    return { firstname: '', lastname: '', phone: '', city: '', address: '', note: '', payment: 'cod' };
  }

  function syncCheckoutDraft() {
    const form = document.getElementById('checkout-form');
    if (!form) return;
    form.querySelectorAll('[data-co-field]').forEach(function (el) {
      checkoutDraft[el.name] = el.value;
    });
  }

  function clearCheckoutFieldError(target) {
    if (!checkoutErrors[target.name]) return;
    delete checkoutErrors[target.name];
    const wrap = target.closest('.field');
    if (wrap) wrap.classList.remove('is-invalid');
    target.removeAttribute('aria-invalid');
    const errEl = document.getElementById('co-' + target.name + '-err');
    if (errEl) errEl.textContent = '';
  }

  function renderCheckout() {
    const rootEl = document.getElementById('checkout-root');
    if (!rootEl) return;
    const d = cartDetails();
    if (checkoutView === 'form' && d.items.length && document.getElementById('checkout-form')) syncCheckoutDraft();
    if (d.items.length) {
      checkoutView = 'form';
      rootEl.innerHTML = checkoutFormHTML(d);
      hydrateIcons(rootEl);
    } else if (lastOrder) {
      checkoutView = 'confirmation';
      rootEl.innerHTML = confirmationHTML(lastOrder);
    } else {
      checkoutView = 'empty';
      rootEl.innerHTML = emptyCheckoutHTML();
    }
  }

  function initCheckoutPage() {
    lastOrder = loadLastOrder();
    checkoutDraft = emptyCheckoutDraft();
    checkoutErrors = {};
    renderCheckout();
  }

  function validateCheckout() {
    syncCheckoutDraft();
    const errors = {};
    if (String(checkoutDraft.firstname || '').trim().length < 2) errors.firstname = 'err_firstname';
    if (String(checkoutDraft.lastname || '').trim().length < 2) errors.lastname = 'err_lastname';
    if (!isValidMoroccanPhone(checkoutDraft.phone)) errors.phone = 'err_phone';
    if (!findCity(checkoutDraft.city)) errors.city = 'err_city';
    if (String(checkoutDraft.address || '').trim().length < 8) errors.address = 'err_address';
    return errors;
  }

  function buildOrderRef(now) {
    const pad = function (n) { return String(n).padStart(2, '0'); };
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    return 'IB-' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + rand;
  }

  function buildOrderWaUrl(order) {
    const lines = [];
    lines.push('🍯 *NOUVELLE COMMANDE — IBRAHIM Natural Honey*');
    lines.push('');
    lines.push('*Référence :* ' + order.ref);
    lines.push('*Date :* ' + formatDateTimeFr(order.dateISO));
    lines.push('');
    lines.push('*Client :*');
    lines.push('• Prénom : ' + order.customer.firstname);
    lines.push('• Nom : ' + order.customer.lastname);
    lines.push('• Téléphone : ' + order.customer.phone);
    lines.push('• Ville / Province : ' + (order.customer.cityName || cityLabel(order.customer.city, 'fr') || order.customer.city));
    lines.push('• Adresse : ' + order.customer.address);
    if (order.customer.note) lines.push('• Note : ' + order.customer.note);
    lines.push('');
    lines.push('*Articles :*');
    order.items.forEach(function (it) {
      lines.push('• ' + it.name + ' — ' + it.variantLabel + ' × ' + it.qty + ' = ' + it.lineTotal + ' DH');
    });
    lines.push('');
    lines.push('Sous-total : ' + order.subtotal + ' DH');
    lines.push('Livraison : Offerte (partout au Maroc)');
    lines.push('*Total : ' + order.total + ' DH*');
    lines.push('');
    lines.push('*Paiement :* Paiement à la livraison');
    lines.push('');
    lines.push('Merci de me confirmer la disponibilité et le délai de livraison. 🙏');
    return waLink(lines.join('\n'));
  }

  /* ------------------------------------------------------------------------
     15 bis. ALERTE DE COMMANDE (optionnelle) — backend gratuit Apps Script
     Envoie la commande au propriétaire (Google Sheets + alerte ntfy/e-mail).
     Silencieux et sans effet tant que js/orders-config.js est vide.
     Le lien WhatsApp reste le canal principal ; l'échec réseau est ignoré.
     ------------------------------------------------------------------------ */
  function sendOrderAlert(order) {
    try {
      const cfg = window.IBRAHIM_ORDERS;
      if (!cfg || !cfg.api || !cfg.key) return;
      if (typeof window.fetch !== 'function') return;
      const payload = {
        action: 'order',
        publicKey: String(cfg.key),
        order: {
          ref: order.ref,
          dateISO: order.dateISO,
          customer: {
            firstname: order.customer.firstname,
            lastname: order.customer.lastname,
            phone: order.customer.phone,
            cityName: order.customer.cityName,
            address: order.customer.address,
            note: order.customer.note
          },
          payment: order.payment,
          items: order.items.map(function (it) {
            return {
              name: it.name,
              variantLabel: it.variantLabel,
              qty: it.qty,
              unitPrice: it.unitPrice,
              lineTotal: it.lineTotal
            };
          }),
          subtotal: order.subtotal,
          shipping: order.shipping,
          total: order.total,
          lang: order.lang,
          source: 'site'
        }
      };
      const api = String(cfg.api);
      const body = JSON.stringify(payload);
      // text/plain évite la requête préflight CORS (Apps Script l'accepte).
      const send = function (mode) {
        return window.fetch(api, {
          method: 'POST',
          mode: mode,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: body,
          keepalive: true
        });
      };
      send('cors').catch(function () {
        // Deuxième tentative en mode opaque : le backend est idempotent par référence.
        try { send('no-cors').catch(function () { /* ignore */ }); } catch (e) { /* ignore */ }
      });
    } catch (e) { /* le lien WhatsApp reste le canal principal */ }
  }

  function handleCheckoutSubmit() {
    const errors = validateCheckout();
    checkoutErrors = errors;
    if (Object.keys(errors).length) {
      renderCheckout();
      const firstInvalid = document.querySelector('#checkout-form .field.is-invalid input, #checkout-form .field.is-invalid textarea');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const d = cartDetails();
    if (!d.items.length) {
      renderCheckout();
      return;
    }
    const now = new Date();
    const order = {
      ref: buildOrderRef(now),
      dateISO: now.toISOString(),
      customer: {
        firstname: String(checkoutDraft.firstname).trim(),
        lastname: String(checkoutDraft.lastname).trim(),
        phone: String(checkoutDraft.phone).trim(),
        city: String(checkoutDraft.city),
        cityName: cityLabel(checkoutDraft.city, 'fr'),
        address: String(checkoutDraft.address).trim(),
        note: String(checkoutDraft.note || '').trim()
      },
      payment: 'cod',
      items: d.items.map(function (it) {
        return {
          id: it.id,
          variantKey: it.variantKey,
          name: t('p_' + it.id + '_name'),
          variantLabel: variantLabel(it.variant),
          qty: it.qty,
          unitPrice: it.variant.price,
          lineTotal: it.lineTotal
        };
      }),
      subtotal: d.subtotal,
      shipping: d.shipping,
      total: d.total,
      lang: currentLang
    };
    order.waUrl = buildOrderWaUrl(order);
    lastOrder = order;
    try { window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order)); } catch (e) { /* ignore */ }
    saveCart([]);
    checkoutErrors = {};
    checkoutDraft = emptyCheckoutDraft();
    renderCheckout();
    window.scrollTo(0, 0);
    // Ouvre WhatsApp avec le message pré-rempli (l'utilisateur n'a plus qu'à appuyer sur Envoyer)
    const waWin = window.open(order.waUrl, '_blank');
    if (waWin) {
      try { waWin.opener = null; } catch (e) { /* ignore */ }
    }
    // Alerte instantanée au propriétaire (backend gratuit optionnel, sans bloquer WhatsApp)
    sendOrderAlert(order);
  }

  /* ------------------------------------------------------------------------
     16. PAGE CONTACT : validation & envoi WhatsApp
     ------------------------------------------------------------------------ */
  function contactField(name) {
    const form = document.getElementById('contact-form');
    return form ? form.elements[name] : null;
  }

  function refreshContactErrors() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    form.querySelectorAll('[data-contact-error]').forEach(function (el) {
      const fieldName = el.dataset.contactError;
      const key = contactErrors[fieldName];
      el.textContent = key ? t(key) : '';
      const wrap = el.closest('.field');
      if (wrap) wrap.classList.toggle('is-invalid', Boolean(key));
      const input = form.elements[fieldName];
      if (input) {
        if (key) input.setAttribute('aria-invalid', 'true');
        else input.removeAttribute('aria-invalid');
      }
    });
    const link = document.getElementById('contact-success-link');
    if (link && contactWaUrl) link.href = contactWaUrl;
  }

  function clearContactError(name) {
    if (!contactErrors[name]) return;
    delete contactErrors[name];
    refreshContactErrors();
  }

  function initContactPage() {
    contactErrors = {};
    refreshContactErrors();
    const form = document.getElementById('contact-form');
    if (!form) return;
    const fields = ['name', 'phone', 'email', 'message'];
    fields.forEach(function (fname) {
      const input = form.elements[fname];
      if (!input) return;
      input.addEventListener('input', function () { clearContactError(fname); });
    });
  }

  function validateContact() {
    const errors = {};
    const name = String((contactField('name') || {}).value || '').trim();
    const phone = String((contactField('phone') || {}).value || '').trim();
    const email = String((contactField('email') || {}).value || '').trim();
    const message = String((contactField('message') || {}).value || '').trim();
    if (name.length < 2) errors.name = 'err_name';
    if (!isValidMoroccanPhone(phone)) errors.phone = 'err_phone';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'err_email';
    if (message.length < 10) errors.message = 'err_message';
    return errors;
  }

  function handleContactSubmit() {
    const errors = validateContact();
    contactErrors = errors;
    refreshContactErrors();
    if (Object.keys(errors).length) {
      const first = document.querySelector('#contact-form .field.is-invalid input, #contact-form .field.is-invalid textarea');
      if (first) first.focus();
      return;
    }
    const name = String(contactField('name').value).trim();
    const phone = String(contactField('phone').value).trim();
    const email = String(contactField('email').value).trim();
    const message = String(contactField('message').value).trim();
    const subjectEl = contactField('subject');
    const subject = subjectEl ? subjectEl.value : 'other';
    const lines = [];
    lines.push('🍯 *NOUVEAU MESSAGE — IBRAHIM Natural Honey*');
    lines.push('');
    lines.push('*Nom :* ' + name);
    lines.push('*Téléphone :* ' + phone);
    if (email) lines.push('*E-mail :* ' + email);
    lines.push('*Sujet :* ' + t('subj_' + (['order', 'product', 'delivery', 'other'].indexOf(subject) !== -1 ? subject : 'other')));
    lines.push('');
    lines.push('*Message :*');
    lines.push(message);
    contactWaUrl = waLink(lines.join('\n'));
    const box = document.getElementById('contact-success');
    if (box) box.hidden = false;
    refreshContactErrors();
    const waWin = window.open(contactWaUrl, '_blank');
    if (waWin) {
      try { waWin.opener = null; } catch (e) { /* ignore */ }
    }
  }

  /* ------------------------------------------------------------------------
     17. INITIALISATION & ÉVÉNEMENTS GLOBAUX
     ------------------------------------------------------------------------ */
  let contactWaUrl = '';

  function bindEvents() {
    document.addEventListener('click', function (e) {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      if (target.closest('[data-theme-toggle]')) {
        toggleTheme();
        return;
      }

      const langBtn = target.closest('[data-lang]');
      if (langBtn) {
        e.preventDefault();
        if (langBtn.dataset.lang !== currentLang) setLang(langBtn.dataset.lang);
        return;
      }

      if (target.closest('[data-menu-toggle]')) {
        const menu = document.getElementById('mobile-menu');
        if (menu && menu.classList.contains('is-open')) closeMenu(true);
        else openMenu();
        return;
      }
      if (target.closest('[data-menu-close]')) {
        closeMenu(true);
        return;
      }

      const modalClose = target.closest('[data-modal-close]');
      if (modalClose) {
        closeModal();
        return;
      }
      const modalImg = target.closest('[data-modal-img]');
      if (modalImg) {
        modalState.imgIndex = parseInt(modalImg.dataset.modalImg, 10) || 0;
        renderModal(false);
        focusInModal('[data-modal-img="' + modalState.imgIndex + '"]');
        return;
      }
      const modalFormat = target.closest('[data-modal-format]');
      if (modalFormat) {
        modalState.variantKey = modalFormat.dataset.modalFormat;
        renderModal(false);
        focusInModal('[data-modal-format="' + modalState.variantKey + '"]');
        return;
      }
      if (target.closest('[data-modal-dec]')) {
        modalState.qty = Math.max(1, modalState.qty - 1);
        renderModal(false);
        focusInModal('[data-modal-dec]');
        return;
      }
      if (target.closest('[data-modal-inc]')) {
        modalState.qty = Math.min(CONFIG.maxQty, modalState.qty + 1);
        renderModal(false);
        focusInModal('[data-modal-inc]');
        return;
      }
      if (target.closest('[data-modal-add]')) {
        if (modalState.id) addToCart(modalState.id, modalState.variantKey, modalState.qty);
        closeModal();
        return;
      }

      const quick = target.closest('[data-quick-view]');
      if (quick) {
        e.preventDefault();
        openProductModal(quick.dataset.productId, quick.dataset.format || null);
        return;
      }

      const addBtn = target.closest('[data-add-to-cart]');
      if (addBtn) {
        addToCart(addBtn.dataset.productId, addBtn.dataset.variantKey, 1);
        addBtn.classList.remove('is-added');
        void addBtn.offsetWidth;
        addBtn.classList.add('is-added');
        return;
      }

      const dec = target.closest('[data-cart-dec]');
      if (dec) {
        changeCartQty(dec.dataset.cartDec, -1);
        return;
      }
      const inc = target.closest('[data-cart-inc]');
      if (inc) {
        changeCartQty(inc.dataset.cartInc, 1);
        return;
      }
      const removeBtn = target.closest('[data-cart-remove]');
      if (removeBtn) {
        removeCartItem(removeBtn.dataset.cartRemove);
        return;
      }
      if (target.closest('[data-cart-clear]')) {
        clearCart();
        return;
      }
    });

    document.addEventListener('change', function (e) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.matches('[data-co-field]')) {
        checkoutDraft[target.name] = target.value;
        clearCheckoutFieldError(target);
      }
    });

    document.addEventListener('input', function (e) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.matches('[data-co-field]')) {
        checkoutDraft[target.name] = target.value;
        clearCheckoutFieldError(target);
      }
    });

    document.addEventListener('submit', function (e) {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.id === 'checkout-form') {
        e.preventDefault();
        handleCheckoutSubmit();
        return;
      }
      if (form.id === 'contact-form') {
        e.preventDefault();
        handleContactSubmit();
      }
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1060) closeMenu(false);
    });

    window.addEventListener('storage', function (e) {
      if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
        if (e.newValue !== currentTheme) applyTheme(e.newValue, false);
      } else if (e.key === LANG_KEY) {
        const next = LANGS.indexOf(e.newValue) !== -1 ? e.newValue : DEFAULT_LANG;
        if (next !== currentLang) setLang(next);
      }
    });

    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onSchemeChange = function (e) {
        const saved = storageGet(THEME_KEY);
        if (saved === 'dark' || saved === 'light') return;
        applyTheme(e.matches ? 'dark' : 'light', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
      else if (mq.addListener) mq.addListener(onSchemeChange);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const menu = document.getElementById('mobile-menu');
        if (menu && menu.classList.contains('is-open')) closeMenu(true);
      }
    });
  }

  /* ------------------------------------------------------------------------
     18. EFFET 3D — inclinaison légère du visuel hero et des cartes produit
     ------------------------------------------------------------------------ */
  function initTilt3D() {
    if (!window.matchMedia) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let active = null;

    function resetTilt(el) {
      if (!el) return;
      el.classList.remove('is-tilting');
      el.style.removeProperty('--tilt-rx');
      el.style.removeProperty('--tilt-ry');
      el.style.removeProperty('--glare-x');
      el.style.removeProperty('--glare-y');
    }

    function applyTilt(el, e) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const max = el.classList.contains('hero__visual') ? 3.2 : 6.5;
      const rx = (0.5 - py) * max * 2;
      const ry = (px - 0.5) * max * 2;
      el.style.setProperty('--tilt-rx', rx.toFixed(2) + 'deg');
      el.style.setProperty('--tilt-ry', ry.toFixed(2) + 'deg');
      el.style.setProperty('--glare-x', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--glare-y', (py * 100).toFixed(1) + '%');
      if (!el.classList.contains('is-tilting')) el.classList.add('is-tilting');
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      const target = e.target instanceof Element ? e.target.closest('.hero__visual, .product-card') : null;
      if (active && active !== target) {
        resetTilt(active);
        active = null;
      }
      if (!target) return;
      active = target;
      applyTilt(target, e);
    }, { passive: true });

    function clearActive() {
      if (active) resetTilt(active);
      active = null;
    }

    document.addEventListener('pointerout', function (e) {
      if (!e.relatedTarget) clearActive();
    }, { passive: true });
    window.addEventListener('blur', clearActive);
  }

  function init() {
    const body = document.body;
    currentPage = (body && body.dataset.page) || 'home';

    currentLang = getInitialLang();
    currentTheme = getInitialTheme();
    root.lang = currentLang;
    root.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    root.classList.add('js');

    renderChrome();
    applyTheme(currentTheme, false);
    applyConfig();
    hydrateIcons(document);
    applyTranslations();
    updateCartBadge(false);

    switch (currentPage) {
      case 'home':
        renderFeatured();
        break;
      case 'products':
        initProductsPage();
        break;
      case 'contact':
        initContactPage();
        break;
      case 'cart':
        renderCartPage();
        break;
      case 'checkout':
        initCheckoutPage();
        break;
      default:
        break;
    }

    bindEvents();
    initReveals(document);
    initTilt3D();
    handleScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
