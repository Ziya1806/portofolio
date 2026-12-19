const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#year').textContent=new Date().getFullYear();
const hasG=typeof gsap!=='undefined'&&typeof ScrollTrigger!=='undefined';
if(hasG)gsap.registerPlugin(ScrollTrigger);

/* menu mobile */
const links=$('#links'),burger=$('#burger');
burger.onclick=()=>{const o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
$$('a',links).forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');burger.setAttribute('aria-expanded',false)}));

/* smooth scroll */
let lenis=null;
if(typeof Lenis!=='undefined'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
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
if(hasG&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  $$('[data-split]').forEach(h=>{
    const ws=split(h),hero=h.tagName==='H1';
    gsap.from(ws,{yPercent:115,opacity:0,duration:.8,ease:'power3.out',stagger:.06,delay:hero?.1:0,
      ...(hero?{}:{scrollTrigger:{trigger:h,start:'top 88%',once:true}})});
  });
  gsap.utils.toArray('.reveal').forEach((el,i)=>gsap.from(el,{y:28,opacity:0,duration:.7,ease:'power3.out',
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

/* modal */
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
    d.className='btn p';d.textContent='Coba Demo Langsung ↗';
    act.append(d);
  }
  if(file){
    const a=document.createElement('a');a.href=file;a.target='_blank';a.rel='noopener noreferrer';
    a.className='btn p';a.textContent=/\.pdf$/i.test(file)?'Buka Sertifikat (PDF) ↗':'Buka Gambar Penuh ↗';
    act.append(a);
  }
  if(verify){
    const v=document.createElement('a');v.href=verify;v.target='_blank';v.rel='noopener noreferrer';
    v.className='btn';v.textContent='Cek Verifikasi ↗';
    act.append(v);
  }
  if(repo){
    const r=document.createElement('a');r.href=repo;r.target='_blank';r.rel='noopener noreferrer';
    r.className=demo?'btn':'btn p';r.textContent='Buka Dokumentasi GitHub ↗';
    act.append(r);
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