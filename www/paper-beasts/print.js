'use strict'
const cache=new Map()
function buffer(fn){let b=document.createElement('canvas');b.width=1920;b.height=1080;let old=c;c=b.getContext('2d');setup();fn();c=old;return b}
function cached(key,fn){if(!cache.has(key)){if(cache.size>=6)cache.delete(cache.keys().next().value);cache.set(key,buffer(fn))}c.drawImage(cache.get(key),0,0,1280,720)}
function grain(n,k,big=false){let rand=seed(k);for(let i=0;i<n;i++){c.fillStyle=i<n*.52?'#82456b0c':'#ffffe817';let s=.26+rand()*2;c.fillRect(rand()*1280,rand()*720,s,big?s:.65)}}
function paper(){cached('paper',()=>{box(0,0,1280,720,grad(0,0,1280,720,'#ddcfac','#fff8df','#fffbee','#fff5da','#e5d7b4'));let r=seed(34732)
for(let i=0;i<126000;i++){c.fillStyle=i<74000?'#75381d11':'#ffffff88';c.fillRect(r()*1280,r()*720,r()*2.5,.25+r()*.84)}
for(let y=22;y<720;y+=40){line([[0,y+1],[1280,y+1]],'#ffffffae',1);line([[0,y],[1280,y]],'#557aae50',1)}
for(let x=86;x<1280;x+=40)line([[x,0],[x,720]],'#3a78bd25',1)
for(let x of [80,86])line([[x,0],[x,720]],'#d6374966',1.4)
box(0,0,64,720,grad(0,0,64,0,'#55322155','#71442300'))
for(let y=39;y<720;y+=80){dot(38,y+3,13,W);dot(38,y,12,'#151c32','#997444',2);save(0,y);let p='M-12 19 C14 22 48 13 37 -2 Q28 -14 -9 -9';save(1,5);line(p,'#452a3566',12);end();line(p,'#333247',12);line(p,'#858696',8);save(0,-2);line(p,'#fffce5',2);end();end()}})}
function cloud(x,y,s=1){save(x,y,0,s);let q='M-77 15 C-104 -9 -70 -37 -43 -28 C-28 -84 39 -63 44 -29 C89 -42 104 13 77 15 Z';save(1,7);paint(q,'#27366126');end();paint(q,'#fffdf0','#fffbea',2);line('M-65 9 H63','#b0b4c3',1.8,[6,6]);end()}
function sun(x,y,r=43,moon=false){glow(x,y,r*2.3);if(moon){save(x,y,0,r/43);poly('M14 -41 A43 43 0 1 0 42 8 Q-16 11 14 -41',W,O,1.7);end()}else{dot(x,y,r,Y,W,4);for(let i=0;i<13;i++){let a=i*TAU/13;line([[x+(r+9)*cos(a),y+(r+9)*sin(a)],[x+(r+19)*cos(a),y+(r+19)*sin(a)]],Y,4)}}}
function city(x,y,n=8,d=55,night=false,opacity=.42){let rand=seed(122+n);alpha(opacity,()=>{for(let i=0;i<n;i++){let X=x+i*d,h=38+rand()*58;save(X,y);let f=night?'#394773':'#fdf4d7';box(6,-h-11,6,18,f,N,1);let q=box(-d*.4,-h,d*.8,h,f,N,1.2);hatch(q,d*.17,-h,d*.22,h,'#1c3f6855');poly([[-d*.48,-h],[0,-h-21],[d*.48,-h]],i%2?'#da6b56':'#51669a',N,1.3);for(let j=0;j<2;j++)for(let k=13;k<h-4;k+=17)box((j-.5)*d*.35-4,k-h,8,10,night?Y:'#6a88a0');end()}})}
function waves(y,n=7,col='#4f87b4'){for(let j=0;j<n;j++)for(let x=j%2*30;x<1280;x+=63)line('M'+x+' '+(y+j*23)+' q14 9 28 0 q14 9 28 0',col,1.6)}
function mountains(y,f,s,r){for(let x=-80;x<1280;){let w=63+137*r(),h=s*(.22+r()*.74);poly([[x-12,650],[x,y],[x+w*.49,y-h],[x+w,y],[x+w+14,650]],f,null);poly([[x+w*.49,y-h],[x+w*.35,y+12],[x+w+6,y+12]],'#33205522',null);x+=w*.86}}
function leaf(x,y,a,s,col='#49ac80'){save(x,y,a,s);poly('M0 0 Q-25 -29 0 -65 Q25 -28 0 0',col,null);poly('M0 0 Q-25 -29 0 -65 Z','#14285436',null);line([[0,-3],[0,-58]],'#fef9bb90',1.5);end()}
function daisy(x,y,s=1,f=W){save(x,y,0,s);for(let i=0;i<5;i++){c.rotate(TAU/5);oval(0,-7,4,7,f)}dot(0,0,4,Y,O,1);end()}
function mill(x,y,s=1,a=0){save(x,y,0,s);poly([[-17,3],[17,3],[8,-58],[-8,-58]],W,B,1.6);box(-4,-14,8,16,B);save(0,-53,a);for(let i=0;i<4;i++){c.rotate(PI/2);poly([[0,-4],[0,-49],[13,-40],[7,-14]],i%2?Y:'#ec7056',B,1.5);for(let k=16;k<39;k+=6)line([[0,-k],[8,-k]],W,1)}dot(0,0,6,Y,B);end();end()}
function lighthouse(x,y,s=1){save(x,y,0,s);poly([[0,-123],[-386,-239],[-394,-103]],'#ffee8580',null);let q=poly([[-29,0],[29,0],[15,-110],[-15,-110]],W);clip(q,()=>{for(let i=-110;i<0;i+=36)line([[-31,i],[31,i+24]],R,17)});box(-18,-140,36,31,Y,N,2);poly([[-27,-140],[0,-164],[27,-140]],R);end()}
function valley(type=0,moved=[],cut=false){let night=type===1||type===4,even=type===2,gap=type===3,r=seed(782),cols=night?['#182459','#344184','#7362a3','#eda2ae']:even?['#ed877e','#ffbc8e','#ffdaa2']:gap?['#5faec9','#acdcd8','#ffe9b3','#ffb587','#ed7d73']:['#5bc1ce','#beeae3','#fff4cf']
box(-20,-10,1320,760,grad(0,84,0,565,...cols))
if(night){for(let i=0;i<380;i++)dot(1280*r(),70+r()*390,r()*1.7,W);line([[120,225],[231,142],[326,215],[417,183],[466,216]],'#fff9e88a',1.6,[4,6]);sun(1019,200,42,true)}
else{if(!cut)sun(even?232:1038,even?229:195,even?64:37);for(let a of [[124,270,.9],[370,193,.53],[755,232,.72],[1173,298,.8]])if(!moved?.some(i=>cloudSpots[i][0]===a[0]))cloud(...a);for(let i=0;i<5;i++){save(780+r()*150,155+r()*55);line('M-9 -3 Q-3 -5 0 1 Q4 -6 10 -4',B,1.6);end()}}
let f=night?['#a17cb1','#6c629a','#3c457d']:gap||even?['#f6b18d','#ed8b78','#bb6366']:['#95cac4','#64b1ab','#49949b']
f.forEach((col,i)=>mountains(418+i*44,col,152-i*20,r));city(53,457,13,96,night,.7)
if(gap||type===4){for(let i=0;i<9;i++)line('M'+(380+70*i)+' 515 q35 -115 70 0','#652f5c59',9);for(let side of [0,1])for(let i=0;i<48;i++){let x=r()*510,y=395+.33*x+r()*74;save(side?1280-x:x,y);tree(0,0,.3+r()*.55,i%2?'#274175':'#475282');end()}}
else{box(0,453,1280,267,grad(0,453,0,640,night?'#61649e':'#92ddd4',night?'#252858':'#3b99ac'));waves(466,8,'#ffffff5e');if(even){lighthouse(143,462,.74);lighthouse(1115,458,.85);balloon(948,190,.7)}else if(type!==5){mill(241,445,.86,.47);mill(962,436,.6,-.3)}
for(let side of [0,1]){save(side?1280:0,0,0,side?-1:1,1);for(let j=0;j<3;j++)for(let x=0;x<550;x+=19){let y=516+40*j+min(93,x*.36);leaf(x,y,-.64+r()*1.7,.55+r()*1.1,night?['#5577a9','#2f4b8a','#233263'][j]:['#84c777','#3aab87','#177873'][j]);if(r()>.6)daisy(x,y-28,.56+r()*.7,r()>.45?W:Y)}for(let x=20;x<213;x+=23)leaf(x,66,PI-r(),.7+r()*.7,night?'#324479':'#239082');end()}}
alpha(night?.48:.66,()=>{grain(66000,6006,true);grain(79000,782)})}
function tree(x,y,s=1,f=T){save(x,y,0,s);box(-4,-20,8,22,O);for(let j=0;j<3;j++)poly([[-26+j*5,-13-j*19],[0,-58-j*17],[26-j*5,-13-j*19]],f,null);end()}
function grid(back){let r=seed(777);box(0,0,1280,720,back?'#24376a':'#fff9e6');for(let i=0;i<1280;i+=18){let col=back?'#bdbbfd32':'#6898ab46';line([[i,0],[i,720]],col,i%90?1:2);line([[0,i],[1280,i]],col,i%90?1:2)}if(back)for(let i=0;i<150;i++)dot(1280*r(),720*r(),r()*2,colors[i%6]);alpha(.095,()=>{for(let [x,y,s] of [[147,198,1],[1034,320,1.6],[367,495,.7],[828,143,.8]]){save(x,y,0,s);for(let i=0;i<24;i++){c.rotate(PI/12);box(-4,-71,8,14,B)}dot(0,0,57,null,B,13);dot(0,0,18,null,B,5);end()}});grain(39500,782)}
function ruler(x,y,w,h=18){box(x,y+6,w,h,N,N,2,3);box(x,y,w,h,grad(x,y,x,y+h,'#ffef96','#f5b348'),N,2,3);for(let j=7;j<w;j+=11)line([[x+j,y+1],[x+j,y+(j%55===7?h*.7:h*.36)]],N,1.35)}
function bank(x,y,w,wood=false){let q=box(x,y,w,660-y,'#375084',N,3);hatch(q,x,y,w,660-y,'#13245190',5);poly([[x,y],[x+w*.38,y+41],[x+w,y]],'#688cca');for(let i=12;i<w;i+=82)dot(x+i,y+28,4,W,N);if(wood)ruler(x,y,w);else{box(x,y,w,18,W,N,3);line([[x,y+7],[x+w,y+7]],B,1)}}
function torn(y=103,b=629,x=68,w=1200){let r=seed(42),p=[];for(let i=x;i<x+w;i+=12)p.push([i,y+sin(.044*i)*3+r()*7]);for(let i=x+w;i>=x;i-=12)p.push([i,b+r()*9]);return sticker(p,W,1.5)}
function stage(key,fn){cached('stage'+key,()=>{paper();let p=torn();clip(p,fn);tape(129,122,-.23);tape(1202,121,.3)})}
function frame(key,fn){cached('frame'+key,()=>{paper();let q=box(36,84,1211,492,W,N,5,19);clip(q,fn);line(q,N,3)})}
