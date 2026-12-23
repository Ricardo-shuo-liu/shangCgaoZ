'use strict';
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
