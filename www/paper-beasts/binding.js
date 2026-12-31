'use strict'
let active='',pre=+new URLSearchParams(location.search).get('page')||0
if(!Number.isInteger(pre)||pre<1||pre>8)pre=0
const titles=['','救第一个点','弹上页眉','圆圈是门','改错带','留墨给谁','透光纸剧场','不许画直线','共用一圈']
function within(p,b){return abs(p[0]-b.x)<=b.w/2&&abs(p[1]-b.y)<=b.h/2}
function button(id,label,x,y,w,h,fn,col=W,size=18,icon='',sub=''){
let b={id:String(id),label:label||({course0:'两道一样的坎',course1:'穿过纸迷宫',star:'星星引路',bugs:'双虫拉门'})[id]||String(id),x,y,w,h,fn},over=within(mouse,b),down=active===b.id;buttons.push(b)
save(x,y+(down?2.5:over?-1.7:0));let l=-w/2,t=-h/2,dark=[B,T,V,N,R,'#157d89'].includes(col),ink=dark?W:N
if(!down)box(l+2,t+(sub?6:3),w,h,sub?N:'#17275244',null,0,sub?13:8)
if(sub){let p=[[l,t+3],[l+48,t],[0,t+1],[-l-7,t],[-l,t+13],[-l-3,0],[-l,-t-7],[-l-12,-t],[0,-t-1],[l+7,-t],[l,-t-8],[l+3,0]];poly(p,col,N,3);line([[l+11,t+7],[-l-10,t+7]],'#fffffa63',1.4,[5,5]);txt(label,-65,0,33,W);txt('|',16,-1,26,W);txt(sub,99,1,21,W);txt('›',192,-3,37,W);save(-172,0);if(id==='maker'){c.rotate(.66);box(-6,-21,12,31,W);poly([[-6,13],[6,13],[0,23]],W,W)}else{for(let j=0;j<6;j++){c.rotate(PI/3);oval(0,-12,5,9,W)}dot(0,0,6,Y)}end()}
else{box(l,t,w,h,col,dark?N:'#968c7a',dark?2.1:1.25,8);txt(label,icon?10:0,0,min(size,(w-(icon?28:8))/max(1,label.length)),ink);if(icon)txt(icon,l+14,0,16,dark?Y:B)}
if(over)box(l+4,t+4,w-8,h-8,null,dark?Y:T,2,6);end();return over}
function soundBtn(x,y,w=80){button('sound',album.mute?'静音':'声音',x,y,w,38,mute,album.mute?Y:W,16,album.mute?'×':'♪')}
function mute(){album.mute=!album.mute;put('album',album);tone(490,780)}
function tip(t,y=679,w=790,x=680){save(x,y,-.006);box(-w/2+3,-25,w,55,'#62453138');poly([[-w/2,-28],[w/2,-28],[w/2-6,0],[w/2,28],[-w/2,28],[7-w/2,0]],'#ffe499',null);txt(ttl>0?notice:t,0,0,min(23,(w-24)/(ttl>0?notice:t).length),N,'pen');end()}
function veil(title,x=144,y=63,w=992,h=591){buttons=[];box(0,0,1280,720,'#111d46aa');sheet(x+6,y+4,w,h,'#e2c88e');sheet(x,y,w,h);txt(title,640,y+43,30,B,'pen');button('close','返回',x+w-69,y+40,98,40,()=>modal='',B)}
function titleInk(skip=false){let strokes=[
'M8 8 V52 H66 V8 H8 M4 79 H68 L61 126 L43 124 M36 54 Q37 107 2 129 M95 17 V91 M128 0 V127 L105 126',
'M2 37 H39 M22 2 V124 L9 123 M1 87 L41 68 M89 1 L94 12 M48 31 V15 H138 V30 M69 32 L45 62 M65 39 L85 40 Q80 64 43 81 M59 56 L68 62 M53 68 L60 72 M99 39 H129 L114 57 M95 34 Q105 65 141 75 M78 74 H110 M57 91 H131 M94 93 V133 L81 132 M70 107 L47 128 M114 105 L138 126',
'M2 38 H42 M23 2 V128 L8 127 M2 85 L41 66 M85 2 V33 M87 17 H132 M58 36 V88 H124 V36 H58 M61 62 H121 M44 107 H138 M91 88 V135',
'M63 5 L12 19 M1 49 H135 M44 16 V128 L21 125 M3 99 L70 72 M82 1 Q86 101 125 128 L137 105 M122 64 Q103 106 66 122 M108 9 L128 29']
save(129,166,-.082);strokes.forEach((v,i)=>{if(!i&&skip)return;save(i*171,0,(i%2?.035:-.031),i===1?.91:1,1);let z=i===1?.81:1;save(4,10);line(v,'#3766a7',22*z);end();for(let [b,w] of [[W,27],[N,19],[B,9],['#183977',6],['#8abfea',1.7]])line(v,b,w*z);end()});save(709,65,.14);sticker('M-13 -65 Q0 -76 15 -64 L7 21 H-8',R,4);dot(0,49,13,R,N,4);end();line('M-4 165 Q332 135 683 156 M49 174 Q386 148 625 161',R,4);end()}
function coverBase(){paper();let r=seed(43),p=[];for(let y=-8;y<=728;y+=8)p.push([542+452/(1+Math.exp((y-270)/50))+32*sin(.022*y)+18*r(),y]);p.push([1290,730],[1290,-10]);let q=path(p);line(q,'#4b375838',30);line(q,W,22);clip(q,()=>{save(-350,-23,0,1.48);valley(0);end();let road='M496 621 Q845 540 1346 659';line(road,N,122);line(road,'#fff3d1',112);line(road,O,4,[20,17]);for(let i=0;i<27;i++)daisy(550+780*r(),649+r()*78,.7+r(),colors[i%6]);for(let j=0;j<7;j++)line([[1002,218-j*11],[1286,47-j*14]],'#ffffefaa',12+r()*15);for(let i=0;i<26;i++){save(1040+r()*239,74+r()*201,r()*PI);box(0,0,7+r()*11,5,i%2?W:R);end()}})
save(298,72,-.045);box(-169,-25,338,50,B,N,2,6);box(-162,-19,324,38,null,W,1,4);txt('涂鸦练习本  /  纸兽花园',0,0,23,W);end();titleInk();line('M132 322 q65 17 137 -6',R,2,[6,7]);plane(1145,665,.94,-.12);oval(889,607,131,16,'#34204c45')}
function cover(){
cached('cover',coverBase);let t=time,r=drag?.type==='rubTitle'
if(r)line(drag.p,'#fff9e8dc',59)
eraser(237,327+sin(t*4)*3,.32,-.2)
let a=button('maker','自由造物',340,394,433,71,()=>enterLab(false),R,33,'','画出小怪兽')
let b=button('evolve','纸兽进化',340,481,433,71,()=>enterLab(true),T,33,'','让它们互学')
let m=read('main'),p=read('practice')
button('start',pre?titles[pre]:m?'重开故事':'翻开故事',229,563,203,52,()=>newStory(pre||1,pre?'practice':'main'),B,23,'▤')
button('invent','纸上发明社',451,563,203,52,()=>enterInvent(),V,22,'✦')
button('pages','选页挑战',223,630,194,43,()=>nav('pages'),W,20,'☷')
button('margin','试擦「别」字',443,630,211,43,()=>startRain(false),Y,19)
if(m)button('resume','续主线',188,683,131,37,()=>resumeStory('main'),T)
if(p)button('practice','继续练习',335,683,139,37,()=>resumeStory('practice'),B)
if(album.won)button('tickets','纸剧场',487,683,141,37,()=>nav('tickets'),V)
let u=.5+.5*sin(t*1.4),q='M671 446 Q844 223 1126 440';line(q,W,7);line(q,V,3.6,[7,10],-12*t)
comma(889,474,1.57,-1,'run',-.12);eraser(989+7*sin(t*2),200+6*sin(t*2),1.78,-.46)
pet(657,542-19*abs(sin(t*3))-(a?14:0),-1,1.91);pet(1135,517-19*abs(cos(t*3))-(b?14:0),-2,1.66)
mail(671*(1-u)**2+1688*u*(1-u)+1126*u*u,446*(1-u)**2+446*u*(1-u)+440*u*u,1.04)
star(1181,353+6*sin(t*3),.84,.2);for(let [x,y] of [[608,387],[777,595],[1082,410],[1078,574],[866,275]])sparkle(x,y,10+3*sin(time*5+x))
}
function pages(){paper();txt('选页挑战',304,87,44,B,'pen');button('exit','回封面',1152,64,138,47,home,B);if(album.won)button('tickets','纸剧场',973,64,133,47,()=>nav('tickets'),V)
for(let i=0;i<8;i++){let x=i%2?924:378,y=206+113*(i>>1);button('p'+(i+1),(i<6?'第 '+(i+1)+' 页':'加试 '+(i-5))+'   '+titles[i+1],x,y,478,92,()=>newStory(i+1,'practice'),i>5?'#ffe494':W,26);if(album.passed.includes(i+1))stamp(x+200,y,'已过',.57)}}
function stamp(x,y,text,s=1){save(x,y,-.18,s);dot(0,0,53,null,R,4);dot(0,0,45,null,R,1.7);txt(text,0,0,24,R,'pen');txt('★★★',0,24,12,R);end()}
function cursor(){if(mouse[0]<0||drag?.touch)return;save(...mouse);if(buttons.some(b=>within(mouse,b))){let q='M0 0 L4 24 L10 17 L17 28 L22 25 L15 14 L24 13 Z';paint(q,N,W,3)}else{c.rotate(.6);box(-5,-43,10,30,Y,N,1.7);box(-5,-50,10,9,R,N,1.5,2);poly([[-5,-13],[5,-13],[0,0]],'#ffe3bc',N,1.5);line([[0,0],[0,-4]],N,3)}end()}
function fold(img,x,y){
let dx=1280-x,dy=720-y,d=hypot(dx,dy);if(d<1){c.drawImage(img,0,0,1280,720);return}
let a=atan2(dy,dx),w=16+49*cl(d/690),mx=1280-dx/2,my=720-dy/2
save(mx,my,a);box(0,-2000,w*2,4000,grad(0,0,w*2,0,'#1c103966','#29172c00'))
clip(new Path2D('M-3600 -3000 H0 V3000 H-3600 Z'),()=>{save(0,0,-a);c.drawImage(img,-mx,-my,1280,720);end();save(0,0,0,-1,1);c.rotate(-a);let q=box(-mx,-my,1280,720,'#fff3cf');clip(q,()=>{for(let i=0;i<720;i+=40)line([[-mx,i-my],[1280-mx,i-my]],'#24499620',1);alpha(.106,()=>c.drawImage(img,-mx,-my,1280,720))});end();box(-w,-2200,w,4400,grad(-w,0,0,0,'#e4913200','#fffdf4cc','#ce922fa6'))});end()}
function flipTo(fn,d=.59){if(turn)return;let img=buffer(()=>c.drawImage(cv,0,0,1280,720));drag=null;active='';held=false;paused=false;modal='';buttons=[];ttl=0;sound('flip');fn();turn={img,d,t:0}}
function nav(to){flipTo(()=>scene=to)}
function home(){checkpoint();nav('cover')}

