/* ===== Personnages : corps articulé, visage, coiffures, vêtements, accessoires ===== */
function torsoG(sex,s){return geo('torso'+sex+s,()=>{const p=sex?[[.135,0],[.14,.06],[.125,.17],[.145,.29],[.175,.37],[.17,.45],[.15,.52],[.09,.57],[.05,.59]]:[[.15,0],[.155,.08],[.155,.18],[.172,.31],[.198,.42],[.195,.5],[.15,.56],[.08,.59],[.05,.6]];return new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r*s,y)),20)})}
const UNI={top:10,tc:'#1b2945',tc2:'#e9c44a',bot:5,pc:'#121a2b',shoe:3,sc:'#0c0c0c'};
function buildChar(a,uni){a=sanA(a);const g=new T.Group(),body=new T.Group();g.add(body);
 const sex=a.sex,sk=M(SKIN[a.skin]),hcM=M(HAIRC[a.hc]),hcD=M(HAIRC[a.hc],null,{side:T.DoubleSide});
 const sxz=a.corp/100*(sex?.93:1);body.scale.set(sxz,a.h/187,sxz);
 const tt=uni?UNI.top:a.top,tcol=uni?UNI.tc:CLOTH[a.tc],tcol2=uni?UNI.tc2:CLOTH[a.tc2],pat=uni?0:a.tpat;
 const topM=M(tcol,pat&&pat!==3?patTex(pat,tcol,tcol2):null),top2M=M(tcol2);
 const bt=uni?UNI.bot:a.bot,pcol=uni?UNI.pc:CLOTH[a.pc],botM=M(pcol,bt===0?denimTex(pcol):null);
 const st=uni?UNI.shoe:a.shoe,shoeM=M(uni?UNI.sc:CLOTH[a.sc]);
 const sleeve=[1,0,1,2,2,2,2,2,2,2,2,1][tt],puff=tt===8,jack=tt===6||tt===7||tt===9,ts=puff?1.12:jack?1.05:tt===5?1.02:1;
 const zf=(sex?.175:.198)*.64*ts; // avant du torse
 /* Bassin et jambes */
 const hips=new T.Group();hips.position.y=.96;body.add(hips);
 const skirt=bt===6,short=bt===4;
 hips.add(mesh(sphG(.17),botM,0,-.02,0,1,.62,.75));
 if(skirt)hips.add(mesh(cylG(.165,.27,.44,20),botM,0,-.24,0,1,1,.8));
 const legs=[-1,1].map(s=>{const th=new T.Group();th.position.set(s*.095,-.04,0);hips.add(th);
  if(skirt)th.add(mesh(capG(.07,.32),sk,0,-.22,0));
  else if(short){th.add(mesh(capG(.08,.14),botM,0,-.12,0));th.add(mesh(capG(.068,.3),sk,0,-.24,0))}
  else th.add(mesh(capG(.077,.32),botM,0,-.22,0));
  if(bt===2)th.add(mesh(BOXG,botM,s*.075,-.27,0,.03,.11,.1));
  if(bt===1)th.add(mesh(BOXG,M('#f2f2f2'),s*.077,-.22,0,.008,.4,.03));
  const kn=new T.Group();kn.position.y=-.44;th.add(kn);
  kn.add(mesh(capG(.062,.3),short||skirt?sk:botM,0,-.2,0));
  if(bt===1)kn.add(mesh(BOXG,M('#f2f2f2'),s*.062,-.2,0,.008,.36,.03));
  if(bt===5)kn.add(mesh(BOXG,M('#0d0f14'),0,-.2,.06,.006,.36,.004));
  const ft=new T.Group();ft.position.y=-.4;kn.add(ft);shoes(ft,st,shoeM,sk);
  return{th,kn}});
 /* Torse */
 const spine=new T.Group();spine.position.y=.04;hips.add(spine);
 spine.add(mesh(torsoG(sex,ts),topM,0,0,0,1,1,.64));
 const ring=(r,t,m,y)=>{const o=mesh(torG(r,t),m,0,y,0,1,.64,1);o.rotation.x=Math.PI/2;spine.add(o);return o};
 const front=(w,h,m,y,dz=0)=>spine.add(mesh(BOXG,m,0,y,zf+.004+dz,w,h,.01));
 if(tt===0||tt===1||tt===11)ring(.058,.012,topM,.585);
 if(tt===2){front(.05,.14,topM,.5);spine.add(mesh(sphG(.008),M('#ddd'),0,.5,zf+.012));spine.add(mesh(sphG(.008),M('#ddd'),0,.45,zf+.014));[-1,1].forEach(s=>{const c=mesh(BOXG,topM,s*.045,.575,zf*.7,.07,.012,.06);c.rotation.z=s*.5;spine.add(c)})}
 if(tt===3){for(let i=0;i<5;i++)spine.add(mesh(sphG(.007),M('#e8e8e8'),0,.52-i*.1,zf+.01+(i>2?-.01:0)));[-1,1].forEach(s=>{const c=mesh(BOXG,topM,s*.045,.58,zf*.6,.07,.014,.07);c.rotation.z=s*.55;spine.add(c)})}
 if(tt===4){spine.add(mesh(sphG(.12),topM,0,.56,-.085,1.1,.75,.8));spine.add(mesh(BOXG,topM,0,.14,zf-.004,.22,.1,.02));[-1,1].forEach(s=>spine.add(mesh(BOXG,M('#f0f0f0'),s*.03,.47,zf+.006,.006,.1,.006)))}
 if(tt===5){spine.add(mesh(cylG(.155,.155,.05,20),topM,0,.03,0,1,1,.64));ring(.07,.016,topM,.585)}
 if(tt===6||tt===9){front(.1,.44,tt===9?M('#f4f4f2'):top2M,.34);[-1,1].forEach(s=>{const l=mesh(BOXG,topM,s*.06,.43,zf+.01,.05,.22,.012);l.rotation.z=s*.25;spine.add(l)})}
 if(tt===9){front(.04,.34,top2M,.35,.008);spine.add(mesh(BOXG,M('#e2e2e2'),0,.05,zf+.006,.012,.012,.012))}
 if(tt===7){spine.add(mesh(cylG(.152*ts,.152*ts,.06,20),M(tcol2),0,.03,0,1,1,.64));ring(.072,.02,M(tcol2),.58)}
 if(tt===8){[.1,.22,.34,.46].forEach((y,i)=>{const r=[.16,.17,.19,.2][i]*ts;const o=mesh(torG(r,.012,28),topM,0,y,0,1,.64,1);o.rotation.x=Math.PI/2;spine.add(o)});spine.add(mesh(cylG(.085,.075,.08,16),topM,0,.6,0))}
 if(tt===10){front(.012,.5,top2M,.31);ring(.07,.016,topM,.585)}
 if(tt===11){const n=new T.Mesh(new T.PlaneGeometry(.18,.18),new T.MeshLambertMaterial({map:decalTex('10',tcol2),transparent:true}));n.position.set(0,.38,-zf-.006);n.rotation.y=Math.PI;spine.add(n)}
 if(pat===3){const d=new T.Mesh(new T.PlaneGeometry(.1,.1),new T.MeshLambertMaterial({map:decalTex('logo',tcol2),transparent:true}));d.position.set(.07,.42,zf+.008);spine.add(d)}
 if(uni){spine.add(mesh(BOXG,M('#e2b13c'),-.08,.45,zf+.006,.05,.06,.01));spine.add(mesh(cylG(.16,.16,.05,20),M('#0b0b0b'),0,.02,0,1,1,.64));spine.add(mesh(BOXG,M('#c9ced6'),.09,.45,zf+.004,.06,.02,.008))}
 if(a.bag&&!uni){spine.add(mesh(BOXG,M('#2a2d33'),0,.32,-zf-.07,.26,.32,.12));[-1,1].forEach(s=>spine.add(mesh(BOXG,M('#1b1d22'),s*.09,.36,zf-.002,.03,.3,.012)))}
 if(a.chain&&!uni){const c=mesh(torG(.075,.005,28),M('#d9b44a'),0,.555,.03);c.rotation.x=1.2;spine.add(c)}
 /* Bras */
 const arms=[-1,1].map(s=>{const sh=new T.Group();sh.position.set(s*(sex?.185:.21)*ts,.5,0);sh.rotation.z=s*.06;spine.add(sh);
  const ar=puff?.068:jack?.058:.052;
  sh.add(mesh(sphG(.062),sleeve?topM:sk,0,-.01,0,ts,1,ts));
  if(sleeve===1){sh.add(mesh(capG(.058,.07),topM,0,-.07,0));sh.add(mesh(capG(.047,.2),sk,0,-.16,0))}
  else sh.add(mesh(capG(sleeve?ar:.048,.22),sleeve?topM:sk,0,-.15,0));
  if(tt===10&&!uni)sh.add(mesh(BOXG,top2M,s*ar,-.15,0,.006,.3,.02));
  const el=new T.Group();el.position.y=-.3;el.rotation.x=-.12;sh.add(el);
  el.add(mesh(capG(sleeve===2?ar*.9:.043,.2),sleeve===2?topM:sk,0,-.13,0));
  if(tt===10&&!uni)el.add(mesh(BOXG,top2M,s*ar*.9,-.13,0,.006,.26,.02));
  el.add(mesh(sphG(.045),sk,0,-.29,.005,.82,1.2,1.05));
  if(s===-1&&a.watch&&!uni)el.add(mesh(cylG(.048,.048,.03,14),M('#cfa64a'),0,-.235,0));
  return{sh,el}});
 /* Cou et tête */
 spine.add(mesh(cylG(.048,.055,.1,12),sk,0,.62,0));
 const hd=new T.Group();hd.position.y=.74;spine.add(hd);
 const hs=new T.Group();hs.scale.set(1,1.14,1.06);hd.add(hs);
 hs.add(mesh(sphG(.11,22,16),sk));
 hd.add(mesh(sphG(.07),sk,0,-.07,.035,sex?1.05:1.2,.8,1));
 const nose=mesh(geo('nose',()=>new T.ConeGeometry(.02,.055,8)),sk,0,-.008,.118);nose.rotation.x=Math.PI/2.4;hd.add(nose);
 [-1,1].forEach(s=>{hd.add(mesh(sphG(.03),sk,s*.112,0,-.005,.55,1.1,.8));
  hd.add(mesh(sphG(.018,12,8),M('#f6f4ee'),s*.04,.028,.096,1,.85,.6));
  hd.add(mesh(sphG(.0095,10,8),M(EYES[a.eye]),s*.04,.028,.105));
  hd.add(mesh(sphG(.004,6,6),M('#050505'),s*.04,.028,.113));
  const br=mesh(BOXG,hcM,s*.042,.055,.112,.04,[.006,.009,.013][a.brow],.012);br.rotation.z=-s*.12;hd.add(br)});
 hd.add(mesh(BOXG,M(sex?'#b4564f':'#9a5d52'),0,-.058,.108,.042,sex?.012:.009,.01));
 /* Coiffures */
 const cap=(r,th,tilt,m=hcM)=>{const o=mesh(capTop(r,th),m);o.rotation.x=-tilt;hs.add(o);return o};
 const hst=a.hs;
 if(hst===0)cap(.113,1.4,.3,M(HAIRC[a.hc],null,{transparent:true,opacity:.8}));
 if(hst===1){cap(.119,1.3,.38)}
 if(hst===2){cap(.122,.85,.2);cap(.114,1.5,.4)}
 if(hst===3){cap(.12,1.3,.3);hs.add(mesh(cylG(.119,.125,.17,20,true,.38*Math.PI,1.24*Math.PI),hcD,0,-.05,-.005))}
 if(hst===4){cap(.121,1.3,.3);hs.add(mesh(cylG(.12,.14,.32,22,true,.4*Math.PI,1.2*Math.PI),hcD,0,-.13,-.005))}
 if(hst===5){cap(.12,1.3,.3);const p=mesh(capG(.034,.2),hcM,0,-.06,-.155);p.rotation.x=.35;hs.add(p);hs.add(mesh(torG(.03,.008),M('#222'),0,.04,-.13))}
 if(hst===6){cap(.12,1.3,.3);hs.add(mesh(sphG(.055),hcM,0,.065,-.11))}
 if(hst===7){const o=mesh(geo('afro',()=>new T.SphereGeometry(.16,22,14,0,Math.PI*2,0,1.55)),hcM,0,-.005,-.02);o.rotation.x=-.55;hs.add(o)}
 if(hst===8){cap(.118,1.3,.38);for(let i=0;i<9;i++){const an=Math.PI*(.62+i*.095),b=mesh(capG(.012,.24),hcM,Math.sin(an)*.11,-.12,Math.cos(an)*.11);b.rotation.x=Math.cos(an)*-.25;hs.add(b)}}
 if(hst===9){cap(.112,1.2,.35,M(HAIRC[a.hc],null,{transparent:true,opacity:.75}));hs.add(mesh(BOXG,hcM,0,.115,-.01,.035,.08,.21))}
 if(hst===10){cap(.12,1.2,.35);const f=mesh(BOXG,hcM,.025,.065,.09,.17,.03,.07);f.rotation.set(.55,0,-.3);hs.add(f)}
 if(hst===11){cap(.117,1.25,.35);for(let i=0;i<16;i++){const ph=i*2.39,th=.2+(i%5)*.22,r=.12;hs.add(mesh(sphG(.033,8,6),hcM,Math.sin(th)*Math.sin(ph)*r,Math.cos(th)*r,Math.sin(th)*Math.cos(ph)*r-.01))}}
 /* Barbe */
 const bm=a.beard===1?M(HAIRC[a.hc],null,{transparent:true,opacity:.38}):hcM;
 if(a.beard>=1&&a.beard<=3)hd.add(mesh(sphG(.074),bm,0,-.075,.04,1.24,a.beard===3?1.1:.84,1.04));
 if(a.beard===3)hd.add(mesh(sphG(.045),hcM,0,-.13,.07,1,1.2,.9));
 if(a.beard===4)hd.add(mesh(sphG(.03),hcM,0,-.1,.09,1,1.3,.9));
 if(a.beard>=2)hd.add(mesh(BOXG,hcM,0,-.042,.112,.058,.013,.016));
 /* Couvre-chef */
 const ht=uni?1:a.hat,hcol=M(uni?'#121a2b':CLOTH[a.hatc]);
 if(ht===1||ht===2){const c=mesh(capTop(.124,1.35),hcol);c.rotation.x=-.12;hs.add(c);const v=mesh(BOXG,hcol,0,.045,ht===1?.135:-.135,.16,.012,.1);v.rotation.x=ht===1?-.12:.12;hd.add(v);if(uni)hd.add(mesh(BOXG,M('#e2b13c'),0,.1,.12,.04,.03,.01))}
 if(ht===3){const c=mesh(capTop(.126,1.55),hcol);c.rotation.x=-.15;hs.add(c);hs.add(mesh(cylG(.127,.127,.04,22),hcol,0,.02,-.01))}
 if(ht===4){hd.add(mesh(cylG(.1,.11,.1,20),hcol,0,.15,0));hd.add(mesh(cylG(.19,.19,.012,26),hcol,0,.1,0));hd.add(mesh(cylG(.111,.111,.02,20),M('#111'),0,.11,0))}
 if(ht===5){hd.add(mesh(cylG(.105,.115,.085,20),hcol,0,.135,0));hd.add(mesh(cylG(.12,.18,.04,24),hcol,0,.09,0))}
 if(ht===6){hs.add(mesh(cylG(.119,.119,.035,22),hcol,0,.06,0));hs.add(mesh(sphG(.025),hcol,0,.05,-.125))}
 /* Lunettes */
 if(a.gl===1||a.gl===3){const fm=M(a.gl===3?'#c9a24a':'#1a1a1a');[-1,1].forEach(s=>hd.add(mesh(torG(a.gl===3?.022:.02,.003,16),fm,s*.042,.028,.118)));hd.add(mesh(BOXG,fm,0,.03,.118,.022,.004,.004))}
 if(a.gl===2){const fm=M('#111');[-1,1].forEach(s=>hd.add(mesh(BOXG,SM('#0a0a0a',{metalness:.6,roughness:.1}),s*.042,.026,.12,.045,.026,.006)));hd.add(mesh(BOXG,fm,0,.036,.12,.13,.006,.006))}
 g.add(blob(.9,.9));
 g.userData={legs,arms,hd,spine};return g}
function pose(g,ph,amt,mode){const u=g.userData;if(!u.legs)return;const L=u.legs,A=u.arms;
 if(mode==='seat'){for(const l of L){l.th.rotation.x=-1.45;l.kn.rotation.x=1.45}for(const a of A){a.sh.rotation.x=-1.05;a.el.rotation.x=-.35}return}
 if(mode==='down'){for(const l of L){l.th.rotation.x=0;l.kn.rotation.x=.1}for(const a of A){a.sh.rotation.x=-.2;a.el.rotation.x=-.2}return}
 const s=Math.sin(ph)*amt,c=Math.cos(ph);
 L[0].th.rotation.x=s*.6;L[1].th.rotation.x=-s*.6;L[0].kn.rotation.x=Math.max(0,c)*amt*.95+.04;L[1].kn.rotation.x=Math.max(0,-c)*amt*.95+.04;
 if(mode==='hands'){for(const a of A){a.sh.rotation.x=-2.85;a.el.rotation.x=-.5}return}
 if(mode==='aim'){A[1].sh.rotation.x=-1.52;A[1].el.rotation.x=0;A[0].sh.rotation.x=-1.3;A[0].sh.rotation.z=.5;A[0].el.rotation.x=-.4;return}
 if(mode==='crouch'){for(const l of L){l.th.rotation.x=-1.35;l.kn.rotation.x=2.2}const p=Math.sin(ph)*.25;A[0].sh.rotation.x=-.75+p;A[1].sh.rotation.x=-.75-p;A[0].el.rotation.x=A[1].el.rotation.x=-.5;return}
 if(mode==='fish'){for(const a of A){a.sh.rotation.x=-1.05;a.el.rotation.x=-.25}A[0].sh.rotation.z=.35;return}
 if(mode==='chop'){const p=(Math.sin(ph*1.2)+1)/2;for(const a of A){a.sh.rotation.x=-2.6+p*1.9;a.el.rotation.x=-.3}A[0].sh.rotation.z=.4;return}
 if(mode==='wipe'){A[1].sh.rotation.x=-1.25;A[1].sh.rotation.z=Math.sin(ph)*.35;A[1].el.rotation.x=-.2;A[0].sh.rotation.x=-.2;return}
 if(mode==='cook'){const p=Math.sin(ph)*.18;A[0].sh.rotation.x=-.95+p;A[1].sh.rotation.x=-.95-p;A[0].el.rotation.x=A[1].el.rotation.x=-.65;return}
 if(mode==='swing'){A[1].sh.rotation.x=-2.2;A[1].el.rotation.x=-.8;return}
 A[0].sh.rotation.z=-.06;
 A[0].sh.rotation.x=-s*.55;A[1].sh.rotation.x=s*.55;A[0].el.rotation.x=A[1].el.rotation.x=-.15-amt*.35}
function shoes(ft,t,m,sk){const sole=t<=1?M('#f2f2f0'):M('#1a1614');
 const foot=(mat,r=.048,l=.12)=>{const o=mesh(capG(r,l),mat,0,-.035,.04);o.rotation.x=Math.PI/2;ft.add(o);return o};
 if(t===0){foot(m);ft.add(mesh(BOXG,sole,0,-.066,.04,.105,.028,.26))}
 if(t===1){foot(m);ft.add(mesh(cylG(.06,.062,.11,12),m,0,0,0));ft.add(mesh(BOXG,sole,0,-.066,.04,.105,.03,.26))}
 if(t===2){ft.add(mesh(cylG(.068,.064,.26,12),m,0,.07,0));foot(m,.05,.12);ft.add(mesh(BOXG,sole,0,-.068,.04,.11,.03,.27))}
 if(t===3){foot(m,.045,.13);ft.add(mesh(BOXG,sole,0,-.068,.045,.1,.018,.27))}
 if(t===4){foot(sk,.042,.12);ft.add(mesh(BOXG,m,0,-.07,.04,.105,.022,.26));ft.add(mesh(BOXG,m,0,-.03,.07,.1,.02,.03))}}

function weaponMesh(id){const g=new T.Group(),dk=SM('#202328',{metalness:.7,roughness:.4}),wd=M('#7a5230');g.position.set(0,-.3,.03);
 if(id==='pistolet'){g.add(mesh(BOXG,dk,0,-.07,0,.035,.2,.05));g.add(mesh(BOXG,dk,0,.02,-.03,.032,.05,.1))}
 if(id==='pompe'){const b=mesh(cylG(.018,.018,.75,8),dk,0,-.3,0);g.add(b);g.add(mesh(BOXG,wd,0,-.18,.02,.05,.16,.06));g.add(mesh(BOXG,wd,0,.12,-.02,.05,.3,.07))}
 if(id==='batte'){const b=mesh(cylG(.045,.022,.82,10),M('#c9955a'),0,-.38,0);g.add(b)}
 if(id==='canne'){const r=mesh(cylG(.012,.02,2.2,6),M('#3a2a1a'),0,-.9,.25);r.rotation.x=-.25;g.add(r);g.add(mesh(cylG(.04,.04,.06,10),M('#c9ced6'),0,-.12,.05))}
 if(id==='hache'){g.add(mesh(cylG(.025,.025,.85,8),M('#8a5e3b'),0,-.35,0));g.add(mesh(BOXG,SM('#c9ced6',{metalness:.8,roughness:.3}),0,-.7,.08,.03,.18,.16))}
 if(id==='pioche'){g.add(mesh(cylG(.025,.025,.9,8),M('#8a5e3b'),0,-.38,0));const h=mesh(BOXG,SM('#8d939b',{metalness:.7,roughness:.4}),0,-.78,0,.04,.05,.6);g.add(h)}
 if(id==='couteau'){g.add(mesh(BOXG,M('#1b1d22'),0,-.02,0,.025,.1,.03));g.add(mesh(BOXG,SM('#d8dde3',{metalness:.9,roughness:.2}),0,-.15,0,.008,.17,.03))}
 return g}
