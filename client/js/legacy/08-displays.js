'use strict';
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
