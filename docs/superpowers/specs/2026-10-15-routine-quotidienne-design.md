# Routine quotidienne : parcours et règles de référence

Date : 15 octobre 2026. Statut : proposition consolidée, à relire avant le plan de développement. Ce document décrit le comportement cible ; il ne décrit pas une fonctionnalité déjà développée.

## Objectif et décisions exprimées

Apprendre des mots français inconnus rencontrés dans les livres et journaux, pour les comprendre, les retenir et pouvoir les réemployer. Usage prioritaire sur iPhone 15, séance quotidienne de 5 à 10 minutes. Les nouveautés sont présentées avant toute tentative de rappel. Le clavier devient progressivement attendu après des rencontres réussies sur plusieurs jours. Le défi doit porter sur des différences de sens pertinentes, avec une seule réponse défendable.

Décision explicite du 15 octobre : trois erreurs maximum pour l'ensemble de la routine évaluée, et non uniquement pour le Boss. Les détails opérationnels ci-dessous constituent la proposition à vérifier avec l'utilisateur.

## Volume, sélection et durée

- Objectif normal : deux nouveautés, six à huit révisions lorsqu'elles sont disponibles ; dix mots distincts maximum. Une séance peut être plus courte au début du parcours ou lorsque les révisions ne sont pas dues.
- Parmi les mots à réviser, choisir les échéances les plus anciennes ; à échéance égale, donner priorité à une difficulté récente, puis au mot le moins récemment travaillé. Les erreurs historiques cumulées ne peuvent pas monopoliser la sélection.
- Sélectionner au plus huit révisions. Proposition de régulation selon le nombre total de mots dus : deux nouveautés si moins de huit sont dus, une si huit à onze sont dus, aucune à partir de douze. Ne jamais remplir avec des révisions futures pour atteindre dix mots.
- Les mots actifs possèdent eux aussi une prochaine échéance. « En apprentissage » ne signifie pas qu'ils doivent tous revenir chaque jour.
- Une nouveauté reçoit normalement trois rencontres : découverte, compréhension, contexte accompagné. Une révision reçoit une question principale, plus une seconde rencontre si elle est récente ou difficile et que le budget le permet.
- Maximum vingt-quatre rencontres au total, fiches de découverte et reprises comprises. Les questions du Boss font partie de ce total. Réserver au plus deux reprises, une par mot ; les séparer de l'erreur par au moins deux questions sur d'autres mots, sinon reporter la reprise au lendemain.
- Cible de sept minutes, sans compte à rebours pendant une question. Le volume seul ne garantit pas dix minutes pour tous les lecteurs : après dix minutes d'activité effective, proposer le bilan ou la pause sans pénalité. Le temps passé avec la page masquée n'est pas compté. Cette limite n'invente aucune réponse aux questions restantes.

## Exercices et progression

### Découverte

Afficher `word`, `nature`, la définition et `example_1` avec le terme mis en évidence. Ne pas doubler la définition courte et la longue lorsqu'elles sont presque identiques. Le bouton « Continuer » n'est ni une question évaluée ni une preuve de rappel.

### Compréhension : mot vers définition

Afficher le mot et trois définitions dont une seule est correcte. Quatre choix sont possibles uniquement s'ils sont tous validés et pertinents. La définition correcte vient de `definition_courte`, avec recours à `definition` si nécessaire pour éviter une simplification trompeuse. Ne jamais proposer les définitions courte et longue du même mot comme deux réponses concurrentes.

Les mauvaises réponses viennent d'un jeu éditorial vérifié pour les définitions actuelles exactes. Chaque mauvaise réponse doit avoir une différence de sens explicable. Les ressemblances de formulation ne sont qu'un contrôle supplémentaire, pas une validation sémantique. Mélanger l'ordre une seule fois par question, puis le conserver.

### Contexte accompagné : définition et phrase vers mot

Afficher `example_cloze_1`, un indice de sens suffisamment précis, et des mots à sélectionner. La consigne demande le mot étudié sous sa forme de base. Après réponse, afficher `example_1` complet, avec sa conjugaison ou son accord d'origine. L'apprenant n'est pas interrogé sur la conjugaison.

Vérifier les choix pour le contexte et le sens demandés. Une validation de distracteurs de définitions ne vaut pas automatiquement validation pour une phrase. Si le contexte ne permet pas une question claire, employer la définition seule ou un exercice accompagné de remplacement.

### Rappel accompagné : définition vers saisie avec lettres

Demander uniquement `word`, avec une consigne explicite (« Écris le verbe à l'infinitif », par exemple) et des lettres révélées. Calculer ces lettres depuis le mot sans ajouter de champ au corpus. Ce format peut servir de remplacement lorsque les choix de QCM manquent. Une reconstitution aidée ne compte jamais comme un rappel autonome.

### Rappel autonome : définition vers saisie sans lettres

Après des compréhensions réussies sur deux journées antérieures distinctes, demander le mot sans lettres visibles au départ. Le bouton « Un indice » reste disponible ; son utilisation transforme la rencontre en rappel accompagné. Aucun premier rappel autonome n'est imposé le jour de découverte du mot.

Ignorer casse et accents pour la notation du vocabulaire, puis montrer l'orthographe correcte. Une coquille ne peut être tolérée que si elle désigne sans ambiguïté le mot attendu et ne correspond pas à un autre mot du corpus. Ne pas accepter globalement des synonymes comme des réponses exactes.

### Boss : dernier rappel

Regrouper les deux ou trois dernières questions de la séance sous « Boss · Dernier rappel ». Elles portent sur les mots déjà travaillés et utilisent les mêmes formats selon leur niveau : accompagné pour une nouveauté, autonome pour un mot prêt à être rappelé seul. Elles remplacent des questions prévues ; elles ne s'ajoutent pas au budget et ne retirent pas automatiquement les aides.

Sur une séance trop courte pour espacer convenablement ces rappels, proposer moins de questions finales plutôt que répéter immédiatement la réponse venant d'être montrée.

## Trois erreurs sur la routine entière

- Démarrage à zéro erreur, trois vies visibles. Les erreurs sont cumulées entre compréhension, contexte, rappel et Boss, sans remise à zéro entre les étapes.
- Une réponse fausse à une question évaluée consomme une seule vie. « Je ne sais pas » ou la révélation directe de la réponse à cette question comptent comme un oubli, donc une erreur. Lire la fiche de découverte ne coûte aucune vie.
- Demander un indice ne coûte pas de vie ; réussir avec lui reste une réussite accompagnée. Une réponse fausse après indice coûte une vie. Un signalement de question ambiguë est neutre : aucune vie, réussite, récompense ou modification de maîtrise.
- Après la troisième erreur, montrer la correction, puis le bilan. Aucune quatrième question évaluée n'est présentée. La session prend l'état `stopped-errors`, distinct d'une routine entièrement terminée.
- Conserver les résultats et récompenses déjà obtenus. Aucun bonus de routine complète pour une séance arrêtée. Une activité réellement effectuée peut maintenir la régularité, indépendamment de la réussite.
- Ne pas permettre de recommencer la même routine le même jour pour restaurer les vies. Les autres modes restent accessibles et ne rechargent pas le compteur quotidien. La prochaine journée commence avec trois vies.
- Une question ne peut produire qu'un résultat : doubles clics, validation au clavier et reprise après fermeture ne doivent pas la noter deux fois.
- Les mots déjà présentés mais insuffisamment travaillés restent actifs et sont proposés le lendemain ; les mots jamais présentés restent nouveaux.

## Échéances et statut appris

Parcours de référence sans difficulté, dates relatives à la découverte :

| Jour | Rencontre | Échéance suivante si le niveau attendu est atteint |
|---|---|---|
| J0 | Découverte, compréhension, contexte accompagné | J1 |
| J1 | Compréhension et rappel accompagné | J3 |
| J3 | Premier rappel autonome | J7 |
| J7 | Rappel autonome, avec l'autre exemple lorsque pertinent | J14 |
| J14 | Rappel autonome, passage possible à appris | J30 |
| J30 | Entretien autonome | J60 |
| J60 | Entretien autonome | J90 |
| J90 | Entretien autonome | J150 |
| J150 et suivants | Entretien autonome | Quatre-vingt-dix jours après chaque réussite autonome |

Les dates ne sont pas des obligations indépendantes des résultats : une réussite accompagnée à un stade exigeant l'autonomie ne fait pas avancer à l'étape autonome suivante ; elle programme une nouvelle rencontre le lendemain avec une aide adaptée. Une erreur remet le mot en apprentissage actif, prévoit une rencontre accompagnée le lendemain et interrompt la série de rappels autonomes, sans effacer l'historique.

Si une reprise a lieu tard, la prochaine échéance est calculée depuis la rencontre réellement effectuée, pas depuis une date théorique passée. Ne pas empiler plusieurs questions pour les journées manquées. Une répétition le même jour n'avance qu'une seule fois l'échéance.

Critères du statut « appris » :

1. Compréhension réussie sur au moins deux dates distinctes. Une confirmation issue d'un format accompagné est identifiée comme telle ; elle ne remplace jamais une preuve de rappel autonome.
2. Trois rappels autonomes sur trois dates distinctes depuis la dernière erreur ou utilisation d'aide à un rappel autonome. Une aide utilisée n'est pas affichée comme une erreur, mais interrompt cette série de preuve d'autonomie.
3. Au moins quatorze jours depuis la découverte.
4. Au moins l'un de ces rappels a lieu après sept jours sans présentation intermédiaire de la réponse. Les rencontres dans les autres modes sont prises en compte lorsqu'elles sont disponibles sur ce profil.

Un rappel autonome à partir de J30, après acquisition du statut appris, permet « retenu dans la durée ». Ces statuts mesurent une performance dans l'application, pas une garantie d'usage spontané dans toutes les situations. Les mots appris continuent leurs révisions d'entretien.

## Contenu JSON et qualité éditoriale

Le contrôle du JSON distant du 15 octobre donne 780 fiches, toutes avec `word`, `nature`, `definition_courte`, `definition`, `example_1`, `example_cloze_1`, `example_2`, `example_cloze_2`. `memory_tip` n'est présent que pour huit mots : son affichage est facultatif. Le fichier complémentaire de revue contient des QCM utilisables pour 309 mots dans la version du 6 octobre ; les 780 mots ne sont pas tous déclarés vérifiés.

- Conserver le format de base, les identifiants stables et la source GitHub/Gist. Les dates, échéances, vies et réponses appartiennent au profil utilisateur, pas au JSON de vocabulaire.
- Utiliser le premier exemple pour introduire le mot et le deuxième pour varier un exercice ultérieur. Contrôler qu'ils apportent une variation utile ; ne pas supposer que deux champs garantissent deux contextes distincts.
- Conserver une revue éditoriale distincte, liée au mot et aux définitions exactes. Pour les choix en contexte, lier aussi la validation à la phrase exacte. Une modification de sens ou de phrase invalide les choix concernés.
- Quand un QCM est indisponible, proposer explicitement une reconstitution accompagnée depuis les champs existants. Elle ne devient ni un QCM improvisé ni une réussite autonome. Le parcours reste utilisable, avec une variété moindre tant que les choix éditoriaux ne sont pas complétés.
- Vérifier la relation entre phrase complète et phrase à trou. Si le trou est inexploitable ou ambigu, utiliser un rappel fondé sur la définition plutôt que créer une phrase artificielle.
- Si le mot ou toute définition utilisable manque, isoler la fiche de la séance avec un diagnostic de données. Si seul l'exemple manque, la définition peut continuer à servir. Aucune donnée défectueuse ne consomme une vie.
- Une seule définition et un seul exemple sont montrés à la fois. La correction expose le bon sens et la différence avec le choix erroné, puis une phrase complète. Les astuces ne sont affichées que si elles existent.

## Persistance, compatibilité et interface

La session est un objet daté contenant les mots sélectionnés, les questions, leur ordre, la position des choix, l'index en cours, les réponses, les aides et le compteur d'erreurs. Une reprise après navigation ou rechargement le même jour restaure cet objet et les résultats déjà notés. Le seul ajout possible à la file est une reprise bornée après erreur. Le jour est défini dans le fuseau du profil, initialisé depuis celui de l'appareil. Au changement de jour, archiver la séance inachevée avec ses résultats réels ; créer la routine du nouveau jour depuis les échéances et rendre trois vies. Ne pas rouvrir la file d'hier comme une seconde routine aujourd'hui.

Ne pas modifier la question en cours lorsqu'un corpus est rechargé en arrière-plan. Une réponse du mot n'est enregistrée sur le corpus courant que si son identifiant et le sens évalué correspondent encore. Une fiche devenue incompatible est passée sans erreur. Le prochain démarrage utilise le nouveau corpus.

Conserver la progression historique, les identifiants et les anciennes dates d'échéance. Les critères nouveaux ne justifient pas de supprimer des acquis historiques. Les statuts hérités restent identifiés comme historiques ; les nouvelles preuves sont recueillies aux prochaines échéances sans remise à zéro massive du corpus.

L'interface affiche étape, avancement et vies restantes. Saisie à 16 px minimum, boutons tactiles accessibles, pas de débordement horizontal au format iPhone 15. Le bilan distingue nouveautés présentées, rappels accompagnés, rappels autonomes, difficultés et motif de fin. Une séance interrompue ne s'affiche pas comme parfaite.

## Organisation technique cible

Séparer les décisions de sélection et d'échéance, la création des exercices, la validation des réponses, l'état persistant de séance et l'affichage. Les composants n'inventent pas leurs propres règles de maîtrise ou de vies. Réutiliser les adaptateurs JSON et les modules existants lorsqu'ils répondent à ces contrats ; les modifications précises de fichiers et les lots seront décrits dans le plan d'implémentation.

Flux : JSON et revue éditoriale → fiches normalisées → sélection depuis le profil → session figée → réponse évaluée une fois → profil et session sauvegardés → correction → question suivante ou bilan.

Les mots croisés, figures et modes libres restent disponibles ; leur refonte est hors périmètre. Aucune dépendance à une génération de questions par IA à chaque séance.

## Scénarios de validation avant publication

1. Première journée : deux nouveautés présentées avant les exercices ; aucun rappel autonome imposé ; bilan adapté à une courte séance.
2. Parcours d'Exulter à J0, J1, J3, J7, J14 : aides prévues, dates cohérentes et statut appris seulement après les preuves demandées.
3. Erreurs dans trois étapes différentes : compteur global atteint trois, dernière correction visible, arrêt avant toute quatrième évaluation.
4. Erreur sur rappel et bon résultat accompagné ensuite : vie perdue une seule fois par tentative ; pas de consolidation artificielle.
5. Double clic, Entrée puis clic, rechargement pendant correction : une seule notation et une seule récompense.
6. Fermeture à la deuxième erreur : reprise de la même question ou correction avec deux erreurs conservées.
7. Limite de trois erreurs atteinte, retour par l'accueil : bilan restauré, vies inchangées ; autres modes accessibles.
8. Absence de cinq jours et plus de douze mots dus : pas de nouveautés, huit révisions maximum, une rencontre par échéance due et par mot.
9. Mot futur malgré beaucoup d'erreurs anciennes : aucune réintroduction avant l'échéance.
10. QCM non vérifié, phrase défectueuse ou contenu modifié : remplacement ou passage neutre, sans pénalité injustifiée.
11. Mot ajouté au JSON : import, découverte et rappel accompagné fonctionnels même sans distracteurs vérifiés.
12. Profils anciens : conservation des mots, historiques, identifiants et échéances sans remise à zéro globale.
13. Formats 320 px, iPhone 15 et PC ; focus, clavier Safari sur appareil réel et mise à jour du cache PWA.

## Étape suivante

Après relecture de ce document par l'utilisateur, préparer le plan de développement par lots et ses critères de réception. Le présent document n'autorise pas à présenter la refonte comme déjà développée ou déployée.
