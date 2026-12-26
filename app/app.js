{
const $$=(s,r=document)=>[...r.querySelectorAll(s)],$=(s,r=document)=>r.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const press=(b,all)=>all.forEach(x=>x.setAttribute('aria-pressed',x===b));
const fmt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0zł';

const IMG=document.body.dataset.img;
// слои: высокий слой сначала дочитывается до низа, потом следующий накрывает его
const stick=()=>$$('.layer').forEach(s=>{if(s.offsetHeight)s.style.top=Math.min(0,innerHeight-s.offsetHeight)+'px'});
addEventListener('resize',stick);
// где элемент лежит на самом деле: у прилипшего слоя своё место сдвинуто
const bring=(el,block)=>{const c=el.closest('.layer');if(!c)return;let n=0;const y=el.getBoundingClientRect().top-c.getBoundingClientRect().top;
  for(let p=c.previousElementSibling;p;p=p.previousElementSibling)n+=p.offsetHeight;
  scrollTo({top:Math.max(0,Math.min(n+y-(innerHeight-Math.min(el.offsetHeight,innerHeight))*block,n+Math.max(0,c.offsetHeight-innerHeight))),behavior:still?'auto':'smooth'})};
addEventListener('focusin',e=>{const el=e.target;if(!el.matches(':focus-visible')||el.closest('dialog'))return;const r=el.getBoundingClientRect(),
  t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!t||!(el.contains(t)||t.contains(el)))bring(el,.4)});
// раскрыли карточку: нажатая строка остаётся под пальцем
$$('.layer summary').forEach(m=>m.addEventListener('click',()=>{const y=m.getBoundingClientRect().top;
  requestAnimationFrame(()=>{stick();scrollBy(0,m.getBoundingClientRect().top-y)})}));
const ro=new ResizeObserver(stick);$$('.layer').forEach(s=>ro.observe(s));

// телефон-видео: настоящие экраны приложения
const clips=[['h1','mic1','c1','h2',[29,91.8]],['h2','mic2','c2','h3',[29,91.8]],['h3','mic3','c3','h4',[75.5,93]]];
$$('.ph').forEach(p=>{
  const imgs=$$('.phone>img',p),say=$('.say',p),tap=$('.tap',p),cap=$('.cap',p),btn=$('.play',p);
  const caps=JSON.parse(p.dataset.caps),said=JSON.parse(p.dataset.say);
  let id=0,last=0;
  const frame=n=>imgs.forEach(i=>i.classList.toggle('on',i.getAttribute('src')===`${IMG}${n}.webp`));
  const poke=(x,y)=>{tap.style.left=x+'%';tap.style.top=y+'%';tap.classList.remove('go');tap.offsetWidth;tap.classList.add('go')};
  const wait=(ms,me)=>new Promise((r,j)=>setTimeout(()=>me===id?r():j(0),ms));
  p.stop=()=>{id++;btn.textContent=btn.dataset.p};
  p.run=async(c,loop)=>{
    const me=++id;last=c;p.loop=loop;btn.textContent=btn.dataset.s;
    try{do{
      const [a,m,k,z,t]=clips[c];last=c;say.classList.remove('on');
      if(still&&loop){frame(k);cap.textContent=caps[c][2];p.stop();return}
      frame(a);cap.textContent=caps[c][0];await wait(1100,me);
      poke(50,91.5);await wait(600,me);
      frame(m);cap.textContent=caps[c][1];say.textContent='';say.classList.add('on');await wait(350,me);
      for(const w of said[c].split(' ')){say.textContent+=(say.textContent?' ':'')+w;await wait(380,me)}
      await wait(500,me);say.classList.remove('on');frame(k);cap.textContent=caps[c][2];await wait(1900,me);
      poke(...t);await wait(600,me);frame(z);cap.textContent=caps[c][3];await wait(2300,me);
      if(loop)c=(c+1)%3;
    }while(loop);p.stop()}catch(e){if(e)throw e}
  };
  btn.onclick=()=>{if(btn.textContent===btn.dataset.s)p.stop();else p.run(last,p.loop??true)};
  btn.textContent=btn.dataset.p;frame('h1');
});
$$('[data-clip]').forEach(b=>b.onclick=()=>{
  const s=b.closest('section'),p=$('.ph',s);press(b,$$('[data-clip]',s));p.run(+b.dataset.clip,false);
  if(innerWidth<760)bring($('.phone',p),.5);
});

// сколько стоит то, что люблю
$$('[data-sum]').forEach(b=>b.onclick=()=>{
  const s=b.closest('section'),o=$('.sum',s),to=+b.dataset.sum,from=parseInt(o.textContent),t0=performance.now();
  press(b,$$('[data-sum]',s));$('.yr',s).textContent=fmt(to*12);
  const st=t=>{const k=still?1:Math.min(1,(t-t0)/500);o.textContent=fmt(Math.round(from+(to-from)*(1-(1-k)**3)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st);
});
// виды
$$('[data-look]').forEach(b=>b.onclick=()=>{const s=b.closest('section');press(b,$$('[data-look]',s));s.style.backgroundImage=`url(${IMG}${b.dataset.look}.webp)`});
// статья в окне
$$('[data-art]').forEach(b=>b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const d=$('dialog',b.closest('.site'));d.showModal();$('.sheet',d).scrollTop=0});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()}));
stick();const auto=$('[data-auto]');if(auto)auto.run(0,true);
}
