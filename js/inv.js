/* ===== Objets et inventaire en cases ===== */
const ITEMS={
 sandwich:{n:'Sandwich',w:.3,p:8,use:{faim:35},d:'+35 faim'},
 burger:{n:'Burger',w:.4,p:14,use:{faim:55},d:'+55 faim'},
 chips:{n:'Chips',w:.15,p:4,use:{faim:15,soif:-5},d:'+15 faim'},
 eau:{n:'Eau',w:.5,p:3,use:{soif:40},d:'+40 soif'},
 soda:{n:'Soda',w:.35,p:5,use:{soif:30,faim:5},d:'+30 soif'},
 cafe:{n:'Café',w:.2,p:3,use:{soif:15,hp:3},d:'+15 soif'},
 biere:{n:'Bière',w:.4,p:6,use:{soif:20},d:'+20 soif'},
 bandage:{n:'Bandage',w:.1,p:35,use:{hp:15},d:'+15 santé'},
 kit:{n:'Trousse de soins',w:1,p:120,use:{hp:45},d:'+45 santé'},
 phone:{n:'Téléphone',w:.2,p:450,uniq:1,d:'GPS, banque, garage, Twotter, radio'},
 radio:{n:'Radio',w:.3,p:300,uniq:1,d:'Parler sur une fréquence (maintenir B)'},
 crochet:{n:'Kit de crochetage',w:.2,p:180,d:'Voler les voitures garées'},
 perceuse:{n:'Perceuse thermique',w:4,p:1500,d:'Pour le coffre de la banque',ill:1},
 masque:{n:'Cagoule',w:.1,p:90,uniq:1,d:'Cache votre nom aux autres'},
 coca:{n:'Feuille de coca',w:.05,p:0,d:'Se revend aux docks, la nuit de préférence',ill:1},
 sale:{n:'Argent sale',w:0,p:0,d:'À blanchir à la laverie',ill:1,money:1},
 scie:{n:'Scie circulaire',w:3,p:900,d:'Découpe les cadenas des conteneurs aux docks'},
 pistolet:{n:'Pistolet',w:1.1,p:2800,d:'Arme de poing · munitions requises · clic droit pour viser',ill:1,wep:{t:'gun',dmg:34,rng:70,rate:.32}},
 pompe:{n:'Fusil à pompe',w:3.4,p:7500,d:'Dévastateur à courte portée · munitions requises',ill:1,wep:{t:'gun',dmg:84,rng:30,rate:.95,spread:1}},
 batte:{n:'Batte de baseball',w:1,p:120,d:'Arme de mêlée',wep:{t:'melee',dmg:26,rng:2.4,rate:.6}},
 couteau:{n:'Couteau',w:.3,p:220,d:'Arme de mêlée',ill:1,wep:{t:'melee',dmg:34,rng:2.1,rate:.5}},
 munitions:{n:'Munitions',w:.02,p:120,pack:25,d:'Boîte de 25 balles',ill:1},
 canne:{n:'Canne à pêche',w:1.5,p:250,d:'Pêchez au bout des quais (docks)'},
 hache:{n:'Hache',w:2,p:300,d:'Coupez du bois dans la forêt (nord-ouest)'},
 pioche:{n:'Pioche',w:2.5,p:350,d:'Minez à la carrière (sud-ouest)'},
 sardine:{n:'Sardine',w:.3,p:0,d:'Poissonnerie du port : 25 $'},
 loup:{n:'Loup de mer',w:.8,p:0,d:'Poissonnerie du port : 60 $'},
 thon:{n:'Thon rouge',w:3,p:0,d:'Poissonnerie du port : 140 $'},
 buche:{n:'Bûche',w:2,p:0,d:'Scierie : 32 $'},
 pierre:{n:'Pierre',w:1.5,p:0,d:'Fonderie : 8 $'},
 fer:{n:'Minerai de fer',w:1,p:0,d:'Fonderie : 35 $'},
 cuivre:{n:'Minerai de cuivre',w:1,p:0,d:'Fonderie : 55 $'},
 pepite:{n:'Pépite d’or',w:.1,p:0,d:'Fonderie : 400 $'},
 frites:{n:'Frites',w:.2,p:6,use:{faim:25,soif:-5},d:'+25 faim'},
 cocktail:{n:'Cocktail',w:.3,p:9,use:{soif:35},d:'+35 soif'},
 montre:{n:'Montre de luxe',w:.1,p:0,d:'Se revend au revendeur des docks'},
 diamant:{n:'Diamant',w:.05,p:0,d:'Se revend très cher au revendeur des docks'},
 bijoux:{n:'Bijoux',w:.2,p:0,d:'Se revend au revendeur des docks'}
};
const SHOPS={sup:['sandwich','burger','chips','eau','soda','cafe','biere','bandage','kit','phone','radio'],hard:['canne','hache','pioche','crochet','scie','perceuse','masque','radio','bandage'],burger:['burger','frites','soda'],bar:['biere','cocktail','soda','cafe'],arm:['batte','couteau','pistolet','pompe','munitions']};
const ICONS={
 sandwich:'<path d="M6 34 24 10 42 34Z" fill="#e8c27a"/><path d="M9 30h30l-2 4H11Z" fill="#6fbf4a"/><path d="M11 26h26l-2 4H13Z" fill="#e88a8a"/><path d="M6 34h36v5H6Z" fill="#d6a85a"/>',
 burger:'<ellipse cx="24" cy="17" rx="17" ry="9" fill="#d99a4a"/><rect x="6" y="22" width="36" height="5" rx="2" fill="#6fbf4a"/><rect x="7" y="26" width="34" height="6" rx="3" fill="#6b3a22"/><rect x="7" y="32" width="34" height="7" rx="3" fill="#d99a4a"/>',
 chips:'<path d="M12 6h24l-3 36H15Z" fill="#f2c230"/><rect x="13" y="18" width="22" height="9" fill="#d23a2a"/>',
 eau:'<rect x="17" y="4" width="14" height="6" rx="2" fill="#2f6fde"/><rect x="14" y="10" width="20" height="32" rx="6" fill="#8cc8f0" opacity=".9"/><rect x="14" y="20" width="20" height="8" fill="#2f6fde"/>',
 soda:'<rect x="13" y="7" width="22" height="35" rx="5" fill="#d23a2a"/><rect x="13" y="7" width="22" height="5" rx="2" fill="#c9ced6"/><path d="M15 24h18" stroke="#fff" stroke-width="3"/>',
 cafe:'<path d="M10 18h24l-3 22H13Z" fill="#f2f2f2"/><path d="M34 22c6 0 6 10 0 10" stroke="#f2f2f2" stroke-width="3" fill="none"/><ellipse cx="22" cy="18" rx="12" ry="3" fill="#6b3a22"/><path d="M18 12c0-3 3-3 3-6M25 12c0-3 3-3 3-6" stroke="#ccc" stroke-width="2" fill="none"/>',
 biere:'<rect x="19" y="4" width="10" height="12" fill="#5a3410"/><rect x="15" y="14" width="18" height="28" rx="5" fill="#7a4a14"/><rect x="15" y="24" width="18" height="9" fill="#e9d48a"/>',
 bandage:'<rect x="8" y="17" width="32" height="14" rx="7" fill="#e8d2b0"/><rect x="19" y="17" width="10" height="14" fill="#f4e4cc"/><circle cx="21" cy="22" r="1" fill="#b89a74"/><circle cx="26" cy="26" r="1" fill="#b89a74"/>',
 kit:'<rect x="6" y="12" width="36" height="28" rx="5" fill="#d23a2a"/><rect x="18" y="7" width="12" height="7" rx="2" fill="none" stroke="#d23a2a" stroke-width="3"/><path d="M24 18v16M16 26h16" stroke="#fff" stroke-width="5"/>',
 phone:'<rect x="14" y="4" width="20" height="40" rx="4" fill="#15171b"/><rect x="16" y="8" width="16" height="30" rx="1" fill="#3a8fe0"/><circle cx="24" cy="41" r="1.5" fill="#666"/>',
 radio:'<rect x="30" y="2" width="3" height="14" fill="#222"/><rect x="13" y="12" width="22" height="32" rx="4" fill="#2a2d33"/><rect x="16" y="16" width="16" height="8" fill="#9be58a"/><path d="M17 30h14M17 34h14M17 38h14" stroke="#555" stroke-width="2"/>',
 crochet:'<path d="M10 38 34 14l4 4" stroke="#c9ced6" stroke-width="3" fill="none"/><path d="M14 40 36 22" stroke="#9aa0a8" stroke-width="3"/><rect x="6" y="34" width="10" height="8" rx="2" fill="#1d3fa3" transform="rotate(-45 11 38)"/>',
 perceuse:'<rect x="8" y="12" width="26" height="13" rx="4" fill="#e27330"/><rect x="34" y="16" width="8" height="5" fill="#9aa0a8"/><path d="M42 18h4" stroke="#ccc" stroke-width="2"/><path d="M14 25h10l-2 17h-8Z" fill="#2a2d33"/>',
 masque:'<path d="M10 22c0-12 28-12 28 0v14c0 6-28 6-28 0Z" fill="#16171a"/><rect x="14" y="21" width="20" height="6" rx="3" fill="#d9b48a"/><circle cx="19" cy="24" r="1.6" fill="#111"/><circle cx="29" cy="24" r="1.6" fill="#111"/>',
 coca:'<path d="M24 42C10 34 8 16 24 6c16 10 14 28 0 36Z" fill="#4caf50"/><path d="M24 40V10" stroke="#2e7d32" stroke-width="2"/><path d="M24 22l-7-5M24 28l7-5M24 33l-6-4" stroke="#2e7d32" stroke-width="1.5"/>',
 pistolet:'<path d="M6 14h34v9H22l-2 4h-6l-2 14H6l3-18H6Z" fill="#2a2d33"/><rect x="36" y="16" width="6" height="4" fill="#555"/><rect x="8" y="15" width="26" height="2" fill="#5b6068"/>',
 pompe:'<rect x="2" y="18" width="40" height="4" fill="#2a2d33"/><rect x="18" y="22" width="14" height="5" rx="2" fill="#7a5230"/><path d="M2 20h-1l-1 14h9l3-12Z" fill="#7a5230" transform="translate(2 0)"/><rect x="40" y="18" width="6" height="3" fill="#555"/>',
 batte:'<path d="M8 42 34 10c3-3 8 1 5 5L13 46Z" fill="#c9955a"/><path d="M8 42l5 4" stroke="#333" stroke-width="4"/>',
 couteau:'<path d="M10 38 32 12c4-2 6 0 4 4L16 42Z" fill="#d8dde3"/><rect x="4" y="36" width="14" height="6" rx="2" fill="#2a2d33" transform="rotate(-45 11 39)"/>',
 munitions:'<rect x="8" y="16" width="32" height="24" rx="3" fill="#4a5a3a"/><g fill="#d9b44a"><rect x="12" y="8" width="5" height="12" rx="2"/><rect x="20" y="8" width="5" height="12" rx="2"/><rect x="28" y="8" width="5" height="12" rx="2"/></g>',
 scie:'<circle cx="20" cy="28" r="13" fill="#c9ced6"/><circle cx="20" cy="28" r="4" fill="#555"/><rect x="22" y="8" width="20" height="14" rx="4" fill="#e2b13c"/><rect x="34" y="20" width="6" height="14" rx="2" fill="#2a2d33"/>',
 montre:'<rect x="18" y="2" width="12" height="44" rx="4" fill="#8a6a2a"/><circle cx="24" cy="24" r="11" fill="#e8c45a"/><circle cx="24" cy="24" r="8" fill="#13161b"/><path d="M24 24V18M24 24l4 2" stroke="#fff" stroke-width="1.5"/>',
 diamant:'<path d="M10 18l8-9h12l8 9-14 22Z" fill="#bfefff" stroke="#5fd3e8" stroke-width="2"/><path d="M10 18h28M18 9l6 31M30 9l-6 31" stroke="#5fd3e8" stroke-width="1.4" fill="none"/>',
 bijoux:'<path d="M8 14c8 20 24 20 32 0" stroke="#e8c45a" stroke-width="3" fill="none"/><path d="M24 30l-6 8 6 6 6-6Z" fill="#5fd3e8"/><circle cx="14" cy="22" r="2" fill="#e8c45a"/><circle cx="34" cy="22" r="2" fill="#e8c45a"/>',
 canne:'<path d="M6 44 40 6" stroke="#7a5230" stroke-width="3"/><path d="M40 6c4 8 4 20 0 30" stroke="#ccc" fill="none"/><circle cx="12" cy="38" r="4" fill="#333"/>',
 hache:'<path d="M10 42 34 10" stroke="#8a5e3b" stroke-width="4"/><path d="M28 6l12 8-6 10-10-8Z" fill="#c9ced6"/>',
 pioche:'<path d="M12 44 30 12" stroke="#8a5e3b" stroke-width="4"/><path d="M8 16C18 6 34 4 44 14" stroke="#9aa0a8" stroke-width="5" fill="none"/>',
 sardine:'<path d="M6 24c10-10 26-10 32 0-6 10-22 10-32 0Z" fill="#9fb6c9"/><path d="M38 24l8-7v14Z" fill="#7f97ab"/><circle cx="13" cy="22" r="1.5" fill="#111"/>',
 loup:'<path d="M4 24c12-14 30-14 36 0-6 14-24 14-36 0Z" fill="#7d8a94"/><path d="M40 24l7-9v18Z" fill="#5d6a74"/><circle cx="11" cy="21" r="2" fill="#111"/>',
 thon:'<path d="M2 24c14-16 32-16 38 0-6 16-24 16-38 0Z" fill="#2d4f7a"/><path d="M2 24h38" stroke="#c9d6e3" stroke-width="3"/><path d="M40 24l7-10v20Z" fill="#1f3a5a"/>',
 buche:'<rect x="6" y="16" width="34" height="16" rx="8" fill="#8a5e3b"/><ellipse cx="40" cy="24" rx="5" ry="8" fill="#d9b07a"/><ellipse cx="40" cy="24" rx="2" ry="4" fill="#b0864f"/>',
 pierre:'<path d="M8 34 14 14l16-4 12 12-6 16Z" fill="#8d8a84"/>',
 fer:'<path d="M8 34 14 14l16-4 12 12-6 16Z" fill="#6b5e55"/><circle cx="20" cy="22" r="3" fill="#b0624a"/><circle cx="30" cy="28" r="2" fill="#b0624a"/>',
 cuivre:'<path d="M8 34 14 14l16-4 12 12-6 16Z" fill="#6b5e55"/><circle cx="20" cy="22" r="3" fill="#d9823c"/><circle cx="30" cy="28" r="3" fill="#3cb08a"/>',
 pepite:'<path d="M14 30 18 18l12-2 6 10-8 10Z" fill="#e8c45a"/><path d="M20 20l6-1" stroke="#fff6c0" stroke-width="2"/>',
 frites:'<path d="M12 18h24l-4 24H16Z" fill="#c3262f"/><g fill="#f2c230"><rect x="15" y="6" width="4" height="16"/><rect x="21" y="4" width="4" height="18"/><rect x="27" y="7" width="4" height="15"/></g>',
 cocktail:'<path d="M10 10h28L24 26Z" fill="#e27330" opacity=".85"/><path d="M24 26v14M16 42h16" stroke="#ccc" stroke-width="3"/><circle cx="34" cy="10" r="4" fill="#3ddc84"/>',
 sale:'<rect x="5" y="14" width="34" height="20" rx="2" fill="#3f8f4a" transform="rotate(-8 22 24)"/><rect x="9" y="16" width="34" height="20" rx="2" fill="#4caf50"/><circle cx="26" cy="26" r="6" fill="none" stroke="#2e7d32" stroke-width="2"/><path d="M8 40 42 10" stroke="#c3262f" stroke-width="3"/>'
};
const icon=id=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[id]||'<rect x="10" y="10" width="28" height="28" rx="6" fill="#666"/>'}</svg>`;
const NSLOT=25,MAXW=30;
const newCont=n=>({slots:Array(n).fill(null)});
const cMaxW=c=>S&&c===S.inv?MAXW+(S.a.bag?15:0):c.maxw||999;
function cWeight(c){let w=0;for(const s of c.slots)if(s&&ITEMS[s.i])w+=ITEMS[s.i].w*s.n;return w}
function cCount(c,id){let n=0;for(const s of c.slots)if(s&&s.i===id)n+=s.n;return n}
function cAdd(c,id,n){const it=ITEMS[id];if(!it||n<=0)return 0;const free=it.w?Math.floor((cMaxW(c)-cWeight(c))/it.w+1e-6):1e9;n=Math.min(n,free);if(n<=0)return 0;
 const st=c.slots.find(s=>s&&s.i===id);if(st&&!it.uniq){st.n+=n;return n}
 const k=c.slots.indexOf(null);if(k<0)return 0;c.slots[k]={i:id,n:it.uniq?1:n};return it.uniq?1:n}
function cRemove(c,id,n){let left=n;for(let k=c.slots.length-1;k>=0&&left>0;k--){const s=c.slots[k];if(s&&s.i===id){const t=Math.min(s.n,left);s.n-=t;left-=t;if(!s.n)c.slots[k]=null}}return n-left}
function migrateInv(v){if(v.inv&&Array.isArray(v.inv.slots)){v.inv.slots=v.inv.slots.slice(0,NSLOT).map(s=>s&&ITEMS[s.i]?{i:s.i,n:int(s.n,1,1e7,1)}:null);while(v.inv.slots.length<NSLOT)v.inv.slots.push(null);return}
 const old=v.inv||{},c=newCont(NSLOT);let k=0;for(const id in old)if(ITEMS[id]&&old[id]>0&&k<NSLOT)c.slots[k++]={i:id,n:int(old[id],1,1e7,1)};v.inv=c}
const has=id=>S&&cCount(S.inv,id)>0;
/* ---------- Interface ---------- */
let INV2=null,INV2T='',DRAG=null;
function slotHTML(c,k,key){const s=c.slots[k],it=s&&ITEMS[s.i];return`<div class="slot${it?' has':''}${it&&it.ill?' ill':''}" data-c="${key}" data-i="${k}">${key==='p'&&k<5?`<span class="k">${k+1}</span>`:''}${it?`${icon(s.i)}<b class="q">${it.money?fmt(s.n):'×'+s.n}</b><span class="nm">${it.n}</span>`:''}</div>`}
function contOf(key){return key==='p'?S.inv:INV2}
function openInv(c2,title){INV2=c2||null;INV2T=title||'';$('invui').hidden=false;for(const k in keys)keys[k]=false;renderInv()}
function closeInv(){$('invui').hidden=true;$('itip').hidden=true;INV2=null;save()}
function renderInv(){const p=S.inv,w=cWeight(p),mw=cMaxW(p);
 $('iw').textContent=w.toFixed(1)+' / '+mw+' kg';$('iwb').style.width=clamp(w/mw*100,0,100)+'%';$('g-p').innerHTML=p.slots.map((_,k)=>slotHTML(p,k,'p')).join('');
 $('iwho').textContent=myName();$('icash').textContent=fmt(S.cash);
 if(INV2){$('i2t').textContent=INV2T;const w2=cWeight(INV2);$('iw2').textContent=w2.toFixed(1)+' / '+cMaxW(INV2)+' kg';$('iwb2').style.width=clamp(w2/cMaxW(INV2)*100,0,100)+'%';$('g-o').innerHTML=INV2.slots.map((_,k)=>slotHTML(INV2,k,'o')).join('')}
 else{$('i2t').textContent='À proximité';$('iw2').textContent='';$('iwb2').style.width='0';const v=nearVeh(4);$('g-o').innerHTML=`<div class="empty2" style="grid-column:1/-1">${v&&v.kind==='own'?'Ouvrez le coffre de votre véhicule avec E à côté de lui.':'Rien à proximité. Les coffres de maison et de véhicule apparaissent ici.'}</div>`}}
function moveItem(fc,fk,tc,tk,q){const a=fc.slots[fk];if(!a)return;const it=ITEMS[a.i];let n=q>0?Math.min(q,a.n):a.n;
 if(fc===tc&&fk===tk)return;const b=tc.slots[tk];
 if(fc!==tc&&it.w){const free=Math.floor((cMaxW(tc)-cWeight(tc))/it.w+1e-6);if(free<=0){notify('Trop lourd.','bad');return}n=Math.min(n,free)}
 if(!b){tc.slots[tk]={i:a.i,n};a.n-=n;if(!a.n)fc.slots[fk]=null}
 else if(b.i===a.i&&!it.uniq){b.n+=n;a.n-=n;if(!a.n)fc.slots[fk]=null}
 else if(n===a.n){if(fc!==tc&&ITEMS[b.i].w*b.n>cMaxW(fc)-cWeight(fc)+it.w*a.n){notify('Trop lourd.','bad');return}tc.slots[tk]=a;fc.slots[fk]=b}
 renderInv();save()}
function useSlot(c,k){const s=c.slots[k];if(!s)return;if(c!==S.inv){notify('Mettez l’objet dans vos poches d’abord.');return}useItem(s.i)}
function useItem(id){const it=ITEMS[id];if(!it||!has(id))return;
 if(it.use){cRemove(S.inv,id,1);const u=it.use;if(u.faim)S.faim=clamp(S.faim+u.faim,0,100);if(u.soif)S.soif=clamp(S.soif+u.soif,0,100);if(u.hp)S.hp=clamp(S.hp+u.hp,0,100);notify(it.n+' consommé.');playAnim('eat')}
 else if(id==='phone'){closeInv();togglePhone()}
 else if(id==='radio'){S.radio.on=S.radio.on?0:1;notify(S.radio.on?'Radio allumée · fréquence '+S.radio.f+' (maintenir '+keyLabel(KB('radio'))+' pour parler)':'Radio éteinte.')}
 else if(it.wep){equip(P.weapon===id?null:id);if(!$('invui').hidden)closeInv();return}
 else if(id==='masque'){S.mask=S.mask?0:1;notify(S.mask?'Cagoule mise : votre nom est caché.':'Cagoule retirée.')}
 else{notify('Cet objet ne s’utilise pas directement.');return}
 if(!$('invui').hidden)renderInv();save()}
function giveSlot(c,k,q){const s=c.slots[k];if(!s||c!==S.inv)return;const o=nearPeer(3.5);if(!o){notify('Aucun joueur à proximité.','bad');return}const n=q>0?Math.min(q,s.n):s.n;
 S.gOut={p:o.peer,id:uid(),item:s.i,amt:n};cRemove(S.inv,s.i,n);notify(`Vous donnez ${ITEMS[s.i].money?fmt(n):n+' × '+ITEMS[s.i].n} à ${o.name}.`);renderInv();save()}
function slotAt(x,y){const el=document.elementFromPoint(x,y);return el&&(el.closest('.slot')||el.closest('.drop'))}
$('invui').addEventListener('pointerdown',e=>{const el=e.target.closest('.slot.has');if(!el||e.button!==0)return;e.preventDefault();
 const c=contOf(el.dataset.c),k=+el.dataset.i,s=c.slots[k];if(!s)return;
 const gh=document.createElement('div');gh.id='ghost';gh.className='slot has';gh.innerHTML=icon(s.i);document.body.appendChild(gh);gh.style.left=e.clientX-32+'px';gh.style.top=e.clientY-32+'px';DRAG={c,k,gh,x:e.clientX,y:e.clientY,moved:false};$('itip').hidden=true});
addEventListener('pointermove',e=>{if(DRAG){DRAG.gh.style.left=e.clientX-32+'px';DRAG.gh.style.top=e.clientY-32+'px';if(Math.hypot(e.clientX-DRAG.x,e.clientY-DRAG.y)>4)DRAG.moved=true;document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));const t=slotAt(e.clientX,e.clientY);if(t)t.classList.add('over');return}
 if($('invui').hidden)return;const el=e.target.closest&&e.target.closest('.slot.has'),tip=$('itip');if(!el){tip.hidden=true;return}const s=contOf(el.dataset.c).slots[+el.dataset.i];if(!s){tip.hidden=true;return}const it=ITEMS[s.i];
 tip.innerHTML=`<b>${it.n}</b>${it.d}<br><span class="note">${(it.w*s.n).toFixed(2)} kg${it.ill?' · illégal':''}</span>`;tip.hidden=false;tip.style.left=Math.min(innerWidth-250,e.clientX+14)+'px';tip.style.top=e.clientY+14+'px'});
addEventListener('pointerup',e=>{if(!DRAG)return;const d=DRAG;DRAG=null;d.gh.remove();document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));if(!d.moved)return;
 const t=slotAt(e.clientX,e.clientY),q=int($('iqty').value,0,1e7,0);if(!t)return;
 if(t.dataset.drop==='use')return useSlot(d.c,d.k);if(t.dataset.drop==='give')return giveSlot(d.c,d.k,q);if(t.dataset.drop==='throw')return throwSlot(d.c,d.k,q);
 if(t.dataset.c){const tc=contOf(t.dataset.c);if(tc)moveItem(d.c,d.k,tc,+t.dataset.i,q)}});
$('invui').addEventListener('contextmenu',e=>{const el=e.target.closest('.slot.has');if(!el)return;e.preventDefault();useSlot(contOf(el.dataset.c),+el.dataset.i)});
$('invui').addEventListener('dblclick',e=>{const el=e.target.closest('.slot.has');if(el)useSlot(contOf(el.dataset.c),+el.dataset.i)});
function hotbar(show){const h=$('hotbar');h.innerHTML=S.inv.slots.slice(0,5).map((_,k)=>slotHTML(S.inv,k,'p')).join('');h.classList.remove('fade');clearTimeout(hotbar.t);hotbar.t=setTimeout(()=>h.classList.add('fade'),show||2200)}
