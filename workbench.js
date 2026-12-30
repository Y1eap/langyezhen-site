'use strict';

// The selectors, the captions, and the lightbox use the same ordered walkthrough.
const deskButtons = $$('[data-desk]');
const shotControls = $$('[data-shot]');
const screenImage = $('#screen');
const screenName = $('#screen-name');
const screens = [
  ...shotControls.map(button => ({
    key:button.dataset.shot,
    source:button.dataset.source,
    title:button.closest('[data-section]').dataset.section + ' · ' + $('span',button).textContent,
    text:document.getElementById(button.getAttribute('aria-controls')).textContent
  })),
  {key:'exchange',source:'assets/release/desks/exchange.jpg',title:'剪辑台 · 打包工程',text:'「文件」中选择「打包工程」。可以连同素材一起保存，也可以只保存可编辑工程。带上素材会包含原文件中未剪入的部分。'}
];
let selected = 0;
let screenAnimation;
// Deep links may choose another capture before the gallery comes into view.
function loadFirstCapture(){
  if(!screenImage.hasAttribute('src'))screenImage.src=screenImage.dataset.initial;
  screenImage.loading='eager';
}
if('IntersectionObserver' in window){
  const approach=new IntersectionObserver(([e])=>{
    if(e.isIntersecting){loadFirstCapture();approach.disconnect()}
  },{rootMargin:'480px 0px'});
  approach.observe($('#features'));
}else loadFirstCapture();
function selectFeature(button) {
  const group = button.closest('.feature-list');
  const index = shotControls.indexOf(button);
  const direction = Math.sign(index-selected);
  const changed = index !== selected;
  selected = index;
  for (const item of deskButtons) {
    const panel = document.getElementById(item.getAttribute('aria-controls'));
    panel.hidden = panel !== group;
    item.setAttribute('aria-pressed',panel === group);
  }
  const groupShots = $$('[data-shot]',group);
  $('#shot-count').textContent = String(groupShots.indexOf(button)+1).padStart(2,'0') + ' / ' + String(groupShots.length).padStart(2,'0');
  for (const control of groupShots) {
    const active = control === button;
    control.setAttribute('aria-expanded',active);
    document.getElementById(control.getAttribute('aria-controls')).hidden = !active;
  }
  const {key,title,source} = screens[index];
  screenName.textContent = title;
  screenImage.alt = title;
  if (!changed) {loadFirstCapture();return;}
  screenImage.src = source;
  screenImage.loading='eager';
  if (changed && !motion.matches && screenImage.animate) {
    screenAnimation?.cancel();
    screenAnimation=screenImage.animate([{transform:'translateX('+direction*16+'px) scale(1.025)',opacity:.56},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.18,.76,.17,1)'});
  }
}
function advanceFeature(increment) {
  const list=$$('[data-shot]',$('.feature-list:not([hidden])'));
  const current=list.findIndex(b=>b.getAttribute('aria-expanded')==='true');
  selectFeature(list[(current+increment+list.length)%list.length]);
}
$('#shot-back').addEventListener('click',()=>advanceFeature(-1));
$('#shot-forward').addEventListener('click',()=>advanceFeature(1));
$('.feature-grid').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  advanceFeature(e.key==='ArrowLeft'?-1:1);
  if(e.target.closest('[data-shot]'))shotControls[selected].focus({preventScroll:true});
});
for (const control of shotControls) control.addEventListener('click',() => selectFeature(control));
deskButtons.forEach((button,i) => {
  const group = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click',() => {
    selectFeature($('[data-shot][aria-expanded=true]',group));
    if(location.protocol==='file:')return;
    const url=new URL(location.href);
    if(url.searchParams.get('desk')!==button.dataset.desk) {
      url.searchParams.set('desk',button.dataset.desk);
      history.replaceState(history.state,'',url);
    }
  });
  button.addEventListener('keydown',e => {
    if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? deskButtons.length-1 :
      (i + (e.key === 'ArrowRight' ? 1 : -1) + deskButtons.length) % deskButtons.length;
    deskButtons[j].focus();
    deskButtons[j].click();
  });
});

const lightbox = $('#lightbox');
const frame = $('#big-frame');
const large = $('#large');
const zoomControl = $('#larger');
let showing = 0;
function magnify(enabled,atX=.5,atY=.5) {
  const displayWidth = Math.max(frame.clientWidth*1.5,Math.min(large.naturalWidth,frame.clientWidth*3.5));
  frame.style.setProperty('--zoom',displayWidth+'px');
  frame.classList.toggle('expanded',enabled);
  zoomControl.setAttribute('aria-pressed',enabled);
  $('span',zoomControl).textContent = enabled ? '适应窗口' : '放大查看';
  frame.scrollLeft = frame.scrollWidth*atX-frame.clientWidth/2;
  frame.scrollTop = frame.scrollHeight*atY-frame.clientHeight/2;
}
function showScreen(index) {
  showing = (index + screens.length) % screens.length;
  const {title,key,text,source} = screens[showing];
  large.src = source;
  large.alt = title;
  $('#shot-title').textContent = title+' · 1.1.94';
  $('#image-tip').textContent = text;
  $('#pages').textContent = (showing+1)+' / '+screens.length;
  if (!lightbox.open) lightbox.showModal();
  magnify(false);
}
// Swiping changes the image only in fit mode. Zoomed content scrolls normally.
let stillDrag,ignoreTap=false;
frame.addEventListener('pointerdown',e=>{
  stillDrag=null;ignoreTap=false;
  if(e.pointerType!=='touch'||!e.isPrimary||frame.classList.contains('expanded'))return;
  stillDrag={id:e.pointerId,x:e.clientX,y:e.clientY};
});
frame.addEventListener('touchmove',e=>{
  if(!stillDrag||!e.cancelable||e.touches.length!==1)return;
  const finger=e.touches[0],dx=Math.abs(finger.clientX-stillDrag.x);
  if(dx>9&&dx>Math.abs(finger.clientY-stillDrag.y)*1.25)e.preventDefault();
},{passive:false});
frame.addEventListener('pointercancel',()=>{stillDrag=null});
frame.addEventListener('pointerup',e=>{
  if(stillDrag?.id!==e.pointerId)return;
  const dx=e.clientX-stillDrag.x,dy=e.clientY-stillDrag.y;
  stillDrag=null;
  if(Math.abs(dx)>38&&Math.abs(dx)>1.4*Math.abs(dy)){
    ignoreTap=true;
    showScreen(showing+(dx<0?1:-1));
    window.lySound?.('sweep');
  }
});
frame.addEventListener('click',e=>{
  if(!ignoreTap||!e.detail)return;
  e.stopImmediatePropagation();ignoreTap=false;
},true);
$('#zoom').addEventListener('click',() => showScreen(selected));
$('#prev-shot').addEventListener('click',() => showScreen(showing-1));
$('#next-shot').addEventListener('click',() => showScreen(showing+1));
for (const trigger of $$('[data-view]')) {
  trigger.addEventListener('click',()=>showScreen(screens.findIndex(item => item.key === trigger.dataset.view)));
}
zoomControl.addEventListener('click',() => magnify(!frame.classList.contains('expanded')));
large.addEventListener('click',e => {
  const r = large.getBoundingClientRect();
  const width = Math.min(r.width, r.height * large.naturalWidth / (large.naturalHeight || 1));
  const height = Math.min(r.height, r.width * large.naturalHeight / (large.naturalWidth || 1));
  magnify(!frame.classList.contains('expanded'),
    .5+(e.clientX-r.left-r.width/2)/(width||r.width),.5+(e.clientY-r.top-r.height/2)/(height||r.height));
});
lightbox.addEventListener('keydown',e => {
  if (frame.classList.contains('expanded') || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
  e.preventDefault();
  showScreen(showing + (e.key === 'ArrowRight' ? 1 : -1));
});

// These are editable local examples. Nothing entered here is submitted.
const examples = {
  mix: { seconds:15, min:5, max:60, step:5,
    text:n => '把导入的游戏镜头剪成约 ' + n + ' 秒的卡点混剪。用最精彩的操作开场，让动作落点对齐音乐重拍。保留关键游戏音效，让最后一个镜头在鼓点上收住。' },
  story: { seconds:45, min:15, max:120, step:5,
    text:n => '把这段对局剪成约 ' + n + ' 秒的实战教学。先展示结果，再回到关键操作前，慢放并标出时机。保留解说原意，字幕跟随口播。' },
  intro: { seconds:5, min:2, max:15, step:1,
    text:n => '用现有素材做一段 ' + n + ' 秒的片头。从局部特写拉开，在重拍上定格并带出标题，结尾衔接正文。文字、画面和音效分轨保留。' }
};
const duration = $('#seconds');
const instruction = $('#prompt');
let example = examples.mix;
function writeExample() {
  $('output[for="seconds"]').textContent = duration.value + ' 秒';
  instruction.value = example.text(duration.value);
  instruction.dispatchEvent(new Event('input'));
}
function resetExample() {
  Object.assign(duration,{ min:example.min, max:example.max, step:example.step, value:example.seconds });
  writeExample();
}
for (const button of $$('[data-command]')) {
  button.addEventListener('click',() => {
    choose('[data-command]',button);
    example = examples[button.dataset.command];
    resetExample();
  });
}
duration.addEventListener('input',writeExample);
$('#reset').addEventListener('click',resetExample);
resetExample();


// Homepage shortcuts can introduce any of the workspaces directly.
const deskName = new URLSearchParams(location.search).get('desk');
const requested = deskButtons.find(button => button.dataset.desk === deskName);
if (requested) requested.click();
if(deskName==='canvas')selectFeature($('[data-shot=canvas]'));

