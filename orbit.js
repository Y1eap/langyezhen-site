/* Scatter a three-dimensional shell of particles along the emblem's two cut planes.
   The solid is always the brand photograph. No shader is needed for the first paint. */
(() => {
  const home=$('#home'),touch=$('#touch-core'),hint=$('#touch-hint'),render=$('#render');
  const air=$('#air'),dust=$('#dust'),photo=$('#core'),ctx=air.getContext('2d');
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const tau=Math.PI*2, rand=Math.random;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,cx,cy,radius,ratio,visible=true,covered=false,handle=0,prev=0;
  let pointerX=0,pointerY=0,x=0,y=0,spread=0,velocity=0,angle=0,turn=0;
  let pin=false,grab=null,lastRelease=0,wasDragged=false,drawGL=null,glFailed=false;
  const stars=Array.from({length:390},()=>[rand()*2-1,rand()*2-1,rand(),rand(),rand()*tau]);
  const field=Array.from({length:4400},(_,i)=>{
    const u=rand()*2-1, l=Math.sqrt(1-u*u), t=i*2.399963;
    return [l*Math.cos(t),u,l*Math.sin(t),rand()];
  });
  function resize(){
    w=home.clientWidth;h=home.clientHeight;
    ratio=Math.min(window.devicePixelRatio||1,1.5,1920/w,1200/h);
    cx=render.offsetLeft;cy=render.offsetTop-render.clientHeight*.069;
    radius=render.clientWidth*.265;
    air.width=Math.round(w*ratio);air.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
    dust.width=Math.min(1900,Math.round(render.clientWidth*1.5*ratio));dust.height=Math.round(dust.width/1.5);
  }
  function renderer(){
    const gl=dust.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl)return null;
    const vs=`#version 300 es
    precision highp float;
    uniform float phase,spin,tm,pointScale;
    uniform vec2 aim;
    out vec4 shade;
    float hash(float f){return fract(sin(f)*43758.5453);}
    void main() {
      float id=float(gl_VertexID),seed=hash(id*.07931),dust=hash(id*.39007);
      float q=2.*fract(id*.618033989)-1.;
      float az=id*.017631+seed*.012;
      vec3 n=vec3(cos(az)*sqrt(1.-q*q),q,sin(az)*sqrt(1.-q*q));
      float d=(n.y-.386*n.x);
      float layer=d>.409?1.:(d<-.274?-1.:0.);
      float edge=min(abs(d-.409),abs(d+.274));
      float band=1.-smoothstep(.0,.075,edge);
      float spark=step(.972,dust);
      float split=phase*(1.+.045*sin(tm*1.9));
      vec3 p=n*(.995+(seed-.5)*(.016+.055*phase));
      p.xy+=vec2(-.08,.212)*layer*split;
      float plume=pow(seed,13.)*phase;
      p+=vec3((dust-.5)*1.65,(hash(id)-.5)*.6,(dust-.5)*.5)*plume;
      float a=spin+layer*phase*.11+phase*.021*sin(tm*.94+id);
      p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
      float b=aim.y*.28*phase;
      p.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*p.yz;
      float rim=pow(1.-min(1.,abs(p.z)),2.);
      float facing=smoothstep(-.32,.2,p.z);
      float light=clamp(.21+p.y*.35-p.x*.3+rim*.48,0.,1.);
      vec3 silver=vec3(.71,.74,1.)*(.32+.82*light);
      vec3 color=mix(vec3(.38,.22,1.),silver,step(.001,abs(layer)));
      color=mix(color,vec3(.83,.62,1.),band);
      color=mix(color,vec3(1.,.95,1.),spark*.78);
      float alpha=(.13+.38*dust+.49*band)*(.18+.82*facing)*(.68+.32*sin(tm*1.1+id))*(1.-plume*.64);
      shade=vec4(color,alpha);
      float lens=4.8/(5.-p.z*.64);
      gl_Position=vec4((p.xy*vec2(.353,.53))*lens+vec2(.0,.091),0.,1.);
      gl_PointSize=pointScale*(.98+1.2*dust+1.35*spark)*lens;
    }`;
    const fs=`#version 300 es
    precision mediump float;
    in vec4 shade;
    out vec4 frag;
    void main(){
      vec2 v=gl_PointCoord-vec2(.5);
      float a=(1.-smoothstep(.03,.25,dot(v,v)))*shade.a;
      frag=vec4(shade.rgb*a,a);
    }`;
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    const at=name=>gl.getUniformLocation(program,name);
    const phase=at('phase'),spin=at('spin'),tm=at('tm'),scale=at('pointScale'),aim=at('aim');
    return time=>{
      gl.viewport(0,0,dust.width,dust.height);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(phase,spread);gl.uniform1f(spin,angle);gl.uniform1f(tm,time);
      gl.uniform1f(scale,clamp(dust.width/1440,.8,1.6));gl.uniform2f(aim,x,y);
      gl.drawArrays(gl.POINTS,0,w<700?41500:79500);
    };
  }
  function cpuCloud(){
    const a=Math.cos(angle),b=Math.sin(angle);
    ctx.save();ctx.translate(cx,cy);
    for(const [u,v,z,k] of field){
      const d=v+.386*u,layer=d<-.409?-1:d>.274?1:0;
      const f=radius*(.99+.034*k)*(4.8/(5-(z*a+u*b)*.64));
      const px=(u*a-z*b+Math.pow(k,11)*.12*Math.sin(3*angle+u*21))*f;
      const py=(v+layer*.23*spread)*f;
      ctx.fillStyle=layer?'#d1ceff':'#925fff';
      ctx.globalAlpha=spread*(.2+k*.7);
      ctx.fillRect(px,py,1+k,1+k);
    }
    ctx.restore();
  }
  function ambient(time){
    ctx.clearRect(0,0,w,h);
    const col=ctx.createRadialGradient(cx+x*radius*.7,cy+y*radius*.65,0,cx+x*radius*.7,cy+y*radius*.65,radius*1.55);
    col.addColorStop(0,'rgba(156,131,255,'+(.025+Math.abs(x)*.054+spread*.13)+')');
    col.addColorStop(1,'rgba(114,94,255,0)');
    ctx.fillStyle=col;ctx.fillRect(0,0,w,h);
    const count=w<700?166:stars.length;
    for(let i=0;i<count;i++){
      const [dx,dy,k,z,phi]=stars[i];
      let a=dx*2.08+.065*Math.sin(time*.35+phi);
      let b=dy*(.19+1.22*k*k)-a*.39+.07*Math.cos(phi+time*.48);
      const gap=Math.sqrt(a*a+b*b);
      if(gap<.99 || gap>2.25)continue;
      const pull=Math.exp(-4*((x-a)*(x-a)+(y-b)*(y-b)));
      a+=.16*pull*(a-x)+x*.052*z; b+=.16*pull*(b-y)+y*.065*z;
      const size=(.5+1.38*z)*(1+pull+spread*.5);
      ctx.globalAlpha=(.12+.48*z)*(.72+.28*Math.cos(time*1.2+phi))*(1-k*.48);
      ctx.fillStyle=k<.38?'#c0a5ff':'#edeaff';
      ctx.fillRect(cx+a*radius,cy+b*radius,size,size);
    }
    ctx.globalAlpha=1;
  }
  let previousSpread=0,restoredAt=null;
  function material(t){
    // Share just the change in opacity with the ring renderer.
    const value=Math.round(t*1000)/1000;
    if(value===previousSpread)return;
    previousSpread=value;
    photo.style.opacity=String(1-value*.965);
    render.dispatchEvent(new CustomEvent('orbspread',{detail:value}));
  }
  function draw(now){
    handle=0;
    if(!visible||covered||document.hidden||reduced.matches||scrollY>=h-navHeight-1)return;
    const dt=clamp((now-prev)/1000,.001,.04);
    const scroll=clamp(scrollY/h);
    if(!grab&&spread<.007&&scroll<.03&&now-prev<30){wake();return}
    prev=now;
    const time=now/1000;
    x+=(pointerX-x)*(1-Math.exp(-5.4*dt));y+=(pointerY-y)*(1-Math.exp(-5.4*dt));
    render.style.setProperty('--x',(x*11)+'px');render.style.setProperty('--y',(y*9)+'px');
    if(restoredAt!==null&&Math.abs(scrollY-restoredAt)>18)restoredAt=null;
    const goal=grab||pin||now<lastRelease?1:restoredAt!==null?0:clamp((scroll-.08)*2.45);
    velocity+=((goal-spread)*106-velocity*18)*dt;
    spread=clamp(spread+velocity*dt);
    if(!grab)turn+=dt*.31*spread;
    angle+=(turn-angle)*(1-Math.exp(-8*dt));
    ambient(time);
    if(spread>.002){
      if(!drawGL&&!glFailed){
        try{drawGL=renderer()}catch{glFailed=true}
        if(!drawGL)glFailed=true;
      }
      if(drawGL)drawGL(time);else cpuCloud();
    }
    const t=spread*spread*(3-2*spread);
    dust.style.opacity=String(drawGL?t:0);
    material(t);
    if(grab||pin||spread>.002||goal>.002||Math.abs(pointerX-x)+Math.abs(pointerY-y)>.004)wake();
    else {dust.style.opacity='0';material(0);ctx.clearRect(0,0,w,h)}
  }
  function wake(){if(!handle && visible && !document.hidden && !reduced.matches)handle=requestAnimationFrame(draw)}
  function lock(on){
    wake();
    pin=on;touch.setAttribute('aria-pressed',String(pin));
    restoredAt=pin?null:scrollY;
    $('span',hint).textContent=pin?'还原标志':'拖动标志，探索粒子';
    if(!pin)lastRelease=0;
  }
  function toggle(){
    lock(!pin);
    lySound(pin?'scatter':'gather');
    turn+=.56;
  }
  touch.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    touch.setPointerCapture(e.pointerId);
    grab={id:e.pointerId,px:e.clientX,start:turn};wasDragged=false;
    wake();
    lySound(pin?'gather':'scatter');
  });
  touch.addEventListener('pointermove',e=>{
    if(!grab||grab.id!==e.pointerId)return;
    const dx=e.clientX-grab.px;
    if(Math.abs(dx)>6)wasDragged=true;
    turn=grab.start+dx/Math.max(80,radius)*2.2;
  });
  function release(e){
    if(!grab||grab.id!==e.pointerId)return;
    if(wasDragged&&!pin)lastRelease=performance.now()+520;
    grab=null;
  }
  touch.onpointerup=touch.onpointercancel=touch.onlostpointercapture=release;
  touch.onclick=e=>{
    if(e.detail===0)toggle();else if(!wasDragged)lock(!pin);
    wasDragged=false;
  };
  hint.onclick=toggle;
  touch.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();lock(true);turn+=e.key==='ArrowRight'?.48:-.48;lySound('hover');
    }
  };
  addEventListener('keydown',e=>{if(e.key==='Escape'&&pin)lock(false)});
  home.addEventListener('pointermove',e=>{
    wake();
    pointerX=clamp((e.clientX-cx)/Math.max(radius,1),-1.5,1.5);
    pointerY=clamp((e.clientY+scrollY-cy)/Math.max(radius,1),-1.5,1.5);
  },{passive:true});
  home.addEventListener('pointerleave',()=>{pointerX=pointerY=0;wake()});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(home);
  // An anchor can put the last pixels of the hero behind the fixed masthead.
  // Do not compile a shader for that hidden strip. Resume on real re-entry.
  addEventListener('scroll',()=>{if(scrollY<h-navHeight-1)wake()},{passive:true});
  document.addEventListener('visibilitychange',wake);
  const covers=new MutationObserver(()=>{covered=!!$('dialog[open]');if(!covered)wake()});
  for(const dialog of $$('dialog'))covers.observe(dialog,{attributes:true,attributeFilter:['open']});
  dust.addEventListener('webglcontextlost',e=>{e.preventDefault();drawGL=null;glFailed=true});
  dust.addEventListener('webglcontextrestored',()=>glFailed=false);
  reduced.addEventListener('change',()=>{lock(false);grab=null;spread=velocity=0;render.style.removeProperty('--x');render.style.removeProperty('--y');material(0);dust.style.opacity='0';resize();wake()});
  addEventListener('resize',onFrame(resize));
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(render);
  resize();wake();
})();
