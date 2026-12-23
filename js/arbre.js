// Arbre à déplier et éventail des ancêtres. Un clic choisit une personne sans changer de vue.
var Arbre=(()=>{
const $=i=>document.getElementById(i),annee=e=>(e?.match(/\d{4}/)||[])[0];
let gens,choisir;
const init=(g,f)=>{gens=g;choisir=f;prepareArbre();prepareEventail()};
const parents=p=>p.par.map(i=>gens.get(i)).filter(Boolean);
const compteAncetres=p=>{const vus=new Set(),va=q=>parents(q).forEach(x=>{vus.add(x.id);va(x)});va(p);return vus.size};
const fratrie=p=>p.par.length?gens.get(p.par[0]).enfants.filter(i=>i!==p.id).map(i=>gens.get(i)):[];
const infos=p=>Evenements.nom(p)+(p.d?', '+p.d:'');

/* ---------- déplacement et zoom, communs aux deux vues ---------- */
function manipule(el,glisse,zoom){
 const pts=new Map();let bouge=0,pince=0;
 el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
 el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)bouge=0;pince=0});
 addEventListener('pointermove',e=>{
  const o=pts.get(e.pointerId);if(!o)return;
  pts.set(e.pointerId,[e.clientX,e.clientY]);bouge+=Math.hypot(e.clientX-o[0],e.clientY-o[1]);
  if(bouge<6)return;
  if(pts.size===1)glisse(e.clientX-o[0],e.clientY-o[1]);
  else{const[p,q]=[...pts.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pince)zoom(d/pince,(p[0]+q[0])/2,(p[1]+q[1])/2);pince=d}
 });
 for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{pts.delete(e.pointerId);pince=0});
 el.addEventListener('click',e=>{if(bouge>=6){e.stopPropagation();e.preventDefault()}bouge=0},true); // un glissement n'est pas un clic
}

/* ---------- arbre à déplier ---------- */
// centre : personne au pied de l'arbre ; ouverts : personnes dont les parents sont affichés
let centre=null,ouverts=new Set(),places=new Map(),cam={x:0,y:0,s:1},boite=null;
const zone=$('zone-arbre'),toile=$('toile');
function calcule(p,W){
 const petit=W<620,g=petit?8:14;
 const cw=petit?Math.max(82,Math.floor((W-16-3*g)/4)):148,ch=petit?94:76,ecart=petit?54:60,rang=ch+ecart;
 const fw=petit?116:196,fh=petit?106:98,sw=petit?Math.min(108,(W-18-fw)/2-g*2.6):148,sh=petit?48:36;
 const freres=fratrie(p),conjoint=p.ep&&gens.get(p.ep),enfants=p.enfants.map(i=>gens.get(i));
 const largeur=q=>{const ps=ouverts.has(q.id)?parents(q):[];return ps.length?Math.max(cw,ps.reduce((s,x)=>s+largeur(x)+g,-g)):cw};
 const noeuds=[],traits=[],textes=[];
 const place=(q,x,y,w,h,classe,pli)=>noeuds.push({p:q,x:x-w/2,y,w,h,classe,pli:pli&&q.par.length>0});
 const monte=(q,x,bas)=>{
  const ps=parents(q);if(!ps.length||!ouverts.has(q.id))return;
  const y=bas-rang,ls=ps.map(largeur);let cx=x-ls.reduce((a,b)=>a+b+g,-g)/2;
  const xs=ps.map((r,i)=>{const c=cx+ls[i]/2;cx+=ls[i]+g;place(r,c,y,cw,ch,'',true);monte(r,c,y);return c});
  const m=y+ch+ecart*.38;
  traits.push(xs.map(c=>`M${c} ${y+ch}V${m}H${x}`).join('')+`V${bas}`);
  const mar=ps.length===2&&ps[0].mar&&ps[0].mar===ps[1].mar&&annee(ps[0].mar);if(mar)textes.push([x,m+4,(petit?'':'mariés en ')+mar]);
 };
 place(p,0,0,fw,fh,'centre',true);monte(p,0,0);
 let bas=fh;
 if(freres.length){
  const x=-fw/2-g*1.4-sw/2;
  textes.push([x,11,freres.length>1?'Frères et sœurs':freres[0].f?'Sœur':'Frère']);
  freres.forEach((f,i)=>place(f,x,20+i*(sh+6),sw,sh,'puce'));
  bas=Math.max(bas,14+freres.length*(sh+6));
 }
 let xe=0;
 if(conjoint){
  const x=fw/2+g*2.6+sw/2;place(conjoint,x,(fh-ch)/2,sw,ch,'');
  traits.push(`M${fw/2} ${fh/2}H${x-sw/2}`);xe=fw/2+g*1.3;
  const mar=conjoint.mar===p.mar&&annee(p.mar);if(mar)textes.push([x,(fh+ch)/2+16,'mariés en '+mar]);
 }
 if(enfants.length){
  const parLigne=Math.max(1,Math.floor((Math.min(W,1000)-16+g)/(cw+g))),y0=bas+50,m=bas+26;
  for(let l=0;l*parLigne<enfants.length;l++){
   const rg=enfants.slice(l*parLigne,(l+1)*parLigne),tot=rg.length*(cw+g)-g,lim=Math.max(0,(W-16-tot)/2),x0=Math.max(-lim,Math.min(lim,xe))-tot/2;
   rg.forEach((e,i)=>{const x=x0+i*(cw+g)+cw/2,y=y0+l*(ch+g);place(e,x,y,cw,ch,'');if(!l)traits.push(`M${xe} ${conjoint?fh/2:fh}V${m}H${x}V${y}`)});
  }
 }
 return{noeuds,traits,textes};
}
const enveloppe=l=>{const x0=Math.min(...l.map(k=>k.x)),y0=Math.min(...l.map(k=>k.y-(k.pli?14:0))),x1=Math.max(...l.map(k=>k.x+k.w)),y1=Math.max(...l.map(k=>k.y+k.h));return{x:x0,y:y0,w:x1-x0,h:y1-y0}};
function camera(anime){toile.classList.toggle('anime',!!anime);toile.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.s})`}
function cadreArbre(anime){
 const W=zone.clientWidth,H=zone.clientHeight,b=boite,s=Math.max(.2,Math.min(1,(W-12)/b.w,(H-24)/b.h));
 cam={s,x:W/2-(b.x+b.w/2)*s,y:H/2-(b.y+b.h/2)*s};camera(anime);
}
// déplace juste ce qu'il faut pour que ces personnes soient à l'écran
function rendVisible(ids){
 const l=ids.map(i=>places.get(i)).filter(Boolean);if(!l.length)return;
 const b=enveloppe(l),W=zone.clientWidth,H=zone.clientHeight,m=12;
 const cale=(c,d,t,T)=>{const a=c+d*cam.s,z=a+t*cam.s;return t*cam.s>T-2*m?T/2-(d+t/2)*cam.s:a<m?c+m-a:z>T-m?c-(z-T+m):c};
 cam.x=cale(cam.x,b.x,b.w,W);cam.y=cale(cam.y,b.y,b.h,H);camera(true);
}
function trace(choix,origine){
 const c=calcule(gens.get(centre),zone.clientWidth);
 const avant=places;places=new Map(c.noeuds.map(k=>[k.p.id,k]));boite=enveloppe(c.noeuds);
 const de=origine&&places.get(origine),cles=new Set();
 const pose=(cle,k,x,y,fait)=>{
  cles.add(cle);let e=toile.querySelector(`[data-cle="${cle}"]`);const neuf=!e;
  if(neuf){e=document.createElement('button');e.type='button';e.dataset.cle=cle;toile.append(e)}
  fait(e);const la=e.dataset.la=`translate(${x}px,${y}px)`;
  if(neuf){ // une case dépliée sort de la personne sur laquelle on a cliqué
   e.classList.add('nouveau');e.style.transform=de?`translate(${de.x+de.w/2-k.w/2}px,${de.y}px)`:la;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{e.classList.remove('nouveau');e.style.transform=e.dataset.la})); // relue : elle a pu changer entre-temps
  }else e.style.transform=la;
 };
 for(const k of c.noeuds){
  const p=k.p;
  pose('p-'+p.id,k,k.x,k.y,e=>{
   e.dataset.p=p.id;e.className=`carte-p ${p.s} ${k.classe}${k.pli?' a-pli':''}${p.id===choix?' on':''}`;e.style.width=k.w+'px';e.style.height=k.h+'px';
   e.setAttribute('aria-label',infos(p));e.setAttribute('aria-pressed',p.id===choix);
   e.innerHTML=`<strong>${p.n}</strong>`+(p.d&&k.classe!=='puce'?`<small>${p.d}</small>`:'');
  });
  if(k.pli)pose('pli-'+p.id,{...k,w:44},k.x+k.w/2-22,k.y-14,e=>{
   const o=ouverts.has(p.id),n=compteAncetres(p);
   e.dataset.pli=p.id;e.className='pli';e.textContent=o?'−':'+ '+n;e.setAttribute('aria-expanded',o);
   e.title=o?'Replier cette branche':`Déplier : ${n} ancêtre${n>1?'s':''}`;e.setAttribute('aria-label',`${o?'Replier':'Déplier'} les ancêtres de ${Evenements.nom(p)}`);
  });
 }
 toile.querySelectorAll('[data-cle]').forEach(e=>{if(!cles.has(e.dataset.cle))e.remove()});
 const s=$('traits'),neufs=s.cloneNode(false); // remplacé pour relancer l'apparition
 neufs.innerHTML=c.traits.map(d=>`<path d="${d}"/>`).join('')+c.textes.map(([x,y,t])=>`<text x="${x}" y="${y}">${t}</text>`).join('');
 s.replaceWith(neufs);
 return avant;
}
const jusqua=n=>{const o=new Set(),va=(q,k)=>{if(k&&q.par.length){o.add(q.id);parents(q).forEach(x=>va(x,k-1))}};va(gens.get(centre),n);return o};
let choisi=null;
// c : pied de l'arbre ; id : personne choisie. Rien ne bouge si elle est déjà à l'écran.
function dessine(c,id,recadre){
 if(!zone.clientWidth)return;
 choisi=id;const neuf=c!==centre;
 if(neuf){
  centre=c;const W=zone.clientWidth,H=zone.clientHeight;
  for(let n=4;n>=2;n--){ouverts=jusqua(n);const b=enveloppe(calcule(gens.get(c),W).noeuds);if(b.w<=W-12&&b.h<=H-24)break}
 }
 (chemin(c,id)||[]).slice(0,-1).forEach(i=>ouverts.add(i));
 trace(id);
 if(neuf||recadre)cadreArbre(false);
 if(neuf&&cam.s<.6){cam.s=.8;camera()}
 rendVisible([id]);
}
function plie(id){
 const ouvre=!ouverts.has(id);ouvre?ouverts.add(id):ouverts.delete(id);
 const avant=trace(choisi,id).get(id),k=places.get(id);
 cam.x-=(k.x-avant.x)*cam.s;cam.y-=(k.y-avant.y)*cam.s;camera(true); // la case cliquée reste sous le doigt
 if(ouvre)rendVisible([id,...gens.get(id).par]);
}
function replie(){ouverts=jusqua(1);trace(choisi);cadreArbre(true)}
const zoomArbre=(f,x,y,anime)=>{const r=zone.getBoundingClientRect(),cx=x==null?r.width/2:x-r.left,cy=y==null?r.height/2:y-r.top,s=Math.min(1.6,Math.max(.2,cam.s*f)),k=s/cam.s;cam={s,x:cx-(cx-cam.x)*k,y:cy-(cy-cam.y)*k};camera(anime)};
function prepareArbre(){
 manipule(zone,(dx,dy)=>{cam.x+=dx;cam.y+=dy;camera()},zoomArbre);
 toile.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.pli?plie(b.dataset.pli):choisir(b.dataset.p)});
 toile.addEventListener('focusin',e=>{zone.scrollTo(0,0);if(e.target.matches(':focus-visible'))rendVisible([e.target.dataset.p||e.target.dataset.pli])});
 zone.querySelector('.zoom').addEventListener('click',e=>{const d=e.target.dataset;if(d.zoom)+d.zoom?zoomArbre(+d.zoom,null,null,true):cadreArbre(true);if('replier'in d)replie()});
}
// Garde le pied de l'arbre tant que la personne s'y rattache ; sinon la branche de départ, sinon elle-même.
function piedPour(c,racine,id){
 const lie=x=>{const p=gens.get(x);return chemin(x,id)||p.ep===id||p.enfants.includes(id)||fratrie(p).some(f=>f.id===id)};
 return lie(c)?c:lie(racine)?racine:id;
}

/* ---------- éventail ---------- */
const DEMI=100*Math.PI/180;
let vb=null,plein=null,racineDessinee=null;
function eventail(racine,choix){
 const svg=$('eventail'),p=gens.get(racine);
 if(racineDessinee!==racine){
  const poids=q=>{if(!q.p)return 1;const e=q.haut;return e.length?e.reduce((s,x)=>s+poids(x),0):1};
  // un parent inconnu à côté d'un parent connu garde sa place, vide
  const noeud=(q,g,f)=>({p:q,g,f,haut:q&&q.par.length?(q.par.length===1?[{p:null,g:g+1,f:0,haut:[]},noeud(gens.get(q.par[0]),g+1,1)]:parents(q).map((x,i)=>noeud(x,g+1,i))):[]});
  const arbre=noeud(p,0),tous=[];
  const pose=(k,a,b)=>{k.a=a;k.b=b;tous.push(k);let c=a;const t=poids(k);for(const x of k.haut){const l=(b-a)*poids(x)/t;pose(x,c,c+l);c+=l}};
  pose(arbre,-DEMI,DEMI);
  const gen=Math.max(...tous.map(k=>k.g)),R=[78];
  for(let g=1;g<=gen;g++){
   // texte à plat si l'arc est assez long, sinon le long du rayon
   const long=tous.filter(k=>k.g===g).every(k=>(k.b-k.a)*(R[g-1]+25)>150);
   R[g]=R[g-1]+(long?80:132);
   tous.forEach(k=>{if(k.g===g)k.plat=long});
  }
  const pt=(r,a)=>`${(r*Math.sin(a)).toFixed(1)} ${(-r*Math.cos(a)).toFixed(1)}`;
  const secteur=k=>{const r=R[k.g-1],s=R[k.g],gd=k.b-k.a>Math.PI?1:0;return`M${pt(r,k.a)}A${r} ${r} 0 ${gd} 1 ${pt(r,k.b)}L${pt(s,k.b)}A${s} ${s} 0 ${gd} 0 ${pt(s,k.a)}Z`};
  const lignes=q=>{const m=q.n.replace(/ \(\?\)/,'').split(' ');const nf=m.length>2&&/^(de|dit)$/i.test(m.at(-2))?m.splice(-2).join(' '):m.pop();return[[m.join(' '),''],[nf,'nomf'],[(q.d||'').replace('après','ap.').replace('avant','av.').replace(/Née? vers/,'v.'),'datef']].filter(l=>l[0])};
  const texte=k=>{
   const l=k.p?lignes(k.p):[['Père',''],['inconnu','']];
   const t=l.map(([s,c],i)=>`<text class="${c}" y="${(i-(l.length-1)/2)*18+5}">${s}</text>`).join('');
   if(!k.g)return`<g transform="translate(0 0)">${t}</g>`;
   const m=(k.a+k.b)/2,r=(R[k.g-1]+R[k.g])/2,d=m*180/Math.PI,rot=k.plat?(Math.abs(d)>95?d+180:d):d>0?d-90:d+90;
   return`<g transform="translate(${pt(r,m)}) rotate(${rot.toFixed(1)})">${t}</g>`;
  };
  svg.innerHTML=tous.map(k=>k.p?`<g class="sect ${k.p.s}" data-p="${k.p.id}" tabindex="0" role="button" aria-label="${infos(k.p)}"><path d="${k.g?secteur(k):`M${-R[0]} 0A${R[0]} ${R[0]} 0 1 1 ${R[0]} 0A${R[0]} ${R[0]} 0 1 1 ${-R[0]} 0Z`}"/>${texte(k)}</g>`:`<g class="vide"><path d="${secteur(k)}"/>${texte(k)}</g>`).join('');
  // cadre au plus juste : les branches ne remontent pas toutes aussi loin
  let x0=-R[0],x1=R[0],y0=-R[0],y1=R[0];
  for(const k of tous)if(k.g)for(let i=0;i<=8;i++){const a=k.a+(k.b-k.a)*i/8,x=R[k.g]*Math.sin(a),y=-R[k.g]*Math.cos(a);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const w=Math.max(860,x1-x0+24),h=y1-y0+24; // une petite famille n'est pas agrandie à l'excès
  plein=[(x0+x1-w)/2,y0-12,w,h];vb=[...plein];cadre();racineDessinee=racine;
 }
 svg.querySelectorAll('.sect').forEach(e=>e.classList.toggle('on',e.dataset.p===choix));
 const on=svg.querySelector('.sect.on');if(on&&on!==svg.lastChild)svg.append(on); // son contour passe au-dessus des voisins
}
function cadre(){$('eventail').setAttribute('viewBox',vb.map(v=>v.toFixed(1)).join(' '))}
function zoome(f,cx=vb[0]+vb[2]/2,cy=vb[1]+vb[3]/2){
 const w=Math.min(plein[2]*1.2,Math.max(plein[2]/8,vb[2]/f)),k=w/vb[2];
 vb=[cx-(cx-vb[0])*k,cy-(cy-vb[1])*k,w,vb[3]*k];cadre();
}
function prepareEventail(){
 const svg=$('eventail'),ici=(x,y)=>{const q=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse());return[q.x,q.y]};
 manipule(svg,(dx,dy)=>{const k=svg.getScreenCTM().a;vb[0]-=dx/k;vb[1]-=dy/k;cadre()},(f,x,y)=>zoome(f,...ici(x,y)));
 const va=e=>{const g=e.target.closest('.sect');if(g)choisir(g.dataset.p)};
 svg.addEventListener('click',va);
 svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();va(e)}});
 $('zone-eventail').querySelector('.zoom').addEventListener('click',e=>{const f=e.target.dataset.zoom;if(f==null)return;if(+f)zoome(+f);else{vb=[...plein];cadre()}});
}

/* ---------- lien avec la personne de départ ---------- */
function chemin(racine,id){ // de la racine vers l'ancêtre, ou null
 const file=[[racine]],vus=new Set();
 while(file.length){const c=file.shift(),d=c.at(-1);if(d===id)return c;if(vus.has(d))continue;vus.add(d);for(const x of gens.get(d).par)file.push([...c,x])}
 return null;
}
function lien(racine,id){
 const p=gens.get(id),c=chemin(racine,id);
 if(!c||c.length===1)return'';
 const n=c.length-1,f=p.f;
 return n===1?(f?'mère':'père'):n===2?(f?'grand-mère':'grand-père'):n<=4?'arrière-'.repeat(n-2)+(f?'grand-mère':'grand-père'):`ancêtre à la ${n}e génération`;
}
return{init,dessine,piedPour,eventail,chemin,lien,fratrie};
})();
