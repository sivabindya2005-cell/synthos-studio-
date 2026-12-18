// Binary glTF 2.0 writer. A relief keeps its original face as a texture.
// Scientific meshes use their own vertex positions, normals and materials.
async function makeGLB({id,shape,view,name,credit}){
 const parts=[],primitives=[],data={asset:{version:'2.0',generator:'LeoCanvas by Synthos',copyright:credit},
   scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{name,primitives}],
   materials:[],bufferViews:[],accessors:[],buffers:[]}
 let offset=0
 const align=n=>(n+3)&~3
 function chunk(arr,target){
   let bytes=arr.byteLength,index=data.bufferViews.push({buffer:0,byteLength:bytes,byteOffset:offset,target})-1
   parts.push(arr,new Uint8Array(align(bytes)-bytes));offset+=align(bytes);return index
 }
 function attr(arr,n,pos=false){
   const faces=n===1,acc={bufferView:chunk(arr,faces?34963:34962),componentType:faces?5125:5126,type:faces?'SCALAR':'VEC'+n,count:arr.length/n}
   if(pos){
     acc.min=[Infinity,Infinity,Infinity];acc.max=acc.min.map(x=>-x)
     for(let i=0;i<arr.length;i++){let k=i%3;acc.min[k]=Math.min(acc.min[k],arr[i]);acc.max[k]=Math.max(acc.max[k],arr[i])}
   }
   return data.accessors.push(acc)-1
 }
 function material(color,tex=false){
   let rgb=color.match(/[0-9a-f]{2}/ig).map(c=>parseInt(c,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
   let pbrMetallicRoughness={baseColorFactor:[...rgb,1],metallicFactor:0,roughnessFactor:.82}
   if(tex)pbrMetallicRoughness.baseColorTexture={index:0}
   return data.materials.push({pbrMetallicRoughness,doubleSided:true,...(tex?{alphaMode:'MASK',alphaCutoff:.25}:{})})-1
 }
 function primitive(p,n,f,m,uv){
   const attributes={POSITION:attr(new Float32Array(p),3,true),NORMAL:attr(new Float32Array(n),3)}
   if(uv)attributes.TEXCOORD_0=attr(new Float32Array(uv),2)
   if(f.length)primitives.push({attributes,indices:attr(new Uint32Array(f),1),material:m})
 }
 const yaw=view.yaw*Math.PI/360,pitch=-view.pitch*Math.PI/360,cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch)
 data.nodes[0].rotation=[sx*cy,cx*sy,sx*sy,cx*cy]
 if(id){
   let {objects,materials}=modelStudio.geometry(id)
   const sets=materials.map(()=>({p:[],n:[],f:[]})),lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
   for(let {v,f,m} of objects){
     const dest=sets[m],base=dest.p.length/3
     for(let j=0;j<v.length;j+=6){
       dest.p.push(v[j],-v[j+1],v[j+2])
       let len=Math.hypot(v[j+3],v[j+4],v[j+5])
       if(len<1e-7)dest.n.push(0,0,1)
       else dest.n.push(v[j+3]/len,-v[j+4]/len,v[j+5]/len)
       for(let k=0;k<3;k++){let num=dest.p[dest.p.length-3+k];lo[k]=Math.min(lo[k],num);hi[k]=Math.max(hi[k],num)}
     }
     for(let i=0;i<f.length;i+=3)dest.f.push(base+f[i],base+f[i+2],base+f[i+1])
   }
   const scale=.12/Math.max(...hi.map((x,k)=>x-lo[k]))
   sets.forEach(({p,n,f},m)=>{
     for(let i=0;i<p.length;i++)p[i]=scale*(p[i]-(lo[i%3]+hi[i%3])/2)
     primitive(p,n,f,material(materials[m]))
   })
 }else{
   const {image,w,h,N,rings}=shape,scale=.12/Math.max(w,h),z=.0006*view.depth
   const tex=document.createElement('canvas'),g=tex.getContext('2d')
   tex.width=Math.max(1,Math.round(w*scale*10000));tex.height=Math.max(1,Math.round(h*scale*10000))
   g.drawImage(image,0,0,tex.width,tex.height)
   const png=await new Promise(r=>tex.toBlob(r))
   data.images=[{bufferView:chunk(new Uint8Array(await png.arrayBuffer())),mimeType:'image/png'}]
   data.samplers=[{wrapS:33071,wrapT:33071}];data.textures=[{source:0,sampler:0}]
   let p=[],n=[],f=[],uv=[]
   for(let side of [1,-1]){
     let a=p.length/3
     for(let [x,y] of [[0,0],[0,1],[1,1],[1,0]]){
       p.push((x-.5)*scale*w,(.5-y)*scale*h,z*side);n.push(0,0,side);uv.push(x,y)
     }
     if(side>0)f.push(a,a+1,a+2,a,a+2,a+3)
     else f.push(a,a+2,a+1,a,a+3,a+2)
   }
   primitive(p,n,f,material('#ffffff',true),uv)
   p=[];n=[];f=[]
   for(const ring of rings)for(let i=1;i<ring.length;i++){
     let [x,y]=ring[i-1],[u,v]=ring[i],a=p.length/3,len=Math.hypot(u-x,v-y)
     if(!len)continue
     for(let [X,Y,Z] of [[x,y,z],[x,y,-z],[u,v,-z],[u,v,z]]){
       p.push((X-N/2)*scale,(N/2-Y)*scale,Z);n.push((v-y)/len,(u-x)/len,0)
     }
     f.push(a,a+1,a+2,a,a+2,a+3)
   }
   primitive(p,n,f,material(view.edge))
 }
 data.buffers.push({byteLength:offset})
 const text=new TextEncoder().encode(JSON.stringify(data)),len=align(text.length)
 const header=new Uint32Array([0x46546c67,2,28+len+offset,len,0x4e4f534a])
 return new Blob([header,text,new Uint8Array(len-text.length).fill(32),new Uint32Array([offset,0x004e4942]),...parts],{type:'model/gltf-binary'})
}
