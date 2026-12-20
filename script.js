const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#year').textContent=new Date().getFullYear();
const hasG=typeof gsap!=='undefined'&&typeof ScrollTrigger!=='undefined';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(hasG)gsap.registerPlugin(ScrollTrigger);

/* floating pill navbar saat scroll */
const nav=$('#nav');
const onScroll=()=>{if(nav)nav.classList.toggle('scrolled',window.scrollY>80)};
window.addEventListener('scroll',onScroll,{passive:true});
onScroll();

/* bottom tab bar aktif sesuai section */
const mobLinks=$$('#mobBar a');
if(mobLinks.length){
  const secs=mobLinks.map(a=>$('#'+a.dataset.sec)).filter(Boolean);
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(!en.isIntersecting)return;
      mobLinks.forEach(a=>a.classList.toggle('on',a.dataset.sec===en.target.id));
    });
  },{rootMargin:'-35% 0px -55% 0px'});
  secs.forEach(s=>io.observe(s));
}

/* smooth scroll */
let lenis=null;
if(typeof Lenis!=='undefined'&&!reduceMotion){
  lenis=new Lenis({duration:1.1});
  if(hasG){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
  else{const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    const id=a.getAttribute('href');if(id.length<2)return;
    const t=$(id);if(t){e.preventDefault();lenis.scrollTo(t,{offset:-84})}
  }));
}

/* judul muncul per kata */
function split(el){
  const out=[];
  (function walk(n){
    if(n.nodeType===3){
      const f=document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p=>{
        if(!p)return;
        if(/^\s+$/.test(p)){f.append(p);return}
        const w=document.createElement('span');w.className='w';
        const i=document.createElement('span');i.textContent=p;w.append(i);f.append(w);out.push(i);
      });
      n.replaceWith(f);
    }else if(n.nodeType===1)[...n.childNodes].forEach(walk);
  })(el);
  return out;
}
if(hasG&&!reduceMotion){
  $$('[data-split]').forEach(h=>{
    const ws=split(h),hero=h.tagName==='H1';
    gsap.from(ws,{yPercent:115,opacity:0,duration:.8,ease:'power3.out',stagger:.06,delay:hero?.1:0,
      ...(hero?{}:{scrollTrigger:{trigger:h,start:'top 88%',once:true}})});
  });
  gsap.utils.toArray('.reveal').forEach(el=>gsap.from(el,{y:28,opacity:0,duration:.7,ease:'power3.out',
    scrollTrigger:{trigger:el,start:'top 92%',once:true}}));
}

/* spotlight kursor */
$$('.card').forEach(c=>c.addEventListener('pointermove',e=>{
  const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
}));

/* filter skill */
$$('.f').forEach(b=>b.addEventListener('click',()=>{
  $$('.f').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  const f=b.dataset.f;
  $$('.sk').forEach(s=>s.classList.toggle('hide',f!=='all'&&s.dataset.c!==f));
  if(hasG)ScrollTrigger.refresh();
}));

/* pencarian kata di halaman (1/N + scroll) */
const sBar=$('#searchBar'),sInput=$('#searchInput'),sCount=$('#searchCount');
let hits=[],hitIdx=-1;
function clearHits(){
  $$('mark.find-hit').forEach(m=>{
    const p=m.parentNode;if(!p)return;
    p.replaceChild(document.createTextNode(m.textContent),m);
    p.normalize();
  });
  hits=[];hitIdx=-1;sCount.textContent='0/0';
}
function focusHit(i){
  if(!hits.length)return;
  hits.forEach(h=>h.classList.remove('cur'));
  hitIdx=(i+hits.length)%hits.length;
  const cur=hits[hitIdx];cur.classList.add('cur');
  sCount.textContent=`${hitIdx+1}/${hits.length}`;
  cur.scrollIntoView({behavior:'smooth',block:'center'});
}
function runSearch(){
  clearHits();
  const q=sInput.value.trim();if(!q)return;
  const rx=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');
  const walker=document.createTreeWalker($('main'),NodeFilter.SHOW_TEXT,{
    acceptNode(n){
      if(!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
      const p=n.parentElement;
      if(!p||p.closest('script,style,mark,.hide'))return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(n=>{
    const txt=n.nodeValue;rx.lastIndex=0;
    if(!rx.test(txt))return;
    rx.lastIndex=0;
    const frag=document.createDocumentFragment();let last=0,m;
    while((m=rx.exec(txt))!==null){
      if(m.index>last)frag.append(txt.slice(last,m.index));
      const mk=document.createElement('mark');mk.className='find-hit';mk.textContent=m[0];
      frag.append(mk);hits.push(mk);last=m.index+m[0].length;
    }
    if(last<txt.length)frag.append(txt.slice(last));
    n.parentNode.replaceChild(frag,n);
  });
  if(hits.length)focusHit(0);
}
function openSearch(){
  sBar.hidden=false;nav.classList.add('search-open');
  setTimeout(()=>sInput.focus(),30);
}
function closeSearch(){
  sBar.hidden=true;nav.classList.remove('search-open');
  sInput.value='';clearHits();
}
$('#searchToggle').onclick=()=>sBar.hidden?openSearch():closeSearch();
$('#searchClose').onclick=closeSearch;
$('#searchPrev').onclick=()=>focusHit(hitIdx-1);
$('#searchNext').onclick=()=>focusHit(hitIdx+1);
sInput.addEventListener('input',runSearch);
sInput.addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();focusHit(e.shiftKey?hitIdx-1:hitIdx+1)}
  else if(e.key==='Escape')closeSearch();
});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
});

/* modal detail proyek & sertifikat */
const dlg=$('#dlg');
function openM(meta,title,desc,items,file,verify,repo,demo){
  $('#dm').textContent=meta;$('#dt').textContent=title;$('#dd').textContent=desc;
  const ul=$('#dl');ul.innerHTML='';items.forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.append(li)});
  const media=$('#dmedia');media.innerHTML='';
  if(file&&/\.(jpe?g|png|webp)$/i.test(file)){
    const img=document.createElement('img');img.src=file;img.alt=title;img.className='dlg-img';media.append(img);
  }
  const act=$('#dactions');act.innerHTML='';
  if(demo){
    const d=document.createElement('a');d.href=demo;d.target='_blank';d.rel='noopener noreferrer';
    d.className='btn p';d.textContent='Coba Demo Langsung ↗';act.append(d);
  }
  if(file){
    const a=document.createElement('a');a.href=file;a.target='_blank';a.rel='noopener noreferrer';
    a.className='btn p';a.textContent=/\.pdf$/i.test(file)?'Buka Sertifikat (PDF) ↗':'Buka Gambar Penuh ↗';act.append(a);
  }
  if(verify){
    const v=document.createElement('a');v.href=verify;v.target='_blank';v.rel='noopener noreferrer';
    v.className='btn';v.textContent='Cek Verifikasi ↗';act.append(v);
  }
  if(repo){
    const r=document.createElement('a');r.href=repo;r.target='_blank';r.rel='noopener noreferrer';
    r.className=demo?'btn':'btn p';r.textContent='Buka Dokumentasi GitHub ↗';act.append(r);
  }
  dlg.showModal();
}
const dec=s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value};
$$('[data-m]').forEach(b=>b.addEventListener('click',()=>{
  const [meta,title,desc,...items]=b.dataset.m.split('|').map(dec);
  openM(meta,title,desc,items,b.dataset.file||'',b.dataset.verify||'',b.dataset.repo||'',b.dataset.demo||'');
}));
$('#dx').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

/* form ke WhatsApp */
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const t=`Halo Ziya, saya ${$('#n').value.trim()} (${$('#e').value.trim()}).\n\n${$('#m').value.trim()}`;
  window.open('https://wa.me/62895411949006?text='+encodeURIComponent(t),'_blank','noopener,noreferrer');
});

/* Vanta.js 3D background (jaring) */
if(typeof VANTA!=='undefined'&&!reduceMotion&&$('#vanta-bg')){
  VANTA.NET({el:'#vanta-bg',mouseControls:true,touchControls:true,gyroControls:false,
    minHeight:200,minWidth:200,scale:1,scaleMobile:1,
    color:0x38bdf8,backgroundColor:0x07090e,points:8,maxDistance:20,spacing:19});
}

/* Rough Notation highlight pada judul */
if(typeof RoughNotation!=='undefined'&&!reduceMotion){
  const rnEls=$$('.rn');
  const rnObs=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(!en.isIntersecting)return;
      const el=en.target;rnObs.unobserve(el);
      const ann=RoughNotation.annotate(el,{
        type:el.dataset.rn||'underline',
        color:el.dataset.rnColor||'#10b981',
        strokeWidth:2.2,padding:4,animationDuration:900
      });
      setTimeout(()=>ann.show(),250);
    });
  },{threshold:.6});
  rnEls.forEach(el=>rnObs.observe(el));
}

/* Lottie animasi loop pelan (network pulse) */
if(typeof lottie!=='undefined'&&$('#lottieNet')){
  const pulseAnim={v:'5.7.4',fr:30,ip:0,op:90,w:100,h:100,nm:'pulse',ddd:0,assets:[],layers:[
    {ddd:0,ind:1,ty:4,nm:'ring',sr:1,ks:{o:{a:1,k:[{t:0,s:[80]},{t:85,s:[0]}]},p:{a:0,k:[50,50,0]},s:{a:1,k:[{t:0,s:[30,30,100]},{t:85,s:[100,100,100]}]}},
      shapes:[{ty:'el',p:{a:0,k:[0,0]},s:{a:0,k:[76,76]}},{ty:'st',c:{a:0,k:[0.22,0.74,0.97,1]},w:{a:0,k:3}}],ip:0,op:90,st:0},
    {ddd:0,ind:2,ty:4,nm:'core',sr:1,ks:{o:{a:0,k:100},p:{a:0,k:[50,50,0]},s:{a:1,k:[{t:0,s:[90,90,100]},{t:45,s:[110,110,100]},{t:90,s:[90,90,100]}]}},
      shapes:[{ty:'el',p:{a:0,k:[0,0]},s:{a:0,k:[22,22]}},{ty:'fl',c:{a:0,k:[0.06,0.73,0.51,1]}}],ip:0,op:90,st:0}
  ]};
  const anim=lottie.loadAnimation({container:$('#lottieNet'),renderer:'svg',loop:!reduceMotion,autoplay:!reduceMotion,animationData:pulseAnim});
  anim.setSpeed(0.6);
}
