'use strict';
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
