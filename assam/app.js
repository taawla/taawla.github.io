const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const G=window.gsap,anim=!!G&&!RM;
if(G&&window.ScrollTrigger)G.registerPlugin(ScrollTrigger);

/* ---------- teas and the light each one gives ---------- */
const LIGHT={'الكل':['#ff8a2b','#ffe0b0'],'الشاي الأسود':['#ff6a1f','#ffd39a'],'الشاي الأخضر':['#79c63c','#eaffbe'],'شاي الأولونغ':['#f3b52c','#fff1bd'],'الشاي المنكه':['#f2586f','#ffd9d2'],'ماتشا':['#a9dc35','#f5ffbd'],'أدوات الشاي':['#dcc6a6','#fffaf0']};
const CATS=Object.keys(LIGHT);
const byId=Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
const lightOf=p=>LIGHT[CATS.slice(1).find(c=>p.c[0]===c)||CATS.slice(1).find(c=>p.c.includes(c))||'الكل'];
const glow=p=>{const [c,k]=lightOf(p);return `--c:${c};--k:${k}`};
const money=n=>n.toFixed(2)+' <small>ر.س</small>';
const inStock=p=>p.v.some(v=>v.s),firstV=p=>Math.max(0,p.v.findIndex(v=>v.s)),minP=p=>Math.min(...p.v.map(v=>v.p));
const norm=s=>(s||'').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
const art=p=>`<img src="leaf/${p.id}.webp" alt="" loading="lazy" width="480" height="480">`;
const PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

const card=p=>{const ok=inStock(p);return `<article class="card press-in${ok?'':' out'}" style="${glow(p)}" data-id="${p.id}"><button class="op" type="button" data-open="${p.id}" aria-label="${p.n}"><span class="art">${art(p)}</span></button>${ok?'':'<span class="oos">نفدت الكمية</span>'}<h3>${p.n}</h3><span class="ct">${p.c.join('، ')}</span><div class="ft"><span class="price">${p.v.length>1?'<small class="from">يبدأ من</small>':''}${money(minP(p))}</span>${ok?`<button class="gb add press" type="button" data-add="${p.id}" aria-label="أضف ${p.n} إلى السلة">${PLUS}</button>`:''}</div></article>`};
$('#lux').innerHTML=[2087,3924,3584].map(i=>card(byId[i])).join('');
$('#all').innerHTML=PRODUCTS.map(card).join('');
$('#promo').innerHTML=Array(4).fill('<span>بمناسبة إطلاق موقعنا الإلكتروني الجديد، استمتع بخصم 10% على جميع المنتجات</span><span>مشتريات 200 ريال وأعلى التوصيل علينا لفترة محدودة</span>').join('');

/* ---------- press: shrink under the finger, light up at the touched point, spring back ---------- */
const burst=$('#burst');let held=null;
const flash=(x,y,c)=>{if(!anim)return;burst.style.setProperty('--bc',c||'');if(!c)burst.style.removeProperty('--bc');G.killTweensOf(burst);G.fromTo(burst,{x,y,scale:.35,opacity:.85},{scale:1.5,opacity:0,duration:.6,ease:'power2.out'})};
const release=()=>{if(!held)return;const el=held;held=null;el.classList.remove('down');if(anim)G.to(el,{scale:1,duration:.65,ease:'elastic.out(1.1,.42)',overwrite:'auto',clearProps:'scale,transform'})};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.press'),el=b||e.target.closest('.card');if(!el||el.disabled||(e.button&&e.button>0))return;release();held=el;el.classList.add('down');
 if(anim)G.to(el,{scale:b?.93:.965,duration:.13,ease:'power2.out',overwrite:'auto'});
 if(b){const r=b.getBoundingClientRect();if(b.classList.contains('gb')&&anim){const s=document.createElement('span');s.className='spark';b.append(s);G.fromTo(s,{x:e.clientX-r.left,y:e.clientY-r.top,scale:.2,opacity:.9},{scale:r.width/55+1,opacity:0,duration:.6,ease:'power2.out',onComplete:()=>s.remove()})}
  flash(e.clientX,e.clientY,getComputedStyle(b).getPropertyValue('--c').trim()||null);if(e.pointerType==='touch'&&navigator.vibrate)try{navigator.vibrate(8)}catch(x){}}},{passive:true});
for(const t of ['pointerup','pointercancel','blur'])addEventListener(t,release);

/* ---------- letters rise from below, then the real text is put back (nothing stays cut or hidden) ---------- */
const DUAL=/[ئبتثجحخسشصضطظعغفقكلمنهيـ]/,JOIN=/[آأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهويى]/,MARK=/[\u064B-\u0652\u0670]/,Z='\u200d';
const letters=w=>{const u=[];for(const ch of w){if(u.length&&(MARK.test(ch)||(/[اأإآ]/.test(ch)&&/^ل[\u064B-\u0652]*$/.test(u[u.length-1]))))u[u.length-1]+=ch;else u.push(ch)}
 const last=x=>[...x].filter(c=>!MARK.test(c)).pop();
 return u.map((x,i)=>{const a=i>0&&DUAL.test(last(u[i-1]))&&JOIN.test(x[0]),b=i<u.length-1&&DUAL.test(last(x))&&JOIN.test(u[i+1][0]);return `<span class="lt">${a?Z:''}${x}${b?Z:''}</span>`}).join('')};
const riseIn=(el,delay=0,fast)=>{el.classList.remove('pre');if(!anim)return;if(el._stop)el._stop();const text=el.textContent;
 el.setAttribute('aria-label',text);el.innerHTML=text.split(' ').map(w=>`<span class="wd" aria-hidden="true">${letters(w)}</span>`).join(' ');
 const back=()=>{el._stop=null;t.kill();el.textContent=text;el.removeAttribute('aria-label')};
 const t=G.fromTo(el.querySelectorAll('.lt'),{yPercent:125},{yPercent:0,duration:fast?.5:.75,ease:'expo.out',stagger:fast?.01:.02,delay,onComplete:()=>back()});el._stop=back};
if(anim){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){io.unobserve(e.target);riseIn(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
 $$('[data-rise]').forEach(h=>{h.classList.add('pre');io.observe(h)})}

/* ---------- smooth scroll (mouse only: phones keep their own) ---------- */
let lenis=null;
if(window.Lenis&&FINE&&anim){lenis=new Lenis({lerp:.12});lenis.on('scroll',()=>ScrollTrigger.update());G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}
let unhold=()=>{};
const goTo=y=>{unhold();return lenis?lenis.scrollTo(y,{duration:1.1}):scrollTo({top:y,behavior:RM?'auto':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();goTo(a.getAttribute('href')==='#top'?0:t.getBoundingClientRect().top+scrollY+(t.id==='shop'?46:36))});

/* ---------- the scene: tea lit from behind ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const L={on:anim?0:1,f:0,px:0,py:0,r:255,g:138,b:43,R:255,G:224,B:176};
let paintScene=()=>{};
(()=>{const N=124,can=$('#can'),ctx=can.getContext('2d',{alpha:false}),files=[],phone=()=>innerWidth<960&&innerWidth/innerHeight<1.05;let last=-1;
 const DIR=phone()?'teap/f':'tea/f',src=i=>DIR+String(i+1).padStart(3,'0')+'.webp';
 /* frames stay compressed in memory; only the few around the current position are ever decoded */
 const bmp=new Map(),busy=new Set();let dir=1,near=true,prev=0,loading=false;
 const decode=b=>window.createImageBitmap?createImageBitmap(b):new Promise((ok,no)=>{const u=URL.createObjectURL(b),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=no;im.src=u});
 const free=b=>b.close?b.close():b.src='',target=()=>Math.max(0,Math.min(N-1,Math.round(L.f)));
 const keep=k=>{const d=(k-target())*dir;return near&&d>=-1&&d<=10};
 const best=()=>{const t=target();let i=-1;for(const k of bmp.keys())if(i<0||Math.abs(k-t)<Math.abs(i-t))i=k;return i};
 const tidy=()=>{const b0=best();for(const [k,b] of bmp)if(!keep(k)&&(k!==b0||!near)){free(b);bmp.delete(k)}};
 const take=j=>{busy.add(j);decode(files[j]).then(b=>{busy.delete(j);if(near&&(keep(j)||!bmp.size)){bmp.set(j,b);paint()}else free(b);pump()}).catch(()=>{busy.delete(j);files[j]=null})};
 const pump=()=>{if(!near)return;const t=target();for(const o of [0,1,2,3,4,5,6,7,8,9,10,-1]){if(busy.size>=3)return;const j=t+o*dir;if(files[j]&&!bmp.has(j)&&!busy.has(j))take(j)}
  if(!files[t]&&!busy.size){const b=best();for(let k=1;k<N;k++){const j=files[t-k]?t-k:files[t+k]?t+k:-1;if(j<0)continue;if(b<0||Math.abs(j-t)<Math.abs(b-t))take(j);break}}};
 const get=async i=>{try{const r=await fetch(src(i));if(r.ok){files[i]=await r.blob();pump()}}catch(e){}};
 const load=async()=>{if(loading)return;loading=true;await get(0);if(RM)return;const order=Array.from({length:N-1},(_,i)=>i+1);const next=async()=>{while(order.length)await get(order.shift())};for(let k=0;k<6;k++)next()};
 const size=()=>{const d=Math.min(devicePixelRatio||1,2.5);can.width=Math.round(can.clientWidth*d);can.height=Math.round(can.clientHeight*d);ctx.imageSmoothingQuality='high';paint()};
 function paint(){const t=target();if(t!==prev){dir=t<prev?-1:1;prev=t}const i=best(),im=i<0?null:bmp.get(i),W=can.width,H=can.height;
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#0b0807';ctx.fillRect(0,0,W,H);
  let dw,dh,dx,dy,cx,rad;const ar=1440/1412;
  if(phone()){dh=Math.min(H*.6,W*1.32/ar);dw=dh*ar;dx=W*.5-dw*.51;dy=H*.735-dh*.81;cx=W*.5;rad=Math.max(W*.98,H*.46)}
  else{dh=Math.min(H*1.02,W*.62);dw=dh*ar;cx=W*.28;dx=cx-dw*.5;dy=H*.9-dh*.81;rad=dh*.78}
  const x=cx+L.px*W*.07,y=dy+dh*.47+L.py*H*.035,boost=1+.16*Math.sin(Math.min(1,L.f/90)*Math.PI),o=L.on;
  if(o>0){const g=ctx.createRadialGradient(x,y,0,x,y,rad*boost),mix=(a,b,k)=>Math.round(a+(b-a)*k),bg=[11,8,7],c=[L.r,L.g,L.b],k=[L.R,L.G,L.B],st=(p,col,q)=>g.addColorStop(p,`rgb(${[0,1,2].map(n=>mix(bg[n],col[n],q*o)).join()})`);
   st(0,k,1);st(.14,k.map((v,n)=>mix(v,c[n],.35)),1);st(.36,c,.9);st(.58,c,.48);st(.78,c,.17);st(.92,c,.04);st(1,c,0);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  if(im){ctx.globalCompositeOperation='multiply';ctx.drawImage(im,dx,dy,dw,dh)}
  tidy();pump()}
 paintScene=()=>{if(near)paint()};
 new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;near?paint():tidy()},{rootMargin:'40% 0px'}).observe($('#top'));
 new ResizeObserver(size).observe(can);load();
 /* sentences change as the tea moves; each one rises once and stays put */
 const caps=$$('.cap'),hs=caps.map(c=>c.firstElementChild);let at=0;
 const show=i=>{if(i===at)return;const o=caps[at];at=i;hs.forEach((h,k)=>{if(k!==i&&h._stop)h._stop()});caps.forEach(c=>c!==o&&c.classList.remove('on'));
  G.killTweensOf(caps);G.to(o,{opacity:0,y:-10,duration:.18,ease:'power2.out',onComplete:()=>{o.classList.remove('on');G.set(o,{clearProps:'all'})}});const c=caps[i];G.set(c,{clearProps:'all'});c.classList.add('on');riseIn(hs[i],.05,i>0)};
 if(anim){riseIn(hs[0],.35);
  G.timeline({delay:.15}).to(L,{on:.55,duration:.09}).to(L,{on:.12,duration:.08}).to(L,{on:.8,duration:.1}).to(L,{on:.4,duration:.09}).to(L,{on:1,duration:.9,ease:'power2.out'}).eventCallback('onUpdate',()=>paintScene());
  /* one swipe down plays the whole scene, coming back up plays it backwards; every frame is shown in order */
  const END=N-6,FPS=40;let way=0,seen=false,lock=false,pf=0,stall=0,began=0,sy=scrollY;
  const unlock=unhold=()=>{if(!lock)return;lock=false;if(lenis&&!open)lenis.start()};
  const halt=()=>{G.ticker.remove(step);way=0;unlock()};
  const step=(t,dt)=>{dt=Math.min(dt,50);const c=L.f;let n=Math.max(0,Math.min(END,pf+way*dt/1000*FPS)),to=way>0?Math.floor(n):Math.ceil(n);
   for(let i=c+way;(to-i)*way>=0;i+=way)if(!bmp.has(i)){stall+=dt;if(stall<700){to=i-way;n=i-way*.001}break}
   if(to!==c){stall=0;L.f=to;paint()}else if(!bmp.has(c))pump();pf=n;const p=pf/END;
   show(way>0?(p<.34?1:p<.67?2:3):p<.55?0:at);if(p>.86||performance.now()-began>6000)unlock();if(way>0?pf>=END:pf<=0){if(way>0)seen=true;halt()}};
  const play=(w,hold)=>{if(way===w||(w>0?pf>=END:pf<=0))return;way=w;stall=0;began=performance.now();G.ticker.remove(step);G.ticker.add(step);if(hold){lock=true;if(lenis)lenis.stop()}else unlock()};
  /* once the scene is out of sight it waits, finished, to be played back on the way up */
  new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting)return;halt();seen=true;pf=L.f=END;show(3);paintScene()}).observe($('#top'));
  const swallow=e=>{if(e.cancelable)e.preventDefault();e.stopPropagation()},top=()=>scrollY<12&&!open;
  let ty=0,tx=0,fresh=false;
  addEventListener('touchstart',e=>{ty=e.touches[0].clientY;tx=e.touches[0].clientX;fresh=true;if(seen&&way>0)unlock()},{passive:true});
  addEventListener('touchmove',e=>{if(open)return;const dy=e.touches[0].clientY-ty;if(fresh&&top()&&dy&&Math.abs(dy)>=Math.abs(e.touches[0].clientX-tx)&&!(way>0&&dy<0))play(dy<0?1:-1,dy<0);fresh=false;if(lock&&e.cancelable)e.preventDefault()},{passive:false});
  addEventListener('wheel',e=>{if(open||e.ctrlKey)return;if(top()&&!lock&&e.deltaY&&!(way>0))play(e.deltaY>0?1:-1,e.deltaY>0);if(lock)swallow(e)},{passive:false,capture:true});
  addEventListener('keydown',e=>{if(open||document.activeElement!==document.body||!['ArrowDown','PageDown',' '].includes(e.key))return;if(top()&&way<1)play(1,true);if(lock)swallow(e)},true);
  addEventListener('scroll',()=>{const d=scrollY-sy;sy=scrollY;if(lock||Math.abs(d)<2||scrollY>innerHeight*.6)return;if(d<0)play(-1);else if(scrollY>20)play(1)},{passive:true});
  /* the light leans towards the finger */
  const lean=e=>{if(scrollY>$('#top').offsetHeight)return;G.to(L,{px:e.clientX/innerWidth*2-1,py:e.clientY/innerHeight*2-1,duration:.7,ease:'power3.out',overwrite:'auto',onUpdate:paintScene})};
  $('#top').addEventListener(FINE?'pointermove':'pointerdown',lean,{passive:true})}
})();

/* ---------- choosing a tea changes the light of the whole page ---------- */
const root=document.documentElement;let cat='الكل';
$('#moods').innerHTML='<span class="lamp" aria-hidden="true"></span>'+CATS.map((c,i)=>`<button class="mood press${i?'':' on'}" type="button" data-m="${c}" aria-pressed="${!i}" style="--c:${LIGHT[c][0]}"><i></i>${c}</button>`).join('');
const lampTo=(box,on,jump)=>{const l=box.querySelector('.lamp');if(!on||!on.offsetWidth)return;const z={x:on.offsetLeft,width:on.offsetWidth};if(anim&&!jump)G.to(l,{...z,duration:.5,ease:'back.out(1.35)',overwrite:true});else if(G)G.set(l,z);else{l.style.transform=`translateX(${z.x}px)`;l.style.width=z.width+'px'}};
const filter=()=>{const q=norm($('#q').value.trim());let n=0;$$('#all .card').forEach(el=>{const p=byId[el.dataset.id],ok=(cat==='الكل'||p.c.includes(cat))&&(!q||norm(p.n+' '+p.c.join(' ')).includes(q));el.hidden=!ok;if(ok)n++});$('#empty').hidden=n>0;if(window.ScrollTrigger)ScrollTrigger.refresh()};
const setCat=c=>{if(c===cat)return;cat=c;const [a,b]=LIGHT[c];root.style.setProperty('--lit',a);root.style.setProperty('--core',b);const m=$(`[data-m="${c}"]`),row=$('#moods');
 $$('.mood').forEach(x=>{x.classList.toggle('on',x===m);x.setAttribute('aria-pressed',x===m)});lampTo(row,m);
 row.scrollBy({left:m.getBoundingClientRect().left+m.offsetWidth/2-row.getBoundingClientRect().left-row.clientWidth/2,behavior:RM?'auto':'smooth'});
 const x=hex(a),y=hex(b),z={r:x[0],g:x[1],b:x[2],R:y[0],G:y[1],B:y[2]};Object.assign(L,z);paintScene();
 filter();const top=$('#all').getBoundingClientRect().top;if(top<60)goTo(scrollY+top-110);
 if(anim)G.fromTo($$('#all .card').filter(e=>!e.hidden).slice(0,8),{scale:.93,y:18},{scale:1,y:0,duration:.5,ease:'back.out(1.6)',stagger:.035,overwrite:true,clearProps:'transform,scale'})};
$('#moods').addEventListener('click',e=>{const b=e.target.closest('.mood');if(b)setCat(b.dataset.m)});
$('#q').addEventListener('input',filter);

/* ---------- cart ---------- */
const KEY='assam-light-cart';let cart=[];try{cart=JSON.parse(localStorage.getItem(KEY)||'[]').filter(l=>byId[l.id]&&byId[l.id].v[l.v])}catch(e){}
const sums=()=>cart.reduce((a,l)=>{a.n+=l.q;a.s+=l.q*byId[l.id].v[l.v].p;return a},{n:0,s:0});
const roll=(el,html,d)=>{if(el.innerHTML===html)return;el.innerHTML=html;if(anim&&d)G.fromTo(el,{y:d*12,opacity:0},{y:0,opacity:1,duration:.26,ease:'power3.out',overwrite:true,clearProps:'transform,opacity'})};
let lastS=0;
const render=()=>{try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}const {n,s}=sums(),d=Math.sign(s-lastS);lastS=s;
 $$('[data-n]').forEach(b=>{b.hidden=!n;if(b.textContent!==String(n)){b.textContent=n;if(anim&&n)G.fromTo(b,{scale:1.7},{scale:1,duration:.6,ease:'elastic.out(1.1,.4)',overwrite:true})}});
 $$('[data-add]').forEach(b=>{const q=cart.reduce((a,l)=>a+(l.id===+b.dataset.add?l.q:0),0),h=q?`<span class="q">${q}</span>`:PLUS;const now=b.dataset.q||'0';if(now!==String(q)){b.dataset.q=q;b.querySelectorAll('svg,.q').forEach(x=>x.remove());b.insertAdjacentHTML('afterbegin',h)}});
 $('#cL').innerHTML=cart.map((l,i)=>{const p=byId[l.id],v=p.v[l.v];return `<div class="line" style="${glow(p)}"><span class="art">${art(p)}</span><div><b>${p.n}</b><small>${v.l?v.l+'، ':''}${v.p.toFixed(2)} ر.س</small></div><div class="qty"><button class="press" type="button" data-cq="${i}" data-d="1" aria-label="زيادة ${p.n}">+</button><span>${l.q}</span><button class="press" type="button" data-cq="${i}" data-d="-1" aria-label="إنقاص ${p.n}">−</button></div></div>`}).join('')||'<p class="empty">السلة فاضية</p>';
 roll($('#cS'),money(s),d);$('#cB').hidden=!n;$('#cF').hidden=!n};
const addLine=(id,v,q)=>{const l=cart.find(x=>x.id===id&&x.v===v);l?l.q+=q:cart.push({id,v,q});render()};
$('#cL').addEventListener('click',e=>{const b=e.target.closest('[data-cq]');if(!b)return;const i=+b.dataset.cq;cart[i].q+=+b.dataset.d;if(cart[i].q<1)cart.splice(i,1);render()});
$('#cGo').addEventListener('click',()=>toast('نموذج عرض: الطلب ما ينرسل'));
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1900)};
/* the tea flies to the cart */
const fly=(from,p)=>{if(!anim||!from)return;const t=$$('[data-cart]').find(b=>b.offsetWidth&&b.getBoundingClientRect().width);if(!t)return;const a=from.getBoundingClientRect(),b=t.getBoundingClientRect(),z=66,g=document.createElement('div');g.className='art ghost';g.style.cssText=glow(p)+`;width:${z}px;border-radius:22px;box-shadow:0 0 40px ${lightOf(p)[0]}`;g.innerHTML=art(p).replace('loading="lazy" ','');document.body.append(g);
 const x0=a.left+a.width/2-z/2,y0=a.top+a.height/2-z/2,x1=b.left+b.width/2-z*.15,y1=b.top+b.height/2-z*.15;
 G.timeline({onComplete:()=>{g.remove();G.fromTo(t,{scale:1.14},{scale:1,duration:.6,ease:'elastic.out(1.1,.4)',clearProps:'transform,scale'})}}).set(g,{x:x0,y:y0}).to(g,{x:x1,duration:.62,ease:'power1.inOut'},0).to(g,{y:Math.min(y0,y1)-70,duration:.26,ease:'power2.out'},0).to(g,{y:y1,duration:.36,ease:'power2.in'},.26).to(g,{scale:.3,duration:.62,ease:'power1.in'},0)};

/* ---------- sheets ---------- */
let open=null,back=null;const ov=$('#ov');
const showS=s=>{if(open)open.classList.remove('on');back=back||document.activeElement;open=s;s.querySelector('.sb').scrollTop=0;s.classList.add('on');ov.classList.add('on');document.body.style.overflow='hidden';lenis&&lenis.stop();s.focus({preventScroll:true})};
const hideS=()=>{if(!open)return;open.classList.remove('on');open=null;ov.classList.remove('on');document.body.style.overflow='';lenis&&lenis.start();if(back&&back.isConnected)back.focus({preventScroll:true});back=null};
ov.addEventListener('click',hideS);$$('[data-close]').forEach(b=>b.addEventListener('click',hideS));$$('[data-cart]').forEach(b=>b.addEventListener('click',()=>{render();showS($('#csheet'))}));
addEventListener('keydown',e=>{if(!open)return;if(e.key==='Escape')return hideS();if(e.key!=='Tab')return;const f=[...open.querySelectorAll('button:not(:disabled)')].filter(x=>x.offsetWidth),a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===open)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}});
/* pull down to close */
$$('.sheet').forEach(sh=>{const sc=sh.querySelector('.sb');let y0=0,x0=0,dy=0,on=false,ok=false,ly=0,lt=0,v=0;
 sh.addEventListener('touchstart',e=>{const t=e.touches[0];ok=innerWidth<960&&e.touches.length===1&&(sc.scrollTop<=0||!sc.contains(e.target));on=false;dy=v=0;x0=t.clientX;y0=ly=t.clientY;lt=e.timeStamp},{passive:true});
 sh.addEventListener('touchmove',e=>{if(!ok)return;const t=e.touches[0],d=t.clientY-y0;if(!on){if(d<-4||Math.abs(t.clientX-x0)>Math.abs(d)+4){ok=false;return}if(d<7)return;on=true;y0=t.clientY;release();sh.classList.add('drag');ov.classList.add('drag')}
  e.preventDefault();const dt=e.timeStamp-lt;if(dt>0)v=v*.5+(t.clientY-ly)/dt*.5;ly=t.clientY;lt=e.timeStamp;dy=Math.max(0,t.clientY-y0);sh.style.transform=`translateY(${dy}px)`;ov.style.opacity=1-dy/sh.offsetHeight*.8},{passive:false});
 const end=e=>{if(!on)return;on=ok=false;if(e.timeStamp-lt>90)v=0;const go=e.type==='touchend'&&(dy>sh.offsetHeight*.28||(v>.45&&dy>20));if(go&&open===sh)hideS();sh.classList.remove('drag');ov.classList.remove('drag');sh.style.transform='';ov.style.opacity=''};
 sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end)});

/* ---------- product ---------- */
let cur=null,cv=0,cq=1,gone=null;
const optsHTML=(p,on)=>p.v.length>1||p.v[0].l?p.v.map((v,i)=>`<button class="opt press${i===on?' on':''}" type="button" data-v="${i}" aria-pressed="${i===on}"${v.s?'':' disabled'}>${v.l}<small>${v.s?v.p.toFixed(2)+' ر.س':'نفدت'}</small></button>`).join(''):'';
const mark=(box,i)=>$$(box+' .opt').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)});
const paintP=d=>{roll($('#pP'),money(cur.v[cv].p*cq),d);roll($('#pQ'),String(cq),d);mark('#pO',cv)};
const openP=(id,from)=>{const p=cur=byId[id];cv=firstV(p);cq=1;const sh=$('#psheet'),[c,k]=lightOf(p),a=$('#pArt');sh.style.setProperty('--c',c);sh.style.setProperty('--k',k);sh.style.setProperty('--lit',c);sh.style.setProperty('--core',k);
 a.innerHTML=art(p).replace('loading="lazy" ','');$('#pN').textContent=p.n;$('#pC').textContent=p.c.join('، ');$('#pO').innerHTML=optsHTML(p,cv);
 const D=$('#pD');D.innerHTML='';for(const t of p.d.replace(/&amp;/g,'&').split('•').map(x=>x.trim()).filter(Boolean)){const e=document.createElement('p');e.textContent=t;D.append(e)}
 const ok=inStock(p),b=$('#pAdd');b.disabled=!ok;sh.classList.toggle('no',!ok);b.firstChild.textContent=ok?'إضافة إلى السلة':'نفدت الكمية';paintP(0);showS(sh);
 /* the same tea grows out of its card into the sheet */
 if(gone)gone();const src=from&&from.querySelector('.art');
 if(anim&&src&&innerWidth<960){const r=src.getBoundingClientRect(),w=a.offsetWidth,top=innerHeight-sh.offsetHeight+a.offsetTop+sh.querySelector('.sb').offsetTop-(a.offsetParent===sh?sh.querySelector('.sb').offsetTop:0),left=(innerWidth-w)/2,g=src.cloneNode(true);
  g.classList.add('ghost');g.style.cssText=glow(p)+`;width:${w}px;border-radius:30px`;document.body.append(g);a.style.visibility='hidden';src.style.visibility='hidden';
  const t=G.fromTo(g,{x:r.left,y:r.top,scale:r.width/w},{x:left,y:top,scale:1,duration:.5,ease:'expo.out',onComplete:()=>gone&&gone()});
  gone=()=>{gone=null;t.kill();g.remove();a.style.visibility=src.style.visibility=''}}
 if(anim)G.fromTo('#pN,#pC,#pP,#pO,#pD',{y:24,opacity:0},{y:0,opacity:1,duration:.45,ease:'power3.out',stagger:.04,delay:.1,overwrite:true,clearProps:'transform,opacity'})};
$('#pO').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;const n=+b.dataset.v,d=Math.sign(cur.v[n].p-cur.v[cv].p);cv=n;paintP(d)});
$$('[data-pq]').forEach(b=>b.addEventListener('click',()=>{const n=Math.max(1,cq+ +b.dataset.pq),d=Math.sign(n-cq);cq=n;paintP(d)}));
$('#pAdd').addEventListener('click',()=>{if(gone)gone();addLine(cur.id,cv,cq);const p=cur;fly($('#pArt'),p);hideS();toast('تمت الإضافة: '+p.n)});

/* ---------- featured ---------- */
const F=byId[2201];let fv=firstV(F),fq=1;$('#fO').innerHTML=optsHTML(F,fv);
const paintF=d=>{roll($('#fP'),money(F.v[fv].p*fq),d);roll($('#fQ'),String(fq),d);mark('#fO',fv)};paintF(0);
$('#fO').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;const n=+b.dataset.v,d=Math.sign(F.v[n].p-F.v[fv].p);fv=n;paintF(d)});
$$('[data-fq]').forEach(b=>b.addEventListener('click',()=>{const n=Math.max(1,fq+ +b.dataset.fq),d=Math.sign(n-fq);fq=n;paintF(d)}));
$('#fAdd').addEventListener('click',e=>{addLine(F.id,fv,fq);fly(e.currentTarget,F);toast('تمت الإضافة: '+F.n)});

/* ---------- taps on cards ---------- */
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){const p=byId[+a.dataset.add];addLine(p.id,firstV(p),1);fly(a.closest('.card').querySelector('.art'),p);toast('تمت الإضافة: '+p.n);return}
 const o=e.target.closest('[data-open]');if(o)openP(+o.dataset.open,o)});

/* ---------- origins ---------- */
$$('[data-o]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.o;if(!$('#o'+i).hidden)return;$$('[data-o]').forEach((x,k)=>{x.classList.toggle('on',k===i);x.setAttribute('aria-selected',k===i);$('#o'+k).hidden=k!==i});lampTo($('.sw'),b);riseIn($('#o'+i+' h3'));if(window.ScrollTrigger)ScrollTrigger.refresh()}));

/* ---------- dock follows the page ---------- */
const links=$$('#dock a'),dockSet=h=>{const a=links.find(x=>x.getAttribute('href')===h);if(!a||a.classList.contains('on'))return;links.forEach(x=>x.classList.toggle('on',x===a));lampTo($('#dock'),a)};
let tick=false;const spy=()=>{tick=false;const y=innerHeight*.45;let h='#top';for(const id of ['about','shop','contact'])if($('#'+id).getBoundingClientRect().top<y)h='#'+id;if(h==='#shop'&&$('#world').getBoundingClientRect().top<y)h='#about';dockSet(h)};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(spy)}},{passive:true});
const lamps=()=>{lampTo($('#dock'),$('#dock a.on'),true);lampTo($('#moods'),$('.mood.on'),true);lampTo($('.sw'),$('.sw .on'),true)};
new ResizeObserver(lamps).observe(document.body);document.fonts&&document.fonts.ready.then(()=>{lamps();window.ScrollTrigger&&ScrollTrigger.refresh()});

$('#cf').addEventListener('submit',e=>{e.preventDefault();const f=!$('#fn').value.trim()?$('#fn'):!$('#fm').value.trim()?$('#fm'):null;if(f){toast(f.id==='fn'?'اكتب اسمك أول':'اكتب رسالتك أول');f.focus();return}toast('نموذج عرض: الرسالة ما تنرسل')});
render();lamps();spy();
