/* Short, local interface sounds. No samples, continuous audio or external audio requests. */
(() => {
  const sound = $('#sound');
  const Context = window.AudioContext || window.webkitAudioContext;
  let ctx, output, noise, enabled=false, nextHover=0;
  function init(){
    ctx=new Context();
    output=ctx.createGain();
    output.gain.value=.42;
    output.connect(ctx.destination);
    noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.64),ctx.sampleRate);
    const s=noise.getChannelData(0);
    for(let i=0;i<s.length;i++)s[i]=Math.random()*2-1;
  }
  function impulse(osc,at,duration,volume,rise=.004){
    const g=ctx.createGain();
    g.gain.setValueAtTime(0,at);
    g.gain.linearRampToValueAtTime(volume,at+rise);
    g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(g).connect(output);
    osc.start(at); osc.stop(at+duration+.01);
  }
  function tap(start,end,lag,length,amp){
    const t=ctx.currentTime+lag, tone=ctx.createOscillator();
    tone.frequency.setValueAtTime(start,t);
    tone.frequency.exponentialRampToValueAtTime(end,t+length*.75);
    impulse(tone,t,length,amp);
  }
  function sweep(from,to,duration,vol){
    const t=ctx.currentTime,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=noise;
    filter.type='bandpass'; filter.Q.value=1.6;
    filter.frequency.setValueAtTime(from,t);
    filter.frequency.exponentialRampToValueAtTime(to,t+duration);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(vol,t+duration*.32);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    src.connect(filter).connect(gain).connect(output); src.start(t); src.stop(t+duration);
  }
  function fx(name){
    if(!enabled||!ctx||document.hidden||$('#player')?.open)return;
    if(name==='hover'){
      if(performance.now()<nextHover)return;
      nextHover=performance.now()+115;
      tap(1740,1340,0,.046,.036);
    }else if(name==='sweep'||name==='scatter'){
      sweep(400,4400,name==='scatter'?.5:.29,.16);
      tap(136,47,.024,.24,.15);tap(2580,2060,.08,.115,.038);
    }else if(name==='gather'){
      sweep(3600,240,.36,.14);tap(380,82,.09,.19,.14);
    }else{
      tap(780,245,0,.086,.127);tap(2190,1960,.004,.076,.063);
    }
  }
  window.lySound=fx;
  function display(){
    sound.setAttribute('aria-pressed',String(enabled));
    $('.sound-label',sound).textContent=enabled?'音效开':'音效关';
    sound.title=enabled?'关闭音效':'开启音效';
  }
  if(!Context)sound.hidden=true;
  sound.addEventListener('click',async()=>{
    try{
      if(!ctx)init();
      enabled=!enabled;
      output.gain.setTargetAtTime(enabled?.42:0,ctx.currentTime,.009);
      display();
      if(enabled){
        await ctx.resume();
        fx('click');
      }
      try{sessionStorage.setItem('ly-audio',enabled?'on':'off')}catch{}
    }catch{enabled=false;display();sound.title='当前浏览器无法播放交互音效'}
  });
  try{
    if(Context && sessionStorage.getItem('ly-audio')==='on'){
      enabled=true;display();
      const unlock=()=>{
        if(enabled&&!ctx){try{init();ctx.resume().catch(()=>{})}catch{enabled=false;display()}}
      };
      addEventListener('pointerdown',unlock,{once:true});addEventListener('keydown',unlock,{once:true});
    }
  }catch{}
  document.addEventListener('pointerover',e=>{
    const b=e.target.closest('button,a,summary');
    if(e.pointerType==='mouse' && b && !b.contains(e.relatedTarget) && b!==sound && !b.matches('#touch-core,.marks a'))fx('hover');
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button,a,summary');
    if(b&&!b.matches('#sound,#touch-core,#touch-hint,#prev-work,#next-work,.film,[data-space],[data-filter],[data-unit]'))fx('click');
  },true);

  // Keep page chrome out of selections, including select-all in embedded browsers.
  const editable='input,textarea,[contenteditable]:not([contenteditable="false"])';
  document.addEventListener('selectstart',e=>{
    if(!e.target.closest?.(editable))e.preventDefault();
  });
  document.addEventListener('copy',e=>{
    if(!document.activeElement?.closest(editable)&&!e.target.closest?.(editable))e.preventDefault();
  });
  document.addEventListener('dragstart',e=>{
    if(e.target.closest?.('a,img,svg,canvas'))e.preventDefault();
  });
  for(const item of $$('body:not(.academy) .faq-list details')){
    item.addEventListener('toggle',()=>{
      if(!item.open)return;
      for(const peer of $$('.faq-list details[open]'))if(peer!==item)peer.open=false;
      if(!motion.matches)$('div',item)?.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
    });
  }
})();

/* Controls follow the input, while the browser owns navigation, scrolling and focus. */
(() => {
  const wide=matchMedia('(min-width:1051px)');
  const precise=matchMedia('(hover:hover) and (pointer:fine)');
  let pointing=null;
  const putMarker=()=>{
    if(!wide.matches||motion.matches){nav.classList.remove('has-marker');return}
    const target=pointing || $('#nav a:focus-visible') || $('#nav [aria-current]');
    if(!target)return;
    const span=pointing?Math.min(44,Math.round(target.offsetWidth*.8)):18;
    nav.style.setProperty('--marker-x',target.offsetLeft+target.offsetWidth/2-9+'px');
    nav.style.setProperty('--marker-s',span/18);
    nav.classList.add('has-marker');
  };
  const moveMarker=onFrame(putMarker);
  for(const a of $$('#nav a')){
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){pointing=a;moveMarker()}});
    a.addEventListener('pointerleave',()=>{if(pointing===a){pointing=null;moveMarker()}});
  }
  nav.addEventListener('focusin',moveMarker);
  nav.addEventListener('focusout',moveMarker);
  const watchNav=new MutationObserver(moveMarker);
  watchNav.observe(nav,{attributes:true,subtree:true,attributeFilter:['aria-current']});
  if('ResizeObserver' in window)new ResizeObserver(moveMarker).observe(nav);
  addEventListener('resize',moveMarker);
  motion.addEventListener('change',moveMarker);
  putMarker();

  function track(el,button){
    let pending=0,x=0,y=0,rect;
    function update(){
      pending=0;
      if(!rect)return;
      const {width,height}=rect;
      if(button){
        el.style.setProperty('--pull-x',((x/width-.5)*10).toFixed(2)+'px');
        el.style.setProperty('--pull-y',((y/height-.5)*7).toFixed(2)+'px');
      }
      el.style.setProperty('--light-x',x+'px');
      el.style.setProperty('--light-y',y+'px');
    }
    el.addEventListener('pointermove',e=>{
      if(!precise.matches||e.pointerType!=='mouse'||motion.matches)return;
      rect=el.getBoundingClientRect();
      x=e.clientX-rect.left;y=e.clientY-rect.top;
      if(!pending)pending=requestAnimationFrame(update);
    },{passive:true});
    function reset(){
      if(!rect)return;
      rect=null;
      el.style.removeProperty('--pull-x');el.style.removeProperty('--pull-y');
    }
    el.addEventListener('pointerleave',reset);
    el.addEventListener('pointercancel',reset);
    if(!button)return;
    el.addEventListener('pointerdown',e=>{
      if(e.button||motion.matches||!e.isPrimary)return;
      const bounds=el.getBoundingClientRect(), wave=document.createElement('i');
      wave.className='button-wave';wave.ariaHidden='true';
      wave.style.left=e.clientX-bounds.left+'px';
      wave.style.top=e.clientY-bounds.top+'px';
      el.append(wave);
      const ripple=wave.animate([{scale:'.02',opacity:.75},{scale:'1',opacity:0}],{duration:580,easing:'cubic-bezier(.2,.6,.35,1)'});
      ripple.finished.then(()=>wave.remove(),()=>wave.remove());
    });
  }
  for(const el of $$('.btn'))track(el,true);
  for(const el of $$('.rates article,.agent-command'))track(el,false);
})();
