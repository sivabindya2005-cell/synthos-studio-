/* LeoCanvas by Synthos • physical, earth, mathematical and computational sciences.
   All diagrams are assembled from native editable vector paths and text.
   Source URLs document the principles, not third-party image assets. */
;(()=>{
const list=window.physicalTemplates=[]
const navy='#182D46', muted='#476079',rule='#D8E2EB', light='#F0F5FA',white='#FFFFFF',
  blue='#275DA8',sky='#D8E9FA',teal='#007A76',mint='#D6F0E9',red='#BB493B',peach='#F9DFD3',
  plum='#6651A9',lilac='#E8E5FA',gold='#DB9128',sun='#FFDC86',night='#12283F'
const {PI:pi,sin,cos,exp,sqrt,abs,pow,log10}=Math,round=v=>Math.round(v*100)/100
const open='https://openstax.org/books/',nasa='https://science.nasa.gov/',ml='https://developers.google.com/machine-learning/crash-course/'
let components
function part(o,name){o.name=name;components.push(o);return o}
function box(x,y,w,h,f,r=0){return part(rect(x,y,w,h,f,r),'Panel')}
function oval(x,y,a,b,f,s=null,w=0){return part(new F.Ellipse({...center(x,y),rx:a,ry:b,fill:f,stroke:s,strokeWidth:w}),'Ellipse')}
function dot(x,y,r,f,s=null,w=0){return part(new F.Circle({...center(x,y),radius:r,fill:f,stroke:s,strokeWidth:w}),'Marker')}
function text(t,x,y,size=23,color=navy,bold=false){return part(label(String(t),x,y,size,bold,color),String(t))}
function path(p,f=null,s=null,w=0){return part(new F.Path(p,{fill:f,stroke:s,strokeWidth:w,strokeLineCap:'round',strokeLineJoin:'round'}),'Path')}
function line(x,y,u,v,c=navy,w=3){return path('M'+[x,y]+'L'+[u,v],null,c,w)}
function dash(x,y,u,v,c=muted,w=2,n=13){
 let dx=(u-x)/n,dy=(v-y)/n,p=''
 for(let i=0;i<n;i++)p+='M'+[x+i*dx,y+i*dy]+'l'+[.53*dx,.53*dy]
 return path(p,null,c,w)
}
function tip(x,y,angle,c,r=14){
 let a=r*cos(angle),b=r*sin(angle)
 path('M'+[x,y]+'L'+[x-a-.48*b,y-b+.48*a]+'L'+[x-a+.48*b,y-b-.48*a]+'Z',c)
}
function vec(x,y,u,v,c=navy,w=3,r=15){let t=Math.atan2(v-y,u-x);line(x,y,u-.7*r*cos(t),v-.7*r*sin(t),c,w);tip(u,v,t,c,r)}
function curve(a,b,fn,n=90){return Array.from({length:n+1},(_,i)=>(i?'L':'M')+fn(a+(b-a)*i/n).map(round)).join('')}
function arc(x,y,r,a,b,c,w=3){path(curve(a,b,t=>[x+r*cos(t),y+r*sin(t)],32),null,c,w)}
function key(x,y,c,t){line(x-17,y,x+17,y,c,6);text(t,x+36,y,22,navy,true).set({originX:'left'})}
function axes(x,y,X,Y,xt,yt){line(x,y,X,y);line(x,y,x,Y);text(xt,(x+X)/2,y+63,23,muted,true);text(yt,x,Y-31,22,muted,true).set({originX:'left'})}
function tag(x,y,t,f,c){box(x,y,Math.max(95,t.length*13+42),42,f,9);text(t,x,y,21,c,true)}
function figure(field,name,description,source,title,formula,caption,render){
 list.push({field,name,description,source,build:async()=>{
   components=[]
   text(title,56,63,40,navy,true).set({originX:'left'})
   text(formula,1144,65,24,teal,true).set({originX:'right'})
   line(56,115,1144,115,rule,2)
   render()
   line(56,716,1144,716,rule,2)
   text(caption,600,755,21,muted)
   return components
 }})
}
figure('Physics','Refraction at an interface','Incident, reflected and transmitted rays with Snell’s law.',open+'college-physics/pages/25-3-the-law-of-refraction',
'Refraction at an air–glass boundary','n₁ sin θ₁ = n₂ sin θ₂','Angles are measured from the surface normal. The refractive indices are illustrative.',()=>{
 box(600,282,1088,256,light)
 box(600,545,1088,270,sky)
 line(56,410,1144,410,blue,3)
 dash(600,171,600,656,muted,2,25)
 text('Normal',663,180,21,muted)
 text('Air',123,320,27,navy,true);text('n₁ = 1.00',154,358,23,muted)
 text('Glass',138,462,27,navy,true);text('n₂ = 1.50',154,500,23,muted)
 vec(382,192,600,410,teal,6,22);vec(600,410,818,192,plum,5,21)
 vec(600,410,726.15,646,red,6,22)
 text('Incident ray',269,199,24,teal,true);text('Reflected ray',951,199,24,plum,true)
 text('Refracted ray',858,638,24,red,true)
 arc(600,410,88,1.25*pi,1.5*pi,teal);arc(600,410,88,1.5*pi,1.75*pi,plum)
 arc(600,410,112,Math.acos(Math.SQRT2/3),pi/2,red)
 text('45°',546,283,22,teal,true);text('45°',654,283,22,plum,true);text('28.1°',648,571,22,red,true)
 dot(600,410,7,navy)
})
figure('Physics','Standing waves on a string','Three normal modes with fixed endpoints and marked nodes.',open+'university-physics-volume-1/pages/16-6-standing-waves-and-resonance',
'Standing waves on a fixed string','λₙ = 2L / n','Colored curves show opposite extremes of displacement. The distance between adjacent nodes is λ / 2.',()=>{
 for(let i=1;i<=3;i++){
  let y=77+162*i,c=[null,blue,teal,plum][i]
  text('n = '+i,121,y-18,29,c,true);text(['','λ = 2L','λ = L','λ = 2L / 3'][i],121,y+25,23)
  line(240,y,1120,y,muted,2)
  for(let j of [-1,1])path(curve(0,1,t=>[240+880*t,y+j*57*sin(i*pi*t)],180),null,j===1?c:['','#96B5DE','#86CEC1','#BDB3E1'][i],5)
  for(let j of [240,1120])box(j,y,11,84,navy,3)
  for(let j=0;j<=i;j++)dot(240+j*880/i,y,8,white,navy,4)
 }
 vec(630,661,240,661,muted,2);vec(730,661,1120,661,muted,2);text('L',680,661,25,navy,true)
})
figure('Physics','Two-slit interference','Ideal point sources and their far-field fringe pattern.',open+'university-physics-volume-3/pages/4-3-double-slit-diffraction',
'Interference from two coherent slits','I / Iₘₐₓ = cos²(πu)','The ideal pattern neglects finite slit width. The horizontal coordinate is u = d sin θ / λ.',()=>{
 text('A    Coherent wavefronts',245,171,25,navy,true);text('B    Relative intensity',822,171,25,navy,true)
 box(285,448,458,418,night,14)
 for(let x=84;x<190;x+=30)line(x,268,x,627,'#75D5DA',3)
 for(let [y,h] of [[318,128],[448,96],[578,128]])box(194,y,14,h,white,2)
 for(let i=1;i<=8;i++)for(let j of [-1,1]){
  let a=Math.min(pi/2,Math.asin(Math.min(1,130/(i*30))))
  arc(194,448+j*57,30*i,-a,a,j===1?'#67D4CD':'#A7BCFF',2.4)
 }
 text('d',167,448,24,white,true);vec(194,447,194,398,white,1.5,10);vec(194,447,194,498,white,1.5,10)
 let x=t=>866+t*99
 for(let k of [0,.5,1]){line(618,575-258*k,1114,575-258*k,rule,2);text(k,588,575-258*k,22)}
 let p=curve(-2.5,2.5,t=>[x(t),575-258*cos(pi*t)**2],300)
 path(p+'Z',mint);path(p,null,teal,4)
 for(let i=-2;i<=2;i++)text(i,x(i),603,22)
 line(618,576,1114,576);line(618,298,618,576)
 text('u',866,652,25,navy,true)
 for(let i=0;i<99;i++){
  let k=Math.round(46+170*cos(pi*(-2.5+i/19.6))**2)
  box(621+i*5,254,5.2,46,'#'+[Math.round(k*.3),k,k+9].map(v=>v.toString(16).padStart(2,'0')).join(''))
 }
})
figure('Chemistry','Catalytic energy profile','Alternative reaction pathways and shared thermodynamic endpoints.',open+'chemistry/pages/12-summary',
'Catalysis and the reaction barrier','ΔH < 0','A catalyst lowers the activation barrier while leaving the enthalpy difference between the endpoints unchanged.',()=>{
 axes(105,626,1100,198,'Reaction coordinate','Enthalpy')
 key(726,164,red,'Uncatalyzed');key(968,164,teal,'Catalyzed')
 dash(242,474,1026,474,muted,2,29)
 dash(563,239,806,239,rule,2);dash(393,363,563,363,rule,2)
 path('M142 474H254C417 474 407 239 563 239S728 557 914 557H1070',null,red,6)
 path('M142 474H254C416 474 424 363 563 363S729 557 914 557H1070',null,teal,6)
 text('Reactants',210,438,22,navy,true);text('Products',989,592,22,navy,true)
 vec(803,474,803,239,red,3);vec(393,474,393,363,teal,3)
 text('Eₐ',835,351,25,red,true);text('Eₐ',424,398,25,teal,true)
 vec(1026,475,1026,557,navy,3);text('ΔH',1066,516,23,navy,true)
})
figure('Chemistry','Phase diagram of water','Phase regions, equilibrium curves, triple point and critical point.',open+'chemistry-2e/pages/10-summary',
'Phase equilibria of water','Pressure vs. temperature','Schematic axes. The solid–liquid boundary slopes to the left for ordinary ice near the triple point.',()=>{
 path('M115 624V195H395L448 496Q291 598 115 624Z',sky)
 path('M395 195H1100V290H910C794 454 624 484 448 496Z',mint)
 path('M115 624Q291 598 448 496C624 484 794 454 910 290H1100V624Z',peach)
 box(1005,242.5,190,95,lilac)
 path('M115 624Q291 598 448 496C624 484 794 454 910 290M448 496L395 195',null,navy,4)
 axes(115,624,1100,195,'Temperature','Pressure')
 for(let [x,y,c,f,t] of [[270,373,blue,sky,'Solid'],[630,324,teal,mint,'Liquid'],[887,516,red,peach,'Vapor']])text(t,x,y,30,c,true)
 text('Supercritical\nfluid',1005,241,21,plum,true)
 dot(448,496,8,navy);line(448,496,496,557);text('Triple point',575,565,22,navy,true)
 dot(910,290,8,navy);line(910,290,837,244);text('Critical point',748,235,22,navy,true)
})
figure('Chemistry','Hydrogen emission lines','Four Balmer transitions and the corresponding visible wavelengths.',open+'university-physics-volume-3/pages/6-4-bohrs-model-of-the-hydrogen-atom',
'Visible Balmer lines of hydrogen','n = 3, 4, 5, 6  →  n = 2','Each line corresponds to a photon emitted in a transition to n = 2. Energy levels use schematic spacing.',()=>{
 text('A    Electron transitions',251,172,24,navy,true)
 text('B    Emission spectrum',846,172,24,navy,true)
 let yy=[0,0,617,464,356,280,224],colors=[red,'#00869E',blue,plum]
 for(let i=2;i<=6;i++){line(151,yy[i],515,yy[i],muted,3);text('n = '+i,97,yy[i],22,muted,true)}
 for(let i=0;i<4;i++)vec(197+i*91,yy[i+3],197+i*91,614,colors[i],5,19)
 box(853,390,582,276,night,10)
 let x=n=>583+1.8*(n-400)
 ;[656,486,434,410].forEach((n,i)=>{
  line(x(n),273,x(n),507,['#FF7469','#59E4EE','#789AFF','#C49AFE'][i],6)
  let h=i===3?597:557
  line(x(n),529,x(n),h-18,colors[i],2)
  text(n,x(n),h,23,colors[i],true)
 })
 text('Wavelength (nm)',853,655,23,muted,true)
})
// Chemistry and engineering
figure('Chemistry','Molecular geometry','Bond angles and three-dimensional coordination in carbon dioxide, water and methane.',open+'chemistry-2e/pages/7-6-molecular-structure-and-polarity',
'Molecular geometry and bond angles','VSEPR model','Bond angles are approximate. Methane is shown in projection, with one bond directed toward the viewer.',()=>{
 function atom(x,y,t){
  let r=t==='H'?26:34,f={H:'#BCD2EB',C:'#3F5469',O:'#CE594A'}[t]
  dot(x,y,r,f);text(t,x,y,24,t==='H'?navy:white,true)
 }
 ;['CO₂','H₂O','CH₄'].forEach((m,i)=>{
  let x=230+i*370
  box(x,421,344,510,light,16);text(m,x,227,36,navy,true)
  text(['Linear','Bent','Tetrahedral'][i],x,546,26,navy,true)
  tag(x,613,['180°','104.5°','109.5°'][i],[sky,peach,mint][i],[blue,red,teal][i])
  if(!i){
   for(let j of [-1,1])line(x-113,389+8*j,x+113,389+8*j,muted,5)
   atom(x,389,'C');for(let j of [-1,1])atom(x+113*j,389,'O')
  }else if(i===1){
   let a=52.25*pi/180
   for(let j of [-1,1]){let xx=x+123*j*sin(a),yy=343+123*cos(a);line(x,343,xx,yy,muted,8);atom(xx,yy,'H')}
   arc(x,343,57,pi/2-a,pi/2+a,red,3)
   atom(x,343,'O')
  }else{
   line(x,386,x,281,muted,7);line(x,386,x-111,426,muted,7)
   path('M'+x+' 386l27 100l23 -10Z',muted)
   for(let j=1;j<=9;j++)line(x+11*j,386+.7*j,x+11*j,386+2.7*j,muted,4)
   ;[[0,-105],[-111,40],[39,95],[112,17]].forEach(([a,b])=>atom(x+a,386+b,'H'));atom(x,386,'C')
  }
 })
})
figure('Engineering','RC low-pass filter','Circuit schematic and the exact unloaded transfer magnitude on a logarithmic frequency axis.','https://www.electronics-tutorials.ws/filter/filter_2.html',
'First-order RC low-pass filter','f꜀ = 1 / (2πRC)','For an unloaded output, the voltage gain falls to 1 / √2 at the cutoff frequency.',()=>{
 text('A    Passive circuit',262,172,26,navy,true);text('B    Magnitude response',835,172,26,navy,true)
 box(280,438,448,410,light,16)
 path('M107 335H183l11 -18 22 36 22 -36 22 36 22 -36 11 18H451M370 335V418M324 418H416M324 439H416M370 439V532M107 532H451',null,navy,4)
 for(let y of [335,532]){dot(370,y,6,navy);for(let x of [107,451])dot(x,y,7,white,navy,3)}
 text('R',238,278,27,navy,true);text('C',281,429,27,navy,true);text('Input',142,430,24,teal,true);text('Output',435,383,22,blue,true)
 let xx=t=>876+126*t,yy=t=>615-t*315
 for(let j of [0,.25,.5,.75,1]){line(624,yy(j),1128,yy(j),rule,2);text(j,578,yy(j),20)}
 for(let i=-2;i<=2;i++)text(['0.01','0.1','1','10','100'][i+2],xx(i),644,21)
 line(624,615,1128,615);line(624,271,624,615);text('Voltage gain',690,247,22,muted,true)
 text('Frequency / cutoff frequency',876,682,22,muted,true)
 let p=curve(-2,2,t=>[xx(t),yy(1/sqrt(1+10**(2*t)))])
 path(p,null,blue,6)
 let y=yy(1/sqrt(2));dash(624,y,876,y,teal);dash(876,y,876,615,teal);dot(876,y,9,teal)
 text('0.707',816,y+27,22,teal,true)
})
figure('Engineering','Wheatstone bridge','A balanced resistance bridge and a worked example of an unknown resistance.','https://www.electronics-tutorials.ws/blog/wheatstone-bridge.html',
'Wheatstone bridge at balance','R₁ / R₂ = R₃ / Rₓ','At balance the two midpoints have equal potential. No current passes through the ideal null detector.',()=>{
 path('M218 410H558M218 410V213H558V610H218ZM218 213H86V381M86 403V610H218M55 381H117M68 403H104',null,navy,4)
 text('+',133,365,25,navy,true);text('−',133,425,25,navy,true)
 ;[[218,311,'R₁'],[218,510,'R₂'],[558,311,'R₃'],[558,510,'Rₓ']].forEach(([x,y,t],i)=>{
  let c=i===3?red:blue
  box(x,y,38,112,c,3);box(x,y,30,104,white,1)
  text(t,x+(i<2?65:-65),y,26,c,true)
 })
 for(let x of [218,558])dot(x,410,8,navy)
 dot(388,410,42,white,navy,4);text('G',388,410,28,navy,true);text('0 A',388,482,23,teal,true)
 box(895,411,492,479,light,17);text('Example resistances',895,231,27,navy,true)
 ;['R₁ = 100 Ω','R₂ = 150 Ω','R₃ = 200 Ω'].forEach((s,i)=>text(s,895,309+i*57,26,blue))
 line(715,474,1075,474,rule,2)
 text('Rₓ = R₂ × R₃ / R₁',895,527,27,navy,true);text('Rₓ = 300 Ω',895,594,31,red,true)
})
figure('Materials science','Ductile stress–strain curve','A tensile response with material yield, hardening, necking and fracture.','https://www.doitpoms.ac.uk/tlplib/mechanical_properties/plastic.php',
'Tensile response of a ductile metal','Engineering stress','Schematic response under uniaxial tension. The peak engineering stress marks the onset of necking.',()=>{
 let a=118,b=285,d=812,e=1086
 for(let [l,r,col,t,c] of [[a,b,sky,'Elastic',blue],[b,d,mint,'Strain hardening',teal],[d,e,peach,'Necking',red]]){
  box((l+r)/2,471,r-l,300,col)
  text(t,(l+r)/2,574,21,c,true)
 }
 axes(a,621,e+42,205,'Engineering strain','Stress')
 path('M118 621L285 409C372 348 622 259 812 259S1000 315 1086 386',null,navy,6)
 for(let [x,y,c,t,u,v] of [[b,409,blue,'Yield',344,290],[d,259,teal,'Ultimate tensile strength',812,191],[e,386,red,'Fracture',1037,454]]){
  dot(x,y,9,c);line(x,y,u,y>v?v+21:v-21,c,2);text(t,u,v,23,c,true)
 }
})
// Earth and atmosphere
figure('Earth science','Earth’s internal structure','Interior layers distinguished by composition and physical state.','https://pubs.usgs.gov/gip/dynamic/inside.html',
'A cross section through Earth','Crust, mantle and core','The crust is exaggerated for visibility. The mantle deforms slowly on geological timescales.',()=>{
 let a=392,b=423
 for(let [r,f] of [[264,'#314F6A'],[249,'#BF6045'],[221,'#D97B4E'],[193,'#E58B55'],[146,'#ECB04D'],[125,'#F2BD5E'],[68,'#FFECA7']])dot(a,b,r,f)
 for(let [x,y,h,t,q] of [[535,208,208,'Crust','Solid outer shell'],[538,324,330,'Mantle','Predominantly solid silicate rock'],[493,444,453,'Outer core','Liquid iron-rich alloy'],[400,457,582,'Inner core','Solid iron-rich alloy']]){
  path('M'+[x,y]+'L'+[x+abs(h-y),h]+'H746',null,navy,2)
  dot(x,y,6,navy,white,2);text(t,771,h-14,27,navy,true).set({originX:'left'})
  text(q,771,h+25,21,muted).set({originX:'left'})
 }
})
figure('Earth science','Temperature and altitude','Approximate thermal structure of the lower atmosphere and lower thermosphere.','https://www.gml.noaa.gov/education/info_activities/pdfs/TBI_earths_atmosphere.pdf#page=1',
'Temperature through the atmosphere','Vertical profile','Representative temperature profile. Layer boundaries vary with latitude, season and solar activity.',()=>{
 let Y=v=>620-4.12*v,X=t=>642+4.55*t
 let layers=[0,12,50,85,110]
 ;['Troposphere','Stratosphere','Mesosphere','Thermosphere'].forEach((n,i)=>{
  let y=Y(layers[i]),h=Y(layers[i+1])
  box(635,(y+h)/2,970,y-h,[mint,sky,lilac,light][i]);text(n,960,(y+h)/2,22,navy,true)
 })
 for(let j of layers){text(j,107,Y(j),20);line(150,Y(j),1120,Y(j),white,2)}
 for(let i=-100;i<=20;i+=20)text(i,X(i),649,20)
 path('M'+[[15,0],[-56,12],[-56,20],[-44,32],[-2,47],[-2,50],[-58,71],[-90,85],[-83,92],[-50,101],[18,110]].map(([t,v])=>[X(t),Y(v)]).join('L'),null,red,5)
 for(let [i,v] of [[-56,12],[-2,50],[-90,85]])dot(X(i),Y(v),7,red,white,3)
 axes(150,620,1120,Y(110),'Temperature (°C)','Altitude (km)')
})
figure('Climate science','Solar energy budget','Proportional energy flows for reflected sunlight and absorption at the surface and in the atmosphere.',nasa+'earth/earth-observatory/climate-and-earths-energy-budget/',
'Where incoming sunlight goes','Global annual mean','Band width encodes the share of incoming sunlight. Rounded estimates are from NASA Earth Observatory.',()=>{
 let y=262
 for(let [q,b,c,t] of [[29,166,'#87ACE1','Reflected to space'],[23,337,'#75CABB','Absorbed by the atmosphere'],[48,504,'#F0AE68','Absorbed by the surface']]){
  let h=3.4*q
  path('M103 '+y+'H338 C500 '+y+' 541 '+b+' 729 '+b+'H761V'+(b+h)+'H729C541 '+(b+h)+' 500 '+(y+h)+' 338 '+(y+h)+'H103Z',c)
  text(q+'%',813,b+h/2-21,31,navy,true).set({originX:'left'})
  text(t,813,b+h/2+19,21,muted).set({originX:'left'})
  y+=h
 }
 box(100,432,14,340,navy,3);text('Incoming sunlight',208,186,24,navy,true);text('100%',208,227,26,muted,true)
})
figure('Earth science','Water cycle','Cross section of a catchment with runoff, precipitation, groundwater and evaporation.','https://www.usgs.gov/media/images/water-cycle-diagram-diagram-only',
'Water movement in a coastal catchment','Hydrologic cycle','Water moves between the atmosphere, land and ocean. Arrows indicate selected pathways, not flow rates.',()=>{
 box(600,418,1088,526,'#EDF6FB')
 dot(1037,243,51,sun);dot(1037,243,40,'#F6BD52')
 // Land and subsurface layers
 path('M56 506L188 372L270 415L373 337L532 493L707 548L806 555L1144 641V681H56Z','#CDB899')
 path('M56 580Q396 469 821 584L1144 641V681H56Z','#ABD8DE')
 path('M56 646Q347 581 820 645L1144 671V681H56Z','#947F70')
 path('M56 506L188 372L270 415L373 337L532 493L707 548L806 555L811 568L707 562L512 511L372 368L270 443L193 404L56 528Z','#65A17C')
 path('M764 552H1144V641L806 555Z','#66B5D1')
 line(764,552,1144,552,blue,3)
 path('M373 337L320 377L354 370L366 385L385 362L419 382Z',white)
 // Compound Bézier cloud silhouette
 path('M198 294C154 292 157 237 207 234C218 190 274 188 300 209C336 163 412 176 435 228C505 209 534 288 478 294Z','#B6CDDD')
 path('M198 283C165 276 178 233 218 242C232 193 277 203 300 224C344 170 407 196 428 243C483 218 508 279 472 283Z',white)
 text('Condensation',340,256,22,blue,true)
 for(let i=0;i<5;i++)vec(221+i*45,309,198+i*45,352,blue,3,13)
 text('Precipitation',500,327,22,blue,true)
 vec(966,530,966,359,teal,5,19);text('Evaporation',966,328,23,teal,true)
 vec(867,249,557,249,muted,3,16);text('Atmospheric transport',712,211,22,muted,true)
 vec(524,459,695,516,teal,5,19);text('Runoff',662,461,23,teal,true)
 vec(224,454,224,557,navy,3,16);text('Infiltration',313,492,22,navy,true)
 vec(412,563,778,585,blue,4,17);text('Groundwater flow',591,609,22,navy,true)
 text('Ocean',1041,582,23,navy,true)
})
figure('Astronomy','Kepler’s second law','Elliptical orbit with equal-area sectors computed from eccentric anomaly.',nasa+'solar-system/orbits-and-keplers-laws/',
'Equal areas in equal times','Kepler’s second law','The planet travels farther near perihelion during the same time interval. Orbital eccentricity is exaggerated.',()=>{
 // x = a(cos E – e), y = b sin E in focus-centered coordinates
 let x=600,y=414,a=437,b=240,e=sqrt(1-(b/a)**2),f=x+a*e
 let orbit=t=>[x+a*cos(t),y+b*sin(t)]
 oval(x,y,a,b,light)
 for(let [m,c,col] of [[0,mint,teal],[pi,lilac,plum]]){
  let v=m+.24
  for(let i=0;i<12;i++)v-=(v-e*sin(v)-m-.24)/(1-e*cos(v))
  let start=2*m-v
  path('M'+[f,y]+curve(start,v,orbit).replace('M','L')+'Z',c,col,3)
  path(curve(start,v,orbit),null,col,8)
  for(let a of [start,v])dot(...orbit(a),8,col,white,2)
 }
 oval(x,y,a,b,null,navy,2)
 dot(f,y,26,'#F7B64B',white,3);text('Sun',f-65,y+43,22,navy,true)
 text('Aphelion',169,316,23,plum,true);text('Perihelion',1095,409,21,teal,true)
 text('Area A',370,348,23,plum,true);line(370,369,370,409,plum,2)
 text('Area B',837,306,22,teal,true);line(882,307,990,396,teal,2)
})
figure('Astronomy','Exoplanet transit','A uniform stellar disk and a model light curve computed from disk overlap.',nasa+'exoplanets/whats-a-transit/',
'An exoplanet crossing its star','Central transit','A planet with 20% of the stellar radius blocks 4% of the light at mid-transit for a uniformly bright star.',()=>{
 const d=[-1.6,-1,0,1,1.6],x=t=>637+264*t,y=t=>497+3150*t
 box(630,274,1120,260,night,14)
 for(let i=0;i<5;i++){
  let v=d[i],u=x(v)
  dot(u,282,66,sun)
  dot(u+66*(Math.abs(v)>1.4?Math.sign(v)*1.43:v),282,13.2,'#374966',night,1)
  text(['Before','Ingress','Mid-transit','Egress','After'][i],u,193,21,white,true)
 }
 function blocked(v){
  let r=.2,t=abs(v)
  if(t<=1-r)return r*r
  if(t>=1+r)return 0
  return (r*r*Math.acos((t*t+r*r-1)/(2*t*r))+Math.acos((t*t+1-r*r)/(2*t))-.5*sqrt((-t+r+1)*(t+r-1)*(t-r+1)*(t+r+1)))/pi
 }
 text('Relative flux',181,444,22,muted,true)
 for(let j=0;j<=2;j++){text((1-j*.02).toFixed(2),81,y(j*.02),20);line(123,y(j*.02),1151,y(j*.02),rule,2)}
 for(let v of d)dash(x(v),405,x(v),y(blocked(v)),muted,2,9)
 path(curve(-1.945,1.945,t=>[x(t),y(blocked(t))],350),null,teal,5)
 for(let v of d)dot(x(v),y(blocked(v)),7,teal,white,2)
 vec(123,669,1150,669,muted,2);text('Time',635,688,21,muted,true)
})
figure('Astronomy','Phases of the Moon','The illuminated fraction as viewed from northern latitudes over one synodic month.',nasa+'moon/moon-phases/',
'Phases of the Moon','One cycle ≈ 29.5 days','Idealized views from the Northern Hemisphere. The orientation of the illuminated edge depends on the observer.',()=>{
 let phases=['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent']
 box(600,416,1088,532,night,18)
 phases.forEach((n,j)=>{
  let x=198+268*(j%4),y=257+259*Math.floor(j/4),r=78,s=j<=4?1:-1
  dot(x,y,r,'#314B66','#58718A',1.5)
  if(j===4)dot(x,y,r,'#F7EAD8')
  else if(j){
   let q=s*cos(j*pi/4)
   path(curve(-pi/2,pi/2,t=>[x+s*r*cos(t),y+r*sin(t)])+curve(pi/2,-pi/2,t=>[x+q*r*cos(t),y+r*sin(t)]).replace('M','L')+'Z','#F7EAD8')
  }
  text(n,x,y+116,22,white,true)
 })
})
figure('Mathematics','Unit circle and sine','Angle and coordinate projections linked directly to the sine function.',open+'algebra-and-trigonometry/pages/7-3-unit-circle',
'The sine function on the unit circle','θ = π / 3','The vertical coordinate of the point on the unit circle equals sin θ. Angles on the graph are in radians.',()=>{
 let x=298,y=438,r=176,a=pi/3,u=x+r*cos(a),v=y-r*sin(a),z=626,h=78
 text('A    Unit circle',280,175,25,navy,true);text('B    Sine wave',865,175,25,navy,true)
 dot(x,y,r,light,navy,3)
 dash(u,v,z+h*a,v,teal,2,17)
 vec(85,y,531,y);vec(x,646,x,218)
 text('x',543,y,22);text('y',x,201,22)
 line(x,y,u,y,blue,6);line(u,y,u,v,teal,6);line(x,y,u,v,navy,4)
 arc(x,y,46,-a,0,navy);text('θ',x+52,y-31,21)
 dot(u,v,8,teal,white,2);text('P',u+18,v-24,22,teal,true);text('sin θ',u+44,369,22,teal,true);text('cos θ',340,y+28,22,blue,true)
 vec(z,645,z,219);vec(z,y,1142,y)
 for(let i of [-1,1]){line(z,y+r*i,z+2*pi*h,y+r*i,rule,2);text(-i,599,y+r*i,21)}
 for(let i=0;i<=4;i++){line(z+h*pi*i/2,y+6,z+h*pi*i/2,y-6);text(['0','π/2','π','3π/2','2π'][i],z+h*pi*i/2,y+29,20)}
 path(curve(0,2*pi,t=>[z+h*t,y-r*sin(t)],160),null,teal,5)
 line(z+h*a,v,z+h*a,y,blue,3);dot(z+h*a,v,8,teal,white,2)
 text('π/3',z+h*a,y+29,19,blue,true)
})
figure('Statistics','Normal distribution','Analytical density with the probabilities inside one, two and three standard deviations.','https://www.itl.nist.gov/div898/handbook/toolaids/pff/E-Handbook.pdf#page=1890',
'Probability under the normal curve','Standard normal distribution','Each percentage gives the total area within the indicated number of standard deviations from the mean.',()=>{
 let x=t=>600+138*t,y=t=>486-307*exp(-t*t/2)
 text('Probability density',181,173,22,muted,true)
 for(let [a,b,c] of [[-3,3,lilac],[-2,2,sky],[-1,1,'#A6DDD1']])
 path(curve(a,b,t=>[x(t),y(t)],130)+'L'+[x(b),486]+'H'+x(a)+'Z',c)
 for(let i=-3;i<=3;i++){line(x(i),486,x(i),y(i),white,3);text(i,x(i),513,21)}
 path(curve(-3.89,3.89,t=>[x(t),y(t)],160),null,navy,5)
 line(60,486,1140,486)
 for(let i=1;i<=3;i++){
  let v=515+i*54,c=[null,teal,blue,plum][i]
  vec(532,v,x(-i),v,c,3);vec(668,v,x(i),v,c,3)
  text(['','68.27%','95.45%','99.73%'][i],600,v,24,c,true)
 }
})
figure('Mathematics','Exponential decay','Normalized quantity over five successive half-lives.',open+'calculus-volume-2/pages/2-8-exponential-growth-and-decay',
'Exponential decay over time','One half-life per interval','Each interval leaves half the previous amount. The curve represents an ideal model.',()=>{
 const x=t=>165+178*t,y=t=>617-394*2**(-t)
 axes(165,617,1115,212,'Elapsed half-lives','Fraction remaining')
 let p=curve(0,5.32,t=>[x(t),y(t)])
 path(p+'V617H165Z',sky)
 for(let i=0;i<=5;i++){
  text(i,x(i),643,21)
  if(i<4){text(2**-i,103,y(i),21,muted);dash(165,y(i),1115,y(i),rule,2,28)}
  if(i)dash(x(i),617,x(i),y(i),blue,2,6)
 }
 path(p,null,blue,5)
 for(let i=0;i<=5;i++){dot(x(i),y(i),8,blue,white,3);text(i?'1/'+(2**i):'1',x(i)+48,y(i)-29,23,blue,true)}
})
// Computing
figure('Computer science','Fully connected neural network','A feedforward classifier with two hidden layers, three input values and two output probabilities.',ml+'neural-networks/nodes-hidden-layers',
'Feedforward neural network','3 → 5 → 4 → 2','Each unit receives signals from every unit in the preceding layer. Bias terms are omitted.',()=>{
 let levels=[3,5,4,2],x=[146,456,755,1058],t=['Input','Hidden layer 1','Hidden layer 2','Output'],
 y=(j,i)=>430+91*(i-(levels[j]-1)/2)
 for(let i=0;i<=3;i++){
  text(t[i],x[i],173,24,navy,true)
  if(i===3)continue
  for(let j=0;j<levels[i];j++)for(let k=0;k<levels[i+1];k++)line(x[i],y(i,j),x[i+1],y(i+1,k),'#B7C6D7',2)
 }
 for(let j=0;j<4;j++){
  let c=[blue,teal,plum,red][j],f=[sky,mint,lilac,peach][j]
  for(let i=0;i<levels[j];i++){
   dot(x[j],y(j,i),33,f,c,3)
   text(j===0?'x'+'₁₂₃'[i]:j===3?'p'+'₁₂'[i]:'σ',x[j],y(j,i),24,c,true)
  }
  text(['Features','Sigmoid','Sigmoid','Softmax'][j],x[j],678,22,c,true)
  if(j<3)vec(x[j]+97,173,x[j+1]-110,173,muted,3,14)
 }
})
figure('Data science','Confusion matrix','Evaluation metrics with a complete illustrative binary classification example.',ml+'classification/accuracy-precision-recall',
'Binary classification performance','Illustrative sample  •  n = 100','Precision divides true positives by predicted positives. Recall divides them by actual positives.',()=>{
 text('Predicted class',462,169,25,navy,true)
 text('Positive',345,224,22,muted,true);text('Negative',579,224,22,muted,true)
 text('Actual class',130,224,22,navy,true);text('Positive',130,351,22,muted,true);text('Negative',130,554,22,muted,true)
 ;['True positive','False negative','False positive','True negative'].forEach((s,i)=>{
  let x=345+i%2*234,y=351+Math.floor(i/2)*203,c=[teal,red,red,blue][i],f=[mint,peach,peach,sky][i]
  box(x,y,224,193,f,10);text([36,4,9,51][i],x,y-21,52,c,true);text(s,x,y+42,22,c,true)
 })
 ;[['Accuracy','87 / 100','87%'],['Precision','36 / 45','80%'],['Recall','36 / 40','90%']].forEach(([s,a,b],i)=>{
  let y=301+143*i
  if(i)line(769,y-73,1126,y-73,rule,2)
  text(s,773,y-20,25,navy,true).set({originX:'left'})
  text(a,773,y+22,22,muted).set({originX:'left'});text(b,1055,y,38,teal,true)
 })
})
figure('Computer science','Image cross-correlation','A numerical example of horizontal scanning with a 2 × 2 vertical edge kernel.','https://en.d2l.ai/chapter_convolutional-neural-networks/padding-and-strides.html',
'Cross-correlation of a digital image','Stride 1  •  No padding','The first output is (1 − 1) + (1 − 1) = 0. The kernel responds to a change between adjacent columns.',()=>{
 function matrix(data,cx,cy,d,mark){
  let l=cx-d*data[0].length/2,t=cy-d*data.length/2
  data.forEach((a,i)=>a.forEach((s,j)=>{
   let x=l+(j+.5)*d,y=t+(i+.5)*d
   box(x,y,d-4,d-4,s===0?light:s<0?peach:s===2?mint:sky,4)
   text(s<0?'−1':s,x,y,27,s===0?muted:s<0?red:s===2?teal:blue,true)
  }))
  if(mark)path('M'+[l,t]+'h'+mark*d+'v'+mark*d+'h-'+mark*d+'Z',null,plum,4)
 }
 text('Input image',239,198,25,navy,true);text('Kernel',617,198,25,navy,true);text('Feature map',988,198,25,navy,true)
 matrix(Array(4).fill([1,1,0,0]),239,418,84,2)
 matrix([[1,-1],[1,-1]],617,418,84,0)
 matrix(Array(3).fill([0,2,0]),988,418,84,1)
 vec(443,418,502,418);vec(738,418,821,418)
 text('4 × 4',239,642,24,muted,true);text('2 × 2',617,642,24,muted,true);text('3 × 3',988,642,24,muted,true)
})
figure('Computer science','RGB image channels','A color image decomposed into three grayscale intensity planes.','https://docs.opencv.org/3.4.14/de/d25/imgproc_color_conversions.html',
'Color as three intensity channels','8 bits per channel','The same pixel is outlined in all four images. Brighter values represent a higher channel intensity.',()=>{
 let img=['#233B60','#7063BB','#F2C458','#C75C3A','#52BCD2','#409D77','#8DD8C1','#DC7EAC','#B8A1C9','#318CE3','#F0B878','#F2E6CF','#2A4D91','#94467D','#8EB856','#11223F']
 function px(code,j){return parseInt(code.slice(2*j+1,2*j+3),16)}
 ;['RGB image','Red','Green','Blue'].forEach((s,j)=>{
  let x=190+j*273
  text(s,x,218,26,[navy,red,teal,blue][j],true)
  img.forEach((v,i)=>{
   let code=v.slice(2*j-1,2*j+1)
   box(x+(i%4-1.5)*58,408+(Math.floor(i/4)-1.5)*58,58,58,j===0?v:'#'+code.repeat(3))
  })
  let p='M'+[x-58,408]+'h58v58h-58Z'
  path(p,null,navy,7);path(p,null,white,3)
  text(j?px(img[9],j-1):'(49, 140, 227)',x,597,26,navy,true)
 })
})

})()
