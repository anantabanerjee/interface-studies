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
uniform float time,page,thread,selected;
varying vec4 tint;
varying float bead;
const float tau=6.283185;
// Quadratic leaf veins in the same coordinate space as the RowFlow mark.
vec2 leaf(vec2 a,vec2 b,vec2 c,vec2 d,float t,float f){
 vec2 m=mix(b,c,f);
 return mix(mix(a,m,t),mix(m,d,t),t);
}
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
 // A single set of points follows every shape. Unwind the stream into
 // an eddy, let each third take a separate course, then grow the mark.
 float ring=smoothstep(.08,.91,page);
 float branches=smoothstep(1.10,1.92,page);
 float finish=smoothstep(2.09,2.93,page);
 float aspect=dims.y/dims.x;
 float turn=sin(3.14159*ring);
 float turn2=sin(3.14159*branches);
 float turn3=sin(3.14159*finish);
 float funnel=turn+turn2+turn3;
 float strand=sin(tau*s+time*.42+u*12.566);
 float phi=tau*u+1.74+turn*.74-turn2*.82;
 float wobble=sin(phi*3.+s*4.+time*.53);
 float band=.036*strand+.023*wobble+.015*cos(18.85*u+time*.46+s*9.)+spread;
 vec2 orbit=vec2(cos(phi),sin(phi));
 vec2 eddy=vec2(.5,.514)+orbit*(vec2(.445+mobile*.078,.379+.026*mobile)+band);
 eddy.y+=.031*sin(phi*2.+time*.32)+.023*cos(phi);
 eddy.x+=.035*sin(2.*phi+time*.28);
 vec2 p=mix(vec2(x,y),eddy,ring);
 p+=turn*vec2(.11*strand,.14*cos(phi+time*.22));
 float lane=floor(s*3.);
 float v=fract(3.*s);
 float branch=lane-1.;
 float fork=.066*sin(8.*x+.55*time+lane*1.6)+.043*cos(x*12.-time*.38+lane*2.);
 float middle=.60+branch*mix(.087,.112,mobile);
 float lock=exp(-pow(abs(x-(.5+branch*.218))*4.8,2.));
 float pulse=cos(14.*x-2.*time+tau*v);
 float waviness=.052*strand+.038*pulse+.02*fold+spread;
 float pair=1.-.44*lock;
 float height=middle+pair*(fork+waviness);
 height=max(height, .45+(.019*strand+.02*fold));
 p=mix(p,vec2(x,height),branches);
 p+=turn2*vec2(.09*fold,.19*strand);
 float vein=u;
 vec2 logo;
 float f=fract(v*1.23+r*.25);
 if(lane<.5)logo=leaf(vec2(20.,16.),vec2(4.,18.),vec2(21.,-1.),vec2(5.,2.),vein,f);
 else if(lane<1.5)logo=leaf(vec2(24.,24.),vec2(23.,8.),vec2(42.,25.),vec2(41.,9.),vein,f);
 else logo=leaf(vec2(19.,36.),vec2(1.,40.),vec2(15.,20.),vec2(1.,24.),vein,f);
 if(v<.065)logo=leaf(vec2(19.,44.),vec2(27.,24.),vec2(28.,27.),vec2(18.,11.),vein,f);
 if(v>.956)logo=lane<1.5?mix(vec2(23.4,26.5),vec2(33.,18.),vein):mix(vec2(22.5,34.),vec2(10.,30.),vein);
 vec2 plant=(logo-vec2(21.,23.))*.005;
 plant.x+=.003*sin(time*1.1)*(1.-vein);
 plant+=spread*.085;
 plant=vec2(.5,.222)+plant*vec2(aspect,1.);
 float edge=step(.5,s);
 float distanceFromEdge=mix(u,1.-u,edge);
 float taper=smoothstep(.05,.92,distanceFromEdge);
 float endX=mix(.203,.061,mobile);
 float shore=mix(-.065,endX,distanceFromEdge);
 vec2 inlet=vec2(mix(shore,1.-shore,edge),.61);
 inlet.y+=(1.-taper)*(.19*sin(u*5.4+time*.21+edge)+.074*strand+.045*fold+spread);
 float growing=smoothstep(2.14+lane*.045,2.94+lane*.025,page);
 vec2 bud=mix(vec2(x,height),plant,growing);
 bud.x+=sin(growing*3.14159)*(.09*branch+.03*strand);
 bud.y+=sin(growing*3.14159)*(.06*branch+.016*fold);
 vec2 bank=mix(vec2(x,height),inlet,finish);
 bank.y+=turn3*.15*sin(tau*u+branch);
 p=mix(p,r<.50?bud:bank,step(2.,page));
 vec2 delta=(p-mouse)*vec2(dims.x/dims.y,1.);
 float d=length(delta);
 vec2 dir=delta/max(.0001,d);
 p+=dir*vec2(dims.y/dims.x,1.)*(.026+.006*sin(70.*d-time*4.))*exp(-d*d*78.);
 float perspective=1./(1.-z*.035);
 p=(p-.5)*mix(perspective,1.,finish)+.5;
 float fade=1.-ring*.20;
 float mid=smoothstep(.04,.36,abs(p.y-.5));
 fade*=1.-funnel*(.57-.25*mid);
 fade*=mix(1.,r<.50?.82:.53*(1.-smoothstep(.58,1.,distanceFromEdge))*(1.-mobile),finish);
 fade*=1.-.70*branches*(1.-finish)*smoothstep(.757,.82,p.y);
 fade*=1.-.70*ring*(1.-branches)*smoothstep(.90,.975,p.y);
 if(selected>=0.)fade*=1.-.8*step(.5,abs(lane-selected))*branches*(1.-finish);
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
 gl_PointSize=max(1.,(radius*(1.-.29*mobile)*mix(1.,r<.50?.46:.91,finish)+funnel*1.65)*dims.z);
 tint=vec4(c,fade*mix(alpha,.32,thread));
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
const uniforms=Object.fromEntries(['dims','time','page','mouse','thread','selected'].map(n=>[n,gl.getUniformLocation(program,n)]));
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
const stages=[...document.querySelectorAll('main section')];
const current=document.getElementById('current'),carried=document.querySelector('.travel strong');
const panels=[document.querySelector('.headline'),document.querySelector('.prompt'),document.querySelector('.ask'),document.querySelector('.sheet')];
const passengers=[...document.querySelectorAll('.travel span')];
const choices=document.getElementById('choices');
let selected=-1;
function highlight(el){
 selected=[...choices.children].indexOf(el);
 dirty=true;schedule()
}
for(const event of ['pointerover','focusin'])choices.addEventListener(event,e=>highlight(e.target));
for(const event of ['pointerleave','focusout'])choices.addEventListener(event,()=>highlight(null));
function progress(){
 const pos=scrollY, ends=stages.map(s=>s.offsetTop);
 ends[3]=Math.max(ends[3],document.documentElement.scrollHeight-innerHeight);
 for(let i=0;i<3;i++)if(pos<ends[i+1])return i+Math.max(0,(pos-ends[i])/(ends[i+1]-ends[i]));
 return 3
}
const clamp=t=>Math.max(0,Math.min(1,t));
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function position(page){
 const still=stopped||innerHeight<560;
 panels.forEach((panel,i)=>{
  const distance=page-i, d=Math.abs(distance);
  const exit=1-smooth((d-.17)/.39);
  const shift=Math.sin(distance*Math.PI)*.105;
  // The section already moves with native scroll. Ease the words in and out
  // along the curve, keeping controls in their natural document order.
  panel.style.opacity=still?1:exit;
  panel.style.transform=still?'none':'translate3d('+(-shift*32)+'vw,'+shift*100+'vh,0) scale('+(1-clamp(d)*.14)+')';
 });
 current.style.opacity=1-smooth((page-.09)/.36);
 const phase=Math.min(2,Math.floor(page)),t=page-phase;

 const dive=smooth((page-.14)/.66);
 carried.style.opacity=still?0:Math.sin(dive*Math.PI);
 carried.style.left=(28+43*dive)+'%';
 carried.style.top=(72-31*dive+8*Math.sin(2*Math.PI*dive))+'%';
 carried.style.transform='translate(-50%,-50%) rotate('+(-8+16*dive)+'deg)';
 passengers.forEach((el,i)=>{
  const f=clamp((t-.12-i*.034)/.70);
  const a=still||phase===0||t<0||(phase===1&&i===2)?0:Math.sin(Math.PI*f);
  el.style.opacity=a;
  if(a<.001)return;
  const progress=smooth(f), compact=innerWidth<660;
  const side=phase===1?i-.5:i-1;
  const x=50+side*(compact?21:24)+Math.sin(f*5.1+i+phase)*(compact?7:12);
  const y=73-46*progress+side*(compact?14:6);
  el.style.left=x+'%';el.style.top=y+'%';
  el.style.transform='translate(-50%,-50%) rotate('+Math.cos(f*5+i)*7+'deg) scale('+(a*.25+.75)+')';
 });
 num.textContent='0'+(Math.round(page)+1)+'  /  04';
}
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
 const page=progress();
 if(!stopped){
  if(previous)time+=Math.min(60,now-previous)*.001;
  previous=now;
  mouse=mouse.map((v,i)=>v+(pointer[i]-v)*.15);
 }
 if(!stopped||last!==page||dirty){
  if(page<.5)messages();
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(uniforms.time,time);
  gl.uniform1f(uniforms.page,stopped?Math.round(page):page);
  gl.uniform1f(uniforms.selected,selected);
  gl.uniform2f(uniforms.mouse,...mouse);
  gl.uniform1f(uniforms.thread,1);gl.drawArrays(gl.LINES,count,108*320);
  gl.uniform1f(uniforms.thread,0);
  gl.drawArrays(gl.POINTS,0,innerWidth<720?42000:count);
  document.body.classList.add('loaded');
  if(page!==last||dirty)position(page);
  dirty=false;last=page
 }
 if(!stopped)schedule()
}
function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
function stop(value){stopped=value;dirty=true;previous=0;label();schedule()}
pause.onclick=()=>stop(!stopped);
reduced.addEventListener('change',()=>stop(reduced.matches));
addEventListener('pointermove',e=>{if(!stopped)pointer=[e.clientX/innerWidth,e.clientY/innerHeight]},{passive:true});
document.addEventListener('pointerleave',()=>pointer=[-1,-1]);
canvas.addEventListener('webglcontextlost',()=>{
 cancelAnimationFrame(raf);raf=-1;document.body.classList.remove('loaded');
 panels.forEach(panel=>{panel.style.opacity='1';panel.style.transform='none'});
 document.querySelector('.travel').hidden=true;
});
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resize);resize()
})();
