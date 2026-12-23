// Couche Leaflet « carte de chaleur » : un halo par commune, additionnés puis colorés.
// Le calcul se fait sur une grille réduite, agrandie en douceur par le navigateur.
var Chaleur=L.Layer.extend({
 PAS:4,MARGE:.25,
 // de rare (jaune, presque transparent) à dense (pourpre)
 TEINTES:[[0,255,214,90,0],[.12,255,205,80,.42],[.35,253,150,48,.72],[.6,236,76,44,.84],[.82,184,20,62,.9],[1,104,6,74,.94]],
 initialize(){this._poids=new Map();this._cible=new Map();this._table=this._degrade()},
 _degrade(){
  const t=new Uint8ClampedArray(1024);
  for(let i=0;i<256;i++){const x=i/255,k=Math.max(1,this.TEINTES.findIndex(c=>c[0]>=x)),a=this.TEINTES[k-1],b=this.TEINTES[k],f=(x-a[0])/(b[0]-a[0]);
   for(let j=0;j<3;j++)t[i*4+j]=a[j+1]+(b[j+1]-a[j+1])*f;t[i*4+3]=255*(a[4]+(b[4]-a[4])*f)}
  return t;
 },
 onAdd(carte){
  this._c=L.DomUtil.create('canvas','chaleur leaflet-zoom-animated');this._c.setAttribute('aria-hidden','true');
  this.getPane().appendChild(this._c);this._place();
 },
 onRemove(){cancelAnimationFrame(this._image);this._c.remove()},
 getEvents(){return{moveend:this._place,resize:this._place,zoomanim:this._zoome}},
 _zoome(e){
  const m=this._map;L.DomUtil.setTransform(this._c,m._latLngBoundsToNewLayerBounds(this._bornes,e.zoom,e.center).min,m.getZoomScale(e.zoom,this._z));
 },
 _place(){
  const m=this._map,s=m.getSize(),d=s.multiplyBy(this.MARGE).round(),o=m.containerPointToLayerPoint(d.multiplyBy(-1)),t=s.add(d.multiplyBy(2));
  if(!s.x||!s.y)return;
  this._o=o;this._z=m.getZoom();this._bornes=L.latLngBounds(m.layerPointToLatLng(o),m.layerPointToLatLng(o.add(t)));
  this._c.width=Math.ceil(t.x/this.PAS);this._c.height=Math.ceil(t.y/this.PAS);
  this._c.style.width=this._c.width*this.PAS+'px';this._c.style.height=this._c.height*this.PAS+'px';
  L.DomUtil.setPosition(this._c,o);this._peint();
 },
 // points : [{lieu, c:[lat,lon], p}] ; on glisse en douceur vers les nouvelles valeurs
 donne(points){
  const cible=new Map();for(const q of points){const x=cible.get(q.lieu)||{c:q.c,p:0};x.p+=q.p;cible.set(q.lieu,x)}
  const depart=new Map([...this._poids].map(([k,x])=>[k,{...x}])),doux=depart.size&&!matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now();
  this._cible=cible;cancelAnimationFrame(this._image);
  const pas=t=>{
   const f=doux?Math.min(1,Math.max(0,t-t0)/320):1,m=new Map();
   for(const k of new Set([...depart.keys(),...cible.keys()])){const a=depart.get(k),b=cible.get(k),p=(a?.p||0)*(1-f)+(b?.p||0)*f;if(p>.001)m.set(k,{c:(b||a).c,p})}
   this._poids=m;if(this._map&&this._o)this._peint();
   if(f<1)this._image=requestAnimationFrame(pas);
  };
  pas(t0);
 },
 _peint(){
  const m=this._map,W=this._c.width,H=this._c.height,P=this.PAS,z=m.getZoom();
  const sigma=Math.min(30,15+Math.max(0,z-5)*2.1)/P,R=Math.ceil(sigma*3.2),champ=new Float32Array(W*H);
  const pts=[...this._poids.values()].map(q=>{const l=m.latLngToLayerPoint(q.c).subtract(this._o);return{x:l.x/P,y:l.y/P,p:q.p}});
  // le sommet sert d'échelle : même rendu quel que soit le zoom, sans enflammer un point isolé
  let haut=5;
  for(const a of pts){let s=0;for(const b of pts)s+=b.p*Math.exp(-((a.x-b.x)**2+(a.y-b.y)**2)/(2*sigma*sigma));haut=Math.max(haut,s)}
  for(const q of pts){
   if(q.x<-R||q.y<-R||q.x>W+R||q.y>H+R)continue;
   const x0=Math.max(0,Math.floor(q.x-R)),x1=Math.min(W-1,Math.ceil(q.x+R)),y0=Math.max(0,Math.floor(q.y-R)),y1=Math.min(H-1,Math.ceil(q.y+R));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)champ[y*W+x]+=q.p*Math.exp(-((x+.5-q.x)**2+(y+.5-q.y)**2)/(2*sigma*sigma));
  }
  const ctx=this._c.getContext('2d'),im=ctx.createImageData(W,H),d=im.data,T=this._table;
  for(let i=0;i<champ.length;i++){
   if(champ[i]<.02)continue;
   const v=Math.min(1,champ[i]/haut),k=Math.round(255*v**.6)*4,f=Math.min(1,(champ[i]-.02)/.6),bord=f*f*(3-2*f);
   d[i*4]=T[k];d[i*4+1]=T[k+1];d[i*4+2]=T[k+2];d[i*4+3]=T[k+3]*bord;
  }
  ctx.putImageData(im,0,0);
 }
});
