"use strict";
const $=id=>document.getElementById(id),canvas=$("pool"),gl=canvas.getContext("webgl2",{antialias:true,powerPreference:"low-power",alpha:false});
if(!gl){$("error").hidden=false;throw Error("请开启图形加速并重启浏览器，需 WebGL 2")}
const {PI,sin,cos,exp,sqrt,abs,min,max,hypot,atan2}=Math,TAU=2*PI,rad=PI/180,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
let W,H,S,cx,cy,az,el,eye,time=0;
// 画布采用限幅后的设备分辨率，投影、按钮与指针统一使用 CSS 像素。
function camera(a,e,u,v,w,h){
 W=innerWidth;H=innerHeight;let r=min(devicePixelRatio,1.55,1350/W,950/H);
 if(canvas.width!==Math.floor(W*r)||canvas.height!==Math.floor(H*r)){canvas.width=W*r;canvas.height=H*r}
 gl.viewport(0,0,canvas.width,canvas.height);
 S=min(W/w,H/h);cx=W*u;cy=H*v;az=a;el=e;eye=[sin(a)*cos(e),sin(e),cos(a)*cos(e)]
}
function screen(x,z,y=0){return [cx+S*(x*cos(az)-z*sin(az)),cy+S*((x*sin(az)+z*cos(az))*sin(el)-y*cos(el))]}
function world(X,Y,y=0){let h=(X-cx)/S,v=((Y-cy)/S+y*cos(el))/sin(el);return [h*cos(az)+v*sin(az),-h*sin(az)+v*cos(az)]}
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){
 let r=new Array(16);
 for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)r[i+j]=a[i]*b[j]+a[4+i]*b[j+1]+a[8+i]*b[j+2]+a[12+i]*b[j+3];
 return r
}
function at(m,x=0,y=0,z=0,a=0,b=0,c=0){
 let t=mul(m,[cos(a),0,sin(a),0,0,1,0,0,-sin(a),0,cos(a),0,x,y,z,1]);
 if(b)t=mul(t,[cos(b),sin(b),0,0,-sin(b),cos(b),0,0,0,0,1,0,0,0,0,1]);
 if(c)t=mul(t,[1,0,0,0,0,cos(c),sin(c),0,0,-sin(c),cos(c),0,0,0,0,1]);return t
}
function scale(m,x,y=x,z=x){let r=m.slice();for(let i=0;i<3;i++){r[i]*=x;r[i+4]*=y;r[i+8]*=z}return r}
const meshes={},colors={};
function mesh(id,vert,ix){
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);
 function buf(arr,target=gl.ARRAY_BUFFER){let b=gl.createBuffer();gl.bindBuffer(target,b);if(arr)gl.bufferData(target,arr,gl.STATIC_DRAW);return b}
 function attr(i,n,stride,ofs,div=0){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,4*stride,4*ofs);gl.vertexAttribDivisor(i,div)}
 buf(new Float32Array(vert));attr(0,3,6,0);attr(1,3,6,3);
 buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER);let inst=buf();for(let i=0;i<5;i++)attr(i+2,4,20,i*4,1);
 meshes[id]={vao,inst,n:ix.length,items:[]}
}
function grid(id,n,m,f,cap=false){
 let v=[],ix=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 let a=v.length/6;v.push(...f(i/n,j/m,i,j));if(i*j)ix.push(a-n-2,a-1,a,a-n-2,a,a-n-1)}
 if(cap)for(let i=1;i<n;i++){let k=m*(n+1);ix.push(0,i,i+1,k,k+i,k+i+1)}
 mesh(id,v,ix)
}
for(let [name,n,m] of [['ball',28,18],['dot',12,8],['belly',40,28]])grid(name,n,m,(u,v)=>{
 u*=TAU;v=(v-.5)*PI;let x=sin(v),y=cos(u)*cos(v),z=sin(u)*cos(v),k=max(0,-x-.54);
 return name==='belly'?[1.08*x,.15+.65*y+2.46*k*k,.74*z*(1-.09*x),(x+4.92*k*y/.65+.09*z*z/(1-.09*x))/1.08,y/.65,z/(.74*(1-.09*x))]:[x,y,z,x,y,z]
});
function path(i,x,z,r){
 let j=Math.floor(i/9)%4,a=(j+i%9/8)*PI/2;
 return [(j===0||j===3?1:-1)*(x-r)+cos(a)*r,(j<2?1:-1)*(z-r)+sin(a)*r,cos(a),sin(a)]
}
let bevel=[[.91,-1,0,-1],[.98,-.93,.71,-.71],[1,-.78,1,0],[1,.78,1,0],[.98,.93,.71,.71],[.91,1,0,1]];
for(let name of ['cyl','box','bar'])grid(name,name==='cyl'?32:36,5,(u,v,i,j)=>{
 let [r,y,h,k]=bevel[j],a=u*TAU,[x,z,n,m]=name==='cyl'?[cos(a)*r,sin(a)*r,cos(a),sin(a)]:path(i,r,r,name==='box'?.32:.09);
 return [x,y,z,n*h,k,m*h]
},true);
for(let [name,r,span] of [['ring',.18,TAU],['fine',.056,TAU],['arch',.18,PI],['stripe',.18,PI/6]])grid(name,36,9,(u,v)=>{
 u*=span;v*=TAU;let d=1+r*cos(v);return [cos(u)*d,r*sin(v),sin(u)*d,cos(u)*cos(v),sin(v),sin(u)*cos(v)]
});
let rim=[[0,-1.1,-1,0],[0,.24,-1,0],[.04,.36,-.87,.5],[.12,.43,-.45,.9],[.19,.45,0,1],[.39,.45,0,1],[.46,.43,.42,.91],[.55,.38,.74,.67],[.61,.29,.95,.3],[.63,.2,1,0],[.59,-.89,1,0],[.54,-1,.8,-.6]];
grid('tub',36,rim.length-1,(u,v,i,j)=>{let [d,y,h,k]=rim[j],[x,z,a,b]=path(i,7.6+d,3.55+d,1.3+d);return [x,y,z,h*a,k,h*b]});
grid('water',154,78,(u,v)=>{let z=7.10*v-3.55;return [(u*2-1)*(6.31+sqrt(max(0,1.69-max(0,abs(z)-2.25)**2))),0,z,0,1,0]});
grid('spray',92,5,(a,b)=>{a*=TAU;let L=.53+.24*sin(7*a)+.155*cos(11*a)+.082*sin(17*a),r=.78+.22*b+.09*b*b*L;return [r*cos(a),b*L,r*sin(a),cos(a),b,sin(a)]});
function put(id,m,col,mat=0){
 let rgb=colors[col]??=(typeof col==='number'?[col>>16&255,col>>8&255,col&255].map(x=>x/255):col);
 meshes[id].items.push(...m,...rgb,mat)
}
function part(id,m,x,y,z,w,h,d,col,mat=0,a=0,b=0,c=0){put(id,scale(at(m,x,y,z,a,b,c),w,h,d),col,mat)}
const ball=(...a)=>part('ball',...a),dot=(...a)=>part('dot',...a),box=(...a)=>part('box',...a),bar=(...a)=>part('bar',...a),cyl=(...a)=>part('cyl',...a),ring=(...a)=>part('ring',...a),fine=(...a)=>part('fine',...a);
const white=0xfffcef,steel=0xe0f5ff,navy=0x10365b,gold=0xffc544,coral=0xf74239,blue=0x139ee2,teal=0x07aba7,orange=0xff8823,scarf=[0xef292d,0x1389e9,0x973fd5],tint=[0xff7464,0x37dce5,0xcb96ff];
function program(v,f){
 let p=gl.createProgram();
 for(let [s,type] of [[v,gl.VERTEX_SHADER],[f,gl.FRAGMENT_SHADER]]){
 let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
}
const prog=program(`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in mat4 M;
layout(location=6) in vec4 color;
uniform vec4 cam,proj,front[8],dataW[8],rip[6];
uniform vec3 eye;
uniform float t;
uniform int nw,nr;
out vec3 P,N,C;
flat out int mat;
out float foam,edge;
void main(){
 P=(M*vec4(pos,1.)).xyz;C=color.rgb;mat=int(color.a);foam=0.;edge=norm.y;
 mat3 r=mat3(M);N=normalize(r*(norm/vec3(dot(r[0],r[0]),dot(r[1],r[1]),dot(r[2],r[2]))));
 if(mat==5){
 float a=2.4*P.x+1.2*P.z+2.*t,b=3.7*P.z-P.x+1.2*t;
 P.y=.022*sin(a)+.015*sin(b);
 vec2 g=vec2(2.4,1.2)*.022*cos(a)+vec2(-1.,3.7)*.015*cos(b);
 for(int i=0;i<nw;i++){
 vec2 d=front[i].zw,k=vec2(-d.y,d.x),q=P.xz-front[i].xy;
 float l=dot(d,q),z=dot(k,q),s=l-dataW[i].x,w=dataW[i].y,h=(.136+.26*dataW[i].z)*exp(-6.*s*s-1.25*z*z/(w*w))*smoothstep(-.12,.1,l)*smoothstep(-.14,.1,dataW[i].w-l);
 g+=h*(-12.*s*d-2.5*z*k/(w*w));P.y+=h;foam+=h;
 }
 for(int i=0;i<nr;i++){
 vec2 d=P.xz-rip[i].xy;float l=length(d),u=rip[i].z,b=l-.26-2.01*u;
 if(u>=1.7||abs(b)>1.82)continue;
 float f=1.-u/1.7,a=.094*rip[i].w*f*f*exp(-3.4*b*b),h=a*cos(9.7*b);
 P.y+=h;g+=(-6.8*b*h-9.7*a*sin(9.7*b))*d/max(.04,l);foam+=max(h,0.)*.56;
 }
 N=normalize(vec3(-g.x,1.,-g.y));
 }
 if(mat==7)P.y=M[3].y+(P.y-M[3].y)*(.87-.34*dot(norm.xz,normalize(eye.xz)));
 vec2 s=vec2(P.x*cam.x-P.z*cam.y,(P.x*cam.y+P.z*cam.x)*cam.z-P.y*cam.w);
 gl_Position=vec4(proj.xy+s*proj.zw,-dot(P,eye)/32.,1.);
}`,`
in vec3 P,N,C;
in float foam,edge;
flat in int mat;
uniform vec3 eye;
uniform float t;
uniform vec4 shadow[6],shell[3],launch[3];
uniform int ns;
out vec4 outColor;
float sq(float a){return a*a;}
float pool(vec2 u){vec2 v=abs(u)-vec2(6.3,2.25);return length(max(v,0.))+min(max(v.x,v.y),0.)-1.3;}
float pane(vec2 u){return .55*smoothstep(-.6,.1,sin(u.x*1.73+u.y*.75))+.45*smoothstep(-.5,.1,sin(u.y*2.4-u.x*1.1));}
float beam(float x,float w){return 1.-smoothstep(.0,w,abs(x));}
vec3 dye(int i){return i==0?vec3(1.,.35,.24):i==1?vec3(.2,.95,1.):vec3(.83,.54,1.);}
void main(){
 vec3 n=normalize(N),v=eye,l=normalize(vec3(-.56,1.,-.42)),h=normalize(v+l),r=reflect(-v,n);
 vec2 u=P.xz;float a=1.,d=max(0.,dot(n,l)),g=max(0.,dot(n,h)),f=pow(1.-clamp(dot(n,v),0.,1.),3.),win=pane(u-P.y*vec2(-.56,-.42));
 vec3 c=C*(vec3(.62,.7,.79)+vec3(.47,.385,.27)*d);
 if(mat==5){
 vec3 R=refract(-v,n,.751),F=refract(-v,vec3(0,1,0),.751);
 vec2 B=R.xz/max(.34,-R.y)-F.xz/(-F.y);
 vec2 q=u+B*(1.16+.38*P.y)/(1.+.63*length(B))+.017*vec2(sin(4.*u.y+t),cos(4.*u.x+t))-.12*P.y*v.xz;
 vec3 glow=vec3(0);
 for(int i=0;i<3;i++){
 if(shell[i].z>0.){
 vec2 j=u-shell[i].xy;float w=shell[i].z,b=length(j)+.025*sin(5.*u.x+t)+.021*cos(6.*u.y-t),m=sin(16.*b-6.*t);
 q+=j/max(b,.1)*m*.12*w*exp(-.6*b);glow+=dye(i)*w*(.24+.8*pow(.5+.5*m,4.))*exp(-.8*abs(b-1.));
 if(shell[i].w>0.)glow+=dye(i)*.18*beam(u.y-shell[i].y*(u.x+4.37)/8.83,.27)*smoothstep(-4.5,-4.,u.x)*smoothstep(-4.5,-4.,-u.x)*(.7+.3*sin(6.*u.x-6.*t));
 }
 vec4 j=launch[i];if(j.z>=0.&&j.z<2.85)glow+=dye(i)*.57*(1.-j.z/2.85)*beam(distance(u,j.xy)-j.z*2.24,.1);
 if(j.w>=0.&&j.w<2.85)glow+=dye(i)*.68*(1.-j.w/2.85)*beam(distance(u,shell[i].xy)-j.w*2.54,.115);
 }
 q/=.91;vec2 tile=abs(fract(q+.5)-.5);float s=min(tile.x,tile.y),rim=-pool(u);
 c=mix(vec3(.015,.57,.68),vec3(.28,.87,.87),.5+.23*sin(q.x*.43-q.y*.56)+.18*win+.07*mod(floor(q.x)+floor(q.y),2.));
 c+=.055*sin(dot(q,vec2(2.4,3.2)))*vec3(.52,.84,.91);
 c+=.24*beam(s,.019)-.102*beam(s-.026,.023)+.079*beam(s-.051,.014);
 vec2 m=abs(mod(q+1.5,4.)-2.);float k=m.x+m.y;c=mix(c,vec3(1.,.94,.64),.53*max(beam(k-.092,.021),beam(k-.168,.02)));
 float ca=sin(4.*q.x+t)+sin(q.x*2.+q.y*4.2-1.4*t)+sin(q.y*3.3-4.8*q.x+t*.5);
 c+=.095*beam(ca,.38)+.24*beam(ca,.08)*beam(cos(q.x+q.y),.8);
 c*=.69+.31*smoothstep(0.,.73,rim);c+=.45*beam(rim-.055,.047);
 for(int i=0;i<ns;i++){vec2 p=u-shadow[i].xy;float b=shadow[i].z;
 c*=1.-.44*exp(-dot(p,p)/(b*b));p.y+=.39*b;
 c=mix(c,vec3(1.,.76,.18),shadow[i].w*.35*exp(-dot(p,p)/(b*b)));}
 c+=glow+.08*win+.66*f+.48*pow(g,87.)+.7*smoothstep(.13,.395,foam);a=.92;
 }else if(mat==6){
 vec2 q=(u+vec2(.6,.1))/1.75,j=abs(fract(q)-.5);
 c=mix(vec3(.47,.81,.77),vec3(.59,.86,.8),mod(floor(q.x)+floor(q.y),2.));
 c+=.085*win+.12*beam(fract(q.x+q.y)-.15,.25);
 c=mix(c,vec3(.95,1.,.94),smoothstep(.48,.493,max(j.x,j.y)));
 c*=1.-.49*exp(-1.48*max(0.,pool(u-vec2(.25,.37))-.46));
 }else if(mat==1){
 float y=r.y;
 vec3 b=mix(vec3(.09,.21,.37),vec3(.79,.94,1),smoothstep(-.77,-.48,y));
 b=mix(b,vec3(.09,.36,.47),smoothstep(-.22,-.13,y));
 b=mix(b,vec3(.99,1.,1.),smoothstep(.02,.35,y));
 c=C*(b+.52*beam(r.x+.31,.105)+.35*beam(y-.64,.09)+.6*pow(g,42.));
 }else if(mat==2)c+=.019*sin(149.*P.x)*sin(151.*(P.z+P.y));
 else if(mat==4){c=vec3(.65,.95,1.)+.54*pow(g,74.);a=.17+.77*f+.8*pow(g,78.);if(!gl_FrontFacing)a*=.4;}
 else if(mat==7){if(pool(u)>.025)discard;c=mix(vec3(.25,.88,.99),vec3(1),edge);a=.39+.48*edge;}
 else{
 if(mat==8){c*=.9+.105*win;if(P.y>.338&&P.y<.385&&pool(u)>.46)c=vec3(.04,.71,.69);}
 c+=.17*pow(g,19.)+.58*pow(g,99.)+.19*f;
 if(mat==0)c+=.074*max(0.,n.z)*vec3(1.,.73,.31);
 if(mat==3){a=.89;c+=.58*f;}
 if(mat==9)c=C;
 if(mat==10){c=vec3(1.,.86,.21);a=C.r;}
 }
 outColor=vec4(c,a);
}`);
gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
let uniforms={},shadows=[],resonance=[],flights=[];
function loc(k){return uniforms[k]??=gl.getUniformLocation(prog,k)}
function vec(k,v){if(v.length)gl.uniform4fv(loc(k),v)}
function draw(){
 gl.clearColor(.45,.8,.8,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 vec('cam',[cos(az),sin(az),sin(el),cos(el)]);vec('proj',[cx*2/W-1,1-cy*2/H,2*S/W,-2*S/H]);gl.uniform3fv(loc('eye'),eye);gl.uniform1f(loc('t'),time);
 let showWaves=mode==='play';gl.uniform1i(loc('nw'),showWaves?waves.length:0);gl.uniform1i(loc('nr'),showWaves?rings.length:0);gl.uniform1i(loc('ns'),shadows.length/4);
 vec('front',waves.flatMap(w=>[w.x,w.z,w.dx,w.dz]));vec('dataW',waves.flatMap(w=>[w.s,w.width,w.p,w.len]));
 vec('rip',rings.flatMap(r=>[r.x,r.z,time-r.t,r.k]));vec('shadow',shadows);vec('shell',resonance);vec('launch',flights);
 for(let pass=0;pass<4;pass++){
 if(pass===3)gl.depthMask(false);
 for(let o of Object.values(meshes)){
 let ar=o.items;if(!ar.length)continue;let data=[];
 for(let i=0;i<ar.length;i+=20){let m=ar[i+19];if((m===5?1:m===3?2:m===4||m===7||m===10?3:0)===pass)for(let j=0;j<20;j++)data.push(ar[i+j])}
 if(!data.length)continue;
 gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,o.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
 gl.drawElementsInstanced(gl.TRIANGLES,o.n,gl.UNSIGNED_SHORT,0,data.length/20)
 }}
 gl.depthMask(true);for(let o of Object.values(meshes))o.items.length=0;
}
