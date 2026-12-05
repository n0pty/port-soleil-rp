/* ===== Réseau : joueurs en ligne, vocal, admin, base de données ===== */
let ROOM=null,ME=null,DICT=null,USER=null,DB=null,MYUID=null,ISOWNER=false,CANEDIT=false,CFG=null,PLAYERS={},HOUSEDB={};
let dictOn=false,dictCh='p',pttHeld=null,VRANGE=1;const VR=[[3,'chuchoter'],[10,'normale'],[25,'crier']];
const PEERS=new Map();
const haveClaude=()=>typeof claude!=='undefined'&&claude&&typeof claude.use==='function';
function net(t){$('net').textContent=t}
function netLabel(){const n=[...PEERS.values()].length+1;net(ROOM?(ROOM.connected()?`En ligne · ${n} joueur${n>1?'s':''}`:'Connexion au serveur…'):'Solo')}
function permsOf(id){if(!id)return[];if(CFG&&(CFG.ownerId===id||(CFG.owners&&CFG.owners.includes(id))))return PERMS.map(p=>p[0]);const r=CFG&&CFG.roles&&CFG.roles[id];if(!r||typeof r!=='object')return[];const base=(ROLES[r.role]||ROLES.joueur).p;return[...new Set([...base,...(Array.isArray(r.perms)?r.perms.filter(p=>typeof p==='string'):[])])]}
function myPerms(){if(ISOWNER)return PERMS.map(p=>p[0]);return permsOf(MYUID)}
const can=p=>myPerms().includes(p);
const isStaff=()=>ISOWNER||['tp','heal','money','freeze','kick','ban','jobs','cars','announce'].some(can);
function roleOf(id){if(CFG&&(CFG.ownerId===id||(CFG.owners&&CFG.owners.includes(id))))return'admin';const r=CFG&&CFG.roles&&CFG.roles[id];return r&&ROLES[r.role]?r.role:'joueur'}
function isBanned(id){return!!(id&&CFG&&CFG.banned&&CFG.banned[id])}
/* ---------- Joueurs distants ---------- */
function peerDel(id){const o=PEERS.get(id);if(!o)return;scene.remove(o.root);PEERS.delete(id);netLabel()}
function peerUpd(p){const pr=p.presence||{};if(pr.v!==2)return;let o=PEERS.get(p.peer);
 if(!o){o={peer:p.peer,root:new T.Group(),ch:null,car:null,aKey:'',cKey:'',tag:null,tagK:'',name:'',x:0,z:0,r:0,tx:0,tz:0,tr:0,first:true,ph:0,seen:{}};scene.add(o.root);PEERS.set(p.peer,o)}
 o.lt=Date.now();if(pr===o.last)return;o.last=pr;o.by=p.by||null;o.guest=!!p.guest;
 const nm=str(pr.n,40)||'Citoyen',w=int(pr.w,0,5,0),tk=nm+'|'+(w?1:0)+'|'+roleOf(o.by);
 if(tk!==o.tagK){o.tagK=tk;o.name=nm;if(o.tag)o.root.remove(o.tag);o.tag=textSprite(nm,{sx:2.6,size:46,color:w?'#ff9aa2':roleOf(o.by)==='admin'?'#ffd23d':'#fff'});o.tag.position.y=2.3;o.root.add(o.tag);
  if(!o.spk){o.spk=textSprite('● parle',{sx:1.4,size:46,color:'#3ddc84'});o.spk.position.y=2.62;o.spk.visible=false;o.root.add(o.spk)}}
 o.u=int(pr.u,0,1,0);const a=sanA(pr.a),ak=JSON.stringify(a)+o.u;if(ak!==o.aKey){o.aKey=ak;o.sex=a.sex;if(o.ch)o.root.remove(o.ch);o.ch=buildChar(a,o.u);o.root.add(o.ch)}
 o.tx=num(pr.x,o.tx);o.tz=num(pr.z,o.tz);o.tr=num(pr.r,o.tr);o.mv=int(pr.mv,0,2,0);o.w=w;o.j=JOBS[pr.j]?pr.j:'chomeur';o.hu=int(pr.hu,0,1,0);o.cr=int(pr.cr,0,1,0);o.ap=['crouch','fish','chop','wipe','cook'].includes(pr.ap)?pr.ap:'';o.tl=typeof pr.tl==="string"&&Object.hasOwn(ITEMS,pr.tl)?pr.tl:'';o.coma=int(pr.cm,0,1,0);o.tk=pr.tk==='p'||pr.tk==='r'?pr.tk:'';o.tf=int(pr.tf,0,999,0);o.rg=int(pr.rg,0,2,1);o.hs=str(pr.hs,8);
 o.dr=(Array.isArray(pr.dr)?pr.dr.slice(0,25):[]).filter(e=>Array.isArray(e)&&typeof e[1]==="string"&&Object.hasOwn(ITEMS,e[1])).map(e=>({id:str(e[0],24),i:e[1],n:int(e[2],1,1e7,1),x:num(e[3],0),z:num(e[4],0),exp:Date.now()+int(e[5],0,300,0)*1000}));o.pk=Array.isArray(pr.pk)?pr.pk.slice(-30).map(k=>str(k,64)):[];
 if(o.first){o.x=o.tx;o.z=o.tz;o.r=o.tr}
 const c=pr.c&&typeof pr.c==='object'?pr.c:null,ck=c?str(c.m,12)+int(c.k,0,15,0):'';if(ck!==o.cKey){o.cKey=ck;if(o.car){o.root.remove(o.car);o.car=null}if(c){const m=carById(str(c.m,12));o.car=buildCar(m,int(c.k,0,15,0),'');o.root.add(o.car);o.carM=m}}
 const handle=(key,list,fn)=>{if(!Array.isArray(list))return;for(const e of list.slice(-8)){if(!e||typeof e!=='object')continue;const id=str(e.id,24);if(!id||o.seen[key+id])continue;o.seen[key+id]=1;if(!o.first)fn(e)}};
 const ms=pr.m&&typeof pr.m==='object'?[pr.m]:[];handle('m',ms,e=>peerMsg(o,e));
 handle('v',pr.vq,e=>peerVoice(o,e));
 const tw=pr.tw&&typeof pr.tw==='object'?[pr.tw]:[];handle('t',tw,e=>{const t=str(e.txt,200);if(t){TW.unshift({n:str(e.n,40)||o.name,t});TW.length=Math.min(TW.length,30);notify('Twotter · '+(str(e.n,40)||o.name)+' : '+t);if(!$('phone').hidden&&phoneApp==='tw')renderPhone()}});
 handle('c',pr.cf?[pr.cf]:[],e=>{if(e.p===ME&&mode==='game'&&wanted>0&&Math.hypot(o.x-P.x,o.z-P.z)<8){notify(o.name+' vous passe les menottes.','bad');arrest()}});
 handle('g',pr.g?[pr.g]:[],e=>{if(e.p!==ME||!S)return;const amt=int(e.amt,1,1e7,0);if(!amt)return;if(e.item&&ITEMS[e.item]){const got=cAdd(S.inv,e.item,amt);notify(`${o.name} vous donne ${ITEMS[e.item].money?fmt(got):got+' × '+ITEMS[e.item].n}.`,'ok')}else{S.cash+=amt;notify(`${o.name} vous donne ${fmt(amt)}.`,'ok')}save()});
 if(NETMODE==='p2p'){if(Array.isArray(pr.ac))for(const e of pr.ac.slice(-4)){const k='s'+str(e&&e.s,200);if(!e||o.seen[k])continue;o.seen[k]=1;if(o.first)continue;verifyObj(e).then(v=>{if(v&&v.o&&Date.now()-num(v.o.ts,0)<120000)adminRecv(o,v.o,v.id)})}}else handle('a',pr.ac,e=>adminRecv(o,e,o.by));
 handle('h',pr.hit,e=>{if(e.p!==ME||!S||mode!=='game'||Math.hypot(o.x-P.x,o.z-P.z)>90)return;S.hp-=int(e.d,1,100,0);hurtFlash();if(S.hp<=0&&coma<=0){S.hp=0;goComa();notify('Abattu par '+o.name+'.','bad')}});
 o.wp=ITEMS[pr.wp]&&ITEMS[pr.wp].wep?pr.wp:'';o.am=int(pr.am,0,1,0);const sh=int(pr.sh,0,1e9,0);if(o.shN!=null&&sh>o.shN&&!o.first&&S&&mode==='game'){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<140)gunSound(clamp(1-d/140,.1,1))}o.shN=sh;
 o.rd=pr.rd&&typeof pr.rd==='object'?{p:str(pr.rd.p,64),s:int(pr.rd.s,1,3,1)}:null;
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
function pttDown(ch){if(pttHeld)return;
 if(NETMODE==='p2p'){if(ch==='r'&&!radioOk()){notify(has('radio')?'Allumez votre radio (inventaire ou téléphone).':'Il vous faut une radio.','bad');return}pttHeld=ch;voiceInit();micOn();$('mic').hidden=false;$('mic').className=ch==='r'?'r':'';$('mic').textContent=ch==='r'?'Radio '+S.radio.f+' · micro ouvert':'Micro ouvert · '+VR[VRANGE][1];return}
 if(!DICT){notify('Le vocal n’est pas disponible dans ce navigateur (Chrome ou application Claude requis).','bad');return}
 if(ch==='r'&&!radioOk()){notify(has('radio')?'Allumez votre radio (inventaire ou téléphone).':'Il vous faut une radio.','bad');return}
 pttHeld=ch;dictCh=ch;if(dictOn)return;DICT.start().catch(e=>{pttHeld=null;const c=e&&e.code||'';notify(c==='not_granted'?'Micro refusé : le vocal reste coupé.':'Le vocal n’a pas pu démarrer.','bad')})}
function pttUp(){if(!pttHeld)return;pttHeld=null;if(NETMODE==='p2p'){$('mic').hidden=true;return}if(DICT&&dictOn)DICT.stop().catch(()=>{})}
/* ---------- Admin ---------- */
const ACPERM={bring:'tp',freeze:'freeze',heal:'heal',money:'money',job:'jobs',kick:'kick',ann:'announce',clr:'heal',jail:'freeze'};
let FROZEN=false;
function adminRecv(o,e,by){const a=str(e.a,10),need=ACPERM[a];if(!need||!by||!permsOf(by).includes(need))return;if(e.p!==ME&&e.p!=='*')return;if(!S||mode==='splash')return;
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
function adminSend(p,a,v){if(!ROOM){notify('Le multijoueur n’est pas connecté.','bad');return false}const c={id:uid(),p,a,v,ts:Date.now()};if(NETMODE==='p2p'){if(!ID.priv)return false;signObj(c).then(g=>{S.ac=(S.ac||[]).concat(g).slice(-4)});return true}S.ac=(S.ac||[]).concat(c).slice(-6);return true}
function announce(t,by){const el=$('ann');el.innerHTML='';el.append(document.createTextNode(t));const s=document.createElement('small');s.textContent='Annonce · '+by;el.append(s);el.hidden=false;clearTimeout(announce.t);announce.t=setTimeout(()=>el.hidden=true,9000)}
/* ---------- Présence ---------- */
function pres(){if(!ROOM||mode!=='game'||!S)return;const V=S.veh;
 const o={v:2,n:S.mask?'Individu masqué':myName(),a:S.a,u:duty?1:0,x:+(V?V.x:P.x).toFixed(2),z:+(V?V.z:P.z).toFixed(2),r:+(V?V.r:P.r).toFixed(2),mv:P.spd>5?2:P.spd>0?1:0,w:wanted,j:S.job,hu:P.hands?1:0,cm:coma>0?1:0,
  c:V?{m:V.m.id,k:V.col}:null,m:S.out||null,vq:S.vq||null,tw:S.twOut||null,cf:S.cfOut||null,g:S.gOut||null,ac:S.ac||null,tk:pttHeld||'',tf:S.radio.f,rg:VRANGE,hs:P.house?P.house.id:'',wp:P.weapon||'',am:AIM?1:0,sh:S.shots||0,hit:S.hitOut||null,rd:P.ride?{p:P.ride.peer,s:P.ride.seat}:null,cr:ACT&&ACT.crouch?1:0,ap:ACT&&ACT.pose||'',tl:P.handId||'',dr:MYDROPS.map(d=>[d.id,d.i,d.n,d.x,d.z,Math.max(0,Math.round((d.exp-Date.now())/1000))]),pk:S.pk||[]};
 if(NETMODE==='p2p'){o.id=MYUID||'';P2P.tick++;if(P2P.tick%30===0){const g=Object.values(GRANT).map(x=>x.g).slice(0,40);if(g.length)o.gr=g}}
 ROOM.presence(o).catch(()=>{})}
/* ---------- Connexions ---------- */
(async()=>{if(!haveClaude()){setTimeout(startP2P,0);return}try{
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
/* ===================== Mode site (hors Claude) : multijoueur pair-à-pair + vrai micro ===================== */
let NETMODE=haveClaude()?'claude':'solo';
const CONFIG=Object.assign({adminIds:[],server:'psrp1'},window.PSRP_CONFIG||{});CONFIG.adminIds=(CONFIG.adminIds||[]).map(x=>String(x).toLowerCase());
const HOSTID=(CONFIG.server||'psrp1')+'-host';
const P2P={peer:null,hp:null,host:false,conn:null,clients:new Map(),states:new Map(),ok:false,last:null,roster:[],lost:false,tick:0};
const safeSend=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
/* ---- Identité signée (pour l'admin) ---- */
const ID={};const te=new TextEncoder();
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function fp(k){const h=await crypto.subtle.digest('SHA-256',te.encode(k.x+'.'+k.y));return[...new Uint8Array(h)].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('')}
async function idInit(){try{const alg={name:'ECDSA',namedCurve:'P-256'};let j=LS.get('psrp-key',null);
 if(j&&j.priv&&j.pub){ID.priv=await crypto.subtle.importKey('jwk',j.priv,alg,false,['sign']);ID.pub=j.pub}
 else{const kp=await crypto.subtle.generateKey(alg,true,['sign','verify']);const priv=await crypto.subtle.exportKey('jwk',kp.privateKey),pub=await crypto.subtle.exportKey('jwk',kp.publicKey);LS.set('psrp-key',{priv,pub});ID.priv=kp.privateKey;ID.pub=pub}
 ID.id=await fp(ID.pub);MYUID=ID.id;ISOWNER=CONFIG.adminIds.includes(ID.id);CANEDIT=ISOWNER}catch(e){}}
async function signObj(o){const d=JSON.stringify(o),s=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},ID.priv,te.encode(d));return{d,s:b64(s),k:{x:ID.pub.x,y:ID.pub.y}}}
const VCACHE=new Map();
async function verifyObj(m){try{if(!m||typeof m.d!=='string'||typeof m.s!=='string'||!m.k||m.d.length>2000)return null;if(VCACHE.has(m.s))return VCACHE.get(m.s);
 const k={x:str(m.k.x,100),y:str(m.k.y,100)},key=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:k.x,y:k.y,ext:true},{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,ub64(m.s),te.encode(m.d));const r=ok?{id:await fp(k),o:JSON.parse(m.d)}:null;VCACHE.set(m.s,r);return r}catch(e){return null}}
/* ---- Rôles signés par le fondateur ---- */
const GRANT={};let SEEN=LS.get('psrp-seen',{});
async function ingestGrant(g){const v=await verifyObj(g);if(!v||!CONFIG.adminIds.includes(v.id))return;const o=v.o;if(!o||typeof o!=='object')return;const uid=str(o.uid,32),ts=num(o.ts,0);if(!uid||(o.t!=='role'&&o.t!=='ban'))return;
 const k=o.t[0]+':'+uid;if(GRANT[k]&&GRANT[k].ts>=ts)return;GRANT[k]={o,g,ts};LS.set('psrp-grants',Object.values(GRANT).map(x=>x.g));rebuildCfg()}
function rebuildCfg(){if(NETMODE!=='p2p')return;CFG={ownerId:'',owners:CONFIG.adminIds,roles:{},banned:{}};for(const k in GRANT){const o=GRANT[k].o;if(o.t==='role')CFG.roles[o.uid]={role:ROLES[o.role]?o.role:'joueur',perms:Array.isArray(o.perms)?o.perms.filter(p=>typeof p==='string'):[],name:str(o.n,40)};if(o.t==='ban'&&o.on)CFG.banned[o.uid]={n:str(o.n,40),t:o.ts}}
 PLAYERS={};for(const id in SEEN)PLAYERS[id]={n:str(SEEN[id].n,40),t:num(SEEN[id].t,0)};
 $('padm').hidden=!isStaff();if(MYUID&&isBanned(MYUID)&&mode==='game')kicked('Vous êtes banni de ce serveur.');if(MODAL==='Panneau admin')adminModal()}
async function signGrant(o){if(!ISOWNER||!ID.priv)return false;const g=await signObj({...o,ts:Date.now()});await ingestGrant(g);return true}
let seenW=0;function noteSeen(id,n){if(!id||!n)return;const prev=SEEN[id];if(prev&&prev.n===n&&Date.now()-prev.t<60000)return;SEEN[id]={n,t:Date.now()};const ks=Object.keys(SEEN);if(ks.length>200)delete SEEN[ks.sort((a,b)=>SEEN[a].t-SEEN[b].t)[0]];if(Date.now()-seenW>5000){seenW=Date.now();LS.set('psrp-seen',SEEN)}}
/* ---- Réseau : un joueur devient l'hôte, les autres s'y connectent ---- */
function startP2P(){if(typeof Peer==='undefined'){NETMODE='solo';net('Solo (serveur injoignable)');return}NETMODE='p2p';net('Connexion au serveur…');
 idInit().then(async()=>{for(const g of LS.get('psrp-grants',[]))await ingestGrant(g);rebuildCfg()});
 const p=new Peer(undefined,{debug:0});P2P.peer=p;
 p.on('open',id=>{ME=id;tryHost()});
 p.on('call',c=>voiceAnswer(c));
 p.on('disconnected',()=>{setTimeout(()=>{try{if(p.disconnected&&!p.destroyed)p.reconnect()}catch(e){}},1500)});
 p.on('error',e=>{if(e&&e.type==='network'){P2P.ok=false;netLabel()}});
 ROOM={presence:o=>{P2P.last=o;sendState(o);return Promise.resolve()},connected:()=>P2P.ok,p2p:true};
 setInterval(()=>{const now=Date.now();PEERS.forEach((o,id)=>{if(now-(o.lt||0)>12000)peerDel(id)});if(P2P.host)for(const[id,cl]of P2P.clients)if(now-cl.t>12000){try{cl.c.close()}catch(e){}dropClient(id)}},2000)}
function tryHost(){if(P2P.hp){try{P2P.hp.destroy()}catch(e){}P2P.hp=null}const h=new Peer(HOSTID,{debug:0});P2P.hp=h;
 h.on('open',()=>{P2P.host=true;P2P.ok=true;P2P.conn=null;netLabel();sendRoster()});
 h.on('connection',c=>hostConn(c));
 h.on('error',e=>{if(e&&e.type==='unavailable-id'){try{h.destroy()}catch(_){}if(P2P.hp===h)P2P.hp=null;joinHost()}});
 h.on('disconnected',()=>{setTimeout(()=>{try{if(h.disconnected&&!h.destroyed)h.reconnect()}catch(e){}},1500)})}
function joinHost(){P2P.host=false;const c=P2P.peer.connect(HOSTID,{reliable:true,serialization:'json',metadata:{pid:ME}});P2P.conn=c;
 c.on('open',()=>{P2P.ok=true;netLabel();if(P2P.last)safeSend(c,{t:'st',s:P2P.last})});c.on('data',d=>clientData(d));
 c.on('close',()=>{if(P2P.conn===c)lostHost()});c.on('error',()=>{if(P2P.conn===c)lostHost()});
 setTimeout(()=>{if(P2P.conn===c&&!c.open)lostHost()},9000)}
function lostHost(){if(P2P.lost)return;P2P.lost=true;P2P.ok=false;P2P.conn=null;netLabel();setTimeout(()=>{P2P.lost=false;tryHost()},300+Math.random()*2500)}
function hostConn(c){const pid=str(c.metadata&&c.metadata.pid,64)||c.peer;
 c.on('open',()=>{P2P.clients.set(pid,{c,t:Date.now()});P2P.states.forEach((s,id)=>{if(id!==pid)safeSend(c,{t:'st',id,s})});if(P2P.last)safeSend(c,{t:'st',id:ME,s:P2P.last});sendRoster()});
 c.on('data',d=>{if(!d||typeof d!=='object'||d.t!=='st'||!d.s||typeof d.s!=='object')return;const cl=P2P.clients.get(pid);if(!cl)return;cl.t=Date.now();P2P.states.set(pid,d.s);applyState(pid,d.s);for(const[id,o]of P2P.clients)if(id!==pid)safeSend(o.c,{t:'st',id:pid,s:d.s})});
 c.on('close',()=>dropClient(pid));c.on('error',()=>dropClient(pid))}
function dropClient(pid){if(!P2P.clients.has(pid))return;P2P.clients.delete(pid);P2P.states.delete(pid);peerDel(pid);for(const[,o]of P2P.clients)safeSend(o.c,{t:'bye',id:pid});sendRoster()}
function sendRoster(){const ids=[ME,...P2P.clients.keys()];for(const[,o]of P2P.clients)safeSend(o.c,{t:'roster',ids});P2P.roster=ids;voiceRoster(ids)}
function sendState(o){if(P2P.host){for(const[,cl]of P2P.clients)safeSend(cl.c,{t:'st',id:ME,s:o})}else if(P2P.conn)safeSend(P2P.conn,{t:'st',s:o})}
function clientData(d){if(!d||typeof d!=='object')return;
 if(d.t==='st'){const id=str(d.id,64);if(id&&id!==ME&&d.s&&typeof d.s==='object')applyState(id,d.s)}
 if(d.t==='bye')peerDel(str(d.id,64));
 if(d.t==='roster'&&Array.isArray(d.ids)){const ids=d.ids.slice(0,64).map(x=>str(x,64)).filter(Boolean);P2P.roster=ids;PEERS.forEach((o,id)=>{if(!ids.includes(id))peerDel(id)});voiceRoster(ids)}}
function applyState(id,s){const cid=str(s.id,32)||null;if(cid&&isBanned(cid))return;peerUpd({peer:id,by:cid,kind:'viewer',guest:false,presence:s});if(cid)noteSeen(cid,str(s.n,40));
 if(Array.isArray(s.gr))for(const g of s.gr.slice(0,60))ingestGrant(g)}
/* ---- Vrai vocal : WebRTC, push-to-talk, volume selon la distance, radio par fréquence ---- */
const VOX=new Map();let VSTREAM=null,VGATE=null,MIC=null,micAsk=false;
function voiceInit(){if(VSTREAM||!AC||NETMODE!=='p2p')return;try{const d=AC.createMediaStreamDestination();VGATE=AC.createGain();VGATE.gain.value=0;VGATE.connect(d);VSTREAM=d.stream;
 VOX.forEach(v=>{try{v.c.close()}catch(e){}});VOX.clear();for(const id of P2P.roster)if(id!==ME)callPeer(id)}catch(e){}}
function callPeer(id){if(!VSTREAM||!P2P.peer||VOX.has(id))return;try{const c=P2P.peer.call(id,VSTREAM);if(c)hookCall(id,c)}catch(e){}}
function voiceRoster(ids){if(!VSTREAM)return;for(const id of ids)if(id!==ME&&ME<id)callPeer(id)}
function voiceAnswer(c){voiceInit();try{if(VSTREAM)c.answer(VSTREAM);else c.answer()}catch(e){return}const old=VOX.get(c.peer);if(old&&old.c!==c){try{old.c.close()}catch(e){}}hookCall(c.peer,c)}
function hookCall(id,c){const v={c};VOX.set(id,v);
 c.on('stream',st=>{if(VOX.get(id)!==v||v.src||!AC)return;try{const el=new Audio();el.srcObject=st;el.muted=true;el.play().catch(()=>{});const src=AC.createMediaStreamSource(st),f=AC.createBiquadFilter(),g=AC.createGain();f.type='allpass';g.gain.value=0;src.connect(f);f.connect(g);g.connect(AC.destination);Object.assign(v,{el,src,f,g})}catch(e){}});
 const end=()=>{if(VOX.get(id)===v)VOX.delete(id)};c.on('close',end);c.on('error',end)}
async function micOn(){if(MIC||micAsk||!AC)return;micAsk=true;try{const ms=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});MIC=AC.createMediaStreamSource(ms);MIC.connect(VGATE);notify('Micro activé : maintenez la touche pour parler.','ok')}catch(e){notify('Micro refusé : autorisez le micro pour ce site dans le navigateur.','bad')}micAsk=false}
function voiceFrame(){if(NETMODE!=='p2p'||!AC)return;const n=AC.currentTime,now=performance.now();
 if(VGATE)VGATE.gain.setTargetAtTime(pttHeld&&MIC?1:0,n,.02);
 VOX.forEach((v,id)=>{if(!v.g)return;const o=PEERS.get(id);let vol=0,radio=false;
  if(o&&S&&mode==='game'){const d=Math.hypot(o.x-P.x,o.z-P.z),same=(o.hs||'')===(P.house?P.house.id:'');
   if(o.tk==='p'&&same){const rg=[3,10,25][o.rg==null?1:o.rg];if(d<rg)vol=Math.max(.15,1-d/rg)}
   if(o.tk==='r'&&radioOk()&&o.tf===S.radio.f){vol=.9;radio=true}
   if(o.tk==='r'&&o.lastTk!=='r'&&radio)radioBeep();
   if(vol>0)TALK.set(id,{n:o.name,r:radio?1:0,f:S.radio.f,t:now+400})}
  if(o)o.lastTk=o.tk;
  v.g.gain.setTargetAtTime(vol*SET.vol*(radio?1.3:1),n,.05);const ft=radio?'bandpass':'allpass';if(v.f.type!==ft){v.f.type=ft;if(radio){v.f.frequency.value=1700;v.f.Q.value=.8}}})}
