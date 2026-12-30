(()=>{
  try{
    const nav=performance.getEntriesByType('navigation')[0]?.type;
    const query=new URLSearchParams(location.search);
    const variant=query.get('intro');
    if(location.protocol==='file:'&&location.hash==='#home'&&nav!=='reload')return;
    if(nav==='back_forward'||matchMedia('(prefers-reduced-motion:reduce)').matches||
       (location.hash&&location.hash!=='#home')||query.has('desk')||query.has('preview')||
       (!variant&&document.referrer&&nav!=='reload'&&new URL(document.referrer).origin===location.origin))return;
    if(!variant && navigator.connection?.saveData)return;
    const id=variant||'o';
    document.documentElement.setAttribute('data-opening',id);
    if(id==='o'){
      const portrait=innerWidth/innerHeight<.78;
      const movie=window.lyShot=document.createElement('video');
      movie.muted=movie.defaultMuted=movie.playsInline=true;
      movie.preload='auto';
      movie.poster=portrait?'assets/alloy-portrait.webp':'assets/alloy-wide.webp';
      movie.src=portrait?'media/alloy-portrait.mp4':'media/alloy-wide.mp4';
    }
  }catch{}
})();
