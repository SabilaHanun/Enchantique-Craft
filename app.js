'use strict';{
const $=i=>document.getElementById(i),CELL=2.5,{fonts:FONTS,icons:ICONS,dmc:DMC}=window.XS,tr=window.XL.tr;
const HEX={},NAME={};DMC.forEach(([c,n,h])=>{HEX[c]='#'+h;NAME[c]=n});
const SIZES={'4R':[102,152],'5R':[127,178],'6R':[152,203],'8R':[203,254],A5:[148,210],A4:[210,297]};
const FIT={'2R':[64,89],'3R':[89,127]};
const FN={1:'Font 1, huruf besar, kecil, angka',2:'Font 2, huruf besar, kecil, angka',3:'Font 3, huruf kecil',4:'Font 4, huruf kecil',5:'Font 5, huruf besar untuk inisial','5A':'Font A, angka ramping','5B':'Font B, angka tebal','5C':'Font C, angka tebal miring'},isNum=f=>f.length===2,MAROON='814';
const PUNC={'.':[0,'#'],',':[0,'.#/#.'],'-':[-2,'###'],':':[-3,'#/./#'],"'":[-8,'#/#'],'+':[-3,'.#./###/.#.'],'/':[-6,'...#/..#./..#./.#../.#../#.../#...'],'♥':[-4,'.#.#./#####/#####/.###./..#..']};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>window.XL.en?String(v):String(v).replace('.',',');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- state ---------- */
const blank=()=>({id:uid(),name:tr('Proyek tanpa nama'),size:'5R',land:true,grid:true,view:'k',paint:{},objs:[]});
const T=(text,font,o)=>({id:uid(),t:'text',text,font,num:'',sp:0,lh:1,align:'c',pal:['321'],cut:{},x:0,y:0,...o});
const icon=(i,x,y,pal)=>({id:uid(),t:'icon',name:i.name,w:i.w,h:i.h,d:i.d,pal:[...(pal||i.pal)],cut:{},x,y});
function sample(){const s=blank();s.name=tr('Contoh: happy 365 days');
 s.objs=[{id:uid(),t:'photo',x:31.5,y:17,w:89,h:64,fit:'2R',fx:.5,fy:.5},T('happy','1',{y:11}),T('365 days','1',{num:'5B',y:33}),
 icon(ICONS[3],3,3),icon(ICONS[4],1,10),icon(ICONS[2],52,3),icon(ICONS[4],1,24),icon(ICONS[1],53,34)];
 s.objs.forEach(o=>{if(o.t==='text')alignObj(o,'c',s);else if(o.t==='photo')o.x=44.5;else o.x+=o.x>30?11:0;o.y+=o.t==='photo'?12.5:o.t==='text'?5:o.y>25?9:0});return s}
let S,sel=null,cur='321',slot=0,tool='move',zoom=1,wmText='enchantique.craft',dirty=false,tab='teks';
const obj=()=>S.objs.find(o=>o.id===sel);
function dim(s=S){let [w,h]=SIZES[s.size];if(s.land)[w,h]=[h,w];const c=Math.floor(w/CELL),r=Math.floor(h/CELL);return{w,h,c,r,ox:(w-c*CELL)/2,oy:(h-r*CELL)/2}}

/* ---------- text layout ---------- */
function glyph(f,ch,num){
 if(/\d/.test(ch)){const n=num||(FONTS[f]['1']?f:'5A');return FONTS[n][ch]}
 const F=FONTS[f];if(F[ch])return F[ch];
 if(!isNum(f)){const o=F[ch.toLowerCase()]||F[ch.toUpperCase()];if(o)return o}
 return PUNC[ch]||('!?&*×'.includes(ch)?FONTS[2][ch]:null)}
const asc=f=>{let a=0,d=0;for(const c in FONTS[f]){const [t,r]=FONTS[f][c];a=Math.max(a,-t);d=Math.max(d,t+r.split('/').length-1)}return a+d+1};
const cache=new Map();
/* kelipatan 90 derajat tetap pas di grid; sudut lain diputar utuh sebagai satu bentuk (free) */
const isFree=o=>o.t==='icon'&&(o.rot||0)%90!==0,rad=o=>(o.rot||0)*Math.PI/180;
function turn(o){const {w,d}=o,h=d.length/w,q=isFree(o)?0:((o.rot||0)/90%4+4)%4,out=[];for(let i=0;i<d.length;i++){if(d[i]==='.')continue;const x=i%w,y=i/w|0,s=q%2?Math.floor((w-h)/2):0;out.push([q===0?x:q===1?h-1-y+s:q===2?w-1-x:y+s,q===0?y:q===1?x-s:q===2?h-1-y:w-1-x-s,parseInt(d[i],36),x+','+y])}return out}
/* titik (u,v) dalam kotak sumber -> posisi di grid, dan sebaliknya */
function spin(o,u,v){const h=o.d.length/o.w,t=rad(o),c=Math.cos(t),s=Math.sin(t),a=u-o.w/2,b=v-h/2;return[a*c-b*s+o.w/2,a*s+b*c+h/2]}
function local(o,mx,my){const D=dim(),h=o.d.length/o.w,t=rad(o),c=Math.cos(t),s=Math.sin(t),a=(mx-D.ox)/CELL-o.x-o.w/2,b=(my-D.oy)/CELL-o.y-h/2;return[a*c+b*s+o.w/2,b*c-a*s+h/2]}
const freeCell=(o,mx,my)=>{const[u,v]=local(o,mx,my).map(Math.floor);return cells(o).c.find(q=>q[0]===u&&q[1]===v)};
const freeAt=(mx,my)=>{for(const o of [...S.objs].reverse())if(isFree(o)){const q=freeCell(o,mx,my);if(q)return[o,q]}return null};
function cells(o){ // {c:[[x,y,palIndex]],x0,y0,x1,y1,miss}
 const key=o.t==='text'?JSON.stringify([o.text,o.font,o.num,o.sp,o.lh,o.align,o.cut]):JSON.stringify([o.w,o.d,o.cut,o.rot||0]);
 let v=cache.get(key);if(v)return v;
 let c=[],miss=new Set();
 if(o.t==='icon')c=turn(o);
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
  lines.forEach((l,i)=>{const dx=o.align==='l'?0:o.align==='r'?W-l.w:Math.round((W-l.w)/2);l.L.forEach(([x,y])=>c.push([x+dx,y+i*step,0]))})}
 const xs=c.map(q=>q[0]),ys=c.map(q=>q[1]);
 v={x0:o.rot&&c.length?Math.min(...xs):0,y0:c.length?Math.min(...ys):0,x1:c.length?Math.max(...xs):0,y1:c.length?Math.max(...ys):0,miss:[...miss]};
 if(o.t==='icon'&&isFree(o)&&c.length){const P=c.flatMap(([x,y])=>[[x,y],[x+1,y],[x,y+1],[x+1,y+1]].map(p=>spin(o,...p))),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);v.x0=Math.min(...X);v.x1=Math.max(...X)-1;v.y0=Math.min(...Y);v.y1=Math.max(...Y)-1}
 v.c=c.filter(q=>!o.cut[q[3]??q[0]+','+q[1]]);
 if(cache.size>400)cache.clear();cache.set(key,v);return v}
function composite(){const D=dim(),m=new Map(),own=new Map(),L=[];let out=0,cur=null;m.free=[];
 for(const o of S.objs){if(o.t==='photo')continue;
  if(isFree(o)){cur=null;L.push({o});for(const [x,y,p] of cells(o).c){const[a,b]=spin(o,x+.5,y+.5),X=a+o.x,Y=b+o.y;X<0||Y<0||X>D.c||Y>D.r?out++:m.free.push(o.pal[p])}continue}
  if(!cur)L.push(cur={c:[]});for(const [x,y,p] of cells(o).c){const X=x+o.x,Y=y+o.y;if(X<0||Y<0||X>=D.c||Y>=D.r){out++;continue}const i=Y*D.c+X;m.set(i,o.pal[p]);own.set(i,cur)}}
 const top={c:[]};L.push(top);for(const k in S.paint){const [x,y]=k.split(',').map(Number);if(x<D.c&&y<D.r){m.set(y*D.c+x,S.paint[k]);own.set(y*D.c+x,top)}}
 for(const[i,c]of m)own.get(i).c.push([i,c]);m.layers=L;m.out=out;return m}
function counts(){const n={},m=composite();for(const v of [...m.values(),...m.free])n[v]=(n[v]||0)+1;return Object.entries(n).sort((a,b)=>b[1]-a[1])}
function alignObj(o,a,s=S){const D=dim(s),b=o.t==='photo'?{x0:0,y0:0,x1:o.w,y1:o.h}:cells(o),W=o.t==='photo'?D.w:D.c,H=o.t==='photo'?D.h:D.r,k=o.t==='photo'?0:1,w=b.x1-b.x0+k,h=b.y1-b.y0+k,R=o.t==='photo'||isFree(o)?v=>v:Math.round;
 if(a==='l')o.x=-b.x0;if(a==='c')o.x=R((W-w)/2)-b.x0;if(a==='r')o.x=W-w-b.x0;
 if(a==='t')o.y=-b.y0;if(a==='m')o.y=R((H-h)/2)-b.y0;if(a==='b')o.y=H-h-b.y0}

/* ---------- drawing ---------- */
const spr=new Map();
const shade=(h,f)=>{const n=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return'rgb('+n.map(v=>Math.round(f<0?v*(1+f):v+(255-v)*f)).join()+')'};
function stitch(hex,px){const key=hex+px.toFixed(2);let c=spr.get(key);if(c)return c;
 const n=Math.ceil(px*1.4);c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),m=(n-px)/2,a=m+px*.04,b=m+px*.96;g.lineCap='round';
 const leg=(x1,y1,x2,y2)=>{const ln=(w,col)=>{g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  ln(px*.31,shade(hex,-.42));ln(px*.23,hex);if(px>7){const dx=x2-x1,dy=y2-y1;g.lineWidth=px*.035;g.strokeStyle=shade(hex,.38);for(let t=.12;t<.95;t+=.15){const x=x1+dx*t,y=y1+dy*t;g.beginPath();g.moveTo(x-px*.07,y-Math.sign(dy)*px*.02);g.lineTo(x+px*.05,y+Math.sign(dy)*px*.08);g.stroke()}}};
 leg(a,b,b,a);leg(a,a,b,b);if(spr.size>300)spr.clear();spr.set(key,c);return c}
function drawCell(g,x,y,px,hex,view){if(view==='x'){const s=stitch(hex,px);g.drawImage(s,x+px/2-s.width/2,y+px/2-s.height/2)}else{g.fillStyle=hex;g.fillRect(x,y,px,px);g.strokeStyle='#ffffff80';g.lineWidth=Math.max(.5,px*.04);g.strokeRect(x,y,px,px)}}
const imgs=new Map(); // photo id -> canvas
function crop(o,im){const r=o.w/o.h,ir=im.width/im.height;let w=im.width,h=im.height;if(ir>r)w=h*r;else h=w/r;return[(im.width-w)*o.fx,(im.height-h)*o.fy,w,h]}
function photo(g,o,k,ph){const im=imgs.get(o.src),x=o.x*k,y=o.y*k,w=o.w*k,h=o.h*k;
 if(im){g.drawImage(im,...crop(o,im),x,y,w,h);return}if(!ph)return;
 g.fillStyle='#ffe3e6';g.fillRect(x,y,w,h);g.strokeStyle='#9b3d48';g.setLineDash([6,5]);g.lineWidth=1.5;g.strokeRect(x,y,w,h);g.setLineDash([]);
 g.fillStyle='#7c2a38';g.textAlign='center';g.font='500 '+Math.max(11,k*4)+'px "Patrick Hand",sans-serif';g.fillText(tr(o.src?'Foto dimuat…':'Tempat foto '+(o.fit==='C'?'':o.fit)),x+w/2,y+h/2)}
function lines(g,k,over){const D=dim();for(let v=0;v<2;v++){const n=v?D.r:D.c;for(let i=0;i<=n;i++){const ten=i%10===0,five=i%5===0;g.strokeStyle=ten?'#3b2a2ecc':five?'#6b565b88':'#8b767b55';g.lineWidth=ten?Math.max(1,k*.22):Math.max(.6,k*.09);g.beginPath();const p=(v?D.oy:D.ox)*k+i*CELL*k;if(v){g.moveTo(D.ox*k,p);g.lineTo((D.ox+D.c*CELL)*k,p)}else{g.moveTo(p,D.oy*k);g.lineTo(p,(D.oy+D.r*CELL)*k)}g.stroke()}}}
function render(g,k,{view,grid,ph}){const D=dim();g.fillStyle='#fff';g.fillRect(0,0,D.w*k,D.h*k);g.save();g.beginPath();g.rect(0,0,D.w*k,D.h*k);g.clip();
 S.objs.forEach(o=>o.t==='photo'&&photo(g,o,k,ph));if(grid)lines(g,k);
 const px=CELL*k;for(const l of composite().layers){if(l.o){const o=l.o,h=o.d.length/o.w;g.save();g.translate(D.ox*k+(o.x+o.w/2)*px,D.oy*k+(o.y+h/2)*px);g.rotate(rad(o));for(const[x,y,p]of cells(o).c)drawCell(g,(x-o.w/2)*px,(y-h/2)*px,px,HEX[o.pal[p]]||'#000',view);g.restore()}else for(const [i,c] of l.c)drawCell(g,D.ox*k+(i%D.c)*px,D.oy*k+(i/D.c|0)*px,px,HEX[c]||'#000',view)}g.restore()}
/* gagang putar: posisi layar [x,y] relatif ke kanvas, plus pusat dan arah dasarnya */
function knob(o,dir){if(o?.t!=='icon'||tool!=='move')return null;const D=dim(),h=o.d.length/o.w,cx=(D.ox+(o.x+o.w/2)*CELL)*K+RU,cy=(D.oy+(o.y+h/2)*CELL)*K+RU,r=Math.max(Math.hypot(o.w,h)/2*CELL*K+16,30),W=D.w*K+RU*2,H=D.h*K+RU*2;
 for(const a of dir===undefined?[0,180,90,270]:[dir]){const t=((o.rot||0)+a)*Math.PI/180,x=cx+Math.sin(t)*r,y=cy-Math.cos(t)*r;if(dir!==undefined||(x>12&&y>12&&x<W-12&&y<H-12))return{x,y,cx,cy,a}}return null}
const RU=24;let K=3,drawn=0;
function fitK(){const D=dim(),b=$('sc');return Math.max(.8,Math.min((b.clientWidth-30-RU*2)/D.w,(b.clientHeight-30-RU*2)/D.h))}
function draw(){if(drawn)return;drawn=requestAnimationFrame(()=>{drawn=0;const D=dim();K=fitK()*zoom;const cw=D.w*K+RU*2,ch=D.h*K+RU*2;let r=Math.min(devicePixelRatio||1,2);r=Math.min(r,Math.sqrt(16e6/(cw*ch)));const c=$('cv');const W=Math.round(cw*r),H=Math.round(ch*r);if(c.width!==W||c.height!==H){c.width=W;c.height=H}c.style.width=cw+'px';c.style.height=ch+'px';
 const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,cw,ch);
 g.fillStyle='#fffaef';g.fillRect(0,0,cw,ch);g.fillStyle='#855059';g.font='11px "Patrick Hand",sans-serif';g.textBaseline='middle';g.textAlign='center';
 const px=CELL*K,st=px*5<26?10:5;for(let i=st;i<=D.c;i+=st){const x=RU+D.ox*K+(i-.5)*px;g.fillText(i,x,RU/2);g.fillText(i,x,ch-RU/2)}for(let i=st;i<=D.r;i+=st){const y=RU+D.oy*K+(i-.5)*px;g.fillText(i,RU/2,y);g.fillText(i,cw-RU/2,y)}
 g.save();g.setTransform(r,0,0,r,RU*r,RU*r);render(g,K*1,{view:S.view,grid:S.grid,ph:1});
 const o=obj();if(o){const [x,y,w,h]=box(o);g.strokeStyle='#b93f74';g.lineWidth=2;g.setLineDash([7,4]);g.strokeRect(x*K-3,y*K-3,w*K+6,h*K+6);g.setLineDash([]);const n=knob(o,op?.k==='turn'?op.a:undefined);if(n){const X=n.x-RU,Y=n.y-RU;g.lineWidth=1.5;g.beginPath();g.moveTo(n.cx-RU+(n.x-n.cx)*.55,n.cy-RU+(n.y-n.cy)*.55);g.lineTo(X,Y);g.stroke();g.beginPath();g.arc(X,Y,10,0,7);g.fillStyle='#b93f74';g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.stroke();g.lineWidth=1.6;g.beginPath();g.arc(X,Y,4.5,-.6,4.2);g.stroke();g.beginPath();g.moveTo(X+1,Y-5);g.lineTo(X+4.6,Y-2.600);g.lineTo(X+5,Y-6.500);g.stroke()}}g.restore()})}
function box(o){const D=dim();if(o.t==='photo')return[o.x,o.y,o.w,o.h];const b=cells(o);return[D.ox+(o.x+b.x0)*CELL,D.oy+(o.y+b.y0)*CELL,(b.x1-b.x0+1)*CELL,(b.y1-b.y0+1)*CELL]}

/* ---------- history and saving ---------- */
let hist=[],fut=[],last='';
function act(){const j=JSON.stringify(S);if(j!==last){if(last)hist.push(last);if(hist.length>120)hist.shift();fut=[];last=j;dirty=true;later()}sync()}
function go(a,b){if(!a.length)return;b.push(last);last=a.pop();S=JSON.parse(last);if(!obj())sel=null;dirty=true;later();loadPhotos();sync()}
let lt;const later=()=>{clearTimeout(lt);lt=setTimeout(()=>put('kv','draft',{S,cur}),500)};
const mem={ph:{},pr:{},kv:{},ic:{}};let idb;
const open=()=>idb||(idb=new Promise(r=>{try{const q=indexedDB.open('enchantique',1);q.onupgradeneeded=()=>Object.keys(mem).forEach(s=>q.result.createObjectStore(s));q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null)}catch{r(null)}}));
async function tx(s,m,f){const d=await open();if(!d)return;return new Promise(r=>{try{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>r()}catch{r()}})}
const put=(s,k,v)=>{v=s==='ph'?v:clone(v);mem[s][k]=v;return tx(s,'readwrite',o=>o.put(v,k))};
const get=async(s,k)=>mem[s][k]??await tx(s,'readonly',o=>o.get(k));
const del=(s,k)=>{delete mem[s][k];return tx(s,'readwrite',o=>o.delete(k))};
const all=async s=>{const v=await tx(s,'readonly',o=>o.getAll())||[],m=new Map(v.map(x=>[x.id,x]));Object.values(mem[s]).forEach(x=>m.set(x.id,x));return[...m.values()]};

async function toCanvas(src){const im=new Image();im.src=src;await im.decode();const f=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,im.naturalWidth*f|0);c.height=Math.max(1,im.naturalHeight*f|0);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
async function loadPhotos(s=S){for(const o of s.objs)if(o.t==='photo'&&o.src&&!imgs.has(o.src)){const b=await get('ph',o.src);let u;try{u=b?URL.createObjectURL(b):o.asset?'/_blob/'+o.asset:null;if(u){imgs.set(o.src,await toCanvas(u));draw()}}catch{toast('Foto tidak bisa dimuat. Unggah lagi di tab Foto.')}if(b&&u)URL.revokeObjectURL(u)}}

/* ---------- cloud (saat dibuka di Claude) ---------- */
const C={db:null,user:null,assets:null,dl:null,id:null,ready:false};let projects=[],myIcons=[];
const PF={fav:[],rec:[],hide:[],opt:{},names:{}};let pfT=0;
const priv=()=>C.db.collection('data/users/'+C.id),pdoc=()=>C.db.doc('data/users/'+C.id+'/lists/prefs/main');
function pref(){pfT++;put('kv','prefs',PF);if(C.ready&&C.pf)pdoc().set(clone(PF)).catch(()=>{})}
async function boot(){
 let p0;[projects,myIcons,p0]=await Promise.all([all('pr'),all('ic'),get('kv','prefs')]);if(p0&&!pfT)Object.assign(PF,p0);sync();
 if(!window.claude?.use)return;
 const use=n=>window.claude.use(n).catch(()=>null);use('downloads').then(d=>C.dl=d);
 [C.db,C.user]=await Promise.all([use('db'),use('user')]);
 if(!await C.user?.canEdit().catch(()=>false))return;
 C.assets=await use('assets');C.id=await C.user.id().catch(()=>null);
 if(C.db&&C.id){C.ready=true;const bad=()=>{C.ready=false;toast('Penyimpanan online terputus. Proyek disimpan di browser ini dulu.');sync()};
  priv().onSnapshot(s=>{projects=s.docs.map(d=>({...d.data(),id:d.id}));list()},bad);
  pdoc().get().then(s=>{C.pf=true;if(s.exists&&!pfT){Object.assign(PF,clone(s.data()));put('kv','prefs',PF);sync()}else if(pfT||PF.fav.length||PF.hide.length)pref()}).catch(()=>{});
  const loc=myIcons;C.db.collection('icons').onSnapshot(s=>{const c=s.docs.map(d=>({...d.data(),id:d.id}));myIcons=[...c,...loc.filter(l=>!c.some(x=>x.id===l.id))];lib()},()=>{});
  C.db.doc('settings/main').get().then(s=>{if(s.exists){wmText=s.data().wm||wmText;sync()}}).catch(()=>{})}
 sync()}
/* thumbnail */
const withS=(s,f)=>{const o=S;S=s;try{return f()}finally{S=o}};
function thumb(s){return withS(s,()=>{const D=dim(),k=340/Math.max(D.w,D.h),c=document.createElement('canvas');c.width=Math.round(D.w*k);c.height=Math.round(D.h*k);render(c.getContext('2d'),k,{view:s.view,grid:false,ph:1});return c.toDataURL('image/jpeg',.72)})}
const tcache=new Map();
async function thumbFor(p,im){const k=p.id+p.updated;let u=p.thumb||tcache.get(k);if(!u){try{const s=JSON.parse(p.data);await loadPhotos(s);u=thumb(s)}catch{return}tcache.set(k,u)}im.src=u}
async function store(p){if(C.ready){const big=p.data.length+(p.thumb||'').length>24e4;await priv().doc(p.id).set({name:p.name,updated:p.updated,data:p.data,...(p.thumb&&!big?{thumb:p.thumb}:{})})}else{await put('pr',p.id,p);projects=[...projects.filter(q=>q.id!==p.id),p]}}
let saving=false;
async function save(){const b=$('save');b.disabled=true;saving=true;$('sv').textContent='Menyimpan…';let where='di browser ini',ok=true;
 try{const nowUsed=clone(S);
  if(C.ready){let lost=false;for(const o of S.objs)if(o.t==='photo'&&o.src&&!o.asset){const bl=await get('ph',o.src);if(bl&&C.assets)try{o.asset=(await C.assets.upload(bl)).id}catch{lost=true}else lost=true}
   last=JSON.stringify(S);if(last.length>24e4)throw 0;await store({id:S.id,name:S.name,updated:Date.now(),data:last,thumb:thumb(S)});where='online';if(lost)toast('Proyek tersimpan online, tapi fotonya baru ada di browser ini.')}
  else await put('pr',S.id,{id:S.id,name:nowUsed.name,updated:Date.now(),data:JSON.stringify(nowUsed),thumb:thumb(nowUsed)})}
 catch{ok=!!await put('pr',S.id,{id:S.id,name:S.name,updated:Date.now(),data:JSON.stringify(S),thumb:thumb(S)})||true;where='di browser ini';if(C.ready)toast('Gagal menyimpan online. Proyek disimpan di browser ini.')}
 if(where!=='online')projects=[...projects.filter(p=>p.id!==S.id),mem.pr[S.id]];dirty=false;later();b.disabled=false;saving=false;sync();$('sv').textContent='Tersimpan '+where}
function load(s,msg){S=s;sel=null;hist=[];fut=[];last=JSON.stringify(S);dirty=false;later();loadPhotos();sync();if(msg)toast(msg)}

/* ---------- toast ---------- */
let tt;function toast(m,lab,fn){const t=$('toast'),b=t.lastElementChild;t.firstElementChild.textContent=m;b.hidden=!lab;b.textContent=lab||'';b.onclick=()=>{t.hidden=true;fn()};t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,lab?9000:4500)}

/* ---------- static controls ---------- */
const svg=p=>`<svg class="i"><path d="${p}"/></svg>`;
const TABS=[['kanvas','Kanvas','M3 3h14v14H3zM3 8h14M8 3v14'],['foto','Foto','M2 4h16v12H2zM2 14l5-5 4 4 2-2 5 4M13 7h.01'],['teks','Teks','M4 5V3h12v2M10 3v14M7 17h6'],['dekor','Dekorasi','M10 17S2 12 2 7a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z'],['benang','Benang','M5 3h10M5 17h10M6 3v14M14 3v14M6 7l8 2M6 11l8 2'],['proyek','Proyek','M2 5h6l2 2h8v9H2z']];
$('tabs').innerHTML=TABS.map(([k,n,p])=>`<button role="tab" data-t="${k}">${svg(p)}${n}</button>`).join('');
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;$('panel').scrollTop=0;sync()}};
const sizes=()=>$('size').innerHTML=Object.entries(SIZES).map(([k,[w,h]])=>`<option value="${k}">${k} (${num(w/10)} × ${num(h/10)} cm)</option>`).join('');sizes();
const KO='<svg class="i"><path d="M3 3h14v14H3zM10 3v14M3 10h14"/></svg>',SI='<svg class="i"><path stroke-width="3" d="M4 4l12 12M16 4 4 16"/></svg>';
const TOOLS=[['move','Pindah','M10 2v16M2 10h16M7 5l3-3 3 3M7 15l3 3 3-3M5 7l-3 3 3 3M15 7l3 3-3 3'],['pen','Warnai kotak','M3 17l1-4L14 3l3 3L7 16z'],['fill','Isi area','M9 3l7 7-6 6-7-7zM9 3 7 1M17 13s2 2 2 3.500a1.500 1.500 0 0 1-3 0c0-1.500 1-3.500 1-3.500z'],['erase','Hapus kotak','M8 17 3 12 12 3l5 5-9 9zM7 8l5 5M8 17h9'],['pick','Ambil warna','M12 5l3 3M3 17l1-4 7-7 3 3-7 7zM12 5l2-2a2 2 0 0 1 3 3l-2 2']];
$('tools').innerHTML=TOOLS.map(([k,n,p])=>`<button class="ic" data-k="${k}" aria-label="${n}" title="${n}">${svg(p)}</button>`).join('')+`<button id="curb" title="Warna benang aktif"></button><i></i><span class="seg"><button data-v="k">${KO}Kotak</button><button data-v="x">${SI}Silang</button></span><button id="gt">Grid</button><i></i><button class="ic" data-z="-1" aria-label="Perkecil tampilan">−</button><button data-z="0" title="Pas layar" id="zz"></button><button class="ic" data-z="1" aria-label="Perbesar tampilan">+</button>`;
const setZoom=z=>{zoom=Math.max(.5,Math.min(8,z));$('zz').textContent=Math.round(zoom*100)+'%';draw()};setTimeout(()=>setZoom(1));
$('tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.k){tool=d.k;if(tool==='pen'||tool==='fill')sel=null;sync()}else if(d.v){S.view=d.v;act()}else if(b.id==='gt'){S.grid=!S.grid;act()}else if(b.id==='curb'){tab='benang';sync()}else if(d.z)setZoom(d.z==='0'?1:zoom*(d.z>0?1.3:1/1.3))};
const OB=[['l','Rata kiri','M3 2v16M6 6h11M6 13h7'],['c','Rata tengah','M10 2v16M4 6h12M6 13h8'],['r','Rata kanan','M17 2v16M3 6h11M7 13h7'],['t','Ke atas kanvas','M2 3h16M6 6v11M13 6v7'],['m','Tengah vertikal','M2 10h16M6 4v12M13 6v8'],['b','Ke bawah kanvas','M2 17h16M6 3v11M13 7v7'],['up','Bawa ke depan','M7 7h10v10H7zM3 13V3h10'],['dn','Kirim ke belakang','M3 3h10v10H3zM17 7v10H7'],['dup','Gandakan','M7 7h10v10H7zM3 13V3h10M12 10v4M10 12h4'],['del','Hapus','M3 5h14M8 5V3h4v2M5 5l1 12h8l1-12']];
$('ob').innerHTML='<small id="on"></small>'+OB.map(([k,n,p],i)=>(i===6?'<i></i>':'')+`<button class="ic" data-o="${k}" aria-label="${n}" title="${n}">${svg(p)}</button>`).join('')+`<span id="rotf"><i></i><button class="ic" data-o="rot" aria-label="Putar 90°" title="Putar 90°">${svg('M15 6a6.500 6.500 0 1 0 1.500 5M16 2v4.500h-4.500')}</button><input id="rot" type="number" step="5" aria-label="Putar (derajat)" title="Putar (derajat)"><span>°</span></span>`;
const setRot=(o,v)=>{v=((Math.round(v)%360)+360)%360;if(v)o.rot=v;else delete o.rot;if(!isFree(o)){o.x=Math.round(o.x);o.y=Math.round(o.y)}};
$('rot').oninput=e=>{const o=obj(),v=parseFloat(e.target.value);if(o?.t==='icon'&&!isNaN(v)){setRot(o,v);act()}};$('rot').onblur=e=>e.target.value=obj()?.rot||0;
$('ob').onclick=e=>{const b=e.target.closest('button'),o=obj();if(!b||!o)return;const k=b.dataset.o;
 if('lcrtmb'.includes(k)){if(o.t==='text'&&'lcr'.includes(k))o.align=k;alignObj(o,k)}
 else if(k==='rot'){if(o.t!=='icon')return;setRot(o,(o.rot||0)+90)}else if(k==='del'){remove();return}else if(k==='dup'){const n=clone(o);n.id=uid();n.x+=2;n.y+=2;S.objs.push(n);sel=n.id}
 else{S.objs=S.objs.filter(q=>q!==o);k==='up'?S.objs.push(o):S.objs.unshift(o)}act()};
function remove(){if(!sel)return;S.objs=S.objs.filter(o=>o.id!==sel);sel=null;act();toast('Dihapus.','Urungkan',()=>go(hist,fut))}
$('undo').onclick=()=>go(hist,fut);$('redo').onclick=()=>go(fut,hist);$('save').onclick=save;
$('pname').onchange=e=>{S.name=e.target.value.trim()||tr('Proyek tanpa nama');act()};

/* kanvas */
const resize=f=>{const a=dim();f();const b=dim();S.objs.forEach(o=>{const p=o.t==='photo';o.x+=p?(b.w-a.w)/2:Math.round((b.c-a.c)/2);o.y+=p?(b.h-a.h)/2:Math.round((b.r-a.r)/2)});act()};
$('size').onchange=e=>resize(()=>S.size=e.target.value);$('land').onclick=()=>S.land||resize(()=>S.land=true);$('port').onclick=()=>S.land&&resize(()=>S.land=false);
$('grid').onchange=e=>{S.grid=e.target.checked;act()};
$('wmt').onchange=e=>{wmText=e.target.value.trim()||'enchantique.craft';put('kv','wm',{t:wmText});if(C.ready)C.db.doc('settings/main').set({wm:wmText}).catch(()=>{});pview()};
$('clrp').onclick=()=>{S.paint={};act();toast('Warna manual dihapus.','Urungkan',()=>go(hist,fut))};$('clra').onclick=()=>{S.paint={};S.objs=[];sel=null;act();toast('Kanvas dikosongkan.','Urungkan',()=>go(hist,fut))};

/* foto */
$('phb').onclick=()=>$('phf').click();
const curPhoto=()=>{const o=obj();return o?.t==='photo'?o:S.objs.find(q=>q.t==='photo')};
$('phf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let c;const u=URL.createObjectURL(f);try{c=await toCanvas(u)}catch{toast('File ini tidak bisa dibaca. Pakai JPG atau PNG.');return}finally{URL.revokeObjectURL(u)}
 const id=uid();imgs.set(id,c);const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));put('ph',id,bl);
 let o=obj()?.t==='photo'?obj():S.objs.find(q=>q.t==='photo'&&!q.src);const isNew=!o;if(!o){o={id:uid(),t:'photo',x:0,y:0,w:89,h:64,fit:'2R'};S.objs.unshift(o)}
 o.src=id;delete o.asset;o.fx=o.fy=.5;const cx=o.x+o.w/2,cy=o.y+o.h/2;if(o.fit!=='C')orient(o,c.width>=c.height);o.x=cx-o.w/2;o.y=cy-o.h/2;if(isNew){alignObj(o,'c');alignObj(o,'m')}sel=o.id;act()};
const orient=(o,l)=>{if((o.w>o.h)!==l)[o.w,o.h]=[o.h,o.w]};
const reW=(o,f)=>{const cx=o.x+o.w/2,cy=o.y+o.h/2;f();o.x=cx-o.w/2;o.y=cy-o.h/2;sel=o.id;act()};
$('pho').onclick=e=>{const k=e.target.dataset?.fit,o=curPhoto();if(!k||!o)return;reW(o,()=>{const l=o.w>=o.h;o.fit=k;if(FIT[k]){[o.w,o.h]=FIT[k];orient(o,l)}});if(k==='C')$('phw').focus()};
$('phr').onclick=()=>{const o=curPhoto();o&&reW(o,()=>[o.w,o.h]=[o.h,o.w])};
for(const [i,k] of[['phw','w'],['phh','h']])$(i).onchange=e=>{const o=curPhoto(),v=+e.target.value;if(o&&v>=1&&v<=29)reW(o,()=>{o[k]=Math.round(v*100)/10;o.fit='C'});else sync()};
for(const [i,k] of[['phx','fx'],['phy','fy']]){$(i).oninput=e=>{const o=curPhoto();if(o){o[k]=+e.target.value;draw()}};$(i).onchange=()=>act()}

/* teks */
let ft='1',fo={num:'',sp:0,lh:1};
$('fonts').innerHTML=Object.keys(FN).map(f=>`<button data-f="${f}"><canvas></canvas>${FN[f]}</button>`).join('');
let fk;function fprev(tx){const w=(tx?tx.text:'').split('\n').find(l=>l.trim())?.trim().slice(0,22)||'';if(w===fk)return;fk=w;
 $('fonts').querySelectorAll('button').forEach(b=>{const f=b.dataset.f,def=isNum(f)?'1234567890':f==='5'?'A B C D E':f<3?'Aa Bb Cc 123':'abcdefg 123',t=isNum(f)?w.replace(/\D/g,''):w;let v=cells(T(t||def,f,{}));if(!v.c.length)v=cells(T(def,f,{}));const p=4,c=b.firstChild;c.width=(v.x1+1)*p;c.height=(v.y1-v.y0+1)*p;const g=c.getContext('2d');g.fillStyle='#9b3d48';v.c.forEach(([x,y])=>g.fillRect(x*p,(y-v.y0)*p,p-.6,p-.6))})}
function edit(f,keep){let o=obj();if(o?.t!=='text')return;const a=cells(o),w0=a.x1+1,had=a.c.length;f(o);if(!keep)o.cut={};const w1=cells(o).x1+1;if(!had)alignObj(o,'c');else if(o.align==='c')o.x+=Math.round((w0-w1)/2);else if(o.align==='r')o.x+=w0-w1;act()}
$('txt').oninput=e=>{const v=e.target.value;let o=obj();if(o?.t!=='text'){if(!v)return;const D=dim();o=T(v,ft,{...fo,pal:[cur],y:Math.round(D.r/2)+3});S.objs.push(o);sel=o.id;slot=0;alignObj(o,'c');act();return}
 if(!v){S.objs=S.objs.filter(q=>q!==o);sel=null;act();return}edit(o=>o.text=v)};
$('fonts').onclick=e=>{const b=e.target.closest('button');if(!b)return;ft=b.dataset.f;edit(o=>o.font=ft);sync()};
$('num').onchange=e=>{fo.num=e.target.value;edit(o=>o.num=fo.num)};
for(const k of['sp','lh'])$(k).oninput=e=>{const v=parseInt(e.target.value);if(!isNaN(v)&&Math.abs(v)<21){fo[k]=v;edit(o=>o[k]=v)}};
$('tnew').onclick=()=>{sel=null;sync();$('txt').value='';$('txt').focus()};

/* ikon */
function iconCv(i,view,p=6){const c=document.createElement('canvas');c.width=i.w*p+4;c.height=i.h*p+4;const g=c.getContext('2d');for(let n=0;n<i.d.length;n++)if(i.d[n]!=='.')drawCell(g,2+n%i.w*p,2+(n/i.w|0)*p,p,HEX[i.pal[parseInt(i.d[n],36)]],view);return c}
const kind=i=>i.kind||'gambar',isLib=()=>tab==='dekor';
const XI='<svg class="i" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5 5 15"/></svg>',PE='<svg class="i" viewBox="0 0 20 20"><path d="M3 17l1-4L14 3l3 3L7 16z"/></svg>',nm=i=>PF.names[i.id]||(ICONS.includes(i)?tr(i.name):i.name);
let libk;function lib(){if(!isLib()||document.querySelector('#lib .rn'))return;$('gen').hidden=!G;$('lrs').hidden=!PF.hide.length;const k=JSON.stringify([S.view,window.XL.en,PF.hide,PF.names,myIcons.map(i=>[i.id,i.name,i.kind,i.d])]);if(k===libk)return;libk=k;shelf('ikon',$('libi'));shelf('gambar',$('libg'))}
function place(i){const D=dim(),o=icon(i,Math.round((D.c-i.w)/2),Math.round((D.r-i.h)/2));S.objs.push(o);sel=o.id;slot=0;cur=o.pal[0];tool='move';act()}
function shelf(kd,L){const ic=kd==='ikon';L.textContent='';
 const A=[...myIcons,...ICONS.filter(i=>!PF.hide.includes(i.id))].filter(i=>kind(i)===kd);if(!A.length)L.innerHTML='<p class="mute" style="grid-column:1/-1">Belum ada. Klik tombol di atas untuk membuatnya.</p>';
 A.forEach(i=>{const d=document.createElement('div'),b=document.createElement('button'),n=ic?52:108,bi=ICONS.includes(i);let t=nm(i);b.className='a';b.append(iconCv(i,S.view,Math.max(3,Math.min(8,n/Math.max(i.w,i.h)|0))));b.onclick=()=>place({...i,name:t});
  const x=document.createElement('button');x.className='x';x.innerHTML=XI;x.title='Hapus';x.onclick=()=>{if(bi){PF.hide.push(i.id);pref();lib()}else dropIcon(i);toast('"'+t+'" dihapus dari koleksi.','Urungkan',()=>{if(bi){PF.hide=PF.hide.filter(q=>q!==i.id);pref();lib()}else keepIcon(i)})};
  const r=document.createElement('button'),s=document.createElement('span');r.className='n';r.title='Ganti nama';s.dataset.u='';r.innerHTML=PE;r.prepend(s);const lab=()=>{s.textContent=t;b.setAttribute('aria-label',t);x.setAttribute('aria-label','Hapus '+t+' dari koleksi');r.setAttribute('aria-label','Ganti nama '+t);ed?.setAttribute('aria-label','Ubah kotak '+t)};let ed=null;if(!bi){ed=document.createElement('button');ed.className='e';ed.title='Ubah kotak';ed.innerHTML='<svg class="i" viewBox="0 0 20 20"><path d="M3 3h14v14H3zM10 3v14M3 10h14"/></svg>';ed.onclick=()=>maker({...i,name:t})}lab();
  r.onclick=()=>{const f=document.createElement('input');f.className='rn';f.maxLength=40;f.value=t;f.setAttribute('aria-label','Nama');let done=false;const end=ok=>{if(done)return;done=true;const v=f.value.trim();if(ok&&v&&v!==t){i=rename(i,v);t=v;lab()}f.replaceWith(r)};f.onblur=()=>end(true);f.onkeydown=e=>{if(e.key==='Enter')end(true);else if(e.key==='Escape')end(false)};r.replaceWith(f);f.focus();f.select()};
  d.append(b,r,x);ed&&d.append(ed);L.append(d)})}
function rename(i,v){if(ICONS.includes(i)){PF.names[i.id]=v;pref();return i}i=strip({...i,name:v});myIcons=myIcons.map(q=>q.id===i.id?i:q);if(C.ready)C.db.doc('icons/'+i.id).set(i).catch(()=>toast('Disimpan di browser ini saja.'));else put('ic',i.id,i);return i}
$('lrs').onclick=()=>{PF.hide=[];pref();lib()};
const strip=({id,name,w,h,pal,d,kind})=>({id,name,w,h,pal,d,kind:kind||'gambar'});
function dropIcon(i){myIcons=myIcons.filter(q=>q.id!==i.id);del('ic',i.id);if(C.ready)C.db.doc('icons/'+i.id).delete().catch(()=>toast('Belum terhapus online.'));lib()}
async function keepIcon(i){i=strip(i);myIcons=[i,...myIcons.filter(q=>q.id!==i.id)];lib();if(C.ready)try{await C.db.doc('icons/'+i.id).set(i);return}catch{toast('Disimpan di browser ini saja.')}await put('ic',i.id,i)}
const lab=(r,g,b)=>{const f=[r,g,b].map(v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92}),t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,x=t((.4124*f[0]+.3576*f[1]+.1805*f[2])/.9505),y=t(.2126*f[0]+.7152*f[1]+.0722*f[2]),z=t((.0193*f[0]+.1192*f[1]+.9505*f[2])/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
const dE=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const DL=DMC.map(([c,,h])=>[c,lab(...[0,2,4].map(i=>parseInt(h.substr(i,2),16)))]);
function d00([L1,a1,b1],[L2,a2,b2]){const R=Math.PI/180,Cb=(Math.hypot(a1,b1)+Math.hypot(a2,b2))/2,G0=.5*(1-Math.sqrt(Cb**7/(Cb**7+25**7))),x1=a1*(1+G0),x2=a2*(1+G0),c1=Math.hypot(x1,b1),c2=Math.hypot(x2,b2),h=(b,a)=>a||b?(Math.atan2(b,a)/R+360)%360:0,h1=h(b1,x1),h2=h(b2,x2);let dh=h2-h1,hm=(h1+h2)/2;if(!c1||!c2){dh=0;hm=h1+h2}else if(Math.abs(dh)>180){dh+=dh>0?-360:360;hm+=hm<180?180:-180}
 const Lm=(L1+L2)/2,Cm=(c1+c2)/2,dH=2*Math.sqrt(c1*c2)*Math.sin(dh/2*R),t=1-.17*Math.cos((hm-30)*R)+.24*Math.cos(2*hm*R)+.32*Math.cos((3*hm+6)*R)-.2*Math.cos((4*hm-63)*R),l=(L2-L1)/(1+.015*(Lm-50)**2/Math.sqrt(20+(Lm-50)**2)),c=(c2-c1)/(1+.045*Cm),H=dH/(1+.015*Cm*t),rt=-2*Math.sqrt(Cm**7/(Cm**7+25**7))*Math.sin(60*R*Math.exp(-(((hm-275)/25)**2)));return Math.sqrt(Math.max(0,l*l+c*c+H*H+rt*c*H))}
const nearest=l=>DL.reduce((a,b)=>{const d=d00(b[1],l);return d<a[1]?[b[0],d]:a},['',1e9])[0];
function period(sig){const n=sig.length;let tot=0;const m=sig.reduce((a,b)=>a+b,0)/n;const s=sig.map(v=>{v-=m;tot+=Math.abs(v);return v});if(!tot)return null;const R=[];let mx=0;
 for(let p=5;p<=n/4;p+=p<20?.02:.06){let a=0,b=0,w=2*Math.PI/p;for(let i=0;i<n;i++){a+=s[i]*Math.cos(w*i);b-=s[i]*Math.sin(w*i)}const v=Math.hypot(a,b)/tot;R.push([p,v,a,b]);mx=Math.max(mx,v)}
 let i=R.length-1;while(R[i][1]<mx*.82)i--;while(i>0&&R[i-1][1]>R[i][1])i--;const[p,v,a,b]=R[i];return{p,v,o:((-Math.atan2(b,a)/(2*Math.PI)*p+.5)%p+p)%p}}
let G=null;
function analyse(){const im=G.im,f=Math.min(1,700/Math.max(im.width,im.height)),W=im.width*f|0,H=im.height*f|0,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data;
 const L=new Float32Array(W*H);for(let i=0;i<W*H;i++){const a=d[i*4+3]/255;L[i]=(.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2])*a+255*(1-a)}
 const X=new Array(W-1).fill(0),Y=new Array(H-1).fill(0);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(x<W-1)X[x]+=Math.abs(L[i]-L[i+1]);if(y<H-1)Y[y]+=Math.abs(L[i]-L[i+W])}
 const px=W>24?period(X):null,py=H>24?period(Y):null;G.scan={W,H,d,px,py,ok:!!px&&!!py&&px.v>.3&&py.v>.3&&Math.abs(px.p-py.p)<px.p*.08}}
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
 const ic=G.kind==='ikon',code=ctr.map(c=>ic?MAROON:nearest(c)),pal=[];let idx=cell.map(v=>{if(!v)return-1;let b=0;ctr.forEach((c,i)=>{if(dE(c,v)<dE(ctr[b],v))b=i});let k=pal.indexOf(code[b]);if(k<0)k=pal.push(code[b])-1;return k});
 let a=cols,b=-1,t=rows,u=-1;idx.forEach((v,i)=>{if(v<0)return;const x=i%cols,y=i/cols|0;a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);u=Math.max(u,y)});
 if(b<0){G.out=null}else{const w=b-a+1,h=u-t+1;let d='';for(let y=t;y<=u;y++)for(let x=a;x<=b;x++){const v=idx[y*cols+x];d+=v<0?'.':v.toString(36)}G.out={w,h,pal,d,orig:d}}
 $('gwf').hidden=grid;$('gi').textContent=G.out?(grid?'Pola kotak terbaca: ':'Gambar biasa: ')+G.out.w+' × '+G.out.h+' kotak, '+pal.length+' warna':'Tidak ada kotak yang terbaca. Coba matikan "Hapus latar belakang".';$('gs').disabled=!G.out;$('gpal').innerHTML=pal.map(c=>`<span><i style="background:${HEX[c]}"></i>${c}</span>`).join('');gprev()}
function gprev(){const c=$('gp'),o=G.out;c.hidden=!o;if(!o)return;const p=G.p=Math.max(6,Math.min(24,Math.floor(600/(o.w*2+3))));c.width=(o.w*2+3)*p;c.height=(o.h+2)*p;const g=c.getContext('2d');g.strokeStyle='#e6d3d6';for(let x=0;x<=o.w;x++){g.beginPath();g.moveTo((x+1)*p,p);g.lineTo((x+1)*p,(o.h+1)*p);g.stroke()}for(let y=0;y<=o.h;y++){g.beginPath();g.moveTo(p,(y+1)*p);g.lineTo((o.w+1)*p,(y+1)*p);g.stroke()}
 for(let i=0;i<o.d.length;i++)if(o.d[i]!=='.'){const h=HEX[o.pal[parseInt(o.d[i],36)]],x=i%o.w,y=i/o.w|0;drawCell(g,(x+1)*p,(y+1)*p,p,h,'k');drawCell(g,(x+o.w+2)*p,(y+1)*p,p,h,'x')}}
$('gp').onclick=e=>{const c=$('gp'),r=c.getBoundingClientRect(),o=G.out,x=Math.floor((e.clientX-r.left)*c.width/r.width/G.p)-1,y=Math.floor((e.clientY-r.top)*c.height/r.height/G.p)-1;if(x<0||y<0||x>=o.w||y>=o.h)return;const i=y*o.w+x,n=o.d[i]!=='.'?'.':o.orig[i]!=='.'?o.orig[i]:'0';o.d=o.d.slice(0,i)+n+o.d.slice(i+1);gprev()};
$('gob').onclick=()=>$('gf').click();$('gx').onclick=()=>{G=null;lib()};
$('gf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f);const kd=$('gk').value;try{G={im:await toCanvas(u),kind:kd}}catch{toast('File ini tidak bisa dibaca. Pakai JPG atau PNG.');return}finally{URL.revokeObjectURL(u)}$('gn').value=f.name.replace(/\.\w+$/,'').slice(0,40);$('gm').value='auto';{const c=document.createElement('canvas'),q=192/Math.max(G.im.width,G.im.height);c.width=Math.max(1,G.im.width*q);c.height=Math.max(1,G.im.height*q);c.getContext('2d').drawImage(G.im,0,0,c.width,c.height);$('goi').src=c.toDataURL()}gkind();lib();lbl();analyse();generate()};
const gkind=()=>{const ic=G.kind==='ikon';$('gw').value=ic?10:40;$('gc').value=ic?1:12;$('gcf').hidden=ic};
$('gk').onchange=e=>{if(G){G.kind=e.target.value;gkind();lbl();generate()}};
const lbl=()=>{$('gwl').textContent=$('gw').value;$('gcl').textContent=$('gc').value};
for(const i of['gm','gw','gc','gb'])$(i).oninput=()=>{lbl();G&&generate()};
$('gs').onclick=()=>{const o=G.out;if(!/[^.]/.test(o.d))return;keepIcon({id:uid(),name:$('gn').value.trim()||tr('Tanpa nama'),w:o.w,h:o.h,pal:o.pal,d:o.d,kind:G.kind});G=null;lib();toast('Tersimpan di koleksi.')};

/* benang */
const dark=h=>{const l=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return l[0]*.3+l[1]*.59+l[2]*.11<140};
const dbtn=(c,t)=>`<button class="d" data-c="${esc(c)}" title="DMC ${esc(c)} ${esc(NAME[c]||'')}" aria-pressed="${c===cur}" style="background:${HEX[c]};color:${dark(HEX[c]||'#000000')?'#fff':'#2a1015'}">${esc(t??c)}</button>`;
const hue=DMC.map(([c],i)=>{const l=DL[i][1],s=Math.hypot(l[1],l[2]);return{c,k:s<7?1e4-l[0]:((Math.atan2(l[2],l[1])*180/Math.PI+375)%360/18|0)*1e3+(100-l[0])}}).sort((a,b)=>a.k-b.k).map(v=>v.c);
let dq=null;function dmcList(){const q=$('q').value.trim().toLowerCase(),k=q+'|'+cur;if(k===dq)return;dq=k;$('dmc').innerHTML=hue.filter(c=>!q||c.toLowerCase().startsWith(q)||NAME[c].toLowerCase().includes(q)).map(c=>dbtn(c)).join('')||'<p>Tidak ada yang cocok.</p>'}
$('q').oninput=dmcList;
const used=c=>{PF.rec=[c,...PF.rec.filter(x=>x!==c)].slice(0,12);pref()};
const pickC=c=>{cur=c;used(c);const o=obj();if(o&&o.pal){o.pal[Math.min(slot,o.pal.length-1)]=c;act()}else{later();sync()}};
$('curd').onclick=e=>{if(!e.target.closest('#fav'))return;const on=PF.fav.includes(cur);PF.fav=on?PF.fav.filter(c=>c!==cur):[...PF.fav,cur];pref();sync()};
for(const i of['dmc','used','favs','recs'])$(i).onclick=e=>{const b=e.target.closest('[data-c]');b&&pickC(b.dataset.c)};
$('slots').onclick=e=>{const b=e.target.closest('[data-s]');if(b){slot=+b.dataset.s;cur=obj().pal[slot];sync()}};

/* gambar sendiri: kanvas mini */
const mNew=()=>({id:null,w:15,h:15,m:{},c:MAROON,u:[],r:[]});let M=mNew(),mDraft=null,mTool='pen',mPx=20,mDown=null;
$('mt').innerHTML=TOOLS.filter(t=>t[0]!=='move').map(([k,n,p])=>`<button class="ic" data-mt="${k}" aria-label="${n}" title="${n}">${svg(p)}</button>`).join('')+`<i></i><button class="ic" id="mu" aria-label="Urungkan" title="Urungkan (Ctrl+Z)">${svg('M8 5 4 9l4 4M4 9h8a5 5 0 0 1 0 10h-3')}</button><button class="ic" id="mre" aria-label="Ulangi" title="Ulangi (Ctrl+Y)">${svg('m12 5 4 4-4 4M16 9H8a5 5 0 0 0 0 10h3')}</button>`;
function maker(i){if(M&&!M.id)mDraft=M;if(i){M={...mNew(),id:i.id,w:Math.min(60,Math.max(3,i.w)),h:Math.min(60,Math.max(3,i.h)),c:i.pal[0]};for(let n=0;n<i.d.length;n++)if(i.d[n]!=='.')M.m[n%i.w+','+(n/i.w|0)]=i.pal[parseInt(i.d[n],36)];$('mn').value=i.name;$('mk').value=kind(i)}
 else{const back=!!M.id;M=mDraft||mNew();if(back||!Object.keys(M.m).length){$('mn').value=M.n||'';$('mk').value=M.k||'ikon'}}
 mTool='pen';$('ms').value='';$('mm').hidden=true;$('mdh').textContent=i?'Ubah motif':'Gambar sendiri';$('md').showModal();msync();mall()}
const mpal=()=>[...new Set([M.c,...Object.values(M.m),...PF.fav,...PF.rec,MAROON,'321','700','820','310','Blanc'])].filter(c=>HEX[c]).slice(0,18);
const mbtn=c=>`<button class="d" data-mc="${esc(c)}" title="DMC ${esc(c)} ${esc(NAME[c])}" aria-pressed="${c===M.c}" style="background:${HEX[c]};color:${dark(HEX[c])?'#fff':'#2a1015'}">${esc(c)}</button>`;
function mall(){const q=$('ms').value.trim().toLowerCase();$('ma').innerHTML=hue.filter(c=>!q||c.toLowerCase().startsWith(q)||NAME[c].toLowerCase().includes(q)).map(mbtn).join('')||'<small style="grid-column:1/-1">Tidak ada yang cocok.</small>'}
function mout(){const C0=Object.entries(M.m).map(([k,c])=>[...k.split(',').map(Number),c]).filter(([x,y])=>x<M.w&&y<M.h);if(!C0.length)return null;const X=C0.map(c=>c[0]),Y=C0.map(c=>c[1]),x0=Math.min(...X),y0=Math.min(...Y),w=Math.max(...X)-x0+1,h=Math.max(...Y)-y0+1,pal=[],d=Array(w*h).fill('.');C0.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);for(const[x,y,c]of C0){let k=pal.indexOf(c);if(k<0)k=pal.push(c)-1;d[(y-y0)*w+x-x0]=k.toString(36)}return{w,h,pal,d:d.join('')}}
function mdraw(){const c=$('mc'),W=$('mw'),r=Math.min(devicePixelRatio||1,2);mPx=Math.max(9,Math.min(38,Math.floor(Math.min((W.clientWidth-22)/M.w,(W.clientHeight-22)/M.h))));const p=mPx,w=M.w*p+1,h=M.h*p+1;c.width=w*r;c.height=h*r;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(r,r);g.fillStyle='#fff';g.fillRect(0,0,w,h);
 for(const k in M.m){const[x,y]=k.split(',').map(Number);if(x<M.w&&y<M.h){g.fillStyle=HEX[M.m[k]];g.fillRect(x*p,y*p,p+1,p+1)}}
 for(let v=0;v<2;v++)for(let i=0;i<=(v?M.h:M.w);i++){g.strokeStyle=i%5?'#8b767b55':'#6b565baa';g.lineWidth=1;g.beginPath();v?(g.moveTo(0,i*p+.5),g.lineTo(w,i*p+.5)):(g.moveTo(i*p+.5,0),g.lineTo(i*p+.5,h));g.stroke()}}
function msync(){mdraw();document.querySelectorAll('[data-mt]').forEach(b=>pr(b,b.dataset.mt===mTool));$('mu').disabled=!M.u.length;$('mre').disabled=!M.r.length;setv('mx',M.w);setv('my',M.h);
 $('mcur').firstChild.style.background=HEX[M.c];$('mcur').lastChild.textContent='Warna: DMC '+M.c;$('mq').innerHTML=mpal().map(mbtn).join('');$('ma').querySelectorAll('[data-mc]').forEach(b=>pr(b,b.dataset.mc===M.c));
 const o=mout();$('mp').replaceChildren(...(o&&o.pal.length<=36?[iconCv(o,'x',Math.max(4,Math.min(12,200/Math.max(o.w,o.h)|0)))]:[]));if(o)$('mm').hidden=true}
const snap=()=>{M.u.push(JSON.stringify(M.m));if(M.u.length>100)M.u.shift();M.r=[]},mgo=(a,b)=>{if(!a.length)return;b.push(JSON.stringify(M.m));M.m=JSON.parse(a.pop());msync()};
$('mob').onclick=()=>maker();$('mu').onclick=()=>mgo(M.u,M.r);$('mre').onclick=()=>mgo(M.r,M.u);
$('mt').addEventListener('click',e=>{const b=e.target.closest('[data-mt]');if(b){mTool=b.dataset.mt;msync()}});
for(const i of['mq','ma'])$(i).onclick=e=>{const b=e.target.closest('[data-mc]');if(b){M.c=b.dataset.mc;used(M.c);if(mTool==='erase'||mTool==='pick')mTool='pen';msync()}};
$('ms').oninput=mall;for(const[i,k]of[['mx','w'],['my','h']])$(i).onchange=e=>{const v=Math.round(+e.target.value);if(v>=3)M[k]=Math.min(60,v);e.target.value=M[k];msync();const lost=Object.keys(M.m).some(q=>{const[x,y]=q.split(',');return x>=M.w||y>=M.h});$('mm').hidden=!lost;if(lost)$('mm').textContent='Kotak di luar ukuran ini tidak ikut tersimpan.'};
const mcell=e=>{const r=$('mc').getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/mPx),y=Math.floor((e.clientY-r.top)/mPx);return x<0||y<0||x>=M.w||y>=M.h?null:[x,y]},mput=(x,y)=>{if(mTool==='pen')M.m[x+','+y]=M.c;else delete M.m[x+','+y]};
$('mc').onpointerdown=e=>{if(e.button||mDown)return;const c=mcell(e);if(!c)return;e.preventDefault();const k=c.join();
 if(mTool==='pick'){if(M.m[k]){M.c=M.m[k];mTool='pen';msync()}return}
 if(mTool==='fill'){const s=M.m[k];if(s===M.c)return;snap();const q=[c],seen=new Set([k]);while(q.length){const[x,y]=q.pop();M.m[x+','+y]=M.c;for(const[u,v]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const j=u+','+v;if(u<0||v<0||u>=M.w||v>=M.h||seen.has(j)||M.m[j]!==s)continue;seen.add(j);q.push([u,v])}}msync();return}
 snap();mDown={c,id:e.pointerId};$('mc').setPointerCapture(e.pointerId);mput(...c);mdraw()};
$('mc').onpointermove=e=>{if(!mDown||e.pointerId!==mDown.id)return;const c=mcell(e);if(!c){mDown.c=null;return}stroke(mDown.c||c,c,mput);mDown.c=c;mdraw()};
$('mc').onpointerup=$('mc').onpointercancel=e=>{if(mDown?.id!==e.pointerId)return;mDown=null;if(M.u.at(-1)===JSON.stringify(M.m))M.u.pop();msync()};
$('mcl').onclick=()=>{if(Object.keys(M.m).length){snap();M.m={};msync()}};$('mxx').onclick=()=>$('md').close();
$('md').onclose=()=>{M.n=$('mn').value;M.k=$('mk').value};$('md').onkeydown=e=>{if(!(e.ctrlKey||e.metaKey)||e.target.closest('input'))return;const k=e.key.toLowerCase();if(k==='z'||k==='y'){e.preventDefault();k==='y'||e.shiftKey?mgo(M.r,M.u):mgo(M.u,M.r)}};
$('mok').onclick=()=>{const o=mout(),bad=!o?'Belum ada kotak yang diisi. Pilih warna, lalu gambar di kanvas mini.':o.pal.length>36?'Terlalu banyak warna. Maksimal 36 warna.':'';$('mm').hidden=!bad;$('mm').textContent=bad;if(bad)return;
 const i={id:M.id||uid(),name:$('mn').value.trim()||tr('Tanpa nama'),kind:$('mk').value,...o};keepIcon(i);$('md').close();if(!M.id)mDraft=null;M=mDraft||mNew();$('mn').value=M.n||'';$('mk').value=M.k||'ikon';toast('Tersimpan di koleksi.','Taruh di kanvas',()=>place(i))};
new ResizeObserver(()=>$('md').open&&mdraw()).observe($('mw'));

/* proyek */
function list(){const L=$('plist');L.textContent='';projects.sort((a,b)=>b.updated-a.updated);if(!projects.length)L.innerHTML='<p class="mute">Belum ada proyek tersimpan. Klik Simpan di atas.</p>';
 projects.forEach(p=>{const d=document.createElement('div');d.className='pj'+(p.id===S.id?' on':'');d.innerHTML=`<button class="im"><img alt=""></button><div class="tx"><b><span data-u></span> <span></span></b><small>${new Date(p.updated).toLocaleString(window.XL.en?'en-US':'id-ID',{dateStyle:'medium',timeStyle:'short'})}</small></div><div class="ac"><button>Buka</button><button>Hapus</button></div>`;{const[u,v]=d.querySelectorAll('b span');u.textContent=p.name;v.textContent=p.id===S.id?'(terbuka)':''}const[z,a,b]=d.querySelectorAll('button');z.setAttribute('aria-label','Buka '+p.name);b.setAttribute('aria-label','Hapus '+p.name);thumbFor(p,d.querySelector('img'));
 z.onclick=a.onclick=()=>{const old=clone(S),was=dirty;let n;try{n=JSON.parse(p.data)}catch{toast('Proyek ini rusak dan tidak bisa dibuka.');return}load(n);if(was)toast('Proyek sebelumnya belum disimpan.','Kembali',()=>{load(old);dirty=true;sync()})};
 b.onclick=()=>{projects=projects.filter(q=>q!==p);list();del('pr',p.id);if(C.ready)priv().doc(p.id).delete().catch(()=>toast('Belum terhapus online.'));toast('"'+p.name+'" dihapus.','Urungkan',async()=>{await store(clone(p)).catch(()=>{});list()})};L.append(d)})}
/* cadangan */
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)});
$('bko').onclick=()=>busy($('bko'),async()=>{const pr=projects.map(({id,name,updated,data,thumb})=>({id,name,updated,data,thumb}));const now={id:S.id,name:S.name,updated:Date.now(),data:JSON.stringify(S),thumb:thumb(S)};if(dirty||!pr.some(p=>p.id===S.id)){const i=pr.findIndex(p=>p.id===S.id);i<0?pr.push(now):pr[i]=now}
 const ph={};let miss=0;for(const p of pr)for(const o of JSON.parse(p.data).objs)if(o.t==='photo'&&o.src&&!ph[o.src]){let b=await get('ph',o.src);if(!b&&o.asset)b=await fetch('/_blob/'+o.asset).then(r=>r.ok?r.blob():null).catch(()=>null);b?ph[o.src]=await b64(b):miss++}
 await give(tr('Cadangan Enchantique')+' '+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify({app:'enchantique',v:1,projects:pr,icons:myIcons.map(strip),prefs:PF,wm:wmText,photos:ph})],{type:'application/json'}));if(miss)toast(miss+' foto tidak ada di perangkat ini, jadi tidak ikut dicadangkan.')});
$('bki').onclick=()=>$('bkf').click();
$('bkf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let j;try{j=JSON.parse(await f.text());if(j.app!=='enchantique'||!Array.isArray(j.projects))throw 0}catch{toast('File ini bukan cadangan dari web ini.');return}
 try{for(const k in j.photos||{}){const[h,d]=j.photos[k].split(','),b=atob(d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);await put('ph',k,new Blob([u],{type:h.slice(5).split(';')[0]}))}
 for(const p of j.projects){JSON.parse(p.data);const c=projects.find(q=>q.id===p.id);if(!c||c.updated<p.updated)await store(p)}for(const i of j.icons||[])if(!myIcons.some(q=>q.id===i.id))await keepIcon(i);
 const q=j.prefs||{};for(const k of['fav','rec','hide'])PF[k]=[...new Set([...PF[k],...(q[k]||[])])];PF.names={...q.names,...PF.names};PF.rec=PF.rec.slice(0,12);pref();sync();toast(j.projects.length+' proyek dipulihkan.')}catch{toast('Sebagian cadangan gagal dipulihkan. Coba lagi.');sync()}};
$('pnew').onclick=()=>{const old=clone(S),was=dirty;load(blank());dirty=false;toast(was?'Proyek baru dibuat. Yang tadi belum disimpan.':'Proyek baru dibuat.',was?'Kembali':'',()=>{load(old);dirty=true;sync()})};
$('pdup').onclick=()=>{S.id=uid();S.name=(S.name+' '+tr('(salinan)')).slice(0,60);act();toast('Salinan dibuat. Klik Simpan untuk menyimpannya.')};

/* ---------- sync UI ---------- */
const setv=(i,v)=>{const e=$(i);if(document.activeElement!==e&&e.value!==String(v))e.value=v};const pr=(e,v)=>e.setAttribute('aria-pressed',!!v);
function sync(){draw();const o=obj(),D=dim(),tx=o?.t==='text'?o:null;
 document.querySelectorAll('[data-t]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.t===tab)});
 document.querySelectorAll('[data-p]').forEach(p=>p.hidden=!p.dataset.p.split(' ').includes(tab));
 setv('pname',S.name);if(!saving)$('sv').textContent=dirty?'Belum disimpan':'';
 $('undo').disabled=!hist.length;$('redo').disabled=!fut.length;
 document.querySelectorAll('[data-k]').forEach(b=>pr(b,b.dataset.k===tool));document.querySelectorAll('[data-v]').forEach(b=>pr(b,b.dataset.v===S.view));pr($('gt'),S.grid);
 $('curb').innerHTML=`<span class="sw" style="background:${HEX[cur]}"></span>DMC ${esc(cur)}`;
 $('on').textContent=o?(o.t==='text'?'Teks':o.t==='photo'?'Foto':o.name):tool==='move'?'Klik objek untuk memilih':'Mode '+TOOLS.find(t=>t[0]===tool)[1].toLowerCase();document.querySelectorAll('[data-o]').forEach(b=>b.disabled=!o);$('rotf').hidden=o?.t!=='icon';setv('rot',o?.rot||0);
 setv('size',S.size);pr($('land'),S.land);pr($('port'),!S.land);$('grid').checked=S.grid;
 const p=curPhoto();$('phb').textContent=p?.src?(o===p?'Ganti foto':'Tambah foto'):'Unggah foto';$('pho').hidden=!p;if(p){document.querySelectorAll('[data-fit]').forEach(b=>pr(b,b.dataset.fit===p.fit));setv('phw',p.w/10);setv('phh',p.h/10);setv('phx',p.fx);setv('phy',p.fy)}
 $('ttl').textContent=tx?'Ubah teks terpilih':'Ketik untuk menambah teks';if(tx||document.activeElement!==$('txt'))setv('txt',tx?tx.text:'');const F=tx?tx.font:ft;document.querySelectorAll('[data-f]').forEach(b=>pr(b,b.dataset.f===F));fprev(tx);$('numf').hidden=isNum(F);setv('num',tx?tx.num:fo.num);setv('sp',tx?tx.sp:fo.sp);setv('lh',tx?tx.lh:fo.lh);
 let w='';if(tx){const v=cells(tx);if(v.miss.length)w='Font ini tidak punya: '+v.miss.join(' ')+'. ';if(v.x1+1>D.c)w+=`Teks selebar ${v.x1+1} kotak, kanvas hanya ${D.c}. Pindahkan sebagian ke baris baru atau ganti ukuran kanvas.`}$('tw').hidden=!w;$('tw').textContent=w;
 const cn=counts(),n=cn.reduce((a,b)=>a+b[1],0),out=composite().out;
 $('st').innerHTML=`<span>${S.size}, ${num(D.w/10)} × ${num(D.h/10)} cm</span><span>${D.c} × ${D.r} kotak</span><span>${n} jahitan, ${cn.length} warna</span>`+(out?`<b>${out} jahitan keluar kanvas</b>`:'');
 if(tab==='benang'){const st=PF.fav.includes(cur);$('curd').innerHTML=`<span class="sw" style="background:${HEX[cur]}"></span><div>DMC ${esc(cur)}<br><small>${esc(NAME[cur])}</small></div><button id="fav" class="ic" aria-pressed="${st}" aria-label="${st?'Hapus dari favorit':'Jadikan favorit'}" title="${st?'Hapus dari favorit':'Jadikan favorit'}">${svg('M10 2.500l2.300 4.800 5.200.7-3.800 3.600.9 5.200L10 14.300 5.400 16.800l.9-5.200L2.500 8l5.200-.7z')}</button>`;
  $('favs').innerHTML='<h3>Favorit</h3>'+(PF.fav.length?'<div>'+PF.fav.map(c=>dbtn(c)).join('')+'</div>':'<p class="mute">Pilih warna, lalu klik bintang di atas.</p>');$('recs').innerHTML=PF.rec.length?'<h3>Baru dipakai</h3><div>'+PF.rec.map(c=>dbtn(c)).join('')+'</div>':'';$('q').style.marginTop='16px';
  $('slots').innerHTML=o?.pal?`<p class="mute">Mengubah warna ${o.t==='text'?'teks':'ikon'} terpilih${o.pal.length>1?'. Pilih warna yang mau diganti:':'.'}</p>`+(o.pal.length>1?'<div class="row">'+o.pal.map((c,i)=>`<button data-s="${i}" aria-pressed="${i===Math.min(slot,o.pal.length-1)}"><span class="sw" style="background:${HEX[c]};vertical-align:middle"></span> ${esc(c)}</button>`).join('')+'</div>':''):'<p class="mute">Warna aktif untuk mewarnai kotak dan teks baru:</p>';
  $('used').innerHTML=cn.length?'<h3>Dipakai di desain ini</h3>'+cn.map(([c,k])=>`<div style="display:flex;align-items:center;margin-bottom:6px;gap:10px"><span style="flex:0 0 54px;display:grid">${dbtn(c)}</span><span style="flex:1">${esc(NAME[c])}<br><small>${k} jahitan</small></span></div>`).join(''):'';dmcList()}
 lib();if(tab==='proyek'){$('pw').textContent=C.ready?'Tersimpan online di akunmu, bisa dibuka dari perangkat lain.':'Tersimpan di browser ini saja.';list()}}

/* ---------- pointer ---------- */
const cv=$('cv');let op=null;const pts=new Map();
const mm=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-RU)/K,(e.clientY-r.top-RU)/K]};
const cell=e=>{const D=dim(),[x,y]=mm(e),a=Math.floor((x-D.ox)/CELL),b=Math.floor((y-D.oy)/CELL);return a<0||b<0||a>=D.c||b>=D.r?null:[a,b]};
function hit(e){const D=dim(),[mx,my]=mm(e),x=Math.floor((mx-D.ox)/CELL),y=Math.floor((my-D.oy)/CELL),st=S.objs.filter(o=>o.t!=='photo').reverse();
 const near=st.find(o=>{if(!isFree(o))return false;const[u,v]=local(o,mx,my);return cells(o).c.some(([a,b])=>Math.abs(a+.5-u)<1.5&&Math.abs(b+.5-v)<1.5)})||st.find(o=>!isFree(o)&&cells(o).c.some(([a,b])=>Math.abs(a+o.x-x)<2&&Math.abs(b+o.y-y)<2));if(near)return near;
 const inb=o=>{const[a,b,w,h]=box(o);return mx>=a&&my>=b&&mx<=a+w&&my<=b+h};return S.objs.filter(o=>o.t==='photo').reverse().find(inb)||st.find(inb)}
function erase(x,y){const k=x+','+y;if(S.paint[k]){delete S.paint[k];return}for(const o of [...S.objs].reverse()){if(o.t==='photo'||isFree(o))continue;const q=cells(o).c.find(([a,b])=>a+o.x===x&&b+o.y===y);if(q){o.cut[q[3]??q[0]+','+q[1]]=1;return}}}
function stroke(a,b,f){const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let i=0;i<=n;i++)f(Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n))}
function fill(x,y){const D=dim(),m=composite(),s=m.get(y*D.c+x);if(s===cur)return;const q=[y*D.c+x],seen=new Set(q);while(q.length){const i=q.pop(),a=i%D.c,b=i/D.c|0;S.paint[a+','+b]=cur;for(const[u,v]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){const j=v*D.c+u;if(u<0||v<0||u>=D.c||v>=D.r||seen.has(j)||m.get(j)!==s)continue;seen.add(j);q.push(j)}}}
cv.onpointerdown=e=>{if(e.button)return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);cv.focus({preventScroll:true});
 if(pts.size===2){if(op&&op.k!=='pan'){S=JSON.parse(last)}const[a,b]=[...pts.values()];op={k:'pinch',d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:zoom,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return}
 const c=cell(e);
 {const o=obj(),n=knob(o),r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(n&&Math.hypot(x-n.x,y-n.y)<(e.pointerType==='touch'?24:15)){op={k:'turn',o,a:n.a};draw();return}}
 if(tool==='move'){const o=hit(e);if(o){if(sel!==o.id){sel=o.id;slot=0;if(o.pal)cur=o.pal[0];const t=o.t==='text'?'teks':o.t==='photo'?'foto':null;if(t&&tab!=='benang')tab=t;$('txt').blur();sync()}op={k:'drag',o,m:mm(e),x:o.x,y:o.y}}else{if(sel){sel=null;sync()}op={k:'pan',x:e.clientX,y:e.clientY,l:$('sc').scrollLeft,t:$('sc').scrollTop}}return}
 const fr=()=>{const f=freeAt(...mm(e));if(!f||(c&&S.paint[c]))return null;return f};
 if(tool==='pick'){const f=fr();if(f){cur=f[0].pal[f[1][2]];used(cur);tool='pen';sel=null;sync();return}}
 if(tool==='erase'){const f=fr();if(f){f[0].cut[f[1][3]]=1;op={k:'cut',o:f[0]};draw();return}}
 if(!c)return;if(tool==='pick'){const v=composite().get(c[1]*dim().c+c[0]);if(v){cur=v;used(v);tool='pen';sel=null;sync()}return}
 if(tool==='fill'){fill(...c);act();return}
 op={k:tool,c};tool==='pen'?S.paint[c]=cur:erase(...c);draw()};
cv.onpointermove=e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(!op)return;
 if(op.k==='pinch'){if(pts.size<2)return;const[a,b]=[...pts.values()],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],s=$('sc');s.scrollLeft-=m[0]-op.m[0];s.scrollTop-=m[1]-op.m[1];op.m=m;setZoom(op.z*Math.hypot(a[0]-b[0],a[1]-b[1])/op.d);return}
 if(op.k==='pan'){$('sc').scrollLeft=op.l-e.clientX+op.x;$('sc').scrollTop=op.t-e.clientY+op.y;return}
 if(op.k==='cut'){const q=freeCell(op.o,...mm(e));if(q){op.o.cut[q[3]]=1;draw()}return}
 if(op.k==='turn'){const n=knob(op.o,op.a),r=cv.getBoundingClientRect();let v=Math.atan2(e.clientX-r.left-n.cx,n.cy-(e.clientY-r.top))*180/Math.PI-op.a;const s=Math.round(v/90)*90;if(Math.abs(v-s)<4)v=s;if(e.shiftKey)v=Math.round(v/15)*15;setRot(op.o,v);setv('rot',op.o.rot||0);draw();return}
 if(op.k==='drag'){const m=mm(e),o=op.o,D=dim();let x=op.x+(m[0]-op.m[0])/(o.t==='photo'?1:CELL),y=op.y+(m[1]-op.m[1])/(o.t==='photo'?1:CELL);
  if(o.t==='photo'){o.x=Math.max(5-o.w,Math.min(D.w-5,Math.round(x*2)/2));o.y=Math.max(5-o.h,Math.min(D.h-5,Math.round(y*2)/2))}else{const b=cells(o);const q=isFree(o)?v=>Math.round(v*10)/10:Math.round;o.x=Math.max(-b.x1,Math.min(D.c-1-b.x0,q(x)));o.y=Math.max(-b.y1,Math.min(D.r-1-b.y0,q(y)))}draw();return}
 const c=cell(e);if(!c||(c[0]===op.c[0]&&c[1]===op.c[1]))return;stroke(op.c,c,(x,y)=>op.k==='pen'?S.paint[x+','+y]=cur:erase(x,y));op.c=c;draw()};
cv.addEventListener('mousemove',e=>{if(op)return;const n=knob(obj()),r=cv.getBoundingClientRect(),on=n&&Math.hypot(e.clientX-r.left-n.x,e.clientY-r.top-n.y)<15;cv.style.cursor=on?'grab':'';cv.title=on?tr('Tarik untuk memutar'):''});
const up=e=>{pts.delete(e.pointerId);if(!op)return;const k=op.k;if(k==='pinch'){if(!pts.size)op=null;sync();return}op=null;if(k!=='pan')act()};cv.onpointerup=cv.onpointercancel=up;
$('sc').addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.004))}},{passive:false});
addEventListener('keydown',e=>{const t=e.target;if(t.closest?.('input,textarea,select,dialog'))return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(m&&k==='z'){e.preventDefault();e.shiftKey?go(fut,hist):go(hist,fut)}else if(m&&k==='y'){e.preventDefault();go(fut,hist)}else if(m&&k==='s'){e.preventDefault();save()}
 else if((k==='delete'||k==='backspace')&&sel){e.preventDefault();remove()}else if(k==='escape'){sel=null;tool='move';sync()}
 else if(k.startsWith('arrow')&&obj()&&t===cv){e.preventDefault();const o=obj(),s=e.shiftKey?5:1;o.x+=k==='arrowleft'?-s:k==='arrowright'?s:0;o.y+=k==='arrowup'?-s:k==='arrowdown'?s:0;act()}});
const ro=new ResizeObserver(draw);ro.observe($('sc'));document.fonts?.ready.then(draw);

/* ---------- unduh ---------- */
const need={};const js=f=>need[f]||(need[f]=new Promise((r,j)=>{const s=document.createElement('script');s.src=f;s.onload=r;s.onerror=()=>{need[f]=null;j(Error(f))};document.head.append(s)}));
let pop;const popFont=()=>pop||(pop=js('pdffont.js').then(()=>Promise.all([['400','r'],['600','b']].map(async([w,k])=>{const b=atob(XSF[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const f=new FontFace('PopPdf',u,{weight:w});await f.load();document.fonts.add(f)}))).catch(e=>{pop=null;throw e}));
const say=m=>{if(!$('dd').open){if(m)toast(m);return}$('dm').hidden=!m;$('dm').textContent=m};
async function give(name,blob){
 if(window.claude?.use){C.dl=C.dl||await window.claude.use('downloads').catch(()=>null);if(!C.dl){say('Unduhan tidak tersedia di tampilan ini.');return false}try{await C.dl.save({filename:name,data:blob});say('');return true}catch(e){say(e?.code==='declined'?'Unduhan dibatalkan.':'File belum bisa diunduh. Coba lagi sebentar.');return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);return true}
const busy=async(b,f)=>{b.disabled=true;try{await f()}catch(e){console.error(e);say('File gagal dibuat. Periksa internet lalu coba lagi.')}b.disabled=false};

/* Satu gambar halaman untuk preview, PNG, dan PDF, jadi hasilnya selalu sama. Satuan mm. */
const PAPER={a4:['A4',210,297],letter:['US Letter',215.9,279.4]},cm=(a,b)=>[a,b].map(v=>num(Math.round(v)/10)).join(' × ')+' cm';
const OPT={view:'k',photo:'1',grid:true,holes:true,list:true,wm:false,paper:'a4'};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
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
 img:(c,x,y,w,h,key)=>{let u=urls.get(key);if(!u)urls.set(key,u=c.toDataURL(key[0]==='f'?'image/jpeg':'image/png',.92));d.addImage(u,key[0]==='f'?'JPEG':'PNG',x,y,w,h,key,'FAST')},
 clip:(x,y,w,h)=>{d.saveGraphicsState();d.rect(x,y,w,h,null);d.clip();d.discardPath()},end:()=>d.restoreGraphicsState()}}
function layout(o){const D=dim(),p=PAPER[o.paper];let W=D.w,H=D.h;if(p&&!(p[1]===Math.min(D.w,D.h)&&p[2]===Math.max(D.w,D.h))){[W,H]=[p[1],p[2]];if(D.w>D.h)[W,H]=[H,W]}
 return{D,W,H,cut:W!==D.w||H!==D.h,X:(W-D.w)/2,Y:(H-D.h)/2,name:p?p[0]:'seukuran kanvas'}}
function scissors(A,P){const c='#7c2a38',[a,b]=[P(-4,1.1),P(-4,-1.1)];for(const q of[a,b])A.circ(...q,.85,{s:c,lw:.35});A.line(...P(-3.3,.7),...P(1.4,-.8),{s:c,lw:.35});A.line(...P(-3.3,-.7),...P(1.4,.8),{s:c,lw:.35})}
function pagePattern(A,o,L){const{D,W,H,X,Y}=L,gx=X+D.ox,gy=Y+D.oy,CM=composite(),anyFree=CM.layers.some(l=>l.o),m=[...CM].sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:a[0]-b[0]);
 A.clip(X,Y,D.w,D.h);
 for(const q of S.objs)if(q.t==='photo'){const im=imgs.get(q.src);if(o.photo==='1'&&im){const k=300/25.4,key='f'+q.id+[q.w,q.h,q.fx,q.fy,q.src].join();let c=L.crops.get(key);if(!c){c=document.createElement('canvas');c.width=q.w*k;c.height=q.h*k;c.getContext('2d').drawImage(im,...crop(q,im),0,0,c.width,c.height);L.crops.set(key,c)}A.img(c,X+q.x,Y+q.y,q.w,q.h,key)}else A.rect(X+q.x,Y+q.y,q.w,q.h,{s:'#222222',lw:.3})}
 const grid=()=>{if(o.grid)for(const s of[0,1,2])for(let v=0;v<2;v++)for(let i=0;i<=(v?D.r:D.c);i++){if((i%10===0?2:i%5===0?1:0)!==s)continue;const q={s:['#b0aaab','#7c7577','#3c3436'][s],lw:[.08,.15,.25][s]};v?A.line(gx,gy+i*CELL,gx+D.c*CELL,gy+i*CELL,q):A.line(gx+i*CELL,gy,gx+i*CELL,gy+D.r*CELL,q)}};
 const cellX=(i,c)=>{const s=stitch(HEX[c],48),z=s.width/48*CELL,e=(z-CELL)/2;A.img(s,gx+i%D.c*CELL-e,gy+(i/D.c|0)*CELL-e,z,z,'s'+c)},pt=(q,u,v)=>{const[x,y]=spin(q,u,v);return[gx+(q.x+x)*CELL,gy+(q.y+y)*CELL]};
 const edge=(v,n,a,b)=>{const s=n%10===0?2:n%5===0?1:0,q={s:['#b0aaab','#7c7577','#3c3436'][s],lw:[.08,.15,.25][s]};v?A.line(gx+a*CELL,gy+n*CELL,gx+b*CELL,gy+n*CELL,q):A.line(gx+n*CELL,gy+a*CELL,gx+n*CELL,gy+b*CELL,q)};
 if(anyFree){grid();for(const l of CM.layers){if(l.o){const q=l.o;for(const[x,y,p]of cells(q).c){const c=q.pal[p];if(o.view==='x'){const s=stitchR(HEX[c],q.rot),z=s.width/64*CELL,[a,b]=pt(q,x+.5,y+.5);A.img(s,a-z/2,b-z/2,z,z,'r'+c+'_'+q.rot)}else A.quad([pt(q,x,y),pt(q,x+1,y),pt(q,x+1,y+1),pt(q,x,y+1)],{f:HEX[c],s:'#ffffff',lw:.1})}}
   else if(o.view==='x')for(const[i,c]of l.c)cellX(i,c);
   else{for(const[i,c]of l.c)A.rect(gx+i%D.c*CELL,gy+(i/D.c|0)*CELL,CELL,CELL,{f:HEX[c]});if(o.grid)for(const[i]of l.c){const x=i%D.c,y=i/D.c|0;edge(0,x,y,y+1);edge(0,x+1,y,y+1);edge(1,y,x,x+1);edge(1,y+1,x,x+1)}}}}
 else if(o.view==='x'){grid();for(const[i,c]of m){const s=stitch(HEX[c],48),z=s.width/48*CELL,e=(z-CELL)/2;A.img(s,gx+i%D.c*CELL-e,gy+(i/D.c|0)*CELL-e,z,z,'s'+c)}}
 else{for(const[i,c]of m)A.rect(gx+i%D.c*CELL,gy+(i/D.c|0)*CELL,CELL,CELL,{f:HEX[c]});grid()}
 if(o.holes){const s=new Set();for(const[i]of m){const x=i%D.c,y=i/D.c|0;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])s.add((x+a)+','+(y+b))}for(const h of s){const[x,y]=h.split(',').map(Number);A.circ(gx+x*CELL,gy+y*CELL,.3,{f:'#141414',s:'#ffffff',lw:.12})}
  for(const l of CM.layers)if(l.o){const f=new Set();for(const[x,y]of cells(l.o).c)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])f.add((x+a)+','+(y+b));for(const h of f)A.circ(...pt(l.o,...h.split(',').map(Number)),.3,{f:'#141414',s:'#ffffff',lw:.12})}}
 if(o.wm)for(let y=10,i=0;y<D.h+40;y+=28,i++)for(let x=-20+(i%2)*38;x<D.w+20;x+=76)A.text(wmText.replace(/[^\x20-\xff]/g,''),X+x,Y+y,{sz:18,b:1,c:'#7c2a38',op:.16,rot:28});
 A.end();if(!L.cut)return;
 A.rect(X,Y,D.w,D.h,{s:'#7c2a38',lw:.3,dash:[2.2,1.5]});const g='#5a5054';
 for(let i=5;i<=D.c;i+=5)A.text(''+i,gx+(i-.5)*CELL,Y-1,{sz:6,c:g,al:'center'});for(let i=5;i<=D.r;i+=5)A.text(''+i,X-.8,gy+(i-.5)*CELL+.8,{sz:X<5?5:6,c:g,al:'right'});
 const side=X>Y&&Y<12,mg=side?X:Y,P=side?(u,v)=>[X+D.w+v,Y+D.h-u]:(u,v)=>[X+u,Y+D.h+v],rot=side?90:0,tight=mg<17,t=(s,u,v,b)=>A.text(tr(s),...P(u,v),{sz:tight?7:8.5,b,c:'#4a1a24',rot});
 if(side?Y>8:X>8)scissors(A,(u,v)=>P(u-1.6,v));
 const v1=tight?4.6:6,v2=tight?8.2:10.5;scissors(A,(u,v)=>P(u+5,v+v1-1));
 t('Gunting di garis putus-putus. Ukuran jadi '+cm(D.w,D.h)+' ('+S.size+')',8,v1,1);t('Kertas '+L.name+', '+cm(W,H)+'. Cetak skala 100%, 1 kotak = 2,5 mm.',8,v2);
 const[u,v]=tight?[132,5.5]:[0,16],q={s:'#141414',lw:.3};A.line(...P(u,v),...P(u+50,v),q);A.line(...P(u,v-1),...P(u,v+1),q);A.line(...P(u+50,v-1),...P(u+50,v+1),q);t('5 cm',u+52,v+1)}
function listPages(o,L){const cn=counts();if(!o.list||!cn.length)return[];const p=PAPER[o.paper]||PAPER.a4,W=p[1],H=p[2],n0=Math.floor((H-20-62)/10)+1,n1=Math.floor((H-20-26)/10)+1,ch=[cn.slice(0,n0)];for(let i=n0;i<cn.length;i+=n1)ch.push(cn.slice(i,i+n1));const tot=cn.reduce((a,b)=>a+b[1],0),c='#4a1a24',R=W-18;
 return ch.map((rows,j)=>({W,H,cap:'Halaman warna benang',draw(A){let y=26;if(!j){A.text(tr('Daftar benang DMC'),18,22,{sz:17,b:1,c});A.text(S.name.replace(/[^\x20-\xff]/g,'').slice(0,70),18,30,{sz:10.5,c});
   A.text(tr('Ukuran pola: '+cm(L.D.w,L.D.h)+' ('+S.size+'), '+L.D.c+' × '+L.D.r+' kotak, '+tot+' jahitan'),18,36.5,{sz:9.5,c});
   A.text(tr('Kertas halaman pola: '+(L.cut?L.name+', '+cm(L.W,L.H)+'. Gunting di garis putus-putus.':cm(L.W,L.H)+', sama dengan kanvas. Tidak perlu digunting.')),18,42.5,{sz:9.5,c});A.line(18,48,R,48,{s:'#d9a5ac',lw:.25});y=60}
  for(const[k,n]of rows){A.rect(18,y-5,8,7,{f:HEX[k],s:'#777777',lw:.15});A.text('DMC '+k,31,y,{sz:10.5,b:1,c});A.text(NAME[k].replace(/[^\x20-\xff]/g,''),62,y,{sz:10.5,c});A.text(tr(n+' jahitan'),R,y,{sz:10.5,c,al:'right'});y+=10}}}))}
const crops=new Map(),rst=new Map();
function stitchR(hex,rot){const key=hex+rot;let c=rst.get(key);if(c)return c;const s=stitch(hex,64),n=Math.ceil(s.width*1.42);c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.translate(n/2,n/2);g.rotate(rot*Math.PI/180);g.drawImage(s,-s.width/2,-s.height/2);if(rst.size>60)rst.clear();rst.set(key,c);return c}
function pages(o){const L=layout(o);L.crops=crops;if(crops.size>12)crops.clear();return[{W:L.W,H:L.H,cap:L.cut?'Kertas '+L.name+', '+cm(L.W,L.H)+'. Digunting jadi '+cm(L.D.w,L.D.h)+'.':'Kertas '+cm(L.W,L.H)+', sama dengan kanvas. Tidak perlu digunting.',draw:A=>pagePattern(A,o,L)},...listPages(o,L)]}
function raster(p,k){const c=document.createElement('canvas');c.width=Math.round(p.W*k);c.height=Math.round(p.H*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);p.draw(onCanvas(g,k));return c}
async function png(o=OPT){await popFont();const r=[];for(const p of pages(o))r.push(await new Promise(q=>raster(p,300/25.4).toBlob(q,'image/png')));return r}
async function pdf(o=OPT){await Promise.all([js('jspdf.umd.min.js'),js('pdffont.js')]);const P=pages(o),or=p=>p.W>p.H?'l':'p',d=new window.jspdf.jsPDF({unit:'mm',format:[P[0].W,P[0].H],orientation:or(P[0]),compress:true});
 for(const[k,s]of[['r','normal'],['b','bold']]){d.addFileToVFS('p'+k+'.ttf',XSF[k]);d.addFont('p'+k+'.ttf','Poppins',s)}
 const A=onPdf(d);P.forEach((p,i)=>{if(i)d.addPage([p.W,p.H],or(p));p.draw(A)});return d.output('blob')}

/* dialog */
let pvT=0,pz=1;function pview(then){if(!$('dd').open||pvT)return;pvT=setTimeout(async()=>{pvT=0;try{await popFont()}catch{}const B=$('pv'),w=Math.max(200,B.clientWidth-28),r=Math.min(devicePixelRatio||1,2),top=B.scrollTop,F=pages(OPT).map(p=>{const k=Math.min(w/p.W,Math.max(260,B.clientHeight-60)/p.H)*pz,c=raster(p,Math.max(k*r,2.2)),f=document.createElement('figure'),t=document.createElement('figcaption');c.style.width=p.W*k+'px';c.title=pz>1?'Klik untuk mengecilkan':'Klik untuk memperbesar';c.onclick=e=>{const q=c.getBoundingClientRect(),u=(e.clientX-q.left)/q.width,v=(e.clientY-q.top)/q.height,i=[...B.children].indexOf(f);pz=pz>1?1:2.6;B.classList.toggle('z',pz>1);pview(()=>{const n=B.children[i],s=n.firstChild;B.scrollLeft=n.offsetLeft-B.offsetLeft+u*s.offsetWidth-B.clientWidth/2;B.scrollTop=n.offsetTop-B.offsetTop+v*s.offsetHeight-B.clientHeight/2})};t.textContent=p.cap;f.append(c,t);return f});B.replaceChildren(...F);B.scrollTop=top;typeof then==='function'&&then()},30)}
function dsync(){const ph=S.objs.some(o=>o.t==='photo');document.querySelectorAll('[data-x]').forEach(b=>{pr(b,OPT[b.dataset.x]===b.dataset.y);if(b.dataset.x==='photo')b.disabled=!ph});document.querySelectorAll('[data-w]').forEach(c=>c.checked=OPT[c.dataset.w]);
 $('pn').textContent=!ph?'Desain ini tidak punya foto.':OPT.photo==='0'?'Foto diganti garis kotak seukuran foto.':'';$('wmf').hidden=!OPT.wm;setv('wmt',wmText);
 const D=dim(),big=Math.max(D.w,D.h)>279.4;$('pp').options[1].disabled=big;$('pp').options[2].textContent='Seukuran kanvas ('+cm(D.w,D.h)+')';if(big&&OPT.paper==='letter')OPT.paper='a4';$('pp').value=OPT.paper;$('ppn').textContent=big?'Kanvas A4 lebih panjang dari US Letter, jadi Letter tidak bisa dipilih.':'';
 PF.opt={...OPT};pview()}
$('opt').onclick=e=>{const b=e.target.closest('[data-x]');if(b){OPT[b.dataset.x]=b.dataset.y;dsync();pref()}};
$('opt').addEventListener('change',e=>{const w=e.target.dataset.w;if(w)OPT[w]=e.target.checked;else if(e.target.id==='pp')OPT.paper=e.target.value;else return;dsync();pref()});
$('dl').onclick=()=>{for(const k in OPT)if(PF.opt[k]!==undefined)OPT[k]=PF.opt[k];OPT.view=S.view;$('dd').showModal();$('dm').hidden=true;const f=composite().out;if(f)say(f+' jahitan ada di luar kanvas dan tidak ikut tercetak.');dsync();js('jspdf.umd.min.js').catch(()=>{})};$('dc').onclick=()=>$('dd').close();
const fname=()=>(S.name.replace(/[^\p{L}\d ._-]/gu,'').trim()||tr('Pola'))+' - '+tr(OPT.view==='x'?'silang':'kotak')+' '+(OPT.paper==='fit'?S.size:PAPER[OPT.paper][0]);
$('xd').onclick=e=>busy(e.target,async()=>give(fname()+'.pdf',await pdf()));
$('xp').onclick=e=>busy(e.target,async()=>{const f=await png();for(let i=0;i<f.length;i++)if(!await give(fname()+(i?' - '+tr('benang')+(i>1?' '+i:''):'')+'.png',f[i]))break});

const lsync=()=>document.querySelectorAll('[data-l]').forEach(b=>pr(b,(b.dataset.l==='en')===window.XL.en));
$('lang').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;window.XL.en=b.dataset.l==='en';sizes();lsync();sync()};lsync();

/* ---------- start ---------- */
S=sample();last=JSON.stringify(S);sync();
(async()=>{const w=await get('kv','wm');if(w)wmText=w.t;const d=await get('kv','draft');if(d?.S&&last===JSON.stringify(S)){S=d.S;cur=d.cur||cur;last=JSON.stringify(S);loadPhotos();sync()}boot()})();
window.__t={png,pdf,OPT,PF,get S(){return S}};
}
