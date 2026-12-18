const paths=['rowflow','rowflow-grid','rowflow-original'],names=[...document.querySelectorAll('nav button')],wrap=document.querySelector('main'),switcher=document.querySelector('#split');
let index=0,split=false;
function show(next,both){
 const prev=wrap.firstElementChild;
 const offset=prev.contentWindow.scrollY/Math.max(1,prev.contentDocument.body.scrollHeight-prev.clientHeight);
 index=next;split=both;
 switcher.setAttribute('aria-pressed',String(split));
 switcher.textContent=both?'Single view':'Side by side';
 names.forEach((n,i)=>n.setAttribute('aria-pressed',String(both?i<2:i===index)));
 document.querySelector('header a').href='../'+paths[index]+'/';
 const frames=(both?[0,1]:[next]).map(i=>{
  const f=document.createElement('iframe');f.title=names[i].textContent;f.src='../'+paths[i]+'/';
  f.onload=()=>{const w=f.contentWindow;w.scrollTo({top:offset*(w.document.body.scrollHeight-f.clientHeight),behavior:'instant'})};
  return f
 });
 wrap.replaceChildren(...frames)
}
names.forEach((n,i)=>n.onclick=()=>show(i,false));
switcher.onclick=()=>show(index===2?0:index,!split);
matchMedia('(max-width:900px)').addEventListener('change',e=>{if(e.matches&&split)show(index,false)});
