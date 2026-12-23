# IBRAHIM Natural Honey — Site vitrine e-commerce (statique)

**Tagline :** أصالة الطبيعة في كل قطرة — *L'authenticité de la nature dans chaque goutte.* — *The authenticity of nature in every drop.*

Boutique en ligne statique et trilingue (français par défaut, anglais, arabe RTL) pour la marque marocaine de miel artisanal **IBRAHIM**. Aucun serveur ni base de données n'est requis : le panier est stocké dans le navigateur et les commandes sont envoyées via WhatsApp.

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

## 2. Arborescence

```
IBRAHIM/
├── index.html          Accueil (hero, collection, histoire, savoir-faire, témoignages, coffret trio)
├── produits.html       Catalogue filtrable et triable + fiche produit (modale)
├── apropos.html        À propos (manifeste, chiffres, valeurs, parcours, galerie)
├── contact.html        Coordonnées, formulaire WhatsApp, FAQ
├── panier.html         Panier (quantités, livraison, total, produits suggérés)
├── commande.html       Finalisation de commande + confirmation
├── css/style.css       Feuille de styles complète (responsive, RTL, accessibilité)
├── js/script.js        Toute la logique : traductions, catalogue, panier, commande, navigation
├── fonts/              Polices auto-hébergées (.woff2) : Cormorant Garamond, Manrope, Tajawal
├── images/             Logo, favicon, photos produits et ambiance
└── README.md
```

## 3. Fonctionnalités

- **Trilingue FR / EN / AR (RTL)** : changement instantané depuis l'en-tête (ou le menu mobile), sans quitter la page. La langue est mémorisée (`localStorage`) et peut être forcée par URL : `index.html?lang=ar`.
- **Mode nuit (dark mode)** : bouton lune / soleil dans l'en-tête, mémorisé dans `localStorage` (`ibrahim_theme`), appliqué avant le premier rendu (pas de flash) sur les 6 pages, avec logo clair, boutons or et contrastes adaptés ; compatible FR / EN / AR et mobile. Sans choix enregistré, le thème suit la préférence du système (`prefers-color-scheme`) ; il peut être forcé par URL : `index.html?theme=dark` ou `?theme=light`. Le `meta theme-color` suit également le thème.
- **Catalogue** : 7 produits (six miels floraux, de montagne et rares, et le **coffret trio réel à 300 DH**), filtres par catégorie, tri (recommandés, prix croissant/décroissant, note). Chaque fiche s'ouvre dans une modale avec choix du format (250 g, 500 g, 1 kg ou coffret trio), galerie de photos pour le trio, quantité (max. 20) et total calculé en direct.
- **Panier** : quantités, suppression, vidage, sous-total, frais de livraison et total mis à jour en direct.
  - **Livraison offerte dès 500 DH**, sinon **45 DH** partout au Maroc.
  - Barre de progression vers la livraison gratuite et produits suggérés.
  - Persistance dans `localStorage` (`ibrahim_cart_v1`).
- **Commande** : formulaire de coordonnées validé (nom, téléphone marocain, ville, adresse, note facultative, mode de paiement espèces ou virement), récapitulatif, génération d'une référence `IB-…`, envoi de la commande formatée sur WhatsApp, puis page de confirmation (conservée au rechargement via `sessionStorage`, `ibrahim_last_order_v1`). Le panier est vidé après commande.
- **Contact** : formulaire validé qui ouvre WhatsApp avec le message prérempli + FAQ dépliable.
- **Accessibilité & finitions** : lien d'évitement, navigation clavier, `aria-*`, focus visible, animations désactivées avec `prefers-reduced-motion`, images `loading="lazy"`, favicon et logo vectoriels.

## 4. Personnalisation

### a) Coordonnées et livraison — `js/script.js`

Tout se règle dans l'objet `CONFIG` en haut de `js/script.js` :

```js
const CONFIG = {
  whatsappNumber: '212642842069',   // format international, sans « + » ni espaces
  phoneDisplay: '+212 6 42 84 20 69',
  phoneHref: 'tel:+212642842069',
  email: 'contact@ibrahimhoney.ma', // à remplacer par l'e-mail réel
  instagram: 'https://www.instagram.com/', // à remplacer par le compte IBRAHIM
  facebook: 'https://www.facebook.com/',   // à remplacer par la page IBRAHIM
  freeShippingThreshold: 500,       // DH
  shippingFee: 45,                  // DH
  maxQty: 20
};
```

Les liens WhatsApp statiques portent l'attribut `data-wa-link`, les téléphones/e-mails `data-config` et `data-config-href` : ils sont mis à jour automatiquement au chargement à partir de `CONFIG`. Le numéro réel **+212 642 84 20 69** (`212642842069`) est déjà renseigné dans `CONFIG` et dans les attributs `href` de secours de `contact.html` et `produits.html`.

> **À compléter :** l'adresse `contact@ibrahimhoney.ma`, les liens Instagram et Facebook, ainsi que l'adresse postale affichée dans le pied de page (Marrakech) sont encore des valeurs d'exemple à remplacer par les vraies coordonnées.

### b) Ajouter ou modifier un produit — `js/script.js`

1. Ajoutez une entrée dans le tableau `PRODUCTS` (identifiant, image, catégorie `floral` / `mountain` / `rare` / `gift`, note, nombre d'avis, badge éventuel, variantes et prix en DH).
2. Ajoutez la photo correspondante dans `images/`. Pour plusieurs photos dans la fiche produit, ajoutez un tableau `gallery: ['images/photo-1.jpg', 'images/photo-2.jpg']` (la première photo sert de vignette sur la carte, les suivantes s'affichent en miniatures dans la modale) ; `w` et `h` permettent d'indiquer les dimensions réelles de l'image (par défaut 900 × 1125).
3. Renseignez les textes dans `I18N.fr`, `I18N.en` et `I18N.ar` avec les clés `p_<id>_name`, `p_<id>_notes`, `p_<id>_origin`, `p_<id>_desc`.

> Le produit `trio` (« Trio de Miels Bruts » — Caroube, Sidr, Eucalyptus, 3 × 250 g, **300 DH**) est le produit réel fourni par la marque : il utilise `images/product-trio-2.jpg` (vignette) et `images/product-trio-1.jpg` (2ᵉ photo de la modale). Les six autres produits sont des exemples à remplacer par les futurs produits réels (photos, prix, textes).

### c) Traductions et textes

Tous les textes du site sont centralisés dans l'objet `I18N` (`fr`, `en`, `ar`) de `js/script.js`. Les pages HTML utilisent `data-i18n`, `data-i18n-html`, `data-i18n-placeholder`, `data-i18n-aria` et `data-i18n-alt`. Pour changer le numéro de téléphone affiché ou l'adresse, modifiez `I18N.*.footer_address` / `hours_value` si besoin.

### d) Identité visuelle

- Palette : brun profond `#1e1009`, or `#d39a34`, ivoire `#fbf7ef`, blanc. Le **mode nuit** est géré par l'attribut `<html data-theme="dark">` : les variables de couleur sont redéfinies dans le bloc `[data-theme="dark"]` en fin de `css/style.css` (surfaces brun-noir `#120c08` → `#2a1d13`, textes crème, accents or éclaircis `#e7b660` / `#f0c672`), suivi des surcharges de composants (en-tête, cartes, modale, formulaires, FAQ, panier, confirmation…).
- Logo : `images/logo.svg` (fond clair), `images/logo-light.svg` (fond sombre, utilisé automatiquement en mode nuit via les attributs `data-logo` / `data-logo-dark`), `images/logo-mark.svg` (symbole seul), `images/favicon.svg`. Rasters : `logo.png`, `logo-light.png`, `logo-mark.png`.
- L'en-tête, le menu mobile et le pied de page sont construits dans `js/script.js` (`renderChrome`).

## 5. Crédits

- **Polices** (Google Fonts, licence SIL Open Font License 1.1, auto-hébergées) : Cormorant Garamond, Manrope, Tajawal.
- **Photographies** : `images/product-trio-1.jpg` et `product-trio-2.jpg` sont les photos réelles du produit fournies par la marque. Les autres visuels proviennent de [Pexels](https://www.pexels.com) (licence Pexels) — photographes : Adonyi Gábor, Nothing Ahead, Elif Plaku, Deeana Arts, Natalia Olivera, Rachel Claire, Ekaterina Belinskaya. Identifiants Pexels : 39004453, 34301120, 17027089, 35282122. Pensez à remplacer ces visuels par vos propres photos de ruches et de pots pour une authenticité maximale.
- **Icônes** : SVG dessinées sur mesure dans `js/script.js`.

## 6. Limites et mise en production

- Site **100 % front-end** : aucune commande n'est enregistrée sur un serveur, aucun paiement en ligne n'est encaissé. La commande est transmise via WhatsApp et confirmée manuellement.
- Pour encaisser des paiements en ligne ou gérer un stock, connectez le formulaire de `commande.html` à un back-end ou à un service de paiement (CMI, Stripe, etc.).
- Pensez à héberger le dossier sur un hébergeur statique (Netlify, Vercel, GitHub Pages, hébergement mutualisé) en HTTPS.
