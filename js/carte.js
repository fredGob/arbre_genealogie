// Carte Leaflet : chaque marque est un événement (ou une personne), regroupées par commune.
var Carte=(()=>{
const $=i=>document.getElementById(i);
let carte,LIEUX,clic,calque,ligne,fonds,elements=[],etiquette=()=>'',choisi=null;
// une forme par type, pour ne pas dépendre de la seule couleur
const forme=(t,x,y,r,op=1)=>{
 const o=op<1?` opacity="${op.toFixed(2)}"`:'';
 if(t==='mar')return`<path class="marque" fill="var(--mar)"${o} d="M${x} ${y-r*1.25}L${x+r*1.25} ${y}L${x} ${y+r*1.25}L${x-r*1.25} ${y}Z"/>`;
 if(t==='dec')return`<rect class="marque" fill="var(--dec)"${o} x="${x-r*.9}" y="${y-r*.9}" width="${r*1.8}" height="${r*1.8}"/>`;
 if(t==='vie'||t==='enf')return`<circle class="marque"${o} cx="${x}" cy="${y}" r="${r*.75}" style="fill:#fff;stroke:#6b6072;stroke-width:2"/>`;
 return`<circle class="marque" fill="var(--${t})"${o} cx="${x}" cy="${y}" r="${r}"/>`;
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
 fonds.jour.addTo(carte);calque=L.layerGroup().addTo(carte);ligne=L.layerGroup().addTo(carte);
 carte.setView([44.5,5],6);
 carte.on('zoomend',trace);carte.on('moveend zoomend',surMouvement);
}
function ancien(oui){oui?fonds.ancien.addTo(carte):fonds.ancien.remove();$('carte').classList.toggle('ancienne',oui)}

// Regroupe les communes dont les marques se toucheraient à ce niveau de zoom.
function amas(){
 const par=new Map();
 for(const e of elements){if(!par.has(e.lieu))par.set(e.lieu,[]);par.get(e.lieu).push(e)}
 const pas=elements.length>90?5.4:6.6;
 const g=[...par].map(([l,el])=>{const c=carte.project(LIEUX[l].c);return{lieux:[[l,el.length]],el,x:c.x,y:c.y}});
 const ray=k=>pas*Math.sqrt(k.el.length)+6;
 for(let encore=true;encore;){
  encore=false;let mieux=null;
  for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const d=Math.hypot(g[i].x-g[j].x,g[i].y-g[j].y)-ray(g[i])-ray(g[j]);if(d<2&&(!mieux||d<mieux[0]))mieux=[d,i,j]}
  if(mieux){const[,i,j]=mieux,a=g[i],b=g[j],n=a.el.length+b.el.length;
   g[i]={lieux:[...a.lieux,...b.lieux],el:[...a.el,...b.el],x:(a.x*a.el.length+b.x*b.el.length)/n,y:(a.y*a.el.length+b.y*b.el.length)/n};g.splice(j,1);encore=true}
 }
 return g.map(k=>({...k,r:ray(k),pas})).sort((a,b)=>b.el.length-a.el.length);
}
function trace(){
 if(!carte)return;
 calque.clearLayers();
 const g=amas(),pris=[];
 for(const k of g){
  k.lieux.sort((a,b)=>b[1]-a[1]);
  const n=k.lieux.length,t1=k.lieux[0][0],t2=n>1?`et ${n-1} autre${n>2?'s':''} commune${n>2?'s':''}`:etiquette(t1);
  const l=Math.max(t1.length*7.4,t2.length*6.2)/2,b=[k.x-l,k.y+k.r,k.x+l,k.y+k.r+(t2?33:18)];
  const libre=!pris.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])&&!g.some(q=>q!==k&&q.x+q.r>b[0]&&q.x-q.r<b[2]&&q.y+q.r>b[1]&&q.y-q.r<b[3]);
  if(libre)pris.push(b);
  const type=['nai','mar','dec','vie','enf'],tri=[...k.el].sort((p,q)=>type.indexOf(p.forme)-type.indexOf(q.forme));
  const pts=tri.map((e,i)=>{const r=tri.length>1?k.pas*Math.sqrt(i+.35)*.98:0,a=i*2.39996;return forme(e.forme,+(r*Math.cos(a)).toFixed(1),+(r*Math.sin(a)).toFixed(1),k.pas*.68,e.op??1).replace('<',`<g><title>${e.info}</title><`)+'</g>'}).join('');
  const d=2*k.r,c=libre?'':' class="cache"',cs=libre?'sous':'sous cache';
  const m=L.marker(carte.unproject([k.x,k.y]),{keyboard:true,riseOnHover:true,icon:L.divIcon({className:'amas'+(n===1&&t1===choisi?' on':''),iconSize:[d,d],html:`<svg width="${d}" height="${d}" viewBox="${-k.r} ${-k.r} ${d} ${d}" aria-hidden="true"><circle class="halo" r="${k.r-1}"/>${pts}<text${c} y="${k.r+13}">${t1}</text>${t2?`<text class="${cs}" y="${k.r+28}">${t2}</text>`:''}</svg>`})});
  const va=()=>n===1?clic(t1):carte.fitBounds(L.latLngBounds(k.lieux.map(([x])=>LIEUX[x].c)),{padding:[90,90],maxZoom:13});
  m.on('click',va);calque.addLayer(m);
  const el=m.getElement();el.setAttribute('role','button');el.setAttribute('aria-label',`${t1}${n>1?' '+t2:''}, ${k.el.length} repère${k.el.length>1?'s':''}`);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();va()}});
 }
}
function montre(el,opt={}){
 elements=el;etiquette=opt.etiquette||(()=>'');choisi=opt.choisi||null;
 ligne.clearLayers();
 if(opt.trajet?.length>1)L.polyline(opt.trajet.map(l=>LIEUX[l].c),{color:'#4a2560',weight:3,className:'trajet',interactive:false}).addTo(ligne);
 trace();
}
function cadrer(lieux=elements.map(e=>e.lieu)){
 carte.invalidateSize();if(!lieux.length)return;
 carte.fitBounds(L.latLngBounds(lieux.map(l=>LIEUX[l].c)),{paddingTopLeft:[60,70],paddingBottomRight:[60,80],maxZoom:12});
}
const horsVue=()=>{const b=carte.getBounds();return elements.filter(e=>!b.contains(LIEUX[e.lieu].c)).length};
return{init,montre,cadrer,horsVue,ancien,icone,taille:()=>carte.invalidateSize()};
})();
