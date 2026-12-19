const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const G=window.gsap,anim=!!G&&!RM;
const CATS=['الكل','الشاي الأسود','الشاي الأخضر','شاي الأولونغ','الشاي المنكه','ماتشا','أدوات الشاي'];
const byId=Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
const money=n=>n.toFixed(2)+' <small>ر.س</small>';
const inStock=p=>p.v.some(v=>v.s),firstV=p=>Math.max(0,p.v.findIndex(v=>v.s)),minP=p=>Math.min(...p.v.map(v=>v.p));
const norm=s=>(s||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
const pic=(p,now)=>`<img src="pic/${p.id}.webp" alt="" width="1000" height="840"${now?'':' loading="lazy"'}>`;

const card=p=>{const ok=inStock(p);return `<article class="card${ok?'':' gone'}" data-id="${p.id}"><button class="pic" type="button" data-open="${p.id}" aria-label="${p.n}">${pic(p)}</button><h3>${p.n}</h3><span class="ct">${p.c.join('، ')}</span><span class="price">${p.v.length>1?'<small>يبدأ من</small> ':''}${money(minP(p))}</span>${ok?`<button class="btn line" type="button" data-add="${p.id}">إضافة إلى السلة</button>`:'<button class="btn" type="button" disabled>نفدت الكمية</button>'}</article>`};
$('#lux').innerHTML=[2087,3924,3584].map(i=>card(byId[i])).join('');
$('#all').innerHTML=PRODUCTS.map(card).join('');

/* ---------- headings rise from below once, then the plain text is put back ---------- */
const riseIn=(el,delay=0)=>{el.classList.remove('pre');if(!anim)return;if(el._stop)el._stop();const text=el.textContent;
 el.setAttribute('aria-label',text);el.innerHTML=text.split(' ').map(w=>`<span class="wd" aria-hidden="true"><span class="lt">${w}</span></span>`).join(' ');
 const back=()=>{el._stop=null;t.kill();el.textContent=text;el.removeAttribute('aria-label')};
 const t=G.fromTo(el.querySelectorAll('.lt'),{yPercent:130},{yPercent:0,duration:.8,ease:'power3.out',stagger:.045,delay,onComplete:()=>back()});el._stop=back;setTimeout(()=>{if(el._stop===back)back()},delay*1000+2600)};
if(anim){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){io.unobserve(e.target);riseIn(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
 $$('[data-rise]').forEach(h=>{h.classList.add('pre');io.observe(h)});riseIn($('#h1'),.1)}

/* ---------- smooth scroll (mouse only: phones keep their own) ---------- */
let lenis=null;
if(window.Lenis&&FINE&&anim){lenis=new Lenis({lerp:.12});G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}
const HD=()=>$('#hd').offsetHeight;
const goTo=y=>lenis?lenis.scrollTo(y,{duration:1.1}):scrollTo({top:y,behavior:RM?'auto':'smooth'});
const menu=on=>{$('#menu').classList.toggle('on',on);$('#mbtn').setAttribute('aria-expanded',on)};
$('#mbtn').addEventListener('click',()=>menu(!$('#menu').classList.contains('on')));
document.addEventListener('click',e=>{if(!e.target.closest('#hd'))menu(false);const a=e.target.closest('a[href^="#"]');if(!a)return;const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();menu(false);goTo(t.id==='top'?0:t.getBoundingClientRect().top+scrollY-HD())});
const edge=()=>$('#hd').classList.toggle('on',scrollY>4);addEventListener('scroll',edge,{passive:true});edge();

/* ---------- the cup: plays by itself at the film's own speed, never tied to scrolling ---------- */
(()=>{const v=$('#vid');if(RM)return;let seen=true,left=false,ready=false;
 const touch=['touchend','click','keydown'];
 const go=()=>{if(!ready||document.hidden)return;const p=v.play();if(p)p.then(()=>touch.forEach(t=>removeEventListener(t,go))).catch(()=>touch.forEach(t=>addEventListener(t,go,{passive:true})))};
 /* starts once the page has finished loading, so nothing competes with the 60 frames a second */
 const calm=new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r)).then(()=>new Promise(r=>setTimeout(r,450)));
 const start=()=>{ready=true;if(seen)go()};
 v.muted=true;window.FILMB.then(b=>URL.createObjectURL(b),()=>window.FILM).then(u=>{v.src=u;return calm}).then(start);
 /* leaving never cuts it; coming back to the top plays it again from the start */
 new IntersectionObserver(es=>{const e=es[es.length-1];seen=e.intersectionRatio>=.35;if(!e.isIntersecting)left=true;if(!seen||!ready)return;if(v.ended){if(left){v.currentTime=0;go()}}else if(v.paused)go();left=false},{threshold:[0,.35]}).observe($('#top'));
 v.addEventListener('click',()=>{if(ready&&v.ended){v.currentTime=0;go()}});
 /* after the splash the tea keeps swaying inside the still cup: only the liquid is redrawn, the glass and the printed logo never move */
 const c=$('#sway'),im=new Image();let gl=null,U={},raf=0,phi=0,age=0,last=0,on=false,vis=true;
 const VS='attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
 const FS=`precision highp float;varying vec2 p;uniform sampler2D t;uniform float A,B,C,D,L;
 vec3 at(float x,float y){return texture2D(t,vec2(x/580.,clamp(y,.5,539.5)/1080.)).rgb;}
 void main(){float x=p.x*580.,y=p.y*540.,u=clamp((x-290.)/264.,-1.,1.),d=y-114.;
  float h=A*sin(1.5708*u)+B*cos(3.1416*u)+C*sin(4.7124*u),g=smoothstep(14.,100.,y)*(1.-smoothstep(130.,290.,y));
  float q=D*(1.-u*u)*smoothstep(20.,120.,d)*(1.-smoothstep(250.,360.,d));
  vec3 k=at(x-q,y-h*g);k*=1.+L*u*smoothstep(12.,110.,d)*(1.-smoothstep(250.,360.,d));
  k=mix(k,vec3(.98,.969,.949),.95*texture2D(t,vec2(x/580.,(540.+clamp(y,.5,539.5))/1080.)).r);
  float o=smoothstep(14.,24.,x)*(1.-smoothstep(556.,566.,x))*smoothstep(2.,30.,y)*(1.-smoothstep(430.,535.,y));
  gl_FragColor=vec4(k*o,o);}`;
 const setup=()=>{try{gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;const P=gl.createProgram();
   for(const [k,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(P,h)}
   gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){gl=null;return}gl.useProgram(P);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const [k,w] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,w);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const k of 'ABCDL')U[k]=gl.getUniformLocation(P,k)}catch(e){gl=null}};
 const draw=now=>{raf=0;if(!on||!vis||document.hidden){last=0;return}const dt=last?Math.min(.05,(now-last)/1000):0;last=now;age+=dt;
  /* begins exactly where the film stops (surface at its highest, speed zero), then calms into a slow steady sway */
  phi+=dt*6.2832/(2.5-1.2*Math.exp(-age/2.2));const s=1-Math.exp(-age/1.2),amp=(17+5*Math.exp(-age/2.5))*(1+.14*s*Math.sin(age*.43));
  gl.uniform1f(U.A,amp*Math.cos(phi));gl.uniform1f(U.D,s*9*Math.sin(phi-.6)+s*4*Math.sin(age*.7));gl.uniform1f(U.B,s*2.6*Math.sin(phi*2+.7));gl.uniform1f(U.C,s*1.9*Math.sin(phi*1.37));gl.uniform1f(U.L,s*.075*Math.cos(phi-.5));
  gl.drawArrays(gl.TRIANGLES,0,3);raf=requestAnimationFrame(draw)};
 const wake=()=>{if(on&&!raf){last=0;raf=requestAnimationFrame(draw)}};
 const ready2=new Promise(r=>{im.onload=()=>{setup();r()};im.onerror=r;im.src='img/orange-still.webp'});
 v.addEventListener('ended',()=>ready2.then(()=>{if(!v.ended)return;if(!gl){v.style.opacity=0;return}on=true;phi=age=0;wake();c.classList.add('on')}));
 v.addEventListener('play',()=>{on=false;v.style.opacity='';c.classList.remove('on')});
 c.addEventListener('webglcontextlost',()=>{on=false;gl=null;c.classList.remove('on');v.style.opacity=0});
 new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;wake()}).observe(c);document.addEventListener('visibilitychange',wake);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&seen&&!v.ended)go()});
})();

/* ---------- matcha: fetched when it is near, plays once when it is on screen, again after leaving and coming back ---------- */
(()=>{const v=$('#mvid'),box=$('#matcha');if(RM){v.style.backgroundImage=`url(img/pour-last${matchMedia('(max-width:699px)').matches?'-m':''}.webp)`;return}
 let ready=false,seen=false,left=false,asked=false;const touch=['touchend','click','keydown'];
 const go=()=>{if(!ready||!seen||document.hidden)return;const p=v.play();if(p)p.then(()=>touch.forEach(t=>removeEventListener(t,go))).catch(()=>touch.forEach(t=>addEventListener(t,go,{passive:true})))};
 const load=()=>{if(asked)return;asked=true;const f=matchMedia('(max-width:699px)').matches?'img/pour-m.mp4':'img/pour.mp4';
  fetch(f).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b),()=>f).then(u=>{v.muted=true;v.preload='auto';v.src=u;ready=true;go()})};
 new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();load()}},{rootMargin:'150% 0px'}).observe(box);
 new IntersectionObserver(es=>{const e=es[es.length-1];seen=e.intersectionRatio>=.5;if(!e.isIntersecting)left=true;if(!seen)return;if(v.ended){if(left){v.currentTime=0;go()}}else if(v.paused)go();left=false},{threshold:[0,.5]}).observe(v);
 v.addEventListener('click',()=>{if(ready&&v.ended){v.currentTime=0;go()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!v.ended)go()});
})();

/* ---------- shop ---------- */
let cat='الكل';
$('#cats').innerHTML=CATS.map((c,i)=>`<button class="cat${i?'':' on'}" type="button" data-m="${c}" aria-pressed="${!i}">${c}</button>`).join('');
const filter=()=>{const q=norm($('#q').value.trim());let n=0;$$('#all .card').forEach(el=>{const p=byId[el.dataset.id],ok=(cat==='الكل'||p.c.includes(cat))&&(!q||norm(p.n+' '+p.c.join(' ')).includes(q));el.hidden=!ok;if(ok)n++});$('#empty').hidden=n>0};
$('#cats').addEventListener('click',e=>{const b=e.target.closest('.cat');if(!b||b.dataset.m===cat)return;cat=b.dataset.m;$$('.cat').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});
 const row=$('#cats'),r=b.getBoundingClientRect(),w=row.getBoundingClientRect();row.scrollBy({left:r.left+r.width/2-w.left-w.width/2,behavior:RM?'auto':'smooth'});
 filter();const top=$('#all').getBoundingClientRect().top,lim=HD()+$('.cats').offsetHeight;if(top<lim)goTo(scrollY+top-lim-26);
 if(anim)G.fromTo('#all',{opacity:0},{opacity:1,duration:.25,ease:'power2.out',overwrite:true,clearProps:'opacity'})});
$('#q').addEventListener('input',filter);
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>{$('#q').value='';const t=$(`.cat[data-m="${b.dataset.go}"]`);if(t.classList.contains('on'))filter();else t.click()}));

/* ---------- cart ---------- */
const KEY='assam-light-cart';let cart=[];try{cart=JSON.parse(localStorage.getItem(KEY)||'[]').filter(l=>byId[l.id]&&byId[l.id].v[l.v])}catch(e){}
const sums=()=>cart.reduce((a,l)=>{a.n+=l.q;a.s+=l.q*byId[l.id].v[l.v].p;return a},{n:0,s:0});
const render=()=>{try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}const {n,s}=sums();
 $$('[data-n]').forEach(b=>{b.hidden=!n;b.textContent=n});
 $$('[data-add]').forEach(b=>{const id=+b.dataset.add,q=cart.reduce((a,l)=>a+(l.id===id?l.q:0),0);b.textContent=q?`في السلة (${q})`:'إضافة إلى السلة';b.setAttribute('aria-label',b.textContent+'، '+byId[id].n);b.classList.toggle('has',!!q)});
 $('#cL').innerHTML=cart.map((l,i)=>{const p=byId[l.id],v=p.v[l.v];return `<div class="row"><span class="pic">${pic(p,1)}</span><div><b>${p.n}</b><small>${v.l?v.l+'، ':''}${v.p.toFixed(2)} ر.س</small></div><div class="qty"><button type="button" data-cq="${i}" data-d="1" aria-label="زيادة ${p.n}">+</button><span>${l.q}</span><button type="button" data-cq="${i}" data-d="-1" aria-label="إنقاص ${p.n}">−</button></div></div>`}).join('')||'<p class="empty">السلة فاضية</p>';
 $('#cS').innerHTML=money(s);$('#cB').hidden=!n;$('#cF').hidden=!n};
const addLine=(id,v,q)=>{const l=cart.find(x=>x.id===id&&x.v===v);l?l.q+=q:cart.push({id,v,q});render()};
$('#cL').addEventListener('click',e=>{const b=e.target.closest('[data-cq]');if(!b)return;const i=+b.dataset.cq;cart[i].q+=+b.dataset.d;if(cart[i].q<1)cart.splice(i,1);render()});
/* empty the cart: a second tap within 3.5 s confirms */
{const b=$('#cE');let t=0;const calm=()=>{clearTimeout(t);t=0;b.textContent='إفراغ السلة'};
 b.addEventListener('click',()=>{if(!t){b.textContent='متأكد؟ اضغط مرة ثانية';t=setTimeout(calm,3500);return}calm();cart=[];render();$('#csheet').focus({preventScroll:true})});
 $('#cL').addEventListener('click',calm);$$('[data-cart]').forEach(x=>x.addEventListener('click',calm))}
$('#cGo').addEventListener('click',()=>{hideS();toast('نموذج عرض: الطلب ما ينرسل')});
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1900)};

/* ---------- sheets ---------- */
let open=null,back=null;const ov=$('#ov');
const showS=s=>{menu(false);back=back||document.activeElement;open=s;s.querySelector('.sb').scrollTop=0;s.classList.add('on');ov.classList.add('on');document.body.style.overflow='hidden';lenis&&lenis.stop();s.focus({preventScroll:true})};
const hideS=()=>{if(!open)return;open.classList.remove('on');open=null;ov.classList.remove('on');document.body.style.overflow='';lenis&&lenis.start();if(back&&back.isConnected)back.focus({preventScroll:true});back=null};
ov.addEventListener('click',hideS);$$('[data-close]').forEach(b=>b.addEventListener('click',hideS));$$('[data-cart]').forEach(b=>b.addEventListener('click',()=>{render();showS($('#csheet'))}));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);if(!open)return;if(e.key==='Escape')return hideS();if(e.key!=='Tab')return;const f=[...open.querySelectorAll('button:not(:disabled)')].filter(x=>x.offsetWidth),a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===open)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}});
/* pull down to close */
$$('.sheet').forEach(sh=>{const sc=sh.querySelector('.sb');let y0=0,x0=0,dy=0,on=false,ok=false,ly=0,lt=0,v=0;
 sh.addEventListener('touchstart',e=>{const t=e.touches[0];ok=innerWidth<960&&e.touches.length===1&&(sc.scrollTop<=0||!sc.contains(e.target));on=false;dy=v=0;x0=t.clientX;y0=ly=t.clientY;lt=e.timeStamp},{passive:true});
 sh.addEventListener('touchmove',e=>{if(!ok)return;const t=e.touches[0],d=t.clientY-y0;if(!on){if(d<-4||Math.abs(t.clientX-x0)>Math.abs(d)+4){ok=false;return}if(d<7)return;on=true;y0=t.clientY;sh.classList.add('drag');ov.classList.add('drag')}
  e.preventDefault();const dt=e.timeStamp-lt;if(dt>0)v=v*.5+(t.clientY-ly)/dt*.5;ly=t.clientY;lt=e.timeStamp;dy=Math.max(0,t.clientY-y0);sh.style.transform=`translateY(${dy}px)`;ov.style.opacity=1-dy/sh.offsetHeight*.8},{passive:false});
 const end=e=>{if(!on)return;on=ok=false;if(e.timeStamp-lt>90)v=0;const go=e.type==='touchend'&&(dy>sh.offsetHeight*.28||(v>.45&&dy>20));if(go&&open===sh)hideS();sh.classList.remove('drag');ov.classList.remove('drag');sh.style.transform='';ov.style.opacity=''};
 sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end)});

/* ---------- product ---------- */
let cur=null,cv=0,cq=1;
const optsHTML=(p,on)=>p.v.length>1||p.v[0].l?p.v.map((v,i)=>`<button class="opt${i===on?' on':''}" type="button" data-v="${i}" aria-pressed="${i===on}"${v.s?'':' disabled'}>${v.l}<small>${v.s?v.p.toFixed(2)+' ر.س':'نفدت'}</small></button>`).join(''):'';
const mark=(box,i)=>$$(box+' .opt').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)});
const paintP=()=>{$('#pP').innerHTML=money(cur.v[cv].p*cq);$('#pQ').textContent=cq;mark('#pO',cv)};
const openP=id=>{const p=cur=byId[id];cv=firstV(p);cq=1;const sh=$('#psheet');
 $('#pArt').innerHTML=pic(p,1);$('#pN').textContent=p.n;$('#pC').textContent=p.c.join('، ');$('#pO').innerHTML=optsHTML(p,cv);
 const D=$('#pD');D.innerHTML='';for(const t of p.d.replace(/&amp;/g,'&').split('•').map(x=>x.trim()).filter(Boolean)){const e=document.createElement('p');e.textContent=t;D.append(e)}
 const ok=inStock(p),b=$('#pAdd');b.disabled=!ok;sh.classList.toggle('no',!ok);b.textContent=ok?'إضافة إلى السلة':'نفدت الكمية';paintP();showS(sh)};
$('#pO').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b){cv=+b.dataset.v;paintP()}});
$$('[data-pq]').forEach(b=>b.addEventListener('click',()=>{cq=Math.max(1,cq+ +b.dataset.pq);paintP()}));
$('#pAdd').addEventListener('click',()=>{addLine(cur.id,cv,cq);hideS();toast('تمت الإضافة: '+cur.n)});

/* ---------- help me choose: the reasons come from Assam's own descriptions, sold-out teas are skipped ---------- */
(()=>{const T={
 hot:{q:'كيف تحب كوبك؟',o:[['خفيف وهادي','طعم ناعم ومنعش','light'],['غني وعميق','طعم واضح ويبقى في الفم','rich']]},
 light:{q:'أي طعم أقرب لك؟',o:[['عشبي','طعم الشاي الأخضر',[2209,2103]],['زهري','رائحة زهور ناعمة',[3140,2068]]]},
 rich:{q:'أي طعم أقرب لك؟',o:[['عسل وكاكاو','شاي أسود بحلاوة طبيعية',[3584,3576]],['زهور وخوخ','أولونغ بعطر واضح',[2113,3924]],['شاي أسود صافي','ناعم بدون سكر',[3915,2189]],['أخضر ياباني فاخر','هادي وله عمق',[2201,2103]]]},
 cold:{q:'أي نكهة تفضّل؟',o:[['فانيليا','ماتشا بنكهة ناعمة',[4553,4548]],['كراميل','ماتشا بحلاوة دافئة',[4548,4553]]]},
 start:{q:'كيف تحب تشربه؟',o:[['ساخن','','hot'],['بارد','','cold']]}};
 const WHY={2209:'نكهات عشبية واضحة، وقوام خفيف ومنعش.',2103:'طعم أخضر ناعم وخفيف، يناسب كل يوم.',3140:'شاي أخضر معطّر بأزهار الياسمين الطبيعية.',2068:'أولونغ هادي برائحة زهرية خفيفة.',3584:'نكهة عميقة مع لمسة عسل وكاكاو خفيفة.',3576:'حلاوة طبيعية مع إيحاءات كاكاو وعسل.',2113:'عطر قوي قريب من الخوخ والزهر والعسل.',3924:'طابع زهري ناعم، ولمسة عسلية، وقوام حريري.',3915:'قوام مخملي ممتلئ، لمحبي الشاي الصافي دون سكر.',2189:'نكهة ناعمة ومتوازنة مع لمسة زهرية خفيفة.',2201:'شاي ظل نادر، ناعم وفيه عمق واضح.',4553:'قوام غني وناعم مع لمسة فانيليا حلوة.',4548:'قوام ناعم مع لمسة كراميل حلوة.'};
 const B=$('#hB'),sh=$('#qsheet');let path=['start'];
 const show=()=>{const k=path[path.length-1];
  if(Array.isArray(k)){const L=k.map(i=>byId[i]).filter(inStock);
   B.innerHTML=`<span class="hs">حسب إجاباتك</span><h2 id="hT">${L.length>1?'هذي أنسب لك':'هذا أنسب لك'}</h2>`+(L.map(p=>`<div class="hr"><span class="pic">${pic(p,1)}</span><h3>${p.n}</h3><div><p>${WHY[p.id]}</p><span class="price">${p.v.length>1?'<small>يبدأ من</small> ':''}${money(p.v[firstV(p)].p)}</span></div><button class="btn line" type="button" data-add="${p.id}">إضافة إلى السلة</button></div>`).join('')||'<p class="empty">نفدت الكمية حاليًا، جرّب اختيار ثاني</p>')+'<button class="hb" type="button" data-hn="-2">ابدأ من جديد</button>';render()}
  else B.innerHTML=`<span class="hs">السؤال ${path.length}</span><h2 id="hT">${T[k].q}</h2><div class="ho">${T[k].o.map((o,i)=>`<button type="button" data-hn="${i}">${o[0]}${o[1]?`<small>${o[1]}</small>`:''}</button>`).join('')}</div>`+(path.length>1?'<button class="hb" type="button" data-hn="-1">رجوع</button>':'');
  sh.querySelector('.sb').scrollTop=0;if(anim)G.fromTo(B,{opacity:0},{opacity:1,duration:.2,ease:'power2.out',overwrite:true,clearProps:'opacity'})};
 $('#hGo').addEventListener('click',()=>{path=['start'];show();showS(sh)});
 B.addEventListener('click',e=>{const b=e.target.closest('[data-hn]');if(!b)return;const i=+b.dataset.hn;if(i===-2)path=['start'];else if(i===-1)path.pop();else path.push(T[path[path.length-1]].o[i][2]);show();sh.focus({preventScroll:true})});
})();

/* ---------- featured ---------- */
const F=byId[2201];let fv=firstV(F),fq=1;$('#fO').innerHTML=optsHTML(F,fv);
const paintF=()=>{$('#fP').innerHTML=money(F.v[fv].p*fq);$('#fQ').textContent=fq;mark('#fO',fv)};paintF();
$('#fO').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b){fv=+b.dataset.v;paintF()}});
$$('[data-fq]').forEach(b=>b.addEventListener('click',()=>{fq=Math.max(1,fq+ +b.dataset.fq);paintF()}));
$('#fAdd').addEventListener('click',()=>{addLine(F.id,fv,fq);toast('تمت الإضافة: '+F.n)});

document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){const p=byId[+a.dataset.add];addLine(p.id,firstV(p),1);toast('تمت الإضافة: '+p.n);return}
 const o=e.target.closest('[data-open]');if(o)openP(+o.dataset.open)});

/* ---------- origins ---------- */
$$('[data-o]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.o;if(!$('#o'+i).hidden)return;$$('[data-o]').forEach((x,k)=>{x.classList.toggle('on',k===i);x.setAttribute('aria-selected',k===i);$('#o'+k).hidden=k!==i});if(anim)G.fromTo('#o'+i,{opacity:0,y:8},{opacity:1,y:0,duration:.3,ease:'power2.out',clearProps:'all'})}));

$('#cf').addEventListener('submit',e=>{e.preventDefault();const f=!$('#fn').value.trim()?$('#fn'):!$('#fm').value.trim()?$('#fm'):null;if(f){toast(f.id==='fn'?'اكتب اسمك أول':'اكتب رسالتك أول');f.focus();return}toast('نموذج عرض: الرسالة ما تنرسل')});
render();
