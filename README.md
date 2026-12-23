# arbre_genealogie

Site statique des familles Gaubert et Breda. Ouvrir `index.html`.

- `explorer.html` : arbre à déplier, éventail, carte des événements, curseur des années.
- `arbre_gaubert.html`, `arbre_breda.html` : première version des arbres.
- `donnees/gaubert.js`, `donnees/breda.js` : les fiches, lues par toutes les pages.
- `donnees/lieux.js` : coordonnées des communes.
- `donnees/actes.js` : liens vers les actes lus, affichés dans les fiches.
- `donnees/contexte.js` : repères d'époque, chacun avec sa source.

## Ajouter une information

- **Naissance, mariage, décès** : écrire `date, commune` dans `nai`, `mar` ou `dec`. L'événement apparaît sur la carte.
- **Lieu de vie** : ajouter une ligne dans `sej`, par exemple `sej:[{a:1950,b:1958,l:'Auzielle',t:'Maçon'}]`. C'est ce qui rend le curseur plus précis.
- **Nouvelle commune** : l'ajouter dans `donnees/lieux.js`. Une commune non reconnue est signalée dans la console du navigateur.

La naissance d'un enfant situe aussi ses parents dans cette commune, sauf si un lieu de vie avec une année de fin (`b`) couvre déjà cette année. Les personnes marquées `viv:1` n'apparaissent jamais sur la carte.
