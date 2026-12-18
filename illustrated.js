/* Illustrated collection and reversible SVG colorways. */
let collection='all',artMode='Relief',focusArt=null,previewTone='Original'
const colorways={
 Relief:[],Studio:[],Original:[],Vivid:[],
 Lagoon:['#113B55','#156383','#248FA3','#54BABC','#93E0D8','#C1F2E9','#F2FFFA'],
 Iris:['#251B46','#423365','#605096','#8770C3','#B3A1E3','#DBCDF3','#FCF5FF'],
 Amber:['#743816','#A45810','#CB8916','#F0AF18','#F9D42E','#FFEB77','#FFF9D1'],
 Rose:['#42162D','#702338','#A53E50','#CA5863','#EA8C83','#FABFA8','#FFF1DF'],
 Graphite:['#181E2C','#343849','#51576B','#757B8B','#A7ADBB','#D4DBE2','#F7F9FA']
}
const altSVG=new Map()
function colorShift(hex,tone){
 let color=hex.slice(1)
 if(color.length===3)color=color.split('').map(s=>s+s).join('')
 let rgb=color.match(/../g).map(d=>parseInt(d,16))
 let l=(.25*rgb[0]+.59*rgb[1]+.16*rgb[2])/255
 if(l>.991||l<.005)return hex
 let past=colorways[tone]
 let result
 if(tone==='Vivid'){
 let avg=l*255
 result=rgb.map(v=>(avg-128)*1.11+128+(v-avg)*1.23)
 }else{
 let t=l*(past.length-1),i=Math.floor(t),q=t-i
 result=rgb.map((v,j)=>{let a=parseInt(past[i].slice(1+j*2,3+j*2),16),b=parseInt(past[i+1].slice(1+j*2,3+j*2),16);return a+(b-a)*q})
 }
 return '#'+result.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')
}
function toned(x,tone){
 if(x.raster||!tone||tone==='Original')return x
 if(tone==='Relief')return {...x,material:true,idx:lib.indexOf(x),modified:true,tone}
 let key=x.p+':'+tone
 if(altSVG.has(key))return altSVG.get(key)
 let d=tone==='Studio'?btoa(studioFinish(atob(x.d))):btoa(atob(x.d).replace(/((?:fill|stroke|stop-color)\s*(?:=\s*["']|:\s*))(#[0-9a-f]{6}\b|#[0-9a-f]{3}\b)/gi,(match,lead,color)=>lead+colorShift(color,tone)))
 let obj={...x,d,modified:true,tone}
 if(altSVG.size>=200)altSVG.delete(altSVG.keys().next().value)
 altSVG.set(key,obj);return obj
}
function styleTools(){
 return '<div class="art-choices">'+['all','atlas','illustrated','hd'].map((v,i)=>'<button class="'+(collection===v?'active':'')+'" onclick="chooseSet('+i+')">'+(i===3?'HD · '+medicalAtlas.filter(x=>x.hd).length:i===1?'Atlas':i===2?'Vector':'All')+'</button>').join('')+'</div>'
}
function chooseSet(i){collection=['all','atlas','illustrated','hd'][i];category='';query='';panel('Icons')}
function artElements(){
 let group=collection==='hd'?medicalAtlas.filter(x=>x.hd):collection==='all'?library:collection==='atlas'?medicalAtlas:illustrated
 return styleTools()+'<input type="search" placeholder="Search icons and keywords" value="'+esc(query)+'" oninput="query=this.value;grid()"><select aria-label="Category" onchange="category=this.value;grid()"><option value="">All categories</option>'+[...new Set(group.map(x=>x.c))].sort().map(t=>'<option '+(category===t?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select><div class="row art-settings"><small id="count"></small><select '+(['atlas','hd'].includes(collection)?'hidden':'')+' aria-label="Icon palette" onchange="artMode=this.value;grid()">'+Object.keys(colorways).map(t=>'<option '+(artMode===t?'selected':'')+'>'+t+'</option>').join('')+'</select></div><div id="grid"></div><button id="more" onclick="limit+=60;grid(true)">Load more</button>'
}
const normalizeSearch=q=>q.toLowerCase().replace(/[-–·_]/g,' ').trim()
function grid(more=false){
 if(!more){limit=60;$('#panel').scrollTop=0}
 let terms=normalizeSearch(query).split(/\s+/)
 let list=(collection==='hd'?medicalAtlas.filter(x=>x.hd):collection==='all'?library:collection==='atlas'?medicalAtlas:illustrated).filter(x=>{
 let text=normalizeSearch([x.n,x.c,x.keywords||'',x.a,x.l].join(' '))
 return (!category||category===x.c)&&terms.every(q=>text.includes(q))
 })
 $('#count').textContent=(category||query?'Results':'Icons')+' · '+list.length.toLocaleString()
 $('#grid').innerHTML=list.slice(0,limit).map(x=>{
 let i=lib.indexOf(x),name=esc(clean(x.n.replace(' · Atlas','')))
 return '<div class="artcard' +(x.raster?' atlas-tile':'')+'">'+(depthStudio.hasMesh(x)?'<button class="mesh-tag" title="Open 3D model" aria-label="Make 3D · '+name+'" onclick="depthStudio.open(toned(lib['+i+'],artMode))">3D</button>':'')+'<button class="insert-icon" title="'+name+' · '+esc(x.a)+' · '+esc(x.l)+'" draggable="true" ondragstart="iconDrag(event,'+i+')" onclick="addArt('+i+')"><img alt="" loading="lazy" draggable="false" src="'+url(toned(x,artMode))+'"><span>'+name+'</span></button><button class="peek" title="Preview '+name+'" aria-label="Preview '+name+'" onclick="inspectArt('+i+')"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22M6 10H14M10 6V14"/></svg></button></div>'
 }).join('')||'<p style="grid-column:1/-1">No matches. <button onclick="chooseSet(0)">Show all icons</button></p>'
 $('#more').hidden=list.length<=limit
}
function iconDrag(e,i){e.dataTransfer.setData('text/plain','icon:'+i)}
function addArt(i,x,y){insert(toned(lib[i],artMode),x,y)}
function swatches(tone,fn){
 return '<div class="art-palettes">'+Object.keys(colorways).map((v,i)=>{
 let paints=colorways[v].length?colorways[v]:i===2?['#0B969C','#F15D5C','#FFCE20']:['#7451BF','#81D1DD','#FFC06B']
 return '<button title="'+v+'" aria-label="'+v+'" class="'+(tone===v?'selected':'')+'" onclick="'+fn+'('+i+')"><i style="background:linear-gradient(125deg,'+paints.join(',')+')"></i></button>'
 }).join('')+'</div>'
}
function inspectArt(i){
 focusArt=lib[i];previewTone=artMode
 modal.className='art-preview';modal.oninput=null
 modal.innerHTML=closeBtn+'<small>'+esc(focusArt.c)+'</small><h2>'+esc(clean(focusArt.n))+'</h2><div class="imgstage"><img id="artImage" alt="'+esc(focusArt.n)+'"></div><div id="artColors"></div><p class="artnote">'+esc(focusArt.a)+' · '+esc(focusArt.l)+(focusArt.note?'<br>'+esc(focusArt.note)+' '+sourceLink(focusArt.source):'')+'</p><div class="row"><button class="primary" onclick="insert(toned(focusArt,previewTone));modal.close()">Add to canvas</button><button onclick="modal.close();openRender(focusArt.n)">AI render</button><button id="preview3d" onclick="depthStudio.open(toned(focusArt,previewTone))">'+ic("box")+'Make 3D</button><button onclick="downloadArt()">Save SVG</button></div><div class="row iconpng"><select id="pngSize" aria-label="Longest edge in pixels"><option>2048</option><option selected>4096</option><option>6000</option><option>7680</option></select><small>px · longest side</small><button onclick="saveIconPNG(this)">Transparent PNG</button></div><small id="pngStatus" role="status"></small>'
 
 if(focusArt.raster){
 modal.querySelector('.iconpng').hidden=true
 modal.querySelector('.iconpng').style.display='none'
 const b=modal.querySelector('button[onclick="downloadArt()"]')
 b.textContent='Save PNG'
 b.onclick=async()=>{const selected=focusArt;const link=document.createElement('a');link.href=await fullAtlas(selected);link.download=selected.n+'.png';link.click()}
 modal.querySelector('.artnote').textContent='AI illustration · Transparent PNG · '+focusArt.px+' px · Verify anatomy before publication.'
 modal.querySelector('#preview3d').style.display='none'
 }
 paintPreview();modal.showModal();refresh()
}
function setPreviewTone(i){previewTone=Object.keys(colorways)[i];paintPreview()}
function paintPreview(){
 const current=toned(focusArt,previewTone),img=$('#artImage')
 img.src=url(current)
 if(current.material)renderRelief(current,960).then(src=>{if(focusArt.p===current.p&&previewTone==='Relief')img.src=src}).catch(()=>{})
 const svgButton=modal.querySelector('button[onclick="downloadArt()"]')
 if(svgButton&&!focusArt.raster)svgButton.textContent=current.material?'Original SVG':'Save SVG'
 if(!focusArt.raster){
 const sizes=$('#pngSize')
 for(const op of sizes.options)op.disabled=current.material&&+op.value>4096
 if(current.material&&+sizes.value>4096)sizes.value='4096'
 }
 $('#artColors').innerHTML=focusArt.raster?'':'<div class="row"><b>'+previewTone+'</b>'+swatches(previewTone,'setPreviewTone')+'</div>'
}
function downloadArt(){
 let x=toned(focusArt,previewTone==='Relief'?'Original':previewTone),svg=new TextDecoder().decode(Uint8Array.from(atob(x.d),v=>v.charCodeAt(0)))
 let credits=x.art?'LeoCanvas by Synthos • Illustrated collection '+(x.source||''):x.a+' | '+x.l+' | https://github.com/duerrsimon/bioicons/blob/main/static/icons/'+x.p.split('/').map(encodeURIComponent).join('/')+' | '+(x.l==='cc-0'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/by/'+x.l.slice(-3)+'/')
 svg=svg.replace(/<svg\b[^>]*>/,root=>root+'<metadata>'+esc(credits+' | Palette '+(previewTone==='Relief'?'Original':previewTone))+'</metadata>')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.download=x.n.replace(/[^\p{L}\p{N} ·-]/gu,'-')+' - '+previewTone+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
async function applyArtTone(i){
 let o=active(),asset=lib.find(x=>x.p===o?.asset)
 if(!asset)return
 let tone=Object.keys(colorways)[i]
 if(o.relief)return depthStudio.recolor(o,toned(asset,tone))
 o.setSrc(tone==='Relief'&&!asset.raster?await renderRelief(asset):url(toned(asset,tone)),()=>{
 o.modified=tone!=='Original';o.tone=tone;c.requestRenderAll();save();panel('Colors')
 })
}
function artPlate(title,items){
 return {name:title,description:items.join(', '),field:'Illustrated',source:'',build:async()=>{
 let result=[label(title,54,60,39,true).set({originX:'left'}),rect(600,111,1092,2,'#dde3ee')]
 for(let [i,name] of items.entries()){
 let x=230+370*(i%3),y=256+324*Math.floor(i/3),item=illustrated.find(a=>a.n===name)
 if(!item)throw Error('Missing '+name)
 let text=label(name,x,y+139,24,true)
 if(text.width>333)text.set({fontSize:Math.floor(24*330/text.width)})
 result.push(await imageObj(item,219,x,y),text)
 }
 return result
 }}
}
const illustratedPlates=[
 artPlate('Brain anatomy',['Brain · lateral view','Cerebral lobes','Brain · coronal section','Ventricles in profile','Brain · arterial supply','Meninges and venous sinus']),
 artPlate('Periodontal anatomy',['Healthy tooth','Gingivitis','Periodontitis','Premolar section','Molar section','Gingival attachment']),
 artPlate('Immune cells',['Segmented neutrophil','Eosinophil','Basophil','Small lymphocyte','Tissue macrophage','Dendritic cell']),
 artPlate('Blood vessels and barriers',['Artery cross section','Venule with leukocyte','Endothelial lining','Intact blood–brain barrier','Disrupted blood–brain barrier','Claudin contact']),
 artPlate('Lipid assemblies',['Phospholipid','Phospholipid bilayer','Cell surface glycans','Micelle','Liposome','Liposome with cargo']),
 artPlate('Scaffolds and matrix',['Porous scaffold cube','Scaffold microstructure','Fibrous extracellular matrix','Collagen fibril bundle','Random nanofiber sheet','Aggrecan aggregate']),
 artPlate('Human organ anatomy',['Liver and gallbladder','Stomach and duodenum','Small and large intestine','Digestive tract','Lungs and bronchi','Kidney · coronal section']),
 artPlate('Research instruments',['MRI scanner','Rotary evaporator','Spheroid culture dish','Co-culture insert','Extrusion bioprinter','Peristaltic pump']),
 artPlate('Laboratory equipment',['Erlenmeyer flask','Graduated beaker','Amber reagent bottle','Light microscope','Micropipette','Benchtop centrifuge']),
 artPlate('Drug delivery systems',['Liposome','Drug-loaded micelle','Hydrogel network','Dendrimer','Lipid nanoparticle','Polymer nanocapsule']),
 artPlate('Membrane proteins',['Ligand-gated channel','Seven-helix receptor','Aquaporin tetramer','Receptor tyrosine kinase','ABC transporter','ATP synthase']),
 artPlate('Neurons and glial cells',['Multipolar neuron','Ramified microglia','Oligodendrocyte','Myelinated axon','Chemical synapse','Neurovascular astrocyte']),
 artPlate('Cells and organelles',['Animal cell','Plant cell','Cell nucleus','Mitochondrion','Golgi apparatus','Chloroplast']),
 artPlate('Genomic and chemical data',['Genetic cohort','Sequence analysis','Genetic screening','Genomic database','Compound screening','Pharmacogenomics']),
 artPlate('Light and skin',['Ultraviolet light','UV exposure','UV barrier','Skin layers','Round pigmented spot','Dermoscopy'])
]


async function saveIconPNG(button){
 const x=toned(focusArt,previewTone),size=+$('#pngSize').value,status=$('#pngStatus')
 button.disabled=true;status.textContent='Rendering…'
 const canvas=document.createElement('canvas')
 try{
 const im=new Image();im.src=url(x.material?focusArt:x);await im.decode()
 const ratio=size/Math.max(im.naturalWidth,im.naturalHeight)
 canvas.width=Math.max(1,Math.round(im.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(im.naturalHeight*ratio))
 canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height)
 if(x.material)applyMaterial(canvas.getContext('2d'),x.c)
 const blob=await new Promise(r=>canvas.toBlob(r,'image/png'))
 if(!blob)throw Error()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(pngDpi(new Uint8Array(await blob.arrayBuffer()),600))
 a.download=clean(x.n)+' - '+size+'px.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 status.textContent=canvas.width+' × '+canvas.height+' px · 600 dpi'
 }catch{status.textContent='Try a smaller size or save the SVG.'}
 finally{button.disabled=false;canvas.width=canvas.height=1}
}
