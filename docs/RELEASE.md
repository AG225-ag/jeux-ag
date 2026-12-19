# Publier AG sur le web, Android et iOS

La configuration du dépôt prépare une exportation web, une PWA installable et
des builds Android/iOS avec Expo Application Services (EAS). Elle ne publie pas
automatiquement l’application et ne crée pas les comptes de développeur.

## Prérequis avant toute diffusion

- Remplacer l’endpoint storefront Steam non documenté par une source autorisée
  ou obtenir l’autorisation requise. L’app couvre actuellement Steam France PC
  uniquement; voir [la recherche des sources et les demandes d'autorisation](DATA-SOURCES.md).
- Déployer `server/steam-api.mjs` sur une URL HTTPS stable. Le Blueprint Render
  est préparé dans `render.yaml`; l’application native publiée ne peut pas
  utiliser l’API locale de développement.
- Publier une politique de confidentialité et une page d’assistance avec les
  coordonnées réelles de l’éditeur.
- Créer les fiches et fournir les captures d’écran, déclarations de
  confidentialité et informations d’éditeur demandées par chaque boutique.
- Créer les comptes Expo, Google Play Console et Apple Developer, puis
  accepter les conditions et configurer les signatures lorsque les outils le
  demandent.

Les clics Steam ne génèrent actuellement aucune commission et aucun paiement,
compte, suivi publicitaire ou notification push n’est activé dans AG.

## Déployer l’API sur Render

Le dépôt contient un Blueprint Render et un Dockerfile autonome pour le service
Node. Render fournit une URL publique HTTPS et termine TLS automatiquement.
L'API n'a pas encore été créée dans un compte Render.

1. Après avoir vérifié et fusionné la PR vers `main`, créer un compte Render et
   connecter le compte GitHub qui a accès au dépôt privé.
2. Dans Render, choisir **New > Blueprint**, sélectionner `AG225-ag/jeux-ag`
   sur la branche `main` et vérifier que le fichier `render.yaml` est détecté.
3. Examiner le service `jeux-ag-api`, sa région et son plan. Le plan `free`
   configuré est uniquement pour l'essai : vérifier ses limites et son
   comportement de mise en veille dans Render. Choisir un plan adapté avant une
   vraie diffusion; ne confirmer aucun tarif sans l'avoir vérifié dans le
   compte.
4. Lancer la création. Dans le tableau de bord, copier l'URL HTTPS attribuée au
   service, puis vérifier que `https://<URL>/health` renvoie
   `{"status":"ok"}`. Cela vérifie le serveur, pas les droits de la source de
   prix.
5. Dans les variables de déploiement du site Web (Vercel/Netlify), définir
   `EXPO_PUBLIC_API_URL` à l'origine HTTPS exacte de l'API, sans chemin ni
   barre oblique finale, puis reconstruire le site.
6. Dans EAS, définir la même variable pour `preview` et `production` avant de
   lancer les builds mobiles. Cette URL est publique et ne doit contenir aucun
   secret.

Ne pas déployer cette API comme source commerciale avant d'avoir obtenu
l'autorisation appropriée; la configuration d'hébergement ne confère aucun
droit sur les données Steam.

## Aperçu et site web

En local, `npm run web` démarre Expo et le proxy de développement. Pour produire
le site statique :

```powershell
$env:EXPO_PUBLIC_API_URL = "https://api.votre-domaine.example"
npm run export:web
```

Le dossier `dist/` peut être déployé sur Vercel, Netlify, Cloudflare Pages ou
un hébergeur statique équivalent. Les fichiers `vercel.json`, `netlify.toml` et
`public/_redirects` préconfigurent les deux premiers et renvoient les liens
directs `/game/<id>` vers l’application pour que le routeur côté client ouvre
la bonne fiche. Sur un autre hébergeur, ajouter une règle de réécriture
équivalente. Pour une compilation hébergée par Vercel ou Netlify, définir
`EXPO_PUBLIC_API_URL` dans les variables d’environnement du projet avant de
lancer le déploiement. `public/manifest.json` et les icônes produites depuis
l’icône AG activent l’installation comme application web; cela ne fournit pas
un mode hors ligne.

Une publication via Expo Hosting est également préparée avec
`npm run deploy:web`; il faut d’abord se connecter à EAS, associer le projet,
créer la variable `EXPO_PUBLIC_API_URL` dans l’environnement `production` et la
récupérer localement avec `npx eas-cli@latest env:pull --environment production`.
Les règles de liens profonds fournies sont préconfigurées pour Vercel et
Netlify; pour Expo Hosting ou un autre hébergeur, vérifier que les URL
`/game/<id>` sont réécrites vers l’application statique.

## Builds et boutiques mobiles

1. Installer EAS CLI ponctuellement avec `npx eas-cli@latest`, puis exécuter
   `npx eas-cli@latest login` et `npx eas-cli@latest init`. La dernière commande
   associe le dépôt au projet Expo du propriétaire.
2. Créer la variable publique `EXPO_PUBLIC_API_URL` dans les environnements
   Expo `preview` et `production`, avec l’URL HTTPS de l’API. Cette variable
   est intégrée à l’application; ne jamais y mettre de secret.
3. Créer une version de test installable avec `npm run build:preview`.
4. Après les tests et la configuration des fiches de boutique, créer les
   binaires destinés aux boutiques avec `npm run build:stores`.
5. Soumettre séparément avec `npm run submit:android` et
   `npm run submit:ios`. EAS téléverse les binaires; il ne remplit pas toutes
   les fiches et ne publie pas la version finale sans validation dans les
   consoles Google et Apple.

`eas.json` génère un APK interne de prévisualisation et utilise des builds de
production adaptés aux boutiques. Les soumissions Android sont dirigées vers
la piste de test interne. Apple/TestFlight et Google Play imposent leurs
propres étapes de traitement et de revue.

## Points qui nécessitent encore l’éditeur

- Domaine du site, URL de l’API, politique de confidentialité, assistance et
  adresse de contact.
- Identifiants des comptes Expo, Apple et Google; certificats et consentements
  de publication.
- Source de prix autorisée, conditions d’utilisation et droits sur les marques
  et visuels.
- Captures d’écran réelles et métadonnées finales des fiches App Store et Play
  Store.
