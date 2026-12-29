"use strict";
// 山区独立的几何和随机流，单位米。以岩床为单位合并，避免碎石逐块绘制。

// 同一条视线在岩壁和云海共用的云顶高度、散射色和消光。山脚应没入云层内部。
const valleyGLSL=weatherGLSL+`
float crest(vec2 uv){
 vec4 a=texture2D(grain,uv);
 vec4 b=texture2D(grain,uv*2.49+.196*a.rg);
 vec4 c=texture2D(grain,uv*6.201+b.rg*.141);
 return dot(vec4(a.r,b.r,c.r,c.g),vec4(.46,.31,.146,.084));
}
vec3 seaMist(vec3 V, float travel, out float amount){
 vec3 ray=normalize(V);
 float fall=max(.01,-ray.y);
 float top=28.;
 float along=max(0.,(cameraPosition.y-top)/fall);
 vec2 shift=vec2(u*.0027,-u*.00082);
 vec2 point=cameraPosition.xz+ray.xz*min(along,3500.);
 vec2 uv=point*.00122+shift;
 float low=crest(uv);
 float offset=clamp((low-.5)*54./(fall+.175),-71.,71.);
 uv-=ray.xz*(.0011*offset);
 float density=crest(uv);
 float facing=crest(uv+vec2(.021,-.023));
 float down=crest(uv-vec2(.012,-.019));
 float volume=clamp(.48+(down-facing)*1.81,0.,1.);
 float fringe=texture2D(grain,uv*15.).r;
 float ceiling=top+96.*(density-.483)+62.*(low-.5)+12.*(fringe-.5);
 float sun=pow(sunshine(ray),8.);
 float warm=max(season.x,season.z);
 float lum=.87*density+.26*volume+.085*fringe;
 vec3 cold=mix(vec3(.19,.396,.54),vec3(.383,.375,.559),warm);
 vec3 lit=mix(vec3(.923,.979,.975),vec3(1.,.869,.675),warm);
 vec3 base=mix(cold,lit,smoothstep(.237,.883,lum));
 float edge=smoothstep(.51,.782,lum)*(.84+.16*fringe);
 base+=vec3(.191,.124,.059)*edge*(.46+.65*sun);
 base=mix(base,vec3(.472,.697,.773),.139*season.y);
 base=mix(base,fogSky(.01,sunshine(ray),0.),smoothstep(485.,1900.,along)*.83);
 vec3 squall=mix(vec3(.087,.128,.264),vec3(.388,.423,.593),smoothstep(.2,.86,lum));
 squall+=vec3(.183,.218,.356)*season.w*lum;
 vec3 mist=mix(base,squall,storm);
 mist=mix(mist,fogSky(0.,sunshine(ray),0.),smoothstep(691.,2020.,along));
 mist+=vec3(.114,.051,.016)*dawn;
 float y=cameraPosition.y+ray.y*travel;
 amount=1.-smoothstep(ceiling-41.,ceiling+56.,y);
 amount=ray.y>-.005?0.:max(amount,1.-smoothstep(-41.,-2.,y));
 return mist;
}
vec3 airColor(vec3 col,vec3 p){
 vec3 view=p-cameraPosition;
 float dist=length(view);
 float sun=pow(sunshine(view),9.);
 float amount=0.;
 vec3 vapor=seaMist(view,dist,amount);
 float fall=1.-exp(-pow(.00152*dist,1.44));
 float low=1.-smoothstep(-197.,31.,view.y);
 float fog=clamp(fall+.224*low*(1.-fall),0.,1.);
 float warm=max(season.x,season.z);
 vec3 haze=mix(vec3(.385,.642,.737),vec3(.76,.855,.859),low);
 haze=mix(haze,mix(vec3(.524,.483,.63),vec3(.918,.72,.578),low),.722*warm);
 haze+=vec3(.29,.174,.089)*sun;
 haze=mix(haze,vec3(.144,.194,.343)+vec3(.097,.091,.133)*low+vec3(.187,.29,.506)*season.w*sun,storm);
 haze+=dawn*vec3(.08,.026,.006);
 return mix(mix(col+spellBounce(p)*.287,haze,fog),vapor,amount);
}`;
function createKarst(){
 function grainMap(){
  const n=512,buf=new Uint8Array(4*n*n),rng=new Float32Array(n*n);
  let state=7801;
  for(let i=0;i<n*n;i++){state=(Math.imul(1664525,state)+1013904223)>>>0;rng[i]=state/4294967296}
  function N(x,y,k){
   const a=x|0,b=y|0,X=soft(x-a),Y=soft(y-b);
   let i=a&(k-1),j=(a+1)&(k-1),s=(b&(k-1))*n,t=((b+1)&(k-1))*n;
   return mix(mix(rng[s+i],rng[s+j],X),mix(rng[t+i],rng[t+j],X),Y)
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let x=i/n,z=j/n,a=0,s=0,c=0;
   for(let k=4,p=.48;k<=512;k*=2,p*=.548){
    let v=N(x*k,z*k,k);a+=p*v;s+=p*(1-abs(2*v-1));c+=p*N(z*k+7,x*k+3,k)
   }
   let o=(i+j*n)*4;
   buf[o]=clamp((a-.523)*1.28+.5)*255;buf[o+1]=clamp(s)*255;buf[o+2]=clamp(c)*255;buf[o+3]=rng[i+j*n]*255
  }
  let tex=new T.DataTexture(buf,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;tex.needsUpdate=true;return tex
 }
 const grain=grainMap();
 const stone=new T.ShaderMaterial({uniforms:{...uniforms,grain:{value:grain}},side:T.DoubleSide,
 vertexShader:`attribute vec3 shelter;
 varying vec3 wp,ns,ao;
 void main(){
  wp=position;ns=normal;ao=shelter;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`uniform sampler2D grain;uniform float u,storm,dawn;
 varying vec3 wp,ns,ao;
 ${valleyGLSL}
 vec4 field(vec2 p){return texture2D(grain,p);}
 vec4 triplanar(vec3 p,vec3 w){
  return field(p.zy)*w.x+field(p.xz)*w.y+field(p.xy)*w.z;
 }
 void main(){
  vec3 A=dFdx(wp),B=dFdy(wp);
  vec3 f=normalize(cross(A,B)),n=normalize(ns);
  n=normalize(mix(dot(n,f)<0.?-n:n,f,.42));
  vec3 w=pow(abs(n),vec3(3.)); w/=dot(w,vec3(1.));
  vec3 view=wp-cameraPosition; float dist=length(view);view/=max(.001,dist);
  vec3 key=normalize(vec3(.94,.797,-.606));
  vec3 p=wp;
  p.y+=.11*wp.x+.071*wp.z;
  vec4 bed=triplanar(p*vec3(.0053,.0096,.0053),w);
  vec4 grit=triplanar(p*.133,w);
  vec3 q=p+.85*(grit.xyz-.5)+3.69*(bed.xyz-.5);
  vec4 vein=triplanar(q*vec3(.032,.0073,.032),w);
  vec4 ledge=triplanar(q*vec3(.014,.13,.014),w);
  vec4 splinter=triplanar(q*vec3(.151,.052,.151),w);
  float level=p.y+.72*(bed.z-.5)+.39*grit.g+1.69*bed.g;
  float band=abs(fract(level*.171)-.5);
  float edge=smoothstep(.002,.055+fwidth(level)*.066,band);
  float wisp=smoothstep(.19,.74,grit.r*.53+splinter.b*.42+ledge.r*.25);
  vec4 flakes=triplanar(q*vec3(.41,.69,.41),w);
  float ore=abs(fract((level+splinter.x*.25)*.75)-.5);
  float hair=(1.-smoothstep(.008,.079,ore))*wisp*(1.-smoothstep(.125,.6,fwidth(level)));
  float seam=smoothstep(.015,.074,abs(vein.r+.14*(grit.g-.5)-.488));
  float light=clamp(.371*vein.r+.38*bed.r+.35*ledge.r+.367*grit.g-.243,0.,1.);
  float soil=smoothstep(.27,.72,bed.z+.36*(vein.b-.5)+.18*grit.r);
  float cut=(1.-edge)*smoothstep(.43,.71,ledge.b);
  float cliff=(1.-seam)*smoothstep(.33,.69,splinter.g+.19*vein.g);
  float bump=.345*vein.r+.154*grit.r+.109*ledge.g+.085*splinter.g-.085*cut-.11*cliff;
  vec3 r1=cross(B,n),r2=cross(n,A);
  float det=dot(A,r1);
  vec3 g=(dFdx(bump)*r1+dFdy(bump)*r2)/max(.000001,abs(det))*sign(det);
  vec3 N=normalize(n-g*min(.79/(max(.001,length(g))),1.14));
  float cracks=(1.-.41*cut)*(1.-.54*cliff);
  vec3 mineral=mix(vec3(.125,.15,.178),vec3(.774,.69,.54),smoothstep(.21,.786,light));
  mineral=mix(mineral,mineral*vec3(1.17,.996,.854),soil);
  mineral+=vec3(.106,.091,.068)*max(0.,ledge.b-.42);
  float ledges=clamp(.5*n.y+.5*N.y,0.,1.);
  float moss=smoothstep(.55,.88,ledges*.67+bed.g*.24+grit.g*.245+vein.b*.42+.253*cliff-.087);
  vec3 leaf=mix(vec3(.044,.116,.097),vec3(.344,.408,.181),smoothstep(.21,.86,grit.g*.3+bed.z*.42+vein.r*.44));
  vec3 col=mix(mineral,leaf,moss*.92);
  col*=cracks*(1.-.32*hair)*(.467+.432*splinter.g+.34*grit.r+.081*grit.a+.303*flakes.r)*(.86+.24*ao.b);
  // 靠近岩壁时刻蚀露头处的层间小裂隙。用未扭曲的世界坐标保留厘米级颗粒。
  if(dist<96.){
   float nearWall=1.-smoothstep(30.,92.,dist);
   vec4 rough=triplanar(p*vec3(.207,.243,.207),w);
   vec4 bits=triplanar(p*vec3(.913,1.3,.913),w);
   vec4 mineralDust=triplanar(p*vec3(2.762,3.71,2.762),w);
   float bedHeight=p.y+.71*rough.r+.115*bits.g+.031*mineralDust.b;
   float ridge=abs(fract(bedHeight*1.43)-.5);
   float veinlet=smoothstep(.46,.73,.71*rough.g+.33*bits.g+.13*mineralDust.r);
   float exfoliate=(1.-smoothstep(.006,.069,ridge))*veinlet;
   float grainH=rough.r*.118+bits.r*.044+mineralDust.g*.008-exfoliate*.018;
   vec3 microG=(dFdx(grainH)*r1+dFdy(grainH)*r2)/max(.000001,abs(det))*sign(det);
   vec3 nearN=normalize(n-microG*.75);
   float pocks=(1.-smoothstep(.13,.29,bits.r+.17*mineralDust.g))*.42;
   float concave=clamp(.84+1.04*(rough.g-.47)+.79*(bits.g-.47)+.74*(mineralDust.r-.49),.29,1.48);
   float chip=smoothstep(.61,.86,.64*bits.b+.47*mineralDust.g);
   vec3 facing=vec3(.58,.559,.52)*smoothstep(.32,.78,.47*rough.r+.46*bits.r+.135*mineralDust.b);
   vec3 closeStone=mix(col/max(.48,(1.-.32*hair)*(1.-.36*cut)),facing,.32-.196*moss);
   closeStone+=vec3(.24,.23,.18)*chip;
   closeStone*=concave*(1.-pocks)*(1.-.35*exfoliate)*(.87+.28*mineralDust.a);
   col=mix(col,closeStone,nearWall);
   N=normalize(mix(N,nearN,.62*nearWall));
  }
  float sunlit=max(0.,dot(N,key))*smoothstep(.03,.99,ao.g);
  float ambient=.49+.29*N.y+.11*dot(N,vec3(-.55,.39,.62));
  vec3 env=vec3(.72,.904,1.1)*ambient*mix(.48,1.1,ao.r);
  float warm=max(season.x,season.z);
  vec2 windPos=(wp.xz-wp.y*vec2(.904,-.52))*.000962+vec2(.0031*u,-u*.00084);
  float opening=smoothstep(.312,.669,texture2D(grain,windPos).r);
  vec3 beam=mix(vec3(1.24,1.141,.939),vec3(1.7,1.012,.459),warm);
  col*=env*mix(vec3(.911,.975,1.014),vec3(.893,.8,.921),warm)+beam*sunlit*(.57+.72*opening);
  float fresnel=pow(max(0.,1.-abs(dot(view,N))),3.);
  col+=vec3(.32,.219,.116)*fresnel*sunlit*sunshine(view);
  col+=vec3(.076,.109,.207)*season.w*(.34+max(0.,N.y));
  col+=vec3(.014,.028,.045)*ao.r;
  col*=mix(vec3(1.),vec3(.365,.498,.785),storm);
  col+=sunlit*vec3(.18,.057,.029)*dawn;
  gl_FragColor=vec4(airColor(col,wp),1.);
 }`});
 let points=[],inds=[],tints=[],groves=[];
 function massif(x,z,h,r,flat,small=false){
  // 跳过旧生成器的抽样区间，其余建筑、风铃和剧情定位维持相同的随机序列。
  const count=(small?19:46)*(4*(small?10:22)+2)+3;
  for(let j=0;j<count;j++)rnd();
  let st=(wind(x,z)*4294967295)>>>0;
  function random(a=0,b=1){st=(Math.imul(st,1664525)+1013904223)>>>0;return mix(a,b,st/4294967296)}
  const yaw=random(0,PI),wx=sin(yaw),wz=cos(yaw),cross=random(.67,.94),bend=random(-.13,.13),top=!!flat;
  const near=pathDistance(x,z)<311,detail=(!small&&near)||z===-4480,level=detail?2:small?0:1;
  const lamp=random(-.128,.084),baseT=random(.13,.89);
  function vertex(X,Y,Z,c){let k=points.length/3;points.push(X,Y,Z);tints.push(c);return k}
  function column(cx,cz,topY,rx,rz,rot,broad=false,pad=false,tilt=0){
   let n=broad?[16,34,52][level]:[8,12,17][level];
   let m=broad?[10,20,31][level]:[6,11,17][level];
   const A=sin(rot),B=cos(rot),F=random(1,31),G=random(2,48),power=random(.52,.86);
   const rise=pad?0:random(.04,.178), shear=pad?0:random(-.18,.18);
   const cliffH=topY+44;
   const rows=[];
   let radius=Math.min(rx,rz);
   const cs=[];
   for(let j=0;j<n;j++){
    let a=TAU*(j+.13*sin(2.71*j+F))/n;
    let s=sin(a),d=cos(a);
    let lip=.936+.135*noise(2.4*s+F,2.9*d+G)+random(-.036,.043);
    let seam=pow(max(0,cos(6*a+F)+.21*sin(3*a)),6)*.081;
    let k=lip-min(.19,seam);
    let X=Math.sign(s)*pow(abs(s),power)*rx*k,Z=Math.sign(d)*pow(abs(d),power)*rz*k;
    cs.push([X*B+Z*A,Z*B-X*A,random(-.6,.6),random(.55,1.15)])
   }
   for(let k=0;k<=m;k++)rows.push([(k/m)*.96,1,0]);
   // 不连续的风化岩棚，保留内收岩口与外挑石沿。
   for(let j=0,limit=broad?[1,4,6][level]:[0,1,3][level];j<limit;j++){
    let i=1+Math.floor((m-2)*(j+.3+random(0,.47))/limit),y=.96*i/m;
    let d=random(.015,.059);
    rows[i][1]=1+d;rows[i][2]=.21;
    rows.push([y-min(.78/cliffH,.28/m),1-d*.65,-.5],[y+min(1.16/cliffH,.32/m),1+d*.65,.32]);
   }
   rows.sort((a,b)=>a[0]-b[0]);rows.push([.991,.975,.13],[1,.87,.39],[1,.614,.65],[1,.258,.66]);
   let last=-1;
   const summit=[];
   for(let [v,edge,illum] of rows){
    let first=points.length/3;
    const k=1-v,lift=k**.64;
    let broadening=broad?pad?1+.6*lift:1+.21*lift+.98*k:1+.11*lift+.73*k*k;
    let placeX=cx+(cx-x)*.095*lift+bend*k*r,placeZ=cz+(cz-z)*.082*lift+lamp*k*r;
    for(let j=0;j<n;j++){
     let [a,b,rockTone,warp]=cs[j];
     let wn=noise(a*.055+b*.048+F,v*6.5+G),fine=noise(a*.24-b*.11,v*13.7+G);
     let mod=pad?min(1,k*22):1;
     let broken=soft(.43+1.75*(noise(a*.062+b*.023+G,9.2*v+F)-.5));
     let d=broadening*(1+(edge-1)*(v>=.991?1:broken))*(1+mod*(.249*(wn-.47)+.204*(fine-.48)+.081*rockTone+sin(v*17+F+a*.056)*.043));
     let X=placeX+a*d,Z=placeZ+b*d;
     let y=-44+cliffH*v+mod*((a*d*.139+b*d*shear+sin(a*.137+F)*radius*.099)*min(1,4*v)+radius*(wn-.53)*.248+min(1.32,radius*.061)*rockTone);
     if(v===1&&!pad)y+=radius*rise*(1-edge);
     if(v===1&&pad)y=topY;
     if(pad&&v>.957){
      let dis=Math.hypot(X-x,Z-z);
      if(dis<.584*r&&edge>.83){let s=.584*r/max(.01,dis);X=x+(X-x)*s;Z=z+(Z-z)*s}
     }
     let dx=X-x,dz=Z-z,dis=Math.hypot(dx,dz);
     let limit=r*((top?.671:.278)+(top?.76:1.237)*sqrt(max(0,1-y/h)));
     if(!pad)limit*=.861+.13*wn+.079*rockTone;
     if(dis>limit){X=x+dx*limit/dis;Z=z+dz*limit/dis}
     let idx=vertex(X,y,Z,baseT+rockTone*.25+illum*.55+.34*wn);
     if(v===1&&edge===.614)summit.push(idx);
     if(last!==-1){
      let k=(j+1)%n;
      inds.push(last+j,last+k,first+k,first+k,first+j,last+j)
     }
    }
    last=first
   }
   const mid=vertex(cx,topY+(pad?0:radius*rise),cz,1);
   for(let i=0;i<n;i++)inds.push(last+i,last+(i+1)%n,mid)
   if(!pad&&topY>34){
    let nTrees=Math.floor((broad?1.15:.75)*min(17,radius*.53)+random(.7,2));
    for(let k=0;k<nTrees;k++){
     let j=summit[(k*5+Math.floor(random(0,3)))%n];
     let H=min(16,3.3+radius*.27)*random(.46,1.13);
     groves.push([points[3*j],points[3*j+1]-.25,points[3*j+2],H,random(),broad&&k===0&&H>5.1])
    }
   }
  }
  column(x,z,h,r*(top?.65:.467),r*(top?.652:.478*cross),yaw,true,top);
  // 节理方向相近，纵剖面高矮不同。几组侧峰之间露出深暗的山坳。
  let countP=small?4:(detail?19:12);
  for(let j=0;j<countP;j++){
   let a=TAU*(j+random(-.29,.29))/countP+1.1;
   let sx=sin(a),sz=cos(a),outer=j%4===1;
   let d=(top?.656:.705)+random(-.148,.18)+(outer?.197:0);
   let gap=outer?random(.228,.55):random(.052,.403);
   if(!top&&!outer&&j%3===0){gap=random(.018,.136);d=random(.234,.54)}
   let dx=sx*r*d,dz=sz*r*d;
   let X=x+dx*wx+dz*wz,Z=z+dx*wz-dz*wx;
   let size=r*random(.104,.261);
   let H=h*(1-gap);
   if(top)H=min(H,h-4);
   column(X,Z,H,size*random(.56,1.09),size*random(.54,1.31),yaw+random(-.5,.5))
  }
 }
 // 光源方向的局部正交深度与冠顶高度，每个山群只在加载时计算一次。
 function rasterize(p,idx,n,light){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  let h=new Float32Array(n*n).fill(-80);
  let u=new Float32Array(p.length/3),v=new Float32Array(u.length);
  const ax=light?1/.88:0,az=light?-.54/.88:0;
  for(let j=0;j<u.length;j++){
   let i=3*j,X=u[j]=p[i]-p[i+1]*ax,Z=v[j]=p[i+2]-p[i+1]*az;
   x0=min(x0,X);x1=max(x1,X);z0=min(z0,Z);z1=max(z1,Z)
  }
  const scale=(n-4)/max(x1-x0,z1-z0);
  for(let j=0;j<u.length;j++){u[j]=2+(u[j]-x0)*scale;v[j]=2+(v[j]-z0)*scale}
  for(let i=0;i<idx.length;i+=3){
   let a=idx[i],b=idx[i+1],c=idx[i+2];
   let x=u[a],y=v[a],X=u[b],Y=v[b],s=u[c],t=v[c],z=p[3*a+1];
   let dx=X-x,dy=Y-y,fx=s-x,fy=t-y,d=dx*fy-dy*fx;
   if(abs(d)<.00001)continue;
   let dz=p[3*b+1]-z,fz=p[3*c+1]-z;
   let j0=Math.ceil(min(x,X,s)),j1=max(x,X,s),k0=Math.ceil(min(y,Y,t)),k1=max(y,Y,t);
   for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++){
    let m=((j-x)*fy-(k-y)*fx)/d,q=((k-y)*dx-(j-x)*dy)/d;
    if(m>=0&&q>=0&&m+q<=1){let w=k*n+j;h[w]=max(h[w],z+dz*m+fz*q)}
   }
  }
  return {h,u,v,n,scale}
 }
 // 为陡坡筛选能滞留土层的树穴。石棚高度来自实际三角面，树脚埋进表皮。
 // 由主干、侧枝、针叶小簇组成，枝梢疏，背光处暗。使用独立的种子和覆盖率纹理。
 const needles=tex(512,(ctx,n)=>{
  let k=123445;
  const draw=()=>{k=(k*1664525+1013904223)>>>0;return k/4294967296};
  function line(x,y,X,Y,w,c){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
  function tuft(cx,cy,rx,ry,brightness){
   ctx.fillStyle='rgb(44,44,44)';ctx.beginPath();ctx.ellipse(cx,cy,rx*.61,ry*.54,0,0,TAU);ctx.fill();
   for(let j=0;j<150;j++){
    let a=j*2.4,r=sqrt(draw()),x=cx+rx*r*cos(a),y=cy+ry*r*sin(a);
    let v=Math.floor(clamp((.57+draw()*.61-.26*r-.26*r*sin(a))*brightness,29,255));
    let c='rgb('+v+','+v+','+v+')';ctx.fillStyle=c;
    ctx.beginPath();ctx.ellipse(x,y,draw()*5+3,draw()*4+1.7,-.31+.52*draw(),0,TAU);ctx.fill();
    if(draw()<.44)line(x-1,y+3,x+draw()*11-5,y-draw()*13,1.6,c)
   }
  }
  ctx.lineCap='round';
  line(254,511,275,94,12,'#383838');
  for(let j=0;j<13;j++){
   let y=431-29*j,x=254+1.55*j,s=j%2?1:-1,w=132+68*draw()-j*5.1;
   let x1=x+w*.66*s,y1=y-32,y2=y1-11-draw()*24;
   line(x,y+23,x1,y1,6.9,'#373737');line(x1,y1,x+w*s,y2,4.1,'#404040');
   for(let m=0;m<5;m++){
    let t=.22+.17*m;let X=x+t*w*s,Y=mix(y+4,y2,t)-draw()*27;
    line(mix(x,x1,t),mix(y,y1,t),X,Y,3,'#505050');
    tuft(X,Y,26+draw()*29,14+22*draw(),103+7*j+31*draw())
   }
  }
  for(let j=0;j<24;j++)tuft(254+38*sin(j*2.4),63+14*j,35+draw()*41,24+28*draw(),207-3*j)
 });needles.anisotropy=4;
 const brushMaterial=new T.ShaderMaterial({uniforms:{...uniforms,grain:{value:grain},needles:{value:needles}},side:T.DoubleSide,
 vertexShader:`varying vec3 wp,ns,gs;varying vec2 leafUV;
 void main(){
   wp=(instanceMatrix*vec4(position,1.)).xyz;
   ns=normalize(mat3(instanceMatrix)*normal);gs=instanceColor;
   gs.x=position.y;leafUV=uv;
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
 fragmentShader:`uniform sampler2D grain,needles;uniform float u,storm,dawn;
 varying vec3 wp,ns,gs;varying vec2 leafUV;${valleyGLSL}
 void main(){
   vec4 mask=texture2D(needles,leafUV);
   if(mask.a<.34)discard;
   vec3 N=normalize(ns);
   float detail=texture2D(grain,wp.xz*.071+wp.y*.072).g;
   float light=clamp(.53+.66*dot(N,normalize(vec3(1.,.88,-.54)))+.3*gs.x,0.,1.);
   float high=smoothstep(.04,1.12,gs.x);
   float fleck=clamp(.82*mask.r+.65*detail+.32*high-.142,0.,1.);
   vec3 base=mix(vec3(.018,.073,.063),vec3(.098,.164,.079),gs.z);
   base*=.39+.27*gs.x+.89*fleck;
   base+=vec3(.407,.409,.227)*light*(.21+.79*gs.y)*fleck*fleck+vec3(.017,.04,.044);
   base*=mix(vec3(1.),vec3(1.22,.991,.743),max(season.x,season.z));base*=mix(vec3(1.),vec3(.328,.481,.735),storm);
   gl_FragColor=vec4(airColor(base,wp),1.);
 }`});
 const canopy=new T.BufferGeometry(),canopyXYZ=[],canopyUV=[],canopyNormals=[],canopyFaces=[];
 for(let i=0;i<8;i++){
   const a=i*2.4,c=cos(a),s=sin(a);
   const vertical=i<3,plane=i===7;
   const offset=vertical?.036:plane?0:.44,wx=vertical?.867:plane?1:.843;
   const base=vertical?-.49:plane?.42:.043;
   for(let j=0;j<4;j++){
    let x=j%2?1:-1,v=j>1?1:0,forward=offset+v*(vertical?.112:plane?1.66:.54)-(plane?.83:0);
    canopyXYZ.push(wx*x*c+forward*s,base+v*(vertical?1.84-.105*i:plane?.12:.747),-wx*x*s+forward*c);
    canopyUV.push(j%2,v);canopyNormals.push(s*.61+x*.4*c,.37+v*.69,c*.61-x*.4*s);
   }
   let f=i*4;canopyFaces.push(f,f+1,f+2,f+2,f+1,f+3)
 }
 canopy.setIndex(canopyFaces);canopy.setAttribute('position',new T.Float32BufferAttribute(canopyXYZ,3));
 canopy.setAttribute('normal',new T.Float32BufferAttribute(canopyNormals,3));canopy.setAttribute('uv',new T.Float32BufferAttribute(canopyUV,2));
 function carpet(x,z,r,H,temple,alt,light){
  const {h,n,u,v,scale}=alt;
  const touches=pathDistance(x,z)<302;
  const rootX=points[0]-(u[0]-2)/scale,rootZ=points[2]-(v[0]-2)/scale;
  const projectX=points[0]-points[1]/.88-(light.u[0]-2)/light.scale;
  const projectZ=points[2]+points[1]*.54/.88-(light.v[0]-2)/light.scale;
  const shrubs=[];const budget=touches?min(695,Math.ceil(.098*r*r)+99):min(298,Math.ceil(.033*r*r)+52);
  seed=Math.floor(wind(x,z)*99998);
  for(let i=0;i<budget*4&&shrubs.length<budget;i++){
   const X=rnd(-r*1.21,r*1.21)+x,Z=rnd(-r*1.21,r*1.21)+z;
   const xx=Math.round(2+(X-rootX)*scale),zz=Math.round(2+(Z-rootZ)*scale);
   if(xx<3||zz<3||xx>n-4||zz>n-4)continue;
   const idx=zz*n+xx,Y=h[idx];
   if(Y<max(16,H*.159))continue;
   let dis=Math.hypot(X-x,Z-z)/r;let upper=Y>H-3;
   if(temple&&upper&&(dis<.56||abs(X-x)<.15*r&&Z>z))continue;
   let slope=Math.max(abs(h[idx+1]-h[idx-1]),abs(h[idx+n]-h[idx-n]))*scale*.5;
   if(slope>1.87&&rnd()>.045)continue;
   let patch=noise(X*.046,Z*.046);
   if(!upper&&patch<.408-.079*Y/H)continue;
   let px=Math.round(2+(X-Y/.88-projectX)*light.scale),pz=Math.round(2+(Z+Y*.54/.88-projectZ)*light.scale);
   const tone=light.h[px+pz*n]>Y+5?.16:.96;
   const sz=rnd(1.43,3.82)*(.64+.54*patch+.37*Y/H)*(touches?1:1.45);
   if(slope<.76&&touches&&i%44===1){pine(X,Y-.32,Z,sz*2.01,false)}
   const col=rnd(.12,.87)*(.52+.48*patch);
   for(let k=0;k<3;k++){
    let a=rnd(0,TAU),d=k?sz*rnd(.26,1.29):0;
    let bx=X+d*sin(a),bz=Z+d*cos(a),by=h[zz*n+xx+Math.round(d*sin(a)*scale)+n*Math.round(d*cos(a)*scale)];
    if(!Number.isFinite(by)||by<12||abs(Y-by)>sz*1.02)continue;
    const wh=sz*rnd(.74,1.38);
    shrubs.push([bx,by-.18,bz,wh,wh*rnd(.78,1.47),wh*rnd(.78,1.22),a,tone,col+rnd(-.14,.12)])
   }
  }
  if(!shrubs.length)return;
  const leaves=add(scene,new T.InstancedMesh(canopy,brushMaterial,shrubs.length)),m=new T.Object3D();
  shrubs.forEach(([X,Y,Z,sw,sh,sd,a,shadow,c],i)=>{
   m.position.set(X,Y,Z);m.scale.set(sw,sh,sd);m.rotation.set(.12*sin(a),a,.14*cos(a));m.updateMatrix();
   leaves.setMatrixAt(i,m.matrix);leaves.setColorAt(i,new T.Color(1,shadow,c));
  });
  leaves.name='山林';leaves.userData={x,z};groveList.push(leaves)
 }

 function finish(x,z,r,H,temple){
  const n=pathDistance(x,z)<308?208:112;
  let alt=rasterize(points,inds,n,false),light=rasterize(points,inds,n,true);
  let attributes=new Float32Array(points.length),i=0;
  for(let j=0;j<tints.length;j++){
   let h=points[j*3+1],p=Math.round(alt.u[j])+n*Math.round(alt.v[j]),s=Math.round(light.u[j])+n*Math.round(light.v[j]);
   let ao=0,shadow=0;
   for(let off of [1,-1,n,-n,n+1,n-1,-n+1,-n-1]){
    let y=alt.h[p+off*3]??-60,y2=alt.h[p+off*8]??-60;
    ao+=soft(max((y-h)*alt.scale/8,(y2-h)*alt.scale/19));
    shadow+=soft(((light.h[s+off]-h)*light.scale-2.3)/4)
   }
   attributes[i++]=1-clamp(ao*.145);attributes[i++]=1-shadow*.125;attributes[i++]=tints[j]
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('shelter',new T.BufferAttribute(attributes,3));g.setIndex(inds);g.computeVertexNormals();g.computeBoundingSphere();
  const o=mesh(scene,g,stone);o.name='层岩';o.userData={x,z};landmarks.push(o);
  const remember=seed;carpet(x,z,r,H,temple,alt,light);
  for(let [X,Y,Z,H,k,hero] of groves){
   let m=2+(X-(points[0]-(alt.u[0]-2)/alt.scale))*alt.scale,l=2+(Z-(points[2]-(alt.v[0]-2)/alt.scale))*alt.scale;
   const ground=alt.h[Math.round(m)+n*Math.round(l)];
   if(ground>Y+H*.64)continue;
   const y=max(Y,min(ground-.42,Y+H*.37));
   if(hero)pine(X,y-.16,Z,H*1.24,k>.96)
  }
  seed=remember;points=[];inds=[];groves=[];tints=[]
 }
 return {massif,finish,grain}
}

// 崖口分成几股水流。贴岩处缩窄，落下时外缘破碎，根部融进云层。
function streamMaterial(grain){
 return new T.ShaderMaterial({uniforms:{...uniforms,grain:{value:grain}},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 wp; varying vec2 ribbon;
  void main(){
   wp=(modelMatrix*vec4(position,1.)).xyz;ribbon=uv;
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }`,
  fragmentShader:`uniform sampler2D grain;uniform float u,storm,dawn;varying vec3 wp;varying vec2 ribbon;
  ${valleyGLSL}
  void main(){
   float height=1.-ribbon.y;
   float f=sqrt(height+.013);
   float s=ribbon.x;
   float time=u*.212;
   vec4 brush=texture2D(grain,vec2(s*.99,f*.32+time*.29));
   vec4 water=texture2D(grain,vec2(s*1.18,.61*f-time));
   vec4 foam=texture2D(grain,vec2(s*2.1,1.93*f-2.56*time));
   float stray=.194*(brush.r-.5)+.278*(water.g-.5)+.09*foam.g;
   float cut=(1.-smoothstep(.138,.408+height*.131,abs(s-.491)+stray+.038*sin(s*52.+height*7.)));
   float glaze=smoothstep(.34,.768,.56*brush.r+.5*water.r+.16*foam.b);
   float gap=smoothstep(.12,.57,.62*brush.r+.31*water.b+foam.g*.17);
   vec3 c=mix(vec3(.284,.502,.527),vec3(.93,.989,.99),.32+.63*glaze+.143*foam.r);
   c*=mix(vec3(1.),vec3(1.12,.936,.784),max(season.x,season.z));c*=1.-storm*.53;
   float alpha=cut*gap*(.724+.166*water.g)*(1.-smoothstep(360.,898.,distance(cameraPosition,wp)));
   alpha*=smoothstep(.0,.029,height)*smoothstep(-1.,54.,wp.y);
   gl_FragColor=vec4(airColor(c,wp),alpha);
  }`});
}
