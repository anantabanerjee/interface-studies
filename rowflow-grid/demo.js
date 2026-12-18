const flows=[
 {fields:['Service','Timing','Team size'],q:'What can we help you with?',replies:[['We’re moving offices next month.','Office move','Next month'],['We need storage this week.','Storage','This week']],follow:'How many people are on your team?',options:['5 people','12 people','30 people']},
 {fields:['Attending','Party size','Meal preference'],q:'Will you be joining us for dinner?',replies:[['Yes, just me!','Yes','1 guest'],['Yes, with a friend.','Yes','2 guests']],follow:'Which menu would you like?',options:['Standard','Vegetarian','Vegan']},
 {fields:['Experience','Topic','Follow-up'],q:'How did your first order go?',replies:[['Great! Delivery was quick.','Positive','Delivery'],['The box arrived damaged.','Negative','Packaging']],follow:'Would you like us to follow up?',options:['By email','By text','No thanks']}
];
const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('.options button')];
let current=0;
const parts=[['We’re ','moving offices',' ','next month','.'],['','Yes',', ','just me','!'],['','Great','! ','Delivery',' was quick.']];
const result=$('#result');
new IntersectionObserver(entries=>result.classList.toggle('revealed',entries[0].isIntersecting),{threshold:.3}).observe(result);
$('#download').onclick=()=>{
 const lines=['dt','dd'].map(tag=>[...document.querySelectorAll(tag)].map(el=>'"'+el.textContent.replaceAll('"','""')+'"').join(','));
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));link.download='rowflow-example.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
};
const alternative=[['We need ','storage',' ','this week','.'],['','Yes',', ','with a friend','.'],['The ','box',' arrived ','damaged','.']];
function start(i,alt=false){
 current=i;
 const flow=flows[i], [text,a,b]=flow.replies[+alt];
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));
 $('#message').replaceChildren('“',...(alt?alternative:parts)[i].map((part,j)=>{
  if(j%2===0)return part;
  const mark=document.createElement('mark');mark.textContent=part;return mark
 }),'”');
 $('#download').disabled=true;
 $('#swap').onclick=()=>start(i,!alt);
 $('#change').hidden=true;
 $('#preview').replaceChildren(...[a,b].map((value,j)=>{
  let entry=document.createElement('div'),field=document.createElement('span');field.textContent=flow.fields[j];entry.append(field,value);return entry
 }));$('#question').textContent=flow.follow;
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
   $('#download').disabled=false;
   $('#change').hidden=false;
   document.querySelectorAll('#choices button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   $('#outcome').textContent='Your completed row.';
   $('#caption').textContent='“'+text+'”   “'+label+'”';
   $('#again').textContent='Try another example ↑';
   $('#result').scrollIntoView();$('#again').focus({preventScroll:true});
  };return btn
 }));
}
$('#again').onclick=()=>{if($('#again').textContent.startsWith('Try'))start((current+1)%3)};
tabs.forEach((t,i)=>t.onclick=()=>start(i));start(0);
$('#change').onclick=()=>{document.querySelector('#demo').scrollIntoView();document.querySelector('#choices button[aria-pressed=true]').focus({preventScroll:true})};
$('#about').onclick=()=>$('dialog').showModal();
$('#close').onclick=$('dialog a').onclick=()=>$('dialog').close();
