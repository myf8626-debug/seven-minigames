'use strict'
const toolsList=[['画笔','造形','挪动','转轴','粘合','绳子','擦除'],['气球','弹簧','轮子','木板','马达','弹绳','剪刀'],['教动作','复制','镜像','眼睛','属性','联动','地形'],['手册','性格','属性','联动','复制','镜像','乐园']],attrs=['漂浮','重铁','磁力','推进','弹性'],traits=['静物','巡游','追逐','躲开','跟随','传星'],conds=['碰到','受压','入水','点按','节拍','靠近','碰面','听见','持星'],acts=['弹起','旋转','喷气','摆到头','靠近','躲开','呼唤','进化招']
let undoList=[],rewinds=[],draft=null,selected=0,src=0,cond=0,act=0,rulePage=0,anchor=null,paste=null,singleCopy=false,offsetCopy=false,workMain=false
function fresh(level=0){return {level,parts:[],links:[],holes:[],seq:1,face:0,cat:0,tool:level?'画笔':'造形',color:0,phase:'edit',elapsed:0,gravity:19,wind:0,water:level===2?463:0,walk:!!level,challenge:!!level,hero:{x:level?198:88,y:level?447:516,a:0},flag:[1092,level===3?383:level?470:540],fold:0,school:null,garden:null,trail:[],stars:0}}
function enterLab(g){flipTo(()=>{workMain=false;lab=read('free',fresh());scene='maker';mode='free';undoList=[];draft=null;anchor=paste=null;if(g)openGarden()})}
function enterInvent(main=false){flipTo(()=>{workMain=main;mode=main?'main':'work';scene='invent';lab=main?(S.build||fresh(1)):read('work',fresh(1));undoList=[];draft=null;anchor=paste=null})}
function storeLab(){let v=draft||lab;if(workMain){S.build=v;put('main',S)}else put(scene==='invent'?'work':'free',v)}
function remember(){undoList.push(clone(lab));if(undoList.length>40)undoList.shift()}
function undoEdit(){if(draft&&!lab.pausedEdit)return;if(undoList.length){lab=undoList.pop();anchor=paste=null;storeLab()}else say('还没有改动')}
function by(id){return lab.parts.find(p=>p.id===id)}
function groups(){let seen=new Set(),all=[];for(let p of lab.parts){if(seen.has(p.id)||p.face!==lab.face||p.fixed)continue;let g=[p];seen.add(p.id);for(let v of g)for(let l of lab.links){let a=by(l.a===v.id?l.b:l.b===v.id?l.a:null);if(a&&!a.fixed&&!seen.has(a.id)){seen.add(a.id);g.push(a)}}all.push(g)}return all}
function transform(p,v,inv=false){let a=p.a||0,x=v[0],y=v[1];if(inv){a=-a;x-=p.x;y-=p.y}return [x*cos(a)-y*sin(a)+(inv?0:p.x),x*sin(a)+y*cos(a)+(inv?0:p.y)]}
function worldPts(p){return p.pts.map(v=>transform(p,v))}
function groupBox(g){return bounds(g.flatMap(worldPts))}
function radius(p){return max(...p.pts.map(v=>abs(v[0])))}
function pick(v,skip=0){return lab.parts.slice().reverse().find(p=>{if(p.id===skip||p.face!==lab.face&&!p.cross)return false;let a=transform(p,v,true);return p.solid&&inside(p.pts,a)||p.pts.some((b,i)=>i&&distSeg(a,b,p.pts[i-1])<=13)})}
function add(kind,x,y,pts,col=colors[lab.color],props={}){let p={id:lab.seq++,kind,x,y,pts:clone(pts),a:0,face:lab.face,col,attr:{},rules:[],moves:[],trait:'静物',solid:true,...props};lab.parts.push(p);return p}
const rectPts=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],circlePts=r=>Array.from({length:28},(_,i)=>[r*cos(i*TAU/28),r*sin(i*TAU/28)])
function wheel(x,y,r=32){return add('wheel',x,y,circlePts(r),Y,{r})}
function connect(a,b,v,z=v,kind='转轴',props={}){let l={a:a.id,b:b?.id||0,u:transform(a,v,true),v:b?transform(b,z,true):z,kind,...props};lab.links.push(l);return l}
function rule(p,id,condition,action){let r=p.rules.find(r=>r.source===id&&r.condition===condition&&r.action===action);if(r)r.disabled=false;else p.rules.push({source:id,condition,action,disabled:false,last:false})}
function removePart(p){lab.parts=lab.parts.filter(a=>a!==p);lab.links=lab.links.filter(l=>l.a!==p.id&&l.b!==p.id);for(let a of lab.parts)a.rules=a.rules.filter(r=>r.source!==p.id);if(p.school===lab.school)lab.school=null}
function jointPts(l){return [transform(by(l.a),l.u),l.b?transform(by(l.b),l.v):l.v]}
function drawPart(p,portrait=false){save(p.x,p.y,p.a);let [x,y,r,b]=bounds(p.pts)
if(p.kind==='letter'){sticker(p.pts,Y);txt(p.glyph,0,0,42,N,'pen')}
else if(p.kind==='tree')tree(0,44,1)
else if(p.kind==='sun')sun(0,0,37)
else if(p.kind==='wheel'){let rad=p.r;c.scale(rad/43,rad/43);if(lab.links.some(l=>l.a===p.id||l.b===p.id))for(let i=0;i<16;i++){c.rotate(PI/8);box(-4,-48,8,10,N)}dot(0,0,43,N,W,3);dot(0,0,35,p.cross?'#8edfc6':Y,N,2);dot(0,0,27,'#fbe9c5',N,2);for(let i=0;i<8;i++){c.rotate(PI/4);line([[0,0],[0,27]],N,6);line([[0,0],[0,27]],O,3)}dot(0,0,10,R,N,3)}
else if(p.kind==='balloon')balloon(0,0,p.r/43)
else if(p.kind==='cloud'){cloud(0,10,1);if(p.launch)txt('弹射 ↑',0,-16,16,R);line([[-75,-10],[75,-10]],'#7098ad',2,[7,6])}
else if(p.kind==='spring'){let k=cl(1-(lab.elapsed-(p.bounce??-2))/.44);for(let i=-2;i<=2;i++)oval(0,i*9+(2-i)*4*k*sin(k*10),28,7,null,B,4)}
else if(p.wallCap){line(p.pts,'#755a42',19);line(p.pts,W,15);line(p.pts,'#185d66',12);line(p.pts,'#94ede1',2,[5,7]);let [u,v]=p.pts[p.wallCap-1];box(u-10,v-13,20,26,Y,N,2,3);for(let i of [-5,5])line([[u-6,v+i+3],[u+6,v+i-3]],R,2)}
else if(!p.solid)stroke(p.pts,p.col,false)
else{let q=sticker(p.pts,grad(x,y,r,b,p.col,p.col,'#fff5cc'));hatch(q,x,b-12,r-x,16,'#542a5530');clip(q,()=>line([[x+3,y+4],[r-7,y+4],[r-8,b-6]],'#ffffff8c',3))}
if(!portrait){if(p.eyes){eyes(...p.eyes,1,p.call>0);if(p.call>0){for(let i of [0,15])dot(0,0,50+(1-p.call/.65)*68+i,null,'#ff923888',4);txt('♪',36,-50,30,R)}if(p.hear>0)txt('♥',-26,-51,25,R)}
if(p.moves.length)star(r,-abs(y),.29,0,false)
if(!draft&&p.rules.length){dot(r+3,y+14,10,V,W,1.8);txt(p.rules.length,r+3,y+14,13,W)}
if(!draft)attrs.forEach((a,i)=>{if(p.attr[a])dot(x+9+i*12,b+8,5,colors[i],N,1)})
if(p.jet){let a=p.dir||[0,-1];line([[0,0],[-a[0]*55,-a[1]*55]],'#ff8434',9)}
}end()}
function drawLink(l){let [u,v]=jointPts(l);if(['绳子','弹绳','滑轮'].includes(l.kind)){let p=l.rings?[u,...l.rings,v]:[u,v];line(p,N,6);line(p,O,3);line(p,W,1,[3,5])}else if(l.action){save(...u);let q=new Path2D();q.arc(0,0,33,l.action.reduce((a,b)=>min(a,b),0),l.action.reduce((a,b)=>max(a,b),0));line(q,R,3,[4,4]);end()}dot(...u,8,W,N);dot(...u,4,l.off?B:R)}
function gardenKey(){return JSON.stringify([lab.face,lab.parts.map(p=>[p.id,p.x,p.y,p.a,p.pts,p.attr,p.fixed]),lab.links])}
function petList(){return [...groups().map(a=>a[0].id),-1,-2]}
function makePet(id,i){let group=groups().find(a=>a[0].id===id),force=id===-1?1.04:.94,gravity=950
if(group){let mass=0,bonus=0;for(let p of group){let [x,y,a,b]=bounds(p.pts);mass+=min(2,(a-x)*(b-y)/7600)*(p.attr.重铁?2:1);if(p.attr.推进||p.attr.弹性)bonus+=.065;if(p.attr.漂浮)gravity=805}force=cl(1.07-.062*mass+bonus,.8,1.15)}
return {id,name:id===-1?'橙耳':id===-2?'薄荷':'纸兽 '+id,force,gravity,platform:{d:i?358:342,h:i?266:194},drop:0,x:i?1125:155,y:503,tries:0,success:0,sent:0,borrowed:0,history:clone(by(id)?.moves||[]),received:[],fast:!i,ok:false,trace:[],prev:[]}}
function openGarden(){let key=gardenKey();if(lab.garden?.key!==key)lab.garden={key,round:1,running:false,share:true,assist:true,auto:true,mail:0,bloom:0,pets:petList().slice(0,2).map(makePet),clock:0};scene='garden';lab.garden.running=false;storeLab()}
function platform(p,i){return [(i?1125:155)+(i?-1:1)*p.platform.d,503-p.platform.h+p.drop]}
function resetFlower(next=false){let g=lab.garden;if(next)g.round++;g.bloom=g.mail=g.clock=0;g.letter=null;g.first=null;g.pets.forEach((p,i)=>{if(next){let n=g.round,j=(n+i)%2;p.platform={d:round(295+91*sin(n*1.56+i*1.9)),h:round(165+95*j+29*cos(n*1.26+i))}}Object.assign(p,{ok:false,jump:null,drop:0,attempt:0,x:i?1125:155,y:503,prev:[],trace:[],best:null,rest:0,received:[]})});storeLab()}
function stepJump(p,j){for(let [f,x,y] of j.action)if(j.f===f){j.vx+=x*p.force;j.vy+=y*p.force;if(f)j.sparks.push([j.x,j.y])}
let H=p.platform.h-p.drop,prev=j.y;j.vy-=p.gravity/120;j.x+=j.vx/120;j.y+=j.vy/120;j.f++;j.peak=max(j.peak,j.y);let dx=p.platform.d-j.x,dy=H-j.y,d=hypot(dx,dy);if(d<j.miss){j.miss=d;j.dx=dx;j.dy=dy;j.when=j.f}
if(prev>=H&&j.y<=H&&abs(dx)<43&&j.vy<0){j.win=true;j.y=H;j.error=abs(dx)}
return j.win||j.y<0||j.x>600||j.f>360}
function initJump(action,source){return {action,source,f:0,x:0,y:0,vx:0,vy:0,miss:9999,peak:0,sparks:[]}}
function simulate(p,a,src){let j=initJump(a,src);while(!stepJump(p,j)){}j.power=a.reduce((v,w)=>v+hypot(w[1],w[2]),0);j.cost=j.win?(p.fast?j.f*.73+j.power*.013:j.f*.15+j.power*.087)+a.length*2+j.error*.13:10000+j.miss+max(0,p.platform.h-p.drop-j.peak)*.45;return j}
function evolve(p){let r=Math.random,rand=(a,b)=>mix(a,b,r()),first=[[0,round(rand(254,350)),round(rand(408,480))]]
if(!p.attempt&&!p.history.length&&!p.received.length)return initJump(first,'自己')
let pool=[simulate(p,first,'自己')];if(p.best)pool.push(simulate(p,p.best.action,p.best.source))
for(let h of [...p.received,...p.history])pool.push(simulate(p,h.action.map(([f,x,y])=>[f,round(x*h.force/p.force),round(y*h.force/p.force)]),p.received.includes(h)?'伙伴':'旧招'))
pool.sort((a,b)=>a.cost-b.cost);let best=pool[0]
for(let i=0;i<28;i++){let base=i%4?best:pool[round(r()*(pool.length-1))],a=clone(base.action),u=r()
if(a.length<5&&(u<.32||a.length===1&&!base.win))a.push([round(rand(9,min(92,max(21,base.when)))),round(rand(-70,130)),round(rand(70,320))])
else if(u>.91&&a.length>1)a.splice(1,1)
else if(u>.82&&pool.length>1&&pool[1].action.length>1)a[a.length-1]=clone(last(pool[1].action))
let v=a[Math.floor(r()*a.length)],size=base.win?.28:1;if(v[0])v[0]+=round(rand(-13,13)*size);v[1]+=round(rand(-83,83)*size);v[2]+=round(rand(-61,90)*size)
if(i%3===0){let z=last(a),f=max(base.when,z[0]+22,round(sqrt(2*(p.platform.h-p.drop)/p.gravity)*120)+16),t=f/120,dx=p.platform.d,dy=p.platform.h-p.drop+p.gravity*t*(t+1/120)/2;for(let [fr,x,y] of a){dx-=x*(f-fr)/120*p.force;dy-=y*(f-fr)/120*p.force}let k=120/(f-z[0])/p.force;z[1]+=round(dx*k);z[2]+=round(dy*k)}
a=a.map(([f,x,y],j)=>j?[cl(f,9,92),cl(x,-235,284),cl(y,-218,366)]:[0,cl(x,95,490),cl(y,300,610)]).sort((a,b)=>a[0]-b[0])
let trial=simulate(p,a,base.source);if(trial.cost<best.cost)best=trial}
return initJump(best.action,best.source)}
function moveName(a){return a?.map(([f,x,y],i)=>i?x<-50?'刹':y<-30?'俯':x>y?'冲':y>120?'翻':'扑':y>500?'跃':'蹬').join(' · ')||'等一声出发'}
function gardenStep(dt){let g=lab.garden;if(!g.running)return;g.clock+=dt
if(g.bloom){g.bloom+=dt;if(g.auto&&g.bloom>3.3)resetFlower(true);return}
if(g.mail>0){g.mail=max(0,g.mail-dt);if(!g.mail&&g.letter){g.pets[1-g.first].received.unshift(g.letter);tone(710,1300)}}
if(g.first==null){let score=p=>p.platform.h/p.force-p.history.length*6-p.tries*2;g.first=g.pets.length===2&&score(g.pets[1])<score(g.pets[0])?1:0}
for(let [i,p] of g.pets.entries()){let other=g.pets[1-i],first=g.pets[g.first];p.drop=cl(p.drop+(other?.ok&&g.assist?1:-1)*244*dt,0,61)
if(p.ok){p.land+=dt;continue}
if(i!==g.first&&((g.share&&(!first.ok&&(first.attempt||0)<3||g.mail>0))||(g.assist&&first.ok&&p.drop<61)))continue
if(p.rest>0){p.rest-=dt;continue}
if(!p.jump){p.jump=evolve(p);p.delay=.22;p.x=i?1125:155;p.y=503;p.prev=p.trace;p.trace=[]}
if(p.delay>0){p.delay-=dt;continue}
let j=p.jump,done=stepJump(p,j);p.x=(i?1125:155)+(i?-1:1)*j.x;p.y=503-j.y;p.trace.push([p.x,p.y])
if(done){p.tries++;p.attempt=(p.attempt||0)+1;p.jump=null;p.best=j
if(j.win){p.ok=true;p.land=0;p.success++;if(j.source==='伙伴')p.borrowed++;let h={action:j.action,force:p.force,source:j.source,peak:round(j.peak),power:round(j.action.reduce((n,a)=>n+hypot(a[1],a[2]),0))};p.history.unshift(h);p.history.length=min(10,p.history.length);if(by(p.id))by(p.id).moves=clone(p.history)
if(!other||other.ok){g.bloom=.001;sound('ok')}else if(g.share){g.first=i;g.mail=.59;g.letter=clone(h);p.sent++;tone(520,970)}}
else{p.rest=.24;p.x=i?1125:155;p.y=503;tone(230,150)}storeLab()}}}

function gardenView(){let g=lab.garden
frame('garden'+(g.round%3),()=>valley((g.round-1)%3))
clip(box(36,84,1211,492,null,null,0,19),()=>{
flower(g);let txt1='第 '+g.round+' 朵  ·  '+(g.bloom?'开花啦！':g.pets.length===1?'跳上花托':'两只站稳，一起开花')
if(g.pets.every(p=>p.y>187)){save(640,130);sticker([[-222,-24],[222,-24],[208,0],[222,24],[-222,24],[-208,0]],'#ffdc76');txt(txt1,0,0,23,N,'pen');end()}
if(g.mail){let p=g.pets[g.first],q=g.pets[1-g.first],u=1-g.mail/.59;let a=p.x,b=q.x,h=p.y-42,k=q.y-48;line('M'+a+' '+h+' Q640 52 '+b+' '+k,B,3,[6,8]);mail(a*(1-u)**2+1280*u*(1-u)+b*u*u,h*(1-u)**2+104*u*(1-u)+k*u*u,.84)}
g.pets.forEach((p,i)=>{let group=groups().find(a=>a[0].id===p.id),x=i?1125:155;ruler(x-85,536,170);oval(x,535,max(8,36-(503-p.y)*.1),6,'#1023664f')
line(p.prev,'#ffffff80',3,[4,7]);line(p.trace,'#ffffffbb',5);line(p.trace,i?T:R,3,[5,8])
for(let [a,b] of (p.jump||p.best)?.sparks||[])sparkle(x+(i?-a:a),503-b,10)
let z=p.delay>0?-.13*sin(PI*p.delay/.22):p.ok?.18*sin(21*p.land)*Math.exp(-8*p.land):p.jump?.1:0
save(p.x,p.y-30*z,p.jump&&p.jump.vy>390?.21:0,1-z,1+z);pet(0,0,p.id,1,!!p.jump,!!g.bloom,group);end()})})
box(40,11,1206,59,W,N,2,10)
button('backMaker','回造物台',116,41,134,42,()=>{g.running=false;storeLab();nav('maker')},B)
;['share','assist','auto'].forEach((id,i)=>button(id,['传招','互助','自动换花'][i]+(g[id]?' 开':' 关'),250+[0,115,246][i],41,i===2?144:106,42,()=>{g[id]=!g[id];if(id==='share'&&!g.share)g.mail=0},g[id]?T:W))
button('single',g.pets.length>1?'单朵':'双生',624,41,92,42,()=>{if(g.pets.length>1)g.pets.pop();else g.pets.push(makePet(petList().find(v=>v!==g.pets[0].id),1));resetFlower()},Y)
button('genes','招式簿',733,41,105,42,()=>modal='genes',V)
button('retry','重试',836,41,82,42,()=>resetFlower())
soundBtn(925,41);button('exit','封面',1012,41,80,42,home)
button('grow',g.bloom?'下一朵':g.running?'暂停':'开始进化',1150,41,169,46,()=>{if(g.bloom){resetFlower(true);g.running=true}else g.running=!g.running},R,21)
g.pets.forEach((p,i)=>{let x=i?658:36;box(x,586,587,74,grad(x,586,x+587,660,i?'#b1f5de':'#ffd79c',W),N,2,14)
pet(x+43,623,p.id,.72,false,false,groups().find(a=>a[0].id===p.id));txt(p.name,x+133,606,20);txt('试跳 '+p.tries+'   成功 '+p.success,x+158,638,16,B)
button('goal'+i,p.fast?'求快':'省力',x+265,622,80,40,()=>p.fast=!p.fast,i?T:R)
txt(moveName((p.jump||p.history[0])?.action),x+395,621,17);button('change'+i,'换一只',x+534,622,88,43,()=>{let ids=petList().filter(v=>v!==g.pets[1-i]?.id);g.pets[i]=makePet(ids[(ids.indexOf(p.id)+1)%ids.length],i);resetFlower()})})
txt(g.bloom?'成功的招式已经记在原来的纸兽身上了！':'拖动花托改变远近和高度   ·   点名签切换目标   ·   学会后回造物台试跑',640,692,20,B,'pen')
if(modal==='genes'){buttons=[];box(0,0,1280,720,'#10153b99');box(91,59,1098,596,T,N,4,20);box(989,592,39,82,R);for(let j=0;j<4;j++)box(108,91-j*4,1064,542,W,N,1,12);box(601,79,78,539,grad(601,0,679,0,'#b2873300','#9c7b5555','#b2873300'));for(let i=0;i<9;i++)line([[630,123+56*i],[650,126+56*i]],N,3)
g.pets.forEach((p,i)=>{let x=372+i*533;pet(x-164,144,p.id,1,false,false,groups().find(a=>a[0].id===p.id));txt(p.name+' 的招式簿',x,139,27);button('prefer'+i,p.fast?'求快':'省力',x+160,143,78,38,()=>p.fast=!p.fast,T)
txt('试跳 '+p.tries+'    成功 '+p.success+'    传出 '+p.sent+'    借招 '+p.borrowed,x,206,18)
if(!p.history.length)txt('还没有成功招式，先去试跳吧。',x,354,20,V)
p.history.slice(0,3).forEach((h,j)=>{let y=275+j*108;box(x-229,y-39,458,95,j%2?'#ffd6b4':'#c5e9d6',null,0,9);txt(h.source+'  '+moveName(h.action)+'   峰高 '+h.peak+'   力度 '+h.power,x,y-12,17);txt(h.action.map(a=>round(a[0]/.12)+'ms').join('  /  '),x,y+23,17,B)})});button('close','合上',1065,581,118,41,()=>modal='',V)}}
function newPiece(p,tool){let [x,y,r,b]=bounds(p),X=(x+r)/2,H=(y+b)/2,d=lengthOf(p),gap=D(p[0],last(p)),loop=gap<max(22,d*.095)&&d>50
let a=[p[0]];for(let i=1;i<p.length-1;i++){let v=p[i],u=p[i-1],w=p[i+1],corner=abs(cross(u,v,w))>.25*D(u,v)*D(v,w);if(D(last(a),v)>=max(12,d/72)||corner&&D(last(a),v)>2){if(corner&&a.length>1&&D(v,last(a))<6)a.pop();a.push(v)}}if(D(last(a),last(p))>3)a.push(last(p))
if(loop){if(D(a[0],last(a))<7)a.pop();if(knot([...a,a[0]],true)){loop=false;say('线打结了，先留下空心轮廓')}}
let ang=0;for(let i=1;i<p.length;i++){let m=atan2(p[i][1]-H,p[i][0]-X)-atan2(p[i-1][1]-H,p[i-1][0]-X);ang+=atan2(sin(m),cos(m))}
if(tool==='画笔'&&abs(ang)>TAU*1.45)return add('spring',X,H,rectPts(56,48),L,{fixed:true})
if(tool==='画笔'&&loop&&abs(r-x-b+y)<(r-x)*.22)return wheel(X,H,(r-x+b-y)/4)
let fixed=tool==='地形'||tool==='画笔'&&!loop
return add(fixed?'wall':'paper',X,H,a.map(([a,b])=>[a-X,b-H]),fixed?B:colors[lab.color],{solid:loop&&!fixed,fixed,eyes:loop&&!fixed?[0,0]:null})}
function insert(data,x,y,mirror=false){let map={},g=data.parts,[l,t,r,b]=groupBox(g),s=mirror?-1:1,dx=x-(r+l)/2*s,dy=y-(b+t)/2
for(let p of g){let a=clone(p);map[p.id]=a.id=lab.seq++;a.face=lab.face;a.x=s*a.x+dx;a.y+=dy;a.a*=s;a.pts.forEach(v=>v[0]*=s);if(a.eyes)a.eyes[0]*=s;if(a.dir)a.dir[0]*=s;lab.parts.push(a)}
for(let id of Object.values(map)){let p=by(id);p.rules=p.rules.filter(r=>map[r.source]).map(r=>({...r,source:map[r.source]}))}
for(let l of data.links){if(!map[l.a]||l.b&&!map[l.b])continue;let a=clone(l);a.a=map[l.a];a.b=map[l.b]||0;a.u[0]*=s;a.v[0]*=s;if(!a.b){a.v[0]+=dx;a.v[1]+=dy}if(a.action){a.action=a.action.map(v=>v*s);if(offsetCopy)a.shift=.5}a.motor*=s;lab.links.push(a)}}
function editRelease(d,z){let p=d.p,a=p[0],v=pick(a),b=pick(z),tool=lab.tool,len=D(a,z)
if(d.type==='target'){setTarget(z);return}
if(d.type==='paste'){remember();insert(paste,...z);paste=null;return}
if(tool==='选学员'){if(v&&!v.fixed){remember();schoolFor(v);lab.tool='造形';say('拖动红果改变终点，点试跑')}else say('点一个能动的身体');return}
if(['手册','属性','性格','联动'].includes(tool)){if(!v)return say('请点一个零件');src=v.id;selected=tool==='联动'&&b?b.id:v.id;rulePage=0;modal=tool==='联动'?'rule':'manual';if(tool==='属性'&&len>15){remember();v.attr.推进=true;v.dir=[(z[0]-a[0])/len,(z[1]-a[1])/len]}return}
if(!lab.parts.length&&scene==='maker'&&len<7&&near(a,629,249,120))return template(1)
remember()
if(scene==='invent'&&!v&&len<12&&cloudPick(a)>=0){lab.raining=2.6;lab.rainX=a[0];if(draft)lab.water=463;say('云里在下雨！再试试用挪动拖走它。');return}
if(tool==='挪动'){
if(v){if(v.kind==='cloud'&&len<9){v.launch=!v.launch;say(v.launch?'弹射云准备好了，踩上去就飞。':'云恢复成普通踏板。');return}if(v.cross&&D(a,[v.x,v.y])>v.r*.64){let l=lab.links.find(l=>l.a===v.id);if(l)l.motor=cl((z[1]-a[1])*.12,-12,12)}
else{v.x+=z[0]-a[0];v.y+=z[1]-a[1];if(v.fixed&&!v.wallCap)v.fixed=false;for(let l of lab.links)if(!l.b&&l.a===v.id)l.v=transform(v,l.u)}}
else if((!lab.level||lab.level===4)&&near(a,...lab.flag,74))lab.flag=z;else if((!lab.level||lab.level===4)&&near(a,lab.hero.x,lab.hero.y,53)){lab.hero.x=z[0];lab.hero.y=z[1]}else if(scene==='invent')moveScenery(a,z);return}
if(['造形','画笔','地形'].includes(tool)&&lengthOf(p)>13){let q=newPiece(p,tool);if(scene==='maker'&&tool==='造形'){lab.color=(lab.color+1)%6;say(groups().length>1?'搭档到齐！点「进化」一起开花':'再画一只，或者点「进化」配对','ok')}if(lab.level===2&&q.fixed&&abs(z[1]-a[1])>100)lab.dam=q.x}
if(tool==='轮子'){let q=wheel(...a,cl(len||36,12,100));if(scene==='invent')q.cross=true}
if(tool==='气球')add('balloon',...a,circlePts(34),R,{r:34})
if(tool==='弹簧')add('spring',...a,rectPts(59,46),L,{fixed:true})
if(tool==='木板')add('board',...lerp(a,z,.5),rectPts(max(50,len),18),Y,{a:atan2(z[1]-a[1],z[0]-a[0])})
if(tool==='擦除'){if(v)removePart(v);else if(scene==='invent')lab.night=true}
if(tool==='眼睛'&&v)v.eyes=transform(v,z,true)
if(['转轴','粘合'].includes(tool)&&v)connect(v,pick(a,v.id),a,a,tool)
if(['绳子','弹绳'].includes(tool)&&v&&v!==b){let l=connect(v,b,a,z,tool);if(lab.level===4&&b){let rings=[[418,110],[851,110]];if(rings.every(q=>p.some(t=>D(q,t)<45))){l.kind='滑轮';l.rings=rings}}}
if(tool==='马达'&&v){let l=lab.links.find(l=>l.a===v.id||l.b===v.id)||connect(v,null,[v.x,v.y]);l.motor=!l.motor?6:l.motor>0?-6:0}
if(tool==='教动作'){if(!anchor){if(!v)return;let old=lab.links.find(l=>l.a===v.id&&l.action);if(old&&len<8){old.off=!old.off;say(old.off?'已放松，再拖弧重教':'马达已恢复')}anchor={id:v.id,v:a};say('离红轴稍远一些，拖出摆动的弧线')}
else{let w=by(anchor.id),u=anchor.v,A=t=>atan2(t[1]-u[1],t[0]-u[0]),ang=A(a),vals=Array.from({length:48},(_,i)=>{let h=A(at(p,i/47))-ang;return cl(atan2(sin(h),cos(h)),-2.8,2.8)})
if(D(u,a)<14||max(...vals)-min(...vals)<.12)return say('离轴至少 14，弧度再大一点')
lab.links=lab.links.filter(l=>!(l.a===w.id&&l.action));connect(w,pick(u,w.id),u,u,'转轴',{action:vals,period:cl((time-d.t)*2,.85,4)});anchor=null;say('记住了，试跑看它摆动','ok')}}
if(['复制','镜像'].includes(tool)&&v){let g=singleCopy?[v]:groups().find(g=>g.includes(v))||[v],links=clone(lab.links);insert({parts:g,links},...z,tool==='镜像');if(singleCopy){let l=links.find(l=>l.a===v.id&&l.action&&l.b);if(l){let q=last(lab.parts),u=clone(l.u);if(tool==='镜像')u[0]*=-1;let pos=transform(q,u);connect(q,by(l.b),pos,pos,'转轴',{action:l.action.map(a=>tool==='镜像'?-a:a),period:l.period,shift:offsetCopy?.5:0})}}}
if(tool==='剪刀')cutLab(p)
if(tool==='折页'&&scene==='invent'){lab.fold=cl(lab.fold+a[0]-z[0],0,395);lab.flag[0]=1092-lab.fold}
if(lab.level&&lab.level!==4&&(inkCost()>1490||lab.links.filter(l=>l.kind==='转轴').length>2||lab.links.filter(l=>l.kind.includes('绳')).length>1)){undoEdit();say('超过预算了，擦除旧零件能退墨','fail')}}

function inkCost(){return round(lab.parts.reduce((s,p)=>s+(p.free?0:lengthOf(p.pts)),0)+lab.links.filter(l=>!l.free).length*35)}
function cutLab(p){let n=lab.links.length;lab.links=lab.links.filter(l=>{let [u,v]=jointPts(l);return !(hits(p,u,v)||p.some(x=>D(x,u)<13))});if(n!==lab.links.length){lab.cut=true;return}
let a=p[0];if(scene==='invent'){if(lab.water&&a[1]>=lab.water){lab.water=0;return}
let i=titlePick(a);if(i>=0){lab.letters??=[];lab.letters.push(i);add('letter',...a,rectPts(49,51),Y,{glyph:'别擦掉我'[i],free:true});return}
if(near(a,1038,195,67)){lab.sunCut=true;add('sun',...a,circlePts(37),Y,{r:37,free:true});return}
if(abs(a[0]-347)<30&&a[1]>371&&a[1]<470){lab.treeCut=true;add('tree',347,417,[[-31,43],[0,-62],[31,43]],T);return}
lab.holes.push({x:a[0],y:a[1],r:cl(D(a,last(p)),28,80)})}}
const cloudSpots=[[370,193],[755,232],[124,270],[1173,298]]
function cloudPick(a){return cloudSpots.findIndex((p,i)=>!lab.moved?.includes(i)&&D(p,a)<73)}
function titlePick(a){return [0,1,2,3].find(i=>!lab.letters?.includes(i)&&near(a,145+53*i,154,26))??-1}
function moveScenery(a,z){let i=cloudPick(a);if(i>=0){say('再用挪动点一次云，开启弹射。');lab.moved??=[];lab.moved.push(i);add('cloud',...z,rectPts(159,23),W,{fixed:true,free:true})}else if(near(a,lab.chaser||99,439,65))lab.reverse=!lab.reverse}
function flag(x,y){line([[x,y],[x,y-111]],N,6);dot(x,y-111,6,Y,N);save(x,y-108);sticker([[0,1],[70,9+sin(time*4)*4],[51,24],[73,40],[0,38]],R);star(26,19,.33,0,false);end()}
function sampleCat(){save(629,249);alpha(.38,()=>{line('M-185 40 L151 -54 M-143 57 L153 -11','#ffba67',34);line('M-140 -54 L177 26','#69d1c7',31)});for(let i=0;i<4;i++){let x=i*39-62;save(x,38,.38*sin(time*5+PI*i));line([[0,0],[0,37]],N,18);line([[0,0],[0,37]],Y,12);dot(0,1,7,R,N);end()}
line('M72 16 C153 8 97 -71 131 -62',N,18);line('M72 16 C153 8 97 -71 131 -62',Y,11);sticker('M-80 4 L-71 -68 L-37 -39 Q-4 -51 32 -39 L65 -68 L80 -5 Q99 53 8 49 Q-95 55 -80 4',Y);eyes(-5,0,2);for(let i=-1;i<=1;i++)line([[i*18,-39],[i*15,-25]],O,6);plane(-234,-22,.87,-.26);daisy(214,12,1.3,R);for(let i=0;i<9;i++)sparkle(sin(i*2)*196,cos(i*2)*86,7);end()
txt('画出轮廓，纸兽就有了身体',629,389,31,B,'pen');txt('再画个伙伴，点左上「进化」一起闯关',629,434,21,T);txt('点黄猫，拆一拆多足样机',629,481,17,V)}
function toolsBar(){let inv=scene==='invent',running=lab.phase==='running'
box(40,14,1206,60,'#aa795866',null,0,9);box(40,11,1206,59,W,N,2,9)
function top(id,label,x,w,fn,col=W,ic=''){button(id,label,x,42,w,40,fn,col,17,ic)}
if(!inv){top('park','乐园',79,69,()=>modal='park',W,'♡');top('garden','进化',173,103,()=>{if(draft){if(lab.pausedEdit){draft=null;lab.pausedEdit=false;lab.garden=null;lab.elapsed=0}else resetRun()}flipTo(openGarden)},T,'✿');if(groups().length>=2)sparkle(215,20,8+sin(time*5)*3)
top('plans','图纸',266,72,()=>modal='plans',W,'▤');top('world','世界',354,83,()=>modal='world',W,'◎');top('book','发明簿',452,99,()=>modal='book',W,'▥');top('school','学堂',796,84,()=>modal='school',W,'✎')}
else{top('levels','选关',101,101,()=>modal='levels',B);top('help','玩法',204,89,()=>modal='help');top('book','发明簿',313,114,()=>modal='book');top('maker','自由造物',446,133,()=>{storeLab();enterLab(false)},T);top('plans','发明图纸',799,102,()=>modal='mechanical',Y)}
top('flip',lab.face?'翻回正面':'翻到背面',576,107,flipLab,B);top('walk',lab.walk?'自动走':'原地等',695,107,()=>lab.walk=!lab.walk,lab.walk?Y:W);soundBtn(891,42);top('exit','封面',989,92,home)
top('go',running?'暂停编辑':'试跑',1142,171,44&&(()=>running?editPause():runLab()),R,running?'Ⅱ':'▶')
box(36,588,1209,60,W,N,2,8)
if(running){button('jump','逗号起跳',141,618,177,43,jumpHero,B);button('rerun','再跑一次',335,618,175,43,()=>{resetRun();runLab()},T);button('cut','剪断绳子',534,618,166,43,()=>lab.tool=lab.tool==='剪刀'?'挪动':'剪刀',lab.tool==='剪刀'?Y:W);txt(lab.school?.label||'点击部件触发开关',795,617,18,B)}
else if(!inv){['造型','零件','能力','生命'].forEach((a,i)=>button('cat'+i,a,77+74*i,618,69,42,()=>{lab.cat=i;lab.tool=toolsList[i][0];anchor=null},lab.cat===i?V:W,18))
toolsList[lab.cat].forEach((t,i)=>button(t,t,378+83*i,618,79,43,()=>{lab.tool=t;anchor=null;if(t==='乐园')modal='park'},lab.tool===t?B:W,17,['✎','◇','✥','⊙','◆','∞','✕'][i]))}
else{let all=[['画笔','挪动','转轴','绳子','擦除','折页','剪刀'],['轮子','木板','气球','弹簧','马达','弹绳','粘合']];all[lab.cat%2].forEach((t,i)=>button(t,t,91+i*109,618,101,44,()=>lab.tool=t,lab.tool===t?B:W,19,'✎'));button('more','换工具',869,618,117,44,()=>{lab.cat=1-lab.cat;lab.tool=all[lab.cat][0]},Y)}
button('undo','撤销',988,618,78,42,undoEdit);button('rewind','倒带',1074,618,77,42,rewind);button('clear',draft?'复位':inv?'重试':'清空',1180,618,108,42,()=>{if(draft)resetRun();else{remember();let old=lab;lab=fresh(old.level);if(lab.level===3)portWheel()}},Y)
if(!inv)colors.forEach((col,i)=>{let x=61+i*40;dot(x,681,14,col,lab.color===i?N:W,lab.color===i?4:2);buttons.push({id:'color'+i,label:'选色',x,y:681,w:36,h:36,fn:()=>lab.color=i})})
else txt(lab.level===4?'无限墨':'墨 '+(1490-inkCost())+' / 1490',149,681,21,B)
let t=lab.tool,help={'造形':'收口画一只纸兽，再画个伙伴。点进化，一起去开花！','画笔':'一笔画桥，画圆是轮子，绕两圈是弹簧。','挪动':'拖动零件或旗子，点轨道可以解除固定。','教动作':'点铰点，再从轴外拖出要教的弧线。','联动':'从发信的零件拖到响应的零件，点一下给自己。','手册':'点一件作品，为它挑选性格、属性和联动。','地形':'画一笔固定挡板，留出跳跃空间。','折页':'从右向左拖，把对岸折近。'}
txt(ttl>0?notice:running?'点纸面跳跃，点带星纸兽的左半或右半出招。':paste?'点一下，放下半透明的拼图。':help[t]||'选中「'+t+'」，在纸上点按或拖动。',762,680,19,N,'pen')
if(['复制','镜像'].includes(t)&&!draft){button('one',singleCopy?'单件':'整组',388,680,81,35,()=>singleCopy=!singleCopy,T);button('half',offsetCopy?'错半拍':'同步',486,680,93,35,()=>offsetCopy=!offsetCopy,Y)}
if(t==='教动作'&&!draft){let l=last(lab.links.filter(l=>l.action));if(l)for(let i of [-1,1])button('speed'+i,i<0?'加速':'减速',424+44*i,681,80,34,()=>l.period=cl(l.period+i*.2,.4,8),Y)}}
function labView(){let inv=scene==='invent',l=lab.level,back=lab.face||lab.night
frame([inv,l,back,lab.moved,lab.sunCut].join('_'),()=>!inv||l===4?grid(back):valley(back?4:l===2?5:l===3?4:3,lab.moved,lab.sunCut))
clip(box(36,84,1211,492,null,null,0,19),()=>{
if(inv&&l!==4){for(let i=0;i<4;i++)if(!lab.letters?.includes(i)){save(145+53*i,154,.09*sin(i*4));box(-24,-24,48,48,'#fff8dcbd',W,2,4);txt('别擦掉我'[i],0,0,37,B,'pen');end()}
if(lab.raining>0)for(let i=0;i<42;i++){let x=lab.rainX-70+i*13%140,y=260+(i*47+time*390)%228;line([[x,y],[x-4,y+11]],W,2)}
if(!lab.treeCut)tree(346,474,.95);bank(36,470,375,true);bank(863-lab.fold,lab.flag[1],415+lab.fold,true);if(l===2){mill(272,438,.91,time*.72);mill(1056,434,1.05,time*.72);lighthouse(932,466,.63)}
if(lab.fold)for(let i=0;i<lab.fold;i+=38)poly([[863-lab.fold+i,570],[882-lab.fold+i,500],[897-lab.fold+i,570]],'#f7db8d44',W,1)}
else ruler(37,540,1210,28)
if(inv)for(let x of [418,636,851])dot(x,110,12,null,Y,5)
if(lab.challenge)flag(...lab.flag)
if(!inv&&!lab.parts.length&&!drag&&!draft)sampleCat()
for(let h of lab.holes)dot(h.x,h.y,h.r,'#19193f',W,6)
for(let p of lab.parts)alpha(p.face===lab.face?1:p.cross?.82:.32,()=>drawPart(p))
for(let l of lab.links)if(by(l.a))drawLink(l)
for(let p of lab.parts)for(let [i,r] of p.rules.entries()){let q=by(r.source);if(!q||r.disabled)continue;line([[q.x,q.y],[p.x,p.y]],r.last?R:V,2.5,[6,6]);if(!draft||r.last)dot(p.x+i*10,p.y-23,5,r.last?R:V,W,1)}
if(lab.water)for(let [a,b,y] of lab.dam?[[36,lab.dam,lab.water-40],[lab.dam,1247,lab.water+34]]:[[36,1247,lab.water]]){box(a,y,b-a,580-y,'#409fc377');clip(box(a,y,b-a,580-y,null),()=>waves(y,10,'#fffae29a'))}
if(lab.school)schoolDraw()
if(lab.owner&&by(lab.owner)){let p=by(lab.owner),u=cl((lab.elapsed-lab.transfer)/.35),a=arcPt(lab.from||[p.x,p.y-60],[p.x,p.y-60],u,64);glow(...a,46);star(...a,.47);txt('传星 × '+lab.stars,139,127,20,B)}
if(lab.shadow){let {x,y}=lab.shadow;box(x-86,y-4,172,9,'#6af3ea',N,2,4);line([[x-81,y],[x+81,y]],W,2,[9,7]);alpha(.55,()=>comma(x-49,y-31,.37,1,'run'));txt('上一趟的我',x,y+26,16,W)}
if(inv&&l!==4)eraser(lab.chaser||88,437,.52)
comma(lab.hero.x,lab.hero.y-4,.38,1,draft?'run':'')
if(anchor)dot(...anchor.v,8,R,W,3)
if(paste&&paste.parts.length){let [x,y,r,b]=groupBox(paste.parts);alpha(.5,()=>{save(mouse[0]-(x+r)/2,mouse[1]-(y+b)/2);paste.parts.forEach(p=>drawPart(p));end()})}
if(drag?.type==='edit'){let p=drag.p,a=p[0],t=lab.tool;if(t==='轮子')dot(...a,D(a,last(p)),null,B,4);else if(['挪动','复制','镜像'].includes(t)&&pick(a)){alpha(.55,()=>{save(mouse[0]-a[0],mouse[1]-a[1]);drawPart(pick(a));end()})}else stroke(p,lab.color===0?B:colors[lab.color])}
})
toolsBar()
if(lab.phase==='fall'||lab.phase==='won'){let win=lab.phase==='won';veil(win?'抵达了！':'这一次，差一点！',285,159,710,400);buttons=[];if(win){stamp(640,295,'通过',1.06);txt((lab.yesterday?'昨日搭档':lab.travel?'穿纸术':lab.cut?'断绳脱险':lab.fold?'折桥师':lab.links.length?'机关师':'搭桥师')+'  ·  '+lab.parts.filter(a=>!a.free).length+' 件  ·  用墨 '+inkCost(),640,382,19,B)}else txt('把刚才的脚步留在纸上，它能托起下一趟的你。',640,317,22)
button('retry',win?'换个办法':'重新搭',439,439,163,58,resetRun,B)
if(win){button('next',workMain?'去第四页':inv?'选关':'回到草图',638,439,174,58,()=>{resetRun();if(workMain){delete S.build;workMain=false;goPage(4)}else if(inv)modal='levels'},R)}
else{button('rewind','倒带',635,439,160,58,rewind,V);button('echo','留下影子',831,439,169,58,leaveShadow,T)}
button('exit','封面',win?835:640,win?439:513,128,42,home)}
if(modal)labPopup()}
function row(names,x,y,d,w,fn,on,col=T){names.forEach((n,i)=>button(n,n,x+d*i,y,w,42,()=>fn(i,n),on(i,n)?col:W,17))}
function labPopup(){let p=by(selected),m=modal
if(m==='manual'&&p){veil('零件 '+p.id+' 的生命手册')
row(traits,241,182,159,138,(i,n)=>{remember();p.trait=n;p.eyes||=[0,0]},(i,n)=>p.trait===n,V)
row(attrs,262,247,189,157,(i,n)=>{remember();p.attr[n]=!p.attr[n]},(i,n)=>p.attr[n])
attrs.forEach((n,i)=>{if(p.attr[n])txt('✓',205+189*i,247,18,W)})
txt('联动指令  ·  第 '+(rulePage+1)+' 页',335,313,22,B);button('self','加自身联动',932,315,168,44,()=>{src=p.id;modal='rule'},T)
p.rules.slice(3*rulePage,3*rulePage+3).forEach((r,i)=>{let y=376+i*67;txt('零件 '+r.source+'   '+r.condition+'    →    '+r.action,446,y,21,r.disabled?'#958982':N);button('disable'+i,r.disabled?'启用':'停用',815,y,112,40,()=>{remember();r.disabled=!r.disabled},r.disabled?T:Y);button('del'+i,'删除',967,y,101,40,()=>{remember();p.rules.splice(i+rulePage*3,1)},R)})
if(rulePage)button('prev','上一页',497,591,138,43,()=>rulePage--,B)
if(p.rules.length>3*(rulePage+1))button('next','下一页',771,591,138,43,()=>rulePage++,B)}
if(m==='rule'){veil('零件 '+src+' 发信，零件 '+selected+' 响应');txt('当它……',640,184,24);row(conds,220,254,105,96,i=>cond=i,i=>cond===i);txt('就让目标……',640,346,24);row(acts,232,417,117,108,i=>act=i,i=>act===i,V);button('confirm','添加联动',641,548,199,59,()=>{remember();rule(p,src,conds[cond],acts[act]);p.eyes||=[0,0];rulePage=Math.floor((p.rules.length-1)/3);modal='manual'},R)}
if(m==='book'){veil('发明簿  ·  三格共用图纸');slots.forEach((q,i)=>{let x=331+i*310;box(x-138,167,276,381,'#f6e4b9',N,2,11);txt('第 '+(i+1)+' 格',x,205,22);if(q)thumbnail(q,x,306,239,154);else txt('留给下一张发明',x,295,17,V)
button('save'+i,'存入',x,426,151,44,()=>{slots[i]=clone(draft||lab);put('slots',slots);sound('ok')},T)
if(q){button('load'+i,'取出',x-63,495,112,45,()=>{resetRun();remember();lab=clone(q);modal=''},B);button('merge'+i,'拼入',x+63,495,112,45,()=>{resetRun();paste=clone(q);modal=''},V)}})}
if(m==='world'){veil('纸上的天气');[['重力',[19,5,0,-12],'gravity'],['风向',[-9,0,9],'wind'],['水面',[0,463,344],'water']].forEach(([n,a,k],j)=>{txt(n,285,213+j*98,23);row(a.map(v=>String(v)),466,213+j*98,150,130,i=>{remember();lab[k]=a[i]},i=>lab[k]===a[i])});button('challenge',lab.challenge?'换回自由试机':'红旗挑战',641,530,233,55,()=>{lab.challenge=!lab.challenge;modal=''},R)}
if(m==='school')schoolPopup()
if(['plans','park','mechanical','levels'].includes(m))planPopup(m)
if(m==='help'){veil('机关小抄');['画笔拉出桥，挪动能把固定的线松开。折页向左拉近对岸。','画圆做轮子，绕两圈做弹簧。试跑点纸面跳，按 B 倒带。','空跑跌下去，留下影子，再搭上昨天的自己。','剪刀剪洞让物体穿页，翻到背面挪开星港的轮子。','在涂鸦室用绳子穿过两只外环，搭一座滑轮。'].forEach((s,i)=>txt(s,640,213+i*76,21))}}
function thumbnail(q,x,y,w,h){if(!q.parts.length)return;let [a,b,r,t]=groupBox(q.parts);save(x,y,0,min(w/(r-a+30),h/(t-b+30)));c.translate(-(a+r)/2,-(b+t)/2);q.parts.forEach(p=>drawPart(p,true));end()}
