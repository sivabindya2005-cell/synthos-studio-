// Height fields use source alpha and local pigment contrasts. No changes to the silhouette.
function materialPass(p,w,h,category){
 const N=w*h, S=Math.max(w,h)
 const line=/chemistry|genetic|amino|graph|genom|nucleic|data|informatics/i.test(category)
 const hard=/lab|hardware|instruments|apparatus|imaging|general|procedures/i.test(category)
 const tissue=!line&&!hard
 const stride=Math.max(1,Math.round(S/300))
 const level=new Float32Array(N),temp=new Float32Array(N)
 let seed=1283
 function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296-.5}
 for(let i=0,j=0;i<N;i++,j+=4){
  const alpha=p[j+3]/255
  level[i]=alpha*(.58+(.23*p[j]+.66*p[j+1]+.11*p[j+2])*.00165)
 }
 const fine=level.slice()
 function blur(d){
  const m=1/(2*d+1)
  for(let y=0;y<N;y+=w){
   let sum=0
   for(let i=0;i<d&&i<w;i++)sum+=level[y+i]
   for(let i=0;i<w;i++){
    if(i+d<w)sum+=level[y+i+d]
    if(i>d)sum-=level[y+i-d-1]
    temp[y+i]=sum*m
   }
  }
  const col=new Float32Array(w)
  for(let y=0;y<Math.min(d,h);y++)for(let x=0;x<w;x++)col[x]+=temp[y*w+x]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let i=y*w+x
   if(y+d<h)col[x]+=temp[i+d*w]
   if(y>d)col[x]-=temp[i-(d+1)*w]
   level[i]=col[x]*m
  }
 }
 blur(stride);blur(stride)
 const ridge=level.slice()
 blur(4*stride);blur(4*stride)
 const middle=level.slice()
 blur(13*stride);blur(13*stride)
 const coarse=new Float32Array(Math.ceil(w/stride+2)*Math.ceil(h/stride+2))
 for(let i=0;i<coarse.length;i++)coarse[i]=rand()
 const row=Math.ceil(w/stride+2)
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  const j=i*4
  if(!p[j+3])continue
  const a=x?i-1:i,b=x<w-1?i+1:i,c=y?i-w:i,d=y<h-1?i+w:i
  const u=x/stride,v=y/stride,ix=u|0,iy=v|0,k=iy*row+ix,t=u-ix,s=v-iy
  const grain=tissue?((1-s)*((1-t)*coarse[k]+t*coarse[k+1])+s*((1-t)*coarse[k+row]+t*coarse[k+row+1])):0
  const nx=stride*(14*(level[b]-level[a])+4*(middle[b]-middle[a])+1.7*(ridge[b]-ridge[a]))+.22*grain
  const ny=stride*(14*(level[d]-level[c])+4*(middle[d]-middle[c])+1.7*(ridge[d]-ridge[c]))+.16*grain
  const inv=1/Math.sqrt(1+nx*nx+ny*ny)
  const diffuse=(.42*nx+.56*ny+.714)*inv
  const spec=Math.max(0,(.23*nx+.30*ny+.925)*inv)
  const shine=spec**(hard?42:21)*(hard?54:32)
  const strength=line?.22:1
  const lum=(.25*p[j]+.59*p[j+1]+.16*p[j+2])
  const occlusion=Math.min(0,ridge[i]-middle[i])*.46+Math.min(0,middle[i]-level[i])*.32
  const light=1+strength*(.54*(diffuse-.71)+occlusion+.12*(fine[i]-middle[i])+.095*grain+(tissue?.048*rand():0))
  for(let ch=0;ch<3;ch++){
   const color=p[j+ch]*(line?1:.84)+lum*(line?0:.16)
   const lit=color*light+strength*(shine*(.25+lum/320)+(ch===2?5:2)*(1-inv))
   p[j+ch]=Math.max(0,Math.min(255,lit+.5))
  }
 }
 return p
}
async function renderRelief(asset,longest=2048){
 const src=new Image()
 src.src='data:image/svg+xml;base64,'+asset.d
 await src.decode()
 const cv=document.createElement('canvas'),ratio=longest/Math.max(src.naturalWidth,src.naturalHeight)
 cv.width=Math.max(1,Math.round(src.naturalWidth*ratio))
 cv.height=Math.max(1,Math.round(src.naturalHeight*ratio))
 const ctx=cv.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(src,0,0,cv.width,cv.height)
 applyMaterial(ctx,asset.c)
 let data=cv.toDataURL('image/png')
 cv.width=cv.height=1
 return data
}
function applyMaterial(ctx,category){
 const w=ctx.canvas.width,h=ctx.canvas.height
 const pixels=ctx.getImageData(0,0,w,h)
 materialPass(pixels.data,w,h,category)
 ctx.putImageData(pixels,0,0)
}
