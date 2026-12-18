const $=q=>document.querySelector(q),dialog=$('#meeting');let eventMode=false;
function update(){
 const topic=$('input:checked').value;
 $('#brief').textContent=(eventMode?'I’d like to meet at NADA Show 2027':'I’d like a private dealer preview')+' to discuss '+topic+'. '+(eventMode?'Which meeting times are available?':'Could you walk me through a sample repair order?');
 $('#copy').textContent='Copy meeting brief';
}
function show(nada){eventMode=nada;$('#title').textContent=nada?'Meet at NADA 2027':'Private dealer preview';$('#desc').textContent=nada?'Choose a topic for your conversation at the show.':'Choose what to cover with the Revion team.';update();dialog.showModal()}
$('#nada').onclick=()=>show(true);$('#dealer').onclick=()=>show(false);$('#close').onclick=()=>dialog.close();dialog.onchange=update;
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#brief').textContent);$('#copy').textContent='Copied'}catch{getSelection().selectAllChildren($('#brief'));$('#copy').textContent='Selected — copy manually'}};
const samples=[
 ['Front left wheel vibrates at speed. Checked the balance and road tested it.','Left front vibration at speed','Checked wheel balance and performed a road test.','Road test outcome needed'],
 ['Slow leak on the right rear. Found a leaking valve stem. Waiting on approval.','Slow leak on right rear','Inspected the tire and identified a valve stem leak.','Awaiting repair approval'],
 ['Steering wheel shook at speed. Balanced both front wheels. No vibration on the road test.','Steering vibration at speed','Balanced both front wheels and performed a road test.','No vibration on road test']
];
let active=0;
function sample(n){
 active=(n+samples.length)%samples.length;
 $('blockquote').textContent='“'+samples[active][0]+'”';
 $('#count').textContent='Sample note '+(active+1)+' / '+samples.length;
 $('#signal').replaceChildren();
 for(let i=0;i<360;i++){
  const x=i*4, t=i+active*81;
  const a=(12+105*Math.pow(Math.abs(Math.sin(t*.062)*Math.cos(.014*t+.4)),2))*(.21+.8*Math.abs(Math.sin(t*19.3)*Math.sin(t*.53)));
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d','M'+x+' '+(140-a)+'v'+(2*a));path.style.animationDelay=-(i%45)*.018+'s';$('#signal').append(path);
 }
}
sample(0);$('#prev').onclick=()=>sample(active-1);$('#next').onclick=()=>sample(active+1);
$('#draft').onclick=()=>{
 $('dl').replaceChildren();
 ['Concern','Inspection & work','Result'].forEach((label,i)=>{
  const term=document.createElement('dt'),def=document.createElement('dd');
  term.textContent=label;def.textContent=samples[active][i+1];$('dl').append(term,def);
 });$('#order').showModal()
};
$('#dismiss').onclick=$('#back').onclick=()=>$('#order').close();
