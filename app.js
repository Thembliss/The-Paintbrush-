{
const $=s=>document.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const src=(s,a,small)=>`art/${a[3]||s.id}/${a[0]}${small?'-s':''}.jpg`;
const I={prev:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
grid:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>',
full:'<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/></svg>',go:'<i class="arr"><svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></i>'};

/* ---------- build the lists from data.js ---------- */
$('#dropList').innerHTML=STYLES.map(s=>`<a href="#${s.id}"><img src="${src(s,s.art[0],1)}" alt="" loading="lazy">${s.name}</a>`).join('');
$('#pills').innerHTML=STYLES.map((s,i)=>`<a class="pill glass reveal" style="--d:${i*.07}s" href="#${s.id}"><img src="${src(s,s.art[0],1)}" alt="" loading="lazy"><span><b>${s.name}</b>${s.art.length} pieces</span>${I.go}</a>`).join('');
$('#show').insertAdjacentHTML('afterbegin',STYLES.map((s,i)=>`<img src="img/${s.cut}.webp" alt=""${i?'':' class="on"'}>`).join(''));
$('#rail').innerHTML=STYLES.map(s=>`<a href="#${s.id}"><svg viewBox="0 0 24 24">${s.icon}</svg>${s.short}</a>`).join('');
$('#panels').innerHTML=STYLES.map((s,i)=>`<section class="panel" style="--t:${s.tint};z-index:${i+1}" aria-label="${s.name}"><div class="pin">
<div class="phead"><h2>${s.name}</h2><p>${s.blurb}</p></div>
<div class="bar glass"><button class="round" data-go="-1" aria-label="Previous piece">${I.prev}</button><button class="round" data-go="1" aria-label="Next piece">${I.next}</button><div class="field" aria-live="polite"><b></b><span></span></div><button class="round" data-grid aria-label="Show every piece in ${s.name}" title="Show all">${I.grid}</button><button class="round" data-full aria-label="View full size" title="Full size">${I.full}</button></div>
<div class="flow"><ul class="track" tabindex="0" aria-label="${s.name} pieces">${s.art.map((a,n)=>`<li><button class="card" data-n="${n}" tabindex="-1" aria-label="${a[1]}"><img ${n<3?'':'loading="lazy" '}src="${src(s,a,1)}" alt="${a[1]}. ${a[2]}"><span class="cap"><b>${a[1]}</b>${a[2]}</span></button></li>`).join('')}</ul></div>
<div class="now glass"><img alt=""><span><b></b>${s.short}</span><button class="round" data-go="-1" aria-label="Previous piece">${I.prev}</button><button class="round" data-go="1" aria-label="Next piece">${I.next}</button></div>
<div class="dots" aria-hidden="true">${s.art.map(()=>'<i></i>').join('')}</div></div></section>`).join('');

/* ---------- smooth scrolling ---------- */
const lenis=!calm&&window.Lenis?new Lenis({lerp:.085,wheelMultiplier:.95}):null;
if(lenis){const t=n=>{lenis.raf(n);requestAnimationFrame(t)};requestAnimationFrame(t)}
const panels=$$('.panel'),box=$('#panels'),top=e=>e.getBoundingClientRect().top+scrollY;
const stacked=()=>getComputedStyle(panels[0]).position==='sticky';
function where(id){
  const i=STYLES.findIndex(s=>s.id===id);
  if(i>=0)return stacked()?top(box)+i*panels[0].offsetHeight:top(panels[i]);
  const e=document.getElementById(id); if(!e)return null;
  return id==='home'?0:id==='gallery'?top(box):id==='story'?top(e)-10:top(e);
}
function go(id,jump){const y=where(id);if(y===null)return;
  if(lenis)lenis.scrollTo(y,{duration:1.5,immediate:jump,force:true,easing:t=>1-Math.pow(1-t,4)});else scrollTo(0,y)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();const id=a.hash.slice(1);closeMenus();go(id);try{history.replaceState(null,'','#'+id)}catch{}});
addEventListener('hashchange',()=>go(location.hash.slice(1)));

/* ---------- menus ---------- */
const drop=$('.drop'),menu=$('#menu'),burger=$('#burger');
const setDrop=o=>{drop.classList.toggle('open',o);$('#dropBtn').setAttribute('aria-expanded',o)};
const setMenu=o=>{menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
function closeMenus(){setDrop(false);setMenu(false)}
let since=0;$('#dropBtn').onclick=()=>{if(performance.now()-since>400)setDrop(!drop.classList.contains('open'))};burger.onclick=()=>setMenu(!menu.classList.contains('open'));
let out;drop.onpointerenter=e=>{if(e.pointerType==='mouse'&&innerWidth>1080){clearTimeout(out);if(!drop.classList.contains('open')){since=performance.now();setDrop(true)}}};
drop.onpointerleave=e=>{if(e.pointerType==='mouse'&&innerWidth>1080)out=setTimeout(()=>setDrop(false),350)};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.nav'))closeMenus()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});

/* ---------- each gallery page ---------- */
const decks=panels.map((p,k)=>{
  const s=STYLES[k],track=p.querySelector('.track'),lis=$$('li',track),cards=lis.map(l=>l.firstElementChild),dots=$$('.dots i',p);
  let cur=-1,queued=false,ready=false;
  const step=()=>lis[0].offsetWidth;
  function paint(){queued=false;const w=step(),pos=track.scrollLeft/w,mid=clamp(Math.round(pos),0,lis.length-1);
    lis.forEach((l,i)=>{const raw=i-pos,L=lis.length,d=raw>L/2?raw-L:raw<-L/2?raw+L:raw,a=Math.abs(d),shift=(d-raw)*w;l.style.zIndex=100-Math.round(a*10);
      if(a>3.6){cards[i].style.visibility='hidden';return}
      const sg=Math.sign(d),x=a<1?-.29*a:-.29-(a-1)*.65,sc=a<1?1-.1*a:Math.max(.62,.9-(a-1)*.12);
      cards[i].style.visibility='';cards[i].style.opacity=clamp(3.6-a,0,1);
      cards[i].style.transform=`translateX(${shift+sg*x*w}px) rotateY(${-sg*Math.min(a,1)*13}deg) scale(${sc})`;
      cards[i].firstElementChild.style.filter=a>.05?`brightness(${1-Math.min(a,2)*.09})`:''});
    if(mid!==cur){cur=mid;const a=s.art[cur];lis.forEach((l,i)=>l.classList.toggle('on',i===cur));dots.forEach((l,i)=>l.classList.toggle('on',i===cur));
      p.querySelector('.field b').textContent=a[1];p.querySelector('.field span').textContent=`${cur+1} of ${s.art.length}`;
      p.querySelector('.now b').textContent=a[1];p.querySelector('.now img').src=src(s,a,1)}}
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};
  const to=(i,jump)=>track.scrollTo({left:clamp(i,0,lis.length-1)*step(),behavior:jump||calm||Math.abs(i-cur)>lis.length/2?'instant':'smooth'});
  track.addEventListener('scroll',ask,{passive:true});
  new ResizeObserver(()=>{const c=ready?cur:0;ready=true;to(c,true);ask()}).observe(track);
  track.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();to(cur+d)}else if(e.key==='Enter'){e.preventDefault();view(k,cur)}});
  p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.go)to((cur+ +b.dataset.go+lis.length)%lis.length);else if('grid'in b.dataset)folder(k);else if('full'in b.dataset)view(k,cur);
    else if(b.dataset.n!==undefined){const n=+b.dataset.n;n===cur?view(k,n):to(n)}});
  paint();return{to};
});

/* ---------- folder and full-size viewer ---------- */
const fold=$('#folder'),viewer=$('#viewer');let vk=0,vn=0;
const open=d=>{lenis?.stop();d.showModal()};
[fold,viewer].forEach(d=>{d.addEventListener('close',()=>{if(!fold.open&&!viewer.open)lenis?.start()});$$('[data-close]',d).forEach(b=>b.onclick=()=>d.close())});
function folder(k){const s=STYLES[k];$('#folderTitle').textContent=s.name;$('#masonry').innerHTML='<div>'+s.art.map((a,n)=>`<button data-n="${n}"><img src="${src(s,a,1)}" alt="" loading="lazy"><span>${a[1]}</span></button>`).join('')+'</div>';$('#masonry').onclick=e=>{const b=e.target.closest('button');if(b)view(k,+b.dataset.n)};open(fold);$('#masonry').scrollTop=0}
function view(k,n){vk=k;const s=STYLES[k],L=s.art.length;vn=(n+L)%L;const a=s.art[vn],im=$('#vimg');im.style.opacity=0;im.onload=()=>im.style.opacity=1;im.src=src(s,a);im.alt=`${a[1]}. ${a[2]}`;$('#vtitle').textContent=a[1];$('#vcount').textContent=`${vn+1} of ${L}`;decks[k].to(vn,true);if(!viewer.open)open(viewer)}
$('#vprev').onclick=()=>view(vk,vn-1);$('#vnext').onclick=()=>view(vk,vn+1);
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')view(vk,vn-1);if(e.key==='ArrowRight')view(vk,vn+1)});
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
let sx=0,sy=0;viewer.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});viewer.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx,v=e.changedTouches[0].clientY-sy;if(Math.abs(d)>50&&Math.abs(d)>1.5*Math.abs(v))view(vk,vn+(d<0?1:-1))});

/* ---------- styles section: the lime card follows the list ---------- */
const pills=$$('.pill'),cuts=$$('#show img');let hold=false,turn=0;
const pick=i=>{turn=i;cuts.forEach((c,n)=>c.classList.toggle('on',n===i));pills.forEach((c,n)=>c.classList.toggle('on',n===i))};
pills.forEach((p,i)=>{p.onpointerenter=p.onfocus=()=>{hold=true;pick(i)};p.onpointerleave=p.onblur=()=>hold=false});pick(0);
if(!calm)setInterval(()=>{if(!hold&&!document.hidden)pick((turn+1)%STYLES.length)},3200);

/* ---------- reveals and scroll-linked movement ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.reveal').forEach(e=>io.observe(e));
const q=$('#quote');q.innerHTML=q.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');const words=$$('span',q);
const lays=$$('.lay'),pins=$$('.pin'),nav=$('.nav'),rail=$$('#rail a'),marks=$$('#menu>a'),wall=$('.wall img'),hand=$('.hand img');
let mx=0,my=0,cx=0,cy=0,last=0,dirty=true;
if(!calm&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(scrollY<innerHeight)dirty=true},{passive:true});
addEventListener('scroll',()=>dirty=true,{passive:true});addEventListener('resize',()=>dirty=true);
function frame(){
  if(Math.abs(mx-cx)+Math.abs(my-cy)>.002&&scrollY<innerHeight)dirty=true;
  if(dirty){dirty=false;const y=scrollY,H=innerHeight;
    if(!calm){
      cx+=(mx-cx)*.07;cy+=(my-cy)*.07;
      if(y<H*1.2)lays.forEach(l=>{const d=+l.dataset.depth;l.style.transform=`translate3d(${cx*d*2}px,${cy*d+y*d*.011}px,0)`});
      $('.paper').style.transform=`translate3d(0,${-7*y/Math.max(1,document.body.scrollHeight-H)}vh,0)`;
      if(stacked())pins.forEach((p,i)=>{const n=panels[i+1];if(!n)return;const t=clamp(1-n.getBoundingClientRect().top/panels[i].offsetHeight,0,1);p.style.transform=t?`translateY(${-t*5}%) scale(${1-t*.1})`:'';p.style.opacity=clamp(1-t*1.5,0,1)});
      [[wall,-7],[hand,-13]].forEach(([e,r])=>{const b=e.parentElement.getBoundingClientRect();e.style.setProperty('--y',clamp((H-b.top)/(H+b.height),0,1)*r+'%')});
      const b=q.getBoundingClientRect(),t=clamp((H*.86-b.top)/(H*.62),0,1);words.forEach((w,i)=>w.classList.toggle('in',i<t*words.length+.01&&t>0));
    }
    const g=box.getBoundingClientRect(),inG=g.top<H*.4&&g.bottom>H*.5;
    let k=0;panels.forEach((p,i)=>{if(p.getBoundingClientRect().top<H*.5)k=i});
    rail.forEach((r,i)=>r.classList.toggle('on',i===k));
    const R=$('#rail');R.style.opacity=inG?1:0;R.style.visibility=inG?'visible':'hidden';R.style.transition='opacity .4s,visibility .4s';
    let m='home';for(const id of['artist','styles','community'])if(document.getElementById(id).getBoundingClientRect().top<H*.5)m=id;
    marks.forEach(a=>a.classList.toggle('on',a.hash==='#'+m&&!inG));$('#dropBtn').classList.toggle('on',inG);
    if(Math.abs(y-last)>6){nav.classList.toggle('hide',y>last&&y>120&&!inG&&!menu.classList.contains('open')&&!drop.classList.contains('open'));last=y}
  }
  requestAnimationFrame(frame)}
frame();

$('#copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('fairuj2000@gmail.com');b.textContent='Copied'}catch{b.textContent='Select and copy'}setTimeout(()=>b.textContent='Copy email',2200)};
if(location.hash)addEventListener('load',()=>go(location.hash.slice(1),true));
}
