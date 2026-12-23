'use strict';
// The paving and road network are drawn in the same metre coordinates as the
// walks, fields and map. The ground mesh has two changes of elevation.
const bankPolygon=[...riverNear,...riverFar.slice().reverse()]
const landBox={x:-512,z:-552,w:1024,d:1024}
function gPath(g,pts,w,c,fill=false){
 g.beginPath();for(let [x,z] of pts)g.lineTo(x,z)
 if(fill){g.fillStyle=c;g.closePath();g.fill()}
 else{g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()}
}
function rectAt(g,x,z,w,d,col,r=0){
 g.save();g.translate(x,z);g.rotate(-r);g.fillStyle=col;g.fillRect(-w/2,-d/2,w,d);g.restore()
}
function drawLand(g,isMap=false){
 let turf=isMap?'#bfdbb2':'#86a163',paving=isMap?'#f4efdb':'#c5bfb2',road=isMap?'#fffdf1':'#757d82',walk=isMap?'#e5dfcf':'#bbb4a3'
 g.fillStyle=isMap?'#cedeb6':'#87965e';g.fillRect(-1000,-1250,2000,2300)
 gPath(g,boundary,0,turf,true)
 gPath(g,ridgeLine,0,isMap?'#75ae86':'#456c42',true)
 if(!isMap){
 for(let i=0;i<5700;i++){
 let x=R(-495,480),z=R(-533,459),sz=R(1.5,9)
 g.globalAlpha=R(.032,.122);g.fillStyle=choose(['#f6efae','#2f652c','#4a713e','#a6c165'])
 g.beginPath();g.ellipse(x,z,sz,sz*.6,R(0,PI),0,TAU);g.fill()}
 g.globalAlpha=1
 }
 for(let col of [0,1]){
 for(let p of [riverNear.slice(0,15),riverFar.slice(0,14)]){
 let line=p.map(([x,z],j)=>[x+(j>9?6:0),z+(p[0]===riverNear[0]?-6:7)])
 gPath(g,line,col?5:8,col?road:walk)}
 }
 // The waterside promenade follows the bend and crosses the shallow inlet.
 for(let p of [[[1367,1082],[1375,946],[1381,864],[1392,846],[1499,855],[1510,776],[1491,691],[1499,645],[1548,624],[1601,638],[1667,650],[1715,612],[1715,553],[1684,460],[1573,319],[1405,183]],
 [[1497,854],[1480,966],[1458,1066],[1435,1134],[1418,1278],[1367,1451]],
 [[547,1750],[502,1609],[439,1498],[368,1457],[327,1356],[305,1237],[255,1133],[203,917],[145,767],[79,553],[46,452],[0,387]],
 [[587,1855],[427,1693],[368,1449],[309,1267],[250,1133],[324,963],[409,855],[424,716],[289,537],[139,433]],
 [[427,1693],[463,1835],[392,1988],[384,2190]]]){
   gPath(g,surveyPath(p),6.5,walk);gPath(g,surveyPath(p),4.9,road)}
 for(let a of plazas)rectAt(g,...a,paving)
 rectAt(g,-237,-33,218,129,isMap?'#e2e6ce':'#a7a89b')
 for(let p of housing)rectAt(g,p.x,p.z,p.w+4,p.d+7,paving,p.rot)
 for(let [w,p] of drives)gPath(g,p,w+3.6,walk)
 for(let [w,p] of drives)gPath(g,p,w,road)
 for(let [w,p] of [[25,[[0,233],[0,168]]],[19,[[0,169],[0,135]]],[12,[[0,135],[0,48]]]])gPath(g,p,w,road)
 g.beginPath();g.arc(0,monumentZ,11.8,0,TAU);g.fillStyle=road;g.fill()
 for(let f of fieldPlans)rectAt(g,f.x,f.z,98,183,isMap?'#efe4cc':'#c7bda5',f.rot)
 for(let c of sportsCourts)rectAt(g,c.x,c.z,c.w+2,c.d+1,paving,c.rot)
 gPath(g,bankPolygon,0,isMap?'#83c6dc':'#418699',true)
 gPath(g,lakeOutline,0,isMap?'#7bb6d0':'#4a878f',true)
 gPath(g,[bridgeA,bridgeB],17,paving);gPath(g,[bridgeA,bridgeB],12,road)
 if(isMap)return
 // Painted parking edges and worn margins on the approach.
 for(let k of [-1,1]){
 for(let i=0;i<19;i++)rectAt(g,k*15.4,171+i*3.1,5.1,.19,'#f9df9b')
 for(let i=0;i<10;i++)rectAt(g,k*(9+i*3.1),251,.14,5.33,'#f2ead5')}
 for(let q of allPlots){
 g.save();g.translate(q.x,q.z);g.rotate(-q.rot)
 for(let k=0;k<6;k++)rectAt(g,0,.06,q.w+.8*k,q.d+.94*k,'rgba(31,35,37,.054)')
 g.restore()}
}
const landMap=tex(canvas(touch?2048:4096,touch?2048:4096,(g,w,h)=>{
 g.scale(w/1024,h/1024);g.translate(-landBox.x,-landBox.z);drawLand(g)
}))
const landMat=mat(0xffffff,{map:landMap})
const grit=repeatMap(grain('#858585',0,32),1,1)
landMat.onBeforeCompile=s=>{
 s.uniforms.gritMap={value:grit};s.fragmentShader='uniform sampler2D gritMap;\n'+s.fragmentShader
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 st=vMapUv*1024.;
 float grain=texture2D(gritMap,st/6.).r;
 float mottled=texture2D(gritMap,st/235.).r+texture2D(gritMap,st/67.).r-.45;
 float grass=clamp((diffuseColor.g-diffuseColor.r)*7.,0.,1.);
 float course=texture2D(gritMap,st/19.).r;
 diffuseColor.rgb*=1.+mottled*(.091+grass*.49)+(course-.23)*.18;
 vec3 ink=diffuseColor.rgb;
 float stone=smoothstep(.32,.44,ink.r)*(1.-smoothstep(.04,.14,abs(ink.r-ink.g)));
 vec2 uv=abs(fract(st/1.65)-.5);
 vec2 sm=fwidth(st/1.65);
 float edge=smoothstep(.483-max(sm.x,sm.y)*.35,.498,max(uv.x,uv.y))*(1.-smoothstep(.017,.20,max(sm.x,sm.y)));
 diffuseColor.rgb*=(.922+grain*.33)*(1.-.215*stone*edge);
 `)
}
function makeLand(){
 // Place a row at every grade break so feet, tyres and markings touch the ramp.
 let xs=[-512,-390,-140,-18,-7.2,-1.9,6,512],zs=[-552,-486,-358,-351,-346,-270,-183,-154,472]
 for(let x=-116;x<=126;x+=3)xs.push(x)
 for(let z=-437;z<=-230;z+=2.7)zs.push(z)
 xs=[...new Set(xs)].sort((a,b)=>a-b);zs=[...new Set(zs)].sort((a,b)=>a-b)
 let pos=[],uv=[],idx=[]
 for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
 let x=xs[i],z=zs[j],n=pos.length/3
 pos.push(x,terrainY(x,z)-.032,z);uv.push((x+512)/1024,1-(z+552)/1024)
 if(i&&j)idx.push(n-xs.length-1,n-1,n,n-xs.length-1,n,n-xs.length)}
 let geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);geom.computeVertexNormals()
 let land=new T.Mesh(geom,landMat);land.receiveShadow=true;scene.add(land)
 flat(0,-.32,-100,3200,3100,0x778f5d)
}
makeLand()
function patch(points,y,color,uvUnit=15){
 let data=points.map(([x,z])=>new T.Vector2(x,-z))
 let g=new T.ShapeGeometry(new T.Shape(data)),p=g.attributes.position,u=g.attributes.uv
 g.rotateX(-PI/2)
 for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/uvUnit,p.getZ(k)/uvUnit)
 let o=new T.Mesh(g,colorMat(color));o.position.y=y;o.receiveShadow=true;scene.add(o);return o
}
const rippleMap=repeatMap(canvas(512,512,(g,w,h)=>{
 let grad=g.createLinearGradient(0,0,0,512)
 grad.addColorStop(0,'#82bbc0');grad.addColorStop(.47,'#77b0b5');grad.addColorStop(1,'#82bbc0')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 for(let k=0;k<1850;k++){let x=R(0,w),z=R(0,h);g.fillStyle=choose(['#3f828b48','#efebcd5a','#fffbd34d','#44818b60']);g.fillRect(x,z,R(1,29),R(.41,1.85))}
}),1,1)
const riverMaterial=mat(0x94cad6,{map:rippleMap,side:T.DoubleSide}),lakeMaterial=mat(0x87c2de,{map:rippleMap,side:T.DoubleSide})
patch(bankPolygon,.015,riverMaterial,31);patch(lakeOutline,14.03,lakeMaterial,48)
function lineStrip(pts,width,color,off=0,y=.026){
 let vs=[],indices=[],vv=[]
 let stream=new T.CatmullRomCurve3(pts.map(([x,z])=>new V(x,0,z)),false,'centripetal'),len=stream.getLength()
 let steps=Math.max(2,Math.ceil(len/.58))
 for(let j=0;j<=steps;j++){
 let n=vs.length/3,loc=stream.getPointAt(j/steps),dir=stream.getTangentAt(j/steps)
 for(let s of [-.5,.5]){
 let px=loc.x-dir.z*(off+s*width),pz=loc.z+dir.x*(off+s*width)
 vs.push(px,terrainY(px,pz)+y,pz);vv.push(s+.5,j/steps*len)}
 if(j)indices.push(n-2,n+1,n,n-2,n-1,n+1)}
 let geoL=new T.BufferGeometry();geoL.setAttribute('position',new T.Float32BufferAttribute(vs,3));geoL.setAttribute('uv',new T.Float32BufferAttribute(vv,2));geoL.setIndex(indices);geoL.computeVertexNormals()
 let m=mat(color,{side:T.DoubleSide}),o=new T.Mesh(geoL,m);o.receiveShadow=true;scene.add(o)
}
function railBetween(a,b,style='stone',base=0){
 let [x,z]=a,[u,v]=b,len=Math.hypot(u-x,v-z),rot=Math.atan2(u-x,v-z)
 placed((x+u)/2,base,(z+v)/2,rot,()=>{
 let pale=style==='stone',col=pale?0xe1ded1:0x435860
 box(0,.11,0,.42,.26,len+.17,pale?0xb7b3a8:0x989993)
 for(let h of [.53,1.01])box(0,h,0,.124,.112,len,col)
 let n=Math.ceil(len/(pale?2.72:2.3))
 for(let i=0;i<=n;i++){
 let z=-len*.5+len*i/n
 box(0,.672,z,pale?.245:.087,1.14,pale?.235:.092,col)
 if(pale){box(0,1.222,z,.301,.1,.317,0xf3ecdc);ball(0,1.36,z,.237,.247,.237,0xc8c2b8)}
 }
 solid(0,0,.38,len,1.32,false)
 })
}
function bridge(){
 let [x,z]=bridgeA,[u,v]=bridgeB,len=Math.hypot(x-u,z-v)+12,rot=Math.atan2(x-u,z-v)
 let origin={x:(x+u)/2,z:(z+v)/2,rot}
 placed(origin.x,0,origin.z,rot,()=>{
 box(0,-.45,0,16.7,1.08,len,0xbdb9a9);flat(0,.105,0,12.9,len,surface(roadTex,12.9,len,6))
 for(let j=-len*.5+4;j<len*.5;j+=6)flat(0,.123,j,.12,3,0xfce1a2)
 for(let s of [-1,1]){
 box(s*7.34,.108,0,2.19,.19,len,0xdfd7cd)
 flat(s*6.01,.118,0,.11,len,0xf0eddf)
 for(let k=-2;k<=2;k++)lamp(7*s,k*22)
 }
 })
 for(let s of [-1,1])railBetween(fromLocal(origin,8.19*s,-len/2),fromLocal(origin,8.19*s,len/2),'stone',.117)
 for(let i=1;i<14;i++){
 let a=riverNear[i-1].slice(),b=riverNear[i].slice()
 if(i===5){b[0]+=12;b[1]+=4.8}
 if(i===6){a[0]-=12;a[1]-=4}
 railBetween(a,b,'stone')}
}
bridge()
flush()

function gate(){
let stone=mat(0xffffff,{map:repeatMap(stoneTex,1.7,1.4),flatShading:true})
const rocks=[[5.55,2,2.2],[6.8,3.84,2.7],[7.64,5.03,2.56],[9.25,4.44,2.53],[10.65,4.83,2.3],[12.3,4.04,2.33],[13.67,4.35,2.21],[14.92,3.31,2.08],[16,1.94,2]]
for(let [x,h,w] of rocks){
let g=new T.CylinderGeometry(.28,.5,1,7,4),p=g.attributes.position
for(let i=0;i<p.count;i++){
let y=p.getY(i),u=p.getX(i),v=p.getZ(i),f=Math.sin(u*21+v*14+y*16)
p.setXYZ(i,u+.056*f+.058*y,y+f*.058,v+.049*f)}
g.computeVertexNormals();shape(g,x,h*.49,145,w*1.34,h,w*1.14,stone,0,R(-.3,.3),R(-.12,.12))
}
box(10.27,2.49,145.79,8.68,1.73,1.36,stone)
for(let k=0;k<26;k++){
let x=R(5.31,15.93),h=R(.63,1.72),size=R(.63,2.1)
shape('bud',x,h*.43,146.34,size,h*1.47,1.22,choose([0xc7b79f,0xe2d1b2,0xd4c4ab,0xdfd0b4]),R(-.4,.4),R(-1,1),R(-.3,.3))
}
label('河南省商城高中',10.22,2.68,146.545,8.35,1.29,'#ad1f17')
label('团结  勤奋  求实  创新',10.49,2.68,143.24,8.35,1.1,'#952819','#e5d7be',PI)
solid(10.67,145.2,12,3.77,4)
for(let i=0;i<48;i++)shape('bush',R(5,16.4),R(.18,.38),R(146.92,147.32),R(.36,.75),R(.3,.73),.6,choose([0x78a539,0x8daa37,0x48773c,0xb94146,0xff7860]))
box(10.66,.07,147.5,12,.17,.21,0xd0bba2)
for(let x of [-16.9,4.15,17.3]){box(x,1.35,145,.86,2.7,.84,0xd3c9b4);box(x,2.65,145,1,.15,1,0x686a69);ball(x,3.04,145,.6,.6,.6,lampMat);solid(x,145,.94,.9)}
box(-21.5,1.93,144,8,3.86,5,0xeddcc3);box(-21.5,4,144,9.2,.47,5.9,0x495861)
box(-21.5,2,144,8.08,1.42,5.08,0x547b89);for(let x=-25;x<-17;x++)box(x,2,146.59,.075,1.5,.09,0xf7f5e3)
label('商城高中  门卫室',-21.5,3.29,146.56,4.8,.67,'#973423')
solid(-21.5,144,8.25,5,4.5)
for(let x of [-29,23]){tree(x,144,1.45);lamp(x,148,true)}
tree(-10.81,148.49,1.55);tree(16.91,148.47,1.22)
for(let s of [-1,1]){
let x=s<0?-11.45:17.56
box(x,.187,148.47,6.23,.375,1.55,0xc5b89c)
hedge(x,148.49,5.99,1.15,.91)
for(let i=0;i<23;i++)shape('bush',x+R(-2.98,2.98),R(.76,1.17),R(148.4,149),.33,.41,.34,choose([0xf67050,0xffb12b,0xfff3a6]))
solid(x,148.47,6.2,1.6,1.2)
}
for(let x of [-17.9,20])lamp(x,141,true)
for(let x of [-5.45,3.44]){
for(let y of [.21,.63])cyl(x,y,145,.16,.42,y>.3?0xe0563f:0x354855)
cyl(x,.48,145,.166,.1,0xffffff)}
}
placed(0,0,outerZ-145,0,gate)
function monument(){
const x=0,z=110,m=mat(0xd6dedf,{flatShading:false})
cyl(x,.13,z,12,.27,0xf6efde,'round');cyl(x,.31,z,11.47,.36,0x53813c,'round')
for(let j=0;j<52;j++){let a=j*TAU/52
shape('bud',Math.cos(a)*5,.55,z+Math.sin(a)*5,1.22,.88,1.23,choose([0x4d872c,0x679f2a,0x749f31]),0,a)
shape('bud',Math.cos(a)*3.86,.82,z+Math.sin(a)*3.86,1.24,1.17,1.18,choose([0x9d3c48,0x8d4247,0x914347]),0,a)}
cyl(x,1.27,z,3.93,1.85,0x983c30,'round');cyl(x,2.24,z,4.18,.17,0xf7e7b4,'round')
label('和',0,1.57,112,1.13,1.16,'#ffda77')
for(let i=-1;i<=1;i++)ball(i*.63,2.61,z+1.25,.55,.55,.55,0xf4d69b)
for(let pts of [[[-1.87,2.4],[-1.19,3.42],[.21,3.85],[2.49,3.36],[2.14,3.82],[1.48,3.91]],[[1.88,3.49],[-.76,3.14],[-1.85,4.18],[-.57,5.63],[1.46,6.57]],[[-1.23,4.88],[-1.85,5.98],[-1.51,7.33],[.79,9.28]]]){
let curve=new T.CatmullRomCurve3(pts.map(([x,y])=>new V(x,y,z)))
let vs=[],idx=[]
for(let i=0;i<=36;i++){
let a=i/36,q=curve.getPoint(a),t=curve.getTangent(a),s=.56*Math.sin(PI*(a*.92+.085))
for(let j=0;j<=7;j++){let b=j*TAU/7;vs.push(q.x+t.y*Math.sin(b)*s,q.y-t.x*Math.sin(b)*s,q.z+Math.cos(b)*s*1.12)
let k=i*8+j;if(i<36&&j<7)idx.push(k,k+8,k+1,k+1,k+8,k+9)}
}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(idx);g.computeVertexNormals()
shape(g,0,0,0,1,1,1,mat(0xe1e2df,{side:T.DoubleSide}))
}
for(let [u,h] of [[-.33,9.5],[.02,10.2],[.6,8.85],[.86,7.79]]){
cyl(u,(h+3.36)*.5,z,.072,h-3.36,m)
for(let s of [-1,0,1])oval(u+.136*s,h,z,.166,.56,.113,m,0,0,-s*.87)}

}
placed(0,0,monumentZ-110,0,monument)
const flagtex=tex(canvas(450,300,(g,w,h)=>{
g.fillStyle='#ed201b';g.fillRect(0,0,w,h);g.fillStyle='#ffdf1d'
for(let [x,y,s] of [[75,75,45],[150,30,15],[180,60,15],[180,105,15],[150,135,15]]){
g.beginPath();for(let i=0;i<10;i++){let a=i*PI/5+(s===45?-PI/2:Math.atan2(75-y,75-x)),r=i%2?s*.382:s;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}
}))
for(let j=0;j<3;j++)box(17.7,.09+j*.16,29,5-j*.45,.18,3.3-j*.4,0xece3d7)
solid(17.7,29,5,3.3,1)
cyl(17.7,7.9,29,.155,15.8,0xaeb9bf);ball(17.7,15.85,29,.33,.33,.33,0xf5bc4f)
const flag=new T.Mesh(new T.PlaneGeometry(3.6,2.4,24,6),mat(0xffffff,{map:flagtex,side:T.DoubleSide}));scene.add(flag);flag.position.set(19.5,14.25,29)
function wave(t){let p=flag.geometry.attributes.position;for(let k=0;k<p.count;k++){
let x=p.getX(k)+1.8;p.setZ(k,Math.sin(x*3.5-t*4+p.getY(k)*1.5)*.066*x+Math.sin(x*1.87-t*3)*.09*x)
}p.needsUpdate=true;flag.geometry.computeVertexNormals()}
flush()


function tallTree(x,z,j){
let h=R(13,18.6),bark=choose([0x725849,0x856951,0x6e5847,0x78634f])
shape('cone',x,h/2,z,.54,h,.54,bark,0,j)
cyl(x,.637,z,.565,1.17,0xe5dfce,'cyl')
for(let i=0;i<12;i++){
let a=j*3.98+i*2.4,y=h*(.305+.052*i),length=R(1.08,2.25)*(1-.048*i)
let bx=x+Math.sin(a)*length,bz=z+Math.cos(a)*length,by=y+R(.9,2.1)
bar([x,y,z],[bx,by,bz],.111-i*.005,bark)
if(i%2===0)bar([mix(x,bx,.54),mix(y,by,.54),mix(z,bz,.54)],[bx+.49,by+.39,bz-.29],.05,bark)
if(i>=4||i%3===0){
let r=R(1.42,2.34)*(1-i*.021)
treeCrown(bx,by,bz,r*1.15,r*1.615,r*1.11,choose([0x547440,0x789342,0x638346,0x91ac51,0x668244,0x87a24a]),0,a,.23,true)
}}
treeCrown(x,h-.58,z,2.6,5.45,2.62,0x88a74d,0,j,0,true)
blob(x,z,4.5,4.4,.13)
}
function redBoard(x,z,s){
for(let off of [-2.22,2.22]){
box(x,1.29,z+off,.17,2.59,.19,0xb72f27)
box(x,2.57,z+off,.28,.17,.3,0xd64934)}
box(x,1.53,z,.18,1.96,4.43,0xb83325)
box(x,2.57,z,.63,.142,4.93,0xd13d29)
box(x-s*.099,1.5,z,.062,1.47,4.1,0xffecd2)
for(let j=-2;j<=2;j++){
box(x-s*.14,1.84,z+j*.779,.026,.51,.681,choose([0xd2a455,0x66a4ab,0x97b065,0xe08559]))
for(let i=0;i<5;i++)box(x-s*.14,1.4-i*.111,z+j*.779,.021,.041,.651,0x997d69)}
label('商城高中  校园风采',x-.133*s,2.344,z,2.91,.246,'#ffde9a',null,-s*PI/2,'Microsoft YaHei')
solid(x,z,.245,4.51,2.6)
}
function outerBanner(s){
let x=s*10.53
for(let z=111.1;z<=131.11;z+=4)box(x,1.87,z,.156,3.63,.156,0x47575c)
box(x,2.044,121.1,.158,2.67,20.14,0x364f53)
box(x,3.49,121.1,1.17,.128,20.7,0x4b5a61,0,0,.077*s)
box(x,3.404,121.1,.78,.11,20.31,0xdad3bf)
let mottos=s<0?['团结','勤奋','求实','创新','商高校园']:['校园风采','勤学','善思','质疑','合作']
for(let j=0;j<5;j++){
let z=113.1+j*4
box(x,2.043,z,.235,2.47,3.89,0xc83323)
for(let y of [1.08,3.06])box(x-.13*s,y,z,.047,.039,3.72,0xeeb661)
label(mottos[j],x-.159*s,2.35,z,2.97,.811,'#ffe8a0',null,-s*PI/2)
for(let i=0;i<3;i++)box(x-.137*s,1.4+i*.133,z,.038,.044,i?2.81:1.83,0xf1aa5e)
box(x+s*.155,2.04,z,.053,2.35,3.74,0xc4452e)}
solid(x,121.1,1.45,20.4,3.52)
}

const laneTints=[0x3696c8,0xf4c458,0xd9564b]
function colourRoute(pts){
 for(let n=-1;n<=1;n++)lineStrip(pts,.142,laneTints[n+1],n*.236,.036)
}
const roundCorner=(x,z,r,start,end,n=16)=>Array.from({length:n+1},(_,i)=>[x+Math.cos(mix(start,end,i/n))*r,z+Math.sin(mix(start,end,i/n))*r])
colourRoute([[0,270],[0,255.6],...guideRoute.slice(1,-2)])
for(let s of [-1,1]){
 lineStrip([[0,124],[0,49]],.112,0xf5ead9,s*5.78)
 lineStrip([[0,165],[0,136]],.118,0xf5ead9,s*5.74)
 lineStrip([[0,230],[0,195]],.113,0xf6ead6,s*11.2)
 lineStrip([[-34.6,29],[-34.6,-152]],.113,0xf6ead6,s*3.64)
 lineStrip([[1,-258],[1,-348]],.108,0xf6ead6,s*3.49)
 placed(0,0,innerZ-107,0,()=>outerBanner(s))
 for(let z=139;z<161;z+=3.85)tallTree(12.7*s,z,z*s)
 for(let z=166;z<233;z+=6.9){
 let x=s*19.3;tree(x,z,R(.92,1.34),z<185?2:0)
 if(rand()<.76){
 let px=15.3*s
 placed(px,0,z,PI/2*-s,()=>car(0,0,choose([0x49565c,0xd5d9d7,0x3a4f60,0xe6e6dd,0x545354,0xe9e5dc]))) }}
 for(let z of [168,200,225])lamp(s*12.56,z,true)
 for(let z of [249.5,260])for(let i=0;i<8;i++)if(rand()<.41)car(s*(10.5+i*3.1),z,choose([0x52616f,0xc1c9cd,0xeff0e5,0x354753]))
 wall(s<0?-33:29,outerZ,s<0?14:23,.25);solid(s<0?-33:29,outerZ,s<0?14:23,.38,1.88)
 for(let z=51.2;z<126.3;z+=4.46){
 let x=6.91*s
 box(x,.038,z,1.32,.089,1.36,0x777267)
 for(let k=-4;k<=4;k++)box(x+.133*k,.099,z,.058,.019,1.21,0x4b504e)
 if(z>54&&z<117)box(x,.075,z+2.01,.56,.116,.45,0x656969)
 tallTree(x,z,z*s);solid(x,z,.46,.46,3,false)
 }
 for(let z=54;z<=121;z+=9.42)redBoard(10.36*s,z,s)
 for(let z of [55,72.7,91,108.5,119,153]){
 let x=s*8.96
 cyl(x,.46,z,.38,.82,0x224748);cyl(x,3.2,z,.154,5.95,0x35525a)
 for(let a of [-1,0,1]){
 let u=x+a*.58;bar([x,4.83,z],[u,5.6,z],.09,0x394c53)
 cyl(u,a?5.6:6,z,.21,.13,0xc5a369);oval(u,a?5.95:6.31,z,.39,.7,.39,lampMat)}
 lightLocations.push(new V(x,6.07,z))}
 for(let z of [56,79,102,120]){bench(13*s,z);tree(21*s,z+2,R(.96,1.45))}
 for(let x of [13.2,25])for(let z=53;z<121;z+=8.81)tree(s*x,z+1.7,R(.78,1.12),0,false)
 for(let z of [69,98]){
 let x=18.9*s
 box(x,.037,z,14.9,.116,26.9,0x8fa65f)
 for(let t of [-1,1])hedge(x,.01+z+12.6*t,14.6,1.12,.72,t===1)
 for(let j=0;j<14;j++)shape('bud',x+R(-5.4,5.4),R(.6,1.04),z+R(-11.5,11.5),R(1.2,2.78),R(1,2.44),R(1.7,3.4),choose([0x3e6c46,0x899643,0x647337]))}
 box(7.96*s,.02,87.68,3.95,.096,78.3,0xcac5b9)
 box(6*s,.096,87.6,.16,.16,78.22,0xe0decf)
 for(let j=0;j<48;j++)box(7.96*s,.073,49.5+j*1.63,3.72,.016,.026,0x8e887f)
 for(let i=0;i<3;i++){
 let x=s*(16.3+4.1*i),z=44
 box(x,.08,z,3.78,.24,3.53,0xd6cdc0)
 shape('leaf',x,.61,z,3.64,1.44,3.41,choose([0x507a40,0x719439]))
 }
}
for(let side of [-1,1]){
 let x=side*16.27
 wall(x,innerZ,7.4,.28);solid(x,innerZ,7.4,.37,1.81)
 for(let i=0;i<6;i++){
 let j=side>0?1:-1
 tree(j*(30+i*8.38),226-R(0,5.1),R(1.1,1.5))
 }}
for(let j=0;j<6;j++)for(let k of [-1,1]){
 let x=k*(12.8+j*3.04)
 if(x===17.7||Math.abs(x-17.7)<2.5)continue
 flat(x+1.42,.024,23,.092,5.35,0xe8b965)
 if(j%3!==1)car(x,23,choose([0x384855,0xbfc5c4,0xf4f5ed]))}
for(let z of [24,39])lamp(-26,z,true)
flush()
