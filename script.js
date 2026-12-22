const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#year').textContent=new Date().getFullYear();
const hasG=typeof gsap!=='undefined'&&typeof ScrollTrigger!=='undefined';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(hasG)gsap.registerPlugin(ScrollTrigger);

/* 1. Intro Gate */
const gate=$('#introGate'),enterBtn=$('#enterBtn');
function enterSite(){
  if(!gate||gate.classList.contains('out'))return;
  gate.classList.add('out');
  setTimeout(()=>gate.remove(),650);
}
if(enterBtn)enterBtn.onclick=enterSite;
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&gate&&!gate.classList.contains('out'))enterSite()});

/* 2. Cursor Orb + Comet Trail */
const cfx=$('#cursorFx');
if(cfx&&!reduceMotion&&matchMedia('(pointer:fine)').matches){
  const ctx=cfx.getContext('2d');
  let cw=cfx.width=innerWidth,ch=cfx.height=innerHeight,mx=-99,my=-99;
  const trail=[];
  addEventListener('resize',()=>{cw=cfx.width=innerWidth;ch=cfx.height=innerHeight});
  addEventListener('pointermove',e=>{
    mx=e.clientX;my=e.clientY;
    trail.push({x:mx,y:my,life:1});
    if(trail.length>22)trail.shift();
  });
  (function loop(){
    ctx.clearRect(0,0,cw,ch);
    for(let i=trail.length-1;i>=0;i--){
      const p=trail[i];p.life-=0.06;
      if(p.life<=0){trail.splice(i,1);continue}
      ctx.beginPath();ctx.arc(p.x,p.y,8*p.life,0,6.28);
      ctx.fillStyle=`rgba(251,146,60,${p.life*0.55})`;ctx.fill();
    }
    if(mx>0){
      ctx.beginPath();ctx.arc(mx,my,9,0,6.28);
      ctx.fillStyle='rgba(163,230,53,0.9)';ctx.shadowColor='#a3e635';ctx.shadowBlur=16;ctx.fill();ctx.shadowBlur=0;
    }
    requestAnimationFrame(loop);
  })();
}

/* 3. Floating Pill Navbar */
const nav=$('#nav');
const onScroll=()=>{if(nav)nav.classList.toggle('scrolled',window.scrollY>80)};
window.addEventListener('scroll',onScroll,{passive:true});
onScroll();

/* 4. Section Pill + Nailong + Mobile Bottom Bar + AI Bubble */
const spLinks=$$('#secPill a'),nailong=$('#nailong'),mobLinks=$$('#mobBar a'),aiBubble=$('#aiBubble'),navBotTxt=$('#navBotTxt');
const secTips={
  home:'Coba tarik kartu 3D di sebelah kanan!',
  about:'Lihat latar belakang & minat TJKT Ziya.',
  skills:'Klik filter kategori untuk menyaring keahlian.',
  projects:'Klik "Lihat detail & demo" pada tiap proyek!',
  games:'Mainkan Nailong Jump atau Packet Catcher!',
  certificates:'Klik "Lihat Sertifikat" untuk verifikasi.',
  contact:'Kirim pesan langsung via WhatsApp atau Email.'
};
function setActiveSec(id){
  spLinks.forEach((a,i)=>{
    const on=a.dataset.sp===id;
    a.classList.toggle('cur',on);
    const prev=spLinks[i-1];
    a.classList.toggle('nxt',!!(prev&&prev.dataset.sp===id));
    if(on&&nailong)nailong.style.left=(a.offsetLeft+a.offsetWidth/2-16)+'px';
  });
  mobLinks.forEach(a=>a.classList.toggle('on',a.dataset.sec===id));
  if(aiBubble)aiBubble.textContent=`Ini section ${id.charAt(0).toUpperCase()+id.slice(1)}!`;
  if(navBotTxt&&secTips[id])navBotTxt.textContent=secTips[id];
}
const allSecs=$$('main section[id]');
if(allSecs.length){
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{if(en.isIntersecting)setActiveSec(en.target.id)});
  },{rootMargin:'-35% 0px -55% 0px'});
  allSecs.forEach(s=>io.observe(s));
}

/* 5. Theme Toggle (Awan <-> Matahari) */
const themeBtn=$('#themeBtn'),tCloud=$('#themeCloud'),tSun=$('#themeSun');
let vantaFx=null;
function applyTheme(light){
  document.documentElement.setAttribute('data-theme',light?'light':'dark');
  if(tCloud)tCloud.hidden=light;
  if(tSun)tSun.hidden=!light;
  if(vantaFx&&vantaFx.setOptions){
    vantaFx.setOptions({backgroundColor:light?0xF8F5F0:0x0C1B33,color:light?0x6E1F2F:0x8FB4E3});
  }
}
if(themeBtn){
  themeBtn.onclick=()=>{
    const isLight=document.documentElement.getAttribute('data-theme')==='light';
    applyTheme(!isLight);
  };
}

/* 6. Smooth Scroll */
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

/* 7. Split & Reveal */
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

/* 8. Spotlight & Filter */
$$('.card').forEach(c=>c.addEventListener('pointermove',e=>{
  const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
}));
$$('.f').forEach(b=>b.addEventListener('click',()=>{
  $$('.f').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  const f=b.dataset.f;
  $$('.sk').forEach(s=>s.classList.toggle('hide',f!=='all'&&s.dataset.c!==f));
  if(hasG)ScrollTrigger.refresh();
}));

/* 9. Search (1/N) */
const sBar=$('#searchBar'),sInput=$('#searchInput'),sCount=$('#searchCount');
let hits=[],hitIdx=-1;
function clearHits(){
  $$('mark.find-hit').forEach(m=>{const p=m.parentNode;if(!p)return;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize()});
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
    acceptNode(n){if(!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;const p=n.parentElement;return(!p||p.closest('script,style,mark,.hide'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}
  });
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(n=>{
    const txt=n.nodeValue;rx.lastIndex=0;if(!rx.test(txt))return;rx.lastIndex=0;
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
function openSearch(){sBar.hidden=false;nav.classList.add('search-open');setTimeout(()=>sInput.focus(),30)}
function closeSearch(){sBar.hidden=true;nav.classList.remove('search-open');sInput.value='';clearHits()}
$('#searchToggle').onclick=()=>sBar.hidden?openSearch():closeSearch();
$('#searchClose').onclick=closeSearch;
$('#searchPrev').onclick=()=>focusHit(hitIdx-1);
$('#searchNext').onclick=()=>focusHit(hitIdx+1);
sInput.addEventListener('input',runSearch);
sInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();focusHit(e.shiftKey?hitIdx-1:hitIdx+1)}else if(e.key==='Escape')closeSearch()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});

/* 10. Modal & WhatsApp Form */
const dlg=$('#dlg');
function openM(meta,title,desc,items,file,verify,repo,demo){
  $('#dm').textContent=meta;$('#dt').textContent=title;$('#dd').textContent=desc;
  const ul=$('#dl');ul.innerHTML='';items.forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.append(li)});
  const media=$('#dmedia');media.innerHTML='';
  if(file&&/\.(jpe?g|png|webp)$/i.test(file)){const img=document.createElement('img');img.src=file;img.alt=title;img.className='dlg-img';media.append(img)}
  const act=$('#dactions');act.innerHTML='';
  if(demo){const d=document.createElement('a');d.href=demo;d.target='_blank';d.rel='noopener noreferrer';d.className='btn p';d.textContent='Coba Demo Langsung ↗';act.append(d)}
  if(file){const a=document.createElement('a');a.href=file;a.target='_blank';a.rel='noopener noreferrer';a.className='btn p';a.textContent=/\.pdf$/i.test(file)?'Buka Sertifikat (PDF) ↗':'Buka Gambar Penuh ↗';act.append(a)}
  if(verify){const v=document.createElement('a');v.href=verify;v.target='_blank';v.rel='noopener noreferrer';v.className='btn';v.textContent='Cek Verifikasi ↗';act.append(v)}
  if(repo){const r=document.createElement('a');r.href=repo;r.target='_blank';r.rel='noopener noreferrer';r.className=demo?'btn':'btn p';r.textContent='Buka Dokumentasi GitHub ↗';act.append(r)}
  dlg.showModal();
}
const dec=s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value};
$$('[data-m]').forEach(b=>b.addEventListener('click',()=>{
  const [meta,title,desc,...items]=b.dataset.m.split('|').map(dec);
  openM(meta,title,desc,items,b.dataset.file||'',b.dataset.verify||'',b.dataset.repo||'',b.dataset.demo||'');
}));
$('#dx').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const t=`Halo Ziya, saya ${$('#n').value.trim()} (${$('#e').value.trim()}).\n\n${$('#m').value.trim()}`;
  window.open('https://wa.me/62895411949006?text='+encodeURIComponent(t),'_blank','noopener,noreferrer');
});

/* 11. ZiyaAI Chat & Idle Fun Fact (terpisah di factToast) */
const aiBtn=$('#aiBtn'),aiChat=$('#aiChat'),aiMsgs=$('#aiMsgs'),aiForm=$('#aiForm'),aiIn=$('#aiIn'),factToast=$('#factToast');
const facts=[
  'Fun fact: Ziya bisa konfigurasi MikroTik, Debian Server, & AWS!',
  'Fun fact: Ziya lagi siap PKL di bidang IT Support / Network Admin.',
  'Fun fact: Ziya punya sertifikat Network & VM Fundamental!'
];
let idleTimer=null;
function resetIdle(){
  if(aiBtn)aiBtn.classList.remove('idle');
  if(factToast)factToast.hidden=true;
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{
    if(aiBtn)aiBtn.classList.add('idle');
    if(factToast){factToast.textContent=facts[Math.floor(Math.random()*facts.length)];factToast.hidden=false}
  },4500);
}
['scroll','pointermove','keydown'].forEach(ev=>addEventListener(ev,resetIdle,{passive:true}));
resetIdle();

if(aiBtn&&aiChat){
  aiBtn.onclick=()=>{aiChat.hidden=!aiChat.hidden;if(!aiChat.hidden)aiIn.focus()};
  $('#aiClose').onclick=()=>{aiChat.hidden=true};
}
async function replyAI(q){
  const s=q.toLowerCase().trim();
  if(/^(hai|halo|hi|hello|p|assalamualaikum|oy|bro)/.test(s))return'Halo! 👋 Ada yang pengen kamu tanyain soal Ziya, proyek labnya, atau materi jaringan/IT? Santai aja, tanya langsung di sini.';
  if(/fakta|asli|beneran|bohong|hoax|serius/.test(s))return'Iya dong, semua yang ada di sini sesuai dengan pengalaman praktik Ziya di SMK Wikrama Bogor dan sertifikat resminya (Aguna Course & Workshop CV). Kamu bahkan bisa cek nomor sertifikatnya langsung di menu Certificates!';
  if(/kenapa|alasan|kelebihan|nilai plus|rekrut|terima/.test(s))return'Ziya nggak cuma paham teori sekolah—dia udah terbiasa praktik Linux Debian Server, MikroTik, AWS Cloud, Ansible, sampai monitoring Nagios/Zabbix, plus punya sertifikat resmi dan aktif bikin dokumentasi teknis di GitHub.';
  if(/siapa|profil|tentang|ziya/.test(s))return'M Ziya Nur Fadhlan adalah siswa jurusan TJKT di SMK Wikrama Bogor (angkatan 2023) yang fokus di IT Support, Network Administration, Linux Server, dan Cloud Computing. Saat ini domisili di Bogor dan siap PKL.';
  if(/pkl|magang|siap|kerja|lowongan|domisili|bogor/.test(s))return'Ziya siap PKL kapan saja di posisi IT Support, Network Administrator, atau Technical Support (domisili Bogor, Jawa Barat). Kalau ada peluang, langsung klik tombol Hubungi saya atau form WhatsApp di bawah ya!';
  if(/kontak|wa|whatsapp|email|gmail|linkedin|github|ig|instagram/.test(s))return'Bisa langsung hubungi Ziya lewat WhatsApp (0895-4119-49006), Email (mziyanurfadhlan@gmail.com), LinkedIn (in/ziyanurfadhlan), atau cek kodenya di GitHub @Ziya1806.';
  if(/game|main|nailong|leaderboard/.test(s))return'Di bagian bawah ada game Nailong Cyber Dash! Kamu bisa pilih level Easy sampai Very Hard, main Fullscreen, dan adu skor di Leaderboard.';
  if(/hadeh|capek|bosen|anjay|mantap|keren|wkwk|haha/.test(s))return'Haha santai! Kalau lagi bosen, cobain aja game Nailong Cyber Dash di level Very Hard—liat bisa tembus skor berapa 😄';
  /* Deep search ke seluruh kartu & konten portofolio */
  const words=s.split(/\s+/).filter(w=>w.length>2);
  const cards=$$('.card, .sk');
  let best=null,bestScore=0;
  cards.forEach(el=>{
    const txt=(el.innerText||'').replace(/\s+/g,' ').trim();
    const low=txt.toLowerCase();
    let sc=0;words.forEach(w=>{if(low.includes(w))sc++});
    if(sc>bestScore){bestScore=sc;best=txt}
  });
  if(best&&bestScore>0)return`Di portofolio Ziya ada bagian yang nyambung nih: ${best.slice(0,200)}${best.length>200?'...':''}`;
  /* Live lookup Wikipedia ID jika pertanyaan umum */
  try{
    const res=await fetch(`https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q.trim())}`);
    if(res.ok){const d=await res.json();if(d.extract)return`Singkatnya gini: ${d.extract.slice(0,230)}${d.extract.length>230?'...':''}`}
  }catch(e){}
  return`Hmm, untuk "${q}" belum ada info spesifiknya di sini. Coba tanya hal lain soal Ziya (misalnya skill MikroTik/Linux/AWS, sertifikat, atau info PKL) ya!`;
}
if(aiForm){
  aiForm.onsubmit=async e=>{
    e.preventDefault();
    const q=aiIn.value.trim();if(!q)return;
    const u=document.createElement('div');u.className='msg usr';u.textContent=q;aiMsgs.append(u);
    aiIn.value='';
    const b=document.createElement('div');b.className='msg bot';b.textContent='Mencari jawaban...';aiMsgs.append(b);
    aiMsgs.scrollTop=aiMsgs.scrollHeight;
    b.textContent=await replyAI(q);
    aiMsgs.scrollTop=aiMsgs.scrollHeight;
  };
}

/* 12. Vanta.js, Rough Notation & Lottie */
if(typeof VANTA!=='undefined'&&!reduceMotion&&$('#vanta-bg')){
  vantaFx=VANTA.NET({el:'#vanta-bg',mouseControls:true,touchControls:true,gyroControls:false,
    minHeight:200,minWidth:200,scale:1,scaleMobile:1,
    color:0x8FB4E3,backgroundColor:0x0C1B33,points:8,maxDistance:20,spacing:19});
}
if(typeof RoughNotation!=='undefined'&&!reduceMotion){
  const rnObs=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(!en.isIntersecting)return;
      const el=en.target;rnObs.unobserve(el);
      const ann=RoughNotation.annotate(el,{type:el.dataset.rn||'underline',color:el.dataset.rnColor||'#10b981',strokeWidth:2.2,padding:4,animationDuration:900});
      setTimeout(()=>ann.show(),250);
    });
  },{threshold:.6});
  $$('.rn').forEach(el=>rnObs.observe(el));
}
if(typeof lottie!=='undefined'&&$('#lottieNet')){
  const pulseAnim={v:'5.7.4',fr:30,ip:0,op:90,w:100,h:100,nm:'pulse',ddd:0,assets:[],layers:[
    {ddd:0,ind:1,ty:4,nm:'ring',sr:1,ks:{o:{a:1,k:[{t:0,s:[80]},{t:85,s:[0]}]},p:{a:0,k:[50,50,0]},s:{a:1,k:[{t:0,s:[30,30,100]},{t:85,s:[100,100,100]}]}},
      shapes:[{ty:'el',p:{a:0,k:[0,0]},s:{a:0,k:[76,76]}},{ty:'st',c:{a:0,k:[0.22,0.74,0.97,1]},w:{a:0,k:3}}],ip:0,op:90,st:0},
    {ddd:0,ind:2,ty:4,nm:'core',sr:1,ks:{o:{a:0,k:100},p:{a:0,k:[50,50,0]},s:{a:1,k:[{t:0,s:[90,90,100]},{t:45,s:[110,110,100]},{t:90,s:[90,90,100]}]}},
      shapes:[{ty:'el',p:{a:0,k:[0,0]},s:{a:0,k:[22,22]}},{ty:'fl',c:{a:0,k:[0.06,0.73,0.51,1]}}],ip:0,op:90,st:0}
  ]};
  lottie.loadAnimation({container:$('#lottieNet'),renderer:'svg',loop:!reduceMotion,autoplay:!reduceMotion,animationData:pulseAnim}).setSpeed(0.6);
}

/* 13. Nailong Cyber Dash (Double Jump, Fast-Fall, 4 Level, Taunts, Fullscreen & Leaderboard) */
const dCv=$('#dashCv'),dStart=$('#dashStart'),dScore=$('#dashScore'),dOverlay=$('#gameOverlay'),dTitle=$('#goTitle'),dTaunt=$('#goTaunt'),dDiff=$('#gameDiff'),dName=$('#playerName'),fsBtn=$('#fsBtn'),gameBox=$('#gameBox'),lbList=$('#lbList');
if(dCv&&dStart){
  const ctx=dCv.getContext('2d'),LB_KEY='ziya_dash_lb_v1',NAME_KEY='ziya_dash_name';
  if(dName)dName.value=localStorage.getItem(NAME_KEY)||'';
  const DIFFS={
    easy:{spd:4.5,rate:0.018,mult:1,label:'Easy'},
    medium:{spd:6.2,rate:0.025,mult:1.5,label:'Medium'},
    hard:{spd:8.0,rate:0.033,mult:2,label:'Hard'},
    veryhard:{spd:10.2,rate:0.042,mult:3,label:'Very Hard'}
  };
  const TAUNTS=[
    'Baru segitu aja udah nabrak? Kura-kura aja lebih cepet dari refleks lu.',
    'Skill issue terdeteksi. Coba turunin ke Easy dulu sana daripada malu.',
    'Katanya jago, kok kena duri segitu doang langsung tumbang?',
    'Very Hard bukan buat yang tangannya gemeteran, coba lagi kalo berani!',
    'Skor segitu masih kalah sama anak SD yang baru pegang keyboard.'
  ];
  function renderLB(){
    if(!lbList)return;
    const lb=JSON.parse(localStorage.getItem(LB_KEY)||'[]');
    if(!lb.length){lbList.innerHTML='<li class="muted">Belum ada skor. Jadilah yang pertama!</li>';return}
    lbList.innerHTML=lb.slice(0,8).map((r,i)=>`<li><span>#${i+1} ${r.name} <small class="muted">(${r.diff})</small></span><b>${r.score}</b></li>`).join('');
  }
  function saveLB(name,diff,score){
    const lb=JSON.parse(localStorage.getItem(LB_KEY)||'[]');
    lb.push({name,diff,score});
    lb.sort((a,b)=>b.score-a.score);
    localStorage.setItem(LB_KEY,JSON.stringify(lb.slice(0,20)));
    renderLB();
  }
  renderLB();
  if(fsBtn&&gameBox){
    fsBtn.onclick=()=>document.fullscreenElement?document.exitFullscreen():gameBox.requestFullscreen().catch(()=>{});
  }
  let y=224,vy=0,jumps=0,obs=[],coins=[],pts=0,run=false,raf=0,cfg=DIFFS.medium;
  function jump(){if(!run)return;if(jumps<2){vy=-12.2;jumps++}}
  function fastFall(){if(run&&y<224)vy=Math.max(vy,11)}
  dCv.addEventListener('pointerdown',jump);
  addEventListener('keydown',e=>{
    if(!run)return;
    if(e.code==='Space'||e.code==='KeyW'||e.code==='ArrowUp'){e.preventDefault();jump()}
    if(e.code==='KeyS'||e.code==='ArrowDown'){e.preventDefault();fastFall()}
  });
  function loop(){
    if(!run)return;
    ctx.clearRect(0,0,760,300);
    ctx.fillStyle='#0f172a';ctx.fillRect(0,260,760,40);
    vy+=0.62;y=Math.min(224,y+vy);if(y>=224)jumps=0;
    ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(84,y+18,18,0,6.28);ctx.fill();
    ctx.fillStyle='#0f172a';ctx.beginPath();ctx.arc(90,y+14,3,0,6.28);ctx.fill();
    if(Math.random()<cfg.rate&&(!obs.length||obs[obs.length-1].x<520)){
      const tall=Math.random()<0.35;
      obs.push({x:760,w:22,h:tall?52:32,fly:Math.random()<0.25?48:0});
    }
    if(Math.random()<0.03)coins.push({x:760,y:150+Math.random()*85});
    for(let i=coins.length-1;i>=0;i--){
      const c=coins[i];c.x-=cfg.spd;
      ctx.fillStyle='#10b981';ctx.beginPath();ctx.arc(c.x,c.y,8,0,6.28);ctx.fill();
      if(Math.hypot(c.x-84,c.y-(y+18))<24){pts+=Math.round(5*cfg.mult);coins.splice(i,1);continue}
      if(c.x<-20)coins.splice(i,1);
    }
    for(let i=obs.length-1;i>=0;i--){
      const o=obs[i];o.x-=cfg.spd;
      const oy=260-o.h-o.fly;
      ctx.fillStyle='#ef4444';ctx.fillRect(o.x,oy,o.w,o.h);
      if(o.x<100&&o.x+o.w>68&&y+34>oy&&y<oy+o.h){
        run=false;
        const pName=(dName.value.trim()||'Anonim').slice(0,16);
        saveLB(pName,cfg.label,pts);
        dTitle.textContent=`Game Over — Skor: ${pts}`;
        dTaunt.textContent=TAUNTS[Math.floor(Math.random()*TAUNTS.length)];
        dOverlay.hidden=false;return;
      }
      if(o.x+o.w<0){obs.splice(i,1);pts+=Math.round(10*cfg.mult)}
    }
    dScore.textContent=`Skor: ${pts}`;
    raf=requestAnimationFrame(loop);
  }
  dStart.onclick=()=>{
    const pName=(dName.value.trim()||'Player').slice(0,16);
    localStorage.setItem(NAME_KEY,pName);
    cfg=DIFFS[dDiff.value]||DIFFS.medium;
    cancelAnimationFrame(raf);y=224;vy=0;jumps=0;obs=[];coins=[];pts=0;run=true;
    dOverlay.hidden=true;dScore.textContent='Skor: 0';loop();
  };
}
