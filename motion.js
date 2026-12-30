(() => {
  const theater=$('#theater'), strip=$('#films'), seek=$('#seek');
  const digits=n=>String(n).padStart(2,'0');
  const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
  const cases=()=>tiles.filter(t=>t.dataset.filtered!=='true');
  let current=0, mode='reel', selection='all', dragging, ignore=false;
  let titleShift, wheelAmount=0, lastWheel=0, wheelLock=false;
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  function setFilm(value,withSound=true){
    const list=cases(), n=list.length;
    const direction=Math.sign(value-current);
    current=((value%n)+n)%n;
    if(withSound)lySound('sweep');
    const center=list[current];
    $('#now-title').textContent=$('.caption b',center).textContent;
    $('#now-kind').textContent=$('.caption small',center).textContent;
    if(withSound&&!motion.matches&&mode==='reel'){
      titleShift?.cancel();
      titleShift=$('#now-title').parentElement.animate([
        {opacity:.2,transform:'translateX('+22*(direction||1)+'px)'},
        {opacity:1,transform:'none'}
      ],{duration:350,easing:'cubic-bezier(.18,.8,.2,1)'});
    }
    $('#reel-index').textContent=digits(current+1);
    $('#reel-total').textContent=digits(n);
    seek.max=n;seek.value=current+1;
    seek.parentElement.style.setProperty('--fill',current/Math.max(n-1,1));
    seek.setAttribute('aria-valuetext',digits(current+1)+' '+$('#now-title').textContent);
    for(const tile of tiles){
      const i=list.indexOf(tile);
      let dist=i-current;
      if(dist>n/2)dist-=n;
      if(dist< -n/2)dist+=n;
      const reel=mode==='reel', far=Math.abs(dist);
      if(!reel||dist!==0)releasePoster(tile);
      tile.hidden=i<0||reel&&far>2;
      tile.tabIndex=reel&&dist!==0?-1:0;
      tile.toggleAttribute('data-center',i===current);
      tile.setAttribute('aria-hidden',String(tile.hidden||reel&&dist!==0));
      tile.style.zIndex=String(4-far);
      if(tile.hidden)continue;
      const img=$('img[data-src]',tile);
      if(img){
        const source=$('source[data-srcset]',tile);
        if(source){source.srcset=source.dataset.srcset;delete source.dataset.srcset}
        img.src=img.dataset.src;delete img.dataset.src;
      }
      tile.style.setProperty('--shift',dist*(innerWidth>760?99:98)+'%');
      tile.style.setProperty('--z',(-far*Math.min(185,innerWidth*.15))+'px');
      tile.style.setProperty('--tilt',(-dist*18)+'deg');
    }
  }
  for(const b of $$('[data-filter]')){
    b.onclick=()=>{
      if(b.dataset.filter===selection)return;
      selection=b.dataset.filter;
      choose('[data-filter]',b);
      tiles.forEach(t=>t.dataset.filtered=String(selection!=='all'&&selection!==t.dataset.group));
      setFilm(0);
      if(!motion.matches)strip.animate([{opacity:.25,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
    };
  }
  for(const b of $$('button[data-mode]'))b.onclick=()=>{
    if(mode===b.dataset.mode)return;
    mode=theater.dataset.mode=b.dataset.mode;
    choose('button[data-mode]',b);setFilm(current,false);
  };
  $('#prev-work').onclick=()=>setFilm(current-1);
  $('#next-work').onclick=()=>setFilm(current+1);
  strip.addEventListener('wheel',e=>{
    if(mode!=='reel'||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.3)return;
    // Horizontal trackpad swipes move a single frame. Vertical scrolling remains native.
    if(e.cancelable)e.preventDefault();
    if(e.timeStamp-lastWheel>165){wheelAmount=0;wheelLock=false}
    lastWheel=e.timeStamp;
    wheelAmount+=e.deltaX*(e.deltaMode===1?18:1);
    if(!wheelLock&&Math.abs(wheelAmount)>38){
      wheelLock=true;setFilm(current+Math.sign(wheelAmount));
    }
  },{passive:false});
  function releasePoster(tile){
    if(!tile.hasAttribute('data-follow'))return;
    tile.removeAttribute('data-follow');
    for(const key of ['--aim-x','--aim-y','--turn-x','--turn-y'])tile.style.removeProperty(key);
  }
  for(const tile of tiles)tile.addEventListener('pointerleave',()=>releasePoster(tile));
  function followPoster(e){
    if(mode!=='reel'||motion.matches||e.pointerType!=='mouse'||!fine.matches||e.buttons)return;
    const tile=e.target.closest('.film[data-center]');
    if(!tile)return;
    const box=tile.getBoundingClientRect();
    const x=clamp((e.clientX-box.left)/box.width)-.5;
    const y=clamp((e.clientY-box.top)/box.height)-.5;
    tile.toggleAttribute('data-follow',true);
    tile.style.setProperty('--aim-x',(x*box.width*.7).toFixed(1)+'px');
    tile.style.setProperty('--aim-y',(y*box.height*.7).toFixed(1)+'px');
    tile.style.setProperty('--turn-x',(-y*6).toFixed(2)+'deg');
    tile.style.setProperty('--turn-y',(x*7).toFixed(2)+'deg');
  }
  seek.oninput=()=>{setFilm(+seek.value-1,false);lySound('hover')};
  theater.addEventListener('keydown',e=>{
    if(mode!=='reel'||e.target===seek||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();setFilm(current+(e.key==='ArrowLeft'?-1:1));
    if(e.target.closest('.film'))cases()[current].focus({preventScroll:true});
  });
  strip.addEventListener('click',e=>{
    const tile=e.target.closest('.film');
    if(!tile)return;
    const idx=cases().indexOf(tile);
    if(ignore && e.detail){
      ignore=false;e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(mode==='reel'&&idx!==current){
      e.stopImmediatePropagation();setFilm(idx);
    }else lySound('click');
  },true);
  strip.onpointerdown=e=>{
    ignore=false;
    const tile=e.target.closest('.film');
    if(!e.isPrimary||e.button!==0||!tile||mode!=='reel')return;
    releasePoster(tile);
    dragging={x:e.clientX,y:e.clientY,dx:0,id:e.pointerId,tile};
    tile.setPointerCapture(e.pointerId);
  };
  strip.onpointermove=e=>{
    if(!dragging)return followPoster(e);
    if(dragging.id!==e.pointerId)return;
    const d=e.clientX-dragging.x;
    if(Math.abs(d)>8&&Math.abs(d)>Math.abs(e.clientY-dragging.y))ignore=true;
    if(ignore){
      dragging.dx=d;
      strip.style.translate=clamp(d*.5,-210,210)+'px 0';
    }
  };
  function release(e){
    if(!dragging||dragging.id!==e.pointerId)return;
    const dx=dragging.dx;
    dragging=null;
    strip.style.translate='';
    if(!motion.matches&&dx)strip.animate([{translate:clamp(dx*.5,-210,210)+'px 0'},{translate:'0px 0'}],{duration:400,easing:'cubic-bezier(.18,.8,.28,1)'});
    if(e.type==='pointerup'&&Math.abs(dx)>32)setFilm(current-Math.sign(dx));
  }
  strip.onpointerup=strip.onpointercancel=release;
  player.addEventListener('filmchange',e=>{
    const index=cases().findIndex(t=>t.dataset.film===e.detail);
    if(index>=0)setFilm(index,false);
  });
  setFilm(0,false);


  const launchpad=$('.launchpad');
  const home=$('#home'), studioSection=$('#studio'), stage=$('.desk-stage');
  let previousProgress,asleep;
  function scrollEffects(){
    const h=innerHeight;
    const {top,bottom}=stage.getBoundingClientRect();
    // Don't build the large perspective surface when an anchor jumps over it.
    // Keep its layout box intact and prepare it just before it crosses the viewport.
    const outside=top>h+60||bottom<0;
    if(outside!==asleep){
      studioSection.toggleAttribute('data-offstage',outside);
      asleep=outside;
    }
    if(outside)return;
    const progress=motion.matches?1:clamp((h-top)/(h*.54));
    if(progress!==previousProgress){
      launchpad.style.setProperty('--rotation',14*(1-progress)+'deg');
      launchpad.style.setProperty('--zoom',.92+progress*.08);
      previousProgress=progress;
    }
  }
  // Defer the large studio backdrop until the panel approaches the viewport.
  function warmStudio(){studioSection.removeAttribute('data-away')}
  if('IntersectionObserver' in window){
    const near=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){warmStudio();near.disconnect()}
    },{rootMargin:'480px 0px'});
    near.observe(studioSection);
  }else warmStudio();
  function layout(){
    if(innerWidth<=760&&!(innerHeight<=560&&innerWidth>innerHeight)){
      const start=$('.intro-copy').offsetTop+$('.intro-copy').offsetHeight;
      const end=$('.scene-foot').offsetTop;
      home.style.setProperty('--art-y',(start+(end-start)*.53)+'px');
      home.style.setProperty('--art-w',Math.max(210,(end-start)*1.46)+'px');
    }else{
      home.style.removeProperty('--art-y');home.style.removeProperty('--art-w');
    }
    scrollEffects();
  }
  addEventListener('scroll',onFrame(scrollEffects),{passive:true});
  addEventListener('resize',onFrame(layout));
  motion.addEventListener('change',layout);
  if('ResizeObserver' in window)new ResizeObserver(layout).observe($('.intro-copy'));
  layout();
  if('IntersectionObserver' in window&&!motion.matches){
    // Animate only headings entering through the bottom edge during manual scrolling.
    // Deep links and jumps always land on fully visible content.
    const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting,boundingClientRect})=>{
      if(!isIntersecting)return;
      io.unobserve(target);
      if(!motion.matches&&boundingClientRect.top>innerHeight*.82){
        target.animate([{opacity:.72,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
          {duration:320,easing:'cubic-bezier(.2,.72,.22,1)'});
      }
    }));
    for(const node of $$('.chapter h2,.last h2'))io.observe(node);
  }
})();
