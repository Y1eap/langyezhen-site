// Keep the native player, including iOS's video-only full-screen mode.
const filmFull = $('#film-full');
const canExpand = (document.fullscreenEnabled && video.requestFullscreen) || video.webkitEnterFullscreen;
let fullHint;
function syncExpansion() {
  const isCase = tiles.some(tile=>tile.dataset.film===activeFilm);
  player.classList.toggle('case-mode',isCase);
  filmFull.hidden = !canExpand || !mobile.matches || !isCase;
  filmFull.disabled = video.readyState < HTMLMediaElement.HAVE_METADATA;
  clearTimeout(fullHint);
  filmFull.lastChild.data = '全屏';
}
mobile.addEventListener('change',syncExpansion);
player.addEventListener('filmchange',syncExpansion);
video.addEventListener('loadedmetadata',syncExpansion);
video.addEventListener('emptied',syncExpansion);
filmFull.addEventListener('click',async()=>{
  try {
    if (document.fullscreenEnabled && video.requestFullscreen) {
      await video.requestFullscreen();
      if (document.fullscreenElement === video && video.videoWidth > video.videoHeight && screen.orientation?.lock) {
        // Return to the device's natural orientation when the browser exits fullscreen.
        try { await screen.orientation.lock('landscape'); } catch {}
      }
    } else video.webkitEnterFullscreen();
  } catch {
    filmFull.lastChild.data = '请横屏';
    fullHint = setTimeout(syncExpansion, 2500);
  }
});

// Connect specific choices in a finished piece to the corresponding course topic.
const lessons = {
  'main-promo':[1,16,'留意粉色小球的镜头怎样进入剪辑台，再看剪辑指令对应到哪一段素材。'],
  'editor-promo':[1,1,'从输入一句剪辑要求开始，看画面怎样切到预览和时间线。'],
  'studio-film':[8,25,'留意片尾的扭转转场，文字怎样收进光圈，再带出金属标志。'],
  ever:[7,33,'从桥上的俯拍切到近景，等伞抬起来，人物才露脸。试着数数这里留了几拍。'],
  identity:[8,2,'看标志从平面翻到立体方块，再想想怎样把两种形态接在一起。'],
  taiji:[6,0,'片头先让光线划过画面，再让角色和标题依次出现。'],
  duo:[7,3,'留意两位角色换场时，贴纸、色块和人物是怎样接上节拍的。'],
  resonance:[8,5,'只用黑、白和几何形状，观察画面怎样从聚合变成碎裂。'],
  pop:[7,3,'看看贴纸和歌词落下的顺序，人物切换时，上一拍的色块还留了多久？'],
  twins:[6,9,'上下两幅画面分别用冷暖色区分角色，留意两道光怎样同时带出人物。'],
  delta:[7,15,'留意画面上下的黑边。视野收窄后，下一段高光从哪里接进来？'],
  huanzhen:[8,16,'从单幅画面退到整面作品墙，观察每一排画面的移动方向。'],
  beat:[7,3,'对照下方的波形，看看大字的出现、停顿和下一次切画分别落在哪一拍。'],
  versus:[3,4,'片头把两队分到红蓝两侧。比赛开始前，观众从哪些画面知道了对阵关系？'],
  qiao:[6,1,'跟着飞过画面的卡片，看它怎样带出角色和片名。'],
  parallel:[7,8,'左右两段素材并排播放，看看人物转身和画面翻转各自落在哪一拍。'],
  club:[8,8,'看深色数据面板如何过渡到亮色背景，手机和界面分别在什么时候出现。'],
  wyvern:[8,14,'从大字和头像切到角色海报时，留意前景与背景的移动速度。'],
  jungle:[4,19,'同一张底图上，关键词依次出现。试着把这一页拆成几个分镜。'],
  support:[8,18,'从角色展示转向片名时，看看画面怎样换色，标题又是从哪一层出现的。'],
  type:[8,4,'背景压暗后，观察文字的颜色、大小和位置怎样引导视线。'],
  challenge:[3,0,'先亮出 30 天的挑战目标，再切到实战，让观众知道接下来要看什么。']
};
const insight = $('.watch-point');
const jumpToLesson = $('#point-lesson');
player.addEventListener('filmchange',({detail:key})=>{
  const cue = lessons[key];
  insight.hidden = !cue;
  if (!cue) return;
  const row = $('#lesson-'+cue[0]);
  $('#point-copy').textContent = cue[2];
  const point = '00:'+String(cue[1]).padStart(2,'0');
  $('#point-replay span').textContent = '回看 '+point;
  $('#point-replay').setAttribute('aria-label','从 '+point+' 回看剪辑看点');
  jumpToLesson.href = '#'+row.id;
  jumpToLesson.textContent = '相关课程 · '+$('h3',row).textContent;
});
jumpToLesson.addEventListener('click',()=>{
  player.close();
  const row = $(jumpToLesson.hash);
  row.focus({preventScroll:true});
});

$('#point-replay').addEventListener('click',()=>{
  const cue=lessons[activeFilm];
  if (!cue || !player.open) return;
  playFrom(cue[1]);
});
