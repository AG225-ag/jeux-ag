# AG

Application native iOS/Android conçue avec React Native et Expo. **AG** rassemble des offres illustratives pour aider les joueurs à comparer des prix, garder leurs jeux favoris et définir des prix cibles. « Alertes Gaming » reste sa signature secondaire.

## Démarrer

1. Installer une version récente de Node.js et npm.
2. À la racine du dépôt, exécuter `npm install`.
3. Pour l’aperçu dans un navigateur, exécuter `npm run web`.
4. Pour Expo Go ou un simulateur Android/iOS, exécuter `npm start`. Le téléphone doit être sur le même réseau Wi-Fi que l’ordinateur pour ouvrir le QR code en mode réseau local.

Commandes de vérification : `npm run lint`, `npm run typecheck` et `npm test`.

## Parcours disponibles

- Parcourir et rechercher des jeux, filtrer par plateforme ou genre, puis trier par remise ou prix.
- Comparer les tarifs d’exemple dans les fiches de jeu.
- Ajouter des jeux à une liste locale et enregistrer un prix cible; supprimer un favori retire aussi son seuil.
- Afficher une tendance de prix illustrative et signaler dans la liste quand le seuil est atteint par le meilleur prix d’exemple.
- Découvrir AG+, une proposition d’offre facultative, sans souscription ni achat.

## Données et limites

Le catalogue, les boutiques, les prix et les tendances sont fictifs et clairement marqués comme données de démonstration. Ils ne représentent ni des offres disponibles ni des données actualisées. Les favoris et prix cibles sont enregistrés uniquement sur l’appareil. Il n’y a pas de flux de prix, de liens d’achat, de compte, de notifications push, de programme d’affiliation ou de facturation.

Pour une version commerciale, il faudra intégrer des sources de prix autorisées et maintenues, des liens vers les boutiques, un service d’alertes, des mentions de partenariat et une infrastructure de compte/synchronisation. Le modèle d’affiliation et/ou d’abonnement reste une hypothèse à valider; aucune rentabilité n’est garantie.
