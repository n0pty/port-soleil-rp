/* ===== Jeu : état, véhicules, IA, règles, entrées, boucle ===== */
const KEY='port-soleil-rp-v2';
let S=null,mode='splash',GT=9*60,NIGHT=0,lastN=-1,wanted=0,escapeT=0,arrestT=0,spawnT=0,jail=0,coma=0,ACT=null,HACK=null,WP=null,MISSION=null,duty=false,payT=0,PROMPT='',NEAR=null,CR=null,NOCLIP=false,KICKED=false;
const P={x:SPAWN.x,z:SPAWN.z,r:0,y:.25,vy:0,mesh:null,ph:0,spd:0,house:null,hands:false,animT:0};
let CY=0,CP=.32,CD=6,lastDrag=0;
const keys={},TW=[],warned={};
function newS(id,a){const s={id,a,cash:500,bank:4500,inv:newCont(NSLOT),cars:[],houses:{},hp:100,faim:100,soif:100,job:'chomeur',x:SPAWN.x,z:SPAWN.z,r:0,radio:{on:0,f:1},tx:[],cool:{},mask:0};cAdd(s.inv,'sandwich',2);cAdd(s.inv,'eau',2);return s}
function save(){if(!S||mode==='splash'||KICKED)return;try{const o={...S};for(const k of['veh','ownV','out','vq','twOut','cfOut','gOut','ac'])delete o[k];if(mode==='game'&&!jail){const p=P.house?{x:P.house.x,z:P.house.z+P.house.face*1.5}:P;o.x=p.x;o.z=p.z;o.r=P.r}localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function load(){try{let v=JSON.parse(localStorage.getItem(KEY));if(!v){const old=JSON.parse(localStorage.getItem('port-soleil-rp-v1'));if(old&&old.id)v=old}if(v&&v.id&&v.a){v.a=sanA(v.a);migrateInv(v);v.cars=Array.isArray(v.cars)?v.cars.filter(c=>c&&CARS.some(m=>m.id===c.m)):[];v.houses=v.houses&&typeof v.houses==='object'?v.houses:{};v.tx=v.tx||[];v.cool=v.cool||{};v.radio=v.radio||{on:0,f:1};if(!JOBS[v.job])v.job='chomeur';v.hp=num(v.hp,100);v.faim=num(v.faim,100);v.soif=num(v.soif,100);return v}}catch(e){}return null}
const myName=()=>S?S.id.prenom+' '+S.id.nom:'';
function tx(l,a){S.tx.unshift({l,a,t:Date.now()});S.tx.length=Math.min(S.tx.length,12)}
function pay(p,label){if(S.cash>=p){S.cash-=p;return true}if(S.bank>=p){S.bank-=p;tx(label,-p);notify('Payé par carte bancaire.');return true}notify('Fonds insuffisants.','bad');return false}
const radioOk=()=>S&&has('radio')&&S.radio.on;
const tgPos=()=>P.house?{x:P.house.x,z:P.house.z,v:0}:(S.veh||P);
/* ---------- Véhicules ---------- */
const VEH=[];
function mkVeh(mid,col,x,z,r,kind,pl){const m=carById(mid),V={m,col,x,z,r,v:0,kind,pl:pl||'',mesh:buildCar(m,col,pl||(m.svc?'POLICE':plate()))};V.mesh.position.set(x,0,z);V.mesh.rotation.y=r;scene.add(V.mesh);VEH.push(V);return V}
function rmVeh(V){scene.remove(V.mesh);const i=VEH.indexOf(V);if(i>=0)VEH.splice(i,1);if(S&&S.ownV===V)S.ownV=null}
const plate=()=>String.fromCharCode(65+ri(0,25),65+ri(0,25))+'-'+ri(100,999)+'-'+String.fromCharCode(65+ri(0,25),65+ri(0,25));
function laneOf(d,line){return RC(line)+(d%2===0?R[d][1]:R[d][0])*LANE}
function placeAgentAt(V,i,j,d){const ev=d%2===0,f=F[d],line=ev?j:i,start=ev?i:j;V.x=ev?RC(i)+f[0]*2:laneOf(d,line);V.z=ev?laneOf(d,line):RC(j)+f[1]*2;V.r=Math.atan2(f[0],f[1]);V.ag={d,line,next:start+(ev?f[0]:f[1]),blk:0}}
function validDirs(i,j){return[0,1,2,3].filter(d=>{const ev=d%2===0,n=(ev?i:j)+(ev?F[d][0]:F[d][1]);return n>=0&&n<=N})}
function turn(V,tgt){const a=V.ag,opts=[];
 for(const nd of[a.d,(a.d+1)%4,(a.d+3)%4]){const fc=nd%2===0?F[nd][0]:F[nd][1];let line,next;if(nd===a.d){line=a.line;next=a.next+fc}else{line=a.next;next=a.line+fc}if(next>=0&&next<=N)opts.push({d:nd,line,next})}
 if(!opts.length){const nd=(a.d+2)%4;opts.push({d:nd,line:a.line,next:a.next+(nd%2===0?F[nd][0]:F[nd][1])})}
 let o;if(tgt){let best=1e12;for(const c of opts){const px=c.d%2===0?RC(c.next):RC(c.line),pz=c.d%2===0?RC(c.line):RC(c.next),dd=Math.hypot(px-tgt.x,pz-tgt.z)+Math.random()*12;if(dd<best){best=dd;o=c}}}else o=Math.random()<.5&&opts[0].d===a.d?opts[0]:pickA(opts);
 a.d=o.d;a.line=o.line;a.next=o.next}
function agentMove(V,dt,spd,tgt){const a=V.ag,f=F[a.d],ev=a.d%2===0;V.v=lerp(V.v,spd,Math.min(1,dt*(spd<V.v?5:1.4)));const st=V.v*dt;
 if(ev){V.x+=f[0]*st;V.z=lerp(V.z,laneOf(a.d,a.line),Math.min(1,dt*2.5))}else{V.z+=f[1]*st;V.x=lerp(V.x,laneOf(a.d,a.line),Math.min(1,dt*2.5))}
 if(((ev?V.x:V.z)-RC(a.next))*(ev?f[0]:f[1])>=0)turn(V,tgt);V.r=angLerp(V.r,Math.atan2(F[a.d][0],F[a.d][1]),Math.min(1,dt*5))}
function snapAgent(V){const tg=S?tgPos():null,ix=clamp(Math.round((V.x+H)/B),0,N),iz=clamp(Math.round((V.z+H)/B),0,N);let d,line,next;
 if(Math.abs(V.x-RC(ix))<Math.abs(V.z-RC(iz))){const up=tg?tg.z>V.z:Math.random()<.5;d=up?1:3;line=ix;const c=(V.z+H)/B;next=clamp(up?Math.ceil(c):Math.floor(c),0,N);V.x=laneOf(d,line)}
 else{const rt=tg?tg.x>V.x:Math.random()<.5;d=rt?0:2;line=iz;const c=(V.x+H)/B;next=clamp(rt?Math.ceil(c):Math.floor(c),0,N);V.z=laneOf(d,line)}
 V.x=clamp(V.x,-H,H);V.z=clamp(V.z,-H,H);V.ag={d,line,next,blk:0}}
function redAhead(V){const a=V.ag;if(!a)return false;const ev=a.d%2===0,i=ev?a.next:a.line,j=ev?a.line:a.next;if(i<1||j<1||i>=N||j>=N)return false;const f=ev?F[a.d][0]:F[a.d][1],dist=(RC(a.next)-(ev?V.x:V.z))*f;if(dist<W/2+.5||dist>W/2+9)return false;return tlPhase(i,j)!==(ev?1:0)}
function blocked(V){const f=[Math.sin(V.r),Math.cos(V.r)],chk=(x,z)=>{const dx=x-V.x,dz=z-V.z,fa=dx*f[0]+dz*f[1],la=Math.abs(-dx*f[1]+dz*f[0]);return fa>0&&fa<10&&la<2.4};
 if(mode==='game'&&!S.veh&&!P.house&&chk(P.x,P.z))return true;for(const o of VEH)if(o!==V&&chk(o.x,o.z))return true;return false}
function spawnTraffic(far){for(let k=0;k<40;k++){const i=ri(0,N),j=ri(0,N);if(far&&Math.hypot(RC(i)-P.x,RC(j)-P.z)<130)continue;const V=mkVeh(pickA(['brio','ventura','granit','brutus','brio','ventura','cargo']),ri(0,15),0,0,0,'traffic');placeAgentAt(V,i,j,pickA(validDirs(i,j)));V.cs=rand(9,14);return V}}
function spawnPolice(){const t=tgPos();for(let k=0;k<60;k++){const i=ri(0,N),j=ri(0,N),dd=Math.hypot(RC(i)-t.x,RC(j)-t.z);if(dd<110||dd>260)continue;const V=mkVeh('police',0,0,0,0,'police');placeAgentAt(V,i,j,pickA(validDirs(i,j)));return}}
/* ---------- Piétons ---------- */
const PEDS=[];
function pedPos(p){const[x0,z0,x1,z1]=p.rect,w=x1-x0,h=z1-z0,Lp=2*(w+h);let t=((p.t%Lp)+Lp)%Lp;if(t<w)return[x0+t,z0,0];t-=w;if(t<h)return[x1,z0+t,1];t-=h;if(t<w)return[x1-t,z1,2];t-=w;return[x0,z1-t,3]}
for(let k=0;k<18;k++){const i=ri(1,N-1),j=ri(0,N-1),x0=RC(i)+W/2+2.5,x1=RC(i+1)-W/2-2.5,z0=RC(j)+W/2+2.5,z1=RC(j+1)-W/2-2.5;const p={rect:[x0,z0,x1,z1],t:rand(0,200),dir:Math.random()<.5?1:-1,spd:rand(1.1,1.6),down:0,mesh:buildChar(randA()),ph:rand(0,6),x:0,z:0};scene.add(p.mesh);PEDS.push(p)}
const dealerNpc=buildChar({...randA(),sex:0,top:4,tc:1,tc2:1,tpat:0,bot:1,pc:1,hat:0,gl:2,bag:0});dealerNpc.position.set(DEALER.x,0,DEALER.z);dealerNpc.rotation.y=-Math.PI/2;scene.add(dealerNpc);pose(dealerNpc,0,0);
addMk(DEALER.x-2.2,DEALER.z,'dealer','Parler au revendeur',{y:0});
/* ---------- Joueur ---------- */
function syncHand(){const want=(ACT&&ACT.tool)||P.weapon||null;if(want===P.handId&&(!want||P.wmesh))return;if(P.wmesh&&P.wmesh.parent)P.wmesh.parent.remove(P.wmesh);P.wmesh=null;P.handId=want;if(want&&P.mesh){P.wmesh=weaponMesh(want);P.mesh.userData.arms[1].el.add(P.wmesh)}}
function rebuildPlayer(a,uni){if(P.mesh)scene.remove(P.mesh);P.mesh=buildChar(a,uni);P.wmesh=null;P.handId=null;syncHand();P.mesh.position.set(P.x,P.y,P.z);scene.add(P.mesh);if(S&&S.veh&&!S.veh.m.moto)P.mesh.visible=false}
function setDuty(on){duty=on;rebuildPlayer(S.a,duty);if(on){wanted=0;const sp=PLACE.pol.spawn;if(S.ownV&&S.ownV!==S.veh)rmVeh(S.ownV);const V=mkVeh('police',0,sp.x,sp.z,sp.r,'own','POLICE');V.svc=1;S.ownV=V;notify('Vous prenez votre service. Votre Interceptor vous attend.','ok')}else notify('Fin de service.')}
function playAnim(){P.animT=1.2}
function setWanted(n,msg){if(duty)return;if(n>wanted){wanted=Math.min(5,n);escapeT=0;notify((msg?msg+' ':'')+'Recherché : '+'★'.repeat(wanted),'bad')}}
function addWanted(n,msg){if(duty)return;setWanted(Math.min(5,wanted+n),msg)}
function arrestTo(){if(S.veh)exitVeh();P.house=null;const j=PLACE.pol.jail;P.x=j.x;P.z=j.z;ACT=null;HACK=null;wanted=0;arrestT=0;for(const v of VEH)if(v.kind==='police')v.leave=30}
function arrest(){const st=Math.max(1,wanted);let seized=0;for(const id of['sale','coca','perceuse','pistolet','pompe','couteau','munitions'])seized+=cRemove(S.inv,id,1e9)&&1;equip(null);const cs=Math.round(S.cash*.2),fine=250*st;S.cash-=cs;S.bank=Math.max(0,S.bank-fine);tx('Amende',-fine);
 jail=20+st*12;arrestTo();notify(`Arrêté ! Amende de ${fmt(fine)}, ${fmt(cs)} saisis${seized?' et objets illégaux confisqués':''}.`,'bad');save()}
function goComa(){coma=10;ACT=null;HACK=null;wanted=0;if(S.veh)exitVeh();notify('Vous perdez connaissance…','bad')}
function respawnHosp(){const h=PLACE.hop.spawn;P.house=null;P.x=h.x;P.z=h.z;P.r=0;S.hp=70;S.faim=Math.max(S.faim,50);S.soif=Math.max(S.soif,50);const c=Math.min(300,S.bank);S.bank-=c;tx('Frais d’hôpital',-c);notify(`Soigné à l’hôpital. Frais : ${fmt(c)}.`);save()}
function kicked(msg){KICKED=true;mode='kicked';if(S&&S.veh)exitVeh();$('phone').hidden=true;closeModal();$('invui').hidden=true;const ov=$('over');ov.hidden=false;ov.className='kick';ov.innerHTML=`<div><h2>Déconnecté</h2><p></p>${msg.includes('banni')?'':'<button class="btn go" data-act="rejoin" style="margin-top:16px">Revenir à l’accueil</button>'}</div>`;ov.querySelector('p').textContent=msg;try{ROOM&&ROOM.presence({v:0}).catch(()=>{})}catch(e){}}
function enterVeh(V){S.veh=V;V.ag=null;if(V.kind==='traffic'||V.kind==='police'||V.kind==='parked')V.kind=V.kind==='parked'?'stolen':'stolen';P.mesh.visible=!!V.m.moto;P.hands=false;CY=V.r;notify(V.m.n+(V.pl&&V.kind==='own'?' · '+V.pl:''))}
function exitVeh(){const V=S.veh;if(!V)return;S.veh=null;P.x=V.x+Math.cos(V.r)*(V.m.moto?1.2:2.1);P.z=V.z-Math.sin(V.r)*(V.m.moto?1.2:2.1);collide(P,.4);P.r=V.r;P.y=slabY(P.x,P.z);V.v*=.2;P.mesh.visible=true}
function nearVeh(r){let b=null,bd=r;if(P.house)return null;for(const V of VEH){const d=Math.hypot(V.x-P.x,V.z-P.z);if(d<bd){bd=d;b=V}}return b}
function nearPeer(r){let b=null,bd=r;const hs=P.house?P.house.id:'';PEERS.forEach(o=>{if(o.car||(o.hs||'')!==hs)return;const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<bd){bd=d;b=o}});return b}
function curb(x,z){const ix=clamp(Math.round((x+H)/B),0,N),iz=clamp(Math.round((z+H)/B),0,N);if(Math.abs(x-RC(ix))<Math.abs(z-RC(iz)))return{x:RC(ix)-6.3,z:clamp(z,-H,H),r:0};return{x:clamp(x,-H,H),z:RC(iz)+6.3,r:Math.PI/2}}
function spawnOwn(idx,at){const c=S.cars[idx];if(!c)return;if(S.ownV&&S.ownV!==S.veh)rmVeh(S.ownV);const p=at||curb(P.x,P.z),V=mkVeh(c.m,c.c,p.x,p.z,p.r,'own',c.pl);V.ci=idx;S.ownV=V;if(at)WP={x:p.x,z:p.z,l:c.pl};return V}
function trunkOf(V){if(V.ci==null||!S.cars[V.ci]){V.tmpTrunk=V.tmpTrunk||{...newCont(10),maxw:V.m.trunk};return V.tmpTrunk}const c=S.cars[V.ci];if(!c.trunk||!Array.isArray(c.trunk.slots))c.trunk={...newCont(15),maxw:V.m.trunk};c.trunk.maxw=V.m.trunk;return c.trunk}
/* ---------- Maisons ---------- */
function ownsHouse(h){if(!S)return false;if(DB&&MYUID)return!!(HOUSEDB[h.id]&&HOUSEDB[h.id].o===MYUID);return!!(S.houses[h.id]&&S.houses[h.id].own)}
function stashOf(h){S.houses[h.id]=S.houses[h.id]||{};const s=S.houses[h.id];if(!s.stash||!Array.isArray(s.stash.slots))s.stash={...newCont(40),maxw:200};s.stash.maxw=200;return s.stash}
async function buyHouse(h){if(ownsHouse(h))return;if(HOUSES.some(ownsHouse)){notify('Vous possédez déjà une maison.','bad');return}
 if(DB&&MYUID){const ref=DB.doc('houses/'+h.id);try{const l=await ref.acquire({holder:MYUID,ttlMs:8000});if(!l.acquired){notify('Quelqu’un est en train de l’acheter. Réessayez.','bad');return}const sn=await ref.get();if(sn.exists&&sn.data()&&sn.data().o){notify('Cette maison vient d’être vendue.','bad');return}
   if(S.bank<h.price){notify('Fonds insuffisants sur votre compte.','bad');return}S.bank-=h.price;tx('Achat '+h.n,-h.price);await ref.set({o:MYUID,n:myName(),t:Date.now()});HOUSEDB[h.id]={o:MYUID,n:myName()}}catch(e){notify('Achat impossible pour le moment.','bad');return}}
 else{if(S.bank<h.price){notify('Fonds insuffisants sur votre compte.','bad');return}S.bank-=h.price;tx('Achat '+h.n,-h.price);S.houses[h.id]={...(S.houses[h.id]||{}),own:1}}
 stashOf(h);syncHouses();closeModal();notify(`Félicitations, ${h.n} est à vous !`,'ok');save()}
function enterHouse(h){if(!ownsHouse(h))return;buildInterior(h);if(S.veh)exitVeh();P.house=h;P.x=h.spawn.x;P.z=h.spawn.z;P.r=h.spawn.r;P.y=0;CY=P.r;closeModal();notify('Bienvenue chez vous.')}
function exitHouse(){const h=P.house;if(!h)return;if(JOBT&&!JOBT.steps[0].out){JOBT=null;delivMk.visible=false}P.house=null;P.x=h.x;P.z=h.z+h.face*1.2;P.r=h.face>0?0:Math.PI;P.y=slabY(P.x,P.z);CY=P.r}
/* ---------- Activités illégales ---------- */
const FARMS={
 coca:{dur:4,pose:'crouch',label:'Récolte en cours',ok:()=>inField(P.x,P.z),loot:()=>[['coca',ri(2,4)]],risk:.08,riskMsg:'Un fermier a appelé la police !'},
 fish:{tool:'canne',dur:()=>rand(6,13),pose:'fish',label:'Pêche en cours',ok:()=>MK.some(m=>m.t==='fish'&&Math.hypot(m.x-P.x,m.z-P.z)<2.6),loot:()=>{const r=Math.random();return r<.08?[['thon',1]]:r<.38?[['loup',1]]:r<.88?[['sardine',ri(1,3)]]:[]}},
 wood:{tool:'hache',dur:5,pose:'chop',label:'Coupe du bois',ok:()=>!!nearTree(),loot:()=>[['buche',ri(1,2)]]},
 mine:{tool:'pioche',dur:6,pose:'chop',label:'Minage',ok:()=>!!nearRock(),loot:()=>{const r=Math.random();return r<.03?[['pepite',1]]:r<.2?[['cuivre',1]]:r<.5?[['fer',1]]:[['pierre',ri(1,3)]]}}};
function startFarm(k){const f=FARMS[k];if(f.tool&&!has(f.tool)){notify(`Il vous faut : ${ITEMS[f.tool].n} (quincaillerie).`,'bad');return}if(k==='fish'){P.r=Math.PI/2;CY=P.r}const hx=P.x,hz=P.z;P.autoH=null;P.hands=false;AIM=false;
 ACT={t:0,dur:typeof f.dur==='function'?f.dur():f.dur,crouch:f.pose==='crouch'?1:0,pose:f.pose,tool:f.tool,label:f.label+' (bougez pour arrêter)',cond:()=>!S.veh&&f.ok()&&Math.hypot(P.x-hx,P.z-hz)<.3,fail:'Activité arrêtée.',
  done:()=>{const got=[];for(const[id,n]of f.loot()){const a=cAdd(S.inv,id,n);if(!a){notify('Vos poches sont pleines.','bad');return}got.push(a+' × '+ITEMS[id].n)}notify(got.length?'+ '+got.join(', '):'Rien cette fois…',got.length?'ok':'');if(f.risk&&Math.random()<f.risk)addWanted(1,f.riskMsg);save();P.autoH={k,x:hx,z:hz,t:.8}}}}
function harvest(){startFarm('coca')}
/* ---- Métiers sur place : burger, bar, éboueur ---- */
let JOBT=null;const roomById=id=>ROOMS.find(r=>r.id===id);
function newJobTask(){JOBT=null;if(!S||mode!=='game')return;const j=S.job;
 if(j==='burger'){const r=roomById('rburger');if(P.house!==r||!r.ox)return;JOBT={j,pay:ri(45,65),i:0,steps:[{x:r.ox-5,z:r.oz-3.5,l:'Cuire la viande au grill',dur:5,pose:'cook'},{x:r.ox-1.5,z:r.oz-3.5,l:'Faire les frites',dur:3,pose:'cook'},{x:r.ox+1.5,z:r.oz-3.5,l:'Assembler le burger',dur:4,pose:'cook'},{x:r.ox-2,z:r.oz-2.5,l:'Servir la commande au comptoir',dur:2,pose:'cook'}]}}
 if(j==='bar'){const r=roomById('rbar');if(P.house!==r||!r.tables)return;const t=pickA(r.tables),u=Math.random();
  JOBT=u<.45?{j,pay:ri(25,35),i:0,steps:[{x:t.x,z:t.z,l:'Nettoyer la table',dur:4,pose:'wipe'}]}:u<.8?{j,pay:ri(35,45),i:0,steps:[{x:r.tap.x,z:r.tap.z,l:'Tirer une bière',dur:3,pose:'cook'},{x:t.x,z:t.z,l:'Servir la bière à la table',dur:2,pose:'cook'}]}:{j,pay:ri(30,40),i:0,steps:[{x:r.sink.x,z:r.sink.z,l:'Laver les verres',dur:5,pose:'cook'}]}}
 if(j==='eboueur'&&!P.house){const bs=[...BINS].sort(()=>Math.random()-.5).slice(0,5);JOBT={j,pay:5*ri(28,34),i:0,steps:bs.map((b,k)=>({x:b.x+(b.x>0?-1:1)*0,z:b.z+1.3,l:`Vider la poubelle (${k+1}/5)`,dur:3,pose:'crouch',out:1})).concat({x:DUMP.x+1.4,z:DUMP.z,l:'Décharger les sacs à la déchetterie',dur:4,pose:'cook',out:1})}}
 showJobStep()}
function showJobStep(){if(!JOBT){if(S&&S.job!=='livreur')delivMk.visible=false;return}const st=JOBT.steps[JOBT.i];delivMk.position.set(st.x,st.out?slabY(st.x,st.z):0,st.z);delivMk.visible=true;if(st.out)WP={x:st.x,z:st.z,l:st.l}}
function doJobStep(){const st=JOBT.steps[JOBT.i],hx=P.x,hz=P.z;ACT={t:0,dur:st.dur,pose:st.pose,crouch:st.pose==='crouch'?1:0,label:st.l,cond:()=>!S.veh&&Math.hypot(P.x-hx,P.z-hz)<.4,fail:'Tâche interrompue.',
 done:()=>{if(!JOBT)return;JOBT.i++;if(JOBT.i>=JOBT.steps.length){S.cash+=JOBT.pay;notify(`Tâche terminée : +${fmt(JOBT.pay)}`,'ok');JOBT=null;delivMk.visible=false;save();setTimeout(newJobTask,1200)}else showJobStep()}}}
const DPRICE=()=>({diamant:NIGHT>.5?2400:2000,coca:NIGHT>.5?110:85,montre:NIGHT>.5?520:450,bijoux:NIGHT>.5?340:300});
function sellCoca(){const pr=DPRICE();let any=0;for(const id in pr)any+=cCount(S.inv,id);if(!any)return;closeModal();
 ACT={t:0,dur:6,label:'Transaction en cours…',cond:()=>!S.veh&&Math.hypot(DEALER.x-P.x,DEALER.z-P.z)<5,fail:'Le revendeur s’est méfié.',done:()=>{let tot=0;for(const id in pr){const k=cRemove(S.inv,id,1e9);tot+=k*pr[id]}cAdd(S.inv,'sale',tot);notify(`Vendu pour ${fmt(tot)} d’argent sale.`,'ok');if(Math.random()<(NIGHT>.5?.15:.3))addWanted(1,'Une patrouille vous a repéré !');save()}}}
function launder(){const d=cCount(S.inv,'sale');if(!d)return;closeModal();const p=PLACE.lav;
 ACT={t:0,dur:Math.min(60,10*Math.ceil(d/5000)),label:'Le gérant compte les billets…',cond:()=>!S.veh&&Math.hypot(MK.find(m=>m.t==='laund').x-P.x,MK.find(m=>m.t==='laund').z-P.z)<5,fail:'Blanchiment interrompu.',done:()=>{const k=cRemove(S.inv,'sale',d),c=Math.floor(k*.75);S.cash+=c;notify(`Blanchi : ${fmt(c)} d’argent propre (commission ${fmt(k-c)}).`,'ok');save()}}}
/* ---------- Interactions ---------- */
function interactScan(){NEAR=null;PROMPT='';if(jail>0||coma>0||HACK)return;
 if(S.veh||P.ride){PROMPT=`<kbd>${esc(keyLabel(KB('veh')))}</kbd>Descendre du véhicule`;return}
 {const d=nearDrop();if(d){NEAR={k:'pick',d};PROMPT=`<kbd>${esc(keyLabel(KB('interact')))}</kbd>Ramasser : ${d.n} × ${esc(ITEMS[d.i].n)}`;return}}
 for(const m of MK){if(Math.hypot(m.x-P.x,m.z-P.z)<2.2&&Math.abs((m.g.position.y||0)-(P.house?0:.25))<1){NEAR={k:'mk',m};PROMPT=`<kbd>${esc(keyLabel(KB('interact')))}</kbd>`+esc(m.l);break}}
 if(!NEAR&&MISSION&&Math.hypot(MISSION.x-P.x,MISSION.z-P.z)<2.5){NEAR={k:'deliv'};PROMPT=`<kbd>${esc(keyLabel(KB('interact')))}</kbd>Livrer le colis`}
 if(JOBT&&!ACT){const st=JOBT.steps[JOBT.i];if(!!st.out===!P.house&&Math.hypot(st.x-P.x,st.z-P.z)<2.2){NEAR={k:'job'};PROMPT=`<kbd>${esc(keyLabel(KB('interact')))}</kbd>`+esc(st.l)}}
 if(!NEAR&&!P.house&&!S.veh){if(nearTree()){NEAR={k:'farm',f:'wood'};PROMPT=`<kbd>${esc(keyLabel(KB('interact')))}</kbd>Couper du bois`}else if(nearRock()){NEAR={k:'farm',f:'mine'};PROMPT=`<kbd>${esc(keyLabel(KB('interact')))}</kbd>Miner la roche`}}
 if(!NEAR&&inField(P.x,P.z)){NEAR={k:'field'};PROMPT=`<kbd>${esc(keyLabel(KB('interact')))}</kbd>Récolter des feuilles de coca`}
 if(!NEAR){const v=nearVeh(3.8);if(v){if(v.kind==='own'){NEAR={k:'trunk',v};PROMPT=`<kbd>${esc(keyLabel(KB('veh')))}</kbd>Monter &nbsp; <kbd>${esc(keyLabel(KB('interact')))}</kbd>Coffre`}else PROMPT=`<kbd>${esc(keyLabel(KB('veh')))}</kbd>`+(v.kind==='stolen'?'Monter dans le véhicule':v.kind==='parked'?(v.m.svc?'Crocheter la voiture de police':'Crocheter la serrure'):v.kind==='police'?'Voler la voiture de police':'Voler le véhicule')}}
 const pcar=nearPeerCar(4);if(pcar&&!PROMPT)PROMPT=`<kbd>${esc(keyLabel(KB('veh')))}</kbd>Monter en passager (${esc(pcar.name)})`;
 const pe=nearPeer(3.2);if(pe)PROMPT+=(PROMPT?'&nbsp;&nbsp;&nbsp;':'')+`<kbd>${esc(keyLabel(KB('player')))}</kbd>`+esc(pe.name)}
function doE(){if(!NEAR)return;if(NEAR.k==='pick')return pickDrop(NEAR.d);if(NEAR.k==='job')return doJobStep();if(NEAR.k==='farm')return startFarm(NEAR.f);if(NEAR.k==='deliv')return deliver();if(NEAR.k==='field')return harvest();if(NEAR.k==='trunk')return openInv(trunkOf(NEAR.v),'Coffre · '+NEAR.v.m.n);const m=NEAR.m;
 if(m.fake===1){notify('Les machines sont en panne. Le gérant fait signe de passer par derrière.');return}if(m.fake===2){notify('« Propriété privée, défense d’entrer. » Les plants s’étendent derrière le panneau.');return}
 const f={fish:()=>startFarm('fish'),fishsell:()=>sellModal('fishsell'),sawmill:()=>sellModal('sawmill'),foundry:()=>sellModal('foundry'),dump:()=>notify(S.job==='eboueur'?'Videz d’abord les poubelles indiquées par le GPS.':'Déchetterie municipale : réservée aux éboueurs (Pôle Emploi).'),shop:()=>shopModal(m.shopk||'sup'),hard:()=>shopModal('hard'),rob:()=>robStore(m),smash:()=>smashCase(m),atm:atmModal,vault:()=>robBank(m),conc:dealerModal,duty:dutyToggle,heal:healModal,job:jobModal,cloth:()=>openCreator(true),
  house:()=>houseModal(m.h),enter:()=>enterRoom(m.room),armshop:()=>shopModal('arm'),cont:()=>openContainer(m),stash:()=>openInv(stashOf(m.h),'Coffre · '+m.h.n),wardrobe:()=>openCreator('free'),exit:exitHouse,laund:launderModal,dealer:dealerSellModal}[m.t];if(f)f()}
function doF(){if(jail>0||coma>0)return;if(P.ride){const o=PEERS.get(P.ride.peer);P.ride=null;P.mesh.visible=true;if(o){P.x=o.x+Math.cos(o.r)*2.2;P.z=o.z-Math.sin(o.r)*2.2}collide(P,.4);P.y=slabY(P.x,P.z);return}if(S.veh)return exitVeh();
 const pc=nearPeerCar(4),v0=nearVeh(3.8);if(pc&&(!v0||Math.hypot(pc.x-P.x,pc.z-P.z)<Math.hypot(v0.x-P.x,v0.z-P.z))){const s=seatTaken(pc);if(!s){notify('Plus de place dans ce véhicule.','bad');return}P.ride={peer:pc.peer,seat:s};AIM=false;P.mesh.visible=!!(pc.carM&&pc.carM.moto);notify('Passager · '+pc.name+' conduit. '+keyLabel(KB('veh'))+' pour descendre.');return}
 const v=v0;if(!v)return;
 if(v.kind==='wreck'){notify('Ce véhicule est une épave.');return}
 if(v.kind==='own'||v.kind==='stolen')return enterVeh(v);
 if(v.kind==='traffic'){addWanted(1,'Vol de véhicule signalé !');return enterVeh(v)}
 if(v.kind==='police'){addWanted(2,'Vol d’un véhicule de police !');return enterVeh(v)}
 if(v.kind==='parked'){if(!has('crochet')){notify('Il vous faut un kit de crochetage (quincaillerie).','bad');return}
  ACT={t:0,dur:4,label:'Crochetage de la serrure…',cond:()=>!S.veh&&Math.hypot(v.x-P.x,v.z-P.z)<4.5,done:()=>{if(Math.random()<.3){cRemove(S.inv,'crochet',1);notify('Votre kit de crochetage s’est cassé.')}v.kind='stolen';addWanted(v.m.svc?3:1,'L’alarme du véhicule retentit !');enterVeh(v)}}}}
function doG(){const o=nearPeer(3.5);if(!o){notify('Aucun joueur à proximité.');return}
 modal(o.name,`<div class="row"><div class="g"><b>Donner de l’argent liquide</b><small>Vous avez ${fmt(S.cash)}</small><input id="gamt" type="number" min="1" step="1" inputmode="numeric" placeholder="Montant"></div><button class="btn go" data-act="give" data-v="${esc(o.peer)}">Donner</button></div><p class="note">Pour donner un objet, ouvrez l’inventaire et glissez-le sur « Donner ».</p>`+
 (duty?`<div class="row"><div class="g"><b>Passer les menottes</b><small>${o.w?'Recherché : '+'★'.repeat(o.w):o.hu?'Mains levées':'Ni recherché ni mains levées'}</small></div><button class="btn" data-act="cuff" data-v="${esc(o.peer)}" ${o.w?'':'disabled'}>Menotter</button></div>`:''))}
function robStore(m){if(duty){notify('Vous êtes en service.','bad');return}if(!P.weapon){notify('Il vous faut une arme en main pour braquer (équipez-la depuis l’inventaire ou les touches 1 à 5).','bad');return}const rm=m.room;const k=m.p.id,c=S.cool[k]||0;if(c>Date.now()){notify(`La caisse est vide. Revenez dans ${Math.ceil((c-Date.now())/60000)} min.`);return}
 setWanted(2,'Alarme silencieuse déclenchée !');if(rm)rm.scared=1;ACT={t:0,dur:28,label:'Braquage de la caisse : tenez le vendeur en joue',cond:()=>!S.veh&&jail<=0&&coma<=0&&Math.hypot(m.x-P.x,m.z-P.z)<4.5,fail:'Braquage avorté.',done:()=>{if(rm)rm.scared=0;const g=ri(700,1600);cAdd(S.inv,'sale',g);S.cool[k]=Date.now()+5*60e3;notify(`Butin : ${fmt(g)} d’argent sale !`,'ok');save()}}}
function smashCase(m){if(duty){notify('Vous êtes en service.','bad');return}if(!P.weapon){notify('Il vous faut une arme en main pour casser la vitrine.','bad');return}
 const r=m.room,c=r.cases[m.ci],k='vit'+c.i;if((S.cool[k]||0)>Date.now()){notify('Cette vitrine est déjà vide.');return}
 if(wanted<3)setWanted(3,'Alarme de la bijouterie ! La police arrive.');const hx=P.x,hz=P.z;
 ACT={t:0,dur:3.5,pose:'chop',label:'Vous cassez la vitrine…',cond:()=>!S.veh&&jail<=0&&coma<=0&&Math.hypot(P.x-hx,P.z-hz)<.5,fail:'Vous avez lâché la vitrine.',
  done:()=>{const u=Math.random(),[id,n]=u<.12?['diamant',1]:u<.45?['montre',ri(1,2)]:['bijoux',ri(2,4)],a=cAdd(S.inv,id,n);if(!a){notify('Vos poches sont pleines.','bad');return}S.cool[k]=Date.now()+12*60e3;jewelSync(r);notify(`+ ${a} × ${ITEMS[id].n}. Revendez au revendeur des docks.`,'ok');save()}}}
function robBank(m){if(duty){notify('Vous êtes en service.','bad');return}const c=S.cool.bank||0;if(c>Date.now()){notify(`Le coffre a été vidé. Réouverture dans ${Math.ceil((c-Date.now())/60000)} min.`);return}
 if(!P.weapon){notify('Il vous faut une arme en main pour braquer la banque.','bad');return}
 if(!has('perceuse')){notify('Il vous faut une perceuse thermique (quincaillerie).','bad');return}
 HACK={seq:Array.from({length:6},()=>pickA(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])),i:0,t:9,ok:()=>{cRemove(S.inv,'perceuse',1);setWanted(4,'Alarme de la banque !');ACT={t:0,dur:50,label:'Perçage du coffre : tenez la position',cond:()=>!S.veh&&jail<=0&&coma<=0&&Math.hypot(m.x-P.x,m.z-P.z)<5,fail:'Perçage interrompu.',done:()=>{const g=ri(15000,32000);cAdd(S.inv,'sale',g);S.cool.bank=Date.now()+15*60e3;notify(`Coffre ouvert : ${fmt(g)} d’argent sale !`,'ok');save()}}}}}
function hackKey(c){if(!HACK)return;if(c===HACK.seq[HACK.i]){HACK.i++;if(HACK.i>=HACK.seq.length){const f=HACK.ok;HACK=null;f()}}else hackFail()}
function hackFail(){HACK=null;setWanted(2,'Piratage échoué, le système se verrouille.')}
function dutyToggle(){if(S.job!=='police'){notify('Réservé aux agents de police. Postulez au Pôle Emploi.','bad');return}if(CFG&&!ISOWNER&&!can('police')){notify('Vous n’êtes pas habilité. Demandez le rôle Policier à un admin.','bad');return}if(wanted>0){notify('Impossible : vous êtes recherché.','bad');return}setDuty(!duty)}
function startMission(){if(S.job!=='livreur')return;for(let k=0;k<50;k++){const i=ri(1,N-1),j=ri(0,N-1);if(SPEC[i+','+j])continue;const x=(RC(i)+RC(i+1))/2+rand(-18,18),z=RC(j+1)-W/2-2;if(Math.hypot(x-P.x,z-P.z)<120)continue;MISSION={x,z,pay:ri(280,480)};WP={x,z,l:'Livraison'};delivMk.position.set(x,.25,z);delivMk.visible=true;notify('Nouvelle livraison : suivez le point GPS.');return}}
function deliver(){S.cash+=MISSION.pay;notify(`Colis livré : +${fmt(MISSION.pay)}`,'ok');MISSION=null;WP=null;delivMk.visible=false;save();setTimeout(startMission,2500)}
function sendMsg(ch,txt){txt=str(txt,160);if(!txt||!S)return;const m=txt.match(/^\/(ooc|me|do)\s+(.+)/i);if(m){ch=m[1].toLowerCase()==='ooc'?'o':m[1].toLowerCase();txt=m[2]}
 const nm=S.mask&&ch!=='o'?'Individu masqué':myName();S.out={id:uid(),ch,txt,n:nm};addChat(nm,txt,ch);if(ch!=='o')bubble(P,ch==='me'?'* '+txt:txt)}
/* ---------- Actions des menus ---------- */
const ACTS={
 close:()=>{closeModal();setTimeout(relock,0)},help:()=>{$('pause').hidden=true;helpModal()},resume:()=>{togglePause();setTimeout(relock,0)},settings:()=>{$('pause').hidden=true;settingsModal()},admin:()=>{$('pause').hidden=true;adminModal()},quit:()=>{$('pause').hidden=true;save();if(S&&S.veh)exitVeh();P.house=null;duty=false;splash()},
 invclose:()=>{closeInv();setTimeout(relock,0)},rejoin:()=>{KICKED=false;$('over').hidden=true;splash()},
 buy:v=>{const it=ITEMS[v];if(!it||(it.uniq&&has(v)))return;const q=it.pack||1;if(it.w&&cWeight(S.inv)+it.w*q>cMaxW(S.inv)){notify('Vos poches sont pleines.','bad');return}if(!pay(it.p,it.n))return;cAdd(S.inv,v,q);notify('Acheté : '+it.n,'ok');if(v==='radio')S.radio.on=1;shopModal(curShop);save()},
 dep:()=>{const a=int($('amt').value,0,S.cash,0);if(!a)return;S.cash-=a;S.bank+=a;tx('Dépôt',a);atmModal();save()},
 wd:()=>{const a=int($('amt').value,0,S.bank,0);if(!a)return;S.bank-=a;S.cash+=a;tx('Retrait',-a);atmModal();save()},
 depall:()=>{const a=S.cash;if(!a)return;S.cash=0;S.bank+=a;tx('Dépôt',a);atmModal();save()},
 selcar:v=>{curCar=v;dealerModal()},selcol:v=>{curCol=int(v,0,15,0);dealerModal()},
 buycar:()=>{const m=carById(curCar);if(!pay(m.p,'Achat '+m.n))return;const c={m:m.id,c:curCol,pl:plate()};S.cars.push(c);spawnOwn(S.cars.length-1,PLACE.conc.spawn);closeModal();notify(`Félicitations ! Votre ${m.n} (${c.pl}) vous attend devant la concession.`,'ok');save()},
 setjob:v=>{if(!JOBS[v])return;if(duty&&v!=='police')setDuty(false);S.job=v;MISSION=null;JOBT=null;delivMk.visible=false;if(v==='eboueur')setTimeout(newJobTask,300);if(v==='burger')WP={x:PLACE.burger.cx,z:PLACE.burger.z0+36,l:'Burger du Port'};if(v==='bar')WP={x:PLACE.bar.cx,z:PLACE.bar.z0+36,l:'Bar Le Comptoir'};notify('Nouvel emploi : '+JOBS[v].n,'ok');if(v==='livreur')startMission();if(v==='police')WP={x:PLACE.pol.cx,z:PLACE.pol.z0+36,l:'Commissariat'};jobModal();save();writePlayer(true)},
 heal:()=>{if(!pay(150,'Hôpital'))return;S.hp=100;notify('Vous êtes soigné.','ok');healModal()},
 hbuy:v=>{const h=HOUSES.find(x=>x.id===v);if(h)buyHouse(h)},hin:v=>{const h=HOUSES.find(x=>x.id===v);if(h)enterHouse(h)},ring:()=>{notify('Ding dong… Personne ne répond.');closeModal()},
 launder,sell:sellCoca,
 sellall:v=>{const d=SELLS[v];if(!d)return;let tot=0;for(const id in d.it){const n=cRemove(S.inv,id,1e9);tot+=n*d.it[id]}if(!tot)return;S.cash+=tot;notify(`Vendu : +${fmt(tot)}`,'ok');closeModal();save()},
 give:v=>{const a=int($('gamt').value,0,S.cash,0);if(!a)return;S.cash-=a;S.gOut={p:v,id:uid(),amt:a};notify(`Vous donnez ${fmt(a)}.`);closeModal();save()},
 cuff:v=>{const o=PEERS.get(v);if(!o||!o.w)return;S.cfOut={p:v,id:uid()};S.bank+=400;tx('Prime d’arrestation',400);notify(`Vous menottez ${o.name}. Prime : ${fmt(400)}.`,'ok');closeModal()},
 papp:v=>{phoneApp=v;renderPhone()},
 wp:v=>{const p=PLACE[v];if(!p)return;WP={x:p.cx,z:p.z0+36,l:p.n};notify('Point GPS : '+p.n);renderPhone()},wph:v=>{const h=HOUSES.find(x=>x.id===v);if(h){WP={x:h.x,z:h.z,l:h.n};notify('Point GPS : '+h.n)}},wpclear:()=>{WP=null;renderPhone()},
 spawn:v=>{if(S.veh||P.house){notify('Sortez d’abord.');return}if(wanted>0){notify('Impossible pendant une poursuite.','bad');return}spawnOwn(int(v,0,99,0));notify('Votre véhicule est garé au bord de la route la plus proche.','ok')},
 twpost:()=>{const t=str($('twin').value,140);if(!t)return;S.twOut={id:uid(),txt:t,n:myName()};TW.unshift({n:myName(),t});renderPhone()},
 radiot:()=>{const f=$('freq');if(f)S.radio.f=int(f.value,1,999,1);S.radio.on=S.radio.on?0:1;notify(S.radio.on?'Radio allumée · fréquence '+S.radio.f:'Radio éteinte.');if(!$('phone').hidden)renderPhone();save()},
 settab:v=>{SETTAB=v;BINDING=null;settingsModal()},bind:v=>{BINDING=v;settingsModal()},bindreset:()=>{for(const[a,,d]of ACTIONS)SET.keys[a]=d;saveSet();settingsModal()},
 crtab:v=>{CR.tab=v;renderCreator()},crdone:()=>creatorDone(),crcancel:()=>{$('creator').hidden=true;CR=null;rebuildPlayer(S.a,duty);mode='game';$('hud').hidden=false},
 start:()=>{audioInit();voiceInit();if(S&&!(MYUID&&isBanned(MYUID)))enterGame();else if(S)notify('Vous êtes banni de ce serveur.','bad');else openCreator(false)},newchar:()=>{audioInit();voiceInit();S=null;openCreator(false)},
 admtab:v=>{ADMTAB=v;adminModal()},
 adm:v=>{const[a,peer]=v.split('|'),o=PEERS.get(peer);if(!o)return;
  if(a==='goto'){if(!can('tp'))return;if(S.veh)exitVeh();P.house=null;P.x=o.x+1.5;P.z=o.z;notify('Téléporté vers '+o.name);return}
  if(a==='bring'&&can('tp'))adminSend(peer,'bring',{x:+P.x.toFixed(1),z:+P.z.toFixed(1)});
  if(a==='heal'&&can('heal'))adminSend(peer,'heal',1);if(a==='clr'&&can('heal'))adminSend(peer,'clr',1);
  if(a==='freeze'&&can('freeze'))adminSend(peer,'freeze',1);if(a==='unfreeze'&&can('freeze'))adminSend(peer,'freeze',0);if(a==='jail'&&can('freeze'))adminSend(peer,'jail',60);
  if(a==='money'&&can('money'))adminSend(peer,'money',int($('admamt').value,-1e7,1e7,0));
  if(a==='job'&&can('jobs'))adminSend(peer,'job',$('admjob').value);
  if(a==='kick'&&can('kick'))adminSend(peer,'kick','');
  notify('Commande envoyée à '+o.name+'.','ok')},
 ban:v=>{const[id,n]=v.split('|');if(NETMODE==='p2p'){if(id&&ISOWNER)signGrant({t:'ban',uid:id,on:1,n:str(n,40)}).then(()=>notify(n+' est banni.','ok'));const o=[...PEERS.values()].find(x=>x.by===id);if(o)adminSend(o.peer,'kick','banni');return}if(!DB||!(CANEDIT||ISOWNER)||!id)return;DB.doc('admin/config').update({banned:{[id]:{n:str(n,40),t:Date.now()}}}).then(()=>notify(n+' est banni.','ok')).catch(()=>notify('Impossible d’enregistrer le bannissement.','bad'));const o=[...PEERS.values()].find(x=>x.by===id);if(o)adminSend(o.peer,'kick','banni')},
 unban:v=>{const[id,n]=v.split('|');if(NETMODE==='p2p'){if(id&&ISOWNER)signGrant({t:'ban',uid:id,on:0,n:str(n,40)}).then(()=>notify(n+' est débanni.','ok'));return}if(!DB||!id)return;DB.doc('admin/config').update({banned:{[id]:null}}).then(()=>notify(n+' est débanni.','ok')).catch(()=>notify('Impossible d’enregistrer.','bad'))},
 saverole:v=>{if(NETMODE!=='p2p'&&(!DB||!(CANEDIT||ISOWNER)))return;if(NETMODE==='p2p'&&!ISOWNER)return;const row=document.querySelector(`[data-rid="${CSS.escape(v)}"]`);if(!row)return;const role=(row.querySelector('select[data-role]')||{}).value||'joueur',perms=[...row.querySelectorAll('input[data-perm]:checked:not(:disabled)')].map(i=>i.dataset.perm),nm=(PLAYERS[v]&&PLAYERS[v].n)||'';
  (NETMODE==='p2p'?signGrant({t:'role',uid:v,role:ROLES[role]?role:'joueur',perms,n:nm}):DB.doc('admin/config').update({roles:{[v]:{role:ROLES[role]?role:'joueur',perms,name:nm}}})).then(()=>notify('Rôle enregistré.','ok')).catch(()=>notify('Impossible d’enregistrer le rôle.','bad'))},
 admself:v=>{if(v==='noclip'&&can('tp')){NOCLIP=!NOCLIP;notify(NOCLIP?'Noclip activé (Espace monte, Maj descend).':'Noclip désactivé.')}
  if(v==='tpwp'&&can('tp')){if(!WP){notify('Placez un point GPS sur la carte.');return}if(S.veh){S.veh.x=WP.x;S.veh.z=WP.z}P.house=null;P.x=WP.x;P.z=WP.z;notify('Téléporté.')}
  if(v==='heal'&&can('heal')){S.hp=100;S.faim=100;S.soif=100;coma=0}if(v==='clr'&&can('heal'))wanted=0;
  if(v==='money'&&can('money')){const m=int($('admself').value,0,1e7,0);S.cash+=m;notify('+'+fmt(m))}
  if(v==='car'&&can('cars')){if(P.house)return;const m=carById($('admcar').value),p=curb(P.x,P.z),V=mkVeh(m.id,ri(0,15),p.x,p.z,p.r,'stolen','ADMIN');notify(m.n+' apparu au bord de la route.')}
  if(v==='ann'&&can('announce')){const t=str($('admann').value,200);if(t&&adminSend('*','ann',t)){announce(t,myName());$('admann').value=''}}
  adminModal();save()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-cr]');if(!b||b.disabled)return;
 if(b.dataset.cr){CR.a[b.dataset.cr]=int(b.dataset.v,0,99,0);if(b.dataset.cr==='sex'){if(CR.a.sex===1&&CR.a.hs===1)CR.a.hs=4;if(CR.a.sex===1)CR.a.beard=0}rebuildPlayer(CR.a,false);renderCreator();return}
 const f=ACTS[b.dataset.act];if(f)f(b.dataset.v,b)});
/* ---------- Entrées ---------- */
const chatOpen=()=>!$('chatf').hidden;
function openChat(){unlock();$('chatf').hidden=false;$('chat').classList.add('open');for(const k in keys)keys[k]=false;setTimeout(()=>$('chatin').focus(),0)}
function closeChat(){setTimeout(relock,0);$('chatf').hidden=true;$('chat').classList.remove('open');$('chatin').value='';$('chatin').blur()}
$('chatf').addEventListener('submit',e=>{e.preventDefault();sendMsg('l',$('chatin').value);closeChat()});
const overlayOpen=()=>MODAL||!$('invui').hidden||!$('bigmap').hidden||!$('pause').hidden;
function closeTop(){setTimeout(relock,0);if(!$('invui').hidden)return closeInv();if(MODAL)return closeModal();if(!$('bigmap').hidden)return toggleMap();if(!$('phone').hidden){$('phone').hidden=true;return}if(!$('pause').hidden)return togglePause();if(mode==='game')togglePause()}
addEventListener('keydown',e=>{
 if(BINDING){e.preventDefault();if(e.code!=='Escape'){const prev=SET.keys[BINDING];for(const a in SET.keys)if(SET.keys[a]===e.code&&a!==BINDING)SET.keys[a]=prev;SET.keys[BINDING]=e.code;saveSet()}BINDING=null;settingsModal();return}
 const tg=document.activeElement&&document.activeElement.tagName;
 if(tg==='INPUT'||tg==='SELECT'||tg==='TEXTAREA'){if(e.key==='Escape'){if(chatOpen())closeChat();else document.activeElement.blur()}return}
 if(HACK&&e.code.startsWith('Arrow')){e.preventDefault();if(!e.repeat)hackKey(e.code);return}
 if(e.code===KB('unlock')){e.preventDefault();if(mode==='game'){if(LOCKED)unlock();else relock()}return}
 if(e.key==='Escape'){e.preventDefault();if(performance.now()-lastLockLoss<400)return;closeTop();return}
 if(mode!=='game')return;
 if(e.code===KB('inv')&&!MODAL&&$('pause').hidden){e.preventDefault();if($('invui').hidden){if(!coma&&!jail)openInv(null)}else{closeInv();relock()}return}
 if(overlayOpen()){if(e.code===KB('map')&&!$('bigmap').hidden)toggleMap();return}
 if(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='Tab'||e.code==='F9')e.preventDefault();
 keys[e.code]=true;if(e.repeat)return;
 const c=e.code,is=a=>c===KB(a);
 if(/^Digit[1-5]$/.test(c)&&!S.veh&&!P.ride){const k=+c[5]-1,s=S.inv.slots[k];hotbar();if(s)useItem(s.i);return}
 if(is('ptt'))return pttDown('p');if(is('radio'))return pttDown('r');
 if(is('interact'))doE();else if(is('veh'))doF();else if(is('chat')){e.preventDefault();openChat()}else if(is('phone'))togglePhone();else if(is('map'))toggleMap();else if(is('help'))helpModal();else if(is('player'))doG();
 else if(is('hands')){if(!S.veh&&!P.ride){P.hands=!P.hands;AIM=false}}else if(is('holster'))equip(null);else if(is('range')){VRANGE=(VRANGE+1)%3;notify('Portée de la voix : '+VR[VRANGE][1]+' ('+VR[VRANGE][0]+' m)')}else if(is('admin')){if(isStaff())adminModal();else notify('Accès réservé au staff.','bad')}});
addEventListener('keyup',e=>{if(e.code===KB('unlock'))e.preventDefault();keys[e.code]=false;if(e.code===KB('ptt')||e.code===KB('radio'))pttUp()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;pttUp()});
let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.focus()});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};if(mode==='create'){P.r+=dx*.012;return}CY-=dx*.006*SET.sens;CP=clamp(CP+dy*.004*SET.sens,.05,1.3);lastDrag=performance.now()});
const endDrag=()=>{drag=null};cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
cv.addEventListener('wheel',e=>{e.preventDefault();CD=clamp(CD+e.deltaY*.008,2.2,18)},{passive:false});
/* ---------- Simulation ---------- */
const k=c=>keys[SET.keys[c]]?1:0;
function control(dt){
 if(P.ride)return rideFrame();
 if(S.veh){const V=S.veh,m=V.m,thr=k('fwd')||keys.ArrowUp||JOY.y<-.3,br=k('back')||keys.ArrowDown||JOY.y>.3,st=clamp(((k('left')||keys.ArrowLeft)?1:0)-((k('right')||keys.ArrowRight)?1:0)-JOY.x,-1,1),hb=k('jump');
  if(thr)V.v+=m.acc*dt*(V.v<0?2.5:1);if(br){if(V.v>.5)V.v-=m.acc*2*dt;else V.v-=m.acc*.6*dt}if(!thr&&!br)V.v*=1-.5*dt;if(hb)V.v*=1-2.5*dt;
  V.v=clamp(V.v,-m.vmax*.3,m.vmax);const sf=clamp(Math.abs(V.v)/6,0,1)*Math.sign(V.v);V.steer=lerp(V.steer||0,st*.5,Math.min(1,dt*8));
  V.r+=st*m.turn*dt*sf/(1+Math.abs(V.v)*.012)*(hb?1.6:1);V.x+=Math.sin(V.r)*V.v*dt;V.z+=Math.cos(V.r)*V.v*dt;
  if(collide(V,m.moto?.9:1.8)){const imp=Math.abs(V.v);if(imp>20){S.hp-=(imp-20)*1.3;notify('Choc violent !','bad')}V.v*=-.25}
  for(const o of VEH){if(o===V)continue;const dx=V.x-o.x,dz=V.z-o.z,d=Math.hypot(dx,dz);if(d<3.4&&d>.01){const p=(3.4-d)/2;V.x+=dx/d*p;V.z+=dz/d*p;o.x-=dx/d*p;o.z-=dz/d*p;if(Math.abs(V.v)>6)o.v+=V.v*.3;V.v*=.55;if(o.ag)o.ag.blk=2}}
  if(Math.abs(V.v)>5)for(const p of PEDS){if(p.down)continue;if(Math.hypot(p.x-V.x,p.z-V.z)<1.9){p.down=15;addWanted(wanted?0:1,'Délit de fuite !')}}
  P.x=V.x;P.z=V.z;P.spd=0;return}
 const f=[Math.sin(CY),Math.cos(CY)],rt=[-Math.cos(CY),Math.sin(CY)],fw=(k('fwd')||keys.ArrowUp?1:0)-(k('back')||keys.ArrowDown?1:0),sd=(k('right')||keys.ArrowRight?1:0)-(k('left')||keys.ArrowLeft?1:0)+JOY.x;
 let mx=f[0]*(fw-JOY.y)+rt[0]*sd,mz=f[1]*(fw-JOY.y)+rt[1]*sd;const l=Math.hypot(mx,mz),sp=NOCLIP?(k('sprint')?60:22):P.hands?1.4:AIM?2.2:k('sprint')||JOY.run?6.8:3.2;
 if(l>.01){mx/=l;mz/=l;P.x+=mx*sp*dt;P.z+=mz*sp*dt;if(!AIM)P.r=angLerp(P.r,Math.atan2(mx,mz),Math.min(1,dt*12));P.spd=NOCLIP?0:sp}else P.spd=0;if(AIM)P.r=angLerp(P.r,CY,Math.min(1,dt*20));
 if(NOCLIP){if(keys.Space)P.y+=12*dt;if(keys.ShiftLeft&&!l)P.y=Math.max(0,P.y-12*dt);return}
 collide(P,.4);if(!P.house)for(const V of VEH){const dx=P.x-V.x,dz=P.z-V.z,d=Math.hypot(dx,dz),r=V.m.moto?1.1:2.1;if(d<r&&d>.01){P.x=V.x+dx/d*r;P.z=V.z+dz/d*r}}
 const g=P.house?0:slabY(P.x,P.z);if(k('jump')&&P.y<=g+.01&&!P.hands)P.vy=5;P.vy-=14*dt;P.y+=P.vy*dt;if(P.y<g){P.y=g;P.vy=0}}
function agents(dt,t){
 for(const V of VEH){if(S&&V===S.veh)continue;
  if(V.kind==='traffic'){const a=V.ag;let sp=V.cs;if(a.blk>0){a.blk-=dt;sp=0}else if(redAhead(V))sp=0;else if(blocked(V)){a.wait=(a.wait||0)+dt;sp=a.wait>4?V.cs*.5:0;if(a.wait>6)a.wait=0}else a.wait=0;agentMove(V,dt,sp,null)}
  else if(V.kind==='police')policeStep(V,dt);
  else{V.v*=1-2*dt;if(Math.abs(V.v)>.1){V.x+=Math.sin(V.r)*V.v*dt;V.z+=Math.cos(V.r)*V.v*dt;collide(V,1.8)}}}
 for(const V of VEH){const far=Math.hypot(V.x-cam.position.x,V.z-cam.position.z)>260;V.mesh.visible=!far;if(far)continue;V.mesh.position.set(V.x,slabY(V.x,V.z),V.z);V.mesh.rotation.y=V.r;const u=V.mesh.userData;for(const w of u.wheels)w.rotation.x+=V.v*dt/(V.m.b?V.m.b.wr:.34);
  const st=V===(S&&S.veh)?(V.steer||0):0;for(const s of u.steer)s.rotation.y=st;
  if(u.bar.length){const on=Math.floor(t/180)%2;u.bar[0].material.emissiveIntensity=on?2.2:.1;u.bar[1].material.emissiveIntensity=on?.1:2.2}}
 if(S&&mode==='game'){let n=0;for(const V of VEH)if(V.kind==='traffic')n++;if(n<16)spawnTraffic(true);for(const V of VEH.slice())if(V.kind==='traffic'&&Math.random()<.002&&Math.hypot(V.x-P.x,V.z-P.z)>260)rmVeh(V)}}
function policeStep(V,dt){if(!S)return;const tg=tgPos(),dx=tg.x-V.x,dz=tg.z-V.z,d=Math.hypot(dx,dz);
 if(wanted>0&&!duty&&mode==='game'&&jail<=0&&!(P.house&&!P.house.kind)){V.leave=0;if(!V.direct&&d<50)V.direct=1;
  if(V.direct){if(d>90){V.direct=0;snapAgent(V)}else{let sp=d<7?Math.min(3,Math.abs(tg.v||0)+1):30,des=Math.atan2(dx,dz);if(V.back>0){V.back-=dt;sp=-7;des+=Math.PI*.4}
   V.r=angLerp(V.r,des,Math.min(1,dt*2.2));V.v=lerp(V.v,sp,Math.min(1,dt*1.6));V.x+=Math.sin(V.r)*V.v*dt;V.z+=Math.cos(V.r)*V.v*dt;
   if(collide(V,1.8)){V.stuck=(V.stuck||0)+dt;V.v*=.7}else V.stuck=Math.max(0,(V.stuck||0)-dt*.5);if(V.stuck>1.2){V.back=1;V.stuck=0}return}}
  if(!V.ag)snapAgent(V);agentMove(V,dt,28,tg)}
 else{V.leave=(V.leave||0)+dt;if(V.direct){V.direct=0;snapAgent(V)}if(!V.ag)snapAgent(V);agentMove(V,dt,12,null);if(V.leave>25||d>240)rmVeh(V)}}
function peds(dt){for(const p of PEDS){if(p.idle){if(p.down>0){p.down-=dt;p.mesh.rotation.x=p.down>0?-Math.PI/2:0;continue}p.ph+=dt;const u=p.mesh.userData;if(u.arms){u.arms[1].sh.rotation.x=-.3+Math.sin(p.ph*1.7+p.x)*.25;u.arms[1].el.rotation.x=-.6}continue}if(p.down>0){p.down-=dt;if(p.down<=0){p.t=rand(0,200);p.mesh.rotation.x=0}else{p.mesh.rotation.x=-Math.PI/2;p.mesh.position.y=.35;continue}}
 p.t+=p.dir*p.spd*dt;const[x,z,e]=pedPos(p);p.x=x;p.z=z;p.mesh.position.set(x,.25,z);p.mesh.rotation.y=Math.atan2(F[e][0]*p.dir,F[e][1]*p.dir);
 const far=Math.hypot(x-cam.position.x,z-cam.position.z)>160;p.mesh.visible=!far;if(!far){p.ph+=dt*p.spd*4.2;pose(p.mesh,p.ph,.75)}}}
function needs(dt){S.faim=Math.max(0,S.faim-dt/22);S.soif=Math.max(0,S.soif-dt/16);
 if(S.faim<=0||S.soif<=0){S.hp-=dt*1.2;if(!warned.z){warned.z=1;notify('Vous mourez de '+(S.faim<=0?'faim':'soif')+' ! Mangez ou buvez (inventaire).','bad')}}else{warned.z=0;if(S.faim>60&&S.soif>60)S.hp=Math.min(100,S.hp+dt*.3)}
 for(const n of['faim','soif'])if(S[n]<20&&!warned[n]){warned[n]=1;notify(n==='faim'?'Vous avez faim.':'Vous avez soif.')}else if(S[n]>30)warned[n]=0;
 if(S.hp<=0&&coma<=0){S.hp=0;goComa()}
 payT+=dt;if(payT>=180){payT=0;const j=JOBS[S.job],s=S.job==='police'&&!duty?0:j.sal;if(s){S.bank+=s;tx('Salaire · '+j.n,s);notify(`Paie reçue : ${fmt(s)} sur votre compte.`,'ok');save()}}}
function law(dt){if(duty)wanted=0;const need=[0,1,2,3,5,7][wanted],pol=VEH.filter(v=>v.kind==='police');
 if(wanted>0&&jail<=0&&coma<=0){spawnT-=dt;if(pol.length<need&&spawnT<=0&&!P.house){spawnPolice();spawnT=2.5}
  const tg=tgPos();let near=1e9;for(const v of pol)near=Math.min(near,Math.hypot(v.x-tg.x,v.z-tg.z));if(P.house&&!P.house.kind)near=1e9;policeFire(dt,pol,tg);
  if(near<95)escapeT=0;else{escapeT+=dt;if(escapeT>16){wanted--;escapeT=0;notify(wanted?'Vous semez la police… '+'★'.repeat(wanted):'Vous avez semé la police.','ok')}}
  const slow=S.veh?Math.abs(S.veh.v)<2.5:P.spd<4;if(near<7.5&&slow)arrestT+=dt;else arrestT=Math.max(0,arrestT-dt*.6);if(arrestT>2.6)arrest()}
 else{arrestT=0;escapeT=0}}
function timers(dt){if(ACT){if(!ACT.cond()){notify(ACT.fail||'Action annulée.','bad');ACT=null}else{ACT.t+=dt;if(ACT.t>=ACT.dur){const f=ACT.done;ACT=null;f()}}}
 if(HACK){HACK.t-=dt;if(HACK.t<=0)hackFail()}
 if(jail>0){const j=PLACE.pol.jail;jail-=dt;P.x=j.x;P.z=j.z;if(jail<=0){jail=0;P.z=j.z+5;notify('Vous êtes libéré. Tenez-vous à carreau.','ok')}}
 if(coma>0){coma-=dt;if(coma<=0){coma=0;respawnHosp()}}
 if(P.autoH&&!ACT){if(S.veh||Math.hypot(P.x-P.autoH.x,P.z-P.autoH.z)>.3)P.autoH=null;else if((P.autoH.t-=dt)<=0)startFarm(P.autoH.k)}
 syncHand();fishFx();groundFrame(dt);
 if(P.animT>0)P.animT-=dt;if(P.cd>0)P.cd-=dt;if(P.swing>0)P.swing-=dt;if(P.weapon&&!has(P.weapon))equip(null);if(S.veh&&AIM)AIM=false;
 if(WP&&!MISSION&&!P.house&&Math.hypot(WP.x-P.x,WP.z-P.z)<12){WP=null;notify('Vous êtes arrivé.')}}
function dayFrame(){const h=(GT/60)%24,day=clamp(Math.sin((h-6)/12*Math.PI)*1.6+.2,0,1);NIGHT=1-day;
 skyC.copy(nightC).lerp(dayC,day);const dusk=Math.max(0,1-Math.abs(day-.35)/.3)*.35;skyC.lerp(duskC,dusk);
 skyU.top.value.set(0x050a18).lerp(new T.Color(0x3f7fd6),day);skyU.hor.value.set(0x16223a).lerp(new T.Color(0xc4dcef),day).lerp(duskC,dusk*1.6);scene.fog.color.copy(skyU.hor.value);
 const sa=(h-6)/12*Math.PI;skyU.sun.value.set(Math.cos(sa)*.8,Math.sin(sa),.35);skyDome.position.copy(cam.position);for(const c of CLOUDS){c.position.x+=.02;if(c.position.x>1000)c.position.x=-1000;c.material.opacity=.35+day*.65}
 hemi.intensity=.22+.62*day;sun.intensity=.06+.95*day;
 if(Math.abs(NIGHT-lastN)>.02){lastN=NIGHT;for(const m of bmats)m.emissiveIntensity=NIGHT*(m.metalness>.5?.3:.8);bulbM.emissiveIntensity=NIGHT*1.3;winM.emissiveIntensity=NIGHT*.9;HEADM.emissiveIntensity=.2+NIGHT*2.2;TAILM.emissiveIntensity=.25+NIGHT*1.4;for(const m of CARMATS)m.envMapIntensity=.25+day*.85;GLASS.envMapIntensity=.3+day*1;glowFrame(NIGHT)}}
const camT=new T.Vector3();
function camFrame(dt,t){
 if(mode==='splash'||mode==='kicked'){const a=t*.00004;cam.position.set(Math.sin(a)*260,110,Math.cos(a)*260);cam.lookAt(0,10,0);return}
 if(mode==='create'){if(!drag)P.r+=dt*.35;const narrow=innerWidth<760,wide=innerWidth>900,kx=wide?.75:0,px=P.x,pz=P.z+2.9;cam.position.set(px,P.y+(narrow?1.75:1.45),pz);cam.lookAt(P.x-kx,P.y+(narrow?.55:1.05),P.z);return}
 const V=S.veh,tg=V||P,ty=V||P.ride?1.3:P.y+1.5;
 if(TOUCH&&!V&&!AIM&&P.spd>0&&performance.now()-lastDrag>1500)CY=angLerp(CY,P.r,Math.min(1,dt*1.2));
 if(V&&performance.now()-lastDrag>1500&&Math.abs(V.v)>1)CY=angLerp(CY,V.r+(V.v<-1?Math.PI:0),Math.min(1,dt*2.5));
 let dist=V?Math.max(CD,6.5+(V.m.b?V.m.b.l:2)*.6):AIM?1.9:(P.house?Math.min(CD,3.2):CD);const dx=-Math.sin(CY)*Math.cos(CP),dz=-Math.cos(CY)*Math.cos(CP),dy=Math.sin(CP);
 if(!P.house)for(let s=1;s<=10;s++){const q=dist*s/10;if(inside(tg.x+dx*q,tg.z+dz*q,ty+dy*q)){dist=Math.max(1.2,dist*(s-1)/10);break}}
 const sh=AIM&&!V?.55:0,sx=-Math.cos(CY)*sh,sz=Math.sin(CY)*sh,ay=AIM&&!V?.15:0;camT.set(tg.x+dx*dist+sx,Math.max(.4,ty+ay+dy*dist),tg.z+dz*dist+sz);
 if(P.house){const h=P.house,hw=(h.hw||6.6)+.1,hd=(h.hd||4.6)+.1;camT.x=clamp(camT.x,h.ox-hw,h.ox+hw);camT.z=clamp(camT.z,h.oz-hd,h.oz+hd);camT.y=Math.min(camT.y,h.kind?3.3:2.9)}
 cam.position.lerp(camT,Math.min(1,dt*(AIM?16:9)));if(AIM&&!V)cam.lookAt(tg.x+sx+Math.sin(CY)*Math.cos(CP-.25)*10,ty+ay-Math.sin(CP-.25)*10,tg.z+sz+Math.cos(CY)*Math.cos(CP-.25)*10);else cam.lookAt(tg.x,ty,tg.z)}
function charsFrame(dt,t){if(P.mesh){const V=S&&S.veh;
  if(P.ride){const o=PEERS.get(P.ride.peer);if(o&&o.carM&&o.carM.moto){P.mesh.position.set(P.x,slabY(P.x,P.z)+.4,P.z);P.mesh.rotation.set(0,P.r,0);pose(P.mesh,0,0,'seat')}}
  else if(V&&V.m.moto){const s=V.mesh.userData.seat;P.mesh.position.set(V.x+Math.sin(V.r)*s.z,slabY(V.x,V.z)+s.y-.55,V.z+Math.cos(V.r)*s.z);P.mesh.rotation.set(0,V.r,0);pose(P.mesh,0,0,'seat')}
  else{P.mesh.position.set(P.x,P.y,P.z);P.mesh.rotation.y=P.r;if(P.spd>0)P.ph+=dt*P.spd*2.6;const cr=ACT&&ACT.crouch,ap=ACT&&ACT.pose;P.ph+=ap?dt*6:0;pose(P.mesh,P.ph,P.spd>0?(P.spd>5?1:.7):0,ap?ap:P.hands?'hands':P.swing>0?'swing':AIM&&P.weapon&&ITEMS[P.weapon].wep.t==='gun'?'aim':null);
   if(P.animT>0){const a=P.mesh.userData.arms[1];a.sh.rotation.x=-1.9;a.el.rotation.x=-1.6}
   if(coma>0){P.mesh.rotation.x=-Math.PI/2;P.mesh.position.y=P.y+.25}else{P.mesh.rotation.x=0;if(cr)P.mesh.position.y=P.y-.34}}}
 PEERS.forEach(o=>{const kk=Math.min(1,dt*8);o.x=lerp(o.x,o.tx,kk);o.z=lerp(o.z,o.tz,kk);o.r=angLerp(o.r,o.tr,kk);o.root.position.set(o.x,o.hs?0:slabY(o.x,o.z),o.z);
  if(o.ch){const oh=o.tl||o.wp;if(o.wpK!==oh){o.wpK=oh;if(o.wm&&o.wm.parent)o.wm.parent.remove(o.wm);o.wm=null;if(oh){o.wm=weaponMesh(oh);o.ch.userData.arms[1].el.add(o.wm)}}
   const rp=o.rd&&(o.rd.p===ME?(S&&S.veh):PEERS.get(o.rd.p)),rmoto=o.rd&&rp&&((rp.m&&rp.m.moto)||(rp.carM&&rp.carM.moto));
   const moto=o.car&&o.carM&&o.carM.moto;o.ch.visible=(!o.car||moto)&&(!o.rd||rmoto);o.ch.rotation.set(o.coma?-Math.PI/2:0,o.r,0);if(moto){o.ch.position.set(Math.sin(o.r)*-.15,.4,Math.cos(o.r)*-.15);pose(o.ch,0,0,'seat')}else{o.ch.position.set(0,o.coma?.25:0,0);o.ph+=dt*(o.mv===2?16:o.mv?9:0);const oap=o.ap||(o.cr?'crouch':'');if(oap){o.ph+=dt*6;if(oap==='crouch')o.ch.position.y=-.34}pose(o.ch,o.ph,o.mv?(o.mv===2?1:.75):0,oap?oap:o.hu?'hands':o.am?'aim':null);if(rmoto){o.ch.position.y=.4;pose(o.ch,0,0,'seat')}}}
  if(o.car)o.car.rotation.y=o.r;
  const d=Math.hypot(o.x-P.x,o.z-P.z);if(o.tag){o.tag.visible=d<35;o.tag.position.y=o.car?2.6:2.3}if(o.spk){o.spk.visible=d<35&&!!o.tk&&(o.tk==='p'||(radioOk()&&o.tf===S.radio.f));o.spk.position.y=o.car?2.9:2.62}});
 const now=performance.now();for(let i=BUB.length-1;i>=0;i--){const b=BUB[i];if(now>b.until){scene.remove(b.s);BUB.splice(i,1);continue}const e=b.ent;if(e===P){const V=S&&S.veh;b.s.position.set(V?V.x:P.x,(V?1.6:P.y)+2.75,V?V.z:P.z)}else b.s.position.set(e.x,(e.car?.8:0)+2.85,e.z)}
 for(const m of MK){const c=m.g.userData.c;c.position.y=1.4+Math.sin(t*.003)*.15;c.rotation.y+=dt*1.5}
 if(delivMk.visible){const c=delivMk.userData.c;c.position.y=1.4+Math.sin(t*.003)*.15;c.rotation.y+=dt*1.5}
 beam.visible=!!WP&&mode==='game'&&!P.house;if(WP){beam.position.x=WP.x;beam.position.z=WP.z}
 const V=S&&S.veh;if(V&&!V.m.moto&&NIGHT>.3&&mode==='game'){headL.intensity=NIGHT*2.2;headL.position.set(V.x+Math.sin(V.r)*2,1.4,V.z+Math.cos(V.r)*2);headL.target.position.set(V.x+Math.sin(V.r)*22,0,V.z+Math.cos(V.r)*22)}else headL.intensity=0;
 if(P.house){roomL.intensity=1.1;roomL.position.set(P.house.ox,2.7,P.house.oz);if(P.house.clerk)pose(P.house.clerk,0,0,P.house.scared?'hands':null)}else roomL.intensity=0;fxFrame(dt);
 const sp=P.house?{x:P.house.ox,z:P.house.oz}:mode==='game'||mode==='create'?P:{x:0,z:0};sun.target.position.set(sp.x,0,sp.z);sun.position.set(sp.x+70,150,sp.z+50)}
/* ---------- Audio ---------- */
let AC=null,eng,engG,sir,sirG;
function audioInit(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();eng=AC.createOscillator();eng.type='sawtooth';const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=500;engG=AC.createGain();engG.gain.value=0;eng.connect(f);f.connect(engG);engG.connect(AC.destination);eng.start();
 sir=AC.createOscillator();sir.type='triangle';sirG=AC.createGain();sirG.gain.value=0;sir.connect(sirG);sirG.connect(AC.destination);sir.start()}catch(e){AC=null}}
function audioFrame(t){if(!AC)return;const n=AC.currentTime,V=S&&S.veh;engG.gain.setTargetAtTime(V&&mode==='game'?.04:0,n,.1);if(V)eng.frequency.setTargetAtTime((V.m.moto?60:38)+Math.abs(V.v)*4.2,n,.08);
 let d=1e9;const tg=S?tgPos():null;if(tg&&wanted>0)for(const v of VEH)if(v.kind==='police')d=Math.min(d,Math.hypot(v.x-tg.x,v.z-tg.z));
 sirG.gain.setTargetAtTime(d<140&&mode==='game'?.05*(1-d/140):0,n,.15);sir.frequency.setTargetAtTime(Math.floor(t/600)%2?960:740,n,.02)}
/* ---------- Démarrage ---------- */
for(let k=0;k<10;k++){const b=pickA(STREET),side=ri(0,3),t=rand(.2,.8),px=side<2?lerp(b.x0+6,b.x1-6,t):side===2?b.x0+3.4:b.x1-3.4,pz=side>1?lerp(b.z0+6,b.z1-6,t):side===0?b.z0+3.4:b.z1-3.4;
 for(const s of[-1,1]){const m=buildChar(randA()),x=px+(side<2?s*.55:0),z=pz+(side>1?s*.55:0);m.position.set(x,.25,z);m.rotation.y=side<2?(s<0?Math.PI/2:-Math.PI/2):(s<0?0:Math.PI);scene.add(m);pose(m,0,0);PEDS.push({idle:1,mesh:m,x,z,ph:rand(0,6),down:0})}}
function enterGame(first){mode='game';CR=null;KICKED=false;$('creator').hidden=true;$('splash').hidden=true;$('hud').hidden=false;$('over').hidden=true;P.house=null;P.x=num(S.x,SPAWN.x);P.z=num(S.z,SPAWN.z);P.r=num(S.r,0);if(P.x>H+8&&P.x>XMAX||P.x<XMIN){P.x=SPAWN.x;P.z=SPAWN.z}P.y=slabY(P.x,P.z);CY=P.r;rebuildPlayer(S.a,duty);syncHouses();
 addChat('','Bienvenue à Port-Soleil, '+myName()+'. '+keyLabel(KB('help'))+' pour les commandes, Échap pour le menu.','sys');notify(first?'Passez au Pôle Emploi (devant vous) pour trouver un travail.':'Bon retour en ville !');if(first)helpModal();hotbar(4000);save();writePlayer(true);cv.focus()}
for(let i=0;i<16;i++)spawnTraffic(false);
for(let i=0;i<16;i++){const ix=ri(1,N),j=ri(1,N-1),x=RC(ix)-6.3,z=RC(j)+rand(15,60);if(Math.abs(z)>H)continue;mkVeh(pickA(['brio','ventura','granit','brutus','raptor','vortex','cargo']),ri(0,15),x,z,0,'parked')}
{const sp=PLACE.pol.spawn;mkVeh('police',0,sp.x,sp.z+6,Math.PI/2,'parked','POLICE')}
showroom.forEach(([x,z],i)=>{const m=buildCar(carById(['vortex','nova','granit'][i]),[7,13,1][i],'SHOWROOM');m.position.set(x,.25,z);scene.add(m);showroom[i]=m});
let saved=load();
function splash(){mode='splash';S=saved=load()||saved;$('splash').hidden=false;$('hud').hidden=true;$('creator').hidden=true;
 if(saved){$('spt').textContent=`Bon retour, ${saved.id.prenom} ${saved.id.nom}. La ville vous attend.`;$('spb').innerHTML='<button class="btn go" data-act="start">Rejoindre Port-Soleil</button><button class="btn" data-act="newchar">Nouveau personnage</button>'}
 else{$('spt').textContent='Créez votre personnage, trouvez un travail, achetez une voiture et une maison… ou braquez la banque. Les joueurs qui ouvrent ce lien en même temps partagent la ville.';$('spb').innerHTML='<button class="btn go" data-act="start">Créer mon personnage</button>'}}
splash();
let last=performance.now(),hudT=0,mapT=0,presT=0,saveT=0;
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;
 try{GT+=dt;dayFrame();
  if(mode==='game'&&S){if(jail<=0&&coma<=0&&!HACK&&!FROZEN&&$('invui').hidden)control(dt);else P.spd=0;needs(dt);law(dt);timers(dt);interactScan()}
  agents(dt,t);peds(dt);charsFrame(dt,t);for(const m of showroom)if(m.rotation)m.rotation.y+=dt*.4;
  camFrame(dt,t);audioFrame(t);voiceFrame();
  if(t-hudT>100){hudT=t;hud();if(LOCKED&&(overlayOpen()||!$('phone').hidden||mode!=='game'))unlock()}
  if(mode==='game'&&t-mapT>66){mapT=t;mini();if(!$('bigmap').hidden&&Math.floor(t/250)!==Math.floor((t-66)/250))drawBig()}
  if(t-presT>110){presT=t;pres()}
  if(t-saveT>10000){saveT=t;save();writePlayer(false)}
 }catch(e){if(!loop.err){loop.err=1;console.error(e)}}
 ren.render(scene,cam);requestAnimationFrame(loop)}
requestAnimationFrame(loop);
addEventListener('beforeunload',save);
/* ===================== Armes, tir, conteneurs, intérieurs, souris, passagers ===================== */
let AIM=false,LOCKED=false,wantUnlock=false,lastLockLoss=0,lastShotRep=0;
function equip(id){P.weapon=id&&ITEMS[id]&&ITEMS[id].wep&&has(id)?id:null;syncHand();
 if(P.weapon&&P.mesh){notify(ITEMS[P.weapon].n+' en main'+(ITEMS[P.weapon].wep.t==='gun'?' · clic droit pour viser, clic gauche pour tirer':' · clic gauche pour frapper'))}if(!P.weapon)AIM=false}
function enterRoom(r){if(!r)return;buildRoom(r);if(S.veh)exitVeh();P.house=r;P.x=r.spawn.x;P.z=r.spawn.z;P.r=r.spawn.r;P.y=0;CY=P.r;closeModal();jewelSync(r);if((S.job==='burger'&&r.kind==='burger')||(S.job==='bar'&&r.kind==='bar')){notify('Vous prenez votre poste. Suivez le marqueur jaune.','ok');newJobTask()}}
/* ---- Sons et effets ---- */
let NOISE=null;
function gunSound(vol,big){if(!AC)return;try{if(!NOISE){NOISE=AC.createBuffer(1,AC.sampleRate*.35,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NOISE;f.type='lowpass';f.frequency.value=big?900:1600;g.gain.value=clamp(vol,0,1)*.5*SET.vol;s.connect(f);f.connect(g);g.connect(AC.destination);s.start()}catch(e){}}
const FX=[];const flashL=new T.PointLight(0xffc070,0,12,2);scene.add(flashL);
const tracerM=new T.LineBasicMaterial({color:0xfff2b0,transparent:true,opacity:.9});
function tracer(o,d,len){const g=new T.BufferGeometry().setFromPoints([o.clone().addScaledVector(d,1.2),o.clone().addScaledVector(d,len)]);const l=new T.Line(g,tracerM);scene.add(l);FX.push({o:l,t:.06})}
function muzzle(x,y,z){flashL.position.set(x,y,z);flashL.intensity=3;FX.push({flash:1,t:.06})}
function fxFrame(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t-=dt;if(f.t<=0){if(f.o){scene.remove(f.o);f.o.geometry.dispose()}if(f.flash)flashL.intensity=0;FX.splice(i,1)}}}
function hurtFlash(){const h=$('hurt');h.classList.remove('on');void h.offsetWidth;h.classList.add('on')}
/* ---- Tir ---- */
const _o=new T.Vector3(),_d=new T.Vector3();
function fire(){if(!P.weapon||S.veh||jail>0||coma>0||P.cd>0||P.hands)return;const it=ITEMS[P.weapon],w=it.wep;P.cd=w.rate;
 if(w.t==='melee'){P.swing=.3;gunSound(.15,true);return meleeHit(w)}
 if(!AIM)return;if(!cRemove(S.inv,'munitions',1)){notify('Plus de munitions (armurerie).','bad');return}
 S.shots=(S.shots||0)+1;gunSound(1,w.dmg>50);const hp=P.mesh.userData.arms[1].el;const wp=new T.Vector3();hp.getWorldPosition(wp);muzzle(wp.x,wp.y,wp.z);
 cam.getWorldDirection(_d);_o.copy(cam.position);const n=w.spread?6:1;let hitAny=false;
 for(let i=0;i<n;i++){const d=_d.clone();if(w.spread){d.x+=rand(-.05,.05);d.y+=rand(-.04,.04);d.z+=rand(-.05,.05);d.normalize()}hitAny=hitScan(_o,d,w.rng+cam.position.distanceTo(new T.Vector3(P.x,P.y+1.5,P.z)),w.dmg/n)||hitAny}
 if(!duty&&!(P.house&&!P.house.kind)&&Date.now()-lastShotRep>8000&&Math.random()<.6){lastShotRep=Date.now();setWanted(Math.max(wanted,1),'Coups de feu signalés !')}}
function hitScan(o,d,maxd,dmg){let best=null,bd=maxd;const myRoom=P.house?P.house.id:'';
 const test=(cx,cy,cz,r,obj,type)=>{const ox=cx-o.x,oy=cy-o.y,oz=cz-o.z,t=ox*d.x+oy*d.y+oz*d.z;if(t<0||t>bd)return;const px=o.x+d.x*t-cx,py=o.y+d.y*t-cy,pz=o.z+d.z*t-cz;if(px*px+py*py+pz*pz<r*r){bd=t;best={obj,type}}};
 if(!P.house){for(const p of PEDS)if(!p.down&&p.mesh.visible){test(p.x,1.3,p.z,.38,p,'ped');test(p.x,.75,p.z,.38,p,'ped')}for(const v of VEH)if(v.kind==='police'&&v!==S.veh)test(v.x,.9,v.z,1.5,v,'cop')}
 PEERS.forEach(pe=>{if((pe.hs||'')!==myRoom)return;const y=pe.hs?0:slabY(pe.x,pe.z);test(pe.x,y+1.3,pe.z,.4,pe,'peer');test(pe.x,y+.75,pe.z,.4,pe,'peer')});
 if(!P.house)for(let s=1.5;s<bd;s+=.8){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<0||inside(x,z,y)){bd=s;best=null;break}}
 tracer(o,d,bd);if(best)applyHit(best,dmg);return!!best}
function meleeHit(w){const f=[Math.sin(P.r),Math.cos(P.r)];let best=null,bd=w.rng;const myRoom=P.house?P.house.id:'';
 const cand=(x,z,obj,type)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f[0]+dz*f[1])/Math.max(d,.01)>.4){bd=d;best={obj,type}}};
 if(!P.house)for(const p of PEDS)if(!p.down)cand(p.x,p.z,p,'ped');PEERS.forEach(pe=>{if((pe.hs||'')===myRoom&&!pe.car)cand(pe.x,pe.z,pe,'peer')});if(best)applyHit(best,w.dmg)}
function applyHit(h,dmg){dmg=Math.round(dmg);
 if(h.type==='ped'){h.obj.down=40;if(!duty)setWanted(Math.max(wanted,2),'Agression signalée !')}
 if(h.type==='peer'){S.hitOut=(S.hitOut||[]).concat({id:uid(),p:h.obj.peer,d:dmg}).slice(-4);notify('Touché : '+h.obj.name)}
 if(h.type==='cop'){const v=h.obj;v.hp=(v.hp==null?150:v.hp)-dmg;if(v.hp<=0){v.kind='wreck';v.v=0;v.ag=null;v.mesh.traverse(o=>{if(o.material&&o.material.color&&!Array.isArray(o.material)){o.material=o.material.clone();o.material.color.multiplyScalar(.25)}});notify('Voiture de police détruite !','bad');addWanted(1)}}}
function policeFire(dt,pol,tg){if(wanted<2||duty||(P.house&&!P.house.kind)||jail>0||coma>0)return;const ty=S.veh?1:P.y+1.3;
 for(const v of pol){const d=Math.hypot(v.x-tg.x,v.z-tg.z);if(d>34)continue;v.fireT=(v.fireT==null?rand(.5,1.5):v.fireT)-dt;if(v.fireT>0)continue;v.fireT=rand(1,1.8);
  let los=!P.house;if(los)for(let s=2;s<d;s+=1){const k=s/d,x=lerp(v.x,tg.x,k),z=lerp(v.z,tg.z,k);if(inside(x,z,1.3)){los=false;break}}if(!los)continue;
  gunSound(clamp(1-d/60,.2,1));muzzle(v.x,1.4,v.z);if(Math.random()<.38){S.hp-=ri(6,11);hurtFlash()}}}
/* ---- Conteneurs ---- */
const LOOT=[['sale',.5,[300,1400]],['munitions',.35,[10,40]],['montre',.3,[1,3]],['bijoux',.35,[1,4]],['kit',.2,[1,1]],['bandage',.3,[1,3]],['batte',.12,[1,1]],['couteau',.12,[1,1]],['pistolet',.08,[1,1]],['crochet',.15,[1,2]],['radio',.08,[1,1]],['perceuse',.04,[1,1]],['pompe',.02,[1,1]]];
function openContainer(m){const k=m.cid,c=S.cool[k]||0;if(c>Date.now()){notify(`Ce conteneur est vide. Il sera réapprovisionné dans ${Math.ceil((c-Date.now())/60000)} min.`);return}
 if(!has('scie')){notify('Il vous faut une scie circulaire (quincaillerie).','bad');return}
 ACT={t:0,dur:12,label:'Découpe du cadenas à la scie…',cond:()=>!S.veh&&Math.hypot(m.x-P.x,m.z-P.z)<3.5,fail:'Découpe interrompue.',done:()=>{S.cool[k]=Date.now()+20*60e3;const got=[];
  for(const[id,p,[a,b]]of LOOT)if(Math.random()<p){const n=cAdd(S.inv,id,ri(a,b));if(n)got.push(ITEMS[id].money?fmt(n):n+' × '+ITEMS[id].n)}
  notify(got.length?'Butin : '+got.join(', '):'Le conteneur ne contenait que des cartons vides.',got.length?'ok':'');if(Math.random()<.35)setWanted(Math.max(wanted,2),'Un docker a appelé la police !');save()}};gunSound(.25,true)}
/* ---- Souris façon FiveM : caméra à la souris, Alt pour afficher le curseur ---- */
function relock(){if(mode!=='game'||overlayOpen()||!$('phone').hidden||chatOpen()||jail>0)return;try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function unlock(){if(document.pointerLockElement){wantUnlock=true;try{document.exitPointerLock()}catch(e){}}}
document.addEventListener('pointerlockchange',()=>{LOCKED=document.pointerLockElement===cv;if(!LOCKED){AIM=false;if(!wantUnlock&&mode==='game'&&!overlayOpen()&&$('phone').hidden){lastLockLoss=performance.now();if($('pause').hidden)togglePause()}}wantUnlock=false});
document.addEventListener('mousemove',e=>{if(!LOCKED||mode!=='game')return;CY-=e.movementX*.0024*SET.sens;CP=clamp(CP+e.movementY*.0018*SET.sens,-.35,1.3);lastDrag=performance.now()});
document.addEventListener('mousedown',e=>{if(mode!=='game')return;if(LOCKED){if(e.button===2)AIM=!!P.weapon&&ITEMS[P.weapon].wep.t==='gun'&&!S.veh;if(e.button===0)fire()}});
document.addEventListener('mouseup',e=>{if(e.button===2&&LOCKED)AIM=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(mode!=='game'||LOCKED)return;if(e.button===2&&P.weapon&&ITEMS[P.weapon].wep.t==='gun'&&!S.veh){AIM=true;return}relock()});
cv.addEventListener('pointerup',e=>{if(!LOCKED&&e.button===2)AIM=false});
const _ov=overlayOpen;
/* ---- Passagers ---- */
function rideFrame(){const r=P.ride;if(!r)return;const o=PEERS.get(r.peer);if(!o||!o.car){P.ride=null;P.mesh.visible=true;P.y=slabY(P.x,P.z);notify('Vous êtes descendu du véhicule.');return}
 const seats=[[.45,.2],[-.45,-.75],[.45,-.75]],s=seats[(r.seat-1)%3],m=o.carM||CARS[0];if(m.moto){P.x=o.x-Math.sin(o.r)*.6;P.z=o.z-Math.cos(o.r)*.6}else{P.x=o.x+Math.cos(o.r)*s[0]*-1+Math.sin(o.r)*s[1];P.z=o.z-Math.sin(o.r)*s[0]*-1+Math.cos(o.r)*s[1]}P.r=o.r;P.spd=0}
function seatTaken(o){const used=new Set();PEERS.forEach(p=>{if(p.rd&&p.rd.p===o.peer)used.add(p.rd.s)});for(let s=1;s<=((o.carM&&o.carM.moto)?1:3);s++)if(!used.has(s))return s;return 0}
function nearPeerCar(r){let b=null,bd=r;PEERS.forEach(o=>{if(!o.car||o.hs)return;const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<bd){bd=d;b=o}});return b}

/* ===================== Commandes tactiles (téléphone, tablette) ===================== */
const JOY={x:0,y:0,run:false};
function enableTouch(){if(enableTouch.done)return;enableTouch.done=1;TOUCH=true;document.body.classList.add('touch');
 const joy=$('joy'),knob=$('knob');let jid=null;
 const jmove=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2;let dx=(e.clientX-cx)/R,dy=(e.clientY-cy)/R;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JOY.x=dx;JOY.y=dy;knob.style.transform=`translate(${dx*R*.6}px,${dy*R*.6}px)`};
 joy.addEventListener('pointerdown',e=>{jid=e.pointerId;try{joy.setPointerCapture(jid)}catch(_){}jmove(e)});
 joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});
 const jend=e=>{if(e.pointerId!==jid)return;jid=null;JOY.x=JOY.y=0;knob.style.transform=''};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
 const down={jump:()=>{keys[KB('jump')]=true},ptt:()=>pttDown('p'),radio:()=>pttDown('r'),fire:()=>fire()},
  up={jump:()=>{keys[KB('jump')]=false},ptt:()=>pttUp(),radio:()=>pttUp()},
  tap={interact:()=>doE(),veh:()=>doF(),inv:()=>{if($('invui').hidden){if(!coma&&!jail)openInv(null)}else closeInv()},phone:()=>togglePhone(),map:()=>toggleMap(),menu:()=>togglePause(),chat:()=>openChat(),player:()=>doG(),
   hands:()=>{if(!S.veh&&!P.ride){P.hands=!P.hands;AIM=false}},holster:()=>equip(null),sprint:()=>{JOY.run=!JOY.run},aim:()=>{AIM=!AIM&&!!P.weapon&&ITEMS[P.weapon].wep.t==='gun'&&!S.veh}};
 $('touch').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-tk]');if(!b||mode!=='game')return;e.preventDefault();const t=b.dataset.tk;if(down[t])down[t]();if(tap[t])tap[t]();try{b.setPointerCapture(e.pointerId)}catch(_){}});
 const tup=e=>{const b=e.target.closest('[data-tk]');if(b&&up[b.dataset.tk])up[b.dataset.tk]()};$('touch').addEventListener('pointerup',tup);$('touch').addEventListener('pointercancel',tup);
 $('hotbar').style.pointerEvents='auto';$('hotbar').addEventListener('click',e=>{const s=e.target.closest('.slot');if(s){const it=S.inv.slots[+s.dataset.i];if(it)useItem(it.i);hotbar()}});
 setInterval(()=>{const show=mode==='game'&&!KICKED;$('touch').hidden=!show;if(!show)return;$('rot').hidden=innerWidth>=innerHeight;
  $('tk-int').textContent=keyLabel(KB('interact'));$('tk-veh').textContent=keyLabel(KB('veh'));
  document.querySelector('[data-tk=sprint]').classList.toggle('on',JOY.run);document.querySelector('[data-tk=aim]').classList.toggle('on',AIM);document.querySelector('[data-tk=hands]').classList.toggle('on',!!P.hands);
  const w=P.weapon&&ITEMS[P.weapon];document.querySelector('[data-tk=fire]').hidden=!w;document.querySelector('[data-tk=aim]').hidden=!(w&&w.wep.t==='gun');document.querySelector('[data-tk=holster]').hidden=!w;
  if(!$('hotbar').children.length)hotbar(1e9);$('hotbar').classList.remove('fade')},250)}
if(TOUCH)enableTouch();
// shortcut: some tablets report a mouse-like pointer, so the first real touch turns the touch controls on
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')enableTouch()},true);

/* ---- Flotteur de pêche ---- */
const BOB=new T.Group();{const a=new T.Mesh(new T.SphereGeometry(.09,10,8),new T.MeshStandardMaterial({color:0xe23a3a,roughness:.4}));const b=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshStandardMaterial({color:0xffffff}));b.position.y=.07;BOB.add(a,b)}BOB.visible=false;scene.add(BOB);
const LINEG=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),LINE=new T.Line(LINEG,new T.LineBasicMaterial({color:0xeeeeee,transparent:true,opacity:.7}));LINE.visible=false;LINE.frustumCulled=false;scene.add(LINE);const _tip=new T.Vector3();
function fishFx(){const on=!!(ACT&&ACT.pose==='fish'&&P.wmesh);BOB.visible=LINE.visible=on;if(!on)return;const t=performance.now()/1000,bite=ACT.dur-ACT.t<1.3;
 BOB.position.set(P.x+Math.sin(P.r)*7.5,-.3+(bite?-.12+Math.sin(t*25)*.05:Math.sin(t*2.6)*.03),P.z+Math.cos(P.r)*7.5);
 P.wmesh.localToWorld(_tip.set(0,-2.0,.52));const p=LINEG.attributes.position;p.setXYZ(0,_tip.x,_tip.y,_tip.z);p.setXYZ(1,BOB.position.x,BOB.position.y+.05,BOB.position.z);p.needsUpdate=true}

/* ---- Objets jetés au sol (5 min puis disparition) ---- */
// shortcut: drops live in the dropper's presence, so they vanish if that player leaves; a server-side store would keep them
const DROP_TTL=5*60e3,MYDROPS=[],PICKED=new Set(),GMESH=new Map();
function throwSlot(c,k,q){const s=c.slots[k];if(!s||c!==S.inv)return;if(S.veh){notify('Descendez du véhicule pour jeter un objet.','bad');return}if(MYDROPS.length>=25){notify('Trop d’objets au sol, ramassez-en d’abord.','bad');return}
 const n=q>0?Math.min(q,s.n):s.n,id=s.i;cRemove(S.inv,id,n);if(P.weapon&&!has(P.weapon))equip(null);
 const x=P.x+Math.sin(P.r)*.9+rand(-.2,.2),z=P.z+Math.cos(P.r)*.9+rand(-.2,.2);MYDROPS.push({id:uid(),i:id,n,x:+x.toFixed(2),z:+z.toFixed(2),exp:Date.now()+DROP_TTL});
 notify(`Vous jetez ${n} × ${ITEMS[id].n} au sol. Il disparaîtra dans 5 minutes si personne ne le ramasse.`);renderInv();save()}
function allDrops(){const now=Date.now(),out=[],taken=new Set(PICKED);PEERS.forEach(o=>{for(const k of o.pk||[])taken.add(k)});
 for(let i=MYDROPS.length-1;i>=0;i--){const d=MYDROPS[i];if(d.exp<now||taken.has(ME+':'+d.id))MYDROPS.splice(i,1)}
 for(const d of MYDROPS)out.push({...d,key:ME+':'+d.id,own:1});
 PEERS.forEach(o=>{for(const d of o.dr||[]){const key=o.peer+':'+d.id;if(d.exp>now&&!taken.has(key))out.push({...d,key})}});return out}
function nearDrop(){let best=null,bd=1.7;for(const d of allDrops()){const dd=Math.hypot(d.x-P.x,d.z-P.z);if(dd<bd){bd=dd;best=d}}return best}
function pickDrop(d){const a=cAdd(S.inv,d.i,d.n);if(!a){notify('Vos poches sont pleines.','bad');return}
 if(d.own){const m=MYDROPS.find(x=>x.id===d.id);if(m){m.n-=a;if(m.n<=0)MYDROPS.splice(MYDROPS.indexOf(m),1)}}else{PICKED.add(d.key);S.pk=[...(S.pk||[]),d.key].slice(-30)}
 notify(`Ramassé : ${a} × ${ITEMS[d.i].n}`,'ok');renderInv();save()}
let gT=0;function groundFrame(dt){if((gT-=dt)>0)return;gT=.25;const live=new Set();
 for(const d of allDrops()){const k=d.key+'|'+d.n;live.add(k);if(!GMESH.has(k)){const g=new T.Group();const bxm=bx(.42,.3,.32,'#9a7448',0,.15,0);bxm.castShadow=true;g.add(bxm);g.add(bx(.44,.04,.06,'#d9c9a0',0,.31,0));
   const lb=textSprite(`${d.n} × ${ITEMS[d.i].n}`,{sx:1.6,size:40});lb.position.y=.75;g.add(lb);g.position.set(d.x,slabY(d.x,d.z),d.z);g.rotation.y=rand(0,6);scene.add(g);GMESH.set(k,g)}}
 GMESH.forEach((g,k)=>{if(!live.has(k)){scene.remove(g);GMESH.delete(k)}})}
