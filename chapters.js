/* A lesson is shared between the list, filmstrip, preview, and player deep links. */
(()=>{
  'use strict';
  const list=$('.chapters'),units=$$('[data-unit]');
  const stage=$('.unit-art'),image=$('.unit-art img'),strip=$('.lesson-strip'),seek=$('#lesson-seek');
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:761px)');
  const count=units.length,wrap=n=>(n+count)%count;
  let selected=-1,hover=0,pinned=false,gesture,suppressClick=false,scrubbing=false;
  const ease='cubic-bezier(.18,.79,.18,1)';
  const warmStrip=()=>{
    for(const img of $$('#course img[data-src]')){img.src=img.dataset.src;delete img.dataset.src}
  };
  if('IntersectionObserver' in window){
    const near=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){warmStrip();near.disconnect()}
    },{rootMargin:'380px 0px'});
    near.observe($('#course'));
  }else warmStrip();
  function swap(src,way,fast){
    for(const ghost of $$('.outgoing',stage))ghost.remove();
    const previous=image.cloneNode();
    previous.className='outgoing';
    for(const animation of image.getAnimations())animation.cancel();
    image.src=src;
    if(!way||motion.matches)return;
    stage.insertBefore(previous,image);
    const timing={duration:fast?265:540,easing:ease,fill:'both'};
    const outgoing=previous.animate([
      {transform:'none',filter:'brightness(1)'},
      {transform:'translate3d('+(-way*25)+'%,0,0) scale(.93)',filter:'brightness(.55)'}
    ],timing);
    outgoing.onfinish=()=>previous.remove();
    const entering=image.animate([
      {clipPath:way>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'scale(1.18) translateX('+(way*12)+'%)'},
      {clipPath:'inset(0)',transform:'none'}
    ],timing);
    entering.onfinish=()=>entering.cancel();
    if(!fast){
      for(const el of [$('.unit-name'),$('#unit-note')]){
        for(const a of el.getAnimations())a.cancel();
        el.animate([{opacity:.18,transform:'translate3d(0,'+way*14+'px,0)'},{opacity:1,transform:'none'}],{duration:380,easing:ease});
      }
    }
  }
  function set(index,source='action',direction){
    if(index<0||index>=count||index===selected)return;
    const way=selected<0||source==='jump'?0:direction||Math.sign(index-selected);
    const changed=selected>=0;
    selected=index;
    const button=units[index],data=button.dataset,name=$('span',button).textContent;
    const n=String(index+1).padStart(2,'0');
    choose('[data-unit]',button);
    units.forEach((el,i)=>{
      const li=el.closest('li');
      li.classList.toggle('selected',i===index);
      $('.lesson-more',li).inert=i!==index;
    });
    $$('.lesson-frames img').forEach((el,i)=>el.classList.toggle('in-cut',i===index));
    strip.style.setProperty('--unit',index);
    seek.value=index+1;
    seek.setAttribute('aria-valuetext','第 '+(index+1)+' 课，'+name);
    $('#unit-index').textContent=n;
    $('.unit-name strong').textContent=name;
    $('#unit-note').textContent=data.note;
    $('#try-unit span').textContent='播放示例 · '+data.title;
    swap(data.art,way,source==='drag');
    if(changed&&source==='action')lySound('sweep');
    if(changed&&source==='drag')lySound('hover');
  }
  function play(i){
    set(i);
    showFilm(units[i].dataset.example);
  }
  function cancelHover(){clearTimeout(hover);hover=0}
  list.addEventListener('pointerleave',()=>{pinned=false;cancelHover()});
  units.forEach((button,i)=>{
    button.addEventListener('pointermove',ev=>{
      if(!fine.matches||ev.pointerType!=='mouse'||motion.matches||pinned||hover||i===selected)return;
      hover=setTimeout(()=>{
        hover=0;
        if(!pinned&&button.matches(':hover')&&!$('dialog[open]'))set(i,'peek');
      },95);
    });
    button.addEventListener('pointerleave',cancelHover);
    button.addEventListener('click',ev=>{
      cancelHover();pinned=ev.detail>0&&fine.matches;
      if(i!==selected)set(i);
      else if(!motion.matches){
        const play=$('.lesson-play',button.closest('li'));
        play.animate([{transform:'scale(.91)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:310});
      }
    });
    button.addEventListener('keydown',ev=>{
      if(!['ArrowUp','ArrowDown','Home','End'].includes(ev.key))return;
      ev.preventDefault();cancelHover();pinned=true;
      const d=ev.key==='ArrowUp'?-1:1;
      const n=ev.key==='Home'?0:ev.key==='End'?count-1:wrap(i+d);
      set(n,'action',d);units[n].focus();
    });
    $('[data-play-unit]',button.closest('li')).onclick=()=>play(i);
  });
  function step(by){set(wrap(selected+by),'action',by)}
  $('#prev-unit').onclick=()=>step(-1);
  $('#next-unit').onclick=()=>step(1);
  seek.addEventListener('input',()=>set(+seek.value-1,scrubbing?'drag':'action'));
  seek.addEventListener('pointerdown',()=>{scrubbing=true;strip.classList.add('seeking')});
  function endStrip(){scrubbing=false;strip.classList.remove('seeking')}
  for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])seek.addEventListener(type,endStrip);
  const go=$('#try-unit');
  go.addEventListener('click',e=>{
    if(suppressClick&&e.detail){suppressClick=false;return}
    play(selected);
  });
  go.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary)return;
    gesture={id:e.pointerId,index:selected,x:e.clientX,y:e.clientY};
    suppressClick=false;go.setPointerCapture(e.pointerId);
  });
  go.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const delta=gesture.x-e.clientX;
    if(!suppressClick&&Math.abs(e.clientY-gesture.y)>Math.abs(delta)+6){gesture=null;return}
    if(Math.abs(delta)>9){
      suppressClick=true;
      stage.classList.add('swiping');
      const steps=Math.round(delta/Math.max(55,go.clientWidth*.22));
      set(wrap(gesture.index+steps),'drag',Math.sign(delta));
    }
  });
  for(const type of ['pointerup','lostpointercapture','pointercancel'])go.addEventListener(type,()=>{gesture=null;stage.classList.remove('swiping')});
  go.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  });
  function jump(hash){
    const n=Number(hash.match(/^#lesson-(\d+)$/)?.[1])-1;
    if(!Number.isInteger(n)||n<0||n>=count)return;
    cancelHover();
    set(n,'jump');
  }
  addEventListener('hashchange',()=>jump(location.hash));
  $('#point-lesson').addEventListener('click',e=>jump(e.currentTarget.hash));
  set(0,'jump');jump(location.hash);
})();

/* Three visible slots from the original carousel, with a fourth slot behind the arc. */
(()=>{
  'use strict';
  const deck=$('.mentor-deck'),teachers=$$('[data-mentor]'),ask=$('#mentor-inquiry');
  const index=$('.mentor-position'),total=teachers.length;
  $('span',index).textContent=String(total).padStart(2,'0');
  index.style.setProperty('--mentor-count',total);
  let focus=teachers.findIndex(el=>el.getAttribute('aria-pressed')==='true'),drag,swiped=false;
  function mentor(n,quiet=false){
    focus=(n+teachers.length)%teachers.length;
    const active=teachers[focus],name=active.dataset.mentor;
    teachers.forEach((button,i)=>{
      const slot=(i-focus+total+1)%total-1;
      button.dataset.slot=String(slot);
      button.inert=slot===2;
      button.tabIndex=slot===2?-1:0;
      button.setAttribute('aria-label',button.dataset.mentor+(slot===0?'，咨询教学安排':'，转到中间'));
    });
    choose('[data-mentor]',active);
    ask.dataset.teacher=name;
    $('span',ask).textContent='咨询'+name+'的教学安排';
    $('b',index).textContent=String(focus+1).padStart(2,'0');
    index.setAttribute('aria-label',name+'，第 '+(focus+1)+' 位，共 '+total+' 位导师');
    index.style.setProperty('--position',focus);
    if(!quiet){
      lySound('sweep');
      if(!motion.matches)ask.animate([{transform:'translateY(8px)',opacity:.35},{transform:'none',opacity:1}],{duration:290,easing:'ease-out'});
    }
  }
  teachers.forEach((b,i)=>{
    b.addEventListener('click',e=>{
      if(swiped&&e.detail){swiped=false;return}
      if(i===focus)ask.click();
      else mentor(i);
    });
    b.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      mentor(focus+(e.key==='ArrowLeft'?-1:1));
      teachers[focus].focus({preventScroll:true});
    });
  });
  deck.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary)return;
    swiped=false;
    const el=e.target.closest('[data-mentor]')||deck;
    drag={start:e.clientX,y:e.clientY,id:e.pointerId};
    el.setPointerCapture(e.pointerId);
  });
  // A horizontal flick belongs to this carousel. Letting it start browser
  // momentum here can consume the next tap on the consultation link.
  deck.addEventListener('touchmove',e=>{
    if(!drag||!e.cancelable||e.touches.length!==1)return;
    const finger=e.touches[0];
    const dx=Math.abs(finger.clientX-drag.start);
    if(dx>9&&dx>Math.abs(finger.clientY-drag.y))e.preventDefault();
  },{passive:false});
  deck.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.start;
    if(!swiped&&Math.abs(e.clientY-drag.y)>Math.abs(dx)+5){drag=null;return}
    if(Math.abs(dx)>9)swiped=true;
    if(swiped&&!motion.matches){
      deck.classList.add('dragging');
      deck.style.setProperty('--pan',Math.max(-65,Math.min(dx*.53,65))+'px');
    }
  });
  const clear=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(e.type==='pointerup'&&Math.abs(e.clientX-drag.start)>30){
      swiped=true;mentor(focus+(e.clientX>drag.start?-1:1));
    }
    drag=null;
    deck.classList.remove('dragging');
    deck.style.removeProperty('--pan');
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(type,clear);
  $('#prev-mentor').onclick=()=>mentor(focus-1);
  $('#next-mentor').onclick=()=>mentor(focus+1);
  mentor(Math.max(0,focus),true);
})();

/* One sliding highlight per segmented control. Keep native button focus and details semantics. */
(()=>{
  'use strict';
  const ease='cubic-bezier(.17,.77,.17,1)';
  function segmented(group,selector,activate){
    const buttons=$$(selector,group);
    function align(){
      const picked=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
      group.style.setProperty('--choice-x',picked.offsetLeft+'px');
      group.style.setProperty('--choice-width',picked.offsetWidth+'px');
    }
    buttons.forEach((button,i)=>{
      button.addEventListener('click',()=>{
        if(button.getAttribute('aria-pressed')==='true')return;
        choose(selector,button);align();activate(button);lySound('sweep');
      });
      button.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        const n=buttons.length;
        const next=buttons[e.key==='Home'?0:e.key==='End'?n-1:(i+n+(e.key==='ArrowRight'?1:-1))%n];
        next.focus({preventScroll:true});next.click();
      });
    });
    align();const sizing=new ResizeObserver(align);
    for(const b of buttons)sizing.observe(b);
  }
  function enter(el,index,from=16){
    if(motion.matches)return;
    for(const a of el.getAnimations())if(a.id==='enter')a.cancel();
    el.animate([{opacity:.06,transform:'translate3d(0,'+from+'px,0)'},{opacity:1,transform:'none'}],
      {duration:465,delay:index*62,easing:ease,fill:'backwards',id:'enter'});
  }
  segmented($('#plans .option-strip'),'[data-rate]',button=>{
    const up=button.dataset.rate==='upgrade';
    $('#rate-first').hidden=up;
    $('#rate-up').hidden=!up;
    if(up){
      $$('.rate-math>*,.rate-extra').forEach((el,i)=>enter(el,i,22));
    }else $$('.rates article').forEach((el,i)=>enter(el,i));
  });
  const faq=$$('#faq .faq-list details');
  faq.forEach((item,i)=>{
    item.dataset.topic=i===3||i===4?'app':'class';
    const number=document.createElement('small');
    number.textContent=String(i+1).padStart(2,'0');
    number.setAttribute('aria-hidden','true');
    $('summary',item).prepend(number);
    item.addEventListener('toggle',()=>{
      if(!item.open)return;
      for(const peer of faq)if(peer!==item&&peer.open)peer.open=false;
    });
  });
  segmented($('#faq .option-strip'),'[data-faq-type]',button=>{
    const topic=button.dataset.faqType;
    let index=0;
    faq.forEach(item=>{
      const match=topic==='all'||topic===item.dataset.topic;
      item.hidden=!match;
      if(!match)item.open=false;
      else enter(item,index++,10);
    });
  });
  const final=$('.last h2');
  const look=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    if(!motion.matches){
      $$('.last h2 span').forEach((span,i)=>span.animate([
        {opacity:.32,clipPath:'inset(0 0 96% 0)',transform:'translateY(25px)'},
        {opacity:1,clipPath:'inset(-12% -8% -12% -8%)',transform:'none'}
      ],{duration:675,delay:i*140,easing:ease,fill:'backwards'}));
    }
    look.disconnect();
  },{threshold:.26});
  look.observe(final);
})();
