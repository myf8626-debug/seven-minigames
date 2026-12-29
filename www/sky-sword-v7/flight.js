// Combine fixed animal parts into a single draw per material family.
function fuse(p){
 p.updateWorldMatrix(true,true);
 const inv=p.matrixWorld.clone().invert(),all=[];
 p.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.map)all.push(o)});
 for(let isLit of [true,false]){
 let a=[],c=[],n=[];
 for(let o of all){
 if(!o.material.isMeshBasicMaterial!==isLit)continue;
 let m=inv.clone().multiply(o.matrixWorld),g=o.geometry,at=g.attributes,idx=g.index,ct=idx?idx.count:at.position.count;
 let v=V(),normal=new T.Matrix3().getNormalMatrix(m);
 for(let j=0;j<ct;j++){
 let i=idx?idx.getX(j):j;v.fromBufferAttribute(at.position,i).applyMatrix4(m);a.push(v.x,v.y,v.z);
 v.fromBufferAttribute(at.normal,i).applyNormalMatrix(normal);n.push(v.x,v.y,v.z);
 let col=o.material.color;c.push(col.r,col.g,col.b)}
 o.removeFromParent()}
 if(!a.length)continue;
 let g=new T.BufferGeometry();for(let [k,src] of [['position',a],['normal',n],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(src,3));
 mesh(p,g,material(0xffffff,isLit,{vertexColors:true}))
 }return p
}
// Merge only rigid siblings. Keep joint pivots, brocade and dynamic cloth intact.
for(let pivot of [head,torso,body,sword,...escorts,...arms,...wrists,...pendants]){
 let fixed=group(pivot);
 for(let obj of [...pivot.children])if(obj.isMesh&&!obj.material.map&&!obj.material.transparent&&!obj.material.emissive?.getHex()&&obj.frustumCulled&&obj.visible&&!knees.some(k=>k.calf===obj||k.thigh===obj))
  fixed.add(obj);
 fuse(fixed)
}
const dummy=new T.Object3D(),axisZ=V(0,0,1),up=V(0,1,0);
function batch(parent,geom,mat,n){let m=add(parent,new T.InstancedMesh(geom,mat,n));m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m}
function setAt(m,i,pos,q,sx,sy,sz){dummy.position.copy(pos);dummy.quaternion.copy(q);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}
function point(p,a,b,m,r,e=0){return limb(p,m,V(...a),V(...b),r,e)}
const bone=material(0xffd797),flame=material(0xff6314,false),sunfire=material(0xffca54,false),ruby=material(0xb12517),dark=material(0x23152d),blood=material(0xff4444,false),jadefire=material(0x32ffdf,false);
const shell=new T.SphereGeometry(1,10,7);

// A single skin swept along the moving spine. UV rows run head to tail.
function dragonSilk(red){
 const atlas=tex(1024,(c,n)=>{
  const ramp=c.createLinearGradient(0,0,n,0);
  const stops=red?['#ffcf7f','#d77241','#481832','#7c1323','#d43819','#ca4724']:['#ffdc94','#edaf56','#0a374a','#097379','#15ae9b','#68c799'];
  [0,.081,.142,.237,.419,.5].forEach((s,i)=>{ramp.addColorStop(s,stops[i]);if(s!==.5)ramp.addColorStop(1-s,stops[i])});
  c.fillStyle=ramp;c.fillRect(0,0,n,n);
  for(let j=35;j>=-3;j--)for(let i=-1;i<=16;i++){
   let x=(i+(j%2===0?.5:0))*64,y=j*32;
   if(x<118||x>906)continue;
   c.save();c.translate(x,y);let q=c.createLinearGradient(0,-11,0,47);
   q.addColorStop(0,'rgba(8,5,24,.61)');q.addColorStop(.7,'rgba(15,15,25,.1)');q.addColorStop(1,red?'rgba(255,142,66,.67)':'rgba(154,255,242,.72)');
   c.beginPath();c.moveTo(-32,-10);c.lineTo(-32,7);
   c.quadraticCurveTo(-29,37,0,51);c.quadraticCurveTo(29,37,32,7);c.lineTo(32,-10);
   c.fillStyle=q;c.fill();
   c.strokeStyle=red?'#ffaf5cbd':'#b6fff4ba';c.lineWidth=2.3;c.stroke();
   c.restore()
  }
  for(let s of [1,-1]){c.save();if(s<0){c.translate(n,0);c.scale(-1,1)}
   for(let j=0;j<22;j++){let y=j*n/22;c.beginPath();c.moveTo(-1,y+15);c.quadraticCurveTo(71,y+15,116,y-8);c.strokeStyle='#6f261cce';c.lineWidth=7;c.stroke();c.translate(0,4);c.strokeStyle='#ffe699';c.lineWidth=3;c.stroke();c.translate(0,-4)}
   c.fillStyle='#edb560';c.fillRect(111,0,5,1024);c.restore()}
 });
 atlas.wrapT=T.RepeatWrapping;atlas.anisotropy=4;
 return material(0xffffff,true,{map:atlas,emissiveMap:atlas,emissive:red?0x561e12:0x124150,roughness:.52})
}
function scalesAlong(root,n,red){
 let g=new T.BufferGeometry(),m=28,cols=m+1,a=new T.BufferAttribute(new Float32Array((n+1)*cols*3),3),uv=[],ix=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
  let k=j*cols+i;
  uv.push(i/m,1-2.85*j/n);
  if(i&&j)ix.push(k-cols-1,k-1,k,k-cols-1,k,k-cols)
 }
 a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const mat=dragonSilk(red),o=mesh(root,g,mat);
 o.frustumCulled=false;
 const right=V(),top=V(),tangent=V(),previous=V(),pt=V(),base=V();
 return (pts,radius,restoration,frames)=>{
  if(red){mat.emissive.setRGB(.073+.43*restoration,.015+.17*restoration,.011+.025*restoration)}
  for(let j=0;j<=n;j++){
   let p=pts[j],v=j/n;
   tangent.set(0,0,1).applyQuaternion(frames[j]);right.set(1,0,0).applyQuaternion(frames[j]);top.set(0,1,0).applyQuaternion(frames[j]);
   let r=radius*loongWidth(v);
   for(let i=0;i<=m;i++){
    let ang=TAU*i/m, rr=r*(1+.013*sin(ang*6+v*65));
    pt.copy(p).addScaledVector(right,rr*sin(ang)).addScaledVector(top,-rr*cos(ang));
    a.setXYZ(j*cols+i,pt.x,pt.y,pt.z)
   }
  }
  a.needsUpdate=true;g.computeVertexNormals()
 }
}

const dragon=skyBeast(false),wyrm=skyBeast(true);let rescueTime=0;
function birdModel(kind){
 let red=kind==='fire',bad=kind==='bat',root=group(scene),chest=group(root),wings=[],tails=[];
 let base=bad?dark:red?material(0xff7621,false):white,edge=bad?blood:red?sunfire:black,tip=bad?ruby:red?flame:ink;
 ball(chest,base,0,0,0,.515,.42,1.34);
 line(chest,red?flame:base,[[0,0,-.53],[0,.25,-1.07],[0,.64,-1.34],[0,.74,-1.96]],.178);
 ball(chest,base,0,.73,-1.86,.261,.259,.409);
 point(chest,[0,.68,-2.04],[0,.48,-2.83],bad?blood:gold,.174);
 for(let s of [-1,1]){
 ball(chest,edge,s*.204,.793,-2.021,.061,.051,.088);
 point(chest,[.19*s,.02,.53],[.22*s,-.035,1.87],tip,.09);
 if(red||bad)for(let j=0;j<3;j++)point(chest,[s*.12,.821,-1.82],[s*(.32+j*.08),1.34+j*.1,-.56+j*.21],j==1?tip:edge,.109);
 let wing=group(root,s*.22,0,-.42);wings.push(wing);
 let size=red?5.85:bad?2.86:2.1;
 for(let i=0;i<22;i++){
 let u=i/21,w=size*(.17+.83*u),len=(1.42-u*.65)*size*.52;
 let b=group(wing,s*(w*.87-size*.09),Math.sin(u*PI)*.43,-.26+u*.59);
 b.rotation.y=s*(.14+u*1.09);b.rotation.x=(u-.5)*.43;
 let feather=lathe(b,i%4===0?tip:base,[[-.41,.064,.05],[.15,.21,.097],[len*.68,.164,.048],[len,.004,.001]]);
 feather.rotation.x=PI/2;
 if(red||bad){point(b,[0,.084,-.2],[0,.06,len+.11],edge,.04);
 point(b,[-.062*s,.079,-.24],[-.08*s,.03,len*.78],tip,.08)}
 }
 line(wing,edge,[[0,0,-.24],[s*size*.269,.336,-.53],[s*size*.52,.432,-.31],[s*size*.86,.132,.18]],.084);fuse(wing)
 }
 if(red)for(let j=-4;j<=4;j++){
 let tail=group(root,0,0,.72);tails.push(tail);
 for(let k=0;k<3;k++)line(tail,k===0?sunfire:flame,[[0,.048*k,0],[j*.25,.19+.03*k,1.26],[j*.52,-.294+.05*k,3.73],[j*.7,.036*k,6-abs(j)*.48]],k?.027:.048);
 ball(tail,shine,j*.686,.045,5.92-abs(j)*.49,.049,.049,.19);fuse(tail)
 }
 fuse(chest);if(red)glow(root,0xff5c00,0,0,0,7,4);
 root.flap=(tick,depth=1)=>{wings.forEach((b,i)=>b.rotation.z=(i?1:-1)*(.12+sin(tick)*depth*.62));tails.forEach((b,i)=>{b.rotation.x=.14*sin(1.25*tick+i*.43);b.rotation.y=.095*cos(tick+i*.69)})}
 return root
}
let phoenix=birdModel('fire'),demon=birdModel('bat'),crane=birdModel('crane');
function flockOf(source,n){let arr=[source];for(let i=1;i<n;i++)arr.push(add(scene,source.clone()));return arr}
let birds=flockOf(crane,13),bats=flockOf(demon,7);
function flap(o,tick){o.children[1].rotation.z=-.62*sin(tick);o.children[2].rotation.z=.62*sin(tick)}
function pilgrim(){
 let p=group(scene),u=group(p,0,1.024,0);u.rotation.x=-.26;
 ball(u,ink,0,.688,0,.121,.154,.12);ball(u,hair,0,.816,.035,.058,.082,.081);
 band(u,gold,.796,.064,.087,.027,.022);
 lathe(u,white,[[-.79,.36,.321,.31],[-.37,.23,.18,.073],[.03,.147,.111],[.366,.227,.13],[.51,.11,.089]]);
 band(u,jet,.005,.163,.134,.111);
 lathe(u,jet,[[-.041,.169,.153],[.386,.231,.152],[.435,.191,.14]]);
 for(let s of [-1,1]){
 let a=group(u,s*.211,.367,0);a.rotation.z=.591*s;a.rotation.x=-.141;
 lathe(a,white,[[-.59,.125,.281,.13],[-.36,.083,.132,.054],[-.07,.102,.09],[.054,.064,.092]]);
 band(a,jet,-.623,.127,.289,.056,.13);
 line(u,cinnabar,[[.031,.49,.079],[.195*s,.42,.551],[.39*s,.41,.98],[.58*s,.55,1.36]],.029)
 }
 line(u,hair,[[0,.69,.086],[0,.46,.357],[-.147,.33,.693],[-.201,.35,.886]],.062);
 box(p,steel,0,0,0,.225,.082,2.7);line(p,cyan,[[0,0,-1],[0,0,.6],[0,0,4]],.021);return fuse(p)
}
let pilgrims=flockOf(pilgrim(),4);

const spells=['','万剑归宗','九天神雷','凤凰焚天','青龙出海','人剑合一','剑开天门'],colors=['#ffe299','#48fafa','#cebfff','#ffb347','#69ffd4','#e1faff','#ffe395'];
const sigil=tex(1024,(g,n)=>{
 g.translate(512,512);g.strokeStyle=g.fillStyle='#fff';g.shadowBlur=7;g.shadowColor='white';
 function arc(r,w,start=0,end=TAU){g.lineWidth=w;g.beginPath();g.arc(0,0,r,start,end);g.stroke()}
 for(let r of [124,132,255,311,392,405,479,487])arc(r,r==392?5:2);
 for(let i=0;i<96;i++){g.rotate(PI/48);g.fillRect(-1,453,2,i%4?9:23)}
 for(let i=0;i<12;i++){
 g.rotate(PI/6);g.lineWidth=2;g.beginPath();g.moveTo(0,-417);g.lineTo(20,-353);g.lineTo(0,-320);g.lineTo(-20,-353);g.closePath();g.stroke();
 g.fillRect(-2,-397,4,65);g.beginPath();g.moveTo(0,-298);g.quadraticCurveTo(100,-202,0,-112);g.quadraticCurveTo(-100,-202,0,-298);g.stroke();
 arc(435,7,.05,.47);arc(302,4,0,.29);
 for(let j=0;j<3;j++){g.fillRect(55,-366+j*10,21,4);g.fillRect(81,-366+j*10,20,4)}
 }
});
function disk(p,color,size){
 let o=mesh(p,new T.PlaneGeometry(size,size),material(color,false,{map:sigil,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));return o
}

const portals=group(scene),seal=disk(scene,0xffba82,39),nightCore=group(scene),heart=group(scene);
const darkHeart=material(0x32152c,true,{roughness:.32,metalness:.29,emissive:0x5b1019});
ball(nightCore,darkHeart,0,0,0,4.48,4.48,4.48);
for(let i=0;i<24;i++){
 let theta=i*TAU/24;
 let node=group(nightCore);node.rotation.y=theta;
 const y=sin(theta*3);
 for(let sign of [-1,1]){
  let pts=Array.from({length:19},(_,j)=>{
   let a=PI*j/36,w=4.54+.15*sin(a*4),alpha=.19*sin(a*3)*sign;
   return [w*sin(alpha)*cos(a),w*sin(a)*sign,w*cos(alpha)*cos(a)]
  });
  line(node,i%3?cinnabar:sunfire,pts,.036);
  let o=ball(node,i%2?ruby:darkHeart,0,sign*(1.2+.48*y),4.16,.41,1.79,.411);o.rotation.x=sign*-.38
 }
 let pin=ball(node,gold,0,0,4.56,.19,.29,.19)
}
fuse(nightCore);
for(let s of [-1,1]){
 const orbit=group(heart);orbit.rotation.y=.52*s;orbit.rotation.x=.44;
 ring(orbit,gold,5.33,.103);ring(orbit,sunfire,5.54,.046);
 for(let j=0;j<12;j++){
  let n=group(orbit);n.rotation.z=j*PI/6;
  ball(n,cinnabar,0,5.46,0,.38,.712,.215);
  ball(n,shine,0,5.47,.19,.17,.333,.101);
 }
}
fuse(heart);
const sigilLight=glow(scene,0xff5626,0,0,0,36,36,.45);
let missionEffects=[seal,nightCore,heart,sigilLight];
let portalHalo=disk(portals,0xffc858,101),arches=[];
for(let s of [-1,1]){
 let a=group(portals);arches.push(a);box(a,black,s*9,0,0,17.93,49,.92);
 for(let i=0;i<6;i++)box(a,i%2?gold:shine,s*(.45+i*3.44),0,.61,.29,49,.68);
 for(let j=0;j<5;j++)box(a,gold,s*9,-24+j*12,.64,17.89,.49,.32);
 for(let j=0;j<3;j++)ring(a,j%2?gold:shine,5.48+j*.52,.127,s*9,0,1.03);
 box(a,shine,s*9,0,1.15,5,5,.31).rotation.z=.785;fuse(a);
 box(portals,ruby,s*20,0,0,3.5,53,5);box(portals,gold,s*20,0,2.53,.61,53,.32);
 for(let y of [-24,-21,20,23,25])box(portals,gold,s*20,y,0,4.6,1.28,5.61);

}
fixture(portals,'云门',0,0,0,0,1,({gate})=>gate());
for(let i=0;i<4;i++)ring(portals,shine,37+i*2,.16);
let sunGate=glow(portals,0xffc650,0,0,-3,117,115,.65);
let obstacleG=group(scene);
// 断层岩。随机性独立于航线种子，裂纹随岩块运动。
function faultStone(id){
 const g=group(obstacleG),v=[],c=[];
 const r=(x,y=0)=>wind(103*id+x,337+y);
 function facet(P,Q,R,col=1){
  const dst=v, colors=c;
  for(let p of [P,Q,R]){dst.push(p.x,p.y,p.z);colors.push(col,col,col)}
 }
 function piece(center,wx,wy,wz,k,angle){
  let n=k?7:15,m=k?5:11,last=[],offset=7*k+id;
  let corners=Array.from({length:n},(_,j)=>.74+.36*r(j,offset));
  const lean=(r(offset,2)-.5)*.62;
  for(let i=0;i<=m;i++){
   const u=i/m,rad=pow(max(0,sin(u*PI)),.39)*(.94+.12*cos(u*13+id));
   let row=[];
   for(let j=0;j<n;j++){
    const f=(j+.17*r(offset+j,i))*TAU/n+angle;
    let d=rad*corners[j]*(.9+.19*r(i*4.5+j,k));
    let x=wx*(cos(f)*d+lean*(u-.5)),z=wz*sin(f)*d;
    let y=wy*(2*u-1+.12*(r(j,i)-.5)*rad)+x*.19-z*.12;
    row.push(center.clone().add(V(x,y,z)))
   }
   if(i)for(let j=0;j<n;j++){
    const q=(j+1)%n,d=.65+.51*r(j,offset)+.22*r(j,i);
    if(i>1)facet(last[j],row[j],last[q],d);
    if(i<m)facet(row[j],row[q],last[q],d*.95)
   }
   last=row;
  }
 }
 piece(V(),.97,1,.91,0,.31*id);
 for(let j=0;j<12;j++){
  let f=TAU*j/12+id,rad=.41+r(j,3)*.29,y=r(j,17)*1.12-.56;
  let p=V(rad*cos(f),y,rad*sin(f)),w=.21+r(j,19)*.18;
  piece(p,w*.95,w*(1.04+.78*r(j,12)),w*.91,j+1,f)
 }
 // 悬浮碎屑与母岩共用材质和一次绘制。
 for(let j=0;j<16;j++){
  let f=TAU*r(43,j),w=.025+.082*r(83,j),b=.99+.28*r(j,411);
  piece(V(cos(f)*b,r(5,j)*1.6-.8,b*sin(f)),w,w*1.3,w*.85,32+j,f)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 const mat=material(0x494455,true,{vertexColors:true,roughness:.81,metalness:.12,flatShading:true});
 mat.onBeforeCompile=s=>{
  s.uniforms.heatTime=uniforms.u;
  s.vertexShader='varying vec3 localStone;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalStone=position;');
  s.fragmentShader='varying vec3 localStone;uniform float heatTime;\n'+shade.slice(shade.indexOf('float hash'))+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 rockP=localStone;
    vec2 slant=vec2(rockP.x+rockP.z*.41,rockP.y+.28*rockP.z-.32*rockP.x);
    float streak=noise(slant*vec2(6.,29.))*.39+noise(slant*vec2(21.,77.))*.25+noise(slant*5.)*.36;
    float grain=noise(slant*155.);
    diffuseColor.rgb=mix(vec3(.023,.018,.04),diffuseColor.rgb*2.6,smoothstep(.23,.81,streak+grain*.09));
    vec3 pt=rockP*1.84;
    pt+=.48*vec3(noise(slant*2.),noise(slant*3.),noise(rockP.zy*2.1))+.076*streak+.047*grain;
    vec3 cid=floor(pt),uv3=fract(pt);
    float nearA=6.,nearB=6.;
    for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++)for(int l=-1;l<=1;l++){
     vec3 off=vec3(float(j),float(k),float(l));
     vec2 kk=(cid+off).xy+(cid.z+off.z)*vec2(17.,27.);
     vec3 rr=off+.19+.62*vec3(hash(kk),hash(kk+76.),hash(kk-112.))-uv3;
     float dist=dot(rr,rr);
     nearB=min(nearB,max(nearA,dist));nearA=min(nearA,dist);
    }
    float gap=nearB-nearA;
    float fire=smoothstep(.20,.72,noise(slant*2.35+vec2(8.,-.22*heatTime)));
    float thick=.008+.059*fire*fire;
    float line=1.-smoothstep(thick,thick*1.6+fwidth(gap)*.25,gap);
    diffuseColor.rgb*=.32+.68*smoothstep(.02,.15,gap);`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float heat=fire*(.85+.15*sin(heatTime*3.+slant.y*3.));
    totalEmissiveRadiance+=vec3(1.,.116,.021)*exp(-gap*12.)*heat+line*vec3(2.9,1.36,.26)*heat*heat;`)
 };
 mesh(g,geo,mat);
 let ember=glow(g,0xff6121,0,0,0,3.74,3.74,.25);
 let sparks=batch(g,new T.OctahedronGeometry(1),sunfire,17);
 g.userData.animate=now=>{
  const q=new T.Quaternion();
  for(let j=0;j<17;j++){
   let f=TAU*r(11,j)+.53*now,k=(r(57,j)+now*.21)%1,b=1.01+.31*r(j,210);
   let d=(.008+.013*r(31,j))*sin(k*PI);
   setAt(sparks,j,V(b*sin(f),k*2.53-1.3,b*cos(f)),q,d,d*2.4,d)
  }
  sparks.instanceMatrix.needsUpdate=true;ember.material.opacity=.21+.08*sin(id+2.72*now)
 };
 return g
}
let debris=Array.from({length:13},(_,i)=>{
 let grp=faultStone(i),size=i<3?5.1:rnd(2.1,6.4);grp.scale.setScalar(size);return grp});
let blades=batch(scene,new T.OctahedronGeometry(1),cyan,240),hilts=batch(scene,boxG,shine,240),streaks=batch(scene,boxG,material(0x96fdff,false,{transparent:true,opacity:.375,blending:T.AdditiveBlending,depthWrite:false}),240);
let fireDust=batch(scene,new T.OctahedronGeometry(1),sunfire,168);
let stormGroup=group(scene),shafts=[];
for(let i=0;i<28;i++){
 let g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(3*45),3);g.setAttribute('position',a);
 let b=add(stormGroup,new T.Line(g,new T.LineBasicMaterial({color:i%3?0xe4edff:0x9a83ff,transparent:true})));b.frustumCulled=false;shafts.push(a)
}
let stormRay=glow(stormGroup,0x9585ff,0,0,0,22,42),thunderRing=disk(stormGroup,0xd6bfff,55);
thunderRing.rotation.x=PI/2;
let petals=Array.from({length:292},()=>V(rnd(-33,33),rnd(-21,21),rnd(-50,0))),leaves=batch(scene,new T.OctahedronGeometry(.97),material(0xffab88,false),petals.length);
let burst=group(scene),ripples=[0,1,2].map(()=>ring(burst,material(0xffffff,false,{transparent:true,depthWrite:false}),1,.013));
const shards=batch(burst,new T.OctahedronGeometry(1),shine,135),star=glow(burst,0xffba69,0,0,0,56,43);
const forming=disk(scene,0xffffff,13),upper=disk(scene,0xffffff,26),roar=glow(scene,0xff8613,0,0,0,14,14);
const blade5=blade(mount,1),blade6=blade(scene,1),sunDisk=disk(scene,0xffdf65,72);
let wakeRings=Array.from({length:4},(_,i)=>ring(scene,material(0xa6fffb,false,{transparent:true,depthWrite:false,opacity:.4,blending:T.AdditiveBlending}),1,.006));
const frags=Array.from({length:135},(_,j)=>V(cos(j*2.4),sin(j*2.4),rnd(-.57,.57)).multiplyScalar(rnd(6,33)));
let streakMat=material(0x52efff,false,{opacity:.38,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
let speedCone=mesh(mount,new T.CylinderGeometry(.11,.8,8,12,1,true),streakMat,0,.49,2.82);speedCone.rotation.x=PI/2;
let streakWake=[0,1,2].map((j)=>blade(scene,.8));
const atLocal=(pos,x,y,z,a=yaw)=>V(pos.x+x*cos(a)-z*sin(a),pos.y+y,pos.z+x*sin(a)+z*cos(a));
function impact(p,k){
 burstAge=0;burst.position.copy(p);burst.rotation.y=-yaw;
 ripples.forEach(o=>o.material.color.set(colors[k]));star.material.color.set(colors[k]);shards.material.color.set(colors[k])
}

const lockChains=batch(scene,new T.TorusGeometry(.942,.213,6,18),material(0xde523b,true,{emissive:0x7e1709}),74);
// 逆鳞是有曲率的珐琅鳞甲，正反轮廓由金边闭合。中轴保留锁定靶心。
const dragonScale=group(scene);
{
 let claret=material(0x720e32,true,{metalness:.26,roughness:.31,emissive:0x340421}),edge=material(0xf1a352,true,{metalness:.31,roughness:.32,emissive:0x562408});
 for(let j=0;j<9;j++){
  const petal=group(dragonScale),a=j*TAU/9;
  petal.rotation.z=a;
  let rim=[],v=[],ix=[],n=23;
  for(let i=0;i<=n;i++){
   let u=i/n,w=2.17*pow(sin(PI*u),.62)*(1.13-.4*u);
   let y=1.15+u*(6.25+.91*cos(j*2.34)),z=.94*sin(PI*u)-.62*u;
   rim.push([w,y,z]);rim.unshift([-w,y,z]);
   for(let h=0;h<=10;h++){
    let x=h/5-1,k=i*11+h;v.push(w*x,y,z+.69*(1-x*x)*sin(PI*u));
    if(h&&i)ix.push(k-12,k-11,k,k,k-1,k-12)
   }
  }
  let g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();mesh(petal,g,claret);
  line(petal,edge,rim,.121);line(petal,shine,[[0,1.55,.36],[0,3.2,1.35],[0,4.32,1.5],[0,6.18,.29]],.047);
 }
 for(let j=0;j<4;j++)ring(dragonScale,j%2?edge:shine,2.14+j*.27,j%2?.114:.048,0,0,1.84);
 ball(dragonScale,darkHeart,0,0,1.52,2.36,2.36,1.42);
 ball(dragonScale,flame,0,0,2.67,1.27,1.27,.56);
 ball(dragonScale,shine,0,0,3.14,.65,.65,.29);
 fuse(dragonScale);glow(dragonScale,0xff7631,0,0,3.48,6.8,6.8,.66)
}
const curse=group(scene),curseAura=glow(curse,0xff461d,0,0,0,7,7,.96);
ball(curse,blood,0,0,0,.76,.76,.76);
for(let j=0;j<2;j++)ring(curse,flame,1.4+j*.7,.06);
let charge=0,shot=0,aim=V(),from=V();
// 从乌涧留下的金髓可在雷劫中寄入阵眼。轨迹和接触共用游戏时间。
let cracked=new Set(),relic=false,grounded=false,fissure=null,divert=-1,anchorUse=0;
const breaker=blade(scene,1),shardCloud=group(scene),runeOrbit=group(scene);
const splash=[],resin=material(0xff7a21,true,{emissive:0xfc5815});
for(let i=0;i<21;i++){
 let chip=mesh(shardCloud,new T.DodecahedronGeometry(1,0),i%5===0?resin:material(i%2?0x584843:0x342d41,true,{roughness:.8,flatShading:true}));
 splash.push(chip)
}
let lightHit=new T.PointLight(0xffa560,0,38,1.5);
scene.add(lightHit);
ring(runeOrbit,gold,.231,.022);
const talisman=ball(runeOrbit,sunfire,0,0,0,.101,.16,.093);
glow(runeOrbit,0xffbd48,0,0,0,.69,.69,.74);
const effigy=group(scene);
const markPin=new T.MeshBasicMaterial({color:0xffda96,transparent:true,opacity:.84,depthWrite:false});
for(let i=0;i<4;i++){
 let glyph=group(effigy);glyph.rotation.z=i*PI/2;
 line(glyph,markPin,[[-1.14,5.84,0],[0,5.11,0],[1.14,5.84,0]],.082)
}
const conduit=group(scene),pylons=[],wires=[];
const bronzeShell=material(0x91643c,true,{metalness:.36,roughness:.48});
const blackWood=material(0x232540,true,{roughness:.5});
const azureLamp=material(0x9adfff,false);
for(let j=0;j<6;j++){
 let node=group(conduit),obj=group(node),s=j%2?1:-1,m=Math.floor(j/2);
 let h=12.2+4.3*m;
 // tiered bases, fluted shaft and drums edged with a double gilded hoop
 for(let i=0;i<6;i++){
  let base=mesh(obj,new T.CylinderGeometry(3.2-.28*i,3.4-.28*i,1.07,8),i%2?bronzeShell:blackWood,0,-h+i*.91,0);
  base.rotation.y=PI/8
 }
 mesh(obj,new T.CylinderGeometry(1.37,1.81,h-4,12),blackWood,0,(-h+4)/2,0);
 for(let i=0;i<8;i++){
  let a=TAU*i/8;point(obj,[1.68*sin(a),-h+4.5,1.68*cos(a)],[1.32*sin(a),-.49,1.32*cos(a)],i%2?gold:bronzeShell,.08,.062)
 }
 for(let i=0;i<4;i++)mesh(obj,new T.CylinderGeometry(1.52+i*.32,1.63+i*.29,.46,12),i%2?gold:blackWood,0,-.43+i*.32,0);
 for(let i=0;i<2;i++){
  ring(obj,gold,4.31,.196,0,4.98,i-.5);ring(obj,bronzeShell,3.77,.132,0,4.98,i-.5)
 }
 for(let j=0;j<16;j++){
  let part=group(obj,0,4.98,0);part.rotation.z=j*TAU/16;
  box(part,bronzeShell,0,4,0,.33,.68,1.09);ball(part,azureLamp,0,4,.631,.133,.133,.133)
 }
 fuse(obj);
 let lamp=disk(node,0x9ddaff,7.32);lamp.position.y=4.98;
 let lens=ball(node,azureLamp,0,4.98,0,.715,.715,.715);glow(node,0x789fff,0,4.98,.76,7,7,.61);
 let wire=new T.BufferGeometry();wire.setAttribute('position',new T.BufferAttribute(new Float32Array(43*3),3));
 let arc=add(conduit,new T.Line(wire,new T.LineBasicMaterial({color:0xa6e6ff,transparent:true,opacity:.86})));
 arc.frustumCulled=false;
 pylons.push({node,obj,lamp,arc,lens,s,m,x:s*(21+7*m),y:-7+(m%2?7:0),z:8+25*m});
}
const stormInk=group(scene);
// 飞白风柱与三层墨痕。飞墨从周缘裹向铜鼓，中央让出架势和阵眼。
const inkTex=tex(512,(g,n)=>{
 for(let j=0;j<208;j++){
  let y=50+407*wind(j,3),w=2+22*wind(7,j),start=114*wind(j,11),end=512-213*wind(j,19);
  let l=g.createLinearGradient(0,0,512,0);l.addColorStop(0,'#829dff00');l.addColorStop(.34,j%8?'#2d335c73':'#a4cbffd4');l.addColorStop(.75,'#13142954');l.addColorStop(1,'#23253a00');
  g.fillStyle=l;g.beginPath();g.moveTo(start,y);g.quadraticCurveTo(263,y-w,end,y);g.quadraticCurveTo(287,y+w*.38,start,y);g.fill()
 }
});
const strokes=material(0xb2ddff,false,{map:inkTex,transparent:true,opacity:.54,depthWrite:false});
for(let j=0;j<16;j++){
 let p=new T.PlaneGeometry(1,1,52,6),attr=p.attributes.position;
 for(let i=0;i<attr.count;i++){
  let f=attr.getX(i),v=attr.getY(i),a0=f*(1.8+.54*sin(j))+j*2.399,w=53+24*wind(j,1)+v*6;
  attr.setXYZ(i,w*sin(a0),v*13+f*23+45*sin(j*1.08),w*cos(a0))
 }
 let obj=mesh(stormInk,p,strokes);obj.frustumCulled=false
}
let keyStone=()=> {
 if(!quest()||![2,3].includes(index)||relic||fissure&&fissure.age<1.2)return -1;
 let best=-1,score=1e4;
 for(let i=0;i<13;i++){
  if(cracked.has(i))continue;
  let d=stoneAt(i).sub(player),dist=d.length(),ahead=sin(yaw)*d.x-cos(yaw)*d.z;
  let off=abs(d.x*cos(yaw)+d.z*sin(yaw));
  if(dist<=137&&ahead>8&&off<min(39,dist*.89)&&abs(d.y)<36&&dist+off*2<score){score=dist+off*2;best=i}
 }
 return best
};
function cutOrGround(){
 if(!quest()||pending>0||help)return;
 let id=keyStone();
 if(id!==-1){
  let p=stoneAt(id),duration=clamp((p.distanceTo(player)-7)/160,.049,.391);
  fissure={id,age:0,credit:false,p,from:atLocal(player,1.1,.35,-.6),travel:duration};
  tone(466,1245,.201,.093);noiseSound(3243,.104,.161);
  return
 }
 if(index===6&&relic&&targetDist()<=174){
  relic=false;grounded=true;anchorUse++;divert=0;pending=2.18;queued=0;charge=shot=0;
  since=0;which=2;targeted=true;spot.copy(road[6]);sound(2);
  notice('金髓引雷　·　六鼓齐鸣，雷路已断',2.18);return
 }
 if(index===6&&relic)say('靠近六面雷鼓至 174 米',1.25)
}
function runeStep(dt){
 if(divert>=0){divert+=dt;if(divert>4.1)divert=-1}
 if(fissure){
  let o=fissure;o.age+=dt;
  if(!o.credit&&o.age>=o.travel){
   o.credit=true;cracked.add(o.id);grazed.add(o.id);relic=true;
   impact(o.p,3);shake=.112;noiseSound(499,.33,.52);bell(722);
   say('金髓已收　·　雷阵前可按 Q 引雷',2.52)
  }
  if(o.age>o.travel+1.22)fissure=null
 }
}
function runeScene(){
 let rock=keyStone();effigy.visible=rock!==-1;
 if(effigy.visible){effigy.position.copy(stoneAt(rock));effigy.quaternion.copy(cam.quaternion);effigy.scale.setScalar(debris[rock].scale.x/4.19*(1+.052*sin(5*t)))}
 breaker.visible=shardCloud.visible=false;lightHit.intensity=0;
 if(fissure){
  let {p,age,travel,from}=fissure,b=age-travel;
  if(b<0){breaker.visible=true;breaker.position.copy(from).lerp(p,age/travel);breaker.lookAt(p);breaker.scale.setScalar(2.32)}
  else{
   shardCloud.visible=true;shardCloud.position.copy(p);
   splash.forEach((m,i)=>{let f=i*2.399,w=(4.4+14*b)*(1.11-.27*sin(i));
    m.position.set(w*cos(f),w*sin(f)-b*b*11,cos(i*2)*w*.46);m.rotation.set(i+b*.77,i+b*4,i*.64);
    let r=(1.11-.61*sin(i))*max(.001,1-b);m.scale.set(r,r*1.36,r*.93)
   });
   lightHit.position.copy(p);lightHit.intensity=177*soft(1-2*b)
  }
 }
 runeOrbit.visible=relic&&quest();
 if(runeOrbit.visible){
  let p=atLocal(player,1.45+.22*cos(2*t),.67+.133*sin(3*t),.05);
  if(fissure)p.lerp(fissure.p,1-soft((fissure.age-fissure.travel)*1.3));
  runeOrbit.position.copy(p);runeOrbit.quaternion.copy(cam.quaternion);runeOrbit.rotateY(.63*sin(t*3))
 }
 conduit.visible=stormInk.visible=quest()&&index>=5&&index<=7&&player.distanceTo(road[6])<685;
 if(!conduit.visible)return;
 let center=road[6],dir=headingTo(center),u=divert>=0?soft((divert-.45)*.65):0;
 conduit.position.copy(center);conduit.rotation.y=-headingFromGate;
 stormInk.position.copy(center);stormInk.rotation.y=.233*t;stormInk.rotation.z=.051*t;
 strokes.opacity=(.154+.292*soft((player.distanceTo(road[6])-71)/91))*(1-.61*u);
 for(let {node,obj,lamp,lens,arc,s,m,x,y,z} of pylons){
  node.position.set(x+s*u*(12+3*m),y-u*(14+4*m),z);
  node.rotation.z=-s*u*.94;lamp.rotation.z=t*s*.61;lamp.material.color.set(grounded?0xffab47:0xa8d7ff);
  arc.material.color.set(grounded?0xffcd69:0xbdcfff);
  arc.visible=index<=6;arc.material.opacity=.76-.19*u;
  let A=arc.geometry.attributes.position;
  for(let i=0;i<=42;i++){
   let f=i/42,shock=sin(PI*f),j=i+Math.floor(t*14)+m*54;
   let X=node.position.x+sin(s*u*.94)*4.98,Y=node.position.y+cos(u*.94)*4.98;
   A.setXYZ(i,X*(1-f)+shock*(wind(j,3)-.5)*5,Y*(1-f)+shock*(6+wind(j,7)*5)+u*f*24,z*(1-f)+shock*(wind(j,13)-.5)*3)
  }
  A.needsUpdate=true;
 }
}
const headingFromGate=atan2(road[6].x-road[5].x,road[5].z-road[6].z);
function projectile(dt){
 let target=need();
 if(!quest()||![1,2,3,4].includes(target)||targetDist()>139||pending>0){
  charge=shot=0;return
 }
 if(!shot){
 charge+=dt;
 if(charge>=3.5){shot=.001;charge=0;aim.copy(player);from.copy(road[index]);tone(596,221,.84,.082);noiseSound(1777,.18,.7,'bandpass')}
 }else{
 shot+=dt;let f=shot/1.36;curse.position.lerpVectors(from,aim,clamp(f));
 if(curse.position.distanceTo(player)<2.55){injure('劫气');shot=0}
 else if(f>=1)shot=0
 }
}
function combatOrnaments(){
 curse.visible=!!(shot>0&&quest());curse.rotation.y=-yaw;curse.rotation.z=t*5;
 lockChains.visible=quest()&&index===9&&targetDist()<535;
 if(lockChains.visible){
 let center=road[9],ang=headingTo(center),q=new T.Quaternion();
 for(let j=0;j<74;j++){
 let f=(j%37)/36-.5,s=j<37?-1:1,p=atLocal(center,f*52,s*f*32+sin(f*6+t)*1.3,1,ang);
 q.setFromEuler(new T.Euler(j%2?.96:0,-ang,s*.63,'YZX'));setAt(lockChains,j,p,q,1.52,.86,.79)
 }lockChains.instanceMatrix.needsUpdate=true
 }
 dragonScale.visible=quest()&&index===11&&targetDist()<521;
 if(dragonScale.visible){dragonScale.position.copy(road[11]);dragonScale.rotation.set(0,-headingTo(road[11]),t*.47,'YXZ');nightCore.visible=heart.visible=false}
 for(let {v,a,d,j} of highClouds){
 v.position.set(player.x+sin(a)*d+.25*t,player.y-148+sin(j*1.78)*61,player.z+cos(a)*d);
 v.visible=player.y>135&&j%3!==1
 }
}
function battleView(){
 let q=quest(),D=targetDist(),k=need(),goal=road[index]||road[14],heading=headingTo(goal),inRange=q&&k&&D<560;
 let arrive=k===6&&q,done=phase==='end'||phase==='ascend';
 portals.visible=arrive||done||which===6&&since<3.16;
 if(portals.visible){
 portals.position.copy(arrive||done?road[14]:atLocal(player,0,8,-93));portals.rotation.y=-(arrive||done?finalYaw:yaw);
 let s=done?soft((t-finishTime)*.78):!arrive?soft(since-.96):0;
 arches.forEach((o,i)=>o.position.x=(i?1:-1)*18*s);
 portalHalo.rotation.z=t*.16;portalHalo.material.opacity=.655-.272*s;portalHalo.position.z=-4;sunGate.material.opacity=.36+s*.27
 }
 let dClose=clamp((220-D)/149);
 for(let m of missionEffects)m.visible=!!(inRange&&k>1&&k<6);
 if(seal.visible){
 let hue=k===2?0xb997ff:k===5?0xff4b90:0xff8f38;
 seal.position.copy(goal);seal.rotation.set(0,-heading,t*.53,'YXZ');seal.material.color.set(hue);seal.material.opacity=index===11?.325:.492;
 nightCore.position.copy(goal);heart.position.copy(goal);nightCore.rotation.y=t*.91;heart.rotation.y=-t;
 sigilLight.position.copy(goal);sigilLight.material.color.set(hue);sigilLight.material.opacity=index===11?.156:.366;
 if(k===5){seal.scale.setScalar(1.46);nightCore.visible=false;heart.visible=false}
 else{seal.scale.setScalar(1);nightCore.scale.setScalar(1);heart.scale.setScalar(1)}
 }
 bats.forEach((b,i)=>{
 b.visible=q&&(index===3||index===4);
 if(b.visible){
 let a=t*.69+i*2.4,r=(i?13+i*1.87:1.4);
 b.position.copy(atLocal(road[4],r*cos(a),r*.49*sin(a)+3,r*sin(a),heading));
 b.rotation.y=PI-heading+sin(a)*.7;b.scale.setScalar(i?1.61:3.12);flap(b,t*5+i)
 }});
 const freed=q&&index===12;
 wyrm.root.visible=q&&index>=7&&index<=12||done;
 if(wyrm.root.visible){
  // 追龙在左，净化后从右侧回望。头部向中线收，身体往远处展开。
  const age=done?t-finishTime:t-rescueTime,entry=index===7?1-soft(age*.46):0;
  const lead=done||freed?1:-1,f=t*.93;
  const swing=(freed||done?0:soft((sin(.48*t+1.72)+.47)*.79));
  const reach=soft((1+cos(t*.68+.53))*.5),x0=lead*(14.06+5.21*reach+1.6*sin(f)+6.2*swing),y0=-3.26+sin(f*1.38)*2.49+7.25*swing;
  const z0=-30.5-18*reach-26*swing,dir0=done?finalYaw-.49:camYaw;
  const points=[
    [x0,y0,z0],[x0+lead*(8.5+2*sin(f)),y0+1.7+sin(f*2),z0-8.9+3.8*swing],
    [lead*(26+cos(f)*6),2.2+6.4*sin(f),-65-19*swing],
    [lead*(12+6*sin(f)),5+4.9*cos(f*.81),-79-8*swing],
    [-lead*12,-1.7+8*sin(f*.78),-80],
    [-lead*(34+4*sin(f*1.4)),-4+8*sin(f),-68],
    [-lead*(36+6*cos(f)),-18+5*cos(f),-53],
    [-lead*(27+5*sin(f)),-21+3*sin(f*1.03),-45],
    [-lead*(18+4*cos(f)),-17+4*sin(f*1.53),-45],
    [-lead*(12+3*cos(f)),-14+6*sin(f*1.67),-48]
  ].map(([x,y,z])=>atLocal(player,x,y+entry*68,z-entry*94,dir0));
  const flying=new T.CatmullRomCurve3(points);
  let amount=(index===9||index===11)?soft((342-D)/211):(index===10||freed)?1-soft(age*.48):0;
  let center=freed?road[11]:index===10?road[9]:goal;
  const coilDir=headingTo(center);
  const watch=new T.CatmullRomCurve3([
    [23.4+2.1*sin(t),-1.94+1.91*cos(t*1.66),4.45],
    [32.7,1.3+sin(t),-7.5],[32,8,-18],[13,12.15+sin(t)*2,-29],[-9,10.1+cos(t*1.31)*2,-29],[-27,3.32,-25],[-34,-6,-24],[-29,-15,-31],[-18+4*sin(t),-22+sin(t*1.26)*2,-29]
  ].map(([x,y,z])=>atLocal(center,x,y,z,coilDir)));
  const exit=freed?soft((age-4.7)*.338):0;

  wyrm.wave(u=>{
   let shifted=index===11||freed;
   let a=u*TAU*(shifted?.823:.945)+t*.58;
   if(shifted)a=u*TAU*.802+1.34+.351*sin(t*1.04);
   let coiled=shifted?watch.getPoint(u):atLocal(center,(shifted?27:25)*sin(a),5+(shifted?19:15)*cos(a),-16-9*sin(u*8.3),coilDir);
   let p=flying.getPoint(u);
   if(done){
    let b=u*5.09-.46+.119*sin(t*.77);
    let circle=atLocal(player,-2+26.7*cos(b),-3.82+12*sin(b)+1.25*cos(1.21*t+u),-82-15*sin(2*b),finalYaw-.49);
    p.y+=45*(1-soft(age*.55));return p.lerp(circle,soft((age-2.91)*.5))
   }
   p.y+=exit*(73-u*22);p.z-=exit*75;
   return p.lerp(coiled,amount)
  },(done?2.24:2.52+amount*.32)*(1-.95*exit),done?1:freed?soft(age*.8):0)
 }
 obstacleG.visible=q&&index>=2&&index<=4;
 if(obstacleG.visible)debris.forEach((b,i)=>{b.visible=!cracked.has(i);b.userData.animate(t);b.position.copy(stoneAt(i));b.rotation.set(i+t*.34,t*.22,i)});
 birds.forEach((o,i)=>{
 let s=i%2?1:-1,w=i*.5+1;let z=(player.z*.74-70-40*sin(t*.24))%320;
 o.position.copy(atLocal(player,s*(w*3.7+8)+sin(t*.44)*21,6+sin(t*.62+i*.47)*2.5,-46-w*3+sin(t*.31)*29,camYaw));
 o.rotation.y=-camYaw-.53*cos(t*.44);o.rotation.z=.14*sin(t*.45);
 o.scale.setScalar(.6);o.visible=!(q&&index>3)&&!done;flap(o,t*2.9+i*.37)
 });
 pilgrims.forEach((o,i)=>{let u=(t*14+i*12)%195;o.visible=(!q||index<6||index>11)&&!done;o.position.copy(atLocal(player,26+i*4-u*.34,3+i*1.55,-24-u,camYaw));o.rotation.y=-camYaw+.4});
 let quat=new T.Quaternion();
 petals.forEach((p,i)=>{
 let x=((p.x-player.x+t*3)%66+99)%66-33,y=((p.y-player.y-t*1.5)%42+63)%42-21,z=((p.z-player.z)%50+100)%50-25;
 quat.setFromEuler(new T.Euler(i+t*2.82,t*1.5+i,i*.2+t));setAt(leaves,i,V(player.x+x,player.y+y,player.z+z),quat,.124,.044,.072)});
 leaves.instanceMatrix.needsUpdate=true;leaves.material.color.set(storm>.43?0xaacbff:0xffaf88);
}
function perform(){
 let a=since,k=which,active=a<3.16&&k>0,w=active?soft(a*2.39)*soft((3.16-a)*1.38):0;
 let pos=targeted?spot:atLocal(player,0,4,-59),dir=headingTo(pos),u=soft((a-.71)/1.24);
 forming.visible=active;forming.position.copy(player);forming.position.y-=.69;
 forming.rotation.set(-PI/2,0,t*.53);forming.material.color.set(colors[k]);forming.scale.setScalar(k===4?.58:.44+w*.78);forming.material.opacity=(k===4?.094:k===1?.116:k===5?.15:.187)*w*(1-.63*u);
 upper.visible=active&&k===1;upper.position.copy(atLocal(player,0,1.62,-6.25));upper.rotation.set(0,-yaw,-t*.32,'YXZ');upper.material.opacity=.265*w*(1-u);upper.material.color.set(colors[1]);
 blades.visible=streaks.visible=hilts.visible=active&&k===1;
 if(blades.visible){
 let q=new T.Quaternion(),temp=V();
 for(let i=0;i<240;i++){
 let orbit=i%3,ang=i*2.39996+(.86-.38*orbit)*a,r=4.76+orbit*2.19;
 let x=r*sin(ang),y=1.83+r*.71*cos(ang),z=-5.73-orbit*2;
 let s=soft((a-.77-(i%17)*.047)/.84);
 let p=atLocal(player,x,y,z).lerp(pos,s);p.y+=sin(s*PI)*(4.4+orbit);
 temp.copy(pos).sub(p).normalize().lerp(V(cos(ang),sin(ang),.06),.83*(1-soft((a-.33)*2.12))).normalize();
 q.setFromUnitVectors(axisZ,temp);let j=w*(1-soft((s-.94)*16));
 setAt(blades,i,p,q,.063*j,.067*j,.89*j);
 setAt(hilts,i,p.addScaledVector(temp,-.58),q,.194*j,.034*j,.027*j);
 setAt(streaks,i,p.addScaledVector(temp,-1.4),q,.016*j,.019*j,(1.31+s*3)*j)
 }for(let o of [blades,hilts,streaks])o.instanceMatrix.needsUpdate=true}
 stormGroup.visible=active&&k===2||quest()&&index===13;
 if(stormGroup.visible){
 let wall=!(active&&k===2);stormGroup.position.copy(wall?road[13]:pos);let dense=wall?.61:w;
 thunderRing.position.y=18;thunderRing.rotation.z=1.6*t;thunderRing.material.opacity=dense*.63;
 stormRay.material.opacity=dense*.58;
 shafts.forEach((buf,i)=>{let dx=0,dz=0,f=sin(i*7.7)*39;
 for(let j=0;j<45;j++){
 let h=j/44;dx=dx*.74+rnd(-1.33,1.33);dz=dz*.67+rnd(-1.12,1.12);
 let ex=(i<4?.22:1)*(f*pow(h,.61)+dx*min(1,h*7)),ez=dz+cos(i*4.8)*h*19;
 buf.setXYZ(j,ex*cos(dir)-ez*sin(dir),h*(i<4?76:29)+sin(i)*h*8,ex*sin(dir)+ez*cos(dir))}
 buf.needsUpdate=true;stormGroup.children[i].material.opacity=dense*(wall?.38:rnd(.6,1))})
 }
 phoenix.visible=roar.visible=fireDust.visible=active&&k===3;
 if(phoenix.visible){
 let s=soft((a-1.13)/1.11),p=atLocal(player,0,3.31,-9.2).lerp(pos,s);p.y+=3.38*sin(s*PI);
 phoenix.position.copy(p);phoenix.rotation.set(.31+.14*cos(a*6),-dir+.35*(1-s),.14*sin(a*4),'YXZ');phoenix.flap(a*5,1.04);
 phoenix.scale.setScalar(w*(1.24+1.34*s));roar.position.copy(p);roar.material.opacity=.43*w;
 let q=new T.Quaternion();for(let i=0;i<168;i++){
 let h=(i*.774+a*.93)%1,b=i*2.4,B=h*4;let P=atLocal(p,sin(b)*(2+5*h),-B*.36+2.5*cos(b),h*9,dir);
 setAt(fireDust,i,P,q,w*.042,w*.039,w*(1-h)*.66)}
 fireDust.instanceMatrix.needsUpdate=true}
 dragon.root.visible=active&&k===4;
 if(dragon.root.visible){
  let wet=soft((a-.04)/.66),launch=soft((a-1.22)/.98);
  let path=new T.CatmullRomCurve3([
   [-6.95,-.62-11*(1-wet),-14.23],
   [-10.31,-1.24-9*(1-wet),-16.53],[-12.16,-5.21,-19.74],[-8.5,-8.24,-21.6],
   [.65,-8.72,-25.36],[7.83,-8.57,-27.62],[11.8,-8.76,-32.02],[13.65,-11.26,-36.95]
  ].map(([x,y,z])=>atLocal(player,x,y,z,dir)));
  dragon.wave(v=>{
   let q=soft((a-1.32-v*.6)*1.18);
   let p=path.getPoint(v);p.y+=.71*sin(a*4-10*v);
   let hit=atLocal(pos,-sin(PI*v)*12,-v*14,5*v,dir);
   return p.lerp(hit,q)
  },.987*w*(1-.61*soft((a-1.78)*1.61))+.004)
 }
 blade5.visible=speedCone.visible=active&&k===5;
 blade5.position.set(0,.86,-5.45);blade5.scale.set(3.1*w,5.3*w,4.59*w);blade5.rotation.set(.14,.25*sin(a*3.28),a*4.1);speedCone.scale.setScalar(w*.59);
 body.visible=!(k===5&&a>.48&&a<2.01);
 blade6.visible=sunDisk.visible=active&&k===6;
 if(blade6.visible){
 blade6.position.copy(atLocal(pos,0,0,8,dir));blade6.position.y+=33-37*soft((a-.57)/1.21);
 blade6.rotation.set(-PI/2,0,t*2);blade6.scale.setScalar(14.1*w);
 sunDisk.position.copy(pos);sunDisk.position.y+=19;sunDisk.rotation.set(PI/2,0,t*.32);sunDisk.material.opacity=.53*w
 }
 burst.visible=burstAge<2.18;
 if(burst.visible){
 let b=burstAge;star.material.opacity=.517*clamp(1-b*1.63);ripples.forEach((o,j)=>{o.scale.setScalar(.01+max(0,b-j*.139)*35);o.material.opacity=clamp(1-b*.55)});
 let q=new T.Quaternion();frags.forEach((v,i)=>{q.setFromUnitVectors(axisZ,v.clone().normalize());let p=v.clone().multiplyScalar(b);p.y-=b*b*4;let r=clamp(1-b/2.1);setAt(shards,i,p,q,r*.14,r*.18,r*2.2)});shards.instanceMatrix.needsUpdate=true
 }
 wakeRings.forEach((o,i)=>{let v=(t*1.62+i*.25)%1;o.visible=boost>.15;o.position.copy(atLocal(player,0,.92,-11+v*16));o.scale.setScalar(1.63+v*4.72);o.rotation.y=-yaw;o.material.opacity=boost*sin(v*PI)*.51});
 streakWake.forEach((o,i)=>{o.visible=boost>.33;o.position.copy(atLocal(player,(i-1)*.36,.07,.8+i*.53));o.scale.set(.53,.53,1.4);o.rotation.y=-camYaw})
}

let ctx,breeze,recAudio,buf;
function audioStart(){
 if(!ctx){ctx=new AudioContext();recAudio=ctx.createMediaStreamDestination();
 buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);let d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=2*Math.random()-1;
 breeze=noiseSound(470,.012,0);breeze.s.loop=true}
 if(!muted)ctx.resume();else ctx.suspend()
}
function routeSound(g){g.connect(ctx.destination);g.connect(recAudio)}
function noiseSound(f,vol,dur,type='lowpass',delay=0){
 let s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),at=ctx.currentTime+delay;s.buffer=buf;b.type=type;b.frequency.value=f;g.gain.value=vol;s.connect(b).connect(g);routeSound(g);s.start(at);
 if(dur){g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.stop(at+dur)}return {s,b,g}
}
function tone(f,end,dur,vol=.1,delay=0,kind='sine'){
 let s=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+delay;
 s.type=kind;s.frequency.setValueAtTime(f,at);s.frequency.exponentialRampToValueAtTime(end,at+dur);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+.014);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.connect(g);routeSound(g);s.start(at);s.stop(at+dur)
}
function bell(f){[1,2.03,3.18,5.38].forEach((k,i)=>tone(f*k,f*k*.995,2.4-i*.36,.11/(i+1)))}

function sound(k){
 tone(169,352+k*58,.69,.046);noiseSound(2400,.15,.84,'bandpass');
 if(k===1)for(let j=0;j<9;j++){tone(1740,367,.38,.043,.73+j*.087,'triangle');noiseSound(5300,.082,.38,'bandpass',.71+j*.089)}
 if(k===2){noiseSound(7300,.26,.39,'lowpass',.41);noiseSound(261,.92,2.73,'lowpass',.48);tone(129,33,1.78,.25,.51);noiseSound(510,.61,1.56,'lowpass',1.18)}
 if(k===3){tone(533,1640,1,.071,.35);tone(1390,538,1.12,.065,.78);noiseSound(1650,.39,1.84,'bandpass',.49);noiseSound(714,.44,1.4,'bandpass',1.17)}
 if(k===4){for(let j=1;j<8;j++)tone(65*j,31*j,2.2,.084/j,.39+j*.033,'triangle');noiseSound(384,.69,2.44,'bandpass',.35);noiseSound(1396,.43,1.3,'bandpass',1.21)}
 if(k===5){tone(310,1160,.77,.092);noiseSound(3100,.24,1.3,'bandpass',.44);tone(121,29,1.8,.25,.63);noiseSound(490,.65,1.46,'lowpass',.66)}
 if(k===6){bell(384);tone(1430,55,1.72,.08,.46);noiseSound(2110,.29,1.76,'lowpass',1.41);tone(86,31,2.4,.19,1.72)}
}
let player=road[0].clone(),yaw=0,pitch=0,speed=0,bank=0,t=0,elapsed=0,phase='title',resume='quest',auto=true,muted=false,help=false,index=1,keys={},cd=[0,0,0,0,0,0,0],timer=0,tip='',tipTime=0,pending=0,hold=0,dist=0,camYaw=0,turnInput=0,tiltInput=0;
let boost=0,burstAge=8,since=9,which=0,spot=V(),targeted=false,storm=0,finishTime=0,finalYaw=0,hit=0,lives=3,grazed=new Set(),combo=0,cloud=0,shake=0,alerted=false,near=0,windCd=0;
const cooldown=[0,4,5,6,6,5,7],titles=['','出岫','鸣涧','逐风','鸦阵','积雷','劫眼','寻龙','逐鳞','焚锁','逆流','唤龙','天堑','破劫','登天'];
const story=['','山河将倾。师父留给你的六式，今日要用上了。','前面有落石，升高或绕过去！','山雾里有东西，听见翼声了吗？','黑鸦遮了归路。唤起剑阵，替同门开路。','天雷伤了守山龙。去云顶，找雷暴的源头。','借九天之雷，打碎劫眼。','看，赤龙还活着！追上它。','龙身上有蚀骨锁。跟紧，别让它没入云海。','锁遇火才化。借凤焰，焚断赤锁！','还有一片逆鳞，被劫气染黑了。','以青龙之息唤醒它，别伤了龙心。','它为你指了路。越过最后一道雷壁！','将身与剑合一，穿过雷壁！','天门之前，替人间斩开这场劫。'];
const tasks=['','飞越云宫','避开浮石','穿过峡谷','斩灭鸦群','穿入雷云','击碎劫眼','追上赤龙','追逐龙影','烧断龙锁','贴近逆鳞','净化赤龙','冲上云层','穿透雷壁','开启天门'];
const quest=()=>phase==='quest'||phase==='pause'&&resume==='quest',need=()=>max(0,anchors.indexOf(index)),targetDist=()=>player.distanceTo(road[index]),headingTo=p=>atan2(p.x-player.x,player.z-p.z),angle=a=>atan2(sin(a),cos(a)),ease=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
function notice(str,l=3.6){tip=str;tipTime=l}
function clearKeys(){keys={};queued=0;turnInput=tiltInput=0;drag=null}

// Optional aerial challenge. Every bell is fixed in the world once the
// segment begins. Its silver-blue clapper and twin gold streamers mark the centre.
const bellStages=[1,5,7,10,12],chimes=new Set();
let lastSafe=null,droppedBy='',queued=0,queuedFor=0,feedback='',feedbackFor=0,retries=0;
let ringAge=9,activeBell=-1,missedBell=false,nearBell=Infinity,heardBell=false;
const windBell=group(scene),bellCentre=group(windBell),strike=group(scene);
const chimeBronze=material(0xe39a45,true,{emissive:0x71371b,metalness:.18,roughness:.33});
lathe(bellCentre,chimeBronze,[[-1.64,2.09,2.09],[-1.43,2.12,2.12],[-1.1,1.71,1.71],[.02,1.46,1.46],[1,1.29,1.29],[1.52,.71,.71],[1.63,0,0]]);
for(let [y,r,c] of [[-1.62,2.09,shine],[-1.28,1.88,ink],[.7,1.36,shine],[1.08,1.27,white]]){
 ring(bellCentre,c,r,.085,0,y,0).rotation.x=PI/2
}
for(let i=0;i<8;i++){
 let b=group(bellCentre);b.rotation.y=i*PI/4;
 stone(b,ink,0,-.37,1.62,.41,.73,.14);
 stone(b,cyan,0,-.37,1.76,.19,.43,.052)
}
ring(bellCentre,shine,.59,.118,0,1.88,0);
ball(bellCentre,brightJade,0,-2,0,.608,.608,.608);
for(let s of [-1,1]){
 line(bellCentre,cinnabar,[[0,1.94,0],[s*.97,1.8,0],[s*2.34,-1,-.9],[s*2.86,-3,-2.6],[s*3.76,-4,-4.2]],.135);
 line(bellCentre,shine,[[.12*s,1.94,0],[s*1.13,1.84,0],[s*2.51,-1,-.9],[s*3,-3,-2.57],[s*3.89,-4,-4.2]],.054)
}
fuse(bellCentre);
let bellHalo=glow(windBell,0xffbc46,0,0,0,15,15,.64);
const bellArcs=[];
for(let j=0;j<3;j++){
 let m=material(j===0?0xffdc74:0xfff8c5,false,{transparent:true,depthWrite:false});
 let a=mesh(windBell,new T.TorusGeometry(j?5.91:5.34,j?.062:.112,6,96,j?2.02:TAU),m);
 bellArcs.push(a)
}
const bellBits=batch(strike,new T.OctahedronGeometry(1),material(0xffdc77,false),78);
const bellWake=ring(strike,material(0xffe499,false,{transparent:true,depthWrite:false}),1,.018);
function say(msg,seconds=1.45){feedback=msg;feedbackFor=seconds}
function savePoint(){
 lastSafe={chapter,relic,grounded,broken:[...cracked],index,combo,dist,elapsed,here:player.clone(),angle:yaw,items:[...chimes]};
}
function recover(){
 if(!lastSafe){start();return}
 const snap=lastSafe,total=retries+1;
 start();chapter=snap.chapter;relic=snap.relic;grounded=snap.grounded;cracked=new Set(snap.broken);grazed=new Set(cracked);rescueTime=t;lastSafe=snap;retries=total;index=snap.index;combo=snap.combo;dist=snap.dist;elapsed=snap.elapsed;
 player.copy(snap.here);yaw=camYaw=headingTo(road[index]);chimes.clear();
 for(const i of snap.items)chimes.add(i);
 notice('从「'+titles[index]+'」继续  ·  护体剑气已恢复',3)
}
function resetJourney(){
 queued=queuedFor=feedbackFor=0;ringAge=10;activeBell=-1;missedBell=heardBell=false;
 nearBell=Infinity;retries=0;lastSafe=null;droppedBy='';chimes.clear()
}
function flightBells(dt){
 ringAge+=dt;feedbackFor-=dt;
 if(!quest()||!bellStages.includes(index)||chimes.has(index)){nearBell=Infinity;return}
 let target=road[index],progress=targetDist();
 if(activeBell!==index){
  activeBell=index;missedBell=heardBell=false;
  let dir=player.clone().sub(target).setY(0).normalize();
  windBell.position.copy(target).addScaledVector(dir,index===1?83:121);
  windBell.position.y+=index===10?-10.5:index===7?9.1:10.5;
  windBell.rotation.y=-headingTo(target)
 }
 let centre=windBell.position;
 let dx=centre.x-player.x,dz=centre.z-player.z;
 nearBell=Math.hypot(dx,dz);
 if(progress<(index===1?57:94))missedBell=true;
 if(missedBell)return;
 if(nearBell<83&&!heardBell){
  heardBell=true;tone(987,981,.47,.049);tone(1481,1475,.44,.025,.13);
 }
 if(centre.distanceTo(player)<6.35){
  chimes.add(index);ringAge=0;
  strike.position.copy(centre);strike.rotation.y=-yaw;
  let healed=lives<3;lives=min(lives+1,3);
  bell(648+chimes.size*71);noiseSound(3460,.061,.64,'bandpass');
  say('风铃入剑　'+chimes.size+' / '+(chapter===7?3:chapter===2?4:5)+(healed?'　·　剑气恢复':'　·　御风得手'),1.92)
 }
}
function showBells(){
 windBell.visible=!!(quest()&&activeBell===index&&!missedBell&&!chimes.has(index)&&nearBell<286);
 if(windBell.visible){
  bellCentre.rotation.z=.138*sin(2.46*t);bellCentre.rotation.y=t*.59;
  let fade=soft((286-nearBell)/59);windBell.scale.setScalar(max(.001,fade));
  bellHalo.material.opacity=.66+.16*sin(t*4.12);
  bellArcs.forEach((o,i)=>{o.rotation.z=t*1.73+i*PI;o.material.opacity=.72+.27*sin(t*3+i)})
 }
 strike.visible=ringAge<1.42&&quest();
 if(strike.visible){
  let h=ringAge,w=1-soft(h/1.42);
  bellWake.scale.setScalar(4+15*h);bellWake.material.opacity=.82*w;
  let q=new T.Quaternion();
  for(let i=0;i<78;i++){
   let a=i*2.39996,k=(7+9*sin(i*.47)**2)*h+2.71;
   let d=V(sin(a),cos(a),-.57-.79*cos(i));
   q.setFromUnitVectors(axisZ,d.clone().normalize());
   let p=d.multiplyScalar(k);p.y-=h*h*4;
   setAt(bellBits,i,p,q,.069*w,.085*w,(.21+.94*sin(i)**2)*w)
  }
  bellBits.instanceMatrix.needsUpdate=true
 }
}
function updateQueue(dt){
 if(!queued)return;
 queuedFor-=dt;
 if(!quest()||need()!==queued||queuedFor<=0||targetDist()>163){queued=0;return}
 if(targetDist()<=108&&cd[queued]<=0&&since>=2.42&&pending<=0){let k=queued;queued=0;cast(k)}
}

let chapter=0;
function startChapter(idx){
 start();chapter=idx;index=idx;rescueTime=t;
 player.copy(road[idx-1]);yaw=camYaw=headingTo(road[idx]);savePoint();
 notice(idx===7?'第三式破锁，第四式唤醒赤龙。':'穿过乌涧。浮石靠近时，空格上升或左右绕行。',3.3)
}
function start(free=false){chapter=0;fissure=null;cracked.clear();divert=-1;grounded=relic=false;anchorUse=0;showcase=bellShift=0;resetJourney();
 audioStart();clearKeys();help=false;speed=yaw=pitch=bank=camYaw=elapsed=hold=dist=boost=finishTime=hit=storm=shake=timer=cloud=0;phase=free?'free':'quest';auto=!free;near=150;lagV=lagTurn=0;index=1;cd.fill(0);player.copy(road[0]);since=burstAge=9;pending=which=0;targeted=alerted=false;grazed.clear();lives=3;combo=0;charge=shot=0;perf.length=0;notice(free?'逍遥游  ·  W 御剑，数字 1 至 6 随时施法':story[1],5);bell(522);savePoint()
}
function cast(k){

 if(pending>0)return;
 if(quest()&&k===need()&&targetDist()>108){
   if(auto&&targetDist()<=148){queued=k;queuedFor=1.52;say('已蓄势，进入射程自动施放',1.39)}
   else say('距离尚远　·　靠近至 108 米再施法',1.52);
   return
 }
 if(cd[k]>0||since<2.42){
  let delay=max(cd[k],2.42-since);
  if(quest()&&k===need()&&delay<.43){queued=k;queuedFor=.58}
  else say(cd[k]>0?spells[k]+'　·　还需 '+Math.ceil(cd[k])+' 秒':'收招中　·　稍后再试',.749);
  return
 }
 queued=feedbackFor=0;
 let valid=quest()&&need()&&targetDist()<=108;
 targeted=!!valid;since=0;which=k;cd[k]=cooldown[k];sound(k);
 if(valid){
 spot.copy(road[index]);if(need()===k){pending=[0,1.91,1.43,2.18,2.24,1.53,1.98][k];notice('')}
 else {notice('未能破阵  ·  改用 '+need()+'  '+spells[need()],2.42)}
 }
}
function pass(){
 let k=need();
 if(k){
 if(k===2)relic=false;
 impact(road[index],k);bell(251+k*41);noiseSound(638,.48,1.49);shake=.24;hold=.79;combo++;lives=min(3,lives+1);
 if(k===6){phase='ascend';finishTime=t;timer=0;finalYaw=headingTo(road[14]);yaw=finalYaw;clearKeys();return}
 }else{bell(601);windCd=.56}
 index++;rescueTime=t;savePoint();notice(story[index],4.28);alerted=false
}
let drag=null;
let dirtyPause=true;
function pause(){dirtyPause=true;if(phase==='quest'||phase==='free'){resume=phase;phase='pause';clearKeys();ctx.suspend()}else if(phase==='pause'){phase=resume;help=false;if(!muted)ctx.resume()}}
function toggleMute(){muted=!muted;if(!ctx)return;if(muted)ctx.suspend();else if(phase!=='pause')ctx.resume()}
onkeydown=e=>{
 let a=e.code;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(a))e.preventDefault();
 if(e.repeat||phase==='ascend')return;
 if(a==='Home'&&phase!=='title'){e.preventDefault();location.reload();return}
 if(phase==='title'&&!help&&(a==='KeyJ'||a==='KeyL')){startChapter(a==='KeyL'?7:2);return}
 if(a==='KeyM'){toggleMute();return}
 if(a==='KeyH')dirtyPause=true;
 if(a==='KeyH'&&phase!=='end'&&phase!=='fail'){if(phase==='title')help=!help;else if(phase==='pause'&&help)pause();else{if(phase!=='pause')pause();help=true}return}
 if(a==='Escape'){if(phase==='title')help=false;else pause();return}
 if(a==='KeyQ'){if(phase==='quest')cutOrGround();return}
 if(a==='KeyR'){start();return}
 if(phase==='fail'&&(a==='Enter'||a==='Space')){recover();return}
 if(['title','fail','end'].includes(phase)){
 if(a==='Enter'||a==='Space')start();if(a==='KeyG')start(true);return}
 if(phase==='pause'){if(a==='Enter')pause();return}
 keys[a]=true;if(a==='KeyF'){queued=0;feedbackFor=0;
 if(phase==='free'){phase='quest';auto=true;notice('循迹开启，返回试炼航线')}
 else{auto=!auto;notice(auto?'循迹开启  ·  松手跟随云路':'手动御剑  ·  按 F 恢复循迹',2)}
 }
 if(/^(Digit|Numpad)[1-6]$/.test(a))cast(Number(a.at(-1)));
 if(a==='KeyG'&&pending<=0){queued=feedbackFor=0;phase='free';charge=shot=0;auto=false;pending=0;targeted=false;notice('逍遥游  ·  自由御剑')}
};
onkeyup=e=>keys[e.code]=false;onblur=()=>{if(phase==='quest'||phase==='free')pause()};
ui.onpointerdown=e=>{
 let x=e.clientX*unit,y=e.clientY*unit;
 if(['title','end','fail'].includes(phase)){if(help){help=false;return}
 
 let action=menuHit(x,y);
 if(action==='help'){help=true;return}
 if(action==='fresh')start();
 if(action==='free')start(true);
 if(action==='stone'||action==='dragon')startChapter(action==='stone'?2:7);
 if(action==='play'){if(phase==='fail')recover();else start()}
 return}
 if(phase==='pause'){pause();return}
 if(phase==='ascend')return;
 for(let i=1;i<=6;i++){
  if(abs(x-(W/2+(i-3.5)*96))<=41&&y>=H-145&&y<=H-33){cast(i);return}
 }
 drag=[e.clientX,e.clientY];ui.setPointerCapture(e.pointerId)
};
ui.onpointermove=e=>{if(drag){turnInput=clamp((e.clientX-drag[0])/118,-1,1);tiltInput=clamp((drag[1]-e.clientY)/100,-1,1)}};
ui.onpointerup=ui.onpointercancel=()=>{drag=null;tiltInput=turnInput=0};
function stoneAt(i){
 let u=(i%3+1)*.21,b=i%2?1:-1;
 let p=road[1+i%2].clone().lerp(road[2+i%2],u);
 return p.add(V(i<3?sin(t*.75+i)*2:b*(14+i*2.13),i<3?sin(t*1.03+i)*2:cos(i*7+t)*24,0))
}
function injure(reason="浮石"){
 if(hit>0)return;
 hit=1.7;shake=.32;speed*=.28;lives--;noiseSound(380,.59,.72);tone(186,47,.63,.18);notice('护体剑气受损  ·  及时升降避开',2.21);
 if(!lives){droppedBy=reason;phase='fail';clearKeys()}
}
function step(dt){
 t+=dt;timer+=dt;since+=dt;burstAge+=dt;tipTime-=dt;hold-=dt;hit-=dt;shake=max(0,shake-dt);windCd-=dt;
 if(phase==='title'||phase==='end'||phase==='fail')return;
 if(phase==='ascend'){
  speed=44*soft((timer-1)*.62);player.addScaledVector(V(sin(yaw),.68*soft(timer-2.96),-cos(yaw)),dt*speed);player.y=ease(player.y,road[14].y,clamp(3.22-timer)*3.5,dt);dist+=speed*dt;elapsed+=dt;
  if(timer>=4.82){phase='end';speed=0;bell(438)}return
 }
 runeStep(dt);updateQueue(dt);flightBells(dt);projectile(dt);if(phase==="fail")return;elapsed+=dt;for(let j=1;j<=6;j++)cd[j]=max(0,cd[j]-dt);
 if(pending>0){pending-=dt;if(pending<=0){pending=0;pass();return}}
 if(!targeted&&since>=1.94&&since<1.94+dt&&which){impact(atLocal(player,0,4,-62),which);noiseSound(456,.33,.76)}
 let goal=road[index],delta=goal.clone().sub(player),D=delta.length(),flat=Math.hypot(delta.x,delta.z),err=angle(atan2(delta.x,-delta.z)-yaw);
 let guided=auto&&quest(),key=a=>keys[a]?1:0;
 let steer=clamp(key('KeyD')-key('KeyA')+key('ArrowRight')-key('ArrowLeft')+turnInput,-1,1),climb=clamp(key('Space')-key('KeyC')+key('ArrowUp')-key('ArrowDown')+tiltInput,-1,1);
 let turn=steer?steer*1.53:guided?clamp(err*3.45,-1.54,1.54):0;
 let target=keys.ShiftLeft||keys.ShiftRight?91:keys.KeyW?56:guided?44:0;
 if(guided&&!steer)target*=clamp(1-abs(err)*.54,.18,1);
 if(quest()&&need()&&D<135&&guided&&!steer&&!climb)target=min(target,max(0,(D-(index===14?68:53))*1.23));
 if(keys.KeyS||pending||hold>0)target=0;
 if(which===5&&since>.51&&since<1.54&&(!targeted||pending>0&&need()===5))target=targeted?clamp((D-3)*3.32,0,116):121;
 if(pending){turn=clamp(err*5,-1.82,1.82);climb=0;if(which===5&&since>.48)turn=0}
 speed=ease(speed,target,keys.KeyS?7.31:4.74,dt);if(pending&&which===5&&since>1.05)speed=min(speed,49);
 let old=boost;boost=ease(boost,clamp((speed-52)/34),5.6,dt);if(old<.52&&boost>=.52){noiseSound(610,.66,1.43);tone(138,36,.71,.18);shake=.073}
 let climbAssist=0;
 if(quest()&&index>=2&&index<=3)for(let i=0;i<13;i++)if(!grazed.has(i)){
 let rock=stoneAt(i),d=rock.distanceTo(player);
 if(d<58&&guided&&!climb&&i<3)climbAssist=1;
 if(d<6.3){injure();impact(rock,3);grazed.add(i);if(phase==="fail")return}}
 if(!climb&&guided&&!(pending&&which===5&&since>.47))climb=climbAssist||clamp(delta.y/max(19,flat)*max(speed,12)/32+delta.y*.029,-1,1);
 if(guided&&activeBell===index&&nearBell<83&&!missedBell&&!chimes.has(index)&&climb*(index===10?-1:1)>.8)
  climb=clamp((windBell.position.y-player.y)*.162-pitch*.54,-1,1);
 pitch=ease(pitch,climb,5.75,dt);bank=ease(bank,turn*.64,5.77,dt);yaw+=turn*dt;
 let move=V(sin(yaw)*speed,pitch*32,-cos(yaw)*speed).multiplyScalar(dt);
 player.add(move);dist+=move.length();player.y=clamp(player.y,31,715);
 near=150;
 for(let r of rocks){
 let x=player.x-r.x,z=player.z-r.z;if(abs(x)>r.r*2+60||abs(z)>r.r*2+60)continue;
 let d=Math.hypot(x,z),cap=r.h+(r.temple?r.r*(r.temple>=4?.277+.165*r.temple:r.temple>1?.46:.337):r.flat?23:8),f=clamp(1-player.y/r.h);
 let R=r.r*(player.y>=r.h+3?.56:r.flat?.705+.89*sqrt(f):max(.19+1.48*sqrt(f),.277+1.24*sqrt(f))) + 5;
 if(player.y>cap+3)continue;
 near=min(near,d-R);
 if(d<R){
 if(player.y>cap-1)player.y=cap+3;
 else {player.x=r.x+x*R/(d||1);player.z=r.z+z*R/(d||1);
 if(guided&&!steer&&!keys.KeyS)player.y+=dt*48}}
 }
 // The bridge spans the open channel. Lift above the rail or descend
 // beneath the arch, keeping clearance for camera and sword at either end.
 const bx=abs(player.x-22),bz=abs(player.z+190);
 if(bx<95&&bz<22){
  const crown=138+12*cos(bx*PI/184),under=crown-9-33*pow(bx/92,3.62);
  if(bx>44&&bx<86&&bz<20&&player.y<182){
   let dx=player.x-(player.x>22?87:-43),dz=player.z+190,d=Math.hypot(dx,dz);
   if(d<20){player.x+=d===0?(player.x>22?-20:20):(20-d)*dx/d;player.z+=(20-d)*dz/(d||1)}
  }
  if(bz<14&&player.y>under&&player.y<crown+8)
    player.y=player.y<crown-4?under:crown+8;
 }
 if(quest()&&!need()&&D<24)pass()
}
let showcase=0,bellShift=0;
function render(dt){
 let v=clamp(speed/96),k=soft(since*2.7)*soft((2.98-since)*1.2),title=phase==='title',end=phase==='end',asc=phase==='ascend';
 mount.position.copy(player);mount.rotation.y=-yaw;
 pose(t,v,bank,pitch,k,which,since,dt);
 camYaw+=angle(yaw-camYaw)*(1-exp(-7.71*dt));
 let a=camYaw+(title?.193+sin(t*.23)*.135:end?-.49:0),l=6.04+v*.73+boost*.92+k*1.03;
 cam.position.copy(player).add(V(-sin(a)*l,2.32-pitch*.94+sin(t*63)*shake*.31,cos(a)*l));
 cam.rotation.set(-.195+pitch*.166-k*.031,-a+(title?.285:end?.268:0),bank*.093+.017*shake*cos(53*t),'YXZ');
 showcase=ease(showcase,keys.KeyV&&(quest()||phase==='free')?1:0,8,dt);
 if(showcase>.001){
  let q=a+.71*showcase;
  cam.position.copy(player).add(V(-sin(q)*mix(l,4.98,showcase),mix(2.32-pitch*.94,1.839,showcase),cos(q)*mix(l,4.98,showcase)));
  cam.rotation.set(mix(cam.rotation.x,-.179,showcase),-q,bank*.061,'YXZ')
 }
 bellShift=ease(bellShift,quest()&&activeBell===index&&!chimes.has(index)&&!missedBell?soft((126-nearBell)/71)*(1-showcase):0,5.85,dt);
 if(bellShift>.005){
  let offset=1.71*bellShift;
  cam.position.x+=cos(camYaw)*offset;cam.position.z+=sin(camYaw)*offset;
  cam.rotation.y+=bellShift*.078;
 }
 // 在尾随视角中降下前景发冠，不偏转飞行方向及判定坐标。
 const framing=quest()&&[6,9,11].includes(index)?soft((230-targetDist())/118):
  quest()&&[7,10,12].includes(index)?1-soft((t-rescueTime)*.95):0;
 cam.position.y+=framing*(1-showcase)*(index===11||index===12?1.18:.69);
 cam.fov=52.5-10.5*showcase+v*6+boost*10+k*3.8;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 let dark=quest()&&index>=5&&index<=6?.947:quest()&&index>=12?.79:0,flash=which===2?.55*k*pow(.5+.5*cos(11*since),6):0;
 storm=ease(storm,max(dark,which===2?k:0),3.41,dt);
 let dawn=which===3?k*.72:asc||end?1:which===6?k:0;
 uniforms.u.value=t;uniforms.storm.value=storm;uniforms.dawn.value=dawn;
 setAtmosphere(t,-player.z,index,storm,dawn,flash);
 sky.position.copy(cam.position);sea.position.set(player.x,-22,player.z);distant.position.set(player.x*.882,player.y*.898-15,player.z*.946);
 for(let fall of falls)fall.visible=fall.position.distanceToSquared(player)<970*970;

 for(let o of landmarks)o.visible=abs(o.userData.z-player.z)<1330;
 for(let o of groveList)o.visible=(o.userData.x-player.x)**2+(o.userData.z-player.z)**2<1040**2;
 for(let o of temples)o.visible=o.position.distanceToSquared(player)<1190**2;
 let minCloud=500;
 for(let o of vapors){
 let d=o.position.distanceTo(player);
 o.visible=d<985;
 if(o.visible){o.position.x=o.base+sin(t*.09+o.base)*8+boost*clamp(1-d/91)*(o.base>player.x?21:-21);
 let r=clamp(1-d/112);o.scale.y+=0;
 if(r)minCloud=min(minCloud,d)}
 }
 cloud=ease(cloud,clamp((85-minCloud)/72)*.29+clamp((110-player.y)/52)*.33,3,dt);
 mount.updateMatrixWorld(true);let side=V(cos(yaw),.13,sin(yaw));
 wakes[0](sword.localToWorld(V(0,0,1.17)),side,.4+v);escorts.forEach((b,i)=>wakes[i+1](b.localToWorld(V(0,0,1.31)),side,.64+v));
 battleView();combatOrnaments();showBells();perform();runeScene();washLight();drawThunder();lampsRise();partGate();paintWithLight();
 if(breeze){
 breeze.g.gain.value=title||end?.029:.056+v*.19+storm*.046;breeze.b.frequency.value=390+v*980+boost*921;
 if(near<14&&windCd<=0&&v>.29){windCd=1.7;noiseSound(1800,.22,.66,'bandpass')}
 if(storm>.69&&windCd<=0){noiseSound(230,.49,2.74);windCd=3.65}
 if(t%8<dt&&storm<.08&&!title&&!end){tone(2100,1520,.33,.017);tone(2300,1770,.26,.012,.19)}
 }
 drawHUD()
}
const g=ui.getContext('2d'),serif='"STKaiti","KaiTi","Songti SC","SimSun",serif',sans='"Microsoft YaHei",sans-serif',ivory='#fff8de',amber='#ffdf95';
let W,H,unit,ratio;
function resize(){dirtyPause=true;
 ratio=min(devicePixelRatio,1920/innerWidth,1200/innerHeight);let w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
 renderer.setSize(w,h,false);ui.width=w;ui.height=h;cam.aspect=w/h;cam.updateProjectionMatrix();unit=max(900/innerHeight,1160/innerWidth);W=innerWidth*unit;H=innerHeight*unit;g.setTransform(w/W,0,0,h/H,0,0)
}
onresize=resize;resize();
function txt(s,x,y,size=22,c=ivory,align='center',font=serif,bold=false){
 g.save();g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.shadowColor='#09142c';g.shadowBlur=6;g.shadowOffsetY=1;g.font=(bold?'bold ':'')+size+'px '+font;g.fillText(s,x,y);g.restore()
}
function shape(a,col,w=1,fill=false){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=g.fillStyle=col;g.lineWidth=w;if(fill)g.fill();else g.stroke()}
function diamond(x,y,r,c=amber,fill=false){shape([[x,y-r],[x+r,y],[x,y+r],[x-r,y],[x,y-r]],c,1.5,fill)}
function circle(x,y,r,c,w=1,fill=false,angle=TAU){g.beginPath();g.arc(x,y,r,-PI/2,angle-PI/2);g.strokeStyle=g.fillStyle=c;g.lineWidth=w;fill?g.fill():g.stroke()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function grad(x,y,X,Y,a,b){let f=g.createLinearGradient(x,y,X,Y);f.addColorStop(0,a);f.addColorStop(1,b);return f}
function skill(i,x,y,live){
 let c=colors[i];circle(x,y,34,'rgba(4,22,41,.87)',1,true);circle(x,y,32,c,1.3);circle(x,y,28,c+'66');
 g.save();g.translate(x,y);g.shadowColor=c;g.shadowBlur=6;
 if(i===1){for(let s of [-1,0,1]){g.save();g.rotate(s*.59);shape([[0,-23],[3,-14],[1,7],[-1,7],[-3,-14]],c,1,true);shape([[-6,4],[0,7],[6,4]],c,1.8);g.restore()}diamond(0,12,3,c,true)}
 if(i===2){shape([[7,-23],[-14,3],[0,0],[-7,23],[15,-5],[3,-3]],c,1,true);shape([[-6,-15],[-18,-1],[-12,-2]],c,1.5)}
 if(i===3){circle(0,-6,5,c,2);for(let s of [-1,1])for(let j=0;j<3;j++)shape([[0,14],[s*(17-j*3),2-j*4],[s*(22-j*3),-13+j*9],[s*12,6+j*3]],c,1,true)}

 if(i===4){circle(0,0,17,c,2,false,4.9);shape([[9,-7],[0,-13],[-11,-6],[-9,5],[-1,9],[7,5],[3,0],[0,3]],c,3);shape([[2,-10],[8,-17],[8,-11],[18,-4],[10,-3]],c,1,true)}
 if(i===5){g.rotate(.67);shape([[0,-26],[5,-7],[0,16],[-4,-7]],c,1,true);for(let j of [-1,1])shape([[j*10,-13],[j*6,11],[j*4,18]],c,1.7)}
 if(i===6){shape([[-14,16],[-14,-8],[14,-8],[14,16]],c,2);shape([[-20,-16],[-14,-12],[14,-12],[20,-16],[14,-6],[-14,-6]],c,1,true);diamond(0,5,6,c,true)}
 g.restore();if(cd[i]>0){circle(x,y,31,'#101832de',1,true);circle(x,y,31,c,2.5,false,TAU*(1-cd[i]/cooldown[i]));txt(Math.ceil(cd[i]),x,y,23)}
 if(live){circle(x,y,40+sin(t*5)*2,amber,2.5);diamond(x,y-53,5,amber,true)}
 circle(x+25,y+22,11,'#122033',1,true);circle(x+25,y+22,11,ivory);txt(i,x+25,y+22,14,ivory,'center',sans);
 txt(spells[i],x,y+52,17,live?amber:ivory,'center',serif,true)
}

function plaque(x,y,w,h,c){
 let b=9;shape([[x-b,y+h/2],[x,y],[x+w,y],[x+w+b,y+h/2],[x+w,y+h],[x,y+h]],c,1,true)
}
const chapterName=i=>i<4?'云岫初行':i<7?'九霄雷动':i<12?'龙吟万壑':'一剑登天';
function menuHit(x,y){
 const off=x-W*.089;
 if(phase==='title'&&abs(y-H*.767)<34){
  if(off>=304&&off<=431)return 'stone';
  if(off>=440&&off<=570)return 'dragon'
 }
 if(off>=-14&&off<=277&&abs(y-H*.767)<=41)return 'play';
 if(abs(y-H*.886)<=29){
  if(off>=-11&&off<=131)return 'free';
  if(off>=132&&off<306&&phase==='fail')return 'fresh';
  if(off>131&&off<302&&phase==='title')return 'help'
 }
 return ''
}
ui.addEventListener('pointermove',e=>{
 const x=e.clientX*unit,y=e.clientY*unit;
 const link=['title','fail','end'].includes(phase)?menuHit(x,y):phase==='pause'||(abs(x-W/2)<286&&y>=H-145&&y<=H-33);
 ui.style.cursor=link?'pointer':drag?'grabbing':'default'
});
function ribbonText(s,y,c=ivory,em=false){
 let mid=W*.5,h=em?50:43,w=min(W*.32,max(225,s.length*13+66));
 g.save();
 rect(mid-w,y-h/2,w,h,grad(mid-w,0,mid,0,'#02142700','#041426e8'));
 rect(mid,y-h/2,w,h,grad(mid,0,mid+w,0,'#041426e8','#02142700'));
 if(em){
  for(let s of [-1,1]){
   let d=s*(w*.85);
   diamond(mid+d,y,5,c,true);
   shape([[mid+d*.54,y+h/2],[mid+d,y+h/2]],'#dbbd787d',1)
  }
 }
 txt(s,mid,y,em?23:21,c,'center',serif,em);g.restore()
}
function raidHUD(n,d,close){
 let urgent=shot>0||charge>2.1;
 let bellAhead=windBell.visible&&nearBell<78;
 let msg=tipTime>0?tip:'',accent=ivory,strong=false;
 if(bellAhead){
   let dy=windBell.position.y-player.y;
   let action=abs(dy)<5?'保持高度':dy>0?'按住空格升高':'按住 C 俯冲';
   msg='可选　·　'+action+'，掠过风铃';accent=amber
 }
 if(queued){msg='已蓄势　·　'+spells[queued];accent=amber}
 if(close&&!pending){
  strong=true;
  let left=max(cd[n],2.42-since);
  msg=left>0?spells[n]+'　·　'+left.toFixed(1)+' 秒后可用':'按 '+n+'　'+spells[n]+'　·　'+tasks[index];
  accent=left>0?'#ffdbb5':amber;
  if(tipTime>0&&tip.startsWith('未能')){msg=tip;accent='#ffc1a0'}
 }
 if(keyStone()!==-1){msg='Q 斩石取金髓　／　空格越过';accent=amber;strong=true}
 if(index===6&&relic&&d<=174&&!pending){msg='Q 以金髓引雷　／　2 正面破阵';accent=amber;strong=true}
 if(index===6&&relic&&d>174)msg='接近雷鼓至 174 米，按 Q 引雷';
 if(urgent){msg=shot>0?'劫气逼近　·　空格升高闪避':'劫气凝聚　·　按 '+n+' 破阵或准备闪避';accent='#ffcbaf';strong=true}
 if(feedbackFor>0&&!urgent&&keyStone()===-1&&!(index===6&&relic&&d<=174)){msg=feedback;accent=amber;strong=true}
 if(msg)ribbonText(msg,H*.164,accent,strong);
 if((shot>0||charge>.07)&&quest()&&!pending){
   let fraction=shot>0?clamp(1-shot/1.36):charge/3.5;
   rect(W*.5-117,H*.164+28,234,4,'#081427ba');
   rect(W*.5-117,H*.164+28,234*fraction,4,shot>0?'#ff6b45':'#ffc76b')
 }
 if(!quest())return;
 let x=W-49,y=128;
 g.save();rect(x-189,y-21,200,36,grad(x-189,0,x+55,0,'#03152700','#04152b7d'));g.translate(x-141,y-2);g.strokeStyle=amber;g.lineWidth=1.7;
 g.beginPath();g.moveTo(-9,5);g.quadraticCurveTo(-6,2,-6,-4);g.bezierCurveTo(-5,-12,5,-12,6,-4);g.quadraticCurveTo(6,2,9,5);g.closePath();g.stroke();
 diamond(0,8,2,amber,true);g.restore();
 for(let j=0;j<(chapter===7?3:chapter===2?4:5);j++){
  let bx=x-106+j*24;
  diamond(bx,y-2,6.5,'#fff1bd',j<chimes.size);
  if(bellAhead&&j===chimes.size)circle(bx,y-2,9+sin(t*6),amber)
 }
}

function drawHUD(){
 g.clearRect(0,0,W,H);let mid=W/2;
 if(cloud>.02)rect(0,0,W,H,'rgba(219,240,255,'+clamp(cloud*(1-boost*.56),0,.52)+')');
 if(boost>.04)for(let i=0;i<74;i++){
 let r=i*2.3999,f=((i*.469+t*(1.7+(i%4)*.55))%1),len=.14*f,a=.25+.64*f;
 shape([[mid+cos(r)*a*W,H*(.48+sin(r)*a)],[mid+cos(r)*(a+len)*W,H*(.48+sin(r)*(a+len))]],'rgba(225,255,255,'+boost*(.19+.22*f)+')',i%3?1.3:2.5)}
 rect(0,0,W,170,grad(0,0,0,170,'#021126b8','#07173100'));rect(0,H-168,W,168,grad(0,H,0,H-168,'#041128d9','#06173100'));
 if(hit>1.1)rect(0,0,W,H,grad(0,0,0,H*.37,'#cd381998','#9c110000'));
 if(help||phase==='pause'){
 rect(0,0,W,H,'#031325ce');txt(help?'御 剑 心 法':'暂  歇',mid,H*.202,56);
 let rows=help?['W 前行　 S 刹停　 A / D 转向　 Shift 疾行','空格升高　 C 俯冲　 按住鼠标拖动控制方向和高度','F 开关循迹　 G 逍遥游　 R 从头试炼　 Home 回山门','乌涧按 Q 斩石取金髓　·　也可升高或转向绕开','雷鼓前 174 米内按 Q 引雷　·　或靠近后按 2 破阵','按 1 至 6 施法　·　升降掠过风铃可补一道护体剑气','按住 V 拉近镜头　 M 静音　 Esc 暂停　 H 操作说明']:['按 R 重启试炼　·　按 H 查看心法　·　Home 回山门'];
 rows.forEach((s,i)=>txt(s,mid,H*(.307+.064*i),24));txt('按 Esc 返回',mid,H*.81,23,amber);return
 }
 if(phase==='title'||phase==='end'||phase==='fail'){
 let X=W*.089,Y=H*.38,title=phase==='title',win=phase==='end';
 rect(0,0,W,H,grad(0,0,W*.65,0,'#001526fb','#02213500'));
 for(let j=0;j<3;j++){
 let low=H*(.73+.073*j);g.beginPath();g.moveTo(0,H);
 for(let x=0;x<W*.6;x+=4)g.lineTo(x,low+sin(x*.018+j*33)*36+sin(x*.049+31*j)*14+sin(x*.08)*6);
 g.lineTo(W*.6,H);g.fillStyle=grad(0,0,W*.6,0,'#01182ad9','#04193100');g.fill()}
 txt(title?'剑  仙  录    ／    第  伍  卷':win?(chapter?'分  段  试  炼    ／    终':'六  式  归  一    ／    终'):'剑  气  已  尽',X,Y-111,20,amber,'left');
 let name=title?'霁天剑行':win?'天门已开':'折剑云中';
 txt(name,X-6,Y,103,ivory,'left',serif,true);
 rect(X+427,Y-46,36,81,'#a83926');txt('归',X+445,Y-23,22);txt('龙',X+445,Y+10,22);
 shape([[X,Y+75],[X+446,Y+75]],'#f2d282ae');diamond(X+448,Y+75,5,amber,true);
 txt(title?'驭 风 逐 龙　 ·　 一 剑 渡 劫':win?(chimes.size===5?'五铃齐鸣，赤龙随你归山。':'天光破云，赤龙送你归山。'):droppedBy==='劫气'?'劫气袭来时，破阵或升高闪避。':'避开浮石，留住护体剑气。',X,Y+114,23,ivory,'left');
 if(win&&grounded)txt('金髓引雷　·　六鼓归寂',X,Y+239,19,amber,'left');
 if(!title)txt('航程  '+(dist/1000).toFixed(2)+' km    ·    '+Math.floor(elapsed)+' 秒    ·    破劫 '+combo+(chapter===7?' / 4':' / 6'),X,Y+166,21,amber,'left');
 if(!title)txt('风铃  '+chimes.size+(chapter===7?' / 3　 ·　 ':chapter===2?' / 4　 ·　 ':' / 5　 ·　 ')+(win?(retries?'本局续行 '+retries+' 次':'一气呵成'):'可从「'+titles[index]+'」继续'),X,Y+203,19,ivory,'left');
 let yy=H*.767;plaque(X,yy-31,257,62,grad(X,yy,X+264,yy,'#ffebbd','#daaf72'));
 g.fillStyle='#112b37';g.font='bold 25px '+serif;g.fillText(title?'试 炼　 Enter':win?'再 行　 Enter':'续 行　 Enter',X+46,yy+8);
 if(title)for(let j=0;j<2;j++){
  let px=X+307+j*136,py=H*.767;
  rect(px,py-28,124,56,'#05253ad9');g.strokeStyle='#c4a56e';g.lineWidth=1.2;g.strokeRect(px,py-28,124,56);
  txt(j?'L   追龙':'J   浮石',px+62,py,21,ivory,'center',serif,true);
 }
 txt(title?'G    逍遥游         H    操作心法':(win?'G    自由御剑':'G    自由御剑        R    从头再来'),X,H*.886,18,ivory,'left',sans);return
 }
 if(phase==='ascend'){plaque(mid-128,H*.24,256,62,'#2b22458c');txt('天　门　开',mid,H*.24+31,40,ivory);return}
 let q=quest(),n=need(),d=targetDist(),close=q&&n&&d<=108;
 txt('霁 天 剑 行',48,49,34,ivory,'left',serif,true);rect(227,31,27,36,'#a63828');txt('龙',240,50,18);
 txt(q?chapterName(index)+'  /  '+titles[index]:'逍 遥 游',50,88,19,amber,'left');
 for(let j=0;j<3;j++){let x=59+j*32;diamond(x,120,9,'#f9d990',j<lives);diamond(x,120,4,j<lives?'#365968':'#f8dc9d')}
 if(q){
 let err=angle(headingTo(road[index])-yaw);
 for(let i=-10;i<=10;i++){let x=mid+i*16;rect(x,30,1,i%5?5:12,'#fff9')}
 diamond(mid+clamp(err*112,-163,163),35,7,amber,true);
 txt((abs(err)>.72?(err>0?'向右转   ':'向左转   '):'')+tasks[index]+'   '+Math.round(d)+' m',mid,70,21,ivory,'center',sans);
 let v=road[index].clone().project(cam);
 if((!windBell.visible||nearBell>180)&&d>107&&v.z<1&&v.z>-1&&abs(v.x)<1&&abs(v.y)<1){
 let x=(1+v.x)*mid,y=(1-v.y)*H/2-17*H/d-15+3*sin(t*3);
 g.save();g.shadowColor='#392e2a';g.shadowBlur=5;diamond(x,y,13,ivory);diamond(x,y,7,amber,true);shape([[x-12,y+13],[x,y+21],[x+12,y+13]],amber,2);g.restore()
 }
 txt('渡 劫   '+combo+(chapter===7?' / 4':' / 6'),W-48,49,24,ivory,'right',serif,true)
 }
 txt((auto?'循迹开启':'自由操控')+'   F      心法   H'+(muted?'   静音':''),W-46,90,17,ivory,'right',sans);
 raidHUD(n,d,close);
 if(since<2.98){
 g.save();g.globalAlpha=clamp(2.25*(2.98-since));spells[which].split('').forEach((s,i)=>txt(s,91,H*.337+i*52,43,ivory,'center',serif,true));rect(126,H*.337-20,2,200,colors[which]);g.restore()}
 for(let i=1;i<=6;i++)skill(i,mid+(i-3.5)*96,H-102,(close||queued)&&n===i&&!pending);
 txt(boost>.49?'疾 行    /    km·h⁻¹':'剑 速    /    km·h⁻¹',49,H-97,18,amber,'left');
 txt(Math.round(speed*3.6).toString().padStart(3,'0'),47,H-52,45,'#fff','left',sans);
 txt('海 拔    /    m',W-49,H-97,18,amber,'right');txt((Math.round(player.y)+3180).toLocaleString('en-US'),W-48,H-52,44,'#fff','right',sans);
 txt('W 前行     S 刹停     A D 转向     空格 升     C 降     Shift 疾行     V 近景     M 声音     Esc 暂停',mid,H-14,14,'#fff9e6','center',sans)
}
const paintWithLight=skyLens(),washLight=responseLights(),drawThunder=thunderVeins(),lampsRise=prayerLights(),partGate=gateLight();
let last=performance.now(),acc=0,perf=[];
function animate(now){
 let dt=min(.12,max(0,(now-last)*.001));last=now;
 if(phase!=='pause'){
 acc+=dt;while(acc>=1/90){step(1/90);acc-=1/90}
 render(dt);
 if(phase==='quest'){perf.push(dt);if(perf.length>20000)perf.shift()}
 }else if(dirtyPause){paintWithLight();drawHUD();dirtyPause=false}
 requestAnimationFrame(animate)
}
info.style.display='none';render(0);requestAnimationFrame(animate);
