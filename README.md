> **Incident P0, 5 décembre 2026 :** 13 URLs historiques retournent HTTP
> 404 depuis le 25 novembre. La CI du candidat est distincte de la santé du
> site public. Voir [l'issue #3](https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3)
> et [la procédure cPanel](docs/CPANEL_RECOVERY.md).
>
> Audit non destructif d'un export cPanel : `npm run audit:export -- /chemin/vers/export`.
> **Ne pas remplacer** le document root historique avec `dist/`.


# ACTIONAVOCAT.CA — ROMANOWSKI AVOCATS

**État au 14 octobre 2026 : reprise de contrôle du code source (candidat de migration).**

Le dépôt GitHub d'origine ne contenait qu'un titre README. Le domaine
https://actionavocat.ca/ héberge **déjà un site fonctionnel**, sous la marque
ROMANOWSKI AVOCATS. Le code de ce site n'est pas dans ce dépôt à ce jour.

Ce projet fournit donc une **base statique moderne et indépendante**, qui peut
être construite et inspectée sans toucher au site actuellement en ligne.
**Une compilation réussie n'autorise pas à remplacer le site existant.**

## Développement

Prérequis : Node.js 20+ (Node 22 recommandé), aucune dépendance npm externe.

    npm run build
    npm test
    npm run dev
    npm run preflight        # échec voulu tant que la migration est incomplète
    npm run inventory:public # exploration bornée et sans authentification

Puis visiter http://localhost:4173.

- Sortie statique : dist/ (non versionnée).
- Routes propres générées en fichiers .html et index.html.
- Interface responsive en français, navigation clavier, liens de contact.
- Aucune collecte de dossiers juridiques côté navigateur.
- SEO : balises title/description/canonical, sitemap, robots et JSON-LD.
- Audit public en lecture seule : npm run audit:live.
- Pipeline GitHub Actions : build, tests et artefact de prévisualisation.
- Surveillance quotidienne des URLs publiques via un second workflow GitHub Actions,
  sans accès cPanel et sans modification du site.

## Limites et précautions

Ce dépôt ne représente **pas** une copie fidèle du site existant : ses guides
juridiques détaillés, ses réalisations, son administration, ses médias et ses
applications Passenger n'ont pas encore été importés. Ne pas supprimer ces
ressources ni faire de synchronisation destructive.

Les dossiers **/admin** (BasicAuth) et **/apps** (Passenger), ainsi que
l'actuel fichier .htaccess racine, sont hors périmètre de cette version.
Le fragment de réécriture proposé dans deploy/htaccess-fragment.txt est
informatif et doit être intégré après audit du fichier existant.

Voir [docs/AGENT_HANDOFF.md](docs/AGENT_HANDOFF.md), [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md),
[docs/TASK_QUEUE.md](docs/TASK_QUEUE.md), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
et [docs/DECISIONS.md](docs/DECISIONS.md) pour la relève et les
étapes à effectuer avant un éventuel déploiement. Les textes ici sont des
présentations générales ; ils ne constituent pas des avis juridiques.

Aucun secret, configuration d'hébergement ou mécanisme de déploiement en
production n'a été inventé.

## Déploiement et conformité

Le contrôle `npm run preflight` bloque volontairement une éventuelle
substitution en production tant que les guides juridiques, les URLs
historiques, `/admin`, `/apps`, les sauvegardes et les validations métier
ne sont pas vérifiés. Le modèle d'approbation est
`deploy/release-approval.example.json` : aucune valeur fictive ne vaut
approbation. Le workflow manuel `inventory.yml` peut produire un inventaire
public borné; il ne sauvegarde aucun corps de page HTML dans GitHub.

### Vérifications du 16 octobre 2026

Le crawl contrôlé a relevé **34 URLs : 17 HTTP 200, 16 HTTP 404 et
1 HTTP 403**. Quatorze corrections de liens vers des destinations
vérifiées sont proposées, sans application au site hébergé.
Voir [l'audit public](docs/PUBLIC_ROUTE_AUDIT.md).

La prévisualisation est désormais `noindex` par défaut.
Une éventuelle compilation indexable n'est autorisée qu'après reprise
des routes, validation juridique, sauvegarde et passage du contrôle
`npm run preflight`.

## Incident LIVE confirmé — 5 décembre 2026

La surveillance du site indique 13 URLs historiques HTTP 404 depuis le 25 novembre.
Un rapprochement des empreintes SHA-256 du site avec la candidate GitHub
([rapport 47609845236](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609845236))
a trouvé **7 fichiers sur 7 identiques** (pages publiques, CSS et JavaScript).
La production en ligne a aussi `noindex,nofollow,noarchive`, un
`robots.txt` avec `Disallow: /` et un manifeste `indexable=false`.
Ceci constitue une **publication LIVE de la candidate incomplète** ; ni
le mécanisme ni l'auteur du déploiement ne sont identifiés.
**Ne pas publier le candidat de neuf pages une nouvelle fois.** Rechercher
le document root original et les sauvegardes avant toute correction.
Les contrôles LIVE sont en lecture seule et n'envoient aucun message externe.
Voir [l'incident #3](https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3)
et [la procédure de restauration](docs/CPANEL_RECOVERY.md).
