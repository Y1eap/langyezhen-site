(()=>{
  'use strict';
  const get=id=>document.getElementById(id);
  const {create,choices}=window.LYIntro;
  const controls=get('list'),host=get('ident'),seek=get('seek'),movie=get('media');
  const thumbs=['assets/show-o.jpg', 'assets/show-a.jpg', 'assets/show-b.jpg', 'assets/show-c.jpg', 'assets/show-d.jpg', 'assets/show-e.jpg', 'assets/show-f.jpg', 'assets/show-g.jpg', 'assets/show-h.jpg', 'assets/show-i.jpg', 'assets/show-j.jpg', 'assets/show-k.jpg', 'assets/show-l.jpg', 'assets/show-m.jpg', 'assets/show-n.jpg'];
  const buttons=choices.map((it,i)=>{
    const b=document.createElement('button');
    b.className='take';
    b.innerHTML='<img alt="" src="'+thumbs[i]+'"><span><b><i>'+it.id.toUpperCase()+'</i>'+it.title+'</b><small>'+it.en+' · '+(it.ms/1000).toFixed(2)+'s</small></span>';
    b.setAttribute('aria-label','播放 '+it.id.toUpperCase()+' '+it.title);
    b.onclick=()=>select(i,true);
    controls.append(b);return b;
  });
  const groups={first:choices.slice(1,7),new:[choices[0],...choices.slice(7)]};
  const toggles=[...document.querySelectorAll('[data-group]')];
  let group='new';
  function changeSet(key){
    group=key;
    toggles.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.group===group)));
    buttons.forEach((b,i)=>{b.hidden=!groups[group].includes(choices[i])});
  }
  for(const toggle of toggles)toggle.onclick=()=>{
    if(toggle.dataset.group===group)return;
    changeSet(toggle.dataset.group);
    still=true;
    select(choices.indexOf(groups[group][0]));
  };
  function sibling(step){
    const items=groups[group];
    const i=items.indexOf(choices[current]);
    return choices.indexOf(items[(i+step+items.length)%items.length]);
  }
  let current=0,ident,playing=false,reel=false,frame=0,timer=0,t=0,speed=1,base=0;
  function draw(p){
    t=p;if(playing&&ident.paint)ident.paint(t);else ident.seek(t);
    get('elapsed').textContent=(p*ident.choice.ms/1000).toFixed(2);
    seek.value=Math.round(p*1000);
    seek.style.setProperty('--progress',(p*100)+'%');
    seek.setAttribute('aria-valuetext',get('elapsed').textContent+' 秒');
  }
  function renderState(){
    get('play').setAttribute('aria-label',playing?'暂停':t===1?'重播':'播放');
    get('screening').setAttribute('aria-label',playing?'暂停开场':'播放开场');
    get('action').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4 20 12 6 20Z');
    get('all').setAttribute('aria-pressed',String(reel));
    get('all').querySelector('span').textContent=reel?'停止连播':'连播本组';
  }
  function pause(cancel=true){
    clearTimeout(timer);cancelAnimationFrame(frame);
    ident?.pause?.();
    if(cancel)reel=false;
    playing=false;
    renderState();
  }
  function run(now){
    if(!playing)return;
    draw(ident.progress?ident.progress():Math.min(1,Math.max(0,(now-base)*speed/ident.choice.ms)));
    if(t<1)frame=requestAnimationFrame(run);
    else if(reel&&sibling(1)>current){
      pause(false);
      timer=setTimeout(()=>select(sibling(1),true,true),830);
    }else pause();
  }
  function play(){
    clearTimeout(timer);cancelAnimationFrame(frame);
    if(t===1)draw(0);
    playing=true;ident.play?.(speed);base=performance.now()-t*ident.choice.ms/speed;
    renderState();frame=requestAnimationFrame(run);
  }
  function select(n,playNow=false,all=false){
    pause();reel=all;
    current=(n+choices.length)%choices.length;
    const choice=choices[current];
    changeSet(groups.new.includes(choice)?'new':'first');
    ident?.destroy();ident=create(host,choice.id);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
    get('position').textContent=String(groups[group].indexOf(choice)+1).padStart(2,'0')+' / '+String(groups[group].length).padStart(2,'0');
    get('title').textContent=choice.title;
    get('badge').textContent=choice.id.toUpperCase();
    get('description').textContent=choice.desc;
    get('duration').textContent=(choice.ms/1000).toFixed(2);
    get('launch').href='index.html?intro='+choice.id;
    get('refs').querySelectorAll('a').forEach(el=>el.remove());
    for(const [text,uri] of choice.refs){
      const a=document.createElement('a');
      a.textContent=text;a.href=uri;a.rel='noopener noreferrer';a.target='_blank';get('refs').append(a);
    }
    if(location.protocol!=='file:'){
      const u=new URL(location.href);u.searchParams.set('intro',choice.id);history.replaceState(null,'',u);
    }
    draw(playNow?0:choice.cover);renderState();
    if(playNow)play();
  }
  let still=true;
  const toggle=()=>{if(playing){pause();return}if(still)draw(0);still=false;play()};
  get('play').onclick=get('screening').onclick=toggle;
  get('all').onclick=()=>{still=false;if(reel)return pause();select(choices.indexOf(groups[group][0]),true,true)};
  controls.addEventListener('click',()=>{still=false});
  seek.addEventListener('input',()=>{still=false;pause();draw(Number(seek.value)/1000)});
  get('speed').onclick=()=>{
    speed=speed===1?.5:1;
    get('speed').textContent=speed+'×';
    get('speed').setAttribute('aria-label',speed===1?'切换到半速播放':'切换到原速播放');
    if(playing){base=performance.now()-t*ident.choice.ms/speed;ident.play?.(speed)}
  };
  function updateSize(){
    ident?.resize();
    get('large').setAttribute('aria-label',document.fullscreenElement||movie.classList.contains('max')?'退出全屏':'全屏观看');
  }
  get('large').onclick=async()=>{
    if(document.fullscreenElement)return document.exitFullscreen();
    if(movie.classList.contains('max')){movie.classList.remove('max');return updateSize()}
    try{await movie.requestFullscreen()}catch{movie.classList.add('max');updateSize()}
  };
  document.addEventListener('fullscreenchange',updateSize);
  addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key==='Escape'&&movie.classList.contains('max')){movie.classList.remove('max');updateSize()}
    if(e.target===seek&&e.key.startsWith('Arrow'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();still=false;select(sibling(e.key==='ArrowLeft'?-1:1),true);
      if(controls.contains(e.target))buttons[current].focus({preventScroll:true});
    }else if(e.code==='Space'&&!e.repeat&&!e.target.closest('a,#all,#speed,#large,[data-group]')){
      e.preventDefault();toggle();
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  const start=new URLSearchParams(location.search).get('intro');
  select(Math.max(0,choices.findIndex(o=>o.id===start)));
  new ResizeObserver(updateSize).observe(host);
})();
