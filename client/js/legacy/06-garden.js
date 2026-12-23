'use strict';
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
