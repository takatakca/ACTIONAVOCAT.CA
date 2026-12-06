## Reprise « finalisation » — 6 décembre 2026

- [x] Lire le dernier `main`, les notes de relève et l'issue #3.
- [x] Relire le fichier maître Drive d'hébergement (actionavocat reste
  sur MochaHost) et le journal Codex du projet.
- [x] Analyser **un** concurrent direct : Devichy Avocats ;
      fonctionnalités vérifiées et écarts documentés dans
      [le benchmark](COMPETITOR-DEVICHY-2026-12-06.md).
- [x] Ajouter au candidat une page de préparation à la consultation,
      sans formulaire ni agenda fictif, et des accès à cette page.
- [x] Pousser le code, CI GitHub verte.
- [ ] Obtenir le **document root cPanel LIVE** et une vraie sauvegarde
      historique ; aucun accès actuellement vérifié.
- [ ] Restaurer les 13 URL et leur contenu légal approuvé,
      puis corriger la politique SEO `noindex` / `robots.txt`.
- [ ] Vérifier en LIVE les 17 URL, les contenus, les indexations,
      /admin, /apps et le rollback avant de fermer #3.
- [ ] Pour une réservation en ligne réellement fonctionnelle,
      propriétaire : choisir et autoriser une intégration, politique
      de données et modalités ; aucun fournisseur acheté ou connecté.

La page ajoutée au dépôt n'a **pas été déployée LIVE**.
On ne peut pas déclarer la finalisation à 100 %.

---
## Réévaluation du 6 décembre 2026 — P0 toujours actif

- [x] Rejouer les tests GET LIVE : 4/17 HTML 200, 13/17 HTTP 404.
- [x] Rejouer l'empreinte LIVE : 7/7 fichiers identiques et SEO bloqué.
- [x] Mesurer meta noindex sur cinq pages, X-Robots-Tag absent sur celles-ci,
      robots.txt globalement bloquant et manifeste indexable=false.
- [x] Ajouter un audit local `npm run recovery:ready` et ses tests.
- [x] Étendre l'alerte LIVE aux en-têtes X-Robots-Tag et autres pages HTML.
- [x] Constater CI verte sur ces deux changements, sans mutation LIVE.
- [ ] **Restaurer la source du site historique** depuis une sauvegarde
      vérifiée d'avant le 25 novembre, après identification du vrai cPanel.
- [ ] Tester rollback, valider les textes juridiques et le bon contenu.
- [ ] Faire corriger sur LIVE les 13 404 et les trois blocages SEO,
      avec accord par item et contrôle complet post-intervention.

Consulter [le rapport horodaté et les preuves](LIVE-RECOVERY-STATUS-2026-12-06.md).

---

## P0 — anomalie LIVE confirmée le 5 décembre 2026

- [x] Comparer octet pour octet 7 ressources LIVE avec le build Github :
      7/7 SHA-256 identiques. Preuve : https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609845236.
- [x] Confirmer que l'accueil LIVE est noindex, que robots.txt interdit
      les robots, et que le manifeste LIVE est indexable=false.
- [x] Corriger l'audit d'export pour distinguer un vrai fichier d'un dossier,
      ajouter un triage croisé des rapports, et conserver des tests verts.
- [x] Faire échouer le contrôle LIVE SEO sur ces blocages, sans masquer
      la réussite de la compilation du code.
- [ ] Trouver quel compte et quel document root MochaHost/cPanel servent
      le candidat GitHub. Ne pas attribuer un déploiement à un agent sans logs.
- [ ] Retrouver l'ancien site : HTML complet, médias, .htaccess, /admin
      BasicAuth, /apps Passenger; obtenir une sauvegarde restaurable d'avant
      le 25 novembre et vérifier le retour arrière.
- [ ] À partir d'une copie privée locale, auditer l'arborescence et la parité
      des anciennes URLs avec les scripts déjà développés.
- [ ] Sur LIVE uniquement et après autorisations requises, restaurer les
      pages manquantes et enlever les blocages d'indexation quand le
      contenu complet et approuvé est servi.
- [ ] Confirmer 17/17 URLs HTTP 200, SEO indexable, document root correct,
      et aucune régression sur les dépendances privées.

**Règles Matt :** aucun achat et aucun envoi externe sans son oui par item.
Aucun site de staging publié. Ne pas redéployer dist/ actuel.

---

# P0 actif — régression des pages historiques, 5 décembre 2026

Ticket : https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3

- [x] Comparer les surveillances du 24 novembre et du 5 décembre.
- [x] Vérifier 17 routes publiques ; constater 13 HTTP 404 depuis le 25 novembre.
- [x] Tester automatiquement les variantes `.html` et `/index.html` :
      aucune des 13 routes n'est rétablie.
- [x] Générer `reports/live-watch.json` même lors d'un échec, sans
      collecter les contenus HTML ni accéder à `/admin` et `/apps`.
- [x] Créer et vérifier un audit local non destructif des exports cPanel.
- [ ] Identifier le compte MochaHost/cPanel **effectivement actif** et
      son document root. Le plan du 4 novembre disait « MochaHost »,
      sans fournir d'accès actuel vérifié.
- [ ] Exporter et sauvegarder les vrais fichiers du site, les médias et
      le `.htaccess` ; garder secrets et documents client HORS GitHub.
- [ ] Exécuter sur une copie locale
      `npm run audit:export -- /chemin/vers/document-root-exporte`.
- [ ] Comparer la structure de l'export aux 13 routes 404 et à une
      sauvegarde du 24 novembre ou antérieure.
- [ ] Envisager une correction `.htaccess` uniquement si les fichiers sont
      présents et la configuration originale est vérifiée ; autrement
      restaurer les fichiers historiques depuis une sauvegarde approuvée.
- [ ] Tester en staging, puis restaurer les URL manquantes par une opération
      réversible ; préserver `/admin`, `/apps`, BasicAuth et Passenger.
- [ ] Faire repasser les 17 URL en 200 avec un contenu correct ; confirmer
      absence de données internes exposées et valider la restauration.
- [ ] Préserver les anciennes pages SEO, revoir les contenus juridiques
      et compléter ensuite le contrôle `preflight` du candidat GitHub.

**Première action réellement bloquée : disposer de l'export de production
et d'une sauvegarde restaurable du bon compte cPanel.**

---


# TASK_QUEUE — ACTIONAVOCAT.CA

## P0 — blocages de production

- [x] Inventaire public initial automatique : 34 chemins, 17 HTML 200,
  16 erreurs 404, une erreur 403.
- [x] Générer un rapport séparé proposant 14 corrections vers des
  destinations déjà vérifiées (3 chemins non résolus).
- [ ] Récupérer une copie de la racine Web cPanel du **bon compte**
  (sans secrets ni données clients dans GitHub), des médias, et du
  `.htaccess` réel. Vérifier le document root et les applications.
- [ ] Corriger dans les sources du site historique les liens `href`
  relatifs qui créent `/service/service/...`; examiner les 404 `.html`.
- [ ] Vérifier individuellement les 3 chemins non résolus, y compris
  `/service` HTTP 403 (ne pas supprimer de protection sans raison).
- [ ] Corriger les erreurs qui exposent une arborescence interne dans
  certaines redirections 404 de l'ancien serveur Apache.
- [ ] Inventorier toutes les autres URLs publiques via sitemap,
  arborescence cPanel et logs. 34 routes ne sont pas un inventaire complet.
- [ ] Sauvegarde hors dépôt public + preuve d'une restauration réussie.
- [ ] Vérifier `/admin` BasicAuth, `/apps` Passenger et les chemins imbriqués.
- [ ] Vérifier et faire approuver les contenus juridiques, les coordonnées
  et la politique de confidentialité.

## P1 — candidate et qualité

- [x] Construction Node 22 sans dépendances npm externes.
- [x] Tests HTTP de navigation, statuts, sécurité et manifeste.
- [x] Prévisualisation `noindex` par défaut.
- [x] Contrôle de migration documenté et mode indexable explicite.
- [x] Surveiller la production via workflow GitHub en lecture seule.
- [ ] Réintégrer les guides, médias et pages historiques réels et approuvés.
- [ ] Tester le CSS, les URLs propres, le référencement et l'accessibilité
  sur une copie de production, sans interrompre le serveur existant.
- [ ] Réviser le traitement de données et les formulaires sources, s'ils
  existent, avec autorisations vérifiées côté serveur.

## P2 — préparation puis publication vérifiée

- [ ] Confirmer qui héberge actionavocat.ca et les chemins exacts.
- [ ] Créer une cible isolée de prévisualisation, protégée de l'indexation.
- [ ] Comparer routes et médias exhaustifs, confirmer rollback.
- [ ] Réaliser les vérifications humaines requises, créer
  `deploy/release-approval.json` sans secrets.
- [ ] Compiler la release `ACTIONAVOCAT_INDEXABLE=true npm run build`
  puis obtenir `npm run preflight` vert.
- [ ] Mettre en place le déploiement réellement autorisé, avec journal,
  sauvegarde et retour arrière.
- [ ] Contrôler le domaine réel, le commit servi, HTTPS, le SEO et
  l'absence de régression sur `/admin` et `/apps`.

## Prochaine action exactement

**Importer et comparer les fichiers de production cPanel** avec les
routes et liens constatés dans [PUBLIC_ROUTE_AUDIT.md](PUBLIC_ROUTE_AUDIT.md).
Sans cet export, continuer à développer les contrôles indépendants,
mais ne pas envoyer `dist/` sur le document root du site historique.
