const openRender=(()=>{
 const online=location.origin==='http://127.0.0.1:8716'
 const d=document.createElement('dialog')
 d.id='leoRender'
 d.setAttribute('aria-labelledby','renderTitle')
 document.body.append(d)
 d.innerHTML=`<style>
 #leoRender{width:min(860px,94vw);max-height:92vh;padding:24px;border:0;border-radius:20px;color:#1e304a}
 #leoRender::backdrop{background:#17204475}
 #leoRender h2{margin:0;font-size:21px}
 #leoRender section{padding:0;border:0;display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:18px 0}
 #leoRender label{display:block;font-size:12px;font-weight:600;margin-bottom:12px}
 #leoRender :is(textarea,select){width:100%;margin-top:6px;border:1px solid #d1d7e4;border-radius:9px;background:white;color:inherit;padding:9px;font:14px/1.4 system-ui;height:auto}
 #leoRender textarea{resize:vertical}
 #leoRender p{font:13px/1.5 system-ui;color:#4a586f;margin:8px 0}
 #leoRender [hidden]{display:none!important}
 #leoRender figure{margin:0;display:grid;place-items:center;background:#f5f6fb;border:1px solid #e1e5ef;border-radius:16px;overflow:hidden;min-height:215px}
 #leoRender img{width:100%;height:100%;max-height:375px;object-fit:contain;background:white}
 #leoRender .actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
 #leoRender button{min-height:35px}
 #leoRender .actions b{margin-right:auto}
 #leoRender output{display:block;font-size:13px;line-height:1.5;margin:12px 0}
 #leoRender button:disabled{opacity:.5;cursor:default}
 #renderLaunch{color:#5032bd;background:#eeeaff;font-weight:600}
 @media(max-width:740px){#leoRender section{grid-template-columns:1fr}#renderLaunch span{display:none}}
 </style>
 <div class="actions"><h2 id="renderTitle">Illustration studio</h2><b></b><button aria-label="Close" id="exitRender">✕</button></div>
 <section><div>
 <label>Source<select id="engine"><option value="ai">AI · Photorealistic 3D</option><option value="local">Offline · Studio icons</option></select></label>
 <label>Subject and details<textarea id="subject" rows="3" maxlength="1800" placeholder="Mitochondrion with a cutaway revealing the cristae"></textarea></label>
 <div id="aiSettings"><div class="actions"><label>View<select id="view"><option>Three-quarter</option><option>Frontal</option><option>Isometric</option></select></label>
 <label>Background<select id="bg"><option value="transparent">Transparent</option><option value="opaque">Pure white</option></select></label></div>
 <label>AI resolution<select id="pixels"><option>1024x1024</option><option selected>2048x2048</option><option>3840x2160</option><option>2160x3840</option></select></label>
 <p id="aiNote"></p><button id="copyPrompt">Copy full prompt</button></div>
 <p id="offlineNote">Search by subject. This uses existing vectors and keeps your command on this device.</p>
 <button class="primary" id="generate"></button></div>
 <figure><p id="placeholder">Preview your illustration here</p><img hidden alt="Render preview" id="result"></figure></section>
 <output aria-live="polite"></output>
 <div class="actions"><button id="nextMatch" hidden>Next match</button><b></b><button id="native" disabled>Save PNG</button><button id="large" disabled>8K PNG</button><button id="place" class="primary" disabled>Add to canvas</button></div>`
 const el=id=>d.querySelector('#'+id),subject=el('subject'),engine=el('engine'),go=el('generate'),im=el('result'),status=d.querySelector('output')
 let working=false,asset=null,matches=[],index=0,name=''
 const controls=blocked=>{for(const id of ['native','large','place'])el(id).disabled=blocked}
 function sync(){
 const ai=engine.value==='ai'
 el('aiSettings').hidden=!ai;el('offlineNote').hidden=ai
 el('aiNote').textContent=online?'One paid OpenAI image request. Only your description and render settings are sent. Avoid patient identifiers. 4K is experimental.':'Open Start LeoCanvas AI.cmd in the app folder and enter your API key in the hidden prompt. API charges apply. You can use Studio icons offline.'
 go.disabled=working||(ai&&!online)
 go.textContent=working?'Rendering…':ai?'Generate with OpenAI':'Find illustration'
 }
 async function preview(src,x,title){
 controls(true);im.hidden=true;im.src=src;await im.decode()
 asset=x;name=title;im.hidden=false;el('placeholder').hidden=true
 el('large').textContent=x&&!x.raster?'8K vector render':'8K upscale'
 el('nextMatch').hidden=!x||matches.length<2
 status.textContent=x?title+' · '+(index+1)+' of '+matches.length+' matches · '+x.a+' · '+x.l+(x.raster?' · Native PNG':' · Studio adaptation'):im.naturalWidth+' × '+im.naturalHeight+' px · AI illustration. Verify anatomy and scale before publication.'
 controls(false)
 }
 const showMatch=async()=>{let x=toned(matches[index],'Studio');return preview(await fullAtlas(x),x,clean(x.n))}
 el('nextMatch').onclick=()=>{index=(index+1)%matches.length;showMatch().catch(()=>status.textContent='Cannot preview this icon. Try the next match.')}

 function buildPrompt(q,background){
  return 'Create one isolated, photorealistic 3D biomedical illustration of '+q+'. '+el('view').value+' view. Prioritize authentic morphology, spatial organization, anatomical proportions and scale-appropriate microarchitecture. Show only structures supported by the subject. Use precise volumetric geometry, realistic biological surface textures, membrane thickness and internal depth. Physically based materials, tissue-specific pigmentation, subtle subsurface scattering, controlled translucency, surface roughness, ambient occlusion, soft global illumination, neutral studio light and natural shadow transitions. Refined medical textbook composition with crisp contours and generous margin. No lettering, labels, watermark, decorative scenery or cast shadow on the backdrop. Background: '+(background==='opaque'?'pure white.':'transparent alpha.')
 }
 el('copyPrompt').onclick=async()=>{
 if(!subject.value.trim()){subject.focus();status.textContent='Enter the subject first.';return}
 const prompt=buildPrompt(subject.value.trim(),el('bg').value)
 try{await navigator.clipboard.writeText(prompt);status.textContent='Prompt copied. Paste it into your image generator, then import the result using Upload.'}
 catch{window.prompt('Copy your illustration prompt',prompt)}
 }
 go.onclick=async()=>{
 const q=subject.value.trim()
 if(!q){subject.focus();status.textContent='Enter a subject first.';return}
 const ai=engine.value==='ai'
 if(ai&&!confirm('Send this description to OpenAI for one paid image generation?'))return
 working=true;sync();controls(true);el('nextMatch').hidden=true;im.hidden=true;el('placeholder').hidden=false
 status.textContent=ai?'Rendering with OpenAI. Keep this page open.':'Searching…'
 try{
 if(!ai){
 const terms=normalizeSearch(q).match(/[\p{L}\d]{3,}/gu)?.filter(v=>!['the','and','with','show','render','draw','create','illustration','image','view'].includes(v))||[]
 matches=library.map(x=>{let n=normalizeSearch(x.n),keys=normalizeSearch(x.keywords||'');return [x,terms.reduce((a,v)=>a+(n.includes(v)?5:keys.includes(v)?1:0),n===normalizeSearch(q)?50:0)]}).filter(v=>v[1]).sort((a,b)=>b[1]-a[1]).map(v=>v[0])
 if(!matches.length)throw Error('No matching icon. Try a shorter subject or use AI.')
 index=0;await showMatch();return
 }
 const background=el('bg').value
 const prompt=buildPrompt(q,background)
 const r=await fetch('/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,size:el('pixels').value,background})})
 if(!r.ok)throw Error((await r.json()).error||'Render failed.')
 const src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;r.blob().then(blob=>reader.readAsDataURL(blob),reject)})
 await preview(src,null,'AI · '+q.slice(0,60))
 }catch(e){status.textContent=e.message||'Could not render image.'}
 finally{working=false;sync()}
 }
 el('place').onclick=async()=>{
 const o=await imageObj(asset||im.src,Math.min(W,H)*.55)
 o.name=name;add(o);d.close()
 if(!asset)msg('Save your project as JSON to keep the full-resolution image.')
 }
 async function png(big){
 controls(true)
 const cv=document.createElement('canvas'),scale=big?7680/Math.max(im.naturalWidth,im.naturalHeight):1
 try{
 cv.width=Math.max(1,Math.round(im.naturalWidth*scale));cv.height=Math.max(1,Math.round(im.naturalHeight*scale))
 const ctx=cv.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,cv.width,cv.height)
 const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'))
 const a=document.createElement('a');a.download='LeoCanvas-'+cv.width+'x'+cv.height+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{status.textContent='Unable to export. Try the original size.'}
 finally{cv.width=cv.height=1;controls(false)}
 }
 el('native').onclick=()=>png(false);el('large').onclick=()=>png(true)
 engine.onchange=sync;el('exitRender').onclick=()=>d.close()
 $('#files').insertAdjacentHTML('afterbegin','<button id="renderLaunch" title="AI illustration studio">'+ic('sparkles')+'<span>AI Render</span></button>')
 refresh()
 function open(n){if(n)n=n.replace(/ · Atlas( HD)?$/,'');if(!working&&n){subject.value=clean(n);engine.value='ai'}sync();d.showModal();subject.focus()}
 $('#renderLaunch').onclick=()=>open()
 return open
})()
