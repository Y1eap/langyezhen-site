/* The entrance and the comparison player use this same time-sampled renderer.
   No remote textures, videos, fonts or third-party runtime are required. */
(()=>{
'use strict';
const choices=[
  {id:'a',title:'水银涟漪',en:'Liquid silver',ms:2260,cover:.49,desc:'一滴银光落下，水面绕着字标起伏。最后一圈涟漪展开，露出整页。',refs:[['React Bits · Liquid Chrome','https://www.reactbits.dev/backgrounds/liquid-chrome'],['Awwwards · Amaterasu','https://www.awwwards.com/inspiration/mask-reveal-page-transition-amaterasu']]},
  {id:'b',title:'星尘聚字',en:'Particle type',ms:2470,cover:.435,desc:'光点从纵深汇成「朗夜帧」，再沿斜向轨迹散开，落到首页的粒子球上。',refs:[['React Bits · Particle Rays','https://www.reactbits.dev/backgrounds/particle-rays'],['MotionSites · Motion','https://motionsites.org/motion']]},
  {id:'c',title:'光幕开启',en:'Stage light',ms:2050,cover:.51,desc:'一道冷白色光线从中间点亮，照出品牌字标。上下光幕拉开，首页入场。',refs:[['Aceternity UI · Lamp','https://ui.aceternity.com/components/lamp-effect'],['Aceternity UI · SVG Mask','https://ui.aceternity.com/components/svg-mask-effect']]},
  {id:'d',title:'首帧时间码',en:'First frame',ms:2140,cover:.445,desc:'剪辑标尺从白底上滑过，播放头停在第一秒。时间码定格，直接切到作品。',refs:[['Awwwards · Grace AI Studio','https://www.awwwards.com/inspiration/preloader-grace-ai-studio'],['MotionSites · Motion','https://motionsites.org/motion']]},
  {id:'e',title:'日蚀',en:'Eclipse',ms:2360,cover:.55,desc:'一束光沿暗面掠过，在边缘形成光晕。镜头后退，光环与首页球体对齐。',refs:[['Uiverse · Halo','https://uiverse.io/uiverse-astronaut/curly-bear-53'],['Awwwards · Focus Industries','https://www.awwwards.com/inspiration/intro-animation-focus-industries']]},
  {id:'f',title:'流光折射',en:'Spectral silk',ms:2110,cover:.43,desc:'细密的光丝像丝绸一样穿过画面，色散折射出字标，再顺着光带划开首页。',refs:[['Aceternity UI · Raindrop Shader','https://ui.aceternity.com/components/raindrop-shader'],['MotionSites · Motion','https://motionsites.org/motion']]}
];
const {PI,sin,cos,abs,hypot,pow,sqrt,min,max,round,exp}=Math, tau=PI*2;
const cap=n=>min(1,max(0,n));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const sm=(a,b,x)=>smooth(cap((x-a)/(b-a)));
const out=(a,b,x)=>1-pow(1-cap((x-a)/(b-a)),3);
const font='"PingFang SC","Microsoft YaHei","Noto Sans SC","Heiti SC",Arial,sans-serif';
function create(host,id){
  const choice=choices.find(v=>v.id===id)||choices[0];
  const canvas=document.createElement('canvas');
  canvas.className='ly-ident';
  canvas.setAttribute('aria-hidden','true');
  host.replaceChildren(canvas);
  const c=canvas.getContext('2d',{alpha:true});
  let W=0,H=0,S=0,R=0,portrait=false,T=0,seed=37,particles;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const stars=Array.from({length:370},()=>[rand()-.5,rand()-.5,rand(),rand()]);
  const grad=(g,...stops)=>{
    stops.forEach(([i,col])=>g.addColorStop(i,col));return g;
  };
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  const fill=color=>rect(color,-W/2,-H/2,W,H);
  function soft(x,y,w,h,color,a=1,rotate=0){
    if(w<=0||h<=0||a<.002)return;
    c.save();c.translate(x,y);c.rotate(rotate);c.scale(w,h);
    c.globalAlpha*=cap(a);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.36,color+'8a');g.addColorStop(1,color+'00');
    rect(g,-1,-1,2,2);
    c.restore();
  }
  function spark(x,y,k,a=1){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=cap(a);
    soft(x,y,155*k,7*k,'#7965ed',.74);
    soft(x,y,90*k,35*k,'#755af6',.78);
    soft(x,y,40*k,15*k,'#e6deff');
    soft(x,y,9*k,8*k,'#fffaff');
    c.restore();
  }
  function sky(time,opacity=1){
    c.save();
    for(const [x,y,n,d] of stars){
      const size=.5+d*d*1.7;
      c.globalAlpha=cap((.08+.45*n*n)*(.77+.23*sin(time*15+d*58))*opacity);
      rect('#e1d6ff',x*W+10*cos(time*3+d*147),y*H+sin(time*5+n)*5,size,size);
    }
    c.restore();
  }
  function letters(word,x,y,size,space,weight,color,style=font){
    c.font=weight+' '+size+'px '+style;
    c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;
    if('letterSpacing' in c){
      c.letterSpacing=space+'px';c.fillText(word,x+space*.5,y);c.letterSpacing='0px';
    }else{
      let spans=[...word].map(l=>c.measureText(l).width+space);
      let pen=x-(spans.reduce((s,k)=>s+k,0)-space)/2;
      [...word].forEach((l,i)=>{c.fillText(l,pen+(spans[i]-space)/2,y);pen+=spans[i]});
    }
  }
  function brand(a,size,space,x=0,y=0,sub=false){
    if(a<.001)return;
    c.save();c.translate(x,y);c.globalAlpha*=cap(a);
    const steel=grad(c.createLinearGradient(0,-size*.55,0,size*.66),[0,'#ecebff'],[.35,'#ffffff'],[.67,'#ebe8fa'],[1,'#b3a2e1']);
    letters('朗夜帧',0,sub?-size*.14:0,size,space,650,steel);
    if(sub)letters('LANGYEZHEN',0,size*.70,size*.147,size*.083,540,'#dfdaf8','Arial,sans-serif');
    c.restore();
  }
  function aperture(t,aspect=1,angle=0){
    if(t<=0)return;
    const r=R*t/aspect;
    c.save();c.rotate(angle);c.scale(1,aspect);c.globalCompositeOperation='destination-out';
    const g=grad(c.createRadialGradient(0,0,0,0,0,max(1,r)),[0,'#000'],[.91,'#000'],[1,'#0000']);
    rect(g,-r,-r,r*2,r*2);
    c.restore();
  }
  function fade(t){
    if(t<=0)return;
    c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=cap(t);fill('#000');c.restore();
  }
  // A continuously deforming annulus. The specular, violet and graphite bands
  // have separate angular reflections, all attached to one travelling wave.
  function mercury(t){
    const start=out(.015,.395,t),exit=sm(.632,.982,t),k=.012+.99*start+.128*t+exit*2.8;
    fill('#030307');
    soft(0,0,690,525,'#1e173c',.57*start,-.21);
    const axis=portrait?.93:.678;
    const radius=(portrait?278:367)*k;
    const n=224;
    c.save();
    c.rotate(-.205+.077*sin(t*4.5));c.scale(1,axis);
    if(start>.01){
      const radiusX=[],radiusY=[],wax=[],wane=[];
      const real=t*5.5;
      for(let j=0;j<=n;j++){
        let a=j*tau/n;
        radiusX[j]=cos(a);radiusY[j]=sin(a);
        wax[j]=.064*sin(3*a+real)+.038*sin(5*a-real*.8)+.016*sin(9*a+real*1.3)+.008*sin(12*a-real);
        wane[j]=.083*cos(a*2-real)+.037*sin(a*3+real*1.4)+.015*cos(a*7-real);
      }
      function path(r,p,rough=1){
        c.beginPath();
        for(let j=0;j<=n;j++){
          const value=r*(1+rough*(wax[j]*cos(p)+wane[j]*sin(p)));
          c.lineTo(value*radiusX[j],value*radiusY[j]);
        }
        c.closePath();
      }
      function metal(shift,mode){
        const angle=shift-t*1.3;
        if(!c.createConicGradient)return '#d1c6ff';
        const g=c.createConicGradient(angle,0,0);
        const colors=mode?['#1b0b3f','#5739bc','#f5ecff','#8253ff','#321772','#140a25']:['#050509','#232038','#8e8da9','#f9f8ff','#c6c9e3','#55556f'];
        for(const [x,j] of [[0,1],[.035,2],[.075,3],[.097,4],[.126,5],[.19,0],[.255,1],[.306,4],[.32,3],[.355,2],[.4,0],[.47,1],[.51,2],[.57,3],[.606,4],[.64,1],[.718,0],[.76,1],[.8,5],[.827,3],[.84,4],[.88,1],[.93,0],[1,1]])g.addColorStop(x,colors[j]);
        return g;
      }
      const chrome=metal(-.45,0),violet=metal(.1,1),under=metal(1.12,0);
      function stroke(r,p,thick,color,alpha,rough=1){
        path(r,p,rough);
        c.globalAlpha=cap(alpha);
        c.lineWidth=max(.4,thick);
        c.strokeStyle=color;c.stroke();
      }
      // Detached ripples advance with a different phase from the main crest.
      for(let j=0;j<4;j++){
        const f=(t*1.04+j*.25)%1;
        const d=radius*(1.01+f*.94);
        const a=.41*(1-f)**2;
        stroke(d,1.9+f,24*k,violet,a*.18,.86);
        stroke(d,1.9+f,2*k,chrome,a*.85,.86);
        stroke(d+5*k,1.9+f,1*k,under,a*.6,.86);
      }
      c.globalAlpha=1;
      // Draw from the outer surface in; reflected bands narrow toward each edge.
      for(let i=88;i>=0;i--){
        const f=i/88,u=1.166-.49*(1-f);
        const a=.09+.84*exp(-((f-.74)**2)*152)+.72*exp(-((f-.27)**2)*180)+.7*exp(-((f-.53)**2)*800);
        const mode=f<.4?violet:f<.56?under:chrome;
        stroke(radius*u,f*2.52+real*.17,3.16*k,mode,a,.88);
      }
      for(const [f,size,alpha,color] of [[.88,1.5,.52,under],[.80,2,.86,chrome],[.731,1.6,1,'#eeebff'],[.72,6,.25,'#ffffff'],[.62,.9,.42,under],[.48,2.6,.75,violet],[.28,1.7,.63,'#e5d9ff'],[.24,4,.9,violet],[.06,1.4,.46,chrome]]){
        stroke(radius*(.676+f*.49),f*2.52+real*.17,size*k,color,alpha,.88);
      }
      const inner=grad(c.createRadialGradient(0,0,0,0,0,radius*.87),[0,'#030309'],[.68,'#05050d'],[.93,'#08061177'],[1,'#08051200']);
      c.globalAlpha=1;rect(inner,-radius,-radius,2*radius,2*radius);
    }
    c.restore();
    const strike=1-sm(.065,.215,t);
    soft(0,-270*(1-out(0,.075,t)),8,10,'#f3edff',strike);
    spark(0,0,.85,sm(0,.07,t)*strike);
    const reveal=sm(.17,.385,t)*(1-sm(.56,.678,t));
    brand(reveal,81+7*start+exit*66,10+(1-start)*34,0,8*(1-reveal),true);
    aperture(sm(.666,1,t),axis,-.2);
    fade(sm(.812,.99,t));
  }
  function points(){
    const mask=document.createElement('canvas');
    mask.width=620;mask.height=184;
    const m=mask.getContext('2d',{willReadFrequently:true});
    m.font='760 155px '+font;m.fillStyle='white';m.textAlign='center';m.textBaseline='middle';
    ['朗','夜','帧'].forEach((l,i)=>m.fillText(l,310+(i-1)*179,95));
    const pixels=m.getImageData(0,0,620,184).data,arr=[];
    for(let y=1;y<183;y+=2)for(let x=1;x<619;x+=2){
      if(pixels[(y*620+x)*4+3]<125||rand()<.12)continue;
      arr.push([x-310+rand(),y-92+rand(),rand(),rand(),rand(),rand()]);
    }
    return arr;
  }
  function particle(t){
    if(!particles)particles=points();
    const build=sm(0,.36,t),depart=sm(.58,.97,t);
    const X=portrait?0:W*.21,Y=portrait?H*.19:-H*.034;
    const settle=1-sm(.57,.92,t);
    const size=portrait?.87:1.12;
    fill('#04040a');
    sky(t,.9);
    soft(-20,0,690,223,'#302360',build*settle,-.16);
    soft(-130,10,520,120,'#241464',.63*build*settle);
    c.save();c.globalCompositeOperation='lighter';
    const palette=['#fdfaff','#eee9ff','#c1afff','#7c5beb','#a5a3ff','#ffffff'];
    for(const [x,y,s,q,d,z] of particles){
      const p=1-out(.01+.16*d,.28+.245*q,t);
      const e=sm(.553+.14*(x/600+.5)+.035*z, .843+.15*z,t);
      const blur=p+e*.6;
      const a=q*tau+2.1*p-e*1.42+t*1.2;
      const r=(145+R*d*1.26)*p;
      const rn=(140+90*d)*e;
      const u=x*size*(.94+t*.12)*(1-e)+cos(a)*r+e*X+cos(a+z*.44)*rn;
      const v=y*size*(.94+t*.12)*(1-e)+sin(a)*r*.61-r*cos(a)*.215+e*Y+(sin(a+z*.44)*.84-.27*cos(a))*rn;
      const wobble=.54*(1+sin(11*t+d*58));
      const h=(.77+s*1.28+z*.32)*(1+(d*d*1.8-.7)*blur);
      c.globalAlpha=cap((.46+.4*wobble+.2*s)*(1-.66*p)*(1-sm(.824,1,t)));
      rect(palette[round(s*5)],u,v,h,h);
      if(z>.985){
        c.globalAlpha*=.25;
        rect('#b48aff',u-h*1.7,v-.45*h,h*4.4,h*1.96);
      }
    }
    c.restore();
    const line=sm(.315,.44,t)*(1-sm(.54,.67,t));
    if(line>0){
      c.save();c.globalAlpha=line;
      letters('L A N G Y E Z H E N',0,122,14,3,550,'#e2dcff','Arial,sans-serif');
      c.restore();
    }
    spark(mix(-286,294,sm(.28,.665,t)),4,1,.72*line);
    fade(sm(.7,1,t));
  }
  function lamp(t){
    fill('#030409');
    const ramp=out(.044,.397,t);
    const gap=sm(.625,.97,t);
    const beam=sm(.02,.238,t)*(1-gap);
    const x=(portrait?253:448)*ramp+gap*W;
    const y=-118*sm(.072,.42,t)-gap*H*.45;
    soft(0,y+22,610,450,'#2e235f',beam);
    c.save();
    c.beginPath();c.moveTo(-x,y);c.lineTo(x,y);c.lineTo(x*1.68,y+513);c.lineTo(-x*1.68,y+513);c.closePath();c.clip();
    const light=grad(c.createLinearGradient(0,y,0,y+530),[0,'#e2dfff'],[.028,'#ad99fc'],[.156,'#624bc0'],[.53,'#26154d7d'],[1,'#150c2300']);
    c.globalAlpha=beam*.85;rect(light,-W,y,W*2,560);
    soft(0,y+20,x*1.06,224,'#9986ff',.66);
    for(let i=0;i<50;i++){
      const ph=sin(i*9.18+t*2);
      soft(x*ph,y+50,12+19*abs(ph),380,'#d0caff',.022,-ph*.31);
    }
    c.restore();
    // Hairline with an optically soft edge and two bright end stops.
    function lightBar(at){
      const g=grad(c.createLinearGradient(-x,0,x,0),[0,'#a898ff00'],[.07,'#b4a2ff'],[.28,'#fff'],[.72,'#fff'],[.93,'#b4a2ff'],[1,'#a898ff00']);
      soft(0,at,x*1.21,38,'#ad91ff',.82);
      soft(0,at,x*1.11,8,'#eae2ff',.88);
      rect(g,-x,at-1.35,x*2,2.7);
      spark(-x*.93,at,.45,.73);spark(x*.93,at,.45,.73);
    }
    if(x>0)lightBar(y);
    const opacity=sm(.142,.37,t)*(1-sm(.562,.658,t));
    c.save();c.beginPath();c.rect(-W/2,y+3,W,H);c.clip();
    const yb=15+(1-out(.12,.46,t))*-104;
    brand(opacity,portrait?107:124,13,0,yb);
    c.restore();
    soft(0,147,437,20,'#684fd8',opacity*.33);
    soft(0,145,188,3,'#b2a1ff',opacity*.55);
    if(gap){
      const a=gap*(H*.5+100);
      c.save();c.globalCompositeOperation='destination-out';rect('#000',-W/2,-a,W,a*2);c.restore();
      lightBar(a);lightBar(-a);
    }
    fade(sm(.85,.98,t));
  }
  function timecode(t){
    const open=out(.015,.32,t),exit=sm(.645,.965,t);
    const content=sm(.015,.155,t)*(1-sm(.628,.715,t));
    const span=portrait?590:1060;
    const card=portrait?.62:1;
    fill('#eeedf1');
    soft(W*.31,-H*.29,W*.48,H*.67,'#cec6f8',.6);
    soft(-W*.28,H*.25,W*.45,H*.82,'#ffffff',.99);
    c.save();c.scale(card,card);c.globalAlpha=content;
    const progress=sm(.005,.555,t);
    const frame=Math.floor(progress*30);
    const f=String(frame%30).padStart(2,'0');
    const stamp='00:00:0'+(frame===30?'1':'0')+':'+f;
    const kx=span/(2*card);
    rect('#41404b',-kx,-172,kx*2,1);
    letters('朗夜帧',-kx+46,-210,27,3,675,'#18181c');
    letters('30 FPS',kx-46,-210,19,2,600,'#414047','Arial,sans-serif');
    c.save();c.beginPath();c.rect(-kx,-161,kx*2,188);c.clip();
    let x=-420;
    for(let i=0;i<stamp.length;i++){
      const sep=stamp[i]===':';
      const shift=(1-out(.015+i*.014,.28+i*.012,t))*157;
      const width=sep?51:86;
      letters(stamp[i],x+width/2,-61+shift,153,0,580,i>7?'#6244ea':'#13131a','Arial,sans-serif');
      x+=width;
    }
    c.restore();
    rect('#8c8b95',-W/card,77,W*2/card,1.35);
    const d=1.05-progress*.05;
    for(let i=-70;i<80;i++){
      const x=(i-30*progress)*21*d;
      const strong=i%10===0,l=strong?51:i%5===0?30:15;
      rect(strong?'#181821':'#777681',x,77,strong?2:1,l);
      if(strong)letters(String((i+90)%30).padStart(2,'0'),x,154,17,.5,500,'#393841','Arial,sans-serif');
    }
    const ph=35*(1-open);
    c.fillStyle='#5c42ea';c.beginPath();
    c.moveTo(-10,56-ph);c.lineTo(10,56-ph);c.lineTo(10,72-ph);c.lineTo(0,82-ph);c.lineTo(-10,72-ph);c.closePath();c.fill();
    rect('#5c42ea',-1.65,70-ph,3.3,133*open);
    c.restore();
    if(exit>0){
      const edge=-W/2-30+(W+65)*exit;
      c.save();c.globalCompositeOperation='destination-out';rect('#000',-W/2,-H/2,edge+W/2,H);c.restore();
      rect('#6649f4',edge,-H/2,5,H);
    }
    fade(sm(.88,.996,t));
  }
  function eclipse(t){
    fill('#030307');
    const fadeIn=sm(.008,.274,t),q=sm(.598,.947,t);
    const radius=portrait?W*.346:min(W*.168,196);
    const r=mix((portrait?265:270)+290*(1-out(.0,.49,t)),radius,q);
    const x=mix(-W*.06,portrait?0:W*.21,q);
    const y=mix(116*(1-sm(0,.53,t))+15,portrait?H*.184:-H*.018,q);
    const a=-3.33+sm(.01,.762,t)*3.8;
    sky(t,.86);
    c.save();c.translate(x,y);
    const ax=cos(a)*r,ay=sin(a)*r;
    soft(ax,ay,444,360,'#7267cd',fadeIn*.86);
    soft(ax*-1,ay*-1,382,303,'#6022a6',fadeIn*.48);
    const g=grad(c.createRadialGradient(0,0,r*.98,0,0,r*1.63),[0,'#ececff'],[.026,'#a286ff'],[.057,'#7054e0a6'],[.25,'#57319748'],[1,'#1b112a00']);
    c.globalAlpha=fadeIn*.84;rect(g,-r*1.65,-r*1.65,r*3.3,r*3.3);
    const sphere=grad(c.createRadialGradient(ax*.96,ay*.96,0,0,0,r*1.99),[0,'#6b6b96'],[.06,'#28273c'],[.18,'#0c0c16'],[.49,'#020307'],[.87,'#08060e'],[1,'#201033']);
    c.globalAlpha=1;c.fillStyle='#030306';c.beginPath();c.arc(0,0,r,0,tau);c.fill();
    c.globalAlpha=fadeIn;c.fillStyle=sphere;c.fill();
    function arc(angle,length,width,color,alpha){
      c.beginPath();c.arc(0,0,r,angle-length,angle+length);
      c.strokeStyle=color;c.globalAlpha=cap(alpha*fadeIn);c.lineWidth=width;c.stroke();
    }
    for(let j=18;j>0;j--){
      arc(a,j*.092,1+j*1.32,'#d8dfff',.16*(1-j/20));
      arc(a+PI,j*.055,1+j*.7,'#c69cff',.084*(1-j/19));
    }
    arc(a,PI,1.9,'#b7a5ff',.86);arc(a,1.25,2.02,'#f4fbff',.99);
    c.globalAlpha=1;
    spark(ax,ay,1.05,fadeIn);
    soft(ax,ay,68,86,'#f2edff',fadeIn*.93,a);
    soft(ax,ay,164,28,'#bcbaff',fadeIn*.65);
    soft(ax,ay,28,33,'#ffffff',fadeIn);
    c.restore();
    const opacity=sm(.185,.4,t)*(1-sm(.59,.813,t));
    brand(opacity,79,11,x,y+5,true);
    fade(sm(.716,1,t));
  }
  function ribbon(t){
    fill('#050509');
    const rise=sm(.004,.29,t),leave=sm(.595,.94,t);
    const wave=sin(t*3.75);
    soft(-W*.19,21,510,315,'#40349d',rise*.42,.28);
    soft(W*.28,47,540,300,'#542b82',rise*.58,-.5);
    c.save();
    c.globalCompositeOperation='lighter';c.rotate(-.15);
    const span=R*1.17;
    const colors=['#5b49dd','#6854ff','#9d75ff','#e7d9ff','#fff8fc','#bfadff','#646bd4','#79bcfa'];
    for(let side=0;side<2;side++){
      const sign=side?1:-1;
      for(let i=0;i<102;i++){
        const f=i/101;
        const env=pow(sin(PI*f),.62);
        const height=(155+191*f)*rise*(.93+.07*wave)+leave*H;
        const phase=f*1.21+t*4.6+side*.9;
        const offset=336*(1-rise)*sign;
        const color=colors[min(7,Math.floor(8*f))];
        c.globalAlpha=cap((.195+.46*env)*(.38+.62*cos(PI*5*f)**2)*rise);
        c.lineWidth=(i%11===0?1.45:.64)+.33*env;
        c.strokeStyle=color;
        c.beginPath();
        c.moveTo(-span+offset,sign*(height+139*sin(phase)));
        c.bezierCurveTo(-span*.66,sign*(-230+99*cos(phase+1)+leave*H),-span*.39,sign*(height+101*sin(phase)),0,sign*height);
        c.bezierCurveTo(.32*span,sign*(height-101*sin(phase)),.47*span,sign*(-60+148*sin(phase-2)+leave*H),span+offset,sign*(height*.67+150*cos(phase)));
        c.stroke();
      }
    }
    c.restore();
    const light=out(.08,.62,t);
    const alpha=sm(.1,.25,t)*(1-sm(.568,.674,t));
    const width=portrait?488:740;
    c.save();
    c.beginPath();c.rect(-width*.5,-136,width*light,270);c.clip();
    const pt=portrait?116:161;
    const ink=grad(c.createLinearGradient(-width/2,0,width/2,51),[0,'#8584f5'],[.2,'#e6e8ff'],[.51,'#ffffff'],[.82,'#ddd1ff'],[1,'#8e6cde']);
    c.globalAlpha=alpha;
    letters('朗夜帧',0,-7,pt,15+30*(1-light),730,ink);
    c.restore();
    const peak=sm(.1,.24,t)*(1-sm(.38,.593,t));
    c.save();c.translate((light-.5)*width,0);c.rotate(-.12);soft(0,0,5,189,'#efdcff',peak);soft(0,0,92,219,'#9871ff',peak*.6);c.restore();
    if(leave>0){
      const height=leave*R*1.15;
      c.save();c.rotate(-.15);c.globalCompositeOperation='destination-out';
      c.beginPath();c.moveTo(-R,-height);c.bezierCurveTo(-.45*R,-height*.42,.15*R,-height*1.52,R,-height);
      c.lineTo(R,height);c.bezierCurveTo(.15*R,height*.42,-.45*R,height*1.52,-R,height);c.closePath();c.fill();c.restore();
    }
    fade(sm(.79,.987,t));
  }
  const scenes={a:mercury,b:particle,c:lamp,d:timecode,e:eclipse,f:ribbon};
  function resize(){
    const area=host.getBoundingClientRect();
    const w=max(1,area.width),h=max(1,area.height);
    const pixel=min(2,window.devicePixelRatio||1,1760/max(w,h),sqrt(1860000/(w*h)));
    canvas.width=round(w*pixel);canvas.height=round(h*pixel);
    S=min(canvas.height/720,canvas.width/(w/h<.95?690:1130));
    W=canvas.width/S;H=canvas.height/S;R=hypot(W,H)*.55;
    portrait=w/h<.95;
    seek(T);
  }
  function seek(t){
    T=cap(t);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
    if(T>=1)return;
    c.setTransform(S,0,0,S,canvas.width*.5,canvas.height*.5);
    c.save();scenes[choice.id](T);c.restore();
  }
  resize();
  return {choice,canvas,seek,resize,destroy(){canvas.remove();particles=null}};
}
window.LYIntro={choices,create};
const stage=document.getElementById('shutter');
if(!stage)return;
const html=document.documentElement;
let player,raf,timer,done=false;
const events=new AbortController();
function finish(){
  if(done)return;
  done=true;
  cancelAnimationFrame(raf);clearTimeout(timer);events.abort();
  player?.destroy();stage.remove();html.removeAttribute('data-opening');
  dispatchEvent(new Event('openingend'));
}
if(!html.hasAttribute('data-opening')||scrollY>12||document.hidden){finish();return}
try{
  const signal=events.signal;
  player=create(stage.querySelector('.intro-stage'),html.dataset.opening);
  stage.classList.add('playing');
  let start;
  function tick(now){
    if(done)return;
    start??=now;
    const p=cap((now-start)/player.choice.ms);
    if(p>=1)return finish();
    if(p>.72)stage.classList.add('out');
    player.seek(p);
    raf=requestAnimationFrame(tick);
  }
  for(const name of ['click','touchstart'])stage.addEventListener(name,finish,{passive:true,signal});
  for(const name of ['wheel','scroll','pagehide','hashchange'])addEventListener(name,finish,{passive:true,signal});
  addEventListener('keydown',e=>{if(['Escape','Enter',' ','Tab','PageDown','ArrowDown'].includes(e.key)){if([' ','Enter'].includes(e.key))e.preventDefault();finish()}},{signal});
  addEventListener('resize',()=>player.resize(),{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},{signal});
  timer=setTimeout(finish,3300);raf=requestAnimationFrame(tick);
}catch{finish()}
})();
