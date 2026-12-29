/* Timing studied from https://www.awwwards.com/inspiration/preloader-filmmaker .
   A brief wordmark, staggered pairs of opposite-travelling frames, then the live page.
   No reference-site code, remote art, or third-party runtime is needed. */
(()=>{
  'use strict';
  const curtain=document.getElementById('shutter'),html=document.documentElement;
  if(!curtain)return;
  const motionQuery=matchMedia('(prefers-reduced-motion:reduce)');
  let ended=false,exit,safety;
  const clips=[],events=new AbortController();
  function finish(){
    if(ended)return;
    ended=true;
    events.abort();
    clearTimeout(exit);clearTimeout(safety);
    clips.forEach(a=>a.cancel());
    html.removeAttribute('data-opening');
    curtain.remove();
    dispatchEvent(new Event('openingend'));
  }
  if(!html.hasAttribute('data-opening')||motionQuery.matches||scrollY>12){finish();return}
  function bind(target,type,callback){target.addEventListener(type,callback,{passive:true,signal:events.signal})}
  bind(curtain,'click',finish);
  for(const event of ['wheel','touchmove','keydown','hashchange','pagehide'])bind(window,event,finish);
  bind(window,'scroll',()=>{if(scrollY>3)finish()});
  bind(motionQuery,'change',finish);
  const w=innerWidth,h=innerHeight;
  bind(window,'resize',()=>{if(Math.abs(innerWidth-w)>8||Math.abs(innerHeight-h)>125)finish()});
  safety=setTimeout(finish,3400);
  const slide='cubic-bezier(.42,.075,.27,1)';
  const animate=(el,keys,delay,duration,easing='linear')=>{
    if(!el)return;
    const timeline=el.animate(keys,{delay,duration,easing,fill:'both'});
    clips.push(timeline);
    return timeline;
  };
  try{
    const mark=curtain.querySelector('.reel-title'),frames=curtain.querySelector('.cut-frames'),names=curtain.querySelector('.cut-names');
    const works=[
      ['assets/release/m02.webp','双塔与海岸','AFTER EFFECTS',1.12,48,50,.71],
      ['assets/release/m21.webp','双灵破镜','PARTICLE FX',1.74,43,58,.88],
      ['media/resonance.webp','图形节奏','MOTION DESIGN',2.18,78,12,.72],
      ['media/delta.webp','游戏高光','GAME EDIT',1.92,49,32,.87],
      ['media/identity.webp','朗夜帧','VISUAL IDENTITY',2.16,96,53,.80]
    ];
    animate(mark,[
      {opacity:0,scale:'.83',textShadow:'-3px 0 #a8fff3,3px 0 #c287ff'},
      {opacity:.52,scale:'1.18',offset:.15},
      {opacity:1,scale:'.95',offset:.26,textShadow:'2px 0 #b4cfff,-2px 0 #ff86bb'},
      {opacity:1,scale:'1',offset:.42,textShadow:'0 0 0 transparent'},
      {opacity:1,scale:'1',offset:.91},
      {opacity:0,scale:'.98'}
    ],35,1550,'linear');
    works.forEach(([src,title,tag,crop,position,origin,brightness],i)=>{
      const at=1145+i*154;
      const pair=document.createElement('div');
      pair.className='cut-pair';
      pair.style.setProperty('--crop',crop);
      pair.style.setProperty('--position',position+'%');
      pair.style.setProperty('--origin',origin+'%');
      pair.style.setProperty('--brightness',brightness);
      frames.append(pair);
      const picture=new Image();
      picture.alt='';picture.decoding='async';
      picture.src=src;
      picture.decode().catch(()=>pair.remove());
      for(const dir of [-1,1]){
        const cell=document.createElement('div');
        cell.className='cut-side';
        cell.append(dir===-1?picture:picture.cloneNode());
        pair.append(cell);
        animate(cell,[
          {transform:'translate3d('+(dir*101)+'%,0,0)'},
          {transform:'translate3d(0,0,0)'}
        ],at,641,slide);
      }
      const label=document.createElement('span'),category=document.createElement('small');
      category.textContent=tag;
      label.append(category,title);names.append(label);
      animate(label,[
        {opacity:0,translate:'0 12px'},
        {opacity:1,translate:'0 0',offset:.23},
        {opacity:1,translate:'0 0',offset:.78},
        {opacity:0,translate:'0 -7px'}
      ],at+304,154);
    });
    const part=animate(curtain,[
      {clipPath:'inset(0 0% 0 0%)'},
      {clipPath:'inset(0 50% 0 50%)'}
    ],1950,700,'cubic-bezier(.48,.045,.22,1)');
    animate(document.getElementById('skip-opening'),[{opacity:1},{opacity:0}],1020,180);
    const entry=document.querySelector('.intro-copy,.studio-copy');
    const art=document.querySelector('#render,.studio-stage');
    const narrow=innerWidth<=760;
    for(const [node,dir] of [[entry,-1],[art,1]]){
      animate(node,[{transform:'translate3d('+(dir*(narrow?8:16))+'vw,0,0)'},{transform:'none'}],1930,720,slide);
    }
    for(const sel of ['#mast','.scene-foot']){
      animate(document.querySelector(sel),[{opacity:0},{opacity:1}],2050,455,'ease-out');
    }
    exit=setTimeout(()=>curtain.classList.add('is-leaving'),2050);
    part.onfinish=finish;
  }catch{finish()}
})();
