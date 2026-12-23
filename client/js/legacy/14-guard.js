'use strict';
// Guard booth on the right of the inner gate.
function guardBooth(){
let x=7.98,z=innerZ-2.84,blue=0x285076,trim=0xf4f6f0,glassColor=0x42647a
box(x,.56,z,4.94,1.12,3.75,0xe7e4df)
box(x,1.877,z,4.83,1.73,3.66,glassColor)
box(x,2.85,z,4.96,.47,3.74,trim)
box(x,3.11,z,5.31,.37,4.19,blue)
box(x,3.32,z,5.46,.074,4.29,0x91b7c9)
box(x,.24,z,4.98,.42,3.82,blue)
for(let s of [-1,1]){
box(x+s*2.44,1.54,z-.04,.135,2.95,.117,trim)
for(let k of [-1,1])box(x+2.41*s,1.46,z+1.82*k,.206,2.96,.197,blue)
for(let y of [1.03,2.35,2.637])box(x,y,z,4.955,.096,3.74,trim)
}
for(let j=-2;j<=2;j++)box(x+j*.823,1.86,z+1.87,.063,1.7,.063,trim)
box(x-.147,1.13,z+1.93,1.08,2.26,.103,blue)
box(x-.147,1.61,z+1.99,.868,.926,.068,glassColor)
box(x+.218,.981,z+2.043,.05,.246,.06,0xb4bfbc)
for(let i=0;i<16;i++)box(x-2.257+i*.301,.713,z+1.888,.027,.44,.043,0xbecbce)
label('门 卫 值 班 室',x,2.832,z+1.903,2.94,.46,'#163a58',null,0,'Microsoft YaHei')
solid(x,z,5.06,3.93,3.38)
let px=4.83,pz=innerZ+1.31
cyl(px,.142,pz,.67,.227,0x333e48)
cyl(px,1.545,pz,.072,2.88,0x647072)
for(let k=0;k<10;k++){
let a=k*TAU/10,b=(k+1)*TAU/10
let rim=angle=>[px+Math.cos(angle)*1.634,2.54,pz+Math.sin(angle)*1.634]
let l=rim(a),r=rim(b),u=[l[0],2.38,l[2]],v=[r[0],2.38,r[2]]
let g=new T.BufferGeometry()
g.setAttribute('position',new T.Float32BufferAttribute([px,3.097,pz,...r,...l,...l,...r,...u,...r,...v,...u],3));g.computeVertexNormals()
shape(g,0,0,0,1,1,1,mat(k%2?0x365a50:0x456156,{side:T.DoubleSide}))
bar([px,2.91,pz],l,.034,0x313d37);bar(l,r,.033,0xeeecd3)
}
cyl(px,3.139,pz,.161,.137,0x34413c)
flat(px,.059,pz,3.78,3.73,shadowMat)
box(px+.064,.521,pz+.515,1.33,.93,.605,0xdedfd7)
box(px+.064,1.029,pz+.515,1.44,.11,.72,0x4f6664)
label('值 班',px+.064,.638,pz+.84,.99,.347,'#f3f7ed','#295270',0,'Microsoft YaHei')
box(px+.113,1.099,pz+.621,.43,.04,.31,0xdae3e5)
cyl(px+.487,1.241,pz+.531,.103,.309,0x286957)
solid(px+.064,pz+.324,1.464,1.09,2.61,false)
for(let s of [-1,1]){
let bx=s*11.73
box(bx,.917,innerZ+.776,1.58,1.627,.114,0xefd6a1)
box(bx,.94,innerZ+.85,1.495,1.519,.051,0xb42624)
label(s>0?'温馨提示':'校园文明',bx,1.449,innerZ+.885,1.38,.36,'#fff2c2',null,0,'Microsoft YaHei')
for(let i=0;i<3;i++)label((s>0?['车辆慢行','礼让行人','有序通行']:['爱护花木','文明出行','保持整洁'])[i],bx,1.079-i*.335,innerZ+.886,1.114,.26,'#fff2bc',null,0,'Microsoft YaHei')
solid(bx,innerZ+.727,1.61,.25,1.71,false)
}
for(let i=0;i<=6;i++){
let u=7.48+i*.51
box(u,.584,innerZ+.52,.062,.954,.052,i%2?0x292e2e:0xfad04f)
if(i<6)for(let s of [-1,1])bar([u,s<0?.12:1.01,innerZ+.581],[u+.51,s>0?.12:1.01,innerZ+.581],.052,i%2?0x292e2e:0xfad04f)
}
for(let y of [.154,1.036])box(9,y,innerZ+.577,3.18,.096,.081,0xffc333)
for(let x of [-6.95,7.68,8.55]){
let z=innerZ+2.84
box(x,.091,z,.433,.088,.43,0x333a3d)
shape('cone',x,.429,z,.371,.698,.371,0xef552d)
cyl(x,.442,z,.21,.115,white)
}
}
guardBooth()
flush()
function gateLeaf(anchor,dir,z,n,shade,number){
let sides=group(scene,anchor,0,z),carriage=group(scene,anchor,0,z)
let steel=shade?0x3c4e58:0xdde6ea,silver=shade?0x8a9ca7:0xf0f5f5
parent=sides
for(let i=0;i<=n;i++){
let x=dir*i*.546
for(let off of [-.248,.248]){
box(x,.996,off,.079,1.647,.074,steel)
box(x,1.678,off,.093,.18,.095,shade?0xceaa60:0xbb3632)
if(i<n){
bar([x,.227,off+.039],[x+dir*.546,1.398,off+.039],.062,silver,'box')
bar([x,1.398,off-.038],[x+dir*.546,.227,off-.038],.062,silver,'box')
cyl(x+dir*.273,.813,off,.106,.147,0x344650,'pole',PI/2)}
}
box(x,1.839,0,.136,.103,.683,silver)
cyl(x,.18,0,.25,.628,0x2e3d47,'cyl',PI/2)
box(x,.24,0,.096,.081,.55,steel)
}
parent=carriage
rounded(0,1.042,0,.532,1.91,.705,.07,steel)
for(let s of [-1,1]){
box(0,1.325,s*.36,.453,.821,.035,0x162834)
box(0,.512,s*.363,.404,.301,.043,0x35434a)
box(0,.827,s*.379,.397,.041,.05,0xf9d86d)
label('通行',0,1.373,s*.391,.432,.263,'#aaff8a',null,s===1?0:PI,'Microsoft YaHei')
for(let j=0;j<3;j++)box(0,.458+.06*j,s*.392,.291,.019,.019,0x9faeb1)
}
box(0,2.01,0,.461,.07,.557,0x354654)
box(0,2.076,0,.312,.082,.388,0xf77a2c)
cyl(0,.179,0,.261,.536,0x29323a,'cyl',PI/2)
parent=null;bake(sides);bake(carriage)
return {sides,carriage,place(x){sides.scale.x=Math.abs(anchor-x)/(.546*n);carriage.position.x=x}}
}
const outerLeft=gateLeaf(-16.39,1,outerZ,26,true,1)
const innerLeft=gateLeaf(-11.74,1,innerZ,19,false,2),innerRight=gateLeaf(11.74,-1,innerZ,19,false,2)
let openOne=0,openTwo=0
function placeGates(){
outerLeft.place(-2.37-openOne*3.08)
innerLeft.place(-1.505-3.05*openTwo)
innerRight.place(1.505+2.61*openTwo)
}
placeGates()
function moveGates(dt){
let dx=Math.abs(player.x),a=Math.abs(player.z-outerZ),b=Math.abs(player.z-innerZ)
let change=(value,d)=>clamp(value+(d<(driving?16:10)&&dx<10?1.21:d>17||dx>11?-.57:0)*dt,0,1)
let prev1=openOne,prev2=openTwo
openOne=change(openOne,a);openTwo=change(openTwo,b)
if(openTwo!==prev2||openOne!==prev1)placeGates()
}
function gateCollision(x,z,r){
if(Math.abs(z-outerZ)<.521+r&&Math.abs(x)<17.5+r&&(x< -2.091-3.08*openOne+r||x>3.29-r))return true
if(Math.abs(z-innerZ)<.45+r&&Math.abs(x)<12.32+r&&(x< -1.238-3.05*openTwo+r||x>1.238+2.61*openTwo-r))return true
return false
}


function makeGuard(){
let root=group(scene,guardX,0,guardZ),jacket=0x1c3250,pants=0x162638,cap=0x182c43,boots=0x19222c,reflector=0xe4f4ca,lime=0xb5d452,gold=0xf8bd4c,skin=0xeab18b
parent=root
blob(0,0,1.33,.976,.078)
for(let s of [-1,1]){
let x=s*.132
rounded(x,.522,0,.226,.849,.251,.074,pants)
rounded(x,.151,.064,.219,.164,.364,.059,boots)
rounded(x,.086,.063,.231,.065,.378,.022,0x111d28)
box(x+s*.112,.552,0,.015,.635,.02,0x718296)
}
rounded(0,1.17,0,.528,.643,.355,.105,jacket)
rounded(0,1.177,.016,.55,.456,.356,.064,0x223f5c)
rounded(0,.938,0,.552,.095,.375,.036,boots)
box(0,.936,.196,.12,.066,.026,0xb5c4ce)
for(let i=0;i<2;i++)rounded(0,1.073+.105*i,.015,.563,.059,.369,.029,i?reflector:lime)
for(let s of [-1,1]){
box(s*.196,1.314,.192,.056,.299,.018,lime)
box(s*.196,1.314,.203,.029,.295,.014,reflector)
box(s*.196,1.314,-.176,.052,.294,.017,lime)
box(s*.203,1.479,0,.147,.039,.231,boots)
box(s*.225,1.504,0,.015,.011,.179,gold)
}
box(0,1.346,.209,.278,.106,.013,0x152945)
label((window.CAMPUS_CHARACTERS&&CAMPUS_CHARACTERS.npc&&CAMPUS_CHARACTERS.npc.guard&&CAMPUS_CHARACTERS.npc.guard.label)||'保安',0,1.349,.221,.255,.105,'#fff',null,0,'Microsoft YaHei')
box(0,1.337,-.189,.286,.139,.02,0x152945)
label((window.CAMPUS_CHARACTERS&&CAMPUS_CHARACTERS.npc&&CAMPUS_CHARACTERS.npc.guard&&CAMPUS_CHARACTERS.npc.guard.label)||'保安',0,1.337,-.201,.256,.135,'#fff',null,PI,'Microsoft YaHei')
rounded(.224,1.216,.224,.127,.19,.066,.022,0x14212c)
box(.261,1.364,.225,.021,.191,.017,0x1c2832)
for(let i=0;i<4;i++)box(.225,1.19+i*.022,.259,.075,.009,.01,0x65707b)
cyl(0,1.506,0,.157,.14,skin)
let head=group(root,0,1.698,.013);parent=head
ball(0,0,0,.478,.494,.471,skin)
for(let s of [-1,1]){
oval(s*.226,-.024,.005,.072,.122,.079,skin)
oval(.09*s,-.012,.218,.036,.054,.022,0x241d21)
oval(.093*s,.042,.214,.078,.014,.025,0x342625,0,0,.063*s)
bar([0,-.113,.213],[s*.054,-.095,.204],.012,0x933f3e)
oval(.203*s,.048,-.015,.079,.15,.129,0x302937)
}
oval(0,.058,-.083,.474,.36,.322,0x282631)
cyl(0,.151,0,.49,.139,cap,'round')
cyl(0,.136,0,.493,.035,0x65798b,'round')
oval(0,.235,-.014,.559,.185,.531,jacket)
oval(0,.112,.196,.432,.052,.334,0x101d29,.064)
cyl(0,.207,.247,.084,.026,gold,'pole',PI/2)
ball(0,.207,.264,.044,.044,.024,0xe7eee1)
let arms=[]
for(let s of [-1,1]){
let arm=group(root,s*.313,1.39,0),elbow=group(arm,0,-.292,0)
parent=arm
oval(0,-.104,0,.19,.411,.204,jacket)
cyl(0,-.157,0,.189,.053,0x5e7690)
if(s>0){cyl(0,-.11,0,.194,.094,0xaf2826);box(.007,-.111,.098,.089,.017,.012,gold)}
parent=elbow
oval(0,-.099,.002,.163,.348,.187,jacket)
cyl(0,-.237,0,.14,.054,cap)
oval(0,-.322,.007,.129,.18,.147,skin)
arms.push({arm,elbow,s})
}
parent=null;bake(root);solid(guardX,guardZ,.59,.5,1.95,false)
return {root,head,arms}
}
const watch=makeGuard(),greeting=$('guardTip')
let greetTime=-100,canGreet=true,watchPoint=new V()
function checkGuard(){
if(window.Features&&Features.inMatch&&Features.inMatch()){watch.root.visible=false;greeting.hidden=true;return}
let dx=player.x-guardX,dz=player.z-guardZ,d=Math.hypot(dx,dz)
if(watch.dead){
 const dd=t-watch.deadAt
 if(t>=watch.respawnAt){watch.dead=false;watch.hp=watch.maxHp||((window.Characters&&Characters.guardHp)?Characters.guardHp():150);watch.root.rotation.z=0;watch.root.position.y=0;watch.root.visible=true}
 else{const fall=clamp(dd*4,0,1);watch.root.rotation.z=-1.48*fall;watch.root.position.y=.14*fall;watch.root.visible=d<140;greeting.hidden=true;return}
}
if(watch.hp===undefined){const _gh=(window.Characters&&Characters.guardHp)?Characters.guardHp():150;watch.hp=_gh;watch.maxHp=_gh}
watch.root.visible=d<87
if(d>16)canGreet=true
if(d<9.45&&canGreet){
greetTime=t;canGreet=false
$('guardText').textContent=(window.Characters&&Characters.greeting)?Characters.greeting(dz,driving):(driving?'慢点开，注意行人！':dz>0?'同学，欢迎回校！':'路上注意安全！')
}
let since=t-greetTime,waving=since<2.48
let a=d<12?Math.atan2(dx,dz):-.51
watch.root.rotation.y+=deltaAngle(watch.root.rotation.y,a)*.109
watch.head.rotation.x=.021*Math.sin(t*2.7)+(waving?.077*Math.sin(since*5.07):0)
watch.head.rotation.y=.068*Math.sin(t*1.82)
for(let {arm,elbow,s} of watch.arms){
let u=s<0&&waving?clamp(Math.min(since,2.48-since)*3,0,1):0
arm.rotation.z=s*(.082+u*1.056)
arm.rotation.x=-.037-u*.361
elbow.rotation.x=-.237-.04*Math.sin(t*2)-u*.235
elbow.rotation.z=s*u*(1.74+.314*Math.sin(since*7.8))
}
if(since>3.3||modal||d>=12||d<1){greeting.hidden=true;return}
watchPoint.set(guardX,2.36,guardZ).project(camera)
greeting.hidden=watchPoint.z<0||watchPoint.z>1||Math.abs(watchPoint.x)>1.01||watchPoint.y>.8||watchPoint.y<-.9
if(!greeting.hidden){
const safeBox=$('hud').getBoundingClientRect();greeting.style.left=clamp((watchPoint.x+1)*.5*innerWidth-safeBox.left,86,safeBox.width-86)+'px'
greeting.style.top=clamp((1-watchPoint.y)*.5*innerHeight-safeBox.top,touring.active&&innerWidth<=680?171:97,safeBox.height-42)+'px'
}}
