/* ===== Réseau : joueurs en ligne, vocal, admin, base de données ===== */
let ROOM=null,ME=null,DICT=null,USER=null,DB=null,MYUID=null,ISOWNER=false,CANEDIT=false,CFG=null,PLAYERS={},HOUSEDB={};
let dictOn=false,dictCh='p',pttHeld=null,VRANGE=1;const VR=[[3,'chuchoter'],[10,'normale'],[25,'crier']];
const PEERS=new Map();
const haveClaude=()=>typeof claude!=='undefined'&&claude&&typeof claude.use==='function';
function net(t){$('net').textContent=t}
function netLabel(){const n=[...PEERS.values()].length+1;net(ROOM?(ROOM.connected()?`En ligne · ${n} joueur${n>1?'s':''}`:'Connexion…'):'Solo')}
function permsOf(id){if(!id)return[];if(CFG&&CFG.ownerId===id)return PERMS.map(p=>p[0]);const r=CFG&&CFG.roles&&CFG.roles[id];if(!r||typeof r!=='object')return[];const base=(ROLES[r.role]||ROLES.joueur).p;return[...new Set([...base,...(Array.isArray(r.perms)?r.perms.filter(p=>typeof p==='string'):[])])]}
function myPerms(){if(ISOWNER)return PERMS.map(p=>p[0]);return permsOf(MYUID)}
const can=p=>myPerms().includes(p);
const isStaff=()=>ISOWNER||['tp','heal','money','freeze','kick','ban','jobs','cars','announce'].some(can);
function roleOf(id){if(CFG&&CFG.ownerId===id)return'admin';const r=CFG&&CFG.roles&&CFG.roles[id];return r&&ROLES[r.role]?r.role:'joueur'}
function isBanned(id){return!!(id&&CFG&&CFG.banned&&CFG.banned[id])}
/* ---------- Joueurs distants ---------- */
function peerDel(id){const o=PEERS.get(id);if(!o)return;scene.remove(o.root);PEERS.delete(id);netLabel()}
function peerUpd(p){const pr=p.presence||{};if(pr.v!==2)return;let o=PEERS.get(p.peer);
 if(!o){o={peer:p.peer,root:new T.Group(),ch:null,car:null,aKey:'',cKey:'',tag:null,tagK:'',name:'',x:0,z:0,r:0,tx:0,tz:0,tr:0,first:true,ph:0,seen:{}};scene.add(o.root);PEERS.set(p.peer,o)}
 if(pr===o.last)return;o.last=pr;o.by=p.by||null;o.guest=!!p.guest;
 const nm=str(pr.n,40)||'Citoyen',w=int(pr.w,0,5,0),tk=nm+'|'+(w?1:0)+'|'+roleOf(o.by);
 if(tk!==o.tagK){o.tagK=tk;o.name=nm;if(o.tag)o.root.remove(o.tag);o.tag=textSprite(nm,{sx:2.6,size:46,color:w?'#ff9aa2':roleOf(o.by)==='admin'?'#ffd23d':'#fff'});o.tag.position.y=2.3;o.root.add(o.tag);
  if(!o.spk){o.spk=textSprite('● parle',{sx:1.4,size:46,color:'#3ddc84'});o.spk.position.y=2.62;o.spk.visible=false;o.root.add(o.spk)}}
 o.u=int(pr.u,0,1,0);const a=sanA(pr.a),ak=JSON.stringify(a)+o.u;if(ak!==o.aKey){o.aKey=ak;o.sex=a.sex;if(o.ch)o.root.remove(o.ch);o.ch=buildChar(a,o.u);o.root.add(o.ch)}
 o.tx=num(pr.x,o.tx);o.tz=num(pr.z,o.tz);o.tr=num(pr.r,o.tr);o.mv=int(pr.mv,0,2,0);o.w=w;o.j=JOBS[pr.j]?pr.j:'chomeur';o.hu=int(pr.hu,0,1,0);o.coma=int(pr.cm,0,1,0);o.tk=pr.tk==='p'||pr.tk==='r'?pr.tk:'';o.tf=int(pr.tf,0,999,0);o.hs=str(pr.hs,8);
 if(o.first){o.x=o.tx;o.z=o.tz;o.r=o.tr}
 const c=pr.c&&typeof pr.c==='object'?pr.c:null,ck=c?str(c.m,12)+int(c.k,0,15,0):'';if(ck!==o.cKey){o.cKey=ck;if(o.car){o.root.remove(o.car);o.car=null}if(c){const m=carById(str(c.m,12));o.car=buildCar(m,int(c.k,0,15,0),'');o.root.add(o.car);o.carM=m}}
 const handle=(key,list,fn)=>{if(!Array.isArray(list))return;for(const e of list.slice(-8)){if(!e||typeof e!=='object')continue;const id=str(e.id,24);if(!id||o.seen[key+id])continue;o.seen[key+id]=1;if(!o.first)fn(e)}};
 const ms=pr.m&&typeof pr.m==='object'?[pr.m]:[];handle('m',ms,e=>peerMsg(o,e));
 handle('v',pr.vq,e=>peerVoice(o,e));
 const tw=pr.tw&&typeof pr.tw==='object'?[pr.tw]:[];handle('t',tw,e=>{const t=str(e.txt,200);if(t){TW.unshift({n:str(e.n,40)||o.name,t});TW.length=Math.min(TW.length,30);notify('Twotter · '+(str(e.n,40)||o.name)+' : '+t);if(!$('phone').hidden&&phoneApp==='tw')renderPhone()}});
 handle('c',pr.cf?[pr.cf]:[],e=>{if(e.p===ME&&mode==='game'&&wanted>0&&Math.hypot(o.x-P.x,o.z-P.z)<8){notify(o.name+' vous passe les menottes.','bad');arrest()}});
 handle('g',pr.g?[pr.g]:[],e=>{if(e.p!==ME||!S)return;const amt=int(e.amt,1,1e7,0);if(!amt)return;if(e.item&&ITEMS[e.item]){const got=cAdd(S.inv,e.item,amt);notify(`${o.name} vous donne ${ITEMS[e.item].money?fmt(got):got+' × '+ITEMS[e.item].n}.`,'ok')}else{S.cash+=amt;notify(`${o.name} vous donne ${fmt(amt)}.`,'ok')}save()});
 handle('a',pr.ac,e=>adminRecv(o,e));
 if(o.first)o.first=false;netLabel()}
function peerMsg(o,m){if(!S||mode!=='game')return;const ch=['l','o','me','do'].includes(m.ch)?m.ch:'l',txt=str(m.txt,160),nm=str(m.n,40)||o.name;if(!txt)return;const d=Math.hypot(o.x-P.x,o.z-P.z);
 if(ch!=='o'&&d>30)return;addChat(nm,txt,ch);if(ch!=='o')bubble(o,ch==='me'?'* '+txt:txt)}
/* ---------- Vocal ---------- */
let VOICES=[];function loadVoices(){try{VOICES=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang))}catch(e){}}
try{if('speechSynthesis'in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}}catch(e){}
function speak(t,vol,seed,sex,radio){try{if(!('speechSynthesis'in window))return;const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';if(VOICES.length)u.voice=VOICES[seed%VOICES.length];u.volume=clamp(vol*SET.vol,0,1);u.pitch=(sex?1.25:.8)+(seed%5)/20+(radio?-.08:0);u.rate=radio?1.12:1.04;speechSynthesis.speak(u)}catch(e){}}
function radioBeep(){if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=1400;g.gain.value=.04*SET.vol;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.08)}catch(e){}}
const TALK=new Map();
function peerVoice(o,v){if(!S||mode!=='game')return;const txt=str(v.txt,200);if(!txt)return;const ch=v.ch==='r'?'r':'p',d=Math.hypot(o.x-P.x,o.z-P.z);
 if(ch==='p'){const rg=[3,10,25][int(v.rg,0,2,1)];if(d>rg||(o.hs||'')!==(P.house?P.house.id:''))return;speak(txt,Math.max(.12,1-d/rg),hash(o.peer),o.sex,false);TALK.set(o.peer,{n:o.name,r:0,t:performance.now()+2500});if(SET.subs)addChat(o.name,txt,'v')}
 else{if(!(radioOk()&&S.radio.f===int(v.f,1,999,0)))return;radioBeep();speak(txt,.9,hash(o.peer),o.sex,true);TALK.set(o.peer,{n:o.name,r:1,f:S.radio.f,t:performance.now()+3000});if(SET.subs)addChat(o.name,txt,'r',S.radio.f)}}
function sendVoice(txt){if(!S||!txt)return;txt=str(txt,200);if(!txt)return;S.vq=(S.vq||[]).concat({id:uid(),ch:dictCh,txt,f:S.radio.f,rg:VRANGE}).slice(-6)}
function pttDown(ch){if(pttHeld)return;if(!DICT){notify('Le vocal n’est pas disponible dans ce navigateur (Chrome ou application Claude requis).','bad');return}
 if(ch==='r'&&!radioOk()){notify(has('radio')?'Allumez votre radio (inventaire ou téléphone).':'Il vous faut une radio.','bad');return}
 pttHeld=ch;dictCh=ch;if(dictOn)return;DICT.start().catch(e=>{pttHeld=null;const c=e&&e.code||'';notify(c==='not_granted'?'Micro refusé : le vocal reste coupé.':'Le vocal n’a pas pu démarrer.','bad')})}
function pttUp(){if(!pttHeld)return;pttHeld=null;if(DICT&&dictOn)DICT.stop().catch(()=>{})}
/* ---------- Admin ---------- */
const ACPERM={bring:'tp',freeze:'freeze',heal:'heal',money:'money',job:'jobs',kick:'kick',ann:'announce',clr:'heal',jail:'freeze'};
let FROZEN=false;
function adminRecv(o,e){const a=str(e.a,10),need=ACPERM[a];if(!need||!o.by||!permsOf(o.by).includes(need))return;if(e.p!==ME&&e.p!=='*')return;if(!S||mode==='splash')return;
 if(a==='ann'){const t=str(e.v,200);if(t)announce(t,o.name);return}
 if(e.p!==ME)return;
 if(a==='bring'){const x=num(e.v&&e.v.x,NaN),z=num(e.v&&e.v.z,NaN);if(Number.isFinite(x)&&Number.isFinite(z)){if(S.veh)exitVeh();P.house=null;P.x=x+1.5;P.z=z;notify(o.name+' (staff) vous a téléporté.')}}
 if(a==='freeze'){FROZEN=!!e.v;notify(FROZEN?'Vous avez été gelé par le staff.':'Vous êtes dégelé.',FROZEN?'bad':'ok')}
 if(a==='heal'){coma=0;S.hp=100;S.faim=Math.max(S.faim,80);S.soif=Math.max(S.soif,80);notify('Soigné par le staff.','ok')}
 if(a==='clr'){wanted=0;notify('Avis de recherche levé par le staff.','ok')}
 if(a==='money'){const m=int(e.v,-1e7,1e7,0);S.cash=Math.max(0,S.cash+m);notify(`Le staff vous ${m>=0?'donne':'retire'} ${fmt(Math.abs(m))}.`,m>=0?'ok':'bad')}
 if(a==='job'){if(JOBS[e.v]){S.job=e.v;if(duty&&e.v!=='police')setDuty(false);notify('Le staff vous attribue le métier : '+JOBS[e.v].n,'ok')}}
 if(a==='jail'){jail=int(e.v,10,600,60);arrestTo();notify('Mis en cellule par le staff.','bad')}
 if(a==='kick'){kicked('Vous avez été expulsé par le staff'+(str(e.v,120)?' : '+str(e.v,120):'.'))}
 save()}
function adminSend(p,a,v){if(!ROOM){notify('Le multijoueur n’est pas connecté.','bad');return false}S.ac=(S.ac||[]).concat({id:uid(),p,a,v}).slice(-6);return true}
function announce(t,by){const el=$('ann');el.innerHTML='';el.append(document.createTextNode(t));const s=document.createElement('small');s.textContent='Annonce · '+by;el.append(s);el.hidden=false;clearTimeout(announce.t);announce.t=setTimeout(()=>el.hidden=true,9000)}
/* ---------- Présence ---------- */
function pres(){if(!ROOM||mode!=='game'||!S)return;const V=S.veh;
 const o={v:2,n:S.mask?'Individu masqué':myName(),a:S.a,u:duty?1:0,x:+(V?V.x:P.x).toFixed(2),z:+(V?V.z:P.z).toFixed(2),r:+(V?V.r:P.r).toFixed(2),mv:P.spd>5?2:P.spd>0?1:0,w:wanted,j:S.job,hu:P.hands?1:0,cm:coma>0?1:0,
  c:V?{m:V.m.id,k:V.col}:null,m:S.out||null,vq:S.vq||null,tw:S.twOut||null,cf:S.cfOut||null,g:S.gOut||null,ac:S.ac||null,tk:pttHeld||'',tf:S.radio.f,hs:P.house?P.house.id:''};
 ROOM.presence(o).catch(()=>{})}
/* ---------- Connexions ---------- */
(async()=>{if(!haveClaude()){net('Solo');return}try{
 ROOM=await claude.use('room');if(!ROOM){net('Solo');return}
 ROOM.onConnection(()=>netLabel(),()=>{ROOM=null;net('Solo')});
 ROOM.onPeers(ch=>{for(const p of ch.peers){if(p.sameTab){ME=p.peer;continue}if(p.kind!=='viewer')continue;peerUpd(p)}for(const p of ch.left)peerDel(p.peer)},()=>{ROOM=null;net('Solo')})
}catch(e){ROOM=null;net('Solo')}})();
(async()=>{if(!haveClaude())return;try{DICT=await claude.use('dictation');if(!DICT)return;
 DICT.onPartial(({text})=>{if(dictOn)$('mic').textContent=(dictCh==='r'?'Radio '+S.radio.f:'Vocal ('+VR[VRANGE][1]+')')+' · '+(text||'…')});
 DICT.onFinal(({text})=>{if(text&&text.trim())sendVoice(text.trim())});
 DICT.onState(({state})=>{dictOn=state==='listening';$('mic').hidden=!dictOn;$('mic').className=dictCh==='r'?'r':'';if(dictOn){$('mic').textContent=(dictCh==='r'?'Radio '+S.radio.f:'Vocal ('+VR[VRANGE][1]+')')+' · parlez…';if(!pttHeld)DICT.stop().catch(()=>{})}})}catch(e){DICT=null}})();
(async()=>{if(!haveClaude())return;try{USER=await claude.use('user');if(USER){MYUID=await USER.id();ISOWNER=!!(await USER.isOwner());CANEDIT=!!(await USER.canEdit())}}catch(e){}
 try{DB=await claude.use('db')}catch(e){DB=null}if(!DB)return;
 try{const ref=DB.doc('admin/config');let first=true;const tm=setTimeout(()=>{},10000);
  ref.onSnapshot(sn=>{clearTimeout(tm);const d=sn.exists?sn.data():null;CFG=d?{ownerId:str(d.ownerId,80),roles:d.roles&&typeof d.roles==='object'?d.roles:{},banned:d.banned&&typeof d.banned==='object'?d.banned:{}}:{ownerId:'',roles:{},banned:{}};
   if(ISOWNER&&MYUID&&CFG.ownerId!==MYUID&&first){first=false;(sn.exists?ref.update({ownerId:MYUID}):ref.set({ownerId:MYUID,roles:{},banned:{}})).catch(()=>{})}
   if(MYUID&&isBanned(MYUID)&&mode==='game')kicked('Vous êtes banni de ce serveur.');
   $('padm').hidden=!isStaff();PEERS.forEach(o=>{o.tagK=''});if(MODAL==='Panneau admin')adminModal()},()=>{});
  DB.collection('players').onSnapshot(q=>{PLAYERS={};for(const d of q.docs){const v=d.data()||{};PLAYERS[d.id]={n:str(v.n,40),j:str(v.j,12),t:num(v.t,0)}}if(MODAL==='Panneau admin')adminModal()},()=>{});
  DB.collection('houses').onSnapshot(q=>{HOUSEDB={};for(const d of q.docs){const v=d.data()||{};HOUSEDB[d.id]={o:str(v.o,80),n:str(v.n,40)}}syncHouses()},()=>{})}catch(e){}})();
let lastPW=0,lastPN='';
function writePlayer(force){if(!DB||!MYUID||!S)return;const n=myName();if(!force&&n===lastPN&&Date.now()-lastPW<180000)return;lastPW=Date.now();lastPN=n;DB.doc('players/'+MYUID).set({n,j:S.job,t:Date.now()}).catch(()=>{})}
function syncHouses(){for(const h of HOUSES){const d=HOUSEDB[h.id];const own=d&&d.o?d:null;h.owner=own?own.o:(S&&S.houses&&S.houses[h.id]&&!DB?'me':null);h.ownerName=own?own.n:'';
 const mine=S&&((MYUID&&own&&own.o===MYUID)||(!DB&&S.houses&&S.houses[h.id]));const label=mine?'Chez vous':own?'Propriété de '+(own.n||'quelqu’un'):'À VENDRE · '+fmt(h.price);
 if(h.signL!==label){h.signL=label;scene.remove(h.sign);h.sign=textSprite(label,{sx:4.4,size:44,color:mine?'#3ddc84':own?'#cfd6de':'#ffd23d'});h.sign.position.set(h.x-3.2,2.8,h.z+h.face*5.4);scene.add(h.sign)}}}
