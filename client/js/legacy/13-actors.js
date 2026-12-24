'use strict';
/* =====================================================================
 * 人物建模：保留原骨骼关节（body/head/arms/legs/facial/photo/pony），
 * 重做人体比例、校服剪裁、面部五官、发型层次、手部与鞋履，
 * 男 / 女两套发型与校服下装区分性别（已取消马尾辫），
 * 并把每个刚性部件烘焙为单个带顶点色的 PBR 网格，兼顾画质与性能。
 * ===================================================================== */
function bake(g){
let p=[],nor=[],col=[],idx=[],remove=[]
for(let o of g.children){
if(o.isGroup){bake(o);continue}
if(!o.isMesh||o.material.map||o.material.transparent||o.material.isMeshBasicMaterial)continue
o.updateMatrix();let geo=o.geometry.clone().applyMatrix4(o.matrix),n=p.length/3,cl=o.material.color
p.push(...geo.attributes.position.array);nor.push(...geo.attributes.normal.array)
for(let i=0;i<geo.attributes.position.count;i++)col.push(cl.r,cl.g,cl.b)
if(geo.index)for(let i of geo.index.array)idx.push(i+n)
else for(let k=n;k<p.length/3;k++)idx.push(k)
remove.push(o);geo.dispose()
}
if(p.length){g.remove(...remove);let geo=new T.BufferGeometry()
for(let [k,l] of [['position',p],['normal',nor],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(l,3))
geo.setIndex(idx);let o=new T.Mesh(geo,boneMat);o.castShadow=false;o.receiveShadow=true;g.add(o)}
}
const boneMat=mat(0xffffff,{vertexColors:true,roughness:.68,metalness:.035,envMapIntensity:.95})
function rounded(x,y,z,w,h,d,r,c){
let g=new T.BoxGeometry(w,h,d,6,6,6),p=g.attributes.position,n=g.attributes.normal
for(let i=0;i<p.count;i++){
let v=new V().fromBufferAttribute(p,i),u=new V(clamp(v.x,r-w/2,w/2-r),clamp(v.y,r-h/2,h/2-r),clamp(v.z,r-d/2,d/2-r))
v.sub(u).normalize();n.setXYZ(i,v.x,v.y,v.z);u.addScaledVector(v,r);p.setXYZ(i,u.x,u.y,u.z)}
return shape(g,x,y,z,1,1,1,c)
}
function tapered(x,y,z,rt,rb,h,c,seg=14){
return shape(new T.CylinderGeometry(rt,rb,h,seg),x,y,z,1,1,1,c)
}
function student(detail=true,shirt=0xe93332,female=false){
const root=group(scene),body=group(root,0,.83,0),head=group(body,0,.771,-.024)
const skin=0xf3bc96,skinShade=0xe5a57f,navy=0x1c304b,navyDark=0x15263d,hair=0x28222a
const white=0xfffdf7,arms=[],legs=[]
// 女生肩线略窄、头略小；男生肩宽体阔
body.scale.x=female?.925:1
head.scale.setScalar(female?.965:1)
parent=root
let shadow=blob(0,0,1.12,.78,.066)
parent=body
// 骨盆与腰臀
oval(0,.086,0,.40,.27,.27,navyDark)
rounded(0,.24,0,.42,.30,.26,.07,navyDark)
// 白衬衫领口与红领巾/领带
tapered(0,.33,0,.196,.208,.48,white,16)
oval(0,.513,0,.456,.19,.315,shirt)
oval(0,.092,0,.435,.12,.325,shirt)
tapered(0,.585,0,.084,.093,.19,skin)
if(detail){
 // 衬衫领、领带结与领带
 box(0,.316,-.158,.014,.45,.016,0xffefe0)
 for(const s of [-1,1])box(s*.068,.548,-.135,.11,.09,.018,white,0,0,-s*.35)
 oval(0,.478,-.172,.062,.075,.032,0xd13b32)
 box(0,.355,-.175,.054,.23,.016,0xcd352c,0,0,.04)
 box(0,.225,-.171,.043,.075,.014,0xb62824)
 // 西装外套：肩线、翻领、口袋、校徽、纽扣
 for(const s of [-1,1]){
  oval(s*.162,.387,.008,.076,.442,.35,navy)
  oval(s*.115,.546,-.075,.125,.09,.15,navy,0,0,s*.26)
  box(s*.155,.286,-.152,.05,.038,.02,0xa9bcc8)
  box(s*.145,.202,-.153,.058,.026,.018,0x9fb4c2)
 }
 rounded(0,.328,.205,.386,.515,.225,.075,navy)
 rounded(0,.34,.251,.356,.48,.20,.07,0x24435b)
 rounded(0,.245,.34,.305,.22,.12,.042,0x1b3850)
 rounded(0,.187,.362,.296,.12,.095,.024,0x35657a)
 rounded(0,.466,.351,.11,.08,.018,.008,0xe8b071)
 box(0,.466,.363,.062,.025,.008,0x523d36)
 box(.12,.297,.416,.016,.05,.016,0xffb544)
 rounded(.215,.236,.208,.074,.175,.106,.024,0x264267)
 cyl(.215,.346,.212,.066,.064,0x87c9d4);cyl(.215,.388,.212,.05,.024,white)
 // 衣摆与褶皱
 box(0,.092,.19,.336,.032,.18,0x13283e)
}
parent=head
// 头颅：更自然的椭圆 + 下颌收窄 + 颈部
ball(0,.012,-.018,.462,.505,.432,skin)
oval(0,-.11,-.03,.315,.19,.32,skin)
tapered(0,-.205,.005,.10,.112,.13,skinShade,12)
for(const s of [-1,1]){
 oval(.225*s,-.028,-.012,.068,.12,.082,skin)
 if(detail)oval(.226*s,-.028,-.038,.032,.072,.038,skinShade)
}
// 头发：贴合头型的发帽 + 分缝 + 层次刘海
ball(0,.096,.014,.502,.478,.478,hair)
oval(0,.028,.084,.475,.33,.33,hair)
if(detail){
 // 发顶分缝与细碎层次
 for(let i=0;i<28;i++){
  const a=i*2.399,h=R(.075,.23),r=.218*Math.sqrt(Math.max(.02,1-((h-.1)/.225)**2))
  oval(r*Math.cos(a),h,.012+r*Math.sin(a),R(.095,.155),R(.15,.205),.105,
   choose([0x2a2328,0x30272b,0x392d2f,0x241f27]),.22,a,R(-.45,.45))
 }
 // 前额刘海
 for(let i=-2;i<=2;i++)oval(i*.078,.135,-.195,.118,.16,.105,0x2c252a,0,0,i*.1)
}
// 取消马尾辫：保留空 pony 关节以兼容旧动画接口
const pony=group(head,0,.14,.19);pony.visible=false
// 男 / 女发型：男生短碎发露耳，女生齐耳波波头 + 圆润刘海
const hairM=group(head),hairF=group(head)
parent=hairM
for(const s of [-1,1]){
 oval(.205*s,.035,-.07,.065,.135,.13,hair,-.25)
 oval(.19*s,-.055,-.03,.05,.09,.075,hair,-.2)
}
if(detail)for(let i=-2;i<=2;i++)oval(i*.08,.155,-.19,.105,.12,.09,hair,0,0,i*.12)
parent=hairF
for(const s of [-1,1])oval(.225*s,-.06,-.03,.082,.215,.185,hair,-.12)
oval(0,.105,.205,.47,.26,.2,hair)
if(detail)for(let i=-2;i<=2;i++)oval(i*.082,.09,-.21,.12,.19,.11,hair,0,0,i*.08)
hairM.visible=!female;hairF.visible=female
const facial=group(head);parent=facial
for(const s of [-1,1]){
 // 眼窝、眼白、虹膜、瞳孔、高光
 oval(.088*s,-.016,-.222,.075,.048,.022,skinShade)
 oval(.088*s,-.014,-.235,.05,.034,.018,white)
 if(detail){
  ball(.088*s,-.014,-.248,.022,.024,.012,0x3a2b25)
  ball(.088*s-.004,-.008,-.256,.008,.009,.006,white)
  oval(.088*s,.04,-.224,.072,.013,.02,0x3d2c27,0,0,-s*.115)
  oval(.135*s,-.068,-.195,.06,.026,.026,0xf09b84)
  bar([0,-.116,-.214],[.045*s,-.101,-.209],.009,0xa74f42)
 }else bar([0,-.116,-.214],[.045*s,-.101,-.209],.011,0x8b3c35)
}
if(detail){
 // 鼻梁与鼻尖、微笑唇线
 oval(0,-.055,-.236,.032,.058,.03,skinShade)
 ball(0,-.078,-.246,.034,.024,.02,skin)
 bar([-.045,-.132,-.214],[.045,-.132,-.214],.008,0xa74f42)
 oval(0,-.144,-.212,.048,.012,.012,0xc96c62)
}
parent=hairF
for(const s of [-1,1]){
 oval(.21*s,.062,-.068,.078,.215,.168,hair,-.2)
 oval(.132*s,.15,-.155,.105,.225,.09,hair,.17,0,s*.48)
}
let photo=null
if(detail){
 const g=new T.PlaneGeometry(.398,.39,24,24),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i)-.032
  p.setXYZ(i,u,v,-.028-.223*Math.sqrt(Math.max(.04,1-(u/.24)**2-((v-.008)/.255)**2)))
 }
 g.computeVertexNormals()
 photo=new T.Mesh(g,mat(0xffffff,{side:T.DoubleSide,transparent:true,depthWrite:false}));head.add(photo);photo.visible=false
}
// 女生校服裙 / 男生西裤：用同一套骨骼，仅切换下装外层
const skirt=group(body,0,.05,0);parent=skirt
tapered(0,-.13,0,.31,.425,.43,navy,18)
box(0,-.345,.008,.85,.035,.85,0x142941)
for(const s of [-1,1])box(.29*s,-.18,-.05,.02,.34,.02,0x8f9fae)
skirt.visible=female
for(const s of [-1,1]){
 const hip=group(body,s*.113,.066,0),knee=group(hip,0,-.396,0),arm=group(body,s*.236,.508,0),elbow=group(arm,0,-.286,0)
 legs.push({hip,knee,s});arms.push({arm,elbow,s})
 parent=hip
 tapered(0,-.194,0,.098,.104,.425,navy)
 if(detail)box(.096*s,-.174,0,.01,.405,.028,0xf8eddd)
 parent=knee
 oval(0,.001,0,.186,.19,.19,navy)
 tapered(0,-.175,.012,.082,.086,.34,navy)
 if(detail){
  box(.078*s,-.16,.004,.009,.335,.03,0xf8eddd)
  rounded(0,-.394,-.045,.178,.12,.326,.045,0xf8f2de)
  rounded(0,-.44,-.046,.184,.046,.332,.02,0xced8db)
  box(.088*s,-.378,-.045,.011,.036,.125,shirt)
  box(0,-.376,.115,.14,.055,.018,shirt)
  for(let i=0;i<3;i++)box(0,-.398,-.05+i*.038,.09,.008,.008,0xc9c3b5)
 }else oval(0,-.392,-.04,.19,.15,.33,white)
 parent=arm
 oval(0,-.09,0,.162,.375,.182,navy)
 oval(0,-.045,0,.174,.08,.188,white)
 parent=elbow
 tapered(0,-.095,0,.073,.07,.32,navy)
 cyl(0,-.205,0,.145,.045,white)
 oval(0,-.29,0,.126,.17,.13,skin)
 if(detail){
  // 手掌与四指
  oval(0,-.305,-.008,.105,.12,.052,skin)
  for(let f=-1.5;f<=1.5;f++)rounded(f*.022,-.372,-.012,.019,.07,.034,.008,skin)
  rounded(-s*.06,-.34,-.02,.026,.068,.032,.009,skin)
 }
}
parent=null;bake(root)
// 收集烘焙后的程序化校服网格，供外部 GLB 模型隐藏（保留骨骼关节与地面投影）
const skinMeshes=[];root.traverse(o=>{if(o.isMesh&&o!==shadow)skinMeshes.push(o)})
const rig={root,body,head,arms,legs,facial,photo,pony,shadow,female,skinMeshes}
rig.setFemale=function(v){
 v=!!v;this.female=v
 body.scale.x=v?.925:1;head.scale.setScalar(v?.965:1)
 hairM.visible=!v;hairF.visible=v;skirt.visible=v
}
// 外部 GLB 资产：整体模型挂载，pose() 走整体起伏与轻微侧摆（不做关节拆分）
rig.setNaiwa=function(m,name){
 if(this.naiwa)return
 for(const o of this.skinMeshes)o.visible=false
 this.naiwa=m;this.naiwaName=name||''
 m.rotation.y=PI                         // glTF 角色朝 +Z，校园人物朝 -Z
 this.root.add(m)
}
rig.clearNaiwa=function(restoreSkin=true){
 if(this.naiwa){this.root.remove(this.naiwa);this.naiwa=null;this.naiwaName=''}
 if(restoreSkin)for(const m of this.skinMeshes)m.visible=true
}
return rig
}
let heroGender=false
try{heroGender=localStorage.getItem('sg_gender_v1')==='1'}catch{}
const hero=student(true,0xe93332,heroGender), crowd=[]
function pose(a,t,phase,amount,run,jumping=false,seat=false){
if(a.naiwa){
 a.naiwa.position.y=.03*amount*(.5-.5*Math.cos(2*phase))+.009*Math.sin(2.5*t)
 a.naiwa.rotation.z=.052*Math.sin(phase)*amount
 a.naiwa.rotation.x=-amount*(.025+.045*run)
 return
}
let wave=Math.sin(phase),stride=amount*(.47+.435*run)
a.body.position.y=seat?.85:.817+(.044*run+.016)*amount*(.5-.5*Math.cos(2*phase))+.007*Math.sin(2.5*t)
a.body.rotation.x=seat?0:-amount*(.082+.133*run)
a.body.rotation.y=wave*.099*amount
a.head.rotation.x=.047+.113*amount+Math.sin(t*2.5)*.021
a.head.rotation.y=(1-amount)*Math.sin(t*1.35)*.13
a.pony.rotation.x=.17*Math.sin(phase)*amount-.13
for(let {hip,knee,s} of a.legs){
hip.rotation.x=seat?1.28:jumping?(s>0?.97:-.48):wave*s*stride+amount*(.165+.16*run)
knee.rotation.x=seat?-1.38:jumping?(-.82+.34*s):-.08-amount*(.12+.14*run+Math.max(0,s*Math.cos(phase))*(.56+.82*run))
hip.rotation.z=.04*s
}
for(let {arm,elbow,s} of a.arms){
arm.rotation.x=seat?.53:jumping?.12-s*.81:-wave*s*stride-.14-.41*amount
arm.rotation.z=s*(jumping?1:.104+amount*.08)
elbow.rotation.x=seat?.56:.21+amount*(.36+.86*run)
}}
for(let [x,z,x1,z1,num] of [
[-4.22,123,-4.22,52,2],[4.27,114,4.27,54,2],[-2.1,162,-2.1,139,1],[-27.5,34,21.5,34,2],
[-34.6,101,-34.6,-147,4],[-117,-28,-43,-28,3],[-117,-95,-43,-95,2],[31.1,103,31.1,-17,2],
[11,-35,91,-35,2],[48,6,94,6,1],[-22,-92,21,-92,2],[-34,-168,-34,-229,2],[1,-257,1,-346,2],
[-115,-241,-42,-241,1],[-84,40,-48,40,1],[-97,119,-45,119,1]]){
for(let i=0;i<num;i++){
let studentObj=student(false,choose([0xdf3033,0xcd2d29,0xfff9e5]),rand()<.42),off=R(-1.3,1.3)
studentObj.root.scale.setScalar(R(.86,1.01))
crowd.push({a:studentObj,x:x+(z===z1?0:off),z:z+(x===x1?0:off),dx:x1-x,dz:z1-z,len:Math.hypot(x1-x,z1-z),start:(i+.26)/num*1.92,speed:R(1.12,1.65)})}}
function animateCrowd(t,pos){
if(window.Features&&Features.inMatch&&Features.inMatch()){for(let o of crowd)o.a.root.visible=false;return}
for(let o of crowd){
let {a,x,z,dx,dz,len,start,speed}=o
if(o.alive===false){
 const dd=t-o.deadAt
 if(t>=o.respawnAt){o.alive=true;o.hp=o.maxHp||45;a.root.rotation.z=0;a.root.position.y=floorLevel(a.root.position.x,a.root.position.z);a.shadow.visible=true;a.root.visible=true;continue}
 const p=a.root.position,d2=(p.x-pos.x)**2+(p.z-pos.z)**2,fall=clamp(dd*4.5,0,1)
 a.root.visible=dd<9&&d2<4900&&d2>(mode===2?6:1.2)
 if(!a.root.visible)continue
 a.root.rotation.z=-1.5*fall;a.root.position.y=floorLevel(p.x,p.z)+.16*fall;a.shadow.visible=false
 continue
}
if(o.alive===undefined){o.alive=true;o.maxHp=45;o.hp=45}
if(o.side){paceTrack(a,o.side,o.radius,o.offset+speed*t)
let d=a.root.position.distanceToSquared(pos)
a.root.visible=d>1.1&&d<4900&&a.root.position.distanceToSquared(camera.position)>3.9
if(a.root.visible)pose(a,t,10.2*t+o.offset,.93,.63)
continue}
let u=(start+t*speed/len)%2,k=u>1?2-u:u,xx=x+dx*k,zz=z+dz*k
let dist=(xx-pos.x)**2+(zz-pos.z)**2
a.root.visible=dist<81*81&&dist>(mode===2?5.9:1.14)
if(a.root.visible&&dist<70){
let cm=camera.position
let u=clamp(((xx-pos.x)*(cm.x-pos.x)+(zz-pos.z)*(cm.z-pos.z))/Math.max(.1,(cm.x-pos.x)**2+(cm.z-pos.z)**2),0,1)
if((xx-mix(pos.x,cm.x,u))**2+(zz-mix(pos.z,cm.z,u))**2<.7)a.root.visible=false}
if(!a.root.visible)continue
a.root.position.set(xx,floorLevel(xx,zz),zz);a.root.rotation.y=-Math.atan2(dx,-dz)+(u>=1?PI:0)
pose(a,t,t*(speed>3?9:6.6)+start,.91,speed>3?.8:0)
}}
function shuttle(){
let g=group(scene),green=0x11847b,body=0xfff8df,trim=0x213c45,seat=0x4e6a72,wheels=[]
parent=g
blob(0,0,3.52,6.24)
rounded(0,.462,0,1.91,.391,4.36,.133,green)
rounded(0,.57,-1.76,1.88,.87,.87,.16,body)
rounded(0,.61,1.87,1.86,.85,.53,.16,body)
rounded(0,.937,-1.79,1.92,.16,.79,.065,green)
rounded(0,.354,-2.187,1.94,.142,.108,.043,trim)
box(0,.652,-2.215,.62,.213,.026,0x187c65)
label('商高 01',0,.657,-2.231,.58,.186,'#fffde0',null,PI,'sans-serif')
box(0,.663,2.142,.72,.236,.066,green);label('商高 01',0,.663,2.183,.65,.178,'#fff',null,0,'sans-serif')
for(let s of [-1,1]){
box(s*.932,.423,0,.113,.23,3.88,green)
for(let z of [-1.46,1.45]){
let wheel=group(g,s*.921,.38,z);wheels.push(wheel)
parent=wheel
cyl(0,0,0,.734,.26,0x252f37,'cyl',0,PI/2)
cyl(s*.139,0,0,.441,.034,0xb8ced0,'cyl',0,PI/2)
cyl(s*.165,0,0,.18,.043,trim,'cyl',0,PI/2)
for(let i=0;i<5;i++)cyl(s*.164,.143*Math.cos(i*TAU/5),.143*Math.sin(i*TAU/5),.061,.029,slate,'pole',0,PI/2)
parent=g}
rounded(s*.595,.705,-2.191,.393,.205,.105,.046,0xffe699)
rounded(s*.665,.72,2.136,.293,.186,.074,.033,0xe3492c)
bar([s*.88,.91,-2],[s*.88,2.49,-1.57],.068,trim)
for(let z of [-.42,.77,1.935])cyl(s*.88,1.51,z,.067,1.952,trim)
for(let z of [-.38,.73,1.86]){box(s*.82,1.128,z-.12,.078,.082,.434,trim);cyl(s*.82,.974,z-.306,.069,.351,trim)}
bar([s*.879,1.62,-1.779],[s*1.121,1.65,-1.86],.046,trim)
rounded(s*1.13,1.682,-1.871,.173,.238,.124,.052,trim)
}
for(let z of [-.783,.35,1.461]){
rounded(0,.904,z,1.652,.178,.642,.064,seat)
rounded(0,1.202,z+.309,1.65,.543,.142,.051,seat)
box(0,1.23,z+.386,1.427,.067,.037,0xa0c3ae)
}
bar([-.394,.74,-1.49],[-.394,1.299,-1.237],.062,trim)
shape('ring',-.394,1.32,-1.224,.491,.491,.491,trim,-.992)
box(0,2.316,-1.583,1.763,.26,.068,green)
label('校 园 车',0,2.323,-1.644,1.185,.235,'#faffee',null,PI,'sans-serif')
rounded(0,2.504,.03,2.023,.213,4.44,.099,body)
rounded(0,2.432,.03,2.026,.092,4.443,.041,green)
for(let s of [-1,1]){box(s*.89,1.007,1.804,.094,.536,.69,green);label('商高',s*.947,1.039,1.8,.584,.337,'#ffffff',null,s*PI/2)}
box(0,1.604,-1.788,1.694,1.342,.028,mat(0x82cddd,{transparent:true,opacity:.17,depthWrite:false}),.274)
parent=null;bake(g);return {g,wheels}
}
const cart=shuttle()
cart.g.position.set(-7.66,0,222);cart.g.rotation.y=-.19


for(let s of [-1,1]){
let x=12.22*s
box(x,1.185,innerZ,.98,2.37,.99,0x948579)
for(let y of [.22,2.14,2.32])box(x,y,innerZ,1.13,.134,1.145,0x6d625b)
ball(x,2.761,innerZ,.79,.79,.79,0xe2d2ad)
solid(x,innerZ,1.08,1.15,2.64)
}
