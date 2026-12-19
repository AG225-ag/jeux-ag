# AG

Application iOS, Android et web conçue avec React Native et Expo. **AG** affiche des offres Steam France chargées en direct, permet de rechercher des jeux, de garder des favoris et de définir localement un prix cible. « Alertes Gaming » reste sa signature secondaire.

## Démarrer

1. Installer une version récente de Node.js et npm.
2. À la racine du dépôt, exécuter `npm install`.
3. Pour l’aperçu dans un navigateur, exécuter `npm run web`. Cette commande démarre aussi le proxy Steam local.
4. Pour Expo Go ou un simulateur Android/iOS, exécuter `npm start`. Cette commande démarre l’app et son API locale; un téléphone doit être sur le même réseau Wi-Fi que l’ordinateur.
5. Pour ne lancer que le proxy, exécuter `npm run api` (port `8787`).

Pour héberger le proxy séparément, définir `EXPO_PUBLIC_API_URL` sur son URL de base avant le démarrage de l’app. Sur téléphone, l’URL locale est déduite de l’hôte Expo; le serveur de développement doit rester joignable sur le même réseau.

Commandes de vérification : `npm run lint`, `npm run typecheck` et `npm test`.

## Web et diffusion mobile

AG peut être exportée comme site statique/PWA avec `npm run export:web` et
construite pour Android/iOS avec les profils EAS de `eas.json`. Il faut définir
`EXPO_PUBLIC_API_URL` vers une API HTTPS hébergée pour toutes les versions
publiées. `.env.example` indique le format attendu; cette variable est publique
et ne doit contenir aucun secret.

Voir [docs/RELEASE.md](docs/RELEASE.md) pour les commandes, l’hébergement et les
prérequis Google Play/App Store. Le dépôt ne contient pas les identifiants de
comptes ou de signature, et aucune version n’est publiée automatiquement.

## Parcours disponibles

- Parcourir les promotions courantes et chercher dans le catalogue Steam.
- Ouvrir la fiche Steam d’un jeu et consulter son tarif régional en euros.
- Ajouter des jeux aux favoris et comparer le dernier prix chargé à un seuil enregistré localement.
- Retirer un favori supprime aussi son seuil associé.

## Données et limites

Les offres viennent des réponses JSON publiques de la boutique Steam avec la région `fr` et la langue française. L’API storefront utilisée n’est pas une API développeur Steam documentée ni garantie stable; son format ou son accès peut changer. Le proxy n’invente pas de tarifs, valide les identifiants et paramètres, met brièvement les réponses en cache et renvoie explicitement les erreurs du service.

La couverture actuelle est limitée aux prix Steam France sur PC. Il n’y a pas encore de prix PlayStation, Xbox, Nintendo ou d’autres boutiques, ni d’historique de prix, de notifications push, de compte, de paiement ou d’abonnement. Les favoris et seuils restent sur l’appareil.

Avant une diffusion commerciale, remplacer ou faire autoriser explicitement cette source storefront par Steam ou un fournisseur de données sous licence, puis héberger le service API en HTTPS. Les offres et prix peuvent changer à tout moment; aucun achat n’est effectué depuis AG.
