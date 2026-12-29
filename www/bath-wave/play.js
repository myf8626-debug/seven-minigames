"use strict";
let frozenAt=0,audio,bus,mute=false,drag=null,input=null,locked=0,enterAt=0,pausedFrom='',resumable=false,last=0,intervals=[],prevPlay=0,shownChain=-1,viewStamp='',lastSize='',held=new Set();
function volume(){if(bus)bus.gain.setTargetAtTime(mute?0:mode==='play'||mode==='enter'?.54:.079,audio.currentTime,.021)}
function unlockAudio(){
 try{if(!audio){audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination);volume()}if(audio.state==='suspended')audio.resume()}catch{}
}
function tone(a,b,d,g=.17,delay=0,type='sine'){
 let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay;o.type=type;
 o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.007);v.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(v);v.connect(bus);o.start(t);o.stop(t+d+.01)
}
function sound(type,i=0){
 if(!audio||mute)return;
 if(type==='click')tone(546,235,.123,.23,0,'triangle');
 if(type==='slap'){tone(245-80*i,66,.17+.13*i,.29);for(let j=0;j<6;j++)tone(380+j*67,777+91*j,.086,.065,j*.019)}
 if(type==='reflect'){tone(580,1250,.143);tone(720,1640,.192,.17,.088)}
 if(type==='miss')tone(310,97,.39,.23,0,'triangle');
 if(type==='jump')tone(182,755,.46,.274);
 if(type==='shell'){let f=[915,681,447][i];for(let k of [1,.5,1.62])tone(f*k,f*k,.75,k===1?.27:.109)}
 if(type==='land'){tone(177-22*i,72-11*i,.27+.057*i,.353);tone(371-54*i,823-98*i,.119,.17,.048)}
 if(type==='chain')tone(790+83*i,1290+77*i,.166,.157,.068)
}
const pad=n=>String(n).padStart(2,'0'),duration=()=>pad(Math.floor(clock/60))+'′'+pad(Math.floor(clock%60))+'″';
const setText=(e,t)=>{if(e.textContent!==t)e.textContent=t},html=(e,t)=>{if(e.dataset.src!==t){e.innerHTML=t;e.dataset.src=t}};
function changeMode(next){
 mode=next;cancelInput();prevPlay=0;last=performance.now();volume();viewStamp='';
 for(let [id,show] of Object.entries({hud:next==='play',cover:next==='cover'||next==='enter',modal:next==='pause'||next==='select',photo:next==='end'}))$(id).hidden=!show;
 $('cover').className=next==='enter'?'entering':''
}
function home(){
 if(mode==='pause'){selected=level;frozenAt=time}
 changeMode('cover');
 $('cover').innerHTML='<div id="rack">'+[...'浴缸造浪局'].map(c=>'<i>'+c+'</i>').join('')+'</div><button id="valve">'+Array.from({length:8},(_,i)=>'<i style="transform:rotate('+i*45+'deg)"></i>').join('')+'<span>开水<br>试浪</span></button><div id="episode">↵　'+pad(selected)+'　'+titles[selected-1]+'</div><div id="slogan">拔塞前，送三只发条鸭登上贝壳台！</div><div id="coverActions">'+(resumable?'<button class="sun" id="resume">继续 · '+titles[level-1]+'</button>':'')+'<button id="choose">选关与印记　'+marks.length+'/8</button></div>';
 $('valve').onclick=enter;$('choose').onclick=select;if($('resume'))$('resume').onclick=resume
}
function enter(){
 if(mode!=='cover')return;
 resumable=false;newGame(selected);intervals=[];changeMode('enter');enterAt=performance.now();sound('click')
}
function enterPlay(delay=0){changeMode('play');locked=performance.now()+delay;resumable=true;positionCamera();layout()}
function pause(){
 if(mode!=='play')return;
 changeMode('pause');
 let [g,h]=instructions();if(level!==1&&time<until)h=message;
 panel('休息一下　·　'+titles[level-1],'<p>'+g+'</p><p>'+h+'</p><small>连续成功两次就连招，失误或回池会中断。最高 '+longest+' 连<br>R 回池　 V 换镜　 M 声音　 P / Esc 继续</small>',
 [['继续',resume],['重试本段',()=>{miss('重试本段');resetLevel(level);enterPlay()}],['从头重开',()=>restart(1)],['选关',select],['回主页',home],[mute?'开启声音':'静音',()=>{toggleMute();changeMode('play');pause()}]])
}
function toggleMute(){mute=!mute;volume()}
function resume(){if(mode==='cover')time=frozenAt;enterPlay(40)}
function restart(n){selected=n;newGame(n);intervals=[];enterPlay(100)}
function panel(title,body,items){
 $('modal').innerHTML='<div class="sheet"><h2>'+title+'</h2>'+body+'<div class="buttons"></div></div>';
 let row=$('modal').querySelector('.buttons');
 items.forEach(([title,fn,style],i)=>{let b=document.createElement('button');b.innerHTML=title;b.className=style??(i?'':'sun');b.onclick=fn;row.append(b)})
}
function select(){
 pausedFrom=mode;changeMode('select');
 panel('选关与印记　'+marks.length+' / 8','<p>主线 01 – 05　·　独立加演 06 – 08</p><small>★ 已完成　　逆浪夺旗最高 '+best+' 分</small>',
 [...titles.map((s,i)=>['<b>'+(marks.includes(i+1)?'★ ':pad(i+1)+' ')+'</b>'+s,()=>{selected=i+1;home()},selected===i+1?'active':'']),['返回',closeSelect]])
}
function closeSelect(){
 if(pausedFrom==='pause'){changeMode('play');pause()}
 else if(pausedFrom==='end')endShow();else home()
}
function finalOrder(){return level===6?[0]:landed}
function endShow(){
 resumable=false;changeMode('end');clearWater();positionCamera();
 $('photo').innerHTML='<header>'+ (route||'分跳登台')+(score?'　·　夺旗 '+score+' 分':'')+'</header><h1>'+(maxBatch===3?'同跳三只！':level===6?'漂亮的弯道！':'压轴的小鸭也到了。')+'</h1>'+
 finalOrder().map((i,j)=>'<em style="background:#'+scarf[i].toString(16)+';left:'+screen(level===6?0:(j-1)*4.06,.96)[0]+'px;top:67%">'+(j+1)+'　'+names[i]+'</em>').join('')+
 '<p style="top:74.5%">'+(level===6?'绕过蓝杯，轻鸭到岸':'落壳　'+landed.map(i=>names[i]).join(' → ')+'　·　最多同跳 '+maxBatch+' 只')+'</p><p style="top:81%">'+duration()+'　'+shots+' 拍　最长连招 ×'+longest+'　★ '+titles[level-1]+' 印记</p><footer><button class="sun" id="again">再演一次</button><button id="levels">选关</button><button id="exit">回主页</button></footer>';
 $('again').onclick=()=>restart(level>5?level:1);$('levels').onclick=select;$('exit').onclick=home
}
function positionCamera(){
 if(mode==='cover'||mode==='enter'){
 let u=mode==='cover'?0:smooth(clamp((performance.now()-enterAt)/960));
 camera(...[-.324,1.29,.537,.545,16.4,11.8].map((v,i)=>mix(v,[.155,.84,.5,.505,17.7,10.4][i],u)))
 }else if(mode==='end')camera(0,.664,.5,.489,15.15,8.99);
 else camera(...(alternate?[-.34,.99,.5,.505,17.7,11.5]:[.155,.84,.5,.505,17.7,10.4]))
}
function canAct(){return mode==='play'&&performance.now()>=locked&&!stageEnd}
function view(){if(mode==='play'){alternate=!alternate;positionCamera();layout()}}
$('view').onclick=view;$('pause').onclick=pause;
function spotList(){
 let list=taps();
 if(angles.length&&!stageEnd&&phase!=='swap')list.push(['dial',hinge,level===5?2.45:2.04,'拨皂 '+angles[gear]+'° ↔']);
 if((phase==='jump'&&level!==8||phase==='flag')&&!stageEnd)list.push(['lift',phase==='flag'?0:.55,phase==='flag'?3.29:3.03,phase==='flag'?(goldMode?'金旗':'绿旗')+' E ⇄':(high?'高坡':'矮坡')+' E ⇅']);
 return list
}
function setPos(e,x,z,y){
 let [a,b]=screen(x,z,y),l=e.offsetWidth/2+5,h=e.offsetHeight/2+6;
 e.style.left=clamp(a,l,W-l)+'px';e.style.top=clamp(b,h,H-h)+'px'
}
function layout(){
 let [goal,hint]=instructions(),guide=level===1?lesson():null;
 html($('goal'),'<b>'+pad(level)+'　'+titles[level-1]+'</b>'+goal);
 setText($('readout'),duration()+'　 '+shots+' 拍　 '+(phase==='tune'?lit.length+' / 3 唤醒':phase==='flag'?flagN+' / 3 夺旗':phase==='relay'?relayDone+' / 2 接回':(level===1?+(phase==='home') :ducks.filter(d=>d.done).length)+' 就位'));
 let show=!guide&&time<until;
 setText($('broadcast'),show?message:hint);$('broadcast').className=(show?warn:guide?.alert)?'bad':'';
 let c=$('chain'),short=time-chainAt<2.45;c.hidden=!combo&&!short;
 if(shownChain!==chainAt){shownChain=chainAt;c.animate([{transform:'scale(.93)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],325)}
 c.className=!combo?'red':combo<2?'':combo<5?'mint':'gold';
 setText(c,!combo?'断连 · '+chainLabel:combo===1?'再成功一次就连招':'连招 ×'+combo+(short?' · '+chainLabel:''));
 let list=spotList(),stamp=JSON.stringify([W,H,level,phase,alternate,list,lit,order,landed,ducks.map(d=>d.done)]);
 if(stamp!==viewStamp){
 viewStamp=stamp;$('spots').replaceChildren();$('labels').replaceChildren();
 for(let [key,x,z,title] of list){
 let b=document.createElement('button');b.id='tap'+key;b.dataset.key=key;b.textContent=b.dataset.text=(key.length===1?key+' ':'')+title;
 if(key.length>1)b.className='dial';$('spots').append(b);setPos(b,x,z,key==='dial'?.12:.38)
 }
 if([5,7,8].includes(level)&&!stageEnd&&phase!=='extend'){
 for(let i=0;i<3;i++){
 let b=document.createElement('span'),tune=phase==='tune',done=tune?lit.includes(i):ducks[i].done,active=tune&&i===order[lit.length];
 b.className=done?'lit':active?'active':'';
 b.textContent=(done?'★ ':active?'▶ ':'')+names[i][0]+' '+(tune?39+i*6+'°':Math.round(targets[i]*100)+'%');
 $('labels').append(b);setPos(b,tune?5.98:6.86,lanes[i],.29)
 }}
 }
 if(phase==='jump'&&level!==4)for(let [i,b] of [...$('labels').children].entries())b.hidden=ducks[i].x>5.48;
 for(let [key] of list){
 let b=$('tap'+key),p=input?.key===key?power():null;setText(b,p===null?b.dataset.text:key+' '+Math.round(p*100)+'%');b.style.setProperty('--p',(p||0)*100+'%')
 }
 let gauge=$('gauge');gauge.hidden=phase!=='flag'||!!stageEnd;
 if(!gauge.hidden){
 let w=goldMode?.155:.365;
 html(gauge,'<strong>'+names[order[flagN]]+' · '+(goldMode?200:100)+' 分</strong><div><i style="left:'+(flagTarget-w)*100/2.62+'%;width:'+w*200/2.62+'%;background:'+(goldMode?'#ffcc40':'#1cdf89')+'"></i><b></b></div>');
 gauge.querySelector('b').style.left=100*clamp((runAt===null?0:time-runAt)/2.62)+'%'
 }
}
function cancelInput(){input=drag=null}
function power(){return clamp((performance.now()-input.t)/1020)}
function press(key,id,z){
 if(!canAct()||input||!taps().some(t=>t[0]===key))return;
 if(phase==='flag'){shoot(key,key==='D'?.68:.57);return}
 input={id,key,t:performance.now(),z}
}
function release(id){
 if(input?.id===id){let {key,z}=input,p=power();input=null;if(canAct())shoot(key,p,z)}
}
function pointer(e){
 if(e.button!==0)return;unlockAudio();
 if(!canAct()||drag)return;
 let id=e.pointerId,key=e.target.dataset.key,X=e.clientX,Y=e.clientY,[x,z]=world(X,Y,.38);
 if(!key&&e.target!==canvas)return;
 if(e.target===canvas){
 if(level===1&&abs(x)>6.74&&abs(z)<2.85){press(x<0?'A':'D',id,clamp(z,-2.34,2.34));return}
 if(angles.length&&hypot(x-hinge,z)<1.6)key='dial';
 if(phase==='jump'){let [tx,tz]=world(X,Y,.58+.66*tilt);if(abs(tx)<.87&&abs(tz)<2.83)key='lift'}
 }
 if(key==='dial'||key==='lift')drag={id,key,X,Y,base:gear,high};else if(key)press(key,id)
}
function moveDrag(e,end){
 if(!canAct()||drag?.id!==e.pointerId)return;
 let {key,X,Y,base}=drag,x=e.clientX-X,y=e.clientY-Y,l=hypot(x,y);
 if(key==='dial'){
 if(l<7){if(end)turn(1)}
 else {let n=clamp(base+Math.round((y+.55*x)/max(20,.6*S)),0,angles.length-1);if(n!==gear)turn(n-gear)}
 }else if(end&&(e.target.dataset.key==='lift'&&l<8||abs(y)>8&&high!==(y<0)))changeRamp();
 if(end)drag=null
}
addEventListener('pointerdown',pointer);
addEventListener('pointermove',e=>moveDrag(e,false));
addEventListener('pointerup',e=>{moveDrag(e,true);release(e.pointerId)});
addEventListener('pointercancel',cancelInput);
addEventListener('keydown',e=>{
 let k=e.code;if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(k==='Space'||k==='Enter'||k.startsWith('Arrow'))e.preventDefault();
 if(e.repeat||held.has(k))return;held.add(k);unlockAudio();
 if(k==='KeyM'){toggleMute();if(mode==='play')say(mute?'声音已关':'声音已开',1);if(mode==='pause'){changeMode('play');pause()}return}
 if(mode==='cover'&&k==='Enter'){enter();return}
 if(k==='Escape'||k==='KeyP'){if(mode==='select')closeSelect();else if(mode==='play')pause();else if(mode==='pause')resume();return}
 if(!canAct())return;
 if(k==='KeyV')view();if(k==='KeyR')retryWater();if(k==='KeyE')changeRamp();
 if(k==='ArrowRight'||k==='ArrowLeft')turn(k==='ArrowRight'?1:-1);
 if(['KeyA','KeyD','KeyW','Space'].includes(k))press(k==='Space'?(phase==='home'?'D':taps()[0]?.[0]):k[3],k)
});
addEventListener('keyup',e=>{held.delete(e.code);release(e.code)});
function loseFocus(){held.clear();cancelInput();pause()}
addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
addEventListener('resize',()=>{positionCamera();if(mode==='play')layout();if(mode==='end')endShow()});
function frame(now){
 requestAnimationFrame(frame);
 let raw=now-last;if(raw<15)return;last=now;
 if(mode==='pause'||mode==='select')return;
 if(mode==='enter'&&now-enterAt>=960){start=time;enterPlay(240);if(document.hidden)pause();return}
 let dt=min(.18,raw/1000);
 if(mode==='play'){
 if(prevPlay){intervals.push(now-prevPlay);if(intervals.length>360)intervals.shift()}prevPlay=now;
 while(dt>0&&mode==='play'){let s=min(dt,.008);step(s);dt-=s}
 }else time+=dt;
 positionCamera();if(mode==='play')layout();scene()
}
// 取实际绘制间隔。物理步进的 0.18 秒上限不参与帧率统计。
function frameStats(){
 let a=intervals.slice().sort((a,b)=>a-b),n=a.length;
 return {samples:n,hz:n?1000*n/a.reduce((a,b)=>a+b,0):0,p95ms:a[Math.ceil(.95*n)-1]||0,over50:a.filter(t=>t>50).length}
}
window.bathState=()=>{
 let stats=frameStats(),playing=mode==='play'||mode==='pause',points={};
 if(playing)for(let [key] of spotList()){
 let b=$('tap'+key);if(b)points[key]={x:parseFloat(b.style.left),y:parseFloat(b.style.top)}
 }
 return structuredClone({version:'1.0',mode,level:mode==='cover'?selected:level,selected,phase,time:clock,canAct:!!canAct(),shots,muted:mute,alternate,points,
 ducks:ducks.map(d=>({i:d.i,x:d.x,z:d.z,y:d.y,vx:d.vx,vz:d.vz,job:d.job,returning:d.job==='return',airborne:d.job==='jump'&&time-d.t>.84,done:d.done,bob:d.bob,sinceTouch:time-d.touch})),
 waves:waves.map(w=>({type:w.type,x:w.x+w.s*w.dx,z:w.z+w.s*w.dz,s:w.s,dx:w.dx,dz:w.dz,p:w.p,deg:w.deg})),angle:angles.length?angle:null,gear:angles[gear]??null,high,route,order,gateOrder:seq,relayOrder,relayDone,lit,landed,maxBatch,marks,
 flagStage:phase==='flag',score,best,flagN,flagTarget,offset,flagResult,flagTime:runAt===null?null:time-runAt,goldMode,
 lesson:level===1&&ducks.length?lesson():null,combo,longest,breaks,chainLabel,rings:rings.length,frameStats:stats,fps:stats.hz,charging:input?power():null,message:$('broadcast').textContent})
};
window.render_game_to_text=()=>JSON.stringify(window.bathState());
function linkedLevel(){return clamp(parseInt(location.hash.slice(1)||new URLSearchParams(location.search).get('level'))||1,1,8)}
addEventListener('hashchange',()=>{
 if(mode==='play'||mode==='pause'){frozenAt=time;resumable=true;changeMode('cover')}
 selected=linkedLevel();home()
});
selected=level=linkedLevel();
home();positionCamera();requestAnimationFrame(frame)
