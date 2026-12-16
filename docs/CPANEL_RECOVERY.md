## Nouveau fait confirmé LIVE — 5 décembre 2026

Le test https://github.com/takatakca/ACTIONAVOCAT.CA/actions/runs/47609845236 atteste que 7 fichiers
sur 7 sont byte-identiques à la candidate GitHub. Les 13 autres routes
historiques sur 17 restent en HTTP 404; aucune variante ne fonctionne.
En outre, l'accueil porte noindex,nofollow,noarchive, robots.txt interdit
l'exploration et le manifeste déclare indexable=false.

Cela démontre que le site public **sert la candidate incomplète**.
Cela ne démontre pas que les fichiers originaux aient été effacés du
serveur. Inspecter d'abord le document root, les dossiers adjacents,
les sauvegardes et les logs du 24-25 novembre.

Ne pas écraser le document root avec une autre version de dist/.
Ne pas retirer noindex tant que les contenus juridiques complets ne
sont pas approuvés; une restauration LIVE réversible doit traiter
simultanément les anciennes URLs et la politique d'indexation.
L'accès à l'hébergement et les envois externes exigent l'accord de Matt
pour chaque opération concernée.

---

# ACTIONAVOCAT.CA — restauration contrôlée de pages historiques

## Incident

Les 17 routes publiques auditées étaient en HTTP 200 le 24 novembre 2026.
Le 5 décembre, 13 étaient HTTP 404, y compris des URLs profondes indexées.
Une recherche GET sur les variantes .html et /index.html n'a rétabli
aucune de ces 13 routes. Les fichiers ne sont **pas encore** prouvés
absents : seul l'administrateur du serveur peut confirmer le document root.

## Matériel à obtenir

- Identité exacte du cPanel qui héberge actuellement actionavocat.ca.
- Copie du document root (pages publiques HTML, CSS, images, scripts).
- Copie du .htaccess et les éventuelles redirections configurées dans
  cPanel → Domains / Redirects.
- État des extensions et configurations Apache/Passenger, en conservant
  /admin (BasicAuth) et /apps (applications).
- Sauvegarde privée datée du 24 novembre ou antérieure, si disponible.
- Preuve d'une restauration réussie sur un emplacement de staging.

**Ne pas** importer dans GitHub public des identifiants, messages
client-avocat, sauvegardes complètes non expurgées ni données personnelles.

## Audit local des fichiers (sans téléversement)

Depuis le dépôt, sur un dossier de copie isolée du document root :

    npm run audit:export -- /chemin/vers/export

Le fichier ignoré par Git, reports/export-parity.json, donne pour chaque
route connue les noms attendus et leur présence. Il n'inspecte que la
liste des routes publiques et trois marqueurs (.htaccess, /admin, /apps).
Les liens symboliques sont refusés et les contenus ne sont jamais lus.

## Deux scénarios

**Pages présentes dans l'export :** comparer le Document Root réel, les
règles de réécriture et les erreurs Apache, y compris la priorité entre
service/foo.html et service/foo/ ; tester en staging puis restaurer de
manière réversible la configuration d'origine approuvée.

**Pages absentes de l'export :** retrouver les fichiers historiques
depuis une sauvegarde fiable (pas les 9 pages candidates GitHub), puis
restaurer sur copie, vérifier la mise en page et tous les liens, et
publier les fichiers nécessaires après validation.

## Succès de la reprise

- 17/17 routes suivies répondent HTTP 200 HTML avec le bon contenu.
- Aucun changement involontaire dans /admin et /apps.
- Anciennes URLs et sitemap plus large contrôlés, aucun nouveau 404.
- Rollback documenté et sauvegarde vérifiée.
- La CI confirme le changement mais **ne remplace pas** les tests HTTP
  sur la production réelle.

Issue de suivi : https://github.com/takatakca/ACTIONAVOCAT.CA/issues/3

## Triage croisé sans mise en ligne (ajout 5 décembre 2026)

Après récupération autorisée et strictement locale d'un export
de fichiers publics, comparer le rapport HTTP existant
\`reports/live-watch.json\` et \`reports/export-parity.json\` via :

    npm run triage:live

Le script ne fait **aucune** requête réseau et n'applique aucune
restauration; il produit \`reports/recovery-triage.json\` non versionné.
Sans export cPanel, il indique \`export-required-cannot-diagnose\`
et **ne prétend pas connaître la cause**. Si la page est physiquement
présente, il suggère de vérifier Document Root et Apache. Sinon, il
suggère de comparer une ancienne sauvegarde authentique.

Règles du propriétaire : LIVE seulement, aucun achat ni envoi externe
et aucune modification du compte d'hébergement sans oui explicite de Matt
pour chaque action correspondante.



## 14 décembre — contrôle de qualité des preuves du triage

Le rapport de surveillance doit identifier https://actionavocat.ca, la date du contrôle et l'absence de mutation. Les 17 routes attendues sont comptées séparément : saines, en échec observé, non vérifiées. Un rapport tronqué, dupliqué ou incohérent ne peut produire un verdict de parité historique. Une erreur autre que 404 exige une analyse HTTP, pas une conclusion sur la présence d'un fichier. Un export local incomplet ou malformé ne prouve pas une cause. Les résultats restent des indices techniques : aucune approbation de publication ni preuve de rollback n'est générée. Ne jamais joindre une sauvegarde au dépôt public.


## 14 décembre — comparaison des deux copies locales avant restauration

Sur deux **copies publiques isolées et immuables pendant l'audit**, jamais directement sur la production :

    mkdir -p reports
    npm run --silent recovery:compare -- /copie-actuelle /copie-historique > reports/recovery-comparison.json

Le rapport couvre les 17 routes connues, distingue fichier disponible dans la sauvegarde, octets identiques ou différents, source manquante, alias ambigus et chemins refusés. Une page dupliquée ou invalide impose une revue. Le script refuse les racines communes/imbriquées, liens symboliques ou physiques et fichiers de plus de 1 Mio ; seules les variantes HTML explicitement inventoriées sont lues. Aucun corps HTML, titre, hash ou chemin absolu n'est publié dans le rapport. Il ne parcourt ni les médias ni les espaces privés et ne teste pas Apache. Une comparaison n'est pas une restauration, ne vérifie ni provenance ni date de sauvegarde et ne délivre aucune autorisation. Conserver le rapport localement. Ne jamais transmettre les copies dans GitHub public. Les fichiers existants restent intacts.
