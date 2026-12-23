// Metres in a local frame. Inland is -Z. The entrance avenue defines the axis.
const surveyPoint=(u,v)=>[-(.996195*(u-707)-.087156*(v-945))*.514-3.2,-(.087156*(u-707)+.996195*(v-945))*.514]
const surveyPath=a=>a.map(p=>surveyPoint(...p))
const guideRoute=[[.15,255.6],[0,240],[0,224],[0,202],[.67,198],[4.21,193],[7.58,188],[8.57,183],[7.28,178],[3.29,172],[.67,168],[0,164],[0,143],[0,132],[0,106],[0,66],[0,45],[-1.23,39.57],[-4.1,35.69],[-8.2,33.57],[-11.6,33.05],[-23,33.05],[-27.43,32.17],[-31.2,29.66],[-33.72,25.88],[-34.6,21.45],[-34.6,-36],[-34.6,-99],[-34.6,-161],[-34,-201],[-33,-226],[-29.7,-237.4],[-17.2,-245.55],[-6,-246],[-1,-249],[1,-254],[1,-300],[1,-350],[1,-369],[1,-375.3]]
const outerZ=238,innerZ=132,monumentZ=183.4,guardX=3.42,guardZ=innerZ+2.35
const fieldPlans=[
 {name:'前操场',x:-202.5,z:131.2,rot:65.1*Math.PI/180,level:0,side:1},
 {name:'后操场',x:21.7,z:-408,rot:69.4*Math.PI/180,level:14,side:2}]
function fromLocal(o,u,v){let co=Math.cos(o.rot||0),si=Math.sin(o.rot||0);return [o.x+co*u+si*v,o.z-si*u+co*v]}
function toLocal(o,x,z){let co=Math.cos(o.rot||0),si=Math.sin(o.rot||0);return [co*(x-o.x)-si*(z-o.z),si*(x-o.x)+co*(z-o.z)]}
const riverNear=surveyPath([[-400,153],[0,225],[175,255],[350,302],[520,349],[658,388],[845,437],[1000,488],[1160,549],[1254,593],[1309,635],[1357,700],[1394,783],[1399,846],[1397,910],[1393,992],[1397,1056],[1410,1062],[1432,1019],[1458,927],[1473,848],[1478,790],[1469,752],[1441,730],[1416,698],[1408,659],[1412,621],[1428,587],[1463,560],[1492,549],[1528,548],[1561,561],[1607,599],[1644,608],[1682,603],[1715,593],[1792,578],[1871,538],[1956,487]])
const riverFar=surveyPath([[-400,23],[0,84],[260,112],[475,151],[710,202],[955,260],[1175,315],[1360,371],[1540,428],[1660,471],[1720,516],[1820,463],[1980,390]])
const bridgeA=surveyPoint(714,188),bridgeB=[-2,277.5]
const lakeOutline=surveyPath([[1030,2380],[1100,2065],[1260,1870],[1245,1800],[1310,1755],[1300,1690],[1355,1650],[1403,1642],[1408,1720],[1474,1761],[1550,1704],[1570,1665],[1616,1689],[1698,1751],[1716,1710],[1575,1624],[1569,1555],[1658,1478],[1849,1358],[2200,1166]]).concat([[-797,-382],[-821,-517],[-723,-714],[-662,-761],[-594,-778],[-553,-813],[-517,-811],[-537,-777],[-486,-789],[-405,-858],[-382,-881],[-306,-887],[-270,-846],[-220,-828],[-167,-842],[-129,-815]])
const ridgeLine=surveyPath([[983,1187],[1099,1131],[1250,1086],[1340,1070],[1390,1190],[1360,1342],[1235,1546],[1152,1716],[1036,1907],[950,1901],[913,1831],[914,1702],[927,1560],[941,1414],[976,1322]])
const boundary=surveyPath([[409,334],[553,365],[657,402],[852,452],[1015,512],[1151,567],[1240,603],[1298,650],[1336,708],[1379,801],[1375,947],[1330,1066],[1210,1083],[1109,1135],[990,1189],[985,1395],[940,1441],[916,1645],[890,1849],[859,1904],[646,1852],[517,1799],[544,1601],[539,1454],[543,1297],[581,1254],[562,1150],[490,1098],[461,934],[450,733],[417,642],[363,510]])
const campusBlocks=[
 // The glazier's wing of the first classroom building faces the water garden.
 ['聚贤楼',0,0,56,20,6,'admin'],
 ['临池教学楼',-82,-2,83,15.6,6,'glass'],
 ['圆梦楼',-81.6,-66.2,84.6,15.8,6,'twin',Math.PI],
 ['后排教学楼',-83,-133,88.6,16.4,6,'gallery'],
 ['校史馆',-81,55.4,84,13.2,2,'archive'],
 ['临场楼',-77.9,79,74.3,14.8,5,'field'],
 ['西侧教学楼',69,28.9,69,16.6,5,'west'],
 ['北侧教学楼',72,65,66,13.8,5,'north'],
 ['综合楼',68.4,89.5,71,13.3,4,'office'],
 ['图书馆',67,-21.4,59,15.4,5,'books'],
 ['实验楼',68.5,-59.3,59.5,24.3,4,'lab'],
 ['第一食堂',4.4,-63,54.2,35.5,2,'food'],
 ['第二食堂',13.6,-128.5,55.4,33.2,3,'canteen'],
 ['西一公寓',48.6,-188.5,80.7,13.6,6,'dorm'],
 ['西二公寓',47.4,-217.8,76.5,14.1,6,'dorm'],
 ['高三宿舍',51.8,-258,86.8,15.4,6,'market'],
 ['东侧宿舍',-79.1,-224.8,83.5,15.6,6,'eastDorm'],
 ['体育馆',-67.4,-300.7,36.8,87,2,'gym']
].map(([name,x,z,w,d,n,type,rot=0])=>({name,x,z,w,d,n,type,rot}))
const housing=[]
for(let [u,v,w,d,angle,n] of [
[1008,811,122,29,-6,6],[1012,865,125,29,-5,6],[1015,921,126,28,-5,6],[1019,986,126,29,-5,6],[1025,1039,121,28,-5,6],[1030,1085,135,29,-5,6],[1032,1131,126,27,-5,5],
[1163,871,139,29,6,5],[1159,921,139,30,6,5],[1151,973,140,29,6,5],[1147,1027,136,29,5,5],[1157,1084,101,28,5,5],
[1302,882,126,25,-6,5],[1299,940,119,28,-6,5],[1274,1067,109,26,-6,4]]){
 let [x,z]=surveyPoint(u,v)
 housing.push({name:'家属区',x,z,w:w*.514,d:d*.514,n,type:'housing',rot:-(angle+5)*Math.PI/180})
}
const allPlots=[...campusBlocks,...housing]
const sportsCourts=[
  ...[0,1,2].map(i=>({x:-302.8-16.55*i,z:76.4-7.59*i,w:15.9,d:28,rot:-.419,kind:0,level:0})),
  {x:-300.2,z:99.5,w:15.4,d:27,rot:-.419,kind:1,level:0},
  {x:-16.65,z:-308.4,w:15.3,d:30,rot:-.058,kind:2,level:4},
  {x:-33.55,z:-309.4,w:15.3,d:30,rot:-.058,kind:2,level:4}]
const drives=[
 [12,[[0,282],[0,238],[0,196],[0,171],[0,132],[0,48],[-3,38],[-15,33],[-34,33]]],
 [8,[[-34.6,114],[-34.6,82],[-34.6,31],[-34.6,-105],[-34.6,-169],[-33.4,-205],[-33.4,-244]]],
 [7,[[31.1,114],[31.1,27],[31.1,-36],[32.7,-91],[49,-110],[48,-161],[4,-171]]],
 [8,[[-37,-166],[-33,-196],[-30,-237],[-16,-246],[1,-246],[1,-352]]],
 [7,[[1,-246],[2,-208],[2,-170],[-18,-158],[-21,-125],[-25,-88],[-34.6,-83]]],
 [8,[[-126,97],[-109,101],[-60,113],[-37,124],[0,132],[44,130],[112,112]]],
 [6,[[-335,32],[-270,41],[-208,56],[-135,79],[-111,99]]],
 [6,[[-129,78],[-129,-23],[-131,-141],[-121,-165],[-125,-208],[-123,-244]]],
 [7,[[108,108],[109,23],[101,-39],[103,-70],[82,-128],[89,-182],[94,-259]]],
 [4.5,[[31,78.8],[106,78.8]]],[6,[[33,48],[103,47]]],[6,[[30,6],[105,6]]],
 [9,[[-36,-31],[7,-31],[100,-36]]],[7,[[-36,-89],[30,-89],[92,-92]]],
 [6,[[-127,-154],[-35,-154],[45,-154]]],
 [6,[[-125,-202],[93,-202]]],[7,[[-123,-242],[97,-242]]],
 [7,[[-119,-41],[-192,-47],[-273,-52],[-341,-55]]],
 [5,[[-201,55],[-197,-129]]],[5,[[-284,38],[-272,-88]]],
 [6,[[-342,35],[-345,-89],[-270,-97],[-200,-105]]],
 [7,[[-109,-350],[-51,-366],[1,-352],[95,-319]]]
]
const plazas=[
 [0,254,87,47],[0,195,39,87],[0,150,51,35],[0,131,75,17],
 [0,29,66,38],[-24,32,35,31],[-82,27,90,39],[-82,68,88,9],
 [-82,-33.9,89,48.5],[-82,-99.1,91,51.9],[-81,-149.3,91,17.4],
 [68.3,77.62,73.7,10.9],[66,47.2,70,21],[68,6.5,73,29],[66,-39,72,16],[3,-31,62,41],
 [4.5,-89.4,52,19],[11,-154,66,14],[-76,-199,94,34],[48,-202,86,16],
 [50,-237,88,24],[-25,-267,45,44],[-26,-308,41,47],[50,-281,86,30],
 [-75,-244,98,23]]
const pond={x:-81,z:28,rx:24,rz:12}
const mapBounds={x:-391,z:-528,w:613,d:944}
function inPoly(x,z,pts){
 let inside=false
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
 const [u,v]=pts[i],[p,q]=pts[j]
 if((v>z)!==(q>z)&&x<(p-u)*(z-v)/(q-v)+u)inside=!inside}
 return inside
}
function terrainY(x,z){
 let lower=4*Math.max(0,Math.min(1,(-z-154)/29))
 let high=Math.max(0,Math.min(1,(-z-270)/76))
 let counter=Math.max(0,Math.min(1,(x+7.2)/5.3))
 let field=Math.max(0,Math.min(1,(-z-351+.38*x)/9))
 return lower+10*Math.max(high*counter,field)
}

'use strict';
const $=id=>document.getElementById(id),V=T.Vector3,PI=Math.PI,TAU=2*PI,clamp=(v,m,M)=>Math.min(M,Math.max(m,v)),mix=(a,b,f)=>a+(b-a)*f
let seed=195609
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const R=(a=0,b=1)=>mix(a,b,rand()),choose=a=>a[Math.floor(rand()*a.length)]
const touch=true, compactPhone=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||6)<=4||Math.min(screen.width,screen.height)<=375
const renderer=new T.WebGLRenderer({canvas:$('game'),antialias:!compactPhone,powerPreference:'high-performance',alpha:false})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=compactPhone?T.PCFShadowMap:T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.127,2450)
let resolution=Math.min(devicePixelRatio,1.65,Math.sqrt((compactPhone?870000:1510000)/innerWidth/innerHeight)),quality=1
// Keep one WebGL surface through orientation changes. Resizing a presented
// canvas can temporarily detach its compositing layer in some WebKit builds.
const surfaceEdge=Math.min(compactPhone?1024:1408,Math.ceil(Math.max(screen.width,screen.height,innerWidth,innerHeight)*1.65))
const screenCrop={width:0,height:0}
let backdropFrame=0
renderer.setSize(surfaceEdge,surfaceEdge,false)
renderer.setScissorTest(true)
function resize(){
 const w=Math.max(innerWidth,1),h=Math.max(innerHeight,1)
 camera.aspect=w/h
 camera.fov=clamp(54+Math.max(0,1.34-camera.aspect)*25,54,78)
 camera.updateProjectionMatrix()
 const scale=Math.min(resolution*quality,surfaceEdge/Math.max(w,h))
 const sx=screenCrop.width=Math.max(1,Math.round(w*scale))
 const sy=screenCrop.height=Math.max(1,Math.round(h*scale))
 const game=renderer.domElement
 game.style.width=(surfaceEdge*w/sx)+'px';game.style.height=(surfaceEdge*h/sy)+'px'
 renderer.setViewport(0,surfaceEdge-sy,sx,sy)
 renderer.setScissor(0,surfaceEdge-sy,sx,sy)
 renderer.setScissorTest(true)
 // The simulation pauses in a sheet, but its background must cover a rotated screen.
 if(window.ready&&modal){
  cancelAnimationFrame(backdropFrame)
  backdropFrame=requestAnimationFrame(()=>{
   if(!document.hidden&&modal&&!renderer.getContext().isContextLost()){
    camera.updateMatrixWorld();visibility();renderer.render(scene,camera)
   }
  })
 }
}
function captureFrame(){
 const {width,height}=screenCrop,out=document.createElement('canvas')
 out.width=width;out.height=height
 out.getContext('2d',{alpha:false}).drawImage(renderer.domElement,0,0,width,height,0,0,width,height)
 return out
}

resize()
const sun=new T.DirectionalLight(0xfff1d4,2.12), hemi=new T.HemisphereLight(0xe0f2ff,0xffdecc,1.73)
scene.add(sun,hemi,sun.target)
scene.fog=new T.FogExp2(0xc3e5f7,.00428)
sun.castShadow=true
sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,compactPhone?1536:2048))
Object.assign(sun.shadow.camera,{left:-435,right:435,top:448,bottom:-448,near:3,far:1590})
sun.shadow.normalBias=.054;sun.shadow.bias=-.000098;sun.shadow.radius=1.8
sun.shadow.camera.updateProjectionMatrix()
const skyNoise=(()=>{
 let a=new Uint8Array(256*256),v=842383
 for(let i=0;i<a.length;i++){v=(Math.imul(v,1664525)+1013904223)>>>0;a[i]=v>>>24}
 let tex=new T.DataTexture(a,256,256,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex
})()
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{noiseSky:{value:skyNoise},zen:{value:new T.Color()},low:{value:new T.Color()},sun:{value:new V()},haze:{value:new T.Color()},stars:{value:0}},
vertexShader:'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
fragmentShader:`varying vec3 d; uniform vec3 zen,low,sun,haze; uniform float stars;uniform sampler2D noiseSky;
void main(){
vec3 dir=normalize(d); float h=max(0.,dir.y);
vec3 col=mix(low,zen,1.-exp(-5.55*h));
float q=clamp(dot(dir,sun),0.,1.);
col+=haze*(0.5*pow(q,12.)+1.1*pow(q,300.)+1.55*smoothstep(.99942,.99968,q));
vec2 cloudUV=dir.xz/(.1+h)*vec2(.0088,.0145);
float atten=smoothstep(.018,.24,h)*(1.-.94*stars);
float cloud=texture2D(noiseSky,cloudUV).r*.44+texture2D(noiseSky,cloudUV*2.6).r*.26+texture2D(noiseSky,cloudUV*5.55).r*.16+texture2D(noiseSky,cloudUV*12.).r*.09+texture2D(noiseSky,cloudUV*26.).r*.05;
col=mix(col,mix(low,vec3(1.,.985,.965),.74)*( .84+.21*cloud),smoothstep(.54,.765,cloud)*atten*.84);
vec2 st=dir.xz/(h+.12)*150.;
float k=fract(sin(dot(floor(st),vec2(17.372,19.423)))*3434.7);
col+=vec3(stars*step(.994,k)*max(0.,1.-length(fract(st)-.5)*6.)*smoothstep(0.,.32,h));
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
const sky=new T.Mesh(new T.SphereGeometry(1980,36,22),skyMat);sky.renderOrder=-10;scene.add(sky)
function canvas(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function tex(c){let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
function repeatMap(c,x=1,y=1){let m=tex(c);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(x,y);return m}
const cache={},mats=new Map(),batches=new Map(),staticGroup=new T.Group()
let buildLot=null,lotSnap=null,suppressLotCapture=false
scene.add(staticGroup)
const lampMat=new T.MeshBasicMaterial({color:0xfff9db}),glassLight=new T.MeshLambertMaterial({color:0xffffff})
const geo={box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(.5,.5,1,12),pole:new T.CylinderGeometry(.5,.5,1,7),round:new T.CylinderGeometry(.5,.5,1,48),cone:new T.CylinderGeometry(.03,.5,1,9),ball:new T.SphereGeometry(.5,16,12),oval:new T.SphereGeometry(.5,10,7),bush:new T.IcosahedronGeometry(.5,0),bud:new T.DodecahedronGeometry(.5,0),leaf:new T.IcosahedronGeometry(.5,1),plane:new T.PlaneGeometry(1,1),ring:new T.TorusGeometry(.46,.04,6,28),tube:new T.TorusGeometry(.48,.02,5,36)}
const mat=(color,props={})=>new T.MeshLambertMaterial({color,...props})
function colorMat(c){if(c?.isMaterial)return c;if(!mats.has(c))mats.set(c,mat(c));return mats.get(c)}
const plain=mat(0xffffff),dummy=new T.Object3D(),C=new T.Color()
let parent=null,placement=null,placementMatrix=new T.Matrix4()
const lightLocations=[]
function placed(x,y,z,rot,fn){
 let p=placement,pm=placementMatrix
 placement={x,y,z,rot};placementMatrix=new T.Matrix4().makeRotationY(rot).setPosition(x,y,z)
 try{fn()}finally{placement=p;placementMatrix=pm}
}
function placeOf(x,y,z){
 if(!placement)return [x,y,z]
 let [px,pz]=fromLocal(placement,x,z)
 return [px,placement.y+y,pz]
}
function shape(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,shade=true){
let g=typeof kind==='string'?geo[kind]:kind
if(parent){
let m=new T.Mesh(g,colorMat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz,'YXZ');m.castShadow=false;m.receiveShadow=true;parent.add(m);return m
}
let material=c?.isMaterial?c:g.userData.paint||plain
let id=[g.id,material.id,+shade].join('/')
let b=batches.get(id)
if(!b){b={g,material,a:[],tint:[],shade};batches.set(id,b)}
dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();if(placement)dummy.matrix.premultiply(placementMatrix)
b.a.push(...dummy.matrix.elements);if(material===plain||material.userData.tint){C.set(c);b.tint.push(C.r,C.g,C.b)}
}
function flush(){
for(let [key,b] of batches.entries()){
let {g,material,a,tint,shade}=b
let mesh=new T.InstancedMesh(g,material,a.length/16)
mesh.instanceMatrix.array.set(a)
if(tint.length)mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tint),3)
mesh.castShadow=shade&&!material.transparent;mesh.receiveShadow=!material.transparent;mesh.computeBoundingSphere();staticGroup.add(mesh);b.mesh=mesh
// 记录当前建筑在这次 flush 中生成的实例区间（用于之后整栋隐藏/恢复）
if(buildLot&&!suppressLotCapture){
 const st=lotSnap&&lotSnap.has(key)?lotSnap.get(key):0,en=b.a.length/16
 if(en>st)buildLot._parts.push({mesh,start:st,end:en})
 if(buildLot._flushedKeys)buildLot._flushedKeys.add(key)
}
}batches.clear()
}
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const box=(...p)=>shape('box',...p),oval=(...p)=>shape('oval',...p),ball=(...p)=>shape('ball',...p)
const cyl=(x,y,z,d,h,c,n='cyl',rx=0,rz=0)=>shape(n,x,y,z,d,h,d,c,rx,0,rz)
const flat=(x,y,z,w,d,c,rot=0)=>shape('plane',x,y,z,w,d,1,c,-PI/2,rot,0,false)
function bar(a,b,r,c,k='pole'){
let vec=new V(...b).sub(new V(...a)),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),vec.clone().normalize()),'YXZ')
return shape(k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,vec.length(),r,c,e.x,e.y,e.z)
}
function face(x,y,z,w,h,c,rot=0){return shape('plane',x,y,z,w,h,1,c,0,rot,0,false)}
function label(str,x,y,z,w,h,col='#fff7df',bg=null,rot=0,font='KaiTi,STKaiti,serif',vertical=false){
let key=[str,col,bg,font,vertical,w/h].join(';')
let m=cache[key]
if(!m){
let a=Math.min(1550,Math.max(256,140*str.length)),b=Math.max(72,Math.round(a/Math.max(1,w/h)))
if(vertical){a=162;b=1550}
let t=tex(canvas(a,b,(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}
g.textAlign='center';g.textBaseline='middle';g.fillStyle=col
let s=Math.min(vertical?W:H,(vertical?H:W)/str.length)*.9
g.font='bold '+s+'px '+font;g.shadowColor='rgba(31,26,24,.33)';g.shadowBlur=2;g.shadowOffsetY=2
;[...str].forEach((l,i)=>g.fillText(l,vertical?W/2:W*(i+.5)/str.length,vertical?H*(i+.52)/str.length:H*.524))
}))
m=cache[key]=mat(0xffffff,{map:t,alphaTest:.28,transparent:false,side:T.DoubleSide})
}
return face(x,y,z,w,h,m,rot)
}
let shadowTexture=tex(canvas(128,128,(g,w,h)=>{let gradient=g.createRadialGradient(64,64,3,64,64,64);gradient.addColorStop(0,'rgba(30,34,52,0.45)');gradient.addColorStop(.52,'rgba(30,40,53,0.28)');gradient.addColorStop(1,'rgba(20,30,45,0)');g.fillStyle=gradient;g.fillRect(0,0,w,h)}))
const shadowMat=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
function blob(x,z,w,d,y=.062){return flat(x,y,z,w,d,shadowMat)}
function grain(base,tile=0,intensity=10,type=0){
return canvas(512,512,(g,w,h)=>{
g.fillStyle=base;g.fillRect(0,0,w,h)
if(tile){let step=w/tile
for(let i=0;i<tile;i++)for(let j=0;j<tile;j++){
g.fillStyle='rgba('+(rand()<.5?'242,245,255':'77,62,58')+','+R(.01,.085)+')'
g.fillRect(i*step,j*step,step,step)
g.strokeStyle='rgba(61,58,61,.24)';g.lineWidth=type?2.2:1.2;g.strokeRect(i*step,j*step,step,step)
g.strokeStyle='rgba(255,255,250,.45)';g.lineWidth=1;g.strokeRect(i*step+1.25,j*step+1.25,step-2.5,step-2.5)
}}
let id=g.getImageData(0,0,w,h)
for(let i=0;i<id.data.length;i+=4){let t=R(-intensity,intensity);for(let k=0;k<3;k++)id.data[i+k]+=t}
g.putImageData(id,0,0)
})
}
const tileTex=grain('#c9c5ba',8),grassTex=grain('#84a355',0,15),roadTex=grain('#808992',0,11),stoneTex=grain('#e1d2b8',0,14),wallTex=grain('#aebac3',8,4,1)
function surface(c,w,d,unit){let k=[c===tileTex?1:c===grassTex?2:c===roadTex?3:4,w,d,unit]
return cache[k]??=mat(0xffffff,{map:repeatMap(c,w/unit,d/unit)})}
const obstacles=[],ways=[],lots=[],parked=[],dayWindows=[]
function solid(x,z,w,d,h=3,cam=true){let [px,py,pz]=placeOf(x,0,z),rot=placement?.rot||0;obstacles.push({x:px,z:pz,a:w/2,b:d/2,h:h+py,cam,rot,co:Math.cos(rot),si:Math.sin(rot),lot:buildLot||undefined})}
function ground(type,x,z,w,d,y,unit,save=true){
let c=type==='grass'?grassTex:type==='tile'?tileTex:roadTex
flat(x,y,z,w,d,surface(c,w,d,unit||8))
if(save)ways.push({x,z,w,d,type})
}
function road(x,z,w,d){ground('road',x,z,w,d,.008,6);if(w>22&&d>22)return
let vert=d>w,len=vert?d:w
for(let k=-len/2+3;k<len/2;k+=6)flat(x+(vert?0:k),.018,z+(vert?k:0),vert?.13:2.7,vert?2.7:.13,0xfff6d2)}
const dayPresets=[
['晴日',0x2786cf,0xc3e6fa,0xffefd5,0xfff4e5,2.29,0xd6eaff,0xe4d5bd,1.58,-268,352,177,0xcce6f4],
['晚霞',0x7567bd,0xffc99d,0xff9c4d,0xffcb86,2.55,0xffcecf,0xd49a96,1.58,335,148,-275,0xf0beac],
['夜晚',0x0c1b42,0x3c6691,0x4d6291,0x9cc8ff,1.04,0x889ac8,0xa59ac8,.9,-230,285,-210,0x345477]]
let period=0
function timeSet(i){
period=i
const [title,zen,low,haze,a,b,c,d,e,x,y,z,f]=dayPresets[i]
sun.color.set(a);sun.intensity=b;sun.target.position.set(-71,0,-65);sun.position.set(x*1.83-71,y*1.83,z*1.83-65);hemi.color.set(c);hemi.groundColor.set(d);hemi.intensity=e
scene.fog.color.set(f);scene.fog.density=i===2?.0048:.00323
let u=skyMat.uniforms;u.zen.value.set(zen);u.low.value.set(low);u.haze.value.set(haze);u.sun.value.copy(sun.position).sub(sun.target.position).normalize();u.stars.value=i===2?.94:0
lampMat.color.set(i===0?0xfffdf0:0xffda82)
cloudMat.color.set([0xe2f3ff,0xffc7a8,0x303e66][i])
for(let m of dayWindows)m.emissive.set(i===2?0xffab4c:i===1?0x5c4020:0x000000).multiplyScalar(.53)
renderer.shadowMap.needsUpdate=true
$('timeName').innerText=title
$('time').setAttribute('aria-label',title+'，点击切换时段')
$('timeIcon').innerHTML=icon(['sun','sunset','moon'][i])
}
const cloudMat=new T.MeshBasicMaterial({color:0xfffdfa,fog:false})

// Dappled, lobed crowns with outer sprays of small leaves for the trees
// seen from street level. The canopy remains solid when viewed from above.
const branchForm=(()=>{
 let state=962157
 const noise=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const makeVolume=detail=>{
  let g=new T.IcosahedronGeometry(.5,detail),p=g.attributes.position,tint=[]
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   let v=.116*Math.sin(x*13.1+z*7.6)*Math.cos(y*17.3-z*4.5)+.07*Math.sin(z*18.3+y*14.98+x*7.76)
   let shade=.894+y*.657+v*.829
   p.setXYZ(i,x*(.952+v),y*(.93+v),z*(.957+v))
   tint.push(shade*(.9+y*.14),shade,shade*(1.04-y*.21))
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.computeVertexNormals()
  let m=mat(0xffffff,{vertexColors:true});m.userData.tint=true
  m.onBeforeCompile=shader=>{
   shader.uniforms.barkNoise={value:skyNoise}
   shader.vertexShader='varying vec3 canopyP;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   canopyP=(instanceMatrix*vec4(transformed,1.)).xyz;`)
   shader.fragmentShader='uniform sampler2D barkNoise; varying vec3 canopyP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=canopyP.xz+vec2(canopyP.y*.72,-canopyP.y*.47);
   float n=texture2D(barkNoise,p*.008).r*.567+texture2D(barkNoise,p*.025).r*.29+texture2D(barkNoise,p*.061).r*.143;
   diffuseColor.rgb*=.393+n*1.126;`)
  }
  g.userData.paint=m
  return g
 }
 let leafImage=canvas(512,512,(g,w,h)=>{
  function twig(x,y,a,length,count){
   let ex=x+Math.cos(a)*length,ey=y+Math.sin(a)*length
   g.strokeStyle='#86795a';g.lineWidth=count>2?2.7:1.46;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke()
   if(count){
    for(let j=-1;j<=1;j++){
     let s=.9-noise()*.352
     twig(mix(x,ex,s),mix(y,ey,s),a+j*(.32+.48*noise())+noise()*.49-.245,length*(.51+.248*noise()),count-1)}
   }else{
    for(let j=0;j<12;j++){
     let b=noise()*TAU,rr=noise()*22.3,cx=ex+Math.cos(b)*rr,cy=ey+Math.sin(b)*rr
     if((cx-256)**2+(cy-256)**2>59430)continue
     g.fillStyle=['#bac395','#e0e6b0','#becf9d','#edf1cc','#adbf94','#f8f6e4'][Math.floor(noise()*6)]
     g.beginPath();g.ellipse(cx,cy,5.6+noise()*7.6,2.4+noise()*3.2,b+.34,0,TAU);g.fill()}
   }
  }
  for(let j=0;j<17;j++)twig(256,256,j*TAU/17+.12*noise(),86+noise()*42,3)
 })
 let map=tex(leafImage)
 map.anisotropy=2
 let m=mat(0xffffff,{map,alphaTest:.38,side:T.DoubleSide,alphaToCoverage:true,vertexColors:true})
 m.userData.tint=true;m.userData.foliage=true
 const spray=new T.BufferGeometry(),vs=[],uv=[],idx=[],color=[]
 for(let j=0;j<7;j++){
  let a=j*2.398,k=Math.cos(a),s=Math.sin(a),b=j===4?1.22:(j%2?.34+.11*j:-.31-.071*j),len=.498
  for(let [i,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   vs.push(k*i*len+s*(Math.sin(b)*q*len+.209),q*len*Math.cos(b),s*i*len-k*(Math.sin(b)*q*len+.09))
   uv.push(i*.5+.5,q*.5+.5);let col=q>0?1.63:.623;color.push(col*(q>0?1.15:.85),col,col*(q>0?.89:1.1))}
  let n=j*4;idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 spray.setAttribute('position',new T.Float32BufferAttribute(vs,3));spray.setAttribute('uv',new T.Float32BufferAttribute(uv,2));spray.setAttribute('color',new T.Float32BufferAttribute(color,3))
 spray.setIndex(idx);spray.computeVertexNormals();spray.userData.paint=m
 return {volume:makeVolume(compactPhone?1:2),bough:makeVolume(1),spray}
})()
function treeCrown(x,y,z,w,h,d,c,rx,ry,rz,low=false){
 let volume=low?branchForm.bough:branchForm.volume
 shape(volume,x,y,z,w*.799,h*.791,d*.808,c,rx,ry,rz)
 shape(branchForm.spray,x,y,z,w*1.355,h*1.36,d*1.37,c,rx,ry,rz,false)
}

function wall(x,z,w,d){
box(x,.26,z,w,.53,d,0xaaa9a2);box(x,1.65,z,w,.075,d,0x355363)
let along=w>d,s=Math.max(w,d)
for(let i=0;i<=s;i+=.58){let p=i-s/2;let q=(i/.58+.001)%9<.1;let sz=q?.49:.057
box(x+(along?p:0),q?1:.98,z+(along?0:p),sz,q?2:1.36,sz,q?0xded9c7:0x365064,0,0,0,false)}}
function tree(x,z,s=1,kind=0,collide=true){
let trunk=choose([0x71503c,0x624534,0x815742]),h=s*R(3.4,4.6)
cyl(x,h*.5,z,.45*s,h,trunk,'pole');blob(x,z,6.5*s,5*s)
if(collide)solid(x,z,.56*s,.56*s,3,false)
if(kind===2){
for(let i=0;i<4;i++)shape('cone',x,h*.82+i*s*1.32,z,(4-i*.62)*s,s*(5-i*.46),(4-i*.62)*s,[0x215f50,0x2c7954,0x3c8c57,0x67a450][i],0,i)
return}
let pal=kind===1?[0xc55f74,0xee8095,0xff9ba5,0xffb2ba,0xffd1c8]:choose([[0x355a3c,0x547341,0x60864a,0x71974b,0x90a556],[0x215d47,0x337355,0x488559,0x649943,0x86aa54],[0x325e39,0x518238,0x678c44,0x729f4a,0x9cba5a]])
for(let j=0;j<7;j++){
let a=j*2.4+z,ox=Math.sin(a)*s*(j===6?0:R(1.12,2.3)),oz=Math.cos(a)*s*(j===6?0:R(1.1,2.23)),rr=R(3,4.4)*s
let cy=h+s*(j===6?2.55:R(.09,1.4))
if(j<5)bar([x,h*.5,z],[x+ox,cy,z+oz],.2*s,trunk)
treeCrown(x+ox,cy,z+oz,rr,rr*R(.77,1.21),rr,pal[j===6?4:j%4],R(-.3,.3),a,R(-.35,.35))
}
}
function hedge(x,z,w,d,h=.7,rose=false){
box(x,h*.46,z,w,h*.92,d,rose?0x843e46:0x427b3a)
let n=Math.ceil(Math.max(w,d)*1.12)
for(let i=0;i<n;i++){
let a=(i+.5)/n-.5,px=x+(w>d?w*a:R(-.3,.3)),pz=z+(w>d?R(-.3,.3):a*d)
shape('bush',px,h*.8,pz,1.45,R(.55,1.1)*h,1.3,choose(rose?[0xbb4156,0x9a4354,0xc96060]:[0x629f3f,0x81af3d,0x65a347,0x93bb4c]),0,i)
}}
function bed(x,z,w,d,blossom=false){
box(x,.1,z,w,.22,d,0xe5ddc8);box(x,.2,z,w-.4,.18,d-.4,0x82b448);solid(x,z,w,d,.4,false)
let along=w>d
hedge(x,z+d/2-.82,w-1.6,1,.67);hedge(x,z-d/2+.82,w-1.6,1,.62)
let n=Math.floor(Math.max(w,d)/7)
for(let j=0;j<n;j++){let a=(j+.5)/n-.5;tree(x+(along?w*a:0),z+(along?0:d*a),R(.82,1.14),blossom?1:0,false)}
if(blossom||z>70)for(let i=0;i<w*2;i++){
let px=x+R(-w*.5+.4,w*.5-.4);shape('bush',px,R(.64,.99),z+d/2-R(.25,1.28),.4,.33,.44,choose([0xff858b,0xffb353,0xfff5c3,0xff4c55]))}
}
function lamp(x,z,fancy=false){
lightLocations.push(new V(...placeOf(x,fancy?5.82:5.1,z)))
const post=fancy?0xf2ede0:0x2d545c,trim=fancy?0xb78a43:0x366974
cyl(x,2.45,z,.135,4.9,post);cyl(x,.45,z,.35,.9,trim);cyl(x,.96,z,.26,.25,trim)
if(fancy){
cyl(x,5,z,.34,1.7,trim);cyl(x,5.66,z,.49,.16,trim)
ball(x,6,z,.65,.74,.65,lampMat)
for(let j=0;j<5;j++){
let a=j*TAU/5,b=x+Math.cos(a),c=z+Math.sin(a)
bar([x,4.32,z],[b,4.95,c],.125,trim);cyl(b,5.1,c,.14,.46,trim)
ball(b,5.43,c,.54,.57,.54,lampMat)
}}
else{cyl(x,5.09,z,.48,.57,lampMat);cyl(x,5.46,z,.65,.27,trim,'cone')}
}
function bench(x,z,dir=1){
for(let i=-1;i<=1;i++)box(x,.48,z+i*.18,2.55,.09,.155,0xbc723e)
for(let i=0;i<3;i++)box(x,.7+i*.17,z-.29*dir,2.55,.135,.08,0xb56a35)
for(let p of [-.96,.96]){box(x+p,.27,z,.11,.49,.51,0x28414d);box(x+p,.7,z-.31*dir,.083,.81,.086,0x294751)}
solid(x,z,2.52,.6,1,false);blob(x,z,3,.89)}
function bike(x,z,c){
for(let s of [-1,1]){
let k=z+s*.58
shape('ring',x,.357,k,.68,.68,.7,0x263439,0,PI/2)
shape('tube',x,.357,k,.59,.59,.59,0xa3b7b7,0,PI/2)
for(let a=0;a<4;a++)bar([x,.36+.29*Math.cos(a*.785),k+.29*Math.sin(a*.785)],[x,.36-.29*Math.cos(a*.785),k-.29*Math.sin(a*.785)],.012,0x9ba6a8)
bar([x,.357,k],[x,.85,z+s*.28],.047,c);bar([x,.357,k],[x,.32,z],.04,c)
bar([x,.32,z],[x,.85,z+s*.28],.049,c)}
bar([x,.81,z-.26],[x,.81,z+.26],.05,c)
box(x,.92,z-.29,.17,.12,.33,0x2e393c);cyl(x,.93,z+.32,.042,.28,0x455861);box(x,1.05,z+.32,.59,.055,.06,0x233236)
box(x,.91,z+.62,.34,.24,.23,0x455861);blob(x,z,.78,2.5)
}
function rack(x,z){
for(let i=0;i<14;i++)bike(x-6.47+i,z+R(-.22,.27),choose([0xe9b54f,0x3f7da8,0xd45753,0x43948d,0xeeeeef]))
for(let i of [-7,0,7])cyl(x+i,1.42,z-1.06,.106,2.84,slate)
box(x,2.76,z,15.73,.163,3.94,0x468397,-.08);solid(x,z,15,2.4,2.9)
}
function notice(x,z,title){
for(let u of [-2.35,2.35])cyl(x+u,1.45,z,.123,2.9,0x344f5a)
box(x,1.69,z,5.05,1.94,.22,0x276468);box(x,2.84,z,5.49,.23,.81,0x354858)
label(title,x,2.42,z+.13,3.85,.4,'#ffedce')
for(let i=0;i<5;i++){
let px=x+(i-2)*.94
box(px,1.53,z+.129,.86,1.2,.04,white)
box(px,1.88,z+.16,.74,.28,.02,choose([0xd97252,0xe0a63b,0x4e969b]))
for(let j=0;j<6;j++)box(px,1.61-j*.12,z+.16,.63,.035,.02,0x8e9ea0)}
solid(x,z,5,.37,2.9)}
const windowTypes=[]
for(let j=0;j<4;j++){
let t=tex(canvas(512,256,(g,w,h)=>{
let grad=g.createLinearGradient(0,0,91,256)
grad.addColorStop(0,['#37627a','#467084','#264b5d','#497488'][j]);grad.addColorStop(.55,['#7eacc3','#5788a2','#476981','#6094ac'][j]);grad.addColorStop(1,'#a9c4ce')
g.fillStyle=grad;g.fillRect(0,0,w,h)
for(let i=0;i<4;i++){
g.fillStyle='rgba(21,46,61,.23)';g.fillRect(i*128,0,128,R(30,92))
if(rand()<.4){g.fillStyle='#bccaca';g.fillRect(i*128+3,10,114,R(110,230));g.fillStyle='#9fb2bb';for(let k=0;k<7;k++)g.fillRect(i*128+k*16+12,10,3,140)}
}
g.fillStyle='#ffffff16';g.beginPath();g.moveTo(180,0);g.lineTo(305,0);g.lineTo(145,h);g.lineTo(20,h);g.fill()
g.fillStyle='#e9efeb';g.fillRect(0,62,w,7)
for(let i=0;i<5;i++)g.fillRect(i*126,0,8,h)
g.lineWidth=15;g.strokeStyle='#e9efeb';g.strokeRect(0,0,w,h)
g.lineWidth=5;g.strokeStyle='#566a71';g.strokeRect(0,0,w,h)
}))
let m=mat(0xffffff,{map:t});windowTypes.push(m);dayWindows.push(m)
}
const glass=()=>choose(windowTypes),cream=0xeee7d5,white=0xf3f1ea,slate=0x415465,brick=0xbf5b3c

// Parked vehicles share their profiled meshes. Each section is a transverse
// cross-section through a bonnet, windscreen, roof or boot.
function chassis(sections){
 const vertices=[],idx=[]
 for(let [z,w,b,h,k=.06] of sections){
  let j=vertices.length/3,m=Math.min(w*.17,.091,(h-b)*.28)
  for(let [x,y] of [[-w+m,b],[w-m,b],[w,b+m],[w,h-m],[w-k,h],[-w+k,h],[-w,h-m],[-w,b+m]])vertices.push(x,y,z)
  if(j)for(let k=0;k<8;k++){
   let a=j-8+k,b=j-8+(k+1)%8
   idx.push(a,b,b+8,a,b+8,a+8)}
 }
 let j=vertices.length/3-8
 for(let k=1;k<7;k++)idx.push(0,k+1,k,j,j+k,j+k+1)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx)
 let facets=g.toNonIndexed();facets.computeVertexNormals();return facets
}
const sedanBody=chassis([[-2.16,.751,.381,.78],[-2.065,.887,.298,.869],[-1.681,.925,.272,.946],[-.86,.934,.242,.934],[.87,.925,.244,.901],[1.51,.923,.267,.864],[1.988,.864,.31,.774],[2.18,.733,.361,.698]])
const sedanGlass=chassis([[-1.61,.821,.886,.929],[-.973,.843,.889,1.368,.12],[-.625,.844,.883,1.469,.131],[.223,.84,.859,1.452,.13],[.56,.831,.852,1.336,.115],[1.216,.806,.852,.907]])
const sedanRoof=chassis([[-.984,.674,1.331,1.39],[-.681,.727,1.421,1.506],[-.43,.735,1.444,1.528],[.321,.721,1.388,1.486],[.567,.681,1.295,1.388]])
const suvGlass=chassis([[-1.98,.808,.805,1.293,.079],[-1.72,.857,.83,1.558,.113],[-1.358,.855,.835,1.629,.104],[.373,.841,.829,1.589,.111],[.677,.821,.844,1.468,.108],[1.237,.803,.854,.928]])
const suvRoof=chassis([[-1.896,.728,1.456,1.528],[-1.42,.763,1.572,1.677],[.305,.754,1.549,1.643],[.679,.68,1.435,1.517]])
function car(x,z,c){
 const suv=Math.sin(x*819+z*1.1+(placement?.z||0))>.376
 const ice=0x344a59,rim=0xc2c8ca,dark=0x28323a,light=0xf9eed1
 shape(sedanBody,x,0,z,1,1,1,c)
 shape(suv?suvGlass:sedanGlass,x,0,z,1,1,1,ice)
 shape(suv?suvRoof:sedanRoof,x,0,z,1,1,1,c)
 box(x,.442,z+2.152,1.288,.164,.083,dark)
 box(x,.58,z+2.168,.775,.114,.071,dark)
 for(let i of [-1,1]){
  box(x,.604,z+i*2.18,.438,.153,.037,0x295882)
  box(x,.368,z+i*2.131,1.437,.058,.061,0x767e7c)
  box(x+i*.642,.675,z+2.071,.449,.149,.194,light,-.07,-i*.368)
  box(x+i*.657,.74,z-2.105,.443,.188,.159,0x9d2524,.044,i*.324)
  box(x+i*.664,.756,z-2.184,.231,.054,.041,0xec9944,0,i*.25)
  box(x+i*.876,.888,z-.135,.056,.061,2.36,0x66737a)
  box(x+i*.895,.322,z,.076,.096,2.97,dark)
  box(x+i*.872,.788,z+.362,.042,.046,.233,rim)
  box(x+i*.874,.809,z-.714,.042,.044,.225,rim)
  box(x+i*.94,1.029,z+.769,.228,.133,.186,c,0,-i*.21)
  box(x+i*.957,1.039,z+.694,.178,.091,.031,0x81949b,0,-i*.218)
  bar([x+i*.855,.917,z-.165],[x+i*.736,suv?1.635:1.494,z-.167],.089,dark,'box')
  bar([x+i*.824,.873,z+1.203],[x+i*.72,suv?1.517:1.4,z+(suv?.595:.466)],.089,c,'box')
  bar([x+i*.825,.89,z-(suv?1.94:1.573)],[x+i*.717,suv?1.597:1.417,z-(suv?1.646:.775)],.169,c,'box')
  if(suv){box(x+i*.609,1.693,z-.598,.05,.071,1.87,0x535a5d);box(x+i*.84,1.23,z-1.028,.047,.619,.106,dark)}
  for(let a of [1,-1]){
   let v=z+a*1.366
   cyl(x+i*.874,.383,v,.779,.141,dark,'cyl',0,PI/2)
   cyl(x+i*.887,.351,v,.702,.227,0x202930,'cyl',0,PI/2)
   cyl(x+i*1.005,.351,v,.456,.025,rim,'cyl',0,PI/2)
   cyl(x+i*1.022,.351,v,.32,.022,0x4c5760,'cyl',0,PI/2)
   cyl(x+i*1.041,.351,v,.173,.037,rim,'cyl',0,PI/2)
   for(let k=0;k<5;k++){let ang=k*TAU/5;box(x+i*1.034,.351+.121*Math.cos(ang),v+.121*Math.sin(ang),.024,.16,.048,rim,ang,0,0,false)}
  }
 }
 blob(x,z,3.36,6.72);solid(x,z,1.958,4.346,1.579)
}
const eBikeGlass=mat(0x99cdde,{transparent:true,opacity:.215,depthWrite:false,side:T.DoubleSide})
function eBike(x,z,body,covered=true){
 let dark=0x242e34,barColor=0x64747b,top=body===0x943f39?0x913c31:0x344449
 for(let s of [-1,1]){
  let v=z+s*.646
  cyl(x,.276,v,.523,.166,dark,'cyl',0,PI/2)
  cyl(x,.276,v,.339,.168,barColor,'cyl',0,PI/2)
  cyl(x,.276,v,.188,.211,0x38434b,'cyl',0,PI/2)
  bar([x,.267,v],[x,.667,z+s*.53],.073,0x536269)
  bar([x+.156*s,.61,z-.739],[x+.156*s,1.212,z-.82],.035,barColor)
  box(x+s*.292,1.158,z+.442,.178,.054,.062,dark)
  bar([x+s*.209,1.198,z+.454],[x+s*.353,1.423,z+.487],.017,dark)
  oval(x+s*.371,1.437,z+.491,.163,.106,.05,dark,0,-s*.36)
  oval(x+s*.367,1.434,z+.473,.137,.092,.033,0x9faeaf,0,-s*.36)}
 box(x,.316,z,.437,.133,.985,0x454c4f)
 oval(x,.544,z-.402,.518,.58,.909,body)
 oval(x,.819,z-.317,.516,.18,1.008,dark)
 box(x,.774,z-.857,.459,.144,.28,0x525c60)
 box(x,.552,z-.827,.344,.12,.076,0xbb3931)
 oval(x,.724,z+.539,.49,.956,.261,body,-.148)
 oval(x,1.114,z+.542,.539,.264,.236,body,-.136)
 oval(x,1.117,z+.656,.343,.155,.061,0xe9eed5)
 box(x,1.154,z+.436,.686,.074,.073,dark)
 if(covered){
  for(let s of [-1,1]){
   bar([x+.279*s,.903,z-.77],[x+.356*s,1.852,z-.724],.029,dark)
   bar([x+.312*s,1.004,z+.817],[x+.359*s,1.874,z+.54],.032,dark)}
  box(x,1.43,z+.686,.693,.925,.019,eBikeGlass,-.312,0,0,false)
  for(let k=-2;k<=2;k++)box(x,1.943-.021*k*k,z-.057+k*.339,.814,.047,.363,top,k*.127)
  box(x,1.626,z-.782,.712,.505,.051,top,-.069)}
 else{box(x,.952,z-.759,.494,.272,.29,dark);box(x,1.064,z-.762,.511,.094,.321,body)}
 blob(x,z,.998,2.326)
}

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

// Water garden, the two-level pavilion and the short arched footbridge.
const pondEdge=Array.from({length:92},(_,i)=>{
 let a=i*TAU/92,r=1+.086*Math.sin(3*a+.56)+.054*Math.cos(5*a)
 return [pond.x+pond.rx*r*Math.cos(a),pond.z+pond.rz*r*Math.sin(a)]
})
const pondMat=mat(0x87a980,{map:rippleMap,side:T.DoubleSide})
patch(pondEdge,.048,pondMat,14)
for(let i=0;i<92;i++){
 let [x,z]=pondEdge[i],[u,v]=pondEdge[(i+1)%92],a=Math.atan2(x-u,z-v),len=Math.hypot(x-u,z-v)
 box((x+u)*.5,.139,(z+v)*.5,.423,.308,len+.1,0xada790,0,a)
 if(x<-94||z>35.7||i%6<2){
 let k=R(.55,1.46)
 shape('bud',x,.26,z,k,.66*k,k,choose([0xb2aa96,0xc5bc9d,0x817a68,0x938975]),0,i,.23)
 if(i%3===1)shape('bud',x+.13,.52,z,k,1,k,choose([0x4d683a,0x55762d,0x76833c]))}
}
function palm(x,z,h=5.5){
 let lean=R(-.32,.34)
 bar([x,0,z],[x+lean,h,z],.369,0x796753)
 for(let i=0;i<16;i++)cyl(x+lean*i/16,h*i/16,z,.405,.088,0x64503c)
 for(let i=0;i<16;i++){
 let angle=i*2.399,c=Math.cos(angle),s=Math.sin(angle),r=R(1.56,2.94),lift=R(.51,1.76),col=choose([0x416b3f,0x455f2c,0x5d7b39,0x61914c])
 for(let k=0;k<3;k++){
 let a=k/3,b=(k+1)/3
 let y=f=>h+lift*Math.sin(f*2.66)-f*f*.86
 let p=[x+lean+c*r*a,y(a),z+s*r*a],q=[x+lean+c*r*b,y(b),z+s*r*b]
 bar(p,q,.066,col)
 let mid=(a+b)/2
 shape('bush',x+lean+c*r*mid,y(mid),z+s*r*mid,.79,.17,1.34,col,-Math.atan2(y(b)-y(a),r/3),PI/2-angle,.03,false)
 }}
 solid(x,z,.42,.4,3,false)
}
for(let x of [-66,-81,-88.92,-113])palm(x,11.6,R(4.3,6.7))
for(let [x,z] of [[-60.04,43.36],[-62.68,14.2],[-111,43],[-117,25],[-105,17.8],[-118,39]]){
 tree(x,z,.98,0);hedge(x,z,3.37,1.84,.69,z>35)}
for(let x=-115;x<-57;x+=6.1)shape('bud',x,.42,44.36,2.77,.961,1.88,choose([0x585e33,0x537235,0x793f36]),0,x)
function pavilion(x,z){
 cyl(x,.245,z,9.1,.52,0xe1d9bf,'pole')
 cyl(x,.514,z,8.53,.24,0xf5ede0,'pole')
 for(let i=0;i<6;i++){
 let a=i*TAU/6,u=x+3.3*Math.sin(a),v=z+3.3*Math.cos(a)
 cyl(u,2.64,v,.281,4.34,0x9d3626);cyl(u,.87,v,.423,.6,0xb1aea0)
 cyl(u,4.52,v,.464,.26,0x8c5434);solid(u,v,.32,.32,4.6)
 let next=[x+3.3*Math.sin(a+PI/3),z+3.3*Math.cos(a+PI/3)]
 for(let k of [4.22,4.37,4.69])bar([u,k,v],[next[0],k,next[1]],.183,k===4.37?0xe0b060:0x813930,'box')
 if(i!==2&&i!==4)for(let k of [.96,1.18,1.55])bar([u,k,v],[next[0],k,next[1]],.124,0x8c3328,'box')
 }
 cyl(x,5.21,z,4.72,1.84,0x9a3728,'pole')
 for(let j=0;j<2;j++){
 let base=4.72+j*2.03,r=j?4.13:5.56,h=j?2.69:1.68
 let vs=[],idx=[]
 function pt(i,k,l){let a=i*PI/3,b=a+PI/3,f=.018+.982*k
 return [x+mix(Math.sin(a),Math.sin(b),l)*f*r,base+(1-f)**2*h+.95*f**3*Math.pow(Math.abs(l*2-1),3),z+mix(Math.cos(a),Math.cos(b),l)*r*f]}
 for(let i=0;i<6;i++){
 for(let k=0;k<=7;k++)for(let l=0;l<=10;l++){
 let n=vs.length/3;vs.push(...pt(i,k/7,l/10))
 if(k&&l)idx.push(n-12,n-1,n,n-12,n,n-11)
 if(l===0&&k)bar(pt(i,(k-1)/7,0),pt(i,k/7,0),.153,0x985323)
 if(k===7&&l)bar(pt(i,1,(l-1)/10),pt(i,1,l/10),.155,0xe2a533)
 if(k>1&&l>0&&l<10){
  let u=pt(i,(k-1)/7,l/10),v=pt(i,k/7,l/10)
  u[1]+=.029;v[1]+=.029;bar(u,v,l%2?.061:.079,l%2?0xd38a16:0xf5bb3d,'pole')
 }}
 let tip=pt(i,1,0);oval(tip[0],tip[1]-.48,tip[2],.44,.61,.44,0xcf3b22);cyl(tip[0],tip[1]-.87,tip[2],.052,.25,0xefaf42)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(idx);g.computeVertexNormals()
 shape(g,0,0,0,1,1,1,mat(0xe7ab3e,{side:T.DoubleSide}))
 }
 cyl(x,9.76,z,.31,1.37,0xc78738,'cone');ball(x,10.34,z,.48,.53,.48,0xf0be60)
}
pavilion(-103,29)
const bridgeSpan={x:-96.90,z:18.435,rot:-PI/6}
function archRise(v){return .367+.033*v+1.065*(1-(v/7.981)**2)}
placed(bridgeSpan.x,0,bridgeSpan.z,bridgeSpan.rot,()=>{
 for(let i=0;i<=20;i++){
 let v=(i-10)*.761,y=archRise(v)
 box(0,y-.2,v,3.27,.41,.849,0xd9d4c6,Math.atan(.03342*v-.033))
 for(let s of [-1,1]){
 let x=s*1.51
 if(i%2===0){
 cyl(x,y+.48,v,.181,1.01,0xe3ded3)
 ball(x,y+1.03,v,.256,.275,.256,0xfcf6df)}
 if(i>0)for(let h of [.2,.72,.91])bar([x,y+h,v],[x,archRise(v-.761)+h,v-.761],.111,0xeee6d0,'box')}}
 for(let s of [-1,1])solid(1.5*s,0,.15,15.4,2.06,false)
})
const plazaSeal=tex(canvas(768,768,(g,w,h)=>{
 g.translate(w/2,h/2);g.fillStyle='#a9a79e';g.beginPath();g.arc(0,0,380,0,TAU);g.fill()
 for(let r of [366,339,325,285,253]){g.strokeStyle=r===366?'#686e70':'#e4ded0';g.lineWidth=r===366?19:6;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
 for(let i=0;i<24;i++){g.rotate(PI/12);g.fillStyle=i%2?'#9a4f42':'#d1c6ac';g.beginPath();g.moveTo(0,0);g.lineTo(27,124);g.lineTo(0,241);g.lineTo(-33,128);g.fill()}
 g.beginPath();g.arc(0,0,103,0,TAU);g.fillStyle='#985048';g.fill()
 g.fillStyle='#f4ddac';g.font='bold 131px KaiTi';g.textAlign='center';g.fillText('商',0,43)
}))
flat(-46.8,.023,27,16,16,mat(0xffffff,{map:plazaSeal,alphaTest:.29}))
flush()

function room(x,z,w,d,type){
let l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,school=type==='study',library=type==='books'
box(x,.014,z,w,.07,d,0xedd5ae);flat(x,.052,z,w,d,surface(tileTex,w,d,9));box(x,1.82,b,w,3.63,.23,cream)
solid(x,b,w,.3,4)
for(let side of [-1,1]){
box(x+side*w/2,1.8,z,.2,3.65,d,cream);solid(x+side*w/2,z,.25,d,4)
let ww=w/2-2.35,cx=x+side*(2.35+ww/2)
box(cx,.47,f,ww,.93,.33,cream);box(cx,3.38,f,ww,.62,.25,cream)
solid(cx,f,ww,.34,4)
for(let i=0;i<6;i++)box(cx+ww*(i/5-.5),1.98,f,.1,2.12,.22,white)
box(cx,2.42,f,ww,.11,.21,white)
}
for(let y of [0,1,2])for(let i=-1;i<=1;i++)box(x+i*5.2,3.52,z+4.1*(y-1),2.66,.073,.38,lampMat)
if(school){
box(x,1.89,b+.18,8,2.14,.14,slate)
label('今日课题　｜　我的校园',x,1.89,b+.275,7.72,1.91,'#fbf7dc','#285650')
label('好好学习　天天向上',x,3.17,b+.15,7.12,.42,'#ac2a29')
box(x,.557,b+2,2.64,1.07,.78,0xb6834c);box(x,1.12,b+2,2.77,.105,.93,0xd6a265);solid(x,b+2,2.72,.82,1.4,false)
}
if(!school){
label(library?'阅 览 室':x<0?'面食　　米饭　　小炒':'早餐　　热菜　　汤粥',x,2.56,b+.148,library?5:14,.89,'#fff3cc',library?'#23645a':'#aa4227')
box(x,.61,b+1,14,1.22,1.43,library?0xb37c43:0x9dabab);solid(x,b+1,14,1.43,1.22,false)
for(let i=-3;i<=3;i++){let u=x+i*1.9;box(u,1.29,b+1,1.62,.1,1.23,0xf5e7c7)
if(!library){cyl(u,1.46,b+1,.64,.21,0xc27b4c);cyl(u,1.6,b+1,.56,.078,0xffbd58)}
else for(let j=0;j<3;j++)box(u,1.4+j*.096,b+1,.58,.088,.44,choose([0x54838a,0xaf3c2d,0xdc9c42]))}}
for(let sx of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
let px=x+sx*(2.1+i*2.73),pz=z+j*3.29-3.42
if(library&&i===2){
box(px,1.31,pz,.8,2.54,3.36,0x81502e)
for(let k=0;k<4;k++){
for(let q=0;q<14;q++)box(px-sx*.115,.42+k*.58,pz+(q-6.5)*.215,.78,R(.26,.53),.19,choose([0xb4593e,0x337077,0x44699b,0xeabb59,0xfbe6bb]))
box(px-sx*.07,.14+k*.58,pz,.93,.07,3.33,0xcc9c60)}
solid(px,pz,.93,3.36,2.55);continue}
blob(px,pz+.29,2.91,2.21,.058)
box(px,.83,pz,1.87,.12,.84,school||library?0xd59b5a:0xf9eee4)
for(let s of [-1,1]){
box(px+.73*s,.45,pz,.09,.74,.58,0x52717a)
box(px+.46*s,.48,pz+.74,.71,.083,.65,0x52757a)
box(px+.46*s,.26,pz+.74,.47,.45,.38,slate)
box(px+.46*s,.72,pz+1,.69,.59,.12,0x467380)
if(school||library)box(px+.39*s,.91,pz,.44,.054,.35,choose([0xe5e3ce,0xf0b36e,0x93b6ba]))
else box(px+.42*s,.43,pz-.8,.68,.12,.58,0xee9742)
}
solid(px,pz+.1,1.87,1.65,1,false)
}}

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
// Roadside displays. Keep the artwork local and independent of the terrain RNG.
function displayPrint(kind){
 const staff=kind==='staff',upper=kind==='values',W=upper?1280:2048,H=upper?344:staff?656:720
 const paper=canvas(W,H,g=>{
  let state=92662
  const rnd=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function ovalAt(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
  function grad(x,y,a,b,...colors){
   const k=g.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>k.addColorStop(i/(colors.length-1),c));return k
  }
  function print(s,x,y,width,size,ink,family='KaiTi, STKaiti, Kaiti SC, serif'){
   const chars=Array.from(s)
   g.font='bold '+size+'px '+family;g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink
   chars.forEach((a,i)=>g.fillText(a,x+width*((i+.5)/chars.length-.5),y))
  }
  function ribbon(y,amp,c){
   g.fillStyle=c;g.beginPath();g.moveTo(0,y)
   g.bezierCurveTo(W*.26,y-amp,W*.64,y+amp*1.2,W,y-amp*.6)
   g.lineTo(W,H);g.lineTo(0,H);g.fill()
  }
  // At walking distance the unreadable fine print is represented by ink strokes.
  function columns(x,y,w,h,dy,ink){
   for(let j=0;j<h/dy-1;j++){
    let n=w*(j%6===5?.51+rnd()*.32:1)
    for(let a=0;a<n-dy*.5;a+=dy*.8){
     if(rnd()<.05)continue
     rect(x+a,y+j*dy,dy*.58,dy*(.25+.36*rnd()),ink)
     rect(x+a,y+j*dy+dy*.51,dy*.5,dy*.08,ink)
    }
   }
  }
  if(staff){
   rect(0,0,W,H,grad(0,0,W,0,'#af6229','#e7ae59','#9c471d','#c67531','#a34d21','#efbb70'))
   rect(9,9,W-18,H-18,'#ffdc8a')
   rect(14,14,W-28,H-28,'#fff9e9')
   rect(14,14,W-28,89,grad(0,0,W,0,'#efc388','#bf692e','#9b461e','#b45428','#e9af61'))
   for(const side of [0,1]){
    g.save();g.translate(side?W:0,0);g.scale(side?-1:1,1)
    for(let i=0;i<10;i++){
     g.strokeStyle='rgba(255,230,168,.64)';g.lineWidth=2;g.beginPath();g.moveTo(14,27+i*5)
     g.bezierCurveTo(158,2+i*7,235,160-i*4,519,54+i*4);g.stroke()
    }
    g.restore()
   }
   g.shadowColor='#713215';g.shadowBlur=3;g.shadowOffsetY=3
   print('商城高中名师风采榜',W/2,59,898,75,'#fff1af')
   g.shadowBlur=g.shadowOffsetY=0
   columns(36,139,201,451,13,'#756457')
   rect(252,123,2,460,'#ceaa7c')
   for(let j=0;j<3;j++)for(let i=0;i<25;i++){
    const x=270+i*70.2,y=119+j*159,cx=x+32,hair=['#302a2d','#453636','#302d2d','#5f5150'][Math.floor(rnd()*4)]
    const coat=['#253842','#51515a','#683239','#444857','#30485a','#383135'][Math.floor(rnd()*6)],long=rnd()<.44
    rect(x,y,64,152,'#ddc6a6');rect(x+1,y+1,62,150,'#fffcf2')
    rect(x+7,y+5,50,61,grad(x,y,x+25,y+63,'#915648','#bf8874','#efd0ad'))
    const skin=['#f3c298','#eab18a','#f4c7a0'][Math.floor(rnd()*3)]
    ovalAt(cx,y+(long?31:24),long?17:15,long?23:17,hair)
    rect(cx-6,y+35,12,15,skin);ovalAt(cx,y+28,12.6,15.6,skin)
    ovalAt(cx+(rnd()-.5)*6,y+15,12,5.6,hair)
    for(let s of [-1,1]){
     rect(cx+s*5-1.4,y+27,2.8,1.7,'#473532')
     if((i+3*j)%3===1){g.strokeStyle=hair;g.lineWidth=1.3;g.strokeRect(cx+s*5.7-4.3,y+24,8.6,6)}
    }
    rect(cx-3,y+36,6,1.2,'#a25b4a')
    g.beginPath();g.moveTo(x+8,y+66);g.quadraticCurveTo(x+8,y+45,cx,y+46);g.quadraticCurveTo(x+56,y+45,x+56,y+66);g.fillStyle=coat;g.fill()
    g.beginPath();g.moveTo(cx-8,y+45);g.lineTo(cx,y+61);g.lineTo(cx+8,y+45);g.fillStyle='#f6eee4';g.fill()
    if(!long)rect(cx-2,y+48,4,10,'#773739')
    rect(cx-10,y+72,20,3.6,'#794838');columns(x+5,y+82,55,67,7.6,'#847364')
   }
   ribbon(H-39,21,'#f8e2a0');ribbon(H-22,20,'#e8b245')
   return
  }
  if(upper){
   rect(0,0,W,H,grad(0,0,W,H,'#ad2022','#f3b964','#feefd5','#f2d9b0','#ac2a27'))
   ribbon(290,89,'#eca644');ribbon(307,84,'#bb2325')
   for(let i=0;i<3;i++){
    const x=347+i*326
    rect(x-145,57,290,196,'#fff2d9')
    print(['国家层面','社会层面','个人层面'][i],x,97,137,28,'#914228')
    const words=['富强民主文明和谐','自由平等公正法治','爱国敬业诚信友善'][i]
    for(let k=0;k<4;k++){
     rect(x-129+66*k,127,59,93,'#af2523')
     for(let j=0;j<2;j++)print(words[2*k+j],x-100+k*66,153+42*j,37,35,'#ffecbd')
    }
   }
   return
  }
  rect(0,0,W,H,grad(0,0,W,H,'#991522','#c52123','#931426','#bd1e1c'))
  rect(7,7,W-14,H-14,'#f5c479');rect(10,10,W-20,H-20,'#b72021')
  const gold=grad(0,22,0,125,'#fff5bd','#ffda77','#f0a43b')
  rect(607,24,2,H-50,'#eb9f60')
  print('商城高中2025届高考誓言',310,60,495,38,'#ffdb80')
  columns(30,104,551,59,11,'#f9c16b');columns(30,174,230,462,11,'#ffce7d')
  function groupPhoto(x,y,w,h,count,ceremony){
   g.save();g.translate(x,y);g.scale(w/156,h/82)
   rect(0,0,156,82,'#efd3a5');g.beginPath();g.rect(2,2,152,78);g.clip()
   rect(2,2,152,78,grad(0,1,0,79,'#87b4ce','#ecd4b7','#907669'))
   rect(3,4,150,24,ceremony?'#a8c6d1':'#bf3033')
   if(!ceremony)for(let k=0;k<9;k++)rect(12+k*16,10,6,7,'#ffda91')
   for(let r=0;r<3;r++)for(let k=0;k<count;k++){
    const a=8+(k+.35+r*.13)*138/count,b=38+r*15+rnd()*3,sz=66/count
    rect(a-sz,b,sz*2,16,['#26384d','#20293a','#556678','#ebe5ce','#912932'][Math.floor(rnd()*4)])
    ovalAt(a,b-4,sz*.78,sz,'#342b2b');ovalAt(a,b-2,sz*.59,sz*.7,'#e3a881')
    rect(a-sz,b+4,sz*2,1.6,'#d6d9c7')
   }
   g.restore()
  }
  for(let i=0;i<2;i++){
   let x=279+i*157
   rect(x,175,146,99,'#efce8a');rect(x+3,178,140,93,grad(x,0,x+146,0,'#7095bf','#cee1e7','#ad4c3f'))
   ovalAt(x+77,246,31,26,'#2b3242');ovalAt(x+76,213,15,18,'#282632');ovalAt(x+76,217,12,15,'#dda17d')
   rect(x+19,251,101,20,'#895343')
  }
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)groupPhoto(277+i*104,293+j*96,96,78,7,true)
  columns(275,586,303,89,11,'#f9c16b');columns(30,646,235,42,11,'#f9c16b')
  function cup(x,y,k){
   g.save();g.translate(x,y);g.scale(k,k)
   for(const s of [-1,1]){ovalAt(s*25,18,16,19,'#ffdf88');ovalAt(s*25,18,12,15,'#ad201b')}
   const metal=grad(-22,0,22,0,'#a86315','#ffc245','#fff1ab','#ce7d1c')
   rect(-3,33,6,26,metal);rect(-15,55,30,7,metal);rect(-19,62,38,8,'#794027')
   g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(-22,78,0,42);g.quadraticCurveTo(22,78,24,0);g.fillStyle=metal;g.fill()
   ovalAt(0,2,25,4,'#ffe49c');g.restore()
  }
  cup(670,36,1.18);cup(742,61,.82)
  g.shadowColor='#681a10';g.shadowBlur=2;g.shadowOffsetY=4
  print('奋战百日',1073,83,480,92,gold);print('决胜高考',1673,83,480,92,gold)
  g.shadowOffsetY=g.shadowBlur=0
  ovalAt(1374,77,44,44,'#f0d292');ovalAt(1374,77,40,40,grad(0,40,0,116,'#ecf2ec','#6badca','#20668b'))
  print('商高',1374,78,59,26,'#fffadc')
  for(let j=0;j<5;j++)for(let i=0;i<8;i++){
   if(j===4&&i>4)continue
   const x=627+i*175.3,y=152+j*108
   groupPhoto(x,y,166,85,15,false);rect(x+4,y+89,158,11,'#cf6336')
   rect(x+45,y+92,75,3,'#f8d78c')
  }
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
  g.fillStyle=grad(0,615,0,H,'#fcd982','#ed9b33','#f9d199')
  g.beginPath();g.moveTo(1490,703);g.bezierCurveTo(1710,695,1872,523,2037,576);g.lineTo(2037,622);g.bezierCurveTo(1850,557,1690,735,1490,703);g.fill()
  g.restore()
 })
 const m=mat(0xffffff,{map:tex(paper),emissive:0xffffff,emissiveIntensity:.255})
 m.emissiveMap=m.map
 m.name='campus-display-'+kind
 return m
}
function framedDisplay(kind,x,y,z,w,h,side){
 box(x,y,z,.109,h+.104,w+.104,0x68513b)
 box(x+side*.052,y,z,.044,h+.051,w+.051,0xe1d4b8)
 face(x+side*.084,y,z,w,h,displayPrint(kind),side*PI/2)
}
function roadsideHedge(x,z,len){
 box(x,.153,z,1.41,.296,len,0xb4afa2)
 box(x,.591,z,1.29,.741,len-.09,0x583538)
 for(let i=0;i<Math.ceil(len*2.8);i++){
  const offset=(i+.5)/Math.ceil(len*2.8)-.5
  for(let s of [-1,1])shape('bush',x+s*.31,.862+.045*Math.cos(i*9+s),z+offset*(len-.45),.86,.65,.85,[0x583737,0x68423e,0x503635,0x613839][(i+(s+1))%4],.1,i*3.8)
 }
 solid(x,z,1.41,len,1.21,false)
}
function staffWall(half,d){
 for(let j=0;j<6;j++)face(half+.147,1.94+3.65*j,-7.704,.81,2.73,windows[1],PI/2)
 framedDisplay('staff',half+.179,3.62,.31,d-1.38,4.55,1)
 roadsideHedge(half+.99,.12,d-1.29)
}
function examWall(half){
 // Local -X faces the road on this rotated plot. Local +Z is screen right.
 const edge=-half
 framedDisplay('exam',edge-.161,3.244,.333,10.78,3.79,-1)
 framedDisplay('values',edge-.161,6.682,.333,10.78,2.91,-1)
 roadsideHedge(edge-.97,1.936,13.92)
 const x=edge-1.443,z=8.117,plum=0x633d38
 box(x,.154,z,.62,.308,.77,0x84665c)
 box(x,1.788,z,.388,3.158,.603,plum)
 label('少年强则国强',x-.205,1.792,z,.427,2.486,'#ffca58',null,-PI/2,'Microsoft YaHei, PingFang SC, sans-serif',true)
 box(x,3.43,z-1.008,.273,.13,2.676,plum)
 box(x,2.117,z-2.254,.19,2.612,.13,plum)
 box(x,2.041,z-1.405,.124,2.366,1.313,0x402c2a)
 box(x-.067,2.041,z-1.405,.022,2.261,1.211,0xffedca)
 label('国家层面',x-.093,2.77,z-1.405,1.01,.218,'#502e29',null,-PI/2)
 for(let j=0;j<2;j++)label(['富强 民主','文明 和谐'][j],x-.093,2.42-j*.258,z-1.405,1.065,.214,'#a5612d',null,-PI/2)
 for(let j=0;j<13;j++)box(x-.092,1.934-j*.067,z-1.405,.013,.016,.94-.19*(j%5===4),0x8f7d69)
 solid(x,z-1.025,.49,2.67,3.5)
}

// Everything uses the middle plot, including the interior and the walking routes.
// Local +V faces the rear courtyard. The site rotates the shell, never mirrors it.
const ym={
 site:campusBlocks.find(o=>o.type==='twin'),base:.22,rise:3.8,floor:4.02,wall:5.85,rail:9.04,
 front:-36.6,back:-24,mid:.3,originU:-36.6,roomWidth:11.1,roomLength:12.6,
 towers:[-21,21],doors:[-35.20,-25.40],name:'圆梦楼',
 deck:0,first:false,path:null,routeIndex:0,stall:0,lastAction:'',near:false,target:null,lastCls:null,
 reduced:matchMedia('(prefers-reduced-motion: reduce)').matches
}
function ymWorld(u,v){return fromLocal(ym.site,u,v)}
function ymLocal(x,z){return toLocal(ym.site,x,z)}
function ymHeading(angle){return angle-ym.site.rot}
function ymSpot(name,u,v,angle,tilt){return [name,...ymWorld(u,v),ymHeading(angle),tilt]}
function ymPlace(u,y,v,angle,fn){
 const [x,z]=ymWorld(u,v)
 placed(x,y,z,ym.site.rot+angle,fn)
}
function ymSolid(x,z,w,d,tier,h=3.65,cam=true){
 solid(x,z,w,d,h,cam)
 let o=obstacles[obstacles.length-1];o.ym=tier
 return o
}
function ymSplit(a,b,cuts,fn){
 let p=a
 for(let [l,r] of cuts){if(l>p)fn((l+p)/2,l-p);p=Math.max(r,p)}
 if(b>p)fn((p+b)/2,b-p)
}
function ymSign(text,x,y,z,w,h,ink,bg,rot=0,font='Microsoft YaHei, PingFang SC, sans-serif',vertical=false){
 return label(text,x,y,z,w,h,ink,bg,rot,font,vertical)
}
function ymBuilding(o){
 const prevSeed=seed
 seed=81013
 const H=ym.base+6*ym.rise,F=ym.wall,B=-5.25,D=F-B,mid=(F+B)/2,W=o.w,half=W/2,wing=half-3.2
 const pale=0xf3f1e6,gold=0xeddcb7,edge=0xc7ccc4,rail=ym.rail,deck=0xddded5
 const towers=[[-23.94,-18.06],[18.06,23.94]]
 // The original central teaching room remains accessible at ground level.
 ymPlace(0,ym.base-.052,mid,0,()=>{
  const k=obstacles.length;room(0,0,17.8,D,'study')
  for(let i=k;i<obstacles.length;i++)obstacles[i].ym=0
 })
 for(let j=0;j<6;j++){
  let y=ym.base+ym.rise*j
  // 2F~5F 整层教室与楼梯间全部留空（楼梯井 [-23.94,-18.06]/[18.06,23.94] 不能有墙，否则半平台被堵死）；
  // 6F 只在中间教室段留空，两端保持实墙并补外窗
  const cuts=j===0?[towers[0],[-8.9,8.9],towers[1]]:
             j===5?[[-31.2,31.2]]:
             [[-38.2,38.2]]
  ymSplit(-W/2,W/2,cuts,(x,w)=>{
   box(x,y+1.86,mid,w,3.76,D,porcelain)
   if(j===0)ymSolid(x,mid,w,D,0,22.85)
   else ymSolid(x,mid,w,D,j,22.85)
  })
  // Rear strip behind both stair shafts and a clear opening above each flight.
  for(let c of ym.towers){
   box(c,y+1.88,(B+.07)/2,5.9,3.77,.07-B,porcelain)
   if(!j)solid(c,(B+.07)/2,5.9,.07-B,H)
  }
  if(!j){
   box(0,.069,mid,W,.136,D+.15,0xb2b0a7)
   box(0,.107,(rail+F+.19)/2,W+.32,.216,rail-F+.4,0xbbb0a0)
   flat(0,.221,(rail+F+.14)/2,W,rail-F+.24,corridorStone)
   for(let i=0;i<3;i++){
    let t=.22-i*.073
    box(0,t/2,rail+.34+i*.34,W+.4,t,.36,0xbfb5a5)
    box(0,t-.019,rail+.515+i*.34,W+.4,.034,.04,0xe5ddca)
   }
   flat(0,.037,rail+1.38,W+.5,.32,gutter)
  }else{
   ymSplit(-half-.05,half+.05,towers,(x,w)=>box(x,y-.127,mid,w,.254,D+.04,deck))
   box(0,y-.121,(rail+F)/2,W+.26,.242,rail-F+.24,0xe5e2d8)
   flat(0,y+.003,(rail+F)/2,W,rail-F+.02,corridorStone)
   // White masonry parapets with a separate cap, and the open iron balustrade at the portal.
   let splits=j===1?[towers[0],[-5.86,5.86],towers[1]]:towers
   ymSplit(-half,half,splits,(x,w)=>{
    box(x,y+.415,rail,w,.99,.245,pale)
    box(x,y+.946,rail,w+.055,.086,.31,edge)
    box(x,y-.206,rail,w,.202,.385,0xf0eee4)
    box(x,y-.321,rail+.025,w,.054,.24,0xbac4c2)
   })
   if(j===1){
    for(let h of [.1,.9,1.04])box(0,y+h,rail,11.78,.052,.065,0xadb4ac)
    for(let a=-5.82;a<5.87;a+=.158)box(a,y+.525,rail,.029,.94,.031,0x8f9996)
    ymSolid(0,rail+.015,W,.27,1,5.12)
   }
  }
  // The classroom walls are recessed behind the open gallery.
  // 2F~5F 由 ClassRooms 自建走廊墙与门洞；1F 保留原外立面；6F 两端实墙段补回外窗
  if(j===5){
   for(let [a,b] of [[-38.2,-31.2],[31.2,38.2]]){
    for(let k=0;k<3;k++){
     const x=a+(b-a)*(k+.5)/3
     face(x,y+1.805,F+.045,1.98,1.87,windows[1+(j+k)%3])
     box(x,y+.845,F+.067,2.1,.097,.198,0xcac8b9)
     box(x,y+.374,F+.008,(b-a)/3-.02,.738,.046,0xc9c5b7)
    }
   }
  }else if(j===0){
   for(let [a,b] of [[-wing,-23.97],[-18.02,18.02],[23.97,wing]]){
    let count=a===-18.02?10:5,step=(b-a)/count
    for(let k=0;k<count;k++){
     const x=a+step*(k+.5)
     if(Math.abs(x)<9.01)continue
     const door=(k%3===0||k===count-1)
     let px=x+(door?.615:0)
     face(px,y+1.805,F+.045,door?1.69:2.24,1.87,grilled)
     box(px,y+.845,F+.067,door?1.79:2.36,.097,.198,0xcac8b9)
     if(door)classroomDoor(x-1.024,F+.052,1,y,false)
     box(x,y+.374,F+.008,step-.01,.738,.046,0xc9c5b7)
    }
   }
  }
  for(let [a,b] of [[-wing-.1,-24],[-18,18],[24,wing+.1]]){
   box((a+b)*.5,y+3.113,F+.08,b-a,.051,.08,0x535651)
   for(let x=a+2.65;x<b-1;x+=5.92){
    box(x,y+3.48,7.19,1.31,.077,.19,0x858885)
    box(x,y+3.423,7.19,1.2,.045,.144,lampMat)
   }
  }
  // Back elevation and the small end towers with paired square windows.
  for(let i=0;i<24;i++){
   const x=(i-11.5)*(W-1.18)/24
   if(j===1&&x>ym.front-1.24&&x<ym.back+1.22)continue
   if(Math.abs(Math.abs(x)-21)<3.41)continue
   face(x,y+1.853,B-.038,2.35,1.86,windows[(i+j)%4],PI)
   box(x,y+.876,B-.118,2.5,.11,.302,edge)
   if(i%4===2&&j%2)aircon(x+.97,y+.406,B-.312,-1)
  }
  for(let s of [-1,1]){
   let x=s*(half-1.57)
   box(x,y+1.877,7.515,3.29,3.795,3.83,ceramic)
   box(x,y+.108,7.52,3.39,.218,3.89,0xc0cfce)
   for(let i of [-1,1])for(let k of [1.297,2.416])
    face(x+i*.491,y+k,9.447,.735,.804,windows[3])
   if(s<0)face(s*(half+.121),y+1.94,7.157,2.46,2.38,windows[1],s*PI/2)
   else face(s*(half+.057),y+1.94,1.76,2.43,1.95,windows[1],s*PI/2)
   box(s*(half+.039),y+.16,.02,.13,.25,10.53,0xc8cecc)
   if(j<2)ymSolid(x,7.55,3.32,3.88,j,H)
  }
 }
 const spans=[[-37.9,-30.9],[-30.9,-23.91],[-14.2,-7.1],[-7.1,0],[0,7.1],[7.1,14.2],[23.91,30.9],[30.9,37.9]]
 const slogans=['奋笔千日终有成　青春无悔向未来','百日誓师磨利剑　六月考场试锋芒','惜时如金勤学苦练　只争朝夕勇攀高峰','志存高远脚踏实地　厚积薄发圆梦今朝','奋斗一百天　圆梦在六月','心有梦想　脚下有路　笔下有光','拼搏成就梦想　汗水浇灌希望','一心一意备高考　同心同德创佳绩','静下心来钻进去　沉下心去有收获','信心来自实力　实力来自勤奋']
 const panels=slogans.map((s,i)=>mat(0xffffff,{map:tex(canvas(1024,80,(g,w,h)=>{
  g.fillStyle=['#bd4139','#c24c40','#b4453c','#b94640'][i%4];g.fillRect(0,0,w,h)
  g.fillStyle='#e17061';g.fillRect(3,3,w-6,2);g.fillStyle='#942d2d';g.fillRect(0,h-5,w,5)
  g.fillStyle='#fff0d8';g.textAlign='center';g.textBaseline='middle';g.font='bold 49px Microsoft YaHei, PingFang SC, sans-serif'
  ;[...s].forEach((char,k)=>g.fillText(char,28+(w-56)*(k+.5)/s.length,h*.52))
 }))}))
 for(let j=1;j<6;j++)for(let [i,[a,b]] of spans.entries()){
  let x=(a+b)/2,y=ym.base+ym.rise*j
  if(j===4&&i>=2&&i<=5){
   ymSign(['学　之　深','思　之　远','练　之　勤','功　便　成'][i-2],x,y+.438,rail+.161,b-a-.656,1.03,'#9c302c',null,0,'KaiTi, STKaiti, serif')
  }else if(!(j===1&&i>=3&&i<=4)){
   face(x,y+.588,rail+.139,b-a-.319,.606,panels[(i+j*3)%panels.length])
  }
 }
 for(let x of [-37.9,-30.9,-14.2,-7.1,0,7.1,14.2,30.9,37.9]){
  const skip=Math.abs(x)<.5
  let start=skip?7.91:0
  box(x,(H+start)*.5,rail+.107,.412,H-start,.527,gold)
  box(x-.163,(H+start)*.5,rail+.374,.058,H-start,.037,pale)
  if(!skip){
   box(x,.84,rail+.101,.442,1.59,.564,0xcac1af)
   solid(x,rail+.105,.451,.569,H)
   face(x,1.83,rail+.393,.344,.62,scoreBoard)
  }
 }
 // A shallow roof fascia and the horizontal bars along the open parapet.
 box(0,H+.013,1.99,W+.73,.339,14.98,0xe6e6d9)
 box(0,H+.242,1.99,W-.04,.143,14.52,0xaaa99f)
 for(let s of [-1,1])box(s*(half-.04),H+.657,1.961,.176,.84,14.85,pale)
 box(0,H+.659,B,W,.79,.23,pale)
 for(let [a,b] of [[-half-.1,-23.9],[-18.1,18.1],[23.9,half+.1]]){
  let n=Math.ceil((b-a)/3.55),x=(a+b)*.5
  box(x,H+1.553,rail+.025,b-a,.189,.356,0xe9e6d9)
  for(let i=0;i<=n;i++)box(a+(b-a)*i/n,H+.888,rail,.164,1.241,.206,0xefe6ce)
  for(let i=0;i<6;i++)box(x,H+.424+i*.17,rail,b-a,.041,.063,0x637072)
 }
 for(let x of ym.towers)ymStairs(x,H)
 // 电梯：两端楼梯间走廊墙面，1F~6F 可切换楼层
 for(let j=1;j<6;j++)for(let c of ym.towers){
  const y=ym.base+ym.rise*j
  ymPlace(c-1.05,y,5.94,0,()=>{
   box(0,1.38,.08,1.62,2.76,.11,0x51656b)
   box(-.38,1.34,.15,.7,2.56,.04,0x9fb4b8)
   box(.38,1.34,.15,.7,2.56,.04,0x9fb4b8)
   box(.95,1.55,.12,.2,.44,.06,0x2b3b42)
   box(.95,1.55,.16,.13,.3,.02,lampMat)
   box(0,2.98,.11,1.72,.3,.08,0x22383e)
   ymSign((j+1)+'F',0,2.985,.162,.55,.24,'#ffefbd',null,0,'sans-serif')
  })
 }
 ymPortal()
 ymParkingSide(B,H,half)
 examWall(half)
 for(let [x,m] of [[-31.45,scoreBoard],[-27.9,chalkBoard],[26.6,scoreBoard],[33.24,chalkBoard]]){
  let k=obstacles.length;leanBoard(x,F+.69,m);obstacles[k].ym=0
 }
 for(let x of [-39.26,-33.59,12.9,29.24,36.41])aircon(x,.67,F+.41)
 for(let x of [-37.4,-26.15,-11.7,11.5,26.35]){
  cyl(x,.541,F+.76,.516,.67,0x9c6e4e)
  cyl(x,.88,F+.76,.596,.099,0xc79061)
  for(let i=0;i<4;i++)shape('leaf',x+.19*Math.sin(i*1.7),1.205+.1*Math.cos(i),F+.78+.167*Math.cos(i*1.7),.517,.749,.5,[0x39774d,0x486f37,0x638343,0x538048][i],0,i,.333*Math.sin(i))
  ymSolid(x,F+.76,.6,.6,0,1.4,false)
 }
 // Two poplars and the multi-globe lamp at the right end of the courtyard.
 for(let [x,z,h] of [[29.62,14.13,14.6],[34.2,14.69,16.8]]){
  blob(x,z,4.7,4.9)
  cyl(x,h*.307,z,.364,h*.614,0x745b47,'pole')
  cyl(x,.73,z,.397,1.46,0xefe5d0,'pole')
  solid(x,z,.46,.46,h,false)
  for(let i=0;i<18;i++){
   let a=i*2.4,Y=3.76+(h-4.3)*i/18,r=1.32*(1-i/24)
   bar([x,Y-.95,z],[x+r*Math.cos(a),Y+.47,z+r*Math.sin(a)],.119,0x6b5a42)
   shape('leaf',x+r*Math.cos(a),Y+1.1,z+r*Math.sin(a),2.11-i*.037,3.48,1.86-i*.034,choose([0x426d43,0x658f47,0x557f44,0x85a556]),.088,a,.29)
  }
 }
 lamp(37.65,17.07,true)
 blob(0,9.51,W*1.102,9.22)
 // 33 间独立班级教室 + 贯通走廊（按距离剔除，手机端也流畅）
 flush();if(window.ClassRooms)ClassRooms.build(ym);seed=prevSeed
}
// Retain the middle row's paired blue stair windows and covered parking on
// the side visible in the marked aerial. The portal is on the opposite side.
function ymParkingSide(B,H,half){
 // Join the narrow rear apron to the original paved parking court.
 flat(0,.026,B-1.858,half*2+.15,3.78,corridorStone)
 flat(0,.029,B-3.75,half*2+.15,.18,gutter)
 for(let c of ym.towers){
  const width=5.57
  box(c,H*.5,B-.275,width,H,.59,0x516c79)
  solid(c,B-.276,width,.59,H)
  for(let j=0;j<6;j++){
   const y=ym.base+(j+.5)*ym.rise
   face(c,y,B-.59,width-.24,3.56,windows[5],PI)
   box(c,y-1.799,B-.628,width,.204,.119,0xced8d4)
   for(let i of [-1,0,1])box(c+i*1.342,y,B-.63,.068,3.64,.075,0x304d59)
   box(c,y+.47,B-.642,width-.1,.082,.071,0x334f58)
  }
  for(let s of [-1,1])box(c+s*2.78,H*.5,B-.285,.289,H,.891,0xf1f1e6)
  box(c,H+.426,B+.494,6.06,.87,2.527,0xebece4)
  box(c,H+.889,B+.506,6.46,.163,2.94,0xc9d1cd)
 }
 for(let s of [-1,1]){
  const w=half-5.46,x=s*(5.36+w*.5)
  box(x,3.535,B-1.752,w,.195,3.514,0xafaea4)
  box(x,3.447,B-3.49,w,.289,.153,0x777e79)
  for(let i=0;i<7;i++){
   const u=s*(5.76+(w-.88)*i/6)
   box(u,1.732,B-3.26,.264,3.46,.28,0xe3e3d9)
   solid(u,B-3.26,.271,.292,3.5)
  }
 }
 blob(0,B-1.62,half*2.07,6.24)
}
function ymPortal(){
 const sand=0xf4e4be,deep=0xb32927
 for(let s of [-1,1]){
  let x=s*6.786
  box(x,3.82,10.272,1.93,7.64,1.12,sand)
  box(x,.26,10.313,2.06,.52,1.23,0xb7b3a9)
  box(x,3.868,10.859,1.83,6.791,.059,deep)
  box(x,3.872,10.913,1.69,6.62,.04,0xc5362b)
  let pair=s<0?['莫问贤愚已在铁杵磨针','只求前程似锦']:['但愿无愧我心','父母辛劳师恩厚重']
  for(let i=0;i<2;i++)label(pair[i],x+(i-.5)*.755,3.898,10.951,.679,i===0&&s<0?6.41:i===1&&s>0?6.35:4.76,'#ffe6a2',null,0,'KaiTi,STKaiti,serif',true)
  ymSolid(x,10.28,2,1.19,0,8.92)
  for(let i=0;i<2;i++)box(x+s*(.818+i*.091),4.19,10.894,.038,7.37,.068,0xf0d4a3)
 }
 box(0,8.099,10.174,15.71,1.865,1.763,sand)
 box(0,9.059,10.17,15.98,.133,1.97,0xebe4ce)
 box(0,7.214,10.292,15.82,.115,1.638,0xe9d3a3)
 for(let i=0;i<3;i++)ymSign('圆梦楼'[i],(i-1)*4.59,8.14,11.076,1.836,1.552,'#a62c22',null,0,'KaiTi, STKaiti, serif')
 for(let x of [-5,0,5])box(x,7.121,10.219,1.15,.072,.337,lampMat)
}

// The class recording runs from the cover through the film ident, letter,
// certificate and portrait. The countdown is embedded AFTER the portrait.
// 旧版 A13 生日幻灯片已随 33 间班级教室改造停用，保留空实现避免主循环与外部引用报错
const bd={active:false,index:-1};
function birthdayStandIn(fn){}
function birthdayBoard(){}
function birthdayActors(){}
function birthdayStep(){}
function birthdayCamera(){}
function birthdayStart(){}
function birthdayClose(){}
function birthdayKey(){return false}
function birthdayControls(){}


// Two flights share a half-landing. The outer glazing is modelled pane by pane.
function ymStairs(c,H){
 const pale=0xe8eeea,metal=0x2f5059,trim=0x80928a,stone=0xbab5ad
 const glassZ=9.597
 const glass=mat(0x79b2bf,{transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
 const topGlass=mat(0x75a9b5,{transparent:true,opacity:.62,depthWrite:false,side:T.DoubleSide})
 const backGlass=mat(0x496e76,{transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide})
 for(let s of [-1,1]){
  box(c+s*2.742,H/2+.035,glassZ-.31,.432,H+.092,.872,pale)
  box(c+s*2.884,H*.501,2.96,.24,H,5.89,pale)
  box(c+s*2.668,H*.5,glassZ+.139,.08,H,.052,0xc1cfca)
  solid(c+s*2.75,glassZ-.31,.43,.87,H)
  solid(c+s*2.885,2.96,.269,5.88,H)
 }
 box(c,H*.5,.079,5.81,H,.231,pale)
 solid(c,.08,5.84,.24,H)
 box(c,.11,5.54,5.82,.22,8.23,0xa19c8e)
 solid(c,3.977,.208,3.986,4.75,false)
 // 1F~6F：每层一组双跑楼梯。右跑（u>c）自本层上行到半平台，左跑（u<c）自半平台上行到上一层；
 // 下行时先走本层左跑到下一层半平台，再跨到右跑走到下一层。
 for(let k=0;k<5;k++){
  const yb=ym.base+ym.rise*k
  // 半平台（v 0~2.06）
  box(c,yb+1.805,1.021,5.597,.195,2.08,0xcccac1)
  flat(c,yb+1.903,1.031,5.579,2.031,surface(tileTex,5.58,2.03,5))
  if(k>0)ymSign((k+2)+'F',c,yb+3.775,.321,2.2,.52,'#fff6d8','#2d6b62')
  for(let f of [{s:1,v:5.85,d:-1,y:yb},{s:-1,v:2.05,d:1,y:yb+1.9}]){
   let x=c+f.s*1.392
   for(let i=0;i<12;i++){
    let kk=(i+.5)/12,z=f.v+f.d*3.8*kk,y=f.y+(i+1)*1.9/12
    box(x,y-.103,z,2.703,.207,.322,stone)
    box(x,y-.011,z,2.717,.029,.331,0xd5cfc3)
    box(x,y+.005,z-f.d*.131,2.67,.011,.042,0x777775)
    box(x,y-.084,z-f.d*.162,2.69,.117,.015,0xb7afa3)
    if(i===0||i===11)box(x,y+.009,z,2.59,.008,.056,0xc4a754)
    for(let edge of [-1,1]){
     let a=x+edge*1.255
     if(i%2===0||i===11)bar([a,y+.01,z],[a,f.y+.986+1.9*kk,z],.047,0x747e7e)
     if(edge===-f.s)for(let offset of [-.09,.09])cyl(a,y+.397,z+offset,.022,.86,0xa6a9a5,'pole')
    }
   }
   // 梯段底板、双不锈钢扶手与深色木扶手
   box(x,f.y+.693,3.95,2.676,.207,4.258,0xe1dfd4,-f.d*Math.atan(.5))
   for(let side of [-1,1]){
    let a=x+side*1.255
    for(let y of [.425,.737,.984])bar([a,f.y+y,f.v],[a,f.y+y+1.9,f.v+3.8*f.d],y>.9?.081:.036,y>.9?0x6c4836:0x9baba9)
    cyl(a,f.y+.487,f.v,.078,1.01,trim)
    cyl(a,f.y+2.387,f.v+3.8*f.d,.078,1.01,trim)
   }
  }
  // 两跑之间的梯井隔墙
  box(c,yb+.9,3.94,.139,1.83,3.83,0xded7c6)
  // 半平台两侧靠墙扶手
  for(let s of [-1,1]){
   let x=c+s*2.67
   bar([x,yb+2.88,.78],[x,yb+2.88,2.09],.062,0x77827c)
   for(let h of [yb+2.21,yb+2.65])bar([x,h,.8],[x,h,2.12],.041,trim)
  }
  // 上一层梯段的底板，收住平台上方视线
  if(k<4){
   box(c+1.395,yb+3.5,3.972,2.66,.232,4.226,0xede9dd,.46365)
   box(c-1.395,yb+5.79,3.972,2.68,.232,4.226,0xeae7dd,-.46365)
  }
 }
 // 1F：左侧半个楼梯口由墙与“楼梯间”门封住，1F 只能从右侧梯段上楼
 box(c-1.415,1.94,5.755,2.615,3.48,.195,0xe9e5d8)
 ymSolid(c-1.416,5.752,2.615,.208,0,3.88)
 box(c-1.358,1.301,5.886,1.51,2.198,.093,0x705041)
 box(c-1.358,1.805,5.946,1.136,.815,.035,0x52696a)
 box(c-1.358,2.711,5.918,1.42,.338,.089,0x40615c)
 ymSign('楼梯间',c-1.358,2.711,5.969,1.11,.308,'#fff4d9')
 // 2F~6F：走廊一侧的楼梯口全部敞开，每层玻璃幕墙 + 3F 起加“楼梯间”门头
 for(let j=1;j<6;j++){
  const y=ym.base+ym.rise*j
  box(c,y-.21,glassZ-.058,5.741,.585,.277,pale)
  box(c,y-.38,glassZ-.035,5.09,.051,.312,0xafbdbb)
  box(c,y-.084,9.28,5.49,.178,.633,pale)
  if(j>1){
   box(c,y+2.94,5.872,5.74,.62,.17,pale)
   box(c,y+2.70,5.872,5.74,.09,.14,0xc7ccc4)
   box(c,y+2.90,5.986,2.2,.44,.14,0x27645f)
   ymSign('楼梯间',c,y+2.90,6.066,1.86,.38,'#fff6d8')
  }
  for(let k=0;k<4;k++){
   let u=c+(k-1.5)*1.219
   for(let [a,b,row] of [[.09,.954,0],[.954,2.364,1],[2.364,3.309,2]]){
    if(row===1&&k===(j%2?3:0))continue
    face(u,y+(a+b)/2,glassZ,1.193,b-a-.023,row===2?topGlass:row===0?backGlass:glass)
   }
   if(j>1&&k===(j%2?3:0))box(u+.281,y+1.663,glassZ-.017,.608,1.386,.034,0x4f6c71)
  }
  for(let k=0;k<=4;k++)box(c+(k-2)*1.219,y+1.69,glassZ+.026,.065,3.26,.084,metal)
  for(let v of [.086,.952,2.364,3.302])box(c,y+v,glassZ+.026,4.944,.063,.093,metal)
  for(let i=0;i<=25;i++)box(c+(i-12.5)*.19,y+.512,glassZ-.187,.03,.928,.031,metal)
  box(c,y+1.005,glassZ-.178,4.9,.058,.08,0x526561)
 }
 box(c,H+.476,7.195,5.93,1.079,5.173,pale)
 for(let s of [-1,1]){
  box(c+1.26*s,H+1.864,7.209,2.32,2.01,4.264,0x94a5a2)
  for(let k=0;k<13;k++)box(c+1.25*s,H+.926+.15*k,9.37,2.221,.051,.092,0x859798)
 }
 for(let s of [-1,0,1])box(c+2.688*s,H+1.909,9.405,.339,2.214,.603,pale)
 box(c,H+3.128,7.061,7.16,.358,6.84,0xf5efe2)
 box(c,H+3.325,7.061,7.19,.088,6.88,0x98a5a2)
 box(c,H+3.399,7.061,6.93,.089,6.62,0xc5c1b8)
 // Stairwell finish and wayfinding.
 for(let s of [-1,1]){
  let a=c+2.741*s
  box(a,2.492,1.134,.053,1.2,1.96,0xc5d1c8)
  box(a,3.113,1.134,.073,.061,2.01,0x629188)
 }
 box(c,2.524,.205,5.56,.976,.098,0xb4c8c1)
 box(c,3.036,.216,5.56,.054,.115,0x65948b)
 box(c,3.973,.231,3.92,.884,.153,0xf3f0de)
 ymSign('二楼   2F   ↶',c,3.995,.321,3.44,.648,'#286257')
 box(c,5.49,1.951,1.41,.122,.236,lampMat)
 box(c+1.301,3.322,5.986,2.626,.449,.16,0x27645f)
 ymSign('↑  二楼教室',c+1.301,3.327,6.078,2.362,.391,'#fffcdf')
 box(c+1.35,5.637,5.994,2.274,.493,.075,0x22655e)
 ymSign('↑↓  楼梯间',c+1.35,5.637,6.045,2.132,.405,'#fffee4')
 box(c-2.442,2.09,glassZ+.142,.572,.932,.079,0x38706e)
 ymSign('1F',c-2.442,2.103,glassZ+.19,.479,.387,'#fffadc')
 // Directions visible to players reaching the outward-facing top landing.
 box(c-1.36,6.076,9.415,2.33,.513,.088,0x29665f)
 ymSign('班级教室  →',c-1.36,6.079,9.359,2.175,.412,'#fff6d8',null,PI)
 ymSign('二楼   2F',c+1.35,5.637,5.946,2.132,.405,'#fff6d8',null,PI)
}

/* =====================================================================
 * 圆梦楼 · 33 间独立毕业班级教室（按 index.html 旧版教室设计重建）
 *  - 每间教室与旧版 A13/B11 完全同款：推拉黑板（粉笔字 long time no see）、
 *    大理石讲台、课桌椅与文具、梁上红色标语、走廊门 + 单/双窗洞、真实窗外景、
 *    后墙大幅毕业合影 + 竖幅 + 射灯 + 矮柜绿植、12 盏日光灯
 *  - 教室长边沿教学楼 U 方向：2F~5F 每层 7 间（两侧 7m、中间 12m），
 *    6F 5 间居中，楼体两端保留实墙
 *  - 1F~6F 两侧楼梯间每层都有双跑楼梯可步行上下；电梯面板仍可快速换层
 * ===================================================================== */

const YM_FLOORS = 6;                       // 1F..6F
const YM_B = -5.25, YM_F = 5.85;           // 楼体进深范围（V）
const YM_W = YM_F - YM_B;                  // 11.1
const YM_MID = (YM_B + YM_F) / 2;          // 0.30
const YM_SLOTS = [
  [-38.2, -31.2], [-31.2, -24.2],
  [-18.0, -6.0], [-6.0, 6.0], [6.0, 18.0],
  [24.2, 31.2], [31.2, 38.2]
];
// 每层使用的槽位：2F~5F 七间，6F 五间（跳过两端，楼体那两段保持实墙+外窗）
const YM_FLOOR_SLOTS = {
  1: [0, 1, 2, 3, 4, 5, 6],
  2: [0, 1, 2, 3, 4, 5, 6],
  3: [0, 1, 2, 3, 4, 5, 6],
  4: [0, 1, 2, 3, 4, 5, 6],
  5: [1, 2, 3, 4, 5]
};

const ClassRooms = {
  rooms: [], byIdMap: new Map(), built: false,
  boardTex: null, boardMat: null, mottoMat: null, clockMat: null, paneMat: null
};
window.ClassRooms = ClassRooms;

/* ---------- 教室平面参数：进深 11.1 固定，长度 L 随槽位变化 ---------- */
function ymSplitSpan(a, b, gap, target) {
  if (b - a < .7) return [];
  const n = Math.max(1, Math.round((b - a + gap) / (target + gap)));
  const w = (b - a - (n - 1) * gap) / n;
  const out = [];
  for (let i = 0; i < n; i++) { const s = a + i * (w + gap); out.push([s, s + w]); }
  return out;
}
function ymRoomPlan(L) {
  const wide = L >= 9.4;
  const dw = .45, doorW = 1.74;
  // 旧版：走廊侧长墙两端各一扇门（窄教室只留前门），中间为走廊窗
  const doors = wide ? [[dw, dw + doorW], [L - dw - doorW, L - dw]] : [[dw, dw + doorW]];
  const corrWin = ymSplitSpan(doors[0][1] + .34, wide ? doors[1][0] - .34 : L - .42, .34, 2.1);
  const outerWin = ymSplitSpan(.73, L - .73, .30, 2.4);
  const rows = wide ? 7 : 4, r0 = wide ? 3.15 : 2.62;
  const p1 = r0 - .41;
  const p2 = wide ? r0 + 4 * 1.134 + .24 : r0 + 1.134 * 1.5 + .16;
  const lightV = wide ? [1.5, 4.5, 7.5, 10.5] : [1.35, 3.75, 6.15];
  return { wide, doors, corrWin, outerWin, rows, r0, pillars: [p1, p2], lightV };
}

/* ---------- 黑板：粉笔字 long time no see ---------- */
function ymBoardTexture() {
  return tex(canvas(1792, 512, (g, w, h) => {
    const fade = g.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#41655e'); fade.addColorStop(.56, '#2b514d'); fade.addColorStop(1, '#2b4745');
    g.fillStyle = fade; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 385; i++) {
      g.save(); g.translate(R(0, w), R(0, h)); g.rotate(R(-.36, .34));
      g.fillStyle = 'rgba(223,241,215,' + R(.007, .037) + ')';
      g.beginPath(); g.ellipse(0, 0, R(28, 174), R(1, 21), 0, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = '#efeacb'; g.fillRect(23, 22, 119, 71);
    g.fillStyle = '#808f7c'; for (let i = 0; i < 6; i++) g.fillRect(34, 32 + i * 10, 91, 2);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,255,235,.3)'; g.shadowBlur = 5;
    g.fillStyle = 'rgba(245,242,222,.95)';
    g.font = 'bold 150px "Segoe Script", "Brush Script MT", "KaiTi", Georgia, serif';
    g.fillText('long time no see', w / 2, h * .47);
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(235,232,205,.55)'; g.font = 'italic 34px Georgia, serif';
    g.fillText('— 商城高中 · 滨河路本部 —', w / 2, h * .8);
    for (let k = 0; k < 4700; k++) {
      g.fillStyle = 'rgba(255,255,220,' + R(.018, .151) + ')';
      g.fillRect(R(0, w), R(0, h), R(.5, 2.9), R(.5, 2));
    }
  }));
}

function ymMottoMat() {
  if (ClassRooms.mottoMat) return ClassRooms.mottoMat;
  return ClassRooms.mottoMat = mat(0xffffff, {
    map: tex(canvas(1792, 168, (g, w, h) => {
      g.fillStyle = '#fff0bc'; g.fillRect(0, 0, w, h); g.fillStyle = '#d33525'; g.fillRect(742, 0, 308, h);
      g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = 'bold 96px KaiTi, STKaiti, serif';
      for (let i = 0; i < 10; i++) {
        let left = i < 5 ? i * 148.4 : 1050 + (i - 5) * 148.4;
        g.strokeStyle = '#ce9250'; g.lineWidth = 3; g.strokeRect(left + 3, 3, 142, 162);
        g.fillStyle = '#b43829'; g.fillText('你有多自律就有多优秀'[i], left + 74, 86);
      }
      function star(x, y, r, a = 0) {
        g.beginPath();
        for (let i = 0; i < 10; i++) { let t = i * PI / 5 - PI / 2 + a, Rr = r * (i % 2 ? .388 : 1); g.lineTo(x + Math.cos(t) * Rr, y + Math.sin(t) * Rr); }
        g.closePath(); g.fillStyle = '#ffdc52'; g.fill();
      }
      star(792, 57, 30); for (let [x, y] of [[842, 21], [864, 43], [861, 74], [842, 96]]) star(x, y, 10, Math.atan2(57 - y, 792 - x) + PI / 2);
    }))
  });
}
function ymClockMat() {
  if (ClassRooms.clockMat) return ClassRooms.clockMat;
  return ClassRooms.clockMat = mat(0xffffff, {
    map: tex(canvas(256, 256, (g, w, h) => {
      g.fillStyle = '#384048'; g.fillRect(0, 0, w, h); g.fillStyle = '#f9f9ef'; g.fillRect(14, 14, w - 28, h - 28);
      g.translate(128, 128); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#3c4651'; g.font = 'bold 27px Arial';
      for (let i = 0; i < 12; i++) { let a = i * PI / 6; g.fillText(i || 12, Math.sin(a) * 88, -Math.cos(a) * 88); }
      for (let [a, r, t, c] of [[-1.03, 57, 9, '#252e33'], [.49, 84, 6, '#354047'], [2.37, 96, 2.8, '#b72416']]) {
        g.save(); g.rotate(a); g.fillStyle = c; g.fillRect(-t / 2, -r, t, r + 15); g.restore();
      }
    }))
  });
}
function ymPostMat(room) {
  return mat(0xffffff, {
    map: tex(canvas(400, 510, (g, w, h) => {
      g.fillStyle = '#ece4d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#b33029'; g.fillRect(0, 0, w, 81);
      g.textAlign = 'center'; g.fillStyle = '#ffefb3'; g.font = 'bold 42px Microsoft YaHei, PingFang SC'; g.fillText(room.name, 200, 57);
      g.fillStyle = '#405350'; g.font = 'bold 37px KaiTi, STKaiti'; g.fillText('课　程　表', 200, 132); g.strokeStyle = '#a9b0a1';
      for (let k = 0; k <= 7; k++) { g.beginPath(); g.moveTo(25 + 50 * k, 158); g.lineTo(25 + 50 * k, 478); g.stroke(); }
      for (let k = 0; k <= 10; k++) { g.beginPath(); g.moveTo(25, 158 + 32 * k); g.lineTo(375, 158 + 32 * k); g.stroke(); }
      g.font = '18px Microsoft YaHei, PingFang SC';
      for (let i = 0; i < 7; i++) for (let j = 0; j < 10; j++) g.fillText('语数外物化生体'[(i * 2 + j * 3) % 7], 50 + 50 * i, 181 + 32 * j);
    }))
  });
}
function ymPane() {
  return ClassRooms.paneMat || (ClassRooms.paneMat = mat(0x9ac8d6, { transparent: true, opacity: .14, depthWrite: false, side: T.DoubleSide }));
}

/* ---------- 前墙：推拉黑板（long time no see）、标语、钟表、课程表、角落细节 ---------- */
function ymBoard(room) {
  const boardMap = ClassRooms.boardMat || (ClassRooms.boardMat = mat(0xffffff, { map: ClassRooms.boardTex }));
  box(0, 1.677, .174, 7.23, 2.004, .145, 0x2c3336);
  face(0, 1.665, .26, 7.055, 1.846, boardMap);
  for (let x of [-3.575, -1.77, 1.77, 3.575]) {
    box(x, 1.675, .277, x ? .059 : .086, 1.976, .078, 0x777c75);
    box(x + .008, 1.674, .318, .016, 1.971, .013, 0xd2c8a7);
  }
  for (let h of [.695, 2.646]) box(0, h, .264, 7.232, .075, .11, 0xc5c0ae);
  box(0, .65, .316, 7.29, .065, .213, 0x747b78);
  // 粉笔槽里的小东西与板擦——跟着推拉扇移动
  for (let i = 0; i < 13; i++) box(1.87 + .072 * i, .704, .367, .065, .034, .036, [0xf9f4e6, 0xffc1bf, 0xffe6a8][i % 3]);
  box(-2.22, .733, .326, .316, .072, .135, 0x8b6251);
  // 标语、国旗和方形挂钟
  const motto = ymMottoMat();
  box(0, 3.025, .156, 7.323, .678, .074, 0xd9aa60); face(0, 3.025, .205, 7.287, .654, motto);
  const clock = ymClockMat();
  box(.267, 2.917, .268, .419, .419, .092, 0x37434b); face(.267, 2.917, .317, .406, .406, clock);
  for (let s of [-1, 1]) {
    box(4.902 * s, 2.737, .239, .373, .449, .23, 0x454750);
    box(4.902 * s, 2.737, .364, .317, .383, .038, 0x30343c);
    for (let i = 0; i < 3; i++) {
      let x = s * (3.911 + i * .394);
      box(x, 1.993, .131, .347, .594, .04, 0xf5f2e4);
      box(x, 2.202, .157, .301, .056, .009, i % 2 ? 0x45728a : 0xbe5144);
      for (let j = 0; j < 6; j++) box(x, 2.123 - j * .064, .154, .252, .009, .009, 0xa2a397);
    }
  }
  face(-4.389, 1.84, .202, .878, 1.12, ymPostMat(room));
  // 三角板、挂板、洗手池、凳子与红旗
  for (let [a, b] of [[[3.845, 2.345], [4.41, 2.345]], [[3.845, 2.345], [3.845, 2.806]], [[4.41, 2.345], [3.845, 2.806]]]) bar([...a, .205], [...b, .205], .046, 0xd6a75f, 'box');
  box(4.28, 1.595, .195, .979, .744, .044, 0x363841);
  for (let i = 0; i < 8; i++) box(3.991 + (i % 4) * .189, 1.435 + Math.floor(i / 4) * .279, .224, .124, .174, .015, i % 3 ? 0xffeed8 : 0xb4dfdd, 0, 0, .21 * Math.cos(i));
  box(4.881, .405, .51, .788, .806, .658, 0xb9cccb);
  cyl(4.881, .898, .51, .556, .197, 0xb995c3);
  shape('ring', 4.881, 1, .51, .604, .604, .604, 0xdcc1e2, PI / 2);
  box(3.976, .478, .581, .459, .065, .397, 0x824336);
  for (let s of [-1, 1]) for (let k of [-1, 1]) box(3.976 + s * .161, .233, .581 + k * .151, .05, .478, .052, 0x694133);
  ymSolid(4.478, .508, 1.63, .826, room.floor, 1.12, false);
  bar([-4.851, .017, .3], [-4.683, 2.523, .327], .039, 0xb2996b);
  box(-4.625, 1.56, .408, .321, 1.716, .052, 0xca342e, 0, .228, -.072);
  box(-4.475, 1.558, .397, .05, 1.73, .049, 0xf1bd42, 0, .228, -.072);
}

/* ---------- 课桌椅、桌面书本与文具（旧版同款） ---------- */
function ymDesks(room, plan) {
  const metal = 0x7e8d90, bookColors = [0x457d9c, 0x76b2ba, 0xcb5c54, 0x4a8079, 0xf0c674, 0x8ba3cf, 0xc987a3, 0xe2b082, 0x4c716e];
  const fl = room.floor;
  for (let row = 0; row < plan.rows; row++) for (let pair of [-2, -1, 1, 2]) {
    let v = plan.r0 + row * 1.134, c = Math.sign(pair) * (Math.abs(pair) === 1 ? 1.53 : 3.961);
    ymSolid(c, v + .259, 1.694, 1.033, fl, 1.376, false);
    blob(c, v + .193, 2.732, 1.644, .016);
    for (let s of [-1, 1]) {
      let u = c + s * .427, table = choose([0xe6c996, 0xe1c595, 0xdcb989, 0xe5d3b0]);
      const n = (row * 4 + [-2, -1, 1, 2].indexOf(pair)) * 2 + (s > 0 ? 1 : 0);
      box(u, .751, v, .843, .071, .543, table);
      box(u, .706, v, .836, .038, .548, 0x969d94);
      box(u, .612, v - .046, .724, .168, .361, 0x9caba7);
      box(u, .627, v + .146, .673, .105, .027, 0x434e51);
      for (let a of [-1, 1]) {
        let x = u + a * .306;
        box(x, .351, v, .048, .667, .069, metal);
        box(x, .043, v, .065, .067, .477, metal);
        box(u + a * .202, .234, v + .471, .044, .456, .062, 0x6c7476);
        box(u + a * .202, .051, v + .47, .052, .053, .35, 0x717d7d);
        box(u + a * .192, .694, v + .68, .039, .511, .046, 0x6c7479, -.09);
      }
      box(u, .447, v + .476, .483, .052, .403, 0xb99c78);
      box(u, .808, v + .692, .493, .238, .053, 0xc8b089, -.076);
      // 摊开的练习本、两侧书堆与个人文具
      let stackHeight = R(.074, .231), l = s > 0 ? 1 : -1, edge = u + .218 * l;
      for (let i = 0; i < 4; i++) {
        let dh = stackHeight / 4, y = .788 + (i + .5) * dh, x = edge + R(-.027, .027), z = v - .067 + R(-.018, .019), a = R(-.16, .16);
        box(x, y, z, .298, dh * .832, .346, 0xf1ecd8, 0, a);
        box(x, y + dh * .411, z, .311, dh * .201, .352, choose(bookColors), 0, a);
      }
      let xx = u - .148 * l;
      box(xx, .799, v + .042, .377, .029, .299, choose(bookColors), 0, .042 * l);
      for (let k of [-1, 1]) {
        box(xx + k * .089, .822, v + .04, .178, .014, .284, 0xf7f0d8, 0, 0, .060 * k);
        for (let a = 0; a < 4; a++) box(xx + k * .089, .832, v - .05 + a * .047, .12, .003, .005, 0xaab5b6);
      }
      box(xx - .076, .854, v + .018, .016, .018, .201, n % 3 ? 0x3c657a : 0xb84d3e, 0, .381);
      if (n % 3 === 0 || n % 7 === 1) {
        let x = u + l * .363, z = v - .154, bottle = choose([0x4c7185, 0x8ca5ac, 0xe3b65b, 0xa1b0a9, 0xe78a84, 0xe9e0ca]), h = R(.186, .294);
        cyl(x, .787 + h * .5, z, .09, h, bottle); cyl(x, .788 + h, z, .092, .041, 0x34464a); cyl(x, .773 + h, z, .094, .018, 0xe4dabc);
      }
      if (n % 6 === 0) box(u - .051, .827, v - .194, .234, .075, .097, 0x326e7a, 0, .087);
      if (n % 4 === 2) {
        let x = u + s * .281, z = v + .526;
        box(x, .504, z, .251, .436, .272, 0x354457);
        box(x, .443, z + .138, .224, .163, .061, 0x485c6b);
        box(x, .563, z + .152, .109, .043, .023, 0xf0bc74);
      }
    }
  }
}

/* ---------- 讲台：红木讲桌 + 书本 / 笔筒 / 花瓶 ---------- */
function b11Lectern(room) {
  const wood = 0x8f5139, dark = 0x6c3a2a, rim = 0xb37656;
  box(0, 1.02, 1.62, 2.5, .085, .86, wood);
  box(0, .585, 1.62, 2.32, .79, .74, dark);
  box(0, 1.072, 1.62, 2.58, .045, .94, rim);
  for (let s of [-1, 1]) box(s * 1.05, .512, 1.62, .26, .93, .76, dark);
  box(0, .14, 1.62, 2.1, .16, .1, 0x5a3224);
  ymSolid(0, 1.62, 2.62, .96, room.floor, 1.12, false);
  blob(0, 1.65, 3.9, 1.7, .018);
  for (let i = 0; i < 4; i++) box(-.62 + i * .03, 1.118 + i * .055, 1.56, .44, .05, .32, [0x457d9c, 0xcb5c54, 0x76b2ba, 0xf0c674][i], 0, .1 * i);
  box(-.42, 1.05, 1.9, .36, .035, .25, 0xf3eedc, 0, -.12);
  cyl(.72, 1.22, 1.76, .2, .3, 0x4d7c8f); cyl(.72, 1.39, 1.76, .175, .05, 0xe9dfc8);
  for (let i = 0; i < 4; i++) { let a = i * 1.6; bar([.72, 1.38, 1.76], [.72 + Math.cos(a) * .11, 1.72, 1.76 + Math.sin(a) * .08], .016, [0xc54b3f, 0x3f6f94, 0xe3a53a, 0x4f8a66][i]); }
  cyl(.28, 1.2, 1.8, .24, .31, 0xf4f0e4); cyl(.28, 1.36, 1.8, .22, .045, 0xfaf8f0, 'round');
  for (let i = 0; i < 5; i++) { let a = i * 2.3; ball(.28 + Math.cos(a) * .08, 1.52 + .05 * (i % 2), 1.8 + Math.sin(a) * .08, .14, .13, .14, [0xe2473c, 0xf7c04b, 0xf08a9b, 0xf4e7c6, 0xe6704a][i]); }
}

/* ---------- 后墙：大幅毕业合影 + 竖幅 + 射灯 + 矮柜绿植（旧版 B11 后墙同款） ---------- */
function b11BackWall(room, L, W, U, wall) {
  const cy = 1.92, iw = 5.25, ih = 3.0, pmat = .065, fr = .095;
  const ow = iw + 2 * (pmat + fr), oh = ih + 2 * (pmat + fr), faceZ = L - .245;
  // 相框、金色内衬、米白卡纸
  box(0, cy, L - .115, ow, oh, .13, 0x2f2019);
  box(0, cy, L - .185, ow - .07, oh - .07, .035, 0xc89a52);
  box(0, cy, L - .205, iw + 2 * pmat + .012, ih + 2 * pmat + .012, .032, 0xf6efdd);
  // 照片贴图：先用占位画布，靠近后再加载真实合影替换
  const ph = canvas(945, 540, (g, w, h) => {
    let gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8f2b25'); gr.addColorStop(1, '#b84a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe9b0'; g.textAlign = 'center'; g.font = 'bold 62px KaiTi, STKaiti, serif'; g.fillText('商城高中 ' + room.name, w / 2, h * .43);
    g.font = 'bold 44px KaiTi, STKaiti, serif'; g.fillText('毕业师生合影 · 正在展开…', w / 2, h * .62);
  });
  const pm = new T.CanvasTexture(ph); pm.colorSpace = T.SRGBColorSpace; pm.anisotropy = 4; pm.minFilter = T.LinearMipmapLinearFilter;
  room.photoMap = pm;
  const photoMat = mat(0xffffff, { map: pm }); room.photoMat = photoMat;
  face(0, cy, faceZ, iw, ih, photoMat, PI);
  // 相框下沿铜牌
  ymSign(room.name + ' · 毕业师生合影', 0, cy - oh / 2 + .075, L - .205, 3.35, .118, '#ffe9b2', null, PI, 'Microsoft YaHei, PingFang SC, sans-serif');
  // 两侧竖幅
  for (let s of [-1, 1]) {
    box(s * 4.38, 2.06, L - .115, .72, 2.42, .10, 0xa62a24);
    box(s * 4.38, 3.30, L - .178, .84, .10, .07, 0xc9984d);
    box(s * 4.38, .82, L - .178, .84, .10, .07, 0xc9984d);
  }
  ymSign('青春不散场', -4.38, 2.06, L - .185, .52, 2.18, '#ffe39a', null, PI, 'KaiTi, STKaiti, serif', true);
  ymSign('归来仍少年', 4.38, 2.06, L - .185, .52, 2.18, '#ffe39a', null, PI, 'KaiTi, STKaiti, serif', true);
  // 顶部小射灯
  for (let x of [-2.2, -.75, .75, 2.2]) {
    box(x, cy + oh / 2 + .105, L - .3, .42, .075, .2, 0x8c8f8a);
    box(x, cy + oh / 2 + .058, L - .33, .34, .04, .15, lampMat);
  }
  // 两侧矮柜与绿植
  for (let s of [-1, 1]) {
    const x = s * 4.38;
    box(x, .315, L - .42, 1.15, .63, .52, 0x8a6a48);
    box(x, .648, L - .42, 1.2, .07, .56, 0xb08a5d);
    for (let k = 0; k < 2; k++) {
      const fx = x + s * (.2 + .32 * k);
      cyl(fx, .86, L - .42, .27, .34, 0xb8724c);
      cyl(fx, 1.035, L - .42, .3, .05, 0xcf8e5e);
      for (let i = 0; i < 4; i++) {
        const a = i * 1.9 + .4 * s;
        shape('leaf', fx + Math.sin(a) * .11, 1.05 + .075 * i, L - .42 + Math.cos(a) * .06, .21, .28, .19, [0x3d7a4f, 0x4d8b52, 0x609a5e][i % 3], .15, a, .2);
      }
    }
  }
}

/* ---------- 教室专用材质：旧版烘焙式室内光（墙面遮蔽 + 窗边柔光 + 地面反光 + 讲台暖光） ---------- */
function ymRoomMaterial(base, room) {
  const m = base.clone();
  m.onBeforeCompile = s => {
    s.uniforms.ymDim = room.dim; s.uniforms.ymGlow = room.glow; s.uniforms.ymDay = room.dapple;
    s.uniforms.ymToRoom = { value: room.roomInverse };
    s.uniforms.ymLen = { value: room.len };
    s.vertexShader = 'varying vec3 ymWorld;\n' + s.vertexShader.replace('#include <project_vertex>', [
      '#include <project_vertex>',
      'vec4 ymP=vec4(transformed,1.);',
      '#ifdef USE_INSTANCING', 'ymP=instanceMatrix*ymP;', '#endif',
      'ymWorld=(modelMatrix*ymP).xyz;'].join('\n'));
    s.fragmentShader = 'varying vec3 ymWorld;\nuniform mat4 ymToRoom;\nuniform float ymDim,ymGlow,ymDay,ymLen;\n' + s.fragmentShader.replace('#include <opaque_fragment>', [
      'vec3 p=(ymToRoom*vec4(ymWorld,1.)).xyz;',
      'float a=clamp(min(min(p.z,ymLen-p.z),5.55-abs(p.x)),0.,1.);',
      'float wallAO=1.-.165*exp(-max(.0,p.y)*4.)-.126*exp(-a*4.2);',
      'float upward=clamp((vec4(normal,0.)*viewMatrix).y,-1.,1.);',
      'float windowGlow=smoothstep(2.4,5.62,abs(p.x))*ymDay;',
      'vec3 lit=outgoingLight*.33+diffuseColor.rgb*(vec3(.523,.543,.56)+upward*.147+windowGlow*vec3(.092,.097,.106));',
      'float stripe=1.-smoothstep(.28,.46,abs(fract((p.z-.54*p.x)/2.91)-.5));',
      'lit+=diffuseColor.rgb*vec3(.156,.123,.078)*stripe*ymDay*smoothstep(-1.,4.5,p.x)*max(.0,upward);',
      'vec3 delta=vec3(.0,1.431,1.675)-p;',
      'float d2=max(.012,dot(delta,delta));',
      'vec3 wn=normalize(mat3(ymToRoom)*(vec4(normal,0.)*viewMatrix).xyz);',
      'float lightSide=max(.0,dot(wn,normalize(delta)));',
      'vec3 wax=vec3(1.,.474,.163)*ymGlow*(.37+lightSide*1.43)/(.49+d2*1.62);',
      'vec3 dusk=diffuseColor.rgb*(vec3(.056,.069,.109)+vec3(.119,.161,.225)*windowGlow+wax)+outgoingLight*.027;',
      'outgoingLight=mix(lit,dusk,ymDim)*wallAO;',
      '#include <opaque_fragment>'].join('\n'));
  };
  m.customProgramCacheKey = () => 'ym-classroom-lit-v3';
  return m;
}

/* ---------- 单间教室建造：旧版 buildClassroom 的室内全套，按槽位长度 L 参数化 ---------- */
ClassRooms.buildRoom = function (ymRef, cls, floor, u0, u1) {
  const L = u1 - u0, uc = (u0 + u1) / 2;
  const y = ymRef.base + ymRef.rise * floor;
  const plan = ymRoomPlan(L);
  const room = {
    id: cls.id, name: cls.name, photo: cls.photo, folder: cls.folder,
    floor, u0, u1, uc, rw: L, len: L, wide: plan.wide, y, plan,
    group: new T.Group(), visible: false,
    photoMap: null, photoMat: null, photoLoaded: false, photoLoading: false,
    dim: { value: 0 }, glow: { value: .265 }, dapple: { value: 1 },
    center: ymWorld(uc, YM_MID)
  };
  this.rooms.push(room);
  this.byIdMap.set(cls.id, room);
  room.group.name = 'classroom:' + room.name;
  scene.add(room.group);

  const begin = staticGroup.children.length;
  ymPlace(u0, y, ymRef.mid, PI / 2, () => {
    room.roomInverse = placementMatrix.clone().invert();
    const W = YM_W, U = W / 2, wall = 0xf8f7ed, lower = 0xded6bf, fl = floor;
    // 浅色水磨石地面与两段式墙面
    const groundMat = mat(0xffffff, { map: repeatMap(grain('#d6d0c3', 8, 7, 1), W / 4.85, L / 4.85) });
    flat(0, .006, L * .5, W, L, groundMat);
    box(0, 3.562, L * .5, W, .093, L, 0xf6f6ef);
    // 前墙（黑板）与后墙（毕业合影）
    for (let v of [0, L]) {
      let s = v ? -1 : 1;
      box(0, 1.811, v, W, 3.62, .192, wall);
      box(0, .526, v + s * .085, W, 1.051, .096, lower);
      box(0, .063, v + s * .135, W, .126, .045, 0x979489);
      box(0, 1.061, v + s * .145, W, .051, .043, 0xe7e1d0);
      ymSolid(0, v, W, .221, fl, 3.7);
    }
    // 两侧长墙：走廊侧是门 + 走廊窗，另一侧是外墙窗，玻璃后能直接看到窗外
    for (let s of [-1, 1]) {
      const u = U * s;
      const openings = s < 0 ? plan.doors : [];
      ymSplit(0, L, openings, (v, w) => {
        box(u, .465, v, .185, .931, w, lower);
        box(u - s * .063, .075, v, .127, .15, w, 0x8d9188);
        box(u - s * .061, .934, v, .176, .064, w, 0xd1cfc2);
        ymSolid(u, v, .189, w, fl, 3.6);
      });
      box(u, 3.237, L / 2, .188, .76, L, wall);
      const windows = s < 0 ? plan.corrWin : plan.outerWin;
      ymSplit(0, L, [...windows, ...openings].sort((a, b) => a[0] - b[0]), (v, w) => box(u, 1.891, v, .186, 1.965, w, wall));
      for (let [i, [a, b]] of windows.entries()) {
        let m = (a + b) / 2, w = b - a, al = 0x879999;
        for (let d of [a, m, b]) box(u, 1.878, d, .119, 1.922, .058, al);
        for (let h of [.957, 2.374, 2.846]) box(u, h, m, .117, .067, w, al);
        box(u, 1.904, m, .021, 1.871, w - .036, ymPane());
        box(u - s * .057, .957, m, .321, .081, w + .125, 0xe1ded1);
        box(u - s * .146, 2.97, m, .129, .125, w + .22, 0x77878c);
        let amount = s === 1 ? [.78, .24, .97, .39][i % 4] : [.335, .182, .682][i % 3];
        box(u - s * .158, 2.883 - amount / 2, m, .043, amount, w + .077, 0x8799ad);
        box(u - s * .161, 2.881 - amount, m, .063, .052, w + .098, 0x606e80);
        for (let q of [-1, 1]) box(u - s * .189, 2.77 - amount * .5, m + q * (w / 2 + .037), .019, .28 + amount, .02, 0xece5d5);
        if (s > 0) {
          for (let k = -2; k <= 2; k++) box(u + s * .132, 1.898, m + k * w / 5.04, .027, 1.855, .023, 0x6f8588);
          box(u + s * .129, 1.634, m, .021, .031, w, 0x788789);
        }
      }
      if (s < 0) for (let [i, [a, b]] of openings.entries()) {
        let v = (a + b) / 2;
        for (let z of [a, b]) box(u, 1.406, z, .279, 2.812, .106, 0xe8e0c8);
        box(u, 2.826, v, .26, .104, b - a + .11, 0xe2d9c5);
        box(u, 2.478, v, .158, .082, b - a + .09, 0xe4dacc);
        box(u, 2.65, v, .063, .32, b - a - .06, 0x8099a4);
        box(u, 2.66, v, .079, .339, .047, 0xf6efd4);
        // 门扇折叠后贴在内墙，门下留出通行口
        const hinge = i ? b + .167 : a - .167;
        box(u + .463, 1.224, hinge, .884, 2.437, .076, 0xe5ddc5);
        box(u + .463, 1.945, hinge, .674, .593, .094, 0x81919c);
        box(u + .463, 1.945, hinge, .035, .592, .11, 0xe7e3d7);
        for (let h of [.308, .883, 1.395]) box(u + .465, h, hinge, .687, .323, .087, 0xcecab7);
        ball(u + .809, 1.109, hinge, .109, .115, .147, 0xaf8852);
        ymSolid(u + .46, hinge, .936, .105, fl, 2.44);
        // 班牌：门头横匾 + 门侧竖牌（窄教室只留门头匾）
        box(u - .125, 3.122, v, .091, .404, 1.978, 0x316966);
        ymSign(room.name, u - .179, 3.122, v, 1.695, .342, '#fffdf0', null, -PI / 2);
        if (plan.wide || i > 0) {
          const signZ = i ? v - 1.08 : v + 1.085;
          box(u - .142, 2.288, signZ, .111, .385, 1.246, 0x255469);
          ymSign(room.name, u - .201, 2.291, signZ, 1.142, .314, '#fff8dc', null, -PI / 2);
        }
      }
    }
    ymBoard(room);
    ymDesks(room, plan);
    b11Lectern(room);
    // 梁上红色标语（旧版两根梁的位置）
    for (let i = 0; i < 2; i++) {
      const v = plan.pillars[i];
      box(0, 3.326, v, W - .135, .365, .333, 0xf1f0e9);
      for (let s of [-1, 1]) {
        box(s * 5.338, 1.794, v, .337, 3.562, .389, 0xeeeede);
        ymSolid(s * 5.34, v, .327, .391, fl);
      }
      ymSign(i ? '心有多大　舞台就有多大' : '三年磨一剑　今朝试锋芒', 0, 3.322, v - .179, 9.791, .353, '#ffe194', '#b62426', PI);
      ymSign(i ? '把握今天　成就明天' : '自信自强　无悔青春', 0, 3.326, v + .18, 9.791, .35, '#ffe5ac', '#bf302a', 0);
    }
    // 日光灯管（三列，沿教室长度均分）
    room.tubes = new T.MeshBasicMaterial({ color: 0xfffef0 });
    for (let u of [-3.6, 0, 3.6]) for (let v of plan.lightV) {
      box(u, 3.472, v, 1.763, .081, .279, 0xadc0c9);
      for (let s of [-1, 1]) box(u, 3.414, v + s * .069, 1.639, .041, .068, room.tubes);
    }
    b11BackWall(room, L, W, U, wall);
  });

  const lists = [...batches.values()].map(b => ({ b, n: b.a.length / 16 }));
  if (!lists.length) return;
  suppressLotCapture = true; flush(); suppressLotCapture = false;
  const finished = staticGroup.children.slice(begin);
  const patched = new Map();
  for (const m of finished) {
    m.castShadow = false; m.receiveShadow = false;
    const base = m.material;
    if (base && base.isMeshLambertMaterial) {
      if (!patched.has(base)) patched.set(base, ymRoomMaterial(base, room));
      m.material = patched.get(base);
    }
    room.group.add(m);
  }
  // 前后门坐标：门开在走廊墙（V=YM_F）靠黑板一端
  const doorZ = plan.doors[0][0] + .87;
  room.doorU = doorZ - L / 2;
  const [dx, dz] = ymWorld(u0 + doorZ, YM_F);
  room.doorWorld = [dx, y, dz];
  const [sx, sz] = ymWorld(u0 + L * .55, YM_MID);
  room.spawnWorld = [sx, sz];
};

ClassRooms.build = function (ymRef) {
  if (this.built) return;
  this.built = true;
  const list = Array.isArray(window.CAMPUS_CLASSES) ? window.CAMPUS_CLASSES : [];
  if (!list.length) return;
  this.boardTex = ymBoardTexture();
  let n = 0;
  for (let floor = 1; floor < YM_FLOORS && n < list.length; floor++) {
    for (const slot of (YM_FLOOR_SLOTS[floor] || [])) {
      if (n >= list.length) break;
      const [u0, u1] = YM_SLOTS[slot];
      this.buildRoom(ymRef, list[n], floor, u0, u1);
      n++;
    }
  }
  flush();
};

ClassRooms.loadPhoto = function (room) {
  if (room.photoLoaded || room.photoLoading || !room.photoMap) return;
  room.photoLoading = true;
  const img = new Image();
  img.onload = () => {
    const pm = room.photoMap, cv = pm.image;
    try {
      if (cv && cv.getContext && cv.getContext('2d')) {          // 直接画进占位画布：贴图类型始终是 CanvasTexture
        const g = cv.getContext('2d');
        g.clearRect(0, 0, cv.width, cv.height);
        g.drawImage(img, 0, 0, cv.width, cv.height);
      } else pm.image = img;
      pm.needsUpdate = true; room.photoLoaded = true;
    } catch (e) { pm.image = img; pm.needsUpdate = true; room.photoLoaded = true; }
    room.photoLoading = false;
  };
  img.onerror = () => {
    room.photoLoading = false;
    room.photoTries = (room.photoTries || 0) + 1;
    if (room.photoTries <= 3) setTimeout(() => { if (!room.photoLoaded) ClassRooms.loadPhoto(room); }, 500 * room.photoTries);
  };
  img.src = room.photo;
};

ClassRooms.byId = function (id) { return this.byIdMap.get(id) || null; };
ClassRooms.at = function (x = player.x, z = player.z) {
  if (ym.deck < 1) return null;
  const [u, v] = ymLocal(x, z);
  if (v < YM_B + .05 || v > YM_F - .03) return null;
  for (const r of this.rooms) if (r.floor === ym.deck && u > r.u0 + .08 && u < r.u1 - .08) return r;
  return null;
};
ClassRooms.enter = function (id) {
  const room = this.byId(id);
  if (!room) return false;
  if (typeof modal !== 'undefined' && modal) showModal();
  if (typeof endTour === 'function') endTour();
  if (typeof airborne !== 'undefined' && airborne) switchAir(false);
  if (typeof driving !== 'undefined' && driving) unseat();
  ym.deck = room.floor; ym.path = null; ym.first = true;
  ym.lastCls = room; ym.target = room;
  const [x, z] = room.spawnWorld;
  arrive(room.name, x, z, ymHeading(-PI / 2), .045);
  mode = 2; ym.first = true;
  this.loadPhoto(room);
  if (typeof UI !== 'undefined' && UI.syncClassPhoto) UI.syncClassPhoto(room);
  return true;
};
ClassRooms.setFloor = function (f) {
  f = clamp(f | 0, 0, YM_FLOORS - 1);
  const [u, v] = ymLocal(player.x, player.z);
  if (f === 0) {
    const [x, z] = ymWorld(u < 0 ? -21 : 21, 7.15);
    ym.deck = 0; ym.path = null; ym.first = false;
    player.set(x, ym.base, z); hero.root.position.copy(player);
    if (mode === 2) mode = 0;
    toast('1F');
  } else {
    ym.deck = f; ym.path = null; ym.first = false;
    const [x, z] = ymWorld(clamp(u, -35, 35), 7.2);
    player.set(x, ym.base + ym.rise * f, z); hero.root.position.copy(player);
    if (mode === 2) mode = 0;
    toast((f + 1) + 'F');
  }
  cameraUpdate(); updateUi();
};
ClassRooms.nearLift = function () {
  if (ym.deck < 1) return false;
  const [u, v] = ymLocal(player.x, player.z);
  if (v < 5.85 || v > 9.1) return false;
  return Math.abs(Math.abs(u) - 21) < 3.1;
};
ClassRooms.tick = function () {
  const [u, v] = ymLocal(player.x, player.z);
  const gone = !!(ym.siteLot && ym.siteLot.gone);
  const dap = [1, .61, .14][period];
  for (const r of this.rooms) {
    const du = u - r.uc, dv = v - YM_MID, d2 = du * du + dv * dv;
    // 同层 26m 内显示；航拍时整栋可见；楼体被炸毁（复原前）时隐藏
    const near = !gone && (airborne ? d2 < 160 * 160 : (r.floor === ym.deck && d2 < 26 * 26));
    if (near !== r.visible) { r.visible = near; r.group.visible = near; }
    if (near) r.dapple.value = dap;
    // 同层教室的毕业照提前在后台加载，走进任何一间都能立刻看到合照
    if (!gone && r.floor === ym.deck && du * du < 3600 && !r.photoLoaded && !r.photoLoading) this.loadPhoto(r);
  }
};


/* ---------- 与旧引擎一致的楼梯 / 楼层 / 碰撞逻辑（deck 0=1F … 5=6F） ---------- */
function ymCore(u, v) {
  if (v < .055 || v > 5.85) return 0;
  const c = u < 0 ? -21 : 21;
  return Math.abs(u - c) < 2.865 ? c : 0;
}
function ymInside(x, z) {
  const [u, v] = ymLocal(x, z);
  return Math.abs(u) < ym.site.w / 2 + .135 && v > -5.31 && v < 9.78;
}
function classAt(x = player.x, z = player.z) { return ClassRooms.at(x, z); }
function ymInClass(x = player.x, z = player.z) { return !!classAt(x, z); }
function a13InClass() { return false; }
function ymFloor(x, z) {
  const [u, v] = ymLocal(x, z);
  if (Math.abs(u) > ym.site.w / 2 + .18 || v < -5.37 || v > 10.345) return null;
  const c = ymCore(u, v);
  if (c) {
    // 右跑（u>c）自本层上行到半平台，左跑（u<c）自半平台下行回本层；v<=2.05 为半平台
    const side = u < c ? -1 : 1;
    return ym.base + ym.rise * ym.deck + side * 1.9 * clamp((5.85 - v) / 3.8, 0, 1);
  }
  if (ym.deck && v <= 9.6) return ym.base + ym.rise * ym.deck;
  if (v > 9.23) return ym.base * clamp((10.257 - v) / 1.027, 0, 1);
  return ym.base;
}
function ymBlocked(x, z, r, car) {
  const [u, v] = ymLocal(x, z);
  if (Math.abs(u) > 46 || v < -8.8 || v > 11.82) return false;
  if (car) return !(ym.siteLot && ym.siteLot.gone) && Math.abs(u) < ym.site.w / 2 + .24 + r && v < 9.64 + r && v > -5.62 - r;
  const c = u < 0 ? -21 : 21;
  if (ym.deck && (v > ym.rail - .076 - r || Math.abs(u) > ym.site.w / 2 - 3.22 - r || v < -5.23 + r)) return true;
  // 楼梯：每层右跑上行（本层→半平台）、左跑下行（本层→下一层半平台）；两跑之间不能横穿
  if (Math.abs(u - c) < 2.86 && v > 2.048 && v < 5.851) {
    const left = u < c;
    if (Math.abs(u - c) < .32) return true;
    if (left && ym.deck < 1) return true;
    if (!left && ym.deck > 4) return true;
  }
  return false;
}
function ymArea(x, z) {
  const cls = classAt(x, z);
  if (cls) return cls.name;
  return ymAreaBase(x, z);
}
function ymAreaBase(x, z) {
  const [u, v] = ymLocal(x, z);
  if (ym.deck > 0) {
    if (Math.abs(Math.abs(u) - 21) < 2.9) return '圆梦楼楼梯';
    return (ym.deck + 1) + 'F 走廊';
  }
  if (ymCore(u, v)) return '圆梦楼楼梯';
  if (Math.abs(u + 19.77) < 3.55 && v < 20.3 && v > 5.84) return '圆梦楼楼梯';
  if (Math.abs(u) < ym.site.w / 2 + .2 && v > -8.87 && v <= 13.5) return ym.site.name;
  return '';
}
function ymReset(name) {
  const room = (name && ClassRooms.byIdMap.size) ? [...ClassRooms.byIdMap.values()].find(r => r.name === name) : null;
  ym.deck = room ? room.floor : 0;
  ym.first = !!room; ym.wasInside = false; ym.path = null; ym.routeIndex = 0; ym.stall = 0;
  ym.near = false; ym.target = room || ym; ym.lastAction = ''; ym.lastCls = room || null;
}
function ymFollow(oldX, oldZ) {
  const [u, v] = ymLocal(player.x, player.z);
  if (Math.abs(u) > 46 || v < -7.42 || v > 12) {
    if (ym.wasInside && ym.first) { mode = 0; pitch = .104; ym.first = false; }
    ym.wasInside = false; ym.deck = 0; ym.lastCls = null; return;
  }
  const c = ymCore(u, v), prev = ym.deck;
  // 在楼梯半平台跨过两跑之间的中线换层：向右（u>c）下一层，向左（u<c）上一层
  if (c) {
    const ou = ymLocal(oldX, oldZ)[0], left = u < c;
    if (left !== (ou < c)) ym.deck = clamp(ym.deck + (left ? 1 : -1), 0, 5);
  }
  const cls = classAt(), inRoom = !!cls;
  const confined = c !== 0 || ym.deck > 0 || (Math.abs(Math.abs(u) - 21) < 2.74 && v < 8.56 && v > 5.61);
  if (confined && !ym.wasInside && mode === 0) { mode = 2; ym.first = true; pitch = c ? -.12 : .024; }
  if (!confined && ym.wasInside && ym.first && v > 8.22) { mode = 0; pitch = .11; ym.first = false; }
  if (!confined && ym.wasInside && ym.first && v <= 8.22) ym.wasInside = true;
  else ym.wasInside = confined;
  if (prev !== ym.deck && !ym.path && c && v < 2.14 && ym.deck) toast((ym.deck + 1) + 'F');
  if (!ym.path && inRoom && cls !== ym.lastCls) {
    toast(cls.name);
    ym.lastCls = cls;
    if (window.Classes && Classes.setCurrentSilent) Classes.setCurrentSilent(cls.id);
    if (window.UI && UI.syncClassPhoto) UI.syncClassPhoto(cls);
  }
  if (!inRoom && ym.lastCls) ym.lastCls = null;
}
function ymCameraRange(range, sp, h, dir) {
  const x = player.x, z = player.z, base = ymFloor(x, z) || 0;
  let max = ymInClass() ? 2.65 : 2.95;
  if (ymCore(...ymLocal(x, z))) max = 1.48;
  let length = Math.min(range, max);
  if (sp > 0) length = Math.min(length, Math.max(.12, (base + 3.17 - h) / sp));
  for (let a = .23; a < length; a += .105) {
    const cx = x - dir.x * a, cz = z - dir.z * a, cy = h + sp * a;
    const floor = ymFloor(cx, cz);
    if (floor !== null && ymInside(cx, cz) && (cy < floor + .32 || cy > floor + 3.33) && Math.abs(floor - base) < 2.33) return Math.max(.13, a - .108);
    if (ymInClass() && hit(cx, cz, .213) && cy < base + 1.615) return Math.max(.14, a - .141);
  }
  return length;
}
function ymCancel() { if (!ym.path) return; ym.path = null; ym.stall = 0; }
function ymWalkLine(x, z, a, b) {
  const n = Math.ceil(Math.hypot(a - x, b - z) / .16);
  for (let i = 1; i <= n; i++) if (hit(...ymWorld(mix(x, a, i / n), mix(z, b, i / n)), .309)) return false;
  return true;
}
function ymRoute(target) {
  const [u, v] = ymLocal(player.x, player.z);
  if (target && target !== ym && ClassRooms.byIdMap.size) {
    if (target.floor !== ym.deck) {
      ClassRooms.setFloor(target.floor);
      toast((target.floor + 1) + 'F · ' + target.name);
    }
    const doorU = target.uc + (target.doorU || 0), destV = YM_F + 1.4, inV = YM_F - 1.1;
    let path = [];
    if (v < YM_F) path.push([u, YM_F + 1.35]);
    path.push([doorU, destV], [doorU, inV]);
    if (ymWalkLine(u, v, ...path[0])) { ym.path = path; ym.routeIndex = 0; ym.stall = 0; ym.target = target; return true; }
    return false;
  }
  ClassRooms.setFloor(0);
  return true;
}
function ymGuide(dt) {
  const [u, v] = ymLocal(player.x, player.z);
  let point = ym.path[ym.routeIndex];
  while (point && Math.hypot(point[0] - u, point[1] - v) < .08) point = ym.path[++ym.routeIndex];
  if (!point) {
    ymCancel(); yaw = faceDir = ymHeading(PI / 2); pitch = .045;
    toast('已到 · ' + (ym.target && ym.target.name ? ym.target.name : '教室'));
    return { x: 0, z: 0 };
  }
  const [tx, tz] = ymWorld(...point);
  const a = tx - player.x, b = tz - player.z, d = Math.hypot(a, b);
  const target = Math.atan2(a, -b), angle = deltaAngle(yaw, target);
  yaw += angle * (1 - Math.exp(-9.2 * dt));
  pitch = mix(pitch, ym.deck ? .045 : .07, 1 - Math.exp(-6.9 * dt));
  if (Math.abs(angle) > .44) return { x: 0, z: 0 };
  const k = Math.min(d, (ym.deck ? 3.0 : 5.6) * dt) / d;
  return { x: a * k, z: b * k };
}
function ymContext() {
  if (driving || airborne || touring.active) return '';
  if (ym.path) return '停止带路';
  const cls = classAt();
  if (cls) return '查看毕业合照';
  if (ClassRooms.nearLift()) return '切换楼层';
  return '';
}
function ymAction() {
  const title = ymContext();
  if (!title) return false;
  if (ym.path) { ymCancel(); toast('已恢复自由漫游'); return true; }
  const cls = classAt();
  if (cls) {
    const large = $('b11PhotoLarge'); if (large) large.src = cls.photo;
    const title = $('b11PhotoTitle'); if (title) title.textContent = cls.name + ' · 毕业合影';
    const cap = $('b11PhotoCap'); if (cap) cap.textContent = '商城高中 2024 届 ' + cls.name + '毕业师生合影';
    const panel = $('b11PhotoPanel'); if (panel) panel.classList.remove('zoomed');
    if (window.Features && Features.openB11Photo) Features.openB11Photo(); else showModal('b11Photo');
    return true;
  }
  if (ClassRooms.nearLift()) {
    if (typeof showModal === 'function') showModal('floor');
    return true;
  }
  return false;
}
function ymUI() {
  const startBtn = $('showStart'); if (startBtn) startBtn.hidden = true;
  const title = ymContext();
  if (title !== ym.lastAction || (!title && $('ride').classList.contains('ym-action'))) {
    const svg = $('ride').querySelector('svg');
    if (svg) svg.innerHTML = title ? title === '停止带路' ? glyphs.close : title === '切换楼层' ? glyphs.air : glyphs.camera : glyphs.cart;
    $('ride').classList.toggle('ym-action', !!title); ym.lastAction = title;
  }
  if (title) { $('rideLabel').textContent = title; $('ride').title = title + ' (E)'; $('actbox').hidden = true; }
}
function ymClearAerial() { ym.beforeFlight = null; $('ymPin').hidden = true; }
function ymSwitchAerial(on) {
  if (!on) {
    if (ym.beforeFlight) Object.assign(drone, ym.beforeFlight);
    ymClearAerial(); return;
  }
  if (driving || touring.active) return;
  const here = areaName(player.x, player.z);
  if (!ymInside(player.x, player.z) && here !== ym.site.name) return;
  ym.beforeFlight = { ...drone };
  Object.assign(drone, { x: ym.site.x, z: ym.site.z - 16, yaw: -.654, pitch: .754, range: camera.aspect < .89 ? 182 : 261 });
  ym.pinPoint = new V();
}
function ymMarkRoof() {
  const p = ym.pinPoint.set(ym.site.x, ym.base + 6 * ym.rise + .39, ym.site.z - 2).project(camera);
  const x = (p.x + 1) * innerWidth / 2, y = (1 - p.y) * innerHeight / 2, tag = $('ymPin');
  tag.hidden = drone.range > 530 || p.z > 1 || p.z < -1 || x < 46 || x > innerWidth - 46 || y < 108 || y > innerHeight - 64;
  if (!tag.hidden) tag.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) translate(-50%,calc(-100% - 15px))';
}
function ymTick(t, dt) {
  if (airborne && ym.beforeFlight) ymMarkRoof();
  ClassRooms.tick(t, dt);
}

function teaching(o){
 let {w,d,n,type}=o,h=n*3.65
 let material=type==='glass'?ceramic:porcelain
 opening(o,type==='books'?'books':'study',material)
 let frontCorridor=['gallery','west','north'].includes(type)
 if(frontCorridor){
 corridor(o,1,type==='gallery'?'deep':type==='north'?'blue':'open')
 schoolWindows(o,-1,'plain')
 }else{
 schoolWindows(o,1,type)
 if(type==='books')schoolWindows(o,-1,'plain')
 else corridor(o,-1,type==='glass'?'blue':'open')
 }
 for(let s of [-1,1]){
 let x=s*(w/2+.024)
 for(let j=0;j<n;j++){
 box(x,j*3.65+.18,0,.103,.213,d+.096,0xc8cecc)
 if(s<0||type==='books')for(let k of [-1,1])face(x+s*.088,1.975+j*3.65,k*3.14,2.26,1.868,windows[j%2],s*PI/2)
 }
 box(x,.43,0,.104,.89,d+.1,0xbebbb3)
 box(x-s*.07,h*.53,-d*.444,.24,h-.72,.189,0xbfc5c2)}
 roofCap(w,d,h,0xe3e4de,false)
 if(type==='glass'){
 blueCorner(o)
 verticalGlazing(-9.07,d/2,h,3.72,1)
 box(-9.07,h+.51,d/2+1.429,4.08,2.96,.34,0xb42924)
 label('学',-9.07,h+.51,d/2+1.682,2.36,2.14,'#fff6de')
 honourPanel(w/2+.154,2.83,-.56,d-.81,4.385,PI/2,0)
 label('求实创新',w/2+.152,14,-1.3,2.32,10.7,'#a94432',null,PI/2,'KaiTi',true)
 }else if(type==='twin'){
 for(let s of [-1,1])verticalGlazing(s*22.8,d/2,h,5.82,0)
 honourPanel(w/2+.188,3.23,0,d-.46,4.49,PI/2,2)
 for(let s of [-1,1]){
    let x=s*(w+10.73)*.25,L=w*.5-5.405
    box(x,3.49,d/2+1.644,L,.207,3.463,0x9e9d90)
    box(x,3.377,d/2+3.35,L,.309,.158,0x777d76)
    box(x,.49,d/2+.25,L,.97,.401,0x9d9583)
    for(let k=0;k<7;k++){
     let u=s*(5.8+k*(L-.94)/6)
     box(u,1.71,d/2+3.102,.285,3.46,.273,0xe3e5df);solid(u,d/2+3.102,.29,.281,3.49)}
    for(let j=0;j<3;j++)box(x,.057+.057*j,d/2+3.842-.312*j,L,.123+.114*j,.319,0xb5ad9f)
   }
 }else if(type==='gallery'){
 for(let s of [-1,1]){
 let x=s*26.16
 box(x,(h+3.61)*.5,d/2+1.1,6.3,h-3.56,2.27,porcelain)
 for(let i=1;i<n;i++)for(let j of [-1,1])face(x+j*1.45,i*3.65+1.98,d/2+2.27,2.15,2.22,windows[3])
 box(x,h+.57,d/2,6.88,.88,5.45,0xe6e5db)
 for(let s of [-1,1]){box(x+s*2.934,1.83,d/2+2.19,.432,3.66,.598,porcelain);solid(x+s*2.934,d/2+2.19,.437,.602,h)}}
 staffWall(w/2,d)
 honourPanel(w/2-3.05,1.296,d/2+2.589,5.944,1.964,0,3)
 box(w/2-3.05,1.296,d/2+2.469,6.01,2.099,.169,0xa83425)
 }else if(type==='books'){
 for(let s of [-1,1])verticalGlazing(s*18.4,d/2,h,4.91,1)
 box(0,4.273,d/2+.68,16.18,1.31,1.46,0x405b61)
 label('图 书 馆',0,4.32,d/2+1.468,6.71,1.13,'#f6e6b5')
 }else if(type==='west'){
 for(let s of [-1,1]){
 let x=s*(w*.5-3.834)
 box(x,h/2+.14,d/2+1.24,7.48,h+.5,2.55,ceramic)
 for(let f=0;f<n;f++)face(x,f*3.65+1.86,d/2+2.576,4.85,2.244,windows[0])
 box(x,h+.6,d/2,9.64,.396,6.964,0x9aa6a7)
 solid(x,d/2+1.14,7.5,2.85,h)}
 }else if(type==='north'){
 for(let i=-6;i<=6;i++){
 let x=i*5.02
 shape('ring',x,h-1.88,d/2+2.13,4.64,3.372,3.422,trimWhite,0,0,0,false)}
 box(0,h-2.694,d/2+2.14,w,.833,.416,trimWhite)}
 blob(0,d*.5+.75,w*1.14,7.1)
}
flush()

function redRoof(x,y,z,w,d){
 let c=0xb34032,r=.268
 for(let s of [-1,1]){
 box(x,y+.65,z+s*d*.249,w+1.36,.265,d*.55,c,s*r)
 box(x,y-.081,z+s*(d*.52),w+1.54,.189,.246,0x933128)
 }
 box(x,y+1.463,z,w+1.59,.229,.432,0xd04c3c)
}
function archive(o){
 let {w,d}=o
 box(0,3.97,.62,w,7.94,d-1.5,porcelain);solid(0,.62,w,d-1.48,8.58)
 for(let j=0;j<2;j++){
 let y=2.01+3.85*j
 for(let k=-9;k<=9;k++){
 let x=k*4.267
 face(x,y,d*.5-.101,2.39,2.16,windows[(k+9)%3])
 face(x,y,-d*.5+1.339,2.66,2.12,windows[3],PI)
 if(!j&&!(k%5))classroomDoor(x+1.46,-d*.5+1.268,-1,0,true)}
 box(0,j*3.94+.159,-d/2-.302,w+.48,.36,3.736,0xd7d2c5)}
 for(let i=-10;i<=10;i++){
 let x=4.12*i
 box(x,3.995,-d/2-1.48,.582,7.99,.582,porcelain)
 box(x,.462,-d/2-1.48,.642,.954,.675,0xada89c)
 solid(x,-d/2-1.48,.597,.648,8)}
 box(0,4.52,-d/2-1.49,w+.24,1.13,.288,0xeee8de)
 box(0,5.128,-d/2-1.49,w+.37,.12,.347,0xa6aaa2)
 box(0,7.984,-.69,w+1.1,.37,d+3.55,0xe8e4d8)
 redRoof(0,8.284,-.69,w,d+3.4)
 label('校 史 馆',w/2+.062,4.65,.3,7.22,1.812,'#ad3528',null,PI/2)
 for(let i=0;i<3;i++)box(0,.056+.077*i,-d/2-2.751+.35*i,w+.39,.118+.154*i,.41,0xbeb8aa)
}
function simpleBlock(o){
 let {w,d,n,type}=o,h=n*3.52,light=type==='field'
 box(0,h/2,0,w,h,d,light?0xe9e8df:ceramic)
 solid(0,0,w,d,h)
 let cols=Math.floor(w/(light?4.35:4.84)),step=(w-1.183)/cols
 for(let s of [-1,1]){
 for(let j=0;j<n;j++){
 let y=j*3.52+1.87
 for(let i=0;i<cols;i++){
 let u=(i+.5-cols/2)*step
 if(!j&&Math.abs(u)<3.1)continue
 face(u,y,s*(d/2+.03),step*(light?.69:.786),2.102,windows[choose([0,1,2,3])],s<0?PI:0)
 if(light&&i%4===1&&j)aircon(u+step*.414,y-.676,s*(d/2+.271),s)}
 box(0,y-1.65,s*(d/2+.097),w,.212,.239,light?0xd1d6d3:0xb8bec0)
 for(let k of [-1,1])face(s*(w/2+.036),y,k*3.15,2.21,1.91,windows[0],s*PI/2)
 }
 face(0,1.576,s*(d/2+.08),6.46,3.108,windows[3],s<0?PI:0)
 box(0,3.548,s*(d/2+.756),8.73,.324,1.995,light?0x769499:0xa6a9a6)
 if(light||type==='lab'){
 for(let x of [-w*.211,w*.211]){
 box(x,h/2+.079,s*(d/2+.356),2.96,h+.158,1.14,0xcedbda)
 for(let j=0;j<n;j++)face(x,j*3.52+1.781,s*(d/2+.937),2.06,2.54,windows[4],s<0?PI:0)
 }}
 }
 roofCap(w,d,h,light?0xdedfd8:0xcacdca)
}
function dining(o){
 let {w,d,n,type}=o,h=n*4.55,second=type==='canteen',f=d/2
 opening(o,'food',porcelain,4.55)
 for(let s of [-1,1]){
 for(let j=0;j<n;j++){
 let y=2.39+j*4.55
 for(let k=-4;k<=4;k++){
 if(!j&&s>0&&Math.abs(k)<2)continue
 face(k*5.63,y,s*(f+.066),4.92,2.674,windows[j===0?3:0],s<0?PI:0)
 if(!j&&Math.abs(k)>1)aircon(k*5.63+1.76,3.49,s*(f+.362),s)}
 for(let k=-2;k<=2;k++)face(s*(w/2+.038),y,k*5.551,4.64,2.36,windows[0],s*PI/2)
 box(0,y-1.62,s*(f+.13),w,.412,.27,0xdfded7)}
 for(let k=-4;k<=4;k++)if(k!==0||s<0){
 let x=k*5.69
 cyl(x,2.213,s*(f+2.15),.675,4.47,ceramic,'round')
 cyl(x,.5,s*(f+2.15),.694,.942,second?0xa98b6f:0x3898af,'round');solid(x,s*(f+2.15),.684,.696,4.51)}
 box(0,4.68,s*(f+1.333),w+.416,.672,3.319,porcelain)
 for(let k of [-1,1])box(k*(w+10)/4,.476,s*(f+.045),(w-10)/2,.922,.188,second?0x94785d:0x4797ae)
 }
 for(let s of [-1,1]){
 let x=s*(w/2-4.74)
 for(let i=0;i<22;i++)box(x-s*i*.322,.099*(i+1),f+3.93,.34,.198*(i+1),2.72,0xc6c1b5)
 bar([x+s*.18,.81,f+5.244],[x-7.05*s,5.211,f+5.244],.52,second?0xb6a388:0x398dab,'box')
 solid(x-3.417*s,f+3.887,7.41,2.79,4.5)
 for(let i=0;i<2;i++){
 let px=s*(2.825+i*1.636)
 box(px,1.51,f+.29,.107,3.024,.141,0x3b4141)}
 }
 box(0,3.23,f+.45,10.14,.819,.12,0xb52d28)
 label('落实两个主体责任　　确保校园食品安全',0,3.251,f+.548,9.935,.57,'#fff4da',null,0,'Microsoft YaHei')
 box(0,h+.521,f-.444,20.555,1.73,1.12,0xbabdb4)
 label(o.name,0,h+.523,f+.19,8.761,1.15,'#fff3cb')
 roofCap(w,d,h,0xc2c5bd,false)
 for(let i=0;i<4;i++)for(let k of [-1,1])box((i-1.5)*9,h+.794,5.6*k,4.74,.678,3.807,0xadb5b4)
}
function dormitory(o){
 let {w,d,n,type}=o,H=n*3.65,f=d/2,east=type==='eastDorm',market=type==='market'
 box(0,H/2,0,w,H,d,porcelain);solid(0,0,w,d,H)
 let bays=Math.floor(w/4.522),step=(w-.59)/bays
 for(let j=0;j<n;j++){
 let y=j*3.65
 for(let i=0;i<bays;i++){
 let x=(i+.5-bays/2)*step
 face(x+.643,y+1.879,f+.056,2.183,1.814,windows[1+(i+j)%3])
 face(x,y+1.832,-f-.031,step*.698,1.977,windows[(i+j)%4],PI)
 if(!j||i%2===0)classroomDoor(x-1.272,f+.055,1,y,!j)
 if(j&&i%3===1)aircon(x+step*.362,y+.89,-f-.298,-1)}
 let trim=east?0xc4d5d9:0xd5dedf
 box(0,y+.081,f+.819,w+.17,.264,2.611,0xdadcd7)
 box(0,y+.23,-f-.065,w,.267,.197,trim)
 if(j){
 box(0,y+.726,f+2.079,w+.165,1.153,.21,trim)
 box(0,y+1.337,f+2.079,w+.213,.083,.234,0x8a9d9d)}
 for(let s of [-1,1])for(let k of [-1,1])face(w*.5*s+.026*s,y+1.85,k*3.21,2.32,1.712,windows[1],s*PI/2)}
 for(let k=0;k<=bays;k+=2){
 let x=(k-bays/2)*step
 box(x,H/2,f+1.941,.379,H,.431,east?0x8cabb5:0xbdcccb)
 solid(x,f+1.941,.389,.441,H)}
 for(let k=0;k<3;k++)box(0,.046+k*.054,f+2.831-k*.31,w,.092+k*.108,.346,0xcac4b7)
 roofCap(w,d,H,0xdce6e4)
 for(let s of [-1,1]){
 let x=s*(w/2-3.4)
 box(x,H*.5+.44,.81,6.9,H+.88,d+2.86,0xe7ece7)
 for(let j=0;j<n;j++){
 face(x,1.861+3.65*j,f+2.257,4.05,2.32,windows[0])
 box(x,3.46+j*3.65,f+2.292,6.93,.227,.296,0xbfcaca)}
 solid(x,1.69,6.92,d+1.21,H)}
 if(market){
 let px=-w*.5-.22
 for(let k of [-1,1]){
 let z=3.52*k
 box(px,1.895,z,.453,3.86,6.41,0x6d7172)
 for(let j=0;j<24;j++)box(px-.24,.248+.135*j,z,.039,.034,6.14,0x9c9b93,0,0,0,false)
 box(px-.147,4.16,z,1.681,.39,6.873,0x929c9e)}
 label('校园超市',px-.117,5.225,0,7.455,1.417,'#fffbe5','#256b70',-PI/2,'Microsoft YaHei')
 solid(px-.37,0,1.105,d,4.47)
 for(let k=0;k<3;k++)box(px-1.399+k*.325,.067+.061*k,0,.346,.135+.123*k,13.363,0xc5c0b9)}
 if(east){
 for(let j=0;j<23;j++){
 let x=6.1+j*.99
 box(x,1.243,f+2.48,.98,2.497,.779,0x992e30)
 for(let k=0;k<6;k++){
 box(x,.315+k*.385,f+2.884,.954,.366,.047,0xc83937)
 box(x+.329,.326+k*.385,f+2.921,.105,.034,.04,0xededdb)}
 if(j%6===2){box(x,1.678,f+2.922,.538,.732,.045,0xe8eddd);box(x,1.231,f+2.937,.328,.193,.063,slate)}}
 box(17.1,2.873,f+2.712,24.28,.162,2.061,0x763e39,.121)
 label('收 衣 柜',17.13,2.426,f+2.938,3.221,.428,'#fff6df','#a8322c')
 solid(17.1,f+2.526,23.9,1.317,2.78)
 for(let x of [-8,-6.95,2.5]){box(x,.573,f+3.67,.718,1.13,.773,0x299055);box(x,1.166,f+3.67,.81,.116,.824,0x3b604b)}
 }
}
function gym(o){
 let {w,d}=o
 box(0,6.727,0,w,13.46,d,0xe3e5df);solid(0,0,w,d,13.89)
 for(let s of [-1,1]){
 for(let k=0;k<11;k++){
 let z=(k-5)*7.863
 box(s*(w/2+.239),6.4,z,.546,11.92,6.53,0x285665)
 for(let j=0;j<4;j++)face(s*(w/2+.528),2.673+2.65*j,z,6.12,2.483,windows[4],s*PI/2)
 box(s*(w/2+.628),2.123,z-2.381,.904,4.256,.61,0x27786e)
 box(s*(w/2+.693),4.18,z,.918,.322,6.366,0x489b95)
 box(s*(w/2+.983),6.893,z-3.677,2.173,13.79,1.237,0xe9ede9)
 }
 for(let j=0;j<9;j++)for(let i=0;i<3;i++)face((j-4)*3.564,6.318+i*2.31,s*(d/2+.086),3.448,2.187,windows[3],s<0?PI:0)
 }
 box(0,13.74,0,w+1.436,.734,d+1.453,0xe8e8df)
 box(0,14.243,0,w-.47,.359,d-.42,0xb7bdbc)
 for(let x of [-8,0,8])for(let z of [11,20,29]){
 box(x,14.59,z,7.38,.481,7.9,0xe5e3dc)
 shape(new T.CylinderGeometry(.1,.68,1,4),x,15.229,z,7.067,1.235,7.199,0xf8f5e8,0,PI/4)}
 for(let i=0;i<3;i++)box(0,14.733,-11-8*i,6.65,.766,7.25,0xf0eee3)
 label('体 育 馆',w/2+1.01,12.479,14.6,9.672,1.39,'#144c59','#ebeee7',PI/2)
}
const flatFacades=[]
function balconyTexture(k){
 let map=tex(canvas(1024,512,(g,w,h)=>{
 g.fillStyle=['#cdc6bb','#ddd4c3','#dbcbc2','#d9d8d5'][k];g.fillRect(0,0,w,h)
 for(let j=0;j<4;j++){
 let x=j*256
 g.fillStyle='#b4aaa2';g.fillRect(x,0,4,512)
 g.fillStyle='#978b7d';g.fillRect(x+21,43,214,313)
 g.fillStyle=choose(['#526575','#748187','#677f8e','#3d505c']);g.fillRect(x+26,51,204,299)
 if(j%2===0){g.fillStyle='#b5b5a5';g.fillRect(x+34,57,58,288)}
 g.fillStyle='#e3e0d7';for(let i=0;i<4;i++)g.fillRect(x+26+i*66,54,6,297)
 g.fillRect(x+22,128,217,8)
 g.fillStyle='#555e5e';g.fillRect(x+16,359,231,10)
 if(j%2){g.fillStyle='#e2e3dd';g.fillRect(x+116,371,115,88);g.fillStyle='#84908c';g.beginPath();g.arc(x+161,414,32,0,TAU);g.fill()}
 }g.fillStyle='#716d675e';g.fillRect(0,465,w,47)
 }));return mat(0xffffff,{map})
}
for(let i=0;i<4;i++){let v=balconyTexture(i);flatFacades.push(v);dayWindows.push(v)}
function residence(o){
 let {w,d,n}=o,h=n*3.135,wall=choose([0xdbd4ca,0xd4c3b6,0xe5dbd1,0xdadad5])
 box(0,h*.5,0,w,h,d,wall);solid(0,0,w,d,h+.72)
 let count=Math.round(w/12.8),step=(w-.45)/count
 for(let j=0;j<n;j++){
 let y=1.622+3.135*j
 for(let s of [-1,1]){
 for(let i=0;i<count;i++){
 let x=(i+.5-count/2)*step
 face(x,y,s*(d*.5+.031),step-.122,3.094,choose(flatFacades),s>0?0:PI)
 if(s===1&&i%2===1){
 box(x,y-.09,d/2+.31,step*.49,3.07,.7,0xcccbc4)
 face(x,y+.1,d/2+.68,step*.465,2.17,windows[choose([0,1,2])])
 box(x,y-1.17,d/2+.764,step*.486,.59,.279,wall)}}
 face(s*(w/2+.014),y,-d*.195,2.023,1.75,windows[2],s*PI/2)
 box(0,y-1.462,s*(d/2+.062),w+.18,.089,.256,0xb2ada5,0,0,0,false)
 }}
 box(0,h+.233,0,w+.789,.46,d+.711,0xbcb9b0)
 box(0,h+.554,0,w-.39,.296,d-.381,choose([0x8c8e84,0xaca79c,0x868580,0x959891]))
 for(let i=0;i<3;i++)box((i-1)*w*.317,h+.94,-d*.303,4.28,1.26,3.16,0xc0bcb3)
}
for(let o of allPlots){
 let make={admin:adminBlock,glass:teaching,twin:ymBuilding,gallery:teaching,north:teaching,west:teaching,books:teaching,archive,food:dining,canteen:dining,dorm:dormitory,market:dormitory,eastDorm:dormitory,field:simpleBlock,office:simpleBlock,lab:simpleBlock,gym,housing:residence}[o.type]
 let level=terrainY(o.x,o.z);o.y=level;lots.push(o)
 // 记录这栋楼在实例化批次中占用的区间，用于火箭筒摧毁与定时复原
 lotSnap=new Map([...batches.entries()].map(([k,b])=>[k,b.a.length/16]))
 o._parts=[];o._flushedKeys=new Set();buildLot=o
 placed(o.x,level,o.z,o.rot,()=>make(o))
 // 尚未 flush 的批次（普通建筑在循环末尾统一 flush）
 for(let [k,b] of batches.entries()){const st=o._flushedKeys.has(k)?0:(lotSnap.get(k)||0),en=b.a.length/16;if(en>st)o._parts.push({b,start:st,end:en})}
 buildLot=null;lotSnap=null
 if(o.type==='gallery')seed=4082088681
}
flush()
// 批次内的引用在 flush 之后才能拿到最终 InstancedMesh（部分建筑在内部提前 flush）
for(let o of lots){o.parts=[];for(let q of o._parts){const mesh=q.mesh||(q.b&&q.b.mesh);if(mesh)o.parts.push({mesh,start:q.start,end:q.end})};delete o._parts;delete o._flushedKeys}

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

// Keep the articulated parts separate. Bake each rigid part into a single draw.
function bake(g){
let p=[],nor=[],col=[],idx=[],remove=[]
for(let o of g.children){
if(o.isGroup){bake(o);continue}
if(!o.isMesh||o.material.map||o.material.transparent||o.material.isMeshBasicMaterial)continue
o.updateMatrix();let geo=o.geometry.clone().applyMatrix4(o.matrix),n=p.length/3,cl=o.material.color
p.push(...geo.attributes.position.array);nor.push(...geo.attributes.normal.array)
for(let i=0;i<geo.attributes.position.count;i++)col.push(cl.r,cl.g,cl.b)
if(geo.index)for(let i of geo.index.array)idx.push(i+n)
else for(let k=n;k<p.length/3;k++)idx.push(k)
remove.push(o);geo.dispose()
}
if(p.length){g.remove(...remove);let geo=new T.BufferGeometry()
for(let [k,l] of [['position',p],['normal',nor],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(l,3))
geo.setIndex(idx);let o=new T.Mesh(geo,boneMat);o.receiveShadow=true;g.add(o)}
}
const boneMat=mat(0xffffff,{vertexColors:true})
function rounded(x,y,z,w,h,d,r,c){
let g=new T.BoxGeometry(w,h,d,6,6,6),p=g.attributes.position,n=g.attributes.normal
for(let i=0;i<p.count;i++){
let v=new V().fromBufferAttribute(p,i),u=new V(clamp(v.x,r-w/2,w/2-r),clamp(v.y,r-h/2,h/2-r),clamp(v.z,r-d/2,d/2-r))
v.sub(u).normalize();n.setXYZ(i,v.x,v.y,v.z);u.addScaledVector(v,r);p.setXYZ(i,u.x,u.y,u.z)}
return shape(g,x,y,z,1,1,1,c)
}
function student(detail=true,shirt=0xe93332,tail=false){
const root=group(scene),body=group(root,0,.83,0),head=group(body,0,.771,-.024),skin=0xf4b78d,navy=0x1c304b,hair=0x28222a,arms=[],legs=[]
parent=root
let shadow=blob(0,0,1.22,.88,.066)
parent=body
oval(0,.096,0,.42,.305,.285,navy)
shape(new T.CylinderGeometry(.196,.207,.49,14),0,.314,0,1,1,.753,shirt)
oval(0,.514,0,.485,.209,.33,shirt)
oval(0,.087,0,.465,.132,.34,shirt)
cyl(0,.59,0,.18,.21,skin)
shape('cyl',0,.56,0,.258,.097,.263,white)
if(detail){
box(0,.316,-.157,.016,.466,.02,0xffefda)
oval(0,.44,-.14,.41,.065,.049,white)
ball(-.101,.395,-.143,.067,.067,.024,0xf3d28a)
for(let s of [-1,1]){
oval(s*.153,.381,.006,.066,.425,.356,navy)
box(s*.155,.28,-.148,.052,.04,.031,0xa5b7c4)
}
rounded(0,.328,.205,.397,.515,.226,.081,0x193046)
rounded(0,.34,.253,.373,.486,.205,.079,0x294f63)
rounded(0,.245,.343,.321,.222,.127,.048,0x18364e)
rounded(0,.19,.365,.312,.126,.101,.028,0x346578)
rounded(0,.466,.353,.114,.083,.018,.008,0xe8b071)
box(0,.466,.366,.067,.027,.008,0x523d36)
box(.12,.297,.419,.017,.053,.018,0xffb544)
rounded(.219,.236,.212,.078,.18,.112,.028,0x264267)
cyl(.219,.347,.216,.07,.069,0x87c9d4);cyl(.219,.39,.216,.055,.026,white)
}
parent=head
ball(0,.008,-.023,.503,.535,.461,skin)
for(let s of [-1,1])oval(.238*s,-.031,-.021,.077,.13,.089,skin)
ball(0,.09,.015,.553,.513,.519,hair)
oval(0,.019,.091,.506,.353,.345,hair)
if(detail)for(let i=0;i<24;i++){
let a=i*2.4,h=R(.084,.239),r=.213*Math.sqrt(1-((h-.1)/.225)**2)
oval(r*Math.cos(a),h,.018+r*Math.sin(a),R(.107,.173),R(.177,.232),.121,choose([0x2a2328,0x30272b,0x392d2f,0x241f27]),.24,a,R(-.5,.5))}
let pony=group(head,0,.139,.195);parent=pony
ball(0,0,.046,.17,.147,.169,0xed4644);ball(0,.011,.127,.196,.214,.205,hair)
oval(0,-.17,.201,.191,.507,.188,hair,-.32);pony.visible=tail
let facial=group(head);parent=facial
for(let s of [-1,1]){
oval(.096*s,-.017,-.236,.043,.074,.031,0x271f24)
if(!detail)bar([0,-.124,-.224],[.049*s,-.105,-.217],.013,0x8b3c35)
if(detail){ball(.096*s-.002,.001,-.252,.014,.015,.009,white)
oval(.139*s,-.077,-.203,.067,.028,.032,0xf09b84)
oval(.096*s,.043,-.233,.073,.014,.025,0x3d2c27,0,0,-s*.116)
bar([0,-.124,-.224],[.048*s,-.109,-.217],.011,0xa74f42)}}
parent=head
for(let s of [-1,1]){
oval(.227*s,.066,-.073,.086,.232,.181,hair,-.22)
oval(.14*s,.157,-.167,.112,.244,.094,hair,.17,0,s*.5)}
let photo=null
if(detail){
let g=new T.PlaneGeometry(.425,.414,24,24),p=g.attributes.position
for(let i=0;i<p.count;i++){
let u=p.getX(i),v=p.getY(i)-.035
p.setXYZ(i,u,v,-.032-.239*Math.sqrt(Math.max(.04,1-(u/.252)**2-((v-.008)/.268)**2)))
}
g.computeVertexNormals()
photo=new T.Mesh(g,mat(0xffffff,{side:T.DoubleSide,transparent:true,depthWrite:false}));head.add(photo);photo.visible=false
}
for(let s of [-1,1]){
let hip=group(body,s*.113,.066,0),knee=group(hip,0,-.396,0),arm=group(body,s*.242,.508,0),elbow=group(arm,0,-.286,0)
legs.push({hip,knee,s});arms.push({arm,elbow,s})
parent=hip
shape('cyl',0,-.194,0,.193,.427,.207,navy)
parent=knee
oval(0,.001,0,.187,.197,.199,navy)
shape('cyl',0,-.175,.013,.16,.337,.176,navy)
if(detail){
parent=hip;box(.096*s,-.174,0,.012,.407,.035,0xf8eddd)
parent=knee;box(.08*s,-.162,.004,.01,.338,.036,0xf8eddd)
rounded(0,-.395,-.041,.183,.123,.333,.046,0xf8f2de)
rounded(0,-.441,-.042,.188,.048,.339,.021,0xced8db)
box(.09*s,-.38,-.041,.012,.039,.131,shirt)
box(0,-.378,.115,.145,.061,.02,shirt)
}else oval(0,-.393,-.036,.197,.156,.337,white)
parent=arm
oval(0,-.093,0,.166,.379,.189,shirt)
oval(0,-.046,0,.173,.081,.189,white)
parent=elbow
oval(0,-.096,0,.142,.332,.156,shirt)
cyl(0,-.206,0,.147,.049,white)
oval(0,-.297,0,.131,.181,.136,skin)
}
parent=null;bake(root)
return {root,body,head,arms,legs,facial,photo,pony,shadow}
}
const hero=student(), crowd=[]
function pose(a,t,phase,amount,run,jumping=false,seat=false){
let wave=Math.sin(phase),stride=amount*(.47+.435*run)
a.body.position.y=seat?.85:.817+(.044*run+.016)*amount*(.5-.5*Math.cos(2*phase))+.007*Math.sin(2.5*t)
a.body.rotation.x=seat?0:-amount*(.082+.133*run)
a.body.rotation.y=wave*.099*amount
a.head.rotation.x=.047+.113*amount+Math.sin(t*2.5)*.021
a.head.rotation.y=(1-amount)*Math.sin(t*1.35)*.13
a.pony.rotation.x=.17*Math.sin(phase)*amount-.13
for(let {hip,knee,s} of a.legs){
hip.rotation.x=seat?1.28:jumping?(s>0?.97:-.48):wave*s*stride+amount*(.165+.16*run)
knee.rotation.x=seat?-1.38:jumping?(-.82+.34*s):-.08-amount*(.12+.14*run+Math.max(0,s*Math.cos(phase))*(.56+.82*run))
hip.rotation.z=.04*s
}
for(let {arm,elbow,s} of a.arms){
arm.rotation.x=seat?.53:jumping?.12-s*.81:-wave*s*stride-.14-.41*amount
arm.rotation.z=s*(jumping?1:.104+amount*.08)
elbow.rotation.x=seat?.56:.21+amount*(.36+.86*run)
}}
for(let [x,z,x1,z1,num] of [
[-4.22,123,-4.22,52,2],[4.27,114,4.27,54,2],[-2.1,162,-2.1,139,1],[-27.5,34,21.5,34,2],
[-34.6,101,-34.6,-147,4],[-117,-28,-43,-28,3],[-117,-95,-43,-95,2],[31.1,103,31.1,-17,2],
[11,-35,91,-35,2],[48,6,94,6,1],[-22,-92,21,-92,2],[-34,-168,-34,-229,2],[1,-257,1,-346,2],
[-115,-241,-42,-241,1],[-84,40,-48,40,1],[-97,119,-45,119,1]]){
for(let i=0;i<num;i++){
let studentObj=student(false,choose([0xdf3033,0xcd2d29,0xfff9e5]),rand()<.42),off=R(-1.3,1.3)
studentObj.root.scale.setScalar(R(.86,1.01))
crowd.push({a:studentObj,x:x+(z===z1?0:off),z:z+(x===x1?0:off),dx:x1-x,dz:z1-z,len:Math.hypot(x1-x,z1-z),start:(i+.26)/num*1.92,speed:R(1.12,1.65)})}}
function animateCrowd(t,pos){
for(let o of crowd){
let {a,x,z,dx,dz,len,start,speed}=o
if(o.alive===false){
 const dd=t-o.deadAt
 if(t>=o.respawnAt){o.alive=true;o.hp=o.maxHp||45;a.root.rotation.z=0;a.root.position.y=floorLevel(a.root.position.x,a.root.position.z);a.shadow.visible=true;a.root.visible=true;continue}
 const p=a.root.position,d2=(p.x-pos.x)**2+(p.z-pos.z)**2,fall=clamp(dd*4.5,0,1)
 a.root.visible=dd<9&&d2<4900&&d2>(mode===2?6:1.2)
 if(!a.root.visible)continue
 a.root.rotation.z=-1.5*fall;a.root.position.y=floorLevel(p.x,p.z)+.16*fall;a.shadow.visible=false
 continue
}
if(o.alive===undefined){o.alive=true;o.maxHp=45;o.hp=45}
if(o.side){paceTrack(a,o.side,o.radius,o.offset+speed*t)
let d=a.root.position.distanceToSquared(pos)
a.root.visible=d>1.1&&d<4900&&a.root.position.distanceToSquared(camera.position)>3.9
if(a.root.visible)pose(a,t,10.2*t+o.offset,.93,.63)
continue}
let u=(start+t*speed/len)%2,k=u>1?2-u:u,xx=x+dx*k,zz=z+dz*k
let dist=(xx-pos.x)**2+(zz-pos.z)**2
a.root.visible=dist<81*81&&dist>(mode===2?5.9:1.14)
if(a.root.visible&&dist<70){
let cm=camera.position
let u=clamp(((xx-pos.x)*(cm.x-pos.x)+(zz-pos.z)*(cm.z-pos.z))/Math.max(.1,(cm.x-pos.x)**2+(cm.z-pos.z)**2),0,1)
if((xx-mix(pos.x,cm.x,u))**2+(zz-mix(pos.z,cm.z,u))**2<.7)a.root.visible=false}
if(!a.root.visible)continue
a.root.position.set(xx,floorLevel(xx,zz),zz);a.root.rotation.y=-Math.atan2(dx,-dz)+(u>=1?PI:0)
pose(a,t,t*(speed>3?9:6.6)+start,.91,speed>3?.8:0)
}}
function shuttle(){
let g=group(scene),green=0x11847b,body=0xfff8df,trim=0x213c45,seat=0x4e6a72,wheels=[]
parent=g
blob(0,0,3.52,6.24)
rounded(0,.462,0,1.91,.391,4.36,.133,green)
rounded(0,.57,-1.76,1.88,.87,.87,.16,body)
rounded(0,.61,1.87,1.86,.85,.53,.16,body)
rounded(0,.937,-1.79,1.92,.16,.79,.065,green)
rounded(0,.354,-2.187,1.94,.142,.108,.043,trim)
box(0,.652,-2.215,.62,.213,.026,0x187c65)
label('商高 01',0,.657,-2.231,.58,.186,'#fffde0',null,PI,'sans-serif')
box(0,.663,2.142,.72,.236,.066,green);label('商高 01',0,.663,2.183,.65,.178,'#fff',null,0,'sans-serif')
for(let s of [-1,1]){
box(s*.932,.423,0,.113,.23,3.88,green)
for(let z of [-1.46,1.45]){
let wheel=group(g,s*.921,.38,z);wheels.push(wheel)
parent=wheel
cyl(0,0,0,.734,.26,0x252f37,'cyl',0,PI/2)
cyl(s*.139,0,0,.441,.034,0xb8ced0,'cyl',0,PI/2)
cyl(s*.165,0,0,.18,.043,trim,'cyl',0,PI/2)
for(let i=0;i<5;i++)cyl(s*.164,.143*Math.cos(i*TAU/5),.143*Math.sin(i*TAU/5),.061,.029,slate,'pole',0,PI/2)
parent=g}
rounded(s*.595,.705,-2.191,.393,.205,.105,.046,0xffe699)
rounded(s*.665,.72,2.136,.293,.186,.074,.033,0xe3492c)
bar([s*.88,.91,-2],[s*.88,2.49,-1.57],.068,trim)
for(let z of [-.42,.77,1.935])cyl(s*.88,1.51,z,.067,1.952,trim)
for(let z of [-.38,.73,1.86]){box(s*.82,1.128,z-.12,.078,.082,.434,trim);cyl(s*.82,.974,z-.306,.069,.351,trim)}
bar([s*.879,1.62,-1.779],[s*1.121,1.65,-1.86],.046,trim)
rounded(s*1.13,1.682,-1.871,.173,.238,.124,.052,trim)
}
for(let z of [-.783,.35,1.461]){
rounded(0,.904,z,1.652,.178,.642,.064,seat)
rounded(0,1.202,z+.309,1.65,.543,.142,.051,seat)
box(0,1.23,z+.386,1.427,.067,.037,0xa0c3ae)
}
bar([-.394,.74,-1.49],[-.394,1.299,-1.237],.062,trim)
shape('ring',-.394,1.32,-1.224,.491,.491,.491,trim,-.992)
box(0,2.316,-1.583,1.763,.26,.068,green)
label('校 园 车',0,2.323,-1.644,1.185,.235,'#faffee',null,PI,'sans-serif')
rounded(0,2.504,.03,2.023,.213,4.44,.099,body)
rounded(0,2.432,.03,2.026,.092,4.443,.041,green)
for(let s of [-1,1]){box(s*.89,1.007,1.804,.094,.536,.69,green);label('商高',s*.947,1.039,1.8,.584,.337,'#ffffff',null,s*PI/2)}
box(0,1.604,-1.788,1.694,1.342,.028,mat(0x82cddd,{transparent:true,opacity:.17,depthWrite:false}),.274)
parent=null;bake(g);return {g,wheels}
}
const cart=shuttle()
cart.g.position.set(-7.66,0,222);cart.g.rotation.y=-.19


for(let s of [-1,1]){
let x=12.22*s
box(x,1.185,innerZ,.98,2.37,.99,0x948579)
for(let y of [.22,2.14,2.32])box(x,y,innerZ,1.13,.134,1.145,0x6d625b)
ball(x,2.761,innerZ,.79,.79,.79,0xe2d2ad)
solid(x,innerZ,1.08,1.15,2.64)
}
// Guard booth on the right of the inner gate.
function guardBooth(){
let x=7.98,z=innerZ-2.84,blue=0x285076,trim=0xf4f6f0,glassColor=0x42647a
box(x,.56,z,4.94,1.12,3.75,0xe7e4df)
box(x,1.877,z,4.83,1.73,3.66,glassColor)
box(x,2.85,z,4.96,.47,3.74,trim)
box(x,3.11,z,5.31,.37,4.19,blue)
box(x,3.32,z,5.46,.074,4.29,0x91b7c9)
box(x,.24,z,4.98,.42,3.82,blue)
for(let s of [-1,1]){
box(x+s*2.44,1.54,z-.04,.135,2.95,.117,trim)
for(let k of [-1,1])box(x+2.41*s,1.46,z+1.82*k,.206,2.96,.197,blue)
for(let y of [1.03,2.35,2.637])box(x,y,z,4.955,.096,3.74,trim)
}
for(let j=-2;j<=2;j++)box(x+j*.823,1.86,z+1.87,.063,1.7,.063,trim)
box(x-.147,1.13,z+1.93,1.08,2.26,.103,blue)
box(x-.147,1.61,z+1.99,.868,.926,.068,glassColor)
box(x+.218,.981,z+2.043,.05,.246,.06,0xb4bfbc)
for(let i=0;i<16;i++)box(x-2.257+i*.301,.713,z+1.888,.027,.44,.043,0xbecbce)
label('门 卫 值 班 室',x,2.832,z+1.903,2.94,.46,'#163a58',null,0,'Microsoft YaHei')
solid(x,z,5.06,3.93,3.38)
let px=4.83,pz=innerZ+1.31
cyl(px,.142,pz,.67,.227,0x333e48)
cyl(px,1.545,pz,.072,2.88,0x647072)
for(let k=0;k<10;k++){
let a=k*TAU/10,b=(k+1)*TAU/10
let rim=angle=>[px+Math.cos(angle)*1.634,2.54,pz+Math.sin(angle)*1.634]
let l=rim(a),r=rim(b),u=[l[0],2.38,l[2]],v=[r[0],2.38,r[2]]
let g=new T.BufferGeometry()
g.setAttribute('position',new T.Float32BufferAttribute([px,3.097,pz,...r,...l,...l,...r,...u,...r,...v,...u],3));g.computeVertexNormals()
shape(g,0,0,0,1,1,1,mat(k%2?0x365a50:0x456156,{side:T.DoubleSide}))
bar([px,2.91,pz],l,.034,0x313d37);bar(l,r,.033,0xeeecd3)
}
cyl(px,3.139,pz,.161,.137,0x34413c)
flat(px,.059,pz,3.78,3.73,shadowMat)
box(px+.064,.521,pz+.515,1.33,.93,.605,0xdedfd7)
box(px+.064,1.029,pz+.515,1.44,.11,.72,0x4f6664)
label('值 班',px+.064,.638,pz+.84,.99,.347,'#f3f7ed','#295270',0,'Microsoft YaHei')
box(px+.113,1.099,pz+.621,.43,.04,.31,0xdae3e5)
cyl(px+.487,1.241,pz+.531,.103,.309,0x286957)
solid(px+.064,pz+.324,1.464,1.09,2.61,false)
for(let s of [-1,1]){
let bx=s*11.73
box(bx,.917,innerZ+.776,1.58,1.627,.114,0xefd6a1)
box(bx,.94,innerZ+.85,1.495,1.519,.051,0xb42624)
label(s>0?'温馨提示':'校园文明',bx,1.449,innerZ+.885,1.38,.36,'#fff2c2',null,0,'Microsoft YaHei')
for(let i=0;i<3;i++)label((s>0?['车辆慢行','礼让行人','有序通行']:['爱护花木','文明出行','保持整洁'])[i],bx,1.079-i*.335,innerZ+.886,1.114,.26,'#fff2bc',null,0,'Microsoft YaHei')
solid(bx,innerZ+.727,1.61,.25,1.71,false)
}
for(let i=0;i<=6;i++){
let u=7.48+i*.51
box(u,.584,innerZ+.52,.062,.954,.052,i%2?0x292e2e:0xfad04f)
if(i<6)for(let s of [-1,1])bar([u,s<0?.12:1.01,innerZ+.581],[u+.51,s>0?.12:1.01,innerZ+.581],.052,i%2?0x292e2e:0xfad04f)
}
for(let y of [.154,1.036])box(9,y,innerZ+.577,3.18,.096,.081,0xffc333)
for(let x of [-6.95,7.68,8.55]){
let z=innerZ+2.84
box(x,.091,z,.433,.088,.43,0x333a3d)
shape('cone',x,.429,z,.371,.698,.371,0xef552d)
cyl(x,.442,z,.21,.115,white)
}
}
guardBooth()
flush()
function gateLeaf(anchor,dir,z,n,shade,number){
let sides=group(scene,anchor,0,z),carriage=group(scene,anchor,0,z)
let steel=shade?0x3c4e58:0xdde6ea,silver=shade?0x8a9ca7:0xf0f5f5
parent=sides
for(let i=0;i<=n;i++){
let x=dir*i*.546
for(let off of [-.248,.248]){
box(x,.996,off,.079,1.647,.074,steel)
box(x,1.678,off,.093,.18,.095,shade?0xceaa60:0xbb3632)
if(i<n){
bar([x,.227,off+.039],[x+dir*.546,1.398,off+.039],.062,silver,'box')
bar([x,1.398,off-.038],[x+dir*.546,.227,off-.038],.062,silver,'box')
cyl(x+dir*.273,.813,off,.106,.147,0x344650,'pole',PI/2)}
}
box(x,1.839,0,.136,.103,.683,silver)
cyl(x,.18,0,.25,.628,0x2e3d47,'cyl',PI/2)
box(x,.24,0,.096,.081,.55,steel)
}
parent=carriage
rounded(0,1.042,0,.532,1.91,.705,.07,steel)
for(let s of [-1,1]){
box(0,1.325,s*.36,.453,.821,.035,0x162834)
box(0,.512,s*.363,.404,.301,.043,0x35434a)
box(0,.827,s*.379,.397,.041,.05,0xf9d86d)
label('通行',0,1.373,s*.391,.432,.263,'#aaff8a',null,s===1?0:PI,'Microsoft YaHei')
for(let j=0;j<3;j++)box(0,.458+.06*j,s*.392,.291,.019,.019,0x9faeb1)
}
box(0,2.01,0,.461,.07,.557,0x354654)
box(0,2.076,0,.312,.082,.388,0xf77a2c)
cyl(0,.179,0,.261,.536,0x29323a,'cyl',PI/2)
parent=null;bake(sides);bake(carriage)
return {sides,carriage,place(x){sides.scale.x=Math.abs(anchor-x)/(.546*n);carriage.position.x=x}}
}
const outerLeft=gateLeaf(-16.39,1,outerZ,26,true,1)
const innerLeft=gateLeaf(-11.74,1,innerZ,19,false,2),innerRight=gateLeaf(11.74,-1,innerZ,19,false,2)
let openOne=0,openTwo=0
function placeGates(){
outerLeft.place(-2.37-openOne*3.08)
innerLeft.place(-1.505-3.05*openTwo)
innerRight.place(1.505+2.61*openTwo)
}
placeGates()
function moveGates(dt){
let dx=Math.abs(player.x),a=Math.abs(player.z-outerZ),b=Math.abs(player.z-innerZ)
let change=(value,d)=>clamp(value+(d<(driving?16:10)&&dx<10?1.21:d>17||dx>11?-.57:0)*dt,0,1)
let prev1=openOne,prev2=openTwo
openOne=change(openOne,a);openTwo=change(openTwo,b)
if(openTwo!==prev2||openOne!==prev1)placeGates()
}
function gateCollision(x,z,r){
if(Math.abs(z-outerZ)<.521+r&&Math.abs(x)<17.5+r&&(x< -2.091-3.08*openOne+r||x>3.29-r))return true
if(Math.abs(z-innerZ)<.45+r&&Math.abs(x)<12.32+r&&(x< -1.238-3.05*openTwo+r||x>1.238+2.61*openTwo-r))return true
return false
}


function makeGuard(){
let root=group(scene,guardX,0,guardZ),jacket=0x1c3250,pants=0x162638,cap=0x182c43,boots=0x19222c,reflector=0xe4f4ca,lime=0xb5d452,gold=0xf8bd4c,skin=0xeab18b
parent=root
blob(0,0,1.33,.976,.078)
for(let s of [-1,1]){
let x=s*.132
rounded(x,.522,0,.226,.849,.251,.074,pants)
rounded(x,.151,.064,.219,.164,.364,.059,boots)
rounded(x,.086,.063,.231,.065,.378,.022,0x111d28)
box(x+s*.112,.552,0,.015,.635,.02,0x718296)
}
rounded(0,1.17,0,.528,.643,.355,.105,jacket)
rounded(0,1.177,.016,.55,.456,.356,.064,0x223f5c)
rounded(0,.938,0,.552,.095,.375,.036,boots)
box(0,.936,.196,.12,.066,.026,0xb5c4ce)
for(let i=0;i<2;i++)rounded(0,1.073+.105*i,.015,.563,.059,.369,.029,i?reflector:lime)
for(let s of [-1,1]){
box(s*.196,1.314,.192,.056,.299,.018,lime)
box(s*.196,1.314,.203,.029,.295,.014,reflector)
box(s*.196,1.314,-.176,.052,.294,.017,lime)
box(s*.203,1.479,0,.147,.039,.231,boots)
box(s*.225,1.504,0,.015,.011,.179,gold)
}
box(0,1.346,.209,.278,.106,.013,0x152945)
label('保安',0,1.349,.221,.255,.105,'#fff',null,0,'Microsoft YaHei')
box(0,1.337,-.189,.286,.139,.02,0x152945)
label('保安',0,1.337,-.201,.256,.135,'#fff',null,PI,'Microsoft YaHei')
rounded(.224,1.216,.224,.127,.19,.066,.022,0x14212c)
box(.261,1.364,.225,.021,.191,.017,0x1c2832)
for(let i=0;i<4;i++)box(.225,1.19+i*.022,.259,.075,.009,.01,0x65707b)
cyl(0,1.506,0,.157,.14,skin)
let head=group(root,0,1.698,.013);parent=head
ball(0,0,0,.478,.494,.471,skin)
for(let s of [-1,1]){
oval(s*.226,-.024,.005,.072,.122,.079,skin)
oval(.09*s,-.012,.218,.036,.054,.022,0x241d21)
oval(.093*s,.042,.214,.078,.014,.025,0x342625,0,0,.063*s)
bar([0,-.113,.213],[s*.054,-.095,.204],.012,0x933f3e)
oval(.203*s,.048,-.015,.079,.15,.129,0x302937)
}
oval(0,.058,-.083,.474,.36,.322,0x282631)
cyl(0,.151,0,.49,.139,cap,'round')
cyl(0,.136,0,.493,.035,0x65798b,'round')
oval(0,.235,-.014,.559,.185,.531,jacket)
oval(0,.112,.196,.432,.052,.334,0x101d29,.064)
cyl(0,.207,.247,.084,.026,gold,'pole',PI/2)
ball(0,.207,.264,.044,.044,.024,0xe7eee1)
let arms=[]
for(let s of [-1,1]){
let arm=group(root,s*.313,1.39,0),elbow=group(arm,0,-.292,0)
parent=arm
oval(0,-.104,0,.19,.411,.204,jacket)
cyl(0,-.157,0,.189,.053,0x5e7690)
if(s>0){cyl(0,-.11,0,.194,.094,0xaf2826);box(.007,-.111,.098,.089,.017,.012,gold)}
parent=elbow
oval(0,-.099,.002,.163,.348,.187,jacket)
cyl(0,-.237,0,.14,.054,cap)
oval(0,-.322,.007,.129,.18,.147,skin)
arms.push({arm,elbow,s})
}
parent=null;bake(root);solid(guardX,guardZ,.59,.5,1.95,false)
return {root,head,arms}
}
const watch=makeGuard(),greeting=$('guardTip')
let greetTime=-100,canGreet=true,watchPoint=new V()
function checkGuard(){
let dx=player.x-guardX,dz=player.z-guardZ,d=Math.hypot(dx,dz)
if(watch.dead){
 const dd=t-watch.deadAt
 if(t>=watch.respawnAt){watch.dead=false;watch.hp=watch.maxHp||150;watch.root.rotation.z=0;watch.root.position.y=0;watch.root.visible=true}
 else{const fall=clamp(dd*4,0,1);watch.root.rotation.z=-1.48*fall;watch.root.position.y=.14*fall;watch.root.visible=d<140;greeting.hidden=true;return}
}
if(watch.hp===undefined){watch.hp=150;watch.maxHp=150}
watch.root.visible=d<87
if(d>16)canGreet=true
if(d<9.45&&canGreet){
greetTime=t;canGreet=false
$('guardText').textContent=driving?'慢点开，注意行人！':dz>0?'同学，欢迎回校！':'路上注意安全！'
}
let since=t-greetTime,waving=since<2.48
let a=d<12?Math.atan2(dx,dz):-.51
watch.root.rotation.y+=deltaAngle(watch.root.rotation.y,a)*.109
watch.head.rotation.x=.021*Math.sin(t*2.7)+(waving?.077*Math.sin(since*5.07):0)
watch.head.rotation.y=.068*Math.sin(t*1.82)
for(let {arm,elbow,s} of watch.arms){
let u=s<0&&waving?clamp(Math.min(since,2.48-since)*3,0,1):0
arm.rotation.z=s*(.082+u*1.056)
arm.rotation.x=-.037-u*.361
elbow.rotation.x=-.237-.04*Math.sin(t*2)-u*.235
elbow.rotation.z=s*u*(1.74+.314*Math.sin(since*7.8))
}
if(since>3.3||modal||d>=12||d<1){greeting.hidden=true;return}
watchPoint.set(guardX,2.36,guardZ).project(camera)
greeting.hidden=watchPoint.z<0||watchPoint.z>1||Math.abs(watchPoint.x)>1.01||watchPoint.y>.8||watchPoint.y<-.9
if(!greeting.hidden){
const safeBox=$('hud').getBoundingClientRect();greeting.style.left=clamp((watchPoint.x+1)*.5*innerWidth-safeBox.left,86,safeBox.width-86)+'px'
greeting.style.top=clamp((1-watchPoint.y)*.5*innerHeight-safeBox.top,touring.active&&innerWidth<=680?171:97,safeBox.height-42)+'px'
}}


const glyphs={
air:'<path d="m2 12 5-8 5 8 5-6 5 6-10 7z M2 16l10 7 10-7"/><circle cx="13.2" cy="4.5" r="1.7"/>',
map:'<path d="M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17 M15 5v17"/>',
person:'<circle cx="12" cy="7.7" r="4.25"/><path d="M3.5 21v-1.4a8.6 6 0 0 1 17 0V21"/>',
camera:'<path d="M8 6l1.7-2h4.6L16 6h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2z"/><circle cx="12" cy="13" r="4"/>',
rotate:'<path d="M21 10a9 9 0 0 0-16-4L3 9m0-5v5h5M3 14a9 9 0 0 0 16 4l2-3m0 5v-5h-5"/><circle cx="12" cy="12" r="2.8"/>',
cart:'<path d="M3 17H2v-5l2-3V5h15v6l3 2v4h-2M8 17h8M2 5h19M10 5v7M4 11h14M15 5v6"/><circle cx="6" cy="17" r="2.4"/><circle cx="18" cy="17" r="2.4"/>',
sun:'<circle cx="12" cy="12" r="4.6"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
moon:'<path d="M21 14A9.35 9.35 0 1 1 10 3a7.4 7.4 0 0 0 11 11Z"/>',
sunset:'<path d="M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 2v5m-3-3 3 3 3-3M2 9l2 2m16 0 2-2"/>',
help:'<circle cx="12" cy="12" r="9.25"/><path d="M9.1 9a3 3 0 1 1 4.6 2.5q-1.7.8-1.7 2.2M12 17h.01"/>',
expand:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
sound:'<path d="M3 9h4l5-5v16l-5-5H3z M16 9a4 4 0 0 1 0 6 M19 5a9.5 9.5 0 0 1 0 14"/>',
muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
run:'<circle cx="15" cy="4" r="2"/><path d="M5 11l2-3 5-1 4 5 4-1 M12 7l-2 6 5 3-1 6m-4-9-3 5H2"/>',
jump:'<path d="M12 17V3m-6 6 6-6 6 6M3 20h18"/>',
mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>'}
function icon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
$('sound').innerHTML=icon('muted')
let toastTimer=0
function toast(s){$('toast').innerText=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function hints(car=false){
$('control').innerHTML=car?'<span><kbd>W</kbd><kbd>S</kbd> 前进 / 倒车</span><span><kbd>A</kbd><kbd>D</kbd> 转向</span><span><kbd>空格</kbd> 鸣笛</span><span><kbd>E</kbd> 下车</span>':'<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 移动</span><span><kbd>Shift</kbd> 加速</span><span><kbd>空格</kbd> 跳跃</span><span>'+icon('mouse')+' 拖动视角</span>'
$('sprintTxt').innerText=car?'加速':'加速';$('jumpTxt').innerText=car?'鸣笛':'跳跃'
}
if(touch)document.body.classList.add('mobile')
timeSet(0);hints()

const frontStart=fromLocal(fieldPlans[0],-38,29),backStart=fromLocal(fieldPlans[1],-38,29)
const spots=[
 ['一道门',.15,255.6,.098,.112],['和字雕塑',-3.42,204,.157,.002],
 ['二道门',-.57,145.22,.089,.094],['林荫道',.23,99.06,.001,.072],
 ['聚贤楼',.32,44.16,-.017,-.097],['池塘与凉亭',-69.28,40.64,-1.131,.056],
 ['临池教学楼',-39.11,29.53,-.603,-.175],ymSpot(ym.site.name,-10.86,44.2,.078,-.187),
 ['后排教学楼',-100.6,-94.5,.487,-.185],['校史馆',-49.8,36.25,-2.205,-.052],
 ['北侧教学楼',77.15,79.161,-1.074,-.173],['西侧教学楼',75.349,51.37,-.836,-.155],
 ['前操场',...frontStart,-fieldPlans[0].rot,.117],['后操场',...backStart,-fieldPlans[1].rot,.117],
 ['篮球场',-303.5,76.1,.414,.118],['体育馆',-25.3,-271.65,-.97,-.05],
 ['第一食堂',4.4,-30.59,0,-.063],['第二食堂',13.6,-95.39,0,-.082],
 ['图书馆',67,-2.6,0,-.113],['实验楼',68.5,-37.75,0,-.129],
 ['东侧宿舍',-63.7,-198.85,-.526,-.137],['校园超市',-.82,-244.6,.64,.066],
 ['上坡路',1,-273.35,0,-.081],['滨河桥',-22.57,336.5,.343,.119]
,ymSpot('圆梦楼走廊',-21,7.15,0,.045),ymSpot('圆梦楼电梯',21,7.15,PI,.045),ymSpot('圆梦楼楼梯',-19.77,16.6,0,-.088),['名师风采榜',-32.72,-132.69,-1.5708,-.177],['百日誓师',-33.76,-66.59,-1.5708,-.193]
]
const nav=canvas(1226,1888,(g,w,h)=>{
 g.scale(2,2);g.translate(-mapBounds.x,-mapBounds.z);drawLand(g,true)
 function dot(x,z,r,c){g.beginPath();g.arc(x,z,r,0,TAU);g.fillStyle=c;g.fill()}
 for(let j=0;j<200;j++){
 let x=R(-350,-61),z=R(-497,-92)
 if(inPoly(x,z,ridgeLine))dot(x,z,R(2,8),choose(['#7db58c','#71a67a','#609a75']))}
 for(let s of [-1,1]){
 for(let z=51;z<129;z+=4.5)dot(s*7,z,1.9,'#6da269')
 for(let z=145;z<236;z+=5.2)dot(s*19,z,2.3,'#639769')
 for(let z=-340;z< -271;z+=6.5)dot(1+s*5.22,z,1.94,'#679d66')
 }
 for(let b of lots){
 rectAt(g,b.x+1.4,b.z+2.82,b.w,b.d,'#a4afa3',b.rot)
 let side=['glass','twin','gallery','west','north'].includes(b.type)?'#c69168':b.type==='admin'?'#5e8290':'#b0a495'
 let roof=b.type==='admin'?'#92b5c4':b.type==='housing'?'#c8c0b2':b.type==='archive'?'#bf6652':b.type==='gym'?'#98baba':['food','canteen'].includes(b.type)?'#d39769':b.type==='dorm'||b.type==='eastDorm'||b.type==='market'?'#becfc8':'#f0c28b'
 rectAt(g,b.x,b.z,b.w,b.d,side,b.rot);rectAt(g,b.x,b.z,b.w-2.59,b.d-2.58,roof,b.rot)}
 {
 const [x,z]=ymWorld(0,ym.rail+.85)
 rectAt(g,x,z,16.2,4.2,'#a84231',ym.site.rot)
 for(const u of ym.towers){const [a,b]=ymWorld(u,ym.rail);rectAt(g,a,b,6.7,4.2,'#457580',ym.site.rot)}
 }
 for(let f of fieldPlans){
 g.save();g.translate(f.x,f.z);g.rotate(-f.rot)
 rectAt(g,0,0,90,172,'#95cab8')
 for(let [r,c] of [[44,'#d5735f'],[35.7,'#71b67a']]){
 g.fillStyle=c;g.beginPath();g.roundRect(-r,-42-r,2*r,84+2*r,r);g.fill()}
 g.strokeStyle='#faffeb';g.lineWidth=.94;g.strokeRect(-30,-52,60,104);g.strokeRect(-30,0,60,0);g.beginPath();g.arc(0,0,9.15,0,TAU);g.stroke()
 g.restore()}
 for(let c of sportsCourts){
 rectAt(g,c.x,c.z,c.w,c.d,['#5fa58c','#6890b5','#da8b67'][c.kind],c.rot)
 rectAt(g,c.x,c.z,c.w-.1,.61,'#ecf6e8',c.rot)}
 gPath(g,pondEdge,0,'#65b2bf',true)
 rectAt(g,bridgeSpan.x,bridgeSpan.z,3.29,16.01,'#fffbe9',bridgeSpan.rot)
 dot(-103,29,4.29,'#ca8b49')
 rectAt(g,10.6,outerZ,12.6,3.42,'#9b826d')
 rectAt(g,-21.4,outerZ,8.19,5.19,'#c5a680')
 rectAt(g,8,innerZ-2.84,5.01,4.01,'#557694')
 for(let z of [innerZ,outerZ])for(let s of [-1,1])rectAt(g,s*10.21,z,16.27,1.34,'#647a83')
 // The continuous stroke is the guided run in the same local coordinates.
 gPath(g,guideRoute,4.51,'#fffbee')
 gPath(g,guideRoute,2.17,'#419c90')
 dot(0,monumentZ,6.4,'#53864f');dot(0,monumentZ,3.58,'#b47752')
})
const mapLabels=[
 ['滨河桥',-25,353,23],['一道门',48,245,0],['和字雕塑',60,191,1],['二道门',47,134,2],
 ['前操场',-202,131,12],['后操场',20,-409,13],['聚贤楼',0,2,4],
 ['临池教学楼',-82,0,6],[ym.site.name,ym.site.x,ym.site.z,7],['后排教学楼',-83,-131,8],['校史馆',-81,56,9],
 ['一食堂',4,-61,16],['二食堂',13,-129,17],['图书馆',72,-20,18],['实验楼',68,-59,19],['体育馆',-71,-292,15],
 ['西侧教学楼',69,29,11],['北侧教学楼',72,65,10],['超市',10,-258,21],
 ['宿舍区',42,-215,-1],['家属区',-238,-27,-1],['篮球场',-311,79,14],['山林',-171,-257,-1],['上坡路',33,-322,22]
]
function areaName(x,z){
 const area=ymArea(x,z);if(area)return area
 for(let s of spots)if(Math.abs(x-s[1])<5.95&&Math.abs(z-s[2])<5.95)return s[0]
 if(z>281)return '滨河桥'
 if(Math.abs(x)<42&&z>=228)return '一道门'
 for(let f of fieldPlans){let [u,v]=toLocal(f,x,z);if(Math.abs(u)<46&&Math.abs(v)<88)return f.name}
 for(let c of sportsCourts){let [u,v]=toLocal(c,x,z);if(Math.abs(u)<9.6&&Math.abs(v)<16.5)return '篮球场'}
 if(Math.abs(x)<24&&Math.abs(z-innerZ)<14.29)return '二道门'
 if(Math.abs(x)<26&&z>156&&z<221)return '和字雕塑'
 if(x<-46&&x>-119&&z>12&&z<41)return '池塘与凉亭'
 if(Math.abs(x)<26&&z>10&&z<=46)return '聚贤楼'
 if(z<-248&&z>-271&&x>1&&x<13)return '校园超市'
 if(z<-269&&z> -355&&Math.abs(x-1)<7.3)return '上坡路'
 for(let o of lots){
 let [u,v]=toLocal(o,x,z)
 if(Math.abs(u)<o.w/2+2.13&&v> -o.d/2-2.2&&v<o.d/2+12)return o.name}
 if(x<-135&&z<65)return '家属区'
 if(z<-170)return '生活区'
 if(z<11||x<-24&&z<100)return '教学区'
 if(z>138)return '校前广场'
 return '林荫道'
}
function drawMap(big=false){
 let c=big?$('mapBig'):$('radar'),g=c.getContext('2d'),w=c.width,h=c.height,s=big?w/mapBounds.w:2.46
 let {x,z}=player
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#bed7b0';g.fillRect(0,0,w,h);g.save()
 if(big){g.scale(s,s);g.translate(-mapBounds.x,-mapBounds.z)}
 else{g.translate(w/2,h/2);g.scale(s,s);g.translate(-x,-z)}
 g.drawImage(nav,mapBounds.x,mapBounds.z,mapBounds.w,mapBounds.d)
 if(big){
 g.textAlign='center';g.textBaseline='middle'
 for(let [title,lx,lz,i] of mapLabels){
 g.font='bold '+(i<0?16.8:title.length>4?17.05:19.4)+'px "Microsoft YaHei", sans-serif'
 g.strokeStyle='#fffbed';g.lineWidth=5.22;g.lineJoin='round';g.strokeText(title,lx,lz)
 g.fillStyle=i<0?'#537164':'#214649';g.fillText(title,lx,lz)}
 }
 let q=cart.g.position
 if(!driving){
 g.save();g.translate(q.x,q.z);let s=big?1.72:1;g.scale(s,s)
 g.fillStyle='#fba622';g.strokeStyle='white';g.lineWidth=1.41;g.beginPath();g.arc(0,0,5.6,0,TAU);g.fill();g.stroke()
 g.fillStyle='#704622';g.fillRect(-3,-1.8,6,3.1);g.fillRect(-2,-2.9,4,1);g.fillRect(-2.5,1.2,1.5,1.5);g.fillRect(1,1.2,1.5,1.5);g.restore()}
 g.translate(x,z);g.rotate(yaw)
 if(!big){g.fillStyle='#16797338';g.beginPath();g.moveTo(0,0);g.arc(0,0,31,-2.17,-.97);g.fill()}
 let sz=big?1.72:1.15;g.scale(sz,sz)
 g.fillStyle='#006b60';g.strokeStyle='white';g.lineWidth=1.8;g.lineJoin='round'
 g.beginPath();g.moveTo(0,-9);g.lineTo(6.6,6.4);g.lineTo(0,3.7);g.lineTo(-6.6,6.4);g.closePath();g.fill();g.stroke()
 g.restore()
}

let airborne=false
const drone={yaw:.12,pitch:.375,range:711.5,x:-141.7,z:-106}
function dronePose(){
 camera.zoom=1
 let {yaw:a,pitch:b,range:d,x,z}=drone
 let h=clamp(1.48/camera.aspect,1,2.14)
 camera.fov=clamp(29.85+Math.max(0,1.72-camera.aspect)*12.34,29.85,48)
 camera.near=1.1;camera.far=2800
 if(camera.view?.enabled)camera.clearViewOffset()
 camera.updateProjectionMatrix()
 let eye=new V(-Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))
 camera.position.set(x,0,z).addScaledVector(eye,d*h)
 camera.lookAt(x,0,z)
 sky.position.copy(camera.position);hero.root.visible=false
 scene.fog.density=period===2?.00083:.000405;petals.visible=false
}
function switchAir(on){
 if(on)ymCancel()
 if(airborne===on)return
 ymSwitchAerial(on)
 airborne=on;clearKeys();lastYaw=999;lastPitch=999;prevCam.set(1e5,1e5,1e5)
 document.body.classList.toggle('skyView',on)
 $('airTitle').textContent=on?'回到地面':'航拍'
 $('air').setAttribute('aria-pressed',String(on))
 $('air').setAttribute('aria-label',on?'回到地面':'航拍全景')
 $('guardTip').hidden=true
 if(on){speed=0;dronePose()}
 else{camera.near=.127;camera.far=2450;resize();scene.fog.density=period===2?.0048:.00323;cameraUpdate();updateUi()}
}
$('air').onclick=()=>switchAir(!airborne)
$('resetAir').onclick=()=>{
 ymClearAerial();Object.assign(drone,{yaw:.12,pitch:.375,range:711.5,x:-141.7,z:-106})}
$('land').onclick=()=>switchAir(false)
function fly(dt){
 let xx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),zz=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
 let a=drone.yaw,scale=dt*drone.range*.3
 drone.x=clamp(drone.x+scale*(xx*Math.cos(a)+zz*Math.sin(a)),-323,107)
 drone.z=clamp(drone.z+scale*(xx*Math.sin(a)-zz*Math.cos(a)),-454,282)
}
function choosePoint(x,z){
 for(let [title,lx,lz,i] of mapLabels)if(i>=0&&Math.abs(x-lx)<title.length*9.8&&Math.abs(z-lz)<14)return go(i)
 for(let f of fieldPlans){
 let [u,v]=toLocal(f,x,z)
 if(Math.abs(u)<49&&Math.abs(v)<91)return go(11+f.side)}
 for(let o of lots){
 let [u,v]=toLocal(o,x,z)
 if(Math.abs(u)>o.w*.5+1.5||Math.abs(v)>o.d*.5+1.5)continue
 let point=spots.findIndex(s=>s[0]===o.name)
 if(point!==-1)return go(point)
 for(let depth of [7,4,9,12,-o.d-5])for(let ux of [0,7,-7,14,-14]){
 let [a,b]=fromLocal(o,ux,o.d/2+depth)
 if(!hit(a,b,.33))return arrive(o.name,a,b,depth<0?PI-o.rot:-o.rot,-.115)}
 }
 let best=Infinity,j=0
 spots.forEach((s,i)=>{let d=Math.hypot(x-s[1],z-s[2]);if(d<best){best=d;j=i}})
 if(!hit(x,z,.36)&&best>18&&inPoly(x,z,boundary))return arrive(areaName(x,z),x,z,0,.123)
 go(j)
}
$('mapBig').onclick=e=>{
 let b=$('mapBig').getBoundingClientRect()
 choosePoint((e.clientX-b.left)/b.width*mapBounds.w+mapBounds.x,(e.clientY-b.top)/b.height*mapBounds.d+mapBounds.z)}
function arrive(name,x,z,dir=0,tilt=.122){
 ymReset(name)
 endTour();if(airborne)switchAir(false)
 if(driving)unseat();stopTrack()
 if(Math.hypot(x-cart.g.position.x,z-cart.g.position.z)<3.33){
 for(let s of [4,-4,6,-6])if(!hit(x+s,z,.33)){x+=s;break}}
 if(name==='圆梦楼走廊'||name==='圆梦楼电梯')ym.deck=1
 player.set(x,floorLevel(x,z),z);yaw=faceDir=dir;pitch=tilt;dist=5.32;mode=0;velY=0;grounded=true;amount=run=0;speed=0
 if(name==='圆梦楼走廊'||name==='圆梦楼电梯')ym.first=false
 if(name==='圆梦楼')dist=4.86
if(Math.abs(z-innerZ)>20)canGreet=true
 hero.root.position.copy(player);hero.root.rotation.y=-faceDir
 showModal();toast('已到达 · '+name);updateUi()
}


const bridgeLine={x:(bridgeA[0]+bridgeB[0])/2,z:(bridgeA[1]+bridgeB[1])/2,rot:Math.atan2(bridgeA[0]-bridgeB[0],bridgeA[1]-bridgeB[1])}
const gridBlocks=new Map(),gridSide=24
for(let o of obstacles){
 let hx=o.a*Math.abs(o.co)+o.b*Math.abs(o.si)+2.2,hz=o.b*Math.abs(o.co)+o.a*Math.abs(o.si)+2.2
 for(let i=Math.floor((o.x-hx)/gridSide);i<=Math.floor((o.x+hx)/gridSide);i++)
 for(let j=Math.floor((o.z-hz)/gridSide);j<=Math.floor((o.z+hz)/gridSide);j++){
 let key=i*1000+j;if(!gridBlocks.has(key))gridBlocks.set(key,[])
 gridBlocks.get(key).push(o)}
}
function onGardenBridge(x,z,extra=0){
 let [u,v]=toLocal(bridgeSpan,x,z)
 return Math.abs(u)<1.54+extra&&Math.abs(v)<7.99+extra
}
function hit(x,z,r,car=false){
 if(ymBlocked(x,z,r,car))return true
 if(z>262||x<-100||x>67||z<-150){
 let span=toLocal(bridgeLine,x,z),bridgeOk=Math.abs(span[0])<=8.13-r&&Math.abs(span[1])<61.42
 if(!bridgeOk&&!inPoly(x,z,boundary))return true
 }
 if(gateCollision(x,z,r))return true
 if(Math.hypot(x,z-monumentZ)<5.87+r)return true
 if(x<-51&&x>-112&&z>10&&z<44){
 if(Math.hypot(x+103,z-29)<4.54){if(car)return true}
 else if(inPoly(x,z,pondEdge)&&(car||!onGardenBridge(x,z)))return true
 }
 if(car){
 if(Math.abs(x)<7.7+r&&z>10-r&&z<21.9+r)return true
 for(let a of lots){
 if(a.gone)continue
 if(Math.abs(x-a.x)>a.w*.5+12||Math.abs(z-a.z)>a.d*.5+12)continue
 let [u,v]=toLocal(a,x,z)
 if(Math.abs(u)<a.w/2+r&&Math.abs(v)<a.d/2+r)return true}
 }
 const set=gridBlocks.get(Math.floor(x/gridSide)*1000+Math.floor(z/gridSide))
 if(set)for(let o of set){
 if(o.ym!==undefined&&o.ym!==(car?0:ym.deck))continue
 if(o.lot&&o.lot.gone)continue
 let u=x-o.x,v=z-o.z,dx=Math.abs(u*o.co-v*o.si)-o.a,dz=Math.abs(u*o.si+v*o.co)-o.b
 if(dx>=r||dz>=r)continue
 if(Math.max(0,dx)**2+Math.max(0,dz)**2<r*r)return true
 }
 if(!car){
 let u=x-cart.g.position.x,v=z-cart.g.position.z,ang=cart.g.rotation.y
 if(Math.abs(u*Math.cos(ang)-v*Math.sin(ang))<1+r&&Math.abs(u*Math.sin(ang)+v*Math.cos(ang))<2.12+r)return true}
 return false
}
function floorLevel(x,z){
 let ymHeight=ymFloor(x,z);if(ymHeight!==null)return ymHeight
 if(Math.abs(x)<7.42&&z<22&&z>9.72)return Math.min(3.446,Math.max(0,(21.981-z)*.455))
 if(z>265){let [u,v]=toLocal(bridgeLine,x,z)
 if(Math.abs(u)<8.5&&Math.abs(v)<64.11)return Math.abs(u)>6.19?.196:.104}
 if(x<-86&&x>-110&&z>10&&z<35){
 if(onGardenBridge(x,z)){let [u,v]=toLocal(bridgeSpan,x,z);return Math.max(.075,archRise(v))}
 if(Math.hypot(x+103,z-29)<4.54)return .623}
 if(z<-317&&z>-492){let [u,v]=toLocal(fieldPlans[1],x,z);if(Math.abs(u)<46&&Math.abs(v)<88)return 14}
 if(z>-147&&z<102&&Math.abs(x)>32){
  for(let o of galleryFloors){
   if(Math.abs(x-o.x)>o.w/2)continue
   let v=(z-o.z)*o.side
   if(v>=-.02&&v<o.width+.784)return .25*clamp((o.width+.784-v)/.811,0,1)
  }
 }
 return terrainY(x,z)
}

let player=new V(.15,0,255.6),yaw=.098,heading=0,driving=false,carYaw=0,speed=0,faceDir=.07,mode=0,dist=5.32,pitch=.112,meters=0,t=0,phase=0,amount=0,run=0,velY=0,modal='',active=true,turning=0,photoPending=false
let keys=new Set(),stick={x:0,y:0},pointers=new Map(),zoomSpan=0,sprinting=false,grounded=true,latest=0,ambient=0
const held=(...codes)=>codes.some(c=>keys.has(c))?1:0,deltaAngle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))

function clearKeys(){keys.clear();pointers.clear();stick.x=stick.y=0;sprinting=false;$('knob').style.transform='';$('sprint').classList.remove('pressed');if(window.Features)Features.clearInput()}
function showModal(m=''){
$('guardTip').hidden=true
clearKeys();if(modal==='photo')releaseShot()
if(modal){$(modal+'Modal').hidden=true}
modal=m
if(m){$(m+'Modal').hidden=false
if(m==='map'){$('tourLabel').textContent=touring.active?'停止自动跑，恢复自由漫游':'沿三色线跑到后操场';drawMap(true);for(let b of $('places').children)b.classList.toggle('here',b.textContent===areaName(player.x,player.z))}
if(m==='role')openEditor()
if(m==='online'&&window.Features)Features.openOnline()
}else{$('game').focus({preventScroll:true});if(window.Features)Features.onModalClosed()}
}
window.onblur=clearKeys
window.addEventListener('resize',()=>{lastYaw=999;resize();if(modal==='map')drawMap(true)})
document.querySelectorAll('.modal').forEach(m=>{m.addEventListener('click',e=>{if(e.target===m)showModal()});m.querySelector('.close').onclick=()=>showModal()})
$('mapBtn').onclick=$('mini').onclick=()=>showModal('map')
$('help').onclick=()=>showModal('help')
$('avatar').onclick=()=>showModal('role')
$('home').onclick=()=>go(0)
$('time').onclick=()=>{timeSet((period+1)%3);toast(['晴日 · 滨河路','晚霞 · 日落时分','夜晚 · 华灯初上'][period])}
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}}
function cycleView(){
ymCancel();ym.first=false
endTour()
mode=(mode+1)%3
if(mode===1){yaw=faceDir+PI;pitch=.084}
if(mode===2){yaw=faceDir;pitch=.034}
if(!mode){yaw=faceDir;pitch=.176}
toast(['跟随视角','正面视角','第一视角'][mode])}
$('view').onclick=cycleView
$('take').onclick=()=>{photoPending=true}
// A second, explicit tap keeps Web Share inside the iOS activation window.
let shotFile=null,shotObjectUrl='',shotBusy=false
function releaseShot(){
 if(shotObjectUrl)URL.revokeObjectURL(shotObjectUrl)
 shotObjectUrl='';shotFile=null
 $('photoPreview').removeAttribute('src');$('photoDownload').removeAttribute('href')
}
function shoot(){
 if(shotBusy)return
 shotBusy=true
 const name='商城高中_'+areaName(player.x,player.z)+'_'+Date.now()+'.jpg'
 captureFrame().toBlob(blob=>{
  shotBusy=false
  if(!blob){toast('照片生成失败，请再试一次');return}
  if(modal)return
  releaseShot()
  shotFile=new File([blob],name,{type:'image/jpeg'})
  shotObjectUrl=URL.createObjectURL(shotFile)
  $('photoPreview').src=shotObjectUrl
  $('photoDownload').href=shotObjectUrl;$('photoDownload').download=name
  let supported=false
  try{supported=!!navigator.canShare?.({files:[shotFile]})}catch{}
  let native=!!window.webkit?.messageHandlers?.campusPhoto
  $('photoShare').hidden=!supported&&!native
  $('photoDownload').hidden=native
  $('photoShare').textContent=native?'存储或分享':'分享照片'
  $('photoHint').textContent=supported||native?'在分享菜单中选「存储图像」，或长按照片保存。':'可长按照片存储图像，也能保存到「文件」。'
  showModal('photo')
 },'image/jpeg',.957)
}
$('photoShare').onclick=async()=>{
 if(!shotFile)return
 try{
  const bridge=window.webkit?.messageHandlers?.campusPhoto
  if(bridge){
   const f=new FileReader()
   f.onload=()=>bridge.postMessage(String(f.result).split(',')[1])
   f.readAsDataURL(shotFile);return
  }
  await navigator.share({files:[shotFile]})
 }catch(e){if(e.name!=='AbortError')$('photoHint').textContent='请长按上方照片，再选择「存储图像」。'}
}

function go(i){arrive(...spots[i])}
spots.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>go(i);$('places').appendChild(b)})
let soundOn=false,ac=null,vol=null
function chirp(f,len,a=.04,shape='sine',end=f,delay=0){
if(!ac||!soundOn||ac.state==='closed')return
const oscillator=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
oscillator.type=shape;oscillator.frequency.setValueAtTime(f,t);oscillator.frequency.exponentialRampToValueAtTime(end,t+len)
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(a,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+len)
oscillator.connect(g);g.connect(vol);oscillator.start(t);oscillator.stop(t+len+.01)}
$('sound').onclick=$('helpSound').onclick=()=>{
try{
if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();vol=ac.createGain();vol.connect(ac.destination)}
ac.resume();soundOn=!soundOn;vol.gain.value=soundOn?.72:0
$('sound').innerHTML=icon(soundOn?'sound':'muted');$('sound').title=$('helpSound').innerText=soundOn?'关闭声音':'打开声音'
chirp(720,.18,.08,'sine',884);toast(soundOn?'已开启环境声':'已静音')
}catch{toast('暂时无法播放声音')}}
function jump(){
ymCancel()
endTour()
if(driving){if(!soundOn)$('sound').click();chirp(465,.36,.09,'triangle');chirp(584,.36,.07,'triangle');return}
if(ymInside(player.x,player.z)&&grounded){grounded=false;velY=3.26;chirp(226,.13,.025,'sine',321);return}
if(grounded){grounded=false;velY=5.58;chirp(226,.17,.043,'sine',358)}}
function carHit(x,z,a){
for(let k of [-1.25,0,1.25])if(hit(x+Math.sin(a)*k,z-Math.cos(a)*k,1.024,true))return true
return false}
function nearCart(){return Math.hypot(player.x-cart.g.position.x,player.z-cart.g.position.z)<4.5}
function hail(){
let checkAngle=mode===1?yaw-PI:yaw
for(let r of [4.1,5.3,7.4,10,14,19])for(let d of [-.7,.7,0,1.48,-1.48,2.3,-2.3,3.14]){
let x=player.x+Math.sin(checkAngle+d)*r,z=player.z-Math.cos(checkAngle+d)*r
if(carHit(x,z,checkAngle))continue
cart.g.position.set(x,floorLevel(x,z),z);cart.g.rotation.y=-checkAngle
if(r>4.5){yaw=checkAngle+d;mode=0;toast('车在前方 '+Math.round(r)+' 米，走近即可上车')}
else toast('校园车已到，点右侧「上车」')
return}
toast('这里太窄了，请到空旷处叫车')}
function unseat(){driving=false;speed=0;scene.add(hero.root);hero.root.rotation.set(0,0,0);hints()}
function ride(){
if(!driving&&ymAction())return
endTour()
if(!driving&&Math.abs(player.x)<7.71&&player.z<21.96&&player.z>10){toast('请先走下台阶再上车');return}
if(driving){
for(let radius of [2.08,2.9,3.8,5])for(let offset of [-PI/2,PI/2,-1,1,PI,0,2.5,-2.5]){
let x=player.x+Math.sin(carYaw+offset)*radius,z=player.z-Math.cos(carYaw+offset)*radius
if(hit(x,z,.316))continue
unseat();player.set(x,floorLevel(x,z),z);mode=0;yaw=faceDir=carYaw;pitch=.17;toast('已下车');return}
toast('车旁空间不足，请驶到空地');return
}
if(!nearCart())return hail()
if(!grounded)return
driving=true;cart.g.add(hero.root);hero.root.position.set(-.39,.206,-.748);hero.root.rotation.set(0,0,0)
yaw=carYaw=faceDir=-cart.g.rotation.y;player.copy(cart.g.position);speed=0;pitch=.26;mode=0;turning=0;hints(true);toast('已上车 · 前后行驶，左右转向')}
$('ride').onclick=$('action').onclick=ride
window.addEventListener('keydown',e=>{
const _tag=e.target&&e.target.tagName
if(_tag==='INPUT'||_tag==='TEXTAREA'||_tag==='SELECT'){if(e.code==='Escape'){e.target.blur();if(e.target.id==='chatInput'&&window.Features)Features.closeChat()}return}
if(birthdayKey(e))return
if(e.ctrlKey||e.metaKey||e.altKey)return
if(e.code==='Escape'){if(modal)showModal();else if(airborne)switchAir(false);else if(touring.active)endTour('已恢复自由漫游');else if(mode)cycleToThird();return}
if(modal){if(modal==='map'&&e.code==='KeyR'&&!e.repeat){showModal();startTour();return}if(e.code==='KeyM'&&modal==='map'||e.code==='KeyH'&&modal==='help')showModal();return}
if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
keys.add(e.code)
if(window.Features&&Features.inMatch&&Features.inMatch()){if(!e.repeat)Features.matchKey(e);return}
if(!e.repeat&&window.Features&&Features.freeKey(e))return
if(e.repeat)return
if(e.code==='KeyG'){switchAir(!airborne);return}
if(airborne&&!['KeyP','KeyM','KeyH'].includes(e.code))return
switch(e.code){
case 'Space':jump();break
case 'KeyR':startTour();break
case 'KeyM':showModal('map');break
case 'KeyV':cycleView();break
case 'KeyP':photoPending=true;break
case 'KeyH':showModal('help');break
case 'KeyE':ride();break
}})
function cycleToThird(){mode=0;yaw=faceDir;pitch=.176}
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('mobile')},{passive:true})
const gl=$('game')
function span(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
gl.onpointerdown=e=>{gl.setPointerCapture(e.pointerId);gl.focus();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2)zoomSpan=span()}
gl.onpointermove=e=>{
let old=pointers.get(e.pointerId);if(!old)return
let dx=e.clientX-old.x,dy=e.clientY-old.y
pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
if(pointers.size===2){let d=span();if(airborne){drone.range=clamp(drone.range*Math.max(1,zoomSpan)/Math.max(1,d),78,1180);zoomSpan=d;return}dist=clamp(dist+(zoomSpan-d)*.024,2.25,13);zoomSpan=d;return}
if(airborne){drone.yaw+=dx*.004;drone.pitch=clamp(drone.pitch+dy*.003,.136,1.54);return}
yaw+=dx*.005;pitch=clamp(pitch+dy*.004,-.35,1.24);turning=t+1.7}
gl.onlostpointercapture=gl.onpointerup=gl.onpointercancel=e=>pointers.delete(e.pointerId)
gl.onwheel=e=>{e.preventDefault();if(airborne){drone.range=clamp(drone.range*Math.exp(e.deltaY*.00095),78,1180);return}dist=clamp(dist+e.deltaY*.0055,2.25,13) }
gl.oncontextmenu=e=>e.preventDefault()
let stickId=null
function stickMove(e){if(e.pointerId!==stickId)return
let b=$('joystick').getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
let r=b.width*.35,m=Math.max(r,Math.hypot(x,y));stick.x=x/m;stick.y=-y/m
$('knob').style.transform='translate('+stick.x*r+'px,'+(-stick.y*r)+'px)'}
$('joystick').onpointerdown=e=>{stickId=e.pointerId;$('joystick').setPointerCapture(stickId);stickMove(e)}
$('joystick').onpointermove=stickMove
$('joystick').onlostpointercapture=()=>{stickId=null;stick.x=stick.y=0;$('knob').style.transform=''}
$('sprint').onpointerdown=e=>{sprinting=true;$('sprint').classList.add('pressed');$('sprint').setPointerCapture(e.pointerId)}
$('sprint').onlostpointercapture=()=>{sprinting=false;$('sprint').classList.remove('pressed')}
$('jump').onpointerdown=jump


let source=null,original=null,cut={x:0,y:0,scale:1.85},portraitUrl='',hairChoice=false,selectedHair=false,previewKit=null,spin=PI+.13,editorDirty=true,gen=0
const faceKey='shanggao-portrait-v1',hairKey='shanggao-hair-v1'
function setFace(actor,url){
let m=actor.photo.material,token=actor.token=(actor.token||0)+1
if(m.map){m.map.dispose();m.map=null}
actor.photo.visible=false;actor.facial.visible=true;m.needsUpdate=true
if(!url)return
let img=new Image()
img.onload=()=>{if(token!==actor.token)return;m.map=tex(img);m.needsUpdate=true;actor.photo.visible=true;actor.facial.visible=false;editorDirty=true}
img.src=url
}
try{portraitUrl=localStorage.getItem(faceKey)||'';hairChoice=localStorage.getItem(hairKey)==='1'}catch{}
hero.pony.visible=hairChoice;setFace(hero,portraitUrl)
function makeEditor(){
let miniScene=new T.Scene(),model=student(),cam=new T.PerspectiveCamera(32,504/684,.1,15)
miniScene.add(model.root)
let light=new T.DirectionalLight(0xfff5e0,2.12)
light.position.set(-3,5,4);miniScene.add(light,new T.HemisphereLight(0xf3faff,0xffecda,1.91))
miniScene.background=tex(canvas(504,684,(g,w,h)=>{
let grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#c1e3e3');grad.addColorStop(1,'#f2e7ca');g.fillStyle=grad;g.fillRect(0,0,w,h)
g.fillStyle='#ffffff63';g.beginPath();g.arc(260,315,204,0,TAU);g.fill()
}))
let rend=new T.WebGLRenderer({canvas:$('preview'),antialias:true,alpha:false,preserveDrawingBuffer:true});rend.setSize(504,684,false)
return {miniScene,cam,rend,model}}
function renderEditor(){
if(!previewKit)return
let {model,cam,miniScene,rend}=previewKit
model.root.rotation.y=spin;pose(model,0,0,0,0)
model.pony.visible=selectedHair
cam.position.set(0,1.522,source?1.95:3.76);cam.lookAt(0,source?1.449:.967,0)
rend.render(miniScene,cam);editorDirty=false
}
function hair(s){
selectedHair=s;editorDirty=true;$('shortHair').classList.toggle('sel',!s);$('ponyHair').classList.toggle('sel',s)}
$('shortHair').onclick=()=>hair(false);$('ponyHair').onclick=()=>hair(true)
let previewDrag=0
$('preview').onpointerdown=e=>{previewDrag=e.clientX;$('preview').setPointerCapture(e.pointerId)}
$('preview').onpointermove=e=>{if(!$('preview').hasPointerCapture(e.pointerId))return;spin+=(e.clientX-previewDrag)*.019;previewDrag=e.clientX;editorDirty=true}
function openEditor(){
if(!previewKit)previewKit=makeEditor()
let id=++gen;original=null;source=null;spin=PI+.11;hair(hairChoice)
$('zoom').disabled=true;$('upload').value='';$('zoom').value=1.85
setFace(previewKit.model,portraitUrl);cropDraw()
if(portraitUrl){let pic=new Image();pic.onload=()=>{if(id===gen){original=pic;cropDraw()}};pic.src=portraitUrl}
}
let faceCanvas=canvas(440,440,()=>{})
function cropDraw(){
const g=$('crop').getContext('2d'),c=faceCanvas.getContext('2d')
g.fillStyle='#d4e6e1';g.fillRect(0,0,440,440)
if(source){
let k=Math.max(440/source.width,440/source.height)*cut.scale
c.clearRect(0,0,440,440);c.drawImage(source,220-source.width*k/2+cut.x,220-source.height*k/2+cut.y,source.width*k,source.height*k)
g.drawImage(faceCanvas,0,0)
c.save();c.translate(220,220);c.scale(.993,1.05)
let mask=c.createRadialGradient(0,0,133,0,0,215);mask.addColorStop(0,'white');mask.addColorStop(.53,'#ffffffda');mask.addColorStop(1,'#ffffff00')
c.globalCompositeOperation='destination-in';c.fillStyle=mask;c.fillRect(-270,-270,540,540);c.restore()
let m=previewKit.model.photo.material
if(m.map?.image!==faceCanvas){
previewKit.model.token=(previewKit.model.token||0)+1
if(m.map)m.map.dispose()
m.map=tex(faceCanvas);m.needsUpdate=true;previewKit.model.photo.visible=true;previewKit.model.facial.visible=false
}
m.map.needsUpdate=true;editorDirty=true
}else if(original)g.drawImage(original,0,0,440,440)
g.beginPath();g.rect(0,0,440,440);g.ellipse(220,220,189,208,0,0,TAU)
g.fillStyle='rgba(17,46,59,.52)';g.fill('evenodd')
g.lineWidth=4;g.strokeStyle='#fbffeb';g.setLineDash([11,10]);g.beginPath();g.ellipse(220,220,187,206,0,0,TAU);g.stroke()
g.setLineDash([]);g.strokeStyle=source||original?'#fff8bd':'#588782';g.lineWidth=4
for(let s of [-1,1]){g.beginPath();g.moveTo(220+s*59,198);g.lineTo(220+s*128,198);g.stroke()}
g.beginPath();g.moveTo(163,308);g.quadraticCurveTo(220,329,277,308);g.stroke()
}
$('choose').onclick=$('crop').ondblclick=()=>$('upload').click()
$('upload').onchange=()=>{
const file=$('upload').files[0];if(!file)return
let id=++gen,url=URL.createObjectURL(file),img=new Image()
img.onload=()=>{
URL.revokeObjectURL(url);if(id!==gen)return
source=img;original=null;cut={x:0,y:0,scale:1.85};$('zoom').value=cut.scale;$('zoom').disabled=false;spin=PI;cropDraw()}
img.onerror=()=>{URL.revokeObjectURL(url);$('choose').textContent='重选 JPG 或 PNG'}
img.src=url}
let drag=null
$('crop').onpointerdown=e=>{
if(!source){$('upload').click();return}
$('crop').setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY}}
$('crop').onpointermove=e=>{
if(!source||!$('crop').hasPointerCapture(e.pointerId))return
let k=440/$('crop').getBoundingClientRect().width
cut.x+=k*(e.clientX-drag.x);cut.y+=k*(e.clientY-drag.y);drag={x:e.clientX,y:e.clientY};cropDraw()}
$('zoom').oninput=()=>{let next=+$('zoom').value;cut.x*=next/cut.scale;cut.y*=next/cut.scale;cut.scale=next;cropDraw()}
$('clear').onclick=()=>{gen++;original=source=null;$('zoom').disabled=true;$('upload').value='';setFace(previewKit.model,'');cropDraw();editorDirty=true}
$('save').onclick=()=>{
portraitUrl=source?faceCanvas.toDataURL('image/webp',.94):original?portraitUrl:''
hairChoice=selectedHair;hero.pony.visible=hairChoice;setFace(hero,portraitUrl)
let saved=true
try{if(portraitUrl)localStorage.setItem(faceKey,portraitUrl);else localStorage.removeItem(faceKey);localStorage.setItem(hairKey,hairChoice?'1':'0')}catch{saved=false}
showModal();mode=1;yaw=faceDir+PI;pitch=.075;dist=3.32
toast(saved?'角色已保存':'手机存储空间不足，头像仅本次有效')
$('upload').value='';source=original=null}


// Keep full geometry for the sun's static shadow pass, then compact instance
// buffers for the following views. No network assets or server are used.
const sectors=[],frustum=new T.Frustum(),vp=new T.Matrix4(),prevCam=new V(-1000,-1000,-1000)
let lastYaw=1000,lastPitch=1000,fullScene=true
for(let o of staticGroup.children){
if(o.count<19)continue
let source=o.instanceMatrix.array.slice(),rgb=o.instanceColor?.array.slice(),spheres=[],g=o.geometry
g.computeBoundingSphere()
for(let i=0;i<o.count;i++){
let mtx=new T.Matrix4().fromArray(source,16*i),ball=g.boundingSphere.clone().applyMatrix4(mtx)
let l=i*16
let scales=[Math.hypot(source[l],source[l+1],source[l+2]),Math.hypot(source[l+4],source[l+5],source[l+6]),Math.hypot(source[l+8],source[l+9],source[l+10])].sort((a,b)=>b-a)
let cut=clamp(41+scales[1]*88+scales[0]*10,40,325)
if(g===geo.plane||scales[0]>8)cut=480
if(g===geo.box&&scales[0]>13||scales[0]>28)cut=712
if(o.material.userData.foliage)cut=compactPhone?44:69
spheres.push({ball,rr:cut*cut})}
sectors.push({o,source,rgb,spheres})}
function visibility(){
if(renderer.shadowMap.needsUpdate||airborne){
if(!fullScene)for(let {o,source,rgb,spheres} of sectors){
o.instanceMatrix.array.set(source);o.instanceMatrix.needsUpdate=true
if(rgb){o.instanceColor.array.set(rgb);o.instanceColor.needsUpdate=true}
o.count=spheres.length;o.visible=true}
fullScene=true;return
}
let cp=camera.position
if(!fullScene&&cp.distanceToSquared(prevCam)<.58&&Math.abs(yaw-lastYaw)<.039&&Math.abs(pitch-lastPitch)<.045)return
fullScene=false;prevCam.copy(cp);lastPitch=pitch;lastYaw=yaw
camera.updateMatrixWorld()
vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp)
for(let plane of frustum.planes)plane.constant+=2
for(let {o,source,rgb,spheres} of sectors){
let arr=o.instanceMatrix.array,col=o.instanceColor?.array,n=0
for(let i=0;i<spheres.length;i++){
let {ball,rr}=spheres[i],ds=cp.distanceToSquared(ball.center)
if(ds>rr)continue
let slack=ball.radius+Math.sqrt(ds)*.075,show=true
for(let j=0;j<6;j++)if(frustum.planes[j].distanceToPoint(ball.center)<-slack){show=false;break}
if(!show)continue
for(let k=0;k<16;k++)arr[n*16+k]=source[i*16+k]
if(rgb){col[3*n]=rgb[3*i];col[3*n+1]=rgb[3*i+1];col[3*n+2]=rgb[3*i+2]}
n++}
o.count=n;o.visible=n>0
if(!n)continue
o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,n*16);o.instanceMatrix.needsUpdate=true
if(col){o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,n*3);o.instanceColor.needsUpdate=true}
}
}
const shadeCanvas=canvas(256,256,()=>{}),shadeTexture=tex(shadeCanvas)
const projected=new T.Mesh(geo.plane,new T.MeshBasicMaterial({map:shadeTexture,transparent:true,opacity:.31,depthWrite:false,color:0x1d2747}))
projected.rotation.x=-PI/2;scene.add(projected)
const v0=new V(),v1=new V()
function shadowPose(){
projected.visible=!ymInside(player.x,player.z)&&!airborne&&!driving&&period!==2&&(Math.abs(player.x)>7.7||player.z<10||player.z>22)&&!lots.some(a=>Math.abs(a.x-player.x)<a.w/2&&Math.abs(a.z-player.z)<a.d/2)
if(!projected.visible)return
let ctx=shadeCanvas.getContext('2d'),s=sun.position.clone().sub(sun.target.position),base=floorLevel(player.x,player.z),kx=-s.x/s.y,kz=-s.z/s.y,scale=period===0?5.8:14,unit=256/scale
projected.scale.set(scale,scale,1);projected.position.set(player.x+kx,base+.084,player.z+kz)
ctx.clearRect(0,0,256,256);ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineCap='round'
hero.root.updateMatrixWorld()
function line(a,b,size){
ctx.lineWidth=unit*size;ctx.beginPath()
ctx.moveTo(128+unit*(a.x-player.x+(a.y-base-1)*kx),128+unit*(a.z-player.z+(a.y-base-1)*kz))
ctx.lineTo(128+unit*(b.x-player.x+(b.y-base-1)*kx),128+unit*(b.z-player.z+(b.y-base-1)*kz));ctx.stroke()}
function segment(group,y,r){v0.setFromMatrixPosition(group.matrixWorld);v1.set(0,-y,0).applyMatrix4(group.matrixWorld);line(v0,v1,r)}
segment(hero.head,.025,.53);segment(hero.body,-.498,.458)
for(let {arm,elbow} of hero.arms){segment(arm,.29,.162);segment(elbow,.33,.134)}
for(let {hip,knee} of hero.legs){segment(hip,.399,.192);segment(knee,.36,.178)}
shadeTexture.needsUpdate=true
}
const glowTex=tex(canvas(128,128,(g,w,h)=>{
let a=g.createRadialGradient(64,64,1,64,64,63)
a.addColorStop(0,'#fffdde');a.addColorStop(.17,'#ffce6b97');a.addColorStop(.53,'#ffa54932');a.addColorStop(1,'#ff9d4100')
g.fillStyle=a;g.fillRect(0,0,w,h)}))
const halo=new T.Points(new T.BufferGeometry().setFromPoints(lightLocations),new T.PointsMaterial({map:glowTex,size:6,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:true}))
scene.add(halo)
const eveningPool=new T.MeshBasicMaterial({map:glowTex,transparent:true,opacity:.49,blending:T.AdditiveBlending,depthWrite:false})
for(let p of lightLocations)flat(p.x,terrainY(p.x,p.z)+.117,p.z,12.22,12.22,eveningPool)
flush()


// The water garden uses a small, local reflection pass. Only architecture
// and landscaping on the banks enter the pass, and distant views skip it.
const waterSurface={reflection:{value:null},reflectVP:{value:new T.Matrix4()},rippleTick:{value:0},reflectAmount:{value:0}}
let poolView
pondMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,waterSurface)
 s.vertexShader='uniform mat4 reflectVP; varying vec4 pMirror; varying vec3 pWater;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 pWater=(modelMatrix*vec4(transformed,1.)).xyz;
 pMirror=reflectVP*vec4(pWater,1.);`)
 s.fragmentShader='uniform sampler2D reflection; uniform float rippleTick; uniform float reflectAmount; varying vec4 pMirror; varying vec3 pWater;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(reflectAmount>.001&&pMirror.w>0.){
  vec2 uvR=pMirror.xy/pMirror.w*.5+.5;
  vec2 xz=pWater.xz;
  float d=length(cameraPosition-pWater);
  float waveA=sin(xz.x*6.1+xz.y*2.+rippleTick*.85)+.56*sin(xz.y*10.2-xz.x*.973-rippleTick*.77);
  float waveB=sin(xz.x*3.31+xz.y*7.9-rippleTick*1.11)+.33*sin(xz.x*16.72+xz.y*5.4+rippleTick*1.46);
  vec2 wrinkled=clamp(uvR+vec2(waveA*.0017,waveB*.0028)*min(1.,17./max(1.,d)),vec2(.003),vec2(.997));
  vec3 env=texture2D(reflection,wrinkled).rgb;
  float grazing=pow(1.-clamp((cameraPosition.y-pWater.y)/max(.01,d),0.,1.),2.);
  float amount=(.36+.412*grazing)*reflectAmount;
  outgoingLight=mix(outgoingLight,env*vec3(.865,.91,.86),amount);
  outgoingLight+=vec3(.013,.014,.009)*pow(max(0.,waveA*.5+waveB*.32),5.);
 }
 #include <opaque_fragment>`)
}
function preparePool(){
 const mirror=new T.PerspectiveCamera(),view=new T.Scene(),target=new T.WebGLRenderTarget(touch?480:768,touch?320:480,{depthBuffer:true})
 const sphere=sky.clone(),light=new T.DirectionalLight(),fill=new T.HemisphereLight()
 view.add(sphere,light,fill,light.target);view.fog=scene.fog
 for(let o of staticGroup.children){
  if(o.material.transparent||o.material.userData.foliage)continue
  let full=sectors.find(s=>s.o===o)
  let matrices=full?.source||o.instanceMatrix.array,colors=full?.rgb||o.instanceColor?.array
  let transforms=[],tints=[],matx=new T.Matrix4(),g=o.geometry
  g.computeBoundingSphere()
  for(let i=0;i<matrices.length/16;i++){
   matx.fromArray(matrices,i*16)
   let q=g.boundingSphere.clone().applyMatrix4(matx),p=q.center
   if(Math.abs(p.x+82)>53+q.radius||Math.abs(p.z-28)>39+q.radius||q.radius>80||q.radius<.29)continue
   if(p.y<.12&&g===geo.plane||p.y<-.03)continue
   transforms.push(...matx.elements);if(colors)tints.push(colors[i*3],colors[i*3+1],colors[i*3+2])}
  if(!transforms.length)continue
  let piece=new T.InstancedMesh(g,o.material,transforms.length/16)
  piece.instanceMatrix.array.set(transforms)
  if(tints.length)piece.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3)
  piece.computeBoundingSphere();view.add(piece)
 }
 waterSurface.reflection.value=target.texture
 poolView={view,target,mirror,sphere,light,fill,prev:new V(-999,0,999),q:new T.Quaternion(),period:-1,aspect:0,fov:0}
}
const pondVolume=new T.Sphere(new V(-81,.05,28),26.29)
function drawPool(){
 let c=camera.position,range=Math.hypot(c.x+81,c.z-28)
 waterSurface.rippleTick.value=t
 waterSurface.reflectAmount.value=0
 if(airborne||range>86||c.y>42||quality<.65)return
 vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp)
 if(!frustum.intersectsSphere(pondVolume))return
 if(!poolView)preparePool()
 let o=poolView,{view,target,mirror,sphere,light,fill}=o
 waterSurface.reflectAmount.value=clamp((86-range)/22,0,1)
 if(o.prev.distanceToSquared(c)<.003&&o.q.angleTo(camera.quaternion)<.0022&&o.period===period&&o.aspect===camera.aspect&&o.fov===camera.fov)return
 o.q.copy(camera.quaternion);o.prev.copy(c);o.period=period;o.aspect=camera.aspect;o.fov=camera.fov
 let du=camera.getWorldDirection(new V());du.y=-du.y
 mirror.position.copy(c);mirror.position.y=.096-c.y
 mirror.up.set(0,-1,0);mirror.lookAt(mirror.position.clone().add(du))
 mirror.aspect=camera.aspect;mirror.fov=camera.fov+3;mirror.near=.069;mirror.far=2450
 mirror.updateProjectionMatrix();mirror.updateMatrixWorld()
 sphere.position.copy(mirror.position)
 light.color.copy(sun.color);light.intensity=sun.intensity*.859;light.position.copy(sun.position);light.target.position.copy(sun.target.position)
 fill.color.copy(hemi.color);fill.groundColor.copy(hemi.groundColor);fill.intensity=hemi.intensity*.947
 waterSurface.reflectVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 let prev=renderer.getRenderTarget(),update=renderer.shadowMap.needsUpdate
 renderer.shadowMap.needsUpdate=false;renderer.setRenderTarget(target)
 renderer.render(view,mirror);renderer.setRenderTarget(prev);renderer.shadowMap.needsUpdate=update
}

// Normalise each lane to the same fraction of a lap. Changing lanes is allowed.
const liveTrack=$('laps'),lapLength=168+TAU*38
const circuit={side:0,last:0,distance:0,lap:0,clock:0,start:0,gone:0,best:Infinity}
function stopTrack(){
circuit.side=0;circuit.lap=0;circuit.gone=0;circuit.distance=0
liveTrack.hidden=true
}
function trackProgress(dt){
if(driving){if(circuit.side)stopTrack();return}
let side=player.z<-298?2:1,f=fieldPlans[side-1],[x,z]=toLocal(f,player.x,player.z),r=Math.hypot(x,Math.max(0,Math.abs(z)-42))
if(Math.abs(z)>88||r<35.4||r>44.53){
if(circuit.side){circuit.gone+=dt;circuit.clock+=dt
if(circuit.gone>1.28)stopTrack()}
return}
let s
if(z< -42)s=84+38*Math.atan2(-42-z,-x)
else if(z>42)s=168+38*(PI+Math.atan2(z-42,x))
else s=x<0?42-z:126+38*PI+z
if(circuit.side!==side){
stopTrack();Object.assign(circuit,{side,last:s,clock:0,start:0});liveTrack.hidden=false
}
if(circuit.gone>0){circuit.last=s;circuit.gone=0}
let d=(s-circuit.last+lapLength*1.5)%lapLength-lapLength/2
circuit.last=s
if(Math.abs(d)<2.5)circuit.distance+=d
circuit.clock+=dt
if(Math.abs(circuit.distance)>=lapLength-.36){
let secs=circuit.clock-circuit.start
circuit.lap++;circuit.start=circuit.clock;circuit.distance=0
circuit.best=Math.min(secs,circuit.best)
toast('第 '+circuit.lap+' 圈完成 · '+secs.toFixed(1)+' 秒')
chirp(660,.23,.07);chirp(880,.28,.07,'sine',880,.13)
}
}
function lapUi(){
if(!circuit.side)return
$('lapCount').textContent=circuit.lap+' 圈'
let d=Math.floor((circuit.clock-circuit.start)*10)
$('lapClock').textContent=Math.floor(d/600)+':'+String(Math.floor(d%600/10)).padStart(2,'0')+'.'+d%10
$('lapBar').style.transform='scaleX('+Math.min(1,Math.abs(circuit.distance)/lapLength)+')'
}
function paceTrack(a,side,r,d){
let h=84+PI*r,c=(d%(2*h)+2*h)%(2*h),xx,zz,ang
if(c<84){xx=-r;zz=42-c;ang=0}
else if(c<h){ang=(c-84)/r;xx=-Math.cos(ang)*r;zz=-42-Math.sin(ang)*r}
else if(c<h+84){xx=r;zz=-42+c-h;ang=PI}
else{ang=PI+(c-h-84)/r;xx=-Math.cos(ang)*r;zz=42-Math.sin(ang)*r}
let field=fieldPlans[side-1],[gx,gz]=fromLocal(field,xx,zz)
a.root.position.set(gx,field.level,gz);a.root.rotation.y=field.rot-ang
}
for(let i=0;i<12;i++){
let a=student(false,choose([0xdf3033,0xeae9e1,0x3275a6]),i%3===0)
a.root.scale.setScalar(R(.87,.99));crowd.push({a,side:1+i%2,radius:37.6+(i%3)*2.43,speed:R(3.5,5.15),offset:[41,92,66,42,228,245,131,175,315,332,350,371][i]})}
const birds=[]
for(let k=0;k<7;k++){
let b=group(scene),wings=[]
parent=b
oval(0,0,0,.455,.156,.153,0x334554)
for(let s of [-1,1]){
let w=group(b,0,0,s*.037);parent=w
shape('bush',-.035,0,s*.285,.233,.068,.74,0x2d4354,.06,-s*.16,0)
shape('bush',-.194,0,s*.642,.147,.052,.485,0x3a5265,.022,-s*.58,0);wings.push(w)}
birds.push({b,wings,dx:k*-2.4,dy:R(22,25),dz:R(81,93),f:R(4,6),phase:R(0,TAU)})
}
parent=null
function flight(t){
for(let {b,wings,dx,dy,dz,f,phase} of birds){
let angle=.081*t+.07
b.position.set(dx+Math.sin(angle)*62,dy+Math.sin(t*.58+phase)*.72,dz-25+Math.cos(angle)*25)
b.rotation.y=angle;let flap=.24+.43*Math.cos(t*f+phase)*Math.max(.1,Math.sin(t*1.42+phase))
wings[0].rotation.x=flap;wings[1].rotation.x=-flap
}}


// Guided run uses the same movement, gate animation, guard and collision
// checks as keyboard input. The player can take over at any moment.
const touring={active:false,index:1,completed:0,stalled:0,meters:0,lengths:[],hold:0}
for(let i=1;i<guideRoute.length;i++){
 let [x,z]=guideRoute[i-1],[u,v]=guideRoute[i]
 let length=Math.hypot(u-x,v-z)
 touring.lengths.push(length);touring.meters+=length
}
function endTour(message=''){
 if(!touring.active)return
 touring.active=false;document.body.classList.remove('guided');$('tourBar').hidden=true
 if(message)toast(message)
}
function startTour(){
 if(touring.active){if(airborne)switchAir(false);endTour('已恢复自由漫游');return}
 go(0)
 let parking=cart.g.position
 if(guideRoute.some(([x,z],i)=>{
 if(!i)return false
 let [u,v]=guideRoute[i-1],dx=u-x,dz=v-z,s=clamp(((parking.x-x)*dx+(parking.z-z)*dz)/(dx*dx+dz*dz),0,1)
 return Math.hypot(parking.x-x-s*dx,parking.z-z-s*dz)<3.11})){
 cart.g.position.set(-7.66,0,222);cart.g.rotation.y=-.19
 }
 Object.assign(touring,{active:true,index:1,completed:0,stalled:0,hold:0})
 canGreet=true;document.body.classList.add('guided');$('tourBar').hidden=false
 yaw=faceDir=0;pitch=.116;turning=-1
 toast(touch||document.body.classList.contains('mobile')?'推摇杆即可自由移动':'按移动键即可自由移动')
}
$('tourEnd').onclick=()=>endTour('已恢复自由漫游')
$('tourStart').onclick=()=>{if(touring.active)showModal();startTour()}
function guideStep(dt){
 const q=touring
 let x=player.x,z=player.z
 let [u,v]=guideRoute[q.index],len=Math.hypot(x-u,z-v)
 if(len<.112){
 q.completed+=q.lengths[q.index-1];q.index++
 if(q.index>=guideRoute.length){endTour('已抵达后操场');return null}
 ;[u,v]=guideRoute[q.index];len=Math.hypot(x-u,z-v)
 }
 let angle=Math.atan2(u-x,z-v),target=angle,tilt=.089
 if(q.index+1<guideRoute.length&&len<8.6){
 let [nx,nz]=guideRoute[q.index+1],nextAngle=Math.atan2(nx-u,v-nz)
 target+=deltaAngle(target,nextAngle)*.651*(1-len/8.6)}
 let speed=8.2
 if(z>228){speed=5.46;target+=.207*clamp((z-229)/12,0,1)}
 else if(z>165&&z<205){speed=6.68;tilt=.021}
 else if(z>127&&z<148){
 let k=clamp(Math.min((148-z)/7,(z-130)/5),0,1);target+=.479*k;speed=7.37-4.46*k;tilt=.088}
 else if(z<77&&z>37){tilt=-.058;speed=6.32}
 if(q.index>20&&q.index<27){tilt=-.043;speed=5.19}
 if(x<-27&&z<22&&z>-154){
 target-=.677*Math.max(0,1-Math.min(...[-2,-32,-67,-99,-132].map(k=>Math.abs(z-k)))/17)
 tilt=-.049;speed=7.16}
 if(z<-157&&z>-199||z<-261&&z>-343)tilt=-.076
 if(z<-342)tilt=.148
 if(turning<t){yaw+=deltaAngle(yaw,target)*(1-Math.exp(-3.75*dt));pitch=mix(pitch,tilt,1-Math.exp(-3.42*dt))}
 return {x:(u-x)/len*speed*dt,z:(v-z)/len*speed*dt}
}
function tourUi(){
 let q=touring
 if(!q.active)return
 let [x,z]=guideRoute[q.index],s=q.completed+q.lengths[q.index-1]-Math.hypot(player.x-x,player.z-z)
 let next=player.z>193?'和字雕塑':player.z>132?'二道门':player.z>44?'聚贤楼':player.z> -148?'教学区':player.z> -247?'宿舍区':player.z> -293?'体育馆':'后操场'
 $('tourNext').textContent='自动跑 · 前往'+next
 $('tourLine').style.transform='scaleX('+clamp(s/q.meters,0,1)+')'
}

function advance(dt){
if(window.Features&&Features.blockMove&&Features.blockMove()){moveGates(dt);return}
moveGates(dt)
let f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+stick.y,r=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stick.x,mag=Math.hypot(r,f),boost=held('ShiftLeft','ShiftRight')||sprinting
if(mag>1){r/=mag;f/=mag;mag=1}
if(mag<.08){r=f=mag=0}
if(mag&&touring.active)endTour()
if(mag&&ym.path)ymCancel()
let x=player.x,z=player.z
if(driving){
speed=mix(speed,f*(f<0?5.3:boost?15.3:9.4),1-Math.exp(-dt*(f?3:6)))
let rotation=r*dt*1.69*(speed<-.5?-1:1)
if(!carHit(x,z,carYaw+rotation))carYaw+=rotation
let nx=x+Math.sin(carYaw)*speed*dt,nz=z-Math.cos(carYaw)*speed*dt
if(!carHit(nx,nz,carYaw)){player.x=nx;player.z=nz}else speed=0
player.y=floorLevel(player.x,player.z);cart.g.position.copy(player);cart.g.rotation.y=-carYaw
for(let w of cart.wheels)w.rotation.x-=speed*dt/.36
faceDir=carYaw
if(mode===2)yaw=carYaw
else if(turning<t||Math.abs(r)>.4)yaw+=deltaAngle(yaw,carYaw+(mode===1?PI:0))*(1-Math.exp(-6.6*dt))
}else{
let a=yaw+(mode===1?PI:0),move=dt*(ymInside(x,z)?(boost?4.35:2.54):(boost?8.48:4.85)),dx=(Math.sin(a)*f+Math.cos(a)*r)*move,dz=(-Math.cos(a)*f+Math.sin(a)*r)*move
if(touring.active){
 let guidance=guideStep(dt)
 if(guidance){dx=guidance.x;dz=guidance.z;mag=1;boost=true}
}
if(ym.path){let step=ymGuide(dt);if(step){dx=step.x;dz=step.z;mag=1;boost=false}}
if(!hit(x+dx,z,.28))player.x+=dx
if(!hit(player.x,z+dz,.28))player.z+=dz
ymFollow(x,z)
let moving=Math.hypot(player.x-x,player.z-z),pace=clamp(moving/(dt*4.82),0,1)
if(window.Features&&Features.isArmedFree&&Features.isArmedFree())faceDir+=deltaAngle(faceDir,yaw)*(1-Math.exp(-17*dt))
else if(mag>0||mode===2)faceDir+=deltaAngle(faceDir,mode===2?yaw:Math.atan2(dx,-dz))*(1-Math.exp(-17*dt))
amount=mix(amount,pace,1-Math.exp(-14*dt));run=mix(run,boost?1:.39,1-Math.exp(-9*dt))
let prev=phase
phase+=dt*(8.65+4.76*run)*amount
if(Math.floor((phase-1)/PI)>Math.floor((prev-1)/PI)&&grounded&&amount>.4)chirp(R(84,127),.125,.12,'triangle',38)
let floor=floorLevel(player.x,player.z)
if(grounded)player.y=floor
if(!grounded){velY-=16.6*dt;player.y+=velY*dt
if(player.y<=floor){grounded=true;velY=0;player.y=floor;chirp(103,.183,.147,'triangle',44)}}
if(touring.active){
 touring.stalled=moving<.00003?touring.stalled+dt:0
 if(touring.stalled>.47)endTour('前方有障碍，已恢复自由漫游')
}
meters+=moving
hero.root.position.copy(player);hero.root.rotation.y=-faceDir
}
trackProgress(dt)
}
function cameraUpdate(){
if(window.Features&&Features.inMatch&&Features.inMatch()){Features.matchCamera();return}
if(airborne){dronePose();return}
let px=player.x,pz=player.z,height=driving?1.65+player.y:1.29+player.y*.73+floorLevel(px,pz)*.27,aim=new V(px,height,pz)
let cp=Math.cos(pitch),sp=Math.sin(pitch),dir=new V(Math.sin(yaw)*cp,-sp,-Math.cos(yaw)*cp)
if(!driving&&mode!==2)height+=clamp(.15-pitch,0,.32)*1.615
aim.y=height
let range=(driving?dist+3:dist)*clamp(1.02/camera.aspect,1,1.61)
if(!driving&&mode!==2&&sp<0){const [u,v]=ymLocal(px,pz);if(Math.abs(u)<ym.site.w/2&&v>13&&v<53)range=Math.min(range,(height-.83)/-sp)}
let inRoom=false
// Fit the wall on narrow screens while retaining manual zoom and normal collision tests.
let streetZoom=1
if(!driving&&mode!==2&&px>-38&&px<-28){
 const staff=pz<-100,distance=Math.hypot(px-(staff?-32.72:-33.76),pz-(staff?-132.69:-66.59))
 const focus=clamp(1-distance/3,0,1)*clamp((-dir.x-.78)/.18,0,1)*clamp((-sp-.035)/.118,0,1)
 if(focus>0){
  const narrow=clamp((.83-camera.aspect)/.33,0,1)
  streetZoom-=focus*narrow*(staff?.342:.171)
  aim.y+=focus*(1.23-height-range*sp)
 }
}
if(camera.zoom!==streetZoom){camera.zoom=streetZoom;camera.updateProjectionMatrix()}
if(mode===2){
camera.position.copy(aim);camera.position.y=driving?1.85+player.y:player.y+1.584
if(driving){camera.position.x-=Math.cos(carYaw)*.38;camera.position.z-=Math.sin(carYaw)*.38}
camera.position.addScaledVector(dir,driving?1.05:.11)
}else{
for(let b of lots)if(Math.abs(px-b.x)<b.w/2+.1&&Math.abs(pz-b.z)<b.d/2+.1){inRoom=true;break}
if(ymInside(px,pz))range=ymCameraRange(range,sp,height,dir)
else if(inRoom&&sp>0)range=Math.min(range,Math.max(1.4,(3.375-height)/sp))
if(sp<0)range=Math.min(range,(height-floorLevel(px,pz)-.18)/-sp)
for(let o of obstacles){
if(o.ym!==undefined&&o.ym!==ym.deck)continue
if(o.lot&&o.lot.gone)continue
if(!o.cam||o.h<.9||Math.abs(o.x-px)>o.a+o.b+range+1||Math.abs(o.z-pz)>o.a+o.b+range+1)continue
let dx=-dir.x*o.co+dir.z*o.si||.0001,dz=-dir.x*o.si-dir.z*o.co||.0001
let tx=((o.x-px)*o.co-(o.z-pz)*o.si)/dx,tz=((o.x-px)*o.si+(o.z-pz)*o.co)/dz,wx=(o.a+.175)/Math.abs(dx),wz=(o.b+.175)/Math.abs(dz)
let start=Math.max(tx-wx,tz-wz),end=Math.min(tx+wx,tz+wz)
if(start<end&&start<range&&start>=0&&height+start*sp<o.h+.145)range=Math.max(.19,start-.09)
}
camera.position.copy(aim).addScaledVector(dir,-range)
camera.position.y=Math.max(camera.position.y,terrainY(camera.position.x,camera.position.z)+.38)
}
let shift=mode===0&&!driving?clamp((.86-camera.aspect)*.754,0,.314)*clamp((pz-outerZ-2)/13,0,1)*clamp((Math.cos(yaw)-.74)*4,0,1)*clamp((9-Math.abs(px))/7,0,1):0
if(shift>.003)camera.setViewOffset(innerWidth,innerHeight,innerWidth*shift,0,innerWidth,innerHeight)
else if(camera.view?.enabled)camera.clearViewOffset()
camera.lookAt(camera.position.clone().add(dir));sky.position.copy(camera.position)
hero.root.visible=mode!==2&&(range>.8||driving)
hero.shadow.position.y=.067-player.y+floorLevel(px,pz);hero.shadow.visible=!driving
let q=clamp((1.2-(player.y-floorLevel(px,pz))*.4)*.85,.56,1.02)
hero.shadow.scale.set(1.22*q,.88*q,1)
}
const petalGeo=new T.BufferGeometry(),petalPos=new Float32Array(132*3),petalBase=Array.from({length:132},()=>[R(-28,28),R(0,11),R(-27,27),R(.6,1.4)])
petalGeo.setAttribute('position',new T.BufferAttribute(petalPos,3))
const petals=new T.Points(petalGeo,new T.PointsMaterial({size:.081,color:0xffd9c6,transparent:true,opacity:.92,depthWrite:false,map:tex(canvas(32,32,g=>{g.fillStyle='white';g.beginPath();g.ellipse(16,16,8,15,.63,0,TAU);g.fill()}))}))
scene.add(petals);petals.frustumCulled=false
function drift(){
let n=0
for(let [x,y,z,k] of petalBase){
petalPos[n++]=((x+t*k*.83+Math.sin(t+x)*.42-player.x+560028)%56)-28+player.x
petalPos[n++]=((y+Math.sin(t+z)*.24-t*k*.59+110000)%11)
petalPos[n++]=((z+Math.cos(t*.73+y)-player.z+540027)%54)-27+player.z}
petalGeo.attributes.position.needsUpdate=true;petals.visible=player.z>93&&player.z<277&&!driving}
let prevTime=performance.now(),lastText='',frameCount=0,slow=0,autoQuality=true,nowNear=false
function updateUi(){
drawMap();lapUi();tourUi()
let place=areaName(player.x,player.z)
if(lastText!==place){$('area').textContent=lastText=place}
$('meter').textContent=meters>=1000?(meters/1000).toFixed(2)+' 公里':Math.floor(meters)+' 米'
let near=nearCart()
$('actbox').hidden=driving||!near
$('rideLabel').textContent=driving?'下车':near?'上车':'呼叫校园车'
$('ride').title=driving?'下车 (E)':near?'上车 (E)':'在身边呼叫校园车 (E)'
ymUI()
$('control').style.opacity=(!driving&&amount>.36)?.21:1
if(window.Features)Features.updateUi()
}
$('perf').onclick=()=>{
if(autoQuality){autoQuality=false;quality=.62;$('perf').innerText='画质 · 流畅'}
else if(quality<1){quality=1;$('perf').innerText='画质 · 高清'}
else{autoQuality=true;quality=1;slow=0;$('perf').innerText='画质 · 自动'}
resize();lastPitch=999}
function frame(now){
let elapsed=(now-prevTime)*.001;prevTime=now
if(!modal&&!document.hidden&&!window.campusPaused&&!renderer.getContext().isContextLost()){
let dt=clamp(elapsed,.001,.135);t+=dt
let n=Math.ceil(dt/.017)
if(bd.active)birthdayStep(Math.min(.45,elapsed));else if(airborne){fly(dt)}else if(window.Features&&Features.inMatch&&Features.inMatch()){for(let i=0;i<n;i++)Features.matchAdvance(dt/n)}else for(let i=0;i<n;i++)advance(dt/n)
pose(hero,t,phase,driving?0:amount,run,!grounded,driving)
if(autoQuality&&frameCount>12&&quality>.68&&frameCount<450){
slow=clamp(slow+(elapsed>.044?1:-.35),0,23)
if(slow>20){quality=Math.max(.68,quality-.16);slow=0;resize()}}
wave(t);flight(t);drift();if(bd.active)birthdayCamera();else cameraUpdate();camera.updateMatrixWorld();if(!airborne&&!bd.active)checkGuard();animateCrowd(t,player)
ymTick(t,dt)
if(window.Features)Features.update(t,dt)
if(!bd.active&&soundOn&&ambient<t){ambient=t+R(3.7,9.3)
if(period!==2){chirp(1850,.25,.029,'sine',2870);chirp(2310,.18,.023,'sine',1790,.15);chirp(1940,.23,.016,'sine',2680,.38)}}
if(now-latest>72||frameCount<3){latest=now;updateUi()}
visibility();shadowPose();drawPool();halo.visible=period!==0;eveningPool.visible=halo.visible;halo.material.opacity=period===2?.93:.48
renderer.render(scene,camera)
if(window.Features)Features.postFrame()
if(photoPending){shoot();photoPending=false}
frameCount++
}else if(modal==='role'&&editorDirty)renderEditor()
requestAnimationFrame(frame)
}
birthdayControls()
frame(performance.now())
$('loading').hidden=true
window.ready=true
window.campusPaused=document.hidden
window.campusActive = function(enabled){
 window.campusPaused=!enabled
 clearKeys()
 stickId=null
 prevTime=performance.now()
 if(ac&&soundOn){
  if(enabled&&ac.state==='suspended') ac.resume().catch(()=>{})
  if(!enabled&&ac.state==='running') ac.suspend().catch(()=>{})
 }
}
document.addEventListener('visibilitychange',()=>campusActive(!document.hidden))
window.addEventListener('resize',()=>{clearKeys();stickId=null})
$('game').addEventListener('webglcontextrestored',()=>{
 lastYaw=lastPitch=999
 renderer.shadowMap.needsUpdate=true
 resize()
})
window.addEventListener('pagehide',()=>campusActive(false))
window.addEventListener('pageshow',()=>{
 campusActive(!document.hidden)
 resize();lastYaw=lastPitch=999
})
window.visualViewport?.addEventListener('resize',()=>{
 if(document.hidden)return
 lastYaw=lastPitch=999;editorDirty=true;resize()
})
window.addEventListener('orientationchange',()=>{clearKeys();setTimeout(()=>{resize();editorDirty=true;lastPitch=999},225)})
window.addEventListener('gesturestart',e=>{if(!modal||modal==='role')e.preventDefault()},{passive:false})
$('game').addEventListener('webglcontextlost',e=>{
 e.preventDefault();clearKeys()
 $('loadtext').textContent='正在恢复 3D 画面…';$('loading').hidden=false
})
$('game').addEventListener('webglcontextrestored',()=>{$('loading').hidden=true})
function iosReady(){
 const installed=!!navigator.standalone||matchMedia('(display-mode: standalone)').matches
 const status=$('offlineState'),tip=$('homeHelp')
 if(!window.campusCache){
  status.textContent='离线版 · 游戏已包含在本机文件里'
  tip.hidden=true;return
 }
 if(installed)tip.hidden=true
 window.campusCache.then(ok=>{
  status.textContent=ok?'离线已就绪':'本次可在线玩，暂未保存离线副本'
  if(ok){
   try{if(!localStorage.getItem('sg-ios-tip-v1')){
    toast(installed?'离线已就绪':'可从 Safari 共享菜单添加到主屏幕')
    localStorage.setItem('sg-ios-tip-v1','ok')
   }}catch{}
  }
 })
}
iosReady()



</script>
