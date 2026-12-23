'use strict';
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
if(Math.floor((phase-1)/PI)>Math.floor((prev-1)/PI)&&grounded&&amount>.4){if(typeof feSfx==='function')feSfx('step');else chirp(R(84,127),.125,.12,'triangle',38)}
let floor=floorLevel(player.x,player.z)
if(grounded)player.y=floor
if(!grounded){velY-=16.6*dt;player.y+=velY*dt
if(player.y<=floor){grounded=true;velY=0;player.y=floor;if(typeof feSfx==='function')feSfx('land');else chirp(103,.183,.147,'triangle',44)}}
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
