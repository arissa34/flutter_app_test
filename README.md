# Flutter App Test

Application Flutter de base avec un compteur, pour valider la compilation Android sur Felfel Labs Station.

## Développement

Projet créé avec Flutter 3.44.0 et Dart 3.12.0. Flutter plus récent compatible peut aussi être utilisé.

```sh
flutter pub get
flutter analyze
flutter test
flutter run
```

## Compilation Felfel Labs

Le fichier `felfel.yaml` version 2, à la racine du dépôt, définit deux workflows nommés :

- `android-debug` : dépendances, analyse, tests puis compilation APK et rapport de build.
- `android-checks` : analyse et tests uniquement.

Les étapes sont exécutées dans l’ordre ; une erreur arrête le workflow.

Dans Felfel Labs, sélectionner ce dépôt et une branche, un tag ou un commit, puis choisir le workflow `android-debug` et lancer le build Android. La station doit disposer de l’image Flutter préparée avec les SDK et les caches correspondant au projet. La compilation utilise un conteneur jetable sans réseau, sans accès aux comptes du Mac, et sans jeton Git. L’APK obtenu est importé dans App Manager.

Pour compiler manuellement :

```sh
flutter build apk --debug
```

APK : `build/app/outputs/flutter-apk/app-debug.apk`.
