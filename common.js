'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 740px)');
// Local file navigation omits the referrer. Preserve the explicit destination.
if (location.protocol === 'file:') {
  for (const link of $$('a[href="tools.html"]')) link.hash = 'home';
}
function choose(selector, current) {
  for (const node of $$(selector)) node.setAttribute('aria-pressed', node === current);
}

// Every request goes to the same, local contact view.
const contact = $('#contact');
const inquiries = {
  course:'添加微信，备注「AI 实战课」，咨询课程和报名安排。',
  basic:'添加微信，备注「基础课程」，咨询 988 元基础课程。',
  advanced:'添加微信，备注「高级陪跑」，咨询 4 对 1 教学安排。高级陪跑费用为 1988 元。',
  download:'添加微信，备注「朗夜帧剪辑台」，咨询安装问题或会员权益。'
};
const clientInfo=$('#client-info');
const pcLink=$('#pc-link');
pcLink.value=$('#installer').href;
clientInfo.addEventListener('close',()=>{pcLink.hidden=true});
$('#trial-link').addEventListener('click',()=>clientInfo.close());
function showDownloads(){
  closeMenu();
  if (!clientInfo.open) clientInfo.showModal();
}
for(const trigger of $$('[data-download]'))trigger.addEventListener('click',showDownloads);
for (const trigger of $$('[data-inquiry]')) {
  trigger.addEventListener('click', () => {
    closeMenu();
    const reason = trigger.dataset.inquiry || 'download';
    const teacher = trigger.dataset.teacher;
    $('#contact-help').textContent = teacher
      ? '添加微信，备注「高级陪跑」，咨询' + teacher + '老师的教学安排。高级陪跑提供 4 对 1 指导，费用为 1988 元。'
      : inquiries[reason];
    contact.showModal();
  });
}
const wechatField = $('#wechat');
contact.addEventListener('close',()=>wechatField.setSelectionRange(0,0));
wechatField.addEventListener('click', () => {
  wechatField.select();
  requestAnimationFrame(()=>{
    if (contact.open && document.activeElement===wechatField)
      wechatField.setSelectionRange(0,wechatField.value.length);
  });
});
for (const dialog of $$('dialog')) {
  dialog.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) return dialog.close();
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
}
for (const button of $$('[data-copy]')) {
  const field = document.getElementById(button.dataset.copy);
  const label = $('span',button);
  const original = label.textContent;
  let timer;
  const reset = () => {
    clearTimeout(timer);
    label.textContent = original;
  };
  button.closest('dialog')?.addEventListener('close',reset);
  field.addEventListener('input',reset);
  button.addEventListener('click',async () => {
    reset();
    if (!field.value.trim()) {
      field.focus();
      label.textContent = '请先输入指令';
    } else {
      try {
        await navigator.clipboard.writeText(field.value);
        label.textContent = '已复制';
      } catch {
        // Clipboard permission may be unavailable in local files and in-app browsers.
        if(field===pcLink)field.hidden=false;
        field.focus({ preventScroll:true });
        field.select();
        field.setSelectionRange(0, field.value.length);
        label.textContent = '已选中，请手动复制';
      }
    }
    timer = setTimeout(reset,2500);
  });
}

// Native anchors keep back/forward, focus and mobile menu navigation in sync.
const menu = $('#menu');
const header = $('#mast');
const nav = $('#nav');
const navLayout=matchMedia('(max-width:1050px)');
const navShade=document.createElement('div');
navShade.className='menu-shade';
navShade.setAttribute('aria-hidden','true');
navShade.hidden=true;
header.after(navShade);
const links = $$('#nav a[href^="#"]');
const sections = links.map(a => $(a.hash));
const progressLine = $('#timeline');
function setMenu(expanded) {
  nav.classList.toggle('open', expanded);
  navShade.hidden=!expanded;
  document.documentElement.classList.toggle('menu-open',expanded);
  if(expanded)nav.scrollTop=0;
  menu.setAttribute('aria-expanded', expanded);
  menu.setAttribute('aria-label', expanded ? '收起导航' : '展开导航');
}
function closeMenu() {
  if (nav.classList.contains('open')) setMenu(false);
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open) (links.find(a=>a.hasAttribute('aria-current'))||links[0])?.focus({preventScroll:true});
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) closeMenu();
});
document.addEventListener('focusin', e => {
  if (!header.contains(e.target)) closeMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
navLayout.addEventListener('change',closeMenu);
window.addEventListener('pageshow',closeMenu);
window.addEventListener('hashchange',closeMenu);
let currentSection = -1;
let sectionTops = [];
let navHeight = 0, pageHeight = 0;
function highlightSection(position) {
  if (position === currentSection) return;
  links.forEach((link,i) => {
    if (position===i) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  currentSection = position;
}
nav.addEventListener('click',e => {
  if (e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const index = links.indexOf(e.target.closest('a'));
  if (index>=0) highlightSection(index);
});
function measurePage() {
  const y = scrollY;
  navHeight = header.offsetHeight;
  pageHeight = document.documentElement.scrollHeight;
  sectionTops = sections.map(section => section.getBoundingClientRect().top + y);
  updatePage();
}
function updatePage() {
  const anchor = scrollY + navHeight + Math.min(162,innerHeight * .21);
  let position = 0;
  sectionTops.forEach((top,i) => {
    if (top <= anchor) position = i;
  });
  if (scrollY + innerHeight >= pageHeight-3) position = sections.length-1;
  highlightSection(position);
  header.classList.toggle('in-motion',scrollY>20);
  if (progressLine) progressLine.style.transform = 'scaleX(' +
    Math.max(0,Math.min(1,scrollY / Math.max(1,pageHeight - innerHeight))) + ')';
}
function onFrame(fn) {
  let frame = 0;
  return () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; fn(); });
  };
}
// Avoid measuring every section during touch scrolling. Layout changes (including
// expanded cases and FAQ answers) are independent of the page's scroll position.
const scheduleLayout = onFrame(measurePage);
const schedulePage = onFrame('ResizeObserver' in window ? updatePage : measurePage);
addEventListener('scroll',schedulePage,{passive:true});
addEventListener('resize',scheduleLayout);
motion.addEventListener('change',schedulePage);
if ('ResizeObserver' in window) {
  const layout = new ResizeObserver(scheduleLayout);
  for (const node of [document.body, header, ...sections]) layout.observe(node);
}
measurePage();

const tiles = $$('#films .film');
const visibleFilms = () => tiles.filter(tile => tile.dataset.filtered !== 'true');

// Attach media only after a play request. Stop both playback and buffering on exit.
const player = $('#player');
const video = $('video',player);
const quality = $('#quality');
const info = $('#film-info');
const chapters = [
  [0,"从顶部进入创作台，选「自动模式」。"],
  [3.25,"放入自己的素材，按需添加参考片。"],
  [7.25,"选好成片类型，点「一键出片」即可开始。"],
  [11.5,"在「击杀秀专区」放入录像，自动精选高光。"],
  [15.25,"填写选题，选「开始写稿」。"],
  [19.5,"在素材库找角色图、皮肤和语音。"],
  [23.5,"在剪辑台选中片段，打开「AI 字幕」。"],
  [27.5,"从素材里选一帧，生成横版和竖版封面。"]
];
const chapter = $('#chapter');
const chapterNames = ["进入创作台","添加素材","一键出片","击杀秀","口播写稿","游戏素材","时间线字幕","横竖封面"];
chapters.forEach(([time],i) => chapter.add(new Option(String(i+1).padStart(2,'0') + '  ' + chapterNames[i],String(time))));
const stepPreviews = [1.48,4.86,9.73,14.15,17.24,22.3,26.57,30.78];
chapter.addEventListener('change',() => {
  if (activeFilm !== 'studio' || !video.duration) return;
  // Paused visitors want to read the featured control. In playback, start just after the cut.
  video.currentTime = video.paused ? stepPreviews[chapter.selectedIndex] : Number(chapter.value)+.31;
  updateCaption();
});
video.addEventListener('seeked',updateCaption);
let activeFilm = '';
let filmNote = '';
let request = 0;
let sourceQuality = '';
let pendingSeek = null;
let preferLite = false;
let wantsPlayback = false;
let bufferTimer, hintTimer;
const attempted = new Set();
const feedback = $('.play-feedback',player);
const action = $('#play-action');
const filmNav = $('.film-nav',player);
function setNote(text) {
  if (info.textContent !== text) info.textContent = text;
}
function updateCaption() {
  if (activeFilm !== 'studio' || video.error || !player.open) return;
  let index = 0;
  chapters.forEach(([when],i) => { if (video.currentTime >= when) index = i; });
  if (chapter.selectedIndex !== index) chapter.selectedIndex = index;
  setNote('0' + (index + 1) + '　' + chapters[index][1]);
}
function defaultQuality() {
  const net = navigator.connection;
  const slow = (!net && mobile.matches) || net?.saveData || ['slow-2g','2g','3g'].includes(net?.effectiveType)
    || (net?.downlink > 0 && net.downlink < (activeFilm === 'main-promo' ? 2.25 : 1.6));
  return preferLite || slow || mobile.matches || matchMedia('(pointer:coarse)').matches ? '540' : '720';
}
function currentPosition() {
  return pendingSeek ?? (video.currentTime || 0);
}
function message(text, label = '', handler = null) {
  feedback.hidden = !text;
  $('#play-state').textContent = text;
  action.hidden = !handler;
  action.textContent = label;
  action.onclick = handler;
}
function clearWait() {
  clearTimeout(hintTimer);
  clearTimeout(bufferTimer);
  message('');
}
function useLite() {
  preferLite = true;
  quality.value = 'auto';
  loadSource('540',currentPosition(),!video.paused);
}
function buffering() {
  if (!player.open || video.paused || video.ended || video.error) return;
  clearWait();
  const id = request;
  const waiting = () => id===request && player.open && !video.paused && !video.ended &&
    !video.error && video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA;
  hintTimer = setTimeout(()=>{
    if (waiting()) message(currentPosition() > 0 ? '正在缓冲…' : '正在加载…');
  },240);
  bufferTimer = setTimeout(()=>{
    if (!waiting()) return;
    if (sourceQuality !== '540' && !attempted.has('540')) {
      if (quality.value === 'auto') useLite();
      else message('正在缓冲','切到流畅',useLite);
    } else {
      message('网络较慢','重试',()=>loadSource(sourceQuality,currentPosition(),true));
    }
  },sourceQuality === '540' ? 5500 : currentPosition() > 0 ? 1350 : 2500);
}
function startPlayback() {
  const id = request;
  clearWait();
  wantsPlayback = true;
  video.play().catch(error=>{
    if (id !== request || error.name === 'AbortError' || video.error || !player.open) return;
    wantsPlayback = false;
    clearWait();
    message('浏览器已暂停播放','点击播放',startPlayback);
  });
}
function playFrom(position) {
  if (video.error) return loadSource(sourceQuality,position,true);
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) video.currentTime = position;
  else pendingSeek = position;
  startPlayback();
}
function loadSource(level, position = 0, play = true) {
  clearWait();
  const id = ++request;
  sourceQuality = level;
  wantsPlayback = play;
  attempted.add(level);
  quality.options[0].textContent = '自动 · ' + level + 'P';
  pendingSeek = position;
  const folder = level === '720' ? '720/' : '';
  const suffix = level === '540' ? '-lite' : '';
  video.onloadedmetadata = () => {
    if (id !== request || !player.open) return;
    if (pendingSeek > 0) video.currentTime = Math.min(pendingSeek,video.duration);
    pendingSeek = null;
    if (activeFilm === 'studio') { chapter.disabled = false; updateCaption(); }
  };
  video.preload = play ? 'auto' : 'metadata';
  video.setAttribute('fetchpriority','high');
  // Distinguish the corrected master from copies cached by in-app browsers.
  const revision = activeFilm === 'main-promo' ? '?v=149335' : '';
  video.src = 'https://langyezhen.cn/media/' + folder + activeFilm + suffix + '.mp4' + revision;
  if (play) startPlayback();
  else video.load();
}
function showFilm(key) {
  const demo = key === 'studio';
  const mainPromo = key === 'main-promo';
  const shortPromo = key === 'editor-promo';
  const tile = tiles.find(t => t.dataset.film === key);
  const limited = tile?.dataset.max === '720';
  const hd = quality.querySelector('[value="1080"]');
  if (limited && quality.value === '1080') quality.value = 'auto';
  hd.disabled = hd.hidden = limited;
  player.dataset.shape = tile?.dataset.shape || '';
  const name = demo ? '实机演示' : mainPromo ? '剪辑台宣传片' : shortPromo ? '剪辑台宣传短片' : $('.caption b',tile).textContent;
  filmNote = demo ? '实机操作 · 无声' : mainPromo ? '朗夜帧剪辑台 · 00:49' : shortPromo ? '朗夜帧剪辑台 · 00:27' :
    $('.caption small',tile).textContent + ' · ' + $('.duration',tile).textContent;
  activeFilm = key;
  attempted.clear();
  player.classList.toggle('demo',demo);
  $('#player-title').textContent = name;
  setNote(filmNote);
  $('#chapter-select').hidden = !demo;
  chapter.disabled = true;
  chapter.selectedIndex = 0;
  filmNav.hidden = demo || !tiles.length;
  player.dispatchEvent(new CustomEvent('filmchange',{detail:key}));
  // Reuse only a decoded still. A separate full-size poster competes with the first frames.
  const still = demo ? $('.bonus-photo img, #product img') :
    tile ? $('img',tile) : $('#spot-play[data-film="'+key+'"] picture:last-child img');
  if (!player.dataset.shape && still?.complete && still.naturalWidth && still.currentSrc) video.poster = still.currentSrc;
  else video.removeAttribute('poster');
  if (!player.open) player.showModal();
  player.scrollTop = 0;
  loadSource(quality.value === 'auto' ? defaultQuality() : quality.value);
}
for (const b of $$('[data-film]')) b.addEventListener('click',() => showFilm(b.dataset.film));
function changeFilm(delta) {
  const films = visibleFilms();
  if (!films.length || filmNav.hidden) return;
  const index = films.findIndex(el => el.dataset.film === activeFilm);
  const start = index<0 && delta<0 ? 0 : index;
  showFilm(films[(start + delta + films.length) % films.length].dataset.film);
}
$('#previous').addEventListener('click',()=>changeFilm(-1));
$('#next').addEventListener('click',()=>changeFilm(1));
quality.addEventListener('change',()=>{
  attempted.clear();
  if (quality.value === 'auto') preferLite = false;
  const level = quality.value === 'auto' ? defaultQuality() : quality.value;
  attempted.add(level);
  if (level !== sourceQuality || video.error) loadSource(level,currentPosition(),!video.paused);
  else if (!video.paused && video.readyState<3) buffering();
});
video.addEventListener('timeupdate',updateCaption);
video.addEventListener('waiting',buffering);
video.addEventListener('playing',()=>{
  clearWait();
  if (activeFilm === 'studio') updateCaption();
});
video.addEventListener('play',()=>{ if (!video.paused) wantsPlayback = true; });
video.addEventListener('pause',()=>{
  // A failed request also pauses the element. Keep the visitor's intent across fallback.
  if (video.error || !video.paused) return;
  wantsPlayback = false;
  clearWait();
});
video.addEventListener('error',()=>{
  if (!player.open || !activeFilm || !video.error || !video.getAttribute('src')) return;
  clearWait();
  const fallback = ['720','540'].find(q=>!attempted.has(q));
  if (fallback) {
    quality.value = 'auto';
    if (fallback === '540') preferLite = true;
    loadSource(fallback,currentPosition(),wantsPlayback);
    return;
  }
  message('视频加载失败','重新加载',()=>{
    attempted.clear();
    loadSource(sourceQuality,currentPosition(),true);
  });
});
player.addEventListener('close',()=>{
  if (player.open) return;
  ++request;
  clearWait();
  activeFilm = '';
  wantsPlayback = false;
  pendingSeek = null;
  video.pause();
  video.onloadedmetadata = null;
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.preload = 'none';
  video.load();
});

// Do not restore a playing or buffering video when going back from another page.
addEventListener('pagehide', () => {
  closeMenu();
  if (player.open) player.close();
  video.pause();
});

// Fetch the actual picture sources only when the section is close. A native
// lazy image alone can still fetch all twenty cards at once on mobile.
(() => {
  const nearby = new Set();
  const blockers = [...document.querySelectorAll('#player,#screening')];
  const watch = 'IntersectionObserver' in window ? new IntersectionObserver(records => {
    for (const item of records) {
      if (item.isIntersecting) nearby.add(item.target);
      else nearby.delete(item.target);
    }
    drain();
  }, {rootMargin:'96px 120px'}) : null;
  function drain() {
    if (document.hidden || blockers.some(el => el.open)) return;
    for (const el of nearby) {
      watch?.unobserve(el);
      if (el.dataset.near) {
        // A course or feature selected in the meantime has priority.
        if (!el.hasAttribute('src')) {
          const source=el.closest('picture')?.querySelector('source[data-nearset]');
          if (source) {
            source.srcset=source.dataset.nearset;
            delete source.dataset.nearset;
          }
          el.src=el.dataset.near;
        }
        delete el.dataset.near;
      } else el.classList.add('scene-ready');
    }
    nearby.clear();
  }
  for (const el of document.querySelectorAll('img[data-near],.agent-surface')) {
    if (watch) watch.observe(el);
    else nearby.add(el);
  }
  document.addEventListener('visibilitychange',drain);
  blockers.forEach(el=>el.addEventListener('close',drain));
  drain();
})();
