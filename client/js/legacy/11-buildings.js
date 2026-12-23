'use strict';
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
