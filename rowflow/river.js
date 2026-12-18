(()=>{
const canvas=document.getElementById('river'), pause=document.getElementById('pause'), num=document.getElementById('num');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stopped=reduced.matches,raf,previous=0,time=0,last=-1,mouse=[-1,-1],pointer=[-1,-1],dirty=true;
function label(){
 document.body.classList.toggle('still',stopped);
 pause.setAttribute('aria-label',stopped?'Play motion':'Pause motion');
 pause.querySelector('path').setAttribute('d',stopped?'M9 6L18 12L9 18Z':'M9 6v12m6-12v12');
}
label();
const gl=canvas.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
if(!gl){pause.hidden=true;document.body.classList.add('still');return}
const vertex=`
attribute vec4 seeds;
uniform vec4 dims;
uniform vec2 mouse;
uniform float time,page,thread;
varying vec4 tint;
varying float bead;
const float tau=6.283185;
void main(){
 float s=seeds.y, r=seeds.z, k=seeds.w;
 float depth=sin(6.28*s+2.*r);
 float mobile=dims.w;
 float u=fract(seeds.x+time*(.036+.009*depth+.008*r));
 if(thread>.5) u=seeds.x;
 float x=u*1.22-.11;
 float bend=sin(6.35*x-1.73+.21*sin(time*.39));
 float y=.59+.159*bend+.028*sin(10.*x+1.3+time*.28);
 float theta=s*tau+4.6*x+.32*sin(time*.48+4.*x)+.3*r;
 float twist=cos(theta);
 float z=sin(theta);
 float fold=sin(10.*x+5.*s+.8*sin(time*.41));
 float center=smoothstep(.1,.35,x)*(1.-smoothstep(.65,.9,x));
 float amp=.13-.072*center+.02*cos(8.*x+1.2);
 y+=amp*twist+.037*fold+.021*sin(14.*x+12.*s+time*.49);
 y=mix(y,.671+(y-.6)*.66,mobile);
 float spread=(.009+.11*pow(k,10.))*(r-.5);
 y+=spread*(1.-.44*mobile);
 float scroll=smoothstep(.0,.96,page);
 float rows=smoothstep(1.05,1.96,page);
 float side=step(.5,s);
 float bank=mix(.105,.895,side)+.065*sin(7.*x+theta+time*.37)+.045*fold;
 float row=mod(floor(s*24.),4.);
 float aligned=mix(.097,.818,side)+row*.016+.006*(r-.5);
 y=mix(y,bank,scroll);
 y=mix(y,aligned,rows);
 float funnel=smoothstep(.0,.55,page)*(1.-smoothstep(.55,1.,page));
 x+=.11*funnel*sin(theta+time);
 vec2 p=vec2(x,y);
 vec2 delta=(p-mouse)*vec2(dims.x/dims.y,1.);
 float d=length(delta);
 vec2 dir=delta/max(.0001,d);
 p+=dir*vec2(dims.y/dims.x,1.)*(.026+.006*sin(70.*d-time*4.))*exp(-d*d*78.);
 float perspective=1./(1.-z*.035);
 p=(p-.5)*mix(perspective,1.,rows)+.5;
 float fringe=smoothstep(.28,.47,abs(p.y-.5));
 float moving=sin(page*3.14159);
 float fade=mix(1.,.05+.10*fringe,moving*moving);
 fade*=1.-.88*scroll*smoothstep(.37,.46,abs(p.y-.5));
 gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 float shine=smoothstep(.48,1.,sin(16.*x+theta*2.+.5*time));
 float bright=.28+.24*z+.13*twist+.24*shine+.09*r;
 vec3 c=mix(vec3(.003,.16,.135),vec3(.015,.69,.43),smoothstep(.09,.65,bright));
 c=mix(c,vec3(.69,.97,.69),smoothstep(.57,.85,bright));
 bead=step(.996,k);
 float radius=mix(.85,2.9,r*r)*(.97+.35*z);
 radius=mix(radius,(4.+pow(r,5.)*15.)*(1.+.33*z),bead);
 float alpha=(.42+r*.5)*(.79+.21*z);
 alpha=mix(alpha,.93,bead);
 gl_PointSize=max(1.,(radius*(1.-.29*mobile)+funnel*1.8)*dims.z);
 tint=vec4(c,fade*mix(alpha,.32,thread)*(1.-.78*scroll)*(1.-.53*rows));
}`;
const fragment=`
precision mediump float;
varying vec4 tint;
varying float bead;
uniform highp float thread;
void main(){
 if(thread>.5){gl_FragColor=tint;return;}
 vec2 p=gl_PointCoord*2.-1.;
 float d=dot(p,p);
 if(d>1.)discard;
 vec3 c=tint.rgb;
 if(bead>.5){
  vec3 n=vec3(p,sqrt(1.-d));
  float f=dot(n,normalize(vec3(-.35,-.65,.66)));
  float spec=pow(max(0.,f),26.);
  float caustic=pow(max(0.,dot(n,normalize(vec3(.32,.72,.6)))),6.);
  c=mix(vec3(.0,.18,.125),c,.57+.32*n.z);
  c+=vec3(.42,.86,.6)*caustic+vec3(1.)*spec;
  c=mix(c,vec3(.015,.25,.14),smoothstep(.72,.98,d));
 }
 gl_FragColor=vec4(c,tint.a*(1.-smoothstep(.60,1.,d)));
}`;
function shader(type,source){
 const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh
}
const program=gl.createProgram();
gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
const uniforms=Object.fromEntries(['dims','time','page','mouse','thread'].map(n=>[n,gl.getUniformLocation(program,n)]));
let seed=813;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
const count=111000,data=new Float32Array((count+108*320)*4);
for(let i=0;i<count;i++){
 const lane=Math.floor(random()*108)/108;
 data.set([random(),lane+random()*.0018,(.5+.48*Math.sin(955*lane))*.83+random()*.17,random()],i*4);
}
for(let l=0;l<108;l++)for(let i=0;i<320;i++){
 const lane=l/108;
 data.set([(Math.floor(i/2)+i%2)/160,lane,.085+(.5+.48*Math.sin(955*lane))*.83,.4],(count+l*320+i)*4);
}
const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
const attr=gl.getAttribLocation(program,'seeds');gl.enableVertexAttribArray(attr);
gl.vertexAttribPointer(attr,4,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
gl.clearColor(1,1,1,1);
function resize(){
 const scale=Math.min(devicePixelRatio,2,2400/innerWidth);
 canvas.width=innerWidth*scale;canvas.height=innerHeight*scale;
 gl.viewport(0,0,canvas.width,canvas.height);
 gl.uniform4f(uniforms.dims,innerWidth,innerHeight,scale,Math.min(1,Math.max(0,(900-innerWidth)/260)));
 dirty=true;schedule()
}
const demo=document.getElementById('demo'), result=document.getElementById('result');
// Match the WebGL centerline. Keep enough distance for the longest phrase.
const bubbles=[...document.querySelectorAll('#current span')];
function messages(){
 const w=innerWidth,h=document.querySelector('.opening').offsetHeight;
 const pitch=Math.max(w*.214,w<640?169:216);
 const mobile=Math.min(1,Math.max(0,(900-w)/260));
 const bump=.21*Math.sin(time*.39);
 const line=x=>{
  const y=.59+.159*Math.sin(6.35*x-1.73+bump)+.028*Math.sin(10*x+1.3+time*.28);
  return y*(1-mobile)+(.671+(y-.6)*.66)*mobile;
 };
 bubbles.forEach((el,i)=>{
  const left=((time*pitch*.235+i*pitch+pitch*1.6)%(pitch*bubbles.length))-pitch*1.1;
  const x=left/w;
  const y=line(x)+.024*Math.sin(1.2*time+i*2.25);
  const slope=(line(x+.01)-line(x-.01))*h/w*50;
  const delta=(x-mouse[0])*w/h;
  const dy=y-mouse[1], influence=12*Math.exp(-60*(delta*delta+dy*dy));
  el.style.transform='translate3d('+left+'px,'+(y*h-influence)+'px,0) translate(-50%,-50%) rotate('+Math.atan(slope)*.28+'rad)';
 });
}
function draw(now){
 raf=0;
 const page=Math.max(0,Math.min(2,scrollY<demo.offsetTop?scrollY/demo.offsetTop:1+(scrollY-demo.offsetTop)/(result.offsetTop-demo.offsetTop)));
 if(!stopped){
  if(previous)time+=Math.min(60,now-previous)*.001;
  previous=now;
  mouse=mouse.map((v,i)=>v+(pointer[i]-v)*.15);
 }
 if(!stopped||last!==page||dirty){
  if(page<.5)messages();
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(uniforms.time,time);
  gl.uniform1f(uniforms.page,page);
  gl.uniform2f(uniforms.mouse,...mouse);
  gl.uniform1f(uniforms.thread,1);gl.drawArrays(gl.LINES,count,108*320);
  gl.uniform1f(uniforms.thread,0);
  gl.drawArrays(gl.POINTS,0,innerWidth<720?42000:count);
  num.textContent='0'+(Math.round(page)+1)+'  /  03';
  document.body.classList.add('loaded');
  if(page!==last){
   const exit=Math.max(0,Math.min(1,1.25-page*3.6));
   document.querySelectorAll('#current,.headline').forEach(el=>el.style.opacity=exit);
  }
  dirty=false;last=page
 }
 if(!stopped)schedule()
}
function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
function stop(value){stopped=value;previous=0;label();schedule()}
pause.onclick=()=>stop(!stopped);
reduced.addEventListener('change',()=>stop(reduced.matches));
addEventListener('pointermove',e=>{if(!stopped)pointer=[e.clientX/innerWidth,e.clientY/innerHeight]},{passive:true});
document.addEventListener('pointerleave',()=>pointer=[-1,-1]);
canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(raf);document.body.classList.remove('loaded')});
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resize);resize()
})();
