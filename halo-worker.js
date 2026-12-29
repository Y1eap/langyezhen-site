/* All lighting and orbital simulation is independent of the page's event loop. */
'use strict';
const skyVS=`#version 300 es
void main(){
  vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const skyFS=`#version 300 es
precision highp float;
uniform sampler2D plate;
uniform vec2 size;
uniform float time,scatter;
out vec4 color;
const vec2 imageSize=vec2(1536.,1024.);
const vec2 pivot=vec2(768.,441.5);
mat2 spin(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
void main(){
  vec2 uv=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
  vec2 pixel=uv*imageSize;
  vec2 p=(pixel-pivot)/409.;
  float t=time;
  // An independent reflection plane keeps the floor grounded as the orb lifts.
  float lift=-.018*sin(.87*t)-.009;
  float suspension=1.-smoothstep(.99,1.139,p.y);
  p.y-=lift*suspension;
  float r=length(p);
  vec3 n=vec3(p,sqrt(max(.0,1.-r*r)));
  vec3 local=n;
  // Reproject the original metallic finish in object space. At the rim
  // only the light rotates so that the silhouette never stretches.
  local.xz=spin(.084*sin(t*.58))*local.xz;
  local.yz=spin(.048*sin(t*.83+.22))*local.yz;
  vec2 q=spin(.042*sin(t*.52)*suspension)*mix(p,local.xy,n.z);
  vec3 base=texture(plate,(pivot+q*409.)/imageSize).rgb;
  float silver=smoothstep(.27,.68,base.g);
  float intact=smoothstep(.07,.23,base.b)*(1.-smoothstep(.991,1.006,r));
  vec3 finish=base;
  // Brushed alloy responds to a strip light. Lacquer has a smaller, cooler highlight.
  vec3 h=normalize(vec3(-.62+.66*sin(.66*t-1.),-.65+.2*cos(.71*t),.59));
  float strip=dot(n,normalize(vec3(.93,-.36,.24*cos(t*.73))))+.47-.53*sin(.75*t);
  float silk=exp(-39.*strip*strip);
  float rim=pow(1.-clamp(n.z,0.,1.),2.);
  vec3 left=vec3(1.,.973,.998)*(.26*silk+.26*pow(max(0.,dot(n,h)),28.));
  vec3 key=normalize(vec3(.91+.55*sin(.86*t+.75),-.54+.40*sin(.72*t),1.));
  float spec=max(0.,dot(key,n));
  vec3 gloss=vec3(.71,.77,1.)*(.12*pow(spec,16.)+.31*pow(spec,113.));
  float seam=dot(q,vec2(.34,.94))-.245;
  float line=exp(-125.*seam*seam)*smoothstep(.22,.5,base.b);
  float spark=exp(-13.*pow(abs(q.x-.65*sin(1.28*t-.7)),2.));
  finish*=1.-silver*(.10-.055*sin(t*.87));
  finish+=intact*(mix(gloss,left,silver)+rim*vec3(.25,.19,.44)*(.54+.36*cos(3.*p.y+t))
                 +vec3(.32,.19,.59)*line*spark);
  float floorGlow=smoothstep(1.025,1.145,r)*(.97+.085*sin(.87*t));
  float solid=1.-scatter*(1.-smoothstep(1.006,1.16,r))*.965;
  color=vec4(finish*solid*mix(1.,floorGlow,smoothstep(1.05,1.17,p.y)),1.);
}`;
const dustVS=`#version 300 es
precision highp float;
uniform vec2 size;
uniform float time,orbit,scatter;
in vec4 seed;
in vec4 grain;
out vec4 light;
const float tau=6.2831853;
void main(){
  float t=time;
  // Stars follow tilted, slightly precessing rings. Orbit coordinates are in
  // sphere radii, positive Z toward the viewer. A few seeds form moving glints.
  float lane=grain.z;
  bool tail=lane>.95;
  bool spray=lane>.68&&!tail;
  float theta=seed.x*tau+t*(.225+.083*seed.z);
  float R=orbit+.036*seed.y;
  float y=.022*seed.w;
  float tilt=.318+.043*sin(.39*t);
  if(spray){
    y*=6.8;
    R+=.146*seed.y;
    theta+=t*.109*seed.y;
  }else if(tail){
    theta=floor(seed.z*3.)*tau/3.+t*.59+.41-seed.x*seed.x*.26;
    y*=.53;
    R=orbit+.01*seed.y;
  }else if(lane>.49){
    R-=.105;
    tilt+=.119;
    y*=.75;
    theta+=t*.093;
  }
  float c=cos(theta),s=sin(theta);
  float z=R*s*sqrt(1.-tilt*tilt);
  vec2 base=vec2(R*c,R*s*tilt+y+.016*sin(theta*3.+t*.59));
  float roll=-.36+.036*sin(t*.46);
  float cs=cos(roll),sn=sin(roll);
  vec2 pos=mat2(cs,sn,-sn,cs)*base*(8./(8.-z));
  float d=length(pos);
  float visible=(z<0.?smoothstep(.995,1.012,d):1.);
  pos.y+=-.018*sin(.87*t)-.009;
  vec2 uv=(vec2(768.,441.5)+409.*pos)/vec2(1536.,1024.);
  gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
  float depth=clamp(.5+.31*z,.0,1.);
  float pulse=.73+.27*sin(t*(1.4+2.9*seed.z)+grain.x*49.);
  float shine=pow(grain.y,5.);
  float scale=clamp(size.x/990.,.61,1.65);
  float power=(.24+.69*shine)*(.60+.55*depth)*pulse;
  float diameter=(1.8+6.7*shine)*(.82+.45*depth);
  if(tail){diameter=3.2+9.*pow(1.-seed.x,9.);power=.44*(1.-seed.x);}
  else if(spray){power*=.71;diameter*=1.15;}
  else if(lane>.49){power*=.73;diameter*=.86;}
  vec3 tint=mix(vec3(.39,.31,1.),vec3(.9,.64,1.),grain.x);
  tint=mix(tint,vec3(.94,.96,1.),.77*shine);
  if(tail)tint=vec3(.64,.52,1.);
  gl_PointSize=max(1.35,diameter*scale);
  light=vec4(tint,power*visible*(1.-.38*scatter)*mix(1.27,.96,smoothstep(.56,1.16,scale)));
}`;
const dustFS=`#version 300 es
precision mediump float;
in vec4 light;
out vec4 color;
void main(){
  vec2 v=gl_PointCoord*2.-1.;
  float r2=dot(v,v);
  float energy=(.23*exp(-3.7*r2)+1.41*exp(-22.*r2))*(1.-smoothstep(.69,1.,r2));
  color=vec4(light.rgb*light.a*energy,0.);
}`;
let canvas,gl,sky,dust,count,clock=0,raf=0,playing=false,ready=false,last=0,orbit=1.49,scatter=0;
function shader(type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function program(vs,fs){
  const p=gl.createProgram();
  for(const s of [shader(gl.VERTEX_SHADER,vs),shader(gl.FRAGMENT_SHADER,fs)]){
    gl.attachShader(p,s);gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u=name=>gl.getUniformLocation(p,name);
  return {p,size:u('size'),time:u('time'),orbit:u('orbit'),scatter:u('scatter')};
}
function setup(source){
  gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
  if(!gl)throw Error('WebGL2 unavailable');
  canvas.addEventListener('webglcontextlost',()=>postMessage({error:'context lost'}));
  sky=program(skyVS,skyFS);
  dust=program(dustVS,dustFS);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  gl.generateMipmap(gl.TEXTURE_2D);
  source.close();
  count=6200;
  let seed=10798;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const points=new Float32Array(count*8);
  for(let i=0;i<count;i++)points.set([rand(),rand()+rand()-1,rand(),rand()+rand()-1,rand(),rand(),rand(),0],i*8);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
  for(const [i,attr] of ['seed','grain'].entries()){
    const a=gl.getAttribLocation(dust.p,attr);
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,32,i*16);
  }
  gl.blendFunc(gl.ONE,gl.ONE);
}
function use(prog){
  gl.useProgram(prog.p);
  gl.uniform2f(prog.size,canvas.width,canvas.height);
  gl.uniform1f(prog.time,clock);
  gl.uniform1f(prog.scatter,scatter);
}
function draw(){
  gl.disable(gl.BLEND);
  use(sky);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);
  use(dust);gl.uniform1f(dust.orbit,orbit);
  gl.drawArrays(gl.POINTS,0,count);
  if(!ready){ready=true;postMessage({ready:true})}
}
function frame(ts){
  if(!playing)return;
  if(!last||ts-last>=30){
    if(last)clock+=Math.min(.07,(ts-last)*.001);
    last=ts;draw();
  }
  raf=requestAnimationFrame(frame);
}
onmessage=({data})=>{
  try{
    if(data.canvas){canvas=data.canvas;setup(data.source)}
    if(data.scatter!==undefined)scatter=data.scatter;
    if(data.width){
      canvas.width=data.width;canvas.height=Math.round(data.width/1.5);
      gl.viewport(0,0,canvas.width,canvas.height);orbit=data.orbit;
      draw();
    }
    if(data.playing!==undefined&&data.playing!==playing){
      playing=data.playing;last=0;
      if(playing)raf=requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    }
  }catch(e){postMessage({error:e.message})}
};
