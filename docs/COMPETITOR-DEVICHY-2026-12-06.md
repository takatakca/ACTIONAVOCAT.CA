# Benchmark concurrent direct — Devichy Avocats — 6 décembre 2026

## Sources publiques consultées

Un seul concurrent direct a été analysé :
**Devichy Avocats**, cabinet présent à Montréal et au Québec,
https://www.devichyavocats.com/fr/ .

Sources publiques consultées le 6 décembre :
- https://www.devichyavocats.com/fr/ : navigation, bureaux et accès à la prise de rendez-vous.
- https://www.devichyavocats.com/fr/reservez-une-consultation-par-telephone-en-ligne-ou-en-personne/ :
  liens de réservation dédiés aux consultations téléphoniques,
  en vidéoconférence ou en personne. Les trois liens dirigent
  vers le système tiers devichy.appointlet.com.
- https://www.devichyavocats.com/fr/bureau-de-montreal/ : bureaux,
  coordonnées et profils d'avocats.
- https://www.devichyavocats.com/fr/nos-avocats/ : présentation
  des professionnels.

Ce benchmark décrit exclusivement des fonctionnalités visibles sur
des pages publiques. Il n'atteste pas qu'une réservation complète,
un paiement ou un rendez-vous a été effectué dans le système tiers.

## Écarts démontrés avec la candidate GitHub

| Capacité | Devichy | Candidate ACTIONAVOCAT avant la session | Décision |
| --- | --- | --- | --- |
| Téléphone et courriel | Liens et coordonnées publics | Présents dans /contact | Conserver ; pas de duplication inutile |
| Choix du type de consultation | Trois choix et liens de réservation | Aucun parcours dédié | Fournir une information claire sans inventer d'offre confirmée |
| Agenda de réservation | Liens Appointlet publiquement visibles | Aucune intégration | **Dépend du propriétaire** : choisir un fournisseur, valider disponibilité, honoraires, confidentialité et accès autorisé |
| Présentation des professionnels | Profils nominaux et photos | Pas de portraits ni biographies vérifiés | **Dépend du propriétaire** : ne pas inventer de professionnels ni de titres |
| Bureaux et horaires | Pages des bureaux avec coordonnées | Présentation générale « Montréal, Québec » | **Dépend du propriétaire** : ne pas inventer adresses, horaires ou nouveaux établissements |
| Contenus d'information | Plusieurs pages sur les services | Six pages de services ; 13 URLs historiques en LIVE HTTP 404 | P0 : restaurer les vrais originaux, pas publier du contenu juridique inventé |

## Amélioration réellement développée dans GitHub

Commit `42db983012c4ef10a4fe02ade95e309a35a878cd` :
- Nouvelle page statique `/preparer-consultation` : préparer le
  premier échange, lire des questions pratiques, voir les coordonnées
  et appeler/écrire avec les liens déjà présents sur le site.
- Lien dans le menu, le pied de page et la page de contact.
- Aucune soumission de formulaire, aucun agenda fictif, aucun stockage
  de données du client, aucun nouveau service tiers.
- Texte explicite : téléphone, visioconférence et présentiel sont
  uniquement des **préférences à demander au cabinet**, non des
  créneaux/offres garanties.
- La FAQ n'annonce ni conseil juridique individuel, ni tarif inventé.

[Validation du code](https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47665714313) :
`success`, build/test (pas un déploiement).

## Garde de production conservée

La comparaison concurrentielle ne remplace **jamais** l'incident LIVE :
- 13/17 URLs historiques en HTTP 404.
- Page d'accueil et autres pages contrôlées en `noindex`, site bloqué
  par robots.txt, manifeste `indexable=false`.
- Le candidat GitHub est un remplacement partiel du contenu original.
- Pas de sauvegarde complète ancienne, de chemin cPanel, ni d'accès
  MochaHost confirmés dans cette session.
- Aucune opération n'a été effectuée sur le Document Root, .htaccess,
  /admin, /apps, DNS, courriels ou facturation.

**La page nouvellement ajoutée n'est pas déployée sur le site LIVE.**
Le projet ne peut pas être déclaré « complété à 100 % ».

## Décisions laissées au propriétaire, sans blocage des autres tâches

1. Fournir/autoriser l'accès au compte cPanel réel et une sauvegarde
   du site complet antérieure au 25 novembre; documenter le rollback.
2. Approuver les contenus juridiques et les renseignements professionnels
   qui seront restaurés; pas de copie directe non validée d'un concurrent.
3. Choisir, seulement si souhaité, un système de rendez-vous (et ses
   coûts, le cas échéant); consentir à toute intégration et à tout
   traitement de données. Aucune acquisition ou installation faite.
4. Approuver par item les opérations d'hébergement LIVE nécessitant un
   envoi externe. Pas de publication sur un environnement de pilote.

Le développement de la présentation ne peut être considéré fonctionnel
sur le domaine tant qu'un déploiement autorisé et sa vérification LIVE
n'ont pas été réalisés.
