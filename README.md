# IBRAHIM Natural Honey — Site vitrine e-commerce (statique)

**Tagline :** أصالة الطبيعة في كل قطرة — *L'authenticité de la nature dans chaque goutte.* — *The authenticity of nature in every drop.*

Boutique en ligne statique et trilingue (français par défaut, anglais, arabe RTL) pour la marque marocaine de miel naturel **IBRAHIM**. Aucun serveur ni base de données n'est requis : le panier est stocké dans le navigateur et les commandes sont envoyées via WhatsApp.

Le site ne présente que du contenu réel et vérifiable : un seul produit (le **Trio de Miels Bruts**, 300 DH), la livraison gratuite dans toutes les villes du Maroc, le paiement à la livraison uniquement, l'adresse à Rabat (Quartier Takaddoum) et l'ouverture 7 jours sur 7 de 9h à 19h.

---

## 1. Ouvrir le site

Le site fonctionne par simple double-clic sur `index.html`. Pour un rendu identique à la production (polices, images, `localStorage`), servez le dossier avec un petit serveur local :

```bash
# Depuis le dossier IBRAHIM
python -m http.server 8080
# puis ouvrir http://localhost:8080/index.html
```

> Utilisez toujours le même moyen (http://localhost ou fichier local) pour que le panier et la langue enregistrés soient conservés d'une page à l'autre.

### Site en ligne

Le site est publié sur **GitHub Pages** : **https://mohamedkouiss364-del.github.io/ibrahim/** (dépôt public `mohamedkouiss364-del/ibrahim`, branche `main`, dossier racine, fichier `.nojekyll` pour désactiver Jekyll). Les chemins sont tous relatifs : le site fonctionne aussi bien à la racine d'un domaine que dans un sous-dossier.

Liens courts à partager : **https://tinyurl.com/ibrahimhoney** et **https://is.gd/ibrahimhoney** (redirection vers l'adresse GitHub Pages).

## 2. Arborescence

```
IBRAHIM/
├── index.html          Accueil (hero, bandeau de confiance, Trio, comment commander, contact WhatsApp)
├── produits.html       Fiche du Trio (carte produit + modale aperçu rapide)
├── apropos.html        À propos (notre produit, chiffres réels, services, citation)
├── contact.html        Coordonnées, formulaire WhatsApp, FAQ
├── panier.html         Panier (quantités, livraison gratuite, total)
├── commande.html       Finalisation de commande (COD uniquement) + confirmation
├── robots.txt          Directives d'indexation (admin exclu) + lien vers le sitemap
├── sitemap.xml         Plan de site XML des 6 pages publiques
├── admin.html          Espace admin (PWA installable sur iPhone/Android, noindex)
├── manifest-admin.webmanifest  Manifest PWA de l'espace admin
├── sw-admin.js         Service Worker de la coque admin (hors-ligne)
├── admin-assets/       Icônes de l'application admin (192, 512, maskable, Apple)
├── css/style.css       Feuille de styles complète (responsive, RTL, mode nuit)
├── css/admin.css       Styles de l'espace admin (AR/FR/EN, clair/sombre)
├── js/script.js        Toute la logique : traductions, produit, panier, commande, navigation
├── js/orders-config.js Configuration publique des alertes de commande (vide par défaut)
├── js/admin-i18n.js    Traductions AR / FR / EN et icônes de l'espace admin
├── js/admin-core.js    État, stockage local et API Apps Script (fetch + JSONP) de l'admin
├── js/admin-view.js    Vues de l'admin : connexion, tableau de bord, réglages
├── js/admin.js         Actions de l'admin : synchro, statuts, notifications, événements
├── backend/ibrahim-orders.gs   Modèle du backend gratuit (Google Apps Script + Sheets)
├── js/three-hero.js    Scène 3D du hero (alvéoles dorées, gouttes, bulles, poussière)
├── js/vendor/          Three.js r149 auto-hébergé (licence MIT, aucun CDN)
├── fonts/              Polices auto-hébergées (.woff2) : Cormorant Garamond, Manrope, Tajawal
├── images/             Logos, favicon, icône Apple 180×180 et photos réelles du Trio
└── README.md
```

## 3. Fonctionnalités

- **Trilingue FR / EN / AR (RTL)** : changement instantané depuis l'en-tête (ou le menu mobile), sans quitter la page. La langue est mémorisée (`localStorage`, clé `ibrahim_lang`) et peut être forcée par URL : `index.html?lang=ar`. Le titre, la `meta description`, les balises de partage (`og:description`, `twitter:description`) et le libellé des fils d'Ariane sont traduits automatiquement dans la langue active (clés `meta_desc_*` et `breadcrumb_aria`).
- **Mode nuit (dark mode)** : bouton lune / soleil dans l'en-tête, mémorisé dans `localStorage` (`ibrahim_theme`), appliqué avant le premier rendu (pas de flash) sur toutes les pages (y compris l'espace admin), avec logo clair, boutons or et contrastes adaptés ; compatible FR / EN / AR et mobile. Sans choix enregistré, le thème suit la préférence du système (`prefers-color-scheme`) ; il peut être forcé par URL : `index.html?theme=dark` ou `?theme=light`. Le `meta theme-color` suit également le thème.
- **Produit unique réel** : le **Trio de Miels Bruts** — Caroube, Sidr et Eucalyptus, 3 pots de 250 g, non filtrés et non chauffés — au prix de **300 DH**. La fiche s'ouvre dans une modale avec galerie de deux photos réelles, quantité (max. 20) et total calculé en direct.
- **Expérience 3D** : scène WebGL Three.js locale dans le hero (alvéoles dorées, gouttes de miel, bulles et poussière lumineuse) avec parallaxe au survol, adaptée au mode nuit et au RTL ; inclinaison 3D avec reflet sur le visuel du hero et les cartes produit. Three.js est auto-hébergé (aucun appel externe, aucun coût), la scène est allégée sur mobile, figée sur une pose fixe avec `prefers-reduced-motion` et ignorée proprement si WebGL n'est pas disponible.
- **Panier** : quantités, suppression, vidage, sous-total, **livraison gratuite (0 DH) partout au Maroc** et total mis à jour en direct. Persistance dans `localStorage` (`ibrahim_cart_v1`).
- **Commande** : formulaire de coordonnées validé (**prénom**, **nom de famille**, téléphone marocain, **ville / province / préfecture** à choisir dans la liste complète des 12 régions et 75 préfectures et provinces du Maroc, **adresse** et **note facultative**), **paiement à la livraison uniquement (espèces à la réception, aucun paiement en ligne)**, récapitulatif, génération d'une référence `IB-…`, envoi de la commande formatée sur WhatsApp, puis page de confirmation (conservée au rechargement via `sessionStorage`, `ibrahim_last_order_v1`). Le panier est vidé après commande.
- **Contact** : coordonnées réelles (WhatsApp, téléphone, adresse à Rabat, horaires 7j/7 de 9h à 19h), formulaire validé qui ouvre WhatsApp avec le message prérempli, FAQ dépliable.
- **Application admin gratuite (PWA) + alertes instantanées** : `admin.html` est une application installable sur iPhone/iPad (Safari → Partager → « Sur l'écran d'accueil ») et sur Android, protégée par une clé privée, qui liste les commandes, permet de changer leur statut (nouvelle, confirmée, expédiée, livrée, annulée), d'appeler / WhatsApp / copier l'adresse du client et d'envoyer une notification de test. Elle s'appuie sur un backend **100 % gratuit** : Google Apps Script + Google Sheets (modèle dans `backend/ibrahim-orders.gs`). À chaque commande validée sur le site, le backend enregistre la commande dans le classeur, envoie une alerte **ntfy.sh** (notification instantanée sur iPhone même application fermée via l'app gratuite ntfy) et un **e-mail** au propriétaire. Détails complets à la section 4 e).
- **Référencement (SEO) & partage** : chaque page publique possède une URL canonique absolue, des balises Open Graph et Twitter Card avec image absolue (1024 × 1280), un fil d'Ariane et des données structurées JSON-LD valides (Organization, WebSite, Product avec l'offre à 300 MAD, BreadcrumbList — uniquement des informations réelles, sans avis ni note). `robots.txt` autorise le site public et exclut l'espace admin ; `sitemap.xml` liste les 6 pages publiques. En cas de changement de domaine, remplacez l'URL de base `https://mohamedkouiss364-del.github.io/ibrahim/` dans les balises canonical/Open Graph, les blocs JSON-LD, `robots.txt` et `sitemap.xml`.
- **Accessibilité & finitions** : lien d'évitement vers `<main id="main" tabindex="-1">`, hiérarchie de titres cohérente (h1 → h2), repères ARIA (en-tête, navigation principale et navigation mobile aux libellés distincts, contenu principal, pied de page), contrastes conformes WCAG AA (texte ≥ 4,5:1 en clair comme en sombre, y compris dans l'espace admin), navigation clavier, `aria-*`, focus visible, animations désactivées avec `prefers-reduced-motion`, images `loading="lazy"`, favicon et logo vectoriels, icône Apple carrée 180 × 180 (`images/apple-touch-icon.png`).

## 4. Personnalisation

### a) Coordonnées — `js/script.js`

Tout se règle dans l'objet `CONFIG` en haut de `js/script.js` :

```js
const CONFIG = {
  whatsappNumber: '212642842069',   // format international, sans « + » ni espaces
  phoneDisplay: '+212 6 42 84 20 69',
  phoneHref: 'tel:+212642842069',
  maxQty: 20 // quantité maximale par article
};
```

Les liens WhatsApp portent l'attribut `data-wa-link`, les téléphones `data-config` et `data-config-href` : ils sont mis à jour automatiquement au chargement à partir de `CONFIG`. Le numéro **+212 642 84 20 69** (`212642842069`) est déjà renseigné dans `CONFIG` et dans les attributs `href` de secours des pages.

L'adresse affichée est **Quartier Takaddoum, Rabat, Maroc** (clé `footer_address` dans `I18N`). Les horaires sont **7 jours sur 7, de 9h à 19h** (clés `footer_hours`, `hours_value`, `ci_hours_hint`). La livraison est gratuite partout au Maroc et le paiement se fait uniquement en espèces à la livraison : ces informations sont directement intégrées dans les textes de `I18N` et dans `cartDetails()`.

### b) Modifier le produit — `js/script.js`

1. Le tableau `PRODUCTS` contient une seule entrée, `trio` : image `images/product-trio-2.jpg`, galerie `['images/product-trio-2.jpg', 'images/product-trio-1.jpg']`, dimensions 1024 × 1280, catégorie `gift`, badge `badge_raw`, variante unique `trio` (3 × 250 g) à **300 DH**.
2. Pour ajouter un futur produit réel : ajoutez une entrée dans `PRODUCTS` (identifiant, image, catégorie `floral` / `mountain` / `rare` / `gift`, badge éventuel, variantes et prix en DH) et sa photo dans `images/`. Pour plusieurs photos dans la fiche produit, ajoutez un tableau `gallery` (la première photo sert de vignette sur la carte, les suivantes s'affichent en miniatures dans la modale) ; `w` et `h` indiquent les dimensions réelles de l'image.
3. Renseignez les textes dans `I18N.fr`, `I18N.en` et `I18N.ar` avec les clés `p_<id>_name`, `p_<id>_notes`, `p_<id>_origin`, `p_<id>_desc` (ainsi que `fmt_<variante>` pour les formats).

> Les deux photos `images/product-trio-1.jpg` et `images/product-trio-2.jpg` sont les photos réelles du produit fournies par la marque. Aucun autre visuel produit n'est utilisé.

### c) Traductions et textes

Tous les textes du site sont centralisés dans l'objet `I18N` (`fr`, `en`, `ar`) de `js/script.js`. Les pages HTML utilisent `data-i18n`, `data-i18n-html`, `data-i18n-placeholder`, `data-i18n-aria` et `data-i18n-alt`. Les attributs `data-title-key` et `data-desc-key` placés sur `<body>` choisissent le titre et la description de la page (clés `title_*` et `meta_desc_*`) ; `applyTranslations()` met à jour le titre, la `meta description` et les descriptions de partage à chaque changement de langue. Pour modifier l'adresse ou les horaires, mettez à jour `footer_address` et `hours_value` dans les trois langues.

La liste des villes proposées à la commande se trouve dans `MA_REGIONS` (`js/script.js`) : 12 régions, chacune avec ses préfectures et provinces (noms en français, anglais et arabe). Chaque option est regroupée par région dans le menu déroulant « Ville / Province / Préfecture ».

### d) Identité visuelle

- Palette : brun profond `#1e1009`, or `#d39a34`, ivoire `#fbf7ef`, blanc. Le **mode nuit** est géré par l'attribut `<html data-theme="dark">` : les variables de couleur sont redéfinies dans le bloc `[data-theme="dark"]` en fin de `css/style.css` (surfaces brun-noir `#120c08` → `#2a1d13`, textes crème, accents or éclaircis `#e7b660` / `#f0c672`), suivi des surcharges de composants (en-tête, cartes, modale, formulaires, FAQ, panier, confirmation…).
- Logo : `images/logo.svg` (fond clair), `images/logo-light.svg` (fond sombre, utilisé automatiquement en mode nuit via les attributs `data-logo` / `data-logo-dark`), `images/logo-mark.svg` (symbole seul), `images/favicon.svg`. Rasters : `logo.png`, `logo-light.png`, `logo-mark.png`, et `images/apple-touch-icon.png` (icône Apple 180 × 180 à fond brun profond pour les raccourcis mobiles ; l'espace admin utilise sa propre icône dans `admin-assets/`).
- L'en-tête, le menu mobile et le pied de page sont construits dans `js/script.js` (`renderChrome`).

### e) Application d'administration gratuite et alertes de commande

**Architecture (aucun serveur à louer, aucun service payant, aucune carte bancaire)**

- **Site statique** : à la validation de `commande.html`, WhatsApp s'ouvre comme avant, puis `sendOrderAlert()` (`js/script.js`) envoie la commande en `POST` (corps JSON en `text/plain`, sans requête préflight) vers le backend si `js/orders-config.js` contient `api` et `key`. Si ces valeurs sont vides, aucune requête n'est émise (site inchangé).
- **Backend gratuit** (`backend/ibrahim-orders.gs`) : application web **Google Apps Script** liée à un **Google Sheet**. `doPost` valide la commande (champs, téléphone marocain, articles, total cohérent), l'enregistre dans l'onglet `Commandes` (idempotent par référence `IB-…` grâce à `LockService`), puis envoie une alerte **ntfy.sh** (`POST https://ntfy.sh/<sujet>`) et un **e-mail** (`MailApp`). `doGet` expose l'API privée de l'admin (`verify`, `list`, `config`, `status`, `test`), protégée par la clé admin, avec repli JSONP (`callback=`) si CORS est bloqué.
- **Espace admin** (`admin.html`) : PWA installable, `noindex`, protégée par un écran de connexion (URL `/exec` + clé admin), thème clair/sombre, **AR (RTL par défaut) / FR / EN**. Tableau de bord : statistiques, filtres par statut, recherche, fiches de commande (nom, téléphone, ville/province, adresse, note, articles, total, paiement à la livraison), changement de statut (nouvelle, confirmée, expédiée, livrée, annulée), boutons Appeler / WhatsApp / Copier l'adresse, rafraîchissement automatique toutes les 15 s, réglages (sujet ntfy, lien du classeur, test d'alerte, déconnexion), notifications du navigateur. Le Service Worker (`sw-admin.js`) ne met en cache que la coque de l'admin (même origine), jamais les appels Apps Script ou ntfy.

**Mise en place (une seule fois, 5 minutes)**

1. Créer un Google Sheet, puis **Extensions → Apps Script**. Coller le contenu **personnalisé** de `ibrahim-orders.gs` (livré séparément avec `ADMIN_KEY`, `PUBLIC_KEY` et `NTFY_TOPIC` générés aléatoirement, à ne jamais publier), puis **Déployer → Nouvelle application web** : Exécuter en tant que `Moi`, Accès `Tout le monde`. Copier l'URL qui finit par `/exec`.
2. Renseigner `js/orders-config.js` : `api` = URL `/exec`, `key` = `PUBLIC_KEY`. La clé privée `ADMIN_KEY` reste hors du site public.
3. Ouvrir `admin.html`, saisir l'URL `/exec` et la clé admin (ou ouvrir un lien `admin.html#cfg=…`), puis enregistrer. L'onglet `Commandes` est créé automatiquement.
4. **iPhone** : ouvrir `admin.html` dans Safari → Partager → « Sur l'écran d'accueil » (application gratuite, sans compte Apple Developer ni App Store). Installer l'app gratuite **ntfy** et s'abonner au sujet `NTFY_TOPIC` (affiché dans Réglages → Alertes instantanées ntfy) pour recevoir les alertes même application fermée ; en option, autoriser les notifications du navigateur quand l'app est ouverte.

**Sécurité et limites**

- Deux clés distinctes : la clé **publique** d'écriture (présente dans le site, permet uniquement d'ajouter une commande) et la clé **admin** privée (jamais dans le dossier public). Le fichier `backend/ibrahim-orders.gs` du dossier public ne contient que des valeurs à remplacer.
- `ntfy.sh` et les quotas Google (environ 100 e-mails/jour pour un compte Gmail, volume d'écriture Sheets) sont gratuits dans un usage normal. Le sujet ntfy aléatoire fait office de secret pour l'abonnement.
- Si le réseau ou le backend échoue, la commande WhatsApp n'est jamais bloquée ; la commande est enregistrée dans le Sheet dès que le `POST` aboutit.

## 5. Crédits

- **Polices** (Google Fonts, licence SIL Open Font License 1.1, auto-hébergées) : Cormorant Garamond, Manrope, Tajawal.
- **Scène 3D** : [Three.js](https://threejs.org/) r149, licence MIT, auto-hébergé dans `js/vendor/three.min.js` ; géométrie et textures procédurales générées par `js/three-hero.js` (aucun modèle 3D ni image externe).
- **Photographies** : `images/product-trio-1.jpg` et `images/product-trio-2.jpg` sont les photos réelles du produit fournies par la marque. Aucune photo de stock n'est utilisée.
- **Icônes** : SVG dessinées sur mesure dans `js/script.js`.

## 6. Limites et mise en production

- Site **100 % front-end** : aucune commande n'est enregistrée sur un serveur, aucun paiement en ligne n'est encaissé. La commande est transmise via WhatsApp et confirmée manuellement ; le paiement se fait en espèces à la livraison. En option gratuite, le backend Apps Script décrit à la section 4 e) archive chaque commande dans Google Sheets et envoie les alertes ntfy / e-mail.
- Pour encaisser des paiements en ligne ou gérer un stock, connectez le formulaire de `commande.html` à un service de paiement (CMI, Stripe, etc.).
- Pensez à héberger le dossier sur un hébergeur statique (Netlify, Vercel, GitHub Pages, hébergement mutualisé) en HTTPS.
