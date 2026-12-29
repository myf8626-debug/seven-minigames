"use strict";
const T=THREE,PI=Math.PI,TAU=2*PI,{sin,cos,abs,min,max,sqrt,atan2,exp,pow}=Math, V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c),clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,soft=t=>clamp(t)**2*(3-2*clamp(t));
let seed=380;
function rnd(a=0,b=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return mix(a,b,seed/4294967296)}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.05,7000),renderer=new T.WebGLRenderer({canvas:stage,antialias:true,powerPreference:'high-performance',alpha:false});
scene.fog=new T.FogExp2(0xb2d6e3,.0019);
const ambient=new T.HemisphereLight(0xe3f3ff,0x9caac7,1.49),sun=new T.DirectionalLight(0xffdaa0,2.55);
sun.position.set(4,4,-6);scene.add(ambient,sun,cam);
const material=(color,lit=true,opts={})=>new (lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({color,side:T.DoubleSide,...opts});
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p,...a)=>add(p,new T.Group(),...a),mesh=(p,g,m,...a)=>add(p,new T.Mesh(g,m),...a),boxG=new T.BoxGeometry(),ballG=new T.SphereGeometry(1,16,10);
function basic(p,g,m,x,y,z,w,h,d){let o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);return o}
const box=(p,m,...a)=>basic(p,boxG,m,...a),ball=(p,m,...a)=>basic(p,ballG,m,...a);
function tex(n,draw){const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const radial=tex(128,(g,n)=>{let f=g.createRadialGradient(64,64,0,64,64,64);[1,.67,.32,.14,.055,.02,0].forEach((v,i)=>f.addColorStop(i/6,'rgba(255,255,255,'+v+')'));g.fillStyle=f;g.fillRect(0,0,n,n)});
function glow(p,col,x,y,z,w,h=w,k=.85){let m=new T.SpriteMaterial({map:radial,color:col,transparent:true,opacity:k,blending:T.AdditiveBlending,depthWrite:false});let o=add(p,new T.Sprite(m),x,y,z);o.scale.set(w,h,1);return o}
const uniforms={...lightUniforms,u:{value:0},storm:{value:0},dawn:{value:0},moon:{value:0}},shade=`
uniform float u,storm,dawn,moon;
varying vec3 wp;
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*noise(p);p=mat2(1.61,1.22,-1.22,1.61)*p+21.4;a*=.51;}return s;}
`;
function layer(geo,fragment){let o=mesh(scene,geo,new T.ShaderMaterial({uniforms,side:T.DoubleSide,depthWrite:false,vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,fragmentShader:shade+'void main(){'+fragment+'}'}));o.renderOrder=-20;return o}

const sky=layer(new T.SphereGeometry(5200,44,28),horizonGLSL);
sky.material.fragmentShader=shade+'uniform sampler2D grain;'+weatherGLSL+'void main(){'+horizonGLSL+'}';
const sea=layer(new T.PlaneGeometry(10000,10000),`
 float opacity=0.;gl_FragColor=vec4(seaMist(wp-cameraPosition,1.e4,opacity),1.);`);
sea.material.fragmentShader=sea.material.fragmentShader.replace('void main(){','uniform sampler2D grain;'+valleyGLSL+'void main(){');
sea.rotation.x=-PI/2;sea.renderOrder=-19;
const fogTex=tex(256,(g,n)=>{
 for(let i=0;i<360;i++){
 let x=rnd(38,218),y=130+rnd(-1,1)*sqrt(1-((x-128)/91)**2)*62,r=rnd(9,39);
 let h=g.createRadialGradient(x-4,y-7,0,x,y,r);
 h.addColorStop(0,'rgba(255,255,251,.20)');h.addColorStop(.64,'rgba(237,246,255,.062)');h.addColorStop(1,'rgba(192,217,251,0)');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)
 }});
const mist=new T.SpriteMaterial({map:fogTex,transparent:true,opacity:.084,depthWrite:false,fog:false});
let vapors=[];
function vapor(x,y,z,w,h){let o=add(scene,new T.Sprite(mist),x,y,z);o.scale.set(w,h*1.72,1);o.base=x;o.drift=rnd(.42,1.06);vapors.push(o)}
// Bake static landscape as colored triangles in local chunks.
let pos=[],rgb=[];
function tri(a,b,c,color){pos.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b)}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col)}
function bake(parent,mat){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();pos=[];rgb=[];return mesh(parent,g,mat)}
const cliffMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true}),distant=group(scene);

// The twelve bends and six confrontations share one landscape.
const road=[[0,160,0],[40,185,-340],[183,122,-671],[87,92,-995],[-110,134,-1270],[-248,202,-1620],[-109,252,-1915],[100,166,-2230],[294,121,-2525],[330,171,-2780],[152,225,-3095],[-45,194,-3380],[-205,256,-3690],[-177,310,-3960],[-45,374,-4210]].map(a=>V(...a));
const anchors=[0,4,6,9,11,13,14],roads=road.slice(1).map((v,i)=>new T.Line3(road[i],v));
const pathDistance=(x,z)=>Math.min(...roads.map(l=>{let a=l.start,b=l.end,dx=b.x-a.x,dz=b.z-a.z,k=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz));return Math.hypot(x-a.x-dx*k,z-a.z-dz*k)}));
let rocks=[],falls=[],rays=[],landmarks=[];
function wind(a,b){let v=Math.sin(a*83.81+b*17.0)*43758.54;return v-Math.floor(v)}
function noise(x,z){let a=Math.floor(x),b=Math.floor(z),u=soft(x-a),v=soft(z-b);return mix(mix(wind(a,b),wind(a+1,b),u),mix(wind(a,b+1),wind(a+1,b+1),u),v)}
function ridge(x,z){let a=0,m=.55;for(let i=0;i<6;i++){a+=m*(1-abs(2*noise(x,z)-1));m*=.52;[x,z]=[x*1.63+z*1.23,z*1.63-x*1.23]}return a}
const alpine=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:true,vertexColors:true,side:T.DoubleSide,vertexShader:`
 varying vec3 wp;varying vec3 vColor;
 void main(){wp=(modelMatrix*vec4(position,1.)).xyz;vColor=color;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:shade+'uniform sampler2D grain;'+weatherGLSL+'void main(){'+summitGLSL+'}'});
for(let j=0;j<3;j++){
 let last=[],n=631;
 for(let b=0;b<=33;b++){
 let row=[],d=1240+j*741+b*26;
 for(let i=0;i<=n;i++){let a=i/n*TAU,x=cos(a)*d,z=sin(a)*d;
 let h=-119+pow(sin(PI*b/33),1.01)*((.37+ridge(x*.0018,z*.0018)*.94)*(.6+.4*noise(x*.003,z*.003))-.17)*(233+287*j)*(.63+.48*noise(x*.001,z*.001));
 row.push([x,h,z]);if(b&&i)quad(row[i-1],row[i],last[i],last[i-1],C(0xffffff))}
 last=row}
 bake(distant,alpine).renderOrder=-18-j
}
const karst=createKarst();uniforms.grain={value:karst.grain};
function pole(x,y,z,r1,r2,h,k,col){for(let i=0;i<k;i++){let a=i*TAU/k,b=(i+1)*TAU/k;quad([x+r1*cos(a),y,z+r1*sin(a)],[x+r1*cos(b),y,z+r1*sin(b)],[x+r2*cos(b),y+h,z+r2*sin(b)],[x+r2*cos(a),y+h,z+r2*sin(a)],C(col))}}

// Clustered pine boughs and autumn maples share a cutout crown texture.
// Each island submits all of its leaf clusters in one instanced draw.
const crownAtlas=tex(512,(c,n)=>{
 function dot(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,r*.788,0,0,TAU);c.fill()
 }
 for(let i=0;i<137;i++){
  let a=i*2.4,r=203*sqrt(wind(i,81)),x=256+cos(a)*r,y=275+sin(a)*r*.795;
  dot(x,y,24+wind(i,1)*24,'#444751')
 }
 for(let i=0;i<6500;i++){
  let a=wind(1,i)*TAU,r=223*sqrt(wind(2,i))*(.923+.063*cos(9*a)+.042*sin(a*13));
  let x=256+cos(a)*r,y=252+sin(a)*r*.821;
  let v=clamp(.2+wind(i,5)*.34+.23*cos(x*.049+sin(y*.032))+.8*(1-y/490));
  let c=Math.round(mix(63,255,v));
  dot(x,y,3+wind(19,i)*10,'rgb('+c+','+c+','+c+')')
 }
});
const leavesMat=new T.MeshBasicMaterial({map:crownAtlas,alphaTest:.24,side:T.DoubleSide});
const leavesGeo=new T.PlaneGeometry(1,1);
const groveList=[];let clusters=[];
function pine(x,y,z,h,bloom=false){
 let f=rnd(.2,1),d=h*rnd(-.14,.14);
 // Reserve the same random sequence as the original tree generator.
 for(let i=0;i<186;i++)rnd();
 let lean=bloom?.72:.97;
 pole(x,y-.53,z,h*.042,.015*h,h*.897,5,0x432d26);
 for(let i=0;i<9;i++){
  let a=i*2.4+f*5,b=i/9,r=(.222+(1-b)*.148)*h*(bloom?1.06:1);
  let X=x+sin(a)*r*.73+d*(1-b),Z=z+cos(a)*r*.68,Y=y+h*((bloom?.497:.337)+b*(bloom?.48:.69));
  let col=bloom?[0xfe8660,0xd64222,0xff9761,0xffbd6b,0xec6041][i%5]:[0x1f4544,0x24554b,0x245651,0x447452,0x548563][i%5];
  let w=.021*h;
  let l=[x-w,Y-.17*h,z],r0=[x+w,Y-.17*h,z];
  quad(l,r0,[X+w,Y,Z],[X-w,Y,Z],C(0x3a2b25));
  for(let q=0;q<3;q++){
   let qrot=a+q*PI/3;
   clusters.push([X,Y,Z,r*(1.48+.42*wind(i+f,q)),r*(bloom?1.28:.79)*(q===2?1.36:1),qrot,q===2?-1.52:-.24*lean, C(col).multiplyScalar(.76+.53*b+.12*q)])
  }
 }
}
function finishGrove(x,z){
 if(!clusters.length)return;
 const grove=add(scene,new T.InstancedMesh(leavesGeo,leavesMat,clusters.length));
 const base=new T.Object3D();
 clusters.forEach(([a,b,c,w,h,r,ang,col],i)=>{
  base.position.set(a,b,c);base.rotation.set(ang,r,.127*sin(i*.3),'YXZ');base.scale.set(w,h,1);base.updateMatrix();
  grove.setMatrixAt(i,base.matrix);grove.setColorAt(i,col)
 });
 grove.userData={x,z};groveList.push(grove);clusters=[]
}

// Local architecture kit. One material, one atlas, one geometry per reusable building.
// Layout units are metres. The tiered pagoda and hip-roof halls share timber joinery.
const courtAtlas=tex(1536,(g,n)=>{
 g.fillStyle='#fff';g.fillRect(0,0,n,n);
 function tile(i,fn){
  g.save();g.translate(i%3*512,Math.floor(i/3)*512);g.beginPath();g.rect(0,0,512,512);g.clip();fn();g.restore()
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(p,col,w){g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(p))}
 function gradient(...stops){let f=g.createLinearGradient(0,0,0,512);for(let i=0;i<stops.length;i++)f.addColorStop(i/(stops.length-1),stops[i]);return f}
 tile(1,()=>{ // glazed pan tiles
  rect(0,0,512,512,gradient('#0b1725','#285365','#347684','#235669','#0b384a'));
  for(let i=0;i<512;i+=32){
   for(let j=0;j<512;j+=26){
    rect(i,j,32,3,'#06151e9c');rect(i,j+3,32,1,'#cbece499');
    rect(i,j+4,32,20,'rgba(109,214,204,'+(.19*wind(i,j))+')');
   }
   let b=g.createLinearGradient(i,0,i+18,0);
   ['#031527c9','#15334b','#69a6ad','#34798c','#0c2d3f','#01192388'].forEach((v,k)=>b.addColorStop(k*.2,v));rect(i,0,19,512,b);
   for(let j=0;j<512;j+=48){rect(i,j,13,2,'#9db6a6');rect(i,j+2,15,3,'#153042')}
  }
  rect(0,0,512,512,gradient('#00081573','#0005120a','#03090e18'))
 });
 tile(2,()=>{
  rect(0,0,512,512,gradient('#51261e','#ffd375','#fcbd65','#ef8a3c','#461a1e'));
  for(let i=0;i<4;i++){
   let x=i*128;rect(x,0,16,512,'#501c16');rect(x+16,4,4,496,'#b56531');
   rect(x+21,344,106,158,'#692322');rect(x+26,364,93,118,'#e39843');rect(x+30,368,85,110,'#893329');
   for(let j=0;j<4;j++){rect(x+25+j*29,42,4,291,'#63201f');rect(x+21,60+82*j,106,6,'#742d1c')}
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    g.save();g.translate(x+41+k*29,101+j*82);path('M0 -31 L16 0 0 31 -16 0 Z','#65251b',4);g.restore()
   }
   g.save();g.translate(x+72,420);path('M0 -35 L28 0 0 35 -28 0 Z M0 -19 L15 0 0 19 -15 0 Z','#e8ad5a',4);g.restore()
  }
  for(let j of [21,333,497])rect(0,j,512,14,'#451f1b')
 });
 tile(3,()=>{
  rect(0,0,512,512,gradient('#0c2735','#1b5963','#062238'));for(let y of [27,73,437,483])rect(0,y,512,11,'#ffc460');
  for(let i=0;i<=512;i+=128){g.save();g.translate(i,256);path('M-64 0 L0 -125 64 0 0 125 Z M-39 0 0 -72 39 0 0 72Z M-64 -97 L-17 -171 M-64 97 L-17 171','#edaa4e',11);g.restore()}
 });
 tile(4,()=>{
  rect(0,0,512,512,'#898983');for(let j=0;j<5;j++)for(let i=-1;i<4;i++){
   let x=i*154+77*(j%2),y=104*j;
   rect(x,y,152,102,'hsl(37,12%,'+(53+wind(i,j)*14)+'%)');rect(x,y,152,5,'#e1d5bd');rect(x,y+96,152,8,'#615d57')
  }
 });
 tile(5,()=>{
  rect(0,0,512,512,'#051929');rect(10,13,492,486,'#f9bf61');rect(21,35,470,442,'#14434a');rect(28,51,456,411,'#101e2c');
  g.fillStyle='#ffe4a3';g.font='bold 132px STKaiti,KaiTi,serif';g.textAlign='center';g.scale(1,2.04);g.fillText('云霄殿',256,166)
 });
 tile(6,()=>{
  rect(0,0,512,512,gradient('#700c1a','#dc231b','#8e0f17'));for(let y of [8,30,468,498])rect(0,y,512,10,'#ffd179');
  path('M44 0V509 M468 0V509 M256 50L444 257 256 447 68 257Z M256 88L403 257 256 409 109 257Z','#ffcb77',11);
  g.fillStyle='#ffe7a0';g.font='bold 160px STKaiti,KaiTi,serif';g.textAlign='center';g.fillText('剑',256,310)
 });
});
courtAtlas.anisotropy=4;
const courtMat=new T.MeshLambertMaterial({map:courtAtlas,vertexColors:true,side:T.DoubleSide});
courtMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 tiles;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntiles=uv;');
 s.fragmentShader='varying vec2 tiles;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  float win=step(.6667,tiles.x)*step(.667,tiles.y);
  float lamp=step(.99,diffuseColor.r)*step(.068,diffuseColor.g)*(1.-step(.31,diffuseColor.g));
  outgoingLight+=diffuseColor.rgb*vec3(1.,.788,.473)*(.073+win*1.076+lamp*2.3);
  #include <opaque_fragment>`)
};
const complexCache=new Map(),temples=[];
function carpentry(build){
 let xyz=[],color=[],uv=[],indices=[],rot=0,ox=0,oz=0;
 const umber=0x4d1e1c,roof=0x102938,red=0xb03020,rose=0xd24a23,gilt=0xe7a64b,ivoryStone=0xe2ceac,obsidian=0x0d2534,cream=0xffdf8b,matte=0xffffff;
 function local(theta=0,x=0,z=0){rot=theta;ox=x;oz=z}
 function vertex([x,y,z],col,tex,u,v,b=1){
  let cc=C(col);xyz.push(ox+x*cos(rot)+z*sin(rot),y,oz+z*cos(rot)-x*sin(rot));
  color.push(cc.r*b,cc.g*b,cc.b*b);
  uv.push((tex%3+.015+u*.97)/3,1-(Math.floor(tex/3)+.015+v*.97)/3)
 }
 function face(a,b,c,d,col,tex=0,u=0,v=0,U=1,V=1,shade=1,light=1){
  let i=xyz.length/3;vertex(a,col,tex,u,v,shade);vertex(b,col,tex,U,v,shade);vertex(c,col,tex,U,V,light);vertex(d,col,tex,u,V,light);
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 function block(x,y,z,W,H,D,col,tex=0){
  let w=W*.5,h=H*.5,d=D*.5,a=[x-w,y+h,z+d],b=[x+w,y+h,z+d],c=[x+w,y+h,z-d],f=[x-w,y+h,z-d],l=[x-w,y-h,z+d],m=[x+w,y-h,z+d],n=[x+w,y-h,z-d],o=[x-w,y-h,z-d];
  face(a,b,m,l,col,tex);face(b,c,n,m,col,tex);face(c,f,o,n,col,tex);face(f,a,l,o,col,tex);
  face(f,c,b,a,col,tex===4?4:0);face(l,m,n,o,col)
 }
 function log(x,y,z,r,h,R,col,k=8){
  for(let i=0;i<k;i++){
   let a=i*TAU/k,b=(i+1)*TAU/k;
   face([x+R*cos(a),y+h,z+R*sin(a)],[x+R*cos(b),y+h,z+R*sin(b)],[x+r*cos(b),y,z+r*sin(b)],[x+r*cos(a),y,z+r*sin(a)],col,0,0,0,1,1,.77,1.13)
  }
 }
 function beam(p,q,r,col,e=r){
  let a=V(...p),b=V(...q),dir=b.clone().sub(a).normalize(),right=dir.clone().cross(abs(dir.y)>.94?V(0,0,1):V(0,1,0)).normalize(),down=dir.clone().cross(right);
  function pt(v,k,s){let a=k*PI/2+.785;return v.clone().addScaledVector(right,s*cos(a)).addScaledVector(down,s*sin(a)).toArray()}
  for(let i=0;i<4;i++)face(pt(a,i,r),pt(a,i+1,r),pt(b,i+1,e),pt(b,i,e),col)
 }
 function lamp(x,y,z,k=1){
  let n=6;
  log(x,y-.84*k,z,.043*k,.84*k,.043*k,gilt,4);log(x,y-1.11*k,z,.47*k,.39*k,.25*k,gilt,n);
  log(x,y-1.83*k,z,.385*k,.74*k,.465*k,0xff6a23,n);log(x,y-1.93*k,z,.262*k,.137*k,.422*k,cream,n);
  log(x,y-2.83*k,z,.079*k,.91*k,.098*k,rose,4)
 }
 function rai(w,z,y,N,stairs=false){
  for(let j=0;j<=N;j++){
   let x=w*(2*j/N-1);
   if(stairs&&abs(x)<2.51)continue;
   block(x,y+.75,z,.235,1.5,.22,red);block(x,y+1.54,z,.297,.225,.307,gilt);
   if(j<N&&(!stairs||abs(x+w/N)>2.65)){
    block(x+w/N,y+.461,z,2*w/N,.228,.145,umber);
    block(x+w/N,y+1.164,z,2*w/N,.157,.209,rose)
   }
  }
 }
 // Four interpolated hip surfaces. Every row has a different curvature.
 function eaves(w,d,y,H,rr,small=false){
  let rise=(small?1.51:2.31),steps=small?8:16,rows=small?5:8;
  function surface(s,a,v){
   const t=v**1.78,k=1-v,tip=pow(abs(a),4.3)*k**2.07;
   let X=(s%2?a*mix(d,0,v):a*mix(w,rr,v)),Z=s%2?mix(w,rr,v):mix(d,0,v);
   let Y=y+H*(.16*v+.84*t)+rise*tip;
   return [X,Y,Z]
  }
  for(let s=0;s<4;s++){
   local(s*PI/2);
   for(let i=0;i<steps;i++){
    let A=2*i/steps-1,B=A+2/steps;
    for(let j=0;j<rows;j++){
     let r=j/rows,R=(j+1)/rows;
     face(surface(s,A,R),surface(s,B,R),surface(s,B,r),surface(s,A,r),matte,1,(i%(steps/2))/(steps/2),1-R,(i%(steps/2)+1)/(steps/2),1-r,.77+r*.4,1.1);
    }
    let a=surface(s,A,0),b=surface(s,B,0),p=a.slice(),q=b.slice();p[1]-=.48;q[1]-=.48;
    face(a,b,q,p,umber);beam(a,b,.156,gilt);beam(p,q,.102,cream);
    face(p,q,[q[0]*.566,y-.58,q[2]*.566],[p[0]*.566,y-.58,p[2]*.566],0x482126)
   }
   for(let j=0;j<rows;j++){
    let a=surface(s,1,j/rows),b=surface(s,1,(j+1)/rows);
    a[1]+=.11;b[1]+=.11;beam(a,b,.236,gilt);
   }
   let [x,b,z]=surface(s,1,0);beam([x-.91,b-.48,z-.84],[x+.33,b+.39,z+.33],.269,gilt,.142);
   beam([x+.33,b+.39,z+.33],[x+.632,b+1.41,z+.675],.162,cream,.041);
   lamp(x*.953,b-.71,z*.953,small?.67:.85)
  }
  local();block(0,y+H+.053,0,rr*2+.31,.49,.616,roof);block(0,y+H+.317,0,rr*2+.63,.18,.743,gilt);
  for(let s of [-1,1]){
   beam([s*(rr-.62),y+H+.114,0],[s*(rr+.5),y+H+1.15,0],.541,gilt,.31);
   beam([s*(rr+.5),y+H+1.15,0],[s*(rr+.29),y+H+2.43,0],.338,cream,.026)
  }
 }
 function storey(w,d,y,h,level,top,big){
  local();
  block(0,y+.149,0,w*2+3.46,.42,d*2+3.46,umber);block(0,y+.403,0,w*2+3.59,.112,d*2+3.59,gilt);
  block(0,y+h-.84,0,w*2+1.15,1.25,d*2+1.15,obsidian);
  for(let s=0;s<4;s++){
   local(s*PI/2);let W=s%2?d:w,Z=s%2?w:d,N=W>10?5:3;
   for(let j=0;j<=N;j++){
    let x=(2*j/N-1)*W,bw=2*W/N;
    if(j<N){
     let b=x+bw-.013;
     face([x,y+h-1.37,Z-.47],[b,y+h-1.37,Z-.47],[b,y+.43,Z-.47],[x,y+.43,Z-.47],(j+level+s)%3===0?0x987b80:matte,2,0,0,1,1,.19,1.06);
     if(!level&&big&&s%2===0&&j===(N-1)/2){
      block(0,y+2.89,Z-.301,bw*.878,4.81,.271,0x702327);
      block(0,y+2.9,Z-.14,.084,4.87,.139,0xf4ae57);
      for(let l of [-1,1])for(let row=0;row<5;row++)for(let k=0;k<3;k++)
        block(l*(.44+.609*k),y+1.31+.77*row,Z-.143,.13,.126,.116,gilt)
     }
     block(x+bw*.5,y+h-1.05,Z+.021,bw,.74,1.18,matte,3);
     if(big&&j!==0&&j!==N-1&&j!==(N-1)/2&&s%2===0)lamp(x+bw*.5,y+h-1.57,Z+1.07,.91)
    }
    log(x,y+.36,Z,.31,h-1.168,.269,red);
    block(x,y+.661,Z,.81,.61,.77,ivoryStone);
    block(x,y+1.05,Z,.66,.205,.673,gilt);
    for(let b=0;b<3;b++)block(x,y+h-1.75+.448*b,Z+.15+b*.31,.8+.52*b,.289,1.28+.495*b,b===1?0x236370:0x913524);
    block(x,y+h-1.67,Z+.869,.438,.362,.837,gilt)
   }
   if(level||big)rai(W+1.5,Z+1.5,y+.409,N*2,!level&&s%2===0);
   if(!level&&s%2===0&&big)block(0,y+h-1.74,Z+1.42,4.14,1.66,.21,matte,5);
  }
  local();eaves(w+3.59,d+3.59,y+h,top?4.93:3.7,top?max(2.78,w-d+3.89):max(1.1,w-d+1.12),!big)
 }

 function hall(levels,pavilion=false){
  let tall=levels>2,w=tall?8.65:pavilion?6.3:13.6,d=tall?8.65:pavilion?5.2:8.03,y=2.4;
  block(0,.81,0,w*2+4.19,2.32,d*2+4.19,0x9e9691,4);
  block(0,2.08,0,w*2+4.79,.57,d*2+4.79,ivoryStone);
  for(let j=0;j<9;j++)block(0,.148+j*.255,d+5.7-j*.458,5.71,.31,.561,j%2?0xd9cbb8:0xcab89e);
  for(let s of [-1,1]){
   beam([s*3,.28,d+5.94],[s*3,2.53,d+2.01],.51,ivoryStone);
   for(let j=0;j<2;j++){let z=d+4.66-j*3;block(s*3.28,1.64+j*1.56,z,.58,2,.58,0x86786d);lamp(s*3.28,4.457+j*1.56,z,.71)}
  }
  for(let i=0;i<levels;i++){
   let h=i===0?(pavilion?6.27:8.3):tall?5.915:6.53;
   storey(w,d,y,h,i,i+1===levels,!pavilion&&i===0);
   y+=h+(i+1===levels?4.93:2.347);w*=tall?.943:.793;d*=tall?.943:.89
  }
  if(tall){
   log(0,y,0,1.27,1.27,.67,gilt);
   for(let i=0;i<6;i++)log(0,y+1.25+.831*i,0,1.03-.12*i,.866,.28,cream);
   log(0,y+5.48,0,.246,3.39,0,gilt)
  }
 }
 function gate(){
  block(0,25.24,0,45.37,1.8,6.91,0x922c1a);
  for(let j=0;j<13;j++){
   let x=j*3.54-21.24;block(x,26.45,0,1.09,1.41,10,0x144e58);
   block(x,26.95,0,2.29,.38,11,gilt);if(j%3===0)lamp(x,26,4.7,1.45)
  }
  eaves(27.29,8.84,27.7,5.64,17.53);
  block(0,24.78,4.81,7.4,2.83,.39,matte,5)
 }
 function bridge(){
  let z=5.78,rise=x=>-12+12*cos(x*PI/184),M=48;
  for(let i=0;i<M;i++){
   let x=i*184/M-92,X=x+184/M,y=rise(x),Y=rise(X);
   face([x,y,-z],[X,Y,-z],[X,Y,z],[x,y,z],matte,4);
   for(let s of [-1,1]){
    let a=z*s,b=y-2-33*pow(abs(x/92),3.62),B=Y-2-33*pow(abs(X/92),3.62);
    face([x,y,a],[X,Y,a],[X,B,a],[x,b,a],0xafa89e,4);
    beam([x,b,a],[X,B,a],.698,ivoryStone);beam([x,y-.66,a],[X,Y-.66,a],.36,umber);
    block(x,y+.831,a,.42,1.74,.42,red);block(x,y+1.82,a,.61,.39,.6,gilt);
    for(let L of [.61,1.43])beam([x,y+L,a],[X,Y+L,a],.226,rose);
    if(i%4===0&&abs(x)<52){block(x,y+2,a,.44,4.5,.45,red);lamp(x,y+6.18,a,.835)}
    if(i%6===0)face([x-.9,y-.91,a*1.018],[x+.9,y-.91,a*1.018],[x+.9,y-7.5,a*1.018],[x-.9,y-7.5,a*1.018],matte,6)
   }
   face([x,y-2-33*pow(abs(x/92),3.62),z],[X,Y-2-33*pow(abs(X/92),3.62),z],[X,Y-2-33*pow(abs(X/92),3.62),-z],[x,y-2-33*pow(abs(x/92),3.62),-z],0x46333a)
  }
 }
 function pavilion(){
  for(let j of [-1,1])for(let k of [-1,1]){
    let x=j*6,z=k*6.1;
    block(x,.49,z,1.57,1.21,1.57,ivoryStone);log(x,.8,z,.542,9.65,.43,red);
    for(let Y of [1.22,1.567,8.42,9.4,9.78])log(x,Y,z,.59,.2,.56,gilt);
    block(x,9.086,z,1.452,.55,3.165,umber);
    block(x,9.672,z,3.032,.5,2.011,0x126370);
    lamp(x,8.88,z+1.072*k,1.38)
  }
  for(let s of [-1,1]){
   block(0,10.321,s*6.1,16.45,1.07,1.19,matte,3);
   block(6*s,10.3,0,1.19,1.07,15.9,matte,3);
   block(0,10,s*6.24,4.7,1.83,.91,matte,5);
   for(let k of [-1,1]){
    beam([6*k,7.33,s*6.09],[k*3.31,10.1,s*6.09],.348,rose);
    beam([6*k,7.33,s*6.09],[k*6,10.1,s*3.31],.348,rose);
    face([5*k-.48,9.86,s*6.406],[5*k+.48,9.86,s*6.406],[5*k+.48,4.73,s*6.406],[5*k-.48,4.73,s*6.406],matte,6)
   }
  }
  block(0,10.95,0,13.8,.99,13.8,umber);
  eaves(10.925,10.01,11.53,4.62,2.09);
  log(0,14.931,0,3.825,2.755,3.512,red);
  eaves(6.75,6.75,17.54,3.785,.608,true);
  for(let j=0;j<5;j++)log(0,21.41+j*.58,0,.73-j*.12,.589,.16,cream);
  log(0,23.95,0,.182,1.92,0,cream)
 }
 build({hall,bridge,gate,rai,block,beam,face,lamp,log,pavilion});
 let geom=new T.BufferGeometry();
 for(let [key,src,num] of [['position',xyz,3],['uv',uv,2],['color',color,3]])geom.setAttribute(key,new T.Float32BufferAttribute(src,num));
 geom.setIndex(indices);geom.computeVertexNormals();geom.computeBoundingSphere();
 return geom
}
function fixture(parent,key,x,y,z,rotation,scale,make){
 if(!complexCache.has(key))complexCache.set(key,carpentry(make));
 let obj=mesh(parent,complexCache.get(key),courtMat,x,y,z);
 obj.scale.setScalar(scale);obj.rotation.y=rotation;obj.name=key;
 if(parent===scene)temples.push(obj);return obj
}
function palace(x,h,z,r,count){
 // 近岸主殿、旧山门和石松，新增树木保留地貌种子。
 if(z===-682 || Math.round(z)===-594){
  const keep=seed;
  if(z===-682)fixture(scene,'旧山门',x,h,z,-.61,r*.017,({beam,block,log,lamp})=>{
   block(0,0,0,36,1.7,12,0x938a78,4);
   for(let s of [-1,1]){
    let X=11*s,H=s===1?22:30;
    block(X,1.84,0,6,3.35,6,0xa99a7c,4);
    log(X,2,0,1.94,H,1.23,0x762a21);log(X,H+1,0,1.89,1.6,1.58,0xd9ab60);
    beam([X,12.8,0],[X*.52,19.3,0],.94,0x7b3021);
   }
   block(0,19.4,0,31.7,2.14,2.29,0xa03921);
   block(0,20.6,0,33,.58,2.4,0xdcb873);
   block(-6.7,29.7,0,18.54,2.34,3.24,0x672e22);
   beam([-18.4,32.4,0],[2.24,30.46,0],1.73,0x134550);
   lamp(-2.85,29.1,0,1.85)
  });
  pine(x-r*.26,h,z-.07*r,r*(z===-682?.41:.88));
  pine(x+r*.24,h,z-.14*r,r*(z===-682?.27:.54));
  pine(x+r*.05,h,z+.24*r,.215*r,true);seed=keep;return
 }
 let tall=count>=4,ang=atan2(road.reduce((best,p)=>abs(p.z-z)<abs(best.z-z)?p:best,road[0]).x-x,115),k=r*(tall?.0171:.0151);
 if(z===-190||z===-352)ang=x>0?-.61:.53;
 let y=h-.03,floors=tall?min(count,6):count>1?2:1;
 fixture(scene,'殿'+floors,x,y,z,ang,k,({hall})=>hall(floors));
 for(let s of [-1,1]){
  let dx=r*.366*s,dz=r*(tall?.112:.192),X=x+dx*cos(ang)+dz*sin(ang),Z=z+dz*cos(ang)-dx*sin(ang);
  fixture(scene,'阁'+(tall?2:1),X,y,Z,ang-.35*s,r*(tall?.0114:.0089),({hall})=>hall(tall?2:1,true))
 }
 fixture(scene,'庭',x,y,z,ang,r*.01,({block,rai,log,beam,lamp})=>{
  block(0,.002,0,53,.191,52,0x938675,4);block(0,.005,36,13,.248,28,0xc9b692,4);for(let j=0;j<6;j++)block(0,.129,25+j*4.46,12.9,.11,4.28,0xd7cbb8,4);
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){block(s*8.7,.39,26+6*j,.95,.76,.95,0xddd1af);log(s*8.7,.537,26+6*j,.19,4.1,.14,0x8d321d);lamp(s*8.7,6.71,26+6*j,.843)}
   for(let j=0;j<9;j++){let x=s*(8+j*2.3),z=37-.019*x*x;block(x,.95,z,.48,2,.48,0xbfb0a2);if(j<8)beam([x,1.57,z],[x+2.3*s,1.57,37-.019*(x+2.3*s)**2],.361,0xdcd1bf)}
  }
 })
}
function connectClouds(x,y,z,a=0,k=1){
 fixture(scene,'飞虹桥',x,y,z,a,k,({bridge})=>bridge());
 for(let s of [-1,1]){
  let X=x+s*cos(a)*65*k,Z=z-s*sin(a)*65*k;
  fixture(scene,'桥阁',X,y-6.45*k,Z,a,k*1.33,({pavilion})=>pavilion());
  fixture(scene,'桥墩',X,y-6.45*k,Z,a,k,({block,log,beam})=>{
   block(0,-1.784,0,23,2.9,20,0xad9577,4);
   block(0,-3.59,0,21,.85,18,0xe3cfac);
   for(let i=0;i<9;i++){
    let w=16.72+i*1.04;
    block(0,-12.84-i*17.9,0,w,18,w*.88,0x757a83,4);
    block(0,-5.38-i*17.9,0,w+1.73,1.78,w*.88+1.6,0x9d785c);
    if(i<2)for(let q of [-1,1])for(let n of [-1,1])block(w*.465*q,-13.42-i*17.9,w*.443*n,1.03,16,.64,0x923926)
   }
  })
 }
}

// 保序。瀑布改用独立的世界坐标着色。
for(let i=0;i<9000;i++)rnd();
const wet=streamMaterial(karst.grain);
function island(x,z,h,r,temple=0){
 let flat=temple||rnd()<.24;
 rocks.push({x,z,h,temple,r,flat});karst.massif(x,z,h,r,flat);
 for(let i=0;i<4;i++){
 let a=rnd(0,TAU),d=r*rnd(.52,.89),X=x+sin(a)*d,Z=z+cos(a)*d,R=r*rnd(.25,.5),H=h*rnd(.42,.84);
 if(pathDistance(X,Z)>R*1.62+14){karst.massif(X,Z,H,R,false,true);rocks.push({x:X,z:Z,h:H,r:R,flat:false})}
 }
 if(flat){
 for(let i=0;i<r*.6;i++){
 let a=rnd(0,TAU),d=r*rnd(temple?.429:.06,.543),H=rnd(5,18)*(temple?.671:1),bloom=rnd()<.29;
 if(temple){
 let ang=atan2(road.reduce((b,p)=>abs(p.z-z)<abs(b.z-z)?p:b,road[0]).x-x,115);
 if(z===-190||z===-352)ang=x>0?-.61:.53;
 let u=cos(a-ang),v=sin(a-ang);
 if((u>0&&abs(v)<.223)||u>-.149&&u<.819&&abs(v)>.54){a+=PI*(.77+.11*sin(a));d=.521*r}
 if(abs(sin(a-ang))<.23&&cos(a-ang)>0)a+=PI;
 }
 pine(x+sin(a)*d,h,z+cos(a)*d,H,bloom)}
 if(temple){palace(x,h,z,r,temple)}
 if(r>55){
 let ex=x+.04*r,ez=z+r*.526;
 for(let i=0;i<3;i++){
  let factor=.79+.35*wind(z,x);
  let width=r*[.262,.123,.081][i]*factor;
  let b=mesh(scene,new T.PlaneGeometry(width,h+43,12,36),wet,ex+[0,.122,-.127][i]*r,(h-43)/2,ez);
  let p=b.geometry.attributes.position;
  for(let j=0;j<p.count;j++){
   let q=clamp(.5-p.getY(j)/(h+43)),u=p.getX(j)/width,offset=.2*sin(i+z);
   let lip=1-exp(-22*q);
   p.setX(j,p.getX(j)*(1+q*.54)+q*r*(.052*(i-1)+offset*.266)+sin(q*7.4+z)*q*.9);
   p.setZ(j,r*(.285*lip+(.433+.131*offset)*sqrt(q)+q*.29+(1.41-u*u)*.018*sin(z+i))+1.4*i);
   p.setY(j,p.getY(j)+.31*cos(p.getX(j)*.91)+.35-.79*i)
  }
  b.geometry.computeBoundingSphere();falls.push(b)
 }
 vapor(ex,39,ez+r*.73,r*1.5,100);
 // 石壁嵌入木榫。承台、栏柱与斜撑共用同一组坐标。
 if(temple&&z< -300&&z!==-682&&Math.round(z)!==-594){
   fixture(scene,'临渊栈'+x+'_'+z,x,h,z,0,1,({beam,block,log})=>{
    const n=24,at=(j,d,dy=0)=>{let a=j*.067-.83;return [d*sin(a),-11.6-2.7*sin(a*2)+dy,d*cos(a)]};
    const roo=r*.76+4.7,inner=r*.57;
    for(let j=0;j<=n;j++){
     let o=at(j,roo),[X,Y,Z]=o;
     if(j){
      beam(at(j-1,roo,-.58),at(j,roo,-.58),.79,0x4f2a20);
      for(let k of [1.17,2.05])beam(at(j-1,roo,k),at(j,roo,k),.21,0x9b3721);
      for(let k=0;k<5;k++){
       let u=j-k*.2-.1;beam(at(u,inner,-.168),at(u,roo,-.168),.01*inner,0x8d5a36,.01*roo)
      }
     }
     if(j%2===0){
      log(X,Y-.96,Z,.422,3.35,.316,0xb83c1f);log(X,Y+2.31,Z,.46,.36,.32,0xedbe75);
      beam(at(j,.368*r,-14.5),at(j,roo,-.94),1.08,0x552621,.712);
      beam(at(j,.404*r,-.92),at(j,roo+1,-.92),.84,0x833b24);
      beam(at(j,roo-5,-.96),at(j,roo-5,-3.39),.51,0x49241b)
     }
     if(!j||j===n)beam(at(j,.48*r,2),at(j,roo,2),.36,0x91391c)
    }
   })
 }
 }
 }
 karst.finish(x,z,r,h,temple);finishGrove(x,z);let cl=bake(scene,cliffMat);cl.userData={x,z};landmarks.push(cl);vapor(x,42,z,2.94*r,132)
}
seed=7879;
island(-109,-190,138,105,3);island(103,-101,125,77,4);island(245,-352,153,139,6);
island(-364,-492,238,126,2);island(300,-682,123,65,2);
for(let i=1;i<road.length;i++){
 let p=road[i],dir=p.clone().sub(road[i-1]).normalize();
 for(let s of [-1,1])for(let j=0;j<9;j++){
 let d=s*(j?rnd(124,620):rnd(81,142)),q=p.clone().addScaledVector(dir,rnd(-235,142)).add(V(dir.z*d,0,-dir.x*d)),r=j?rnd(46,158):rnd(30,68);
 if(pathDistance(q.x,q.z)<r*1.54+12||rocks.some(b=>Math.hypot(b.x-q.x,b.z-q.z)<(r+b.r)*.86))continue;
 island(q.x,q.z,p.y*rnd(.52,1.38)+abs(d)*rnd(.06,.26),r,j<5&&rnd()<.27?Math.floor(rnd(1,6)):0)
 }
}
island(-10,-4480,336,168,7);
let beforeCourt=seed;island(150,-190,138,93,2);connectClouds(22,150,-190);seed=beforeCourt;
for(let i=0;i<290;i++)vapor(rnd(-711,830),rnd(26,85),rnd(-4700,240),rnd(200,507),rnd(57,164));
for(let i=0;i<road.length;i++){
 let p=road[i];for(let j=0;j<8;j++)vapor(p.x+rnd(-401,401),p.y-rnd(49,126),p.z+rnd(-101,101),rnd(175,412),rnd(37,86));
}
let shaftsMaterial=material(0xffde94,false,{map:radial,opacity:.084,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false});
for(let i=0;i<40;i++){
 let o=mesh(scene,new T.PlaneGeometry(rnd(26,122),744),shaftsMaterial,rnd(-310,600),215,rnd(-4200,-194));
 o.rotation.z=-.49;o.visible=false;rays.push(o)
}
const bounce=new T.DirectionalLight(0xdceaff,.62);bounce.position.set(-2,3,4);scene.add(bounce);
const rimLight=new T.DirectionalLight(0xffedc1,1.13);rimLight.position.set(-.2,1,-3);scene.add(rimLight);

let highClouds=[];
for(let j=0;j<81;j++){
 let a=j*2.4,d=270+((j*523)%621),v=add(scene,new T.Sprite(mist));
 v.scale.set(272+90*sin(j),126+73*cos(j),1);highClouds.push({v,a,d,j})
}
