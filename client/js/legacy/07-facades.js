'use strict';
// Facades are built from physical bays. Tile joints, blinds and glass
// reflections are generated once on the local machine.
function tiledWall(color,sx,sy,tint){
 const m=mat(color)
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 campusPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 #ifdef USE_INSTANCING
 campusPosition=(instanceMatrix*vec4(transformed,1.)).xyz;
 #else
 campusPosition=transformed;
 #endif`)
 shader.fragmentShader='varying vec3 campusPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 f=vec2((campusPosition.x+campusPosition.z)/${sx.toFixed(4)},campusPosition.y/${sy.toFixed(4)});
 vec2 band=abs(fract(f)-.5);vec2 ff=fwidth(f);
 float joint=smoothstep(.454,.497,max(band.x,band.y))*(1.-smoothstep(.06,.35,max(ff.x,ff.y)));
 float baseShade=1.-.205*exp(-max(.0,campusPosition.y)*1.87);
 diffuseColor.rgb*=baseShade;
 diffuseColor.rgb*=1.-joint*${tint.toFixed(3)};
 `)
 }
 m.customProgramCacheKey=()=>[sx,sy,tint].join('-');return m
}
const ceramic=tiledWall(0xe9e8e3,.235,.126,.26),porcelain=tiledWall(0xf0ede3,.32,.19,.19),metalPanel=tiledWall(0x9aa4ae,1.14,.94,.245)
const trimWhite=0xf1f0ed,trimBlue=0xb2cbd2,trimGrey=0x838e91,sealGrey=0x6d777c,steelBlue=0x3c5360,glassBlue=0x27779a
function facadeWindow(i,bars=false){
 let image=canvas(384,288,(g,w,h)=>{
 let grad=g.createLinearGradient(0,0,44,h)
 grad.addColorStop(0,['#354a5c','#42505c','#324d58','#314553','#244867','#294b64'][i]);grad.addColorStop(.6,['#69818e','#465b66','#819898','#364954','#397697','#477b90'][i]);grad.addColorStop(1,['#99b7c4','#839ca7','#627b82','#52626c','#275574','#335561'][i])
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 for(let j=0;j<3;j++){
 let x=j*128
 if(i<4&&((j+i)%4===1||i===3&&j===2)){
 g.fillStyle=i===1?'#a6aba8':'#b5c4c0';g.fillRect(x+6,3,121,h*.89)
 for(let k=0;k<12;k++){g.fillStyle='rgba(45,58,56,.12)';g.fillRect(x+k*10+3,5,3,h*.86)}
 }
 g.fillStyle='rgba(15,24,28,.22)';g.fillRect(x,0,128,54+i*6)
 g.fillStyle='rgba(13,35,42,.20)';g.fillRect(x,233,128,55)
 if(i<4)for(let k=0;k<4;k++){g.fillStyle='rgba(32,52,52,.28)';g.fillRect(x+16+k*18,h-53-R(0,19),15,51)}}
 g.fillStyle='rgba(234,251,255,.09)';g.beginPath();g.moveTo(305,0);g.lineTo(368,0);g.lineTo(160,288);g.lineTo(87,288);g.fill()
 let frame=i===0?'#d2d9d6':i>3?'#324d5f':'#535454'
 g.lineWidth=10;g.strokeStyle=frame;g.strokeRect(3,3,w-6,h-6)
 g.fillStyle=frame;g.fillRect(127,0,6,h);g.fillRect(252,0,6,h);g.fillRect(0,66,w,7)
 g.fillStyle='#e4ebdf73';for(let x of [7,129,255,375])g.fillRect(x,4,2,h-6)
 g.fillRect(1,70,w,2)
 if(bars){g.fillStyle='#bbc4c4';for(let x=12;x<384;x+=17)g.fillRect(x,0,3,h);for(let y of [101,232])g.fillRect(0,y,w,4)}
 })
 let m=mat(0xffffff,{map:tex(image)});dayWindows.push(m);return m
}
const windows=Array.from({length:6},(_,i)=>facadeWindow(i)),grilled=facadeWindow(0,true)
const fanMaterial=mat(0xffffff,{map:tex(canvas(194,141,(g,w,h)=>{
 g.fillStyle='#d9dedb';g.fillRect(0,0,w,h)
 g.beginPath();g.arc(76,70,59,0,TAU);g.fillStyle='#5b686b';g.fill()
 g.fillStyle='#394245';g.save();g.translate(76,70)
 for(let j=0;j<4;j++){g.rotate(PI/2);g.beginPath();g.ellipse(2,28,15,31,-.22,0,TAU);g.fill()}
 g.restore();g.lineWidth=2.1;g.strokeStyle='#b6bcb9'
 for(let k=8;k<=60;k+=6.6){g.beginPath();g.arc(76,70,k,0,TAU);g.stroke()}
 g.fillStyle='#9ba6a4';g.fillRect(149,5,2,130);g.fillStyle='#458ba0';g.fillRect(158,21,29,9)
}))})
function aircon(x,y,z,side=1){
 box(x,y,z,.93,.664,.498,0xd8d9d2)
 face(x,y,z+side*.257,.908,.651,fanMaterial,side===1?0:PI)
 box(x,y-.371,z,.99,.064,.58,0x858986,0,0,0,false)
}
function roofCap(w,d,h,c=0xd5d6d1,stair=true){
 box(0,h+.159,0,w+.673,.322,d+.648,c)
 box(0,h+.375,0,w-.2,.146,d-.23,0x898e8c)
 for(let s of [-1,1]){
 box(0,h+.61,s*(d/2-.002),w+.25,.581,.25,c)
 box(s*w/2,h+.61,0,.26,.581,d,c)
 if(stair){let x=s*w*.284
 box(x,h+1.58,0,5.67,2.45,5.15,c)
 box(x,h+2.91,0,6.32,.29,5.56,0xdddcd2)
 face(x,h+1.61,2.59,2.8,1.12,windows[0])}}
}
function adminBlock(o){
 let W=o.w,H=22.8,D=19.55
 adminGallery(W,H,D)
 box(0,H/2,0,W,H,D,ceramic)
 box(0,12.8,9.78,47.51,19.52,1.41,metalPanel)
 solid(0,0,56.1,20.53,23.8)
 for(let s of [-1,1]){
 let x=25.67*s
 cyl(x,10.76,9.57,4.22,21.53,metalPanel,'round')
 for(let i=1;i<22;i++)cyl(x,i*.96,9.57,4.24,.034,0x75818d,'round')
 for(let k=0;k<7;k++){let a=k*PI/6;cyl(x+2.107*Math.cos(a),10.67,9.57+2.107*Math.sin(a),.041,20.94,0x76838f,'pole')}
 for(let i=0;i<3;i++)cyl(x,18.79+i*.24,9.57,4.457,.14,0xe2e5e3,'round')
 for(let j=0;j<6;j++){
 let y=1.885+j*3.78
 for(let i=0;i<3;i++){
 let a=s*(9.06+i*4.22)
 face(a,y+.145,10.508,3.91,2.1,windows[0])
 box(a,y-.945,10.528,3.97,.086,.239,0xd2d7d6)}
 for(let k of [-5.16,.96,6.2])face(28.025*s,y+.25,k,2.42,2.02,windows[0],s*PI/2)
 box(x*.849,y,10.55,3.22,3.54,.21,0x50626b)
 box(x*.849,y-1.17,10.91,3.36,1.15,1.1,0xcbd0d1)
 box(s*28.04,y-1.62,0,.13,.25,19.59,0xc3c3be)}
 label(s<0?'团结勤奋求实创新':'勤学善思质疑合作',19.36*s,11.27,10.927,1.08,13.37,'#ffdc89',null,0,'KaiTi',true)
 for(let i=0;i<6;i++)cyl(s*(9.25+3.21*i),1.75,10.47,.33,3.52,trimWhite)
 }
 for(let i=0;i<6;i++)for(let j=0;j<13;j++)face(-24.9+j*4.15,1.89+i*3.77,-9.792,3.46,2.13,windows[j%3],PI)
 for(let k=0;k<4;k++)for(let j=-1;j<=1;j++)face(j*4.32,5.46+3.16*k,10.53,4.36,3.21,windows[0])
 for(let x of [-6.84,-2.25,2.25,6.84])box(x,9.74,10.99,.43,12.19,.96,0xdfdfda)
 box(0,15.93,10.94,14.51,2.28,1.03,metalPanel)
 label('聚  贤  楼',0,15.91,11.488,10.48,1.64,'#ffdf90')
 box(0,9.43,11.532,6.04,3.34,.3,0x283239)
 label('河南省商城高中',0,9.43,11.71,5.53,.89,'#ecb969')
 for(let j=0;j<10;j++)face((j-4.5)*4.06,21.45,10.54,3.8,1.69,windows[0])
 box(0,19.09,10.87,37.78,1.87,.18,0xb0372a)
 label('团结　勤奋　求实　创新　　　勤学　善思　质疑　合作',0,19.09,10.989,36.84,1.44,'#ffefca',null,0,'Microsoft YaHei')
 box(0,H+.27,.3,59.87,1.02,23.9,metalPanel)
 box(0,H+.82,.3,60.03,.176,24.03,0xcfd5d7)
 box(0,H+.971,.3,58.7,.14,22.54,0x929da1)
 for(let i=0;i<17;i++){
 let x=-23.8+i*2.965
 cyl(x,25,9.29,.045,2.47,0xe5ebec)
 box(x+.537,25.57,9.29,1.11,.734,.035,i%4===1?0xf94a3b:0xe42c1d,0,.19*Math.sin(i),Math.sin(i)*.098)}
 box(0,1.69,12.36,15.48,3.38,4.16,0xb4afa4)
 box(0,3.417,12.36,15.51,.08,4.16,0xe6d7bd)
 for(let i=0;i<19;i++){
 let z=21.69-i*.396
 box(0,.09+i*.09,z,14.7,.18+i*.18,.408,0x978e86)
 box(0,.178+i*.18,z,14.83,.043,.421,0xdeddd8)}
 for(let x of [-7.32,-2.57,2.57,7.32]){
 solid(x,18.1,.16,7.89,1.1,false)
 bar([x,.99,21.97],[x,4.397,14.421],.14,slate)
 for(let i=0;i<10;i++)cyl(x,.56+.36*i,21.66-.79*i,.072,1.02,slate)}
 for(let s of [-1,1]){
 solid(s*7.52,12.31,.42,4.09,3.98)
 box(s*7.52,3.91,12.44,.118,.98,3.92,slate)
 for(let j=0;j<8;j++){
 box(s*6.68,.41+j*.43,21.63-j*.94,.68,.46,.68,0x774330)
 shape('bud',s*6.68,.72+j*.43,21.63-j*.94,.88,.64,.88,choose([0xae3742,0xbf4653,0xd1555c]))}}
 box(0,6.99,11.62,13.71,.36,3.07,0x6d8084)
 for(let x of [-4.94,-2.47,0,2.47,4.94]){box(x,5.13,10.73,2.4,3.2,.19,0x405368);face(x,5.17,10.842,2.13,2.94,windows[1]);box(x+.7,5.04,10.938,.063,.73,.103,0xe5d5b5)}
}


// Individual features visible inside and outside the open galleries.
const galleryPosters=[]
function coupletMaterial(i){
 if(galleryPosters[i])return galleryPosters[i]
 let image=canvas(150,622,(g,w,h)=>{
  g.fillStyle='#8f4b37';g.fillRect(0,0,w,h);g.fillStyle='#f2e7ce';g.fillRect(6,6,w-12,h-12)
  g.strokeStyle='#b69062';g.lineWidth=1.8;g.strokeRect(12,12,w-24,h-24)
  let lines=[['书山有路勤为径','学海无涯苦作舟'],['非淡泊无以明志','非宁静无以致远'],['宝剑锋从磨砺出','梅花香自苦寒来'],['少年易老学难成','一寸光阴不可轻']][i%4]
  g.fillStyle='#433126';g.textAlign='center';g.font='bold 49px KaiTi'
  for(let l=0;l<2;l++)for(let j=0;j<7;j++)g.fillText(lines[l][j],101-l*52,90+j*65)
  g.fillStyle='#a3402e';g.fillRect(28,545,33,33);g.strokeStyle='#f3cb99';g.lineWidth=2;g.strokeRect(32,549,25,25)
 })
 return galleryPosters[i]=mat(0xffffff,{map:tex(image)})
}
const corridorStone=mat(0xffffff,{map:repeatMap(grain('#b6a99c',8,21,1),19,1)})
const moistEdge=mat(0xffffff,{map:tex(canvas(32,256,(g,w,h)=>{
 let a=g.createLinearGradient(0,0,0,h)
 a.addColorStop(0,'#13191e68');a.addColorStop(.24,'#1b21321b');a.addColorStop(.69,'#302d2501');a.addColorStop(1,'#2d23150c')
 g.fillStyle=a;g.fillRect(0,0,w,h)
})),depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1})
const gutter=mat(0xffffff,{map:repeatMap(canvas(192,96,(g,w,h)=>{
 g.fillStyle='#9e9789';g.fillRect(0,0,w,h)
 for(let j=0;j<6;j++){
  g.fillStyle='#b1a89c';g.fillRect(32*j,2,30,92)
  g.fillStyle='#514f4c';g.fillRect(32*j+12,14,5,54)
  g.fillStyle='#393b3b';g.fillRect(32*j+13,14,3,45)}
}),42,1)})
function classroomDisplay(kind){
 let c=canvas(1024,419,(g,w,h)=>{
  g.fillStyle=kind?'#416057':'#b5dadf';g.fillRect(0,0,w,h)
  g.fillStyle=kind?'#e0e5d9':'#ab3430';g.textAlign='center';g.font='bold 43px "Microsoft YaHei"'
  g.fillText(kind?'黑 板 报　　青 春 正 当 时':'商城高中 “五星” 文明班级评比栏',w/2,58)
  if(kind){
   g.textAlign='left';g.fillStyle='#f2eacb';g.font='36px KaiTi';let list=['少年易老学难成，一寸光阴不可轻。','未觉池塘春草梦，阶前梧叶已秋声。']
   for(let i=0;i<2;i++)g.fillText(list[i],47,160+i*77)
   g.strokeStyle='#e7dcb08c';g.lineWidth=4;g.strokeRect(14,14,w-28,h-28)
   g.fillStyle='#dfd1ac';g.fillRect(723,114,221,235);g.fillStyle='#817058';for(let j=0;j<9;j++)g.fillRect(737,146+j*19,169,4)
   g.fillStyle='#d8e5d7';g.font='bold 27px KaiTi';g.fillText('勤 学　　　善 思　　　质 疑　　　合 作',65,343)
  }else{
   g.fillStyle='#eff5eacc';g.fillRect(15,81,994,320)
   g.fillStyle='#5f8a96';for(let j=0;j<=10;j++)g.fillRect(15,80+j*32,995,2)
   for(let i=0;i<=12;i++)g.fillRect(15+i*82.7,81,2,320)
   g.fillStyle='#2e4754';g.font='bold 19px "Microsoft YaHei"'
   for(let i=0;i<12;i++)g.fillText(['班级','出勤','早读','卫生','纪律','课间','两操','自习','宿舍','仪表','总分','评比'][i],56+i*82.7,106)
   for(let r=1;r<10;r++)for(let i=0;i<12;i++)g.fillText(i===0?r+' 班':i<10?((i*r)%7?'✓':' '):i===10?(91+(i+r*3)%9):r%3===0?'☆':'',56+i*82.7,106+r*32)
  }
 })
 return mat(0xffffff,{map:tex(c)})
}
const scoreBoard=classroomDisplay(0),chalkBoard=classroomDisplay(1)
function leanBoard(x,z,m){
 let angle=-.145
 box(x,1.047,z,3.178,1.314,.091,0x889394,angle)
 shape('plane',x,1.054,z+.053,3.12,1.253,1,m,angle,0,0,false)
 for(let s of [-1,1]){
  bar([x+s*1.23,.293,z-.29],[x+s*1.23,1.299,z-.108],.061,0x797c74,'box')
  bar([x+s*1.23,.293,z+.292],[x+s*1.23,1.299,z-.081],.061,0x887864,'box')
 }
 solid(x,z,3.21,.37,1.727,false)
}
const galleryFloors=[]
function galleryDetails(o,side,scheme,width,columns,step){
 let f=side*o.d*.5,w=o.w,h=3.65*o.n,b=side*(width-.137),rot=side>0?0:PI
 galleryFloors.push({x:o.x,z:o.z+f,side,width,w})
 // Terrazzo, three shallow steps and a slotted drain at the courtyard edge.
 box(0,.127,f+side*width*.49,w,.243,width+.22,0xbbb0a2)
 flat(0,.251,f+side*width*.545,w-.075,width+.084,corridorStone)
 flat(0,.029,f+side*(width+1.419),w+.21,.417,gutter)
 for(let j=1;j<o.n;j++){
  face(0,j*3.65-.719,f+.29*side,w-.343,1.227,moistEdge,rot)
  box(0,3.65*j-.133,f+width*.899*side,w+.061,.164,.352,0xdddcd5)}
 for(let i=1;i<columns;i++){
  let x=(i-columns*.5)*step
  box(x,3.279,f+.54*b,.386,.377,width-.11,0xe1e1dd)
  if(i%2===0||scheme==='deep'){
   box(x,1.952,f+b-side*.244,.364,1.443,.069,0x795548)
   face(x,1.952,f+b-side*.286,.35,1.42,coupletMaterial(i%4),rot+PI)}
  if(i%2===0)box(x,1.927,f+b+side*.222,.361,1.385,.042,0xf2e6ce)
  if(i%2===0)face(x,1.927,f+b+side*.25,.35,1.364,coupletMaterial((i+1)%4),rot)
  if(i%3===1){
   let u=x+step*.486
   box(u,3.466,f+b*.581,1.591,.096,.191,0x748083)
   box(u,3.411,f+b*.581,1.489,.047,.143,lampMat)}
 }
 if(o.type==='glass'&&side<0){
  let span=w/columns
  for(let i=0;i<columns;i++){
   let x=(i-(columns-1)*.5)*span
   if(Math.abs(x+9.07)<3.89)continue
   let g=[],idx=[],a=span*.48
   for(let k=0;k<=18;k++){
    let u=(k-9)/9,low=h-1.77+1.249*Math.sqrt(Math.max(0,1-u*u))
    g.push(x+u*a,h+.09,f+b-.218,x+u*a,low,f+b-.218)
    let n=k*2;if(k)idx.push(n-2,n-1,n,n-1,n+1,n)}
   let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(g,3));geom.setIndex(idx);geom.computeVertexNormals()
   shape(geom,0,0,0,1,1,1,archPaint)
  }
  for(let j=1;j<o.n;j++){
   let y=j*3.65
   for(let s of [-1,1])box(-9.07+s*2.22,y+1.788,f+b-.194,.451,3.53,.718,ceramic)
   box(-9.07,y+.701,f+b-.481,4.84,1.26,.298,0xe8e8e6)}
  box(-9.07,h-.579,f+b-.69,4.914,3.897,.48,ceramic)
  box(-9.07,h-.51,f+b-.971,3.379,3.225,.141,0xb52e29)
  label('学',-9.07,h-.51,f+b-1.055,2.387,2.51,'#fff0cc',null,PI)
 }
 if(o.type==='gallery'){
  for(let x of [14.76,20.27,32.51,-31.6,-18.76]){
   let m=x===14.76||x===32.51||x< -30?scoreBoard:chalkBoard
   leanBoard(x,f+.591,m)}
  for(let x of [-32.46,30.68]){
   let u=x+(x<0?2.48:4.24)
   box(u,1.696,f+.174,2.112,2.86,.181,0xa0a3a2)
   for(let i=0;i<24;i++)box(u,.371+.112*i,f+.274,2.061,.044,.041,0xc8cbc5,0,0,0,false)
  }
  for(let s of [-1,1]){
   let xx=s*(w*.5-3.144)
   box(xx,h*.5,f+1.1,5.99,h,2.47,porcelain)
   for(let j=0;j<o.n;j++)for(let k of [-1,1])face(xx+k*1.219,2.009+j*3.65,f+2.35,1.554,1.993,windows[3])
   solid(xx,f+1.24,5.99,2.48,h)}
 }
}
const archPaint=mat(0xe9e9e5,{side:T.DoubleSide})
function adminGallery(w,h,d){
 let z=-d/2
 box(0,h-.279,z-1.39,w+.39,.466,3.26,0xdfe2de)
 for(let s of [-1,1]){
  let u=s*(w/2-4.9)
  box(u,h*.475,z-1.116,9.32,h*.95,2.64,ceramic)
  for(let j=0;j<6;j++){
   let y=1.88+j*3.78
   face(u-s*3.44,y,z-2.459,1.69,3.41,windows[0],PI)
   box(u,y-1.601,z-2.488,9.54,.16,.292,0xcbd2d0)}
  solid(u,z-1.18,9.44,2.94,h)}
 for(let i=1;i<6;i++){
  let y=3.78*i
  box(0,y,z-1.078,w-14,.264,2.79,0xe7e8e1)
  box(0,y+.631,z-2.248,w-15.6,1.23,.268,0xebebe7)
  box(0,y+1.271,z-2.248,w-15.6,.093,.297,0xb5bebf)
  face(0,y-.829,z-.185,w-16.41,1.22,moistEdge,PI)}
 for(let i=-3;i<=3;i++){
  box(i*6.12,h*.497,z-2.028,.486,h,.49,0xe4e6e6)
  solid(i*6.12,z-2.028,.466,.47,h)}
 for(let k of [-1,1])box(0,.067,z-2.634+k*.217,w-17,.141,.396,0xb7b2a5)
}
function stripUnderWindows(x,y,z,w,h,side){
 face(x,y,z,w,h,moistEdge,side<0?PI:0)
}

const honourCache=[]
function honourPanel(x,y,z,w,h,rot,kind){
 let m=honourCache[kind]
 if(!m){let map=tex(canvas(1536,544,(g,W,H)=>{
 let grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#a92020');grad.addColorStop(.6,'#ce3429');grad.addColorStop(1,'#ae1721');g.fillStyle=grad;g.fillRect(0,0,W,H)
 g.strokeStyle='#f4bf6e';g.lineWidth=4;g.strokeRect(6,6,W-12,H-12)
 g.fillStyle='#ffe8a0';g.font='bold 50px KaiTi';g.textAlign='center';g.fillText(['商城高中 清华北大学子风采榜',null,'光  荣  榜','致老师　　　　　　　　致学生'][kind],W/2,67)
 if(kind===3){
 for(let i=0;i<2;i++)for(let j=0;j<14;j++){g.fillStyle='#f1c289';g.fillRect(80+i*761,100+j*27,j%4===0?335:591,6)}
 g.font='bold 29px KaiTi';g.fillText('心在一艺　其艺必工　　　　　　　　心在一职　其职必举',W/2,508);return}
 let cols=21,rows=5,dx=(W-58)/cols,dy=430/rows
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 let x=29+i*dx,y=87+j*dy
 g.fillStyle='#f1d59d';g.fillRect(x+6,y+3,dx-12,dy-7)
 g.fillStyle=choose(['#e9e3d7','#bdd2dd','#d6dedc','#d7bfb2']);g.fillRect(x+9,y+6,dx-18,dy-27)
 let n=1
 for(let k=0;k<n;k++){
 let u=x+dx*.5+(k-(n-1)/2)*20.1
 g.fillStyle=choose(['#313c4a','#516879','#6e6674','#802d32','#204966'])
 g.beginPath();g.ellipse(u,y+dy-29,19,14,0,0,TAU);g.fill()
 g.fillStyle='#45363a';g.beginPath();g.arc(u,y+dy-(56),14,0,TAU);g.fill()
 g.fillStyle='#d9a782';g.beginPath();g.arc(u,y+dy-(51),11,0,TAU);g.fill()}
 g.fillStyle='#833734';g.fillRect(x+dx*.28,y+dy-16,dx*.44,4)}
 }));m=honourCache[kind]=mat(0xffffff,{map})}
 face(x,y,z,w,h,m,rot)
}
function classroomDoor(x,z,side,y=0,full=false){
 let dark=full?0x502f27:0x764236
 box(x,y+1.29,z,1.162,2.58,.129,0x4c3f36)
 box(x,y+1.209,z+.075*side,.972,2.359,.07,dark)
 box(x,y+1.84,z+.117*side,.55,.91,.048,0x384e57)
 box(x+.353,y+.961,z+.132*side,.087,.104,.084,0xc2aa74)
 if(full){for(let k of [.47,.94])box(x,y+k,z+.116*side,.716,.317,.039,0x8d5746)}
}
function opening(o,kind='study',wall=ceramic,level=3.65){
 const {w,d,n}=o,H=n*level,roomW=20
 box(0,(H+3.65)/2,0,w,H-3.65,d,wall)
 for(let s of [-1,1]){
 let ww=(w-roomW)/2,cx=s*(roomW+ww)/2
 box(cx,1.825,0,ww,3.65,d,wall)
 solid(cx,0,ww,d+.12,H)}
 room(0,0,roomW,d,kind)
 // Glazed sidelights leave a generous opening to the desks.
 for(let s of [-1,1]){
 let x=s*6.164
 face(x,1.99,d/2+.137,7.46,1.84,windows[0])
 box(2.24*s,1.66,d/2+.17,.143,3.31,.229,steelBlue)
 for(let j=0;j<2;j++)box(2.54*s,1.2+j*.69,d/2+.31,.222,.24,.061,0x9ca8ab)}
}
function corridor(o,side,scheme){
 let {w,d,n}=o,front=side*(d/2),h=n*3.65,sw=scheme==='blue',width=scheme==='deep'?2.48:2.12
 let columns=Math.round(w/5.46);if(columns%2===0)columns++
 let step=(w-.74)/columns
 for(let j=0;j<n;j++){
 let y=3.65*j,z=front+side*(width-.115)
 if(j>0){
 box(0,y+.051,front+side*width*.5,w+.42,.24,width+.44,0xdddcd5)
 box(0,y+.641,z,w+.26,1.054,.204,scheme==='blue'?0xe5eaec:0xf4f1e9)
 box(0,y+1.186,z,w+.347,.104,.314,sw?0x9fc5d7:0xd8dad5)
 box(0,y+1.289,z,w+.29,.054,.117,0x778484)
 if(scheme==='open')box(0,y+.162,z,w+.33,.146,.29,0x9aafb5)
 }else{
 box(0,.063,front+.65*side,w+.34,.117,1.55,0xc6b9a8)
 for(let s of [-1,1]){
 let width2=w/2-2.85
 for(let k=0;k<3;k++)box(s*(2.85+width2*.5),.056+k*.067,front+side*(width+.52-.325*k),width2,.109+k*.134,.358,0xc8c0b4)
 }}
 for(let k=0;k<columns;k++){
 let u=(k-(columns-1)*.5)*step
 if(!j&&Math.abs(u)<10.8&&(side>0||scheme==='deep'))continue
 face(u+(k%2?-.548:.568),y+1.958,front+.071*side,step*.514,1.875,windows[1+(k+j)%3],side>0?0:PI)
 if(k%2===0)classroomDoor(u-1.615,front+side*.059,side,y,scheme==='deep')
 box(u,y+.58,front+side*.022,step-.21,1.122,.059,0xd6cfbf)
 if(!j&&k%4===0)box(u+1.88,2.16,front+side*.087,.31,.48,.083,0x9e332a)
 }}
 for(let k=0;k<=columns;k++){
 let x=(k-columns*.5)*step,z=front+side*(width-.137)
 box(x,h/2,z,.406,h,.411,porcelain);box(x,.714,z,.417,1.415,.428,0xd9d2c5)
 if(k%3===0)box(x+.233,.55*h,z,.083,h*.905,.113,0xb8bdbb)
 solid(x,z,.385,.441,h)}
 box(0,h+.097,front+side*width*.48,w+1.17,.376,width+.83,trimWhite)
 galleryDetails(o,side,scheme,width,columns,step)
 if(sw){
 box(0,3.83,front+side*(width+.446),w*.626,.971,.171,0x257caa)
 label('勤学善思　　质疑合作　　厚积薄发　　行稳致远',0,3.854,front+side*(width+.572),w*.53,.671,'#eaeedc',null,side>0?0:PI,'Microsoft YaHei')}
}
function schoolWindows(o,side,scheme){
 const {w,d,n}=o
 let H=n*3.65,bays=Math.round(w/3.78),step=(w-.84)/bays,f=side*d*.5,rot=side>0?0:PI
 for(let j=0;j<n;j++){
 let y=1.91+j*3.65
 box(0,y-1.541,f+.019*side,w+.18,.184,.19,scheme==='glass'?0xc2cacb:0xd4d8d3)
 for(let k=0;k<bays;k++){
 let u=(k+.5-bays/2)*step
 if((side===1&&j===0&&Math.abs(u)<11.08)||(scheme==='glass'&&u>w/2-15.3))continue
 let ac=k%3===1&&j>0
 face(u,y+.01,f+.065*side,step*(ac?.57:.686),1.89,!j?grilled:windows[choose([0,1,2,3])],rot)
 box(u,y-.998,f+.123*side,step*(ac?.618:.717),.095,.329,trimWhite,0,0,0,false)
 if(ac)aircon(u+step*.363,y-.66,f+.313*side,side)
 if(ac){
   box(u+step*.366,y-.16,f+.197*side,.067,.372,.076,0xd4d6ce,0,0,0,false)
   if(j%2===0&&scheme==='twin')aircon(u+step*.363,y+.155,f+.317*side,side)
 }
 if(j===1&&k%3===1){
 box(u+step*.448,H*.51,f+.111*side,.061,H-.82,.081,0xb7b6a9,0,0,0,false)
 box(u-step*.49,H*.504,f+.099*side,.209,H-.32,.254,0xd1d4cf)}
 }}
}
function verticalGlazing(x,f,h,w,style=0){
 let matGlass=style===1?windows[4]:windows[5]
 box(x,h*.501,f+.364,w,h+.09,.747,0x4c6979)
 for(let j=0;j<6;j++){
 let y=1.843+j*(h/6)
 face(x,y,f+.751,w-.26,h/6-.118,matGlass)
 box(x,y-1.478,f+.783,w,.128,.088,0x748388)
 if(style!==1){for(let k of [-1,1])box(x+w*.28*k,y,f+.802,.075,h/6,.091,0x283944)
 box(x,y+.2,f+.833,w,.102,.113,0x364a51)}
 for(let a of [-1,1])box(x+a*w*.493,y,f+.52,.364,h/6+.058,1.21,trimWhite)}
 box(x,h+.73,f-1.65,w+1.29,1.6,5.77,0xe8e7e1)
 box(x,h+1.65,f-1.43,w+2.98,.32,6.74,0xbcc4c2)
 for(let j of [-1,1])box(x+w*j*.32,h+1.956,f+.17,.084,1.31,.097,trimGrey)
}
function blueCorner(o){
 let x=o.w/2-8.45,f=o.d/2,h=22.1
 box(x,h*.516,f+.481,15.7,h+.717,1.27,ceramic)
 let cladding=mat(0x206482),edge=0x82a4ac
 box(x-1.88,12.36,f+1.178,8.67,18.05,.55,cladding)
 for(let j=0;j<12;j++){
 let y=4.13+j*1.435
 for(let i=0;i<4;i++){
 let u=x-5.13+i*2.143
 box(u,y,f+1.49,2.106,1.411,.114,[0x155979,0x1e6788,0x1c6584,0x2f758f][(i+j*3)%4],0,0,0,false)}
 box(x-1.911,y-.713,f+1.58,8.65,.046,.074,0x7d9aa2)}
 for(let s of [-1,1]){
 box(x-1.9+s*4.88,11.318,f+1.3,.932,22.87,1.54,ceramic)
 box(x-1.9+s*5.32,11.361,f+1.944,.128,22.89,.23,0xe2e3df)}
 box(x-1.87,22.51,f+1.05,10.47,1.438,1.518,ceramic)
 // A curved curtain wall turns the corner and continues down the short side.
 let cx=o.w/2-2.59,cz=f-1.955
 for(let i=0;i<10;i++){
 let a=(i+.5)*PI/20
 let tx=cx+Math.sin(a)*3.17,tz=cz+Math.cos(a)*3.17,base=4.24+2.382*(1-Math.cos(a))
 box(tx,(21.863+base)*.5,tz,.51,21.863-base,.18,i%3?0x1b678a:0x287a98,0,a)
 if(i%2===0)box(tx+.104*Math.sin(a),(21.863+base)*.5,tz+.104*Math.cos(a),.039,21.86-base,.045,edge,0,a)
 for(let j=0;j<7;j++)box(tx+.112*Math.sin(a),7+j*2.151,tz+.112*Math.cos(a),.515,.027,.051,edge,0,a,0,false)}
 box(o.w/2+.368,13.83,cz-1.055,.47,16.18,2.32,0x266e8b)
 for(let j=0;j<=3;j++)box(o.w/2+.612,13.83,cz-.767*j,.077,16.21,.062,edge)
 box(x-1.82,3.42,f+1.93,9.127,.95,1.37,0xb3312a)
 for(let i=-2;i<=2;i++)face(x-1.82+i*1.429,1.491,f+1.169,1.38,2.97,windows[1])
 label('商 城 高 中',x-1.82,3.436,f+2.637,5.26,.68,'#f9dbb2',null,0,'Microsoft YaHei')
 solid(x, f+.83,15.9,1.89,22.63)
}
