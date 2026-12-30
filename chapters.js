/* A lesson is shared between the list, filmstrip, preview, and player deep links. */
(()=>{
  'use strict';
  const list=$('.chapters'),units=$$('[data-unit]');
  const stage=$('.unit-art'),image=$('.unit-art img'),strip=$('.lesson-strip'),seek=$('#lesson-seek');
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:761px)');
  // Use the small frames for both thumbnail rows. Keep the full art on the main stage.
  const onPhone=matchMedia('(max-width:1050px), (pointer:coarse)').matches;
  const mini=onPhone?phoneFrames():null;
  if(mini){
    for(const set of ['.lesson-frames img','.lesson-more img']){
      $$(set).forEach((el,i)=>{
        if(!mini[i])return;
        delete el.dataset.near;
        el.src=mini[i];
      });
    }
  }
  const count=units.length,wrap=n=>(n+count)%count;
  let selected=-1,hover=0,pinned=false,gesture,suppressClick=false,scrubbing=false;
  const ease='cubic-bezier(.18,.79,.18,1)';
  function swap(src,way,fast){
    for(const ghost of $$('.outgoing',stage))ghost.remove();
    const previous=image.cloneNode();
    previous.className='outgoing';
    for(const animation of image.getAnimations())animation.cancel();
    if(mini?.[selected]){
      const index=selected;
      const full=new Image();
      image.src=mini[index];
      full.onload=()=>{if(selected===index)image.src=src};
      full.src=src;
    }else image.src=src;
    if(!way||motion.matches)return;
    stage.insertBefore(previous,image);
    const timing={duration:fast?265:540,easing:ease,fill:'both'};
    const outgoing=previous.animate([
      {transform:'none',filter:'brightness(1)'},
      {transform:'translate3d('+(-way*25)+'%,0,0) scale(.93)',filter:'brightness(.55)'}
    ],timing);
    outgoing.onfinish=()=>previous.remove();
    const entering=image.animate([
      {clipPath:way>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'scale(1.18) translateX('+(way*12)+'%)'},
      {clipPath:'inset(0)',transform:'none'}
    ],timing);
    entering.onfinish=()=>entering.cancel();
    if(!fast){
      for(const el of [$('.unit-name'),$('#unit-note')]){
        for(const a of el.getAnimations())a.cancel();
        el.animate([{opacity:.18,transform:'translate3d(0,'+way*14+'px,0)'},{opacity:1,transform:'none'}],{duration:380,easing:ease});
      }
    }
  }
  function set(index,source='action',direction){
    if(index<0||index>=count||index===selected)return;
    const way=selected<0||source==='jump'?0:direction||Math.sign(index-selected);
    const changed=selected>=0;
    selected=index;
    const button=units[index],data=button.dataset,name=$('span',button).textContent;
    const n=String(index+1).padStart(2,'0');
    choose('[data-unit]',button);
    units.forEach((el,i)=>{
      const li=el.closest('li');
      li.classList.toggle('selected',i===index);
      $('.lesson-more',li).inert=i!==index;
    });
    $$('.lesson-frames img').forEach((el,i)=>el.classList.toggle('in-cut',i===index));
    strip.style.setProperty('--unit',index);
    seek.value=index+1;
    seek.setAttribute('aria-valuetext','第 '+(index+1)+' 课，'+name);
    $('#unit-index').textContent=n;
    $('.unit-name strong').textContent=name;
    $('#unit-note').textContent=data.note;
    $('#try-unit span').textContent='播放示例 · '+data.title;
    if(!changed&&mini?.[index])stage.style.background='center / cover no-repeat url("'+mini[index]+'")';
    if(changed||image.dataset.near!==data.art)swap(data.art,way,source==='drag');
    if(changed&&source==='action')lySound('sweep');
    if(changed&&source==='drag')lySound('hover');
  }
  function play(i){
    set(i);
    showFilm(units[i].dataset.example);
  }
  function cancelHover(){clearTimeout(hover);hover=0}
  list.addEventListener('pointerleave',()=>{pinned=false;cancelHover()});
  units.forEach((button,i)=>{
    button.addEventListener('pointermove',ev=>{
      if(!fine.matches||ev.pointerType!=='mouse'||motion.matches||pinned||hover||i===selected)return;
      hover=setTimeout(()=>{
        hover=0;
        if(!pinned&&button.matches(':hover')&&!$('dialog[open]'))set(i,'peek');
      },95);
    });
    button.addEventListener('pointerleave',cancelHover);
    button.addEventListener('click',ev=>{
      cancelHover();pinned=ev.detail>0&&fine.matches;
      if(i!==selected)set(i);
      else if(!motion.matches){
        const play=$('.lesson-play',button.closest('li'));
        play.animate([{transform:'scale(.91)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:310});
      }
    });
    button.addEventListener('keydown',ev=>{
      if(!['ArrowUp','ArrowDown','Home','End'].includes(ev.key))return;
      ev.preventDefault();cancelHover();pinned=true;
      const d=ev.key==='ArrowUp'?-1:1;
      const n=ev.key==='Home'?0:ev.key==='End'?count-1:wrap(i+d);
      set(n,'action',d);units[n].focus();
    });
    $('[data-play-unit]',button.closest('li')).onclick=()=>play(i);
  });
  function step(by){set(wrap(selected+by),'action',by)}
  $('#prev-unit').onclick=()=>step(-1);
  $('#next-unit').onclick=()=>step(1);
  seek.addEventListener('input',()=>set(+seek.value-1,scrubbing?'drag':'action'));
  seek.addEventListener('pointerdown',()=>{scrubbing=true;strip.classList.add('seeking')});
  function endStrip(){scrubbing=false;strip.classList.remove('seeking')}
  for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])seek.addEventListener(type,endStrip);
  const go=$('#try-unit');
  go.addEventListener('click',e=>{
    if(suppressClick&&e.detail){suppressClick=false;return}
    play(selected);
  });
  go.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary)return;
    gesture={id:e.pointerId,index:selected,x:e.clientX,y:e.clientY};
    suppressClick=false;go.setPointerCapture(e.pointerId);
  });
  go.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const delta=gesture.x-e.clientX;
    if(!suppressClick&&Math.abs(e.clientY-gesture.y)>Math.abs(delta)+6){gesture=null;return}
    if(Math.abs(delta)>9){
      suppressClick=true;
      stage.classList.add('swiping');
      const steps=Math.round(delta/Math.max(55,go.clientWidth*.22));
      set(wrap(gesture.index+steps),'drag',Math.sign(delta));
    }
  });
  for(const type of ['pointerup','lostpointercapture','pointercancel'])go.addEventListener(type,()=>{gesture=null;stage.classList.remove('swiping')});
  go.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  });
  function jump(hash){
    const n=Number(hash.match(/^#lesson-(\d+)$/)?.[1])-1;
    if(!Number.isInteger(n)||n<0||n>=count)return;
    cancelHover();
    set(n,'jump');
  }
  addEventListener('hashchange',()=>jump(location.hash));
  $('#point-lesson').addEventListener('click',e=>jump(e.currentTarget.hash));
  set(0,'jump');jump(location.hash);
  // Encoded from the supplied site files at build time. No external requests.
  function phoneFrames(){return ["data:image/webp;base64,UklGRh4EAABXRUJQVlA4IBIEAACwFACdASpkADgAPtlcpUyoJaOiLJovCQAbCUAXSIfJ7h5eLc1MLRUb3o2aeBc1uFYfFzDHlN9n3gHfIfpDAlvlKDymF90hW/PsYXQqSg5Z08pibLgtgBq6cTGDUy9Dz8cN2SZSN0EGQZVsRrK3eYpji2G2LghTYQjCSaofrAv/vzYcIMAGYaIxRnBOFratd9RnWfg40mGsR6lo02/Y2IdzB922qngeCxyMeAnqQaAA/vKoo8SGpvPKJPxcomrFhj8UJyjB/i5wLRi965TvMdIGo5awh4TAP6ZouTO1ugVhnO8ZCc3VHbC3CtGCnPDcreLB6A80Rw3pwlLxlNQHs8zHwcH2BXE3t3KiEDAELCPC2tXunb3boY739Si2qQqPcbOlQXbb25FbWSgHlIpc2PbiaKZBsPe8srtS/3KOwxcgiqlb/piGnnQD7WJRTJuTSxWj2hUxQ5tztL4YETFZ7wmt8mBvSAHV0pVHLhcTqmCK4kdgdn0zQZkAxaOEnZpy06llOZq2NyuG/Lc+MVRoFhD+tnQexpHINYaYCg1autuNLQNOXnTv81VTddafi9ULv6bPysJwhT82pP6lIveS3r13k70HpFsYMFNgx/GaI3+45/yuP+c1upZ2Y9iwqTyJHzkW4YG+7DE3blyrqE18+VKxYSy+kw4wRyZIyobjhPcCMN7ImNtLENFQ++vAtlkUP3En0X+sOWWqEOH5fIN0Qs+j5XnzP501GiBLtRBO71n8Kj5Dktub4XWctWdqf3eCNOiCyuj0g6d2eR4++Melx0nc+WnHRWxCXAEnlE7TTcjSTa99AU1jMugpPjtClOybe4u/SVu+5mFdFgndhoA7iNP9kkZtJG43JkxsPwk0iw0EKeaFdvI/LWkBrjPtXbvWMebfgXZ8pDxL3JGkOexCJ8h+WHup4rWCUICkSr/KNqYgmXVXIYXqyzrbmQYgW8Ayv71KZfW/6BOeJ+dIb8nSz9sZyTul4x+sD0cCcIhK1VWq5cMTnnZ396hz5XoXwGcpkSvrV84ma8v2GkWn04sbrhepGM8fUStEKg2iU7sxVQT9+IBJqoXcDa3xI7d2q4dKP1pV/jC06uXBD+ovHHRS6TnGENwwkTE+ysnmb+0ncA19d2uoKP/23AxxNwYWzTnkfR+BIMOMNCz5WlYdA6tdLCCwvDJwd5SccyOE4WWDVbmRs5dQxgP3+aJAJ5j49HpebJmL88Z3baufyojbzdckBcciMknHTM89QU1KbM5RZfDGYf0BOKV340k+iSgwpohJjcdU2KNDFXG59a4NW+njTAtBhD2pWvYgdNWX/3GFwp00ag84lho3RmjwqL6HA/l+1H00HfAR7sN489l8CcKMGdHlhTT7u7EPj9VlnClMIFyQjAAA","data:image/webp;base64,UklGRpoEAABXRUJQVlA4II4EAAAQEwCdASpkADwAPuFapk0opKMiLtdtURAcCWQAz7moNtfz4DNmMixqcEvYpHeK6vCxUg38WtZnVCAOHSkr60SZoxV3cmDUUy4IVI7QvizDSuDgjdP4TST9y3RS1WKwgwHC3hIlDUa6ad9kJmhFiKWE+W/mTMJ3iQ+tJ23vfvtqZDpD3PvbZkGa++SfBiSFY6f0pw8Y3WSjgWgSUUhZFQsWAAD+75K/NNTkKZ4/F7Mkz0xSEBgnauw7h8g6TMiwLs2luOWJjyNqNmZGqYJtSC1h/mffPDN66YemFtc0YB8qoqwI2iGaFsk5Y0FYEACcKINZyp2qsm+lzKy9VCG8nxvuTbndh89g5sW9pMTje1k/dwfOeZcP+K72iBsMEutsGchnvq1syksJ0mNASsPKaGgNhVDF/tkCVdltIa9bJKIKdfKfCKGJqgF8LmPAJSlvEHKlTKtM4KtyOBLMqyAFlU2i1TtkTtezDRy4F6+LViB8GPwKcywAejysXoiZX6J5HzpfqavX9BYAYAJK34/K0wv8xAAnCC3fIGywG4+ISqkM6h1pMxV7RW/zk9ahBgBgLqOlsd1pDYHJgX1aD21z8zAhCqqYxmY4CEA8ZnlRuCWnfeY6hZb7pbCH6mann0SXShWBDKawehrL2tCpkSgfaFDo+shu3yb/L1DGlh83wrZJASt3VO5tZI0EbfFGrb2/NMULCXnpDNUPOddJ9b1Qe436OltMdxzOvzg2Mjo/xbvvrl7/zP5mTi8k7YBzT05PGwsX9Mxb5pjjnTFxNy5GLhR0myj6WeTJSETAQ2g5A+McxIhhb9c/bAfDjBxCQbIKdDTIAvLbi25Pejd4yFzL03FYI3CGRIGYAU0ullYdnk9tZ2xBmzpRcaKvNHtTYxCfa/Wz3w2t+rkArZHgA9APXtJDlskc6aIq9G5OCdYtZsThrc+WCNaHw1odsffYEdDFu8Oyh8mYEuaG3adCX7x4S+bFBahObX1u/I3kUXxnghJ4ot5sMGlhag4FOs2C457JsPm32K0wXUeSCpBsnMXuiX6L5muMLwxb4s7IJYnjGKi4hbUM02DZsLBrybVUGMvFl2C86i/OoZ8m4/DnPfzqNaQyvMc7GrbLFWSsK3V1q5k+/VSQ8uwbS3G9McGvI3+YMTGyiUa5AYSWEQ9IImf6DT6J1/IcMk3cpAUGATXgM/O8CfqANt2pnEOHGAfgJnLZfjdftj0lPs6BgktNfnJxqPtYNfcOM22Wz/nnq+K2/STyKps+stobe9F+erTKuhU4AsixxXyOajkAhm9CjBSIOMDNHyrb/+7tsn8TWNc2x2b0p1SPoH3Csr+ZDpmrF+jiCArmL0eIyN71zwEArmqfs8eDgxmd9q+FxdRr6i69d9IfuGqiTqJyf1Kp651+tV+3Xqk7U543+x9VM+Pr42pkv5Z0JqKQF0iO67r9Ux4EjWS4aIH1tJPgqSG5b+6ca7m7ee4rBLk32rffna8zQ1wEvGQOYRXkmtapHAcsfJpoHddEoOVOBM+q/JZKk4ORsdtKVFqzjz+DUN1yLs9U3uAAAA==","data:image/webp;base64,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","data:image/webp;base64,UklGRnACAABXRUJQVlA4IGQCAADQDQCdASpkADgAPuFiqVAopSQjKlHNCRAcCWcA0QwLtduWRMJQNLvejT8RUh7m7iKGE5gymqmauFlZ34p1jHxyzQiyr3CEYYkkYi8VS8+mnDDCnw+WvqXCoq/5YYoGFMHDxaj2Dt1Lz0XhkCqEN/C2SLvYBJNnAAD+szmX4KneJA7nEHU7tPeEFppckjJwOu3q7KtchabC7l+wa/EzvrOvjzC/895PKyXrjLSRe6bpBGvM+3S+sCo+dvWiO3Mt6RKpDiQwBiRlOx8/agvqWuIM2mSy6hHQintUQBeUKqNYXpX/ga4cYluZaTSU5UfEu93LtVNsFJJ8AfttAxQ3zm9Yr2spdWZYom7NyErmnzRSiJR8LjVlHhkjCVb9gSUywB7dshdfEqrK2fkZ+UYCBANgObg8Oija4m7lzPhJVMvFKUIZUI+KxUBL2Yimub6Em0O3gbentxJRvFh59ynaCZSyvc/qwscTflYAcdtgFekFJAiSpitdxg7G9YjSzYG2fX0XdXm9eL8CntOZJmyCMJOpI1cD/+PBYPaxvRyEsUPLNlPJbDKJF/aJ3cgf+pJB3q4zKCwwN7E/5FDsKSXE6ya/IMdeXxCWkq7QVLNHIAjSJet6vdZPp4+mghKrAIOzVOyn2J26jqPJK0PpZjtyrRvPPrFk3P03QrGDBkbKUGutpUQRHMDQZoxQnFNljexc6oFd8GHIpdyoxHXxZaJ0JjibEaFUie/WkXe3dZuIl7yNLEoW5svMYmHyjvHsur5ZHRc6Y4V6An1XyzhFHj5DIRrZro3tG4n1z4ma41fsvvTuSc0AAAA=","data:image/webp;base64,UklGRsQFAABXRUJQVlA4ILgFAACQGgCdASpkADgAPuFipE0opaMiLbv8eRAcCWgAwjtaUvDVvw7enn4rKTn3HRONHcTtEvGdS3dHq/G9T659gdb6sJ7+b14Afb7Lq6tIBMDRDn5Cj16R9CSuCvy/jcV5kkYB+FEt7y2tE04tMq9tHO8U/pWABpYLZDIfy3CBCyozCWylNlABSEX8lg6wH2QRnyCLj96P824bzPx4N17L91Yv0P69I9uT7/tjxZObRNkO5mFHkjPb64xuIiIb5C25Ydx2sIAB6Dggl3DmsyMWv7WpNvPB46/y0aj8ZFlTAAD8rcqzNAIB/TSEy/8Ocy9WD4E2yVCqJ+wVD2xihpBEy+aq3EOiy+50o1/hHaNZGxOBasc4KhxAfdNElpfc2B5CIYWN0oS8W1BUtAi0kf9Eh24OrmaD8D8CencMP717HM1SjJqpnoroQ19uUA2/LspCqpmYENaDEt6XHBp4xhUxbl2vKrmDscpoNFYM4/aJdhSx71xygJ7ZgGlnSiSK7WK8w8mGsQ9lXi9zKy+i23lAiYOi3cAbJxo/Xj9O2ZU2JulMT/VwLrgVEY/zKAoWcyLfBE53Wehcxi0PelBA/+P/ZjgNOjvvmB7EaPcWiewGKic4e7kQ6bX9rGWJ3DxQq9TerhPFK5x4r5/X9Ps6lQ/2fvsqiHTyDOt9UUvi0l6Q/P375lLGpI25DgtjOsSJY8t6R8WzQmjq0++zUtT+cojm3jwlIAf/kDFm8G0G0nPWoSishQwZS11Jy/d54EklI5dPIP8NxCsaTtpuKd/uveYbilaSLfDELgH6GCLc9XOA9b0W7ZrfACKJXVhHZ+ab7+K9eQ7Dshazbbh0NEhMQQwAqxeg9U5wgbzBUtR6f85BAi29rlNtrxM/L6yVrxuSpnu7JzOTpn/amUbjprE5UBDlozvykM0O0aDgAyhPJ/S/tnzC0s8/nRQCTRd5GP0b5tMokzrOSsLthSMrQtRqs1N0RPDWy9y8tBVp6l0kLxvHGh4vuntLcxBeTGDTLpeb4/m3gHDs6wFD5a24L1P2kFlYvgNlwd0zY8qQMAam0C97cqbf/ijrFfsddENTxxXToefTNNXOcNkr3lgSRgS0F/mOxKHJ7aoDGcDyL710JGdzcfE43BFWsQP9Ql0fHIGEpRJX9InNCRZ3zs2lWW2mYSxp18PIrzDgZO+2yWB8Olh4z+YrwDu43FhA964bvzEthZet2LWCS5mY8tj+gnNchAY1EaZk4oE3O0aaleAlVdMDynd5R/Y5mZ+gw5DMz9yvBjM6OuAkvEQPSAgwbVd1JWoP/0TwUmF4CW4DjnpmC0YjGmd6YrZ3uy5w2o4p98KYWaVQQaavEFo6SePX34EW+JOUtmoN6oarvduspTxKAbA9CyHZnY0XUfjfqaQxLPKCxNSbtul4PEwDnse7K2R2ejd3+U+SIWjYz89PoXkkX0ZqyAkxnszW4NNlij5dIK7Dy0nULWASBDTyTNoYsTW/Sfm3ihy11joO+5dlarJiTbhOsMFf2oqUYZaK4j0vBsWF0MyN9uZvRhEp/vkxuSWjx/hThF/0O7TFZrKonlihkesZZQey9Qu6/A3vWcooJjFg3lEmO5Eq7k+gbgmuoHzGlqQI/QlUfIcRuA2Y/Ns3LxTRFsDDncYnSHjNSiaJ8AWeIREU9Be/0C6Zfv0h9Hw5zpWpsxqYY5ScTJk/CSaisfvkgTm7/hnp/5WpugYnHriQMKIWR2ckbafaHfTuOp4f3EBDTzeleZcYSknkBgsxMkWX5eo/uSTQa0k0ifYJao997OZ4FUJsFaGE4Z0uLtnvB8nxde0W42i5Qb6ve83nHT2B4I+zmb2YVRVemkQfGixvKSGZuqCEEInnrwQA2kdibBXfCjwNhQVxAC44eLsVQ02mHyRXOFcgd4cWHFUIt3rl+f55TzYJOfdzU87Lw3EQ0z/R4RJEkjM0s5kAAAA=","data:image/webp;base64,UklGRjYDAABXRUJQVlA4ICoDAACQDwCdASpkADgAPuFqrVAopiQxJuqKIBwJYwDJ5d0I9t2lvAxz34CGNvp1k0qE03yG8bnGjksNapvYU2ZaKfzgynhYhK7peCcQwAUOjwzHbVLYLi+lqWxCmfMDVLwh6KKBbDnLIttEsubfAWNXJemCYKgF06PL+lZfuQ2Yz+v5UTiyCAAAAP75P/Ow2p12Ecsas6mHAiSyGX9+XuX6VYLPAFllaKtUhl4gWvYsQqPNVYX59lEEvXVBIecUiKB3MhL58WpTpEsKcHO8cPT936fT3GM0BpN3mmYwVljXKZpcBUe0kV1jd1UzszyQaMLVLPxGKon5+4VXyNF2fVANYIxwmORynkDN1bX/GD+EidOsuV4h8HIwq+0UlSufLkK6CuydPZ9gktKFwCyRFz0b3rPESNjK7RidWQhkQArR//yt/p0H72qlj9a6NO6oqJe0TG2r/cZSWiO2Hm8Gd8aOfWXEjCuUxrWXn59TAoeyUHvLYWi2VzYaDrTF0qH6USSlXLhDTs56S5mG4lZAdSooKWRrB7s02JKXBJXsYkUiNuXfizPA+vioExe2xmBF8mWfVUIm6fgK122Icb6v3/bepJj2y4qz+AFLa1PT/LJj2/OiyrplvRswhXDzbORnwXko7+fJivvUkME22yaK0+Yv1DCdsBJv7BqGtPPuYtL8BcpNDePC2Lsxl4SJea2DtP03bwY9oS1GMIwad3nmuGPh29r9s0wMPyYZrBjaMTZXoklxIwkjBigJJTUHZ4T4yXkkJjayfKWtUkp1V1PlrxL0i5R6Qh/n1EFgH1DJAVQnkd0V7BOlX8dnWxeuz57GHfsO2jd5aWJe0sBHFCWrkwIWg9eH7kVV2A9PMHNzp3+xoYyDiJ8iTTnG9QUOCxrA5oP9sxvEtj+nJGNevkyBlf0PMBoity3XnF6b5eWZJvkDZLJ0xuV+lfzUeW6HHeG+qIC8pb8F48alQIXcPgvRmSwzDzzpHQuphuPOv5cjm1Oeo0Xt3p5/z7hstr/eL7j88Muv3eHxuGv5EUhMHuFsFZQichOeKwvYLbj4o/sAc6dJAqkBVY+PmzUqs0ZzoAA=","data:image/webp;base64,UklGRroDAABXRUJQVlA4IK4DAAAQEwCdASpkADgAPuFsqlCopiOuJdmcKcAcCUAZ4TLIWz0yDeX1+XvXls6VloskG/2wAuHeT5ofU5BKJfM1EIyLg5CSSAizw5v78IP9rs/2yKdFFPAvdSjvL9sh6z2NSgskEuYrjXCh1Z+zvLq+/UqqN+cdQhUju9aB41Z8t9zBe2+oPnJ7m8vlmXNfkt1IYl/izPgS2WuG5RPQoGRMTGGgoAD+9+0nANT/umn3p+OFDyxDD8EzG5rDIzeSOLg9nseJ1tA4GvXMB3LvFlgcOLoMopl/zt7uhxVkmdcEoKM3H/TFw4jaNcL5QpWnfWvSailPuQcagkeVMfXvlhmhUDD0Bnj1bq6P+um9rTJPyf/KWzj24cw8Qlg0vMusaqc1L+HMu1TGvGp+1mara1i2Nn8jsYdV7RxI9SeaqOwobqP+cCVGRGoHWlfA/53gKbYTZ3oxWuN2iDUZLVHFvLJ8mm6naxlbL7VtIQPrXBRAD2zPdQK31p+/AHvp3JsqJpuImj1x1vfjcEYcZeal/60mJ0N9NdywrgxXy2dQWtizmPqN7oMBR1h5nwBVErUV8GVT4dA/GHSmcXt5pz0EeppBhsHNFrN9P9shj6zjhEw53hmP+jgxQHMx9mmNO6dO6yJ0cFegZKN1t3TSywrjOyNXbA78LbX2irz2QQmLXT5Q5yIZ2oAg/OKIeiLwfVz1Qtbt+D/Ei9aQN4GN8JYegXl7R5Dne4zdHg0ryYD9PdWGOZsmedS6yywVktqLvSIdSci27sNMh32LWg9X0BmAjLjOfvi0tXRKlCeAGMoasy/MLfHqY8BXl/B44v6f47U+g0rMu+Y0/OtMxYBpzZr/V09xYJbFww3IvWoVACfi1Jaoe2VlgXdtIaZkmcljd4BMWaKmUmxbP3S99eDT/ojxqNt8QvdjbPy/sRLI40ssKmLNUw79Y4z2yVmcmqqEsh/UcN6hftFZo/bk8n0FURlz34lwCUmzNnaMb7ES+A8iOI0FyoPOdNlwE/viOyYgdO4lwcLou5hH5f1h1sQsNoGNFH+WrJY2IOP7a2N1bLMQuUL+Jz9ji14SINuNiGOfVst3swKRwAM06MWWdIg7bHruOz1dcjLzT0JYI4Us1Lq7EN13WhzQ8xfs3zh5illca9+Gz1dQnRajMh1VORsZFJY7UK5rZWyULOX3+nGfXU5opIgd4+ixSq0fJhpiTkSCpOwwHueu5+VHq/N264huy5C7YMnnrw3A00UdkakboPKfImMEgAA=","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,UklGRmADAABXRUJQVlA4IFQDAAAwEgCdASpkADgAPuFoqE+opiOiKBkskRAcCWMAyW3tiAbdrn/7KLLBw3Yudey+E210aMSBhMFAYYzr4JthiAE0DN+RCY/FbdosDDT26Wc2UCaMiZM3FlZrGaRUIF33EwAj+FQZi7LLo6mrxeeYxrI3KJsc24GAnkYoN/axlv46cyWynGmszMymrWhfO4wJ3qZ3Lobqf3ebQQcAAP7O1+zCfQ1jlKHI8p12ijUrB6dDFOMX93f+1rqqTgW/Uzj/XVllwjECYpBcp6kKQ09yU1Yvm+qL2PkC+2kGH6N7XprZMD/p3ytq5Zj7jGgWCALw9jVTtuUv4ECrEa3+Epv5jzTNb+As/5XuXQJ/eA9vV5b4gH3TCgiu25rOeTyyEUzgx5inkLDet3mEhyJ+ffxZrY50oV1cPT2s6EIewGdWP6ibzys12Wjp2owh73MTyVZct5jH6/VXgbmQE4S23z3UQ4JDYgKEzoeEGZE/CvjvsBPGI3X8AVlVf2sHIIO+qypE/5ExZw8JfOGTMI1sNk0IGy3tkSvxoMx0I2jAOPYYYMHqCoWqDXvYcLlvlPWLLb8EnIqbb5JWpWrm0awMnMH66XAiwt9FinYT1Q01SAqHKdzLJIzplZT8fWVMoWB8Jo4qU4CNNJRo5CcuikAok4loie2JQZ7RHlO02zepnP+Un7GUE1RS81UWl3jY18qqAs0qV+e57gEfPEL/w1mPajiaRlj9DHYu50ET8LZpztrbVC+UJA87OhMztAM4t3sK6OjEAmuGYuYQsyDU9m8Lw0Yxnic+Upnw9m9AgcRoBosks0yCT36p34lfkkYyVqznPYZgDyocRWSN3XdepLdxlz3P5lnkLco20ERnQWvx+4kVZreWcw1WBS8Zhpuv5MxyrKMLFXGfRT1SiEdl1P6v+v6om+aWecofEPdpwNJmUZkM3wDmPewWVJ9qrnrb66FCPuNkQ7/MFEq6d+09Nut3IAz2MZvuGO5mdy5OE9faoABCpf6GYvFk1mippFximIonioD7b7in198ykRHJ3HR4k3cm9k0zwv3oAO2JBhuXltAlR3mTEXsYjilBahjsOXKJ5clmrNfP5UDpuAuZjVKpwvZdX5fq5wsnD2fzkqgax6xa74vLy/BAAAA="]}
})();

/* Three visible slots from the original carousel, with a fourth slot behind the arc. */
(()=>{
  'use strict';
  const deck=$('.mentor-deck'),teachers=$$('[data-mentor]'),ask=$('#mentor-inquiry');
  const index=$('.mentor-position'),total=teachers.length;
  $('span',index).textContent=String(total).padStart(2,'0');
  index.style.setProperty('--mentor-count',total);
  let focus=teachers.findIndex(el=>el.getAttribute('aria-pressed')==='true'),drag,swiped=false;
  function mentor(n,quiet=false){
    focus=(n+teachers.length)%teachers.length;
    const active=teachers[focus],name=active.dataset.mentor;
    teachers.forEach((button,i)=>{
      const slot=(i-focus+total+1)%total-1;
      button.dataset.slot=String(slot);
      button.inert=slot===2;
      button.tabIndex=slot===2?-1:0;
      button.setAttribute('aria-label',button.dataset.mentor+(slot===0?'，咨询教学安排':'，转到中间'));
    });
    choose('[data-mentor]',active);
    ask.dataset.teacher=name;
    $('span',ask).textContent='咨询'+name+'的教学安排';
    $('b',index).textContent=String(focus+1).padStart(2,'0');
    index.setAttribute('aria-label',name+'，第 '+(focus+1)+' 位，共 '+total+' 位导师');
    index.style.setProperty('--position',focus);
    if(!quiet){
      lySound('sweep');
      if(!motion.matches)ask.animate([{transform:'translateY(8px)',opacity:.35},{transform:'none',opacity:1}],{duration:290,easing:'ease-out'});
    }
  }
  teachers.forEach((b,i)=>{
    b.addEventListener('click',e=>{
      if(swiped&&e.detail){swiped=false;return}
      if(i===focus)ask.click();
      else mentor(i);
    });
    b.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      mentor(focus+(e.key==='ArrowLeft'?-1:1));
      teachers[focus].focus({preventScroll:true});
    });
  });
  deck.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary)return;
    swiped=false;
    const el=e.target.closest('[data-mentor]')||deck;
    drag={start:e.clientX,y:e.clientY,id:e.pointerId};
    el.setPointerCapture(e.pointerId);
  });
  // A horizontal flick belongs to this carousel. Letting it start browser
  // momentum here can consume the next tap on the consultation link.
  deck.addEventListener('touchmove',e=>{
    if(!drag||!e.cancelable||e.touches.length!==1)return;
    const finger=e.touches[0];
    const dx=Math.abs(finger.clientX-drag.start);
    if(dx>9&&dx>Math.abs(finger.clientY-drag.y))e.preventDefault();
  },{passive:false});
  deck.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.start;
    if(!swiped&&Math.abs(e.clientY-drag.y)>Math.abs(dx)+5){drag=null;return}
    if(Math.abs(dx)>9)swiped=true;
    if(swiped&&!motion.matches){
      deck.classList.add('dragging');
      deck.style.setProperty('--pan',Math.max(-65,Math.min(dx*.53,65))+'px');
    }
  });
  const clear=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(e.type==='pointerup'&&Math.abs(e.clientX-drag.start)>30){
      swiped=true;mentor(focus+(e.clientX>drag.start?-1:1));
    }
    drag=null;
    deck.classList.remove('dragging');
    deck.style.removeProperty('--pan');
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(type,clear);
  $('#prev-mentor').onclick=()=>mentor(focus-1);
  $('#next-mentor').onclick=()=>mentor(focus+1);
  mentor(Math.max(0,focus),true);
})();

/* One sliding highlight per segmented control. Keep native button focus and details semantics. */
(()=>{
  'use strict';
  const ease='cubic-bezier(.17,.77,.17,1)';
  function segmented(group,selector,activate){
    const buttons=$$(selector,group);
    function align(){
      const picked=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
      group.style.setProperty('--choice-x',picked.offsetLeft+'px');
      group.style.setProperty('--choice-width',picked.offsetWidth+'px');
    }
    buttons.forEach((button,i)=>{
      button.addEventListener('click',()=>{
        if(button.getAttribute('aria-pressed')==='true')return;
        choose(selector,button);align();activate(button);lySound('sweep');
      });
      button.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        const n=buttons.length;
        const next=buttons[e.key==='Home'?0:e.key==='End'?n-1:(i+n+(e.key==='ArrowRight'?1:-1))%n];
        next.focus({preventScroll:true});next.click();
      });
    });
    align();const sizing=new ResizeObserver(align);
    for(const b of buttons)sizing.observe(b);
  }
  function enter(el,index,from=16){
    if(motion.matches)return;
    for(const a of el.getAnimations())if(a.id==='enter')a.cancel();
    el.animate([{opacity:.06,transform:'translate3d(0,'+from+'px,0)'},{opacity:1,transform:'none'}],
      {duration:465,delay:index*62,easing:ease,fill:'backwards',id:'enter'});
  }
  const faq=$$('#faq .faq-list details');
  faq.forEach((item,i)=>{
    const number=document.createElement('small');
    number.textContent=String(i+1).padStart(2,'0');
    number.setAttribute('aria-hidden','true');
    $('summary',item).prepend(number);
    item.addEventListener('toggle',()=>{
      if(!item.open)return;
      for(const peer of faq)if(peer!==item&&peer.open)peer.open=false;
    });
  });
  segmented($('#faq .option-strip'),'[data-faq-type]',button=>{
    const topic=button.dataset.faqType;
    let index=0;
    faq.forEach(item=>{
      const match=topic==='all'||topic===item.dataset.topic;
      item.hidden=!match;
      if(!match)item.open=false;
      else enter(item,index++,10);
    });
  });
  const final=$('.last h2');
  const look=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    if(!motion.matches){
      $$('.last h2 span').forEach((span,i)=>span.animate([
        {opacity:.32,clipPath:'inset(0 0 96% 0)',transform:'translateY(25px)'},
        {opacity:1,clipPath:'inset(-12% -8% -12% -8%)',transform:'none'}
      ],{duration:675,delay:i*140,easing:ease,fill:'backwards'}));
    }
    look.disconnect();
  },{threshold:.26});
  look.observe(final);
})();
