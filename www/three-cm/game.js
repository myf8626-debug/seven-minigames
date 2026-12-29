"use strict";
// All simulation times are in seconds. A grid step owns both endpoints until arrival.
const dt=1/60,copy=o=>JSON.parse(JSON.stringify(o));
let screen='home',mode=route(),g=null,checkpoint=null,tool=1,muted=false,stamps={},buttons=[],hotFlag=-1,mouse={x:-99,y:-99},press=null,drag=null;
let uiTime=0,guard=0,transition=0,pausedFrom='play',menuFrom='home',finish=0,won=false,fx=[],audio=null;
function route(){return ['well','bridge'].includes(location.hash.slice(1))?location.hash.slice(1):'main'}
try{stamps=JSON.parse(localStorage.getItem('ants_leaf_1'))||{}}catch{}
function unlock(){
 try{if(!audio)audio=new AudioContext();if(!muted&&screen!=='pause')audio.resume()}catch{}
}
function sound(id){
 if(!audio||muted||audio.state!=='running')return;
 let [f,h,len,vol]=({dig:[173,41,.09,.073],plug:[148,55,.15,.105],flag:[356,732,.16,.055],drop:[342,83,.24,.052],egg:[979,1460,.23,.06],flower:[674,1352,.83,.069],step:[95,46,.038,.018],meet:[648,970,.125,.044]})[id];
 let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.type=['dig','step','plug'].includes(id)?'triangle':'sine';
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(h,t+len);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(audio.destination);o.start();o.stop(t+len+.01)
}
const mid=[596,597,598],upper=[359,360,361],shaft=[937,985,1033],bend=[932,980,1028,1029,1030,1031,1032],door=[562,563];
function carve(...points){
 let i=points[0];g.map[i]=1;
 for(let z of points){while(i!==z){i+=i%48!==z%48?Math.sign(z%48-i%48):Math.sign(z-i)*48;g.map[i]=1}}
 dirty=true
}
function loose(list){for(let i of list)g.map[i]=2;dirty=true}
function fresh(m){
 mode=m;finish=0;let main=m==='main',bridge=m==='bridge';
 g={mode:m,stage:1,t:0,stageAt:0,stageTimes:[null,0],limit:main?176:bridge?75:97,done:0,map:Array(1296).fill(0),water:Array(1296).fill(0),wet:Array(1296).fill(0),
 eggs:main?[A,A,B,B,B,B]:bridge?[A]:[B,B,B,B],arrivals:[],times:[],ants:[],plugs:[],flags:bridge?[J,K]:[],seed:main?S:null,drain:0,seen:[0,0],orders:[],eco:{sources:{},contacts:0,turnAt:null,seedAt:null,homeAt:null},rain:0,contact:false,foot:0,msg:'',until:0,serial:0,passed:[],nextRelease:0};
 carve(K,610,562,564,516,517,469,470,422,H);
 if(!bridge)carve(B,923,875,R,K);
 if(main){
 carve(A,K);carve(J,495,497,401,403,355,365,413,415,511,512,K);
 carve(P,783,781,685,687,J);carve(696,Q);carve(937,1081);
 loose([...mid,...upper,...shaft]);g.map[M]=3;
 for(let i of [696,744,792])g.water[i]=1;
 spawn(A,0,H)
 }else if(bridge){
 carve(A,K);carve(J,687,684);carve(K,704,707);spawn(A,0,H);spawn(H,-1,A)
 }else{
 carve(689,881);carve(696,Q);carve(884,1028,1037,1085);carve(S,1037);loose([932,980,941,989])
 }
 checkpoint=null;tool=bridge?2:1;fx=[];dirty=true;transition=0;page('transition')
}
function spawn(at,carry,goal){
 if(carry>=0)g.eggs[carry]=-1;
 let a={id:g.serial++,at,next:at,p:0,carry,goal,dir:at===H?-1:1,angle:0,phase:0,start:g.t,walk:0,wait:0,bow:0,trail:[at],seed:false};
 g.ants.push(a);return a
}
const dug=list=>list.every(i=>g.map[i]===1),dry=i=>g.map[i]===1&&g.water[i]<.51&&!g.plugs.includes(i);
function bfs(from,to,allow=()=>true){
 if(from===to)return [];
 let q=[from],prev=new Int16Array(1296);prev[from]=-1;
 for(let k=0;k<q.length;k++){
 let i=q[k];for(let j of [i+1,i-1,i-48,i+48]){
 if(prev[j]||!dry(j)||!allow(j))continue;prev[j]=i;
 if(j===to){let p=[];for(let n=j;n!==from;n=prev[n])p.push(n);return p.reverse()}
 q.push(j)
 }}
 return null
}
function burst(i,col='#ffbf56',x=X(i),y=Y(i)){
 for(let k=0;k<12;k++)fx.push({x,y,vx:rand(-75,75),vy:rand(-118,-32),life:rand(.23,.67),col,r:rand(1,3.7)})
}
function dig(i){
 if(g.map[i]<2||!g.map[i])return;
 g.map[i]=1;dirty=true;burst(i);sound('dig');if(i===M)g.broken=g.t;if(!g.midAt&&dug(mid))g.midAt=g.t
}
const mouths={main:696,right:748,side:740,left:689},rates={main:3.4,right:6.5,side:3.5,left:6.65};
function source(name,on){
 let a=g.eco.sources[name];
 if(!a&&on)a=g.eco.sources[name]={on:false,events:[],lastDrop:-1};
 if(!a||a.on===on)return;
 a.on=on;a.events.push(g.t);
 if(on){a.start=g.t;a.lastDrop=-1}else a.stop=g.t
}
// Only map value 1 conducts water. Apply drainage before injection and gravity before lateral flow.
function waterStep(){
 let w=g.water,well=mode==='well',exit=well?1085:1081;
 if(well){let left=floor(g.t/8)%2===0;source('left',left);source('main',!left)}
 else if(mode==='main'){
 source('main',!!g.broken&&g.done<3);source('right',!!g.third&&g.t-g.third>=5&&g.done<3);
 source('side',g.done>=3&&g.done<5)
 }
 let storm=Object.values(g.eco.sources).some(s=>s.on);
 g.rain=clamp(g.rain+(storm?dt/.3:-dt/1.54));
 g.drain+=w[exit];w[exit]=0;
 for(let i=B;i<=B+4;i++)w[i]=max(0,w[i]-(g.drain>0?.47:.075)*dt);
 for(let [name,s] of Object.entries(g.eco.sources)){
 s.age=g.t-s.start;s.flow=s.on&&s.age>=.99;
 if(s.on&&s.age%1.37>=.28&&floor(s.age/1.37)>s.lastDrop){s.lastDrop=floor(s.age/1.37);sound('drop')}
 let i=mouths[name];if(s.flow&&!g.plugs.includes(i))w[i]=min(1,w[i]+(well?6.65:rates[name])*dt)
 }
 const pass=i=>g.map[i]===1&&!g.plugs.includes(i);
 for(let i=1103;i>=336;i--)if(w[i]>0&&pass(i)&&pass(i+48)){
 let f=min(9*dt,w[i],1-w[i+48]);w[i]-=f;w[i+48]+=f
 }
 for(let i=336;i<=1103;i++)if((w[i]||w[i+1])&&pass(i)&&pass(i+1)){
 let f=(w[i]-w[i+1])*.41;w[i]-=f;w[i+1]+=f
 }
 for(let i=864;i<1104;i++)g.wet[i]=w[i]>.22?16:max(0,g.wet[i]-dt);
 for(let j=0;j<2;j++)if(w[j?(well?989:1032):980]>.001)g.seen[j]+=dt
}
function newStage(n){g.stage=n;g.stageTimes[n]=g.stageAt=g.t;g.until=0}
function upperFlag(){return g.flags.length&&g.flags[0]>=355&&g.flags[0]<=365}
function say(m){g.msg=m;g.until=g.t+1.95}
function clearLane(a){
 return i=>mode!=='main'||g.stage>2||i<624
}
function occupied(i,a){return g.ants.some(b=>a!==b&&(b.at===i||b.next===i))}
function give(a,goal){
 a.goal=goal;a.orderAt=g.t;g.orders.push({id:a.id,goal,t:g.t});g.until=0
}
function choices(a){
 if(!a?.guide||a.at!==a.next||a.goal!==a.at||a.rest||a.back)return [];
 let options=a.at===P?[J,Q]:a.at===J?[C,F]:a.at===Q?[R]:[R,C,F].includes(a.at)?[K]:a.at===K?[H]:[];
 return options.filter(i=>pathFor(a,i)?.length)
}
function pathFor(a,i){
 let allow=clearLane(a);
 if(a.guide){
 if(i===Q||i===R)allow=n=>Y(n)===Y(P);
 else if(i===J)allow=n=>n%48<=15;
 else if(i===C)allow=n=>Y(n)===Y(J);
 else if(i===F)allow=n=>n%48<18||n<576;
 else if(i===K&&a.via===F)allow=n=>n<576||n===K;
 else if(i===K&&a.via===R)allow=n=>n%48===32;
 else if(i===K&&a.via===C)allow=n=>Y(n)===Y(K);
 }
 return bfs(a.at,i,allow)
}
function homeReady(){
 return mode==='main'&&g.stage>=4&&!occupied(B)&&dry(B)&&
 (g.third&&!g.fourth&&g.plugs.includes(T)||g.fourth&&!g.fifth&&g.sprout||g.stage===5&&!g.sixth&&!g.flags.length)
}
function rings(){
 if(screen!=='play')return [];
 let r=g.ants.flatMap(choices);
 if(homeReady())r.push(B);
 return r
}
function command(i){
 if(i===B&&homeReady()){
 let k=!g.fourth?3:!g.fifth?4:5;
 g[['fourth','fifth','sixth'][k-3]]=g.t;
 let a=spawn(B,k,k===3?H:P);a.guide=k>=4;give(a,a.goal)
 }else for(let a of g.ants)if(choices(a).includes(i)){a.via=a.at;give(a,i)}
}
function turn(a){
 if(a.wait>=.17){a.bow=1;g.eco.turnAt=g.t}
}
function bridgeOrder(a){
 let side=a.id?K:J,other=a.id?J:K,bag=a.id?707:684,target=a.id?A:H;
 if(a.passedGate){a.goal=target;return}
 if(a.at===other){a.passedGate=true;a.goal=target;return}
 let retreat=g.flags.length<2&&!g.flags.includes(side);
 if(g.flags.length===2&&g.contact&&a.wait>.68){g.duel=true;g.waitChoice=true}
 if(g.duel&&g.flags.length===2)retreat=true;
 if(retreat){
 if(!a.retreating){turn(a);a.retreating=true}
 a.goal=bag
 }else{a.retreating=false;a.goal=target}
}
// Only called at a cell center. Once the returning ant accepts a flag at K, it retains that waypoint.
function plan(a){
 let {at}=a;a.blocked=false;
 if(mode==='bridge')bridgeOrder(a);
 if(mode==='main'&&a.carry===-1&&g.stage===2){
 if(a.viaFlag){
 if(at===a.viaFlag)a.crossed=true;
 a.goal=a.crossed?A:a.viaFlag
 }else if(upperFlag()&&dug(upper)){
 if(at===K){a.viaFlag=g.flags[0];a.goal=a.viaFlag;g.accept=g.t}
 else if(at<K&&at>=J){a.goal=K;turn(a)}
 }else a.goal=A
 }
 if(a.rest){
 if(g.water[at]<.14&&g.water[a.flood]<.23){
 a.carry=a.rest-1;g.eggs[a.carry]=-1;a.rest=0;a.back=false
 }else return at
 }
 if(g.water[at]>=.51&&!a.back){a.back=true;a.flood=at}
 if(a.back){
 if(g.water[at]<.24){
 if(a.carry>=0){a.rest=a.carry+1;g.eggs[a.carry]=at;a.carry=-1;return at}
 a.back=false
 }else{let prev=a.trail.at(-2);if(g.plugs.includes(prev)){a.blocked=true;return at}return prev??at}
 }
 if(mode==='main'&&g.stage===1&&!dug(mid))return at;
 if(a.goal===at)return at;
 let path=pathFor(a,a.goal);
 if(mode==='main'&&g.stage===2&&a.carry<0&&a.viaFlag&&!a.crossed)path=bfs(at,a.goal,i=>i<576||i===K);
 if(mode==='main'&&g.stage===2&&a.carry>=0&&at<=K)path=bfs(at,H,i=>i>=A&&i<=610||i%48>=34);
 a.blocked=!path&&g.plugs.length>0&&(!g.fallen||dug(door));
 return path?.[0]??at
}
function arrive(a){
 let i=a.at;
 if(mode==='bridge'){
 if(i!==(a.id?A:H))return;
 g.passed.push(a.id?K:J);g.flags=g.flags.filter(f=>!g.passed.includes(f));g.done++;
 if(a.carry===0){g.eggs[0]=H;g.arrivals.push(0);g.times[0]=g.t}
 sound('egg');burst(i);a.remove=true;return
 }
 if(i===S&&g.seed===S&&a.carry>=0){a.seed=true;g.seed=-1;g.eco.seedAt=g.t}
 if(i===A&&a.carry<0&&a.goal===A){a.remove=true;return}
 if(i!==H||a.carry<0)return;
 g.eggs[a.carry]=H;g.arrivals.push(a.carry);g.times[a.carry]=g.t;
 if(a.seed){g.seed=H;g.eco.homeAt=g.t;a.seed=false}
 sound('egg');burst(H,'#fff495');g.done++;a.remove=true;
 if(mode==='main'){
 if(g.done===3){carve(740,884);g.sideAt=g.t}
 if(g.done===5)newStage(5)
 }
}
function antStep(){
 let moving=false,contact=false;
 for(let a of g.ants){
 a.bow=max(0,a.bow-dt/.33);
 if(a.next===a.at){
 let n=plan(a);
 let opposite=g.ants.some(b=>b!==a&&abs(b.next-a.at)===2&&n-a.at===(b.next-a.at)/2&&a.dir===-b.dir&&a.dir===n-a.at);
 if(n!==a.at&&!occupied(n,a)&&!opposite){
 a.next=n;a.wait=0;if(a.depart==null)a.depart=g.t;
 if(abs(n-a.at)===1)a.dir=Math.sign(n-a.at)
 }else a.wait+=dt
 }
 let walking=a.at!==a.next;
 a.walk=clamp(a.walk+(walking?dt*7:-dt*4));
 a.phase+=dt*(a.carry>=0?15:21)*a.walk;
 let delta=a.next-a.at;a.angle+=((abs(delta)===48?Math.sign(delta)*a.dir*.93:0)-a.angle)*.22;
 if(!walking)continue;
 moving=true;let fast=mode==='bridge'||mode==='main'&&g.stage<=2;
 let speed=a.carry<0?(fast?3.65:3.23):a.guide?2.38:fast?2.45:1.94;
 a.p+=speed*dt;
 if(a.p>=1){
 a.p=0;a.at=a.next;if(a.back)a.trail.pop();else a.trail.push(a.at);
 if(!a.back)arrive(a)
 }
 }
 g.ants=g.ants.filter(a=>!a.remove);
 if(g.ants.length===2){
 let [l,r]=g.ants.slice().sort((a,b)=>a.at-b.at);
 contact=r.at-l.at===2&&l.dir===1&&r.dir===-1&&l.wait>0&&r.wait>0&&l.goal===H&&r.goal===A;
 if(contact&&!g.contact){sound('meet');g.eco.contacts++;g.touchAt=g.t;g.touchX=X(l.at)+30;g.touchY=Y(l.at)}
 }
 g.contact=contact;
 if(moving&&g.t>=g.foot){g.foot=g.t+.24;sound('step')}
}
function progress(){
 if(mode==='well'){
 if(!g.ready&&g.seen.every(n=>n>.12)&&g.drain>.5){g.ready=true;g.nextRelease=g.t}
 if(g.ready&&g.t>=g.nextRelease&&g.serial<4&&!occupied(B)&&dry(B)){spawn(B,g.serial,H);g.nextRelease=g.t+6.8}
 return
 }
 if(mode!=='main')return;
 if(g.stage===1&&g.done===1){
 newStage(2);spawn(H,-1,A);spawn(A,1,H)
 }else if(g.stage===2&&!g.ants.length&&g.done===2){
 newStage(3);g.baseDrain=g.drain;checkpoint=copy(g)
 }else if(g.stage===3){
 if(!g.broken&&g.t-g.stageAt>=6)dig(M);
 if(dug(shaft)&&g.drain>.72&&g.water[Q]<.28&&g.t-g.stageAt>1.65&&g.drain-g.baseDrain>.72){
 newStage(4);carve(748,892)
 }
 }else if(g.stage===4){
 if(!g.third&&(g.plugs.includes(L)||g.plugs.includes(M))&&dry(B)){
 g.third=g.t;spawn(B,2,H)
 }
 if(g.fourth&&g.t-g.fourth>=5&&!g.fallen&&!door.some(i=>occupied(i))){
 loose(door);g.fallen=g.t;sound('dig');door.forEach(i=>burst(i))
 }
 if(!g.bendAt&&(g.fourth&&g.t-g.fourth>=10.5||g.done>=3)){
 loose(bend);g.bendAt=g.t
 }
 if(g.sideAt&&!g.sprout&&dug(bend)&&g.seen.every(n=>n>.15)){g.sprout=g.t;sound('flag')}
 }
}
function end(ok){
 won=ok;finish=0;g.finalTime=g.t;
 if(ok){
 stamps[mode]=true;
 if(g.seed===H&&g.done===6)stamps.seed=true;
 try{localStorage.setItem('ants_leaf_1',JSON.stringify(stamps))}catch{}
 }
 g.plugs=[];g.flags=[];page('ending')
}
function playStep(){
 g.t=min(g.limit,g.t+dt);
 if(mode!=='bridge')waterStep();
 antStep();progress();
 if(g.done===(mode==='main'?6:mode==='well'?4:2))end(true);
 else if(g.t>=g.limit)end(mode==='main'&&g.done>=4)
}
function flowerEnd(){return mode==='main'&&g.done===6&&g.seed===H}
function endingStep(){
 let before=finish;finish+=dt;
 if(flowerEnd()&&before<1.28&&finish>=1.28)sound('flower');
 if(finish>=(flowerEnd()?3.65:2.35))page('result')
}
function hint(){
 if(g.ants.some(a=>a.blocked)&&g.plugs.length)return ['前面的通道堵住了。','右键拔起挡路的泥塞，等水退再走。'];
 if(g.ants.some(a=>a.rest||a.back))return ['卵先放在干台上。','等水位回落，工蚁会回来接它。'];
 if(mode==='well')return [g.ready?'一枚塞子，两股水。':'两口井都要接到水。',!dug([932,980,941,989])?'按 1，挖开低道下的两列浅土。':!g.ready?'让两眼各流一次，等井底冲开。':'按 3 拔旧塞、封亮圈，留意八秒倒数。'];
 if(mode==='bridge')return [g.done?'一队已过，再让另一队走。':g.contact?'触角碰上了，谁先让路？':'独木桥只能过一队。',g.done?'点另一端的空杆升旗，送第二队过桥。':g.flags.length===2?'按 2 收一面旗，留旗的一端先走。':g.flags.length?'留旗的先走，另一队退到侧袋。':'点一端的空杆升旗，放行一队。'];
 if(g.stage<=3&&g.broken&&g.plugs.some(i=>[696,744,792,M,Q,889,...shaft].includes(i)))return ['水没流到井底。','先用右键拔掉水路上的泥塞。'];
 if(g.broken&&!dug(shaft))return ['下面进水了，先塞这个口。','按 1，沿蓝壁右下的浅土向下划，挖通竖井。'];
 if(!dug(mid))return g.broken?['水有出口了。','按 1，横划旧窝前的三格浅土。']:['雨点比卵还大。','划开浅土，别碰蓝线。'];
 if(g.stage<=2){
 if(!dug(upper))return ['给回来的伙伴留条路。','按 1，划开上弧的三格浅土。'];
 if(!upperFlag()&&!g.accept)return [g.contact?'触角碰上了，给空身的让路。':'空身的闻得见旗香。','按 2，在上弧平路插一面气味旗。'];
 if(!dug(shaft))return ['趁它们还在路上，先引水。','按 1，竖着划开低道下的三格浅土。'];
 return [g.accept?'空身的走上弧，托卵的走中道。':'旗香飘到了右岔口。',g.broken?'水正流进井底。保留上弧的旗。':'按 1，点破蓝色薄壁试水。']
 }
 if(g.stage===3)return ['下面进水了，先塞这个口。',g.broken?'看青水流进井底，等低道水位退去。':'按 1 点破蓝壁，看看水往哪儿走。'];
 if(g.plugs.length===2&&(!g.third||!g.fourth&&!g.plugs.includes(T)))return ['泥塞都用上了。','右键拔起放错的泥塞，再封亮圈。'];
 if(!g.third)return ['封哪一边？','按 3，封左圈走高坡，或封蓝壁口走低道捎种。'];
 if(!g.fourth){
 if(!g.plugs.includes(T))return ['右边的土也裂了。','按 3，在右侧裂口放第二塞。可右键拔掉旧塞。'];
 return ['路通了，轮到下窝。','直接点下窝亮圈，放第四队。']
 }
 if(g.fallen&&!dug(door))return ['巢门塌了！','按 1，重挖高地左下的两格浅土。'];
 if(g.bendAt&&!dug(bend))return ['再开一条弯沟。','按 1，沿下方浅土先向下、再向右，接回原井。'];
 if(!g.sprout)return [g.sideAt?'看沟底，水过会长出嫩根。':'留意高地巢门和低道下方。','观察水流，等下窝再次亮起。'];
 if(g.stage===5&&g.flags.length&&!g.sixth)return ['雨停了，收回旗香。','按 2，点上弧的旗，再回下窝接最后一粒。'];
 if(homeReady())return ['剩下的路，由你带。','直接点下窝亮圈，接第'+(g.fifth?'六':'五')+'队。'];
 let a=g.ants.find(a=>a.guide);
 if(a?.goal===a?.at&&a)return ['这一段，往哪儿走？',choices(a).length?'点黄绿圈带路。拔掉低道泥塞，还能去捎种。':'前路不通，右键拔塞，或等水退。'];
 return ['跟着卵的光走。','走到岔口后，直接点下一个亮圈。']
}

function page(s){
 if(s==='result')resultAt=uiTime;screen=s;guard=uiTime+.26;press=drag=null;hotFlag=-1;buttons=[];canvas.style.cursor='default';
 if(s==='pause')audio?.suspend();else if(!muted&&audio)audio.resume()
}
function button(id,text,x,y,w=161,h=60,active=false){
 let b={id,text,x,y,w,h};buttons.push(b);let over=inside(b),down=press===id&&over;
 if(id==='start')return digButton(b,over,down);
 y+=down?3:0;let light=active||over;
 rect(x-w/2,y-h/2+4,w,h,'#160e14b0',15);
 rect(x-w/2,y-h/2,w,h,light?grad(y-h/2,y+h/2,'#ffea9c','#edad43'):'#2a1819ee',15,light?'#ffe598':'#d39a56',2);
 txt(text,x,y+1,h<48?18:22,light?'#492415':'#ffe8b3',sans,'center',true)
}
function inside(b){return abs(mouse.x-b.x)<b.w/2&&abs(mouse.y-b.y)<b.h/2}
const chapters=['','第一窝','对头路','湿土线','封哪一边','雨后与引路'],names={main:'暴雨搬家',well:'只有一塞',bridge:'树根独木桥'};
function hud(){
 rect(0,662,W,148,grad(662,810,'#160e1000','#1a1014ef','#130e10'));
 ant(71,767,1,0,2.15,g.t,0,false,0,1,'old');let [a,b]=hint();
 txt(a,142,731,26,'#ffd67c',kai,'left',true,3);txt(g.until>g.t?g.msg:b,142,774,22,'#fff2d5',sans,'left');
 ['1   挖土','2   气味旗','3   泥塞  '+((mode==='well'?1:2)-g.plugs.length)].forEach((name,j)=>{
 if(mode==='well'&&j===1||mode==='bridge'&&j!==1)return;
 button('tool'+(j+1),name,940+176*j,750,161,60,tool===j+1)
 });
 rect(0,0,W,87,grad(0,87,'#1c1016c9','#21161400'));
 rect(29,17,247,51,'#221619ee',25,'#ebba69',1.5);
 leaf(52,54,.2,.53);txt(mode==='main'?'0'+g.stage+'  ·  '+chapters[g.stage]:names[mode],166,44,23,'#ffe8aa',sans,'center',true);
 let n=mode==='bridge'?2:g.eggs.length;
 rect(555,17,330,51,'#21151aee',25,'#c69450',1.6);
 for(let i=0;i<n;i++){let x=592+i*37;oval(x,42,13,8,'#150d13',-.48,'#ad8149',1.5);if(i<g.done)egg(x,42,-.48,.97)}
 txt(g.done+' / '+n,837,44,22,'#fff3be',sans,'center',true);
 let sec=Math.ceil(max(0,g.limit-g.t));rect(1069,17,122,51,'#201316ee',25);
 txt(floor(sec/60)+':'+String(sec%60).padStart(2,'0'),1130,43,27,sec<25?'#ff9563':'#fff4cd',sans,'center',true);
 if(mode==='main'&&g.done>=4)button('settle','提前搬迁',977,43,137,44);
 button('sound',muted?'静音 M':'声音 M',1253,43,103,44);button('pause','暂停 P',1369,43,100,44)
}
function home(){
 drawHome(uiTime);
 button('start',g?'重新开挖':'开挖',263,633,293,107);
 button('choose',mode==='main'?'选择路线':names[mode],539,634,164,58);
 if(g)button('resume','继续搬家',524,710,168,54,true);
 txt('叶 印',166,752,20,'#ffdaa1',kai,'left',true,3);
 ['main','seed','well','bridge'].forEach((k,i)=>leaf(251+40*i,763,.09,.54,stamps[k]?'#ffff63':'#ba8863',stamps[k]?'#72b642':'#644338'))
}
function drawWorld(t){
 let final=screen==='ending'||screen==='result',blooming=final&&flowerEnd();
 c.save();
 if(blooming){
 let z=201*smooth((finish-.16)/1.19);
 c.translate(0,z);
 rect(0,-202,W,203,grad(-201,0,'#539eae','#9cd3b7','#e5f4a4'))
 }
 if(dirty)makeWalls(g);c.drawImage(walls,0,0);
 if(blooming){
 rect(0,-2,W,59,grad(0,57,'#e5f4a4','#d4edab00'));
 glow(1060,-91,287,'#fffeb7a0');
 for(let j=0;j<41;j++)glow((j*246.7)%W,(j*62.3)%217-201,14+j%8*6,'#fffdb54e')
 }
 weather(g,t);wetLife(g,t);
 if(final&&won)glow(X(H),Y(H),161,'#ceff5466');
 slots(g,t);drawWater(g,t);life(g,t);
 for(let i of g.plugs)plugArt(i);
 if(!final)for(let i of flagSites())drawFlag(i,g.flags.includes(i),hotFlag===i,t);
 if(g.seed===S)seedArt(X(S),Y(S));
 if(blooming)bloom(finish);
 creatures(g,t);meeting(g,t);pollen(t);
 for(let o of fx)oval(o.x,o.y,o.r,o.r*.69,o.col);
 if(screen==='play')guides(g,t);
 c.restore()
}
function menu(){
 if(screen==='result'){
 let alpha=smooth((uiTime-resultAt)/.52);
 c.save();c.globalAlpha=alpha;
 let sh=c.createLinearGradient(0,0,994,0);sh.addColorStop(0,'#180e15f7');sh.addColorStop(.61,'#211018ec');sh.addColorStop(1,'#21101800');rect(0,0,W,D,sh);
 let title=mode==='main'?(g.done===6?flowerEnd()?'六粒都在。上面也绿了。':'六粒都在。雨停了。':'旧巢还有气味。'):mode==='bridge'?won?'两头都通了。':'桥上还在等。':won?'两口井，守住了。':'水漫过了低道。';
 leaf(397,174,.37,1.3);txt(won?'叶 印  ·  '+names[mode]:'时 间 到',407,210,24,'#deec81',kai,'center',true);
 txt(title,407,292,51,'#ffdf91',ink,'center',true);
 txt((mode==='bridge'?'通过  ':'入巢  ')+g.done+' / '+(mode==='bridge'?2:g.eggs.length)+'     用时 '+floor(g.t)+' 秒',407,373,26);
 txt(mode==='main'?(g.seed===H?'种子已送达':'种子留在了地下'):(won?'挑战完成':'再试一次吧'),407,422,23,'#ceec87');
 button('restart','重新开挖',296,524,196,59,true);button('choose','选择路线',518,524,196,59);
 if(mode==='main'&&checkpoint)button('retry','从雨前续试',296,607,196,59);
 button('home','回主页',mode==='main'&&checkpoint?518:407,607,196,59);
 c.restore();return
 }
 rect(0,0,W,D,'#180e14af');rect(375,134,690,532,'#2e191bf7',39,'#c58645',3);
 leaf(418,204,-.86,1.6);leaf(1013,205,.6,1.4);
 if(screen==='select'){
 txt('选择路线',720,211,47,'#ffe3a1',ink);
 ['main','well','bridge'].forEach((m,j)=>{
 let y=300+j*99;
 button('route'+m,(stamps[m]?'✓  ':'')+names[m],553,y,229,65,m===mode);
 txt(['176 秒  ·  六粒卵与一颗种子','97 秒  ·  两口井，一枚泥塞','75 秒  ·  两队相向过桥'][j],699,y,21,'#ffdfaa',sans,'left')
 });
 button('back','返回',720,599)
 }else if(screen==='pause'){
 txt('歇一会儿',720,232,53,'#ffe5a8',ink);txt('雨滴和脚步，都停在这里。',720,300,26,'#f2d29b',kai);
 button('resume','继续搬家',720,391,366,68,true);button('restart','重新开挖',620,486,171,57);button('choose','选择路线',820,486,171,57);button('home','回主页',720,576,171,57)
 }
}
let resultAt=0;
function draw(){
 buttons=[];
 switch(screen){
 case 'home':home();break;
 case 'select':drawHome(uiTime);menu();break;
 case 'transition':{
 drawWorld(g.t);let u=smooth(transition/.67);c.save();c.globalAlpha=1-u;c.translate(0,-u*340);drawHome(uiTime);c.restore();break}
 case 'play':hotFlag=hitFlag();drawWorld(g.t);hud();canvas.style.cursor=buttons.some(inside)||hotFlag!==-1||ringHit()!=null?'pointer':'default';break;
 case 'pause':drawWorld(g.t);menu();break;
 case 'ending':drawWorld(g.t+finish);break;
 case 'result':drawWorld(g.t+finish);menu();break;
 }
}

function point(e){
 let r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*D/r.height;
 mouse.i=I(floor(mouse.x/30),floor(mouse.y/30))
}
function toggleSound(){muted=!muted;if(muted)audio?.suspend();else unlock()}
function pause(){
 if(screen==='pause'){page(pausedFrom);return}
 if(screen==='play'||screen==='transition'){pausedFrom=screen;page('pause')}
}
function act(id){
 if(id==='start'||id==='restart')fresh(mode);
 else if(id==='resume')page(pausedFrom);
 else if(id==='pause')pause();
 else if(id==='sound')toggleSound();
 else if(id==='home'){
 if(screen==='result'){g=null;checkpoint=null}
 page('home')
 }else if(id==='choose'){menuFrom=screen;page('select')}
 else if(id==='back')page(menuFrom);
 else if(id==='retry'){g=copy(checkpoint);g.limit=g.t+141;fx=[];tool=1;dirty=true;page('play')}
 else if(id.startsWith('route'))fresh(id.slice(5));
 else if(id==='settle'&&g.done>=4)end(true);
 else if(id.startsWith('tool'))tool=+id[4]
}
const flagShape=new Path2D('M-5 -27 Q4 -32 16 -25 L11 -19 L15 -12 Q5 -16 -5 -12Z');
function flagSites(){return mode==='bridge'?[J,K].filter(i=>!g.passed.includes(i)):g.flags}
function hitFlag(){
 if(tool!==2||screen!=='play')return -1;
 for(let i of flagSites()){
 let x=mouse.x-X(i),y=mouse.y-Y(i);
 if(mouse.i===i||abs(x+6)<=3.5&&y>=-27&&y<=10||(x+6)**2+(y+27)**2<=20.25||abs(x+5)<=10&&y>=6&&y<=14||g.flags.includes(i)&&ctx.isPointInPath(flagShape,x,y))return i
 }
 return -1
}
function flag(i){
 if(mode==='bridge'&&!flagSites().includes(i))return;
 if(g.flags.includes(i))g.flags=g.flags.filter(j=>j!==i);
 else if(mode==='bridge')g.flags.push(i);
 else if(dry(i)&&!g.eggs.includes(i)&&i!==H&&i!==B&&i!==A)g.flags=[i];
 else return;
 if(mode==='bridge'&&g.flags.length<2)g.duel=false;
 g.until=0;g.flagAt=g.t;sound('flag')
}
function plug(i){
 if(mode==='bridge')return;
 if(g.plugs.includes(i))g.plugs=g.plugs.filter(j=>j!==i);
 else{
 if(g.map[i]!==1||[A,H,B,1081,1085].includes(i)||occupied(i)||g.eggs.includes(i)||g.flags.includes(i)||g.seed===i)return say('这里要留给卵和工蚁，换个位置。');
 if(g.plugs.length>=(mode==='well'?1:2))return say('泥塞用完了，右键拔起一枚再放。');
 
 g.plugs.push(i)
 }
 sound('plug');g.until=0
}
function ringHit(){return rings().find(i=>Math.hypot(mouse.x-X(i),mouse.y-Y(i))<=(i===B?46:28))}
function down(e){
 point(e);if(uiTime<guard||screen==='ending'||screen==='transition')return;
 let b=buttons.find(inside);if(b){if(!e.button)press=b.id;return}
 if(screen!=='play'||mouse.y>702||mouse.y<80)return;
 unlock();
 if(e.button===2)return plug(mouse.i);
 if(e.button)return;
 let r=ringHit();if(r!=null)return command(r);
 if(tool===1){drag=mouse.i;dig(drag)}
 if(tool===2){let h=hitFlag();flag(h<0?mouse.i:h)}
 if(tool===3)plug(mouse.i)
}
function move(e){
 point(e);hotFlag=hitFlag();canvas.style.cursor=buttons.some(inside)||hotFlag!==-1||ringHit()!=null?'pointer':'default';
 if(drag!=null&&screen==='play'&&!buttons.some(inside)&&mouse.y<702){
 let x=drag%48,y=floor(drag/48),u=mouse.i%48,v=floor(mouse.i/48),n=max(abs(u-x),abs(v-y));
 for(let j=1;j<=n;j++)dig(I(Math.round(mix(x,u,j/n)),Math.round(mix(y,v,j/n))));drag=mouse.i
 }
}
canvas.oncontextmenu=e=>e.preventDefault();canvas.onpointerdown=down;canvas.onpointermove=move;
canvas.onpointerleave=()=>{press=drag=null;mouse.x=-100;hotFlag=-1};
window.onpointerup=e=>{point(e);let b=buttons.find(inside);if(press&&b?.id===press&&uiTime>=guard){unlock();act(press)}press=drag=null};
window.onkeydown=e=>{
 if(e.repeat||uiTime<guard||screen==='ending'||screen==='transition')return;
 let k=e.key.toLowerCase();
 if(screen==='home'&&k==='enter'){unlock();fresh(mode)}
 else if(k==='m')toggleSound();
 else if(k==='p'||k==='escape')pause();
 else if(screen==='play'&&['1','2','3'].includes(k)&&!(mode==='well'&&k==='2')&&!(mode==='bridge'&&k!=='2')){tool=+k;unlock()}
};
window.onblur=()=>{if(['play','transition'].includes(screen))pause();press=drag=null};
document.onvisibilitychange=()=>{if(document.hidden)window.onblur()};
window.onhashchange=()=>{mode=route();g=null;checkpoint=null;page('home')};

window.antState=()=>copy({version:1,screen,mode,buttons,tool,muted,stamps,hotFlag,rings:g?rings():[],g,finish});
let then=0,acc=0;
function frame(now){
 acc+=min(.12,(now-then)/1000);then=now;
 while(acc>=dt){
 uiTime+=dt;acc-=dt;
 if(screen==='transition'){transition+=dt;if(transition>=.67)page('play')}
 else if(screen==='play'||screen==='ending'){
 if(screen==='ending')endingStep();else playStep();for(let o of fx){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=315*dt;o.life-=dt}fx=fx.filter(o=>o.life>0)
 }
 }
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);

