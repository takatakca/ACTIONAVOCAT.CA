# Mise à jour P0 — 2026-12-05 (America/Toronto)

Le site historique **actionavocat.ca** est toujours accessible sur certaines
routes, mais les résultats de surveillance se sont dégradés depuis le
**25 novembre 2026**.

| Observation | Preuve |
| --- | --- |
| Dernier passage de 17/17 URL en HTTP 200 | [24 novembre, run 45507159034](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/45507159034) |
| Dernier contrôle du code de surveillance | [run 47594053744 — CI verte](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47594053744) |
| Contrôle HTTP avec variantes, 5 décembre | [run 47594053696 — 4 OK, 13 HTTP 404](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47594053696) |
| `.html` ou `/index.html` rétablit une route en panne | **0/13**, constaté par les sondes publiques |
| Script de diagnostic d'export cPanel | `npm run audit:export -- /chemin/vers/export` |
| CI du script de diagnostic | [run 47594137254 — succès](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47594137254) |
| GitHub HEAD examiné avant corrections | `a5b188692819ef13c5c22e673b509d29ae3e153f` |
| Dernier commit de code validé avant documentation | `bfb7bda3150c07b789ca7bde31491b25e5983e4c` |
| Ticket incident | [#3 — incident 404](https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3) |
| Déploiement du nouveau candidat sur le domaine | **Non** ; la production historique n'a pas été modifiée |

La source GitHub est toujours un **candidat statique partiel de neuf pages**,
pas une copie authentifiée du site MochaHost. La disparition des routes
n'est pas résolue par une compilation verte. Le plan d'hébergement TAKATAK
du **4 novembre 2026** indique qu'actionavocat reste sur MochaHost ; il
ne prouve pas l'état de la configuration du compte aujourd'hui.

Il faut identifier le document root réellement servi, retrouver les fichiers
et `.htaccess` existants, prendre une sauvegarde et valider une restauration
sans toucher à `/admin`, `/apps` ou aux données des clients.

---


# PROJECT_STATUS — ACTIONAVOCAT.CA

Actualisation : **2026-10-16**, America/Toronto.

| Domaine | Statut constaté |
| --- | --- |
| GitHub | https://github.com/takatakca/ACTIONAVOCAT.CA |
| Branche active | `main` |
| Commit technique vérifié avant documentation | `fdc1692bef76a3fbafc5922ee8b938922635a71f` |
| CI | Succès : https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/38953718753 |
| Surveillance site historique | Succès le 15 et 16 octobre 2026 |
| Audit public | 34 URLs ; 17 HTML 200, 16 HTTP 404, 1 HTTP 403 |
| Liens réparables recensés | 14 propositions vers des cibles HTTP 200 ; 3 cas à examiner |
| Candidat GitHub | 9 pages statiques et routes propres de prévisualisation |
| Protection SEO prévisualisation | `noindex,nofollow` et `robots.txt` Disallow par défaut |
| Publication dans actionavocat.ca | **Non effectuée et non vérifiée** |
| Remplacement du site historique | Bloqué par la parité, l'export cPanel et la validation métier |

## Livrables opérationnels

- Site statique responsive en français, navigation clavier et métadonnées.
- Générateur HTML/sitemap/robots et manifeste d'empreintes SHA-256.
- Serveur local avec réponse 400/404/405, entêtes de sécurité et URLs propres.
- Tests HTTP, contrôle de version, parité, garde de migration.
- CI GitHub Actions verte, artefact de prévisualisation, surveillance
  quotidienne en lecture seule.
- Inventaire public sur modification de la liste de routes et en manuel.
- Rapport d'anomalies + suggestions `RedirectMatch` exactes et vérifiables.
- AGENTS.md et documents de continuité de l'agent.

## Travaux bloquants et risques actuels

Le site actuel n'est **pas** représenté intégralement dans le dépôt.
Il manque le code source de production, les guides complets, les médias,
l'administration, les applications Passenger et la configuration Apache
réelle. Une migration sans comparaison serait destructive.

Les 17 anomalies du crawl sont documentées dans
[PUBLIC_ROUTE_AUDIT.md](PUBLIC_ROUTE_AUDIT.md). Elles appartiennent au
site hébergé actuel et ne sont pas corrigées simplement par le push GitHub.

Il manque une sauvegarde vérifiée, un test de restauration, l'accès confirmé
au document root et les approbations de confidentialité/contenu juridique.
L'exécution `npm run preflight` doit rester rouge avant leur résolution.
