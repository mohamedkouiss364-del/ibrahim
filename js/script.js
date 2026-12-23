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
    email: 'contact@ibrahimhoney.ma',
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    freeShippingThreshold: 500, // DH — livraison offerte à partir de ce montant
    shippingFee: 45, // DH — frais de livraison en dessous du seuil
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
  const STAR_PATH =
    '<path d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z"/>';
  const WA_PATH =
    '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>';

  const ICONS = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    star: { fill: true, body: STAR_PATH },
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
    shield:
      '<path d="M12 3l7 2.8v5.1c0 4.6-2.9 8.4-7 10.1-4.1-1.7-7-5.5-7-10.1V5.8L12 3z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
    hive: '<path d="M12 2.8l4.2 2.4v4.8L12 12.4 7.8 10V5.2L12 2.8z"/><path d="M7.8 10.4l4.2 2.4v4.8l-4.2 2.4-4.2-2.4v-4.8l4.2-2.4zM16.2 10.4l4.2 2.4v4.8l-4.2 2.4-4.2-2.4v-4.8l4.2-2.4z"/>',
    eye: '<path d="M2.5 12S6.2 5.6 12 5.6 21.5 12 21.5 12 17.8 18.4 12 18.4 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    phone:
      '<path d="M6.4 3.6h3l1.5 4-2 1.5a12.4 12.4 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.15 2C10.7 19.25 4.75 13.3 4.4 5.75a2 2 0 012-2.15z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.6 7.2L12 13l8.4-5.8"/>',
    pin: '<path d="M12 21s6.8-6 6.8-11A6.8 6.8 0 005.2 10c0 5 6.8 11 6.8 11z"/><circle cx="12" cy="10" r="2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 7.2V12l3.2 2"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>',
    sparkle:
      '<path d="M12 3l1.8 5.4L19.2 10l-5.4 1.6L12 17l-1.8-5.4L4.8 10l5.4-1.6L12 3z"/><path d="M18.6 15.6l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z"/>',
    heart:
      '<path d="M12 20s-7.2-4.4-7.2-10.2A4.2 4.2 0 0112 7.2a4.2 4.2 0 017.2 2.6C19.2 15.6 12 20 12 20z"/>',
    users:
      '<circle cx="9" cy="8.5" r="3.3"/><path d="M2.8 19.4c.4-3.3 2.9-5.2 6.2-5.2s5.8 1.9 6.2 5.2"/><path d="M15.4 5.6a3.2 3.2 0 010 6M17.6 14.6c2 .6 3.3 2.2 3.6 4.8"/>',
    info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5M12 8v.01"/>',
    gift: '<rect x="3.2" y="8" width="17.6" height="4" rx="1"/><path d="M5 12v7.5a1 1 0 001 1h12a1 1 0 001-1V12M12 8v12.5M12 8C10.5 4.6 6.2 4.6 6.2 6.9 6.2 8.5 9.6 8 12 8zM12 8c1.5-3.4 5.8-3.4 5.8-1.1 0 1.6-3.4 1.1-5.8 1.1z"/>',
    award: '<circle cx="12" cy="9" r="5.4"/><path d="M8.6 13.6L7.2 21l4.8-2.6L16.8 21l-1.4-7.4"/>',
    instagram:
      '<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.4 6.6v.01"/>',
    facebook:
      '<path d="M14 8h2.8V4.8H14a4.2 4.2 0 00-4.2 4.2v2.2H7.2v3.2h2.6v6h3.2v-6h2.6l.6-3.2h-3.2V9.2A1.2 1.2 0 0114 8z"/>',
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
      id: 'oranger',
      img: 'images/product-oranger.jpg',
      cat: 'floral',
      rating: 4.9,
      reviews: 128,
      badge: 'badge_bestseller',
      featured: true,
      variants: [
        { key: '250', labelKey: 'fmt_250', price: 95 },
        { key: '500', labelKey: 'fmt_500', price: 170 },
        { key: '1kg', labelKey: 'fmt_1kg', price: 310 }
      ]
    },
    {
      id: 'thym',
      img: 'images/product-thym.jpg',
      cat: 'mountain',
      rating: 4.9,
      reviews: 94,
      badge: 'badge_premium',
      featured: true,
      variants: [
        { key: '250', labelKey: 'fmt_250', price: 110 },
        { key: '500', labelKey: 'fmt_500', price: 200 },
        { key: '1kg', labelKey: 'fmt_1kg', price: 370 }
      ]
    },
    {
      id: 'euphorbe',
      img: 'images/product-euphorbe.jpg',
      cat: 'rare',
      rating: 4.8,
      reviews: 76,
      badge: 'badge_rare',
      featured: true,
      variants: [
        { key: '250', labelKey: 'fmt_250', price: 130 },
        { key: '500', labelKey: 'fmt_500', price: 240 },
        { key: '1kg', labelKey: 'fmt_1kg', price: 440 }
      ]
    },
    {
      id: 'lavande',
      img: 'images/product-lavande.jpg',
      cat: 'floral',
      rating: 4.8,
      reviews: 58,
      badge: 'badge_new',
      featured: true,
      variants: [
        { key: '250', labelKey: 'fmt_250', price: 105 },
        { key: '500', labelKey: 'fmt_500', price: 190 },
        { key: '1kg', labelKey: 'fmt_1kg', price: 350 }
      ]
    },
    {
      id: 'caroubier',
      img: 'images/product-caroubier.jpg',
      cat: 'rare',
      rating: 4.7,
      reviews: 41,
      badge: null,
      featured: false,
      variants: [
        { key: '250', labelKey: 'fmt_250', price: 100 },
        { key: '500', labelKey: 'fmt_500', price: 180 },
        { key: '1kg', labelKey: 'fmt_1kg', price: 330 }
      ]
    },
    {
      id: 'foret',
      img: 'images/product-foret.jpg',
      cat: 'mountain',
      rating: 4.9,
      reviews: 67,
      badge: null,
      featured: false,
      variants: [
        { key: '250', labelKey: 'fmt_250', price: 115 },
        { key: '500', labelKey: 'fmt_500', price: 210 },
        { key: '1kg', labelKey: 'fmt_1kg', price: 385 }
      ]
    },
    {
      id: 'trio',
      img: 'images/product-trio-2.jpg',
      gallery: ['images/product-trio-2.jpg', 'images/product-trio-1.jpg'],
      w: 1024,
      h: 1280,
      cat: 'gift',
      rating: 4.9,
      reviews: 36,
      badge: 'badge_raw',
      featured: false,
      variants: [{ key: 'trio', labelKey: 'fmt_trio', price: 300 }]
    }
  ];

  /* ------------------------------------------------------------------------
     4. TRADUCTIONS (FR / EN / AR)
     ------------------------------------------------------------------------ */
  const I18N = {
    fr: {
      /* --- Commun --- */
      skip: "Aller au contenu principal",
      topbar: "Livraison offerte dès 500 DH · Paiement à la livraison partout au Maroc",
      nav_home: "Accueil",
      nav_products: "Nos produits",
      nav_about: "À propos",
      nav_contact: "Contact",
      nav_cart: "Panier",
      brand_home_aria: "IBRAHIM Natural Honey — Accueil",
      nav_aria: "Navigation principale",
      lang_group_aria: "Choisir la langue",
      theme_to_dark: "Activer le mode nuit",
      theme_to_light: "Passer en mode jour",
      cart_aria: "Voir mon panier",
      menu_open: "Ouvrir le menu",
      menu_close: "Fermer le menu",
      brand_tagline: "L'authenticité de la nature dans chaque goutte.",
      wa_cta: "Commander sur WhatsApp",
      wa_generic: "WhatsApp",
      footer_desc: "Miel 100 % naturel, récolté à la main dans les montagnes et les vergers du Maroc. De nos ruches à votre table, sans sucre ajouté ni chauffage.",
      footer_nav_title: "Explorer",
      footer_honey_title: "Nos miels",
      footer_contact_title: "Nous contacter",
      footer_address: "Route de l'Ourika, Km 12, Marrakech, Maroc",
      footer_hours: "Lun – Sam : 9h – 19h",
      hours_value: "Lundi – Samedi : 9h00 – 19h00",
      footer_rights: "© 2026 IBRAHIM Natural Honey. Tous droits réservés.",
      footer_made: "Récolté avec passion au Maroc",
      title_home: "IBRAHIM — Miel naturel artisanal du Maroc",
      title_products: "Nos produits — IBRAHIM Natural Honey",
      title_about: "À propos — IBRAHIM Natural Honey",
      title_contact: "Contact — IBRAHIM Natural Honey",
      title_cart: "Mon panier — IBRAHIM Natural Honey",
      title_checkout: "Finaliser ma commande — IBRAHIM Natural Honey",
      /* --- Librairies --- */
      currency: "DH",
      from_price: "Dès",
      add: "Ajouter",
      quick_view: "Aperçu rapide",
      gallery_aria: "Photos du produit",
      close: "Fermer",
      reviews: "avis",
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
      unit: "le pot",
      /* --- Accueil : hero --- */
      hero_eyebrow: "Miel artisanal du Maroc",
      hero_title: "Le miel pur, <em>de la ruche à votre table.</em>",
      hero_lead: "Chez IBRAHIM, chaque pot raconte une saison et un terroir. Des ruches de l'Atlas aux vergers du Haouz, nous récoltons un miel 100 % naturel, sans sucre ajouté ni chauffage.",
      hero_cta1: "Découvrir la collection",
      hero_cta2: "Notre histoire",
      hero_stamp_top: "100 %",
      hero_stamp_label: "Miel pur",
      hero_float_title: "Récolte de saison",
      hero_float_text: "Traçable, lot par lot, de la ruche au pot.",
      hero_rating: "4,9/5",
      hero_proof_text: "plus de 600 clients conquis",
      hero_visual_alt: "Pot de miel artisanal avec son bâtonnet en bois",
      /* --- Accueil : confiance --- */
      trust1_title: "100 % naturel",
      trust1_text: "Zéro sucre ajouté, zéro additif, zéro colorant.",
      trust2_title: "Récolte artisanale",
      trust2_text: "Extraction à froid, dans le respect des abeilles.",
      trust3_title: "Livraison offerte",
      trust3_text: "Dès 500 DH d'achat, partout au Maroc.",
      trust4_title: "Paiement à la livraison",
      trust4_text: "Payez en espèces à la réception de votre commande.",
      /* --- Accueil : collection --- */
      coll_eyebrow: "Notre collection",
      coll_title: "Des miels d'exception, <em>chacun son terroir.</em>",
      coll_lead: "Six miels de fleurs et de montagne, récoltés au fil des saisons, et un coffret pour les découvrir. Choisissez votre format : 250 g, 500 g ou 1 kg.",
      coll_link: "Voir tous les produits",
      /* --- Accueil : histoire --- */
      story_eyebrow: "Notre histoire",
      story_title: "Une famille, <em>un rucher, une promesse.</em>",
      story_p1: "Tout a commencé il y a quinze ans, avec quelques ruches familiales installées au pied de l'Atlas. Ibrahim, apiculteur passionné, a transmis son geste et son amour de la nature à toute la maison.",
      story_p2: "Aujourd'hui encore, nous travaillons à taille humaine : chaque récolte est vérifiée, chaque pot est rempli et étiqueté à la main, dans notre atelier de Marrakech.",
      story_check1: "Récolte manuelle, jamais d'essaimage forcé",
      story_check2: "Miel non chauffé, non filtré à chaud",
      story_check3: "Traçabilité complète : terroir, saison, lot",
      story_check4: "Pots en verre recyclables, sans plastique",
      story_badge_text: "ans de savoir-faire artisanal",
      story_link: "En savoir plus sur nous",
      story_img_alt: "Cadres de miel fraîchement récoltés",
      /* --- Accueil : savoir-faire --- */
      process_eyebrow: "Notre savoir-faire",
      process_title: "De la ruche <em>à votre cuillère.</em>",
      process_lead: "Quatre étapes simples, exigeantes, pour un miel qui garde toute son authenticité.",
      process1_title: "Récolte respectueuse",
      process1_text: "Les hausses sont prélevées uniquement lorsque le miel est mature, en laissant aux abeilles leur réserve de miel.",
      process2_title: "Extraction à froid",
      process2_text: "Notre miel est extrait mécaniquement à température ambiante, sans pasteurisation, pour préserver arômes et bienfaits.",
      process3_title: "Mise en pot artisanale",
      process3_text: "Chaque pot est rempli, pesé et étiqueté à la main. La cristallisation naturelle n'est jamais masquée.",
      process4_title: "Livraison soignée",
      process4_text: "Vos pots voyagent dans un emballage protecteur et recyclable, livrés à domicile partout au Maroc.",
      /* --- Accueil : témoignages --- */
      testi_eyebrow: "Ils nous font confiance",
      testi_title: "Des clients conquis, <em>pot après pot.</em>",
      testi1_text: "Le miel d'oranger est d'une finesse incroyable. On sent vraiment le vrai miel, rien à voir avec ceux du supermarché. Livraison rapide et emballage soigné.",
      testi1_name: "Salma B.",
      testi1_role: "Casablanca",
      testi2_text: "J'ai commandé le coffret pour ma mère : elle a adoré ! Le site est simple, la commande par WhatsApp pratique, et le thym est un délice.",
      testi2_name: "Youssef A.",
      testi2_role: "Rabat",
      testi3_text: "Des produits d'une grande qualité et un accueil très chaleureux. Le miel d'euphorbe est devenu mon rituel du matin. Je recommande les yeux fermés.",
      testi3_name: "Imane E.",
      testi3_role: "Marrakech",
      /* --- Accueil : coffret --- */
      cta_eyebrow: "Le coffret trio",
      cta_title: "Offrez un voyage <em>au cœur du Maroc.</em>",
      cta_text: "Trois miels bruts de 250 g — Caroube, Sidr et Eucalyptus — réunis dans un coffret élégant. L'idée parfaite pour découvrir la richesse des miels marocains.",
      cta_note: "Livraison offerte dès 500 DH d'achat",
      cta_price: "300 DH",
      cta_price_small: "le coffret",
      cta_btn: "Découvrir le coffret",
      cta_img_alt: "Coffret trio IBRAHIM : pots de miel brut caroube, sidr et eucalyptus",
      /* --- Produits --- */
      prod_eyebrow: "La collection IBRAHIM",
      prod_title: "Nos produits",
      prod_lead: "Des miels de fleurs, de montagne et rares, récoltés dans les régions les plus généreuses du Maroc. Filtrez, comparez, choisissez votre format — et commandez en quelques clics.",
      filter_all: "Tous",
      filter_floral: "Floraux",
      filter_mountain: "Montagne",
      filter_rare: "Rares",
      filter_gift: "Coffrets",
      sort_aria: "Trier les produits",
      sort_featured: "Recommandés",
      sort_price_asc: "Prix croissant",
      sort_price_desc: "Prix décroissant",
      sort_rating: "Mieux notés",
      results_zero: "0 produit",
      results_one: "1 produit",
      results_many: "{n} produits",
      prod_empty_title: "Aucun produit dans cette catégorie",
      prod_empty_text: "Essayez un autre filtre pour découvrir nos autres miels.",
      prod_reset: "Voir tous les produits",
      banner_title: "Vous hésitez entre plusieurs miels ?",
      banner_text: "Dites-nous ce que vous recherchez : goût, usage, cadeau… Nous vous conseillons avec plaisir sur WhatsApp.",
      banner_btn: "Poser une question",
      cat_floral: "Miel floral",
      cat_mountain: "Miel de montagne",
      cat_rare: "Miel rare",
      cat_gift: "Coffret",
      badge_bestseller: "Best-seller",
      badge_premium: "Premium",
      badge_rare: "Rare",
      badge_new: "Nouveauté",
      badge_gift: "Coffret",
      badge_raw: "100 % brut",
      fmt_250: "250 g",
      fmt_500: "500 g",
      fmt_1kg: "1 kg",
      fmt_trio: "Coffret 3 × 250 g",
      p_oranger_name: "Miel d'Oranger",
      p_oranger_notes: "Floral, délicat, notes d'agrumes",
      p_oranger_origin: "Vergers du Haouz – Marrakech",
      p_oranger_desc: "Récolté au printemps dans les vergers d'orangers de la région de Marrakech, ce miel clair et parfumé séduit par sa douceur et ses notes florales. Idéal pour sucrer les thés, les yaourts et les pâtisseries.",
      p_thym_name: "Miel de Thym",
      p_thym_notes: "Boisé, intense, légèrement épicé",
      p_thym_origin: "Moyen Atlas – Azilal",
      p_thym_desc: "Puissant et aromatique, notre miel de thym est récolté en altitude sur les plateaux d'Azilal. Sa saveur franche et persistante en fait un allié précieux pour les infusions et les petits maux de l'hiver.",
      p_euphorbe_name: "Miel d'Euphorbe",
      p_euphorbe_notes: "Corsé, caramel, finale poivrée",
      p_euphorbe_origin: "Souss – Essaouira",
      p_euphorbe_desc: "Issu des petites fleurs d'euphorbe de la région de Souss, ce miel ambré foncé est l'un des plus rares du Maroc. Sa texture onctueuse et son goût corsé, presque caramel, en font un miel de connaisseurs.",
      p_lavande_name: "Miel de Lavande",
      p_lavande_notes: "Floral, frais, notes camphrées",
      p_lavande_origin: "Moyen Atlas – Khenifra",
      p_lavande_desc: "Récolté en plein été sur les plateaux de lavande de Khenifra, ce miel doré au parfum délicat apaise et rafraîchit. Un délice à déguster seul, sur une tranche de pain ou dans une infusion.",
      p_caroubier_name: "Miel de Caroubier",
      p_caroubier_notes: "Malte, cacao, douceur boisée",
      p_caroubier_origin: "Rif – Tanger",
      p_caroubier_desc: "Ce miel automnal au brun profond développe des arômes de caramel, de cacao et de pain grillé. Sa douceur boisée accompagne à merveille fromages, crêpes et desserts.",
      p_foret_name: "Miel de Forêt",
      p_foret_notes: "Résineux, boisé, intense",
      p_foret_origin: "Moyen Atlas – Ifrane",
      p_foret_desc: "Au cœur des forêts de cèdres et de chênes d'Ifrane, ce miel sombre surprend par sa puissance et ses notes résineuses. Un miel d'exception, riche et persistant en bouche.",
      p_trio_name: "Trio de Miels Bruts",
      p_trio_notes: "Caroube · Sidr · Eucalyptus",
      p_trio_origin: "Sélection de nos terroirs",
      p_trio_desc: "Trois miels bruts, non filtrés et non chauffés, récoltés à la main : Caroube (Kharoub), Sidr et Eucalyptus, en pots de 250 g. Un trio généreux pour découvrir la richesse des miels marocains."
      ,
      /* --- À propos --- */
      about_eyebrow: "À propos d'IBRAHIM",
      about_title: "Notre <em>histoire</em>",
      about_lead: "Depuis 2011, notre famille perpétue un savoir-faire apicole simple : prendre soin des abeilles, respecter les saisons et vous offrir un miel tel que la nature le fait.",
      about_visual_alt_main: "Apiculteur tenant un cadre de miel dans la forêt",
      about_visual_alt_small: "Rayons de miel dorés",
      about_stamp_top: "Depuis 2011",
      about_stamp_bottom: "Apiculteurs",
      about_manifesto_eyebrow: "Notre manifeste",
      about_manifesto_title: "Né d'une passion, <em>transmise avec amour.</em>",
      about_p1: "IBRAHIM est née d'une conviction : un bon miel n'a besoin de rien d'autre que des fleurs, des abeilles et du temps. Pas de sucre ajouté, pas de chauffage, pas d'arômes artificiels — jamais.",
      about_p2: "De nos premières ruches familiales au pied de l'Atlas à notre atelier de Marrakech, nous avons grandi sans jamais changer de méthode : des récoltes à taille humaine, des pots remplis à la main et une relation directe avec celles et ceux qui dégustent nos miels.",
      about_p3: "Aujourd'hui, plus de 120 ruches réparties sur sept terroirs nous permettent de proposer des miels aux caractères uniques, reflet fidèle de la biodiversité marocaine.",
      stat1_num: "15",
      stat1_label: "années de savoir-faire",
      stat2_num: "120",
      stat2_label: "ruches en activité",
      stat3_num: "07",
      stat3_label: "terroirs de récolte",
      stat4_num: "100 %",
      stat4_label: "miel naturel, sans additifs",
      about_values_eyebrow: "Nos engagements",
      about_values_title: "Ce qui nous <em>tient à cœur.</em>",
      value1_title: "Respect de l'abeille",
      value1_text: "Nous prélevons uniquement le surplus de miel, en laissant toujours aux colonies de quoi passer l'hiver.",
      value2_title: "Traçabilité totale",
      value2_text: "Chaque pot porte un numéro de lot : vous savez de quel rucher, de quelle saison et de quelle fleur il provient.",
      value3_title: "Savoir-faire artisanal",
      value3_text: "Extraction à froid, mise en pot manuelle, cristallisation naturelle respectée : rien n'est industrialisé.",
      value4_title: "Fierté locale",
      value4_text: "Nous travaillons avec des apiculteurs de nos régions et un artisan verrier marocain pour nos pots.",
      about_steps_eyebrow: "Notre parcours",
      about_steps_title: "Une aventure familiale, <em>étape par étape.</em>",
      step1_year: "2011",
      step1_title: "Les premières ruches",
      step1_text: "Ibrahim installe ses dix premières ruches familiales sur les contreforts de l'Atlas.",
      step2_year: "2016",
      step2_title: "Naissance de la marque",
      step2_text: "La récolte familiale devient IBRAHIM Natural Honey, avec une promesse : un miel brut, sans compromis.",
      step3_year: "2021",
      step3_title: "L'atelier de Marrakech",
      step3_text: "Ouverture de notre atelier de mise en pot et lancement des premiers coffrets cadeaux.",
      step4_year: "2026",
      step4_title: "Livraison partout au Maroc",
      step4_text: "Notre boutique en ligne voit le jour et nos miels partent chaque semaine vers les quatre coins du royaume.",
      gallery1_cap: "Nos ruches, au pied de l'Atlas",
      gallery2_cap: "Un miel récolté à la main",
      gallery3_cap: "Chaque pot est rempli avec soin",
      about_cta_eyebrow: "La dégustation",
      about_cta_title: "Goûtez la différence, <em>sans plus attendre.</em>",
      about_cta_text: "Explorez notre collection et choisissez le miel qui accompagnera vos petits-déjeuners, vos thés et vos plus belles tables.",
      about_cta_btn1: "Découvrir la collection",
      about_cta_btn2: "Nous contacter",
      /* --- Contact --- */
      contact_eyebrow: "Service client",
      contact_title: "Contactez-nous",
      contact_lead: "Une question sur nos miels, votre commande ou une livraison ? Écrivez-nous sur WhatsApp ou via le formulaire ci-dessous : nous répondons du lundi au samedi, de 9h à 19h.",
      ci_wa_title: "WhatsApp",
      ci_wa_hint: "Réponse rapide, du lundi au samedi",
      ci_phone_title: "Téléphone",
      ci_phone_hint: "Appels pendant les horaires d'ouverture",
      ci_email_title: "E-mail",
      ci_email_hint: "Réponse sous 24 h ouvrées",
      ci_address_title: "Atelier & boutique",
      ci_address_hint: "Visite sur rendez-vous uniquement",
      ci_hours_title: "Horaires",
      ci_hours_hint: "Fermé le dimanche",
      contact_aside_note: "Pour commander immédiatement, ajoutez vos produits au panier : vous finaliserez votre commande en ligne, envoyée directement sur WhatsApp.",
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
      faq1_q: "Quels sont les délais de livraison ?",
      faq1_a: "Les commandes sont expédiées sous 24 à 48 h ouvrées. La livraison prend ensuite 1 à 3 jours ouvrés selon votre ville (Marrakech et Casablanca : 24 h ; autres villes : 48 à 72 h).",
      faq2_q: "La livraison est-elle gratuite ?",
      faq2_a: "La livraison est offerte pour toute commande supérieure ou égale à 500 DH. En dessous de ce montant, des frais de livraison forfaitaires de 45 DH s'appliquent, partout au Maroc.",
      faq3_q: "Comment payer ma commande ?",
      faq3_a: "Vous pouvez payer en espèces à la livraison ou par virement bancaire. Nous confirmons ensemble le mode choisi sur WhatsApp avant l'expédition.",
      faq4_q: "Comment conserver mon miel ?",
      faq4_a: "Conservez vos pots à l'abri de la lumière et de la chaleur, entre 15 et 25 °C, avec un couvercle bien fermé. Un miel qui cristallise reste tout à fait naturel et consommable : un léger bain-marie tiède (moins de 40 °C) suffit à le rendre liquide.",
      /* --- Erreurs --- */
      err_name: "Merci d'indiquer votre nom complet (2 caractères minimum).",
      err_phone: "Merci d'indiquer un numéro marocain valide (ex. 06 12 34 56 78).",
      err_city: "Merci d'indiquer votre ville.",
      err_address: "Merci d'indiquer une adresse complète (rue, numéro, quartier).",
      err_email: "L'adresse e-mail semble incorrecte.",
      err_message: "Votre message doit contenir au moins 10 caractères.",
      /* --- Panier --- */
      cart_eyebrow: "Votre sélection",
      cart_title: "Mon panier",
      cart_lead: "Vérifiez vos produits, ajustez les quantités et finalisez votre commande en quelques secondes sur WhatsApp.",
      cart_empty_title: "Votre panier est encore vide",
      cart_empty_text: "Découvrez nos miels artisanaux et choisissez celui qui accompagnera vos prochaines dégustations.",
      cart_empty_btn: "Découvrir nos miels",
      cart_continue: "Continuer mes achats",
      cart_clear: "Vider le panier",
      cart_remove: "Retirer",
      summary_title: "Récapitulatif",
      summary_subtotal: "Sous-total",
      summary_shipping: "Livraison",
      shipping_free: "Offerte",
      summary_total: "Total",
      ship_remaining: "Encore {amount} pour profiter de la livraison offerte.",
      ship_unlocked: "Bravo, la livraison vous est offerte !",
      cart_checkout: "Passer la commande",
      cart_perk1: "Paiement à la livraison disponible",
      cart_perk2: "Emballage soigné et recyclable",
      cart_perk3: "Expédition sous 24 à 48 h",
      extras_title: "Ils iraient bien <em>avec votre panier.</em>",
      /* --- Commande --- */
      co_eyebrow: "Dernière étape",
      co_title: "Finaliser ma commande",
      co_lead: "Complétez vos coordonnées : votre commande sera envoyée sur WhatsApp pour une confirmation rapide et personnalisée. Aucun paiement en ligne n'est demandé.",
      co_step1: "Vos coordonnées",
      co_step1_sub: "Pour que nous puissions vous livrer et vous joindre facilement.",
      co_step2: "Mode de paiement",
      co_step2_sub: "Choisissez comment vous souhaitez régler votre commande.",
      form_address: "Adresse de livraison",
      ph_address: "Rue, numéro, quartier, étage…",
      form_city: "Ville",
      ph_city: "Ex. Marrakech, Casablanca, Rabat…",
      form_note: "Note (facultatif)",
      ph_note: "Instructions de livraison, message pour l'équipe…",
      pay_cod: "Paiement à la livraison",
      pay_cod_desc: "Vous réglez en espèces au livreur, à la réception de votre commande.",
      pay_bank: "Virement bancaire",
      pay_bank_desc: "Nous vous envoyons nos coordonnées bancaires sur WhatsApp avant l'expédition.",
      co_summary: "Votre commande",
      co_submit: "Envoyer ma commande sur WhatsApp",
      co_secure: "Vous recevrez une confirmation de notre équipe sur WhatsApp avant l'expédition.",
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
      topbar: "Free delivery from 500 DH · Cash on delivery anywhere in Morocco",
      nav_home: "Home",
      nav_products: "Our products",
      nav_about: "About us",
      nav_contact: "Contact",
      nav_cart: "Cart",
      brand_home_aria: "IBRAHIM Natural Honey — Home",
      nav_aria: "Main navigation",
      lang_group_aria: "Choose language",
      theme_to_dark: "Switch to night mode",
      theme_to_light: "Switch to day mode",
      cart_aria: "View my cart",
      menu_open: "Open menu",
      menu_close: "Close menu",
      brand_tagline: "The authenticity of nature in every drop.",
      wa_cta: "Order on WhatsApp",
      wa_generic: "WhatsApp",
      footer_desc: "100% natural honey, hand-harvested in the mountains and orchards of Morocco. From our hives to your table, with no added sugar and no heating.",
      footer_nav_title: "Explore",
      footer_honey_title: "Our honeys",
      footer_contact_title: "Contact us",
      footer_address: "Route de l'Ourika, Km 12, Marrakech, Morocco",
      footer_hours: "Mon – Sat: 9am – 7pm",
      hours_value: "Monday – Saturday: 9:00 am – 7:00 pm",
      footer_rights: "© 2026 IBRAHIM Natural Honey. All rights reserved.",
      footer_made: "Harvested with passion in Morocco",
      title_home: "IBRAHIM — Artisanal Natural Honey from Morocco",
      title_products: "Our products — IBRAHIM Natural Honey",
      title_about: "About us — IBRAHIM Natural Honey",
      title_contact: "Contact — IBRAHIM Natural Honey",
      title_cart: "My cart — IBRAHIM Natural Honey",
      title_checkout: "Complete my order — IBRAHIM Natural Honey",
      /* --- Shop --- */
      currency: "MAD",
      from_price: "From",
      add: "Add",
      quick_view: "Quick view",
      gallery_aria: "Product photos",
      close: "Close",
      reviews: "reviews",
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
      unit: "jar",
      /* --- Home: hero --- */
      hero_eyebrow: "Artisanal honey from Morocco",
      hero_title: "Pure honey, <em>from hive to table.</em>",
      hero_lead: "At IBRAHIM, every jar tells the story of a season and a terroir. From the hives of the Atlas to the orchards of the Haouz plain, we harvest 100% natural honey, with no added sugar and no heating.",
      hero_cta1: "Discover the collection",
      hero_cta2: "Our story",
      hero_stamp_top: "100%",
      hero_stamp_label: "Pure honey",
      hero_float_title: "Seasonal harvest",
      hero_float_text: "Traceable, batch by lot, from hive to jar.",
      hero_rating: "4.9/5",
      hero_proof_text: "over 600 delighted customers",
      hero_visual_alt: "Artisanal honey jar with a wooden dipper",
      /* --- Home: trust --- */
      trust1_title: "100% natural",
      trust1_text: "No added sugar, no additives, no colourings.",
      trust2_title: "Artisanal harvest",
      trust2_text: "Cold extraction, respectful of the bees.",
      trust3_title: "Free delivery",
      trust3_text: "On orders from 500 DH, anywhere in Morocco.",
      trust4_title: "Cash on delivery",
      trust4_text: "Pay in cash when your order arrives.",
      /* --- Home: collection --- */
      coll_eyebrow: "Our collection",
      coll_title: "Exceptional honeys, <em>each with its own terroir.</em>",
      coll_lead: "Six floral and mountain honeys, harvested through the seasons, and a gift box to discover them all. Choose your size: 250 g, 500 g or 1 kg.",
      coll_link: "View all products",
      /* --- Home: story --- */
      story_eyebrow: "Our story",
      story_title: "One family, <em>one apiary, one promise.</em>",
      story_p1: "It all began fifteen years ago with a few family hives at the foot of the Atlas Mountains. Ibrahim, a passionate beekeeper, passed on his craft and his love of nature to the whole household.",
      story_p2: "Even today we remain a human-scale workshop: every harvest is checked, and every jar is filled and labelled by hand in our Marrakech atelier.",
      story_check1: "Hand-harvested, never any forced swarming",
      story_check2: "Honey never heated or hot-filtered",
      story_check3: "Full traceability: terroir, season, batch",
      story_check4: "Recyclable glass jars, no plastic",
      story_badge_text: "years of artisanal craft",
      story_link: "Learn more about us",
      story_img_alt: "Frames of freshly harvested honeycomb",
      /* --- Home: craft --- */
      process_eyebrow: "Our craft",
      process_title: "From hive <em>to spoon.</em>",
      process_lead: "Four simple, demanding steps for honey that keeps all of its authenticity.",
      process1_title: "Respectful harvesting",
      process1_text: "Honey supers are only taken when the honey is fully ripe, always leaving the bees their winter reserve.",
      process2_title: "Cold extraction",
      process2_text: "Our honey is extracted mechanically at room temperature, with no pasteurisation, preserving its aromas and benefits.",
      process3_title: "Hand-jarred",
      process3_text: "Every jar is filled, weighed and labelled by hand. Natural crystallisation is never hidden.",
      process4_title: "Careful delivery",
      process4_text: "Your jars travel in protective, recyclable packaging, delivered to your door anywhere in Morocco.",
      /* --- Home: testimonials --- */
      testi_eyebrow: "Trusted by our customers",
      testi_title: "Delighted customers, <em>jar after jar.</em>",
      testi1_text: "The orange blossom honey is incredibly delicate. You can really taste real honey — nothing like supermarket jars. Fast delivery and careful packaging.",
      testi1_name: "Salma B.",
      testi1_role: "Casablanca",
      testi2_text: "I ordered the gift box for my mother and she loved it! The website is simple, ordering on WhatsApp is convenient, and the thyme honey is delicious.",
      testi2_name: "Youssef A.",
      testi2_role: "Rabat",
      testi3_text: "Outstanding quality and a very warm welcome. Euphorbia honey has become my morning ritual. I recommend them wholeheartedly.",
      testi3_name: "Imane E.",
      testi3_role: "Marrakech",
      /* --- Home: gift box --- */
      cta_eyebrow: "The trio gift set",
      cta_title: "Give a journey <em>to the heart of Morocco.</em>",
      cta_text: "Three 250 g raw honeys — Carob, Sidr and Eucalyptus — gathered in an elegant gift box. The perfect way to share the richness of Moroccan honey.",
      cta_note: "Free delivery on orders from 500 DH",
      cta_price: "300 MAD",
      cta_price_small: "the gift set",
      cta_btn: "Discover the trio",
      cta_img_alt: "IBRAHIM trio gift set: raw carob, sidr and eucalyptus honeys",
      /* --- Products --- */
      prod_eyebrow: "The IBRAHIM collection",
      prod_title: "Our products",
      prod_lead: "Floral, mountain and rare honeys, harvested in Morocco's most generous regions. Filter, compare, pick your size — and order in just a few clicks.",
      filter_all: "All",
      filter_floral: "Floral",
      filter_mountain: "Mountain",
      filter_rare: "Rare",
      filter_gift: "Gift boxes",
      sort_aria: "Sort products",
      sort_featured: "Recommended",
      sort_price_asc: "Price: low to high",
      sort_price_desc: "Price: high to low",
      sort_rating: "Top rated",
      results_zero: "0 products",
      results_one: "1 product",
      results_many: "{n} products",
      prod_empty_title: "No products in this category",
      prod_empty_text: "Try another filter to discover our other honeys.",
      prod_reset: "View all products",
      banner_title: "Hesitating between several honeys?",
      banner_text: "Tell us what you are looking for: taste, use, a gift… We will be happy to advise you on WhatsApp.",
      banner_btn: "Ask a question",
      cat_floral: "Floral honey",
      cat_mountain: "Mountain honey",
      cat_rare: "Rare honey",
      cat_gift: "Gift box",
      badge_bestseller: "Best-seller",
      badge_premium: "Premium",
      badge_rare: "Rare",
      badge_new: "New",
      badge_gift: "Gift box",
      badge_raw: "100% raw",
      fmt_250: "250 g",
      fmt_500: "500 g",
      fmt_1kg: "1 kg",
      fmt_trio: "Trio set 3 × 250 g",
      p_oranger_name: "Orange Blossom Honey",
      p_oranger_notes: "Floral, delicate, citrus notes",
      p_oranger_origin: "Haouz orchards – Marrakech",
      p_oranger_desc: "Harvested in spring from the orange groves around Marrakech, this pale, fragrant honey delights with its sweetness and floral notes. Perfect for sweetening tea, yogurt and pastries.",
      p_thym_name: "Thyme Honey",
      p_thym_notes: "Woody, intense, lightly spiced",
      p_thym_origin: "Middle Atlas – Azilal",
      p_thym_desc: "Bold and aromatic, our thyme honey is harvested high on the Azilal plateaus. Its frank, lingering flavour makes it a precious ally for herbal teas and the cold winter months.",
      p_euphorbe_name: "Euphorbia Honey",
      p_euphorbe_notes: "Robust, caramel, peppery finish",
      p_euphorbe_origin: "Souss – Essaouira",
      p_euphorbe_desc: "Made from the tiny euphorbia flowers of the Souss region, this dark amber honey is one of Morocco's rarest. Its creamy texture and robust, almost caramel-like taste make it a connoisseur's honey.",
      p_lavande_name: "Lavender Honey",
      p_lavande_notes: "Floral, fresh, camphor notes",
      p_lavande_origin: "Middle Atlas – Khenifra",
      p_lavande_desc: "Harvested at the height of summer from the lavender plateaus of Khenifra, this golden honey with a delicate scent soothes and refreshes. A treat on its own, on toast or in an infusion.",
      p_caroubier_name: "Carob Honey",
      p_caroubier_notes: "Malt, cocoa, woody sweetness",
      p_caroubier_origin: "Rif – Tangier",
      p_caroubier_desc: "This deep-brown autumn honey develops aromas of caramel, cocoa and toasted bread. Its woody sweetness pairs wonderfully with cheeses, pancakes and desserts.",
      p_foret_name: "Forest Honey",
      p_foret_notes: "Resinous, woody, intense",
      p_foret_origin: "Middle Atlas – Ifrane",
      p_foret_desc: "Deep in the cedar and oak forests of Ifrane, this dark honey surprises with its strength and resinous notes. An exceptional honey, rich and long-lasting on the palate.",
      p_trio_name: "Raw Honey Trio",
      p_trio_notes: "Carob · Sidr · Eucalyptus",
      p_trio_origin: "A selection of our terroirs",
      p_trio_desc: "Three raw, unfiltered and unheated honeys, harvested by hand: Carob (Kharoub), Sidr and Eucalyptus, in 250 g jars. A generous trio to discover the richness of Moroccan honey."
,
      /* --- About --- */
      about_eyebrow: "About IBRAHIM",
      about_title: "Our <em>story</em>",
      about_lead: "Since 2011, our family has kept a simple beekeeping craft alive: caring for the bees, respecting the seasons and offering you honey just as nature makes it.",
      about_visual_alt_main: "Beekeeper holding a honey frame in the forest",
      about_visual_alt_small: "Golden honeycomb frames",
      about_stamp_top: "Since 2011",
      about_stamp_bottom: "Beekeepers",
      about_manifesto_eyebrow: "Our manifesto",
      about_manifesto_title: "Born of a passion, <em>passed on with love.</em>",
      about_p1: "IBRAHIM was born from one belief: good honey needs nothing but flowers, bees and time. No added sugar, no heating, no artificial flavours — ever.",
      about_p2: "From our first family hives at the foot of the Atlas to our Marrakech atelier, we have grown without ever changing our methods: human-scale harvests, jars filled by hand and a direct relationship with the people who enjoy our honeys.",
      about_p3: "Today, more than 120 hives across seven terroirs allow us to offer honeys with unique characters, a faithful reflection of Morocco's biodiversity.",
      stat1_num: "15",
      stat1_label: "years of craft",
      stat2_num: "120",
      stat2_label: "active hives",
      stat3_num: "07",
      stat3_label: "harvest terroirs",
      stat4_num: "100%",
      stat4_label: "natural honey, no additives",
      about_values_eyebrow: "Our commitments",
      about_values_title: "What we <em>stand for.</em>",
      value1_title: "Respect for the bees",
      value1_text: "We only take the surplus honey, always leaving the colonies enough to make it through winter.",
      value2_title: "Full traceability",
      value2_text: "Every jar carries a batch number: you know which apiary, which season and which flower it comes from.",
      value3_title: "Artisanal craft",
      value3_text: "Cold extraction, hand-jarring and natural crystallisation respected: nothing is industrialised.",
      value4_title: "Local pride",
      value4_text: "We work with beekeepers from our regions and a Moroccan glass artisan for our jars.",
      about_steps_eyebrow: "Our journey",
      about_steps_title: "A family adventure, <em>step by step.</em>",
      step1_year: "2011",
      step1_title: "The first hives",
      step1_text: "Ibrahim sets up his first ten family hives on the foothills of the Atlas Mountains.",
      step2_year: "2016",
      step2_title: "The brand is born",
      step2_text: "The family harvest becomes IBRAHIM Natural Honey, with one promise: raw honey, no compromises.",
      step3_year: "2021",
      step3_title: "The Marrakech atelier",
      step3_text: "Our jarring atelier opens and the first gift boxes are launched.",
      step4_year: "2026",
      step4_title: "Delivery across Morocco",
      step4_text: "Our online shop opens and our honeys ship every week to every corner of the kingdom.",
      gallery1_cap: "Our hives, at the foot of the Atlas",
      gallery2_cap: "Honey harvested by hand",
      gallery3_cap: "Every jar is filled with care",
      about_cta_eyebrow: "The tasting",
      about_cta_title: "Taste the difference, <em>without delay.</em>",
      about_cta_text: "Explore our collection and choose the honey that will accompany your breakfasts, your teas and your finest tables.",
      about_cta_btn1: "Discover the collection",
      about_cta_btn2: "Contact us",
      /* --- Contact --- */
      contact_eyebrow: "Customer care",
      contact_title: "Contact us",
      contact_lead: "A question about our honeys, your order or a delivery? Write to us on WhatsApp or through the form below: we reply Monday to Saturday, 9 am to 7 pm.",
      ci_wa_title: "WhatsApp",
      ci_wa_hint: "Quick reply, Monday to Saturday",
      ci_phone_title: "Phone",
      ci_phone_hint: "Calls during opening hours",
      ci_email_title: "E-mail",
      ci_email_hint: "Reply within 24 working hours",
      ci_address_title: "Atelier & shop",
      ci_address_hint: "Visit by appointment only",
      ci_hours_title: "Opening hours",
      ci_hours_hint: "Closed on Sunday",
      contact_aside_note: "To order right away, add your products to the cart: you will complete your order online and send it straight to WhatsApp.",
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
      faq1_q: "What are the delivery times?",
      faq1_a: "Orders are dispatched within 24 to 48 working hours. Delivery then takes 1 to 3 working days depending on your city (Marrakech and Casablanca: 24 h; other cities: 48 to 72 h).",
      faq2_q: "Is delivery free?",
      faq2_a: "Delivery is free on all orders of 500 DH or more. Below that amount, a flat delivery fee of 45 DH applies, anywhere in Morocco.",
      faq3_q: "How can I pay for my order?",
      faq3_a: "You can pay cash on delivery or by bank transfer. We confirm the chosen method together on WhatsApp before dispatch.",
      faq4_q: "How should I store my honey?",
      faq4_a: "Keep your jars away from light and heat, between 15 and 25 °C, with the lid tightly closed. Honey that crystallises is still completely natural and safe to eat: a gentle warm water bath (below 40 °C) is enough to make it liquid again.",
      /* --- Errors --- */
      err_name: "Please enter your full name (at least 2 characters).",
      err_phone: "Please enter a valid Moroccan phone number (e.g. 06 12 34 56 78).",
      err_city: "Please enter your city.",
      err_address: "Please enter a full address (street, number, district).",
      err_email: "This e-mail address seems incorrect.",
      err_message: "Your message must contain at least 10 characters.",
      /* --- Cart --- */
      cart_eyebrow: "Your selection",
      cart_title: "My cart",
      cart_lead: "Check your products, adjust the quantities and complete your order in seconds on WhatsApp.",
      cart_empty_title: "Your cart is still empty",
      cart_empty_text: "Discover our artisanal honeys and choose the one that will accompany your next tastings.",
      cart_empty_btn: "Discover our honeys",
      cart_continue: "Continue shopping",
      cart_clear: "Empty cart",
      cart_remove: "Remove",
      summary_title: "Order summary",
      summary_subtotal: "Subtotal",
      summary_shipping: "Delivery",
      shipping_free: "Free",
      summary_total: "Total",
      ship_remaining: "Only {amount} to go for free delivery.",
      ship_unlocked: "Well done — delivery is on us!",
      cart_checkout: "Proceed to checkout",
      cart_perk1: "Cash on delivery available",
      cart_perk2: "Careful, recyclable packaging",
      cart_perk3: "Dispatched within 24 to 48 h",
      extras_title: "They would go well <em>with your order.</em>",
      /* --- Checkout --- */
      co_eyebrow: "Last step",
      co_title: "Complete my order",
      co_lead: "Fill in your details: your order will be sent on WhatsApp for a quick, personal confirmation. No online payment is required.",
      co_step1: "Your details",
      co_step1_sub: "So we can deliver to you and easily get in touch.",
      co_step2: "Payment method",
      co_step2_sub: "Choose how you would like to pay for your order.",
      form_address: "Delivery address",
      ph_address: "Street, number, district, floor…",
      form_city: "City",
      ph_city: "E.g. Marrakech, Casablanca, Rabat…",
      form_note: "Note (optional)",
      ph_note: "Delivery instructions, message for the team…",
      pay_cod: "Cash on delivery",
      pay_cod_desc: "You pay the courier in cash when your order arrives.",
      pay_bank: "Bank transfer",
      pay_bank_desc: "We send you our bank details on WhatsApp before dispatch.",
      co_summary: "Your order",
      co_submit: "Send my order on WhatsApp",
      co_secure: "You will receive a confirmation from our team on WhatsApp before dispatch.",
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
      topbar: "توصيل مجاني ابتداءً من 500 درهم · الدفع عند الاستلام في جميع أنحاء المغرب",
      nav_home: "الرئيسية",
      nav_products: "منتجاتنا",
      nav_about: "من نحن",
      nav_contact: "اتصل بنا",
      nav_cart: "السلة",
      brand_home_aria: "IBRAHIM Natural Honey — الصفحة الرئيسية",
      nav_aria: "التنقل الرئيسي",
      lang_group_aria: "اختر اللغة",
      theme_to_dark: "تفعيل الوضع الليلي",
      theme_to_light: "التبديل إلى الوضع النهاري",
      cart_aria: "عرض سلة التسوق",
      menu_open: "فتح القائمة",
      menu_close: "إغلاق القائمة",
      brand_tagline: "أصالة الطبيعة في كل قطرة.",
      wa_cta: "اطلب عبر واتساب",
      wa_generic: "واتساب",
      footer_desc: "عسل طبيعي 100٪، يُجنى يدوياً من جبال المغرب وبساتينه. من خلايانا إلى مائدتكم، دون سكر مضاف ولا تسخين.",
      footer_nav_title: "تصفح الموقع",
      footer_honey_title: "أعسالنا",
      footer_contact_title: "تواصل معنا",
      footer_address: "طريق أوريكا، الكيلومتر 12، مراكش، المغرب",
      footer_hours: "الاثنين – السبت: 9 صباحاً – 7 مساءً",
      hours_value: "الاثنين – السبت: 9:00 – 19:00",
      footer_rights: "© 2026 IBRAHIM Natural Honey. جميع الحقوق محفوظة.",
      footer_made: "يُجنى بشغف في المغرب",
      title_home: "IBRAHIM — عسل مغربي طبيعي حر",
      title_products: "منتجاتنا — IBRAHIM Natural Honey",
      title_about: "من نحن — IBRAHIM Natural Honey",
      title_contact: "اتصل بنا — IBRAHIM Natural Honey",
      title_cart: "سلة التسوق — IBRAHIM Natural Honey",
      title_checkout: "إتمام الطلب — IBRAHIM Natural Honey",
      /* --- المتجر --- */
      currency: "د.م.",
      from_price: "من",
      add: "أضف",
      quick_view: "نظرة سريعة",
      gallery_aria: "صور المنتج",
      close: "إغلاق",
      reviews: "تقييم",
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
      unit: "للبرطمان",
      /* --- الرئيسية: الواجهة --- */
      hero_eyebrow: "عسل مغربي أصيل",
      hero_title: "عسل حر، <em>من الخلية إلى مائدتكم.</em>",
      hero_lead: "في IBRAHIM، كل برطمان يحكي قصة فصل وأرض. من خلايا الأطلس إلى بساتين الحوز، نجني عسلاً طبيعياً 100٪، دون سكر مضاف ولا تسخين.",
      hero_cta1: "اكتشف تشكيلتنا",
      hero_cta2: "قصتنا",
      hero_stamp_top: "100٪",
      hero_stamp_label: "عسل حر",
      hero_float_title: "جني الموسم",
      hero_float_text: "قابل للتتبع، دفعة بدفعة، من الخلية إلى البرطمان.",
      hero_rating: "4.9/5",
      hero_proof_text: "أكثر من 600 زبون راضٍ",
      hero_visual_alt: "برطمان عسل أصيل مع عود خشبي",
      /* --- الرئيسية: الثقة --- */
      trust1_title: "طبيعي 100٪",
      trust1_text: "بدون سكر مضاف، بدون إضافات، بدون أصباغ.",
      trust2_title: "جني حرفي",
      trust2_text: "استخراج على البارد، باحترام تام للنحل.",
      trust3_title: "توصيل مجاني",
      trust3_text: "ابتداءً من 500 درهم، لجميع مدن المغرب.",
      trust4_title: "الدفع عند الاستلام",
      trust4_text: "ادفع نقداً عند استلام طلبكم.",
      /* --- الرئيسية: التشكيلة --- */
      coll_eyebrow: "تشكيلتنا",
      coll_title: "أعسال استثنائية، <em>لكل منها أرضها ونكهتها.</em>",
      coll_lead: "ستة أعسال زهرية وجبلية، تُجنى على مدار الفصول، وعلبة هدية لاكتشافها جميعاً. اختر الحجم الذي يناسبك: 250 غ، 500 غ أو 1 كغ.",
      coll_link: "عرض جميع المنتجات",
      /* --- الرئيسية: القصة --- */
      story_eyebrow: "قصتنا",
      story_title: "عائلة واحدة، <em>منحل واحد، ووعد.</em>",
      story_p1: "بدأت الحكاية قبل خمسة عشر عاماً، ببضع خلايا عائلية عند سفوح جبال الأطلس. إبراهيم، النحّال الشغوف، ورّث حرفته وحبه للطبيعة لكل أفراد البيت.",
      story_p2: "وما زلنا إلى اليوم نعمل على مقاس الإنسان: كل جني يُفحص، وكل برطمان يُملأ ويُوسم يدوياً في ورشتنا بمراكش.",
      story_check1: "جني يدوي، دون إجهاد للنحل",
      story_check2: "عسل غير مُسخّن وغير مُرشّح حرارياً",
      story_check3: "تتبع كامل: الأرض، الموسم، الدفعة",
      story_check4: "برطمانات زجاجية قابلة لإعادة التدوير، بدون بلاستيك",
      story_badge_text: "سنة من الخبرة الحرفية",
      story_link: "تعرّفوا علينا أكثر",
      story_img_alt: "إطارات عسل طازج بعد الجني",
      /* --- الرئيسية: الحرفة --- */
      process_eyebrow: "حرفتنا",
      process_title: "من الخلية <em>إلى ملعقتكم.</em>",
      process_lead: "أربع خطوات بسيطة ودقيقة، لعسل يحتفظ بكل أصالته.",
      process1_title: "جني مسؤول",
      process1_text: "لا نجني العسل إلا عندما ينضج تماماً، مع ترك مخزون كافٍ للنحل طوال فصل الشتاء.",
      process2_title: "استخراج على البارد",
      process2_text: "نستخرج العسل آلياً في درجة حرارة الغرفة، دون بسترة، للحفاظ على نكهاته ومنافعه.",
      process3_title: "تعبئة حرفية",
      process3_text: "كل برطمان يُملأ ويُوزن ويُوسم يدوياً. التبلور الطبيعي لا نخفيه أبداً.",
      process4_title: "توصيل بعناية",
      process4_text: "تسافر برطماناتكم في تغليف واقٍ وقابل لإعادة التدوير، وتصل إلى بابكم في جميع أنحاء المغرب.",
      /* --- الرئيسية: آراء الزبناء --- */
      testi_eyebrow: "ثقة زبنائنا",
      testi_title: "زبناء راضون، <em>برطماناً بعد برطمان.</em>",
      testi1_text: "عسل زهر البرتقال رقيق بشكل مدهش. تُحسّ فيه طعم العسل الحقيقي، لا يُقارن بعسل المتاجر. التوصيل سريع والتغليف متقن.",
      testi1_name: "سلمى ب.",
      testi1_role: "الدار البيضاء",
      testi2_text: "طلبت علبة الهدية لأمي فأعجبتها كثيراً! الموقع بسيط، والطلب عبر واتساب مريح، وعسل الزعتر لذيذ.",
      testi2_name: "يوسف أ.",
      testi2_role: "الرباط",
      testi3_text: "منتجات ذات جودة عالية واستقبال دافئ جداً. عسل الدغموس أصبح طقساً صباحياً عندي. أنصح به دون تردد.",
      testi3_name: "إيمان ع.",
      testi3_role: "مراكش",
      /* --- الرئيسية: علبة الهدية --- */
      cta_eyebrow: "طقم العسل الثلاثي",
      cta_title: "أهدِ رحلة <em>إلى قلب المغرب.</em>",
      cta_text: "ثلاثة أعسال خام من 250 غ — الخرنوب، السدر والأوكاليبتوس — في علبة هدية أنيقة. الفكرة المثالية لاكتشاف غنى العسل المغربي.",
      cta_note: "توصيل مجاني ابتداءً من 500 درهم",
      cta_price: "300 د.م.",
      cta_price_small: "الطقم",
      cta_btn: "اكتشف الطقم",
      cta_img_alt: "طقم IBRAHIM الثلاثي: عسل خام بالخرنوب والسدر والأوكاليبتوس",
      /* --- المنتجات --- */
      prod_eyebrow: "تشكيلة IBRAHIM",
      prod_title: "منتجاتنا",
      prod_lead: "أعسال زهرية وجبلية ونادرة، تُجنى من أسخى جهات المغرب. صنّف، قارن، اختر الحجم — واطلب ببضع نقرات.",
      filter_all: "الكل",
      filter_floral: "زهري",
      filter_mountain: "جبلي",
      filter_rare: "نادر",
      filter_gift: "علب هدايا",
      sort_aria: "ترتيب المنتجات",
      sort_featured: "الأنسب لكم",
      sort_price_asc: "السعر: من الأقل إلى الأعلى",
      sort_price_desc: "السعر: من الأعلى إلى الأقل",
      sort_rating: "الأعلى تقييماً",
      results_zero: "0 منتج",
      results_one: "منتج واحد",
      results_many: "{n} منتجات",
      prod_empty_title: "لا توجد منتجات في هذه الفئة",
      prod_empty_text: "جرّب تصنيفاً آخر لاكتشاف بقية أعسالنا.",
      prod_reset: "عرض جميع المنتجات",
      banner_title: "متحيّر بين عدة أعسال؟",
      banner_text: "أخبرنا بما تبحث عنه: المذاق، الاستعمال، أم هدية… يسعدنا نصحك عبر واتساب.",
      banner_btn: "اطرح سؤالاً",
      cat_floral: "عسل زهري",
      cat_mountain: "عسل جبلي",
      cat_rare: "عسل نادر",
      cat_gift: "علبة هدية",
      badge_bestseller: "الأكثر مبيعاً",
      badge_premium: "فاخر",
      badge_rare: "نادر",
      badge_new: "جديد",
      badge_gift: "هدية",
      badge_raw: "خام 100%",
      fmt_250: "250 غ",
      fmt_500: "500 غ",
      fmt_1kg: "1 كغ",
      fmt_trio: "طقم 3 × 250 غ",
      p_oranger_name: "عسل زهر البرتقال",
      p_oranger_notes: "زهري، رقيق، بنفحات الحمضيات",
      p_oranger_origin: "بساتين الحوز – مراكش",
      p_oranger_desc: "يُجنى في الربيع من بساتين البرتقال حول مراكش، ويتميز هذا العسل الفاتح العطر بحلاوته ونفحاته الزهرية. مثالي لتحلية الشاي والزبادي والحلويات.",
      p_thym_name: "عسل الزعتر",
      p_thym_notes: "خشبي، قوي، بحدة خفيفة",
      p_thym_origin: "الأطلس المتوسط – أزيلال",
      p_thym_desc: "قوي وعطري، يُجنى عسل الزعتر من مرتفعات أزيلال. مذاقه الصريح الذي يدوم طويلاً يجعله حليفاً ثميناً لمنقوعات الأعشاب ولأيام البرد.",
      p_euphorbe_name: "عسل الدغموس",
      p_euphorbe_notes: "قوي، بنكهة الكراميل ولمسة فلفلية",
      p_euphorbe_origin: "سوس – الصويرة",
      p_euphorbe_desc: "يُستخرج من أزهار الدغموس الصغيرة بجهة سوس، ويُعد من أندر الأعسال المغربية. قوامه الكريمي ومذاقه القوي الذي يقارب الكراميل يجعلانه عسل الخبراء.",
      p_lavande_name: "عسل الخزامى",
      p_lavande_notes: "زهري، منعش، بلمسة كافورية",
      p_lavande_origin: "الأطلس المتوسط – خنيفرة",
      p_lavande_desc: "يُجنى في عز الصيف من هضاب الخزامى بخنيفرة، هذا العسل الذهبي بعطره الرقيق يهدّئ وينعش. لذيذ يُتناول وحده أو مع الخبز أو في منقوع الأعشاب.",
      p_caroubier_name: "عسل الخروب",
      p_caroubier_notes: "شعير، كاكاو، حلاوة خشبية",
      p_caroubier_origin: "الريف – طنجة",
      p_caroubier_desc: "عسل خريفي بلون بني عميق، تتفتح فيه نكهات الكراميل والكاكاو والخبز المحمص. حلاوته الخشبية ترافق الأجبان والفطائر والحلويات بشكل رائع.",
      p_foret_name: "عسل الغابة",
      p_foret_notes: "راتنجي، خشبي، قوي",
      p_foret_origin: "الأطلس المتوسط – إفران",
      p_foret_desc: "في قلب غابات الأرز والبلوط بإفران، يفاجئ هذا العسل الداكن بقوته ونفحاته الراتنجية. عسل استثنائي، غني وطويل الأثر في الفم.",
      p_trio_name: "ثلاثي العسل الخام",
      p_trio_notes: "الخرنوب · السدر · الأوكاليبتوس",
      p_trio_origin: "مختارة من أجود جهاتنا",
      p_trio_desc: "ثلاثة أعسال خام، غير مُرشّحة ولا مُسخّنة، تُجنى يدوياً: الخرنوب (الكاروب)، السدر والأوكاليبتوس، في برطمانات 250 غ. تشكيلة كريمة لاكتشاف غنى العسل المغربي."
,
      /* --- من نحن --- */
      about_eyebrow: "عن IBRAHIM",
      about_title: "قصتنا",
      about_lead: "منذ 2011، تحافظ عائلتنا على حرفة نحل بسيطة: العناية بالنحل، احترام الفصول، وتقديم عسل كما تصنعه الطبيعة تماماً.",
      about_visual_alt_main: "نحّال يحمل إطار عسل داخل الغابة",
      about_visual_alt_small: "إطارات عسل ذهبية",
      about_stamp_top: "منذ 2011",
      about_stamp_bottom: "نحّالون",
      about_manifesto_eyebrow: "بياننا",
      about_manifesto_title: "وُلد من شغف، <em>ووُورث بحب.</em>",
      about_p1: "وُلد IBRAHIM من قناعة راسخة: العسل الجيد لا يحتاج إلا إلى أزهار ونحل ووقت. لا سكر مضاف، لا تسخين، ولا منكهات صناعية — أبداً.",
      about_p2: "من أول خلايانا العائلية عند سفوح الأطلس إلى ورشتنا بمراكش، كبرنا دون أن نغيّر طريقتنا: جني بمقاس الإنسان، برطمانات تُملأ يدوياً، وعلاقة مباشرة مع كل من يتذوق أعسالنا.",
      about_p3: "اليوم، أكثر من 120 خلية موزعة على سبع جهات تتيح لنا تقديم أعسال بطابع فريد، تعكس بصدق تنوع المغرب البيئي.",
      stat1_num: "15",
      stat1_label: "سنة من الخبرة",
      stat2_num: "120",
      stat2_label: "خلية نحل نشيطة",
      stat3_num: "07",
      stat3_label: "جهات للجني",
      stat4_num: "100٪",
      stat4_label: "عسل طبيعي بدون إضافات",
      about_values_eyebrow: "التزاماتنا",
      about_values_title: "ما <em>نؤمن به.</em>",
      value1_title: "احترام النحلة",
      value1_text: "لا نأخذ إلا فائض العسل، مع ترك ما يكفي الخلايا لتجاوز فصل الشتاء.",
      value2_title: "تتبع كامل",
      value2_text: "كل برطمان يحمل رقم دفعة: تعرف من أي منحل وأي فصل وأي زهرة جاء.",
      value3_title: "حرفة أصيلة",
      value3_text: "استخراج على البارد، تعبئة يدوية، واحترام للتبلور الطبيعي: لا شيء صناعي.",
      value4_title: "اعتزاز محلي",
      value4_text: "نعمل مع نحّالين من جهاتنا ومع صانع زجاج مغربي لبرطماناتنا.",
      about_steps_eyebrow: "مسيرتنا",
      about_steps_title: "مغامرة عائلية، <em>خطوة بخطوة.</em>",
      step1_year: "2011",
      step1_title: "أولى الخلايا",
      step1_text: "نصب إبراهيم أول عشر خلايا عائلية على سفوح جبال الأطلس.",
      step2_year: "2016",
      step2_title: "ميلاد العلامة",
      step2_text: "تحوّل الجني العائلي إلى IBRAHIM Natural Honey، بوعد واحد: عسل خام بلا تنازلات.",
      step3_year: "2021",
      step3_title: "ورشة مراكش",
      step3_text: "افتتاح ورشة التعبئة وإطلاق أولى علب الهدايا.",
      step4_year: "2026",
      step4_title: "التوصيل إلى كل المغرب",
      step4_text: "انطلاق متجرنا الإلكتروني، وأصبحت أعسالنا تُشحن كل أسبوع إلى جميع جهات المملكة.",
      gallery1_cap: "خلايانا عند سفوح الأطلس",
      gallery2_cap: "عسل يُجنى يدوياً",
      gallery3_cap: "كل برطمان يُملأ بعناية",
      about_cta_eyebrow: "التذوق",
      about_cta_title: "تذوقوا الفرق، <em>دون تأخير.</em>",
      about_cta_text: "تصفحوا تشكيلتنا واختاروا العسل الذي سيرافق فطوركم وشايكم وأجمل موائدكم.",
      about_cta_btn1: "اكتشف التشكيلة",
      about_cta_btn2: "اتصل بنا",
      /* --- اتصل بنا --- */
      contact_eyebrow: "خدمة الزبناء",
      contact_title: "اتصل بنا",
      contact_lead: "سؤال عن أعسالنا أو طلبكم أو التوصيل؟ راسلونا عبر واتساب أو عبر النموذج أدناه: نجيبكم من الاثنين إلى السبت، من 9 صباحاً إلى 7 مساءً.",
      ci_wa_title: "واتساب",
      ci_wa_hint: "رد سريع، من الاثنين إلى السبت",
      ci_phone_title: "الهاتف",
      ci_phone_hint: "اتصلوا خلال ساعات العمل",
      ci_email_title: "البريد الإلكتروني",
      ci_email_hint: "رد خلال 24 ساعة عمل",
      ci_address_title: "الورشة والمتجر",
      ci_address_hint: "الزيارة بموعد مسبق فقط",
      ci_hours_title: "ساعات العمل",
      ci_hours_hint: "مغلق يوم الأحد",
      contact_aside_note: "للطلب الفوري، أضف منتجاتك إلى السلة: ستُتم طلبك عبر الموقع ويُرسل مباشرة إلى واتساب.",
      form_title: "أرسل لنا رسالة",
      form_intro: "املأ هذا النموذج: ستُفتح رسالتك مباشرة في واتساب، جاهزة للإرسال.",
      form_name: "الاسم الكامل",
      form_phone: "الهاتف",
      form_email: "البريد الإلكتروني (اختياري)",
      form_subject: "الموضوع",
      form_message: "رسالتك",
      ph_name: "اسمك الشخصي والعائلي",
      ph_phone: "+212 6 12 34 56 78",
      ph_email: "you@example.com",
      ph_message: "كيف يمكننا مساعدتك؟",
      subj_order: "سؤال عن طلب",
      subj_product: "استشارة حول منتج",
      subj_delivery: "التوصيل والدفع",
      subj_other: "طلب آخر",
      contact_submit: "أرسل عبر واتساب",
      contact_privacy: "تبقى معلوماتك سرية ولا تُستعمل إلا للرد عليك.",
      contact_success: "رسالتك جاهزة! يُفتح واتساب في نافذة جديدة.",
      contact_success_link: "اضغط هنا إن لم يحدث ذلك.",
      faq_eyebrow: "أسئلة شائعة",
      faq_title: "هل لديكم <em>سؤال؟</em>",
      faq1_q: "ما هي مدة التوصيل؟",
      faq1_a: "تُشحن الطلبات خلال 24 إلى 48 ساعة عمل. يستغرق التوصيل بعدها من يوم إلى ثلاثة أيام عمل حسب مدينتكم (مراكش والدار البيضاء: 24 ساعة؛ المدن الأخرى: 48 إلى 72 ساعة).",
      faq2_q: "هل التوصيل مجاني؟",
      faq2_a: "التوصيل مجاني لكل طلب يساوي أو يفوق 500 درهم. دون هذا المبلغ، تُطبق رسوم توصيل ثابتة قدرها 45 درهماً، في جميع أنحاء المغرب.",
      faq3_q: "كيف أدفع ثمن طلبي؟",
      faq3_a: "يمكنكم الدفع نقداً عند الاستلام أو عبر التحويل البنكي. نؤكد معكم الطريقة المختارة عبر واتساب قبل الشحن.",
      faq4_q: "كيف أحفظ العسل؟",
      faq4_a: "احفظوا البرطمانات بعيداً عن الضوء والحرارة، بين 15 و25 درجة مئوية، مع إغلاق الغطاء جيداً. العسل الذي يتبلور يبقى طبيعياً تماماً وصالحاً للأكل: حمام مائي دافئ خفيف (أقل من 40 درجة) يكفي لإعادته سائلاً.",
      /* --- الأخطاء --- */
      err_name: "المرجو إدخال اسمك الكامل (حرفان على الأقل).",
      err_phone: "المرجو إدخال رقم هاتف مغربي صحيح (مثال: 06 12 34 56 78).",
      err_city: "المرجو إدخال مدينتكم.",
      err_address: "المرجو إدخال عنوان كامل (الشارع، الرقم، الحي).",
      err_email: "يبدو أن البريد الإلكتروني غير صحيح.",
      err_message: "يجب أن تحتوي رسالتك على 10 أحرف على الأقل.",
      /* --- السلة --- */
      cart_eyebrow: "اختياراتكم",
      cart_title: "سلة التسوق",
      cart_lead: "تحققوا من منتجاتكم، عدّلوا الكميات، وأتموا طلبكم في ثوانٍ عبر واتساب.",
      cart_empty_title: "سلتكم فارغة حالياً",
      cart_empty_text: "اكتشفوا أعسالنا الحرفية واختاروا ما سيرافق تذوقكم القادم.",
      cart_empty_btn: "اكتشف أعسالنا",
      cart_continue: "مواصلة التسوق",
      cart_clear: "إفراغ السلة",
      cart_remove: "إزالة",
      summary_title: "ملخص الطلب",
      summary_subtotal: "المجموع الفرعي",
      summary_shipping: "التوصيل",
      shipping_free: "مجاني",
      summary_total: "المجموع",
      ship_remaining: "بقي {amount} للاستفادة من التوصيل المجاني.",
      ship_unlocked: "مبروك، التوصيل مجاني!",
      cart_checkout: "إتمام الطلب",
      cart_perk1: "الدفع عند الاستلام متاح",
      cart_perk2: "تغليف متقن وقابل لإعادة التدوير",
      cart_perk3: "الشحن خلال 24 إلى 48 ساعة",
      extras_title: "ستليق جيداً <em>مع سلتكم.</em>",
      /* --- إتمام الطلب --- */
      co_eyebrow: "الخطوة الأخيرة",
      co_title: "إتمام طلبي",
      co_lead: "أكملوا معلوماتكم: سيُرسل طلبكم عبر واتساب لتأكيد سريع وشخصي. لا حاجة لأي دفع إلكتروني.",
      co_step1: "معلوماتكم",
      co_step1_sub: "حتى نتمكن من التوصيل إليكم والتواصل معكم بسهولة.",
      co_step2: "طريقة الدفع",
      co_step2_sub: "اختاروا كيف تودون أداء ثمن طلبكم.",
      form_address: "عنوان التوصيل",
      ph_address: "الشارع، الرقم، الحي، الطابق…",
      form_city: "المدينة",
      ph_city: "مثال: مراكش، الدار البيضاء، الرباط…",
      form_note: "ملاحظة (اختياري)",
      ph_note: "تعليمات التوصيل، رسالة للفريق…",
      pay_cod: "الدفع عند الاستلام",
      pay_cod_desc: "تدفعون نقداً لعامل التوصيل عند استلام الطلب.",
      pay_bank: "التحويل البنكي",
      pay_bank_desc: "نرسل لكم معلوماتنا البنكية عبر واتساب قبل الشحن.",
      co_summary: "طلبكم",
      co_submit: "أرسل طلبي عبر واتساب",
      co_secure: "ستتوصلون بتأكيد من فريقنا عبر واتساب قبل الشحن.",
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
  let catalogState = { filter: 'all', sort: 'featured' };
  let modalState = { id: null, variantKey: null, qty: 1, imgIndex: 0 };
  let modalEl = null;
  let lastOrder = null;
  let checkoutView = 'empty';
  let checkoutDraft = { name: '', phone: '', city: '', address: '', note: '', payment: 'cod' };
  let checkoutErrors = {};
  let contactErrors = {};
  let revealObserver = null;
  const CHECKOUT_FILTERS = ['all', 'floral', 'mountain', 'rare', 'gift'];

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

  function formatRating(n) {
    const s = Number(n).toFixed(1);
    return currentLang === 'fr' ? s.replace('.', ',') : s;
  }

  function findProduct(id) {
    for (let i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }

  function findVariant(product, key) {
    if (!product) return null;
    return product.variants.find(function (v) { return v.key === key; }) || product.variants[0];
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
    const freeShipping = subtotal >= CONFIG.freeShippingThreshold && subtotal > 0;
    const shipping = subtotal === 0 ? 0 : freeShipping ? 0 : CONFIG.shippingFee;
    const remaining = Math.max(0, CONFIG.freeShippingThreshold - subtotal);
    return { items: items, subtotal: subtotal, count: count, shipping: shipping, total: subtotal + shipping, freeShipping: freeShipping, remaining: remaining };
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

  function shipProgressHTML(d) {
    const pct = Math.min(100, Math.round((d.subtotal / CONFIG.freeShippingThreshold) * 100));
    const text = d.freeShipping ? t('ship_unlocked') : t('ship_remaining').replace('{amount}', formatPrice(d.remaining));
    return '<div class="ship-progress' + (d.freeShipping ? ' is-free' : '') + '"><span>' + esc(text) + '</span>' +
      '<div class="ship-progress__bar" aria-hidden="true"><div class="ship-progress__fill" style="width:' + pct + '%"></div></div></div>';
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
        '<div class="topbar"><div class="container topbar__inner"><span class="topbar__dot" aria-hidden="true"></span><p>' + esc(t('topbar')) + '</p><span class="topbar__dot" aria-hidden="true"></span></div></div>' +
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
            '<nav class="mobile-nav" aria-label="' + esc(t('nav_aria')) + '">' + mobileLinks +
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
      const honeyIds = ['oranger', 'thym', 'euphorbe', 'lavande', 'trio'];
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
                '<a href="' + esc(CONFIG.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram">' + icon('instagram') + '</a>' +
                '<a href="' + esc(CONFIG.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook">' + icon('facebook') + '</a>' +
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
                '<li>' + icon('mail') + '<a href="mailto:' + esc(CONFIG.email) + '">' + esc(CONFIG.email) + '</a></li>' +
                '<li>' + icon('clock') + '<span>' + esc(t('footer_hours')) + '</span></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="container site-footer__bottom">' +
            '<span>' + esc(t('footer_rights')) + '</span>' +
            '<span>' + esc(t('footer_made')) + '</span>' +
          '</div>' +
        '</footer>' +
        '<a class="wa-fab" href="' + waLink('') + '" target="_blank" rel="noopener" aria-label="' + esc(t('wa_generic')) + '">' + icon('whatsapp') + '</a>';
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
      else if (key === 'email') el.textContent = CONFIG.email;
    });
    document.querySelectorAll('[data-config-href]').forEach(function (a) {
      const key = a.dataset.configHref;
      if (key === 'phone') a.href = CONFIG.phoneHref;
      else if (key === 'email') a.href = 'mailto:' + CONFIG.email;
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
    const goldBadge = p.badge === 'badge_bestseller' || p.badge === 'badge_premium';
    const badge = p.badge ? '<span class="product-card__badge"><span class="badge' + (goldBadge ? ' badge--gold' : '') + '">' + esc(t(p.badge)) + '</span></span>' : '';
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
        '<div class="product-card__meta"><span>' + esc(t('cat_' + p.cat)) + '</span><span class="product-card__rating">' + icon('star') + ' ' + formatRating(p.rating) + '</span></div>' +
        '<h3 class="product-card__title"><button type="button" class="linklike" data-quick-view data-product-id="' + p.id + '">' + esc(name) + '</button></h3>' +
        '<p class="product-card__notes">' + esc(notes) + '</p>' +
        '<p class="product-card__origin">' + icon('pin') + ' ' + esc(origin) + '</p>' +
        '<div class="pills">' + pills + '</div>' +
        '<div class="product-card__foot">' +
          '<div class="product-card__price"><small>' + esc(t('from_price')) + '</small><strong>' + formatPrice(minPrice(p)) + '</strong></div>' +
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
    const sorters = {
      featured: function (a, b) { return PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b); },
      price_asc: function (a, b) { return minPrice(a) - minPrice(b) || PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b); },
      price_desc: function (a, b) { return minPrice(b) - minPrice(a) || PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b); },
      rating: function (a, b) { return b.rating - a.rating || b.reviews - a.reviews; }
    };
    let list = PRODUCTS.filter(function (p) {
      return catalogState.filter === 'all' || p.cat === catalogState.filter;
    });
    list = list.slice().sort(sorters[catalogState.sort] || sorters.featured);

    const countEl = document.getElementById('catalog-count');
    if (countEl) {
      const n = list.length;
      const key = n === 0 ? 'results_zero' : n === 1 ? 'results_one' : 'results_many';
      countEl.textContent = t(key).replace('{n}', String(n));
    }

    const emptyEl = document.getElementById('catalog-empty');
    if (!list.length) {
      grid.innerHTML = '';
      grid.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
    } else {
      if (emptyEl) emptyEl.hidden = true;
      grid.hidden = false;
      grid.innerHTML = list.map(function (p, i) { return productCardHTML(p, i * 60); }).join('');
      initReveals(grid);
    }

    document.querySelectorAll('[data-filter]').forEach(function (btn) {
      const active = btn.dataset.filter === catalogState.filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const sortSel = document.getElementById('sort-select');
    if (sortSel && sortSel.value !== catalogState.sort) sortSel.value = catalogState.sort;
  }

  function initProductsPage() {
    try {
      const params = new URLSearchParams(window.location.search);
      const pf = params.get('filter');
      if (pf && CHECKOUT_FILTERS.indexOf(pf) !== -1) catalogState.filter = pf;
      const ps = params.get('tri');
      if (ps && ['featured', 'price_asc', 'price_desc', 'rating'].indexOf(ps) !== -1) catalogState.sort = ps;
      const pid = params.get('produit');
      renderCatalog();
      if (pid && findProduct(pid)) openProductModal(pid);
    } catch (e) {
      renderCatalog();
    }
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
    const goldBadge = p.badge === 'badge_bestseller' || p.badge === 'badge_premium';
    const badge = p.badge ? '<span class="badge' + (goldBadge ? ' badge--gold' : '') + '">' + esc(t(p.badge)) + '</span>' : '';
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
            '<span class="modal__rating">' + icon('star') + ' ' + formatRating(p.rating) + ' <span>(' + p.reviews + ' ' + esc(t('reviews')) + ')</span></span>' +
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
      renderCartExtras(false);
      return;
    }

    const itemsHTML = d.items.map(function (it) {
      const name = t('p_' + it.id + '_name');
      return '<li class="cart-item" data-key="' + it.key + '">' +
        '<div class="cart-item__media"><img src="' + it.product.img + '" alt="' + esc(name) + '" width="900" height="1125" loading="lazy"></div>' +
        '<div class="cart-item__info">' +
          '<h3 class="cart-item__title"><button type="button" class="linklike" data-quick-view data-product-id="' + it.id + '" data-format="' + it.variantKey + '">' + esc(name) + '</button></h3>' +
          '<p class="cart-item__meta">' + esc(variantLabel(it.variant)) + ' · <strong>' + esc(t('cat_' + it.product.cat)) + '</strong></p>' +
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

    const shipRow = d.freeShipping
      ? '<strong>' + esc(t('shipping_free')) + '</strong>'
      : '<strong>' + formatPrice(d.shipping) + '</strong>';

    content.innerHTML =
      '<div class="cart-layout">' +
        '<div class="cart-main">' +
          '<ul class="cart-list">' + itemsHTML + '</ul>' +
          '<div class="cart-actions-bar">' +
            '<a class="link-arrow" href="produits.html">' + esc(t('cart_continue')) + ' <span class="icon-arrow" aria-hidden="true">' + icon('arrow') + '</span></a>' +
            '<button type="button" class="cart-clear" data-cart-clear>' + esc(t('cart_clear')) + '</button>' +
          '</div>' +
        '</div>' +
        '<aside class="summary-card" aria-label="' + esc(t('summary_title')) + '">' +
          '<h2 class="summary-card__title">' + esc(t('summary_title')) + '</h2>' +
          '<div class="summary-rows">' +
            '<div class="summary-row"><span>' + esc(t('summary_subtotal')) + '</span><strong>' + formatPrice(d.subtotal) + '</strong></div>' +
            '<div class="summary-row' + (d.freeShipping ? ' summary-row--free' : '') + '"><span>' + esc(t('summary_shipping')) + '</span>' + shipRow + '</div>' +
            '<div class="summary-row summary-row--total"><span>' + esc(t('summary_total')) + '</span><strong>' + formatPrice(d.total) + '</strong></div>' +
          '</div>' +
          shipProgressHTML(d) +
          '<a class="btn btn--gold btn--lg btn--full" href="commande.html">' + esc(t('cart_checkout')) + ' <span class="icon-arrow" aria-hidden="true">' + icon('arrow') + '</span></a>' +
          '<ul class="summary-perks">' +
            '<li>' + icon('check') + ' ' + esc(t('cart_perk1')) + '</li>' +
            '<li>' + icon('check') + ' ' + esc(t('cart_perk2')) + '</li>' +
            '<li>' + icon('check') + ' ' + esc(t('cart_perk3')) + '</li>' +
          '</ul>' +
        '</aside>' +
      '</div>';

    renderCartExtras(true);
  }

  function renderCartExtras(show) {
    const section = document.getElementById('cart-extras-section');
    const grid = document.getElementById('cart-extras-grid');
    if (!section || !grid) return;
    if (!show) {
      section.hidden = true;
      grid.innerHTML = '';
      return;
    }
    section.hidden = false;
    const ids = ['lavande', 'caroubier', 'foret', 'trio'];
    grid.innerHTML = ids.map(function (id, i) {
      const p = findProduct(id);
      return p ? productCardHTML(p, i * 70) : '';
    }).join('');
    initReveals(grid);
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

  function coTextarea(name, labelKey, placeholderKey) {
    const id = 'co-' + name;
    return '<div class="field field--full">' +
      '<label for="' + id + '">' + esc(t(labelKey)) + '</label>' +
      '<textarea id="' + id + '" name="' + name + '" data-co-field="' + name + '" rows="3" placeholder="' + esc(t(placeholderKey)) + '">' + esc(checkoutDraft[name] || '') + '</textarea>' +
    '</div>';
  }

  function payCardsHTML() {
    return [['cod', 'pay_cod', 'pay_cod_desc'], ['bank', 'pay_bank', 'pay_bank_desc']].map(function (row) {
      const checked = checkoutDraft.payment === row[0];
      return '<label class="radio-card">' +
        '<input type="radio" name="payment" value="' + row[0] + '" data-co-payment' + (checked ? ' checked' : '') + '>' +
        '<span class="radio-card__dot" aria-hidden="true"></span>' +
        '<span><strong>' + esc(t(row[1])) + '</strong><span class="radio-card__desc">' + esc(t(row[2])) + '</span></span>' +
      '</label>';
    }).join('');
  }

  function checkoutFormHTML(d) {
    const orderLines = d.items.map(function (it) {
      return '<li class="order-line">' +
        '<span class="order-line__media"><img src="' + it.product.img + '" alt="" width="900" height="1125" loading="lazy"></span>' +
        '<span><strong>' + esc(t('p_' + it.id + '_name')) + '</strong><span>' + esc(variantLabel(it.variant)) + ' × ' + it.qty + '</span></span>' +
        '<span class="order-line__price">' + formatPrice(it.lineTotal) + '</span>' +
      '</li>';
    }).join('');

    const shipRow = d.freeShipping
      ? '<strong>' + esc(t('shipping_free')) + '</strong>'
      : '<strong>' + formatPrice(d.shipping) + '</strong>';

    return '<form class="checkout-layout" id="checkout-form" novalidate>' +
      '<div class="checkout-main">' +
        '<section class="form-section" aria-labelledby="co-step1-title">' +
          '<div class="form-section__head"><span class="form-section__num" aria-hidden="true">1</span><div><h2 id="co-step1-title">' + esc(t('co_step1')) + '</h2><p>' + esc(t('co_step1_sub')) + '</p></div></div>' +
          '<div class="form-grid">' +
            coInput('name', 'form_name', { autocomplete: 'name', placeholderKey: 'ph_name' }) +
            coInput('phone', 'form_phone', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholderKey: 'ph_phone' }) +
            coInput('city', 'form_city', { autocomplete: 'address-level2', placeholderKey: 'ph_city' }) +
            coInput('address', 'form_address', { autocomplete: 'street-address', placeholderKey: 'ph_address' }) +
            coTextarea('note', 'form_note', 'ph_note') +
          '</div>' +
        '</section>' +
        '<section class="form-section" aria-labelledby="co-step2-title">' +
          '<div class="form-section__head"><span class="form-section__num" aria-hidden="true">2</span><div><h2 id="co-step2-title">' + esc(t('co_step2')) + '</h2><p>' + esc(t('co_step2_sub')) + '</p></div></div>' +
          '<div class="radio-cards" role="radiogroup" aria-labelledby="co-step2-title">' + payCardsHTML() + '</div>' +
        '</section>' +
      '</div>' +
      '<aside class="checkout-aside">' +
        '<div class="summary-card">' +
          '<h2 class="summary-card__title">' + esc(t('co_summary')) + '</h2>' +
          '<ul class="order-lines">' + orderLines + '</ul>' +
          '<div class="summary-rows">' +
            '<div class="summary-row"><span>' + esc(t('summary_subtotal')) + '</span><strong>' + formatPrice(d.subtotal) + '</strong></div>' +
            '<div class="summary-row' + (d.freeShipping ? ' summary-row--free' : '') + '"><span>' + esc(t('summary_shipping')) + '</span>' + shipRow + '</div>' +
            '<div class="summary-row summary-row--total"><span>' + esc(t('summary_total')) + '</span><strong>' + formatPrice(d.total) + '</strong></div>' +
          '</div>' +
          shipProgressHTML(d) +
          '<button type="submit" class="btn btn--wa btn--lg btn--full">' + icon('whatsapp') + ' ' + esc(t('co_submit')) + '</button>' +
          '<p class="form-note">' + icon('lock') + '<span>' + esc(t('co_secure')) + '</span></p>' +
        '</div>' +
      '</aside>' +
    '</form>';
  }

  function confirmationHTML(order) {
    const itemsHTML = order.items.map(function (it) {
      const lbl = orderItemLabel(it);
      return '<li><span>' + esc(lbl.name) + ' — ' + esc(lbl.variant) + ' × ' + it.qty + '</span><strong>' + formatPrice(it.lineTotal) + '</strong></li>';
    }).join('');
    const payLabel = t(order.payment === 'bank' ? 'pay_bank' : 'pay_cod');
    const noteHTML = order.customer.note ? '<br>' + esc(order.customer.note) : '';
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
          '<div><strong>' + esc(t('co_conf_customer')) + '</strong><span>' + esc(order.customer.name) + ' · ' + esc(order.customer.phone) + '<br>' + esc(order.customer.address) + ', ' + esc(order.customer.city) + noteHTML + '</span></div>' +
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

  function renderCheckout() {
    const rootEl = document.getElementById('checkout-root');
    if (!rootEl) return;
    const d = cartDetails();
    if (d.items.length) {
      checkoutView = 'form';
      rootEl.innerHTML = checkoutFormHTML(d);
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
    checkoutDraft = { name: '', phone: '', city: '', address: '', note: '', payment: 'cod' };
    checkoutErrors = {};
    renderCheckout();
  }

  function validateCheckout() {
    const form = document.getElementById('checkout-form');
    if (form) {
      form.querySelectorAll('[data-co-field]').forEach(function (el) {
        checkoutDraft[el.name] = el.value;
      });
    }
    const errors = {};
    if (String(checkoutDraft.name || '').trim().length < 2) errors.name = 'err_name';
    if (!isValidMoroccanPhone(checkoutDraft.phone)) errors.phone = 'err_phone';
    if (String(checkoutDraft.city || '').trim().length < 2) errors.city = 'err_city';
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
    lines.push('• Nom : ' + order.customer.name);
    lines.push('• Téléphone : ' + order.customer.phone);
    lines.push('• Ville : ' + order.customer.city);
    lines.push('• Adresse : ' + order.customer.address);
    if (order.customer.note) lines.push('• Note : ' + order.customer.note);
    lines.push('');
    lines.push('*Articles :*');
    order.items.forEach(function (it) {
      lines.push('• ' + it.name + ' — ' + it.variantLabel + ' × ' + it.qty + ' = ' + it.lineTotal + ' DH');
    });
    lines.push('');
    lines.push('Sous-total : ' + order.subtotal + ' DH');
    lines.push('Livraison : ' + (order.shipping === 0 ? 'Offerte' : order.shipping + ' DH'));
    lines.push('*Total : ' + order.total + ' DH*');
    lines.push('');
    lines.push('*Paiement :* ' + (order.payment === 'bank' ? 'Virement bancaire' : 'Paiement à la livraison'));
    lines.push('');
    lines.push('Merci de me confirmer la disponibilité et le délai de livraison. 🙏');
    return waLink(lines.join('\n'));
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
        name: String(checkoutDraft.name).trim(),
        phone: String(checkoutDraft.phone).trim(),
        city: String(checkoutDraft.city).trim(),
        address: String(checkoutDraft.address).trim(),
        note: String(checkoutDraft.note || '').trim()
      },
      payment: checkoutDraft.payment === 'bank' ? 'bank' : 'cod',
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
    checkoutDraft = { name: '', phone: '', city: '', address: '', note: '', payment: 'cod' };
    renderCheckout();
    window.scrollTo(0, 0);
    // Ouvre WhatsApp avec le message pré-rempli (l'utilisateur n'a plus qu'à appuyer sur Envoyer)
    const waWin = window.open(order.waUrl, '_blank');
    if (waWin) {
      try { waWin.opener = null; } catch (e) { /* ignore */ }
    }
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

      const filterBtn = target.closest('[data-filter]');
      if (filterBtn && currentPage === 'products') {
        catalogState.filter = filterBtn.dataset.filter;
        renderCatalog();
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
      if (target.id === 'sort-select') {
        catalogState.sort = target.value;
        renderCatalog();
        return;
      }
      if (target.matches('[data-co-payment]')) {
        checkoutDraft.payment = target.value === 'bank' ? 'bank' : 'cod';
        return;
      }
      if (target.matches('[data-co-field]')) {
        checkoutDraft[target.name] = target.value;
      }
    });

    document.addEventListener('input', function (e) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.matches('[data-co-field]')) {
        checkoutDraft[target.name] = target.value;
        if (checkoutErrors[target.name]) {
          delete checkoutErrors[target.name];
          const wrap = target.closest('.field');
          if (wrap) wrap.classList.remove('is-invalid');
          target.removeAttribute('aria-invalid');
          const errEl = document.getElementById('co-' + target.name + '-err');
          if (errEl) errEl.textContent = '';
        }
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
    handleScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
