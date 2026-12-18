const hdRequests=new Map(),hdByOriginal=new Map()
function atlasLibrary(items){
 const seen=new Set()
 return items.map(x=>hdByOriginal.get(x)||x).filter(x=>{
  if(seen.has(x))return false
  seen.add(x)
  return true
 })
}
window.registerAtlasHD=rows=>{
 const hd=rows.filter(row=>!hdByOriginal.has(lib[row[0]-1])).map(([id,name,category,w,h])=>({hd:id,n:name,a:'LeoCanvas by Synthos',l:'AI illustration',art:true,c:category,raster:true,modified:true,keywords:category+' atlas hd',p:'figurelab/atlas/hd/'+id+'.png',px:w+' × '+h}))
 for(const x of hd){
  const original=lib[x.hd-1]
  if(!original||original.n!==x.n||original.c!==x.c)continue
  x.keywords+=' '+(original.keywords||'')+' '+original.a
  hdByOriginal.set(original,x)
  const old=medicalAtlas.findIndex(a=>a.n.toLowerCase()===x.n.toLowerCase()+' · atlas')
  if(old>=0){
   hdByOriginal.set(medicalAtlas[old],x)
   medicalAtlas.splice(old,1)
  }
 }
 medicalAtlas.unshift(...hd)
 lib.push(...hd)
 if(hd.length)window.refreshAtlasLibrary?.()
}
window.atlasDelivery=(id,png)=>hdRequests.get(id)?.resolve('data:image/png;base64,'+png)
async function fullAtlas(x){
 if(!x.hd)return url(x)
 if(hdRequests.has(x.hd))return hdRequests.get(x.hd)
 const pending=fetch('MedicalAtlas/HD/'+x.hd+'.png').then(response=>{
  if(!response.ok)throw Error('Could not load HD icon')
  return response.blob()
 }).then(blob=>new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(reader.error)
  reader.readAsDataURL(blob)
 }))
 hdRequests.set(x.hd,pending)
 try{return await pending}finally{hdRequests.delete(x.hd)}
}
