/* The orbital light and rings remain visible when orbit.js disperses the metal. */
(()=>{
  'use strict';
  const host=document.getElementById('render'),photo=document.getElementById('core');
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  let view=document.getElementById('alloy'),worker,starter,watchdog,driver,entered=false,starting=false,revealed=false;
  if(!host||!photo||!view)return;
  let scatter=0;
  host.addEventListener('orbspread',e=>{
    scatter=e.detail;
    driver?.({scatter});
  });
  const dimensions=()=>{
    const width=host.clientWidth;
    return {width:Math.max(300,Math.min(1536,Math.round(width*Math.min(2,devicePixelRatio||1)*1.16))),orbit:innerWidth<=760?1.36:1.49};
  };
  function visible(){return entered&&!still.matches&&!document.hidden&&!document.querySelector('dialog[open]')}
  function reveal(mode){
    clearTimeout(watchdog);
    revealed=true;
    view.dataset.mode=mode;
    if(mode==='webgl')setTimeout(()=>{if(view.dataset.mode==='webgl')host.classList.add('lit')},800);
  }
  // The same perspective projection runs on a small transparent overlay on
  // browsers without worker WebGL, or when opening the package from disk.
  function lightRenderer(){
    const ctx=view.getContext('2d',{alpha:true});
    if(!ctx)return;
    const tex=document.createElement('canvas');tex.width=64;tex.height=32;
    const pen=tex.getContext('2d');
    for(let n=0;n<2;n++){
      const x=16+32*n,g=pen.createRadialGradient(x,16,0,x,16,16);
      g.addColorStop(0,'#fff');
      g.addColorStop(.16,n?'#f1e7ff':'#d1bdff');
      g.addColorStop(.32,n?'#ceaaffba':'#9c86ffbb');
      g.addColorStop(.59,'#a073ff33');g.addColorStop(1,'#8064ff00');
      pen.fillStyle=g;pen.fillRect(n*32,0,32,32);
    }
    let raf=0,last=0,t=0,radius=1.49,running=false;
    const stars=Array.from({length:1350},(_,i)=>{
      const r=Math.random;
      const veil=i%5===0,second=i%6===1,flash=i%18===0;
      return {a:r()*Math.PI*2,rate:.23+.11*r(),r:(r()+r()-1)*(veil ? .17 : .033)-(second ? .09 : 0),
        dy:(r()+r()-1)*(veil ? .19 : .03),size:2.35+Math.pow(r(),3)*6.3,flash,second,s:Math.floor(r()*2)*32};
    });
    function paint(){
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,view.width,view.height);
      const scale=view.width/1536,tilt=.32+.043*Math.sin(.39*t),roll=-.36+.036*Math.sin(t*.46);
      const lift=-7*Math.sin(t*.87)-3.5;
      photo.style.transform='translateY('+lift/10.24+'%)';
      ctx.setTransform(scale,0,0,scale,768*scale,(441.5+lift)*scale);
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;
      ctx.save();ctx.globalAlpha=1-scatter;ctx.beginPath();ctx.arc(0,0,404,0,Math.PI*2);ctx.clip();
      const sx=206+139*Math.sin(.8*t),sy=-134+115*Math.sin(.71*t);
      const sheen=ctx.createRadialGradient(sx,sy,0,sx,sy,166);
      sheen.addColorStop(0,'rgba(180,197,255,.34)');sheen.addColorStop(.3,'rgba(164,178,255,.14)');sheen.addColorStop(1,'rgba(116,128,255,0)');
      ctx.fillStyle=sheen;ctx.fillRect(-410,-410,820,820);
      ctx.rotate(.4);
      const x=-205+234*Math.sin(.82*t),strip=ctx.createLinearGradient(x-99,0,x+99,0);
      strip.addColorStop(0,'rgba(220,212,255,0)');strip.addColorStop(.5,'rgba(222,225,255,.14)');strip.addColorStop(1,'rgba(220,212,255,0)');
      ctx.fillStyle=strip;ctx.fillRect(-410,-410,820,820);ctx.restore();
      ctx.rotate(roll);
      for(const point of stars){
        const a=point.flash?t*.56+(point.a%3|0)*2.094-point.rate*.84:point.a+t*point.rate;
        const r=radius+(point.flash?0:point.r),up=tilt+(point.second&&!point.flash ? .12 : 0);
        const z=r*Math.sin(a)*Math.sqrt(1-up*up),k=409*8/(8-z);
        const x=r*Math.cos(a)*k,y=(r*Math.sin(a)*up+(point.flash ? .004 : point.dy))*k;
        if(z<0&&x*x+y*y<409*409)continue;
        const d=point.size*(1.08+.19*z)*Math.min(1.85,.89/scale);
        ctx.globalAlpha=point.flash ? .54 : (.62+.21*Math.sin(point.a*21+t*2))*(.75+.15*z)*(point.second ? .53 : 1);
        ctx.globalAlpha*=1-.38*scatter;
        ctx.drawImage(tex,point.s,0,32,32,x-d/2,y-d/2,d,d);
      }
    }
    function frame(now){
      if(!running)return;
      if(!last||now-last>=31){
        if(last)t+=Math.min(.08,(now-last)/1000);
        last=now;paint();
      }
      raf=requestAnimationFrame(frame);
    }
    return ({width,orbit,playing})=>{
      if(width){view.width=width;view.height=Math.round(width/1.5);radius=orbit;paint()}
      if(playing!==undefined&&running!==playing){
        running=playing;last=0;
        if(playing)raf=requestAnimationFrame(frame);
        else cancelAnimationFrame(raf);
      }
    };
  }
  function fallback(){
    clearTimeout(watchdog);
    if(worker){worker.terminate();worker=null}
    host.classList.remove('lit');
    const old=view;
    view=old.cloneNode(false);delete view.dataset.mode;old.replaceWith(view);
    driver=lightRenderer();
    if(driver){driver({...dimensions(),playing:visible()});reveal('canvas')}
  }
  async function start(){
    if(!visible()||starting)return;
    starting=true;
    if(location.protocol==='file:'||!window.Worker||!view.transferControlToOffscreen||!window.createImageBitmap){fallback();return}
    try{
      await photo.decode();
      const source=await createImageBitmap(photo);
      worker=new Worker('halo-worker.js');
      worker.onerror=e=>{e.preventDefault();fallback()};
      worker.onmessage=({data})=>{if(data.ready)reveal('webgl');else if(data.error)fallback()};
      const canvas=view.transferControlToOffscreen();
      driver=data=>worker?.postMessage(data);
      worker.postMessage({canvas,source,...dimensions(),scatter,playing:visible()},[canvas,source]);
      watchdog=setTimeout(()=>{if(!revealed)fallback()},3900);
    }catch{fallback()}
  }
  function sync(){
    clearTimeout(starter);
    const playing=visible();
    if(!starting&&playing){
      starter=setTimeout(start,document.documentElement.hasAttribute('data-opening')?1420:80);
    }
    driver?.({playing});
    view.hidden=still.matches;
    if(still.matches){host.classList.remove('lit');photo.style.transform=''}
    else if(view.dataset.mode==='webgl')host.classList.add('lit');
  }
  new IntersectionObserver(([entry])=>{entered=entry.isIntersecting;sync()},{threshold:0}).observe(host);
  new ResizeObserver(()=>driver?.(dimensions())).observe(host);
  const modalWatcher=new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(el=>modalWatcher.observe(el,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync);
  addEventListener('openingend',sync);
  addEventListener('pageshow',sync);
  addEventListener('pagehide',()=>{clearTimeout(starter);driver?.({playing:false})});
  still.addEventListener('change',sync);
})();
