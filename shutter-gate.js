(()=>{
  try{
    // Mobile goes straight into the live hero. Explicit intro previews remain available.
    if(!new URLSearchParams(location.search).has('intro') &&
       matchMedia('(max-width:760px), (pointer:coarse) and (max-width:1024px)').matches)return;
    const nav=performance.getEntriesByType('navigation')[0]?.type;
    const query=new URLSearchParams(location.search);
    const variant=query.get('intro');
    if(location.protocol==='file:'&&location.hash==='#home'&&nav!=='reload')return;
    if(nav==='back_forward'||matchMedia('(prefers-reduced-motion:reduce)').matches||
       (location.hash&&location.hash!=='#home')||query.has('desk')||query.has('preview')||
       (!variant&&document.referrer&&nav!=='reload'&&new URL(document.referrer).origin===location.origin))return;
    if(!variant&&navigator.connection?.saveData)return;
    const id=/^(?:[a-o]|0[1-9]|1[0-2])$/.test(variant||'')?variant:'09';
    document.documentElement.setAttribute('data-opening',id);
    // Start just the requested clip while the rest of the homepage is still parsing.
    const files={
      o:['media/alloy-wide.mp4','media/alloy-portrait.mp4','assets/alloy-wide.webp','assets/alloy-portrait.webp'],
      '04':['media/cut-04.mp4','media/cut-04-p.mp4','assets/cut-04.webp','assets/cut-04-p.webp'],
      '06':['media/cut-06.mp4','media/cut-06-p.mp4','assets/cut-06.webp','assets/cut-06-p.webp'],
      '11':['media/cut-11.mp4','media/cut-11-p.mp4','assets/cut-11.webp','assets/cut-11-p.webp'],
      '12':['media/cut-12.mp4','media/cut-12-p.mp4','assets/cut-12.webp','assets/cut-12-p.webp']
    }[id];
    if(files){
      const view=innerWidth/innerHeight<.78?1:0;
      const movie=window.lyShot=document.createElement('video');
      movie.muted=movie.defaultMuted=movie.playsInline=true;
      movie.preload='auto';movie.poster=files[2+view];movie.src=files[view];
    }
    if(id==='01'||id==='07'||id==='08'){
      const pending=id==='07'?['assets/release/desks/timeline.jpg']:['assets/release/m02.webp','media/compact/identity-grid.webp','assets/release/m21.webp','media/compact/resonance-grid.webp','assets/release/m01.webp','assets/release/m12.webp','assets/release/m22.webp','media/compact/beat-grid.webp'];
      for(const file of pending){
        const link=document.createElement('link');
        link.rel='preload';link.as='image';link.href=file;
        document.head.append(link);
      }
    }
  }catch{}
})();
