'use strict'
const P=planck,vec=P.Vec2,met=p=>vec(p[0]/50,p[1]/50),pos=p=>[p.x,p.y],limit=(a,b)=>cl(a,-b,b)
let world,bodies,joints,ground,support,pressure,touches,sides,hero,ghost,trial=null
const menus={plans:['夹球怪','跳跳蟹','喷气鲸','接豆碗'],park:['传星追逐','你叫我跳'],mechanical:['双面小车','越野车','风车','投石机','秋千','气球船','滑轮','滚珠'],levels:['回声峡谷','堤岸','星港','涂鸦室']}
function planPopup(m){veil(({plans:'可以拆开的图纸',park:'双人乐园',mechanical:'机械图纸',levels:'纸上发明社'})[m]);let a=menus[m]
a.forEach((n,i)=>{let x=a.length===8?359+i%4*190:423+i%2*438,y=a.length===8?295+(i>>2)*130:231+(i>>1)*183,w=a.length===8?174:395,h=a.length===8?114:158
button(n,'',x,y,w,h,()=>{if(m==='levels'){if(i===3&&!album.unlocked)return say('先通过任意一关');resetRun();lab=fresh(i+1);if(i===2)portWheel();modal='';undoList=[]}else template(i+(m==='plans'?0:m==='park'?4:6))},i%2?'#cef0de':'#ffe1ad')
if(m==='levels'){save(x,y-20,0,.28);bank(-500,10,340,true);bank(110,i===2?-60:10,380,true);flag(280,i===2?-60:10);comma(-340,-31,.6);end()}
else{let old=lab;lab=fresh();buildTemplate(i+(m==='plans'?0:m==='park'?4:6));thumbnail(lab,x,y-14,w-38,h-46);lab=old}
txt(n+(m==='levels'&&i===3&&!album.unlocked?' · 待解锁':''),x,y+h/2-20,20)})
if(m==='plans'){button('mechanical','机械图纸',462,567,231,48,()=>modal='mechanical',B);button('help','玩法说明',817,567,231,48,()=>modal='help',T)}
if(m==='park')txt('试跑后看它们传星、喊话。用生命手册改写规则。',640,484,22)}
function portWheel(){let p=wheel(632,350,85);Object.assign(p,{face:1,cross:true,free:true});connect(p,null,pos(p),pos(p),'转轴',{free:true})}
function template(i){resetRun();remember();let level=scene==='invent'?lab.level:0;lab=fresh(level);buildTemplate(i);modal='';storeLab()}
function buildTemplate(i){
const board=(x,y,w,h=22,col=Y)=>add('board',x,y,rectPts(w,h),col),axis=(a,b,x,y,angle=0,period=1.06,shift=0)=>connect(a,b,[x,y],[x,y],'转轴',angle?{action:[0,angle],period,shift}:{})
if(i===0){let key=board(386,427,132,28,'#67cfbb');for(let j of [-1,1]){let y=j<0?251:403,p=add('paper',591,y,[[-100,-14],[118,-14],[118,18],[98,47],[80,18],[58,47],[37,17],[-100,14]].map(([x,y])=>[x,-j*y]));axis(p,null,508,y,-j*.37);rule(p,key.id,'点按','摆到头')}wheel(648,330,30)}
if(i===1){let b=add('paper',603,379,[[-116,32],[-105,-17],[-58,-51],[67,-51],[118,-18],[121,30]],colors[0],{eyes:[0,-11]});[-96,-38,38,96].forEach((x,n)=>{let p=board(603+x,445,21,100);axis(p,b,p.x,403,.85*Math.sign(x),1.06,n%2/2)})}
if(i===2){let p=add('paper',620,278,[[-85,0],[-136,-43],[-136,43],[-85,12],[-31,56],[73,43],[111,8],[94,-45],[-18,-51]],colors[1],{eyes:[57,0]});lab.water=388;rule(p,p.id,'入水','喷气')}
if(i===3){add('paper',590,397,[[-161,-93],[-125,-93],[-102,48],[102,48],[125,-93],[161,-93],[134,93],[-133,93]],colors[3]);wheel(590,200)}
if(i===4||i===5){for(let j=0;j<2;j++){let p=add('paper',i===4?375+j*514:328+j*640,i===4?442:423,(j?beanPts:catPts).map(v=>v.map(k=>k*1.55)),colors[j?(i===4?1:3):0],{eyes:[0,1],trait:i===4?'传星':j?'跟随':'巡游',attr:{磁力:true,弹性:true}})
rule(p,p.id,i===4?'碰面':j?'听见':'靠近','呼唤');rule(p,p.id,'听见','弹起')}}
if(i===6||i===7){let b=board(515,392,344,45,colors[0]);for(let j of (i===6?[-1,1]:[-1,-.33,.33,1])){let w=wheel(515+j*125,436,i===6?47:38);w.cross=true;axis(w,b,w.x,w.y).motor=5}}
if(i===8){for(let a of [0,PI/2]){let p=board(594,309,335,37,a?R:Y);p.a=a;axis(p,null,594,309).motor=2}}
if(i===9){axis(board(614,370,393),null,558,370,1.1,2);wheel(773,308,32)}
if(i===10){let p=board(640,368,180);for(let x of [558,722])connect(p,null,[x,368],[x,130],'绳子')}
if(i===11){let p=board(568,402,286);for(let x of [463,565,677])connect(p,add('balloon',x,194,circlePts(34),R,{r:34}),[x,402],[x,194],'绳子')}
if(i===12){let a=board(418,370,151),b=wheel(851,328,58);connect(a,b,pos(a),pos(b),'滑轮',{rings:[[418,110],[851,110]]})}
if(i===13){for(let j=0;j<3;j++){let p=board(520+j%2*200,242+j*104,420);p.a=j%2?-.17:.17;p.fixed=true}wheel(366,146,24)}}
function triangles(points){let a=points.slice(),res=[],area=a.reduce((v,p,i)=>v+cross([0,0],p,a[(i+1)%a.length]),0);if(area<0)a.reverse()
for(let i=a.length-1;i>=0&&a.length>3;i--)if(abs(cross(a[(i+a.length-1)%a.length],a[i],a[(i+1)%a.length]))<.4)a.splice(i,1)
while(a.length>=3){let found=false;for(let i=0;i<a.length;i++){let l=a[(i+a.length-1)%a.length],p=a[i],r=a[(i+1)%a.length];if(cross(l,p,r)<.01)continue;if(a.some(t=>t!==l&&t!==p&&t!==r&&cross(l,p,t)>=0&&cross(p,r,t)>=0&&cross(r,l,t)>=0))continue;res.push([l,p,r]);a.splice(i,1);found=true;break}if(!found)return []}return res}
function waterY(p){return lab.water?lab.water+(lab.dam?p.x<lab.dam?-40:34:0):10000}
function buildWorld(){world=new P.World(vec(0,lab.gravity));bodies=new Map();joints=new Map();support=new Set();pressure=new Map();touches=new Set();sides=new Map();ground=world.createBody();ghost=null
function floor(x,y,w,h){ground.createFixture(P.Box(w/100,h/100,met([x+w/2,y+h/2]),0),{friction:.56,filterCategoryBits:3})}
if(!lab.level||lab.level===4)floor(0,540,1280,150)
else{floor(0,470,411,250);floor(863-lab.fold,lab.level===3?383:470,700,320)}
floor(-64,0,100,760);floor(1247,0,100,760);floor(0,-16,1280,100)
let groupsNow=groups()
for(let p of [...lab.parts,{...lab.hero,id:0,attr:{},kind:'hero',r:22,face:lab.hero.face||0}]){
let group=groupsNow.find(a=>a.includes(p)),bits=p.cross?3:1<<p.face,b=world.createBody({type:p.fixed?'static':'dynamic',position:met(pos(p)),angle:p.a,fixedRotation:!p.id||!!p.school||p.kind==='paper'&&group?.length===1&&!lab.links.some(l=>l.a===p.id||l.b===p.id)&&!p.rules.some(r=>r.action==='旋转'),bullet:true,userData:p.id})
bodies.set(p.id,b);let opt={density:.65*(p.attr.重铁?4:1),friction:p.school?.065:p.id?.45:.1,restitution:p.attr.弹性?.66:.04,filterCategoryBits:bits,filterMaskBits:bits}
if(p.r)b.createFixture(P.Circle(p.r/50),opt)
else if(p.solid){for(let a of triangles(p.pts))b.createFixture(P.Polygon(a.map(met)),opt)}
else for(let i=1;i<p.pts.length;i++){let a=p.pts[i-1],z=p.pts[i];if(D(a,z)>1)b.createFixture(P.Box(D(a,z)/100,.09,met(lerp(a,z,.5)),atan2(z[1]-a[1],z[0]-a[0])),opt)}
if(p.vx||p.vy)b.setLinearVelocity(vec(p.vx||0,p.vy||0));if(p.va)b.setAngularVelocity(p.va)}
hero=bodies.get(0)
if(lab.shadow){ghost=world.createKinematicBody(met(pos(lab.shadow)));ghost.createFixture(P.Box(1.72,.09),{friction:.5,filterCategoryBits:3});ghost.setUserData(-999)}
for(let l of lab.links){let a=bodies.get(l.a),b=l.b?bodies.get(l.b):ground;if(!a||!b||a===b)continue;let [x,y]=jointPts(l),u=met(x),v=met(y),def={localAnchorA:met(l.u),localAnchorB:met(l.v),referenceAngle:l.ref??(b.getAngle()-a.getAngle())};l.ref=def.referenceAngle
let j=l.kind==='滑轮'?new P.PulleyJoint({},a,b,met(l.rings[0]),met(l.rings[1]),u,v,1):l.kind==='绳子'?new P.RopeJoint({...def,maxLength:l.len??=D(x,y)/50},a,b):l.kind==='弹绳'?new P.DistanceJoint({frequencyHz:3.6,dampingRatio:.25},a,b,u,v):l.kind==='粘合'?new P.WeldJoint(def,a,b):new P.RevoluteJoint({...def,maxMotorTorque:370},a,b)
joints.set(l,world.createJoint(j))}
world.on('pre-solve',ct=>{let n=ct.getWorldManifold(null)?.normal;if(n&&abs(n.y)<.55)ct.setFriction(0)})
world.on('post-solve',(ct,imp)=>{let n=ct.getWorldManifold(null)?.normal;if(!n||abs(n.y)<.55||max(...imp.normalImpulses)<.008)return;let p=n.y>0?ct.getFixtureB():ct.getFixtureA();pressure.set(p.getBody().getUserData(),lab.elapsed+.16)})}
function syncWorld(){support.clear();sides.clear();touches.clear()
for(let ct=world.getContactList();ct;ct=ct.getNext()){if(!ct.isTouching())continue;let n=ct.getWorldManifold(null)?.normal;if(!n)continue;let A=ct.getFixtureA().getBody(),B1=ct.getFixtureB().getBody()
for(let [a,b,k] of [[A,B1,1],[B1,A,-1]]){let i=a.getUserData(),j=b.getUserData();touches.add(i);if(n.y*k>.55){support.add(i);if(!a.isAwake())pressure.set(j,lab.elapsed+.16);if(i===0&&j===-999)lab.yesterday=true;if(i===0&&by(j)?.kind==='cloud'){lab.cloudRide=true;if(by(j).launch&&!(lab.boostUntil>lab.elapsed)){lab.boostUntil=lab.elapsed+.3;speed(hero,10.6,-11.8);sound('fly')}}if(i===0&&by(j)?.kind==='spring'){hero.setLinearVelocity(vec(6,-12));by(j).bounce=lab.elapsed}}if(abs(n.x)>.78)sides.set(i,Math.sign(n.x*k))}}
for(let [id,b] of bodies){let p=id?by(id):lab.hero,q=b.getPosition(),v=b.getLinearVelocity();Object.assign(p,{x:q.x*50,y:q.y*50,a:b.getAngle(),vx:v.x,vy:v.y,va:b.getAngularVelocity()})}}
function force(b,x,y){let m=b.getMass();b.applyForceToCenter(vec(x*m,y*m),true)}
function speed(b,x,y){b.setLinearVelocity(vec(x??b.getLinearVelocity().x,y??b.getLinearVelocity().y))}
function useMove(p,dir){if(!p.moves.length||p.doing)return;p.doing={n:0,dir};tone(470,902)}
function behaviors(dt){let g=groups(),calls=[],now=lab.elapsed,holders=g.flat().filter(p=>p.trait==='传星')
if(holders.length>1&&!holders.some(p=>p.id===lab.owner)){lab.owner=holders[0].id;lab.transfer=-2}
for(let group of g)for(let p of group){
let b=bodies.get(p.id),others=g.filter(a=>a!==group).map(a=>a[0]),q=others.sort((a,b)=>D(pos(p),pos(a))-D(pos(p),pos(b)))[0],dist=q?D(pos(p),pos(q))-radius(p)-radius(q):1e5,dx=q?q.x-p.x:0
p.call=max(0,(p.call||0)-dt);p.hear=max(0,(p.hear||0)-dt)
let actions=new Set(),edges=new Set()
for(let r of p.rules){let a=by(r.source);if(!a||r.disabled)continue;let d=a===p?dist:min(1e5,...g.filter(v=>!v.includes(a)).map(v=>D(pos(v[0]),pos(a))-radius(a)-radius(v[0])))
let on=!![touches.has(a.id),pressure.get(a.id)>now,a.y>waterY(a),a.on,now%1.6<.76,d<178,d<16,a.hear>0,lab.owner===a.id][conds.indexOf(r.condition)]
if(on){actions.add(r.action);if(!r.last)edges.add(r.action)}r.last=on}
p.endPose=actions.has('摆到头')
if(edges.has('弹起'))speed(b,null,-11)
if(actions.has('旋转'))b.setAngularVelocity(6)
if(edges.has('呼唤')&&!p.call){p.call=.65;calls.push(p);tone(634,927)}
if(edges.has('进化招'))useMove(p,p.direction||1)
p.jet=p.rules.some(r=>!r.disabled&&r.action==='喷气')?actions.has('喷气'):p.attr.推进
if(p.jet){let [x,y]=p.dir||[0,-1];force(b,42*(x*cos(p.a)-y*sin(p.a)),42*(x*sin(p.a)+y*cos(p.a)))}
if(p.doing){let h=p.moves[0],m=p.doing;for(let [f,x,y] of h.action)if(m.n===f){let v=b.getLinearVelocity();speed(b,v.x+m.dir*x*h.force/50,v.y-y*h.force/50)}if(m.n++>=last(h.action)[0])p.doing=null}
let target=null,t=p.trait;if(actions.has('躲开'))t='躲开';else if(actions.has('靠近'))t='追逐'
if(t==='巡游'){if(p.x<60+radius(p))p.direction=1;if(p.x>1220-radius(p))p.direction=-1;target=(p.direction||1)*3.25}
if(q&&t==='追逐')target=Math.sign(dx)*5.65
if(q&&t==='跟随')target=Math.sign(dx)*limit((abs(dx)-radius(p)-radius(q)-52)*.044,5)
if(q&&t==='躲开')target=-Math.sign(dx)*4.8
if(t==='传星'&&holders.length>1){let holder=by(lab.owner),z=holder===p?holders.find(a=>a!==p&&!group.includes(a)):holder;if(z){let d=Math.sign(z.x-p.x)||1;target=d*(holder===p?-4.8:5.65)
if(p===holder&&now-lab.transfer>=1.32&&D(pos(p),pos(z))<radius(p)+radius(z)+27){lab.from=[p.x,p.y-60];lab.owner=z.id;lab.transfer=now;lab.stars++;speed(b,-d*4,-4);speed(bodies.get(z.id),d*4,-4);sound('ok')}}}
if(target!==null&&!p.school?.enabled)force(b,limit((target-b.getLinearVelocity().x)*10,54),0)}
for(let p of calls)for(let q of g.flat())if(q!==p&&D(pos(p),pos(q))<385)q.hear=.53
for(let [l,j] of joints){if(l.kind!=='转轴')continue;let p=by(l.a),u=((now/(l.period||1))+(l.shift||0))%1,t=1-abs(2*u-1),v=-(l.motor||0)
if(l.action&&!l.off){if(p.rules.some(r=>r.action==='摆到头'&&!r.disabled))t=p.endPose?1:0;let a=t*(l.action.length-1),i=Math.floor(a);v=limit((-mix(l.action[i],l.action[i+1]??l.action[i],a-i)-j.getJointAngle())*21,13)}
j.enableMotor(!!l.motor||!!l.action&&!l.off);j.setMotorSpeed(v)}
for(let p of lab.parts){if(p.fixed)continue;let b=bodies.get(p.id),v=b.getLinearVelocity()
if(p.attr.漂浮||p.kind==='balloon'&&!p.attr.重铁)force(b,0,-26-v.y*1.3)
if(p.attr.磁力)for(let a of lab.parts)if(a!==p&&a.face===p.face&&(a.attr.重铁||['board','wheel'].includes(a.kind))){let d=D(pos(a),pos(p));if(d<285&&d>1){let k=(285-d)/12/d;force(bodies.get(a.id),(p.x-a.x)*k,(p.y-a.y)*k)}}
if(lab.wind)force(b,lab.wind,0);if(p.y>waterY(p))force(b,5-v.x,-26-v.y*3)}
}
function resetRun(){if(draft){if(lab.pausedEdit)undoList=[];lab=draft;draft=null;restoreSchool();storeLab()}trial=null;rewinds=[]}
function editPause(){lab.phase='edit';lab.pausedEdit=true;undoList=[]}
function runLab(){if(lab.phase==='running')return;if(draft&&lab.pausedEdit){lab.phase='running';lab.pausedEdit=false;trial=null;buildWorld();return}draft=clone(lab);rewinds=[];trial=null;lab.phase='running';lab.elapsed=0;lab.trail=[];restoreSchool();buildWorld()}
function flipLab(){flipTo(()=>{lab.face=1-lab.face;if(draft)draft.face=lab.face;storeLab()})}
function rewind(){if(!draft||!rewinds.length)return say('先试跑一小段');lab=rewinds[max(0,rewinds.length-21)];rewinds=rewinds.slice(0,-21);restoreSchool();trial=null;buildWorld();sound('flip')}
function jumpHero(){if(support.has(0)){speed(hero,4.24,-8.2);sound('fly')}}
function leaveShadow(){let path=lab.trail.filter(v=>v.y<456);resetRun();if(path.length){lab.shadow={x:198,y:473,path};seal('留下影子')}}
function physics(dt){if(lab.raining>0)lab.raining-=dt
if(lab.phase!=='running')return;let t=lab.elapsed+=dt,h=lab.hero
if(lab.walk&&!(lab.boostUntil>t)&&(support.has(0)||t<.12))speed(hero,4.24)
if(h.y>waterY(h))force(hero,8,-34-(h.vy||0)*3)
if(ghost){let a=lab.shadow.path,u=last(a),x=0,i=a.findIndex(v=>v.t>t);if(i>0)x=mix(a[i-1].x,a[i].x,(t-a[i-1].t)/(a[i].t-a[i-1].t));else x=i===0?a[0].x:u.x+cl(u.vx*50,170,290)*(t-u.t)
lab.shadow.x=x;speed(ghost,(x/50-ghost.getPosition().x)/dt,0)}
behaviors(dt);if(lab.school?.enabled)learn(dt)
world.step(dt,10,5);syncWorld()
if(lab.holes.length)for(let p of [h,...lab.parts])if(!p.fixed&&!p.cross&&!(p.cool>t)&&!lab.links.some(l=>l.a===p.id||l.b===p.id)&&lab.holes.some(z=>D(pos(z),pos(p))<z.r)){p.face=1-(p.face||0);p.cool=t+1.5;let b=bodies.get(p.id||0);for(let f=b.getFixtureList();f;f=f.getNext())f.setFilterData({categoryBits:1<<p.face,maskBits:1<<p.face,groupIndex:0});if(p===h)lab.travel=true}
if(!last(lab.trail)||t-last(lab.trail).t>.044){lab.trail.push({t,x:h.x,y:h.y,vx:h.vx});if(lab.trail.length>600)lab.trail.shift()}
if(!rewinds.length||t-last(rewinds).elapsed>.129){rewinds.push(clone(lab));if(rewinds.length>32)rewinds.shift()}
lab.chaser=(lab.chaser||88)+(lab.reverse?-1:1)*dt*min(175,max(0,(h.x-(lab.chaser||88)-39)*2))
if(lab.challenge&&abs(h.x-lab.flag[0])<48&&h.y>lab.flag[1]-118&&h.y<lab.flag[1]+10){lab.phase='won';album.unlocked=true;seal(lab.yesterday?'昨日搭档':lab.travel?'穿纸术':lab.fold?'折桥':lab.links.length?'机关师':'搭桥师');sound('ok')}
if(h.y>626){lab.phase='fall';sound('fail')}}

const skills=['小跳','大跳','振翅']
function restoreSchool(){if(lab.school&&by(lab.school.id))by(lab.school.id).school=lab.school}
function schoolFor(p){if(lab.school){restoreSchool();lab.school.enabled=false}
lab.school=p.school||{id:p.id,arrivals:0,passes:0,records:[],scores:{},target:[p.x<640?1104:146,473],home:pos(p),route:[],label:'准备出发'};p.school=lab.school;p.school.enabled=true;trial=null}
function course(i){resetRun();remember();lab=fresh();let p=add('paper',224,503,[[-34,15],[-30,-32],[-14,-22],[17,-22],[33,-34],[38,17],[21,30]],colors[0],{eyes:[0,0]});schoolFor(p);p.school.target=[1117,494]
for(let [x,a,b] of i?[[448,266,540],[689,90,388],[906,485,540]]:[[452,406,540],[793,406,540]])add('wall',x,(a+b)/2,[[0,(a-b)/2],[0,(b-a)/2]],T,{fixed:true,solid:false,wallCap:b===540?1:2})
modal='';say('点试跑，看它怎样试错、记住本领。')}
function schoolPopup(){veil('纸兽学堂',123,59,1034,609)
for(let i of [0,1]){let x=395+490*i;button('course'+i,'',x,210,448,121,()=>course(i),i?'#b4edd2':'#ffdc91');txt(i?'穿过纸迷宫':'两道一样的坎',x-117,183,22);pet(x+163,192,-1-i,.72);save(x-183,247);line([[0,0],[365,0]],T,3);let p=[[5,-6]];for(let j=0;j<(i?3:2);j++){let u=75+95*j,y=i?[-54,-34,-20][j]:-31;line([[u,i&&j===1?-74:0],[u,y]],T,7);p.push([u-25,-8],[u,i&&j===1?-15:y-10],[u+25,-8])}p.push([354,-8]);line(p,B,2,[5,5]);end()}
button('select','选择我的怪物',289,311,210,43,()=>{resetRun();lab.tool='选学员';modal=''},T)
let s=lab.school
if(!s){txt('用造形画身体，再选它当学员。拖红果改终点，用地形画挡板。',640,444,23);txt('试跑时，不妨给它一点时间想办法。',640,504,21,B);return}
txt('学员 '+s.id+'   找'+(s.partner?'伙伴':'红果')+'    通过 '+s.passes+' 次    抵达 '+s.arrivals+' 次',761,311,22)
let key=s.view||s.records[0]?.key;s.records.slice(0,4).forEach((r,i)=>button('record'+i,r.key.split('/')[0]+'   '+r.act+'   '+(r.ok?'记住了':'再想想'),372,385+i*45,372,38,()=>s.view=r.key,key===r.key?Y:W))
let v=s.scores[key]||[[0,0],[0,0],[0,0]];skills.forEach((a,i)=>{let y=402+i*55,[val,n]=v[i];txt(a+' '+n+'次',675,y,17);line([[805,y-17],[805,y+17]],N,2);line([[805,y],[805+limit(val,1.4)*86,y]],val<0?R:T,12);txt(val.toFixed(2),1021,y,18)})
row([s.partner?'找红果':'找伙伴',s.enabled?'停用':'继续','忘掉',s.hide?'显示路线':'隐藏路线','再跑一次'],252,600,192,163,i=>{if(i===4){modal='';resetRun();runLab();return}if(draft){resetRun();s=lab.school}remember();if(i===0)s.partner=!s.partner;if(i===1)s.enabled=!s.enabled;if(i===2)Object.assign(s,{passes:0,arrivals:0,records:[],scores:{},view:null});if(i===3)s.hide=!s.hide;restoreSchool()},i=>i===4)}
function setTarget(z){let s=lab.school;s.target=[cl(z[0],70,1208),cl(z[1],125,506)];s.partner=false;trial=null;saveSchool()}
function saveSchool(){let s=lab.school;if(draft&&draft.school){for(let k of ['scores','records','passes','arrivals','partner'])draft.school[k]=clone(s[k]??false);if(!s.back)draft.school.target=clone(s.target)}storeLab()}
function schoolDraw(){let s=lab.school,p=by(s.id);if(!p)return
if(!s.hide&&s.route.length){line(s.route,W,6);line(s.route,B,3,[8,7],-time*25);s.route.forEach((v,i)=>{if(i%9===0)dot(...v,4,B,W,1)})}
if(!s.partner){let [x,y]=drag?.type==='target'?mouse:s.target;save(x,y+sin(time*4)*3);glow(0,0,54);dot(0,0,28,null,O,2);leaf(0,-9,.82,.42);for(let i of [-1,1])oval(i*7,0,12,16,R,N,2,i*.3);dot(-9,-6,4,W);end()}
if(s.enabled){if(s.label==='振翅'||s.label==='滑翔')for(let j of [-1,1]){save(p.x+j*24,p.y,sin(time*28)*.48*j,j,1);sketch('M0 2 Q19 -9 44 -31 Q45 -17 35 -12 Q39 4 26 0 Q12 18 0 2',W);end()}
if(s.label==='换个办法')for(let i of [-1,1])sparkle(p.x+i*(30+15*sin(time*16)),p.y+20,8,Y)
let y=max(114,p.y-63);box(p.x-64,y-16,128,32,B,W,1.5,6);txt(s.label,p.x,y,17,W)}}
// Eight-way grid in configuration space, with diagonal corner checks.
function routeFor(p,target,skip){let g=groups().find(a=>a.includes(p))||[p],[l,t,r,b]=groupBox(g),L=p.x-l+6,U=p.y-t+6,R=r-p.x+6,H=b-p.y+6
let obs=lab.parts.filter(q=>q.face===lab.face&&!g.includes(q)&&q!==skip).map(q=>{let a=worldPts(q),v=[];if(q.solid)a.push(a[0]);for(let i=1;i<a.length;i++){let n=Math.ceil(D(a[i],a[i-1])/9);for(let j=0;j<=n;j++)v.push(lerp(a[i-1],a[i],j/n))}return {q,a,v,b:bounds(a)}})
let W=76,N=29,A=W*N,ok=new Uint8Array(A),dist=new Float64Array(A).fill(Infinity),pre=new Int32Array(A).fill(-1),point=i=>[40+i%W*16,90+Math.floor(i/W)*16]
for(let i=0;i<A;i++){let [x,y]=point(i);if(x-L<31||x+R>1253||y-U<78||y+H>546)continue
ok[i]=!obs.some(({q,a,v,b})=>x+R>=b[0]&&x-L<=b[2]&&y+H>=b[1]&&y-U<=b[3]&&(q.solid&&inside(a,[x,y])||v.some(([u,h])=>u>=x-L&&u<=x+R&&h>=y-U&&h<=y+H)))}
function nearest(a){let k=-1,d=Infinity;for(let i=0;i<A;i++)if(ok[i]){let h=D(a,point(i));if(h<d){d=h;k=i}}return k}
let start=nearest(pos(p)),goal=nearest(target);if(start<0||goal<0)return []
dist[start]=0;let open=[start],done=new Set(),dest=point(goal),score=i=>dist[i]+D(point(i),dest)
while(open.length){let k=0;for(let j=1;j<open.length;j++)if(score(open[j])<score(open[k]))k=j;let i=open.splice(k,1)[0];if(done.has(i))continue;done.add(i)
if(i===goal){let path=[];while(i!==-1){path.unshift(point(i));i=pre[i]}return path}
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){let j=i+x+y*W;if(!ok[j]||done.has(j)||x&&y&&(!ok[i+x]||!ok[i+y*W]))continue;let v=dist[i]+(x*y?22.63:16)+(y<0?3:0)+(ok[j+W]?2.5:0);if(v<dist[j]){pre[j]=i;dist[j]=v;open.push(j)}}}return []}
function learn(dt){let s=lab.school,p=by(s.id);if(!p)return
let b=bodies.get(p.id),now=lab.elapsed,[l,t,r,h]=bounds(p.pts),nearby=groups().filter(a=>!a.includes(p)).map(a=>a[0]).sort((a,b)=>D(pos(a),pos(p))-D(pos(b),pos(p)))[0],goal=s.partner?nearby&&pos(nearby):s.target
if(!goal){s.label='等伙伴';speed(b,0);return}
let a=trial??={next:0,base:pos(p),stamp:now},land=support.has(p.id)&&abs(p.vy||0)<.3
if(!land&&abs(p.vy||0)<.4)for(let x of [0,l*.72,r*.72])world.rayCast(met([p.x+x,p.y+h-2]),met([p.x+x,p.y+h+4]),(f,q,n)=>{if(f.getBody()!==b&&n.y<-.55)land=true;return 1})
function settle(ok){let j=a.try;if(!j)return;let d=now-j.t,v=s.scores[j.key][j.i],reward=ok?1.4-.22*j.i-.15*d:-1.12;v[1]++;v[0]+=.68*(reward-v[0]);s.records.unshift({act:skills[j.i],key:j.key,ok});s.records.length=min(48,s.records.length);if(ok){s.passes++;a.good=now+.42;tone(523,800)}a.try=null;saveSchool()}
function retreat(){settle(false);a.retreat=now+.31;a.hold=p.x-62*(a.dir||1);s.label='换个办法';tone(370,230)}
if(a.wait>now){speed(b,0);return}
if(D(pos(p),goal)<(s.partner?radius(p)+radius(nearby)+22:max(44,r+12))){if(!a.arrived){settle(true);s.arrivals++;saveSchool();s.label='到啦！';sound('ok');a.wait=now+.56;a.arrived=true;speed(b,0);if(!s.partner){[s.home,s.target]=[s.target,s.home];s.back=!s.back;a.next=0}}return}
a.arrived=false
if(a.retreat){if(now<a.retreat||!land){speed(b,now<a.retreat?limit((a.hold-p.x)/max(.01,a.retreat-now)/50,4.2):0);return}a.retreat=0;a.next=0;a.stamp=now;a.base=pos(p)}
if(now>=a.next||land&&!a.land){s.route=routeFor(p,goal,s.partner?nearby:null);a.next=now+.115}a.land=land
let route=s.route;if(!route.length){s.label='路被封了';speed(b,0);a.stamp=now;return}
let dir=Math.sign(goal[0]-p.x)||1;a.dir=dir
if(D(a.base,pos(p))>=5){a.base=pos(p);a.stamp=now}else if(now-a.stamp>.45){retreat();return}
if(a.try){let j=a.try,d=now-j.t
if(d>.25&&(p.x-j.edge)*j.dir>0&&lengthOf(route)<j.cost-30){settle(true);speed(b,dir*5.35);return}
if(d>[.95,1.53,3.1][j.i]||d>.21&&land&&j.i!==2&&p.y+h>j.top+6){retreat();return}
s.label=skills[j.i]
if(j.i===2){let [x,y]=route[min(3,route.length-1)];speed(b,limit((x-p.x)*.135,4.8),limit((y-p.y)*.16,5.8)-lab.gravity*dt)}
else{let blocked=sides.get(p.id)===dir,close=(j.wall-p.x)*dir>0&&(j.wall-p.x)*dir<radius(p)+10&&p.y+h>j.top-3;speed(b,blocked||close?0:dir*5.35)}return}
let obstacles=lab.parts.filter(q=>q.fixed&&q.face===p.face).map(q=>bounds(worldPts(q))).filter(v=>(dir>0?v[0]-p.x:p.x-v[2])>=-6&&v[3]>=p.y+t&&v[1]<p.y+h-10).sort((u,v)=>dir*(u[0]-v[0])),wall=obstacles[0],gap=wall?(dir>0?wall[0]-p.x:p.x-wall[2]):1e5
let rise=p.y-min(...route.slice(0,23).map(v=>v[1])),reversal=!wall&&abs(goal[0]-p.x)>180&&route.slice(1,6).some(v=>(v[0]-p.x)*dir<-16)
if(land&&(gap<(wall&&p.y+h-wall[1]<105?93:115)||reversal||rise>25&&!wall&&abs(goal[0]-p.x)<130)){
let lift=wall?p.y+h-wall[1]:rise,key=[reversal?'折返':lift>213?'陡墙':lift>105?'高台':'矮坎',round(radius(p)/28),round(lab.gravity/5),dir*lab.wind,!!lab.water].join('/'),scores=s.scores[key]??=[[0,0],[0,0],[0,0]],vals=scores.map(([v,n],i)=>v+.44/sqrt(n+1)-i*.09),i=vals.indexOf(max(...vals))
a.try={i,key,t:now,dir,cost:lengthOf(route),wall:wall?(dir>0?wall[0]:wall[2]):goal[0],edge:(wall?(dir>0?wall[2]:wall[0]):goal[0])+dir*(radius(p)+7),top:wall?.[1]||goal[1]}
speed(b,dir*5.35,i===0?-7.1:i===1?-12.6:0);s.label=skills[i];tone(370,540+i*176);return}
s.label=a.good>now?'记住了':land?'快走':'滑翔';speed(b,sides.get(p.id)===dir?0:dir*5.35)}

