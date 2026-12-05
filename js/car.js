/* ===== Véhicules : carrosseries extrudées, vitres, jantes, phares, plaques ===== */
const CARMATS=[];
const HEADM=new T.MeshStandardMaterial({color:0xf4f6ff,emissive:0xfff4d6,emissiveIntensity:.2,roughness:.1,metalness:.3});
const CARGLOW={h:new T.SpriteMaterial({color:0xfff2d0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),t:new T.SpriteMaterial({color:0xff2020,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})};
const glowSpr=(m,s)=>{const o=new T.Sprite(m);o.scale.set(s,s,1);return o};
const TAILM=new T.MeshStandardMaterial({color:0x8a0d10,emissive:0xff1a1a,emissiveIntensity:.25,roughness:.3});
const GLASS=new T.MeshStandardMaterial({color:0x0b1118,roughness:.05,metalness:.9,envMapIntensity:1.2});
const TIRE=new T.MeshStandardMaterial({color:0x111111,roughness:.92});
const RIM=new T.MeshStandardMaterial({color:0xc8ccd2,roughness:.25,metalness:.95});
const TRIM=new T.MeshStandardMaterial({color:0x141518,roughness:.6});
const CHROME=new T.MeshStandardMaterial({color:0xe8ecf0,roughness:.15,metalness:1});
function paint(c){const m=new T.MeshStandardMaterial({color:c,metalness:.55,roughness:.3});m.userData.ei=1;CARMATS.push(m);return m}
function plateTex(txt){return canvasTex(256,56,(x,w,h)=>{x.fillStyle='#f4f4f2';x.fillRect(0,0,w,h);x.fillStyle='#1d3fa3';x.fillRect(0,0,24,h);x.fillRect(w-24,0,24,h);x.fillStyle='#111';x.font='700 38px Rajdhani, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+2);x.strokeStyle='#111';x.lineWidth=3;x.strokeRect(1,1,w-2,h-2)})}
function extrude(shape,depth,bev=.05){const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.8,bevelSegments:3,curveSegments:10});g.translate(0,0,-depth/2);g.rotateY(-Math.PI/2);return g}
function bodyShape(b){const s=new T.Shape(),L=b.l/2,y0=b.y0,R=b.wr+.07,xa=-b.wb*L,xf=b.wb*L;
 s.moveTo(-L+.15,y0);s.lineTo(xa-R,y0);s.absarc(xa,b.wr,R,Math.PI,0,true);s.lineTo(xa+R,y0);s.lineTo(xf-R,y0);s.absarc(xf,b.wr,R,Math.PI,0,true);s.lineTo(xf+R,y0);s.lineTo(L-.15,y0);
 s.quadraticCurveTo(L,y0,L,y0+.16);s.lineTo(L,b.nose-.1);s.quadraticCurveTo(L,b.nose,L-.14,b.nose);
 s.quadraticCurveTo((L+b.ws)/2,b.hb+.03,b.ws,b.hb);
 if(b.van){s.lineTo(b.rwx,b.hb);s.lineTo(b.rwx-.05,b.hr+.02);s.lineTo(-L+.08,b.hr+.02);s.lineTo(-L,b.hr-.08)}
 else{if(b.pick){s.lineTo(b.rwx,b.hb);s.lineTo(b.rwx,b.hb+.03);s.lineTo(-L+.05,b.hb+.03)}
  else{s.lineTo(b.rwx,b.hb);s.quadraticCurveTo(-L+.05,b.tail+.02,-L+.03,b.tail-.06)}
  s.lineTo(-L,b.tail-.18)}s.lineTo(-L,y0+.16);s.quadraticCurveTo(-L,y0,-L+.15,y0);return s}
function cabShape(b){const s=new T.Shape();s.moveTo(b.ws,b.hb);s.quadraticCurveTo(b.ws-(b.ws-b.rf)*.35,b.hb+(b.hr-b.hb)*.75,b.rf,b.hr);s.quadraticCurveTo((b.rf+b.rr)/2,b.hr+.03,b.rr,b.hr);s.quadraticCurveTo(b.rwx+(b.rr-b.rwx)*.2,b.hb+(b.hr-b.hb)*.7,b.rwx,b.hb);s.lineTo(b.ws,b.hb);return s}
function roofShape(b){const s=new T.Shape(),i=.04;s.moveTo(b.rf+i,b.hr-.035);s.lineTo(b.rr-i,b.hr-.035);s.lineTo(b.rr-i*.5,b.hr+.015);s.quadraticCurveTo((b.rf+b.rr)/2,b.hr+.05,b.rf+i*.5,b.hr+.015);s.lineTo(b.rf+i,b.hr-.035);return s}
const SPOKEM=new T.MeshStandardMaterial({map:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#2a2d31';x.fillRect(0,0,w,h);x.translate(64,64);x.fillStyle='#d4d8de';x.beginPath();x.arc(0,0,60,0,7);x.fill();x.fillStyle='#1b1d20';for(let i=0;i<5;i++){x.rotate(Math.PI*2/5);x.beginPath();x.moveTo(12,-10);x.lineTo(52,-22);x.lineTo(52,22);x.lineTo(12,10);x.fill()}x.fillStyle='#e8ecf0';x.beginPath();x.arc(0,0,11,0,7);x.fill()}),metalness:.9,roughness:.3});
function wheel(r,w){const g=new T.Group(),t=new T.Mesh(cylG(r,r,w,20),TIRE);t.rotation.z=Math.PI/2;t.castShadow=true;g.add(t);
 const rim=new T.Mesh(cylG(r*.68,r*.68,w+.012,18),[RIM,SPOKEM,SPOKEM]);rim.rotation.z=Math.PI/2;g.add(rim);return g}
function buildCar(m,ci,pl){const g=new T.Group(),wheels=[],steer=[],bar=[];
 const pol=!!m.svc,col=pol?'#f2f4f7':(CLOTH[ci]||CLOTH[0]),pm=paint(col);
 if(m.moto){buildMoto(g,pm,wheels,steer);g.add(blob(1.2,2.6));g.userData={wheels,steer,bar,seat:{y:.95,z:-.15}};return g}
 const b=m.b,L=b.l/2,W=b.w;
 const body=new T.Mesh(extrude(bodyShape(b),W-.1),pm);body.castShadow=true;body.receiveShadow=true;g.add(body);
 const cw=W*.84,cab=new T.Mesh(extrude(cabShape(b),cw,.03),GLASS);cab.castShadow=true;g.add(cab);
 const roof=new T.Mesh(extrude(roofShape(b),cw+.02,.03),pm);roof.castShadow=true;g.add(roof);
 [-1,1].forEach(s=>{const bp=new T.Mesh(BOXG,pm);bp.scale.set(.02,b.hr-b.hb-.04,.09);bp.position.set(s*(cw/2+.035),(b.hb+b.hr)/2,(b.rf+b.rr)/2+.05);g.add(bp);
  if(b.van){const bp2=bp.clone();bp2.position.z=b.rr+.5;g.add(bp2)}
  const mir=new T.Mesh(BOXG,pm);mir.scale.set(.18,.1,.08);mir.position.set(s*(W/2+.05),b.hb+.06,b.ws-.15);g.add(mir);
  const sk=new T.Mesh(BOXG,TRIM);sk.scale.set(.04,.06,b.l*.55);sk.position.set(s*(W/2-.02),b.y0+.08,0);g.add(sk);
  for(const z of[b.ws-.1,(b.rf+b.rr)/2+.05]){const ln=new T.Mesh(BOXG,TRIM);ln.scale.set(.006,(b.hb-b.y0)*.62,.01);ln.position.set(s*(W/2-.03),b.y0+(b.hb-b.y0)*.48,z);g.add(ln)}
  const hd=new T.Mesh(BOXG,CHROME);hd.scale.set(.012,.025,.14);hd.position.set(s*(W/2-.02),b.hb-.13,(b.rf+b.rr)/2-.25);g.add(hd);
  const hl=new T.Mesh(BOXG,HEADM);hl.scale.set(.34,.1,.06);hl.position.set(s*(W/2-.33),b.nose-.12,L-.03);g.add(hl);const hg=glowSpr(CARGLOW.h,1.5);hg.position.set(s*(W/2-.33),b.nose-.12,L+.12);g.add(hg);
  const tl=new T.Mesh(BOXG,TAILM);tl.scale.set(.32,.11,.05);tl.position.set(s*(W/2-.3),b.tail-.24,-L+.01);g.add(tl);const tg=glowSpr(CARGLOW.t,.9);tg.position.set(s*(W/2-.3),b.tail-.24,-L-.1);g.add(tg)});
 const gr=new T.Mesh(BOXG,TRIM);gr.scale.set(W*.4,.14,.04);gr.position.set(0,b.nose-.2,L);g.add(gr);
 const bf=new T.Mesh(BOXG,TRIM);bf.scale.set(W-.12,.12,.12);bf.position.set(0,b.y0+.1,L-.02);g.add(bf);
 const bb=new T.Mesh(BOXG,TRIM);bb.scale.set(W-.12,.12,.12);bb.position.set(0,b.y0+.1,-L+.02);g.add(bb);
 const ptx=new T.MeshBasicMaterial({map:plateTex(pl||'PS-000-AA')});
 [1,-1].forEach(s=>{const p=new T.Mesh(new T.PlaneGeometry(.52,.115),ptx);p.position.set(0,b.y0+.3,s*(L+.04));if(s<0)p.rotation.y=Math.PI;g.add(p)});
 if(b.pick){const bed=new T.Mesh(BOXG,TRIM);bed.scale.set(W-.3,.05,(b.rwx+L)-.25);bed.position.set(0,b.hb-.25,(b.rwx-L)/2);g.add(bed)}
 if(pol){[-1,1].forEach(s=>{const st=new T.Mesh(BOXG,paint('#1f3f9e'));st.scale.set(.012,.16,b.l*.72);st.position.set(s*(W/2+.0),b.y0+(b.hb-b.y0)*.55,0);g.add(st);
   const tx=new T.Mesh(new T.PlaneGeometry(1.2,.24),new T.MeshBasicMaterial({map:canvasTex(256,52,(x,w,h)=>{x.font='700 44px Rajdhani, sans-serif';x.fillStyle='#1f3f9e';x.textAlign='center';x.textBaseline='middle';x.fillText('POLICE',w/2,h/2)}),transparent:true}));tx.position.set(s*(W/2+.03),b.hb-.18,-.1);tx.rotation.y=s*Math.PI/2;g.add(tx)});
  const base=new T.Mesh(BOXG,TRIM);base.scale.set(cw*.8,.06,.28);base.position.set(0,b.hr+.06,(b.rf+b.rr)/2+.1);g.add(base);
  [-1,1].forEach(s=>{const l=new T.Mesh(BOXG,new T.MeshStandardMaterial({color:s<0?0xff2030:0x2050ff,emissive:s<0?0xff0010:0x0030ff,emissiveIntensity:.2}));l.scale.set(cw*.36,.1,.24);l.position.set(s*cw*.2,b.hr+.13,(b.rf+b.rr)/2+.1);g.add(l);bar.push(l)})}
 const xa=-b.wb*L,xf=b.wb*L;
 for(const z of[xf,xa])for(const s of[-1,1]){const w=wheel(b.wr,.26),holder=new T.Group();holder.position.set(s*(W/2-.14),b.wr,z);holder.add(w);g.add(holder);wheels.push(w);if(z===xf)steer.push(holder)}
 g.add(blob(W+1,b.l+1));g.userData={wheels,steer,bar,seat:null};return g}
function buildMoto(g,pm,wheels,steer){
 const fr=new T.Group();g.add(fr);
 const tank=mesh(capG(.16,.38),pm,0,.88,.18);tank.rotation.x=Math.PI/2-.15;tank.scale.set(1,1,.8);fr.add(tank);
 fr.add(mesh(BOXG,TRIM,0,.92,-.32,.26,.08,.6));
 fr.add(mesh(BOXG,new T.MeshStandardMaterial({color:0x555a60,metalness:.7,roughness:.4}),0,.55,0,.3,.32,.5));
 const tail=mesh(BOXG,pm,0,.95,-.68,.22,.12,.35);tail.rotation.x=.25;fr.add(tail);
 const fk=new T.Group();fk.position.set(0,.36,.78);g.add(fk);steer.push(fk);
 [-1,1].forEach(s=>{const f=mesh(cylG(.025,.025,.75,8),CHROME,s*.1,.36,-.12);f.rotation.x=-.3;fk.add(f)});
 const hb=mesh(cylG(.018,.018,.7,8),TRIM,0,.78,-.28);hb.rotation.z=Math.PI/2;fk.add(hb);
 fk.add(mesh(cylG(.085,.075,.08,14),HEADM,0,.6,-.08)).children;
 const ex=mesh(cylG(.045,.05,.6,10),CHROME,.18,.42,-.45);ex.rotation.x=Math.PI/2-.2;fr.add(ex);
 const wf=wheel(.34,.14);fk.add(wf);wheels.push(wf);
 const wr=wheel(.34,.16);wr.position.set(0,.34,-.72);g.add(wr);wheels.push(wr);
 const tl=mesh(BOXG,TAILM,0,.98,-.86,.12,.05,.03);fr.add(tl)}
