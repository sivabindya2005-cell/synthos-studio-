/* LeoCanvas by Synthos studio — gallery, provenance, version comparison and export */
const baseTemplates=templates.map((name,i)=>({name,field:['Hematology','Anatomy','Immunology','Cell biology','Laboratory','Start'][i],description:['Selected branches of hematopoiesis','Six organ views','Five antibody classes','Six blood cell types','Equipment lineup','Empty 1200 × 800 canvas'][i],source:i===0?'https://seer.cancer.gov/tools/heme/webinars/02_diagnostic_workup.pdf#page=9':'',build:()=>originalLayout(i)}))
const mergeFields=(a,b)=>Array.from({length:Math.max(a.length,b.length)},(_,i)=>[a[i],b[i]]).flat().filter(Boolean)
const catalogue=[...illustratedPlates,...mergeFields(window.lifeTemplates||[],window.physicalTemplates||[]),...baseTemplates.slice(0,5),...modelStudio.items.map(o=>modelPlate(o))]
const allFields=[...new Set(catalogue.map(t=>t.field))].sort(),modal=$('dialog')
let fieldFilter='',searchFilter='',galleryObserver,thumbQueue=Promise.resolve()
const thumbs=new Map()
function ensureIds(a){for(let o of a){o.uid ||= 'fl'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);if(o.type==='group')ensureIds(o.getObjects())}}
async function placeStudioSVG(svg,name,id,relief=null){
 let o=await imageObj(vectorURI(svg),Math.min(W,H)*.48);o.name=name;o.relief=relief;o.model=id||name;add(o);msg('View added as vector artwork')
}
function sourceLink(url){
 return /^https?:\/\/[^\s]+$/.test(url)?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">View scientific reference ↗</a>':''
}
function provenance(){
 let a=['LeoCanvas by Synthos • '+$('#title').value]
 if(figureMeta.name)a.push('Starting template — '+figureMeta.name)
 if(figureMeta.source)a.push('Reference — '+figureMeta.source)
 if(figureMeta.caption)a.push('Caption — '+figureMeta.caption)
 let used=new Set()
 walk(JSON.parse(state()).scene.objects,o=>{if(o.relief?.mode==='relief')used.add(o.name+' · Extruded illustration. Thickness is arbitrary.');if(o.model)used.add(window.modelStudio?.credit?.(o.model)||o.name+' • LeoCanvas by Synthos 3D schematic')})
 return [...a,...used].join('\n')+'\n\n'
}
function creditPanel(){
 return btn('download','Download credits','creditsFile()',true)+'<p>Keep artist names, links, licenses and a record of your edits with the figure. Check imported material separately.</p>'+sourceLink(figureMeta.source)+'<p class="details">'+esc(credits())+'</p>'
}
async function useLayout(t){
 if(busy)return
 busy=true
 try{
 let all=await t.build()
 if(all.some(o=>!o||!o.set))throw Error('Missing artwork')
 c.discardActiveObject();c.clear();W=1200;H=800
 figureMeta={name:t.name,field:t.field,source:t.source||'',caption:''};checkpoint=null
 $('#title').value=t.name;c.add(...all);zoom()
 if(modal.open)modal.close()
 if(tab==='Templates')panel('Icons')
 }catch(err){msg('Unable to open layout. '+err.message);console.error(err)}finally{busy=false;save()}
}
async function miniature(t){
 if(thumbs.has(t))return thumbs.get(t)
 let objects=await t.build()
 let surface=new F.StaticCanvas(null,{width:540,height:360,enableRetinaScaling:false,backgroundColor:'white',renderOnAddRemove:false})
 surface.setZoom(.45);surface.add(...objects);surface.renderAll()
 let data=surface.lowerCanvasEl.toDataURL('image/png');surface.dispose();thumbs.set(t,data);return data
}
function gallerySide(){
 return '<div class="fl-summary">'+catalogue.length+' layouts across '+allFields.length+' fields</div>'+btn('maximize-2','Browse gallery','openGallery()',true,'primary')+btn('file-plus','Blank figure','template(5)',true)+'<p>Choose a starting figure. Undo restores your previous canvas.</p><div class="galleryList"></div>'
}
function paintGallery(container){
 const destination=container.querySelector('.galleryList')
 let matches=catalogue.filter(t=>(!fieldFilter||t.field===fieldFilter)&&[t.field,t.name,t.description].join(' ').toLowerCase().includes(searchFilter.trim().toLowerCase()))
 if(container===modal)$('#matches').textContent=matches.length+' figures'
 destination.innerHTML=matches.map(t=>{
 let i=catalogue.indexOf(t)
 return '<button class="fl-card" data-index="'+i+'" onclick="useLayout(catalogue['+i+'])" title="'+esc(t.description)+'"><div class="fl-visual"><img alt="'+esc(t.name)+' preview" hidden></div><small>'+esc(t.field)+'</small><b>'+esc(t.name)+'</b></button>'
 }).join('')||'<p>No match. <a href="#" onclick="fieldFilter=searchFilter=\x27\x27;openGallery();return false">Reset filters</a></p>'
 if(container===modal)modal.scrollTop=0;galleryObserver?.disconnect()
 galleryObserver=new IntersectionObserver(entries=>{for(let {target,isIntersecting} of entries){
 if(!isIntersecting)continue
 galleryObserver.unobserve(target)
 thumbQueue=thumbQueue.then(async()=>{
 if(!target.isConnected||target.closest('dialog:not([open])'))return
 let img=target.querySelector('img')
 img.src=await miniature(catalogue[+target.dataset.index]);img.hidden=false
 await new Promise(r=>setTimeout(r,0))
 }).catch(e=>console.warn('Preview failed',e))
 }},{root:container,rootMargin:'250px'})
 for(let card of destination.querySelectorAll('.fl-card'))galleryObserver.observe(card)
}
const closeBtn='<button class="fl-close" title="Close" aria-label="Close" onclick="modal.close()">'+ic('x')+'</button>'
function openGallery(){
 modal.className='fl-gallery';modal.oninput=null
 modal.innerHTML='<div class="fl-sticky">'+closeBtn+'<h2>Figure gallery</h2><div class="row"><input type="search" aria-label="Search templates" placeholder="Search by subject or figure" value="'+esc(searchFilter)+'" oninput="searchFilter=this.value;paintGallery(modal)"><select aria-label="Field" onchange="fieldFilter=this.value;paintGallery(modal)"><option value="">All fields</option>'+allFields.map(f=>'<option '+(f===fieldFilter?'selected':'')+'>'+esc(f)+'</option>').join('')+'</select><small id="matches"></small></div><small>Select a figure to replace this canvas. Undo restores your previous work.</small></div><div class="galleryList"></div>'
 if(!modal.open)modal.showModal();modal.scrollTop=0
 paintGallery(modal);refresh()
}
function picture(width=900){
 let multiplier=width/(W*z)
 return c.toCanvasElement(multiplier,{width:W*z,height:H*z}).toDataURL('image/png')
}
function fingerprint(s){
 let a=2166136261
 for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619)}
 return (a>>>0).toString(36)
}
function inventory(){
 let items=[]
 function visit(a,parent){
 a.forEach((x,i)=>{
 let {uid,type,name,text,left,top,angle,scaleX,scaleY,objects,...style}=x
 items.push({uid,parent,name:(text||name||type).slice(0,120),text,position:[left,top,angle,scaleX,scaleY].map(v=>Math.round(v*1000)/1000).join(', '),style:fingerprint(JSON.stringify(style))})
 if(objects)visit(objects,uid)
 })
 }
 visit(JSON.parse(state()).scene.objects,'root')
 return {items,title:$('#title').value,caption:figureMeta.caption||'',canvas:W+' × '+H}
}
function pin(){
 checkpoint={...inventory(),time:new Date().toISOString(),preview:picture(800)}
 save();msg('Reference version saved with this project')
}
function differences(){
 if(!checkpoint)return []
 let before=checkpoint,after=inventory(),list=[]
 for(let key of ['title','canvas','caption'])if(before[key]!==after[key])list.push('Changed '+key+' from “'+before[key]+'” to “'+after[key]+'”')
 let old=new Map(before.items.map(o=>[o.uid,o])),current=new Set(after.items.map(o=>o.uid))
 for(let x of before.items)if(!current.has(x.uid))list.push('Removed “'+x.name+'”')
 for(let x of after.items){
 let b=old.get(x.uid)
 if(!b){list.push('Added “'+x.name+'”');continue}
 if(x.text!==b.text)list.push('Revised “'+b.text+'” to “'+x.text+'”')
 if(x.position!==b.position||x.parent!==b.parent)list.push('Repositioned, resized or regrouped “'+x.name+'”')
 if(x.style!==b.style&&x.text===b.text)list.push('Changed appearance or properties of “'+x.name+'”')
 }
 if(after.items.filter(x=>old.has(x.uid)).map(x=>x.uid).join()!==before.items.filter(x=>current.has(x.uid)).map(x=>x.uid).join())list.push('Changed layer order')
 return list
}
function reviewPanel(){
 return '<p>Save a reference before editing. Compare the two versions and export a change log for reviewers.</p><label>Figure caption<textarea rows="4" onchange="figureMeta.caption=this.value;save()" placeholder="Describe the figure and define abbreviations.">'+esc(figureMeta.caption||'')+'</textarea></label>'+btn('bookmark',checkpoint?'Replace reference':'Pin reference version','pin()',true)+'<div id="delta"></div><hr><label>Viewing mode<select id="vision" onchange="applyVision(this.value)">'+['Original','Grayscale','Deuteranopia','Protanopia','Tritanopia'].map(v=>'<option '+(v===visionMode?'selected':'')+'>'+v+'</option>').join('')+'</select></label><small>Approximate display only. Export keeps original colors.</small>'+btn('package','Publication kit','exportBox(\x27Kit\x27)',true,'primary')
}
let visionMode='Original'
function applyVision(v){
 visionMode=v
 c.lowerCanvasEl.style.filter=v==='Original'?'none':v==='Grayscale'?'grayscale(1)':'url(#'+v+')'
 $('#modeName').textContent=v==='Original'?'':v+' preview'
}
function updateReview(){
 if(!checkpoint)return
 let list=differences()
 $('#delta').innerHTML='<b>'+list.length+' changes</b>'+btn('columns-2','Compare versions','compare()',true)+btn('file-down','Save revision report','reportFile()',true)+'<ul>'+list.slice(0,10).map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>'
}
function comparison(){
 let changes=differences()
 return '<h2>'+esc($('#title').value)+'</h2><div class="fl-pair"><figure><img alt="Reference" src="'+esc(checkpoint.preview)+'"><figcaption>Reference · '+esc(new Date(checkpoint.time).toLocaleDateString())+'</figcaption></figure><figure><img alt="Current" src="'+picture(1100)+'"><figcaption>Current revision</figcaption></figure></div><h3>'+changes.length+' changes since the reference</h3><ol>'+changes.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'
}
function compare(){modal.className='fl-gallery';modal.innerHTML=closeBtn+comparison();modal.oninput=null;modal.showModal();refresh()}
function report(){return '<!doctype html><meta charset="utf-8"><title>LeoCanvas by Synthos revision report</title><style>body{max-width:1200px;margin:4vw auto;color:#1d3047;font:16px/1.55 Arial;padding:24px}.fl-pair{display:flex;gap:18px}figure{margin:0;width:49%}img{width:100%;border:1px solid #ddd}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.6 Arial}</style>'+comparison()+'<h3>Credits and references</h3><pre>'+esc(credits())+'</pre>'}
function reportFile(){download(report(),'revision.html','text/html')}

function checkPrint(mm){
 let min=Infinity,clips=0,rasters=0,lines=Infinity
 for(let o of c.getObjects()){
 let b=o.getBoundingRect(true,true)
 if(b.left<-.1||b.top<-.1||b.left+b.width>W+.1||b.top+b.height>H+.1)clips++
 }
 function inspect(o){
 let pt=Math.abs(o.getObjectScaling().scaleY)*mm*72/(W*25.4)
 if(o.fontSize)min=Math.min(min,o.fontSize*pt)
 if(o.stroke&&o.strokeWidth)lines=Math.min(lines,o.strokeWidth*pt)
 if(o.type==='group')o.getObjects().forEach(inspect)
 if(o.type==='image'&&!o.getSrc().startsWith('data:image/svg+xml'))rasters++
 }
 c.getObjects().forEach(inspect)
 return [mm+' × '+(mm*H/W).toFixed(1)+' mm',...(isFinite(min)?['Smallest label '+min.toFixed(1)+' pt']:[]),...(isFinite(lines)?['Thinnest object stroke '+lines.toFixed(2)+' pt']:[]),...(clips?[clips+' object(s) beyond the canvas']:[]),...(rasters?[rasters+' bitmap(s) need a vector replacement for PowerPoint']:[])].join(' · ')
}
function exportBox(format='PPTX'){
 modal.className='fl-export'
 modal.innerHTML=closeBtn+'<h2>Export figure</h2><label>Format<select id="fmt"><option value="PPTX">PowerPoint · editable vectors (.pptx)</option><option value="Kit">Publication kit (.zip)</option><option value="SVG">SVG · scalable artwork</option><option>PNG</option><option>PDF</option><option>JPEG</option></select></label><label id="layoutLabel">Slide layout<select id="layout"><option value="match">Match canvas</option><option value="wide">Widescreen 16∶9</option></select></label><label id="widthLabel">Width (mm) <input id="mm" type="number" min="10" max="500" value="180"></label><label id="resolution">Raster resolution<select id="dpi"><option>300</option><option selected>600</option><option>1200</option><option>150</option></select></label><label id="clearLabel"><input type="checkbox" id="clear"> Transparent background</label><p id="info"></p><div id="dimensions"></div><p id="err" role="alert"></p><div class="row"><button class="primary" id="go" onclick="output()">Download</button><button onclick="creditsFile()">Save credits</button></div>'
 $('#fmt').value=format;modal.oninput=measure;measure();modal.showModal();refresh()
}
function measure(){
 let mm=+$('#mm').value,dpi=+$('#dpi').value,w=Math.round(mm*dpi/25.4),h=Math.round(w*H/W),f=$('#fmt').value,wide=f==='PPTX'&&$('#layout').value==='wide',kit=f==='Kit'
 $('#layoutLabel').hidden=f!=='PPTX';$('#widthLabel').hidden=wide||kit;$('#resolution').hidden=kit||['PPTX','SVG'].includes(f);$('#clearLabel').hidden=!['PNG','SVG'].includes(f)
 $('#info').textContent=kit?'One project, two manuscript SVGs (85 and 180 mm), an editable widescreen PowerPoint, a print report and credits.'+(checkpoint?' Includes your before-and-after report.':' Pin a version in Review to include a change log.'):f==='PPTX'?'Icons become groups of editable PowerPoint paths. Labels stay editable. Credits appear in speaker notes. Review gradients and masks after export.':f==='SVG'?'Embeds vector artwork and keeps labels as text.':w+' × '+h+' px'+(f==='PDF'?' · raster PDF':'')
 $('#dimensions').textContent=kit?checkPrint(85)+'\n'+checkPrint(180):checkPrint(wide?Math.min(338.667,190.5*W/H)*.94:mm)
 $('#err').textContent=''
 return {w,h,mm,dpi,f,wide}
}
async function buildKit(){
 let files={}
 const addFile=async(name,data)=>files[name]=typeof data==='string'?fflate.strToU8(data):new Uint8Array(await data.arrayBuffer())
 await addFile('Talk.pptx',await figurePowerPoint(c.getObjects(),W,H,338.667,$('#title').value,credits(),true))
 for(let mm of [85,180])await addFile('Manuscript-'+mm+'mm.svg',await renderFile({mm,f:'SVG'}))
 await addFile('LeoCanvas-project.json',state())
 await addFile('Print-check.txt',[checkPrint(85),checkPrint(180),'Measurements refer to canvas text and strokes. Verify text inside imported artwork and icons separately. Check journal guidelines for font sizes, use of color, dimensions and accepted file types.'].join('\n\n'))
 await addFile('Credits.txt',credits())
 if(checkpoint)await addFile('Revision-report.html',report())
 return new Blob([fflate.zipSync(files,{level:5})],{type:'application/zip'})
}
async function output(){
 let p=measure(),button=$('#go')
 if(!p.wide&&p.f!=='Kit'&&(p.mm<10||p.mm>500))return $('#err').textContent='Choose a width between 10 and 500 mm.'
 button.disabled=true;button.textContent='Preparing…'
 try{
 await new Promise(r=>setTimeout(r,30))
 let blob=p.f==='Kit'?await buildKit():p.wide?await figurePowerPoint(c.getObjects(),W,H,338.667,$('#title').value,credits(),true):await renderFile(p,$('#clear').checked)
 download(blob,p.f==='Kit'?'zip':p.f.toLowerCase());modal.close()
 }catch(e){$('#err').textContent=e.message;console.error(e)}finally{button.disabled=false;button.textContent='Download'}
}
$('#desk').insertAdjacentHTML('beforebegin','<span id="modeName"></span>')
// Full severity color-vision simulations, linear RGB matrices after Machado et al. (2009).
document.body.insertAdjacentHTML('beforeend','<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>'+Object.entries({Deuteranopia:'0.367322 0.860646 -0.227968 0 0 0.280085 0.672501 0.047413 0 0 -0.011820 0.042940 0.968881 0 0',Protanopia:'0.152286 1.052583 -0.204868 0 0 0.114503 0.786281 0.099216 0 0 -0.003882 -0.048116 1.051998 0 0',Tritanopia:'1.255528 -0.076749 -0.178779 0 0 -0.078411 0.930809 0.147602 0 0 0.004733 0.691367 0.303900 0 0'}).map(([k,v])=>'<filter id="'+k+'"><feColorMatrix type="matrix" values="'+v+' 0 0 0 1 0"/></filter>').join('')+'</defs></svg>')
panel('Icons');zoom();start()

