"use strict";
// 晨岚、雷云、龙池和天门共享光向。坐标始终在场景中，转向时日轮不跟着相机走。
const lightUniforms={
 season:{value:new THREE.Vector4(1,0,0,0)},solar:{value:new THREE.Vector3(.36,.194,-1).normalize()},
 sourceLight:{value:new THREE.Vector4()},sourceRGB:{value:new THREE.Vector3()}
};
const weatherGLSL=`
uniform vec4 season,sourceLight;
uniform vec3 solar,sourceRGB;
vec3 spellBounce(vec3 P){
 vec3 delta=sourceLight.xyz-P;
 float d=dot(delta,delta);
 return sourceRGB*sourceLight.w*(1.-smoothstep(25.,6730.,d))/(1.+d*.0014);
}
float sunshine(vec3 direction){
 return max(0.,dot(normalize(direction),solar));
}
vec3 fogSky(float altitude,float angle,float n){
 float first=season.x,after=season.y,gate=season.z;
 float warm=max(first,gate);
 vec3 mist=mix(vec3(.644,.828,.901),vec3(.986,.693,.426),.69*warm);
 mist=mix(mist,vec3(.953,.635,.513),.49*after);
 mist+=vec3(.19,.114,.063)*pow(angle,9.);
 vec3 base=mix(vec3(.079,.438,.65),vec3(.154,.402,.583),first);
 base=mix(base,vec3(.039,.312,.502),after);
 base=mix(base,vec3(.412,.318,.513),gate);
 vec3 air=mix(mist,base,smoothstep(-.072,.347,altitude));
 air=mix(air,vec3(.024,.105,.221),smoothstep(.29,.91,altitude));
 air=mix(air,mix(vec3(.318,.324,.541),vec3(.038,.076,.205),smoothstep(-.106,.294,altitude)),storm);
 return air;
}
`;
const horizonGLSL=`
 vec3 d=normalize(wp-cameraPosition);
 float alt=d.y,sd=sunshine(d),radius=length(solar-d);
 vec3 clear=fogSky(alt,sd,0.);
 float golden=max(season.x,season.z),angle=atan(d.x,-d.z);
 vec2 motion=vec2(u*.0026,0.)+cameraPosition.xz*.000038;
 vec2 p=d.xz/(abs(alt)*.83+.128)*.149+motion;
 vec2 belt=vec2(d.x*.48+d.z*.31,alt*.93)+motion*.69;
 vec4 field=texture2D(grain,p*.52);
 vec3 w=texture2D(grain,p*.918+field.zy*.13).rgb;
 vec4 f=texture2D(grain,p*2.25-w.xz*.148);
 vec3 fine=texture2D(grain,p*5.61+field.xy*.43).rgb;
 float wave=texture2D(grain,belt*vec2(1.85,5.3)+.133*field.rg).r;
 float density=.32*field.b+.28*w.x+.193*f.b+.148*fine.r+.161*wave;
 float cloudshape=density+.044*wave+.102*sin(d.z*5.7+d.x*4.1+.14)-.117*exp(-radius*4.9);
 float cover=smoothstep(.505,.665,cloudshape)*smoothstep(-.02,.19,alt);
 float filaments=smoothstep(.384,.881,wave)*smoothstep(.028,.255,alt);
 float edge=smoothstep(.48,.606,cloudshape)*(1.-smoothstep(.58,.692,cloudshape));
 vec3 shadow=mix(vec3(.29,.47,.645),vec3(.493,.448,.602),golden);
 vec3 topColor=mix(vec3(.993,.969,.862),vec3(1.,.691,.371),golden);
 vec3 cloud=mix(topColor,shadow,smoothstep(.576,.813,cloudshape));
 cloud+=vec3(.265,.183,.097)*edge*(.24+.76*sd);
 vec3 day=mix(clear,cloud,cover*.975);
 day+=filaments*vec3(.132,.108,.075)+vec3(1.,.621,.262)*pow(sd,9.)*.238;
 vec3 tint=mix(vec3(1.,.77,.433),vec3(1.,.544,.214),golden);
 day+=tint*(.201*exp(-radius*4.8)+.53*exp(-radius*18.1))*(1.-cover*.78);
 float pupil=.029+.013*golden;
 day=mix(day,vec3(1.,.621,.237),(.45+.13*golden)*exp(-radius*8.3));
 day=mix(day,vec3(1.,.997,.813),(1.-smoothstep(pupil-.0015,pupil+.0015,radius))*(1.-cover*.94));
 float prong=noise(vec2(atan(d.y-solar.y,d.x-solar.x)*19.,u*.1));
 day+=tint*prong*.132*exp(-radius*3.23)*(1.-cover*.66);
 vec2 centre=vec2(.12,-.55),warp=p-centre;
 float turn=storm*(.094*u+1.93/(1.+dot(warp,warp)));
 vec2 swirl=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*warp;
 vec4 anvil=texture2D(grain,swirl*.81+motion);
 float turbulence=texture2D(grain,swirl*1.72+anvil.bg*.231).g;
 float front=.26*turbulence+.37*anvil.r+.27*wave+.22*f.b;
 vec3 night=mix(vec3(.034,.054,.161),vec3(.357,.343,.564),1.-smoothstep(.26,.57,front));
 night+=vec3(.24,.123,.183)*exp(-9.*abs(alt-.044))*sd;
 night+=vec3(.315,.445,.751)*season.w*(.22+.78*pow(sd,6.))*(1.-smoothstep(.37,.72,front));
 night+=vec3(.081,.099,.174)*smoothstep(.72,.968,anvil.g*turbulence+.14);
 float thread=.5+.5*cos(18.*d.x+7.2*d.z+u*.17);
 float band=abs(alt-(.124+.038*sin(d.x*5.8+u*.16)+.023*anvil.y+.013*cos(d.x*15.+u*.32)));
 night+=mix(vec3(.293,.114,.457),vec3(.036,.435,.561),thread)*exp(-28.*band)*(.27+.314*turbulence)*(.42+.61*season.w);
 vec2 sc=vec2(angle,alt)*116.;
 float pt=length(fract(sc)-.45-.25*(vec2(hash(floor(sc)),hash(floor(sc)+8.))-.5));
 float stars=step(.973,hash(floor(sc)+39.))*(1.-smoothstep(.0,.142,pt));
 night+=vec3(.471,.74,1.)*stars*smoothstep(.035,.113,alt);
 vec3 sky=mix(day,night,storm);
 sky=mix(fogSky(0.,sd,0.)+dawn*vec3(.114,.051,.016),sky,smoothstep(-.047,.095,alt));
 gl_FragColor=vec4(sky,1.);
`;
const summitGLSL=`
 vec3 d=wp-cameraPosition;
 float r=length(d.xz),h=d.y/r;
 vec3 norm=normalize(cross(dFdx(wp),dFdy(wp)));
 vec2 loc=wp.xz*.00061+wp.y*vec2(.00036,.00017);
 vec3 g=texture2D(grain,loc).rgb;
 float ridge=texture2D(grain,loc*4.7+g.xy*.13).r;
 float sun=sunshine(d),back=pow(sun,13.);
 float dist=smoothstep(1470.,3440.,r),lit=clamp(dot(norm,normalize(vec3(.86,.49,-.61))),0.,1.);
 float warm=max(season.x,season.z);
 vec3 cool=mix(vec3(.106,.262,.371),vec3(.337,.286,.393),.76*warm);
 vec3 stone=mix(cool,vec3(.531,.594,.664),lit*(.43+.49*g.b));
 float snow=smoothstep(.4,.846,norm.y*.54+g.x*.32+ridge*.13+1.37*(h-.109));
 stone=mix(stone,vec3(.871,.916,.97),snow*.72);
 stone*=.698+.284*g.z+.137*ridge;
 stone+=vec3(.362,.179,.074)*lit*(warm+.476*back);
 stone=mix(stone,stone*vec3(.244,.266,.442)+vec3(.023,.046,.127)+lit*season.w*vec3(.152,.214,.365),storm);
 vec3 fog=fogSky(max(.019,h*.522),sun,0.);
 fog+=vec3(.156,.103,.04)*back*(1.-storm);
 float cover=clamp(.315+.325*dist+.385*(1.-smoothstep(-.04,.163,h))+.11*g.g,.18,.97);
 vec3 c=mix(stone,fog,cover);
 c+=vec3(.271,.166,.057)*back*(1.-storm)*(.285+.56*dist);
 float fade=smoothstep(-.048,.038,h);
 if(fade<.002)discard;
 gl_FragColor=vec4(c,fade);`


// 光照按航路位置渐变，避免分段起飞和重试时套错时辰。
function setAtmosphere(clock,depth,progress,night,dawn,flare){
 const m=lightUniforms.season.value;
 const rise=1-soft((depth-418)/829),water=soft((depth-1900)/500)*(1-soft((depth-3214)/500));
 const lastSun=max(soft((depth-3310)/700)*.67,dawn);
 const local=clock%6.48;
 const flicker=.54*exp(-(((local-1.24)/.34)**2))+.37*exp(-(((local-1.79)/.41)**2));
 const pulse=night*(flicker+.52*flare);
 m.set(rise,water,lastSun,pulse);
 const warm=max(m.x,m.z);
 const light=lightUniforms.solar.value.set(.343+.101*rise-.641*water,.175+.065*(1-warm)-.033*rise,-1).normalize();
 sun.position.set(4.6*light.x+.4,.88,-1.082);
 sun.color.set(0xffedc3).lerp(C(0xffab59),warm*.81).lerp(C(0x90cafa),night);
 sun.intensity=2.514-1.81*night+pulse*1.79;
 ambient.color.set(0xbde8ff).lerp(C(0xffede0),warm*.56).lerp(C(0x8296e8),night);
 ambient.groundColor.set(0x9096bb).lerp(C(0x684e79),warm).lerp(C(0x5260a4),night);
 ambient.intensity=1.236-.556*night+.37*pulse;
 rimLight.position.set(light.x*3.,.76,-2.93);
 rimLight.color.set(0xffefb2).lerp(C(0xff9c4c),warm*.75).lerp(C(0x7ad6ff),night*.96);
 rimLight.intensity=1.385+1.01*warm-.502*night+.68*pulse;
 bounce.color.set(0xd4ecff).lerp(C(0x9dbfff),night);
 bounce.intensity=.525-.19*night+.24*pulse;
 scene.fog.color.set(0x93c6d5).lerp(C(0xd7a68a),warm*.68).lerp(C(0x303968),night);
 scene.fog.density=.00176+.00012*night;
 mist.color.set(0xe1f8ff).lerp(C(0xffcc98),warm*.77).lerp(C(0x49518e),night);
}


// 从实际绘制的场景提取亮部。UI 在另一层画布上，符文与文字互不参与曝光。
// 遮挡取样只模仿远处散射，靠近角色的反光由真实点光源处理。
function skyLens(){
 const qscene=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const panel=new T.Mesh(new T.PlaneGeometry(2,2),null);panel.frustumCulled=false;qscene.add(panel);
 const vs='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const shared={...lightUniforms,screenSize:{value:new T.Vector2()},screenSun:{value:V()},
  imageIn:{value:null},passIn:{value:null},haze:{value:null},broad:{value:null},shadeNight:{value:0},onSkill:{value:0}};
 function shader(body){
  return new T.ShaderMaterial({uniforms:shared,vertexShader:vs,depthTest:false,depthWrite:false,fragmentShader:`
   varying vec2 st;
   uniform sampler2D imageIn,passIn,haze,broad;
   uniform float shadeNight,onSkill;
   uniform vec4 season;
   uniform vec2 screenSize;
   uniform vec3 screenSun;
   float intensity(vec3 v){return dot(v,vec3(.251,.652,.097));}
   vec3 sampleClamped(vec2 uv){return texture2D(imageIn,clamp(uv,vec2(.0001),vec2(.9999))).rgb;}
   void main(){`+body+'}'})
 }
 const bright=shader(`
  vec2 s=1.04/screenSize;
  vec3 c=(sampleClamped(st+s)+sampleClamped(st-s)+sampleClamped(st+vec2(s.x,-s.y))+sampleClamped(st+vec2(-s.x,s.y)))*.25;
  float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),luma=intensity(c);
  float peak=smoothstep(.688-.134*shadeNight,1.,luma);
  float gem=smoothstep(.738,.992,hi)*smoothstep(.102,.5,hi-lo);
  vec3 glow=c*(peak*.84+gem*.635);
  vec2 vec=screenSun.xy-st;
  float dist=length(vec*vec2(screenSize.x/screenSize.y,1.));
  float shaft=0.;
  if(screenSun.z>.005&&dist<1.23){
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   float sum=0.,rad=0.;
   for(int i=0;i<25;i++){
    float t=(float(i)+jitter)/25.;
    vec2 p=st+vec*(t*.913+.013);
    vec3 src=sampleClamped(p);
    float w=mix(.76,1.,t);
    float light=smoothstep(.464,.937,intensity(src))*smoothstep(-.16,.147,src.r-src.b+.043);
    sum+=w;rad+=light*w;
   }
   float gate=smoothstep(-.192,.083,vec.y)*(1.-smoothstep(.365,1.23,dist));
   float sunVisible=smoothstep(.388,.97,intensity(sampleClamped(screenSun.xy)));
   float beam=clamp((rad/sum-.127)*1.42,0.,1.);
   shaft=pow(beam,1.53)*gate*screenSun.z*(.48+.52*sunVisible);
  }
  gl_FragColor=vec4(glow,shaft);`);
 const blurBody=`
  vec4 sum=texture2D(passIn,st)*.183;
  sum+=(texture2D(passIn,st+d*1.411)+texture2D(passIn,st-d*1.411))*.271;
  sum+=(texture2D(passIn,st+d*3.271)+texture2D(passIn,st-d*3.271))*.115;
  sum+=(texture2D(passIn,st+d*5.196)+texture2D(passIn,st-d*5.196))*.0225;
  gl_FragColor=sum;`;
 const hor=shader('vec2 d=vec2(4.76/screenSize.x,0.);'+blurBody),vert=shader('vec2 d=vec2(0.,4.76/screenSize.y);'+blurBody);
 const spread=shader(`
   vec2 d=18.4/screenSize;
   vec3 v=texture2D(passIn,st).rgb*.156;
   for(int i=0;i<12;i++){
    float a=2.4*float(i);
    vec2 p=vec2(cos(a),sin(a))*d*sqrt(.47*float(i)+.44);
    v+=texture2D(passIn,st+p).rgb*.0703;
   }
   gl_FragColor=vec4(v,1.);`);
 const finish=shader(`
  vec3 c=texture2D(imageIn,st).rgb;
  vec4 glow=texture2D(haze,st);
  vec3 cloud=texture2D(broad,st).rgb;
  float lum=intensity(c);
  float warm=max(season.x,season.z);
  float blue=shadeNight;
  vec3 light=glow.rgb*(.279+.365*blue)+cloud*(.234+.224*blue);
  light*=1.-onSkill*.21;
  light+=mix(vec3(.245,.248,.187),vec3(.329,.178,.048),warm)*glow.a*(1.-blue);
  // 保留发丝和服装暗边，采用局部亮度门限，避免把整片白雾变成光源。
  c+=light*(1.-c)*(.824+.28*blue)*(.206+.794*smoothstep(.047,.37,lum));
  c=mix(vec3(intensity(c)),c,1.078);
  c+=vec3(.016,.025,.058)*(1.-smoothstep(.12,.44,lum))*(1.-.42*blue);
  c=c+(.216+.088*warm)*(c-.462)*c*(1.-c);
  c+=vec3(.024,.005,-.01)*smoothstep(.38,.953,lum)*warm;
  vec2 q=st*(1.-st);
  c*=.937+.063*smoothstep(.0,.052,q.x*q.y);
  gl_FragColor=vec4(min(c,vec3(1.)),1.);`);
 const size=shared.screenSize.value;
 let snap=null;
 const small=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const A=small(),B=small(),C=small(),origin=new T.Vector2();
 const proj=V(),forward=V();
 renderer.info.autoReset=false;
 function paint(mat,target,input){
  shared.passIn.value=input?input.texture:null;
  panel.material=mat;renderer.setRenderTarget(target);renderer.render(qscene,screen);
 }
 function apply(){
  let w=stage.width,h=stage.height;
  if(!snap||w!==size.x||h!==size.y){
   if(snap)snap.dispose();
   snap=new T.FramebufferTexture(w,h);snap.minFilter=snap.magFilter=T.LinearFilter;
   size.set(w,h);shared.imageIn.value=snap;
   A.setSize(Math.ceil(w/4),Math.ceil(h/4));B.setSize(A.width,A.height);
   C.setSize(Math.ceil(w/9),Math.ceil(h/9));
  }
  const ray=lightUniforms.solar.value;
  cam.getWorldDirection(forward);
  proj.copy(ray).multiplyScalar(1600).add(cam.position).project(cam);
  const visibility=soft((forward.dot(ray)-.612)*4.)*soft((1.52-abs(proj.x))*2.)*soft((1.49-abs(proj.y))*2.8);
  shared.screenSun.value.set(.5+.5*proj.x,.5+.5*proj.y,visibility);
  shared.shadeNight.value=storm;shared.onSkill.value=which?soft(since*3)*soft((2.8-since)*2):0;
  renderer.copyFramebufferToTexture(origin,snap);
  shared.haze.value=shared.broad.value=null;
  paint(bright,A);paint(hor,B,A);paint(vert,A,B);paint(spread,C,A);
  shared.haze.value=A.texture;shared.broad.value=C.texture;
  paint(finish,null);
 }
 return ()=>{
  renderer.info.reset();
  renderer.render(scene,cam);
  apply();
 }
}


// 明暗变化保留在三维场景里，沿法线给须、鳞片和袖边少量逆光。
function responseLights(){
 const castLamp=new T.PointLight(0xffd192,0,13,1.72);
 const farLamp=new T.PointLight(0xffd192,0,87,1.56);
 scene.add(castLamp,farLamp);
 const shadeControls={edgeDay:{value:new T.Color()},nightLevel:{value:0}};
 const seen=new Set();
 function shadeRim(o){
  let m=o.material;if(!m||!m.isMeshStandardMaterial||seen.has(m))return;seen.add(m);
  const custom=m.onBeforeCompile;
  m.onBeforeCompile=function(program,renderer){
   custom.call(this,program,renderer);
   Object.assign(program.uniforms,shadeControls,{solar:lightUniforms.solar});
   program.fragmentShader='uniform vec3 solar,edgeDay;uniform float nightLevel;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 rimView=normalize(vViewPosition);
    vec3 sunView=normalize(mat3(viewMatrix)*solar);
    float fres=pow(1.-clamp(dot(rimView,normal),0.,1.),3.);
    float fromAbove=smoothstep(-.51,.71,dot(normal,normalize(sunView+vec3(.28,.64,.14))));
    float glint=fres*(.178+.923*fromAbove);
    outgoingLight+=edgeDay*glint*(.64+.47*nightLevel);
    outgoingLight+=diffuseColor.rgb*vec3(.041,.095,.183)*nightLevel;
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=> 'sun-wash-v7-'+(m.map?'paint':'solid');
 }
 for(let o of [mount,wyrm.root,dragon.root,phoenix,windBell,nightCore,heart])o.traverse(shadeRim);
 const palette=[0xffc96a,0x19eaff,0x9b7aff,0xff6721,0x35ffc7,0x52ceff,0xffb334].map(C);
 const amber=C(0xffad37);
 const solarGold=C(0xffb95b),skyCyan=C(0x59dfff),stormRim=C(0x9ebcff);
 return ()=>{
  const sun=lightUniforms.season.value;
  shadeControls.nightLevel.value=storm;
  shadeControls.edgeDay.value.copy(skyCyan).lerp(solarGold,max(sun.x,sun.z)).lerp(stormRim,storm).multiplyScalar(.43+.24*sun.w);
  const a=since,k=which,hit=burstAge<1.46?soft(1.-burstAge/1.46):0;
  let active=k>0?soft(a*3.5)*soft((2.96-a)*1.58):0;
  let chime=soft(1.-ringAge*1.38);
  let force=divert>=0?soft(divert*5)*soft((2.73-divert)*1.32):0;
  let tint=force?amber:palette[k]||palette[0];
  let stormy=quest()&&index===6&&targetDist()<342;
  const glowCharge=quest()&&!pending?soft((charge-.21)/2.9):0;
  castLamp.color.copy(tint).lerp(amber,chime);
  castLamp.position.copy(atLocal(player,1.48*cos(a*3.1),.76+1.05*sin(a*1.83),-1.68));
  castLamp.intensity=(k===3?16.4:k===4?8.3:9.22)*active+chime*13+storm*sun.w*5.7;
  let ground=lightUniforms.sourceLight.value,amp=0;
  farLamp.intensity=0;
  if(active||hit){
   let anchor=targeted?spot:atLocal(player,0,3,-59);
   farLamp.position.copy(anchor);
   if(k===3&&phoenix.visible)farLamp.position.copy(phoenix.position);
   if(k===4&&dragon.root.visible){farLamp.position.copy(dragon.head.position);farLamp.position.x-=2.1;farLamp.position.z-=1.4;}
   if(hit)farLamp.position.lerp(burst.position,hit);
   farLamp.position.y+=2.65;
   farLamp.color.copy(tint);
   farLamp.intensity=(k===3?162:k===4?23:104)*active+hit*221;
   amp=.67*active+.94*hit
  }else if(fissure&&fissure.credit&&fissure.age-fissure.travel<1.06){
   farLamp.position.copy(fissure.p);farLamp.color.copy(amber);amp=.82*soft(1.-(fissure.age-fissure.travel));
  }else if(windBell.visible&&nearBell<68){
   farLamp.position.copy(windBell.position);farLamp.color.copy(amber);
   farLamp.intensity=14; amp=.23;
  }else if(stormy||glowCharge>.002){
   farLamp.position.copy(road[index]);farLamp.position.y+=5;
   farLamp.color.copy(stormy?palette[2]:palette[3]);amp=.126+.37*glowCharge+.8*sun.w;
   farLamp.intensity=126*amp;
  }
  ground.set(farLamp.position.x,farLamp.position.y,farLamp.position.z,amp);
  lightUniforms.sourceRGB.value.set(farLamp.color.r,farLamp.color.g,farLamp.color.b);
 }
}
// 闪电通道由固定分岔逐渐照亮，只有经过的光流改变亮度。避免每帧重抽折线。
function thunderVeins(){
 const crown=group(scene);let branches=[];
 const cyan=0x86caff;
 for(let i=0;i<2;i++){
  for(let j=0;j<3;j++){
   const xs=i?1:-1;
   const path=[];
   let X=xs*(i?38:51),Y=-2,Z=-12,lo=j===0?0:.22+.24*j;
   for(let k=0;k<=42;k++){
    let r=k/42;
    const f=lo+(1-lo)*r;
    let crk=2.4*sin(f*17+i*3)+1.32*sin(f*56+i)+1.03*(wind(i+4,k)-.4);
    let spread=j?(j===1?1:-1)*13*xs*sin(r*1.34):0;
    path.push(V(X+crk+xs*f*18+spread,Y+f*94-(j?pow(r,1.9)*13:0),Z-19*f+sin(f*13)*6+15*i));
   }
   const c=new T.CatmullRomCurve3(path);
   let core=mesh(crown,new T.TubeGeometry(c,75,j?.046:.117,4,false),material(cyan,false,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   let halo=mesh(crown,new T.TubeGeometry(c,75,j?.17:.58,5,false),material(0x655cff,false,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   branches.push({core,halo,i,j})
  }
 }
 const ripples=[];
 for(let j=0;j<2;j++){
  const ball=glow(crown,0x8472ff,j?45:-50,46,-10,96,135,.6);
  ripples.push(ball)
 }
 const aura=glow(scene,0x8574ff,0,0,0,82,72,.23);
 const pads=pylons.map(({node,m})=>{
  const y=-12.2-m*4.3;
  const disc=disk(node,0x61cfff,21);disc.rotation.x=-PI/2;disc.position.y=y-.53;
  const light=glow(node,0x5fc2ff,0,3.5,1.61,18,25,.44);
  let bd=mesh(node,new T.CylinderGeometry(3.06,2.42,17,18,1,true),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   uniforms:{t:uniforms.u,hue:{value:C(0x709dff)},force:{value:0}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float t,force;uniform vec3 hue;varying vec2 v;
   void main(){float a=sin(v.x*94.248+t*.7+v.y*.47);
   gl_FragColor=vec4(hue,force*pow(v.y,2.6)*(.25+.52*pow(max(0.,a),5.)));}`}),0,y-9.,0);
  return {disc,light,bd}
 });
 return ()=>{
  let v=lightUniforms.season.value;
  let late=index>=11;
  let gate=road[late?13:6];let endDist=player.distanceTo(gate);
  let active=which===2&&since<2.5;
  let pulse=v.w,heat=grounded&&divert>=0?soft((2.47-divert)*2.1):0;
  const energy=active?soft(since*4)*soft((2.52-since)*2.04):0;
  const weight=soft((907-endDist)/425)*storm*(.46+.21*sin(t*2.98)+.83*pulse)+energy;
  crown.visible=!!(quest()&&weight>.009);
  if(crown.visible){
   crown.position.copy(gate);crown.rotation.y=-(late?headingTo(road[13]):headingFromGate);
   for(let {core,halo,i,j} of branches){
    let w=clamp(weight*(.49+.48*cos(i*2.86+t*3.3)+energy*.68+.71*pulse))*(j?.51:1);
    core.material.opacity=.08*storm+w;halo.material.opacity=.22*w;
    core.material.color.set(heat?0xffca65:0xadcdff);halo.material.color.set(heat?0xff7b09:0x554fea)
   }
   for(let j=0;j<2;j++)ripples[j].material.opacity=weight*(.17+.085*cos(j*PI+t*2.94))
  }
  aura.visible=quest()&&[6,13].includes(index);aura.position.copy(gate);aura.position.z-=9;
  aura.material.color.set(heat?0xff9f15:0x6b46ff);aura.material.opacity=.21+.12*sin(t*1.42)+.37*energy;
  if(conduit.visible)pads.forEach(({disc,light,bd},i)=>{
   const y=clamp(.564+.19*cos(t*2.45+i*1.04)+pulse*.45+energy*.32);
   disc.material.opacity=.51*y;disc.rotation.z=(i%2?1:-1)*.43*t;
   light.material.opacity=.62*y;
   disc.material.color.set(heat?0xffbb37:0x89e2ff);light.material.color.set(heat?0xffb249:0x4693ff);
   bd.material.uniforms.hue.value.set(heat?0xffa547:0x759cff);
   bd.material.uniforms.force.value=.26*y
  })
 }
}


// 山门外的灯分布在两侧崖边，天门的灯从远处上升。纸灯、铜圈和灯芯同批绘制。
function prayerLights(){
 let xyz=[],tint=[],ind=[];
 const N=12,profile=[
  [-1.18,.155,0x66321d],[-1.14,.2,0xffb641],[-1.01,.245,0x9d3214],
  [-.99,.531,0x521d17],[-.883,.548,0xe56c19],[-.86,.541,0xffcf47],
  [-.78,.56,0xfff290],[-.49,.64,0xffbe38],[-.18,.71,0xff751d],
  [.31,.74,0xff4512],[.62,.718,0xe42710],[.775,.629,0x9c2017],
  [.776,.646,0xf08823],[.835,.602,0x692319],[.873,.433,0x57281b],[.91,0,0x562218]
 ];
 profile.forEach(([y,r,col],j)=>{
  let c=C(col);
  for(let i=0;i<N;i++){
   let a=i/N*TAU,w=(i%3===2?.678:1);
   xyz.push(r*sin(a),y,r*cos(a));tint.push(c.r*w,c.g*w,c.b*w);
   if(j){let b=(j-1)*N+i,d=(j-1)*N+(i+1)%N;ind.push(b,d,b+N,d,d+N,b+N)}
  }
 });
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(ind);
 let lights=[];
 function lineOfLamps(x,y,z,n,dx,dy,dz,maxR){
  let set=lights.length+56;
  for(let i=0;i<n;i++){
   let f=i/max(1,n-1),k=set+i;
   let w=(a)=>wind(a,k);
   lights.push([x+dx*f+12*w(1)-6,y+dy*f+w(2)*19-7,z+dz*f+23*w(3)-11,maxR*(.38+.63*w(4)),w(5)*TAU,1.33+.51*w(6)])
  }
 }
 lineOfLamps(-58,160,-113,12,12,71,-141,1.38);
 lineOfLamps(69,154,-124,10,-15,68,-139,1.45);
 lineOfLamps(-83,161,-279,16,36,62,-120,1.49);
 lineOfLamps(128,185,-270,12,-32,39,-103,1.32);
 lineOfLamps(32,112,-509,12,-57,66,-81,1.62);
 lineOfLamps(197,137,-494,10,3,68,-75,1.37);
 lineOfLamps(-129,353,-4251,18,33,89,-66,1.68);
 lineOfLamps(15,345,-4205,13,-29,84,-146,1.62);
 lineOfLamps(-38,346,-4167,8,11,52,-46,1.077);
 lineOfLamps(-159,335,-4144,11,47,74,-117,1.79);
 lineOfLamps(43,361,-4370,12,-16,67,-81,2.);
 lineOfLamps(-101,329,-4392,14,27,94,-71,2.13);
 const lamp=batch(scene,geo,material(0xffffff,false,{vertexColors:true}),lights.length);
 const glowMat=material(0xff852b,false,{map:radial,transparent:true,blending:T.AdditiveBlending,opacity:.66,depthWrite:false});
 const light=batch(scene,new T.PlaneGeometry(1,1),glowMat,lights.length);
 const gold=material(0xffce58,false,{transparent:true,opacity:.86,depthWrite:false});
 const flames=batch(scene,new T.IcosahedronGeometry(1,0),gold,lights.length);
 let q=new T.Quaternion(),m=V();
 return ()=>{
  const ending=phase==='ascend'||phase==='end';
  const lift=ending?soft((t-finishTime)/4.2)*23:0;
  let count=0;
  for(let [x,y,z,size,p,a] of lights){
   if(abs(player.z-z)>492)continue;
   const b=t*.36+p;
   m.set(x+4.12*sin(b*.615)+2.1*cos(b*.445),y+6.6*sin(b*.445)+1.32*sin(b*1.12)+lift,z+2.67*sin(b*.85));
   const d=m.distanceTo(cam.position);
   size*=soft((d-20)/27)*soft((419-d)/151);
   if(size<.018)continue;
   q.setFromEuler(new T.Euler(.105*sin(b*1.7),p+b*.082,.126*sin(b*.864)));
   setAt(lamp,count,m,q,size,size*a*.75,size);
   m.y-=size*.76;
   const w=size*(8.4+1.33*sin(t*2.21+p));
   setAt(light,count,m,cam.quaternion,w,w*1.14,1);
   setAt(flames,count,m,q,.32*size,.48*size,.32*size);
   count++;
  }
  for(let obj of [lamp,light,flames]){obj.visible=count>0;obj.count=count;obj.instanceMatrix.needsUpdate=true}
 }
}
// 天门两扇门之间的透光只在开启后出现。薄光沿门框移动，不盖住中间的龙。
function gateLight(){
 const bars=[];
 for(let j=0;j<2;j++){
  let s=j?1:-1;
  let vertical=glow(portals,0xffad27,0,0,1.85,11,75,.84);
  let star=glow(portals,0xffcd65,0,0,2.85,36,36,.77);
  let slit=mesh(portals,new T.PlaneGeometry(.246,48),material(0xffebb2,false,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,0,1.5);
  bars.push({s,vertical,star,slit})
 }
 const gateLight=glow(portals,0xffd580,0,0,-4,52,91,.82);
 return ()=>{
  if(!portals.visible)return;
  let age=(phase==='ascend'||phase==='end')?max(0,t-finishTime):0;
  let prep=which===6?soft((since-.11)*1.172):0;
  let open=soft(age*.78);
  let illum=clamp(.191+.68*prep+.341*sin(open*PI));
  for(let {s,vertical,star,slit} of bars){
   vertical.position.x=slit.position.x=s*(.18+18*open);
   vertical.material.opacity=.375*illum;
   star.position.x=s*(8.93+18*open);
   star.material.opacity=.146+.153*prep+.116*sin(t*2.);
   slit.material.opacity=illum
  }
  gateLight.scale.set(1.2+52*open,76,1);
  gateLight.material.opacity=.16+.34*sin(PI*open)
 }
}

