const jade=material(0x115364),white=material(0xf4faff),ink=material(0x12243d),hair=material(0x121229),gold=material(0xe9b456),cinnabar=material(0xcb2d22),silk=material(0xa2cddd),shine=material(0xffed9d,false),steel=material(0x82dfff),light=material(0xdcffff,false),cyan=material(0x37f7ff,false);
const mount=group(scene),body=group(mount),torso=group(body,0,1.13,0),arms=[],locks=[];
function lathe(p,m,rings,x=0,y=0,z=0){
 let n=24,a=[],idx=[];
 rings.forEach(([y,w,d,Z=0,X=0],k)=>{for(let i=0;i<n;i++){
 let u=i*TAU/n,j=k*n+i,l=k*n+(i+1)%n;
 a.push(X+sin(u)*w,y,Z+cos(u)*d);if(k)idx.push(j-n,l-n,j,j,l-n,l)}});
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,m,x,y,z)
}
function ring(p,m,r,w,...a){return mesh(p,new T.TorusGeometry(r,w,6,80),m,...a)}
function line(p,m,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),16,r,6,false),m)}
function blade(p,k=1){
 let root=group(p);root.scale.set(k,k,k*.93);
 lathe(root,steel,[[-1.7,.001,.001],[-1.32,.119,.034],[.58,.133,.04],[.74,.049,.024]]).rotation.x=PI/2;
 for(let s of [-1,1]){
 line(root,light,[[0,0,-1.7],[.114*s,0,-1.32],[.123*s,0,-.7],[.13*s,0,.55]],.012);
 line(root,gold,[[0,.02,.70],[.19*s,.017,.63],[.36*s,.03,.72],[.47*s,.044,.59]],.039);
 line(root,light,[[0,.05,.687],[.22*s,.05,.67],[.46*s,.055,.59]],.009)}
 for(let s of [-1,1]){
 line(root,jet,[[0,.022,.698],[s*.201,.022,.71],[s*.303,.058,.755],[s*.451,.034,.669]],.029);
 line(root,flax,[[0,.044,.69],[s*.127,.073,.659],[s*.27,.081,.689],[s*.399,.08,.58]],.016);
 line(root,brass,[[0,.049,.67],[s*.077,.054,.487],[s*.037,.056,.341],[0,.051,.284]],.009)
}
ball(root,brass,0,.049,.661,.117,.043,.146);
stone(root,brightJade,0,.095,.657,.071,.037,.116);

 box(root,cyan,0,.032,-.38,.036,.023,2.04);box(root,ink,0,0,1.02,.084,.084,.71);
 for(let j=0;j<9;j++)box(root,gold,0,0,.75+j*.078,.09,.09,.019);
 ball(root,gold,0,0,1.42,.097,.064,.084);ball(root,cyan,0,.045,.66,.084,.048,.091);glow(root,0x1fffe0,0,0,.4,1.6,.47);return root
}



// The sword master's garments use sewn UV surfaces. The hems and hair follow the
// pose in the rider frame so that leaning forward does not drag the skirt through the legs.
const black=material(0x101b2e),skin=material(0xffcea9),jet=material(0x123c53),flax=material(0xffdc87),hairL=material(0x33354c),wrists=[],forearms=[],pendants=[],knees=[];
const brightJade=material(0x24d6d7,true,{emissive:0x087c91}),brass=material(0xffc15a,true,{metalness:.21,roughness:.31,emissive:0x925022}),lunar=material(0xffedb6,true,{emissive:0x88571d}),seaSilk=material(0x123750),twilight=material(0x315279);

function band(p,m,y,w,d,h=.014,z=0){return lathe(p,m,[[y,w,d,z],[y+h,w,d,z]])}
function limb(p,m,a,b,r1,r2){
 let delta=b.clone().sub(a),len=delta.length(),o=mesh(p,new T.CylinderGeometry(r2,r1,len,14),m);
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o
}
function stitched(p,m,n,h,place,animate=false){
 const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array((n+1)*(h+1)*3),3),uv=[],idx=[];
 for(let j=0;j<=h;j++)for(let k=0;k<=n;k++){
  uv.push(k/n,1-j/h);let i=j*(n+1)+k;
  if(k<n&&j<h)idx.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2)
 }
 g.setAttribute('position',a);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const o=mesh(p,g,m);
 function update(...args){
  let i=0;
  for(let j=0;j<=h;j++)for(let k=0;k<=n;k++){
   const pt=place(k/n,j/h,...args);a.setXYZ(i++,pt[0],pt[1],pt[2])
  }
  a.needsUpdate=true;g.computeVertexNormals()
 }
 if(animate){a.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;locks.push(update)}else update();
 return o
}
// Embroidered satin, damask and lacquer trim, all drawn locally.
function thread(mode){
 const map=tex(768,(c,n)=>{
 c.scale(1.5,1.5);let dark=mode===1,red=mode===2,sleeve=mode===3;
 let fill=c.createLinearGradient(0,0,0,512);
 let palette=red?['#650919','#b51017','#ff4024','#c51026','#841025']:dark?['#0a1529','#1c3353','#144160','#08657a','#0d2845']:['#b4cfdf','#fffefa','#f6fbff','#b0e6ed','#307e9c'];
 palette.forEach((col,i)=>fill.addColorStop([0,.3,.66,.89,1][i],col));c.fillStyle=fill;c.fillRect(0,0,512,512);
 function path(d,col,w=1,f=false){let p=new Path2D(d);c.fillStyle=c.strokeStyle=col;c.lineWidth=w;if(f)c.fill(p);else c.stroke(p)}
 c.lineJoin='round';
 if(!red){
 // broken, curving cloud filaments and a stylised feather in each corner
 for(let j=0;j<7;j++)for(let i=0;i<4;i++){
 c.save();c.translate((i-.38*(j%2))*151,j*77+4);c.scale(.62,.43);path('M-5 112 Q104 108 67 69 C43 45 23 92 61 82 C7 122 1 28 74 43 C100 -4 187 11 157 55 C133 82 95 28 139 36 M141 63 Q189 38 215 94 Q206 78 183 91',dark?'#a3e9eb35':'#5295b037',2.6);c.restore()}
 for(let s of [0,1]){
 c.save();if(s){c.translate(512,0);c.scale(-1,1)}
 path('M12 486 C210 444 66 262 249 136 Q87 203 69 336 Q33 414 12 409Z',dark?'#9ce6db49':'#3086a28c',1,true);
 for(let i=0;i<7;i++){
 c.save();c.translate(49,435-i*25);c.rotate(-i*.07);
 path('M0 0 Q116 -47 146 -129 Q106 -71 43 -59 Q15 -50 0 0',dark?'#69d0d97c':'#f8ffffaa',1,true);
 path('M0 0 Q98 -52 141 -123 Q92 -64 43 -59 Q15 -50 0 0','#ffcf73',2.6);c.restore()}
 path('M5 438 C147 408 15 295 97 244 C174 193 168 285 116 276 Q93 263 128 252 M14 417 Q38 340 31 294 C-8 187 156 203 106 109 Q91 84 76 130','#f5bd60',4);
 path('M2 468 C146 438 53 285 206 184 M9 439 C97 363 8 225 174 189','#ffedb9',3);
 c.restore()}
 }
 if(!sleeve)for(let x of [0,512]){
  c.fillStyle=red?'#85131f':'#112a46';c.fillRect(x-19,0,38,512);c.fillStyle='#feb856';c.fillRect(x-7,0,14,512);c.fillStyle='#ffe1a2';c.fillRect(x===0?19:489,0,4,512);
 }
 if(!red){
 for(let [y,h,k] of [[457,55,'#11243c'],[453,5,'#ba7134'],[458,4,'#ffedba'],[465,3,'#ffb452'],[494,9,'#0c6b81'],[501,9,'#ffd689']]){c.fillStyle=k;c.fillRect(0,y,512,h)}
 for(let x=0;x<512;x+=32){c.save();c.translate(x,481);path('M-16 0 L0 10 16 0 0 -10 Z','#d5ac68',2);path('M-6 0 L0 5 6 0 0 -5 Z','#6ef9f9',2,true);c.restore()}
 }else{
 for(let x of [50,456]){c.fillStyle='#ffad42';c.fillRect(x,0,6,512)}
 for(let i=0;i<9;i++){c.save();c.translate(256,473-48*i);c.scale(1-i*.06,.38);path('M-187 48 Q-86 41 0 -42 Q67 28 187 48 Q73 35 0 35 Z','#ffce5cb0',1,true);c.restore()}
 }
 });
 map.anisotropy=4;
 return material(0xffffff,true,{map,roughness:.69,emissiveMap:map,emissive:0x454145})
}
const brocade=thread(0),damask=thread(1),streamer=thread(2),sleeveSilk=thread(3);
function cut(p,m,profile,fold=0,stretch=0){
 const curve=new T.CatmullRomCurve3(profile.map(([y,w,d])=>V(y,w,d)),false,'catmullrom',.34);
 const offset=new T.CatmullRomCurve3(profile.map(v=>V(v[3]||0,v[4]||0,0)),false,'catmullrom',.34);
 return stitched(p,m,48,25,(u,v)=>{
 let q=curve.getPoint(v),b=offset.getPoint(v),a=u*TAU-PI,r=1+fold*(.3+.7*v)*sin(9*a+2*v+.45*sin(a*2));
 return [q.y*sin(a)*r+b.y,q.x-stretch*v*v*(.5+.5*cos(a))*min(1,3*v),b.x+q.z*cos(a)*r]})
}
function plume(p,m,pts,w,d){
 let c=new T.CatmullRomCurve3(pts.map(q=>V(...q)));
 return stitched(p,m,12,16,(u,v)=>{
 let a=c.getPoint(v),dir=c.getTangent(v),right=dir.clone().cross(V(0,0,1));
 if(right.length()<.04)right=V(1,0,0);else right.normalize();
 let top=right.clone().cross(dir).normalize(),s=(.19+.81*sin(PI*v**.75))*(1-v**5)+.002;
 return a.addScaledVector(right,w*s*sin(u*TAU)).addScaledVector(top,d*s*cos(u*TAU)).toArray()})
}
function stone(p,m,x,y,z,w,h,d){
 let q=mesh(p,new T.OctahedronGeometry(1),m,x,y,z);q.scale.set(w,h,d);return q
}
for(let s of [-1,1]){
 let z=.287*s,x=s*.035;
 let boot=group(body,x,.11,z-.022);boot.rotation.y=-s*.26;
 cut(boot,black,[[.23,.065,.074,.009],[.146,.055,.072,.016],[.085,.061,.079,.014],[.042,.066,.146,-.05],[.009,.064,.154,-.051]]);
 ball(boot,jet,0,.022,-.081,.06,.033,.144);
 ball(boot,brass,0,-.003,-.057,.067,.01,.162);
 for(let i=0;i<3;i++)band(boot,i==1?jade:brass,.112+i*.038,.063,.082,.012,.01);
 let calf=limb(body,ink,V(x,.23,z),V(x,.644,z-.073),.057,.082);
 let thigh=limb(body,black,V(x,.644,z-.073),V(s*.086,1.14,0),.087,.12);
 thigh.visible=false; // covered by the continuous robe from belt to shin
 knees.push({s,x,z,calf,thigh})
}
cut(torso,sleeveSilk,[[.56,.088,.084],[.509,.162,.128],[.449,.234,.137],[.339,.203,.135],[.235,.175,.123],[.073,.149,.109],[-.042,.156,.12],[-.066,.149,.112]],.021);
cut(torso,seaSilk,[[.543,.127,.122],[.49,.23,.161],[.46,.248,.162],[.425,.245,.162],[.38,.222,.161]]);
cut(torso,black,[[.111,.159,.122],[.07,.154,.121],[.008,.16,.128],[-.046,.17,.14]]);
for(let [y,w,d,col,h] of [[.108,.164,.128,brass,.01],[.088,.163,.126,lunar,.005],[.015,.166,.132,cinnabar,.037],[-.043,.177,.146,brass,.011],[-.023,.172,.14,lunar,.005]])band(torso,col,y,w,d,h);
cut(torso,skin,[[.669,.062,.065],[.59,.066,.064],[.5,.078,.078]]);
cut(torso,white,[[.605,.094,.094],[.541,.118,.112],[.5,.142,.124]]);
band(torso,brass,.593,.098,.098,.012);
const head=group(torso,0,.719,-.02);
cut(head,skin,[[.126,.063,.069,0],[.076,.104,.105,.009],[.006,.102,.117,.004],[-.048,.092,.107,-.003],[-.102,.062,.076,-.022],[-.13,.029,.032,-.045],[-.134,0,0,-.055]]);
cut(head,hair,[[.166,.014,.014,.026],[.152,.068,.068,.022],[.113,.11,.107,.018],[.062,.122,.122,.028],[.013,.124,.093,.059],[-.058,.111,.084,.069],[-.115,.074,.053,.076]]);
plume(head,skin,[[0,.026,-.106],[0,-.045,-.128],[0,-.054,-.107]],.013,.013);
line(head,material(0xb76b65),[[-.024,-.078,-.098],[0,-.079,-.104],[.024,-.078,-.098]],.0028);
for(let s of [-1,1]){
 ball(head,skin,.102*s,-.025,.009,.017,.037,.021);
 ball(head,brass,.112*s,-.055,.005,.009,.009,.009);stone(head,brightJade,.114*s,-.074,.008,.008,.019,.008);
 let eye=group(head,.047*s,-.012,-.095);eye.rotation.y=-s*.42;
 ball(eye,white,0,0,-.006,.025,.0064,.005);
 ball(eye,ink,0,0,-.01,.007,.007,.004);
 line(eye,hair,[[-.022*s,.004,-.005],[.001*s,.008,-.012],[.032*s,.009,-.003]],.0025);
 plume(eye,hair,[[-.029*s,.021,-.009],[.004*s,.03,-.013],[.041*s,.039,0]],.005,.004);
 for(let k=0;k<9;k++)plume(head,k%4?hair:hairL,[[.02*s,.127+k*.004,.035],[s*(.085+.002*k),.101,-.061+.018*k],[s*(.115+.001*k),.045,-.044+k*.02],[s*.072,-.113,.127]],.024,.011);
 for(let k=0;k<3;k++)plume(head,k===0?hairL:hair,[[s*(.005+.015*k),.126,-.071],[s*(.07+.01*k),.066,-.103+.013*k],[s*(.103+.009*k),-.034,-.066+k*.015],[s*(.106+.015*k),-.149,-.017+k*.025],[s*(.132+.018*k),-.219-.049*k,.093+.055*k]],.018,.007);
}
ball(head,hair,0,.166,.061,.066,.088,.074);
band(head,brass,.148,.079,.081,.044,.061);
band(head,lunar,.157,.08,.082,.009,.061);
for(let s of [-1,1]){
 for(let i=0;i<3;i++){
 let pts=[[0,.156,.141],[s*(.043+i*.014),.178,.124],[s*(.047+.022*i),.28-i*.03,.078],[s*(.059+.045*i),.34-i*.062,.064]];
 plume(head,i===1?brass:lunar,pts,.019,.012);
 }
 line(head,brass,[[0,.15,.139],[.089*s,.174,.138],[.162*s,.177,.142]],.006);
 stone(head,lunar,s*.154,.178,.142,.034,.011,.011);
}
stone(head,brass,0,.218,.134,.04,.1,.022);stone(head,brightJade,0,.216,.158,.022,.065,.013);

for(let s of [-1,1]){
 // crossed lapels and a wing-shaped mantle fitted to the shoulders
 for(let [j,m] of [jet,brass,white].entries()){
 let u=j*.014;
 let pts=[[s*(.084+u),.565,-.091],[s*(.118+u),.461,-.142],[s*(.072+u),.364,-.165],[-s*(.128-u),.176,-.091]];
 plume(torso,m,pts.map(([x,y,z])=>[x,y,z-j*.011]),[.033,.012,.008][j],.014)
 }
 for(let i=0;i<4;i++){
 let z=.149+i*.006,y=.28+.04*i;
 let spine=[[0,y,z],[s*.106,y+.066,z-.004],[s*.196,y+.117,z-.036],[s*(.302+.011*i),.402+i*.045,.05]];
 plume(torso,i%2?jet:ink,spine,.05,.018);
 line(torso,i%2?lunar:brass,spine.map(([x,y,z])=>[x,y-.019,z+.017]),.007);
 }
 for(let j=0;j<3;j++){
 let a=.425+j*.034;
 plume(torso,j==2?flax:brass,[[.083*s,a,.135],[.165*s,a+.008,.152],[.204*s,a+.034,.126],[s*(.29-.024*j),a+.105,.07]],.021,.009)
 }
 line(torso,brass,[[.025*s,.046,.143],[.099*s,.077,.125],[.161*s,.053,.059]],.006);
 let pendant=group(torso,s*.153,-.027,.077);pendants.push(pendant);
 line(pendant,brass,[[0,0,0],[.042*s,-.074,.099],[.055*s,-.177,.15]],.005);
 ring(pendant,brass,.036,.006,.055*s,-.2,.161);stone(pendant,brightJade,.055*s,-.2,.161,.02,.036,.019);
 for(let i=0;i<7;i++)plume(pendant,i%3?cinnabar:brass,[[s*.055,-.231,.159],[s*.063,-.298,.19],[s*(.044+i*.009),-.37-i*.005,.278]],.005,.006);
 let arm=group(torso,s*.218,.438,0);arms.push(arm);
 cut(arm,sleeveSilk,[[.031,.018,.052],[.014,.051,.055],[-.055,.079,.096],[-.14,.088,.117,.012],[-.255,.084,.131,.031],[-.347,.076,.111,.028],[-.393,.068,.093,.018]],.057);
 for(let j=0;j<3;j++){
  let y=-.139+.055*j;
  cut(arm,j===1?jade:jet,[[y+.112,.092,.102,0],[y+.068,.112,.121,.004],[y+.037,.125,.128,.004],[y+.021,.128,.134,.011]],.01,.004);
  cut(arm,brass,[[y+.033,.127,.131,.009],[y+.022,.129,.136,.012]],.01,.004)
 }
 stone(arm,lunar,0,-.033,.157,.044,.074,.017);stone(arm,brightJade,0,-.032,.172,.025,.051,.016);
 let elbow=group(arm,0,-.317,0);forearms.push(elbow);
 cut(elbow,sleeveSilk,[[.028,.075,.099,.02],[-.049,.092,.139,.065],[-.148,.1,.22,.124],[-.221,.115,.247,.15],[-.259,.135,.284,.175],[-.293,.146,.301,.19],[-.312,.15,.316,.199],[-.329,.151,.318,.199]],.057,.017);
 cut(elbow,jet,[[-.328,.151,.318,.199],[-.346,.15,.316,.197],[-.345,.138,.296,.188],[-.329,.123,.27,.18],[-.31,.084,.172,.103],[-.305,.052,.052,.01]],.057,.017);
 cut(elbow,black,[[-.281,.051,.057,.01],[-.371,.043,.05,.0]]);
 band(elbow,brass,-.373,.051,.056,.02);
 let hand=group(elbow,0,-.366,-.008);wrists.push(hand);
 ball(hand,skin,0,-.048,0,.036,.061,.046);
 for(let j=0;j<4;j++){
  let X=s*(j-1.5)*.018,l=[.079,.09,.062,.05][j];
  line(hand,skin,[[X,-.077,0],[X*1.056,-.078-l*.55,j<2?.003:-.012],[X*1.16,-.079-l,j<2?0:-.046]],.0094)
 }
 line(hand,skin,[[s*.028,-.033,-.011],[s*.046,-.069,-.029],[s*.029,-.092,-.049]],.012)
}
stone(torso,brass,0,.321,.177,.08,.137,.039);stone(torso,jet,0,.325,.21,.057,.1,.024);stone(torso,brightJade,0,.324,.235,.023,.067,.012);
ring(torso,brass,.047,.009,0,.033,.139);stone(torso,lunar,0,.031,.148,.066,.071,.024);stone(torso,brightJade,0,.031,.17,.038,.044,.017);
// The knee moves forward during a dive. Fit the apron to its swept volume.
stitched(body,sleeveSilk,56,30,(u,v,t,vel,lean,lift)=>{
 let a=u*TAU-PI, c=cos(a),s=sin(a),q=pin(a,-.012,.161,.124);
 let k=soft(v*1.69),hem=soft((v-.61)*2.6),rise=torso.position.y-.043;
 let front=.134+(.441+.213*vel)*(.58*k+.42*min(1,1.72*v))-.095*hem, back=.116+.307*k+.028*hem;
 let width=.159+.095*v+.014*v*sin(9*a+v+sin(t));
 let dz=c*(c>0?back:front),dy=-v*(.819-.102*vel*vel)+.014*v*sin(5*a+t);
 return [mix(q.x,s*width,soft(v*3)),mix(q.y,rise,soft(v*4))+dy,mix(q.z,dz,soft(v*6))+.082*vel*hem]
},true);
// Overlapping panels hung from a closed, animated inner robe.
let windage=0,windYaw=0,bindHair=new T.Matrix4();
const anchorPt=V();
function pin(a,y,r,d,m=torso.matrix){
 return anchorPt.set(r*sin(a),y,d*cos(a)).applyMatrix4(m)
}
for(let [start,arc,len,width,style,order,side] of [
 
 
 [-1.892,1.4,1.015,.476,brocade,2,-1],[.492,1.4,1.015,.476,brocade,2,1],
 [-1.19,1.175,1.078,.506,brocade,3,-1],[.015,1.175,1.078,.506,brocade,3,1],
 [-.314,.628,.87,.55,damask,4,0]]){
 stitched(body,style,order===0?68:26,25,(u,v,t,vel,lean,lift)=>{
  let a=start+arc*u,edge=2*u-1,b=sin(PI*v),v2=v*v,yaw=windYaw*soft(v);
  let phase=t*3.25-5.5*v+side*.48+order*.1;
  let q=pin(a,-.021,.159+.004*order,.119+.004*order);
  let r=mix(.148+order*.012,width,pow(v,.83))+.009*sin(13*a+v*2+sin(phase)*v)*(.13+v)+.022*b;
  let av=a+torso.rotation.y*(1-v)+side*(order===3?.19:.075)*v+sin(phase)*v*.061;
  let h=len*v*(1-(order===0?0:.16*edge**2*v));
  let fold=sin(phase+.94*a),lifted=.08*v2*fold+.019*b*sin(a*5-2*v);
  let drift=(.079*sin(phase-.6)-yaw*.53)*v2;
  return [mix(q.x,sin(av)*r,soft(v*3))+drift+side*.075*v,
   q.y-h*(.942-.36*windage)+lifted+.033*v2*windage,
   mix(q.z,(.13+order*.023+.267*v)*cos(av),soft(v*3))+.091*b+h*(.19+.804*windage)+order*.026*v+.033*v2*fold]
 },true)
}
// Streamers with real curved cross sections and a split, pointed tail.
for(let j=0;j<3;j++){
 let s=j===2?-1:1;
 stitched(body,streamer,8,40,(u,v,t,vel,lean,lift)=>{
 let r=2*u-1,q=pin(s*(j===2?1.01:.68),j===2?.008:.488,j===2?.173:.14,.158);
 let f=v*(1-.024*(r*s+1)*v),wave=t*(3.47+.56*windage)-f*7.73+.76*j;
 let w=[.068,.029,.035][j]*(.65+.4*sin(v*PI)),twist=-.08+.7*sin(wave-.68);
 return [q.x+s*f*([1.31,1.12,1.02][j]-.25*windage)+.082*v*sin(wave*.81)-.6*windYaw*v*v+w*r*sin(twist),
 q.y+f*([-.29,-.51,-.405][j]+.282*windage)+.217*sin(wave)*f+.104*sin(PI*v)+w*r*cos(twist),
 q.z+(.91+.71*windage+.17*j)*f+.12*v*sin(wave+1.39)+.94*r*w*cos(twist)-.021*r*r]
 },true)
}
const lacquer=tex(512,(c,n)=>{
 c.fillStyle='#111023';c.fillRect(0,0,n,n);
 for(let i=0;i<432;i++){let x=i*n/432;c.fillStyle=['#4d4d6c','#262132','#11121f','#242238','#171a2d','#101221','#3b3447'][i%7];c.fillRect(x,0,1,n)}
 const f=c.createLinearGradient(0,0,0,n);for(let [p,col] of [[0,'#01011095'],[.18,'#797fa44a'],[.3,'#0c0b1e70'],[.59,'#61537531'],[.79,'#0b0a2365'],[1,'#44394c45']])f.addColorStop(p,col);
 c.fillStyle=f;c.fillRect(0,0,n,n)
});
const tress=material(0xffffff,true,{map:lacquer,roughness:.62});
for(let i=0;i<17;i++){
 let a=i*2.4,off=i/17,len=.83+.34*abs(sin(a*1.8)),w=i<6?.047:i<11?.031:.012;
 stitched(body,tress,10,30,(u,v,t,vel,lean,lift)=>{
 let root=pin(a,.009+.036*cos(a),.076,.021,bindHair);
 let phase=t*3.4-v*6.13+off*.57,ang=u*TAU+v*1.43;
 let sway=.135*v*sin(phase)-.49*v*v*windYaw,rad=(.034+.047*sin(PI*v)+.134*v*v);
 let r=w*(1-.96*v**2.64)*(.8+.3*sin(PI*v));
 let pull=.56+.55*windage;
 return [root.x+sway+.03*sin(4*v)-.419*v*v+rad*sin(a)*v+r*sin(ang),
 root.y-v*len*(.94-.48*windage)+v*v*(.12*cos(phase)+.137*sin(a))+.052*sin(PI*v)+r*.54*cos(ang),
 root.z+v*len*pull+.087*sin(PI*v)+.11*v*cos(a)+r*cos(ang)]
 },true)
}
const sword=blade(body,.966);sword.position.y=.044;
const escorts=[-1,1].map(s=>{let b=blade(mount,.43);glow(b,0x5deeff,0,0,0,1.4);return b});
let lagTurn=0,lagV=0;
function pose(t,v,lean,lift,cast,spell=0,age=0,dt=.016){
 lagTurn=mix(lagTurn,lean,1-exp(-dt*6));lagV=mix(lagV,v,1-exp(-dt*5));
 let dip=.136*v*v+.061*cast;
 body.rotation.z=-lean*.52;body.rotation.x=lift*.29;body.position.y=.032*sin(t*2.64);
 torso.position.set(0,1.137-dip,.061*v);torso.rotation.x=-.013-.56*v+.17*cast+.017*sin(2*t);torso.rotation.z=-lean*.19;
 torso.rotation.y=.18+.123*v+cast*(spell%2?-.35:.35)*sin(age*3.1);
 head.rotation.x=.42*v-.11*cast;head.rotation.y=-torso.rotation.y-.37*lean;
 for(let {s,x,z,calf,thigh} of knees){
 let knee=V(x,.644-dip*.51,z-.066-.231*v),foot=V(x,.23,z),hip=V(s*.086,1.14-dip,.061*v);
 for(let [o,a,b,l] of [[calf,foot,knee,.42],[thigh,knee,hip,.54]]){o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b)/l;o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}}
 arms.forEach((o,i)=>{
 let s=i?1:-1,reach=[0,1.28,2.48,1.52,1.01,.39,2.66][spell],left=[0,.32,.66,1.53,1.94,.41,2.31][spell],snap=soft((age-.49)*3);
 o.rotation.z=s*mix((i?.41:.27)+.474*v+.061*sin(t*1.8+i),i?reach:left,cast);
 o.rotation.x=mix((i?-.19:.093)-.64*v,.32+snap*(spell==5?-1.26:i?.85:-.16),cast);
 forearms[i].rotation.x=(i?.27:.64)+.16*v+cast*(i?.83:.42)*(.95-.56*snap);
 forearms[i].rotation.z=-s*(.113+cast*(spell%2?.29:.51)*(1-snap));
 wrists[i].rotation.x=cast*(i?.64:-.24);pendants[i].rotation.x=-v*.75-.28*sin(t*3.1+i)-.21;
 pendants[i].rotation.z=.21*s-lean*.73;
 let b=escorts[i];b.position.set(s*(1.24+.14*cos(t*1.94+i)),.68+.22*sin(t*2+i*2.3),.33+.17*sin(t*1.5+i));b.rotation.set(.43-.36*v,-s*.135+lean*.16,s*.45+t*.95)
 });
 torso.updateMatrix();head.updateMatrix();bindHair.multiplyMatrices(torso.matrix,head.matrix).multiply(new T.Matrix4().makeTranslation(0,.012,.112));
 windage=lagV;windYaw=lagTurn;
 for(let fn of locks)fn(t,v,lean,lift)
}

function trail(p,n,col,width){
 let g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(n*6),3),f=[],c=[],hist=[];
 for(let i=0;i<n;i++){
 let k=(1-i/n)**2;for(let j=0;j<2;j++)c.push(k,k,k);
 if(i){let j=i*2;f.push(j-2,j-1,j,j-1,j,j+1)}hist.push(V())}
 g.setAttribute('position',a);g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(f);
 let o=mesh(p,g,material(col,false,{vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));o.frustumCulled=false;
 // Suppress the tail when a steep dive puts it between the camera and rider.
 // Multiply alpha using view depth, so the visible length is independent of FOV.
 o.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'float viewDepth=1.0/max(gl_FragCoord.w,.0001);\n diffuseColor.a*=smoothstep(1.82,4.33,viewDepth);\n #include <opaque_fragment>');
 };
 return (v,dir,scale)=>{o.material.opacity=width>.09?1-soft((-pitch-.25)/.32):.89;if(hist[0].distanceTo(v)>7)hist.forEach(x=>x.copy(v));hist.unshift(hist.pop().copy(v));hist.forEach((x,i)=>{for(let j=0;j<2;j++){let w=width*scale*(1-i/n)*(j?1:-1);a.setXYZ(2*i+j,x.x+w*dir.x,x.y+w*dir.y,x.z+w*dir.z)}});a.needsUpdate=true}
}
let wakes=[trail(scene,33,0x75ffff,.105),trail(scene,28,0x81ffff,.04),trail(scene,28,0x81ffff,.04)];


