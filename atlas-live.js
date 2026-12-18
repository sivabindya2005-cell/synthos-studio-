
window.refreshAtlasLibrary=()=>{
 library.splice(0,library.length,...atlasLibrary([...medicalAtlas,...library]))
 if(tab==='Icons'&&document.querySelector('#grid')){
  const choices=document.querySelector('.art-choices')
  if(choices)choices.outerHTML=styleTools()
  grid(true)
 }
}
let loadingCatalog=false
function checkCatalog(){
 if(loadingCatalog||document.hidden||document.querySelector('dialog[open]'))return
 loadingCatalog=true
 const s=document.createElement('script')
 s.src='MedicalAtlas/HD/index.js?rev='+Date.now()
 s.onload=s.onerror=()=>{s.remove();loadingCatalog=false}
 document.head.append(s)
}
setInterval(checkCatalog,60000)
window.addEventListener('focus',checkCatalog)
