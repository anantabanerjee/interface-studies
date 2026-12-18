const flows=[
 {fields:['Service','Timing','Team size'],q:'What can we help you with?',replies:[['We’re moving offices next month.','Office move','Next month'],['We need storage this week.','Storage','This week']],follow:'How many people are on your team?',options:['5 people','12 people','30 people']},
 {fields:['Attending','Party size','Meal preference'],q:'Will you be joining us for dinner?',replies:[['Yes, just me!','Yes','1 guest'],['Yes, with a friend.','Yes','2 guests']],follow:'Which menu would you like?',options:['Standard','Vegetarian','Vegan']},
 {fields:['Experience','Topic','Follow-up'],q:'How did your first order go?',replies:[['Great! Delivery was quick.','Positive','Delivery'],['The box arrived damaged.','Negative','Packaging']],follow:'Would you like us to follow up?',options:['By email','By text','No thanks']}
];
const $=s=>document.querySelector(s),tabs=[...document.querySelectorAll('.examples button')];
let current=0;
function message(text,reply=false){
 const el=document.createElement('p');el.textContent=text;if(reply)el.className='reply';$('#messages').append(el)
}
function choose(labels,callback,focus){
 const buttons=labels.map((label,i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>callback(i);return b});
 $('#choices').replaceChildren(...buttons);if(focus)buttons[0].focus({preventScroll:true})
}
function fill(i,value){
 const el=document.querySelectorAll('dd')[i];el.textContent=value;el.className='filled';$('#count').textContent=(i+1)+' of 3 fields'
}
function start(i,focus=false,preview=false){
 $('.note').textContent='Choose a sample reply to see the record update. Nothing is sent.';current=i;const flow=flows[i];tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('#title').textContent=tabs[i].textContent;
 $('#messages').replaceChildren();message(flow.q);
 document.querySelectorAll('dt').forEach((el,j)=>el.textContent=flow.fields[j]);
 document.querySelectorAll('dd').forEach(el=>{el.textContent='—';el.className=''});
 $('#count').textContent='0 of 3 fields';
 function answer(j){
  const [text,a,b]=flow.replies[j];message(text,true);fill(0,a);fill(1,b);message(flow.follow);
  choose(flow.options,k=>{
   message(flow.options[k],true);fill(2,flow.options[k]);$('#count').textContent='✓ Complete';$('.note').textContent='All three fields came from two replies. Try another example or restart this one.';
   choose(['Try another example'],()=>start((i+1)%flows.length,true),true);
   if(matchMedia('(max-width:730px)').matches)$('.record').scrollIntoView({block:'nearest'})
  },!preview)
 }
 if(preview)answer(0);else choose(flow.replies.map(r=>r[0]),answer,focus)
}
tabs.forEach((b,i)=>b.onclick=()=>start(i));$('.reset').onclick=()=>start(current);start(0,false,true);
const menu=$('#menu'),nav=$('#nav');
function toggle(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
