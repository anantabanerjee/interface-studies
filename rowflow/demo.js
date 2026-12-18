const flows=[
 {fields:['Service','Timing','Team size'],q:'What can we help you with?',replies:[['We’re moving offices next month.','Office move','Next month'],['We need storage this week.','Storage','This week']],follow:'How many people are on your team?',options:['5 people','12 people','30 people']},
 {fields:['Attending','Party size','Meal preference'],q:'Will you be joining us for dinner?',replies:[['Yes, just me!','Yes','1 guest'],['Yes, with a friend.','Yes','2 guests']],follow:'Which menu would you like?',options:['Standard','Vegetarian','Vegan']},
 {fields:['Experience','Topic','Follow-up'],q:'How did your first order go?',replies:[['Great! Delivery was quick.','Positive','Delivery'],['The box arrived damaged.','Negative','Packaging']],follow:'Would you like us to follow up?',options:['By email','By text','No thanks']}
];
const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('.options button')];
let current=0;
function start(i){
 current=i;
 const flow=flows[i], [text,a,b]=flow.replies[0];
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));
 $('#message').textContent='“'+text+'”';$('#question').textContent=flow.follow;
 document.querySelectorAll('dt').forEach((t,j)=>t.textContent=flow.fields[j]);
 const cells=document.querySelectorAll('dd');
 cells.forEach((c,j)=>c.textContent=[a,b,'Awaiting reply'][j]);
 $('#outcome').textContent='Two fields from one message.';
 $('#caption').textContent='RowFlow asks for the missing detail.';
 $('#again').textContent='Answer the question ↑';
 $('#choices').replaceChildren(...flow.options.map(label=>{
  const btn=document.createElement('button');btn.textContent=label;
  btn.onclick=()=>{
   cells[2].textContent=label;
   $('#outcome').textContent='Two replies. One complete row.';
   $('#caption').textContent='“'+text+'”   “'+label+'”';
   $('#again').textContent='Try another example ↑';
   $('#result').scrollIntoView();$('#again').focus({preventScroll:true});
  };return btn
 }));
}
$('#again').onclick=()=>{if($('#again').textContent.startsWith('Try'))start((current+1)%3)};
tabs.forEach((t,i)=>t.onclick=()=>start(i));start(0);
$('#about').onclick=()=>$('dialog').showModal();
$('#close').onclick=$('dialog a').onclick=()=>$('dialog').close();
