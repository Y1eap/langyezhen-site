(()=>{
  try{
    const nav=performance.getEntriesByType('navigation')[0]?.type;
    const query=new URLSearchParams(location.search);
    const variant=query.get('intro');
    if(location.protocol==='file:'&&location.hash==='#home'&&nav!=='reload')return;
    if(nav==='back_forward'||matchMedia('(prefers-reduced-motion:reduce)').matches||
       (location.hash&&location.hash!=='#home')||query.has('desk')||query.has('preview')||
       (!variant&&document.referrer&&nav!=='reload'&&new URL(document.referrer).origin===location.origin))return;
    document.documentElement.setAttribute('data-opening',variant||'a');
  }catch{}
})();
