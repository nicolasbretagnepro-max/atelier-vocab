# Application Android

L'APK embarque la même application que le site, avec le JSX précompilé et React inclus. Le site GitHub Pages ne change pas : il continue de lire `index.html` directement.

## Installer l'APK d'essai

1. Sur GitHub : **Actions › Application Android**, ouvrir la dernière exécution réussie.
2. Télécharger `vocab-essai` dans **Artifacts**, puis ouvrir l'APK contenu dans le zip sur le téléphone.
3. Accepter l'installation depuis cette source.

« Vocab essai » est une application distincte de la version définitive. Sa clé change d'une compilation à l'autre : pour installer un nouvel essai, il faut désinstaller le précédent, ce qui efface sa progression. Ne l'utilise pas comme application principale.

## Obtenir la version définitive

Android n'accepte une mise à jour que si elle est signée avec la même clé. La clé se crée une seule fois, sur ton ordinateur (Java requis) :

```
keytool -genkeypair -v -keystore vocab.keystore -alias vocab -keyalg RSA -keysize 4096 -validity 10000
```

Dans **Settings › Secrets and variables › Actions**, enregistrer :

- `ANDROID_KEYSTORE_BASE64` : le fichier `vocab.keystore` encodé en base64 ;
- `ANDROID_KEYSTORE_PASSWORD` : le mot de passe choisi.

Conserve aussi `vocab.keystore` et son mot de passe dans un gestionnaire de mots de passe. **Clé perdue = plus aucune mise à jour possible sans désinstaller.** Le dépôt est public : la clé ne doit jamais y être ajoutée.

Chaque envoi sur `main` produit ensuite l'artefact `vocab`, installable par-dessus la version précédente.

## Transférer sa progression

Sur le site : **Stats › Exporter profil**. Dans l'application : **Stats**, puis l'import du profil. Le premier lancement demande une connexion pour charger le vocabulaire ; ensuite l'app fonctionne hors ligne.

## Rappels

Le réglage est en bas de l'accueil, uniquement dans l'application. `reminder-engine.js` planifie jusqu'à dix rappels : un par jour pendant une semaine, puis au dixième et au quatorzième jour, puis plus rien. Ils sont recalculés à l'ouverture et après chaque réponse. Aucun rappel le jour où la routine est faite. L'heure peut varier de quelques minutes ; certains téléphones exigent de retirer l'app de l'optimisation de batterie.

## Compiler soi-même

Node 24, Java 21 et le SDK Android sont nécessaires.

```
npm ci
npm test
npm run android:sync
cd android && ./gradlew assembleDebug
```
