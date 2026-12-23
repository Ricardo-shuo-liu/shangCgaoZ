'use strict';
const $=id=>document.getElementById(id),V=T.Vector3,PI=Math.PI,TAU=2*PI,clamp=(v,m,M)=>Math.min(M,Math.max(m,v)),mix=(a,b,f)=>a+(b-a)*f
let seed=195609
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const R=(a=0,b=1)=>mix(a,b,rand()),choose=a=>a[Math.floor(rand()*a.length)]
const touch=true, compactPhone=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||6)<=4||Math.min(screen.width,screen.height)<=375
const renderer=new T.WebGLRenderer({canvas:$('game'),antialias:!compactPhone,powerPreference:'high-performance',alpha:false})
renderer.outputColorSpace=T.SRGBColorSpace
renderer.toneMapping=T.NoToneMapping
renderer.toneMappingExposure=1.04
renderer.shadowMap.enabled=true
renderer.shadowMap.type=compactPhone?T.PCFShadowMap:T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.127,2450)
let resolution=Math.min(devicePixelRatio,1.45,Math.sqrt((compactPhone?780000:1380000)/innerWidth/innerHeight)),quality=1
const screenCrop={width:0,height:0}
let backdropFrame=0
renderer.setPixelRatio(1)
function resize(){
 const w=Math.max(innerWidth,1),h=Math.max(innerHeight,1)
 camera.aspect=w/h
 const baseFov=(window.Visual?Visual.fov:74)
 camera.fov=clamp(baseFov+Math.max(0,1.34-camera.aspect)*20,baseFov,98)
 camera.updateProjectionMatrix()
 const preset=window.Visual?Visual.presets[Visual.tier]:null
 const dpr=window.Visual?Visual.dpr:resolution
 const scale=Math.min(dpr*(preset?preset.scale:1)*quality,Math.sqrt((compactPhone?840000:1600000)/(w*h)))
 const sx=screenCrop.width=Math.max(2,Math.round(w*scale))
 const sy=screenCrop.height=Math.max(2,Math.round(h*scale))
 const game=renderer.domElement
 game.style.width='100%';game.style.height='100%'
 renderer.setSize(sx,sy,false)
 renderer.setViewport(0,0,sx,sy)
 renderer.setScissorTest(false)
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
// v4 场景质感：程序化环境反射立方体贴图 + 标准 PBR 材质（替代纯 Lambert）
// 参照 Westlake 校园：程序生成等距柱状环境贴图 + PMREM 预过滤，明亮温暖且开销低
const ENV_CUBE=(()=>{
 const c=canvas(512,256,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#6f9dbf');sky.addColorStop(.42,'#cbdfe7');sky.addColorStop(.52,'#f1dfbb');sky.addColorStop(1,'#73846c')
  g.fillStyle=sky;g.fillRect(0,0,w,h)
  const glow=g.createRadialGradient(150,92,1,150,92,80)
  glow.addColorStop(0,'rgba(255,246,214,1)');glow.addColorStop(.15,'rgba(255,241,206,.8)');glow.addColorStop(1,'rgba(255,241,206,0)')
  g.fillStyle=glow;g.fillRect(0,0,w,h)
 })
 const src=new T.CanvasTexture(c);src.mapping=T.EquirectangularReflectionMapping;src.colorSpace=T.SRGBColorSpace
 const pmrem=new T.PMREMGenerator(renderer);const env=pmrem.fromEquirectangular(src)
 src.dispose();pmrem.dispose()
 return env.texture
})()
scene.environment=ENV_CUBE;scene.environmentIntensity=.42
const BUMP_TEX=(()=>{
 const c=canvas(128,128,(g,w,h)=>{
  const id=g.createImageData(w,h)
  for(let i=0;i<id.data.length;i+=4){const v=112+Math.floor(rand()*34);id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}
  g.putImageData(id,0,0)
 })
 const m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(16,16);return m
})()
const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.74,metalness:.04,envMap:ENV_CUBE,envMapIntensity:.82,...props})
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
return cache[k]??=mat(0xffffff,{map:repeatMap(c,w/unit,d/unit),bumpMap:BUMP_TEX,bumpScale:c===grassTex?.055:.032,roughness:c===roadTex?.9:.8})}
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
if(window.Visual)Visual.shadowAnchor.set(1e5,0,1e5)
renderer.shadowMap.needsUpdate=true
$('timeName').innerText=title
$('time').setAttribute('aria-label',title+'，点击切换时段')
$('timeIcon').innerHTML=icon(['sun','sunset','moon'][i])
}
const cloudMat=new T.MeshBasicMaterial({color:0xfffdfa,fog:false})
