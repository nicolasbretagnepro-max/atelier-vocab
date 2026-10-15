# Livraison — Routine quotidienne du 15 octobre 2026

Le parcours validé remplace la routine quotidienne. Le corpus, les identifiants et les compteurs historiques sont conservés ; les autres modes restent accessibles. Aucune dépendance supplémentaire.

## Ce que fait la routine

- Deux nouveautés par défaut, réglables à une. Jusqu'à huit révisions arrivées à échéance, dix mots distincts et vingt-quatre rencontres maximum, reprises comprises.
- Si huit à onze mots sont dus, une seule nouveauté ; à partir de douze, priorité aux révisions et aucune nouveauté. Les mots futurs ne remplissent jamais une séance.
- Les nouveaux mots sont présentés avec leur sens et un exemple avant toute question. Ensuite viennent la compréhension, le contexte accompagné et les rappels adaptés au niveau du mot. Aucun rappel autonome au premier jour.
- Le Boss désigne les derniers rappels déjà prévus, sans ajouter une nouvelle série. Il peut être réduit ou absent si la séance ne permet pas d'espacer suffisamment les rencontres, notamment le premier jour.
- Trois erreurs au maximum sur toute la séance. La troisième affiche d'abord sa correction puis le bilan ; rouvrir ou recharger ne recharge pas les vies. Les modes libres restent accessibles.
- Une réponse avec indice reste accompagnée. Les accents et la casse ne sont pas pénalisants ; une petite faute sur un mot long n'est tolérée que si elle ne désigne pas un autre mot du corpus.
- La saisie, l'indice, les choix, la correction et les vies sont sauvegardés. Profil et séance sont notés dans une même écriture. Un refus du stockage affiche un message et laisse réessayer sans doubler la récompense.
- Les onglets de routine utilisent Web Locks quand disponible, plus des contrôles de révision et d'identité de question. Une action ancienne ne note pas la nouvelle question.
- Après dix minutes actives, une invitation à faire une pause ou voir le bilan apparaît. Il ne s'agit pas d'un chronomètre éliminatoire ; la durée réelle dépend du rythme de lecture.

## Espacement et statut appris

Le chemin nominal, en cas de réussites suffisantes, est J0, J1, J3, J7, J14, J30, J60, J90, J150, puis tous les quatre-vingt-dix jours. Un retard repart de la date réelle. Répéter un mot le même jour ne multiplie pas les preuves d'apprentissage.

Le nouveau statut appris exige deux jours de compréhension, trois jours de rappel autonome, au moins quatorze jours depuis l'introduction et un rappel après sept jours sans exposition connue dans l'app. Une erreur ou une aide au rappel autonome relance l'accompagnement et une visite le lendemain. Les réussites historiques restent conservées ; elles ne sont pas transformées artificiellement en preuves autonomes.

Les exercices complémentaires déjà reliés à la notation alimentent ce suivi pour les mots entrés dans la nouvelle routine. « Revoir le mot » reste neutre pour les erreurs et les XP, mais sa révélation validée compte comme une exposition. L'app ne peut pas observer les rencontres avec un mot en dehors de ses écrans.

## QCM et JSON

La routine utilise uniquement les distracteurs vérifiés encore compatibles avec les définitions actuelles. Un changement du mot ou d'un distracteur pendant une séance entraîne un passage neutre. Les contextes à choix doivent avoir une revue pour la phrase exacte.

Sur le corpus vérifié de 780 mots, 309 ont des choix de définition vérifiés et compatibles. Les autres utilisent une reconstitution accompagnée avec le sens et des lettres visibles. Cela permet de travailler tout le corpus sans fabriquer de choix ambigus. Une réponse approximativement synonyme n'est pas automatiquement déclarée correcte.

La source JSON distante existante, les mots ajoutés et leur synchronisation restent en place. L'état `routineLearning` et la séance sont ajoutés au profil existant et inclus dans les exports/imports. Aucun effacement de progression n'est nécessaire. Une ancienne routine déjà terminée aujourd'hui conserve son bilan ; le nouveau planning démarre le jour suivant.

## Vérifications

- `node tests/run.cjs` : 132 tests réussis et compilation des quatre blocs JSX.
- Audit du corpus réel : 780 mots ; aucune revue périmée, définition identique, absence d'exemple ou fuite dans les phrases à trous signalée par l'outil. Les définitions contenant le mot cible sont aussi masquées dans les rappels.
- Navigateur local : chargement des 780 mots et 94 figures, découverte avant question, QCM, reconstitution, saisie conservée au rechargement, correction persistante, deux erreurs puis troisième erreur et arrêt, bilan réouvrable.
- Profil avancé fictif importé sur localhost : Boss, rappel autonome, indice accompagné, XP différenciés, bonus de fin unique et échéances distinctes au bilan.
- Contrôles à 393 × 852, 320 × 568 et taille bureau ; pas de débordement horizontal sur les vues contrôlées, saisie de routine à 18 px. Les mots croisés génèrent toujours leur découverte et leur grille.
- Revue indépendante : quatre défauts importants reproduits, chacun couvert par un test puis corrigé : accueil avec sauvegarde endommagée, validation de séance incomplète, indice sur contenu périmé et révélation neutre oubliée par le suivi. Dates importées invalides et actions différées également sécurisées.
- Cache PWA v17 : modules et worker versionnés ensemble ; installation incomplète refusée pour conserver le cache précédent.

Publication du code `4c9451e` confirmée : workflow GitHub Pages réussi, onze fichiers publics identiques au commit livré et interface publique ouverte sur sa fiche de découverte avec trois vies. Le rapport produit est conservé dans `publication-routine-verification.json`, dans le dossier de travail parent du dépôt.

## Limites de la validation

Le clavier Safari sur un iPhone physique n'est pas disponible dans cet environnement : la taille de saisie et les formats mobiles ont été contrôlés dans le navigateur, sans prétendre à un test sur l'appareil. La qualité sémantique des QCM repose sur les revues éditoriales disponibles, pas sur une garantie automatique de synonymie pour les 780 mots. La sauvegarde reste locale au navigateur ; l'export du profil reste le moyen de la transférer entre appareils.
