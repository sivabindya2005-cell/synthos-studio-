// 1200 × 800 editable teaching figures. Original layouts; credit the individual Bioicons assets via the editor.
;(() => {
const catalog = window.lifeTemplates = []
const bio = id=>'https://openstax.org/books/biology-2e/pages/'+id
const anat = id=>'https://openstax.org/books/anatomy-and-physiology-2e/pages/'+id
const navy='#193049', grey='#455E75', cool='#275D98', teal='#00746C', green='#337445', red='#A9394C', plum='#774993', gold='#995716'
const aqua='#E8F6F4', sky='#EBF3FC', blush='#FCEEF0', lilac='#F1EEFA', sage='#ECF6EB', cream='#FFF4E2', wash='#F4F7FA', hair='#D8E3EC'
function plate(field,name,description,source,color,draw){
 catalog.push({name,field,description,source,build:async()=>{
  const all=[]
  const put=o=>{all.push(o);return o}
  function t(text,x,y,size=24,bold=false,fill=navy,max=1100,anchor='center'){
    const o=label(text,x,y,size,bold,fill)
    if(o.width>max)o.set({fontSize:Math.floor(10*size*max/o.width)/10})
    return put(o.set({originX:anchor,textAlign:anchor,name:text.replaceAll('\n',' ')}))
  }
  const l=(text,x,y,s=23,b=false,k=navy,w=1150-x)=>t(text,x,y,s,b,k,w,'left')
  const p=(key,x,y,size)=>{
    const asset=find(key)
    if(!asset)throw new Error('Missing artwork '+key)
    put(imageObj(asset,size,x,y))
  }
  const r=(x,y,w,h,fill=wash,radius=14)=>put(rect(x,y,w,h,fill,radius))
  const path=(d,k=grey,w=3)=>put(route(d,k,w))
  const line=(x1,y1,x2,y2,k=hair,w=2)=>path('M'+x1+' '+y1+'L'+x2+' '+y2,k,w)
  function a(x1,y1,x2,y2,k=color,w=4){
    const theta=Math.atan2(y2-y1,x2-x1),dx=13*Math.cos(theta),dy=13*Math.sin(theta)
    path('M'+x1+' '+y1+'L'+x2+' '+y2+'m'+(-dx-.62*dy)+' '+(-dy+.62*dx)+'L'+x2+' '+y2+'l'+(-dx+.62*dy)+' '+(-dy-.62*dx),k,w)
  }
  const tag=(text,x,y,w,k=color,bg=wash)=>{r(x,y,w,46,bg,10);t(text,x,y,23,true,k,w-16)}
  const dot=(x,y,rad,k)=>put(new F.Circle({...center(x,y),radius:rad,fill:k,strokeWidth:0}))
  const letter=(text,x,y,k=color)=>{dot(x,y,20,k);t(text,x,y,23,true,'#ffffff')}
  l(name,50,65,39,true,navy,800)
  t(field.toUpperCase(),1150,67,19,true,color,278,'right')
  line(50,118,1150,118,hair,2)
  line(50,118,180,118,color,5)
  draw({t,l,p,r,path,line,a,tag,dot,letter})
  line(50,722,1150,722,hair,2)
  l(description,50,758,20,false,grey,1095)
  return Promise.all(all)
 }})
}

// Cell structure and transport
plate('Cell biology','The cytoskeleton','Filament organization in a polarized epithelial cell. The molecular views use different scales.',bio('4-5-the-cytoskeleton'),cool,({p,t,r,line})=>{
 ;[['cell-actine-filament','actine-filament','Actin filaments','Shape and movement',green,sage],['cell-intermediate-filament','intermediate-filament','Intermediate filaments','Mechanical strength',red,blush],['cell-microtubule','microtubule','Microtubules','Intracellular transport',cool,sky]].forEach(([cell,protein,title,sub,k,bg],i)=>{
  const x=225+375*i
  r(x,425,342,545,bg)
  t(title,x,202,26,true,k,315)
  p(cell,x,382,258)
  line(x,521,x,552,k)
  p(protein,x,590,211)
  t(sub,x,662,22,false,navy,310)
 })
})
plate('Cell biology','The secretory pathway','A secreted protein passes through the endoplasmic reticulum and Golgi apparatus before release.',bio('4-4-the-endomembrane-system-and-proteins'),teal,({t,l,p,r,a,letter,line})=>{
 r(600,370,1096,254,sky,18)
 ;[['Rough ER','endoplasmatic-reticulum-rough-3d','Synthesis','Ribosomes make the protein\nas it enters the ER.'],['Golgi apparatus','golgi-3d-1','Processing','Golgi membranes modify\nand sort the cargo.'],['Exocytosis','exocytosis-2d','Release','A vesicle fuses with\nthe plasma membrane.']].forEach(([title,key,step,note],i)=>{
  const x=233+i*367
  t(title,x,191,28,true,navy)
  p(key,x,370,i===2?207:270)
  if(i<2)a(x+153,370,x+211,370,teal)
  letter(i+1+'',x-88,558,teal)
  l(step,x-52,558,24,true,teal)
  t(note,x,632,22,false,grey,325)
  if(i<2)line(x+183,535,x+183,670)
 })
})
plate('Cell biology','Transport across the cell surface','Endocytosis takes material into a cell. Exocytosis releases vesicle contents outside the cell.',bio('5-4-bulk-transport'),plum,({t,p,r,a})=>{
 ;[['Endocytosis','endocytosis-2d','Outside','Inside','Membrane encloses cargo\nand forms a vesicle.',cool,sky],['Exocytosis','exocytosis-2d','Inside','Outside','A vesicle merges with\nthe cell membrane.',plum,lilac]].forEach(([title,key,from,to,note,k,bg],i)=>{
  const x=320+560*i
  r(x,423,524,538,bg)
  t(title,x,201,30,true,k)
  p(key,x,378,254)
  t(from,x-103,548,24,true,k);a(x-33,548,x+33,548,k);t(to,x+103,548,24,true,k)
  t(note,x,628,23,false,navy)
 })
})
plate('Cell biology','The phospholipid bilayer','Polar heads face water on either side of the membrane. Nonpolar tails pack together in the interior.',bio('5-1-components-and-structure'),cool,({t,l,p,r,line,dot})=>{
 r(396,412,688,490,sky)
 t('Extracellular fluid',396,222,25,true,cool)
 p('membrane-2d-bluelight',396,415,590)
 t('Cytosol',396,610,25,true,cool)
 ;[[327,'Polar heads',cool],[413,'Nonpolar tails',teal],[497,'Polar heads',cool]].forEach(([y,title,k])=>{line(671,y,805,y,k,2);dot(671,y,5,k);l(title,827,y,22,true,k)})
 p('lipid-blue',1067,397,252)
 t('One phospholipid',1000,591,23,true,navy)
})
plate('Histology','Cell junctions in animal tissues','Each junction uses a different arrangement of proteins to seal, anchor or connect adjacent cells.',bio('4-6-connections-between-cells-and-cellular-activities'),plum,({p,t,r,tag,line})=>{
 ;[['tight-junction','Tight junction','Seal','Limits passage between\nadjacent cells.',teal,aqua],['spot-desmosome','Desmosome','Anchor','Links intermediate filaments\nacross cell boundaries.',plum,lilac],['gap-junction','Gap junction','Communicate','Allows ions and small\nmolecules to pass.',cool,sky]].forEach(([key,title,v,note,k,bg],i)=>{
  const x=226+i*374
  t(title,x,195,29,true,navy)
  p(key,x,376,i===1?320:252)
  tag(v,x,556,246,k,bg)
  t(note,x,641,22,false,grey,315)
  if(i<2)line(x+187,165,x+187,680)
 })
})
plate('Histology','Simple epithelia','A single layer of epithelial cells can differ in height, shape and function across organs.',anat('4-2-epithelial-tissue'),red,({t,l,p,r,line})=>{
 ;['Cell shape','Section through the layer','Example and role'].forEach((s,i)=>l(s,[68,347,835][i],174,21,true,red))
 ;[['Squamous','Flat','epithelium-squamos','Alveoli','Gas exchange'],['Cuboidal','Cube-shaped','epithelium-cell-cuboid','Kidney tubules','Reabsorption and secretion'],['Columnar','Tall','epithelium-cell-column','Small intestine','Nutrient absorption']].forEach(([type,shape,key,organ,note],i)=>{
   const y=[273,423,600][i]
   if(i%2===0)r(600,y,1100,i===2?195:133,wash)
   l(type,68,y-16,27,true);l(shape,68,y+23,22,false,grey)
   p(key,568,y,405)
   l(organ,835,y-16,25,true);l(note,835,y+23,21,false,grey,296)
 })
})

// System physiology and anatomically related structures
plate('Cardiology','Pulmonary and systemic circulation','Blue indicates oxygen-poor blood and red indicates oxygen-rich blood in the two circuits.',anat('20-5-circulatory-pathways'),red,({r,p,l,t,a,path,tag})=>{
 p('heart-chambers-visible',600,406,265)
 p('lung',218,384,235)
 p('capillaries',984,398,250)
 t('Lungs',218,544,27,true);t('Heart',600,586,27,true);t('Body tissues',982,544,27,true)
 path('M546 260 V207 H222',cool,5);a(222,207,222,247,cool,5)
 path('M654 260 V207 H977',red,5);a(977,207,977,273,red,5)
 path('M223 580 V645 H537',red,5);a(537,645,537,609,red,5)
 path('M977 580 V645 H663',cool,5);a(663,645,663,609,cool,5)
 ;[[383,170,'Pulmonary arteries',cool],[817,170,'Systemic arteries',red],[380,683,'Pulmonary veins',red],[820,683,'Systemic veins',cool]].forEach(([x,y,s,k])=>t(s,x,y,23,true,k))
})
plate('Hematology','The formed elements of blood','Relative sizes and abundances are schematic. Plasma surrounds the cells and platelets.',bio('40-2-components-of-the-blood'),red,({p,t,r,l,dot,line})=>{
 r(290,420,480,526,blush,100)
 ;[['erythrocyte-3',145,235,94],['erythrocyte-2',340,248,137],['erythrocyte-1',150,458,126],['erythrocyte-4',388,490,134],['erythrocyte',222,585,103],['erythrocyte-3',410,608,87],['neutrophil-granulocyte',269,391,141],['platetelet-1',228,255,42],['platetelet-1',442,353,42],['platetelet-1',310,538,39],['platetelet-1',122,337,35]].forEach(v=>p(...v))
 ;[['erythrocyte','Erythrocytes','Carry oxygen in hemoglobin.',red],['neutrophil-granulocyte','Leukocytes','Include neutrophils and other\nimmune cells.',plum],['platetelet-1','Platelets','Cell fragments that help\nstop bleeding.',cool]].forEach(([key,head,note,k],i)=>{
  let y=235+i*180
  p(key,651,y,107);l(head,743,y-28,26,true,k);l(note,743,y+26,23,false,grey)
  if(i<2)line(593,y+90,1144,y+90)
 })
})
plate('Respiratory physiology','Gas exchange and transport','The arrows show net movement. Hemoglobin carries most oxygen, and bicarbonate carries most carbon dioxide.',anat('22-5-transport-of-gases'),cool,({p,t,a,r})=>{
 r(600,414,328,537,wash)
 p('lung',219,405,255);p('erythrocyte',600,398,190);p('muscle-fiber',984,397,275)
 t('Lungs',219,598,27,true);t('Blood',600,598,27,true);t('Muscle',984,598,27,true)
 a(213,227,991,227,red,5);a(991,658,213,658,cool,5)
 t('Oxygen moves toward active tissues',600,182,25,true,red)
 t('Carbon dioxide moves toward the lungs',600,692,24,true,cool)
})
plate('Anatomy','Skeletal muscle organization','Muscle fibers contain myofibrils. Within each sarcomere, actin and myosin slide past each other during contraction.',anat('10-2-skeletal-muscle'),red,({p,t,r,l,letter,line,path})=>{
 r(219,426,326,536,blush)
 p('muscle-3',222,393,370)
 t('Whole muscle',219,644,26,true,red)
 path('M262 348 L381 211 H420 M262 413 L381 380 H420',red,2)
 p('muscle-fiber',595,284,342)
 l('Muscle fibers',808,230,28,true,red)
 l('Each fiber contains\nparallel myofibrils.',808,307,23,false,grey)
 line(428,430,1144,430)
 p('actin-myosin',603,572,352)
 l('Contractile filaments',808,494,26,true,red)
 l('Actin forms thin filaments.\nMyosin forms thick filaments.',808,585,22,false,grey,337)
})
plate('Renal physiology','How a nephron forms urine','Filtration starts at the glomerulus. The tubule then modifies the filtrate as it flows toward the collecting duct.',bio('41-2-the-kidneys-and-osmoregulatory-organs'),teal,({p,t,l,letter,r,line})=>{
 p('kidney-1',198,401,355);t('Kidney',195,641,26,true)
 p('nephron_2d',493,401,365);t('Nephron',495,641,26,true)
 line(316,325,380,234,grey,2);line(316,428,380,547,grey,2)
 r(913,426,463,540,aqua,20)
 ;[['Filtration','Water and small solutes pass\nfrom blood into the capsule.'],['Reabsorption','The tubule returns selected\nsubstances to the blood.'],['Secretion','Additional solutes move from\nblood into tubular fluid.']].forEach(([title,note],i)=>{
  let y=215+i*169
  letter(''+(i+1),729,y);l(title,773,y,26,true,teal);l(note,773,y+68,22,false,navy,352)
 })
})
plate('Endocrinology','Blood glucose regulation','Pancreatic hormones help restore blood glucose toward its usual range through opposing feedback responses.',bio('37-3-regulation-of-body-processes'),plum,({p,t,l,r,a,line})=>{
 p('pancreas',600,215,247)
 t('Pancreas',600,299,25,true)
 ;[['Rising glucose','Insulin','Beta cells','Increases glucose uptake in muscle\nand promotes glycogen storage.','Blood glucose falls','muscle-fiber',teal,aqua],['Falling glucose','Glucagon','Alpha cells','Stimulates the liver to release\nglucose into the blood.','Blood glucose rises','liver',plum,lilac]].forEach(([trigger,hormone,cell,effect,response,key,k,bg],i)=>{
  let x=320+560*i
  t(trigger,x,201,27,true,k);a(x,240,x,317,k)
  r(x,519,520,352,bg)
  t(cell+' release',x,388,22,false,k)
  t(hormone,x,432,32,true,k)
  p(key,x-181,531,121)
  t(effect,x+64,530,21,false,navy,351)
  line(x-211,600,x+211,600,k,1.5)
  t(response,x,650,25,true,k)
 })
})
plate('Digestive physiology','Inputs to the small intestine','Chyme enters from the stomach. Bile aids fat digestion, and pancreatic juice supplies enzymes and bicarbonate.',anat('23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'),gold,({p,t,r,a,line})=>{
 ;[['stomach','Stomach','Chyme',red],['liver','Liver','Bile',green],['pancreas','Pancreas','Pancreatic juice',gold]].forEach(([key,title,note,k],i)=>{
  let x=225+i*375
  p(key,x,245,i===2?219:173)
  t(title,x,369,26,true);t(note,x,422,23,true,k)
  a(x,452,x,505,k)
 })
 r(600,613,1096,171,cream)
 p('intestine',463,612,136)
 t('Small intestine',724,612,32,true,gold)
})
plate('Neuroscience','From light to visual perception','Photoreceptors convert light to neural signals. Retinal circuits relay information to the brain through the optic nerve.',anat('14-2-central-processing'),plum,({p,t,a,l,r,line})=>{
 ;[['eye','Eye','Optics focus light\non the retina.'],['retina-cell','Retina','Photoreceptors respond\nto light.'],['brain-1','Brain','Cortical circuits process\nvisual information.']].forEach(([key,title,note],i)=>{
  let x=228+372*i
  t(title,x,190,28,true,plum)
  p(key,x,397,i===1?310:258)
  t(note,x,636,23,false,grey,302)
 })
 a(384,393,477,393,plum);a(732,393,824,393,plum)
 t('Optic nerve',783,341,19,true,plum,135)
})
plate('Neuroscience','Signals along a sensory neuron','An action potential travels along an axon. The trace illustrates the sequence of voltage changes without a time scale.',bio('35-2-how-neurons-communicate'),cool,({p,l,r,t,line,a,path})=>{
 p('sensory_neuron',299,335,452)
 a(104,465,493,465,cool)
 t('Direction of propagation',299,507,24,true,cool)
 t('Sensory neuron',299,205,27,true)
 r(858,415,572,516,sky)
 t('Action potential',858,209,27,true,cool)
 path('M649 279 V570 H1092',grey,2)
 line(649,482,1089,482,'#A6BBCC',2)
 path('M649 482 H720 C752 482 755 470 773 426 C799 357 801 288 818 281 C847 269 834 461 892 516 C929 553 959 482 1000 482 H1086',cool,5)
 t('Depolarization',717,338,19,true,cool,144)
 t('Repolarization',975,356,19,true,cool)
 t('Resting level',1012,455,18,false,grey)
 t('Time',858,612,22,true,grey)
 t('Membrane voltage',612,425,20,true,grey).set({angle:-90})
})

// Development and immunity
plate('Immunology','Innate and adaptive immune cells','Dendritic cells can present antigen to T cells, linking the innate and adaptive responses.',bio('42-chapter-summary'),teal,({p,r,t,l,tag})=>{
 ;[['Innate responses',aqua,teal,[['neutrophil-granulocyte','Neutrophil','Rapid phagocytosis'],['macrophage','Macrophage','Engulfment and signaling'],['nk-cell','Natural killer cell','Killing of abnormal cells']]],['Adaptive responses',lilac,plum,[['b-lymphocyte','B lymphocyte','Precursor of plasma cells'],['t-lymphocyte','Helper T cell','Coordination of responses'],['t-lymphocyte','Cytotoxic T cell','Targeted cell killing']]]].forEach(([title,bg,k,rows],i)=>{
  const x=319+562*i
  r(x,421,524,549,bg)
  t(title,x,196,27,true,k)
  rows.forEach(([key,type,note],j)=>{
   const y=302+j*147
   p(key,x-166,y,103)
   l(type,x-69,y-20,25,true)
   l(note,x-69,y+22,21,false,grey,297)
  })
 })
})
plate('Immunology','Antibody responses and T cell activity','Selected effector functions of adaptive immunity. The figure omits activation steps and memory cells.',bio('42-2-adaptive-immune-response'),plum,({p,t,l,r,a,tag,line})=>{
 ;[['Antibody response','b-lymphocyte','B lymphocyte','Plasma cells','Secrete antibodies that\nbind specific antigens.',teal,aqua],['Cellular response','t-lymphocyte','T lymphocyte','Cytotoxic T cells','Recognize and kill target\ncells bearing specific antigens.',plum,lilac]].forEach(([heading,cell,role,effector,effect,k,bg],i)=>{
  const y=279+i*284
  r(600,y,1100,248,bg)
  l(heading,79,y-81,25,true,k)
  p(cell,154,y+25,110)
  l(role,237,y+25,23,true,navy)
  a(413,y+25,471,y+25,k)
  t(effector,602,y+25,23,true,k)
  line(737,y-32,737,y+80,k,2)
  l(effect,771,y+25,21,false,navy,i===0?268:342)
  if(!i){p('antibody-3',1079,y+6,60);p('antibody-3',1038,y+66,44)}
 })
})
plate('Developmental biology','Early mammalian development','Successive cleavage divisions partition the zygote. Compaction and cavity formation precede the blastocyst stage.',anat('28-2-embryonic-development'),plum,({p,t,r,a,line})=>{
 const ids=['1cell_pn4_zygote','2c_embryo','4c_embryo_style1','8c_embryo','morula_embryo','early_blastocyst_embryo']
 const stages=['Zygote','Two cells','Four cells','Eight cells','Morula','Blastocyst']
 r(421,413,737,389,lilac)
 r(978,413,349,389,sky)
 t('Cleavage',420,179,26,true,plum)
 t('Later stages',980,179,26,true,cool)
 ids.forEach((id,i)=>{
  let x=144+182*i
  p(id,x,374,141);t(stages[i],x,522,22,true,navy,168)
  if(i<5)a(x+77,374,x+105,374,grey,3)
 })
 t('Schematics show selected stages at comparable display size.',600,664,23,false,grey)
})
plate('Plant science','Moss development','In Physcomitrium patens, buds grow from protonemal filaments and give rise to leafy shoots.','https://pmc.ncbi.nlm.nih.gov/articles/PMC9750851/',green,({t,r,p,a,tag})=>{
 r(600,401,1100,457,sage,24)
 ;[['Moss_Protonema','Protonema','Branching filaments'],['Moss_Protonema_Buds','Bud formation','A new growth axis'],['Moss_Gametophore','Gametophore','A leafy shoot']].forEach(([key,title,note],i)=>{
  let x=223+377*i
  t(title,x,225,28,true,green)
  p(key,x,417,i===2?257:274)
  t(note,x,576,23,false,navy)
  if(i<2)a(x+151,417,x+223,417,green)
 })
})
plate('Plant science','Root system architecture','A primary root dominates the taproot system. Numerous roots of similar diameter form the fibrous system.',bio('30-3-roots'),green,({t,l,p,r,line})=>{
 ;[['Arabidopsis_plant','Taproot system','Arabidopsis','Main root with\nlateral branches',sage,green],['Rice_Diagram','Fibrous system','Rice','A network of\nslender roots',cream,gold]].forEach(([key,title,plant,note,bg,k],i)=>{
  let x=316+568*i
  r(x,422,530,544,bg)
  t(title,x,207,29,true,k)
  p(key,x-104,450,344)
  l(plant,x+43,377,25,true,k)
  l(note,x+43,463,21,false,navy)
 })
})
plate('Plant physiology','Water and sugar transport in plants','This example shows a mature leaf as a sugar source and growing roots as a sink. Other organs can also act as sinks.',bio('30-5-transport-of-water-and-solutes-in-plants'),green,({p,t,r,a,tag,line})=>{
 p('Arabidopsis_plant',600,416,436)
 ;[['Xylem','Water and minerals','Roots','Leaves',cool,sky],['Phloem','Sugars','Source leaf','Sink roots',green,sage]].forEach(([title,cargo,from,to,k,bg],i)=>{
  const x=203+794*i
  r(x,420,301,485,bg,30)
  t(title,x,230,30,true,k)
  t(cargo,x,283,22,false,navy)
  t(i?from:to,x,366,23,true,k)
  t(i?to:from,x,606,23,true,k)
  a(x,i?405:567,x,i?567:405,k,5)
 })
})
plate('Plant biochemistry','Photosynthetic carbon fixation','Rubisco incorporates carbon dioxide into an organic molecule. The Calvin cycle uses ATP and NADPH to make triose phosphates.',bio('8-3-using-light-energy-to-make-organic-molecules'),green,({t,r,p,l,line,a})=>{
 r(273,408,441,473,sage,20)
 p('ArabidopsisTopView',273,344,289)
 t('Photosynthetic tissue',273,568,25,true,green)
 p('Rubisco',851,391,151)
 t('Rubisco',851,500,24,true,gold)
 t('CO₂',679,226,27,true,cool)
 t('RuBP',1026,226,27,true,green)
 a(689,258,764,333,cool)
 a(1016,258,941,333,green)
 a(851,532,851,575,teal)
 t('Two molecules of 3-PGA',851,620,25,true,teal)
 t('RuBP = ribulose 1,5-bisphosphate       3-PGA = 3-phosphoglycerate',600,686,20,false,grey)
})
plate('Ecology','Levels of ecological organization','A population contains members of one species. An ecosystem includes the living community and the physical environment.',bio('44-1-the-scope-of-ecology'),green,({r,p,l,t,line})=>{
 r(600,420,1098,516,sky,20)
 r(483,446,812,398,sage,18)
 r(378,465,543,281,'#FFFFFF',16)
 r(234,480,198,174,cream,14)
 l('Ecosystem',81,201,26,true,cool)
 l('Community',106,286,25,true,green)
 l('Population',137,358,24,true,teal)
 p('rabbit-brown',234,464,102)
 t('Individual',234,537,21,true,gold)
 p('rabbit-brown',433,408,119);p('rabbit-brown',547,520,119);p('rabbit-brown',390,542,102)
 p('Arabidopsis_plant',760,424,203);p('snail',764,570,129)
 t('Soil',1016,317,24,true,cool);t('Water',1016,420,24,true,cool);t('Light',1016,523,24,true,cool)
})
plate('Ecology','Energy flow through a grazing food chain','Arrows represent energy transfer. Respiration and other losses reduce the energy available to each higher trophic level.',bio('46-2-energy-flow-through-ecosystems'),green,({t,l,p,r,a,line})=>{
 ;[['cabbage','Producer','Leafy plant',green,sage],['snail','Primary consumer','Herbivorous snail',teal,aqua],['rat-adult','Secondary consumer','Snail-eating rat',cool,sky]].forEach(([key,role,name,k,bg],i)=>{
  const x=228+i*372
  r(x,395,307,377,bg,22)
  t(role,x,260,24,true,k,284)
  p(key,x,397,162)
  t(name,x,532,22,true,navy,273)
  if(i<2)a(x+164,397,x+205,397,grey,4)
  a(x,601,x,644,k,3)
  t('Heat',x,678,22,true,k)
 })
})

// Laboratory instruments and analytical measurement
plate('Microscopy','Imaging with light and electrons','The three instruments use different physical signals. Specimen preparation and contrast vary with the imaging method.','https://openstax.org/books/microbiology/pages/2-3-instruments-of-microscopy',cool,({t,p,r,line})=>{
 ;[['microscope','Light microscopy','Visible light','Cells and tissues'],['scanning-electron-microscope-sem','Scanning electron\nmicroscopy','Surface signals','Surface topography'],['transmission-electron-microscope-tem','Transmission electron\nmicroscopy','Transmitted electrons','Internal ultrastructure']].forEach(([key,head,signal,role],i)=>{
  const x=227+i*373
  t(head,x,208,25,true,navy,329);p(key,x,392,233)
  r(x,601,345,133,i===1?aqua:sky)
  t(signal,x,579,23,true,i===1?teal:cool,316)
  t(role,x,625,22,false,grey,308)
  if(i<2)line(x+186,163,x+186,492)
 })
})
plate('Analytical chemistry','Paper chromatography','The retention factor compares the distance traveled by a component with the distance traveled by the solvent front.','https://chem.libretexts.org/Courses/Westfield_State_University/GenChem2_Lab_Manual_%28Spring_2023%29/01%3A_Labs/1.15%3A_Paper_chromatography',teal,({p,t,r,l,a,line,dot,path})=>{
 p('paper-chromatography',207,357,279);p('paper-chromatography-run',600,357,279)
 a(370,357,433,357,teal)
 t('Original spots',207,550,24,true,navy)
 t('Separated components',600,550,24,true,navy,330)
 r(977,407,330,470,aqua)
 r(907,409,101,363,'#FFFFFF',3)
 line(858,268,956,268,cool,3);line(858,543,956,543,grey,3)
 dot(907,382,10,red);dot(907,503,10,plum)
 ;[[268,'Solvent front',cool],[382,'Spot A',red],[503,'Spot B',plum],[543,'Origin',grey]].forEach(([y,s,k])=>l(s,984,y,20,true,k))
 t('Rf  =  distance from origin to spot  /  distance from origin to solvent front',600,676,23,true,teal)
})
plate('Analytical chemistry','Absorbance and concentration','The line represents the ideal Beer–Lambert relationship at a fixed wavelength and path length.','https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_%28Physical_and_Theoretical_Chemistry%29/Kinetics/02%3A_Reaction_Rates/2.01%3A_Experimental_Determination_of_Kinetics/2.1.05%3A_Spectrophotometry',plum,({p,l,t,r,line,a,path})=>{
 r(313,420,522,525,lilac)
 p('spectrophotometer',313,298,298)
 t('Spectrophotometer',313,424,26,true,plum)
 ;['cuvette-pink','cuvette-pinkdarker','cuvette-pinkdark'].forEach((n,i)=>p(n,204+109*i,538,111))
 a(175,618,449,618,plum,3)
 t('Increasing concentration',313,652,20,true,plum)
 path('M701 206 V585 H1121',navy,3)
 line(701,585,1088,237,plum,5)
 t('Absorbance',650,398,23,true,navy).set({angle:-90})
 t('Concentration',911,630,23,true)
 t('A = ε ℓ c',817,265,34,true,plum)
})
})()

