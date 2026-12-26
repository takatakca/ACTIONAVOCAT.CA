## 26 décembre 2026 — issue #3, diagnostic de restauration hors ligne

Le contrôle `npm run recovery:ready` examine désormais les deux variantes HTML.
Un doublon exige une vérification du routage Apache. Un fichier inaccessible,
lié ou sans titre valide ne peut plus être masqué par une autre variante.
Les quatre nouveaux tests échouaient sur 206ac91f. Le build local du correctif
et les 41 tests réussissent. Le contrôle de `dist/` refuse toujours la publication
(code 1, seulement 4 des 17 routes historiques présentes).

La [surveillance du 25 décembre](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/51835810354)
a relevé 13 réponses 404. Le ticket reste ouvert. Aucune mutation de production.
Obtenir les copies publiques isolées de la racine actuelle et de la sauvegarde
antérieure au 25 novembre. Comparer les copies et tester le retour arrière
avant toute restauration autorisée. Conserver noindex et ne pas publier dist/.

Signé Codex, Écran 2, le 26 décembre 2026.

## 14 décembre 2026 — reprise flotte, 05 h 34 HNE

Notes GitHub et journal Drive relus, main 99fd9b56 inchangé. Nouvelle surveillance LIVE [job 151572957285](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/49212457607/job/151572957285) à 05:34:33–35 HNE : 4/17 routes historiques HTTP 200, 13/17 404, zéro variante de récupération. [Job empreintes 151572964487](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47661096754/job/151572964487) : blocage SEO confirmé par l'alerte, 1/7 octets identiques à l'ancien commit de référence a98b4a7e. Ne pas interpréter cet ancien référentiel comme le main courant.

Blocage : accès autorisé au document root MochaHost et sauvegarde privée restaurable du 24 novembre ou antérieure non disponibles. Volet indépendant : ajout du comparateur hors ligne `npm run recovery:compare` des deux copies publiques isolées. Détecte les pages historiques récupérables pour revue, les différences, doublons de contenu, alias ambigus, chemins non sûrs et sources absentes. Ne copie aucun fichier, ne produit ni autorisation ni preuve de rollback, ne publie pas de contenu. Tests synthétiques, non assimilables aux deux véritables copies. CI à vérifier sur HEAD. Incident #3 demeure ouvert; aucun merge ou déploiement.

---

## 14 décembre 2026 — Supervision fleet, 05 h 20 HNE

Relève et journal Drive relus. Le document maître TAKATAK hébergement, modifié à 00:26 HNE, confirme que actionavocat reste sur MochaHost volontairement. Recherche ciblée dans le dossier de coordination (sauvegarde/backup/cPanel/MochaHost) : aucun export restaurable spécifiquement attribué à ActionAvocat identifié; ne pas confondre les autres projets.

Preuves GET fraîches : [job 151564386128](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/49212457607/job/151564386128), artefact 16740135011 lu : 4/17 HTML 200, 13/17 404, 26/26 variantes 404 à 05:20:37 HNE. [Job empreintes 151564407148](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47661096754/job/151564407148), artefact 16739880846 lu : 5/5 HTML avec noindex,nofollow,noarchive, robots.txt Disallow: /, manifeste HTTP 200 indexable=false, local-build sans SHA Git. Comparaison réelle hors ligne contre l'artefact 16461664122 de main 99fd9b56 : 7/7 empreintes SERVIES identiques. Titre accueil ROMANOWSKI AVOCATS | Cabinet en litige civil à Montréal. Aucun SHA Git servi déclaré; le job d'empreintes ancien a98b4a7e donne 1/7, ce n'est pas la référence main.

PR #4 complétée : le triage hors ligne exige un rapport LIVE de la bonne origine, distingue routes non vérifiées et échecs observés, rejette doublons, faux booléens et succès incohérents. Un export incomplet ou malformé ne permet pas d'inventer une cause; les erreurs HTTP hors 404 sont distinguées. Aucun rapport partiel ne peut certifier toutes les routes. Aucune approbation de release générée, aucun accès protégé ni mutation production. CI à vérifier sur HEAD.

NO-GO. Priorité unique : accès autorisé au document root MochaHost réel et sauvegarde privée restaurable du 24 novembre ou antérieure, puis audit local, preuve rollback et approbation des textes. Ne pas remplacer dist/ ni lever prématurément noindex.

---

## 14 décembre 2026 — Supervision fleet, 03 h 46 HNE

Les deux jobs de lecture publique relancés à 03:46:39–03:46:40 HNE confirment 4/17 routes historiques HTTP 200, 13/17 HTTP 404 et 0 variante disponible ([job 151508546075](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/49212457607/job/151508546075)). Les cinq pages HTML échantillonnées portent noindex,nofollow,noarchive, sans X-Robots-Tag noindex ; robots.txt HTTP 200 Disallow: / ; manifeste HTTP 200 indexable=false, source locale sans SHA Git ([job 151508553959](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47661096754/job/151508553959), artefact 16732302326).

Le job d'empreinte utilise un ancien commit a98b4a7e (1/7 correspondance). Recomparaison hors ligne des sept SHA-256 SERVIS de cet artefact neuf avec les fichiers de l'artefact de build main 99fd9b56152f47cdba1e40211e6dee0525e80452 (artefact 16461664122, [CI 48660320119](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/48660320119)) : **7/7 identiques**. Accueil : ROMANOWSKI AVOCATS | Cabinet en litige civil à Montréal (titre du fichier aux octets identiques). Cela prouve la parité des ressources échantillonnées, pas la version complète, le processus de publication ni une restauration. Le SHA servi reste non déclaré.

PR #4 complétée par une séparation stricte des preuves d'empreinte, SHA manifeste et disponibilité SEO : plus de faux verdict de déploiement avec trois fichiers seulement, SEO non vérifié si preuves requises manquantes, redirections non suivies pour les empreintes exactes. Tests unitaires hors réseau ; aucune mutation production. Le journal Drive a été relu, recherche nominale ActionAvocat : trois notes connues, aucune sauvegarde spécifique identifiée dans ces résultats. L'issue #3 reste NO-GO. Ne pas réinstaller dist/ ni enlever noindex avant restauration des pages historiques approuvées. Prochaine priorité : accès autorisé au document root MochaHost et copie privée de la sauvegarde restaurable du 24 novembre ou antérieure.

---

## 14 décembre 2026 — Fleet 8/15, branche de diagnostic uniquement (HNE)

Main de départ : `99fd9b56152f47cdba1e40211e6dee0525e80452`. Le dernier run de surveillance [49212457607](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/49212457607) a vérifié à 23 h 28 HNE le 13 décembre : 4/17 HTTP 200, 13/17 HTTP 404, aucune variante de réécriture disponible. Build CI [48660320119](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/48660320119) vert. Le journal Drive du 10 décembre confirme l'absence de l'export réel et de la sauvegarde historique. Aucun SHA servi nouveau vérifié.

La branche `fleet8/strict-public-route-monitor-20261214` durcit la surveillance publique : GET uniquement, redirections manuelles limitées aux variantes équivalentes de la même route et du même domaine, refus des redirections vers une autre page ou un espace protégé, HTTP 200 HTML et titre non vide exigés. Tests de régression simulés; aucun appel de test à la production. Ce correctif de diagnostic ne restaure pas les fichiers historiques. Aucun merge ni déploiement; issue #3 ouverte. La cause serveur reste indéterminée. Prochaine priorité : obtenir les copies privées du document root actif et d'une sauvegarde restaurable du 24 novembre ou antérieure; ne jamais mettre ces copies dans GitHub public.

---

## 10 décembre 2026 — Incident nº 3 ouvert

À 17 h 13 HNE, les GET publics sur les 17 routes historiques ont donné 4 réponses HTML valides et 13 erreurs HTTP 404. Aucune des 26 variantes de ces 13 chemins n’a rétabli une page. Les sept ressources du contrôle d’empreintes sont identiques au build de `ba95f66`. Les cinq pages HTML contrôlées portent `noindex`, robots.txt interdit l’exploration et le manifeste indique `indexable=false` sans SHA Git. [Surveillance GitHub du 10 décembre](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/48471014946)

La page `/preparer-consultation` répond désormais HTTP 200. Son empreinte SHA-256 publique et celle du fichier compilé correspondent (`3d1a4f2133881c30284f65d6da168a0a88d08e32b0c05ebe3ccdefa34bad946e`). Le mécanisme de publication reste inconnu.

Le test d’audit d’export écrivait ses données fictives dans le rapport opérationnel `reports/export-parity.json`. Il s’exécute désormais dans un répertoire temporaire isolé. Après compilation des 10 pages et passage des 23 tests dans une copie propre, aucun rapport d’export fictif n’était présent. Le triage indique que les 13 diagnostics exigent l’export. Régénérer tout ancien rapport de provenance incertaine depuis une copie authentifiée avant de l’utiliser.

La recherche dans les sources accessibles n’a fourni ni export privé de la racine active MochaHost, ni sauvegarde restaurable datée du 24 novembre ou antérieure. La prochaine étape est d’auditer ces copies et de vérifier le retour arrière. Le précontrôle reste bloqué par les 13 routes absentes, le mode noindex et l’approbation manquante. La restauration LIVE exige ensuite l’accord de Matt, la validation des textes du cabinet et le contrôle des 17 pages, de l’indexation et des services protégés. Aucun fichier de production modifié.

## Relève — directive de finalisation du 6 décembre 2026

Source de vérité au début : `a2d97282469725eea7d8e48393c2a2f9b85609a1`.
La recherche Drive a confirmé que le dossier principal d'hébergement
daté du 4 novembre indique explicitement : **actionavocat reste sur
MochaHost**. Son journal Codex du 7 novembre confirme qu'il n'existe
pas de déploiement automatique depuis ce repo et qu'il manque les
pages historiques. Aucune nouvelle sauvegarde du Document Root propre
à ACTIONAVOCAT n'a été trouvée dans ces notes.

Un concurrent direct a été étudié : **Devichy Avocats**.
[Analyse complète](COMPETITOR-DEVICHY-2026-12-06.md).
Leur site public affiche la prise de rendez-vous via Appointlet pour
téléphone/vidéo/présentiel et des profils détaillés.
La candidate ACTIONAVOCAT ne possède pas de prise de rendez-vous réelle.
Une page d'orientation sans collecte de données a donc été
implémentée en code, avec des modalités à confirmer auprès du cabinet :
`/preparer-consultation` (commit
`42db983012c4ef10a4fe02ade95e309a35a878cd`).
CI réussie :
https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47665714313

La surveillance LIVE déclenchée par le push a de nouveau **échoué** :
https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47665714314 .
Le build GitHub ne déploie aucun fichier sur cPanel ; le nouvel ajout
n'est **pas** LIVE et aucun déploiement n'a été tenté.

**Blocage vérifié :** 13 anciennes routes 404 et noindex sur les pages
LIVE. L'accès cPanel/document root, la sauvegarde historique et
l'approbation des textes juridiques restent dépendants du propriétaire.
Aucune suppression du garde `preflight`, aucun déploiement forcé,
aucune collecte de données confidentielles.

---
## Piste publique pour l'archive historique — 6 décembre 2026

Des **indexations de recherche** encore visibles portent des titres
et descriptions des anciennes pages ROMANOWSKI AVOCATS, dont :
- https://actionavocat.ca/service/droit-civil/mise-en-demeure
- https://actionavocat.ca/service/droit-civil/recouvrement-de-creances
- https://actionavocat.ca/service/droit-affaires/contrats-commerciaux
- https://actionavocat.ca/realisation-assurance
- https://actionavocat.ca/service/droit-travail
- https://actionavocat.ca/service/droit-civil/admissible-petites-creances

Ce sont des **résultats de moteur de recherche avec contenu ancien**
et non une preuve que les pages fonctionnent encore. Les requêtes LIVE
de GitHub Actions rapportent toujours HTTP 404 sur ces URLs. Ces liens
servent uniquement à identifier les noms originaux pour les sauvegardes
cPanel et les diagnostics, **pas** à reconstituer et publier des textes
juridiques depuis des extraits de moteur de recherche.

---
## Dernière relève — 6 décembre 2026, 9 h 29 HNE

Les deux surveillances LIVE ont été relancées aujourd'hui :
**4/17 URLs HTTP 200, 13/17 HTTP 404, 7/7 fichiers candidats identiques**;
noindex sur les cinq pages contrôlées, robots.txt bloquant et manifeste
indexable=false. Détails et liens de preuve dans
[docs/LIVE-RECOVERY-STATUS-2026-12-06.md](LIVE-RECOVERY-STATUS-2026-12-06.md).

Deux scripts complémentaires ont été poussés sur main et validés par CI :
`recovery:ready` (audit local de l'export historique) et détection
`X-Robots-Tag` en LIVE. Aucun déploiement cPanel n'a été effectué.
**Blocage actif : source historique et document root cPanel introuvables.**
Issue #3 reste ouverte. Garder les restrictions Matt, ne pas deviner
la cause, le déployeur ni la disponibilité d'une sauvegarde.

---

## Preuve complémentaire du manifeste LIVE — 5 décembre 2026

Dans l'artefact du run
https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609911037,
les sept ressources étudiées concordent, et les trois indicateurs SEO
sont bloquants. Le manifeste LIVE indique une source de build « local »,
sans SHA Git vérifiable. Aucune preuve ne permet d'attribuer le
déploiement à un agent ou à GitHub Actions.

Le workflow forensic est maintenant volontairement **en échec** pour
signaler une production noindex; ne pas le rendre vert artificiellement.
La CI du code en main est indépendante.

La session ne dispose pas d'un connecteur actif à cPanel :
le connecteur du navigateur Opera était déconnecté et l'accès Chrome
au compte d'hébergement n'est pas disponible. La recherche de plugins
n'a révélé aucune connexion cPanel opérationnelle déjà installée.
Ne pas envoyer de messages, achats, ou fichiers externes sans oui de
Matt par item. Pas de publication sur staging, LIVE uniquement.

---

## HANDOFF CRITIQUE — 5 décembre 2026, 23 h HNE

Référentiel : takatakca/ACTIONAVOCAT.CA, branche main.
HEAD initial vérifié : 58742e5b9ca307b22aca1228bec28c13433ea208.
PR ouvertes : 0 ; incident P0 #3 toujours ouvert.

**Dernière tâche terminée :** démontrer que 7 fichiers LIVE sur 7 sont
byte-identiques au candidat statique GitHub. Vérifier que l'accueil
publie noindex,nofollow,noarchive, que robots.txt contient Disallow: /,
et que le manifeste est indexable=false. Preuve de surveillance :
https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609845236. Le run suivant du contrôle SEO a volontairement échoué
sur le blocage réel de l'indexation. Le build et les tests restent verts.

**Commits de code de cette session :**
- 603be6d35ba91230df8ba3058d416001ec70ea2a : audit export + triage ;
- 8591b5a20eae4ecbac37e6a84cd2ec248ae5c3a5 : correction import-safe ;
- c63dba64c38f2925c2a4bd5a0f32295011f78b3d : empreintes LIVE ;
- 8a8866371489492763d24c2515faffab1173f03e : robots meta ;
- 6f5b09a0746d6da071366fe1082500cc00c7498d : alerte SEO bloquante.
Cette note est elle-même poussée dans un commit ultérieur : vérifier le
SHA exact de main après publication.

**Fichiers de code modifiés :** scripts/audit-export.mjs,
tests/export-audit.test.mjs, scripts/triage-live.mjs,
tests/triage-live.test.mjs, scripts/live-fingerprint.mjs,
tests/live-fingerprint.test.mjs, package.json,
.github/workflows/live-fingerprint.yml, README.md.
Docs modifiés : PROJECT_STATUS, TASK_QUEUE, AGENT_HANDOFF,
DEPLOYMENT, DECISIONS, CPANEL_RECOVERY.

**Tâche active et blocages :** retrouver le document root réellement servi,
le .htaccess historique, la source des pages d'avant le 25 novembre et une
sauvegarde restaurable. Les 13 anciennes routes sur 17 restent en 404.
Le plan Drive du 4 novembre place actionavocat sur MochaHost, mais aucun
accès cPanel ou sauvegarde du site n'est disponible dans cette session.
Un dossier juridique Romanowski trouvé dans Drive n'est pas la source du site.

**Statut de publication :** la version statique candidate est bel et bien
servie en LIVE (7/7 empreintes), mais aucun des commits de cette session
n'a été déployé sur cPanel. Le mécanisme historique de mise en ligne est
inconnu. Ne pas remplacer dist/ : cela reproduirait les erreurs et noindex.

**Prochaine action exacte :** compte cPanel et document root, sauvegarde
privée d'avant le 25 novembre, audit:export sur copie puis triage:live,
préparation d'une restauration LIVE réversible autorisée, préservation
de /admin, /apps et médias. Ne pas publier sur staging.

**Règles nouvelles :** aucun achat, aucun envoi externe sans oui de Matt
par item, LIVE seulement. Les vérifications et commits internes au dépôt
ne constituent pas des autorisations de mutation de l'hébergement.

---

# Relève prioritaire — 2026-12-05 (America/Toronto)

## Dépôt et dernier état vérifié

- Dépôt : `takatakca/ACTIONAVOCAT.CA`
- Branche : `main` (publication du code autorisée dans ce dépôt).
- HEAD à la reprise : `a5b188692819ef13c5c22e673b509d29ae3e153f`.
- Dernier commit de code poussé et CI réussie :
  `bfb7bda3150c07b789ca7bde31491b25e5983e4c`
  ([run 47594137254](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47594137254)).
- Un commit documentaire postérieur à `bfb7bda` contient cette relève ;
  consulter le SHA exact de `main` sur GitHub avant tout nouveau changement.
- Aucune PR ouverte et aucune issue ouverte au début de cette session ;
  création depuis de [l'issue #3](https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3).

## Dernière tâche terminée

Investigation de la **régression de production depuis le 25 novembre**.
Le 24 novembre, 17/17 URLs fonctionnaient. Le 5 décembre, 13 sont HTTP 404
et 4 HTML HTTP 200. Toutes les variantes `.html` et `/index.html` des
13 échecs ont également échoué. Le résultat est consigné dans l'artefact
`actionavocat-live-diagnostics` du
[run 47594053696](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47594053696).

Développement effectué :
- `scripts/live-probes.mjs` (variantes d'URL et masquage des chemins).
- `scripts/audit-live.mjs` (diagnostic et rapport JSON, aucun accès privé).
- `.github/workflows/live-watch.yml` (rapport conservé même en échec).
- `tests/live-probes.test.mjs` (couverture des cas 404 et de confidentialité).
- `scripts/audit-export.mjs` (contrôle d'une copie locale du document root,
  sans lecture du contenu juridique ou des fichiers privés).
- `tests/export-audit.test.mjs` (export fictif et refus des liens symboliques).
- `package.json` (commande `audit:export`).
- `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`,
  `docs/DECISIONS.md`, `docs/AGENT_HANDOFF.md`, ce runbook.

## Vérifications réellement exécutées

- GitHub `main`, arborescence, PRs, issues et workflows consultés.
- Logs du 24 novembre (17/17 200) et du 5 décembre (4/17 200) comparés.
- Pipeline build/test complet du dernier commit de code :
  succès, [run 47594137254](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47594137254).
- Surveillance avec variantes : exécutée, résultat **échec de santé réel**
  (13 HTTP 404, zéro variante disponible).
- Données Google Drive vérifiées : un plan d'hébergement daté du 4 novembre
  place actionavocat sur MochaHost. Un dossier nommé Romanowski trouvé dans
  Drive contient des documents relatifs à une affaire juridique, **pas une
  sauvegarde du site**. Ne pas confondre ces documents sensibles avec les
  fichiers publics à migrer.

## Travail en cours / prochaine action exacte

**P0 : restaurer les 13 URL historiques** à partir du vrai serveur
MochaHost/cPanel. Fournir une sauvegarde complète hors GitHub et effectuer
un essai de restauration sur copie, puis exécuter le contrôle local
`npm run audit:export -- /chemin/vers/export`. Comparer la sortie aux
fichiers du 24 novembre. Réparer la configuration réelle ou restaurer les
fichiers sans écraser `/admin`, `/apps` et `.htaccess`.

## Déploiement réel et accès nécessaires

- **GitHub `main` mis à jour ; site existant non déployé depuis ce dépôt.**
- Les prévisualisations restent `noindex`, le `preflight` de migration
  bloque encore la sortie en production.
- Compte cPanel, document root, accès à la configuration Apache et
  sauvegarde/restauration confirmée manquent dans cette session.
- N'ajouter aucun secret ni aucun document client au dépôt GitHub public.
- Le P0 n'est pas corrigé ; les erreurs répétées de surveillance sont
  attendues tant que les fichiers/configuration ne sont pas restaurés.

---


# AGENT_HANDOFF — ACTIONAVOCAT.CA

## Revue séquentielle — 7 novembre 2026, signée Codex

Mandat actuel du propriétaire : revoir, fusionner, pousser et vérifier les dépôts GitHub un par un. DÉBUT et ÉTAPE consignés dans l’issue 1 et dans le journal Drive d’opérations avant les changements.

- PR documentaire 2 relue et fusionnée à `23dc4adb20be765f8ef76af97dfbaef76057f62d`. La seule branche de travail est maintenant intégrée. CI `static-preview` réussie.
- Vérification fraîche Node 22 : `npm run build` réussi, `npm test` 10/10, `npm run preflight` bloqué comme prévu. La candidate contient 9 pages, mais 13 routes publiques connues ne sont pas reprises. Le build reste noindex et la preuve de publication est absente. Ne pas remplir artificiellement les attestations manquantes.
- `https://actionavocat.ca/` répond HTTP 200. Aucun remplacement de ses fichiers, DNS, règles Apache, `/admin` ou `/apps` n’a été réalisé.
- Aucune application liée à ce dépôt dans les deux contrôleurs Coolify consultés; aucun onglet cPanel connecté disponible. Le véritable export de production, les médias et la configuration, puis la sauvegarde/restauration restent nécessaires avant une publication complète.
- FIN de cette revue : fusion/push documentaire terminés, **publication de production techniquement bloquée**. Le dernier commit documentaire et sa CI sont suivis dans l’issue 1. Les zones sont libérées et la tournée continue sur le dépôt suivant. La source applicative n’a pas été modifiée.

Signature : Codex — 2026-11-07 UTC. Les notes historiques suivantes sont conservées.


**Date de dernière session : 2026-10-16, America/Toronto.**
**Repository :** https://github.com/takatakca/ACTIONAVOCAT.CA
**Branche :** `main`.
**Dernier SHA technique explicitement vérifié avant documentation :**
`fdc1692bef76a3fbafc5922ee8b938922635a71f`.
La documentation mise à jour sera poussée après ce commit : consulter
**le SHA du HEAD GitHub réel** avant toute modification.

## Dernière tâche complétée

- Inventaire en lecture seule des routes publiques réelles (34 URLs).
- 17 HTTP 200 HTML, 16 HTTP 404, 1 HTTP 403.
- Génération automatique de 14 suggestions vers des cibles déjà validées
  HTTP 200, avec 3 chemins non résolus.
- Production de rapports `public-routes.json`, `broken-links.json` et
  `apache-redirects.review.conf` (artefacts GitHub, non publiés).
- Masquage des chemins internes renvoyés par certaines erreurs HTTP.
- Prévisualisation SEO `noindex,nofollow,noarchive` par défaut.
- Contrôle de migration bloquant et approbation explicite prévue.
- **CI réussie** sur le commit `fdc1692` :
  https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/38953718753
- **Inventaire automatisé réussi** avant dernier changement SEO :
  https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/38953606269

## Tâche actuellement en cours

Comparer l'inventaire des URLs et des liens cassés avec les vrais fichiers
de production. La source réelle est toujours hors GitHub et ses répertoires
protégés n'ont pas été inspectés.

## Fichiers de code modifiés au cours de cette session

- `scripts/build.mjs`, `scripts/serve.mjs`
- `scripts/preflight.mjs`, `scripts/inventory-public.mjs`
- `scripts/route-audit.mjs`, `scripts/redirect-preview.mjs`
- `src/content.mjs`, `src/template.html`
- `tests/http.test.mjs`, `tests/site.test.mjs`
- `tests/preflight.test.mjs`, `tests/route-audit.test.mjs`
- `tests/redirect-preview.test.mjs`
- `package.json`, `.gitignore`
- `.github/workflows/ci.yml`, `inventory.yml`, `release-gate.yml`
- `deploy/release-approval.example.json`
- `AGENTS.md`, `README.md`, documents de `docs/`

## Vérifications et erreurs

- GitHub HEAD initial de session : `9ed8a3edb0dfc315946a76032bc31e4d0fa21235`.
- Aucune PR ou issue ouverte au début de la session.
- `npm run build`, `npm test` : réussite attestée par GitHub Actions
  sur les commits techniques, dont `fdc1692`.
- Les artefacts de prévisualisation et d'inventaire sont produits dans
  les runs GitHub Actions.
- `npm run preflight` : **doit échouer** tant que la source d'origine,
  les anciennes URLs et les approbations sont manquantes.
- Le crawl relève 17 erreurs HTTP, non corrigées sur la production.
- Un ancien chemin interne de serveur a été exposé par une redirection
  d'erreur : les nouveaux rapports masquent ce chemin, mais l'ancien
  serveur doit être corrigé après accès et sauvegarde.

## Statut réel du déploiement

**Aucun déploiement des nouvelles pages en production.**
Le site public historique reste en place. Ni l'accès SSH/FTP exact,
ni le document root, ni le plan de restauration n'ont été validés.

## Accès et preuves nécessaires

- Export de fichiers et règles du document root du bon compte cPanel,
  sans importer de secrets ni de données clients dans un dépôt public.
- Accès de lecture et de validation pour `/admin` et `/apps` sans
  en publier les contenus privés.
- Sauvegarde vérifiée et essai de restauration.
- Approbation des pages juridiques, coordonnées et confidentialité.
- À terme, identifiants de publication à privilèges minimaux, en secrets
  GitHub, après confirmation du serveur de destination.

## Prochaine action exacte

1. Vérifier `main` et la dernière CI, lire `AGENTS.md`.
2. Consulter `docs/PUBLIC_ROUTE_AUDIT.md` et le dernier inventaire.
3. Récupérer l'export autorisé des fichiers historiques et `.htaccess`,
   puis corriger les liens relatifs cassés dans **leur vrai fichier source**.
4. Réintégrer les guides et médias validés sans supprimer les routes.
5. Réaliser sauvegarde/restauration et approbation métier, puis seulement
   déployer de façon réversible après `npm run preflight` réussi.

**Pas de relance automatique de session :** un orchestrateur externe
explicitement autorisé et configuré est requis; ne pas en inventer un.
