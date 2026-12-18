/* Reversible material shading. Preserve outlines, masks and anatomical landmarks. */
function studioFinish(svg){
 const defs=new Map()
 const stop=(c,amount)=>'#'+c.map(v=>Math.round(v+(amount>0?255-v:v)*amount).toString(16).padStart(2,'0')).join('')
 function paint(hex){
 if(defs.has(hex))return defs.get(hex).ref
 let rgb=(hex.length===3?hex.replace(/./g,'$&$&'):hex).match(/../g).map(x=>parseInt(x,16))
 let id='leoMat'+defs.size,ref='url(#'+id+')'
 const light=(rgb[0]*.26+rgb[1]*.61+rgb[2]*.13)/255
 if(light<.052)rgb=[25,45,69]
 if(light>.975||defs.size>220)return '#'+hex
 const stops=[[0,.39],[.19,.19],[.47,0],[.77,-.21],[.94,-.31],[1,-.17]]
 const xml='<radialGradient id="'+id+'" cx="33%" cy="24%" r="82%" fx="28%" fy="17%">'+stops.map(([pos,v])=>'<stop offset="'+pos+'" stop-color="'+stop(rgb,v)+'"/>').join('')+'</radialGradient>'
 defs.set(hex,{ref,xml});return ref
 }
 let out=svg.replace(/<(defs|mask|clipPath|pattern)\b[^>]*>[\s\S]*?<\/\1>|<(?:path|circle|ellipse|rect|polygon|polyline|g|use)\b[^>]*>/gi,t=>{
 if(/^<(defs|mask|clipPath|pattern)\b/i.test(t))return t
 return t.replace(/(\bfill\s*(?:=\s*["']|:\s*))#([0-9a-f]{6}|[0-9a-f]{3})(?=["';\s])/gi,(_,prefix,h)=>prefix+paint(h))
 })
 if(!defs.size){
 const box=out.match(/viewBox=["']([^"']+)/i)?.[1].split(/[ ,]+/).map(Number)
 const unit=(Math.max(...(box?.slice(2)||[]))||200)/330
 const fx='<defs><filter id="leoMatDepth" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="'+unit+'" result="edge"/><feSpecularLighting in="edge" surfaceScale="'+unit*3+'" specularConstant=".42" specularExponent="12" lighting-color="#e4faff" result="light"><feDistantLight azimuth="230" elevation="46"/></feSpecularLighting><feComposite in="light" in2="SourceAlpha" operator="in" result="shine"/><feComposite in="shine" in2="SourceGraphic" operator="arithmetic" k2="1" k3=".94" result="lit"/><feComposite in="lit" in2="SourceGraphic" operator="in"/></filter></defs>'
 return out.replace(/<svg\b[^>]*>/,s=>s+fx+'<g filter="url(#leoMatDepth)">').replace(/<\/svg>(?![\s\S]*<\/svg>)/,'</g></svg>')
 }
return out.replace(/<svg\b[^>]*>/,s=>s+'<defs>'+[...defs.values()].map(v=>v.xml).join('')+'</defs>')
}
