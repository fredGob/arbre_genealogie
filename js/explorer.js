// État de la page, volet de détails et liaisons entre les vues.
{
const $=i=>document.getElementById(i),E=Evenements,{gens,evts,alertes}=E.construit(FAMILLES,LIEUX),nom=E.nom;
alertes.forEach(a=>console.warn(a));
const SUR={vert:'Certain : acte ou document officiel lu, naissance datée',bleu:'Presque sûr : sources concordantes, acte pas encore lu ou dates incomplètes',jaune:'À confirmer : nom, dates ou lien incertains'};
const localises=evts.filter(e=>e.lieu),annees=evts.filter(e=>e.a!=null).map(e=>e.a);
const MIN=Math.min(...annees),MAX=Math.max(...annees);
const TYPES=[['nai','Naissances'],['mar','Mariages'],['dec','Décès'],['vie','Lieux de vie']];
const etat={vue:'arbre',b:'gaubert',p:null,c:null,an:1950,lieu:null,parcours:false};
const actifs=new Set(TYPES.map(t=>t[0]));
const surCarte=()=>etat.vue==='carte'||etat.vue==='annee';
const mobile=matchMedia('(max-width:820px)');
const pluriel=(n,s,p=s+'s')=>`${n} ${n>1?p:s}`;
const famille=f=>etat.b==='tous'||f===etat.b;
let preuves=false,bilan=false; // mode « Preuves » et sa liste dans le volet
const externe=([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}<span aria-hidden="true"> ↗</span></a>`;
// Faits de l'époque, seulement les années où la personne vivait de façon certaine
function contexte(p){
 if(p.viv||p.debut==null)return[];
 return CONTEXTE.map(c=>({c,x:E.position(p,c.a)})).filter(({c,x})=>x?.certain&&(!c.dep||LIEUX[x.lieu]?.dep===c.dep)&&(!c.pays||p.fam!=='breda'||c.a>=1950)&&(!c.f||(p.f&&x.age>=21)));
}

/* ---------- adresse : chaque vue a son lien, et le bouton retour marche ---------- */
function lis(){
 const h=new URLSearchParams(location.hash.slice(1));
 etat.vue=['arbre','eventail','carte','annee'].includes(h.get('vue'))?h.get('vue'):'arbre';
 etat.b=FAMILLES[h.get('b')]||h.get('b')==='tous'?h.get('b'):surCarte()?'tous':'gaubert';
 etat.p=gens.has(h.get('p'))?h.get('p'):null;
 etat.c=gens.has(h.get('c'))?h.get('c'):null;
 const an=parseInt(h.get('an'));etat.an=Math.min(MAX,Math.max(MIN,an||1950));
 etat.lieu=LIEUX[h.get('lieu')]?h.get('lieu'):null;
 etat.parcours=!!(h.get('parcours')&&etat.p);
 if(!surCarte()){if(etat.b==='tous')etat.b=etat.p?gens.get(etat.p).fam:'gaubert';if(!etat.p)etat.p=FAMILLES[etat.b].racine;pied()}
}
// personne au pied de l'arbre
function pied(){const r=FAMILLES[etat.b].racine;if(!etat.c||gens.get(etat.c).fam!==etat.b)etat.c=r;etat.c=Arbre.piedPour(etat.c,r,etat.p)}
function va(ch,remplace){
 const avant={...etat};Object.assign(etat,ch);
 if(ch.p&&gens.get(ch.p).fam!==etat.b&&etat.b!=='tous')etat.b=gens.get(ch.p).fam;
 if(!surCarte()){if(etat.b==='tous')etat.b=etat.p?gens.get(etat.p).fam:'gaubert';if(!etat.p||gens.get(etat.p).fam!==etat.b)etat.p=FAMILLES[etat.b].racine;etat.parcours=false;pied()}
 const h=new URLSearchParams({vue:etat.vue,b:etat.b});
 if(etat.p)h.set('p',etat.p);if(etat.vue==='arbre'&&etat.c!==FAMILLES[etat.b].racine)h.set('c',etat.c);if(etat.vue==='annee')h.set('an',etat.an);if(etat.lieu&&surCarte())h.set('lieu',etat.lieu);if(etat.parcours)h.set('parcours','1');
 try{history[remplace?'replaceState':'pushState'](null,'','#'+h)}catch{}
 rends(avant);
}

/* ---------- volet ---------- */
const bouton=p=>`<button type="button" data-p="${p.id}">${nom(p)}</button>`;
const rang=(t,l)=>l.length?`<span>${t}</span><div>${l.map(bouton).join('')}</div>`:'';
const libelle=e=>e.type==='enf'?'Naissance de '+nom(gens.get(e.enfant)):e.type==='vie'?(e.texte||'Lieu de vie'):e.type==='mar'&&e.texte?e.texte:E.TYPES[e.type]+(e.avec?' avec '+e.avec:'');
const fermable=(t,quoi)=>`<div class="actions"><button type="button" data-action="${quoi}">${t}</button></div>`;
function fiche(p){
 const g=i=>gens.get(i),par=p.par.map(g),enf=p.enfants.map(g),fra=Arbre.fratrie(p),f=p.f?'e':'',racine=FAMILLES[p.fam].racine,lien=Arbre.lien(racine,p.id);
 const l=p.viv?[]:[['Né'+f,p.nai],['Décédé'+f,p.dec],['Marié'+f,p.mar],['Métier',p.met],['Instruction',p.ins],['Lieux de vie',p.lv]].filter(r=>r[1]);
 const vie=p.viv?['Pour respecter sa vie privée, seul son nom figure ici.']:(p.vie||[]);
 const fil=p.fil.filter(e=>e.lieu||e.type==='vie');
 return`${surCarte()?fermable(etat.parcours?'← Tous les événements':'← Retour à la liste','liste'):''}<h2>${nom(p)}</h2>${lien?`<p class="doux">${lien[0].toUpperCase()+lien.slice(1)} de ${nom(gens.get(racine))}</p>`:''}
 ${l.length?`<dl>${l.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>`:''}
 <div class="actions">${etat.vue!=='arbre'?'<button type="button" data-action="arbre">Voir dans l’arbre</button>':p.id!==etat.c?'<button type="button" data-action="centrer">Centrer l’arbre ici</button>':''}${etat.vue!=='eventail'&&Arbre.chemin(racine,p.id)?'<button type="button" data-action="eventail">Voir dans l’éventail</button>':''}${fil.some(e=>e.lieu)&&!etat.parcours?'<button type="button" data-action="parcours">Voir son parcours sur la carte</button>':''}</div>
 ${vie.map(t=>`<p>${t}</p>`).join('')}
 <div class="proches">${rang('Parents',par)}${rang(p.ep&&g(p.ep).f?'Conjointe':'Conjoint',p.ep?[g(p.ep)]:[])}${rang(fra.length>1?'Fratrie':fra[0]?.f?'Sœur':'Frère',fra)}${rang(enf.length>1?'Enfants':enf[0]?.f?'Fille':'Fils',enf)}</div>
 ${fil.length?`<h3>Parcours</h3><ul class="parcours">${fil.map(e=>`<li>${Carte.icone(e.type)}<div>${e.lieu||'Lieu non précisé'}${e.doute?' (à vérifier)':''}<small>${e.date} · ${libelle(e)}</small></div></li>`).join('')}</ul>`:''}
 ${epoque(p)}
 <div class="source" style="margin-top:20px"><i class="${p.s}"></i><span>${SUR[p.s]}</span></div><p class="doux">Sources : ${p.viv?'famille':p.src}</p>${ACTES[p.id]&&!p.viv?`<h3>Voir les actes</h3><ul class="actes">${ACTES[p.id].map(a=>`<li>${externe(a)}</li>`).join('')}</ul>`:''}`;
}
function epoque(p){
 const l=contexte(p);if(!l.length)return'';
 return`<h3>Au même moment</h3><p class="doux">Ce qui se passait autour, sans preuve qu’${p.f?'elle':'il'} y ait pris part.</p><ul class="parcours epoque">${l.map(({c,x})=>`<li><b>${c.a}</b><div>${c.t}<small>${x.age?`${p.f?'Elle':'Il'} a ${x.ageApprox?'environ ':''}${pluriel(x.age,'an')} · `:''}${externe(c.s)}</small></div></li>`).join('')}</ul>`;
}
// Bilan des preuves : ce qui reste à confirmer, le plus incertain d'abord
function listePreuves(){
 const l=[...gens.values()].filter(p=>famille(p.fam)&&!p.viv),n=s=>l.filter(p=>p.s===s);
 const bloc=(s,t)=>n(s).length?`<h3>${t}<span>${n(s).length}</span></h3><ul class="liste">${n(s).map(p=>`<li><button type="button" data-p="${p.id}"><span class="corps">${nom(p)}<small>${p.src}</small></span></button></li>`).join('')}</ul>`:'';
 return`<h2>${n('vert').length} personnes prouvées sur ${l.length}</h2><p>Case pleine : un acte ou un document officiel a été lu. Contour : presque sûr. Pointillés : à confirmer.</p>${bloc('jaune','À confirmer')}${bloc('bleu','Presque sûr')}`;
}
const visibles=()=>localises.filter(e=>actifs.has(e.type)&&famille(gens.get(e.qui[0]).fam));
function listeCommunes(){
 const v=visibles(),m=new Map();v.forEach(e=>{if(!m.has(e.lieu))m.set(e.lieu,[]);m.get(e.lieu).push(e)});
 const l=[...m].sort((a,b)=>b[1].length-a[1].length);
 return`<h2>D’où vient la famille</h2><p>${pluriel(v.length,'événement')} dans ${pluriel(l.length,'commune')}. Plus la couleur est foncée, plus il y en a. Touchez une zone pour zoomer, puis une commune pour lire ses événements.</p>
 <ul class="liste">${l.map(([k,x])=>{const a=x.filter(e=>e.a!=null).map(e=>e.a),i=Math.min(...a),j=Math.max(...a);return`<li><button type="button" data-lieu="${k}"><span class="corps">${k}<small>${LIEUX[k].dep}${a.length?` · ${i===j?i:i+' – '+j}`:''}</small></span><span class="nb">${x.length}</span></button></li>`}).join('')}</ul>`;
}
function detailCommune(k){
 const x=visibles().filter(e=>e.lieu===k);
 return`${fermable('← Toutes les communes','liste')}<h2>${k}</h2><p class="doux">${LIEUX[k].dep} · ${pluriel(x.length,'événement')}</p>
 <ul class="liste">${x.map(e=>`<li><button type="button" data-p="${e.qui[0]}">${Carte.icone(e.type)}<span class="corps">${e.qui.map(i=>nom(gens.get(i))).join(' et ')}<small>${e.date} · ${libelle(e)}${e.doute?' (lieu à vérifier)':''}</small></span></button></li>`).join('')}</ul>`;
}
// Situation de chacun pour l'année du curseur
const situe=an=>[...gens.values()].filter(p=>famille(p.fam)).map(p=>({p,x:E.position(p,an)})).filter(o=>o.x);
function indice(p,x,an){
 const e=x.e;if(!e)return'Aucun lieu connu avant cette date';
 if(e.type==='dec')return'Décès cette année-là';
 if(e.a===an&&e.type==='nai')return'Naissance cette année-là';
 if(x.ecart===0&&e.type!=='vie')return libelle(e)+' cette année-là';
 const l=libelle(e),t=`${e.type==='vie'?e.date:e.a}, ${l[0].toLowerCase()+l.slice(1)}`;
 return(x.ecart?'Dernière trace : ':'')+t+(x.encadre&&x.ecart?` ; encore là en ${x.suite.a}`:'');
}
function listeAnnee(){
 const an=etat.an,s=situe(an),sur=s.filter(o=>o.x.certain),ici=sur.filter(o=>o.x.lieu),sans=sur.filter(o=>!o.x.lieu),peut=s.filter(o=>!o.x.certain),m=new Map();
 ici.forEach(o=>{if(!m.has(o.x.lieu))m.set(o.x.lieu,[]);m.get(o.x.lieu).push(o)});
 const ligne=(o,lieu)=>{const{p,x}=o,age=x.age==null?'':x.age===0?'né'+(p.f?'e':'')+' cette année':`${x.ageApprox?'environ ':''}${pluriel(x.age,'an')}`;
  return`<li><button type="button" data-p="${p.id}"><span class="corps${x.lieu&&x.ecart>15&&!x.encadre?' pale':''}">${nom(p)}<small>${lieu&&x.lieu?x.lieu+' · ':''}${indice(p,x,an)}</small></span><span class="nb">${age}</span></button></li>`};
 const groupes=[...m].sort((a,b)=>(b[0]===etat.lieu)-(a[0]===etat.lieu)||b[1].length-a[1].length);
 const faits=CONTEXTE.filter(c=>c.a===an);
 return`<h2>En ${an}</h2>${faits.map(c=>`<p class="fait">${c.t} <small>${externe(c.s)}</small></p>`).join('')}<p>${ici.length?`${pluriel(ici.length,'personne')} dans ${pluriel(m.size,'commune')}.`:'Personne n’est situé cette année-là.'} <span class="doux">Chacun reste à son dernier lieu connu ; sa chaleur baisse quand l’information vieillit.</span></p>
 ${groupes.map(([k,x])=>`<h3>${k}<span>${x.length}</span></h3><ul class="liste">${x.map(o=>ligne(o)).join('')}</ul>`).join('')}
 ${sans.length?`<h3>Lieu inconnu<span>${sans.length}</span></h3><ul class="liste">${sans.map(o=>ligne(o)).join('')}</ul>`:''}
 ${peut.length?`<h3>Peut-être encore en vie<span>${peut.length}</span></h3><p class="doux">Date de décès inconnue : non placés sur la carte.</p><ul class="liste">${peut.map(o=>ligne(o,true)).join('')}</ul>`:''}`;
}

/* ---------- rendu ---------- */
function dessineCarte(recadre){
 const p=etat.p&&gens.get(etat.p);
 if(etat.parcours){
  const fil=p.fil.filter(e=>e.lieu),dates=fil.filter(e=>e.a!=null),t=dates.map(e=>e.lieu).filter((l,i,a)=>l!==a[i-1]);
  Carte.montre(fil.map(e=>({lieu:e.lieu,type:e.type})),{trajet:t,etiquette:l=>{const a=dates.filter(e=>e.lieu===l).flatMap(e=>[e.a,e.b??e.a]);if(!a.length)return'date inconnue';const i=Math.min(...a),j=Math.max(...a);return i===j?String(i):`${i} – ${j}`}});
 }else if(etat.vue==='carte'){
  Carte.montre(visibles().map(e=>({lieu:e.lieu,type:e.type})),{choisi:etat.lieu});
 }else{
  const s=situe(etat.an).filter(o=>o.x.certain&&o.x.lieu);
  Carte.montre(s.map(({p,x})=>({lieu:x.lieu,op:x.encadre?1:Math.max(.35,1-Math.max(0,x.ecart-3)/40)})),{choisi:etat.lieu,unite:'personne',etiquette:l=>{const n=s.filter(o=>o.x.lieu===l).map(o=>o.p.n.split(' ')[0]);return n.length>3?n.slice(0,2).join(', ')+` +${n.length-2}`:n.join(', ')}});
 }
 if(recadre)Carte.cadrer(etat.lieu&&etat.vue==='carte'?[etat.lieu]:undefined);
 horsVue();
}
function horsVue(){
 const n=etat.vue==='annee'&&!etat.parcours?Carte.horsVue():0;
 $('hors-vue').hidden=!n;$('hors-vue').textContent=`${pluriel(n,'personne')} hors de la vue : recadrer`;
}
function rends(avant){
 document.body.dataset.vue=etat.vue;
 document.querySelectorAll('#vues button').forEach(b=>b.dataset.vue===etat.vue?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 $('branches').innerHTML=[...Object.entries(FAMILLES).map(([k,f])=>[k,f.titre]),...(surCarte()?[['tous','Les deux']]:[])].map(([k,t])=>`<button type="button" data-b="${k}" aria-pressed="${etat.b===k}">${t}</button>`).join('');
 const p=etat.p&&gens.get(etat.p);
 if(surCarte()){
  $('types').innerHTML=etat.vue==='carte'?TYPES.map(([k,t])=>`<button type="button" data-type="${k}" aria-pressed="${actifs.has(k)}">${Carte.icone(k)}${t}</button>`).join(''):'';
  $('types').hidden=etat.parcours;
  if(etat.vue==='annee'){$('annee').value=etat.an;$('curseur').value=etat.an;$('curseur').setAttribute('aria-valuetext',`Année ${etat.an}`);if(avant?.vue!=='annee'||avant?.b!==etat.b)densite()}
  Carte.taille();
  dessineCarte(!avant||avant.vue!==etat.vue||avant.b!==etat.b||avant.parcours!==etat.parcours||(etat.parcours&&avant.p!==etat.p));
 }else{
  const racine=FAMILLES[etat.b].racine;
  let c=Arbre.chemin(racine,etat.p);
  if(!c){const a=p.par.length&&Arbre.chemin(racine,p.par[0]);c=a?[...a,p.id]:[racine,p.id]}
  $('fil').innerHTML=c.map((i,k)=>k===c.length-1?`<b>${gens.get(i).n}</b>`:`<button type="button" data-p="${i}">${gens.get(i).n.split(' ').slice(0,-1).join(' ')}</button>›`).join('');
  $('fil').scrollLeft=9999;
  if(etat.vue==='arbre'){Arbre.dessine(etat.c,etat.p);$('depart').hidden=etat.c===racine;$('depart').textContent=`← Revenir à ${gens.get(racine).n}`}else Arbre.eventail(racine,etat.p);
 }
 volet(avant);
}
function volet(avant){
 const p=etat.p&&gens.get(etat.p),c=$('contenu');
 if(avant&&avant.p!==etat.p)bilan=false;
 c.innerHTML=bilan&&!surCarte()?listePreuves():p?fiche(p):etat.vue==='annee'?listeAnnee():etat.lieu?detailCommune(etat.lieu):listeCommunes();
 $('titre-volet').textContent=bilan&&!surCarte()?'Preuves : ce qui reste à vérifier':p?nom(p):etat.vue==='annee'?`En ${etat.an} : ${pluriel(situe(etat.an).filter(o=>o.x.certain&&o.x.lieu).length,'personne située','personnes situées')}`:etat.lieu||'Communes';
 if(bilan||!avant||avant.p!==etat.p||avant.vue!==etat.vue||avant.lieu!==etat.lieu)c.scrollTop=0;
}
function ouvre(oui){$('volet').classList.toggle('ferme',!oui);$('bascule').setAttribute('aria-expanded',String(oui));$('signe').textContent=oui?'−':'+'}
$('bascule').addEventListener('click',()=>ouvre($('volet').classList.contains('ferme')));

function densite(){
 const n=[];for(let a=MIN;a<=MAX;a++)n.push(situe(a).filter(o=>o.x.certain&&o.x.lieu).length);
 const m=Math.max(...n),s=$('densite');s.setAttribute('viewBox',`0 0 ${n.length-1} ${m}`);
 s.innerHTML=`<path d="M0 ${m}${n.map((v,i)=>`L${i} ${m-v}`).join('')}L${n.length-1} ${m}Z"/>`;
 const r=[];for(let a=Math.ceil(MIN/50)*50;a<=MAX;a+=50)r.push(`<span style="left:${(a-MIN)/(MAX-MIN)*100}%">${a}</span>`);
 $('reperes').innerHTML=r.join('');
}
let minuterie=null;
function lecture(oui){clearInterval(minuterie);minuterie=null;if(oui){if(etat.an>=MAX)etat.an=MIN;minuterie=setInterval(()=>{if(etat.an>=MAX)return lecture(false);annee(etat.an+1)},260)}
 $('lecture').textContent=oui?'❚❚':'▶';$('lecture').setAttribute('aria-label',oui?'Arrêter':'Faire défiler les années')}
const annee=a=>va({an:Math.min(MAX,Math.max(MIN,a)),p:null,parcours:false},true);

/* ---------- liaisons ---------- */
const choisir=id=>{
 if(bilan){bilan=false;if(id===etat.p)rends({...etat})}
 // sur téléphone, un second clic sur la même personne ouvre sa fiche
 if(id===etat.p)return ouvre(true);
 va({p:id});
};
Arbre.init(gens,choisir);
Carte.init(LIEUX,l=>{lecture(false);va({lieu:l,p:null,parcours:false});if(mobile.matches)ouvre(true)},horsVue);
$('vues').addEventListener('click',e=>{const v=e.target.dataset.vue;if(!v||v===etat.vue)return;lecture(false);
 const versCarte=v==='carte'||v==='annee';va({vue:v,lieu:null,parcours:false,...(versCarte?{p:null}:{}),...(versCarte&&!surCarte()?{b:'tous'}:{})})});
$('branches').addEventListener('click',e=>{const b=e.target.dataset.b;if(b)va({b,lieu:null,parcours:false,p:surCarte()?null:FAMILLES[b].racine})});
$('preuves').addEventListener('click',()=>{preuves=bilan=!preuves;document.body.classList.toggle('preuves',preuves);$('preuves').setAttribute('aria-pressed',String(preuves));volet({...etat})});
$('depart').addEventListener('click',()=>{const r=FAMILLES[etat.b].racine;va({c:r,p:r})});
$('fil').addEventListener('click',e=>{if(e.target.dataset.p)va({p:e.target.dataset.p})});
$('types').addEventListener('click',e=>{const t=e.target.closest('[data-type]')?.dataset.type;if(!t)return;actifs.has(t)?actifs.delete(t):actifs.add(t);rends({...etat})});
$('contenu').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;bilan=false;
 if(d.p){lecture(false);va({p:d.p})}
 else if(d.lieu)va({lieu:d.lieu,p:null});
 else if(d.action==='arbre')va({vue:'arbre',parcours:false});
 else if(d.action==='eventail')va({vue:'eventail',parcours:false});
 else if(d.action==='centrer')va({c:etat.p});
 else if(d.action==='parcours')va({vue:etat.vue==='annee'?'annee':'carte',parcours:true,lieu:null});
 else if(d.action==='liste')va(etat.p&&!etat.parcours?{p:null}:{p:null,lieu:null,parcours:false});
 if(d.lieu)Carte.cadrer([d.lieu]);
});
$('curseur').min=MIN;$('curseur').max=MAX;
$('curseur').addEventListener('input',e=>{lecture(false);annee(+e.target.value)});
$('moins').addEventListener('click',()=>{lecture(false);annee(etat.an-1)});
$('plus').addEventListener('click',()=>{lecture(false);annee(etat.an+1)});
$('lecture').addEventListener('click',()=>lecture(!minuterie));
$('tout-voir').addEventListener('click',()=>Carte.cadrer());
$('hors-vue').addEventListener('click',()=>Carte.cadrer());
$('fond').addEventListener('click',e=>{const oui=e.target.getAttribute('aria-pressed')!=='true';e.target.setAttribute('aria-pressed',oui);Carte.ancien(oui)});
const parNom=new Map([...gens.values()].map(p=>[nom(p)+(p.d&&!nom(p).includes('–')?` (${p.d})`:''),p.id]));
$('noms').innerHTML=[...parNom.keys()].sort((a,b)=>a.localeCompare(b,'fr')).map(n=>`<option value="${n}">`).join('');
const cherche=e=>{const id=parNom.get(e.target.value);if(!id)return;e.target.value='';e.target.blur();lecture(false);va({p:id,parcours:surCarte()&&gens.get(id).fil.some(x=>x.lieu),lieu:null})};
$('recherche').addEventListener('input',cherche);$('recherche').addEventListener('change',cherche);
addEventListener('popstate',()=>{const a={...etat};lis();rends(a)});
let dim;addEventListener('resize',()=>{clearTimeout(dim);dim=setTimeout(()=>{if(etat.vue==='arbre')Arbre.dessine(etat.c,etat.p,true);if(surCarte())Carte.taille()},120)});
ouvre(!mobile.matches);mobile.addEventListener('change',()=>ouvre(!mobile.matches));
lis();rends(null);
}
