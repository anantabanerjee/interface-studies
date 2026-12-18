(()=>{
const flows=[
 {fields:['Service','Timing','Team size'],replies:[
  [['We’re ','moving offices',' ','next month','.'],'Office move','Next month'],
  [['We need ','storage',' ','this week','.'],'Storage','This week']],
  follow:'How many people are on your team?',options:['5 people','12 people','30 people']},
 {fields:['Attending','Party size','Meal preference'],replies:[
  [['','Yes',', ','just me','!'],'Yes','1 guest'],
  [['','Yes',', ','with a friend','.'],'Yes','2 guests']],
  follow:'Which menu would you like?',options:['Standard','Vegetarian','Vegan']},
 {fields:['Experience','Topic','Follow-up'],replies:[
  [['','Great','! ','Delivery',' was quick.'],'Positive','Delivery'],
  [['The ','box',' arrived ','damaged','.'],'Negative','Packaging']],
  follow:'Would you like a follow-up?',options:['By email','By text','No thanks']}
];
const $=s=>document.querySelector(s),tabs=[...document.querySelectorAll('.options button')];
const cells=document.querySelectorAll('dd'),tokens=document.querySelectorAll('.travel span');
let current=0,animation=0;
const stop=()=>cancelAnimationFrame(animation);
for(const evt of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(evt,stop,{passive:true});
// Tab navigation must reveal each focused control even on a transition frame.
let tabbing=false;
window.addEventListener('keydown',e=>{tabbing=e.key==='Tab'});
window.addEventListener('pointerdown',()=>tabbing=false);
document.addEventListener('focusin',e=>{
 if(!tabbing)return;
 const stage=e.target.closest('section');
 if(stage&&innerHeight>=560&&Math.abs(stage.getBoundingClientRect().top)>innerHeight*.14){
  stage.scrollIntoView({behavior:'instant'});
 }
});
function go(id,focus){
 stop();
 const dest=$(id), from=scrollY, target=dest.getBoundingClientRect().top+from;
 const duration=Math.min(1750,980+215*Math.abs(target-from)/innerHeight);
 const finish=()=>{if(focus)focus.focus({preventScroll:true})};
 if(document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches){
  dest.scrollIntoView({behavior:'instant'});finish();return;
 }
 const start=performance.now();
 function step(now){
  const t=Math.min(1,Math.max(0,(now-start)/duration));
  window.scrollTo({top:from+(target-from)*t*t*(3-2*t),behavior:'instant'});
  if(t<1)animation=requestAnimationFrame(step);else finish()
 }
 animation=requestAnimationFrame(step)
}
document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();const dest=link.hash;
 if(link.id==='again'&&$('#result').classList.contains('complete'))start((current+1)%3);
 const focus=dest==='#reply'?$('#choices button'):dest==='#demo'?tabs[current]:$('#about');
 go(dest,focus)
}));
$('#download').onclick=()=>{
 const lines=['dt','dd'].map(tag=>[...document.querySelectorAll(tag)].map(el=>'"'+el.textContent.replaceAll('"','""')+'"').join(','));
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));link.download='rowflow-example.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
};
function start(i,alt=false){
 current=i;
 const flow=flows[i],[parts,a,b]=flow.replies[+alt],text=parts.join('');
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));
 $('#message').replaceChildren('“',...parts.map((part,j)=>{
  if(j%2===0)return part;
  const mark=document.createElement('mark');mark.textContent=part;return mark
 }),'”');
 $('#original').textContent=$('.travel strong').textContent=text;
 $('#download').disabled=true;
 $('#swap').onclick=()=>start(i,!alt);
 $('#change').hidden=true;
 $('.continue').firstChild.textContent='One detail left ';
 $('#preview').replaceChildren(...[a,b].map((value,j)=>{
  let entry=document.createElement('div'),field=document.createElement('span');field.textContent=flow.fields[j];entry.append(field,value);return entry
 }));
 $('#question').textContent=flow.follow;
 document.querySelectorAll('dt').forEach((t,j)=>t.textContent=flow.fields[j]);
 cells.forEach((c,j)=>c.textContent=[a,b,'Awaiting reply'][j]);
 tokens.forEach((el,j)=>el.textContent=[a,b,flow.fields[2]+'?'][j]);
 $('#result').classList.remove('complete');
 $('#outcome').textContent='One detail left.';
 $('#caption').textContent=flow.follow;
 $('#again').textContent='Choose a reply ↑';$('#again').href='#reply';
 $('#choices').replaceChildren(...flow.options.map(label=>{
  const btn=document.createElement('button');btn.textContent=label;
  btn.onclick=()=>{
   cells[2].textContent=tokens[2].textContent=label;
   $('#download').disabled=false;$('#change').hidden=false;
   $('.continue').firstChild.textContent='Review your reply ';
   document.querySelectorAll('#choices button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   $('#result').classList.add('complete');
   $('#outcome').textContent='One complete row.';
   $('#caption').textContent='“'+text+'”   “'+label+'”';
   $('#again').textContent='Try another example ↑';$('#again').href='#demo';
   go('#result',$('#download'));
  };return btn
 }));
}
tabs.forEach((t,i)=>t.onclick=()=>start(i));start(0);
$('#change').onclick=()=>go('#reply',$('#choices button[aria-pressed=true]'));
})();
