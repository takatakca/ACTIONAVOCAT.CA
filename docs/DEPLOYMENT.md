## CHANGEMENT DE DIAGNOSTIC — LIVE, 5 décembre 2026

Le domaine LIVE sert le candidat statique de neuf pages, attesté par
7/7 empreintes SHA-256 identiques avec le build actuel (voir https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609845236).
La version actuellement servie a noindex,nofollow,noarchive dans l'accueil,
robots.txt Disallow: / et indexable=false dans son manifeste. La candidate
est donc déjà publiée par un processus non identifié, et sa réinstallation
ne résoudrait ni les 13 anciennes routes 404 ni le référencement.

**Correction réelle à autoriser :** confirmer la racine Web et le compte
MochaHost, sauvegarder le site actuel et retrouver l'arborescence antérieure
au 25 novembre; restaurer les pages et médias manquants en préservant
.htaccess, /admin et /apps, puis retirer le noindex et le blocage robots
lorsque les contenus complets sont juridiquement approuvés. Vérifier
17/17 pages LIVE et conserver un chemin de rollback.

Pas de déploiement de cette session ni de staging. Aucun achat, aucun
envoi externe sans accord spécifique de Matt par item. Une CI verte
n'est pas une preuve d'une restauration en production.

---

# Procédure de reprise après régression 404 — 5 décembre 2026

**Attention :** GitHub contient une candidate statique de 9 pages,
mais actionavocat.ca possède un site historique distinct sur l'hébergement
MochaHost (selon le plan d'hébergement daté du 4 novembre). Ne jamais
uploader le dossier `dist/` du candidat pour réparer les 13 URLs disparues.

### Première vérification sur le serveur existant

1. Confirmer le compte cPanel et le Document Root réel de
   `actionavocat.ca` dans Domains → Manage et sa correspondance DNS.
2. Créer une sauvegarde complète dans un emplacement privé, hors dépôt,
   comprenant le `.htaccess`, les pages, médias et configurations
   nécessaires. Ne pas envoyer ni communiquer les mots de passe.
3. Confirmer que la sauvegarde peut être restaurée sur une copie isolée.
4. Comparer la présence des pages avant et après le 24 novembre. En
   particulier : `service/droit-civil/mise-en-demeure.html`,
   `service/droit-travail.html`, `services.html`.
5. Sur une copie locale du seul document root public, lancer
   `npm run audit:export -- /chemin/vers/export`. Ce script ne traverse
   pas les fichiers privés; il rapporte seulement si les chemins attendus
   sont présents, sans sauvegarder le chemin source dans le rapport.
6. Contrôler la configuration Apache et la priorité entre fichiers
   `.html` et répertoires homonymes ; ne pas remplacer le `.htaccess`
   existant ni modifier BasicAuth ou Passenger sans audit.
7. Si la source HTML manque, restaurer depuis **une sauvegarde du site
   historique**, puis vérifier les textes et les médias.
8. Si les fichiers existent mais les routes continuent de répondre 404,
   comparer le `.htaccess` historique avec la configuration active et
   faire le test sur copie avant toute correction réversible.
9. Mesurer le succès par l'absence de régression sur toutes les 17 URLs,
   y compris les 13 en panne. Tester les autres routes du sitemap et
   préserver les accès `/admin` et `/apps`.

### Ce qui a été prouvé

- Surveillance du 24 novembre : 17/17 OK.
- Surveillance du 5 décembre : 4/17 OK et 13 HTTP 404.
- Variantes publiques `.html` et `/index.html` : 0/13 fonctionnelle.
- La CI GitHub est verte sur les contrôles du candidat, mais **le serveur
  de production n'a pas été modifié**. Le problème n'est pas résolu.

Ticket : https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3

---


# DEPLOYMENT — ACTIONAVOCAT.CA

## Situation au 16 octobre 2026

- Production actuelle : https://actionavocat.ca/, ROMANOWSKI AVOCATS.
- Source GitHub : `takatakca/ACTIONAVOCAT.CA`, `main`.
- Hébergement historique cPanel/MochaHost : hypothèse de relève.
  Compte, document root, accès et applications : **non vérifiés en session**.
- Le dépôt n'est pas la copie complète du site original.
- **Pas de déploiement de production depuis GitHub aujourd'hui.**

## Commandes

```sh
npm run build              # candidats noindex
npm test                   # tests HTTP, statiques, garde
npm run dev                # http://127.0.0.1:4173
npm run audit:live         # liste des URL publiques connues
npm run inventory:public   # crawl public, rapports dans reports/
npm run preflight          # échec attendu actuellement
```

Le workflow `.github/workflows/ci.yml` construit et archive
`actionavocat-static-preview`. Le workflow `inventory.yml` explore les
routes publiques lors d'un changement de scripts/liste, ou manuellement,
sans accéder aux dossiers privés.

L'artefact `reports/apache-redirects.review.conf` contient des
**suggestions**, pas un `.htaccess` complet et jamais installé par CI.
Corriger les sources HTML historiques avant d'ajouter des redirections.

## Processus de migration

1. Identifier le compte et la configuration réelle; exporter le contenu
   public actuel en sauvegarde hors dépôt, avec contrôle d'intégrité.
2. Préserver `/admin`, `/apps`, Passenger, BasicAuth, `.htaccess`
   et médias, y compris les pages juridiques sous plusieurs sous-dossiers.
3. Restaurer la sauvegarde dans un espace isolé et tester un rollback.
4. Corriger les liens publics cassés identifiés par l'inventaire,
   sans supprimer une restriction Apache légitime.
5. Comparer chaque route existante (y compris le sitemap complet)
   à une page ou à une redirection explicitement approuvée.
6. Obtenir approbation de confidentialité, contenus et coordonnées.
7. Tester la candidate sur une adresse de prévisualisation protégée
   par accès et `noindex`. Tous les builds sont `noindex` par défaut.
8. Après toutes ces vérifications, préparer une compilation indexable
   avec `ACTIONAVOCAT_INDEXABLE=true npm run build`.
9. Faire passer `npm run preflight` (garde rouge aujourd'hui).
   Il exige un `deploy/release-approval.json` renseigné avec
   des références non sensibles aux vérifications/approbations.
10. Publier avec méthode de remplacement réversible et accès minimal,
    puis vérifier réellement les routes, certificats, fonctionnalités
    héritées et version servie (manifeste SHA).
11. Garder la restauration immédiatement disponible si la vérification
    post-déploiement échoue.

**Ne pas** coller le fragment d'exemple dans le `.htaccess` réel sans
avoir lu les directives Apache/Passenger actuelles. Aucun accès FTP/SSH
de cet environnement n'a été prouvé.

## Version et preuves

`dist/release-manifest.json` contient `sourceSha`, `indexable` et les
empreintes SHA-256 des pages. Une CI verte n'est pas une preuve du contenu
servi sur actionavocat.ca. Une publication réussie devra être démontrée
sur la cible avec ce manifeste et des tests HTTP.

La configuration d'un éventuel orchestrateur autonome de reprises
nécessite un service externe autorisé; aucun n'est configuré ici.
