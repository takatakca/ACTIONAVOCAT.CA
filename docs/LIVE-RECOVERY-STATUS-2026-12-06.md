# Reprise ACTIONAVOCAT.CA — 6 décembre 2026, 9 h 29 HNE

## Vérifications faites, sans supposition

- `main` au début de session : `ef278f5a3325058a51c1adf2e3d16c31abd84cab`.
- Issue de production [#3](https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3) : **ouverte**.
- Zéro PR ouverte au démarrage.
- [Surveillance des routes LIVE, run 47594053696, tentative relancée le 6 décembre](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47594053696) :
  **17 routes vérifiées ; 4 HTTP 200 ; 13 HTTP 404.** Pour les 13,
  aucune variante `.html` ou `/index.html` accessible.
- [Empreinte LIVE relancée, run 47609911037](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609911037) :
  sept fichiers sur sept identiques octet par octet au build GitHub;
  la version incomplète de neuf pages est donc effectivement servie.
- [Nouveau diagnostic SEO LIVE, run 47661096754](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47661096754) :
  artefact `live-fingerprint.json` horodaté `2026-12-06T14:29:09Z`.
  Les cinq pages HTML vérifiées portent
  `<meta name="robots" content="noindex,nofollow,noarchive">`.
  Sur ces cinq réponses, `X-Robots-Tag: noindex` **n'est pas détecté**.
  `robots.txt` HTTP 200 contient une directive globale bloquante;
  `release-manifest.json` HTTP 200 indique `indexable=false` et
  `buildSource=local-build`. Cette dernière donnée ne révèle pas
  quel humain ou procédé a publié les fichiers.
- Aucun autre contrôle du LIVE n'établit la restauration des contenus.

## Code livré dans cette reprise

1. `ee828f6721bf738e7ad8f60c30aadec673c6c6f7` :
   `scripts/recovery-ready.mjs` et tests. Commande
   `npm run recovery:ready -- /chemin/vers/export-historique` :
   inspecte **localement** les 17 chemins connus, HTML, meta robots,
   robots.txt et .htaccess. Rapports JSON sans source HTML.
   La sortie `readyForManualReview` n'est pas une autorisation
   de déployer; le script n'écrit rien dans l'export.
   [CI 47661041006](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47661041006) **success**.
2. `a98b4a7e23bb0462163a18aa36a8b196cbf55542` :
   `scripts/live-fingerprint.mjs` et tests renforcés. Surveille
   meta robots pour chaque page HTML et l'en-tête `X-Robots-Tag`.
   [CI 47661096667](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47661096667) **success**.
   Le contrôle LIVE demeure **failure**, conformément à son objectif
   d'alerter sur la production réellement non indexable.

## Blocage LIVE non contournable par le dépôt

Le site public sert déjà les neuf pages du candidat, mais pas les
13 anciennes routes. Il manque une **sauvegarde de la version complète
du site avant le 25 novembre** et un accès identifié au document root
MochaHost/cPanel, avec le .htaccess historique, les médias et les
dépendances /admin et /apps. La recherche des notes Drive d'hébergement
n'a fourni ni un chemin cPanel actif vérifié ni les fichiers originaux.
La recherche GitHub de sources originales ne les a pas révélées.

Aucun correctif SEO ne doit se résumer à ouvrir robots.txt et enlever
noindex sur ce site incomplet; il faut une restauration juridique complète,
contrôlée et réversible. Il ne faut pas non plus créer des redirections
spéculatives vers des pages partielles pour masquer les HTTP 404.

### Action exacte pour rendre l'incident corrigeable

1. Identifier **la racine Web réellement servie** sur MochaHost,
   confirmer les règles `.htaccess` et la copie historique.
2. Obtenir une **sauvegarde restaurable**, approuvée, avant toute
   écriture de fichiers LIVE. Ne mettre aucune donnée privée dans GitHub.
3. Auditer une copie locale via `npm run audit:export -- /chemin/vers/export`
   et `npm run recovery:ready -- /chemin/vers/export`.
4. Préparer une restauration LIVE atomique avec rollback, en préservant
   BasicAuth /admin, Passenger /apps, médias, et URL historiques.
5. Seulement une fois la parité vérifiée et les textes approuvés,
   publier avec l'accord exigé et mesurer **17/17 en HTTP 200
   avec bon contenu**, meta robots indexable, robots.txt non bloquant
   et aucun en-tête X-Robots-Tag noindex.

**Aucun achat, aucun envoi externe ou message sans oui de Matt par item.
LIVE seulement, pas de staging.** Aucun changement serveur, DNS, cPanel,
contenu juridique ni secrets pendant cette session. Les commits sur
GitHub et les audits GET ne sont pas des mises en production.

Source de référence complémentaire : le plan Drive MochaHost du
2026-11-04 (historique, non suffisant pour déduire l'accès actuel).

## Point d'arrêt

Le code de diagnostic est en main et sa CI a réussi. **Restauration LIVE
non exécutée ; 13 erreurs 404 et le blocage SEO demeurent vérifiés.**
Lire l'issue #3 et réévaluer l'accès et la sauvegarde avant toute mutation.
