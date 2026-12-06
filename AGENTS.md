## DIRECTIVE MATT ACTIVE — 5 décembre 2026

- Source de vérité : GitHub main + les documents Drive de coordination.
- Aucun achat. Aucun courriel, message, partage ou envoi externe sans
  un « oui » explicite de Matt pour l'item concerné.
- LIVE seulement : aucune publication sur un environnement de staging.
- Ne pas confondre push GitHub, CI verte et déploiement vérifié.
- Un test LIVE de 7 ressources sur 7 montre que le domaine sert déjà
  le candidat statique de ce repo, avec noindex + robots Disallow: /.
  Les 13 anciennes pages continuent de répondre HTTP 404. La cause du
  remplacement est inconnue et non imputable à un agent sans journal.
- NE PAS redéployer dist/. Préserver le document root original, .htaccess,
  /admin, /apps, les médias et les dossiers juridiques privés.
- Demander un accord spécifique avant toute mutation sur cPanel/MochaHost ;
  ne jamais envoyer dans le dépôt public des données client ou secrets.
- Preuve : https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609911037
- Priorité : issue https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3

---

## ALERTE P0 — 2026-12-05

Les 13 pages juridiques historiques ont commencé à retourner HTTP 404
à partir du 25 novembre (17/17 URLs OK le 24 novembre). Le diagnostic
sur les variantes .html et /index.html échoue aussi. Lire
docs/AGENT_HANDOFF.md et docs/CPANEL_RECOVERY.md avant tout travail.
Ticket : https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3

Une CI rouge pour live-watch signale de vrais échecs HTTP : NE PAS
désactiver ces alertes pour obtenir artificiellement du vert. Le
recovery exige l'accès au vrai serveur, sans écraser le site historique.

---

# AGENTS — ACTIONAVOCAT.CA

## Démarrage obligatoire

1. Lire `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`,
   `docs/TASK_QUEUE.md`, `docs/DECISIONS.md`, `docs/DEPLOYMENT.md`.
2. Vérifier GitHub `main` (SHA, PR, issues, workflows) avant toute écriture.
3. Exécuter `npm run build && npm test` après chaque modification de code.
4. Reprendre la première tâche réellement exécutable de `TASK_QUEUE.md`.
5. Pousser des commits cohérents, sans force-push ni secrets.
6. Mettre à jour `docs/AGENT_HANDOFF.md` avant la fin de session.

## Interdictions de publication destructive

La branche `main` contient un **candidat de migration**, pas une copie de
l'hébergement de production. Le site `https://actionavocat.ca/` existe déjà.
Ne JAMAIS remplacer automatiquement les fichiers de production avec `dist/`
avant l'import complet du site, la parité des URLs et un essai de restauration.

Préserver :
- `/admin` et BasicAuth ;
- `/apps`, Passenger/Node et toute application actuelle ;
- `.htaccess` et règles de réécriture/SSL ;
- guides juridiques et médias publiés, y compris les URLs imbriquées.

Un pipeline vert signifie « compilable », pas « production déployée ».
Le pré-contrôle `npm run preflight` **doit échouer** actuellement : c'est
intentionnel tant que les conditions restent incomplètes.

## Portée produit

ROMANOWSKI AVOCATS est une identité éditoriale autonome.
Ne pas fusionner son interface avec TAKATAK ni déplacer des données client.
N'ajouter aucun formulaire de dossier, authentification ou API juridique sans
modèle d'accès vérifié côté serveur, fondement de traitement et autorisation.
Ne pas publier des textes juridiques générés comme s'ils avaient été approuvés.

## Commandes

```sh
npm run build
npm test
npm run dev
npm run audit:live
npm run inventory:public
npm run preflight   # échec attendu actuellement
```

## Reprise après interruption

GitHub est la source de vérité. La session ne peut être relancée
automatiquement par ce fichier : cela exige un orchestrateur externe
explicitement autorisé et configuré. Ne pas inventer de service actif.
