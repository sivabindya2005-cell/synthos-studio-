// Three linked camera angles made from the same mesh, in a figure layout.
function vectorURI(text){
 let bytes=new TextEncoder().encode(text),bin=''
 for(let i=0;i<bytes.length;i+=16384)bin+=String.fromCharCode(...bytes.subarray(i,i+16384))
 return 'data:image/svg+xml;base64,'+btoa(bin)
}
function modelPlate(item,yaw=item.yaw,pitch=item.pitch,light=-36){
 const description=item.note+' Each view is independently fitted.'
 return {name:item.name+' · three views',field:'3D '+item.field.toLowerCase(),description,source:modelStudio.credit(item.id)?'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html':'',async build(){
 let views=[[yaw,pitch],[yaw+65,pitch],[yaw+145,pitch]]
 if(item.id==='erythrocyte')views=[[yaw,pitch],[yaw,85],[yaw,0]]
 if(item.id==='plate')views=[[yaw,pitch],[0,-85],[0,-6]]
 let a=[label(item.name,54,67,41,true).set({originX:'left'}),label('3D   /   '+item.field.toUpperCase(),1146,68,21,true,'#236b84').set({originX:'right'}),rect(600,117,1092,2,'#d1dce6'),label(item.note,54,160,24,false,'#445c76').set({originX:'left'})]
 for(let i=0;i<3;i++){
 let [y,p]=views[i],x=228+372*i
 y=((y+540)%360)-180
 let view=await imageObj(vectorURI(modelStudio.snapshot(item.id,{yaw:y,pitch:p,light})),339,x,428)
 view.set({model:item.id,relief:{mode:"model",id:item.id,yaw:y,pitch:p,light},name:item.name+' '+String.fromCharCode(65+i)})
 a.push(rect(x,434,354,440,'#f3f6fa',16),label(String.fromCharCode(65+i),x-146,246,24,true,'#1e5376'),view,label('Yaw '+y+'°    Pitch '+p+'°',x,623,21,true))
 }
 a.push(rect(600,705,1092,2,'#d1dce6'),label('Three orientations of the same model. Views are scaled independently.',600,748,21,false,'#405974'))
 return a
 }}
}
function buildViews(){
 let item=modelStudio.items.find(o=>o.id===$('#meshID').value)
 useLayout(modelPlate(item,+$('#axis0').value,+$('#axis1').value,+$('#axis2').value))
}

