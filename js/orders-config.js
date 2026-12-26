/* ==========================================================================
   IBRAHIM Natural Honey — orders-config.js
   Configuration publique des alertes de commande (optionnelle, gratuite).

   - api : URL du backend Google Apps Script (terminée par /exec)
   - key : clé publique d'écriture (PUBLIC_KEY du script Apps Script)

   Tant que api et key sont vides, le site fonctionne normalement (WhatsApp
   uniquement) et aucune requête n'est envoyée. Dès que le backend gratuit est
   déployé, ces deux valeurs sont remplies ici : chaque commande validée est
   alors enregistrée dans Google Sheets et le propriétaire reçoit une alerte
   instantanée (ntfy.sh + e-mail). La clé privée de l'espace admin n'est
   jamais présente dans le site.
   ========================================================================== */
window.IBRAHIM_ORDERS = {
  api: '',
  key: ''
};
