"use strict";
const lanes=[-1.91,0,1.91],names=['轻鸭','中鸭','重鸭'],titles=['练水','肥皂弯','分道','谁先跳','水花谢幕','不能拍右岸','倒着入场','毛巾吸波'],targets=[.27,.51,.76],hinge=-4.37;
let mode='cover',level=2,selected=2,phase,ducks=[],waves=[],rings=[],sprays=[],tracks=[],stars=[],gates=[],angles=[],angle,gear,clock=0,shots=0,start=0,until=0,message='',warn=false,alternate=false,
combo=0,longest=0,breaks=0,chainLabel='',chainAt=-9,seq=[],order=[],landed=[],score=0,best=0,marks=[],route='',maxBatch=0,high=false,tilt=0,stageEnd=0;
function duck(i,x,z,k=.735){let d={i,x,z,k,ox:x,oz:z,vx:0,vz:0,y:0,a:0,pitch:0,job:'',done:false,touch:-10,bob:0,wake:0};ducks.push(d);return d}
function say(s,d=2,bad=false){message=s;until=time+d;warn=bad}
function good(label,x,z){
 combo++;longest=max(longest,combo);chainLabel=label;chainAt=time;
 if(combo>1){stars.push({x,z,t:time,n:combo>=5?10:6});stars=stars.slice(-3);sound('chain',min(5,combo))}
}
function miss(label,tip=label){
 if(combo>=2)breaks++;
 if(combo){chainLabel=label;chainAt=time;combo=0}else if(time-chainAt>2.45)chainLabel=label
 sound('miss');say(tip,2.7,true)
}
function clearWater(){waves=[];rings=[];sprays=[];tracks=[];stars=[]}
function splash(x,z,k,heavy=false,color=white){
 rings.push({x,z,k,t:time});rings=rings.slice(-6);sprays.push({x,z,k,heavy,color,t:time})
}
// 水面与顶点程序使用同一行进波及环波。只有 hitDuck 会给自由漂流的鸭子施加冲量。
function water(x,z){
 let y=.022*sin(2.4*x+1.2*z+2*time)+.015*sin(3.7*z-x+1.2*time);
 for(let w of waves){let u=x-w.x,v=z-w.z,l=u*w.dx+v*w.dz,b=v*w.dx-u*w.dz;
 y+=(.136+.26*w.p)*exp(-6*(l-w.s)**2-1.25*(b/w.width)**2)*smooth(clamp((l+.12)/.22))*smooth(clamp((w.len-l+.14)/.24))}
 for(let r of rings){let h=time-r.t,s=hypot(x-r.x,z-r.z)-.26-2.01*h;if(h<1.7&&abs(s)<1.82)y+=.094*r.k*(1-h/1.7)**2*exp(-3.4*s*s)*cos(9.7*s)}
 return y
}
function wave(type,x,z,dx,dz,len,width,p,extra={}){
 if(waves.length>=8)waves.splice(max(0,waves.findIndex(w=>w.end)),1);
 waves.push({type,x,z,dx,dz,len,width,p,s:0,hit:new Set(),...extra})
}
function hingeSet(list,i){angles=list;gear=i;angle=angles[i]}
function turn(n){if(!angles.length||stageEnd)return;gear=(gear+n+angles.length)%angles.length;sound('click')}
function boundary(x,z,dx,dz){
 let a=0,b=19;for(let i=0;i<16;i++){let t=(a+b)/2;if(hypot(max(0,abs(x+t*dx)-6.3),max(0,abs(z+t*dz)-2.25))>1.3)b=t;else a=t}return a
}
// 到轴心时才读取正在插值的角度，之后拨皂不改变已发出的反射波。
function reflect(w){
 let dx=sin(2*angle*rad),dz=-cos(2*angle*rad);
 splash(hinge,0,.65+.25*w.p);sound('reflect');
 wave('out',hinge,0,dx,dz,phase==='tune'?min(8.83/dx,boundary(hinge,0,dx,dz)):boundary(hinge,0,dx,dz),level===3?1.12:phase==='tune'?.65:2.17,w.p,{deg:angle})
}
function resetLevel(n){
 level=n;fresh();start=time;stageEnd=until=0;angles=[];ducks=[];gates=[];seq=[];clearWater();cancelInput();high=false;tilt=0;phase='gate';
 if(n===2){hingeSet([15,30,45,60,75],0);duck(0,-2.04,0,.73);gates.push({x:2.45,z:0,r:1.23})}
 else otherLevel(n)
}
function taps(){
 if(stageEnd||phase==='swap')return [];
 if(angles.length)return [['W',hinge,-3.46,'拍水']];
 return otherTaps()
}
function shoot(key,p,z){
 if(phase==='flag'&&(key==='D'?runAt!==null:runAt===null||offset!==null||flagResult))return;
 if(!taps().some(a=>a[0]===key)||waves.filter(w=>!w.end&&w.type!=='out').length>=6)return;
 shots++;sound('slap',p);
 if(key==='W'){splash(hinge,-3.46,.39+.47*p);wave('in',hinge,-3.46,0,1,3.46,.84,p)}
 else otherShot(key,p,z)
}
function hitDuck(w,d,prev){
 if(d.done||d.job||w.hit.has(d))return;
 let x=d.x-w.x,z=d.z-w.z,l=x*w.dx+z*w.dz,b=z*w.dx-x*w.dz;
 if(l<0||l>w.len||prev>l||w.s<l||abs(b)>=w.width)return;
 w.hit.add(d);let power=(3.15+5.88*w.p)*exp(-1.25*(b/w.width)**2);
 d.vx+=w.dx*power;d.vz+=w.dz*power;
 if(level===1)d.vz+=w.p>.82?2.24:b*1.86;
 d.moved=true;
 if(w.type==='out'&&level===2&&abs(w.deg-(d.i?57:45))>5)miss('偏岸','浪头斜了！按 R 回池，再沿出浪箭头拨皂。')
}
function advanceWaves(dt){
 for(let w of [...waves]){
 let prev=w.s;w.s+=dt*3.24;
 if(w.end)continue;
 if(w.type==='out'&&phase==='gate'||w.type==='push')for(let d of ducks)hitDuck(w,d,prev);
 if(w.s>=w.len){
 w.end=true;
 if(w.type==='in'&&angles.length)reflect(w);
 else if(w.type==='out'&&phase==='gate'&&!w.hit.size&&!stageEnd&&ducks.some(d=>!d.done&&!d.job))miss('偏岸','浪擦过鸭尾！跟着箭头拨皂再拍。');
 else if(w.type!=='out'||phase==='tune')waveEnd(w)
 }}
 waves=waves.filter(w=>w.s<w.len+.68)
}
function drift(d,dt){
 d.x+=d.vx*dt;d.z+=d.vz*dt;d.vx*=exp(-.76*dt);d.vz*=exp(-.76*dt);
 if(hypot(d.vx,d.vz)>.4)d.a+=atan2(sin(atan2(d.vz,d.vx)-d.a),cos(atan2(d.vz,d.vx)-d.a))*(1-exp(-9*dt));
 let a=d.x-clamp(d.x,-6.3,6.3),b=d.z-clamp(d.z,-2.25,2.25),l=hypot(a,b),r=1.3-1.61*d.k;
 if(l>r){
 a/=l;b/=l;d.x-=a*(l-r);d.z-=b*(l-r);let k=d.vx*a+d.vz*b;
 if(k>0){d.vx-=1.55*k*a;d.vz-=1.55*k*b;
 if(k>.23){miss('撞岸','撞岸了！按 R 回池，重新瞄准。');splash(d.x,d.z,.53)}}
 }
}
function glide(d,job,x,z,duration){
 Object.assign(d,{job,fromX:d.x,fromY:d.y,fromZ:d.z,toX:x,toZ:z,t:time,duration,vx:0,vz:0})
}
function back(d){glide(d,'return',d.ox,d.oz,.94);d.perch=false;d.short=false;d.moved=false;d.done=false;d.cross=false;d.touch=-10}
function travel(d){
 let u=clamp((time-d.t)/d.duration),v=d.job==='dock'?1-(1-u)**3:smooth(u);
 d.x=mix(d.fromX,d.toX,v);d.z=mix(d.fromZ,d.toZ,v);d.y=d.fromY*(1-v)+(d.job==='return'?.55:d.job==='win'?1.19:0)*sin(u*PI);
 if(d.job==='return')d.a*=.972;
 if(u>=1){let j=d.job;d.job='';d.y=0;if(j==='dock')afterGate(d);else if(j!=='return')afterTravel(d,j);else d.a=phase==='home'?PI:0}
}
function gateCheck(d){
 let g=gates.find(g=>g.i===undefined||g.i===d.i);if(!g||!d.moved)return;
 let bad=level===6&&hypot(d.x-.82,d.z)<.85?'撞杯':phase==='gate'&&level===3&&gates.length===2&&d.x>-.26&&abs(d.z)<1.16?'撞隔板':d.x>=g.x-.62&&abs(d.z-g.z)>=g.r-.59*d.k-.135?'撞门':'';
 if(bad){miss(bad,bad+'了，等鸭回池，沿箭头重新瞄准。');splash(d.x,d.z,.75);back(d);return}
 if(d.x>g.x+.72){
 g.lit=true;d.done=true;good('穿门',d.x,d.z);sound('reflect');splash(d.x,d.z,.85);
 glide(d,'dock',min(5.95,d.x+min(.74,d.vx*.28)),d.z,.83);seq.push(d.i);d.pass=time
 }else if(hypot(d.vx,d.vz)<.22&&!d.short){d.short=true;miss('浪小了','力道不足，按 R 回池再蓄七成。')}
}
function afterGate(d){
 if(level===2&&d.i===0){phase='swap';say('轻鸭靠岸！下一只走近岸门。')}
 else if(level===3&&gates.length===2){if(ducks.every(o=>o.done&&!o.job))beginRelay()}
 else finish()
}
function step(dt){
 time+=dt;clock+=dt;
 if(angles.length)angle+=(angles[gear]-angle)*(1-exp(-14*dt));
 advanceWaves(dt);
 for(let d of ducks){
 if(d.job==='jump')fly(d);
 else if(d.job==='rush'){}else if(d.job)travel(d);
 else if(!d.done){drift(d,dt);if(phase==='gate')gateCheck(d)}
 if((hypot(d.vx,d.vz)>.38||['relay','rush'].includes(d.job))&&time>d.wake){
 d.wake=time+.074;for(let sign of [-1,1])tracks.push({x:d.x-.8*d.k*cos(d.a),z:d.z-.8*d.k*sin(d.a),a:d.a,sign,t:time})
 }}
 if(phase==='swap'&&time-ducks[0].pass>=1.43){
 waves=[];duck(1,-2.04,0,.77);gates=[{x:1.65,z:1.69,r:1.16}];hingeSet([33,39,45,51,57],2);phase='gate';until=0
 }
 rings=rings.filter(r=>time-r.t<1.7);sprays=sprays.filter(r=>time-r.t<.94);tracks=tracks.filter(r=>time-r.t<.91);stars=stars.filter(r=>time-r.t<.77);
 extraStep(dt)
}
function instructions(){
 if(level===2)return [ducks.length===1?'轻鸭穿过红白门':'中鸭穿过近岸门',ducks.length===1?'← → 拨皂到 45°，箭头对准鸭尾。按住 W 蓄六成，再松手。':'向近岸拨两档到 57°，W 蓄七至八成，送中鸭穿门。'];
 return moreText()
}

// Five acts and three independent encores
let flagX=[-1.39,-2.19,-3.13],flagN=0,goldMode=false,runAt=null,offset=null,flagResult='',flagTarget=0,
pending=null,cool=0,batches=[],burst=-10,airTimes=[],lands=[],readyAt=0,relayDone=0,relayOrder=[],lit=[],nextAct=0,team=false,practiceOrder=[],practiceBatch=0;
try{marks=JSON.parse(localStorage.getItem('bath.mark.v1')||'[]');best=+localStorage.getItem('bath.flag.v1')||0}catch{}
function save(){try{localStorage.setItem('bath.mark.v1',JSON.stringify(marks));localStorage.setItem('bath.flag.v1',best)}catch{}}
function newGame(n){
 clock=shots=combo=longest=breaks=score=0;chainLabel='';chainAt=-10;route='';alternate=false;
 order=[];landed=[];maxBatch=0;team=false;practiceOrder=[];practiceBatch=0;
 resetLevel(n)
}
function fresh(){
 pending=null;flagN=level===5&&score?3:0;relayDone=0;runAt=offset=null;flagTarget=0;goldMode=false;flagResult='';cool=0;batches=[];burst=-10;airTimes=[];lands=[];readyAt=0;lit=[];relayOrder=[];nextAct=0;
 if(level!==5){maxBatch=0;order=[];team=false;score=0;route='';practiceOrder=[];practiceBatch=0}
 else{team=practiceBatch===3;maxBatch=practiceBatch;order=practiceOrder.length?[...practiceOrder]:[0,1,2]}
 landed=[]
}
function finish(){
 if(stageEnd)return;
 if(!marks.includes(level))marks.push(level);save();stageEnd=time+(level>=5?2:1.03);cancelInput();
 say(level>=5?'登台成功！水珠站好，准备合影。':titles[level-1]+'完成！接下来是「'+titles[level]+'」。',2.2)
}
function otherLevel(n){
 if(n===1){phase='away';duck(0,-4.58,0,.76)}
 if(n===3){
 hingeSet([33,39,45,51,57],2);
 for(let i of [0,2]){duck(i,-2.02,(i-1)*.84,i?.745:.565);gates.push({x:2.67,z:(i-1)*1.8,r:i?1.245:.865,i})}}
 if(n===6){hingeSet([27,33,36,39,45],4);duck(0,-2.04,0,.71);gates=[{x:3.57,z:-1.83,r:1.21}];route='绕杯挑战'}
 if([4,5,7,8].includes(n)){
 phase=n===5?'tune':'jump';if(n===5)hingeSet([39,45,51],1);
 if(n>5){route=titles[n-1];order=[2,1,0]}
 for(let i=0;i<3;i++)duck(i,n===5?-6.1:-2.53,lanes[i],n===5?.49:.61+i*.095)
 }
}
function otherTaps(){
 if(phase==='relay')return [['A',7.47,-1.83,'远门'],['D',7.47,1.83,'近门']];
 if(phase==='flag'){let z=lanes[order[flagN]??2];return [['D',7.42,z,'出发'],['A',-7.42,z,'反浪']]}
 if(phase==='jump')return [['A',-7.47,0,'左岸'],['D',-2.53,3.46,'近岸']];
 if(level===1)return [['A',-7.47,0,'左岸'],['D',7.47,0,'右岸']];
 return []
}
function otherShot(key,p,z){
 let a=key==='A',[,x,u]=otherTaps().find(t=>t[0]===key);
 if(phase==='flag'){flagTap(key);return}
 z=z??u;splash(x,z,.39+.47*p);
 if(level===1)wave('push',x,z,a?1:-1,0,14.94,1.84,p);
 if(phase==='relay'){
 let d=ducks.find(d=>d.i===(a?0:2));wave('relay',x,z,-1,0,x-d.x,1,p,{i:d.i})}
 if(phase==='jump')wave(level===8&&a?'towel':'rod',x,z,a?1:0,a?0:-1,a?(level===8?1.83:4.94):3.46,.89,p,{key})
}
function waveEnd(w){
 if(w.type==='out'&&phase==='tune'){
 let i=order[lit.length],goal=39+6*i;
 if(abs(w.deg-goal)>.7){miss('唤错壳','敲错了！先把出浪箭头拨到 '+goal+'°，唤醒'+names[i]+'的壳。');return}
 lit.push(i);good('敲响贝壳',4.46,lanes[i]);splash(4.46,lanes[i],1,true,tint[i]);sound('shell',i);
 say(names[i]+'的壳亮了！',1);
 if(lit.length===3){angles=[];phase='extend';readyAt=time;high=team;waves=[];cancelInput();say('贝壳亮齐！滑道伸回，按壳边标示蓄力。',1.4)}
 }
 if(w.type==='push'&&!w.hit.size)miss('拍空','浪从身边滑过，沿鸭尾重新拍。');
 if(w.type==='relay'&&phase==='relay'){
 let d=ducks.find(d=>d.i===w.i);
 if(d.job||d.received){miss('接错顺序','这只已经回来了，换另一道。');return}
 if(w.i!==relayOrder[relayDone]){miss('接错顺序','接反了！先从'+(relayOrder[relayDone]?'近门 D':'远门 A')+'接回。');return}
 if(w.p<.37){miss('浪小了','浪太小！蓄四成以上，再接一次。');return}
 d.a=PI;glide(d,'relay',-5.27,lanes[d.i],2.12);splash(d.x,d.z,.85)
 }
 if(w.type==='towel'){splash(-5.64,0,.49);miss('毛巾吸浪','左岸被毛巾吸干了！改用近岸 D 连拍。')}
 if(w.type==='rod'&&phase==='jump'&&!stageEnd)rod(w);
 if(w.type==='startFlag'&&phase==='flag'&&runAt===w.id)judgeFlag()
}
function beginRelay(){
 phase='relay';angles=[];waves=[];relayOrder=seq.slice().reverse();until=0;cancelInput()
}
function afterTravel(d,j){
 if(j==='relay'){
 d.received=true;relayDone++;good('逆序接回',d.x,d.z);splash(d.x,d.z,.8);sound('reflect');
 if(relayDone===2){phase='gate';gates=[{x:2.45,z:0,r:1.2}];waves=[];hingeSet([33,39,45,51,57],1);duck(1,-2,0,.73);cancelInput()}
 }else if(j==='win'||j==='retry'){
 d.a=PI;contact(d);runAt=null;
 if(j==='win'){d.done=true;flagN++;if(flagN===3){finish();return}}
 flagTarget=-2*flagX[order[flagN]]/3.24
 }
}
function lesson(){
 let d=ducks[0],home=phase==='home',dir=home?-1:1,k=home?'右岸 D':'左岸 A',opp=home?'左岸 A':'右岸 D',
 goal=home?'返航 · 右岸 D 反拍，停进左侧浮线':'左岸 A 拍水，停进右侧浮线',x=d.x*dir,v=d.vx*dir;
 function msg(state,hint,alert=false){return {goal,state,hint,alert}}
 if(stageEnd)return msg('done','稳稳停下！准备进肥皂弯。');
 if(d.job==='return')return msg('return','小鸭回池中，稍等再拍'+k+'。');
 if(abs(d.z)>=1.25||abs(d.vz)>1.4)return msg('off','偏到'+((abs(d.z)>=1.25?d.z:d.vz)>0?'近':'远')+'岸了，中线反拍难救。按 R 回池再拍'+k+'。',true);
 if(x>=5.59&&v>-.42)return msg('over','冲过浮线啦！轻点'+opp+' 往回收。',true);
 if(v<-.42)return msg('reverse','已经在往回漂，等鸭尾水迹散开。');
 if(waves.some(w=>!w.end&&!w.hit.has(d)))return msg('waiting','看白浪尖，经过鸭腹才会推它。');
 if(v>.4)return msg('moving','等小鸭在两排浮球之间慢慢停稳。');
 if(d.moved&&!waves.some(w=>!w.end))return msg('short','还差一点，从'+k+' 轻拍补一程。');
 if(home)return msg('home','浮标换边！按住右岸 D 蓄四到五成接回。');
 return msg('away',time-start<2.4?'一号池，试水！按住左岸 A 半秒，松手造浪。':'左岸 A 蓄四到五成，送进右边浮线。太猛会偏岸！')
}
function practice(){
 let d=ducks[0],x=phase==='away'?d.x:-d.x;
 if(d.job||stageEnd)return;
 if(abs(d.z)>=1.25&&!d.off){miss('偏航');d.off=true}
 if(x>(phase==='away'?2.08:.94)&&x<5.59&&abs(d.z)<1.25&&hypot(d.vx,d.vz)<.86){
 good('停进浮线',d.x,d.z);splash(d.x,d.z,.85);sound('reflect');d.vx=d.vz=0;d.moved=false;
 if(phase==='home'){d.done=true;finish();return}
 d.ox=d.x;d.oz=d.z;d.a=PI;phase='home';waves=[];cancelInput()
 }}
function changeRamp(){
 if(stageEnd)return;
 if(phase==='flag'){if(runAt===null){goldMode=!goldMode;sound('click')}return}
 if(phase!=='jump'||level===8||ducks.some(d=>d.job==='jump'))return;
 high=!high;pending=null;cool=0;sound('click');until=0
}
function rod(w){
 let a=w.key==='A';
 if(time<cool||stageEnd)return;
 if(!high&&level!==8){if(w.p<.16){miss('浪小了','至少蓄到 16% 才能弹起。');return}launch(a,w.p,false);return}
 if(level===8){
 if(pending&&time-pending.t<=1.06){launch(false,(pending.p+w.p)/2,false);pending=null}
 else{pending={t:time,p:w.p};say('第一拍到了！快补第二拍 D。',1.02)}return}
 if(pending&&pending.key!==w.key&&time-pending.t<=.255+(team&&level===5?.115:0)){
 let p=(pending.p+w.p)/2;pending=null;
 if(p<.35){miss('浪小了','合上了，平均力度要到 35%！');return}
 launch(a,p,true);return
 }
 if(!pending)pending={key:w.key,p:w.p,t:time}
}
// 一个批次共用一个计数器。最后一只落准时才把整批计入连招。
function launch(a,p,multi,broken=false){
 let list=ducks.filter(d=>!d.done&&!d.job);
 if(!list.length)return;
 if(!multi)list=[a?list[0]:list.at(-1)];
 if(level===7&&(multi||list[0].i!==2-landed.length)){
 miss('顺序反了','顺序反了，全队退回！从近岸 D 开始，重、中、轻。');landed=[];batches=[];waves=[];maxBatch=0;ducks.forEach(back);return
 }
 let batch={count:list.length,left:list.length,success:0,broken};batches.push(batch);
 if(multi){burst=time;splash(-2.53,0,1.35);say('两峰合一！看三道水花。',1.66)}
 for(let [j,d] of list.entries()){
 let i=d.i,x=4.46+(level===4?0:4.2*(p-targets[i])*(multi?(team?.40:.54):1));
 Object.assign(d,{job:'jump',batch,multi,t:time+.149*j,x0:d.x,tx:abs(x-4.46)<.79?x:(x<4.46?2.85:6.06),raise:.43+.66*tilt,failed:abs(x-4.46)>=.79});
 airTimes[i]=d.t;lands[i]=undefined
 }
 sound('jump')
}
function arc(d,t){
 let u=clamp(t/.84),p=clamp((t-.84)/1.23),y=d.raise+.19,base=d.k*.41;
 return t<.84?[mix(d.x0,.01,u**1.55),y*clamp((u**1.55*2.54-.5)/2.04)]:[mix(.01,d.tx,p),mix(y,base,p)+(d.multi?2.38:1.59)*4*p*(1-p)]
}
function fly(d){
 let t=time-d.t;if(t<0)return;
 [d.x,d.y]=arc(d,t);d.pitch=t<.84?atan2(d.raise,2.04)*clamp(t*3):.42-.69*clamp((t-.84)/1.23);
 if(t<2.07)return;
 d.job='';d.pitch=0;d.y=0;
 let b=d.batch;b.left--;
 if(d.failed){
 splash(d.x,d.z,.73);miss('落垫',names[d.i]+(d.tx<4.46?'跳短了，力道再大点':'跳长了，力道再小点')+'！瞄准 '+Math.round(targets[d.i]*100)+'% 补跳。');back(d)
 }else{
 b.success++;d.done=true;d.perch=true;d.y=d.k*.42;contact(d);landed.push(d.i);
 if(level===4)order.push(d.i);else sound('shell',d.i);
 maxBatch=max(maxBatch,b.success)
 }
 if(!b.left&&b.count===b.success&&!b.broken)good(b.count===3?'三鸭齐跳':'落点命中',d.x,d.z);
 if(landed.length===3){
 if(level===4){
 practiceOrder=[...order];practiceBatch=maxBatch;team=maxBatch===3;route=team?'合浪夺旗':'分跳登台';
 if(team){phase='settle';nextAct=time+1.25;say('同跳三只！准备逆浪夺旗。',1.25);cancelInput()}else finish()
 }else finish()
 }
}
function contact(d){d.touch=time;lands[d.i]=time;splash(d.x,d.z,.94+.265*d.i,true,tint[d.i]);sound('land',d.i)}
function beginFlag(){
 phase='flag';waves=[];high=false;until=0;pending=null;flagTarget=-2*flagX[order[0]]/3.24;
 for(let d of ducks)Object.assign(d,{done:false,perch:false,a:PI,y:0,x:4.46})
}
// 旗门时差等于两岸到门的路程差除以共同波速，右浪抵门时结算。
function flagTap(k){
 let i=order[flagN],z=lanes[i],g=flagX[i];
 if(k==='D'&&runAt===null){
 runAt=time;offset=null;flagResult='';wave('startFlag',7.42,z,-1,0,7.42-g,.68,.68,{id:time});splash(7.42,z,.71);until=0
 }else if(k==='A'&&runAt!==null&&offset===null&&!flagResult){
 offset=time-runAt-flagTarget;wave('reverse',-7.42,z,1,0,g+7.42,.74,.57);splash(-7.42,z,.66)
 }
}
function judgeFlag(){
 let i=order[flagN],d=ducks[i],ok=offset!==null&&abs(offset)<=(goldMode?.155:.365);
 flagResult=ok?'夺旗':offset===null?'漏拍':offset<0?'早拍':'晚拍';
 if(ok){let points=goldMode?200:100;score+=points;best=max(score,best);save();good('夺旗 +'+points,d.x,d.z);say(names[i]+'夺旗成功！ +'+points,1.3);sound('reflect')}
 else miss(flagResult,flagResult+'！等白点进入色带，再点一次 A。');
 splash(flagX[i],d.z,ok?1.35:.73);glide(d,ok?'win':'retry',ok?-5.34:4.46,d.z,1.18)
}
function retryWater(){
 if(stageEnd||phase==='flag'&&runAt!==null&&flagResult==='夺旗')return;
 clearWater();cancelInput();pending=null;cool=0;
 if(phase==='flag'){
 
 if(flagN<3){let d=ducks[order[flagN]];d.x=4.46;d.job='';runAt=null;offset=null;flagResult='';miss('撤回冲旗','已撤回，点 D 重新冲旗。')}return
 }
 if(['relay','swap','tune','extend','settle'].includes(phase)){say('余浪散开了。',.76);return}
 miss('回池','回池中，已到位的伙伴留在原处。');for(let d of ducks)if(!d.done){d.off=d.short=d.perch=false;back(d)}
}
function extraStep(dt){
 if(level===1)practice();
 if(phase==='extend'){
 let v=smooth(clamp((time-readyAt)/1.15));for(let d of ducks){d.ox=d.x=mix(-6.1,-2.53,v);d.k=mix(.49,.61+d.i*.095,v)}
 if(v===1)phase='jump'
 }
 tilt+=((high?1:0)-tilt)*(1-exp(-10*dt));
 if(phase==='jump'&&pending&&time-pending.t>(level===8?1.06:.255+(team&&level===5?.115:0))){
 if(level===8)miss('错峰','第二拍慢了！两次 D 要在 1.06 秒内连到。');
 else{miss('错峰','浪尖早到了一点，迟到浪扑空。降坡补跳或重试。');cool=time+.88;if(pending.p>=.16)launch(pending.key==='A',pending.p,false,true)}
 pending=null
 }
 if(phase==='settle'&&time>=nextAct)beginFlag();
 if(phase==='flag'&&runAt!==null&&!flagResult){
 let i=order[flagN],d=ducks[i],g=flagX[i],l=3.24*(time-runAt);
 if(l>=2.96){d.x=max(g,7.42-l);d.job='rush'}
 }
 for(let d of ducks){
 let u=time-d.touch,i=d.i;d.bob=u<1.48?-[.176,.242,.319][i]*sin([15.5,12.7,10.6][i]*u)*exp(-[4.45,3.85,3.32][i]*u):0
 }
 if(stageEnd&&time>=stageEnd){if(level<5)resetLevel(level+1);else endShow()}
}
function moreText(){
 if(level===1){let l=lesson();return [l.goal,l.hint]}
 if(level===3){
 if(phase==='relay'){let i=relayOrder[relayDone];return ['逆序接回 · '+relayOrder.map(i=>names[i]).join(' → '),'最后出门的先回来。按住'+(i?'近门 D':'远门 A')+' 蓄四成以上接'+names[i]+'。']}
 if(gates.length===1)return ['中鸭走中门','拨回 45°，W 蓄六成送中鸭。'];
 return ['分道 · 两只各过一门','远门 39°，近门 51°。W 蓄七成，避开中间的隔板。']
 }
 if(level===6)return ['绕杯 · 轻鸭过远门','45° 会撞杯，往远岸拨到 36°，W 蓄八成。'];
 if(phase==='tune'){let i=order[lit.length];return ['按序敲壳 · '+order.map(i=>names[i][0]).join(' → '),'轮到'+names[i]+'，拨到 '+(39+6*i)+'° 再拍 W。浪抵达才会响。']}
 if(phase==='flag'){
 let i=order[flagN]??2;return ['逆浪夺旗 · '+score+' 分','E 选绿旗或金旗。点 D 出发，白点进色带时点 A 反拍。']
 }
 if(phase==='extend'||phase==='settle')return ['换场中','水花落下，下一场就要开始。'];
 if(level===8)return ['连拍 · 重 → 中 → 轻','D 在 1.06 秒内连拍两次，平均力度对准壳边数字。'];
 if(level===7)return ['按重 → 中 → 轻落壳','矮坡 D 送最重，按重、中、轻的顺序对准壳边力度。'];
 return [level===4?'选坡 · 跳进三只浮圈':'谢幕 · 三鸭登上贝壳台',high?'先松 A，马上按 D 约半秒松手。两峰平均蓄五成，横杆合浪！':level===4?'矮坡 A 送最轻，D 送最重，蓄力 ≥ 16%。按 E 升高坡试三鸭齐跳。':'A 送最轻，D 送最重。照壳边力度拍，按 E 可换坡。']
}
