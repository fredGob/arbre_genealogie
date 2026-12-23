// Carte Leaflet : la chaleur montre la densité d'événements (ou de personnes) par commune.
var Carte=(()=>{
const $=i=>document.getElementById(i);
let carte,LIEUX,clic,calque,ligne,fonds,elements=[],etiquette=()=>'',choisi=null,trajet=false,unite='événement',chaleur;
// une forme par type, pour ne pas dépendre de la seule couleur
const forme=(t,x,y,r)=>{
 if(t==='mar')return`<path class="marque" fill="var(--mar)" d="M${x} ${y-r*1.25}L${x+r*1.25} ${y}L${x} ${y+r*1.25}L${x-r*1.25} ${y}Z"/>`;
 if(t==='dec')return`<rect class="marque" fill="var(--dec)" x="${x-r*.9}" y="${y-r*.9}" width="${r*1.8}" height="${r*1.8}"/>`;
 if(t==='vie'||t==='enf')return`<circle class="marque" cx="${x}" cy="${y}" r="${r*.75}" style="fill:#fff;stroke:#6b6072;stroke-width:2"/>`;
 return`<circle class="marque" fill="var(--${t})" cx="${x}" cy="${y}" r="${r}"/>`;
};
const icone=t=>`<svg viewBox="-7 -7 14 14" aria-hidden="true">${forme(t,0,0,5)}</svg>`;

function init(lieux,surClic,surMouvement){
 LIEUX=lieux;clic=surClic;
 carte=L.map('carte',{zoomControl:false,minZoom:4,maxZoom:15,maxBounds:[[30,-20],[60,30]]});
 L.control.zoom({position:'topleft',zoomInTitle:'Agrandir',zoomOutTitle:'Réduire'}).addTo(carte);
 carte.attributionControl.setPrefix('');
 fonds={
  jour:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}),
  ancien:L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/jpeg&TILEMATRIX={z}&TILECOL={x}&TILEROW={y}',{minZoom:6,maxNativeZoom:15,bounds:[[41,-5.5],[51.5,10]],attribution:'Carte d’état-major © <a href="https://www.ign.fr">IGN</a>'})
 };
 fonds.jour.addTo(carte);chaleur=new Chaleur();calque=L.layerGroup().addTo(carte);ligne=L.layerGroup().addTo(carte);
 carte.setView([44.5,5],6);chaleur.addTo(carte);
 carte.on('zoomend',trace);carte.on('moveend zoomend',surMouvement);
}
function ancien(oui){oui?fonds.ancien.addTo(carte):fonds.ancien.remove();$('carte').classList.toggle('ancienne',oui)}

// Zones cliquables, invisibles : les communes trop proches à ce zoom n'en font qu'une.
const RAYON=20;
function zones(){
 const par=new Map();
 for(const e of elements){if(!par.has(e.lieu))par.set(e.lieu,[]);par.get(e.lieu).push(e)}
 const g=[...par].map(([l,el])=>{const c=carte.project(LIEUX[l].c);return{lieux:[l],n:el.length,x:c.x,y:c.y}});
 for(;;){
  let mieux=null;
  for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const d=Math.hypot(g[i].x-g[j].x,g[i].y-g[j].y);if(d<RAYON*1.7&&(!mieux||d<mieux[0]))mieux=[d,i,j]}
  if(!mieux)break;
  const[,i,j]=mieux,p=g[i],q=g[j],n=p.n+q.n;
  g[i]={lieux:[...p.lieux,...q.lieux],n,x:(p.x*p.n+q.x*q.n)/n,y:(p.y*p.n+q.y*q.n)/n};g.splice(j,1);
 }
 return g.sort((p,q)=>q.n-p.n);
}
function trace(){
 if(!carte)return;
 calque.clearLayers();
 const pris=[];
 for(const k of zones()){
  const seul=k.lieux.length===1,l=k.lieux[0],t1=seul?l:`${k.lieux.length} communes`,compte=`${k.n} ${unite}${k.n>1?'s':''}`,t2=(seul&&etiquette(l))||compte;
  // le nom s'affiche si la place est libre ; un groupe ne se nomme qu'au survol
  const d=Math.max(t1.length*7.4,trajet?t2.length*6.2:0)/2,b=[k.x-d,k.y+2,k.x+d,k.y+(trajet?36:22)];
  const libre=seul&&!pris.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);if(libre)pris.push(b);
  const R=RAYON,m=L.marker(carte.unproject([k.x,k.y]),{keyboard:true,riseOnHover:true,icon:L.divIcon({className:'zone-c'+(seul&&l===choisi?' on':''),iconSize:[2*R,2*R],html:`<svg width="${2*R}" height="${2*R}" viewBox="${-R} ${-R} ${2*R} ${2*R}" aria-hidden="true"><circle class="anneau" r="${R-2}"/>${trajet?'<circle class="etape" r="6"/>':''}<text class="${libre?'':'cache'}" y="${trajet?21:17}">${t1}</text><text class="sous${trajet&&libre?'':' cache'}" y="${trajet?35:32}">${t2}</text></svg>`})});
  const va=()=>seul?clic(l):carte.fitBounds(L.latLngBounds(k.lieux.map(x=>LIEUX[x].c)),{padding:[90,90],maxZoom:13});
  m.on('click',va);calque.addLayer(m);
  const el=m.getElement();el.setAttribute('role','button');el.setAttribute('aria-label',`${t1}, ${compte}`);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();va()}});
 }
}
function montre(el,opt={}){
 elements=el;etiquette=opt.etiquette||(()=>'');choisi=opt.choisi||null;trajet=!!opt.trajet;unite=opt.unite||'événement';
 ligne.clearLayers();
 if(opt.trajet?.length>1)L.polyline(opt.trajet.map(l=>LIEUX[l].c),{color:'#4a2560',weight:3,className:'trajet',interactive:false}).addTo(ligne);
 chaleur.donne(trajet?[]:el.map(e=>({lieu:e.lieu,c:LIEUX[e.lieu].c,p:e.op??1})));
 $('legende').hidden=trajet;
 trace();
}
function cadrer(lieux=elements.map(e=>e.lieu)){
 carte.invalidateSize();if(!lieux.length)return;
 carte.fitBounds(L.latLngBounds(lieux.map(l=>LIEUX[l].c)),{paddingTopLeft:[60,70],paddingBottomRight:[60,80],maxZoom:12});
}
const horsVue=()=>{const b=carte.getBounds();return elements.filter(e=>!b.contains(LIEUX[e.lieu].c)).length};
return{init,montre,cadrer,horsVue,ancien,icone,taille:()=>carte.invalidateSize()};
})();
