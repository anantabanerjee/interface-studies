const $=q=>document.querySelector(q),dialog=$('dialog');let eventMode=false;
function update(){
 const topic=$('input:checked').value;
 $('#brief').textContent=(eventMode?'I’d like to meet at NADA Show 2027':'I’d like a private dealer preview')+' to discuss '+topic+'. '+(eventMode?'Which meeting times are available?':'Could you walk me through a sample repair order?');
 $('#copy').textContent='Copy meeting brief';
}
function show(nada){eventMode=nada;$('#title').textContent=nada?'Meet at NADA 2027':'Private dealer preview';$('#desc').textContent=nada?'Choose a topic for your conversation at the show.':'Choose what to cover with the Revion team.';update();dialog.showModal()}
$('#nada').onclick=()=>show(true);$('#dealer').onclick=()=>show(false);$('#close').onclick=()=>dialog.close();dialog.onchange=update;
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#brief').textContent);$('#copy').textContent='Copied'}catch{getSelection().selectAllChildren($('#brief'));$('#copy').textContent='Selected — copy manually'}};
