const group=document.querySelector('#lines');
function line(d,style=''){let p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('pathLength','1');p.setAttribute('d',d);p.setAttribute('class',style);if(style==='guide')p.removeAttribute('pathLength');group.append(p)}
for(const sign of [-1,1]){
 const x=n=>300+sign*n;
 let levels=[[9,44],[16,99],[20,161],[26,216],[32,274],[38,328],[49,374],[61,416],[80,464],[98,507],[120,556]];
 for(let i=1;i<levels.length;i++){
 const [w,y]=levels[i-1],[v,b]=levels[i];
 line('M'+x(w)+' '+y+'L'+x(v)+' '+b+'H'+x(-v)+'L'+x(w)+' '+y);
 if(i>5)line('M'+x(w-6)+' '+y+'L'+x(v-7)+' '+b);
 }
 for(const [h,w,t] of [[99,16,142],[216,26,173],[328,38,202]]){
 line('M'+x(w-6)+' '+(h-46)+'L'+x(t)+' '+h+'H'+x(w));
 for(let i=0;i<5;i++){let z=(t-w)/5;line('M'+x(w+z*i)+' '+h+'L'+x(w+z*(i+.5))+' '+(h-43*(1-(i+.5)/5))+'L'+x(w+z*(i+1))+' '+h)}
 line('M'+x(t-6)+' '+h+'v38');for(let i=1;i<8;i++)line('M'+x(t-12)+' '+(h+i*4)+'h12');
 line('M'+x(t-6)+' '+(h+38)+'q'+sign*600+' 118 '+sign*1200+' -40','conductor');
 line('M10 '+h+'H590','guide')
 }
 line('M'+x(9)+' 44L'+x(84)+' 12M'+x(120)+' 556h-18M'+x(120)+' 556h18');
 line('M'+x(120)+' 34V575M'+x(206)+' 34V575','guide')
}
line('M291 44H309M137 556H472');line('M300 5V597M85 578H515','guide');
const button=document.querySelector('#switch');button.onclick=()=>{let on=group.classList.toggle('show');button.setAttribute('aria-pressed',String(on));button.textContent=on?'− Hide guides':'+ Show guides'};
const slider=document.querySelector('#progress'), out=document.querySelector('output');
const strokes=Array.from(group.querySelectorAll('path:not(.guide)'));
const steps=strokes.map(path=>path.classList.contains('conductor')?.65:(560-Math.min(path.getBBox().y,560))/960);
let anim;
function setProgress(percent){
 slider.value=Math.round(percent);
 out.textContent=slider.value+'%';
 strokes.forEach((path,i)=>{path.style.strokeDashoffset=1-Math.max(0,Math.min(1,(percent/100-steps[i])/.35))});
}
slider.oninput=()=>{cancelAnimationFrame(anim);setProgress(Number(slider.value))};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 let start=performance.now();
 const tick=now=>{const t=Math.min(1,(now-start)/2100);setProgress(100*(1-(1-t)**2));if(t<1)anim=requestAnimationFrame(tick)};
 tick(start);
}
