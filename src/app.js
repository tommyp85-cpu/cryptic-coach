(function(){
"use strict";
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const L=s=>String(s).toUpperCase().replace(/[^A-Z]/g,"");
const h=s=>{const t=document.createElement("template");t.innerHTML=s.trim();return t.content.firstElementChild};
const ic=d=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+d+"</svg>";
const I={back:ic('<path d="M15 5l-7 7 7 7"/>'),fwd:ic('<path d="M9 5l7 7-7 7"/>'),x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),
 spk:ic('<path d="M4 10v4h3l5 4V6l-5 4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>'),mic:ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v4"/>'),
 send:ic('<path d="M5 12h13M13 6l6 6-6 6"/>'),stop:ic('<rect x="7" y="7" width="10" height="10" rx="1"/>'),tick:ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
 list:ic('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),cog:ic('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>'),
 bulb:ic('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.6 10.8c.6.5.9 1.2.9 2V16h5.4v-.2c0-.8.3-1.500.9-2A6 6 0 0012 3z"/>'),mix:ic('<path d="M4 7h3l9 10h4M4 17h3l2.500-2.800M13.500 9.800L16 7h4M18 4.500L20.500 7 18 9.500M18 14.500l2.500 2.500-2.500 2.500"/>'),
 kb:ic('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>'),del:ic('<path d="M9 6h11v12H9l-6-6zM12.500 9.500l5 5M17.500 9.500l-5 5"/>'),
 home:ic('<path d="M4 11l8-7 8 7v9H4z"/>'),learn:ic('<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>'),grid:ic('<rect x="4" y="4" width="16" height="16"/><path d="M4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>'),tool:ic('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>')};
const today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const view=$("#view");

/* ---------- the course: one path, lessons and grids interleaved ---------- */
const PATH=[
 {t:"Foundations",b:"How a clue is built, and the four friendliest tricks.",i:"anatomy anagram hidden double initials b1 b2 b3 b4 b5 b6 b7 b8 b9 b10 b11 b12"},
 {t:"The workhorses",b:"One trick at a time. Each gets a gentle grid, a regular one, then one that mixes in what you already know.",i:"charade s1a s1 s1c container s2a s2 s2c reversal s3a s3 s3c homophone s4a s4 s4c deletion s5a alternate s5b s5 s6 s7"},
 {t:"Putting it together",b:"Everything so far, mixed, with a full-size grid after each stretch. It starts gently and gets slyer. Take your time here before the next section.",i:"i1 i2 i3 i4 spot i5 i6 i7 i8 i9 f1 i10 i11 i12 i13 i14 f5 i15 i16 i17 i18 i19 i20 f6"},
 {t:"Setter’s tricks",b:"Shorthand, puns, and clues that stack devices.",i:"abbrev a1 a2 a3 f2 crypticdef spooner compound f3"},
 {t:"The deep end",b:"The best disguises, then a prize puzzle.",i:"andlit deception e1 e2 e3 f4"}];
const PZ={},CL={},LS=[];
PUZZLES.forEach(p=>{PZ[p.id]=p;p.words.forEach(w=>{CL[w.id]=w;w.n=L(w.answer).length;w.cells=[];for(let k=0;k<w.n;k++)w.cells.push((w.r+(w.dir==="d"?k:0))*p.w+w.c+(w.dir==="d"?0:k))})});
PATH.forEach(s=>s.i.split(" ").forEach(id=>{const l=LESSONS[id];if(!l)return;l.id=id;l.num=LS.length+1;LS.push(l);l.clues.forEach(c=>{CL[c.id]=c;c.n=L(c.answer).length;c.les=l})}));
const ITEMS=PATH.flatMap(s=>s.i.split(" "));
const clues=id=>PZ[id]?PZ[id].words:LESSONS[id].clues;
const ALL=ITEMS.flatMap(clues);
const GROUPS=[["Anagrams",/^Anag/,"anagram"],["Hidden words",/^Hidd/,"hidden"],["Double definitions",/^Doub/,"double"],["First and last letters",/^(Init|Last)/,"initials"],["Charades",/^Charade$/,"charade"],["Containers",/^Cont/,"container"],["Reversals",/^Rev/,"reversal"],["Homophones",/^Homo/,"homophone"],["Deletions",/^Dele/,"deletion"],["Alternate letters",/^Alte/,"alternate"],["Shorthand",/^(Abbr|Charade with)/,"abbrev"],["Cryptic definitions",/^Crypt/,"crypticdef"],["Spoonerisms",/^Spoo/,"spooner"],["Stacked and all-in-one",/^(Comp|&lit|Dece)/,"compound"]];
const grp=c=>GROUPS.findIndex(g=>g[1].test(c.type));

/* ---------- state: same store as before, so earlier progress carries over ---------- */
let S={solved:{},seen:{},grids:{},voice:true};
try{S=Object.assign(S,JSON.parse(localStorage.getItem("cryptic-coach")||"{}"))}catch(e){}
const norm=()=>{for(const k of["solved","seen","grids","gt","hint","srs","time","days"])S[k]=S[k]||{};if(S.instant===undefined)S.instant=true};norm();
let ref=null,busy=false,dirty=false,synced=false,saveT=null;
const store=()=>{try{localStorage.setItem("cryptic-coach",JSON.stringify(S))}catch(e){}};
function save(){clearTimeout(saveT);saveT=null;store();dirty=true;push()}
const soon=()=>{store();clearTimeout(saveT);saveT=setTimeout(save,1500)};
async function push(){if(!ref||busy||!dirty)return;busy=true;dirty=false;
 try{const{solved,seen,grids,gt,hint,srs,time,days}=S;await ref.set({solved,seen,grids,gt,hint,srs,time,days,updated:Date.now()})}catch(e){}
 busy=false;if(dirty)setTimeout(push,1500)}
const better=(a,b)=>!a||(a.r&&!b.r)||(!!a.r===!!b.r&&(b.h||0)<(a.h||0));
function merge(d){if(!d)return;
 for(const[k,v]of Object.entries(d.solved||{}))if(v&&CL[k]&&better(S.solved[k],v))S.solved[k]={h:+v.h||0,r:v.r?1:0};
 for(const[k,v]of Object.entries(d.seen||{}))S.seen[k]=Math.max(S.seen[k]||0,+v||0);
 for(const[k,v]of Object.entries(d.grids||{}))if(PZ[k]&&typeof v==="string"&&(!S.grids[k]||((d.gt||{})[k]||0)>(S.gt[k]||0))){S.grids[k]=v;S.gt[k]=(d.gt||{})[k]||0}
 for(const[k,v]of Object.entries(d.hint||{}))S.hint[k]=Math.max(S.hint[k]||0,+v||0);
 for(const[k,v]of Object.entries(d.time||{}))S.time[k]=Math.max(S.time[k]||0,+v||0);
 for(const[k,v]of Object.entries(d.srs||{}))if(CL[k]&&v&&(!S.srs[k]||v.d>S.srs[k].d))S.srs[k]=v;
 Object.assign(S.days,d.days||{})}
const cap=n=>window.claude&&window.claude.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
const P={sample:cap("sample"),tts:cap("tts"),dict:cap("dictation"),db:cap("db"),user:cap("user")};
let SAMPLE=null;P.sample.then(s=>{SAMPLE=s;document.body.classList.toggle("ai",!!s);if(s&&cur)cur.sync();else if(s&&route.v==="tools")route()});
(async()=>{const[db,u]=await Promise.all([P.db,P.user]);if(!db||!u)return;try{const id=await u.id();if(!id)return;
 const r=db.collection("data/users/"+id).doc("progress"),s=await r.get();if(s.exists)merge(s.data());ref=r;synced=true;save();if(cur)cur.sync();else if(!$(".sc"))route(1)}catch(e){}})();
const solved=id=>!!S.solved[id],count=id=>clues(id).filter(c=>solved(c.id)).length;
const done=id=>clues(id).length?count(id)===clues(id).length:(S.seen[id]||0)>=2;
const nextItem=()=>ITEMS.find(i=>!done(i));
const after=id=>{const k=ITEMS.indexOf(id);return ITEMS.slice(k+1).find(i=>!done(i))||ITEMS[k+1]};
const href=id=>PZ[id]?"#puzzle-"+id:"#lesson-"+id,name=id=>PZ[id]?PZ[id].name:LESSONS[id].title;
function record(c,help,shown){
 const v={h:help,r:shown?1:0};if(better(S.solved[c.id],v))S.solved[c.id]=v;
 const q=S.srs[c.id];
 if(shown||help>1)S.srs[c.id]={s:0,d:today(1)};
 else if(q&&q.d<=today()){q.s++;if(q.s>2)delete S.srs[c.id];else q.d=today([1,3,7][q.s])}
 delete S.hint[c.id];save()}

/* ---------- voice ---------- */
let T=null,tReady=false;
P.tts.then(t=>{T=t;tReady=true;if(t)t.onState(e=>talk(e.state!=="idle"))});
const vb=$("#vb"),talk=v=>{vb.hidden=!v};
const canSpeak=()=>T||"speechSynthesis"in window;
function hush(){if(T)T.stop().catch(()=>{});else if("speechSynthesis"in window)try{speechSynthesis.cancel()}catch(e){}talk(false)}
async function say(t){if(!t)return;if(!tReady)await Promise.race([P.tts,new Promise(r=>setTimeout(r,1500))]);t=String(t).replace(/\s+/g," ").slice(0,1900);
 if(T)T.speak(t,{language:"en-GB"}).catch(()=>{});
 else if("speechSynthesis"in window)try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-GB";u.onstart=()=>talk(true);u.onend=u.onerror=()=>talk(false);speechSynthesis.speak(u)}catch(e){}}
const auto=t=>{if(S.voice)say(t)};vb.onclick=hush;

/* ---------- clue text ---------- */
const split=t=>{const m=t.match(/\s*\(([\d,]+)\)$/);return{body:t.slice(0,m.index),en:m[1]}};
function find(b,s){let i=-1;while((i=b.indexOf(s,i+1))>=0)if(!/[A-Za-z]/.test(b[i-1]||"")&&!/[A-Za-z]/.test(b[i+s.length]||""))return i;return b.indexOf(s)}
function mark(c,n){const{body,en}=split(c.clue),R=[],add=(s,k)=>{if(!s)return;const i=find(body,s);if(i>=0)R.push({s:i,e:i+s.length,k})};
 const whole=L(c.def||"")===L(body);
 if(n>=1&&!(whole&&n>1&&(c.ind||c.fod))){add(c.def,"def");add(c.def2,"def")}
 if(n>=2){add(c.ind,"ind");add(c.fod,"fod")}
 R.sort((a,b)=>a.s-b.s||b.e-a.e);let o="",p=0;
 for(const r of R){if(r.s<p)continue;o+=esc(body.slice(p,r.s))+'<span class="hl '+r.k+'">'+esc(body.slice(r.s,r.e))+"</span>";p=r.e}
 return o+esc(body.slice(p))+' <span class="en">('+en+")</span>"}
const LEG='<div class="leg"><span><i style="background:var(--def)"></i>Definition</span><span><i style="background:var(--ind)"></i>Signal word</span><span><i style="background:var(--fod)"></i>Letters to work on</span></div>';
const spoken=c=>{const{body,en}=split(c.clue);return body+". "+en.split(",").join(" and ")+" letters."};
function hintText(c,n){const{body}=split(c.clue),whole=L(c.def)===L(body);
 if(n===1){if(c.def2)return"Two definitions side by side: “"+c.def+"” and “"+c.def2+"”.";if(whole)return"There’s no separate definition. The whole clue describes the answer, so read it again in a less obvious way.";
  return"The definition is “"+c.def+"”, at the "+(L(body).startsWith(L(c.def))?"start":"end")+"."}
 if(n===2){const t=c.type==="&lit"?"an all-in-one":(/^[AEIO]/.test(c.type)?"an ":"a ")+c.type.toLowerCase().replace(" clue","");
  return"This is "+t+(c.type.includes("letters")?" clue":"")+"."+(c.ind?" The signal is “"+c.ind+"”.":"")+(c.fod&&!whole?" Work on “"+c.fod+"”.":"")}
 return c.nudge}

/* ---------- wordplay theatre: letters physically move from clue to answer ---------- */
function theatre(c,W){
 const a=L(c.answer),b=c.b||{},src=b.h?[b.h]:b.s||null,len=src?src.join("").length+(src.length-1)*.55:0;
 const t=Math.min(34,Math.floor((W+3)/Math.max(len,a.length))-3),st=t+3,el=h('<div class="th" aria-hidden="true"></div>');
 const w=a.length*st-3,y=src?t+14:0,x1=k=>(W-w)/2+k*st;el.style.height=y+t+"px";el.style.maxWidth=W+"px";
 const tile=(ch,x,yy,cls)=>{const e=document.createElement("span");e.className="tl "+cls;e.textContent=ch;e.style.cssText="width:"+t+"px;height:"+t+"px;font-size:"+Math.round(t*.55)+"px;transform:translate("+x+"px,"+yy+"px)";el.appendChild(e);return e};
 let timers=[];
 el.play=()=>{timers.forEach(clearTimeout);timers=[];el.innerHTML="";const mv=[];
  for(let k=0;k<a.length;k++)tile("",x1(k),y,"sl");
  if(src){let x=(W-(len*st-3))/2,i=0;src.forEach(g=>{for(const ch of g){tile(ch,x,0,"g");const to=b.m?b.m[i]:null;if(to!=null)mv.push([tile(ch,x,0,"m"),to]);i++;x+=st}x+=st*.55})}
  if(!src||b.h)for(let k=0;k<a.length;k++){const e=tile(a[k],x1(k),y,"m");e.style.opacity=0;mv.push([e,k])}
  mv.sort((p,q)=>p[1]-q[1]).forEach(([e,to],k)=>timers.push(setTimeout(()=>{e.style.opacity=1;e.style.transform="translate("+x1(to)+"px,"+y+"px)";e.classList.add("on")},420+k*85)))};
 return el}

/* ---------- small visuals ---------- */
function mini(p){let o="";const seen={};p.words.forEach(w=>w.cells.forEach(ci=>{seen[ci]=seen[ci]||solved(w.id)}));
 const n=Math.max(p.w,p.h),ox=(n-p.w)/2,oy=(n-p.h)/2;
 if(p.full)o='<rect x="'+ox+'" y="'+oy+'" width="'+p.w+'" height="'+p.h+'" fill="var(--rule)"/>';
 for(const ci in seen)o+='<rect x="'+(ox+ci%p.w)+'" y="'+(oy+Math.floor(ci/p.w))+'" width="1" height="1" fill="'+(seen[ci]?"#7be39b":"var(--cell)")+'" stroke="var(--rule)" stroke-width=".1"/>';
 return'<svg class="mini" viewBox="-.1 -.1 '+(n+.2)+" "+(n+.2)+'" aria-hidden="true">'+o+"</svg>"}
const PAT=["......#........",".#.#.#.#.#.#.#.","........#......",".#.#.#.#.#.#.#.","....#..........","##.#.#.#.#.#.#.",".........#.....",".#.#.###.#.#.#."];
function mosaic(){const g=[];for(let r=0;r<15;r++)for(let c=0;c<15;c++)g.push(r<8?PAT[r][c]:PAT[14-r][14-c]);
 const w=g.filter(x=>x===".").length;let k=0,cur0=false;
 return g.map(x=>{if(x==="#")return'<i class="b"></i>';const part=ALL.slice(Math.round(k*ALL.length/w),Math.round(++k*ALL.length/w)),sv=part.filter(c=>solved(c.id));
  if(part.length&&sv.length===part.length)return'<i class="'+(sv.some(c=>S.solved[c.id].h||S.solved[c.id].r)?"h":"c")+'"></i>';
  if(!cur0){cur0=true;return'<i class="n"></i>'}return"<i></i>"}).join("")}

/* ---------- daily warm-up ---------- */
function hash(s){let x=2166136261;for(const c of s)x=Math.imul(x^c.charCodeAt(0),16777619);return x>>>0}
function dailySet(){if(S.daily&&S.daily.d===today()&&S.daily.ids.every(i=>CL[i]))return S.daily;
 const open=ALL.filter(c=>c.les?S.seen[c.les.id]:solved(c.id)),pool=open.length>=6?open:LESSONS.anagram.clues.concat(LESSONS.hidden.clues);
 const key=c=>hash(today()+c.id),due=pool.filter(c=>S.srs[c.id]&&S.srs[c.id].d<=today()).sort((a,b)=>key(a)-key(b)).slice(0,3),out=due.slice();
 const weak=c=>{const s=S.solved[c.id];return s?(s.r?1:s.h?2:4):0};
 for(const c of pool.slice().sort((a,b)=>weak(a)-weak(b)||key(a)-key(b))){if(out.length>=5)break;if(!out.includes(c)&&!out.some(o=>out.length<4&&grp(o)===grp(c)))out.push(c)}
 for(const c of pool.slice().sort((a,b)=>key(a)-key(b))){if(out.length>=5)break;if(!out.includes(c))out.push(c)}
 S.daily={d:today(),ids:out.map(c=>c.id),due:due.length,at:0};store();return S.daily}
function streak(){let n=0,o=S.days[today()]?0:-1;while(S.days[today(o)]){n++;o--}return n}

/* ---------- pages ---------- */
function home(){
 const nx=nextItem(),n=ALL.filter(c=>solved(c.id)).length,solo=ALL.filter(c=>S.solved[c.id]&&!S.solved[c.id].h&&!S.solved[c.id].r).length,dl=dailySet(),fin=S.days[today()],st=streak();
 const sk=GROUPS.map((g,i)=>{const all=ALL.filter(c=>grp(c)===i),s=all.filter(c=>solved(c.id)),cl=s.filter(c=>!S.solved[c.id].h&&!S.solved[c.id].r).length;return{g,all:all.length,s:s.length,cl}});
 const tried=sk.filter(x=>x.s>=4),weak=tried.slice().sort((a,b)=>a.cl/a.s-b.cl/b.s)[0];
 view.innerHTML='<section class="hero"><div class="wrap"><div class="tx st g16"><h1>'+(n?(nx?"Pick up where you left off":"Every square filled"):"Crack your first cryptic")+'</h1>'
 +(nx?'<div><a class="btn p" href="'+href(nx)+'">'+esc(name(nx))+I.fwd+"</a></div>":'<p>You’ve finished the course. The warm-up keeps it fresh, and the Toolkit is there for the paper.</p>')
 +'<p>'+n+" of "+ALL.length+" clues solved, "+solo+' with no help. Each white square fills as you go.</p><div class="key2"><span><i style="background:#7be39b"></i>On your own</span><span><i style="background:#ff9fc8"></i>With a hint</span></div></div>'
 +'<div class="mosaic" role="img" aria-label="Progress grid, '+Math.round(100*n/ALL.length)+' percent filled">'+mosaic()+"</div></div></section>"
 +'<div class="wrap pg cols"><section class="st g16"><h2>Today’s warm-up</h2><a class="warm" href="#daily"><span class="pips" aria-hidden="true">'+[0,1,2,3,4,5,6,7,8].map(k=>"<i"+(k<Math.round(9*(fin?1:(dl.at||0)/5))?' class="on"':"")+"></i>").join("")+"</span><span><b>"+(fin?"Done for today":dl.at?"Carry on: clue "+(dl.at+1)+" of 5":"Five quick clues")+'</b><span class="mute sm">'+(fin?"Fresh set tomorrow. Tap to go again.":dl.due?dl.due+" you needed help with, back for another go.":"Weighted towards the types you find hardest.")+'</span></span><span class="go">'+I.fwd+"</span></a>"
 +(st>1?"<p>"+st+" days in a row.</p>":"")
 +(weak&&weak.cl/weak.s<.75?'<p>You solve '+Math.round(100*weak.cl/weak.s)+"% of <b>"+weak.g[0].toLowerCase()+'</b> without help, your lowest so far. <a class="lk" href="#lesson-'+weak.g[2]+'">Brush up</a></p>':"")
 +'<p class="mute sm">'+(synced?"Progress syncs across your devices.":"Progress is saved on this device.")+"</p></section>"
 +'<section class="st g10"><h2>Your eye for each trick</h2><div>'+sk.map(x=>'<a class="sk" href="#lesson-'+x.g[2]+'"><span>'+x.g[0]+'</span><span class="bar"><i style="width:'+100*x.cl/x.all+'%"></i><u style="width:'+100*(x.s-x.cl)/x.all+'%"></u></span><em>'+x.s+"/"+x.all+"</em></a>").join("")+"</div></section></div>"}
function learn(){const nx=nextItem();
 view.innerHTML='<div class="wrap pg"><h1>The course</h1><p class="mute" style="margin-top:8px">Learn a trick, then use it in a grid. Follow it in order or jump about.</p>'+PATH.map(s=>'<section class="lvl"><h2>'+s.t+'</h2><p class="mute">'+s.b+"</p>"+s.i.split(" ").map(id=>{const d=done(id),p=PZ[id],l=LESSONS[id],n=clues(id).length;
 return'<a class="pr'+(d?" d":"")+(id===nx?" nx":"")+'" href="'+href(id)+'">'+(p?mini(p):'<span class="num'+(d?" d":"")+'">'+l.num+"</span>")+"<span><h3>"+esc(name(id))+'</h3><span class="s">'+(p?(p.full?"Full-size grid, ":"Crossword, ")+n+" clues":esc(l.summary))+'</span></span><span class="stt">'+(d?"Done":count(id)?count(id)+" of "+n:"")+"</span></a>"}).join("")+"</section>").join("")+"</div>";
 const e=$(".pr.nx");if(e&&!route.back)setTimeout(()=>e.scrollIntoView({block:"center"}),0)}
function gallery(){const nx=ITEMS.find(i=>PZ[i]&&!done(i)),G=[["Newspaper grids","Full-size and symmetrical, like the ones in the paper. The Monday, The Tuesday and The Bank Holiday use everyday tricks only. From The Wednesday on, you’ll want the Setter’s tricks lessons.",/^f/],["Beginner","Only anagrams, hidden words, double definitions and first letters. Harder as you go.",/^b/],["Step-ups","One trick at a time: gentle, regular, then mixed with what came before.",/^s/],["Improver","All the everyday tricks mixed. 1 to 9 are gentle, 10 to 15 make you find more of the words yourself, and 16 to 20 have slyer wording.",/^i/],["Advanced","Shorthand and puns join in.",/^a/],["Expert","Small grids, sly clues.",/^e/]];
 view.innerHTML='<div class="wrap pg"><h1>Crosswords</h1>'+G.map(g=>'<section class="lvl"><h2>'+g[0]+'</h2><p class="mute">'+g[1]+'</p><div class="gal'+(g[2].test("f")?" big":"")+'">'+PUZZLES.filter(p=>g[2].test(p.id)).map(p=>{const n=count(p.id),d=n===p.words.length;return'<a class="gp'+(d?" d":"")+(p.id===nx?" nx":"")+'" href="#puzzle-'+p.id+'"><span class="f">'+mini(p)+"</span><span><b>"+esc(p.name)+"</b><span>"+(d?"Solved":n?n+" of "+p.words.length:p.words.length+" clues")+"</span></span></a>"}).join("")+"</div></section>").join("")+"</div>"}
function exBox(c){const el=h('<div class="ex"><p class="clue">'+mark(c,3)+"</p>"+LEG+'<div class="slot"></div><p><b>'+esc(c.answer)+".</b> "+esc(c.explain)+'</p><div class="row"><button class="btn q rp">Play it again</button>'+(canSpeak()?'<button class="btn q sp">'+I.spk+"Read it out</button>":"")+"</div></div>");
 el.mount=()=>{const s=$(".slot",el),t=theatre(c,s.clientWidth);s.replaceChildren(t);
  if("IntersectionObserver"in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){t.play();o.disconnect()}},{threshold:.6});o.observe(t)}else t.play();$(".rp",el).onclick=()=>t.play()};
 const b=$(".sp",el);if(b)b.onclick=()=>say("The clue is: "+spoken(c)+" "+c.explain);return el}
function lesson(id){const l=LESSONS[id];if(!l)return learn();if(!S.seen[id]){S.seen[id]=1;save()}
 const nx=after(id),n=l.clues.length;
 view.innerHTML='<article class="wrap pg les st g24"><div><a class="bk" href="#learn">'+I.back+'Course</a><h1 style="margin-top:6px">'+esc(l.title)+'</h1></div><div class="prose">'+l.body.map(p=>"<p>"+p+"</p>").join("")+"</div>"
 +(l.indicators?'<section class="st g10"><h3>'+(id==="abbrev"?"Shorthand to know":"Signals to watch for")+'</h3><div class="chips">'+l.indicators.map(i=>'<span class="chip'+(/^\(/.test(i)||id==="abbrev"?" n":"")+'">'+esc(i)+"</span>").join("")+"</div></section>":"")
 +'<section class="st g10" id="exs"><h3>Watch one work</h3></section><section class="st g16" id="try"></section></article>';
 const e=exBox(l.example);$("#exs").appendChild(e);e.mount();const tr=$("#try");
 const nxt=()=>nx?'<a class="btn'+(done(id)?" p":"")+'" href="'+href(nx)+'">Next: '+esc(name(nx))+"</a>":"";
 if(l.quiz&&l.quiz[0].opts){let q=0,right=0;const show=()=>{if(q>=l.quiz.length){S.seen[id]=2;save();tr.innerHTML="<h3>Which trick is it?</h3><p>"+right+" of "+l.quiz.length+" first time. "+(right>l.quiz.length*.7?"You’re ready for the mixed grids.":"Keep the checks in mind as you solve, and come back for another go whenever you like.")+'</p><div class="row">'+nxt()+'<button class="btn q" id="qa">Go again</button></div>';$("#qa",tr).onclick=()=>{q=right=0;show()};return}
   const c=l.quiz[q];let miss=false;tr.innerHTML="<h3>Which trick is it? "+(q+1)+" of "+l.quiz.length+'</h3><p class="mute">Just name the trick. You don’t have to solve the clue.</p><p class="clue">'+mark(c,0)+'</p><div class="row">'+c.opts.map(o=>'<button class="btn" data-o="'+esc(o)+'">'+esc(o)+"</button>").join("")+'</div><div class="st g10" role="status"></div>';
   const out=$("[role=status]",tr);$$("[data-o]",tr).forEach(b=>b.onclick=()=>{if(b.dataset.o!==c.trick){miss=true;b.disabled=true;out.innerHTML="<p>Not this one. "+(c.ind?"Find the word that’s giving an instruction.":"Look for a signal word. Is there one?")+"</p>";return}
    if(!miss)right++;$(".clue",tr).innerHTML=mark(c,3);$(".row",tr).remove();out.innerHTML=LEG+"<p><b>"+esc(c.trick)+".</b> "+esc(c.why)+"</p><p>"+esc(c.explain)+"</p>";const nb=h('<div><button class="btn p">'+(q+1<l.quiz.length?"Next":"Finish")+"</button></div>");$(".btn",nb).onclick=()=>{q++;show();tr.scrollIntoView({block:"start"})};tr.appendChild(nb);$(".btn",nb).focus({preventScroll:true});tr.scrollIntoView({block:"start"})})};show();return}
 if(l.quiz){let q=0,right=0;const show=()=>{if(q>=l.quiz.length){S.seen[id]=2;save();tr.innerHTML="<h3>Which end is the definition?</h3><p>"+right+" of "+l.quiz.length+" first time. Checking both ends is the habit everything else rests on.</p><div>"+nxt()+"</div>";return}
   const c=l.quiz[q];let miss=false;tr.innerHTML='<h3>Which end is the definition? '+(q+1)+" of "+l.quiz.length+'</h3><p class="mute">Don’t solve it. Just pick the end that reads like a plain definition.</p><p class="clue">'+mark(c,0)+'</p><div class="row"><button class="btn" data-e="start">The start</button><button class="btn" data-e="end">The end</button></div><p role="status"></p>';
   $$("[data-e]",tr).forEach(b=>b.onclick=()=>{if(b.dataset.e!==c.at){miss=true;$("[role=status]",tr).textContent="Look again at the other end.";return}
    if(!miss)right++;$(".clue",tr).innerHTML=mark(c,1);$$("[data-e]",tr).forEach(x=>x.disabled=true);$("[role=status]",tr).textContent="Yes. It’s “"+c.def+"”.";const nb=h('<button class="btn p">'+(q+1<l.quiz.length?"Next":"Finish")+"</button>");nb.onclick=()=>{q++;show()};$(".row",tr).appendChild(nb);nb.focus()})};show();return}
 const dn=count(id);tr.innerHTML='<h3>Your turn</h3><p class="mute">'+(dn===n?"You’ve solved all "+n+".":dn?dn+" of "+n+" solved.":n+" clues, with hints whenever you want them.")+'</p><div class="row">'+(dn===n?nxt()+'<a class="btn q" href="#again-'+id+'">Do them again</a>':'<a class="btn p" href="#drill-'+id+'">'+(dn?"Carry on":"Try "+n+" clues")+"</a>"+nxt())+"</div>"}

/* ---------- Toolkit ---------- */
const MORE={anagram:["about","abroad","adrift","all over","altered","amended","at sea","awful","awkward","bad","bent","bizarre","blown up","bust","changed","chopped","cocktail","collapse","converted","crashed","crushed","damaged","dancing","designed","different","disturbed","doctored","drifting","fixed","fancy","flying","foreign","fresh","funny","hammered","horrible","improvised","injured","loose","lost","minced","new","odd","organised","playing","poor","processed","ragged","remix","reform","revolutionary","rigged","rocky","rough","running","scrambled","shaken","shuffled","smashed","spilt","spun","stirred","terrible","tangled","torn","troubled","twisted","unusual","unfortunately","wandering","weird","working","worried","wrong"],container:["amid","between","bearing","bottling","carrying","clutching","covering","keeping","outside","seizing","protecting","stopping","filling","surrounding"],reversal:["around","retiring","revolutionary","going west","turning","over","from the east","setback","flipped"],hidden:["from","inside","among","bits of","contents of","essentially","boxed by"],homophone:["heard","spoken","vocal","sounds like","in speech","on the phone","broadcast","picked up"],deletion:["almost","nearly","unfinished","endlessly","beheaded","briefly","decapitated","not quite","topless"],alternate:["odd characters","ignoring odds","now and then","periodically"],initials:["openers","starters","first","leaders","tips of","tails of"]};
const INDS=Object.entries(MORE).flatMap(([k,v])=>[...new Set(v.concat((LESSONS[k].indicators||[]).filter(x=>!/[()]/.test(x))))].map(t=>[k,t.toLowerCase()]));
function analyse(t){t=t.trim();const m=t.match(/\(([\d,\s-]+)\)\s*$/),n=m?m[1].split(/\D+/).reduce((a,b)=>a+ +b,0):0,body=(m?t.slice(0,m.index):t).trim(),low=" "+body.toLowerCase().replace(/[^a-z0-9' ]+/g," ")+" ",ws=body.split(/\s+/).map(L).filter(Boolean),F=[];
 if(!ws.length)return null;
 if(n){const hit=new Set();for(let i=0;i<ws.length;i++){let s="";for(let j=i;j<ws.length;j++){s+=ws[j];if(s.length===n&&!(i===0&&j===ws.length-1&&ws.length<2)){hit.add([i,j])}if(s.length>=n)break}}
  const an=INDS.filter(x=>x[0]==="anagram"&&low.includes(" "+x[1]+" ")).map(x=>x[1]);
  const sig=an.map(x=>x.split(" ").map(L)).flatMap(p=>ws.map((_,i)=>p.every((q,k)=>ws[i+k]===q)?[i-1,i+p.length]:null).filter(Boolean)),near=[...hit].filter(([i,j])=>sig.some(([a,b])=>j===a||i===b)),use=(near.length?near:[...hit]).map(([i,j])=>ws.slice(i,j+1).join(" "));
  if(use.length)F.push([near.length?"Likely anagram":"Right length for an anagram","“"+use.join("”, “")+"” "+(use.length>1?"each have":"has")+" exactly "+n+" letters"+(near.length?", right next to “"+an[0]+"”, a classic anagram signal.":". Is there a word nearby suggesting change or disorder?"),use[0]]);
  for(const[lab,fn]of[["First letters",w=>w[0]],["Last letters",w=>w[w.length-1]]])if(ws.length>n){const s=ws.map(fn).join("");F.push([lab,"Reading along the clue: "+s+". Look for "+n+" in a row that make a word."])}
  if(INDS.some(x=>x[0]==="reversal"&&low.includes(" "+x[1]+" ")))ws.filter(w=>w.length===n&&w.length>2).forEach(w=>F.push(["Try it backwards",w+" reversed is "+[...w].reverse().join("")+"."]))}
 else F.push(["Add the letter count","Put it in brackets at the end, such as (6), and I can check lengths too."]);
 const by={};INDS.forEach(([k,x])=>{if(low.includes(" "+x+" "))(by[k]=by[k]||[]).push(x)});
 Object.entries(by).forEach(([k,v])=>F.push([LESSONS[k].title+"?","Signal: “"+v.join("”, “")+"”. ",null,k]));
 const ab=[];ABBREVS.forEach(([a,b])=>a.split(", ").forEach(w=>{if(low.includes(" "+w.toLowerCase().replace(/ \(.*/,"")+" "))ab.push(w.replace(/ \(.*/,"")+" = "+b)}));if(ab.length)F.push(["Possible shorthand",ab.slice(0,8).join("; ")+"."]);
 const w=body.replace(/[?!.]+$/,"").split(/\s+/);if(w.length>3)F.push(["Definition",'Try “'+w.slice(0,2).join(" ")+"” at the start or “"+w.slice(-2).join(" ")+"” at the end. It’s always at one end."]);
 return F}
function rack(start,onTap){const el=h('<div class="rk"></div>');let t=[];el.set=s=>{t=[...L(s)].map(ch=>({ch}));el.mix()};el.mix=()=>{const f=t.map(x=>x.ch).join("");for(let k=0;k<6;k++){for(let i=t.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[t[i],t[j]]=[t[j],t[i]]}if(t.map(x=>x.ch).join("")!==f)break}draw()};
 const draw=()=>{el.replaceChildren(...t.map(x=>{const b=document.createElement("button");b.type="button";b.textContent=x.ch;if(x.u)b.className="u";b.onclick=()=>{if(onTap){if(x.u)return;x.u=1;b.className="u";onTap(x.ch)}else{t.splice(t.indexOf(x),1);t.unshift(x);draw()}};return b}))};el.reset=()=>{t.forEach(x=>x.u=0);draw()};if(start)el.set(start);return el}
function tools(){
 view.innerHTML='<div class="wrap pg"><h1>Toolkit</h1><p class="mute" style="margin-top:8px">For when you’re sitting with the paper.</p><div class="cols" style="padding-top:22px"><div class="st g24"><section class="st g10"><h2>Clue X-ray</h2><p class="mute">Type in any clue. It flags the signals, the shorthand and anything the right length, without solving it for you.</p><textarea class="in" id="xr" rows="2" aria-label="Clue" placeholder="Returned beer fit for a king (5)"></textarea><div id="xo"></div><div id="xa" class="st g10"></div></section>'
 +'<section class="st g10"><h2>Letter mixer</h2><p class="mute">Drop in the letters and shuffle until something jumps out.</p><input class="in" id="mx" aria-label="Letters to shuffle" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="LISTEN"><div id="mr"></div><div><button class="btn" id="mb">'+I.mix+'Shuffle</button></div></section></div>'
 +'<section class="st g10"><h2>Look it up</h2><input class="in" id="lq" type="search" aria-label="Search signals and shorthand" placeholder="sailor, back, some"><div id="lo"></div></section></div></div>';
 const x=$("#xr"),o=$("#xo");let ch=null;try{x.value=sessionStorage.getItem("cc-own")||""}catch(e){}
 const run=()=>{try{sessionStorage.setItem("cc-own",x.value)}catch(e){}const f=analyse(x.value);o.innerHTML=f?f.map(q=>'<div class="fnd"><b>'+esc(q[0])+"</b><span>"+esc(q[1])+(q[3]?' <a href="#lesson-'+q[3]+'">See the lesson</a>':"")+"</span>"+(q[2]?'<span><button class="btn q" data-m="'+esc(q[2])+'">Shuffle these letters</button></span>':"")+"</div>").join(""):"";
  $$("[data-m]",o).forEach(b=>b.onclick=()=>{m.value=b.dataset.m;r.set(m.value);r.scrollIntoView({block:"center",behavior:"smooth"})})};
 const m=$("#mx"),r=rack("");$("#mr").appendChild(r);m.oninput=()=>r.set(m.value.slice(0,24));$("#mb").onclick=()=>r.mix();x.oninput=run;run();
 if(SAMPLE){ch=chat({model:"claude-opus-5-5",tier:"complex",chips:()=>x.value.trim()?["Where is the definition?","Give me a small nudge","Explain the full answer"]:["How do I start on a clue?","Which puzzles suit a beginner?"],pre:()=>OWN+"\n\nClue from the learner: "+(x.value.trim()||"(none given)")});$("#xa").append(h("<h3>Ask the tutor about it</h3>"),ch.el);x.onchange=()=>ch.reset()}
 const q=$("#lq"),lo=$("#lo"),dr=()=>{const f=q.value.trim().toLowerCase();if(!f){lo.innerHTML='<p class="mute">Search '+INDS.length+" signal words and "+ABBREVS.length+' bits of shorthand.</p><table>'+ABBREVS.filter((_,i)=>i%9===4).map(a=>"<tr><td>"+esc(a[0])+"</td><td>"+esc(a[1])+"</td></tr>").join("")+"</table>";return}
  const by={};INDS.filter(i=>i[1].includes(f)||i[0].startsWith(f)).forEach(([k,t])=>(by[k]=by[k]||[]).push(t));const ab=ABBREVS.filter(a=>a[0].toLowerCase().includes(f)||a[1].toLowerCase().split(/[ ,]+/).includes(f));
  lo.innerHTML=Object.entries(by).map(([k,v])=>'<div class="fnd"><a href="#lesson-'+k+'"><b>'+esc(LESSONS[k].title)+'</b></a><div class="chips">'+v.map(t=>'<span class="chip">'+esc(t)+"</span>").join("")+"</div></div>").join("")+(ab.length?"<table>"+ab.map(a=>"<tr><td>"+esc(a[0])+"</td><td>"+esc(a[1])+"</td></tr>").join("")+"</table>":"")||'<p class="mute">Nothing for “'+esc(q.value)+"”. Try a shorter word.</p>"};q.oninput=dr;dr()}

/* ---------- tutor chat (only where Claude is available) ---------- */
const RULES="You are a warm, patient tutor teaching British cryptic crosswords to an adult learner. Your reply may be read aloud, so write plain spoken sentences only: no markdown, no lists, no symbols, and spell single letters or letter groups as capitals. Keep it to two to four short sentences. Teach by nudging: give the smallest step that moves the learner forward, name the technique involved, and where it helps finish with one question for them. Never state or spell out the answer unless the learner asks for the answer outright or already has it. If the learner proposes an answer, tell them plainly whether it is right and why.";
const OWN=RULES+" The learner may bring a clue from a published crossword. Work it out carefully yourself before replying: find an answer that fits the definition, the wordplay, the enumeration and any crossing letters all at once. If you cannot find an answer you are confident in, say so plainly and ask for crossing letters; do not invent a parsing. If no clue is given, answer their question about cryptic crosswords in general.";
let DICT=null,dt=null;P.dict.then(d=>{DICT=d;if(!d)return;d.onPartial(e=>dt&&dt.p(e.text));d.onFinal(e=>dt&&dt.f(e.text));d.onState(e=>dt&&dt.s(e.state))});
function chat(cfg){const el=h('<div class="st g10"><div class="log" aria-live="polite"></div><div class="chips"></div><form class="cmp"><textarea class="in" rows="1" aria-label="Your question" placeholder="Ask the tutor"></textarea><button type="button" class="mic" aria-label="Dictate">'+I.mic+'</button><button class="p" aria-label="Send">'+I.send+"</button></form></div>");
 const log=$(".log",el),cp=$(".chips",el),ta=$("textarea",el),mic=$(".mic",el),sb=$(".p",el),fm=$("form",el);let ms=[],on=false,ac=null;mic.hidden=!DICT;
 const bub=(r,t)=>{const b=document.createElement("div");b.className="bub "+r;b.textContent=t;log.appendChild(b);return b};
 const chips=()=>cp.replaceChildren(...cfg.chips().map(t=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=t;b.onclick=()=>send(t);return b}));
 const set=v=>{on=v;sb.innerHTML=v?I.stop:I.send;sb.setAttribute("aria-label",v?"Stop":"Send")};
 async function send(q){q=(q||"").trim();if(on||!q||!SAMPLE)return;hush();ta.value="";bub("user",q);ms.push({role:"user",content:q});const b=bub("assistant","Thinking…");b.scrollIntoView({block:"nearest"});set(true);ac=new AbortController();
  try{const r=await SAMPLE(ms.map((m,i)=>i?m:{role:"user",content:cfg.pre()+"\n\nThe learner says: "+m.content}),{signal:ac.signal,cache:false,modelTier:cfg.tier||"default",...(cfg.model?{model:cfg.model}:{}),onText:u=>{b.textContent=u.text}});b.textContent=r.text;ms.push({role:"assistant",content:r.text});auto(r.text)}
  catch(e){const c=e&&e.code;ms.pop();b.className="bub note";b.textContent=c==="cancelled"?"Stopped.":c==="not_granted"?"The tutor is switched off for this page. Hints still work.":c==="rate_limited"?"The tutor is busy. Give it a minute, then ask again.":"The tutor couldn’t be reached. Check your connection and ask again."}
  set(false);chips()}
 fm.onsubmit=e=>{e.preventDefault();on?ac&&ac.abort():send(ta.value)};ta.onkeydown=e=>{e.stopPropagation();if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();fm.requestSubmit()}};
 mic.onclick=()=>{if(!DICT)return;if(DICT.active()){DICT.stop().catch(()=>{});return}hush();const base=ta.value?ta.value+" ":"";let f="";dt={p:t=>ta.value=base+f+t,f:t=>{f+=t+" ";ta.value=base+f},s:s=>mic.classList.toggle("on",s==="listening"||s==="starting")};DICT.start({language:"en-GB"}).catch(()=>mic.hidden=true)};
 chips();return{el,reset(){ms=[];log.innerHTML="";chips()}}}
function sheet(title,body){const s=h('<div class="sc"><div class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="hd"><h2>'+esc(title)+'</h2><button aria-label="Close">'+I.x+"</button></div></div></div>"),was=document.activeElement;$(".sheet",s).append(...[].concat(body));
 const shut=()=>{s.remove();document.removeEventListener("keydown",k,true);if(was&&was.isConnected)was.focus()},k=e=>{if(e.key==="Escape"){e.stopPropagation();shut()}};document.addEventListener("keydown",k,true);s.onclick=e=>{if(e.target===s)shut()};$(".hd button",s).onclick=shut;document.body.appendChild(s);$(".hd button",s).focus();s.shut=shut;return s}

/* ---------- settings, and carrying progress to another copy of the app ---------- */
function code(){return"CC1."+btoa(JSON.stringify({s:Object.entries(S.solved).filter(([k])=>CL[k]).map(([k,v])=>k+":"+(v.h||0)+(v.r?"r":"")).join(" "),e:S.seen,q:S.srs,y:S.days,t:S.time}))}
function load(t){const d=JSON.parse(atob(t.trim().replace(/^CC1\./,"").replace(/\s+/g,""))),o={};String(d.s||"").split(" ").filter(Boolean).forEach(x=>{const[k,v]=x.split(":");o[k]={h:parseInt(v)||0,r:/r$/.test(v)?1:0}});const n=Object.keys(o).filter(k=>CL[k]).length;if(!n)throw 0;merge({solved:o,seen:d.e,srs:d.q,days:d.y,time:d.t});save();return n}
function settings(){const sw=(k,t,s)=>{const b=h('<button class="sw" role="switch" aria-checked="'+!!S[k]+'"><span><b>'+t+'</b><br><span class="mute sm">'+s+"</span></span><u></u></button>");b.onclick=()=>{S[k]=!S[k];if(k==="voice"&&!S.voice)hush();b.setAttribute("aria-checked",S[k]);save();if(cur)cur.sync()};return b};
 const mv=h('<div class="st g10"><h3>Move your progress</h3><p class="mute sm">Copy your code here, then paste it into the app on another phone or web address. Nothing already there is lost.</p><div class="row"><button class="btn" id="cc">Copy my code</button></div><textarea class="in" rows="2" aria-label="Progress code" placeholder="Paste a code here" style="font:400 15px var(--sans)"></textarea><div class="row"><button class="btn q" id="cl">Load this code</button></div><p role="status"></p></div>'),ta=$("textarea",mv),st=$("[role=status]",mv);ta.onkeydown=e=>e.stopPropagation();
 $("#cc",mv).onclick=async()=>{const c=code();try{await navigator.clipboard.writeText(c);st.textContent="Copied."}catch(e){ta.value=c;ta.select();st.textContent="Select and copy the code above."}};
 $("#cl",mv).onclick=()=>{try{st.textContent="Loaded "+load(ta.value)+" solved clues.";ta.value="";if(!cur)route(1)}catch(e){st.textContent="That code isn’t complete. Copy it again and paste the whole thing."}};
 sheet("Settings",[sw("instant","Confirm answers as you type","Turn off to press Check yourself, like on paper."),sw("voice","Read hints and explanations aloud","The Listen button works either way."),mv])}

/* ---------- the solver: one engine for grids and single clues ---------- */
let cur=null;
function solver(o){
 const ws=o.words,G=o.grid,N=G?G.w*G.h:0,key=(w,k)=>G?w.cells[k]:w.id+":"+k,fill={},ok={},cw={},hn={},note={};
 let w,pos=0,pane="",list=false,wk=[],rk=null,ch=null,tick=null,clean=0,helped=0,wonAt=0;
 if(G){ws.forEach(x=>x.cells.forEach(ci=>(cw[ci]=cw[ci]||{})[x.dir]=x));const g=S.grids[G.id]||"";if(g.length===N)[...g].forEach((c,i)=>{if(c!=="."&&cw[i])fill[i]=c})}
 const lockWord=x=>{ok[x.id]=1;[...L(x.answer)].forEach((c,k)=>fill[key(x,k)]=c)};
 if(!o.fresh)ws.forEach(x=>{if(solved(x.id))lockWord(x)});
 const full=x=>{for(let k=0;k<x.n;k++)if(!fill[key(x,k)])return false;return true},text=x=>Array.from({length:x.n},(_,k)=>fill[key(x,k)]||"?").join("");
 const locked=c=>G?["a","d"].some(d=>cw[c][d]&&ok[cw[c][d].id]):ok[w.id];
 const hc=x=>o.fresh?hn[x.id]||0:S.hint[x.id]||0,lv=x=>Math.min(3,hc(x)%10),addH=(x,v)=>{o.fresh?hn[x.id]=hc(x)+v:S.hint[x.id]=hc(x)+v;if(!o.fresh)soon()};
 const left=()=>ws.filter(x=>!ok[x.id]);
 document.body.classList.add("sv");
 view.innerHTML='<div class="so'+(G?"":" drl")+'"><header class="sh"><a href="'+o.back+'" aria-label="Back">'+I.back+'</a><h1 class="t">'+esc(o.title)+'</h1><span class="c"></span>'+(G?'<button class="bt-l" aria-label="All clues">'+I.list+"</button>":"")+'<button class="bt-s" aria-label="Settings">'+I.cog+'</button></header><div class="bw"><div class="bd"></div></div>'+(G?'<div class="cb"><button class="ar" data-m="-1" aria-label="Previous clue">'+I.back+'</button><div class="tx" aria-live="polite"></div><button class="ar" data-m="1" aria-label="Next clue">'+I.fwd+"</button></div>":"")+'<div class="dk"></div>'+(G?'<div class="li" hidden></div>':"")+"</div>";
 const so=$(".so",view),bd=$(".bd",so),bw=$(".bw",so),dk=$(".dk",so),li=$(".li",so),tx=$(".tx",so),cells={};let cEl=tx;
 if(G)bw.appendChild(li);const wide=matchMedia("(min-width:900px)");
 const place=()=>{if(!G)return;if(wide.matches){so.insertBefore(li,dk);li.hidden=false}else{bw.appendChild(li);li.hidden=!list}};
 if(G){const g=h('<div class="gr'+(G.full?" fu":"")+'" role="group" aria-label="Crossword grid"></div>');g.style.gridTemplateColumns="repeat("+G.w+",var(--c))";g.style.gridAutoRows="var(--c)";const nums={};ws.forEach(x=>nums[x.cells[0]]=x.num);
  for(let i=0;i<N;i++){if(!cw[i]){g.appendChild(document.createElement("span"));continue}const b=document.createElement("button");b.type="button";b.tabIndex=-1;b.dataset.i=i;b.innerHTML=(nums[i]?"<small>"+nums[i]+"</small>":"")+"<span></span>";cells[i]=b;g.appendChild(b)}
  bd.appendChild(g);g.onclick=e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i,c=cw[i];let x=w;if(i===w.cells[pos]&&c.a&&c.d)x=w===c.a?c.d:c.a;else if(!w.cells.includes(i))x=c[w.dir]||c.a||c.d;pick(x,x.cells.indexOf(i))}}
 const size=()=>{if(!G)return;const s=Math.max(19,Math.min(wide.matches?58:44,Math.floor((bd.clientWidth-18-G.w)/G.w),Math.floor((bd.clientHeight-18-G.h)/G.h)));bd.style.setProperty("--c",s+"px");bd.style.fontSize=Math.round(s*.54)+"px"};
 const ro=new ResizeObserver(size);ro.observe(bd);
 function strip(){const{en}=split(w.clue);let k=0;const el=h('<div class="dr"><div class="pg2" aria-hidden="true">'+ws.map(x=>'<i class="'+(x===w?"cu":ok[x.id]?(note[x.id]==="h"?"hp":"on"):"")+'"></i>').join("")+'</div><p class="clue" aria-live="polite"></p><div class="bx"></div></div>');cEl=$(".clue",el);
  const mx=Math.max(...en.split(",").map(Number)),s=Math.min(44,Math.floor((Math.min(bd.clientWidth||360,640)-30)/mx)-2);el.style.fontSize=Math.round(s*.54)+"px";
  en.split(",").forEach(n=>{const r=document.createElement("span");for(let i=0;i<+n;i++,k++){const b=document.createElement("button"),j=k;b.type="button";b.tabIndex=-1;b.style.cssText="width:"+s+"px;height:"+s+"px";b.innerHTML="<span></span>";b.onclick=()=>pick(w,j);cells[key(w,k)]=b;r.appendChild(b)}$(".bx",el).appendChild(r)});
  $(".clue",el).style.lineHeight=1.3;bd.replaceChildren(el)}
 function paint(){const mine=new Set(Array.from({length:w.n},(_,k)=>String(key(w,k))));for(const i in cells){if(!G&&!mine.has(i))continue;const b=cells[i],on=String(key(w,pos))===i;$("span",b).textContent=fill[i]||"";const x=b.classList.contains("pop")?" pop":"";b.className="ce"+(mine.has(i)&&G?" w":"")+(locked(i)?" k":"")+(on&&!ok[w.id]?" s":"")+x}
  $(".c",so).textContent=(ws.length-left().length)+"/"+ws.length}
 function clueText(){const n=ok[w.id]?3:lv(w);const pre=G?"<b>"+w.num+(w.dir==="a"?" Across":" Down")+"</b>":"";
  if(pane==="mix"&&!ok[w.id]){const{body,en}=split(w.clue);cEl.innerHTML=pre;body.split(/\s+/).forEach((t,i)=>{if(!L(t))return;const b=h('<button type="button" class="wd'+(wk.includes(i)?" on":"")+'">'+esc(t)+"</button>");b.setAttribute("aria-pressed",wk.includes(i));b.onclick=()=>{wk=wk.includes(i)?wk.filter(x=>x!==i):wk.concat(i).sort((a,b)=>a-b);clueText();mixLetters()};cEl.appendChild(b)});cEl.appendChild(h('<span class="en">('+en+")</span>"))}
  else cEl.innerHTML=pre+mark(w,n)}
 const mixed=()=>{const b=split(w.clue).body.split(/\s+/);return wk.map(i=>L(b[i])).join("")};
 function mixLetters(){const s=mixed();rk.set(s);const m=$(".mxn",dk);m.textContent=!s?"Tap words in the clue to drop their letters here.":s.length===w.n?s.length+" letters: exactly right for an anagram.":s.length+" letters, and you need "+w.n+"."}
 function bar(){const b=[["hint",I.bulb,"Hint"],["mix",I.mix,"Mixer"]];if(!S.instant)b.push(["check",I.tick,"Check"]);if(canSpeak())b.push(["say",I.spk,"Listen"]);if(!G&&left().length>1)b.push(["skip",I.fwd,"Skip"]);
  const t=h('<div class="tb">'+b.map(x=>'<button type="button" data-t="'+x[0]+'"'+(pane===x[0]?' class="on"':"")+">"+(pane===x[0]?(wide.matches?I.x+"Close":I.kb+"Keys"):x[1]+x[2])+"</button>").join("")+"</div>");
  t.onclick=e=>{const q=e.target.closest("[data-t]");if(!q)return;const v=q.dataset.t;if(v==="check")check(true);else if(v==="say")say(spoken(w));else if(v==="skip")go(1);else{pane=pane===v?"":v;if(pane==="hint"&&!hc(w))hint();else deck();clueText()}};return t}
 function keys(){const k=h('<div class="kb">'+["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"].map((r,i)=>"<div>"+(i===2?'<button type="button" class="key wide" data-k="next">Next</button>':"")+[...r].map(c=>'<button type="button" class="key" data-k="'+c+'">'+c+"</button>").join("")+(i===2?'<button type="button" class="key wide" data-k="del" aria-label="Delete">'+I.del+"</button>":"")+"</div>").join("")+"</div>");
  k.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-k]");if(!b)return;e.preventDefault();press(b.dataset.k)});k.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b&&e.detail===0)press(b.dataset.k)});return k}
 const press=v=>v==="del"?del():v==="next"?go(1):type(v);
 function deck(){dk.replaceChildren();
  if(ok[w.id]){const p=h('<div class="pn"><div class="slot"></div><p><b>'+esc(w.answer)+".</b> "+esc(w.explain)+'</p><div class="ft"></div></div>'),f=$(".ft",p),nx=left().length;dk.appendChild(p);
   const t=theatre(w,Math.min(420,$(".slot",p).clientWidth));$(".slot",p).appendChild(t);t.play();
   const b=h('<button class="btn p">'+(nx?"Next clue":"Finish")+"</button>");b.onclick=()=>nx?go(1):finish();f.appendChild(b);const r=h('<button class="btn q">Replay</button>');r.onclick=()=>t.play();f.appendChild(r);if(SAMPLE)f.appendChild(tutor());return}
  dk.appendChild(bar());
  if(pane==="hint"){const n=lv(w),lab=["Where’s the definition?","Which trick is it?","Give me a nudge"];const p=h('<div class="pn">'+[1,2,3].filter(k=>k<=n).map(k=>'<div class="nt"><i>'+k+"</i><span>"+esc(hintText(w,k))+"</span></div>").join("")+'<div class="ft"></div></div>'),f=$(".ft",p);
   if(n<3){const b=h('<button class="btn p">'+lab[n]+"</button>");b.onclick=hint;f.appendChild(b)}
   const l=h('<button class="btn q">Give me a letter</button>');l.onclick=letter;f.appendChild(l);const s=h('<button class="btn q">Show answer</button>');s.onclick=()=>win(w,true);f.appendChild(s);if(SAMPLE)f.appendChild(tutor());dk.appendChild(p);p.scrollTop=n>1?p.scrollHeight:0}
  else if(pane==="mix"){const p=h('<div class="pn"><p class="mxn"></p><div class="slot"></div><div class="ft"><button class="btn q" data-x="m">'+I.mix+'Shuffle</button><button class="btn q" data-x="c">Start again</button></div></div>');rk=rack("",c=>type(c));$(".slot",p).appendChild(rk);
   $("[data-x=m]",p).onclick=()=>rk.mix();$("[data-x=c]",p).onclick=()=>{for(let k=0;k<w.n;k++)if(!locked(key(w,k)))delete fill[key(w,k)];pos=first(w);persist();rk.reset();paint()};dk.appendChild(p);mixLetters()}
  else dk.appendChild(keys())}
 function tutor(){const b=h('<button class="btn q">Ask the tutor</button>');b.onclick=()=>{const x=w;if(!ch||ch.w!==x){ch=chat({tier:"quick",chips:()=>ok[x.id]?["Explain that more slowly","How would I spot this type next time?"]:["Give me a small nudge","What kind of clue is this?","Is my answer close?"],pre:()=>RULES+"\n\nCurrent clue: "+x.clue+"\nClue type: "+x.type+"\nDefinition: "+x.def+(x.def2?" / "+x.def2:"")+(x.ind?"\nIndicator: "+x.ind:"")+(x.fod?"\nFodder: "+x.fod:"")+"\nAnswer (keep secret unless asked outright): "+x.answer+"\nFull explanation: "+x.explain+"\nLetters entered so far (? is empty): "+text(x)+"\nHints already shown: "+lv(x)+" of 3\nStatus: "+(ok[x.id]?"solved, so you may discuss it freely.":"not solved yet.")});ch.w=x}const p=h('<p class="clue">'+mark(x,ok[x.id]?3:lv(x))+"</p>");sheet("Tutor",[p,ch.el])};return b}
 function hint(){if(lv(w)<3)addH(w,1);pane="hint";clueText();deck();auto(hintText(w,lv(w)))}
 function letter(){const a=L(w.answer);let k=pos;if(fill[key(w,k)]===a[k])k=[...a].findIndex((c,i)=>fill[key(w,i)]!==c);if(k<0)return check(true);addH(w,10);fill[key(w,k)]=a[k];pos=Math.min(k+1,w.n-1);persist();paint();check()}
 const first=x=>{for(let k=0;k<x.n;k++){const i=key(x,k);if(fill[i]&&!(G&&["a","d"].some(d=>cw[i][d]&&ok[cw[i][d].id])))continue;if(!fill[i])return Array.from({length:k},(_,j)=>key(x,j)).some(j=>!(G&&["a","d"].some(d=>cw[j][d]&&ok[cw[j][d].id])))?k:0}return 0};
 function persist(){if(!G||o.fresh)return;let g="";for(let i=0;i<N;i++)g+=fill[i]||".";S.grids[G.id]=g;S.gt[G.id]=Date.now();soon()}
 function pick(x,k){const nw=x!==w;if(nw){hush();pane="";wk=[]}w=x;pos=k;if(list){list=false;place()}if(!G&&nw){strip()}paint();if(nw){clueText();deck();if(G)lists()}}
 function go(d){if(!left().length)return finish();const i=ws.indexOf(w);for(let k=1;k<=ws.length;k++){const x=ws[(i+d*k+ws.length*2)%ws.length];if(!ok[x.id]){if(x!==w)pick(x,first(x));return}}}
 function type(c){if(ok[w.id])return;let k=pos;
  if(locked(key(w,k))&&fill[key(w,k)]!==c)while(k<w.n&&locked(key(w,k)))k++; /* skipping the crossers, or typing straight through them: both work */
  if(k>=w.n)return;const i=key(w,k);if(!locked(i)){fill[i]=c;persist()}k++;const rest=Array.from({length:w.n-Math.min(k,w.n)},(_,j)=>key(w,k+j));pos=Math.min(k,w.n-1);paint();
  if(S.instant){if(full(w)&&(text(w)===L(w.answer)||rest.every(locked)))check();else cross()}}
 function del(){if(ok[w.id])return;let i=key(w,pos);if(!fill[i]||locked(i)){let k=pos-1;while(k>0&&locked(key(w,k)))k--;if(k>=0)pos=k;i=key(w,pos)}if(!locked(i)){delete fill[i];persist()}if(rk&&pane==="mix")rk.reset();paint()}
 function cross(){if(!G)return;ws.forEach(x=>{if(x!==w&&!ok[x.id]&&full(x)&&text(x)===L(x.answer)){win(x,false,true);toast((x.dir==="a"?x.num+" Across":x.num+" Down")+" done too")}})}
 function check(btn){if(ok[w.id])return;if(!full(w)){if(btn)toast("Fill every square first");return}if(text(w)===L(w.answer))return win(w,false);
  toast("Not that one");const e=G?null:$(".bx",bd);if(e){e.classList.remove("shk");void e.offsetWidth;e.classList.add("shk")}else for(let k=0;k<w.n;k++){const b=cells[key(w,k)];if(!locked(key(w,k)))b.classList.add("x");b.classList.remove("shk");void b.offsetWidth;b.classList.add("shk")}}
 function win(x,shown,quiet){lockWord(x);const p=hc(x),help=lv(x)+Math.floor(p/10);record(x,help,shown);delete hn[x.id];note[x.id]=help||shown?"h":"c";help||shown?helped++:clean++;persist();if(o.onSolve)o.onSolve(x);pane="";
  for(let k=0;k<x.n;k++){const b=cells[key(x,k)];if(b)setTimeout(()=>{b.classList.add("pop");setTimeout(()=>b.classList.remove("pop"),480)},k*45)}
  if(!quiet){paint();clueText();deck();auto((shown?"The answer is "+x.answer+". ":"Correct. ")+x.explain);cross()}
  if(!shown&&navigator.vibrate)try{navigator.vibrate(12)}catch(e){}paint();if(G)lists()}
 function toast(t){$$(".toast",bw).forEach(e=>e.remove());const e=h('<div class="toast" role="status">'+esc(t)+"</div>");bw.appendChild(e);setTimeout(()=>e.remove(),1700)}
 function lists(){if(!G)return;const top=li.scrollTop;li.innerHTML=["a","d"].map(d=>"<h3>"+(d==="a"?"Across":"Down")+"</h3>"+ws.filter(x=>x.dir===d).map(x=>'<button type="button" class="it'+(x===w?" cu":"")+(ok[x.id]?" k":"")+'" data-w="'+x.id+'"><b>'+x.num+"</b><span>"+mark(x,0)+"</span>"+(ok[x.id]?I.tick:"")+"</button>").join("")).join("");li.scrollTop=top;
  if(wide.matches){const c=$(".cu",li);if(c&&(c.offsetTop<li.scrollTop||c.offsetTop+c.offsetHeight>li.scrollTop+li.clientHeight))li.scrollTop=c.offsetTop-80}}
 if(G)li.onclick=e=>{const b=e.target.closest("[data-w]");if(!b)return;const x=CL[b.dataset.w];if(x===w){list=false;place()}else pick(x,first(x))};
 function finish(){if($(".fin",so))return;hush();if(o.onFinish)o.onFinish();const sv=ws.map(x=>S.solved[x.id]||{}),un=o.fresh?clean:sv.filter(v=>!v.h&&!v.r).length,t=G?S.time[G.id]||0:Math.round((Date.now()-t0)/1000),nx=o.next;
  const f=h('<div class="fin"><div><h1>'+esc(un===ws.length?"Faultless.":un>=ws.length*.6?"Cracked it.":"All in.")+'</h1><p>'+esc(o.title)+(un===ws.length?", without a single hint.":un?". The ones that needed help will come back in your warm-ups.":". Every one of these comes back in your warm-ups until it sticks.")+'</p><div class="nums"><div><b>'+un+"</b><span>on your own</span></div><div><b>"+(ws.length-un)+"</b><span>with help</span></div><div><b>"+(t<60?t+"s":Math.round(t/60)+"m")+'</b><span>spent</span></div></div><div class="row">'+(nx?'<a class="btn p" href="'+href(nx)+'">Next: '+esc(name(nx))+"</a>":"")+'<a class="btn'+(nx?"":" p")+'" href="'+o.back+'">'+(o.backT||"Done")+"</a>"+(G?'<button class="btn lkb">Look over the grid</button>':"")+"</div></div></div>");
  const b=$(".lkb",f);if(b)b.onclick=()=>f.remove();so.appendChild(f);const a=$(".btn",f);a.focus({preventScroll:true})}
 const t0=Date.now();tick=setInterval(()=>{if(G&&!document.hidden&&left().length&&!o.fresh){S.time[G.id]=(S.time[G.id]||0)+1}},1000);
 const kd=e=>{if($(".sc")||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const btn=e.target.closest&&e.target.closest("button,a");
  if($(".fin",so))return;if(/^[a-zA-Z]$/.test(e.key)){type(e.key.toUpperCase());e.preventDefault()}else if(e.key==="Backspace"){del();e.preventDefault()}
  else if(e.key==="Enter"&&!btn){ok[w.id]?go(1):check(true);e.preventDefault()}else if(e.key===" "&&!btn&&G){const c=cw[w.cells[pos]],x=w.dir==="a"?c.d:c.a;if(x)pick(x,x.cells.indexOf(w.cells[pos]));e.preventDefault()}
  else if(e.key==="Tab"&&!btn){go(e.shiftKey?-1:1);e.preventDefault()}
  else{const mv={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!mv)return;e.preventDefault();if(!G){pos=Math.max(0,Math.min(w.n-1,pos+mv[1]));paint();return}
   let r=Math.floor(w.cells[pos]/G.w),c=w.cells[pos]%G.w;const d=mv[0]?"d":"a";for(;;){r+=mv[0];c+=mv[1];if(r<0||c<0||r>=G.h||c>=G.w)return;const i=r*G.w+c;if(cw[i]){const x=w.cells.includes(i)?w:cw[i][d]||cw[i].a||cw[i].d;pick(x,x.cells.indexOf(i));return}}}};
 document.addEventListener("keydown",kd);
 $(".bt-s",so).onclick=settings;const bl=$(".bt-l",so);if(bl)bl.onclick=()=>{list=!list;place();lists()};
 if(G)$$(".ar",so).forEach(b=>b.onclick=()=>{const i=ws.indexOf(w),x=ws[(i+ +b.dataset.m+ws.length)%ws.length];pick(x,first(x))});
 const wq=()=>{place();size();lists()};wide.addEventListener("change",wq);
 w=null;const f=left()[0]||ws[0];place();pick(f,first(f));size();
 cur={stop(){hush();clearInterval(tick);ro.disconnect();document.removeEventListener("keydown",kd);wide.removeEventListener("change",wq);document.body.classList.remove("sv");if(saveT||G)save();cur=null},
  sync(){if(!o.fresh)ws.forEach(x=>{if(solved(x.id)&&!ok[x.id])lockWord(x)});paint();clueText();if(!pane||pane==="hint")deck();if(G)lists()}}}

/* ---------- routes ---------- */
function route(keep){const hs=(location.hash||"#home").slice(1),y=scrollY;if(cur)cur.stop();else hush();if(keep!==1)$$(".sc").forEach(e=>e.remove());
 const m=hs.match(/^(puzzle|drill|again|lesson)-(.+)$/);let tab="home";route.v=hs;
 if(m&&m[1]==="puzzle"&&PZ[m[2]]){tab="puzzles";const p=PZ[m[2]];solver({title:p.name,back:"#puzzles",backT:"All crosswords",words:p.words,grid:p,next:after(p.id)})}
 else if(m&&(m[1]==="drill"||m[1]==="again")&&LESSONS[m[2]]&&LESSONS[m[2]].clues.length){tab="learn";const l=LESSONS[m[2]];solver({title:l.title,back:"#lesson-"+l.id,backT:"Back to the lesson",words:l.clues,fresh:m[1]==="again",next:after(l.id)})}
 else if(hs==="daily"){const d=dailySet(),again=S.days[today()],ids=again?d.ids:d.ids.slice(d.at||0);solver({title:"Today’s warm-up",back:"#home",words:ids.map(i=>CL[i]),fresh:true,onSolve(x){if(again)return;const i=d.ids.indexOf(x.id),t=d.ids[d.at||0];if(i>=0&&t!==x.id){d.ids.splice(i,1);d.ids.splice(d.at||0,0,x.id)}d.at=(d.at||0)+1;if(d.at>=d.ids.length)S.days[today()]=1;save()}})}
 else if(m&&m[1]==="lesson"){tab="learn";lesson(m[2])}
 else if(hs==="learn"||hs==="course"){tab="learn";learn()}
 else if(hs==="puzzles"){tab="puzzles";gallery()}
 else if(hs==="tools"||hs==="tutor"||hs==="reference"||hs==="practice"){tab="tools";route.v="tools";tools()}
 else home();
 $$(".tabs a").forEach(a=>a.dataset.t===tab?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
 if(keep===1)scrollTo(0,y);else if(!(tab==="learn"&&!m))scrollTo(0,0)}
$("#cog").innerHTML=I.cog;$("#cog").onclick=settings;
$(".tabs div").innerHTML=[["home","Today",I.home],["learn","Learn",I.learn],["puzzles","Puzzles",I.grid],["tools","Toolkit",I.tool]].map(t=>'<a href="#'+t[0]+'" data-t="'+t[0]+'">'+t[2]+t[1]+"</a>").join("");
addEventListener("hashchange",()=>route());addEventListener("pagehide",()=>{if(saveT)save();else store()});route();
})();
