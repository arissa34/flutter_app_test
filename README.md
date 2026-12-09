# Flutter App Test

Compteur Flutter pour vérifier les builds Android et iOS et les tester sur les téléphones de Felfel Farm.

## Développement

Projet créé avec Flutter 3.44.0 et Dart 3.12.0. Flutter plus récent compatible peut aussi être utilisé.

```sh
flutter pub get
flutter analyze
flutter test
flutter run
```

## Compilation Felfel Labs

Le fichier `felfel.yaml` version 2, à la racine du dépôt, définit les workflows suivants.

- `android-debug` analyse le projet, exécute ses tests et compile l’APK de débogage.
- `android-checks` exécute l’analyse et les tests Flutter.
- `ios-release` compile l’application iOS sans signature.
- `ios-signed` exporte une IPA signée.
- `ios-app` compile l’IPA signée puis vérifie le compteur sur l’iPhone 11.
- `android-appium` compile l’APK de test et exécute les scénarios du compteur sur les Galaxy et l’iPhone sélectionnés. L’iPhone utilise l’IPA du même commit.
- `appium-python` lance les tests pytest du compteur sur le Galaxy S9+ et l’iPhone 11 avec une session indépendante par cas.

Les étapes sont exécutées dans l’ordre ; une erreur arrête le workflow.

Dans Felfel Labs, sélectionner ce dépôt et une branche, un tag ou un commit, puis choisir le workflow `android-debug` et lancer le build Android. La station doit disposer de l’image Flutter préparée avec les SDK et les caches correspondant au projet. La compilation utilise un conteneur jetable sans réseau, sans accès aux comptes du Mac, et sans jeton Git. L’APK obtenu est importé dans App Manager.

Pour compiler manuellement :

```sh
flutter build apk --debug
```

APK : `build/app/outputs/flutter-apk/app-debug.apk`.

## Vérifier le compteur avec Appium

Les deux scénarios vérifient que le compteur démarre à zéro, puis que deux appuis affichent un et deux. La suite Android utilise UiAutomator2 et la suite iPhone utilise XCUITest. Les noms de cas sont communs aux deux plateformes. [Android](e2e/counter.json) · [iPhone](e2e/counter-ios.json)

### Depuis Felfel Farm

1. Dans **Builds**, lancez **iPhone 11 — Compiler et tester le compteur** (`ios-app`). Configurez les alias de certificat et de profil de développement du workflow dans les réglages de signature. Le profil doit couvrir `com.felfellabs.flutterAppTest` et l’iPhone du banc. Le workflow produit `build/device-tests/counter.ipa` et exécute les cas sur l’iPhone.
2. Sur la même station et au même commit, lancez **Vérifier le compteur sur les Galaxy et l’iPhone 11** (`android-appium`). Sélectionnez par exemple le Galaxy S9+ et l’iPhone 11 pour les tester en parallèle. Le workflow compile l’APK et retrouve l’IPA du workflow `ios-app`. Le Galaxy S23 FE peut également être sélectionné.
3. Dans **Tests**, ouvrez le bilan du build puis le résultat d’un appareil pour lire ses étapes, ses logs et sa vidéo.

Les identifiants USB du banc figurent dans `felfel.yaml`. Modifiez-les pour utiliser votre parc. La variante Android `com.felfellabs.flutter_app_test.e2e` cohabite avec l’application normale. La clé publique de démonstration `e2e/counter-demo.p12` signe la variante de test.

### Projet Python et pytest

Le workflow **Appium Python — Galaxy S9+ et iPhone 11** lance deux tests Python sur chaque appareil sélectionné. Chaque test ouvre sa session sur l’URL fournie par la station. Pytest produit les verdicts et les traces au format JUnit.

Préparez une fois l’image dans le moteur Docker de la station depuis la racine du dépôt.

```sh
docker build -t felfel/e2e-counter:1 e2e/python
```

Après le workflow `ios-app` du même commit, lancez `appium-python` dans **Builds**. Le chemin du rapport, l’image et la commande sont configurés dans le [descripteur Appium](e2e/counter-python.json). [Tests Python du compteur](e2e/python/test_counter.py)

### Depuis un poste QA avec Appium

Lancez un serveur Appium local avec les pilotes des plateformes choisies. Pour un iPhone physique, configurez le WebDriverAgent de ce serveur pour l’UDID testé. Placez les artefacts exportés par Station à leurs chemins respectifs dans le dépôt. Le projet autonome peut alors rejouer les cas avec Node.js 22 ou plus récent.

```sh
cd e2e
npm ci
FELFEL_TEST_DEVICES='21391a9e23017ece,ios:00008030-001578C2363A802E' npm test
```

Le client utilise le port 4723 par défaut (`APPIUM_PORT` pour le modifier). `FELFEL_TEST_DEVICES` accepte un sous-ensemble des appareils du workflow. `FELFEL_TEST_WORKFLOW=ios-app` sélectionne le workflow iPhone seul. Le terminal affiche le verdict de chaque scénario et appareil. Les rapports et les vidéos du portail sont produits par le parcours Station.
