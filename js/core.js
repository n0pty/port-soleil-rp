/* ===== Port-Soleil RP · noyau : outils, données, rendu, paramètres ===== */
const $=id=>document.getElementById(id);
if(!window.THREE){$('spt').textContent='Impossible de charger le moteur 3D. Vérifiez votre connexion puis rechargez la page.';throw new Error('three')}
const T=THREE;if(T.ColorManagement)T.ColorManagement.legacyMode=false;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rand(a,b+1)), pickA=a=>a[Math.floor(Math.random()*a.length)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'$'+Math.round(n).toLocaleString('fr-FR');
const angLerp=(a,b,t)=>{const d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*t};
const int=(v,a,b,d)=>{v=Math.round(+v);return Number.isFinite(v)?clamp(v,a,b):d};
const num=(v,d)=>{v=+v;return Number.isFinite(v)?v:d};
const str=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g,'').trim().slice(0,n):'';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- Apparence ---------- */
const SKIN=['#f9dcc8','#f1c7a8','#e6b28e','#d49b75','#c1845e','#a86d48','#8d5636','#6f4128','#563020','#3f2318'];
const HAIRC=['#0f0c0a','#2b1b12','#4a2e1c','#6e4426','#9a6437','#c79352','#e3c27e','#ece6d6','#8f8f8f','#a8322a','#2f4fb0','#c45d9e'];
const EYES=['#4b2e1a','#22150c','#7a5a2a','#3f7a4a','#3d6fae','#7d8a94'];
const CLOTH=['#f4f4f2','#16171a','#8d9196','#3a3d42','#1f2c4a','#2d5fb8','#8cc3ea','#c3262f','#6b1f2a','#2f5a3a','#6e6b45','#d8c7a5','#6b4a33','#d1a32a','#e27330','#e79bb6'];
const CLOTHN=['Blanc','Noir','Gris chiné','Anthracite','Marine','Bleu roi','Bleu ciel','Rouge','Bordeaux','Vert forêt','Kaki','Beige','Marron','Moutarde','Orange','Rose'];
const NATS=['Française','Belge','Suisse','Canadienne','Marocaine','Algérienne','Tunisienne','Sénégalaise','Ivoirienne','Camerounaise','Congolaise','Italienne','Espagnole','Portugaise','Américaine','Autre'];
const HAIRS=['Rasé','Court','Dégradé','Mi-long','Long','Queue de cheval','Chignon','Afro','Tresses','Crête','Mèche','Bouclé'];
const BEARDS=['Aucune','3 jours','Courte','Longue','Bouc','Moustache'];
const BROWS=['Fins','Normaux','Épais'];
const TOPS=['T-shirt','Débardeur','Polo','Chemise','Sweat à capuche','Pull','Veste en cuir','Bomber','Doudoune','Costume','Survêtement','Maillot de foot'];
const PATS=['Uni','Rayures','Carreaux','Logo','Camouflage','Bandes'];
const BOTS=['Jean','Jogging','Cargo','Chino','Short','Pantalon de costume','Jupe'];
const SHOES=['Baskets','Baskets montantes','Bottes','Chaussures de ville','Sandales'];
const HATS=['Aucun','Casquette','Casquette à l’envers','Bonnet','Chapeau','Bob','Bandana'];
const GLASSES=['Aucune','Lunettes de vue','Lunettes de soleil','Lunettes rondes'];
const DEFA={sex:0,skin:2,eye:0,brow:1,hs:1,hc:1,beard:0,h:178,corp:100,top:0,tpat:0,tc:5,tc2:0,bot:0,pc:4,shoe:0,sc:0,hat:0,hatc:1,gl:0,chain:0,watch:0,bag:0};
const AMAX={sex:1,skin:9,eye:5,brow:2,hs:11,hc:11,beard:5,top:11,tpat:5,tc:15,tc2:15,bot:6,pc:15,shoe:4,sc:15,hat:6,hatc:15,gl:3,chain:1,watch:1,bag:1};
function sanA(a){a=a&&typeof a==='object'?a:{};const o={};for(const k in DEFA){if(k==='h')o.h=int(a.h,150,205,178);else if(k==='corp')o.corp=int(a.corp,85,125,100);else o[k]=int(a[k],0,AMAX[k],DEFA[k])}return o}
function randA(){const o={};for(const k in AMAX)o[k]=ri(0,AMAX[k]);o.h=ri(158,195);o.corp=ri(88,118);if(Math.random()<.6)o.hat=0;if(Math.random()<.6)o.gl=0;if(o.sex)o.beard=0;else if(Math.random()<.5)o.beard=0;if(Math.random()<.7)o.tpat=0;if(!o.sex&&o.bot===6)o.bot=0;o.bag=Math.random()<.15?1:0;return o}

/* ---------- Véhicules ---------- */
const CARS=[
 {id:'brio',n:'Brio',cat:'Citadine',p:8500,vmax:33,acc:7,turn:2.4,trunk:10,b:{l:3.7,w:1.72,y0:.2,wr:.31,nose:.72,hb:.98,hr:1.5,ws:.55,rf:.15,rr:-1.4,rwx:-1.72,tail:.98,wb:.66}},
 {id:'ventura',n:'Ventura',cat:'Berline',p:19000,vmax:42,acc:8.5,turn:2.1,trunk:20,b:{l:4.7,w:1.82,y0:.2,wr:.33,nose:.72,hb:.96,hr:1.45,ws:.95,rf:.25,rr:-.8,rwx:-1.5,tail:1.0,wb:.62}},
 {id:'raptor',n:'Raptor 600',cat:'Moto',p:15000,vmax:52,acc:12,turn:2.8,trunk:3,moto:1},
 {id:'brutus',n:'Brutus',cat:'Pick-up',p:26000,vmax:38,acc:7.5,turn:1.8,trunk:40,b:{l:5.3,w:1.98,y0:.32,wr:.42,nose:1.02,hb:1.2,hr:1.88,ws:1.25,rf:.72,rr:-.45,rwx:-.55,tail:1.2,wb:.62,pick:1}},
 {id:'granit',n:'Granit',cat:'SUV',p:34000,vmax:40,acc:8,turn:1.9,trunk:30,b:{l:4.75,w:1.95,y0:.3,wr:.4,nose:.98,hb:1.22,hr:1.8,ws:1.05,rf:.5,rr:-2.0,rwx:-2.22,tail:1.22,wb:.62}},
 {id:'cargo',n:'Cargo',cat:'Utilitaire',p:28000,vmax:36,acc:6.5,turn:1.8,trunk:70,b:{l:5.2,w:2.0,y0:.3,wr:.38,nose:1.0,hb:1.25,hr:2.2,ws:1.95,rf:1.55,rr:.95,rwx:.85,tail:1.25,wb:.64,van:1}},
 {id:'vortex',n:'Vortex GT',cat:'Sportive',p:78000,vmax:58,acc:13,turn:2.3,trunk:8,b:{l:4.5,w:1.92,y0:.13,wr:.34,nose:.6,hb:.86,hr:1.26,ws:.55,rf:-.2,rr:-.95,rwx:-1.85,tail:.9,wb:.6}},
 {id:'nova',n:'Nova R',cat:'Supercar',p:165000,vmax:68,acc:16,turn:2.4,trunk:5,b:{l:4.55,w:2.0,y0:.11,wr:.35,nose:.55,hb:.82,hr:1.14,ws:.35,rf:-.45,rr:-1.05,rwx:-1.95,tail:.94,wb:.6}},
 {id:'police',n:'Interceptor',cat:'Police',p:0,vmax:55,acc:12,turn:2.3,trunk:20,svc:1,b:{l:4.8,w:1.86,y0:.2,wr:.34,nose:.74,hb:.98,hr:1.47,ws:1.0,rf:.28,rr:-.82,rwx:-1.55,tail:1.02,wb:.62}}
];
const carById=id=>CARS.find(c=>c.id===id)||CARS[0];

/* ---------- Emplois, rôles ---------- */
const JOBS={chomeur:{n:'Sans emploi',sal:60,d:'Allocation de 60 $ toutes les 3 minutes.'},livreur:{n:'Livreur',sal:120,d:'Salaire de 120 $ + 280 à 480 $ par colis livré. Suivez le GPS.'},burger:{n:'Cuisinier · Burger du Port',sal:80,d:'Au Burger du Port : grill, frites, assemblage puis service au comptoir. 45 à 65 $ par commande.'},bar:{n:'Serveur · Bar Le Comptoir',sal:80,d:'Au Bar Le Comptoir : nettoyer les tables, tirer et servir les bières, laver les verres. 25 à 45 $ par tâche.'},eboueur:{n:'Éboueur',sal:90,d:'Videz 5 poubelles de la ville puis déchargez à la déchetterie des docks. Environ 150 $ par tournée.'},police:{n:'Policier',sal:260,d:'Salaire de 260 $ en service. Prenez votre service au commissariat, repérez les joueurs recherchés et passez-leur les menottes. Réservé aux personnes autorisées par un admin.'}};
const PERMS=[['tp','Téléporter, noclip'],['heal','Soigner, réanimer'],['money','Donner de l’argent'],['freeze','Geler, prison'],['kick','Expulser'],['ban','Bannir'],['jobs','Changer les métiers'],['cars','Faire apparaître des véhicules'],['announce','Annonces serveur'],['police','Métier policier']];
const ROLES={joueur:{n:'Joueur',p:[]},police:{n:'Policier',p:['police']},modo:{n:'Modérateur',p:['tp','heal','freeze','kick','announce']},admin:{n:'Admin',p:PERMS.map(p=>p[0])}};

/* ---------- Rendu ---------- */
const cv=$('c');
const ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.1;
const scene=new T.Scene();
const cam=new T.PerspectiveCamera(62,1,.1,1500);
const dayC=new T.Color(0x8ec5ff),nightC=new T.Color(0x0a1222),duskC=new T.Color(0xf29a6b),skyC=new T.Color();
scene.background=skyC;scene.fog=new T.Fog(0x8ec5ff,140,720);
const hemi=new T.HemisphereLight(0xdfefff,0x3a4a3a,.75);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff4e0,.95);sun.position.set(80,160,60);scene.add(sun);scene.add(sun.target);
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:420});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
const headL=new T.SpotLight(0xfff2cc,0,70,.5,.5,1);scene.add(headL);scene.add(headL.target);
const roomL=new T.PointLight(0xffe2b8,0,30,1.5);scene.add(roomL);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;t.encoding=T.sRGBEncoding;return t}
function makeEnv(){try{const pm=new T.PMREMGenerator(ren),es=new T.Scene();
 const tex=canvasTex(16,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5f9de6');g.addColorStop(.46,'#e8f0f8');g.addColorStop(.54,'#6f747a');g.addColorStop(1,'#2a2d31');x.fillStyle=g;x.fillRect(0,0,w,h)});
 es.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.MeshBasicMaterial({map:tex,side:T.BackSide})));
 for(let i=0;i<6;i++){const b=new T.Mesh(new T.PlaneGeometry(22,5),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));b.position.set(Math.cos(i*1.1)*40,14+i*3,Math.sin(i*1.1)*40);b.lookAt(0,0,0);es.add(b)}
 const t=pm.fromScene(es,.02).texture;pm.dispose();return t}catch(e){return null}}
scene.environment=makeEnv();

/* ---------- Paramètres et touches ---------- */
const FR=(navigator.language||'').toLowerCase().startsWith('fr');
const ACTIONS=[['fwd','Avancer','KeyW'],['back','Reculer','KeyS'],['left','Aller à gauche','KeyA'],['right','Aller à droite','KeyD'],['sprint','Courir','ShiftLeft'],['jump','Sauter / frein à main','Space'],
 ['interact','Interagir','KeyE'],['veh','Monter / descendre / voler un véhicule','KeyF'],['chat','Chat écrit','KeyT'],['ptt','Parler en proximité (maintenir)','KeyN'],['radio','Parler à la radio (maintenir)','KeyB'],['range','Portée de la voix','KeyK'],
 ['inv','Inventaire','Tab'],['phone','Téléphone','KeyP'],['map','Carte',FR?'Semicolon':'KeyM'],['player','Interagir avec un joueur','KeyG'],['hands','Lever les mains','KeyX'],['help','Aide','KeyH'],['admin','Panneau admin','F9'],['unlock','Afficher / cacher la souris','AltLeft'],['holster','Ranger l’arme','KeyQ']];
let TOUCH=navigator.maxTouchPoints>0&&(matchMedia('(pointer:coarse)').matches||/iPad|Android|Mobile/i.test(navigator.userAgent));
let SET=LS.get('ps-rp-set',{});SET={vol:1,sens:1,shadows:!TOUCH,subs:false,quality:TOUCH?0:1,...SET};SET.keys=SET.keys||{};for(const[a,,d]of ACTIONS)if(!SET.keys[a])SET.keys[a]=d;
const saveSet=()=>LS.set('ps-rp-set',SET);
let LAYOUT=null;try{if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(m=>{LAYOUT=m}).catch(()=>{})}catch(e){}
const FRL={KeyW:'Z',KeyA:'Q',KeyQ:'A',KeyZ:'W',Semicolon:'M',KeyM:','};
const SPK={Space:'Espace',ShiftLeft:'Maj',ShiftRight:'Maj droite',ControlLeft:'Ctrl',ControlRight:'Ctrl droit',AltLeft:'Alt',AltRight:'Alt Gr',Tab:'Tab',CapsLock:'Verr. Maj',Enter:'Entrée',Backspace:'Retour',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'};
function keyLabel(c){if(!c)return'—';if(SPK[c])return SPK[c];try{if(LAYOUT&&LAYOUT.get(c))return LAYOUT.get(c).toUpperCase()}catch(e){}if(FR&&FRL[c])return FRL[c];return c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Pavé ')}
const KB=a=>SET.keys[a];
function applyGfx(){ren.setPixelRatio(Math.min(devicePixelRatio||1,SET.quality?1.5:1));ren.shadowMap.enabled=!!SET.shadows;ren.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=!!SET.shadows;scene.traverse(o=>{if(o.material){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>x.needsUpdate=true)}});resize()}
function resize(){ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
ren.setPixelRatio(Math.min(devicePixelRatio||1,SET.quality?1.5:1));ren.shadowMap.enabled=!!SET.shadows;ren.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=!!SET.shadows;resize();

/* ---------- Petits constructeurs ---------- */
const GC={};const geo=(k,f)=>GC[k]||(GC[k]=f());
const MC={};
function M(c,map,o){const k=c+'|'+(map?map.uuid:'')+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new T.MeshLambertMaterial({color:c,map:map||null,...(o||{})}))}
function SM(c,o){const k='S'+c+JSON.stringify(o||{});return MC[k]||(MC[k]=new T.MeshStandardMaterial({color:c,...(o||{})}))}
function mesh(g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;return o}
const BOXG=new T.BoxGeometry(1,1,1);
function bx(w,h,d,mat,x=0,y=0,z=0){const m=new T.Mesh(BOXG,typeof mat==='string'||typeof mat==='number'?M(mat):mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
const capG=(r,l)=>geo('cap'+r+'_'+l,()=>new T.CapsuleGeometry(r,l,4,10));
const sphG=(r,ws=16,hs=12)=>geo('s'+r+'_'+ws+'_'+hs,()=>new T.SphereGeometry(r,ws,hs));
const cylG=(rt,rb,h,s=14,open=false,ts=0,tl=Math.PI*2)=>geo('c'+[rt,rb,h,s,open,ts,tl].join('_'),()=>new T.CylinderGeometry(rt,rb,h,s,1,open,ts,tl));
const torG=(r,t,s=24)=>geo('t'+r+'_'+t+s,()=>new T.TorusGeometry(r,t,6,s));
const capTop=(r,th)=>geo('ct'+r+'_'+th,()=>new T.SphereGeometry(r,22,12,0,Math.PI*2,0,th));
const shadowTex=canvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
const shadowM=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
function blob(w,l){const m=new T.Mesh(new T.PlaneGeometry(w,l),shadowM);m.rotation.x=-Math.PI/2;m.position.y=.03;return m}
function textSprite(txt,o={}){const w=o.w||512,h=o.h||128,size=o.size||52,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 x.font=`700 ${size}px Rajdhani, Inter, sans-serif`;x.textAlign='center';x.textBaseline='middle';
 if(o.bg){x.fillStyle=o.bg;const tw=Math.min(w-8,x.measureText(txt).width+40),rx=(w-tw)/2;x.beginPath();x.moveTo(rx+20,8);x.arcTo(rx+tw,8,rx+tw,h-8,20);x.arcTo(rx+tw,h-8,rx,h-8,20);x.arcTo(rx,h-8,rx,8,20);x.arcTo(rx,8,rx+tw,8,20);x.fill()}
 else{x.lineWidth=8;x.strokeStyle='rgba(0,0,0,.8)';x.strokeText(txt,w/2,h/2,w-20)}
 x.fillStyle=o.color||'#fff';x.fillText(txt,w/2,h/2,w-20);
 const s=new T.Sprite(new T.SpriteMaterial({map:Object.assign(new T.CanvasTexture(c),{encoding:T.sRGBEncoding}),transparent:true,depthWrite:false,depthTest:o.dt!==false,fog:false}));s.scale.set(o.sx||4,(o.sx||4)*h/w,1);s.renderOrder=5;return s}

/* ---------- Motifs de tissus ---------- */
const PT={};
function patTex(p,c1,c2){const k=p+c1+c2;if(PT[k])return PT[k];const t=canvasTex(128,128,(x,w,h)=>{x.fillStyle=c1;x.fillRect(0,0,w,h);
 if(p===1){x.fillStyle=c2;for(let i=0;i<8;i++)x.fillRect(0,i*16,w,7)}
 if(p===2){x.globalAlpha=.55;x.fillStyle=c2;for(let i=0;i<4;i++){x.fillRect(i*32,0,14,h);x.fillRect(0,i*32,w,14)}x.globalAlpha=.9;x.fillStyle='#00000055';for(let i=0;i<4;i++){x.fillRect(i*32+20,0,2,h);x.fillRect(0,i*32+20,w,2)}}
 if(p===4){const cs=[c2,'#3d4a2c','#6b5b3a',c1];for(let i=0;i<40;i++){x.fillStyle=cs[i%4];x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,8+Math.random()*16,5+Math.random()*10,Math.random()*3,0,7);x.fill()}}
 if(p===5){x.fillStyle=c2;for(let i=0;i<3;i++)x.fillRect(i*43+12,0,10,h)}
 x.globalAlpha=.07;for(let i=0;i<400;i++){x.fillStyle=Math.random()<.5?'#000':'#fff';x.fillRect(Math.random()*w,Math.random()*h,1,1)}});
 t.wrapS=t.wrapT=T.RepeatWrapping;if(p===1||p===5)t.repeat.set(p===5?1:1,2);return PT[k]=t}
function denimTex(c){const k='den'+c;if(PT[k])return PT[k];const t=canvasTex(64,64,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=-h;i<w;i+=3){x.strokeStyle=i%2?'rgba(255,255,255,.09)':'rgba(0,0,0,.12)';x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,3);return PT[k]=t}
function decalTex(kind,c){const k='dec'+kind+c;if(PT[k])return PT[k];return PT[k]=canvasTex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=c;
 if(kind==='logo'){x.beginPath();x.arc(64,56,34,0,7);x.lineWidth=12;x.strokeStyle=c;x.stroke();x.font='700 40px Rajdhani, sans-serif';x.textAlign='center';x.fillText('PS',64,70)}
 else{x.font='700 92px Rajdhani, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(kind,64,70)}})}
