'use strict'
const isLab=()=>scene==='maker'||scene==='invent',inBook=()=>['story','rain','invent','maker','garden'].includes(scene)
let blurTurn=false,acc=0,held=false,prevTime=performance.now(),corner=null
function checkpoint(){if(isLab()||scene==='garden')storeLab();else if(scene==='story'||scene==='rain')put(mode,S)}
function pause(){if(!inBook()||turn)return;cancel();paused=!paused;if(paused)checkpoint()}
function retry(){paused=false;modal='';if(isLab())resetRun();else if(scene==='garden')resetFlower();else if(scene==='rain')startRain(false,true);else if(scene==='story')retryStory()}
function pauseMenu(){veil('课间暂停',345,110,590,502);buttons=[];[['continue','继续',pause],['retry','重试本页',retry],['restart','重新开始',()=>{if(scene==='story')newStory(mode==='main'?1:page,mode);else retry()}],['pages','选页挑战',()=>{checkpoint();nav('pages')}],['exit','回封面',home]].forEach(([id,t,f],i)=>button(id,t,640,218+i*78,290,55,f,[T,B,V,Y,R][i],22))}
function getPoint(e){let r=cv.getBoundingClientRect();return [round((e.clientX-r.left)*1280/r.width*100)/100,round((e.clientY-r.top)*720/r.height*100)/100]}
function startDrag(type,z,more={}){drag={type,p:[z],t:time,...more}}
function onDown(z){
if(scene==='cover'&&near(z,203,231,104))startDrag('rubTitle',z)
else if(scene==='garden'){let g=lab.garden;g.pets.forEach((p,i)=>{let [x,y]=platform(p,i);if(abs(x-z[0])<82&&abs(y+30-z[1])<58){startDrag('petal',z,{i,was:g.running,old:clone(p.platform)});g.running=false}})}
else if(isLab()&&z[1]>84&&z[1]<576){
if(lab.school&&!lab.school.partner&&near(z,...lab.school.target,45))startDrag('target',z)
else if(lab.phase==='running')startDrag('run',z,{part:pick(z)?.id})
else if(lab.phase==='edit')startDrag(paste?'paste':'edit',z)}
else if(scene==='story'||scene==='rain')storyDown(z)}
function sample(z,final=false){let d=drag;if(!d||d.type==='button')return
let p=d.p,a=last(p),v=D(a,z);d.raw=z
if(d.offset){let u=1-smooth((d.travel=(d.travel||0)+D(d.prev,z))/60);d.prev=z;z=[z[0]+d.offset[0]*u,z[1]+d.offset[1]*u];v=D(a,z)}
if(v<2&&(!final||v<.001))return
let n=Math.ceil(v/5);for(let i=1;i<=n;i++)if(p.length<(isLab()?560:1900))p.push(lerp(a,z,i/n))
if(d.type==='petal'){let g=lab.garden,q=g.pets[d.i];q.platform={d:cl(d.i?1125-z[0]:z[0]-155,170,397),h:cl(533-z[1],129,304)}}
if(scene==='story'||scene==='rain')storyMove(d,z)
if(['edit','line','sun','rain'].includes(d.type)&&time-penTime>.038){tone(cl(v*160,1300,4600),730,.084,true);penTime=time}}
function release(d,z){
if(d.type==='rubTitle'&&lengthOf(d.p)>48)startRain(true)
if(d.type==='petal'){resetFlower();lab.garden.running=d.was}
if(['edit','target','paste'].includes(d.type))editRelease(d,z)
if(d.type==='run'){let v=by(d.part)||pick(d.p[0]);if(lab.tool==='剪刀'){cutLab(d.p);buildWorld()}else if(v){v.on=!v.on;useMove(v,z[0]<v.x?-1:1)}else if(scene==='invent'&&cloudPick(z)>=0){lab.raining=2.6;lab.rainX=z[0];lab.water=463}else jumpHero()}
if(['story','rain'].includes(scene)&&!turn)storyUp(d,z)}
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||turn||drag)return;e.preventDefault();unlock();cv.setPointerCapture(e.pointerId);mouse=getPoint(e);let b=buttons.slice().reverse().find(v=>within(mouse,v))
if(b){active=b.id;startDrag('button',mouse,{id:b.id})}else if(!paused&&!modal)onDown(mouse)
if(drag)drag.touch=e.pointerType==='touch'})
cv.addEventListener('pointermove',e=>{if(!e.isPrimary||turn)return;mouse=getPoint(e);if(drag)sample(mouse)})
cv.addEventListener('pointerup',e=>{if(!e.isPrimary||!drag||turn)return;mouse=getPoint(e);sample(mouse,true);let d=drag;drag=null;active=''
if(d.type==='button'){let b=buttons.find(b=>b.id===d.id&&within(mouse,b));if(b){tone(526,703,.07);b.fn()}}else if(!paused)release(d,mouse);if(!turn)checkpoint();if(d.touch)mouse=[-90,-90]})
function cancel(){if(drag?.type==='sun')S.sun=drag.from;if(drag?.type==='petal')lab.garden.pets[drag.i].platform=drag.old;drag=null;held=false;active='';mouse=[-90,-90]}
cv.onpointercancel=cancel;cv.onpointerleave=()=>{if(!drag)mouse=[-90,-90]}
window.onblur=()=>{cancel();if(turn)blurTurn=true;if(!paused&&inBook()&&!turn)pause();else checkpoint()}
window.onpagehide=checkpoint
window.onkeydown=e=>{if(e.repeat||e.ctrlKey||e.metaKey||turn)return;unlock();let k=e.key.toLowerCase()
if(k==='m')mute();else if(k==='escape'){if(modal)modal='';else pause()}
else if(!paused&&!modal){if(k==='r'&&inBook())retry()
if(scene==='cover'&&k==='enter')pre?newStory(pre,'practice'):enterLab(false)
else if(isLab()){if(k==='enter')lab.phase==='running'?pause():runLab();if(k==='z')undoEdit();if(k==='b')rewind();if(k==='f')flipLab();if(k===' '&&draft)jumpHero()}
else if(['story','rain'].includes(scene))storyKey(k)}
else if(paused&&k==='enter')pause();if(!turn)checkpoint()}
window.onkeyup=e=>{if(e.key===' ')held=false}
function phase(){return paused?'paused':isLab()?lab.phase:scene==='garden'?lab.garden.running?'growing':'ready':['story','rain'].includes(scene)?S.phase:scene==='album'?'end':scene}
window.readGame=()=>clone({scene,mode,page,phase:phase(),turn:!!turn,buttons:buttons.map(({id,label,x,y,w,h})=>({id,label,x,y,w,h})),state:{...S,album,lab,storage:localOK,modal,hint:ttl>0?notice:S.hint||'',saves:Object.fromEntries(['main','practice','replay','free','work','margin'].map(k=>[k,!!read(k)])),...(scene==='story'?liveRead():{})}})
function render(){buttons=[];if(scene==='cover')cover();else if(scene==='pages')pages();else if(scene==='garden')gardenView();else if(isLab())labView();else storyView()
if(paused)pauseMenu()
if(!localOK)txt('仅本次保存',1198,700,14,R)
if(turn){let u=smooth(turn.t/turn.d);fold(turn.img,1280-2655*u,720-1650*u-174*sin(PI*u))}else if(!drag?.touch)cursor()}
function loop(now){let dt=cl((now-prevTime)/1000,0,.075);prevTime=now
if(turn){turn.t+=dt;if(turn.t>=turn.d){turn=null;if(blurTurn&&inBook())pause();blurTurn=false;checkpoint()}}
else if(!paused){time+=dt;ttl-=dt;if(!modal){acc+=dt;while(acc>=1/120){acc-=1/120;if(scene==='garden')gardenStep(1/120);else if(isLab())physics(1/120);else if(scene==='story'||scene==='rain')storyStep(1/120);if(turn)break}}}
render();if(!fatal)statusBar.textContent='';requestAnimationFrame(loop)}
requestAnimationFrame(loop)

// Story checkpoints store the paper at each pen lift.
const guards=[[[309,428],[946,410]],[[470,520],[1036,482]]],pins=[[265,474],[535,474]],nodes={thread:[[194,374],[461,216],[801,482],[1099,256]],sail:[[318,486],[515,330],[704,490]],dark:[[475,443],[638,281],[788,406],[968,248]],red:[[817,354],[615,224],[384,431]],yellow:[[894,354],[1053,206],[1128,468]]},monsters={sail:[[517,483]],dark:[[637,429],[804,243]],red:[[606,365]],yellow:[[1010,363]],gather:[[536,445],[1029,420]]},lights=[[295,270],[451,214],[618,298],[837,205]]
function phaseTo(n,budget=0,keep=false){S.phase=n;S.t=0;held=false;if(!keep){S.line=[];S.hits=[];S.budget=S.ink=budget;S.open=false;S.preview=null;S.candidate=''}ttl=0;checkpoint()}
function initPage(i,partners=[],branch='',gifts={}){page=i;scene='story';S={page,partners:clone(partners),entry:clone(partners),branch,gifts,clock:0,marks:[],history:[],shot:0}
let [p,b]=[null,['block',580],['string',580],['sailCut',622],['old',40],['choose',564],['string',719],['string',530],['string',950]][i]
if(i===4)S.old=true
if(i===5)S.branch=''
if(i===2&&gifts.back)Object.assign(S,clone(gifts.back),{page:2,gifts})
phaseTo(p,b)}
function newStory(i,m){flipTo(()=>{mode=m;initPage(i)})}
function resumeStory(m){flipTo(()=>{mode=m;S=read(m);page=S.page;scene=S.phase==='rain'?'rain':S.build?'invent':'story';if(S.build){workMain=true;draft=null;lab=S.build;undoList=[]}})}
function retryStory(){let a=S;flipTo(()=>{if(mode==='replay')beginTheater(a.branch);else initPage(page,a.entry,a.branch,a.gifts)})}
function goPage(i,gifts={}){flipTo(()=>initPage(i,S.partners,S.branch,gifts))}
function markPage(){if(!album.passed.includes(page))album.passed.push(page);put('album',album)}
function finishPage(mark){markPage();S.marks.push(mark);if(mode==='practice'){flipTo(()=>{put('practice',null);scene='result'});return}
if(page===2)startRain(false,true,true)
else if(page===3)enterInvent(true)
else if(page===5)flipTo(()=>beginTheater(S.branch))
else goPage(page+1)}
function beginTheater(branch){scene='story';page=6;S={page,partners:['船',...(branch==='star'?['星星']:['豆豆','米粒'])],entry:[],branch,clock:0,marks:[],theater:true,lit:0,doors:[0,0],ropes:[],stuck:0};phaseTo('sail',784)}
function startRain(rub=false,reset=false,main=false){let m=main||reset&&mode==='main'?'main':'margin';flipTo(()=>{mode=m;scene='rain';page=2;S=!rub&&!reset&&read('margin')||{page:2,phase:'rain',clock:0,t:0,ink:0,line:[],hits:[],partners:[],marks:[],x:113,on:rub,small:false,broken:0,wall:true,rain:true,water:496,back:false,roofs:[0,0,0],undo:[],slow:0};checkpoint()})}
function rainTest(){if(S.wall)return '墨墙还在，试着擦掉「别」。';if(S.on)return '从空格起笔，补上「别」让橡皮停下。';let a=470;for(let i=0;i<S.broken;i++){let b=S.roofs[i];if(!b)return '前面有空洞，翻面画楼顶。';if(S.rain&&b>493)return '楼顶淹在水下，擦掉「雨」试试。';if(abs(b-a)>91)return '两级落差太大，把楼画近一点。';a=b}if(abs(a-470)>91)return '最后一级落差太大。';return ''}
function rainUp(d,z){if(S.done||S.walk)return;let p=d.p,[x,y]=p[0],dx=max(...p.map(a=>a[0]))-min(...p.map(a=>a[0]))
if(near([x,y],176,89,58)&&dx>=27){S.on=!S.on;sound('peel')}
else if(near([x,y],769,90,59)&&dx>=24){S.rain=!S.rain;sound('peel')}
else if(S.back){let a=clone(S.roofs);for(let [x,y] of p)for(let i=0;i<3;i++)if(abs(x-(732-146*i))<=46)S.roofs[i]=cl(y,335,550);if(a.join()!=S.roofs.join())S.undo.push(a)}
else if(near([x,y],1096,344,84)&&near(z,246,402,126)){S.trick=true;S.walk=.001}
else if(!S.on&&near([x,y],S.x,310,68)&&lengthOf(p)>37)S.small=!S.small}
function rainStep(dt){if(S.done)return;S.water+=limit((S.rain?496:574)-S.water,78*dt/.68)
if(S.walk){S.walk+=dt;if(S.walk>(S.trick?.65:2.65)){S.done=true;S.marks=[S.trick?'偷盖满分章':S.broken?'楼顶小路':'原桥过河'];seal(S.marks[0]);sound('ok');checkpoint()}return}
if(S.on&&!S.back){S.x=min(1100,S.x+(S.small?99:176)*dt*(S.slow>0?.22:1));S.slow-=dt;if(S.x>=407&&S.wall){S.wall=false;S.slow=1.24;sound('hit')}S.broken=cl(Math.floor((S.x-497)/146)+1,0,3);if(S.x>=1100)S.on=false}}
function track(){return S.phase==='protect'?[[259,225],[777,421]]:S.phase==='again'?[[1115,253],[411,395]]:S.phase==='string'?[[334,306],[334,525]]:[[201,395],[842,395]]}
function deadline(){return ({protect:6.4,again:5.4,string:6.6,block:6.7})[S.phase]}
function centers(){return page===6?[[199,435],[493,435]]:pins}
function mid(){return lerp(...centers(),.5)}
function gift(k){return S.gifts?.[k]}
function aim(z){let m=mid(),x=cl(m[0]-z[0],-34,158),y=cl(z[1]-m[1],0,148),pt=[m[0]+5.6*x+.85*y,m[1]-1.64*y],target=page===4?[1075,244]:page===6?[989,248]:page===7?[941,294]:page===8?S.shot?[1094,272]:[934,273]:[1003,271],plane=page===2&&gift('plane')&&near(pt,748,312,58)
return {x,y,pt,target,plane,valid:plane||D(pt,target)<(gift('ring')?96:66),from:[m[0]-x,m[1]+y]}}
function five(p){let hits5=guards.map(g=>{let v=hits(p,...g);return v&&v[0]>=495&&v[0]<=925?v:null}),count=hits5.filter(Boolean).length,block=p[0]?.[1]>335||!!count,missing=hits5[0]?1:0,dir=missing?'下':'上',a=guards[missing],idx=p.length&&distSeg(p[0],...a)<distSeg(last(p),...a)?0:p.length-1,x=cl(p[idx]?.[0]||676,524,892),ring=lerp(...a,(x-a[0][0])/(a[1][0]-a[0][0]))
return {hits:hits5,count,block,missing,dir,idx,ring}}
function snap(p){if(!S.open||!S.line.length)return null;let q=S.line,a=S.phase==='choose'&&five(q),i=[0,q.length-1].sort((i,j)=>D(q[i],p)-D(q[j],p)).find(i=>D(p,q[i])<=(a?.count===1&&i===a.idx?48:30));return i===undefined?null:{i,hot:a?.count===1&&i===a.idx,pt:q[i]}}
function badJoin(d){return !!(d?.joining&&knot(d.p))}
function liveRead(){let d=drag?.type==='line'?drag:null,p=d?d.p:S.line,q=S.phase==='choose'?five(badJoin(d)?S.line:p):null
return {ink:d?round(S.budget-lengthOf(p)):S.ink,line:p,hits:q?q.hits.filter(Boolean):S.hits,preview:S.preview,aim:drag?.type==='pull'?aim(mouse):S.phase==='flight'?S.aim:null,snap:!paused&&!turn?snap(mouse):null,knot:badJoin(d),hint:ttl>0?notice:storyHint()}}
function resetLine(){S.line=[];S.hits=[];S.ink=S.budget;S.open=false;S.candidate='';S.preview=null;S.printed=false;S.hit=null;ttl=0}
function nearTip(z){return S.line?.length&&[S.line[0],last(S.line)].some(a=>D(a,z)<=37)}
function storyDown(z){let n=S.phase,[x,y]=z
if(scene==='rain')return startDrag('rain',z)
if(n==='sun'){if(near(z,487,244,119))startDrag('sun',z,{from:S.sun});return}
if(n==='back'){if(near(z,943,214,59))startDrag('moon',z);else if(near(z,1122,500,61))startDrag('fold',z);else if(near(z,...S.road[32],60))startDrag('road',z);return}
if(n==='old'){if(near(z,181,356,38)){S.old=false;phaseTo('string',480)}else say('点左边的蓝线头收墨。');return}
if(n==='pull'){if(D(z,mid())<53)startDrag('pull',z);else if(page===2&&near(z,1139,289,60))startDrag('wing',z);return}
if(n==='again'&&S.print&&near(z,738,192,56))return startDrag('print',z)
if(n==='string'&&page===2&&gift('moon')&&near(z,176,229,61))return startDrag('moonString',z)
if(n==='craft'){startDrag(x>700?'wingFold':'wheel',z);return}
if(n==='ride'){if(S.cool>0)return;let rx=301+570+720*S.obstacle-S.distance-130;if(!S.air&&!S.moving&&near(z,rx,536,50))startDrag('ramp',z);else{startDrag('ride',z);ridePress()}return}
if(n==='light'){if(near(z,...(S.lightPos||lights[S.lit]),65))startDrag('light',z);return}
if(n==='curtain'){if(S.stuck<stickers().length&&near(z,...stickers()[S.stuck][1],74))startDrag('sticker',z);return}
if(n==='peel'){if(x>1060&&y>493)startDrag('peel',z);return}
if(n==='table'){if(near(z,...(S.taped||[139,111]),62))startDrag('tape',z);else if(abs(x-(S.bridge?640:606))<290&&abs(y-(S.bridge?400:136))<50)startDrag('ruler',z);return}
if(!['string','again','block','protect','sailCut','collect','ship','choose','pair','recycle','gate','thread','sail','dark','red','yellow','gather','shared'].includes(n))return
if(S.hit)return
if(S.half&&nodes[n]&&D(z,nodes[n][0])<=48){S.half=false;resetLine();return}
if(nearTip(z)&&!S.open&&!S.half){if(n==='collect')phaseTo('ship',622);else if(n==='recycle')phaseTo('gate',719);else resetLine();sound('peel');return}
if(['collect','recycle'].includes(n)||S.candidate)return
if(nodes[n]&&S.half&&D(z,nodes[n][1])<55){startDrag('line',z);drag.p=clone(S.line);return}
let a=snap(z);startDrag('line',z)
if(a){drag.p=clone(S.line);if(!a.i)drag.p.reverse();drag.original=drag.p.length;drag.joining=n==='choose'&&five(S.line).count===1;drag.offset=[a.pt[0]-x,a.pt[1]-y];drag.prev=z}}
function storyMove(d,z){if(d.type==='sun')S.sun=max(S.sun,cl((549-z[0])/124))
if(d.type==='pull'&&time-penTime>.07){tone(260,370+D(z,mid())*3,.12);penTime=time}
if(d.type==='light'){S.lightPos=z;while(S.lit<3&&d.p.some(v=>D(v,lights[S.lit+1])<=54)){S.lit++;sound('ok');if(S.lit===3)S.flash=.001}}
if(d.type==='ramp')S.ramp=cl(536-z[1],0,90)}
function printPath(z){return S.print.map(([x,y])=>[cl(z[0]-x,100,1230),cl(z[1]+y,104,612)])}
function storyUp(d,z){let a=d.p[0],n=S.phase,p=d.p
switch(d.type){
case 'rain':return rainUp(d,z)
case 'sun':S.lastSun=d.from;break
case 'road':case 'fold':if(d.type==='fold'&&abs(z[0]-490)>90)return say('对准左边的黄色记号。');changeRoad(z[1],d.type==='fold');break
case 'moon':if(D(a,z)<14||z[1]>375){S.moon=!S.moon;sound('peel')}break
case 'print':{let q=printPath(z);if(!hits(q,...track()))return say('没有压住灰痕，再试一次。','fail');S.printed=true;submit(q);break}
case 'moonString':if(abs(z[0]-334)<=65&&z[1]>=291&&z[1]<=552){S.moonUsed=true;submit(pins)}else say('把月片放到竖直灰痕上。');break
case 'pull':{let q=aim(z);if(q.y<22)return say('再往下拉一点。');S.aim=q;phaseTo('flight',0,true);sound('fly');break}
case 'wing':if(z[1]<250&&z[0]<a[0]-18){S.aim={...aim([313,596]),bug:true,valid:true};phaseTo('flight',0,true)}break
case 'line':if(d.original&&(d.travel||0)<3)return
if(badJoin(d))return say('原线还在！从红点往'+five(S.line).dir+'接，别让线打结。','fail')
submit(p);break
case 'wheel':{let j=a[0]<364?0:1,v=[269+j*196,443];if(p.length>=6&&D(a,z)<=36&&lengthOf(p)>=125&&inside(p,v)&&p.every(q=>D(q,v)>=16&&D(q,v)<=84)){S.wheels[j]=p.map(q=>[q[0]-v[0],q[1]-v[1]]);sound('ok')}else say('绕红轴画一圈，记得收口。','fail');break}
case 'wingFold':{let i=a[1]<370?0:1;if(near(a,1073,i?514:237,70)&&near(z,909,370,54)){S.wings[i]=z;sound('ok')}else say('把红角折到蓝圈里。');break}
case 'ride':held=false;break
case 'sticker':if(near(z,...stickers()[S.stuck][2],72)){S.stuck++;sound('peel');if(S.stuck===stickers().length)S.spread=.001}else say('对准左边的浅影。');break
case 'peel':if(z[0]<938&&z[1]<508){flipTo(()=>{if(mode==='main')phaseTo('table');else finishPracticePeel()},.88)}else corner={pt:z,t:0};break
case 'ruler':S.bridge=abs(z[0]-640)<=287&&abs(z[1]-400)<=109;if(!S.bridge)S.taped=null;break
case 'tape':S.taped=S.bridge&&near(z,356,400,104)?[356,400]:S.bridge&&near(z,924,400,104)?[924,400]:null;sound('peel');break}}
function acceptLine(p){S.line=clone(p);S.ink=round(S.budget-lengthOf(p));S.open=false;ttl=0}
function reject(t,reset=true){if(reset)resetLine();say(t,'fail')}
function mini(){let n=S.phase;return n==='choose'?[1050+23*sin(S.clock*2),209+47*cos(S.clock*2)]:n==='gate'?[806,249+47*sin(S.clock*2)]:[757+23*sin(S.clock*2),235+47*cos(S.clock*2)]}
function submit(p){let n=S.phase,closed=D(p[0],last(p))<=10,len=lengthOf(p),a=p[0],z=last(p)
if(len>S.budget+.01)return reject('墨不够，试试短一点。',!S.half)
if(knot(p,closed))return reject('打结啦，换条路试试。',!S.half)
if(nodes[n])return submitPath(p)
if(['block','again','protect'].includes(n)){let q=hits(p,...track());if(!q||D(track()[0],q)<progressAttack()*D(...track()))return reject('让蓝线穿过前方的灰痕。');acceptLine(p);S.hits=[q];return}
if(n==='string'){let [u,v]=centers();if(D(a,v)<33)p=p.slice().reverse();if(D(p[0],u)>33||D(last(p),v)>33)return reject('从一颗钉连到另一颗钉。')
if(page===7&&!p.some(v=>near(v,388,340,29)))return reject('先穿过上方的纸角环。');p[0]=u;p[p.length-1]=v;acceptLine(p);if(page===2)S.hits=[hits(p,...track())].filter(Boolean);else phaseTo('pull',0,true);return}
if(n==='choose'){let q=five(p)
if(q.block){if(q.count===2){acceptLine(p);S.hits=q.hits;return candidate('bugs')}
if(q.count===1&&!closed&&S.budget-len>=15){acceptLine(p);S.hits=q.hits.filter(Boolean);S.open=true;sound('half');return}
return reject('从上往下，一笔穿过两道灰痕。')}}
if(['choose','sailCut','gate'].includes(n)){let [x,y]=mini();if(p.some(v=>abs(v[0]-x)<58&&abs(v[1]-y)<28)||closed&&inside(p,[x,y]))return reject('小心！绕开小橡皮。')}
if(!closed){acceptLine(p);S.open=true;return}
let targets={choose:[[868,214,53]],sailCut:[[576,235,50]],ship:[[828,425,66]],pair:[[990,410,37],[1080,482,37]],shared:[[934,273,35],[1094,272,35]],gate:[[989,248,62]],gather:[[695,458,50],[852,455,42]]}[n]
if(!targets)return
if(!targets.every(v=>covers(p,...v))){if(n==='shared'){S.shot=1;S.line=centers();phaseTo('pull',0,true);return say('漏了一只，从第二跳再来。')}return reject('圈大一点，把伙伴完整留在里面。')}
if(n==='gather'&&monsters.gather.some(a=>inside(p,a)||p.some(q=>D(q,a)<56)))return reject('绕开墨怪。')
acceptLine(p);if(n==='choose')return candidate('star')
S.cut=n;phaseTo('sticking',0,true);sound('peel')}
function candidate(k){S.candidate=k;S.preview={type:k,t:0,lit:0,left:0,right:0};sound('ok')}
function confirmChoice(){S.branch=S.candidate;S.preview=null;S.candidate='';if(S.branch==='bugs'){S.collisions=S.hits.map((h,i)=>2.05*D(h,guards[i][0])/D(...guards[i]));phaseTo('double',0,true)}else{S.cut='star';phaseTo('sticking',0,true)}sound('peel')}
function submitPath(p){let n=S.phase,v=nodes[n],tol=n==='thread'?32:42,i=0
if(D(p[0],v[0])>55)return reject('从 1 号扣落笔。',!S.half)
for(let z of p){if(n==='thread'?[[592,461],[772,214]].some(([x,y])=>abs(z[0]-x)<93&&abs(z[1]-y)<47):monsters[n].some(a=>D(z,a)<56))return reject('碰到禁区了，绕开它。',!S.half)
if(i<v.length&&D(z,v[i])<=tol)i++}
if(['red','yellow'].includes(n)&&i===2&&D(last(p),v[1])<=42&&S.budget-lengthOf(p)>D(v[1],v[2])-42){acceptLine(p);S.half=true;sound('half');return}
if(i<v.length||D(last(p),last(v))>tol)return reject('按顺序穿过每个纸扣，停在最后一个。',!S.half)
S.half=false;acceptLine(p);S.travel=n;phaseTo('travel',0,true);sound('ok')}
function roadStart(){let a=S.original,p=a[0],z=last(a),k=D(p,z)||1
S.road=Array.from({length:65},(_,i)=>{let q=at(a,i/64);return [193+i*14,cl(478+2.65*cross(p,z,q)/k,168,552)]});S.base=clone(S.road);S.history=[];S.moon=false;phaseTo('back')}
function changeRoad(y,fold){S.history.push([S.road,S.foldMark]);S.road=S.base.map(([x,h],i)=>[x,mix(h,cl(y,fold?245:180,fold?498:544),smooth((25-abs(i-32))/18))]);S.foldMark=fold?cl(y,245,498):null;sound('flip')}
function roadUndo(){if(S.history.length)[S.road,S.foldMark]=S.history.pop()}
function roadWay(){if(S.complete&&S.moon&&abs(S.foldMark-385)<40)return 'magic';let p=S.road.slice(26,39);return p.every(v=>v[1]<330)?'high':p.every(v=>v[1]>466)?'low':'stuck'}
function walkRoad(){S.way=roadWay();phaseTo('walk')}
function backToRoad(){let a=gift('back');flipTo(()=>{page=1;S={...clone(a),page:1,gifts:{}};phaseTo('back')})}
function reachPage2(){let a=S.way;markPage();goPage(2,{back:clone(S),ring:a!=='high',plane:a!=='low'||S.traced,moon:S.moon})}
function flightPoint(){let q=S.aim,u=cl(S.t/1.34),a=q.from,b=q.valid?q.target:[704,564]
if(q.plane)return u<.55?arcPt(a,[748,312],u/.55,129):arcPt([748,312],b,(u-.55)/.45,91)
if(!q.valid&&S.t>1.34)return arcPt(b,mid(),cl((S.t-1.34)/.82),141)
return arcPt(a,b,u,236)}
function startRide(){let car=S.wheels.every(Boolean),r=car?S.wheels.map(p=>p.reduce((s,q)=>s+hypot(...q),0)/p.length):[47,47],k=car?0:(S.wings[0][0]-S.wings[1][0])/108
Object.assign(S,{air:!car,r,b:(r[0]-r[1])/55,k,distance:0,moving:false,obstacle:0,ramp:0,vy:0,y:car?510:390,cool:0,stars:[]});phaseTo('ride')}
function ridePress(){if(S.cool>0)return;held=true;if(!S.air&&S.y>=509&&!S.ramp){S.vy=-725-50*S.b;sound('fly')}S.moving=true}
function rideStep(dt){S.cool-=dt;if(!S.moving)return
let a=S.air,i=S.obstacle,dist=570+i*720,old=S.distance,v=a||S.ramp?242:cl(242+((S.r[0]+S.r[1])/2-47)*1.2,218,269)
S.distance+=dt*v;let gap=dist-S.distance
if(a){S.vy=(held?-265:202)+42*S.k;S.y=cl(S.y+dt*S.vy,214,500)}
else{if(S.ramp&&gap<=240&&gap>=130){S.y=510-S.ramp*(240-gap)/110;S.vy=0}
else{if(S.ramp&&dist-old>=130&&gap<130)S.vy=-440-4.4*S.ramp-58*S.b;S.vy+=1550*dt;S.y=min(510,S.y+dt*S.vy)}}
if(i<3&&abs(gap)<43){let bad=a?i===1?S.y<390:S.y>309:S.y>441
if(bad){S.distance=dist-377;S.moving=false;S.ramp=0;S.y=a?356:510;S.vy=0;S.cool=.45;held=false;say('碰到了，准备好再出发。','hit');return}
if(abs(gap)<32&&abs(S.y-(a?[225,450,225][i]:345))<66&&!S.stars.includes(i)){S.stars.push(i);tone(592,1280)}}
if(gap< -50){S.obstacle++;S.ramp=0}
if(S.distance>=2390){let t=a?'纸飞机票':'小车票';if(!album.tickets.includes(t))album.tickets.push(t);if(S.stars.length===3)seal(t+'三星');finishPage(t)}}
function stickers(){return S.branch==='star'?[['船',[810,398],[174,329]],['星',[934,235],[548,205]]]:[['船',[810,398],[174,329]],['红',[747,234],[527,186]],['黄',[983,246],[356,203]]]}
function finishPracticePeel(){markPage();put('practice',null);S.marks=['揭开下一页'];scene='album'}
function finalAlbum(){if(mode==='main'){album.won=true;markPage();seal(S.taped?'牢牢贴住':'尺子弹射');put('main',null)}else{seal('重演'+S.branch);put('replay',null)}nav('album')}
function storyKey(k){if(k==='z'){if(scene==='rain'&&S.undo.length)S.roofs=S.undo.pop();if(S.phase==='back')roadUndo()}
if(k===' '&&S.phase==='ride')ridePress()
if(k==='enter'&&S.phase==='back')walkRoad()}
function progressAttack(){let d=deadline(),u=cl(1-(d-S.t)/2.05);return u}
function storyStep(dt){S.clock+=dt;S.t+=dt;let n=S.phase,t=S.t
if(scene==='rain')return rainStep(dt)
if(corner){corner.t+=dt;if(corner.t>.28)corner=null}
if(S.preview){let q=S.preview,u=q.t=(q.t+dt)%3.6;q.lit=q.type==='star'?cl(Math.floor((u-.47)/.58)+1,0,3):0;q.left=smooth((u-.12)/.92);q.right=smooth((u-1.07)/.92)}
if(n==='ride')return rideStep(dt)
if(n==='jump'&&t>=1.32){phaseTo('again',580);return}
if(n==='string'&&page===2&&gift('moon')&&!S.line.length)S.t=0
if(['block','again','protect'].includes(n)||n==='string'&&page===2){
let q=S.hits[0],a=track(),u=progressAttack()
if(!S.hit&&q&&u>=D(a[0],q)/D(...a)){S.hit=t;sound('hit')
if(n==='block'){S.original=clone(S.line);if(S.line.some(v=>near(v,738,192,43)))S.print=S.line.map(([x,y])=>[(x-q[0])*.66,(y-q[1])*.66])}}
if(S.hit&&t-S.hit>.92){S.hit=0
if(n==='block'){S.sun=.27;phaseTo('sun')}
else if(n==='again'){S.traced=S.printed;if(mode==='practice')finishPage('守住两道擦痕');else flipTo(roadStart)}
else if(n==='protect')phaseTo('collect',0,true)
else phaseTo('pull',0,true)}
else if(!S.hit&&t>=deadline()){cancel();S.t=0;reject('擦过去了！再挡一次。')}}
if(n==='walk'){if(S.way==='stuck'&&t>.93){phaseTo('back');say('被夹住了！拖中间红点，或把黄角折到对位线上。','fail')}else if(t>2.48)reachPage2()}
if(page===4&&['old','string','pull'].includes(n)){S.machine=(S.machine||85)+36*dt;if(S.machine>(S.old?316:400)){S.machine=85;S.old=true;cancel();phaseTo('old',40);say('白带追上来啦，先回收旧线。','fail')}}
if(n==='flight'&&t>=1.34){
if(!S.aim.valid){if(t>=2.16){phaseTo('pull',0,true);say('偏了，认准蓝色落点再松手。','fail')}}
else if(page===2)finishPage(S.aim.plane?'搭纸飞机':S.aim.bug?'虫背飞行':gift('ring')?'大瞄准环':'飞越纸缝')
else if(page===4)flipTo(()=>phaseTo('thread',1690))
else if(page===6)phaseTo('recycle',0,true)
else if(page===7)finishPage('纸角穿环')
else if(!S.shot){S.shot++;phaseTo('pull',0,true)}else phaseTo('shared',950)}
if(n==='double'){for(let x of S.collisions)if(t>=x&&t-dt<x)sound('hit');if(t>max(...S.collisions)+.94)phaseTo('pair',814)}
if(n==='sticking'&&t>=1.11){switch(S.cut){
case 'sailCut':phaseTo('protect',622);break
case 'ship':S.partners.push('船');S.wheels=[null,null];S.wings=[null,null];flipTo(()=>phaseTo('craft'));break
case 'pair':S.partners.push('豆豆','米粒');finishPage('双虫同心');break
case 'star':S.partners.push('星星');finishPage('引路星');break
case 'gate':phaseTo('peel');break
case 'shared':finishPage('双金边');break
case 'gather':phaseTo('curtain');break}}
if(n==='travel'){let a=S.travel,d=a==='sail'?2.06:a==='thread'?2.45:1.48
if(['dark','red','yellow'].includes(a)){if(a!=='yellow')S.doors[0]=cl(t/d);if(a!=='red')S.doors[1]=cl(t/d)}
if(t>=d){if(a==='thread')finishPage('穿过改错带');else if(a==='sail')phaseTo(S.branch==='star'?'light':'red',S.branch==='star'?0:796);else if(a==='red'){S.ropes.push(S.line);phaseTo('yellow',796)}else phaseTo('gather',1010)}}
if(n==='light'&&S.flash){S.flash+=dt;if(S.flash>.65){cancel();phaseTo('dark',965)}}
if(n==='curtain'&&S.spread){S.spread+=dt;if(S.spread>1.18){if(mode==='replay')finalAlbum();else goPage(6)}}
if(n==='chase'&&t>=3.65)finalAlbum()}
function storyHint(){let d=drag,n=S.phase
if(n==='choose'){if(S.candidate)return '看看左边的小剧场。点蓝头收回，或按红签确认。'
if(badJoin(d))return '续线打结了，松手只擦掉红色这段。'
let q=five(d?.type==='line'?d.p:S.line),k=q.dir
if(q.count===2)return '两道都挡住了，松手看看。'
if(q.count===1)return d?.type==='line'?'继续画过'+k+'面的灰痕。':!paused&&!turn&&snap(mouse)?.hot?'红点亮了，按住从这里画过'+k+'面的灰痕。':'挡住一道了，从红点续画，穿过'+k+'面的灰痕。'
if(S.open&&!q.block)return '星星的圈还没闭合，接上两个红点。'
return '圈住星星，或者一笔穿过两道灰痕，护住小虫。'}
if(S.half)return '已扣住滑轮！从 2 号扣拉到 3，点原把手收回。'
if(S.open)return '圈还没有合上，从任意红点接着画。'
if(n==='rain')return S.done?'过河了！':S.back?'横着画楼顶，翻回正面填补破桥。':S.wall?'横擦「别」，让橡皮动起来。':S.on?'在空格里补一笔，快让橡皮停下！':S.broken?'翻面画楼，或试试动一动右岸的旗子。':'墨墙消失了，点过河。'
return ({block:'画一条线，穿过灰痕，替逗号挡住橡皮。',again:S.print?'拖动星星拓印第一笔，或者再画一条线。':'再画一道，挡住右上方的橡皮。',sun:'按住太阳向左擦，看看纸后藏了什么。',jump:'跑呀，逗号！',back:'拖红点改路，点月亮剪下，或把右下黄角折向左边。',walk:'这一条路，是你刚刚画的。',string:page===7?'一笔连接两钉，别忘了穿过上方纸环。':gift('moon')?'拖月亮撑住灰痕，也能画线连接两钉。':'一笔连起两颗红钉。',pull:page===2?'按住弦心往左下拉，瞄准落点。也可以给红虫画翅膀。':'往左下方拉开弦，瞄准蓝色落点。',flight:'飞起来啦！',sailCut:'画一个闭合的圈，剪下黄帆。',protect:'画线拦住灰痕，保护小船。',collect:'点蓝线头，把墨收回来。',ship:'绕着小船画一圈，带它走。',craft:'在左边画两个车轮，或把右边两个红角折向蓝圈。',ride:S.air?'按住上升，松手下降。避开三道订书钉。':S.moving?'点纸面或按空格跳，别撞上橡皮。':'向上揉红点做坡，或点纸面起跳。',old:'点左边旧线的蓝头，收回墨水。',thread:'一笔顺序连起四个点，避开红框。',pair:'用一个大圈同时救出豆豆和米粒。',sail:'从小船出发，经 2 到 3，一笔绕过墨怪。',light:'拖动星星，依次点亮三个暗扣。',dark:'一笔串起暗扣，避开两团墨怪。',red:'从左把手开始，经滑轮拉到 3。',yellow:'从右把手开始，拉开另一扇门。',gather:'把小船和逗号圈在一起，别碰墨怪。',curtain:'把发亮的贴纸拖回左页的浅影。',recycle:'点蓝线头退墨，再圈住拱门。',gate:'圈住拱门，别碰小橡皮。',peel:'捏住右下纸角，向左上方揭开。',table:'用木尺搭桥。要不要贴上胶带？',shared:'画一个大圈，同时带走两只小虫。',chase:'最后一段路！'})[n]||'看，纸动起来了。'}
function header(title=titles[page]){let {ink}=liveRead();txt('第 '+page+' 页  /  '+title,269,44,29,B,'pen');box(544,28,220,27,W,N,2,11);box(547,31,214*cl(ink/(S.budget||1)),21,ink<60?R:L,null,0,9);for(let i=1;i<12;i++)line([[547+i*17.8,31],[547+i*17.8,50]],W,1);txt(S.budget?'墨 '+ink:'不费墨',654,41,16)
S.partners.forEach((v,i)=>badge(v,802+i*53,44,.41));soundBtn(1010,43);button('retry','重试',1107,43,89,40,retry);button('pause','暂停',1207,43,86,40,pause,B)}
function badge(n,x,y,s){if(n==='船')boat(x,y+16*s,s*.75);else if(n==='星'||n==='星星')star(x,y,s);else bug(x,y,n==='黄'||n==='米粒',s)}
function bubble(t,x,y){let w=t.length*21+32;save(x,y);box(-w/2,-23,w,46,W,N,2.4,15);poly([[-12,22],[5,37],[9,22]],W,N,2);txt(t,0,0,21,N,'pen');end()}
function target(x,y,r=38,col=R){dot(x,y,r,'#fff9e84d',col,3);dot(x,y,r*.66,null,col,2);dot(x,y,r*.32,col,W,2)}
function crumbs(x,y,t,col=R,dir=1){if(t<0||t>1.2)return;alpha(cl((1.2-t)*2),()=>{for(let i=0;i<25;i++){let a=i*21.9,v=t*(75+i*9);save(x+v*(cos(a)-dir*.35),y+v*sin(a)-t*132+265*t*t,t*i);box(-5,-3,8+i%6,6,i%3?col:W);end()}})}
function gray(a,b,u=0){line([a,b],'#fff8e8dd',33);line([a,b],'#79799488',21);line([a,b],W,2.7,[11,14],-time*42);let z=lerp(a,b,.78);save(...z,atan2(b[1]-a[1],b[0]-a[0]));line([[-9,-9],[2,0],[-9,9]],N,3);end()}
function drawAttack(){let [a,b]=track(),u=progressAttack(),v=lerp(a,b,u),t=S.t-S.hit;gray(a,b)
box(437,75,421,11,'#d2c7ac',N,1,4);box(437,75,421*cl(1-S.t/deadline()),11,u>0?R:T,null,0,4)
if(S.hit){let q=S.hits[0];crumbs(...q,t,R,Math.sign(b[0]-a[0]));if(S.phase==='block'&&t>.23){let u=cl((t-.23)/.69);eraser(...arcPt(q,[523,224],u,83),1-u*.58,u*3.32)}else eraser(...arcPt(q,[a[0],-50],cl((t-.28)/.62),99),1,t*t*5,.32*cl(1-t/.28))}
else eraser(...v,.91,atan2(b[1]-a[1],b[0]-a[0])*.17)}
function sceneCity(night=false,pink=false){let r=seed(114);box(0,90,1280,567,grad(0,100,0,587,...(night?['#27396d','#805c9d','#f9b998']:pink?['#ffcec1','#bce3f4','#fff3c6']:['#68cdd3','#bcf0df','#fff2bc'])))
if(night)for(let i=0;i<150;i++)dot(1280*r(),116+326*r(),1.8*r(),W)
cloud(228,200,.73);cloud(837,258,.59);cloud(1190,177,.51)
for(let i=0;i<3;i++)mountains(380+i*58,night?['#8d7db3','#726394','#514878'][i]:['#b0dacc','#89c2b4','#729eab'][i],142-i*23,r)
city(111,482,20,60,night,.7);city(80,585,17,78,night,.83);grain(66000,6006,true)}
function drawSun(u){let x=549-124*u;clip(box(399,141,max(0,x-399),190,null),()=>sun(487,244,55));if(u){let g=c.createRadialGradient(552,239,0,552,239,135+500*u);g.addColorStop(0,'#142b69eb');g.addColorStop(1,'#23236600');box(81,116,1171,366,g)
let p=[];for(let i=0;i<=100;i++){let t=i/100,h=888-523*t;if(abs(h-535)<30+340*u)p.push([h,440-540*t*(1-t)-74*sin(PI*t)])}line(p,'#4de9e375',17);line(p,'#92ffd2',6);line(p,W,2,[5,8],time*22)
if(u>.98)star(943,214,.62);if(S.phase==='sun'){eraser(x+12,222,.42,3.32);for(let j=0;j<11;j++)dot(x+j%4*5,203+j*8,2,Y)}}}
function firstView(){let n=S.phase,night=n==='again'
stage('first'+night,()=>{sceneCity(night);bank(65,482,1219);box(67,530,1205,121,W);txt('造句',176,578,27,R,'pen');txt('今天，我差一点就被 ______ 了。',529,578,26,B,'pen')
for(let i=0;i<16;i++){let x=80+80*i,y=112+47*sin(i/15*PI);poly([[x,y],[x+51,y+7],[x+21,y+37]],colors[i%3])}
plane(330,286,.82,-.18)})
if(night)sun(487,244,45,true);else drawSun(n==='block'?0:S.sun*(n==='jump'?cl((1.32-S.t)/.42):1))
if(n==='block'||n==='again')drawAttack()
if(n==='block'||S.print&&n==='again')star(738,192,.72)
let u=n==='jump'?cl(S.t/1.32):night?1:0
comma(888-523*u,395-540*u*(1-u)-(S.complete?74*sin(PI*u):0),.99,night?1:-1,n==='jump'?'fly':'',n==='sun'?-.24:0)
if(n==='block')bubble(S.t<1.8?'喂！我还没写完呢！':'画一线，挡一下！',924,285)
boat(1090,449,.79);bug(1193,452,0,.68);bug(987,453,1,.66)
if(n==='sun'){button('restore','补太阳',257,552,142,44,()=>{S.lastSun=S.sun;S.sun=0},Y);button('undo','撤销',442,552,113,44,()=>[S.lastSun,S.sun]=[S.sun,S.lastSun??.27]);button('next','继续跑',940,551,178,52,()=>{S.complete=S.sun>.98;phaseTo('jump')},T)}
if(drag?.type==='print'){let q=printPath(mouse),h=hits(q,...track());stroke(q,h?T:V);if(h)dot(...h,11,T,W,3)}}
function roadView(){let walking=S.phase==='walk',u=cl(S.t/2.48),way=roadWay()
stage('road',()=>sceneCity(true));if(!S.moon)sun(943,214,43,true);else{dot(943,214,49,N,W,5);poly([[914,207],[970,222],[740,548],[407,487]],'#fff5a257',null)}
if(drag?.type==='moon')sun(...mouse,41,true)
box(127,149,210,137,W,N,2,8);txt('正面的第一笔',231,167,16,B);let [x,y,r,b]=bounds(S.original),k=min(153/(r-x||1),80/(b-y||1));stroke(S.original.map(([u,v])=>[229+(u-(x+r)/2)*k,232+(v-(y+b)/2)*k]),B,false)
let f=drag?.type==='fold'?mouse[1]:S.foldMark;if(f){poly([[490,f],[698,f],[1114,542],[867,542]],'#ffe6a48c',W);line(S.base,W,2,[7,7]);line([[490,f],[698,f]],O,3,[7,7])}
box(591,330,98,136,'#2c355a',W,4,12);box(605,342,70,105,'#7083a1',N,3,8);line('M612 341 V295 Q640 245 668 295 V341','#efdfc3',9)
let p=S.road;if(drag?.type==='road')p=S.road.map(([x,y],i)=>[x,mix(y,mouse[1],smooth((25-abs(i-32))/18))])
if(!walking&&S.t<.62)p=p.map((v,i)=>lerp([226,222],v,smooth(S.t/.62)))
line(p,N,23);line(p,'#fff4cd',17);line(p,O,2,[8,9],-time*30)
for(let h of [266,480,...(S.moon&&S.complete?[385]:[])])target(490,h,12,Y)
if(way==='magic')for(let t of [.34,.66]){let v=at(p,t);glow(...v,55,'#61ffdd');oval(...v,36,19,N,'#71ffe4',5)}
if(way!=='high')target(1002,423,41,Y);if(way!=='low')plane(790+u*260,252-u*107,.94)
if(!walking){dot(...p[32],14,R,W,4);dot(1122,500,17,Y,N,3);line([[1122,500],[1146,521],[1088,530]],Y,3)
button('undo','撤回',264,590,116,43,roadUndo);button('go','出发',962,589,164,49,walkRoad,R)}
let m=walking?(way==='magic'?(u<.5?u*.68:.66+(u-.5)*.68):u):0,v=at(p,m),a=at(p,m-.02),z=at(p,m+.02);comma(v[0],v[1]-37,.52,1,walking?'run':'',limit(atan2(z[1]-a[1],z[0]-a[0]),.61))}
function slit(){let p=[],r=seed(16);for(let y=103;y<=632;y+=17)p.push([652+25*r(),y]);let q=poly([...p,...p.slice().reverse().map(([x,y])=>[x+94+r()*54,y])],'#213365',W,4);hatch(q,638,100,221,552,'#78a5e94d',9);line('M676 582 V556 H731 V582',W,7)}
function slingView(){let n=S.phase,m=mid(),pts=centers(),aiming=drag?.type==='pull',q=aim(aiming?mouse:m),[x,y]=q.target
stage('sling'+page,()=>{sceneCity(false,true);slit();bank(60,539,565);bank(866,375,429);for(let i=0;i<7;i++)daisy(930+i*43,359,.9,colors[i%6])})
if(page===6){boat(157,579,.78);line([[157,216],[249,188],[330,230]],W,2,[5,6]);S.partners.slice(1).forEach((v,i)=>badge(v,215+i*88,212+7*sin(time*3),.69))}
if(page===7)target(388,340,29,Y)
if(page===8){bug(934,273,0,.82);bug(1094,272,1,.82)}
if(page===6){line('M924 315 V240 Q989 129 1054 240 V315',N,14);line('M924 315 V240 Q989 129 1054 240 V315',Y,8)}
if(!['gate','recycle','peel','shared'].includes(n)){target(x,y,gift('ring')?96:66,aiming&&q.valid?B:R)
if(gift('plane')){target(748,312,58,T);plane(748,312,.82)}
if(page===2){bug(1139,289,0,.84);line('M1120 269 Q1020 206 1086 222 Q1115 225 1120 269',W,3,[6,6])
if(gift('moon')&&!S.moonUsed)sun(...(drag?.type==='moonString'?mouse:[176,229]),34,true);if(n==='string')drawAttack()}
if(n==='old')stroke([[181,356],[243,292],[390,336],[479,268]])
if(page===4){save(S.machine||85,409);box(-72,-62,141,102,L,N,4,27);for(let i of [-1,1]){save(32*i,-14,(S.machine||85)/25);dot(0,0,26,W,N);for(let j=0;j<6;j++){c.rotate(PI/3);line([[0,0],[22,0]],B,4)}end()}end()}
if(drag?.type==='wing')stroke(drag.p,V,false)
if(n==='pull'||n==='flight'){let z=aiming?q.from:n==='flight'?[m[0],m[1]+sin(S.t*61)*17*Math.exp(-6*S.t)]:m;stroke([pts[0],z,pts[1]],B,false);dot(...z,13,Y,N,3)
if(aiming){for(let i=1;i<=24;i++)dot(...arcPt(z,q.pt,i/24,236),4,q.valid?B:R,W,1.4);target(...q.pt,15,q.valid?B:R)}}
let pos=n==='flight'?flightPoint():n==='pull'?q.from:[183,478];if(n==='flight'&&S.aim.bug)bug(pos[0],pos[1]+42,0,1,true)
if(n==='flight'&&S.aim.plane&&S.t>1.34*.55)plane(pos[0]+8,pos[1]+49,1.24)
if(n==='flight'){for(let i=1;i<=7;i++){let v=cl(S.t/1.34-.018*i);if(!S.aim.plane&&S.aim.valid)dot(...arcPt(S.aim.from,S.aim.target,v,236),5-i*.6,B)}}
if(page===8)bug(...pos,S.shot,.91,true);else comma(pos[0],pos[1]-(n==='pull'?25:0),.69,1,n==='flight'?'fly':'')}
else comma(1116,306,.72)
for(let v of pts)dot(...v,11,R,W,3)
if(n==='gate')eraser(...mini(),.89)
if(page===2&&gift('back')&&n==='string'&&!S.line.length)button('back','回纸背',198,591,152,43,backToRoad,V)
if(n==='peel'){poly([[1130,631],[1240,534],[1240,631]],Y);txt('揭开 ↖',1179,603,19)}}
function seaView(){stage('sea',()=>{sceneCity(false);box(60,416,1220,250,grad(0,416,0,600,'#98d8d7','#508fcc'));waves(426,9,W);lighthouse(1096,468);bank(64,472,345);cloud(474,168,.64)})
comma(246,404,.82);boat(828,425,.92,S.phase!=='sailCut')
if(S.phase==='sailCut'){sketch('M554 189 Q608 212 610 267 L550 267',Y);eraser(...mini(),.89)}
if(S.phase==='protect')drawAttack()}
function craftView(){paper();sheet(118,142,499,448,'#ffe2a1');sheet(657,142,546,448,'#b6e4e3');txt('画上两个车轮',357,195,25);txt('折起两片机翼',897,195,25);boat(366,388,1.7)
for(let j=0;j<2;j++){let x=269+196*j;dot(x,443,9,R,W,3);if(S.wheels[j]){save(x,443);stroke(S.wheels[j],B,false);end()}else dot(x,443,49,null,'#17275259',2)
let v=S.wings[j]||[1073,j?514:237];poly([[746,370],v,[1042,370]],W,B,3);dot(...v,11,R,W,3)}
target(909,370,54,B)
if(drag)stroke(drag.p);if(S.wings.every(Boolean)||S.wheels.every(Boolean))button('go','确认出发',639,574,195,54,startRide,R,23)}
function rideView(){stage('ride'+S.air,()=>{valley(S.air?1:2);if(!S.air)ruler(66,536,1200,42)})
clip(box(70,114,1194,510,null),()=>{let a=S.air,x=301
for(let i=0;i<3;i++){let u=301+570+i*720-S.distance;if(u<10||u>1350)continue
if(a){let y=i===1?347:352;line([[u-17,i===1?100:610],[u-17,y],[u+17,y],[u+17,i===1?100:610]],N,16);line([[u-17,y],[u+17,y]],R,8)}
else{eraser(u,500,.78);line([[u-240,534],[u-130,534]],Y,9);if(i===S.obstacle){poly([[u-240,536],[u-130,536-S.ramp],[u-130,536]],Y);dot(u-130,536-S.ramp,12,R,W,3)}}
if(!S.stars.includes(i))star(u,a?[225,450,225][i]:345,.54)}
flag(2691-S.distance,536);save(x,S.y,a?.32*S.k+.0005*S.vy:S.b*.15+.04*sin(S.distance/19))
if(a){plane(0,0,1.34);comma(-8,-27,.43,1,'fly')}else{boat(0,-42,.91);comma(-4,-65,.48);for(let j=0;j<2;j++){save(j*92-46,3,S.distance/(S.r[j]*.42),.42);stroke(S.wheels[j],B,false);line([[0,0],S.wheels[j][0]],B,4);dot(0,0,9,R);end()}}end()})
button('redo','重新做',1102,160,130,44,()=>{S.wheels=[null,null];S.wings=[null,null];phaseTo('craft')},V);txt(round(S.distance)+' / 2390     ★ '+S.stars.length,310,152,23,W)}
function rainView(){
let back=S.back;cached('rain'+back+S.rain,()=>{paper();let q=torn(178,607,81,1159);clip(q,()=>{let r=seed(748);box(75,178,1174,460,grad(0,178,0,600,...(back?['#1b205f','#ea7798']:S.rain?['#34466a','#a3e3df']:['#ffa87e','#fff4cf'])))
if(back){sun(1023,244,41,true);for(let i=0;i<98;i++)dot(96+r()*1140,190+r()*277,1.2,W)}
for(let i=0;i<46;i++){let x=97+i*25,h=61+r()*184;box(x,517-h,35,h,'#1b3b6744');for(let k=12;k<h;k+=21)if(r()>.48)box(x+4,517-h+k,8,11,'#ffe7a1ad')}
for(let i=0;i<5;i++)alpha(.48,()=>cloud(166+i*230,242+r()*46,.85))
grain(39500,782)})})
for(let [x,title,i] of [[176,'擦掉我！',0],[769,'今天下',1]]){
box(x-45,44,90,90,null,R,2);for(let j of [-1,1])line([[x-45,89+j*45],[x+45,89-j*45]],'#ed445160',1,[5,4]);line([[x,44],[x,134]],'#ed445160',1);line([[x-45,89],[x+45,89]],'#ed445160',1)
txt(i?S.rain?'雨':'+':S.on?'+':'别',x,88,68,i?!S.rain?R:N:S.on?R:N,'pen');txt(title,i?628:373,92,55,B,'pen')}
soundBtn(919,54);button('reset','还原',1023,54,106,42,()=>startRain(false,true));button('pause','暂停',1154,54,112,42,pause,B)
button('flip',back?'翻回正面':'翻到背面',1011,125,150,42,()=>flipTo(()=>S.back=!S.back),V)
if(back)button('undo','撤回',1157,125,111,42,()=>{if(S.undo.length)S.roofs=S.undo.pop()},Y)
else button('cross','过河',1157,125,111,42,()=>{let t=rainTest();if(t)say(t,'fail');else S.walk=.001},T)
clip(box(82,185,1158,422,null),()=>{
if(back){save(1280,0,0,-1,1)}
bank(81,470,394,true);bank(913,470,330,true)
for(let i=0;i<3;i++){let x=548+146*i,h=S.roofs[i]
if(i>=S.broken&&!back)ruler(x-73,470,146,21)
else if(h){alpha(!back&&S.rain&&h>493?.46:1,()=>{box(x-62,h,124,292,'#2d4272',N,2);box(x-66,h,132,13,'#5ed7b8',N,2);for(let j=0;j<5;j++)for(let k=0;k<4;k++)box(x-50+27*k,h+22+25*j,12,15,Y)})}
else{line([[x-64,470],[x+64,470]],W,3,[8,7]);if(back)line([[x,334],[x,550]],Y,2,[6,8])}}
if(back)end()
else{box(81,S.water,1170,200,grad(0,S.water,0,609,'#399dae','#18487d'));waves(S.water,6,W)
if(S.wall)for(let j=0;j<8;j++)line([[412+j*3,252+sin(j)*6],[421+j*2,466]],j%2?B:N,8);else crumbs(420,352,1.24-S.slow,B)
if(!S.trick)flag(1096,470);else flag(234,357)
let path=[[245,418],[419,418],...[0,1,2].map(i=>[548+i*146,(i<S.broken?S.roofs[i]:470)-52]),[969,418],[1092,418]],t=cl((S.trick?0:S.walk||0)/2.65)*6,k=min(5,Math.floor(t));comma(...arcPt(path[k],path[k+1],t-k,65),.7,1,t?'run':S.slow>0?'hurt':'')
eraser(S.x,310,S.small?.49:.9)
if(S.rain)for(let i=0;i<155;i++){let x=81+i*71%1160,y=175+(i*83+time*442)%423;line([[x,y],[x-7,y+23]],'#d8fbff99',1.5)}}
if(drag?.type==='rain')stroke(drag.p,B,false)})
tip(storyHint())
if(S.done){veil(S.marks[0],319,158,642,418);buttons=[];stamp(640,329,'满分');button('retry','再试',495,473,180,57,()=>startRain(false,true),B);button('next',mode==='main'?'去第三页':'回封面',798,473,190,57,()=>{if(mode==='main')goPage(3);else{put('margin',null);nav('cover')}},R)}}
function preview(){let q=S.preview;save(303,243,-.028,.98);sheet(-185,-104,370,208);box(-172,-92,340,148,grad(0,-92,0,55,'#1a2152','#88425f'),null,0,12);let rand=seed(277);for(let i=0;i<29;i++)dot(rand()*311-157,rand()*125-84,1+.6*sin(time*5+i),W)
line('M-162 33 Q-72 23 0 36 T155 32','#ffffff66',1,[5,7])
if(q.type==='star'){let a=[[-137,6],[-74,-47],[16,-3],[108,-51]],i=min(2,Math.floor(q.t/.58)),z=arcPt(a[i],a[i+1],smooth((q.t-i*.58)/.54),13)
for(let j=1;j<=3;j++){line([a[j-1],a[j]],j<=q.lit?Y:W,2,[4,4]);if(j<=q.lit)glow(...a[j],29);dot(...a[j],10,j<=q.lit?Y:N,W,2)}glow(...z,37);star(z[0],z[1]+15,.53);txt('星星会照亮三个暗扣',0,79,20)}
else{glow(0,-5,81);star(0,0,.67);for(let i of [-1,1]){let u=i<0?q.left:q.right;save(0,0,0,i,1);box(u*46,-69,51,117,B,Y,2,6);dot(108,-56,11,Y,N);let v=[93+u*43,4+u*33];line([[9+46*u,0],[108,-56],v],i<0?R:Y,3);bug(...v,i>0,.56);end()}txt('豆豆和米粒能分头拉门',0,79,20)}end()}
function chooseView(){
let n=S.phase;cached('choice',()=>{paper();city(97,581,8,55);city(831,586,8,55);waves(589,5)})
if(S.preview)preview();else{txt('只剩一张贴纸了。',302,173,29,B,'pen');line('M173 194 Q293 205 415 190',R,3);txt('要是能把这一页也带走就好了。',325,238,22,N,'pen')}
comma(565,282,.9);if(n!=='pair'){star(868,214);let q=new Path2D();q.arc(868,214,64,0,TAU);line(q,O,2,[6,6]);eraser(...mini(),.86)}
bug(990,410);bug(1080,482,1)
if(n!=='pair'){guards.forEach(([a,b],i)=>{gray(a,b);let t=S.t-S.collisions?.[i],v=n==='double'?t>0?arcPt(S.hits[i],a,cl(t/.85),156):lerp(a,b,S.t/2.05):a;eraser(...v,.76,n==='double'&&t>0?t*6:0);if(n==='double')crumbs(...S.hits[i],t)})
if(!S.line.length&&!drag)line([[676,370],[676,555]],B,3,[7,7])}
if(S.candidate)button('confirm',S.candidate==='star'?'带走星星':'护住两只',863,322,221,58,confirmChoice,R,24)}
function checks(p){let q=five(p)
for(let h of q.hits)if(h){line([[h[0]-19,h[1]],[h[0]+19,h[1]]],W,10);dot(...h,14,T,N,3);txt('✓',...h,19,W)}
if(q.count===1){let [x,y]=q.ring;dot(x,y,19+sin(time*6)*3,null,O,4)
if(!drag&&S.open){let v=p[q.idx],other=q.idx?p[0]:last(p),f=snap(mouse);dot(...other,8,'#999395',W,3)
let z=lerp([x,y],v,min(1,25/D(v,[x,y])));line([v,z],R,2.5,[5,5]);save(...z,atan2(y-v[1],x-v[0]));line([[-9,-5],[0,0],[-9,5]],R,3);end()
if(f?.hot&&!paused&&!turn){glow(...v,35);dot(...v,18+sin(time*4)*1.6,W,R,3);if(D(mouse,v)>21)line([v,mouse],R,2,[5,5])}dot(...v,10,R,W,3)}}}
function drawInk(){
let d=drag?.type==='line'?drag:null,p=d?d.p:S.line,n=S.phase
if(!p?.length||['pull','flight','walk','back','travel','sticking'].includes(n))return
if(S.hit){let q=S.hits[0],t=S.t-S.hit,f=36*sin(t*27)*Math.exp(-6*t);p=p.map(([x,y])=>[x+cl(1-D([x,y],q)/100)*f,y])}
if(badJoin(d)){stroke(S.line);stroke(p.slice(d.original-1),R);checks(S.line);return}
stroke(p,d&&lengthOf(p)>S.budget?R:B)
if(n==='choose')checks(p)
if(S.open&&!d&&!(n==='choose'&&five(p).block)){line([p[0],last(p)],R,2,[5,5]);for(let a of [p[0],last(p)])dot(...a,9,R,W,3)}}
function cutView(){let p=S.line,[x,y,r,b]=bounds(p),u=cl((S.t-.18)/.93),z=[(x+r)/2,(y+b)/2],q=arcPt(z,S.cut==='sailCut'?[828,382]:[802,44],u,89)
save(...q,u*.14,S.cut==='sailCut'?1:1-u*.77);c.translate(-z[0],-z[1]);let a=sticker(p,W);clip(a,()=>{if(S.cut==='sailCut')poly([[554,189],[610,267],[550,267]],Y);else if(S.cut==='pair'||S.cut==='shared'){bug(990,410);bug(1080,482,1)}else if(S.cut==='star')star(868,214);else if(S.cut==='gather'){boat(695,458);comma(852,455,.66)}else boat(...z,.8)});end()}
function theaterSet(){let r=seed(961);box(63,96,1217,544,grad(0,96,0,640,'#181A45','#32366E','#81548A','#F79B78','#663978'));glow(855,359,412,'#ffbe62');grain(9600,976,true)
for(let i=0;i<100;i++)dot(79+1199*r(),100+320*r(),2*r(),W);sun(313,225,63,true)
for(let i=0;i<6;i++){let x=194+172*i,y=118+r()*65;line([[x,96],[x,y]],W,1);star(x,y,.36)}
for(let i=0;i<3;i++){mountains(410+i*67,['#675480','#493b70','#262852'][i],113,r);city(87,454+i*66,24,52,true,.67)}
box(60,532,1230,112,'#182953');waves(532,5,'#77b7d4')
for(let i of [-1,1]){save(i<0?63:1280,96,0,-i,1);for(let j=0;j<5;j++){let q=poly('M0 0 H136 Q115 191 55 290 L104 559 H0',j%2?'#702344':'#962749',Y,2);c.translate(-17,0)}end()}}
function travelPath(){let n=S.travel,d=n==='thread'?2.45:n==='sail'?2.06:1.48,u=cl(S.t/d),p=at(S.line,u),a=at(S.line,u-.015),b=at(S.line,u+.015),angle=atan2(b[1]-a[1],b[0]-a[0]);stroke(S.line,B,false)
if(n==='thread')comma(...p,.54,1,'run',angle*.6)
else if(n==='sail'){boat(...p,.82,true,angle*.5);comma(p[0],p[1]-36,.41,1,'',angle*.5)}
else if(n==='dark'){glow(...p,58);star(...p,.54)}
else bug(...p,n==='yellow',.78,true)}
function nodeView(n){let a=nodes[n],p=drag?.type==='line'?drag.p:S.line,k=0
for(let z of p)if(k<a.length&&D(z,a[k])<42)k++
for(let [x,y] of monsters[n]||[]){dot(x,y,56,'#1721428c',R,2);for(let j=0;j<10;j++)dot(x+30*cos(j*2.5),y+30*sin(j*2.5),20,N);dot(x,y,35,N);txt('× ×',x,y,28,R)}
a.forEach(([x,y],i)=>{if(i===k)glow(x,y,45);dot(x,y,21,i<=k?Y:N,W,3);txt(i+1,x,y,19,i<=k?N:W)})
if(n==='thread'){for(let [x,y] of [[592,461],[772,214]]){box(x-93,y-47,186,94,'#ff68684d',R,3,7);eraser(x,y,.96)}boat(1158,305,.74)}
if(n==='red'||n==='yellow')bug(a[0][0],a[0][1]+46,n==='yellow',.65,true)}
function theaterView(){let n=S.phase;cached('theater',()=>{paper();clip(box(63,96,1217,544,null),theaterSet)})
clip(box(63,96,1217,544,null),()=>{
glow(855,359,216);box(747,202,217,314,Y,N,4,76)
for(let i=0;i<2;i++){let x=747+i*108+(i?1:-1)*S.doors[i]*107;box(x,202,108,315,grad(x,0,x+109,0,'#323468','#4c427d'),N,4,14);box(x+7,213,94,290,null,O,3,11);dot(x+(i?35:72),354,12,Y,N)}
for(let p of S.ropes)stroke(p)
if(n==='sail'){let p=drag?.type==='line'?drag.p:null,z=p?last(p):[318,483],a=p&&p.length>1?atan2(z[1]-p[p.length-2][1],z[0]-p[p.length-2][0]):0;boat(...z,.79,true,limit(a,.65));if(p&&p.some(v=>near(v,517,483,56)))bubble('小心墨怪！',z[0],z[1]-110)}
else if(n!=='travel'||S.travel!=='sail'){boat(695,458,.77);if(n==='gather')comma(852,455,.66)}
if(nodes[n])nodeView(n)
if(n==='travel')travelPath()
if(n==='light'){lights.slice(1).forEach(([x,y],i)=>{if(i<=S.lit)glow(x,y,48);dot(x,y,19,i<S.lit?Y:N,W,3);txt(i+1,x,y,16,i<S.lit?N:W)});star(...(S.lightPos||lights[0]),.76)}
if(n==='gather')for(let v of monsters.gather){dot(...v,56,N,R);txt('× ×',...v,26,R)}
if(n==='curtain'){let u=cl((S.spread||0)/1.18);box(62,96,578+648*u,554,W);city(96,567);plane(217,173,.62)
stickers().forEach(([k,a,b],i)=>{if(i>=S.stuck)alpha(.35,()=>badge(k,...b,1));let z=i<S.stuck?b:drag?.type==='sticker'&&i===S.stuck?mouse:a;if(i===S.stuck)glow(...z,98);dot(...z,62,W,B,3);badge(k,...z,.98)})
comma(...arcPt([1004,449],[585,487],u,153),.93,-1,'fly')}})}

function tapeRoll(x,y,s=1){save(x,y,-.22,s);oval(3,10,54,43,'#8e3142',N,3);oval(0,0,54,43,R,N,3);oval(0,0,32,24,'#7d493f',W,6);box(15,22,80,29,R,N,2,2);for(let j=0;j<3;j++)line([[31+21*j,28],[24+21*j,44]],W,4);end()}
function desk(){cached('desk',()=>{let r=seed(918);box(0,0,1280,720,grad(0,0,1280,720,'#733945','#cb7938','#a44c31'));for(let i=0;i<132;i++){let y=r()*735;line('M0 '+y+' q411 -33 774 2 t551 4','#682d332d',r()*3)}
for(let y of [238,535])line([[0,y],[1280,y-14]],'#532b39',4)
for(let side of [0,1]){save(side?1280:0,0,0,side?-1:1,1);let p=[[0,0]];for(let y=0;y<750;y+=9)p.push([396+r()*16,y]);p.push([0,740]);save(13,16);poly(p,'#17275240',null);end();clip(sticker(p,W),()=>{paper();line([[83,394],[409,394]],B,5)});end()}box(1085,238,130,153,R,N,4,52);star(1150,287,.57)})}
function tableView(){desk();let t=S.phase==='chase'?S.t:0,u=cl((t-1.2)/.8)
if(!t){button('go','引它过来',640,560,211,62,()=>S.bridge?phaseTo('chase'):say('把木尺放在两段蓝线之间。'),R,23);button('pause','暂停',1164,68,112,44,pause,B)}
let [x,y]=drag?.type==='ruler'?mouse:S.bridge?[640,400]:[606,136]
save(x,y,!S.taped?-.49*sin(PI*u):0);box(-284,-30,580,92,'#48283655');ruler(-290,-43,580,87);end()
if(S.taped&&drag?.type!=='tape'){save(...S.taped,-.17);box(-26,-72,52,143,R,N,2);for(let j=-56;j<60;j+=24)line([[-23,j+10],[23,j-6]],W,4);end()}else tapeRoll(...(drag?.type==='tape'?mouse:[139,111]))
if(t<1.42)comma(230+647*t,307,.76,1,t?'run':'')
let v=cl((t-1.35)/1.65);if(t<1.35)eraser(93+412*t,314,.95);else{eraser(649+v*718,314+(S.taped?463*v**4:809*v*v-698*v),1,v*8);crumbs(630,310,t-1.33,Y)}}
function albums(){paper();let win=scene==='album'
txt(win?'下一页，给我们留点空。':'这页，收好啦！',658,135,49,B,'pen')
if(win){['船','星星','豆豆','米粒'].forEach((v,i)=>{let x=264+i*264;sheet(x-106,228,212,213);txt(v,x,405,21);if(S.partners.includes(v)){badge(v,x,321,1.17);stamp(x+63,256,'获救',.51)}})
txt(S.branch==='star'?'星星照亮了暗线。豆豆、米粒，我们会回来接你们。':S.branch==='bugs'?'豆豆和米粒合力拉开了门。星星还在上一页，替我们守着夜空。':'第六页 · 揭开下一页',644,508,24,B,'pen')}
else{star(648,287,1.83);stamp(739,322,'通过',.9);txt(titles[page]+'  /  '+S.marks.join(' · '),639,434,28,V)}
if(mode==='practice')button('retry','再试本页',338,608,189,53,()=>newStory(page,'practice'),T)
else if(album.won)button('tickets','纸剧场重演',338,608,200,53,()=>nav('tickets'),V)
button('pages','选页挑战',639,608,188,53,()=>nav('pages'),B);button('exit','回封面',949,608,192,53,home,R)}
function ticketView(){paper();txt('透光纸剧场  ·  两张戏票',641,115,42,B,'pen')
for(let i of [0,1]){let x=i?925:402,name=i?'双虫拉门':'星星引路',branch=i?'bugs':'star'
button(branch,'',x,371,434,305,()=>flipTo(()=>{mode='replay';beginTheater(branch)}),N);box(x-204,232,408,277,grad(0,228,0,520,N,V),Y,3,15);line([[x-193,434],[x+193,434]],Y,2,[6,6]);txt(name,x,470,28,W)
if(!i)star(x,336,1.5);else{bug(x-54,336,0,1.34);bug(x+64,336,1,1.34)}if(album.stamps.includes('重演'+branch))stamp(x+141,289,'演过',.76)}
if(read('replay'))button('replay','继续上次演出',639,604,242,53,()=>resumeStory('replay'),V)
button('exit','封面',1152,63,135,46,home,B)}
function storyView(){if(scene==='rain')return rainView()
if(scene==='tickets')return ticketView()
if(['result','album'].includes(scene))return albums()
let n=S.phase
if(n==='table'||n==='chase'){tableView();tip(storyHint());return}
if(S.theater)theaterView()
else if(n==='back'||n==='walk')roadView()
else if(page===1)firstView()
else if(n==='craft')craftView()
else if(n==='ride')rideView()
else if(page===3)seaView()
else if(page===5)chooseView()
else if(n==='thread'||n==='travel'){stage('thread',()=>{save(1280,0,0,-1,1);sceneCity(true);end();box(66,85,1215,545,'#bddaffb8')});nodeView('thread');if(n==='travel')travelPath()}
else slingView()
if(page<4&&n!=='craft'){save(1105,659,-.12);ruler(0,0,202,38);end();if(page!==2)tapeRoll(1216,148,.52)}
drawInk();if(n==='sticking')cutView();header(S.theater?'透光纸剧场':n==='back'||n==='walk'?'第一笔的背面':titles[page])
if(n!=='walk')tip(storyHint())
if(n==='peel'&&(drag?.type==='peel'||corner)){let old=buffer(()=>c.drawImage(cv,0,0,1280,720)),a=corner?lerp(corner.pt,[1280,720],smooth(corner.t/.28)):mouse;if(mode==='main')desk();else{let b=buttons;buttons=[];albums();buttons=b}fold(old,...a)}}
