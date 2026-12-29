'use strict';
(()=> {
  const {canvas,sheet,blit,at,alpha,grad,glow,seed,path,shape,line,oval,dot,box,clip,hatch,txt,starpath,spark,
  arrow,tape,strip,paper,town,cloud,waves,platform,crack,plane,flower,corner,star,sail,boat,bug,icon,hero,
  eraser,pin,target,staple,stroke,track,burst,cover,fold,D,B,L,R,Y,W,G,PI,T,sin,cos,atan2,hypot}=Ink;
  const ctx=canvas.getContext('2d'),names=['','救第一个点','弹上页眉','圆圈是门','改错带','留墨给谁','揭页','不许画直线','共用一圈'],friends=['boat',
  'star','bean','rice'],cn=['小船','星星','豆豆','米粒'],numbers='〇一二三四五六七八',prefix='comma.book.2.',modes=['main',
  'practice','replay'],direct=Number(new URLSearchParams(location.search).get('page'));
  const copy=o=>JSON.parse(JSON.stringify(o)),clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v)),ease=v=>clamp(v)**2*(3-2*clamp(v)),
  dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,u,h=0)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*u*(1-u)*h],end=p=>p.at(-1),
  length=p=>p.slice(1).reduce((l,q,i)=>l+dist(p[i],q),0);
  // 笔迹几何。沿弧长取样，折点与直段使用相同的行进速度。

  function along(p,v) {
    let d=length(p)*clamp(v);
    for(let i=1;i<p.length;i++) {
      let h=dist(p[i-1],p[i]);
      if(h&&d<=h)return mix(p[i-1],p[i],d/h);
      d-=h
    }
    return end(p)
  }

  function cross([x,y],[X,Z]){return x*Z-y*X}

  function sub(a,b){return [a[0]-b[0],a[1]-b[1]]}

  function intersect(a,b,c,d) {
    let u=sub(b,a),v=sub(d,c),w=sub(c,a),k=cross(u,v);
    if(Math.abs(k)<1e-7)return null;
    let t=cross(w,v)/k,h=cross(w,u)/k;
    return t>=-1e-7&&t<=1.0000001&&h>=-1e-7&&h<=1.0000001?t:null
  }

  function nearest([a,b],p) {
    let u=2;
    for(let i=1;i<p.length;i++) {
      let h=intersect(a,b,p[i-1],p[i]);
      if(h!==null)u=Math.min(h,u)
    }
    return u<=1.000001?mix(a,b,u):null
  }

  function inside(p,[x,y]) {
    let on=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++) {
      let [a,b]=p[i],[u,v]=p[j];
      if((b>y)!=(v>y)&&x<a+(y-b)*(u-a)/(v-b))on=!on
    }
    return on
  }

  function tangled(p,loop=false) {
    for(let i=1;i<p.length;i++)for(let j=i+2;j<p.length;j++) {
      let a=p[i-1],b=p[i],c=p[j-1],d=p[j];
      if(loop&&dist(a,p[0])<=10&&dist(d,p[0])<=10&&i<5&&j>=p.length-5)continue;
      if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0]))continue;
      if(intersect(a,b,c,d)!==null)return true;
      if(Math.abs(cross(sub(b,a),sub(d,c)))<1e-6&&Math.abs(cross(sub(b,a),sub(c,a)))<1e-6&&dist(a,c)+dist(b,c)<=dist(a,
      b)+1e-5)return true
    }
    return false
  }

  function covers(p,[x,y,r]) {
    if(!inside(p,[x,y]))return false;
    for(let i=0;i<8;i++)if(!inside(p,[x+r*.83*cos(i*PI/4),y+r*.83*sin(i*PI/4)]))return false;
    return true
  }
  // 存档只收已抬笔的动作。当前手势与存档分开，取消时无需回滚整页。
  const memory={};

  function get(k) {
    if(k in memory)return memory[k];
    try {
      return memory[k]=JSON.parse(localStorage.getItem(prefix+k))
    } catch{return null}
  }

  function put(k,v) {
    memory[k]=copy(v);
    try {
      if(v)localStorage.setItem(prefix+k,JSON.stringify(v));
      else localStorage.removeItem(prefix+k)
    } catch{}
  }
  let album=get('album');
  if(!album) {
    album={marks:[],won:false,tickets:[],mute:false};
    try {
      let old=JSON.parse(localStorage.getItem('comma.dev.1'));
      if(old?.version==='0.6.0'||old?.v==='0.6.0') {
        album.marks=[...new Set(old.marks||[])];
        if(old.save) {
          let q=old.save,m=q.all?'main':'practice';
          if(!get(m))put(m,{legacy:q,p:q.page||q.p||1,mode:m})
        }
      }
    } catch{}put('album',album)
  }
  let scene='home',s=null,paused=false,turn=null,gesture=null,mouse=null,buttons=[],clock=0,last=0,frames=0,
  bg=null,cacheKey='',note='',noteEnd=0,flash=0,cut=null,lastSound=0;
  let audio,bus,noise;
  // 音频总线只在可交互的输入后创建。

  function soundInit() {
    try {
      if(!audio) {
        audio=new AudioContext();
        bus=audio.createGain();
        bus.connect(audio.destination);
        volume();
        noise=audio.createBuffer(1,audio.sampleRate*.6,audio.sampleRate);
        let v=noise.getChannelData(0);
        for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
      }
      if(audio.state==='suspended')audio.resume()
    } catch{}
  }

  function volume(){if(bus)bus.gain.value=paused||album.mute?0:.46}

  function tone(a,b,d=.17,n=false,g=.26) {
    if(!audio||paused||album.mute)return;
    let z=audio.currentTime,v=audio.createGain(),o=n?audio.createBufferSource():audio.createOscillator(),f=o;
    if(n) {
      o.buffer=noise;
      f=audio.createBiquadFilter();
      f.type='bandpass';
      o.connect(f)
    } else o.type='triangle';
    f.frequency.setValueAtTime(a,z);
    f.frequency.exponentialRampToValueAtTime(b,z+d);
    f.connect(v);
    v.connect(bus);
    v.gain.setValueAtTime(.0001,z);
    v.gain.linearRampToValueAtTime(g,z+.009);
    v.gain.exponentialRampToValueAtTime(.0001,z+d);
    o.start();
    o.stop(z+d+.01)
  }

  function fx(k) {
    if(k==='hit') {
      tone(520,72,.36,true,1);
      tone(159,55,.33,false,.59)
    } else if(k==='lift') {
      tone(630,4550,.25,true,.78);
      tone(3200,640,.18,true)
    } else if(k==='paper')tone(4700,390,.4,true,.72);
    else if(k==='error')tone(346,97,.24);
    else if(k==='fire')tone(231,980,.3);
    else tone(620,1240)
  }

  function msg(t,bad=true){note=t;
  noteEnd=clock+2.5;
  if(bad)fx('error')}

  function save(){if(scene==='game'&&s)put(s.mode,s)}

  function load(q) {
    scene='game';
    s=copy(q);
    if(q.legacy) {
      let v=q.legacy;
      begin(q.mode,+q.p,v.route);
      s.saved=[...new Set(v.saved||v.friends||[])];
      if(v.line?.length&&Array.isArray(v.line[0]))s.line=v.line;
      save()
    }cut=null;
    cacheKey=''
  }

  function transition(fn) {
    let old=sheet(()=>blit(canvas));
    gesture=null;
    note='';
    paused=false;
    volume();
    fn();
    fx('paper');
    turn={old,t:0}
  }

  function go(where){save();
  transition(()=>{scene=where;
  s=null})}

  function phase(k,cap=s.cap,keep=false) {
    s.phase=k;
    s.t=0;
    s.cap=cap;
    if(!keep) {
      s.line=[];
      s.open=[];
      s.dent=[];
      s.hits=[];
      s.hold=[];
      s.choice=''
    }
    gesture=null;
    note='';
    cut=null;
    save()
  }
  // 主线进入新页时传入 prior。练习与重演不继承主线进度。

  function begin(mode,p,route='',prior=null,skip=false) {
    scene='game';
    s={mode,p,phase:'',t:0,clock:prior?.clock||0,route,saved:prior?.saved.slice()||[],base:prior?.saved.slice()||[],doors:[0,
    0],placed:0,lamps:0,stage:false,cap:580,clock4:0,tapeShift:0};
    if(mode==='replay'){s.base=s.saved=route==='star'?['boat','star']:['boat','bean','rice']}
    if(p===6&&!skip&&mode!=='practice'){s.stage=true;
    phase('sailRoute',784)}
    else {
      phase(['','block1','tie','sail','old','choose','tie','tie','tie'][p],[0,580,580,622,480,564,719,530,950][p]);
      if(p===4)s.line=[[181,356],[599,356]]
    }
    save()
  }

  function retry() {
    let {mode,p,route,stage,base,clock:elapsed}=s;
    begin(mode,p,p===5?'':route,{saved:base,clock:elapsed},p===6&&!stage)
  }

  function restart(){let {mode,p,route}=s;
  begin(mode,mode==='main'?1:p,mode==='replay'?route:'')}

  function mark(){if(s.mode!=='replay'&&!album.marks.includes(s.p))album.marks.push(s.p);
  put('album',album)}

  function finish(){mark();
  if(s.mode==='main'&&s.p<6){phase('done');
  return}result()}

  function result() {
    if(s.mode==='main')album.won=true;
    else if(s.mode==='replay'&&!album.tickets.includes(s.route))album.tickets.push(s.route);
    put('album',album);
    put(s.mode,null);
    scene='result';
    note='';
    gesture=null
  }
  const pins=()=>s.p===6?[[199,435],[493,435]]:[[265,474],[535,474]],middle=()=>mix(...pins(),.5),goal=()=>({2:[1003,
  271],4:[1075,244],6:[989,248],7:[941,294],8:s.first?[1094,272]:[934,273]})[s.p];

  function attack() {
    if(s.phase==='hit'||s.phase==='twin')return s.attack;
    return ({block1:[6.7,[[201,395],[842,395]]],block2:[5.4,[[1115,253],[411,395]]],defend:[6.4,[[259,225],[777,
    421]]],tie:s.p===2?[6.6,[[334,306],[334,525]]]:null})[s.phase]
  }
  const lanes=[[[309,428],[946,410]],[[470,520],[1036,482]]];

  function shot(q) {
    let m=middle(),x=clamp(m[0]-q[0],-34,158),y=clamp(q[1]-m[1],0,148),to=[m[0]+5.6*x+.85*y,m[1]-1.64*y];
    return {q:[m[0]-x,m[1]+y],to,y,ok:dist(to,goal())<66}
  }

  function projectile(v,u) {
    let [x,y]=v.to;
    return mix(middle(),v.ok?[x,y]:[clamp(x,590,828),546],u,v.ok?236:132).map((n,i)=>i?n-48*(1-ease(u*1.34/.3)):n)
  }

  function isTie(p) {
    let [a,b]=pins();
    if(dist(p[0],b)<=33)p.reverse();
    if(dist(p[0],a)>33||dist(end(p),b)>33)return false;
    p[0]=a;
    p[p.length-1]=b;
    return length(p)<=s.cap&&!tangled(p)&&(s.p!==7||p.some(q=>dist(q,[388,340])<=29))
  }

  function releaseLine(p) {
    if(p.length<2)return;
    if(length(p)+length(s.hold)>s.cap+.00001){msg('墨用完了，试着少绕一点。');
    return}
    if(s.phase==='tie') {
      if(!isTie(p)){msg(s.p===7?'要经过纸角环，再连到另一枚钉尖。':'从一枚蓝钉尖画到另一枚，别打结。');
      return}
      if(s.p===2&&tooLate(p))return;
      s.line=p;
      if(s.p!==2)phase('pull',s.cap,true);
      save();
      fx('ok')
    } else if(['block1','block2','defend'].includes(s.phase)){if(!tooLate(p)){s.line=p;
    save()}}
    else specialLine(p)
  }

  function tooLate(p) {
    let [d,ray]=attack(),f=1-(d-s.t)/2.05;
    if(f<=0)return false;
    let q=nearest(ray,p);
    if(q&&dist(q,ray[0])<f*dist(...ray)){phase(s.phase);
    msg('这里漏了一笔。');
    return true}
    return false
  }

  function recover() {
    s.dent=s.line;
    s.line=[];
    s.choice='';
    fx('lift');
    if(s.phase==='old')phase('tie',480,true);
    if(s.phase==='recover')phase(s.p===3?'boat':'exit',s.cap,true);
    save()
  }

  function step(dt) {
    let {phase:k,t,p}=s;
    s.clock+=dt;
    s.t+=dt;
    t=s.t;
    if(k==='done'&&t>1.2){transition(()=>begin('main',p+1,s.route,s));
    return}
    let a=attack();
    if(a&&k!=='hit'&&k!=='twin') {
      let [d,ray]=a,u=clamp(1-(d-t)/2.05),pt=nearest(ray,s.line);
      if(pt&&t>=d-2.05&&dist(ray[0],pt)<=dist(...ray)*u) {
        s.hits=[pt];
        s.attack=a;
        s.before=k;
        phase('hit',s.cap,true);
        fx('hit')
      } else if(t>=d){phase(k);
      msg('这里漏了一笔。')}
    } else if(k==='hit'&&t>=.94) {
      if(s.before==='block1')phase('run');
      else if(s.before==='block2')finish();
      else if(p===2)phase('hop',580,true);
      else phase('recover',622,true)
    }
    else if(k==='run'&&t>=1.32)phase('block2');
    else if(k==='hop'&&t>=.66)phase('pull',580,true);
    else if(k==='fly'&&t>=1.34){if(!s.shot.ok){phase('bounce',s.cap,true);
    fx('error')}else{fx('ok');
    land()}}
    else if(k==='bounce'&&t>=.82)phase('pull',s.cap,true);
    else extraStep(dt)
  }

  function land() {
    if(s.p===6)phase('recover',719,true);
    else if(s.p===4)transition(()=>phase('trace',1690));
    else if(s.p===8){if(!s.first){s.first=true;
    phase('pull',950,true)}else phase('pair',950)}
    else finish()
  }

  function used() {
    let p=gesture?.type==='draw'?gesture.p:s.open.length?s.open:s.line;
    return length(p)+length(s.hold)
  }

  function hint() {
    let k=s.phase,a=attack();
    if(s.line.length&&a&&k!=='hit'&&k!=='twin')return nearest(a[1],s.line)?'守住了，等它撞上来！':'点蓝色线头收回，画过灰痕中间。';
    return ({block1:'按住鼠标画一笔，穿过灰色擦道，再松手。',block2:'它从右边来了！再画一笔挡住它。',hit:'砰！这一笔，挡住了！',run:'快，跑到另一边去！',tie:s.p===7?'一笔穿过上面的纸角环，连起两枚蓝钉尖。':s.p===2?'连起两枚蓝钉尖，用这根弦挡住橡皮。':'一笔连起两枚蓝钉尖。',
    hop:'这条线还可以当弹弓！',pull:'按住弦中央往左下拉，预览点变蓝再松手。',fly:'飞起来啦！',bounce:'订书针接住了！再拉一次。',done:'这一页，写完了！'})[k]||extraHint()
  }

  function staticArt(key) {
    if(cacheKey===key)return;
    cacheKey=key;
    bg=sheet(()=> {
      blit(paper);
      let p=s.p;
      if(p===1) {
        cloud(320,252,.84);
        cloud(1010,215,1.19);
        town(116,482,1.1);
        town(639,482,.81);
        town(981,482,.94);
        platform(-5,482,1335);
        plane(1136,172,.96);
        line('M818 204Q904 93 978 181T1089 172',B,2,[9,8]);
        txt('造句',177,565,35,R);
        txt('今天，我差一点就被____了。',558,565,40,B);
        line([[136,592],[216,588]],R);
        line('M87 120Q331 222 618 112',B)
      }
      else if([2,4,6,7,8].includes(p)&&!(p===4&&['trace','walk','done'].includes(s.phase))&&!s.stage) {
        cloud(259,217,1.15);
        cloud(832,161,.65);
        town(849,375,.93);
        crack();
        platform(60,539,565);
        platform(1295,375,429,true);
        flower(1137,341);
        flower(1187,341);
        staple(704,564)
      }
      else staticExtra()
    })
  }

  function landscape() {
    let {p,phase:k,t}=s;
    staticArt(p+':'+(s.stage?'stage':(p===4&&['trace','walk','done'].includes(k))?'back':'normal'));
    blit(bg);
    if(p===1) {
      for(let i=0;i<8;i++) {
        let u=.06+.12*i;
        at(87+531*u,120+202*u-210*u*u,()=>shape([[-15,0],[15,0],[7,35]], [R,Y,L][i%3],B,2),1,.28*sin(clock*5+i))
      }
      star(738,192+sin(clock*4)*8,.73,.23*sin(clock*2));
      boat(1092,561,.79,.08*sin(clock*3));
      for(let i=0;i<2;i++)bug(1093+i*92,458-(attack()?.[0]-t<2.1?Math.abs(36*sin(clock*10)):0),.77,i,clock);
    } else if([2,4,6,7,8].includes(p)&&!(p===4&&['trace','walk','done'].includes(k))&&!s.stage) {
      if(p===2){bug(1139,289,.64,false,clock);
      bug(1222,315,.72,true,clock);
      star(1210,203,.64,sin(clock*4)*.14)}
      if(p===6)companions();
      if(p===4)machine();
      if(p===8&&s.first&&k!=='cut')bug(934,273,.84,false,clock);
      if(!['recover','exit','peel','curl','return','pair','cut','done'].includes(k))target(...goal(),clock);
      if(k==='tie'&&p===7){shape([[356,317],[412,309],[405,363]],W,B);
      ring([388,340],29)}
      if(k==='tie'&&!s.line.length){let [a,b]=pins();
      guide(p===7?[a,[388,340],b]:[a,b])}
      if(['tie','pull','fly','hit','hop','bounce','recover'].includes(k))pins().forEach(a=>pin(...a))
    } else dynamicExtra()
  }

  function guide(p,k=B,w=3){line(p,k,w,[10,10],-clock*38)}

  function ring([x,y],r,h=r,k=B){let q=new Path2D();
  q.ellipse(x,y,r,h,0,0,T);
  guide(q,k)}

  function danger() {
    let a=attack(),{t,phase:k}=s;
    if(!a)return;
    for(let i=1;i<a.length;i++) {
      let ray=a[i],[start,to]=ray,[dx,dy]=sub(to,start),angle=atan2(dy,dx),hit=k==='hit'||k==='twin'&&t>=(s.times?.[i-1]||0),
      e=k==='twin'?t-s.times[i-1]:t;
      track(ray);
      let d=a[0],u=clamp(1-(d-t)/2.05),q=hit?s.hits[i-1]:mix(start,to,u),z=hit?ease(e/.28):0;
      if(hit){let h=145*ease((e-.28)/.62);
      q=[q[0]-cos(angle)*h,q[1]-sin(angle)*h]}
      alpha(hit?1-ease((e-.28)/.62):1,()=>eraser(...q,k==='twin'?.69:.84,angle,hit,z));
      if(hit)burst(...s.hits[i-1],e,angle);
      else if(k!=='twin') {
        let x=clamp(start[0]-Math.sign(dx)*66,165,1184),y=dx===0?106:start[1]-85;
        box(x-64,y,128,12,6,W,D,2);
        box(x-63,y+1,Math.max(1,126*(1-t/d)),10,5,d-t<2.8?R:Y,null)
      }
    }
    if(k==='block1'&&!s.line.length)guide([[624,318],[624,461]]);
    if(k==='defend'&&!s.line.length)guide([[540,243],[540,413]])
  }

  function rope() {
    let {t,phase:k,p}=s,m=middle(),v=gesture?.type==='pull'?shot(gesture.q):null;
    let q=v?v.q:k==='fly'?mix(m,s.shot.q,cos(t*32)*Math.exp(-9*t)):m;
    stroke([pins()[0],q,pins()[1]]);
    if(v) {
      for(let i=1;i<=24;i++)dot(...projectile({...v,ok:true},i/24),3+i/12,v.ok?B:R);
      shape(starpath(...v.to,19),v.ok?Y:R,v.ok?B:W,2)
    }
    if(k==='pull'&&!v){ring(m,22,22,L);
    arrow(m[0]-25,m[1]+32,m[0]-83,m[1]+107,R,4,[7,9])}
    let pos=k==='fly'?projectile(s.shot,t/1.34):k==='bounce'?mix(projectile(s.shot,1),[m[0],m[1]-48],ease(t/.82),
    176):[q[0],q[1]-48];
    if(k==='fly') {
      for(let i=17;i>0;i--)alpha(1-i/18,()=>dot(...projectile(s.shot,clamp((t-i*.014)/1.34)),11-i*.54,i%3?B:R));
      if(!s.shot.ok)staple(projectile(s.shot,1)[0],565)
    }
    if(p===8)bug(...pos,.8,!!s.first,clock);
    else hero(...pos,clock,.66,k==='pull'?v?'pull':'idle':'fly')
  }

  function actors() {
    let {t,p,phase:k}=s;
    if(p===1) {
      let q=k==='run'?mix([888,395],[365,395],ease(t/1.32),135):k==='block2'||s.before==='block2'&&k==='hit'||k==='done'?[365,
      395]:[888,395];
      oval(q[0],472,59+sin(clock*5)*5,8,null,B,2);
      hero(...q,clock,.86,k==='run'?'run':k==='hit'?'ouch':'idle',q[0]>600);
      if(k==='done') {
        stamp(919,557,'好！',42)
      }
      if(k==='block1'&&t<4) {
        at(858,270,()=> {
          shape('M-140 -30H117Q145 -26 138 4Q142 31 113 29H35L22 50L17 29H-121Q-151 26 -140 -30',W,B,2.5);
          txt(t<2?'喂！我还没写完呢！':'画一线，挡一下！',0,0,26)
        },1,-.05)
      }
    } else if(['pull','fly','bounce'].includes(k))rope();
    else if(p===2&&k!=='done') {
      let q=mix([572,477],[400,426],k==='hop'?ease(t/.66):0,98);
      hero(...q,clock,.66,k==='hop'?'fly':'idle',true)
    }
    else if((p===2||p===7)&&k==='done')hero(...goal(),clock,.84);
    else actorExtra()
  }

  function play() {
    let {phase:k,t}=s;
    landscape();
    danger();
    if(s.dent.length)line(s.dent,'#468ce547',6);
    if(s.line.length&&!['pull','fly','bounce','cut','pair','ride'].includes(k)) {
      let p=s.line;
      if(['hit','twin'].includes(k))p=p.map(q=>s.hits.reduce((v,h,i)=> {
        let e=t-(k==='twin'?s.times[i]:0);
        if(e<0)return v;
        let d=36*sin(27*e)*Math.exp(-6*e)*clamp(1-dist(q,h)/100),[x,y]=sub(...s.attack[i+1].slice().reverse()),r=hypot(x,
        y);
        return [v[0]+d*x/r,v[1]+d*y/r]
      },q));
      stroke(p)
    }
    actors();
    let drawing=gesture?.type==='draw';
    if(drawing)stroke(gesture.p,used()>s.cap);
    else if(s.open.length) {
      let a=s.open[0],b=end(s.open);
      guide([a,b],R);
      dot(...a,10,R);
      dot(...b,10,R)
    }
    foreground();
    hud();
    if(['peel','curl','return'].includes(k))reveal()
  }

  function button(id,label,x,y,w,h,fn,style='ink',n=27) {
    let b={id,label,x,y,w,h,fn};
    buttons.push(b);
    let hover=mouse&&inButton(b,mouse),down=gesture?.id===id;
    at(x,y+(down?3:hover?-2:0),()=> {
      if(style==='red'||style==='start')strip(0,0,w,h);
      if(style==='start'){arrow(w/2-83,0,w/2-34,0,W,5);
      txt(label,-30,0,n,W)}
      else if(style!=='area') {
        txt(label,0,0,n,style==='red'?W:hover?R:B);
        if(style==='ink')line([[-w*.41,h*.39],[w*.4,h*.33]],hover?R:B,2.4)
      }
    },hover?1.05:1,style==='start'?-.025:0)
  }

  function inButton(b,[x,y]){return Math.abs(x-b.x)<=b.w/2&&Math.abs(y-b.y)<=b.h/2}

  function resumeB(m,x,y) {
    let q=get(m);
    if(q)button('resume-'+m,m==='main'?'续主线 · 第'+numbers[q.p]+'页':m==='practice'?'继续练习':'继续重演',x,y,m==='main'?190:154,
    44,()=>transition(()=>load(q)),'ink',24)
  }

  function stamp(x,y,t,r=23) {
    at(x,y,()=> {
      oval(0,0,r,r,null,R,3);
      oval(0,0,r-5,r-5,null,R,1.4);
      txt(t,0,1,t.length>1?r*.69:r,R)
    },1,-.22)
  }

  function home() {
    cover(clock);
    let dir=names[direct],main=get('main'),pr=get('practice');
    if(album.marks.length)stamp(490,49,''+album.marks.length);
    button('start',dir?'练习'+(direct<=6?'第'+numbers[direct]+'页':'加试'+numbers[direct-6]):main?'从头开始':'划开这一页',319,
    497,340,83,()=>transition(()=>begin(dir?'practice':'main',dir?direct:1)),'start',41);
    button('index','选页挑战',211,577,153,44,()=>go('index'));
    resumeB('main',398,570);
    resumeB('practice',207,634);
    if(album.won)replayB(pr?403:268,649)
  }

  function pause(on){if(scene!=='game')return;
  gesture=null;
  paused=on;
  save();
  volume();
  last=performance.now()}

  function mute(){album.mute=!album.mute;
  put('album',album);
  volume()}

  function hud() {
    let {p,mode}=s;
    txt(mode==='replay'?'重演':p>6?'加试'+numbers[p-6]:'第'+p+'页',119,54,32,R,'left');
    txt(s.stage?'透光纸剧场':names[p],244,51,36,B,'left');
    line('M230 79Q351 67 446 77',B,3);
    let n=Math.max(0,Math.round(s.cap-used()));
    box(546,40,216,23,10,W);
    if(n)box(549,43,n/s.cap*210,17,8,n<60?R:B,null);
    for(let i=1;i<12;i++)line([[546+i*18,41],[546+i*18,62]],W,2);
    txt(''+n,514,53,25,B);
    s.saved.forEach((v,i)=>icon(v,802+53*i,54,.4,clock));
    if(!paused) {
      button('sound',album.mute?'静音':'有声',989,52,86,48,mute,'top',25);
      button('retry','重试',1090,52,87,48,()=>transition(retry),'top',25);
      button('pause','暂停',1195,52,88,48,()=>pause(true),'top',25)
    }
    let red=note&&clock<noteEnd;
    strip(680,677,790,60,Y,0);
    tape(297,675,-.65);
    tape(1063,675,.72);
    txt(red?note:hint(),680,678,26,red?'#bc243c':D,'center',true,null,true);
    if(!turn&&!['peel','curl','return'].includes(s.phase))corner()
  }

  function overlay() {
    ctx.fillStyle='#101939a6';
    ctx.fillRect(0,0,1280,720);
    box(421,90,456,548,13,W,B,4);
    tape(649,92,-.035);
    txt('课间暂停',650,155,48);
    let replay=s.mode==='replay';
    button('continue','继续',650,244,236,63,()=>pause(false),'red',34);
    button('again','重试本页',650,332,186,52,()=>transition(retry));
    button('restart','重新开始',650,408,186,52,()=>transition(restart));
    button('select',replay?'换一场':'选页挑战',650,484,186,52,()=>go(replay?'tickets':'index'));
    button('home','回主页',650,558,186,52,()=>go('home'))
  }
  // 主指针统一入口。翻页期间不捕获，所有按钮都在同一按钮上抬起才生效。

  function down(q) {
    let b=buttons.find(b=>inButton(b,q));
    if(b){gesture={type:'button',id:b.id};
    return}
    if(scene!=='game'||paused)return;
    let {phase:k,line:p}=s;
    if(['block1','block2','tie','defend','choose','recover','old'].includes(k)&&p.length) {
      if([p[0],end(p)].some(z=>dist(z,q)<=37))recover();
      return
    }
    if(k==='pull'){if(dist(middle(),q)<=52)gesture={type:'pull',q};
    return}
    if(extraDown(q))return;
    if(!['block1','block2','tie','defend','sail','boat','choose','exit','pair','bugs','trace','sailRoute','beam',
    'left','right','together'].includes(k)||q[1]<93||q[1]>644)return;
    note='';
    let a=s.open,from=a.length&&dist(q,a[0])<=30?a.slice().reverse():a.length&&dist(q,end(a))<=30?a.slice():[q];
    gesture={type:'draw',p:from,q}
  }

  function move(q) {
    if(!gesture)return;
    let g=gesture,d=g.q?dist(q,g.q):0;
    g.q=q;
    if(g.type==='draw') {
      let a=end(g.p),l=dist(q,a);
      if(l<2||length(g.p)>s.cap+6)return;
      let n=Math.ceil(l/5);
      for(let i=1;i<=n;i++)g.p.push(mix(a,q,i/n));
      if(clock-lastSound>.038) {
        tone(Math.min(4600,1300+l*62),730,.084,true,.29);
        lastSound=clock
      }
    }
    else if(g.type==='pull'&&d>1&&clock-lastSound>.057) {
      tone(180+shot(q).y*3,240+shot(q).y*3,.1,false,.065);
      lastSound=clock
    }
    else extraMove(g,q)
  }

  function up(q) {
    if(!gesture)return;
    move(q);
    let g=gesture;
    gesture=null;
    if(!g)return;
    if(g.type==='button'){let b=buttons.find(b=>b.id===g.id&&inButton(b,q));
    if(b)b.fn();
    return}
    if(g.type==='draw') {
      if(g.p.length>1&&dist(end(g.p),q)<2) {
        let a=g.p.at(-2);
        if(dist(a,q)<=5)g.p[g.p.length-1]=q;
        else g.p.push(q)
      }releaseLine(g.p);
      return
    }
    if(g.type==='pull'){let v=shot(q);
    if(v.y>=22){s.shot=v;
    phase('fly',s.cap,true);
    fx('fire')}return}
    extraUp(g,q)
  }

  function point(e) {
    let b=canvas.getBoundingClientRect();
    return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]
  }
  let pointer=null;
  canvas.onpointerdown=e=> {
    if(e.button||!e.isPrimary||turn||pointer!==null)return;
    mouse=point(e);
    pointer=e.pointerId;
    canvas.setPointerCapture(pointer);
    down(mouse);
    if(gesture) {
      if(gesture.type!=='button')note='';
      soundInit()
    }
  };
  canvas.onpointermove=e=>{if(e.isPrimary){mouse=point(e);
  if(e.pointerId===pointer)move(mouse)}};
  canvas.onpointerleave=()=>{if(pointer===null)mouse=null};
  canvas.onpointerup=e=>{if(e.pointerId!==pointer)return;
  pointer=null;
  if(!turn)up(mouse=point(e))};
  canvas.onpointercancel=()=>{pointer=null;
  gesture=null};
  window.addEventListener('keydown',e=> {
    if(turn||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    let k=e.key.toLowerCase();
    if(scene==='home'&&k==='enter') {
      soundInit();
      buttons.find(b=>b.id==='start')?.fn()
    } else if(k==='m')mute();
    else if(scene==='game') {
      if(k==='escape')pause(!paused);
      if(k==='r')transition(retry)
    }
  });

  function blur(){pointer=null;
  gesture=null;
  mouse=null;
  pause(true);
  last=0}
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=> {
    if(document.hidden)blur();
    last=0
  });
  window.addEventListener('pagehide',save);

  function frame(ms) {
    let dt=last?clamp((ms-last)/1000,0,.075):0;
    last=ms;
    frames++;
    if(!paused&&!document.hidden) {
      clock+=dt;
      if(turn) {
        turn.t+=dt;
        if(turn.t>=.59)turn=null
      } else if(scene==='game')step(dt)
    }
    buttons=[];
    if(scene==='game')play();
    else{blit(paper);
    if(scene==='home')home();
    else menus()}
    if(paused){buttons=[];
    overlay()}
    if(turn){let u=ease(turn.t/.59);
    fold(turn.old,[1280-2655*u,720-1650*u-174*sin(PI*u)]);
    }
    else if(mouse)at(...mouse,()=> {
      shape([[0,0],[3,-16],[21,-39],[30,-31],[11,-8]],Y,D,2);
      shape([[0,0],[3,-16],[11,-8]],W,D,2);
      dot(0,0,3,B);
      line([[21,-37],[28,-31]],R,6)
    });
    requestAnimationFrame(frame)
  }
  window.readGame=()=>copy({version:'2.0.0',scene,mode:s?.mode||scene,buttons:buttons.map(({fn,...b})=>b),
  page:s?.p||0,phase:scene==='result'?'result':s?.phase||scene,time:s?.t,elapsed:s?.clock,ink:s?Math.max(0,
  Math.round(s.cap-used())):0,trajectory:gesture?.p||s?.line,preview:gesture?.type==='pull'?shot(gesture.q):null,
  collision:s?.hits,branch:s?.route,stage:s?.stage,node:paths[s?.phase]||null,trace:s?.open||[],records:album.tickets,
  stickers:s?.placed,saved:s?.saved,marks:album.marks,frames,paused,turn:!!turn,album,state:s,feedback:clock<noteEnd?note:'',
  saves:Object.fromEntries(modes.map(k=> {
    let q=get(k);
    return [k,q&&{page:q.p,phase:q.phase,time:q.t,route:q.route,placed:q.placed,held:q.hold?.length,saved:q.saved,
    ink:q.cap-length(q.line||[])-length(q.hold||[])-length(q.open||[])}]
  })),response:s?response():null});
  requestAnimationFrame(frame);
  // 目录、戏票与各模式结算

  function replayB(x,y){button('theater','纸剧场重演',x,y,195,48,()=>go('tickets'),'red',25)}

  function menus() {
    if(scene==='result'){ending(true);
    return}
    if(scene==='tickets'){tickets();
    return}
    txt('选页挑战',153,83,56,B,'left');
    line('M134 122Q289 111 393 119',R,4);
    txt('单页练习会保留主线进度。',643,87,27);
    if(album.won)replayB(1030,102);
    else txt('完整揭开主线结局，解锁纸剧场重演',1012,101,22,R);
    for(let i=1;i<=8;i++) {
      let x=i%2?378:924,y=206+113*Math.floor((i-1)/2),id='page'+i,on=mouse&&Math.abs(mouse[0]-x)<236&&Math.abs(mouse[1]-y)<45;
      at(x,y+(gesture?.id===id?3:0),()=> {
        box(-238,-42,476,86,6,'#704f301f',null);
        box(-240,-46,476,86,6,on?'#ffe796':i>6?'#fff1bb':'#fffbee',B,2.4);
        txt(i>6?'加试'+numbers[i-6]:'第'+i+'页',-166,0,26,R);
        txt(names[i],-92,-1,33,B,'left');
        if(album.marks.includes(i))stamp(183,-1,'过',27);
        else arrow(158,1,197,1,B,3)
      },on?1.03:1,i%2?-.012:.014);
      button(id,names[i],x,y,488,91,()=>transition(()=>begin('practice',i)),'area')
    }
    button('home','回主页',215,651,150,48,()=>go('home'));
    button('start','从头连玩',441,651,192,56,()=>transition(()=>begin('main',1)),'red');
    resumeB('main',702,651);
    resumeB('practice',979,651);
    corner()
  }

  function tickets() {
    txt('纸剧场 · 重演',651,88,55,B);
    for(let i=0;i<2;i++) {
      let x=i?925:402,id=i?'bugs':'star',on=mouse&&Math.abs(mouse[0]-x)<228&&Math.abs(mouse[1]-371)<170;
      at(x,371+(gesture?.id===id?4:on?-9:0),()=> {
        let q=box(-228,-170,456,340,16,grad(0,-170,0,170,...(i?['#4e1a40','#a12f45','#581630']:['#14183c','#484380',
        '#201740'])),D,4);
        for(let h of [12,18])box(-228+h,-170+h,456-2*h,340-2*h,7,null,Y,1.8);
        for(let j of [-1,1])oval(228*j,0,19,20,'#fff6db',Y,2);
        let r=seed(37);
        for(let j=0;j<38;j++)spark(r()*372-186,r()*163-120,r()*5+2,Y);
        line([[-206,87],[206,87]],Y,2,[9,9]);
        txt(i?'双虫拉门':'星星引路',0,-111,37,Y);
        let t=clock;
        if(!i) {
          glow(0,-3,109,'#ffd25683');
          star(0,-7+sin(t*4)*6,1.41,.13*sin(t*3))
        } else {
          line('M-99 6Q-35 96 88 -17',Y,5);
          bug(-91,6+6*sin(t*5),1.32,false,t);
          bug(86,-14+6*cos(t*5),1.36,true,t)
        }
        txt('撕 票 入 场   →',0,121,24,W);
        if(album.tickets.includes(id))stamp(153,44,'谢幕',38)
      },on?1.023:1,i?.03:-.03);
      button(id,i?'双虫拉门':'星星引路',x,371,456,340,()=>transition(()=>begin('replay',6,id)),'area')
    }
    button('home','回主页',320,622,158,52,()=>go('home'));
    resumeB('replay',653,622);
    button('index','选页挑战',995,622,174,52,()=>go('index'));
    corner()
  }

  function badge(id,x,y,r=62,on=true,pulse=false,t=clock) {
    at(x,y,()=> {
      if(pulse) {
        glow(0,0,r*1.7,'#ffcf5e88');
        oval(0,0,r+8+3*sin(t*6),r+8+3*sin(t*6),null,Y,4);
        spark(r,-r*.74,12)
      }
      if(on) {
        oval(5,9,r+1,r,'#34243e46',null);
        oval(0,0,r,r,'#fffef5',B,4);
        oval(0,0,r-7,r-7,null,'#a8c5e2',1.3)
      } else ring([0,0],r,r,'#6781aa');
      alpha(on?1:.14,()=>icon(id,0,id==='boat'?9:0,r/(id==='boat'?81:67),t,.06*sin(t*3+x)))
    })
  }

  function practiceReward() {
    let double=s.p===8;
    let list=double?['bean','rice']:s.saved.length?s.saved:['hero'];
    list.forEach((id,i)=> {
      let x=662+280*(i-(list.length-1)/2);
      at(x,347,()=> {
        glow(0,0,151,'#ffce598c');
        shape(starpath(0,4,121,32,.93),D,null);
        shape(starpath(0,0,121,32,.93),grad(0,-125,0,120,'#fff296',Y,'#dc8833'),D,3);
        oval(0,0,99,99,W,B,3);
        oval(0,0,92,92,null,G,2);
        if(id==='hero')hero(0,-5,clock,.92,'run');
        else icon(id,0,9,1.2,clock,.05*sin(clock*3));
        stamp(77,65,double?'金':id==='hero'?'过':'获救',33)
      },1,i?.08:-.06)
    });
    for(let j=0;j<8;j++)spark(661+(j%2?1:-1)*(160+125*(list.length-1)+53*cos(j*2)),347+sin(3+j*2)*105,13+4*sin(clock*4+j),
    G)
  }

  function ending(active) {
    blit(paper);
    town(105,715,1.22);
    town(721,730,1.47);
    cloud(261,140,.75);
    cloud(1126,186,.8);
    let replay=s.mode==='replay',single=s.mode==='practice'&&s.p!==6,st=s.route==='star',title=replay?(st?'星星引路':'双虫拉门')+' · 谢幕':single?names[s.p]+' · 完成':'下一页，给我们留点空。';
    txt(single?(s.p<=6?'第'+s.p+'页':'加试'+numbers[s.p-6])+'   练习印记':'语文练习本   /   伙伴贴纸',666,72,29,R);
    at(665,156,()=>{txt(title,0,0,57,B);
    line('M-292 48 Q-30 32 267 39',R,4)},1,-.035);
    if(single)practiceReward();
    else friends.forEach((id,i)=> {
      let x=264+264*i,ok=s.saved.includes(id);
      at(x,353,()=> {
        box(-107,-112,214,237,9,'#fff9e891','#ad9c7b',1.5);
        tape(1,-108,-.087);
        badge(id,0,-14,76,ok);
        txt(cn[i]+(ok?'':' · 留空'),0,92,26,ok?B:'#938676');
        if(ok)stamp(69,39,'获救',32)
      },1,.03*sin(i*9+2))
    });
    let msg=single?(s.p===8?'两只小虫，一圈带走。豆豆和米粒都贴上了金边！':s.p===7?'拐个弯，一样能飞到页眉！':'这一笔，留在第'+numbers[s.p]+'张练习纸上。'):st?'星星照亮了暗线。豆豆、米粒，我们会回来接你们。':s.route==='bugs'?'豆豆和米粒合力拉开了门。星星还在上一页，替我们守着夜空。':'一个逗号，也能给下一页留下开头。';
    txt(msg,660,534,28);
    if(!active)return;
    if(replay) {
      button('again','再演一次',251,637,181,54,()=>transition(restart),'red');
      button('swap','换一场',521,637,159,55,()=>go('tickets'))
    }
    else{button('restart','重新开始',246,637,193,56,()=>transition(restart),'red');
    if(album.won)replayB(807,637)}
    button('index','选页挑战',replay?807:520,637,188,54,()=>go('index'));
    button('home','回主页',1084,637,149,54,()=>go('home'));
    corner()
  }

  function staticExtra() {
    if(s.stage){stageSet();
    return}
    if(s.p===3) {
      cloud(278,178,.83);
      cloud(901,244,.92);
      town(281,473,1.2);
      waves(472);
      platform(63,448,291);
      shape([[1092,200],[439,120],[423,337]],'#ffdd5661',null);
      at(1096,468,()=> {
        let q=shape([[-61,0],[-31,-236],[31,-236],[61,0]],W,B);
        clip(q,()=> {
          for(let i=0;i<3;i++)line([[-65,-41-77*i],[63,-6-77*i]],R,34)
        });
        hatch(q,24,-232,31,236,B);
        box(-42,-283,84,52,3,Y);
        shape([[-55,-284],[0,-335],[55,-284]],R);
        box(-57,-237,114,12,2,B);
        box(-14,-47,28,47,3,D);
        for(let i=0;i<3;i++)dot(0,-84-i*54,7,B)
      });
      glow(1095,213,79,'#ffcf55bb')
    } else if(s.p===4) {
      ctx.fillStyle='#739ae832';
      ctx.fillRect(67,0,1213,720);
      at(1280,0,()=>alpha(.54,()=> {
        town(26,607,1.4);
        town(666,603,1.24);
        txt('今天，我差一点就被____了。',593,335,52,B)
      }),-1,0,1);
      for(let [x,y] of obstacles()){box(x-93,y-47,186,94,8,'#ed445121',R,3);
      eraser(x+75,y,.66,0,false,0,true)}
    } else if(s.p===5) {
      cloud(1062,150,.69);
      town(100,581,1.06);
      town(673,586,1.24);
      waves(589);
      txt('只剩一张贴纸了。',175,173,42,B,'left');
      txt('“要是能把这一页也带走就好了。”',167,232,26,B,'left');
      line('M171 202Q334 189 496 197',R,3);
      lanes.forEach(track)
    }
  }

  function companions() {
    line([[135,172],[227,232],[310,151],[428,222],[543,154]],B,2,[6,9]);
    for(let q of [[135,172],[227,232],[310,151],[428,222],[543,154]])spark(...q,11,G);
    if(s.saved.includes('star')){glow(310,151,75,'#ffcc53bf');
    star(310,154+sin(clock*3)*6,.81)}
    if(s.saved.includes('bean'))for(let i=0;i<2;i++)bug(239+126*i+44*sin(clock*3+i),204+34*cos(clock*4+i),.73,
    i,clock)
    if(s.saved.includes('boat'))boat(179,588,.7,.09*sin(clock*4))
  }

  function gate(x,y) {
    at(x,y,()=> {
      for(let [r,k] of [[54,B],[43,W]])shape('M-'+r+' 64V0a'+r+' '+r+' 0 0 1 '+2*r+' 0V64Z',k,D,3);
      arrow(-26,6,24,6,R,7)
    })
  }

  function machine() {
    let x=85+36*s.clock4,y=s.phase==='old'?356:356+118*ease(s.tapeShift/.39);
    line([[83,y],[x,y]],'#fffefe',34);
    at(x,y,()=> {
      shape('M0 0L-125 9Q-184 0 -167 -71Q-151 -117 -89 -91L-7 -23Z','#6bbcf2cf',B,4);
      line('M-157 -9L-4 -6 -68 -67',W,6);
      for(let [i,j,r] of [[-120,-49,38],[-55,-32,22]])at(i,j,()=> {
        oval(0,0,r,r,'#d7eef8');
        for(let n=0;n<8;n++)line([[0,0],[r*cos(n*PI/4),r*sin(n*PI/4)]],B,3);
        dot(0,0,8,Y)
      },1,x/r);
      box(-18,-16,22,21,4,R)
    })
  }

  function mini() {
    let [x,y]=s.phase==='exit'?[806,249]:s.p===5?[1050,209]:s.phase==='boat'?[1009,425]:[757,235];
    return [x+23*sin(s.clock*1.75),y+47*sin(s.clock*2.4)]
  }

  function miniDraw(){let [x,y]=mini();
  eraser(x+59,y,.52,0,false,0,true)}

  function dynamicExtra() {
    let k=s.phase;
    if(s.stage){stageMoving();
    return}
    if(s.p===3){if(k==='sail'){ring([576,235],67);
    miniDraw();
    sail(576,235)}
    if(k!=='cut'||s.after!=='boat'){if(k!=='done')boat(828,425,1,.05*sin(clock*4),k!=='sail'&&k!=='cut')}
    if(k==='boat'){ring([828,425],84);
    miniDraw()}}
    if(s.p===4)nodes();
    if(s.p===5) {
      if(k==='choose') {
        txt('星星',860,126,22,B);
        txt('豆豆',996,364,21,B);
        txt('米粒',1099,535,21,B);
        miniDraw();
        if(!s.choice) {
          ring([868,214],64);
          guide([[676,370],[676,555]])
        }
        eraser(309,428,.69,-.028);
        eraser(470,520,.69,-.067)
      }
      if(!(k==='cut'&&s.after==='star')&&!s.saved.includes('star'))star(868,214,.93,.13*sin(clock*2))
      if(k!=='cut'||s.after!=='bugs') {
        if(!s.saved.includes('bean')) {
          bug(990,410,.82,false,clock);
          bug(1080,482,.82,true,clock)
        }
      }
      if(k==='bugs')ring([1035,446],105,84)
    }
  }

  function actorExtra() {
    let {p,phase:k}=s;
    if(s.stage){stageActors();
    return}
    if(p===3)hero(226,385,clock,.69,k==='hit'?'ouch':'idle');
    if(p===4) {
      if(['walk','trace','done'].includes(k)) {
        let pos=k==='walk'?along(s.line,s.t/2.45):k==='done'?[1099,256]:[194,374];
        hero(pos[0],pos[1]-45,clock,.5,k==='walk'?'run':'idle');
        boat(1165,276,.73)
      } else hero(568,475,clock,.66,'idle',true)
    }
    if(p===5) {
      hero(565,282,clock,.6,k==='twin'?'ouch':'idle',s.choice!=='star');
      if(k==='done') {
        let st=s.route==='star';
        at(st?917:838,st?326:288,()=> {
          strip(0,0,336,50,W);
          txt(st?'“别忘了我们俩的名字！”':'“我在这里，给你们照路。”',0,0,24,B)
        },1,-.055)
      }
    }
    if(p===6) {
      if(k==='tie')hero(535,475,clock,.65,'idle',true);
      else {
        hero(1150,312,clock,.69,'idle',true);
        if(k!=='cut')gate(989,248);
        if(k==='exit') {
          ring([989,248],74);
          miniDraw()
        }
      }
    }
    if(p===7)hero(570,476,clock,.66,'idle',true)
    if(p===8) {
      if(k==='pull'&&!s.first)bug(174,500,.81,true,clock);
      if(k==='tie') {
        bug(329,401,.83,false,clock);
        bug(466,400,.79,true,clock)
      }
      if(['pair','done'].includes(k)) {
        bug(1094,272,.83,true,clock);
        if(k==='pair')ring([1014,272],141,83);
        else {
          stamp(1047,197,'金',35);
          glow(1014,273,147,'#ffe568aa')
        }
      }
    }
  }

  function extraHint() {
    if(s.stage)return stageHint();
    if(s.open.length)return '还差一点！按住红色断头，接到另一头。';
    return ({sail:'绕着黄帆画一个完整的圈，把它贴到小船上。',defend:'画一线，挡住冲向小船的橡皮。',recover:'点蓝色线头，把刚才那一笔的墨收回来。',boat:'一圈带走小船，别把橡皮也圈进来。',
    old:'白带机来了！点旧线的蓝头，收回墨水。',trace:'一笔走过 1、2、3、4，避开红框，别打结。',walk:'我沿着你画的路跑！',choose:s.choice?'点红纸条决定，或点蓝头收回再选。':'圈住星星，或用一笔穿过下方两道灰痕。',
    twin:'别怕，豆豆、米粒！',bugs:'一笔圈住豆豆和米粒，一只也别落下。',cut:'带上这一笔，出发！',exit:'圈住拱门，避开左边的小橡皮。',peel:'按住右下纸角，往左上方揭开这一页。',
    return:'再往左上多揭一点。',curl:'下一页，给我们留点空。',pair:'用同一个圈，带走两只小虫。'})[s.phase]||''
  }
  const paths={trace:[[194,374],[461,216],[801,482],[1099,256]],sailRoute:[[318,486],[515,330],[704,490]],beam:[[475,
  443],[638,281],[788,406],[968,248]],left:[[817,354],[615,224],[384,431]],right:[[894,354],[1053,206],[1128,
  468]]};
  const obs={trace:[[592,461],[772,214]],sailRoute:[[517,483]],beam:[[637,429],[804,243]],left:[[606,365]],right:[[1010,
  363]],together:[[536,445],[1029,420]]};

  function obstacles(){return obs[s.phase]||[]}

  function onPath(){return s.hold.concat(gesture?.type==='draw'?gesture.p:s.line)}

  function badZone(p) {
    return obstacles().some(a=>p.some(q=>s.phase==='trace'?Math.abs(q[0]-a[0])<=93&&Math.abs(q[1]-a[1])<=47:dist(q,
    a)<=56))
  }

  function reached(p,list=paths[s.phase]) {
    let i=0;
    if(!list)return 0;
    for(let q of p)if(i<list.length&&dist(q,list[i])<=(s.phase==='trace'?32:i?42:55))i++;
    return i
  }

  function nodes() {
    let list=paths[s.phase];
    if(!list)return;
    let i=reached(onPath());
    if(s.hold.length)i=Math.max(i,2);
    if(!s.stage){guide(list);
    if(s.phase==='trace')plane(935,159,.78)}
    list.forEach(([x,y],j)=> {
      let on=j<i,lit=s.hold.length&&!gesture?j===1:j===i;
      if(lit)glow(x,y,52+6*sin(clock*6),'#ffdf5cda');
      oval(x,y,24,24,s.stage?on?Y:D:on?B:Y,s.stage?Y:B,3);
      txt(''+(j+1),x,y,24,s.stage?on?D:W:on?W:B)
    })
  }
  // 滑轮锁定后仅替换第二笔，重新验证完整的路径。

  function validateRoute(p) {
    let k=s.phase,list=paths[k],rope=k==='left'||k==='right',from=s.hold.length?1:0;
    if(dist(p[0],list[from])>(k==='trace'?32:55))return msg('从发光的起点落笔。');
    if(from)p[0]=list[1];
    let full=s.hold.concat(p.slice(from));
    if(badZone(full))return msg(k==='trace'?'碰到橡皮了，绕开红框。':'墨怪沾到了笔尖，再绕远一点。');
    if(tangled(full))return msg('线打结了，再来一笔。');
    if(rope&&!from&&dist(end(p),list[1])<=42) {
      if(dist(end(p),list[1])>1)p.push(list[1]);
      else p[p.length-1]=list[1];
      if(length(p)+dist(list[1],list[2])>s.cap||tangled(p)||badZone(p))return msg('留点墨，再把绳扣上。');
      s.hold=p;
      s.lock=s.clock;
      fx('ok');
      save();
      return
    }
    if(reached(full)!==list.length||dist(end(full),end(list))>(k==='trace'?32:42)||length(full)>s.cap)return msg('按顺序经过每个亮环，停在最后一环。');
    s.line=full;
    s.hold=[];
    s.job=k;
    phase(k==='trace'?'walk':'ride',s.cap,true);
    fx('ok')
  }

  function aimList(k) {
    return ({sail:[[576,235,45]],boat:[[828,425,57]],choose:[[868,214,43]],exit:[[989,248,47]],bugs:[[990,410,
    35],[1080,482,35]],pair:[[934,273,35],[1094,272,35]],together:[[695,458,50],[852,455,45]]})[k]
  }

  function specialLine(p) {
    let k=s.phase;
    if(paths[k])return validateRoute(p);
    let targets=aimList(k);
    if(!targets)return;
    s.open=[];
    if(k==='choose') {
      let hits=lanes.map(a=>nearest(a,p));
      if(hits.every(q=>q&&q[0]>=495&&q[0]<=925)&&!tangled(p)) {
        s.hits=hits;
        s.line=p;
        s.choice='bugs';
        save();
        return
      }
    }
    if(k==='together'&&(badZone(p)||dist(p[0],end(p))<=10&&obstacles().some(q=>inside(p,q))))return msg('碰到墨怪了，只要再画这个圈。');
    let danger=['sail','boat','choose','exit'].includes(k),[x,y]=mini();
    if(danger&&p.some(([a,b])=>Math.abs(a-x)<=58&&Math.abs(b-y)<=28)) {
      flash=clock+.55;
      msg('连橡皮也擦进去了！');
      save();
      return
    }
    if(dist(p[0],end(p))>10){s.open=p;
    msg('还没闭合，从红色断头接着画。');
    save();
    return}
    if(dist(p[0],end(p))>.001)p.push(p[0]);
    else p[p.length-1]=p[0];
    if(length(p)>s.cap)return msg('闭合还差一点墨，圈小一些。');
    if(tangled(p,true))return msg('这个圈打结了，重新画吧。');
    if(danger&&inside(p,[x,y])){flash=clock+.55;
    msg('不能把橡皮一起带走。');
    save();
    return}
    if(!targets.every(a=>covers(p,a))) {
      if(k==='pair'){s.line=pins();
      phase('pull',950,true);
      msg('漏了一只，米粒再跳一次！');
      return}
      return msg(k==='together'?'船和逗号要在同一个圈里。':'再宽一点，把伙伴完整圈住。')
    }
    s.line=p;
    if(k==='choose'){s.choice='star';
    save();
    fx('ok')}else lift(k)
  }

  function confirmChoice() {
    s.route=s.choice;
    if(s.choice==='star')lift('star');
    else {
      s.attack=[2.05,...lanes];
      s.times=s.hits.map((p,i)=>2.05*dist(lanes[i][0],p)/dist(...lanes[i]));
      s.struck=0;
      phase('twin',564,true)
    }
  }

  function lift(k){s.after=k;
  phase('cut',s.cap,true);
  fx('lift')}
  // 按原笔迹的包围盒裁下贴纸，在这次飞行动画内复用。

  function buildCut() {
    let p=s.line,xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x=Math.min(...xs)-6,y=Math.min(...ys)-6,w=Math.max(...xs)-x+6,
    h=Math.max(...ys)-y+6;
    let image=sheet(()=>at(-x,-y,()=> {
      shape(p,'white',B,7);
      clip(p,()=> {
        alpha(.27,()=>blit(paper));
        let k=s.after;
        if(k==='together'){boat(695,458,.87);
        hero(852,455,clock,.63)}
        else if(k==='exit')gate(989,248);
        else if(k==='pair'||k==='bugs')aimList(k).forEach(([a,b],i)=>bug(a,b,.81,i,clock));
        else {let [a,b]=aimList(k==='star'?'choose':k)[0];
        icon(k,a,b,.95,clock)}
      });
      line(p,B,4)
    }),w,h);
    return {image,w,h,pos:[x+w/2,y+h/2]}
  }

  function drawCut() {
    if(!cut)cut=buildCut();
    let {image,w,h,pos}=cut,u=ease((s.t-.18)/.93),k=s.after,to=({sail:[852,405],exit:[1126,563],together:[855,
    355],pair:[1014,270]})[k]||[802+53*s.saved.length,54],z=({sail:.64,together:.62,pair:.88})[k]||.23;
    at(...mix(pos,to,u,89),c=> {
      c.shadowColor='#2a183978';
      c.shadowOffsetY=10;
      c.shadowBlur=15;
      blit(image,-w/2,-h/2)
    },1-(1-z)*u,.26*sin(u*PI))
  }

  function rescue(...q){s.saved=[...new Set([...s.saved,...q])]}

  function afterCut() {
    switch(s.after) {
      case 'sail':phase('defend',622);
      break;
      case 'exit':phase('peel');
      break;
      case 'together':phase('curtain',1010);
      break;
      case 'star':rescue('star');
      finish();
      break;
      case 'boat':rescue('boat');
      finish();
      break;
      default:rescue('bean','rice');
      finish()
    }
    fx('ok');
    save()
  }

  function extraStep(dt) {
    let {p,phase:k,t}=s;
    if(p===4&&['old','tie','pull'].includes(k)) {
      s.clock4=(s.clock4||0)+dt;
      s.tapeShift=(s.tapeShift||0)+(k==='old'?0:dt);
      if(85+36*s.clock4>=(k==='old'?316:400)){retry();
      msg('白带抹掉了这一笔，快一点！');
      return}
    }
    if(k==='walk'&&t>=2.45)finish();
    if(k==='twin') {
      s.times.forEach((v,i)=> {
        if(t>=v&&!(s.struck&(1<<i))) {
          s.struck|=1<<i;
          fx('hit')
        }
      });
      if(t>Math.max(...s.times)+.94)phase('bugs',814)
    }
    if(k==='cut'&&t>=1.11)afterCut();
    if(k==='return'&&t>=.28)phase('peel');
    if(k==='curl'&&t>=.88){mark();
    result()}
    if(s.stage)stageStep(dt)
  }

  function cornerQ(){return [1126+sin(clock*3)*5,563+cos(clock*4)*4]}

  function extraDown(q) {
    let k=s.phase;
    if(k==='peel') {
      if(q[0]>1060&&q[1]>493)gesture={type:'peel',start:q,init:cornerQ(),lift:cornerQ(),q};
      return true
    }
    if(s.stage)return stageDown(q);
    return false
  }

  function extraMove(g,q) {
    if(g.type==='peel') {
      g.lift=mix(g.init,[Math.min(1244,q[0]),Math.min(684,q[1])],ease(dist(q,g.start)/125));
      if(clock-lastSound>.055) {
        tone(2320,610,.099,true,.15);
        lastSound=clock
      }
    }
    if(g.type==='light')lightMove(q)
  }

  function extraUp(g,q) {
    if(g.type==='peel'){s.lift=g.lift;
    phase(g.lift[0]<938&&g.lift[1]<508?'curl':'return');
    fx('paper')}
    if(g.type==='paste')paste(q)
    if(g.type==='light'){s.light=q;
    save()}
  }

  function foreground() {
    let k=s.phase;
    if(s.choice&&k==='choose'&&!paused)button('choice',s.choice==='star'?'带走星星':'护住两只',863,322,221,58,confirmChoice,
    'red',31);
    if(k==='cut')drawCut();
    if(clock<flash)alpha((flash-clock)*2,()=>shape([[1116,0],[1280,0],[1280,176],[1192,78],[1205,66]],R,null));
    if(s.stage)stageFront();
  }

  function reveal() {
    let old=sheet(()=>blit(canvas));
    ending(false);
    let q=s.phase==='curl'?mix(s.lift,[-1390,-875],ease(s.t/.88)):s.phase==='return'?mix(s.lift,cornerQ(),1-(1-clamp(s.t/.28))**3):gesture?.lift||cornerQ();
    fold(old,q)
  }
  // 透光纸剧场
  const stageRect=[[63,96],[1280,96],[1280,640],[63,640]],gold='#ffd16b',aqua='#89e4e9',lampPts=[[451,214],[618,
  298],[837,205]];

  function stageSet() {
    clip(stageRect,c=> {
      c.fillStyle=grad(0,96,0,640,'#181A45','#32366E','#81548A','#F79B78','#663978');
      c.fillRect(63,96,1217,544);
      glow(855,359,412,'#ffc175aa');
      let r=seed(343);
      for(let i=0;i<9600;i++)dot(63+r()*1217,96+r()*544,.22+r()*.91,'#ffd8a81b');
      for(let i=0;i<100;i++)spark(68+r()*1200,109+r()*355,1+r()*5,i%4?W:gold);
      glow(313,225,136,'#ffde669f');
      at(313,225,()=> {
        let m=shape('M12 -74 A75 75 0 1 0 72 21 A63 63 0 0 1 12 -74',grad(0,-74,0,74,'#fffdae',Y,'#fa982e'),W,3);
        hatch(m,-74,41,149,35,'#bf7028',6);
        line('M-59 2q8 11 16 0M-30 11q7 10 15 0M-43 21q4 8 10 4',D,3);
        oval(-54,19,7,3,'#ff9383',null)
      });
      for(let x of [176,395,546,727,1020,1156]) {
        let y=151+r()*110;
        line([[x,96],[x,y]],gold,1.5);
        shape(starpath(x,y,16),Y,'#ffefa4',1.6)
      }
      for(let i=0;i<3;i++) {
        let y=343+i*67,p=[[50,652]];
        for(let j=-1;j<11;j++) {
          let x=j*130+i*36;
          p.push([x,y],[x+65,y-32-r()*43])
        }p.push([1450,652]);
        let q=shape(p,['#604780','#403567','#22285a'][i],'#9881ad',2);
        hatch(q,55,y-48,1230,62,'#19173755',6);
        for(let j=0;j<7;j++) {
          let x=102+r()*1135;
          box(x,y-34,39,58,0,'#27234f',null);
          shape([[x-5,y-34],[x+19,y-86],[x+43,y-34]],'#15183f','#917da3',1.5);
          for(let h=0;h<3;h++)box(x+5+h*11,y-21,6,15,1,gold,null)
        }
      }
      for(let y=532;y<=662;y+=25) {
        let p='M-90 '+y;
        for(let i=0;i<16;i++)p+='q48 -34 96 0';
        shape(p+'V681H-90Z',grad(0,y-15,0,y+21,'#304e83','#151834'),aqua,2)
      }
    })
  }

  function velvet() {
    for(let i=0;i<2;i++)at(i?1280:63,96,()=> {
      let p=shape('M-3 -1H132Q129 136 45 270Q71 373 89 584H-5Z',grad(0,0,115,0,'#411435','#a02c49','#781733','#e34147',
      '#641538'),gold,4);
      clip(p,()=> {
        for(let j=0;j<6;j++)line('M'+(j*22)+' -4Q'+(j*19)+' 188 '+(j*7)+' 271 L'+(j*18)+' 581','#410f3388',7)
      });
      line([[0,285],[45,270]],gold,9);
      shape(starpath(37,273,21),Y,'#a14d32',2)
    },i?-1:1,0,1)
    for(let j=0;j<8;j++)at(63+j*153,96,()=> {
      shape('M0 -6Q71 76 153 -6V-11H0Z',grad(0,-2,0,41,'#550e32','#be3147','#731732'),gold,3);
      dot(76,40,6,gold)
    })
  }

  function door(open) {
    at(855,497,()=> {
      let arch='M-146 0V-177A146 146 0 0 1 146 -177V0Z';
      at(9,10,()=>shape(arch,'#160e34',D,14));
      glow(0,-120,284,'#ffe580b8');
      shape(arch,grad(0,-318,0,0,'#ff922e','#fff4ab','#ffbb44'),gold,10);
      clip(arch,()=> {
        at(0,-147,()=> {
          for(let j=0;j<12;j++)at(0,0,()=>shape([[0,0],[240,-25],[240,24]],'#fffbe178',null),1,j*PI/6)
        },1,clock*.1);
        for(let i=0;i<13;i++)spark(sin(i*47)*118,-25-i*20,4+sin(clock*5+i)*3,'white')
      });
      for(let j=0;j<2;j++)at((j?1:-1)*146*open[j],0,()=> {
        let poly=[[0,-330],[146,-330],[146,1],[0,1]];
        clip(arch,()=>clip(poly,()=> {
          for(let i=0;i<5;i++) {
            let x=i*30;
            box(x,-328,30,328,0,grad(x,0,x+30,0,'#7d1237','#ce3b46','#f86648','#96233c'),null);
            line([[x+6,-329],[x+6,-1]],'#ffe15b45',1.6)
          }
          shape(arch,null,gold,12);
          line([[3,-331],[3,0]],gold,8);
          for(let h of [-223,-47]) {
            line([[13,h],[145,h]],'#76243a',11);
            line([[13,h],[145,h]],gold,5);
            for(let i=20;i<145;i+=31)dot(i,h,4,Y)
          }
          shape(starpath(75,-255,24,5,.52),gold,'#7b2838',2);
          oval(38,-143,16,19,'#a64834',Y,4);
          dot(38,-143,9,Y)
        }))
      },j?1:-1,0,1)
      for(let i=0;i<3;i++)box(-172-i*18,i*15,344+i*36,17,4,'#9e2940',gold,3)
    })
  }

  function monster([x,y],bad=false) {
    at(x,y,()=> {
      oval(0,0,56,56,bad?'#ee3e5466':'#f9787824','#ff656a',3);
      shape(starpath(0,0,49,11,.71,clock*.22),'#11132f','#4169a7',2);
      for(let j of [-14,14]) {
        line([[j-6,-9],[j+6,5]],'#ff786e',5);
        line([[j+6,-9],[j-6,5]],'#ff786e',5)
      }
      line('M-12 18Q0 9 12 18',W,2.7)
    },1,.13*sin(clock*4+x))
  }

  function response() {
    let k=s.phase,p=onPath(),bad=badZone(p),i=reached(p),job=k==='ride'?s.job:k,doors=s.doors.slice(),u=clamp(s.t/(job==='sailRoute'?2.06:1.48));
    if(k==='ride') {
      if(job==='beam')doors=[ease(u),ease(u)];
      if(job==='left'||job==='right')doors[+(job==='right')]=ease(u)
    }
    let q=gesture?.type==='draw'?end(gesture.p):null;
    return {job,bad,next:i,warning:bad&&k==='sailRoute',wake:i>=2||k==='ride',marker:q&&dist(p[0],q)>65?q:null,
    doors,u,locked:!!s.hold.length,light:gesture?.type==='light'?gesture.q:s.light,lamps:s.lamps,placed:s.placed}
  }

  function stageMoving() {
    let v=response();
    clip(stageRect,()=> {
      door(v.doors);
      if(s.phase==='ride') {
        alpha(.73,()=>{line(s.line,D,8);
        line(s.line,v.job==='left'?'#ff7679':v.job==='sailRoute'?aqua:gold,4)});
        for(let i=0;i<5;i++)spark(...along(s.line,clamp(v.u-.025*i)),6-i,W)
      }
      if(s.phase==='curtain'||s.phase==='bow')return;
      if(s.phase==='beam'||s.phase==='light'||s.phase==='shine')lightArt(v);
      if(s.route==='star'&&['together','cut'].includes(s.phase)) {
        glow(666,183,119,'#fbc84fc2');
        star(666,183,.79,.14*sin(clock*4))
      }
      if(s.phase==='together')ring([773,449],164,95,aqua);
      if(s.phase==='sailRoute'||s.phase==='ride'&&s.job==='sailRoute')guide(paths.sailRoute,'#95eaff',2.6);
      if(s.phase==='beam')guide(paths.beam,'#ffda656b',2.5);
      obstacles().forEach(q=>monster(q,v.bad));
      if(v.job==='right'||s.route==='bugs'&&['together','cut'].includes(s.phase))bugRope('left',v,true);
      if(v.job==='left'||v.job==='right')bugRope(v.job,v,false);
      if(s.route==='bugs'&&['together','cut'].includes(s.phase))bugRope('right',v,true)
    })
  }

  function bugRope(job,v,done) {
    let right=job==='right',k=right?Y:'#ff6559',pts=paths[job],wheel=pts[1],handle=[pts[0][0]+(right?1:-1)*146*v.doors[+right],354],q=done?pts[2]:s.phase==='ride'?along(s.line,
    v.u):s.hold.length?wheel:pts[0];
    if(!done&&gesture?.type==='draw')q=mix(q,gesture.q,.12);
    if(done&&v.job==='right'&&gesture)q=[q[0],q[1]-24*Math.abs(sin(clock*10))];
    if(!done&&s.hold.length) {
      line(s.hold,D,9);
      line(s.hold,k,6);
      if(s.clock-s.lock<.75)for(let i=0;i<12;i++)spark(wheel[0]+cos(i*2.4)*64*(s.clock-s.lock),wheel[1]+sin(i*2.4)*64*(s.clock-s.lock),
      5)
    }
    if(done||s.phase==='ride'){line([handle,wheel,q],D,9);
    line([handle,wheel,q],k,5)}
    else guide(s.hold.length?pts.slice(1):pts,k,2.4);
    oval(...wheel,30,30,null,k,5);
    bug(q[0],q[1]-24,.82,right,clock,.16*sin(clock*4))
  }

  function lightArt(v) {
    let k=s.phase,p=s.light||[295,270],source=k==='light'?v.light||p:k==='shine'?mix(p,[666,183],ease(s.t/.65),
    27):[666,183];
    let aim=k==='beam'?v.bad&&gesture?gesture.q:paths.beam[Math.min(v.next,3)]:lampPts[Math.min(2,s.lamps)],color=v.bad?'#ff655c':gold;
    if(k==='light'||k==='beam') {
      if(k==='light')line([lampPts[s.lamps-1]||[295,270],source],'#fff4ac82',4);
      let [a,b]=sub(aim,source),d=hypot(a,b)||1;
      shape([source,[aim[0]-36*b/d,aim[1]+36*a/d],[aim[0]+36*b/d,aim[1]-36*a/d]],grad(...source,...aim,color+'11',
      color+'88'),null);
      ring(aim,35+3*sin(clock*5),35+3*sin(clock*5),color)
    }
    if(k==='light')lampPts.forEach(([x,y],i)=> {
      oval(x,y,19,19,i<s.lamps?Y:D,gold,3);
      spark(x,y,12,i<s.lamps?D:W)
    });
    glow(...source,80,'#ffe169ba');
    star(...source,.83,sin(clock*4)*.14)
  }

  function stageActors() {
    let k=s.phase,v=response(),job=v.job;
    clip(stageRect,()=> {
      if(['curtain','bow'].includes(k)){curtain();
      return}
      if(job==='sailRoute'&&['sailRoute','ride'].includes(k)) {
        let ride=k==='ride',u=v.u,q=ride?along(s.line,u):[318,486],a=0;
        if(ride) {
          let [x,y]=sub(along(s.line,u+.045),along(s.line,u-.045));
          a=clamp(atan2(y,x)*.36,-.33,.33);
          q=mix(q,[695,458],ease((u-.87)/.13));
          if(u>.72)spark(692,393,20*sin((u-.72)*10))
        }
        else if(gesture?.type==='draw')a=clamp((gesture.q[1]-486)*.002,-.33,.33)
        if(v.wake)for(let i=0;i<4;i++)at(q[0]-51-17*i,q[1]+20+sin(clock*8+i)*6,()=>line('M-17 2Q-6 12 6 0',aqua,
        4));
        boat(...q,1.02,a);
        let heroQ=ride?mix([q[0]-20,q[1]-38],[852,455],ease((u-.7)/.3),91):[q[0]-24,q[1]-38];
        hero(...heroQ,clock,.45,ride?'fly':'idle');
        if(v.warning)at(q[0]-60,q[1],()=> {
          line([[0,0],[0,-106]],W,3);
          shape([[0,-106],[-47,-90],[0,-73]],R,W,2)
        },1,.14*sin(clock*12))
      } else if(k!=='cut') {
        let low=k==='beam'||k==='ride'&&job==='beam';
        boat(low?737:695,low?503:458,.87,.04*sin(clock*4));
        hero(low?880:852,low?503:455,clock,.63)
      }
      velvet();
      nodes();
      if(v.marker&&k==='sailRoute'){let [x,y]=v.marker;
      shape([[x-12,y-39],[x+12,y-39],[x,y-17]],v.bad?R:aqua,W,2)}
    })
  }

  function stageFront(){if(s.phase==='light'&&gesture?.type==='light')spark(...gesture.q,12,W)}

  function cue() {
    return s.route==='star'?[['boat',[810,398],[174,329]],['star',[934,235],[548,205]]]:[['boat',[810,398],[174,
    329]],['bean',[747,234],[527,186]],['rice',[983,246],[356,203]]]
  }

  function curtain() {
    let u=s.phase==='bow'?ease(s.t/1.18):0,x=s.phase==='bow'?640+753*u:640*ease(s.t/.49),p=[[48,96]];
    for(let i=0;i<=32;i++)p.push([x+10*sin(2.7*i),96+17*i]);
    p.push([48,640]);
    velvet();
    at(12,0,()=>shape(p,'#14122680',null));
    clip(p,()=> {
      blit(paper);
      alpha(.63,()=> {
        town(111,581,1.21);
        cloud(414,376);
        plane(186,161,.82)
      });
      line('M95 589Q281 564 642 593',B,3)
    });
    hero(...mix([1004,449],[585,487],u,125),clock,.77,u?'fly':'idle',true);
    cue().forEach(([id,a,b],i)=> {
      if(i>=s.placed) {
        alpha(.35,()=>badge(id,...b,62));
        ring(b,63,63,B)
      }
      let q=i<s.placed?b:i===s.placed&&gesture?.type==='paste'?gesture.q:a;
      badge(id,...q,62,true,i===s.placed)
    })
  }

  function stageDown(q) {
    let k=s.phase;
    if(k==='light'){if(dist(s.light||[295,270],q)<=65)gesture={type:'light',q};
    return true}
    if(k==='curtain'){if(dist(cue()[s.placed][1],q)<=74)gesture={type:'paste',q};
    return true}
    if(s.hold.length&&dist(paths[k][0],q)<48){s.hold=[];
    fx('lift');
    save();
    return true}
    if(paths[k]&&dist(q,paths[k][s.hold.length?1:0])>55){msg('请从发光的编号点起笔。');
    return true}
    return false
  }

  function paste(q) {
    if(dist(q,cue()[s.placed][2])<=72) {
      s.placed++;
      fx('ok');
      if(s.placed===cue().length)phase('bow');
      save()
    } else msg('贴在左边相同的虚影上。')
  }

  function lightMove(q) {
    if(s.phase!=='light')return;
    if(dist(q,lampPts[s.lamps])<=54) {
      s.lamps++;
      s.light=q;
      fx('ok');
      if(s.lamps===3)phase('shine');
      save()
    }
  }

  function stageStep() {
    let {phase:k,t,job}=s;
    if(k==='ride'&&t>=(job==='sailRoute'?2.06:1.48)) {
      if(job==='sailRoute')phase(s.route==='star'?'light':'left',s.route==='star'?784:796);
      else if(job==='left'){s.doors[0]=1;
      phase('right',796)}
      else{s.doors=[1,1];
      phase('together',1010)}fx('ok')
    }
    if(k==='shine'&&t>=.65)phase('beam',965);
    if(k==='bow'&&t>=1.18){if(s.mode==='main')transition(()=>begin('main',6,s.route,s,true));
    else result()}
  }

  function stageHint() {
    let k=s.phase;
    if(s.open.length)return '按住红色断头，把最后的圈接起来。';
    if(s.hold.length)return '从滑轮接着拉到 3。点原来的门把手可以收绳。';
    return ({sailRoute:'从船上的 1 出发，画过 2 到 3，绕开墨怪。',ride:s.job==='sailRoute'?'沿着你的航线，靠岸啦！':'绳子绷紧了，门正在打开。',left:'从豆豆画过 2 号滑轮，拉到 3。也可以在滑轮松手。',
    right:'轮到米粒！从 1 经滑轮拉到 3，避开墨怪。',together:'一笔圈住小船和逗号，一起穿过门。',cut:'从一个圈里，一起飞过去！',light:'按住星星，依次滑过三个发光的暗扣。',
    shine:'嘘，星星找到藏着的路了。',beam:'跟着星光，从 1 画到 4，绕开两团墨怪。',curtain:'拖动亮起的'+(cn[friends.indexOf(cue()[s.placed]?.[0])]||'贴纸')+'，贴到左边的虚影上。',
    bow:'谢幕啦！我们在下一页等你。'})[k]||''
  }
})();
