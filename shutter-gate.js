(()=>{
  try{
    const nav=performance.getEntriesByType('navigation')[0]?.type;
    if(location.protocol==='file:'&&location.hash==='#home'&&nav!=='reload')return;
    if(nav==='back_forward'||!Element.prototype.animate||matchMedia('(prefers-reduced-motion:reduce)').matches||
       (location.hash&&location.hash!=='#home')||new URLSearchParams(location.search).has('desk')||
       (document.referrer&&nav!=='reload'&&new URL(document.referrer).origin===location.origin))return;
    document.documentElement.setAttribute('data-opening','');
  }catch{}
})();
