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
  function render(id,preview){
    current=id;
    const [title,url,group]=views[id];
    const hadFocus=layer.contains(document.activeElement)||menu.contains(document.activeElement);
    const oldUrl=photo.getAttribute('src');
    box.dataset.activeFrame=id;
    $('#sim-name').textContent=title;
    photo.alt='朗夜帧 · '+title+'，只读体验';
    box.style.aspectRatio=group==='home'?'8 / 5':'5 / 3';
    if(oldUrl!==url||preview){
      photo.src=preview||url;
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
  const smallScreen=matchMedia('(max-width:1050px), (pointer:coarse)');
  const quick=deskFrames();
  let pending='';
  function go(id,remember=true){
    if(!Object.hasOwn(views,id)||pending===id)return;
    const serial=++loadId;
    const src=views[id][1];
    function ready(){
      pending='';
      box.removeAttribute('aria-busy');
      box.removeAttribute('data-preview');
    }
    if(id===current&&photo.getAttribute('src')===src){ready();return}
    const show=preview=>{
      if(current&&current!==id&&remember)stack=[...stack.slice(-31),current];
      render(id,preview);
      window.lySound?.('sweep');
    };
    if(photo.getAttribute('src')===src){ready();show();return}
    // A tap changes the controls and the real workspace preview in the same frame.
    // Only the most recent request can upgrade the visible image.
    const preview=smallScreen.matches&&quick[id==='export'?'timeline':id];
    const preload=new Image();
    pending=id;
    box.setAttribute('aria-busy','true');
    box.toggleAttribute('data-preview',!!preview);
    if(preview)show(preview);
    preload.onload=()=>{
      if(serial!==loadId)return;
      ready();
      if(preview)photo.src=src;
      else show();
    };
    preload.onerror=()=>{
      if(serial!==loadId)return;
      ready();
      tell(preview?'已显示预览，轻点当前工作区重试加载高清图。':'加载界面失败，请重试。');
    };
    preload.fetchPriority='high';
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
  // Encoded from the supplied site files at build time. No external requests.
  function deskFrames(){return {"timeline":"data:image/webp;base64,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","creator":"data:image/webp;base64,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","writer":"data:image/webp;base64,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","voice-ai":"data:image/webp;base64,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","library":"data:image/webp;base64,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","canvas":"data:image/webp;base64,UklGRrQPAABXRUJQVlA4IKgPAADQZgCdASpwAdwAPvFwsVOppiowpVIrAhAeCWVujyUuPXPCICHkuw0vH3q5w10++f8jwRZMZbrYM++u2vfKtaFWP4CphvJAi2WtBx+XgUP3/P/w9q1nV7FCosjt8XZm7WzBRTvlAlLf27VH3vi9EbL+bZ7c/lC9s7upSaAd4yrgqjLtf/Qfkt4NIbOjNhZrr9mxCw093Gm7CgMDMmEjPhKEpAQuhBe+g5uTggKJ1+gqzwoTv+VHAgyatHvf1a7NNx3xpgvbi6iTnyStXpge/0jeFKRb5tI5iTAiIaK+ueosq10uGceAK+9lMPq2G+SOcoBEWR7yV2mde1GvGDp2s4HI1U5zfsOO2YDj2fP7hm6DwaB44Sq1nEecqHgRLtHpwUQj5OU8DpGbZ17D/BkeA1D3QD5hT25cxVYEifOLB99pVFNMWrZC4jnEp+vkf5oRHhrTlVqoxDd2pyCth/mwANqY/RaflZGAJzOeLqxoqAb7o42hhRNWGJY5xQxyljXU01itpHl210KhvOWkJTxR64L9CsGIff/ZL4W2KsdG5+cdWN+1tdkvA1AlTye4W5YDwALzVUoBP7lhL0bDX6yDAUtbjFDCLqXLS3JBRBoMKz25HVXzqfoncz20DYmYHFdVdR7yMOToyqi9Ip813e8VwWzs9vssiaFc9O0DulUxGi/SdTgeUKjcvHCj97ybBPMx6HUovB3DhCOEhRklmgh+qaeQyrq7rx6H+3PUGFFbgUCTcmKej2LGamD+jrz7q784eZkUv7zsvfCEnd2+b6zYO2L/TgNMEu2dlLy4hxpwsy9p/7yr6Ub0J5iXo2C13GTLLLLzZP+z8UpMQpY9w2DdItxmRwpYiSFYR3aq0XIsAjAfbeFfeb4WfLCUclGXnb8Qzm3xJknSsriMv+PPA6QFBN9m1KeE23Pqr6dmYzCVBge9nva5LF/TVqtes7GnyKNL0E5GnFcExzgdk1WcT4j/ju1VxSxzvqljj/6v2Zh1zkj40mPYBuTzopRwf4xB/cWUbRgK/0ZWk9KOBEH2aiXctE4HJhVbdhw1QGWwY2OVAr345x0J1zavWI75Fuc0Y4V3+uovYtn9iP8Je/UAZX3WoZAA/vaTuNKbjt5SeTThGl3UXPsUfmOmZf4rtsn++jS/kxTOz7RCpfSh2rrMkB5hyHcIiAxYeV8esTU6ZVn2z32yfj7fBtGSnLVqbPsHN3kVdozIINHMP4SHg5HNrSw33w+HXnMd6v6YErbMlvDTcyrCea8ZSihGJH+xt+gJBMTZRMdedlXY6UDlW2MIhjwdnYRE87A6EW9uchAnCPc/nWrgEb8iKSbxAH3YTyFhOdGjGqXPf7WFRExsu79i1li3xJtG8TutqXv9vhiHT0zFd/kb2FVM0+9Yr6ZnUzP6Bra4mFkMipO1RUEhHPcLyeTquekJAwPb2nYopn50CGc0Zhaf5FmKdey9kpnXQPwIICLKI0XcSt5Lg36aeXDI4lugHK2PhoP5rwMjsekNtWq5W8N1ZIV7ZUMluFZmfRVv/bqpsyUncLO2BLu5YHMuBt3gpNgSbvAKvsjlUe6ICskAJbc+S37MRyjDvX2RF8ANlRUq0nai8dW7t6vqnMJsAw8GtfV3/rI7Bk3zZpgi+g3VOBGN9Xc2hKosvvciRlN76Ny2kOMKQlIFrnKHiaP+hXO5SnSZNRSUwZuVJkHCIcBJDocE6SWMpY0N4yNIPaj8ISIjP09MN9w9cMTz4W26WqtEAAcWhylQjrlvSVFXsPKZrpOxARCJot6++7Hc1sOydzvQQVER0b6iViNIkk1KXBnbTCtdKf9NFsBjz1wc92T1Ua8yyNU2wjWQOP5ERiS/xpL3v62NJq05+vXN99O1I5JMg+ItmnX3tSPw8lF2nWVzyHvkuNc1uljcQeZbKI1lDBm4VKP50d6OZmESUxG66sg+BTqYIjH2Xjjnml4IPYqzY+Om69blDBNPsAwjjXcUMF+7yiGmvRMBoDLn7lohp0YSTQlr0YkskBRq4NlYBoXktEM8R7Jl0ORwoioR00FtV/UQapQEml3BVpybkbAVhvvjf6cmBOfbQz2aEec5L8tg8wFj0Hu/4EM2lOgQvCqAKhIaiQ3p/gH7SfiDk/+poe72TR6Us5/6QoSwgXNQrmsxNS7Vrp6AAEEZ1NZZuelkOokrr/RauIfvumbJvZ1Q5XFO0+cteNle8PA2ssDGOqOmmrAcGKcHZgFxn2iDd+Qt2QBEWTl0BxjhlTla9dH+PAS/EKgL/cVF4BGijqPuKVDz9Q5dCPzXjFdD/r3mb8fpMjWG52MIbU6xpi+D1k0mlSNQxutzzzbqBLuGDydB6DiEHijzOfncD9oTYcYkSsD1Geln/xJtSrN26BGNkSbo1GKr8HhLLsT90eIxUxD7GNku+NRjPmDQiheRgocMPbEkDMzQVFeV4l3zyZq78/gOh/xLN+oGjvncPl9lBCamsF03EWAMh+nMFPtN0zsIdVuaAWHNR+potK8HsnuWUQMDDgl6KGzmcGy0JOlTW8Q/izg2OXEcq/706ZxYEvv0YsBmwPqD7aRunxj0VaIghWgCMf6YmmcXJnYvanJo8dqZL540hHDUfPnk/XBon05loE83dF+DzpXPG7m8mGCghVQacRRLul7JI8TgOA4gm9rFrsm8A5h2Ly2Zg7aRCIHS2cMIGLm2x0H7ATAcmOzMLVdF2oqh86mMCT8Xjakl7HCxTK1PQeuuyWK9p3COzqppm9WTQ51hyGLDuGGxZ4P/CVdReeUm3hCG7OEVkzGNkicfSfL8D1C/LPu1tY0Eif/v1uPNJDMhmZiFBpmPUWaW/9WyE57VN+ycmJmkkZ58rwZrA51Rqy7f/ikKCrjGoS4pdertpVM4ec5aLJZyGoMZGHzutpZermEBy5uKowxQCdSapNTWu8VPi3E4mgSqTQ6L+X5ffNcQCvif/zYiZXbdfJzKLRXeIoo6zO5nD8Bg8YT4h5K8ZdezcMrIGlFVRumim+OQ3v173LD1zn+qth2NEcNta00/hkKxVu9YCFa1PvyqoEJOIRo7vz7oPm1v0YbaR25tLl9UeZyN4iT6rdg3M8rsgE4yWMCvsg3tvwQhy2Jxmlx0lVYR8MsZf/0xMIlA1q2gKLsnXnlI67Lue1xgPF/x4UNwFVDDT54lye291Wyh8k2rsiSRXv9itA4PsZeXk6K8+4Fom1/tYLK2P5o5vDKBEw0Ypyb5+cytpZzd/UHxjZx1YfP8MC0ghjwlXPGJUgK6DNONuudadO9dGJtmhDEwqn1RoNU/ybNoKQUEp5Wr61lbKxsUswZsM7pDG31qlSYnsmW6cd8ptNNyyL13VRcuggXDSKmMdYJsoLP3XQWRYC6Ks6hFV/7UN58XbPvEdDL5xE+9oLHemq4JXxXtdDOPionMP6mwbOav0kfQL1SwZk7XQZD8QHWlOllu0aKKaquML1g43ExB5rht0b7aMxGs2K74oSL1TbVgEA+G7CzyG6PHRrGk+fACQkZGW8xANrXiLOwYjduLmtpDYcds78MJVPV9SrKxy8Ea+UL6A3VjWZErlebTCpyx37zxFPC8bV2itn1rYrFEAJg5hKfB7NcTMXXcUZbZ8f3rl7fUbASTh+J18dotmebhuJ69bwcZtKgcAA5dbfrrhX8apsXJ+PiZTQ9ilNnuL1E9AHrLe5MmEQJDQ6aYoAlmMIMW0FlQ18Yh/IACIYu5cLr7DhxqWAt65/pPjbxm2dLcJvP8FqUMzoA4K1D/N2hIWTv7aUOHI0osvc92ZC3hMMrncqrukDTYxPQid1B5BnkTtrh9hA4bqWQZySubGFMogBT/xPEZ26vOUge6SpQyQioR2yvo0pVKQY66rQrxMfsymLYzRNOojtz8SyPkcuob9fdChdfjOCPV7Ym4RGJIdHuH7GYbIV99sII/rkrs3uqJgHiTuXODwMT9IgNd69DpNQSGxsKSkgPY6HkOrl32C/FR/BKlBsbtIYuPSAUqFlGVg/PTD80SanmGb9cq7MB08nXhokZa5DOoa6FYRDF9X6TDCRhqHLTRnM/DZRJgv1obszw/7vnhWBnKAHdEcx4R6bygoy0HpXNnwaiuU96wSIDnoToXi9+QOyh+N+Fe3/pL8Gclc7+27026eAksxf7WGwQlfgso0Ik84/5XAdNMMCSfZeNyxCjmyxCOG4dwbW4XCxUTucxrU/Kzzt1FkIINqyD8fcrTnaUiGlpROqzGL6QnFfLOW5pbtT89QS7PMuujeY+fallZGL8TU3t5ni1nIYgGtxh9j9xBb9zoDQboN3mhSl+Bvws8y/7N9vnccgUYUiXrieOvNodQ2UnY+q3fureQbl8ogoE7pFmbz0rqX7A7LbWoJh8sGERJcKOAzDQBDhLt387b5Jryjm1N//W4t2OjrQCcLP+Mvob0qXMPLNkDc/HoaZIxHaJ6/RJ6GXo06nBs/x23HdV7vTSh8dVobyESCqLJyIP0HQzZkFNA+7o7w8Rdo1EChk66Sl7LFjclsQhAkTYQAXVR3tOt0+CdXOhzx9kGrqL+gZKLu1emq7sV3z49sGYqc9pqZDSyRKmNjt2DjHmCmmQ4pVc5aFf0S7mJ6mQS0ZTLit327awkGj83azbDprvmbpPh3nCLzfpkuoS48VpA7NcEvLNgGbAVUOquSZD9LMb0D5zljFXCEm432ptKtQX63ofRgyEfIzHfJq2jgeiEGCJJWw5wZ1JuapmaOp1j+k22Xl7ocLVC5T0kGRueujGMwAprTEHGWI/Z/NFaNir3gSpwWho9qd5GnL+NmHi+AZRmdtcTvCNcXXZOjqVlRA67J4fuxEsAEUUPAYrce676IV2a07QN+UhAXtN3L2wBUw5Hnug6ODDYuaW1jJDCw+TH0dD0aC71UAY6RfFl2ZAejPifhHAiToDa9F6GgkBDr//Kmm2C0HgSA6aaDEl6+Nh3nvdUy+MQM+8sNMMg/jr1r7UL0v92iHZEO0NuRr7AQchg1hNOsPfqqHNKtTsa58amH71uG61W8yjlvLe2Tvk0JvEeh/EtggN2qJGu9bO3SZ2rIL3YlIXvfmgY5Xc+MfZbAaklUgNbPSuJAKOAdzAax2Cn14IU1Tip9HMqrWyFStrSFYZEkWHJkNtsJGNN8HgknaNnI8w8frQxwUFteDrg45GAAvIFUlpslLeh3eeczNIW57EiYUkTcWMgOgQFAepLSwt3XRM9pElQxOJ/VHHFvHB1goSmyptfIV4MLGZm+Ev05oe/kjfZ8lMOOGNy13ygsVP5++9S28qtxyJFUxUK3+/S5532DXjvGtv3AJHfR/QMM+SYZ+U/tQGix94FuzZBTnwviKHjKEA8aMAAAAA=","highlights":"data:image/webp;base64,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"}}
})();
