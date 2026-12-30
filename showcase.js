/* The release preview uses local, silent examples. No prompt or file leaves this page. */
(() => {
  'use strict';
  const cases=[
    { name:'双塔与海岸', prompt:'按我添加的视频复刻 AE 彩铅黄线效果。', beats:[
      ['城市线稿','建筑轮廓先入画，天空和远景只留铅笔线。'],
      ['黄线入画','从天际线向下落笔，颜色沿着黄色笔触铺开。'],
      ['转入海岸','让视线跟着黄线转弯，再从城市切向海岸。']
    ]},
    { name:'三角洲击杀秀', prompt:'把我的三角洲行动录屏剪成击杀秀，保留交火、击败提示和切刀原声。', beats:[
      ['命中确认','保留命中之前的瞄准，击败提示出现的瞬间就是第一个切点。'],
      ['动作衔接','转动镜头时切到持刀画面，让两次运动沿着同一方向继续。'],
      ['刀光收尾','刀光的弧线最清楚时稍作停留，让观众看清操作结果。']
    ]},
    { name:'双灵破镜', prompt:'把我添加的视频智能拆解为可编辑的 AEP 工程，跟随源片尺寸和帧率。', beats:[
      ['分离图层','从背景到前景，把镜面、光轨、碎片和双灵分成四层。'],
      ['镜面破裂','光轨先抵达冲击点，再让碎片从裂纹中心向外散开。'],
      ['主体合成','把双灵放在前景，调整碎片的遮挡关系，最后统一辉光。']
    ]}
  ];
  const root=$('.launchpad'), cards=$$('[data-case]'), loopToggle=$('#loops-toggle');
  const modal=$('#screening'), viewer=$('#viewer'), demo=$('video',viewer);
  const control=$('#watch-loop'), comparison=$('#compare-mode'), wipe=$('#wipe'), beats=$$('[data-beat]');
  const titles=$('#example-command');
  const timeline=$('.clip-seek'),scrub=$('#clip-position'),clock=$('#clip-time'),total=$('#clip-duration');
  const stamp=n=>n.toFixed(2).padStart(5,'0');
  let filmMode=false,raf=0;
  const automatic=()=>!motion.matches&&!navigator.connection?.saveData;
  let auto=automatic(), inView=false, active=0, beat=2, compare=true, watching=false;
  let promptAnimation,frameAnimation,failedPlay=false;
  const frame=i=>'assets/release/m'+active+i+'.webp';
  const anim=(el,frames,duration=360)=>!motion.matches ? el.animate(frames,{duration,easing:'cubic-bezier(.18,.76,.17,1)'}) : null;
  function prepareLoops(){
    const compact=matchMedia('(max-width:760px), (pointer:coarse)');
    const gallery=$('.loop-gallery');
    let pending=0, current=0;
    function retire(card) {
      const clip=$('video',card);
      if(!clip)return;
      clip.pause();
      // pause() alone can continue downloading in a hidden tab.
      clip.removeAttribute('src');clip.load();clip.remove();
      card.classList.remove('playing');
    }
    function updateClips(){
      const visible=inView&&!pending&&!document.hidden&&!$('dialog[open]')&&!root.hasAttribute('data-desk-view');
      loopToggle.setAttribute('aria-pressed',String(auto));
      const label=auto?'暂停示例动图':'播放示例动图';
      loopToggle.title=label;
      loopToggle.setAttribute('aria-label',label);
      const single=compact.matches;
      cards.forEach((card,i)=>{
        let clip=$('video',card);
        if(!visible||!auto||(single&&current!==i)){
          if(single||!auto)retire(card);
          else clip?.pause();
          return;
        }
        if(!clip){
          clip=document.createElement('video');
          clip.muted=clip.defaultMuted=clip.playsInline=true;
          clip.setAttribute('aria-hidden','true');
          clip.addEventListener('playing',()=>{if(clip.isConnected)card.classList.add('playing')});
          clip.addEventListener('error',()=>card.classList.remove('playing'));
          clip.addEventListener('ended',()=>{
            if(!compact.matches||!clip.isConnected||!auto)return;
            current=(i+1)%cards.length;updateClips();
          });
          clip.src=card.dataset.src;
          card.append(clip);
        }
        clip.loop=!single;
        if(clip.paused)clip.play().catch(error=>{
          if(error.name==='NotAllowedError'&&auto&&clip.isConnected){auto=false;updateClips()}
        });
      });
    }
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entry])=>{
        const entered=entry.isIntersecting&&entry.intersectionRatio>=.04;
        if(entered===inView)return;
        inView=entered;
        clearTimeout(pending);pending=0;
        if(inView&&auto&&!$('video',gallery)){
          pending=setTimeout(()=>{
            pending=0;
            const box=gallery.getBoundingClientRect();
            if(box.top>=innerHeight||box.bottom<=0)return;
            updateClips();
          },compact.matches?360:185);
        }
        updateClips();
      },{threshold:[0,.04]}).observe(gallery);
    }else{inView=true;updateClips()}
    const dialogTracker=new MutationObserver(updateClips);
    dialogTracker.observe(root,{attributes:true,attributeFilter:['data-desk-view']});
    for(const d of $$('dialog'))dialogTracker.observe(d,{attributes:true,attributeFilter:['open']});
    compact.addEventListener('change',updateClips);
    motion.addEventListener('change',()=>{auto=automatic();updateClips()});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&watching)stopDemo();
      updateClips();
    });
    loopToggle.onclick=()=>{clearTimeout(pending);pending=0;auto=!auto;updateClips()};
  }
  const modulo=i=>(i+cases.length)%cases.length;
  function example(i) {
    const different=active!==i;
    active=i;
    if(!root)return;
    cards.forEach((card,j)=>card.toggleAttribute('data-current',i===j));
    titles.textContent=cases[i].prompt;
    if(!different)return;
    promptAnimation?.cancel();
    promptAnimation=anim(titles,[{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],275);
  }
  if(root){
    prepareLoops();
    example(0);
    $('#next-example').onclick=()=>example(modulo(active+1));
    cards.forEach((card,i)=>{
      card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')example(i)});
      card.addEventListener('focus',()=>example(i));
      card.addEventListener('click',()=>openCase(i,card));
    });
    $('#open-example').onclick=e=>openCase(active,e.currentTarget);
  }
  for(const trigger of $$('[data-screening]')){
    trigger.onclick=()=>openCase(Number(trigger.dataset.screening),trigger);
  }
  if(!root)document.addEventListener('visibilitychange',()=>{if(document.hidden&&watching)stopDemo()});
  function setWipe(){
    viewer.style.setProperty('--split',wipe.value+'%');
    wipe.setAttribute('aria-valuetext',cases[active].beats[0][0]+' '+wipe.value+'%，'+cases[active].beats[beat][0]+' '+(100-Number(wipe.value))+'%');
  }
  function paint(){
    const {beats:steps}=cases[active];
    const split=compare&&!filmMode&&beat!==0;
    demo.hidden=timeline.hidden=!filmMode;
    comparison.setAttribute('aria-pressed',String(split));
    control.setAttribute('aria-pressed',String(watching));
    $('span',control).textContent=watching?'暂停片段':filmMode?'继续播放':'播放片段';
    viewer.classList.toggle('split',split);
    viewer.classList.toggle('playing',filmMode);
    wipe.disabled=!split;
    $('.before-frame',viewer).src=frame(0);
    $('.now-frame',viewer).src=frame(beat);
    $('.before-frame',viewer).alt=$('.left-tag',viewer).textContent=steps[0][0];
    $('.now-frame',viewer).alt=$('.right-tag',viewer).textContent=steps[beat][0];
    beats.forEach((el,i)=>el.setAttribute('aria-pressed',String(beat===i&&!filmMode)));
    $('#beat-note').textContent=failedPlay?'当前环境无法播放视频，可选择分镜查看。':filmMode?'拖动进度条定格任意一帧，或选择分镜查看剪辑思路。':(split?'拖动分界线，比较前后两帧。':'')+steps[beat][1];
    setWipe();
  }
  function displayTime(){
    if(!Number.isFinite(demo.duration)||!demo.duration)return;
    scrub.value=demo.currentTime;
    clock.textContent=stamp(demo.currentTime);
    scrub.style.setProperty('--played',demo.currentTime/demo.duration*100+'%');
  }
  function follow(){
    if(!watching)return;
    displayTime();
    raf=requestAnimationFrame(follow);
  }
  demo.onloadedmetadata=()=>{
    if(!Number.isFinite(demo.duration))return;
    scrub.max=demo.duration;
    total.textContent=stamp(demo.duration);
    displayTime();
  };
  scrub.addEventListener('input',()=>{
    if(!Number.isFinite(demo.duration))return;
    if(watching)stopDemo(true);
    demo.currentTime=Number(scrub.value);displayTime();
  });
  demo.addEventListener('click',()=>control.click());
  function stopDemo(hold=false){
    cancelAnimationFrame(raf);
    demo.pause();
    watching=false;
    filmMode=hold;
    paint();
  }
  function loadCase(i){
    example(i);
    cancelAnimationFrame(raf);
    watching=filmMode=false;
    clock.textContent='00.00';total.textContent='';
    scrub.value=0;scrub.style.removeProperty('--played');
    failedPlay=false;
    beat=2;compare=true;
    wipe.value=44;
    demo.pause();demo.removeAttribute('src');demo.load();
    $('#screening-name').textContent=cases[i].name;
    beats.forEach((el,k)=>{
      $('img',el).src=frame(k);
      $('span',el).textContent=cases[i].beats[k][0];
    });
    paint();
  }
  function openCase(i,origin){
    loadCase(i);
    const from=origin.getBoundingClientRect();
    modal.showModal();
    if(!motion.matches){
      const to=viewer.getBoundingClientRect();
      const x=from.left+from.width/2-to.left-to.width/2, y=from.top+from.height/2-to.top-to.height/2;
      anim(viewer,[{transform:'translate('+x+'px,'+y+'px) scale(.54)',opacity:.35},{transform:'none',opacity:1}],470);
    }
    $('#cinema-close').focus({preventScroll:true});
  }
  function advance(inc){
    loadCase(modulo(active+inc));
    frameAnimation?.cancel();
    frameAnimation=anim(viewer,[{opacity:.4,transform:'translateX('+inc*52+'px) scale(.96)'},{opacity:1,transform:'none'}]);
  }
  wipe.addEventListener('input',setWipe);
  wipe.addEventListener('change',()=>lySound('sweep'));
  comparison.onclick=()=>{
    failedPlay=false;
    compare=filmMode||!compare||beat===0;
    if(beat===0)beat=2;
    if(compare)wipe.value=44;
    stopDemo();
  };
  control.onclick=()=>{
    if(watching){stopDemo(true);return}
    if(!demo.getAttribute('src'))demo.src=['assets/release/coast.mp4','assets/release/delta.mp4','assets/release/spirits.mp4'][active];
    demo.muted=true;
    failedPlay=false;
    const src=demo.src;
    if(!filmMode&&demo.readyState)demo.currentTime=0;
    watching=filmMode=true;paint();follow();
    demo.play().catch(err=>{
      if(!watching||src!==demo.src||err.name==='AbortError')return;
      failedPlay=true;stopDemo();
    });
  };
  beats.forEach((el,i)=>el.onclick=()=>{
    const direction=i-beat;
    beat=i;failedPlay=false;
    if(!i)compare=false;
    stopDemo();
    frameAnimation?.cancel();
    frameAnimation=anim($('.now-frame',viewer),[{opacity:.6,transform:'translateX('+direction*9+'px)'},{opacity:1,transform:'none'}],260);
  });
  $('#case-prev').onclick=()=>advance(-1);
  $('#case-next').onclick=()=>advance(1);
  $('#cinema-close').onclick=()=>modal.close();
  modal.addEventListener('close',()=>{cancelAnimationFrame(raf);watching=filmMode=false;demo.pause();demo.removeAttribute('src');demo.load()});
  modal.addEventListener('keydown',e=>{
    if(e.target===wipe||e.target===scrub||!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);
  });
  if(!root)return;
  const notes={
    edit:['在平台精剪，或一键导出 AE、剪映、达芬奇工程。','剪辑台'],
    create:['一键制作击杀秀，指定哪一秒慢放、哪一秒切镜。','创作台'],
    canvas:['在视频画布里生成图片和视频，预演镜头的构图与运动。','视频画布'],
    write:['分析样稿，学习你的表达方式，一键生成文案。','文案库'],
    wechat:['通过微信直连，从手机向电脑上的朗夜帧发送创作指令。','微信直连'],
    find:['查找游戏素材和视频参考，把常用镜头放进共享素材架。','素材库']
  };
  const spaces=$$('[data-space]'),detail=$('.pad-detail'),link=$('#desk-link');
  const shot=$('.space-shot'),pane=$('#space-preview'),bounds=$('.screen-bounds'),photo=$('img',bounds);
  const back=$('#desk-return'),magnify=$('#desk-magnify'),version=$('.release-number'),initialVersion=version.textContent;
  const pictures={edit:'assets/release/desks/agent.jpg',create:'assets/release/desks/creator.jpg',canvas:'assets/release/desks/canvas.jpg',
    write:'assets/release/desks/writer.jpg',wechat:'assets/release/home.jpg',find:'assets/release/desks/library.jpg'};
  let previewAnimation,zoomed=false;
  const aim=(x,y)=>{
    bounds.style.setProperty('--aim-x',Math.max(0,Math.min(100,x))+'%');
    bounds.style.setProperty('--aim-y',Math.max(0,Math.min(100,y))+'%');
  };
  function zoom(on){
    zoomed=on;pane.classList.toggle('expanded',on);
    magnify.setAttribute('aria-pressed',String(on));
    $('span',magnify).textContent=on?'还原':'放大';
  }
  function setVisible(show){
    $('.loop-gallery').inert=$('.agent-surface').inert=show;
    loopToggle.hidden=show;
    shot.hidden=!show;
    zoom(false);
  }
  function closePreview(){
    if(shot.hidden)return;
    const key=root.dataset.deskView;
    delete root.dataset.deskView;
    version.textContent=initialVersion;
    setVisible(false);
    const old=spaces.find(el=>el.dataset.space===key);
    old?.focus({preventScroll:true});
    anim($('.loop-gallery'),[{transform:'translateY(-12px)',opacity:.3},{transform:'none',opacity:1}]);
  }
  function preview(key,dir,latest){
    root.dataset.deskView=key;
    setVisible(true);
    version.textContent=initialVersion;
    $('#space-name').textContent=notes[key][1]+(latest?'入口':'');
    aim(key==='wechat'?91:50,latest?93:50);
    bounds.style.setProperty('--ratio',latest?'1.6':'1.667');
    photo.alt=notes[key][1]+(latest?'在新版首页的位置':'的实机画面');
    photo.src=pictures[key];
    previewAnimation?.cancel();
    previewAnimation=anim(pane,[{opacity:.25,transform:'translate3d('+dir*12+'%,0,0) scale(.88)'},
      {opacity:1,transform:'none'}],440);
  }
  photo.onload=()=>bounds.style.setProperty('--ratio',photo.naturalWidth/photo.naturalHeight);
  back.onclick=closePreview;
  magnify.onclick=()=>zoom(!zoomed);
  pane.addEventListener('pointermove',e=>{
    if(!zoomed||e.pointerType!=='mouse')return;
    const rect=pane.getBoundingClientRect();
    aim((e.clientX-rect.x)*100/rect.width,(e.clientY-rect.y)*100/rect.height);
  },{passive:true});
  pane.addEventListener('click',e=>{
    if(!zoomed){
      const r=bounds.getBoundingClientRect();
      aim(100*(e.clientX-r.x)/r.width,100*(e.clientY-r.y)/r.height);
    }
    zoom(!zoomed);
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!shot.hidden){
      if(zoomed)zoom(false);
      else closePreview();
    }
  });
  let panelAnimation;
  spaces.forEach((el,i)=>{
    el.onclick=()=>{
      const k=el.dataset.space;
      const prev=spaces.findIndex(b=>b.getAttribute('aria-pressed')==='true');
      if(root.dataset.deskView===k){closePreview();return}
      choose('[data-space]',el);lySound('sweep');
      $('#desk-intro').textContent=notes[k][0];
      const latest=k==='wechat';
      preview(k,Math.sign(i-prev)||1,latest);
      link.href='tools.html?desk='+(latest?'latest':k)+'#features';
      $('span',link).textContent=latest?'查看新版入口':'查看'+notes[k][1];
      panelAnimation?.cancel();
      panelAnimation=anim(detail,[{opacity:.18,transform:'translateX('+Math.sign(i-prev)*28+'px)'},{opacity:1,transform:'none'}],310);
    };
    el.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const next=spaces[(i+(e.key==='ArrowLeft'?-1:1)+spaces.length)%spaces.length];
      next.focus({preventScroll:true});next.click();
    };
  });
})();
