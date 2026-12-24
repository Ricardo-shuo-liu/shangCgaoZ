'use strict';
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
mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
battle:'<circle cx="12" cy="12" r="7"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
online:'<circle cx="12" cy="12" r="9.25"/><path d="M2.75 9h18.5M2.75 15h18.5M12 2.75c2.8 2.6 4.2 5.7 4.2 9.25s-1.4 6.65-4.2 9.25c-2.8-2.6-4.2-5.7-4.2-9.25S9.2 5.35 12 2.75z"/>',
chat:'<path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M7 9.5h10M7 13h6"/>',
rocket:'<path d="M3 20l4-1 11-11-3-3L4 16zM14 5l5 5M6 15l3 3M4 11l8-8 4 1"/>',
book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5v16M8 7h8M8 11h6"/>',
music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
settings:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.12 2.12-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.02 1.56V21h-3v-.78a1.7 1.7 0 0 0-1.02-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06-2.12-2.12.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.02H3v-3h.78A1.7 1.7 0 0 0 5.34 9.4a1.7 1.7 0 0 0-.34-1.88l-.06-.06L7.06 5.34l.06.06a1.7 1.7 0 0 0 1.88.34H9a1.7 1.7 0 0 0 1-1.56V4h3v.78a1.7 1.7 0 0 0 1.02 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.12 2.12-.06.06a1.7 1.7 0 0 0-.34 1.88V11a1.7 1.7 0 0 0 1.56 1H21v3h-.6a1.7 1.7 0 0 0-1 1z"/>'}
function icon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
$('sound').innerHTML=icon('muted')
let toastTimer=0
function toast(s){$('toast').innerText=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function hints(car=false){
$('control').innerHTML=car?'<span><kbd>W</kbd><kbd>S</kbd> 前进 / 倒车</span><span><kbd>A</kbd><kbd>D</kbd> 转向</span><span><kbd>空格</kbd> 鸣笛</span><span><kbd>E</kbd> 下车</span>':'<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 移动</span><span><kbd>Shift</kbd> 加速</span><span><kbd>空格</kbd> 跳跃</span><span>'+icon('mouse')+' 鼠标移动视角 · 左键开火</span>'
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
 for(let s of spots)if(s[0]!=='圆梦楼走廊'&&s[0]!=='圆梦楼电梯'&&Math.abs(x-s[1])<5.95&&Math.abs(z-s[2])<5.95)return s[0]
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
 if(window.Features&&Features.drawMapExtra)Features.drawMapExtra(g,big,s)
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
 if(typeof cameraUpdate==='function')cameraUpdate()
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
if(m&&document.pointerLockElement){try{document.exitPointerLock()}catch{}}
if(m){$(m+'Modal').hidden=false
if(m==='map'){$('tourLabel').textContent=touring.active?'停止自动跑，恢复自由漫游':'沿三色线跑到后操场';drawMap(true);for(let b of $('places').children)b.classList.toggle('here',b.textContent===areaName(player.x,player.z))}
if(m==='role')openEditor()
if(m==='online'&&window.Features)Features.openOnline()
if(m==='battle'&&window.Features)Features.openBattle()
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
let lookLocked=false,lookTipShown=false
function span(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function lookSens(){return window.Visual&&typeof Visual.sensitivity==='number'?Visual.sensitivity:1}
function applyLook(dx,dy){
 let s=lookSens(),vy=window.Visual&&Visual.invertY?-1:1
 if(airborne){drone.yaw+=dx*.004*s;drone.pitch=clamp(drone.pitch+dy*.003*s*vy,.136,1.54);return}
 yaw+=dx*.005*s;pitch=clamp(pitch+dy*.004*s*vy,-.35,1.24);turning=t+1.7}
function requestLookLock(){
 // 桌面端鼠标点击画面即锁定，移动鼠标自由转视角；触屏不走 Pointer Lock
 if(modal||lookLocked||!gl.requestPointerLock)return
 try{let p=gl.requestPointerLock();if(p&&typeof p.catch==='function')p.catch(()=>{})}catch{}}
document.addEventListener('pointerlockchange',()=>{
 lookLocked=document.pointerLockElement===gl
 document.body.classList.toggle('pointer-locked',lookLocked)
 if(lookLocked){lookTipShown=true}
 else{Combat.mouseFire=false}
})
document.addEventListener('mousemove',e=>{
 if(!lookLocked||modal)return
 applyLook(e.movementX||0,e.movementY||0)})
gl.onpointerdown=e=>{
 gl.focus({preventScroll:true})
 if(e.pointerType==='touch'){
  try{gl.setPointerCapture(e.pointerId)}catch{}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===2)zoomSpan=span()
  return
 }
 if(modal)return
 // 桌面端：左键在非开火状态下可作为未锁定时拖动降级；开火模式下左键只开火，右键拖动兜底转视角
 const firing=!!(window.Features&&Features.isFiringMode&&Features.isFiringMode())
 if(e.button===0){
  if(!firing&&!lookLocked)pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  requestLookLock()
 }else if(e.button===2&&!lookLocked){
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
}
gl.onpointermove=e=>{
 let old=pointers.get(e.pointerId);if(!old)return
 let dx=e.clientX-old.x,dy=e.clientY-old.y
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size===2){let d=span();if(airborne){drone.range=clamp(drone.range*Math.max(1,zoomSpan)/Math.max(1,d),78,1180);zoomSpan=d;return}dist=clamp(dist+(zoomSpan-d)*.024,2.25,13);zoomSpan=d;return}
 applyLook(dx,dy)}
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
$('danceBtn').onpointerdown=e=>{e.preventDefault();if(typeof Dance!=='undefined')Dance.toggle()}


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
try{portraitUrl=localStorage.getItem(faceKey)||'';hairChoice=localStorage.getItem('sg_gender_v1')==='1'}catch{}
hero.setFemale(hairChoice);setFace(hero,portraitUrl)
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
model.setFemale(selectedHair)
cam.position.set(0,1.522,source?1.95:3.76);cam.lookAt(0,source?1.449:.967,0)
rend.render(miniScene,cam);editorDirty=false
}
function hair(s){
selectedHair=s;editorDirty=true;$('shortHair').classList.toggle('sel',!s);$('ponyHair').classList.toggle('sel',s)
if(typeof BossModels!=='undefined'&&BossModels.applyPreviewModel&&previewKit)BossModels.applyPreviewModel(selectedHair,previewKit.model)}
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
hairChoice=selectedHair;hero.setFemale(hairChoice);setFace(hero,portraitUrl)
if(typeof BossModels!=='undefined'&&BossModels.applyPlayerModel)BossModels.applyPlayerModel(hairChoice)
let saved=true
try{if(portraitUrl)localStorage.setItem(faceKey,portraitUrl);else localStorage.removeItem(faceKey);localStorage.setItem('sg_gender_v1',hairChoice?'1':'0')}catch{saved=false}
showModal();mode=1;yaw=faceDir+PI;pitch=.075;dist=3.32
toast(saved?'角色已保存':'手机存储空间不足，头像仅本次有效')
$('upload').value='';source=original=null}
