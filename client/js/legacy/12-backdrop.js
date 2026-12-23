'use strict';
function pitchTexture(rear){return tex(canvas(1024,2048,(g,w,h)=>{
g.scale(1024/89,2048/172);g.translate(44.5,86)
g.fillStyle='#6ab781';g.fillRect(-45,-86,90,172)
function loop(r,c,l=0){g.beginPath();g.arc(0,-42,r,PI,TAU);g.arc(0,42,r,0,PI);g.closePath();if(l){g.lineWidth=l;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
loop(44,rear?'#b14a40':'#c7493b');loop(36,rear?'#66956b':'#b74734')
for(let i=0;i<=7;i++)loop(36+i*1.109,'#fff4dd',.113)
for(let k=-9;k<9;k++){g.fillStyle=rear?(k%2?'#559166':'#59966a'):(k%2?'#397e43':'#78ae42');g.fillRect(-31,k*5.78,62,5.795)}
if(!rear){for(let s of [-1,1]){g.beginPath();g.moveTo(0,55*s);g.lineTo(22,56*s);g.lineTo(2,71*s);g.closePath();g.fillStyle='#78994f';g.fill()}}g.lineWidth=.155;g.strokeStyle='#fffdea'
g.strokeRect(-31,-52,62,104);g.strokeRect(-31,0,62,0)
function round(x,y,r){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}
round(0,0,9.15);round(0,0,.29)
for(let s of [-1,1]){
g.strokeRect(-19.8,52*s,39.6,-16*s);g.strokeRect(-9,52*s,18,-5.5*s)
round(0,41*s,.23);g.strokeRect(36,s*37,8,0)
g.font='bold 0.9px sans-serif';g.fillStyle='#fffcea'
for(let i=1;i<=7;i++)g.fillText(i,35.95+i*1.11-.79,38*s)
}
}))}
const trackMap=pitchTexture(false),rearTrack=pitchTexture(true);trackMap.anisotropy=16;rearTrack.anisotropy=16
function courtPaint(k){return tex(canvas(512,1024,(g,w,h)=>{
g.scale(w/17,h/31);g.translate(8.5,15.5)
g.fillStyle=['#b46553','#b95349','#ac4843'][k];g.fillRect(-9,-16,18,32);g.fillStyle=['#458e78','#42699f','#c36454'][k];g.fillRect(-7.5,-14,15,28)
g.strokeStyle='#fffbea';g.lineWidth=.098
g.strokeRect(-7.5,-14,15,28);g.strokeRect(-7.5,0,15,0)
g.beginPath();g.arc(0,0,1.8,0,TAU);g.stroke()
for(let s of [-1,1]){
g.save();g.scale(1,s);g.fillStyle='#d47b55'
g.fillRect(-2.45,8.2,4.9,5.8);g.strokeRect(-2.45,8.2,4.9,5.8)
g.beginPath();g.arc(0,8.2,1.8,0,TAU);g.stroke()
g.beginPath();g.arc(0,12.42,6.74,PI,TAU);g.lineTo(6.74,14);g.moveTo(-6.74,12.42);g.lineTo(-6.74,14);g.stroke();g.restore()}
}))
}
let courtMats=[0,1,2].map(k=>mat(0xffffff,{map:courtPaint(k)}))
const netMat=mat(0xf7faf9,{map:repeatMap(canvas(32,32,(g,w,h)=>{g.strokeStyle='white';g.lineWidth=3;g.strokeRect(0,0,w,h)}),28,10),alphaTest:.22,side:T.DoubleSide})
for(let f of fieldPlans)placed(f.x,f.level,f.z,f.rot,()=>{
let x=0;flat(0,.049,0,89,172,mat(0xffffff,{map:f.side===1?trackMap:rearTrack}))
for(let s of [-1,1]){
let z=s*52
for(let t of [-1,1]){
cyl(x+t*3.66,1.22,z,.123,2.44,white)
bar([x+t*3.66,2.45,z],[x+t*3.66,0,z+s*1.72],.078,white)
}
box(x,2.44,z,7.46,.13,.14,white)
shape('plane',x,1.25,z+s*.86,7.35,2.95,1,netMat,-s*.588,0,0,false)
solid(x,z+s*.76,7.46,1.61,2.6,false)
}
if(f.side===2){
for(let k=-2;k<=2;k++){
 let z=k*19.411
 for(let i=0;i<7;i++){
 box(46.163+.822*i,.187+.187*i,z,.856,.396+.374*i,19.314,0xbab5aa)
 box(46.167+.822*i,.407+.374*i,z,.74,.143,19.28,i%2?0xa4bfd2:0x6498a9)}
 if(k!==0){
 for(let t of [-1,1])cyl(50.421,3.33,z+8.95*t,.179,6.66,slate)
 box(48.26,6.616,z,7.724,.309,19.42,0x3e7b87,0,0,.081)}
 solid(48.6,z,6.17,19.36,6.65)}
}
for(let a of [-1,1])for(let z of [-74,74]){
 let x=a*45.837
 cyl(x,7.421,z,.229,14.831,slate)
 box(x,14.789,z,3.15,1.695,.384,slate)
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)box(x+i*.562-1.124,14.446+j*.694,z+.212,.422,.511,.064,lampMat)
}
if(f.side===1){
 for(let k=-82;k<=82;k+=5.69){
 cyl(-46.828,1.137,k,.209,2.28,0xf6f2e9)
 box(-46.828,2.302,k,.413,.178,.454,0xe3d7c2)}
 for(let y of [.55,1.751])box(-46.824,y,0,.09,.084,168,0x64706b)
 for(let z=-81;z<85;z+=7.5)tree(-49.85,z,R(.61,.86),0,false)
}
})
for(let c of sportsCourts)placed(c.x,c.level,c.z,c.rot,()=>{
let u=0;flat(0,.048,0,c.w,c.d,courtMats[c.kind])
for(let s of [-1,1]){
let z=s*(c.d/2-1.04)
box(u,.32,z,1.06,.64,1.43,0x164560)
box(u,1.8,z,.32,3.4,.34,0x127879)
bar([u,2.25,z],[u,3.22,z-1.47*s],.21,0x18757c)
box(u,3.5,z-1.46*s,1.83,1.06,.092,0xe5f3e9)
box(u,3.5,z-1.52*s,1.56,.81,.048,0x558690)
box(u,3.34,z-1.56*s,.67,.53,.04,white)
box(u,3.34,z-1.59*s,.56,.43,.04,0x5a8695)
shape('ring',u,3.05,z-1.89*s,.55,.55,.55,0xe64b1e,PI/2)
for(let a=0;a<8;a++){
let ox=Math.cos(a*PI/4),oz=Math.sin(a*PI/4)
bar([u+ox*.23,3.05,z-1.89*s+oz*.23],[u+ox*.155,2.72,z-1.89*s+oz*.155],.016,white)}
solid(u,z,1.1,1.43,3.5,false)
}
})
flush()

// Street-facing walls and roof silhouettes for the neighbourhood across the water.
const townMats=new Map()
function townWall(rows,bays,k){
 const id=rows+'-'+bays+'-'+k
 if(townMats.has(id))return townMats.get(id)
 let w=bays*52,h=rows*56
 let img=canvas(w,h,(g,W,H)=>{
  let palette=['#dedbd1','#efeae1','#cfc2b3','#f0ded1','#d7d7d0','#e9d4ca']
  g.fillStyle=palette[k];g.fillRect(0,0,W,H)
  for(let r=0;r<rows;r++){
   let y=r*56
   let grad=g.createLinearGradient(0,y,0,y+56)
   grad.addColorStop(0,'#373d4245');grad.addColorStop(.28,'#39424102');grad.addColorStop(1,'#ede4d80b')
   g.fillStyle=grad;g.fillRect(0,y,W,56)
   for(let j=0;j<bays;j++){
    let x=j*52,balcony=rows>=7&&(j%4===1||j%4===2)
    if(!balcony&&k%3===0&&j%4===2){g.fillStyle='#635a4c32';g.fillRect(x+2,y,48,56)}
    let size=balcony?44:31
    let left=x+(52-size)/2
    g.fillStyle='#9e9d94';g.fillRect(left-2,y+9,size+4,31)
    g.fillStyle=['#455762','#536370','#748484','#384b57','#687277','#495662'][(j*11+r*7+k+Math.floor(j/3))%6]
    g.fillRect(left,y+10,size,27);g.fillStyle='#c1c4bf';g.fillRect(x+25,y+10,2,27)
    if((j+2*r+k)%4===0){g.fillStyle='#e1d7c4aa';g.fillRect(left+2,y+12,11,24)}
    g.fillStyle='#b9bcb6';g.fillRect(left,y+16,size,2)
    if(k%2!==1||balcony){
     g.fillStyle=balcony?'#f8f5eb':'#fbf6ef';g.fillRect(left-3,y+37,size+6,balcony?13:3)
     g.fillStyle='#51545791';g.fillRect(left-3,y+(balcony?50:40),size+6,3)}
   }
   g.fillStyle='#554b3b44';g.fillRect(0,y+54,W,1.45)
  }
  g.fillStyle='#56493558';g.fillRect(0,0,W,4)
 })
 let m=mat(0xffffff,{map:tex(img)});townMats.set(id,m)
 return m
}
function ruralHouse(x,z,y,w,d,h,rot){
 let roof=choose([0x7d6054,0x686c6d,0x424e5b,0xaf5044,0x657478,0x3f4a52,0x78878c,0x9f352e])
 let k=choose([0,1,2,3,4,5]),col=[0xdedbd1,0xefeae1,0xcfc2b3,0xf0ded1,0xd7d7d0,0xe9d4ca][k]
 let rows=h>24?Math.floor(h/3.31):Math.round(h/3.31),m=townWall(rows,h>24?10:4,k),side=townWall(rows,h>24?4:3,k)
 placed(x,y,z,rot,()=>{
  box(0,h/2-1.06,0,w,h+2.15,d,col,0,0,0,false)
  for(let s of [-1,1]){
   face(0,h*.5,s*(.5*d+.053),w*.997,h,m,s===1?0:PI)
   face(s*(w*.5+.058),h*.5,0,d*.996,h,side,s*PI/2)}
  if(h<15&&rand()<.64){
   let lift=R(.98,1.88),a=Math.atan2(lift,d/2),len=Math.hypot(lift,d/2)
   for(let s of [-1,1])box(0,h+lift*.5,s*d*.248,w+.87,.23,len+.632,roof,s*a,0,0,false)
   box(0,h+lift*.42,0,w-.2,lift*.82,d*.53,col,0,0,0,false)
   box(0,h+lift+.06,0,w+1,.191,.369,roof,0,0,0,false)
  }else{
   box(0,h+.17,0,w+.62,.51,d+.65,0xd1cec4,0,0,0,false)
   box(0,h+.41,0,w-.31,.16,d-.33,roof,0,0,0,false)
   if(h>18||rand()<.45)box(-w*.216,h+1.22,.12*d,w*.292,1.61,d*.34,0xb5b6ad,0,0,0,false)
   if(h>18)for(let s of [-1,1]){
    let xx=s*w*.328
    box(xx,h*.5,d*.5+.55,w*.196,h+1.35,1.276,col,0,0,0,false)
    face(xx,h*.5,d*.5+1.211,w*.188,h,side)}
  }
 })
}
// Narrow footbridge and the wooded strip on the old riverbed.
function streamBanks(){
 let [a,b]=surveyPoint(1386,845),[u,v]=surveyPoint(1496,856)
 let l=Math.hypot(a-u,b-v),rot=Math.atan2(a-u,b-v)
 placed((a+u)/2,0,(b+v)/2,rot,()=>{
  box(0,.329,0,4.236,.724,l,0xd1cbbb)
  for(let s of [-1,1]){
   box(s*1.99,1.663,0,.13,.095,l,0xaba79e)
   for(let i=0;i<27;i++)box(s*1.99,1.16,l*(i/26-.5),.141,.989,.162,0xd9d4c7,0,0,0,false)}
  for(let i=-2;i<=2;i++)box(0,.197,l*i/6,4.58,.627,1.082,0x7f827f)
 })
 let shoal=surveyPath([[1398,851],[1464,856],[1450,938],[1423,1000],[1410,1037],[1396,1043],[1400,979],[1408,906]])
 let inner=surveyPath([[1477,853],[1490,788],[1480,734],[1460,699],[1456,650],[1476,610],[1514,594],[1550,589],[1574,588],[1551,563],[1519,552],[1480,561],[1449,580],[1423,618],[1413,655],[1426,690],[1455,723],[1475,749]])
 for(let p of [shoal,inner])patch(p,.043,0xab9d73)
 for(let i=0;i<760;i++){
  let [x,z]=surveyPoint(R(1393,1670),R(549,1198))
  if(inPoly(x,z,bankPolygon)||edgeDistance(x,z,riverNear)<4||Math.abs(z-b)<4)continue
  let r=R(3.7,9)
  crown(x,.04,z,r*1.13,r*R(.79,1.55),rand()<.42?conifers:canopies,rand()<.42?1:0)}
 for(let i=0;i<187;i++){
  let [x,z]=surveyPoint(R(1400,1468),R(864,1058))
  if(!inPoly(x,z,shoal))continue
  let r=R(1.28,4.42)
  crown(x,-.19,z,r*1.78,r*.39,[0x71863c,0x7d9548,0x9b994a,0x909449],2)}
 for(let i=6;i<15;i++){
  let [x,z]=riverNear[i],[u,v]=riverNear[i+1],len=Math.hypot(x-u,z-v)
  for(let j=1;j<len;j+=2.257){
   let a=mix(x,u,j/len),b=mix(z,v,j/len)
   let xx=a+(z-v)*2.5/len,zz=b+(u-x)*2.5/len
   if(inPoly(xx,zz,bankPolygon)){xx=2*a-xx;zz=2*b-zz}
   if(Math.abs(zz-surveyPoint(1392,848)[1])<3.2)continue
   let r=R(1.2,2.55)
   crown(xx,.021,zz,r*1.4,r*.572,canopies,2)
  }
 }
}

// Relief outside the playable streets. Peak heights and distant houses are
// interpretive, the wooded edge and waterline come from the aerial reference.
function edgeDistance(x,z,poly){
 let min=1e6
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 let [a,b]=poly[i],[u,v]=poly[j],dx=u-a,dz=v-b
 let f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
 min=Math.min(min,(x-a-dx*f)**2+(z-b-dz*f)**2)}
 return Math.sqrt(min)
}
const bump=(x,z,cx,cz,w,d)=>Math.exp(-(((x-cx)/w)**2+((z-cz)/d)**2))
function ridgeHeight(x,z){
 if(!inPoly(x,z,ridgeLine))return -.47
 let f=clamp(edgeDistance(x,z,ridgeLine)/42,0,1)
 let m=36*bump(x,z,-252,-198,89,113)+39*bump(x,z,-184,-312,87,97)+21*bump(x,z,-130,-417,58,82)
 let fold=2.53*Math.sin(x*.078+z*.036)+1.55*Math.cos(z*.133-x*.044)+1.29*Math.sin(x*.174+z*.146)
 return Math.max(0,(m+fold+3.4)*f)
}
function meshLandscape(x0,z0,w,d,step,sample,cast=true){
 let xn=Math.ceil(w/step),zn=Math.ceil(d/step),vertices=[],colors=[],idx=[],tint=new T.Color()
 for(let j=0;j<=zn;j++)for(let i=0;i<=xn;i++){
 let x=x0+i*w/xn,z=z0+j*d/zn
 let [y,c]=sample(x,z)
 vertices.push(x,y,z);tint.set(c);colors.push(tint.r,tint.g,tint.b)
 let p=j*(xn+1)+i
 if(i&&j)idx.push(p-xn-2,p-1,p,p-xn-2,p,p-xn-1)}
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals()
 let o=new T.Mesh(g,mat(0xffffff,{vertexColors:true}));o.receiveShadow=true;o.castShadow=cast;scene.add(o)
}
meshLandscape(-350,-520,290,440,4.25,(x,z)=>{
 let y=ridgeHeight(x,z)
 return [terrainY(x,z)+y,y>0?choose([0x345f43,0x44724c,0x375a3d,0x456943,0x4c6c3f]):0x668349]})
const canopies=[0x365f3b,0x37644a,0x638747,0x447747,0x365f3c,0x507844,0x336554,0x568451,0x4b743c,0x5e8841]
const conifers=[0x285740,0x274e3e,0x2c5140,0x346042,0x3a654a,0x35583e,0x456740]
const treeSets=[[],[],[]]
function crown(x,y,z,w,h,pal=canopies,kind=0){
 treeSets[kind].push([x,y,z,w,h,w*R(.81,1.21),R(0,TAU),choose(pal)])
}
function forestTree(x,z,size=1,near=false,alt=null,conifer=false){
 let y=alt===null?terrainY(x,z):alt,hh=R(4.1,7.2)*size,r=R(.78,1.13)*hh
 if(near){
 cyl(x,y+hh*.319,z,.267*size,hh*.659,0x684f39,'pole')
 if(size>.86)shape('pole',x,y+.653,z,.285*size,1.33,.285*size,0xd6d2bd,0,0,0,false)
 }
 crown(x,y+hh*(near?.47:.11),z,r,hh*R(.92,1.34),conifer?conifers:canopies,conifer?1:0)
 if(near)crown(x+r*.187,y+hh*.572,z-.108*r,r*.763,hh*.819,canopies,0)
}
function finishCanopies(){
 // Per-vertex shade on the crown gives visible depth even beyond the shadow map.
 for(let [kind,arr] of treeSets.entries()){
 if(!arr.length)continue
 let g=new T.IcosahedronGeometry(.5,kind===2?0:1)
 let p=g.attributes.position,c=[]
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=y+.5
 let noise=Math.sin(45*x+2*y+12*z)*.046+Math.cos(5*x+18*y-30*z)*.047
 let taper=kind===1?1.26-.86*u:1.12-.16*u
 p.setXYZ(i,x*taper*(1+noise),u+noise*.61,z*taper*(1+noise))
 let shade=(.51+u*.779+noise*1.29)
 c.push(shade*(.94+u*.076),shade,shade*(1.051-u*.087))}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingSphere()
 let m=new T.InstancedMesh(g,mat(0xffffff,{vertexColors:true}),arr.length)
 for(let i=0;i<arr.length;i++){
 let [x,y,z,w,h,d,a,color]=arr[i]
 dummy.position.set(x,y,z);dummy.rotation.set(0,a,R(-.083,.083));dummy.scale.set(w,h,d);dummy.updateMatrix()
 m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,C.set(color))}
 m.castShadow=kind!==2;m.receiveShadow=true;m.computeBoundingSphere();staticGroup.add(m)}
}
for(let j=0;j<4180;j++){
 let x=R(-346,-69),z=R(-510,-93),m=ridgeHeight(x,z)
 if(m<=0)continue
 let h=R(6.1,12.3)
 crown(x,terrainY(x,z)+m-1.41,z,h*R(.64,.9),h,rand()<.58?conifers:canopies,rand()<.57?1:0)}
// Between the main road and the old field is an irregular, dense grove.
const eastWood=[[-26,229],[-20.5,207],[-22,166],[-26,134],[-58,119],[-99,111],[-133,211],[-104,227],[-64,242]]
const westWood=[[31,224],[49,272],[103,297],[145,240],[134,190],[109,151],[43,140],[25,164]]
for(let area of [eastWood,westWood]){
 for(let i=0;i<950;i++){
 let x=area===eastWood?R(-133,-20):R(24,145),z=R(110,295)
 if(!inPoly(x,z,area)||Math.abs(x)<45&&z>229||!inPoly(x,z,boundary))continue
 if(rand()<.78)forestTree(x,z,R(.89,1.54),true,null,rand()<.25)
 }}
for(let k=0;k<425;k++){
 let x=R(-372,-119),z=R(-152,103)
 if(!inPoly(x,z,boundary)||inPoly(x,z,ridgeLine))continue
 if(housing.some(o=>{let [u,v]=toLocal(o,x,z);return Math.abs(u)<o.w/2+1.78&&Math.abs(v)<o.d/2+1.49}))continue
 let [u,v]=toLocal(fieldPlans[0],x,z)
 if(Math.abs(u)<50&&Math.abs(v)<90||z>35&&x<-283||Math.abs(x+129)<5)continue
 if(x>-141&&z<81)continue
 forestTree(x,z,R(.69,1.05),true)
}
const southernRoad=[[313,339],[226,268],[177,160],[146,51],[157,-40],[142,-163],[155,-287],[144,-392],[74,-490],[64,-616],[-25,-803],[-8,-980]]
function outsideLevel(x,z){
 if(x>=-512&&x<=512&&z>=-552&&z<=472)return terrainY(x,z)
 return z<-366?14:0
}
function remoteHill(x,z){
 let h=0
 for(let [u,v,w,d,r] of [[-645,-106,154,115,46],[-557,-205,104,80,35],[-363,-206,76,118,17],[-453,-1024,164,111,53],[-284,-1034,111,153,68],[-153,-871,93,151,45],[-70,-682,49,121,16],[276,-795,149,133,42],[466,-563,120,190,60],[595,-342,84,151,54],[521,-82,176,163,73],[444,117,76,155,42],[701,232,100,127,84],[282,660,155,123,46],[-272,537,157,139,52],[-598,395,167,161,68]]){
 h+=bump(x,z,u,v,w,d)*r}
 return h
}
function backdropY(x,z){
 let base=z<-552?13.7:terrainY(x,z)
 if(inPoly(x,z,boundary)||inPoly(x,z,bankPolygon))return base-1.13
 let lake=inPoly(x,z,lakeOutline)
 if(lake)return 12.8
 let h=remoteHill(x,z)+clamp((-z-848)/412,0,1)*(40+15*Math.cos(x*.024)+19*Math.sin(x*.017+z*.024)+11*Math.sin(x*.027+z*.011))
 if(x< -64&&z< -165)h*=clamp(edgeDistance(x,z,lakeOutline)/93,0,1)
 let amplitude=clamp(h*.073,0,1)
 h+=amplitude*(5*Math.sin(x*.041-z*.024)+2.1*Math.sin(z*.093+x*.072))
 let dx=Math.max(0,Math.abs(x)-400),dz=Math.max(0,-z-515)
 let enrich=clamp(Math.max(dx,dz)/30,0,1)
 return base-.12+h+.18*enrich
}
meshLandscape(-1350,-1510,2670,2520,15.2,(x,z)=>{
 let y=backdropY(x,z)
 let color=y>23?choose([0x55785d,0x4c735a,0x65825a,0x557554]):choose([0x788e57,0x879656,0x91a568,0x73925a])
 if(inPoly(x,z,lakeOutline))color=0x538a89
 return [y,color]
},false)
for(let [a,b,c,d,num] of [[123,312,-227,188,142],[182,456,-356,110,98],[127,212,-533,-271,59],[2,181,-680,-486,87],[-93,188,-767,-637,58],[-204,-54,-621,-522,32],[-394,-302,-283,-128,32],[-584,-432,-145,89,35],[288,504,152,330,41]]){
 for(let i=0;i<num;i++){
 let x=R(a,b),z=R(c,d)
 if(inPoly(x,z,bankPolygon)||inPoly(x,z,lakeOutline)||inPoly(x,z,ridgeLine)||inPoly(x,z,boundary)||edgeDistance(x,z,southernRoad)<10)continue
 let y=Math.max(terrainY(x,z),backdropY(x,z))
 ruralHouse(x,z,y,R(7.3,15.7),R(7,13),choose([4.43,6.6,9.8,10.1,12.7]),R(-.4,.4))
 }}
for(let i=0;i<16;i++)for(let j=0;j<3;j++){
 let x=-359+i*48.3+R(-8,8),z=483+j*54.7+x*.217+R(-9,9)
 if(inPoly(x,z,bankPolygon))continue
 ruralHouse(x,z,Math.max(0,backdropY(x,z)),34,18,choose([28,34,41,48]),-.181)}
for(let [x,z,w,d,rot] of [[248,-469,180,224,-.11],[382,-263,194,268,.276],[312,-607,266,218,.194],[44,-793,255,135,.306],[-80,-572,140,91,-.278],[-360,-307,99,93,.31],[228,-59,170,154,.15]]){
 for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
 let [u,v]=fromLocal({x,z,rot},i*w/9,j*d/5)
 if(inPoly(u,v,boundary)||inPoly(u,v,lakeOutline)||inPoly(u,v,ridgeLine)||remoteHill(u,v)>2.3)continue
 let y=Math.max(terrainY(u,v),backdropY(u,v))
 flat(u,y+.087,v,w/9-1.6,d/5-1.7,choose([0x8ea565,0xb0ad6b,0x78964f,0x86a64e,0xa5af71,0x668e4c]),rot)
 }}
for(let i=0;i<8250;i++){
 let x=R(-771,641),z=R(-1080,624)
 if(inPoly(x,z,boundary)||inPoly(x,z,bankPolygon)||inPoly(x,z,lakeOutline)||inPoly(x,z,ridgeLine))continue
 let y=backdropY(x,z)
 if(y<terrainY(x,z)+3&&rand()<.62||edgeDistance(x,z,riverNear)<22||edgeDistance(x,z,riverFar)<19)continue
 let r=R(6.8,14.1)
 crown(x,Math.max(y,terrainY(x,z))-2.11,z,r*1.125,r*R(.83,1.24),rand()<.52?conifers:canopies,2)
}
for(let i=0;i<9;i++){
 let x=-373+i*42,z=-523-Math.sin(i*.907)*139
 if(!inPoly(x,z,lakeOutline))continue
 let r=R(24,52)
 shape('leaf',x,10,z,r*1.81,R(16,27),r,0x577d4a,0,i,0,false)
 for(let n=0;n<32;n++){let u=R(-.67,.67)*r,v=R(-.31,.31)*r;crown(x+u,15.9,z+v,R(6,14),R(6,13),conifers,2)}
}
for(let i=0;i<127;i++){
 let a=i*2.39996,r=R(1423,1791),h=R(74,196)
 shape('leaf',Math.sin(a)*r,-h*.216,Math.cos(a)*r-118,R(397,697),h*1.337,R(363,650),choose([0x4e786f,0x406966,0x597d74,0x537567]),0,a,0,false)
}
// Strands of trees and the break in the shore behind the ridge.
for(let k=0;k<2150;k++){
 let i=Math.floor(R(0,lakeOutline.length)),[u,v]=lakeOutline[i],[a,b]=lakeOutline[(i+1)%lakeOutline.length],f=rand()
 let x=mix(u,a,f)+R(-42,42),z=mix(v,b,f)+R(-40,40)
 if(inPoly(x,z,lakeOutline)||inPoly(x,z,boundary)||inPoly(x,z,ridgeLine))continue
 let y=backdropY(x,z)
 if(y<12&&edgeDistance(x,z,lakeOutline)>8)continue
 let h=R(6,15)
 crown(x,Math.max(y,12.6)-2.3,z,h*R(.86,1.38),h,rand()<.72?conifers:canopies,2)}
for(let [x,z,w,d] of [[-475,-626,148,55],[-359,-727,54,74],[-283,-701,141,34],[-573,-456,106,61],[-197,-579,48,18]]){
 shape('leaf',x,10.23,z,w,13.36,d,0x66864e,0,.174,0,false)
 for(let j=0;j<w*d*.028;j++){
  let a=rand()*TAU,f=Math.sqrt(rand())*.461,dx=Math.cos(a)*w*f,dz=Math.sin(a)*d*f-.14*dx
  if(!inPoly(x+dx,z+dz,lakeOutline))continue
  let h=R(5.4,13.1);crown(x+dx,13.48,z+dz,h*R(.97,1.28),h,rand()<.8?conifers:canopies,2)}
}
for(let k=0;k<407;k++){
 let x=R(-120,104),z=R(-282,-132)
 if(inPoly(x,z,boundary)&&!(x>61&&z<-265)&&!(x< -75&&z< -246)&&!(x>94)&&!(x>-120&&x< -110&&z> -191))continue
 if(x>-105&&x<93&&z>-266||Math.abs(x-1)<49||z<-260&&x<0&&x>-92)continue
 let h=R(4.3,9.76)
 crown(x,terrainY(x,z)-.32,z,h*1.046,h,canopies,1)
}
streamBanks()
finishCanopies()
flush()

// The paired brick inlays, bulletin boards, bicycle shelters and drainage
// grates are specific to the courtyards shown in the walkthrough.
const brickLine=mat(0xffffff,{map:repeatMap(canvas(256,64,(g,w,h)=>{
 g.fillStyle='#8c5143';g.fillRect(0,0,w,h)
 for(let k=0;k<8;k++){
 g.fillStyle=k%2?'#93564a':'#885243';g.fillRect(k*32,0,30,h)
 g.fillStyle='#c4ad93';g.fillRect(k*32,0,1.75,h)}
 g.fillRect(0,31,w,2)
}),15,1)})
for(let [x,z,w,d] of [[-82,-34,86,44],[-82,-99.3,88,48.1]]){
 for(let s of [-1,1]){
 for(let k of [0,.53]){
 let zz=z+s*(d/2-3.2-k)
 let xx=x+s*(w/2-4.9-k)
 flat(x,.004,zz,w-1.73,.21,brickLine)
 flat(xx,.008,z,d-1.09,.21,brickLine,PI/2)
 }
 for(let q of [-1,1])flat(x+s*14+q*.212,.008,z,d-5.9,.166,brickLine,PI/2)
 flat(x,.005,z+s*.323,w-3,.173,brickLine)
 }
 flat(x,.006,z,w-3,.447,gutter)
 for(let u of [-120.2,-44.6])lamp(u,z,true)
 for(let k=0;k<5;k++){let x=-123.76,z1=z-13.5+k*6.7
 box(x,.573,z1,.187,1.16,6.7,0xb84739)
 box(x,.419,z1,.249,.098,6.65,0xe49c67);box(x,1.12,z1,.292,.137,6.64,0xc7794d)}
 solid(-123.76,z,.25,33.5,1.27,false)
 let xx=-116.37,zz=z-8
 box(xx,1.675,zz,8.53,3.34,6.03,0xece5d8);redRoof(xx,3.334,zz,8.71,6.09)
 for(let i of [-1,1])face(xx+i*2.628,1.924,zz+3.03,2.11,1.54,windows[3])
 classroomDoor(xx,zz+3.109,1,0,true);solid(xx,zz,8.59,6.16,4.13)
}
function bins(x,z,y=0){
 placed(x,y,z,0,()=>{
 for(let i of [-1,0,1]){
 let u=i*.49
 box(u,.489,0,.448,.947,.56,[0x337d7b,0x376c92,0x536267][i+1])
 box(u,1.003,0,.49,.108,.61,0x414b4c)
 box(u,.811,.283,.328,.155,.044,0x1c2a2d)}
 blob(0,0,1.81,1.17)
 })
}
for(let x of [-40.65,-28.83])for(let j=0;j<28;j++){
 let z=110-j*9.55
 if(Math.abs(z+116)<5||Math.abs(z-31)<8||Math.abs(z+32)<9||Math.abs(z+98)<12||z<-145||Math.abs(z+5)<14||Math.abs(z+61)<14||Math.abs(z+135)<12||Math.abs(z-57)<16)continue
 tree(x,z,R(.74,.93),0,true)}
for(let z of [103,70,14,-15,-48,-80,-117,-149,-191,-214]){
 let x=-29.89,y=terrainY(x,z)
 placed(0,y,0,0,()=>lamp(x,z,true))}
for(let z of [84,-26,-91,-149,-208])bins(-39.12,z,terrainY(-39.12,z))
for(let z of [73,121])bins(-8.29,z)
for(let [x,z] of [[64,-6],[-113.72,-117.24],[48,-97]])rack(x,z)
const cyclePalette=[0x524953,0x943f39,0x424448,0x34706d,0xb4beb5,0xc5c7b9,0x424d5a]
function canopy(x,z,count,heading=0){
 let w=count*1.1+.622
 placed(x,terrainY(x,z),z,heading,()=>{
  for(let k=0;k<=3;k++){
   let xx=(k/3-.5)*w
   box(xx,1.445,-1.068,.14,2.895,.14,0x929997)
   bar([xx,1.756,-1.082],[xx,2.767,1.341],.104,0x828987,'box')
   bar([xx,2.381,-1.083],[xx,2.851,.536],.069,0x828987,'box')}
  for(let i=-2;i<=2;i++)box(0,2.952-.038*i*i,i*.787,w+.524,.093,.831,0xd0c9b6,i*.091)
  for(let f of [-1,1])box(0,2.8,f*1.951,w+.518,.098,.094,0x7f8684)
  for(let i=0;i<count;i++)if(i%6!==2)eBike((i-(count-1)*.5)*1.105,(i%3-1)*.126,cyclePalette[i%7],i%4!==0)
  solid(0,0,w,2.48,2.94)
 })
}
canopy(-49.78,-40.39,11,PI/2)
canopy(-116.17,-89.72,10,0)
canopy(-49.63,-102.3,11,PI/2)
canopy(20.1,-105.1,12,PI)
for(let [x,z,a] of [[-99.83,-15.49,2.11],[-45.7,-22.68,2.104],[-100.06,-15.91,2.84],[-63.44,-51.05,.493],[-46.72,-119.11,.49],[-72.98,-115.04,.741],[-26.48,-30.15,1.622]]){
 placed(x,0,z,a,()=>{eBike(0,0,cyclePalette[Math.floor(Math.abs(x)%7)],x> -52);solid(0,0,.662,1.922,1.21,false)})}
for(let z of [-20.09,-17.3])for(let x of [-20.2,4.7]){
 for(let k=0;k<12;k++){let c=choose([0x663539,0x335163,0x507c78,0x343739]);if((k+3)%4) eBike(x+k*1.16,z,c,k%2);else bike(x+k*1.16,z,c)}
 solid(x+6.3,z,14.47,2.16,1.24,false)}
for(let x of [-14,11]){
 for(let i of [-7.53,-3.65,0,3.65,7.53]){
 cyl(x+i,1.39,-19,.132,2.81,0x394c4b)
 bar([x+i,1.893,-19],[x+i,3.073,-16.38],.093,0x404a4b)
 bar([x+i,1.893,-19],[x+i,3.073,-21.66],.093,0x404a4b)}
 for(let k of [-1,1])box(x,3.065,-19+k*1.705,16.021,.178,3.64,0xd9d8c5,.086*k)
}
for(let x of [36.7,53.6,83.4,100])for(let z of [43.38,75.2,102.5,11.8,-2.5]){
 if(x>94&&z===-2.5||z===75.2&&x===53.6||z===43.38&&x===53.6)continue
 tree(x,z,R(.83,1.16),0);if(x===53.6)bench(x+2.36,z+1.4)}
for(let z of [48,75,101,-3,-42,-85])lamp(26.33,z,true)
for(let i=0;i<18;i++){
 let x=-107.34+i*3.41,z=-54.18
 flat(x+1.44,.029,z,.113,4.812,0xd8bb82)
 if(i%3!==1&&Math.abs(x+81.6)>6.5)car(x,z,choose([0xe8e6dd,0x495059,0xcacbca,0x364450]))}
for(let s of [-1,1])for(let i=0;i<12;i++){
 let z=-270.58-i*6.74,x=1+s*5.23,y=terrainY(x,z)
 placed(x,y,z,0,()=>{
 tree(0,0,R(.63,.84),0)
 shape('bud',0,.486,0,1.557,1.133,1.362,0x536c36)
 if(i%4===1)lamp(0,-1.79,true)})
}
for(let i=0;i<10;i++){
 let z=-156.6-i*8.91
 for(let x of [-39.13,-26.86]){
 if(z<-212&&x< -37||Math.abs(z+201)<4.46)continue
 let y=terrainY(x,z)
 placed(x,y,z,0,()=>{
 tree(0,0,R(.821,1.279),0)
 if(i%3===1)bench(0,2.07)})}
}
for(let x of [7.73,21.71,35.62,49.31,63.3,77.14]){
 placed(x,4,-276.54,0,()=>{tree(0,0,1.02);hedge(0,.96,3.17,1.093,.77)})}
for(let [x,z] of [[-28.92,-260.96],[-20.33,-257.19],[-16.43,-253.82],[-56.2,-245.39],[-103.92,-242.2],[-78.6,-241.37]]){
 placed(x,4,z,0,()=>{tree(0,0,.92);hedge(0,.06,4.21,1.64,.79,true)})}
for(let z of [-207,-196,-186]){
 placed(-14.5,4,z,0,()=>{
 for(let i=0;i<6;i++)tree(i*2.36,0,R(.76,1.09),2,false)})}
for(let s of [-1,1])for(let i=0;i<9;i++){
 let z=106-i*8.4
 if(Math.abs(z-80)<18||Math.abs(z-45)<12)continue
 tree(112*s,z,R(.7,.96),0,false)
}
for(let k=0;k<18;k++){
 let [x,z]=fromLocal(fieldPlans[0],49.21,(k-8.5)*8.72)
 if(x>-130||x<-266||z<54.49)continue
 tree(x,z,R(.68,.82),0,false)}
for(let k of [-1,1]){
 let f=fieldPlans[k<0?0:1]
 placed(f.x,f.level,f.z,f.rot,()=>{
 for(let i=-4;i<=4;i++){
 if(i===0||k>0&&Math.abs(i)<=2)continue
 bench(k<0?46.54:-46.56,i*8.74)}
 for(let s of [-1,1]){
 for(let j=-3;j<=3;j++){
 let x=j*11.59,z=s*89.63
 if(j%2===0)cyl(x,3.003,z,.105,6.11,0x284944)
 if(k>0)tree(x,90.64*s,R(.72,.94),0,false)}
 for(let y of [1.06,3.17,5.89])box(0,y,89.6*s,70.02,.055,.054,0x386661,0,0,0,false)
 }
 })
}
notice(-28.1,115.89,'商城高中 · 校园风采')
notice(41.3,19.05,'读 书 月')
notice(-44.2,-80.9,'高 考 加 油')
flush()
