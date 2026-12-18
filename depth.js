// Original SVG face plus an extruded alpha outline. The model option loads a separate mesh.
const depthStudio=(()=>{
 const matches={'Liposome':'liposome','Liposome with cargo':'loadedVesicle','Liver and gallbladder':'liver','Stomach and duodenum':'stomach','Kidney · coronal section':'kidney','Lungs and bronchi':'bronchi','Drug-loaded micelle':'micelle','Micelle':'micelle','Mandibular molar':'molar','Molar section':'molar','Animal cell':'animal','Red blood cell':'erythrocyte','Neutrophil':'neutrophil','Segmented neutrophil':'neutrophil','Light microscope':'microscope','Benchtop centrifuge':'centrifuge','Multiwell plate':'plate','Micropipette':'pipette','erythrocyte':'erythrocyte','neutrophil-granulocyte':'neutrophil','kidney-1':'kidney','heart':'heart','liver':'liver','stomach':'stomach','microscope':'microscope','centrifuge':'centrifuge','Pipette':'pipette'}
 const dialog=document.createElement('dialog')
 dialog.className='depth-dialog';dialog.setAttribute('aria-labelledby','depthTitle');document.body.append(dialog)
 const model=id=>modelStudio.items.find(i=>i.id===id)
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),round=x=>Math.round(x*100)/100
 const hex=rgb=>'#'+rgb.map(x=>clamp(Math.round(x),0,255).toString(16).padStart(2,'0')).join('')
 let state3=null,raf=0
 function credit(asset){
   return asset.art?'LeoCanvas by Synthos · Illustrated collection. '+(asset.source||''):[asset.a,asset.l,asset.u||'','https://github.com/duerrsimon/bioicons/blob/main/static/icons/'+asset.p.split('/').map(encodeURIComponent).join('/'),asset.l==='cc-0'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/by/'+asset.l.slice(-3)+'/'].join(' ')
 }
 const decode=d=>new TextDecoder().decode(Uint8Array.from(atob(d),v=>v.charCodeAt(0)))
 async function geometry(asset){
   const root=new DOMParser().parseFromString(decode(asset.d),'image/svg+xml').documentElement
   if(root.localName!=='svg')throw Error('Cannot read this SVG.')
   const [x,y,width,height]=root.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number)
   const image=new Image();image.src=url(asset);await image.decode()
   // Only the outline is sampled. All original curves and color regions stay in the face.
   const N=680,c=document.createElement('canvas'),scale=(N-12)/Math.max(width,height)
   c.width=c.height=N
   const ctx=c.getContext('2d'),w=width*scale,h=height*scale
   ctx.drawImage(image,(N-w)/2,(N-h)/2,w,h)
   const pixels=ctx.getImageData(0,0,N,N).data,bins=new Uint8Array(N*N)
   let R=0,G=0,B=0,total=0
   for(let i=0;i<bins.length;i++){
     let j=i*4
     if(pixels[j+3]<60)continue
     bins[i]=1
     let k=.001+(765-pixels[j]-pixels[j+1]-pixels[j+2])/765
     R+=pixels[j]*k;G+=pixels[j+1]*k;B+=pixels[j+2]*k;total+=k
   }
   const rings=modelStudio.rings(N,bins)
   if(!rings.length)throw Error('No visible outline detected.')
   const edge=hex([R,G,B].map((v,k)=>v/total*.69+[13,17,25][k]))
   // Preserve inherited fills, joins, CSS and namespace bindings when moving the root.
   let attrs=''
   for(const a of root.attributes)if(!['x','y','width','height','viewBox','preserveAspectRatio','xmlns','version'].includes(a.name))attrs+=' '+a.name+'="'+esc(a.value)+'"'
   const face='<g'+attrs+'>'+root.innerHTML+'</g>'
   return {N,w,h,scale,x,y,rings,edge,face,image,asset}
 }
 function relief(shape,v){
   const {asset,N,w,h,scale,x,y,rings,face}=shape
   const a=v.yaw*Math.PI/180,b=v.pitch*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
   const d=v.depth*(N-12)/100,dx=-sa*d,dy=ca*sb*d
   let left=-w*ca*.5+Math.min(0,dx)-3,top=-(h*cb+w*Math.abs(sb*sa))*.5+Math.min(0,dy)-3
   const W=w*ca+Math.abs(dx)+6,H=h*cb+w*Math.abs(sb*sa)+Math.abs(dy)+6
   const rgb=v.edge.match(/\w\w/g).map(c=>parseInt(c,16)),light=v.light*Math.PI/180
   const tone=k=>hex(rgb.map((c,i)=>c*(.54+k/16)+[4,6,10][i]))
   const project=([x,y])=>[(x-N/2)*ca,(x-N/2)*sa*sb+(y-N/2)*cb]
   let parts=[],back=''
   const pair=(x,y)=>round(x)+' '+round(y)
   if(d&&Math.hypot(dx,dy)>.1){
     for(let ring of rings){
       let points=ring.map(project)
       back+='M'+points.slice(0,-1).map(([x,y])=>pair(x+dx,y+dy)).join('L')+'Z'
       for(let j=1;j<points.length;j++){
         let [X,Y]=points[j-1],[U,V]=points[j]
         if((U-X)*dy-(V-Y)*dx>=0)continue
         let nx=ring[j][1]-ring[j-1][1],ny=ring[j-1][0]-ring[j][0],len=Math.hypot(nx,ny)
         let lightDot=(Math.sin(light)*ca*nx-.68*(sa*sb*nx+cb*ny)+Math.cos(light)*(sb*ny-sa*cb*nx))/len
         let k=clamp(Math.round(6+6*lightDot),0,14)
         let path='M'+pair(X,Y)+'L'+pair(X+dx,Y+dy)+' '+pair(U+dx,V+dy)+' '+pair(U,V)+'Z'
         parts.push({z:-sa*cb*(ring[j][0]-N/2)+sb*(ring[j][1]-N/2),k,path})
       }
     }
   }
   // Sort by distance and batch co-planar facets for compact editable PowerPoint output.
   const groups=new Map()
   for(let part of parts.sort((a,b)=>a.z-b.z)){
     let key=Math.round(part.z/48)*32+part.k
     if(!groups.has(key))groups.set(key,{color:tone(part.k),path:''})
     groups.get(key).path+=part.path
   }
   const walls=[...groups.values()].map(({color,path})=>'<path d="'+path+'" stroke-linejoin="round" fill="'+color+'" stroke="'+color+'" stroke-width=".85"/>').join('')
   const tX=-x*scale-w/2,tY=-y*scale-h/2
   const matrix=[ca*scale,sa*sb*scale,0,cb*scale,tX*ca,tX*sa*sb+tY*cb]
   const size=1800/Math.max(W,H)
   return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+Math.round(W*size)+'" height="'+Math.round(H*size)+'" viewBox="'+[left,top,W,H].join(' ')+'"><metadata>'+esc(credit(asset)+' · Adapted as a relief. Depth is illustrative.')+'</metadata>'+(back?'<path fill="'+tone(1)+'" d="'+back+'"/>':'')+walls+'<g transform="matrix('+matrix.join(' ')+')">'+face+'</g></svg>'
 }
 function defaults(shape,item){
   return {relief:{mode:'relief',yaw:26,pitch:18,depth:10,light:-42,edge:shape?.edge},model:item?{mode:'model',id:item.id,yaw:item.yaw,pitch:item.pitch,light:-36}:null}
 }
 function hint(s){
   if(s.mode==='model')return s.item.name+' · '+s.item.note+' This separate model has its own colors and shape.'
   return 'Extrudes the icon outline. Thickness is illustrative and does not represent anatomy.'
 }
 const selected=()=>state3.views[state3.mode]
 function controls(){
   let s=state3,v=selected(),mesh=s.mode==='model'
   for(let b of dialog.querySelectorAll('[data-mode]')){
     let yes=b.dataset.mode===s.mode;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',yes)
   }
   $('#depthNote').textContent=hint(s)
   $('#depthControls').innerHTML=[['yaw','Yaw',mesh?-180:-76,mesh?180:76],['pitch','Pitch',mesh?-90:-72,mesh?90:72],['light','Light',-90,90],...mesh?[]:[['depth','Thickness',1,36]]].map(([key,label,min,max])=>'<label>'+label+'<output id="read'+key+'"></output><input aria-label="'+label+'" type="range" data-axis="'+key+'" min="'+min+'" max="'+max+'" value="'+v[key]+'"></label>').join('')+(mesh?'':'<label class="edge">Edge color <input type="color" aria-label="Edge color" value="'+v.edge+'" id="depthEdge"></label>')
   $('#depthControls').oninput=e=>{
     if(e.target.id==='depthEdge')v.edge=e.target.value
     else v[e.target.dataset.axis]=+e.target.value
     update()
   }
   $('#depthCanvas').hidden=!mesh;$('#depthImage').hidden=mesh
   update()
 }
 function update(){
   if(!raf)raf=requestAnimationFrame(paint)
 }
 function paint(){
   raf=0;if(!state3||!dialog.open)return
   let s=state3,v=selected()
   dialog.querySelectorAll('[data-axis]').forEach(el=>{let key=el.dataset.axis;el.value=v[key];$('#read'+key).textContent=v[key]+(key==='depth'?'%':'°')})
   if(s.mode==='relief'){$('#depthImage').src=vectorURI(relief(s.shape,v));return}
   const canvas=$('#depthCanvas'),n=s.drag?315:680,scene=modelStudio.draw(v.id,v.yaw,v.pitch,n,v.light)
   canvas.height=canvas.width=n
   const ctx=canvas.getContext('2d'),bits=ctx.createImageData(n,n)
   scene.bins.forEach((p,i)=>{if(p){bits.data.set(scene.palette[p-1],4*i);bits.data[4*i+3]=255}})
   ctx.putImageData(bits,0,0)
 }
 function vector(s){
   let v=s.views[s.mode]
   return s.mode==='model'?modelStudio.snapshot(v.id,v):relief(s.shape,v)
 }
 function file(blob,name){
   let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name.replace(/[\\/:*?"<>|]/g,'-');a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 async function replaceFace(o,src,props){
   let size=Math.max(o.getScaledWidth(),o.getScaledHeight()),pos=o.getCenterPoint()
   let temp=await imageObj(src)
   o.setElement(temp.getElement())
   o.set(props);o.scale(size/Math.max(o.width,o.height));o.setPositionByOrigin(pos,'center','center');o.setCoords()
   c.setActiveObject(o);c.requestRenderAll();save();if(['Colors','Properties'].includes(tab))panel(tab)
 }
 async function apply(s,flat=false){
   let v=selected(),asset=s.asset,mesh=!flat&&s.mode==='model'
   let src=flat?url(asset):vectorURI(vector(s))
   let props={name:flat?(s.target?.relief?.name||clean(asset.n)):mesh?s.item.name:clean(asset.n)+' · Relief',
     model:mesh?s.item.id:null,asset:asset?.p||null,tone:asset?.tone||'Original',modified:!flat||!!asset.modified,
     relief:flat?null:{...v,name:s.target?.relief?.name||s.target?.name||asset?.n,custom:asset?.tone==='Custom'?asset.d:undefined}}
   if(s.target)await replaceFace(s.target,src,props)
   else add((await imageObj(src,Math.min(W,H)*.31)).set(props))
   dialog.close()
   if(modal.open&&modal.classList.contains('art-preview'))modal.close()
 }
 async function recolor(o,asset){
   if(o.relief.mode!=='relief')return
   let shape=await geometry(asset),view={...o.relief,custom:asset.tone==='Custom'?asset.d:undefined}
   await replaceFace(o,vectorURI(relief(shape,view)),{modified:true,tone:asset.tone||'Original',relief:view})
 }
 function original(o){
   let a=lib.find(x=>x.p===o?.asset)
   if(!a)return null
   if(o.tone==='Custom')return {...a,d:o.relief?.custom||o.getSrc().split(',')[1],modified:true,tone:'Custom'}
   return toned(a,o.tone)
 }
 async function open(asset=null,target=null){
   const prior=target?.relief,item=model(prior?.id||target?.model||matches[asset?.n])
   if(!asset&&!item)return msg('Select a library icon first.')
   const s={asset,target,item,mode:prior?.mode||(item&&(!asset||!['Liver and gallbladder','Stomach and duodenum','Kidney · coronal section','Lungs and bronchi','Molar section'].includes(asset.n))?'model':'relief'),drag:null}
   state3=s
   dialog.innerHTML='<button class="fl-close" aria-label="Close 3D editor">'+ic('x')+'</button><small>'+esc(asset?clean(asset.n):item.name)+'</small><h2 id="depthTitle">'+(prior?'Edit 3D':'Make 3D')+'</h2><div id="depthWork">Loading artwork…</div>'
   dialog.querySelector('.fl-close').onclick=()=>dialog.close()
   dialog.onclose=()=>{if(!dialog.open)state3=null}
   dialog.showModal();refresh()
   try{
     if(asset)s.shape=await geometry(asset)
   }catch(err){if(!item){$('#depthWork').textContent=err.message;return} s.mode='model'}
   if(state3!==s||!dialog.open)return
   s.views=defaults(s.shape,item)
   if(prior)s.views[s.mode]={...s.views[s.mode],...prior}
   const picker=s.shape&&item?'<div class="art-choices"><button data-mode="model">3D model</button><button data-mode="relief">Icon relief</button></div>':'<b>'+(item?'3D model':'Icon relief')+'</b>'
   $('#depthWork').innerHTML='<div class="depthBody"><div><div id="depthStage"><canvas id="depthCanvas" hidden></canvas><img alt="Relief preview" draggable="false" hidden id="depthImage"></div><div class="row depthCaption">'+ic('move-3d')+'Drag to rotate<span class="push"></span><button id="depthReset">Reset view</button></div></div><div>'+picker+'<p id="depthNote"></p><div id="depthControls"></div></div></div><p id="depthError" role="alert"></p><div class="row depthActions"><button id="depthGlb">'+ic('box')+'Save GLB</button><button id="depthSvg">Save SVG</button><div class="push"></div>'+(prior&&asset?'<button id="depthFlat">Restore 2D</button>':'')+'<button class="primary" id="depthApply">'+(target?'Update icon':'Add to canvas')+'</button></div>'
   dialog.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{s.mode=b.dataset.mode;controls()})
   $('#depthReset').onclick=()=>{s.views[s.mode]=defaults(s.shape,item)[s.mode];controls()}
   const stage=$('#depthStage')
   stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);s.drag=[e.clientX,e.clientY,selected().yaw,selected().pitch]}
   stage.onpointermove=e=>{
     if(!s.drag)return
     let v=selected(),[X,Y,a,b]=s.drag,m=s.mode==='model',yaw=Math.round(a+(e.clientX-X)*.69)
     v.yaw=m?((yaw+5400+180)%360)-180:clamp(yaw,-76,76)
     v.pitch=clamp(Math.round(b-(e.clientY-Y)*.69),m?-90:-72,m?90:72);update()
   }
   stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=()=>{s.drag=null;update()}
   const run=(id,fn)=>{let el=$(id);if(el)el.onclick=async()=>{el.disabled=true;try{await fn()}catch(e){$('#depthError').textContent=e.message}finally{el.disabled=false}}}
   run('#depthApply',()=>apply(s))
   run('#depthFlat',()=>apply(s,true))
   const name=()=>s.mode==='model'?item.name:clean(asset.n)+' - Relief'
   run('#depthSvg',()=>file(new Blob([vector(s)],{type:'image/svg+xml'}),name()+'.svg'))
   run('#depthGlb',async()=>{
     let v={...selected()},title=name(),m=s.mode==='model'
     const blob=await makeGLB({id:m?item.id:null,view:v,shape:s.shape,name:title,credit:m?(modelStudio.credit(item.id)||'LeoCanvas by Synthos · Schematic mesh'):credit(asset)+' · Converted to an illustrative relief.'})
     file(blob,title+'.glb')
   })
   controls();refresh()
 }
 return {hasMesh:x=>!!model(matches[x.n]),open,original,geometry,relief,recolor,selected,can:o=>o?.type==='image'&&(o.asset||o.relief),edit:()=>open(original(active()),active())}
})()

