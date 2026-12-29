"use strict";
const canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d",{alpha:false});
let c=ctx;
const W=1440,D=810,TAU=2*Math.PI,{sin,cos,abs,min,max,sqrt,floor,atan2}=Math;
const clamp=(v,b=1)=>min(b,max(0,v)),smooth=v=>(v=clamp(v),v*v*(3-2*v)),mix=(a,b,u)=>a+(b-a)*u;
const I=(x,y)=>x+48*y,X=i=>i%48*30+15,Y=i=>floor(i/48)*30+15;
const A=I(6,12),B=I(7,19),H=I(40,8),J=I(15,12),K=I(32,12),S=I(29,18),M=I(24,17),T=I(28,16),L=I(19,18),F=I(24,7),P=I(15,18),Q=I(24,18),R=I(32,18),C=I(24,12);
function rng(seed){return (a=0,b=1)=>a+(b-a)*((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
let rand=rng(235);
function saved(x,y,a,s,f,sy=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);f();c.restore()}
function layer(f){let cv=document.createElement('canvas');cv.width=W;cv.height=D;let last=c;c=cv.getContext('2d',{willReadFrequently:true});c.lineJoin=c.lineCap='round';f();c=last;return cv}
ctx.lineJoin=ctx.lineCap="round";
function fill(col,p){c.fillStyle=col;p?c.fill(p):c.fill()}
function stroke(col,w,p){c.strokeStyle=col;c.lineWidth=w;p?c.stroke(p):c.stroke()}
function path(d,col,w=0){let p=typeof d==='string'?new Path2D(d):d;w?stroke(col,w,p):fill(col,p)}
function rect(x,y,w,h,col,r=0,edge=null,lw=1){c.beginPath();c.roundRect(x,y,w,h,r);fill(col);if(edge)stroke(edge,lw)}
function oval(x,y,a,b,col,ang=0,edge=null,w=1){c.beginPath();c.ellipse(x,y,a,b,ang,0,TAU);fill(col);if(edge)stroke(edge,w)}
function line(x,y,u,v,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(col,w)}
function poly(pts,col,w=0){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);if(w)stroke(col,w);else{c.closePath();fill(col)}}
function grad(a,b,...colors){let g=c.createLinearGradient(0,a,0,b);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)}
function clod(x,y,a,b,n=10){return Array.from({length:n},(_,i)=>{let t=TAU*i/n,k=rand(.84,1.10);return [x+a*cos(t)*k,y+b*sin(t)*k]})}
const sans='"Microsoft YaHei","PingFang SC",sans-serif',kai='KaiTi,STKaiti,"楷体",'+sans,ink='STXinwei,"华文新魏",'+kai;
function txt(s,x,y,n,col='#ffe8af',font=sans,align='center',bold=false,border=0){
 c.font=(bold?'bold ':'')+n+'px '+font;c.textAlign=align;c.textBaseline='middle';
 if(border){c.strokeStyle='#32181a';c.lineWidth=border;c.strokeText(s,x,y)}
 c.fillStyle=col;c.fillText(s,x,y)
}
function grain(){
 let im=c.getImageData(0,0,W,D),p=im.data;
 for(let i=0;i<p.length;i+=4){let k=(rand()+rand()-1)*21;p[i]+=k;p[i+1]+=k;p[i+2]+=k}
 c.putImageData(im,0,0)
}
function leaf(x,y,a,s,light='#c6e65a',dark='#32652b'){
 saved(x,y,a,s,()=>{
 path('M0 0 Q-8 -25 17 -54 Q35 -16 0 0',grad(-54,0,light,dark));
 path('M0 0 Q16 -16 17 -54 Q35 -16 0 0','#183c2a4f');
 path('M0 2 Q12 -22 17 -52','#ebef8b',1.25);
 for(let i=1;i<5;i++){let j=-i*8,h=i*4-.19*i*i;line(h,j,h+(i%2?9:-7),j-10,'#e7ef94a3',1)}
 })
}
function daisy(x,y,s,a){saved(x,y,a,s,()=>{
 path("M0 0 Q-6 34 8 95","#466731",4);leaf(1,60,.7,.62);
 for(let j=0;j<10;j++){c.rotate(TAU/10);oval(0,-12,5,11,'#fffbd9')}
 oval(0,1,8,8,'#bf5d16');oval(-1,-1,7,6,'#ffc430');oval(-2,-3,3,2,'#fff692')
})}
function mushroom(x,y,s,a=0){saved(x,y,a,s,()=>{
 glow(0,-15,40,'#ff9a2f67');path('M-4 1 Q-1 -8 -4 -17 L4 -17 Q1 -7 6 0Z',grad(-14,0,'#a24d21','#fff2b2'));
 oval(0,-13,14,4,'#ffdc8f');path('M-15 -13 C-10 -35 9 -34 15 -13 Q0 -10 -15 -13',grad(-30,-12,'#ffaf3f','#e64b18','#a72218'));
 for(let [u,v,r] of [[-6,-21,3],[3,-25,2],[7,-18,2],[-1,-17,1.5]])oval(u,v,r,r*.7,'#ffeca2')
})}
function root(x,y,a,len,w,depth){
 let pts=[],phase=rand(0,7),n=Math.ceil(len/10),drift=0;
 for(let i=0;i<=n;i++){
 let t=i/n;drift=drift*.85+rand(-.13,.13);
 let b=a+.37*sin(t*8+phase)+.15*sin(t*21+phase)+drift,h=w*(1-t)**.83;
 pts.push([x,y,-sin(b)*h,cos(b)*h]);
 if(depth&&t<.78&&i>2&&rand()<.115)root(x,y,b+(rand()<.5?-1:1)*rand(.5,1.35),len*rand(.16,.46),h*.38,depth-1);
 x+=10*cos(b);y+=10*sin(b)
 }
 function side(v,dy=0){return pts.map(([x,y,u,h])=>[x+u*v,y+h*v+dy])}
 for(let [l,r,col,dy] of [[-1.14,1.14,'#2d1017aa',6],[-1,1,'#54251b'],[-.79,.92,'#8c4423'],[-.39,.86,'#b6652c'],[.2,.74,'#d68a3c'],[.59,.7,'#efb956'],[-.6,-.51,'#642710']])poly(side(l,dy).concat(side(r,dy).reverse()),col);
 if(w>7)for(let i=0;i<22;i++){
 let z=rand(-.95,.95);poly(pts.map(([x,y,u,v],k)=>[x+u*(z+.05*sin(k*.6+i)),y+v*(z+.05*sin(k*.6+i))]),i%3?'#451c1455':'#ffe29055',rand(.4,1.6));
 let [x,y]=side(i%2?1:-1)[floor(rand(1,n))];path(`M${x} ${y} q${rand(-28,28)} 10 ${rand(-32,32)} ${rand(15,60)}`,'#f1b35b94',.9)
 }
}
function stone(x,y,r){
 let p=clod(x,y,r,r*rand(.46,.95),7);poly(p.map(([a,b])=>[a+1,b+3]),'#35162099');
 poly(p,rand()<.5?'#824334':'#a95c36');poly([p[0],p[1],p[2],[x-r*.25,y]],'#381b22a8');poly(p.slice(3,6),'#ffbd7280',r*.12)
}
function sky(s){
 c.save();c.beginPath();c.rect(0,0,W,s);c.clip();
 rect(0,0,W,s,grad(0,s,'#76999a','#c4d7a5','#ffdd88'));glow(470,s-96,420,'#fff9c5ec');
 for(let i=0;i<96;i++)oval(rand(0,W),rand(0,s),rand(4,36),rand(4,32),'#ffffd42d');
 for(let j=0;j<3;j++){
 for(let i=0;i<260;i++){let x=rand(0,W),h=rand(16,s*1.05)*(1-j*.21),v=rand(-55,52);
 path(`M${x} ${s} q0 ${-h*.72} ${v} ${-h} q${-v*.53} ${h*.7} ${-v+14} ${h}`,['#83a25197','#659039','#345c2c'][j])}
 for(let i=0;i<22;i++)leaf(rand(0,W),s-5,rand(-1.7,1.2),rand(.6,2.45)*(s/211)**.6)
 if(j===1)for(let i=0;i<12;i++)daisy(rand(0,W),s-rand(31,s*.83),rand(.47,1.34),rand(-.54,.54))
 }
 c.restore();for(let x=-10;x<W+20;x+=rand(11,29)){let y=s+rand(-4,6);oval(x,y+6,25,13,'#30371c');oval(x,y,21,11,'#617427');oval(x-2,y-5,18,7,'#abc438');for(let k=0;k<8;k++)oval(x+rand(-15,15),y+rand(-9,3),2,1,'#e1dc56')}
}
function soil(cover){
 rand=rng(cover?235:442);let s=cover?211:87;
 rect(0,s-5,W,D,grad(s,D,'#482223','#8a4328','#ac5d32','#693027','#331b22'));
 function seam(y,col,h){
 let p=[],f=rand(0,6);for(let x=-5;x<1458;x+=9)p.push([x,y+24*sin(.008*x+f)+9*sin(.033*x+f)+rand(-4,4)]);
 poly(p.concat(p.slice().reverse().map(([x,y])=>[x,y+h+sin(.02*x)*10])),col)
 }
 for(let i=0;i<16;i++)seam(s+i*45,i%2?'#49132344':'#dc81362e',rand(10,70));
 if(!cover)[94,224,317,464,570].forEach((y,i)=>seam(y,['#240e18a6','#ef944345','#9e311666','#f2b04944','#3e1f3066'][i],90));
 for(let i=0;i<4200;i++){let x=rand(0,W),y=rand(s,D),r=rand(1,11);poly(clod(x,y,r,r*.62,7),i%3?'#32142138':'#ffae6232')}
 for(let i=0;i<490;i++)stone(rand(0,W),rand(s,D),rand(2,14));
 for(let i=0;i<980;i++){let x=rand(0,W),y=rand(s,D);line(x,y,x+rand(2,10),y+rand(-4,4),i%2?'#f1bb7a55':'#2b121763',rand(.5,1.8))}
 for(let i=0;i<500;i++)saved(rand(0,W),s+rand(0,108),rand(-1,1),rand(.3,1.4),()=>{
 poly(clod(0,0,13,4,8),['#9a5229','#62301e','#411e1a','#cf762f'][i%4]);line(-12,-2,9,0,'#ffbc6666',1)
 });
 for(let [x,a,l,w] of [[0,1.17,620,34],[320,2.08,366,18],[935,1.99,290,17],[1190,1.09,410,27],[1290,1.93,592,49],[1430,1.72,607,28]])root(x,s-38,a,l,w,3);
 rect(0,s,W,D,grad(s,D,'#42162730','#7f32131b','#35101d85'));
 sky(s);grain()
}

function egg(x,y,a=0,s=1){
 saved(x,y,a,s,()=>{
 glow(0,0,25,'#ffca48aa');oval(0,0,13,8,grad(-8,8,'#fff','#fff9d4','#ffed9b','#df922d'),0,'#ffdd78',.6);
 oval(-4,-3.6,5.6,2.3,'#ffffff',-.12);oval(4,-4.1,1.2,.9,'#fff')
 })
}
function ant(x,y,dir,ang,s,t,phase,load,walk=1,lift=1,kind='',seed=false,bow=0){
 let big=kind==='big',old=kind==='old',bob=sin(phase*2)*(load?.37:.8)*walk+sin(t*3)*.23,down=(1-lift)*3+(load?0:(1-walk)*1.8);
 saved(x,y,ang+dir*bow*.16,dir*s,()=>{
 for(let far of [1,0])for(let i=0;i<3;i++){
 let k=(far+i)%2*Math.PI+phase,u=i-1,foot=13*u+(far?-2:2)+cos(k)*walk*(load?3.1:4.8),fy=(far?7:10)-max(0,sin(k))*4*walk;
 let pts=[[u*3,bob+down*.35],[u*10+(far?-2:1)+cos(k)*walk*1.4,1.2+u*u+down*.35],[foot,fy],[foot+2,fy+.15]];
 poly(pts,'#41161a',2.45);poly(pts,far?'#cd601d':'#ffad36',1.23)
 }
 c.translate(0,bob+down*.42+bow*1.2);
 saved(-4,0,sin(phase)*.09*walk+.04*sin(t*3),1,()=>{
 oval(-9,-4,9.7,7.7,grad(-12,4,'#ffdf52','#ff8b17','#da400e','#60151b'),.27,'#541717',1);
 for(let j of [-15,-10,-5])path(`M${j} ${j===-15?-10:-11} q-4 7 -2 ${j===-15?10:13}`,'#9c2f12aa',.8);
 oval(-10,-9.1,4.7,1.4,'#ffef85b0',.18);oval(-16,-8,1,.7,'#ffef94')
 });
 oval(0,0,5.8,5,grad(-5,5,'#ffe258','#fe7914','#95220f'),0,'#5b1614',.93);oval(-1,-3,2.8,.84,'#ffdc67');
 if(big){egg(-3,-15+.28*sin(3*t),-.12,1.04);for(let z of [-1,1]){let d=`M ${z*4} 0 q ${z*10} -4 ${z*5} -13`;path(d,'#561817',2.6);path(d,'#ffa52d',1.35)}}
 if(seed)seedArt(-12,-15,.67,.2*sin(phase));
 c.translate(0,down*.6-(load?0:walk*1.4));
 for(let j of [-1,1]){
 let tx=12+j*9+sin(t*4+j)*1.4,ty=-18+j*1.4+sin(t*3+j)*1.1,d=`M${10+j*3} -9 Q${11+j*4} -20 ${tx} ${ty}`;
 path(d,'#501417',1.7);path(d,'#ffb738',.82);oval(tx,ty,1.38,1.38,'#ff8526',0,'#742412',.38);oval(tx-.35,ty-.47,.48,.4,'#fff194')
 }
 oval(10,-4,8.5,8.3,grad(-12,5,'#ffdb42','#ff9717','#f9610a','#b62c12'),-.1,'#6b210f',.92);
 oval(7,-10,3,1,'#fff492bd',-.37);oval(6.2,-2,2.5,1.45,'#f13c18aa');
 oval(12,-5,2.6,3.7,'#39111a',-.12,'#ffb638',.42);oval(12.7,-6.5,1,1.16,'#fff');oval(11.3,-3.3,.52,.54,'#ffdf86');
 path('M12.5 .1 Q14 2.2 16 -.2','#66121a',.7);
 if(load&&!big){
 c.translate(0,(1-lift)*3);path('M16 -3 Q22 -11 28 -8','#ffb031',1.7);
 egg(27,-9,-.62,.81);path('M16 -1 Q22 4 28 -3','#632012',2.5);path('M16 -1 Q22 4 28 -3','#ffb32b',1.36)
 }
 if(old){path('M7 -8 Q10 -14 15 -10 Q12 -8 7 -8 M13 0 Q10 -3 4 5 Q11 6 13 1 Q17 6 21 3 Q17 -2 13 0','#fff9db')}
 },s)
}
function seedArt(x,y,s=1,a=.3){
 saved(x,y,a,s,()=>{glow(0,0,25,'#dcff5688');oval(0,1,7,11,grad(-9,10,'#fff989','#e88610'),.4,'#743914',1.5);leaf(3,-7,.4,.39);line(-3,5,2,-5,'#fff793',1.8)})
}
function bez(p,t){let u=1-t;return [0,1].map(i=>p[0][i]*u**3+3*p[1][i]*t*u*u+3*p[2][i]*u*t*t+p[3][i]*t**3)}
const branch=[[540,820],[780,536],[1084,762],[1477,288]];
function coverArt(){
 soil(true);rect(0,220,930,560,grad(220,780,'#2a1416aa','#391419bd','#4d1e1600'));
 for(let i=0;i<=30;i++){let y=229+i*17;line(18,y,i%10?32:52,y,'#ffdd948f',i%10?1.6:3);if(!(i%10))txt(i/10,69,y,22,'#ffdf9d',kai)}
 let arc="M540 820 C780 536 1084 762 1477 288";
 for(let [w,col] of [[146,'#361517'],[129,'#62331d'],[117,'#9f4d22'],[98,'#d6812e'],[82,'#a04a1d']])path(arc,col,w);
 for(let i=0;i<40;i++){
 let h=rand(-48,60);
 path(`M540 ${820+h} C780 ${536+h+rand(-50,50)} 1084 ${762+h} 1477 ${288+h*1.6}`,i%3?'#60221477':'#ffcf588e',rand(1,4))
 }
 for(let i=0;i<150;i++){let t=rand(),[x,y]=bez(branch,t);y-=52+abs(t-.38)**2*100;oval(x,y,rand(5,19),rand(4,12),['#50561a','#818421','#afac2d'][i%3],-.37);if(!(i%8))leaf(x,y,rand(-1.8,.5),rand(.3,.74))}
 glow(1050,421,370,'#ffb63060');
 for(let i=0;i<5;i++){
 saved(145+i*133,384+sin(i*2.2)*14,[-.09,.04,-.075,.075,-.08][i],1,()=>{
 for(let [k,col,w] of [[12,'#351119',15],[7,'#974022',10],[3,'#f1a74a',4],[0,'#ffeab1',1]]){
 c.font='139px '+ink;c.textAlign='left';c.textBaseline='alphabetic';c.strokeStyle=col;c.lineWidth=w;c.strokeText('地下三厘米'[i],0,k);c.fillStyle=col;c.fillText('地下三厘米'[i],0,k)
 }
 if(i===2){leaf(62,-77,-1.07,.72);leaf(62,-78,.42,.82)}
 })
 }
 txt('雨点比卵还大。带六粒小家伙，搬到树根下。',143,464,31,'#ffe6b1',kai,'left',true,5);
 for(let i=0;i<18;i++)leaf(i%2?1430:0,rand(719,911),i%2?rand(-1.72,-.73):rand(.36,1.39),rand(1.65,4.6));
 for(let [x,y,s] of [[831,748,2.5],[882,747,1.4],[118,718,1.62],[1380,635,2.2]])mushroom(x,y,s,-.2)
}
function pollen(t){
 for(let i=0;i<43;i++){let x=(i*357.7)%W+12*sin(t*.54+i),y=810-(i*159.31+t*(3+i%6))%810;
 c.globalAlpha=.53+sin(t*1.5+i)*.38;glow(x,y,8,'#ffdc61a0');oval(x,y,1+i%3*.4,1.7,'#ffed88')}
 c.globalAlpha=1
}
let cover,earth,walls,dirty=true;
function drawHome(t){
 if(!cover)cover=layer(coverArt);c.drawImage(cover,0,0);
 for(let i=0;i<11;i++){let z=(i/11+t*.019)%1,[x,y]=bez(branch,z);if(x<830||x>1265)ant(x,y-73-abs(z-.38)**2*95,1,z>.5?-.64:-.38,1.08,t,t*12+i,i%3===1)}
 for(let i=0;i<10;i++)ant((i*153+35*t)%1530-40,196+sin(i)*4,1,0,.91,t,t*15+i,i%3===0);
 ant(1067,503,1,-.29,9.25,t,t*2.5,true,.63,1,'big');pollen(t)
}
function digButton(b,hover,down){
 saved(b.x,b.y+(down?4:0),0,1,()=>{
 rand=rng(73);glow(0,0,176,hover?'#fff24d99':'#ffa12d55');
 for(let [w,h,y,col] of [[151,56,7,'#351718'],[149,56,2,'#ffc455'],[145,51,3,'#9e421b'],[138,46,-2,hover?'#ffe688':grad(-46,45,'#ffdf70','#ffb634','#e57b1c')]])poly(clod(0,y,w,h,30),col);
 for(let i=0;i<29;i++){let a=rand(0,TAU);stone(139*cos(a),49*sin(a),rand(2,6))}
 leaf(-102,-27,-1.29,.78);leaf(-101,-29,-.14,.5);leaf(108,32,.9,.55);
 txt(b.text,0,-1,b.text.length>2?37:49,'#672711',kai,'center',true)
 })
}
function nest(i,w,h){
 let x=X(i),y=Y(i)+h*.58;
 for(let j=0;j<4;j++)path(`M${x-w*.83} ${y-12+j*4} q${w*.79} 35 ${w*1.66} 0`,['#6c361f','#db8f31','#975523','#f4ba52'][j],4);
 for(let j of [-1,1])for(let k=0;k<4;k++)leaf(x+j*(w*.44+k*6),y+7-k,j*.74-.28+k*j*.1,.48,'#fce692','#a96122')
}
function makeWalls(g){
 if(!earth)earth=layer(()=>soil(false));
 walls=layer(()=>{
 c.drawImage(earth,0,0);rand=rng(931);
 let chambers=[[H,95,54]];if(g.mode!=='well')chambers.push([A,78,53]);if(g.mode!=='bridge')chambers.push([B,88,57]);if(g.mode==='main')chambers.push([I(24,14),41,22]);
 let open=g.map.map((v,i)=>v===1?i:0).filter(Boolean);
 for(let i of open)for(let j=0;j<7;j++){
 let a=rand(0,TAU),x=X(i)+28*cos(a),y=Y(i)+28*sin(a);stone(x,y,rand(1,4));
 if(j===1)path(`M${x} ${y} q8 5 3 17 t6 16`,'#dc964caa',1)
 }
 let offsets=chambers.map(()=>Array.from({length:30},()=>rand(.94,1.07)));
 for(let [r,col] of [[26,'#3d191aaa'],[22,'#e69642'],[20,'#9e5023'],[18,'#24141a']]){
 for(let i of open){
 let x=X(i),y=Y(i),w=r+1.1*sin(i*2);oval(x,y,w,w,col);
 for(let j of [i+1,i+48])if(g.map[j]===1)line(x,y,X(j),Y(j),col,2*w)
 }
 chambers.forEach(([i,a,b],k)=>poly(offsets[k].map((z,j)=>[X(i)+(a*z+r-18)*cos(j*TAU/30),Y(i)+(b*z+r-18)*sin(j*TAU/30)]),col))
 }
 for(let [i,a,b] of chambers)if(b>27)nest(i,a,b);
 g.map.forEach((m,i)=>{if(m<2)return;
 saved(X(i),Y(i),0,1,()=>{
 poly(clod(0,0,19,19),'#592523');poly(clod(0,0,16.7,17),m===2?'#e9a457':'#39979b');
 for(let j=0;j<17;j++)oval(rand(-12,12),rand(-13,13),rand(.7,2.7),rand(.6,2),j%2?'#ffedb799':'#5c2a1d8c');
 path('M-7 -14 L1 -5 L-3 0 L5 6 L2 15 M-3 0 L-12 3 M1 -5 L9 -8',m===2?'#763415':'#aafffc',2.6)
 })});
 for(let [x,y,s] of [[105,429,1.2],[131,430,.75],[297,642,1.17],[325,638,.8],[1154,335,.88],[1301,319,1.23],[385,300,.74],[1003,531,.66],[1080,494,.99]])mushroom(x,y,s,-.18);
 });
 dirty=false
}
function slots(g,t){
 for(let i=0;i<g.eggs.length;i++){
 let [x,y]=slot(i);if(i===g.done)glow(x,y,27+sin(t*4)*5,'#ddff6299');
 oval(x,y,15,10,'#141818',-.24,i<g.done?'#ffd46e':'#9ea967',1.8)
 }
}
function slot(i){return [X(H)-37+i%3*37,Y(H)-15+floor(i/3)*25]}
function creatures(g,t){
 g.eggs.forEach((i,k)=>{
 if(i<0)return;

 if(i===H){let [x,y]=slot(g.arrivals.indexOf(k)),v=clamp((t-g.times[k])/.48);egg(mix(X(H),x,v),mix(Y(H),y,v)-88*v*(1-v),-.24)}
 else if(i===B||i===A){let slotIndex=i===A?0:k-(g.mode==='main'?2:0);egg(X(i)-39+slotIndex*25,Y(i)+9-6*(slotIndex%2),-.57)}
 else egg(X(i),Y(i),-.42)
 });
 for(let a of g.ants){
 let x=mix(X(a.at),X(a.next),a.p),y=mix(Y(a.at),Y(a.next),a.p);
 ant(x,y+4,a.dir,a.angle,1.12,t,a.phase,a.carry>=0,a.walk,a.depart==null?0:smooth((g.t-a.depart)/.4),'',a.seed,a.bow)
 }
}

const cracks={
 main:[[652,89],[649,123],[693,155],[670,182],[699,224],[678,261],[717,286],[700,314],[741,352],[713,375],[735,412]],
 right:[[905,89],[880,139],[913,165],[854,220],[887,266],[841,309],[875,349],[844,383],[869,409],[855,447]],
 side:[[551,89],[532,138],[591,180],[556,219],[579,272],[555,311],[605,349],[583,379],[611,408],[615,446]],
 left:[[451,89],[469,132],[444,178],[491,211],[475,253],[509,287],[485,312],[526,352],[502,383],[525,412]]
};
for(let k in cracks){
 let a=cracks[k],out=[],r=rng(603);
 for(let i=1;i<a.length;i++)for(let j=0;j<10;j++)out.push(a[i].map((v,z)=>mix(a[i-1][z],v,j/10)+(j?r(-3.6,3.6):0)));
 cracks[k]=out.concat([a.at(-1)])
}
function drop(x,y,s){
 saved(x,y,0,s,()=>{
 path('M0 -22 C-6 -9 -17 1 -10 10 C-4 18 9 16 12 6 Q14 0 0 -22',grad(-18,14,'#ecffff','#54edfc','#1698bf'));
 oval(-5,1,2.4,5,'#fff',.36)
 })
}
function weather(g,t){
 if(g.rain){
 c.save();c.globalAlpha=g.rain;rect(0,0,W,187,grad(0,187,'#142139db','#21375300'));
 for(let j=0;j<102;j++){
 let x=(j*207.6-120*t%1500+1500)%1500,y=(t*380+j*31.7)%110-20;
 line(x,y,x-6,y+16,'#b9f0ff99',1.3)
 }c.restore()
 }
 for(let [key,s] of Object.entries(g.eco.sources)){
 let p=cracks[key],x=p[0][0],u=s.age%1.37,z=clamp((u-.28)/.37);
 if(s.on){
 if(u<.28)drop(x+(1-u/.28)*35,-24+106*(u/.28)**2,1.42);
 else if(z<1){
 c.save();c.globalAlpha=1-z;oval(x,89,44*z,8*z,'#4cf7ff77',0,'#cffaff',2);
 for(let i=-4;i<=4;i++)if(i)drop(x+z*19*i,90-4*z*(1-z)*(12+abs(i)*8),.25);c.restore()
 }
 }
 c.save();c.globalAlpha=s.on?1:clamp(1-(g.t-s.stop)/3);
 c.beginPath();c.rect(0,86,W,580);
 g.map.forEach((v,i)=>{if(v&&abs(X(i)-x)<170&&Y(i)<470)c.rect(X(i)-15,Y(i)-15,30,30)});
 c.clip('evenodd');
 let q=p.slice(0,1+floor(90*clamp((s.age-.28)/.71)));
 poly(p,'#371714bb',3);
 if(q.length>1){
 poly(q,'#0f343e95',15);poly(q,'#145665',7);poly(q,'#92faff',2.2);
 let j=floor(clamp((u-.28)/.71)*90);if(j>1&&j<90)poly(q.slice(max(0,j-8),j+1),'#e7ffff',4)
 }
 c.restore()
 }
}
function wetLife(g,t){
 for(let i=864;i<1104;i++)if(g.wet[i])oval(X(i),Y(i)+12,17,5,'rgba(72,216,191,'+g.wet[i]/37+')');
 for(let [x,y] of [[90,210],[342,185],[1110,426],[1368,392],[79,462]])for(let j=0;j<4;j++){
 let z=x+j*8-12,k=y+21+j%3*9,d=z+sin(t*3+j)*4*g.rain,ph=(t*.59+x+j*.33)%1;
 let p=`M${z-9} ${y-9} q${j*8-12} 10 ${d-z+9} ${k-y+9}`;path(p,'#64351f',3.5);path(p,'#eaa248',1.3);
 if(g.rain)drop(d,k+(ph>.75?(ph-.75)**2*520:0),(.09+ph*.22)*g.rain)
 }
 for(let [x,y,col] of [[339,505,13],[1043,553,32],[923,612,30],[466,599,15]]){
 let i=I(col,18),h=clamp(max(g.water[i]*2,g.wet[i]/13));
 let color='rgba('+floor(192-115*h)+','+floor(127+119*h)+','+floor(82+145*h)+','+(.45+.55*h)+')';
 for(let j=0;j<7;j++){
 let a=j*.53-3.08,u=x+cos(a)*(29+j%3*8),v=y+sin(a)*(27+j%3*6);
 path(`M${x} ${y} Q${x+cos(a+.6)*17} ${y-9} ${u} ${v} m${(x-u)*.37} ${(y-v)*.37} q-9 -1 -7 -10`,color,1.4);
 if(h)glow(u,v,9*h,'#5afefe85');
 oval(u,v,1+h,1+h,color)
 }
 for(let j=0;j<4;j++)saved(x+j*7-11,y+2+3*sin(j),.14*j-.25,.56+h*.42,()=>{
 line(0,0,0,-10,color,2);oval(0,-10,2+4*h,2.4,color)
 })
 }
}
function drawWater(g,t){
 for(let i=336;i<1104;i++){
 let h=g.water[i];if(h<.006||g.plugs.includes(i))continue;
 // Draw falling water only between connected cells that carry a real downward flux.
 if(g.map[i+48]===1&&!g.plugs.includes(i+48)&&g.water[i+48]<.9&&i>=864){
 let top=Y(i)+11,bottom=Y(i+48)+15-g.water[i+48]*30;
 for(let k=-2;k<=2;k++){
 let u=X(i)+k*2.5+(k?sin(t*6+k):0),v=top+(t*147+k*13+33)%(bottom-top);
 line(u,top,u,bottom,k%2?'#13939eae':'#86f8f9b0',2.5);
 line(u,v,u,min(bottom,v+6),'#c8ffffcc',1.5)
 }
 }
 if(h<.12&&i>=864&&g.map[i-48]===1&&g.map[i+48]===1&&g.water[i-48]>.006){
 line(X(i),Y(i)-14,X(i),Y(i)+14,'#52dadd86',7)
 }
 let x=X(i),y=Y(i)+16,k=y-max(i>=864?3:1,32*h),w=(i===696&&g.mode==='main'?37:15.4);
 c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w,k);c.quadraticCurveTo(x,k+4*sin(i+t*4),x+w,k);c.lineTo(x+w,y);fill(grad(k,y,'#a4fcf9','#24a7a2','#125d6b'));
 if(h>.06){line(x-10,k,x-4,k+.4,'#effffe',1.5);oval(x+6,k+3,1.8,1.2,'#efffff')}
 }
 for(let [key,s] of Object.entries(g.eco.sources)){
 if(!s.on)continue;
 let i=mouths[key],x=X(i),y=Y(i)-11;
 if(mode==='well'&&screen==='play'){
 let n=Math.ceil(8-g.t%8);rect(x-36,y-58,72,30,'#104154',14,'#83fdf7',1);txt(n+' 秒',x,y-42,18,'#a6ffff',sans,'center',true)
 }
 if(!s.flow)continue;
 let j=i;while(g.map[j+48]===1&&j<864&&!g.plugs.includes(j))j+=48;
 let end=Y(j)+(g.plugs.includes(j)?-13:13);if(end<=y)continue;
 for(let l=-2;l<=2;l++){
 let u=x+l*3.6+sin(t*8+l)*.9;
 line(u,y,u,end,l%2?'#8cfafbca':'#0bbacbce',3.7);
 let v=y+((t*215+31*l+500)%(end-y));line(u,v,u,min(end,v+14),'#e6ffff',1.8)
 }
 for(let j=-3;j<=3;j++)if(j){let z=(t*2.5+abs(j)*.18)%1;oval(x+7*z*j,end-36*z*(1-z),1.7,2.5,'#b5ffff')}
 }
 if(g.drain&&g.water[mode==='well'?1037:1033]>.001){
 let x=X(mode==='well'?1085:1081);for(let j=0;j<4;j++)oval(x+sin(j*5+t*4)*10,661+(t*70+j*8)%26,2,4,'#a4ffff')
 }
}
function drawFlag(i,on,hover,t){
 saved(X(i),Y(i),0,1,()=>{
 if(hover){glow(0,-9,42,'#c6ff548f');c.shadowColor='#d2ff56';c.shadowBlur=8}
 oval(-5,10,9,3.7,hover?'#effd82':'#b57735',0,'#ffe791',1.2);line(-6,10,-6,-27,hover?'#fcff97':'#f7b946',3);
 if(on){path(flagShape,hover?'#ccff67':grad(-29,-12,'#d0f056','#4daa36'));path(flagShape,'#eff980',1.4);path('M-4 -23 Q3 -25 9 -22','#ecef8c',1.3)}
 oval(-6,-27,3.7,3.7,hover?'#ffffff':'#ffdc68');
 if(mode==='bridge')oval(0,-7,23+sin(t*4),26,'#ffffff00',0,hover?'#deff73':'#ffe687',2)
 })
}
function plugArt(i){
 let x=X(i),y=Y(i);oval(x,y,16,16,grad(y-16,y+16,'#e6a056','#9c512b','#602522'),0,'#ffd488',2);
 for(let u of [-1,1])line(x-7,y+u*7,x+7,y-u*7,'#ffebac',3)
}
function meeting(g,t){
 if(!g.contact)return;
 let x=g.touchX,y=g.touchY,z=y-15+sin(t*23)*1.5;
 for(let k of [-1,1])path(`M${x+k*18} ${y-7} Q${x+k*12} ${y-28} ${x} ${z}`,'#ffe681',1.6);
 glow(x,z,8+12*clamp(1-(t-g.touchAt)*3),'#ffef69bc');oval(x,z,2,2,'#fffbb8')
}

function ring(i,label,t,blue=false,big=false){
 let x=X(i),y=Y(i),r=(big?42:23)+2.5*sin(4*t+i),col=blue?'#93ffff':'#edff76';
 glow(x,y,r+19,blue?'#69ffff61':'#ecff435c');
 oval(x,y,r,r,'#ffffff00',0,col,2.7);
 saved(x,y,t*1.3,1,()=>{for(let a of [0,Math.PI])oval(r*cos(a),r*sin(a),3.8,3.8,'#ffffca')});
 if(!label)return;
 let w=label.length*18+21,h=y-r-22;
 rect(x-w/2,h-15,w,30,'#26191bf5',12,col,1.4);txt(label,x,h+1,17,col,sans,'center',true)
}
function sweep(list,t,blue=false,first=false){
 let z=(t%(first?5:3.2))/(first?2:2.3);if(z>1)return;
 let a=list[0],b=list.at(-1),x=mix(X(a),X(b),z),y=mix(Y(a),Y(b),z);
 let col=blue?'#9affff':'#fff279';
 glow(x,y,36,blue?'#55ffff90':'#ffcb38bb');
 saved(x,y,X(a)===X(b)?Math.PI/2:0,1,()=>{
 path('M-8 -9 L7 0 L-8 9','#723819',7);path('M-8 -9 L7 0 L-8 9',col,4);
 for(let j=0;j<11;j++){let p=(j*.23+t*1.8)%1;oval(-34*p,(-1)**j*(sin(p*3)*16+3),2,1.5,col)}
 })
}
function guides(g,t){
 if(g.ants.some(a=>a.blocked)&&g.plugs.length)for(let i of g.plugs)ring(i,'可拔',t);
 if(mode==='main'){
 if(g.broken&&!dug(shaft))sweep(shaft,t-g.broken,true);
 else if(!dug(mid))sweep(mid,t,false,true);
 else if(g.stage<=2&&!dug(upper))sweep(upper,t-g.midAt);
 else if(g.stage<=2&&!upperFlag()&&!g.accept){ring(F,'插旗',t);c.setLineDash([4,3]);rect(X(F)-15,Y(F)-15,30,30,'#caff3520',5,'#dfff71',2);c.setLineDash([])}
 else if(!dug(shaft))sweep(shaft,t-(g.flagAt||0),true);
 else if(!g.broken)ring(M,'试水',t,true);
 else if(g.stage===4){
 if(!g.third){ring(L,'高坡',t);ring(M,'捎种',t,true)}
 else if(!g.plugs.includes(T)&&!g.fourth)ring(T,'封水',t,true);
 if(g.fallen&&!dug(door))sweep(door,t-g.fallen);
 else if(g.bendAt&&!dug(bend)){sweep(bend.slice(0,3),t-g.bendAt,true);sweep(bend.slice(2),t-g.bendAt+1.6,true)}
 }else if(g.stage===5&&g.flags.length)ring(g.flags[0],'收旗',t)
 if(!g.broken)txt('薄壁',X(M)-46,Y(M),16,'#98f9ef',sans,'center',true,4);
 if(g.seed===S)txt('种子',X(S),Y(S)+38,16,'#f0eb83',sans,'center',true,4);
 txt('树根高地',X(H),Y(H)-76,21,'#fff6bc',kai,'center',true,5);
 if(g.eggs.includes(B))txt('下窝',X(B),Y(B)-80,20,'#fff2cc',kai,'center',true,5);
 for(let i of rings()){
 if(i!==B){
 let a=g.ants.find(a=>choices(a).includes(i)),path=[a.at,...pathFor(a,i)];
 for(let f=(t*2.25)%1;f<path.length-1;f++){
 let j=floor(f),u=f-j,x=mix(X(path[j]),X(path[j+1]),u),y=mix(Y(path[j]),Y(path[j+1]),u);
 oval(x,y,2.6,2.6,'#ebff89')
 }
 }
 ring(i,({[B]:'出发',[J]:'高坡',[Q]:'低道',[C]:'中道',[F]:'上弧',[R]:'向右',[K]:'汇合',[H]:'入巢'})[i],t,false,i===B)
 }
 }else if(mode==='well'){
 if(!g.ready){sweep([932,980],t,true);sweep([941,989],t,true)}
 else{let i=floor(t/8)%2?792:785;if(!g.plugs.includes(i))ring(i,'封',t,true)}
 }
 if(mouse.x>0&&mouse.y>90&&mouse.y<702&&hotFlag<0&&ringHit()==null){
 c.setLineDash([5,4]);rect(X(mouse.i)-14,Y(mouse.i)-14,28,28,'#ffffff0e',4,g.map[mouse.i]?'#fff8d6':'#ff913f',2);c.setLineDash([])
 }
}
function growingLine(p,u,pens){
 let n=clamp(u)*(p.length-1),j=floor(n),q=p.slice(0,j+1);
 if(j<p.length-1)q.push(p[j].map((v,i)=>mix(v,p[j+1][i],n-j)));
 for(let [w,col] of pens)poly(q,col,w)
}
function life(g,t){
 if(g.sprout)for(let j=0;j<3;j++){
 let a=Array.from({length:65},(_,k)=>[609+2.46*k,642+5*j+sin(k*.2+j)*6]);
 let z=clamp((t-g.sprout)/(3+j));
 growingLine(a,z,[[6,'#2c2817'],[3.6,'#5fab51'],[1,'#ffef83']]);
 for(let i=8+j*4;i<64;i+=14)leaf(...a[i],j===1?1.83:-.26,.42*smooth((z-i/64)*8))
 }
 if(g.eco.seedAt!=null){
 let u=t-g.eco.seedAt,z=clamp(u/2);
 let p=Array.from({length:41},(_,k)=>[1283+2.65*k,227-2.3*k-11*sin(k*.16)]);
 growingLine(p,z,[[6,'#3e351b'],[3.4,'#afce42'],[1,'#ffeb87']]);
 for(let j=0;j<4;j++)leaf(...p[8+10*j],j%2?.85:-1,.74*smooth((u-.4-j*1.84)*2));
 if(g.seed===H)seedArt(1270,259,.84)
 }
}
function bloom(t){
 let p=[],a=[[1270,259],[1362,203],[1198,193],[1204,158]],b=[[1204,158],[1208,123],[1120,141],[1125,80]];
 for(let j=0;j<=90;j++)p.push(j<50?bez(a,j/50):bez(b,(j-50)/40));
 growingLine(p,(t-.08),[[18,'#52291a'],[14,'#678325'],[9,'#bbdb51'],[3,'#ffef8c']]);
 [14,30,46,61,76].forEach((k,j)=>leaf(...p[k],[.75,-.35,1.26,-1.75,.73][j],1.16*smooth((t-.08-k/90)*4),'#f8ff7e','#669326'));
 let spr=smooth((t-.91)/.62);
 if(spr>0){
 let u=clamp((t-.91)/.91);
 for(let i=0;i<32;i++)if(u<1)oval(1125+(i%2?1:-1)*(28+i*2.9+sin(i*4)*17)*u,88-4*u*(1-u)*(54+sin(i*7.2)*27+cos(i*2.4)*17),(.8+i%4)*(1-u),(.9+i%3)*(1-u),'#a6602b');
 saved(1125,82,0,1,()=>{
 let stem=Array.from({length:41},(_,j)=>bez([[0,2],[-7,-43],[45,-49],[14,-126]],j/40));
 growingLine(stem,spr,[[19,'#33651d'],[13,'#83ba2b'],[4,'#ffff80']]);
 leaf(7,-20,-1.56,2.12*smooth((spr-.21)*2));leaf(21,-49,.88,2.17*smooth((spr-.46)*2));
 let [x,y]=stem[floor(spr*40)];flower(x,y,t)
 })
 }
}
function flower(x,y,t){
 let z=smooth((t-1.27)/1.09);
 saved(x,y,0,.11+.96*z,()=>{
 glow(0,0,172,'#ffed5cb5');
 for(let j=0;j<3;j++){
 let n=[15,13,11][j],v=smooth((t-1.27-j*.14)/.81);
 for(let k=0;k<n;k++)saved(0,0,k*TAU/n+j*.49,[1,.8,.59][j]*(.3+.7*v)*(1+.037*sin(k*7.4+j)),()=>{
 let d='M-6 -9 C-13 -27 -42 -102 -4 -95 Q0 -86 4 -95 C42 -102 13 -27 6 -9Z';
 path(d,grad(-96,-13,...[['#fffba4','#ffb320','#e27510'],['#fffff5','#fff6b6','#ffaf32'],['#fff56b','#ffba0c','#ec5b13']][j]));path(d,'#dc751abe',1.45);
 for(let i=-1;i<=1;i++)path(`M0 -11 Q${i*9} -40 ${i*12} -77`,'#f682225c',1.1)
 })
 }
 oval(0,0,27,27,grad(-26,27,'#ffd73a','#9d4410','#5f240e'),0,'#ffda42',3);
 for(let j=0;j<93;j++){let r=2.55*sqrt(j);oval(cos(j*2.4)*r,sin(j*2.4)*r,1.86,1.86,j%3?'#ffbf28':'#fff77b')}
 })
 if(z>0){
 c.save();c.globalAlpha=z;c.globalCompositeOperation='lighter';
 for(let j=0;j<3;j++)poly([[x-11+j*10,y+77],[x+14+j*10,y+77],[26+90*j,253],[-57+j*90,249]],grad(y,253,'#fff16a36','#ffc82c05'));
 for(let i=0;i<50;i++){let u=(i*47.6+t*34)%290;oval(x+(i*139.41)%322-142+sin(t+i)*7,y+u+47,1.5,2.4,'#ffd865ab')}
 c.restore()
 }
}

