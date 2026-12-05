/* ===== Monde : ville, quartier résidentiel, campagne, docks, intérieurs ===== */
const N=8,B=80,W=16,H=N*B/2,LANE=3.8;
const RC=i=>-H+i*B;
const F=[[1,0],[0,1],[-1,0],[0,-1]],R=[[0,1],[-1,0],[0,-1],[1,0]];
const XMIN=-H-215,XMAX=H+56,ZB=H+30;
function noiseTex(base,vars,n,rep,sz=256){const t=canvasTex(sz,sz,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.fillStyle=pickA(vars);x.globalAlpha=Math.random()*.5;const r=Math.random()*3+.5;x.fillRect(Math.random()*w,Math.random()*h,r,r)}x.globalAlpha=1});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t}
const ground=new T.Mesh(new T.PlaneGeometry(H+60+1500,3000),new T.MeshLambertMaterial({color:0x4a7a3e,map:noiseTex('#7aa060',['#5d8a48','#8fb56e','#6b8f4f','#a3b878'],5000,300)}));ground.rotation.x=-Math.PI/2;ground.position.set((H+60-1500)/2,-.12,0);ground.receiveShadow=true;scene.add(ground);
const water=new T.Mesh(new T.PlaneGeometry(1400,3000),new T.MeshStandardMaterial({color:0x1d5a85,roughness:.15,metalness:.4}));water.rotation.x=-Math.PI/2;water.position.set(H+60+700,-.3,0);scene.add(water);scene.add(bx(1.2,1.6,3000,'#8a8780',H+59.4,-.9,0));
const asph=new T.Mesh(new T.PlaneGeometry(N*B+W,N*B+W),new T.MeshLambertMaterial({color:0x3a3d42,map:noiseTex('#8a8d92',['#6f7378','#9a9ea3','#5c6065','#a8abb0'],9000,60)}));asph.rotation.x=-Math.PI/2;asph.receiveShadow=true;scene.add(asph);
{const dashTex=canvasTex(64,8,x=>{x.fillStyle='#e9e4cf';x.fillRect(0,0,34,8)});dashTex.wrapS=T.RepeatWrapping;dashTex.repeat.set((N*B)/9,1);const dm=new T.MeshBasicMaterial({map:dashTex,transparent:true,color:0xcfc9b2});
 for(let i=0;i<=N;i++)for(const ax of[0,1]){const m=new T.Mesh(new T.PlaneGeometry(N*B,.32),dm);m.rotation.x=-Math.PI/2;if(ax){m.rotation.z=Math.PI/2;m.position.set(RC(i),.04,0)}else m.position.set(0,.04,RC(i));scene.add(m)}}
const COL=[],XCOL=[];
const cellOf=v=>clamp(Math.floor((v+H)/B),0,N-1);
function addCol(x0,z0,x1,z1,h=40){const cx=(x0+x1)/2,cz=(z0+z1)/2;if(cx<-H||cx>H||cz<-H||cz>H){XCOL.push({x0,z0,x1,z1,h});return}const k=cellOf(cx)*N+cellOf(cz);(COL[k]||(COL[k]=[])).push({x0,z0,x1,z1,h})}
function pushOut(o,r,b){const cx=clamp(o.x,b.x0,b.x1),cz=clamp(o.z,b.z0,b.z1),dx=o.x-cx,dz=o.z-cz,d2=dx*dx+dz*dz;if(d2>=r*r)return 0;
 if(d2>1e-8){const d=Math.sqrt(d2);o.x=cx+dx/d*r;o.z=cz+dz/d*r}else{const l=o.x-b.x0,rr=b.x1-o.x,t=o.z-b.z0,bb=b.z1-o.z,m=Math.min(l,rr,t,bb);if(m===l)o.x=b.x0-r;else if(m===rr)o.x=b.x1+r;else if(m===t)o.z=b.z0-r;else o.z=b.z1+r}return 1}
function collide(o,r){let hit=0;
 if(o.house){const h=o.house;for(const b of h.icol)hit|=pushOut(o,r,b);const hw=h.hw||6.6,hd=h.hd||4.6,x0=h.ox-hw,x1=h.ox+hw,z0=h.oz-hd,z1=h.oz+hd;if(o.x<x0+r){o.x=x0+r;hit=1}if(o.x>x1-r){o.x=x1-r;hit=1}if(o.z<z0+r){o.z=z0+r;hit=1}if(o.z>z1-r){o.z=z1-r;hit=1}return hit}
 const ci=Math.floor((o.x+H)/B),cj=Math.floor((o.z+H)/B);
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){if(i<0||j<0||i>=N||j>=N)continue;const Ls=COL[i*N+j];if(Ls)for(const b of Ls)hit|=pushOut(o,r,b)}
 if(o.x<-H-10||o.x>H+10||o.z<-H-10||o.z>H+10)for(const b of XCOL)hit|=pushOut(o,r,b);
 if(o.x<XMIN){o.x=XMIN;hit=1}if(o.x>XMAX){const j=FISHZ.find(z=>Math.abs(o.z-z)<1.7);if(j==null||r>.6){o.x=XMAX;hit=1}else{if(o.x>JETX){o.x=JETX;hit=1}o.z=clamp(o.z,j-1.25,j+1.25)}}if(o.z<-ZB){o.z=-ZB;hit=1}if(o.z>ZB){o.z=ZB;hit=1}
 return hit}
function inside(x,z,y){const i=Math.floor((x+H)/B),j=Math.floor((z+H)/B);let Ls=(i>=0&&j>=0&&i<N&&j<N)?COL[i*N+j]:XCOL;if(!Ls)return false;for(const b of Ls)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y<b.h+.3)return true;return false}
function slabY(x,z){if(Math.abs(x)>H||Math.abs(z)>H)return 0;const lx=((x+H)%B+B)%B,lz=((z+H)%B+B)%B;return lx>W/2&&lx<B-W/2&&lz>W/2&&lz<B-W/2?.25:0}
/* Immeubles */
/* Façades réalistes : béton, brique, bandeaux vitrés, tours de verre */
function facadeTex(kind){const pat=[...Array(16)].map(()=>Math.random()<.4),bl=[...Array(16)].map(()=>Math.random()),cur=['#e8dcc0','#c9d6e6','#e6c9c9','#d9e6cf','#f2efe6'];
 const draw=lit=>(x,w,h)=>{x.fillStyle=lit?'#000':(kind===1?'#a65a3c':kind===2?'#3c5770':'#fff');x.fillRect(0,0,w,h);
  if(!lit&&kind===1){for(let r=0;r<h;r+=6)for(let c=(r/6)%2?-6:0;c<w;c+=12){x.fillStyle=['#a5553a','#9a4c33','#b0603f','#8f472f'][(r*7+c*3)%4&3];x.fillRect(c+.5,r+.5,11,5)}}
  if(!lit&&kind===0){x.fillStyle='#00000012';for(let i=0;i<=4;i++){x.fillRect(0,i*64-1,w,2);x.fillRect(i*64-1,0,2,h)}}
  for(let k=0;k<16;k++){const i=k%4,j=k>>2,on=pat[k];
   if(kind===2){if(lit){x.fillStyle=on?'#ffe2a0':'#000';x.fillRect(i*64+3,j*64+3,58,58)}else{const g=x.createLinearGradient(0,j*64,0,j*64+64);g.addColorStop(0,'#7f9fbd');g.addColorStop(1,'#2d4560');x.fillStyle=g;x.fillRect(i*64+3,j*64+3,58,58);x.fillStyle='#c9d6e3';x.fillRect(i*64,j*64,64,3);x.fillRect(i*64,j*64,3,64)}continue}
   if(kind===3){const y=j*64+18;if(lit){x.fillStyle=on?'#ffd690':'#000';x.fillRect(i*64,y,64,30)}else{const g=x.createLinearGradient(0,y,0,y+30);g.addColorStop(0,'#8aa5bd');g.addColorStop(1,'#33475a');x.fillStyle=g;x.fillRect(i*64,y,64,30);x.fillStyle='#e9ecef';x.fillRect(i*64,y,3,30)}continue}
   const wx=i*64+14,wy=j*64+12,ww=36,wh=42;
   if(lit){x.fillStyle=on?(bl[k]<.5?'#ffd27a':'#ffe7b8'):'#000';x.fillRect(wx+3,wy+3,ww-6,wh-6);continue}
   x.fillStyle=kind===1?'#f2efe8':'#dfe3e6';x.fillRect(wx-3,wy-3,ww+6,wh+6);
   const g=x.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,'#9db4c8');g.addColorStop(1,'#2e3d4c');x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
   if(bl[k]<.45){x.fillStyle=cur[k%5];x.fillRect(wx,wy,ww,wh*(.25+bl[k]))}
   x.fillStyle=kind===1?'#f2efe8':'#cfd3d6';x.fillRect(wx+ww/2-1,wy,2,wh);x.fillRect(wx-5,wy+wh+2,ww+10,4)}};
 const b=canvasTex(256,256,draw(false)),l=canvasTex(256,256,draw(true));return{b,l,kind}}
const WV=[0,1,1,3,2,2].map(facadeTex);
const roofM=M(0x4a4f57),bmats=[];
const FAC={glass:[],corn:[],awn:[],signs:{},roof:[],tank:[]};let CURB=null;
const SHOPN=['BOULANGERIE','PHARMACIE','TABAC PRESSE','COIFFURE','PIZZERIA','OPTICIEN','FLEURISTE','KEBAB','BOUCHERIE','LIBRAIRIE','CAFÉ','SUSHI','MODE','ÉLECTRO','BIJOUTERIE','AGENCE'];
const AWNC=['#b3262f','#1f5e3a','#244a8a','#d1782f','#5b2a6b','#2a2d33','#c9a227','#16736b'];
function building(x0,z0,x1,z1,h,color){const w=x1-x0,d=z1-z0,tall=h>38,v=tall?(Math.random()<.7?WV[4]:WV[0]):WV[ri(0,3)],b=v.b.clone(),l=v.l.clone();
 for(const t of[b,l]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(w/8)),Math.max(1,Math.round(h/7)));t.needsUpdate=true}
 const m=v.kind===2?new T.MeshStandardMaterial({color:0xbfd0de,map:b,emissive:0xffffff,emissiveMap:l,emissiveIntensity:0,metalness:.6,roughness:.18}):new T.MeshLambertMaterial({color:v.kind===1?0xffffff:color,map:b,emissive:0xffffff,emissiveMap:l,emissiveIntensity:0});bmats.push(m);
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),[m,m,roofM,roofM,m,m]);mesh.position.set((x0+x1)/2,h/2+.25,(z0+z1)/2);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);addCol(x0,z0,x1,z1,h);
 const cx=(x0+x1)/2,cz=(z0+z1)/2;FAC.corn.push({x:cx,z:cz,w:w+.5,d:d+.5,y:h+.5});
 if(Math.random()<.7)for(let k=ri(1,3);k>0;k--)FAC.roof.push({x:cx+rand(-w*.3,w*.3),z:cz+rand(-d*.3,d*.3),y:h+.25,s:rand(1.5,3.5)});
 if(h>16&&Math.random()<.35)FAC.tank.push({x:cx+rand(-w*.25,w*.25),z:cz+rand(-d*.25,d*.25),y:h+.25});
 if(CURB&&!tall){FAC.glass.push({x:cx,z:cz,w:w+.14,d:d+.14});
  const sides=[];if(z0-CURB.z0<7)sides.push([cx,z0,0,-1,w]);if(CURB.z1-z1<7)sides.push([cx,z1,0,1,w]);if(x0-CURB.x0<7)sides.push([x0,cz,-1,0,d]);if(CURB.x1-x1<7)sides.push([x1,cz,1,0,d]);
  for(const[sx,sz,fx,fz,len]of sides){if(Math.random()<.2)continue;const c=pickA(AWNC);FAC.awn.push({x:sx+fx*.8,z:sz+fz*.8,len:len*.7,rx:fx!==0,c});
   const nm=pickA(SHOPN);(FAC.signs[nm]||(FAC.signs[nm]=[])).push({x:sx+fx*.09,z:sz+fz*.09,ry:Math.atan2(fx,fz)})}}
 return mesh}
const BCOL=[0xb8b2a6,0x9aa5b1,0xc9b79c,0x8c96a0,0xd2c4b0,0x7f8c8d,0xa3988a,0xbfc6cc,0xc7a98f,0x93a3a8];
const PL=[
 {id:'conc',n:'Concession Premium Auto',s:'C',c:'#2f6fde',b:[1,1],col:0x2f6fde,h:8,mk:[['conc','Parler au concessionnaire',0]]},
 {id:'sup1',n:'Supérette 24/7',s:'S',c:'#2ea043',b:[5,1],col:0x2ea043,h:7,mk:[['enter','Entrer dans la supérette',0]]},
 {id:'sup2',n:'Supérette 24/7',s:'S',c:'#2ea043',b:[2,6],col:0x2ea043,h:7,mk:[['enter','Entrer dans la supérette',0]]},
 {id:'bank',n:'Banque Centrale',s:'$',c:'#c9a227',b:[4,4],col:0xc9a227,h:16,mk:[['atm','Distributeur de billets',-9],['enter','Entrer dans la banque',0]]},
 {id:'pol',n:'Commissariat',s:'P',c:'#3b63d1',b:[6,3],col:0x23408e,h:12,mk:[['duty','Prise de service',0]]},
 {id:'hop',n:'Hôpital Sainte-Claire',s:'H',c:'#e5484d',b:[1,5],col:0xe9eef2,h:20,mk:[['heal','Accueil des urgences',0]]},
 {id:'job',n:'Pôle Emploi',s:'E',c:'#d1782f',b:[3,3],col:0xd1782f,h:9,mk:[['job','Conseiller emploi',0]]},
 {id:'cloth',n:'Boutique Mode',s:'T',c:'#c2477a',b:[2,2],col:0xc2477a,h:7,mk:[['cloth','Cabine d’essayage',0]]},
 {id:'hard',n:'Quincaillerie',s:'Q',c:'#a86b32',b:[6,6],col:0x8a5a2b,h:7,mk:[['hard','Parler au vendeur',0]]},
 {id:'lav',n:'Laverie Bulles d’Or',s:'L',c:'#4fb3c6',b:[5,6],col:0x4fb3c6,h:6,mk:[['laund','Porte de service',12]]},
 {id:'arm',n:'Armurerie Calibre',s:'A',c:'#9aa3ad',b:[2,4],col:0x3d4249,h:8,mk:[['armshop','Comptoir de l’armurerie',0]]},
 {id:'burger',n:'Burger du Port',s:'B',c:'#e2702c',b:[3,5],col:0xe2702c,h:7,room:'burger',mk:[['enter','Entrer au Burger du Port',0]]},
 {id:'bar',n:'Bar Le Comptoir',s:'b',c:'#8a3a5a',b:[5,4],col:0x5a2a3a,h:7,room:'bar',mk:[['enter','Entrer au Bar Le Comptoir',0]]},
 {id:'bijou',n:'Bijouterie Diamant',s:'◆',c:'#59d0e6',b:[4,2],col:0x1d2a33,h:9,room:'jewel',mk:[['enter','Entrer dans la bijouterie',0]]},
 {id:'park',n:'Parc Central',s:'',c:'#4f8a3f',b:[4,3],park:1,mk:[]}
];
const PLACE={},SPEC={};PL.forEach(p=>{PLACE[p.id]=p;SPEC[p.b[0]+','+p.b[1]]=p});
const RES=[[0,2],[0,3],[0,4],[0,5],[0,6],[0,7]];RES.forEach(b=>SPEC[b[0]+','+b[1]]={res:1,c:'#7fae6a'});
const MK=[],HOUSES=[],ROOMS=[],CONTS=[],STREET=[],POI=[];
const ringG=new T.RingGeometry(.75,1.05,32),chevG=new T.ConeGeometry(.28,.5,4);
function marker(x,z,color,y=.25){const g=new T.Group();const r=new T.Mesh(ringG,new T.MeshBasicMaterial({color,transparent:true,opacity:.85,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(r);
 const c=new T.Mesh(chevG,new T.MeshBasicMaterial({color}));c.rotation.x=Math.PI;c.position.y=1.4;g.add(c);g.userData.c=c;g.position.set(x,y,z);scene.add(g);return g}
const MKC={smash:0xff4d5a,fish:0x4aa3ff,fishsell:0x3ddc84,sawmill:0x3ddc84,foundry:0x3ddc84,dump:0x3ddc84,enter:0x4aa3ff,armshop:0x3ddc84,cont:0xffc83d,shop:0x3ddc84,hard:0x3ddc84,rob:0xff4d5a,vault:0xff4d5a,atm:0x4aa3ff,conc:0x4aa3ff,duty:0x4aa3ff,heal:0x4aa3ff,job:0xffc83d,cloth:0xf1a7c1,laund:0xff4d5a,dealer:0xff4d5a,house:0x4aa3ff,stash:0xffc83d,wardrobe:0xf1a7c1,exit:0x4aa3ff};
function addMk(x,z,t,l,o={}){const m={x,z,t,l,...o,g:marker(x,z,MKC[t]||0xffffff,o.y==null?.25:o.y)};MK.push(m);return m}
const swM=new T.MeshLambertMaterial({color:0xb4b2ab,map:(()=>{const t=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#e6e3dc';x.fillRect(0,0,w,h);x.strokeStyle='#c2beb5';x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}for(let i=0;i<500;i++){x.fillStyle=Math.random()<.5?'#d4d0c8':'#efece6';x.fillRect(Math.random()*w,Math.random()*h,2,2)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(24,24);return t})()}),grassM=M(0x4f8a3f),lampPos=[],showroom=[];
const HCOL=['#e8dcc4','#d6e2e8','#f0d9c8','#dfe8d2','#e8d2d8','#f2ecd8','#cdd9e6'];
const winM=new T.MeshStandardMaterial({color:0x1a2633,roughness:.1,metalness:.6,emissive:0xffcf7a,emissiveIntensity:0}),frameM=M('#f4f4f2'),doorM=M('#6b4a33');
const HWIN=[];
function house(cx,fz,face,k){const z0=face>0?fz-14:fz,z1=face>0?fz:fz+14,cz=(z0+z1)/2;const col=pickA(HCOL);
 const w=bx(14,5,14,M(col),cx,.25+2.5,cz);scene.add(w);addCol(cx-7,z0,cx+7,z1,8.5);
 const roof=new T.Mesh(geo('roof',()=>new T.ConeGeometry(10.6,3.4,4)),M(pickA(['#7a3b2e','#4a4f57','#5c3a2a','#30363d'])));roof.rotation.y=Math.PI/4;roof.position.set(cx,.25+5+1.7,cz);roof.castShadow=true;scene.add(roof);
 scene.add(bx(1,2.2,1,'#6b4a33',cx+4,.25+6.2,cz-face*2));
 const fz2=fz+face*.06;
 const door=bx(1.4,2.4,.12,doorM,cx,.25+1.2,fz2);scene.add(door);scene.add(bx(.08,.08,.1,'#d9b44a',cx+.5,.25+1.2,fz2+face*.06));
 for(const dx of[-4.2,4.2]){scene.add(bx(2.4,1.7,.14,frameM,cx+dx,.25+2.6,fz2));const g=bx(2.1,1.4,.16,winM,cx+dx,.25+2.6,fz2+face*.01);scene.add(g)}
 scene.add(bx(2.4,1.4,.14,frameM,cx,.25+4.1,fz2));scene.add(bx(2.1,1.1,.16,winM,cx,.25+4.1,fz2+face*.01));
 const lawn=bx(14,.06,9,'#5c9a48',cx,.28,fz+face*5.5);lawn.castShadow=false;scene.add(lawn);
 scene.add(bx(1.6,.08,9,'#b9b3a6',cx,.3,fz+face*5.5));
 scene.add(bx(.25,1.1,.25,'#3a3f46',cx+5.5,.8,fz+face*9.5));scene.add(bx(.5,.35,.6,'#c3262f',cx+5.5,1.45,fz+face*9.5));
 const h={id:'h'+k,n:'Maison n°'+(k+1),price:40000+((k*7919)%9)*9000,x:cx,z:fz+face*3.2,face,owner:null,ownerName:''};
 h.sign=textSprite('À VENDRE · '+fmt(h.price),{sx:4.4,size:44,color:'#ffd23d'});h.sign.position.set(cx-3.2,2.8,fz+face*8.6);scene.add(h.sign);
 h.mk=addMk(h.x,h.z,'house',h.n,{h});HOUSES.push(h)}
let hk=0;
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 const x0=RC(i)+W/2,x1=RC(i+1)-W/2,z0=RC(j)+W/2,z1=RC(j+1)-W/2,cx=(x0+x1)/2;
 const p=SPEC[i+','+j];
 const slab=bx(x1-x0,.25,z1-z0,p&&p.park?grassM:swM,cx,.125,(z0+z1)/2);slab.castShadow=false;scene.add(slab);
 lampPos.push([x0+1.2,z0+1.2],[x1-1.2,z0+1.2],[x0+1.2,z1-1.2],[x1-1.2,z1-1.2]);
 if(!p){CURB={x0:x0+5,z0:z0+5,x1:x1-5,z1:z1-5};STREET.push({x0,z0,x1,z1});const dc=Math.hypot(cx,(z0+z1)/2)/H,maxH=14+(1-clamp(dc,0,1))*70,a0=x0+5,a1=x1-5,b0=z0+5,b1=z1-5,r=Math.random();
  const lots=r<.3?[[a0,b0,a1,b1]]:r<.65?(Math.random()<.5?[[a0,b0,(a0+a1)/2-2,b1],[(a0+a1)/2+2,b0,a1,b1]]:[[a0,b0,a1,(b0+b1)/2-2],[a0,(b0+b1)/2+2,a1,b1]]):[[a0,b0,(a0+a1)/2-2,(b0+b1)/2-2],[(a0+a1)/2+2,b0,a1,(b0+b1)/2-2],[a0,(b0+b1)/2+2,(a0+a1)/2-2,b1],[(a0+a1)/2+2,(b0+b1)/2+2,a1,b1]];
  for(const[l0,m0,l1,m1]of lots)building(l0+rand(0,2),m0+rand(0,2),l1-rand(0,2),m1-rand(0,2),rand(9,maxH),pickA(BCOL));CURB=null;continue}
 if(p.res){for(const hx of[x0+16,x1-16]){house(hx,z1-16,1,hk++);house(hx,z0+16,-1,hk++)}
  const tm=M(0x5b3a22),fm=M(0x2f7a35);for(const tz of[(z0+z1)/2])for(const tx of[x0+3,x1-3,cx]){scene.add(bx(.4,2.6,.4,tm,tx,1.55,tz));const f=mesh(sphG(1.8,10,8),fm,tx,4.2,tz);scene.add(f)}continue}
 p.x0=x0;p.x1=x1;p.z0=z0;p.z1=z1;p.cx=cx;
 if(p.park){const tm=M(0x5b3a22),fm=M(0x2f7a35);for(let k=0;k<22;k++){const tx=rand(x0+4,x1-4),tz=rand(z0+4,z1-4);if(Math.hypot(tx-cx,tz-(z0+z1)/2)<9)continue;scene.add(bx(.5,3,.5,tm,tx,1.75,tz));const f=new T.Mesh(geo('pine',()=>new T.ConeGeometry(2.2,5,7)),fm);f.position.set(tx,5.2,tz);f.castShadow=true;scene.add(f);addCol(tx-.3,tz-.3,tx+.3,tz+.3,8)}
  const fo=new T.Mesh(new T.CylinderGeometry(5,5.4,1,24),M(0xb9b6ad));fo.position.set(cx,.75,(z0+z1)/2);fo.receiveShadow=true;scene.add(fo);const wa=new T.Mesh(new T.CylinderGeometry(4.4,4.4,.1,24),new T.MeshStandardMaterial({color:0x3f8fd8,roughness:.1,metalness:.3}));wa.position.set(cx,1.25,(z0+z1)/2);scene.add(wa);addCol(cx-4.5,(z0+z1)/2-4.5,cx+4.5,(z0+z1)/2+4.5,1.3);continue}
 const bz0=z0+5,bz1=z0+32;
 if(p.id==='conc'){const g=new T.Mesh(new T.BoxGeometry(44,7,26),new T.MeshStandardMaterial({color:0xa9d8ff,transparent:true,opacity:.22,roughness:.05,metalness:.5}));g.position.set(cx,3.75,(bz0+bz1)/2);scene.add(g);scene.add(bx(44.4,.6,26.4,0x22303d,cx,7.4,(bz0+bz1)/2));scene.add(bx(44,.05,26,'#d9dde2',cx,.28,(bz0+bz1)/2));addCol(cx-22,bz0,cx+22,bz1,7.5);
  showroom.push([cx-13,(bz0+bz1)/2],[cx,(bz0+bz1)/2],[cx+13,(bz0+bz1)/2]);p.spawn={x:cx-14,z:z0+50,r:Math.PI/2}}
 else{building(cx-20,bz0,cx+20,bz1,p.h,p.col);scene.add(bx(5,3.4,.3,0x161b22,cx,1.95,bz1+.1))}
 const sign=new T.Mesh(new T.PlaneGeometry(18,2.6),new T.MeshBasicMaterial({map:canvasTex(640,92,(x,w,h)=>{x.fillStyle='#0c1118';x.fillRect(0,0,w,h);x.fillStyle=p.c;x.fillRect(0,0,14,h);x.font='700 58px Rajdhani, sans-serif';x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(p.n.toUpperCase(),w/2+7,h/2+3,w-40)})}));
 sign.position.set(cx,Math.min(p.h-1.6,(p.id==='conc'?9:5.5)),bz1+(p.id==='conc'?.5:.12));scene.add(sign);
 if(p.id!=='lav'){const lab=textSprite(p.n,{sx:22,size:56,color:p.c==='#e5484d'?'#ff8a8f':'#fff'});lab.position.set(cx,(p.id==='conc'?8:p.h)+5,(bz0+bz1)/2);scene.add(lab)}
 for(const[t,l,dx]of p.mk){const x=cx+dx,z=bz1+3.2;const m=addMk(x,z,t,l,{p});if(t==='enter')ROOMS.push(m.room={id:'r'+p.id,n:p.n,kind:p.room||(p.id==='bank'?'bank':'sup'),p,x,z:bz1+2.2,face:1})}
 if(p.id==='lav'){MK[MK.length-1].z=bz0-2.5;MK[MK.length-1].x=cx+12;MK[MK.length-1].g.position.set(cx+12,.25,bz0-2.5);addMk(cx-8,bz1+3.2,'shop','Distributeur de lessive',{p,fake:1})}
 if(p.id==='pol'){p.jail={x:cx+15,z:z0+46};const bm=M(0x2b2f36);for(let k=-3;k<=3;k++){scene.add(bx(.12,3,.12,bm,p.jail.x+k*.7,1.75,p.jail.z+2.2));scene.add(bx(.12,3,.12,bm,p.jail.x+k*.7,1.75,p.jail.z-2.2));scene.add(bx(.12,3,.12,bm,p.jail.x-2.2,1.75,p.jail.z+k*.7));scene.add(bx(.12,3,.12,bm,p.jail.x+2.2,1.75,p.jail.z+k*.7))}scene.add(bx(4.6,.15,4.6,bm,p.jail.x,3.3,p.jail.z));p.spawn={x:cx-12,z:z0+50,r:Math.PI/2}}
 if(p.id==='hop'){p.spawn={x:cx,z:z0+42,r:0};const cr=M(0xe5484d,null,{emissive:0x551111});scene.add(bx(4,1.2,.3,cr,cx,p.h-2,bz1+.2));scene.add(bx(1.2,4,.3,cr,cx,p.h-2,bz1+.2))}
 if(p.id==='job')p.spawn={x:cx,z:z0+44,r:0};
}
const SPAWN=PLACE.job.spawn;
let bulbM;{const poleG=new T.CylinderGeometry(.08,.12,6,6);poleG.translate(0,3.25,0);const bulbG=new T.SphereGeometry(.3,8,6);bulbG.translate(0,6.35,0);
 const poles=new T.InstancedMesh(poleG,M(0x2a2f36),lampPos.length);bulbM=new T.MeshLambertMaterial({color:0x444444,emissive:0xffd9a0,emissiveIntensity:0});const bulbs=new T.InstancedMesh(bulbG,bulbM,lampPos.length);
 const mt=new T.Matrix4();lampPos.forEach(([x,z],k)=>{mt.makeTranslation(x,0,z);poles.setMatrixAt(k,mt);bulbs.setMatrixAt(k,mt)});scene.add(poles,bulbs)}
/* Campagne : champ */
const FIELD={x0:-H-195,x1:-H-85,z0:-55,z1:55};
{const dirt=new T.Mesh(new T.PlaneGeometry(FIELD.x1-FIELD.x0+10,FIELD.z1-FIELD.z0+10),M('#6b5236'));dirt.rotation.x=-Math.PI/2;dirt.position.set((FIELD.x0+FIELD.x1)/2,-.06,0);dirt.receiveShadow=true;scene.add(dirt);
 const road=new T.Mesh(new T.PlaneGeometry(FIELD.x1-(-H-8)+4,9),M('#7a6448'));road.rotation.x=-Math.PI/2;road.position.set((FIELD.x1-H-8)/2,-.05,0);road.receiveShadow=true;scene.add(road);
 const pl=[];for(let x=FIELD.x0+3;x<FIELD.x1-3;x+=2.6)for(let z=FIELD.z0+3;z<FIELD.z1-3;z+=3.2)if(Math.abs(z)>6)pl.push([x+rand(-.3,.3),z+rand(-.3,.3)]);
 const g=new T.IcosahedronGeometry(.55,1),im=new T.InstancedMesh(g,M('#3f8f3a'),pl.length),mt=new T.Matrix4(),q=new T.Quaternion(),sc=new T.Vector3(),ps=new T.Vector3();
 pl.forEach(([x,z],k)=>{const s=rand(.8,1.3);sc.set(s,s*1.3,s);ps.set(x,.55*s,z);q.setFromAxisAngle(new T.Vector3(0,1,0),rand(0,6));mt.compose(ps,q,sc);im.setMatrixAt(k,mt)});im.castShadow=true;scene.add(im);
 const barn=bx(16,7,11,'#8e2f25',-H-60,3.5,-24);scene.add(barn);addCol(-H-68,-29.5,-H-52,-18.5,8);const br=new T.Mesh(new T.CylinderGeometry(5.8,5.8,16,3,1,false),M('#3a3f46'));br.rotation.z=Math.PI/2;br.rotation.y=0;br.position.set(-H-60,7.6,-24);br.scale.set(1,1,1.05);scene.add(br);
 for(let k=0;k<40;k++){const z=rand(-ZB,ZB),x=rand(XMIN,-H-20);if(x>FIELD.x0-8&&x<FIELD.x1+8&&Math.abs(z)<65)continue;if(Math.abs(z)<8)continue;scene.add(bx(.5,3,.5,M(0x5b3a22),x,1.5,z));const f=mesh(sphG(2,10,8),M(0x2f6a30),x,4.2,z);scene.add(f)}
 addMk((FIELD.x0+FIELD.x1)/2,8,'job','Panneau : champ privé',{y:0,fake:2})}
const inField=(x,z)=>x>FIELD.x0&&x<FIELD.x1&&z>FIELD.z0&&z<FIELD.z1&&Math.abs(z)>4;
/* Docks */
const DEALER={x:H+44,z:126};
{const dock=new T.Mesh(new T.PlaneGeometry(XMAX-H-8+4,2*ZB),M('#77797c'));dock.rotation.x=-Math.PI/2;dock.position.set((H+8+XMAX)/2+2,-.04,0);dock.receiveShadow=true;scene.add(dock);
 const cc=['#b23a2e','#2c6fbf','#e2b13c','#5d6d7e','#2e8b57','#c96a2b'];
 for(let z=-ZB+20;z<ZB-20;z+=16){if(Math.abs(z-DEALER.z)<12)continue;for(let x=H+18;x<XMAX-6;x+=10){if(Math.random()<.3)continue;const lv=ri(1,3);for(let k=0;k<lv;k++){const c=bx(6.5,2.6,12,M(pickA(cc)),x,1.3+k*2.6,z);scene.add(c)}addCol(x-3.25,z-6,x+3.25,z+6,lv*2.6);
  if(Math.random()<.4&&z+7.5<ZB){const dm=M('#2a2d33');scene.add(bx(6.3,2.4,.08,M('#3a3f46'),x,1.3,z+6.04));for(const dx of[-1.2,1.2])scene.add(bx(.08,2.3,.12,dm,x+dx,1.3,z+6.1));scene.add(bx(.25,.3,.15,M('#d9b44a'),x,1.3,z+6.15));CONTS.push(addMk(x,z+7.4,'cont','Découper le cadenas du conteneur',{y:0,cid:'c'+CONTS.length}))}}}
 const crane=new T.Group();crane.position.set(XMAX-3,0,-60);[-3,3].forEach(s=>crane.add(bx(.8,24,.8,'#e2a12c',0,12,s)));crane.add(bx(.8,.8,30,'#e2a12c',0,24,8));scene.add(crane)}
/* Bateaux au large */
for(let k=0;k<10;k++){const z=rand(-H,H),x=H+120+rand(0,300);scene.add(bx(rand(8,16),rand(2,4),rand(30,60),pickA([0xb23a2e,0x2c6fbf,0xe2b13c,0x5d6d7e]),x,.6,z))}
const beam=new T.Mesh(new T.CylinderGeometry(.7,.7,80,12,1,true),new T.MeshBasicMaterial({color:0xffd23d,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide}));beam.position.y=40;beam.visible=false;scene.add(beam);
const delivMk=marker(0,0,0xffc83d);delivMk.visible=false;
/* Intérieurs des maisons (construits à la demande) */
function woodTex(){return PT.wood||(PT.wood=(()=>{const t=canvasTex(128,128,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#8a5e3b':'#93663f';x.fillRect(0,i*16,w,16);x.fillStyle='rgba(0,0,0,.08)';x.fillRect(ri(0,100),i*16,2,16)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,3);return t})())}
function buildInterior(h){if(h.ox)return;const idx=HOUSES.indexOf(h),ox=9000+idx*60,oz=9000;h.ox=ox;h.oz=oz;h.icol=[];const g=new T.Group();scene.add(g);
 const add=(w,hh,d,m,x,y,z,col)=>{const o=bx(w,hh,d,m,ox+x,y,oz+z);g.add(o);if(col)h.icol.push({x0:ox+x-w/2,x1:ox+x+w/2,z0:oz+z-d/2,z1:oz+z+d/2,h:hh})};
 const fl=new T.Mesh(new T.PlaneGeometry(14,10),new T.MeshLambertMaterial({map:woodTex()}));fl.rotation.x=-Math.PI/2;fl.position.set(ox,.01,oz);fl.receiveShadow=true;g.add(fl);
 const wm=M('#ece6da');add(14.4,3.2,.2,wm,0,1.6,-5.1);add(.2,3.2,10.4,wm,-7.1,1.6,0);add(.2,3.2,10.4,wm,7.1,1.6,0);add(5.6,3.2,.2,wm,-4.4,1.6,5.1);add(5.6,3.2,.2,wm,4.4,1.6,5.1);add(3.2,.8,.2,wm,0,2.8,5.1);
 add(4,1.6,.08,winM,-3,1.8,-4.98);add(1.4,2.3,.1,doorM,0,1.15,5.05);
 const rug=new T.Mesh(new T.PlaneGeometry(4,2.8),M('#7a2e3a'));rug.rotation.x=-Math.PI/2;rug.position.set(ox-3,.02,oz+.5);g.add(rug);
 const sof=M('#3d4a5c');add(3.4,.5,1,sof,-3,.45,-3.6,1);add(3.4,.6,.3,sof,-3,.95,-4.05);add(.3,.7,1,sof,-4.75,.6,-3.6);add(.3,.7,1,sof,-1.25,.6,-3.6);
 add(1.6,.45,.8,M('#5a3e2b'),-3,.25,-1.6,1);add(2.4,1.4,.08,M('#0c0c0c'),-3,1.6,4.92);add(2.6,.5,.45,M('#2c2f35'),-3,.25,4.7,1);
 const bed=M('#f2efe8');add(2.2,.5,3,M('#5a3e2b'),4.6,.3,-3.4,1);add(2.1,.25,2.9,bed,4.6,.65,-3.4);add(1.6,.18,.5,M('#ffffff'),4.6,.85,-4.5);add(2.12,.08,1.8,M('#2d5fb8'),4.6,.82,-2.9);
 add(.6,2.2,3.2,M('#7a5a40'),6.7,1.1,1.5,1);add(.6,.9,3.6,M('#d8d4cc'),-6.7,.45,1.8,1);add(.7,1.9,.7,M('#c9ced6'),-6.65,.95,-.6,1);
 add(.5,.6,.5,M('#8a5a2b'),1.5,.3,-4.4,1);const pl=mesh(sphG(.5,10,8),M('#2f7a35'),ox+6.4,1.2,oz+4.3);g.add(pl);add(.5,.6,.5,M('#e2e2e2'),6.4,.3,4.3,1);
 add(1.2,.7,.7,M('#6b4a33'),2.6,.35,-4.4,1);
 h.mkI=[addMk(ox+2.6,oz-3.4,'stash','Ouvrir le coffre',{h,y:0}),addMk(ox+6.0,oz+1.5,'wardrobe','Garde-robe',{h,y:0}),addMk(ox,oz+4.2,'exit','Sortir de la maison',{h,y:0})];
 h.spawn={x:ox,z:oz+3,r:Math.PI}}

/* Intérieurs de la supérette et de la banque */
function buildRoom(r){if(r.ox)return;const k=ROOMS.indexOf(r),ox=9000+k*90,oz=9400;r.ox=ox;r.oz=oz;r.icol=[];const bank=r.kind==='bank',food=r.kind==='burger'||r.kind==='bar',hw=bank?11:food?9:8,hd=bank?8:6;r.hw=hw-.4;r.hd=hd-.4;const g=new T.Group();scene.add(g);
 const add=(w,h,d,m,x,y,z,col)=>{const o=bx(w,h,d,m,ox+x,y,oz+z);g.add(o);if(col)r.icol.push({x0:ox+x-w/2,x1:ox+x+w/2,z0:oz+z-d/2,z1:oz+z+d/2,h});return o};
 const tk=r.kind==='burger'?'B':bank;const tile=r.kind==='bar'?woodTex():r.kind==='jewel'?marbleTex():PT['tile'+tk]||(PT['tile'+tk]=(()=>{const t=canvasTex(128,128,(x,w,h)=>{x.fillStyle=bank?'#e8e2d6':'#dfe3e6';x.fillRect(0,0,w,h);if(tk==='B'){for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2){x.fillStyle='#9c2a30';x.fillRect(i*32,j*32,32,32)}}x.strokeStyle=bank?'#c9bfae':'#b9c0c6';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(tk==='B'?hw:hw/2,tk==='B'?hd:hd/2);return t})());
 const fl=new T.Mesh(new T.PlaneGeometry(hw*2,hd*2),new T.MeshLambertMaterial({map:tile,color:r.kind==='bar'?0x8a6a55:0xffffff}));fl.rotation.x=-Math.PI/2;fl.position.set(ox,.01,oz);fl.receiveShadow=true;g.add(fl);
 const wm=M(bank?'#d9cfbd':r.kind==='jewel'?'#1c2229':r.kind==='bar'?'#5a3a2e':r.kind==='burger'?'#f2e6d0':'#eef0f2');add(hw*2+.4,3.6,.2,wm,0,1.8,-hd-.1);add(.2,3.6,hd*2+.4,wm,-hw-.1,1.8,0);add(.2,3.6,hd*2+.4,wm,hw+.1,1.8,0);add(hw-1.4,3.6,.2,wm,-(hw+1.4)/2,1.8,hd+.1);add(hw-1.4,3.6,.2,wm,(hw+1.4)/2,1.8,hd+.1);add(2.8,1.2,.2,wm,0,3,hd+.1);
 add(2.6,2.4,.06,winM,0,1.2,hd+.12);
 if(food)foodRoom(r,add,g,ox,oz,hw,hd);
 else if(r.kind==='jewel')jewelRoom(r,add,g,ox,oz,hw,hd);
 else if(!bank){const cols=['#c3262f','#2d5fb8','#e2b13c','#2e8b57','#e27330','#f4f4f2'];
  for(const z of[-2.6,.2])for(const x of[-5,-1.6]){add(3,1.6,.9,M('#9aa3ad'),x,.8,z,1);for(let i=0;i<6;i++)for(let j=0;j<2;j++)add(.38,.32,.3,M(pickA(cols)),x-1.2+i*.48,.55+j*.55,z+.32)}
  add(hw*2-1,2.2,.6,M('#1b2a36'),0,1.1,-hd+.35,1);for(let i=0;i<7;i++)add(.05,2,.62,M('#c9ced6'),-hw+1.5+i*2.2,1.1,-hd+.36);
  add(1,1.05,4,M('#6b4a33'),5,.52,1,1);add(.4,.3,.4,M('#2a2d33'),5,1.2,2.2);add(.3,.2,.3,M('#3ddc84'),5,1.35,2.2);
  r.clerk=buildChar({...randA(),top:2,tc:7,tpat:0,hat:1,hatc:7,gl:0,bag:0});r.clerk.position.set(ox+6.2,0,oz+1);r.clerk.rotation.y=-Math.PI/2;g.add(r.clerk);
  r.mkI=[addMk(ox+3.8,oz-.2,'shop','Faire ses courses',{room:r,y:0}),addMk(ox+3.8,oz+2.2,'rob','Braquer la caisse',{room:r,p:r.p,y:0}),addMk(ox,oz+hd-1,'exit','Sortir',{h:r,y:0})]}
 else{const marb=M('#3a3f46');for(const x of[-7,-3.5,0,3.5,7])add(.7,3.6,.7,M('#cfc6b4'),x,1.8,2.5,1);
  add(16,1.1,.7,M('#6b4a33'),-1.5,.55,-3.2,1);for(let i=0;i<5;i++)add(.05,1.1,.7,M('#c9a227'),-9+i*3.4,1.65,-3.2);add(16,1.1,.04,new T.MeshStandardMaterial({color:0x9fd3ff,transparent:true,opacity:.25,roughness:.05}),-1.5,1.65,-3.2);
  for(const x of[-6,-1,4]){const e=buildChar({...randA(),top:9,tc:4,tc2:7,tpat:0,hat:0,bag:0});e.position.set(ox+x,0,oz-4.4);g.add(e)}
  add(3.4,3.4,.4,marb,8.2,1.7,-hd+.2,1);const vd=new T.Mesh(new T.CylinderGeometry(1.5,1.5,.35,32),new T.MeshStandardMaterial({color:0xb9bec6,metalness:.9,roughness:.3}));vd.rotation.x=Math.PI/2;vd.position.set(ox+8.2,1.7,oz-hd+.55);g.add(vd);
  for(let i=0;i<6;i++){const sp=new T.Mesh(BOXG,M('#7d838c'));sp.scale.set(.12,1.1,.12);sp.position.set(ox+8.2,1.7,oz-hd+.75);sp.rotation.z=i*Math.PI/3;g.add(sp)}
  add(.8,1.6,.6,M('#2a2d33'),-hw+.5,.8,1,1);add(.5,.35,.05,M('#3ddc84'),-hw+.92,1.2,1);
  r.mkI=[addMk(ox+8.2,oz-hd+2.1,'vault','Salle des coffres',{p:r.p,room:r,y:0}),addMk(ox-hw+1.8,oz+1,'atm','Distributeur de billets',{y:0}),addMk(ox,oz+hd-1,'exit','Sortir',{h:r,y:0})]}
 r.spawn={x:ox,z:oz+hd-1.8,r:Math.PI}}
/* ===================== Détails de ville (instanciés pour rester fluides) ===================== */
const _o3=new T.Object3D();
function IM(geo,mat,arr,set,cast=true){if(!arr.length)return null;const m=new T.InstancedMesh(geo,mat,arr.length);const c=new T.Color();
 arr.forEach((a,i)=>{_o3.position.set(0,0,0);_o3.rotation.set(0,0,0);_o3.scale.set(1,1,1);set(a,_o3);_o3.updateMatrix();m.setMatrixAt(i,_o3.matrix);if(a.c)m.setColorAt(i,c.set(a.c))});
 m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m}
const shopGlassM=new T.MeshStandardMaterial({color:0x1d2a36,roughness:.08,metalness:.7,emissive:0xffd9a0,emissiveIntensity:0});
IM(BOXG,shopGlassM,FAC.glass,(a,o)=>{o.position.set(a.x,.25+2,a.z);o.scale.set(a.w,4,a.d)},false);
IM(BOXG,M('#5b6068'),FAC.corn,(a,o)=>{o.position.set(a.x,a.y,a.z);o.scale.set(a.w,.5,a.d)});
IM(BOXG,M('#ffffff'),FAC.awn,(a,o)=>{o.position.set(a.x,4.55,a.z);o.scale.set(a.rx?1.6:a.len,.14,a.rx?a.len:1.6);if(a.rx)o.rotation.z=a.x>0?-.18:.18;else o.rotation.x=a.z>0?.18:-.18});
IM(BOXG,M('#8d939b'),FAC.roof,(a,o)=>{o.position.set(a.x,a.y+a.s*.35,a.z);o.scale.set(a.s,a.s*.7,a.s*.8)});
IM(cylG(1.4,1.4,2.6,12),M('#6b7076'),FAC.tank,(a,o)=>{o.position.set(a.x,a.y+3.2,a.z)});
IM(cylG(.08,.08,2,6),M('#3a3f46'),FAC.tank.flatMap(a=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>({x:a.x+u,z:a.z+v,y:a.y}))),(a,o)=>{o.position.set(a.x,a.y+1,a.z)});
const SIGNM={};for(const nm in FAC.signs){const t=canvasTex(512,96,(x,w,h)=>{x.fillStyle='#14171c';x.fillRect(0,0,w,h);x.fillStyle=pickA(['#ffd23d','#ffffff','#7fe0c2','#ff9a8a']);x.font='700 66px Rajdhani, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(nm,w/2,h/2+4,w-30)});
 SIGNM[nm]=new T.MeshBasicMaterial({map:t});IM(new T.PlaneGeometry(6,1.1),SIGNM[nm],FAC.signs[nm],(a,o)=>{o.position.set(a.x,5.5,a.z);o.rotation.y=a.ry},false)}
/* Mobilier urbain, arbres d'alignement, poubelles */
const TREES=[],BENCH=[],BINS=[];
for(const b of STREET){const sides=[[b.x0,b.z0+1.3,b.x1,b.z0+1.3],[b.x0,b.z1-1.3,b.x1,b.z1-1.3],[b.x0+1.3,b.z0,b.x0+1.3,b.z1],[b.x1-1.3,b.z0,b.x1-1.3,b.z1]];
 sides.forEach(([ax,az,bx2,bz],si)=>{const len=Math.hypot(bx2-ax,bz-az);for(let t=10;t<len-8;t+=13){const k=t/len;TREES.push({x:lerp(ax,bx2,k),z:lerp(az,bz,k),s:rand(.85,1.25),c:pickA(['#3f7a35','#4b8a3c','#356b2e','#5a8f3f'])})}});
 const s=ri(0,3),[ax,az,bx2,bz]=sides[s];BENCH.push({x:lerp(ax,bx2,.5)+(s>1?(s===2?.4:-.4):0),z:lerp(az,bz,.5)+(s<2?(s===0?.4:-.4):0),r:s===0?0:s===1?Math.PI:s===2?Math.PI/2:-Math.PI/2});
 const t=ri(0,3),[cx2,cz2,dx2,dz2]=sides[t];BINS.push({x:lerp(cx2,dx2,.3),z:lerp(cz2,dz2,.3)})}
for(const t of TREES)addCol(t.x-.25,t.z-.25,t.x+.25,t.z+.25,6);for(const b of BINS)addCol(b.x-.8,b.z-.5,b.x+.8,b.z+.5,1.4);
IM(cylG(.13,.18,2.6,7),M('#5b3a22'),TREES,(a,o)=>{o.position.set(a.x,.25+1.3*a.s,a.z);o.scale.set(a.s,a.s,a.s)});
IM(new T.IcosahedronGeometry(1.7,1),M('#ffffff'),TREES,(a,o)=>{o.position.set(a.x,.25+3.6*a.s,a.z);o.scale.set(a.s,a.s*1.15,a.s)});
IM(BOXG,M('#6b4a33'),BENCH,(a,o)=>{o.position.set(a.x,.7,a.z);o.rotation.y=a.r;o.scale.set(1.8,.12,.5)});
IM(BOXG,M('#6b4a33'),BENCH,(a,o)=>{o.position.set(a.x,1.05,a.z);o.rotation.y=a.r;o.translateZ(-.24);o.scale.set(1.8,.5,.08)});
IM(BOXG,M('#2f5a3a'),BINS,(a,o)=>{o.position.set(a.x,.95,a.z);o.scale.set(1.6,1.4,1)});
IM(BOXG,M('#24452d'),BINS,(a,o)=>{o.position.set(a.x,1.7,a.z);o.scale.set(1.65,.12,1.05)});
/* Passages piétons et feux tricolores */
const ZEB=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const cx=RC(i)+dx*(W/2+1.6),cz=RC(j)+dz*(W/2+1.6);if(Math.abs(cx)>H+1||Math.abs(cz)>H+1)continue;for(let k=-5;k<=5;k++)ZEB.push({x:cx+(dz?k*1.35:0),z:cz+(dx?k*1.35:0),rx:!!dx})}
IM(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xe9e6da,transparent:true,opacity:.85}),ZEB,(a,o)=>{o.position.set(a.x,.045,a.z);o.rotation.x=-Math.PI/2;o.scale.set(a.rx?2.6:.6,a.rx?.6:2.6,1)},false);
const TL=[];for(let i=1;i<N;i++)for(let j=1;j<N;j++)TL.push({i,j,x:RC(i)+W/2+.7,z:RC(j)+W/2+.7},{i,j,x:RC(i)-W/2-.7,z:RC(j)-W/2-.7});
IM(cylG(.09,.11,4.6,8),M('#2a2d33'),TL,(a,o)=>{o.position.set(a.x,2.3,a.z)});
IM(BOXG,M('#16181c'),TL,(a,o)=>{o.position.set(a.x,4.5,a.z);o.scale.set(.45,1.1,.45)});
const tlHeads=IM(new T.SphereGeometry(.17,8,6),new T.MeshBasicMaterial({color:0xffffff}),TL.flatMap(a=>[{x:a.x,z:a.z+.24,ax:0,c:'#ff3030'},{x:a.x+.24,z:a.z,ax:1,c:'#ff3030'}]),(a,o)=>{o.position.set(a.x,4.6,a.z)},false);
const tlPhase=(i,j)=>Math.floor(performance.now()/11000+((i*7+j*3)%10)/10)%2;
function tlFrame(){if(!tlHeads)return;const c=new T.Color();TL.forEach((a,k)=>{const ph=tlPhase(a.i,a.j);tlHeads.setColorAt(k*2,c.set(ph===0?'#2fe06a':'#ff3030'));tlHeads.setColorAt(k*2+1,c.set(ph===1?'#2fe06a':'#ff3030'))});tlHeads.instanceColor.needsUpdate=true}
setInterval(tlFrame,400);
/* Ciel dégradé avec soleil et nuages */
const skyU={top:{value:new T.Color(0x3f7fd6)},hor:{value:new T.Color(0xbcd8ee)},sun:{value:new T.Vector3(.4,.8,.3)}};
const skyDome=new T.Mesh(new T.SphereGeometry(1300,32,16),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,hor,sun;varying vec3 vP;void main(){float h=max(vP.y,0.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(vP,normalize(sun)),0.);c+=vec3(1.,.92,.75)*pow(s,600.)*3.+vec3(1.,.75,.45)*pow(s,10.)*.22;if(vP.y<0.)c=hor*.85;gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}'}));
skyDome.renderOrder=-1;scene.add(skyDome);
const cloudM=new T.MeshBasicMaterial({map:canvasTex(256,128,(x,w,h)=>{for(let i=0;i<26;i++){const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(40+Math.random()*176,40+Math.random()*48);x.scale(20+Math.random()*30,14+Math.random()*16);x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()}}),transparent:true,depthWrite:false,fog:false});
const CLOUDS=[];for(let i=0;i<18;i++){const c=new T.Mesh(new T.PlaneGeometry(260,130),cloudM);c.rotation.x=Math.PI/2;c.position.set(rand(-900,900),rand(260,340),rand(-900,900));c.renderOrder=-1;scene.add(c);CLOUDS.push(c)}
/* Forêt + scierie, carrière + fonderie (campagne ouest) */
const FOREST=[];for(let k=0;k<90;k++){const x=rand(XMIN+8,-H-30),z=rand(-ZB+8,-95);if(Math.hypot(x-(-H-45),z+110)<14)continue;FOREST.push({x,z,s:rand(.9,1.4)});XCOL.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,h:10})}
IM(cylG(.3,.42,4,8),M('#5b3a22'),FOREST,(a,o)=>{o.position.set(a.x,2*a.s,a.z);o.scale.set(a.s,a.s,a.s)});
IM(new T.ConeGeometry(2.6,5,8),M('#2b5e30'),FOREST,(a,o)=>{o.position.set(a.x,5.2*a.s,a.z);o.scale.set(a.s,a.s,a.s)});
IM(new T.ConeGeometry(1.9,4,8),M('#33703a'),FOREST,(a,o)=>{o.position.set(a.x,7.6*a.s,a.z);o.scale.set(a.s,a.s,a.s)});
const nearTree=()=>{for(const t of FOREST)if(Math.hypot(t.x-P.x,t.z-P.z)<2.1)return t;return null};
{const sx=-H-45,sz=-110;scene.add(bx(16,6,10,'#7a5230',sx,3,sz));scene.add(bx(17,.6,11,'#3a3f46',sx,6.3,sz));XCOL.push({x0:sx-8,x1:sx+8,z0:sz-5,z1:sz+5,h:6});
 for(let k=0;k<4;k++){const l=mesh(cylG(.35,.35,5,10),M('#8a5e3b'),sx-5+k*.75,.35+(k%2)*.6,sz+7);l.rotation.x=Math.PI/2;scene.add(l)}
 addMk(sx,sz+6.5,'sawmill','Vendre du bois à la scierie',{y:0});POI.push({x:sx,z:sz,s:'W',c:'#8a5e3b',n:'Scierie'});POI.push({x:-H-110,z:-170,s:'T',c:'#2b5e30',n:'Forêt'})}
const QUARRY={x:-H-140,z:130};
{const q=new T.Mesh(new T.PlaneGeometry(100,80),new T.MeshLambertMaterial({color:0x9a958c,map:noiseTex('#b5b0a6',['#8c877e','#cfc9bf','#a39e95'],4000,8)}));q.rotation.x=-Math.PI/2;q.position.set(QUARRY.x,-.05,QUARRY.z);q.receiveShadow=true;scene.add(q)}
const ROCKS=[];for(let k=0;k<26;k++){const x=QUARRY.x+rand(-44,44),z=QUARRY.z+rand(-34,34),s=rand(1.1,2.3);ROCKS.push({x,z,s,c:pickA(['#8d8a84','#7a766f','#a29d94','#6f6b64'])});XCOL.push({x0:x-s*.8,x1:x+s*.8,z0:z-s*.8,z1:z+s*.8,h:s*1.4})}
IM(new T.DodecahedronGeometry(1,0),M('#ffffff'),ROCKS,(a,o)=>{o.position.set(a.x,a.s*.55,a.z);o.scale.set(a.s,a.s*.8,a.s);o.rotation.y=a.x})
const nearRock=()=>{for(const r of ROCKS)if(Math.hypot(r.x-P.x,r.z-P.z)<r.s+1.4)return r;return null};
{const fx=-H-82,fz=172;scene.add(bx(12,7,9,'#5d6066',fx,3.5,fz));scene.add(bx(1.4,6,1.4,'#3a3f46',fx+4,10,fz-2));XCOL.push({x0:fx-6,x1:fx+6,z0:fz-4.5,z1:fz+4.5,h:7});
 addMk(fx,fz-6,'foundry','Vendre les minerais à la fonderie',{y:0});POI.push({x:fx,z:fz,s:'M',c:'#8d939b',n:'Fonderie'});POI.push({x:QUARRY.x,z:QUARRY.z,s:'⛏',c:'#8d8a84',n:'Carrière'})}
{const r=new T.Mesh(new T.PlaneGeometry(10,QUARRY.z-6),M('#7a6448'));r.rotation.x=-Math.PI/2;r.position.set(-H-90,-.05,(QUARRY.z)/2+2);r.receiveShadow=true;scene.add(r)}
/* Docks : pêche, poissonnerie, déchetterie */
const FISHZ=[-250,-120,40,180],JETX=XMAX+22;
{const plank=new T.MeshStandardMaterial({color:0x8a6a48,roughness:.85,map:woodTex()}),pile=M('#4a3624'),rope=M('#c9b48a');
 for(const z of FISHZ){const L=JETX-XMAX+4,cx=XMAX-2+L/2+1;const d=bx(L,.22,3,plank,cx,-.09,z);d.receiveShadow=true;scene.add(d);
  for(let x=XMAX+2;x<=JETX+1;x+=4)for(const s of[-1,1]){scene.add(bx(.28,2.4,.28,pile,x,-1.1,z+s*1.45));scene.add(bx(.2,.9,.2,pile,x,.45,z+s*1.45))}
  for(const s of[-1,1])scene.add(bx(L-4,.08,.08,rope,cx+2,.8,z+s*1.45));
  scene.add(bx(.5,.45,.5,'#2a2d33',JETX+1.3,.2,z-1));const bn=bx(1.6,.12,.5,plank,JETX-3,.45,z+.9);scene.add(bn);
  addMk(JETX,z,'fish','Pêcher au bout du ponton',{y:0})}}
const FISHSELL={x:H+11,z:-ZB+34},DUMP={x:H+11,z:ZB-34};
scene.add(bx(3,2.6,4,'#2c6fbf',FISHSELL.x-1.2,1.3,FISHSELL.z));scene.add(bx(3.6,.2,4.6,'#f4f4f2',FISHSELL.x-1.2,2.7,FISHSELL.z));XCOL.push({x0:FISHSELL.x-2.7,x1:FISHSELL.x+.3,z0:FISHSELL.z-2,z1:FISHSELL.z+2,h:2.6});
addMk(FISHSELL.x+1.6,FISHSELL.z,'fishsell','Poissonnerie du port',{y:0});POI.push({x:FISHSELL.x,z:FISHSELL.z,s:'~',c:'#2c9fbf',n:'Poissonnerie'});
for(let k=0;k<3;k++)scene.add(bx(2.2,1.6,1.4,pickA(['#2f5a3a','#3a3f46','#8a5a2b']),DUMP.x-1.5,.8+k*0,DUMP.z-3+k*2.4));XCOL.push({x0:DUMP.x-2.7,x1:DUMP.x-.3,z0:DUMP.z-4,z1:DUMP.z+4,h:1.6});
addMk(DUMP.x+1.4,DUMP.z,'dump','Déchetterie',{y:0});POI.push({x:DUMP.x,z:DUMP.z,s:'D',c:'#2f8a4c',n:'Déchetterie'});
FISHZ.forEach((z,i)=>{if(!i)POI.push({x:JETX,z,s:'F',c:'#4aa3ff',n:'Pêche'})});
/* Intérieurs : burger et bar */
function seatNpc(g,x,z,ry){const c=buildChar(randA());c.position.set(x,-.4,z);c.rotation.y=ry;pose(c,0,0,'seat');g.add(c)}
function foodRoom(r,add,g,ox,oz,hw,hd){const steel=SM('#c9ced6',{metalness:.8,roughness:.35});
 if(r.kind==='burger'){
  add(8,1.1,.8,M('#c3262f'),-3,.55,-1.6,1);add(8.1,.08,.9,M('#f2f2f2'),-3,1.14,-1.6);
  add(2,1,1,steel,-5,.5,-4.6,1);add(1.8,.06,.9,new T.MeshStandardMaterial({color:0x1a1a1a,emissive:0xff4a10,emissiveIntensity:.35}),-5,1.03,-4.6);
  add(1.6,1,1,steel,-1.5,.5,-4.6,1);add(1.3,.05,.7,M('#d9a441'),-1.5,1.02,-4.6);
  add(2.2,1,1,steel,1.5,.5,-4.6,1);for(let i=0;i<3;i++)add(.35,.12,.35,M('#d99a4a'),.9+i*.6,1.06,-4.6);
  add(1.2,2.2,1,steel,5,1.1,-4.8,1);add(10,.9,.12,M('#1b1d22'),-2,2.6,-5.5);
  const menu=new T.Mesh(new T.PlaneGeometry(6,1.2),new T.MeshBasicMaterial({map:canvasTex(512,100,(x,w,h)=>{x.fillStyle='#1b1d22';x.fillRect(0,0,w,h);x.fillStyle='#ffd23d';x.font='700 40px Rajdhani, sans-serif';x.fillText('BURGER 14$   FRITES 6$   SODA 5$',20,62)})}));menu.position.set(ox-2,2.6,oz-5.42);g.add(menu);
  for(const x of[-6,-2,2,6]){add(1.6,.06,1,M('#f2f2f2'),x,.8,3,1);add(.15,.75,.15,M('#2a2d33'),x,.4,3);add(1.6,.45,.45,M('#c3262f'),x,.25,4.1);add(1.6,.45,.45,M('#c3262f'),x,.25,1.9)}
  seatNpc(g,ox-6,oz+4.1,Math.PI);seatNpc(g,ox+2,oz+1.9,0);seatNpc(g,ox+2.5,oz+4.1,Math.PI);
  const cook=buildChar({...randA(),top:0,tc:7,hat:1,hatc:7,bag:0});cook.position.set(ox+5,0,oz-3.4);cook.rotation.y=-Math.PI/2;pose(cook,0,0);g.add(cook);
  r.mkI=[addMk(ox-4,oz-.4,'shop','Commander au comptoir',{room:r,shopk:'burger',y:0}),addMk(ox,oz+hd-1,'exit','Sortir',{h:r,y:0})]}
 else{const wood=M('#4a2e1e');
  add(8,1.1,.9,wood,-4,.55,-3.2,1);add(8.2,.08,1.05,M('#2a1a12'),-4,1.14,-3.2);
  for(let i=0;i<4;i++)add(.08,.45,.08,M('#d9b44a'),-5.6+i*.3,1.4,-3.3);
  add(16,2.2,.4,M('#3a2418'),0,1.6,-5.6);for(let i=0;i<20;i++)add(.12,.32,.12,M(pickA(['#2e8b57','#7a4a14','#c9a227','#8a1e2a','#e8e2d6'])),-7.5+i*.42,1.95,-5.35);
  add(1.2,.3,.6,steel,-2,1.0,-5.2);
  for(let i=0;i<6;i++)add(.4,.75,.4,M('#2a1a12'),-7.5+i*1.3,.38,-2.3);
  r.tables=[];for(const x of[-6,-2.5,5])for(const z of[.6,3.6]){add(1.2,.06,1.2,wood,x,.85,z,1);add(.12,.8,.12,M('#1b1d22'),x,.42,z);r.tables.push({x:ox+x,z:oz+z+1.05})}
  add(3.6,.9,2,M('#1f6b3a'),5,.6,-3.4,1);add(3.8,.1,2.2,wood,5,1.08,-3.4);
  seatNpc(g,ox-6,oz-.2,0);seatNpc(g,ox+5,oz+4.4,Math.PI);seatNpc(g,ox-2.5,oz+4.4,Math.PI);
  const bm=buildChar({...randA(),top:3,tc:1,tc2:0,hat:0,bag:0});bm.position.set(ox-6.5,0,oz-4.4);pose(bm,0,0);g.add(bm);
  r.tap={x:ox-5.2,z:oz-4.3};r.sink={x:ox-2,z:oz-4.4};
  r.mkI=[addMk(ox-3,oz-2.2,'shop','Commander au bar',{room:r,shopk:'bar',y:0}),addMk(ox,oz+hd-1,'exit','Sortir',{h:r,y:0})]}}

/* ===================== Bijouterie ===================== */
let _marble;function marbleTex(){if(_marble)return _marble;const t=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#ecebe7';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,120,128,.35)';for(let k=0;k<14;k++){x.lineWidth=rand(.5,2.2);x.beginPath();let px=rand(0,w),py=rand(0,h);x.moveTo(px,py);for(let i=0;i<8;i++){px+=rand(-30,40);py+=rand(-30,40);x.lineTo(px,py)}x.stroke()}x.strokeStyle='#c9c7c0';x.lineWidth=2;x.strokeRect(0,0,w,h)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,4);return _marble=t}
function jewelRoom(r,add,g,ox,oz,hw,hd){const gold=new T.MeshStandardMaterial({color:0xe8c45a,metalness:1,roughness:.18}),silver=new T.MeshStandardMaterial({color:0xe6e9ee,metalness:1,roughness:.12}),dia=new T.MeshStandardMaterial({color:0xdff6ff,metalness:.2,roughness:0,emissive:0x7fd8ff,emissiveIntensity:.25});
 const caseGlass=new T.MeshStandardMaterial({color:0xcfeaff,transparent:true,opacity:.22,roughness:0,metalness:.4});
 const ringG=new T.TorusGeometry(.07,.018,8,20),gemG=new T.OctahedronGeometry(.045),neckG=new T.TorusGeometry(.16,.012,6,28),watchG=new T.CylinderGeometry(.07,.07,.025,18);
 r.cases=[];let i=0;
 for(const z of[-1.6,1.6])for(const x of[-5.5,-2,1.5]){
  add(1.8,.95,.9,M('#141820'),x,.475,z,1);add(1.84,.05,.94,M('#c9a227'),x,.97,z);add(1.7,.04,.8,M('#20242c'),x,.99,z);
  const jw=new T.Group();jw.position.set(ox+x,1.03,oz+z);
  for(let k=0;k<5;k++){const kind=(k+i)%4,px=-.65+k*.32;let o;
   if(kind===0){o=new T.Mesh(ringG,gold);o.rotation.x=1.2;const gm=new T.Mesh(gemG,dia);gm.position.set(px,.1,0);jw.add(gm)}
   else if(kind===1){o=new T.Mesh(neckG,k%2?silver:gold);o.rotation.x=-Math.PI/2;o.position.y=-.02}
   else if(kind===2){o=new T.Mesh(watchG,silver);o.rotation.x=.4}
   else{o=new T.Mesh(gemG,dia);o.scale.setScalar(1.6)}
   o.position.x=px;o.position.y+=.06;jw.add(o)}
  g.add(jw);const gl=add(1.76,.5,.86,caseGlass,x,1.25,z);
  const shard=new T.Group();for(let k=0;k<10;k++){const p=new T.Mesh(BOXG,caseGlass);p.scale.set(rand(.1,.3),.01,rand(.1,.25));p.position.set(ox+x+rand(-1,1),.02,oz+z+rand(.5,1)*(z<0?1:-1)*.6);p.rotation.y=rand(0,3);shard.add(p)}shard.visible=false;g.add(shard);
  r.cases.push({i,x:ox+x,z:oz+z,gl,jw,shard});r.mkI=r.mkI||[];
  r.mkI.push(addMk(ox+x,oz+z+(z<0?1.25:-1.25),'smash','Casser la vitrine',{room:r,ci:i,y:0}));i++}
 for(const x of[-7,-3.5,0,3.5,7]){add(2.6,1.8,.4,M('#141820'),x,1.6,-hd+.25,1);add(2.4,.04,.3,new T.MeshBasicMaterial({color:0xfff3d6}),x,2.48,-hd+.28);for(let k=0;k<4;k++){const o=new T.Mesh(neckG,gold);o.position.set(ox+x-.9+k*.6,1.7,oz-hd+.47);g.add(o)}}
 add(4,1,.8,M('#141820'),5.5,.5,3.8,1);add(4.04,.05,.84,M('#c9a227'),5.5,1.02,3.8);
 const cl=buildChar({...randA(),top:3,tc:1,tc2:0,hat:0,bag:0});cl.position.set(ox+5.5,0,oz+3);cl.rotation.y=Math.PI;pose(cl,0,0);g.add(cl);
 const gd=buildChar({...randA(),top:9,tc:1,tc2:1,tpat:0,hat:0,bag:0,gl:1});gd.position.set(ox-7.6,0,oz+hd-1.6);gd.rotation.y=Math.PI/2;pose(gd,0,0);g.add(gd);
 for(const x of[-6,0,6]){const sp=new T.Mesh(new T.CircleGeometry(.4,20),new T.MeshBasicMaterial({color:0xfff6e0}));sp.rotation.x=Math.PI/2;sp.position.set(ox+x,3.55,oz);g.add(sp)}
 r.mkI.push(addMk(ox,oz+hd-1,'exit','Sortir',{h:r,y:0}));jewelSync(r)}
function jewelSync(r){if(!r.cases||!S)return;const now=Date.now();for(const c of r.cases){const br=(S.cool['vit'+c.i]||0)>now;c.gl.visible=c.jw.visible=!br;c.shard.visible=br}}

/* ===================== Halos lumineux (faux bloom), étoiles ===================== */
const glowTex=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
for(const m of[CARGLOW.h,CARGLOW.t]){m.map=glowTex;m.needsUpdate=true}
const glowMat=(color,size,att=true)=>new T.PointsMaterial({map:glowTex,color,size,sizeAttenuation:att,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
const ptsGeo=(arr,f)=>{const p=new Float32Array(arr.length*3);arr.forEach((a,k)=>{const[x,y,z]=f(a);p.set([x,y,z],k*3)});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));return g};
const lampGlowM=glowMat(0xffd9a0,4.2);scene.add(new T.Points(ptsGeo(lampPos,([x,z])=>[x,6.35,z]),lampGlowM));
const poolM=new T.MeshBasicMaterial({map:glowTex,color:0xffc27a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
{const pools=new T.InstancedMesh(new T.PlaneGeometry(11,11).rotateX(-Math.PI/2),poolM,lampPos.length);const mt=new T.Matrix4();lampPos.forEach(([x,z],k)=>{mt.makeTranslation(x,.27,z);pools.setMatrixAt(k,mt)});pools.renderOrder=2;scene.add(pools)}
const tlHeadPts=TL.flatMap(a=>[{x:a.x,z:a.z+.24},{x:a.x+.24,z:a.z}]),tlGlowG=ptsGeo(tlHeadPts,a=>[a.x,4.6,a.z]);tlGlowG.setAttribute('color',new T.BufferAttribute(new Float32Array(tlHeadPts.length*3),3));
const tlGlowM=new T.PointsMaterial({map:glowTex,size:2.2,vertexColors:true,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false});scene.add(new T.Points(tlGlowG,tlGlowM));
function tlGlowFrame(){const c=tlGlowG.attributes.color;TL.forEach((a,k)=>{const ph=tlPhase(a.i,a.j);c.setXYZ(k*2,ph===0?.2:1,ph===0?1:.1,ph===0?.4:.1);c.setXYZ(k*2+1,ph===1?.2:1,ph===1?1:.1,ph===1?.4:.1)});c.needsUpdate=true}
setInterval(tlGlowFrame,400);tlGlowFrame();
const starM=new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false});
{const st=[];for(let k=0;k<1400;k++){const th=rand(0,Math.PI*2),y=rand(.08,1),r=Math.sqrt(1-y*y);st.push([Math.cos(th)*r*1200,y*1200,Math.sin(th)*r*1200])}const sp=new T.Points(ptsGeo(st,a=>a),starM);sp.renderOrder=-1;skyDome.add(sp)}
function glowFrame(n){lampGlowM.opacity=n*.9;poolM.opacity=n*.55;tlGlowM.opacity=.25+n*.7;starM.opacity=Math.max(0,n-.35)*1.4;CARGLOW.h.opacity=n*.95;CARGLOW.t.opacity=.15+n*.7}
