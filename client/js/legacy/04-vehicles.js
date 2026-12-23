'use strict';
// Parked vehicles share their profiled meshes. Each section is a transverse
// cross-section through a bonnet, windscreen, roof or boot.
function chassis(sections){
 const vertices=[],idx=[]
 for(let [z,w,b,h,k=.06] of sections){
  let j=vertices.length/3,m=Math.min(w*.17,.091,(h-b)*.28)
  for(let [x,y] of [[-w+m,b],[w-m,b],[w,b+m],[w,h-m],[w-k,h],[-w+k,h],[-w,h-m],[-w,b+m]])vertices.push(x,y,z)
  if(j)for(let k=0;k<8;k++){
   let a=j-8+k,b=j-8+(k+1)%8
   idx.push(a,b,b+8,a,b+8,a+8)}
 }
 let j=vertices.length/3-8
 for(let k=1;k<7;k++)idx.push(0,k+1,k,j,j+k,j+k+1)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx)
 let facets=g.toNonIndexed();facets.computeVertexNormals();return facets
}
const sedanBody=chassis([[-2.16,.751,.381,.78],[-2.065,.887,.298,.869],[-1.681,.925,.272,.946],[-.86,.934,.242,.934],[.87,.925,.244,.901],[1.51,.923,.267,.864],[1.988,.864,.31,.774],[2.18,.733,.361,.698]])
const sedanGlass=chassis([[-1.61,.821,.886,.929],[-.973,.843,.889,1.368,.12],[-.625,.844,.883,1.469,.131],[.223,.84,.859,1.452,.13],[.56,.831,.852,1.336,.115],[1.216,.806,.852,.907]])
const sedanRoof=chassis([[-.984,.674,1.331,1.39],[-.681,.727,1.421,1.506],[-.43,.735,1.444,1.528],[.321,.721,1.388,1.486],[.567,.681,1.295,1.388]])
const suvGlass=chassis([[-1.98,.808,.805,1.293,.079],[-1.72,.857,.83,1.558,.113],[-1.358,.855,.835,1.629,.104],[.373,.841,.829,1.589,.111],[.677,.821,.844,1.468,.108],[1.237,.803,.854,.928]])
const suvRoof=chassis([[-1.896,.728,1.456,1.528],[-1.42,.763,1.572,1.677],[.305,.754,1.549,1.643],[.679,.68,1.435,1.517]])
function car(x,z,c){
 const suv=Math.sin(x*819+z*1.1+(placement?.z||0))>.376
 const ice=0x344a59,rim=0xc2c8ca,dark=0x28323a,light=0xf9eed1
 shape(sedanBody,x,0,z,1,1,1,c)
 shape(suv?suvGlass:sedanGlass,x,0,z,1,1,1,ice)
 shape(suv?suvRoof:sedanRoof,x,0,z,1,1,1,c)
 box(x,.442,z+2.152,1.288,.164,.083,dark)
 box(x,.58,z+2.168,.775,.114,.071,dark)
 for(let i of [-1,1]){
  box(x,.604,z+i*2.18,.438,.153,.037,0x295882)
  box(x,.368,z+i*2.131,1.437,.058,.061,0x767e7c)
  box(x+i*.642,.675,z+2.071,.449,.149,.194,light,-.07,-i*.368)
  box(x+i*.657,.74,z-2.105,.443,.188,.159,0x9d2524,.044,i*.324)
  box(x+i*.664,.756,z-2.184,.231,.054,.041,0xec9944,0,i*.25)
  box(x+i*.876,.888,z-.135,.056,.061,2.36,0x66737a)
  box(x+i*.895,.322,z,.076,.096,2.97,dark)
  box(x+i*.872,.788,z+.362,.042,.046,.233,rim)
  box(x+i*.874,.809,z-.714,.042,.044,.225,rim)
  box(x+i*.94,1.029,z+.769,.228,.133,.186,c,0,-i*.21)
  box(x+i*.957,1.039,z+.694,.178,.091,.031,0x81949b,0,-i*.218)
  bar([x+i*.855,.917,z-.165],[x+i*.736,suv?1.635:1.494,z-.167],.089,dark,'box')
  bar([x+i*.824,.873,z+1.203],[x+i*.72,suv?1.517:1.4,z+(suv?.595:.466)],.089,c,'box')
  bar([x+i*.825,.89,z-(suv?1.94:1.573)],[x+i*.717,suv?1.597:1.417,z-(suv?1.646:.775)],.169,c,'box')
  if(suv){box(x+i*.609,1.693,z-.598,.05,.071,1.87,0x535a5d);box(x+i*.84,1.23,z-1.028,.047,.619,.106,dark)}
  for(let a of [1,-1]){
   let v=z+a*1.366
   cyl(x+i*.874,.383,v,.779,.141,dark,'cyl',0,PI/2)
   cyl(x+i*.887,.351,v,.702,.227,0x202930,'cyl',0,PI/2)
   cyl(x+i*1.005,.351,v,.456,.025,rim,'cyl',0,PI/2)
   cyl(x+i*1.022,.351,v,.32,.022,0x4c5760,'cyl',0,PI/2)
   cyl(x+i*1.041,.351,v,.173,.037,rim,'cyl',0,PI/2)
   for(let k=0;k<5;k++){let ang=k*TAU/5;box(x+i*1.034,.351+.121*Math.cos(ang),v+.121*Math.sin(ang),.024,.16,.048,rim,ang,0,0,false)}
  }
 }
 blob(x,z,3.36,6.72);solid(x,z,1.958,4.346,1.579)
}
const eBikeGlass=mat(0x99cdde,{transparent:true,opacity:.215,depthWrite:false,side:T.DoubleSide})
function eBike(x,z,body,covered=true){
 let dark=0x242e34,barColor=0x64747b,top=body===0x943f39?0x913c31:0x344449
 for(let s of [-1,1]){
  let v=z+s*.646
  cyl(x,.276,v,.523,.166,dark,'cyl',0,PI/2)
  cyl(x,.276,v,.339,.168,barColor,'cyl',0,PI/2)
  cyl(x,.276,v,.188,.211,0x38434b,'cyl',0,PI/2)
  bar([x,.267,v],[x,.667,z+s*.53],.073,0x536269)
  bar([x+.156*s,.61,z-.739],[x+.156*s,1.212,z-.82],.035,barColor)
  box(x+s*.292,1.158,z+.442,.178,.054,.062,dark)
  bar([x+s*.209,1.198,z+.454],[x+s*.353,1.423,z+.487],.017,dark)
  oval(x+s*.371,1.437,z+.491,.163,.106,.05,dark,0,-s*.36)
  oval(x+s*.367,1.434,z+.473,.137,.092,.033,0x9faeaf,0,-s*.36)}
 box(x,.316,z,.437,.133,.985,0x454c4f)
 oval(x,.544,z-.402,.518,.58,.909,body)
 oval(x,.819,z-.317,.516,.18,1.008,dark)
 box(x,.774,z-.857,.459,.144,.28,0x525c60)
 box(x,.552,z-.827,.344,.12,.076,0xbb3931)
 oval(x,.724,z+.539,.49,.956,.261,body,-.148)
 oval(x,1.114,z+.542,.539,.264,.236,body,-.136)
 oval(x,1.117,z+.656,.343,.155,.061,0xe9eed5)
 box(x,1.154,z+.436,.686,.074,.073,dark)
 if(covered){
  for(let s of [-1,1]){
   bar([x+.279*s,.903,z-.77],[x+.356*s,1.852,z-.724],.029,dark)
   bar([x+.312*s,1.004,z+.817],[x+.359*s,1.874,z+.54],.032,dark)}
  box(x,1.43,z+.686,.693,.925,.019,eBikeGlass,-.312,0,0,false)
  for(let k=-2;k<=2;k++)box(x,1.943-.021*k*k,z-.057+k*.339,.814,.047,.363,top,k*.127)
  box(x,1.626,z-.782,.712,.505,.051,top,-.069)}
 else{box(x,.952,z-.759,.494,.272,.29,dark);box(x,1.064,z-.762,.511,.094,.321,body)}
 blob(x,z,.998,2.326)
}
