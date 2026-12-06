## Reprise du 6 décembre 2026 — bilan concurrent et développement

Le benchmark Devichy (réservation en ligne, téléphone/vidéo/présentiel,
profils) est documenté dans
[COMPETITOR-DEVICHY-2026-12-06.md](COMPETITOR-DEVICHY-2026-12-06.md).
Une page de préparation de consultation avec téléphone et courriel
est codée sur main ; CI du code
[47665714313](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47665714313)
réussie. **Le domaine LIVE n'a pas reçu ce changement.**

La régression des 13 anciennes URL et l'interdiction SEO persistent
selon la dernière surveillance. La restauration requiert toujours le
Document Root et la sauvegarde originale du site complet; l'hébergement
MochaHost est confirmé dans le plan Drive, sans accès validé à cPanel.

---
## État confirmé — 6 décembre 2026, 9 h 29 HNE

LIVE en défaut : **13/17 HTTP 404**, **5/5 pages HTML avec
meta noindex**, robots.txt Disallow: /, manifeste indexable=false;
sept fichiers LIVE correspondent à l'aperçu incomplet GitHub.
L'analyse renouvelée et les deux commits de diagnostic testés sont
consignés dans [LIVE-RECOVERY-STATUS-2026-12-06.md](LIVE-RECOVERY-STATUS-2026-12-06.md).
Aucune opération sur le serveur; issue #3 toujours ouverte.

---

## Précision du rapport forensic LIVE — 5 décembre 2026

La deuxième empreinte du site LIVE, conservée par la surveillance
https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609911037,
confirme à nouveau 7 ressources sur 7 identiques aux fichiers GitHub.
Le manifeste public contient une source de build « local » (pas de SHA de
commit de 40 caractères) et indexable=false. Cette mention de build
local ne permet pas de nommer une personne ni un mécanisme de publication.
Le contrôle SEO a **échoué comme prévu** pour ne pas masquer le noindex
et robots.txt Disallow: /. La CI du code est séparée et réussie.

Le bon compte cPanel, son document root, une sauvegarde vérifiée et un
rollback restent indisponibles : **0 correction de production effectuée**.

---

## PRIORITÉ LIVE — 5 décembre 2026, 23 h HNE

**Découverte vérifiée :** le site LIVE sert exactement le candidat statique
de ce dépôt sur les 7 fichiers contrôlés : accueil, droit civil, droit des
affaires, litiges en assurance, contact, style CSS et JavaScript.
Les 7 empreintes SHA-256 sont identiques. [Preuve du run](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609845236).

Le LIVE affiche les directives SEO noindex,nofollow,noarchive dans son
accueil; robots.txt contient Disallow: / ; release-manifest.json indique
indexable=false. Ce n'est pas une inférence visuelle : ces valeurs ont été
lues par l'audit GitHub Actions depuis actionavocat.ca.

Les 13 routes historiques sur 17 continuent de répondre HTTP 404.
La nouvelle candidate a donc été servie en production, contrairement à
l'ancien énoncé « candidate jamais déployée ». Son origine, son auteur et
son mécanisme de déploiement restent **inconnus** : aucun workflow du
dépôt n'écrit sur cPanel.

Le workflow d'empreintes doit dorénavant échouer tant que le LIVE bloque
les robots, sans dissimuler les preuves. La CI code distincte est verte.
[Issue de restauration](https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3).

**Blocage de production :** confirmer le document root et retrouver la
copie d'avant le 25 novembre, y compris les anciennes pages et les
applications protégées. Aucun accès cPanel confirmé. Aucune mutation de
l'hébergement faite pendant cette session.

---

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
