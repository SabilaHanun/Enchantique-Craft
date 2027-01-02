'use strict';{
const $=i=>document.getElementById(i),CZ=()=>S.cell||2.5,{fonts:FONTS,icons:ICONS,dmc:DMC,rose:ROSE}=window.XS,tr=window.XL.tr;
const HEX={},NAME={};DMC.forEach(([c,n,h])=>{HEX[c]='#'+h;NAME[c]=n});ROSE.forEach(([c,h])=>{HEX['R'+c]='#'+h;NAME['R'+c]=''});
/* kode Rose disimpan dengan awalan R supaya tidak tertukar dengan nomor DMC */
const isR=c=>/^R\d/.test(c),num0=c=>isR(c)?c.slice(1):c,lb=c=>(isR(c)?'Rose ':'DMC ')+num0(c),info=c=>isR(c)?'Mirip DMC '+near(c).map(v=>v[0]).join(' / '):NAME[c]||'';
const SIZES={'4R':[102,152],'5R':[127,178],'6R':[152,203],'8R':[203,254],A5:[148,210],A4:[210,297],A3:[297,420],WP:[108,234],IS:[108,192],F4:[108,135],F3:[108,144],F1:[108,108],I46:[101.6,152.4],I55:[127,127],I57:[127,177.8],I68:[152.4,203.2],I810:[203.2,254],I114:[279.4,355.6]},INC={I46:'4 × 6 in',I55:'5 × 5 in',I57:'5 × 7 in',I68:'6 × 8 in',I810:'8 × 10 in',I114:'11 × 14 in'};
/* ukuran layar: lebar kanvas selalu 108 mm, w = lebar hasil unduhan dalam piksel */
const PX={WP:{n:'Wallpaper HP',w:1440},IS:{n:'Instagram Story',w:1080},F4:{n:'Feed Instagram 4:5',w:1080},F3:{n:'Feed Instagram 3:4',w:1080},F1:{n:'Feed Instagram 1:1',w:1080}};
const scr=()=>PX[S?.size],EK=()=>scr()?scr().w/108:300/25.4,szN=(k=S.size)=>PX[k]?tr(PX[k].n):INC[k]||(k==='CU'?'Custom':k),szX=()=>szN().replace(/ × /g,'x').replace(':','x'),pxT=()=>{const D=dim(),k=EK();return Math.round(D.w*k)+' × '+Math.round(D.h*k)+' px'};
const FIT={'2R':[64,89],'3R':[89,127]};
const FN={DG:'Font D, angka jam digital',1:'Font 1, huruf besar, kecil, angka',2:'Font 2, huruf besar, kecil, angka',N:'Font 3, huruf besar, kecil, angka',3:'Font 4, huruf besar, kecil',4:'Font 5, huruf kecil',5:'Font 6, huruf besar untuk inisial','5A':'Font A, angka ramping','5B':'Font B, angka tebal','5C':'Font C, angka tebal miring'},isNum=f=>f.length===2,MAROON='814';
const PUNC={'.':[0,'#'],',':[0,'.#/#.'],'-':[-2,'###'],':':[-3,'#/./#'],"'":[-8,'#/#'],'+':[-3,'.#./###/.#.'],'/':[-6,'...#/..#./..#./.#../.#../#.../#...'],'♥':[-4,'.#.#./#####/#####/.###./..#..']};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>window.XL.en?String(v):String(v).replace('.',','),cm=(a,b)=>[a,b].map(v=>num(Math.round(v)/10)).join(' × ')+' cm';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- state ---------- */
const blank=()=>({id:uid(),name:tr('Proyek tanpa nama'),size:'5R',cell:2.5,bg:'paper',bd:'v',land:true,grid:true,view:'k',paint:{},objs:[]});
const T=(text,font,o)=>({id:uid(),t:'text',text,font,num:'',sp:0,lh:1,align:'c',pal:['321'],cut:{},x:0,y:0,...o});
const icon=(i,x,y,pal)=>({id:uid(),t:'icon',name:i.name,w:i.w,h:i.h,d:i.d,pal:[...(pal||i.pal)],cut:{},x,y});
function sample(){const s=blank();s.name=tr('Contoh: happy 365 days');
 s.objs=[{id:uid(),t:'photo',x:31.5,y:17,w:89,h:64,fit:'2R',fx:.5,fy:.5},T('happy','1',{y:11}),T('365 days','1',{num:'5B',y:33}),
 icon(ICONS[3],3,3),icon(ICONS[4],1,10),icon(ICONS[2],52,3),icon(ICONS[4],1,24),icon(ICONS[1],53,34)];
 s.objs.forEach(o=>{if(o.t==='text')alignObj(o,'c',s);else if(o.t==='photo')o.x=44.5;else o.x+=o.x>30?11:0;o.y+=o.t==='photo'?12.5:o.t==='text'?5:o.y>25?9:0});return s}
let S,sel=null,cur='321',slot=0,tool='move',zoom=1,wmText='enchantique.craft',dirty=false,ver0,tab='kanvas';
const obj=()=>S.objs.find(o=>o.id===sel);
/* pilihan kotak manual: m = kunci "x,y" yang terpilih */
let SB=null,SR=null;const XY=k=>k.split(',').map(Number),objsOf=b=>(b?.ids||[]).map(i=>S.objs.find(o=>o.id===i)).filter(Boolean);
/* pilihan: m = kotak yang diwarnai manual, ids = teks/foto/ikon/gambar; x0..y1 = batas keseluruhan dalam satuan kotak */
const setSB=(K,ids=[])=>{const D=dim();K=K.filter(k=>{const[x,y]=XY(k);return S.paint[k]&&x>=0&&y>=0&&x<D.c&&y<D.r});const O=objsOf({ids});if(!K.length&&!O.length){SB=null;return}
 const P=K.map(XY),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),X1=[...X],Y1=[...Y];for(const o of O){const[x,y,w,h]=box(o),z=CZ();X.push(Math.floor((x-D.ox)/z+.01));Y.push(Math.floor((y-D.oy)/z+.01));X1.push(Math.ceil((x+w-D.ox)/z-.01)-1);Y1.push(Math.ceil((y+h-D.oy)/z-.01)-1)}
 SB={m:Object.fromEntries(K.map(k=>[k,1])),ids:O.map(o=>o.id),x0:Math.min(...X),y0:Math.min(...Y),x1:Math.max(...X1),y1:Math.max(...Y1)}};
const lift=()=>{const base={...S.paint},own=[];for(const k in SB.m){own.push([...XY(k),S.paint[k]]);delete base[k]}return{base,own,b:SB,ob:objsOf(SB).map(o=>[o.id,o.x,o.y])}};
/* kotak manual tidak boleh keluar kanvas; objek boleh lewat tepi asal masih kelihatan sedikit */
function shift(L,dx,dy){const D=dim(),z=CZ(),R=[[-1e4,1e4],[-1e4,1e4]],lim=(i,a,b)=>{R[i][0]=Math.max(R[i][0],Math.min(0,a));R[i][1]=Math.min(R[i][1],Math.max(0,b))};
 for(const[x,y]of L.own){lim(0,-x,D.c-1-x);lim(1,-y,D.r-1-y)}for(const[id,x,y]of L.ob){const o=S.objs.find(q=>q.id===id);if(!o)continue;if(o.t==='photo'){lim(0,Math.ceil((5-o.w-x)/z),Math.floor((D.w-5-x)/z));lim(1,Math.ceil((5-o.h-y)/z),Math.floor((D.h-5-y)/z))}else{const b=cells(o);lim(0,Math.ceil(-b.x1-x),Math.floor(D.c-1-b.x0-x));lim(1,Math.ceil(-b.y1-y),Math.floor(D.r-1-b.y0-y))}}
 dx=Math.max(R[0][0],Math.min(R[0][1],dx));dy=Math.max(R[1][0],Math.min(R[1][1],dy));S.paint={...L.base};const K=L.own.map(([x,y,c])=>{const k=x+dx+','+(y+dy);S.paint[k]=c;return k});
 for(const[id,x,y]of L.ob){const o=S.objs.find(q=>q.id===id);if(o){const f=o.t==='photo'?z:1;o.x=x+dx*f;o.y=y+dy*f}}setSB(K,L.ob.map(q=>q[0]))}
const selAll=()=>{sel=null;tool='sel';setSB(Object.keys(S.paint),S.objs.map(o=>o.id));if(!SB)toast('Kanvasnya masih kosong.');sync()};
function island(c){const k=c.join();if(!S.paint[k])return[];const s=new Set([k]),q=[c];while(q.length){const[x,y]=q.pop();for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const n=x+i+','+(y+j);if(S.paint[n]&&!s.has(n)){s.add(n);q.push([x+i,y+j])}}}return[...s]}
function dim(s=S){let [w,h]=s.size==='CU'?s.cu||[127,178]:SIZES[s.size]||SIZES['5R'];if(s.land)[w,h]=[h,w];const z=s.cell||2.5,c=Math.floor(w/z+1e-6),r=Math.floor(h/z+1e-6);return{w,h,c,r,ox:(w-c*z)/2,oy:(h-r*z)/2}}

/* ---------- text layout ---------- */
function glyph(f,ch,num){if(!FONTS[f])f='3';
 if(/\d/.test(ch)){const n=num||(FONTS[f][ch]?f:'5A');return FONTS[n][ch]}
 const F=FONTS[f];if(F[ch])return F[ch];
 if(!isNum(f)){const o=F[ch.toLowerCase()]||F[ch.toUpperCase()];if(o)return o}
 return PUNC[ch]||('!?&*×'.includes(ch)?FONTS[2][ch]:null)}
const asc=f=>{let a=0,d=0;for(const c in FONTS[f]){const [t,r]=FONTS[f][c];a=Math.max(a,-t);d=Math.max(d,t+r.split('/').length-1)}return a+d+1};
const cache=new Map();
/* kelipatan 90 derajat tetap pas di grid; sudut lain diputar utuh sebagai satu bentuk (free) */
const isFree=o=>o.t!=='photo'&&(o.rot||0)%90!==0,rad=o=>(o.rot||0)*Math.PI/180;
/* o.z = perbesaran: satu silang tetap satu, tapi menutupi z x z kotak kertas. Digambar sebagai lapisan sendiri (lay). Bentuk sumber b: {c:[[x,y,warna]],u,v (sudut kiri atas),w,h} */
const zz=o=>o.z||1,lay=o=>isDig(o)||isFree(o)||(o.t!=='photo'&&zz(o)>1);
function big(b,z){return z<2?b:{c:b.c.map(([x,y,p])=>[x*z,y*z,p,x+','+y]),u:b.u*z,v:b.v*z,w:b.w*z,h:b.h*z}}
function turn(o,b){const z=zz(o),{u,v,w,h}=b,q=isFree(o)?0:((o.rot||0)/90%4+4)%4,s=q%2?Math.floor((w-h)/2):0;return b.c.map(([X,Y,p,k])=>{const x=X-u,y=Y-v;return[u+(q===0?x:q===1?h-z-y+s:q===2?w-z-x:y+s),v+(q===0?y:q===1?x-s:q===2?h-z-y:w-z-x-s),p,k||X+','+Y]})}
/* titik (u,v) dalam kotak sumber -> posisi di grid, dan sebaliknya. q = cells(o), berisi titik pusat cu,cv */
function spin(o,u,v,q=cells(o)){const t=rad(o),c=Math.cos(t),s=Math.sin(t),a=u-q.cu,b=v-q.cv;return[a*c-b*s+q.cu,a*s+b*c+q.cv]}
function local(o,mx,my){const D=dim(),q=cells(o),t=rad(o),c=Math.cos(t),s=Math.sin(t),a=(mx-D.ox)/CZ()-o.x-q.cu,b=(my-D.oy)/CZ()-o.y-q.cv;return[a*c+b*s+q.cu,b*c-a*s+q.cv]}
/* empat sudut objek dalam mm, searah jarum jam dari kiri atas */
function corners(o){if(isFree(o)){const D=dim(),q=cells(o);return[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const[a,b]=spin(o,q.u+i*q.w,q.v+j*q.h,q);return[D.ox+(o.x+a)*CZ(),D.oy+(o.y+b)*CZ()]})}const[x,y,w,h]=box(o);return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]}
/* ubah perbesaran dengan titik pusat tetap */
function setZ(o,n){if(n===zz(o))return;const a=cells(o);if(n>1)o.z=n;else delete o.z;const b=cells(o),r=isFree(o)?v=>v:Math.round;o.x=r(o.x+a.cu-b.cu);o.y=r(o.y+a.cv-b.cv)}
const maxZ=o=>{const D=dim(),q=cells(o),z=o.z||1;return Math.max(z,1,Math.min(20,Math.floor(Math.max(D.c,D.r)*z/Math.max(q.w,q.h,1))))};
/* posisi layar -> koordinat jahitan objek; yang miring diputar balik dulu */
const inObj=(o,mx,my)=>{if(isFree(o))return local(o,mx,my);const D=dim();return[(mx-D.ox)/CZ()-o.x,(my-D.oy)/CZ()-o.y]};
const freeCell=(o,mx,my)=>{const[u,v]=inObj(o,mx,my),z=isDig(o)?1:zz(o);return cells(o).c.find(q=>u>=q[0]&&u<q[0]+z&&v>=q[1]&&v<q[1]+z)};
const freeAt=(mx,my)=>{for(const o of [...S.objs].reverse())if(lay(o)){const q=freeCell(o,mx,my);if(q)return[o,q]}return null};
/* Font D, angka jam digital: bukan silang, tapi garis di garis grid (tusuk jelujur/backstitch). o.z = panjang satu ruas garis, dalam kotak.
   Isi cells(o).c: ruas sepanjang satu kotak [x,y,warna,kunci,arah] dari titik grid (x,y); arah 'h' ke kanan, 'v' ke bawah, 'd' = titik saja */
const isDig=o=>o.t==='text'&&o.font==='DG';
const DSEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcfgd','-':'g'};
function digCells(o){const s=o.z||1,gap=Math.max(1,(1+(o.sp||0))*s),miss=new Set();
 const lines=o.text.split('\n').map(line=>{const L=[];let x=0,end=0;
  for(const ch of line){if(ch===' '){x+=2*s;continue}
   const seg=DSEG[ch],w=ch==='1'||ch==='.'||ch===':'?0:s;
   const run=(x0,y0,d)=>{for(let i=0;i<s;i++)L.push(d==='h'?[x0+i,y0,'h']:[x0,y0+i,'v'])};
   if(seg){const r=x+w;for(const q of seg){if(q==='a')run(x,0,'h');if(q==='g')run(x,s,'h');if(q==='d')run(x,2*s,'h');if(q==='b')run(r,0,'v');if(q==='c')run(r,s,'v');if(q==='f')run(x,0,'v');if(q==='e')run(x,s,'v')}}
   else if(ch==='.')L.push([x,2*s,'d']);
   else if(ch===':'){for(const y of s===1?[1,2]:[Math.round(s/2),Math.round(1.5*s)])L.push([x,y,'d'])}
   else{miss.add(ch);continue}
   end=x+w;x+=w+gap}
  return{L,w:end}});
 const W=Math.max(0,...lines.map(l=>l.w)),step=Math.max(2*s+1,3*s+(o.lh||0)),H=2*s+step*(lines.length-1);
 const S0=[];lines.forEach((l,i)=>{const dx=o.align==='l'?0:o.align==='r'?W-l.w:Math.round((W-l.w)/2);for(const[x,y,d]of l.L)S0.push([x+dx,y+i*step,d])});
 const q=isFree(o)?0:((o.rot||0)/90%4+4)%4,sh=q%2?Math.floor((W-H)/2):0,P=(x,y)=>q===0?[x,y]:q===1?[H-y+sh,x-sh]:q===2?[W-x,H-y]:[y+sh,W-x-sh];
 const c=S0.map(([x,y,d])=>{const k=x+','+y+d,a=P(x,y);if(d==='d')return[a[0],a[1],0,k,'d'];const b=P(d==='h'?x+1:x,d==='v'?y+1:y);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),0,k,a[1]===b[1]?'h':'v']});
 const pts=c.flatMap(digPts),v={miss:[...miss],u:0,v:0,w:W,h:H,cu:W/2,cv:H/2,x0:0,y0:0,x1:0,y1:0};
 if(pts.length){let R=pts;if(isFree(o))R=pts.map(([x,y])=>spin(o,x,y,v));const X=R.map(p=>p[0]),Y=R.map(p=>p[1]);v.x0=Math.min(...X);v.y0=Math.min(...Y);v.x1=Math.max(v.x0,Math.max(...X)-1);v.y1=Math.max(v.y0,Math.max(...Y)-1)}
 v.c=c.filter(e=>!o.cut?.[e[3]]);return v}
/* kedua ujung satu ruas, dan semua lubang jarum, dalam koordinat objek */
const digPts=([x,y,,,d])=>d==='d'?[[x,y]]:[[x,y],d==='h'?[x+1,y]:[x,y+1]];
function digGeo(o){const q=cells(o),at=p=>{const[x,y]=isFree(o)?spin(o,p[0],p[1],q):p;return[o.x+x,o.y+y]},H=new Map(),L=[];
 for(const e of q.c){const P=digPts(e).map(at);for(const p of P)H.set(p.join(),p);L.push({c:o.pal[e[2]],d:e[4]==='d',p:P})}return{L,H:[...H.values()]}}
/* di layar: tampilan X = garis benang, tampilan kotak = lubang yang harus ditusuk */
function digDraw(g,o,ox,oy,px,view){const G=digGeo(o),X=p=>ox+p[0]*px,Y=p=>oy+p[1]*px;g.save();g.lineCap='round';
 if(view==='x'){for(const s of G.L){const col=HEX[s.c]||'#000';if(s.d){g.fillStyle=col;g.beginPath();g.arc(X(s.p[0]),Y(s.p[0]),px*.24,0,7);g.fill();continue}const[a,b]=s.p;g.strokeStyle=col;g.lineWidth=Math.max(1,px*.3);g.beginPath();g.moveTo(X(a)+(X(b)-X(a))*.08,Y(a)+(Y(b)-Y(a))*.08);g.lineTo(X(b)-(X(b)-X(a))*.08,Y(b)-(Y(b)-Y(a))*.08);g.stroke()}}
 else for(const p of G.H){g.beginPath();g.arc(X(p),Y(p),Math.max(1.2,px*.18),0,7);g.fillStyle='#141414';g.fill();g.strokeStyle='#ffffff';g.lineWidth=Math.max(.5,px*.05);g.stroke()}
 g.restore()}
function cells(o){ // {c:[[x,y,palIndex]],x0,y0,x1,y1,miss}
 const key=o.t==='text'?JSON.stringify([o.text,o.font,o.num,o.sp,o.lh,o.align,o.cut,o.rot||0,o.z||1]):JSON.stringify([o.w,o.d,o.cut,o.rot||0,o.z||1]);
 let v=cache.get(key);if(v)return v;
 if(isDig(o)){v=digCells(o);if(cache.size>400)cache.clear();cache.set(key,v);return v}
 let c=[],miss=new Set();
 let B;if(o.t==='icon'){for(let i=0;i<o.d.length;i++)if(o.d[i]!=='.')c.push([i%o.w,i/o.w|0,parseInt(o.d[i],36)]);B={c,u:0,v:0,w:o.w,h:o.d.length/o.w}}
 else{const lines=o.text.split('\n').map(line=>{
   const L=[],R={};let bodyR=null,gap=0,any=null;
   for(const ch of line){
    if(ch===' '){gap+=4;continue}
    const g=glyph(o.font,ch,o.num);if(!g){miss.add(ch);continue}
    const rows=g[1].split('/'),lf={};let bl=99,br=-99,al=99,ar=-99;
    rows.forEach((r,i)=>{const y=g[0]+i,a=r.indexOf('#'),b=r.lastIndexOf('#');if(a<0)return;lf[y]=a;al=Math.min(al,a);ar=Math.max(ar,b);if(y>=-4&&y<=0){bl=Math.min(bl,a);br=Math.max(br,b)}});
    if(bl===99){bl=al;br=ar}
    let p=0;if(any!==null){p=bodyR+2-bl;for(const y in lf)for(let k=-1;k<2;k++){const q=R[+y+k];if(q!==undefined)p=Math.max(p,q+2-lf[y])}p+=gap+o.sp}else p=gap;
    rows.forEach((r,i)=>{const y=g[0]+i;for(let x=0;x<r.length;x++)if(r[x]==='#'){L.push([p+x,y]);R[y]=Math.max(R[y]??-99,p+x)}});
    bodyR=Math.max(bodyR??-99,p+br);any=1;gap=0}
   const xs=L.map(q=>q[0]),a=L.length?Math.min(...xs):0;return{L:L.map(([x,y])=>[x-a,y]),w:L.length?Math.max(...xs)-a+1:0}});
  const W=Math.max(...lines.map(l=>l.w)),step=Math.max(4,asc(o.font)+o.lh);
  lines.forEach((l,i)=>{const dx=o.align==='l'?0:o.align==='r'?W-l.w:Math.round((W-l.w)/2);l.L.forEach(([x,y])=>c.push([x+dx,y+i*step,0]))});let y0=1e4,y1=-1e4,x1=0;for(const[x,y]of c){x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}B=c.length?{c,u:0,v:y0,w:x1+1,h:y1-y0+1}:{c,u:0,v:0,w:0,h:0}}
 B=big(B,o.z||1);const cu=B.u+B.w/2,cv=B.v+B.h/2;c=turn(o,B);
 let nx=1e9,ny=1e9,ax=-1e9,ay=-1e9;for(const[x,y]of c){nx=Math.min(nx,x);ny=Math.min(ny,y);ax=Math.max(ax,x);ay=Math.max(ay,y)}
 v={x0:o.rot&&c.length?nx:0,y0:c.length?ny:0,x1:c.length?ax+zz(o)-1:0,y1:c.length?ay+zz(o)-1:0,miss:[...miss],u:B.u,v:B.v,w:B.w,h:B.h,cu,cv};
 if(isFree(o)&&c.length){nx=ny=1e9;ax=ay=-1e9;for(const[x,y]of c)for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const[p,q]=spin(o,x+i*zz(o),y+j*zz(o),v);nx=Math.min(nx,p);ny=Math.min(ny,q);ax=Math.max(ax,p);ay=Math.max(ay,q)}v.x0=nx;v.x1=ax-1;v.y0=ny;v.y1=ay-1}
 v.c=c.filter(q=>!o.cut[q[3]??q[0]+','+q[1]]);
 if(cache.size>400)cache.clear();cache.set(key,v);return v}
function composite(){const D=dim(),m=new Map(),own=new Map(),L=[];let out=0,cur=null;m.free=[];m.cov=new Map();
 for(const o of S.objs){if(o.t==='photo')continue;
  if(isDig(o)){cur=null;L.push({o,dg:1});const G=digGeo(o);for(const s of G.L)m.free.push(s.c);out+=G.H.filter(([x,y])=>x<0||y<0||x>D.c||y>D.r).length;continue}
  if(lay(o)){cur=null;L.push({o});const Q=cells(o),z=zz(o),F=isFree(o);for(const [x,y,p] of Q.c){const[a,b]=F?spin(o,x+z/2,y+z/2,Q):[x+z/2,y+z/2];if(!F)for(let j=0;j<z;j++)for(let i=0;i<z;i++){const u=x+i+o.x,v=y+j+o.y;if(u>=0&&v>=0&&u<D.c&&v<D.r)m.cov.set(v*D.c+u,o.pal[p])}const X=a+o.x,Y=b+o.y;X<0||Y<0||X>D.c||Y>D.r?out++:m.free.push(o.pal[p])}continue}
  if(!cur)L.push(cur={c:[]});for(const [x,y,p] of cells(o).c){const X=x+o.x,Y=y+o.y;if(X<0||Y<0||X>=D.c||Y>=D.r){out++;continue}const i=Y*D.c+X;m.set(i,o.pal[p]);own.set(i,cur)}}
 const top={c:[]};L.push(top);for(const k in S.paint){const [x,y]=k.split(',').map(Number);if(x<0||y<0||x>=D.c||y>=D.r)out++;else{m.set(y*D.c+x,S.paint[k]);own.set(y*D.c+x,top)}}
 for(const[i,c]of m)own.get(i).c.push([i,c]);m.layers=L;m.out=out;return m}
function counts(){const n={},m=composite();for(const v of [...m.values(),...m.free])n[v]=(n[v]||0)+1;return Object.entries(n).sort((a,b)=>b[1]-a[1])}
function alignObj(o,a,s=S){const D=dim(s),b=o.t==='photo'?{x0:0,y0:0,x1:o.w,y1:o.h}:cells(o),W=o.t==='photo'?D.w:D.c,H=o.t==='photo'?D.h:D.r,k=o.t==='photo'?0:1,w=b.x1-b.x0+k,h=b.y1-b.y0+k,R=o.t==='photo'||isFree(o)?v=>v:Math.round;
 if(a==='l')o.x=-b.x0;if(a==='c')o.x=R((W-w)/2)-b.x0;if(a==='r')o.x=W-w-b.x0;
 if(a==='t')o.y=-b.y0;if(a==='m')o.y=R((H-h)/2)-b.y0;if(a==='b')o.y=H-h-b.y0}

/* ---------- drawing ---------- */
const spr=new Map();
const shade=(h,f)=>{const n=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return'rgb('+n.map(v=>Math.round(f<0?v*(1+f):v+(255-v)*f)).join()+')'};
/* satu silang digambar besar sekali per warna, lalu dikecilkan. v: tiga variasi supaya tidak seragam */
const SM=112,smast=new Map();
function master(hex,v,SM=112){const key=hex+v+(SM>112?'b':'');let c=smast.get(key);if(c)return c;let sd=v*977+13;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,j=a=>(rnd()-.5)*a*SM;
 const n=Math.ceil(SM*1.4),l=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),lum=l[0]*.3+l[1]*.59+l[2]*.11;c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),m=(n-SM)/2;g.lineCap='round';
 g.fillStyle='#2a1a1c66';for(const x of[0,1])for(const y of[0,1]){g.beginPath();g.arc(m+x*SM,m+y*SM,SM*.05,0,7);g.fill()}
 const leg=(x1,y1,x2,y2,top)=>{const L=Math.hypot(x2-x1,y2-y1),w=SM*(top?.245:.23),P=new Path2D(),bow=j(.03);P.moveTo(0,-w*.42);P.bezierCurveTo(L*.16,-w*1.02,L*.34,-w*1.06+bow,L*.5,-w*1.05+bow);P.bezierCurveTo(L*.68,-w*1.05+bow,L*.85,-w,L,-w*.42);P.quadraticCurveTo(L+w*.38,0,L,w*.42);P.bezierCurveTo(L*.85,w,L*.68,w*1.05+bow,L*.5,w*1.05+bow);P.bezierCurveTo(L*.34,w*1.05+bow,L*.16,w*1.02,0,w*.42);P.quadraticCurveTo(-w*.38,0,0,-w*.42);
  g.save();g.translate(x1,y1);g.rotate(Math.atan2(y2-y1,x2-x1));
  g.save();g.shadowColor='rgba(38,18,20,.5)';g.shadowBlur=SM*.05;g.shadowOffsetX=SM*.018;g.shadowOffsetY=SM*.035;g.fillStyle=hex;g.fill(P);g.restore();g.clip(P);
  const G=g.createLinearGradient(0,-w*1.05,0,w*1.05);G.addColorStop(0,shade(hex,-.34));G.addColorStop(.2,shade(hex,.04));G.addColorStop(.4,shade(hex,lum<40?.26:.13));G.addColorStop(.64,hex);G.addColorStop(.86,shade(hex,-.26));G.addColorStop(1,shade(hex,-.48));g.fillStyle=G;g.fillRect(-w,-w*1.2,L+w*2,w*2.4);
  const T=u=>.42+.6*Math.sin(Math.PI*Math.max(0,Math.min(1,u)));
  const fib=(q,tw,lw,col)=>{g.lineWidth=lw;g.strokeStyle=col;g.beginPath();for(let i=0;i<=16;i++){const u=i/16,y=(q+tw*(u-.5))*w*T(u);i?g.lineTo(u*L,y):g.moveTo(0,y)}g.stroke()};
  for(let i=0;i<26;i++){const q=(i/25*2-1)*1.05+(rnd()-.5)*.08;fib(q,.42,SM*(.008+rnd()*.009),rnd()<.5?`rgba(255,255,255,${(.03+rnd()*.1).toFixed(2)})`:`rgba(20,0,5,${(.04+rnd()*.13).toFixed(2)})`)}
  for(const q of[-.36,.34])fib(q,.42,SM*.02,shade(hex,-.38));
  g.globalAlpha=lum<40?.4:.5;const R=g.createRadialGradient(L*.5,-w*.3,0,L*.5,-w*.3,L*.34);R.addColorStop(0,'rgba(255,255,255,.3)');R.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=R;g.fillRect(0,-w*1.1,L,w*2.2);g.restore()};
 const a=m+SM*.045,b=m+SM*.955;leg(a+j(.02),a+j(.02),b+j(.02),b+j(.02),0);leg(a+j(.02),b+j(.02),b+j(.02),a+j(.02),1);if(smast.size>240)smast.clear();smast.set(key,c);return c}
function stitch(hex,px,v=0){const key=hex+px.toFixed(2)+v;let c=spr.get(key);if(c)return c;const SM=px>130?448:112;let s=master(hex,v,SM);const n=Math.max(2,Math.ceil(px*1.4)),t=s.width/SM*px;
 while(s.width>n*2.2){const q=document.createElement('canvas');q.width=q.height=Math.ceil(s.width/2);const g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,q.width,q.height);s=q}
 c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,(n-t)/2,(n-t)/2,t,t);if(spr.size>900)spr.clear();spr.set(key,c);return c}
const vary=(x,y)=>(((x*7+y*5+(x*y%4))%3)+3)%3;
let DP=1;function drawCell(g,x,y,px,hex,view){if(view==='x'){const s=stitch(hex,px*DP,vary(Math.round(x/px),Math.round(y/px))),w=s.width/DP;g.drawImage(s,x+px/2-w/2,y+px/2-w/2,w,w)}else{g.fillStyle=hex;g.fillRect(x,y,px,px);g.strokeStyle='#ffffff80';g.lineWidth=Math.max(.5,px*.04);g.strokeRect(x,y,px,px)}}
/* ---------- latar ---------- */
/* p: polkadot [dasar, titik]; s: garis [warna1, warna2, periode mm, lebar2 mm]; f: file [nama, lebar mm]; d: renda, warna di belakangnya. tn: warna garis grid (0 gelap, 1 terang, 2 abu) */
const BG={paper:{n:'Kertas watercolor',f:['paper',65],c:'#f4f3ee'},white:{n:'Putih polos',c:'#ffffff'},
 d1:{n:'Polkadot cokelat mawar',p:['#815451','#fbf8ed'],tn:1},d2:{n:'Polkadot cokelat tua',p:['#544542','#f7cdd2'],tn:1},d3:{n:'Polkadot putih hitam',p:['#ffffff','#101010']},d4:{n:'Polkadot maroon',p:['#730101','#fdfdfd'],tn:1},d5:{n:'Polkadot biru',p:['#c7daeb','#f6fbfe']},d6:{n:'Polkadot mint',p:['#bde3d6','#775950']},d7:{n:'Polkadot pink',p:['#ffdfee','#826d60']},d8:{n:'Polkadot krem',p:['#f8f1df','#6f5d47']},d9:{n:'Polkadot pink lime',p:['#ffb3c5','#f3fec7']},
 s1:{n:'Garis pink',s:['#fffaf8','#f4d8e4']},s2:{n:'Garis biru',s:['#fefaf1','#dbe4eb']},s3:{n:'Garis kuning pink',s:['#f8fad2','#ffbac6']},s4:{n:'Garis hijau',s:['#ffffff','#daecc6']},s5:{n:'Garis biru langit',s:['#ffffff','#bcd4eb']},
 g1:{n:'Gingham pink',g:['#ffffff','#ffdee9','#ffb3c3']},g2:{n:'Gingham kuning',g:['#fffffd','#ffee9c','#ffe26f']},g3:{n:'Gingham merah',g:['#f6dbc7','#cf5254','#a60a12']},g4:{n:'Gingham biru',g:['#ffffff','#deeaf7','#bad6ef']},g5:{n:'Gingham ungu',g:['#ffffff','#e8dff3','#dacaeb']},g6:{n:'Gingham hijau',g:['#ffffff','#daedc3','#cbe2a7']},
 jeans:{n:'Jeans',f:['jeans',70],c:'#2f4a7d',tn:1},knit:{n:'Rajut krem',f:['knit',70],c:'#e8dcc6'},
 l1:{n:'Renda, latar hitam',d:'#000000',tn:2},l2:{n:'Renda, latar maroon',d:'#730101',tn:2},l3:{n:'Renda, latar pink',d:'#ffc9d3',tn:2},l4:{n:'Renda, latar biru',d:'#aac4dd',tn:2}};
const BGG=[['Kertas',['paper','white']],['Polkadot',['d1','d2','d3','d4','d5','d6','d7','d8','d9']],['Stripe',['s1','s2','s3','s4','s5']],['Gingham',['g1','g2','g3','g4','g5','g6']],['Jeans',['jeans']],['Lace',['knit','l1','l2','l3','l4']]];
/* ukuran baku (mm) untuk semua polkadot, garis, dan gingham, termasuk yang dibuat dari gambar */
const DOTS={k:{x:15.4,y:11.8,r:1},m:{x:14.8,y:19,r:2.5},b:{x:36.8,y:36.8,r:6.2}},STRS={k:2.55,m:7.3,b:15.4},GIN=5.4,lumi=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return v[0]*.3+v[1]*.59+v[2]*.11};
const own=d=>d.k==='i'?{n:'',u:d.src,c:d.c,tn:lumi(d.c)<105?1:0}:({n:'',[d.k]:d.c,tn:(d.k==='g'?lumi(d.c[1]):d.k==='p'?lumi(d.c[0]):d.c.reduce((q,c)=>q+lumi(c),0)/d.c.length)<105?1:0}),bgOf=(s=S)=>s.bgd?own(s.bgd):BG[s.bg]||BG.paper,bgFile=b=>b.f?b.f[0]:b.u?'u:'+b.u:b.d?'doily':null,bgI={},tiles=new Map();
function bgLoad(n){return bgI[n]||(bgI[n]=(async()=>{let im;if(n.startsWith('u:')){const f=await get('ph',n.slice(2));if(!f)throw 0;const u=URL.createObjectURL(f);try{im=await toCanvas(u,SPX)}finally{URL.revokeObjectURL(u)}const cu=bgFile(bgOf());Object.keys(bgI).filter(k=>k.startsWith('u:')&&k!==n&&k!==cu&&bgI[k].im).slice(0,-2).forEach(k=>delete bgI[k])}else{im=new Image();im.src='bg/'+n+'.webp';await im.decode()}bgI[n].im=im;tiles.clear();draw();bgpick();filters(curPhoto())})().catch(()=>{delete bgI[n]}))}
const bgReady=(s=S)=>Promise.all([bgFile(bgOf(s)),...new Set(s.objs.map(o=>FR[o.fr]?.f))].filter(Boolean).map(n=>bgLoad(n)));
const small=(im,w,h)=>{let s=im,W=im.width,H=im.height;while(W>w*2&&H>h*2){const q=document.createElement('canvas');q.width=W=Math.ceil(W/2);q.height=H=Math.ceil(H/2);const g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,W,H);s=q}const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,c.width,c.height);return c};
/* w,h dalam mm; k piksel per mm; q: rapat piksel layar */
function paintBg(g,k,w,h,b=bgOf(),dir=S.bd,q=1){const DOT=DOTS[S.bz]||DOTS.m,STR=STRS[S.bz]||STRS.m;const n=bgFile(b),im=n&&bgIm(n);if(n&&!bgI[n]?.im)bgLoad(n);g.save();g.beginPath();g.rect(0,0,w*k,h*k);g.clip();g.fillStyle=b.d||b.c||b.p?.[0]||b.s?.[0]||b.g?.[0];g.fillRect(0,0,w*k,h*k);
 if(b.d){if(im){const m=Math.min(w,h)*.03,L=w>=h,a=(L?w:h)-2*m,c=(L?h:w)-2*m,key='doily'+(a*k*q|0)+'_'+(c*k*q|0);let t=tiles.get(key);if(!t){if(tiles.size>30)tiles.clear();tiles.set(key,t=small(im,a*k*q,c*k*q))}g.translate(w*k/2,h*k/2);if(!L)g.rotate(Math.PI/2);g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=.8*k*q;g.shadowOffsetY=.35*k*q;g.drawImage(t,-a*k/2,-c*k/2,a*k,c*k)}g.restore();return}
 if(dir==='h'){g.translate(w*k,0);g.rotate(Math.PI/2);[w,h]=[h,w]}
 if(b.p){g.fillStyle=b.p[1];g.beginPath();const nx=Math.ceil(w/2/DOT.x)+1,ny=Math.ceil(h/DOT.y)+1;for(let j=-ny;j<=ny;j++){const y=h/2+j*DOT.y/2;for(let i=-nx;i<=nx;i++){const x=w/2+(i+(j&1?.5:0))*DOT.x;g.moveTo((x+DOT.r)*k,y*k);g.arc(x*k,y*k,DOT.r*k,0,7)}}g.fill()}
 else if(b.s){const n=b.s.length,N=Math.ceil(w/2/STR)+n+1,px=v=>Math.round(v*k*q)/q;for(let i=-N;i<=N;i++){const c=((i%n)+n)%n;if(!c)continue;const x=px(w/2+(i-1.5)*STR);g.fillStyle=b.s[c];g.fillRect(x,0,px(w/2+(i-.5)*STR)-x,h*k)}}
 else if(b.g){const px=v=>Math.round(v*k*q)/q,band=s=>{const o=[],N=Math.ceil(s/2/GIN/2)+1;for(let i=-N;i<=N;i++){const x=px(s/2+(2*i-.5)*GIN);o.push([x,px(s/2+(2*i+.5)*GIN)-x])}return o},X=band(w),Y=band(h);g.fillStyle=b.g[1];for(const[x,l]of X)g.fillRect(x,0,l,h*k);for(const[y,l]of Y)g.fillRect(0,y,w*k,l);g.fillStyle=b.g[2];for(const[x,l]of X)for(const[y,m]of Y)g.fillRect(x,y,l,m)}
 else if(im&&b.u&&(b.th||S.bm!=='t')){const f=Math.max(w/im.width,h/im.height)*k*q,W=im.width*f,H=im.height*f,key=n+'C'+(W|0)+HQ;let t=im;if(f<1){t=tiles.get(key);if(!t){if(tiles.size>30)tiles.clear();tiles.set(key,t=small(im,W,H))}}g.imageSmoothingQuality='high';g.drawImage(t,(w*k-W/q)/2,(h*k-H/q)/2,W/q,H/q)}
 else if(im){const tw=(b.f?b.f[1]:{k:35,b:108}[S.bz]||70)*k*q,th=tw*im.height/im.width,key=n+(tw|0);let t=tiles.get(key);if(!t){if(tiles.size>30)tiles.clear();tiles.set(key,t=small(im,tw,th))}const P=g.createPattern(t,'repeat');P.setTransform(new DOMMatrix().scale(tw/q/t.width,th/q/t.height));g.fillStyle=P;g.fillRect(0,0,w*k,h*k)}
 g.restore()}
const GL=[['#8b767b55','#6b565b88','#3b2a2ecc'],['#ffffff38','#ffffff66','#ffffffd0'],['#8a7f8255','#8a7f8299','#8a7f82f0']],GP=[['#b0aaab','#7c7577','#3c3436'],['#a9a3a4','#d0cbcc','#ffffff'],['#b0aaab','#8f888a','#77706f']];
const bgOn=o=>o.bg&&bgOf()!==BG.white&&(bgOf()!==BG.paper||o.view==='x'),gridP=o=>GP[bgOn(o)?bgOf().tn||0:0];
/* Di layar foto dan latar memakai versi kecil (SPX piksel). Versi tajam (HD) baru dimuat waktu mengunduh atau layar penuh, lalu dilepas lagi */
const LITE=matchMedia('(pointer:coarse)').matches,SPX=LITE?1000:1500;let HQ=false,hdN=0;const HD=new Map(),phIm=k=>(HQ&&HD.get(k))||imgs.get(k),bgIm=n=>(HQ&&HD.get(n))||bgI[n]?.im;
async function hdOpen(){hdN++;const Ds=sels().map(i=>pgDoc(i)),Os=Ds.flatMap(d=>d.objs),L=[...new Set(Os.filter(o=>o.t==='photo'&&o.src).map(o=>o.src))].map(k=>[k,k,2400]);for(const n of new Set(Ds.map(d=>bgFile(bgOf(d)))))if(n?.startsWith('u:'))L.push([n,n.slice(2),3000]);
 for(const[k,id,m]of L){if(HD.has(k))continue;const b=await get('ph',id),as=Os.find(o=>o.src===id)?.asset,u=b?URL.createObjectURL(b):as?'/_blob/'+as:null;if(u)try{HD.set(k,await toCanvas(u,m))}catch{}if(b&&u)URL.revokeObjectURL(u)}HQ=hdN>0}
function hdClose(){if(--hdN>0)return;hdN=0;HQ=false;for(const c of HD.values())c.width=0;HD.clear();tiles.clear();crops.clear();CN.clear();for(const k of[...toned.keys()])if(k.endsWith('|hd'))toned.delete(k)}
const hd=async f=>{await hdOpen();try{return await f()}finally{hdClose()}};
const imgs=new Map(); // photo id -> canvas
/* filter foto. con: kontras, lift: hitam memudar, g: gamma per kanal, sh/hi: warna bayangan/terang, glow, grain, vig */
const FLT={pol:['Polaroid',{sat:.84,exp:1.1,con:.3,lift:20,gam:.9,glow:.14,sh:[-6,7,14],hi:[4,1,-12],grain:5,vig:.2}],bw1:['BW Klasik',{bw:1,con:.75,lift:4,grain:15,vig:.3}],bw2:['BW Lembut',{bw:1,exp:1.06,con:.1,lift:20,gam:.86,glow:.26,grain:5}],bw3:['BW Flash',{bw:1,exp:1.17,con:.95,gam:.86,grain:9,vig:.18}],
 kr1:['Cerah Lembut',{sat:.88,exp:1.05,con:.05,lift:12,gam:.8,glow:.22,hi:[3,0,-2]}],kr2:['Pink Susu',{sat:.84,exp:1.03,con:.08,lift:16,gam:.84,glow:.2,sh:[14,2,12],hi:[6,-5,0]}],kr3:['Dingin Bersih',{sat:.82,exp:1.05,con:.22,lift:6,gam:.86,glow:.1,sh:[-4,2,12],hi:[-9,0,5]}],
 cr:['Krem',{sat:.66,exp:1.03,con:.1,lift:20,gam:.9,sh:[12,7,-2],hi:[2,-3,-22],grain:6}],fm:['Film Hangat',{sat:1.1,con:.4,lift:12,sh:[4,2,10],hi:[8,0,-24],grain:10,vig:.18}],rt:['Retro Pudar',{sat:.68,con:.08,lift:34,sh:[-4,10,8],hi:[4,-2,-28],grain:12,vig:.12}],
 dg:['Digicam 2000',{sat:1.24,exp:1.1,con:.6,gam:.94,sh:[-4,0,18],hi:[-4,3,4],grain:9,vig:.26}],sp:['Sepia',{bw:1,con:.35,lift:18,sh:[22,8,-8],hi:[4,-9,-42],grain:9,vig:.22}]};
function tone(im,f){const W=im.width,H=im.height,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,0,0);const I=g.getImageData(0,0,W,H),d=I.data,sat=f.bw?0:f.sat??1,L=[0,1,2].map(k=>{const T=new Float32Array(256);for(let i=0;i<256;i++){let t=Math.min(1,Math.pow(i/255,f.gam||1)*(f.exp||1));t+=(t*t*(3-2*t)-t)*(f.con||0);const v=(f.lift||0)+t*(255-(f.lift||0));T[i]=v+(f.sh?.[k]||0)*(1-t)*(1-t)+(f.hi?.[k]||0)*t*t}return T});
 const n=Math.max(1,Math.round(Math.max(W,H)/1100)),gw=Math.ceil(W/n),N=new Float32Array(gw*Math.ceil(H/n)),gr=f.grain||0;let s=7;if(gr)for(let i=0;i<N.length;i++){s=Math.imul(s,1664525)+1013904223|0;const u=(s>>>8)/16777216;s=Math.imul(s,1664525)+1013904223|0;N[i]=(u+(s>>>8)/16777216-1)*gr*1.6}
 const vg=f.vig||0,wr=f.bw?[.42,.46,.12]:[.299,.587,.114];for(let y=0,i=0;y<H;y++){const vy=(y/H-.5)*2,ny=(y/n|0)*gw;for(let x=0;x<W;x++,i+=4){const r=d[i],G=d[i+1],b=d[i+2],l=r*wr[0]+G*wr[1]+b*wr[2],k=gr?N[ny+(x/n|0)]:0,vx=(x/W-.5)*2,q=(vx*vx+vy*vy)/2,v=1-vg*q*q;
  for(let j=0;j<3;j++){const p=l+((j?j===1?G:b:r)-l)*sat;d[i+j]=L[j][p<0?0:p>255?255:p|0]*v+k}}}
 g.putImageData(I,0,0);if(f.glow){const z=Math.max(1,Math.max(W,H)/48),b=document.createElement('canvas');b.width=Math.max(1,W/z);b.height=Math.max(1,H/z);const q=b.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,b.width,b.height);g.globalCompositeOperation='screen';g.globalAlpha=f.glow;g.imageSmoothingQuality='high';g.drawImage(b,0,0,W,H)}return c}
const toned=new Map();function filtered(o,im){const k=o.src+'|'+o.flt+(HQ&&im===HD.get(o.src)?'|hd':'');let c=toned.get(k);if(!c){if(toned.size>8)toned.delete(toned.keys().next().value);toned.set(k,c=tone(im,FLT[o.flt][1]))}return c}
/* bingkai: pl/pp polaroid landscape/potrait (ukuran asli instax wide & mini, mm), b = pinggiran polos. i = jendela foto dalam pecahan bingkai */
const FR={pl:{f:'pol-l',w:108,h:85.7,i:[.04396,.08154,.91819,.73385]},pp:{f:'pol-p',w:55.6,h:85.8,i:[.08551,.08154,.84086,.73385]}},FCOL=['#ffffff','#f7efdc','#ffd7de','#c9d9e8','#cfdcc4','#d9cbe6','#8c1c32','#2b2326'];
const pola=o=>FR[o.fr],inner=o=>{const p=pola(o);if(p)return[p.i[0]*o.w,p.i[1]*o.h,p.i[2]*o.w,p.i[3]*o.h];if(o.fr!=='b')return[0,0,o.w,o.h];const m=Math.min(o.w,o.h)*.055*(o.fb??1);return[m,m,o.w-2*m,o.h-2*m]};
/* dihitung sendiri, bukan lewat ctx.filter, karena Safari belum mendukungnya. Hasilnya kecil lalu dibesarkan, jadi detail aslinya memang hilang */
const CN=new Map();function censor(o,im,r){const key=[o.src,...r.map(v=>v.toFixed(1)),o.flt||'',o.fs??1,o.sn].join('|');let c=CN.get(key);if(c)return c;
 const[x,y,w,h]=r,z=Math.min(1,1000/Math.max(w,h)),b=document.createElement('canvas');b.width=Math.max(1,Math.round(w*z));b.height=Math.max(1,Math.round(h*z));let g=b.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,x,y,w,h,0,0,b.width,b.height);
 if(FLT[o.flt]){g.globalAlpha=o.fs??1;g.drawImage(tone(im.width*im.height>4e6?b:im,FLT[o.flt][1]),...(im.width*im.height>4e6?[0,0,b.width,b.height]:[x,y,w,h]),0,0,b.width,b.height);g.globalAlpha=1}
 const f=Math.min(1,200/Math.max(b.width,b.height));c=small(b,b.width*f,b.height*f);const W=c.width,H=c.height;g=c.getContext('2d');const I=g.getImageData(0,0,W,H),R=Math.max(1,Math.round(Math.min(W,H)*(.02+.08*o.sn)));let A=Float32Array.from(I.data),B=new Float32Array(A.length);
 const pass=(n,m,sn,sm)=>{for(let j=0;j<m;j++)for(let k=0;k<4;k++){let s=0;const at=i=>A[(Math.max(0,Math.min(n-1,i))*sn+j*sm)*4+k];for(let i=-R;i<=R;i++)s+=at(i);for(let i=0;i<n;i++){B[(i*sn+j*sm)*4+k]=s/(2*R+1);s+=at(i+R+1)-at(i-R)}}[A,B]=[B,A]};
 for(let i=0;i<3;i++){pass(W,H,1,W);pass(H,W,W,1)}I.data.set(A);g.putImageData(I,0,0);if(CN.size>16)CN.delete(CN.keys().next().value);CN.set(key,c);return c}
function putPhoto(g,o,im,x,y,w,h,q={}){const r=crop(o,im),k=w/o.w,p=pola(o),[a,b,c,d]=inner(o).map(v=>v*k),e=p?.35*k:0,B=[x+a-e,y+b-e,c+2*e,d+2*e],fi=p&&bgI[p.f]?.im;if(p&&!fi)bgLoad(p.f);
 g.save();if(p&&!q.flat){const t=Math.abs(g.getTransform().a)||1;g.save();g.shadowColor='rgba(45,25,30,.42)';g.shadowBlur=2.6*k*t;g.shadowOffsetY=.9*k*t;g.fillStyle='#e9e8ea';g.beginPath();g.roundRect(x+.3*k,y+.3*k,w-.6*k,h-.6*k,1.4*k);g.fill();g.restore()}
 if(o.fr==='b'){g.fillStyle=o.fc||'#ffffff';g.fillRect(x,y,w,h);g.strokeStyle='rgba(60,40,45,.16)';g.lineWidth=Math.max(.5,.12*k);g.strokeRect(x+g.lineWidth/2,y+g.lineWidth/2,w-g.lineWidth,h-g.lineWidth)}
 if(o.sn!==undefined){g.imageSmoothingQuality='high';g.drawImage(censor(o,im,r),...B)}else g.drawImage(im,...r,...B);if(FLT[o.flt]&&o.sn===undefined){g.save();g.globalAlpha*=o.fs??1;g.drawImage(q.hi?tone(im,FLT[o.flt][1]):filtered(o,im),...r,...B);g.restore()}
 if(fi){g.imageSmoothingQuality='high';g.drawImage(fi,x,y,w,h)}g.restore()}
function crop(o,im){const[,,cw,ch]=inner(o),r=cw/ch;let w=im.width*(o.cr?.[0]??1),h=im.height*(o.cr?.[1]??1);const ir=w/h;if(ir>r)w=h*r;else h=w/r;return[(im.width-w)*o.fx,(im.height-h)*o.fy,w,h]}
function photo(g,o,k,ph){const im=imgs.get(o.src),x=o.x*k,y=o.y*k,w=o.w*k,h=o.h*k;
 if(im){putPhoto(g,o,im,x,y,w,h);return}if(!ph)return;
 g.fillStyle='#ffe3e6';g.fillRect(x,y,w,h);g.strokeStyle='#9b3d48';g.setLineDash([6,5]);g.lineWidth=1.5;g.strokeRect(x,y,w,h);g.setLineDash([]);
 g.fillStyle='#7c2a38';g.textAlign='center';g.font='500 '+Math.max(11,k*4)+'px "Patrick Hand",sans-serif';g.fillText(tr(o.src?'Foto dimuat…':'Tempat foto '+(o.fit==='C'?'':o.fit)),x+w/2,y+h/2)}
function lines(g,k,over){const D=dim();for(let v=0;v<2;v++){const n=v?D.r:D.c;for(let i=0;i<=n;i++){const ten=i%10===0,five=i%5===0;g.strokeStyle=GL[bgOf().tn||0][ten?2:five?1:0];g.lineWidth=ten?Math.max(1,k*.22):Math.max(.6,k*.09);g.beginPath();const p=(v?D.oy:D.ox)*k+i*CZ()*k;if(v){g.moveTo(D.ox*k,p);g.lineTo((D.ox+D.c*CZ())*k,p)}else{g.moveTo(p,D.oy*k);g.lineTo(p,(D.oy+D.r*CZ())*k)}g.stroke()}}}
/* lapisan berisi banyak jahitan digambar sekali ke kanvas simpanan; selama isinya sama, tinggal ditempel */
const LC=new Map();function layDraw(g,n,A,key,f){let h=A.length;const id=new Map();for(const[i,c]of A){let q=id.get(c);if(q===undefined){q=7;for(let j=0;j<c.length;j++)q=q*31+c.charCodeAt(j)|0;id.set(c,q)}h=Math.imul(h^i,16777619)^q}const W=g.canvas.width,H=g.canvas.height,s=key+'|'+h+'|'+W+'x'+H;let e=LC.get(n);
 if(!e||e.s!==s){if(e?.c)e.c.width=0;for(const[k,v]of LC)if(k>=n+3&&v.c){v.c.width=0;LC.delete(k)}LC.set(n,{s});f(g);return}
 if(!e.c){const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');q.setTransform(g.getTransform());f(q);e.c=c}
 g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(e.c,0,0);g.restore()}
function render(g,k,{view,grid,ph}){const D=dim();paintBg(g,k,D.w,D.h,bgOf(),S.bd,DP);g.save();g.beginPath();g.rect(0,0,D.w*k,D.h*k);g.clip();
 S.objs.forEach(o=>o.t==='photo'&&photo(g,o,k,ph));if(grid)lines(g,k);
 let ln=0;const px=CZ()*k;for(const l of composite().layers){if(l.dg){digDraw(g,l.o,D.ox*k,D.oy*k,px,view)}else if(l.o){const o=l.o,q=cells(o),z=zz(o);g.save();g.translate(D.ox*k+(o.x+q.cu)*px,D.oy*k+(o.y+q.cv)*px);if(isFree(o))g.rotate(rad(o));for(const[x,y,p]of q.c)drawCell(g,(x-q.cu)*px,(y-q.cv)*px,px*z,HEX[o.pal[p]]||'#000',view);g.restore()}else{const f=q=>{for(const [i,c] of l.c)drawCell(q,D.ox*k+(i%D.c)*px,D.oy*k+(i/D.c|0)*px,px,HEX[c]||'#000',view)};if(l.c.length<300||g.canvas!==$('cv'))f(g);else layDraw(g,ln,l.c,[px,DP,view,D.c].join(),f)}ln++}g.restore()}
/* gagang putar: posisi layar [x,y] relatif ke kanvas, plus pusat dan arah dasarnya */
function knob(o,dir){if(!o||o.t==='photo'||tool!=='move')return null;const D=dim(),q=cells(o);if(!q.w)return null;const cx=(D.ox+(o.x+q.cu)*CZ())*K+RU,cy=(D.oy+(o.y+q.cv)*CZ())*K+RU,W=D.w*K+RU*2,H=D.h*K+RU*2;
 for(const a of dir===undefined?[0,180,90,270]:[dir]){const r=Math.max((a%180?q.w:q.h)/2*CZ()*K+26,40),t=((o.rot||0)+a)*Math.PI/180,x=cx+Math.sin(t)*r,y=cy-Math.cos(t)*r;if(dir!==undefined||(x>12&&y>12&&x<W-12&&y<H-12))return{x,y,cx,cy,a,r}}return null}
/* titik sudut untuk mengubah ukuran, hanya di kanvas layar. Selalu di dalam layar supaya objek besar tetap bisa dikecilkan */
function grips(o){if(!o||o.t==='photo'||tool!=='move'||!scr()||!cells(o).c.length)return[];const D=dim(),P=corners(o),mx=(P[0][0]+P[2][0])/2,my=(P[0][1]+P[2][1])/2,W=D.w*K+RU*2,H=D.h*K+RU*2;return P.map(([x,y])=>{const d=Math.hypot(x-mx,y-my)||1,f=Math.max(5,22-d*K);return[Math.max(10,Math.min(W-10,x*K+RU+(x-mx)/d*f)),Math.max(10,Math.min(H-10,y*K+RU+(y-my)/d*f))]})}
function grab(e){const o=obj(),r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,T=e.pointerType==='touch',n=knob(o),kd=n?Math.hypot(x-n.x,y-n.y):1e9;let b=null,G=grips(o);if(G.length){const s=Math.min(Math.hypot(G[1][0]-G[0][0],G[1][1]-G[0][1]),Math.hypot(G[3][0]-G[0][0],G[3][1]-G[0][1])),R=Math.min(T?24:14,Math.max(10,s*.4));G.forEach(([a,c],i)=>{const d=Math.hypot(x-a,y-c);if(d<R&&(!b||d<b.d))b={i,d}})}if(n&&kd<(T?24:15)&&!(b&&b.d<kd))return{n};return b?{i:b.i}:null}
const RU=32;let K=3,drawn=0;
/* penggaris di keempat sisi: satu garis per kotak, lebih panjang tiap 5 dan 10 */
function ruler(g,D,cw,ch){const px=CZ()*K;g.fillStyle='#fffaef';g.fillRect(0,0,cw,ch);
 g.strokeStyle='#b98990';g.fillStyle='#855059';g.font='12.5px "Patrick Hand",sans-serif';g.textBaseline='middle';g.textAlign='center';const st=px*5<21?10:5;
 for(let s=0;s<2;s++){const n=s?D.r:D.c,o=RU+(s?D.oy:D.ox)*K,E=s?cw:ch;for(let i=0;i<=n;i++){const t=i%10===0,f=i%5===0;if(px<3.2&&!f)continue;const p=o+i*px,l=t?13:f?10:6;g.lineWidth=t?1.5:1;g.beginPath();for(const[a,b]of[[RU,RU-l],[E-RU,E-RU+l]]){s?(g.moveTo(a,p),g.lineTo(b,p)):(g.moveTo(p,a),g.lineTo(p,b))}g.stroke();if(i&&i%st===0){for(const q of[10,E-10])s?g.fillText(i,q,p):g.fillText(i,p,q)}}}}

function fitK(){const D=dim(),b=$('sc');return Math.max(.6,Math.min((b.clientWidth-30-RU*2)/D.w,(b.clientHeight-30-RU*2)/D.h))}
function draw(){if(drawn)return;drawn=requestAnimationFrame(()=>{drawn=0;const D=dim();K=fitK()*zoom;const cw=D.w*K+RU*2,ch=D.h*K+RU*2;let r=Math.min(devicePixelRatio||1,LITE?op?1.1:1.6:2);r=Math.min(r,Math.sqrt((LITE?5e6:16e6)/(cw*ch)));const c=$('cv');const W=Math.round(cw*r),H=Math.round(ch*r);if(c.width!==W||c.height!==H){c.width=W;c.height=H}c.style.width=cw+'px';c.style.height=ch+'px';
 const g=c.getContext('2d');DP=r;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,cw,ch);
 ruler(g,D,cw,ch);
 g.save();g.setTransform(r,0,0,r,RU*r,RU*r);render(g,K*1,{view:S.view,grid:S.grid,ph:1});
 const R=SR?[Math.min(SR[0],SR[2]),Math.min(SR[1],SR[3]),Math.max(SR[0],SR[2]),Math.max(SR[1],SR[3])]:SB&&[SB.x0,SB.y0,SB.x1,SB.y1];if(R){const z=CZ()*K,x=D.ox*K+R[0]*z,y=D.oy*K+R[1]*z,w=(R[2]-R[0]+1)*z,h=(R[3]-R[1]+1)*z;g.fillStyle='#4a1a2459';g.beginPath();g.rect(0,0,D.w*K,D.h*K);g.rect(x,y,w,h);g.fill('evenodd');g.lineWidth=2;g.strokeStyle='#fff';g.strokeRect(x,y,w,h);g.setLineDash([6,5]);g.strokeStyle='#b93f74';g.strokeRect(x,y,w,h);g.setLineDash([]);if(!SR&&SB.ids.length+(Object.keys(SB.m).length?1:0)>1){g.lineWidth=1.5;g.strokeStyle='#b93f74';for(const o of objsOf(SB)){const[a,b,c,d]=box(o);g.strokeRect(a*K,b*K,c*K,d*K)}}}
 const o=obj();if(o){const [x,y,w,h]=box(o);g.strokeStyle='#b93f74';g.lineWidth=2;g.setLineDash([7,4]);if(isFree(o)){g.beginPath();corners(o).forEach(([a,b],i)=>i?g.lineTo(a*K,b*K):g.moveTo(a*K,b*K));g.closePath();g.stroke()}else g.strokeRect(x*K-3,y*K-3,w*K+6,h*K+6);g.setLineDash([]);const n=knob(o,op?.k==='turn'?op.a:undefined);if(n){const X=n.x-RU,Y=n.y-RU;g.lineWidth=1.5;g.beginPath();{const f=Math.max(0,1-23/n.r);g.moveTo(n.cx-RU+(n.x-n.cx)*f,n.cy-RU+(n.y-n.cy)*f)}g.lineTo(X,Y);g.stroke();g.beginPath();g.arc(X,Y,10,0,7);g.fillStyle='#b93f74';g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.stroke();g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.arc(X,Y,4.8,.5,5.1);g.stroke();{const t=5.1,x=X+Math.cos(t)*4.8,y=Y+Math.sin(t)*4.8,p=t+Math.PI/2+.25,q=(f,s)=>[x+Math.cos(p)*f-Math.sin(p)*s,y+Math.sin(p)*f+Math.cos(p)*s];g.fillStyle='#fff';g.beginPath();g.moveTo(...q(4.4,0));g.lineTo(...q(-.8,3.4));g.lineTo(...q(-.8,-3.4));g.closePath();g.fill()}g.lineCap='butt'}for(const[a,b]of grips(o)){g.beginPath();g.arc(a-RU,b-RU,7.5,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=2.5;g.strokeStyle='#b93f74';g.stroke()}if(op?.k==='size'){const t=(o.z||1)+' × '+(o.z||1),[a,b]=grips(o)[op.i],X=Math.max(30,Math.min(cw-30,a+(op.i===1||op.i===2?38:-38)))-RU,Y=b-RU;g.font='15px "Patrick Hand",sans-serif';g.fillStyle='#7c2a38';g.beginPath();g.roundRect(X-26,Y-13,52,26,8);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,X,Y+1)}}g.restore()})}
function box(o){const D=dim();if(o.t==='photo')return[o.x,o.y,o.w,o.h];const b=cells(o);return[D.ox+(o.x+b.x0)*CZ(),D.oy+(o.y+b.y0)*CZ(),(b.x1-b.x0+1)*CZ(),(b.y1-b.y0+1)*CZ()]}

/* ---------- halaman ---------- */
const META=['id','name','pgs','pi','tpl','fd'],pgOf=s=>{const p={...s};for(const k of META)delete p[k];return p},pgN=(s=S)=>1+(s.pgs?.length||0),pgAll=(s=S)=>{const L=[...(s.pgs||[])];L.splice(s.pi||0,0,pgOf(s));return L};
const pgDoc=(i,s=S)=>({id:s.id,name:s.name+(pgN(s)>1?' - '+tr('Halaman')+' '+(i+1):''),...pgAll(s)[i]}),allO=d=>[d,...(d.pgs||[])].flatMap(p=>p.objs||[]);
const ser=(s=S)=>{const L=pgAll(s);return JSON.stringify(L.length>1?{id:s.id,name:s.name,...L[0],pgs:L.slice(1)}:{...Object.fromEntries(Object.entries(s).filter(([k])=>!['pgs','pi','tpl','fd'].includes(k)))})};
function pgSet(L,i){const{id,name,tpl,fd}=S;S={id,name,...(tpl?{tpl}:{}),...(fd?{fd}:{}),...L[i]};if(L.length>1){S.pgs=L.filter((_,j)=>j!==i);S.pi=i}else delete S.pid;sel=null;SB=null;slot=0}
/* pindah halaman bukan perubahan, jadi tidak masuk urutan Urungkan */
function pgGo(i){if(op||i<0||i>=pgN()||i===(S.pi||0))return;pgSet(pgAll(),i);last=JSON.stringify(S);later();loadPhotos();sync();$('sc').scrollTo(0,0)}
const pgCopy=p=>{const n=clone(p);n.pid=uid();n.objs.forEach(o=>o.id=uid());return n};
function pgAdd(p){const L=pgAll(),i=(S.pi||0)+1;if(L.length>=30){toast('Maksimal 30 halaman.');return}L[i-1].pid||=uid();p.pid||=uid();L.splice(i,0,p);pgSet(L,i);act();loadPhotos()}
function pgMove(d){const L=pgAll(),i=S.pi||0,j=i+d;if(j<0||j>=L.length)return;L.splice(j,0,L.splice(i,1)[0]);pgSet(L,j);act()}
function pgDel(){const L=pgAll(),i=S.pi||0;if(L.length<2)return;L.splice(i,1);pgSet(L,Math.min(i,L.length-1));act();loadPhotos();toast('Halaman '+(i+1)+' dihapus.','Urungkan',()=>go(hist,fut))}
const TH=new Map();let pgT=0,pgK='',pgB=0;
/* gambar kecil tiap halaman, dibuat ulang hanya kalau isinya berubah */
async function pgThumbs(){pgT=0;if(pgN()<2)return;if(pgB){pgB=2;return}pgB=1;try{for(let i=0;i<pgN();i++){const p=pgAll()[i],j=JSON.stringify(p);if(TH.get(p.pid)?.j!==j&&!op){const d=pgDoc(i);await Promise.all([loadPhotos(d),bgReady(d)]);TH.set(p.pid,{j,u:thumb(d)})}const u=TH.get(p.pid)?.u;if(u)document.querySelectorAll('[data-th="'+p.pid+'"]').forEach(m=>{if(m.src!==u)m.src=u})}}catch(e){console.warn(e)}const g=pgB===2;pgB=0;if(g)pgThumbs()}
function pgSync(){const L=pgAll(),i=S.pi||0,n=L.length,k=JSON.stringify([i,L.map(p=>[p.pid,p.size,p.land,p.cu])])+window.XL.en;if(k!==pgK){pgK=k;const B=$('pgl');B.replaceChildren(...(n<2?[]:L.map((p,j)=>{const b=document.createElement('button');b.className='pgt';b.setAttribute('aria-current',j===i);b.setAttribute('aria-label','Halaman '+(j+1));const m=document.createElement('img');m.alt='';m.dataset.th=p.pid;const u=TH.get(p.pid)?.u;if(u)m.src=u;const s=document.createElement('span');s.dataset.u='';s.textContent=(j+1)+' · '+szN(p.size).replace(/ /g,'\u00a0');b.append(m,s);b.onclick=()=>pgGo(j);return b})));$('pgs').classList.toggle('one',n<2);$('pgc').hidden=n<2;$('pgp').disabled=!i;$('pgn').disabled=i===n-1;const c=B.children[i];if(c)B.scrollLeft=c.offsetLeft-B.offsetLeft-B.clientWidth/2+c.offsetWidth/2}
 if(n>1){clearTimeout(pgT);pgT=setTimeout(pgThumbs,450)}}
$('pgp').onclick=()=>pgMove(-1);$('pgn').onclick=()=>pgMove(1);$('pgd').onclick=()=>pgAdd(pgCopy(pgAll()[S.pi||0]));$('pgx').onclick=pgDel;
let paL=true;const paS=()=>{const k=$('pas').value,q=k==='CU'?S.cu||[127,177.8]:SIZES[k],sq=q[0]===q[1];$('pao').hidden=sq;pr($('pal'),paL);pr($('pap'),!paL)};
$('pga').onclick=()=>{$('pas').innerHTML=$('size').innerHTML;$('pas').value=S.size;paL=!!S.land;paS();$('pa').showModal()};$('pas').onchange=()=>{if(PX[$('pas').value])paL=false;paS()};$('pal').onclick=()=>{paL=true;paS()};$('pap').onclick=()=>{paL=false;paS()};$('pax').onclick=()=>$('pa').close();
$('paf').onsubmit=e=>{e.preventDefault();const k=$('pas').value,p=pgOf(blank());p.size=k;p.view=S.view;p.grid=S.grid;p.cell=PX[k]?1.5:PX[S.size]?2.5:S.cell||2.5;if(k==='CU')p.cu=[...(S.cu||[127,177.8])];p.land=paL&&SIZES[k]?.[0]!==SIZES[k]?.[1]||k==='CU'&&paL;$('pa').close();pgAdd(p)};

/* ---------- history and saving ---------- */
let hist=[],fut=[],last='';
function act(){const j=JSON.stringify(S);if(j!==last){if(last)hist.push(last);if(hist.length>120)hist.shift();fut=[];last=j;dirty=true;later()}sync()}
function go(a,b){if(!a.length)return;b.push(last);last=a.pop();S=JSON.parse(last);SB=null;if(!obj())sel=null;dirty=true;later();loadPhotos();sync()}
let lt=0;const flush=()=>{clearTimeout(lt);lt=0;return put('kv','draft',{S,cur,base:ver0,dirty,...(S.tpl&&TB?{TB}:{})})},later=()=>{clearTimeout(lt);lt=setTimeout(flush,500)};
addEventListener('pagehide',()=>lt&&flush());document.addEventListener('visibilitychange',()=>document.hidden&&lt&&flush());
const mem={ph:{},pr:{},kv:{},ic:{}};let idb;
const open=()=>idb||(idb=new Promise(r=>{try{const q=indexedDB.open('enchantique',1);q.onupgradeneeded=()=>Object.keys(mem).forEach(s=>q.result.createObjectStore(s));q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null)}catch{r(null)}}));
async function tx(s,m,f){const d=await open();if(!d)return;return new Promise(r=>{try{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>r()}catch{r()}})}
const put=(s,k,v)=>{mark(s,k);return rawPut(s,k,v)};
const DUM={'d:couple1':'dummy/couple1.jpg','d:couple2':'dummy/couple2.jpg'},isD=o=>!!o?.src?.startsWith('d:');
const get=async(s,k)=>s==='ph'&&DUM[k]?fetch(DUM[k]).then(r=>r.ok?r.blob():undefined).catch(()=>{}):mem[s][k]??await tx(s,'readonly',o=>o.get(k))??(s==='ph'?await photoDown(k):undefined);
const del=(s,k)=>{mark(s,k,true);return rawDel(s,k)};
const all=async s=>{const v=await tx(s,'readonly',o=>o.getAll())||[],m=new Map(v.map(x=>[x.id,x]));Object.values(mem[s]).forEach(x=>m.set(x.id,x));return[...m.values()]};

async function toCanvas(src,max=2000){const im=new Image();im.src=src;await im.decode();const f=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,im.naturalWidth*f|0);c.height=Math.max(1,im.naturalHeight*f|0);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);c.nw=im.naturalWidth*Math.min(1,4000/Math.max(im.naturalWidth,im.naturalHeight));return c}
async function loadPhotos(s=S){for(const o of s.objs)if(o.t==='photo'&&o.src&&!imgs.has(o.src)){const b=await get('ph',o.src);let u;try{u=b?URL.createObjectURL(b):o.asset?'/_blob/'+o.asset:null;if(u){imgs.set(o.src,await toCanvas(u,SPX));draw();s===S&&filters(curPhoto())}}catch{toast('Foto tidak bisa dimuat. Unggah lagi di tab Foto.')}if(b&&u)URL.revokeObjectURL(u)}}

/* ---------- sinkron Supabase (di web sendiri, bukan di Claude) ----------
   Data di browser tetap yang utama; tiap proyek/ikon/setelan punya catatan {u: diubah, s: terakhir sama dengan online, x: dihapus}. */
const XC={url:'https://qrcciypnpxjhzdcxjlgu.supabase.co',key:'sb_publishable_qEUkbb2zjQeCpTO_seUd6w_65pWG-rB'};
const Y={on:!window.claude&&!/^(localhost|127\.)/.test(location.hostname),s:null,m:new Map(),busy:null,again:false,err:'',at:0,t:0,day:864e5,cl:0};
const rawPut=(s,k,v)=>{v=s==='ph'?v:clone(v);mem[s][k]=v;return tx(s,'readwrite',o=>o.put(v,k))},rawDel=(s,k)=>{delete mem[s][k];return tx(s,'readwrite',o=>o.delete(k))};
const synced=(s,k)=>s==='pr'||s==='ic'||(s==='kv'&&(k==='prefs'||k==='wm'));
const keep=(k,m)=>{Y.m.set(k,m);return tx('kv','readwrite',o=>o.put({...m,id:'m:'+k,k},'m:'+k))},forget=k=>{Y.m.delete(k);return tx('kv','readwrite',o=>o.delete('m:'+k))};
function mark(s,k,x){if(!Y.on||!synced(s,k))return;const q=s+':'+k,m=Y.m.get(q);if(x&&m&&m.s===undefined&&!Y.s)forget(q);else keep(q,{u:Math.max(Date.now(),(m?.u||0)+1),s:m?.s,x:!!x});kick()}
const kick=(t=1200)=>{if(!Y.s)return;clearTimeout(Y.t);Y.t=setTimeout(syncNow,t)};
const netErr=(c,m)=>Object.assign(new Error(m||c),{c});
async function req(path,o={},tok){let r;try{r=await fetch(XC.url+path,{...o,headers:{apikey:XC.key,...(tok?{Authorization:'Bearer '+tok}:{}),...o.headers}})}catch{throw netErr('offline')}
 if(!r.ok){let j={};try{j=await r.json()}catch{}throw Object.assign(netErr(r.status===401||r.status===403?'auth':r.status===404&&/PGRST205|42P01/.test(j.code)||/bucket not found/i.test(j.message||'')?'setup':'server',j.error_code||j.code||j.message),{status:r.status})}return r}
const sess={get(){try{return JSON.parse(localStorage.ench_sb||'null')}catch{return Y.s}},set(v){Y.s=v;try{v?localStorage.ench_sb=JSON.stringify(v):localStorage.removeItem('ench_sb')}catch{}}};
const pack=j=>({at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,uid:j.user.id,email:j.user.email});
const auth=(g,b)=>req('/auth/v1/token?grant_type='+g,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json()).then(pack);
const lock=f=>navigator.locks?navigator.locks.request('ench_sb',f):f();
/* token disegarkan bergantian antar tab, supaya token lama tidak dipakai dua kali */
const token=()=>lock(async()=>{const s=sess.get();if(!s){Y.s=null;throw netErr('auth')}Y.s=s;if(s.exp-Date.now()>9e4)return s.at;
 try{const n=await auth('refresh_token',{refresh_token:s.rt});sess.set(n);return n.at}catch(e){if(e.status>=400&&e.status<500&&e.status!==429){sess.set(null);throw netErr('auth')}throw e}});
const api=async(p,o)=>req(p,o,await token());
const phPath=k=>'/storage/v1/object/photos/'+Y.s.uid+'/'+encodeURIComponent(k);
async function photoDown(k){if(!Y.on||!Y.s)return;try{const b=await(await api(phPath(k).replace('/object/','/object/authenticated/'))).blob();await rawPut('ph',k,b);keep('ph:'+k,{u:1,s:1});return b}catch{return}}
async function photoUp(k){if(Y.m.get('ph:'+k))return;const b=mem.ph[k]??await tx('ph','readonly',o=>o.get(k));if(!b)return;await api(phPath(k),{method:'POST',headers:{'Content-Type':b.type||'image/jpeg','x-upsert':'true'},body:b});keep('ph:'+k,{u:1,s:1})}
const locGet=q=>{const[s,k]=[q.slice(0,2),q.slice(3)];return s==='ph'?null:get(s,k)};
const srcs=(s,v)=>{if(!v)return[];if(s==='pr'){const d=JSON.parse(v.data);return[...allO(d).filter(o=>o.t==='photo').flatMap(o=>[o.src,o.real?.src]).filter(k=>k&&!DUM[k]),...[d,...(d.pgs||[])].flatMap(p=>p.bgd?.src?[p.bgd.src]:[])]}return[...(v.bgs||[]).filter(b=>b.src).map(b=>b.src),...(v.dums||[]).map(d=>d.id)]};
async function pushOne(q){const m=Y.m.get(q);if(!m)return;const s=q.slice(0,2),k=q.slice(3),v=m.x?null:await locGet(q);if(!m.x&&!v){forget(q);return}
 for(const k of srcs(s,v))await photoUp(k);
 await api('/rest/v1/items?on_conflict=user_id,kind,id',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:Y.s.uid,kind:s,id:k,data:v,updated:m.u,deleted:!!m.x})});
 const n=Y.m.get(q);if(n)await keep(q,{...n,s:m.u})}
/* hasil dari perangkat lain masuk ke browser ini */
async function takeOne(r){const s=r.kind,k=r.id,q=s+':'+k;if(r.deleted){await rawDel(s,k);await keep(q,{u:r.updated,s:r.updated,x:true})}else{await rawPut(s,k,r.data);await keep(q,{u:r.updated,s:r.updated})}
 if(s==='pr'){projects=projects.filter(p=>p.id!==k);if(!r.deleted)projects.push(r.data);
  if(k===S.id){if(r.deleted)dirty=true;else if(!dirty&&!op&&r.data.updated!==ver0){const pi=S.pi||0;load(JSON.parse(r.data.data));pgGo(Math.min(pi,pgN()-1));toast('Proyek ini diperbarui dari perangkat lain.')}}}
 else if(s==='ic'){myIcons=myIcons.filter(i=>i.id!==k);if(!r.deleted)myIcons=[r.data,...myIcons]}
 else if(!r.deleted&&k==='prefs'){Object.assign(PF,clone(r.data));cur=conv(cur);M.c=conv(M.c)}else if(!r.deleted&&k==='wm')wmText=r.data.t||wmText}
/* sama-sama berubah sejak sinkron terakhir: proyek yang kalah disimpan sebagai salinan, tidak ada yang hilang */
async function clash(q,r){const m=Y.m.get(q),v=m.x?null:await locGet(q);
 if(m.x||!v)return takeOne(r);if(r.deleted)return pushOne(q);
 if(r.kind==='pr'){if(v.data===r.data.data)return takeOne(r);const mine=(v.updated||0)>(r.data.updated||0),L=mine?r.data:v,d=JSON.parse(L.data);d.id=uid();d.name=(d.name+' (2)').slice(0,60);const c={...L,id:d.id,name:d.name,data:JSON.stringify(d)};await put('pr',c.id,c);projects.push(c);toast('Proyek ini diubah di dua perangkat. Dua-duanya disimpan.');return mine?pushOne(q):takeOne(r)}
 if(r.id==='prefs'&&r.kind==='kv'&&m.s===undefined){const a=clone(r.data);for(const k of['fav','rec','hide','bhide'])PF[k]=[...new Set([...(PF[k]||[]),...(a[k]||[])])];PF.rec=PF.rec.slice(0,12);PF.names={...a.names,...PF.names};PF.bgs=[...PF.bgs,...(a.bgs||[]).filter(g=>!PF.bgs.some(v=>v.id===g.id))];for(const k of['cats','gcats','folds','dums'])PF[k]=[...PF[k],...(a[k]||[]).filter(g=>!PF[k].some(v=>v.id===g.id))];PF.icat={...a.icat,...PF.icat};PF.glyphs=gfMerge(a.glyphs,PF.glyphs);await rawPut('kv','prefs',PF);return pushOne(q)}
 return m.u>r.updated?pushOne(q):takeOne(r)}
/* foto online yang tidak dipakai proyek, latar, atau kanvas mana pun selama 24 jam dihapus. Yang ternyata masih dipakai tapi tidak ada online diunggah ulang */
async function photoClean(R){if(Date.now()-Y.cl<36e5)return;Y.cl=Date.now();
 const P=await all('pr'),K=await get('kv','prefs'),ids=new Set(P.map(p=>p.id));for(const r of R.values())if(!r.deleted&&(r.kind==='pr'&&!ids.has(r.id)||r.kind==='kv'&&r.id==='prefs'&&!K))return;
 const need=new Set([...P.flatMap(p=>srcs('pr',p)),...srcs('kv',K),...srcs('kv',PF)]),use=new Set(need);for(const d of[JSON.stringify(S),...hist,...fut])if(d)srcs('pr',{data:d}).forEach(k=>use.add(k));
 const J={'Content-Type':'application/json'},F=[];for(let i=0;;i+=1000){const a=await(await api('/storage/v1/object/list/photos',{method:'POST',headers:J,body:JSON.stringify({prefix:Y.s.uid,limit:1000,offset:i,sortBy:{column:'name',order:'asc'}})})).json();F.push(...a.filter(f=>f.id));if(a.length<1000)break}
 const on=new Set(F.map(f=>f.name));for(const k of need)if(!on.has(k)&&(mem.ph[k]??await tx('ph','readonly',o=>o.get(k)))){await forget('ph:'+k);await photoUp(k)}
 const old=(await tx('kv','readonly',o=>o.get('m-orph')))?.o||{},o={},now=Date.now(),X=[];for(const f of F){if(use.has(f.name))continue;const t=o[f.name]=old[f.name]||now;if(now-t>=Y.day&&now-Date.parse(f.updated_at||f.created_at)>=Y.day)X.push(f.name)}
 for(let i=0;i<X.length;i+=100){const d=await(await api('/storage/v1/object/photos',{method:'DELETE',headers:J,body:JSON.stringify({prefixes:X.slice(i,i+100).map(k=>Y.s.uid+'/'+k)})})).json();for(const f of d){const k=f.name.split('/').pop();delete o[k];await forget('ph:'+k)}}
 await tx('kv','readwrite',s=>s.put({id:'m-orph',o},'m-orph'))}
async function syncRun(){await token();const me=await tx('kv','readonly',o=>o.get('m-uid'));
 if(me!==Y.s.uid){for(const[q,m]of[...Y.m])q.startsWith('ph:')||m.x?await forget(q):await keep(q,{...m,s:undefined});await tx('kv','readwrite',o=>o.put(Y.s.uid,'m-uid'))}
 const R=new Map();for(let i=0;;i+=1000){const a=await(await api('/rest/v1/items?select=kind,id,updated,deleted&order=kind,id&limit=1000&offset='+i)).json();a.forEach(r=>R.set(r.kind+':'+r.id,r));if(a.length<1000)break}
 for(const[s,L]of[['pr',await all('pr')],['ic',await all('ic')]])for(const v of L)if(!Y.m.has(s+':'+v.id))await keep(s+':'+v.id,{u:v.updated||1});
 for(const k of['prefs','wm'])if(!Y.m.has('kv:'+k)&&await get('kv',k))await keep('kv:'+k,{u:1});
 const want=[],push=[];for(const q of new Set([...R.keys(),...Y.m.keys()])){if(q.startsWith('ph:'))continue;const m=Y.m.get(q),r=R.get(q),lc=m&&(m.u!==m.s||(!r&&!m.x)),rc=r&&r.updated!==m?.s;
  if(!r&&m?.x)await forget(q);else if(r?.deleted&&!m)continue;else if(rc)want.push(r);else if(lc)push.push(q)}
 for(let i=0;i<want.length;i+=10)for(const kd of['pr','ic','kv']){const w=want.slice(i,i+10).filter(r=>r.kind===kd);if(!w.length)continue;
  const rows=await(await api('/rest/v1/items?select=kind,id,data,updated,deleted&kind=eq.'+kd+'&id=in.('+encodeURIComponent(w.map(r=>'"'+r.id+'"').join(','))+')')).json();
  for(const r of rows){const m=Y.m.get(kd+':'+r.id);if(m&&m.u!==m.s)await clash(kd+':'+r.id,r);else await takeOne(r)}}
 for(const q of push)await pushOne(q);if(want.length){bgk=null;sync()}loadPhotos();await photoClean(R).catch(e=>console.warn('photoClean',e))}
function syncNow(){clearTimeout(Y.t);if(!Y.on||!Y.s)return Promise.resolve(false);if(Y.busy){Y.again=true;return Y.busy}
 return Y.busy=(async()=>{account();let ok=false;try{do{Y.again=false;await syncRun()}while(Y.again);Y.err='';Y.at=Date.now();ok=true}catch(e){Y.err=e.c||'server';if(Y.err==='auth')if(!sess.get())Y.s=null;if(!e.c)console.error(e)}
  Y.busy=null;account();if(ok&&[...Y.m].some(([q,m])=>!q.startsWith('ph:')&&m.u!==m.s))kick();return ok})()}
const ERR={offline:'Tidak ada koneksi ke penyimpanan online. Perubahan aman di browser ini dan dikirim nanti.',setup:'Tabel di Supabase belum dibuat. Jalankan SQL-nya dulu.',auth:'Sesi berakhir. Masuk lagi supaya tersinkron.',server:'Penyimpanan online bermasalah. Akan dicoba lagi.'};
function account(){$('acc').hidden=!Y.on;if(!Y.on)return;const s=Y.s;$('ain').hidden=!!s;$('aon').hidden=!s;$('aem').textContent=s?.email||'';
 $('ast').textContent=Y.err?ERR[Y.err]:!s?'Masuk supaya proyekmu sama di laptop dan HP.':Y.busy?'Menyinkronkan…':Y.at?'Tersinkron pukul '+new Date(Y.at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'';$('asy').disabled=!!Y.busy;
 $('pw').textContent=s?'Tersimpan online di akunmu, bisa dibuka dari perangkat lain.':'Tersimpan di browser ini saja.'}
const signIn=()=>{$('lge').textContent='';$('lgp').value='';if(!$('lg').open)$('lg').showModal();$('lgm').focus()};
$('ain').onclick=signIn;$('lgx').onclick=()=>$('lg').close();$('asy').onclick=()=>syncNow();
$('lgf').onsubmit=async e=>{e.preventDefault();const b=$('lgo');b.disabled=true;$('lge').textContent='';try{const s=await auth('password',{email:$('lgm').value.trim(),password:$('lgp').value});sess.set(s);Y.err='';$('lgp').value='';$('lg').close();account();if(await syncNow())toast('Sudah masuk. Proyekmu tersinkron.')}
 catch(x){$('lge').textContent=x.c==='offline'?'Tidak ada koneksi. Coba lagi.':x.status===429?'Terlalu sering mencoba. Tunggu sebentar.':x.message==='email_not_confirmed'?'Email ini belum dikonfirmasi di Supabase.':x.status===400?'Email atau password salah.':'Belum bisa masuk. Coba lagi sebentar.'}finally{b.disabled=false}};
$('aou').onclick=async()=>{const s=Y.s;if(Y.err!=='auth')await syncNow();clearTimeout(Y.t);sess.set(null);Y.err='';account();toast('Sudah keluar. Salinan proyek tetap ada di browser ini.');if(s)req('/auth/v1/logout?scope=local',{method:'POST'},s.at).catch(()=>{})};
async function cloudBoot(){if(!Y.on)return;for(const v of await tx('kv','readonly',o=>o.getAll())||[])if(v?.k&&v.id==='m:'+v.k&&!Y.m.has(v.k))Y.m.set(v.k,{u:v.u,s:v.s,x:v.x});Y.s=sess.get();account();if(Y.s)await syncNow();else signIn();
 document.addEventListener('visibilitychange',()=>!document.hidden&&kick(100));addEventListener('online',()=>kick(100));addEventListener('storage',e=>{if(e.key==='ench_sb'){Y.s=sess.get();account();kick(100)}});setInterval(()=>!document.hidden&&kick(0),60000)}

/* ---------- cloud (saat dibuka di Claude) ---------- */
const C={db:null,user:null,assets:null,dl:null,id:null,ready:false};let projects=[],myIcons=[];
const PF={fav:[],rec:[],hide:[],opt:{},names:{},brand:'dmc',bgs:[],bhide:[],cats:[],gcats:[],icat:{},folds:[{id:'com',n:'Commission'},{id:'my',n:'My Project'}],dums:[],glyphs:{}};let pfT=0;
const priv=()=>C.db.collection('data/users/'+C.id),pdoc=()=>C.db.doc('data/users/'+C.id+'/lists/prefs/main');
function pref(){pfT++;put('kv','prefs',PF);if(C.ready&&C.pf)pdoc().set(clone(PF)).catch(()=>{})}
async function boot(){
 let p0;[projects,myIcons,p0]=await Promise.all([all('pr'),all('ic'),get('kv','prefs')]);if(p0&&!pfT){Object.assign(PF,p0);cur=conv(cur);M.c=conv(M.c)}sync();
 if(!window.claude?.use)return cloudBoot();
 const use=n=>window.claude.use(n).catch(()=>null);use('downloads').then(d=>C.dl=d);
 [C.db,C.user]=await Promise.all([use('db'),use('user')]);
 if(!await C.user?.canEdit().catch(()=>false))return;
 C.assets=await use('assets');C.id=await C.user.id().catch(()=>null);
 if(C.db&&C.id){C.ready=true;const bad=()=>{C.ready=false;toast('Penyimpanan online terputus. Proyek disimpan di browser ini dulu.');sync()};
  priv().onSnapshot(s=>{projects=s.docs.map(d=>({...d.data(),id:d.id}));list();tlist()},bad);
  pdoc().get().then(s=>{C.pf=true;if(s.exists&&!pfT){Object.assign(PF,clone(s.data()));cur=conv(cur);M.c=conv(M.c);put('kv','prefs',PF);sync()}else if(pfT||PF.fav.length||PF.hide.length)pref()}).catch(()=>{});
  const loc=myIcons;C.db.collection('icons').onSnapshot(s=>{const c=s.docs.map(d=>({...d.data(),id:d.id}));myIcons=[...c,...loc.filter(l=>!c.some(x=>x.id===l.id))];lib()},()=>{});
  C.db.doc('settings/main').get().then(s=>{if(s.exists){wmText=s.data().wm||wmText;sync()}}).catch(()=>{})}
 sync()}
/* thumbnail */
const withS=(s,f)=>{const o=S;S=s;try{return f()}finally{S=o}};
function thumb(s){return withS(s,()=>{const D=dim(),k=340/Math.max(D.w,D.h),dp=DP,c=document.createElement('canvas');c.width=Math.round(D.w*k);c.height=Math.round(D.h*k);DP=1;try{render(c.getContext('2d'),k,{view:s.view,grid:false,ph:1})}finally{DP=dp}return c.toDataURL('image/jpeg',.72)})}
const tcache=new Map();
async function thumbFor(p,im){const k=p.id+p.updated;let u=p.thumb||tcache.get(k);if(!u){try{const s=JSON.parse(p.data);await Promise.all([loadPhotos(s),bgReady(s)]);u=thumb(s)}catch{return}tcache.set(k,u)}im.src=u}
async function store(p){if(C.ready){const big=p.data.length+(p.thumb||'').length>24e4;await priv().doc(p.id).set({name:p.name,updated:p.updated,data:p.data,...(p.tpl?{tpl:1}:{}),...(p.fd?{fd:p.fd}:{}),...(p.rc?{rc:1}:{}),...(p.thumb&&!big?{thumb:p.thumb}:{})})}else{await put('pr',p.id,p);projects=[...projects.filter(q=>q.id!==p.id),p]}}
let saving=false;
async function save(){const rec0=projects.find(p=>p.id===S.id),fd=rec0?rec0.fd:S.fd,b=$('save'),z=Y.on&&projects.find(p=>p.id===S.id);
 if(z&&ver0!==undefined&&z.updated!==ver0&&z.data!==ser()){S.id=uid();S.name=(S.name+' (2)').slice(0,60);last=JSON.stringify(S);ver0=undefined;toast('Proyek ini sudah diubah di perangkat lain. Versimu disimpan sebagai salinan.')}
 b.disabled=true;saving=true;$('sv').textContent='Menyimpan…';let where='di browser ini',ok=true;
 let sw=0;if(S.tpl){S.name=tname(S.name,S.id);for(const o of allO(S))if(o.t==='photo'){if(o.src&&!isD(o)){toD(o,dfor(o));delete o.sn;sw=1}delete o.real}if(sw){last=JSON.stringify(S);loadPhotos();toast('Fotonya diganti foto contoh, karena ini template.')}}
 const ex={...(S.tpl?{tpl:1}:{}),...(fd?{fd}:{})},p0=pgDoc(0);await Promise.all([loadPhotos(p0),bgReady(p0)]).catch(()=>{});
 try{const nowUsed=clone(S);
  if(C.ready){let lost=false;for(const o of allO(S))if(o.t==='photo'&&o.src&&!o.asset&&!isD(o)){const bl=await get('ph',o.src);if(bl&&C.assets)try{o.asset=(await C.assets.upload(bl)).id}catch{lost=true}else lost=true}
   last=JSON.stringify(S);if(last.length>24e4)throw 0;await store({id:S.id,name:S.name,updated:Date.now(),data:ser(),thumb:thumb(pgDoc(0)),...ex});where='online';if(lost)toast('Proyek tersimpan online, tapi fotonya baru ada di browser ini.')}
  else await put('pr',S.id,{id:S.id,name:nowUsed.name,updated:Date.now(),data:ser(nowUsed),thumb:thumb(pgDoc(0,nowUsed)),...ex})}
 catch{ok=!!await put('pr',S.id,{id:S.id,name:S.name,updated:Date.now(),data:ser(),thumb:thumb(pgDoc(0)),...ex})||true;where='di browser ini';if(C.ready)toast('Gagal menyimpan online. Proyek disimpan di browser ini.')}
 if(where!=='online')projects=[...projects.filter(p=>p.id!==S.id),mem.pr[S.id]];dirty=false;ver0=projects.find(p=>p.id===S.id)?.updated;flush();b.disabled=false;saving=false;sync();if(Y.s){$('sv').textContent='Menyimpan…';const g=await syncNow();if(!dirty&&!saving)$('sv').textContent=g?'Tersimpan online':'Tersimpan di browser ini. Online menyusul.'}else $('sv').textContent='Tersimpan '+where}
function load(s,msg){S=s;if(projects.find(p=>p.id===s.id)?.tpl)S.tpl=1;{const u=new Set(allO(S).map(o=>o.src));if(imgs.size>8)for(const k of[...imgs.keys()])if(!u.has(k))imgs.delete(k)}sel=null;SB=null;hist=[];fut=[];last=JSON.stringify(S);dirty=false;ver0=projects.find(p=>p.id===S.id)?.updated;later();loadPhotos();sync();if(msg)toast(msg)}

/* ---------- toast ---------- */
let tt;const tHome=()=>([...document.querySelectorAll('dialog[open]')].at(-1)||document.body).append($('toast'));document.addEventListener('close',()=>!$('toast').hidden&&tHome(),true);
function toast(m,lab,fn){const t=$('toast'),b=t.lastElementChild;tHome();t.firstElementChild.textContent=m;b.hidden=!lab;b.textContent=lab||'';b.onclick=()=>{t.hidden=true;fn()};t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,lab?9000:4500)}

/* ---------- static controls ---------- */
const XI='<svg class="i" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5 5 15"/></svg>';
const svg=p=>`<svg class="i"><path d="${p}"/></svg>`;
const TABS=[['kanvas','Kanvas','M3 3h14v14H3zM3 8h14M8 3v14'],['foto','Foto','M2 4h16v12H2zM2 14l5-5 4 4 2-2 5 4M13 7h.01'],['teks','Teks','M4 5V3h12v2M10 3v14M7 17h6'],['dekor','Dekorasi','M10 17S2 12 2 7a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z'],['benang','Benang','M5 3h10M5 17h10M6 3v14M14 3v14M6 7l8 2M6 11l8 2'],['template','Template','M4 6h12v11H4zM6 3h8M8 10h4M8 13h4'],['proyek','Proyek','M2 5h6l2 2h8v9H2z'],['nota','Nota','M4 2l2 1.500 2-1.500 2 1.500 2-1.500 2 1.500 2-1.500v16l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500-2 1.500zM7 7h6M7 10h6M7 13h4']];
$('tabs').innerHTML=TABS.map(([k,n,p])=>`<button role="tab" data-t="${k}">${svg(p)}${n}</button>`).join('');
let hid=false;const panelUI=()=>{document.querySelector('main').classList.toggle('np',hid);$('tabs').querySelectorAll('button').forEach(b=>{const on=b.dataset.t===tab;if(on&&b.parentNode.scrollWidth>b.parentNode.clientWidth)b.scrollIntoView({block:'nearest',inline:'nearest'});b.setAttribute('aria-expanded',on&&!hid);b.title=on?hid?'Tampilkan panel':'Sembunyikan panel':''})};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const same=b.dataset.t===tab;hid=same&&!hid;tab=b.dataset.t;if(!same)$('panel').scrollTop=0;sync();panelUI()};
const sizes=()=>{const E=Object.entries(SIZES),o=(k,t)=>`<option value="${k}">${t}</option>`;$('size').innerHTML=`<optgroup label="${tr('Untuk dicetak')}">${E.filter(([k])=>!PX[k]&&!INC[k]).map(([k,[w,h]])=>o(k,`${k} (${num(w/10)} × ${num(h/10)} cm)`)).join('')}</optgroup><optgroup label="${tr('Ukuran inch (luar negeri)')}">${E.filter(([k])=>INC[k]).map(([k,[w,h]])=>o(k,`${INC[k]} (${cm(w,h)})`)).join('')}</optgroup><optgroup label="Custom">${o('CU',tr('Custom (cm atau inch)'))}</optgroup><optgroup label="${tr('Untuk layar')}">${E.filter(([k])=>PX[k]).map(([k,[w,h]])=>o(k,`${szN(k)} (${PX[k].w} × ${Math.round(PX[k].w*h/w)} px)`)).join('')}</optgroup>`};
let cellK;const cellOpt=()=>{const p=scr();cellK=p?S.size+S.land:'';$('cell').innerHTML=(p?[2.5,2,1.5,1.2,1,.8]:[3,2.5,2.4,2.3]).map(v=>`<option value="${v}">${num(v)} × ${num(v)} mm${p?' ('+[dim().w,dim().h].map(q=>Math.floor(q/v+1e-6)).join(' × ')+' '+tr('kotak')+')':''}</option>`).join('')};sizes();cellOpt();
const KO='<svg class="i"><path d="M3 3h14v14H3zM10 3v14M3 10h14"/></svg>',SI='<svg class="i"><path stroke-width="3" d="M4 4l12 12M16 4 4 16"/></svg>';
const TOOLS=[['move','Pindah','M10 2v16M2 10h16M7 5l3-3 3 3M7 15l3 3 3-3M5 7l-3 3 3 3M15 7l3 3-3 3'],['sel','Pilih objek dan kotak','M3 6V3h3M9 3h2M14 3h3v3M17 9v2M17 14v3h-3M11 17H9M6 17H3v-3M3 11V9'],['pen','Warnai kotak','M3 17l1-4L14 3l3 3L7 16z'],['fill','Isi area','M9 3l7 7-6 6-7-7zM9 3 7 1M17 13s2 2 2 3.500a1.500 1.500 0 0 1-3 0c0-1.500 1-3.500 1-3.500z'],['erase','Hapus kotak','M8 17 3 12 12 3l5 5-9 9zM7 8l5 5M8 17h9'],['pick','Ambil warna','M12 5l3 3M3 17l1-4 7-7 3 3-7 7zM12 5l2-2a2 2 0 0 1 3 3l-2 2']];
$('tools').innerHTML=TOOLS.map(([k,n,p])=>`<button class="ic" data-k="${k}" aria-label="${n}" title="${n}">${svg(p)}</button>`).join('')+`<button id="curb" title="Warna benang aktif"></button><i></i><span class="seg"><button data-v="k">${KO}Kotak</button><button data-v="x">${SI}Silang</button></span><button id="gt">Grid</button><i></i><button class="ic" data-z="-1" aria-label="Perkecil tampilan">−</button><button data-z="0" title="Pas layar" id="zz"></button><button class="ic" data-z="1" aria-label="Perbesar tampilan">+</button>`;
const setZoom=z=>{zoom=Math.max(.5,Math.min(8,z));$('zz').textContent=Math.round(zoom*100)+'%';draw()};setTimeout(()=>setZoom(1));
$('tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.k==='erase'&&SB){remove();return}if(d.k){tool=d.k;if(tool!=='sel')SB=null;if(tool==='pen'||tool==='fill'||tool==='sel')sel=null;sync()}else if(d.v){S.view=d.v;act()}else if(b.id==='gt'){S.grid=!S.grid;act()}else if(b.id==='curb'){tab='benang';hid=false;sync();panelUI()}else if(d.z)setZoom(d.z==='0'?1:zoom*(d.z>0?1.3:1/1.3))};
const OB=[['l','Rata kiri','M3 2v16M6 6h11M6 13h7'],['c','Rata tengah','M10 2v16M4 6h12M6 13h8'],['r','Rata kanan','M17 2v16M3 6h11M7 13h7'],['t','Ke atas kanvas','M2 3h16M6 6v11M13 6v7'],['m','Tengah vertikal','M2 10h16M6 4v12M13 6v8'],['b','Ke bawah kanvas','M2 17h16M6 3v11M13 7v7'],['up','Bawa ke depan','M7 7h10v10H7zM3 13V3h10'],['dn','Kirim ke belakang','M3 3h10v10H3zM17 7v10H7'],['dup','Gandakan','M7 7h10v10H7zM3 13V3h10M12 10v4M10 12h4'],['del','Hapus','M3 5h14M8 5V3h4v2M5 5l1 12h8l1-12']];
$('ob').innerHTML='<small id="on"></small><button id="sall" hidden>Pilih semua</button>'+OB.map(([k,n,p],i)=>(i===6?'<i></i>':'')+`<button class="ic" data-o="${k}" aria-label="${n}" title="${n}">${svg(p)}</button>`).join('')+`<span id="rotf"><i></i><button class="ic" data-o="rot" aria-label="Putar 90°" title="Putar 90°">${svg('M15 6a6.500 6.500 0 1 0 1.500 5M16 2v4.500h-4.500')}</button><input id="rot" type="number" step="5" aria-label="Putar (derajat)" title="Putar (derajat)"><span>°</span></span><span id="flp"><i></i><button class="ic" data-o="fh" aria-label="Balik horizontal" title="Balik horizontal">${svg('M10 2v16M8 5v10H2zM12 5v10h6z')}</button><button class="ic" data-o="fv" aria-label="Balik vertikal" title="Balik vertikal">${svg('M2 10h16M5 8h10V2zM5 12h10v6z')}</button></span>`;
/* cermin di layar = cermin bentuk aslinya, lalu arah putarnya dibalik; kotak yang dihapus ikut dicerminkan */
const flip=(o,v)=>{const w=o.w,h=o.d.length/w;let d='';for(let y=0;y<h;y++)for(let x=0;x<w;x++)d+=o.d[v?(h-1-y)*w+x:y*w+w-1-x];o.d=d;o.cut=Object.fromEntries(Object.keys(o.cut).map(k=>{const[x,y]=XY(k);return[v?x+','+(h-1-y):(w-1-x)+','+y,1]}));if(o.rot)o.rot=360-o.rot};
const setRot=(o,v)=>{v=((Math.round(v)%360)+360)%360;if(v)o.rot=v;else delete o.rot;if(!isFree(o)){o.x=Math.round(o.x);o.y=Math.round(o.y)}};
$('rot').oninput=e=>{const o=obj(),v=parseFloat(e.target.value);if(o&&o.t!=='photo'&&!isNaN(v)){setRot(o,v);act()}};$('rot').onblur=e=>e.target.value=obj()?.rot||0;
$('ob').onclick=e=>{const b=e.target.closest('button'),o=obj();if(b?.id==='sall'){selAll();return}if(b&&SB&&!o){const k=b.dataset.o,D=dim(),L=lift();
  if(k==='del'){remove();return}if(k==='dup'){L.base={...S.paint};L.ob=objsOf(SB).map(o=>{const n=clone(o);n.id=uid();S.objs.push(n);return[n.id,n.x,n.y]});shift(L,SB.x1+2<D.c?2:-2,SB.y1+2<D.r?2:-2)}else if('lcrtmb'.includes(k))shift(L,k==='l'?-SB.x0:k==='r'?D.c-1-SB.x1:k==='c'?Math.round((D.c-SB.x1-SB.x0-1)/2):0,k==='t'?-SB.y0:k==='b'?D.r-1-SB.y1:k==='m'?Math.round((D.r-SB.y1-SB.y0-1)/2):0);act();return}
 if(!b||!o)return;const k=b.dataset.o;
 if('lcrtmb'.includes(k)){if(o.t==='text'&&'lcr'.includes(k))o.align=k;alignObj(o,k)}
 else if(k==='fh'||k==='fv'){if(o.t!=='icon')return;flip(o,k==='fv')}else if(k==='rot'){if(o.t==='photo')return;setRot(o,(o.rot||0)+90)}else if(k==='del'){remove();return}else if(k==='dup'){const n=clone(o);n.id=uid();n.x+=2;n.y+=2;S.objs.push(n);sel=n.id}
 else{S.objs=S.objs.filter(q=>q!==o);k==='up'?S.objs.push(o):S.objs.unshift(o)}act()};
let askR=null;/* true hanya kalau tombol Ya dipencet; Escape, klik di luar, dan Tidak berarti batal */
function ask(m,n=''){if(askR)return Promise.resolve(false);$('askn').textContent=n;$('askt').textContent=m;$('ask').returnValue='';$('ask').showModal();$('askx').focus();return new Promise(r=>askR=r)}
$('ask').addEventListener('close',()=>{const r=askR;askR=null;r?.($('ask').returnValue==='ya')});$('askx').onclick=()=>$('ask').close('');$('asky').onclick=()=>$('ask').close('ya');$('ask').addEventListener('click',e=>{if(e.target!==$('ask'))return;const r=$('ask').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('ask').close('')});
function remove(){if(!obj()&&!SB)return;if(SB&&!sel){for(const k in SB.m)delete S.paint[k];const I=SB.ids;S.objs=S.objs.filter(o=>!I.includes(o.id));SB=null;act();toast('Dihapus.','Urungkan',()=>go(hist,fut));return}if(!sel)return;S.objs=S.objs.filter(o=>o.id!==sel);sel=null;act();toast('Dihapus.','Urungkan',()=>go(hist,fut))}
$('undo').onclick=()=>go(hist,fut);$('redo').onclick=()=>go(fut,hist);$('save').onclick=()=>tab==='nota'?rcSaveNow():save();
$('pname').onchange=e=>{S.name=e.target.value.trim()||tr('Proyek tanpa nama');act()};

/* kanvas */
const resize=f=>{SB=null;const a=dim();f();const b=dim(),dx=Math.round((b.c-a.c)/2),dy=Math.round((b.r-a.r)/2);S.objs.forEach(o=>{const p=o.t==='photo';o.x+=p?(b.w-a.w)/2:dx;o.y+=p?(b.h-a.h)/2:dy});const q={};for(const k in S.paint){const[x,y]=k.split(',').map(Number);q[x+dx+','+(y+dy)]=S.paint[k]}S.paint=q;act()};
$('cell').onchange=e=>resize(()=>S.cell=+e.target.value);
$('size').onchange=e=>{let back=0;const k=e.target.value,p=scr(),q=PX[k];resize(()=>{if(k==='CU'){const D=dim();S.cu=p?[127,177.8]:[Math.min(D.w,D.h),Math.max(D.w,D.h)]}else delete S.cu;S.size=k;if(q&&!p){S.cell=1.5;S.land=false}else if(!q&&p){S.cell=2.5;S.objs.forEach(o=>{if(o.z>1){setZ(o,1);back=1}})}});if(back)toast('Teks dan ikon kembali ke ukuran asli. Ukuran besar hanya untuk kanvas layar.','Urungkan',()=>go(hist,fut))};$('land').onclick=()=>S.land||resize(()=>S.land=true);$('port').onclick=()=>S.land&&resize(()=>S.land=false);
$('wmt').onchange=e=>{wmText=e.target.value.trim()||'enchantique.craft';put('kv','wm',{t:wmText});if(C.ready)C.db.doc('settings/main').set({wm:wmText}).catch(()=>{});pview()};
let wmT;$('wmo').oninput=e=>{PF.wmo=+e.target.value;$('wmov').textContent=PF.wmo+'%';clearTimeout(wmT);wmT=setTimeout(pview,150)};$('wmo').onchange=()=>pref();
$('clrp').onclick=async()=>{if(!await ask('Semua kotak yang diwarnai manual akan dihapus.'))return;SB=null;S.paint={};act();toast('Warna manual dihapus.','Urungkan',()=>go(hist,fut))};$('clra').onclick=async()=>{if(!await ask('Semua isi kanvas akan dihapus.'))return;SB=null;S.paint={};S.objs=[];sel=null;act();toast('Kanvas dikosongkan.','Urungkan',()=>go(hist,fut))};

const ADD={Polkadot:'p',Stripe:'s',Gingham:'g'},defOf=id=>{const d=PF.bgs.find(v=>v.id===id);return d?own(d):BG[id]};
let bgl,bgk;function bglist(){const k=JSON.stringify([PF.bhide,PF.bgs,PF.cats]);if(k===bgl)return;bgl=k;bgk=null;const G=[...BGG.map(([t,L])=>({t,L,key:ADD[t]||(t==='Kertas'?'':'c:'+t)})),...PF.cats.map(c=>({t:c.n,L:[],key:'c:'+c.id,id:c.id}))];
 $('bgs').innerHTML=G.map(({t,L,key,id})=>{const I=[...L.filter(q=>!PF.bhide.includes(q)),...PF.bgs.filter(d=>key&&catOf(d)===key).map(d=>d.id)],lab=key[0]==='c'?'Tambah latar dari gambar':'Tambah motif dari gambar';
 return`<div class="bc" data-cat="${esc(key)}">${id?`<p class="mute ct"><b data-u>${esc(t)}</b><button class="ic" data-cr="${id}" aria-label="Ganti nama kategori" title="Ganti nama kategori">${PE}</button><button class="ic" data-cx="${id}" aria-label="Hapus kategori" title="Hapus kategori">${XI}</button></p>`:`<p class="mute">${t}</p>`}<div class="bg">${I.map(id=>`<span class="bt"><button data-bg="${id}" aria-label="${BG[id]?.n||(id&&PF.bgs.find(v=>v.id===id)?.k==='i'?'Latar buatan sendiri':t+' buatan sendiri')}"><canvas width="132" height="132"></canvas></button>${t==='Kertas'?'':`<button class="x" data-bx="${id}" aria-label="Hapus motif" title="Hapus">${XI}</button>`}</span>`).join('')}${key?`<button class="add" data-add="${esc(key)}" aria-label="${lab}" title="${lab}"><svg class="i" viewBox="0 0 20 20"><path d="M10 4v12M4 10h12"/></svg></button>`:''}</div></div>`}).join('');$('brs2').hidden=!PF.bhide.length}
const catOf=d=>d.k==='i'?'c:'+d.cat:d.k;
const BT=new Map();let btq=Promise.resolve();
async function btMake(id){if(BT.has(id))return;const T=132;let b=await tx('ph','readonly',o=>o.get('t:'+id));const url=async(b,m)=>{const u=URL.createObjectURL(b);try{return await toCanvas(u,m)}finally{URL.revokeObjectURL(u)}};let c;
 if(b)c=await url(b,T);else{const f=await get('ph',id);if(!f)return;const s=await url(f,560),z=Math.max(T/s.width,T/s.height),t=small(s,s.width*z,s.height*z);c=document.createElement('canvas');c.width=c.height=T;c.getContext('2d').drawImage(t,(T-t.width)/2,(T-t.height)/2);b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));tx('ph','readwrite',o=>o.put(b,'t:'+id))}BT.set(id,c)}
const btDraw=c=>{const t=BT.get(c.dataset.src),g=c.getContext('2d');if(t)g.drawImage(t,0,0,132,132)},btIO=new IntersectionObserver(E=>E.forEach(e=>{if(!e.isIntersecting)return;const c=e.target;btIO.unobserve(c);btq=btq.then(()=>btMake(c.dataset.src)).then(()=>btDraw(c)).catch(()=>{})}));
function bgpick(){if(tab!=='kanvas')return;bglist();const k=Object.keys(bgI).filter(n=>bgI[n].im&&!n.startsWith('u:')).join()+S.bd+S.bz+S.bm;if(k===bgk)return;bgk=k;$('bgs').querySelectorAll('[data-bg]').forEach(b=>{const g=b.firstChild.getContext('2d'),q=defOf(b.dataset.bg);g.clearRect(0,0,132,132);q.d?paintBg(g,132/110,110,110,q,'v'):q.u?(b.firstChild.dataset.src=q.u,g.fillStyle=q.c,g.fillRect(0,0,132,132),BT.has(q.u)?btDraw(b.firstChild):btIO.observe(b.firstChild)):paintBg(g,132/38,38,38,q,S.bd)})}
function bgsync(){bgpick();const k=S.bgd?S.bg:BG[S.bg]?S.bg:'paper',b0=bgOf();document.querySelectorAll('[data-bg]').forEach(b=>pr(b,b.dataset.bg===k));document.querySelectorAll('[data-bd]').forEach(b=>pr(b,b.dataset.bd===(S.bd||'v')));$('bzw').hidden=!b0.p&&!b0.s&&!(b0.u&&S.bm==='t');$('bmw').hidden=!b0.u;document.querySelectorAll('[data-bm]').forEach(b=>pr(b,b.dataset.bm===(S.bm||'c')));document.querySelectorAll('[data-bz]').forEach(b=>pr(b,b.dataset.bz===(S.bz||'m')));$('bdw').hidden=!!b0.d||b0===BG.white||!!b0.g}
/* baca warna motif dari gambar; ukurannya selalu ukuran baku di atas */
function peaks(im,want,gap){const f=Math.min(1,160/Math.max(im.width,im.height)),W=Math.max(8,im.width*f|0),H=Math.max(8,im.height*f|0),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data,P=[],B=new Map();
 for(let i=0;i<d.length;i+=4){const l=lab(d[i],d[i+1],d[i+2]);P.push([l,d[i],d[i+1],d[i+2]]);const k=l.map(v=>Math.round(v/4)).join();B.set(k,(B.get(k)||0)+1)}
 const Q=[...B].map(([k,n])=>[k.split(',').map(v=>v*4),n]).sort((a,b)=>b[1]-a[1]).slice(0,400).map(([l,n],_,A)=>[l,A.reduce((s,[m,q])=>s+(dE(l,m)<6?q:0),0)]).sort((a,b)=>b[1]-a[1]),out=[];
 for(const[l,n]of Q){if(out.length>=want)break;if(n<P.length*.012||out.some(o=>dE(o.l,l)<gap*.75))continue;const near=P.filter(p=>dE(p[0],l)<5);if(!near.length)continue;const L2=[0,1,2].map(j=>near.map(p=>p[0][j]).sort((a,b)=>a-b)[near.length>>1]);if(out.some(o=>dE(o.l,L2)<gap*.85))continue;const m=[1,2,3].map(j=>near.map(p=>p[j]).sort((a,b)=>a-b)[near.length>>1]);out.push({l:L2,n:near.length,h:'#'+m.map(v=>v.toString(16).padStart(2,'0')).join('')})}
 return{out,P,W,H}}
function readMotif(im,k){for(const gap of[16,12,9,7]){const{out,P,W,H}=peaks(im,k==='p'?6:k==='g'?3:8,gap);
  if(k==='p'){if(out.length<2)continue;const a=out[0],b=out.slice(1).sort((p,q)=>q.n*Math.min(60,dE(q.l,a.l))-p.n*Math.min(60,dE(p.l,a.l)))[0];return[a.h,b.h]}
  if(k==='g'){if(out.length<3)continue;const o=out.slice(0,3),mid=o.map((m,i)=>{const[p,q]=o.filter((_,j)=>j!==i),v=[0,1,2].map(j=>(p.l[j]+q.l[j])/2);return[dE(v,m.l),i]}).sort((p,q)=>p[0]-q[0])[0][1],r=o.filter((_,i)=>i!==mid).sort((p,q)=>q.l[0]-p.l[0]);return[r[0].h,o[mid].h,r[1].h]}
  if(out.length<2)continue;
  const id=(x,y)=>{const l=P[y*W+x][0];let b=0,bd=1e9;out.forEach((o,i)=>{const d=dE(o.l,l);if(d<bd){bd=d;b=i}});return b},line=v=>{const n=v?W:H,m=v?H:W,r=[];for(let i=0;i<n;i++){const t={};for(let j=0;j<m;j+=2){const q=v?id(i,j):id(j,i);t[q]=(t[q]||0)+1}const e=Object.entries(t).sort((a,b)=>b[1]-a[1])[0];r.push([+e[0],e[1]/Math.ceil(m/2)])}return r},V=line(1),Z=line(0),sc=L=>L.reduce((s,q)=>s+q[1],0)/L.length,L=sc(V)>=sc(Z)?V:Z;
  let R=[];for(const[c]of L){const e=R.at(-1);e&&e[0]===c?e[1]++:R.push([c,1])}const big=R.map(r=>r[1]).sort((a,b)=>b-a)[Math.min(2,R.length-1)];R=R.filter(r=>r[1]>=Math.max(2,big*.25));const q=[];for(const[c]of R)if(q.at(-1)!==c)q.push(c);if(new Set(q).size<2)continue;
  let p=2;for(;p<q.length;p++)if(q.every((c,i)=>i+p>=q.length||q[i+p]===c))break;return q.slice(0,Math.min(p,12)).map(i=>out[i].h)}return null}
let addK='p';$('bgs').onclick=async e=>{const x=e.target.closest('[data-bx]'),b=e.target.closest('[data-bg]'),n=e.target.closest('[data-add]');if(n){addK=n.dataset.add;$('bgf').multiple=addK[0]==='c';const k=addK;upopen(k[0]==='c'?'Tambah latar':'Tambah motif',$('bgf'),F=>addBg(k[0]==='c'?F:F.slice(0,1),k));return}
 const cr=e.target.closest('[data-cr]'),cx=e.target.closest('[data-cx]');
 if(cr){const c=PF.cats.find(v=>v.id===cr.dataset.cr),b=cr.parentNode.querySelector('b'),f=document.createElement('input');f.maxLength=30;f.value=c.n;f.setAttribute('aria-label','Nama kategori');let done=false;const end=ok=>{if(done)return;done=true;const v=f.value.trim();if(ok&&v)c.n=v;bgl=null;pref();sync()};f.onblur=()=>end(true);f.onkeydown=e=>{if(e.key==='Enter')end(true);else if(e.key==='Escape')end(false)};b.replaceWith(f);f.focus();f.select();return}
 if(cx){const c=PF.cats.find(v=>v.id===cx.dataset.cx),L=PF.bgs.filter(d=>d.k==='i'&&d.cat===c.id);if(!await ask(L.length?'Kategori ini dan '+L.length+' latar di dalamnya akan dihapus.':'Kategori ini akan dihapus.',c.n))return;const i=PF.cats.indexOf(c);PF.cats.splice(i,1);PF.bgs=PF.bgs.filter(d=>!L.includes(d));pref();sync();toast('Kategori dihapus.','Urungkan',()=>{PF.cats.splice(i,0,c);PF.bgs.push(...L);pref();sync()});return}
 if(x){if(!await ask('Motif ini akan dihapus dari daftar latar.'))return;const id=x.dataset.bx,d=PF.bgs.find(v=>v.id===id),i=PF.bgs.indexOf(d);d?PF.bgs.splice(i,1):PF.bhide.push(id);pref();sync();toast('Motif dihapus dari daftar.','Urungkan',()=>{d?PF.bgs.splice(i,0,d):PF.bhide=PF.bhide.filter(v=>v!==id);pref();sync()});return}
 if(b)useBg(b.dataset.bg)};
const useBg=id=>{const d=PF.bgs.find(v=>v.id===id);S.bg=id;if(d)S.bgd={k:d.k,c:d.c,...(d.src?{src:d.src}:{})};else delete S.bgd;act()};
/* tambah latar. key: p/s/g = warna motif dibaca dari gambar, c:<kategori> = gambarnya dipakai utuh */
async function addBg(F,key){let last=null,n=0;for(const f of F){const u=URL.createObjectURL(f);let im;try{im=await toCanvas(u,key[0]==='c'?3000:2000)}catch{toast('File ini tidak bisa dibaca. Pakai JPG atau PNG.');continue}finally{URL.revokeObjectURL(u)}let d;
 if(key[0]==='c'){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0);const t=small(c,8,8).getContext('2d').getImageData(0,0,8,8).data,m=[0,0,0];for(let i=0;i<256;i++)if(i%4<3)m[i%4]+=t[i]/64;const id=uid();await put('ph',id,await new Promise(r=>c.toBlob(r,'image/jpeg',.92)));d={id:uid(),k:'i',cat:key.slice(2),src:id,c:'#'+m.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}}
 else{const c=readMotif(im,key);if(!c){toast('Warna motifnya tidak terbaca. Pakai gambar yang isinya motif itu saja.');continue}d={id:uid(),k:key,c}}
 PF.bgs.push(d);last=d;n++}
 if(!last)return false;pref();useBg(last.id);toast(key[0]==='c'?(n>1?n+' latar ditambahkan.':'Latar ditambahkan.'):key!=='g'?'Motif ditambahkan dalam 3 ukuran: kecil, sedang, dan besar.':'Motif ditambahkan dengan ukuran yang sama seperti lainnya.');return true}
$('bgf').onchange=e=>{const F=[...e.target.files];e.target.value='';if(F.length)addBg(F,addK)};
/* dialog tambah latar / kategori baru */
let BF=[],bcU=[];function bcshow(){bcU.forEach(u=>URL.revokeObjectURL(u));bcU=BF.map(f=>URL.createObjectURL(f));$('bcth').replaceChildren(...bcU.map(u=>{const i=new Image();i.src=u;i.alt='';return i}));const v=$('bcs').value,nw=v==='new';$('bcnf').hidden=!nw;$('bcw').textContent=v[0]==='c'||nw?'Gambarnya dipakai utuh sebagai latar.':'Warnanya dibaca dari gambar, ukurannya mengikuti motif lain.';$('bco').disabled=!BF.length&&!nw}
function bcopen(F=[],key='new'){BF=F;const s=$('bcs');s.replaceChildren(...[...BGG.filter(([t])=>t!=='Kertas').map(([t])=>[ADD[t]||'c:'+t,t]),...PF.cats.map(c=>['c:'+c.id,c.n,1]),['new','+ Kategori baru']].map(([v,t,u])=>{const o=document.createElement('option');o.value=v;o.textContent=t;if(u)o.dataset.u='';return o}));s.value=key;$('bcn').value='';bcshow();if(!$('bc').open)$('bc').showModal();if(key==='new'&&!F.length)$('bcn').focus()}
$('bcg').onclick=()=>bcopen();$('bcs').onchange=bcshow;$('bcp').onclick=()=>$('bci').click();$('bci').onchange=e=>{BF=[...BF,...e.target.files];e.target.value='';bcshow()};$('bcx').onclick=()=>$('bc').close();
$('bcq').onsubmit=async e=>{e.preventDefault();let k=$('bcs').value;const F=BF;if(k==='new'){const n=$('bcn').value.trim();if(!n){$('bcn').focus();return}const c={id:uid(),n};PF.cats.push(c);k='c:'+c.id;pref()}$('bc').close();if(F.length)await addBg(F,k);else{sync();toast('Kategori dibuat. Klik tanda + di kategorinya untuk menambah latar.')}document.querySelector('[data-cat="'+CSS.escape(k)+'"]')?.scrollIntoView({block:'nearest'})};
$('brs2').onclick=()=>{PF.bhide=[];pref();sync()};
$('bmw').onclick=e=>{const b=e.target.closest('[data-bm]');if(b){if(b.dataset.bm==='t')S.bm='t';else delete S.bm;act()}};
$('bzw').onclick=e=>{const b=e.target.closest('[data-bz]');if(b){if(b.dataset.bz==='m')delete S.bz;else S.bz=b.dataset.bz;act()}};
$('bdw').onclick=e=>{const b=e.target.closest('[data-bd]');if(b){S.bd=b.dataset.bd;act()}};

/* foto */
$('phb').onclick=()=>{const o=curPhoto(),r=o?.src;upopen(r?'Ganti foto':'Unggah foto',$('phf'),F=>addPhoto(F[0],o))};$('gob').onclick=()=>upopen('Buat dari gambar',$('gf'),F=>mkIcon(F[0]));
const curPhoto=()=>{const o=obj();return o?.t==='photo'?o:S.objs.find(q=>q.t==='photo')};
$('pha').onclick=()=>upopen('Tambah foto lain',$('phm'),async F=>{for(const f of F)await addPhoto(f)});$('phf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addPhoto(f,curPhoto())};
$('phm').onchange=async e=>{const L=[...e.target.files];e.target.value='';for(const f of L)await addPhoto(f)};
async function addPhoto(f,o){let c,hi;const u=URL.createObjectURL(f);try{c=await toCanvas(u,SPX);hi=await toCanvas(u,4000)}catch{toast('File ini tidak bisa dibaca. Pakai JPG atau PNG.');return}finally{URL.revokeObjectURL(u)}
 const id=uid();imgs.set(id,c);const bl=await new Promise(r=>hi.toBlob(r,'image/jpeg',.94));hi.width=0;put('ph',id,bl);if(o&&!S.objs.includes(o))o=S.objs.find(q=>q.id===o.id);
 const isNew=!o,nth=S.objs.filter(q=>q.t==='photo').length;if(!o){o={id:uid(),t:'photo',x:0,y:0,w:89,h:64,fit:'2R'};S.objs.push(o)}
 const sw=isD(o);o.src=id;delete o.asset;delete o.cr;delete o.real;o.fx=o.fy=.5;const cx=o.x+o.w/2,cy=o.y+o.h/2;if(!sw&&o.fit!=='C'&&!pola(o))orient(o,c.width>=c.height);o.x=cx-o.w/2;o.y=cy-o.h/2;if(isNew){alignObj(o,'c');alignObj(o,'m');const d=(nth%5)*7;o.x+=d;o.y+=d}SB=null;if(tool!=='move')tool='move';sel=o.id;act()}
/* foto contoh: foto asli yang digantikan diingat di o.real supaya bisa dikembalikan */
const DKEY=['src','asset','cr','fx','fy'],toD=(o,k)=>{if(!isD(o)&&o.src)o.real=Object.fromEntries(DKEY.filter(q=>o[q]!==undefined).map(q=>[q,clone(o[q])]));o.src=k;delete o.asset;delete o.cr;o.fx=o.fy=.5};
const dfor=o=>o.h>o.w?'d:couple2':'d:couple1';
async function addD(k){const n=S.objs.filter(q=>q.t==='photo').length,o={id:uid(),t:'photo',x:0,y:0,w:89,h:64,fit:'2R',src:k,fx:.5,fy:.5};orient(o,dmLand(k));S.objs.push(o);alignObj(o,'c');alignObj(o,'m');o.x+=n%5*7;o.y+=n%5*7;SB=null;tool='move';sel=o.id;act();loadPhotos()}
function useD(k){const o=curPhoto();if(!o)return addD(k||'d:couple1');const own=isD(o)&&!o.real&&o.fit!=='C'&&!pola(o);toD(o,k||dfor(o));if(own){const cx=o.x+o.w/2,cy=o.y+o.h/2;orient(o,dmLand(o.src));o.x=cx-o.w/2;o.y=cy-o.h/2}SB=null;sel=o.id;act();loadPhotos()}
function offD(){const o=curPhoto();if(!isD(o))return;if(o.real){for(const q of DKEY)delete o[q];Object.assign(o,o.real);delete o.real;sel=o.id;act();loadPhotos()}else{sel=o.id;remove()}}
$('dmy').onchange=e=>e.target.checked?useD():offD();$('dma').onclick=()=>addD('d:couple1');
const dmLand=k=>DUM[k]?k==='d:couple1':!!PF.dums.find(d=>d.id===k)?.l,dmURL=new Map();
let dmSig;async function dmDraw(){const sig=PF.dums.map(d=>d.id).join();if(sig===dmSig)return;dmSig=sig;
 for(const d of PF.dums)if(!dmURL.has(d.id)){const b=await get('ph',d.id);if(b)dmURL.set(d.id,URL.createObjectURL(b))}
 $('dml').innerHTML=Object.entries(DUM).map(([k,f],i)=>`<button data-dm="${k}" aria-label="Foto contoh ${i+1}"><img src="${f}" alt="" loading="lazy"></button>`).join('')+PF.dums.map((d,i)=>`<span class="dmo"><button data-dm="${esc(d.id)}" aria-label="Foto contoh ${i+3}"><img src="${dmURL.get(d.id)||''}" alt=""></button><button class="dmx" data-dx="${esc(d.id)}" aria-label="Hapus foto contoh">×</button></span>`).join('');
 const p=curPhoto();document.querySelectorAll('[data-dm]').forEach(b=>pr(b,b.dataset.dm===p?.src))}
$('dml').onclick=e=>{const x=e.target.closest('[data-dx]');if(x){PF.dums=PF.dums.filter(d=>d.id!==x.dataset.dx);pref();dmSig=null;dumsync(curPhoto());return}const b=e.target.closest('[data-dm]');if(b)useD(b.dataset.dm)};
async function dmAdd(F){let last;for(const f of F){const u=URL.createObjectURL(f);let c;try{c=await toCanvas(u,2000)}catch{toast('File ini tidak bisa dibaca. Pakai JPG atau PNG.');continue}finally{URL.revokeObjectURL(u)}
  const id='d:u'+uid(),bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));await put('ph',id,bl);PF.dums.push({id,l:c.width>c.height});last=id}
 if(!last)return;pref();dmSig=null;await useD(last);dumsync(curPhoto())}
$('dmu').onclick=()=>upopen('Unggah foto contoh',$('dmf'),F=>dmAdd([...F]));$('dmf').onchange=e=>{const F=[...e.target.files];e.target.value='';dmAdd(F)};
function dumsync(p){const d=isD(p);$('dmy').checked=d;$('dml').hidden=!d&&!PF.dums.length;dmDraw();$('dma').hidden=!d;$('dmi').textContent=!d?p?.src?'Foto aslimu disimpan dan bisa dikembalikan.':'Untuk coba-coba atau membuat template tanpa mengunggah foto.':p.real?'Matikan untuk kembali ke foto aslimu.':'Klik Ganti foto untuk memakai foto asli. Ukurannya tetap.';document.querySelectorAll('[data-dm]').forEach(b=>pr(b,b.dataset.dm===p?.src))}
/* daftar foto di kanvas */
let plk;function plist2(p){const L=S.objs.filter(o=>o.t==='photo');$('phs').hidden=L.length<2;if(L.length<2||tab!=='foto')return;const k=JSON.stringify([p?.id,L.map(o=>[o.id,o.src,o.fx,o.fy,o.cr,o.fr,imgs.has(o.src)])]);if(k===plk)return;plk=k;$('phs').replaceChildren(...L.map((o,i)=>{const b=document.createElement('button'),c=document.createElement('canvas');c.width=c.height=112;const im=imgs.get(o.src);if(im){const[x,y,w,h]=crop(o,im),q=Math.min(w,h);c.getContext('2d').drawImage(im,x+(w-q)/2,y+(h-q)/2,q,q,0,0,112,112)}b.append(c);b.dataset.pi=o.id;b.setAttribute('aria-label',tr('Foto '+(i+1)));pr(b,o===p);return b}))}
$('phs').onclick=e=>{const b=e.target.closest('[data-pi]');if(b){SB=null;tool='move';sel=b.dataset.pi;sync()}};
/* dialog potong foto: kotak r dalam piksel foto, ra = perbandingan sisi (0 = bebas) */
let Q=null;const cpr=k=>k==='k'?inner(Q.o)[2]/inner(Q.o)[3]:k==='f'?0:+k;
function cpfit(R){const{im,r}=Q;if(!R)return;const cx=r[0]+r[2]/2,cy=r[1]+r[3]/2;let w=Math.sqrt(r[2]*r[3]*R),h=w/R;const z=Math.min(1,im.width/w,im.height/h);w*=z;h*=z;Q.r=[Math.max(0,Math.min(im.width-w,cx-w/2)),Math.max(0,Math.min(im.height-h,cy-h/2)),w,h]}
function cpdraw(){const{im,o,r}=Q,c=$('cpc'),box=$('cpb'),z=Math.min((box.clientWidth-28)/im.width,Math.max(220,innerHeight*.52)/im.height),d=Math.min(devicePixelRatio||1,2),M=14;Q.z=z;const W=im.width*z+2*M,H=im.height*z+2*M;c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';const g=c.getContext('2d');g.setTransform(d,0,0,d,M*d,M*d);g.imageSmoothingQuality='high';g.drawImage(im,0,0,im.width*z,im.height*z);if(FLT[o.flt]){g.globalAlpha=o.fs??1;g.drawImage(filtered(o,im),0,0,im.width*z,im.height*z);g.globalAlpha=1}
 const[x,y,w,h]=r.map(v=>v*z);g.fillStyle='#3b1420a6';g.beginPath();g.rect(0,0,im.width*z,im.height*z);g.rect(x,y,w,h);g.fill('evenodd');g.strokeStyle='#ffffff99';g.lineWidth=1;g.beginPath();for(const i of[1,2]){g.moveTo(x+w*i/3,y);g.lineTo(x+w*i/3,y+h);g.moveTo(x,y+h*i/3);g.lineTo(x+w,y+h*i/3)}g.stroke();g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x,y,w,h);
 for(const[i,j]of cph()){g.beginPath();g.arc(x+w*i,y+h*j,i===.5||j===.5?6:8,0,7);g.fillStyle='#b93f74';g.fill();g.stroke()}document.querySelectorAll('[data-ca]').forEach(b=>pr(b,b.dataset.ca===Q.k))}
const cph=()=>[[0,0],[1,0],[0,1],[1,1],...(Q.ra?[]:[[.5,0],[.5,1],[0,.5],[1,.5]])];
$('phc').onclick=()=>{const o=curPhoto(),im=o&&imgs.get(o.src);if(!im)return;Q={o,im,r:crop(o,im),k:'k'};Q.ra=cpr('k');$('cpk').hidden=!!pola(o);$('cp').showModal();cpdraw()};
$('cpk').onclick=e=>{const k=e.target.closest('[data-ca]')?.dataset.ca;if(k){Q.k=k;Q.ra=cpr(k);cpfit(Q.ra);cpdraw()}};
{const c=$('cpc'),at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left-14)/Q.z,(e.clientY-b.top-14)/Q.z]};let m=null;
 c.onpointerdown=e=>{const p=at(e),[x,y,w,h]=Q.r,R=(e.pointerType==='touch'?30:18)/Q.z,d=cph().map(([i,j])=>[i,j,Math.hypot(x+w*i-p[0],y+h*j-p[1])]).sort((a,b)=>a[2]-b[2])[0];m=d[2]<R?{h:d,p,r:[...Q.r]}:p[0]>x&&p[0]<x+w&&p[1]>y&&p[1]<y+h?{p,r:[...Q.r]}:null;if(m)c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!m){return}const p=at(e),{im,ra}=Q,W=im.width,H=im.height,[x,y,w,h]=m.r,dx=p[0]-m.p[0],dy=p[1]-m.p[1],mn=Math.min(W,H)*.08;if(!m.h){Q.r=[Math.max(0,Math.min(W-w,x+dx)),Math.max(0,Math.min(H-h,y+dy)),w,h];cpdraw();return}
  const[i,j]=m.h,ax=i===0?x+w:x,ay=j===0?y+h:y,mw=i===0?ax:W-ax,mh=j===0?ay:H-ay;let nw=i===.5?w:Math.max(mn,Math.min(mw,w+(i?dx:-dx))),nh=j===.5?h:Math.max(mn,Math.min(mh,h+(j?dy:-dy)));if(ra){nw=Math.max(nw,nh*ra);const s=Math.min(1,mw/nw,mh/(nw/ra));nw*=s;nh=nw/ra}Q.r=[i===0?ax-nw:ax,j===0?ay-nh:ay,nw,nh];cpdraw()};
 c.onpointerup=c.onpointercancel=()=>m=null}
$('cpr').onclick=()=>{Q.r=[0,0,Q.im.width,Q.im.height];if(Q.ra){const z=Math.min(1,Q.im.width/Q.im.height>Q.ra?Q.im.height*Q.ra/Q.im.width:1),w=Q.im.width*z;Q.r=[(Q.im.width-w)/2,(Q.im.height-w/Q.ra)/2,w,w/Q.ra]}cpdraw()};
$('cpx').onclick=()=>$('cp').close();addEventListener('resize',()=>$('cp').open&&cpdraw());
$('cpo').onclick=()=>{const{im,r:[x,y,w,h],k}=Q,o=S.objs.find(q=>q.id===Q.o.id);$('cp').close();if(!o)return;const W=im.width,H=im.height,n=v=>Math.round(v*1e4)/1e4,go=()=>{o.fx=W-w>1?n(x/(W-w)):.5;o.fy=H-h>1?n(y/(H-h)):.5;o.cr=[n(w/W),n(h/H)]};
 if(k==='k'){go();sel=o.id;act();return}
 /* perbandingan baru: luas foto dipertahankan, pinggiran ikut menyesuaikan, dan tidak lebih besar dari kanvas */
 reW(o,()=>{const[,,a,b]=inner(o),R=w/h,D=dim(),c=o.fr==='b'?.055*(o.fb??1):0;let iw=Math.sqrt(a*b*R),ih=iw/R;const m=c*Math.min(iw,ih)/(1-2*c),z=Math.min(1,D.w/(iw+2*m),D.h/(ih+2*m));o.w=n((iw+2*m)*z);o.h=n((ih+2*m)*z);o.fit='C';go()})};
/* kartu bingkai: [bingkai, pakai filter polaroid] */
const FCARD={'':['Tanpa bingkai'],plf:['Landscape + filter','pl',1],ppf:['Potrait + filter','pp',1],pl:['Polaroid landscape','pl'],pp:['Polaroid potrait','pp'],b:['Pinggiran warna','b']};
$('fr').innerHTML=Object.entries(FCARD).map(([k,v])=>`<button data-fr="${k}"><canvas width="180" height="180"></canvas><span>${v[0]}</span></button>`).join('');
const frKey=p=>pola(p)?p.fr+(p.flt==='pol'?'f':''):p.fr==='b'?'b':'';let frk;
function frsync(p){const im=imgs.get(p.src);$('frw').hidden=!im;if(!im)return;$('fr').querySelectorAll('button').forEach(b=>pr(b,b.dataset.fr===frKey(p)));$('frb').hidden=p.fr!=='b';if(p.fr==='b'){const c=p.fc||'#ffffff';setv('frc',c);setv('frt',p.fb??1);$('frs').querySelectorAll('button').forEach(b=>pr(b,b.dataset.fc===c))}
 if(tab!=='foto')return;bgLoad('pol-l');bgLoad('pol-p');const k=[p.src,p.fx,p.fy,p.cr,p.fc,p.w>=p.h,!!bgI['pol-l']?.im,!!bgI['pol-p']?.im].join();if(k===frk)return;frk=k;const s=small(im,360,360*im.height/im.width);
 $('fr').querySelectorAll('button').forEach(b=>{const[,fr,pol]=FCARD[b.dataset.fr],g=b.firstChild.getContext('2d'),l=p.w>=p.h,o={fr,fx:p.fx,fy:p.fy,cr:p.cr,fc:p.fc,...(FR[fr]?{w:FR[fr].w,h:FR[fr].h}:l?{w:89,h:64}:{w:64,h:89}),...(pol?{flt:'pol'}:{})},z=156/Math.max(o.w,o.h);g.clearRect(0,0,180,180);g.imageSmoothingQuality='high';putPhoto(g,o,s,90-o.w*z/2,88-o.h*z/2,o.w*z,o.h*z,{hi:1})})}
const setFrame=(o,k)=>reW(o,()=>{const[,fr='',pol]=FCARD[k],D=dim(),was=pola(o);if(pol){if(o.flt!=='pol'){o.flt='pol';o.fs=1}}else if(o.flt==='pol'&&(was||FR[fr])){delete o.flt;delete o.fs}
 if(FR[fr]){const p=FR[fr];if(!was)o.f0=[o.w,o.h,o.fit];const z=was?o.h/p.h:Math.min(1,D.w*.86/p.w,D.h*.86/p.h);if(o.fr!==fr){o.w=Math.round(p.w*z*10)/10;o.h=p.h/p.w*o.w}o.fit='C'}else if(was){[o.w,o.h,o.fit]=o.f0||[89,64,'2R'];delete o.f0}
 if(fr){o.fr=fr;if(fr==='b')o.fc=o.fc||'#ffffff'}else delete o.fr});
$('fr').onclick=e=>{const b=e.target.closest('[data-fr]'),o=curPhoto();if(b&&o)setFrame(o,b.dataset.fr)};
$('frs').innerHTML=FCOL.map(c=>`<button data-fc="${c}" style="background:${c}" aria-label="${c}"></button>`).join('');$('frs').onclick=e=>{const c=e.target.dataset.fc,o=curPhoto();if(c&&o){o.fc=c;act()}};
$('frc').oninput=e=>{const o=curPhoto();if(o){o.fc=e.target.value;draw()}};$('frt').oninput=e=>{const o=curPhoto();if(o){o.fb=+e.target.value;draw()}};$('frc').onchange=$('frt').onchange=()=>act();
const orient=(o,l)=>{if((o.w>o.h)!==l)[o.w,o.h]=[o.h,o.w]};
const reW=(o,f)=>{const cx=o.x+o.w/2,cy=o.y+o.h/2;f();o.x=cx-o.w/2;o.y=cy-o.h/2;sel=o.id;act()};
$('pho').onclick=e=>{const k=e.target.dataset?.fit,o=curPhoto();if(!k||!o)return;reW(o,()=>{const l=o.w>=o.h;o.fit=k;if(FIT[k]){[o.w,o.h]=FIT[k];orient(o,l)}});if(k==='C')$('phw').focus()};
$('phr').onclick=()=>{const o=curPhoto();if(!o)return;if(pola(o))setFrame(o,(o.fr==='pl'?'pp':'pl')+(o.flt==='pol'?'f':''));else reW(o,()=>[o.w,o.h]=[o.h,o.w])};
/* satuan ukuran: cm atau inch, sama untuk foto dan kanvas custom */
const inU=()=>PF.unit==='in',toMm=s=>{const v=parseFloat(String(s).replace(',','.'))*(inU()?25.4:10);return Math.round(v*100)/100},frMm=m=>inU()?Math.round(m/25.4*100)/100:Math.round(m)/10,unT=(a,b)=>num(frMm(a))+' – '+num(frMm(b))+(inU()?' inch':' cm');
function unsync(){const u=inU()?'inch':'cm';document.querySelectorAll('[data-un]').forEach(b=>pr(b,(b.dataset.un==='in')===inU()));document.querySelectorAll('[data-ul]').forEach(s=>{const t=tr(s.dataset.ul==='w'?'Lebar':'Tinggi')+' ('+u+')';if(s.textContent!==t)s.textContent=t});const D=dim();setv('cuW',frMm(D.w));setv('cuH',frMm(D.h))}
document.querySelectorAll('.un').forEach(d=>d.onclick=e=>{const b=e.target.closest('[data-un]');if(b){PF.unit=b.dataset.un;pref();sync()}});
for(const i of['cuW','cuH'])$(i).onchange=e=>{const v=toMm(e.target.value),D=dim(),W=i==='cuW'?v:D.w,H=i==='cuW'?D.h:v,lo=Math.min(W,H),hi=Math.max(W,H);if(!(v>=50)||lo>297||hi>420){toast('Ukuran kanvas '+unT(50,420)+', dan sisi pendeknya paling besar '+num(frMm(297))+(inU()?' inch':' cm')+', supaya muat di A3.');e.target.value=frMm(i==='cuW'?D.w:D.h);return}resize(()=>{S.cu=[lo,hi];S.land=W>H})};
for(const [i,k] of[['phw','w'],['phh','h']])$(i).onchange=e=>{const o=curPhoto(),v=toMm(e.target.value);if(o&&!(v>=10&&v<=290))toast('Isi ukuran foto '+unT(10,290)+'.');if(o&&v>=10&&v<=290)reW(o,()=>{const p=pola(o);o[k]=v;if(p)k==='w'?o.h=o.w*p.h/p.w:o.w=o.h*p.w/p.h;o.fit='C'});else sync()};
for(const [i,k] of[['phx','fx'],['phy','fy']]){$(i).oninput=e=>{const o=curPhoto();if(o){o[k]=+e.target.value;draw()}};$(i).onchange=()=>act()}

$('fl').innerHTML=[['','Asli'],...Object.entries(FLT).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button data-flt="${k}"><canvas width="150" height="150"></canvas><span>${n}</span></button>`).join('');
let flk;function filters(p){const im=p?.src&&imgs.get(p.src);$('fln').hidden=!!im;$('flw').hidden=!im;if(!im)return;const f=FLT[p.flt]?p.flt:'';$('fl').querySelectorAll('button').forEach(b=>pr(b,b.dataset.flt===f));$('flsf').hidden=!f;const s=Math.round((p.fs??1)*100);setv('fls',s);$('flv').textContent=s+'%';const sn=p.sn!==undefined,P=S.objs.filter(o=>o.t==='photo'&&imgs.has(o.src));document.querySelectorAll('[data-sn]').forEach(b=>pr(b,(b.dataset.sn==='1')===sn));$('snf').hidden=!sn;$('sna').hidden=P.length<2||!P.some(o=>o.sn!==p.sn);$('sna').textContent=sn?'Sensor semua foto':'Lepas sensor semua foto';if(sn){const v=Math.round(p.sn*100);setv('sns',v);$('snv').textContent=v+'%'}
 if(tab!=='foto')return;const k=[p.src,p.fx,p.fy,p.cr,(p.w/p.h).toFixed(2)].join();if(k===flk)return;flk=k;const [x,y,w,h]=crop(p,im),q=Math.min(w,h),c=document.createElement('canvas');c.width=c.height=150;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,x+(w-q)/2,y+(h-q)/2,q,q,0,0,150,150);$('fl').querySelectorAll('button').forEach(b=>b.firstChild.getContext('2d').drawImage(b.dataset.flt?tone(c,{...FLT[b.dataset.flt][1],grain:(FLT[b.dataset.flt][1].grain||0)*.4}):c,0,0))}
$('fl').onclick=e=>{const b=e.target.closest('[data-flt]'),o=curPhoto();if(!b||!o)return;if(b.dataset.flt){o.flt=b.dataset.flt;o.fs=o.fs??1}else{delete o.flt;delete o.fs}act()};
$('snw').onclick=e=>{const b=e.target.closest('[data-sn]'),o=curPhoto();if(!b||!o)return;if(b.dataset.sn==='1')o.sn=o.sn??.5;else delete o.sn;act()};
$('sna').onclick=()=>{const p=curPhoto();if(!p)return;for(const o of S.objs)if(o.t==='photo'){if(p.sn===undefined)delete o.sn;else o.sn=p.sn}act()};
$('sns').oninput=e=>{const o=curPhoto();if(o){o.sn=+e.target.value/100;$('snv').textContent=e.target.value+'%';draw()}};$('sns').onchange=()=>act();
$('fls').oninput=e=>{const o=curPhoto();if(o){o.fs=+e.target.value/100;$('flv').textContent=e.target.value+'%';draw()}};$('fls').onchange=()=>act();

/* teks */
let ft='1',fo={num:'',sp:0,lh:1};
$('fonts').innerHTML=['1','2','N','3','4','5','5A','5B','5C','DG'].map(f=>`<button data-f="${f}"><canvas></canvas>${FN[f]}</button>`).join('');
let fk;function fprev(tx){const w=(tx?tx.text:'').split('\n').find(l=>l.trim())?.trim().slice(0,22)||'';if(w===fk)return;fk=w;
 $('fonts').querySelectorAll('button').forEach(b=>{const f=b.dataset.f,def=f==='DG'?'12.34.56':isNum(f)?'1234567890':f==='5'?'A B C D E':'12N'.includes(f)?'Aa Bb Cc 123':f==='3'?'Aa Bb Cc Dd':'abcdefg 123',t=f==='DG'?(/\d/.test(w)?w.replace(/[^\d.: -]/g,''):''):isNum(f)?w.replace(/\D/g,''):w;let v=cells(T(t||def,f,{}));if(!v.c.length)v=cells(T(def,f,{}));if(f==='DG'){const z=12,c=b.firstChild;c.width=(v.w+1)*z;c.height=(v.h+1)*z;const g=c.getContext('2d');g.strokeStyle='#9b3d48';g.fillStyle='#9b3d48';g.lineWidth=3.5;g.lineCap='round';for(const e of v.c){const[a,b]=digPts(e);g.beginPath();if(b){g.moveTo((a[0]+.5)*z,(a[1]+.5)*z);g.lineTo((b[0]+.5)*z,(b[1]+.5)*z);g.stroke()}else{g.arc((a[0]+.5)*z,(a[1]+.5)*z,2.6,0,7);g.fill()}}return}const p=4,c=b.firstChild;c.width=(v.x1+1)*p;c.height=(v.y1-v.y0+1)*p;const g=c.getContext('2d');g.fillStyle='#9b3d48';v.c.forEach(([x,y])=>g.fillRect(x*p,(y-v.y0)*p,p-.6,p-.6))})}
let ec=null;function edit(f,keep){let o=obj();if(o?.t!=='text')return;const a=cells(o),w0=a.x1+1,had=a.c.length,C=ec&&ec.id===o.id&&ec.x===o.x&&ec.y===o.y?ec.c:[o.x+a.cu,o.y+a.cv];f(o);if(!keep)o.cut={};if(o.rot&&had){const b=cells(o),r=isFree(o)?v=>v:Math.round;o.x=r(C[0]-b.cu);o.y=r(C[1]-b.cv);ec={id:o.id,x:o.x,y:o.y,c:C};act();return}const w1=cells(o).x1+1;if(!had)alignObj(o,'c');else if(o.align==='c')o.x+=Math.round((w0-w1)/2);else if(o.align==='r')o.x+=w0-w1;act()}
$('txt').oninput=e=>{const v=e.target.value;let o=obj();if(o?.t!=='text'){if(!v)return;const D=dim();o=T(v,ft,{...fo,pal:[cur],y:Math.round(D.r/2)+3});S.objs.push(o);sel=o.id;slot=0;alignObj(o,'c');act();return}
 if(!v){S.objs=S.objs.filter(q=>q!==o);sel=null;act();return}edit(o=>o.text=v)};
$('fonts').onclick=e=>{const b=e.target.closest('button');if(!b)return;ft=b.dataset.f;edit(o=>{if(isDig(o)&&ft!=='DG')delete o.z;o.font=ft});sync()};
$('dgz').onchange=e=>{const o=obj();if(o&&isDig(o)){setZ(o,+e.target.value);act()}};
$('num').onchange=e=>{fo.num=e.target.value;edit(o=>o.num=fo.num)};
for(const k of['sp','lh'])$(k).oninput=e=>{const v=parseInt(e.target.value);if(!isNaN(v)&&Math.abs(v)<21){fo[k]=v;edit(o=>o[k]=v)}};
$('tnew').onclick=()=>{sel=null;sync();$('txt').value='';$('txt').focus()};

/* popup unggah: seret, tempel, atau pilih file. Tempel dan seret hanya berlaku saat popupnya terbuka */
const isImg=f=>f&&(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|heic|avif|bmp|svg)$/i.test(f.name||''));
let UP=null;const TCH=matchMedia('(pointer:coarse)').matches,CLR=!!navigator.clipboard?.read;
function upopen(t,inp,go){UP={inp,go};$('uph').textContent=t;$('upt').textContent=TCH?(CLR?'Ketuk untuk menempel':'Pilih gambar dari HP'):'Seret gambar ke sini';$('ups').textContent=TCH?(CLR?'Salin gambarnya dulu, lalu ketuk di sini':'Ketuk di sini atau tombol di bawah'):'atau tekan Ctrl+V untuk menempel';$('upz').classList.remove('ov');$('up').showModal();$('upb').focus()}
/* pesan ditulis di dalam popup, karena toast ada di belakangnya */
const upsay=m=>{if($('up').open)$('ups').textContent=m;else{$('bcw').textContent=m}};
function takeImg(F){F=[...F].filter(isImg);if(!F.length){upsay('Hanya gambar yang bisa dimasukkan, misalnya JPG atau PNG.');return}
 if($('up').open){const g=UP.go;$('up').close();g(F)}else if($('bc').open){BF=[...BF,...F];bcshow()}}
const upOn=()=>$('up').open||$('bc').open;
$('upx').onclick=()=>$('up').close();$('upb').onclick=()=>UP.inp.click();document.addEventListener('change',e=>{if(e.target.type==='file'&&$('up').open)$('up').close()},true);
$('upz').onclick=async()=>{if(!TCH||!CLR){UP.inp.click();return}try{const F=[];for(const i of await navigator.clipboard.read()){const t=i.types.find(t=>t.startsWith('image/'));if(t)F.push(new File([await i.getType(t)],'image.png',{type:t}))}if(!F.length){upsay('Belum ada gambar yang disalin. Salin gambarnya dulu, lalu ketuk lagi.');return}takeImg(F)}catch{upsay('Browser tidak mengizinkan tempel. Pakai tombol Pilih file.')}};
document.addEventListener('paste',e=>{if(!upOn())return;const d=e.clipboardData,F=[...(d?.files||[])].filter(isImg);if(!F.length){if($('up').open)upsay('Yang disalin bukan gambar. Klik kanan gambarnya, lalu pilih Salin gambar.');return}if(e.target.closest?.('input,textarea')&&d.types.includes('text/plain'))return;e.preventDefault();takeImg(F)});
{let own=false,n=0;const has=e=>!own&&[...(e.dataTransfer?.types||[])].some(t=>t==='Files'||t==='text/uri-list'),mark=v=>{$('upz').classList.toggle('ov',v&&$('up').open);$('bcq').classList.toggle('ov',v&&$('bc').open)};
 document.addEventListener('dragstart',()=>own=true);document.addEventListener('dragend',()=>{own=false;n=0;mark(false)});
 document.addEventListener('dragenter',e=>{if(has(e)){n++;mark(true)}});document.addEventListener('dragleave',e=>{if(has(e)&&--n<=0){n=0;mark(false)}});
 document.addEventListener('dragover',e=>{if(!has(e))return;e.preventDefault();e.dataTransfer.dropEffect=upOn()?'copy':'none'});
 document.addEventListener('drop',e=>{if(!has(e))return;e.preventDefault();n=0;mark(false);if(!upOn())return;const F=[...e.dataTransfer.files];if(!F.length){upsay('Gambar dari web ini tidak bisa diseret langsung. Salin gambarnya, lalu tempel di sini.');return}takeImg(F)})}

/* ikon */
function iconCv(i,view,p=6){const c=document.createElement('canvas');c.width=i.w*p+4;c.height=i.h*p+4;const g=c.getContext('2d');for(let n=0;n<i.d.length;n++)if(i.d[n]!=='.')drawCell(g,2+n%i.w*p,2+(n/i.w|0)*p,p,HEX[i.pal[parseInt(i.d[n],36)]],view);return c}
const kind=i=>i.kind||'gambar',isLib=()=>tab==='dekor';
const PE='<svg class="i" viewBox="0 0 20 20"><path d="M3 17l1-4L14 3l3 3L7 16z"/></svg>',nm=i=>PF.names[i.id]||(ICONS.includes(i)?tr(i.name):i.name);
/* kategori gambar: PF.gcats = [{id,n}]; gambar buatan sendiri menyimpan .cat, bawaan dicatat di PF.icat */
const byN=(a,b)=>a.localeCompare(b,'id',{numeric:true,sensitivity:'base'}),gcats=()=>[...PF.gcats].sort((a,b)=>byN(a.n,b.n)),catG=i=>{const c=ICONS.includes(i)?PF.icat[i.id]:i.cat;return PF.gcats.some(v=>v.id===c)?c:''};
/* nama yang sudah dipakai di daftar yang sama (ikon atau gambar) diberi nomor: bunga, bunga 2, bunga 3 */
const uniq=(n,kd,id)=>{const U=coll(kd).filter(i=>i.id!==id).map(nm),has=t=>U.some(u=>byN(u,t)===0);if(!has(n))return n;const m=/^(.*\S)\s+(\d{1,4})$/.exec(n),b=(m?m[1]:n).slice(0,35);let k=m?+m[2]+1:2;while(has(b+' '+k))k++;return b+' '+k};
const newCat=n=>{n=n.trim();if(!n)return'';const o=PF.gcats.find(c=>byN(c.n,n)===0);if(o)return o.id;const c={id:uid(),n};PF.gcats.push(c);pref();return c.id};
function setCat(i,c){if(ICONS.includes(i)){if(c)PF.icat[i.id]=c;else delete PF.icat[i.id];pref()}else keepAt(strip({...i,cat:c}));lib()}
/* isi pilihan kategori: head = pilihan paling atas, plus = pakai "+ Kategori baru" */
function catSel(s,v,head,plus){const L=[...head,...gcats().map(c=>[c.id,c.n,1]),...(plus?[['new','+ Kategori baru']]:[])];s.replaceChildren(...L.map(([v,t,u])=>{const o=document.createElement('option');o.value=v;if(u)o.dataset.u='';o.textContent=t;return o}));s.value=L.some(o=>o[0]===v)?v:L[0][0]}
const coll=kd=>[...myIcons,...ICONS.filter(i=>!PF.hide.includes(i.id))].filter(i=>kind(i)===kd).map(i=>[nm(i),i]).sort((a,b)=>byN(a[0],b[0])).map(v=>v[1]);
const sift=(A,q,c)=>{q=q.trim().toLowerCase();return A.filter(i=>(c==='all'||(c==='none'?!catG(i):catG(i)===c))&&(!q||nm(i).toLowerCase().includes(q)))};
let miA,miK=0;const miN=()=>{if(miA!==myIcons){miA=myIcons;miK++}return miK};
let libk,gC='all',vaC='all';function lib(){if(!isLib()||document.querySelector('#lib .rn,#va .rn'))return;$('lrs').hidden=!PF.hide.length;if(gC!=='all'&&gC!=='none'&&!PF.gcats.some(c=>c.id===gC))gC='all';if(vaC!=='all'&&vaC!=='none'&&!PF.gcats.some(c=>c.id===vaC))vaC='all';
 const on=$('va').open,k=JSON.stringify([S.view,window.XL.en,PF.hide,PF.names,PF.gcats,PF.icat,gC,$('gsq').value,on&&[vaC,$('vaq').value],miN()]);if(k===libk)return;libk=k;const G=coll('gambar');
 catSel($('gsc'),gC,[['all','Semua kategori'],['none','Tanpa kategori']]);$('gsq').hidden=$('gsc').hidden=!G.length;
 shelf('ikon',$('libi'),coll('ikon'));shelf('gambar',$('libg'),sift(G,$('gsq').value,gC),{none:G.length?1:0,key:gC+'|'+$('gsq').value});if(on)vashow(G)}
$('gsq').oninput=()=>lib();$('gsc').onchange=e=>{gC=e.target.value;lib()};
/* lihat semua gambar */
function vashow(G){const n=c=>G.filter(i=>c==='none'?!catG(i):catG(i)===c).length,B=[['all','Semua',G.length],...gcats().map(c=>[c.id,c.n,n(c.id),1]),...(PF.gcats.length?[['none','Tanpa kategori',n('none')]]:[]),['new','+ Kategori baru']],top=$('vag').scrollTop;
 $('vac').replaceChildren(...B.map(([v,t,m,u])=>{const b=document.createElement('button'),s=document.createElement('span');if(u)s.dataset.u='';s.textContent=t;b.append(s);if(m!==undefined)b.append(' ('+m+')');b.dataset.vc=v;if(v!=='new')pr(b,v===vaC);return b}));
 const c=PF.gcats.find(c=>c.id===vaC),M=$('vam');M.hidden=!c;if(c)M.innerHTML='<b data-u>'+esc(c.n)+'</b><button data-ve="n">Ganti nama</button><button data-ve="x">Hapus kategori</button>';
 const A=sift(G,$('vaq').value,vaC);shelf('gambar',$('vag'),A,{none:$('vaq').value.trim()?1:2,cat:1,big:1,key:vaC+'|'+$('vaq').value});$('vag').scrollTop=top}
$('gva').onclick=()=>{vaC='all';$('vaq').value='';$('va').showModal();lib()};$('vax').onclick=()=>$('va').close();$('va').onclose=()=>{if(document.querySelector('#va .rn'))document.activeElement.blur();$('vag').replaceChildren();libk=null;lib()};$('vaq').oninput=()=>lib();
/* kotak ketik kecil untuk nama kategori */
function typer(el,v,go){const f=document.createElement('input');f.className='rn';f.maxLength=30;f.value=v;f.placeholder=tr('Nama kategori');f.setAttribute('aria-label','Nama kategori');let done=false;const end=ok=>{if(done)return;done=true;const t=f.value.trim();f.replaceWith(el);if(ok&&t)go(t);libk=null;lib()};f.onblur=()=>end(true);f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();end(true)}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(false)}};el.replaceWith(f);f.focus();f.select()}
$('vac').onclick=e=>{const b=e.target.closest('[data-vc]');if(!b)return;if(b.dataset.vc==='new'){typer(b,'',t=>vaC=newCat(t));return}vaC=b.dataset.vc;$('vag').scrollTop=0;lib()};
$('vam').onclick=async e=>{const b=e.target.closest('[data-ve]'),c=PF.gcats.find(c=>c.id===vaC);if(!b||!c)return;if(b.dataset.ve==='n'){typer($('vam').querySelector('b'),c.n,t=>{c.n=t;pref()});return}
 if(!await ask('Kategorinya dihapus, gambarnya tetap ada di koleksi.',c.n))return;const i=PF.gcats.indexOf(c);PF.gcats.splice(i,1);pref();vaC='all';lib();toast('Kategori dihapus.','Urungkan',()=>{PF.gcats.splice(i,0,c);pref();lib()})};
function place(i){const D=dim(),o=icon(i,Math.round((D.c-i.w)/2),Math.round((D.r-i.h)/2),i.pal.map(conv));S.objs.push(o);sel=o.id;slot=0;cur=o.pal[0];tool='move';act()}
function batch(L,A,make,key,step=24){L._io?.disconnect();const want=L._k===key?Math.max(step,Math.min(L._n||0,A.length)):step;L._k=key;let n=0;let root=L;while(root&&root!==document.body&&!/auto|scroll/.test(getComputedStyle(root).overflowY))root=root.parentElement;if(root===document.body)root=null;
 const add=m=>{for(const e=Math.min(A.length,m);n<e;n++)make(A[n]);L._n=n;if(n>=A.length)return;const s=document.createElement('div');s.style.cssText='grid-column:1/-1;height:1px';L.append(s);L._io=new IntersectionObserver(E=>{if(E.some(e=>e.isIntersecting)){L._io.disconnect();s.remove();add(n+step)}},{root,rootMargin:'600px'});L._io.observe(s)};add(want)}
function shelf(kd,L,A,o={}){const ic=kd==='ikon';L.textContent='';if(!A.length)L.innerHTML='<p class="mute" style="grid-column:1/-1">'+(o.none===2?'Belum ada gambar di kategori ini.':o.none?'Tidak ada yang cocok.':'Belum ada. Klik tombol di atas untuk membuatnya.')+'</p>';
 batch(L,A,i=>{const d=document.createElement('div'),b=document.createElement('button'),n=ic?52:108,bi=ICONS.includes(i);let t=nm(i);b.className='a';b.append(iconCv(i,S.view,Math.max(3,Math.min(8,n/Math.max(i.w,i.h)|0))));b.onclick=()=>{if($('va').open)$('va').close();place({...i,name:t})};
  const x=document.createElement('button');x.className='x';x.innerHTML=XI;x.title='Hapus';x.onclick=async()=>{if(!await ask('Akan dihapus dari koleksi.',t))return;if(bi){PF.hide.push(i.id);pref();lib()}else dropIcon(i);toast('"'+t+'" dihapus dari koleksi.','Urungkan',()=>{if(bi){PF.hide=PF.hide.filter(q=>q!==i.id);pref();lib()}else keepIcon(i)})};
  const r=document.createElement('button'),s=document.createElement('span');r.className='n';r.title='Ganti nama';s.dataset.u='';r.innerHTML=PE;r.prepend(s);const lab=()=>{s.textContent=t;b.setAttribute('aria-label',t);x.setAttribute('aria-label','Hapus '+t+' dari koleksi');r.setAttribute('aria-label','Ganti nama '+t);ed?.setAttribute('aria-label','Ubah kotak '+t)};let ed=null;if(!bi){ed=document.createElement('button');ed.className='e';ed.title='Ubah kotak';ed.innerHTML='<svg class="i" viewBox="0 0 20 20"><path d="M3 3h14v14H3zM10 3v14M3 10h14"/></svg>';ed.onclick=()=>maker({...i,name:t})}lab();
  r.onclick=()=>{const f=document.createElement('input');f.className='rn';f.maxLength=40;f.value=t;f.setAttribute('aria-label','Nama');let done=false;const end=ok=>{if(done)return;done=true;const v=f.value.trim();if(ok&&v&&v!==t){const w=uniq(v,kd,i.id);i=rename(i,w);t=w;lab();if(w!==v)toast('Nama itu sudah ada, jadi disimpan sebagai "'+w+'".')}f.replaceWith(r);lib()};f.onblur=()=>end(true);f.onkeydown=e=>{if(e.key==='Enter')end(true);else if(e.key==='Escape')end(false)};r.replaceWith(f);f.focus();f.select()};
  d.append(b,r,x);ed&&d.append(ed);if(o.cat){const s=document.createElement('select');s.className='kt';s.setAttribute('aria-label','Kategori '+t);catSel(s,catG(i),[['','Tanpa kategori']],1);s.onchange=()=>{if(s.value==='new')typer(s,'',n=>setCat(i,newCat(n)));else setCat(i,s.value)};d.append(s)}L.append(d)},o.key||kd)}
function rename(i,v){if(ICONS.includes(i)){PF.names[i.id]=v;pref();return i}return keepAt(strip({...i,name:v}))}
function keepAt(i){myIcons=myIcons.map(q=>q.id===i.id?i:q);if(C.ready)C.db.doc('icons/'+i.id).set(i).catch(()=>toast('Disimpan di browser ini saja.'));else put('ic',i.id,i);return i}
$('lrs').onclick=()=>{PF.hide=[];pref();lib()};
const strip=({id,name,w,h,pal,d,kind,cat})=>({id,name,w,h,pal,d,kind:kind||'gambar',...(cat?{cat}:{})});
function dropIcon(i){myIcons=myIcons.filter(q=>q.id!==i.id);del('ic',i.id);if(C.ready)C.db.doc('icons/'+i.id).delete().catch(()=>toast('Belum terhapus online.'));lib()}
async function keepIcon(i){i=strip(i);myIcons=[i,...myIcons.filter(q=>q.id!==i.id)];lib();if(C.ready)try{await C.db.doc('icons/'+i.id).set(i);return}catch{toast('Disimpan di browser ini saja.')}await put('ic',i.id,i)}
const lab=(r,g,b)=>{const f=[r,g,b].map(v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92}),t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,x=t((.4124*f[0]+.3576*f[1]+.1805*f[2])/.9505),y=t(.2126*f[0]+.7152*f[1]+.0722*f[2]),z=t((.0193*f[0]+.1192*f[1]+.9505*f[2])/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const dE=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const DL=DMC.map(([c,,h])=>[c,lab(...[0,2,4].map(i=>parseInt(h.substr(i,2),16)))]);
function d00([L1,a1,b1],[L2,a2,b2]){const R=Math.PI/180,Cb=(Math.hypot(a1,b1)+Math.hypot(a2,b2))/2,G0=.5*(1-Math.sqrt(Cb**7/(Cb**7+25**7))),x1=a1*(1+G0),x2=a2*(1+G0),c1=Math.hypot(x1,b1),c2=Math.hypot(x2,b2),h=(b,a)=>a||b?(Math.atan2(b,a)/R+360)%360:0,h1=h(b1,x1),h2=h(b2,x2);let dh=h2-h1,hm=(h1+h2)/2;if(!c1||!c2){dh=0;hm=h1+h2}else if(Math.abs(dh)>180){dh+=dh>0?-360:360;hm+=hm<180?180:-180}
 const Lm=(L1+L2)/2,Cm=(c1+c2)/2,dH=2*Math.sqrt(c1*c2)*Math.sin(dh/2*R),t=1-.17*Math.cos((hm-30)*R)+.24*Math.cos(2*hm*R)+.32*Math.cos((3*hm+6)*R)-.2*Math.cos((4*hm-63)*R),l=(L2-L1)/(1+.015*(Lm-50)**2/Math.sqrt(20+(Lm-50)**2)),c=(c2-c1)/(1+.045*Cm),H=dH/(1+.015*Cm*t),rt=-2*Math.sqrt(Cm**7/(Cm**7+25**7))*Math.sin(60*R*Math.exp(-(((hm-275)/25)**2)));return Math.sqrt(Math.max(0,l*l+c*c+H*H+rt*c*H))}
const RL=ROSE.map(([c,h])=>['R'+c,lab(...[0,2,4].map(i=>parseInt(h.substr(i,2),16)))]),LAB=new Map([...DL,...RL]),rose=()=>PF.brand==='rose';
const nearest=l=>(rose()?RL:DL).reduce((a,b)=>{const d=d00(b[1],l);return d<a[1]?[b[0],d]:a},['',1e9])[0];
/* warna termirip di merek sebelah: [[kode, selisih]], yang kedua hanya kalau hampir sama miripnya */
const nearC=new Map();function near(c){let v=nearC.get(c);if(v)return v;const l=LAB.get(c);if(!l)return[['',99]];v=(isR(c)?DL:RL).map(b=>[b[0],d00(b[1],l)]).sort((a,b)=>a[1]-b[1]).slice(0,2);if(v[1][1]>v[0][1]+1.5)v.pop();nearC.set(c,v);return v}
const conv=c=>isR(c)===rose()?c:near(c)[0][0]||c;
function period(sig){const n=sig.length;let tot=0;const m=sig.reduce((a,b)=>a+b,0)/n;const s=sig.map(v=>{v-=m;tot+=Math.abs(v);return v});if(!tot)return null;const R=[];let mx=0;
 for(let p=5;p<=n/4;p+=p<20?.02:.06){let a=0,b=0,w=2*Math.PI/p;for(let i=0;i<n;i++){a+=s[i]*Math.cos(w*i);b-=s[i]*Math.sin(w*i)}const v=Math.hypot(a,b)/tot;R.push([p,v,a,b]);mx=Math.max(mx,v)}
 let i=R.length-1;while(R[i][1]<mx*.82)i--;while(i>0&&R[i-1][1]>R[i][1])i--;const[p,v,a,b]=R[i];return{p,v,o:((-Math.atan2(b,a)/(2*Math.PI)*p+.5)%p+p)%p}}
let G=null;
const phase=(s,p)=>{const m=s.reduce((a,b)=>a+b,0)/s.length,w=2*Math.PI/p;let a=0,b=0;s.forEach((v,i)=>{a+=(v-m)*Math.cos(w*i);b-=(v-m)*Math.sin(w*i)});return((-Math.atan2(b,a)/(2*Math.PI)*p+.5)%p+p)%p};
function analyse(){const im=G.im,f=Math.min(1,700/Math.max(im.width,im.height)),W=im.width*f|0,H=im.height*f|0,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data;
 const L=new Float32Array(W*H);for(let i=0;i<W*H;i++){const a=d[i*4+3]/255;L[i]=(.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2])*a+255*(1-a)}
 const X=new Array(W-1).fill(0),Y=new Array(H-1).fill(0);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(x<W-1)X[x]+=Math.abs(L[i]-L[i+1]);if(y<H-1)Y[y]+=Math.abs(L[i]-L[i+W])}
 const px=W>24?period(X):null,py=H>24?period(Y):null;G.scan={W,H,d,px,py,X,Y,ok:!!px&&!!py&&px.v>.3&&py.v>.3&&Math.abs(px.p-py.p)<px.p*.08}}
function generate(){const m=$('gm').value,s=G.scan,grid=m==='grid'?!!(s.px&&s.py):m==='auto'&&s.ok;G.grid=grid;let cols,rows,cell=[];
 const push=(r,g,b,a)=>cell.push(a<128?null:lab(r,g,b));
 if(grid){const p=(s.px.p+s.py.p)/2,near=Math.abs(s.px.p-s.py.p)<p*.08,P=s.px.p,Q=near?s.py.p:s.px.p,x0=s.px.o>P*.6?s.px.o-P:s.px.o,y0=s.py.o>Q*.6?s.py.o-Q:s.py.o;
  cols=Math.floor((s.W-x0)/P+.35);rows=Math.floor((s.H-y0)/Q+.35);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let r=0,g=0,b=0,a=0,n=0;for(let y=Math.round(y0+(j+.3)*Q);y<=y0+(j+.7)*Q;y++)for(let x=Math.round(x0+(i+.3)*P);x<=x0+(i+.7)*P;x++)if(x>=0&&y>=0&&x<s.W&&y<s.H){const k=(y*s.W+x)*4;r+=s.d[k];g+=s.d[k+1];b+=s.d[k+2];a+=s.d[k+3];n++}n?push(r/n,g/n,b/n,a/n):cell.push(null)}}
 else{cols=+$('gw').value;rows=Math.max(1,Math.min(120,Math.round(cols*G.im.height/G.im.width)));let c=G.im;while(c.width>cols*2&&c.height>rows*2){const n=document.createElement('canvas');n.width=c.width>>1;n.height=c.height>>1;n.getContext('2d').drawImage(c,0,0,n.width,n.height);c=n}const n=document.createElement('canvas');n.width=cols;n.height=rows;const g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,cols,rows);const d=g.getImageData(0,0,cols,rows).data;for(let i=0;i<cols*rows;i++)push(d[i*4],d[i*4+1],d[i*4+2],d[i*4+3])}
 if($('gb').checked){const E=cell.filter((v,i)=>v&&(i<cols||i>=cols*(rows-1)||i%cols===0||i%cols===cols-1));if(E.length>(cols+rows)*.6){let best=null,bn=0;for(const e of E){const n=E.filter(q=>dE(q,e)<14).length;if(n>bn){bn=n;best=e}}if(bn>E.length*.4)cell=cell.map(v=>v&&dE(v,best)<16?null:v)}}
 const med=a=>[0,1,2].map(i=>a.map(v=>v[i]).sort((x,y)=>x-y)[a.length>>1]),pts=cell.filter(Boolean),K0=+$('gc').value;let ctr=[];
 if(pts.length){const mean=a=>[0,1,2].map(i=>a.reduce((s,v)=>s+v[i],0)/a.length),m0=mean(pts);ctr=[pts.reduce((a,b)=>dE(b,m0)<dE(a,m0)?b:a)];
  while(ctr.length<K0){let far=null,fd=0;for(const p of pts){const q=Math.min(...ctr.map(c=>dE(c,p)));if(q>fd){fd=q;far=p}}if(fd<9)break;ctr.push(far)}
  for(let t=0;t<10;t++){const B=ctr.map(()=>[]);pts.forEach(p=>{let b=0;ctr.forEach((c,i)=>{if(dE(c,p)<dE(ctr[b],p))b=i});B[b].push(p)});ctr=ctr.map((c,i)=>B[i].length?(t<9?mean:med)(B[i]):c)}}
 const ic=G.kind==='ikon',code=ctr.map(c=>ic?conv(MAROON):nearest(c)),pal=[];let idx=cell.map(v=>{if(!v)return-1;let b=0;ctr.forEach((c,i)=>{if(dE(c,v)<dE(ctr[b],v))b=i});let k=pal.indexOf(code[b]);if(k<0)k=pal.push(code[b])-1;return k});
 let a=cols,b=-1,t=rows,u=-1;idx.forEach((v,i)=>{if(v<0)return;const x=i%cols,y=i/cols|0;a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);u=Math.max(u,y)});
 if(b<0){G.out=null}else{const w=b-a+1,h=u-t+1;let d='';for(let y=t;y<=u;y++)for(let x=a;x<=b;x++){const v=idx[y*cols+x];d+=v<0?'.':v.toString(36)}G.out={w,h,pal,d,orig:d}}
 $('gwf').hidden=grid;$('gi').textContent=G.out?(grid?'Pola kotak terbaca: ':'Gambar biasa: ')+G.out.w+' × '+G.out.h+' kotak, '+pal.length+' warna':'Tidak ada kotak yang terbaca. Coba matikan "Hapus latar belakang".';toEd()}
/* hasil bacaan masuk ke kanvas editor, dengan pinggiran satu kotak supaya gampang ditambah */
function toEd(){const o=G.out;if(G.last!==undefined&&mst()!==G.last){snap();$('mm').hidden=false;$('mm').textContent='Hasil dibaca ulang, jadi editanmu diganti. Klik Urungkan untuk mengembalikannya.'}else $('mm').hidden=true;M.m={};M.w=M.h=3;if(o){M.w=o.w+2;M.h=o.h+2;for(let i=0;i<o.d.length;i++)if(o.d[i]!=='.')M.m[(i%o.w+1)+','+((i/o.w|0)+1)]=o.pal[parseInt(o.d[i],36)];if(!Object.values(M.m).includes(M.c))M.c=o.pal[0]}G.last=mst();msync()}

$('gf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)mkIcon(f)};
async function mkIcon(f){const u=URL.createObjectURL(f);let im;try{im=await toCanvas(u)}catch{toast('File ini tidak bisa dibaca. Pakai JPG atau PNG.');return}finally{URL.revokeObjectURL(u)}
 const n=f.name.replace(/\.\w+$/,'').slice(0,40),nm=/^(image|blob|clipboard)$/i.test(n)?'':n,B=parts(im);B.length>1?pick(im,nm,B):useIm(im,nm,im)}
/* im = bagian yang dipakai, src = gambar aslinya, at = posisi potongan di gambar asli */
function useIm(im,nm,src,at){const again=$('md').open&&M.imp;if(!again){if(!M.id&&!M.imp)mDraft=M;M={...mNew(),imp:true};$('mk').value=gkL;mctset(PF.gcats.some(c=>c.id===gC)?gC:'')}G={im,src,at,nm,kind:$('mk').value,last:again?G.last:undefined};$('mn').value=nm;$('gm').value='auto';{const c=document.createElement('canvas'),q=192/Math.max(im.width,im.height);c.width=Math.max(1,im.width*q);c.height=Math.max(1,im.height*q);c.getContext('2d').drawImage(im,0,0,c.width,c.height);$('goi').src=c.toDataURL()}gkind();lbl();edOpen('Buat dari gambar');analyse();
 /* potongan kecil kadang sulit dibaca: ukuran kotak dari gambar utuh, letak garisnya dari potongan */
 if(at){const s=G.scan;G.im=src;analyse();const q=G.scan;G.im=im;G.scan=s;const z=s.W/im.width/(q.W/src.width);if(q.ok&&(!s.ok||Math.abs(q.px.p*z-s.px.p)<s.px.p*.08)){for(const k of['px','py']){const p=q[k].p*z;s[k]={p,o:phase(s[k==='px'?'X':'Y'],p),v:q[k].v}}s.ok=true}}
 generate()}
let gkL='ikon';
$('gcb').onclick=()=>G&&pick(G.src,$('mn').value,parts(G.src));
/* cari pola yang terpisah di satu gambar: beda dari warna latar, garis kertas tipis diabaikan, yang berdekatan digabung */
function bgCol(d,W,H){const M=new Map();const E=Math.max(1,Math.round(Math.min(W,H)*.07));for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(y>=E&&y<H-E&&x>=E&&x<W-E){x=W-E-1;continue}const i=(y*W+x)*4,k=d[i+3]<60?'t':[d[i],d[i+1],d[i+2]].map(v=>v>>3).join(),q=M.get(k)||[0,0,0,0];q[0]++;for(let j=0;j<3;j++)q[j+1]+=d[i+j];M.set(k,q)}const[k,q]=[...M].sort((a,b)=>b[1][0]-a[1][0])[0];return k==='t'?null:q.slice(1).map(v=>v/q[0])}
function parts(im){const f=Math.min(1,420/Math.max(im.width,im.height)),c=small(im,im.width*f,im.height*f),W=c.width,H=c.height;if(W<12||H<12)return[];const d=c.getContext('2d').getImageData(0,0,W,H).data,b=bgCol(d,W,H),L=b&&lab(...b),N=W*H;let m=new Uint8Array(N);
 for(let i=0;i<N;i++)m[i]=d[i*4+3]<60?0:!L||dE(lab(d[i*4],d[i*4+1],d[i*4+2]),L)>13?1:0;
 const er=new Uint8Array(N);let n0=0,n1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!m[i])continue;n0++;if(x&&y&&x<W-1&&y<H-1&&m[i-1]&&m[i+1]&&m[i-W]&&m[i+W]){er[i]=1;n1++}}if(n1>n0*.12)m=er;
 const R=Math.max(3,Math.round(Math.max(W,H)*.014)),run=(s,A,B,p,q)=>{const o=new Uint8Array(N);for(let j=0;j<B;j++){let l=-1e4;for(let i=0;i<A;i++){const k=i*p+j*q;if(s[k])l=i;if(i-l<=R)o[k]=1}l=1e4;for(let i=A-1;i>=0;i--){const k=i*p+j*q;if(s[k])l=i;if(l-i<=R)o[k]=1}}return o},D=run(run(m,W,H,1,W),H,W,W,1),S=new Uint8Array(N),O=[];
 for(let i=0;i<N;i++){if(!D[i]||S[i])continue;const q=[i];S[i]=1;let x0=W,y0=H,x1=-1,y1=-1,n=0;while(q.length){const k=q.pop(),x=k%W,y=k/W|0;if(m[k]){n++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x&&D[k-1]&&!S[k-1]){S[k-1]=1;q.push(k-1)}if(x<W-1&&D[k+1]&&!S[k+1]){S[k+1]=1;q.push(k+1)}if(y&&D[k-W]&&!S[k-W]){S[k-W]=1;q.push(k-W)}if(y<H-1&&D[k+W]&&!S[k+W]){S[k+W]=1;q.push(k+W)}}if(n>12)O.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,n})}
 let P=O.filter(o=>!(O.length>1&&o.w>W*.85&&o.h>H*.85&&o.n<o.w*o.h*.25));const mx=Math.max(0,...P.map(o=>o.n));P=P.filter(o=>o.n>mx*.03);
 for(let go=true;go;){go=false;for(let i=0;i<P.length&&!go;i++)for(let j=i+1;j<P.length;j++){const p=P[i],q=P[j],w=Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x),h=Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y);if(w>0&&h>0&&w*h>.3*Math.min(p.w*p.h,q.w*q.h)){const x=Math.min(p.x,q.x),y=Math.min(p.y,q.y);P[i]={x,y,w:Math.max(p.x+p.w,q.x+q.w)-x,h:Math.max(p.y+p.h,q.y+q.h)-y,n:p.n+q.n};P.splice(j,1);go=true;break}}}
 if(P.length>40)return[];return P.sort((a,b)=>Math.abs(a.y-b.y)>H*.08?a.y-b.y:a.x-b.x).map(o=>{const x=Math.max(0,(o.x-1)/f),y=Math.max(0,(o.y-1)/f);return{x,y,w:Math.min(im.width-x,(o.w+2)/f),h:Math.min(im.height-y,(o.h+2)/f)}})}
/* dialog pilih bagian: klik kotak yang terdeteksi, atau tarik kotak sendiri */
let PK=null;function pick(im,nm,B){PK={im,nm,B,on:new Set(),man:null};$('pkn').textContent=B.length>1?'Klik pola yang mau diambil. Bisa pilih lebih dari satu, atau tarik kotak sendiri di gambarnya.':'Tarik kotak di sekitar bagian yang mau diambil.';$('pk').showModal();pkdraw()}
function pkdraw(){const{im,B,on,man}=PK,c=$('pkc'),z=PK.z=Math.min(($('pkb').clientWidth-8)/im.width,Math.max(240,innerHeight*.55)/im.height,4),d=Math.min(devicePixelRatio||1,2),W=im.width*z,H=im.height*z;c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(im,0,0,W,H);
 const A=man?[man]:[...on].map(i=>B[i]);if(A.length){g.fillStyle='#3b1420a0';g.beginPath();g.rect(0,0,W,H);for(const r of A){g.moveTo(r.x*z,r.y*z);g.lineTo(r.x*z,(r.y+r.h)*z);g.lineTo((r.x+r.w)*z,(r.y+r.h)*z);g.lineTo((r.x+r.w)*z,r.y*z);g.closePath()}g.fill()}
 if(!man)B.forEach((r,i)=>{const s=on.has(i);g.lineWidth=s?3:2;g.setLineDash(s?[]:[6,4]);g.strokeStyle=s||!on.size?'#b93f74':'#fff';g.strokeRect(r.x*z,r.y*z,r.w*z,r.h*z);g.setLineDash([]);const X=Math.max(11,Math.min(W-11,r.x*z)),Y=Math.max(11,Math.min(H-11,r.y*z));g.beginPath();g.arc(X,Y,11,0,7);g.fillStyle=s?'#7c2a38':'#b93f74';g.fill();g.fillStyle='#fff';g.font='15px "Patrick Hand",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s?'✓':i+1,X,Y+1)});else{g.lineWidth=2.5;g.strokeStyle='#fff';g.strokeRect(man.x*z,man.y*z,man.w*z,man.h*z);g.setLineDash([6,5]);g.strokeStyle='#b93f74';g.strokeRect(man.x*z,man.y*z,man.w*z,man.h*z);g.setLineDash([])}
 $('pko').disabled=!A.length;$('pkr').disabled=!A.length}
{const c=$('pkc'),at=e=>{const b=c.getBoundingClientRect();return[Math.max(0,Math.min(PK.im.width,(e.clientX-b.left)/PK.z)),Math.max(0,Math.min(PK.im.height,(e.clientY-b.top)/PK.z))]};let s=null;
 c.onpointerdown=e=>{if(e.button)return;s={p:at(e),mv:false};c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!s)return;const p=at(e);if(!s.mv&&Math.hypot(p[0]-s.p[0],p[1]-s.p[1])*PK.z<8)return;s.mv=true;PK.on.clear();PK.man={x:Math.min(p[0],s.p[0]),y:Math.min(p[1],s.p[1]),w:Math.abs(p[0]-s.p[0]),h:Math.abs(p[1]-s.p[1])};pkdraw()};
 c.onpointerup=e=>{if(!s)return;const q=s;s=null;if(q.mv){if(PK.man.w*PK.z<10||PK.man.h*PK.z<10)PK.man=null}else{const[x,y]=q.p,t=14/PK.z,i=PK.B.map((r,i)=>[r.w*r.h,i,r]).filter(([,,r])=>x>=r.x-t&&y>=r.y-t&&x<=r.x+r.w+t&&y<=r.y+r.h+t).sort((a,b)=>a[0]-b[0])[0]?.[1];PK.man=null;if(i!==undefined)PK.on.has(i)?PK.on.delete(i):PK.on.add(i)}pkdraw()};c.onpointercancel=()=>s=null}
$('pkr').onclick=()=>{PK.on.clear();PK.man=null;pkdraw()};$('pkx').onclick=()=>$('pk').close();addEventListener('resize',()=>$('pk').open&&pkdraw());
$('pka').onclick=()=>{const{im,nm}=PK;$('pk').close();useIm(im,nm,im)};
$('pko').onclick=()=>{const{im,nm,B,on,man}=PK,A=man?[man]:[...on].map(i=>B[i]);if(!A.length)return;$('pk').close();/* diberi pinggiran latar supaya pola yang memenuhi kotak tidak dikira latar */
 const ax=Math.min(...A.map(r=>r.x)),ay=Math.min(...A.map(r=>r.y)),bx=Math.max(...A.map(r=>r.x+r.w)),by=Math.max(...A.map(r=>r.y+r.h)),e=man?0:Math.max(bx-ax,by-ay)*.25,x0=Math.floor(ax-e),y0=Math.floor(ay-e),x1=Math.ceil(bx+e),y1=Math.ceil(by+e),c=document.createElement('canvas');c.width=x1-x0;c.height=y1-y0;const g=c.getContext('2d'),t=small(im,Math.min(300,im.width),Math.min(300,im.height)),b=bgCol(t.getContext('2d').getImageData(0,0,t.width,t.height).data,t.width,t.height);if(!man&&b){g.fillStyle='rgb('+b.map(Math.round).join()+')';g.fillRect(0,0,c.width,c.height)}g.drawImage(im,-x0,-y0);
 /* pola lain yang ikut masuk ke kotak ditutup warna latar */
 if(!man){B.forEach((r,i)=>{if(on.has(i))return;g.save();g.beginPath();g.rect(r.x-x0,r.y-y0,r.w,r.h);g.clip();for(const s of A){g.beginPath();g.rect(0,0,c.width,c.height);g.rect(s.x-x0,s.y-y0,s.w,s.h);g.clip('evenodd')}if(b){g.fillStyle='rgb('+b.map(Math.round).join()+')';g.fillRect(0,0,c.width,c.height)}else g.clearRect(0,0,c.width,c.height);g.restore()})}
 useIm(c,nm,im,[x0,y0])};
const gkind=()=>{const ic=G.kind==='ikon';$('gw').value=ic?10:40;$('gc').value=ic?1:12;$('gcf').hidden=ic};
$('mk').onchange=e=>{msee();if(M.imp&&G){G.kind=gkL=e.target.value;gkind();lbl();generate()}};
const lbl=()=>{$('gwl').textContent=$('gw').value;$('gcl').textContent=$('gc').value};
for(const i of['gm','gw','gc','gb'])$(i).oninput=()=>{lbl();G&&generate()};


/* benang */
const dark=h=>{const l=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return l[0]*.3+l[1]*.59+l[2]*.11<140};
const dbtn=(c,t)=>`<button class="d" data-c="${esc(c)}" title="${esc(lb(c)+' '+tr(info(c)))}" aria-pressed="${c===cur}" style="background:${HEX[c]};color:${dark(HEX[c]||'#000000')?'#fff':'#2a1015'}">${esc(t??num0(c))}</button>`;
const byHue=L=>L.map(([c,l])=>{const s=Math.hypot(l[1],l[2]);return{c,k:s<7?1e4-l[0]:((Math.atan2(l[2],l[1])*180/Math.PI+375)%360/18|0)*1e3+(100-l[0])}}).sort((a,b)=>a.k-b.k).map(v=>v.c);
const HU={dmc:byHue(DL),rose:byHue(RL)},hue=()=>HU[rose()?'rose':'dmc'],find=q=>hue().filter(c=>!q||num0(c).toLowerCase().startsWith(q)||info(c).toLowerCase().includes(q)),mine=L=>L.filter(c=>isR(c)===rose()&&HEX[c]);
let dq=null;function dmcList(){const q=$('q').value.trim().toLowerCase(),k=q+'|'+cur+PF.brand;if(k===dq)return;dq=k;$('dmc').innerHTML=find(q).map(c=>dbtn(c)).join('')||'<p>Tidak ada yang cocok.</p>'}
$('q').oninput=dmcList;
const used=c=>{PF.rec=[c,...PF.rec.filter(x=>x!==c)].slice(0,12);pref()};
const pickC=c=>{cur=c;used(c);if(SB){for(const k in SB.m)S.paint[k]=c;for(const o of objsOf(SB))if(o.pal?.length===1)o.pal[0]=c;act();return}const o=obj();if(o&&o.pal){o.pal[Math.min(slot,o.pal.length-1)]=c;act()}else{later();sync()}};
$('curd').onclick=e=>{if(!e.target.closest('#fav'))return;const on=PF.fav.includes(cur);PF.fav=on?PF.fav.filter(c=>c!==cur):[...PF.fav,cur];pref();sync()};
for(const i of['dmc','used','favs','recs'])$(i).onclick=e=>{const b=e.target.closest('[data-c]');b&&pickC(b.dataset.c)};
$('nr').onclick=e=>{const b=e.target.closest('[data-nc]');if(b){PF.brand=isR(b.dataset.nc)?'rose':'dmc';dq=null;pickC(b.dataset.nc)}};
const RECO=[['Merah','321','R120'],['Maroon','814','R410'],['Soft pink','818','R903'],['Lilac','211','R110'],['Baby blue','3325','R755'],['Navy','336','R307'],['Hijau','907','R207'],['Kuning','725','R516'],['Cokelat','801','R218']];
function reco(){$('rec9').innerHTML=RECO.map(([n,d,r])=>{const c=rose()?r:d;return`<button data-c="${c}" aria-pressed="${c===cur}"><span class="sw" style="background:${HEX[c]}"></span><span>${n}</span><small data-u>${lb(c)}</small></button>`}).join('')}
$('rec9').onclick=e=>{const b=e.target.closest('[data-c]');b&&pickC(b.dataset.c)};
$('brs').onclick=e=>{const b=e.target.closest('[data-br]');if(!b||b.dataset.br===PF.brand)return;PF.brand=b.dataset.br;pref();cur=conv(cur);M.c=conv(M.c);later();sync()};
$('cva').onclick=()=>{for(const o of S.objs)if(o.pal)o.pal=o.pal.map(conv);for(const k in S.paint)S.paint[k]=conv(S.paint[k]);cur=conv(cur);act();toast('Semua warna diganti ke warna yang paling mirip.','Urungkan',()=>go(hist,fut))};
$('slots').onclick=e=>{const b=e.target.closest('[data-s]');if(b){slot=+b.dataset.s;cur=obj().pal[slot];sync()}};

/* gambar sendiri: kanvas mini */
const mNew=()=>({id:null,w:15,h:15,m:{},c:conv(MAROON),u:[],r:[]});let M=mNew(),mDraft=null,mTool='pen',mPx=20,mDown=null;
$('mt').innerHTML=TOOLS.filter(t=>t[0]!=='move'&&t[0]!=='sel').map(([k,n,p])=>`<button class="ic" data-mt="${k}" aria-label="${n}" title="${n}">${svg(p)}</button>`).join('')+`<i></i><button class="ic" id="mu" aria-label="Urungkan" title="Urungkan (Ctrl+Z)">${svg('M8 5 4 9l4 4M4 9h8a5 5 0 0 1 0 10h-3')}</button><button class="ic" id="mre" aria-label="Ulangi" title="Ulangi (Ctrl+Y)">${svg('m12 5 4 4-4 4M16 9H8a5 5 0 0 0 0 10h3')}</button><i></i><button class="ic" id="mfh" aria-label="Balik horizontal" title="Balik horizontal">${svg('M10 2v16M8 5v10H2zM12 5v10h6z')}</button><button class="ic" id="mfv" aria-label="Balik vertikal" title="Balik vertikal">${svg('M2 10h16M5 8h10V2zM5 12h10v6z')}</button>`;
const mflip=v=>{if(!Object.keys(M.m).length)return;snap();M.m=Object.fromEntries(Object.entries(M.m).map(([k,c])=>{const[x,y]=XY(k);return[v?x+','+(M.h-1-y):(M.w-1-x)+','+y,c]}));msync()};$('mfh').onclick=()=>mflip(0);$('mfv').onclick=()=>mflip(1);
function maker(i){G=null;if(M&&!M.id&&!M.imp)mDraft=M;if(i){M={...mNew(),id:i.id,w:Math.min(120,Math.max(3,i.w)),h:Math.min(120,Math.max(3,i.h)),c:i.pal[0]};for(let n=0;n<i.d.length;n++)if(i.d[n]!=='.')M.m[n%i.w+','+(n/i.w|0)]=i.pal[parseInt(i.d[n],36)];$('mn').value=i.name;$('mk').value=kind(i);mctset(i.cat)}
 else{const back=!!M.id||!!M.imp;M=mDraft||mNew();if(back||!Object.keys(M.m).length){$('mn').value=M.n||'';$('mk').value=M.k||'ikon'}}
 if(!i)mctset(M.ct||(PF.gcats.some(c=>c.id===gC)?gC:''));edOpen(i?'Ubah motif':'Gambar sendiri');msync()}
function mctset(v=''){catSel($('mct'),v,[['','Tanpa kategori']],1);$('mcn').value='';msee()}
const msee=()=>{$('mcg').hidden=$('mk').value!=='gambar';$('mcnf').hidden=$('mct').value!=='new'},mctget=()=>$('mk').value!=='gambar'?'':$('mct').value==='new'?newCat($('mcn').value):$('mct').value;
$('mct').onchange=()=>{msee();if($('mct').value==='new')$('mcn').focus()};
function edOpen(t){$('gen').hidden=!M.imp;$('mdh').textContent=t;if($('md').open)return;mTool='pen';mU=null;$('ms').value='';$('mm').hidden=true;$('md').showModal();mall();$('mr').scrollTop=0}
const mBack=()=>{M=mDraft||mNew();$('mn').value=M.n||'';$('mk').value=M.k||'ikon'};
const mpal=()=>[...new Set([M.c,...Object.values(M.m),...mine(PF.fav),...mine(PF.rec),...[MAROON,'321','700','820','310','Blanc'].map(conv)])].filter(c=>HEX[c]).slice(0,18);
const mbtn=c=>`<button class="d" data-mc="${esc(c)}" title="${esc(lb(c)+' '+tr(info(c)))}" aria-pressed="${c===M.c}" style="background:${HEX[c]};color:${dark(HEX[c])?'#fff':'#2a1015'}">${esc(num0(c))}</button>`;
function mall(){const q=$('ms').value.trim().toLowerCase();$('ma').innerHTML=find(q).map(mbtn).join('')||'<small style="grid-column:1/-1">Tidak ada yang cocok.</small>'}
function mout(){const C0=Object.entries(M.m).map(([k,c])=>[...k.split(',').map(Number),c]).filter(([x,y])=>x<M.w&&y<M.h);if(!C0.length)return null;const X=C0.map(c=>c[0]),Y=C0.map(c=>c[1]),x0=Math.min(...X),y0=Math.min(...Y),w=Math.max(...X)-x0+1,h=Math.max(...Y)-y0+1,pal=[],d=Array(w*h).fill('.');C0.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);for(const[x,y,c]of C0){let k=pal.indexOf(c);if(k<0)k=pal.push(c)-1;d[(y-y0)*w+x-x0]=k.toString(36)}return{w,h,pal,d:d.join('')}}
function mdraw(){const c=$('mc'),W=$('mw'),r=Math.min(devicePixelRatio||1,2);mPx=Math.max(9,Math.min(38,Math.floor(Math.min((W.clientWidth-22)/M.w,(W.clientHeight-22)/M.h))));const p=mPx,w=M.w*p+1,h=M.h*p+1;c.width=w*r;c.height=h*r;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(r,r);g.fillStyle='#fff';g.fillRect(0,0,w,h);
 for(const k in M.m){const[x,y]=k.split(',').map(Number);if(x<M.w&&y<M.h){g.fillStyle=HEX[M.m[k]];g.fillRect(x*p,y*p,p+1,p+1)}}
 for(let v=0;v<2;v++)for(let i=0;i<=(v?M.h:M.w);i++){g.strokeStyle=i%5?'#8b767b55':'#6b565baa';g.lineWidth=1;g.beginPath();v?(g.moveTo(0,i*p+.5),g.lineTo(w,i*p+.5)):(g.moveTo(i*p+.5,0),g.lineTo(i*p+.5,h));g.stroke()}}
/* warna yang dipakai motif: ganti atau hapus semua kotak berwarna sama */
let mU=null;function mused(){const n={};for(const k in M.m){const[x,y]=k.split(',');if(x<M.w&&y<M.h)n[M.m[k]]=(n[M.m[k]]||0)+1}const L=Object.entries(n).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));$('mus').hidden=!L.length;if(!n[mU])mU=null;
 $('mul').innerHTML=L.map(([c,k])=>`<span class="cw${c===mU?' on':''}"><button type="button" data-mu="${esc(c)}" aria-expanded="${c===mU}" aria-label="${esc('Ganti warna '+lb(c))}" title="Ganti warna"><i style="background:${HEX[c]}"></i><span data-u>${esc(num0(c))}</span><small>${k}</small></button><button type="button" class="cx" data-mx="${esc(c)}" aria-label="${esc('Hapus warna '+lb(c))}" title="Hapus warna ini">${XI}</button></span>`).join('');
 $('mup').hidden=!mU;if(mU){const q=$('muq').value.trim().toLowerCase(),A=[...new Set([...(q?[]:[...L.map(v=>v[0]),...mpal()]),...find(q)])];$('mut').innerHTML=`<i class="sw" style="background:${HEX[mU]}"></i><span>${esc(tr('Ganti '+lb(mU)+' ke:'))}</span>`;const s=$('muc').scrollTop;$('muc').innerHTML=A.map(c=>mbtn(c).replace('data-mc','data-mt2').replace(/aria-pressed="\w+"/,`aria-pressed="${c===mU}"`)).join('')||'<small style="grid-column:1/-1">Tidak ada yang cocok.</small>';$('muc').scrollTop=s}}
const mswap=(a,b)=>{if(a===b)return;snap();for(const k in M.m)if(M.m[k]===a){if(b)M.m[k]=b;else delete M.m[k]}if(b){if(M.c===a)M.c=b;used(b)}mU=b||null;msync()};
$('mul').onclick=e=>{const b=e.target.closest('[data-mu]'),x=e.target.closest('[data-mx]');if(x){mswap(x.dataset.mx,null);return}if(b){mU=mU===b.dataset.mu?null:b.dataset.mu;$('muq').value='';mused();$('muc').scrollTop=0;if(mU)$('mup').scrollIntoView({block:'nearest'})}};
$('muc').onclick=e=>{const b=e.target.closest('[data-mt2]');if(b)mswap(mU,b.dataset.mt2)};$('muq').oninput=()=>mused();$('mud').onclick=()=>mswap(mU,null);$('mux').onclick=()=>{mU=null;mused()};
function msync(){mdraw();mused();document.querySelectorAll('[data-mt]').forEach(b=>pr(b,b.dataset.mt===mTool));$('mu').disabled=!M.u.length;$('mre').disabled=!M.r.length;setv('mx',M.w);setv('my',M.h);
 $('mcur').firstChild.style.background=HEX[M.c];$('mcur').lastChild.textContent='Warna: '+lb(M.c);$('mq').innerHTML=mpal().map(mbtn).join('');$('ma').querySelectorAll('[data-mc]').forEach(b=>pr(b,b.dataset.mc===M.c));
 const o=mout();$('mp').replaceChildren(...(o&&o.pal.length<=36?[iconCv(o,'x',Math.max(4,Math.min(12,200/Math.max(o.w,o.h)|0)))]:[]));if(o)$('mm').hidden=true}
const mst=()=>JSON.stringify([M.m,M.w,M.h]),snap=()=>{M.u.push(mst());if(M.u.length>100)M.u.shift();M.r=[]},mgo=(a,b)=>{if(!a.length)return;b.push(mst());[M.m,M.w,M.h]=JSON.parse(a.pop());$('mm').hidden=true;msync()};
$('mob').onclick=()=>maker();$('mu').onclick=()=>mgo(M.u,M.r);$('mre').onclick=()=>mgo(M.r,M.u);
$('mt').addEventListener('click',e=>{const b=e.target.closest('[data-mt]');if(b){mTool=b.dataset.mt;msync()}});
for(const i of['mq','ma'])$(i).onclick=e=>{const b=e.target.closest('[data-mc]');if(b){M.c=b.dataset.mc;used(M.c);if(mTool==='erase'||mTool==='pick')mTool='pen';msync()}};
$('ms').oninput=mall;for(const[i,k]of[['mx','w'],['my','h']])$(i).onchange=e=>{const v=Math.round(+e.target.value);if(v>=3)M[k]=Math.min(120,v);e.target.value=M[k];msync();const lost=Object.keys(M.m).some(q=>{const[x,y]=q.split(',');return x>=M.w||y>=M.h});$('mm').hidden=!lost;if(lost)$('mm').textContent='Kotak di luar ukuran ini tidak ikut tersimpan.'};
const mcell=e=>{const r=$('mc').getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/mPx),y=Math.floor((e.clientY-r.top)/mPx);return x<0||y<0||x>=M.w||y>=M.h?null:[x,y]},mput=(x,y)=>{if(mTool==='pen')M.m[x+','+y]=M.c;else delete M.m[x+','+y]};
$('mc').onpointerdown=e=>{if(e.button||mDown)return;const c=mcell(e);if(!c)return;e.preventDefault();const k=c.join();
 if(mTool==='pick'){if(M.m[k]){M.c=M.m[k];mTool='pen';msync()}return}
 if(mTool==='fill'){const s=M.m[k];if(s===M.c)return;snap();const q=[c],seen=new Set([k]);while(q.length){const[x,y]=q.pop();M.m[x+','+y]=M.c;for(const[u,v]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const j=u+','+v;if(u<0||v<0||u>=M.w||v>=M.h||seen.has(j)||M.m[j]!==s)continue;seen.add(j);q.push([u,v])}}msync();return}
 snap();mDown={c,id:e.pointerId};$('mc').setPointerCapture(e.pointerId);mput(...c);mdraw()};
$('mc').onpointermove=e=>{if(!mDown||e.pointerId!==mDown.id)return;const c=mcell(e);if(!c){mDown.c=null;return}stroke(mDown.c||c,c,mput);mDown.c=c;mdraw()};
$('mc').onpointerup=$('mc').onpointercancel=e=>{if(mDown?.id!==e.pointerId)return;mDown=null;if(M.u.at(-1)===mst())M.u.pop();msync()};
$('mcl').onclick=async()=>{if(Object.keys(M.m).length&&await ask('Semua kotak di gambar ini akan dihapus.')){snap();M.m={};msync()}};$('mxx').onclick=()=>$('md').close();
$('md').onclose=()=>{if(M.imp&&G){const m=M,g=G,n=$('mn').value,k=$('mk').value,ct=$('mct').value,cn=$('mcn').value;G=null;mBack();if(Object.keys(m.m).length)toast('Gambar tadi belum disimpan.','Lanjutkan',()=>{if(!M.id&&!M.imp)mDraft=M;M=m;G=g;$('mn').value=n;$('mk').value=k;mctset(ct);$('mcn').value=cn;edOpen('Buat dari gambar');msync()});return}M.n=$('mn').value;M.k=$('mk').value;M.ct=$('mct').value==='new'?'':$('mct').value};$('md').onkeydown=e=>{if(!(e.ctrlKey||e.metaKey)||e.target.closest('input'))return;const k=e.key.toLowerCase();if(k==='z'||k==='y'){e.preventDefault();k==='y'||e.shiftKey?mgo(M.r,M.u):mgo(M.u,M.r)}};
$('mok').onclick=()=>{const o=mout(),bad=!o?'Belum ada kotak yang diisi. Pilih warna, lalu gambar di kanvas mini.':o.pal.length>36?'Terlalu banyak warna. Maksimal 36 warna.':'';$('mm').hidden=!bad;$('mm').textContent=bad;if(bad)return;
 const i={id:M.id||uid(),name:uniq($('mn').value.trim()||tr('Tanpa nama'),$('mk').value,M.id),kind:$('mk').value,cat:mctget(),...o};const q=M.imp?G:null,msg=i.name===($('mn').value.trim()||tr('Tanpa nama'))?'Tersimpan di koleksi.':'Nama itu sudah ada, jadi disimpan sebagai "'+i.name+'".';G=null;keepIcon(i);$('md').close();if(!M.id&&!M.imp)mDraft=null;mBack();q?.at?toast(msg,'Ambil bagian lain',()=>pick(q.src,q.nm,parts(q.src))):toast(msg,'Taruh di kanvas',()=>place(i))};
new ResizeObserver(()=>$('md').open&&mdraw()).observe($('mw'));

/* proyek */
/* folder: daftar foldernya di PF.folds (ikut tersinkron), tiap proyek menyimpan fd */
let FD='',FE=null;const fdOf=p=>PF.folds.some(f=>f.id===p.fd)?p.fd:'',prj=()=>projects.filter(p=>!p.tpl&&!p.rc);
function fdOpen(id,p){FE={id,p};$('fdh').textContent=id?'Ganti nama folder':'Folder baru';$('fdn').value=id?PF.folds.find(f=>f.id===id).n:'';$('fd').showModal();$('fdn').select()}
async function fdMove(p,id){const n={...p};if(id)n.fd=id;else delete n.fd;try{await store(n)}catch{toast('Belum bisa dipindahkan. Coba lagi.');list();return}list();const f=PF.folds.find(f=>f.id===id);toast(f?'Dipindahkan ke "'+f.n+'".':'Dikeluarkan dari folder.')}
$('fdf').onsubmit=async e=>{e.preventDefault();const n=$('fdn').value.trim();if(!n){$('fdn').focus();return}const{id,p}=FE;if(PF.folds.some(f=>f.id!==id&&f.n.toLowerCase()===n.toLowerCase())){toast('Nama folder itu sudah ada.');return}const f=id?PF.folds.find(f=>f.id===id):{id:uid()};f.n=n;if(!id)PF.folds=[...PF.folds,f];pref();$('fd').close();if(p)await fdMove(projects.find(q=>q.id===p.id)||p,f.id);else list()};$('fdx').onclick=()=>$('fd').close();$('fd').addEventListener('close',()=>list());
$('fdb').onclick=()=>{FD='';$('panel').scrollTop=0;list()};$('fdr').onclick=()=>fdOpen(FD);
$('fdd').onclick=async()=>{const f=PF.folds.find(f=>f.id===FD);if(!f||!await ask('Folder ini akan dihapus. Proyek di dalamnya tetap ada.',f.n))return;const old=PF.folds;PF.folds=old.filter(q=>q!==f);FD='';pref();list();toast('"'+f.n+'" dihapus.','Urungkan',()=>{PF.folds=old;pref();list()})};
function fdDraw(){const cur=PF.folds.find(f=>f.id===FD);if(!cur)FD='';$('fdt').hidden=!cur;$('fdq').hidden=$('fdl').hidden=!!cur;$('fdc').textContent=cur?.n||'';const P=prj();$('fdo').hidden=!!cur||!P.some(p=>!fdOf(p));if(cur)return;
 const card=(ic,t,s,f)=>{const b=document.createElement('button'),n=document.createElement('b');b.innerHTML=svg(ic);if(s!==null)n.dataset.u='';n.textContent=t;b.append(n);if(s!==null){const q=document.createElement('small');q.textContent=s+' proyek';b.append(q)}b.onclick=f;return b};
 $('fdl').replaceChildren(...PF.folds.map(f=>{const b=card('M2 5h6l2 2h8v9H2z',f.n,P.filter(p=>p.fd===f.id).length,()=>{FD=f.id;$('panel').scrollTop=0;list()});b.dataset.fd=f.id;return b}),card('M10 4v12M4 10h12','Folder baru',null,()=>fdOpen()))}
function list(){fdDraw();const L=$('plist');L.textContent='';const A=prj().filter(p=>fdOf(p)===FD).sort((a,b)=>b.updated-a.updated);if(!A.length&&(FD||!prj().length))L.innerHTML='<p class="mute">'+(FD?'Folder ini masih kosong. Pindahkan proyek ke sini lewat pilihan folder di kartu proyeknya.':'Belum ada proyek tersimpan. Klik Simpan di atas.')+'</p>';
 batch(L,A,p=>{const d=document.createElement('div');d.className='pj'+(p.id===S.id?' on':'');d.innerHTML=`<button class="im"><img alt=""></button><div class="tx"><b><span data-u></span> <span></span></b><small>${new Date(p.updated).toLocaleString(window.XL.en?'en-US':'id-ID',{dateStyle:'medium',timeStyle:'short'})}</small></div><div class="ac"><button>Buka</button><button>Hapus</button><button class="w t">Jadikan template</button></div>`;{const s=document.createElement("select"),O=(v,t,u)=>{const o=new Option(t,v);if(u)o.dataset.u="";s.append(o)};s.setAttribute("aria-label","Folder untuk "+p.name);O("","Tanpa folder");for(const f of PF.folds)O(f.id,f.n,1);O("+","Folder baru…");s.value=fdOf(p);s.onchange=()=>{if(s.value==="+"){s.value=fdOf(p);fdOpen(null,p)}else fdMove(p,s.value)};d.querySelector(".tx").after(s)}d.querySelector(".t").onclick=()=>tpopen(p);{const[u,v]=d.querySelectorAll('b span');u.textContent=p.name;v.textContent=p.id===S.id?'(terbuka)':''}const[z,a,b]=d.querySelectorAll('button');z.setAttribute('aria-label','Buka '+p.name);b.setAttribute('aria-label','Hapus '+p.name);thumbFor(p,d.querySelector('img'));
 z.onclick=a.onclick=()=>{const old=clone(S),was=dirty;let n;try{n=JSON.parse(p.data)}catch{toast('Proyek ini rusak dan tidak bisa dibuka.');return}load(n);if(was)toast('Proyek sebelumnya belum disimpan.','Kembali',()=>{load(old);dirty=true;sync()})};
 b.onclick=async()=>{if(!await ask('Proyek ini akan dihapus.',p.name))return;projects=projects.filter(q=>q!==p);list();del('pr',p.id);if(C.ready)priv().doc(p.id).delete().catch(()=>toast('Belum terhapus online.'));toast('"'+p.name+'" dihapus.','Urungkan',async()=>{await store(clone(p)).catch(()=>{});list()})};L.append(d)},'pj'+FD,16)}
/* template */
const TX=new WeakMap(),ptext=p=>{let t=TX.get(p);if(t===undefined){try{t=allO(JSON.parse(p.data)).filter(o=>o.t==='text').sort((a,b)=>a.y-b.y||a.x-b.x).map(o=>o.text).join(' ').replace(/\s+/g,' ').trim()}catch{t=''}TX.set(p,t)}return t};
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim(),abc=(a,b)=>a.name.localeCompare(b.name,'id',{numeric:true,sensitivity:'base'});
const tpls=()=>projects.filter(p=>p.tpl),tname=(n,me)=>{const U=new Set(tpls().filter(p=>p.id!==me).map(p=>p.name.toLowerCase()));let r=n;for(let i=2;U.has(r.toLowerCase());i++)r=n.slice(0,55)+' '+i;return r};
function tlist(){const L=$('tlist'),q=plain($('tsq').value),all=tpls(),A=all.filter(p=>{const s=plain(p.name+' '+ptext(p));return q.split(' ').every(w=>s.includes(w))}).sort(abc);$('tsq').hidden=!all.length;L.textContent='';if(!A.length)L.innerHTML='<p class="mute">'+(all.length?'Tidak ada template yang cocok.':'Belum ada template. Buka halaman Proyek, lalu klik Jadikan template.')+'</p>';
 batch(L,A,p=>{const d=document.createElement('div');d.className='pj';d.innerHTML='<button class="im"><img alt=""></button><div class="tx"><b data-u></b></div><div class="ac"><button class="w">Pakai template</button><button class="w ed">Edit template</button><button>Ganti nama</button><button>Hapus</button></div>';d.classList.toggle('on',p.id===S.id);d.querySelector('b').textContent=p.name;const[z,a,ed,r,x]=d.querySelectorAll('button');ed.setAttribute('aria-label','Edit '+p.name);ed.onclick=()=>tEdit(p);z.setAttribute('aria-label','Pakai '+p.name);x.setAttribute('aria-label','Hapus '+p.name);thumbFor(p,d.querySelector('img'));
 z.onclick=a.onclick=()=>{const old=clone(S),was=dirty;let n;try{n=JSON.parse(p.data)}catch{toast('Template ini rusak dan tidak bisa dibuka.');return}n.id=uid();n.name=p.name;load(n);toast(was?'Proyek baru dari template. Yang tadi belum disimpan.':'Proyek baru dibuat dari template.',was?'Kembali':'',()=>{load(old);dirty=true;sync()})};
 r.onclick=()=>tpopen(p);
 x.onclick=async()=>{if(!await ask('Template ini akan dihapus. Proyeknya tetap ada.',p.name))return;projects=projects.filter(q=>q!==p);tlist();del('pr',p.id);if(C.ready)priv().doc(p.id).delete().catch(()=>toast('Belum terhapus online.'));toast('"'+p.name+'" dihapus.','Urungkan',async()=>{await store(clone(p)).catch(()=>{});tlist()})};L.append(d)},q,16)}
/* edit template: templatenya sendiri yang dibuka. S.tpl membuat Simpan kembali ke template, bukan jadi proyek */
let TB=null;function tEdit(p){if(p.id===S.id)return;let n;try{n=JSON.parse(p.data)}catch{toast('Template ini rusak dan tidak bisa dibuka.');return}if(!S.tpl)TB={s:clone(S),d:dirty};const old=clone(S),was=dirty,mv=S.tpl&&was;n.tpl=1;load(n);if(mv)toast('Template sebelumnya belum disimpan.','Kembali',()=>{load(old);dirty=true;sync()})}
$('tbx').onclick=async()=>{const d=dirty;if(d)await save();const t=TB;TB=null;tab='template';load(t?.s||blank());dirty=!!t?.d;later();sync();toast(d?'Template disimpan.':'Selesai. Tidak ada yang diubah.')};
$('tsq').oninput=tlist;
let TP=null;function tpopen(p){TP=p;const re=!!p.tpl,t=ptext(p).slice(0,60).trim();let n=1;const U=new Set(tpls().map(q=>q.name.toLowerCase()));while(U.has('template '+n))n++;$('tph').textContent=re?'Ganti nama template':'Jadikan template';$('tpn').value=re?p.name:t||p.name;
 $('tpc').replaceChildren(...[...new Set([t,p.name,'Template '+n])].filter(Boolean).map(v=>{const b=document.createElement('button');b.type='button';b.textContent=v;b.dataset.u='';b.onclick=()=>{$('tpn').value=v;$('tpn').focus()};return b}));
 let ph=false;try{ph=allO(JSON.parse(p.data)).some(o=>o.t==='photo'&&!isD(o))}catch{}$('tpi').hidden=re||!ph;$('tpdw').hidden=!re||!ph;$('tpd').checked=true;$('tp').showModal();$('tpn').select()}
$('tpx').onclick=()=>$('tp').close();
$('tpq').onsubmit=async e=>{e.preventDefault();const p=TP,v=$('tpn').value.trim();if(!v){$('tpn').focus();return}const re=!!p.tpl,name=tname(v,re?p.id:0),b=$('tpo');b.disabled=true;
 try{const d=JSON.parse(p.data);d.name=name;let th=p.thumb;if(!re)d.id=uid();const sw=!re||!$('tpdw').hidden&&$('tpd').checked;if(sw){for(const o of allO(d))if(o.t==='photo'){if(sw&&!isD(o)){toD(o,dfor(o));delete o.sn}delete o.real}if(sw){await loadPhotos(d);await bgReady(d).catch(()=>{});th=thumb(d)}}
  const up=Date.now();await store({id:d.id,name,updated:up,data:JSON.stringify(d),thumb:th,tpl:1});if(d.id===S.id){S.name=name;last=JSON.stringify(S);ver0=up;later()}$('tp').close();if(!re){tab='template';$('tsq').value='';$('panel').scrollTop=0}sync();toast(re?'Nama template diganti.':name===v?'Template disimpan.':'Nama itu sudah ada, jadi disimpan sebagai "'+name+'".')}catch(x){console.error(x);toast('Template belum bisa disimpan. Coba lagi.')}finally{b.disabled=false}};
/* ---------- nota ----------
   Disimpan bersama proyek dengan tanda rc, jadi ikut tersinkron. Tulisan di gambar nota selalu bahasa Indonesia. */
const RNOTE0='Pelunasan dibayarkan setelah admin kirim hasil pengerjaan yaa ☺️💐',RNOTE='Pelunasan dibayarkan via QRIS\nsetelah admin mengirim hasil pengerjaan.\nKode QRIS dikirim admin lewat chat ☺️💐',rcNt=n=>n===undefined||n===RNOTE0?RNOTE:n,rcAdm=r=>r.via==='m'?0:r.adm,rp=v=>'Rp'+Math.round(v).toLocaleString('id-ID'),dig=s=>+String(s).replace(/\D/g,'').slice(0,9)||0,mny=v=>v?v.toLocaleString('id-ID'):'';
let R=null,rcT=0,rcUp=0;const rcs=()=>projects.filter(p=>p.rc),rcOf=p=>{try{return JSON.parse(p.data).rc}catch{return null}};
const rcNo=()=>String(Math.max(0,...rcs().map(p=>+(/\d+/.exec(rcOf(p)?.no||'')||[0])[0]))+1).padStart(4,'0'),today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')};
const rcBlank=()=>({id:uid(),no:rcNo(),date:today(),user:'',items:[],ex:[],paper:PF.rcpaper||'pink',dp:PF.rcdp??10000,adm:PF.rcadm??5000,via:'s',note:rcNt(PF.rcnote)});
const rcSum=r=>{const a=r.items.reduce((s,i)=>s+i.q*i.p,0),b=r.ex.reduce((s,i)=>s+(i.q||1)*i.p,0),u=a+b,c=r.dsc||0,d=r.dt==='pc'?Math.round(u*Math.min(c,100)/100):Math.min(c,u),t=u-d;return{a,b,u,d,t,s:Math.max(0,t-r.dp),over:r.dp>t&&u>0}},rcFull=r=>!!(r.user.trim()||rcSum(r).u);
const rcNf=n=>/tanpa\s+frame/i.test(n),rcDet=i=>[i.fc&&!rcNf(i.n)?'Warna frame: '+i.fc:'',i.tc?.length?'Warna benang: '+i.tc.join(', '):'',(i.d||'').trim()].filter(Boolean).join('\n');
/* gambar nota: sekali untuk mengukur tinggi, sekali untuk menggambar */
let rcLogo;const rcPap={};const rcAsset=()=>Promise.all([['nota-logo.png',i=>rcLogo=i],['nota/pink.webp',i=>rcPap.pink=i],['nota/putih.webp',i=>rcPap.putih=i]].map(async([f,s])=>{const i=new Image();i.src=f;await i.decode();s(i)}).concat(['400 30px "Great Vibes"','400 30px "Libre Caslon Text"','700 30px "Libre Caslon Text"'].map(f=>document.fonts.load(f)))).catch(()=>{});
function rcPaint(g,r,H){const W=1080,X=104,E=W-104,Q=690,ink='#4a1626',mag='#a83464',sub='#7a4456',F=(s,b)=>{g.font=(b?700:400)+' '+s+'px "Libre Caslon Text",Georgia,serif'},dry=!H,s=rcSum(r);let y=70;
 const wrap=(t,w)=>{const o=[];for(const ln of String(t).split('\n')){let c='';for(let k of ln.split(' ')){while(g.measureText(k).width>w){let n=k.length-1;while(n>1&&g.measureText(k.slice(0,n)).width>w)n--;if(c){o.push(c);c=''}o.push(k.slice(0,n));k=k.slice(n)}const q=c?c+' '+k:k;if(c&&g.measureText(q).width>w){o.push(c);c=k}else c=q}o.push(c)}return o};
 const T=(t,x,sz,b,al='left',c=ink)=>{if(dry)return;F(sz,b);g.fillStyle=c;g.textAlign=al;g.fillText(t,x,y)};
 const rule=()=>{if(!dry){g.strokeStyle=mag;g.lineWidth=3;g.beginPath();g.moveTo(X-14,y);g.lineTo(E+14,y);g.stroke()}};
 const row=(l,v,sz=30,b=0,c=ink)=>{T(l,X,sz,b,'left',c);T(v,E,sz,b,'right',c);y+=sz*1.6};
 const mid=(t,sz,b,c=ink)=>{F(sz,b);for(const l of wrap(t,E-X)){T(l,W/2,sz,b,'center',c);F(sz,b);y+=sz*1.5}};
 if(!dry){const im=rcPap[r.paper]||rcPap.pink;g.fillStyle='#fdf3f5';g.fillRect(0,0,W,H);if(im){const k=Math.max(W/im.width,H/im.height),w=im.width*k,v=im.height*k;g.imageSmoothingQuality='high';g.drawImage(im,(W-w)/2,(H-v)/2,w,v);if(r.paper==='putih'){g.fillStyle='rgba(255,255,255,.3)';g.fillRect(0,0,W,H)}}}
 const lw=230,lh=rcLogo?lw*rcLogo.height/rcLogo.width:0;if(!dry&&rcLogo)g.drawImage(rcLogo,W/2-lw/2,y,lw,lh);y+=lh+122;
 if(!dry){g.font='400 150px "Great Vibes",cursive';g.fillStyle=mag;g.textAlign='center';g.fillText('Receipt',W/2,y)}y+=94;
 mid('THANK YOU FOR YOUR PURCHASE!',34,1,mag);y-=2;mid('@enchantique.craft',28,0,sub);y-=4;rule();y+=50;
 {const d=r.date?new Date(r.date+'T12:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'-';T('ORDER NO.: '+(r.no||'-'),X,28,0);T('DATE: '+d,E,28,0,'right');y+=44;if(r.user.trim()){F(28,1);for(const t of wrap('Shopee: '+r.user.trim(),E-X)){T(t,X,28,1);F(28,1);y+=42}}y-=14}rule();y+=54;
 T('ITEM',X,32,1,'left',mag);T('QTY',Q,32,1,'center',mag);T('PRICE',E,32,1,'right',mag);y+=58;
 const line=(n,q,p,d,b)=>{F(30,b);const L=wrap(n,Q-X-60);L.forEach((t,j)=>{T(t,X,30,b);if(!j){T(String(q),Q,30,0,'center');T(rp(q*p),E,30,0,'right')}F(30,b);y+=43});if(q>1){T('@ '+rp(p),X,25,0,'left',sub);y+=37}if(d?.trim()){F(26);for(const t of wrap(d.trim(),Q-X-60)){T(t,X,26,0,'left',sub);F(26);y+=38}}y+=16};
 let any=0;for(const i of r.items)if(i.n.trim()||i.d.trim()||i.p){line(i.n.trim()||'-',i.q,i.p,rcDet(i),1);any=1}for(const i of r.ex)if(i.n.trim()||i.p){line(i.n.trim()||'Extra',i.q||1,i.p,'',0);any=1}if(!any)y+=60;
 y-=14;rule();y+=52;if(s.d){row('Subtotal',rp(s.u),30,0,sub);row(r.dt==='pc'?'Diskon '+Math.min(r.dsc,100)+'%':'Diskon','-'+rp(s.d),30,0,sub)}row('Total pesanan',rp(s.t),32,1);if(r.dp)row('DP (sudah dibayar)','-'+rp(r.dp),30,0,sub);y-=18;rule();
 y+=82;T(r.dp?'Sisa pelunasan':'Total pembayaran',X,40,1,'left',mag);T(r.dp&&s.u&&!s.s?'LUNAS':rp(s.s),E,68,1,'right',mag);y+=36;rule();y+=52;
 if(r.dp&&rcAdm(r)){F(24);for(const t of wrap('*Checkout Shopee '+rp(r.dp+r.adm)+' = DP '+rp(r.dp)+' + biaya admin '+rp(r.adm),E-X)){T(t,X,24,0,'left',sub);F(24);y+=36}y+=14}
 if(r.note.trim()){y+=6;mid(r.note.trim(),26,0)}return Math.round(y+34)}
function rcCanvas(r,c=document.createElement('canvas')){c.width=1080;c.height=10;const H=rcPaint(c.getContext('2d'),r,0);c.height=H;const g=c.getContext('2d');g.textBaseline='alphabetic';rcPaint(g,r,H);return c}
let rcF=0;function rcDraw(){const s=rcSum(R);$('rt').textContent=rp(s.t);$('rgw').hidden=!s.d;$('rg').textContent='-'+rp(s.d);$('rd').textContent='-'+rp(R.dp);$('rs').textContent=rp(s.s);$('rwr').hidden=!s.over;$('rwr').textContent=s.over?'DP lebih besar dari total pesanan. Periksa lagi harganya.':'';if(!rcF)rcF=requestAnimationFrame(async()=>{await rcReady;rcF=0;rcCanvas(R,$('rcc'))})}
let rcReady=null;
async function rcFlush(){clearTimeout(rcT);rcT=0;if(!R||!rcFull(R))return false;const u=Date.now(),name=(R.user.trim()||'Nota')+' #'+R.no;rcUp=u;await store({id:R.id,name,updated:u,data:JSON.stringify({id:R.id,name,objs:[],rc:R}),rc:1});if(tab==='nota')rcList();return true}
const rcEdit=()=>{rcDraw();clearTimeout(rcT);rcT=setTimeout(()=>rcFlush().catch(()=>toast('Nota belum tersimpan. Coba lagi.')),1200)};
async function rcSaveNow(){if(await rcFlush().catch(()=>false))toast('Nota tersimpan.');else toast('Isi username atau harga dulu.')}
const rcBlob=async()=>{await rcReady;return new Promise(r=>rcCanvas(R).toBlob(r,'image/png'))},rcName=()=>'Nota '+(R.no+' '+R.user).replace(/[^\p{L}\d ._-]/gu,'').trim()+'.png',rcOk=()=>{if(rcSum(R).u)return true;toast('Isi harga dulu, supaya totalnya tidak Rp0.');return false};
async function rcDl(){if(!rcOk())return;await busy($('rdl'),async()=>{await rcFlush();await give(rcName(),await rcBlob())})}
$('rdl').onclick=rcDl;$('rsh').onclick=async()=>{if(!rcOk())return;try{const f=new File([await rcBlob()],rcName(),{type:'image/png'});rcFlush().catch(()=>{});await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')toast('Belum bisa dikirim langsung. Pakai Unduh nota.')}};
try{$('rsh').hidden=!(LITE&&navigator.canShare?.({files:[new File(['x'],'x.png',{type:'image/png'})]}))}catch{}
/* daftar harga: bisa diubah, tersimpan di pengaturan dan ikut tersinkron */
const RCM={g:[{id:'ini',n:'Inisial',i:[['i5f','5R Dengan Frame',105],['i5','5R Tanpa Frame',85],['i4f','4R Dengan Frame',95],['i4','4R Tanpa Frame',75],['ia','A5 Tanpa Frame',90]]},{id:'kal',n:'Kalimat',i:[['k5f','5R Dengan Frame',110],['k5','5R Tanpa Frame',90],['k4f','4R Dengan Frame',100],['k4','4R Tanpa Frame',80],['ka','A5 Tanpa Frame',95]]}].map(g=>({...g,i:g.i.map(([id,n,p])=>({id,n,p:p*1000}))})),x:[{id:'hb',n:'Hiasan basic',p:5000},{id:'hg',n:'Hiasan gambar',p:10000},{id:'wb',n:'Warna benang',p:2000}],v2:1,fc:['Hitam','Serat kayu'],tc:['Merah','Marun','Biru','Baby blue','Navy','Kuning','Lilac','Hijau']};
/* daftar harga yang sudah pernah diubah ikut dapat pilihan baru, sekali saja */
const rcm=()=>{const m=PF.rcm;if(m&&!m.v2)PF.rcm={...m,v2:1,x:m.x.some(o=>o.id==='wb')?m.x:[...m.x,clone(RCM.x.find(o=>o.id==='wb'))]};return PF.rcm?{fc:RCM.fc,tc:RCM.tc,...PF.rcm}:RCM},rcmEd=f=>{const m=clone(rcm());f(m);PF.rcm=m;pref()};let rcEM=false;const rcSt={};
const rcLab=(t,el)=>{const l=document.createElement('label');l.className='f';l.append(t,el);return l},rcInp=(v,on,o={})=>{const i=document.createElement(o.ta?'textarea':'input');if(o.ta)i.rows=o.ta;i.value=v;i.autocomplete='off';if(o.m)i.inputMode='numeric';if(o.ph)i.placeholder=o.ph;if(o.al)i.setAttribute('aria-label',o.al);i.maxLength=o.max||80;const go=o.raw?on:(e,v)=>{on(e,v);rcEdit()};i.oninput=()=>go(i);if(o.m==='rp')rcMoney(i,v=>go(i,v));return i};
const rcQty=it=>{const q=document.createElement('div');q.className='rq';q.append(rcLab('Jumlah',rcInp(it.q||1,e=>it.q=Math.max(1,Math.min(999,dig(e.value)||1)),{m:1,max:3})),rcLab('Harga satuan (Rp)',rcInp(mny(it.p),(e,v)=>it.p=v??dig(e.value),{m:'rp',max:12,ph:'110.000'})));return q};
const rcCol=(it,nm)=>{const M=rcm(),w=document.createDocumentFragment();
 if(!rcNf(nm)){const s=document.createElement('select');for(const c of['',...new Set([...M.fc,it.fc||''])].filter((c,i)=>!i||c)){const o=new Option(c||'Belum dipilih',c);if(c)o.dataset.u='';s.add(o)}s.value=it.fc||'';s.onchange=()=>{it.fc=s.value;rcEdit()};w.append(rcLab('Warna frame',s))}
 const f=document.createElement('fieldset'),g=document.createElement('legend');f.className='tc';g.textContent='Warna benang';f.append(g);
 for(const c of new Set([...M.tc,...(it.tc||[])])){if(!c)continue;const l=document.createElement('label'),k=document.createElement('input'),t=document.createElement('span');k.type='checkbox';k.checked=!!it.tc?.includes(c);t.textContent=c;t.dataset.u='';k.onchange=()=>{const S=new Set(it.tc||[]);k.checked?S.add(c):S.delete(c);it.tc=[...S];rcEdit()};l.append(k,t);f.append(l)}
 w.append(f,rcLab('Catatan',rcInp(it.d||'',e=>it.d=e.value,{ta:2,max:300,ph:'Teks yang dijahit, permintaan khusus'})));return w};
function rcRows(){const div=(c,...k)=>{const d=document.createElement('div');d.className=c;d.append(...k);return d},btn=(t,f,l)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(l)b.setAttribute('aria-label',l);return b},redo=()=>{rcRows();rcEdit()};
 const rm=(A,it)=>{const b=btn('Hapus',()=>{const i=A.indexOf(it);A.splice(i,1);redo();toast('Baris dihapus.','Urungkan',()=>{A.splice(i,0,it);redo()})});b.className='rm';return b};
 const pick=(o,A,nm,ex)=>{const it=A.find(q=>q.m===o.id),l=document.createElement('label'),c=document.createElement('input'),n=document.createElement('span'),p=document.createElement('b');l.className='c';c.type='checkbox';c.checked=!!it;n.textContent=o.n;n.dataset.u='';p.textContent=rp(o.p);p.dataset.u='';l.append(c,n,p);c.dataset.mi=o.id;
  c.onchange=()=>{if(c.checked)A.push(rcSt[R.id+o.id]||{m:o.id,n:nm,q:1,p:o.p,...(ex?{}:{d:''})});else{const i=A.findIndex(q=>q.m===o.id);rcSt[R.id+o.id]=A[i];A.splice(i,1)}redo();document.querySelector('[data-mi="'+CSS.escape(o.id)+'"]')?.focus({preventScroll:true})};
  const d=div('pk'+(it?' on':''),l);if(it){d.append(rcQty(it));if(!ex)d.append(rcCol(it,nm))}return d};
 const edit=(L,path)=>[...L.map((o,i)=>div('pe',rcInp(o.n,e=>rcmEd(m=>path(m)[i].n=e.value),{raw:1,max:50,al:'Nama pilihan'}),rcInp(mny(o.p),(e,v)=>rcmEd(m=>path(m)[i].p=v??dig(e.value)),{raw:1,m:'rp',max:12,al:'Harga (Rp)'}),btn('×',()=>{const old=clone(rcm());rcmEd(m=>path(m).splice(i,1));rcRows();toast('Pilihan dihapus.','Urungkan',()=>{PF.rcm=old;pref();rcRows()})},'Hapus '+o.n))),btn('Tambah pilihan',()=>{rcmEd(m=>path(m).push({id:uid(),n:'',p:0}));rcRows()})];
 const M=rcm();$('rm').replaceChildren(...M.g.map((g,k)=>{if(rcEM){const n=rcInp(g.n,e=>rcmEd(m=>m.g[k].n=e.value),{raw:1,max:40,al:'Nama kategori'});n.className='pgn';return div('pg',n,...edit(g.i,m=>m.g[k].i))}const t=document.createElement('b');t.textContent=g.n;t.dataset.u='';return div('pg',t,...g.i.map(o=>pick(o,R.items,g.n+' '+o.n)))}));
 $('rmx').replaceChildren(div('pg',...(rcEM?edit(M.x,m=>m.x):M.x.map(o=>pick(o,R.ex,o.n,1)))));$('rme').textContent=rcEM?'Selesai mengubah':'Ubah daftar harga & warna';$('rme').className=rcEM?'pri':'';$('rmh').hidden=!rcEM;
 if(rcEM)for(const[k,t]of[['fc','Pilihan warna frame'],['tc','Pilihan warna benang']]){const b=document.createElement('b');b.textContent=t;$('rmx').append(div('pg',b,...M[k].map((c,i)=>div('pe cl',rcInp(c,e=>rcmEd(m=>m[k][i]=e.value),{raw:1,max:30,al:'Nama warna'}),btn('×',()=>{const old=clone(rcm());rcmEd(m=>m[k].splice(i,1));rcRows();toast('Pilihan dihapus.','Urungkan',()=>{PF.rcm=old;pref();rcRows()})},'Hapus '+c))),btn('Tambah warna',()=>{rcmEd(m=>m[k].push(''));rcRows();$('rmx').querySelectorAll('.pg')[k==='fc'?1:2].querySelector('.pe:last-of-type input').focus()})))}
 /* yang tidak ada di daftar harga (ditulis sendiri, atau pilihannya sudah dihapus) */
 const I=new Set(M.g.flatMap(g=>g.i.map(o=>o.id))),Z=new Set(M.x.map(o=>o.id));
 $('ri').replaceChildren(...R.items.filter(i=>!I.has(i.m)).map(it=>div('rw',rcLab('Nama barang',rcInp(it.n,e=>it.n=e.value)),rcCol(it,it.n),rcQty(it),rm(R.items,it))));
 $('rx').replaceChildren(...R.ex.filter(i=>!Z.has(i.m)).map(it=>div('rw',rcLab('Nama extra',rcInp(it.n,e=>it.n=e.value,{ph:'mis. pita'})),rcQty(it),rm(R.ex,it))))}
$('rme').onclick=()=>{rcEM=!rcEM;rcRows()};$('rk').onchange=e=>{R.paper=PF.rcpaper=e.target.value;pref();rcEdit()};
/* titik ribuan muncul saat mengetik; angka di bawah seribu ditanyakan, karena biasanya kurang tiga nol */
function rcMoney(i,set){const f=i.oninput;i.oninput=()=>{const v=dig(i.value);f?.();const e=i.value.length-i.selectionEnd;i.value=mny(v);const p=Math.max(0,i.value.length-e);i.setSelectionRange(p,p)};i.onchange=()=>{const v=dig(i.value);if(v>0&&v<1000)toast('Maksudnya '+rp(v*1000)+'?','Ya, ubah',()=>{i.value=mny(v*1000);set(v*1000)})}}
const rcVia=()=>{const m=R.via==='m';$('rv').value=m?'m':'s';$('rbl').hidden=$('rbs').hidden=m};$('rv').onchange=e=>{R.via=e.target.value;rcVia();rcEdit()};
function rcLoad(r){R=r;r.note=rcNt(r.note);rcVia();$('ru').value=r.user;$('rn').value=r.no;$('ra').value=r.date;$('rk').value=r.paper||'pink';$('rp').value=mny(r.dp);$('rb').value=mny(r.adm);$('ro').value=r.note;$('rds').value=mny(r.dsc||0);$('rdt').value=r.dt==='pc'?'pc':'rp';rcRows();rcDraw()}
for(const[i,k]of[['ru','user'],['rn','no'],['ra','date'],['ro','note']])$(i).oninput=e=>{R[k]=e.target.value;rcEdit()};$('ro').onchange=()=>{PF.rcnote=R.note;pref()};
for(const[i,k,p]of[['rp','dp','rcdp'],['rb','adm','rcadm']]){const s=v=>{R[k]=v;PF[p]=v;pref();rcEdit()};$(i).oninput=()=>{R[k]=dig($(i).value);rcEdit()};rcMoney($(i),s);$(i).addEventListener('change',()=>{const v=dig($(i).value);if(v===0||v>=1000)s(v)})}
const rcDisc=()=>{let v=dig($('rds').value);R.dt=$('rdt').value;if(R.dt==='pc'&&v>100){v=100;toast('Diskon paling besar 100%.')}R.dsc=v;$('rds').value=mny(v);rcEdit()};$('rds').oninput=rcDisc;$('rdt').onchange=rcDisc;
$('ria').onclick=()=>{R.items.push({n:'',d:'',q:1,p:0});rcRows();rcEdit();$('ri').lastChild.querySelector('input').focus()};$('rxa').onclick=()=>{R.ex.push({n:'',q:1,p:0});rcRows();rcEdit();$('rx').lastChild.querySelector('input').focus()};
$('rnew').onclick=async()=>{rcEM=false;const s=await rcFlush().catch(()=>false);rcLoad(rcBlank());rcList();toast(s?'Nota tadi tersimpan. Nota baru dibuat.':'Nota baru dibuat.');$('ru').focus()};
function rcList(){const L=$('rlist'),A=rcs().sort((x,y)=>y.updated-x.updated);L.textContent='';if(!A.length)L.innerHTML='<p class="mute">Belum ada nota tersimpan.</p>';
 batch(L,A,p=>{const r=rcOf(p);if(!r)return;const d=document.createElement('div');d.className='rl'+(p.id===R?.id?' on':'');d.innerHTML='<p><b data-u></b><br><small><span>Sisa pelunasan</span> <span data-u></span></small></p><div class="ac"><button>Buka</button><button>Hapus</button></div>';d.querySelector('b').textContent=p.name;d.querySelector('small [data-u]').textContent=rp(rcSum(r).s);const[o,x]=d.querySelectorAll('button');o.setAttribute('aria-label','Buka '+p.name);x.setAttribute('aria-label','Hapus '+p.name);
  o.onclick=async()=>{await rcFlush().catch(()=>{});rcUp=p.updated;rcLoad(clone(r));rcList();$('panel').scrollTop=0};
  x.onclick=async()=>{if(!await ask('Nota ini akan dihapus.',p.name))return;if(p.id===R.id){clearTimeout(rcT);rcT=0}projects=projects.filter(q=>q.id!==p.id);del('pr',p.id);if(C.ready)priv().doc(p.id).delete().catch(()=>toast('Belum terhapus online.'));if(p.id===R.id)rcLoad(rcBlank());rcList();toast('"'+p.name+'" dihapus.','Urungkan',async()=>{await store(clone(p)).catch(()=>{});rcList()})};L.append(d)},'rl',16)}
function rcSync(){const on=tab==='nota';document.querySelector('main').classList.toggle('rc',on);if(!on)return;rcReady=rcReady||rcAsset();const c=R&&projects.find(p=>p.rc&&p.id===R.id);if(!R||!rcT&&!c&&!rcFull(R)&&R.no!==rcNo())rcLoad(rcBlank());else if(c&&!rcT&&c.updated>rcUp){rcUp=c.updated;rcLoad(clone(rcOf(c)))}else rcDraw();rcList()}
addEventListener('pagehide',()=>{if(rcT)rcFlush()});
/* cadangan */
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)});
$('bko').onclick=()=>busy($('bko'),async()=>{const pr=projects.map(({id,name,updated,data,thumb,tpl,rc,fd})=>({id,name,updated,data,thumb,...(fd?{fd}:{}),...(tpl?{tpl}:{}),...(rc?{rc}:{})}));const now={id:S.id,name:S.name,updated:Date.now(),data:ser(),thumb:thumb(pgDoc(0)),...(S.tpl?{tpl:1}:{}),...((projects.find(p=>p.id===S.id)||S).fd?{fd:(projects.find(p=>p.id===S.id)||S).fd}:{})};if(dirty||!pr.some(p=>p.id===S.id)){const i=pr.findIndex(p=>p.id===S.id);i<0?pr.push(now):pr[i]=now}
 const ph={};let miss=0;for(const v of[...pr.map(p=>['pr',p]),['kv',PF]])for(const k of srcs(...v))if(!ph[k]&&!(v[0]==='pr'&&allO(JSON.parse(v[1].data)).some(o=>o.src===k))){const b=await get('ph',k);b?ph[k]=await b64(b):miss++}
 for(const p of pr)for(const o of allO(JSON.parse(p.data)))if(o.t==='photo'&&o.src&&!isD(o)&&!ph[o.src]){let b=await get('ph',o.src);if(!b&&o.asset)b=await fetch('/_blob/'+o.asset).then(r=>r.ok?r.blob():null).catch(()=>null);b?ph[o.src]=await b64(b):miss++}
 await give(tr('Cadangan Enchantique')+' '+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify({app:'enchantique',v:1,projects:pr,icons:myIcons.map(strip),prefs:PF,wm:wmText,photos:ph})],{type:'application/json'}));if(miss)toast(miss+' foto tidak ada di perangkat ini, jadi tidak ikut dicadangkan.')});
$('bki').onclick=()=>$('bkf').click();
$('bkf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let j;try{j=JSON.parse(await f.text());if(j.app!=='enchantique'||!Array.isArray(j.projects))throw 0}catch{toast('File ini bukan cadangan dari web ini.');return}
 try{for(const k in j.photos||{}){const[h,d]=j.photos[k].split(','),b=atob(d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);await put('ph',k,new Blob([u],{type:h.slice(5).split(';')[0]}))}
 for(const p of j.projects){JSON.parse(p.data);const c=projects.find(q=>q.id===p.id);if(!c||c.updated<p.updated)await store(p)}for(const i of j.icons||[])if(!myIcons.some(q=>q.id===i.id))await keepIcon(i);
 const q=j.prefs||{};for(const g of q.bgs||[])if(!PF.bgs.some(v=>v.id===g.id))PF.bgs.push(g);for(const k of['cats','gcats','folds','dums'])for(const g of q[k]||[])if(!PF[k].some(v=>v.id===g.id))PF[k].push(g);PF.icat={...q.icat,...PF.icat};PF.glyphs=gfMerge(q.glyphs,PF.glyphs);for(const k of['fav','rec','hide','bhide'])PF[k]=[...new Set([...PF[k],...(q[k]||[])])];PF.names={...q.names,...PF.names};PF.rec=PF.rec.slice(0,12);pref();sync();toast(j.projects.length+' proyek dipulihkan.')}catch{toast('Sebagian cadangan gagal dipulihkan. Coba lagi.');sync()}};
$('pnew').onclick=()=>{const old=clone(S),was=dirty;{const n=blank();if(FD)n.fd=FD;load(n)}dirty=false;toast(was?'Proyek baru dibuat. Yang tadi belum disimpan.':'Proyek baru dibuat.',was?'Kembali':'',()=>{load(old);dirty=true;sync()})};
$('pdup').onclick=()=>{S.fd=(projects.find(p=>p.id===S.id)||S).fd;delete S.tpl;S.id=uid();S.name=(S.name+' '+tr('(salinan)')).slice(0,60);act();toast('Salinan dibuat. Klik Simpan untuk menyimpannya.')};

/* ---------- sync UI ---------- */
const setv=(i,v)=>{const e=$(i);if(document.activeElement!==e&&e.value!==String(v))e.value=v};const pr=(e,v)=>e.setAttribute('aria-pressed',!!v);
/* lihat semua huruf dan ubah bentuknya; yang diubah disimpan di PF.glyphs[font][huruf] */
const GORIG=Object.fromEntries(Object.entries(FONTS).map(([f,g])=>[f,{...g}]));let gfSig='{}';
function gfApply(){const sig=JSON.stringify(PF.glyphs||{});if(sig===gfSig)return;gfSig=sig;
 for(const f in GORIG){for(const k of Object.keys(FONTS[f]))delete FONTS[f][k];Object.assign(FONTS[f],GORIG[f],PF.glyphs?.[f]||{})}cache.clear();fk=null}
const gfMerge=(a,b)=>{const o={...a};for(const f in b||{})o[f]={...o[f],...b[f]};return o};
const GED={f:'1',c:'A',set:new Set(),hist:[],cols:24,y0:-12,rows:18,z:14,pan:false,down:null};
const glChars=f=>isNum(f)?[...'0123456789']:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?&\'-:+/♥'];
const glGet=(f,c)=>FONTS[f][c]||(isNum(f)?null:PUNC[c]||null);
const glSet=g=>new Set(g?g[1].split('/').flatMap((r,y)=>[...r].flatMap((v,x)=>v==='#'?[x+','+(y+g[0])]:[])):[]);
function glThumb(c,g,top,h){const R=g?g[1].split('/'):[],w=Math.max(8,...R.map(r=>r.length)),p=3;c.width=(w+2)*p;c.height=h*p;const x=c.getContext('2d');x.fillStyle='#9b3d48';
 const ox=Math.floor((w+2-Math.max(0,...R.map(r=>r.length)))/2);R.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='#')x.fillRect((i+ox)*p,(j+g[0]-top)*p,p-.5,p-.5)}))}
const glSpan=f=>{let a=-6,b=0;for(const c of glChars(f)){const g=glGet(f,c);if(g){a=Math.min(a,g[0]);b=Math.max(b,g[0]+g[1].split('/').length-1)}}return[a,b]};
function glList(){const f=GED.f,[a,b]=glSpan(f);$('glf').value=f;$('glg').replaceChildren(...glChars(f).map(c=>{const g=glGet(f,c),bt=document.createElement('button'),t=document.createElement('span');bt.type='button';bt.dataset.c=c;t.textContent=c;
  if(PF.glyphs?.[f]?.[c])bt.classList.add('ed');if(g){const cv=document.createElement('canvas');glThumb(cv,g,a,b-a+1);bt.append(cv)}else{const n=document.createElement('i');n.textContent='+';bt.append(n)}bt.append(t);bt.setAttribute('aria-label',c);return bt}))}
$('glf').innerHTML=['1','2','N','3','4','5','5A','5B','5C'].map(f=>`<option value="${f}">${FN[f]}</option>`).join('');
$('glb').onclick=()=>{const o=obj();GED.f=o?.t==='text'&&FONTS[o.font]?o.font:FONTS[ft]?ft:'1';glList();$('gl').showModal()};
$('glf').onchange=e=>{GED.f=e.target.value;glList()};$('glx').onclick=()=>$('gl').close();
$('glg').onclick=e=>{const b=e.target.closest('[data-c]');if(b)glOpen(b.dataset.c)};
function glOpen(c){GED.c=c;const f=GED.f,g=glGet(f,c),[a,b]=glSpan(f);GED.set=glSet(g);GED.hist=[];GED.pan=false;
 const w=g?Math.max(...g[1].split('/').map(r=>r.length)):8,pad=4;GED.cols=Math.max(w+pad*2,20);GED.y0=a-3;GED.rows=b-a+7;
 const dx=Math.floor((GED.cols-w)/2);GED.set=new Set([...GED.set].map(k=>{const[x,y]=k.split(',').map(Number);return(x+dx)+','+y}));
 $('geh').textContent=c+', '+tr(FN[f]);$('ger').disabled=!PF.glyphs?.[f]?.[c];$('ge').showModal();
 GED.z=Math.max(9,Math.min(24,Math.floor(Math.min($('gew').clientWidth/GED.cols,innerHeight*.55/GED.rows))));glDraw();$('gew').scrollLeft=($('gec').width-$('gew').clientWidth)/2}
function glDraw(){const c=$('gec'),z=GED.z,{cols,rows,y0}=GED;c.width=cols*z+1;c.height=rows*z+1;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
 g.fillStyle='#fbe3e6';g.fillRect(0,(0-y0)*z,c.width,z);
 g.fillStyle='#9b3d48';for(const k of GED.set){const[x,y]=k.split(',').map(Number);g.fillRect(x*z,(y-y0)*z,z,z)}
 g.fillStyle='#d8c4c4';for(let x=0;x<=cols;x++)g.fillRect(x*z,0,1,c.height);for(let y=0;y<=rows;y++)g.fillRect(0,y*z,c.width,1);
 $('gec').style.touchAction=GED.pan?'auto':'none';$('gep').setAttribute('aria-pressed',GED.pan);$('geu').disabled=!GED.hist.length;$('ges').disabled=!GED.set.size}
const glAt=e=>{const r=$('gec').getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*$('gec').width/r.width/GED.z),y=Math.floor((e.clientY-r.top)*$('gec').height/r.height/GED.z);return x<0||y<0||x>=GED.cols||y>=GED.rows?null:x+','+(y+GED.y0)};
const glPut=k=>{if(k)GED.down==='add'?GED.set.add(k):GED.set.delete(k)};
$('gec').onpointerdown=e=>{if(GED.pan)return;const k=glAt(e);if(!k)return;e.preventDefault();GED.hist.push(new Set(GED.set));GED.down=GED.set.has(k)?'del':'add';glPut(k);$('gec').setPointerCapture(e.pointerId);glDraw()};
$('gec').onpointermove=e=>{if(GED.down){glPut(glAt(e));glDraw()}};$('gec').onpointerup=$('gec').onpointercancel=()=>{GED.down=null};
$('geu').onclick=()=>{if(GED.hist.length){GED.set=GED.hist.pop();glDraw()}};
$('gek').onclick=()=>{GED.hist.push(new Set(GED.set));GED.set.clear();glDraw()};
$('gem').onclick=e=>{const d=e.target.closest('[data-mv]')?.dataset.mv;if(!d)return;const[dx,dy]=d.split(',').map(Number),N=[...GED.set].map(k=>{const[x,y]=k.split(',').map(Number);return[x+dx,y+dy]});
 if(N.some(([x,y])=>x<0||x>=GED.cols||y<GED.y0||y>=GED.y0+GED.rows))return;GED.hist.push(new Set(GED.set));GED.set=new Set(N.map(p=>p.join()));glDraw()};
$('gzm').onclick=()=>{GED.z=Math.max(8,GED.z-3);glDraw()};$('gzp').onclick=()=>{GED.z=Math.min(36,GED.z+3);glDraw()};$('gep').onclick=()=>{GED.pan=!GED.pan;glDraw()};
function glDone(msg){pref();$('ge').close();sync();glList();toast(msg)}
$('ges').onclick=()=>{if(!GED.set.size)return;const P=[...GED.set].map(k=>k.split(',').map(Number)),x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),t=Math.min(...P.map(p=>p[1])),b=Math.max(...P.map(p=>p[1]));
 const R=[];for(let y=t;y<=b;y++){let s='';for(let x=x0;x<=x1;x++)s+=GED.set.has(x+','+y)?'#':'.';R.push(s)}
 const G=clone(PF.glyphs||{});(G[GED.f]||={})[GED.c]=[t,R.join('/')];PF.glyphs=G;glDone('Huruf disimpan.')};
$('ger').onclick=()=>{const G=clone(PF.glyphs||{});delete G[GED.f]?.[GED.c];if(G[GED.f]&&!Object.keys(G[GED.f]).length)delete G[GED.f];PF.glyphs=G;glDone('Huruf kembali seperti asli.')};
$('gex').onclick=()=>$('ge').close();
function sync(){gfApply();draw();const o=obj(),D=dim(),tx=o?.t==='text'?o:null;
 document.querySelectorAll('[data-t]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.t===tab)});
 document.querySelectorAll('[data-p]').forEach(p=>p.hidden=!p.dataset.p.split(' ').includes(tab));
 setv('pname',S.name);pgSync();$('tbn').hidden=!S.tpl;$('tbt').textContent=S.tpl?S.name:'';if(!saving)$('sv').textContent=dirty?'Belum disimpan':'';
 $('undo').disabled=!hist.length;$('redo').disabled=!fut.length;
 document.querySelectorAll('[data-k]').forEach(b=>pr(b,b.dataset.k===tool));document.querySelectorAll('[data-v]').forEach(b=>pr(b,b.dataset.v===S.view));pr($('gt'),S.grid);
 $('curb').innerHTML=`<span class="sw" style="background:${HEX[cur]}"></span>${esc(lb(cur))}`;
 $('on').textContent=o?(o.t==='text'?'Teks':o.t==='photo'?'Foto':o.name):tool==='move'?'Klik objek untuk memilih':'Mode '+TOOLS.find(t=>t[0]===tool)[1].toLowerCase();document.querySelectorAll('[data-o]').forEach(b=>b.disabled=!o&&!(SB&&!['up','dn','rot','fh','fv'].includes(b.dataset.o)));if(SB&&!o){const n=Object.keys(SB.m).length,m=SB.ids.length;$('on').textContent=(m&&n?m+' objek dan '+n+' kotak':m?m+' objek':n+' kotak')+' terpilih. Seret untuk pindah, penghapus untuk hapus'}else if(!o&&tool==='sel')$('on').textContent='Seret area, atau klik objek';$('sall').hidden=tool!=='sel';$('rotf').hidden=!o||o.t==='photo';$('flp').hidden=o?.t!=='icon';setv('rot',o?.rot||0);
 setv('size',S.size);if(cellK!==(scr()?S.size+S.land:''))cellOpt();setv('cell',S.cell||2.5);$('land').disabled=$('port').disabled=dim().w===dim().h;$('cuw').hidden=S.size!=='CU';unsync();$('szn').hidden=!scr();bgsync();pr($('land'),S.land);pr($('port'),!S.land);
 const p=curPhoto();$('phb').textContent=p?.src?'Ganti foto':'Unggah foto';$('pha').hidden=!p;$('phb').className=p?'':'pri';plist2(p);dumsync(p);$('pht').hidden=$('phk').hidden=!!(p&&pola(p));$('phk2').hidden=!(p&&pola(p));if(p)frsync(p);$('pho').hidden=!p;filters(p);if(p){document.querySelectorAll('[data-fit]').forEach(b=>pr(b,b.dataset.fit===p.fit));setv('phw',frMm(p.w));setv('phh',frMm(p.h));setv('phx',p.fx);setv('phy',p.fy)}
 $('dgw').hidden=!(tx&&isDig(tx));if(tx&&isDig(tx))$('dgz').value=tx.z||1;$('ttl').textContent=tx?'Ubah teks terpilih':'Ketik untuk menambah teks';if(tx||document.activeElement!==$('txt'))setv('txt',tx?tx.text:'');const F=tx?tx.font:ft;document.querySelectorAll('[data-f]').forEach(b=>pr(b,b.dataset.f===F));fprev(tx);$('numf').hidden=isNum(F);setv('num',tx?tx.num:fo.num);setv('sp',tx?tx.sp:fo.sp);setv('lh',tx?tx.lh:fo.lh);
 let w='';if(tx){const v=cells(tx);if(v.miss.length)w='Font ini tidak punya: '+v.miss.join(' ')+'. ';const tw=Math.ceil(v.x1-v.x0+1);if(tw>D.c)w+=`Teks selebar ${tw} kotak, kanvas hanya ${D.c}. Pindahkan sebagian ke baris baru atau ganti ukuran kanvas.`}$('tw').hidden=!w;$('tw').textContent=w;
 const cn=counts(),n=cn.reduce((a,b)=>a+b[1],0),out=composite().out;
 $('st').innerHTML=`<span>${szN()}, ${scr()?pxT():cm(D.w,D.h)}</span><span>${D.c} × ${D.r} kotak</span><span>${num(CZ())} mm</span><span>${n} jahitan, ${cn.length} warna</span>`+(out?`<b>${out} jahitan keluar kanvas</b>`:'');
 if(tab==='benang'){const st=PF.fav.includes(cur);$('curd').innerHTML=`<span class="sw" style="background:${HEX[cur]}"></span><div>${esc(lb(cur))}<br><small>${esc(isR(cur)?'Warna dari kartu Rose':NAME[cur])}</small></div><button id="fav" class="ic" aria-pressed="${st}" aria-label="${st?'Hapus dari favorit':'Jadikan favorit'}" title="${st?'Hapus dari favorit':'Jadikan favorit'}">${svg('M10 2.500l2.300 4.800 5.200.7-3.800 3.600.9 5.200L10 14.300 5.400 16.800l.9-5.200L2.500 8l5.200-.7z')}</button>`;
  reco();{const L=near(cur),far=L[0][1]>5;$('nr').innerHTML=`<p class="mute">${isR(cur)?'Warna DMC yang mirip:':'Warna Rose yang mirip:'}</p>`+L.map(([c])=>`<button data-nc="${esc(c)}" title="Pakai warna ini"><span class="sw" style="background:${HEX[c]}"></span><span data-u>${esc(lb(c))}</span></button>`).join('')+(far?'<p class="mute">Ini yang paling dekat, tapi bedanya masih terlihat.</p>':'');document.querySelectorAll('[data-br]').forEach(b=>pr(b,(b.dataset.br==='rose')===rose()));const oth=cn.filter(([c])=>isR(c)!==rose()).length;$('cva').hidden=!oth;$('cva').textContent=rose()?'Ubah semua warna desain ke Rose':'Ubah semua warna desain ke DMC'}
  $('favs').innerHTML='<h3>Favorit</h3>'+(mine(PF.fav).length?'<div>'+mine(PF.fav).map(c=>dbtn(c)).join('')+'</div>':'<p class="mute">Pilih warna, lalu klik bintang di atas.</p>');$('recs').innerHTML=mine(PF.rec).length?'<h3>Baru dipakai</h3><div>'+mine(PF.rec).map(c=>dbtn(c)).join('')+'</div>':'';$('q').style.marginTop='16px';
  $('slots').innerHTML=o?.pal?`<p class="mute">Mengubah warna ${o.t==='text'?'teks':'ikon'} terpilih${o.pal.length>1?'. Pilih warna yang mau diganti:':'.'}</p>`+(o.pal.length>1?'<div class="row">'+o.pal.map((c,i)=>`<button data-s="${i}" aria-pressed="${i===Math.min(slot,o.pal.length-1)}"><span class="sw" style="background:${HEX[c]};vertical-align:middle"></span> ${esc(num0(c))}</button>`).join('')+'</div>':''):'<p class="mute">Warna aktif untuk mewarnai kotak dan teks baru:</p>';
  $('used').innerHTML=cn.length?'<h3>Dipakai di desain ini</h3>'+cn.map(([c,k])=>`<div style="display:flex;align-items:center;margin-bottom:6px;gap:10px"><span style="flex:0 0 54px;display:grid">${dbtn(c)}</span><span style="flex:1">${esc(lb(c))}<br><small>${esc(info(c))}</small><br><small>${k} jahitan</small></span></div>`).join(''):'';dmcList()}
 lib();if(tab==='proyek'){$('pw').textContent=C.ready||Y.s?'Tersimpan online di akunmu, bisa dibuka dari perangkat lain.':'Tersimpan di browser ini saja.';account();list()}if(tab==='template')tlist();rcSync()}

/* ---------- pointer ---------- */
const cv=$('cv');let op=null;const pts=new Map();
const mm=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-RU)/K,(e.clientY-r.top-RU)/K]};
const cell=e=>{const D=dim(),[x,y]=mm(e),a=Math.floor((x-D.ox)/CZ()),b=Math.floor((y-D.oy)/CZ());return a<0||b<0||a>=D.c||b>=D.r?null:[a,b]};
function hit(e){const D=dim(),[mx,my]=mm(e),x=Math.floor((mx-D.ox)/CZ()),y=Math.floor((my-D.oy)/CZ()),st=S.objs.filter(o=>o.t!=='photo').reverse();
 const near=st.find(o=>{if(!lay(o))return false;const[u,v]=inObj(o,mx,my),z=zz(o)/2;return cells(o).c.some(([a,b])=>Math.abs(a+z-u)<z+1&&Math.abs(b+z-v)<z+1)})||st.find(o=>!lay(o)&&cells(o).c.some(([a,b])=>Math.abs(a+o.x-x)<2&&Math.abs(b+o.y-y)<2));if(near)return near;
 const inb=o=>{const[a,b,w,h]=box(o);if(!w||!h)return false;return mx>=a&&my>=b&&mx<=a+w&&my<=b+h};return S.objs.filter(o=>o.t==='photo').reverse().find(inb)||st.find(inb)}
function erase(x,y){const k=x+','+y;if(S.paint[k]){delete S.paint[k];return}for(const o of [...S.objs].reverse()){if(o.t==='photo'||lay(o))continue;const q=cells(o).c.find(([a,b])=>a+o.x===x&&b+o.y===y);if(q){o.cut[q[3]??q[0]+','+q[1]]=1;return}}}
function stroke(a,b,f){const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let i=0;i<=n;i++)f(Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n))}
function fill(x,y){const D=dim(),m=composite(),at=i=>m.cov.get(i)??m.get(i),s=at(y*D.c+x);if(s===cur)return;const q=[y*D.c+x],seen=new Set(q);while(q.length){const i=q.pop(),a=i%D.c,b=i/D.c|0;S.paint[a+','+b]=cur;for(const[u,v]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){const j=v*D.c+u;if(u<0||v<0||u>=D.c||v>=D.r||seen.has(j)||at(j)!==s)continue;seen.add(j);q.push(j)}}}
cv.onpointerdown=e=>{if(e.button)return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);cv.focus({preventScroll:true});
 if(pts.size===2){SR=null;if(op&&op.k!=='pan'){S=JSON.parse(last);SB=null}const[a,b]=[...pts.values()];op={k:'pinch',d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:zoom,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return}
 const c=cell(e);
 {const o=obj(),q=grab(e);if(q){if(q.n)op={k:'turn',o,a:q.n.a};else{const P=corners(o);op={k:'size',o,i:q.i,P:P[q.i],A:P[(q.i+2)%4],m:mm(e),z:zz(o),b:{x:o.x,y:o.y}}}draw();return}}
 if(tool==='move'){const o=hit(e);if(o){if(sel!==o.id){sel=o.id;slot=0;if(o.pal)cur=o.pal[0];const t=o.t==='text'?'teks':o.t==='photo'?'foto':null;if(t&&tab!=='benang')tab=t;$('txt').blur();sync()}op={k:'drag',o,m:mm(e),x:o.x,y:o.y}}else{if(sel){sel=null;sync()}op={k:'pan',x:e.clientX,y:e.clientY,l:$('sc').scrollLeft,t:$('sc').scrollTop}}return}
 if(tool==='sel'){const[mx,my]=mm(e),D=dim(),q=[Math.floor((mx-D.ox)/CZ()),Math.floor((my-D.oy)/CZ())],h=hit(e)?.id;if(mx<0||my<0||mx>D.w||my>D.h){SB=null;sync();return}if(SB&&!e.shiftKey&&q[0]>=SB.x0&&q[0]<=SB.x1&&q[1]>=SB.y0&&q[1]<=SB.y1)op={k:'smove',c:q,L:lift(),h};else{const add=e.shiftKey?SB:null;SB=null;SR=[...q,...q];op={k:'sbox',c:q,h,add};draw()}return}
 const fr=()=>{const f=freeAt(...mm(e));if(!f||(c&&S.paint[c]))return null;return f};
 if(tool==='pick'){const f=fr();if(f){cur=f[0].pal[f[1][2]];used(cur);tool='pen';sel=null;sync();return}}
 if(tool==='erase'){const f=fr();if(f){f[0].cut[f[1][3]]=1;op={k:'cut',o:f[0]};draw();return}}
 if(!c)return;if(tool==='pick'){const v=composite().get(c[1]*dim().c+c[0]);if(v){cur=v;used(v);tool='pen';sel=null;sync()}return}
 if(tool==='fill'){fill(...c);act();return}
 op={k:tool,c};tool==='pen'?S.paint[c]=cur:erase(...c);draw()};
cv.onpointermove=e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(!op)return;
 if(op.k==='pinch'){if(pts.size<2)return;const[a,b]=[...pts.values()],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],s=$('sc');s.scrollLeft-=m[0]-op.m[0];s.scrollTop-=m[1]-op.m[1];op.m=m;setZoom(op.z*Math.hypot(a[0]-b[0],a[1]-b[1])/op.d);return}
 if(op.k==='pan'){$('sc').scrollLeft=op.l-e.clientX+op.x;$('sc').scrollTop=op.t-e.clientY+op.y;return}
 if(op.k==='smove'||op.k==='sbox'){const D=dim(),[x,y]=mm(e),q=[Math.floor((x-D.ox)/CZ()),Math.floor((y-D.oy)/CZ())];if(op.k==='smove'){if(q[0]!==op.c[0]||q[1]!==op.c[1])op.mv=1;shift(op.L,q[0]-op.c[0],q[1]-op.c[1])}else SR=[op.c[0],op.c[1],Math.max(0,Math.min(D.c-1,q[0])),Math.max(0,Math.min(D.r-1,q[1]))];draw();return}
 if(op.k==='cut'){const q=freeCell(op.o,...mm(e));if(q){op.o.cut[q[3]]=1;draw()}return}
 if(op.k==='turn'){const n=knob(op.o,op.a),r=cv.getBoundingClientRect();let v=Math.atan2(e.clientX-r.left-n.cx,n.cy-(e.clientY-r.top))*180/Math.PI-op.a;const s=Math.round(v/90)*90;if(Math.abs(v-s)<4)v=s;if(e.shiftKey)v=Math.round(v/15)*15;setRot(op.o,v);setv('rot',op.o.rot||0);draw();return}
 /* sudut seberangnya diam; ukurannya melompat per kelipatan supaya tetap pas di kotak */
 if(op.k==='size'){const{o,P,A,b,i}=op,m=mm(e),dx=P[0]-A[0],dy=P[1]-A[1],f=((P[0]+m[0]-op.m[0]-A[0])*dx+(P[1]+m[1]-op.m[1]-A[1])*dy)/(dx*dx+dy*dy||1);o.x=b.x;o.y=b.y;if(op.z>1)o.z=op.z;else delete o.z;const n=Math.max(1,Math.min(maxZ(o),Math.round(op.z*f)));setZ(o,n);const q=corners(o)[(i+2)%4],r=isFree(o)?v=>v:Math.round;o.x=r(o.x+(A[0]-q[0])/CZ());o.y=r(o.y+(A[1]-q[1])/CZ());draw();return}
 if(op.k==='drag'){const m=mm(e),o=op.o,D=dim();let x=op.x+(m[0]-op.m[0])/(o.t==='photo'?1:CZ()),y=op.y+(m[1]-op.m[1])/(o.t==='photo'?1:CZ());
  if(o.t==='photo'){o.x=Math.max(5-o.w,Math.min(D.w-5,Math.round(x*2)/2));o.y=Math.max(5-o.h,Math.min(D.h-5,Math.round(y*2)/2))}else{const b=cells(o);const q=isFree(o)?v=>Math.round(v*10)/10:Math.round;o.x=Math.max(-b.x1,Math.min(D.c-1-b.x0,q(x)));o.y=Math.max(-b.y1,Math.min(D.r-1-b.y0,q(y)))}draw();return}
 const c=cell(e);if(!c||(c[0]===op.c[0]&&c[1]===op.c[1]))return;stroke(op.c,c,(x,y)=>op.k==='pen'?S.paint[x+','+y]=cur:erase(x,y));op.c=c;draw()};
cv.addEventListener('mousemove',e=>{if(op)return;const q=grab(e),on=q?.n,sz=q&&!q.n?(()=>{const P=corners(obj()),a=P[q.i],b=P[(q.i+2)%4];return(a[0]-b[0])*(a[1]-b[1])>0?'nwse-resize':'nesw-resize'})():'';cv.style.cursor=on?'grab':sz||(tool==='sel'?(()=>{const c=cell(e);return SB&&c&&c[0]>=SB.x0&&c[0]<=SB.x1&&c[1]>=SB.y0&&c[1]<=SB.y1?'move':'crosshair'})():'');cv.title=on?tr('Tarik untuk memutar'):sz?tr('Tarik untuk mengubah ukuran'):''});
const up=e=>{pts.delete(e.pointerId);if(!op)return;const k=op.k;if(k==='pinch'){if(!pts.size)op=null;sync();return}if(k==='sbox'||(k==='smove'&&!op.mv)){const[a,b,c,d]=SR||[...op.c,...op.c],A=op.add,h=op.h;op=null;SR=null;let K,I=[];if(a===c&&b===d){K=S.paint[a+','+b]?island([a,b]):[];if(!K.length&&h)I=[h]}else{const D=dim(),z=CZ(),x0=D.ox+Math.min(a,c)*z,y0=D.oy+Math.min(b,d)*z,x1=D.ox+(Math.max(a,c)+1)*z,y1=D.oy+(Math.max(b,d)+1)*z;
  K=Object.keys(S.paint).filter(q=>{const[x,y]=XY(q);return x>=Math.min(a,c)&&x<=Math.max(a,c)&&y>=Math.min(b,d)&&y<=Math.max(b,d)});
  /* objek ikut terpilih kalau minimal separuhnya masuk area */
  I=S.objs.filter(o=>{const[x,y,w,h]=box(o);return Math.max(0,Math.min(x1,x+w)-Math.max(x0,x))*Math.max(0,Math.min(y1,y+h)-Math.max(y0,y))>=w*h*.5}).map(o=>o.id);if(!K.length&&!I.length&&!A)toast('Tidak ada apa-apa di area itu.')}
 if(A){const T=I.length===1&&A.ids.includes(I[0])&&!K.length;K=[...new Set([...K,...Object.keys(A.m)])];I=T?A.ids.filter(i=>i!==I[0]):[...new Set([...A.ids,...I])]}setSB(K,I);sync();return}op=null;if(k!=='pan')act()};cv.onpointerup=cv.onpointercancel=up;
$('sc').addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.004))}},{passive:false});
addEventListener('keydown',e=>{const t=e.target;if(t.closest?.('input,textarea,select,dialog')||tab==='nota')return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(m&&k==='z'){e.preventDefault();e.shiftKey?go(fut,hist):go(hist,fut)}else if(m&&k==='y'){e.preventDefault();go(fut,hist)}else if(m&&k==='s'){e.preventDefault();save()}
 else if(k==='pageup'||k==='pagedown'){if(pgN()>1){e.preventDefault();pgGo((S.pi||0)+(k==='pageup'?-1:1))}}
 else if(m&&k==='a'){e.preventDefault();selAll()}
 else if((k==='delete'||k==='backspace')&&(sel||SB)){e.preventDefault();remove()}else if(k==='escape'){sel=null;SB=null;tool='move';sync()}
 else if(k.startsWith('arrow')&&SB&&!sel&&t===cv){e.preventDefault();const s=e.shiftKey?5:1;shift(lift(),k==='arrowleft'?-s:k==='arrowright'?s:0,k==='arrowup'?-s:k==='arrowdown'?s:0);act()}
 else if(k.startsWith('arrow')&&obj()&&t===cv){e.preventDefault();const o=obj(),s=e.shiftKey?5:1;o.x+=k==='arrowleft'?-s:k==='arrowright'?s:0;o.y+=k==='arrowup'?-s:k==='arrowdown'?s:0;act()}});
const ro=new ResizeObserver(draw);ro.observe($('sc'));document.fonts?.ready.then(draw);

/* ---------- unduh ---------- */
const need={};const js=f=>need[f]||(need[f]=new Promise((r,j)=>{const s=document.createElement('script');s.src=f;s.onload=r;s.onerror=()=>{need[f]=null;j(Error(f))};document.head.append(s)}));
let pop;const popFont=()=>pop||(pop=js('pdffont.js').then(()=>Promise.all([['400','r'],['600','b']].map(async([w,k])=>{const b=atob(XSF[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const f=new FontFace('PopPdf',u,{weight:w});await f.load();document.fonts.add(f)}))).catch(e=>{pop=null;throw e}));
const say=m=>{if(!$('dd').open){if(m)toast(m);return}$('dm').hidden=!m;$('dm').textContent=m};
async function give(name,blob){
 if(window.claude?.use){C.dl=C.dl||await window.claude.use('downloads').catch(()=>null);if(!C.dl){say('Unduhan tidak tersedia di tampilan ini.');return false}try{await C.dl.save({filename:name,data:blob});say('');return true}catch(e){say(e?.code==='declined'?'Unduhan dibatalkan.':'File belum bisa diunduh. Coba lagi sebentar.');return false}}
 if(IOS&&APP()){const f=new File([blob],name,{type:blob.type}),sh=()=>navigator.share({files:[f]});if(navigator.canShare?.({files:[f]}))try{await sh();return true}catch(e){if(e.name==='AbortError')return true;const n=Date.now();PEND=[...PEND.filter(p=>n-p.t<6e4),{t:n,f}];toast('File sudah siap.','Simpan file',()=>{const files=PEND.map(p=>p.f);PEND=[];navigator.share({files}).catch(()=>{})});return true}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);return true}
const busy=async(b,f)=>{b.disabled=true;try{await f()}catch(e){console.error(e);say('File gagal dibuat. Periksa internet lalu coba lagi.')}b.disabled=false};

/* Satu gambar halaman untuk preview, PNG, dan PDF, jadi hasilnya selalu sama. Satuan mm. */
const PAPER={a4:['A4',210,297],a3:['A3',297,420],a3p:['A3+',325,485],letter:['US Letter',215.9,279.4]};
const OPT={view:'k',photo:'1',grid:true,holes:true,list:true,wm:false,bg:false,paper:'a4',fit:'0'};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const FP=()=>Math.max(85,Math.min(105,PF.fitp||97)),rulN=L=>{const side=L.X>L.Y&&L.Y<12;return(side?L.X:L.Y)<17?50:100};
/* why: '' = bisa, selain itu alasan kenapa tidak bisa */
function fitF(o){if(scr())return{f:1};const f=100/FP(),D=dim(),la=MODE==='latar';if(MODE==='foto')return{f:1};if(!la&&o.paper==='fit')return{f:1,why:'Pilih ukuran kertas yang dipakai mencetak, misalnya A4.'};
 let W,H,cut;if(la){[W,H]=BPAP[BSZ];if(D.w>D.h)[W,H]=[H,W];cut=BCUT&&bfit(BSZ)}else{const L=layout(o);W=L.W;H=L.H;cut=1}if(cut&&(D.w*f>W||D.h*f>H))return{f:1,why:'Pola ini terlalu besar untuk dibesarkan di kertas ini. Pilih kertas yang lebih besar.'};return{f:o.fit==='1'?f:1}}
const grow=(A,f,W,H)=>{if(f===1)return A;const X=x=>W/2+(x-W/2)*f,Y=y=>H/2+(y-H/2)*f,O=o=>o&&{...o,...(o.lw?{lw:o.lw*f}:{}),...(o.dash?{dash:o.dash.map(v=>v*f)}:{}),...(o.sz?{sz:o.sz*f}:{})};return{rect:(x,y,w,h,o)=>A.rect(X(x),Y(y),w*f,h*f,O(o)),line:(a,b,c,d,o)=>A.line(X(a),Y(b),X(c),Y(d),O(o)),circ:(x,y,r,o)=>A.circ(X(x),Y(y),r*f,O(o)),text:(t,x,y,o)=>A.text(t,X(x),Y(y),O(o)),quad:(p,o)=>A.quad(p.map(([x,y])=>[X(x),Y(y)]),O(o)),img:(c,x,y,w,h,k)=>A.img(c,X(x),Y(y),w*f,h*f,k),clip:(x,y,w,h)=>A.clip(X(x),Y(y),w*f,h*f),end:()=>A.end()}};
function onCanvas(g,k){const st=(o,f,s)=>{if(o.f){g.fillStyle=o.f;f()}if(o.s){g.strokeStyle=o.s;g.lineWidth=o.lw*k;g.setLineDash((o.dash||[]).map(v=>v*k));s();g.setLineDash([])}};return{
 rect:(x,y,w,h,o)=>st(o,()=>g.fillRect(x*k,y*k,w*k,h*k),()=>g.strokeRect(x*k,y*k,w*k,h*k)),
 line:(a,b,c,d,o)=>st(o,0,()=>{g.beginPath();g.moveTo(a*k,b*k);g.lineTo(c*k,d*k);g.stroke()}),
 circ:(x,y,r,o)=>{g.beginPath();g.arc(x*k,y*k,r*k,0,7);st(o,()=>g.fill(),()=>g.stroke())},
 text:(t,x,y,o)=>{g.save();g.globalAlpha=o.op||1;g.fillStyle=o.c;g.font=(o.b?600:400)+' '+o.sz*.35278*k+'px PopPdf,sans-serif';g.textAlign=o.al||'left';g.textBaseline='alphabetic';g.translate(x*k,y*k);if(o.rot)g.rotate(-o.rot*Math.PI/180);g.fillText(t,0,0);g.restore()},
 quad:(p,o)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*k,y*k):g.moveTo(x*k,y*k));g.closePath();st(o,()=>g.fill(),()=>g.stroke())},
 img:(c,x,y,w,h)=>g.drawImage(c,x*k,y*k,w*k,h*k),
 clip:(x,y,w,h)=>{g.save();g.beginPath();g.rect(x*k,y*k,w*k,h*k);g.clip()},end:()=>g.restore()}}
function onPdf(d){const pen=o=>{if(o.f)d.setFillColor(...rgb(o.f));if(o.s){d.setDrawColor(...rgb(o.s));d.setLineWidth(o.lw);d.setLineDashPattern(o.dash||[],0)}return o.f&&o.s?'FD':o.f?'F':'S'},urls=new Map();return{
 rect:(x,y,w,h,o)=>d.rect(x,y,w,h,pen(o)),line:(a,b,c,e,o)=>{pen(o);d.line(a,b,c,e)},circ:(x,y,r,o)=>d.circle(x,y,r,pen(o)),
 text:(t,x,y,o)=>{d.saveGraphicsState();if(o.op)d.setGState(new d.GState({opacity:o.op}));d.setTextColor(...rgb(o.c));d.setFont('Poppins',o.b?'bold':'normal');d.setFontSize(o.sz);d.text(t,x,y,{align:o.al||'left',angle:o.rot||0});d.restoreGraphicsState()},
 quad:(p,o)=>d.lines(p.slice(1).map(([x,y],i)=>[x-p[i][0],y-p[i][1]]),p[0][0],p[0][1],[1,1],pen(o),true),
 img:(c,x,y,w,h,key)=>{let u=urls.get(key);if(!u)urls.set(key,u=c.toDataURL(key[0]==='f'?'image/jpeg':'image/png',isP()?.92:.97));d.addImage(u,key[0]==='f'?'JPEG':'PNG',x,y,w,h,key,'FAST')},
 clip:(x,y,w,h)=>{d.saveGraphicsState();d.rect(x,y,w,h,null);d.clip();d.discardPath()},end:()=>d.restoreGraphicsState()}}
function layout(o){const D=dim(),p=PAPER[o.paper];let W=D.w,H=D.h;if(p&&!(p[1]===Math.min(D.w,D.h)&&p[2]===Math.max(D.w,D.h))){[W,H]=[p[1],p[2]];if(D.w>D.h)[W,H]=[H,W]}
 return{D,W,H,cut:W!==D.w||H!==D.h,X:(W-D.w)/2,Y:(H-D.h)/2,name:p?p[0]:'seukuran kanvas'}}
function scissors(A,P){const c='#7c2a38',[a,b]=[P(-4,1.1),P(-4,-1.1)];for(const q of[a,b])A.circ(...q,.85,{s:c,lw:.35});A.line(...P(-3.3,.7),...P(1.4,-.8),{s:c,lw:.35});A.line(...P(-3.3,-.7),...P(1.4,.8),{s:c,lw:.35})}
const ck=(W,H)=>Math.min(EK(),Math.sqrt(16.4e6/(W*H)));
const kq=()=>HQ?Math.min(EK(),Math.sqrt(16.4e6/(dim().w*dim().h))):Math.min(EK(),7);
function pagePattern(A,o,L){const{D,W,H,X,Y}=L,gx=X+D.ox,gy=Y+D.oy,CM=composite(),anyFree=CM.layers.some(l=>l.o),m=[...CM].sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:a[0]-b[0]);
 A.clip(X,Y,D.w,D.h);
 if(bgOn(o)){const key='fbg'+[S.bg||'paper',JSON.stringify(S.bgd||''),S.bd,S.bz,S.bm,D.w,D.h,kq(),HQ,!!bgI[bgFile(bgOf())]?.im].join();let c=L.crops.get(key);if(!c){const k=kq();c=document.createElement('canvas');c.width=Math.round(D.w*k);c.height=Math.round(D.h*k);paintBg(c.getContext('2d'),k,D.w,D.h);L.crops.set(key,c)}A.img(c,X,Y,D.w,D.h,key)}
 for(const q of S.objs)if(q.t==='photo'){const im=phIm(q.src);if(o.photo==='1'&&im){const k=kq(),key=(pola(q)?'P':'f')+q.id+[k,HQ,q.w,q.h,q.fx,q.fy,q.src,q.flt||'',q.fs??1,q.sn??'',q.cr,q.fr||'',q.fc||'',q.fb??1,!!bgI[pola(q)?.f]?.im].join(),z=pola(q)?4:0;let c=L.crops.get(key);if(!c){c=document.createElement('canvas');c.width=Math.round((q.w+2*z)*k);c.height=Math.round((q.h+2*z)*k);putPhoto(c.getContext('2d'),q,im,z*k,z*k,q.w*k,q.h*k);L.crops.set(key,c)}A.img(c,X+q.x-z,Y+q.y-z,q.w+2*z,q.h+2*z,key)}else A.rect(X+q.x,Y+q.y,q.w,q.h,{s:'#222222',lw:.3})}
 const grid=()=>{if(o.grid)for(const s of[0,1,2])for(let v=0;v<2;v++)for(let i=0;i<=(v?D.r:D.c);i++){if((i%10===0?2:i%5===0?1:0)!==s)continue;const q={s:gridP(o)[s],lw:[.08,.15,.25][s]};v?A.line(gx,gy+i*CZ(),gx+D.c*CZ(),gy+i*CZ(),q):A.line(gx+i*CZ(),gy,gx+i*CZ(),gy+D.r*CZ(),q)}};
 const cellX=(i,c)=>{const v=vary(i%D.c,i/D.c|0),s=stitch(HEX[c],50,v),z=s.width/50*CZ(),e=(z-CZ())/2;A.img(s,gx+i%D.c*CZ()-e,gy+(i/D.c|0)*CZ()-e,z,z,'s'+c+'_'+v)},pg=new Map(),pt=(q,u,v)=>{let c=pg.get(q);if(!c)pg.set(q,c=cells(q));const[x,y]=isFree(q)?spin(q,u,v,c):[u,v];return[gx+(q.x+x)*CZ(),gy+(q.y+y)*CZ()]};
 const edge=(v,n,a,b)=>{const s=n%10===0?2:n%5===0?1:0,q={s:gridP(o)[s],lw:[.08,.15,.25][s]};v?A.line(gx+a*CZ(),gy+n*CZ(),gx+b*CZ(),gy+n*CZ(),q):A.line(gx+n*CZ(),gy+a*CZ(),gx+n*CZ(),gy+b*CZ(),q)};
 if(anyFree){grid();for(const l of CM.layers){if(l.dg){const G=digGeo(l.o),X=p=>gx+p[0]*CZ(),Y=p=>gy+p[1]*CZ();if(o.view==='x')for(const s of G.L){if(s.d)A.circ(X(s.p[0]),Y(s.p[0]),CZ()*.22,{f:HEX[s.c]});else{const[a,b]=s.p;A.line(X(a)+(X(b)-X(a))*.07,Y(a)+(Y(b)-Y(a))*.07,X(b)-(X(b)-X(a))*.07,Y(b)-(Y(b)-Y(a))*.07,{s:HEX[s.c],lw:CZ()*.28})}}
   else for(const p of G.H)A.circ(X(p),Y(p),.52,{f:'#141414',s:'#ffffff',lw:.12})}
   else if(l.o){const q=l.o,Z=zz(q),rt=isFree(q)?q.rot:0,R=Math.max(64,Math.min(448,Math.ceil(Z*CZ()*EK())));for(const[x,y,p]of cells(q).c){const c=q.pal[p];if(o.view==='x'){const s=stitchR(HEX[c],rt,R),z=s.width/R*CZ()*Z,[a,b]=pt(q,x+Z/2,y+Z/2);A.img(s,a-z/2,b-z/2,z,z,'r'+c+'_'+rt+'_'+R)}else A.quad([pt(q,x,y),pt(q,x+Z,y),pt(q,x+Z,y+Z),pt(q,x,y+Z)],{f:HEX[c],s:'#ffffff',lw:.1})}}
   else if(o.view==='x')for(const[i,c]of l.c)cellX(i,c);
   else{for(const[i,c]of l.c)A.rect(gx+i%D.c*CZ(),gy+(i/D.c|0)*CZ(),CZ(),CZ(),{f:HEX[c]});if(o.grid)for(const[i]of l.c){const x=i%D.c,y=i/D.c|0;edge(0,x,y,y+1);edge(0,x+1,y,y+1);edge(1,y,x,x+1);edge(1,y+1,x,x+1)}}}}
 else if(o.view==='x'){grid();for(const[i,c]of m){const v=vary(i%D.c,i/D.c|0),s=stitch(HEX[c],50,v),z=s.width/50*CZ(),e=(z-CZ())/2;A.img(s,gx+i%D.c*CZ()-e,gy+(i/D.c|0)*CZ()-e,z,z,'s'+c+'_'+v)}}
 else{for(const[i,c]of m)A.rect(gx+i%D.c*CZ(),gy+(i/D.c|0)*CZ(),CZ(),CZ(),{f:HEX[c]});grid()}
 if(o.holes){const s=new Set();for(const[i]of m){const x=i%D.c,y=i/D.c|0;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])s.add((x+a)+','+(y+b))}for(const h of s){const[x,y]=h.split(',').map(Number);A.circ(gx+x*CZ(),gy+y*CZ(),.3,{f:'#141414',s:'#ffffff',lw:.12})}
  for(const l of CM.layers)if(l.o&&!l.dg){const f=new Set();for(const[x,y]of cells(l.o).c)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])f.add((x+a)+','+(y+b));for(const h of f)A.circ(...pt(l.o,...h.split(',').map(Number)),.3,{f:'#141414',s:'#ffffff',lw:.12})}}
 if(o.wm&&(PF.wmo??16)>0)for(let y=10,i=0;y<D.h+40;y+=28,i++)for(let x=-20+(i%2)*38;x<D.w+20;x+=76)A.text(wmText.replace(/[^\x20-\xff]/g,''),X+x,Y+y,{sz:18,b:1,c:'#7c2a38',op:(PF.wmo??16)/100,rot:28});
 A.end();if(MODE==='pola'){const t=tr('Pattern by Enchantique Craft, dilarang diperjualbelikan lagi'),o2={sz:8,c:'#4a1a24',al:'center'};if(L.cut&&Y>=10)A.text(t,W/2,Y-6.5,o2);else if(L.cut&&X>=10)A.text(t,X-6.5,Y+D.h-2,{sz:8,c:'#4a1a24',rot:90});else{A.rect(W/2-55,H-6.2,110,5,{f:'#ffffff'});A.text(t,W/2,H-2.6,o2)}}if(!L.cut)return;
 A.rect(X,Y,D.w,D.h,{s:'#7c2a38',lw:.3,dash:[2.2,1.5]});const g='#5a5054';
 const tk=(n,i)=>(n<5?[.4,.7,1]:[.9,1.5,2.1])[i%10===0?2:i%5===0?1:0];for(let i=0;i<=D.c;i++){const x=gx+i*CZ(),l=tk(Y,i);A.line(x,Y,x,Y-l,{s:g,lw:i%5?.12:.22});if(i&&i%5===0)A.text(''+i,x,Y-tk(Y,10)-.5,{sz:Y<5?5:6.5,b:1,c:g,al:'center'})}for(let i=0;i<=D.r;i++){const y=gy+i*CZ(),l=tk(X,i);A.line(X,y,X-l,y,{s:g,lw:i%5?.12:.22});if(i&&i%5===0&&Y+D.h-y>3)A.text(''+i,X-tk(X,10)-.5,y+.75,{sz:X<5?5:6.5,b:1,c:g,al:'right'})}
 const side=X>Y&&Y<12,mg=side?X:Y,P=side?(u,v)=>[X+D.w+v,Y+D.h-u]:(u,v)=>[X+u,Y+D.h+v],rot=side?90:0,tight=mg<17,t=(s,u,v,b)=>A.text(tr(s),...P(u,v),{sz:tight?7:8.5,b,c:'#4a1a24',rot});
 if(side?Y>8:X>8)scissors(A,(u,v)=>P(u-1.6,v));
 const v1=tight?4.6:6,v2=tight?8.2:10.5;scissors(A,(u,v)=>P(u+5,v+v1-1));
 t('Gunting di garis putus-putus. Ukuran jadi '+cm(D.w,D.h)+' ('+szN()+')',8,v1,1);t('Kertas '+L.name+', '+cm(W,H)+(L.f>1?'. Cetak dengan Fit to page, 1 kotak = ':'. Cetak skala 100%, 1 kotak = ')+num(CZ())+' mm.',8,v2);
 const[u,v]=tight?[132,5.5]:[0,16],q={s:'#141414',lw:.3},N=rulN(L);A.line(...P(u,v),...P(u+N,v),q);for(let i=0;i<=N;i+=10){const z=i%50?.6:1.2;A.line(...P(u+i,v-z),...P(u+i,v+z),q)}t(N/10+' cm',u+N+2,v+1)}
function listPages(o,L){const cn=counts();if(!o.list||!cn.length)return[];const p=/^a3/.test(o.paper)?PAPER.a4:PAPER[o.paper]||PAPER.a4,W=p[1],H=p[2],n0=Math.floor((H-20-62)/10)+1,n1=Math.floor((H-20-26)/10)+1,ch=[cn.slice(0,n0)];for(let i=n0;i<cn.length;i+=n1)ch.push(cn.slice(i,i+n1));const tot=cn.reduce((a,b)=>a+b[1],0),c='#4a1a24',R=W-18;
 return ch.map((rows,j)=>({W,H,cap:'Halaman warna benang',draw(A){let y=26;if(!j){A.text(tr('Daftar benang'),18,22,{sz:17,b:1,c});A.text(S.name.replace(/[^\x20-\xff]/g,'').slice(0,70),18,30,{sz:10.5,c});
   A.text(tr('Ukuran pola: '+cm(L.D.w,L.D.h)+' ('+szN()+'), '+L.D.c+' × '+L.D.r+' kotak, '+tot+' jahitan'),18,36.5,{sz:9.5,c});
   A.text(tr('Kertas halaman pola: '+(L.cut?L.name+', '+cm(L.W,L.H)+'. Gunting di garis putus-putus.':cm(L.W,L.H)+', sama dengan kanvas. Tidak perlu digunting.')),18,42.5,{sz:9.5,c});A.line(18,48,R,48,{s:'#d9a5ac',lw:.25});y=60}
  for(const[k,n]of rows){A.rect(18,y-5,8,7,{f:HEX[k],s:'#777777',lw:.15});A.text(lb(k),31,y,{sz:10.5,b:1,c});A.text(tr(info(k)).replace(/[^\x20-\xff]/g,''),62,y,{sz:10.5,c});A.text(tr(n+' jahitan'),R,y,{sz:10.5,c,al:'right'});y+=10}A.text(tr('Pattern by Enchantique Craft, dilarang diperjualbelikan lagi'),18,H-9,{sz:8,c})}}))}
const crops=new Map(),rst=new Map();
function stitchR(hex,rot,R=64){const key=hex+rot+'_'+R;let c=rst.get(key);if(c)return c;const s=stitch(hex,R),n=Math.ceil(s.width*1.42);c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.translate(n/2,n/2);g.rotate(rot*Math.PI/180);g.drawImage(s,-s.width/2,-s.height/2);if(rst.size>60)rst.clear();rst.set(key,c);return c}
/* unduh foto saja / latar saja */
const isP=()=>MODE==='pola'||MODE==='preview',DEF={pola:{view:'k',photo:'0',grid:true,holes:true,list:true,wm:false,bg:false,paper:'a4',fit:'0'},preview:{view:'x',photo:'1',grid:false,holes:false,list:false,wm:false,bg:true,paper:'fit',fit:'0'}};
/* tiap dialog dibuka, pilihan kembali ke bawaan; selama dialog terbuka tiap mode mengingat pilihannya sendiri */
let KEEP=clone(DEF);function setMode(m){if(KEEP[MODE])KEEP[MODE]={...OPT};MODE=m;if(KEEP[m])Object.assign(OPT,KEEP[m])}
let MODE='pola',BSZ='A5',BCUT=true;const BPAP={'A3+':[325,485],A3:[297,420],A4:[210,297],A5:[148,210],A6:[105,148]};
/* DS = nomor halaman yang dicentang di dialog unduh. inPg menjalankan f seolah halaman i yang sedang dibuka */
let DS=null,POK={},AG={F:[],L:[],w:false};const sels=()=>pgN()>1&&DS?[...DS].filter(i=>i<pgN()).sort((a,b)=>a-b):[S.pi||0],multi=()=>pgN()>1;
function inPg(i,f){if(!multi())return f();const b=BSZ;return withS(pgDoc(i),()=>{if(!bfit(BSZ))BSZ=['A6','A5','A4','A3','A3+'].find(bfit)||BSZ;try{return f()}finally{BSZ=b}})}
const isS=i=>!!PX[pgAll()[i].size],refI=()=>{const L=sels(),c=S.pi||0,P=L.filter(i=>!isS(i)),q=P.length?P:L;return q.includes(c)||!q.length?c:q[0]},bgAll=()=>Promise.all(sels().map(i=>bgReady(pgDoc(i)))),whiteBg=()=>bgOf()===BG.white||bgOf()===BG.paper;
/* halaman layar selalu jadi gambar utuh; halaman yang tidak muat di kertas pilihan memakai kertas yang lebih besar */
const eff=(o,m)=>!m?o:scr()?{...o,...(MODE==='pola'?{view:'x',photo:'1',bg:true,grid:false}:{}),paper:'fit',list:false,holes:false,fit:'0'}:ppok(o.paper)?o:{...o,paper:['a4','a3','a3p','fit'].find(ppok)};
const wrapPg=f=>{const m=multi();return sels().flatMap(i=>inPg(i,()=>f(m).map((p,j)=>({...p,i,j,m,ek:EK(),draw:m?A=>inPg(i,()=>p.draw({...A,img:(c,x,y,w,q,k)=>A.img(c,x,y,w,q,k.startsWith('fbgo')?k+'h'+i:k)})):p.draw}))))};
const agg=()=>{AG.F=sels().flatMap(i=>inPg(i,shots));AG.L=MODE==='foto'?pages(OPT):[];AG.w=sels().every(i=>inPg(i,whiteBg));for(const k of['a4','a3','a3p','letter','fit'])POK[k]=!sels().length||sels().some(i=>inPg(i,()=>ppok(k)));AG.some=sels().some(i=>!isS(i)&&!inPg(i,()=>ppok(OPT.paper)))};
const shots=()=>S.objs.filter(o=>o.t==='photo'&&imgs.has(o.src)),fitN=o=>o.fit==='C'||!o.fit?'Custom':o.fit;
const bfit=k=>{if(scr())return true;const[w,h]=BPAP[k],D=dim();return Math.min(D.w,D.h)<=w&&Math.max(D.w,D.h)<=h};
function photoPages(hi){return shots().map(o=>{const im=hi?.get(o.id)||imgs.get(o.src),cw=crop(o,im)[2]*(im.nw||im.width)/im.width,iw=inner(o)[2]/25.4,dpi=Math.max(300,Math.min(600,Math.round(cw/iw)));
 return{W:o.w,H:o.h,dpi,src:cw/iw,name:'foto '+fitN(o)+' '+[o.w,o.h].map(v=>String(v/10)).join('x')+' cm',cap:'Foto '+fitN(o)+', '+cm(o.w,o.h),draw(A){const k=hi?dpi/25.4:12,c=document.createElement('canvas');c.width=Math.round(o.w*k);c.height=Math.round(o.h*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);putPhoto(g,o,im,0,0,c.width,c.height,{hi:!!hi,flat:true});A.img(c,0,0,o.w,o.h,'fph'+o.id+k)}}})}
async function hiPhotos(){const m=new Map();for(const o of sels().flatMap(i=>inPg(i,shots))){const b=await get('ph',o.src),u=b?URL.createObjectURL(b):o.asset?'/_blob/'+o.asset:null;if(u)try{m.set(o.id,await toCanvas(u,4000))}catch{}if(b&&u)URL.revokeObjectURL(u)}return m}
function bgPage(){const D=dim(),p=scr();let[W,H]=p?[D.w,D.h]:BPAP[BSZ];if(!p&&D.w>D.h)[W,H]=[H,W];const cut=!p&&BCUT&&bfit(BSZ);return{W,H,dpi:p?Math.round(EK()*25.4):Math.round(ck(W,H)*25.4),k:p?EK():ck(W,H),name:'latar '+(p?szN().replace(':','x'):BSZ),cap:p?szN()+', '+pxT():'Kertas '+BSZ+', '+cm(W,H),draw(A){A=grow(A,fitF(OPT).f,W,H);const k=HQ?p?EK():ck(W,H):Math.min(EK(),6),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d'),b=bgOf();
 if(b.d&&cut){g.fillStyle=b.d;g.fillRect(0,0,c.width,c.height);g.translate((W-D.w)/2*k,(H-D.h)/2*k);paintBg(g,k,D.w,D.h,b)}else paintBg(g,k,W,H,b);A.img(c,0,0,W,H,'fbgo'+(p?S.size:BSZ)+cut);
 if(cut){const x=(W-D.w)/2,y=(H-D.h)/2;A.rect(x,y,D.w,D.h,{s:'#ffffff',lw:.5});A.rect(x,y,D.w,D.h,{s:'#7c2a38',lw:.3,dash:[2.2,1.5]})}}}}
/* tulis 300 dpi (atau lebih) ke dalam file JPG supaya ukuran cetaknya terbaca benar */
async function jpg(p){const c=raster(p,p.k||p.dpi/25.4),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.97)),u=new Uint8Array(await b.arrayBuffer());if(u[6]===74&&u[7]===70&&u[8]===73&&u[9]===70){u[13]=1;u[14]=u[16]=p.dpi>>8;u[15]=u[17]=p.dpi&255}return new Blob([u],{type:'image/jpeg'})}
const only=async()=>{await bgAll();const q=MODE==='foto'?await hiPhotos():0;return wrapPg(m=>{const L=q?photoPages(q):m&&whiteBg()?[]:[bgPage()],ff=fitF(OPT).f;return L.map((p,j)=>({...p,ff,fn:base()+' - '+p.name.replace(/^\w+/,tr)+(MODE==='latar'?fsx():'')+(L.length>1?' '+(j+1):'')}))})};
const pages=o=>wrapPg(m=>{if(m&&MODE==='latar'&&whiteBg())return[];const e=eff(o,m),L=pages1(e);if(!isP())return L;const fn=fname(e),ff=fitF(e).f;return L.map((p,j)=>({...p,ff,fn:fn+(j?' - '+tr('benang')+(j>1?' '+j:''):'')}))});
function pages1(o){if(MODE==='foto')return photoPages();if(MODE==='latar')return[bgPage()];const L=layout(o);L.crops=crops;L.f=fitF(o).f;if(crops.size>12)crops.clear();return[{W:L.W,H:L.H,cap:scr()?szN()+', '+pxT():L.cut?'Kertas '+L.name+', '+cm(L.W,L.H)+'. Digunting jadi '+cm(L.D.w,L.D.h)+'.':'Kertas '+cm(L.W,L.H)+', sama dengan kanvas. Tidak perlu digunting.',draw:A=>pagePattern(grow(A,L.f,L.W,L.H),o,L)},...listPages(o,L)]}
function raster(p,k){const c=document.createElement('canvas');c.width=Math.round(p.W*k);c.height=Math.round(p.H*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';p.draw(onCanvas(g,k));return c}
async function flat(o=OPT){await Promise.all([popFont(),bgAll()]);const r=[];for(const p of pages(o))r.push(await jpg({...p,dpi:Math.round(p.ek*25.4),k:p.ek}));return r}
async function png(o=OPT){await Promise.all([popFont(),bgAll()]);const r=[];for(const p of pages(o))r.push(await new Promise(q=>raster(p,Math.min(p.ek,Math.sqrt(16.4e6/(p.W*p.H)))).toBlob(q,'image/png')));return r}
async function pdf(o=OPT){await Promise.all([bgAll(),js('jspdf.umd.min.js'),js('pdffont.js')]);const P=isP()?pages(o):await only(),or=p=>p.W>p.H?'l':'p',d=new window.jspdf.jsPDF({unit:'mm',format:[P[0].W,P[0].H],orientation:or(P[0]),compress:true});if(P.every(p=>(p.ff||1)===1))d.viewerPreferences({PrintScaling:'None'});
 for(const[k,s]of[['r','normal'],['b','bold']]){d.addFileToVFS('p'+k+'.ttf',XSF[k]);d.addFont('p'+k+'.ttf','Poppins',s)}
 const A=onPdf(d);P.forEach((p,i)=>{if(i)d.addPage([p.W,p.H],or(p));p.draw(A)});return d.output('blob')}

/* dialog */
let pvT=0,pz=1;function pview(then){if(!$('dd').open||pvT)return;pvT=setTimeout(async()=>{pvT=0;try{await Promise.all([popFont(),bgAll()])}catch{}const B=$('pv'),w=Math.max(200,B.clientWidth-28),r=Math.min(devicePixelRatio||1,2),top=B.scrollTop,F=pages(OPT).map(p=>{const k=Math.min(w/p.W,Math.max(260,B.clientHeight-60)/p.H)*pz,c=raster(p,Math.max(k*r,2.2)),f=document.createElement('figure'),t=document.createElement('figcaption');c.style.width=p.W*k+'px';c.title=pz>1?'Klik untuk mengecilkan':'Klik untuk memperbesar';c.onclick=e=>{const q=c.getBoundingClientRect(),u=(e.clientX-q.left)/q.width,v=(e.clientY-q.top)/q.height,i=[...B.children].indexOf(f);pz=pz>1?1:2.6;B.classList.toggle('z',pz>1);pview(()=>{const n=B.children[i],s=n.querySelector('canvas');B.scrollLeft=n.offsetLeft-B.offsetLeft+u*s.offsetWidth-B.clientWidth/2;B.scrollTop=n.offsetTop-B.offsetTop+v*s.offsetHeight-B.clientHeight/2})};t.textContent=p.cap;if(p.m){const b=document.createElement('b');b.textContent='Halaman '+(p.i+1);f.append(b)}f.append(c,t);return f});B.replaceChildren(...F);B.scrollTop=top;$('pvf').hidden=!F.length;typeof then==='function'&&then()},30)}
function msync2(){agg();inPg(refI(),ms0);if(multi()&&!sels().length)$('xp').disabled=$('xd').disabled=true}
function ms0(){document.querySelectorAll('[data-m]').forEach(b=>pr(b,b.dataset.m===MODE));$('oP').hidden=!isP();$('oF').hidden=MODE!=='foto';$('oL').hidden=MODE!=='latar';$('xp').textContent=isP()?'Simpan PNG':'Simpan JPG';const Q=!!scr();document.querySelector('[data-m=pola]').hidden=Q;$('oPp').hidden=$('oBz').hidden=Q;for(const w of['holes','list'])document.querySelector(`[data-w=${w}]`).parentNode.hidden=Q;$('xd').hidden=Q&&!isP();$('xd').textContent=Q?'Simpan JPG':'Simpan PDF';const F=AG.F,white=AG.w;$('xp').disabled=$('xd').disabled=(MODE==='foto'&&!F.length)||(MODE==='latar'&&(white||!bfit(BSZ)));
 if(MODE==='foto'){const L=AG.L;$('ofn').textContent=!F.length?'Belum ada foto di desain ini. Unggah dulu di halaman Foto.':L.some(p=>p.src<150)?'Foto aslinya kecil, jadi hasil cetaknya bisa kurang tajam.':'Ukuran file sudah pas dengan ukuran fotonya. Minta dicetak ukuran asli (100%), jangan "fit to page".'}
 if(MODE==='latar'){document.querySelectorAll('[data-s]').length;$('bsz').querySelectorAll('button').forEach(b=>pr(b,b.dataset.s===BSZ));const f=bfit(BSZ);$('bcl').hidden=!f||Q;$('bct').checked=BCUT;$('oln').textContent=white?'Latar kertas tidak perlu diunduh. Pilih motif lain di halaman Kanvas.':Q?'':f?'Kanvas '+szN()+' muat di kertas ini.':'Kertas '+BSZ+' lebih kecil dari kanvas '+szN()+', jadi tidak bisa disimpan. Pilih '+['A6','A5','A4','A3','A3+'].filter(bfit).join(' / ')+'.';$('oln').classList.toggle('no',!f&&!white)}pview()}
/* layar penuh: satu halaman memenuhi layar, klik untuk memperbesar, panah untuk pindah halaman */
let FS=null;async function fsdraw(u=.5,v=.5){const B=$('fsb'),{P,i,z}=FS,p=P[i],w=B.clientWidth,h=B.clientHeight,r=Math.min(devicePixelRatio||1,3),k=Math.min(w/p.W,h/p.H)*z,q=Math.min(k*r,Math.sqrt(16e6/(p.W*p.H))),c=raster(p,Math.max(q,1));c.style.width=p.W*k+'px';c.style.height=p.H*k+'px';B.classList.toggle('z',z>1);B.replaceChildren(c);B.scrollLeft=u*c.offsetWidth-w/2;B.scrollTop=v*c.offsetHeight-h/2;$('fsc').hidden=P.length<2;$('fst').textContent=(i+1)+' / '+P.length;$('fsp').disabled=!i;$('fsn').disabled=i===P.length-1}
const fsgo=d=>{const i=FS.i+d;if(i<0||i>=FS.P.length)return;FS.i=i;FS.z=1;fsdraw()},fsend=()=>{if($('fs').open)$('fs').close()};
$('pvf').onclick=async()=>{try{await Promise.all([popFont(),bgAll()])}catch{}if(!pages(OPT).length)return;const pf=$('pvf');pf.disabled=true;await hdOpen();pf.disabled=false;if(!$('dd').open){hdClose();return}const P=pages(OPT);
 /* iPhone tidak punya layar penuh untuk halaman web; di sana tampilannya memenuhi jendela browser */
 try{await document.documentElement.requestFullscreen?.({navigationUI:'hide'})}catch{}FS={P,i:0,z:1};$('fs').showModal();$('fsx').focus();fsdraw()};
$('fs').onclose=()=>{FS=null;hdClose();$('fsb').replaceChildren();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});$('pvf').focus()};document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)fsend()});addEventListener('resize',()=>FS&&fsdraw());
$('fsx').onclick=fsend;$('fsp').onclick=()=>fsgo(-1);$('fsn').onclick=()=>fsgo(1);$('fs').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();fsgo(e.key==='ArrowRight'?1:-1)}};
{const B=$('fsb');let s=null;B.onpointerdown=e=>{s={x:e.clientX,y:e.clientY,l:B.scrollLeft,t:B.scrollTop,m:e.pointerType==='mouse'}};B.onpointermove=e=>{if(s&&s.m&&e.buttons&&FS.z>1){B.scrollLeft=s.l-e.clientX+s.x;B.scrollTop=s.t-e.clientY+s.y}};
 B.onpointercancel=()=>s=null;B.onpointerup=e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y,mv=Math.hypot(dx,dy)>8;s=null;if(mv){if(FS.z===1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)fsgo(dx<0?1:-1);return}const c=B.firstChild.getBoundingClientRect(),u=Math.max(0,Math.min(1,(e.clientX-c.left)/c.width)),v=Math.max(0,Math.min(1,(e.clientY-c.top)/c.height));FS.z=FS.z>1?1:2.6;fsdraw(u,v)}}
function opSync(){const n=pgN();$('oPg').hidden=n<2;if(n<2)return;const L=pgAll();$('opa').checked=DS.size===n;$('opa').indeterminate=DS.size>0&&DS.size<n;$('opn').textContent=DS.size?DS.size+' dari '+n+' halaman dipilih.':'Pilih minimal satu halaman.';$('opn').classList.toggle('no',!DS.size);
 $('opl').replaceChildren(...L.map((p,i)=>{const b=document.createElement('button'),m=document.createElement('img'),s=document.createElement('span');b.type='button';b.className='pgt';b.setAttribute('aria-label','Halaman '+(i+1));pr(b,DS.has(i));m.alt='';m.dataset.th=p.pid;const u=TH.get(p.pid)?.u;if(u)m.src=u;s.dataset.u='';s.textContent=(i+1)+' · '+szN(p.size);b.append(m,s);b.onclick=()=>{DS.has(i)?DS.delete(i):DS.add(i);dsPick();$('opl').children[i].focus()};return b}))}
function dsPick(){if(MODE==='pola'&&DS.size&&[...DS].every(isS))setMode('preview');$('dm').hidden=true;opSync();dsync()}
$('opa').onchange=e=>{DS=new Set(e.target.checked?pgAll().keys():[]);dsPick()};
function openDl(m){DS=new Set(m==='pola'?pgAll().keys():[S.pi||0]);if(m==='pola'&&[...DS].every(isS))m='preview';KEEP=clone(DEF);BCUT=true;MODE='';setMode(m);BSZ=inPg(refI(),()=>['A6','A5','A4','A3','A3+'].find(bfit)||'A4');opSync();if(multi())Promise.all(pgAll().map((_,i)=>loadPhotos(pgDoc(i)))).then(()=>{if($('dd').open){dsync();pgThumbs()}});pz=1;$('pv').classList.remove('z');if(!$('dd').open)$('dd').showModal();$('dm').hidden=true;if(m==='pola'||scr()){const f=sels().reduce((n,i)=>n+(inPg(i,()=>composite().out)||0),0);if(f)say(f+' jahitan ada di luar kanvas dan tidak ikut tersimpan.')}dsync();js('jspdf.umd.min.js').catch(()=>{})}
$('dmode').onclick=e=>{const b=e.target.closest('[data-m]');if(b){setMode(b.dataset.m);$('dm').hidden=true;dsync()}};
$('bsz').onclick=e=>{const b=e.target.closest('button');if(b){BSZ=b.dataset.s;ftsync();msync2()}};$('bct').onchange=e=>{BCUT=e.target.checked;ftsync();msync2()};
$('phd').onclick=()=>openDl('foto');$('bgd').onclick=()=>openDl('latar');
$('dd').addEventListener('close',()=>{DS=null;MODE='pola';Object.assign(OPT,DEF.pola)});
function ftsync(){inPg(refI(),ft0)}
function ft0(){const q=scr()||MODE==='foto';$('oFt').hidden=q;if(q)return;const r=fitF({...OPT,fit:'1'}),b=document.querySelector('[data-x=fit][data-y="1"]');if(r.why)OPT.fit='0';b.disabled=!!r.why;document.querySelectorAll('[data-x=fit]').forEach(z=>pr(z,OPT.fit===z.dataset.y));const on=OPT.fit==='1',D=dim(),L=MODE==='latar'?0:layout(OPT),n=L?rulN(L):0;
 $('ftn').classList.toggle('no',!!r.why);$('ftn').textContent=r.why||(on?'Dibesarkan '+num(Math.round((r.f-1)*1000)/10)+'%. Setelah dicetak dengan Fit to page, ukurannya kembali jadi '+cm(D.w,D.h)+'. Jangan dicetak di 100%.':'Pilih Fit to page kalau tukang cetaknya tidak bisa memakai skala 100%.');
 $('ftf').hidden=!on||!n;if(on&&n){$('ftl').textContent='Garis '+n/10+' cm di hasil cetak ukuran asli terukur berapa cm?';$('ftp').min=n*.085;$('ftp').max=n*.105;setv('ftp',Math.round(FP()*n/10)/100)}}
$('ftp').onchange=e=>{const n=rulN(layout(OPT)),v=parseFloat(String(e.target.value).replace(',','.'))*1000/n;if(!(v>=85&&v<=105)){toast('Isi angka antara '+num(n*.085)+' dan '+num(n*.105)+' cm.');dsync();return}PF.fitp=Math.round(v*100)/100;pref();dsync()};
const ppok=k=>{const p=PAPER[k],D=dim();return!p||Math.min(D.w,D.h)<=p[1]+.5&&Math.max(D.w,D.h)<=p[2]+.5};
function dsync(){agg();if(!POK[OPT.paper]){OPT.paper=['a4','a3','a3p','fit'].find(k=>POK[k]);agg()}ftsync();msync2();const L=sels(),ph=L.some(i=>pgAll()[i].objs.some(o=>o.t==='photo')),n=L.length;inPg(refI(),()=>ds0(ph,n));if(multi()){if(n>1)$('pp').querySelector('[value=fit]').textContent='Seukuran kanvas masing-masing';if(AG.some)$('ppn').textContent='Halaman yang tidak muat di kertas ini otomatis memakai kertas yang lebih besar.'}pview()}
function ds0(ph){document.querySelectorAll('[data-x]').forEach(b=>{pr(b,OPT[b.dataset.x]===b.dataset.y);if(b.dataset.x==='photo')b.disabled=!ph});document.querySelectorAll('[data-w]').forEach(c=>c.checked=OPT[c.dataset.w]);
 $('pn').textContent=!ph?'Desain ini tidak punya foto.':OPT.photo==='0'?'Foto diganti garis kotak seukuran foto.':'';$('bgn').textContent=OPT.bg&&bgOf()===BG.paper&&OPT.view==='k'?'Tekstur kertas hanya ikut di versi silang, karena kertas aslinya sudah bertekstur.':'';$('wmf').hidden=$('wmof').hidden=!OPT.wm;$('wmo').value=PF.wmo??16;$('wmov').textContent=(PF.wmo??16)+'%';setv('wmt',wmText);
 const D=dim(),big=[...$('pp').options].filter(q=>q.disabled=!POK[q.value]).length;$('pp').querySelector('[value=fit]').textContent='Seukuran kanvas ('+cm(D.w,D.h)+')';$('pp').value=OPT.paper;$('ppn').textContent=big?'Kertas yang lebih kecil dari kanvas tidak bisa dipilih.':''}
$('opt').onclick=e=>{const b=e.target.closest('[data-x]');if(b){OPT[b.dataset.x]=b.dataset.y;dsync();pref()}};
$('opt').addEventListener('change',e=>{const w=e.target.dataset.w;if(w)OPT[w]=e.target.checked;else if(e.target.id==='pp')OPT.paper=e.target.value;else return;dsync();pref()});
$('dl').onclick=()=>tab==='nota'?rcDl():openDl('pola');$('dc').onclick=()=>$('dd').close();
const base=()=>S.name.replace(/[^\p{L}\d ._-]/gu,'').trim()||tr('Pola'),fname=(OPT_=OPT)=>scr()?base()+' - '+szN().replace(':','x'):base()+' - '+(MODE==='preview'?'preview':tr(OPT_.view==='x'?'silang':'kotak'))+' '+(OPT_.paper==='fit'?szX():PAPER[OPT_.paper][0])+fsx(OPT_),fsx=(o=OPT)=>fitF(o).f===1?'':' - fit to page';
/* ZIP sederhana tanpa kompresi: PNG dan JPG memang sudah padat */
async function zip(F){const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n}),P=[],C=[];let at=0;const d=new Date(),tm=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,dt=d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate();
 for(const f of F){const b=new Uint8Array(await f.blob.arrayBuffer()),n=new TextEncoder().encode(f.name);let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^c>>>8;c=~c>>>0;const hd=(sig,ex)=>{const v=new DataView(new ArrayBuffer(ex?46:30));let o=0;const w=(x,z)=>{z===4?v.setUint32(o,x,true):v.setUint16(o,x,true);o+=z};w(sig,4);if(ex)w(20,2);w(20,2);w(0x800,2);w(0,2);w(tm,2);w(dt,2);w(c,4);w(b.length,4);w(b.length,4);w(n.length,2);w(0,2);if(ex){w(0,2);w(0,2);w(0,2);w(0,4);w(at,4)}return v.buffer};P.push(hd(0x04034b50),n,b);C.push(hd(0x02014b50,1),n);at+=30+n.length+b.length}
 const cs=C.reduce((s,x)=>s+(x.byteLength??x.length),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,F.length,true);e.setUint16(10,F.length,true);e.setUint32(12,cs,true);e.setUint32(16,at,true);return new Blob([...P,...C,e.buffer],{type:'application/zip'})}
/* beberapa halaman sekaligus: di laptop jadi satu ZIP, di HP satu per satu supaya bisa masuk galeri */
async function giveAll(L,B,x){const F=L.map((p,i)=>({name:p.fn+x,blob:B[i]}));if(multi()&&F.length>1&&!LITE){await give(base()+' - '+tr(MODE==='foto'?'foto':MODE==='latar'?'latar':MODE==='preview'?'preview':'pola')+'.zip',await zip(F));return}for(const f of F)if(!await give(f.name,f.blob))break}
$('xd').onclick=e=>busy(e.target,()=>hd(async()=>{if(sels().every(isS)&&isP()){const B=await flat();await giveAll(pages(OPT),B,'.jpg');return}const mu=multi(),L=sels().length>1,n=L?base()+' - '+tr(MODE==='foto'?'foto':MODE==='latar'?'latar':MODE==='preview'?'preview':OPT.view==='x'?'silang':'kotak'):inPg(sels()[0],()=>isP()?fname(eff(OPT,mu)):base()+' - '+(MODE==='foto'?tr('foto'):tr('latar')+' '+BSZ+fsx()));await give(n+'.pdf',await pdf())}));
$('xp').onclick=e=>busy(e.target,()=>hd(async()=>{if(!isP()){const L=await only(),B=[];for(const p of L)B.push(await jpg(p));await giveAll(L,B,'.jpg');return}const B=await png();await giveAll(pages(OPT),B,'.png')}));

const lsync=()=>document.querySelectorAll('[data-l]').forEach(b=>pr(b,(b.dataset.l==='en')===window.XL.en));
$('lang').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;window.XL.en=b.dataset.l==='en';sizes();cellOpt();lsync();sync()};lsync();

/* ---------- start ---------- */
S=blank();last=JSON.stringify(S);sync();
/* draf yang isinya masih contoh bawaan lama tidak dibuka lagi */
/* ---------- aplikasi yang bisa dipasang (hanya di web sendiri) ---------- */
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),APP=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;let insE=null,PEND=[];
const insUI=()=>{$('ins').hidden=!document.querySelector('meta[name=app-ver]')||APP()||!(insE||IOS);$('insb').hidden=!insE;$('insi').textContent=insE?'Buka dari ikon di layar HP atau laptop, juga tanpa internet.':'Untuk memasang di iPhone: buka di Safari, tekan tombol Bagikan, lalu pilih "Add to Home Screen".'};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();insE=e;insUI()});addEventListener('appinstalled',()=>{insE=null;insUI();toast('Aplikasi terpasang.')});
$('insb').onclick=async()=>{const e=insE;if(!e)return;insE=null;e.prompt();await e.userChoice.catch(()=>{});insUI()};insUI();
{const mv=document.querySelector('meta[name=app-ver]')?.content,sw=navigator.serviceWorker;if(mv&&sw){const askV=()=>sw.controller?.postMessage('ver');sw.addEventListener('message',e=>{if(e.data?.ver&&e.data.ver!==mv)toast('Ada versi baru.','Muat ulang',async()=>{await flush();location.reload()})});sw.addEventListener('controllerchange',askV);
 sw.register('sw.js').then(r=>{navigator.storage?.persist?.();document.addEventListener('visibilitychange',()=>!document.hidden&&r.update().catch(()=>{}))}).catch(()=>{})}}
const bare=s=>JSON.stringify([s.size,s.land,s.paint,s.objs.map(o=>({...o,id:0}))]),isSample=s=>!s.pgs&&/^(Contoh|Example): /.test(s.name)&&bare(s)===bare(sample());
(async()=>{const w=await get('kv','wm');if(w)wmText=w.t;const d=await get('kv','draft');if(d?.S&&last===JSON.stringify(S)&&!isSample(d.S)){S=d.S;cur=d.cur||cur;ver0=d.base;dirty=!!d.dirty;TB=d.TB||null;last=JSON.stringify(S);loadPhotos();sync()}boot()})();
window.__t={png:o=>hd(()=>png(o)),pdf:o=>hd(()=>pdf(o)),OPT,PF,get S(){return S}};
}
