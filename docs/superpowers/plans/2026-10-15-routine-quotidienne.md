# Routine quotidienne Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Livrer le parcours validé avec apprentissage progressif, trois erreurs globales et reprise fiable.

**Architecture:** Un module pur `routine-engine.js` décide de la sélection, des échéances, de la maîtrise et des transitions de séance. L'adaptateur dans `index.html` prépare les fiches et choix vérifiés puis sauvegarde profil et séance dans la même écriture. `routine-ui.jsx` affiche cette séance et ses corrections, sans réinventer les règles.

**Tech Stack:** JavaScript UMD, React 18/Babel existants, localStorage, tests node:test, PWA existante ; aucune nouvelle dépendance.

**Spec:** `docs/superpowers/specs/2026-10-15-routine-quotidienne-design.md`, approuvée par « Parfait go pour le développement ».

## Global Constraints

- Deux nouveautés par défaut ; régulation 2/1/0 pour moins de 8 / 8–11 / au moins 12 mots dus ; huit révisions et dix mots distincts maximum.
- Vingt-quatre rencontres maximum, dont au plus deux reprises espacées ; trois erreurs sur toute la routine, arrêt après correction de la troisième.
- Aucun rappel autonome au premier jour ; trois rappels autonomes sur trois dates, âge de quatorze jours et intervalle de sept jours pour le statut appris.
- JSON et identifiants conservés ; QCM seulement avec choix éditoriaux compatibles ; ancienne progression conservée.
- Saisie au moins 16 px, pas de débordement horizontal, cache et modules versionnés ensemble.

## Review Focus

- Une écriture de stockage refusée doit afficher un échec sauvegarde et ne pas doubler la récompense au nouvel essai (lot 2).
- Un autre onglet qui avance la même session ne doit pas restaurer de vies ni noter deux fois la même question (lot 2).
- Une définition ou un distracteur modifié pendant une session produit un passage neutre (lot 2).
- Un import historique, une date invalide et un changement de jour ne doivent ni vider l'historique ni faire réviser tous les mots futurs (lot 1/2).
- Un rappel avec indice dans un mode complémentaire ne peut entretenir une fausse série autonome ou un intervalle de sept jours (lot 4).

## Lot 1 — Moteur pédagogique

**Files:** créer `routine-engine.js`, `tests/routine-engine.test.cjs`.

**Interfaces:** `AtelierRoutine.select(words, progress, {day, now, zone, newPerDay})`; `recordLearning(progress,event,{day,now,zone})` ; les fiches normalisées ont `id, word, compact, definition, examples` et le profil reste indexé par identifiant.

- [x] Écrire puis voir échouer les tests : 12 mots dus => 8 révisions/0 nouveau ; 8 => 1 nouveau ; mot actif futur exclu ; contenu sans sens exclu ; rotation à égalité.
- [x] Implémenter la sélection et les utilitaires calendaires dans le fuseau du profil.
- [x] Écrire puis voir échouer : J0/J1/J3/J7/J14/J30, aide/erreur, répétition le même jour, retard, vieux profil et délai depuis la dernière exposition.
- [x] Implémenter `recordLearning` avec état `routineLearning` séparé des compteurs historiques, échéances explicites et statuts learned/retained.
- [x] Exécuter le fichier ciblé puis toute la suite ; commit du lot.

## Lot 2 — Séance persistante et notation

**Files:** étendre `routine-engine.js`, créer `tests/routine-session.test.cjs`, modifier les adaptateurs de profil dans `index.html` et `tests/app-helper.cjs`.

**Interfaces:** `createSession(preparedWords,selection,{day,zone,now})`, `answer(session,questionId,result)`, `advance(session)`, `tick(session,elapsedMs)` ; `loadOrCreateDailyRoutine(words,state)` et `commitDailyRoutine(session,questionId,result,words)` retournent la séance et le profil effectivement sauvegardés.

- [x] Écrire puis voir échouer : ordre découverte avant question, choix figés, au plus 24 rencontres, une seule reprise par mot et aucun filler futur.
- [x] Implémenter les descripteurs de questions et les transitions pures ; trois erreurs verrouillent la session, la correction reste visible jusqu'au bouton Continuer.
- [x] Écrire puis voir échouer : double réponse, reload pendant correction, fermeture à deux erreurs, jour suivant, contenu périmé, refus d'écriture, onglets concurrents.
- [x] Sauvegarder séance et progression ensemble dans `atelier_vocab_profile` ; conserver la dernière session et un historique borné, les champs exportés/importés et les autres champs du profil. Ne jamais appeler une notation persistante avant l'écriture de la transaction.
- [x] Exécuter les tests ciblés et toute la suite ; commit du lot.

## Lot 3 — Exercices et bilan

**Files:** créer `routine-ui.jsx`, `tests/routine-ui.test.cjs` ; remplacer l'ancien DailyTab dans `index.html` ; étendre `tests/compile.cjs` et `tests/app-helper.cjs`.

**Interfaces:** `DailyTab({words,state,setState,onMilestone,onGoReview,onGoQuiz,onGoNuance})` conserve son point d'entrée. La question fournie porte un snapshot du mot, un format, un indice, un ordre de choix et un numéro d'exemple ; les résultats portent `ok,neutral,assisted,kind`.

- [x] Écrire puis voir échouer : nouveauté enseignée avant saisie ; compréhension par définition ; contexte avec sens ; remplacement accompagné sans choix fiables ; saisie de la forme de base ; indice persistant.
- [x] Implémenter découverte sans doublon de définition, QCM explicites, reconstitution et rappel autonome, bouton Je ne sais pas et signalement neutre ; correction affichée immédiatement et sauvegardée, passage explicite à la suite.
- [x] Écrire puis voir échouer : troisième erreur => bilan après correction, pas de bonus complet ; Boss en fin de file sans question supplémentaire ; bilan différenciant aide/autonomie et prochaine échéance ; conservation de saisie à la reprise.
- [x] Implémenter les vies, le dernier rappel, le bilan, l'invitation à la pause après dix minutes actives et le suivi de visibilité.
- [x] Remplacer uniquement les anciens tests qui exigent un comportement explicitement remplacé par la spécification ; conserver les contrôles de non-régression sur les modes libres.
- [x] Exécuter toute la suite ; commit du lot.

## Lot 4 — Intégration, contrôle et publication

**Files:** `index.html`, `sw.js`, `crossword-worker.js`, `tests/sw.test.cjs`, tests de migration/compléments ; document de livraison.

- [x] Tester puis connecter le tableau de bord au nouveau planning et à l'état sauvegardé ; statut appris affiché sans effacer les statuts historiques.
- [x] Tester puis observer les présentations et rappels des autres modes dans les nouvelles preuves de rétention, sans changer leurs formats ou leurs règles SM-2 historiques.
- [x] Mettre les nouveaux scripts dans l'ordre de chargement et dans le cache v17 ; test offline et concordance worker/modules.
- [x] Tests complets, compilation de tous les JSX et audit du corpus ; navigateur sur 320 px, 393 × 852 et PC ; vies, correction, saisie, reprise, données réelles et changement d'onglet. Clavier Safari physique non disponible.
- [x] Revue indépendante de l'ensemble ; reproduire chaque défaut important avec un test avant correction.
- [ ] Intégrer et publier selon l'autorisation de poursuivre les lots ; comparer les fichiers réellement publics au commit, vérifier le workflow Pages et l'interface publique. Documenter la limite du clavier Safari physique si aucun appareil n'est accessible.

## Exécution

L'utilisateur a demandé d'enchaîner les lots et a validé le document de fonctionnement. Exécution dans cette session, sans nouvelle demande d'autorisation entre lots ; seules une ambiguïté bloquante ou une action hors périmètre nécessiteraient une question.
