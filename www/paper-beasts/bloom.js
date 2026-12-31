'use strict'
function eyes(x=0,y=0,s=1,open=false,happy=false){save(x,y,0,s);for(let i of [-1,1]){oval(i*17,6,5,3,'#f37868');if(happy||time%3.9<.12)line([[i*9-4,0],[i*9,-2],[i*9+4,0]],N,2.5);else{oval(9*i,-2,3.6,6,N);dot(9*i-1,-4,1.4,W)}}if(open)oval(0,7,4,5,'#af3b56',N,2);else line('M-5 5 Q0 12 5 5',N,2);end()}
function comma(x,y,s=1,dir=1,pose='',a=0){let w=sin(time*12),run=pose==='run',fly=pose==='fly',t=run?w*7:sin(time*3)*1.6
save(x,y+t,a,s*dir,s);let blue=grad(-45,-50,29,42,'#316bca','#213f85','#121d43')
for(let j of [-1,1]){save(-21,29,j*.18+w*.07);let q=sketch('M3 3 Q-35 -28 -105 2 L-84 11 L-99 27 Q-55 4 2 21',j===1?R:'#c12542',3);line('M-17 3 Q-41 -10 -81 3','#ffbb8c',3);end()}
save(0,0,run?w*.16:0,1,fly?1.44:run?.84:1);sketch('M-33 1 Q-38 55 -65 70 Q10 84 41 0',blue,4);end()
for(let i of [-1,1]){let xx=i*(pose==='pull'?31:66),yy=fly?-39:pose==='pull'?49:21+(run?i*w*32:8);let p=[[32*i,6],[54*i,14],[xx,yy]];line(p,N,15);line(p,B,8);oval(xx,yy,12,14,W,N,3);dot(xx-8*i,yy-6,5,W,N,2)}
let q=sketch('M-53 -4 C-60 -32 -38 -63 -3 -64 C35 -67 59 -43 55 -3 C51 53 -39 57 -53 -4',blue,4);hatch(q,-64,-44,39,85,'#10194588');line('M-42 -22 Q-39 -44 -13 -51','#83ceff',5);dot(-29,-33,6,W);dot(-17,-42,2.7,W)
for(let i of [-1,1]){let X=i*19+9;if(pose==='hurt'||time%3.9<.13)line([[X-12,-5],[X,-10],[X+11,-4]],W,4);else{oval(X,-6,16,21,W,N,2);oval(X+4,-4,7,11,N);dot(X+6,-9,3,W)}}line('M3 18 Q12 26 21 17',W,3);sketch('M-35 30 Q-2 43 33 28 L30 41 Q-9 56 -38 43',R,3);end()}
function eraser(x,y,s=1,a=0,crush=0){save(x,y,a,s*(1-crush),s*(1+crush));let q=sticker([[-55,-23],[-42,-39],[59,-39],[59,16],[43,33],[-55,33]],W);poly([[-55,-23],[-42,-39],[59,-39],[43,-23]],'#f1ead8');poly([[43,-23],[59,-39],[59,16],[43,33]],'#b2b4c6');hatch(q,45,-32,16,65);box(1,-23,42,56,B,N);box(2,-23,16,56,R);poly([[1,-23],[14,-39],[59,-39],[43,-23]],'#719bd8');txt('2B',25,4,17,W);for(let i of [-1,1]){dot(-25+12*i,4,4);line([[-25+i*6,-3],[-25+i*19,-11]],N,4)}line('M-33 21 Q-25 11 -17 21',N,3);end()}
function star(x,y,s=1,a=0,face=true){save(x,y,a,s);let p=[];for(let i=0;i<10;i++){let r=i%2?25:45;p.push([sin(i*PI/5)*r,-cos(i*PI/5)*r])}let q=sticker(p,grad(0,-39,0,39,'#ffff9a',Y,'#ff9b39'),3.5);hatch(q,-39,18,80,26,'#ba602e78');dot(-6,-20,4,W);if(face)eyes(0,1,1);end()}
function boat(x,y,s=1,sail=true,a=.04*sin(time*3)){save(x,y,a,s);if(sail){line([[0,-4],[0,-87]],N,4);sketch('M5 -75 Q47 -50 49 -12 H5',Y);sketch('M-6 -68 L-45 -13 H-6',W);poly([[0,-87],[24,-78],[0,-72]],R)}let q=sticker('M-68 -6 Q-25 2 66 -6 Q48 38 6 35 Q-45 39 -68 -6','#76baee');hatch(q,-60,21,114,18);eyes(0,12);end()}
function bug(x,y,i=0,s=1,fly=false){save(x,y,0,s);for(let j=-1;j<2;j++)line([[j*18,9],[j*20+7*sin(14*time+j*3),31]],N,4);if(fly)for(let j of [-1,1])oval(j*14,-30,12,26,'#fffef0c4',N,1.6,j*(.6+sin(34*time)*.4));sticker('M-33 11 C-38 -36 33 -38 36 11 Q1 27 -33 11',i?Y:R);for(let j=0;j<3;j++)dot(j*13,-7+j%2*15,4,B);dot(-26,0,19,W,N);eyes(-27,1,.68);line('M-32 -15 q-18 -20 -17 -6 M-20 -15 q-4 -25 8 -17',N,2.5);end()}
function plane(x,y,s=1,a=0){save(x,y,a,s);sticker([[-54,-13],[56,-22],[-9,31],[-18,9]],W);poly([[-18,9],[56,-22],[-7,15],[-9,31]],'#82c7ff');end()}
function balloon(x,y,s=1){save(x,y,0,s);sticker('M0 43 C-75 -4 -30 -54 0 -46 C39 -51 59 -3 0 43',grad(-28,-40,31,32,'#ffb4ac',R,'#bf3258'));line('M0 -45 Q-36 -1 0 40 Q39 -6 0 -45',W,2);oval(-19,-21,4,9,W,null,0,.45);poly([[0,39],[-7,50],[7,50]],R);end()}
function mail(x,y,s=1){save(x,y,.08*sin(time*11),s);for(let i of [-1,1]){save(i*18,-1,i*sin(time*19)*.38,i,1);sketch('M0 5 Q31 9 38 -20 Q16 -11 0 -12',W);line('M10 0 l17 -5',L,2);end()}box(-26,-16,52,33,W,N,2.8,3);poly([[-25,-14],[25,-14],[0,5]],'#ffdf9e');dot(0,4,7,R,N,1.6);dot(-1,2,2,W);end()}
const catPts=[[-34,11],[-30,-35],[-13,-22],[11,-21],[30,-36],[36,10],[20,30],[-21,30]],beanPts=[[-33,8],[-27,-17],[-13,-28],[10,-28],[27,-20],[34,7],[26,24],[8,31],[-20,29]]
function pet(x,y,id,s=1,air=false,happy=false,group=null){
save(x,y,0,s,s)
if(group?.length){let [l,t,r,b]=groupBox(group),z=min(85/(r-l||1),78/(b-t||1)),cx=(l+r)/2,cy=(t+b)/2;save(0,0,0,z);c.translate(-cx,-cy);for(let p of group)drawPart(p,true);end();let a=worldPts(group[0]),best=-1e5,f=[0,0];for(let X=-32;X<34;X+=4)for(let H=-28;H<30;H+=4){let v=[cx+X/z,cy+H/z];if(!inside(a,v))continue;let k=min(...a.map((u,i)=>distSeg(v,u,a[(i+1)%a.length])))*z-hypot(X,H)*.16;if(k>best){best=k;f=[X,H]}}eyes(...f,cl(best/14,.5,1),air,happy)}
else{let mint=id===-2,base=mint?'#72ddba':'#ffa14c'
if(mint)for(let i of [-1,1])leaf(0,-19,i*.79+sin(5*time)*.17,.54,T)
let q=sticker(mint?'M-33 5 C-32 -44 29 -40 34 4 C38 43 -36 41 -33 5':catPts,grad(0,-33,0,31,base,mint?'#b3f3d8':'#ffdb89'),3.5)
clip(q,()=>oval(0,33,23,18,'#fff3cc'))
if(!mint){for(let i of [-1,1])poly([[i*25,-25],[i*17,-17],[i*27,-14]],'#ed7960',null);for(let i=-1;i<2;i++)line([[i*8,-19],[i*7,-13-abs(i)*2]],'#e97935',3)}
for(let i of [-1,1])oval(18*i,28+2*i*sin(9*time),7,5,base,N,2.3);eyes(0,4,1,air,happy)}
end()}
function flower(g){let night=g.round%3===2,even=g.round%3===0,w=g.pets.filter(p=>p.ok).length,u=g.bloom?cl(g.bloom/.62):0
save(640,538);sticker('M-81 -14 Q-33 -22 0 -4 Q45 -20 81 -14 L93 14 L0 23 L-94 14',R);for(let i of [-1,1]){save(0,0,0,i,1);poly('M0 -4 Q37 -25 74 -22 L86 5 Q29 2 0 18',W);line('M3 6 Q35 -7 71 -8',O,1.7);end()}box(18,7,10,23,R);end()
let X=640+sin(time*2)*4
function stem(p){line(p,W,19);line(p,N,14);line(p,T,10);line(p,'#94df83',3)}
stem('M640 534 Q605 450 '+X+' 353')
for(let [i,p] of g.pets.entries()){let [x,y]=platform(p,i);stem('M640 524 Q'+x+' 470 '+x+' '+(y+35));leaf(633,468,i?1.02:-1.14,.9);let col=p.ok?Y:i?'#5dd5ac':'#ff8562';save(x,y+30);sticker('M-63 0 Q0 66 63 0',col);oval(0,0,63,10,col,N,2);for(let j=-1;j<=1;j++)dot(j*13,0,2.5,N);if(p.ok){txt('✓',0,19,19,N);if(p.land<.6)alpha(1-p.land/.6,()=>oval(0,0,72+p.land*37,14+p.land*12,null,W,4))}else txt('↕',0,-32+4*sin(time*4),28,N);end()}
save(X,353+sin(time*2)*3)
for(let j=0;j<2;j++)for(let i=0;i<8;i++){let z=(.46+.54*smooth((u-.12*j)*1.16)+.08*sin(u*PI*3))*(1-.28*j);save(0,0,i*PI/4+j*.38,z);let col=(night?['#b697ff','#75e5d7']:even?['#fff9e8','#ffc288']:['#ff7869','#ffbd5e'])[j];sketch(night?'M0 -87 Q-41 -44 0 -9 Q41 -44 0 -87':'M0 -10 C-76 -99 75 -102 0 -10',col,2.6);end()}
if(u)glow(0,0,79);dot(0,0,27+u*6,Y,N,3);if(w)eyes(0,0,1.1,false,!!u);else line('M-16 0 q6 6 11 0 M5 0 q6 6 11 0',N,2.6)
if(g.bloom&&g.bloom<1.8)alpha(cl(2-g.bloom),()=>{for(let i=0;i<46;i++){let a=i*2.4,r=65+(90+i*4)*sqrt(g.bloom);sparkle(cos(a)*r,sin(a)*r+g.bloom**2*48,4+i%6,colors[i%6])}})
end()}
