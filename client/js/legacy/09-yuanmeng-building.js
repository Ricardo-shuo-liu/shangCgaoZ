'use strict';
// Everything uses the middle plot, including the interior and the walking routes.
// Local +V faces the rear courtyard. The site rotates the shell, never mirrors it.
const ym={
 site:campusBlocks.find(o=>o.type==='twin'),base:.22,rise:3.8,floor:4.02,wall:5.85,rail:9.04,
 front:-36.6,back:-24,mid:.3,originU:-36.6,roomWidth:11.1,roomLength:12.6,
 towers:[-21,21],doors:[-35.20,-25.40],name:'圆梦楼',variant:'twin',cacheKey:'twin-lit-v5',
 deck:0,first:false,party:0,path:null,routeIndex:0,stall:0,lastAction:'',near:false,target:null,lastCls:null,
 room:null,lamps:[],motions:[],glow:{value:0},dim:{value:0},clock:0,
 dapple:{value:1},reduced:matchMedia('(prefers-reduced-motion: reduce)').matches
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
function ymSign(text,x,y,z,w,h,ink,bg,rot=0,font='Microsoft YaHei, PingFang SC, sans-serif'){
 return label(text,x,y,z,w,h,ink,bg,rot,font)
}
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
