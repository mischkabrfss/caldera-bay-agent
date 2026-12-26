/* Les chiens dessinés de Tirpa : mêmes personnages que dans les vidéos. Balise <t-chien race pose couleur nom>. Le sol est à y = 0. */
(()=>{
const TAU=Math.PI*2,r1=x=>Math.round(x*10)/10,borne=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,p)=>a+(b-a)*p,mix2=(A,B,p)=>[mix(A[0],B[0],p),mix(A[1],B[1],p)];
const E={lin:x=>x,in:x=>x*x*x,out:x=>1-(1-x)**3,io:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,dos:x=>1+2.7*(x-1)**3+1.7*(x-1)**2,elastique:x=>x<=0?0:x>=1?1:2**(-9*x)*Math.sin((x*10-.75)*TAU/3)+1,rebond:x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375}};
const k=(t,a,b,e=E.io)=>e(borne((t-a)/(b-a))),cloche=(t,a,b)=>Math.sin(Math.PI*borne((t-a)/(b-a))),ressort=(t,f=3,d=6)=>t<0?0:Math.exp(-d*t)*Math.cos(TAU*f*t),vague=(t,f=1,p=0)=>Math.sin(TAU*(f*t+p));
let numero=0,ANCRE={},MAIN=[],LISERE='';const id=()=>'i'+(++numero);
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),teinte=(c,d,p)=>{const a=hex(c),b=hex(d);return'#'+a.map((v,i)=>Math.round(mix(v,b[i],p)).toString(16).padStart(2,'0')).join('')},ombre=(c,p=.16)=>teinte(c,'#1B1F3B',p),jour=(c,p=.2)=>teinte(c,'#FFFFFF',p);
const cap=(x1,y1,a,x2,y2,b)=>{const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1e-6;if(d<=Math.abs(a-b)+.01){const[x,y,r]=a>b?[x1,y1,a]:[x2,y2,b];return`M${r1(x-r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2*r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2*r)} 0Z`}const t=Math.atan2(dy,dx),c=Math.acos((a-b)/d),p=(x,y,r,g)=>`${r1(x+r*Math.cos(g))} ${r1(y+r*Math.sin(g))}`;return`M${p(x1,y1,a,t+c)}L${p(x2,y2,b,t+c)}A${r1(b)} ${r1(b)} 0 ${b>a?1:0} 0 ${p(x2,y2,b,t-c)}L${p(x1,y1,a,t-c)}A${r1(a)} ${r1(a)} 0 ${a>b?1:0} 0 ${p(x1,y1,a,t+c)}Z`};
const genou=(hx,hy,fx,fy,l1,l2,s)=>{const dx=fx-hx,dy=fy-hy,d=Math.min(Math.hypot(dx,dy)||1e-6,l1+l2-.01),a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),q=Math.hypot(dx,dy)||1e-6;return[hx+a*dx/q-s*h*dy/q,hy+a*dy/q+s*h*dx/q]};
const forme=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,trait=(d,c,l,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,rond=(x,y,r,f,x2='')=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${f}" ${x2}/>`,oval=(x,y,a,b,f,r=0,x2='')=>`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(Math.max(0,a))}" ry="${r1(Math.max(0,b))}" fill="${f}" ${r?`transform="rotate(${r1(r)} ${r1(x)} ${r1(y)})"`:''} ${x2}/>`,boite=(x,y,l,h,r,f,x2='')=>`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(l)}" height="${r1(h)}" rx="${r}" fill="${f}" ${x2}/>`;
const g=(tr,...c)=>`<g transform="${tr}">${c.join('')}</g>`,tr=(x,y,s=1,rot=0,sy=s)=>`translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${Math.round(s*1000)/1000} ${Math.round(sy*1000)/1000})`;
const ENCRE='#14171A',GRIS='#C9D2D6',LANGUE='#FF7C93';
const RACES={
 nala:{corps:150,rc:77,rh:61,patte:142,rp:21,tete:73,museau:70,rm:32,oreille:'tombe',lo:92,queue:'plume',c1:'#DB8F49',c2:'#FFF0D9',co:'#B56A2B',ventre:1,bout:1,chaussette:1,liste:1},
 max:{corps:165,rc:84,rh:66,patte:158,rp:23,tete:75,museau:80,rm:35,oreille:'tombe',lo:86,queue:'plume',c1:'#F1BC62',c2:'#FCE4B4',co:'#D99A3B',ventre:1},
 oslo:{corps:158,rc:82,rh:64,patte:155,rp:22,tete:74,museau:66,rm:31,oreille:'droite',lo:66,queue:'enroulee',c1:'#73869A',c2:'#F6F3EA',co:'#55677A',ventre:1,chaussette:1,masque:1},
 filou:{corps:252,rc:60,rh:52,patte:58,rp:17,tete:62,museau:92,rm:24,oreille:'tombe',lo:104,queue:'fine',c1:'#8C4A29',c2:'#D08A4F',co:'#6B3319',feu:1},
 gina:{corps:122,rc:80,rh:60,patte:92,rp:21,tete:80,museau:30,rm:44,px:-72,oreille:'chauve',lo:80,queue:'courte',c1:'#E9BC86',c2:'#FFF1DC',co:'#CF9A60',ventre:1,masqueNoir:1},
 ruby:{corps:150,rc:76,rh:60,patte:132,rp:20,tete:70,museau:66,rm:31,oreille:'tombe',lo:118,queue:'plume',c1:'#33303A',c2:'#FFF6EA',co:'#221F28',ventre:1,feu:1,chaussette:1,liste:1},
 moka:{corps:128,rc:76,rh:62,patte:120,rp:20,tete:76,museau:52,rm:30,oreille:'tombe',lo:84,queue:'boule',c1:'#7A5140',c2:'#9A6C57',co:'#5F3C2E',boucles:1}};
function chien(o={}){
 const R={...RACES[o.race||'nala'],...(o.robe||{})},p=o.pose||{},A=borne(p.assis||0),H=o.harnais,nom=o.nom??'',s=o.s??1,dir=o.dir??1,[cdx,cdy,crot]=p.corps||[0,0,0],et=p.etire??1,sol=0;
 const hauteur=R.patte+R.rc*.62,L=R.corps*et;let C=[L*.46+cdx,-hauteur+cdy],F=[-L*.54+cdx,-(R.patte+R.rh*.72)+cdy];
 if(crot){const a=crot*Math.PI/180,m=[cdx,-hauteur*.95+cdy],q=P=>{const x=P[0]-m[0],y=P[1]-m[1];return[m[0]+x*Math.cos(a)-y*Math.sin(a),m[1]+x*Math.sin(a)+y*Math.cos(a)]};C=q(C);F=q(F)}
 C=mix2(C,[L*.16+cdx,-hauteur*1.12+cdy],A);F=mix2(F,[-L*.36+cdx,-R.rh*1.02+cdy],A);
 const ax=Math.atan2(C[1]-F[1],C[0]-F[0]),U=(u,v,O=C)=>[O[0]+u*Math.cos(ax)-v*Math.sin(ax),O[1]+u*Math.sin(ax)+v*Math.cos(ax)];
 const loin=ombre(R.c1,.24),pied=R.chaussette?R.c2:R.c1,PT=p.pattes||[[0,0],[0,0],[0,0],[0,0]];
 const membre=(i,avant,pres)=>{const e=U(avant?-4:-2,avant?R.rc*.34:R.rh*.22,avant?C:F),dec=pres?0:avant?26:30,x0=avant?mix(L*.46,L*.34,A):mix(-L*.60,-L*.36+R.rh*.95,A),f=[x0+cdx*.0+dec+PT[i][0],sol+Math.min(0,PT[i][1])],l=Math.max(R.patte+(avant?R.rc*.34:R.rh*.5),40),h=[e[0]+dec*.6,avant?e[1]:Math.min(e[1],mix(e[1],-R.rp*2.6,A))],D=Math.hypot(f[0]-h[0],f[1]-R.rp*.7-h[1]),l1=avant?l*.52:mix(l*.52,D*.58,A),l2=avant?l*.56:mix(l*.56,D*.56,A),q=genou(h[0],h[1],f[0],f[1]-R.rp*.7,l1,l2,avant?-1:A>.5?-1:1),c=pres?R.c1:loin,cp=pres?pied:ombre(pied,.22),ep=avant?R.rp*1.35:mix(R.rp*1.9,R.rp*2.35,A);
  return forme(cap(h[0],h[1],ep,q[0],q[1],R.rp*.98),c)+forme(cap(q[0],q[1],R.rp*.98,f[0],f[1]-R.rp*.8,R.rp*.78),c)+forme(cap(f[0]-2,f[1]-R.rp*.66,R.rp*.86,f[0]+R.rp*.85,f[1]-R.rp*.6,R.rp*.72),cp)};
 const T0=U(-R.rh*.72,-R.rh*.42,F),q=(p.queue??0)*Math.PI/180;let queue='';
 {const v=(a,l)=>[T0[0]+Math.cos(a)*l,T0[1]+Math.sin(a)*l],b0=-Math.PI*.72+q;
  if(R.queue==='courte')queue=forme(cap(T0[0],T0[1],14,...v(b0,16),10),R.c1);
  else if(R.queue==='boule'){const m=v(b0+.2,58);queue=forme(cap(T0[0],T0[1],11,m[0],m[1],9),R.c1)+[0,1,2,3,4].map(i=>rond(m[0]+Math.cos(i*TAU/5)*15,m[1]+Math.sin(i*TAU/5)*15,21,i%2?R.c2:R.c1)).join('')}
  else if(R.queue==='enroulee'){const a=v(b0+.35,62),c=v(b0+1.0,96),d=v(b0+1.45,70);queue=trait(`M${r1(T0[0])} ${r1(T0[1])}C${a.map(r1)} ${c.map(r1)} ${d.map(r1)}`,R.c1,38)+trait(`M${r1(c[0]-14)} ${r1(c[1]+22)}Q${r1(c[0]+4)} ${r1(c[1]+4)} ${d.map(r1)}`,R.c2,26)}
  else{const l=R.queue==='fine'?112:122,a=v(b0+.55,l*.45),c=v(b0-.12+q*.35,l*.86),d=v(b0-.42+q*.6,l*1.12);queue=trait(`M${r1(T0[0])} ${r1(T0[1])}C${a.map(r1)} ${c.map(r1)} ${d.map(r1)}`,R.c1,R.queue==='fine'?16:30);if(R.bout)queue+=trait(`M${r1(mix(c[0],d[0],.45))} ${r1(mix(c[1],d[1],.45))}L${d.map(r1)}`,R.c2,26)}}
 const corpsD=cap(F[0],F[1],R.rh,C[0],C[1],R.rc),ic=id(),iv=id();
 const cou=U(R.rc*.42,-R.rc*.34),[tdx,tdy,trot]=p.tete||[0,0,0],N=mix2([C[0]+R.rc*.72,C[1]-R.rc*1.02],[C[0]+R.rc*.62,C[1]-R.rc*1.12],A),TT=[N[0]+tdx,N[1]+tdy];
 const boucles=(x,y,r,n,c)=>Array.from({length:n},(_,i)=>rond(x+Math.cos(i*TAU/n)*r*.72,y+Math.sin(i*TAU/n)*r*.72,r*.46,c)).join('');
 let corps=forme(cap(cou[0],cou[1],R.rc*.62,TT[0]-R.tete*.1,TT[1]+R.tete*.2,R.tete*.62),R.c1)+forme(corpsD,R.c1);
 if(R.boucles)corps+=boucles(C[0],C[1],R.rc*1.04,11,R.c1)+boucles(F[0],F[1],R.rh*1.04,9,R.c1);
 corps+=`<clipPath id="${ic}"><path d="${corpsD}"/></clipPath><g clip-path="url(#${ic})">`;
 if(R.ventre){const a=U(R.rc*.55,R.rc*.72),b=U(-R.rh*.1,R.rh*1.02,F);corps+=forme(cap(a[0],a[1],R.rc*.62,b[0],b[1],R.rh*.36),R.c2)}
 {const a=U(0,R.rc*1.5),b=U(0,R.rh*1.5,F);corps+=forme(cap(a[0],a[1],R.rc*.86,b[0],b[1],R.rh*.86),'#1B1F3B','opacity=".12"')}
 corps+='</g>';
 let harnais='';
 if(H){const c=H,h2=ombre(c,.28),gros=cap(F[0],F[1],R.rh+5,C[0],C[1],R.rc+6),K=R.rc/77,deg=r1(ax*180/Math.PI),dl=Math.min(1.25,Math.max(1.06,L/140)),px=R.px??-60;
  harnais=`<clipPath id="${iv}"><path d="${gros}"/></clipPath><g clip-path="url(#${iv})">${g(`translate(${r1(C[0])} ${r1(C[1])}) rotate(${deg}) scale(${r1(K*100)/100})`,
   forme(`M${-66*dl}-10h20v130h-20z`,'#22262A'),forme(`M${-112*dl}-110H120V120H8Q6 24 ${-34*dl} 22H${-112*dl}Z`,c),forme(`M${-112*dl}-110H120V-62H${-112*dl}Z`,jour(c,.14)),trait(`M${-112*dl} 22H${-34*dl}Q6 24 8 120`,GRIS,5),trait(`M${-109*dl}-100V22`,h2,5),trait('M52-110Q84-20 60 110',h2,6))}</g>`;
  LISERE=g(tr(o.x||0,o.y||0,s*dir,o.rot||0,s),`<g clip-path="url(#${iv})">`,g(`translate(${r1(C[0])} ${r1(C[1])}) rotate(${deg}) scale(${r1(K*100)/100})`,trait(`M${-112*dl} 22H${-34*dl}Q6 24 8 120`,'#fff',8),trait('M52-110Q84-20 60 110','#fff',7),trait(`M${-109*dl}-100V22`,'#fff',7)),'</g>');
  harnais+=g(`translate(${r1(C[0])} ${r1(C[1])}) rotate(${deg}) scale(${r1(K*100)/100})`,trait(`M${-92*dl}-82C${-86*dl}-116 ${-42*dl}-116 ${-34*dl}-84`,'#22262A',13),`<circle cx="${r1(-104*dl)}" cy="-88" r="10" fill="none" stroke="#9AA7AD" stroke-width="5.5"/>`,`<circle cx="86" cy="8" r="12" fill="none" stroke="#9AA7AD" stroke-width="6"/>`,
   g(`translate(${r1(px*dl)} -26)${dir<0?' scale(-1 1)':''}`,boite(-47,-24,94,48,8,ENCRE),`<rect x="-42" y="-19" width="84" height="38" rx="5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="4 3.4"/>`,texte(nom,0,1,Math.min(33,150/Math.max(3,nom.length)),'#fff',{ancre:'middle',large:78,extra:'dominant-baseline="central"'})))}
 const tete=p.face>.5?teteFace(R,p):teteProfil(R,p),sx=p.face==null?1:mix(1,.72,cloche(p.face,0,1));
 const tt=g(`translate(${r1(TT[0])} ${r1(TT[1])}) rotate(${r1(trot)}) scale(${r1(sx*100)/100} 1)`,tete),sq=p.tasse??1;
 {const sx2=s*dir*Math.min(1.4,2-sq),sy2=s*sq,ro=(o.rot||0)*Math.PI/180,W2=P=>{const x=P[0]*sx2,y=P[1]*sy2;return[(o.x||0)+x*Math.cos(ro)-y*Math.sin(ro),(o.y||0)+x*Math.sin(ro)+y*Math.cos(ro)]},K=R.rc/77,dl=Math.min(1.25,Math.max(1.06,L/140));
  ANCRE={poitrail:W2(U(86*K,8*K)),dos:W2(U(-104*dl*K,-88*K)),plaque:W2(U((R.px??-60)*dl*K,-26*K)),tete:W2(TT),poignee:W2(U(-64*dl*K,-108*K)),gueule:W2([TT[0]+R.tete*.42+R.museau,TT[1]+R.tete*.3]),cou:W2(cou),corps:W2(mix2(C,F,.5))}}
 return g(tr(o.x||0,o.y||0,s*dir*(2-sq>1.4?1.4:2-sq),o.rot||0,s*sq),queue,membre(3,0,0),membre(1,1,0),membre(2,0,1),corps,harnais,membre(0,1,1),A>.02&&R.patte>70?'':'',tt)}
function oreille(R,x,y,angle,pres=1){const c=pres?R.co:ombre(R.co,.22),l=R.lo;
 if(R.oreille==='droite')return g(`translate(${x} ${y}) rotate(${r1(angle*.35)})`,forme(`M-27 14C-24-22-10-${l-6} 2-${l}C16-${l-10} 28-20 28 14Z`,c),forme(`M-12 8C-10-18-4-${l-28} 3-${l-22}C10-${l-30} 15-16 15 8Z`,'#F0A9A4',`opacity="${pres?.8:.45}"`));
 if(R.oreille==='chauve')return g(`translate(${x} ${y}) rotate(${r1(angle*.3)})`,forme(`M-30 18C-36-34-22-${l} 0-${l}C22-${l} 34-34 28 18Z`,c),forme(`M-15 10C-18-26-10-${l-20} 0-${l-20}C11-${l-20} 17-26 14 10Z`,'#F0A9A4',`opacity="${pres?.85:.5}"`));
 return g(`translate(${x} ${y}) rotate(${r1(angle)})`,forme(`M-24-10C-14-26 18-24 26-6C38 24 34 ${l-22} 12 ${l}C-14 ${l+6}-34 ${l-26}-34 34C-34 14-30-2-24-10Z`,c))}
function oeil(p,x,y,s=1){const o=p.oeil??1,[rx,ry]=p.regard||[0,0];if(p.joie>.5)return trait(`M${x-12*s} ${y+4*s}Q${x} ${y-12*s} ${x+12*s} ${y+4*s}`,ENCRE,6*s);if(o<.12)return trait(`M${x-11*s} ${y}Q${x} ${y+6*s} ${x+11*s} ${y}`,ENCRE,5.5*s);return oval(x+rx*2,y+ry*2,10.5*s,13*s*o,ENCRE)+rond(x+rx*4+3.5*s,y+ry*4-4.5*s*o,3.9*s*Math.min(1,o),'#fff')}
const sourcil=(p,x,y,s=1)=>p.sourcil?trait(`M${x-13*s} ${y+p.sourcil*7*s}Q${x} ${y-5*s} ${x+12*s} ${y-p.sourcil*7*s}`,ENCRE,5*s):'';
function teteProfil(R,p){const T=R.tete,M=R.museau,m=R.rm,b=borne(p.bouche||0),x1=T*.42,x2=x1+M,yb=T*.2,ore=p.oreille??0;let s=oreille(R,-T*.02,-T*.78,ore*.8-6,0);
 const a=b*24*Math.PI/180,jx=x1+Math.cos(a)*M*.78,jy=yb+m*.32+Math.sin(a)*M*.95;
 if(b>.04){s+=forme(cap(x1-4,yb+m*.2,m*.7,jx,jy+m*.2,m*.42),ombre(R.masqueNoir?'#4A4038':R.ventre?R.c2:R.c1,.10));const l=borne(p.langue??b);s+=forme(cap(x1+M*.2,yb+m*.5,m*.34,mix(x1+M*.3,jx+4,l),mix(yb+m*.5,jy+m*.35+b*8,l),m*.36),LANGUE)}
 s+=rond(0,0,T,R.c1);if(R.boucles)s+=[0,1,2,3,4,5].map(i=>rond(Math.cos(-2.9+i*.46)*T*.8,Math.sin(-2.9+i*.46)*T*.8,T*.34,R.c1)).join('');
 const mc=R.masqueNoir?'#4A4038':R.masque||R.liste?R.c2:R.ventre?R.c2:R.feu?R.c2:R.c1;
 if(R.masque)s+=forme(cap(T*.18,T*.30,T*.60,x2-8,yb,m),R.c2);if(R.liste)s+=forme(cap(T*.44,-T*.66,T*.12,x1+M*.3,-T*.02,T*.24),R.c2);
 s+=forme(cap(x1,yb,m*1.22,x2,yb-m*.06,m),mc);if(R.feu)s+=oval(T*.42,-T*.52,10,8,R.masqueNoir?R.c1:'#D08A4F',-20);
 s+=oval(x2+m*.62,yb-m*.62,m*.56,m*.44,ENCRE)+oval(x2+m*.5,yb-m*.8,m*.18,m*.09,'#fff',0,'opacity=".55"');
 s+=trait(b>.04?`M${r1(x2+m*.2)} ${r1(yb+m*.72)}Q${r1(x1+M*.4)} ${r1(yb+m*1.05)} ${r1(x1-8)} ${r1(yb+m*.55)}`:`M${r1(x2+m*.55)} ${r1(yb+m*.05)}Q${r1(x2+m*.1)} ${r1(yb+m*.9)} ${r1(x1+M*.35)} ${r1(yb+m*.72)}Q${r1(x1)} ${r1(yb+m*.6)} ${r1(x1-10)} ${r1(yb+m*(.6-.7*(p.sourire??1)))}`,ENCRE,5.5);
 s+=oeil(p,T*.40,-T*.20,T/73)+sourcil(p,T*.42,-T*.56,T/73)+oval(T*.02,T*.30,T*.2,T*.13,'#FF6F61',0,`opacity="${.32*(p.rose??1)}"`);
 return s+oreille(R,-T*.38,-T*(R.oreille==='tombe'?.52:.72),ore,1)}
function teteFace(R,p){const T=R.tete,m=R.rm,b=borne(p.bouche||0),ore=p.oreille??0,mc=R.masqueNoir?'#4A4038':R.ventre||R.feu?R.c2:R.c1,yb=T*.36,lm=R.masqueNoir?T*.62:T*.50;let s='';
 const ox=R.oreille==='tombe'?T*.82:T*.62,oy=R.oreille==='tombe'?-T*.52:-T*.62;
 s+=g('scale(-1 1)',oreille(R,ox,oy,R.oreille==='tombe'?-ore-8:ore+16,1))+oreille(R,ox,oy,R.oreille==='tombe'?-ore-8:ore+16,1);
 s+=oval(0,0,T*1.06,T,R.c1);if(R.boucles)s+=[0,1,2,3,4].map(i=>rond(Math.cos(-2.6+i*.51)*T*.78,Math.sin(-2.6+i*.51)*T*.78,T*.36,R.c1)).join('');
 if(R.masque)s+=oval(-T*.36,T*.22,T*.46,T*.52,R.c2)+oval(T*.36,T*.22,T*.46,T*.52,R.c2)+oval(0,T*.5,T*.6,T*.46,R.c2);if(R.liste)s+=forme(cap(0,-T*.86,T*.10,0,T*.1,T*.24),R.c2);
 if(R.feu)s+=oval(-T*.40,-T*.50,11,8,'#D08A4F',-18)+oval(T*.40,-T*.50,11,8,'#D08A4F',18);
 if(b>.04)s+=oval(0,yb+m*.75+b*10,m*.62,m*(.2+.62*b),'#5B2333')+oval(0,yb+m*1.0+b*17,m*.44,m*(.1+.42*b),LANGUE);
 s+=oval(-lm*.34,yb,lm*.62,m*.92,mc)+oval(lm*.34,yb,lm*.62,m*.92,mc)+oval(0,yb-m*.3,lm*.5,m*.72,mc);
 s+=trait(`M${r1(-lm*.62)} ${r1(yb+m*.42)}Q${r1(-lm*.28)} ${r1(yb+m*.98)} 0 ${r1(yb+m*.45)}Q${r1(lm*.28)} ${r1(yb+m*.98)} ${r1(lm*.62)} ${r1(yb+m*.42)}`,ENCRE,5.5)+trait(`M0 ${r1(yb-m*.1)}V${r1(yb+m*.45)}`,ENCRE,5);
 s+=oval(0,yb-m*.52,m*.62,m*.44,ENCRE)+oval(-m*.14,yb-m*.68,m*.2,m*.1,'#fff',0,'opacity=".55"');
 s+=oeil(p,-T*.42,-T*.12,T/70)+oeil(p,T*.42,-T*.12,T/70)+(q=>g('scale(-1 1)',sourcil(q,T*.42,-T*.5,T/70))+sourcil(q,T*.42,-T*.5,T/70))({sourcil:-(p.sourcil||0)});
 return s+oval(-T*.74,T*.28,T*.17,T*.11,'#FF6F61',0,`opacity="${.34*(p.rose??1)}"`)+oval(T*.74,T*.28,T*.17,T*.11,'#FF6F61',0,`opacity="${.34*(p.rose??1)}"`)}
const pas=(f,a,h)=>{f=((f%1)+1)%1;return f<.55?[mix(a,-a,f/.55),0]:[mix(-a,a,E.io((f-.55)/.45)),-Math.sin(Math.PI*(f-.55)/.45)*h]};
const marche=(f,a=46,h=30)=>({pattes:[pas(f,a,h),pas(f+.5,a,h),pas(f+.75,a,h),pas(f+.25,a,h)],corps:[0,-Math.abs(Math.sin(TAU*f*2))*5,Math.sin(TAU*f*2)*1.2],tete:[0,Math.sin(TAU*f*2+.8)*5,Math.sin(TAU*f*2)*2],oreille:Math.sin(TAU*f*2+1.6)*9,queue:Math.sin(TAU*f*3)*22});
const galop=(f,a=92)=>{const s=Math.sin(TAU*f),c=Math.cos(TAU*f);return{pattes:[pas(f+.02,a,54),pas(f+.14,a,54),pas(f+.55,a,54),pas(f+.66,a,54)],corps:[0,-22-26*Math.max(0,s),c*7],etire:1+.13*c,tete:[8*c,-6*s,-c*7],oreille:26+30*s,queue:-22+c*20}};
function personne(o={}){const p=o.pose||{},s=o.s??1,dir=o.dir??1,T=o.tete??1,peau=o.peau||'#F2B48C',haut=o.haut||'#3557D6',bas=o.bas||'#27304A',chx=o.cheveux||'#4A2B20',ch=o.chaussure||'#F4F1E6',[bx,by,br]=p.buste||[0,0,0],[tx,ty,trr]=p.tete||[0,0,0],hanche=[bx*.5,-168+by],a=br*Math.PI/180,Q=(x,y)=>[hanche[0]+x*Math.cos(a)-y*Math.sin(a),hanche[1]+x*Math.sin(a)+y*Math.cos(a)],ep=Q(4,-112),TT=Q(8+tx,-178+ty),pi=p.pieds||[[14,0],[-14,0]],ma=p.mains||[[52,-190],[-30,-170]];
 const jambe=(f,pres)=>{const h=[hanche[0]+(pres?4:-4),hanche[1]+4],q=genou(h[0],h[1],f[0],f[1]-20,78,82,-1),c=pres?bas:ombre(bas,.25);return forme(cap(h[0],h[1],27,q[0],q[1],20),c)+forme(cap(q[0],q[1],20,f[0],f[1]-24,15),c)+g(`translate(${r1(f[0])} ${r1(f[1])}) rotate(${r1(p.semelle?.[pres?0:1]||0)})`,forme('M-18 0V-20C-18-32 8-32 12-22C26-20 40-16 40 0Z',pres?ch:ombre(ch,.18)))},
 bras=(m,pres)=>{const q=genou(ep[0],ep[1]+10,m[0],m[1],66,66,o.coude??1),c=pres?haut:ombre(haut,.22);return forme(cap(ep[0],ep[1]+10,22,q[0],q[1],17),c)+forme(cap(q[0],q[1],17,m[0],m[1],14),c)+rond(m[0],m[1],15,pres?peau:ombre(peau,.14))};
 const b1=Q(0,8),b2=Q(2,-104);let tronc=forme(cap(b1[0],b1[1],37,b2[0],b2[1],33),haut);if(o.manteau!==0){const c1=Q(-40,34),c2=Q(42,34),c3=Q(34,-40),c4=Q(-34,-40);tronc+=forme(`M${c1.map(r1)}L${c2.map(r1)}L${c3.map(r1)}L${c4.map(r1)}Z`,haut,`stroke="${haut}" stroke-width="16" stroke-linejoin="round"`)}
 const visage=()=>{const j=p.joie>.5,b=borne(p.bouche||0);let v=rond(0,0,48,peau)+oval(47,8,9,8,peau);v+=j?trait('M18-6Q26-17 34-6',ENCRE,5.5):(p.oeil??1)<.15?trait('M18-4H34',ENCRE,5):oval(27+(p.regard?.[0]||0)*2,-5+(p.regard?.[1]||0)*2,5.6,7.4,ENCRE);v+=p.sourcil?trait(`M17 ${-22+p.sourcil*6}L35 ${-22-p.sourcil*6}`,chx,5):'';
  v+=b>.05?forme(`M16 17Q30 ${20+4*b} 40 14Q42 ${20+26*b} 28 ${22+26*b}Q16 ${20+22*b} 16 17Z`,'#7A2030')+(b>.4?oval(29,20+19*b,8,5*b,LANGUE):''):trait(`M18 ${20-(p.sourire??1)*2}Q28 ${20+(p.sourire??1)*9} 38 ${18-(p.sourire??1)*2}`,ENCRE,5);return v+oval(10,15,10,7,'#FF6F61',0,'opacity=".4"')};
 const coiffe={court:()=>forme('M-48 6C-58-40-20-64 12-58C40-54 50-34 44-22C30-34 10-34-4-26C-10-14-18-10-22 8C-30 22-44 18-48 6Z',chx),long:()=>forme('M-50 8C-60-44-18-66 14-58C42-52 48-34 42-22C28-32 8-32-6-24C-8 0-14 30-20 58C-40 64-62 50-58 34C-56 26-50 20-50 8Z',chx),couette:()=>forme('M-48 4C-56-42-18-62 14-57C40-52 48-34 42-22C28-32 8-32-6-24C-12-12-18-6-24 8C-32 18-44 14-48 4Z',chx)+oval(-58+(p.meche||0),6,17,30,chx,18+(p.meche||0))+rond(-46,-14,8,o.accent||'#FF6A1A'),
  bonnet:()=>forme('M-20 10C-30 20-46 16-49 4L-46-10H-10Z',chx)+forme('M-52-10C-56-58-18-74 6-70C36-66 52-44 48-14Z',o.accent||'#FF6A1A')+boite(-56,-22,108,22,11,jour(o.accent||'#FF6A1A',.35))+rond(-12+(p.meche||0),-80,17,jour(o.accent||'#FF6A1A',.35)),chapeau:()=>forme('M-48 6C-54-20-40-40-20-46L20-46C40-40 46-30 44-22C30-30 10-30-4-24C-12-12-20-8-24 8C-34 18-46 14-48 6Z',chx)+(p.sansChapeau?'':g(`translate(0 -34) rotate(-6)`,forme('M-38 0C-38-46-24-50 0-44C24-50 38-46 38 0Z',o.accent||'#14171A'),boite(-60,-6,120,14,7,o.accent||'#14171A'),boite(-38,-18,76,12,2,'#FF6A1A')))}[o.coiffe||'court'];
 const cou=Q(4,-128),tete=forme(cap(cou[0],cou[1],17,TT[0]-4,TT[1]+20,17),ombre(peau,.1))+g(`translate(${r1(TT[0])} ${r1(TT[1])}) rotate(${r1(trr+br*.5)}) scale(${T})`,visage(),coiffe())+(o.echarpe?forme(cap(cou[0]-14,cou[1]+2,17,cou[0]+20,cou[1]+4,17),o.echarpe)+forme(cap(cou[0]-20,cou[1]+4,12,cou[0]-52-(p.vent||0),cou[1]+14-(p.vent||0)*.4,14),o.echarpe):'');
 {const ro=(o.rot||0)*Math.PI/180;MAIN=ma.map(m=>{const x=m[0]*s*dir,y=m[1]*s*(p.tasse??1);return[(o.x||0)+x*Math.cos(ro)-y*Math.sin(ro),(o.y||0)+x*Math.sin(ro)+y*Math.cos(ro)]})}
 return g(tr(o.x||0,o.y||0,s*dir,o.rot||0,s*(p.tasse??1)),bras(ma[1],0),jambe(pi[1],0),jambe(pi[0],1),tronc,tete,bras(ma[0],1))}
const marcheP=(f,a=54)=>{const x=pas(f,a,24),y=pas(f+.5,a,24);return{pieds:[x,y],semelle:[x[1]*-.9,y[1]*-.9],buste:[0,-Math.abs(Math.sin(TAU*f))*7,2],tete:[0,0,Math.sin(TAU*f*2)*2],meche:Math.sin(TAU*f*2)*5}};
function texte(m,x,y,t,c,o={}){return`<text x="${r1(x)}" y="${r1(y)}" font-size="${r1(t)}" fill="${c}" text-anchor="${o.ancre||'middle'}" style="font-family:${o.police||'Anybody'};font-weight:${o.gras||900};font-stretch:${o.large||100}%;letter-spacing:${o.serre??-.02}em" ${o.extra||''}>${m}</text>`}
const HC={orange:'#FF6A1A',noir:'#2A2E33',rouge:'#D8232E',rose:'#EB2D83',turquoise:'#12A5B5',kaki:'#66753F'};
const GENS={fille:{coiffe:'couette',haut:'#FFD23F',bas:'#E2458B',cheveux:'#2A1A14',peau:'#B97A50',accent:'#FF6A1A',s:1,tete:1.34},garcon:{coiffe:'bonnet',haut:'#12A5B5',accent:'#7A3FF2',cheveux:'#A65A2A',peau:'#F6C39F',s:1,tete:1.34},maman:{coiffe:'long',haut:'#7A3FF2',cheveux:'#4A2B20',peau:'#F2B48C',s:1.3}};
const sol=(x,l,o=.15)=>oval(x,3,l,l*.085,'#14171A',0,`opacity="${o}"`),fil=(a,b,mou,c,l=11)=>trait(`M${r1(a[0])} ${r1(a[1])}Q${r1((a[0]+b[0])/2)} ${r1((a[1]+b[1])/2+mou*1.6)} ${r1(b[0])} ${r1(b[1])}`,c,l);
const CONES=[['#EB2D83','#FFD23F'],['#12A5B5','#FFF1D6'],['#FFD23F','#EB2D83'],['#7A3FF2','#FFD23F'],['#D8232E','#FFF1D6'],['#FF6A1A','#FFF1D6'],['#FFF1D6','#EB2D83']],chapeau=(p,s,rot,dir,[c,d])=>g(`translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(rot)}) scale(${r1(s*100)/100*dir} ${r1(s*100)/100})`,forme('M-47-46Q-3-24 45-50L9-168Q0-178-9-168Z',c),forme('M-37-79Q2-60 36-79L26-112Q0-98-28-109ZM-18-140Q0-131 17-142L9-168Q0-178-9-168Z',d),[0,1,2,3,4,5,6].map(i=>oval(Math.cos(i*TAU/7)*13,-178+Math.sin(i*TAU/7)*13,11,7,i%2?c:d,i*51.4)).join(''),rond(0,-178,9,'#fff'));
const nul=[[0,0],[0,0],[0,0],[0,0]];
/* Chaque scène reçoit le temps en secondes et rend le dessin */
const SCENES={
 debout:(t,o)=>sol(0,150)+chien({...o,pose:{queue:Math.sin(t*13)*22,bouche:.45+.2*Math.sin(t*5),tete:[0,Math.sin(t*2.4)*3,Math.sin(t*1.7)*5],oreille:Math.sin(t*2.4)*5,oeil:t%3.4>3.28?0:1}}),
 assis:(t,o)=>{const u=t%5.2,a=k(u,.5,.85,E.dos)-k(u,4.7,5);return sol(-6,130)+chien({...o,pose:{assis:borne(a),corps:[0,-10*Math.max(0,ressort(u-.72,3,6)),0],queue:Math.sin(t*(u>.8?17:9))*24,bouche:.5,joie:u>1.1&&u<2.6?1:0,tete:[0,0,u>.9&&u<4.6?Math.sin(t*3)*7:0],oreille:Math.sin(t*3)*6}})},
 patte:(t,o)=>{const u=t%3.2,h=cloche(u,.35,2.5)**.5,q=Math.sin(t*9)*h;return sol(-6,130)+chien({...o,pose:{assis:1,pattes:[[52*h,-(118+q*16)*h],[0,0],[0,0],[0,0]],queue:Math.sin(t*16)*24,bouche:.55,joie:h>.5?1:0,tete:[0,0,-6*h+Math.sin(t*3)*3],oreille:Math.sin(t*4)*6}})},
 roule:(t,o)=>{const u=t%4.4,R=RACES[o.race]||RACES.nala,c=R.patte+R.rc*.62,q=k(u,.45,.8)-k(u,3.05,3.4),e=Math.cos(Math.PI*q),dos=q>.98,w=dos?Math.sin(t*15):0,y=mix(c,R.rc+R.tete*.62,q),D=chien({...o,pose:{pattes:q>.4?[[10+w*16,-54-w*18],[-24-w*14,-64+w*18],[34-w*16,-46+w*16],[-6+w*14,-60-w*16]].map(p=>[p[0],p[1]*Math.min(1,R.patte/150)]):nul,queue:Math.sin(t*18)*26,bouche:.9,joie:q>.4?1:0,oreille:dos?60+w*8:0,tete:[0,q*R.rc*1.1,w*5]}});return sol(0,150)+g(`translate(${r1(w*5)} ${r1(-y-60*cloche(u,.4,.9)-60*cloche(u,3,3.5))}) rotate(${r1(w*3)}) scale(1 ${r1((Math.abs(e)<.42?Math.sign(e||1)*.42:e)*100)/100}) translate(0 ${r1(c)})`,D)},
 marche:(t,o)=>sol(0,150)+chien({...o,pose:{...marche(t*1.45),bouche:.5}}),
 galop:(t,o)=>sol(0,140,.12)+chien({...o,pose:{...galop(t*1.9),bouche:.8}}),
 saute:(t,o)=>{const u=t%1.5,h=cloche(u,.28,.78);return sol(0,150*(1-.4*h))+chien({...o,y:-120*h,tasse:1-.1*cloche(u,.1,.3)-.12*cloche(u,.76,.98),pose:{pattes:h>.1?[[30,-26],[20,-30],[-24,-22],[-30,-26]]:nul,joie:1,bouche:.8,queue:Math.sin(t*20)*26,oreille:h*34}})},
 flaire:(t,o)=>sol(0,150)+chien({...o,pose:{tete:[26+Math.sin(t*2.2)*16,86+Math.sin(t*9)*5,26],corps:[0,4,3],queue:Math.sin(t*8)*18,oreille:-10,regard:[2,3]}}),
 attend:(t,o)=>{const p={assis:0,queue:Math.sin(t*15)*26,bouche:.12,tete:[0,Math.sin(t*3)*4,Math.sin(t*1.6)*8],oreille:Math.sin(t*3)*7,joie:t%4>2.9?1:0,corps:[0,-4*Math.abs(Math.sin(t*7.5)),0]},D=chien({...o,pose:p}),[x,y]=ANCRE.gueule,b=Math.sin(t*3)*9;return sol(0,150)+D+trait(`M${r1(x-26)} ${r1(y+2)}C${r1(x+30)} ${r1(y+16)} ${r1(x+58+b)} ${r1(y+74)} ${r1(x+24+b)} ${r1(y+122)}S${r1(x-44+b)} ${r1(y+92)} ${r1(x-20)} ${r1(y+14)}`,o.harnais,15)+trait(`M${r1(x-26)} ${r1(y+2)}C${r1(x+30)} ${r1(y+16)} ${r1(x+58+b)} ${r1(y+74)} ${r1(x+24+b)} ${r1(y+122)}S${r1(x-44+b)} ${r1(y+92)} ${r1(x-20)} ${r1(y+14)}`,'#14171A',3.5,'stroke-dasharray="2 12"')},
 jeu:(t,o)=>{const j=o.jeu||{},v=Math.abs(j.v||0),c=borne(j.croque||0),b=v>.1?galop(t*2.5,70+22*Math.min(1,v)):{queue:Math.sin(t*17)*25,corps:[0,-5*Math.abs(Math.sin(t*7)),0],oreille:Math.sin(t*5)*7},q=b.tete||[0,0,0];return sol(0,140,.3)+chien({...o,y:-c*26,pose:{...b,tete:[q[0]*.5+4,q[1]-16-c*10,-20+c*16],bouche:c>.55?.12:.9,joie:c>.05||j.joie?1:0,regard:[2,-3]}})},
 balade:(t,o)=>{const f=t*1.35,G={...GENS[o.gens||'fille']},P=personne({...G,x:-250,y:0,pose:{...marcheP(f),mains:[[74,-176],[-58,-160]],joie:t%5<2.6?1:0,bouche:.4}}),m=MAIN[0],D=chien({...o,x:150,s:.92,pose:{...marche(f),bouche:.6,joie:t%5>3?1:0}});return sol(-250,70)+sol(150,140)+P+fil(m,ANCRE.poitrail,78,o.harnais)+D}
};
const VUES={balade:'-350 -440 720 460',galop:'-300 -400 600 440',saute:'-230 -520 470 545',attend:'-215 -410 500 430',jeu:'-330 -450 660 470'},calme=matchMedia('(prefers-reduced-motion: reduce)'),fige=()=>calme.matches||'fige' in document.documentElement.dataset;
const moi=window.Chien={prenom:'NALA',couleur:'orange',fete:false,seul:null,tous:new Set(),actualise(){this.tous.forEach(c=>c.dessine())},reprend(){cancelAnimationFrame(boucle);dernier=0;boucle=requestAnimationFrame(image)}};
/* Le dessin prend au plus un septième du temps : un petit téléphone dessine moins souvent, la page reste fluide */
let boucle=0,dernier=0,cout=0;
const image=x=>{if(x-dernier>Math.max(39,cout*7)){const dt=Math.min(.12,(x-dernier)/1000),t0=performance.now();dernier=x;let n=0;moi.tous.forEach(c=>{const h=+c.dataset.halte||1/0;if((moi.seul?c===moi.seul:c.vu)&&(c.vit||!('survol' in c.dataset))&&c.t<h){c.t=Math.min(c.t+dt,h);c.dessine();n++}});cout+=(performance.now()-t0-cout)*.2;if(!n||fige())return void(boucle=0)}boucle=requestAnimationFrame(image)};
customElements.define('t-chien',class extends HTMLElement{
 static observedAttributes=['pose'];
 connectedCallback(){this.t=+this.dataset.debut||1.3;if(!this.firstElementChild)this.innerHTML='<svg aria-hidden="true" focusable="false"></svg>';this.svg=this.firstElementChild;moi.tous.add(this);this.dessine();
  this.guette=new IntersectionObserver(([e])=>{this.vu=e.isIntersecting;if(this.vu&&!boucle&&!fige())moi.reprend()},{rootMargin:'40px'});this.guette.observe(this);
  if('survol' in this.dataset){const z=this.closest('[data-reveille]')||this,va=v=>{this.vit=v;if(v&&!boucle&&!fige())moi.reprend()};z.addEventListener('pointerenter',()=>va(true));z.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')va(false)});if(matchMedia('(hover: none)').matches)this.vit=true}}
 disconnectedCallback(){this.guette?.disconnect();moi.tous.delete(this)}
 attributeChangedCallback(){if(this.svg){this.t=0;this.dessine();if(!boucle&&!fige())moi.reprend()}}
 dessine(){const pose=this.getAttribute('pose')||'debout',c=this.getAttribute('couleur')||moi.couleur,nom=this.getAttribute('nom')??(moi.prenom.trim()||'NALA'),race=this.getAttribute('race')||'nala',nu='nu' in this.dataset,o={race,harnais:nu?undefined:HC[c]||HC.orange,nom:nu?'':nom,gens:this.dataset.gens,dir:+this.dataset.dir||1,jeu:this.jeu};
  this.svg.setAttribute('viewBox',this.dataset.vue||VUES[pose]||'-230 -420 460 440');
  let s=(SCENES[pose]||SCENES.debout)(this.t,o);
  if(moi.fete&&'chapeau' in this.dataset&&pose!=='roule'){const a=ANCRE.tete,q=RACES[race].tete/73;s+=chapeau([a[0]-8*q*o.dir,a[1]-22*q],.74*q,-10*o.dir,o.dir,CONES[Object.keys(RACES).indexOf(race)]||CONES[0])}
  this.svg.innerHTML=s}
});

})();
