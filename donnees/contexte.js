// Repères d'époque affichés dans les fiches, « Au même moment », et dans la vue année par année.
// a = année, t = texte, s = [source, adresse]. dep : seulement pour ceux qui vivaient alors dans ce département.
// f:1 : femmes en âge de voter (21 ans). pays:'fr' : ignoré avant 1950 pour la branche venue d'Italie.
var CONTEXTE=[
{a:1792,pays:'fr',t:'Les mairies remplacent les curés pour enregistrer naissances, mariages et décès.',s:['Ined','https://www.ined.fr/fr/publications/editions/population-et-societes/le-bicentenaire-du-mariage-civil/']},
{a:1808,dep:'Tarn-et-Garonne',t:'Napoléon crée le Tarn-et-Garonne, avec des communes prises aux départements voisins, dont le Lot.',s:['Wikipédia','https://fr.wikipedia.org/wiki/Tarn-et-Garonne']},
{a:1857,dep:'Haute-Garonne',t:'Le chemin de fer, arrivé à Toulouse l’année précédente, est prolongé vers Sète par le Lauragais.',s:['Wikipédia (en anglais)','https://en.wikipedia.org/wiki/Bordeaux%E2%80%93S%C3%A8te_railway']},
{a:1875,dep:'Haute-Garonne',t:'Le 23 juin, la Garonne en crue détruit une partie du quartier Saint-Cyprien, à Toulouse.',s:['Repères de crues','https://www.reperesdecrues.developpement-durable.gouv.fr/export/448872/site']},
{a:1882,pays:'fr',t:'L’instruction devient obligatoire de 6 à 13 ans, pour les filles comme pour les garçons.',s:['Vie publique','https://www.vie-publique.fr/fiches/23887-tous-les-citoyens-ont-ils-droit-une-education']},
{a:1914,pays:'fr',t:'Le 1er août, la mobilisation générale est décrétée. Les hommes partent à partir du lendemain.',s:['Musée de l’Armée','https://www.musee-armee.fr/fileadmin/user_upload/Ressources_pedagogiques/2025/FicheObjet_AfficheMobilisationVF.pdf']},
{a:1930,dep:'Tarn-et-Garonne',t:'Le 3 mars, la digue cède à Moissac : la crue du Tarn y fait environ 130 morts.',s:['Météo-Paris','https://www.meteo-paris.com/actualites/les-inondations-catastrophiques-de-mars-1930-dans-le-sud-ouest']},
{a:1944,dep:'Haute-Garonne',t:'Toulouse est libérée les 19 et 20 août.',s:['Mairie de Toulouse','https://metropole.toulouse.fr/actualites/82e-anniversaire-de-la-liberation-de-toulouse']},
{a:1945,pays:'fr',f:1,t:'Le 29 avril, les Françaises votent pour la première fois.',s:['Gouvernement','https://www.info.gouv.fr/actualite/droit-de-vote-il-est-important-de-se-souvenir-que-les-femmes-se-sont-battues-pour-lobtenir']},
{a:1969,dep:'Haute-Garonne',t:'Le 2 mars, le Concorde fait son premier vol à Toulouse.',s:['Airbus','https://www.airbus.com/en/newsroom/stories/2019-03-the-day-concorde-flew-into-the-history-books']}
];
