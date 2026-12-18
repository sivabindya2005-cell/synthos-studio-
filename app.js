const $=q=>document.querySelector(q),F=fabric,c=new F.Canvas('paper',{preserveObjectStacking:true}),ink='#1e304a',violet='#6447dd',url=x=>x.hd?'MedicalAtlas/HD/'+x.hd+'.png':x.material?'data:image/png;base64,'+materialThumbs[x.idx]:(x.raster?'data:image/png;base64,':'data:image/svg+xml;base64,')+x.d,
esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),ic=i=>'<i data-lucide="'+i+'"></i>',refresh=()=>lucide.createIcons(),
btn=(icon,label,action,show=false,cls='')=>`<button class="${cls}" title="${label}" aria-label="${label}" onclick="${action}">${ic(icon)}${show?'<span>'+label+'</span>':''}</button>`,
active=()=>c.getActiveObject(),center=(x=W/2,y=H/2)=>({originX:'center',originY:'center',left:x,top:y}),find=n=>lib.find(x=>x.n===n&&x.a==='Servier')||lib.find(x=>x.n===n),clean=n=>n.replace(/[_-]/g,' ').replace(/^./,s=>s.toUpperCase())
F.Object.NUM_FRACTION_DIGITS=7
Object.assign(F.Object.prototype,{transparentCorners:false,cornerColor:'white',cornerStrokeColor:violet,borderColor:violet,cornerSize:10,cornerStyle:'circle',padding:3})
let figureMeta={},checkpoint=null
let W=1200,H=800,z=1,historyList=[],pos=-1,busy=false,tab='Icons',timer,clipboard,auto=true
function msg(t){clearTimeout(timer);$('#notice').hidden=false;$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').hidden=true,3500)}
function zoom(v){auto=!v;let d=$('#desk');z=v?Math.min(5,Math.max(.05,v)):Math.max(.04,Math.min((d.clientWidth-80)/W,(d.clientHeight-80)/H));c.setDimensions({width:W*z,height:H*z});c.setZoom(z);$('footer').innerHTML=btn('settings-2','Canvas','panel(\'Canvas\')',true)+'<small>'+W+' × '+H+'</small><div class="push"></div>'+btn('minus','Zoom out','zoom(z/1.2)')+Math.round(z*100)+'%'+btn('plus','Zoom in','zoom(z*1.2)')+btn('maximize','Fit','zoom()',true);refresh()}
window.onresize=()=>zoom(auto?0:z)
function walk(a,f){a.forEach(o=>{f(o);if(o.objects)walk(o.objects,f)})}
function state(){ensureIds(c.getObjects());let scene=c.toJSON(['uid','name','asset','modified','tone','model','relief','locked','selectable','evented']);walk(scene.objects,o=>{if(o.asset&&!o.modified)o.src=''});return JSON.stringify({W,H,figureMeta,checkpoint,title:$('#title').value,scene})}
function save(){if(busy)return;let s=state();if(historyList[pos]!==s){historyList.splice(pos+1);historyList.push(s);if(historyList.length>45)historyList.shift();pos=historyList.length-1}
try{localStorage.figureLab1=s;$('#status').textContent='Saved locally'}catch{$('#status').textContent='Save a file to keep changes'}if(tab==='3D')depthSelection();toolbar();if(['Layers','Review','Credits'].includes(tab))panel(tab)}
async function restore(s,record=false){if(busy)return;try{let d=JSON.parse(s);if(!(d.W>=100&&d.W<=5000&&d.H>=100&&d.H<=5000))throw Error();walk(d.scene.objects,o=>{if(o.asset&&!o.modified)o.src=url(lib.find(x=>x.p===o.asset));if(o.type==='image'&&!/^data:image\//.test(o.src))throw Error()});busy=true;await new Promise(done=>c.loadFromJSON(d.scene,done));W=d.W;H=d.H;figureMeta=d.figureMeta||{};checkpoint=d.checkpoint||null;$('#title').value=d.title;zoom();busy=false;if(!record&&pos>=0)historyList[pos]=state();save()}catch{busy=false;msg('Could not load this project')}}
function undo(k){if(historyList[pos+k]&&!busy)restore(historyList[pos+=k])}
function add(o){c.add(o);c.setActiveObject(o);save();c.requestRenderAll()}
function change(props){let a=active();if(!a)return;a.set(props);a.setCoords();c.requestRenderAll();save()}
async function imageObj(x,size=170,X=W/2,Y=H/2){let full=x.hd?await fullAtlas(x):x.material?await renderRelief(x):null;return new Promise((done,fail)=>F.Image.fromURL(typeof x==='string'?x:full||url(x),(o,err)=>{if(err||!o.width)return fail(Error('Image failed'));o.set({...center(X,Y),asset:x.p,modified:!!x.modified,tone:x.tone||'Original',name:x.n?clean(x.n):'Imported image',objectCaching:false});o.scale(size/Math.max(o.width,o.height));done(o)}))}
function insert(x,X,Y){imageObj(x,Math.min(W,H)*.22,X,Y).then(add).catch(()=>msg('Could not load image'))}
function label(t,x,y,size=26,bold=false,color=ink){return new F.IText(t,{...center(x,y),fontFamily:'Arial',fontSize:size,fontWeight:bold?'bold':'normal',fill:color,name:'Text',textAlign:'center'})}
function rect(x,y,w,h,fill,r=12){return new F.Rect({...center(x,y),width:w,height:h,rx:r,ry:r,fill,strokeWidth:0})}
function route(path,color=ink,line=3){return new F.Path(path,{fill:null,stroke:color,strokeWidth:line,strokeLineCap:'round',strokeLineJoin:'round'})}
function arrow(x,y,L=180,color=ink){return new F.Path('M0 0 H'+L+' m-16 -11 l16 11 -16 11',{...center(x,y),fill:null,stroke:color,strokeWidth:4,strokeLineJoin:'round',strokeLineCap:'round'})}
const templates=['Blood cell differentiation','Human organs','Immunoglobulin classes','Cell morphology','Laboratory instruments','Blank canvas']
async function originalLayout(i){
let a=[],put=(...os)=>a.push(...os),pic=(n,x,y,size)=>{let replacements={'erythrocyte':'Red blood cell','monocyte':'Monocyte','neutrophil-granulocyte':'Neutrophil'};let art=illustrated.find(o=>o.n===replacements[n]);put(imageObj(art||find(n),size,x,y))}
if(i!==5){put(label(templates[i],600,66,42,true),rect(600,115,1080,2,'#dde3ee'))}
if(!i){
let blue='#3366ac',teal='#087c7b'
pic('hematopoetic-stem-cell',600,205,126)
put(label('Hematopoietic stem cell',600,296,25,true))
for(let j of [0,1]){
let x=320+560*j,k=j?teal:blue
put(rect(x,550,520,400,j?'#eff9f7':'#f0f5fd',22),route('M'+(j?687:513)+' 210 H'+x+' V333 m-9 -12 l9 12 9 -12',k,4))
pic(j?'lymphoid-stem-cell':'myeloid-stem-cell',x-145,428,105)
put(label((j?'Lymphoid':'Myeloid')+' progenitor',x+62,428,25,true,k))
put(route('M'+x+' 487 V516 M'+(x-161)+' 544 V516 h322 V544 M'+x+' 516 V544',k),...[x-161,x,x+161].map(t=>route('M'+(t-7)+' 536 l7 9 7 -9',k)))
let ns=j?['b-lymphocyte','t-lymphocyte','nk-cell']:['erythrocyte','monocyte','neutrophil-granulocyte']
ns.forEach((n,h)=>{let xx=x+(h-1)*161;pic(n,xx,624,115);put(label((j?['B cell','T cell','NK cell']:['Erythrocyte','Monocyte','Neutrophil'])[h],xx,710,23,true))})
}
put(label('Selected lineages  •  Intermediate stages omitted  •  Not to scale',600,777,17,false,'#556580'))
}else if(i!==5){
let rows=[null,['brain-1','heart','lung','liver','kidney-1','heart-chambers-visible'],['igA-immunoglobulin','igD-immunoglobulin','igE-immunoglobulin','igG-immunoglobulin','igM-immunoglobulin'],['monocyte','macrophage','erythrocyte','neutrophil-granulocyte','eosinophil-granulocyte','basophil-granulocyte'],['microscope','centrifuge','spectrophotometer','incubator','Beakers','Pipette']][i]
rows.forEach((n,h)=>{let x=230+h%3*370+(rows.length===5&&h>2?185:0),y=h<3?280:595
put(rect(x,y+16,340,290,h<3?'#f3f6fc':'#eff9f7',18));pic(n,x,y-15,196);put(label(i===2?'Ig'+n[2]:i===1?['Brain','Heart','Lung','Liver','Kidney','Heart chambers'][h]:clean(n.split('-granulocyte')[0]),x,y+115,24,true))})
}
return Promise.all(a)}
function template(i){return useLayout(baseTemplates[i])}
function remove(){let os=c.getActiveObjects();c.discardActiveObject();os.forEach(o=>c.remove(o));save()}
function copy(paste=false){active()?.clone(o=>{clipboard=o;if(paste)pasteCopy()},['name','asset','modified','tone','model','relief'])}
function pasteCopy(){clipboard?.clone(o=>{c.discardActiveObject();o.set({left:o.left+24,top:o.top+24});if(o.type==='activeSelection'){o.canvas=c;o.forEachObject(a=>c.add(a));c.setActiveObject(o)}else add(o);clipboard.left+=24;clipboard.top+=24;save();c.requestRenderAll()},['name','asset','modified','tone','model','relief'])}
function toolbar(){
let o=active(),txt=o?.type==='i-text'
$('nav').innerHTML=btn('undo-2','Undo','undo(-1)')+btn('redo-2','Redo','undo(1)')+'<div class="sep"></div>'+btn('mouse-pointer-2','Select','c.discardActiveObject();c.requestRenderAll()',false,'active')+btn('type','Text','newText()')+btn('move-right','Arrow','add(arrow(W/2,H/2))')+btn('shapes','Shapes',"panel('Shapes')")+'<div class="sep"></div>'+
(!o?'<small>Shift-click to select multiple objects</small>':(txt?`<select onchange="change({fontFamily:this.value})">${['Arial','Georgia','Times New Roman','Courier New'].map(f=>'<option '+(f===o.fontFamily?'selected':'')+'>'+f+'</option>').join('')}</select><input type="number" title="Font size" min="5" value="${o.fontSize}" onchange="change({fontSize:Math.max(5,+this.value)})">`+btn('bold','Bold',"change({fontWeight:active().fontWeight==='bold'?'normal':'bold'})",false,o.fontWeight==='bold'?'active':''):'')+
(o.type==='image'?(depthStudio.can(o)?btn('box',o.relief?'Edit 3D':'Make 3D','depthStudio.edit()',true,'make3d'):'')+(o.relief?.mode==='model'?'':btn('palette','Edit SVG colors',"panel('Colors')")):['group','activeSelection'].includes(o.type)?'':`<input type="color" title="Color" value="${o.stroke||o.fill}" onchange="change({${o.stroke?'stroke':'fill'}:this.value})">`)+
(o.type==='activeSelection'?btn('group','Group','active().toGroup();save()'):o.type==='group'?btn('ungroup','Ungroup','active().toActiveSelection();save()'):'')+
btn('settings-2','Properties',"panel('Properties')")+btn('copy','Duplicate','copy(true)')+btn('flip-horizontal','Flip','change({flipX:!active().flipX})')+btn('bring-to-front','Front','c.bringToFront(active());save()')+btn('send-to-back','Back','c.sendToBack(active());save()')+btn('trash-2','Delete','remove()'))+'<div class="push"></div>'+btn('layers','Layers',"panel('Layers')")
$('nav button').disabled=pos<1;$('nav button:nth-child(2)').disabled=pos>=historyList.length-1;refresh()}
function newText(){let o=label('Text',W/2,H/2,32);add(o);o.enterEditing();o.selectAll()}
const featured='heart brain-1 lung erythrocyte monocyte macrophage mitochondria antibody kidney-1 microscope centrifuge liver b-lymphocyte t-lymphocyte neutrophil-granulocyte Pipette Beakers incubator'.split(' ').map(find).filter(Boolean),library=atlasLibrary([...medicalAtlas,...illustrated,...featured,...lib]),tabs={Templates:'panels-top-left',Icons:'layout-grid',Shapes:'shapes',Text:'type','3D':'box',Upload:'image-up',Layers:'layers',Canvas:'settings-2',Review:'git-compare',Credits:'book-open'}
let query='',category='',limit=60
function panel(t){
tab=t;$('aside').innerHTML=Object.entries(tabs).map(([s,i])=>btn(i,s,"panel('"+s+"')",true,t===s?'active':'')).join('')
let o=active(),s='',a=W/2,b=H/2
if(t==='Icons')s=artElements()
if(t==='Templates')s=gallerySide()
if(t==='Text')s=[['Heading',44],['Subheading',32],['Label',24],['Caption',18]].map(([n,k])=>btn('type',n,"add(label('"+n+"',W/2,H/2,"+k+","+(k>24)+"))",true)).join('')+'<p>Double-click text to edit it.</p>'
if(t==='Shapes')s=Object.entries({Rectangle:"rect(W/2,H/2,220,120,'#c5d8fc')",Circle:"new F.Circle({...center(),radius:78,fill:'#86d4ce'})",Triangle:"new F.Triangle({...center(),width:150,height:130,fill:'#ffbc98'})",Arrow:'arrow(W/2,H/2)',Line:"route('M'+(W/2-90)+' '+H/2+'h180')",Curve:"route('M'+(W/2-90)+' '+H/2+'q90 -100 180 0')"}).map(([n,k])=>btn('plus',n,'add('+k+')',true)).join('')
if(t==='Upload')s=btn('upload','Import image',"$('#upload').click()",true)+'<p>PNG, SVG, JPEG or WebP. Check image rights and resolution before submitting.</p>'
if(t==='Canvas')s=`<label>Width × height</label><div class="row"><input id="w" type="number" value="${W}"><input id="h" type="number" value="${H}"></div><button onclick="resize()">Resize canvas</button><p>100–5000 units per side. Objects retain their size.</p>`+btn('file-plus','New blank figure','template(5)',true)
if(t==='Layers')s=c.getObjects().map((x,i)=>`<div class="row"><button class="${x===o?'active':''}" onclick="selectLayer(${i})" style="flex:1;overflow:hidden">${esc((x.text||x.name||x.type).slice(0,19))}</button>${btn(x.locked?'lock':'lock-open','Toggle lock','lock('+i+')')}</div>`).reverse().join('')
if(t==='Properties'&&o)s=['left','top','angle','opacity','scaleX','scaleY',...(o.stroke?['strokeWidth']:[])].map(k=>`<label>${k}<input type="number" step="${k.includes('scale')?.01:k==='opacity'?.1:1}" value="${+o[k].toFixed(3)}" onchange="change({${k}:+this.value})"></label>`).join('')+btn('align-center','Center object','c.centerObject(active());save()',true)
if(t==='Credits')s=creditPanel();if(t==='Review')s=reviewPanel()
if(t==='Molecules')s=btn('arrow-left','3D studio',"panel('3D')",true)+modelUI();if(t==='3D')s='<div id="depthSelection"></div>'+(window.modelStudio?.html()||modelUI())
if(t==='Colors'&&o)s=colors(o)
$('#panel').innerHTML='<h2>'+(t==='Icons'?'Icon library':t)+'</h2><div class="'+(t==='Icons'?'':'stack')+'">'+s+'</div>';if(t==='Icons')grid();if(t==='Molecules'||(t==='3D'&&!window.modelStudio))preview();if(t==='3D'&&window.modelStudio){depthSelection();modelStudio.mount();$('#saveMesh').insertAdjacentHTML('beforebegin','<button onclick="buildViews()" title="Replace canvas with three editable views. Undo restores the previous figure.">Create three-view figure</button>')};if(t==='Templates')paintGallery($('#panel'));if(t==='Review')updateReview();refresh()}

function depthSelection(){
 const box=$('#depthSelection')
 if(!box)return
 const o=active()
 box.innerHTML=depthStudio.can(o)?btn('box',o.relief?'Edit 3D':'Make 3D','depthStudio.edit()',true,'make3d'):'<small>Select a library icon to make a relief, or choose a model below.</small>'
}
function resize(){let w=+$('#w').value,h=+$('#h').value;if(Math.min(w,h)<100||Math.max(w,h)>5000)return msg('Use 100 to 5000 units');W=w;H=h;zoom();save()}
function selectLayer(i){let o=c.item(i);if(o.locked)return msg('Unlock first');c.setActiveObject(o);c.requestRenderAll();panel('Layers')}
function lock(i){let o=c.item(i);c.discardActiveObject();o.set({locked:!o.locked,selectable:o.locked,evented:o.locked});save();c.requestRenderAll()}
function colors(o){if(o.relief?.mode==='model')return '<p>Use Edit 3D to change the model view and lighting.</p>';if(!o.getSrc?.().startsWith('data:image/svg+xml;base64,'))return '<p>Select a library icon to edit its palette.</p>'
let matches=atob(o.relief?depthStudio.original(o).d:o.getSrc().split(',')[1]).match(/#(?:[\da-f]{6}|[\da-f]{3})\b/gi)||[]
return (o.asset?'<b>Palette</b>'+swatches(o.tone||'Original','applyArtTone')+'<small>A preset replaces any custom colors.</small>':'')+'<p>Replace a color in this icon.</p>'+[...new Set(matches)].map(v=>'<label>'+v+'<input type="color" value="'+(v.length===4?v.replace(/[^#]/g,m=>m+m):v)+'" onchange="recolor(\''+v+'\',this.value)"></label>').join('')}
function recolor(v,n){let o=active();if(!o?.getSrc)return;if(o.relief){let x=depthStudio.original(o);return depthStudio.recolor(o,{...x,tone:'Custom',modified:true,d:btoa(atob(x.d).replace(new RegExp(v+'\\b','g'),n))})}let s=atob(o.getSrc().split(',')[1]).replace(new RegExp(v+'\\b','g'),n);o.setSrc('data:image/svg+xml;base64,'+btoa(s),()=>{o.modified=true;o.tone='Custom';c.requestRenderAll();save();panel('Colors')})}
const models={'Water':[[0,0,0,'O'],[.79,.61,0,'H'],[-.79,.61,0,'H']],'Methane':[[0,0,0,'C'],[1,1,1,'H'],[-1,-1,1,'H'],[-1,1,-1,'H'],[1,-1,-1,'H']],'Ammonia':[[0,0,0,'N'],[1,.4,0,'H'],[-.5,.4,.866,'H'],[-.5,.4,-.866,'H']],'Carbon dioxide':[[0,0,0,'C'],[-1,0,0,'O'],[1,0,0,'O']]}
function modelUI(){return '<select id="m" onchange="preview()">'+Object.keys(models).map(n=>'<option>'+n+'</option>').join('')+'</select><div id="preview"></div>'+['Yaw','Pitch'].map((k,i)=>'<label>'+k+'<input id="'+k+'" oninput="preview()" type="range" min="-180" max="180" value="'+(i?18:22)+'"></label>').join('')+'<select id="style" onchange="preview()"><option>Ball and stick</option><option>Space filling</option></select><button onclick="placeModel()">Add view to canvas</button><p>Schematic 3D models. The inserted view is a vector snapshot.</p>'}
function projection(){
let r=$('#Yaw').value*Math.PI/180,t=$('#Pitch').value*Math.PI/180,co=Math.cos,si=Math.sin,m=$('#m').value,k=m==='Methane'?54:83,
points=models[m].map(([x,y,z,e],i)=>{let b=z*co(r)-x*si(r);return [130+k*(x*co(r)+z*si(r)),130+k*(y*co(t)-b*si(t)),y*si(t)+b*co(t),e,i]}),defs='',items=[]
points.forEach(([x,y,z,e,i])=>{let color={H:'#c1ccde',O:'#db3647',C:'#353c51',N:'#2855cf'}[e]
defs+='<radialGradient id="a'+i+'" cx=".32" cy=".25" r=".75"><stop stop-color="white"/><stop offset=".45" stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'"/><stop offset="1" stop-color="#222"/></radialGradient>'
if(i)items.push([z/2,`<path d="M130 130 L${x} ${y}" stroke="#8896ab" stroke-width="12"/>`])
items.push([z,`<circle cx="${x}" cy="${y}" r="${(e==='H'?20:32)*($('#style').selectedIndex?1.8:1)*(1+z*.07)}" fill="url(#a${i})" stroke="${color}"/>`])})
return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 260 260"><defs>'+defs+'</defs>'+items.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')+'</svg>'}
function preview(){$('#preview').innerHTML=projection();$('#preview svg').style='width:100%;height:auto'}
async function placeModel(){let o=await imageObj('data:image/svg+xml;base64,'+btoa(projection()),300);o.name=$('#m').value+' • 3D';add(o)}
function credits(){return provenance()+assetCredits()}
function assetCredits(){let paths=new Set;walk(JSON.parse(state()).scene.objects,o=>{if(o.asset)paths.add(o.asset)})
if(!paths.size)return '';let fresh=[...paths].filter(p=>p.startsWith('figurelab/')),sources=[...paths].filter(p=>!fresh.includes(p)),own=fresh.length?'LeoCanvas by Synthos · Illustrated collection\n'+fresh.map(p=>lib.find(x=>x.p===p)).map(x=>x?.n+(x?.raster?' (AI-generated raster illustration)':'')+(x?.source?' · '+x.source:'')).join('\n')+'\nIllustrative artwork. Colors and relative sizes are illustrative.\n\n':'';if(!sources.length)return own;return own+sources.map(p=>{let x=lib.find(a=>a.p===p);return clean(x.n)+' — '+(x.a==='Servier'?'Servier Medical Art':x.a)+' '+(x.u||'')+'\nhttps://github.com/duerrsimon/bioicons/blob/main/static/icons/'+p.split('/').map(encodeURIComponent).join('/')+'\n'+(x.l==='cc-0'?'CC0 https://creativecommons.org/publicdomain/zero/1.0/':'CC BY '+x.l.slice(-3)+' https://creativecommons.org/licenses/by/'+x.l.slice(-3)+'/')}).join('\n\n')+'\n\nArtwork via Bioicons. Adapted for layout, sizing and any selected color palette or relief. Document additional edits, including color changes, and credit imported artwork separately.'}
function download(data,ext,type){let a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.download=($('#title').value||'Figure')+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function creditsFile(){download(credits(),'credits.txt','text/plain')}
function pngDpi(bytes,dpi){let chunk=new Uint8Array(21),v=new DataView(chunk.buffer);v.setUint32(0,9);chunk.set([112,72,89,115],4);for(let i of [8,12])v.setUint32(i,Math.round(dpi/.0254));chunk[16]=1;let crc=-1;for(let n of chunk.slice(4,17)){crc^=n;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}v.setUint32(17,~crc);let end=String.fromCharCode(...bytes.slice(37,41))==='pHYs'?54:33;return new Blob([bytes.slice(0,33),chunk,bytes.slice(end)],{type:'image/png'})}
async function renderFile({w,h,mm,dpi,f},transparent=false){
let height=mm*H/W
if(f==='PPTX')return figurePowerPoint(c.getObjects(),W,H,mm,$('#title').value,credits())
if(f==='SVG'){c.svgViewportTransformation=false
let xml=c.toSVG({width:mm+'mm',height:height+'mm',viewBox:{x:0,y:0,width:W,height:H}}).replace('</desc>','</desc><metadata>'+esc(credits())+'</metadata>'+(transparent?'':'<rect width="100%" height="100%" fill="white"/>'))
return new Blob([xml],{type:'image/svg+xml'})}
if(w*h>45000000||Math.max(w,h)>15000)throw Error('Reduce resolution or print width')
let mult=w/(W*z),canvas=c.toCanvasElement(mult,{width:(w+.00001)/mult,height:(h+.00001)/mult}),ctx=canvas.getContext('2d')
if(!transparent||f!=='PNG'){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
if(f==='PDF'){let pdf=new jspdf.jsPDF({unit:'mm',format:[mm,height],orientation:mm>height?'l':'p'});pdf.addImage(canvas,'PNG',0,0,mm,height,undefined,'FAST');return pdf.output('blob')}
let blob=await new Promise(r=>canvas.toBlob(r,'image/'+f.toLowerCase(),.98)),bytes=new Uint8Array(await blob.arrayBuffer())
if(f==='PNG')return pngDpi(bytes,dpi)
if(String.fromCharCode(...bytes.slice(6,10))==='JFIF'){bytes[13]=1;let v=new DataView(bytes.buffer);v.setUint16(14,dpi);v.setUint16(16,dpi)}return new Blob([bytes],{type:'image/jpeg'})}
$('#files').innerHTML=btn('panels-top-left','Gallery','openGallery()',true)+btn('folder-open','Open',"$('#open').click()",true)+btn('save','Save',"download(state(),'json','application/json')",true)+btn('download','Export','exportBox()',true,'primary')
$('#upload').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader;r.onload=()=>insert(r.result);r.readAsDataURL(f);e.target.value=''}
$('#open').onchange=async e=>{if(e.target.files[0])await restore(await e.target.files[0].text(),true);e.target.value=''}
$('#title').onchange=save
c.upperCanvasEl.ondragover=e=>e.preventDefault()
c.upperCanvasEl.ondrop=e=>{e.preventDefault();let p=c.getPointer(e),x=lib[e.dataTransfer.getData('text/plain').split('icon:')[1]];if(x)insert(toned(x,artMode),p.x,p.y)}
for(let k of ['selection:created','selection:updated','selection:cleared'])c.on(k,()=>{if(tab==='3D')depthSelection();toolbar();if(['Properties','Colors'].includes(tab))panel(tab)})
c.on('object:modified',save);c.on('text:editing:exited',save)
document.onkeydown=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||active()?.isEditing||$('dialog[open]'))return
let k=e.key.toLowerCase(),o=active(),fn=e.ctrlKey||e.metaKey?{z:()=>undo(e.shiftKey?1:-1),y:()=>undo(1),c:()=>copy(),v:pasteCopy,d:()=>copy(true),s:()=>download(state(),'json','application/json'),a:()=>{c.discardActiveObject();c.setActiveObject(new F.ActiveSelection(c.getObjects().filter(x=>!x.locked),{canvas:c}));c.requestRenderAll()}}[k]:{delete:remove,backspace:remove,escape:()=>{c.discardActiveObject();c.requestRenderAll()}}[k]
if(fn){e.preventDefault();fn()}else if(o&&k.startsWith('arrow')){e.preventDefault();let d=e.shiftKey?10:1;change({left:o.left+d*((k==='arrowright')-(k==='arrowleft')),top:o.top+d*((k==='arrowdown')-(k==='arrowup'))})}}

async function start(){let s;try{s=localStorage.figureLab1}catch{}if(s&&!location.search)await restore(s);else await template(0)}
