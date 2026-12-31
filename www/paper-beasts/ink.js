'use strict'
const cv=document.querySelector('canvas'),N='#172752',B='#244996',L='#56A3EF',R='#ED4451',Y='#FFDA65',W='#FFF9E8',O='#d79132',T='#168c84',V='#7654ac',colors=['#ffad56','#80dbc1','#ff8073','#bd9bea','#79baff','#ffdd60']
let c=cv.getContext('2d'),time=0,mouse=[-90,-90],drag=null,buttons=[],modal='',paused=false,turn=null,scene='cover',mode='',page=0,S={},lab={},notice='',ttl=0
const {sin,cos,PI,hypot,abs,min,max,atan2,round,sqrt}=Math,TAU=PI*2,cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>cl(t)**2*(3-2*cl(t)),lerp=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)],D=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),near=(p,x,y,r)=>D(p,[x,y])<=r+.00001,clone=x=>JSON.parse(JSON.stringify(x)),last=a=>a[a.length-1],seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
function setup(){c.setTransform(1.5,0,0,1.5,0,0);c.lineCap=c.lineJoin='round'}
setup()
function save(x=0,y=0,r=0,s=1,h=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,h)}
function end(){c.restore()}
function alpha(a,fn){save();c.globalAlpha*=a;fn();end()}
function grad(x,y,a,b,...cols){let g=c.createLinearGradient(x,y,a,b);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function glow(x,y,r,col='#ffdb67'){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');oval(x,y,r,r,g)}
function path(p){if(p instanceof Path2D)return p;if(typeof p==='string')return new Path2D(p);let q=new Path2D();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));return q}
function paint(p,f,b,w=2){let q=path(p);if(f){c.fillStyle=f;c.fill(q)}if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke(q)}return q}
function line(p,b=N,w=2,d=null,off=0){if(d){c.setLineDash(d);c.lineDashOffset=off}let q=paint(p,null,b,w);if(d)c.setLineDash([]);return q}
function poly(p,f,b=N,w=2){let q=path(p);q.closePath();return paint(q,f,b,w)}
function box(x,y,w,h,f,b=null,l=2,r=0){let q=new Path2D();q.roundRect(x,y,w,h,r);return paint(q,f,b,l)}
function oval(x,y,a,h=a,f=W,b=null,l=2,r=0){let q=new Path2D();q.ellipse(x,y,abs(a),abs(h),r,0,TAU);return paint(q,f,b,l)}
function dot(x,y,r,f=N,b,w){oval(x,y,r,r,f,b,w)}
function txt(v,x,y,size=20,col=N,font=''){c.font='bold '+size+'px '+(font==='pen'?'"STXingkai","KaiTi",':'')+'"Microsoft YaHei","KaiTi",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(String(v),x,y+1)}
function clip(p,fn){save();c.clip(path(p));fn();end()}
function hatch(q,x,y,w,h,col='#17275266',step=5){clip(q,()=>{let a=new Path2D;for(let i=x-h;i<x+w;i+=step){a.moveTo(i,y+h);a.lineTo(i+h,y)}line(a,col,1)})}
function sticker(p,f,w=2.7){let q=path(p);q.closePath();save(3,6);paint(q,'#29204e46','#29204e46',w+5);end();paint(q,f,W,w+6);paint(q,f,N,w);return q}
function sketch(p,f,w=2.5){let q=poly(p,f,N,w);save(1.8,-1.2);line(q,'#24499680',.9);end();return q}
function tape(x,y,r=0,w=80){save(x,y,r);box(-w/2,-11,w,23,'#f4cb69a8');line([[-w/2,-8],[w/2,-8]],'#fffbcdad',2);end()}
function sheet(x,y,w,h,f=W){box(x+5,y+8,w,h,'#17275244',null,0,9);box(x,y,w,h,f,N,2.4,9);for(let i=y+44;i<y+h;i+=34)line([[x+1,i],[x+w-1,i]],'#24499616',1);tape(x+55,y+3,-.12);tape(x+w-50,y+5,.14)}
function sparkle(x,y,r=8,col=Y){save(x,y);poly([[0,-r],[r*.24,-2],[r,0],[2,2],[0,r],[-2,2],[-r,0],[-2,-2]],col,N,1.2);end()}
function arcPt(a,b,t,h=0){let p=lerp(a,b,t);p[1]-=4*t*(1-t)*h;return p}
function lengthOf(p){let d=0;for(let i=1;i<p.length;i++)d+=D(p[i],p[i-1]);return d}
function at(p,u){let d=cl(u)*lengthOf(p);for(let i=1;i<p.length;i++){let l=D(p[i-1],p[i]);if(d<=l)return lerp(p[i-1],p[i],d/(l||1));d-=l}return last(p)}
function bounds(p){let x=p.map(a=>a[0]),y=p.map(a=>a[1]);return [min(...x),min(...y),max(...x),max(...y)]}
function cross(a,b,p){return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])}
function intersect(a,b,p,q){let x=cross(p,q,a),y=cross(p,q,b);if(abs(x-y)<1e-7||x*y>1e-6||cross(a,b,p)*cross(a,b,q)>1e-6)return null;return lerp(a,b,x/(x-y))}
function hits(p,a,b){let h=null;for(let i=1;i<p.length;i++){let v=intersect(a,b,p[i-1],p[i]);if(v&&(!h||D(a,v)<D(a,h)))h=v}return h}
function knot(p,loop=false){for(let i=1;i<p.length;i++)for(let j=i+2;j<p.length;j++)if(!(loop&&i===1&&j===p.length-1)&&intersect(p[i-1],p[i],p[j-1],p[j]))return true;return false}
function inside(p,[x,y]){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[d,e]=p[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)v=!v}return v}
function covers(p,x,y,r){for(let i=0;i<8;i++)if(!inside(p,[x+.83*r*cos(i*PI/4),y+.83*r*sin(i*PI/4)]))return false;return inside(p,[x,y])}
function distSeg(p,a,b){let x=b[0]-a[0],y=b[1]-a[1];return D(p,lerp(a,b,cl(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1))))}
function stroke(p,col=B,tips=true){if(!p?.length)return;line(p,W,12);line(p,N,8);line(p,col,5.4);save(-1,-1);line(p,'#a2d8ff',1.6);end();if(tips)for(let a of [p[0],last(p)])dot(...a,7,col,W,3)}
let ac,noiseBuf,penTime=0
function unlock(){try{if(!ac){ac=new AudioContext();noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let a=noiseBuf.getChannelData(0),rng=seed(723);for(let i=0;i<a.length;i++)a[i]=rng()*2-1}if(ac.state==='suspended')ac.resume()}catch{}}
function tone(f,g,d=.14,n=false){if(!ac||album.mute)return;let t=ac.currentTime,o=n?ac.createBufferSource():ac.createOscillator(),a=ac.createGain(),s=o;if(n){o.buffer=noiseBuf;s=ac.createBiquadFilter();s.type='bandpass';o.connect(s)}s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(g,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(n?.18:.065,t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
function sound(k){if(k==='hit'){tone(520,72,.3,true);tone(159,55,.24)}else if(k==='peel'){tone(630,4550,.22,true);tone(3200,640,.15,true)}else tone(...({ok:[620,1240],fail:[346,97],fly:[231,980,.3],flip:[4700,390,.38,true],half:[523,760,.12]}[k]||[480,660,.08]))}
function say(t,k=''){notice=t;ttl=2.5;if(k)sound(k)}
const prefix='comma.paperpet.solo.',mem={}
let localOK=true
function read(k,f=null){try{let v=mem[k]??localStorage.getItem(prefix+k);return v?JSON.parse(v):f}catch{localOK=false;return f}}
function put(k,v){mem[k]=JSON.stringify(v);try{localStorage.setItem(prefix+k,mem[k])}catch{localOK=false}}
let album=read('album',{passed:[],mute:false,tickets:[],stamps:[],won:false}),slots=read('slots',[null,null,null])
function seal(k){if(!album.stamps.includes(k))album.stamps.push(k);put('album',album)}
