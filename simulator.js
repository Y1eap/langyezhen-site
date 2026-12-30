/* Static, read-only walkthrough. All controls resolve to another local view or a notice.
   No client code, account, file input, model, project API or credential is part of the tour. */
(()=>{
  'use strict';
  const shell=$('#sim-shell'), mount=$('#sim-mount'), modal=$('#sim-modal');
  const box=$('#product'), photo=$('img',box), layer=$('#sim-spots'), toast=$('.sim-toast',shell);
  const menu=$('#sim-export'), back=$('#sim-back'), expand=$('#sim-expand'), lights=$('#sim-lights');
  // Each photograph is a view of the installed UI, captured with a sample project.
  const views={
    project:['工程首页','assets/release/home.jpg','home'],
    allround:['全能 Agent','assets/release/agent.jpg','home'],
    screenings:['试映室','assets/release/screenings.png','home'],
    breakdown:['作品拆解','assets/release/breakdown.png','home'],
    compare:['拉片对照','assets/release/compare.png','home'],
    community:['创作者分享','assets/release/community.png','home'],
    creator:['创作台','assets/release/desks/creator.jpg','create'],
    highlights:['击杀秀','assets/release/desks/highlights.jpg','create'],
    director:['分段定制','assets/release/desks/director.jpg','create'],
    split:['AE 点缀','assets/release/desks/split.jpg','create'],
    covers:['作品封面','assets/release/desks/covers.jpg','create'],
    check:['出片设置','assets/release/desks/check.jpg','create'],
    timeline:['剪辑台','assets/release/desks/timeline.jpg','edit'],
    agent:['全自动 Agent','assets/release/desks/agent.jpg','edit'],
    asset:['素材生成','assets/release/desks/asset.jpg','edit'],
    review:['手动精剪','assets/release/desks/review.jpg','edit'],
    captions:['AI 字幕','assets/release/desks/captions.jpg','edit'],
    'editor-files':['文件','assets/release/desks/editor-files.jpg','edit'],
    exchange:['打包工程','assets/release/desks/exchange.jpg','edit'],
    export:['导出工程','assets/release/desks/timeline.jpg','edit'],
    writer:['文案库','assets/release/desks/writer.jpg','write'],
    topics:['今日选题','assets/release/desks/topics.jpg','write'],
    record:['文案录入','assets/release/desks/record.jpg','write'],
    'voice-ai':['AI 声音克隆','assets/release/desks/voice-ai.jpg','audio'],
    voice:['本地克隆','assets/release/desks/voice.jpg','audio'],
    'voice-script':['文案参考','assets/release/desks/voice-script.jpg','audio'],
    'voice-sound':['配音与转写','assets/release/desks/voice-sound.jpg','audio'],
    library:['素材库','assets/release/desks/library.jpg','library'],
    search:['本地素材','assets/release/desks/search.jpg','library'],
    reference:['视频参考','assets/release/desks/reference.jpg','library'],
    shelf:['共享素材架','assets/release/desks/shelf.jpg','library'],
    canvas:['视频画布','assets/release/desks/canvas.jpg','canvas']
  };
  const workspaces={timeline:'剪辑台',creator:'创作台',writer:'文案库','voice-ai':'配音',library:'素材库',canvas:'视频画布'};
  const symbols={timeline:'SlidersHorizontal',creator:'Clapperboard',writer:'PenLine','voice-ai':'AudioLines',library:'Boxes',canvas:'PanelsTopLeft'};
  const options={
    home:{highlights:'一键击杀秀',allround:'全能 Agent',screenings:'试映室',breakdown:'作品拆解',compare:'拉片对照',community:'创作者分享'},
    create:{creator:'一键出片',highlights:'击杀秀',director:'分段定制',split:'AE 点缀',covers:'作品封面',check:'出片设置'},
    edit:{agent:'Agent',review:'精剪',captions:'AI 字幕','voice-ai':'声音克隆',asset:'素材生成','editor-files':'文件',export:'导出工程'},
    write:{writer:'一键写稿',topics:'今日选题',record:'录入样稿','voice-ai':'声音克隆','voice-script':'文案参考'},
    audio:{'voice-ai':'AI 声音克隆',voice:'本地克隆','voice-script':'文案参考','voice-sound':'配音与转写',writer:'写口播稿'},
    library:{library:'发现素材',search:'本地素材',reference:'视频参考',shelf:'共享素材架'},
    canvas:{asset:'素材生成',library:'素材库',timeline:'剪辑台',creator:'创作台'}
  };
  let current='',stack=[],loadId=0,timer,lastFocus;
  function tell(text){
    clearTimeout(timer);
    toast.textContent=text;
    toast.hidden=false;
    timer=setTimeout(()=>{toast.hidden=true},2250);
  }
  function item(key,name){
    const b=document.createElement('button');
    b.type='button';
    b.dataset.sim=key;
    b.textContent=name;
    return b;
  }
  function controls(holder,entries,selected){
    const oldFocus=document.activeElement;
    const remember=holder.contains(oldFocus)?oldFocus.dataset.sim:null;
    const children=Object.entries(entries).map(([key,label])=>{
      const button=item(key,label);
      if(holder.id==='sim-tabs'&&symbols[key]){
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        const use=document.createElementNS(svg.namespaceURI,'use');
        svg.setAttribute('aria-hidden','true');svg.setAttribute('class','ic');
        use.setAttribute('href','#'+symbols[key]);svg.append(use);button.prepend(svg);
      }
      button.setAttribute('aria-pressed',String(selected(key)));
      return button;
    });
    holder.replaceChildren(...children);
    if(remember) (children.find(b=>b.dataset.sim===remember)||children[0]).focus({preventScroll:true});
  }
  // Coordinates are percentages of the displayed image, including its own application toolbar.
  function spots(key,group){
    const targets=[];
    function at(id,x,y,w,h,label){
      const name=label||views[id]?.[0]||'仅限客户端使用';
      const b=item(id,'');
      b.setAttribute('aria-label',name);
      b.title=name;
      b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
      if(id==='locked')b.dataset.locked='';
      targets.push(b);
    }
    function row(y,h,pairs){
      for(const [id,x,w,label] of pairs)at(id,x,y,w,h,label);
    }
    if(key==='project'){
      row(12,32,[['split',4.9,27.6,'一键复刻 AE 效果'],['highlights',32.5,34.5,'一键制作击杀秀'],['breakdown',67,28,'拆解 AEP 工程']]);
      row(4,6,[['project',4,10],['screenings',14.5,8],['editor-files',22.5,9,'最近打开'],['exchange',57,9],['timeline',66,14,'打开示例工程'],['creator',86,10,'新建示例工程']]);
      at('allround',22,60,56,8.5);
      row(68.5,6,[['allround',23,10.6],['locked',34,7,'添加素材'],['reference',41,7],['screenings',48,6],['allround',69,8,'进入 Agent 示例']]);
      row(75,6.4,[['breakdown',36,9],['compare',45,9],['screenings',54,10]]);
      row(83.5,11,[['timeline',7.2,14.7],['creator',24.2,14.7],['canvas',42.1,15.5],['writer',60.6,14.7],['locked',78.4,16,'微信直连']]);
      at('screenings',44,95,12,5);
    }else if(key==='allround'){
      at('project',73,28,5,8,'关闭 Agent 示例');
      at('highlights',22,33,21.6,42,'查看击杀秀');
      at('locked',46,43,29,19,'添加游戏录像');
      at('locked',65,65,11,8,'一键复刻');
    }else if(group==='home'){
      const y=key==='screenings'?43:3;
      row(y,7,[['project',4,10],['screenings',14,5],['breakdown',19.1,7.4],['community',26.6,8]]);
      if(key==='screenings'){
        row(25,12,[['timeline',8,14],['creator',24,15],['canvas',42,15],['writer',60,15],['locked',78,16,'微信直连']]);
        at('breakdown',5,64,90,36,'查看作品拆解');
      }else if(key==='community')at('screenings',4,20,92,74);
      else{
        at(key==='compare'?'breakdown':'compare',4,19,59,68,'切换拉片对照');
        at(key==='compare'?'breakdown':'compare',80,12,16,8,'开关拉片对照');
        at('breakdown',64,20,31,12);at('highlights',64,32,31,13);at('split',64,45,31,13);
        at('creator',63,58,32,17,'前往创作台');
        at('compare',4,87,59,12);
      }
    }else if(key==='captions'||key==='exchange'){
      at('timeline',37,33,28,34,'关闭预览，返回剪辑台');
    }else {
      const compact=group==='edit'&&['review','editor-files'].includes(key);
      const full=group==='edit'||group==='audio';
      if(key==='canvas'){
        row(4,6,[['timeline',1,7],['creator',8,5],['canvas',13,6],['library',19,5],['writer',24,6],['project',84,7],['locked',91,8,'生成视频']]);
        at('asset',1,29,5,13);at('locked',21,64,58,12,'生成图片或视频');
      }else if(full){
        row(2.8,4.2,[['project',0,6.1],['editor-files',6.2,4],['timeline',10.3,6],['creator',16.4,6],['canvas',22.5,7],['library',29.6,6],['writer',35.7,6.4]]);
        if(group==='edit')row(2.7,4.2,compact?[['shelf',61,5],['project',78,7],['export',85,15]]:[['shelf',56,5],['project',74,6.5],['export',80.5,15],['agent',95.5,4.5]]);
      }else{
        row(2.9,4.1,[['project',0,6.7],['timeline',6.9,5.6],['creator',12.7,5.6],['canvas',18.4,6.6],['library',25.1,5.7],['writer',30.9,6.3],['shelf',82,6],['agent',91,8]]);
      }
      if(group==='create'){
        row(8.5,4.9,[['creator',13.5,6.6],['canvas',20.2,6.7],['highlights',27,6.9],['split',34.1,7.8],['reference',42,6.4],['check',48.7,5.8],['covers',54.6,4.2],['locked',59,5,'我的作品']]);
        if(key==='creator'||key==='director'){
          row(15.6,7,[['creator',7.5,8,'自动模式'],['director',15.6,8,'手动模式']]);
          at('locked',1,25,52,27,'添加素材');at('director',54.7,31,23,12,'为视频定制要求');
          at('locked',59,54.7,19,6.8,'一键出片');at('check',54.7,62,23,18,'更多出片设置');
        }else if(key==='highlights'){
          at('locked',1,25,26,52,'添加游戏录像');
          at('locked',28,24,49,50,'自定义击杀秀参数');at('locked',55,78,22,10,'确认制作');
        }else if(key==='check'){at('creator',1,14,52,26);at('locked',59,35,19,8,'一键出片')}
        else at('locked',1,16,76,76,key==='covers'?'制作封面':'制作 AE 效果');
      }
      if(group==='write'){
        at('writer',1,19,11,6,'写口播稿');at('voice-ai',1,25,11,5,'声音克隆');
        at('record',1,30,11,5);at('writer',1,35,11,6);
        if(key!=='record'){
          row(8.4,4.8,[['writer',20,6.6,'写口播稿'],['topics',26.7,6.2],['record',33,7]]);
          at('locked',14,20,63,34,'生成文案');at('record',14,54,63,33,'添加口吻样稿');
        }else at('locked',14,15,62,61,'录入文案');
      }
      if(group==='audio'){
        at('timeline',8,8,13,5,'返回剪辑台');
        row(18.5,6.5,[['voice-script',10.6,6.5],['voice-ai',17.2,6.4,'声音克隆'],['voice-sound',23.7,7]]);
        if(key==='voice'||key==='voice-ai'){
          row(32.5,6.3,[['voice',11,18.8],['voice-ai',30,19]]);
          at('locked',11,39,38,41,'选择参考声音');at('locked',50,27,39,53,'合成配音');
        }else if(key==='voice-script'){
          at('voice-ai',51,68,10,9,'用此稿克隆配音');at('voice-sound',61,68,13,9,'转为普通配音稿');
        }
      }
      if(group==='library'){
        row(8,5.5,[['library',9.8,4.2],['search',14.1,5.4],['reference',19.6,5.6],['shelf',25.3,5]]);
        at('shelf',55,8,22,7,'打开共享素材架');
        at(key==='shelf'?'search':'shelf',1,23,75,53,'浏览素材架');
      }
      if(group==='edit'&&key!=='export'){
        if(key==='editor-files'){
          at('locked',6.1,7.3,15,17,'新建或保存工程');
          at('exchange',6.1,24.4,15,5.4);at('timeline',23,10,75,79,'返回剪辑台');
        }else{
          at('locked',.7,9,15,53,'导入素材');at('review',17,12,compact?56:40,47,'查看手动精剪');
          const x=compact?77.6:59;
          row(11.5,5,[['asset',x,6.3],['review',x+6.4,6.2],['captions',x+12.7,6.3]]);
          at('asset',x,17,18.5,19,'打开素材生成面板');
          at('voice-ai',x+9,36,9.5,5.5,'音频与文稿');
          if(!compact)at('agent',79,8.5,20.5,87);
          row(64,9.7,[['editor-files',0,10],['captions',compact?71:56,8],['voice-ai',compact?80:64,8,'配音工具']]);
          at('review',2,75,compact?94:74,20,'在时间线精剪');
        }
      }
      if(['library','write','create'].includes(group))at('agent',79,8,20,88);
    }
    layer.replaceChildren(...targets);
  }
  // The photograph and its click targets share one scrollable image plane.
  const portrait=matchMedia('(max-width:620px) and (orientation:portrait)');
  const win=$('.sim-window',shell),steps=[100,140,175,220,275,325];
  let zoomLevel=2;
  function scaleTo(level,keepCenter=true){
    const x=(win.scrollLeft+win.clientWidth/2)/Math.max(1,win.scrollWidth);
    const y=(win.scrollTop+win.clientHeight/2)/Math.max(1,win.scrollHeight);
    zoomLevel=Math.min(steps.length-1,Math.max(0,level));
    const width=steps[zoomLevel]+'%';
    shell.style.setProperty('--photo-width',width);
    shell.toggleAttribute('data-fit',zoomLevel===0);
    $('#sim-ratio').textContent=width;
    $('#sim-fit').setAttribute('aria-label',zoomLevel?'适应窗口，当前 '+width:'放大查看');
    $('#sim-less').disabled=zoomLevel===0;
    $('#sim-more').disabled=zoomLevel===steps.length-1;
    if(keepCenter){
      win.scrollLeft=x*win.scrollWidth-win.clientWidth/2;
      win.scrollTop=y*win.scrollHeight-win.clientHeight/2;
    }else frameView(current);
  }
  $('#sim-less').onclick=()=>scaleTo(zoomLevel-1);
  $('#sim-more').onclick=()=>scaleTo(zoomLevel+1);
  $('#sim-fit').onclick=()=>scaleTo(zoomLevel?0:2,false);
  portrait.addEventListener('change',()=>{if(modal.open)requestAnimationFrame(()=>scaleTo(zoomLevel,false))});
  function frameView(id){
    if(!modal.open||!portrait.matches)return;
    const fraction=id==='export'?1:['project','creator','highlights','timeline','review','agent','check','voice-ai','captions','exchange','director','writer','library','canvas'].includes(id)?.5:0;
    win.scrollLeft=(win.scrollWidth-win.clientWidth)*fraction;
    win.scrollTop=id==='project'?Math.max(0,(win.scrollHeight-win.clientHeight)*.28):0;
  }
  function render(id){
    current=id;
    const [title,url,group]=views[id];
    const hadFocus=layer.contains(document.activeElement)||menu.contains(document.activeElement);
    const oldUrl=photo.getAttribute('src');
    box.dataset.activeFrame=id;
    $('#sim-name').textContent=title;
    photo.alt='朗夜帧 · '+title+'，只读体验';
    box.style.aspectRatio=group==='home'?'8 / 5':'5 / 3';
    if(oldUrl!==url){
      photo.src=url;
      if(!motion.matches)photo.animate([{opacity:.38},{opacity:1}],{duration:180,easing:'ease-out'});
    }
    menu.hidden=id!=='export';
    back.disabled=!stack.length;
    $('#sim-start').setAttribute('aria-pressed',String(id==='project'));
    controls($('#sim-tabs'),workspaces,k=>views[k][2]===group);
    controls($('#sim-path'),options[group],k=>k===id);
    toast.hidden=true;
    spots(id,group);
    frameView(id);
    if(hadFocus)(!menu.hidden?$('button',menu):$('button[aria-pressed=true]',$('#sim-tabs'))||$('#sim-start')).focus({preventScroll:true});
  }
  function go(id,remember=true){
    const serial=++loadId;
    if(!Object.hasOwn(views,id))return;
    if(id===current){box.removeAttribute('aria-busy');return}
    const show=()=>{
      if(serial!==loadId)return;
      if(current&&remember)stack=[...stack.slice(-31),current];
      box.removeAttribute('aria-busy');
      render(id);
      window.lySound?.('sweep');
    };
    const src=views[id][1];
    if(photo.getAttribute('src')===src)return show();
    const preload=new Image();
    box.setAttribute('aria-busy','true');
    preload.onload=show;
    preload.onerror=()=>{if(serial===loadId){box.removeAttribute('aria-busy');tell('加载界面失败，请重试。')}};
    preload.src=src;
  }
  function goBack(){
    if(stack.length)go(stack.pop(),false);
  }
  function openBig(){
    if(modal.open)return;
    lastFocus=document.activeElement;
    mount.style.minHeight=mount.offsetHeight+'px';
    modal.append(shell);
    modal.showModal();
    scaleTo(2,false);
    expand.setAttribute('aria-label','退出放大');
    expand.title='退出放大';
    expand.focus({preventScroll:true});
  }
  modal.addEventListener('close',()=>{
    mount.append(shell);
    mount.style.minHeight='';
    win.scrollTop=win.scrollLeft=0;
    shell.removeAttribute('data-fit');
    expand.setAttribute('aria-label','放大体验');
    expand.title='放大体验';
    lastFocus?.focus({preventScroll:true});
  });
  lights.addEventListener('click',()=>{
    lights.setAttribute('aria-pressed',String(shell.classList.toggle('is-lit')));
    $('span',lights).textContent=shell.classList.contains('is-lit')?'隐藏热点':'显示热点';
  });
  shell.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b?.hasAttribute('data-locked'))return tell('只读体验，请在客户端中操作。');
    if(b?.dataset.sim)return go(b.dataset.sim);
    if(!b&&box.contains(e.target)){
      if(!menu.hidden)return goBack();
      if(['captions','exchange','allround','editor-files'].includes(current))return goBack();
      tell('这里只能浏览，点「显示热点」查看可切换的位置。');
    }
  });
  back.onclick=goBack;
  expand.onclick=()=>modal.open?modal.close():openBig();
  $('#open-sim').onclick=openBig;
  $('#tour-feature').onclick=()=>{
    const id=$('.feature-list:not([hidden]) [aria-expanded=true]').dataset.shot.replace(/^pick-/,'');
    go(id==='timeline'?'export':id);
    openBig();
  };
  shell.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!modal.open&&stack.length){e.preventDefault();goBack()}
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    const row=e.target.closest('#sim-tabs,#sim-path');
    if(!row)return;
    const list=$$('button',row);
    const next=list[(list.indexOf(e.target)+list.length+(e.key==='ArrowRight'?1:-1))%list.length];
    e.preventDefault();next.focus({preventScroll:true});next.click();
  });
  render('project');
})();
