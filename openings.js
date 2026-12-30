(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {create,choices}=window.LYIntro;
const {toggleSaved,isSaved}=window.LYReel;
const host=$('ident'),seek=$('seek'),movie=$('media'),list=$('list'),params=new URLSearchParams(location.search);
const toggles=[...document.querySelectorAll('[data-group]')];
const byId=id=>choices.find(x=>x.id===id);
const ids=(params.get('list')||'').split(',');
const shared=choices.filter(x=>ids.includes(x.id));
const all=choices.filter(x=>x.study).concat(choices.filter(x=>!x.study));
const groups={studies:choices.filter(x=>x.study),new:[byId('o'),...choices.slice(7,15)],first:choices.slice(1,7),saved:[]};
const originalGroup=x=>x.study?'studies':groups.new.includes(x)?'new':'first';
const photos=['assets/show-o.jpg','assets/show-a.jpg','assets/show-b.jpg','assets/show-c.jpg','assets/show-d.jpg','assets/show-e.jpg','assets/show-f.jpg','assets/show-g.jpg','assets/show-h.jpg','assets/show-i.jpg','assets/show-j.jpg','assets/show-k.jpg','assets/show-l.jpg','assets/show-m.jpg','assets/show-n.jpg','assets/show-01.jpg','assets/show-02.jpg','assets/show-03.jpg','assets/show-04.jpg','assets/show-05.jpg','assets/show-06.jpg','assets/show-07.jpg','assets/show-08.jpg','assets/show-09.jpg','assets/show-10.jpg','assets/show-11.jpg','assets/show-12.jpg'];
let cur=byId(params.get('intro'))||shared[0]||byId('09');
if(shared.length&&!shared.includes(cur))cur=shared[0];
let fromShare=!!shared.length,group=fromShare?'saved':originalGroup(cur);
let player,playing=false,reel=false,held=true,t=0,base=0,rate=1,timer,raf,buffer,tag=0,copyTimer;
const num=n=>String(n).padStart(2,'0');
const rowFor=new Map();
for(const item of all){
  const row=document.createElement('div');row.className='pick-row';
  const b=document.createElement('button');b.className='take';
  b.innerHTML='<img alt="" width="176" height="99" src="'+photos[choices.indexOf(item)]+'"><span><b><i>'+item.id.toUpperCase()+'</i>'+item.title+'</b><small>'+(item.id==='09'?'官网当前':item.en)+' · '+(item.ms/1000).toFixed(2)+'s</small></span>';
  b.setAttribute('aria-label','播放 '+item.id.toUpperCase()+' '+item.title);
  b.onclick=()=>select(item,true,false,true);
  const heart=document.createElement('button');heart.className='mark';
  heart.innerHTML='<svg><use href="#favorite"/></svg>';
  heart.onclick=()=>toggleSaved(item.id);
  row.append(b,heart);list.append(row);rowFor.set(item,{row,b,heart});
}
function mediaState(){
  $('play').setAttribute('aria-label',playing?'暂停':t>=1?'重播':'播放');
  $('screening').setAttribute('aria-label',playing?'暂停开场':t>=1?'重播开场':'播放开场');
  $('action').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4 20 12 6 20Z');
  $('all').setAttribute('aria-pressed',String(reel));
  $('all').querySelector('span').textContent=reel?'停止连播':'连播本组';
}
function updateList(){
  const favs=all.filter(x=>isSaved(x.id));
  groups.saved=fromShare?all.filter(x=>shared.includes(x)):favs;
  const items=groups[group];
  const groupButton=toggles.find(b=>b.dataset.group==='saved');
  groupButton.firstChild.textContent=fromShare?'片单 ':'收藏 ';
  $('count').textContent=groups.saved.length;
  $('empty').hidden=items.length!==0;
  $('curation').hidden=group!=='saved'||!items.length;
  $('curation-note').textContent=fromShare?'收到的片单':'我的收藏';
  $('share').hidden=location.protocol==='file:';
  $('save').setAttribute('aria-pressed',String(isSaved(cur.id)));
  $('save').querySelector('span').textContent=isSaved(cur.id)?'已收藏':'收藏';
  $('position').textContent=num(items.indexOf(cur)+1)+' / '+num(items.length);
  $('all').disabled=!items.length;$('prev').disabled=$('next').disabled=items.length<=1;
  for(const b of toggles)b.setAttribute('aria-pressed',String(b.dataset.group===group));
  for(const [item,{row,b,heart}] of rowFor){
    row.hidden=!items.includes(item);
    b.setAttribute('aria-pressed',String(item===cur));
    row.classList.toggle('active',cur===item);
    const marked=isSaved(item.id);
    heart.setAttribute('aria-label',(marked?'取消收藏 ':'收藏 ')+item.id.toUpperCase()+' '+item.title);
    heart.setAttribute('aria-pressed',String(marked));
  }
  const subset=group==='saved'&&items.includes(cur)?'&list='+items.map(x=>x.id).join(','):'';
  $('launch').href='index.html?intro='+cur.id+'&review=1'+subset;
  if(location.protocol!=='file:'){
    const url=new URL(location.href);
    url.searchParams.set('intro',cur.id);
    if(fromShare&&subset)url.searchParams.set('list',items.map(x=>x.id).join(','));else url.searchParams.delete('list');
    url.searchParams.delete('play');
    history.replaceState(null,'',url);
  }
}
function focusChoice(){
  const {row}=rowFor.get(cur);
  if(!row||row.hidden||innerWidth<=1000)return;
  const r=row.getBoundingClientRect(),b=list.getBoundingClientRect();
  if(r.top<b.top)list.scrollTop+=r.top-b.top-4;
  if(r.bottom>b.bottom)list.scrollTop+=r.bottom-b.bottom+4;
}
function draw(value){
  t=value;
  if(playing&&player.paint)player.paint(value);else player.seek(value);
  $('elapsed').textContent=(value*cur.ms/1000).toFixed(2);
  seek.value=String(Math.round(value*1000));seek.style.setProperty('--progress',(value*100)+'%');
  seek.setAttribute('aria-valuetext',$('elapsed').textContent+' 秒');
}
function pause(cancel=true){
  clearTimeout(timer);cancelAnimationFrame(raf);player?.pause?.();
  if(cancel)reel=false;
  playing=false;mediaState();
}
function run(now){
  if(!playing)return;
  const p=player.progress?player.progress():Math.min(1,Math.max(0,(now-base)*rate/cur.ms));
  draw(p);
  if(t<1)raf=requestAnimationFrame(run);
  else{
    const items=groups[group],i=items.indexOf(cur);
    if(reel&&i!==-1&&i<items.length-1){
      pause(false);
      timer=setTimeout(()=>select(items[i+1],true,true),640);
    }else pause();
  }
}
function play(){
  clearTimeout(timer);cancelAnimationFrame(raf);
  if(t>=1||held)draw(0);
  held=false;playing=true;
  player.play?.(rate);base=performance.now()-t*cur.ms/rate;
  mediaState();raf=requestAnimationFrame(run);
}
function mount(at,go,continuous){
  pause();player?.destroy();clearTimeout(buffer);
  const version=++tag;reel=continuous;
  $('buffering').hidden=true;
  player=create(host,cur.id);
  draw(at);mediaState();
  const media=player.canvas;
  function notice(){
    if(version!==tag)return;
    $('buffering').hidden=false;
    $('buffering').textContent=media.error?'载入失败，点此重试':'正在加载镜头…';
  }
  if(media.tagName==='VIDEO'){
    media.addEventListener('error',notice,{once:true});
    buffer=setTimeout(notice,440);
  }
  player.ready.then(()=>{
    if(version!==tag)return;
    clearTimeout(buffer);
    if(media.error){notice();return}
    $('buffering').hidden=true;
    if(!playing)draw(t);
  });
  if(go)play();
}
function select(item,go=false,continuous=false,raise=false){
  if(!item)return;
  cur=item;held=!go;
  updateList();focusChoice();
  $('badge').textContent=cur.id.toUpperCase();$('title').textContent=cur.title;
  $('description').textContent=cur.desc;$('duration').textContent=(cur.ms/1000).toFixed(2);
  $('refs').querySelectorAll('a').forEach(a=>a.remove());
  for(const [name,href] of cur.refs){
    const el=document.createElement('a');
    el.textContent=name;el.href=href;el.rel='noopener noreferrer';el.target='_blank';$('refs').append(el);
  }
  if(raise&&innerWidth<=1000&&movie.getBoundingClientRect().top<0)movie.scrollIntoView({block:'start',behavior:'instant'});
  mount(go?0:cur.cover,go,continuous);
}
function step(delta){
  const items=groups[group];if(items.length<2)return;
  const i=items.indexOf(cur);
  select(items[(i+items.length+delta)%items.length],true);
}
for(const b of toggles)b.onclick=()=>{
  if(group===b.dataset.group)return;
  pause();group=b.dataset.group;
  if(group!=='saved')fromShare=false;
  updateList();list.scrollTop=0;
  const items=groups[group];
  if(!items.length)return;
  if(items.includes(cur)){focusChoice();return}
  select(items[0]);
};
addEventListener('pickchange',()=>{
  const i=groups[group].indexOf(cur);
  updateList();
  if(group==='saved'&&!groups.saved.includes(cur)){
    pause();
    if(groups.saved.length)select(groups.saved[Math.max(0,Math.min(i,groups.saved.length-1))]);
  }
});
$('save').onclick=()=>toggleSaved(cur.id);
$('share').onclick=async()=>{
  const items=groups.saved;if(!items.length)return;
  const url=new URL(location.href);
  url.search='';url.searchParams.set('intro',(items.includes(cur)?cur:items[0]).id);
  url.searchParams.set('list',items.map(x=>x.id).join(','));
  try{
    await navigator.clipboard.writeText(url.toString());
    $('share').textContent='链接已复制';
    clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('share').textContent='复制片单链接',1900);
  }catch{window.prompt('复制这份片单链接',url.toString())}
};
function toggle(){
  if(player.canvas.error){select(cur,true);return}
  if(playing||reel)pause();else play();
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('play').onclick=$('screening').onclick=toggle;
$('all').onclick=()=>{if(reel)return pause();select(groups[group][0],true,true,true)};
seek.oninput=()=>{held=false;pause();draw(Number(seek.value)/1000);mediaState()};
$('speed').onclick=()=>{
  rate=rate===1 ? .5 : 1;
  $('speed').textContent=rate+'×';
  $('speed').setAttribute('aria-label',rate===1?'切换到半速播放':'切换到原速播放');
  if(playing){
    base=performance.now()-t*cur.ms/rate;
    if(player.canvas.tagName==='VIDEO')player.canvas.playbackRate=rate;
  }
};
function size(){
  player?.resize();
  $('large').setAttribute('aria-label',document.fullscreenElement||movie.classList.contains('max')?'退出全屏':'全屏观看');
}
$('aspect').onclick=()=>{
  const isPhone=movie.classList.toggle('portrait');
  $('aspect').setAttribute('aria-pressed',String(isPhone));
  $('aspect').setAttribute('aria-label',isPhone?'切换为横屏':'切换为竖屏');
  $('still').src=isPhone?'assets/show-phone.jpg':'assets/show-landing.jpg';
  held=false;mount(t,playing,reel&&playing);
};
$('large').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  if(movie.classList.contains('max')){movie.classList.remove('max');return size()}
  try{await movie.requestFullscreen()}catch{movie.classList.add('max');size()}
};
document.addEventListener('fullscreenchange',size);
addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='Escape'&&movie.classList.contains('max')){movie.classList.remove('max');size()}
  if(e.target===seek&&e.key.startsWith('Arrow'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    if(list.contains(e.target))rowFor.get(cur).b.focus({preventScroll:true});
  }else if(e.code==='Space'&&!e.repeat&&!e.target.closest('a,#all,#speed,#large,#aspect,#save,#share,.mark,[data-group]')){
    e.preventDefault();toggle();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
select(cur,params.get('play')==='1'&&!matchMedia('(prefers-reduced-motion:reduce)').matches);
new ResizeObserver(size).observe(host);
})();
