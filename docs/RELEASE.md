# Publier AG sur le web, Android et iOS

La configuration du dépôt prépare une exportation web, une PWA installable et
des builds Android/iOS avec Expo Application Services (EAS). Elle ne publie pas
automatiquement l’application et ne crée pas les comptes de développeur.

## Prérequis avant toute diffusion

- Remplacer l’endpoint storefront Steam non documenté par une source autorisée
  ou obtenir l’autorisation requise. L’app couvre actuellement Steam France PC
  uniquement; voir [la recherche des sources et les demandes d'autorisation](DATA-SOURCES.md).
- Déployer l’API sur une URL HTTPS stable. Le Worker Cloudflare de prévisualisation
  est défini dans `server/cloudflare-worker.mjs`; l’application native publiée
  ne peut pas utiliser l’API locale de développement.
- Publier une politique de confidentialité et une page d’assistance avec les
  coordonnées réelles de l’éditeur.
- Créer les fiches et fournir les captures d’écran, déclarations de
  confidentialité et informations d’éditeur demandées par chaque boutique.
- Créer les comptes Expo, Google Play Console et Apple Developer, puis
  accepter les conditions et configurer les signatures lorsque les outils le
  demandent.

Les clics Steam ne génèrent actuellement aucune commission et aucun paiement,
compte, suivi publicitaire ou notification push n’est activé dans AG.

## Prévisualiser sur Netlify et Cloudflare

Le Worker Cloudflare `jeux-ag-api` est déployé à
`https://jeux-ag-api.jeux-ag.workers.dev`; sa route `/health` a répondu
`{"status":"ok"}`. Sa source est `server/cloudflare-worker.mjs` et sa
configuration reproductible est `server/wrangler.json`.

Le projet Netlify `jeux-ag` est créé, mais son premier déploiement a été refusé
car le compte a dépassé son quota de crédits. Résoudre le quota dans le compte
Netlify avant de relancer le déploiement. Le site Netlify est soumis à la
connexion SSO de l'équipe; il ne sera pas publiquement accessible à des
visiteurs anonymes tant que l'administrateur n'aura pas changé cette règle.

La création du projet Cloudflare Pages `jeux-ag` a aussi échoué : Cloudflare a
signalé un problème interne d'installation GitHub Pages et n'a créé aucun
projet. Dans Cloudflare **Workers & Pages**, réinstaller/réautoriser
l'intégration GitHub pour le dépôt privé `AG225-ag/jeux-ag`, puis relancer la
création Pages avec la branche `ag225-ag-gamer-discovery-mvp`, la commande
`npm ci && npm run export:web`, le dossier de sortie `dist` et la variable
publique `EXPO_PUBLIC_API_URL=https://jeux-ag-api.jeux-ag.workers.dev`.

1. Après avoir vérifié et fusionné la PR vers `main`, redéployer le Worker
   depuis Cloudflare si le fichier `server/cloudflare-worker.mjs` a changé.
   Vérifier que `/health` renvoie `{"status":"ok"}`.
2. Réautoriser l'intégration GitHub Cloudflare, puis créer le projet Pages
   comme indiqué ci-dessus. Si l'installation échoue encore, contacter le
   support Cloudflare en donnant le code d'erreur `8000011`.
3. En alternative, rétablir le quota Netlify et y redéployer `jeux-ag`;
   `netlify.toml` configure déjà l'URL publique de l'API pour la compilation
   Web. Si l'adresse du Worker change, mettre à jour cette valeur.
4. Dans EAS, définir la même variable pour `preview` et `production` avant de
   lancer les builds mobiles. Cette URL est publique et ne doit contenir aucun
   secret.

La prévisualisation n'est pas une autorisation commerciale. Ne pas activer de
publicité ou monétiser les données de prix avant d'avoir obtenu les droits
appropriés. Cloudflare fournit l'hébergement de l'API; ce n'est pas un réseau
publicitaire.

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
