function loongWidth(u){return (.89+.31*sin(PI*u)+.111*exp(-((u-.16)**2)*270)+.133*exp(-((u-.56)**2)*188))*(1-.981*pow(u,2.89))}
// 双龙雕刻。局部 +Z 指向吻端，所有附件在活动枢轴下分批合并。
function skyBeast(red){
 const root=group(scene),skull=group(root),chin=group(skull,0,-.49,.58);
 const bodyCol=red?0x9c131c:0x158685,deep=red?0x471326:0x053045,baseCol=red?0x581029:0x0d5364,
       tipCol=red?0xff7135:0x5df5d2,silkCol=red?0xed4e17:0x18c5bb,
       hairCol=red?0x671227:0x163552,inkCol=0x220f24,copper=0xb86728,
       yellow=0xffcb64,cream=0xffebbc,lightCol=red?0xffde76:0xeaffff,crest=red?0xec691c:0x50dac1;
 // Hermite sweeps with two independent section radii, transported tangent and longitudinal color stops.
 function sculpture(node){
  let vs=[],colors=[],idx=[];
  function stroke(rows,shade0,shade1=shade0,section=9,axis=[1,0,0],steps=0,ridgeAmt=.07){
   let path=new T.CatmullRomCurve3(rows.map(r=>V(...r.slice(0,3))),false,'catmullrom',.46);
   let N=steps||max(7,(rows.length-1)*4),start=vs.length/3;
   const darkC=C(shade0),brightC=C(shade1);
   let right=V(...axis);
   for(let j=0;j<=N;j++){
    let u=j/N,p=path.getPoint(u),along=path.getTangent(u),s=u*(rows.length-1),k=min(rows.length-2,Math.floor(s));
    let A=rows[k],B=rows[k+1],x=mix(A[3],B[3],s-k),y=mix(A[4]??A[3],B[4]??B[3],s-k);
    let up0=V().crossVectors(along,right);
    if(up0.lengthSq()<.0001)up0.crossVectors(along,abs(along.y)>.9?axisZ:up);
    up0.normalize();right.crossVectors(up0,along).normalize();
    for(let i=0;i<section;i++){
     let f=TAU*i/section,h=sin(f),w=cos(f),r=1+ridgeAmt*cos(3*f);
     let pt=p.clone().addScaledVector(right,x*w*r).addScaledVector(up0,y*h*r);
     vs.push(pt.x,pt.y,pt.z);
     let tint=darkC.clone().lerp(brightC,.07+.86*soft(u)).multiplyScalar(.84+.24*h+.08*cos(f*4));
     colors.push(tint.r,tint.g,tint.b);
     if(j){let i1=start+j*section+i,i2=start+j*section+(i+1)%section;idx.push(i1-section,i2-section,i1,i1,i2-section,i2)}
    }
   }
  }
  function egg(x,y,z,w,h,d,shade0,shade1=shade0){
   let rows=Array.from({length:10},(_,j)=>{let u=PI*j/9;return [x,y,z-cos(u)*d,w*sin(u),h*sin(u)]});
   stroke(rows,shade0,shade1,13,[1,0,0],10,.012)
  }
  function bakeSculpture(){
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
   return mesh(node,g,material(0xffffff,true,{vertexColors:true,roughness:.33,metalness:.165,emissive:0x100604}))
  }
  return {stroke,egg,bakeSculpture}
 }
 const {stroke:S,egg:E,bakeSculpture:finish}=sculpture(skull),jaw=sculpture(chin);
 const eyes=material(lightCol,false),darkEye=material(0x170f1d,false),inner=material(red?0xff7424:0x14dccc,false);
 // Forehead, eye sockets, long nasal bridge, lip ridge, lower jaw and vermilion palate.
 S([[0,0,-1.88,.12],[0,.08,-1.11,1.12,1.15],[0,.03,-.23,1.49,1.34],[0,.05,.64,1.38,1.17],[0,.015,1.43,1.09,.81],[0,-.055,2.17,.89,.58],[0,-.04,2.94,1.02,.57],[0,.012,3.38,.767,.39],[0,.03,3.76,0]],deep,bodyCol,23);
 S([[0,-.49,.2,.08],[0,-.49,1.12,1.21,.19],[0,-.53,2.26,.88,.13],[0,-.47,2.95,1,.16],[0,-.39,3.38,.44,.11],[0,-.36,3.44,0]],deep,copper,16);
 E(0,-.59,1.92,.96,.13,1.31,inkCol);
 jaw.stroke([[0,.11,-.51,.24],[0,-.14,.02,1.04,.43],[0,-.22,.54,.94,.36],[0,-.29,1.36,.82,.24],[0,-.24,2.23,.76,.24],[0,-.16,2.56,.45,.22],[0,-.12,2.67,.01]],deep,yellow,18);
 jaw.egg(0,-.061,1.25,.787,.089,1.22,0x50101c,0xaf2423);
 // Layered central crown. Repeated dark-to-gold plates are independently modeled.
 for(let j=0;j<7;j++){
  let z=2.51-j*.475,y=[.49,.59,.78,1.05,1.25,1.34,1.31][j],w=.21+.038*j;
  S([[0,y-.12,z+.31,0],[0,y,z+.06,w,.122],[0,y+.078,z-.13,w*.91,.159],[0,y+.225,z-.37,.014]],j===5?copper:baseCol,j===5?cream:crest,10);
 }
 S([[0,1.02,.1,.32,.19],[0,1.48,-.38,.51,.22],[0,1.89,-1.34,.31,.19],[0,1.75,-2.22,.28,.11],[0,2.08,-3.13,0]],hairCol,tipCol);
 E(0,1.05,1.14,.26,.38,.21,copper,yellow);
 E(0,1.12,1.27,.173,.238,.128,0x046b77,0x55ffe0);
 for(let side of [-1,1]){
  const F=(coords,...args)=>S(coords.map(v=>[v[0]*side,...v.slice(1)]),...args);
  // Antlers taper into ivory with fluted roots and gently curved branches.
  F([[.73,.79,-.5,.32],[1,1.47,-.94,.256],[1.32,1.94,-1.76,.201],[1.28,2.32,-2.4,.142],[1.51,2.56,-3.14,.105],[1.92,3.78,-3.99,0]],copper,cream,12,[1,0,0],26,.095);
  F([[1.09,1.58,-1.22,.188],[1.68,1.93,-1.42,.141],[1.95,2.37,-1.75,.084],[2.34,3.32,-2.58,0]],yellow,cream);
  F([[1.28,2.14,-2.06,.141],[.99,2.61,-2.16,.108],[.97,3.82,-2.79,0]],yellow,cream);
  F([[1.51,2.57,-3.13,.107],[1.97,2.8,-3.49,.067],[2.36,3.17,-3.86,0]],yellow,cream);
  for(let j=0;j<4;j++)E(side*(.86+.073*j),1.09+j*.127,-.71-j*.116,.316-.022*j,.13,.27-j*.01,copper,j%2?cream:yellow);
  // Curled ears and temple fins.
  F([[1,.33,-.51,.26],[1.66,.72,-.7,.47,.22],[2.19,1.01,-1.09,.27,.18],[2.64,1.58,-1.61,0]],baseCol,crest,12,[0,1,0]);
  F([[1.21,.4,-.24,.06],[1.81,.78,-.47,.21,.08],[2.39,1.29,-1.36,0]],deep,copper,9,[0,1,0]);
  // Swept brows with a gold upper rim; pupil and catchlight remain visible in shadow.
  E(side*.995,.263,1.23,.446,.381,.434,deep,inkCol);
  let eye=ball(skull,eyes,side*1.037,.303,1.395,.376,.166,.319);eye.rotation.z=side*.49;
  ball(skull,inner,side*1.173,.299,1.59,.18,.166,.166);
  ball(skull,darkEye,side*1.24,.31,1.69,.065,.15,.079);
  ball(skull,eyes,side*1.268,.384,1.747,.04,.049,.039);
  F([[.41,.38,1.91,.018],[.702,.49,1.59,.216],[1.26,.751,1.16,.262],[1.7,.88,.61,.158],[2.07,1.23,.1,0]],copper,cream,12);
  F([[.42,.32,1.89,.01],[.86,.58,1.64,.133],[1.34,.86,1.23,.173],[1.81,1.27,.63,.116],[1.95,1.58,.26,0]],crest,tipCol,9);
  F([[.765,.083,1.66,.058],[1.16,.066,1.557,.089],[1.4,.278,1.22,.117],[1.78,.448,.87,0]],copper,yellow);
  for(let j=0;j<4;j++){
   F([[.72+j*.11,-.31+j*.05,1.69-j*.36,.045],[1.03+j*.14,-.25+j*.02,1.39-j*.393,.225,.13],[1.36+j*.14,-.31,1.01-j*.49,.154,.18],[1.7+j*.11,-.11,.77-j*.52,.01]],deep,j%2?bodyCol:crest);
  }
  E(side*.488,.155,3.21,.48,.314,.465,baseCol,crest);
  E(side*.565,.364,3.424,.163,.132,.191,deep,inkCol);
  F([[.225,.34,3.46,.057],[.39,.53,3.36,.108],[.72,.46,3.28,.087],[.9,.27,3.12,.013]],copper,yellow);
  // Fangs arc backwards and upper and lower teeth do not share a rigid pivot.
  for(let j=0;j<6;j++){
   let z=2.96-j*.273,x=.699+.029*j,l=j===1?.804:.181+.155*abs(cos(1.4*j));
   F([[x,-.437,z,j===1?.177:.106],[x+.075,-.58-l*.37,z+.03,j===1?.109:.066],[x+.054,-.53-l,z-.135,.006]],0xbf8147,cream);
   if(j%2===0)jaw.stroke([[side*(x-.05),-.15,z-.72,.12],[side*(x+.014),.126,z-.71,.065],[side*(x+.073),.251,z-.76,0]],yellow,cream)
  }
  // Narrow locks and gilt inlays follow separate splines instead of sitting in a flat texture.
  for(let j=0;j<14;j++){
   let m=j/13,u=1.12-2.21*m,v=1.06-2.04*m,z=-3.6-1.5*wind(j,10),l=sin(m*PI),w=.039+.052*wind(j,3);
   let strip=[[1.1,u,.95,w*.4],[1.62,u*1.04,.18,w*1.12],[2.06+.42*l,u+.64*v,-.83,w],[2.27+.83*l,u+1.09*v+.18*sin(j),-2.24,w*.71],[2.48+1.02*l+.19*cos(j),u+v*1.35+.36*sin(j*.57),z+.38,w*.36],[2.8+.64*l+.35*sin(j),u+v*1.63+.49*sin(j*.57),z-.64,0]];
   F(strip,j%3?copper:bodyCol,j%3===0?tipCol:cream,6,[0,1,0],18);
   if(j%3===0)F(strip.map(([x,y,z,w])=>[x+.16,y+.06,z-.06,w*.34]),yellow,cream,5,[0,1,0],17)
  }
  for(let j=0;j<5;j++){
   let u=j/4;
   F([[.68,-.22+j*.102,2.41,.036],[.95,-.22+j*.12,2.01,.086],[1.19,-.31+j*.118,1.55,.063],[1.54,-.37+j*.145,1.09,.034],[1.89,-.51+j*.19,.72,0]],copper,j%2?cream:tipCol,7,[0,1,0]);
   F([[1.13+u*.24,.84,-.14,.095],[1.55+u*.42,1.09+u*.06,-1.1,.188],[1.84+u*.43,1.33+u*.17,-2.11,.122],[1.83+u*.61,1.6+u*.45,-3.34-.53*u,0]],deep,j%2?bodyCol:tipCol);
  }
  // Two parts of the nose share a black, curved leading pad and raised gold channel.
  F([[.03,.22,3.71,.05],[.33,.27,3.66,.195],[.69,.22,3.52,.214],[.91,.11,3.31,.111],[.95,-.09,3.1,.033]],inkCol,deep,9,[0,1,0]);
  F([[.05,.12,3.769,.027],[.27,.045,3.77,.081],[.62,-.033,3.65,.077],[.914,-.154,3.38,.038],[.99,-.19,2.91,.009]],copper,yellow,8,[0,1,0]);
  F([[0,-.31,3.69,.031],[.53,-.26,3.49,.091],[.95,-.32,3.11,.109],[.99,-.438,2.45,.09],[1.15,-.493,1.58,.103],[1.63,-.39,.92,.08],[1.86,-.176,.6,0]],copper,cream,9,[0,1,0]);
  F([[.36,.47,1.82,.071],[.94,.69,1.64,.17],[1.49,1.08,.99,.141],[1.84,1.37,1.04,.081],[2.26,1.76,.62,0]],yellow,cream);
  F([[.25,.74,1.72,.084],[.55,.99,1.08,.145],[1.074,1.23,.64,.118],[1.41,1.61,.23,0]],deep,yellow);
  // Sideburns are very thin at the ends and curl back into the wind.
  for(let j=0;j<4;j++){
   let u=j*.13;
   F([[.87,-.62,.99,.062],[1.63,-.93-u,.31,.143],[2.11+u,-1.46-u,-.58,.128],[2.21+u,-1.26-u,-1.19,.091],[2.52,-1.19-u,-2.06-u,.051],[2.85+u,-1.66-u,-2.61-u,0]],hairCol,j%2?yellow:tipCol,7)
  }
  jaw.stroke([[side*.28,-.4,2.01,.116],[side*.64,-1.08,1.82,.163],[side*1.16,-1.82,1.036,.113],[side*1.17,-2.48,.16,.08],[side*.81,-2.91,-.36,.06],[side*1.06,-3.26,-.88,0]],crest,cream,8);
  jaw.stroke([[side*.16,-.43,2.01,.11],[side*.32,-1.24,1.73,.149],[side*.27,-2.28,1.06,.106],[side*.49,-2.91,.25,.091],[side*.34,-3.68,-.85,0]],bodyCol,yellow,7);
  // Unequal flame locks curve out and return. Model edges catch the light even at gameplay distance.
  for(let j=0;j<17;j++){
   let u=j/16,X=1.13+.17*sin(j*9),Y=1.12-u*2.18,Z=.5-.102*(j%3),spread=.19+.98*sin(PI*u),slope=1.16-2.47*u;
   let length=2.47+1.73*wind(j,1)+.39*sin(7*u),w=.153+.06*sin(j*1.81);
   let pts=[[X*.77,Y*.76,Z,.14],[X+.42,Y+slope*.34,Z-.64,w*1.43,w],[X+.44+spread*.71,Y+slope*.73,-length*.48,w*1.29,w*.69],[X+.34+spread*.93,Y+slope*.96+.27*sin(1.7*j),-length*.79,w*.61,w*.45],[X+.24+spread+sin(j*3)*.33,Y+slope*1.44+.21*cos(j),-length,0]];
   F(pts,j%3?hairCol:baseCol,j%5===2?yellow:j%3?tipCol:silkCol,7,[0,1,0],13);
   if(!(j%2))F(pts.map(([x,y,z,w])=>[x+.038,y+.034,z+.13,w*.195]),crest,yellow,5,[1,0,0],11);
  }
  for(let j=0;j<6;j++){
   let u=(j+.5)/6;
   jaw.stroke([[side*.47*u,-.27,2.08,.098],[side*.65*u,-.7,1.89,.15],[side*.98*u,-1.38,1.26-u*.27,.124],[side*1.02*u,-1.94+.86*u,.79-.87*u,.068],[side*(.86*u+.28),-2.45+u,.22-u*.71,0]],hairCol,j%3?tipCol:yellow,7);
  }
 }
 finish();jaw.bakeSculpture();
 const feelers=[];
 for(let s of [-1,1]){
  let node=group(skull,s*.83,-.112,3.19),q=sculpture(node);
  for(let j=0;j<2;j++){
   let path=[[0,0,0,.104],[s*.87,.27,.53,.083],[s*2.01,.34,.69,.079],[s*3.13,-.1,.14,.064],[s*3.97,-.59,-1.12,.056],[s*4.18,-.24,-2.41,.047],[s*3.92,.55,-3.71,.036],[s*4.05,1.01,-4.9,.022],[s*4.63,1.63,-5.83,.003]];
   q.stroke(path.map(([x,y,z,w],i)=>[x*(1-j*.12),y-j*i*.108,z,w*(j?.4:1)]),j?tipCol:cream,j?cream:yellow,7,[0,1,0],37);
  }
  q.bakeSculpture();feelers.push(node)
 }
 const paws=[];
 for(let i=0;i<4;i++){
  let s=(i%2)*2-1,hind=i>1?-1:1;
  const joint=group(root),thigh=sculpture(joint),foot=group(joint,s*1.78,-.72,-.82*hind),q=sculpture(foot);
  thigh.stroke([[s*.45,0,.008,.22],[s*.93,-.22,.09*hind,.67],[s*1.23,-.31,-.17*hind,.522],[s*1.67,-.61,-.66*hind,.397],[s*1.78,-.72,-.82*hind,.347]],baseCol,bodyCol,12);
  thigh.egg(s*1.78,-.72,-.82*hind,.33,.33,.35,baseCol,bodyCol);
  for(let j=0;j<4;j++)thigh.stroke([[s*(.97+.15*j),-.16-.066*j,.22-.146*j,.123],[s*(1.31+.16*j),.18-j*.1,-.31-.17*j,.19],[s*(1.67+.21*j),.16-j*.13,-1.46-.18*j,0]],hairCol,j===2?yellow:crest);
  const bent=hind>0?1:-.35;
  q.stroke([[0,0,0,.302],[s*.24,-.49,.29*bent,.389],[s*.37,-.83,.79*bent,.304],[s*.49,-1.17,1.24*bent,.2],[s*.52,-1.37,1.39*bent,.27]],baseCol,crest,12);
  for(let j=0;j<5;j++)q.egg(s*(.27+.045*j),-.66-j*.135,(.49+.177*j)*bent,.294-j*.013,.166,.274,baseCol,j===3?yellow:bodyCol);
  let Z=1.39*bent;
  q.egg(s*.55,-1.36,Z+.081,.48,.26,.381,copper,crest);
  for(let j=-1;j<3;j++){
   let r=(j-.39)*.258,x=.55+r,u=-1.42-.14*abs(r),z=Z+.4-.22*abs(j-.5);
   q.stroke([[s*.55,-1.3,Z,.18],[s*x,u,z,.14],[s*(x+r*.61),u-.08,z+.28,.117],[s*(x+r*.75),u-.24,z+.4,.105]],bodyCol,yellow);
   q.stroke([[s*(x+r*.74),u-.18,z+.36,.121],[s*(x+r*.89),u-.32,z+.55,.083],[s*(x+r*.79),u-.53,z+.54,.044],[s*(x+r*.48),u-.7,z+.4,0]],yellow,cream)
  }
  for(let j=0;j<3;j++)q.stroke([[s*.12,-.17-j*.19,.21*bent,.18],[s*.49,-.24-j*.23,-.52,.143],[s*.71,-.12-j*.29,-1.33-j*.26,0]],hairCol,j===1?yellow:tipCol);
  // Shoulder and hip overlap the torso to avoid a rod-shaped joint at full extension.
  thigh.egg(.85*s,-.19,-.08,.64,.636,1.02,baseCol,bodyCol);
  thigh.egg(1.21*s,-.43,-.31*hind,.539,.51,.698,deep,bodyCol);
  for(let z=0;z<6;z++){
   let a=.04+.151*z;
   thigh.stroke([[s*(.79+a*.415),.22-a*.68,.86-.11*z,.1],[s*(1.18+a*.57),.32-a*.83,.42-.11*z,.214,.21],[s*(1.47+a*.47),.14-a*.86,-.44-.06*z,.183,.16],[s*(1.66+a*.39),.33-a*.92,-1.23-.131*z,.01]],baseCol,z%2?tipCol:yellow,8,[0,1,0]);
  }
  q.egg(s*.16,-.373,bent*.204,.428,.435,.408,baseCol,bodyCol);
  q.egg(s*.529,-1.379,Z+.097,.535,.337,.415,deep,crest);
  for(let h=0;h<3;h++){
   const z=Z-.12+h*.127;
   q.stroke([[.26*s,-1.19,z,.058],[.48*s,-1.38,z+.32,.122],[.65*s,-1.64,z+.39,.072],[.89*s,-1.66,z+.27,.01]],copper,cream,6);
  }
  thigh.bakeSculpture();q.bakeSculpture();paws.push({joint,foot,s})
 }
 // A continuous skin plus individual overlapping scallops. +Z points forward on each segment.
 const N=112,pts=Array.from({length:N+1},()=>V()),frame=pts.map(()=>new T.Quaternion()),rad=new Float32Array(N+1);
 const skinRows=scalesAlong(root,N,red);
 function shellMesh(fin){
  const vs=[],indices=[],cs=[];
  let n=fin?10:7,m=fin?7:8;
  for(let j=0;j<=n;j++){
   let f=j/n,w=fin?pow(max(0,sin(f*PI)),.61):sqrt(max(.000001,1-f**2.3));
   for(let i=0;i<=m;i++){
    let x=i/m*2-1,absX=abs(x);
    if(fin)vs.push(x*w*.132,(-.13+f*.82+.16*sin(PI*f*1.66))*(1-.16*absX),.25-f*1.32+.24*sin(PI*f)+w*(1-absX)*.4);
    else vs.push(x*w,-.019+.105*f-.109*absX*absX*w*w+.031*(1-absX),.51-f*1.217);
    let col=fin?C(hairCol).lerp(C(crest),soft(f*1.55)).lerp(C(yellow),soft((f-.7)*3.5)):C(baseCol).lerp(C(bodyCol),.78*f).lerp(C(crest),f*.24+.12*(1-absX));
    if(!fin&&(j===n-1||((i===0||i===m)&&j>=4)))col.lerp(C(red?0xffb357:0x8afcdb),.66);
    if(fin&&i===Math.floor(m/2))col.lerp(C(cream),.38);
    cs.push(col.r,col.g,col.b);
    if(i&&j){let k=j*(m+1)+i;indices.push(k-m-2,k-m-1,k,k-m-2,k,k-1)}
   }
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.setIndex(indices);geo.computeVertexNormals();
  return geo
 }
 const scaleMaterial=material(0xfff7ed,true,{vertexColors:true,roughness:.29,metalness:.21,emissive:0x200905});
 const scales=batch(root,shellMesh(false),scaleMaterial,13*N),fins=batch(root,shellMesh(true),material(0xffffff,true,{vertexColors:true,roughness:.46,emissive:red?0x47130a:0x093226}),3*N);
 const fan=group(root),tailCarve=sculpture(fan);
 for(let j=0;j<18;j++){
  let k=j*TAU/18,X=1.27*cos(k),Y=1.41*sin(k),d=4.5+2.8*wind(j,3);
  tailCarve.stroke([[0,0,.42,.076],[.36*X,.42*Y,-.96,.127],[X,Y,-2.31,.157],[1.71*X,1.06*Y+.49,-3.47,.109],[1.36*X+.66,1.29*Y+.92,-d,.003]],baseCol,j%2?yellow:tipCol,6)
 }
 for(let i=-7;i<=7;i++){
  let x=i*.303,h=1.715*cos(i*.73),d=-5.8-1.16*cos(i*.43)+.229*abs(i);
  tailCarve.stroke([[0,0,.87,.054],[x*.12,h*.21,.21,.21],[x*.42,h*.54,-1.13,.266,.13],[x*.74,h*.9,-2.94,.176,.096],[x*.91+.6*sin(i),h*1.07+.41,d,0]],hairCol,i%3?crest:yellow,7,[0,1,0],14)
 }
 tailCarve.bakeSculpture();
 const tempR=V(),tempU=V(),tan=V(),m4=new T.Matrix4(),R=V(),pos0=V(),q=new T.Quaternion(),rot=new T.Quaternion(),zd=V(0,0,1);
 const buf=pts.map(()=>V()),distances=new Float32Array(N+1);
 function wave(at,radius,healed=0){
  for(let j=0;j<=N;j++){
   buf[j].copy(at(j/N));if(j)distances[j]=distances[j-1]+buf[j].distanceTo(buf[j-1])
  }
  let length=distances[N],k=1;
  for(let j=0;j<=N;j++){
   let d=length*j/N;
   while(k<N&&distances[k]<d)k++;
   pts[j].lerpVectors(buf[k-1],buf[k],clamp((d-distances[k-1])/max(.000001,distances[k]-distances[k-1])));
  }
  const ds=length/N;
  let si=0,fi=0;
  for(let j=0;j<=N;j++){
   let u=j/N,p=pts[j],r=radius*loongWidth(u);
   rad[j]=r;tan.copy(pts[max(0,j-1)]).sub(pts[min(N,j+1)]);
   if(tan.lengthSq()<.000001)tan.copy(zd);tan.normalize();
   tempR.crossVectors(up,tan);
   if(!j){if(tempR.lengthSq()<.0001)tempR.set(1,0,0);R.copy(tempR).normalize()}
   else if(tempR.lengthSq()>.001){tempR.normalize();if(tempR.dot(R)<0)tempR.negate();R.lerp(tempR,.23)}
   tempU.crossVectors(tan,R).normalize();R.crossVectors(tempU,tan).normalize();
   frame[j].setFromRotationMatrix(m4.makeBasis(R,tempU,tan));
   if(!j||j>N-4)continue;
   for(let i=-6;i<=6;i++){
    let f=(i+.251*(j%2?1:-1))*.374+.068*sin(13*u+i*.44)+.022*cos(1.36*j+i*.36);
    rot.setFromAxisAngle(zd,-f);q.copy(frame[j]).multiply(rot);
    pos0.set(0,r*1.002,0).applyQuaternion(q).add(p);
    setAt(scales,si++,pos0,q,.252*r,r,ds*(1.26+.11*sin(i*.96+j*.89)))
   }
   if(j<5||j%2===0||j%7===0){
    for(let h=-1;h<=1;h++){
     let f=.73*h+.075*sin(t*4+u*13);
     rot.setFromAxisAngle(zd,-f);q.copy(frame[j]).multiply(rot);
     pos0.set(0,r*.979,0).applyQuaternion(q).add(p);
     let w=(h?.68:1.46)*r*(.86+.51*exp(-u*8)+.249*cos(j*.82)+.113*sin(j+h));
     setAt(fins,fi++,pos0,q,r,w,min(r*1.56,ds*3.31))
    }
   }
  }
  scales.count=si;fins.count=fi;scales.instanceMatrix.needsUpdate=fins.instanceMatrix.needsUpdate=true;
  scaleMaterial.emissive.setRGB(red?.028+.089*healed:.003,red?.002+.018*healed:.048,red?.002:.051);
  skinRows(pts,radius,healed,frame);
  skull.position.copy(pts[0]);skull.quaternion.copy(frame[0]);
  skull.rotateX(.086+.099*sin(t*2.41));skull.rotateY(.12*sin(1.56*t));
  skull.scale.setScalar(radius*(red?1.085:.894));
  chin.rotation.x=.119+.218*(.5+.5*sin(t*2.65))+.135*pow(max(0,cos(t*.74)),9);
  feelers.forEach((f,i)=>{f.rotation.x=sin(t*2.4+i)*.149;f.rotation.z=cos(t*1.77+2*i)*.156});
  paws.forEach(({joint,foot,s},i)=>{
   let j=i>=2?63:18;
   joint.position.copy(pts[j]);joint.quaternion.copy(frame[j]);joint.scale.setScalar(rad[j]*(i>1?1.14:1.09));
   let fl=t*2.33+i*2.3;joint.rotateX(.22*cos(fl));joint.rotateY(s*(.14+.25*sin(fl)));joint.rotateZ(.16*s*sin(fl));
   foot.rotation.x=.19+.53*sin(fl+.8);foot.rotation.z=s*(.09+.143*sin(fl))
  });
  fan.position.copy(pts[N-5]);fan.quaternion.copy(frame[N-5]);fan.scale.set(radius*.83,radius*.79,max(.022,ds*1.37));fan.rotateZ(.36*sin(t*3));
 }
 root.visible=false;
 return {root,head:skull,wave,paws}
}
