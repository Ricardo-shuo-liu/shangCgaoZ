'use strict';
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
