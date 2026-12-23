// Données de la branche Breda, lues par arbre_breda.html et par explorer.html.
// nai / dec / mar : « date, commune ». La commune doit figurer dans donnees/lieux.js.
// sej : lieux de vie. a = année (null si inconnue), b = année de fin, l = commune ('' si inconnue), t = précision,
// d = date complète, type:'mar' pour un remariage.
// x, y, w : position dans l’ancien arbre seulement.
var FAMILLES=globalThis.FAMILLES||{};
{
const INSEE='Fichier des décès de l’INSEE. Lien de parenté indiqué par la famille.';
const BREDA=['alexandre','femme-alexandre'],FACCO=['pere-facco','mere-facco'];
FAMILLES.breda={titre:'Breda',racine:'claudine',personnes:[
{id:'alexandre',n:'Alexandre Breda (?)',x:350,y:80,w:180,s:'jaune',d:'1905 – 1995',q:'Lien à confirmer',nai:'22 juillet 1905, Rubano (Italie)',dec:'21 février 1995, Toulouse',ep:'femme-alexandre',
 vie:['Il serait le père d’Antonio et de ses frères et sœurs. Ses dates sont connues, mais le lien de parenté reste à confirmer par un acte.','Rubano est une commune voisine de Padoue, en Vénétie.'],src:'Fichier des décès de l’INSEE. Lien de parenté indiqué par la famille, à confirmer.'},
{id:'femme-alexandre',n:'Nom inconnu',t:'Mère d’Antonio (nom inconnu)',f:1,x:570,y:80,w:180,s:'jaune',d:'Mère d’Antonio',q:'',nai:'Inconnue',dec:'Inconnu',ep:'alexandre',
 vie:['On cherche encore son prénom et son nom de jeune fille. Si vous les connaissez, dites-le !'],src:'Aucune pour l’instant'},
{id:'pere-facco',n:'M. Facco',t:'M. Facco (prénom inconnu)',x:1160,y:80,w:170,s:'jaune',d:'Prénom inconnu',q:'',nai:'Inconnue',dec:'Inconnu',ep:'mere-facco',
 vie:['Père de Marie Madeleine et de Giacinto. On cherche encore son prénom. Si vous le connaissez, dites-le !'],src:'Aucune pour l’instant'},
{id:'mere-facco',n:'Nom inconnu',t:'Mère de Marie Madeleine (nom inconnu)',f:1,x:1380,y:80,w:170,s:'jaune',d:'Mère de M. Madeleine',q:'',nai:'Inconnue',dec:'Inconnu',ep:'pere-facco',
 vie:['On cherche encore son prénom et son nom de jeune fille. Si vous les connaissez, dites-le !'],src:'Aucune pour l’instant'},
{id:'albert',n:'Albert Breda',x:60,y:310,w:150,s:'bleu',par:BREDA,viv:1},
{id:'anna',n:'Anna Breda',f:1,x:250,y:310,w:150,s:'bleu',par:BREDA,viv:1},
{id:'mario',n:'Mario Breda',x:440,y:310,w:150,s:'bleu',par:BREDA,viv:1},
{id:'rita',n:'Rita Breda',f:1,x:630,y:310,w:150,s:'bleu',d:'1931 – 2007',q:'',nai:'13 avril 1931, Rubano (Italie)',dec:'10 février 2007, Villefranche-de-Lauragais (31)',par:BREDA,vie:[],src:INSEE},
{id:'gilles',n:'Gilles Breda',x:820,y:310,w:150,s:'bleu',d:'1935 – 2016',q:'',nai:'24 avril 1935, Rubano (Italie)',dec:'26 mai 2016, Brax (31)',par:BREDA,vie:[],src:INSEE},
{id:'antonio',n:'Antonio Breda',x:1050,y:310,w:180,s:'bleu',d:'1933 – 2003',q:'« Tony »',nai:'9 janvier 1933, Rubano (Italie)',dec:'22 février 2003, Labastide-Saint-Sernin (31)',lv:'Rubano (Italie), puis Labastide-Saint-Sernin (31)',par:BREDA,ep:'marie-madeleine',
 vie:['Dans la famille, on l’appelle « Tony ».','D’après la famille, il arrive en France vers l’âge de 20 ans et devient français par la suite.'],
 sej:[{a:1950,d:'vers 1950',l:'',t:'Arrivée en France, commune non précisée'},{a:1980,b:2003,d:'depuis les années 1980',l:'Labastide-Saint-Sernin',t:'D’après la famille'}],src:'Fichier des décès de l’INSEE, souvenirs de famille. Acte de naissance demandé.'},
{id:'marie-madeleine',n:'Marie Madeleine Facco',f:1,x:1270,y:310,w:200,s:'bleu',d:'1933 – 2012',q:'« Maria Magdalena »',nai:'22 juin 1933, Mossano (Italie)',dec:'14 septembre 2012, Saint-Jean (31)',lv:'Mossano (Italie), puis Labastide-Saint-Sernin (31)',par:FACCO,ep:'antonio',
 vie:['Dans la famille, on l’appelle « Maria Magdalena ».','Mossano est un village de la province de Vicence, en Vénétie.','D’après la famille, elle arrive en France vers l’âge de 20 ans et devient française par la suite.'],
 sej:[{a:1950,d:'vers 1950',l:'',t:'Arrivée en France, commune non précisée'},{a:1980,b:2012,d:'depuis les années 1980',l:'Labastide-Saint-Sernin',t:'D’après la famille'}],src:'Fichier des décès de l’INSEE, souvenirs de famille. Acte de naissance demandé.'},
{id:'giacinto',n:'Giacinto Facco',x:1510,y:310,w:150,s:'bleu',d:'1922 – 2008',q:'',nai:'5 décembre 1922, Mossano (Italie)',dec:'8 août 2008, Labastide-Saint-Sernin (31)',par:FACCO,
 vie:['Né dans le même village que sa sœur Marie Madeleine, il est mort dans la commune où elle vivait.'],src:INSEE},
{id:'claudine',n:'Claudine Breda',t:'Claudine Gaubert, née Breda',f:1,x:1130,y:540,w:200,s:'bleu',par:['antonio','marie-madeleine'],viv:1}
]};
}
