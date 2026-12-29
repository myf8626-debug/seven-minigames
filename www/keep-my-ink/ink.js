'use strict';
const Ink=(()=> {
  const canvas=document.querySelector('canvas'),D='#172752',B='#244996',L='#56A3EF',R='#ED4451',Y='#FFDA65',
  W='#FFF9E8',G='#d79132',PI=Math.PI,T=PI*2,{sin,cos,atan2,hypot}=Math;
  let c=canvas.getContext('2d');

  function setup(){c.scale(1.5,1.5);
  c.lineJoin=c.lineCap='round'}
  setup();

  function sheet(fn,w=1280,h=720) {
    let old=c,b=document.createElement('canvas');
    b.width=Math.ceil(w*1.5);
    b.height=Math.ceil(h*1.5);
    c=b.getContext('2d');
    setup();
    fn(c);
    c=old;
    return b
  }

  function blit(b,x=0,y=0){c.drawImage(b,x,y,b.width/1.5,b.height/1.5)}

  function at(x,y,f,s=1,a=0,sy=s){c.save();
  c.translate(x,y);
  c.rotate(a);
  c.scale(s,sy);
  f(c);
  c.restore()}

  function alpha(v,f){c.save();
  c.globalAlpha*=Math.min(1,Math.max(0,v));
  f(c);
  c.restore()}

  function grad(x,y,X,Z,...colors){return stops(c.createLinearGradient(x,y,X,Z),colors)}

  function stops(g,a){a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));
  return g}

  function glow(x,y,r,k){oval(x,y,r,r,stops(c.createRadialGradient(x,y,0,x,y,r),[k,k.slice(0,7)+'00']),null)}

  function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}

  function path(p,close=false) {
    if(typeof p==='string')return new Path2D(p);
    if(!Array.isArray(p))return p;
    let q=new Path2D();
    p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));
    if(close)q.closePath();
    return q
  }

  function shape(p,fill=W,stroke=D,w=3,echo=true) {
    let q=path(p,true);
    if(fill) {
      c.fillStyle=fill;
      c.fill(q)
    }
    if(stroke&&w) {
      c.strokeStyle=stroke;
      c.lineWidth=w;
      c.stroke(q);
      if(echo&&w>=2.6)at(1.6,-1.1,()=>alpha(.49,()=> {
        c.lineWidth=1.15;
        c.stroke(q)
      }))
    }
    return q
  }

  function line(p,k=D,w=3,dash=[],off=0) {
    c.setLineDash(dash);
    c.lineDashOffset=off;
    let q=shape(path(p),null,k,w);
    c.setLineDash([]);
    return q
  }

  function oval(x,y,w,h=w,k=W,s=D,r=3,a=0){let p=new Path2D();
  p.ellipse(x,y,w,h,a,0,T);
  return shape(p,k,s,r)}

  function dot(x,y,r,k=D){oval(x,y,r,r,k,null)}

  function box(x,y,w,h,r,k,s=D,b=3){let p=new Path2D();
  p.roundRect(x,y,w,h,r);
  return shape(p,k,s,b)}

  function clip(p,fn){c.save();
  c.clip(path(p,true));
  fn(c);
  c.restore()}

  function hatch(p,x,y,w,h,k=B,gap=5,bias=.5,cross=false) {
    clip(p,()=> {
      let area=new Path2D();
      area.rect(x,y,w,h);
      c.clip(area);
      let q=new Path2D();
      for(let i=x-h;i<x+w+h;i+=gap) {
        q.moveTo(i,y+h);
        q.lineTo(i+h*bias,y)
      }
      line(q,k,1.2);
      if(cross)hatch(p,x+w*.65,y,w*.35,h,k,gap+1,-bias)
    })
  }

  function txt(t,x,y,n=28,k=D,align='center',bold=1,edge=null,kai=false) {
    c.font=(bold?'bold ':'')+n+(kai?'px "KaiTi","Microsoft YaHei",sans-serif':'px "STXingkai","KaiTi","Microsoft YaHei",sans-serif');
    c.textAlign=align;
    c.textBaseline='middle';
    if(edge) {
      c.strokeStyle=edge;
      c.lineWidth=n*.18;
      c.strokeText(t,x,y)
    }c.fillStyle=k;
    c.fillText(t,x,y)
  }

  function starpath(x,y,r,n=5,b=.5,rot=-PI/2) {
    return Array.from({length:2*n},(_,i)=>[x+r*(i%2?b:1)*cos(rot+i*PI/n),y+r*(i%2?b:1)*sin(rot+i*PI/n)])
  }

  function spark(x,y,r,k=Y){shape(starpath(x,y,r,4,.29),k,null)}

  function arrow(x,y,X,Z,k=R,w=4,dash=[]) {
    line([[x,y],[X,Z]],k,w,dash);
    at(X,Z,()=>line([[-14,-8],[0,0],[-14,8]],k,w),1,atan2(Z-y,X-x))
  }

  function tape(x,y,a) {
    at(x,y,()=> {
      let p=box(-36,-12,72,24,1,'#f7e4bba8','#c9ae8060',1);
      hatch(p,-36,-12,72,24,'#fffced99',6)
    },1,a)
  }

  function strip(x,y,w,h,k=R,a=-.025) {
    at(x,y,()=> {
      let p=[],r=seed(45);
      for(let j of [1,-1])for(let i=0;i<=10;i++)p.push([j*(w/2-r()*9+(5-i)*1.3),j*h*(i/10-.5)]);
      at(3,6,()=>shape(p,D,null));
      shape(p,k,null);
      line([[-w/2+15,-h/2+4],[w/2-6,-h/2+4]],'#ffffff66',2);
      hatch(p,-w/2,h/2-7,w,8,'#6e391834')
    },1,a)
  }
  // 固定随机序列，纸纤维只栅格化一次。
  const paper=sheet(()=> {
    c.fillStyle=grad(0,0,1280,720,'#ddcfac','#fff8df','#fffbee','#fff5da','#e5d7b4');
    c.fillRect(0,0,1280,720);
    let rnd=seed(34732);
    for(let i=0;i<126000;i++) {
      c.fillStyle=i<74000?'#85501e13':'#ffffff72';
      c.fillRect(rnd()*1280,rnd()*720,rnd()*2.5,.25+rnd()*.84)
    }
    for(let y=22;y<720;y+=40){line([[0,y],[1280,y]],'#496fa33e',1.2);
    line([[0,y+1],[1280,y+1]],'#ffffffa8',1)}
    for(let x=86;x<1280;x+=40)line([[x,0],[x,720]],'#496fa31e',1.1);
    for(let x of [80,86])line([[x,0],[x,720]],'#cd3d536e',1.8)
    c.fillStyle=grad(0,0,64,0,'#51361956','#b3894900');
    c.fillRect(0,0,64,720)
    for(let y=39;y<720;y+=80)at(38,y,()=> {
      oval(0,2,14,12,W,null);
      oval(0,0,11,10,'#252333','#947653',2);
      let p='M-59 4 Q-7 -26 0 2';
      at(0,6,()=>line(p,'#51372255',13));
      line(p,'#242535',12);
      line(p,'#878792',8);
      at(0,-2,()=>line(p,'white',2.4))
    })
  });

  function town(x,y,s=1) {
    at(x,y,()=>alpha(.42,()=> {
      for(let i=0;i<8;i++)at(i*55,0,()=> {
        let h=67+sin(i*4)*29;
        box(9,-h-24,9,26,1,W,B,2);
        let p=box(-24,-h,49,h,1,W,B,2);
        hatch(p,10,-h,15,h,B);
        shape([[-29,-h],[0,-h-31],[30,-h]],i%3?'#c5d9ee':Y,B,2);
        for(let j of [-14,1])for(let b=-h+12;b<-14;b+=25)box(j,b,8,15,1,W,B,2)
      })
    }),s)
  }

  function cloud(x,y,s=1) {
    at(x,y,()=>alpha(.47,()=> {
      let p=shape('M-67 12 C-88 -8 -59 -34 -41 -22 C-34 -61 19 -67 27 -31 Q57 -40 57 -13 Q92 -6 66 12Z',W,B);
      hatch(p,-79,-5,166,19,B);
      line([[-54,20],[50,20]],B,2,[13,8])
    }),s)
  }

  function waves(y) {
    alpha(.41,()=> {
      for(let j=0;j<7;j++) {
        let p='M-30 '+(y+23*j);
        for(let i=0;i<48;i++)p+='q14 14 28 0';
        line(p,B,2.4)
      }
    })
  }

  function platform(x,y,w,flip=false) {
    at(x,y,()=> {
      let p=[[0,0],[w,0]],r=seed(31);
      for(let h=10;h<740-y;h+=10+r()*23)p.push([w-r()*34,h]);
      p.push([0,740-y]);
      let q=shape(p,grad(0,0,0,236,Y,'#ffe9a1','#debd83'));
      hatch(q,0,0,w,13,B,4);
      hatch(q,w-42,0,44,380,B,5,.33,true);
      clip(q,()=> {
        for(let i=18;i<370;i+=8)line([[0,i],[w,i]],'#95622634',1.6)
      });
      shape([[w-54,1],[w,0],[w-20,40]],'#dc9335',D,2);
      line([[0,2],[w-56,2]],W,3)
    },flip?-1:1,0,1)
  }

  function crack() {
    let a=[],b=[],r=seed(381);
    for(let y=103;y<625;y+=40+40*r()) {
      let x=756+(a.length?((a.length%2?1:-1)*(17+r()*17)):0);
      a.push([x,y]);
      b.unshift([x+(a.length===1?1:48+r()*9),y])
    }
    let q=shape([...a,[747,641],...b],grad(728,0,807,0,'#9e7652',D,'#736762','#d3aa7c'));
    hatch(q,675,100,178,547,'#fff9e8aa',6);
    at(-4,0,()=>line([...a,[747,641]],'white',4))
  }

  function plane(x,y,s=1,a=-.12) {
    at(x,y,()=> {
      shape([[-77,-28],[69,-6],[-28,33],[-39,10]],W,B);
      let p=shape([[-39,10],[69,-6],[-28,33]],'#b4d7ff',B);
      hatch(p,-44,-6,120,44,B);
      shape([[-77,-28],[69,-6],[-39,10]],W,B);
      line([[-51,-18],[30,-7]],L,2)
    },s,a)
  }

  function flower(x,y) {
    at(x,y,()=> {
      line('M0 0Q-7 16 0 34',B,3);
      for(let i=0;i<6;i++)at(0,0,()=>oval(0,11,6,10,W,B,2),1,i*PI/3);
      dot(0,0,7,Y)
    })
  }

  function corner(l=102) {
    at(1280,720,()=> {
      shape([[-171,0],[-134,-134],[0,-163],[0,0]],'#3e2f3644',null);
      shape([[-147,0],[0,-147],[0,0]],D,null);
      shape('M-147 0Q-133 -55 -126 -127 Q-51 -125 0 -147Z',grad(-136,-128,-67,-62,'#d4a877',W,'#f3e7cb','#bc966a'),
      'white',3)
    },l/147)
  }

  function stickerFace() {
    for(let j of [-1,1]) {
      oval(j*11,-3,3.6,6,D,null);
      oval(j*19,6,6,3,'#ff877b',null)
    }
    line('M-6 5Q0 13 6 5',D,2.8)
  }

  function star(x,y,s=1,a=0) {
    at(x,y,()=> {
      let p=shape('M-10 -30 Q0 -57 10 -30 L17 -18 35 -15 Q55 -12 37 3 L24 14 28 32 Q32 50 12 40 L0 33 -16 41 Q-34 49 -29 27 L-26 13 -40 0 Q-55 -15 -32 -16 L-16 -18Z',
      grad(0,-40,0,43,'#fff796',Y,'#ffad35'));
      hatch(p,-42,25,88,25,'#d67b32');
      line('M-33 -10L-15 -12 -5 -30',W,4);
      stickerFace()
    },s,a)
  }

  function sail(x,y,s=1) {
    at(x,y,()=> {
      let q=shape('M-34 -40 Q28 -23 40 32 Q0 20 -36 39 Q-25 -2 -34 -40',Y);
      hatch(q,-40,22,84,18,G);
      shape('M18 11Q23 28 40 32L29 12Z',W,D,2);
      shape(starpath(-5,1,12),R,null)
    },s)
  }

  function boat(x,y,s=1,a=0,full=true) {
    at(x,y,()=> {
      line([[-6,-69],[-6,17]],D,4);
      shape([[-5,-72],[-36,-65],[-5,-53]],R);
      shape([[-12,-51],[-55,6],[-12,3]],W);
      if(full)sail(21,-20,.63);
      let p=shape('M-61 8Q0 20 61 6Q52 42 27 44L-29 44Q-51 39 -61 8',L);
      hatch(p,-60,34,120,14,B);
      line('M-54 15Q0 25 55 13',W,3);
      at(0,29,stickerFace,.72)
    },s,a)
  }

  function bug(x,y,s=1,yellow=false,t=0,a=0) {
    at(x,y,()=> {
      for(let j=0;j<3;j++)at(j*19-9,14,()=>line([[0,0],[-3,12],[-9,12]],D,3.5),1,.52*sin(t*15+j*3));
      let p=oval(8,0,34,23,yellow?Y:R);
      hatch(p,-18,11,65,14,'#7e3544');
      for(let [i,j] of [[0,-12],[14,6],[25,-9]])dot(i,j,5.6,B);
      line('M-34 -11Q-41 -37 -55 -32 M-29 -11Q-28 -35 -15 -35',D,3);
      dot(-55,-32,4);
      dot(-15,-35,4);
      oval(-29,1,21,20,W);
      at(-33,1,stickerFace,.77)
    },s,a)
  }

  function icon(name,x,y,s=1,t=0,a=0) {
    if(name==='boat')boat(x,y,s,a);
    else if(name==='star')star(x,y,s,a);
    else if(name==='sail')sail(x,y,s);
    else bug(x,y,s,name==='rice',t,a)
  }

  function hero(x,y,t,s=.86,mode='idle',left=false) {
    let run=mode==='run',fly=mode==='fly',pull=mode==='pull',ouch=mode==='ouch',beat=sin(t*13),bob=run?-7*Math.abs(beat):pull?0:sin(t*4)*2;
    at(x,y+bob,()=> {
      const blue=grad(-43,-55,32,48,'#316bca','#18387c','#121d43');
      function arm(j) {
        let a=pull?1.13:fly?-.96:run?j*.96*beat:.36+.13*sin(t*6);
        at(j*32,31,()=> {
          line('M0 0Q24 21 41 5',D,10);
          line('M0 -2Q24 18 41 3',B,5);
          at(pull?29:42,5,()=> {
            box(-9,-10,9,23,3,W);
            shape('M0 -7Q7 -26 13 -15L12 -10Q24 -19 26 -8 Q36 -3 27 5 Q32 15 17 17 Q5 18 0 10Z','white');
            line('M24 -8L19 -5 M27 5L20 5',B,2)
          },.87,-.22)
        },j,a*j,1)
      }
      arm(-1);
      at(0,17,()=> {
        let p=shape('M-33 1Q-14 36 -46 57 L-65 70 Q17 80 41 0Z',blue);
        hatch(p,-59,38,100,36,'#4586cf',5,.64,true)
      },1,run?.38*beat:0,fly?1.44:pull?.65:run?.8:1);
      at(-22,27,()=> {
        shape('M0 0Q-52 -11 -93 22L-75 24 -80 38 Q-44 12 0 15Z','#b82442');
        shape('M0 0Q-43 -17 -110 -5 L-98 -20 -114 -36 Q-50 -44 0 -11Z',R);
        line('M-92 -29Q-58 -34 -31 -19','#ffeaca',4)
      },1,.14*sin(t*10)+.012*bob)
      let p=shape('M-53 -4 C-60 -32 -38 -63 -3 -64 C35 -67 59 -43 55 -3 Q54 26 40 34 Q-38 53 -53 -4Z',blue,D,4);
      hatch(p,-60,-34,41,74,'#101e499c',4,.42,true);
      hatch(p,-40,12,96,30,'#10254c88',5,-.47);
      line('M-40 -24Q-35 -44 -12 -51',L,5);
      dot(-36,-36,3,'white');
      dot(-45,-16,2,W);
      let blink=t%3.9>3.76;
      at(17,-18,()=> {
        for(let i of [-15,15]) {
          if(blink||ouch)line([[i-9,-7],[i+6,0],[i-9,5]],W,5);
          else {
            oval(i,0,16,22,'white',D,2.2);
            let h=fly?-9:pull?9:1;
            oval(i+5,h,7.2,13,D,null);
            dot(i+7,h-5,3.2,W)
          }oval(i*1.75,24,7.5,3.8,'#ff8385',null)
        }
        if(run||fly) {
          shape('M-12 23Q2 28 14 20 Q9 47 -9 36Z','#781d35',D,2);
          line('M-8 26Q1 30 10 25',W,5)
        } else line(ouch?'M-7 31Q0 20 8 30':'M-9 25Q-2 37 11 24',W,3.6)
      });
      shape('M-39 18 Q-8 38 41 23 L36 38 Q-7 50 -43 32Z',R);
      line('M-32 26Q-18 34 8 33','#ffcfab',3);
      oval(-34,28,10,11,R);
      arm(1)
    },left?-s:s,fly?-.14:0,s)
  }

  function eraser(x,y,s=1,a=0,hit=false,squash=0,plain=false) {
    at(x,y,()=> {
      oval(-115,55,123,15,'#61494444',null);
      let q=shape('M-228 -40L-213 -57 L-18 -56 Q-7 -55 -3 -41 L-202 -27Z','#fffdf6');
      hatch(q,-220,-56,202,16,'#d0bca7',5);
      q=shape('M-24 -52L-6 -43 Q1 -40 0 -23 L-1 34 -16 53 -38 40Z','#bbafa1');
      hatch(q,-29,-50,31,105,'#776c71',4);
      box(-228,-44,214,97,13,grad(0,-42,0,56,'#fffef7','#f7efe2','#cbbdaf'));
      let r=seed(31);
      for(let i=0;i<52;i++)dot(-222+201*r(),-39+r()*85,r()*1.7,'#81695550')
      if(!plain) {
        shape([[-201,-43],[-187,-57],[-99,-57],[-114,-43]],'#ff8592');
        let z=box(-201,-44,87,97,1,grad(0,-44,0,55,'#ff5e5e',R,'#c12641'));
        hatch(z,-200,33,87,21,'#9a1c37');
        for(let i of [-194,-120])line([[i,-42],[i,51]],W,3);
        box(-201,-15,87,43,0,D,null);
        at(-158,7,()=>txt('2B',0,0,33,W),1,cos(a)<0?PI:0)
      }
      at(-62,5,()=> {
        for(let j of [-1,1]) {
          line([[j*31,-27],[j*6,-17]],D,6);
          if(hit)line([[j*23,-8],[j*11,-4],[j*21,1]],D,4);
          else oval(j*14,-5,4,9,D,null)
        }shape('M-29 27Q-30 4 0 9Q26 4 29 27Q0 20 -29 27','white');
        line([[-24,14],[-16,22],[-7,10],[1,21],[9,10],[17,22],[23,15]],D,2.4)
      },1,cos(a)<-.5?PI:0)
    },s*(1-.28*squash),a,s*(1+.23*squash))
  }

  function pin(x,y) {
    at(x,y,()=> {
      oval(6,1,18,6,'#594a5a43',null);
      line([[0,0],[0,-23]],D,7);
      line([[0,0],[0,-23]],'#b4bdc4',3);
      box(-9,-33,18,17,4,'#ae2541');
      oval(0,-33,19,10,R);
      oval(-5,-36,7,2.7,W,null);
      dot(0,0,7,B)
    })
  }

  function target(x,y,t) {
    at(x,y,()=> {
      oval(0,0,58,58,'#fff8e698',R,4);
      oval(0,0,64+2*sin(t*4),64,null,R,2);
      oval(0,0,31,31,null,R,2);
      for(let i=0;i<12;i++)at(0,0,()=>line([[0,47],[0,58]],R,2.5),1,i*PI/6);
      shape(starpath(0,0,19),Y,R,2)
    })
  }

  function staple(x,y) {
    at(x,y,()=> {
      for(let [k,w] of [[D,12],['#abb5c7',8],[W,2]])line('M-51 21V7Q-51 0 -43 0H43Q51 0 51 7V21',k,w)
    })
  }

  function stroke(p,bad=false) {
    if(!p?.length)return;
    let k=bad?R:B;
    line(p,W,12);
    line(p,D,8);
    line(p,k,5.4);
    at(-.6,-1,()=>line(p,bad?'#ffb78d':L,1.6));
    for(let i of [p[0],p.at(-1)]) {
      dot(...i,9,W);
      dot(...i,7,k);
      dot(i[0]-2,i[1]-2,2,W)
    }
  }

  function track([a,b]) {
    let h=hypot(b[0]-a[0],b[1]-a[1]),r=seed(341);
    at(...a,()=> {
      line([[0,0],[h,0]],'#83797035',82);
      for(let i=0;i<99;i++) {
        let x=r()*h,y=r()*82-41;
        line([[x,y],[Math.min(h,x+r()*152),y+r()*4]],i%3?'#6c62792a':'#fffefa99',1+r()*2)
      }
      for(let i=110;i<h-30;i+=104)line([[i-9,-13],[i+6,0],[i-9,13]],'#6d688386',5)
    },1,atan2(b[1]-a[1],b[0]-a[0]))
  }

  function burst(x,y,t,a) {
    let r=seed(558);
    at(x,y,()=> {
      if(t<.5)alpha(Math.min(1,(.5-t)*5),()=> {
        for(let h of [94,67])shape(starpath(0,0,h,12,.58),h===94?Y:W,h===94?D:null);
        at(0,-15,()=>txt('砰！',12,0,55,R,'center',1,W),1,-.26)
      },1);
      for(let i=0;i<47;i++) {
        let v=90+r()*340,d=a+1.14+4*r(),life=.48+.43*r();
        alpha((1-t/life)*2,()=>at(cos(d)*v*t,sin(d)*v*t+215*t*t,()=>line('M-5 3Q0 -6 7 0',['#98949c',W,B][i%3],4),
        1,d+t*10))
      }
    })
  }
  // 四个标题字的折线骨架和分层笔触。

  function title() {
    const glyph=[
    [[[6,8],[6,53]],[[6,8],[68,8],[68,51]],[[7,51],[67,51]],[[3,78],[70,75],[63,131],[45,128]],[[36,55],[30,
    99],[4,133]],[[96,21],[94,95]],[[129,3],[128,125],[109,135]]],
    [[[0,40],[36,36]],[[22,1],[20,132],[7,126]],[[1,93],[37,69]],[[85,1],[90,7]],[[51,20],[46,33]],[[52,20],[133,
    18],[131,32]],[[69,34],[48,60]],[[65,43],[86,43],[66,73],[42,87]],[[61,55],[67,60]],[[52,66],[56,70]],[[103,
    40],[127,40],[114,58]],[[95,39],[108,66],[139,81]],[[80,78],[107,78]],[[61,96],[128,94]],[[95,96],[94,
    135],[82,131]],[[69,113],[51,130]],[[116,110],[136,129]]],
    [[[1,38],[36,36]],[[22,2],[21,130],[8,125]],[[0,89],[40,66]],[[83,2],[83,37]],[[86,17],[125,14]],[[55,40],[55,
    89]],[[55,40],[124,37],[124,87]],[[56,64],[123,61]],[[55,87],[124,85]],[[41,109],[137,105]],[[89,89],[89,
    138]]],
    [[[61,5],[13,19]],[[1,52],[135,44]],[[40,16],[42,130],[23,125]],[[2,100],[67,73]],[[78,1],[84,67],[100,109],[123,
    134],[136,109]],[[123,64],[99,96],[65,130]],[[106,9],[126,24]]]
    ];
    at(129,166,()=> {
      for(let [k,w,x,y] of [[B,22,4,10],[W,27,0,0],[D,19,0,0],[B,9,0,0],['#183465',6,1,1],[L,1.7,-4,-4]])glyph.forEach((g,
      i)=>at(i*171+x,y,()=>g.forEach(p=>line(p,k,i===1?w*.81:w)),1,[-.043,.025,-.03,.05][i]));
      at(698,6,()=>{shape([[-16,1],[18,-5],[4,90],[-10,92]],R,W,5);
      oval(0,119,15,16,R,W,5)},1,.13);
      line('M-4 172 Q231 147 714 159 Q490 154 94 185',R,5)
    },1.044,-.082)
  }

  function cover(t) {
    town(98,720,1.05);
    town(579,746,1.3);
    town(1051,737,.95);
    line('M460 627 Q650 665 633 568 T731 519',B,2,[8,9]);
    plane(548,630,.72,.15);
    txt('语文练习本 · 页边大逃亡',118,53,29,B,'left');
    title();
    at(365,370,()=>txt('喂！我还没写完呢！',0,0,37),1,-.07);
    line('M526 373Q613 360 615 416',R,3.6);
    arrow(605,390,615,416,R);
    for(let i=0;i<8;i++)line([[859,363+i*24],[969+sin(i*17+t*6)*53,350+i*24]],B,2+i%4);
    let r=seed(182);
    for(let i=0;i<35;i++)at(894+r()*346+10*sin(i+t*3),197+r()*156+8*cos(i+t*4),()=>line('M-5 0q5 -8 13 4',i%2?'#9b8f8e':W,
    5),1,i);
    eraser(963+sin(t*5)*17,234+cos(t*4)*6,2.5,2.59);
    oval(773,619,146,14,'#18356938',null);
    hero(777,457,t,2.04,'run',true);
    boat(965,607,.98,sin(t*4)*.12);
    star(1104,418+sin(t*3)*7,1.02,.18);
    bug(1140,548,.94,false,t,-.17);
    bug(1066,622,.73,true,t,.24);
    for(let [x,y] of [[620,328],[574,433],[925,485],[1190,373],[1022,548]])spark(x,y,12+4*sin(t*5+x),'#efae31');
  }
  // 局部 x 轴垂直折痕。背纸和透印共用一次镜像变换。

  function fold(old,[x,y]) {
    let dx=1280-x,dy=720-y,h=hypot(dx,dy);
    if(h<1){blit(old);
    return}
    let a=atan2(dy,dx),mx=x+dx/2,my=y+dy/2,u=Math.min(1,h/690),b=16+49*u;
    at(mx,my,()=> {
      function original(fn){at(0,0,()=>at(-mx,-my,fn),1,-a)}
      clip([[-4800,-3800],[0,-3800],[0,3800],[-4800,3800]],()=>original(()=>blit(old)));
      c.fillStyle=grad(0,0,1.5*b,0,'#2516398c','#25163900');
      c.fillRect(0,-3000,1.5*b,6000);
      clip([[-4800,-3800],[0,-3800],[0,3800],[-4800,3800]],()=>at(0,0,()=>original(()=> {
        c.save();
        c.shadowColor='#221e37a0';
        c.shadowBlur=(10+18*u)*1.5;
        c.shadowOffsetX=(5+8*u)*1.5;
        c.shadowOffsetY=(7+12*u)*1.5;
        c.fillStyle=grad(0,0,1280,720,'#ead5b3','#fff8da','#f2ddb6');
        c.fillRect(0,0,1280,720);
        c.restore();
        for(let i=0;i<1280;i+=40)line([[i+6,0],[i+6,720]],'#4b70bc24',1);
        for(let i=0;i<720;i+=40)line([[0,i+22],[1280,i+22]],'#4b70bc34',1);
        alpha(.106,()=>blit(old));
        clip([[0,0],[1280,0],[1280,720],[0,720]],()=>at(mx,my,()=> {
          c.fillStyle=grad(0,0,b*2.5,0,'#9b6428ca','#fff8dcbb','#ffffffcc','#edbd6266','#ffddaa00');
          c.fillRect(0,-2400,b*2.5,4800);
          line([[0,-2300],[0,2300]],'#b38b59',2)
        },1,a))
      }),-1,0,1))
    },1,a)
  }
  return {canvas,sheet,blit,at,alpha,grad,glow,seed,path,shape,line,oval,dot,box,clip,hatch,txt,starpath,spark,
  arrow,tape,strip,paper,town,cloud,waves,platform,crack,plane,flower,corner,star,sail,boat,bug,icon,hero,
  eraser,pin,target,staple,stroke,track,burst,cover,fold,D,B,L,R,Y,W,G,PI,T,sin,cos,atan2,hypot}
})();
