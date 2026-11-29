/* ===== Monde : ville, quartier résidentiel, campagne, docks, intérieurs ===== */
const N=8,B=80,W=16,H=N*B/2,LANE=3.8;
const RC=i=>-H+i*B;
const F=[[1,0],[0,1],[-1,0],[0,-1]],R=[[0,1],[-1,0],[0,-1],[1,0]];
const XMIN=-H-215,XMAX=H+56,ZB=H+30;
const ground=new T.Mesh(new T.PlaneGeometry(3000,3000),M(0x3d6638));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const water=new T.Mesh(new T.PlaneGeometry(1400,3000),new T.MeshStandardMaterial({color:0x1d5a85,roughness:.15,metalness:.4}));water.rotation.x=-Math.PI/2;water.position.set(H+60+700,-.3,0);scene.add(water);
const asph=new T.Mesh(new T.PlaneGeometry(N*B+W,N*B+W),M(0x2a2d32));asph.rotation.x=-Math.PI/2;asph.receiveShadow=true;scene.add(asph);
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
 if(o.x<XMIN){o.x=XMIN;hit=1}if(o.x>XMAX){o.x=XMAX;hit=1}if(o.z<-ZB){o.z=-ZB;hit=1}if(o.z>ZB){o.z=ZB;hit=1}
 return hit}
function inside(x,z,y){const i=Math.floor((x+H)/B),j=Math.floor((z+H)/B);let Ls=(i>=0&&j>=0&&i<N&&j<N)?COL[i*N+j]:XCOL;if(!Ls)return false;for(const b of Ls)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y<b.h+.3)return true;return false}
function slabY(x,z){if(Math.abs(x)>H||Math.abs(z)>H)return 0;const lx=((x+H)%B+B)%B,lz=((z+H)%B+B)%B;return lx>W/2&&lx<B-W/2&&lz>W/2&&lz<B-W/2?.25:0}
/* Immeubles */
const WV=[0,1,2].map(()=>{const pat=[...Array(16)].map(()=>Math.random()<.42);const draw=lit=>(x,w,h)=>{x.fillStyle=lit?'#000':'#fff';x.fillRect(0,0,w,h);pat.forEach((on,k)=>{const i=k%4,j=k>>2;x.fillStyle=lit?(on?'#ffd27a':'#000'):(on?'#dbe4ee':'#4b5866');x.fillRect(5+i*32,6+j*32,22,20)})};return{b:canvasTex(128,128,draw(false)),l:canvasTex(128,128,draw(true))}});
const roofM=M(0x3a3f46),bmats=[];
function building(x0,z0,x1,z1,h,color){const w=x1-x0,d=z1-z0,v=pickA(WV),b=v.b.clone(),l=v.l.clone();
 for(const t of[b,l]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(w/8)),Math.max(1,Math.round(h/7)));t.needsUpdate=true}
 const m=new T.MeshLambertMaterial({color,map:b,emissive:0xffffff,emissiveMap:l,emissiveIntensity:0});bmats.push(m);
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),[m,m,roofM,roofM,m,m]);mesh.position.set((x0+x1)/2,h/2+.25,(z0+z1)/2);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);addCol(x0,z0,x1,z1,h);
 if(h>20&&Math.random()<.6){scene.add(bx(w*.3,2.5,d*.3,0x5b6066,(x0+x1)/2+rand(-w*.2,w*.2),h+1.5,(z0+z1)/2+rand(-d*.2,d*.2)))}return mesh}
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
 {id:'park',n:'Parc Central',s:'',c:'#4f8a3f',b:[4,3],park:1,mk:[]}
];
const PLACE={},SPEC={};PL.forEach(p=>{PLACE[p.id]=p;SPEC[p.b[0]+','+p.b[1]]=p});
const RES=[[0,2],[0,3],[0,4],[0,5],[0,6],[0,7]];RES.forEach(b=>SPEC[b[0]+','+b[1]]={res:1,c:'#7fae6a'});
const MK=[],HOUSES=[],ROOMS=[],CONTS=[];
const ringG=new T.RingGeometry(.75,1.05,32),chevG=new T.ConeGeometry(.28,.5,4);
function marker(x,z,color,y=.25){const g=new T.Group();const r=new T.Mesh(ringG,new T.MeshBasicMaterial({color,transparent:true,opacity:.85,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(r);
 const c=new T.Mesh(chevG,new T.MeshBasicMaterial({color}));c.rotation.x=Math.PI;c.position.y=1.4;g.add(c);g.userData.c=c;g.position.set(x,y,z);scene.add(g);return g}
const MKC={enter:0x4aa3ff,armshop:0x3ddc84,cont:0xffc83d,shop:0x3ddc84,hard:0x3ddc84,rob:0xff4d5a,vault:0xff4d5a,atm:0x4aa3ff,conc:0x4aa3ff,duty:0x4aa3ff,heal:0x4aa3ff,job:0xffc83d,cloth:0xf1a7c1,laund:0xff4d5a,dealer:0xff4d5a,house:0x4aa3ff,stash:0xffc83d,wardrobe:0xf1a7c1,exit:0x4aa3ff};
function addMk(x,z,t,l,o={}){const m={x,z,t,l,...o,g:marker(x,z,MKC[t]||0xffffff,o.y==null?.25:o.y)};MK.push(m);return m}
const swM=M(0x9b9a94),grassM=M(0x4f8a3f),lampPos=[],showroom=[];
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
 if(!p){const dc=Math.hypot(cx,(z0+z1)/2)/H,maxH=14+(1-clamp(dc,0,1))*70,a0=x0+5,a1=x1-5,b0=z0+5,b1=z1-5,r=Math.random();
  const lots=r<.3?[[a0,b0,a1,b1]]:r<.65?(Math.random()<.5?[[a0,b0,(a0+a1)/2-2,b1],[(a0+a1)/2+2,b0,a1,b1]]:[[a0,b0,a1,(b0+b1)/2-2],[a0,(b0+b1)/2+2,a1,b1]]):[[a0,b0,(a0+a1)/2-2,(b0+b1)/2-2],[(a0+a1)/2+2,b0,a1,(b0+b1)/2-2],[a0,(b0+b1)/2+2,(a0+a1)/2-2,b1],[(a0+a1)/2+2,(b0+b1)/2+2,a1,b1]];
  for(const[l0,m0,l1,m1]of lots)building(l0+rand(0,2),m0+rand(0,2),l1-rand(0,2),m1-rand(0,2),rand(8,maxH),pickA(BCOL));continue}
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
 for(const[t,l,dx]of p.mk){const x=cx+dx,z=bz1+3.2;const m=addMk(x,z,t,l,{p});if(t==='enter')ROOMS.push(m.room={id:'r'+p.id,n:p.n,kind:p.id==='bank'?'bank':'sup',p,x,z:bz1+2.2,face:1})}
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
function buildRoom(r){if(r.ox)return;const k=ROOMS.indexOf(r),ox=9000+k*90,oz=9400;r.ox=ox;r.oz=oz;r.icol=[];const bank=r.kind==='bank',hw=bank?11:8,hd=bank?8:6;r.hw=hw-.4;r.hd=hd-.4;const g=new T.Group();scene.add(g);
 const add=(w,h,d,m,x,y,z,col)=>{const o=bx(w,h,d,m,ox+x,y,oz+z);g.add(o);if(col)r.icol.push({x0:ox+x-w/2,x1:ox+x+w/2,z0:oz+z-d/2,z1:oz+z+d/2,h});return o};
 const tile=PT['tile'+bank]||(PT['tile'+bank]=(()=>{const t=canvasTex(128,128,(x,w,h)=>{x.fillStyle=bank?'#e8e2d6':'#dfe3e6';x.fillRect(0,0,w,h);x.strokeStyle=bank?'#c9bfae':'#b9c0c6';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(hw/2,hd/2);return t})());
 const fl=new T.Mesh(new T.PlaneGeometry(hw*2,hd*2),new T.MeshLambertMaterial({map:tile}));fl.rotation.x=-Math.PI/2;fl.position.set(ox,.01,oz);fl.receiveShadow=true;g.add(fl);
 const wm=M(bank?'#d9cfbd':'#eef0f2');add(hw*2+.4,3.6,.2,wm,0,1.8,-hd-.1);add(.2,3.6,hd*2+.4,wm,-hw-.1,1.8,0);add(.2,3.6,hd*2+.4,wm,hw+.1,1.8,0);add(hw-1.4,3.6,.2,wm,-(hw+1.4)/2,1.8,hd+.1);add(hw-1.4,3.6,.2,wm,(hw+1.4)/2,1.8,hd+.1);add(2.8,1.2,.2,wm,0,3,hd+.1);
 add(2.6,2.4,.06,winM,0,1.2,hd+.12);
 if(!bank){const cols=['#c3262f','#2d5fb8','#e2b13c','#2e8b57','#e27330','#f4f4f2'];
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
