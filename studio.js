/* Studio page. This is a local, seekable tour of real product stills. */
(() => {
  'use strict';
  const stage = $('.studio-stage'), product = $('#product');
  const seek = $('#sequence'), play = $('#sequence-toggle'), time = $('#edit-time');
  const tracks = $('.edit-tracks'), clips = $$('.edit-clips [data-frame]');
  const frames = $$('[data-hero-frame]');
  const max = Number(seek.max), cut = max / clips.length;
  const posterFor = key=>frames.find(el=>el.dataset.heroFrame===key);
  const digits = x => String(x).padStart(2,'0');
  let selectedClip = -1, running = false, started = false, raf = 0, startTime = 0, last = 0, transition;

  // A single static SVG path keeps the time ruler inexpensive on high-DPI screens.
  let path = '';
  for(let i=0; i<360; i++) {
    const t = i/360;
    const envelope = .34+.35*Math.sin(t*75)**2+.31*Math.cos(t*24)**2;
    const pulse = Math.pow((1+Math.sin(i*7.831)*Math.cos(i*.88))/2,1.9);
    const a = Math.round(1+12*envelope*pulse);
    path += 'M'+(1+i*2.22).toFixed(1)+' '+(13-a)+'v'+2*a;
  }
  $('.wave-track path').setAttribute('d',path);

  function paint(value) {
    const n = Math.round(Math.max(0,Math.min(max,value)));
    const index = Math.min(Math.floor(n/cut),clips.length-1);
    const active = clips[index], key = active.dataset.frame;
    const stamp = '00:'+digits(Math.floor(n/100))+'.'+digits(n%100);
    seek.value = n;
    time.textContent = stamp;
    tracks.style.setProperty('--seek',n*100/max+'%');
    if (selectedClip !== index) {
      clips.forEach(item=>item.classList.toggle('active',item===active));
      frames.forEach(p=>p.hidden=p.dataset.heroFrame!==key);
      product.dataset.activeFrame = key;
      product.setAttribute('aria-label','放大查看'+active.textContent+'实机界面');
      if(selectedClip>=0) {
        window.lySound('hover');
        transition?.cancel();
        if(!motion.matches){
          const direction=Math.sign(index-selectedClip);
          transition=$('img',posterFor(key)).animate([
            {opacity:.62,transform:'translateX('+direction*4+'%) scale(1.09)'},
            {opacity:1,transform:'none'}
          ],{duration:310,easing:'cubic-bezier(.12,.76,.23,1)'});
        }
      }
      selectedClip=index;
    }
    if(!running || n%100<4) seek.setAttribute('aria-valuetext',active.textContent+'，'+(n/100).toFixed(2)+' 秒');
  }
  function pause() {
    if(!running)return;
    running=false;
    cancelAnimationFrame(raf);
    play.setAttribute('aria-pressed','false');
    play.setAttribute('aria-label',+seek.value===max?'重新播放流程预览':'播放流程预览');
    paint(+seek.value);
  }
  function tick(now) {
    if (!running)return;
    if (now-last>=32) {
      last=now;
      paint((now-startTime)/10);
      if(+seek.value===max){ pause(); return; }
    }
    raf=requestAnimationFrame(tick);
  }
  function toggle() {
    if (running) return pause();
    if (!started || +seek.value===max) paint(0);
    started=running=true;
    startTime=performance.now()-Number(seek.value)*10;
    play.setAttribute('aria-pressed','true');
    play.setAttribute('aria-label','暂停流程预览');
    raf=requestAnimationFrame(tick);
  }
  function scrub(value) {
    pause();
    started=true;
    paint(value);
  }
  play.addEventListener('click',toggle);
  seek.addEventListener('pointerdown',pause);
  seek.addEventListener('input',()=>scrub(+seek.value));
  seek.addEventListener('keydown',e=>{
    if(e.key===' '){e.preventDefault();toggle();return;}
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const step = ['ArrowRight','ArrowUp'].includes(e.key)?1:-1;
    scrub((selectedClip+step+.5)*cut);
  });
  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()}).observe(stage);
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden)pause(); });
  addEventListener('pagehide',pause);
  const dialogState=new MutationObserver(()=>{if($('dialog[open]'))pause()});
  for (const el of $$('dialog')) dialogState.observe(el,{attributes:true,attributeFilter:['open']});
  paint(+seek.value);

  // Use the same four local stills for the scrub preview and full-size frame.
  const peek=document.createElement('div');
  peek.className='scrub-preview';peek.setAttribute('aria-hidden','true');
  const thumb=document.createElement('img'), caption=document.createElement('span'), position=document.createElement('time');
  thumb.alt='';peek.append(thumb,caption,position);tracks.append(peek);
  let inspecting=-1;
  function point(e){
    if(motion.matches||e.pointerType!=='mouse'||!fine.matches||e.buttons||running)return hidePeek();
    const rect=seek.getBoundingClientRect();
    const part=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
    const index=Math.min(clips.length-1,Math.floor(part*clips.length));
    const frame=clips[index];
    if(index!==inspecting){
      inspecting=index;
      thumb.src=$('img',posterFor(frame.dataset.frame)).src;
      caption.textContent=frame.textContent;
    }
    const n=Math.round(part*max);
    position.textContent='00:'+digits(Math.floor(n/100))+'.'+digits(n%100);
    peek.style.left=(part*100).toFixed(2)+'%';
    peek.classList.add('shown');
  }
  function hidePeek(){peek.classList.remove('shown')}
  seek.addEventListener('pointermove',point,{passive:true});
  for(const name of ['pointerleave','pointerdown','pointercancel','keydown'])seek.addEventListener(name,hidePeek);
  product.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();scrub((selectedClip+(e.key==='ArrowRight'?1:-1)+.5)*cut);
  });
  let firstPoint,ignoreTap=false,monitorTap=false;
  product.addEventListener('pointerdown',e=>{
    monitorTap=ignoreTap=false;
    if(!e.isPrimary||e.button!==0){firstPoint=null;return}
    firstPoint={x:e.clientX,y:e.clientY,id:e.pointerId,when:e.timeStamp};
    if(e.pointerType==='mouse')product.setPointerCapture(e.pointerId);
  });
  product.addEventListener('pointercancel',()=>{firstPoint=null;monitorTap=false});
  product.addEventListener('pointerup',e=>{
    if(!firstPoint||firstPoint.id!==e.pointerId)return;
    const dx=e.clientX-firstPoint.x,dy=e.clientY-firstPoint.y;
    monitorTap=e.pointerType==='touch'&&Math.hypot(dx,dy)<10&&e.timeStamp-firstPoint.when<550;
    firstPoint=null;
    if(Math.abs(dx)>38&&Math.abs(dx)>1.3*Math.abs(dy)){
      ignoreTap=true;
      const index=(selectedClip+(dx<0?1:-1)+clips.length)%clips.length;
      scrub((index+.5)*cut);
      window.lySound('sweep');
    }
  });
  product.addEventListener('touchend',e=>{
    if(!monitorTap||e.touches.length)return;
    monitorTap=false;
    if(e.cancelable)e.preventDefault();
    product.click();
  },{passive:false});
  product.addEventListener('click',e=>{
    if(ignoreTap&&e.detail){ignoreTap=false;e.preventDefault();e.stopImmediatePropagation()}
  },true);

  // The monitor moves independently of the controls so the scrubber stays under the pointer.
  const monitor=$('.studio-monitor'), fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px)');
  let x=0, y=0, pending=0;
  function orient() {
    pending=0;
    monitor.style.setProperty('--pan',(-x*7.5).toFixed(2)+'deg');
    monitor.style.setProperty('--rise',(y*5.8).toFixed(2)+'deg');
  }
  function restore(){x=y=0;orient();}
  stage.addEventListener('pointermove',e=>{
    if(!fine.matches||motion.matches||e.buttons||e.pointerType!=='mouse')return;
    const r=stage.getBoundingClientRect();
    x=(e.clientX-r.left)/r.width-.5;
    y=(e.clientY-r.top)/r.height-.5;
    if(!pending)pending=requestAnimationFrame(orient);
  },{passive:true});
  stage.addEventListener('pointerleave',restore);
  motion.addEventListener('change',restore);

  const switches=$$('[data-flow]'), panels=$$('.flow-panel');
  switches.forEach((button,i)=>{
    button.addEventListener('click',()=>{
      if(button.getAttribute('aria-pressed')==='true')return;
      choose('[data-flow]',button);
      panels.forEach(panel=>panel.hidden=panel.id!==button.getAttribute('aria-controls'));
      const visual=$('.flow-panel:not([hidden]) .flow-visual');
      if(!motion.matches)visual.animate([{opacity:.65,transform:'translateX(9px)'},{opacity:1,transform:'none'}],{duration:195,easing:'ease-out'});
    });
    button.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?switches.length-1:(i+switches.length+(e.key==='ArrowRight'?1:-1))%switches.length;
      switches[j].focus({preventScroll:true});
      switches[j].click();
    });
  });

  // A horizontal swipe advances the walkthrough, a tap still opens the full screen.
  const zoom=$('#zoom');
  let swipe=null, swiped=false, touchTap=false;
  zoom.addEventListener('pointerdown', e=>{
    swiped=touchTap=false;
    if(!e.isPrimary||e.button!==0){swipe=null;return;}
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY,when:e.timeStamp};
    if(e.pointerType==='mouse')zoom.setPointerCapture(e.pointerId);
  });
  zoom.addEventListener('pointerup',e=>{
    if(swipe?.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x, dy=e.clientY-swipe.y;
    touchTap=e.pointerType==='touch'&&Math.hypot(dx,dy)<10&&e.timeStamp-swipe.when<550;
    swipe=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3){
      swiped=true;
      advanceFeature(dx<0?1:-1);
      window.lySound('sweep');
    }
  });
  // Some touch browsers omit the compatibility click immediately after a swipe.
  // Activate exactly once on a short tap. Let scrolling and pinch gestures pass.
  zoom.addEventListener('touchend',e=>{
    if(!touchTap||e.touches.length)return;
    touchTap=false;
    if(e.cancelable)e.preventDefault();
    zoom.click();
  },{passive:false});
  zoom.addEventListener('pointercancel',()=>{swipe=null;touchTap=false});
  zoom.addEventListener('click',e=>{
    if(swiped&&e.detail){e.stopImmediatePropagation();e.preventDefault();swiped=false;}
  },true);
})();
