// Transforme les fiches (texte libre) en événements datés et localisés.
// Aucune dépendance au navigateur : ce fichier se teste avec Node.
var Evenements=(()=>{
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const TYPES={nai:'Naissance',mar:'Mariage',dec:'Décès',vie:'Lieu de vie',enf:'Naissance d’un enfant'};
const nom=p=>p.t||p.n;

// « 7 février 1746, Montesquieu (à vérifier) » → année, date lisible, commune, doute
function lit(texte,chercheLieu){
 if(!texte||/^(date )?inconnue?$/i.test(texte.trim()))return null;
 const i=texte.indexOf(','),date=(i<0?texte:texte.slice(0,i)).trim(),reste=i<0?'':texte.slice(i+1).trim();
 const annees=(date.replace(/\(.*?\)/g,'').match(/\d{4}/g)||[]).map(Number);
 if(!annees.length)return null;
 const m=MOIS.findIndex(x=>date.toLowerCase().includes(x)),j=+(date.match(/^(\d{1,2})(?:er)?\s/)||[])[1]||1;
 const genre=/^après/i.test(date)?'apres':/^avant/i.test(date)?'avant':/^entre/i.test(date)?'entre':/^vers/i.test(date)?'vers':'exact';
 const avec=(reste.match(/avec (.+)$/)||[])[1];
 return{genre,a:annees[0],fin:annees[1],date,ordre:annees[0]+(m<0?0:(m+j/32)/12),lieu:chercheLieu(reste),reste,avec,doute:/probabl|vérifier/i.test(reste)};
}

function construit(FAMILLES,LIEUX){
 const noms=Object.entries(LIEUX).flatMap(([k,l])=>[k,...(l.alias||[])].map(n=>[n,k])).sort((a,b)=>b[0].length-a[0].length);
 const chercheLieu=t=>t?(noms.find(([n])=>t.includes(n))||[])[1]||null:null;
 const gens=new Map(),alertes=[];
 for(const[f,fam]of Object.entries(FAMILLES))for(const p of fam.personnes)gens.set(p.id,{...p,fam:f,par:p.par||[],enfants:[],fil:[]});
 for(const p of gens.values())for(const x of p.par)gens.get(x)?.enfants.push(p.id);

 const evts=[],mariages=new Set();
 const ajoute=(e,qui)=>{e.qui=qui;evts.push(e);for(const i of qui)gens.get(i).fil.push(e)};
 for(const p of gens.values()){
  if(p.viv)continue; // personnes vivantes : aucun événement
  for(const type of['nai','dec']){
   const d=lit(p[type],chercheLieu);if(!d)continue;
   p['_'+type]=d;
   if(d.reste&&!d.lieu)alertes.push(`${p.id} ${type} : lieu non reconnu « ${d.reste} »`);
   if(d.genre==='exact'||d.lieu)ajoute({type,...d},[p.id]);
  }
  const m=lit(p.mar,chercheLieu);
  if(m){
   const conj=p.ep&&gens.get(p.ep)?.mar===p.mar?p.ep:null,cle=[p.id,conj].sort().join('|');
   if(m.reste&&!m.lieu)alertes.push(`${p.id} mar : lieu non reconnu « ${m.reste} »`);
   if(!mariages.has(cle)){mariages.add(cle);ajoute({type:'mar',...m},conj?[p.id,conj]:[p.id])}
  }
  for(const s of p.sej||[]){
   const lieu=chercheLieu(s.l);if(s.l&&!lieu)alertes.push(`${p.id} sej : lieu non reconnu « ${s.l} »`);
   ajoute({type:s.type||'vie',genre:'exact',a:s.a,b:s.b,ordre:s.a??Infinity,date:s.d?s.d:s.a==null?'Date inconnue':s.b?`${s.a} – ${s.b}`:String(s.a),lieu,texte:s.t},[p.id]);
  }
 }
 // La naissance d'un enfant situe aussi ses parents.
 for(const p of gens.values()){
  const d=p._nai;if(!d?.lieu||d.genre!=='exact')continue;
  for(const x of p.par){const q=gens.get(x);if(q&&!(q._dec?.genre==='exact'&&q._dec.a<d.a))q.fil.push({type:'enf',genre:'exact',a:d.a,ordre:d.ordre,date:d.date,lieu:d.lieu,doute:d.doute,enfant:p.id,qui:[x]})}
 }
 for(const p of gens.values()){p.fil.sort((a,b)=>a.ordre-b.ordre);if(!p.viv)bornes(p)}
 return{gens,evts:evts.sort((a,b)=>a.ordre-b.ordre),alertes};
}

// debut : première année connue ; sur : vivant de façon certaine jusque-là ; fin : au plus tard
function bornes(p){
 const traces=p.fil.filter(e=>e.a!=null&&e.type!=='dec').map(e=>[e.a,e.b??e.a]);
 const d=p._dec,n=p._nai;
 p.debut=n?n.a:traces.length?Math.min(...traces.map(t=>t[0])):null;
 if(p.debut==null)return;
 let sur=Math.max(p.debut,...traces.map(t=>t[1])),fin=p.debut+(n?95:70);
 if(d?.genre==='exact')sur=fin=d.a;
 else if(d?.genre==='apres')sur=Math.max(sur,d.a);
 else if(d?.genre==='avant')fin=d.a;
 else if(d?.genre==='entre'){sur=Math.max(sur,d.a);fin=d.fin}
 p.sur=Math.min(sur,Math.max(fin,p.debut));p.fin=Math.max(fin,p.sur);
}

// Où était cette personne cette année-là ? null si pas née ou morte.
function position(p,an){
 if(p.viv||p.debut==null||an<p.debut||an>p.fin)return null;
 // Une naissance ailleurs (maternité) ne déplace pas des parents dont le séjour est connu.
 const sejour=a=>p.fil.some(e=>e.type==='vie'&&e.lieu&&e.b&&e.a<=a&&a<=e.b);
 const dates=p.fil.filter(e=>e.a!=null&&(e.lieu||e.type==='vie')&&!(e.type==='enf'&&sejour(e.a)));
 const avant=dates.filter(e=>e.a<=an),e=avant.at(-1)||null,suite=dates.find(x=>x.a>an&&x.lieu)||null;
 const ecart=e?Math.max(0,an-(e.b??e.a)):null;
 return{certain:an<=p.sur,e,lieu:e?.lieu||null,ecart,suite,encadre:!!(e?.lieu&&suite?.lieu===e.lieu),age:p._nai?an-p._nai.a:null,ageApprox:p._nai?.genre!=='exact'};
}
return{construit,position,lit,nom,TYPES};
})();
if(typeof module!=='undefined')module.exports=Evenements;
