# Sources de prix : autorisations avant diffusion commerciale

**Conclusion : aucune source de prix n'est actuellement validée pour la
diffusion commerciale d'AG.** L'application appelle des routes
`store.steampowered.com/api/...` qui ne figurent pas dans la documentation
publique Steam Web API consultée. Le fait qu'une route soit accessible ne
constitue pas une autorisation de réutilisation commerciale.

Ne pas activer de publicité, d'affiliation, d'abonnement payant ni lancer une
diffusion commerciale des prix avant d'avoir confirmé par écrit les droits
d'utilisation de la source choisie.

## Sources examinées

### Steam / Valve

- [Conditions d'utilisation de la Steam Web API](https://steamcommunity.com/dev/apiterms)
- [Documentation Steam Web API](https://steamcommunity.com/dev)

Les conditions Steam Web API autorisent, sous conditions, la présentation de
Steam Data aux utilisateurs d'une application identifiée lors de l'inscription
de la clé API. Elles prévoient notamment une politique de confidentialité,
la protection de la clé, des mentions de non-affiliation et une limite
d'appels. Elles ne démontrent pas que les routes Storefront utilisées par AG
font partie de cette API ni que leur réutilisation commerciale est couverte.
Demander une réponse écrite à `webapi@valvesoftware.com` avant d'utiliser une
source Steam pour la version commerciale.

### IsThereAnyDeal (ITAD)

- [Documentation et conditions de l'API](https://docs.isthereanydeal.com/)
- [Conditions de service de l'API](https://github.com/IsThereAnyDeal/API/blob/master/TERMS_OF_SERVICE.md)

Les conditions publiées autorisent certains usages commerciaux d'applications
publiques, mais interdisent les applications considérées comme concurrentes
d'ITAD ou contribuant à sa concurrence. AG compare des offres de jeux; il faut
obtenir une confirmation écrite qu'AG est admissible avant toute intégration.
Au moment de la vérification (19 décembre 2026), la documentation indique que
les nouvelles inscriptions sont suspendues et une réouverture attendue au
premier trimestre 2027.

### CheapShark

- [Documentation officielle de l'API](https://apidocs.cheapshark.com/)

La documentation présente une API publique de comparaison de prix, mais les
conditions commerciales, la redistribution des données, l'affiliation et les
obligations d'attribution n'y sont pas établies clairement. Demander ces
conditions par écrit avant intégration ou lancement.

## Demande d'autorisation à adapter

Envoyer une demande depuis l'adresse de l'éditeur réel. Remplacer les champs
entre crochets; ne pas prétendre avoir des comptes, un domaine ou des droits
qui n'existent pas encore.

**Objet :** Autorisation d'utiliser des données de prix de jeux dans AG

Bonjour,

Je développe AG, une application publique de découverte et de comparaison des
prix de jeux, destinée aux utilisateurs en France. L'éditeur est
[nom légal de l'éditeur]. L'application sera disponible sur [site et/ou
boutiques, lorsque ces adresses existeront]. Nous envisageons
[décrire honnêtement le modèle de revenus envisagé].

Pouvez-vous confirmer par écrit :

1. quelles API ou sources vous autorisez pour rechercher les jeux et afficher
   leurs prix et promotions dans cette application;
2. si cet usage public et commercial est permis, y compris avec
   [publicité, abonnement, affiliation ou autre revenu envisagé];
3. les règles de cache, fréquence d'appels, attribution, liens, images et
   redistribution des données;
4. les clés, contrats, limites, coûts ou autres conditions requis;
5. si une source officielle ou un programme partenaire est recommandé.

Nous n'activerons pas cet usage commercial avant d'avoir compris et accepté les
conditions applicables.

Cordialement,
[nom légal et contact professionnel]

## Références et limites

Cette note résume les pages publiques consultées le 19 décembre 2026; ce n'est
pas un avis juridique ni une licence. Les conditions peuvent évoluer. Conserver
la réponse du fournisseur et faire vérifier les contrats et la politique de
confidentialité par une personne qualifiée avant la publication.
