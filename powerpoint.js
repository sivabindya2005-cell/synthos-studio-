/* LeoCanvas by Synthos — native DrawingML export. No image/media parts in a vector slide. */
window.figurePowerPoint=(()=>{
const head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const xml=v=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const ns=' xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="'+R+'"'
const n=Math.round, min=Math.min,max=Math.max,clamp=t=>min(1,max(0,t)), num=(x,f=0)=>Number.isFinite(parseFloat(x))?parseFloat(x):f
const angle=t=>n(((t%360)+360)%360*60000)%21600000
const fillClr=(color,opacity=1)=>{
 let rgb=new fabric.Color(color||'black')
 return '<a:srgbClr val="'+rgb.toHex()+'"><a:alpha val="'+n(100000*clamp(opacity*rgb.getAlpha()))+'"/></a:srgbClr>'
}
function paint(p,alpha){
 if(!p||p==='none'||p==='transparent'||alpha<=0)return '<a:noFill/>'
 if(typeof p==='string')return '<a:solidFill>'+fillClr(p,alpha)+'</a:solidFill>'
 let stops=p.colorStops||[]
 if(stops.length<2)return paint(stops[0]?.color||'#888888',alpha)
 return '<a:gradFill rotWithShape="1"><a:gsLst>'+stops.slice().sort((a,b)=>a.offset-b.offset).map(s=>'<a:gs pos="'+n(clamp(s.offset)*100000)+'">'+fillClr(s.color,alpha*(s.opacity??1))+'</a:gs>').join('')+'</a:gsLst>'+(p.type==='radial'?'<a:path path="circle"><a:fillToRect l="35000" t="34000" r="65000" b="66000"/></a:path>':'<a:lin ang="'+angle(p.angle??(Math.atan2(p.coords.y2-p.coords.y1,p.coords.x2-p.coords.x1)*180/Math.PI))+'" scaled="1"/>')+'</a:gradFill>'
}
const root='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>'
const mapping='<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>'
const inherit='<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'
function theme(){
 let colors=['172A40','FFFFFF','314865','F3F6FA','4862C4','098A83','DE754B','7B58CB','59A1BF','CF5E89','384FCE','794FAD'],font='<a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/>',fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
 return '<a:theme'+ns+' name="LeoCanvas by Synthos"><a:themeElements><a:clrScheme name="Science">'+
 'dk1 lt1 dk2 lt2 accent1 accent2 accent3 accent4 accent5 accent6 hlink folHlink'.split(' ').map((s,i)=>'<a:'+s+'><a:srgbClr val="'+colors[i]+'"/></a:'+s+'>').join('')+
 '</a:clrScheme><a:fontScheme name="LeoCanvas by Synthos"><a:majorFont>'+font+'</a:majorFont><a:minorFont>'+font+'</a:minorFont></a:fontScheme><a:fmtScheme name="Standard"><a:fillStyleLst>'+fill.repeat(3)+'</a:fillStyleLst><a:lnStyleLst>'+[6350,12700,19050].map(w=>'<a:ln w="'+w+'">'+fill+'<a:prstDash val="solid"/></a:ln>').join('')+'</a:lnStyleLst><a:effectStyleLst>'+'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)+'</a:effectStyleLst><a:bgFillStyleLst>'+fill.repeat(3)+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>'
}
function pack(slide,w,h,title,notes){
 const zip={},types=[]
 function file(path,body,type){
 zip[path]=fflate.strToU8(head+body)
 if(type)types.push('<Override PartName="/'+path+'" ContentType="application/vnd.openxmlformats-officedocument.'+type+'+xml"/>')
 }
 function rel(path,...pairs){
 file(path,'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+pairs.map(([type,target],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+R+'/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>')
 }
 let pt='presentationml.'
 rel('_rels/.rels',['officeDocument','ppt/presentation.xml'])
 file('ppt/presentation.xml','<p:presentation'+ns+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId3"/></p:notesMasterIdLst><p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst><p:sldSz cx="'+w+'" cy="'+h+'" type="custom"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>',pt+'presentation.main')
 rel('ppt/_rels/presentation.xml.rels',['slideMaster','slideMasters/slideMaster1.xml'],['slide','slides/slide1.xml'],['notesMaster','notesMasters/notesMaster1.xml'])
 file('ppt/theme/theme1.xml',theme(),'theme')
 const blank='<p:cSld><p:spTree>'+root+'</p:spTree></p:cSld>'
 file('ppt/slideMasters/slideMaster1.xml','<p:sldMaster'+ns+'>'+blank+mapping+'<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>',pt+'slideMaster')
 rel('ppt/slideMasters/_rels/slideMaster1.xml.rels',['slideLayout','../slideLayouts/slideLayout1.xml'],['theme','../theme/theme1.xml'])
 file('ppt/slideLayouts/slideLayout1.xml','<p:sldLayout'+ns+' type="blank" preserve="1">'+blank+inherit+'</p:sldLayout>',pt+'slideLayout')
 rel('ppt/slideLayouts/_rels/slideLayout1.xml.rels',['slideMaster','../slideMasters/slideMaster1.xml'])
 file('ppt/slides/slide1.xml','<p:sld'+ns+'><p:cSld name="'+xml(title)+'"><p:spTree>'+root+slide+'</p:spTree></p:cSld>'+inherit+'</p:sld>',pt+'slide')
 rel('ppt/slides/_rels/slide1.xml.rels',['slideLayout','../slideLayouts/slideLayout1.xml'],['notesSlide','../notesSlides/notesSlide1.xml'])
 const noteBody='<p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr txBox="1"/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>'
 file('ppt/notesMasters/notesMaster1.xml','<p:notesMaster'+ns+'><p:cSld><p:spTree>'+root+'<p:sp>'+noteBody+'<p:spPr><a:xfrm><a:off x="457200" y="3657600"/><a:ext cx="5943600" cy="5029200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p/></p:txBody></p:sp></p:spTree></p:cSld>'+mapping+'</p:notesMaster>',pt+'notesMaster')
 rel('ppt/notesMasters/_rels/notesMaster1.xml.rels',['theme','../theme/theme1.xml'])
 file('ppt/notesSlides/notesSlide1.xml','<p:notes'+ns+'><p:cSld><p:spTree>'+root+'<p:sp>'+noteBody+'<p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>'+notes.split('\n').map(s=>'<a:p><a:r><a:rPr sz="1000"/><a:t>'+xml(s)+'</a:t></a:r></a:p>').join('')+'</p:txBody></p:sp></p:spTree></p:cSld>'+inherit+'</p:notes>',pt+'notesSlide')
 rel('ppt/notesSlides/_rels/notesSlide1.xml.rels',['notesMaster','../notesMasters/notesMaster1.xml'],['slide','../slides/slide1.xml'])
 file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+types.join('')+'</Types>')
 return new Blob([fflate.zipSync(zip,{level:5})],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'})
}
const translate=(x,y)=>new DOMMatrix().translate(x,y)
function transform(path,m){
 return path.map(([op,...args])=>{let out=[op];for(let j=0;j<args.length;j+=2){
 let x=args[j],y=args[j+1];out.push(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f)}return out})
}
const parse=d=>fabric.util.makePathSimpler(fabric.util.parsePath(d||''))
function oval(x,y,rx,ry){
 const a=.552284749831*rx,b=.552284749831*ry
 return [['M',x,y-ry],['C',x+a,y-ry,x+rx,y-b,x+rx,y],['C',x+rx,y+b,x+a,y+ry,x,y+ry],['C',x-a,y+ry,x-rx,y+b,x-rx,y],['C',x-rx,y-b,x-a,y-ry,x,y-ry],['Z']]
}
function box(x,y,w,h,rx=0,ry=0){
 let r=min(w/2,rx),t=min(h/2,ry),u=x+w,v=y+h
 if(!r||!t)return [['M',x,y],['L',u,y],['L',u,v],['L',x,v],['Z']]
 let a=.552285*r,b=.552285*t
 return [['M',x+r,y],['L',u-r,y],['C',u-r+a,y,u,y+t-b,u,y+t],['L',u,v-t],['C',u,v-t+b,u-r+a,v,u-r,v],['L',x+r,v],['C',x+r-a,v,x,v-t+b,x,v-t],['L',x,y+t],['C',x,y+t-b,x+r-a,y,x+r,y],['Z']]
}
function bounds(path){
 let x=Infinity,y=x,u=-x,v=u
 for(let cmd of path)for(let i=1;i<cmd.length;i+=2){let a=cmd[i],b=cmd[i+1];x=min(x,a);u=max(u,a);y=min(y,b);v=max(v,b)}
 return {x,y,w:u-x,h:v-y}
}
// Clip complex SVG fills only where they cross the mask. Preserve original cubic curves elsewhere.
function contours(path){
 let shapes=[],p=[],x=0,y=0,add=(a,b)=>{p.push({X:n(a*1000),Y:n(b*1000)});x=a;y=b}
 for(let [k,...a] of path){
 if(k==='M'){p=[];shapes.push(p);add(...a)}
 if(k==='L')add(...a)
 if(k==='Q'||k==='C'){
 let X=x,Y=y
 let steps=max(5,min(80,Math.ceil(5*Math.sqrt(Math.hypot(a[0]-X,a[1]-Y)+Math.hypot(a[2]-a[0],a[3]-a[1])))))
 for(let i=1;i<=steps;i++){let t=i/steps,s=1-t
 if(k==='Q')add(s*s*X+2*s*t*a[0]+t*t*a[2],s*s*Y+2*s*t*a[1]+t*t*a[3])
 else add(s*s*s*X+3*s*s*t*a[0]+3*s*t*t*a[2]+t*t*t*a[4],s*s*s*Y+3*s*s*t*a[1]+3*s*t*t*a[3]+t*t*t*a[5])}}
 }
 return shapes.filter(p=>p.length>2)
}
function clipped(path,mask,even){
 let b=bounds(path),m=bounds(mask)
 if(mask.length<=6&&mask.every(p=>'MLZ'.includes(p[0]))&&b.x>=m.x&&b.y>=m.y&&b.x+b.w<=m.x+m.w&&b.y+b.h<=m.y+m.h&&mask.every(p=>p.length===1||((p[1]===m.x||p[1]===m.x+m.w)&&(p[2]===m.y||p[2]===m.y+m.h))))return path
 const L=ClipperLib,clip=new L.Clipper(),out=[]
 clip.AddPaths(contours(path),L.PolyType.ptSubject,true);clip.AddPaths(contours(mask),L.PolyType.ptClip,true)
 clip.Execute(L.ClipType.ctIntersection,out,even?L.PolyFillType.pftEvenOdd:L.PolyFillType.pftNonZero,L.PolyFillType.pftNonZero)
 return out.flatMap(s=>[...s.map(({X,Y},i)=>[i?'L':'M',X/1000,Y/1000]),['Z']])
}

function exporter(w,h,mm,wide=false){let dx=0,dy=0;if(wide){let a=w,b=h;w=max(a,b*16/9)/.94;h=w*9/16;dx=(w-a)/2;dy=(h-b)/2}
 const scale=mm*36000/w,emu=t=>n(t*scale),issues=new Set()
 let id=1,frame
 function off(b,group=false,rotation=0){
 let a=' x="'+emu(b.x)+'" y="'+emu(b.y)+'"/>',e=' cx="'+max(1,emu(b.w))+'" cy="'+max(1,emu(b.h))+'"/>'
 return '<a:xfrm'+(rotation?' rot="'+angle(rotation)+'"':'')+'><a:off'+a+'<a:ext'+e+(group?'<a:chOff'+a+'<a:chExt'+e:'')+'</a:xfrm>'
 }
 function group(name,all){
 all=all.filter(Boolean)
 if(!all.length)return null
 let x=Infinity,y=x,u=-x,v=u
 for(let {b} of all){x=min(x,b.x);y=min(y,b.y);u=max(u,b.x+b.w);v=max(v,b.y+b.h)}
 let b={x,y,w:u-x,h:v-y}
 return {b,s:'<p:grpSp><p:nvGrpSpPr><p:cNvPr id="'+(++id)+'" name="'+xml(name)+'"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr>'+off(b,true)+'</p:grpSpPr>'+all.map(p=>p.s).join('')+'</p:grpSp>'}
 }
 function sp(name,b,pr,body='',rotate=0){
 return {b,s:'<p:sp><p:nvSpPr><p:cNvPr id="'+(++id)+'" name="'+xml(name)+'"/><p:cNvSpPr'+(body?' txBox="1"':'')+'/><p:nvPr/></p:nvSpPr><p:spPr>'+off(b,false,rotate)+pr+'</p:spPr>'+body+'</p:sp>'}
 }
 function shape(name,path,style){
 if(!path?.length)return null
 let b=bounds(path)
 if(!Number.isFinite(b.x+b.y+b.w+b.h))throw Error('Invalid path in '+name)
 if(!b.w&&!b.h)return null
 let {fill,stroke,width=1,alpha=1,fa=1,sa=1,dash,cap,join}=style
 const hasStroke=stroke&&stroke!=='none'&&width>0
 if((!fill||fill==='none')&&!hasStroke)return null
 let geom='<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="l" t="t" r="r" b="b"/><a:pathLst><a:path w="'+max(1,emu(b.w))+'" h="'+max(1,emu(b.h))+'">'
 for(let [k,...pts] of path){
 if(k==='Z'||k==='z'){geom+='<a:close/>';continue}
 let tag=({M:'moveTo',L:'lnTo',Q:'quadBezTo',C:'cubicBezTo'})[k]
 if(!tag)throw Error('Unsupported curve '+k+' in '+name)
 geom+='<a:'+tag+'>'
 for(let i=0;i<pts.length;i+=2)geom+='<a:pt x="'+emu(pts[i]-b.x)+'" y="'+emu(pts[i+1]-b.y)+'"/>'
 geom+='</a:'+tag+'>'
 }
 geom+='</a:path></a:pathLst></a:custGeom>'+paint(fill,alpha*fa)
 let line='<a:ln><a:noFill/></a:ln>'
 if(hasStroke)line='<a:ln w="'+min(20116800,max(1,emu(width)))+'" cap="'+(cap==='round'?'rnd':cap==='square'?'sq':'flat')+'">'+paint(stroke,alpha*sa)+(dash?.length?'<a:prstDash val="dash"/>':'')+(join==='round'?'<a:round/>':join==='bevel'?'<a:bevel/>':'<a:miter lim="400000"/>')+'</a:ln>'
 return sp(name,b,geom+line)
 }
 function textShape(name,t,m,opt){
 let {scaleX,scaleY,angle:ang,translateX:x,translateY:y}=fabric.util.qrDecompose([m.a,m.b,m.c,m.d,m.e,m.f])
 let font=opt.fontSize*Math.abs(scaleY),ww=opt.width*Math.abs(scaleX),hh=opt.height*Math.abs(scaleY),pad=font*.16
 let align=opt.textAlign==='center'?'ctr':opt.textAlign==='right'?'r':'l'
 let shift=align==='ctr'?0:align==='l'?pad:-pad
 let b={x:x-ww/2-pad+shift*Math.cos(ang*Math.PI/180),y:y-hh/2+shift*Math.sin(ang*Math.PI/180),w:ww+2*pad,h:hh}
 let size=max(100,min(400000,n(emu(font)/127))),bold=opt.fontWeight==='bold'||num(opt.fontWeight)>=600
 let pr='<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln>'
 let runs=t.split(/\r?\n/).map(s=>'<a:p><a:pPr algn="'+align+'"><a:lnSpc><a:spcPts val="'+n(size*(opt.lineHeight||1.16)*1.13)+'"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="0"/></a:spcAft><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="'+size+'" b="'+Number(bold)+'" i="'+Number(opt.fontStyle==='italic')+'">'+paint(opt.fill||'#000000',opt.alpha??1)+'<a:latin typeface="'+xml((opt.fontFamily||'Arial').split(',')[0].replace(/['"]/g,''))+'"/></a:rPr><a:t>'+xml(s)+'</a:t></a:r></a:p>').join('')
 return sp(name,b,pr,'<p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/>'+runs+'</p:txBody>',ang)
 }
 const scaleOf=m=>Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))
 function shapePath(e){
 let v=k=>e[k]?.baseVal?.value??num(e.getAttribute(k))
 switch(e.localName){
 case 'path':return parse(e.getAttribute('d'))
 case 'rect':return box(v('x'),v('y'),v('width'),v('height'),v('rx')||v('ry'),v('ry')||v('rx'))
 case 'circle':return oval(v('cx'),v('cy'),v('r'),v('r'))
 case 'ellipse':return oval(v('cx'),v('cy'),v('rx'),v('ry'))
 case 'line':return [['M',v('x1'),v('y1')],['L',v('x2'),v('y2')]]
 case 'polygon':case 'polyline':return [...Array.from(e.points,(p,i)=>[i?'L':'M',p.x,p.y]),...(e.localName==='polygon'?[['Z']]:[])]
 default:return []
 }
 }
 async function svg(obj,m,opacity){
 const name=obj.name||'Icon',src=obj.getSrc()
 if(!/^data:image\/svg\+xml/i.test(src))throw Error('Replace bitmap “'+name+'” with vector artwork to export an editable PowerPoint.')
 const split=src.indexOf(','),data=src.slice(split+1)
 let raw=/;base64/i.test(src.slice(0,split))?new TextDecoder().decode(Uint8Array.from(atob(data),a=>a.charCodeAt(0))):decodeURIComponent(data)
 const doc=new DOMParser().parseFromString(raw,'image/svg+xml')
 if(doc.querySelector('parsererror')||doc.documentElement.localName!=='svg')throw Error('Could not read '+name)
 if(doc.querySelector('image,foreignObject'))throw Error('Replace embedded images in “'+name+'” with vector paths.')
 doc.querySelectorAll('script,animate,animateTransform,set,metadata,iframe,object,audio,video,link,base').forEach(e=>e.remove())
 for(let e of doc.querySelectorAll('*')){
 for(let a of [...e.attributes])if(/^on/i.test(a.name)||(/href$|^src$/i.test(a.name)&&!a.value.startsWith('#')))e.removeAttributeNode(a)
 }
 if(!frame){
 frame=document.createElement('iframe')
 frame.setAttribute('sandbox','allow-same-origin')
 frame.style='position:fixed;left:-20000px;top:0;width:1600px;height:1600px;opacity:0;border:0;pointer-events:none'
 frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><body style="margin:0">'
 await new Promise(resolve=>{frame.onload=resolve;document.body.append(frame)})
 }
 let d=frame.contentDocument,root=d.importNode(doc.documentElement,true)
 root.setAttribute('width',obj.width);root.setAttribute('height',obj.height)
 root.style.cssText+=';position:absolute;left:0;top:0;width:'+obj.width+'px;height:'+obj.height+'px'
 d.body.replaceChildren(root)
 const css=e=>frame.contentWindow.getComputedStyle(e)
 const ref=s=>d.getElementById((String(s||'').match(/#([^"')\s]+)/)||[])[1]||'_notfound')
 for(let use of [...root.querySelectorAll('use')]){
 let target=ref(use.getAttribute('href')||use.getAttribute('xlink:href'))
 if(!target)continue
 let g=d.createElementNS(root.namespaceURI,'g')
 for(let a of use.attributes)if(!/href$|^(x|y)$/.test(a.name))g.setAttribute(a.name,a.value)
 g.setAttribute('transform',(g.getAttribute('transform')||'')+' translate('+num(use.getAttribute('x'))+' '+num(use.getAttribute('y'))+')')
 let child=target.cloneNode(true);child.removeAttribute('id');g.append(child);use.replaceWith(g)
 }
 function color(v){
 if(!v||!v.startsWith('url'))return v
 let grad=ref(v),parent=grad
 for(let i=0;i<5&&parent&&!parent.querySelector('stop');i++)parent=ref(parent.getAttribute('href')||parent.getAttribute('xlink:href'))
 let colorStops=Array.from(parent?.querySelectorAll('stop')||[],s=>({offset:s.offset.baseVal,color:css(s).stopColor,opacity:num(css(s).stopOpacity,1)}))
 if(!colorStops.length){issues.add('Pattern fills approximated in '+name);return '#8092ac'}
 return {type:grad.localName==='radialGradient'?'radial':'linear',colorStops,angle:Math.atan2(num(grad.getAttribute('y2'))-num(grad.getAttribute('y1')),num(grad.getAttribute('x2'),1)-num(grad.getAttribute('x1')))*180/Math.PI}
 }
 const base=m.translate(-obj.width/2,-obj.height/2)
 let children=[]
 for(let e of root.querySelectorAll('path,rect,circle,ellipse,line,polygon,polyline,text')){
 if(e.closest('defs,clipPath,mask,marker,pattern,symbol'))continue
 let s=css(e),a=opacity,mask=null
 if(s.visibility==='hidden')continue
 for(let ancestor=e;ancestor&&ancestor!==d.body;ancestor=ancestor.parentElement){
 let cs=css(ancestor)
 if(cs.display==='none'){a=0;break}
 a*=num(cs.opacity,1)
 if(cs.filter!=='none'||cs.maskImage&&cs.maskImage!=='none')issues.add('Check filters or masks on '+name)
 if(!mask&&cs.clipPath?.startsWith('url')){
 let def=ref(cs.clipPath)
 if(def){
 let cm=base.multiply(ancestor.getScreenCTM())
 if(def.getAttribute('clipPathUnits')==='objectBoundingBox'){let b=ancestor.getBBox();cm=cm.translate(b.x,b.y).scale(b.width,b.height)}
 const local=o=>new DOMMatrix(fabric.parseTransformAttribute(o.getAttribute('transform')||''))
 mask=Array.from(def.children).flatMap(ch=>transform(shapePath(ch),cm.multiply(local(def)).multiply(local(ch))))
 }}
 }
 if(a<=0)continue
 let tm=base.multiply(e.getScreenCTM()),nm=name+' · '+(children.length+1)
 if(e.localName==='text'){
 let b=e.getBBox()
 if(e.textContent.trim())children.push(textShape(nm,e.textContent,tm.translate(b.x+b.width/2,b.y+b.height/2),{width:b.width,height:b.height,fontFamily:s.fontFamily,fontSize:num(s.fontSize,16),fontStyle:s.fontStyle,fontWeight:s.fontWeight,textAlign:'center',fill:color(s.fill),alpha:a}))
 continue
 }
 let p=transform(shapePath(e),tm)
 if(!p.length)continue
 if(mask?.length&&s.fill!=='none'&&e.localName!=='line'&&p.length>2)p=clipped(p,mask,s.fillRule==='evenodd')
 children.push(shape(nm,p,{alpha:a,fill:color(s.fill),stroke:color(s.stroke),width:num(s.strokeWidth,1)*scaleOf(tm),fa:num(s.fillOpacity,1),sa:num(s.strokeOpacity,1),cap:s.strokeLinecap,join:s.strokeLinejoin,dash:s.strokeDasharray==='none'?null:s.strokeDasharray}))
 }
 let result=group(name,children)
 if(!result)throw Error('No editable paths found for '+name)
 return result
 }
 async function draw(o,alpha=1){
 if(!o.visible||!o.opacity)return null
 let m=translate(dx,dy).multiply(new DOMMatrix(o.calcTransformMatrix())),a=alpha*o.opacity,x=o.width/2,y=o.height/2,name=o.name||o.type
 if(o.type==='group'){
 let children=[]
 for(let item of o.getObjects())children.push(await draw(item,a))
 return group(name,children)
 }
 if(o.type==='image')return svg(o,m,a)
 if(['i-text','text','textbox'].includes(o.type))return textShape(o.text.slice(0,52),o.text,m,{alpha:a,fontFamily:o.fontFamily,fontSize:o.fontSize,fontStyle:o.fontStyle,fontWeight:o.fontWeight,fill:o.fill,width:o.width,height:o.height,lineHeight:o.lineHeight,textAlign:o.textAlign})
 let path
 switch(o.type){
 case 'path':path=o.path;m=m.translate(-o.pathOffset.x,-o.pathOffset.y);break
 case 'line':{let {x1,y1,x2,y2}=o.calcLinePoints();path=[['M',x1,y1],['L',x2,y2]];break}
 case 'polygon':case 'polyline':path=o.points.map((p,i)=>[i?'L':'M',p.x-o.pathOffset.x,p.y-o.pathOffset.y]);if(o.type==='polygon')path.push(['Z']);break
 case 'rect':path=box(-x,-y,o.width,o.height,o.rx,o.ry);break
 case 'triangle':path=[['M',-x,y],['L',0,-y],['L',x,y],['Z']];break
 case 'ellipse':case 'circle':path=oval(0,0,x,y);break
 default:throw Error('Unsupported object '+o.type)
 }
 return shape(name,transform(path,m),{fill:o.fill,stroke:o.stroke,width:o.strokeWidth*(o.strokeUniform?1:scaleOf(m)),alpha:a,cap:o.strokeLineCap,join:o.strokeLineJoin,dash:o.strokeDashArray})
 }
 return async (objects,title,notes)=>{
 try{
 if(min(emu(w),emu(h))<914400||max(emu(w),emu(h))>51206400)throw Error('Choose slide dimensions between 25.4 and 1422.4 mm on each side.')
 let all=[]
 for(let o of objects)all.push(await draw(o))
 let slide=all.filter(Boolean).map(e=>e.s).join('')
 if(!slide)throw Error('Add artwork to the canvas before export.')
 if(issues.size)notes+='\n\nRendering notes\n'+[...issues].join('\n')
 return pack(slide,emu(w),emu(h),title,notes)
 }finally{frame?.remove()}
 }
}
return (objects,width,height,mm,title,notes,wide)=>exporter(width,height,mm,wide)(objects,title,notes)
})()

