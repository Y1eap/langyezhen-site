/* The workspace playground in the hero and the feature guide are independent. */
(() => {
  'use strict';
  const switches=$$('[data-flow]'), panels=$$('.flow-panel');
  switches.forEach((button,i)=>{
    button.addEventListener('click',()=>{
      if(button.getAttribute('aria-pressed')==='true')return;
      choose('[data-flow]',button);
      panels.forEach(panel=>panel.hidden=panel.id!==button.getAttribute('aria-controls'));
      const visual=$('.flow-panel:not([hidden]) .flow-visual');
      if(!motion.matches)visual.animate([{opacity:.65,transform:'translateX(9px)'},{opacity:1,transform:'none'}],{duration:195,easing:'ease-out'});
    });
    button.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?switches.length-1:(i+switches.length+(e.key==='ArrowRight'?1:-1))%switches.length;
      switches[j].focus({preventScroll:true});
      switches[j].click();
    });
  });

  // A horizontal swipe advances the walkthrough, a tap still opens the full screen.
  const zoom=$('#zoom');
  let swipe=null, swiped=false, touchTap=false;
  zoom.addEventListener('pointerdown', e=>{
    swiped=touchTap=false;
    if(!e.isPrimary||e.button!==0){swipe=null;return;}
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY,when:e.timeStamp};
    if(e.pointerType==='mouse')zoom.setPointerCapture(e.pointerId);
  });
  zoom.addEventListener('pointerup',e=>{
    if(swipe?.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x, dy=e.clientY-swipe.y;
    touchTap=e.pointerType==='touch'&&Math.hypot(dx,dy)<10&&e.timeStamp-swipe.when<550;
    swipe=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3){
      swiped=true;
      advanceFeature(dx<0?1:-1);
      window.lySound('sweep');
    }
  });
  // Some touch browsers omit the compatibility click immediately after a swipe.
  // Activate exactly once on a short tap. Let scrolling and pinch gestures pass.
  zoom.addEventListener('touchend',e=>{
    if(!touchTap||e.touches.length)return;
    touchTap=false;
    if(e.cancelable)e.preventDefault();
    zoom.click();
  },{passive:false});
  zoom.addEventListener('pointercancel',()=>{swipe=null;touchTap=false});
  zoom.addEventListener('click',e=>{
    if(swiped&&e.detail){e.stopImmediatePropagation();e.preventDefault();swiped=false;}
  },true);
})();
